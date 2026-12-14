import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Shield,
  RotateCcw,
  Search,
  Truck,
  Package,
  Play,
  Square,
  ArrowUpRight,
  Check,
  Copy,
  AlertCircle,
} from 'lucide-react';
import { ArchiveAudioEngine, emitConsoleForensics } from '@refract/audio-fx';
import { buildCrossSiteHandoffUrl, issueResonanceToken } from '@refract/protocol';
import { HeatTypeText } from '@refract/motion';
import {
  AUCTION_LOTS,
  CASSETTE_VOICE_TRANSCRIPT,
  WAYBILL_NUMBER,
  WAYBILL_TIMELINE,
} from './data/auctionData.ts';
import {
  computeZetaStage,
  loadZetaState,
  resetZetaState,
  saveZetaState,
  type ZetaEnding,
  type ZetaState,
} from './state/zetaState.ts';
import { AuctionCrest } from './components/artworks/AuctionCrest.tsx';
import { RelicExhibitsSvg } from './components/artworks/RelicExhibitsSvg.tsx';

type AuctionTab = 'market' | 'waybill' | 'custody';

const HUB_DEFAULT_URL =
  (import.meta.env.VITE_URL_HUB as string | undefined) || 'http://localhost:5170';

export const App: React.FC = () => {
  const audioRef = useRef<ArchiveAudioEngine | null>(null);

  const [state, setState] = useState<ZetaState>(() => loadZetaState());
  const [activeTab, setActiveTab] = useState<AuctionTab>('market');
  const [selectedLotId, setSelectedLotId] = useState<string>(AUCTION_LOTS[0]!.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [waybillInput, setWaybillInput] = useState('');
  const [waybillError, setWaybillError] = useState<string | null>(null);
  const [sealCodeInput, setSealCodeInput] = useState('');
  const [sealError, setSealError] = useState<string | null>(null);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  const stage = useMemo(() => computeZetaStage(state), [state]);
  const resonanceToken = useMemo(() => issueResonanceToken('SLOT-ZETA', '0317'), []);
  const handoffUrl = useMemo(
    () => buildCrossSiteHandoffUrl(HUB_DEFAULT_URL, resonanceToken),
    [resonanceToken],
  );

  const updateState = (updater: (prev: ZetaState) => ZetaState) => {
    setState((prev) => {
      const next = updater(prev);
      saveZetaState(next);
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
      siteCode: 'CHAOGANG-AUCTION-2014',
      stage,
      lines: [
        'Portal: auction.chaogang.net (2014-11 Unclaimed Maritime Estate Batch)',
        'Flagged return waybill: CG0590404317 | Maritime vault seal code: SEAL-44-0317',
      ],
    });
  }, [stage]);

  useEffect(() => {
    const base = '潮港旧货与法拍遗物网 · auction.chaogang.net';
    document.title = base;
    if (stage < 2 || state.reducedIntensity) return;
    const timer = window.setInterval(() => {
      const s = new Date().getSeconds();
      document.title = s % 12 === 0 ? '包裹派送中 · 预计 03:17 送达' : base;
    }, 1000);
    return () => {
      window.clearInterval(timer);
      document.title = base;
    };
  }, [stage, state.reducedIntensity]);

  const filteredLots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return AUCTION_LOTS;
    return AUCTION_LOTS.filter((lot) =>
      [lot.lotCode, lot.title, lot.warehouseBin, ...lot.description]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [searchQuery]);

  const selectedLot =
    AUCTION_LOTS.find((l) => l.id === selectedLotId) ?? AUCTION_LOTS[0]!;

  const totalPrice = AUCTION_LOTS.reduce((acc, item) => acc + item.priceYuan, 0);

  const handleSelectLot = (lotId: string) => {
    audioRef.current?.playCue('click');
    setSelectedLotId(lotId);
    setActiveTab('market');
    updateState((prev) =>
      prev.inspectedLots.includes(lotId)
        ? prev
        : { ...prev, inspectedLots: [...prev.inspectedLots, lotId] },
    );
  };

  const handleToggleCassette = () => {
    const file = 'voice-zeta-cassette.mp3';
    if (state.audioMuted) {
      updateState((prev) => ({ ...prev, audioMuted: false, heardCassette: true }));
      audioRef.current?.setConfig({
        muted: false,
        reducedIntensity: state.reducedIntensity,
        stage,
      });
    } else if (!state.heardCassette) {
      updateState((prev) => ({ ...prev, heardCassette: true }));
    }
    void audioRef.current?.toggleVoice(file, setPlayingVoice);
  };

  const handleWaybillSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = waybillInput.trim().toUpperCase().replace(/[^0-9A-Z]/g, '');
    const ok =
      cleaned === WAYBILL_NUMBER ||
      cleaned === '05904040317' ||
      cleaned === '0590404317';
    if (!ok) {
      audioRef.current?.playCue('error');
      setWaybillError('未查到该运单号的流转轨迹，请核对拍品参数或买家评价中的退货底单号。');
      return;
    }
    audioRef.current?.playCue('salvage');
    setWaybillError(null);
    updateState((prev) => ({ ...prev, tracedWaybill: true }));
  };

  const handleChooseEnding = (ending: ZetaEnding) => {
    if (ending === 'sealed-vault') {
      const norm = sealCodeInput.trim().toUpperCase();
      const ok =
        norm === 'SEAL-44-0317' ||
        norm === 'SEAL440317' ||
        norm === 'LIGHTHOUSE-0317';
      if (!ok) {
        audioRef.current?.playCue('error');
        setSealError('仓储封存核销码校验失败，请核对异常快递轨迹与 TDK 磁带试听内容。');
        return;
      }
      setSealError(null);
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
    const fresh = resetZetaState();
    setState(fresh);
    setActiveTab('market');
    setSelectedLotId(AUCTION_LOTS[0]!.id);
    setSearchQuery('');
    setWaybillInput('');
    setWaybillError(null);
    setSealCodeInput('');
    setSealError(null);
  };

  const custodyReady = state.tracedWaybill && state.inspectedLots.length >= 3;

  return (
    <div className={`auction-shell stage-${stage} ${state.reducedIntensity ? 'is-reduced' : ''}`}>
      {/* Classic 2014 Top Utility Bar */}
      <div className="site-top-strip">
        <div className="auc-container top-strip-inner">
          <div className="top-strip-left">
            <span>潮港旧货与港口无主法拍专场</span>
            <span className="dot">·</span>
            <span>白汐老港望潮路直发</span>
            <span className="dot">·</span>
            <span>客服热线：0590-4040317</span>
          </div>
          <div className="top-strip-actions">
            <button
              type="button"
              className="strip-btn"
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
              className={`strip-btn ${state.reducedIntensity ? 'is-active' : ''}`}
              onClick={() =>
                updateState((p) => ({ ...p, reducedIntensity: !p.reducedIntensity }))
              }
            >
              <Shield size={13} />
              <span>缓和</span>
            </button>
            <button type="button" className="strip-btn" onClick={handleReset}>
              <RotateCcw size={13} />
              <span>重置</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bright 2014 C2C Marketplace Header & Search Bar */}
      <header className="market-header">
        <div className="auc-container market-header-inner">
          <div className="market-brand">
            <AuctionCrest size={44} />
            <div>
              <h1>潮港法拍遗物网</h1>
              <span className="brand-domain">auction.chaogang.net · 2014 二手旧货与港口清仓</span>
            </div>
          </div>

          <div className="market-search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'market') setActiveTab('market');
              }}
              placeholder="搜索拍品名称、编号或仓位"
            />
          </div>
        </div>

        {/* Classic 2014 Orange-Bottom Navigation Strip */}
        <nav className="market-nav" aria-label="交易导航">
          <div className="auc-container market-nav-inner">
            <button
              type="button"
              className={`market-nav-tab ${activeTab === 'market' ? 'is-active' : ''}`}
              onClick={() => {
                audioRef.current?.playCue('click');
                setActiveTab('market');
              }}
            >
              港口遗物专场（4）
            </button>
            <button
              type="button"
              className={`market-nav-tab ${activeTab === 'waybill' ? 'is-active' : ''}`}
              onClick={() => {
                audioRef.current?.playCue('click');
                setActiveTab('waybill');
              }}
            >
              快递单号追踪
            </button>
            <button
              type="button"
              className={`market-nav-tab ${activeTab === 'custody' ? 'is-active' : ''}`}
              onClick={() => {
                audioRef.current?.playCue('click');
                setActiveTab('custody');
              }}
            >
              遗物托管裁决
            </button>
          </div>
        </nav>
      </header>

      <main className="auc-container auction-main">
        {/* TAB 1: MARKETPLACE LOTS */}
        {activeTab === 'market' && (
          <div className="market-workspace">
            {/* Horizontal Lot Selector Strip */}
            <div className="lot-thumb-strip">
              {filteredLots.map((lot) => {
                const visited = state.inspectedLots.includes(lot.id);
                return (
                  <button
                    key={lot.id}
                    type="button"
                    className={`lot-card-mini ${selectedLot.id === lot.id ? 'is-selected' : ''}`}
                    onClick={() => handleSelectLot(lot.id)}
                  >
                    <div className="lot-card-top">
                      <span className="lot-code">{lot.lotCode}</span>
                      <span className="lot-price">¥{lot.priceYuan}</span>
                    </div>
                    <div className="lot-card-title">{lot.title}</div>
                    <div className="lot-card-foot">
                      <span>退货 {lot.returnCount} 次</span>
                      <span>{visited ? '已检视' : '待检视'}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Classic 2014 Two-Column Item Detail Card */}
            <section className="item-detail-card">
              <div className="item-hero-grid">
                <div className="item-gallery-box">
                  <RelicExhibitsSvg artId={selectedLot.artId} />
                </div>

                <div className="item-buy-col">
                  <h2 className="item-title">{selectedLot.title}</h2>
                  <div className="price-banner">
                    <span className="price-label">一口价</span>
                    <strong className="price-amount">¥ {selectedLot.priceYuan}.00</strong>
                    <span className="origin-note">{selectedLot.originTag}</span>
                  </div>

                  <dl className="item-meta-list">
                    <div>
                      <dt>物品成色</dt>
                      <dd>{selectedLot.condition}</dd>
                    </div>
                    <div>
                      <dt>存放库位</dt>
                      <dd className="mono-txt">{selectedLot.warehouseBin}</dd>
                    </div>
                    <div>
                      <dt>发货仓库</dt>
                      <dd>{selectedLot.sellerLocation}</dd>
                    </div>
                    <div>
                      <dt>认证卖家</dt>
                      <dd>{selectedLot.sellerName}（信誉：四钻 · 港口清算专营）</dd>
                    </div>
                  </dl>

                  {selectedLot.hasAudioPreview && (
                    <div className="cassette-preview-box">
                      <div className="cassette-head">
                        <strong>拍前附件试听：TDK 磁带 A 面开头转录</strong>
                        <button
                          type="button"
                          className="btn-orange"
                          onClick={handleToggleCassette}
                        >
                          {playingVoice === 'voice-zeta-cassette.mp3' ? (
                            <>
                              <Square size={13} /> 停止试听
                            </>
                          ) : (
                            <>
                              <Play size={13} /> 试听前 15 秒
                            </>
                          )}
                        </button>
                      </div>
                      {state.heardCassette && (
                        <p className="cassette-transcript">{CASSETTE_VOICE_TRANSCRIPT}</p>
                      )}
                    </div>
                  )}

                  <div className="item-cta-row">
                    <button
                      type="button"
                      className="btn-orange"
                      onClick={() => {
                        audioRef.current?.playCue('click');
                        setActiveTab('custody');
                      }}
                    >
                      前往处置此批法拍遗物
                    </button>
                    <button
                      type="button"
                      className="btn-white"
                      onClick={() => {
                        audioRef.current?.playCue('click');
                        setActiveTab('waybill');
                      }}
                    >
                      <Truck size={14} /> 查询退货快递轨迹
                    </button>
                  </div>
                </div>
              </div>

              {/* Lower Details & Buyer Return Reviews */}
              <div className="item-lower-grid">
                <div className="detail-pane">
                  <h3>拍品参数与仓库说明</h3>
                  <table className="specs-table">
                    <tbody>
                      {selectedLot.specs.map((sp) => (
                        <tr key={sp.label}>
                          <th>{sp.label}</th>
                          <td>{sp.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="desc-paragraphs">
                    {selectedLot.description.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                <div className="reviews-pane">
                  <h3>买家评价与异常退货记录（{selectedLot.reviews.length}）</h3>
                  <div className="review-list">
                    {selectedLot.reviews.map((rev) => (
                      <article key={rev.id} className="review-card">
                        <div className="review-head">
                          <strong>{rev.buyer}</strong>
                          <span className="verdict-tag">{rev.verdict}</span>
                          <span className="review-date">{rev.date}</span>
                        </div>
                        <p className="review-content">{rev.content}</p>
                        {rev.sellerReply && (
                          <div className="seller-reply">
                            <strong>掌柜解释：</strong>
                            {rev.sellerReply}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: COURIER WAYBILL TRACKING */}
        {activeTab === 'waybill' && (
          <section className="white-card waybill-section">
            <div className="card-heading">
              <Truck size={18} />
              <h2>潮港速运 · 退货异常包裹物流追踪</h2>
            </div>

            <form className="waybill-form" onSubmit={handleWaybillSearch}>
              <input
                type="text"
                value={waybillInput}
                onChange={(e) => setWaybillInput(e.target.value)}
                placeholder="快递运单号"
                autoComplete="off"
              />
              <button type="submit" className="btn-orange">
                查询物流轨迹
              </button>
            </form>

            {waybillError && (
              <div className="error-strip">
                <AlertCircle size={15} />
                <span>{waybillError}</span>
              </div>
            )}

            {state.tracedWaybill ? (
              <div className="timeline-box">
                <div className="timeline-meta">
                  <span>运单编号：<strong>{WAYBILL_NUMBER}</strong></span>
                  <span>关联批次：CG-0412 / 1996 / 2004 / 2009</span>
                  <span className="anomaly-label">异常状态：跨年代循环退件</span>
                </div>

                <ol className="waybill-timeline">
                  {WAYBILL_TIMELINE.map((ev, idx) => (
                    <li key={idx} className={ev.anomaly ? 'is-anomaly' : ''}>
                      <div className="tl-time">{ev.timestamp}</div>
                      <div className="tl-body">
                        <div className="tl-loc">{ev.location}</div>
                        <p>{ev.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              <div className="empty-waybill">
                <Package size={24} />
                <p>请输入从拍品参数或买家退货评价中发现的快递运单号，以还原该批港口遗物的流转去向。</p>
              </div>
            )}
          </section>
        )}

        {/* TAB 3: CUSTODY & ENDINGS */}
        {activeTab === 'custody' && (
          <section className="white-card custody-section">
            <div className="card-heading">
              <Package size={18} />
              <h2>港口无主遗物整批处置（CG-0412 ~ CG-2009）</h2>
            </div>

            {!custodyReady ? (
              <div className="custody-gate">
                <p>在决定如何处置这批反复退货的港口遗物前，请先完成基础核验：</p>
                <ul>
                  <li className={state.inspectedLots.length >= 3 ? 'is-ok' : ''}>
                    1. 检视至少 3 件拍品与买家退货记录（当前 {state.inspectedLots.length} / 4）
                  </li>
                  <li className={state.tracedWaybill ? 'is-ok' : ''}>
                    2. 于「快递单号追踪」查明该批遗物的跨年代退件轨迹
                  </li>
                </ul>
              </div>
            ) : !state.ending ? (
              <div className="custody-grid">
                <article className="custody-option">
                  <h3>直接拍下收货（¥{totalPrice}.00）</h3>
                  <p>
                    将机械表、1996 客渡月票、TDK 磁带与 FM2 胶片机一键打包拍下，寄送至你的现住址。
                  </p>
                  <button
                    type="button"
                    className="btn-white"
                    onClick={() => handleChooseEnding('bought')}
                  >
                    确认打包拍下
                  </button>
                </article>

                <article className="custody-option">
                  <h3>向平台举报并强制下架</h3>
                  <p>
                    以“违禁无主遗物及异常物流”为由投诉卖家店铺，要求平台清空这四条商品链接。
                  </p>
                  <button
                    type="button"
                    className="btn-white"
                    onClick={() => handleChooseEnding('delisted')}
                  >
                    提交举报下架
                  </button>
                </article>

                <article className="custody-option is-vault">
                  <h3>海事灯塔库房原箱铅封</h3>
                  <p>
                    依退件拦截单与沈微磁带提示，输入仓储封条核销码，将四件带回声遗物永久封存退回白汐老灯塔库房。
                  </p>
                  <div className="seal-row">
                    <input
                      type="text"
                      value={sealCodeInput}
                      onChange={(e) => setSealCodeInput(e.target.value)}
                      placeholder="仓储封条核销码"
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      className="btn-orange"
                      onClick={() => handleChooseEnding('sealed-vault')}
                    >
                      原箱铅封
                    </button>
                  </div>
                  {sealError && <div className="error-text">{sealError}</div>}
                </article>
              </div>
            ) : (
              <div className="zeta-ending-box">
                <h3>
                  {state.ending === 'bought' && '结局 A · 《凌晨派件》'}
                  {state.ending === 'delisted' && '结局 B · 《重新上架》'}
                  {state.ending === 'sealed-vault' && '真结局 C · 《灯塔铅封》'}
                </h3>

                <div className="ending-narrative">
                  <HeatTypeText
                    text={
                      state.ending === 'bought'
                        ? '付款刚完成的瞬间，订单状态直接跳成了“已由潮音街 44 号揽收”。没有快递员打电话，但在今夜凌晨 03:17，你家门外地板传来湿漉漉的纸箱落地声——拆开后，那块银壳海鸥表的时针依旧死死停在三点十七分，而你房间的承重墙里开始响起退潮的水声。'
                        : state.ending === 'delisted'
                          ? '你的举报审核秒速通过，四件拍品瞬间全部下架。然而十分钟后刷新首页，同一家“潮港老仓库直拍店”上架了全新的 5 号拍品：一张刚拍摄的电脑屏幕照片，画面里正是你刚才点击举报按钮的手。'
                          : '核销码 SEAL-44-0317 验证生效。四件遗物从潮港旧货网实时下架并生成海事铅封移交单，运单 CG0590404317 的死循环终于写上了「已入白汐老灯塔封存库 · 永不外流」。那块停在 03:17 的机械表再也不会敲响任何陌生买家的房门。'
                    }
                    tone={state.ending === 'sealed-vault' ? 'blue' : 'crimson'}
                    cps={42}
                    disabled={state.reducedIntensity}
                  />
                </div>

                <div className="echo-banner">
                  <div>
                    <strong>跨世界观回响凭证（可选彩蛋）</strong>
                    <span className="echo-desc">可带回总站《白汐折镜》解锁 2014 遗物物流补完档案</span>
                  </div>
                  <div className="echo-controls">
                    <code className="echo-code">{resonanceToken}</code>
                    <button type="button" className="btn-white" onClick={handleCopyToken}>
                      {copiedToken ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedToken ? '已复制' : '复制回响码'}</span>
                    </button>
                    <a
                      className="btn-orange"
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
                  className="btn-white"
                  onClick={() => updateState((p) => ({ ...p, ending: null }))}
                >
                  重新选择处置方案
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="market-footer">
        <div className="auc-container">
          潮港旧货与法拍遗物网 (auction.chaogang.net) © 2014 潮港商贸信息有限公司 · 港口无主物资定点处置平台 · 客服 0590-4040317
        </div>
      </footer>
    </div>
  );
};
