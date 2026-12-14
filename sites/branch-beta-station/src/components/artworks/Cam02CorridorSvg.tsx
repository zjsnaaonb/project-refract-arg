import React, { useId, useMemo } from 'react';

interface CamProps {
  isAnomaly: boolean;
}

/**
 * CAM-02 · B3 East Acoustic Corridor — True 1-point subterranean telemetry perspective artwork.
 */
export const Cam02CorridorSvg: React.FC<CamProps> = ({ isAnomaly }) => {
  const uid = useId().replace(/:/g, '');

  // 14 structural steel ceiling ribs converging toward dead-end vanishing zone (480, 268)
  const ceilingRibs = useMemo(() => {
    return Array.from({ length: 11 }, (_, i) => {
      const t = Math.pow(i / 10, 1.38);
      const yTop = 8 + t * 158;
      const xLeft = 18 + t * 324;
      const xRight = 942 - t * 324;
      const yBotFloor = 534 - t * 154;
      return { yTop, xLeft, xRight, yBotFloor };
    });
  }, []);

  // Wet barefoot/boot footprints stopping cleanly before closed door B3-0412
  const footprints = useMemo(() => {
    return [
      { x: 432, y: 516, rx: 14, ry: 7, rot: -12 },
      { x: 472, y: 494, rx: 13, ry: 6.5, rot: 8 },
      { x: 508, y: 474, rx: 12, ry: 6, rot: -10 },
      { x: 552, y: 454, rx: 11, ry: 5.5, rot: 9 },
      { x: 598, y: 436, rx: 10, ry: 5, rot: -8 },
      { x: 646, y: 420, rx: 9.5, ry: 4.6, rot: 6 },
      { x: 696, y: 406, rx: 8.5, ry: 4.2, rot: -4 },
    ];
  }, []);

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-ceil`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1d2c3a" />
          <stop offset="100%" stopColor="#0d151f" />
        </linearGradient>
        <linearGradient id={`${uid}-floor`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0a111a" />
          <stop offset="50%" stopColor="#162330" />
          <stop offset="100%" stopColor="#091018" />
        </linearGradient>
        <linearGradient id={`${uid}-lightbeam`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={isAnomaly ? '#f87171' : '#bae6fd'} stopOpacity="0.22" />
          <stop offset="100%" stopColor="#091018" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-terrazzo`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
        </linearGradient>
        <filter id={`${uid}-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Main corridor planes */}
      <polygon points="0,0 960,0 618,166 342,166" fill={`url(#${uid}-ceil)`} />
      <polygon points="0,0 342,166 342,380 0,540" fill="#1a2836" />
      <polygon points="960,0 618,166 618,380 960,540" fill="#162330" />
      <polygon points="342,380 618,380 960,540 0,540" fill={`url(#${uid}-floor)`} />

      {/* End bulkhead dead-end shaft */}
      <rect x="342" y="166" width="276" height="214" fill="#091017" stroke="#2f4356" strokeWidth="1.5" />
      <rect x="424" y="206" width="112" height="174" fill="#070d14" stroke="#253648" strokeWidth="1.2" />

      {/* Overhead steel ceiling ribs & wall structural joints */}
      <g stroke="#293d51" strokeWidth="1.2" fill="none">
        {ceilingRibs.map((rib, idx) => (
          <g key={idx}>
            <line x1={rib.xLeft} y1={rib.yTop} x2={rib.xRight} y2={rib.yTop} />
            <line x1={rib.xLeft} y1={rib.yTop} x2={rib.xLeft} y2={rib.yBotFloor} strokeOpacity="0.55" />
            <line x1={rib.xRight} y1={rib.yTop} x2={rib.xRight} y2={rib.yBotFloor} strokeOpacity="0.55" />
          </g>
        ))}
      </g>

      {/* Dual insulated acoustic pressure pipelines along upper-left wall */}
      <g stroke="#466078" strokeLinecap="round" fill="none">
        <line x1="0" y1="68" x2="342" y2="190" strokeWidth="6" />
        <line x1="0" y1="92" x2="342" y2="202" strokeWidth="4" stroke="#364c61" />
        {/* Clamps */}
        {[60, 140, 220, 290].map((cx) => {
          const t = cx / 342;
          return (
            <line
              key={cx}
              x1={cx}
              y1={64 + t * 122}
              x2={cx}
              y2={96 + t * 112}
              stroke="#6b86a0"
              strokeWidth="2.2"
            />
          );
        })}
      </g>

      {/* Overhead cable tray ladder */}
      <polygon points="390,0 570,0 508,166 452,166" fill="#0e1720" stroke="#2a3d4f" strokeWidth="1" />

      {/* 5 Recessed ceiling fluorescent troffers */}
      <polygon points="416,18 544,18 534,42 426,42" fill="#dbeafe" opacity="0.72" />
      <polygon points="434,64 526,64 519,82 441,82" fill="#bfdbfe" opacity="0.58" />
      <polygon
        points="448,104 512,104 507,118 453,118"
        fill={isAnomaly ? '#f87171' : '#bfdbfe'}
        opacity={isAnomaly ? 0.42 : 0.48}
      />
      <polygon points="458,134 502,134 498,144 462,144" fill="#93c5fd" opacity="0.34" />

      {/* Volumetric light spill cone from troffer #3 */}
      <polygon points="448,118 512,118 660,440 300,440" fill={`url(#${uid}-lightbeam)`} />

      {/* Central floor grated drainage trench */}
      <polygon points="452,380 508,380 562,540 398,540" fill="#0b131c" stroke="#253647" strokeWidth="1" />
      {[394, 412, 434, 460, 492, 526].map((dy) => {
        const u = (dy - 380) / 160;
        const hw = 28 + u * 54;
        return <line key={dy} x1={480 - hw} y1={dy} x2={480 + hw} y2={dy} stroke="#233446" strokeWidth="1.5" />;
      })}

      {/* 6 Receding Side Bulkhead Doors with B3-0412 in Foreground Right */}
      {/* Left doors: B3-0411 (foreground) & B3-0409 (mid) */}
      <g>
        <polygon points="88,104 202,152 202,448 88,498" fill="#131f2b" stroke="#3c546b" strokeWidth="2" />
        <polygon points="122,158 164,174 164,234 122,222" fill="#080f17" stroke="#476078" strokeWidth="1.2" />
        <circle cx="186" cy="286" r="3" fill="#22c55e" />

        <polygon points="246,168 304,192 304,400 246,426" fill="#101a24" stroke="#2f4356" strokeWidth="1.3" />
      </g>

      {/* Right doors: B3-0412 (foreground right!) & B3-0413 (mid right) */}
      <g>
        <polygon points="872,104 758,152 758,448 872,498" fill="#131f2b" stroke="#3f5770" strokeWidth="2.2" />
        <polygon points="838,158 796,174 796,234 838,222" fill="#080f17" stroke="#4c6680" strokeWidth="1.2" />
        <text
          x="816"
          y="264"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="13.5"
          fontWeight="700"
          fontFamily="Geist Mono, monospace"
        >
          B3-0412
        </text>
        <circle cx="774" cy="286" r="3.2" fill={isAnomaly ? '#ef4444' : '#22c55e'} />
        {/* Heavy steel door lever */}
        <line x1="774" y1="304" x2="796" y2="302" stroke="#9fb6cc" strokeWidth="2.8" strokeLinecap="round" />

        <polygon points="714,168 656,192 656,400 714,426" fill="#101a24" stroke="#2f4356" strokeWidth="1.3" />
      </g>

      {isAnomaly && (
        <g>
          {/* Specular flooded floor glaze reflecting overhead warning light */}
          <polygon points="342,380 618,380 860,540 100,540" fill={`url(#${uid}-terrazzo)`} />

          {/* Distinct wet barefoot/boot prints stopping sharply at B3-0412 */}
          {footprints.map((fp, idx) => (
            <g key={idx} transform={`translate(${fp.x}, ${fp.y}) rotate(${fp.rot})`}>
              <ellipse cx="0" cy="0" rx={fp.rx} ry={fp.ry} fill="#7dd3fc" fillOpacity="0.28" filter={`url(#${uid}-blur)`} />
              <ellipse cx="0" cy="0" rx={fp.rx * 0.68} ry={fp.ry * 0.56} fill="#38bdf8" fillOpacity="0.34" />
            </g>
          ))}

          {/* Shadowed standing figure at end bulkhead + inverted water reflection */}
          <g opacity="0.88">
            <path d="M 454 380 L 463 252 Q 480 236 497 252 L 506 380 Z" fill="#04070b" />
            <path d="M 468 238 C 468 214 492 214 492 238 C 490 250 470 250 468 238 Z" fill="#04070b" />
            {/* Stretched inverted silhouette reflection down flooded floor */}
            <path d="M 454 380 L 434 510 L 526 510 L 506 380 Z" fill="#04070b" opacity="0.46" filter={`url(#${uid}-blur)`} />
          </g>
        </g>
      )}
    </g>
  );
};
