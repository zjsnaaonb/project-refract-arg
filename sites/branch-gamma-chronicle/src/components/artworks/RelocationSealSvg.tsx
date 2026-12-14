import React from 'react';
import relocationSealImg from '../../assets/artworks/gamma-relocation-seal.webp';

interface Props {
  className?: string;
}

/**
 * 1996 / 2026 库区迁建与异常复写审批单扫描件（2D 平滑无噪档案插画）
 */
export const RelocationSealSvg: React.FC<Props> = ({ className = '' }) => {
  return (
    <svg
      className={`chronicle-seal-svg ${className}`}
      viewBox="0 0 960 640"
      role="img"
      aria-label="1996 白汐县水库库区宗族迁建复核审批单与异常复写扫描件"
    >
      <rect width="960" height="640" fill="#fbf7ee" />
      <image
        href={relocationSealImg}
        x="0"
        y="0"
        width="960"
        height="640"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
