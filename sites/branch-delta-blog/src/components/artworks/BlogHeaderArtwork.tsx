import React from 'react';
import headerNormalImg from '../../assets/artworks/delta-header-normal.webp';
import headerStage2Img from '../../assets/artworks/delta-header-stage2.webp';

interface Props {
  stage: number;
  className?: string;
}

/**
 * 2009《晚安白汐》独立博客刊头 2D 平滑插画（常态 ↔ Stage 2 窗雾 03:17 异变态无缝叠化）
 */
export const BlogHeaderArtwork: React.FC<Props> = ({ stage, className = '' }) => {
  const isAnomaly = stage >= 2;
  return (
    <div
      className={`blog-header-svg ${className}`}
      role="img"
      aria-label="2009年晚安白汐临海雨夜窗景与远方老灯塔插画"
      style={{ position: 'relative', overflow: 'hidden', background: '#17232e' }}
    >
      <img
        src={headerNormalImg}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '50% 45%',
          display: 'block',
        }}
      />
      <img
        src={headerStage2Img}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '50% 45%',
          display: 'block',
          opacity: isAnomaly ? 1 : 0,
          transition: 'opacity 0.8s ease',
        }}
      />
    </div>
  );
};
