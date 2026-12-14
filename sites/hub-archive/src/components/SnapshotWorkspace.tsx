import React, { useMemo, useRef, useState } from 'react';
import { Search, Plus, ArrowUpRight, X } from 'lucide-react';
import type { WorldStage } from '@refract/protocol';
import { HeatTypeText, useSpringIndicator } from '@refract/motion';
import {
  ARCHIVE_SNAPSHOTS,
  EVIDENCE_PHOTOS,
  type ArchiveSnapshot,
  type EvidencePhoto,
} from '../data/snapshots.ts';
import { ArchivalArtwork, type ArtworkId } from './ArchivalArtwork.tsx';
import { RefractLogo } from './RefractLogo.tsx';
import { RippleButton } from './RippleButton.tsx';

type ReaderTab = 'view' | 'diff' | 'raw';

interface SnapshotWorkspaceProps {
  discoveredSnapshots: string[];
  salvagedBranches: string[];
  syncPercent: number;
  stage: WorldStage;
  reducedIntensity: boolean;
  selectedSnapshotId: string;
  onSelectSnapshot: (id: string) => void;
  onUnlockSnapshotBySearch: (snapshot: ArchiveSnapshot, query: string) => void;
  onNavigateLogs: () => void;
}

const BENTO_EXHIBITS: Array<{
  id: string;
  photoId: ArtworkId;
  snapshotId: string;
  era: string;
  title: string;
  featured: boolean;
  lightCard?: boolean;
  target: 'snapshot' | 'logs';
}> = [
  {
    id: 'bento-alpha',
    photoId: 'photo-breakwater-2004',
    snapshotId: 'SNAP-001',
    era: '2004 · 七号堤防',
    title: '海雾中的静止灯塔',
    featured: true,
    target: 'snapshot',
  },
  {
    id: 'bento-beta',
    photoId: 'photo-corridor-2019',
    snapshotId: 'SNAP-003',
    era: '2019 · B3-0412',
    title: '声学走廊与 40.4317 MHz',
    featured: false,
    lightCard: true,
    target: 'snapshot',
  },
  {
    id: 'bento-gamma',
    photoId: 'photo-ledger-1996',
    snapshotId: 'SNAP-004',
    era: '1996 · 沉水七房',
    title: '被朱砂划去的世系',
    featured: false,
    lightCard: true,
    target: 'snapshot',
  },
  {
    id: 'bento-hub',
    photoId: 'photo-desk-lchen',
    snapshotId: 'LOG-04',
    era: '2026 · 03:17',
    title: '折光棱镜与停驻表盘',
    featured: false,
    target: 'logs',
  },
];

const QUICK_ANCHORS = ['03:17', '0412', '七号堤防', 'SW-1114', 'BX-1996-07'];

export const SnapshotWorkspace: React.FC<SnapshotWorkspaceProps> = ({
  discoveredSnapshots,
  salvagedBranches,
  syncPercent,
  stage,
  reducedIntensity,
  selectedSnapshotId,
  onSelectSnapshot,
  onUnlockSnapshotBySearch,
  onNavigateLogs,
}) => {
  const [query, setQuery] = useState('');
  const [searchNotice, setSearchNotice] = useState<{ text: string; key: number } | null>(null);
  const [activeTab, setActiveTab] = useState<ReaderTab>('view');
  const [lightboxArt, setLightboxArt] = useState<EvidencePhoto | null>(null);

  const segmentRef = useRef<HTMLDivElement>(null);
  const readerStageRef = useRef<HTMLElement>(null);

  const accessibleSnapshots = useMemo(() => {
    return ARCHIVE_SNAPSHOTS.filter((snap) => {
      if (snap.initiallyIndexed) return true;
      if (snap.requiresFullSync && syncPercent >= 100) return true;
      if (snap.unlockedByBranch && salvagedBranches.includes(snap.unlockedByBranch)) return true;
      if (discoveredSnapshots.includes(snap.id)) return true;
      return false;
    });
  }, [discoveredSnapshots, salvagedBranches, syncPercent]);

  const filteredSnapshots = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return accessibleSnapshots;
    return accessibleSnapshots.filter((snap) => {
      const haystack = [
        snap.id,
        snap.title,
        snap.url,
        snap.sourceIp,
        ...snap.tags,
        ...snap.bodyParagraphs,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [accessibleSnapshots, query]);

  const currentSnapshot =
    accessibleSnapshots.find((s) => s.id === selectedSnapshotId) ?? accessibleSnapshots[0]!;

  const currentArt = currentSnapshot.evidencePhotoId
    ? EVIDENCE_PHOTOS[currentSnapshot.evidencePhotoId]
    : undefined;

  const tabIndicator = useSpringIndicator(
    segmentRef,
    `${activeTab}-${currentSnapshot.id}`,
    '.is-active',
    { zeta: 0.72, omega: 28 },
  );

  const runSearch = (rawTerm: string) => {
    const cleaned = rawTerm.trim().toLowerCase();
    if (!cleaned) {
      setSearchNotice(null);
      return;
    }

    const hiddenMatch = ARCHIVE_SNAPSHOTS.find(
      (snap) =>
        !snap.initiallyIndexed &&
        !snap.unlockedByBranch &&
        !snap.requiresFullSync &&
        !discoveredSnapshots.includes(snap.id) &&
        snap.unlockSearchTerms?.some(
          (term) => cleaned.includes(term.toLowerCase()) || term.toLowerCase() === cleaned,
        ),
    );

    if (hiddenMatch) {
      onUnlockSnapshotBySearch(hiddenMatch, rawTerm.trim());
      onSelectSnapshot(hiddenMatch.id);
      setActiveTab('view');
      setSearchNotice({ text: `已检出未索引档案：${hiddenMatch.id}`, key: Date.now() });
      readerStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const firstVisible = accessibleSnapshots.find((snap) =>
      [snap.id, snap.title, snap.url, snap.sourceIp, ...snap.tags, ...snap.bodyParagraphs]
        .join(' ')
        .toLowerCase()
        .includes(cleaned),
    );

    if (firstVisible) {
      onSelectSnapshot(firstVisible.id);
      setSearchNotice(null);
      readerStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setSearchNotice({ text: `未匹配到「${rawTerm.trim()}」`, key: Date.now() });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const handleChooseSnapshot = (snap: ArchiveSnapshot, tab?: ReaderTab) => {
    onSelectSnapshot(snap.id);
    if (tab) {
      setActiveTab(tab);
    } else if (activeTab === 'diff' && !snap.diff) {
      setActiveTab('view');
    }
  };

  const handleOpenBento = (exhibit: (typeof BENTO_EXHIBITS)[number]) => {
    if (exhibit.target === 'logs') {
      onNavigateLogs();
      return;
    }
    const targetSnap = accessibleSnapshots.find((s) => s.id === exhibit.snapshotId);
    if (targetSnap) {
      handleChooseSnapshot(targetSnap, 'view');
      readerStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="apple-flow motion-view-enter">
      {/* Section 1: Apple Hero Stage + Sculptural Brand Crest + Spotlight Search */}
      <section className="hero-band">
        <div className="section-inner hero-inner">
          <div className="hero-emblem-wrap">
            <RefractLogo variant="hero" />
          </div>
          <h1 className="hero-headline word-arrive">白汐折镜</h1>
          <p className="hero-lead para-arrive" style={{ '--stagger': 1 } as React.CSSProperties}>
            同一座城市折裂出的多条平行时间线，全部停在 11 月 14 日 03:17。
          </p>

          <form className="spotlight-form" onSubmit={handleSearchSubmit}>
            <div className="spotlight-pill">
              <Search size={18} className="spotlight-icon" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="检索档案"
              />
              <RippleButton type="submit" className="btn-apple-blue">
                检索
              </RippleButton>
            </div>

            <div className="quick-anchor-row">
              {QUICK_ANCHORS.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="anchor-pill"
                  onClick={() => {
                    setQuery(term);
                    runSearch(term);
                  }}
                >
                  {term}
                </button>
              ))}
            </div>

            {searchNotice && (
              <div className="spotlight-notice">
                <HeatTypeText
                  key={searchNotice.key}
                  text={searchNotice.text}
                  tone="blue"
                  cps={44}
                  disabled={reducedIntensity}
                />
              </div>
            )}
          </form>
        </div>
      </section>

      {/* Section 2: Apple Bento Vector Art Gallery */}
      <section className="bento-band">
        <div className="section-inner">
          <div className="band-header">
            <h2>重点归档坐标</h2>
            <button
              type="button"
              className="apple-link"
              onClick={() =>
                readerStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              前往快照档案库 <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="bento-showcase">
            {BENTO_EXHIBITS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                style={{ '--stagger': idx } as React.CSSProperties}
                className={`bento-tile stagger-card ${item.featured ? 'bento-featured' : ''} ${
                  item.lightCard ? 'bento-light' : ''
                }`}
                onClick={() => handleOpenBento(item)}
              >
                <ArchivalArtwork id={item.photoId} className="bento-img" />
                <div className={item.lightCard ? 'bento-scrim-light' : 'bento-scrim'} />

                <div className="bento-top-bar">
                  <span className="glass-tag">{item.era}</span>
                </div>

                <div className="bento-bottom-bar">
                  <h3>{item.title}</h3>
                  <span className="apple-plus-btn" aria-hidden="true">
                    <Plus size={18} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Sculpted Snapshot Archive Reader */}
      <section ref={readerStageRef} className="reader-band">
        <div className="section-inner">
          <div className="band-header">
            <h2>快照档案库</h2>
            <span className="band-counter">{filteredSnapshots.length} 份已收录</span>
          </div>

          <div className="snapshot-pill-strip" role="listbox" aria-label="归档快照列表">
            {filteredSnapshots.map((snap) => {
              const isSelected = snap.id === currentSnapshot.id;
              return (
                <button
                  key={snap.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`snap-tile-pill ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handleChooseSnapshot(snap)}
                >
                  <span className="snap-pill-top">
                    <span className="mono-id">{snap.id}</span>
                    {snap.diff && <span className="conflict-dot" title="存在冲突版本" />}
                  </span>
                  <span className="snap-pill-title">{snap.title}</span>
                </button>
              );
            })}
          </div>

          <article className="studio-sheet">
            <header className="studio-sheet-head">
              <div className="studio-url-group">
                <a
                  href="#source"
                  className="studio-url"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab('raw');
                  }}
                >
                  {currentSnapshot.url}
                </a>
                <span className="studio-stamp">
                  {currentSnapshot.capturedAt} · {currentSnapshot.sourceIp}
                </span>
              </div>

              <div ref={segmentRef} className="apple-segmented" role="tablist">
                {tabIndicator.visible && (
                  <span
                    className="apple-seg-thumb"
                    aria-hidden="true"
                    style={{
                      transform: `translate3d(${tabIndicator.x.toFixed(1)}px, 0, 0)`,
                      width: `${tabIndicator.w.toFixed(1)}px`,
                    }}
                  />
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'view'}
                  className={activeTab === 'view' ? 'is-active' : ''}
                  onClick={() => setActiveTab('view')}
                >
                  正文
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'diff'}
                  className={activeTab === 'diff' ? 'is-active' : ''}
                  disabled={!currentSnapshot.diff}
                  onClick={() => setActiveTab('diff')}
                >
                  版本对比
                  {currentSnapshot.diff && <span className="tab-dot" />}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'raw'}
                  className={activeTab === 'raw' ? 'is-active' : ''}
                  onClick={() => setActiveTab('raw')}
                >
                  源码报文
                </button>
              </div>
            </header>

            <div key={`${currentSnapshot.id}-${activeTab}`} className="studio-sheet-body">
              {activeTab === 'view' && (
                <div className="editorial-body">
                  <h3 className="word-arrive">{currentSnapshot.title}</h3>

                  {currentSnapshot.bodyParagraphs.map((para, idx) => {
                    const shouldMutate =
                      stage >= 2 &&
                      currentSnapshot.stage2Mutation &&
                      currentSnapshot.stage2Mutation.replaceIndex === idx;
                    const displayText = shouldMutate
                      ? currentSnapshot.stage2Mutation!.mutatedText
                      : para;
                    return (
                      <p
                        key={idx}
                        style={{ '--stagger': idx + 1 } as React.CSSProperties}
                        className={`para-arrive ${shouldMutate ? 'mutated-copy' : ''}`}
                      >
                        {displayText}
                      </p>
                    );
                  })}

                  {currentArt && (
                    <figure className="article-photo-card photo-arrive">
                      <div
                        className="article-photo-frame svg-article-box"
                        onClick={() => setLightboxArt(currentArt)}
                      >
                        <ArchivalArtwork id={currentArt.id} className="article-svg-art" />
                      </div>
                      <figcaption>
                        <span>{currentArt.caption}</span>
                        <button
                          type="button"
                          className="apple-link"
                          onClick={() => setLightboxArt(currentArt)}
                        >
                          全屏查看
                        </button>
                      </figcaption>
                    </figure>
                  )}
                </div>
              )}

              {activeTab === 'diff' && currentSnapshot.diff && (
                <div className="diff-sheet motion-arrive">
                  <div className="diff-header">
                    <span className="diff-old">{currentSnapshot.diff.versionALabel}</span>
                    <span className="diff-new">{currentSnapshot.diff.versionBLabel}</span>
                  </div>
                  <div className="diff-body">
                    {currentSnapshot.diff.lines.map((line, i) => (
                      <div
                        key={i}
                        style={{ '--stagger': i } as React.CSSProperties}
                        className={`diff-row diff-${line.type} diff-sweep`}
                      >
                        <span className="diff-num">{i + 1}</span>
                        <span>{line.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'raw' && (
                <div className="raw-sheet">
                  <pre
                    className="code-block mask-arrive"
                    style={{ '--stagger': 0 } as React.CSSProperties}
                  >
                    {currentSnapshot.rawHeaders.join('\n')}
                  </pre>
                  <pre
                    className="code-block mask-arrive"
                    style={{ '--stagger': 1 } as React.CSSProperties}
                  >
                    {currentSnapshot.rawHtmlSnippet}
                  </pre>
                </div>
              )}
            </div>
          </article>
        </div>
      </section>

      {lightboxArt && (
        <div className="apple-lightbox-backdrop" onClick={() => setLightboxArt(null)}>
          <div className="apple-lightbox-dialog card-pop" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={() => setLightboxArt(null)}
              aria-label="关闭大图"
            >
              <X size={18} />
            </button>
            <div className="lightbox-svg-stage">
              <ArchivalArtwork id={lightboxArt.id} />
            </div>
            <div className="lightbox-caption">
              <strong>{lightboxArt.title}</strong>
              <span>{lightboxArt.caption}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
