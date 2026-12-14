import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Shield,
  RotateCcw,
  Play,
  Square,
  Send,
  ArrowUpRight,
  Check,
  Copy,
  FileCode2,
  MessageSquare,
  Compass,
} from 'lucide-react';
import { ArchiveAudioEngine, emitConsoleForensics } from '@refract/audio-fx';
import { buildCrossSiteHandoffUrl, issueResonanceToken } from '@refract/protocol';
import { HeatTypeText } from '@refract/motion';
import {
  BLOGROLL_LINKS,
  BLOG_POSTS,
  GUESTBOOK_ENTRIES,
  HIDDEN_DRAFT_POST,
  SHEN_DELTA_VOICE_TRANSCRIPT,
  type BlogPost,
} from './data/blogData.ts';
import {
  computeDeltaStage,
  loadDeltaState,
  resetDeltaState,
  saveDeltaState,
  type DeltaEnding,
  type DeltaState,
  type TicketMessage,
} from './state/deltaState.ts';
import { BlogHeaderArtwork } from './components/artworks/BlogHeaderArtwork.tsx';
import { BloggerPortraitSvg } from './components/artworks/BloggerPortraitSvg.tsx';
import { GhostTicketDiagramSvg } from './components/artworks/GhostTicketDiagramSvg.tsx';

type BlogTab = 'posts' | 'guestbook' | 'ticket404' | 'inspector';

const HUB_DEFAULT_URL =
  (import.meta.env.VITE_URL_HUB as string | undefined) || 'http://localhost:5170';

const NOV_2009_DAYS = Array.from({ length: 30 }, (_, i) => i + 1);

function getNowClock(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

export const App: React.FC = () => {
  const audioRef = useRef<ArchiveAudioEngine | null>(null);
  const ticketEndRef = useRef<HTMLDivElement | null>(null);

  const [state, setState] = useState<DeltaState>(() => loadDeltaState());
  const [activeTab, setActiveTab] = useState<BlogTab>('posts');
  const [selectedPostId, setSelectedPostId] = useState<string>(BLOG_POSTS[0]!.id);
  const [pathInput, setPathInput] = useState('/post/2009-11-14-still-alive');
  const [pathFeedback, setPathFeedback] = useState<string | null>(null);
  const [ticketInput, setTicketInput] = useState('');
  const [redirectCode, setRedirectCode] = useState('');
  const [redirectError, setRedirectError] = useState<string | null>(null);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  const stage = useMemo(() => computeDeltaStage(state), [state]);
  const crackedCount =
    Number(state.crackedLoopback) +
    Number(state.crackedArchiveUnit) +
    Number(state.crackedCallback);

  const resonanceToken = useMemo(() => issueResonanceToken('SLOT-DELTA', '0317'), []);
  const handoffUrl = useMemo(
    () => buildCrossSiteHandoffUrl(HUB_DEFAULT_URL, resonanceToken),
    [resonanceToken],
  );

  const [viewportInfo, setViewportInfo] = useState(() =>
    typeof window === 'undefined' ? '1280×800' : `${window.innerWidth}×${window.innerHeight}`,
  );

  useEffect(() => {
    const updateVp = () => setViewportInfo(`${window.innerWidth}×${window.innerHeight}`);
    updateVp();
    window.addEventListener('resize', updateVp);
    return () => window.removeEventListener('resize', updateVp);
  }, []);

  const hitCounterStr = useMemo(() => {
    const base = 404317 + crackedCount + (state.discoveredDraft ? 1 : 0);
    return String(base).padStart(8, '0');
  }, [crackedCount, state.discoveredDraft]);

  const updateState = (updater: (prev: DeltaState) => DeltaState) => {
    setState((prev) => {
      const next = updater(prev);
      saveDeltaState(next);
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
      siteCode: 'GOODNIGHT-BAIXI-2009',
      stage,
      lines: [
        'Cookie: refract_unit=ARCHIVE_UNIT_00; callback=0590-4040317; ghost_loop=127.0.0.1',
        'Unpublished draft cached at: /draft/0317 (Author: SW-1114)',
      ],
    });
  }, [stage]);

  useEffect(() => {
    const base = '晚安白汐 · goodnight.baixi.me';
    document.title = base;
    if (stage < 2 || state.reducedIntensity) return;
    const timer = window.setInterval(() => {
      const s = new Date().getSeconds();
      document.title = s % 10 === 0 ? '404 · 请不要关闭窗口' : base;
    }, 1000);
    return () => {
      window.clearInterval(timer);
      document.title = base;
    };
  }, [stage, state.reducedIntensity]);

  useEffect(() => {
    if (activeTab === 'ticket404') {
      ticketEndRef.current?.scrollIntoView({ behavior: state.reducedIntensity ? 'auto' : 'smooth' });
    }
  }, [state.ticketLog.length, activeTab, state.reducedIntensity]);

  const allPosts: BlogPost[] = useMemo(
    () => (state.discoveredDraft ? [HIDDEN_DRAFT_POST, ...BLOG_POSTS] : BLOG_POSTS),
    [state.discoveredDraft],
  );

  const selectedPost =
    allPosts.find((p) => p.id === selectedPostId) ?? allPosts[0]!;

  const handleOpenTab = (tab: BlogTab) => {
    audioRef.current?.playCue('click');
    setActiveTab(tab);
    if (tab === 'inspector' && !state.inspectedCookie) {
      updateState((prev) => ({ ...prev, inspectedCookie: true }));
    }
  };

  const handlePathNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pathInput.trim().toLowerCase();
    if (clean.includes('draft/0317') || clean === '0317' || clean === '/draft/0317') {
      audioRef.current?.playCue('salvage');
      setPathFeedback('命中未公开缓存草稿：/draft/0317');
      updateState((prev) => ({ ...prev, discoveredDraft: true }));
      setSelectedPostId(HIDDEN_DRAFT_POST.id);
      setActiveTab('posts');
      return;
    }
    if (clean.includes('404') || clean.includes('ticket')) {
      audioRef.current?.playCue('anomaly');
      setPathFeedback(null);
      setActiveTab('ticket404');
      return;
    }
    const matchedPost = BLOG_POSTS.find(
      (p) => clean.includes(p.slug.toLowerCase()) || clean.includes(p.id),
    );
    if (matchedPost) {
      audioRef.current?.playCue('click');
      setPathFeedback(null);
      setSelectedPostId(matchedPost.id);
      setActiveTab('posts');
      return;
    }
    audioRef.current?.playCue('error');
    setPathFeedback('HTTP 404 — 未命中公开日志，请核对旧博文中的注释路径或前往 404 客服工单。');
  };

  const handleToggleVoice = () => {
    const file = 'voice-delta-shenwei.mp3';
    if (state.audioMuted) {
      updateState((prev) => ({ ...prev, audioMuted: false, heardVoiceDiary: true }));
      audioRef.current?.setConfig({
        muted: false,
        reducedIntensity: state.reducedIntensity,
        stage,
      });
    } else if (!state.heardVoiceDiary) {
      updateState((prev) => ({ ...prev, heardVoiceDiary: true }));
    }
    void audioRef.current?.toggleVoice(file, setPlayingVoice);
  };

  const sendTicketConfrontation = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const lower = text.toLowerCase();
    const nowStr = getNowClock();

    const visitorMsg: TicketMessage = {
      id: `v-${Date.now()}`,
      sender: 'visitor',
      authorLabel: `当前访客 (${viewportInfo})`,
      timestamp: nowStr,
      text,
    };

    let replyText = '';
    let nextLoop = state.crackedLoopback;
    let nextUnit = state.crackedArchiveUnit;
    let nextCb = state.crackedCallback;
    let hitCrack = false;

    if (
      lower.includes('127.0.0.1') ||
      lower.includes('l.y') ||
      lower.includes('0412') ||
      lower.includes('林砚')
    ) {
      hitCrack = !state.crackedLoopback;
      nextLoop = true;
      replyText =
        '【回环异常暴露 1/3】……请不要继续追问 127.0.0.1。访客 L.Y.（工单 #0412）在 2009-11-14 03:17 之后从未成功关闭标签页；只要没有新的活体终端接替，他的会话就会永远留在本地回环里。顺便提醒：您的当前窗口尺寸为 ' +
        viewportInfo +
        '，非常适合作为下一任维护终端。';
    } else if (
      lower.includes('archive_unit_00') ||
      lower.includes('陆沉') ||
      lower.includes('l.chen') ||
      lower.includes('greytide')
    ) {
      hitCrack = !state.crackedArchiveUnit;
      nextUnit = true;
      replyText =
        '【底层审计泄露 2/3】您不应该知道 ARCHIVE_UNIT_00。那位自称陆沉的归档员早在首次用 GreyTideCrawler/0.4 抓取本站时就完成了同步入库。您在总站读到的日志，一半是在等像您这样的新访客把死链重新接通。';
    } else if (
      lower.includes('0590-4040317') ||
      lower.includes('4040317') ||
      lower.includes('draft/0317') ||
      lower.includes('sw-1114') ||
      lower.includes('沈微')
    ) {
      hitCrack = !state.crackedCallback;
      nextCb = true;
      replyText =
        '【伪装模板破裂 3/3】警告：回调码 0590-4040317 与未公开草稿 /draft/0317 校验冲突！沈微在过期前写死了底层重定向钩子——客服自动应答模板已崩溃，请立即停止输入并不要尝试 301 重定向！';
    } else {
      replyText = `收到您的留言。当前会话（终端分辨率 ${viewportInfo}，本地时间 ${nowStr}）已被列为候补归档席位。如您仅需查阅旧站点，请点击下方「确认接替管理员会话」以解除 404 提示；若您掌握异常 IP、归档员编号或回调码，也可在此提交核验。`;
    }

    audioRef.current?.playCue(hitCrack ? 'salvage' : 'anomaly');

    const daemonMsg: TicketMessage = {
      id: `d-${Date.now() + 1}`,
      sender: 'daemon',
      authorLabel: hitCrack ? '404 守护进程 [应答异常]' : '404 自动客服',
      timestamp: nowStr,
      text: replyText,
    };

    updateState((prev) => ({
      ...prev,
      crackedLoopback: nextLoop,
      crackedArchiveUnit: nextUnit,
      crackedCallback: nextCb,
      ticketLog: [...prev.ticketLog, visitorMsg, daemonMsg],
    }));
    setTicketInput('');
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    sendTicketConfrontation(ticketInput);
  };

  const handleChooseEnding = (ending: DeltaEnding) => {
    if (ending === 'lighthouse-redirect') {
      const norm = redirectCode.trim().toUpperCase();
      const ok =
        norm === 'LIGHTHOUSE-0317' ||
        norm === '301-LIGHTHOUSE' ||
        norm === 'LIGHTHOUSE0317';
      if (!ok) {
        audioRef.current?.playCue('error');
        setRedirectError('301 重定向口令校验失败，请核对 /draft/0317 草稿或沈微语音日记。');
        return;
      }
      setRedirectError(null);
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
    setPlayingVoice(null);
    const fresh = resetDeltaState();
    setState(fresh);
    setActiveTab('posts');
    setSelectedPostId(BLOG_POSTS[0]!.id);
    setPathInput('/post/2009-11-14-still-alive');
    setPathFeedback(null);
    setTicketInput('');
    setRedirectCode('');
    setRedirectError(null);
  };

  return (
    <div className={`blog-page-shell stage-${stage} ${state.reducedIntensity ? 'is-reduced' : ''}`}>
      {/* Authentic 2009 Top Mini Address & Utility Strip */}
      <div className="blog-topbar">
        <div className="blog-container blog-topbar-inner">
          <form className="permalink-bar" onSubmit={handlePathNavigate}>
            <span className="permalink-host">http://goodnight.baixi.me</span>
            <input
              type="text"
              value={pathInput}
              onChange={(e) => setPathInput(e.target.value)}
              placeholder="站内路径"
              aria-label="站内旧链直达路径"
            />
            <button type="submit" className="mini-btn">
              直达
            </button>
          </form>

          <div className="topbar-controls">
            <button
              type="button"
              className="mini-btn"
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
              className={`mini-btn ${state.reducedIntensity ? 'is-on' : ''}`}
              onClick={() =>
                updateState((p) => ({ ...p, reducedIntensity: !p.reducedIntensity }))
              }
            >
              <Shield size={13} />
              <span>缓和</span>
            </button>
            <button type="button" className="mini-btn" onClick={handleReset}>
              <RotateCcw size={13} />
              <span>重置</span>
            </button>
          </div>
        </div>
      </div>

      {pathFeedback && (
        <div className="blog-container">
          <div className="path-feedback-strip">{pathFeedback}</div>
        </div>
      )}

      {/* Centered 2009 Classic Blog Container */}
      <div className="blog-container blog-frame">
        {/* Illustrated Masthead */}
        <header className="blog-masthead">
          <div className="blog-banner-wrap">
            <BlogHeaderArtwork stage={stage} />
            <div className="blog-title-overlay">
              <h1>晚安白汐</h1>
              <p>沈微的临海个人独立博客 · 2008–2009 胶片、海雾与凌晨电台</p>
            </div>
          </div>

          <nav className="blog-nav" aria-label="博客栏目">
            <button
              type="button"
              className={`blog-nav-btn ${activeTab === 'posts' ? 'is-active' : ''}`}
              onClick={() => handleOpenTab('posts')}
            >
              日志首页
            </button>
            <button
              type="button"
              className={`blog-nav-btn ${activeTab === 'guestbook' ? 'is-active' : ''}`}
              onClick={() => handleOpenTab('guestbook')}
            >
              留言板
            </button>
            <button
              type="button"
              className={`blog-nav-btn is-ticket ${activeTab === 'ticket404' ? 'is-active' : ''}`}
              onClick={() => handleOpenTab('ticket404')}
            >
              404 客服工单 {crackedCount > 0 ? `(${crackedCount}/3)` : ''}
            </button>
            <button
              type="button"
              className={`blog-nav-btn ${activeTab === 'inspector' ? 'is-active' : ''}`}
              onClick={() => handleOpenTab('inspector')}
            >
              会话与源码
            </button>
          </nav>
        </header>

        {/* Two-column 2009 Blog Layout */}
        <div className="blog-layout">
          <main className="blog-main-col">
            {/* TAB 1: 博客日志 */}
            {activeTab === 'posts' && (
              <div className="posts-view">
                <div className="post-switcher">
                  {allPosts.map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      className={`post-tab-item ${selectedPost.id === post.id ? 'is-active' : ''} ${
                        post.isHiddenDraft ? 'is-draft' : ''
                      }`}
                      onClick={() => {
                        audioRef.current?.playCue('click');
                        setSelectedPostId(post.id);
                        setPathInput(post.slug);
                      }}
                    >
                      <span className="post-tab-date">{post.date.slice(0, 10)}</span>
                      <span className="post-tab-title">{post.title}</span>
                    </button>
                  ))}
                </div>

                <article className={`blog-article ${selectedPost.isHiddenDraft ? 'is-draft-article' : ''}`}>
                  <div className="article-meta">
                    <span>发表于 {selectedPost.date}</span>
                    <span>分类：{selectedPost.category}</span>
                    <span>天气：{selectedPost.weather}</span>
                    <span>心情：{selectedPost.mood}</span>
                  </div>

                  <h2 className="article-title">{selectedPost.title}</h2>

                  <div className="article-body">
                    {selectedPost.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>

                  {selectedPost.codeHint && (
                    <pre className="html-source-leak">{selectedPost.codeHint}</pre>
                  )}

                  {selectedPost.comments.length > 0 && (
                    <section className="article-comments">
                      <h3>评论（{selectedPost.comments.length}）</h3>
                      {selectedPost.comments.map((c) => (
                        <div
                          key={c.id}
                          className={`comment-row ${c.isAnomaly ? 'is-anomaly' : ''}`}
                        >
                          <div className="comment-head">
                            <strong>{c.author}</strong>
                            <span className="mono-small">
                              {c.date} · IP: {c.ipMask}
                            </span>
                          </div>
                          <p>{c.content}</p>
                        </div>
                      ))}
                    </section>
                  )}
                </article>
              </div>
            )}

            {/* TAB 2: 留言板 */}
            {activeTab === 'guestbook' && (
              <section className="guestbook-view">
                <h2 className="section-heading">
                  <MessageSquare size={16} /> 访客留言板（停更前快照）
                </h2>
                <div className="guestbook-list">
                  {GUESTBOOK_ENTRIES.map((g) => (
                    <div
                      key={g.id}
                      className={`guestbook-item ${
                        g.author.includes('127.0.0.1') || g.author.includes('GreyTide')
                          ? 'is-eerie'
                          : ''
                      }`}
                    >
                      <div className="comment-head">
                        <strong>{g.author}</strong>
                        <span className="mono-small">{g.date}</span>
                      </div>
                      <p>{g.message}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB 3: 404 活体客服工单 */}
            {activeTab === 'ticket404' && (
              <section className="ticket-view">
                <div className="ticket-header-box">
                  <div>
                    <h2 className="section-heading">HTTP 404 · 过期域名自动客服工单 #0412</h2>
                    <div className="mono-small">
                      状态：{crackedCount >= 3 ? '客服模板崩溃 · 暴露 301 重定向控制台' : '实时在线 · 已绑定当前终端 ' + viewportInfo}
                    </div>
                  </div>
                  <div className="crack-meter">质证击破：{crackedCount} / 3</div>
                </div>

                <div className="diagram-wrap">
                  <GhostTicketDiagramSvg crackedCount={crackedCount} />
                </div>

                {/* Live conversation feed */}
                <div className="ticket-chat-log">
                  {state.ticketLog.map((msg) => (
                    <div key={msg.id} className={`ticket-bubble role-${msg.sender}`}>
                      <div className="ticket-bubble-meta">
                        <strong>{msg.authorLabel}</strong>
                        <span>{msg.timestamp}</span>
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  ))}
                  <div ref={ticketEndRef} />
                </div>

                {!state.ending ? (
                  <>
                    <form className="ticket-reply-form" onSubmit={handleSubmitTicket}>
                      <input
                        type="text"
                        value={ticketInput}
                        onChange={(e) => setTicketInput(e.target.value)}
                        placeholder="向 404 客服提交质询内容或关键编号"
                        autoComplete="off"
                      />
                      <button type="submit" className="btn-slate">
                        <Send size={14} /> 发送工单
                      </button>
                    </form>

                    {/* Temptation trap button + Final 301 Console once all 3 cracked */}
                    <div className="ticket-decision-panel">
                      <div className="trap-row">
                        <div>
                          <strong>404 客服推荐操作</strong>
                          <p>
                            将您的当前浏览器会话登记为新任归档员，自动释放访客 L.Y. 的滞留工单。
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => handleChooseEnding('takeover')}
                        >
                          确认接替管理员会话
                        </button>
                      </div>

                      {crackedCount >= 3 && (
                        <div className="breach-console">
                          <div className="breach-head">
                            <strong>底层重定向接口已暴露（沈微留存钩子）</strong>
                          </div>
                          <div className="breach-actions-grid">
                            <div className="breach-opt">
                              <h4>强制执行 HTTP 410 清空</h4>
                              <p>直接擦除本地 Cookie 与死链缓存记录，关闭工单窗口。</p>
                              <button
                                type="button"
                                className="btn-outline"
                                onClick={() => handleChooseEnding('purge-410')}
                              >
                                执行 410 抹除
                              </button>
                            </div>

                            <div className="breach-opt is-true-opt">
                              <h4>执行 301 反向重定向脱身</h4>
                              <p>
                                输入沈微在加密草稿与语音日记中留下的最终灯塔口令，将 127.0.0.1 回环彻底断开。
                              </p>
                              <div className="redirect-input-row">
                                <input
                                  type="text"
                                  value={redirectCode}
                                  onChange={(e) => setRedirectCode(e.target.value)}
                                  placeholder="重定向口令"
                                  autoComplete="off"
                                />
                                <button
                                  type="button"
                                  className="btn-terracotta"
                                  onClick={() => handleChooseEnding('lighthouse-redirect')}
                                >
                                  执行 301 断链
                                </button>
                              </div>
                              {redirectError && <div className="error-txt">{redirectError}</div>}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="delta-ending-card">
                    <h3>
                      {state.ending === 'takeover' && '结局 A · 《接替归档》'}
                      {state.ending === 'purge-410' && '结局 B · 《410 抹除回声》'}
                      {state.ending === 'lighthouse-redirect' && '真结局 C · 《301 灯塔断链》'}
                    </h3>
                    <div className="ending-text">
                      <HeatTypeText
                        text={
                          state.ending === 'takeover'
                            ? `你按下了「确认接替管理员会话」。工单 #0412 状态瞬间变为已关闭，但右侧访客计数器定格在了你的屏幕分辨率 ${viewportInfo}。博客首页自动多出了一篇草稿，署名栏写着 ARCHIVE_UNIT_01——现在轮到你每夜三点十七分在 404 页面里等待下一位访客了。`
                            : state.ending === 'purge-410'
                              ? '你执行了 HTTP 410 强制擦除。Cookie 与工单记录清空归零，屏幕一片雪白。然而三秒之后，网页标题栏再次亮起“晚安白汐”——只要没有斩断 127.0.0.1 的死链回环，被删掉的页面永远会沿着你的访问缓存重新长回来。'
                              : 'HTTP/1.1 301 Moved Permanently —— Location: lighthouse://0317。沈微在 2009 年写下的最后一段跳转代码生效了。127.0.0.1 的回环被瞬间切断，滞留十余年的工单 #0412 终于收到 200 OK 注销回执。页面静了下来，只剩窗外白汐防波堤的雾渐渐散去。'
                        }
                        tone={state.ending === 'lighthouse-redirect' ? 'blue' : 'crimson'}
                        cps={42}
                        disabled={state.reducedIntensity}
                      />
                    </div>

                    <div className="echo-box">
                      <div className="echo-head">
                        <strong>跨世界观回响凭证（可选彩蛋）</strong>
                        <span>可带回总站《白汐折镜》解锁 404 工单底稿</span>
                      </div>
                      <div className="echo-row">
                        <code className="echo-code">{resonanceToken}</code>
                        <button type="button" className="btn-outline" onClick={handleCopyToken}>
                          {copiedToken ? <Check size={14} /> : <Copy size={14} />}
                          <span>{copiedToken ? '已复制' : '复制回响码'}</span>
                        </button>
                        <a
                          className="btn-terracotta"
                          href={handoffUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>返回总站</span>
                          <ArrowUpRight size={14} />
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => updateState((p) => ({ ...p, ending: null }))}
                    >
                      重新在工单窗口抉择
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* TAB 4: 会话与源码检视器 */}
            {activeTab === 'inspector' && (
              <section className="inspector-view">
                <h2 className="section-heading">
                  <FileCode2 size={16} /> 浏览器会话、Cookie 与旧页面响应头检视
                </h2>
                <div className="forensic-block">
                  <h3>当前页面 HTTP 响应头</h3>
                  <pre className="code-pre">
{`HTTP/1.1 404 Still Alive
Server: Apache/2.2.11 (Win32) PHP/5.2.9
X-Powered-By: Bo-Blog 2.1.1 (Expired 2009-11-15)
X-Ghost-Loopback: 127.0.0.1 -> TICKET#0412 (L.Y.)
X-Archive-Audit: ARCHIVE_UNIT_00 (L.Chen / GreyTideCrawler/0.4)
X-Callback-Number: 0590-4040317
X-Hidden-Route: /draft/0317`}
                  </pre>
                </div>

                <div className="forensic-block">
                  <h3>异常残留 Cookie（无法由常规关闭清除）</h3>
                  <pre className="code-pre">
{`document.cookie:
  refract_unit = ARCHIVE_UNIT_00;
  last_visitor_ticket = #0412 (L.Y. @ 127.0.0.1);
  detected_viewport = ${viewportInfo};
  shen_wei_sign = SW-1114;
  callback_anchor = 0590-4040317;`}
                  </pre>
                </div>

                <div className="forensic-block">
                  <h3>线索核对清单</h3>
                  <ul className="clue-checklist">
                    <li className={state.discoveredDraft ? 'is-done' : ''}>
                      隐藏路径 /draft/0317：{state.discoveredDraft ? '已通过地址栏直达' : '未访问'}
                    </li>
                    <li className={state.crackedLoopback ? 'is-done' : ''}>
                      质询一（127.0.0.1 / 工单 #0412）：{state.crackedLoopback ? '已击破' : '未质询'}
                    </li>
                    <li className={state.crackedArchiveUnit ? 'is-done' : ''}>
                      质询二（ARCHIVE_UNIT_00 / 陆沉）：{state.crackedArchiveUnit ? '已击破' : '未质询'}
                    </li>
                    <li className={state.crackedCallback ? 'is-done' : ''}>
                      质询三（0590-4040317 / SW-1114）：{state.crackedCallback ? '已击破' : '未质询'}
                    </li>
                  </ul>
                </div>
              </section>
            )}
          </main>

          {/* Right Classic 2009 Indie Blog Sidebar */}
          <aside className="blog-sidebar">
            {/* Blogger Profile */}
            <div className="side-widget">
              <div className="side-widget-title">关于博主</div>
              <div className="blogger-card">
                <BloggerPortraitSvg size={72} />
                <div>
                  <strong>沈微 (SW-1114)</strong>
                  <p>坐标白汐。拍黑白胶片、听 40.43MHz 老电台，记录快要消失的网页。</p>
                </div>
              </div>
              <div className="blogger-status">最后上线：2009-11-14 03:17</div>
            </div>

            {/* Authentic 2009 Mini Tape/MP3 Widget */}
            <div className="side-widget">
              <div className="side-widget-title">凌晨留声挂件</div>
              <div className="retro-player">
                <div className="retro-lcd">
                  {playingVoice === 'voice-delta-shenwei.mp3'
                    ? 'PLAYING: 20091114_0317.MP3'
                    : 'READY: 晚安白汐_停更留声.mp3'}
                </div>
                <button type="button" className="btn-terracotta full-w" onClick={handleToggleVoice}>
                  {playingVoice === 'voice-delta-shenwei.mp3' ? (
                    <>
                      <Square size={13} /> 停止语音日记
                    </>
                  ) : (
                    <>
                      <Play size={13} /> 播放停更前语音日记
                    </>
                  )}
                </button>
                {state.heardVoiceDiary && (
                  <p className="voice-note">{SHEN_DELTA_VOICE_TRANSCRIPT}</p>
                )}
              </div>
            </div>

            {/* November 2009 Calendar Widget */}
            <div className="side-widget">
              <div className="side-widget-title">2009 年 11 月归档</div>
              <div className="mini-calendar">
                {['日', '一', '二', '三', '四', '五', '六'].map((d) => (
                  <span key={d} className="cal-head">
                    {d}
                  </span>
                ))}
                {NOV_2009_DAYS.map((day) => {
                  const hasPost = day === 8 || day === 14;
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={!hasPost}
                      className={`cal-day ${day === 14 ? 'is-split' : ''} ${
                        hasPost ? 'has-post' : ''
                      }`}
                      onClick={() => {
                        audioRef.current?.playCue('click');
                        setActiveTab('posts');
                        setSelectedPostId(
                          day === 14 ? 'post-2009-11-14' : 'post-2009-11-08',
                        );
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2009 Blogroll */}
            <div className="side-widget">
              <div className="side-widget-title">
                <Compass size={13} /> 友情链接
              </div>
              <ul className="blogroll-list">
                {BLOGROLL_LINKS.map((link) => (
                  <li key={link.name}>
                    <button
                      type="button"
                      className="blogroll-btn"
                      onClick={() => {
                        if (link.url === '/ticket/404') {
                          handleOpenTab('ticket404');
                        } else {
                          audioRef.current?.playCue('error');
                          setPathFeedback(`外部链接 ${link.url} 当前状态：${link.note}。`);
                        }
                      }}
                    >
                      <span>{link.name}</span>
                      <span className="blogroll-note">{link.note}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2009 Retro LED Hit Counter */}
            <div className="side-widget">
              <div className="side-widget-title">访客计数器</div>
              <div className="hit-counter-wrap">
                <div className="led-counter" aria-label="访客访问次数">
                  {hitCounterStr.split('').map((digit, i) => (
                    <span key={i}>{digit}</span>
                  ))}
                </div>
                <div className="counter-caption">
                  当前在线：2（含 127.0.0.1）
                </div>
              </div>
            </div>
          </aside>
        </div>

        <footer className="blog-footer">
          <div>
            Powered by Bo-Blog 2.1.1 · 晚安白汐 (goodnight.baixi.me) · 2008–2009 沈微个人留存镜像
          </div>
          <div>回调登记号：0590-4040317 · 所有文章遵循署名非商业共享</div>
        </footer>
      </div>
    </div>
  );
};
