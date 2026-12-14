import { ArchiveAudioEngine, type SoundscapeStage } from '@refract/audio-fx';

export type JumpscareKind = 'glass-face' | 'airlock-breach' | 'frequency-phantom';

/**
 * Station telemetry + cinema-grade horror audio engine.
 * Wraps unified @refract/audio-fx ArchiveAudioEngine with pre-rendered
 * physical-modeling scares, concrete hall IR, BNC relays, radio static bed,
 * and diegetic Mandarin voice recordings. Strictly honors muted & reducedIntensity.
 */
export class StationAudioEngine {
  private readonly base = new ArchiveAudioEngine({ basePath: `${import.meta.env.BASE_URL}audio` });
  private muted = false;
  private reducedIntensity = false;

  public unlock(): void {
    this.base.unlock();
  }

  public setConfig(opts: {
    muted: boolean;
    reducedIntensity: boolean;
    stage: SoundscapeStage;
  }): void {
    this.muted = opts.muted;
    this.reducedIntensity = opts.reducedIntensity;
    this.base.setConfig(opts);

    if (!opts.muted) {
      this.base.preload([
        'cue-cam-switch.wav',
        'cue-tuner-lock.wav',
        'tuner-static.mp3',
        'scare-glass-face.mp3',
        'scare-airlock-breach.mp3',
        'scare-freq-phantom.mp3',
      ]);
    }
  }

  public forceUnmute(stage: SoundscapeStage): void {
    this.muted = false;
    this.base.setConfig({
      muted: false,
      reducedIntensity: this.reducedIntensity,
      stage,
    });
  }

  public playCue(kind: 'click' | 'salvage' | 'anomaly' | 'error'): void {
    this.base.playCue(kind);
  }

  public playCamSwitch(): void {
    this.base.playAsset('cue-cam-switch.wav', { gain: 0.62 });
  }

  public playTunerLock(): void {
    this.base.playAsset('cue-tuner-lock.wav', { gain: 0.72, useReverb: true });
  }

  public setTunerStatic(active: boolean, clarity01: number): void {
    this.base.setStaticBed(active, clarity01);
  }

  public async toggleVoice(
    filename: string,
    onStateChange?: (playingFile: string | null) => void,
  ): Promise<void> {
    await this.base.toggleVoice(filename, onStateChange);
  }

  public stopVoice(): void {
    this.base.stopVoice();
  }

  public triggerJumpscareSound(kind: JumpscareKind): void {
    if (this.muted) return;
    if (this.reducedIntensity) {
      this.base.playAsset('cue-anomaly.wav', { gain: 0.24, useReverb: true });
      return;
    }
    const assetName =
      kind === 'frequency-phantom' ? 'scare-freq-phantom.mp3' : `scare-${kind}.mp3`;
    this.base.playAsset(assetName, { gain: 0.92, useReverb: false });
  }

  public dispose(): void {
    this.base.dispose();
  }
}
