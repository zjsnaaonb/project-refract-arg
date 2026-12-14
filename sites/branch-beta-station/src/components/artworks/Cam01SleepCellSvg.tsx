import React, { useId, useMemo } from 'react';

interface CamProps {
  isAnomaly: boolean;
}

/**
 * CAM-01 · B3-0412 Anechoic Sleep Isolation Cell — High-density procedural IR night-vision artwork.
 */
export const Cam01SleepCellSvg: React.FC<CamProps> = ({ isAnomaly }) => {
  const uid = useId().replace(/:/g, '');

  // 96 individually lit & shadowed pyramidal anechoic acoustic baffles across the rear chamber wall
  const acousticWedges = useMemo(() => {
    const items: Array<{
      x: number;
      y: number;
      w: number;
      h: number;
      alt: boolean;
    }> = [];
    const cols = 16;
    const rows = 6;
    const x0 = 204;
    const y0 = 136;
    const cellW = 552 / cols;
    const cellH = 264 / rows;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        items.push({
          x: x0 + c * cellW,
          y: y0 + r * cellH,
          w: cellW,
          h: cellH,
          alt: (r + c) % 2 === 0,
        });
      }
    }
    return items;
  }, []);

  // Perspective floor seams radiating from chamber vanishing center (480, 120)
  const floorSeams = useMemo(() => {
    const verticals: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let i = 0; i <= 10; i += 1) {
      const topX = 204 + (552 * i) / 10;
      const botX = -120 + (1200 * i) / 10;
      verticals.push({ x1: topX, y1: 400, x2: botX, y2: 540 });
    }
    const horizontals = [414, 431, 452, 478, 510];
    return { verticals, horizontals };
  }, []);

  // 16 hex rivets along the armored bulkhead door frame
  const doorRivets = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let y = 202; y <= 392; y += 38) {
      pts.push([602, y], [712, y]);
    }
    pts.push([630, 198], [657, 198], [684, 198]);
    return pts;
  }, []);

  // 4-channel clinical polysomnography traces on bedside cart (positioned at x=306 beside headboard)
  const bioTraces = useMemo(() => {
    return [0, 1, 2, 3].map((row) => {
      const baseY = 258 + row * 12;
      let d = `M 313 ${baseY}`;
      for (let dx = 2; dx <= 68; dx += 2) {
        const spike =
          row === 0 && dx % 18 === 6
            ? isAnomaly
              ? -8
              : -5
            : Math.sin(dx * (0.45 + row * 0.25)) * (isAnomaly ? 2.4 : 1.1);
        d += ` L ${313 + dx} ${(baseY + spike).toFixed(1)}`;
      }
      return d;
    });
  }, [isAnomaly]);

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-ceil`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0f1822" />
          <stop offset="100%" stopColor="#1b2a38" />
        </linearGradient>
        <linearGradient id={`${uid}-wall-l`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0e161f" />
          <stop offset="100%" stopColor="#1a2937" />
        </linearGradient>
        <linearGradient id={`${uid}-wall-r`} x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#0b121a" />
          <stop offset="100%" stopColor="#172432" />
        </linearGradient>
        <linearGradient id={`${uid}-floor`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#172430" />
          <stop offset="48%" stopColor="#101a24" />
          <stop offset="100%" stopColor="#080e14" />
        </linearGradient>
        <linearGradient id={`${uid}-ir-cone`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#8cb4d9" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0c151f" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-seep`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#0c151f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-figure-shade`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#2b3847" />
          <stop offset="45%" stopColor="#111923" />
          <stop offset="100%" stopColor="#05080c" />
        </linearGradient>
        <filter id={`${uid}-soft`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* Deep chamber architecture */}
      <polygon points="0,0 960,0 756,136 204,136" fill={`url(#${uid}-ceil)`} />
      <polygon points="0,0 204,136 204,400 0,540" fill={`url(#${uid}-wall-l)`} />
      <polygon points="960,0 756,136 756,400 960,540" fill={`url(#${uid}-wall-r)`} />
      <polygon points="204,400 756,400 960,540 0,540" fill={`url(#${uid}-floor)`} />

      {/* Overhead IR illuminator beam & recessed perforated HVAC vent */}
      <polygon points="390,0 570,0 820,540 140,540" fill={`url(#${uid}-ir-cone)`} />
      <polygon points="410,36 550,36 534,74 426,74" fill="#0d1620" stroke="#30455a" strokeWidth="1.2" />
      {[434, 454, 474, 494, 514].map((vx) => (
        <line key={vx} x1={vx} y1="40" x2={vx + (480 - vx) * 0.14} y2="70" stroke="#223446" strokeWidth="1" />
      ))}

      {/* Side wall conduit piping & acoustic wall strip ribs */}
      {[180, 236, 294, 354].map((wy, i) => (
        <g key={wy} stroke="#283b4e" strokeWidth="1.2" fill="none">
          <line x1={38 + i * 38} y1={42 + i * 24} x2={38 + i * 38} y2={486 - i * 24} />
          <line x1={922 - i * 38} y1={42 + i * 24} x2={922 - i * 38} y2={486 - i * 24} />
        </g>
      ))}

      {/* 96 Procedurally sculpted pyramidal anechoic acoustic foam baffles on rear wall */}
      <rect x="204" y="136" width="552" height="264" fill="#101923" stroke="#2c4156" strokeWidth="1.5" />
      <g>
        {acousticWedges.map((w, idx) => (
          <g key={idx}>
            <polygon
              points={`${w.x},${w.y} ${w.x + w.w},${w.y} ${w.x + w.w * 0.5},${w.y + w.h * 0.45}`}
              fill={w.alt ? '#1c2c3c' : '#182635'}
            />
            <polygon
              points={`${w.x},${w.y} ${w.x + w.w * 0.5},${w.y + w.h * 0.45} ${w.x},${w.y + w.h}`}
              fill="#14202d"
            />
            <polygon
              points={`${w.x + w.w},${w.y} ${w.x + w.w},${w.y + w.h} ${w.x + w.w * 0.5},${w.y + w.h * 0.45}`}
              fill="#0c151f"
            />
            <polygon
              points={`${w.x},${w.y + w.h} ${w.x + w.w * 0.5},${w.y + w.h * 0.45} ${w.x + w.w},${w.y + w.h}`}
              fill="#091119"
            />
          </g>
        ))}
      </g>

      {/* Recessed Heavy Armored Marine Bulkhead Door B3-0412 */}
      <g>
        <rect x="596" y="190" width="124" height="210" fill="#1a2836" stroke="#3c5268" strokeWidth="2" />
        <rect x="610" y="202" width="96" height="196" fill="#15212d" stroke="#2e4155" strokeWidth="1" />
        {/* Reinforced narrow observation slit */}
        <rect x="640" y="220" width="36" height="54" rx="2" fill="#091018" stroke="#476078" strokeWidth="1.6" />
        <line x1="646" y1="226" x2="668" y2="268" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1" />
        {/* Heavy cam handle + magnetic lock box */}
        <rect x="615" y="294" width="18" height="32" rx="2" fill="#2a3d50" stroke="#536d87" strokeWidth="1" />
        <line x1="624" y1="304" x2="638" y2="304" stroke="#9fb6cc" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="624" cy="284" r="2.6" fill={isAnomaly ? '#ef4444' : '#22c55e'} />
        {/* 16 frame hex bolts */}
        <g fill="#5b748d">
          {doorRivets.map(([rx, ry], idx) => (
            <circle key={idx} cx={rx} cy={ry} r="2" />
          ))}
        </g>
      </g>

      {/* Floor perspective seams + sunken drainage grate */}
      <g stroke="#213242" strokeWidth="1">
        {floorSeams.verticals.map((s, idx) => (
          <line key={idx} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} />
        ))}
        {floorSeams.horizontals.map((y) => (
          <line key={y} x1="0" y1={y} x2="960" y2={y} strokeOpacity="0.65" />
        ))}
      </g>

      {/* Clinical Stainless Hospital Bed, Guardrails & Bedside 4-Channel Telemetry Console */}
      <g>
        {/* Bed headboard struts */}
        <line x1="234" y1="286" x2="234" y2="418" stroke="#4c647c" strokeWidth="4" />
        <line x1="256" y1="292" x2="256" y2="352" stroke="#3d5266" strokeWidth="3" />
        <line x1="234" y1="292" x2="340" y2="308" stroke="#58718a" strokeWidth="3.5" strokeLinecap="round" />

        {/* Steel chassis & lower bed shadow */}
        <polygon points="222,420 526,420 508,450 202,450" fill="#070c12" opacity="0.65" />
        <polygon points="244,334 532,334 504,422 212,422" fill="#28394a" stroke="#4c637a" strokeWidth="1.5" />
        <polygon points="212,422 504,422 504,438 212,438" fill="#182430" stroke="#364a5e" strokeWidth="1" />
        {/* Side safety rails */}
        <polyline points="266,356 382,356 376,386 256,386" fill="none" stroke="#6d87a1" strokeWidth="2.2" />

        {/* Pillow & mattress folds */}
        <polygon points="256,342 328,342 320,374 246,374" fill="#9fb2c4" stroke="#64798e" strokeWidth="1" />
        <line x1="258" y1="356" x2="314" y2="356" stroke="#6c8094" strokeWidth="0.9" opacity="0.7" />

        {/* Stainless IV pole + physiological fluid bag */}
        <line x1="226" y1="184" x2="226" y2="424" stroke="#5c748c" strokeWidth="2.4" />
        <line x1="212" y1="184" x2="240" y2="184" stroke="#5c748c" strokeWidth="2.2" />
        <rect x="208" y="190" width="12" height="22" rx="3" fill="#647c94" fillOpacity="0.55" stroke="#8aa2ba" strokeWidth="0.9" />

        {/* 4-Channel Bedside Polysomnography Cart (cleanly left of figure) */}
        <rect x="306" y="246" width="82" height="62" rx="3" fill="#091119" stroke="#475f76" strokeWidth="2" />
        <rect x="311" y="251" width="72" height="52" fill="#060c13" />
        <g fill="none" strokeWidth="1.15">
          {bioTraces.map((d, i) => (
            <path key={i} d={d} stroke={isAnomaly && i === 0 ? '#f87171' : i % 2 === 0 ? '#5eead4' : '#38bdf8'} />
          ))}
        </g>
        <text x="379" y="299" textAnchor="end" fill={isAnomaly ? '#f87171' : '#5eead4'} fontSize="7.5" fontFamily="Geist Mono, monospace">
          {isAnomaly ? '40.4Hz' : '1.8Hz'}
        </text>
        <rect x="340" y="308" width="14" height="32" fill="#2c3e50" />
      </g>

      {!isAnomaly ? (
        /* Normal state: sleeping silhouette curled calmly beneath sheet */
        <g>
          <path d="M 326 340 Q 422 326 516 350 L 494 414 L 248 414 Z" fill="#6e8499" stroke="#475d73" strokeWidth="1" />
          <path d="M 332 364 Q 412 356 488 378" fill="none" stroke="#495f75" strokeWidth="1.2" opacity="0.65" />
          <path d="M 310 384 Q 396 376 472 396" fill="none" stroke="#3f5468" strokeWidth="1.1" opacity="0.55" />
        </g>
      ) : (
        /* Anomaly state: disheveled empty bed, creeping seepage pool, & dark chiaroscuro IR figure staring up */
        <g>
          {/* Wrinkled thrown-back hospital bedding */}
          <path d="M 244 378 Q 340 358 492 372 L 478 414 L 236 418 Z" fill="#516578" opacity="0.72" />
          <path d="M 262 392 Q 350 380 458 394" fill="none" stroke="#2c3d4f" strokeWidth="1.4" />

          {/* Cold specular reservoir water seeping from under bulkhead door */}
          <ellipse cx="648" cy="414" rx="116" ry="26" fill={`url(#${uid}-seep)`} filter={`url(#${uid}-soft)`} />
          <path d="M 556 408 Q 620 400 714 406" stroke="#7dd3fc" strokeOpacity="0.28" strokeWidth="1.4" fill="none" />
          <path d="M 580 422 Q 644 415 702 421" stroke="#bae6fd" strokeOpacity="0.2" strokeWidth="1" fill="none" />

          {/* Atmospheric Chiaroscuro Near-Field Figure (sculpted shadows, gown drapery, tangled hair & IR eyeshine) */}
          <g>
            {/* Dark heavy floor & shoulder shadow mass */}
            <path
              d="M 328 540 C 338 452 372 394 452 380 L 482 372 L 512 380 C 592 394 626 452 636 540 Z"
              fill={`url(#${uid}-figure-shade)`}
            />
            {/* Hospital gown collarbone V-neck & vertical draped fabric creases */}
            <path d="M 446 382 L 482 426 L 518 382" fill="none" stroke="#3c4f63" strokeWidth="1.8" />
            <g stroke="#293949" strokeWidth="1.6" fill="none" opacity="0.8">
              <path d="M 412 406 Q 402 472 386 540" />
              <path d="M 444 422 Q 438 482 430 540" />
              <path d="M 482 434 L 482 540" />
              <path d="M 520 422 Q 526 482 534 540" />
              <path d="M 552 406 Q 562 472 578 540" />
            </g>

            {/* Neck & sternocleidomastoid shadow planes */}
            <path d="M 462 346 L 460 392 L 504 392 L 502 346 Z" fill="#0d131b" />
            <polygon points="462,354 482,390 468,390" fill="#1d2836" opacity="0.6" />

            {/* Sculpted asymmetric cranium & sunken hollow cheekbones (sharp rim lighting, zero round oval!) */}
            <path
              d="M 444 304 C 441 264 456 238 482 238 C 508 238 523 264 520 304 C 516 328 504 344 494 356 L 482 364 L 470 356 C 460 344 448 328 444 304 Z"
              fill="#0a0f16"
              stroke="#2d3e50"
              strokeWidth="0.9"
            />
            {/* Forehead, brow arch, nose bridge & hollow zygomatic catchlights */}
            <path
              d="M 454 290 Q 482 278 510 290 Q 508 262 482 258 Q 456 262 454 290 Z"
              fill="#425568"
              opacity="0.58"
            />
            <polygon points="477,290 487,290 489,324 482,329 475,324" fill="#4f6478" opacity="0.52" />
            <polygon points="452,318 468,314 466,336 456,332" fill="#324455" opacity="0.5" />
            <polygon points="512,318 496,314 498,336 508,332" fill="#324455" opacity="0.5" />

            {/* Tangled wet hair wisps hanging across face contour */}
            <g stroke="#040609" strokeWidth="2.8" fill="none" strokeLinecap="round">
              <path d="M 456 244 Q 446 276 442 324" />
              <path d="M 468 240 Q 464 268 458 298" />
              <path d="M 480 238 Q 482 262 477 288" />
              <path d="M 494 240 Q 498 268 503 296" />
              <path d="M 508 244 Q 518 278 522 326" />
            </g>

            {/* Carvings of deep shadowed eye sockets + narrow staring IR eye-shine slits */}
            <path d="M 453 298 Q 466 289 477 300 Q 466 312 453 302 Z" fill="#030508" />
            <path d="M 511 298 Q 498 289 487 300 Q 498 312 511 302 Z" fill="#030508" />
            <ellipse cx="466" cy="300" rx="5.5" ry="2.2" fill="#cbd5e1" opacity="0.82" />
            <ellipse cx="498" cy="300" rx="5.5" ry="2.2" fill="#cbd5e1" opacity="0.82" />
            <circle cx="466" cy="300" r="1.4" fill="#020305" />
            <circle cx="498" cy="300" r="1.4" fill="#020305" />
            <circle cx="465.3" cy="299.5" r="0.8" fill="#ffffff" />
            <circle cx="497.3" cy="299.5" r="0.8" fill="#ffffff" />

            {/* Tense grim jaw shadow */}
            <path d="M 472 340 Q 482 337 492 340" stroke="#030508" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        </g>
      )}
    </g>
  );
};
