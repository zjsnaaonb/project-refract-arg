import React, { useId, useMemo } from 'react';

interface CamProps {
  isAnomaly: boolean;
}

const DEG = Math.PI / 180;

/**
 * CAM-04 · B3 North Pressure Airlock Bulkhead (#04) — Procedural submarine hatch & condensation forensics artwork.
 */
export const Cam04AirlockSvg: React.FC<CamProps> = ({ isAnomaly }) => {
  const uid = useId().replace(/:/g, '');

  // 32 heavy flange bolts encircling the circular bulkhead hatch
  const flangeBolts = useMemo(() => {
    return Array.from({ length: 32 }, (_, i) => {
      const rad = i * 11.25 * DEG;
      return {
        cx: 480 + Math.cos(rad) * 184,
        cy: 274 + Math.sin(rad) * 184,
      };
    });
  }, []);

  // 16 recessed studs on quartz observation viewport
  const glassStuds = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const rad = i * 22.5 * DEG;
      return {
        cx: 480 + Math.cos(rad) * 108,
        cy: 274 + Math.sin(rad) * 108,
      };
    });
  }, []);

  // 60 analog Bourdon pressure dial ticks
  const dialTicks = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const rad = (-225 + i * 5.6) * DEG;
      const major = i % 6 === 0;
      return {
        x1: Math.cos(rad) * (major ? 29 : 33),
        y1: Math.sin(rad) * (major ? 29 : 33),
        x2: Math.cos(rad) * 38,
        y2: Math.sin(rad) * 38,
        major,
      };
    });
  }, []);

  // 42 fine condensation droplets & gravity water trails across viewport glass
  const droplets = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => {
      const a = (i * 137.5) * DEG;
      const r = 18 + (i % 7) * 10.5;
      const cx = 480 + Math.cos(a) * r;
      const cy = 274 + Math.sin(a) * r;
      return { cx, cy, r: 0.9 + (i % 3) * 0.5, streak: i % 5 === 0 };
    });
  }, []);

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-bulk`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#263747" />
          <stop offset="50%" stopColor="#182430" />
          <stop offset="100%" stopColor="#0f1821" />
        </linearGradient>
        <linearGradient id={`${uid}-hatch`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#485e73" />
          <stop offset="48%" stopColor="#253545" />
          <stop offset="100%" stopColor="#141f29" />
        </linearGradient>
        <radialGradient id={`${uid}-glass`} cx="46%" cy="42%" r="55%">
          <stop offset="0%" stopColor={isAnomaly ? '#243445' : '#0f1c29'} />
          <stop offset="65%" stopColor="#081018" />
          <stop offset="100%" stopColor="#04080d" />
        </radialGradient>
        <radialGradient id={`${uid}-beacon`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isAnomaly ? '#ef4444' : '#38bdf8'} stopOpacity="0.45" />
          <stop offset="100%" stopColor="#091119" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-fog`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
        <clipPath id={`${uid}-porthole`}>
          <circle cx="480" cy="274" r="96" />
        </clipPath>
      </defs>

      {/* Riveted steel bulkhead armor plates */}
      <rect width="960" height="540" fill={`url(#${uid}-bulk)`} />
      <g stroke="#0c141c" strokeWidth="2" opacity="0.7">
        <line x1="210" y1="0" x2="210" y2="540" />
        <line x1="750" y1="0" x2="750" y2="540" />
        <line x1="0" y1="180" x2="960" y2="180" />
        <line x1="0" y1="360" x2="960" y2="360" />
      </g>

      {/* Recessed vertical airlock steel jamb with twin hydraulic cylinders & braided pressure hoses */}
      <rect x="234" y="28" width="492" height="484" rx="22" fill="#172431" stroke="#445c73" strokeWidth="3" />
      <rect x="252" y="46" width="456" height="448" rx="14" fill="none" stroke="#2c3f52" strokeWidth="1.5" />

      {/* Left vertical hydraulic ram & flexible pressure conduit */}
      <g>
        <rect x="120" y="90" width="22" height="320" rx="4" fill="#2f4254" stroke="#5b748d" strokeWidth="1.4" />
        <rect x="125" y="130" width="12" height="190" fill="#6d86a0" />
        <path d="M 131 116 Q 174 86 234 118" fill="none" stroke="#647d96" strokeWidth="5.5" />
        <path d="M 131 116 Q 174 86 234 118" fill="none" stroke="#9fb6cc" strokeWidth="1.6" strokeDasharray="3 3" />
      </g>

      {/* Strobe warning beacon & 60-tick analog Bourdon pressure dial on right bulkhead */}
      <g transform="translate(816, 176)">
        <circle r="46" fill="#0d161f" stroke="#5b748d" strokeWidth="3" />
        <path d="M 18 -34 A 38 38 0 0 1 36 16" fill="none" stroke="#ef4444" strokeWidth="4" strokeOpacity="0.65" />
        {dialTicks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.major ? '#cbd5e1' : '#647d96'}
            strokeWidth={t.major ? 1.5 : 0.8}
          />
        ))}
        <line
          x1="0"
          y1="0"
          x2={isAnomaly ? 26 : -20}
          y2={isAnomaly ? -12 : -18}
          stroke={isAnomaly ? '#ef4444' : '#5eead4'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle r="5" fill="#cbd5e1" />
        <text y="24" textAnchor="middle" fill="#8ca3ba" fontSize="9" fontFamily="Geist Mono, monospace">
          {isAnomaly ? '3.9 BAR' : '1.1 BAR'}
        </text>
      </g>

      {/* Emergency beacon dome above dial */}
      <g transform="translate(816, 86)">
        <circle r="48" fill={`url(#${uid}-beacon)`} />
        <circle r="13" fill={isAnomaly ? '#ef4444' : '#38bdf8'} stroke="#0f172a" strokeWidth="2" />
      </g>

      {/* Main Circular Submarine Door Flange & 32 Bolts */}
      <circle cx="480" cy="274" r="198" fill={`url(#${uid}-hatch)`} stroke="#6d86a0" strokeWidth="3.5" />
      <circle cx="480" cy="274" r="168" fill="#1b2936" stroke="#3c5268" strokeWidth="2" />
      <g fill="#7c96b0" stroke="#0d151e" strokeWidth="0.9">
        {flangeBolts.map((b, i) => (
          <circle key={i} cx={b.cx} cy={b.cy} r="3.6" />
        ))}
      </g>

      {/* Quartz Observation Viewport & 16 Recessed Flange Studs */}
      <circle cx="480" cy="274" r="118" fill="#2c3f52" stroke="#7c96b0" strokeWidth="2.5" />
      <g fill="#9fb6cc">
        {glassStuds.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r="2.8" />
        ))}
      </g>

      <g clipPath={`url(#${uid}-porthole)`}>
        <circle cx="480" cy="274" r="96" fill={`url(#${uid}-glass)`} />

        {isAnomaly ? (
          <g>
            {/* Heavy icy external mist & looming figure shoulder/head contour right outside porthole */}
            <circle cx="480" cy="274" r="96" fill="#bae6fd" fillOpacity="0.14" filter={`url(#${uid}-fog)`} />
            <path d="M 412 372 Q 422 288 476 282 Q 528 288 542 372 Z" fill="#04070c" opacity="0.72" filter={`url(#${uid}-fog)`} />
            <ellipse cx="476" cy="242" rx="28" ry="34" fill="#04070c" opacity="0.65" filter={`url(#${uid}-fog)`} />

            {/* Realistic smeared condensation handprints & vertical finger drag marks */}
            <g fill="#e2e8f0" opacity="0.46" filter={`url(#${uid}-fog)`}>
              <ellipse cx="486" cy="296" rx="22" ry="26" />
              <ellipse cx="458" cy="252" rx="4.5" ry="16" transform="rotate(-14 458 252)" />
              <ellipse cx="474" cy="242" rx="4.5" ry="20" transform="rotate(-4 474 242)" />
              <ellipse cx="492" cy="244" rx="4.5" ry="19" transform="rotate(6 492 244)" />
              <ellipse cx="508" cy="255" rx="4" ry="15" transform="rotate(14 508 255)" />
              <ellipse cx="448" cy="298" rx="5" ry="13" transform="rotate(-38 448 298)" />
            </g>
            <g stroke="#cbd5e1" strokeOpacity="0.3" strokeWidth="3.5" strokeLinecap="round">
              <line x1="460" y1="264" x2="454" y2="338" />
              <line x1="476" y1="258" x2="473" y2="342" />
              <line x1="494" y1="260" x2="494" y2="338" />
            </g>
          </g>
        ) : null}

        {/* Glass condensation droplets & gravity drips */}
        <g fill="#bae6fd" stroke="#bae6fd">
          {droplets.map((d, i) => (
            <g key={i} opacity={isAnomaly ? 0.45 : 0.22}>
              <circle cx={d.cx} cy={d.cy} r={d.r} stroke="none" />
              {d.streak && <line x1={d.cx} y1={d.cy} x2={d.cx} y2={d.cy + 14} strokeWidth="0.7" />}
            </g>
          ))}
        </g>

        {/* Glass top-left specular bevel catchlight */}
        <path d="M 402 224 A 86 86 0 0 1 552 216" fill="none" stroke="#ffffff" strokeOpacity="0.24" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Quartz ring rim */}
      <circle cx="480" cy="274" r="96" fill="none" stroke="#8aa3ba" strokeWidth="4" />

      {/* 6-Spoke Machined Steel Airlock Dogging Handwheel below viewport */}
      <g transform="translate(342, 392)">
        <circle r="38" fill="none" stroke="#647d96" strokeWidth="7" />
        <circle r="38" fill="none" stroke="#9fb6cc" strokeWidth="1.5" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="0"
            x2={Math.cos(deg * DEG) * 35}
            y2={Math.sin(deg * DEG) * 35}
            stroke="#5b748d"
            strokeWidth="4.5"
          />
        ))}
        <circle r="10" fill="#9fb6cc" stroke="#1e293b" strokeWidth="2" />
      </g>
    </g>
  );
};
