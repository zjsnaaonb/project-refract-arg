import React, { useState } from 'react';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import {
  CANON_ENTITIES,
  HUB_SALVAGE_BRANCH_IDS,
  RESONANCE_SLOT_LIST,
  UNIVERSE_SUB_BRANCHES,
  type BranchDefinition,
  type ResonanceSlotId,
  type SubBranchId,
} from '@refract/canon';
import { verifyResonanceToken } from '@refract/protocol';
import { HeatTypeText } from '@refract/motion';
import { RippleButton } from './RippleButton.tsx';

interface ResonanceConsoleViewProps {
  salvagedBranches: SubBranchId[];
  verifiedSlots: ResonanceSlotId[];
  reducedIntensity: boolean;
  onVerifySlot: (slotId: ResonanceSlotId, token: string) => void;
}

const BRANCH_COL_HEADERS: Record<SubBranchId, string> = {
  alpha: '分支 α · 2004',
  beta: '分支 β · 2019',
  gamma: '分支 γ · 1996',
  delta: '分支 δ · 2009',
};

const PROD_BRANCH_URLS: Record<string, string | undefined> = {
  VITE_URL_HUB: import.meta.env.VITE_URL_HUB as string | undefined,
  VITE_URL_ALPHA: import.meta.env.VITE_URL_ALPHA as string | undefined,
  VITE_URL_BETA: import.meta.env.VITE_URL_BETA as string | undefined,
  VITE_URL_GAMMA: import.meta.env.VITE_URL_GAMMA as string | undefined,
  VITE_URL_DELTA: import.meta.env.VITE_URL_DELTA as string | undefined,
  VITE_URL_EPSILON: import.meta.env.VITE_URL_EPSILON as string | undefined,
  VITE_URL_ZETA: import.meta.env.VITE_URL_ZETA as string | undefined,
};

function getSubUrl(branch: BranchDefinition): string {
  return (
    PROD_BRANCH_URLS[branch.prodEnvKey] ||
    (import.meta.env as Record<string, string | undefined>)[branch.prodEnvKey] ||
    branch.devUrl
  );
}

function getStatusLabel(status: BranchDefinition['status']): string {
  if (status === 'live') return '可独立游玩';
  if (status === 'in-development') return '独立分支筹备中';
  return '后续扩展规划';
}

export const ResonanceConsoleView: React.FC<ResonanceConsoleViewProps> = ({
  salvagedBranches,
  verifiedSlots,
  reducedIntensity,
  onVerifySlot,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [freshSlot, setFreshSlot] = useState<ResonanceSlotId | null>(null);
  const [resultMsg, setResultMsg] = useState<{
    kind: 'success' | 'error' | 'info';
    text: string;
    key: number;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = verifyResonanceToken(tokenInput);
    if (!res.valid || !res.slot || !res.token) {
      setResultMsg({ kind: 'error', text: res.reason ?? '回响编码无效。', key: Date.now() });
      return;
    }

    if (verifiedSlots.includes(res.slot.slotId)) {
      setResultMsg({ kind: 'info', text: '该世界观回响彩蛋已收录。', key: Date.now() });
      return;
    }

    onVerifySlot(res.slot.slotId, res.token);
    setFreshSlot(res.slot.slotId);
    setTokenInput('');
    setResultMsg({
      kind: 'success',
      text: `已收录隐藏回响：${res.slot.title}`,
      key: Date.now(),
    });
  };

  return (
    <div className="apple-page-band motion-view-enter">
      <div className="section-inner">
        {/* Section A: Open 1 + N Independent Sub-ARG Universe Catalog */}
        <div className="band-header">
          <h1 className="page-display-title">平行宇宙目录</h1>
          <span className="band-counter">已收录 {UNIVERSE_SUB_BRANCHES.length} 条独立分支 · 持续扩展</span>
        </div>

        <div className="universe-branch-grid">
          {UNIVERSE_SUB_BRANCHES.map((branch, idx) => (
            <article
              key={branch.id}
              style={{ '--stagger': idx } as React.CSSProperties}
              className={`universe-card theme-${branch.id} stagger-card`}
            >
              <div className="route-card-top">
                <span className="era-capsule">{branch.eraLabel}</span>
                <span className={`branch-state-tag state-${branch.status}`}>
                  {getStatusLabel(branch.status)}
                </span>
              </div>

              <h3>{branch.title}</h3>
              <p className="route-summary">{branch.gameplaySummary}</p>

              <ul className="clue-bullets">
                {branch.worldviewConnections.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <div className="route-actions">
                <span className="route-domain">{branch.subtitle}</span>
                {branch.status === 'live' ? (
                  <a
                    className="btn-apple-outline"
                    href={getSubUrl(branch)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    独立进入 <ExternalLink size={13} />
                  </a>
                ) : (
                  <span className="route-pending">独立成篇 · 玩法各异</span>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Section B: Cross-World Character Alignment Table */}
        <section className="apple-compare-section">
          <h2>跨世界观人物档案</h2>
          <div className="apple-compare-wrap">
            <table className="apple-compare-table">
              <thead>
                <tr>
                  <th>人物</th>
                  {HUB_SALVAGE_BRANCH_IDS.map((bid) => (
                    <th key={bid}>{BRANCH_COL_HEADERS[bid]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CANON_ENTITIES.map((entity, idx) => (
                  <tr
                    key={entity.id}
                    style={{ '--stagger': idx } as React.CSSProperties}
                    className="table-row-arrive"
                  >
                    <td className="entity-col">
                      <strong>{entity.name}</strong>
                      <div className="entity-trait">{entity.sharedTraits[0]}</div>
                    </td>
                    {HUB_SALVAGE_BRANCH_IDS.map((bid) => {
                      const variant = entity.variants.find((v) => v.branchId === bid);
                      const unlocked = salvagedBranches.includes(bid);
                      if (!variant) {
                        return (
                          <td key={bid} className="cell-empty">
                            —
                          </td>
                        );
                      }
                      if (!unlocked) {
                        return (
                          <td key={bid} className="cell-locked">
                            待解析
                          </td>
                        );
                      }
                      return (
                        <td key={bid}>
                          <div className="cell-role">{variant.alias}</div>
                          <div className="cell-status">{variant.lastKnownStatus}</div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section C: Optional Cross-Branch Lore Echoes (Purely Optional Easter Eggs) */}
        <section className="echo-bonus-section">
          <div className="band-header">
            <h2>世界观彩蛋回响（可选）</h2>
            <span className="band-counter">不影响总站通关</span>
          </div>

          <form className="apple-lookup-bar apple-lookup-single" onSubmit={handleSubmit}>
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="回响编码"
              autoComplete="off"
            />
            <RippleButton type="submit" className="btn-apple-blue">
              收录回响
            </RippleButton>
          </form>

          {resultMsg && (
            <div className={`alert-line alert-${resultMsg.kind} card-pop`}>
              <HeatTypeText
                key={resultMsg.key}
                text={resultMsg.text}
                tone={resultMsg.kind === 'error' ? 'crimson' : 'blue'}
                cps={46}
                disabled={reducedIntensity}
              />
            </div>
          )}

          <div className="apple-slot-grid">
            {RESONANCE_SLOT_LIST.map((slot, idx) => {
              const isVerified = verifiedSlots.includes(slot.slotId);
              return (
                <div
                  key={slot.slotId}
                  style={{ '--stagger': idx } as React.CSSProperties}
                  className={`apple-slot-card stagger-card ${isVerified ? 'is-ok' : ''} ${
                    freshSlot === slot.slotId ? 'is-fresh-unlock' : ''
                  }`}
                >
                  <div className="slot-pill-head">
                    <strong>{slot.shortCode}</strong>
                    {isVerified ? <CheckCircle2 size={17} className="tick-pop" /> : <span>彩蛋</span>}
                  </div>
                  <div className="slot-pill-name">{slot.title.replace(/^分支 . 回响 · /, '')}</div>
                  {isVerified && <p className="echo-lore-text">{slot.bonusLore}</p>}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
