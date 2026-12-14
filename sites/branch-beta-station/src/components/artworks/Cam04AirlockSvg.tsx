import React from 'react';
import normalImg from '../../assets/artworks/beta-cam04-normal.webp';
import anomalyImg from '../../assets/artworks/beta-cam04-anomaly.webp';

/**
 * CAM-04 · 北侧压力气闸 #04（正常态 ↔ 异常态逐像素对齐 2D 监控插画）
 */
export const Cam04AirlockSvg: React.FC<{ isAnomaly: boolean }> = ({ isAnomaly }) => {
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
