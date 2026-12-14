export type SoundscapeStage = 0 | 1 | 2 | 3;

export type CueKind = 'click' | 'salvage' | 'anomaly' | 'error';

export interface ArchiveAudioOptions {
  /** Base URL folder hosting audio assets (defaults to '/audio') */
  basePath?: string;
}

export interface PlayAssetOptions {
  gain?: number;
  useReverb?: boolean;
  ignoreReduced?: boolean;
}

const STAGE_AMBIENT_GAIN: Record<SoundscapeStage, number> = {
  0: 0.14,
  1: 0.19,
  2: 0.24,
  3: 0.30,
};

const STAGE_FILTER_HZ: Record<SoundscapeStage, number> = {
  0: 2800,
  1: 3400,
  2: 3900,
  3: 4400,
};

/**
 * Cinema-grade Web Audio ambient, convolution-reverb, Foley & diegetic voice engine.
 * Backed by pre-rendered offline assets (`ambience.mp3`, `ir-corridor.wav`,
 * `cue-*.wav`, `scare-*.mp3`, `voice-*.mp3`) with graceful fallback.
 * Strictly honors `muted` and `reducedIntensity` settings.
 */
export class ArchiveAudioEngine {
  private readonly basePath: string;
  private ctx: AudioContext | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;

  private ambGain: GainNode | null = null;
  private ambFilter: BiquadFilterNode | null = null;
  private ambSource: AudioBufferSourceNode | null = null;
  private ambLoaded = false;
  private ambLoading = false;

  private convolver: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private irLoading = false;

  private staticSource: AudioBufferSourceNode | null = null;
  private staticFilter: BiquadFilterNode | null = null;
  private staticGain: GainNode | null = null;
  private staticActive = false;
  private staticClarity = 0;
  private staticLoading = false;

  private voiceSource: AudioBufferSourceNode | null = null;
  private voiceGain: GainNode | null = null;
  private playingVoiceFile: string | null = null;
  private voiceCallback: ((file: string | null) => void) | null = null;
  private voiceLoadSeq = 0;

  private bufferCache = new Map<string, AudioBuffer>();
  private inflightLoads = new Map<string, Promise<AudioBuffer | null>>();

  private muted = true;
  private reducedIntensity = false;
  private stage: SoundscapeStage = 0;
  private disposed = false;
  private gestureAttached = false;

  constructor(opts?: ArchiveAudioOptions) {
    if (opts?.basePath) {
      this.basePath = opts.basePath.replace(/\/+$/, '');
    } else if (typeof document !== 'undefined' && document.baseURI) {
      try {
        const base = document.baseURI.endsWith('/')
          ? document.baseURI
          : document.baseURI.replace(/[^/]*$/, '');
        this.basePath = new URL('audio', base).pathname.replace(/\/+$/, '');
      } catch {
        this.basePath = '/audio';
      }
    } else {
      this.basePath = '/audio';
    }
  }

  private getLiveContext(): AudioContext | null {
    if (this.disposed || !this.ctx || this.ctx.state === 'closed') {
      return null;
    }
    return this.ctx;
  }

  private safeResume(ctx: AudioContext, onResumed?: () => void): void {
    if (this.disposed || ctx.state === 'closed') return;
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (!this.disposed && ctx.state === 'running' && this.ctx === ctx) {
            onResumed?.();
          }
        })
        .catch(() => undefined);
    } else if (ctx.state === 'running') {
      onResumed?.();
    }
  }

  private readonly handleUserGesture = (): void => {
    const ctx = this.getLiveContext();
    if (this.muted || !ctx) return;
    this.safeResume(ctx, () => {
      this.applyMix();
      void this.ensureAmbientLoop();
    });
  };

  private attachGestureUnlock(): void {
    if (typeof window === 'undefined' || this.gestureAttached) return;
    this.gestureAttached = true;
    window.addEventListener('pointerdown', this.handleUserGesture, { passive: true });
    window.addEventListener('keydown', this.handleUserGesture, { passive: true });
  }

  private detachGestureUnlock(): void {
    if (typeof window === 'undefined' || !this.gestureAttached) return;
    this.gestureAttached = false;
    window.removeEventListener('pointerdown', this.handleUserGesture);
    window.removeEventListener('keydown', this.handleUserGesture);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.disposed) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -4;
      limiter.knee.value = 6;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.12;
      limiter.connect(ctx.destination);
      this.limiter = limiter;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(limiter);
      this.masterGain = masterGain;

      const ambFilter = ctx.createBiquadFilter();
      ambFilter.type = 'lowpass';
      ambFilter.frequency.value = STAGE_FILTER_HZ[this.stage];
      this.ambFilter = ambFilter;

      const ambGain = ctx.createGain();
      ambGain.gain.value = 0;
      ambFilter.connect(ambGain);
      ambGain.connect(masterGain);
      this.ambGain = ambGain;

      const reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.26;
      this.reverbSend = reverbSend;

      const staticFilter = ctx.createBiquadFilter();
      staticFilter.type = 'bandpass';
      staticFilter.frequency.value = 1100;
      staticFilter.Q.value = 0.8;
      this.staticFilter = staticFilter;

      const staticGain = ctx.createGain();
      staticGain.gain.value = 0;
      staticFilter.connect(staticGain);
      staticGain.connect(masterGain);
      this.staticGain = staticGain;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 1.0;
      voiceGain.connect(masterGain);
      this.voiceGain = voiceGain;

      this.attachGestureUnlock();
    }
    return this.ctx;
  }

  private resolveUrl(filename: string): string {
    const clean = filename.replace(/^\/+/, '');
    return `${this.basePath}/${clean}`;
  }

  private async loadBuffer(filename: string): Promise<AudioBuffer | null> {
    if (this.disposed) return null;
    const cached = this.bufferCache.get(filename);
    if (cached) return cached;

    const existingPromise = this.inflightLoads.get(filename);
    if (existingPromise) return existingPromise;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = (async () => {
      try {
        const res = await fetch(this.resolveUrl(filename));
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const liveCtx = this.getLiveContext();
        if (!liveCtx) return null;
        const decoded = await liveCtx.decodeAudioData(arr);
        if (!this.disposed) {
          this.bufferCache.set(filename, decoded);
        }
        return decoded;
      } catch {
        return null;
      } finally {
        this.inflightLoads.delete(filename);
      }
    })();

    this.inflightLoads.set(filename, promise);
    return promise;
  }

  private async ensureConvolver(): Promise<void> {
    if (this.disposed || this.convolver || this.irLoading) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.reverbSend || !this.masterGain) return;

    this.irLoading = true;
    const buf = await this.loadBuffer('ir-corridor.wav');
    this.irLoading = false;
    const liveCtx = this.getLiveContext();
    if (!buf || !liveCtx || !this.reverbSend || !this.masterGain) return;

    const conv = liveCtx.createConvolver();
    conv.normalize = true;
    conv.buffer = buf;
    this.reverbSend.connect(conv);
    conv.connect(this.masterGain);
    this.convolver = conv;
  }

  private async ensureAmbientLoop(): Promise<void> {
    if (this.disposed || this.muted || this.ambLoaded || this.ambLoading) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.ambFilter) return;

    this.ambLoading = true;
    const buf = await this.loadBuffer('ambience.mp3');
    this.ambLoading = false;

    const liveCtx = this.getLiveContext();
    if (!buf || this.muted || this.ambLoaded || !liveCtx || !this.ambFilter) {
      return;
    }

    const src = liveCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const trim = Math.min(0.08, buf.duration * 0.08);
    if (buf.duration > trim * 2 + 0.5) {
      src.loopStart = trim;
      src.loopEnd = buf.duration - trim;
    }
    src.connect(this.ambFilter);
    src.start(0);
    this.ambSource = src;
    this.ambLoaded = true;
    this.applyMix();
  }

  private async ensureStaticLoop(): Promise<void> {
    if (this.disposed || this.muted || this.staticSource || this.staticLoading) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.staticFilter) return;

    this.staticLoading = true;
    const buf = await this.loadBuffer('tuner-static.mp3');
    this.staticLoading = false;

    const activeCtx = this.getLiveContext();
    if (!buf || this.muted || !this.staticActive || this.staticSource || !activeCtx || !this.staticFilter) {
      return;
    }

    const src = activeCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const trim = Math.min(0.08, buf.duration * 0.08);
    if (buf.duration > trim * 2 + 0.5) {
      src.loopStart = trim;
      src.loopEnd = buf.duration - trim;
    }
    src.connect(this.staticFilter);
    src.start(0);
    this.staticSource = src;
    this.applyStaticMix();
  }

  private applyMix(): void {
    const ctx = this.getLiveContext();
    if (!ctx || !this.masterGain || !this.ambGain || !this.ambFilter) return;
    const now = ctx.currentTime;

    const targetMaster = this.muted ? 0 : this.reducedIntensity ? 0.52 : 0.85;
    this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.14);

    let targetAmb = this.muted ? 0 : STAGE_AMBIENT_GAIN[this.stage];
    if (this.reducedIntensity) {
      targetAmb *= 0.55;
    }
    if (this.playingVoiceFile !== null) {
      targetAmb *= 0.14;
    }
    this.ambGain.gain.setTargetAtTime(targetAmb, now, 0.25);

    const targetHz = this.reducedIntensity ? 1200 : STAGE_FILTER_HZ[this.stage];
    this.ambFilter.frequency.setTargetAtTime(targetHz, now, 0.3);

    this.applyStaticMix();
  }

  private applyStaticMix(): void {
    const ctx = this.getLiveContext();
    if (!ctx || !this.staticGain || !this.staticFilter) return;
    const now = ctx.currentTime;
    if (this.muted || !this.staticActive) {
      this.staticGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }
    const clamped = Math.min(1, Math.max(0, this.staticClarity));
    const scale = (this.reducedIntensity ? 0.45 : 1) * (this.playingVoiceFile !== null ? 0.2 : 1);
    // As frequency locks near 40.4317 MHz (clarity -> 1), broadband hiss recedes into crisp focus
    const gainVal = (0.14 - 0.125 * clamped) * scale;
    const centerHz = 820 + clamped * 520;
    const qVal = 0.75 + clamped * 2.2;
    this.staticGain.gain.setTargetAtTime(Math.max(0, gainVal), now, 0.08);
    this.staticFilter.frequency.setTargetAtTime(centerHz, now, 0.08);
    this.staticFilter.Q.setTargetAtTime(qVal, now, 0.08);
  }

  public unlock(): void {
    if (this.disposed || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.safeResume(ctx, () => {
      this.applyMix();
      void this.ensureAmbientLoop();
    });
    this.preload();
  }

  public preload(filenames?: string[]): void {
    if (this.disposed || this.muted) return;
    const list = filenames ?? [
      'ir-corridor.wav',
      'ambience.mp3',
      'cue-click.wav',
      'cue-salvage.wav',
      'cue-anomaly.wav',
      'cue-error.wav',
    ];
    for (const file of list) {
      void this.loadBuffer(file);
    }
    void this.ensureConvolver();
  }

  public setConfig(opts: {
    muted: boolean;
    reducedIntensity: boolean;
    stage: SoundscapeStage;
  }): void {
    this.muted = opts.muted;
    this.reducedIntensity = opts.reducedIntensity;
    this.stage = opts.stage;

    if (this.muted) {
      this.stopVoice();
      this.setStaticBed(false, 0);
    } else {
      const ctx = this.ensureContext();
      if (ctx) {
        this.safeResume(ctx);
      }
      void this.ensureConvolver();
      void this.ensureAmbientLoop();
      this.preload();
    }

    this.applyMix();
  }

  public playAsset(filename: string, opts?: PlayAssetOptions): void {
    if (this.muted || this.disposed) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.safeResume(ctx);

    const startPlayback = (buf: AudioBuffer) => {
      const liveCtx = this.getLiveContext();
      if (this.muted || !liveCtx || !this.masterGain) return;
      const src = liveCtx.createBufferSource();
      src.buffer = buf;

      const gainNode = liveCtx.createGain();
      const baseGain = opts?.gain ?? 0.65;
      const scale = opts?.ignoreReduced ? 1 : this.reducedIntensity ? 0.55 : 1;
      gainNode.gain.value = baseGain * scale;

      if (this.reducedIntensity && !opts?.ignoreReduced) {
        const soften = liveCtx.createBiquadFilter();
        soften.type = 'lowpass';
        soften.frequency.value = 1800;
        src.connect(soften);
        soften.connect(gainNode);
      } else {
        src.connect(gainNode);
      }

      gainNode.connect(this.masterGain);
      if (opts?.useReverb && this.reverbSend && this.convolver) {
        gainNode.connect(this.reverbSend);
      }
      src.start(0);
    };

    const cached = this.bufferCache.get(filename);
    if (cached) {
      startPlayback(cached);
      return;
    }

    void this.loadBuffer(filename).then((buf) => {
      if (buf) {
        startPlayback(buf);
      }
    });
  }

  public playCue(kind: CueKind): void {
    if (this.muted || this.disposed) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.safeResume(ctx);

    const filename = `cue-${kind}.wav`;
    const cached = this.bufferCache.get(filename);
    if (cached) {
      this.playAsset(filename, {
        gain: kind === 'click' ? 0.45 : kind === 'error' ? 0.5 : 0.65,
        useReverb: kind === 'salvage' || kind === 'anomaly',
      });
      return;
    }

    void this.loadBuffer(filename).then((buf) => {
      if (buf) {
        this.playAsset(filename, {
          gain: kind === 'click' ? 0.45 : kind === 'error' ? 0.5 : 0.65,
          useReverb: kind === 'salvage' || kind === 'anomaly',
        });
      } else {
        this.playFallbackCue(kind);
      }
    });
  }

  private playFallbackCue(kind: CueKind): void {
    const ctx = this.getLiveContext();
    if (this.muted || !ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const scale = (this.reducedIntensity ? 0.45 : 1) * (this.playingVoiceFile !== null ? 0.2 : 1);

    osc.type = kind === 'anomaly' ? 'triangle' : 'sine';
    const fStart = kind === 'click' ? 680 : kind === 'salvage' ? 392 : kind === 'error' ? 160 : 96;
    const fEnd = kind === 'click' ? 280 : kind === 'salvage' ? 587 : kind === 'error' ? 110 : 62;
    const dur = kind === 'click' ? 0.04 : kind === 'error' ? 0.14 : 0.28;

    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
    gain.gain.setValueAtTime(0.05 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  public getPlayingVoice(): string | null {
    return this.playingVoiceFile;
  }

  public stopVoice(): void {
    this.voiceLoadSeq += 1;
    if (this.voiceSource) {
      this.voiceSource.onended = null;
      try {
        this.voiceSource.stop();
      } catch {
        // ignore stopped source
      }
      this.voiceSource.disconnect();
      this.voiceSource = null;
    }
    if (this.playingVoiceFile !== null) {
      this.playingVoiceFile = null;
      this.applyMix();
      this.voiceCallback?.(null);
    }
  }

  public async toggleVoice(
    filename: string,
    onStateChange?: (playingFile: string | null) => void,
  ): Promise<void> {
    if (onStateChange) {
      this.voiceCallback = onStateChange;
    }

    if (this.playingVoiceFile === filename) {
      this.stopVoice();
      return;
    }

    this.stopVoice();
    if (this.disposed) return;

    // Ensure AudioContext starts immediately inside this user-gesture call stack
    const ctx = this.ensureContext();
    if (!ctx || !this.voiceGain) return;
    this.safeResume(ctx);

    const seq = ++this.voiceLoadSeq;
    const buf = await this.loadBuffer(filename);
    const liveCtx = this.getLiveContext();
    if (!buf || seq !== this.voiceLoadSeq || this.muted || !liveCtx || !this.voiceGain) {
      if (seq === this.voiceLoadSeq) {
        this.voiceCallback?.(null);
      }
      return;
    }

    const src = liveCtx.createBufferSource();
    src.buffer = buf;
    src.connect(this.voiceGain);
    src.onended = () => {
      if (seq === this.voiceLoadSeq && this.voiceSource === src) {
        this.voiceSource = null;
        this.playingVoiceFile = null;
        this.applyMix();
        this.voiceCallback?.(null);
      }
    };

    this.voiceSource = src;
    this.playingVoiceFile = filename;
    this.applyMix();
    this.voiceCallback?.(filename);
    src.start(0);
  }

  public setStaticBed(active: boolean, clarity01: number): void {
    this.staticActive = active;
    this.staticClarity = clarity01;

    if (!active || this.muted) {
      this.applyStaticMix();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;
    this.safeResume(ctx);
    if (!this.staticSource) {
      void this.ensureStaticLoop();
    } else {
      this.applyStaticMix();
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.detachGestureUnlock();
    this.stopVoice();
    try {
      this.ambSource?.stop();
    } catch {
      // ignore
    }
    try {
      this.staticSource?.stop();
    } catch {
      // ignore
    }
    try {
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close().catch(() => undefined);
      }
    } catch {
      // ignore
    }
    this.ctx = null;
    this.ambSource = null;
    this.staticSource = null;
    this.voiceCallback = null;
    this.bufferCache.clear();
    this.inflightLoads.clear();
  }
}
