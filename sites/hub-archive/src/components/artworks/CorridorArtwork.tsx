import React, { useId, useMemo } from 'react';

interface Props {
  className?: string;
}

/**
 * 2019 · 第七观测站 40.4317 MHz 深潜声学场 — Ultra-fine scientific instrument × 48-ribbon spatial silk wave × 24-blade iris SVG.
 */
export const CorridorArtwork: React.FC<Props> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  // 48 multi-harmonic silk wave filaments weaving with delicate moiré braiding
  const silkRibbons = useMemo(() => {
    const ribbons: Array<{ d: string; color: string; opacity: number; width: number }> = [];
    const count = 48;
    for (let i = 0; i < count; i++) {
      const k = i / (count - 1);
      const centered = k - 0.5;
      const isCrimson = i === 22 || i === 23 || i === 24;
      const baseAmp = 16 + (1 - Math.abs(centered) * 1.78) * 74;
      const yOffset = centered * 116;
      const phase = i * 0.165;
      let d = '';
      for (let x = 60; x <= 1140; x += 16) {
        const u = (x - 60) / 1080;
        const env = Math.pow(Math.sin(u * Math.PI), 1.4);
        const y =
          314 +
          yOffset * env +
          Math.sin(u * Math.PI * 3.6 + phase) * baseAmp * env +
          Math.cos(u * Math.PI * 7.2 - phase * 1.25) * (baseAmp * 0.28) * env +
          Math.sin(u * Math.PI * 11.0 + phase * 0.6) * (baseAmp * 0.08) * env;
        d += x === 60 ? `M ${x} ${y.toFixed(1)}` : ` L ${x} ${y.toFixed(1)}`;
      }
      ribbons.push({
        d,
        color: isCrimson ? '#d70015' : i % 5 === 0 ? '#38bdf8' : i % 2 === 0 ? '#0071e3' : '#1e40af',
        opacity: isCrimson ? 0.72 : 0.055 + (1 - Math.abs(centered) * 1.6) * 0.22,
        width: isCrimson ? 1.55 : 0.65 + (1 - Math.abs(centered)) * 0.65,
      });
    }
    return ribbons;
  }, []);

  // 360 micro-degree outer scientific radar ticks
  const outerRadarTicks = useMemo(() => {
    return Array.from({ length: 180 }, (_, i) => {
      const rad = (i * 2 * Math.PI) / 180;
      const isCard = i % 45 === 0;
      const isMajor = i % 15 === 0;
      const rIn = isCard ? 210 : isMajor ? 216 : 221;
      const rOut = 226;
      return {
        x1: 600 + Math.cos(rad) * rIn,
        y1: 314 + Math.sin(rad) * rIn,
        x2: 600 + Math.cos(rad) * rOut,
        y2: 314 + Math.sin(rad) * rOut,
        isMajor: isCard || isMajor,
      };
    });
  }, []);

  // 120 precision inner vernier azimuth ticks on brushed titanium collar
  const vernierTicks = useMemo(() => {
    return Array.from({ length: 120 }, (_, i) => {
      const rad = (i * 3 * Math.PI) / 180;
      const isMajor = i % 10 === 0;
      const isMid = i % 5 === 0;
      const rIn = isMajor ? 168 : isMid ? 174 : 178;
      const rOut = 185;
      return {
        x1: 600 + Math.cos(rad) * rIn,
        y1: 314 + Math.sin(rad) * rIn,
        x2: 600 + Math.cos(rad) * rOut,
        y2: 314 + Math.sin(rad) * rOut,
        major: isMajor,
      };
    });
  }, []);

  // 36 machined Allen hex-socket flange bolts
  const hexBolts = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => {
      const rad = (i * 10 * Math.PI) / 180;
      const cx = 600 + Math.cos(rad) * 151;
      const cy = 314 + Math.sin(rad) * 151;
      const hex = Array.from({ length: 6 }, (_, h) => {
        const a = (h * 60 * Math.PI) / 180;
        return `${(cx + Math.cos(a) * 2.1).toFixed(1)},${(cy + Math.sin(a) * 2.1).toFixed(1)}`;
      }).join(' ');
      return { cx, cy, hex };
    });
  }, []);

  // 4 heavy deep-sea water-tight dogging clamp latches at 45/135/225/315 deg
  const clampAngles = [45, 135, 225, 315];

  // 16 outer + 16 inner counter-angled precision optical iris shutter blades
  const irisAngles = useMemo(() => Array.from({ length: 16 }, (_, i) => i * 22.5), []);

  // Chladni / Lissajous acoustic standing-wave harmonic interference core curve
  const chladniPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 220;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const r = 24 + Math.sin(t * 7) * 10 + Math.cos(t * 11) * 4;
      const x = 600 + Math.cos(t) * r;
      const y = 314 + Math.sin(t) * r;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ') + ' Z';
  }, []);

  // Micro acoustic resonance glints scattered along the crimson harmonic crest
  const glints = useMemo(() => {
    return Array.from({ length: 38 }, (_, i) => {
      const u = (i + 0.5) / 38;
      const x = 140 + u * 920;
      const env = Math.pow(Math.sin(u * Math.PI), 1.4);
      const y =
        314 +
        Math.sin(u * Math.PI * 3.6 + 3.8) * 70 * env +
        Math.cos(u * Math.PI * 7.2 - 4.8) * 19 * env;
      return { cx: x, cy: y, r: i % 5 === 0 ? 2.1 : 1.15, op: 0.25 + env * 0.65 };
    });
  }, []);

  return (
    <svg
      className={`archival-svg svg-corridor ${className}`}
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="2019年第七观测站深潜声学场超精细科学制图矢量插画"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="49%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#f2f6fa" />
          <stop offset="100%" stopColor="#d8e2ee" />
        </radialGradient>
        <linearGradient id={`${uid}-tio`} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="26%" stopColor="#d7e0ea" />
          <stop offset="50%" stopColor="#f8fafc" />
          <stop offset="76%" stopColor="#aebbc9" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id={`${uid}-tii`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="46%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#f1f5f9" />
        </linearGradient>
        <radialGradient id={`${uid}-abyss`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.95" />
          <stop offset="26%" stopColor="#0071e3" stopOpacity="0.92" />
          <stop offset="62%" stopColor="#122038" />
          <stop offset="100%" stopColor="#070c17" />
        </radialGradient>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0071e3" stopOpacity="0.2" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="18" stdDeviation="20" floodColor="#1e293b" floodOpacity="0.18" />
        </filter>
        <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id={`${uid}-iris`}>
          <circle cx="600" cy="314" r="122" />
        </clipPath>
      </defs>

      {/* Luminous architectural studio ground */}
      <rect width="1200" height="640" fill={`url(#${uid}-bg)`} />

      {/* Precision polar radar meridians & logarithmic decibel contour rings */}
      <g stroke="#64748b" fill="none">
        {[226, 260, 298, 342, 392, 448].map((r, i) => (
          <circle
            key={r}
            cx="600"
            cy="314"
            r={r}
            strokeOpacity={0.14 - i * 0.017}
            strokeWidth="0.8"
            strokeDasharray={i % 2 === 1 ? '3 6' : undefined}
          />
        ))}
        {Array.from({ length: 12 }, (_, i) => {
          const rad = (i * 15 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={600 + Math.cos(rad) * 206}
              y1={314 + Math.sin(rad) * 206}
              x2={600 + Math.cos(rad) * 440}
              y2={314 + Math.sin(rad) * 440}
              strokeOpacity="0.075"
              strokeWidth="0.75"
            />
          );
        })}
        {outerRadarTicks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#475569"
            strokeOpacity={t.isMajor ? 0.42 : 0.16}
            strokeWidth={t.isMajor ? 1.15 : 0.65}
          />
        ))}
      </g>

      <circle cx="600" cy="314" r="286" fill={`url(#${uid}-aura)`} />

      {/* Background 24 braided harmonic silk ribbons */}
      <g className="svg-wave-float" fill="none" strokeLinecap="round">
        {silkRibbons.slice(0, 24).map((rb, idx) => (
          <path key={idx} d={rb.d} stroke={rb.color} strokeOpacity={rb.opacity} strokeWidth={rb.width} />
        ))}
      </g>

      {/* Machined Multi-Tier Deep-Sea Bathysphere Acoustic Bulkhead Portal */}
      <g filter={`url(#${uid}-shadow)`}>
        <circle cx="600" cy="314" r="198" fill={`url(#${uid}-tio)`} stroke="#cbd5e1" strokeWidth="1.2" />
        <circle cx="600" cy="314" r="186" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.8" />
        <circle cx="600" cy="314" r="165" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1" />
        <circle cx="600" cy="314" r="136" fill={`url(#${uid}-tii)`} />
      </g>

      {/* 120 precision inner vernier azimuth graduations */}
      <g>
        {vernierTicks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.major ? '#1d1d1f' : '#64748b'}
            strokeOpacity={t.major ? 0.8 : 0.36}
            strokeWidth={t.major ? 1.45 : 0.75}
          />
        ))}
      </g>

      {/* 36 machined Allen hex-socket flange bolts */}
      <g>
        {hexBolts.map((b, idx) => (
          <g key={idx}>
            <circle cx={b.cx} cy={b.cy} r="4.3" fill="#dce4ee" stroke="#64748b" strokeWidth="0.85" />
            <polygon points={b.hex} fill="#475569" opacity="0.72" />
          </g>
        ))}
      </g>

      {/* 4 heavy articulated water-tight dogging clamp latches */}
      <g>
        {clampAngles.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 600 314)`}>
            <rect
              x="588"
              y="108"
              width="24"
              height="38"
              rx="6"
              fill={`url(#${uid}-tio)`}
              stroke="#64748b"
              strokeWidth="1.1"
            />
            <rect x="594" y="114" width="12" height="10" rx="2.5" fill="#475569" opacity="0.75" />
            <circle cx="600" cy="136" r="3.4" fill="#94a3b8" stroke="#475569" strokeWidth="0.8" />
          </g>
        ))}
      </g>

      {/* Dual-Layer 32-Blade Mechanical Iris & Glowing Chladni Standing-Wave Core */}
      <g clipPath={`url(#${uid}-iris)`}>
        <circle cx="600" cy="314" r="122" fill={`url(#${uid}-abyss)`} />

        {/* Outer layer: 16 deep brushed-titanium shutter blades */}
        <g>
          {irisAngles.map((deg) => (
            <path
              key={`o-${deg}`}
              d="M 600 186 A 128 128 0 0 1 704 238 L 638 286 A 48 48 0 0 0 584 268 Z"
              transform={`rotate(${deg} 600 314)`}
              fill="#111b2c"
              fillOpacity="0.88"
              stroke="#475569"
              strokeWidth="0.95"
            />
          ))}
        </g>

        {/* Inner counter-rotated layer: 16 chamfered anodized-cobalt micro-blades */}
        <g>
          {irisAngles.map((deg) => (
            <path
              key={`i-${deg}`}
              d="M 600 226 A 88 88 0 0 1 674 266 L 626 296 A 34 34 0 0 0 590 282 Z"
              transform={`rotate(${deg + 11} 600 314)`}
              fill="#172844"
              fillOpacity="0.76"
              stroke="#38bdf8"
              strokeOpacity="0.34"
              strokeWidth="0.8"
            />
          ))}
        </g>

        {/* Glowing central Chladni acoustic standing-wave harmonic mandala */}
        <circle cx="600" cy="314" r="52" fill="#0071e3" opacity="0.42" filter={`url(#${uid}-glow)`} />
        <path d={chladniPath} fill="none" stroke="#7dd3fc" strokeWidth="1.25" strokeOpacity="0.85" />
        <path
          d={chladniPath}
          transform="translate(600 314) rotate(25) scale(0.74) translate(-600 -314)"
          fill="none"
          stroke="#ffffff"
          strokeWidth="0.95"
          strokeOpacity="0.75"
        />
        <circle cx="600" cy="314" r="38" fill="none" stroke="#bae6fd" strokeWidth="1" strokeDasharray="2 3" strokeOpacity="0.7" />
        <circle cx="600" cy="314" r="14" fill="none" stroke="#ff3b30" strokeWidth="1.3" className="svg-ripple-pulse" />
        <circle cx="600" cy="314" r="5" fill="#ffffff" />
      </g>

      {/* Specular machined rim around iris glass */}
      <circle cx="600" cy="314" r="122" fill="none" stroke="#ffffff" strokeOpacity="0.72" strokeWidth="1.6" />

      {/* Foreground 24 braided harmonic silk ribbons + acoustic shimmer glints */}
      <g className="svg-wave-float" fill="none" strokeLinecap="round">
        {silkRibbons.slice(24).map((rb, idx) => (
          <path key={idx} d={rb.d} stroke={rb.color} strokeOpacity={rb.opacity} strokeWidth={rb.width} />
        ))}
      </g>
      <g fill="#ffffff">
        {glints.map((g, idx) => (
          <circle key={idx} cx={g.cx} cy={g.cy} r={g.r} opacity={g.op} />
        ))}
      </g>

      {/* Crisp engraved scientific degree callouts */}
      <g
        fill="#475569"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="Geist Mono, Consolas, monospace"
        textAnchor="middle"
      >
        <text x="600" y="76" letterSpacing="3">
          B3-0412 · 40.4317 MHz
        </text>
        <text x="352" y="318">270°</text>
        <text x="848" y="318">090°</text>
      </g>
    </svg>
  );
};
