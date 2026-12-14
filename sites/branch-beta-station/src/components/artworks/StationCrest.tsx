import React from 'react';
import stationCrestImg from '../../assets/artworks/crest-beta-station.webp';

/**
 * Precision marine-acoustics crest for Station 07.
 */
export const StationCrest: React.FC<{ size?: number }> = ({ size = 36 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <image
        href={stationCrestImg}
        x="2"
        y="2"
        width="116"
        height="116"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
