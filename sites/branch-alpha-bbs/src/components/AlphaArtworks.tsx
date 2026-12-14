import React, { useId, useMemo } from 'react';
import type { ExhibitId } from '../data/forumData.ts';

/**
 * Compact civic portal crest for 《白汐热线 · 临港社区网》.
 */
export const HotlineCrest: React.FC<{ size?: number }> = ({ size = 44 }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className="bbs-crest-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1b5699" />
          <stop offset="55%" stopColor="#2c73bd" />
          <stop offset="100%" stopColor="#6eb4eb" />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <circle cx="32" cy="32" r="27" />
        </clipPath>
      </defs>

      <circle cx="32" cy="32" r="29" fill="#ffffff" stroke="#b9cde2" strokeWidth="1.5" />
      <g clipPath={`url(#${uid}-clip)`}>
        <circle cx="32" cy="32" r="27" fill={`url(#${uid}-sky)`} />
        {/* Faint radio-wave arcs radiating from lantern */}
        <circle cx="24" cy="23" r="13" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.9" strokeDasharray="2 2.5" />
        <circle cx="24" cy="23" r="22" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="0.85" strokeDasharray="2 3" />
        {/* Sweeping lighthouse optical cone */}
        <polygon points="24,23 62,11 62,33" fill={`url(#${uid}-beam)`} />
        {/* Deep coastal water horizon */}
        <rect x="4" y="42" width="56" height="20" fill="#133a68" />
        <path d="M 6 44 Q 18 41 30 44 T 56 44" stroke="#9cd0f8" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.85" />
        <path d="M 10 49 Q 22 46.5 34 49 T 54 49" stroke="#e2f2ff" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.65" />
        {/* Lighthouse silhouette */}
        <polygon points="21,42 22.5,26 25.5,26 27,42" fill="#ffffff" />
        <rect x="21.5" y="31.5" width="5" height="3.2" fill="#1b5699" />
        <rect x="21.5" y="21" width="5" height="5" fill="#fffbeb" stroke="#102c4d" strokeWidth="1" />
        <path d="M 20.8 21 Q 24 17.2 27.2 21 Z" fill="#102c4d" />
        <circle cx="24" cy="23.5" r="1.4" fill="#f59e0b" />
      </g>
      <circle cx="32" cy="32" r="27" fill="none" stroke="#1b5699" strokeOpacity="0.3" strokeWidth="0.8" />
    </svg>
  );
};

/**
 * Post #40406 scanned port timetable exhibit with anomalous 03:17 supplementary trip.
 */
export const FerryTimetableSvg: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const scheduleRows = [
    { no: '01 班', route: '白汐客运码头 → 东屿岛', dep: '05:30', note: '11月14日大雾停航', anomaly: false },
    { no: '02 班', route: '白汐客运码头 → 东屿岛', dep: '07:45', note: '大雾停航（改期另行通知）', anomaly: false },
    { no: '03 班', route: '东屿岛 → 七号防波堤', dep: '09:20', note: '大雾停航', anomaly: false },
    { no: '04 班', route: '白汐客运码头 → 望潮渡口', dep: '13:15', note: '视能见度恢复', anomaly: false },
    { no: '加开线', route: '七号防波堤 → 白汐旧埠', dep: '03:17', note: '雾航单向摆渡（手批增补）', anomaly: true },
  ];

  return (
    <svg
      viewBox="0 0 760 410"
      className={`alpha-exhibit-svg ${className}`}
      role="img"
      aria-label="白汐港客运站 11 月 14 日渡轮班次对照底稿"
    >
      <defs>
        <linearGradient id={`${uid}-paper`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdfcf7" />
          <stop offset="100%" stopColor="#f2eee1" />
        </linearGradient>
        <pattern id={`${uid}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#9db2c7" strokeOpacity="0.16" strokeWidth="0.7" />
        </pattern>
      </defs>

      <rect width="760" height="410" fill={`url(#${uid}-paper)`} />
      <rect width="760" height="410" fill={`url(#${uid}-grid)`} />

      {/* Inner framed maritime timetable sheet */}
      <rect x="28" y="24" width="704" height="362" rx="4" fill="#ffffff" fillOpacity="0.76" stroke="#2c4b6e" strokeWidth="1.5" />
      <rect x="34" y="30" width="692" height="350" rx="2" fill="none" stroke="#2c4b6e" strokeWidth="0.6" strokeOpacity="0.45" />

      {/* Header bar */}
      <text x="380" y="66" textAnchor="middle" fill="#17365c" fontSize="21" fontWeight="700" fontFamily="Noto Serif SC, Songti SC, serif" letterSpacing="3">
        白汐港客运调度站 · 渡轮班次备忘单
      </text>
      <text x="380" y="88" textAnchor="middle" fill="#526982" fontSize="12" fontFamily="Geist Mono, monospace" letterSpacing="1">
        DATE: 2004-11-14 | CODE: BX-PORT-0590 | VISIBILITY &lt; 20M
      </text>
      <line x1="56" y1="102" x2="704" y2="102" stroke="#1b5699" strokeWidth="1.6" />

      {/* Column headers */}
      <g fill="#1b4372" fontSize="13" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
        <text x="72" y="130">班次</text>
        <text x="172" y="130">航线起止点</text>
        <text x="415" y="130">计划时刻</text>
        <text x="515" y="130">调度状态备注</text>
      </g>
      <line x1="56" y1="142" x2="704" y2="142" stroke="#9eb5cc" strokeWidth="1" />

      {/* Rows */}
      {scheduleRows.map((row, idx) => {
        const y = 176 + idx * 42;
        return (
          <g key={row.no}>
            {row.anomaly && (
              <rect x="56" y={y - 22} width="648" height="32" rx="3" fill="#fff1f1" stroke="#dc2626" strokeOpacity="0.3" strokeDasharray="4 3" />
            )}
            <text
              x="72"
              y={y}
              fill={row.anomaly ? '#b91c1c' : '#243447'}
              fontSize="13.5"
              fontWeight={row.anomaly ? 700 : 500}
              fontFamily="Noto Sans SC, sans-serif"
            >
              {row.no}
            </text>
            <text
              x="172"
              y={y}
              fill={row.anomaly ? '#b91c1c' : '#243447'}
              fontSize="13.5"
              fontWeight={row.anomaly ? 700 : 400}
              fontFamily="Noto Sans SC, sans-serif"
            >
              {row.route}
            </text>
            <text
              x="415"
              y={y}
              fill={row.anomaly ? '#dc2626' : '#1b5699'}
              fontSize="14"
              fontWeight="700"
              fontFamily="Geist Mono, monospace"
            >
              {row.dep}
            </text>
            <text
              x="515"
              y={y}
              fill={row.anomaly ? '#b91c1c' : '#53687e'}
              fontSize="12.5"
              fontFamily="Noto Sans SC, sans-serif"
            >
              {row.note}
            </text>
            {idx < scheduleRows.length - 1 && (
              <line x1="56" y1={y + 13} x2="704" y2={y + 13} stroke="#d7e1ec" strokeWidth="0.8" />
            )}
          </g>
        );
      })}

      {/* Handwritten marginal correction stroke next to 03:17 row */}
      <path d="M 60 336 Q 82 329 112 346" fill="none" stroke="#dc2626" strokeWidth="1.4" strokeOpacity="0.65" />

      {/* Circular port dispatch ink stamp */}
      <g transform="translate(632, 294) rotate(-11)" opacity="0.82">
        <circle r="38" fill="none" stroke="#c52222" strokeWidth="2.2" />
        <circle r="33" fill="none" stroke="#c52222" strokeWidth="0.8" />
        <text y="-4" textAnchor="middle" fill="#c52222" fontSize="11.5" fontWeight="700" fontFamily="Noto Serif SC, serif" letterSpacing="1">
          白汐港务调度
        </text>
        <text y="14" textAnchor="middle" fill="#c52222" fontSize="9.5" fontWeight="700" fontFamily="Geist Mono, monospace">
          2004.11.14
        </text>
      </g>
    </svg>
  );
};

/**
 * Post #40412 Floor 3 recovered camera optical survey diagram by Shen Wei (SW-1114).
 */
export const BreakwaterSketchSvg: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');

  const seaLines = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => {
      const u = i / 35;
      const yBase = 252 + Math.pow(u, 1.8) * 188;
      const amp = 0.7 + u * 6.5;
      let d = `M 0 ${yBase.toFixed(1)}`;
      for (let x = 24; x <= 860; x += 24) {
        const y = yBase + Math.sin(x * (0.016 - u * 0.006) + i * 0.85) * amp;
        d += ` L ${x} ${y.toFixed(1)}`;
      }
      return { d, op: 0.14 + u * 0.34, w: 0.7 + u * 0.9 };
    });
  }, []);

  const balusters = Array.from({ length: 18 }, (_, i) => {
    const t = i / 17;
    return {
      x: 40 + t * 390,
      yTop: 294 + t * 52,
      yBot: 452,
    };
  });

  return (
    <svg
      viewBox="0 0 860 460"
      className={`alpha-exhibit-svg ${className}`}
      role="img"
      aria-label="沈微 02:41 上传的七号防波堤与窗口反照异常光学对照图"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6c8299" />
          <stop offset="55%" stopColor="#a7bacd" />
          <stop offset="100%" stopColor="#e5ecf2" />
        </linearGradient>
        <linearGradient id={`${uid}-sea`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8ba2b8" />
          <stop offset="48%" stopColor="#4c647d" />
          <stop offset="100%" stopColor="#1e2c3c" />
        </linearGradient>
        <radialGradient id={`${uid}-lamp`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffef2" stopOpacity="0.96" />
          <stop offset="30%" stopColor="#fde68a" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="55%" stopColor="#bae6fd" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.34" />
        </linearGradient>
        <filter id={`${uid}-fog`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      {/* Foggy sea background */}
      <rect width="860" height="254" fill={`url(#${uid}-sky)`} />
      <rect y="254" width="860" height="206" fill={`url(#${uid}-sea)`} />

      {/* Sea perspective wave lines */}
      <g fill="none" stroke="#dce8f4">
        {seaLines.map((w, i) => (
          <path key={i} d={w.d} strokeOpacity={w.op} strokeWidth={w.w} />
        ))}
      </g>

      {/* Distant Breakwater #7 pier & faint lighthouse */}
      <path d="M 380 256 L 690 256 L 710 272 L 360 272 Z" fill="#2c3e52" opacity="0.82" />
      <g transform="translate(612, 200)">
        <circle r="58" fill={`url(#${uid}-lamp)`} />
        <polygon points="-10,56 -5,-4 5,-4 10,56" fill="#edf2f7" opacity="0.92" />
        <rect x="-6.5" y="16" width="13" height="9" fill="#1b5699" />
        <rect x="-5.5" y="-14" width="11" height="10" fill="#fef08a" stroke="#1e293b" strokeWidth="1" />
        <path d="M -7 -14 Q 0 -22 7 -14 Z" fill="#1e293b" />
        <polygon points="0,-9 280,-34 280,18" fill="#fef3c7" opacity="0.22" />
      </g>

      {/* Drifting heavy fog bank */}
      <path
        d="M -20 248 C 120 226 240 242 390 228 C 520 216 660 238 880 226 L 880 264 L -20 264 Z"
        fill="#ffffff"
        opacity="0.46"
        filter={`url(#${uid}-fog)`}
      />

      {/* Left foreground wet concrete quay & iron guardrail */}
      <polygon points="0,354 440,382 470,460 0,460" fill="#34465a" />
      <g stroke="#1c2734" strokeLinecap="round">
        <line x1="28" y1="292" x2="438" y2="348" strokeWidth="3.5" />
        {balusters.map((b, i) => (
          <line key={i} x1={b.x} y1={b.yTop} x2={b.x} y2={b.yBot} strokeWidth="2.2" />
        ))}
      </g>

      {/* Phantom reflected indoor window mullion overlay (the impossible anomaly!) */}
      <g transform="translate(505, 58)">
        <rect width="268" height="296" rx="3" fill={`url(#${uid}-glass)`} stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="6 4" />
        <line x1="134" y1="0" x2="134" y2="296" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.3" strokeDasharray="5 4" />
        <line x1="0" y1="168" x2="268" y2="168" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.3" strokeDasharray="5 4" />
        {/* Faint silhouette standing in mirror frame holding mechanical watch */}
        <circle cx="182" cy="134" r="17" fill="#0f172a" fillOpacity="0.34" />
        <path d="M 152 246 Q 154 166 182 162 Q 210 166 212 246 Z" fill="#0f172a" fillOpacity="0.32" />
        <text x="134" y="280" textAnchor="middle" fill="#fecaca" fontSize="11.5" fontFamily="Geist Mono, monospace" letterSpacing="1">
          异常光学叠影 · 潮音街44号窗廓
        </text>
      </g>

      {/* Classic 2004 orange digital-camera exposure stamp */}
      <text
        x="828"
        y="436"
        textAnchor="end"
        fill="#fb923c"
        fontSize="15"
        fontWeight="700"
        fontFamily="Geist Mono, Consolas, monospace"
        opacity="0.92"
      >
        2004 11 14  02:41
      </text>
    </svg>
  );
};

export const AlphaExhibit: React.FC<{ id: ExhibitId; className?: string }> = ({ id, className = '' }) => {
  if (id === 'ferry-notice') return <FerryTimetableSvg className={className} />;
  return <BreakwaterSketchSvg className={className} />;
};

/**
 * Classic 2004 Telecom Portal 468x60 ADSL Broadband Glossy Banner.
 */
export const AdslBannerSvg: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width="440"
      height="56"
      viewBox="0 0 468 60"
      className="bbs-adsl-banner"
      role="img"
      aria-label="白汐电信 ADSL 极速宽带横幅"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0e4584" />
          <stop offset="52%" stopColor="#2673c2" />
          <stop offset="100%" stopColor="#58a6e8" />
        </linearGradient>
        <linearGradient id={`${uid}-gloss`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="50%" stopColor="#001b44" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-pill`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffb347" />
          <stop offset="50%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
      </defs>

      <rect x="0.5" y="0.5" width="467" height="59" fill={`url(#${uid}-bg)`} stroke="#8ec2f0" strokeWidth="1" />
      <rect x="1" y="1" width="466" height="58" fill={`url(#${uid}-gloss)`} />

      {/* Decorative Web 1.0 network arcs & pixel grid */}
      <circle cx="38" cy="30" r="24" fill="none" stroke="#9cd3ff" strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="3 2" />
      <circle cx="38" cy="30" r="14" fill="none" stroke="#ffffff" strokeOpacity="0.48" strokeWidth="1.2" />
      <circle cx="38" cy="30" r="4.5" fill="#fef08a" />
      <line x1="8" y1="30" x2="68" y2="30" stroke="#9cd3ff" strokeOpacity="0.28" strokeWidth="1" />

      <text
        x="76"
        y="26"
        fill="#ffffff"
        fontSize="16"
        fontWeight="700"
        fontFamily="Noto Sans SC, sans-serif"
        letterSpacing="1"
      >
        白汐电信 ADSL 极速宽带
      </text>
      <text
        x="76"
        y="46"
        fill="#d7ecff"
        fontSize="11.5"
        fontFamily="Noto Sans SC, Geist Mono, sans-serif"
      >
        512K 不限时包月 68 元 · 临港社区专线直连
      </text>

      {/* Glossy orange 2004 CTA badge */}
      <rect x="336" y="13" width="118" height="34" rx="4" fill={`url(#${uid}-pill)`} stroke="#ffe0b2" strokeWidth="1" />
      <text
        x="395"
        y="28"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="11"
        fontWeight="700"
        fontFamily="Noto Sans SC, sans-serif"
      >
        热线报装
      </text>
      <text
        x="395"
        y="42"
        textAnchor="middle"
        fill="#fff8dc"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="Geist Mono, monospace"
      >
        0590-10000
      </text>
    </svg>
  );
};

/**
 * 16x16 authentic 2004 Dvbbs / Discuz! beveled thread state icon.
 */
export const BbsFolderIcon: React.FC<{
  kind: 'pinned' | 'hot' | 'cache' | 'normal';
}> = ({ kind }) => {
  if (kind === 'pinned') {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="bbs-folder-ico">
        <rect x="1.5" y="2.5" width="13" height="11" rx="1" fill="#fff3c4" stroke="#c88a1b" strokeWidth="1" />
        <polygon points="8,4 11,8 9,8 9,12 7,12 7,8 5,8" fill="#c81e1e" />
      </svg>
    );
  }
  if (kind === 'hot') {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="bbs-folder-ico">
        <path d="M 1.5 3.5 L 6 3.5 L 7.5 5 L 14.5 5 L 14.5 13 L 1.5 13 Z" fill="#ffe1dc" stroke="#b91c1c" strokeWidth="1" />
        <line x1="4" y1="8" x2="12" y2="8" stroke="#b91c1c" strokeWidth="1" />
        <line x1="4" y1="10.5" x2="10" y2="10.5" stroke="#b91c1c" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === 'cache') {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="bbs-folder-ico">
        <path d="M 1.5 3.5 L 6 3.5 L 7.5 5 L 14.5 5 L 14.5 13 L 1.5 13 Z" fill="#e5eef9" stroke="#2663a5" strokeWidth="1" />
        <circle cx="11.5" cy="10.5" r="2.2" fill="#c81e1e" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="bbs-folder-ico">
      <path d="M 1.5 3.5 L 6 3.5 L 7.5 5 L 14.5 5 L 14.5 13 L 1.5 13 Z" fill="#fef6d5" stroke="#9e874a" strokeWidth="1" />
      <line x1="4" y1="8" x2="12" y2="8" stroke="#856e35" strokeWidth="0.9" />
      <line x1="4" y1="10.5" x2="10.5" y2="10.5" stroke="#856e35" strokeWidth="0.9" />
    </svg>
  );
};

/**
 * Framed 60x60 procedural 2004 forum member avatars.
 */
export const MemberAvatar: React.FC<{ userId: string }> = ({ userId }) => {
  const uid = useId().replace(/:/g, '');

  const bgByUser: Record<string, [string, string]> = {
    'user-ahai': ['#1a4d85', '#4284c7'],
    'user-laozhou': ['#245d75', '#689db2'],
    'user-oldchen': ['#6b563c', '#a88c66'],
    'user-laolin': ['#1e334a', '#486584'],
    'user-laowu': ['#2b3446', '#56657f'],
    'user-shenwei': ['#2d4d5e', '#759bae'],
    'user-xiaochen': ['#2b6b59', '#6ab09a'],
    'user-visitor': ['#24262b', '#41454d'],
    'user-xiaozhou': ['#1e5178', '#528db8'],
    'user-duty0590': ['#594335', '#92735f'],
  };
  const [c1, c2] = bgByUser[userId] ?? ['#2b537e', '#6590bd'];

  return (
    <svg width="60" height="60" viewBox="0 0 60 60" className="bbs-avatar-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-avbg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>

      <rect width="60" height="60" fill={`url(#${uid}-avbg)`} />

      {userId === 'user-laolin' && (
        <g>
          {/* Wristwatch stuck at 03:17 */}
          <rect x="24" y="5" width="12" height="50" rx="2" fill="#18222e" opacity="0.55" />
          <circle cx="30" cy="30" r="16.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.2" />
          <circle cx="30" cy="30" r="13.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1="30" y1="30" x2="38" y2="31" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="30" y1="30" x2="40" y2="33" stroke="#b91c1c" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="30" cy="30" r="1.6" fill="#1e293b" />
        </g>
      )}

      {userId === 'user-ahai' && (
        <g>
          {/* 2004 Beige CRT Monitor */}
          <rect x="12" y="13" width="36" height="28" rx="3" fill="#eae4d3" stroke="#8b8370" strokeWidth="1.2" />
          <rect x="16" y="17" width="28" height="19" rx="1.5" fill="#124b8a" />
          <line x1="19" y1="22" x2="36" y2="22" stroke="#93c5fd" strokeWidth="1.5" />
          <line x1="19" y1="27" x2="31" y2="27" stroke="#60a5fa" strokeWidth="1.2" />
          <rect x="23" y="41" width="14" height="5" fill="#d5cdb8" />
          <rect x="17" y="46" width="26" height="4" rx="1" fill="#c2b89f" />
        </g>
      )}

      {userId === 'user-shenwei' && (
        <g>
          {/* 35mm Film SLR Camera Lens */}
          <rect x="11" y="18" width="38" height="25" rx="3" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
          <polygon points="22,18 25,13 35,13 38,18" fill="#334155" />
          <circle cx="30" cy="31" r="10.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.8" />
          <circle cx="30" cy="31" r="6" fill="#1d4ed8" opacity="0.65" />
          <circle cx="27.5" cy="28.5" r="2" fill="#ffffff" opacity="0.82" />
        </g>
      )}

      {userId === 'user-visitor' && (
        <g>
          {/* Uncanny pale window sill & blank shadow */}
          <rect x="14" y="10" width="32" height="40" fill="#d9dfe6" stroke="#111317" strokeWidth="1.4" />
          <line x1="30" y1="10" x2="30" y2="50" stroke="#4b5563" strokeWidth="1.2" />
          <line x1="14" y1="30" x2="46" y2="30" stroke="#4b5563" strokeWidth="1.2" />
          <circle cx="30" cy="24" r="6.5" fill="#111317" />
          <path d="M 19 48 Q 20 34 30 33 Q 40 34 41 48 Z" fill="#111317" />
        </g>
      )}

      {userId !== 'user-laolin' &&
        userId !== 'user-ahai' &&
        userId !== 'user-shenwei' &&
        userId !== 'user-visitor' && (
          <g>
            {/* Generic coastal citizen crest: waves + buoy/harbor sun */}
            <circle cx="30" cy="24" r="10" fill="#fef3c7" opacity="0.88" />
            <path d="M 8 39 Q 19 34 30 39 T 52 39" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 8 46 Q 19 41 30 46 T 52 46" fill="none" stroke="#bfdbfe" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}
    </svg>
  );
};
