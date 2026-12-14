import React, { useId, useMemo } from 'react';

interface Props {
  tabooTriggered: boolean;
  lineageVerified: boolean;
  inspectCount: number;
  className?: string;
}

/**
 * 沉水林氏宗谱 · 卷七（线装乌丝栏宣纸古籍扫描件）— Museum-grade procedural woodblock SVG.
 */
export const GenealogyRubbingSvg: React.FC<Props> = ({
  tabooTriggered,
  lineageVerified,
  inspectCount,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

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

  const stitchHoles = [86, 178, 272, 366];

  return (
    <svg
      className={`chronicle-rubbing-svg ${className}`}
      viewBox="0 0 920 452"
      role="img"
      aria-label="沉水林氏宗谱卷七线装宣纸扫描件"
    >
      <defs>
        <linearGradient id={`${uid}-xuan`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={tabooTriggered ? '#f9eee8' : '#f7f0df'} />
          <stop offset="50%" stopColor={tabooTriggered ? '#f1ddd3' : '#efe3c8'} />
          <stop offset="100%" stopColor={tabooTriggered ? '#e4c7bc' : '#e2d0ae'} />
        </linearGradient>
        <linearGradient id={`${uid}-fold`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3b2f21" stopOpacity="0" />
          <stop offset="50%" stopColor="#3b2f21" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#3b2f21" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-bleed`} cx="28%" cy="52%" r="36%">
          <stop offset="0%" stopColor="#9d161b" stopOpacity={tabooTriggered ? 0.24 : 0.06} />
          <stop offset="65%" stopColor="#9d161b" stopOpacity={tabooTriggered ? 0.08 : 0} />
          <stop offset="100%" stopColor="#9d161b" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-paper-grain`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" result="n" />
          <feColorMatrix type="saturate" values="0" in="n" result="m" />
          <feComponentTransfer in="m" result="a">
            <feFuncA type="linear" slope="0.055" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="a" mode="multiply" />
        </filter>
      </defs>

      {/* Book spread surface */}
      <rect width="920" height="452" fill={`url(#${uid}-xuan)`} filter={`url(#${uid}-paper-grain)`} />
      <rect width="920" height="452" fill={`url(#${uid}-bleed)`} />

      {/* Right-edge traditional silk thread binding (四眼线装) */}
      <g stroke="#3d3227" strokeWidth="1.2" opacity="0.62">
        <line x1="874" y1="18" x2="874" y2="434" strokeDasharray="3 3" />
        {stitchHoles.map((y) => (
          <g key={y}>
            <circle cx="888" cy={y} r="3.2" fill="#2c231a" />
            <line x1="888" y1={y} x2="920" y2={y} stroke="#4e3f30" strokeWidth="1.6" />
          </g>
        ))}
        <line x1="888" y1={stitchHoles[0]} x2="888" y2={stitchHoles[3]} stroke="#4e3f30" strokeWidth="1.5" />
      </g>

      {/* Double-ruled woodblock outer border (四周双边) */}
      <rect x="40" y="28" width="816" height="396" fill="none" stroke="#2d251d" strokeWidth="2.4" />
      <rect x="46" y="34" width="804" height="384" fill="none" stroke="#2d251d" strokeWidth="0.9" />

      {/* Center fold shadow & Banxin (版心鱼尾) */}
      <rect x="418" y="28" width="60" height="396" fill={`url(#${uid}-fold)`} />
      <line x1="428" y1="34" x2="428" y2="418" stroke="#2d251d" strokeWidth="1" />
      <line x1="468" y1="34" x2="468" y2="418" stroke="#2d251d" strokeWidth="1" />
      {/* Upper and lower Fishtail (鱼尾) ornaments */}
      <polygon points="428,96 468,96 468,112 448,103 428,112" fill="#2d251d" fillOpacity="0.82" />
      <polygon points="428,356 468,356 468,340 448,349 428,340" fill="#2d251d" fillOpacity="0.82" />
      <g fill="#2d251d" fontFamily="Noto Serif SC, Songti SC, serif" fontSize="14" fontWeight="700" textAnchor="middle">
        {['沉', '水', '林', '氏', '宗', '谱', '·', '七'].map((ch, idx) => (
          <text key={idx} x="448" y={142 + idx * 24}>
            {ch}
          </text>
        ))}
      </g>

      {/* Right Page Vertical Columns (乌丝栏) */}
      {columns.rightSide.map((line, colIdx) => {
        const x = 824 - colIdx * 44;
        return (
          <g key={`r-${colIdx}`}>
            <line x1={x - 22} y1="34" x2={x - 22} y2="418" stroke="#362c22" strokeOpacity="0.48" strokeWidth="0.75" />
            {Array.from(line).map((ch, rowIdx) => (
              <text
                key={rowIdx}
                x={x}
                y={64 + rowIdx * 28.5}
                textAnchor="middle"
                fill="#2b231b"
                fontSize="14.5"
                fontFamily="Noto Serif SC, Songti SC, serif"
                opacity={colIdx === 0 ? 0.96 : 0.84}
                fontWeight={colIdx === 0 ? 700 : 500}
              >
                {ch}
              </text>
            ))}
          </g>
        );
      })}

      {/* Left Page Vertical Columns — House 7 & Anomalous Redaction */}
      {columns.leftSide.map((line, colIdx) => {
        const x = 402 - colIdx * 44;
        const isHotCol = colIdx === 3 || colIdx === 4 || colIdx === 5;
        return (
          <g key={`l-${colIdx}`}>
            <line x1={x - 22} y1="34" x2={x - 22} y2="418" stroke="#362c22" strokeOpacity="0.48" strokeWidth="0.75" />
            {Array.from(line).map((ch, rowIdx) => (
              <text
                key={rowIdx}
                x={x}
                y={64 + rowIdx * 28.5}
                textAnchor="middle"
                fill={
                  tabooTriggered && (colIdx === 4 || colIdx === 5)
                    ? '#9e1318'
                    : lineageVerified && colIdx === 3
                      ? '#7f1d1d'
                      : '#2b231b'
                }
                fontSize="14.5"
                fontFamily="Noto Serif SC, Songti SC, serif"
                fontWeight={isHotCol ? 700 : 500}
                opacity={isHotCol ? 0.94 : 0.8}
              >
                {ch}
              </text>
            ))}
          </g>
        );
      })}

      {/* Double vermilion brush slashes crossing out the 7th house column (softened once verified) */}
      <g
        stroke="#b51920"
        strokeLinecap="round"
        fill="none"
        opacity={lineageVerified ? 0.28 : 0.82}
      >
        <path d="M 384 52 C 330 144, 272 246, 214 374" strokeWidth="5.2" />
        <path d="M 398 76 C 344 166, 286 268, 228 394" strokeWidth="2.8" />
        {inspectCount >= 2 && (
          <path d="M 226 88 C 282 178, 332 252, 390 368" strokeWidth="2.2" strokeOpacity="0.65" />
        )}
      </g>

      {/* Carved Traditional Square Seal (白汐七房) */}
      <g transform="translate(104, 344) rotate(-6)" opacity={tabooTriggered ? 0.96 : 0.8}>
        <rect x="-29" y="-29" width="58" height="58" rx="4" fill="#a8181f" fillOpacity="0.09" stroke="#a8181f" strokeWidth="2.6" />
        <rect x="-23" y="-23" width="46" height="46" rx="1.5" fill="none" stroke="#a8181f" strokeWidth="0.85" />
        <line x1="0" y1="-23" x2="0" y2="23" stroke="#a8181f" strokeWidth="0.7" strokeOpacity="0.55" />
        <line x1="-23" y1="0" x2="23" y2="0" stroke="#a8181f" strokeWidth="0.7" strokeOpacity="0.55" />
        <text x="-11.5" y="-5" textAnchor="middle" fill="#a8181f" fontSize="13.5" fontWeight="700" fontFamily="Noto Serif SC, serif">
          白
        </text>
        <text x="11.5" y="-5" textAnchor="middle" fill="#a8181f" fontSize="13.5" fontWeight="700" fontFamily="Noto Serif SC, serif">
          汐
        </text>
        <text x="-11.5" y="16" textAnchor="middle" fill="#a8181f" fontSize="13.5" fontWeight="700" fontFamily="Noto Serif SC, serif">
          七
        </text>
        <text x="11.5" y="16" textAnchor="middle" fill="#a8181f" fontSize="13.5" fontWeight="700" fontFamily="Noto Serif SC, serif">
          房
        </text>
      </g>

      {/* Shen Wei's discrete bottom-left archival pencil verification strip */}
      <text
        x="62"
        y="408"
        fill="#395572"
        fontSize="10.5"
        fontFamily="Geist Mono, Consolas, monospace"
        opacity="0.84"
      >
        SCAN-REF: BX-1996-07 // PROOFED BY SW-1114 // LOOKUPS: {inspectCount}/3
      </text>
    </svg>
  );
};
