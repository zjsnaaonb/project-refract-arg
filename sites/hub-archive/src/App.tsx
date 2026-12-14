import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Shield,
  RotateCcw,
  NotebookPen,
  X,
} from 'lucide-react';
import {
  BRANCHES,
  RESONANCE_SLOTS,
  type EndingId,
  type ResonanceSlotId,
  type SubBranchId,
} from '@refract/canon';
import {
  appendAudit,
  computeSyncPercent,
  computeWorldStage,
  createInitialWorldState,
  createSyncTransport,
  extractIncomingResonanceToken,
  getStageMeta,
  verifyResonanceToken,
  type WorldState,
} from '@refract/protocol';
import { ArchiveAudioEngine, emitConsoleForensics } from '@refract/audio-fx';
import {
  HeatTypeText,
  useAnimatedNumber,
  useSpringIndicator,
} from '@refract/motion';
import type { ArchiveSnapshot } from './data/snapshots.ts';
import { ROGUE_INTERCEPTS } from './data/logs.ts';
import { SnapshotWorkspace } from './components/SnapshotWorkspace.tsx';
import { KeeperLogsView } from './components/KeeperLogsView.tsx';
import { RouteSalvageView } from './components/RouteSalvageView.tsx';
import { ResonanceConsoleView } from './components/ResonanceConsoleView.tsx';
import { OriginCoreView } from './components/OriginCoreView.tsx';
import { RefractLogo } from './components/RefractLogo.tsx';

type NavSection = 'snapshots' | 'logs' | 'salvage' | 'resonance' | 'origin';

function formatClock(date: Date, driftTo0317: boolean): string {
  if (driftTo0317) return '03:17:04';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const App: React.FC = () => {
  const transport = useMemo(() => {
    const endpoint = import.meta.env.VITE_REFRACT_API_URL as string | undefined;
    return createSyncTransport(
      endpoint
        ? {
            endpointUrl: endpoint,
            sessionId: 'default-observer',
          }
        : null,
    );
  }, []);

  const audioRef = useRef<ArchiveAudioEngine | null>(null);
  const topNavRef = useRef<HTMLElement>(null);
  const prevSyncRef = useRef<number>(0);

  const [worldState, setWorldState] = useState<WorldState>(() => createInitialWorldState());
  const [loaded, setLoaded] = useState(false);
  const [activeNav, setActiveNav] = useState<NavSection>('snapshots');
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>('SNAP-001');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [clockText, setClockText] = useState(() => formatClock(new Date(), false));
  const [syncPulseKey, setSyncPulseKey] = useState(0);
  const [activeIntercept, setActiveIntercept] = useState<{
    source: string;
    text: string;
    key: number;
  } | null>(null);
  const [toastBanner, setToastBanner] = useState<string | null>(null);

  const syncPercent = useMemo(() => computeSyncPercent(worldState), [worldState]);
  const animatedSync = useAnimatedNumber(syncPercent, 620);
  const stage = useMemo(() => computeWorldStage(syncPercent), [syncPercent]);
  const stageMeta = useMemo(() => getStageMeta(stage), [stage]);

  const navIndicator = useSpringIndicator(
    topNavRef,
    `${activeNav}-${worldState.salvagedBranches.length}-${worldState.verifiedResonanceSlots.length}`,
    '.is-active',
    { zeta: 0.72, omega: 26 },
  );

  useEffect(() => {
    if (loaded && syncPercent > prevSyncRef.current) {
      setSyncPulseKey((k) => k + 1);
    }
    prevSyncRef.current = syncPercent;
  }, [syncPercent, loaded]);

  useEffect(() => {
    audioRef.current = new ArchiveAudioEngine({ basePath: `${import.meta.env.BASE_URL}audio` });
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    void transport.load().then((initial) => {
      if (!mounted) return;
      let nextState = initial;

      const incoming = extractIncomingResonanceToken(window.location);
      if (incoming) {
        const verified = verifyResonanceToken(incoming);
        if (
          verified.valid &&
          verified.slot &&
          verified.token &&
          !nextState.verifiedResonanceSlots.includes(verified.slot.slotId)
        ) {
          nextState = appendAudit(
            {
              ...nextState,
              verifiedResonanceSlots: [...nextState.verifiedResonanceSlots, verified.slot.slotId],
            },
            {
              source: `HANDOFF/${verified.slot.branchId.toUpperCase()}`,
              message: `自动接收跨站凭证 ${verified.token}`,
              level: 'anomaly',
            },
          );
          void transport.save(nextState);
          setToastBanner(`已自动核验：${verified.slot.title}`);
        }
        if (window.location.hash.includes('drift=') || window.location.hash.includes('sync=')) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }

      prevSyncRef.current = computeSyncPercent(nextState);
      setWorldState(nextState);
      setLoaded(true);
    });

    const unsub = transport.subscribe((externalState) => {
      setWorldState(externalState);
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, [transport]);

  const commitState = (updater: (prev: WorldState) => WorldState) => {
    setWorldState((prev) => {
      const next = updater(prev);
      if (loaded) {
        void transport.save(next);
      }
      return next;
    });
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeNav]);

  useEffect(() => {
    audioRef.current?.setConfig({
      muted: worldState.audioMuted,
      reducedIntensity: worldState.reducedIntensity,
      stage,
    });
  }, [worldState.audioMuted, worldState.reducedIntensity, stage]);

  useEffect(() => {
    emitConsoleForensics({
      siteCode: 'GREY-TIDE',
      stage,
      lines: [
        `Sync: ${syncPercent}% (${stageMeta.label})`,
        'Crawler: GreyTideCrawler/0.4 | Callback: 0590-4040317',
      ],
    });
  }, [stage, syncPercent, stageMeta.label]);

  useEffect(() => {
    const baseTitle = '白汐折镜';
    document.title = baseTitle;

    const timer = window.setInterval(() => {
      const now = new Date();
      const shouldDriftClock =
        stage >= 3 && !worldState.reducedIntensity && now.getSeconds() % 11 === 0;
      setClockText(formatClock(now, shouldDriftClock));

      if (stage >= 1 && !worldState.reducedIntensity) {
        if (now.getSeconds() % 17 === 0) {
          document.title = stage >= 3 ? '03:17 · 正在等待观测者' : '03:17 · 白汐折镜';
        } else {
          document.title = baseTitle;
        }
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
      document.title = baseTitle;
    };
  }, [stage, worldState.reducedIntensity]);

  useEffect(() => {
    const eligible = ROGUE_INTERCEPTS.filter((item) => stage >= item.minStage);
    if (eligible.length === 0) {
      setActiveIntercept(null);
      return;
    }

    let idx = 0;
    setActiveIntercept({ ...eligible[0]!, key: Date.now() });
    const intervalMs = worldState.reducedIntensity ? 24000 : 14000;
    const timer = window.setInterval(() => {
      idx = (idx + 1) % eligible.length;
      setActiveIntercept({ ...eligible[idx]!, key: Date.now() });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [stage, worldState.reducedIntensity]);

  useEffect(() => {
    if (!toastBanner) return;
    const t = window.setTimeout(() => setToastBanner(null), 5000);
    return () => window.clearTimeout(t);
  }, [toastBanner]);

  const handleUnlockSnapshotBySearch = (snapshot: ArchiveSnapshot, query: string) => {
    audioRef.current?.playCue('salvage');
    commitState((prev) => {
      if (prev.discoveredSnapshots.includes(snapshot.id)) return prev;
      return appendAudit(
        {
          ...prev,
          discoveredSnapshots: [...prev.discoveredSnapshots, snapshot.id],
        },
        {
          source: '检索',
          message: `「${query}」命中隐藏档案 ${snapshot.id}`,
          level: 'anomaly',
        },
      );
    });
  };

  const handleSalvageBranch = (branchId: SubBranchId) => {
    const meta = BRANCHES[branchId]!;
    audioRef.current?.playCue('salvage');
    commitState((prev) => {
      if (prev.salvagedBranches.includes(branchId)) return prev;
      const unlockedSnap = meta.salvage?.unlocksSnapshotId;
      const nextSnaps =
        unlockedSnap && !prev.discoveredSnapshots.includes(unlockedSnap)
          ? [...prev.discoveredSnapshots, unlockedSnap]
          : prev.discoveredSnapshots;
      return appendAudit(
        {
          ...prev,
          salvagedBranches: [...prev.salvagedBranches, branchId],
          discoveredSnapshots: nextSnaps,
        },
        {
          source: '路由',
          message: `已解析 ${meta.title}（+${meta.salvage?.hubSyncReward}%）`,
          level: 'system',
        },
      );
    });
    setToastBanner(`已解析档案：${meta.title}`);
  };

  const handleVerifyResonanceSlot = (slotId: ResonanceSlotId, token: string) => {
    const slot = RESONANCE_SLOTS[slotId];
    audioRef.current?.playCue('anomaly');
    commitState((prev) => {
      if (prev.verifiedResonanceSlots.includes(slotId)) return prev;
      return appendAudit(
        {
          ...prev,
          verifiedResonanceSlots: [...prev.verifiedResonanceSlots, slotId],
        },
        {
          source: '回响',
          message: `收录世界观彩蛋 ${token}（${slot.title}）`,
          level: 'anomaly',
        },
      );
    });
    setToastBanner(`已收录世界观回响：${slot.title}`);
  };

  const handleTriggerEnding = (ending: EndingId) => {
    audioRef.current?.playCue(ending === 'convergence' ? 'anomaly' : 'salvage');
    commitState((prev) =>
      appendAudit(
        {
          ...prev,
          unlockedEnding: ending,
        },
        {
          source: '终局',
          message: `已执行协议 ${ending.toUpperCase()}`,
          level: ending === 'convergence' ? 'warning' : 'system',
        },
      ),
    );
  };

  const handleToggleVoice = (file: string) => {
    if (worldState.audioMuted) {
      audioRef.current?.setConfig({
        muted: false,
        reducedIntensity: worldState.reducedIntensity,
        stage,
      });
      commitState((prev) => ({ ...prev, audioMuted: false }));
    }
    void audioRef.current?.toggleVoice(file, setPlayingVoice);
  };

  const handleResetProgress = async () => {
    const confirmed = window.confirm('确定清空本地调查记录并重新开始？');
    if (!confirmed) return;
    audioRef.current?.stopVoice();
    const fresh = await transport.reset();
    prevSyncRef.current = 0;
    setWorldState(fresh);
    setSelectedSnapshotId('SNAP-001');
    setActiveNav('snapshots');
    setToastBanner('已重置本地记录。');
  };

  return (
    <div
      className={`site-shell stage-${stage} ${
        worldState.reducedIntensity ? 'is-reduced-intensity' : ''
      }`}
    >
      <header className="site-header">
        <div className="header-inner">
          <div className="header-spacer" aria-hidden="true" />

          <div className="header-center-cluster">
            <button
              type="button"
              className="nav-emblem-btn"
              onClick={() => {
                audioRef.current?.playCue('click');
                setActiveNav('snapshots');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="返回首页"
            >
              <RefractLogo variant="nav" />
            </button>
            <span className="nav-emblem-divider" aria-hidden="true" />
            <nav ref={topNavRef} className="top-nav" aria-label="主导航">
              {navIndicator.visible && (
                <span
                  className="nav-glide-bar"
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${navIndicator.x.toFixed(1)}px, 0, 0)`,
                    width: `${navIndicator.w.toFixed(1)}px`,
                  }}
                />
              )}
              <button
                type="button"
                className={activeNav === 'snapshots' ? 'is-active' : ''}
                onClick={() => {
                  audioRef.current?.playCue('click');
                  setActiveNav('snapshots');
                }}
              >
                快照
              </button>
              <button
                type="button"
                className={activeNav === 'logs' ? 'is-active' : ''}
                onClick={() => {
                  audioRef.current?.playCue('click');
                  setActiveNav('logs');
                }}
              >
                日志
                {stage >= 1 && <span className="nav-alert-dot" />}
              </button>
              <button
                type="button"
                className={activeNav === 'salvage' ? 'is-active' : ''}
                onClick={() => {
                  audioRef.current?.playCue('click');
                  setActiveNav('salvage');
                }}
              >
                路由
              </button>
              <button
                type="button"
                className={activeNav === 'resonance' ? 'is-active' : ''}
                onClick={() => {
                  audioRef.current?.playCue('click');
                  setActiveNav('resonance');
                }}
              >
                宇宙
              </button>
              <button
                type="button"
                className={activeNav === 'origin' ? 'is-active' : ''}
                onClick={() => {
                  audioRef.current?.playCue('click');
                  setActiveNav('origin');
                }}
              >
                原点
              </button>
            </nav>
          </div>

          <div className="header-tools">
            <div
              key={syncPulseKey}
              className={`sync-chip ${syncPulseKey > 0 ? 'sync-pulse' : ''}`}
              title={stageMeta.label}
            >
              <span>同步 {animatedSync}%</span>
              <span className="sync-track">
                <span className="sync-bar-fill" style={{ width: `${syncPercent}%` }} />
              </span>
            </div>

            <span className={`header-clock ${clockText === '03:17:04' ? 'is-drift' : ''}`}>
              {clockText}
            </span>

            <button
              type="button"
              className={`tool-btn ${!worldState.audioMuted ? 'is-on' : ''}`}
              onClick={() =>
                commitState((prev) => ({ ...prev, audioMuted: !prev.audioMuted }))
              }
              title={worldState.audioMuted ? '开启环境声' : '静音'}
            >
              {worldState.audioMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            <button
              type="button"
              className={`tool-btn ${worldState.reducedIntensity ? 'is-on' : ''}`}
              onClick={() =>
                commitState((prev) => ({
                  ...prev,
                  reducedIntensity: !prev.reducedIntensity,
                }))
              }
              title="缓和模式"
            >
              <Shield size={16} />
            </button>

            <button
              type="button"
              className={`tool-btn ${drawerOpen ? 'is-on' : ''}`}
              onClick={() => setDrawerOpen((v) => !v)}
              title="随手记与记录"
            >
              <NotebookPen size={16} />
            </button>

            <button
              type="button"
              className="tool-btn"
              onClick={() => void handleResetProgress()}
              title="重置进度"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </header>

      {toastBanner && (
        <div className="site-toast card-pop" role="status">
          <span>{toastBanner}</span>
          <button type="button" onClick={() => setToastBanner(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {activeIntercept && (
        <div className="intercept-bar">
          <strong>{activeIntercept.source}</strong>
          <HeatTypeText
            key={activeIntercept.key}
            text={activeIntercept.text}
            tone="crimson"
            cps={32}
            disabled={worldState.reducedIntensity}
          />
        </div>
      )}

      <main className="apple-main">
        {activeNav === 'snapshots' && (
          <SnapshotWorkspace
            discoveredSnapshots={worldState.discoveredSnapshots}
            salvagedBranches={worldState.salvagedBranches}
            syncPercent={syncPercent}
            stage={stage}
            reducedIntensity={worldState.reducedIntensity}
            selectedSnapshotId={selectedSnapshotId}
            onSelectSnapshot={setSelectedSnapshotId}
            onUnlockSnapshotBySearch={handleUnlockSnapshotBySearch}
            onNavigateLogs={() => setActiveNav('logs')}
          />
        )}

        {activeNav === 'logs' && (
          <KeeperLogsView
            stage={stage}
            playingVoice={playingVoice}
            onToggleVoice={handleToggleVoice}
          />
        )}

        {activeNav === 'salvage' && (
          <RouteSalvageView
            salvagedBranches={worldState.salvagedBranches}
            reducedIntensity={worldState.reducedIntensity}
            onSalvageBranch={handleSalvageBranch}
            onJumpToSnapshot={(snapId) => {
              setSelectedSnapshotId(snapId);
              setActiveNav('snapshots');
            }}
          />
        )}

        {activeNav === 'resonance' && (
          <ResonanceConsoleView
            salvagedBranches={worldState.salvagedBranches}
            verifiedSlots={worldState.verifiedResonanceSlots}
            reducedIntensity={worldState.reducedIntensity}
            onVerifySlot={handleVerifyResonanceSlot}
          />
        )}

        {activeNav === 'origin' && (
          <OriginCoreView
            syncPercent={syncPercent}
            salvagedCount={worldState.salvagedBranches.length}
            unlockedEnding={worldState.unlockedEnding}
            onTriggerEnding={handleTriggerEnding}
            onOpenOriginSnapshot={() => {
              setSelectedSnapshotId('SNAP-000');
              setActiveNav('snapshots');
            }}
          />
        )}
      </main>

      {drawerOpen && (
        <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside className="slide-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="slide-drawer-head">
              <strong>调查笔记</strong>
              <button type="button" className="tool-btn" onClick={() => setDrawerOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <textarea
              className="drawer-textarea"
              value={worldState.investigatorNotes}
              onChange={(e) =>
                commitState((prev) => ({ ...prev, investigatorNotes: e.target.value }))
              }
              placeholder="随手记…"
            />

            <div className="drawer-log-head">操作记录</div>
            <ul className="drawer-log-list">
              {worldState.auditTrail.map((entry) => (
                <li key={entry.id} className={`log-item-${entry.level}`}>
                  <span className="log-time">{entry.timestamp}</span>
                  <span>{entry.message}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
};
