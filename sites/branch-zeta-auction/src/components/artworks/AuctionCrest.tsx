import React from 'react';
import auctionCrestImg from '../../assets/artworks/crest-zeta-auction.webp';

interface Props {
  size?: number;
  className?: string;
}

/**
 * 2014 潮港旧货与法拍遗物网徽标
 */
export const AuctionCrest: React.FC<Props> = ({ size = 44, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      role="img"
      aria-label="潮港法拍遗物网徽标"
    >
      <image
        href={auctionCrestImg}
        x="2"
        y="2"
        width="76"
        height="76"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
