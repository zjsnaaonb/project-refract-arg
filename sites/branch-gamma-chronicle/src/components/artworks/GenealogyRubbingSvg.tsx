import React, { useMemo } from 'react';
import normalSpreadImg from '../../assets/artworks/gamma-genealogy-normal.webp';
import tabooSpreadImg from '../../assets/artworks/gamma-genealogy-taboo.webp';

interface Props {
  tabooTriggered: boolean;
  lineageVerified: boolean;
  inspectCount: number;
  className?: string;
}

/** Pixel-measured vertical column centers aligned onto gamma-genealogy-normal/taboo.webp (960x640). */
const RIGHT_COL_XS = [874.6, 830.1, 786.1, 742.0, 698.1, 654.2, 610.5, 566.9];
const LEFT_COL_XS = [436.1, 392.2, 348.6, 305.0, 261.4, 217.9, 174.4, 130.8];
const BANXIN_X = 479.7;

/**
 * 沉水林氏宗谱 · 卷七（2D 宣纸四眼线装古籍底图 + 精准对齐的动态乌丝栏文字与避讳朱砂层）
 */
export const GenealogyRubbingSvg: React.FC<Props> = ({
  tabooTriggered,
  lineageVerified,
  inspectCount,
  className = '',
}) => {
  const columns = useMemo(() => {
    const rightSide = [
      '沉水林氏宗谱卷七',
      '光绪廿四年望潮县刊',
      '一房承泽迁望潮新村',
      '二房怀潮迁望潮新村',
      '三房润木迁海安里',
      '四房敬业迁海安里',
      '五房观澜迁南门街',
      '六房听松迁南门街',
    ];
    const leftSide = [
      '七房守灯潮音街卌四',
      '十五代林明汐守老灯塔',
      '十六代林镇海冬月失载',
      lineageVerified ? '十七代林砚停表寅初' : '十七代□□□□□□',
      tabooTriggered ? '招潮志补录现世查谱人' : '一九九六蓄水未没旧基',
      tabooTriggered ? '生卒倒错寅初三时十七' : '卷宗索引白移九六零七',
      '忌连查七房残谱三遍',
      '外聘校对沈微朱砂存照',
    ];
    return { rightSide, leftSide };
  }, [tabooTriggered, lineageVerified]);

  return (
    <svg
      className={`chronicle-rubbing-svg ${className}`}
      viewBox="0 0 960 640"
      role="img"
      aria-label="沉水林氏宗谱卷七线装宣纸扫描件"
    >
      <rect width="960" height="640" fill="#efe3c8" />

      {/* Base antique Xuan-paper spread (normal <-> taboo crimson-stained, pixel-locked) */}
      <image
        href={normalSpreadImg}
        x="0"
        y="0"
        width="960"
        height="640"
        preserveAspectRatio="xMidYMid meet"
      />
      <image
        href={tabooSpreadImg}
        x="0"
        y="0"
        width="960"
        height="640"
        preserveAspectRatio="xMidYMid meet"
        opacity={tabooTriggered ? 1 : 0}
      />

      {/* Central Banxin spine vertical title between fishtails */}
      <g
        fill="#2d251d"
        fontFamily="Noto Serif SC, Songti SC, serif"
        fontSize="16.5"
        fontWeight="700"
        textAnchor="middle"
      >
        {['沉', '水', '林', '氏', '宗', '谱', '·', '七'].map((ch, idx) => (
          <text key={idx} x={BANXIN_X} y={176 + idx * 38}>
            {ch}
          </text>
        ))}
      </g>

      {/* Right Page Vertical Columns */}
      {columns.rightSide.map((line, colIdx) => {
        const x = RIGHT_COL_XS[colIdx] ?? 566.9;
        return (
          <g key={`r-${colIdx}`}>
            {Array.from(line).map((ch, rowIdx) => (
              <text
                key={rowIdx}
                x={x}
                y={82 + rowIdx * 44}
                textAnchor="middle"
                fill="#2b231b"
                fontSize="18.5"
                fontFamily="Noto Serif SC, Songti SC, serif"
                opacity={colIdx === 0 ? 0.96 : 0.86}
                fontWeight={colIdx === 0 ? 700 : 500}
              >
                {ch}
              </text>
            ))}
          </g>
        );
      })}

      {/* Left Page Vertical Columns — House 7 & Dynamic Anomalous Redaction */}
      {columns.leftSide.map((line, colIdx) => {
        const x = LEFT_COL_XS[colIdx] ?? 130.8;
        const isHotCol = colIdx === 3 || colIdx === 4 || colIdx === 5;
        return (
          <g key={`l-${colIdx}`}>
            {Array.from(line).map((ch, rowIdx) => (
              <text
                key={rowIdx}
                x={x}
                y={82 + rowIdx * 44}
                textAnchor="middle"
                fill={
                  tabooTriggered && (colIdx === 4 || colIdx === 5)
                    ? '#9e1318'
                    : lineageVerified && colIdx === 3
                      ? '#7f1d1d'
                      : '#2b231b'
                }
                fontSize="18.5"
                fontFamily="Noto Serif SC, Songti SC, serif"
                fontWeight={isHotCol ? 700 : 500}
                opacity={isHotCol ? 0.94 : 0.84}
              >
                {ch}
              </text>
            ))}
          </g>
        );
      })}

      {/* Vermilion brush slashes crossing out the 7th house columns (softened once verified) */}
      <g
        stroke="#b51920"
        strokeLinecap="round"
        fill="none"
        opacity={lineageVerified ? 0.28 : 0.82}
      >
        <path d="M 418 68 C 362 198, 294 342, 232 522" strokeWidth="6" />
        <path d="M 434 102 C 378 232, 310 374, 248 548" strokeWidth="3.2" />
        {inspectCount >= 2 && (
          <path d="M 244 118 C 304 246, 360 356, 422 518" strokeWidth="2.6" strokeOpacity="0.68" />
        )}
      </g>

      {/* Carved Traditional Square Seal (白汐七房) cleanly positioned in left blank margin */}
      <g transform="translate(66, 488) rotate(-6)" opacity={tabooTriggered ? 0.96 : 0.84}>
        <rect x="-32" y="-32" width="64" height="64" rx="4" fill="#a8181f" fillOpacity="0.09" stroke="#a8181f" strokeWidth="2.8" />
        <rect x="-25" y="-25" width="50" height="50" rx="1.5" fill="none" stroke="#a8181f" strokeWidth="0.9" />
        <line x1="0" y1="-25" x2="0" y2="25" stroke="#a8181f" strokeWidth="0.75" strokeOpacity="0.55" />
        <line x1="-25" y1="0" x2="25" y2="0" stroke="#a8181f" strokeWidth="0.75" strokeOpacity="0.55" />
        <text x="-12.5" y="-5" textAnchor="middle" fill="#a8181f" fontSize="15" fontWeight="700" fontFamily="Noto Serif SC, serif">
          白
        </text>
        <text x="12.5" y="-5" textAnchor="middle" fill="#a8181f" fontSize="15" fontWeight="700" fontFamily="Noto Serif SC, serif">
          汐
        </text>
        <text x="-12.5" y="18" textAnchor="middle" fill="#a8181f" fontSize="15" fontWeight="700" fontFamily="Noto Serif SC, serif">
          七
        </text>
        <text x="12.5" y="18" textAnchor="middle" fill="#a8181f" fontSize="15" fontWeight="700" fontFamily="Noto Serif SC, serif">
          房
        </text>
      </g>

      {/* Shen Wei's discrete bottom-left archival pencil verification strip */}
      <text
        x="38"
        y="590"
        fill="#395572"
        fontSize="11.5"
        fontFamily="Geist Mono, Consolas, monospace"
        opacity="0.86"
      >
        SCAN-REF: BX-1996-07 // PROOFED BY SW-1114 // LOOKUPS: {inspectCount}/3
      </text>
    </svg>
  );
};
