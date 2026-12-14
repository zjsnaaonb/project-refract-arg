import React, { useId, useMemo } from 'react';

interface Props {
  crackedCount: number;
  className?: string;
}

/**
 * 404 幽灵回环路由拓扑示意图 — High-density schematic SVG showing 127.0.0.1 loopback capture.
 */
export const GhostTicketDiagramSvg: React.FC<Props> = ({ crackedCount, className = '' }) => {
  const uid = useId().replace(/:/g, '');

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 96; i++) {
      const x = 44 + (i / 96) * 672;
      const amp = crackedCount >= 2 ? 11 : 5;
      const y =
        164 +
        Math.sin(i * 0.42) * amp +
        (i % 19 === 0 ? -amp * 1.4 : 0) +
        Math.cos(i * 0.17) * 3;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [crackedCount]);

  return (
    <svg
      className={`ticket-diagram-svg ${className}`}
      viewBox="0 0 760 205"
      role="img"
      aria-label="404 幽灵工单 127.0.0.1 回环路由拓扑图"
    >
      <defs>
        <pattern id={`${uid}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#c7d0d6" strokeWidth="0.6" strokeOpacity="0.45" />
        </pattern>
      </defs>

      <rect width="760" height="205" fill="#f7f9fa" />
      <rect width="760" height="205" fill={`url(#${uid}-grid)`} />
      <rect x="8" y="8" width="744" height="189" fill="none" stroke="#aebac2" strokeWidth="1" />

      {/* Connection paths */}
      <g fill="none" strokeWidth="1.6">
        <path d="M 192 78 L 286 78" stroke="#47667d" />
        <path d="M 474 78 L 568 78" stroke={crackedCount >= 2 ? '#a62626' : '#47667d'} strokeDasharray="5 3" />
        {/* Loopback return arc */}
        <path
          d="M 650 108 C 650 144, 114 144, 114 108"
          stroke={crackedCount >= 1 ? '#a62626' : '#738594'}
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />
      </g>

      {/* Node 1: Expired Domain */}
      <g transform="translate(36, 44)">
        <rect width="156" height="66" rx="3" fill="#fff" stroke="#47667d" strokeWidth="1.3" />
        <text x="78" y="25" textAnchor="middle" fill="#1e2d38" fontSize="12" fontWeight="700" fontFamily="Geist Mono, monospace">
          goodnight.baixi.me
        </text>
        <text x="78" y="43" textAnchor="middle" fill="#637482" fontSize="11" fontFamily="Noto Sans SC, sans-serif">
          2009-11-15 已过期
        </text>
        <text x="78" y="58" textAnchor="middle" fill="#a62626" fontSize="10" fontFamily="Geist Mono, monospace">
          HTTP 404 STILL-ALIVE
        </text>
      </g>

      {/* Node 2: Loopback Capture */}
      <g transform="translate(286, 44)">
        <rect
          width="188"
          height="66"
          rx="3"
          fill={crackedCount >= 1 ? '#fff4f4' : '#fff'}
          stroke={crackedCount >= 1 ? '#a62626' : '#47667d'}
          strokeWidth="1.4"
        />
        <text x="94" y="25" textAnchor="middle" fill="#1e2d38" fontSize="12" fontWeight="700" fontFamily="Geist Mono, monospace">
          127.0.0.1 // #0412
        </text>
        <text x="94" y="43" textAnchor="middle" fill="#50606e" fontSize="11" fontFamily="Noto Sans SC, sans-serif">
          访客 L.Y. 滞留回环
        </text>
        <text x="94" y="58" textAnchor="middle" fill="#a62626" fontSize="10" fontFamily="Geist Mono, monospace">
          ARCHIVE_UNIT_00 (L.Chen)
        </text>
      </g>

      {/* Node 3: Current Browser Visitor */}
      <g transform="translate(568, 44)">
        <rect
          width="156"
          height="66"
          rx="3"
          fill={crackedCount >= 3 ? '#eef6fa' : '#fff'}
          stroke={crackedCount >= 3 ? '#1e5f7a' : '#738594'}
          strokeWidth="1.4"
        />
        <text x="78" y="25" textAnchor="middle" fill="#1e2d38" fontSize="12" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
          当前访客终端
        </text>
        <text x="78" y="43" textAnchor="middle" fill="#50606e" fontSize="10.5" fontFamily="Geist Mono, monospace">
          {crackedCount >= 3 ? '301 REDIRECT READY' : 'WAITING HANDOVER'}
        </text>
        <text x="78" y="58" textAnchor="middle" fill="#47667d" fontSize="10" fontFamily="Geist Mono, monospace">
          CB: 0590-4040317
        </text>
      </g>

      {/* Bottom carrier heartbeat waveform */}
      <path d={wavePath} fill="none" stroke={crackedCount >= 2 ? '#a62626' : '#4d6f85'} strokeWidth="1.25" strokeOpacity="0.72" />
      <text x="44" y="191" fill="#687987" fontSize="9.5" fontFamily="Geist Mono, monospace">
        GHOST-DAEMON TRACE // CRACKED CONTRADICTIONS: {crackedCount}/3
      </text>
    </svg>
  );
};
