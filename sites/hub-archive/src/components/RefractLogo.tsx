import React from 'react';
import refractCrestImg from '../assets/artworks/crest-hub-refract.webp';

interface RefractLogoProps {
  variant?: 'hero' | 'nav';
  className?: string;
}

export const RefractLogo: React.FC<RefractLogoProps> = ({
  variant = 'hero',
  className = '',
}) => {
  if (variant === 'nav') {
    return (
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        className={`refract-logo-nav ${className}`.trim()}
        aria-hidden="true"
      >
        <image
          href={refractCrestImg}
          x="1"
          y="1"
          width="62"
          height="62"
          preserveAspectRatio="xMidYMid meet"
        />
        <circle cx="32.2" cy="32" r="2.2" className="emblem-core" />
      </svg>
    );
  }

  return (
    <svg
      width="108"
      height="108"
      viewBox="0 0 240 240"
      fill="none"
      className={`refract-logo-hero ${className}`.trim()}
      role="img"
      aria-label="白汐折镜徽标"
    >
      <image
        href={refractCrestImg}
        x="4"
        y="4"
        width="232"
        height="232"
        preserveAspectRatio="xMidYMid meet"
      />
      <circle cx="120.8" cy="120" r="7.2" className="emblem-core" />
    </svg>
  );
};
