import React, { useId, useMemo } from 'react';

const DEG = Math.PI / 180;

/**
 * Hub-grade precision machined marine-acoustics crest for Station 07.
 */
export const StationCrest: React.FC<{ size?: number }> = ({ size = 36 }) => {
  const uid = useId().replace(/:/g, '');

  const ticks = useMemo(() => {
    return Array.from({ length: 72 }, (_, i) => {
      const deg = i * 5 - 90;
      const rad = deg * DEG;
      const major = i % 6 === 0;
      const card = i % 18 === 0;
      const rIn = card ? 42 : major ? 44 : 46;
      const rOut = 50;
      return {
        x1: 60 + Math.cos(rad) * rIn,
        y1: 60 + Math.sin(rad) * rIn,
        x2: 60 + Math.cos(rad) * rOut,
        y2: 60 + Math.sin(rad) * rOut,
        major: major || card,
        card,
      };
    });
  }, []);

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 26; x <= 94; x += 2) {
      const u = (x - 26) / 68;
      const env = Math.sin(u * Math.PI);
      const y = 60 + Math.sin(u * Math.PI * 5) * 14 * env + Math.cos(u * Math.PI * 9) * 4 * env;
      pts.push(`${x === 26 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-bezel`} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#d4dee9" />
          <stop offset="72%" stopColor="#8da0b5" />
          <stop offset="100%" stopColor="#dce5ef" />
        </linearGradient>
        <radialGradient id={`${uid}-well`} cx="45%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#eef4fa" />
          <stop offset="100%" stopColor="#dae4ef" />
        </radialGradient>
        <linearGradient id={`${uid}-dome`} x1="15%" y1="5%" x2="72%" y2="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="54" fill="#ffffff" stroke={`url(#${uid}-bezel)`} strokeWidth="3.5" />
      <circle cx="60" cy="60" r="50" fill={`url(#${uid}-well)`} stroke="#175987" strokeOpacity="0.22" strokeWidth="1" />

      <g>
        {ticks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1.toFixed(1)}
            y1={t.y1.toFixed(1)}
            x2={t.x2.toFixed(1)}
            y2={t.y2.toFixed(1)}
            stroke={t.card ? '#175987' : '#53687e'}
            strokeOpacity={t.major ? 0.85 : 0.35}
            strokeWidth={t.card ? 1.8 : t.major ? 1.2 : 0.7}
            strokeLinecap="round"
          />
        ))}
      </g>

      <circle cx="60" cy="60" r="34" stroke="#175987" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="2 3" />
      <circle cx="60" cy="60" r="21" stroke="#175987" strokeOpacity="0.34" strokeWidth="1" />
      <line x1="20" y1="60" x2="100" y2="60" stroke="#175987" strokeOpacity="0.2" strokeWidth="0.9" />
      <line x1="60" y1="20" x2="60" y2="100" stroke="#175987" strokeOpacity="0.2" strokeWidth="0.9" />

      <path d={wavePath} stroke="#175987" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="60" r="6" fill="#ffffff" stroke="#175987" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="2.8" fill="#c81e1e" />

      <path d="M 18 44 A 48 48 0 0 1 94 28 C 72 48 44 54 18 44 Z" fill={`url(#${uid}-dome)`} />
    </svg>
  );
};
