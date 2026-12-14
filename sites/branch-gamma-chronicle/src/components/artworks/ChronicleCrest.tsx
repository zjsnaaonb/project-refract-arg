import React from 'react';
import chronicleCrestImg from '../../assets/artworks/crest-gamma-chronicle.webp';

interface Props {
  size?: number;
  className?: string;
}

/**
 * 白汐县地方志办公室官方徽印
 */
export const ChronicleCrest: React.FC<Props> = ({ size = 56, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="白汐县地方志办公室徽印"
    >
      <image
        href={chronicleCrestImg}
        x="1"
        y="1"
        width="98"
        height="98"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
