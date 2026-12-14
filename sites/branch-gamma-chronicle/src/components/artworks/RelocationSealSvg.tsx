import React, { useId, useMemo } from 'react';

interface Props {
  className?: string;
}

/**
 * 1996 / 2026 库区迁建与异常复写审批单扫描件 — High-density procedural archival document SVG.
 */
export const RelocationSealSvg: React.FC<Props> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');

  const stampArcChars = useMemo(() => {
    const text = '白汐县地方志与移民档案专用章';
    const chars = Array.from(text);
    return chars.map((ch, idx) => {
      const startDeg = -205;
      const span = 230;
      const deg = startDeg + (idx / (chars.length - 1)) * span;
      const rad = (deg * Math.PI) / 180;
      return {
        ch,
        x: 682 + Math.cos(rad) * 44,
        y: 248 + Math.sin(rad) * 44,
        rot: deg + 90,
      };
    });
  }, []);

  return (
    <svg
      className={`chronicle-seal-svg ${className}`}
      viewBox="0 0 840 340"
      role="img"
      aria-label="BX-1996-07 沉水七房迁建审批单与2026异常林砚复写签印扫描件"
    >
      <defs>
        <linearGradient id={`${uid}-sheet`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdfbf6" />
          <stop offset="60%" stopColor="#f5efe2" />
          <stop offset="100%" stopColor="#eae0cc" />
        </linearGradient>
        <filter id={`${uid}-grain`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="3" result="n" />
          <feColorMatrix type="saturate" values="0" in="n" result="m" />
          <feComponentTransfer in="m" result="a">
            <feFuncA type="linear" slope="0.045" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="a" mode="multiply" />
        </filter>
      </defs>

      <rect width="840" height="340" fill={`url(#${uid}-sheet)`} filter={`url(#${uid}-grain)`} />

      {/* Left archive binding punch holes */}
      {[78, 170, 262].map((cy) => (
        <g key={cy}>
          <circle cx="28" cy={cy} r="7.5" fill="#d8cfbe" stroke="#9e927f" strokeWidth="1" />
          <circle cx="28" cy={cy} r="4.5" fill="#ebe3d2" />
        </g>
      ))}

      {/* Official red-ruled archive form header */}
      <text
        x="435"
        y="46"
        textAnchor="middle"
        fill="#8f1d22"
        fontSize="20"
        fontWeight="700"
        fontFamily="Noto Serif SC, Songti SC, serif"
        letterSpacing="4"
      >
        白汐县水库库区宗族迁建复核审批单
      </text>
      <line x1="68" y1="60" x2="796" y2="60" stroke="#8f1d22" strokeWidth="2.2" />
      <line x1="68" y1="64" x2="796" y2="64" stroke="#8f1d22" strokeWidth="0.8" />

      {/* Form table structure */}
      <g fill="none" stroke="#453b31" strokeWidth="1">
        <rect x="68" y="80" width="728" height="224" />
        <line x1="68" y1="122" x2="796" y2="122" />
        <line x1="68" y1="164" x2="796" y2="164" />
        <line x1="68" y1="216" x2="796" y2="216" />
        <line x1="186" y1="80" x2="186" y2="304" />
        <line x1="454" y1="80" x2="454" y2="216" />
        <line x1="572" y1="80" x2="572" y2="216" />
      </g>

      {/* Form Labels & Typewritten Contents */}
      <g fill="#2b241d" fontFamily="Noto Serif SC, Songti SC, serif" fontSize="13">
        <text x="84" y="106" fontWeight="700">卷宗编号</text>
        <text x="204" y="106" fontFamily="Geist Mono, monospace" fontWeight="700" fill="#8f1d22">BX-1996-07</text>
        <text x="470" y="106" fontWeight="700">所属支脉</text>
        <text x="588" y="106">沉水村林氏第七房（守灯）</text>

        <text x="84" y="148" fontWeight="700">1996 核定</text>
        <text x="204" y="148" fill="#5e5347">迁出无后（高程 44.0m 淹没）</text>
        <line x1="200" y1="143" x2="394" y2="143" stroke="#a61920" strokeWidth="1.8" />
        <text x="470" y="148" fontWeight="700">实测坐标</text>
        <text x="588" y="148">潮音街 44 号 / 老灯塔界碑</text>

        <text x="84" y="195" fontWeight="700">2026 复写</text>
        <text x="204" y="195" fill="#9a171e" fontWeight="700">自动生成：申请人林砚 · 停表 03:17</text>
        <text x="470" y="195" fontWeight="700">联络通道</text>
        <text x="588" y="195" fontFamily="Geist Mono, monospace" fontSize="12" fill="#2d4c66">goodnight.baixi.me</text>

        <text x="84" y="256" fontWeight="700">校对附记</text>
        <text x="204" y="248" fill="#3a4e63" fontSize="12.5">
          经核查原卷系朱砂误销，每逢农历十五寅初自动增页《招潮志》。
        </text>
        <text x="204" y="274" fill="#8f1d22" fontSize="12.5" fontWeight="700">
          申请人签印（异常回写）：林 砚　　校对留底：SW-1114
        </text>
      </g>

      {/* Official Round Red Stamp overlapping bottom-right */}
      <g opacity="0.82">
        <circle cx="682" cy="248" r="56" fill="none" stroke="#b61c22" strokeWidth="2.8" />
        <circle cx="682" cy="248" r="52" fill="none" stroke="#b61c22" strokeWidth="0.7" strokeDasharray="3 2" />
        {/* 5-point center star */}
        <polygon
          points="682,229 686.8,242 700,242 689.2,250 693.4,263 682,255 670.6,263 674.8,250 664,242 677.2,242"
          fill="#b61c22"
        />
        {stampArcChars.map((c, idx) => (
          <text
            key={idx}
            x={c.x}
            y={c.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#b61c22"
            fontSize="10.2"
            fontWeight="700"
            fontFamily="Noto Serif SC, serif"
            transform={`rotate(${c.rot}, ${c.x}, ${c.y})`}
          >
            {c.ch}
          </text>
        ))}
        <text x="682" y="286" textAnchor="middle" fill="#b61c22" fontSize="8.5" fontFamily="Geist Mono, monospace" fontWeight="700">
          0590-4040317
        </text>
      </g>
    </svg>
  );
};
