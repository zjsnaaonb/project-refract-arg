import React from 'react';
import breakwaterImg from '../../assets/artworks/hub-breakwater-2004.webp';

/**
 * 2004 · 白汐雾海灯塔（2D 平滑编辑插画）
 */
export const BreakwaterArtwork: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMin slice"
      className={`archival-svg ${className}`}
      role="img"
      aria-label="2004 白汐雾海灯塔插画"
    >
      <rect width="1200" height="640" fill="#6c89aa" />
      <image
        href={breakwaterImg}
        x="0"
        y="0"
        width="1200"
        height="640"
        preserveAspectRatio="xMidYMin slice"
      />
    </svg>
  );
};
