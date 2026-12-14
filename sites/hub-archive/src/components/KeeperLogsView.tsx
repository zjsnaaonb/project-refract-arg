import React, { useState } from 'react';
import { Play, Square, X } from 'lucide-react';
import type { WorldStage } from '@refract/protocol';
import { KEEPER_LOGS } from '../data/logs.ts';
import { EVIDENCE_PHOTOS } from '../data/snapshots.ts';
import { ArchivalArtwork } from './ArchivalArtwork.tsx';

interface KeeperLogsViewProps {
  stage: WorldStage;
  playingVoice: string | null;
  onToggleVoice: (file: string) => void;
}

export const KeeperLogsView: React.FC<KeeperLogsViewProps> = ({
  stage,
  playingVoice,
  onToggleVoice,
}) => {
  const [showArtModal, setShowArtModal] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const visibleLogs = KEEPER_LOGS.filter((log) => stage >= log.minStage);
  const heroLog = visibleLogs.find((l) => l.id === 'log-04');
  const phantomLogs = visibleLogs.filter((l) => l.isPhantom);
  const regularLogs = visibleLogs.filter((l) => l.id !== 'log-04' && !l.isPhantom);
  const deskArt = EVIDENCE_PHOTOS['photo-desk-lchen'];

  return (
    <div className="apple-page-band motion-view-enter">
      <div className="section-inner">
        <div className="band-header">
          <h1 className="page-display-title">维护日志</h1>
          <button type="button" className="apple-link" onClick={() => setShowGuide((v) => !v)}>
            {showGuide ? '收起备忘' : '排查备忘'}
          </button>
        </div>

        {showGuide && (
          <div className="apple-guide-card card-pop">
            <ol>
              <li>在「快照」中核查版本对比与源码报文，寻找互相冲突的域名和编号。</li>
              <li>将 4 组域名与校验词填入「路由」即可独立达成 100% 进度，解锁「原点」三大结局。</li>
              <li>在顶部搜索栏尝试输入 <code>03:17</code> 或核心人名，可发现未索引记录。</li>
            </ol>
          </div>
        )}

        {phantomLogs.map((log) => (
          <article key={log.id} className="newsroom-phantom card-pop">
            <div className="newsroom-meta">
              <span className="phantom-pill">异常修订</span>
              <span>{log.timestamp}</span>
              <span>{log.author}</span>
            </div>
            <h2>{log.title}</h2>
            {log.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </article>
        ))}

        {heroLog && (
          <article
            className="newsroom-hero stagger-card"
            style={{ '--stagger': 0 } as React.CSSProperties}
          >
            <div className="newsroom-hero-media" onClick={() => setShowArtModal(true)}>
              <ArchivalArtwork id="photo-desk-lchen" className="newsroom-svg-cover" />
              <span className="glass-tag media-corner-tag">全屏查看</span>
            </div>

            <div className="newsroom-hero-copy">
              <div className="newsroom-meta">
                <span>{heroLog.timestamp}</span>
                <span>{heroLog.author}</span>
              </div>
              <h2>{heroLog.title}</h2>
              {heroLog.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}

              <div
                className={`voice-memo-bar ${
                  playingVoice === 'voice-log04-lchen.mp3' ? 'is-playing' : ''
                }`}
              >
                <button
                  type="button"
                  className="voice-memo-play-btn"
                  onClick={() => onToggleVoice('voice-log04-lchen.mp3')}
                >
                  {playingVoice === 'voice-log04-lchen.mp3' ? (
                    <Square size={12} fill="currentColor" />
                  ) : (
                    <Play size={13} fill="currentColor" />
                  )}
                  <span>
                    {playingVoice === 'voice-log04-lchen.mp3' ? '停止语音备忘' : '播放语音备忘'}
                  </span>
                </button>
                <span className="voice-memo-meta">03:17:04 · 00:20</span>
              </div>
            </div>
          </article>
        )}

        <div className="newsroom-grid">
          {regularLogs.map((log, idx) => (
            <article
              key={log.id}
              style={{ '--stagger': idx + 1 } as React.CSSProperties}
              className="newsroom-card stagger-card"
            >
              <div className="newsroom-meta">
                <span>{log.timestamp.split(' ')[0]}</span>
                <span>{log.author}</span>
              </div>
              <h3>{log.title}</h3>
              {log.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </article>
          ))}
        </div>
      </div>

      {showArtModal && (
        <div className="apple-lightbox-backdrop" onClick={() => setShowArtModal(false)}>
          <div className="apple-lightbox-dialog card-pop" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={() => setShowArtModal(false)}
              aria-label="关闭大图"
            >
              <X size={18} />
            </button>
            <div className="lightbox-svg-stage">
              <ArchivalArtwork id="photo-desk-lchen" />
            </div>
            <div className="lightbox-caption">
              <strong>{deskArt.title}</strong>
              <span>{deskArt.caption}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
