import React, { useId, useMemo } from 'react';
import type { RelicArtId } from '../../data/auctionData.ts';

interface Props {
  artId: RelicArtId;
  className?: string;
}

/**
 * 2014 潮港法拍遗物棚拍级精细矢量展示图（机械表 / 老渡票与灯塔铜钥 / TDK磁带 / FM2胶片机）
 */
export const RelicExhibitsSvg: React.FC<Props> = ({ artId, className = '' }) => {
  const uid = useId().replace(/:/g, '');

  const watchTicks = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => {
      const rad = ((i * 6 - 90) * Math.PI) / 180;
      const major = i % 5 === 0;
      const r1 = major ? 78 : 85;
      const r2 = 92;
      return {
        x1: 260 + Math.cos(rad) * r1,
        y1: 185 + Math.sin(rad) * r1,
        x2: 260 + Math.cos(rad) * r2,
        y2: 185 + Math.sin(rad) * r2,
        major,
      };
    });
  }, []);

  const reelTeeth = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => i * 60);
  }, []);

  return (
    <svg
      className={`relic-photo-svg ${className}`}
      viewBox="0 0 520 370"
      role="img"
      aria-label="法拍遗物高清实物细节图"
    >
      <defs>
        <linearGradient id={`${uid}-studio`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#faf8f5" />
          <stop offset="55%" stopColor="#efece6" />
          <stop offset="100%" stopColor="#dfd9ce" />
        </linearGradient>
        <linearGradient id={`${uid}-steel`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f5f7f9" />
          <stop offset="45%" stopColor="#c5ccd4" />
          <stop offset="78%" stopColor="#8d96a1" />
          <stop offset="100%" stopColor="#dbe0e6" />
        </linearGradient>
        <linearGradient id={`${uid}-brass`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ead08c" />
          <stop offset="50%" stopColor="#b89242" />
          <stop offset="100%" stopColor="#72551e" />
        </linearGradient>
        <radialGradient id={`${uid}-dial`} cx="44%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#fcfaf2" />
          <stop offset="70%" stopColor="#efe8d5" />
          <stop offset="100%" stopColor="#d8ccb0" />
        </radialGradient>
        <filter id={`${uid}-grain`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
          <feColorMatrix type="saturate" values="0" in="n" result="m" />
          <feComponentTransfer in="m" result="a">
            <feFuncA type="linear" slope="0.035" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="a" mode="multiply" />
        </filter>
      </defs>

      {/* Bright studio tabletop background with centimeter ruler strip along bottom */}
      <rect width="520" height="370" fill={`url(#${uid}-studio)`} filter={`url(#${uid}-grain)`} />
      <g stroke="#b8b0a3" strokeOpacity="0.45">
        <line x1="24" y1="344" x2="496" y2="344" strokeWidth="1" />
        {Array.from({ length: 48 }, (_, i) => (
          <line
            key={i}
            x1={24 + i * 10}
            y1="344"
            x2={24 + i * 10}
            y2={i % 5 === 0 ? 334 : 339}
            strokeWidth={i % 5 === 0 ? 1 : 0.6}
          />
        ))}
      </g>
      <text x="26" y="359" fill="#847b6f" fontSize="9.5" fontFamily="Geist Mono, monospace">
        CHAOGANG ESTATE EVIDENCE STUDIO // SCALE 1:1 // ARCHIVE 2014
      </text>

      {/* EXHIBIT 1: 1980s Silver Mechanical Watch frozen at 03:17 */}
      {artId === 'watch' && (
        <g>
          {/* Soft studio drop shadow */}
          <ellipse cx="264" cy="204" rx="116" ry="110" fill="#2c261f" fillOpacity="0.12" />
          {/* Worn dark brown stitched leather straps */}
          <path d="M 216 14 L 304 14 L 298 92 L 222 92 Z" fill="#463125" stroke="#291c14" strokeWidth="1.4" />
          <path d="M 222 278 L 298 278 L 304 334 L 216 334 Z" fill="#463125" stroke="#291c14" strokeWidth="1.4" />
          <g stroke="#c2a482" strokeDasharray="4 4" strokeWidth="1" opacity="0.72">
            <line x1="227" y1="20" x2="231" y2="86" />
            <line x1="293" y1="20" x2="289" y2="86" />
            <line x1="231" y1="284" x2="227" y2="328" />
            <line x1="289" y1="284" x2="293" y2="328" />
          </g>
          {/* Steel lugs & knurled crown */}
          <path d="M 212 72 L 224 72 L 224 106 L 204 106 Z" fill={`url(#${uid}-steel)`} stroke="#69717a" />
          <path d="M 296 72 L 308 72 L 316 106 L 296 106 Z" fill={`url(#${uid}-steel)`} stroke="#69717a" />
          <path d="M 204 264 L 224 264 L 224 298 L 212 298 Z" fill={`url(#${uid}-steel)`} stroke="#69717a" />
          <path d="M 296 264 L 316 264 L 308 298 L 296 298 Z" fill={`url(#${uid}-steel)`} stroke="#69717a" />
          <rect x="372" y="172" width="15" height="26" rx="3" fill={`url(#${uid}-steel)`} stroke="#5d656e" strokeWidth="1.2" />
          {[176, 181, 186, 191, 194].map((y) => (
            <line key={y} x1="373" y1={y} x2="386" y2={y} stroke="#656d76" strokeWidth="0.8" />
          ))}

          {/* Multi-stepped stainless steel case & dial */}
          <circle cx="260" cy="185" r="112" fill={`url(#${uid}-steel)`} stroke="#5f6770" strokeWidth="1.8" />
          <circle cx="260" cy="185" r="102" fill="#e4e8ec" stroke="#7d8690" strokeWidth="1" />
          <circle cx="260" cy="185" r="97" fill={`url(#${uid}-dial)`} stroke="#8f8674" strokeWidth="1" />

          {/* 60 Precision dial graduations */}
          {watchTicks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="#2a2824"
              strokeWidth={t.major ? 2.1 : 0.8}
              strokeOpacity={t.major ? 0.9 : 0.55}
            />
          ))}

          {/* Brand & sub-seconds */}
          <text x="260" y="144" textAnchor="middle" fill="#3a352d" fontSize="12" fontWeight="700" fontFamily="Noto Serif SC, serif" letterSpacing="2">
            海 鸥
          </text>
          <text x="260" y="156" textAnchor="middle" fill="#70685b" fontSize="7.5" fontFamily="Geist Mono, monospace">
            19 JEWELS · SHOCKPROOF
          </text>
          {/* Small seconds sub-dial at 6 o'clock */}
          <circle cx="260" cy="232" r="22" fill="none" stroke="#6f675b" strokeWidth="0.9" />
          <line x1="260" y1="232" x2="260" y2="213" stroke="#9e1c20" strokeWidth="1.3" />
          <circle cx="260" cy="232" r="2.2" fill="#2b2926" />

          {/* Hour hand (~3:17 => 98.5 deg) & Minute hand (17m => 102 deg) */}
          <g transform="translate(260, 185)">
            {/* Hour hand pointing right-downward */}
            <polygon points="-8,-3.5 52,-1.6 58,0 52,1.6 -8,3.5" fill="#1a2c42" transform="rotate(8.5)" />
            {/* Minute hand pointing to 17 minutes (12 deg below 3 o'clock) */}
            <polygon points="-10,-2.4 79,-1 86,0 79,1 -10,2.4" fill="#142336" transform="rotate(12)" />
            <circle r="5.2" fill="#c8cfd6" stroke="#243242" strokeWidth="1.4" />
          </g>

          {/* Subtle salt-crystal scratch & curved sapphire glass glare */}
          <path d="M 192 126 Q 258 98 332 138" fill="none" stroke="#ffffff" strokeWidth="7" strokeOpacity="0.34" strokeLinecap="round" />
          <path d="M 308 118 L 326 140 M 316 122 L 324 134" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.65" />

          {/* Evidence tag pinned top-right */}
          <g transform="translate(382, 42) rotate(5)">
            <rect width="104" height="52" rx="2" fill="#fffdf7" stroke="#b5a892" strokeWidth="1.1" />
            <circle cx="12" cy="12" r="3" fill="#b5a892" />
            <text x="54" y="24" textAnchor="middle" fill="#a82020" fontSize="11.5" fontWeight="700" fontFamily="Geist Mono, monospace">
              LOT CG-0412
            </text>
            <text x="54" y="40" textAnchor="middle" fill="#4f463b" fontSize="10" fontFamily="Noto Serif SC, serif">
              表背刻：潮音44
            </text>
          </g>
        </g>
      )}

      {/* EXHIBIT 2: 1996 Baixi Ferry Monthly Pass & Brass Lighthouse Key */}
      {artId === 'ferry-key' && (
        <g>
          {/* Vintage 1996 Ferry Pass in slightly damp plastic sleeve */}
          <g transform="translate(52, 62) rotate(-3)">
            <rect x="6" y="8" width="268" height="176" rx="4" fill="#2c241b" fillOpacity="0.12" />
            <rect width="268" height="176" rx="4" fill="#f7eed8" stroke="#8a7c66" strokeWidth="1.4" />
            <rect x="8" y="8" width="252" height="160" fill="none" stroke="#8f1d22" strokeWidth="1.1" />
            <rect x="8" y="8" width="252" height="36" fill="#204f73" />
            <text x="134" y="31" textAnchor="middle" fill="#fdf8ec" fontSize="15" fontWeight="700" fontFamily="Noto Serif SC, serif" letterSpacing="2">
              白汐港务局客渡月票
            </text>
            <text x="22" y="68" fill="#2a241d" fontSize="12" fontFamily="Noto Serif SC, serif">
              航线：潮音码头 — 七号防波堤
            </text>
            <text x="22" y="92" fill="#2a241d" fontSize="12" fontFamily="Noto Serif SC, serif">
              有效年月：1996 年 11 月（持票：林）
            </text>
            <text x="22" y="116" fill="#8f1d22" fontSize="11.5" fontFamily="Geist Mono, monospace" fontWeight="700">
              NO. BX-1996-07 // LOCKER B3-0412
            </text>
            {/* Water stain ring */}
            <circle cx="212" cy="134" r="32" fill="#4b7b94" fillOpacity="0.12" stroke="#4b7b94" strokeOpacity="0.3" strokeWidth="1.2" />
            {/* Handwritten Shen Wei ink note */}
            <text x="22" y="152" fill="#2c4d70" fontSize="10.5" fontFamily="Noto Serif SC, serif">
              夹注：查运单 CG0590404317 —— SW-1114
            </text>
          </g>

          {/* Heavy Patinated Brass Lighthouse Keeper Key */}
          <g transform="translate(306, 98) rotate(22)">
            <ellipse cx="66" cy="54" rx="44" ry="38" fill="none" stroke={`url(#${uid}-brass)`} strokeWidth="13" />
            <ellipse cx="66" cy="54" rx="44" ry="38" fill="none" stroke="#5b4316" strokeWidth="1.2" />
            <circle cx="66" cy="54" r="14" fill="#efece6" stroke="#856526" strokeWidth="2.4" />
            <text x="66" y="25" textAnchor="middle" fill="#4d3710" fontSize="8.5" fontWeight="700" fontFamily="Noto Serif SC, serif">
              七房守灯
            </text>
            {/* Key shaft & precision warded teeth */}
            <rect x="59" y="90" width="14" height="128" rx="4" fill={`url(#${uid}-brass)`} stroke="#5d4418" strokeWidth="1.2" />
            <rect x="73" y="168" width="24" height="9" fill={`url(#${uid}-brass)`} stroke="#5d4418" strokeWidth="1" />
            <rect x="73" y="183" width="16" height="8" fill={`url(#${uid}-brass)`} stroke="#5d4418" strokeWidth="1" />
            <rect x="73" y="197" width="26" height="10" fill={`url(#${uid}-brass)`} stroke="#5d4418" strokeWidth="1" />
            <line x1="64" y1="98" x2="64" y2="210" stroke="#fff4cf" strokeOpacity="0.48" strokeWidth="1.4" />
          </g>
        </g>
      )}

      {/* EXHIBIT 3: TDK D-60 Vintage Audio Cassette */}
      {artId === 'cassette' && (
        <g transform="translate(64, 58)">
          <rect x="8" y="12" width="392" height="244" rx="14" fill="#231e18" fillOpacity="0.16" />
          {/* Translucent smoky cassette shell */}
          <rect width="392" height="244" rx="12" fill="#272b30" stroke="#15181c" strokeWidth="2" />
          <rect x="10" y="10" width="372" height="224" rx="7" fill="#31363d" stroke="#4f5660" strokeWidth="0.9" />

          {/* Corner Phillips screws */}
          {[
            [18, 18],
            [374, 18],
            [18, 226],
            [374, 226],
          ].map(([sx, sy], i) => (
            <g key={i} transform={`translate(${sx}, ${sy})`}>
              <circle r="5" fill="#9ea6b0" stroke="#1e2226" strokeWidth="1" />
              <line x1="-3" y1="0" x2="3" y2="0" stroke="#2c3138" strokeWidth="1.1" />
              <line x1="0" y1="-3" x2="0" y2="3" stroke="#2c3138" strokeWidth="1.1" />
            </g>
          ))}

          {/* Classic white & crimson-stripe paper label */}
          <rect x="28" y="24" width="336" height="148" rx="4" fill="#f7f3ea" stroke="#b9b09f" strokeWidth="1" />
          <rect x="28" y="24" width="336" height="26" rx="4" fill="#1e2c3d" />
          <text x="44" y="42" fill="#ffffff" fontSize="13.5" fontWeight="700" fontFamily="Geist Mono, monospace">
            TDK D-60  HIGH OUTPUT  TYPE I
          </text>
          <text x="348" y="42" textAnchor="end" fill="#ffd275" fontSize="12" fontWeight="700" fontFamily="Geist Mono, monospace">
            SIDE A
          </text>

          {/* Ruled handwritten note lines */}
          <line x1="42" y1="74" x2="350" y2="74" stroke="#c8bfb0" strokeWidth="0.9" />
          <line x1="42" y1="98" x2="350" y2="98" stroke="#c8bfb0" strokeWidth="0.9" />
          <text x="46" y="70" fill="#23374d" fontSize="13.5" fontWeight="700" fontFamily="Noto Serif SC, serif">
            2004.11.14 晚报备份 — 勿流入二手市场
          </text>
          <text x="46" y="94" fill="#a82020" fontSize="12.5" fontFamily="Geist Mono, monospace" fontWeight="700">
            SW-1114 // B3-0412 // 40.4317 MHz
          </text>

          {/* Transparent tape hub viewing window */}
          <rect x="82" y="108" width="228" height="54" rx="24" fill="#1e2226" stroke="#5a616b" strokeWidth="1.4" />
          {/* Left & Right tape reels with 6-tooth hubs */}
          {[132, 260].map((cx, rIdx) => (
            <g key={cx} transform={`translate(${cx}, 135)`}>
              {/* Magnetic brown tape pack */}
              <circle r={rIdx === 0 ? 22 : 16} fill="#3a2a20" stroke="#543e30" strokeWidth="1" />
              <circle r="12" fill="#f0ece4" stroke="#454c54" strokeWidth="1" />
              {reelTeeth.map((deg) => (
                <rect
                  key={deg}
                  x="-1.5"
                  y="-11"
                  width="3"
                  height="5"
                  fill="#25292e"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle r="5.5" fill="#181b1f" />
            </g>
          ))}
          {/* Center tape gauge markings */}
          <line x1="168" y1="135" x2="224" y2="135" stroke="#9aa3ad" strokeWidth="0.9" strokeDasharray="3 3" />

          {/* Bottom capstan trapezoid */}
          <polygon points="74,234 94,186 298,186 318,234" fill="#22262b" stroke="#495059" strokeWidth="1.2" />
          <circle cx="122" cy="214" r="6" fill="#111316" stroke="#626a75" />
          <circle cx="270" cy="214" r="6" fill="#111316" stroke="#626a75" />
          <circle cx="154" cy="218" r="4" fill="#111316" />
          <circle cx="238" cy="218" r="4" fill="#111316" />
        </g>
      )}

      {/* EXHIBIT 4: Cracked Nikon FM2 SLR with Exposed 35mm Monochrome Negative Strip */}
      {artId === 'camera' && (
        <g transform="translate(56, 52)">
          <rect x="8" y="28" width="396" height="232" rx="10" fill="#211c16" fillOpacity="0.14" />
          {/* Top prism & metallic shutter deck */}
          <polygon points="154,24 176,2 232,2 254,24" fill={`url(#${uid}-steel)`} stroke="#5d656f" strokeWidth="1.3" />
          <rect x="28" y="24" width="352" height="44" rx="4" fill={`url(#${uid}-steel)`} stroke="#5d656f" strokeWidth="1.4" />
          {/* Rewind crank & shutter speed dial */}
          <rect x="52" y="10" width="34" height="14" rx="2" fill="#b4bcc4" stroke="#5d656f" />
          <rect x="296" y="10" width="38" height="14" rx="2" fill="#22252a" stroke="#6d757e" />
          <text x="315" y="20" textAnchor="middle" fill="#e5e9ed" fontSize="8" fontFamily="Geist Mono, monospace">
            1/1000
          </text>

          {/* Leatherette camera back housing */}
          <rect x="28" y="68" width="352" height="186" rx="4" fill="#25272b" stroke="#141618" strokeWidth="1.6" />
          {/* Exposed 35mm film chamber window */}
          <rect x="56" y="92" width="296" height="136" rx="3" fill="#14171a" stroke="#5c646d" strokeWidth="1.2" />

          {/* 35mm Monochrome Negative Film Strip with sprocket holes */}
          <rect x="64" y="108" width="280" height="104" fill="#2e2924" stroke="#75685a" strokeWidth="1" />
          {Array.from({ length: 18 }, (_, i) => (
            <React.Fragment key={i}>
              <rect x={72 + i * 15} y="113" width="8" height="6" rx="1" fill="#14171a" />
              <rect x={72 + i * 15} y="201" width="8" height="6" rx="1" fill="#14171a" />
            </React.Fragment>
          ))}

          {/* Three negative frames showing misty lighthouse & 03:17 */}
          {[
            { x: 76, num: '12A', label: 'CHAOYIN-44' },
            { x: 164, num: '13A', label: '0590-4040317' },
            { x: 252, num: '14A', label: '03:17 LOCK' },
          ].map((frame) => (
            <g key={frame.num}>
              <rect x={frame.x} y="124" width="76" height="72" fill="#464c52" stroke="#1d1a17" strokeWidth="1" />
              {/* Negative inverted lighthouse beam */}
              <path
                d={`M ${frame.x + 34} 196 L ${frame.x + 36} 142 L ${frame.x + 42} 142 L ${frame.x + 44} 196 Z`}
                fill="#1d2226"
              />
              <circle cx={frame.x + 39} cy="138" r="5" fill="#15181c" />
              <text x={frame.x + 38} y="191" textAnchor="middle" fill="#e0d8c8" fontSize="6.5" fontFamily="Geist Mono, monospace">
                {frame.label}
              </text>
              <text x={frame.x + 38} y="105" textAnchor="middle" fill="#d9a554" fontSize="7" fontFamily="Geist Mono, monospace">
                {frame.num}
              </text>
            </g>
          ))}

          {/* Fine glass crack across right film door */}
          <path d="M 322 72 L 296 122 L 314 156 L 284 226" fill="none" stroke="#d8e0e8" strokeWidth="1.2" strokeOpacity="0.65" />
        </g>
      )}
    </svg>
  );
};
