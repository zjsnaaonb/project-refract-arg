import React from 'react';
import ledgerImg from '../../assets/artworks/hub-ledger-1996.webp';

/**
 * 1996 · 沉水村六房与朱砂双划第七房（2D 平滑插画 + 卷宗索引印记）
 */
export const LedgerArtwork: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      className={`archival-svg ${className}`}
      role="img"
      aria-label="1996 沉水村宗谱与朱砂第七房插画"
    >
      <rect width="1200" height="640" fill="#f6f2e8" />
      <image
        href={ledgerImg}
        x="0"
        y="0"
        width="1200"
        height="640"
        preserveAspectRatio="xMidYMid slice"
      />
      {/* Subtle archival dossier reference & carved red square seal */}
      <g transform="translate(1078, 526) rotate(-5)" opacity="0.86">
        <rect
          x="-28"
          y="-28"
          width="56"
          height="56"
          rx="4"
          fill="#fff5f5"
          fillOpacity="0.72"
          stroke="#b91c1c"
          strokeWidth="2.4"
        />
        <rect
          x="-22"
          y="-22"
          width="44"
          height="44"
          rx="1.5"
          fill="none"
          stroke="#b91c1c"
          strokeWidth="0.85"
        />
        <g
          fill="#b91c1c"
          fontSize="13.5"
          fontWeight="700"
          fontFamily="Noto Serif SC, Songti SC, serif"
          textAnchor="middle"
        >
          <text x="-10.5" y="-4">白</text>
          <text x="10.5" y="-4">汐</text>
          <text x="-10.5" y="15">七</text>
          <text x="10.5" y="15">房</text>
        </g>
      </g>
      <g>
        <rect
          x="998"
          y="584"
          width="156"
          height="22"
          rx="4"
          fill="#fbf8f0"
          fillOpacity="0.82"
          stroke="#b91c1c"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <text
          x="1076"
          y="599"
          textAnchor="middle"
          fill="#991b1b"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="Geist Mono, Consolas, monospace"
          letterSpacing="0.8"
        >
          BX-1996-07 · 03:17
        </text>
      </g>
    </svg>
  );
};
