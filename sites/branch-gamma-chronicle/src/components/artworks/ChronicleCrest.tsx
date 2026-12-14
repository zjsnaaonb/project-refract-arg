import React, { useId, useMemo } from 'react';

interface Props {
  size?: number;
  className?: string;
}

/**
 * 白汐县地方志办公室官方雕版徽印 — Museum-grade procedural circular seal emblem.
 */
export const ChronicleCrest: React.FC<Props> = ({ size = 56, className = '' }) => {
  const uid = useId().replace(/:/g, '');

  const ticks = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => {
      const rad = (i * 6 * Math.PI) / 180;
      const major = i % 5 === 0;
      const r1 = major ? 41.5 : 43.2;
      const r2 = 45.8;
      return {
        x1: 50 + Math.cos(rad) * r1,
        y1: 50 + Math.sin(rad) * r1,
        x2: 50 + Math.cos(rad) * r2,
        y2: 50 + Math.sin(rad) * r2,
        major,
      };
    });
  }, []);

  const petals = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const angle = i * 30;
      return { angle };
    });
  }, []);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="白汐县地方志办公室徽印"
    >
      <defs>
        <radialGradient id={`${uid}-gold`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#f5dfa6" />
          <stop offset="55%" stopColor="#cfa458" />
          <stop offset="100%" stopColor="#8d682c" />
        </radialGradient>
        <radialGradient id={`${uid}-lacquer`} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#b1272d" />
          <stop offset="68%" stopColor="#85171c" />
          <stop offset="100%" stopColor="#5d0d11" />
        </radialGradient>
      </defs>

      <circle cx="50" cy="50" r="48" fill={`url(#${uid}-lacquer)`} stroke={`url(#${uid}-gold)`} strokeWidth="2.2" />
      <circle cx="50" cy="50" r="41" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="0.9" strokeOpacity="0.85" />
      <circle cx="50" cy="50" r="35.5" fill="none" stroke="#f5dfa6" strokeWidth="0.65" strokeDasharray="2 2.2" strokeOpacity="0.6" />

      {ticks.map((t, idx) => (
        <line
          key={idx}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke="#f1d38e"
          strokeOpacity={t.major ? 0.9 : 0.42}
          strokeWidth={t.major ? 1 : 0.55}
        />
      ))}

      <g transform="translate(50,50)" opacity="0.28">
        {petals.map((p) => (
          <path
            key={p.angle}
            d="M 0 -33 L 3 -19 L 0 -14 L -3 -19 Z"
            fill="#f5dfa6"
            transform={`rotate(${p.angle})`}
          />
        ))}
      </g>

      {/* Inner traditional square seal cartouche */}
      <rect
        x="30"
        y="30"
        width="40"
        height="40"
        rx="3"
        fill="#6e1116"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.5"
      />
      <rect x="33.5" y="33.5" width="33" height="33" rx="1.5" fill="none" stroke="#f5dfa6" strokeWidth="0.55" strokeOpacity="0.7" />
      <line x1="50" y1="33.5" x2="50" y2="66.5" stroke="#f5dfa6" strokeWidth="0.55" strokeOpacity="0.45" />
      <line x1="33.5" y1="50" x2="66.5" y2="50" stroke="#f5dfa6" strokeWidth="0.55" strokeOpacity="0.45" />

      <text x="41.8" y="45.8" textAnchor="middle" fill="#faecc6" fontSize="11" fontWeight="700" fontFamily="Noto Serif SC, Songti SC, serif">
        白
      </text>
      <text x="58.2" y="45.8" textAnchor="middle" fill="#faecc6" fontSize="11" fontWeight="700" fontFamily="Noto Serif SC, Songti SC, serif">
        汐
      </text>
      <text x="41.8" y="62.2" textAnchor="middle" fill="#faecc6" fontSize="11" fontWeight="700" fontFamily="Noto Serif SC, Songti SC, serif">
        方
      </text>
      <text x="58.2" y="62.2" textAnchor="middle" fill="#faecc6" fontSize="11" fontWeight="700" fontFamily="Noto Serif SC, Songti SC, serif">
        志
      </text>
    </svg>
  );
};
