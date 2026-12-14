import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Shield,
  RotateCcw,
  ArrowUpRight,
  Copy,
  Check,
  Play,
  Square,
} from 'lucide-react';
import { emitConsoleForensics } from '@refract/audio-fx';
import { buildCrossSiteHandoffUrl, issueResonanceToken } from '@refract/protocol';
import { useMicroShake, useSpringIndicator } from '@refract/motion';
import {
  CAMERA_ACTIONS,
  CAMERAS,
  SHIFT_INCIDENTS,
  SHIFT_RULES,
  type CameraId,
} from './data/stationData.ts';
import {
  computeBetaSoundStage,
  loadBetaState,
  resetBetaState,
  saveBetaState,
  type BetaEnding,
  type BetaState,
} from './state/betaState.ts';
import { StationAudioEngine, type JumpscareKind } from './audio/stationAudio.ts';
import { CameraFeedSvg, StationCrest } from './components/StationArtworks.tsx';
import { JumpscareOverlay } from './components/JumpscareOverlay.tsx';
import { SpectrumTuner } from './components/SpectrumTuner.tsx';

type NavSection = 'monitor' | 'rules' | 'spectrum' | 'lockdown';

const HUB_DEFAULT_URL =
  (import.meta.env.VITE_URL_HUB as string | undefined) || 'http://localhost:5170';

export const App: React.FC = () => {
  const audioRef = useRef<StationAudioEngine | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const scareTimerRef = useRef<number | null>(null);

  const [state, setState] = useState<BetaState>(() => loadBetaState());
  const [nav, setNav] = useState<NavSection>('monitor');
  const [selectedCam, setSelectedCam] = useState<CameraId>('CAM-01');
  const [activeScare, setActiveScare] = useState<JumpscareKind | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
  const [copiedToken, setCopiedToken] = useState(false);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);

  const currentIncident = useMemo(
    () => SHIFT_INCIDENTS.find((inc) => !state.resolvedIncidents.includes(inc.id)) ?? null,
    [state.resolvedIncidents],
  );

  const [countdown, setCountdown] = useState<number>(currentIncident?.durationSec ?? 0);

  const soundStage = useMemo(() => computeBetaSoundStage(state), [state]);
  const resonanceToken = useMemo(() => issueResonanceToken('SLOT-BETA', '0317'), []);
  const handoffUrl = useMemo(
    () => buildCrossSiteHandoffUrl(HUB_DEFAULT_URL, resonanceToken),
    [resonanceToken],
  );

  const navIndicator = useSpringIndicator(
    navRef,
    `${nav}-${state.spectrumDecoded}-${state.ending ?? 'open'}`,
    '.is-active',
    { zeta: 0.72, omega: 28 },
  );

  const shakeTransform = useMicroShake(shakeCount, !state.reducedIntensity);

  const updateState = useCallback((updater: (prev: BetaState) => BetaState) => {
    setState((prev) => {
      const next = updater(prev);
      saveBetaState(next);
      return next;
    });
  }, []);

  useEffect(() => {
    audioRef.current = new StationAudioEngine();
    return () => {
      if (scareTimerRef.current !== null) window.clearTimeout(scareTimerRef.current);
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setConfig({
      muted: state.audioMuted,
      reducedIntensity: state.reducedIntensity,
      stage: soundStage,
    });
  }, [state.audioMuted, state.reducedIntensity, soundStage]);

  useEffect(() => {
    emitConsoleForensics({
      siteCode: 'OBS07-ACOUSTIC',
      stage: soundStage,
      lines: [
        'Host: obs07.tidal-acoustic.internal | Well-07 Telemetry',
        'Hydrophone Resonance Override: 40.4317 MHz (SW-1114)',
      ],
    });
  }, [soundStage]);

  const fireJumpscare = useCallback(
    (kind: JumpscareKind, logText: string, clockTime: string) => {
      audioRef.current?.triggerJumpscareSound(kind);
      setActiveScare(kind);
      setShakeCount((c) => c + 1);

      updateState((prev) => ({
        ...prev,
        scareCount: prev.scareCount + 1,
        shiftLogs: [
          {
            id: `breach-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            time: clockTime,
            level: 'breach' as const,
            text: logText,
          },
          ...prev.shiftLogs,
        ].slice(0, 30),
      }));

      if (scareTimerRef.current !== null) window.clearTimeout(scareTimerRef.current);
      scareTimerRef.current = window.setTimeout(
        () => {
          setActiveScare(null);
        },
        state.reducedIntensity ? 2600 : 780,
      );
    },
    [state.reducedIntensity, updateState],
  );

  // Sync timer when current incident changes
  useEffect(() => {
    setCountdown(currentIncident?.durationSec ?? 0);
  }, [currentIncident?.id, currentIncident?.durationSec]);

  // Real-time incident tension countdown (pure setter inside interval to remain StrictMode-safe)
  useEffect(() => {
    if (!currentIncident || state.reducedIntensity || activeScare) return;

    const timer = window.setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [currentIncident, state.reducedIntensity, activeScare]);

  // Trigger timeout jumpscare cleanly outside state updater when countdown hits 0
  useEffect(() => {
    if (countdown > 0 || !currentIncident || state.reducedIntensity || activeScare) return;
    fireJumpscare(
      currentIncident.trapScare,
      `响应超时：${currentIncident.alertCam} 传感器发生瞬时突破冲击。`,
      currentIncident.clockTime,
    );
    setCountdown(currentIncident.durationSec);
  }, [countdown, currentIncident, state.reducedIntensity, activeScare, fireJumpscare]);

  const clockText = useMemo(() => {
    if (state.ending || state.spectrumDecoded) return '03:17';
    if (currentIncident) return currentIncident.clockTime;
    return '03:14';
  }, [currentIncident, state.ending, state.spectrumDecoded]);

  const canEnterLockdown =
    state.resolvedIncidents.length >= SHIFT_INCIDENTS.length && state.spectrumDecoded;

  const handleCamAction = (actionId: string) => {
    audioRef.current?.unlock();

    if (!currentIncident) {
      audioRef.current?.playCue('click');
      return;
    }

    if (actionId === currentIncident.resolveActionId) {
      audioRef.current?.playCue('salvage');
      updateState((prev) => {
        const logs = [
          {
            id: `ok-${currentIncident.id}`,
            time: currentIncident.clockTime,
            level: 'normal' as const,
            text: currentIncident.resolveLog,
          },
          ...(currentIncident.nextWarning
            ? [
                {
                  id: `next-${currentIncident.id}`,
                  time: currentIncident.nextWarning.slice(0, 5),
                  level: 'warn' as const,
                  text: currentIncident.nextWarning,
                },
              ]
            : []),
          ...prev.shiftLogs,
        ];
        return {
          ...prev,
          resolvedIncidents: [...prev.resolvedIncidents, currentIncident.id],
          shiftLogs: logs.slice(0, 30),
        };
      });
      return;
    }

    if (currentIncident.trapActionIds.includes(actionId)) {
      fireJumpscare(
        currentIncident.trapScare,
        `误触值班规程陷阱：${actionId} 触发直接镜面突破。`,
        currentIncident.clockTime,
      );
      return;
    }

    audioRef.current?.playCue('error');
    updateState((prev) => ({
      ...prev,
      shiftLogs: [
        {
          id: `noop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: currentIncident.clockTime,
          level: 'warn' as const,
          text: `通道 ${selectedCam} 当前操作未消除核心异常，请参照《夜班守则》批注。`,
        },
        ...prev.shiftLogs,
      ].slice(0, 30),
    }));
  };

  const handleToggleVoice = useCallback(
    (file: string) => {
      if (state.audioMuted) {
        audioRef.current?.forceUnmute(soundStage);
        updateState((prev) => ({ ...prev, audioMuted: false }));
      }
      void audioRef.current?.toggleVoice(file, setPlayingVoice);
    },
    [soundStage, state.audioMuted, updateState],
  );

  const handleTuneActivity = useCallback((active: boolean, clarity01: number) => {
    audioRef.current?.setTunerStatic(active, clarity01);
  }, []);

  const handleUnlockResonance = () => {
    const shouldFireClimax = !state.climaxScareSeen;
    updateState((prev) => ({
      ...prev,
      spectrumDecoded: true,
      climaxScareSeen: true,
      shiftLogs: [
        {
          id: 'spec-404317',
          time: '03:17',
          level: 'breach' as const,
          text: '已锁定 40.4317 MHz 并完整转录 SW-1114 水下录音——B3-0412 玻璃外侧探测到 03:17 正面直视冲击。',
        },
        ...prev.shiftLogs,
      ].slice(0, 30),
    }));

    if (shouldFireClimax) {
      window.setTimeout(() => {
        fireJumpscare(
          'glass-face',
          '03:17 · 观测镜面完全对齐：通道「终班封锁」已迫近临界值。',
          '03:17',
        );
      }, 650);
    }

    if (!state.audioMuted) {
      window.setTimeout(
        () => {
          void audioRef.current?.toggleVoice('voice-sw1114-404317.mp3', setPlayingVoice);
        },
        shouldFireClimax ? 1850 : 280,
      );
    }
  };

  const handleTriggerEnding = (choice: BetaEnding) => {
    audioRef.current?.unlock();
    audioRef.current?.playCue(choice === 'flood' ? 'salvage' : 'anomaly');
    updateState((prev) => ({
      ...prev,
      ending: choice,
      shiftLogs: [
        {
          id: `end-${choice}`,
          time: '03:17',
          level: (choice === 'flood' ? 'normal' : 'breach') as 'normal' | 'breach',
          text:
            choice === 'flood'
              ? '终班协议执行：七号沉井注入隔离海水并死锁 B3 全层水密闸门。'
              : '终班协议执行：旁路放行 B3-0412 门禁，声学阵元监测到水面上升。',
        },
        ...prev.shiftLogs,
      ].slice(0, 30),
    }));
  };

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(resonanceToken);
      setCopiedToken(true);
      window.setTimeout(() => setCopiedToken(false), 2400);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReset = () => {
    if (!window.confirm('确认重置《第七潮汐声学与睡眠观测站》值班状态？')) return;
    if (scareTimerRef.current !== null) window.clearTimeout(scareTimerRef.current);
    audioRef.current?.stopVoice();
    audioRef.current?.setTunerStatic(false, 0);
    setActiveScare(null);
    const fresh = resetBetaState();
    setState(fresh);
    setNav('monitor');
    setSelectedCam('CAM-01');
    setCountdown(SHIFT_INCIDENTS[0]?.durationSec ?? 45);
  };

  const currentCamActions = CAMERA_ACTIONS.filter((a) => a.camId === selectedCam);
  const selectedCamMeta = CAMERAS.find((c) => c.id === selectedCam)!;

  return (
    <div
      className={`lab-shell ${state.reducedIntensity ? 'is-reduced-intensity' : ''}`}
      style={{ transform: shakeTransform }}
    >
      <JumpscareOverlay kind={activeScare} reducedIntensity={state.reducedIntensity} />

      {/* Bright Sterile 2019 Clinical Telemetry Header */}
      <header className="lab-header">
        <div className="lab-container lab-header-inner">
          <div className="lab-brand">
            <StationCrest size={34} />
            <span className="lab-brand-title">第七潮汐声学观测站</span>
          </div>

          <div ref={navRef} className="lab-nav-tabs" role="tablist">
            {navIndicator.visible && (
              <span
                className="lab-nav-glide"
                aria-hidden="true"
                style={{
                  transform: `translate3d(${navIndicator.x.toFixed(1)}px, 0, 0)`,
                  width: `${navIndicator.w.toFixed(1)}px`,
                }}
              />
            )}
            <button
              type="button"
              className={nav === 'monitor' ? 'is-active' : ''}
              onClick={() => {
                audioRef.current?.unlock();
                audioRef.current?.playCue('click');
                setNav('monitor');
              }}
            >
              多路监看
              {currentIncident && <span className="alert-dot-pulse" />}
            </button>
            <button
              type="button"
              className={nav === 'rules' ? 'is-active' : ''}
              onClick={() => {
                audioRef.current?.unlock();
                audioRef.current?.playCue('click');
                setNav('rules');
              }}
            >
              值班守则
            </button>
            <button
              type="button"
              className={nav === 'spectrum' ? 'is-active' : ''}
              onClick={() => {
                audioRef.current?.unlock();
                audioRef.current?.playCue('click');
                setNav('spectrum');
              }}
            >
              声学频谱
            </button>
            <button
              type="button"
              className={nav === 'lockdown' ? 'is-active' : ''}
              onClick={() => {
                audioRef.current?.unlock();
                audioRef.current?.playCue('click');
                setNav('lockdown');
              }}
            >
              终班封锁
            </button>
          </div>

          <div className="lab-tools">
            <span className={`shift-clock-chip ${currentIncident || clockText === '03:17' ? 'is-alarm' : ''}`}>
              {clockText}
            </span>
            <button
              type="button"
              className={`lab-icon-btn ${!state.audioMuted ? 'is-on' : ''}`}
              onClick={() => {
                updateState((p) => ({ ...p, audioMuted: !p.audioMuted }));
              }}
              title={state.audioMuted ? '开启监测声音（含突发警示音）' : '静音'}
            >
              {state.audioMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <button
              type="button"
              className={`lab-icon-btn ${state.reducedIntensity ? 'is-on' : ''}`}
              onClick={() =>
                updateState((p) => ({ ...p, reducedIntensity: !p.reducedIntensity }))
              }
              title="缓和模式（屏蔽强闪跳脸与计时催促）"
            >
              <Shield size={15} />
            </button>
            <button
              type="button"
              className="lab-icon-btn"
              onClick={handleReset}
              title="重置本班记录"
            >
              <RotateCcw size={14} />
            </button>
            <a className="hub-return-pill" href={HUB_DEFAULT_URL}>
              白汐折镜 <ArrowUpRight size={11} />
            </a>
          </div>
        </div>
      </header>

      <main className="lab-main">
        <div className="lab-container">
          {/* ── View 1: Multi-Camera CCTV Console ── */}
          {nav === 'monitor' && (
            <section>
              <div className="monitor-grid">
                <div className="monitor-stage-card">
                  <CameraFeedSvg
                    camId={selectedCam}
                    isAnomaly={currentIncident?.alertCam === selectedCam}
                    clockText={clockText}
                  />

                  <div className="cam-action-bar">
                    {currentIncident ? (
                      <div className="incident-alert-box">
                        <span>{currentIncident.summary}</span>
                        <span className="incident-timer">
                          {state.reducedIntensity ? '缓和等待中' : `${countdown}s`}
                        </span>
                      </div>
                    ) : (
                      <div className="calm-status-box">
                        {state.spectrumDecoded
                          ? '全通道异常已稳定至 03:17 临界态——可进入「终班封锁」作出最终处置。'
                          : 'B3 各通道表面静水压已暂稳——请切至「声学频谱」调谐至 40.4317 MHz 解码水听器语音。'}
                      </div>
                    )}

                    <div className="cam-controls-row">
                      <span className="cam-control-meta">
                        当前通道：{selectedCamMeta.id} · {selectedCamMeta.title}（{selectedCamMeta.roomCode}）
                      </span>
                      <div className="cam-buttons-group">
                        {currentCamActions.map((act) => (
                          <button
                            key={act.id}
                            type="button"
                            className="btn-clinical-outline"
                            onClick={() => handleCamAction(act.id)}
                          >
                            {act.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 4-Camera Rail */}
                <aside className="cam-rail">
                  {CAMERAS.map((cam) => {
                    const isAlert = currentIncident?.alertCam === cam.id;
                    const isSelected = selectedCam === cam.id;
                    return (
                      <button
                        key={cam.id}
                        type="button"
                        className={`cam-tile ${isSelected ? 'is-selected' : ''} ${
                          isAlert ? 'is-alerting' : ''
                        }`}
                        onClick={() => {
                          audioRef.current?.unlock();
                          audioRef.current?.playCamSwitch();
                          setSelectedCam(cam.id);
                        }}
                      >
                        <div className="cam-tile-top">
                          <span>{cam.id}</span>
                          <span>{isAlert ? '异常' : cam.roomCode}</span>
                        </div>
                        <div className="cam-tile-title">{cam.title}</div>
                        <div className="cam-tile-note">{cam.sensorNote}</div>
                      </button>
                    );
                  })}
                </aside>
              </div>

              <section className="logs-card">
                <div className="logs-card-head">
                  <h3>值班遥测日志</h3>
                  {state.resolvedIncidents.includes('inc-0040') && (
                    <div className="clinical-audio-inline">
                      <button
                        type="button"
                        className="btn-clinical-outline"
                        onClick={() => handleToggleVoice('voice-subj0412-murmur.mp3')}
                      >
                        {playingVoice === 'voice-subj0412-murmur.mp3' ? (
                          <Square size={12} fill="currentColor" />
                        ) : (
                          <Play size={13} fill="currentColor" />
                        )}
                        <span>
                          {playingVoice === 'voice-subj0412-murmur.mp3'
                            ? '停止梦呓回放'
                            : 'B3-0412 梦呓截获录音'}
                        </span>
                      </button>
                      <span className="clinical-audio-dur">00:24</span>
                    </div>
                  )}
                </div>
                <ul className="shift-log-list">
                  {state.shiftLogs.map((entry) => (
                    <li key={entry.id}>
                      <span className="log-time-mono">{entry.time}</span>
                      <span
                        className={
                          entry.level === 'breach'
                            ? 'log-breach'
                            : entry.level === 'warn'
                              ? 'log-warn'
                              : ''
                        }
                      >
                        {entry.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </section>
          )}

          {/* ── View 2: Night Shift Rules vs SW-1114 Overrides ── */}
          {nav === 'rules' && (
            <section className="rules-grid">
              {SHIFT_RULES.map((rule) => (
                <article key={rule.id} className="rule-card">
                  <span className="rule-code">{rule.code}</span>
                  <p className="rule-official">{rule.officialText}</p>
                  <div className="rule-override">{rule.shenWeiOverride}</div>
                </article>
              ))}
            </section>
          )}

          {/* ── View 3: Acoustic Spectrum Analyzer ── */}
          {nav === 'spectrum' && (
            <SpectrumTuner
              incidentsResolvedCount={state.resolvedIncidents.length}
              spectrumDecoded={state.spectrumDecoded}
              playingVoice={playingVoice}
              onUnlockResonance={handleUnlockResonance}
              onAudioFeedback={(kind) => {
                audioRef.current?.unlock();
                if (kind === 'lock') audioRef.current?.playTunerLock();
                else if (kind === 'error') audioRef.current?.playCue('error');
                else audioRef.current?.playCue('click');
              }}
              onToggleVoice={handleToggleVoice}
              onTuneActivity={handleTuneActivity}
            />
          )}

          {/* ── View 4: Final Shift Lockdown & Dual Ending ── */}
          {nav === 'lockdown' && (
            <section className="lockdown-panel">
              <h2>B3 层 03:17 终班隔离处置</h2>
              {!canEnterLockdown ? (
                <p>
                  当前夜班核查尚未完成：需在「多路监看」完成全部 3 轮突发异常响应并在「声学频谱」锁定水听器异常频点，方可开启终班闸门操控权。
                </p>
              ) : (
                <>
                  <p>
                    SW-1114 的水下取样与沈微对 B3-0412 的核查均已确认。请在 03:17 满潮前决定观测站今晚的处置方式：
                  </p>

                  {!state.ending ? (
                    <div className="choice-grid-beta">
                      <article className="choice-card-beta">
                        <h3>方案甲 · 《沉井注水封存》</h3>
                        <p>
                          永久闭合七号水听器沉井外阀并锁定 B3-0412 气密舱，把 1996 年水库淤泥与潮声继续隔绝在潮音街地底之下。
                        </p>
                        <button
                          type="button"
                          className="btn-clinical-primary"
                          onClick={() => handleTriggerEnding('flood')}
                        >
                          执行沉井封存
                        </button>
                      </article>

                      <article className="choice-card-beta">
                        <h3>方案乙 · 《断电旁路放行》</h3>
                        <p>
                          切断 B3 层声学反相屏蔽并解除 B3-0412 门禁，让被困在监测室与 2004 论坛镜面中的见证者林砚沿着水声归岸。
                        </p>
                        <button
                          type="button"
                          className="btn-clinical-red"
                          onClick={() => handleTriggerEnding('release')}
                        >
                          执行断电放行
                        </button>
                      </article>
                    </div>
                  ) : (
                    <div>
                      <div className="transcript-card">
                        <div className="transcript-head">
                          <strong>
                            {state.ending === 'flood'
                              ? '处置回执 · 深井水密闸门已落锁'
                              : '异常警报 · B3-0412 隔离舱门开启'}
                          </strong>
                          <span className="mono-chip">03:17 SHIFT CLOSED</span>
                        </div>
                        <p>
                          {state.ending === 'flood'
                            ? 'B3 水密闸门已落锁。七号沉井水位表指针停在 -18.4 m，白汐观测站重归枯燥平静的数据流。'
                            : 'B3-0412 房门于 03:17:04 自行弹开，走廊水波与地上浅滩里的窗影同时倒映出了同一条街灯。'}
                        </p>
                      </div>

                      <div className="echo-handoff-beta">
                        <span>
                          观测站回执编码（可携回《白汐折镜》档案库核验对照记录）：
                        </span>
                        <div className="echo-row-beta">
                          <span className="echo-token-pill">{resonanceToken}</span>
                          <button
                            type="button"
                            className="btn-clinical-outline"
                            onClick={() => void handleCopyToken()}
                          >
                            {copiedToken ? <Check size={14} /> : <Copy size={14} />}
                            {copiedToken ? '已复制编码' : '复制回执码'}
                          </button>
                          <a className="btn-clinical-primary" href={handoffUrl}>
                            携回执前往白汐折镜 <ArrowUpRight size={14} />
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
