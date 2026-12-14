import React from 'react';
import cableTowerCrestImg from '../../assets/artworks/crest-epsilon-cable.webp';

interface Props {
  size?: number;
  className?: string;
}

/**
 * 1999 白汐市有线电视台广电发射塔徽标
 */
export const CableTowerCrest: React.FC<Props> = ({ size = 50, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="白汐有线电视台发射塔台标"
    >
      <image
        href={cableTowerCrestImg}
        x="2"
        y="2"
        width="96"
        height="96"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
