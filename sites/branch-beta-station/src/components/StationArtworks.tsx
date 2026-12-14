import React, { useId, useMemo } from 'react';
import type { CameraId } from '../data/stationData.ts';
import { Cam01SleepCellSvg } from './artworks/Cam01SleepCellSvg.tsx';
import { Cam02CorridorSvg } from './artworks/Cam02CorridorSvg.tsx';
import { Cam03HydroWellSvg } from './artworks/Cam03HydroWellSvg.tsx';
import { Cam04AirlockSvg } from './artworks/Cam04AirlockSvg.tsx';

export { StationCrest } from './artworks/StationCrest.tsx';

/**
 * Dispatcher for Hub-grade procedural CCTV telemetry feeds in 《第七潮汐观测站》.
 */
export const CameraFeedSvg: React.FC<{
  camId: CameraId;
  isAnomaly: boolean;
  clockText: string;
}> = ({ camId, isAnomaly, clockText }) => {
  const uid = useId().replace(/:/g, '');
  const scanlines = useMemo(() => Array.from({ length: 54 }, (_, i) => i * 10), []);

  return (
    <svg
      viewBox="0 0 960 540"
      className="cctv-feed-svg"
      role="img"
      aria-label={`${camId} 实时监控画面`}
    >
      <defs>
        <radialGradient id={`${uid}-vig`} cx="50%" cy="48%" r="66%">
          <stop offset="52%" stopColor="#070e15" stopOpacity="0" />
          <stop offset="100%" stopColor="#03070b" stopOpacity="0.78" />
        </radialGradient>
        <filter id={`${uid}-grain`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="2" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
          <feComponentTransfer in="gray" result="alpha">
            <feFuncA type="linear" slope="0.06" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="alpha" mode="screen" />
        </filter>
      </defs>

      <rect width="960" height="540" fill="#0b131c" />

      <g filter={`url(#${uid}-grain)`}>
        {camId === 'CAM-01' && <Cam01SleepCellSvg isAnomaly={isAnomaly} />}
        {camId === 'CAM-02' && <Cam02CorridorSvg isAnomaly={isAnomaly} />}
        {camId === 'CAM-03' && <Cam03HydroWellSvg isAnomaly={isAnomaly} />}
        {camId === 'CAM-04' && <Cam04AirlockSvg isAnomaly={isAnomaly} />}
      </g>

      {/* Delicate monochrome CCTV sensor scanlines */}
      <g stroke="#000000" strokeOpacity="0.08" strokeWidth="0.9">
        {scanlines.map((y) => (
          <line key={y} x1="0" y1={y} x2="960" y2={y} />
        ))}
      </g>
      <rect width="960" height="540" fill={`url(#${uid}-vig)`} />

      {/* Optical sensor framing reticle & center hairline cross */}
      <g stroke="#9fb6cc" strokeOpacity="0.65" strokeWidth="1.8" fill="none">
        <polyline points="22,48 22,22 52,22" />
        <polyline points="908,22 938,22 938,48" />
        <polyline points="22,492 22,518 52,518" />
        <polyline points="908,518 938,518 938,492" />
        <line x1="472" y1="270" x2="488" y2="270" strokeOpacity="0.22" strokeWidth="1" />
        <line x1="480" y1="262" x2="480" y2="278" strokeOpacity="0.22" strokeWidth="1" />
      </g>

      {/* Security OSD telemetry readout */}
      <g fill="#e2edf7" fontSize="14.5" fontWeight="700" fontFamily="Geist Mono, Consolas, monospace">
        <circle cx="40" cy="46" r="4.5" fill={isAnomaly ? '#ef4444' : '#22c55e'} />
        <text x="54" y="51">
          {camId} {isAnomaly ? 'ALARM / ANOMALY' : 'SIGNAL OK'}
        </text>
        <text x="918" y="51" textAnchor="end">
          2019-11-14 {clockText}
        </text>
      </g>
    </svg>
  );
};
