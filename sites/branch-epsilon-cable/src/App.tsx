import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Shield,
  RotateCcw,
  Radio,
  Tv,
  Play,
  Square,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
} from 'lucide-react';
import { ArchiveAudioEngine, emitConsoleForensics } from '@refract/audio-fx';
import { buildCrossSiteHandoffUrl, issueResonanceToken } from '@refract/protocol';
import { HeatTypeText } from '@refract/motion';
import {
  BROADCAST_VOICE_TRANSCRIPT,
  CABLE_CHANNELS,
  TARGET_GHOST_FREQ,
  TELETEXT_PAGES,
} from './data/cableData.ts';
import {
  computeEpsilonStage,
  loadEpsilonState,
  resetEpsilonState,
  saveEpsilonState,
  type CableChannelId,
  type EpsilonEnding,
  type EpsilonState,
} from './state/epsilonState.ts';
import { CableTowerCrest } from './components/artworks/CableTowerCrest.tsx';
import { AnalogBroadcastScreenSvg } from './components/artworks/AnalogBroadcastScreenSvg.tsx';

const HUB_DEFAULT_URL =
  (import.meta.env.VITE_URL_HUB as string | undefined) || 'http://localhost:5170';

export const App: React.FC = () => {
  const audioRef = useRef<ArchiveAudioEngine | null>(null);

  const [state, setState] = useState<EpsilonState>(() => loadEpsilonState());
  const [channel, setChannel] = useState<CableChannelId>('CH01');
  const [frequencyMhz, setFrequencyMhz] = useState<number>(39.12);
  const [teletextCode, setTeletextCode] = useState<string>('100');
  const [teletextInput, setTeletextInput] = useState<string>('100');
  const [teletextError, setTeletextError] = useState<string | null>(null);

  const [overrideInput, setOverrideInput] = useState('');
  const [overrideError, setOverrideError] = useState<string | null>(null);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  const stage = useMemo(() => computeEpsilonStage(state), [state]);

  const freqDelta = Math.abs(frequencyMhz - TARGET_GHOST_FREQ);
  const clarity01 = Math.max(0, Math.min(1, 1 - freqDelta / 0.55));
  const isCurrentlyLocked = channel === 'TUNER' && freqDelta <= 0.015;

  const resonanceToken = useMemo(() => issueResonanceToken('SLOT-EPSILON', '0317'), []);
  const handoffUrl = useMemo(
    () => buildCrossSiteHandoffUrl(HUB_DEFAULT_URL, resonanceToken),
    [resonanceToken],
  );

  const updateState = (updater: (prev: EpsilonState) => EpsilonState) => {
    setState((prev) => {
      const next = updater(prev);
      saveEpsilonState(next);
      return next;
    });
  };

  useEffect(() => {
    audioRef.current = new ArchiveAudioEngine({ basePath: `${import.meta.env.BASE_URL}audio` });
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setConfig({
      muted: state.audioMuted,
      reducedIntensity: state.reducedIntensity,
      stage,
    });
  }, [state.audioMuted, state.reducedIntensity, stage]);

  useEffect(() => {
    audioRef.current?.setStaticBed(channel === 'TUNER' && !state.ending, clarity01);
  }, [channel, clarity01, state.ending]);

  useEffect(() => {
    emitConsoleForensics({
      siteCode: 'BAIXI-CABLE-1999',
      stage,
      lines: [
        'Broadcast Desk: tv.baixi-cable.local (1999-11-14 03:17 Coaxial Carrier)',
        'Unauthorized UHF harmonic locked near 40.4317 MHz | Teletext service pages: P100, P317, P404',
      ],
    });
  }, [stage]);

  useEffect(() => {
    const base = '白汐有线电视 · 1999 图文点播与午夜应急播控台';
    document.title = base;
    if (stage < 2 || state.reducedIntensity) return;
    const timer = window.setInterval(() => {
      const s = new Date().getSeconds();
      document.title = s % 12 === 0 ? '40.4317 MHz · 异常插播中' : base;
    }, 1000);
    return () => {
      window.clearInterval(timer);
      document.title = base;
    };
  }, [stage, state.reducedIntensity]);

  const handleSelectChannel = (nextCh: CableChannelId) => {
    audioRef.current?.playCue('click');
    setChannel(nextCh);
    updateState((prev) =>
      prev.watchedChannels.includes(nextCh)
        ? prev
        : { ...prev, watchedChannels: [...prev.watchedChannels, nextCh] },
    );
  };

  const handleFreqChange = (nextFreq: number) => {
    const rounded = Number(nextFreq.toFixed(4));
    setFrequencyMhz(rounded);
    if (channel !== 'TUNER') {
      setChannel('TUNER');
    }
    if (Math.abs(rounded - TARGET_GHOST_FREQ) <= 0.015 && !state.lockedGhostSignal) {
      audioRef.current?.playCue('salvage');
      updateState((prev) => ({
        ...prev,
        lockedGhostSignal: true,
        watchedChannels: prev.watchedChannels.includes('TUNER')
          ? prev.watchedChannels
          : [...prev.watchedChannels, 'TUNER'],
      }));
    }
  };

  const handleTeletextLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = teletextInput.trim().toUpperCase().replace(/^P/, '');
    const page = TELETEXT_PAGES[clean];
    if (!page) {
      audioRef.current?.playCue('error');
      setTeletextError(`图文页 P${clean || '---'} 无有效帧数据。`);
      return;
    }
    audioRef.current?.playCue(clean === '404' ? 'salvage' : 'click');
    setTeletextError(null);
    setTeletextCode(clean);
    updateState((prev) =>
      prev.visitedTeletext.includes(clean)
        ? prev
        : { ...prev, visitedTeletext: [...prev.visitedTeletext, clean] },
    );
  };

  const handleQuickTeletext = (code: string) => {
    setTeletextInput(code);
    setTeletextCode(code);
    setTeletextError(null);
    audioRef.current?.playCue(code === '404' ? 'salvage' : 'click');
    updateState((prev) =>
      prev.visitedTeletext.includes(code)
        ? prev
        : { ...prev, visitedTeletext: [...prev.visitedTeletext, code] },
    );
  };

  const handleToggleBroadcastVoice = () => {
    const file = 'voice-epsilon-broadcast.mp3';
    if (state.audioMuted) {
      updateState((prev) => ({ ...prev, audioMuted: false, heardBroadcastTape: true }));
      audioRef.current?.setConfig({
        muted: false,
        reducedIntensity: state.reducedIntensity,
        stage,
      });
    } else if (!state.heardBroadcastTape) {
      updateState((prev) => ({ ...prev, heardBroadcastTape: true }));
    }
    void audioRef.current?.toggleVoice(file, setPlayingVoice);
  };

  const handleChooseEnding = (ending: EpsilonEnding) => {
    if (ending === 'phase-cancel') {
      const norm = overrideInput.trim().toUpperCase();
      const ok =
        norm === 'EBS-0317-OFF' ||
        norm === 'EBS0317OFF' ||
        norm === 'LIGHTHOUSE-0317';
      if (!ok) {
        audioRef.current?.playCue('error');
        setOverrideError('播控反相静默密令错误，请调阅图文信息页 P404 核实。');
        return;
      }
      setOverrideError(null);
      audioRef.current?.playCue('salvage');
    } else {
      audioRef.current?.playCue('anomaly');
    }
    updateState((prev) => ({ ...prev, ending }));
  };

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(resonanceToken);
      setCopiedToken(true);
      window.setTimeout(() => setCopiedToken(false), 2200);
    } catch {
      setCopiedToken(false);
    }
  };

  const handleReset = () => {
    audioRef.current?.stopVoice();
    audioRef.current?.setStaticBed(false, 0);
    setPlayingVoice(null);
    const fresh = resetEpsilonState();
    setState(fresh);
    setChannel('CH01');
    setFrequencyMhz(39.12);
    setTeletextCode('100');
    setTeletextInput('100');
    setTeletextError(null);
    setOverrideInput('');
    setOverrideError(null);
  };

  const activeChannelSpec =
    CABLE_CHANNELS.find((c) => c.id === channel) ?? CABLE_CHANNELS[0]!;
  const activeTeletext = TELETEXT_PAGES[teletextCode] ?? TELETEXT_PAGES['100']!;
  const readyForControl = state.lockedGhostSignal && state.visitedTeletext.includes('404');

  return (
    <div className={`cable-shell stage-${stage} ${state.reducedIntensity ? 'is-reduced' : ''}`}>
      {/* Classic 1999 Municipal Broadcast Blue Masthead */}
      <header className="bxtv-header">
        <div className="bxtv-container bxtv-header-inner">
          <div className="bxtv-brand">
            <CableTowerCrest size={52} />
            <div>
              <h1>白汐市有线电视台 · 图文点播与午夜播控网</h1>
              <div className="bxtv-sub">
                tv.baixi-cable.local　|　1999 年 11 月 14 日 凌晨值班网管终端　|　热线：0590-4040317
              </div>
            </div>
          </div>

          <div className="win98-toolbar">
            <button
              type="button"
              className="win98-btn"
              onClick={() => {
                const nextMuted = !state.audioMuted;
                updateState((p) => ({ ...p, audioMuted: nextMuted }));
                if (!nextMuted) audioRef.current?.unlock();
              }}
            >
              {state.audioMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              <span>{state.audioMuted ? '静音' : '声景'}</span>
            </button>
            <button
              type="button"
              className={`win98-btn ${state.reducedIntensity ? 'is-pressed' : ''}`}
              onClick={() =>
                updateState((p) => ({ ...p, reducedIntensity: !p.reducedIntensity }))
              }
            >
              <Shield size={13} />
              <span>缓和</span>
            </button>
            <button type="button" className="win98-btn" onClick={handleReset}>
              <RotateCcw size={13} />
              <span>复位</span>
            </button>
          </div>
        </div>
      </header>

      {/* 1999 Scrolling Notice Bar (static in reduced mode) */}
      <div className="cable-ticker-bar">
        <div className="bxtv-container ticker-inner">
          <span className="ticker-badge">播控字幕</span>
          <span className="ticker-text">{activeChannelSpec.marquee}</span>
        </div>
      </div>

      {/* Main 1999 Silver-Bevel Broadcast Workbench */}
      <main className="bxtv-container cable-main">
        <div className="broadcast-grid">
          {/* Left: CRT Monitor + Analog Channel Selector + VHF Fine Tuner */}
          <section className="win98-window">
            <div className="win98-titlebar">
              <div className="titlebar-left">
                <Tv size={14} />
                <span>
                  监视器 A · {activeChannelSpec.name} ({activeChannelSpec.freqLabel})
                </span>
              </div>
              <span className="mono-chip">
                {channel === 'TUNER' ? `${frequencyMhz.toFixed(4)} MHz` : activeChannelSpec.presetNo}
              </span>
            </div>

            <div className="monitor-bezel">
              <AnalogBroadcastScreenSvg
                channel={channel}
                frequencyMhz={frequencyMhz}
                clarity01={clarity01}
                lockedGhost={isCurrentlyLocked || state.lockedGhostSignal}
                stage={stage}
              />
            </div>

            {/* Channel Preset Bar */}
            <div className="channel-bar">
              {CABLE_CHANNELS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`win98-btn ch-btn ${channel === ch.id ? 'is-selected' : ''}`}
                  onClick={() => handleSelectChannel(ch.id)}
                >
                  <span className="ch-no">{ch.presetNo}</span>
                  <span>{ch.name}</span>
                </button>
              ))}
            </div>

            {/* Analog Fine-Tuner Deck */}
            <div className="tuner-deck">
              <div className="tuner-head">
                <div className="tuner-title">
                  <Radio size={14} />
                  <span>模拟手动微调旋钮 (38.0000 – 43.0000 MHz)</span>
                </div>
                <strong className={isCurrentlyLocked ? 'lock-ok' : 'freq-readout'}>
                  {frequencyMhz.toFixed(4)} MHz {isCurrentlyLocked ? '· 信号锁定' : ''}
                </strong>
              </div>

              <div className="tuner-sliders">
                <label className="slider-row">
                  <span>粗调</span>
                  <input
                    type="range"
                    min={38}
                    max={43}
                    step={0.05}
                    value={frequencyMhz}
                    onChange={(e) => handleFreqChange(Number(e.target.value))}
                  />
                </label>
                <label className="slider-row">
                  <span>细调</span>
                  <input
                    type="range"
                    min={40.2317}
                    max={40.6317}
                    step={0.001}
                    value={Math.min(40.6317, Math.max(40.2317, frequencyMhz))}
                    onChange={(e) => handleFreqChange(Number(e.target.value))}
                  />
                </label>
                <div className="step-nudges">
                  <button
                    type="button"
                    className="win98-btn"
                    onClick={() => handleFreqChange(Math.max(38, frequencyMhz - 0.01))}
                  >
                    -0.01
                  </button>
                  <button
                    type="button"
                    className="win98-btn"
                    onClick={() => handleFreqChange(Math.max(38, frequencyMhz - 0.001))}
                  >
                    -0.001
                  </button>
                  <button
                    type="button"
                    className="win98-btn"
                    onClick={() => handleFreqChange(Math.min(43, frequencyMhz + 0.001))}
                  >
                    +0.001
                  </button>
                  <button
                    type="button"
                    className="win98-btn"
                    onClick={() => handleFreqChange(Math.min(43, frequencyMhz + 0.01))}
                  >
                    +0.01
                  </button>
                  <span className="signal-meter">
                    清晰度：{Math.round(clarity01 * 100)}%
                  </span>
                </div>
              </div>

              {state.lockedGhostSignal && (
                <div className="intercept-tape-box">
                  <div className="intercept-row">
                    <strong>已截获 40.4317 MHz 凌晨应急广播录音磁带</strong>
                    <button
                      type="button"
                      className="win98-btn primary-98"
                      onClick={handleToggleBroadcastVoice}
                    >
                      {playingVoice === 'voice-epsilon-broadcast.mp3' ? (
                        <>
                          <Square size={12} /> 停止磁带
                        </>
                      ) : (
                        <>
                          <Play size={12} /> 播放截获录音
                        </>
                      )}
                    </button>
                  </div>
                  <p className="tape-transcript">{BROADCAST_VOICE_TRANSCRIPT}</p>
                </div>
              )}
            </div>
          </section>

          {/* Right Column: 1999 Program Schedule Table & Teletext Reader */}
          <aside className="right-stack">
            {/* Program Guide Table */}
            <div className="win98-window">
              <div className="win98-titlebar">
                <span>频道节目表 · {activeChannelSpec.name}</span>
              </div>
              <div className="window-pad">
                <p className="schedule-note">{activeChannelSpec.scheduleNote}</p>
                <table className="epg-table">
                  <thead>
                    <tr>
                      <th>时段</th>
                      <th>节目内容</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeChannelSpec.programGuide.map((row, idx) => (
                      <tr key={idx}>
                        <td className="mono-cell">{row.time}</td>
                        <td>{row.title}</td>
                        <td>{row.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 1999 Teletext Information System */}
            <div className="win98-window">
              <div className="win98-titlebar">
                <div className="titlebar-left">
                  <FileText size={14} />
                  <span>有线图文信息台 (Teletext)</span>
                </div>
                <span className="mono-chip">P{activeTeletext.code}</span>
              </div>
              <div className="window-pad">
                <form className="teletext-bar" onSubmit={handleTeletextLookup}>
                  <input
                    type="text"
                    maxLength={4}
                    value={teletextInput}
                    onChange={(e) => setTeletextInput(e.target.value)}
                    placeholder="三位页码"
                    aria-label="图文页码"
                  />
                  <button type="submit" className="win98-btn">
                    翻页
                  </button>
                  <button
                    type="button"
                    className="win98-btn"
                    onClick={() => handleQuickTeletext('100')}
                  >
                    P100
                  </button>
                  <button
                    type="button"
                    className="win98-btn"
                    onClick={() => handleQuickTeletext('108')}
                  >
                    P108
                  </button>
                </form>

                {teletextError && <div className="error-msg">{teletextError}</div>}

                <div className="teletext-screen">
                  <div className="tt-top">
                    <span>P{activeTeletext.code} {activeTeletext.category}</span>
                    <span>{activeTeletext.updatedAt}</span>
                  </div>
                  <div className="tt-title">{activeTeletext.title}</div>
                  <div className="tt-lines">
                    {activeTeletext.lines.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                  {activeTeletext.highlight && (
                    <div className="tt-highlight">{activeTeletext.highlight}</div>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom: Transmitter Master Control Decision Panel */}
        <section className="win98-window control-panel-section">
          <div className="win98-titlebar">
            <span>广电大楼六层播控室 · 凌晨发射机应急处置台</span>
            <span className="mono-chip">
              {readyForControl ? '已就绪' : '待锁频与核阅图文'}
            </span>
          </div>

          <div className="window-pad">
            {!readyForControl ? (
              <div className="pending-box">
                <p>执行发射机应急处置前，请先完成两项播控排查：</p>
                <ul>
                  <li className={state.lockedGhostSignal ? 'done-item' : ''}>
                    1. 切换至「模拟微调波段」，将手动调谐器精准锁定至异常插播频点
                  </li>
                  <li className={state.visitedTeletext.includes('404') ? 'done-item' : ''}>
                    2. 在右侧「有线图文信息台」翻阅播控技师沈微留存的应急处置页
                  </li>
                </ul>
              </div>
            ) : !state.ending ? (
              <div className="ending-choices-3">
                <div className="decision-card">
                  <h3>方案一：全城并网转播</h3>
                  <p>
                    将 40.4317 MHz 非标视频流并入白汐有线一套 CH-01 主发射机，向全市有线电视用户同步直播。
                  </p>
                  <button
                    type="button"
                    className="win98-btn"
                    onClick={() => handleChooseEnding('simulcast')}
                  >
                    并入主网转播
                  </button>
                </div>

                <div className="decision-card">
                  <h3>方案二：物理拉闸停播</h3>
                  <p>
                    立即切断六层播控室主电源与备用电池组，强行停止全部模拟频道发射。
                  </p>
                  <button
                    type="button"
                    className="win98-btn"
                    onClick={() => handleChooseEnding('power-cut')}
                  >
                    切断总闸电源
                  </button>
                </div>

                <div className="decision-card is-recommended">
                  <h3>方案三：反相载波静默覆写</h3>
                  <p>
                    依图文页 P404 及截获语音磁带，输入播控切断密令，向干线注入 1kHz 标准彩条反相波以彻底抵消 40.4317 MHz 幽灵驻波。
                  </p>
                  <div className="override-row">
                    <input
                      type="text"
                      value={overrideInput}
                      onChange={(e) => setOverrideInput(e.target.value)}
                      placeholder="反相静默密令"
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      className="win98-btn primary-98"
                      onClick={() => handleChooseEnding('phase-cancel')}
                    >
                      执行覆写
                    </button>
                  </div>
                  {overrideError && <div className="error-msg">{overrideError}</div>}
                </div>
              </div>
            ) : (
              <div className="ending-result-box">
                <h2>
                  {state.ending === 'simulcast' && '结局 A · 《全城雪花》'}
                  {state.ending === 'power-cut' && '结局 B · 《余辉播映》'}
                  {state.ending === 'phase-cancel' && '真结局 C · 《反相静默》'}
                </h2>

                <div className="ending-copy">
                  <HeatTypeText
                    text={
                      state.ending === 'simulcast'
                        ? '你推上了主网并机推杆。1999 年 11 月 14 日凌晨 03:17，白汐市三万两千台处于待机状态的显像管电视同时自动通电——漆黑的客厅里亮起雪白浓雾与七号防波堤的老灯塔，屏幕里那道雨衣身影缓慢地转过头，望向每一扇亮着蓝光的窗户。'
                        : state.ending === 'power-cut'
                          ? '你拉下了播控室总电闸，整座广电大楼陷入死寂。然而五秒之后，监视器 A 的绿光屏幕却在无电源状态下再度亮起：PM5544 彩条测试卡缓缓褪成惨白，底栏的时间永远定格在 1999-11-14 03:17:00，听筒里传来 0590-4040317 的忙音。'
                          : 'EBS-0317-OFF 核验通过。1kHz 标准单频校准音瞬间灌满全市同轴干线，将 40.4317 MHz 的倒灌驻波完美抵消。监视器里的雾气像退潮一样收进雪花边缘，画面恢复成干净平稳的 PM5544 彩条测试卡。次日清晨白汐港顺利复航，没有人知道昨夜凌晨三点十七分曾差点发生什么。'
                    }
                    tone={state.ending === 'phase-cancel' ? 'blue' : 'crimson'}
                    cps={42}
                    disabled={state.reducedIntensity}
                  />
                </div>

                <div className="echo-strip">
                  <div>
                    <strong>跨世界观回响凭证（可选彩蛋）</strong>
                    <span className="echo-sub">可携回总站《白汐折镜》收录 1999 午夜插播回响</span>
                  </div>
                  <div className="echo-actions">
                    <code className="echo-code">{resonanceToken}</code>
                    <button type="button" className="win98-btn" onClick={handleCopyToken}>
                      {copiedToken ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedToken ? '已复制' : '复制回响码'}</span>
                    </button>
                    <a
                      className="win98-btn primary-98"
                      href={handoffUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>返回总站</span>
                      <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  className="win98-btn"
                  onClick={() => updateState((p) => ({ ...p, ending: null }))}
                >
                  重新执行播控处置
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bxtv-footer">
        白汐市广播电视局有线网络管理中心版权所有 (1999) · 建议使用 800×600 分辨率及 IE 5.0 浏览器浏览 · 报修电话 0590-4040317
      </footer>
    </div>
  );
};
