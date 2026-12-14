import React from 'react';
import prismImg from '../../assets/artworks/hub-prism-2026.webp';

/**
 * 2026 · 03:17 折光棱镜与镂空陀飞轮腕表（2D 平滑插画）
 */
export const RefractPrismArtwork: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      className={`archival-svg ${className}`}
      role="img"
      aria-label="2026 03:17 折光棱镜与镂空陀飞轮腕表插画"
    >
      <rect width="1200" height="640" fill="#060911" />
      <image
        href={prismImg}
        x="0"
        y="0"
        width="1200"
        height="640"
        preserveAspectRatio="xMidYMid slice"
      />
    </svg>
  );
};
