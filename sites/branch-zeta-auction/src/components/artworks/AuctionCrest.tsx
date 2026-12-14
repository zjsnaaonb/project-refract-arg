import React, { useId } from 'react';

interface Props {
  size?: number;
  className?: string;
}

/**
 * 2014 潮港旧货与法拍遗物网徽标 — Crisp 2014 Chinese e-commerce / maritime gavel crest SVG.
 */
export const AuctionCrest: React.FC<Props> = ({ size = 44, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      role="img"
      aria-label="潮港法拍遗物网徽标"
    >
      <defs>
        <linearGradient id={`${uid}-orange`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff7426" />
          <stop offset="100%" stopColor="#e04300" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="72" height="72" rx="14" fill={`url(#${uid}-orange)`} />
      <rect x="9" y="9" width="62" height="62" rx="10" fill="none" stroke="#fff2e6" strokeOpacity="0.45" strokeWidth="1.2" />
      {/* Auction gavel & wave motif */}
      <g stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="24" y="21" width="18" height="10" rx="2" transform="rotate(-35 33 26)" fill="#ffffff" fillOpacity="0.2" />
        <line x1="36" y1="30" x2="54" y2="50" strokeWidth="3.2" />
        <path d="M 19 54 Q 30 48 40 54 T 61 54" strokeOpacity="0.9" strokeWidth="2" />
        <path d="M 22 61 Q 31 56 40 61 T 58 61" strokeOpacity="0.6" strokeWidth="1.5" />
      </g>
    </svg>
  );
};
