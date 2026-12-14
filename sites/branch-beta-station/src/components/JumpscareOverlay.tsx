import React, { useId } from 'react';
import type { JumpscareKind } from '../audio/stationAudio.ts';
import glassFaceImg from '../assets/artworks/beta-scare-glass-face.webp';
import airlockBreachImg from '../assets/artworks/beta-scare-airlock-breach.webp';
import frequencyPhantomImg from '../assets/artworks/beta-scare-frequency-phantom.webp';

interface JumpscareOverlayProps {
  kind: JumpscareKind | null;
  reducedIntensity: boolean;
}

const SCARE_IMG_MAP: Record<JumpscareKind, string> = {
  'glass-face': glassFaceImg,
  'airlock-breach': airlockBreachImg,
  'frequency-phantom': frequencyPhantomImg,
};

/**
 * Full-screen 2D graphic-novel horror jumpscare overlay.
 * Completely replaced by a calm non-flashing banner when reducedIntensity is active.
 */
export const JumpscareOverlay: React.FC<JumpscareOverlayProps> = ({
  kind,
  reducedIntensity,
}) => {
  const uid = useId().replace(/:/g, '');

  if (!kind) return null;

  if (reducedIntensity) {
    return (
      <div className="reduced-scare-banner" role="alert">
        <strong>警报触发</strong>
        <span>
          {kind === 'glass-face'
            ? 'B3-0412 观测镜面发生直视冲击（已按缓和模式屏蔽强闪影像）。'
            : kind === 'airlock-breach'
              ? '北侧压力气闸突破告警（已按缓和模式屏蔽强闪影像）。'
              : '40.4317 MHz 声学回授过载（已按缓和模式屏蔽强闪影像）。'}
        </span>
      </div>
    );
  }

  return (
    <div className="jumpscare-backdrop" role="alert" aria-live="assertive">
      <svg
        viewBox="0 0 1536 1024"
        preserveAspectRatio="xMidYMid slice"
        className="jumpscare-svg"
      >
        <defs>
          <radialGradient id={`${uid}-vig`} cx="50%" cy="48%" r="62%">
            <stop offset="48%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.82" />
          </radialGradient>
        </defs>

        <rect width="1536" height="1024" fill="#020306" />
        <image
          href={SCARE_IMG_MAP[kind]}
          x="0"
          y="0"
          width="1536"
          height="1024"
          preserveAspectRatio="xMidYMid slice"
        />

        {kind === 'frequency-phantom' && (
          <text
            x="768"
            y="108"
            textAnchor="middle"
            fill="#ff3b30"
            fontSize="38"
            fontWeight="700"
            fontFamily="Geist Mono, monospace"
            letterSpacing="11"
          >
            40.4317 MHz OVERLOAD
          </text>
        )}

        <rect width="1536" height="1024" fill={`url(#${uid}-vig)`} />
      </svg>
    </div>
  );
};
