import React, { useId, useMemo } from 'react';

interface Props {
  className?: string;
}

/** Generate a true involute-style toothed mechanical gear path centered at (0, 0). */
function makeGearPath(teeth: number, rOuter: number, rRoot: number): string {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.8;
    pts.push(
      `${i === 0 ? 'M' : 'L'} ${(Math.cos(a0) * rRoot).toFixed(2)} ${(Math.sin(a0) * rRoot).toFixed(2)}`,
      `L ${(Math.cos(a1) * rRoot).toFixed(2)} ${(Math.sin(a1) * rRoot).toFixed(2)}`,
      `L ${(Math.cos(a2) * rOuter).toFixed(2)} ${(Math.sin(a2) * rOuter).toFixed(2)}`,
      `L ${(Math.cos(a3) * rOuter).toFixed(2)} ${(Math.sin(a3) * rOuter).toFixed(2)}`,
      `L ${(Math.cos(a4) * rRoot).toFixed(2)} ${(Math.sin(a4) * rRoot).toFixed(2)}`,
    );
  }
  return pts.join(' ') + ' Z';
}

/** Generate a fine Archimedean coiled Breguet hairspring spiral centered at (0, 0). */
function makeSpiralPath(turns: number, rMax: number): string {
  const steps = turns * 42;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = u * turns * Math.PI * 2;
    const r = 3.2 + u * (rMax - 3.2);
    pts.push(`${i === 0 ? 'M' : 'L'} ${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`);
  }
  return pts.join(' ');
}

/**
 * 2026 · 03:17 折光天体仪与陀飞轮镂空机芯 — Grand complication 5-gear skeleton tourbillon watch × 32-filament optical dispersion SVG.
 */
export const RefractPrismArtwork: React.FC<Props> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  // 360-degree outer precision astrolabe micro-graduations (every 1.5 deg = 240 ticks)
  const astrolabeTicks = useMemo(() => {
    return Array.from({ length: 240 }, (_, i) => {
      const rad = (i * 1.5 * Math.PI) / 180;
      const card = i % 60 === 0;
      const major = i % 20 === 0;
      const mid = i % 10 === 0;
      const r1 = card ? 210 : major ? 216 : mid ? 221 : 224;
      const r2 = 229;
      return {
        x1: 600 + Math.cos(rad) * r1,
        y1: 312 + Math.sin(rad) * r1,
        x2: 600 + Math.cos(rad) * r2,
        y2: 312 + Math.sin(rad) * r2,
        major: card || major,
      };
    });
  }, []);

  // Faint celestial observatory background starfield pinpoints
  const stars = useMemo(() => {
    return Array.from({ length: 64 }, (_, i) => ({
      cx: ((i * 211 + 37) % 1140) + 30,
      cy: ((i * 131 + 29) % 580) + 30,
      r: i % 9 === 0 ? 1.45 : 0.75,
      op: 0.14 + (i % 5) * 0.1,
    }));
  }, []);

  // 32 gossamer-fine feathered spectral dispersion filaments emerging flush from the exact sloped right face AC of the equilateral prism
  // Equilateral prism: A(424, 207.1), B(308, 408), C(540, 408) -> side s = 232, height h = 200.92 (exact 60 deg)
  const spectralFilaments = useMemo(() => {
    const palette = [
      '#f87171',
      '#ef4444',
      '#fb923c',
      '#fdba74',
      '#fef08a',
      '#fde047',
      '#86efac',
      '#5eead4',
      '#38bdf8',
      '#60a5fa',
      '#818cf8',
      '#a78bfa',
      '#c084fc',
    ];
    return Array.from({ length: 32 }, (_, i) => {
      const u = i / 31;
      const tFace = 0.45 + u * 0.26; // Exact parameter along right face AC (0.45 -> 0.71)
      const xStart = 424 + 116 * tFace;
      const yStart = 207.1 + 200.9 * tFace;
      const yEnd = 152 + u * 376;
      const ctrlX = xStart + (1150 - xStart) * 0.44;
      const ctrlY = yStart + (yEnd - yStart) * 0.42;
      const color = palette[Math.min(palette.length - 1, Math.floor(u * palette.length))]!;
      return {
        d: `M ${xStart.toFixed(1)} ${yStart.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} 1150 ${yEnd.toFixed(1)}`,
        color,
        width: i % 4 === 0 ? 1.65 : 0.78,
        opacity: 0.16 + Math.sin(u * Math.PI) * 0.56,
      };
    });
  }, []);

  // 120 fine radial sunray guilloché dial lines
  const sunrayLines = useMemo(() => {
    return Array.from({ length: 120 }, (_, i) => {
      const rad = (i * 3 * Math.PI) / 180;
      return {
        x1: Math.cos(rad) * 24,
        y1: Math.sin(rad) * 24,
        x2: Math.cos(rad) * 119,
        y2: Math.sin(rad) * 119,
      };
    });
  }, []);

  // 240 precision quarter-second watch track ticks + 12 applied faceted indices
  const dialTicks = useMemo(() => {
    return Array.from({ length: 240 }, (_, i) => {
      const rad = (i * 1.5 * Math.PI) / 180;
      const isQuarter = i % 60 === 0;
      const isHour = i % 20 === 0;
      const isMin = i % 4 === 0;
      const rOut = 117;
      const rIn = isQuarter ? 96 : isHour ? 101 : isMin ? 110 : 114;
      return {
        x1: Math.sin(rad) * rIn,
        y1: -Math.cos(rad) * rIn,
        x2: Math.sin(rad) * rOut,
        y2: -Math.cos(rad) * rOut,
        isQuarter,
        isHour,
        isMin,
      };
    });
  }, []);

  // 5-gear true toothed mechanical train + 7-turn Breguet hairspring + 16 balance poising screws
  const barrelGear = useMemo(() => makeGearPath(36, 40, 35.5), []);
  const centerGear = useMemo(() => makeGearPath(28, 30, 26), []);
  const thirdGear = useMemo(() => makeGearPath(20, 21, 17.8), []);
  const escapeGear = useMemo(() => makeGearPath(15, 16, 12.6), []);
  const balanceRimScrews = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const rad = (i * 22.5 * Math.PI) / 180;
      return { x: Math.cos(rad) * 24.5, y: Math.sin(rad) * 24.5 };
    });
  }, []);
  const hairspring = useMemo(() => makeSpiralPath(7, 19.5), []);

  return (
    <svg
      className={`archival-svg svg-refract ${className}`}
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="03:17 折光天体仪与五轮陀飞轮镂空机械腕表超精细矢量插画"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="46%" cy="46%" r="72%">
          <stop offset="0%" stopColor="#1f2e4b" />
          <stop offset="46%" stopColor="#101828" />
          <stop offset="100%" stopColor="#060911" />
        </radialGradient>
        <linearGradient id={`${uid}-ti`} x1="10%" y1="8%" x2="90%" y2="92%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="20%" stopColor="#94a3b8" />
          <stop offset="44%" stopColor="#f1f5f9" />
          <stop offset="70%" stopColor="#475569" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#d4a353" />
          <stop offset="100%" stopColor="#855a1c" />
        </linearGradient>
        <linearGradient id={`${uid}-steel`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f1f5f9" />
          <stop offset="48%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <radialGradient id={`${uid}-dial`} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="62%" stopColor="#0d1424" />
          <stop offset="100%" stopColor="#050810" />
        </radialGradient>
        <linearGradient id={`${uid}-pl`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
          <stop offset="42%" stopColor="#7dd3fc" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`${uid}-pr`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.38" />
        </linearGradient>
        <linearGradient id={`${uid}-in`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="62%" stopColor="#e0f2fe" stopOpacity="0.74" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${uid}-sap`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.26" />
          <stop offset="38%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-cglow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="30%" stopColor="#38bdf8" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
        {/* Côtes de Genève subtle Geneva stripe pattern for mechanical mainplate */}
        <pattern id={`${uid}-geneva`} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="6" height="12" fill="#1e293b" fillOpacity="0.35" />
          <rect x="6" width="6" height="12" fill="#0f172a" fillOpacity="0.5" />
        </pattern>
        <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id={`${uid}-drop`} x="-20%" y="-20%" width="150%" height="150%">
          <feDropShadow dx="1" dy="4" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.72" />
        </filter>
        <clipPath id={`${uid}-skel`}>
          <circle cx="-22" cy="14" r="56" />
        </clipPath>
      </defs>

      {/* Deep observatory sapphire-obsidian studio ground */}
      <rect width="1200" height="640" fill={`url(#${uid}-bg)`} />

      {/* Faint starfield pinpoints */}
      <g fill="#e2e8f0">
        {stars.map((s, idx) => (
          <circle key={idx} cx={s.cx} cy={s.cy} r={s.r} opacity={s.op} />
        ))}
      </g>

      {/* 240-tick precision celestial astrolabe calibration rings & elliptical orbital meridians */}
      <g>
        <circle cx="600" cy="312" r="229" fill="none" stroke="#94a3b8" strokeOpacity="0.18" strokeWidth="0.9" />
        <circle cx="600" cy="312" r="272" fill="none" stroke="#94a3b8" strokeOpacity="0.08" strokeWidth="0.85" strokeDasharray="3 7" />
        <ellipse cx="600" cy="312" rx="340" ry="136" transform="rotate(-14 600 312)" fill="none" stroke="#38bdf8" strokeOpacity="0.08" strokeWidth="0.9" />
        {astrolabeTicks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#cbd5e1"
            strokeOpacity={t.major ? 0.36 : 0.12}
            strokeWidth={t.major ? 1.15 : 0.6}
          />
        ))}
      </g>

      {/* Razor-bright incoming incident light beam hitting exact point P_in(359.0, 319.6) on left face AB */}
      <line x1="60" y1="358" x2="359" y2="319.6" stroke="#7dd3fc" strokeWidth="14" strokeOpacity="0.22" filter={`url(#${uid}-glow)`} />
      <line x1="60" y1="358" x2="359" y2="319.6" stroke={`url(#${uid}-in)`} strokeWidth="3.1" strokeLinecap="round" />

      {/* 32 Gossamer-Fine Feathered Spectral Dispersion Filaments */}
      <g className="svg-beam-pulse" fill="none" strokeLinecap="round">
        {spectralFilaments.map((f, idx) => (
          <path key={idx} d={f.d} stroke={f.color} strokeOpacity={f.opacity} strokeWidth={f.width} />
        ))}
      </g>

      {/* Precision 60°-60°-60° Equilateral Optical Crystal Prism: A(424,207.1) B(308,408) C(540,408), Centroid G(424,341) */}
      <g>
        {/* Three true symmetrical crystal facets meeting cleanly at geometric centroid G(424, 341) */}
        <polygon points="424,207.1 308,408 424,341" fill={`url(#${uid}-pl)`} />
        <polygon points="424,207.1 540,408 424,341" fill={`url(#${uid}-pr)`} />
        <polygon points="308,408 540,408 424,341" fill="#ffffff" opacity="0.09" />

        {/* Subtle inner equilateral glass wall thickness bevel (scaled 0.89 around centroid G) */}
        <polygon
          points="424,221.8 320.8,400.6 527.2,400.6"
          fill="none"
          stroke="#bae6fd"
          strokeOpacity="0.18"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* Exact internal optical dispersion beam fan flush with left entry P_in and right sloped exit face AC */}
        <polygon points="359,319.6 476.2,297.5 506.4,349.7" fill="#ffffff" opacity="0.2" />
        <polygon points="359,319.6 476.2,297.5 491.3,323.6" fill="#fef08a" opacity="0.12" />
        <polygon points="359,319.6 491.3,323.6 506.4,349.7" fill="#38bdf8" opacity="0.14" />

        {/* Symmetrical internal centroid ridge lines */}
        <line x1="424" y1="207.1" x2="424" y2="341" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1" />
        <line x1="308" y1="408" x2="424" y2="341" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="0.95" />
        <line x1="540" y1="408" x2="424" y2="341" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="0.95" />

        {/* Crisp optical bevel outer contour */}
        <polygon
          points="424,207.1 308,408 540,408"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.78"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />

        {/* Exact left-surface refraction impact point & subtle right-surface dispersion glint */}
        <circle cx="359" cy="319.6" r="24" fill={`url(#${uid}-cglow)`} />
        <circle cx="359" cy="319.6" r="3.8" fill="#ffffff" />
        <line
          x1="476.2"
          y1="297.5"
          x2="506.4"
          y2="349.7"
          stroke="#ffffff"
          strokeOpacity="0.65"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      {/* Swiss Haute Horlogerie Grand Complication Tourbillon Watch (Centered at 726, 312) */}
      <g transform="translate(726, 312)">
        {/* Sculpted beveled titanium lugs + stitched carbon-weave strap */}
        <path d="M -66 -118 L -50 -168 L -30 -168 L -38 -126 Z" fill={`url(#${uid}-ti)`} />
        <path d="M 66 -118 L 50 -168 L 30 -168 L 38 -126 Z" fill={`url(#${uid}-ti)`} />
        <path d="M -66 118 L -50 168 L -30 168 L -38 126 Z" fill={`url(#${uid}-ti)`} />
        <path d="M 66 118 L 50 168 L 30 168 L 38 126 Z" fill={`url(#${uid}-ti)`} />
        <g opacity="0.86">
          <rect x="-42" y="-182" width="84" height="40" rx="4" fill="#141a26" />
          <rect x="-42" y="142" width="84" height="40" rx="4" fill="#141a26" />
          <line x1="-34" y1="-178" x2="-34" y2="-146" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="34" y1="-178" x2="34" y2="-146" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="-34" y1="146" x2="-34" y2="178" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="34" y1="146" x2="34" y2="178" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
        </g>

        {/* Dual Chronograph Pusher Buttons at 2 & 4 o'clock */}
        <g transform="rotate(-30) translate(139, 0)">
          <rect x="-4" y="-9" width="14" height="18" rx="3" fill={`url(#${uid}-ti)`} stroke="#475569" strokeWidth="0.9" />
        </g>
        <g transform="rotate(30) translate(139, 0)">
          <rect x="-4" y="-9" width="14" height="18" rx="3" fill={`url(#${uid}-ti)`} stroke="#475569" strokeWidth="0.9" />
        </g>

        {/* 18-flute screw-down mechanical crown + sculpted crown guards */}
        <g transform="translate(141, 0)">
          <path d="M -12 -26 Q 5 -26 5 -15 L 5 15 Q 5 26 -12 26 Z" fill="#64748b" />
          <rect x="-2" y="-18" width="17" height="36" rx="4.5" fill={`url(#${uid}-ti)`} stroke="#475569" strokeWidth="1" />
          {[-14, -10, -6, -2, 2, 6, 10, 14].map((cy) => (
            <line key={cy} x1="0" y1={cy} x2="13" y2={cy} stroke="#475569" strokeWidth="0.95" />
          ))}
        </g>

        {/* Multi-stepped chamfered titanium bezel & obsidian guilloché dial */}
        <circle r="142" fill={`url(#${uid}-ti)`} filter={`url(#${uid}-drop)`} />
        <circle r="132" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
        <circle r="126" fill={`url(#${uid}-dial)`} stroke="#475569" strokeWidth="1" />

        {/* 120 fine radial sunray guilloché sheen lines */}
        <g stroke="#ffffff" strokeOpacity="0.045" strokeWidth="0.8">
          {sunrayLines.map((l, i) => (
            <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
          ))}
        </g>

        {/* GRAND COMPLICATION 5-GEAR EXPOSED SKELETON TOURBILLON MOVEMENT */}
        <g clipPath={`url(#${uid}-skel)`}>
          {/* Côtes de Genève striped mainplate depth well */}
          <circle cx="-22" cy="14" r="56" fill="#060912" />
          <circle cx="-22" cy="14" r="56" fill={`url(#${uid}-geneva)`} />

          {/* Gear 1: 36-tooth Gold Mainspring Barrel (lower-left) */}
          <g transform="translate(-48, 34)">
            <path d={barrelGear} fill={`url(#${uid}-gold)`} stroke="#785117" strokeWidth="0.6" />
            <circle r="29" fill="#080d17" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="0"
                x2={Math.cos((deg * Math.PI) / 180) * 30}
                y2={Math.sin((deg * Math.PI) / 180) * 30}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.8"
              />
            ))}
            <circle r="9.5" fill={`url(#${uid}-gold)`} />
            <circle r="5" fill="#e11d48" stroke="#fde68a" strokeWidth="1.1" />
            <circle cx="-1.3" cy="-1.3" r="1.3" fill="#ffffff" opacity="0.8" />
          </g>

          {/* Gear 2: 28-tooth Brass Center Drive Wheel */}
          <g transform="translate(-2, 42)">
            <path d={centerGear} fill={`url(#${uid}-gold)`} stroke="#785117" strokeWidth="0.55" />
            <circle r="20.5" fill="#090e1a" />
            {[0, 72, 144, 216, 288].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="0"
                x2={Math.cos((deg * Math.PI) / 180) * 21}
                y2={Math.sin((deg * Math.PI) / 180) * 21}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.2"
              />
            ))}
            <circle r="6.5" fill={`url(#${uid}-gold)`} />
            <circle r="3.4" fill="#e11d48" stroke="#fde68a" strokeWidth="0.8" />
          </g>

          {/* Gear 3: 20-tooth Steel Third Wheel (upper-left) */}
          <g transform="translate(-52, -16)">
            <path d={thirdGear} fill={`url(#${uid}-steel)`} stroke="#334155" strokeWidth="0.5" />
            <circle r="13" fill="#090e1a" />
            {[0, 90, 180, 270].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="0"
                x2={Math.cos((deg * Math.PI) / 180) * 14}
                y2={Math.sin((deg * Math.PI) / 180) * 14}
                stroke="#cbd5e1"
                strokeWidth="1.8"
              />
            ))}
            <circle r="4.8" fill="#cbd5e1" />
            <circle r="2.6" fill="#e11d48" stroke="#fde68a" strokeWidth="0.7" />
          </g>

          {/* Gear 4: 15-tooth Steel Escape Wheel */}
          <g transform="translate(12, 8)">
            <path d={escapeGear} fill={`url(#${uid}-steel)`} stroke="#334155" strokeWidth="0.5" />
            <circle r="9" fill="#090e1a" />
            <circle r="3.2" fill="#e11d48" stroke="#fde68a" strokeWidth="0.7" />
          </g>

          {/* Gear 5: Open-Worked Tourbillon Balance Cage + 16 Golden Poising Screws + 7-Turn Blued Breguet Hairspring */}
          <g transform="translate(-14, -12)">
            <circle r="24" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="2.8" />
            <circle r="20" fill="#070b14" fillOpacity="0.88" />
            {/* 16 micro gold poising timing screws around balance rim */}
            {balanceRimScrews.map((sc, idx) => (
              <circle key={idx} cx={sc.x} cy={sc.y} r="1.25" fill="#fef08a" />
            ))}
            {/* 7-turn blued-steel Breguet overcoil hairspring */}
            <path d={hairspring} fill="none" stroke="#38bdf8" strokeWidth="0.95" strokeOpacity="0.92" />
            {/* Polished lyre-shaped tourbillon cage arms */}
            <g stroke="#e2e8f0" strokeWidth="1.4" strokeOpacity="0.75">
              <line x1="-22" y1="0" x2="22" y2="0" />
              <line x1="0" y1="-22" x2="0" y2="22" />
            </g>
            {/* Central gold chaton + glowing crimson ruby shock jewel */}
            <circle r="5.4" fill={`url(#${uid}-gold)`} />
            <circle r="3.2" fill="#e11d48" stroke="#fda4af" strokeWidth="0.7" />
            <circle cx="-0.9" cy="-0.9" r="0.9" fill="#ffffff" opacity="0.85" />
          </g>

          {/* Sculpted polished steel curved Tourbillon Bridge with two blued horological screws */}
          <path
            d="M -78 -14 Q -46 -28 -14 -12 Q -38 2 -78 -2 Z"
            fill={`url(#${uid}-steel)`}
            stroke="#e2e8f0"
            strokeWidth="0.8"
          />
          <circle cx="-64" cy="-8" r="2.8" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.8" />
          <line x1="-66" y1="-8" x2="-62" y2="-8" stroke="#0f172a" strokeWidth="0.7" />
          <circle cx="-42" cy="-14" r="2.4" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.7" />
        </g>

        {/* Chamfered mirror-bevel metallic ring framing the open-heart tourbillon aperture */}
        <circle cx="-22" cy="14" r="56" fill="none" stroke={`url(#${uid}-ti)`} strokeWidth="2.4" />
        <circle cx="-22" cy="14" r="53.5" fill="none" stroke="#0f172a" strokeWidth="0.8" />

        {/* 240 precision quarter-second track ticks & faceted applied hour indices */}
        <g>
          {dialTicks.map((t, idx) => (
            <line
              key={idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.isHour ? '#f8fafc' : '#94a3b8'}
              strokeOpacity={t.isHour ? 0.95 : t.isMin ? 0.45 : 0.18}
              strokeWidth={t.isQuarter ? 3.5 : t.isHour ? 2.1 : t.isMin ? 0.95 : 0.55}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Engraved dial signature & framed Day 14 date window */}
        <text
          y="-58"
          textAnchor="middle"
          fill="#f1f5f9"
          fontSize="10.5"
          fontWeight="600"
          fontFamily="Geist Mono, Consolas, monospace"
          letterSpacing="3.8"
        >
          BAIXI
        </text>
        <text
          y="-45"
          textAnchor="middle"
          fill="#64748b"
          fontSize="7.2"
          fontFamily="Geist Mono, Consolas, monospace"
          letterSpacing="2"
        >
          TOURBILLON 0412
        </text>

        <g transform="translate(60, 0)">
          <rect x="-16" y="-12" width="32" height="24" rx="3.5" fill="#060911" stroke={`url(#${uid}-ti)`} strokeWidth="1.2" />
          <text
            y="4.5"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="13"
            fontWeight="700"
            fontFamily="Geist Mono, Consolas, monospace"
          >
            14
          </text>
        </g>

        {/* Triple-Faceted Dauphine Hour Hand frozen at 03:17 (98.5 deg) */}
        <g transform="rotate(98.5)" filter={`url(#${uid}-drop)`}>
          <polygon points="0,-68 -5.4,0 0,15" fill="#ffffff" />
          <polygon points="0,-68 5.4,0 0,15" fill="#94a3b8" />
          <line x1="0" y1="-50" x2="0" y2="-16" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Triple-Faceted Dauphine Minute Hand frozen at 17 min (102 deg) */}
        <g transform="rotate(102)" filter={`url(#${uid}-drop)`}>
          <polygon points="0,-99 -3.8,0 0,17" fill="#e0f2fe" />
          <polygon points="0,-99 3.8,0 0,17" fill="#38bdf8" />
          <line x1="0" y1="-78" x2="0" y2="-22" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Counterpoised crimson sweep seconds hand frozen at 04s (24 deg) */}
        <g transform="rotate(24)" filter={`url(#${uid}-drop)`}>
          <line x1="0" y1="24" x2="0" y2="-106" stroke="#ff3b30" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="0" cy="18" r="4" fill="none" stroke="#ff3b30" strokeWidth="1.3" />
          <circle cx="0" cy="-86" r="2.8" fill="#ff3b30" />
        </g>

        {/* Glowing crimson anomaly lock dot on exact 17-minute tick */}
        <g transform="rotate(102)">
          <circle cx="0" cy="-117" r="4.6" fill="#ff3b30" className="svg-ripple-pulse" />
        </g>

        {/* Jeweled pinion center cap */}
        <circle r="7.4" fill={`url(#${uid}-ti)`} stroke="#334155" strokeWidth="1" />
        <circle r="2.8" fill="#0f172a" />

        {/* Dual-arc curved anti-reflective sapphire glass specular sheen */}
        <path
          d="M -108 -58 A 122 122 0 0 1 80 -94 C 14 -68 -50 -30 -108 -58 Z"
          fill={`url(#${uid}-sap)`}
        />
        <path
          d="M 52 98 A 118 118 0 0 1 -74 92 C -26 86 24 84 52 98 Z"
          fill="#ffffff"
          opacity="0.06"
        />
      </g>
    </svg>
  );
};
