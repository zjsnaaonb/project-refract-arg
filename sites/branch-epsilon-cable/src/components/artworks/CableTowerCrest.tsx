import React, { useId, useMemo } from 'react';

interface Props {
  size?: number;
  className?: string;
}

/**
 * 1999 白汐市有线电视台广电发射塔徽标 — Museum-grade procedural broadcast emblem SVG.
 */
export const CableTowerCrest: React.FC<Props> = ({ size = 50, className = '' }) => {
  const uid = useId().replace(/:/g, '');

  const signalArcs = useMemo(() => [14, 21, 28], []);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="白汐有线电视台发射塔台标"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e5394" />
          <stop offset="55%" stopColor="#123668" />
          <stop offset="100%" stopColor="#0a1f40" />
        </linearGradient>
        <linearGradient id={`${uid}-silver`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#cfd8e3" />
          <stop offset="100%" stopColor="#8595a8" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="92" height="92" rx="10" fill={`url(#${uid}-bg)`} stroke={`url(#${uid}-silver)`} strokeWidth="2.4" />
      <rect x="9" y="9" width="82" height="82" rx="7" fill="none" stroke="#8bb5e8" strokeWidth="0.8" strokeOpacity="0.55" />

      {/* Broadcast RF waves radiating from mast tip */}
      <g fill="none" stroke="#9fd0ff" strokeWidth="1.4" strokeLinecap="round">
        {signalArcs.map((r, i) => (
          <g key={r} opacity={0.82 - i * 0.2}>
            <path d={`M ${50 - r * 0.72} ${31 - r * 0.55} A ${r} ${r} 0 0 0 ${50 - r * 0.72} ${31 + r * 0.55}`} />
            <path d={`M ${50 + r * 0.72} ${31 - r * 0.55} A ${r} ${r} 0 0 1 ${50 + r * 0.72} ${31 + r * 0.55}`} />
          </g>
        ))}
      </g>

      {/* Steel truss broadcast tower */}
      <g stroke={`url(#${uid}-silver)`} fill="none" strokeLinecap="round">
        <line x1="50" y1="16" x2="50" y2="33" strokeWidth="2.2" />
        <circle cx="50" cy="31" r="4.2" fill="#ffd46b" stroke="#ffffff" strokeWidth="1" />
        <path d="M 50 35 L 36 80 M 50 35 L 64 80" strokeWidth="2.2" />
        <path d="M 45.5 48 L 54.5 48 M 42 60 L 58 60 M 38.5 72 L 61.5 72" strokeWidth="1.2" />
        <path d="M 45.5 48 L 58 60 M 54.5 48 L 42 60 M 42 60 L 61.5 72 M 58 60 L 38.5 72" strokeWidth="0.95" strokeOpacity="0.8" />
        <line x1="26" y1="80" x2="74" y2="80" strokeWidth="2" />
      </g>

      <text x="50" y="90.5" textAnchor="middle" fill="#e6f0fb" fontSize="8" fontFamily="Geist Mono, monospace" fontWeight="700" letterSpacing="1.2">
        BXTV-1999
      </text>
    </svg>
  );
};
