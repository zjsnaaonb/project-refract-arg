import React, { useState } from 'react';
import { ExternalLink, ArrowRight, Lock } from 'lucide-react';
import { BRANCHES, HUB_SALVAGE_BRANCH_IDS, type SubBranchId } from '@refract/canon';
import { HeatTypeText } from '@refract/motion';
import { RippleButton } from './RippleButton.tsx';

interface RouteSalvageViewProps {
  salvagedBranches: SubBranchId[];
  reducedIntensity: boolean;
  onSalvageBranch: (branchId: SubBranchId) => void;
  onJumpToSnapshot: (snapshotId: string) => void;
}

const PROD_BRANCH_URLS: Record<string, string | undefined> = {
  VITE_URL_HUB: import.meta.env.VITE_URL_HUB as string | undefined,
  VITE_URL_ALPHA: import.meta.env.VITE_URL_ALPHA as string | undefined,
  VITE_URL_BETA: import.meta.env.VITE_URL_BETA as string | undefined,
  VITE_URL_GAMMA: import.meta.env.VITE_URL_GAMMA as string | undefined,
  VITE_URL_DELTA: import.meta.env.VITE_URL_DELTA as string | undefined,
  VITE_URL_EPSILON: import.meta.env.VITE_URL_EPSILON as string | undefined,
  VITE_URL_ZETA: import.meta.env.VITE_URL_ZETA as string | undefined,
};

function getBranchLaunchUrl(branchId: SubBranchId): string {
  const meta = BRANCHES[branchId]!;
  return (
    PROD_BRANCH_URLS[meta.prodEnvKey] ||
    (import.meta.env as Record<string, string | undefined>)[meta.prodEnvKey] ||
    meta.devUrl
  );
}

export const RouteSalvageView: React.FC<RouteSalvageViewProps> = ({
  salvagedBranches,
  reducedIntensity,
  onSalvageBranch,
  onJumpToSnapshot,
}) => {
  const [domainInput, setDomainInput] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [justUnlocked, setJustUnlocked] = useState<SubBranchId | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error' | 'info';
    text: string;
    key: number;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const domain = domainInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');
    const key = keyInput.trim().toLowerCase();

    if (!domain || !key) {
      setStatusMessage({ kind: 'error', text: '请填入域名与对应的校验词。', key: Date.now() });
      return;
    }

    const matchedBranchId = HUB_SALVAGE_BRANCH_IDS.find((id) => {
      const rule = BRANCHES[id]?.salvage;
      if (!rule) return false;
      const domainOk = rule.acceptedDomains.some((d) => d.toLowerCase() === domain);
      const keyOk = rule.acceptedKeys.some((k) => k.toLowerCase() === key);
      return domainOk && keyOk;
    });

    if (!matchedBranchId) {
      const domainOnly = HUB_SALVAGE_BRANCH_IDS.find((id) =>
        BRANCHES[id]?.salvage?.acceptedDomains.some((d) => d.toLowerCase() === domain),
      );
      setStatusMessage({
        kind: 'error',
        text: domainOnly ? '域名已响应，但校验词不匹配。' : `未能解析域名「${domain}」。`,
        key: Date.now(),
      });
      return;
    }

    const branch = BRANCHES[matchedBranchId]!;
    if (salvagedBranches.includes(matchedBranchId)) {
      setStatusMessage({ kind: 'info', text: `${branch.title} 已解析。`, key: Date.now() });
      return;
    }

    onSalvageBranch(matchedBranchId);
    setJustUnlocked(matchedBranchId);
    setDomainInput('');
    setKeyInput('');
    setStatusMessage({
      kind: 'success',
      text: `解析成功（+25%）：已归档 ${branch.title}，解锁残片 ${branch.salvage?.unlocksSnapshotId}。`,
      key: Date.now(),
    });
  };

  return (
    <div className="apple-page-band motion-view-enter">
      <div className="section-inner narrow-apple">
        <div className="band-header">
          <h1 className="page-display-title">路由解析</h1>
          <span className="band-counter">
            路由完整度 {salvagedBranches.length * 25}%
          </span>
        </div>

        <form className="apple-lookup-bar" onSubmit={handleSubmit}>
          <input
            type="text"
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="域名或 IP"
            autoComplete="off"
          />
          <input
            type="text"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="校验词"
            autoComplete="off"
          />
          <RippleButton type="submit" className="btn-apple-blue">
            解析路由
          </RippleButton>
        </form>

        {statusMessage && (
          <div className={`alert-line alert-${statusMessage.kind} card-pop`}>
            <HeatTypeText
              key={statusMessage.key}
              text={statusMessage.text}
              tone={statusMessage.kind === 'error' ? 'crimson' : 'blue'}
              cps={46}
              disabled={reducedIntensity}
            />
          </div>
        )}

        <div className="apple-route-grid">
          {HUB_SALVAGE_BRANCH_IDS.map((id, idx) => {
            const branch = BRANCHES[id]!;
            const isUnlocked = salvagedBranches.includes(id);
            const launchUrl = getBranchLaunchUrl(id);

            return (
              <article
                key={id}
                style={{ '--stagger': idx } as React.CSSProperties}
                className={`apple-route-card theme-${id} stagger-card ${
                  isUnlocked ? '' : 'is-locked'
                } ${justUnlocked === id ? 'is-fresh-unlock' : ''}`}
              >
                <div className="route-card-top">
                  <span className="era-capsule">{branch.eraLabel}</span>
                  {!isUnlocked && <Lock size={15} className="muted-icon" />}
                </div>

                {isUnlocked ? (
                  <>
                    <h3>{branch.title}</h3>
                    <div className="route-domain">{branch.salvage?.domain}</div>
                    <p className="route-summary">{branch.gameplaySummary}</p>

                    <ul className="clue-bullets">
                      {branch.worldviewConnections.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>

                    <div className="route-actions">
                      {branch.salvage && (
                        <button
                          type="button"
                          className="apple-link"
                          onClick={() => onJumpToSnapshot(branch.salvage!.unlocksSnapshotId)}
                        >
                          查阅 {branch.salvage.unlocksSnapshotId} <ArrowRight size={14} />
                        </button>
                      )}

                      {branch.status === 'live' ? (
                        <a
                          className="btn-apple-outline"
                          href={launchUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          访问镜像 <ExternalLink size={13} />
                        </a>
                      ) : (
                        <span className="route-pending">信号同步中</span>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="route-locked-copy">从快照版本对比与 HTTP 源码中提取对应线索</div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
