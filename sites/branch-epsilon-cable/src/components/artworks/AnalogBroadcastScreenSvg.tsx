import React, { useId, useMemo } from 'react';
import type { CableChannelId } from '../../state/epsilonState.ts';

interface Props {
  channel: CableChannelId;
  frequencyMhz: number;
  clarity01: number;
  lockedGhost: boolean;
  stage: number;
  className?: string;
}

/**
 * 1999 模拟显像管广播监视器画面（PM5544 彩条测试卡 / 气象蓝屏 / 点播字幕 / EBS 警报 / 40.4317MHz 幽灵插播）
 */
export const AnalogBroadcastScreenSvg: React.FC<Props> = ({
  channel,
  frequencyMhz,
  clarity01,
  lockedGhost,
  stage,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  const gridLines = useMemo(() => {
    const xs = Array.from({ length: 19 }, (_, i) => 40 + i * 40);
    const ys = Array.from({ length: 13 }, (_, i) => 20 + i * 40);
    return { xs, ys };
  }, []);

  const staticSpecks = useMemo(() => {
    return Array.from({ length: 90 }, (_, i) => ({
      x: (i * 137 + 23) % 760,
      y: (i * 89 + 17) % 490,
      w: 4 + (i % 5) * 6,
      h: 2 + (i % 2),
      op: 0.16 + (i % 4) * 0.12,
    }));
  }, []);

  const smpteBars = ['#e5e5e5', '#e5e519', '#19d8d8', '#19c919', '#cf20cf', '#cf1c1c', '#1c28d8'];
  const graySteps = ['#111', '#2c2c2c', '#484848', '#686868', '#8a8a8a', '#b0b0b0', '#d4d4d4', '#f2f2f2'];

  const snowOpacity =
    channel === 'TUNER' ? Math.max(0.08, 0.92 - clarity01 * 0.84) : stage >= 2 ? 0.08 : 0.03;

  return (
    <svg
      className={`crt-broadcast-svg ${className}`}
      viewBox="0 0 800 520"
      role="img"
      aria-label="1999白汐有线电视模拟频道画面"
    >
      <defs>
        <radialGradient id={`${uid}-crt-vignette`} cx="50%" cy="50%" r="64%">
          <stop offset="68%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.48" />
        </radialGradient>
        <pattern id={`${uid}-scanlines`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="2" fill="#000" fillOpacity="0.16" />
        </pattern>
        <clipPath id={`${uid}-pm-circle`}>
          <circle cx="400" cy="260" r="184" />
        </clipPath>
        <filter id={`${uid}-noise`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="2" result="n" />
          <feColorMatrix type="saturate" values="0" in="n" result="m" />
          <feComponentTransfer in="m" result="a">
            <feFuncA type="linear" slope={snowOpacity} />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="a" mode="screen" />
        </filter>
      </defs>

      {/* Channel-specific authentic 1999 video frame */}
      {channel === 'CH01' && (
        <g>
          {/* Classic 1999 Philips PM5544 Broadcast Test Card */}
          <rect width="800" height="520" fill="#5e6268" />
          {/* Background precision white crosshatch grid */}
          <g stroke="#e6eaee" strokeWidth="1.2" strokeOpacity="0.72">
            {gridLines.xs.map((x) => (
              <line key={`vx-${x}`} x1={x} y1="20" x2={x} y2="500" />
            ))}
            {gridLines.ys.map((y) => (
              <line key={`hy-${y}`} x1="40" y1={y} x2="760" y2={y} />
            ))}
          </g>
          {/* Perimeter white/black castellated border */}
          <g>
            {Array.from({ length: 18 }, (_, i) => (
              <React.Fragment key={i}>
                <rect x={40 + i * 40} y="14" width="40" height="8" fill={i % 2 === 0 ? '#fff' : '#141618'} />
                <rect x={40 + i * 40} y="498" width="40" height="8" fill={i % 2 === 1 ? '#fff' : '#141618'} />
              </React.Fragment>
            ))}
          </g>

          {/* Circular PM5544 inner test target */}
          <g clipPath={`url(#${uid}-pm-circle)`}>
            <rect x="216" y="76" width="368" height="368" fill="#181a1d" />
            {/* Top station ID black bar */}
            <rect x="216" y="102" width="368" height="44" fill="#101215" />
            <text x="400" y="131" textAnchor="middle" fill="#f7f9fb" fontSize="24" fontWeight="700" fontFamily="Noto Sans SC, sans-serif" letterSpacing="4">
              白汐有线 BXTV-1
            </text>
            {/* SMPTE 7-color vertical bars */}
            {smpteBars.map((col, idx) => (
              <rect key={col} x={216 + idx * (368 / 7)} y="148" width={368 / 7 + 1} height="92" fill={col} />
            ))}
            {/* Fine center resolution frequency grating */}
            <g fill="#f0f0f0">
              {Array.from({ length: 42 }, (_, i) => (
                <rect key={i} x={222 + i * 8.6} y="242" width={i < 14 ? 4 : i < 28 ? 2.5 : 1.4} height="48" />
              ))}
            </g>
            {/* 8-step monochrome grayscale bar */}
            {graySteps.map((col, idx) => (
              <rect key={col} x={216 + idx * 46} y="292" width="46" height="44" fill={col} />
            ))}
            {/* Bottom time & eerie caption bar */}
            <rect x="216" y="338" width="368" height="44" fill="#101215" />
            <text x="400" y="366" textAnchor="middle" fill={stage >= 2 ? '#ff7c7c' : '#f2f4f7'} fontSize="19" fontFamily="Geist Mono, monospace" fontWeight="700">
              {stage >= 2 ? '1999-11-14 03:17:00 [LOCK]' : '1999-11-14 03:17:00'}
            </text>
            <rect x="216" y="384" width="368" height="60" fill="#e8d01a" />
            <rect x="378" y="384" width="44" height="60" fill="#cf1c1c" />
          </g>
          <circle cx="400" cy="260" r="184" fill="none" stroke="#ffffff" strokeWidth="2.4" />
          {/* Center crosshair */}
          <line x1="360" y1="260" x2="440" y2="260" stroke="#ffffff" strokeWidth="2" />
          <line x1="400" y1="220" x2="400" y2="300" stroke="#ffffff" strokeWidth="2" />
        </g>
      )}

      {channel === 'CH04' && (
        <g>
          {/* Classic 1999 Blue-Screen Cable Weather & Port Graphic */}
          <rect width="800" height="520" fill="#11367a" />
          <rect x="34" y="30" width="732" height="54" fill="#1d56b0" stroke="#9ec4ff" strokeWidth="1.5" />
          <text x="400" y="66" textAnchor="middle" fill="#fff9c4" fontSize="26" fontWeight="700" fontFamily="Noto Sans SC, sans-serif" letterSpacing="3">
            白汐港务气象与海洋潮汐实况 (CH-04)
          </text>

          {/* Left stylized 1999 coastal radar & fog graphic */}
          <rect x="34" y="102" width="330" height="314" fill="#0b2454" stroke="#78a6e8" strokeWidth="1.2" />
          <path d="M 48 210 Q 130 175 190 220 T 350 205 L 350 388 L 48 388 Z" fill="#17498c" />
          <path d="M 48 270 Q 145 250 235 280 T 350 264" fill="none" stroke="#a6d2ff" strokeWidth="2" strokeDasharray="6 4" />
          <circle cx="242" cy="248" r="62" fill="#e84040" fillOpacity="0.22" stroke="#ff7a7a" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="242" cy="248" r="7" fill="#ffeb3b" />
          <text x="242" y="232" textAnchor="middle" fill="#fff59d" fontSize="14" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
            七号防波堤
          </text>
          <text x="198" y="404" textAnchor="middle" fill="#b7d4ff" fontSize="13" fontFamily="Geist Mono, monospace">
            VISIBILITY: &lt; 15m // FOG RED
          </text>

          {/* Right tabular 1999 weather data */}
          <rect x="382" y="102" width="384" height="314" fill="#0d2a61" stroke="#78a6e8" strokeWidth="1.2" />
          <g fill="#f0f6ff" fontSize="18" fontFamily="Noto Sans SC, sans-serif">
            <text x="404" y="144" fill="#fff59d" fontWeight="700">1999年11月14日 凌晨实时读数</text>
            <line x1="404" y1="158" x2="744" y2="158" stroke="#6192d9" strokeWidth="1" />
            <text x="404" y="196">能见度：12 米（极浓平流海雾）</text>
            <text x="404" y="234">白汐港客渡：04:00 起全线停航</text>
            <text x="404" y="272">潮音街观测点：无线电同频串扰</text>
            <text x="404" y="310" fill="#ff9e9e">异常波段：40.4317 MHz（非标）</text>
            <text x="404" y="348" fill="#ffe082">详情请按图文信息页：P317</text>
            <text x="404" y="388" fontSize="14" fontFamily="Geist Mono, monospace" fill="#9cc4ff">
              PORT HOTLINE: 0590-4040317
            </text>
          </g>

          <rect x="34" y="434" width="732" height="50" fill="#091d42" stroke="#6895d6" strokeWidth="1" />
          <text x="52" y="466" fill="#fff59d" fontSize="16" fontFamily="Noto Sans SC, sans-serif">
            提示：七号防波堤已封闭清查，请市民留在室内勿靠近老灯塔。
          </text>
        </g>
      )}

      {channel === 'CH07' && (
        <g>
          {/* Classic 1999 Cable Midnight Dedication / Music Request Screen */}
          <rect width="800" height="520" fill="#181b44" />
          <rect x="30" y="28" width="740" height="58" fill="#2e2d78" stroke="#b3b8ff" strokeWidth="1.5" />
          <text x="400" y="65" textAnchor="middle" fill="#ffe680" fontSize="25" fontWeight="700" fontFamily="Noto Sans SC, sans-serif" letterSpacing="3">
            白汐有线 · 午夜点播信息台 (CH-07)
          </text>

          {/* Dedication entries */}
          <g fontFamily="Noto Sans SC, sans-serif">
            <rect x="38" y="106" width="724" height="92" fill="#23255c" stroke="#6f75c9" strokeWidth="1.2" />
            <text x="58" y="138" fill="#9be8ff" fontSize="16" fontWeight="700">
              【编号 #0398 · 港西街阿芳 点播给夜班船员】 01:42
            </text>
            <text x="58" y="172" fill="#eef1ff" fontSize="18">
              祝平安靠岸，点播一首《海港之夜》，大雾天开船千万慢些。
            </text>

            <rect x="38" y="214" width="724" height="104" fill="#2b1e3f" stroke="#d97a89" strokeWidth="1.5" />
            <text x="58" y="246" fill="#ff9ea8" fontSize="16" fontWeight="700">
              【编号 #0412 · 潮音街 44 号 林先生（自动重拨）】 03:17
            </text>
            <text x="58" y="278" fill="#fff0f2" fontSize="18">
              “不要点歌，帮我转告隔壁邻居：承重墙里有退潮声，手表停在 03:17，
            </text>
            <text x="58" y="304" fill="#fff0f2" fontSize="18">
              外面敲门的不是巡逻员。电话号 0590-4040317 自己拨出去了。”
            </text>

            <rect x="38" y="334" width="724" height="96" fill="#172f42" stroke="#75c2db" strokeWidth="1.4" />
            <text x="58" y="366" fill="#ffe28a" fontSize="16" fontWeight="700">
              【播控值班插播 #1114 · 技师 沈微】 03:17
            </text>
            <text x="58" y="398" fill="#dff6ff" fontSize="17">
              手动模拟微调至 40.4317 MHz 查看异常源，并立即翻阅图文页 P404。
            </text>
          </g>

          <rect x="38" y="446" width="724" height="42" fill="#111333" stroke="#5c62b3" strokeWidth="1" />
          <text x="400" y="473" textAnchor="middle" fill="#c7ccff" fontSize="15" fontFamily="Geist Mono, monospace">
            VOICE REQUEST LINE: 0590-4040317 // TELETEXT: P100 / P317 / P404
          </text>
        </g>
      )}

      {channel === 'CH14' && (
        <g>
          {/* Classic 1999 Yellow-Black Emergency Broadcast Slide */}
          <rect width="800" height="520" fill="#191a1c" />
          {/* Hazard stripes top and bottom */}
          <g fill="#e5b81a">
            {Array.from({ length: 16 }, (_, i) => (
              <React.Fragment key={i}>
                <polygon points={`${i * 56},0 ${i * 56 + 28},0 ${i * 56 + 12},34 ${i * 56 - 16},34`} />
                <polygon points={`${i * 56},486 ${i * 56 + 28},486 ${i * 56 + 12},520 ${i * 56 - 16},520`} />
              </React.Fragment>
            ))}
          </g>
          <rect x="52" y="64" width="696" height="392" fill="#111214" stroke="#e5b81a" strokeWidth="2.4" />
          <text x="400" y="132" textAnchor="middle" fill="#ffd43b" fontSize="30" fontWeight="700" fontFamily="Noto Sans SC, sans-serif" letterSpacing="4">
            白汐市应急广播测试频道
          </text>
          <text x="400" y="168" textAnchor="middle" fill="#cfd4da" fontSize="15" fontFamily="Geist Mono, monospace">
            EMERGENCY BROADCAST SYSTEM // CH-14 // 1999-11-14
          </text>
          <line x1="96" y1="190" x2="704" y2="190" stroke="#e5b81a" strokeOpacity="0.6" strokeWidth="1.2" />

          <g fill="#f1f3f5" fontSize="19" fontFamily="Noto Sans SC, sans-serif" textAnchor="middle">
            <text x="400" y="242">如发现 03:17 异常同频画面切入有线电视干线：</text>
            <text x="400" y="284" fill="#ffd43b">1. 切勿将非标信号并入一套主网转播</text>
            <text x="400" y="326" fill="#ffd43b">2. 切勿直接物理断电，以免残留载波锁定播控台</text>
            <text x="400" y="368" fill="#94e2ff">3. 调谐 40.4317 MHz 并核对图文页 P404 反相静默密令</text>
          </g>

          <text x="400" y="424" textAnchor="middle" fill="#ff8787" fontSize="15" fontFamily="Geist Mono, monospace">
            OVERRIDE PREFIX: EBS-0317-*** // OPERATOR: SW-1114
          </text>
        </g>
      )}

      {channel === 'TUNER' && (
        <g>
          {/* Analog VHF Low-Band Tuner Feed: Static clears into eerie 1999 Breakwater Lighthouse feed at 40.4317 MHz */}
          <rect width="800" height="520" fill="#16191e" />
          <g opacity={0.12 + clarity01 * 0.88}>
            {/* Monochrome foggy sky & dark horizon */}
            <rect width="800" height="316" fill="#2d343d" />
            <rect y="316" width="800" height="204" fill="#12161b" />
            {/* Dense fog layers */}
            <ellipse cx="400" cy="276" rx="430" ry="74" fill="#aeb7c0" fillOpacity="0.22" />
            <ellipse cx="260" cy="316" rx="340" ry="52" fill="#c7cfd6" fillOpacity="0.18" />

            {/* 7th Breakwater Concrete Pier perspective */}
            <polygon points="80,520 342,320 468,320 740,520" fill="#23282e" stroke="#5b636d" strokeWidth="1.2" />
            <line x1="212" y1="420" x2="588" y2="420" stroke="#474f58" strokeWidth="1" strokeDasharray="8 6" />

            {/* Old Lighthouse Tower centered in mist */}
            <path d="M 382 322 L 390 144 L 414 144 L 422 322 Z" fill="#cfd6dc" fillOpacity="0.72" />
            <rect x="386" y="138" width="32" height="7" fill="#181c20" />
            <rect x="392" y="118" width="20" height="20" fill="#ffffff" fillOpacity={lockedGhost ? 0.92 : 0.4} />
            <path d="M 388 118 L 402 102 L 416 118 Z" fill="#181c20" />
            {/* Eerie motionless raincoat figure standing at breakwater base with cast shadow */}
            <g opacity={clarity01 > 0.72 ? 0.92 : 0.14}>
              {/* Wet concrete cast shadow stretching across breakwater */}
              <polygon points="442,326 458,326 492,340 462,340" fill="#090c10" fillOpacity="0.62" />
              {/* Sculpted coastal trenchcoat silhouette with turned collar and shadowed hood */}
              <path
                d="M 449.5 268 C 446 268.2 444.4 271 445 274.8 C 445.5 277.6 446.6 279 445.8 280.4 C 443.4 281.6 441.2 284.2 440.6 288.5 L 439.2 308 L 441.6 312 L 440.8 325.5 L 448.6 325.5 L 449.8 313.5 L 451.2 325.5 L 458.8 325.5 L 457.6 311.5 L 460.2 307.5 L 458.8 288.2 C 458 284 455.8 281.4 453.4 280.2 C 452.6 278.8 453.8 277.4 454.2 274.6 C 454.6 270.8 453 268.2 449.5 268 Z"
                fill="#0b0e12"
              />
              {/* Subtle fog rim highlight along left shoulder & coat hem */}
              <path
                d="M 445.2 271 C 444.8 274.2 445.6 277.8 446 279.8 C 443 281.8 441.4 285.2 440.8 290 L 439.8 307"
                fill="none"
                stroke="#8e9aa6"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
            </g>

            {/* Water reflections */}
            {Array.from({ length: 18 }, (_, i) => (
              <line
                key={i}
                x1={110 + (i % 6) * 104}
                y1={336 + i * 9}
                x2={170 + (i % 6) * 104}
                y2={336 + i * 9}
                stroke="#d6dde3"
                strokeOpacity="0.22"
                strokeWidth="1.1"
              />
            ))}

            {/* 1999 Camcorder / CCTV monochrome OSD overlay */}
            <text x="48" y="72" fill="#e6ecf2" fontSize="19" fontFamily="Geist Mono, monospace" fontWeight="700">
              {lockedGhost ? 'SIGNAL LOCKED // 40.4317 MHz' : `SEARCHING // ${frequencyMhz.toFixed(4)} MHz`}
            </text>
            <text x="48" y="476" fill="#d9e2ea" fontSize="18" fontFamily="Geist Mono, monospace">
              1999-11-14  03:17:00  CHAOYIN-BREAKWATER-07
            </text>
            {lockedGhost && (
              <text x="400" y="438" textAnchor="middle" fill="#ffd9d9" fontSize="20" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
                「不要应门 · 反相静默见图文 P404」
              </text>
            )}
          </g>

          {/* Heavy horizontal sync snow bars when off-frequency */}
          {snowOpacity > 0.25 && (
            <g>
              {staticSpecks.map((s, idx) => (
                <rect
                  key={idx}
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  fill="#e5ebf0"
                  fillOpacity={s.op * snowOpacity}
                />
              ))}
            </g>
          )}
        </g>
      )}

      {/* Top-right authentic green 1999 TV Channel OSD */}
      <text
        x="756"
        y="52"
        textAnchor="end"
        fill="#5cff6e"
        fontSize="24"
        fontWeight="700"
        fontFamily="Geist Mono, monospace"
        style={{ textShadow: '0 0 6px rgba(92,255,110,0.6)' }}
      >
        {channel === 'TUNER' ? `UHF ${frequencyMhz.toFixed(2)}` : channel}
      </text>

      {/* Authentic CRT scanlines, subtle static grain & glass curvature vignette */}
      <rect width="800" height="520" fill={`url(#${uid}-scanlines)`} pointerEvents="none" />
      <rect width="800" height="520" fill="transparent" filter={`url(#${uid}-noise)`} pointerEvents="none" />
      <rect width="800" height="520" fill={`url(#${uid}-crt-vignette)`} pointerEvents="none" />
    </svg>
  );
};
