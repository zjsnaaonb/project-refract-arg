import React from 'react';
import corridorImg from '../../assets/artworks/hub-corridor-2019.webp';

/**
 * 2019 · 第七观测站 40.4317 MHz 深潜声学场（2D 平滑哑光扁平插画 + 精密方位刻度叠层）
 */
export const CorridorArtwork: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      className={`archival-svg ${className}`}
      role="img"
      aria-label="2019 第七观测站 B3-0412 40.4317 MHz 声学场插画"
    >
      <rect width="1200" height="640" fill="#f5f8fc" />
      <image
        href={corridorImg}
        x="0"
        y="0"
        width="1200"
        height="640"
        preserveAspectRatio="xMidYMid slice"
      />
      {/* Crisp preserved telemetry & ARG coordinate overlay */}
      <g
        fill="#475569"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="Geist Mono, Consolas, monospace"
        letterSpacing="1.2"
      >
        <rect
          x="484"
          y="34"
          width="232"
          height="24"
          rx="12"
          fill="#ffffff"
          fillOpacity="0.82"
          stroke="#cbd5e1"
          strokeWidth="1"
        />
        <text x="600" y="50" textAnchor="middle" fill="#334155">
          B3-0412 · 40.4317 MHz
        </text>
        <text x="336" y="324" textAnchor="end" opacity="0.82">
          270°
        </text>
        <text x="864" y="324" textAnchor="start" opacity="0.82">
          090°
        </text>
      </g>
    </svg>
  );
};
