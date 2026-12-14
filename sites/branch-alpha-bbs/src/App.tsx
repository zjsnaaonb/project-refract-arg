import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Shield,
  RotateCcw,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  X,
} from 'lucide-react';
import { ArchiveAudioEngine, emitConsoleForensics } from '@refract/audio-fx';
import { buildCrossSiteHandoffUrl, issueResonanceToken } from '@refract/protocol';
import { HeatTypeText } from '@refract/motion';
import {
  BOARD_META,
  FORUM_THREADS,
  FORUM_USERS,
  LAOLIN_DRAFT,
  LAOLIN_INBOX,
  type ExhibitId,
  type ForumThread,
} from './data/forumData.ts';
import {
  computeAlphaStage,
  loadAlphaState,
  resetAlphaState,
  saveAlphaState,
  type AlphaEnding,
  type AlphaState,
  type BoardId,
} from './state/alphaState.ts';
import {
  AdslBannerSvg,
  AlphaExhibit,
  BbsFolderIcon,
  HotlineCrest,
  MemberAvatar,
} from './components/AlphaArtworks.tsx';

type NavTab = BoardId | 'pm';

const HUB_DEFAULT_URL =
  (import.meta.env.VITE_URL_HUB as string | undefined) || 'http://localhost:5170';

function getFloorBadge(floorNo: number): string {
  if (floorNo === 1) return '楼主';
  if (floorNo === 2) return '沙发';
  if (floorNo === 3) return '板凳';
  return `${floorNo} 楼`;
}

export const App: React.FC = () => {
  const audioRef = useRef<ArchiveAudioEngine | null>(null);

  const [state, setState] = useState<AlphaState>(() => loadAlphaState());
  const [activeTab, setActiveTab] = useState<NavTab>('all');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [recoveryInputs, setRecoveryInputs] = useState<Record<string, string>>({});
  const [recoveryFeedback, setRecoveryFeedback] = useState<Record<string, string>>({});
  const [inspectUserId, setInspectUserId] = useState<string | null>(null);
  const [lightboxExhibit, setLightboxExhibit] = useState<{
    id: ExhibitId;
    caption: string;
  } | null>(null);

  const [pmUsername, setPmUsername] = useState('');
  const [pmPasscode, setPmPasscode] = useState('');
  const [pmLoginError, setPmLoginError] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);

  const stage = useMemo(() => computeAlphaStage(state), [state]);
  const isAllFloorsRestored =
    state.restoredFloors.includes('floor-40412-3') &&
    state.restoredFloors.includes('floor-40425-3');

  const resonanceToken = useMemo(() => issueResonanceToken('SLOT-ALPHA', '0317'), []);
  const handoffUrl = useMemo(
    () => buildCrossSiteHandoffUrl(HUB_DEFAULT_URL, resonanceToken),
    [resonanceToken],
  );

  const updateState = (updater: (prev: AlphaState) => AlphaState) => {
    setState((prev) => {
      const next = updater(prev);
      saveAlphaState(next);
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
      siteCode: 'BAIXI-HOTLINE-2004',
      stage,
      lines: [
        'Mirror: bbs.baixi-hotline.cn (2004-11-14 03:17:04)',
        'Shared IP Alert: 218.74.44.14 assigned to UID 0412 and Visitor Session',
      ],
    });
  }, [stage]);

  useEffect(() => {
    const base = '白汐热线 · 临港社区网';
    document.title = base;
    if (stage < 2 || state.reducedIntensity) return;

    const timer = window.setInterval(() => {
      const s = new Date().getSeconds();
      document.title = s % 13 === 0 ? '03:17 · 老林714 仍在输入' : base;
    }, 1000);
    return () => {
      window.clearInterval(timer);
      document.title = base;
    };
  }, [stage, state.reducedIntensity]);

  const visibleThreads = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return FORUM_THREADS.filter((t) => {
      if (activeTab !== 'all' && activeTab !== 'pm' && t.board !== activeTab) {
        return false;
      }
      if (!q) return true;
      const authorName = FORUM_USERS[t.authorId]?.username ?? '';
      const blob = [t.id, t.title, authorName, ...t.floors.flatMap((f) => f.paragraphs)]
        .join(' ')
        .toLowerCase();
      return blob.includes(q);
    });
  }, [activeTab, searchText]);

  const currentThread: ForumThread | null = useMemo(
    () => FORUM_THREADS.find((t) => t.id === selectedThreadId) ?? null,
    [selectedThreadId],
  );

  const handleOpenUser = (userId: string) => {
    audioRef.current?.playCue('click');
    setInspectUserId(userId);
    updateState((prev) =>
      prev.inspectedUsers.includes(userId)
        ? prev
        : { ...prev, inspectedUsers: [...prev.inspectedUsers, userId] },
    );
  };

  const handleRestoreSubmit = (
    cacheId: string,
    accepted: string[],
    errorHint: string,
    e: React.FormEvent,
  ) => {
    e.preventDefault();
    const raw = (recoveryInputs[cacheId] ?? '').trim().toLowerCase();
    const matched = accepted.some((k) => raw === k.toLowerCase() || raw.includes(k.toLowerCase()));
    if (!matched) {
      audioRef.current?.playCue('error');
      setRecoveryFeedback((prev) => ({ ...prev, [cacheId]: errorHint }));
      return;
    }

    audioRef.current?.playCue('salvage');
    setRecoveryFeedback((prev) => {
      const next = { ...prev };
      delete next[cacheId];
      return next;
    });
    updateState((prev) =>
      prev.restoredFloors.includes(cacheId)
        ? prev
        : { ...prev, restoredFloors: [...prev.restoredFloors, cacheId] },
    );
  };

  const handlePmLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const u = pmUsername.trim().toLowerCase();
    const p = pmPasscode.trim();
    const validUser = u === '老林714' || u === 'laolin714' || u === '林砚' || u === '0412';
    const validPass = p === '0317' || p === '03:17';
    if (!validUser || !validPass) {
      audioRef.current?.playCue('error');
      setPmLoginError('用户名或密保验证失败。');
      return;
    }

    audioRef.current?.playCue('salvage');
    setPmLoginError(null);
    updateState((prev) => ({ ...prev, loggedInLaolin: true }));
  };

  const handleEnding = (choice: AlphaEnding) => {
    audioRef.current?.playCue(choice === 'publish' ? 'anomaly' : 'salvage');
    updateState((prev) => ({ ...prev, ending: choice }));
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

  const handleToggleVoice = (file: string) => {
    if (state.audioMuted) {
      audioRef.current?.setConfig({
        muted: false,
        reducedIntensity: state.reducedIntensity,
        stage,
      });
      updateState((prev) => ({ ...prev, audioMuted: false }));
    }
    void audioRef.current?.toggleVoice(file, setPlayingVoice);
  };

  const handleReset = () => {
    if (!window.confirm('确认重置《白汐热线 2004》本地阅读记录？')) return;
    audioRef.current?.stopVoice();
    const fresh = resetAlphaState();
    setState(fresh);
    setActiveTab('all');
    setSelectedThreadId(null);
    setRecoveryInputs({});
    setRecoveryFeedback({});
    setPmUsername('');
    setPmPasscode('');
    setPmLoginError(null);
  };

  const onlineStatusText =
    stage >= 3 && !state.reducedIntensity
      ? '当前在线：1 人（218.74.44.14 双重会话）'
      : '当前在线：18 位会员（2 位隐身）· 2004-11-14 停服镜像';

  const marqueeText =
    stage >= 2
      ? '系统公告：白汐市港务局通知 11 月 14 日起东屿渡轮因平流浓雾临时停航 ··· 机房报警：218.74.44.14 于 03:17:04 写入未发送草稿 ··· 请勿在三点十七分回应走廊敲门声'
      : '热烈欢迎光临白汐热线临港社区网！请文明发帖交流 · 本日白汐港有平流浓雾，渡轮头班停航 · 2004年11月14日机房割接后，部分屏蔽楼层可凭引用索引提取。';

  const inspectedUser = inspectUserId ? FORUM_USERS[inspectUserId] ?? null : null;

  return (
    <div
      className={`bbs-shell stage-${stage} ${
        state.reducedIntensity ? 'is-reduced-intensity' : ''
      }`}
    >
      <div className="bbs-frame">
        {/* Top 2004 Utility Strip */}
        <div className="bbs-topbar">
          <div className="topbar-left">
            <span className="topbar-domain">bbs.baixi-hotline.cn</span>
            <span className={`topbar-online ${stage >= 3 ? 'is-anomaly' : ''}`}>
              {onlineStatusText}
            </span>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className={`bevel-icon-btn ${!state.audioMuted ? 'is-on' : ''}`}
              onClick={() => updateState((p) => ({ ...p, audioMuted: !p.audioMuted }))}
              title={state.audioMuted ? '开启环境声' : '静音'}
            >
              {state.audioMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
            <button
              type="button"
              className={`bevel-icon-btn ${state.reducedIntensity ? 'is-on' : ''}`}
              onClick={() =>
                updateState((p) => ({ ...p, reducedIntensity: !p.reducedIntensity }))
              }
              title="缓和模式"
            >
              <Shield size={13} />
            </button>
            <button
              type="button"
              className="bevel-icon-btn"
              onClick={handleReset}
              title="重置记录"
            >
              <RotateCcw size={12} />
            </button>
            <a className="back-hub-link" href={HUB_DEFAULT_URL}>
              白汐折镜 <ArrowUpRight size={11} />
            </a>
          </div>
        </div>

        {/* Classic 2004 Glossy Portal Masthead + ADSL Banner */}
        <header className="bbs-masthead">
          <button
            type="button"
            className="brand-button"
            onClick={() => {
              setSelectedThreadId(null);
              setActiveTab('all');
            }}
          >
            <HotlineCrest size={48} />
            <div className="brand-titles">
              <h1>白汐热线 · 临港社区网</h1>
              <span>白汐电信信息港 · 临港地方交流论坛 (2004 镜像)</span>
            </div>
          </button>

          <AdslBannerSvg />
        </header>

        {/* Windows XP / Office 2003 Aqua-Silver Beveled Navigation Bar */}
        <div className="bbs-menubar">
          <nav className="bbs-menu-tabs" aria-label="论坛导航">
            {BOARD_META.map((board) => {
              const isSelected = activeTab === board.id && selectedThreadId === null;
              return (
                <button
                  key={board.id}
                  type="button"
                  className={isSelected ? 'is-active' : ''}
                  onClick={() => {
                    audioRef.current?.playCue('click');
                    setSelectedThreadId(null);
                    setActiveTab(board.id);
                  }}
                >
                  {board.label}
                </button>
              );
            })}
            <button
              type="button"
              className={activeTab === 'pm' ? 'is-active' : ''}
              onClick={() => {
                audioRef.current?.playCue('click');
                setSelectedThreadId(null);
                setActiveTab('pm');
              }}
            >
              站内信
              {!state.ending && <span className="pm-blink-dot" />}
            </button>
          </nav>

          <form
            className="bbs-inline-search"
            onSubmit={(e) => {
              e.preventDefault();
              setSelectedThreadId(null);
              if (activeTab === 'pm') setActiveTab('all');
            }}
          >
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="站内搜索"
            />
            <button type="submit" className="bevel-btn">
              搜索
            </button>
          </form>
        </div>

        {/* Classic Scrolling Announcement Marquee */}
        <div className="bbs-marquee-bar">
          <span className="marquee-label">公告</span>
          <div className="marquee-viewport">
            <span className="marquee-track">{marqueeText}</span>
          </div>
        </div>

        {/* 2004 Community Stats Strip */}
        <div className="bbs-stats-line">
          <span>
            今日：<strong>17</strong> &nbsp;|&nbsp; 昨日：<strong>142</strong> &nbsp;|&nbsp; 主题总计：
            <strong>40,425</strong> &nbsp;|&nbsp; 注册会员：<strong>892</strong>
          </span>
          <span>
            新进会员：
            <button
              type="button"
              className="author-link-btn"
              onClick={() => handleOpenUser('user-visitor')}
            >
              访客_0412
            </button>
          </span>
        </div>

        {/* Main Forum Content Area */}
        <main className="bbs-workspace">
          {/* View 1: Thread Reader (Classic 2-Column Forum Table) */}
          {currentThread && activeTab !== 'pm' && (
            <section>
              <div className="thread-nav-strip">
                <button
                  type="button"
                  className="bevel-btn"
                  onClick={() => {
                    audioRef.current?.playCue('click');
                    setSelectedThreadId(null);
                  }}
                >
                  <ArrowLeft size={13} /> 返回帖子列表
                </button>
                <span className="mono-stat">
                  主题编号 {currentThread.id} · 浏览 {currentThread.views} 次
                </span>
              </div>

              <div className="bbs-grid-box">
                <div className="post-topic-header">
                  <span>主题：{currentThread.title}</span>
                  <span>{currentThread.floors.length} 帖</span>
                </div>

                {currentThread.floors.map((floor) => {
                  const author = FORUM_USERS[floor.authorId]!;
                  const isDeletedLocked =
                    floor.deletedRecovery &&
                    !state.restoredFloors.includes(floor.deletedRecovery.cacheId);
                  const sameIp = floor.ip === '218.74.44.14';
                  const stars =
                    author.id === 'user-ahai'
                      ? '★★★★★'
                      : author.id === 'user-visitor'
                        ? '☆'
                        : '★★★';

                  return (
                    <article
                      key={floor.id}
                      className={`classic-post-row ${floor.isAnomaly ? 'is-anomaly-floor' : ''}`}
                    >
                      <aside className="post-author-cell">
                        <button
                          type="button"
                          className="author-link-btn"
                          style={{ fontWeight: 700, fontSize: '13.5px' }}
                          onClick={() => handleOpenUser(author.id)}
                        >
                          {author.username}
                        </button>

                        <div
                          className="avatar-frame"
                          onClick={() => handleOpenUser(author.id)}
                          title="查看会员资料"
                        >
                          <MemberAvatar userId={author.id} />
                        </div>

                        <div className="rank-stars">{stars}</div>

                        <div className="author-meta-list">
                          <div>身份：{author.group}</div>
                          <div>编号：{author.uid}</div>
                          <div>发帖：{author.posts}</div>
                          <div>注册：{author.joined}</div>
                        </div>

                        <button
                          type="button"
                          className={`ip-tag-btn ${sameIp ? 'is-same-ip' : ''}`}
                          onClick={() => handleOpenUser(author.id)}
                          title="查看出口 IP 资料"
                        >
                          IP: {floor.ip}
                        </button>
                      </aside>

                      <div className="post-body-cell">
                        <div className="post-floor-topbar">
                          <span>发表于 {floor.createdAt}</span>
                          <strong>{getFloorBadge(floor.floorNo)}</strong>
                        </div>

                        <div className="post-main-content">
                          {floor.quoteOf && (
                            <div className="classic-quote">
                              引用 {floor.quoteOf.floorNo} 楼 @{floor.quoteOf.authorName}：「
                              {floor.quoteOf.excerpt}」
                            </div>
                          )}

                          {isDeletedLocked && floor.deletedRecovery ? (
                            <div className="deleted-cache-box">
                              <div className="deleted-cache-title">
                                [ 该楼层已被屏蔽 — 站内引用缓存可还原 ]
                              </div>
                              <p className="deleted-cache-hint">{floor.deletedRecovery.hint}</p>
                              <form
                                className="cache-form"
                                onSubmit={(e) =>
                                  handleRestoreSubmit(
                                    floor.deletedRecovery!.cacheId,
                                    floor.deletedRecovery!.acceptedKeywords,
                                    floor.deletedRecovery!.errorHint,
                                    e,
                                  )
                                }
                              >
                                <input
                                  type="text"
                                  value={recoveryInputs[floor.deletedRecovery.cacheId] ?? ''}
                                  onChange={(e) =>
                                    setRecoveryInputs((prev) => ({
                                      ...prev,
                                      [floor.deletedRecovery!.cacheId]: e.target.value,
                                    }))
                                  }
                                  placeholder={floor.deletedRecovery.placeholder}
                                />
                                <button type="submit" className="bevel-btn-primary">
                                  提取引用缓存
                                </button>
                              </form>
                              {recoveryFeedback[floor.deletedRecovery.cacheId] && (
                                <div className="pm-error-text">
                                  <HeatTypeText
                                    text={recoveryFeedback[floor.deletedRecovery.cacheId]!}
                                    tone="crimson"
                                    cps={44}
                                    disabled={state.reducedIntensity}
                                  />
                                </div>
                              )}
                            </div>
                          ) : (
                            <>
                              <div className="classic-body-text">
                                {floor.paragraphs.map((p, idx) => (
                                  <p key={idx}>{p}</p>
                                ))}
                              </div>

                              {floor.exhibitId && (
                                <figure className="exhibit-box" style={{ margin: '4px 0 0' }}>
                                  <div
                                    className="exhibit-frame"
                                    onClick={() =>
                                      setLightboxExhibit({
                                        id: floor.exhibitId!,
                                        caption: floor.exhibitCaption ?? '',
                                      })
                                    }
                                  >
                                    <AlphaExhibit id={floor.exhibitId} />
                                  </div>
                                  <figcaption className="exhibit-cap">
                                    <span>{floor.exhibitCaption}</span>
                                    <button
                                      type="button"
                                      className="text-link"
                                      onClick={() =>
                                        setLightboxExhibit({
                                          id: floor.exhibitId!,
                                          caption: floor.exhibitCaption ?? '',
                                        })
                                      }
                                    >
                                      [新窗口放大]
                                    </button>
                                  </figcaption>
                                </figure>
                              )}

                              {floor.audioClip && (
                                <div className="bbs-audio-attach">
                                  <div className="bbs-audio-meta">
                                    <span>附件音频：{floor.audioClip.label}</span>
                                    <span className="bbs-audio-dur">
                                      ({floor.audioClip.duration})
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    className="bevel-btn"
                                    onClick={() => handleToggleVoice(floor.audioClip!.file)}
                                  >
                                    {playingVoice === floor.audioClip.file
                                      ? '停止播放'
                                      : '播放录音'}
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        <div className="classic-signature">
                          <div className="sig-rule">-----------------------------------</div>
                          <div>{author.signature}</div>
                        </div>
                      </div>
                    </article>
                  );
                })}

                {currentThread.id === 'POST#40412' && state.ending === 'publish' && (
                  <article className="classic-post-row is-anomaly-floor">
                    <aside className="post-author-cell">
                      <button
                        type="button"
                        className="author-link-btn"
                        style={{ fontWeight: 700, fontSize: '13.5px' }}
                        onClick={() => handleOpenUser('user-laolin')}
                      >
                        老林714
                      </button>
                      <div className="avatar-frame">
                        <MemberAvatar userId="user-laolin" />
                      </div>
                      <span className="ip-tag-btn is-same-ip">IP: 218.74.44.14</span>
                    </aside>
                    <div className="post-body-cell">
                      <div className="post-floor-topbar">
                        <span>补发于 {LAOLIN_DRAFT.savedAt}</span>
                        <strong>6 楼</strong>
                      </div>
                      <div className="post-main-content classic-body-text">
                        {LAOLIN_DRAFT.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    </div>
                  </article>
                )}
              </div>
            </section>
          )}

          {/* View 2: Classic Dvbbs/Discuz! Bordered Thread Directory Table */}
          {!currentThread && activeTab !== 'pm' && (
            <section className="bbs-grid-box">
              <div className="bbs-section-bar">
                <span />
                <span>主题标题</span>
                <span>作者</span>
                <span className="col-hide-sm">回复/查看</span>
                <span className="col-hide-sm">最后发表</span>
              </div>

              {visibleThreads.map((thread) => {
                const author = FORUM_USERS[thread.authorId]!;
                const boardLabel =
                  BOARD_META.find((b) => b.id === thread.board)?.label ?? '';
                const folderKind = thread.pinned
                  ? 'pinned'
                  : thread.hot
                    ? 'hot'
                    : thread.hasCacheRecovery
                      ? 'cache'
                      : 'normal';

                return (
                  <div
                    key={thread.id}
                    className={`thread-grid-row ${thread.pinned ? 'is-pinned' : ''}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      audioRef.current?.playCue('click');
                      setSelectedThreadId(thread.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedThreadId(thread.id);
                      }
                    }}
                  >
                    <BbsFolderIcon kind={folderKind} />

                    <div className="thread-title-cell">
                      <span className="tag-square">[{boardLabel}]</span>
                      <span className="thread-link-title">{thread.title}</span>
                      {thread.hasCacheRecovery && (
                        <span className="tag-square is-hot">[引用缓存]</span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="author-link-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenUser(author.id);
                      }}
                    >
                      {author.username}
                    </button>

                    <span className="mono-stat col-hide-sm">
                      {Math.max(0, thread.floors.length - 1)} / {thread.views}
                    </span>

                    <div className="last-reply-cell col-hide-sm">
                      <span>{thread.lastReplier}</span>
                      <span className="mono-stat">{thread.lastReplyAt}</span>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* View 3: Private Messages & Draft Box */}
          {activeTab === 'pm' && (
            <section>
              {!state.loggedInLaolin ? (
                <div className="pm-auth-box">
                  <div className="pm-auth-header">会员短消息箱 · 身份验证</div>
                  <div className="pm-auth-body">
                    <p>
                      请输入发帖用户名与个人档案预留的四位数字密保，查看离线收件箱与未发送草稿。
                    </p>
                    <form className="pm-form-rows" onSubmit={handlePmLogin}>
                      <label>
                        用户名
                        <input
                          type="text"
                          value={pmUsername}
                          onChange={(e) => setPmUsername(e.target.value)}
                          placeholder="用户名"
                        />
                      </label>
                      <label>
                        四位数字密保
                        <input
                          type="text"
                          value={pmPasscode}
                          onChange={(e) => setPmPasscode(e.target.value)}
                          placeholder="密保口令"
                        />
                      </label>
                      <div>
                        <button type="submit" className="bevel-btn-primary">
                          登录收件箱
                        </button>
                      </div>
                    </form>
                    {pmLoginError && <div className="pm-error-text">{pmLoginError}</div>}
                  </div>
                </div>
              ) : (
                <div className="pm-stack">
                  {LAOLIN_INBOX.map((pm) => (
                    <article key={pm.id} className="pm-record-card">
                      <div className="pm-record-head">
                        <strong>{pm.subject}</strong>
                        <span className="pm-record-meta">
                          发件人：{pm.fromName} ({pm.fromUid}) · {pm.sentAt}
                        </span>
                      </div>
                      <div className="pm-record-body">
                        {pm.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    </article>
                  ))}

                  <article className="draft-box-panel">
                    <div className="draft-box-head">
                      未发送草稿箱 · {LAOLIN_DRAFT.title} ({LAOLIN_DRAFT.id} · 保存于{' '}
                      {LAOLIN_DRAFT.savedAt})
                    </div>
                    <div className="draft-box-body">
                      {LAOLIN_DRAFT.paragraphs.map((p, idx) => (
                        <p key={idx} style={{ margin: '0 0 8px', lineHeight: 1.72 }}>
                          {p}
                        </p>
                      ))}

                      {!state.ending ? (
                        <div className="draft-actions-bar">
                          {!isAllFloorsRestored ? (
                            <span style={{ color: '#7c5812', fontSize: '12.5px' }}>
                              镜像校验未完整：当前仍有 2 处关联引用缓存未复原，暂无法变更草稿状态。
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="bevel-btn-primary"
                                onClick={() => handleEnding('publish')}
                              >
                                发出这份草稿（补全 #40412）
                              </button>
                              <button
                                type="button"
                                className="bevel-btn-crimson"
                                onClick={() => handleEnding('purge')}
                              >
                                清空草稿并切断本机缓存
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="ending-panel">
                          <h3>
                            {state.ending === 'publish'
                              ? '结局一 · 《雾中留声》：已补发至 #40412 六楼'
                              : '结局二 · 《拉闸静默》：已抹除草稿箱会话'}
                          </h3>
                          <p style={{ margin: '0 0 8px' }}>
                            {state.ending === 'publish'
                              ? '草稿已写入公共版面，但 218.74.44.14 的登录状态栏显示它从你的页面同步抄写了最新一段访客时间。'
                              : '本地缓存的 03:17:04 草稿已被彻底覆盖清空；临港社区网 2004 镜像归于安静，再无多余回音。'}
                          </p>

                          <div className="echo-box">
                            <span>
                              世界观彩蛋回响编码（可选带回《白汐折镜》总站解锁额外线索）：
                            </span>
                            <div className="echo-row">
                              <span className="echo-pill">{resonanceToken}</span>
                              <button
                                type="button"
                                className="bevel-btn"
                                onClick={() => void handleCopyToken()}
                              >
                                {copiedToken ? <Check size={13} /> : <Copy size={13} />}
                                {copiedToken ? '已复制编码' : '复制回响码'}
                              </button>
                              <a className="bevel-btn-primary" href={handoffUrl}>
                                携回响码返回白汐折镜 <ArrowUpRight size={13} />
                              </a>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                </div>
              )}
            </section>
          )}
        </main>

        {/* Classic 2004 Footer */}
        <footer className="bbs-footer">
          Powered by <strong>BaixiBBS 2.5</strong> &copy; 2001-2004 白汐热线信息港 · 白汐市电信局数据中心托管 · GMT+8, 2004-11-14 03:17
        </footer>
      </div>

      {/* Member Profile Window (XP-style Dialog) */}
      {inspectedUser && (
        <div className="bbs-modal-backdrop" onClick={() => setInspectUserId(null)}>
          <div className="bbs-profile-win" onClick={(e) => e.stopPropagation()}>
            <div className="bbs-win-titlebar">
              <span>会员档案 · {inspectedUser.username}</span>
              <button
                type="button"
                className="bbs-win-close"
                onClick={() => setInspectUserId(null)}
              >
                <X size={13} />
              </button>
            </div>
            <div className="bbs-win-body">
              <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                <div className="avatar-frame" style={{ cursor: 'default' }}>
                  <MemberAvatar userId={inspectedUser.id} />
                </div>
                <dl className="profile-dl" style={{ flex: 1 }}>
                  <dt>论坛编号</dt>
                  <dd>{inspectedUser.uid}</dd>
                  <dt>会员身份</dt>
                  <dd>{inspectedUser.group}</dd>
                  <dt>注册时间</dt>
                  <dd>{inspectedUser.joined}</dd>
                  <dt>最近 IP</dt>
                  <dd>{inspectedUser.lastIp}</dd>
                </dl>
              </div>
              <div style={{ fontSize: '12px', color: '#4e5d6e' }}>
                个人签名：{inspectedUser.signature}
              </div>
              {inspectedUser.securityHint && (
                <div className="profile-hint-box">
                  密保提示语：{inspectedUser.securityHint}
                </div>
              )}
              {inspectedUser.note && <div className="profile-note-box">{inspectedUser.note}</div>}
            </div>
          </div>
        </div>
      )}

      {/* Exhibit Lightbox */}
      {lightboxExhibit && (
        <div className="bbs-modal-backdrop" onClick={() => setLightboxExhibit(null)}>
          <div className="bbs-lightbox-win" onClick={(e) => e.stopPropagation()}>
            <div className="bbs-win-titlebar">
              <span>{lightboxExhibit.caption}</span>
              <button
                type="button"
                className="bbs-win-close"
                onClick={() => setLightboxExhibit(null)}
              >
                <X size={13} />
              </button>
            </div>
            <AlphaExhibit id={lightboxExhibit.id} />
          </div>
        </div>
      )}
    </div>
  );
};
