import React, { useId, useMemo } from 'react';
import type { CameraId } from '../data/stationData.ts';
import { Cam01SleepCellSvg } from './artworks/Cam01SleepCellSvg.tsx';
import { Cam02CorridorSvg } from './artworks/Cam02CorridorSvg.tsx';
import { Cam03HydroWellSvg } from './artworks/Cam03HydroWellSvg.tsx';
import { Cam04AirlockSvg } from './artworks/Cam04AirlockSvg.tsx';

export { StationCrest } from './artworks/StationCrest.tsx';

/**
 * Dispatcher for 2D smooth CCTV telemetry feeds in 《第七潮汐观测站》.
 */
export const CameraFeedSvg: React.FC<{
  camId: CameraId;
  isAnomaly: boolean;
  clockText: string;
}> = ({ camId, isAnomaly, clockText }) => {
  const uid = useId().replace(/:/g, '');
  const scanlines = useMemo(() => Array.from({ length: 64 }, (_, i) => i * 10), []);

  return (
    <svg
      viewBox="0 0 960 640"
      className="cctv-feed-svg"
      role="img"
      aria-label={`${camId} 实时监控画面`}
    >
      <defs>
        <radialGradient id={`${uid}-vig`} cx="50%" cy="48%" r="68%">
          <stop offset="56%" stopColor="#070e15" stopOpacity="0" />
          <stop offset="100%" stopColor="#03070b" stopOpacity="0.68" />
        </radialGradient>
      </defs>

      <rect width="960" height="640" fill="#0b131c" />

      <g>
        {camId === 'CAM-01' && <Cam01SleepCellSvg isAnomaly={isAnomaly} />}
        {camId === 'CAM-02' && <Cam02CorridorSvg isAnomaly={isAnomaly} />}
        {camId === 'CAM-03' && <Cam03HydroWellSvg isAnomaly={isAnomaly} />}
        {camId === 'CAM-04' && <Cam04AirlockSvg isAnomaly={isAnomaly} />}
      </g>

      {/* Subtle monochrome CCTV sensor scanlines */}
      <g stroke="#000000" strokeOpacity="0.06" strokeWidth="0.9" pointerEvents="none">
        {scanlines.map((y) => (
          <line key={y} x1="0" y1={y} x2="960" y2={y} />
        ))}
      </g>
      <rect width="960" height="640" fill={`url(#${uid}-vig)`} pointerEvents="none" />

      {/* Optical sensor framing reticle & center hairline cross */}
      <g stroke="#9fb6cc" strokeOpacity="0.65" strokeWidth="1.8" fill="none" pointerEvents="none">
        <polyline points="22,48 22,22 52,22" />
        <polyline points="908,22 938,22 938,48" />
        <polyline points="22,592 22,618 52,618" />
        <polyline points="908,618 938,618 938,592" />
        <line x1="472" y1="320" x2="488" y2="320" strokeOpacity="0.22" strokeWidth="1" />
        <line x1="480" y1="312" x2="480" y2="328" strokeOpacity="0.22" strokeWidth="1" />
      </g>

      {/* Security OSD telemetry readout */}
      <g
        fill="#e2edf7"
        fontSize="14.5"
        fontWeight="700"
        fontFamily="Geist Mono, Consolas, monospace"
        pointerEvents="none"
      >
        <rect x="28" y="28" width="246" height="32" rx="4" fill="#050b12" fillOpacity="0.52" />
        <circle cx="44" cy="44" r="4.5" fill={isAnomaly ? '#ef4444' : '#22c55e'} />
        <text x="58" y="49">
          {camId} {isAnomaly ? 'ALARM / ANOMALY' : 'SIGNAL OK'}
        </text>
        <rect x="742" y="28" width="190" height="32" rx="4" fill="#050b12" fillOpacity="0.52" />
        <text x="920" y="49" textAnchor="end">
          2019-11-14 {clockText}
        </text>
      </g>
    </svg>
  );
};
