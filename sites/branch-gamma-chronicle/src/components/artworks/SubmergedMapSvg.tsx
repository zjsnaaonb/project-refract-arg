import React, { useId, useMemo } from 'react';
import type { MapSurveySite } from '../../data/chronicleData.ts';

interface Props {
  waterLevelM: number;
  lowTideAnomaly: boolean;
  sites: MapSurveySite[];
  selectedSiteId: string | null;
  surveyedSites: string[];
  onSelectSite: (siteId: string) => void;
  className?: string;
}

/**
 * 1996 沉水村库区手绘水深舆图 × 2012 测绘叠层 — High-density procedural cartographic SVG.
 */
export const SubmergedMapSvg: React.FC<Props> = ({
  waterLevelM,
  lowTideAnomaly,
  sites,
  selectedSiteId,
  surveyedSites,
  onSelectSite,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  const { contours, hachures } = useMemo(() => {
    const paths: Array<{ d: string; elev: number; isIndex: boolean; rBase: number }> = [];
    const hach: Array<[number, number, number, number, number]> = [];
    const rings = 30;
    for (let k = 0; k < rings; k++) {
      const elev = 12 + k * 1.45;
      const rBase = 36 + k * 14.2;
      const pts: Array<[number, number]> = [];
      const steps = 100;
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const warp =
          Math.sin(theta * 3 + k * 0.14) * (9 + k * 0.5) +
          Math.cos(theta * 5 - k * 0.09) * (4.5 + k * 0.28) +
          Math.sin(theta * 2 + 0.72) * (15 + k * 0.65);
        const rx = (rBase + warp) * 1.32;
        const ry = (rBase + warp * 0.85) * 0.76;
        const px = 585 + Math.cos(theta) * rx;
        const py = 306 + Math.sin(theta) * ry;
        pts.push([px, py]);

        if (k > 2 && k % 5 === 0 && i % 5 === 0 && i < steps) {
          hach.push([px, py, px + Math.cos(theta) * 5.2, py + Math.sin(theta) * 4.1, elev]);
        }
      }
      const d =
        pts.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
      paths.push({ d, elev, isIndex: k % 4 === 0, rBase });
    }
    return { contours: paths, hachures: hach };
  }, []);

  const neatlineBars = useMemo(() => {
    const segs: Array<{ x: number; y: number; w: number; h: number; dark: boolean }> = [];
    const nx = 20;
    const wx = 1060 / nx;
    for (let i = 0; i < nx; i++) {
      segs.push({ x: 70 + i * wx, y: 24, w: wx, h: 5, dark: i % 2 === 0 });
      segs.push({ x: 70 + i * wx, y: 591, w: wx, h: 5, dark: i % 2 === 1 });
    }
    const ny = 12;
    const hy = 562 / ny;
    for (let i = 0; i < ny; i++) {
      segs.push({ x: 70, y: 29 + i * hy, w: 5, h: hy, dark: i % 2 === 0 });
      segs.push({ x: 1125, y: 29 + i * hy, w: 5, h: hy, dark: i % 2 === 1 });
    }
    return segs;
  }, []);

  const compassTicks = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => {
      const rad = (i * 10 * Math.PI) / 180;
      const major = i % 3 === 0;
      return {
        x1: 158 + Math.cos(rad) * (major ? 35 : 39),
        y1: 122 + Math.sin(rad) * (major ? 35 : 39),
        x2: 158 + Math.cos(rad) * 44,
        y2: 122 + Math.sin(rad) * 44,
        major,
      };
    });
  }, []);

  const seigaiha = useMemo(() => {
    const list: Array<{ cx: number; cy: number }> = [];
    for (let row = 0; row < 4; row++) {
      const cy = 516 + row * 22;
      const off = row % 2 === 0 ? 0 : 28;
      for (let cx = 120 + off; cx <= 1080; cx += 56) {
        list.push({ cx, cy });
      }
    }
    return list;
  }, []);

  const gridLines = useMemo(() => {
    const xs = [190, 320, 450, 585, 720, 850, 980];
    const ys = [110, 208, 306, 404, 502];
    return { xs, ys };
  }, []);

  const submergedRatio = Math.max(0, Math.min(1, (waterLevelM - 12) / 36));
  const waterRadiusX = 95 + submergedRatio * 395;
  const waterRadiusY = 58 + submergedRatio * 225;

  return (
    <svg
      className={`chronicle-map-svg ${className}`}
      viewBox="0 0 1200 620"
      role="img"
      aria-label="1996年白汐水库沉水村淹没区手绘等高线舆图"
    >
      <defs>
        <linearGradient id={`${uid}-paper`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbf8ef" />
          <stop offset="55%" stopColor="#f3ead7" />
          <stop offset="100%" stopColor="#e5d7bd" />
        </linearGradient>
        <radialGradient id={`${uid}-reservoir`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor={lowTideAnomaly ? '#283e4a' : '#2d5c74'} stopOpacity={lowTideAnomaly ? 0.16 : 0.44} />
          <stop offset="68%" stopColor="#467c94" stopOpacity={lowTideAnomaly ? 0.08 : 0.28} />
          <stop offset="100%" stopColor="#6a9db1" stopOpacity="0.03" />
        </radialGradient>
        <radialGradient id={`${uid}-dry-pocket`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f7efde" stopOpacity="0.96" />
          <stop offset="72%" stopColor="#f4e9d4" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#f4e9d4" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}-map-inner`}>
          <rect x="75" y="29" width="1050" height="562" />
        </clipPath>
        <filter id={`${uid}-grain`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" result="n" />
          <feColorMatrix type="saturate" values="0" in="n" result="m" />
          <feComponentTransfer in="m" result="a">
            <feFuncA type="linear" slope="0.042" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="a" mode="multiply" />
        </filter>
      </defs>

      {/* Aged survey drafting paper */}
      <rect width="1200" height="620" fill={`url(#${uid}-paper)`} filter={`url(#${uid}-grain)`} />

      {/* Cartographic survey grid */}
      <g stroke="#5e5446" strokeOpacity="0.14" strokeWidth="0.7" strokeDasharray="3 4">
        {gridLines.xs.map((x) => (
          <line key={`gx-${x}`} x1={x} y1={34} x2={x} y2={586} />
        ))}
        {gridLines.ys.map((y) => (
          <line key={`gy-${y}`} x1={78} y1={y} x2={1122} y2={y} />
        ))}
      </g>

      {/* Alternating neatline frame */}
      <rect x="65" y="19" width="1070" height="582" fill="none" stroke="#312920" strokeWidth="1.4" strokeOpacity="0.72" />
      <rect x="75" y="29" width="1050" height="562" fill="none" stroke="#312920" strokeWidth="0.7" strokeOpacity="0.45" />
      {neatlineBars.map((b, idx) => (
        <rect
          key={idx}
          x={b.x}
          y={b.y}
          width={b.w}
          height={b.h}
          fill={b.dark ? '#332b22' : '#fbf8ef'}
          fillOpacity={b.dark ? 0.56 : 0.85}
          stroke="#332b22"
          strokeOpacity="0.26"
          strokeWidth="0.35"
        />
      ))}

      {/* 30 Topographic bathymetry contour rings (clipped neatly inside cartographic frame) */}
      <g clipPath={`url(#${uid}-map-inner)`}>
      <g fill="none">
        {contours.map((c, idx) => {
          const isUnderwater = c.elev <= waterLevelM && !lowTideAnomaly;
          return (
            <path
              key={idx}
              d={c.d}
              stroke={isUnderwater ? '#2a5a72' : '#736552'}
              strokeOpacity={c.isIndex ? (isUnderwater ? 0.56 : 0.42) : isUnderwater ? 0.24 : 0.16}
              strokeWidth={c.isIndex ? 1.2 : 0.65}
            />
          );
        })}
        <g stroke="#5e5242" strokeOpacity="0.28" strokeWidth="0.7">
          {hachures.map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>
      </g>

      {/* Dynamic Reservoir Water Body Overlay */}
      {submergedRatio > 0.04 && (
        <g>
          <ellipse
            cx="585"
            cy="306"
            rx={waterRadiusX}
            ry={waterRadiusY}
            fill={`url(#${uid}-reservoir)`}
            stroke={lowTideAnomaly ? '#8f1d22' : '#265872'}
            strokeWidth={lowTideAnomaly ? 1.3 : 1.7}
            strokeDasharray={lowTideAnomaly ? '5 4' : 'none'}
            strokeOpacity={lowTideAnomaly ? 0.52 : 0.72}
          />
          {/* Subtle shoreline contour wave */}
          <ellipse
            cx="585"
            cy="306"
            rx={Math.max(20, waterRadiusX - 10)}
            ry={Math.max(14, waterRadiusY - 7)}
            fill="none"
            stroke="#265872"
            strokeWidth="0.7"
            strokeOpacity="0.35"
            strokeDasharray="6 4"
          />
        </g>
      )}

      {/* Impossible anomalous dry contour pocket around House 7 when water is near/above 40m */}
      {waterLevelM >= 36 && !lowTideAnomaly && (
        <g>
          <ellipse cx="734" cy="196" rx="54" ry="38" fill={`url(#${uid}-dry-pocket)`} />
          <ellipse
            cx="734"
            cy="196"
            rx="44"
            ry="30"
            fill="none"
            stroke="#a51d24"
            strokeWidth="1.35"
            strokeDasharray="4 3"
            strokeOpacity="0.82"
          />
        </g>
      )}

      {/* Subtle Seigaiha coastal wave engraving along bottom margin */}
      <g fill="none" opacity={lowTideAnomaly ? 0.16 : 0.34}>
        {seigaiha.map((s, idx) => (
          <g key={idx} stroke="#365c70" strokeWidth="0.7">
            <circle cx={s.cx} cy={s.cy} r="24" strokeOpacity="0.22" />
            <circle cx={s.cx} cy={s.cy} r="16" strokeOpacity="0.28" />
            <circle cx={s.cx} cy={s.cy} r="8" strokeOpacity="0.34" />
          </g>
        ))}
      </g>

      {/* Old riverbed channel cutting from upstream ravine toward the sea */}
      <path
        d="M 140 422 C 280 398, 380 392, 468 374 C 556 356, 628 332, 718 294 C 818 252, 938 228, 1085 186"
        fill="none"
        stroke="#2c5f78"
        strokeWidth="3.6"
        strokeOpacity={lowTideAnomaly ? 0.25 : 0.48}
        strokeLinecap="round"
      />
      <path
        d="M 140 422 C 280 398, 380 392, 468 374 C 556 356, 628 332, 718 294 C 818 252, 938 228, 1085 186"
        fill="none"
        stroke="#fbf8ef"
        strokeWidth="1.1"
        strokeDasharray="7 9"
        strokeOpacity="0.55"
      />
      </g>

      {/* Miniature engraved traditional village architecture (Houses 1-6, shrine, stone arch bridge) */}
      <g stroke="#342d25" fill="none" strokeWidth="1.1" opacity="0.72">
        {/* Lin Ancestral Shrine center */}
        <path d="M 572 292 L 590 278 L 608 292 M 576 292 L 576 306 L 604 306 L 604 292 M 586 306 L 586 297 L 594 297 L 594 306" />
        {/* Stone arch bridge */}
        <path d="M 446 376 Q 468 361 490 376 M 452 379 Q 468 369 484 379 M 446 376 L 446 383 M 490 376 L 490 383" />
        {/* Clusters of Houses 1-6 */}
        {[
          [428, 238, '一房'],
          [526, 200, '二房'],
          [420, 314, '三房'],
          [690, 260, '四房'],
          [704, 344, '五房'],
          [528, 392, '六房'],
        ].map(([x, y, label]) => (
          <g key={String(label)}>
            <path
              d={`M ${Number(x) - 10} ${y} L ${x} ${Number(y) - 8} L ${Number(x) + 10} ${y} M ${Number(x) - 7} ${y} L ${Number(x) - 7} ${Number(y) + 8} L ${Number(x) + 7} ${Number(y) + 8} L ${Number(x) + 7} ${y}`}
              strokeOpacity="0.7"
            />
            <text
              x={Number(x)}
              y={Number(y) + 20}
              textAnchor="middle"
              fill="#4d4438"
              stroke="none"
              fontSize="10.5"
              fontFamily="Noto Serif SC, Songti SC, serif"
            >
              {label}
            </text>
          </g>
        ))}

        {/* House 7 isolated compound in northeast contour pocket */}
        <g stroke="#9b1d22">
          <path d="M 720 196 L 734 184 L 748 196 M 724 196 L 724 208 L 744 208 L 744 196" strokeWidth="1.4" />
          <line x1="714" y1="184" x2="754" y2="210" strokeWidth="1.2" strokeOpacity="0.7" />
        </g>

        {/* Submerged Basalt Stele — only crisp when lowTideAnomaly is true */}
        <g opacity={lowTideAnomaly ? 0.96 : 0.16} stroke={lowTideAnomaly ? '#8f1d22' : '#4a5d68'}>
          <path d="M 594 440 L 594 418 Q 602 411 610 418 L 610 440 Z" fill={lowTideAnomaly ? '#f7e7e2' : 'none'} strokeWidth="1.35" />
          <line x1="602" y1="421" x2="602" y2="436" strokeWidth="0.9" />
          <line x1="590" y1="440" x2="614" y2="440" strokeWidth="1.6" />
        </g>
      </g>

      {/* Ornate Northwest Compass Rose */}
      <g>
        <circle cx="158" cy="122" r="46" fill="#fbf8ef" fillOpacity="0.86" stroke="#312920" strokeWidth="1.1" />
        <circle cx="158" cy="122" r="35" fill="none" stroke="#312920" strokeWidth="0.6" strokeDasharray="2 2" />
        {compassTicks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#312920"
            strokeOpacity={t.major ? 0.72 : 0.34}
            strokeWidth={t.major ? 1 : 0.6}
          />
        ))}
        <polygon points="158,86 163,117 158,122 153,117" fill="#9b1d22" />
        <polygon points="158,158 163,127 158,122 153,127" fill="#312920" fillOpacity="0.55" />
        <polygon points="194,122 163,127 158,122 163,117" fill="#312920" fillOpacity="0.35" />
        <polygon points="122,122 153,127 158,122 153,117" fill="#312920" fillOpacity="0.35" />
        <text x="158" y="72" textAnchor="middle" fill="#8f1d22" fontSize="11.5" fontWeight="700" fontFamily="Noto Serif SC, serif">
          子 · 北
        </text>
        <text x="206" y="106" textAnchor="start" fill="#8f1d22" fontSize="10" fontWeight="700" fontFamily="Noto Serif SC, serif">
          寅
        </text>
      </g>

      {/* Traditional Cartographic Title Cartouche (Top-Right) */}
      <g transform="translate(888, 52)">
        <rect x="0" y="0" width="212" height="106" fill="#fbf8ef" fillOpacity="0.92" stroke="#312920" strokeWidth="1.2" />
        <rect x="4" y="4" width="204" height="98" fill="none" stroke="#312920" strokeWidth="0.55" strokeOpacity="0.55" />
        <text x="106" y="29" textAnchor="middle" fill="#231e18" fontSize="15" fontWeight="700" fontFamily="Noto Serif SC, serif" letterSpacing="2">
          沉水村库区等高舆图
        </text>
        <line x1="18" y1="39" x2="194" y2="39" stroke="#312920" strokeOpacity="0.35" strokeWidth="0.8" />
        <text x="106" y="57" textAnchor="middle" fill="#5b5044" fontSize="10.5" fontFamily="Geist Mono, monospace">
          {lowTideAnomaly ? 'WATER: 03:17 异常枯退 (12.0m)' : `WATER ELEV: ${waterLevelM.toFixed(1)} m`}
        </text>
        <text x="106" y="75" textAnchor="middle" fill="#706253" fontSize="10" fontFamily="Noto Serif SC, serif">
          1996 淹没实测 · 2012 数字化叠合
        </text>
        <text x="106" y="92" textAnchor="middle" fill="#8f1d22" fontSize="9.5" fontFamily="Geist Mono, monospace">
          REF: BX-1996-07 // 44.0m LINE
        </text>
      </g>

      {/* Interactive Survey Markers */}
      {sites.map((site) => {
        const isLockedByLevel =
          (site.revealMode === 'low-tide' && !lowTideAnomaly) ||
          (site.revealMode === 'submerged' && waterLevelM < 34 && !lowTideAnomaly);
        if (isLockedByLevel) return null;

        const isSelected = selectedSiteId === site.id;
        const isSurveyed = surveyedSites.includes(site.id);
        const accent = site.id === 'site-house7' || site.id === 'site-stele' ? '#9b1d22' : '#1f536e';

        return (
          <g
            key={site.id}
            transform={`translate(${site.coordX}, ${site.coordY})`}
            className="map-hotspot"
            onClick={() => onSelectSite(site.id)}
            style={{ cursor: 'pointer' }}
            role="button"
            tabIndex={0}
            aria-label={`勘测点：${site.name}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectSite(site.id);
              }
            }}
          >
            {isSelected && (
              <circle r="24" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="3 3" strokeOpacity="0.8" />
            )}
            <circle
              r="14"
              fill={isSelected ? accent : '#fbf8ef'}
              fillOpacity={isSelected ? 0.94 : 0.92}
              stroke={accent}
              strokeWidth={isSelected ? 2.2 : 1.6}
            />
            <circle r="4.2" fill={isSelected ? '#fbf8ef' : isSurveyed ? accent : '#9b1d22'} />
            {/* Label plate */}
            <g transform="translate(0, -24)">
              <rect
                x="-64"
                y="-14"
                width="128"
                height="21"
                rx="2"
                fill="#fbf8ef"
                fillOpacity="0.95"
                stroke={accent}
                strokeWidth="0.9"
              />
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill={accent}
                fontSize="11"
                fontWeight="700"
                fontFamily="Noto Serif SC, serif"
              >
                {site.name}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};
