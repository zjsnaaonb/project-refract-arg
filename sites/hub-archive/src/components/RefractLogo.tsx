import React, { useId, useMemo } from 'react';

interface RefractLogoProps {
  variant?: 'hero' | 'nav';
  className?: string;
}

const DEG = Math.PI / 180;

export const RefractLogo: React.FC<RefractLogoProps> = ({
  variant = 'hero',
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');

  const astrolabeTicks = useMemo(() => {
    const items: Array<{
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      major: boolean;
      cardinal: boolean;
      isAnomaly: boolean;
    }> = [];
    for (let i = 0; i < 72; i += 1) {
      const deg = i * 5;
      const rad = (deg - 90) * DEG;
      const cardinal = deg % 90 === 0;
      const major = deg % 30 === 0;
      const isAnomaly = i === 20; // ~03:17 azimuth (100 deg)
      const rOut = cardinal ? 109 : major ? 107 : 104.5;
      const rIn = cardinal ? 97 : major ? 99 : 101;
      items.push({
        x1: 120 + Math.cos(rad) * rIn,
        y1: 120 + Math.sin(rad) * rIn,
        x2: 120 + Math.cos(rad) * rOut,
        y2: 120 + Math.sin(rad) * rOut,
        major,
        cardinal,
        isAnomaly,
      });
    }
    return items;
  }, []);

  const innerGuilloche = useMemo(() => {
    const dots: Array<{ cx: number; cy: number; r: number }> = [];
    for (let i = 0; i < 48; i += 1) {
      const rad = (i * 7.5 - 90) * DEG;
      dots.push({
        cx: 120 + Math.cos(rad) * 76.5,
        cy: 120 + Math.sin(rad) * 76.5,
        r: i % 4 === 0 ? 1.15 : 0.65,
      });
    }
    return dots;
  }, []);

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
        <defs>
          <linearGradient id={`${uid}-n-plate`} x1="12%" y1="6%" x2="88%" y2="94%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="52%" stopColor="#f3f5f8" />
            <stop offset="100%" stopColor="#dfe5ee" />
          </linearGradient>
          <linearGradient id={`${uid}-n-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#cfd7e3" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <linearGradient id={`${uid}-n-obs`} x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#0f141d" />
            <stop offset="55%" stopColor="#242c3b" />
            <stop offset="100%" stopColor="#3d495e" />
          </linearGradient>
          <linearGradient id={`${uid}-n-sap`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0066d6" />
            <stop offset="50%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
        </defs>

        {/* Precision machined circular bezel */}
        <circle
          cx="32"
          cy="32"
          r="28.5"
          fill={`url(#${uid}-n-plate)`}
          stroke={`url(#${uid}-n-rim)`}
          strokeWidth="1.5"
        />
        <circle
          cx="32"
          cy="32"
          r="24.2"
          stroke="rgba(29,29,31,0.12)"
          strokeWidth="0.75"
          strokeDasharray="2.2 2.4"
        />

        {/* Cardinal astrolabe micro-indices */}
        <line x1="32" y1="5.2" x2="32" y2="8.8" stroke="#1d1d1f" strokeWidth="1.1" strokeLinecap="round" opacity="0.55" />
        <line x1="32" y1="55.2" x2="32" y2="58.8" stroke="#1d1d1f" strokeWidth="1.1" strokeLinecap="round" opacity="0.55" />
        <line x1="5.2" y1="32" x2="8.8" y2="32" stroke="#1d1d1f" strokeWidth="1.1" strokeLinecap="round" opacity="0.55" />
        <line x1="55.2" y1="32" x2="58.8" y2="32" stroke="#1d1d1f" strokeWidth="1.1" strokeLinecap="round" opacity="0.55" />

        {/* Left faceted obsidian prism wing */}
        <polygon points="30.6,12.5 14.5,46.2 28.4,46.2 33.6,32.6" fill={`url(#${uid}-n-obs)`} />
        <polygon points="30.6,12.5 22.8,46.2 28.4,46.2 33.6,32.6" fill="#ffffff" opacity="0.11" />
        <polygon points="30.6,12.5 14.5,46.2 19.6,46.2 29.2,23.2" fill="#000000" opacity="0.22" />

        {/* Right faceted sapphire refraction wing */}
        <polygon points="35.2,17.8 49.5,46.2 33.4,46.2 38.4,34.8" fill={`url(#${uid}-n-sap)`} />
        <polygon points="35.2,17.8 42.6,46.2 49.5,46.2" fill="#ffffff" opacity="0.26" />
        <polygon points="35.2,17.8 33.4,46.2 38.4,34.8" fill="#1e3a8a" opacity="0.28" />

        {/* Luminous diagonal cleavage ray + optical focal core */}
        <line
          x1="27.2"
          y1="49.2"
          x2="37.2"
          y2="14.6"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="32.2" cy="31.9" r="3.6" fill="#ffffff" opacity="0.92" />
        <circle cx="32.2" cy="31.9" r="2.1" className="emblem-core" />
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
      <defs>
        {/* Ambient crystalline caustic bloom */}
        <radialGradient id={`${uid}-halo`} cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
          <stop offset="48%" stopColor="#0071e3" stopOpacity="0.09" />
          <stop offset="78%" stopColor="#6366f1" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* Machined titanium & pearl crystal chassis */}
        <linearGradient id={`${uid}-chassis`} x1="14%" y1="8%" x2="86%" y2="92%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="38%" stopColor="#f8fafc" />
          <stop offset="76%" stopColor="#e8edf5" />
          <stop offset="100%" stopColor="#d7e0ec" />
        </linearGradient>

        {/* Outer metallic bevel ring */}
        <linearGradient id={`${uid}-bezel`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#d8e0ec" />
          <stop offset="68%" stopColor="#9aa7ba" />
          <stop offset="100%" stopColor="#e5ebf4" />
        </linearGradient>

        {/* Recessed satin silver well */}
        <radialGradient id={`${uid}-well`} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="62%" stopColor="#f4f7fb" />
          <stop offset="100%" stopColor="#e1e8f2" />
        </radialGradient>

        {/* Left Obsidian Facets (Reality / Physical Archive) */}
        <linearGradient id={`${uid}-obs-main`} x1="20%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#0b0f17" />
          <stop offset="48%" stopColor="#1e2636" />
          <stop offset="100%" stopColor="#384459" />
        </linearGradient>
        <linearGradient id={`${uid}-obs-edge`} x1="0%" y1="15%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="55%" stopColor="#1d2432" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`${uid}-obs-sheen`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.34" />
          <stop offset="45%" stopColor="#94a3b8" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
        </linearGradient>

        {/* Right Sapphire Crystal Facets (Mirrored Worldline / Refraction) */}
        <linearGradient id={`${uid}-sap-main`} x1="5%" y1="0%" x2="95%" y2="100%">
          <stop offset="0%" stopColor="#0055c4" />
          <stop offset="45%" stopColor="#0071e3" />
          <stop offset="78%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        <linearGradient id={`${uid}-sap-bright`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={`${uid}-sap-caustic`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.58" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.32" />
        </linearGradient>

        {/* Diagonal optical light beam */}
        <linearGradient id={`${uid}-beam`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="22%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="50%" stopColor="#e0f2fe" stopOpacity="1" />
          <stop offset="78%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
        </linearGradient>

        {/* Sapphire top dome reflection */}
        <linearGradient id={`${uid}-glass-arc`} x1="20%" y1="0%" x2="68%" y2="85%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Grounded soft drop shadow for medallion */}
        <filter id={`${uid}-shadow`} x="-18%" y="-14%" width="136%" height="142%">
          <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#0f172a" floodOpacity="0.11" />
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.08" />
        </filter>

        <filter id={`${uid}-prism-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#0f172a" floodOpacity="0.18" />
        </filter>

        <clipPath id={`${uid}-well-clip`}>
          <circle cx="120" cy="120" r="78" />
        </clipPath>
      </defs>

      {/* Soft optical bloom aura */}
      <circle cx="120" cy="120" r="118" fill={`url(#${uid}-halo)`} />

      {/* Outer Horological Astrolabe Hair-Rings & 72 Procedural Graduations */}
      <circle
        cx="120"
        cy="120"
        r="112"
        stroke="rgba(29,29,31,0.08)"
        strokeWidth="0.7"
        strokeDasharray="1.5 3.5"
      />
      <circle
        cx="120"
        cy="120"
        r="96.5"
        stroke="rgba(29,29,31,0.11)"
        strokeWidth="0.8"
      />

      {/* Precision compass arc highlights */}
      <path
        d="M 52 52 A 96.5 96.5 0 0 1 188 52"
        stroke="rgba(0,113,227,0.22)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M 188 188 A 96.5 96.5 0 0 1 52 188"
        stroke="rgba(29,29,31,0.16)"
        strokeWidth="1"
        strokeLinecap="round"
      />

      <g>
        {astrolabeTicks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1.toFixed(2)}
            y1={t.y1.toFixed(2)}
            x2={t.x2.toFixed(2)}
            y2={t.y2.toFixed(2)}
            stroke={
              t.isAnomaly
                ? '#d70015'
                : t.cardinal
                  ? '#1d1d1f'
                  : t.major
                    ? 'rgba(29,29,31,0.45)'
                    : 'rgba(29,29,31,0.18)'
            }
            strokeWidth={t.isAnomaly ? 2 : t.cardinal ? 1.6 : t.major ? 1.15 : 0.7}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Tiny cardinal diamond verniers */}
      <polygon points="120,7.5 123,12 120,16.5 117,12" fill="#1d1d1f" opacity="0.65" />
      <polygon points="120,223.5 123,228 120,232.5 117,228" fill="#1d1d1f" opacity="0.45" />
      <polygon points="7.5,120 12,117 16.5,120 12,123" fill="#1d1d1f" opacity="0.45" />
      <polygon points="223.5,120 228,117 232.5,120 228,123" fill="#0071e3" opacity="0.72" />

      {/* Main Machined Crystal Medallion Chassis */}
      <g filter={`url(#${uid}-shadow)`}>
        <circle
          cx="120"
          cy="120"
          r="86"
          fill={`url(#${uid}-chassis)`}
          stroke={`url(#${uid}-bezel)`}
          strokeWidth="2.4"
        />
      </g>

      {/* Stepped inner machined bezel rings */}
      <circle cx="120" cy="120" r="82.5" stroke="#ffffff" strokeWidth="1" opacity="0.9" />
      <circle
        cx="120"
        cy="120"
        r="78.5"
        fill={`url(#${uid}-well)`}
        stroke="rgba(15,23,42,0.12)"
        strokeWidth="1"
      />

      {/* Fine 48-point inner guilloché pearl track + optical reticle crosshairs */}
      <g clipPath={`url(#${uid}-well-clip)`}>
        {innerGuilloche.map((d, idx) => (
          <circle
            key={idx}
            cx={d.cx.toFixed(2)}
            cy={d.cy.toFixed(2)}
            r={d.r}
            fill="rgba(15,23,42,0.16)"
          />
        ))}

        {/* Subtle geometric refraction grid behind prism */}
        <circle cx="120" cy="120" r="56" stroke="rgba(15,23,42,0.065)" strokeWidth="0.75" />
        <circle
          cx="120"
          cy="120"
          r="41"
          stroke="rgba(0,113,227,0.11)"
          strokeWidth="0.7"
          strokeDasharray="2 3"
        />
        <line x1="42" y1="120" x2="198" y2="120" stroke="rgba(15,23,42,0.05)" strokeWidth="0.7" />
        <line x1="120" y1="42" x2="120" y2="198" stroke="rgba(15,23,42,0.05)" strokeWidth="0.7" />

        {/* Subtle spectral dispersion shafts radiating from cleavage center */}
        <polygon
          points="120,120 198,86 198,108"
          fill="#38bdf8"
          opacity="0.09"
        />
        <polygon
          points="120,120 198,108 198,128"
          fill="#818cf8"
          opacity="0.065"
        />
        <polygon
          points="120,120 42,146 42,126"
          fill="#0f172a"
          opacity="0.055"
        />

        {/* Sculpted Multi-Faceted Split Refracting Prism */}
        <g filter={`url(#${uid}-prism-shadow)`}>
          {/* ── LEFT WING: 5-Facet Obsidian Archive Prism ── */}
          {/* Main body */}
          <polygon
            points="116.5,58 63.5,168 109.5,168 126.5,124"
            fill={`url(#${uid}-obs-main)`}
          />
          {/* Deep outer bevel facet */}
          <polygon
            points="116.5,58 63.5,168 79.5,168 113.5,91"
            fill={`url(#${uid}-obs-edge)`}
          />
          {/* Inner upper specular crystal chamfer */}
          <polygon
            points="116.5,58 95.5,168 109.5,168 126.5,124"
            fill={`url(#${uid}-obs-sheen)`}
          />
          {/* Lower internal refraction facet */}
          <polygon
            points="79.5,168 95.5,168 113.5,91"
            fill="#ffffff"
            opacity="0.065"
          />
          {/* Razor hairline edge highlight along left crest */}
          <polyline
            points="63.5,168 116.5,58 126.5,124"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Micro engraved internal ridge */}
          <line
            x1="113.5"
            y1="91"
            x2="95.5"
            y2="168"
            stroke="rgba(226,232,240,0.22)"
            strokeWidth="0.75"
          />

          {/* ── RIGHT WING: 5-Facet Luminous Sapphire Prism ── */}
          {/* Main optical sapphire crystal */}
          <polygon
            points="129.5,73 176.5,168 123.5,168 139.5,129"
            fill={`url(#${uid}-sap-main)`}
          />
          {/* Outer frosted daylight facet */}
          <polygon
            points="129.5,73 154.5,168 176.5,168"
            fill={`url(#${uid}-sap-bright)`}
          />
          {/* Inner spectral caustic facet */}
          <polygon
            points="129.5,73 123.5,168 139.5,129"
            fill={`url(#${uid}-sap-caustic)`}
          />
          {/* Crisp crystal sub-plane */}
          <polygon
            points="139.5,129 123.5,168 154.5,168"
            fill="#ffffff"
            opacity="0.16"
          />
          {/* Luminous glass edge highlight */}
          <polyline
            points="129.5,73 176.5,168 123.5,168"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <line
            x1="129.5"
            y1="73"
            x2="154.5"
            y2="168"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.8"
          />
        </g>

        {/* Diagonal Optical Cleavage Seam (Light Splitting the Mirror) */}
        <line
          x1="102"
          y1="181"
          x2="140"
          y2="59"
          stroke={`url(#${uid}-beam)`}
          strokeWidth="6.2"
          strokeLinecap="round"
          opacity="0.45"
        />
        <line
          x1="103"
          y1="179"
          x2="139"
          y2="61"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Central Optical Reticle Jewel */}
        <circle
          cx="121"
          cy="120"
          r="12.5"
          fill="rgba(255,255,255,0.78)"
          stroke="rgba(0,113,227,0.3)"
          strokeWidth="1"
        />
        <circle
          cx="121"
          cy="120"
          r="8.2"
          fill="#ffffff"
          stroke="rgba(15,23,42,0.16)"
          strokeWidth="0.9"
        />
        <circle cx="121" cy="120" r="4.6" className="emblem-core" />
        <circle cx="119.4" cy="118.4" r="1.5" fill="#ffffff" opacity="0.9" />

        {/* Sapphire Crystal Top-Left Curved Specular Dome Reflection */}
        <path
          d="M 52 94 A 78 78 0 0 1 174 68 C 142 94 94 106 52 94 Z"
          fill={`url(#${uid}-glass-arc)`}
          opacity="0.58"
        />
      </g>

      {/* Crisp final top hairline specular ring */}
      <circle
        cx="120"
        cy="120"
        r="86"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="0.8"
      />
    </svg>
  );
};
