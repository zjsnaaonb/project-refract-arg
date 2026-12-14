import React, { useState } from 'react';
import { WORLD_ORIGIN, type EndingId } from '@refract/canon';
import { useAnimatedNumber } from '@refract/motion';
import { RippleButton } from './RippleButton.tsx';

interface OriginCoreViewProps {
  syncPercent: number;
  salvagedCount: number;
  unlockedEnding: EndingId | null;
  onTriggerEnding: (ending: EndingId) => void;
  onOpenOriginSnapshot: () => void;
}

const ENDING_COPY: Record<
  EndingId,
  {
    title: string;
    tone: 'danger' | 'neutral' | 'true';
    paragraphs: string[];
  }
> = {
  convergence: {
    title: '满潮接入：欢迎回到白汐市',
    tone: 'danger',
    paragraphs: [
      '主路由表补全完成。所有平行世界线的残缺端口已全部重定向至当前浏览器终端。',
      '系统自动登记新户籍：潮音街 44 号 · 第 00413 号居民。窗外声响逐渐与退潮同步。',
      '“谢谢你把门修好。”——218.74.44.00',
    ],
  },
  severed: {
    title: '断链沉寂：白汐归于离线',
    tone: 'neutral',
    paragraphs: [
      '全域断链指令已广播至所有漂移网段，平行白汐依次离线归零。',
      '裂缝已闭合，但留在折射面里的林砚、陆沉与沈微，也随之永远沉入无法访问的死链。',
      '“至少你安全了。晚安，白汐。”——沈微',
    ],
  },
  lighthouse: {
    title: '镜像灯塔（LIGHTHOUSE-0317）',
    tone: 'true',
    paragraphs: [
      '保全口令校验通过。沈微预埋的单向逃生阀在断链前 3 秒成功触发。',
      '通往主现实的危险路由已被切断，同时所有见证者的真实记忆碎片被安全转储至只读灯塔档案。',
      '七秒后，监测端捕捉到更多来自未知独立分支的微弱信号——白汐的折光，仍在别处延续。',
    ],
  },
};

export const OriginCoreView: React.FC<OriginCoreViewProps> = ({
  syncPercent,
  salvagedCount,
  unlockedEnding,
  onTriggerEnding,
  onOpenOriginSnapshot,
}) => {
  const [hiddenCmd, setHiddenCmd] = useState('');
  const [cmdError, setCmdError] = useState<string | null>(null);
  const animatedSync = useAnimatedNumber(syncPercent, 720);

  if (syncPercent < 100) {
    return (
      <div className="apple-page-band motion-view-enter">
        <div className="section-inner">
          <div className="apple-vault-card">
            <div
              className="sync-ring-dial"
              style={{
                background: `conic-gradient(${
                  syncPercent >= 50 ? '#d70015' : '#0071e3'
                } ${syncPercent * 3.6}deg, #e8e8ed 0deg)`,
              }}
            >
              <div className="sync-ring-core">
                <strong>{animatedSync}%</strong>
              </div>
            </div>

            <h1>原点档案未解密</h1>

            <div className="vault-single-metric">
              <span>在「路由」中解析全部 4 组总站核心档案即可独立解锁</span>
              <strong>{salvagedCount} / 4</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleHiddenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hiddenCmd.trim().toUpperCase() === WORLD_ORIGIN.secretEndingCommand) {
      setCmdError(null);
      onTriggerEnding('lighthouse');
    } else {
      setCmdError('口令无效。');
    }
  };

  return (
    <div className="apple-page-band motion-view-enter">
      <div className="section-inner narrow-apple">
        <div className="band-header">
          <h1 className="page-display-title">原点核心</h1>
          <button type="button" className="apple-link" onClick={onOpenOriginSnapshot}>
            阅读 SNAP-000
          </button>
        </div>

        {unlockedEnding && (
          <article
            key={unlockedEnding}
            className={`apple-ending-card ending-${ENDING_COPY[unlockedEnding].tone} card-pop`}
          >
            <h2>{ENDING_COPY[unlockedEnding].title}</h2>
            {ENDING_COPY[unlockedEnding].paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </article>
        )}

        <div className="apple-choice-grid">
          <div
            className="apple-choice-card stagger-card"
            style={{ '--stagger': 0 } as React.CSSProperties}
          >
            <h3>补全主路由表</h3>
            <p>将漂移网段彻底接入本机，令白汐市与当前现实完全对齐。</p>
            <RippleButton
              type="button"
              className="btn-apple-red"
              onClick={() => onTriggerEnding('convergence')}
            >
              执行满潮接入
            </RippleButton>
          </div>

          <div
            className="apple-choice-card stagger-card"
            style={{ '--stagger': 1 } as React.CSSProperties}
          >
            <h3>执行全域断链</h3>
            <p>销毁归档索引并永久切断协议漂移，放弃夹缝中的所有残存信号。</p>
            <RippleButton
              type="button"
              className="btn-apple-dark"
              onClick={() => onTriggerEnding('severed')}
            >
              执行断链沉寂
            </RippleButton>
          </div>
        </div>

        <form className="apple-lookup-bar apple-lookup-single" onSubmit={handleHiddenSubmit}>
          <input
            type="text"
            value={hiddenCmd}
            onChange={(e) => setHiddenCmd(e.target.value)}
            placeholder="输入指令"
            autoComplete="off"
          />
          <RippleButton type="submit" className="btn-apple-blue">
            提交
          </RippleButton>
        </form>
        {cmdError && <div className="alert-line alert-error card-pop">{cmdError}</div>}
      </div>
    </div>
  );
};
