import React, { useEffect, useId, useMemo, useState } from 'react';
import { Play, Square } from 'lucide-react';
import {
  DECODED_TRANSCRIPTS,
  TARGET_BUOY_FREQ,
  TARGET_PRIMARY_FREQ,
} from '../data/stationData.ts';

interface SpectrumTunerProps {
  incidentsResolvedCount: number;
  spectrumDecoded: boolean;
  playingVoice: string | null;
  onUnlockResonance: () => void;
  onAudioFeedback: (kind: 'lock' | 'error' | 'click') => void;
  onToggleVoice: (file: string) => void;
  onTuneActivity: (active: boolean, clarity01: number) => void;
}

export const SpectrumTuner: React.FC<SpectrumTunerProps> = ({
  incidentsResolvedCount,
  spectrumDecoded,
  playingVoice,
  onUnlockResonance,
  onAudioFeedback,
  onToggleVoice,
  onTuneActivity,
}) => {
  const uid = useId().replace(/:/g, '');
  const [freq, setFreq] = useState<number>(spectrumDecoded ? TARGET_PRIMARY_FREQ : 39.85);
  const [manualInput, setManualInput] = useState<string>(
    spectrumDecoded ? TARGET_PRIMARY_FREQ.toFixed(4) : '39.8500',
  );
  const [inspectChannel, setInspectChannel] = useState<'none' | 'buoy' | 'resonance'>(
    spectrumDecoded ? 'resonance' : 'none',
  );
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const deltaPrimary = Math.abs(freq - TARGET_PRIMARY_FREQ);
  const resonanceStrength = Math.max(0, 1 - deltaPrimary / 0.15);
  const isResonanceLocked = inspectChannel === 'resonance' || spectrumDecoded;

  useEffect(() => {
    onTuneActivity(!isResonanceLocked, resonanceStrength);
  }, [isResonanceLocked, resonanceStrength, onTuneActivity]);

  useEffect(() => {
    return () => {
      onTuneActivity(false, 0);
    };
  }, [onTuneActivity]);

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    const baseAmp = 14 + resonanceStrength * 64;
    const carrier = 2.4 + resonanceStrength * 6.5;
    for (let x = 0; x <= 760; x += 8) {
      const u = x / 760;
      const env = Math.sin(u * Math.PI);
      const noise = Math.sin(u * 42 + freq * 9) * (1 - resonanceStrength * 0.75) * 14;
      const y = 95 + (Math.sin(u * Math.PI * carrier) * baseAmp + noise) * env;
      pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [freq, resonanceStrength]);

  const setFrequencySafe = (val: number) => {
    const clamped = Math.min(42, Math.max(38, Number(val.toFixed(4))));
    setFreq(clamped);
    setManualInput(clamped.toFixed(4));
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseFloat(manualInput.trim());
    if (Number.isNaN(parsed)) {
      onAudioFeedback('error');
      setStatusNotice('请输入合法频率数值。');
      return;
    }
    setFrequencySafe(parsed);
    handleLockAttempt(parsed);
  };

  const handleLockAttempt = (candidate = freq) => {
    if (Math.abs(candidate - TARGET_PRIMARY_FREQ) <= 0.03) {
      if (incidentsResolvedCount < 3) {
        onAudioFeedback('error');
        setStatusNotice('沉井与走廊仍存在强干扰源，请先在「多路监看」完成全部夜班异常处置后再锁定。');
        return;
      }
      onAudioFeedback('lock');
      setInspectChannel('resonance');
      setStatusNotice('已锁定 40.4317 MHz 谐振频点并完成声学转录。');
      onUnlockResonance();
      return;
    }

    if (Math.abs(candidate - TARGET_BUOY_FREQ) <= 0.08) {
      onAudioFeedback('click');
      setInspectChannel('buoy');
      setStatusNotice('已调谐至港外航标遥测频段。');
      return;
    }

    onAudioFeedback('error');
    setInspectChannel('none');
    setStatusNotice('当前频点仅有白噪声底噪，未检测到可解调声学载波。');
  };

  const activeTranscript =
    inspectChannel === 'resonance' || spectrumDecoded
      ? DECODED_TRANSCRIPTS.resonance
      : inspectChannel === 'buoy'
        ? DECODED_TRANSCRIPTS.buoy
        : null;

  return (
    <div className="spectrum-panel">
      <div className="panel-card-head">
        <h2>七号沉井水听器频谱仪</h2>
        <span className="mono-chip">{freq.toFixed(4)} MHz</span>
      </div>

      <div className="oscilloscope-box">
        <svg viewBox="0 0 760 190" className="oscilloscope-svg" role="img" aria-label="声学频谱波形">
          <defs>
            <linearGradient id={`${uid}-wave`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor={resonanceStrength > 0.72 ? '#f87171' : '#7dd3fc'} />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <rect width="760" height="190" fill="#0d1722" rx="6" />
          {[38, 95, 152].map((y) => (
            <line key={y} x1="0" y1={y} x2="760" y2={y} stroke="#1f3144" strokeWidth="1" />
          ))}
          {[152, 304, 456, 608].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="190" stroke="#1f3144" strokeWidth="1" />
          ))}
          <path d={wavePath} fill="none" stroke={`url(#${uid}-wave)`} strokeWidth="2.2" />
          <text x="16" y="24" fill="#9fb6cc" fontSize="11.5" fontFamily="Geist Mono, monospace">
            HYDROPHONE WELL-07 · RESONANCE LOCK: {Math.round(resonanceStrength * 100)}%
          </text>
        </svg>
      </div>

      <div className="tuner-controls">
        <input
          type="range"
          min={38}
          max={42}
          step={0.0001}
          value={freq}
          onChange={(e) => setFrequencySafe(Number.parseFloat(e.target.value))}
          className="freq-slider"
          aria-label="频率调节滑块"
        />

        <div className="tuner-nudge-row">
          <div className="nudge-group">
            <button type="button" className="btn-clinical-outline" onClick={() => setFrequencySafe(freq - 0.1)}>
              -0.1
            </button>
            <button type="button" className="btn-clinical-outline" onClick={() => setFrequencySafe(freq - 0.01)}>
              -0.01
            </button>
            <button type="button" className="btn-clinical-outline" onClick={() => setFrequencySafe(freq - 0.0001)}>
              -0.0001
            </button>
            <button type="button" className="btn-clinical-outline" onClick={() => setFrequencySafe(freq + 0.0001)}>
              +0.0001
            </button>
            <button type="button" className="btn-clinical-outline" onClick={() => setFrequencySafe(freq + 0.01)}>
              +0.01
            </button>
            <button type="button" className="btn-clinical-outline" onClick={() => setFrequencySafe(freq + 0.1)}>
              +0.1
            </button>
          </div>

          <form className="freq-input-form" onSubmit={handleManualSubmit}>
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="频率 (MHz)"
              autoComplete="off"
            />
            <button type="submit" className="btn-clinical-primary">
              锁定频点
            </button>
          </form>
        </div>
      </div>

      {statusNotice && <div className="clinical-notice-line">{statusNotice}</div>}

      {activeTranscript && (
        <article className="transcript-card">
          <div className="transcript-head">
            <strong>{activeTranscript.title}</strong>
            <span className="mono-chip">{activeTranscript.freq}</span>
          </div>
          {isResonanceLocked && (
            <div className="clinical-audio-bar">
              <button
                type="button"
                className="btn-clinical-primary"
                onClick={() => onToggleVoice('voice-sw1114-404317.mp3')}
              >
                {playingVoice === 'voice-sw1114-404317.mp3' ? (
                  <Square size={12} fill="currentColor" />
                ) : (
                  <Play size={13} fill="currentColor" />
                )}
                <span>
                  {playingVoice === 'voice-sw1114-404317.mp3'
                    ? '停止取样录音'
                    : '播放 SW-1114 水下原始录音'}
                </span>
              </button>
              <span className="clinical-audio-dur">40.4317 MHz · 00:35</span>
            </div>
          )}
          {activeTranscript.lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </article>
      )}
    </div>
  );
};
