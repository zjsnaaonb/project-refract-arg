import React, { useId } from 'react';
import type { MapSurveySite } from '../../data/chronicleData.ts';
import mapBaseImg from '../../assets/artworks/gamma-submerged-map.webp';

interface Props {
  waterLevelM: number;
  lowTideAnomaly: boolean;
  sites: MapSurveySite[];
  selectedSiteId: string | null;
  surveyedSites: string[];
  onSelectSite: (siteId: string) => void;
  className?: string;
}

/** Pixel-measured landmark coordinates aligned directly onto gamma-submerged-map.webp (1200x800). */
const LANDMARK_COORDS: Record<string, [number, number]> = {
  'site-shrine': [580, 330],
  'site-bridge': [438, 436],
  'site-house7': [765, 214],
  'site-stele': [585, 540],
};

/**
 * 1996 沉水村库区手绘水深舆图 × 2012 测绘叠层（2D 复古雕版底图 + 动态水位/干洼/界碑/四热点交互层）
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

  const submergedRatio = Math.max(0, Math.min(1, (waterLevelM - 12) / 36));
  const waterRadiusX = 110 + submergedRatio * 420;
  const waterRadiusY = 74 + submergedRatio * 276;

  return (
    <svg
      className={`chronicle-map-svg ${className}`}
      viewBox="0 0 1200 800"
      role="img"
      aria-label="1996 沉水村库区手绘等高舆图与交互测绘叠层"
    >
      <defs>
        <clipPath id={`${uid}-map-inner`}>
          <rect x="24" y="22" width="1152" height="756" />
        </clipPath>
        <radialGradient id={`${uid}-reservoir`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor={lowTideAnomaly ? '#283e4a' : '#245269'} stopOpacity={lowTideAnomaly ? 0.14 : 0.44} />
          <stop offset="72%" stopColor="#3c738c" stopOpacity={lowTideAnomaly ? 0.06 : 0.28} />
          <stop offset="100%" stopColor="#6a9db1" stopOpacity="0.03" />
        </radialGradient>
        <radialGradient id={`${uid}-dry-pocket`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#f7efde" stopOpacity="0.92" />
          <stop offset="70%" stopColor="#f4e9d4" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#f4e9d4" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Hand-engraved 2D archival topographic survey map base */}
      <rect width="1200" height="800" fill="#f3ead7" />
      <image
        href={mapBaseImg}
        x="0"
        y="0"
        width="1200"
        height="800"
        preserveAspectRatio="xMidYMid meet"
      />

      {/* Dynamic Reservoir Water Body & Anomalous Dry Pocket */}
      <g clipPath={`url(#${uid}-map-inner)`}>
        {submergedRatio > 0.04 && (
          <g>
            <ellipse
              cx="580"
              cy="350"
              rx={waterRadiusX}
              ry={waterRadiusY}
              fill={`url(#${uid}-reservoir)`}
              stroke={lowTideAnomaly ? '#8f1d22' : '#265872'}
              strokeWidth={lowTideAnomaly ? 1.5 : 2}
              strokeDasharray={lowTideAnomaly ? '6 4' : 'none'}
              strokeOpacity={lowTideAnomaly ? 0.56 : 0.78}
            />
            <ellipse
              cx="580"
              cy="350"
              rx={Math.max(24, waterRadiusX - 12)}
              ry={Math.max(18, waterRadiusY - 9)}
              fill="none"
              stroke="#265872"
              strokeWidth="0.85"
              strokeOpacity="0.4"
              strokeDasharray="6 4"
            />
          </g>
        )}

        {/* Impossible anomalous dry contour pocket around House 7 when water >= 36m */}
        {waterLevelM >= 36 && !lowTideAnomaly && (
          <g>
            <ellipse cx="765" cy="214" rx="58" ry="42" fill={`url(#${uid}-dry-pocket)`} />
            <ellipse
              cx="765"
              cy="214"
              rx="48"
              ry="34"
              fill="none"
              stroke="#a51d24"
              strokeWidth="1.6"
              strokeDasharray="4 3"
              strokeOpacity="0.88"
            />
          </g>
        )}
      </g>

      {/* Submerged Basalt Stele — emerges clearly when lowTideAnomaly is true */}
      <g opacity={lowTideAnomaly ? 0.96 : 0.14} stroke={lowTideAnomaly ? '#8f1d22' : '#4a5d68'}>
        <path
          d="M 575 554 L 575 526 Q 585 517 595 526 L 595 554 Z"
          fill={lowTideAnomaly ? '#f7e7e2' : 'none'}
          strokeWidth="1.6"
        />
        <line x1="585" y1="530" x2="585" y2="549" strokeWidth="1" />
        <line x1="570" y1="554" x2="600" y2="554" strokeWidth="1.8" />
      </g>

      {/* Dynamic Cartographic Title Cartouche Readout aligned cleanly inside the blank top-right frame */}
      <g transform="translate(930, 40)">
        <text
          x="116"
          y="33"
          textAnchor="middle"
          fill="#231e18"
          fontSize="16"
          fontWeight="700"
          fontFamily="Noto Serif SC, Songti SC, serif"
          letterSpacing="2"
        >
          沉水村库区等高舆图
        </text>
        <line x1="20" y1="45" x2="212" y2="45" stroke="#312920" strokeOpacity="0.35" strokeWidth="0.9" />
        <text
          x="116"
          y="66"
          textAnchor="middle"
          fill={lowTideAnomaly ? '#8f1d22' : '#4a4137'}
          fontSize="11.5"
          fontWeight={lowTideAnomaly ? '700' : '600'}
          fontFamily="Geist Mono, monospace"
        >
          {lowTideAnomaly ? 'WATER: 03:17 异常枯退 (12.0m)' : `WATER ELEV: ${waterLevelM.toFixed(1)} m`}
        </text>
        <text
          x="116"
          y="87"
          textAnchor="middle"
          fill="#635648"
          fontSize="10.5"
          fontFamily="Noto Serif SC, serif"
        >
          1996 淹没实测 · 2012 数字化叠合
        </text>
        <text
          x="116"
          y="107"
          textAnchor="middle"
          fill="#8f1d22"
          fontSize="10"
          fontWeight="700"
          fontFamily="Geist Mono, monospace"
        >
          REF: BX-1996-07 // 44.0m LINE
        </text>
      </g>

      {/* Interactive Survey Markers */}
      {sites.map((site) => {
        const isLockedByLevel =
          (site.revealMode === 'low-tide' && !lowTideAnomaly) ||
          (site.revealMode === 'submerged' && waterLevelM < 34 && !lowTideAnomaly);
        if (isLockedByLevel) return null;

        const [cx, cy] = LANDMARK_COORDS[site.id] ?? [site.coordX, (site.coordY / 620) * 800];
        const isSelected = selectedSiteId === site.id;
        const isSurveyed = surveyedSites.includes(site.id);
        const accent = site.id === 'site-house7' || site.id === 'site-stele' ? '#9b1d22' : '#1f536e';

        return (
          <g
            key={site.id}
            transform={`translate(${cx}, ${cy})`}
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
              <circle r="25" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="3 3" strokeOpacity="0.85" />
            )}
            <circle
              r="14"
              fill={isSelected ? accent : '#fbf8ef'}
              fillOpacity={isSelected ? 0.94 : 0.92}
              stroke={accent}
              strokeWidth={isSelected ? 2.2 : 1.7}
            />
            <circle r="4.4" fill={isSelected ? '#fbf8ef' : isSurveyed ? accent : '#9b1d22'} />
            <g transform="translate(0, -25)">
              <rect
                x="-68"
                y="-15"
                width="136"
                height="22"
                rx="2"
                fill="#fbf8ef"
                fillOpacity="0.96"
                stroke={accent}
                strokeWidth="1"
              />
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill={accent}
                fontSize="11.5"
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
