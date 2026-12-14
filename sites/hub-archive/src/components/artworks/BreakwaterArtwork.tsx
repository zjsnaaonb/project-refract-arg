import React, { useId, useMemo } from 'react';

interface Props {
  className?: string;
}

/**
 * 2004 · 白汐雾海灯塔 — Ultra-fine copperplate coastal woodblock × atmospheric horizon vector artwork.
 */
export const BreakwaterArtwork: React.FC<Props> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  // 76 procedurally sculpted dual-harmonic perspective ocean waves
  const oceanWaves = useMemo(() => {
    const rows: Array<{ d: string; opacity: number; width: number; color: string }> = [];
    const total = 76;
    for (let i = 0; i < total; i++) {
      const u = i / (total - 1);
      const yBase = 382 + Math.pow(u, 1.92) * 256;
      const amp = 0.8 + Math.pow(u, 1.65) * 10.5;
      const freq = 0.011 + (1 - u) * 0.022;
      const phase = i * 0.92;
      let d = `M 0 ${yBase.toFixed(1)}`;
      for (let x = 20; x <= 1200; x += 20) {
        const y =
          yBase +
          Math.sin(x * freq + phase) * amp +
          Math.cos(x * freq * 0.54 - phase * 0.8) * amp * 0.45 +
          Math.sin(x * freq * 1.9 + phase * 1.4) * amp * 0.16;
        d += ` L ${x} ${y.toFixed(1)}`;
      }
      rows.push({
        d,
        opacity: i % 4 === 0 ? 0.18 + u * 0.44 : 0.07 + u * 0.22,
        width: i % 4 === 0 ? 0.75 + u * 1.4 : 0.5 + u * 0.75,
        color: i % 5 === 0 ? '#ffffff' : i % 2 === 0 ? '#d8e6f4' : '#24384c',
      });
    }
    return rows;
  }, []);

  // 72 shimmering golden-ivory water reflection flecks below the lantern
  const shimmerFlecks = useMemo(() => {
    return Array.from({ length: 72 }, (_, i) => {
      const u = i / 71;
      const y = 390 + Math.pow(u, 1.58) * 232;
      const spread = 16 + u * 86;
      const offset = Math.sin(i * 4.37) * spread * 0.65;
      const len = (10 + (i % 7) * 5) * (0.45 + u * 0.9);
      return {
        x1: 774 + offset - len / 2,
        x2: 774 + offset + len / 2,
        y,
        opacity: (1 - u * 0.6) * (0.28 + (i % 4) * 0.14),
        w: 0.8 + u * 1.6,
      };
    });
  }, []);

  // 48 fine optical radial starburst filaments around the Fresnel lens
  const lanternRays = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const rad = (i * 7.5 * Math.PI) / 180;
      const isMajor = i % 4 === 0;
      const isMid = i % 2 === 0;
      const r1 = 20;
      const r2 = isMajor ? 185 : isMid ? 112 : 66;
      return {
        x1: 774 + Math.cos(rad) * r1,
        y1: 184 + Math.sin(rad) * r1,
        x2: 774 + Math.cos(rad) * r2,
        y2: 184 + Math.sin(rad) * r2,
        opacity: isMajor ? 0.38 : isMid ? 0.22 : 0.12,
        w: isMajor ? 1.05 : 0.65,
      };
    });
  }, []);

  // 64 individually shaded running-bond granite masonry blocks on the seawall embankment
  const masonryBlocks = useMemo(() => {
    const blocks: Array<{ x: number; y: number; w: number; h: number; fill: string }> = [];
    const tones = ['#cfd9e4', '#dbe3ec', '#c3cfdc', '#e5ecf2', '#b7c5d4'];
    for (let row = 0; row < 4; row++) {
      const y = 342 + row * 7.2;
      const offset = row % 2 === 0 ? 0 : 9;
      for (let col = 0; col < 12; col++) {
        const x = 674 + col * 18 - offset;
        if (x < 670 || x > 872) continue;
        blocks.push({
          x,
          y,
          w: 16.8,
          h: 6.1,
          fill: tones[(row * 5 + col * 3) % tones.length]!,
        });
      }
    }
    return blocks;
  }, []);

  // 56 fine copperplate engraving shadow cross-hatches along the basalt headland cliff
  const cliffHatches = useMemo(() => {
    const segs: Array<[number, number, number, number, number]> = [];
    for (let i = 0; i < 56; i++) {
      const x = 492 + i * 12.2;
      const ridge =
        i < 16
          ? 406 - i * 2.2
          : i < 34
            ? 370 + Math.sin(i * 0.5) * 4
            : 374 + (i - 34) * 1.9;
      const len = 14 + (i % 6) * 5.5;
      segs.push([x, ridge, x - 11, ridge + len, 0.22 + (i % 3) * 0.12]);
      if (i % 2 === 0) {
        segs.push([x - 4, ridge + 6, x + 7, ridge + len * 0.72, 0.14]);
      }
    }
    return segs;
  }, []);

  // 42 fine coastal surf foam droplets & backwash flecks
  const sprayDots = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => {
      const x = 460 + i * 17.5 + Math.sin(i * 3.1) * 7;
      const y = 414 + Math.cos(i * 2.3) * 7 + (i > 24 ? (i - 24) * 0.9 : 0);
      return { cx: x, cy: y, r: 0.9 + (i % 4) * 0.55, op: 0.35 + (i % 3) * 0.2 };
    });
  }, []);

  // Upper twilight zenith faint stars
  const zenithStars = useMemo(() => {
    return Array.from({ length: 34 }, (_, i) => ({
      cx: ((i * 197 + 43) % 1160) + 20,
      cy: ((i * 89 + 19) % 165) + 12,
      r: i % 6 === 0 ? 1.35 : 0.75,
      op: 0.22 + (i % 5) * 0.12,
    }));
  }, []);

  // 21 fine wrought-iron gallery balusters + decorative filigree rings
  const balusters = Array.from({ length: 21 }, (_, i) => 739 + i * 3.5);

  // Curved iron service stairway steps descending left side of stone quay
  const stairPosts = Array.from({ length: 11 }, (_, i) => ({
    x: 676 - i * 9.5,
    yTop: 344 + i * 4.4,
    yBot: 356 + i * 4.6,
  }));

  return (
    <svg
      className={`archival-svg svg-breakwater ${className}`}
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="2004年白汐雾海灯塔超精细铜版矢量插画"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6c89aa" />
          <stop offset="22%" stopColor="#93aec9" />
          <stop offset="48%" stopColor="#bdd1e3" />
          <stop offset="74%" stopColor="#e1eaf2" />
          <stop offset="92%" stopColor="#f5f3ec" />
          <stop offset="100%" stopColor="#fcf6e8" />
        </linearGradient>
        <radialGradient id={`${uid}-dawn`} cx="65%" cy="30%" r="54%">
          <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.92" />
          <stop offset="32%" stopColor="#e8f2fc" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#6c89aa" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-sea`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8fa8be" />
          <stop offset="18%" stopColor="#6f8ba6" />
          <stop offset="48%" stopColor="#486480" />
          <stop offset="78%" stopColor="#2c435a" />
          <stop offset="100%" stopColor="#192838" />
        </linearGradient>
        <linearGradient id={`${uid}-cloud`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#dbe6f2" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#9ab2ca" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`${uid}-rfar`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7f98b2" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#d8e3ee" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={`${uid}-rmid`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#58718b" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#b5c7d9" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id={`${uid}-cdark`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4b5e72" />
          <stop offset="48%" stopColor="#2c3b4b" />
          <stop offset="100%" stopColor="#16202b" />
        </linearGradient>
        <linearGradient id={`${uid}-clit`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8296aa" />
          <stop offset="100%" stopColor="#4c6075" />
        </linearGradient>
        <linearGradient id={`${uid}-stone`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="36%" stopColor="#f6f9fc" />
          <stop offset="68%" stopColor="#d2dde8" />
          <stop offset="88%" stopColor="#a7b9cc" />
          <stop offset="100%" stopColor="#8a9eb3" />
        </linearGradient>
        <linearGradient id={`${uid}-beamr`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#fff9db" stopOpacity="0.86" />
          <stop offset="25%" stopColor="#fef3c7" stopOpacity="0.38" />
          <stop offset="65%" stopColor="#e0f2fe" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-beaml`} x1="100%" y1="50%" x2="0%" y2="50%">
          <stop offset="0%" stopColor="#fff9db" stopOpacity="0.68" />
          <stop offset="30%" stopColor="#e0f2fe" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-lglow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffef0" stopOpacity="1" />
          <stop offset="20%" stopColor="#fde68a" stopOpacity="0.68" />
          <stop offset="52%" stopColor="#bae6fd" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <filter id={`${uid}-fine`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>

      {/* Atmospheric gradient dawn sky */}
      <rect width="1200" height="392" fill={`url(#${uid}-sky)`} />
      <rect width="1200" height="392" fill={`url(#${uid}-dawn)`} />

      {/* Subtle pinprick stars in upper indigo zenith */}
      <g fill="#ffffff">
        {zenithStars.map((st, idx) => (
          <circle key={idx} cx={st.cx} cy={st.cy} r={st.r} opacity={st.op} />
        ))}
      </g>

      {/* Sculpted high-altitude stratus cloud decks with luminous pearl rims */}
      <g>
        <path
          d="M -20 198 C 80 172 165 186 250 168 C 340 150 430 178 535 170 C 625 164 695 190 790 198 L -20 198 Z"
          fill={`url(#${uid}-cloud)`}
          opacity="0.7"
        />
        <path
          d="M 460 132 C 580 104 690 124 810 106 C 930 88 1050 116 1220 102 L 1220 162 L 460 162 Z"
          fill={`url(#${uid}-cloud)`}
          opacity="0.58"
        />
        <path
          d="M 100 176 C 185 162 270 170 360 162"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.1"
          strokeOpacity="0.65"
        />
        <path
          d="M 620 114 C 740 98 860 110 980 96"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1"
          strokeOpacity="0.58"
        />
      </g>

      {/* Delicate crescent moon + subtle atmospheric corona */}
      <g transform="translate(228, 108)" opacity="0.82">
        <circle r="54" fill="none" stroke="#ffffff" strokeWidth="0.7" strokeOpacity="0.28" strokeDasharray="2 5" />
        <circle r="24" fill="#ffffff" opacity="0.22" filter={`url(#${uid}-fine)`} />
        <path d="M 4 -15 A 16 16 0 1 0 4 15 A 12.2 12.2 0 1 1 4 -15 Z" fill="#fffdf6" />
      </g>

      {/* Layered distant archipelago mountain ridges & old Baixi port skyline in sea-fog */}
      <path d="M 0 374 Q 105 282 230 308 T 470 326 Q 585 336 690 374 Z" fill={`url(#${uid}-rfar)`} />
      <path d="M 410 374 Q 555 304 695 322 T 960 296 Q 1090 278 1200 314 L 1200 374 Z" fill={`url(#${uid}-rfar)`} opacity="0.8" />
      <path d="M 0 378 Q 95 322 215 336 T 435 348 Q 515 356 595 378 Z" fill={`url(#${uid}-rmid)`} />
      <path d="M 870 378 Q 975 318 1082 332 T 1200 316 L 1200 378 Z" fill={`url(#${uid}-rmid)`} />

      {/* Tiny distant Baixi old harbor industrial skyline & faint twinkling sodium lights */}
      <g opacity="0.46">
        <g fill="#4f6780">
          <rect x="64" y="346" width="16" height="24" />
          <rect x="84" y="352" width="22" height="18" />
          <polygon points="112,370 112,350 132,344 132,370" />
          <rect x="148" y="340" width="10" height="30" />
          <rect x="176" y="354" width="26" height="16" />
        </g>
        <g stroke="#4f6780" strokeWidth="1.2" fill="none">
          <path d="M 118 350 L 118 318 L 146 310 M 118 326 L 138 313 M 118 338 L 106 350" />
          <path d="M 164 352 L 164 326 L 188 320 M 164 334 L 180 322" />
          <line x1="214" y1="354" x2="214" y2="332" />
        </g>
        {/* Warm tiny distant harbor beacon pinpoints */}
        <circle cx="94" cy="360" r="1.4" fill="#fde68a" />
        <circle cx="153" cy="348" r="1.3" fill="#fde68a" />
        <circle cx="188" cy="360" r="1.2" fill="#fde68a" />
        <circle cx="214" cy="332" r="1.5" fill="#ff3b30" className="svg-ripple-pulse" />
      </g>

      {/* Deep winter ocean ground */}
      <rect y="376" width="1200" height="264" fill={`url(#${uid}-sea)`} />

      {/* Stratified flowing sea-fog veil along the waterline */}
      <g className="svg-fog-drift">
        <path
          d="M -40 370 C 90 340 200 358 340 342 C 470 328 570 356 710 346 C 850 338 970 324 1110 344 L 1240 350 L 1240 392 L -40 392 Z"
          fill="#ffffff"
          opacity="0.54"
          filter={`url(#${uid}-fine)`}
        />
      </g>

      {/* 76 procedurally sculpted perspective ocean wave crests & troughs */}
      <g fill="none">
        {oceanWaves.map((w, idx) => (
          <path key={idx} d={w.d} stroke={w.color} strokeOpacity={w.opacity} strokeWidth={w.width} />
        ))}
      </g>

      {/* 72 vertical golden-ivory reflected lighthouse glints broken across waves */}
      <g stroke="#fff8dc" strokeLinecap="round">
        {shimmerFlecks.map((s, idx) => (
          <line key={idx} x1={s.x1} y1={s.y} x2={s.x2} y2={s.y} strokeOpacity={s.opacity} strokeWidth={s.w} />
        ))}
      </g>

      {/* Distant red maritime navigation buoy bobbing in the left bay */}
      <g transform="translate(268, 466)">
        <ellipse cx="0" cy="8" rx="18" ry="4" fill="#ffffff" opacity="0.24" />
        <polygon points="-7,6 7,6 4,-10 -4,-10" fill="#b91c1c" />
        <line x1="0" y1="-10" x2="0" y2="-18" stroke="#1e293b" strokeWidth="1.3" />
        <circle cx="0" cy="-19" r="2.2" fill="#ff3b30" className="svg-ripple-pulse" />
        <circle cx="0" cy="-19" r="9" fill="#ff3b30" opacity="0.25" filter={`url(#${uid}-fine)`} />
      </g>

      {/* Volumetric Fresnel lantern light beams + 48 optical starburst rays */}
      <g className="svg-beam-pulse">
        <polygon points="774,184 1200,44 1200,324" fill={`url(#${uid}-beamr)`} filter={`url(#${uid}-soft)`} />
        <polygon points="774,184 1200,116 1200,252" fill={`url(#${uid}-beamr)`} opacity="0.62" />
        <polygon points="774,184 40,56 40,300" fill={`url(#${uid}-beaml)`} filter={`url(#${uid}-soft)`} />
        <polygon points="774,184 210,122 210,248" fill={`url(#${uid}-beaml)`} opacity="0.46" />
        <circle cx="774" cy="184" r="118" fill={`url(#${uid}-lglow)`} />
        <g stroke="#fffdf2">
          {lanternRays.map((r, i) => (
            <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} strokeOpacity={r.opacity} strokeWidth={r.w} />
          ))}
        </g>
      </g>

      {/* Chiseled Basalt Coastal Promontory, Dressed Granite Seawall, Iron Staircase & Pines */}
      <g>
        {/* Main faceted basalt rock mass */}
        <path
          d="M 468 416 L 538 390 L 606 372 L 682 362 L 866 362 L 966 380 L 1084 398 L 1200 416 L 1200 448 L 438 424 Z"
          fill={`url(#${uid}-cdark)`}
        />
        {/* Illuminated chiseled cliff planes */}
        <polygon points="538,390 606,372 670,388 578,410" fill={`url(#${uid}-clit)`} />
        <polygon points="670,362 866,362 900,386 670,388" fill="#5e7286" />
        <polygon points="866,362 966,380 996,408 900,386" fill="#3a4c5e" />
        <polygon points="966,380 1084,398 1126,426 996,408" fill="#52677c" />

        {/* 64 individual running-bond granite masonry blocks on seawall embankment */}
        <g stroke="#64748b" strokeWidth="0.65" strokeOpacity="0.65">
          <rect x="670" y="340" width="206" height="32" rx="2" fill="#8fa0b2" />
          {masonryBlocks.map((b, idx) => (
            <rect key={idx} x={b.x} y={b.y} width={b.w} height={b.h} rx="0.8" fill={b.fill} />
          ))}
          {/* Top stone parapet coping cornice */}
          <rect x="666" y="336" width="214" height="5" rx="1.5" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="0.8" />
        </g>

        {/* Curved exterior iron service stairway descending left embankment */}
        <g stroke="#263342" strokeLinecap="round">
          <line x1="676" y1="344" x2="574" y2="391" strokeWidth="2.0" />
          <line x1="676" y1="356" x2="574" y2="404" strokeWidth="2.8" />
          {stairPosts.map((sp, idx) => (
            <line key={idx} x1={sp.x} y1={sp.yTop} x2={sp.x} y2={sp.yBot} strokeWidth="1.2" />
          ))}
        </g>

        {/* Wind-sculpted coastal black-pine silhouettes clinging to right headland */}
        <g fill="#1c2936" opacity="0.88">
          <path d="M 906 374 L 908 354 M 908 356 Q 896 352 888 357 Q 898 361 908 360 Q 918 355 926 360 Q 916 363 908 363" stroke="#1c2936" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="902" cy="354" rx="13" ry="4.5" />
          <ellipse cx="916" cy="358" rx="11" ry="3.8" />
          <ellipse cx="944" cy="368" rx="11" ry="3.8" />
          <ellipse cx="954" cy="372" rx="9" ry="3.2" />
        </g>

        {/* 56 fine copperplate engraving shadow hatches across rock face */}
        <g stroke="#0b131e">
          {cliffHatches.map(([x1, y1, x2, y2, op], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity={op} strokeWidth="0.95" />
          ))}
        </g>

        {/* Frothy layered breaking surf lines & 42 fine sea-spray droplets */}
        <path
          d="M 436 423 Q 510 410 592 419 T 764 416 T 948 424 T 1196 438"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeOpacity="0.72"
          strokeLinecap="round"
        />
        <path
          d="M 476 430 Q 574 420 682 427 T 902 429 T 1152 442"
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="1.35"
          strokeOpacity="0.52"
          strokeDasharray="16 8"
        />
        <g fill="#ffffff">
          {sprayDots.map((d, idx) => (
            <circle key={idx} cx={d.cx} cy={d.cy} r={d.r} opacity={d.op} />
          ))}
        </g>
      </g>

      {/* Masterwork Architectural Coastal Lighthouse */}
      <g>
        {/* Rusticated granite pedestal plinth */}
        <polygon points="731,336 817,336 809,320 739,320" fill="#9fb0c2" stroke="#64748b" strokeWidth="0.8" />
        <line x1="735" y1="328" x2="813" y2="328" stroke="#64748b" strokeWidth="0.7" strokeOpacity="0.6" />

        {/* Tapered fluted ashlar masonry tower */}
        <polygon points="740,320 754,214 794,214 808,320" fill={`url(#${uid}-stone)`} stroke="#889bae" strokeWidth="0.7" />
        {/* Fine vertical fluting & ashlar stone courses */}
        <g stroke="#7d90a5" strokeOpacity="0.32" strokeWidth="0.8">
          <line x1="752" y1="320" x2="762" y2="214" />
          <line x1="766" y1="320" x2="770" y2="214" />
          <line x1="782" y1="320" x2="778" y2="214" />
          <line x1="796" y1="320" x2="786" y2="214" />
          {[230, 246, 278, 294, 308].map((cy) => (
            <line key={cy} x1="744" y1={cy} x2="804" y2={cy} />
          ))}
        </g>

        {/* Maritime sapphire-cobalt identification band with cylindrical shadow */}
        <polygon points="750,250 798,250 801,272 747,272" fill="#0066cc" />
        <polygon points="774,250 798,250 801,272 774,272" fill="#003d7a" opacity="0.46" />
        <line x1="750" y1="252" x2="798" y2="252" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.9" />

        {/* Arched granite doorway with recessed keystone & fanlight transom */}
        <path d="M 764 320 L 764 298 A 10 10 0 0 1 784 298 L 784 320 Z" fill="#475569" />
        <path d="M 767 320 L 767 299 A 7 7 0 0 1 781 299 L 781 320 Z" fill="#1e293b" />
        <path d="M 768 299 A 6 6 0 0 1 780 299 Z" fill="#fde68a" opacity="0.45" />
        <rect x="770" y="279" width="8" height="12" rx="1.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.7" />
        <rect x="770" y="226" width="8" height="12" rx="1.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.7" />

        {/* Ornate corbel brackets supporting cantilevered watch gallery */}
        <polygon points="739,214 809,214 798,224 750,224" fill="#90a2b5" />
        {[748, 758, 768, 779, 789, 799].map((cx) => (
          <path key={cx} d={`M ${cx} 214 L ${cx} 224 L ${cx + 3} 221 Z`} fill="#64748b" />
        ))}
        <rect x="736" y="208" width="76" height="6" rx="2" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.7" />

        {/* Double-tier wrought-iron balustrade with 21 balusters & filigree rings */}
        <g stroke="#233040" strokeWidth="1.05" fill="none">
          <line x1="738" y1="193" x2="810" y2="193" strokeWidth="1.6" />
          <line x1="738" y1="201" x2="810" y2="201" strokeWidth="0.9" strokeOpacity="0.65" />
          {balusters.map((bx, i) => (
            <line key={i} x1={bx} y1="193" x2={bx} y2="208" />
          ))}
          {[746, 760, 774, 788, 802].map((rx) => (
            <circle key={rx} cx={rx} cy="197" r="2.6" strokeWidth="0.8" />
          ))}
        </g>

        {/* Multi-tier Fresnel glass dioptric drum inside diamond-mullion lantern room */}
        <rect x="754" y="162" width="40" height="46" rx="2" fill="#e0f2fe" stroke="#233040" strokeWidth="1.6" />
        <rect x="760" y="167" width="28" height="35" rx="4" fill="#fffbeb" />
        {/* Concentric dioptric prism lens bands */}
        <g stroke="#f59e0b" strokeOpacity="0.58" strokeWidth="0.9" fill="none">
          {[173, 179, 185, 191, 197].map((ly) => (
            <line key={ly} x1="761" y1={ly} x2="787" y2={ly} />
          ))}
          <circle cx="774" cy="185" r="8.5" fill="#fde047" fillOpacity="0.88" />
          <circle cx="774" cy="185" r="4" fill="#ffffff" />
        </g>
        {/* Fine diamond astragal glass lattice */}
        <g stroke="#233040" strokeWidth="0.85" strokeOpacity="0.55">
          <line x1="754" y1="162" x2="794" y2="208" />
          <line x1="794" y1="162" x2="754" y2="208" />
          <line x1="764" y1="162" x2="764" y2="208" />
          <line x1="774" y1="162" x2="774" y2="208" />
          <line x1="784" y1="162" x2="784" y2="208" />
        </g>

        {/* Ribbed copper cupola dome, brass ventilator sphere, weathervane & lightning spire */}
        <path d="M 751 162 C 753 141 795 141 797 162 Z" fill="#233040" />
        <path d="M 755 162 C 758 145 774 143 778 162 Z" fill="#4c6278" opacity="0.55" />
        <path d="M 766 162 Q 770 144 774 142 Q 778 144 782 162" fill="none" stroke="#94a3b8" strokeOpacity="0.4" strokeWidth="0.8" />
        <circle cx="774" cy="143" r="4.2" fill="#d4a353" stroke="#233040" strokeWidth="0.9" />
        <line x1="774" y1="118" x2="774" y2="139" stroke="#233040" strokeWidth="1.6" strokeLinecap="round" />
        {/* Delicate weathervane crossbar */}
        <line x1="764" y1="128" x2="784" y2="128" stroke="#233040" strokeWidth="1.1" />
        <polygon points="784,128 779,125.5 779,130.5" fill="#233040" />
      </g>

      {/* Graceful coastal seabird flock banking across misty dawn */}
      <g fill="none" stroke="#2f4256" strokeLinecap="round" opacity="0.68">
        <path d="M 412 174 Q 421 166 430 173 Q 439 166 448 174" strokeWidth="1.75" />
        <path d="M 462 150 Q 469 144 476 149 Q 483 144 490 150" strokeWidth="1.4" />
        <path d="M 380 198 Q 385 194 390 197 Q 395 194 400 198" strokeWidth="1.15" />
        <path d="M 914 140 Q 922 133 930 139 Q 938 133 946 140" strokeWidth="1.5" />
        <path d="M 958 164 Q 963 160 968 163 Q 973 160 978 164" strokeWidth="1.15" />
      </g>
    </svg>
  );
};
