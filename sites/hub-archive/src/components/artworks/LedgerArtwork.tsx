import React, { useId, useMemo } from 'react';

interface Props {
  className?: string;
}

/**
 * 1996 · 沉水七房舆图 — Ultra-fine copperplate topographic bathymetry × 12-Earthly-Branch astronomical mandala × branching clan tree SVG.
 */
export const LedgerArtwork: React.FC<Props> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  // 34 dense harmonic bathymetry elevation contours + perpendicular slope hachures along steep valley walls
  const { contours, hachures } = useMemo(() => {
    const paths: Array<{ d: string; opacity: number; width: number; isIndex: boolean }> = [];
    const hach: Array<[number, number, number, number]> = [];
    const rings = 34;
    for (let k = 0; k < rings; k++) {
      const rBase = 48 + k * 13.8;
      const pts: Array<[number, number]> = [];
      const steps = 108;
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const warp =
          Math.sin(theta * 3 + k * 0.11) * (8 + k * 0.55) +
          Math.cos(theta * 5 - k * 0.08) * (4.5 + k * 0.35) +
          Math.sin(theta * 2 + 0.85) * (14 + k * 0.72) +
          Math.cos(theta * 7 + k * 0.05) * 2.4;
        const rx = (rBase + warp) * 1.24;
        const ry = (rBase + warp * 0.84) * 0.82;
        const px = 600 + Math.cos(theta) * rx;
        const py = 302 + Math.sin(theta) * ry;
        pts.push([px, py]);

        // Delicate perpendicular slope hachures on every 6th index contour
        if (k > 3 && k % 6 === 0 && i % 4 === 0 && i < steps) {
          const len = 5.5;
          hach.push([px, py, px + Math.cos(theta) * len, py + Math.sin(theta) * len * 0.82]);
        }
      }
      const d = pts.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
      const isIndex = k % 5 === 0;
      paths.push({
        d,
        opacity: isIndex ? 0.34 : 0.13,
        width: isIndex ? 1.15 : 0.65,
        isIndex,
      });
    }
    return { contours: paths, hachures: hach };
  }, []);

  // 12 Earthly Branches (十二地支) outer horological-astronomical cardinal ring
  const earthlyBranches = useMemo(() => {
    const chars = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    return chars.map((ch, i) => {
      const rad = ((-90 + i * 30) * Math.PI) / 180;
      return {
        ch,
        x: 600 + Math.cos(rad) * 230,
        y: 302 + Math.sin(rad) * 230,
        isYin: ch === '寅', // 03:17 falls in Yin hour (寅时)!
      };
    });
  }, []);

  // 72 fine outer compass degree ticks around the mandala
  const compassTicks = useMemo(() => {
    return Array.from({ length: 72 }, (_, i) => {
      const rad = (i * 5 * Math.PI) / 180;
      const major = i % 6 === 0;
      const r1 = major ? 208 : 212;
      const r2 = 217;
      return {
        x1: 600 + Math.cos(rad) * r1,
        y1: 302 + Math.sin(rad) * r1,
        x2: 600 + Math.cos(rad) * r2,
        y2: 302 + Math.sin(rad) * r2,
        major,
      };
    });
  }, []);

  // Seven branching botanical-style genealogy spokes — 7th clan anchored at -52 deg (upper-right toward 寅)
  const spokes = useMemo(() => {
    const names = ['一房', '二房', '三房', '四房', '五房', '六房', '七房'];
    return names.map((name, i) => {
      const angleDeg = -52 - (6 - i) * (360 / 7);
      const rad = (angleDeg * Math.PI) / 180;
      const isSeventh = i === 6;
      const rStart = 48;
      const rMid = 114;
      const rEnd = isSeventh ? 166 : 156;

      // Branching sub-twigs from rMid outward at ±11 deg
      const subTwigs = [-10.5, 10.5].map((delta) => {
        const subRad = ((angleDeg + delta) * Math.PI) / 180;
        const rSub = isSeventh ? 152 : 144;
        return {
          x1: 600 + Math.cos(rad) * rMid,
          y1: 302 + Math.sin(rad) * rMid,
          x2: 600 + Math.cos(subRad) * rSub,
          y2: 302 + Math.sin(subRad) * rSub,
        };
      });

      const ticks = Array.from({ length: 12 }, (_, g) => {
        const r = rStart + 10 + g * 8.4;
        const cx = 600 + Math.cos(rad) * r;
        const cy = 302 + Math.sin(rad) * r;
        const nx = -Math.sin(rad) * 3.2;
        const ny = Math.cos(rad) * 3.2;
        return { x1: cx - nx, y1: cy - ny, x2: cx + nx, y2: cy + ny };
      });

      return {
        name,
        num: `0${i + 1}`,
        isSeventh,
        x1: 600 + Math.cos(rad) * rStart,
        y1: 302 + Math.sin(rad) * rStart,
        x2: 600 + Math.cos(rad) * rEnd,
        y2: 302 + Math.sin(rad) * rEnd,
        lx: 600 + Math.cos(rad) * (isSeventh ? 189 : 181),
        ly: 302 + Math.sin(rad) * (isSeventh ? 189 : 181),
        subTwigs,
        ticks,
      };
    });
  }, []);

  // Antique cartographic alternating black/ivory latitude-longitude degree bar segments
  const neatlineBars = useMemo(() => {
    const segs: Array<{ x: number; y: number; w: number; h: number; dark: boolean }> = [];
    // Top & bottom degree bars inside safe framing (x=296..904)
    const countX = 16;
    const stepX = 608 / countX;
    for (let i = 0; i < countX; i++) {
      segs.push({ x: 296 + i * stepX, y: 34, w: stepX, h: 4.5, dark: i % 2 === 0 });
      segs.push({ x: 296 + i * stepX, y: 582, w: stepX, h: 4.5, dark: i % 2 === 1 });
    }
    const countY = 14;
    const stepY = 548 / countY;
    for (let i = 0; i < countY; i++) {
      segs.push({ x: 296, y: 38.5 + i * stepY, w: 4.5, h: stepY, dark: i % 2 === 0 });
      segs.push({ x: 899.5, y: 38.5 + i * stepY, w: 4.5, h: stepY, dark: i % 2 === 1 });
    }
    return segs;
  }, []);

  // 5 layered rows of fine engraved Seigaiha (青海波) tidal arcs
  const seigaihaArcs = useMemo(() => {
    const arcs: Array<{ cx: number; cy: number; row: number }> = [];
    for (let row = 0; row < 5; row++) {
      const cy = 526 + row * 24;
      const xOffset = row % 2 === 0 ? 0 : 34;
      for (let cx = 240 + xOffset; cx <= 960; cx += 68) {
        arcs.push({ cx, cy, row });
      }
    }
    return arcs;
  }, []);

  return (
    <svg
      className={`archival-svg svg-ledger ${className}`}
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="1996年沉水七房超精细舆图与十二地支环形世系雕版"
    >
      <defs>
        <linearGradient id={`${uid}-paper`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdfbf5" />
          <stop offset="52%" stopColor="#f6efe1" />
          <stop offset="100%" stopColor="#e8dcc7" />
        </linearGradient>
        <radialGradient id={`${uid}-basin`} cx="50%" cy="47%" r="44%">
          <stop offset="0%" stopColor="#557d90" stopOpacity="0.24" />
          <stop offset="50%" stopColor="#7ca0b0" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#f6efe1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-water`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#658c9e" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#35586b" stopOpacity="0.38" />
        </linearGradient>
        <filter id={`${uid}-grain`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="3" result="n" />
          <feColorMatrix type="saturate" values="0" in="n" result="m" />
          <feComponentTransfer in="m" result="a">
            <feFuncA type="linear" slope="0.036" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="a" mode="multiply" />
        </filter>
      </defs>

      {/* Handmade xuan paper ground + subtle grain */}
      <rect width="1200" height="640" fill={`url(#${uid}-paper)`} filter={`url(#${uid}-grain)`} />
      <rect width="1200" height="640" fill={`url(#${uid}-basin)`} />

      {/* Antique double-ruled cartographic neatline & alternating degree bar */}
      <g>
        <rect x="290" y="28" width="620" height="564" fill="none" stroke="#2c2721" strokeWidth="1.2" strokeOpacity="0.55" />
        {neatlineBars.map((b, idx) => (
          <rect
            key={idx}
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            fill={b.dark ? '#2c2721' : '#fdfbf5'}
            fillOpacity={b.dark ? 0.42 : 0.7}
            stroke="#2c2721"
            strokeOpacity="0.25"
            strokeWidth="0.4"
          />
        ))}
        {/* Delicate Chinese Huiwen (回纹) corner fretwork accents */}
        {[
          [306, 44],
          [878, 44],
          [306, 562],
          [878, 562],
        ].map(([cx, cy], idx) => (
          <g key={idx} transform={`translate(${cx}, ${cy})`} fill="none" stroke="#3a332b" strokeOpacity="0.48" strokeWidth="1">
            <rect width="14" height="14" />
            <path d="M 3 11 L 3 3 L 11 3 L 11 11 L 6 11 L 6 6 L 8.5 6" />
          </g>
        ))}
      </g>

      {/* 34 dense topographic submerged-valley contours + slope hachures */}
      <g fill="none">
        {contours.map((c, idx) => (
          <path
            key={idx}
            d={c.d}
            stroke={c.isIndex ? '#446272' : '#74878f'}
            strokeOpacity={c.opacity}
            strokeWidth={c.width}
          />
        ))}
        <g stroke="#446272" strokeOpacity="0.26" strokeWidth="0.75">
          {hachures.map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>
      </g>

      {/* Miniature engraved cartographic drowned-village rooftops & stone arch bridge symbols in valley floor */}
      <g stroke="#3d525e" strokeOpacity="0.45" fill="none" strokeWidth="1">
        {/* Miniature arched stone bridge */}
        <path d="M 488 380 Q 504 371 520 380 M 492 382 Q 504 376 516 382" />
        {/* Tiny drowned ancestral cottage gables */}
        <path d="M 432 344 L 441 336 L 450 344 M 435 344 L 435 352 L 447 352 L 447 344" />
        <path d="M 454 354 L 462 347 L 470 354 M 456 354 L 456 361 L 468 361 L 468 354" />
        <path d="M 730 356 L 739 348 L 748 356 M 733 356 L 733 364 L 745 364 L 745 356" />
      </g>

      {/* Outer Astronomical 12-Earthly-Branch (十二地支) Ring & 72 Compass Ticks */}
      <g>
        <circle cx="600" cy="302" r="243" fill="none" stroke="#2c2721" strokeOpacity="0.22" strokeWidth="1" />
        <circle cx="600" cy="302" r="217" fill="none" stroke="#2c2721" strokeOpacity="0.28" strokeWidth="0.9" />
        {compassTicks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#2c2721"
            strokeOpacity={t.major ? 0.55 : 0.24}
            strokeWidth={t.major ? 1.15 : 0.65}
          />
        ))}
        {earthlyBranches.map((eb) => (
          <text
            key={eb.ch}
            x={eb.x}
            y={eb.y + 4}
            textAnchor="middle"
            fill={eb.isYin ? '#d70015' : '#544b41'}
            fontSize={eb.isYin ? 12.5 : 10.5}
            fontWeight={eb.isYin ? 700 : 500}
            fontFamily="Noto Serif SC, Songti SC, serif"
          >
            {eb.ch}
          </text>
        ))}
      </g>

      {/* Concentric Lineage Orbital Circles */}
      <g fill="none">
        {[48, 84, 114, 144, 156].map((r, i) => (
          <circle
            key={r}
            cx="600"
            cy="302"
            r={r}
            stroke="#2c2721"
            strokeOpacity={i === 4 ? 0.34 : 0.16}
            strokeWidth={i === 4 ? 1.2 : 0.75}
            strokeDasharray={i === 2 ? '3 4' : undefined}
          />
        ))}
      </g>

      {/* Branching Seven-Clan Botanical Genealogy Tree */}
      <g>
        {spokes.map((sp) => (
          <g key={sp.num}>
            <line
              x1={sp.x1}
              y1={sp.y1}
              x2={sp.x2}
              y2={sp.y2}
              stroke={sp.isSeventh ? '#d70015' : '#2c2721'}
              strokeWidth={sp.isSeventh ? 2.4 : 1.3}
              strokeDasharray={sp.isSeventh ? '6 3.5' : undefined}
              strokeOpacity={sp.isSeventh ? 0.94 : 0.74}
            />
            {/* Multi-generation branching side twigs */}
            <g stroke={sp.isSeventh ? '#d70015' : '#4a4239'} strokeWidth="0.95" strokeOpacity={sp.isSeventh ? 0.72 : 0.45}>
              {sp.subTwigs.map((tw, ti) => (
                <g key={ti}>
                  <line x1={tw.x1} y1={tw.y1} x2={tw.x2} y2={tw.y2} />
                  <circle cx={tw.x2} cy={tw.y2} r="2.6" fill={sp.isSeventh ? '#fff1f2' : '#fdfbf5'} />
                </g>
              ))}
            </g>
            {/* 14 fine generational cross-ticks */}
            <g stroke={sp.isSeventh ? '#d70015' : '#595046'} strokeWidth="0.9" strokeOpacity="0.52">
              {sp.ticks.map((tk, ti) => (
                <line key={ti} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2} />
              ))}
            </g>
            {/* Branch medallion & serif title */}
            <circle
              cx={sp.x2}
              cy={sp.y2}
              r={sp.isSeventh ? 11.5 : 7}
              fill={sp.isSeventh ? '#fff1f2' : '#fdfbf5'}
              stroke={sp.isSeventh ? '#d70015' : '#2c2721'}
              strokeWidth={sp.isSeventh ? 2.2 : 1.35}
            />
            {sp.isSeventh && (
              <circle
                cx={sp.x2}
                cy={sp.y2}
                r="21"
                fill="none"
                stroke="#d70015"
                strokeWidth="1.2"
                strokeOpacity="0.48"
                className="svg-ripple-pulse"
              />
            )}
            <text
              x={sp.lx}
              y={sp.ly + 4}
              textAnchor="middle"
              fill={sp.isSeventh ? '#b91c1c' : '#2c2721'}
              stroke="#fdfbf5"
              strokeWidth="3.2"
              paintOrder="stroke"
              fontSize={sp.isSeventh ? 13.5 : 11.5}
              fontWeight={sp.isSeventh ? 700 : 600}
              fontFamily="Noto Serif SC, Songti SC, serif"
            >
              {sp.name}
            </text>
          </g>
        ))}
      </g>

      {/* Expressive double vermilion calligraphy redaction slashing directly across the 7th Sector (七房 at -52 deg) */}
      <g stroke="#d70015" strokeLinecap="round" fill="none">
        <path d="M 626 206 Q 674 176 742 146" strokeWidth="3.8" opacity="0.88" />
        <path d="M 636 220 Q 684 190 748 164" strokeWidth="2.1" opacity="0.74" />
        <path d="M 672 152 L 694 202 M 704 138 L 722 188" strokeWidth="1.15" opacity="0.46" />
      </g>

      {/* Ornate Center Submerged Shrine Compass Rosette */}
      <g transform="translate(600, 302)">
        <circle r="44" fill="#fdfbf5" stroke="#2c2721" strokeWidth="1.8" />
        <circle r="37" fill="none" stroke="#2c2721" strokeWidth="0.8" strokeDasharray="2.5 2.5" strokeOpacity="0.55" />
        <polygon points="0,-28 5,-5 28,0 5,5 0,28 -5,5 -28,0 -5,-5" fill="#1d1d1f" opacity="0.14" />
        <polygon points="0,-18 3,-3 18,0 3,3 0,18 -3,3 -18,0 -3,-3" transform="rotate(45)" fill="#1d1d1f" opacity="0.12" />
        <text
          y="-2"
          textAnchor="middle"
          fill="#1d1d1f"
          fontSize="16"
          fontWeight="700"
          fontFamily="Noto Serif SC, Songti SC, serif"
          letterSpacing="3"
        >
          沉水
        </text>
        <text
          y="15"
          textAnchor="middle"
          fill="#b91c1c"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="Geist Mono, Consolas, monospace"
        >
          BX-1996-07
        </text>
      </g>

      {/* Intricate Carved Traditional Chinese Square Seal (白汐七房) */}
      <g transform="translate(808, 444) rotate(-7)" opacity="0.88">
        <rect x="-33" y="-33" width="66" height="66" rx="5" fill="#d70015" fillOpacity="0.08" stroke="#d70015" strokeWidth="2.8" />
        <rect x="-27" y="-27" width="54" height="54" rx="2" fill="none" stroke="#d70015" strokeWidth="0.9" />
        <line x1="0" y1="-27" x2="0" y2="27" stroke="#d70015" strokeWidth="0.8" strokeOpacity="0.55" />
        <line x1="-27" y1="0" x2="27" y2="0" stroke="#d70015" strokeWidth="0.8" strokeOpacity="0.55" />
        <text x="-13.5" y="-7" textAnchor="middle" fill="#d70015" fontSize="14.5" fontWeight="700" fontFamily="Noto Serif SC, serif">白</text>
        <text x="13.5" y="-7" textAnchor="middle" fill="#d70015" fontSize="14.5" fontWeight="700" fontFamily="Noto Serif SC, serif">汐</text>
        <text x="-13.5" y="18.5" textAnchor="middle" fill="#d70015" fontSize="14.5" fontWeight="700" fontFamily="Noto Serif SC, serif">七</text>
        <text x="13.5" y="18.5" textAnchor="middle" fill="#d70015" fontSize="14.5" fontWeight="700" fontFamily="Noto Serif SC, serif">房</text>
      </g>

      {/* 5 Layered Rows of Engraved Seigaiha (青海波) Tidal Water Arcs */}
      <g className="svg-wave-float" fill="none">
        <path d="M 0 510 Q 300 486 600 508 T 1200 500 L 1200 640 L 0 640 Z" fill={`url(#${uid}-water)`} />
        {seigaihaArcs.map((a, idx) => (
          <g key={idx} stroke="#365768" strokeOpacity={0.2 + a.row * 0.048} strokeWidth="0.85">
            <circle cx={a.cx} cy={a.cy} r="30" fill="#f3ede0" fillOpacity="0.46" />
            <circle cx={a.cx} cy={a.cy} r="24" />
            <circle cx={a.cx} cy={a.cy} r="18" />
            <circle cx={a.cx} cy={a.cy} r="12" />
            <circle cx={a.cx} cy={a.cy} r="6" />
          </g>
        ))}
      </g>
    </svg>
  );
};
