import React from 'react';
import normalImg from '../../assets/artworks/beta-cam03-normal.webp';
import anomalyImg from '../../assets/artworks/beta-cam03-anomaly.webp';

/**
 * CAM-03 · 七号水听器沉井 -18.4m（正常态 ↔ 异常态逐像素对齐 2D 监控插画）
 */
export const Cam03HydroWellSvg: React.FC<{ isAnomaly: boolean }> = ({ isAnomaly }) => {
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
