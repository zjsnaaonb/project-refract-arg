import React from 'react';
import type { RelicArtId } from '../../data/auctionData.ts';
import watchImg from '../../assets/artworks/zeta-watch.webp';
import ferryKeyImg from '../../assets/artworks/zeta-ferry-key.webp';
import cassetteImg from '../../assets/artworks/zeta-cassette.webp';
import cameraImg from '../../assets/artworks/zeta-camera.webp';

interface Props {
  artId: RelicArtId;
  className?: string;
}

const RELIC_IMG_MAP: Record<RelicArtId, { src: string; alt: string }> = {
  watch: {
    src: watchImg,
    alt: 'Lot CG-0412 1980s 海鸥银壳机械表（停表 03:17，表背刻潮音44）',
  },
  'ferry-key': {
    src: ferryKeyImg,
    alt: 'Lot CG-1996 1996年白汐港务局客渡月票与七房守灯黄铜钥匙',
  },
  cassette: {
    src: cassetteImg,
    alt: 'Lot CG-2004 TDK D-60 2004.11.14 晚报备份磁带',
  },
  camera: {
    src: cameraImg,
    alt: 'Lot CG-2009 裂纹尼康 FM2 与三格灯塔黑白底片',
  },
};

/**
 * 2014 潮港法拍遗物棚拍 2D 平滑插画展示图（机械表 / 老渡票与灯塔铜钥 / TDK磁带 / FM2胶片机）
 */
export const RelicExhibitsSvg: React.FC<Props> = ({ artId, className = '' }) => {
  const exhibit = RELIC_IMG_MAP[artId];
  return (
    <svg
      className={`relic-photo-svg ${className}`}
      viewBox="0 0 600 400"
      role="img"
      aria-label={exhibit.alt}
    >
      <rect width="600" height="400" fill="#f5f2eb" />
      <image
        href={exhibit.src}
        x="0"
        y="0"
        width="600"
        height="400"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
