import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Shield,
  RotateCcw,
  ArrowUpRight,
  Check,
  Copy,
  Play,
  Square,
  AlertTriangle,
  FileText,
  Compass,
  BookOpen,
  Lock,
  Unlock,
} from 'lucide-react';
import { ArchiveAudioEngine, emitConsoleForensics } from '@refract/audio-fx';
import { buildCrossSiteHandoffUrl, issueResonanceToken } from '@refract/protocol';
import { HeatTypeText } from '@refract/motion';
import {
  CHRONICLE_NOTICES,
  CLAN_HOUSES,
  CORRECT_LINEAGE,
  LINEAGE_REPAIR_OPTIONS,
  MAP_SURVEY_SITES,
  SEALED_DOSSIERS,
  SHEN_VOICE_TRANSCRIPT,
} from './data/chronicleData.ts';
import {
  computeGammaStage,
  loadGammaState,
  resetGammaState,
  saveGammaState,
  type GammaEnding,
  type GammaState,
} from './state/gammaState.ts';
import { ChronicleCrest } from './components/artworks/ChronicleCrest.tsx';
import { SubmergedMapSvg } from './components/artworks/SubmergedMapSvg.tsx';
import { GenealogyRubbingSvg } from './components/artworks/GenealogyRubbingSvg.tsx';
import { RelocationSealSvg } from './components/artworks/RelocationSealSvg.tsx';

type ChronicleTab = 'overview' | 'genealogy' | 'map' | 'dossier' | 'sealing';

const HUB_DEFAULT_URL =
  (import.meta.env.VITE_URL_HUB as string | undefined) || 'http://localhost:5170';

export const App: React.FC = () => {
  const audioRef = useRef<ArchiveAudioEngine | null>(null);

  const [state, setState] = useState<GammaState>(() => loadGammaState());
  const [activeTab, setActiveTab] = useState<ChronicleTab>('overview');
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(CHRONICLE_NOTICES[0]!.id);
  const [selectedHouseId, setSelectedHouseId] = useState<string>('house-1');
  const [waterLevelM, setWaterLevelM] = useState<number>(44);
  const [selectedSiteId, setSelectedSiteId] = useState<string>('site-shrine');

  const [dossierCodeInput, setDossierCodeInput] = useState('');
  const [operatorInput, setOperatorInput] = useState('');
  const [dossierError, setDossierError] = useState<string | null>(null);

  const [repairFeedback, setRepairFeedback] = useState<string | null>(null);
  const [sealPhraseInput, setSealPhraseInput] = useState('');
  const [sealError, setSealError] = useState<string | null>(null);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  const stage = useMemo(() => computeGammaStage(state), [state]);
  const lowTideAnomaly = waterLevelM <= 13;

  const resonanceToken = useMemo(() => issueResonanceToken('SLOT-GAMMA', '0317'), []);
  const handoffUrl = useMemo(
    () => buildCrossSiteHandoffUrl(HUB_DEFAULT_URL, resonanceToken),
    [resonanceToken],
  );

  const todayStamp = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const updateState = (updater: (prev: GammaState) => GammaState) => {
    setState((prev) => {
      const next = updater(prev);
      saveGammaState(next);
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
    emitConsoleForensics({
      siteCode: 'BAIXI-CHRONICLE-1996',
      stage,
      lines: [
        'Portal: chronicle.baixi-archive.gov (2012-06-18 Digitization Snapshot)',
        'Scanner Daemon Warning: Page "招潮志·七房" regenerated at 03:17 (Dossier BX-1996-07 / Proofed SW-1114)',
      ],
    });
  }, [stage]);

  useEffect(() => {
    const base = '白汐县地方志与沉水村宗谱数字化平台';
    document.title = base;
    if (stage < 2 || state.reducedIntensity) return;

    const timer = window.setInterval(() => {
      const s = new Date().getSeconds();
      document.title = s % 11 === 0 ? '招潮志 · 七房补录中' : base;
    }, 1000);
    return () => {
      window.clearInterval(timer);
      document.title = base;
    };
  }, [stage, state.reducedIntensity]);

  const handleTabChange = (tab: ChronicleTab) => {
    audioRef.current?.playCue('click');
    setActiveTab(tab);
  };

  const handleSelectHouse = (houseId: string) => {
    setSelectedHouseId(houseId);
    if (houseId === 'house-7') {
      updateState((prev) => {
        const nextCount = prev.seventhInspectCount + 1;
        const triggered = prev.tabooTriggered || nextCount >= 3;
        if (nextCount >= 3 && !prev.tabooTriggered) {
          audioRef.current?.playCue('anomaly');
        } else {
          audioRef.current?.playCue('click');
        }
        return {
          ...prev,
          seventhInspectCount: nextCount,
          tabooTriggered: triggered,
        };
      });
    } else {
      audioRef.current?.playCue('click');
    }
  };

  const handleWaterSliderChange = (nextVal: number) => {
    setWaterLevelM(nextVal);
    if (nextVal <= 13 && !state.discoveredLowTide) {
      audioRef.current?.playCue('anomaly');
      updateState((prev) => ({
        ...prev,
        discoveredLowTide: true,
      }));
    }
  };

  const handleSelectMapSite = (siteId: string) => {
    audioRef.current?.playCue('click');
    setSelectedSiteId(siteId);
    updateState((prev) =>
      prev.surveyedSites.includes(siteId)
        ? prev
        : { ...prev, surveyedSites: [...prev.surveyedSites, siteId] },
    );
  };

  const handleUnlockDossier = (e: React.FormEvent) => {
    e.preventDefault();
    const code = dossierCodeInput.trim().toUpperCase();
    const op = operatorInput.trim().toUpperCase();

    const codeOk = code === 'BX-1996-07' || code === 'BX199607';
    const opOk = op === 'SW-1114' || op === 'SW1114' || op === '沈微';

    if (!codeOk || !opOk) {
      audioRef.current?.playCue('error');
      setDossierError('档案核验未通过：卷宗编号与经办校对印记不匹配。');
      return;
    }

    audioRef.current?.playCue('salvage');
    setDossierError(null);
    updateState((prev) => ({
      ...prev,
      dossierUnlocked: true,
      readShenMarginalia: true,
    }));
  };

  const handleToggleVoice = () => {
    const file = 'voice-gamma-shenwei.mp3';
    if (state.audioMuted) {
      updateState((prev) => ({ ...prev, audioMuted: false, heardVoiceMemo: true }));
      audioRef.current?.setConfig({
        muted: false,
        reducedIntensity: state.reducedIntensity,
        stage,
      });
    } else if (!state.heardVoiceMemo) {
      updateState((prev) => ({ ...prev, heardVoiceMemo: true }));
    }
    void audioRef.current?.toggleVoice(file, setPlayingVoice);
  };

  const handleVerifyLineage = (e: React.FormEvent) => {
    e.preventDefault();
    const { branchTitle, relocationFate, gen17Entry } = state.lineageRepair;
    if (!branchTitle || !relocationFate || !gen17Entry) {
      audioRef.current?.playCue('error');
      setRepairFeedback('请先完整选择三项缺损世系栏位。');
      return;
    }

    const ok =
      branchTitle === CORRECT_LINEAGE.branchTitle &&
      relocationFate === CORRECT_LINEAGE.relocationFate &&
      gen17Entry === CORRECT_LINEAGE.gen17Entry;

    if (!ok) {
      audioRef.current?.playCue('error');
      setRepairFeedback('世系与原始迁建卷宗及旧志碑文存在矛盾，请核对卷宗与库底碑文后重新校录。');
      return;
    }

    audioRef.current?.playCue('salvage');
    setRepairFeedback('沉水第七房残缺世系已校录归正，现可前往「封卷裁决」执行最终归档。');
    updateState((prev) => ({
      ...prev,
      lineageVerified: true,
    }));
  };

  const handleChooseEnding = (ending: GammaEnding) => {
    if (ending === 'sealed-lighthouse') {
      const normalized = sealPhraseInput.trim().toUpperCase();
      const accepted =
        normalized === '寅初封灯' ||
        normalized === 'LIGHTHOUSE-0317' ||
        normalized === '封灯避讳';
      if (!accepted) {
        audioRef.current?.playCue('error');
        setSealError('封卷密印核验未通过，请查阅库底守灯碑阴拓文或旧志《招潮忌》。');
        return;
      }
      setSealError(null);
      audioRef.current?.playCue('salvage');
    } else {
      audioRef.current?.playCue('anomaly');
    }

    updateState((prev) => ({
      ...prev,
      ending,
    }));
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
    setPlayingVoice(null);
    const fresh = resetGammaState();
    setState(fresh);
    setActiveTab('overview');
    setSelectedHouseId('house-1');
    setWaterLevelM(44);
    setSelectedSiteId('site-shrine');
    setDossierCodeInput('');
    setOperatorInput('');
    setDossierError(null);
    setRepairFeedback(null);
    setSealPhraseInput('');
    setSealError(null);
  };

  const selectedNotice =
    CHRONICLE_NOTICES.find((n) => n.id === selectedNoticeId) ?? CHRONICLE_NOTICES[0]!;
  const selectedHouse = CLAN_HOUSES.find((h) => h.id === selectedHouseId) ?? CLAN_HOUSES[0]!;
  const selectedSite =
    MAP_SURVEY_SITES.find((s) => s.id === selectedSiteId) ?? MAP_SURVEY_SITES[0]!;

  const canSealArchive = state.dossierUnlocked && state.lineageVerified;

  return (
    <div
      className={`chronicle-shell stage-${stage} ${state.tabooTriggered ? 'is-taboo' : ''} ${
        state.reducedIntensity ? 'is-reduced' : ''
      }`}
    >
      {/* Classic 2012 Chinese County Government Top Utility Strip */}
      <div className="gov-topbar">
        <div className="gov-container gov-topbar-inner">
          <div className="gov-topbar-left">
            <span>白汐县人民政府地方志编纂委员会主管</span>
            <span className="sep">|</span>
            <span className="mono-txt">chronicle.baixi-archive.gov</span>
            <span className="sep">|</span>
            <span>{stage >= 2 ? '农历冬月十五 · 寅初 03:17' : '2012 年库区档案数字化专版'}</span>
          </div>
          <div className="gov-topbar-actions">
            <button
              type="button"
              className="util-btn"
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
              className={`util-btn ${state.reducedIntensity ? 'is-active' : ''}`}
              onClick={() =>
                updateState((p) => ({ ...p, reducedIntensity: !p.reducedIntensity }))
              }
            >
              <Shield size={13} />
              <span>缓和</span>
            </button>
            <button type="button" className="util-btn" onClick={handleReset}>
              <RotateCcw size={13} />
              <span>重置</span>
            </button>
          </div>
        </div>
      </div>

      {/* Crimson-Gold Official Chronicle Masthead */}
      <header className="gov-masthead">
        <div className="gov-container masthead-inner">
          <div className="masthead-brand">
            <ChronicleCrest size={60} />
            <div>
              <h1>白汐县地方志与沉水村宗谱数字化平台</h1>
              <p className="masthead-sub">
                白汐水库淹没区历史文献抢救性归档工程 · 馆藏微卷与世系核验系统
              </p>
            </div>
          </div>
          <div className="masthead-meta">
            <div>馆藏宗支：七房（公开六房 / 封存一房）</div>
            <div>咨询旧机：0590-4040317</div>
          </div>
        </div>
      </header>

      {/* Clean Government Portal Horizontal Navigation */}
      <nav className="gov-nav" aria-label="档案栏目导航">
        <div className="gov-container gov-nav-inner">
          {[
            { id: 'overview', label: '县志总览' },
            { id: 'genealogy', label: '沉水宗谱' },
            { id: 'map', label: '淹没舆图' },
            { id: 'dossier', label: '卷宗调阅' },
            { id: 'sealing', label: '封卷裁决' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`gov-nav-tab ${activeTab === item.id ? 'is-active' : ''}`}
              onClick={() => handleTabChange(item.id as ChronicleTab)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Cinnabar Taboo Backlash Banner (only appears if user broke the 3x lookup taboo) */}
      {state.tabooTriggered && (
        <div className="taboo-banner" role="alert">
          <div className="gov-container taboo-banner-inner">
            <AlertTriangle size={16} />
            <span>
              《招潮志》自动回写警示：检测到同一会话连续调阅第七房残谱达三次。系统已将今日日期（{todayStamp}）写入水底补录栏，请立即依古法修补并封卷。
            </span>
          </div>
        </div>
      )}

      {/* Main Archival Sheet Workspace */}
      <main className="gov-container chronicle-main">
        {/* TAB 1: 县志总览 */}
        {activeTab === 'overview' && (
          <section className="overview-grid">
            <aside className="archival-sidebar">
              <div className="panel-box">
                <div className="panel-head">
                  <BookOpen size={15} />
                  <span>公文与旧志目录</span>
                </div>
                <ul className="notice-list">
                  {CHRONICLE_NOTICES.map((notice) => (
                    <li key={notice.id}>
                      <button
                        type="button"
                        className={`notice-item-btn ${
                          selectedNotice.id === notice.id ? 'is-selected' : ''
                        }`}
                        onClick={() => {
                          audioRef.current?.playCue('click');
                          setSelectedNoticeId(notice.id);
                        }}
                      >
                        <span className="notice-date">{notice.date}</span>
                        <span className="notice-title">{notice.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="panel-box">
                <div className="panel-head">
                  <FileText size={15} />
                  <span>当前核验进度</span>
                </div>
                <ul className="progress-ledger">
                  <li className={state.surveyedSites.length >= 2 ? 'is-done' : ''}>
                    <span>舆图旧址勘测</span>
                    <strong>{state.surveyedSites.length} / 4</strong>
                  </li>
                  <li className={state.discoveredLowTide ? 'is-done' : ''}>
                    <span>库底枯水界碑</span>
                    <strong>{state.discoveredLowTide ? '已显文' : '未露底'}</strong>
                  </li>
                  <li className={state.dossierUnlocked ? 'is-done' : ''}>
                    <span>封存专档调阅</span>
                    <strong>{state.dossierUnlocked ? '已开卷' : '封存中'}</strong>
                  </li>
                  <li className={state.lineageVerified ? 'is-done' : ''}>
                    <span>第七房世系校录</span>
                    <strong>{state.lineageVerified ? '已归正' : '缺损'}</strong>
                  </li>
                </ul>
              </div>
            </aside>

            <article className="document-paper">
              <div className="doc-red-header">
                <div className="doc-dept">{selectedNotice.department}</div>
                <div className="doc-code">{selectedNotice.docCode}</div>
              </div>
              <h2 className="doc-title">{selectedNotice.title}</h2>
              <div className="doc-meta-line">
                <span>成文日期：{selectedNotice.date}</span>
                <span>存档状态：公开查阅</span>
              </div>
              <div className="doc-body">
                {selectedNotice.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {selectedNotice.footnote && (
                <div className="doc-footnote">{selectedNotice.footnote}</div>
              )}
            </article>
          </section>
        )}

        {/* TAB 2: 沉水宗谱 */}
        {activeTab === 'genealogy' && (
          <section className="genealogy-layout">
            <div className="panel-box">
              <div className="panel-head">
                <BookOpen size={15} />
                <span>沉水村林氏七房清册（1996 迁建底本）</span>
              </div>
              <div className="house-selector-bar">
                {CLAN_HOUSES.map((house) => (
                  <button
                    key={house.id}
                    type="button"
                    className={`house-btn ${selectedHouse.id === house.id ? 'is-active' : ''} ${
                      house.isSeventh ? 'is-seventh' : ''
                    }`}
                    onClick={() => handleSelectHouse(house.id)}
                  >
                    <span>{house.houseNumber} 房</span>
                  </button>
                ))}
              </div>

              <div className="house-detail-grid">
                <div className="house-meta-table-wrap">
                  <table className="archival-table">
                    <tbody>
                      <tr>
                        <th>房系堂号</th>
                        <td>
                          <strong>{selectedHouse.name}</strong>
                        </td>
                        <th>卷宗索引</th>
                        <td className="mono-txt">{selectedHouse.dossierCode}</td>
                      </tr>
                      <tr>
                        <th>1996 登记户数</th>
                        <td>{selectedHouse.households1996}</td>
                        <th>安置去向</th>
                        <td>{selectedHouse.relocationDest}</td>
                      </tr>
                      <tr>
                        <th>档案状态</th>
                        <td colSpan={3} className={selectedHouse.isSeventh ? 'cinnabar-txt' : ''}>
                          {selectedHouse.status1996}
                        </td>
                      </tr>
                      <tr>
                        <th>十五代</th>
                        <td>{selectedHouse.gen15}</td>
                        <th>十六代</th>
                        <td>{selectedHouse.gen16}</td>
                      </tr>
                      <tr>
                        <th>十七代记名</th>
                        <td colSpan={3} className={selectedHouse.isSeventh ? 'cinnabar-txt' : ''}>
                          {selectedHouse.isSeventh && state.lineageVerified
                            ? `${CORRECT_LINEAGE.gen17Entry}（${CORRECT_LINEAGE.branchTitle}）`
                            : selectedHouse.gen17}
                        </td>
                      </tr>
                      <tr>
                        <th>旧籍备注</th>
                        <td colSpan={3}>{selectedHouse.notes}</td>
                      </tr>
                    </tbody>
                  </table>

                  {selectedHouse.isSeventh && (
                    <div className="seventh-lookup-note">
                      当前会话查阅第七房残谱次数：<strong>{state.seventhInspectCount}</strong>
                      {state.seventhInspectCount === 2 && (
                        <span className="cinnabar-txt">（墨迹发潮，切忌再翻第三遍）</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Woodblock Xuan-Paper Genealogy Rubbing SVG */}
                <div className="rubbing-frame">
                  <GenealogyRubbingSvg
                    tabooTriggered={state.tabooTriggered}
                    lineageVerified={state.lineageVerified}
                    inspectCount={state.seventhInspectCount}
                  />
                </div>
              </div>
            </div>

            {/* Interactive 7th House Lineage Restoration Form */}
            <div className="panel-box repair-box">
              <div className="panel-head">
                <FileText size={15} />
                <span>沉水第七房缺损世系校录台</span>
              </div>
              <form className="repair-form" onSubmit={handleVerifyLineage}>
                <div className="repair-fields">
                  <label className="field-group">
                    <span>支脉名目</span>
                    <select
                      value={state.lineageRepair.branchTitle}
                      onChange={(e) =>
                        updateState((p) => ({
                          ...p,
                          lineageRepair: { ...p.lineageRepair, branchTitle: e.target.value },
                        }))
                      }
                    >
                      <option value="">请选择支脉属性</option>
                      {LINEAGE_REPAIR_OPTIONS.branchTitle.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field-group">
                    <span>1996 迁建去向</span>
                    <select
                      value={state.lineageRepair.relocationFate}
                      onChange={(e) =>
                        updateState((p) => ({
                          ...p,
                          lineageRepair: { ...p.lineageRepair, relocationFate: e.target.value },
                        }))
                      }
                    >
                      <option value="">请选择迁建去向</option>
                      {LINEAGE_REPAIR_OPTIONS.relocationFate.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field-group">
                    <span>十七代记名</span>
                    <select
                      value={state.lineageRepair.gen17Entry}
                      onChange={(e) =>
                        updateState((p) => ({
                          ...p,
                          lineageRepair: { ...p.lineageRepair, gen17Entry: e.target.value },
                        }))
                      }
                    >
                      <option value="">请选择十七代记名</option>
                      {LINEAGE_REPAIR_OPTIONS.gen17Entry.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="repair-actions">
                  <button type="submit" className="btn-crimson">
                    {state.lineageVerified ? '世系已校录归正' : '提交世系校录'}
                  </button>
                  {repairFeedback && (
                    <span className={state.lineageVerified ? 'ok-txt' : 'cinnabar-txt'}>
                      {repairFeedback}
                    </span>
                  )}
                </div>
              </form>
            </div>
          </section>
        )}

        {/* TAB 3: 淹没舆图 */}
        {activeTab === 'map' && (
          <section className="map-workspace">
            <div className="panel-box">
              <div className="panel-head map-head-row">
                <div className="head-left">
                  <Compass size={15} />
                  <span>1996 沉水村手绘地形 × 白汐水库蓄水高程叠合图</span>
                </div>
                <div className="water-control">
                  <label htmlFor="water-slider">
                    蓄水水位：
                    <strong className={lowTideAnomaly ? 'cinnabar-txt' : ''}>
                      {lowTideAnomaly ? '12.0 m（03:17 异常枯退）' : `${waterLevelM.toFixed(1)} m`}
                    </strong>
                  </label>
                  <input
                    id="water-slider"
                    type="range"
                    min={12}
                    max={48}
                    step={0.5}
                    value={waterLevelM}
                    onChange={(e) => handleWaterSliderChange(Number(e.target.value))}
                  />
                  <div className="water-presets">
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => handleWaterSliderChange(44)}
                    >
                      1996 蓄水线 (44m)
                    </button>
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => handleWaterSliderChange(26)}
                    >
                      平水期 (26m)
                    </button>
                    <button
                      type="button"
                      className={`preset-btn ${lowTideAnomaly ? 'is-danger' : ''}`}
                      onClick={() => handleWaterSliderChange(12)}
                    >
                      异常枯退 (03:17)
                    </button>
                  </div>
                </div>
              </div>

              <div className="map-stage">
                <SubmergedMapSvg
                  waterLevelM={waterLevelM}
                  lowTideAnomaly={lowTideAnomaly}
                  sites={MAP_SURVEY_SITES}
                  selectedSiteId={selectedSite.id}
                  surveyedSites={state.surveyedSites}
                  onSelectSite={handleSelectMapSite}
                />
              </div>

              <div className="map-survey-card">
                <div className="survey-card-head">
                  <h3>{selectedSite.name}</h3>
                  <span className="survey-elev">
                    高程 {selectedSite.elevationM.toFixed(1)} m · {selectedSite.eraTag}
                  </span>
                </div>
                <p className="survey-summary">{selectedSite.summary}</p>
                {selectedSite.details.map((line, i) => (
                  <p key={i} className="survey-detail">
                    {line}
                  </p>
                ))}
                {selectedSite.inscription && (
                  <blockquote className="stele-rubbing">{selectedSite.inscription}</blockquote>
                )}
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: 卷宗调阅 */}
        {activeTab === 'dossier' && (
          <section className="dossier-workspace">
            {!state.dossierUnlocked ? (
              <div className="panel-box lock-panel">
                <div className="panel-head">
                  <Lock size={15} />
                  <span>封存库区专档调阅核验</span>
                </div>
                <div className="lock-body">
                  <p>
                    依据《白志函〔2012〕07号》归档要求，调阅已屏蔽的沉水第七房原始迁建卷宗，须同时提供原卷宗编号及原数字化校对经办印记。
                  </p>
                  <form className="unlock-form" onSubmit={handleUnlockDossier}>
                    <label className="field-group">
                      <span>卷宗编号</span>
                      <input
                        type="text"
                        value={dossierCodeInput}
                        onChange={(e) => setDossierCodeInput(e.target.value)}
                        placeholder="卷宗编号"
                        autoComplete="off"
                      />
                    </label>
                    <label className="field-group">
                      <span>经办校对印记</span>
                      <input
                        type="text"
                        value={operatorInput}
                        onChange={(e) => setOperatorInput(e.target.value)}
                        placeholder="校对工号或署名"
                        autoComplete="off"
                      />
                    </label>
                    <button type="submit" className="btn-crimson">
                      核验并调阅原卷
                    </button>
                  </form>
                  {dossierError && <div className="error-line">{dossierError}</div>}
                </div>
              </div>
            ) : (
              <div className="unlocked-dossier-stack">
                <div className="panel-box">
                  <div className="panel-head">
                    <Unlock size={15} />
                    <span>BX-1996-07 原始迁建审批单与 2026 异常复写扫描件</span>
                  </div>
                  <div className="seal-exhibit-wrap">
                    <RelocationSealSvg />
                  </div>
                </div>

                {/* Shen Wei's late-night scanner room voice recording */}
                <div className="panel-box voice-memo-box">
                  <div className="panel-head">
                    <Volume2 size={15} />
                    <span>附件磁带转录：2012-06-19 凌晨档案室录音（经办：SW-1114）</span>
                  </div>
                  <div className="voice-memo-inner">
                    <button type="button" className="btn-crimson voice-btn" onClick={handleToggleVoice}>
                      {playingVoice === 'voice-gamma-shenwei.mp3' ? (
                        <>
                          <Square size={14} /> 停止播放录音
                        </>
                      ) : (
                        <>
                          <Play size={14} /> 播放沈微档案室录音
                        </>
                      )}
                    </button>
                    <p className="voice-transcript">{SHEN_VOICE_TRANSCRIPT}</p>
                  </div>
                </div>

                {SEALED_DOSSIERS.map((d) => (
                  <article key={d.id} className="panel-box dossier-article">
                    <div className="panel-head">
                      <FileText size={15} />
                      <span>
                        {d.code} · {d.title}
                      </span>
                    </div>
                    <div className="dossier-article-body">
                      <div className="doc-meta-line">
                        <span>年代：{d.year}</span>
                        <span>密级：{d.classification}</span>
                        <span>经办：{d.operator}</span>
                      </div>
                      {d.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                      {d.redInkNote && (
                        <div className="cinnabar-marginalia">{d.redInkNote}</div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 5: 封卷裁决 */}
        {activeTab === 'sealing' && (
          <section className="sealing-workspace">
            {!canSealArchive ? (
              <div className="panel-box">
                <div className="panel-head">
                  <Lock size={15} />
                  <span>封卷裁决尚未就绪</span>
                </div>
                <div className="lock-body">
                  <p>
                    执行《沉水林氏宗谱》最终入库封卷前，须先完成以下两项馆藏核验流程：
                  </p>
                  <ul className="checklist-plain">
                    <li className={state.dossierUnlocked ? 'is-done' : ''}>
                      1. 于「卷宗调阅」核验并打开封存原件 BX-1996-07
                    </li>
                    <li className={state.lineageVerified ? 'is-done' : ''}>
                      2. 于「沉水宗谱」完成第七房缺损世系的校录归正
                    </li>
                  </ul>
                </div>
              </div>
            ) : !state.ending ? (
              <div className="sealing-choices-grid">
                <article className="panel-box choice-card">
                  <div className="panel-head">
                    <span>处置方案一 · 依函销户</span>
                  </div>
                  <div className="choice-body">
                    <h3>朱砂销户</h3>
                    <p>
                      严格执行《白志函〔2012〕07号》指示，永久抹除沉水第七房记录与所有《招潮志》增页，仅保留公开六房迁建名录。
                    </p>
                    <button
                      type="button"
                      className="btn-outline-dark"
                      onClick={() => handleChooseEnding('redacted')}
                    >
                      执行朱砂销户
                    </button>
                  </div>
                </article>

                <article className="panel-box choice-card">
                  <div className="panel-head">
                    <span>处置方案二 · 全谱公开</span>
                  </div>
                  <div className="choice-body">
                    <h3>依礼归宗</h3>
                    <p>
                      将校录完整的第七房世系、林砚姓名与潮音街 44 号旧址一并写入白汐县公开地名录并全网同步发布。
                    </p>
                    <button
                      type="button"
                      className="btn-outline-dark"
                      onClick={() => handleChooseEnding('restored')}
                    >
                      公开补录归宗
                    </button>
                  </div>
                </article>

                <article className="panel-box choice-card is-sealed-path">
                  <div className="panel-head">
                    <span>隐藏古法 · 沈微留存封卷</span>
                  </div>
                  <div className="choice-body">
                    <h3>守灯避讳</h3>
                    <p>
                      依库底玄武岩碑阴拓文与沈微离职前朱砂夹页：仅封存旧基坐标而不将活人名讳公开上网，压盖四字古印彻底断绝农历十五自动增页。
                    </p>
                    <div className="seal-input-row">
                      <input
                        type="text"
                        value={sealPhraseInput}
                        onChange={(e) => setSealPhraseInput(e.target.value)}
                        placeholder="封卷四字旧印"
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        className="btn-crimson"
                        onClick={() => handleChooseEnding('sealed-lighthouse')}
                      >
                        压印封灯
                      </button>
                    </div>
                    {sealError && <div className="error-line">{sealError}</div>}
                  </div>
                </article>
              </div>
            ) : (
              <div className="panel-box ending-report">
                <div className="panel-head">
                  <span>归档终结回执</span>
                </div>
                <div className="ending-body">
                  <h2>
                    {state.ending === 'redacted' && '结局 A · 《朱砂销户》'}
                    {state.ending === 'restored' && '结局 B · 《依礼归宗》'}
                    {state.ending === 'sealed-lighthouse' && '真结局 C · 《守灯避讳》'}
                  </h2>

                  <div className="ending-narrative">
                    <HeatTypeText
                      text={
                        state.ending === 'redacted'
                          ? `你按县志办旧函彻底清空了第七房与《招潮志》。次日凌晨 03:17，无人值守的档案室扫描仪再次启动——空白的第七房户主栏里不再写着林砚，而是工整印上了今日日期（${todayStamp}）与你当前浏览器的访问指纹。水库下空出的那一席，从不真正空着。`
                          : state.ending === 'restored'
                            ? '你点击了公开归宗。白汐县地方志库将林砚、沉水第七房与潮音街 44 号正式合入现代地名网。当夜水库枯水位下传来低沉的铜钟余震，老城潮音街的墙皮同时渗出带着库底淤泥味的潮气——原本隔开的镜面被你亲手缝合了。'
                            : '「寅初封灯」四字朱印落下的刹那，扫描仪队列中等待生成的《招潮志》自动中止。库区水深恢复平静，第七房仅以石碑坐标留存于纸本夹页，不再吞噬查谱人的姓名。你在卷尾看见沈微留下的最后一行小字：“谢谢你守住了白汐上游的这道水闸。”'
                      }
                      tone={state.ending === 'sealed-lighthouse' ? 'blue' : 'crimson'}
                      cps={42}
                      disabled={state.reducedIntensity}
                    />
                  </div>

                  {/* Optional Cross-World Echo Token (never required for standalone completion) */}
                  <div className="echo-handoff-box">
                    <div className="echo-handoff-head">
                      <strong>跨世界观回响凭证（可选彩蛋）</strong>
                      <span>可携带回总站《白汐折镜》解锁沉水七房补完档案</span>
                    </div>
                    <div className="echo-code-row">
                      <code className="echo-code">{resonanceToken}</code>
                      <button type="button" className="btn-outline-dark" onClick={handleCopyToken}>
                        {copiedToken ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedToken ? '已复制' : '复制回响码'}</span>
                      </button>
                      <a
                        className="btn-crimson"
                        href={handoffUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>携回响码返回总站</span>
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>

                  <div className="ending-retry-row">
                    <button
                      type="button"
                      className="btn-outline-dark"
                      onClick={() => updateState((p) => ({ ...p, ending: null }))}
                    >
                      重新选择封卷方案
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="gov-footer">
        <div className="gov-container gov-footer-inner">
          <div>主办单位：白汐县地方志编纂委员会办公室　　地址：望潮大道 18 号档案大楼三层</div>
          <div>技术维护：县电子政务信息中心（2012 数字化专版）　值班旧机：0590-4040317</div>
        </div>
      </footer>
    </div>
  );
};
