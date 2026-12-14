import React from 'react';
import portraitImg from '../../assets/artworks/delta-portrait.webp';

interface Props {
  size?: number;
  className?: string;
}

/**
 * 沈微 2009 博客头像：35mm 复古旁轴胶片机 2D 平滑插画
 */
export const BloggerPortraitSvg: React.FC<Props> = ({ size = 76, className = '' }) => {
  return (
    <img
      src={portraitImg}
      width={size}
      height={size}
      className={`blogger-portrait-svg ${className}`}
      alt="博主复古旁轴胶片相机头像（SW-1114 · 03:17）"
      style={{
        display: 'block',
        width: size,
        height: size,
        borderRadius: 6,
        objectFit: 'cover',
      }}
    />
  );
};
