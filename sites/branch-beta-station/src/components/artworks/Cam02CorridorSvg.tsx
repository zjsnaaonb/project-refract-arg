import React from 'react';
import normalImg from '../../assets/artworks/beta-cam02-normal.webp';
import anomalyImg from '../../assets/artworks/beta-cam02-anomaly.webp';

/**
 * CAM-02 · 东侧声学走廊（正常态 ↔ 异常态逐像素对齐 2D 监控插画）
 */
export const Cam02CorridorSvg: React.FC<{ isAnomaly: boolean }> = ({ isAnomaly }) => {
  return (
    <g>
      <image href={normalImg} x="0" y="0" width="960" height="640" preserveAspectRatio="xMidYMid slice" />
      <image
        href={anomalyImg}
        x="0"
        y="0"
        width="960"
        height="640"
        preserveAspectRatio="xMidYMid slice"
        opacity={isAnomaly ? 1 : 0}
      />
    </g>
  );
};
