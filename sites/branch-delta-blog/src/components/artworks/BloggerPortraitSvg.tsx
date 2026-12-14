import React, { useId, useMemo } from 'react';

interface Props {
  size?: number;
  className?: string;
}

/**
 * 沈微 2009 博客头像：35mm 旁轴胶片机镜头与海雾取景框微雕 SVG
 */
export const BloggerPortraitSvg: React.FC<Props> = ({ size = 76, className = '' }) => {
  const uid = useId().replace(/:/g, '');

  const knurlTicks = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => {
      const rad = (i * 10 * Math.PI) / 180;
      return {
        x1: 50 + Math.cos(rad) * 26,
        y1: 54 + Math.sin(rad) * 26,
        x2: 50 + Math.cos(rad) * 29.5,
        y2: 54 + Math.sin(rad) * 29.5,
      };
    });
  }, []);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="沈微 35mm 旁轴胶片相机头像"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#efe8dc" />
          <stop offset="100%" stopColor="#d8cebc" />
        </linearGradient>
        <linearGradient id={`${uid}-metal`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#eceae4" />
          <stop offset="48%" stopColor="#c9c6bd" />
          <stop offset="100%" stopColor="#949087" />
        </linearGradient>
        <radialGradient id={`${uid}-glass`} cx="38%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#658ca3" />
          <stop offset="45%" stopColor="#263d4f" />
          <stop offset="100%" stopColor="#0f1821" />
        </radialGradient>
      </defs>

      <rect width="100" height="100" rx="6" fill={`url(#${uid}-bg)`} />
      {/* Camera leatherette body */}
      <rect x="10" y="24" width="80" height="58" rx="6" fill="#2c2824" stroke="#181512" strokeWidth="1.2" />
      {/* Brushed silver top deck */}
      <path d="M 10 30 Q 10 24 16 24 L 84 24 Q 90 24 90 30 L 90 38 L 10 38 Z" fill={`url(#${uid}-metal)`} />
      {/* Rewind crank & shutter dial */}
      <rect x="16" y="18" width="14" height="6" rx="1.5" fill="#b4b0a7" stroke="#5b5750" strokeWidth="0.7" />
      <rect x="68" y="19" width="13" height="5" rx="1.5" fill="#b4b0a7" stroke="#5b5750" strokeWidth="0.7" />
      {/* Viewfinder glass window */}
      <rect x="64" y="27" width="16" height="8" rx="1.5" fill="#1e3140" stroke="#7d7a72" strokeWidth="0.8" />
      <rect x="66" y="28.5" width="5" height="2" fill="#b8d4e3" opacity="0.6" />
      {/* Red dot & model badge */}
      <circle cx="24" cy="31" r="2.2" fill="#a82628" />

      {/* Knurled lens barrel */}
      <circle cx="50" cy="54" r="30" fill="#201e1c" stroke="#c8c4bb" strokeWidth="1.8" />
      {knurlTicks.map((k, i) => (
        <line key={i} x1={k.x1} y1={k.y1} x2={k.x2} y2={k.y2} stroke="#8f8b83" strokeWidth="0.8" />
      ))}
      <circle cx="50" cy="54" r="22" fill="#14181c" stroke="#6f7478" strokeWidth="1" />
      <circle cx="50" cy="54" r="17" fill={`url(#${uid}-glass)`} />
      {/* Coated lens optical flares */}
      <ellipse cx="44" cy="48" rx="4.2" ry="2.4" transform="rotate(-32, 44, 48)" fill="#d6eef8" opacity="0.55" />
      <circle cx="56" cy="59" r="2" fill="#f7c888" opacity="0.45" />
      <text x="50" y="72" textAnchor="middle" fill="#b5afa4" fontSize="5.2" fontFamily="Geist Mono, monospace">
        SW-1114 · 03:17
      </text>
    </svg>
  );
};
