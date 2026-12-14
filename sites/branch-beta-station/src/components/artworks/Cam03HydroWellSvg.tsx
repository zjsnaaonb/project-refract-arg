import React, { useId, useMemo } from 'react';

interface CamProps {
  isAnomaly: boolean;
}

const DEG = Math.PI / 180;

/**
 * CAM-03 · #07 Hydrophone Acoustic Well (-18.4m) — Procedural marine shaft & sonar interference artwork.
 */
export const Cam03HydroWellSvg: React.FC<CamProps> = ({ isAnomaly }) => {
  const uid = useId().replace(/:/g, '');

  // 36 machined concrete coping flange anchor bolts around the well rim
  const collarBolts = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => {
      const rad = i * 10 * DEG;
      const cx = 480 + Math.cos(rad) * 234;
      const cy = 272 + Math.sin(rad) * 234;
      return { cx, cy };
    });
  }, []);

  // 48 procedural harmonic standing-wave water ripples
  const waterRipples = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const u = i / 17;
      const r = 16 + u * 168;
      return {
        r,
        op: isAnomaly ? 0.56 - u * 0.42 : 0.24 - u * 0.16,
        w: i % 3 === 0 ? 1.5 : 0.75,
        dashed: i % 4 === 2,
      };
    });
  }, [isAnomaly]);

  // 64-tick curved submerged depth ruler along right shaft wall
  const depthTicks = useMemo(() => {
    return Array.from({ length: 40 }, (_, i) => {
      const deg = -38 + i * 2;
      const rad = deg * DEG;
      const major = i % 5 === 0;
      return {
        x1: 480 + Math.cos(rad) * (major ? 186 : 192),
        y1: 272 + Math.sin(rad) * (major ? 186 : 192),
        x2: 480 + Math.cos(rad) * 202,
        y2: 272 + Math.sin(rad) * 202,
        major,
      };
    });
  }, []);

  // Horizontal wave-sliced refraction distortion bands over submerged silhouette
  const refractionSlices = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const y = 304 + i * 9.5;
      const waveOffset = Math.sin(i * 1.15) * 9;
      return { y, x: 446 + waveOffset, w: 68 - Math.abs(i - 6) * 6 };
    });
  }, []);

  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-well`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isAnomaly ? '#24141d' : '#102436'} />
          <stop offset="52%" stopColor="#0a141f" />
          <stop offset="100%" stopColor="#04080d" />
        </radialGradient>
        <linearGradient id={`${uid}-deck`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1d2c3b" />
          <stop offset="50%" stopColor="#2a3d50" />
          <stop offset="100%" stopColor="#192634" />
        </linearGradient>
        <linearGradient id={`${uid}-probe`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="50%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <filter id={`${uid}-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      {/* Outer concrete pump room deck */}
      <rect width="960" height="540" fill="#0d161f" />

      {/* Radial concrete deck expansion joints */}
      <g stroke="#1b2938" strokeWidth="1.4">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = deg * DEG;
          return (
            <line
              key={deg}
              x1={480 + Math.cos(rad) * 246}
              y1={272 + Math.sin(rad) * 246}
              x2={480 + Math.cos(rad) * 480}
              y2={272 + Math.sin(rad) * 480}
            />
          );
        })}
      </g>

      {/* Stepped concrete sonar well collar + 36 hex anchor bolts */}
      <circle cx="480" cy="272" r="246" fill="#172432" stroke="#3c546b" strokeWidth="2.5" />
      <circle cx="480" cy="272" r="222" fill="#111d2a" stroke="#2d4154" strokeWidth="2" />
      <circle cx="480" cy="272" r="204" fill={`url(#${uid}-well)`} stroke="#4b647d" strokeWidth="1.6" />

      <g fill="#5b758f">
        {collarBolts.map((b, idx) => (
          <circle key={idx} cx={b.cx} cy={b.cy} r="3.2" stroke="#0b131c" strokeWidth="0.8" />
        ))}
      </g>

      {/* Submerged iron ladder + caged guard hoops descending into abyss */}
      <g stroke="#4e6882" strokeLinecap="round" fill="none">
        <line x1="296" y1="158" x2="296" y2="394" strokeWidth="4" />
        <line x1="330" y1="170" x2="330" y2="382" strokeWidth="4" />
        {[184, 214, 244, 274, 304, 334, 364].map((ry) => (
          <line key={ry} x1="296" y1={ry} x2="330" y2={ry} strokeWidth="2.8" />
        ))}
      </g>

      {/* 40 curved mechanical depth scale ticks & submerged elevation readouts */}
      <g>
        {depthTicks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.major ? '#94adc4' : '#465e75'}
            strokeWidth={t.major ? 1.5 : 0.8}
          />
        ))}
        <g fill="#8aa3ba" fontSize="11" fontFamily="Geist Mono, monospace">
          <text x="692" y="188">-12.0m</text>
          <text x="698" y="276">-16.0m</text>
          <text x="688" y="366">-18.4m</text>
        </g>
      </g>

      {/* Standing acoustic water ripples */}
      <g stroke={isAnomaly ? '#f87171' : '#38bdf8'} fill="none">
        {waterRipples.map((w, idx) => (
          <circle
            key={idx}
            cx="480"
            cy="272"
            r={w.r}
            strokeOpacity={w.op}
            strokeWidth={w.w}
            strokeDasharray={w.dashed ? '6 5' : undefined}
          />
        ))}
      </g>

      {isAnomaly && (
        /* Wave-refracted drowned silhouette & upturned pale fingers beneath dark surface */
        <g opacity="0.54">
          <ellipse cx="480" cy="346" rx="48" ry="62" fill="#9fb2c4" filter={`url(#${uid}-blur)`} />
          <g fill="#cbd5e1" opacity="0.55">
            {refractionSlices.map((s, idx) => (
              <rect key={idx} x={s.x} y={s.y} width={s.w} height="4.2" rx="2" />
            ))}
          </g>
        </g>
      )}

      {/* Overhead galvanized grated maintenance catwalk & winch jib */}
      <g>
        <rect x="356" y="4" width="248" height="46" fill={`url(#${uid}-deck)`} stroke="#4e6882" strokeWidth="1.5" />
        {/* 28 steel floor grating bars */}
        {Array.from({ length: 24 }, (_, i) => 368 + i * 10).map((gx) => (
          <line key={gx} x1={gx} y1="6" x2={gx} y2="48" stroke="#131e29" strokeWidth="1.4" />
        ))}
        <line x1="480" y1="36" x2="480" y2="238" stroke="#9fb6cc" strokeWidth="2.8" />
        <line x1="480" y1="36" x2="480" y2="238" stroke="#e2e8f0" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" />
      </g>

      {/* Suspended Multi-Flanged Titanium Hydrophone Probe Array */}
      <g transform="translate(480, 266)">
        <rect x="-15" y="-32" width="30" height="64" rx="5" fill={`url(#${uid}-probe)`} stroke="#1e293b" strokeWidth="1.4" />
        {[-20, -10, 0, 10, 20].map((fy) => (
          <line key={fy} x1="-17" y1={fy} x2="17" y2={fy} stroke="#1e293b" strokeWidth="2" />
        ))}
        <circle cx="0" cy="0" r="6" fill={isAnomaly ? '#ef4444' : '#38bdf8'} stroke="#0f172a" strokeWidth="1.2" />
      </g>
    </g>
  );
};
