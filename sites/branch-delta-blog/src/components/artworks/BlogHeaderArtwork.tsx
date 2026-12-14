import React, { useId, useMemo } from 'react';

interface Props {
  stage: number;
  className?: string;
}

/**
 * 2009《晚安白汐》独立博客刊头插画 — Museum-grade coastal rain-window × warm desk lamp × misty lighthouse SVG.
 */
export const BlogHeaderArtwork: React.FC<Props> = ({ stage, className = '' }) => {
  const uid = useId().replace(/:/g, '');

  const raindrops = useMemo(() => {
    const drops: Array<{ x: number; y: number; len: number; op: number }> = [];
    for (let i = 0; i < 64; i++) {
      const seed = (i * 197 + 43) % 980;
      const y = (i * 71 + 19) % 210;
      drops.push({
        x: 20 + seed,
        y,
        len: 8 + (i % 5) * 4.5,
        op: 0.14 + (i % 4) * 0.08,
      });
    }
    return drops;
  }, []);

  const harborRipples = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const y = 166 + i * 2.4;
      const w = 18 + (i % 7) * 26;
      const x = 520 + Math.sin(i * 1.9) * 180;
      return { x, y, w, op: 0.12 + (i % 4) * 0.05 };
    });
  }, []);

  return (
    <svg
      className={`blog-header-svg ${className}`}
      viewBox="0 0 980 230"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="2009年晚安白汐临海窗景与远方老灯塔插画"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={stage >= 2 ? '#1e2836' : '#2a3c4e'} />
          <stop offset="48%" stopColor={stage >= 2 ? '#293545' : '#40566b'} />
          <stop offset="100%" stopColor={stage >= 2 ? '#3d4554' : '#73828d'} />
        </linearGradient>
        <radialGradient id={`${uid}-lamp`} cx="22%" cy="62%" r="36%">
          <stop offset="0%" stopColor="#ffdfa8" stopOpacity="0.62" />
          <stop offset="45%" stopColor="#e8ab61" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#e8ab61" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-beam`} x1="100%" y1="45%" x2="0%" y2="30%">
          <stop offset="0%" stopColor="#fff3cf" stopOpacity="0.58" />
          <stop offset="45%" stopColor="#f0dfba" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#f0dfba" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-sea`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#263848" />
          <stop offset="100%" stopColor="#17232e" />
        </linearGradient>
        <filter id={`${uid}-film`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="3" result="n" />
          <feColorMatrix type="saturate" values="0" in="n" result="m" />
          <feComponentTransfer in="m" result="a">
            <feFuncA type="linear" slope="0.055" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="a" mode="multiply" />
        </filter>
      </defs>

      {/* Atmospheric coastal midnight sky */}
      <rect width="980" height="230" fill={`url(#${uid}-sky)`} filter={`url(#${uid}-film)`} />

      {/* Layered advection sea fog bands */}
      <path d="M 0 132 Q 240 112 520 130 T 980 120 L 980 176 L 0 176 Z" fill="#d9e2e8" fillOpacity="0.14" />
      <path d="M 0 148 Q 310 136 620 152 T 980 142 L 980 178 L 0 178 Z" fill="#e8edf0" fillOpacity="0.12" />

      {/* Harbor sea water */}
      <rect x="0" y="160" width="980" height="70" fill={`url(#${uid}-sea)`} />
      <g stroke="#d5e2eb" strokeLinecap="round">
        {harborRipples.map((r, i) => (
          <line key={i} x1={r.x} y1={r.y} x2={r.x + r.w} y2={r.y} strokeWidth="0.9" strokeOpacity={r.op} />
        ))}
      </g>

      {/* Distant 7th Breakwater & Baixi Old Lighthouse silhouette */}
      <g>
        <path d="M 590 164 L 845 164 L 860 156 L 980 156 L 980 174 L 580 174 Z" fill="#18222c" />
        {/* Lighthouse tower with lantern gallery */}
        <path d="M 818 158 L 823 94 L 835 94 L 840 158 Z" fill="#23303d" stroke="#536677" strokeWidth="0.7" />
        <rect x="820" y="90" width="18" height="4" fill="#18222c" />
        <rect x="823" y="80" width="12" height="10" fill="#fce8b3" fillOpacity="0.88" />
        <path d="M 821 80 L 829 72 L 837 80 Z" fill="#18222c" />
        {/* Sweeping lighthouse light cone */}
        <polygon points="824,84 440,34 440,122 824,88" fill={`url(#${uid}-beam)`} />
        {/* Water reflection under lighthouse */}
        <line x1="829" y1="168" x2="829" y2="218" stroke="#f7dfa4" strokeWidth="2.4" strokeOpacity="0.32" strokeDasharray="3 3" />
      </g>

      {/* Cozy 2009 apartment window mullions framing the scene */}
      <g fill="none" stroke="#1b2128" strokeOpacity="0.72">
        <rect x="0" y="0" width="980" height="230" strokeWidth="16" />
        <line x1="364" y1="0" x2="364" y2="230" strokeWidth="5" />
        <line x1="684" y1="0" x2="684" y2="230" strokeWidth="5" />
        <line x1="0" y1="184" x2="980" y2="184" strokeWidth="4" />
      </g>

      {/* Warm indoor amber desk lamp reflection on left glass pane */}
      <rect width="980" height="230" fill={`url(#${uid}-lamp)`} />
      {/* Subtle desk lamp & window sill silhouette on far left */}
      <g opacity="0.76">
        <path d="M 52 222 L 74 176 L 112 176 L 130 222 Z" fill="#2d241b" />
        <ellipse cx="93" cy="176" rx="22" ry="6" fill="#ffdfa3" fillOpacity="0.7" />
        {/* Coffee mug & 35mm film canister silhouette on sill */}
        <rect x="168" y="196" width="22" height="24" rx="2" fill="#231f1b" />
        <path d="M 190 202 Q 198 202 198 208 Q 198 214 190 214" fill="none" stroke="#231f1b" strokeWidth="2.5" />
      </g>

      {/* Rain streaks across glass */}
      <g stroke="#e3edf5" strokeLinecap="round">
        {raindrops.map((d, idx) => (
          <line
            key={idx}
            x1={d.x}
            y1={d.y}
            x2={d.x - 2}
            y2={d.y + d.len}
            strokeWidth="0.9"
            strokeOpacity={d.op}
          />
        ))}
      </g>

      {/* Subtle eerie reflection of 03:17 on window condensation at Stage 2+ */}
      {stage >= 2 && (
        <text
          x="524"
          y="104"
          textAnchor="middle"
          fill="#f2d5d5"
          fillOpacity="0.28"
          fontFamily="Geist Mono, monospace"
          fontSize="36"
          letterSpacing="6"
        >
          03:17
        </text>
      )}
    </svg>
  );
};
