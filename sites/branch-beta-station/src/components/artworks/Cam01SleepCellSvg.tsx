import React from 'react';
import normalImg from '../../assets/artworks/beta-cam01-normal.webp';
import anomalyImg from '../../assets/artworks/beta-cam01-anomaly.webp';

/**
 * CAM-01 · B3-0412 静音休眠室（正常态 ↔ 异常态逐像素对齐 2D 监控插画）
 */
export const Cam01SleepCellSvg: React.FC<{ isAnomaly: boolean }> = ({ isAnomaly }) => {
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
