import React, { useId } from 'react';
import type { ExhibitId } from '../data/forumData.ts';
import hotlineCrestImg from '../assets/artworks/crest-alpha-hotline.webp';
import ferryNoticeImg from '../assets/artworks/alpha-ferry-notice.webp';
import breakwaterSketchImg from '../assets/artworks/alpha-breakwater-sketch.webp';
import avatarLaolinImg from '../assets/artworks/alpha-avatar-laolin.webp';
import avatarAhaiImg from '../assets/artworks/alpha-avatar-ahai.webp';
import avatarShenweiImg from '../assets/artworks/alpha-avatar-shenwei.webp';
import avatarVisitorImg from '../assets/artworks/alpha-avatar-visitor.webp';
import avatarCitizenImg from '../assets/artworks/alpha-avatar-citizen.webp';

/**
 * Compact civic portal crest for 《白汐热线 · 临港社区网》.
 */
export const HotlineCrest: React.FC<{ size?: number }> = ({ size = 44 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className="bbs-crest-svg"
      aria-hidden="true"
    >
      <image
        href={hotlineCrestImg}
        x="1"
        y="1"
        width="62"
        height="62"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};

/**
 * Post #40406 scanned port timetable exhibit with anomalous 03:17 supplementary trip.
 */
export const FerryTimetableSvg: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 900 600"
      className={`alpha-exhibit-svg ${className}`}
      role="img"
      aria-label="白汐港客运站 11 月 14 日渡轮班次对照底稿"
    >
      <rect width="900" height="600" fill="#faf7ee" />
      <image
        href={ferryNoticeImg}
        x="0"
        y="0"
        width="900"
        height="600"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};

/**
 * Post #40412 Floor 3 Shen Wei's 02:41 breakwater optical anomaly exhibit.
 */
export const BreakwaterSketchSvg: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 900 600"
      className={`alpha-exhibit-svg ${className}`}
      role="img"
      aria-label="沈微 02:41 上传的七号防波堤与窗廓光学叠影图"
    >
      <rect width="900" height="600" fill="#1a293a" />
      <image
        href={breakwaterSketchImg}
        x="0"
        y="0"
        width="900"
        height="600"
        preserveAspectRatio="xMidYMid slice"
      />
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

const AVATAR_IMG_MAP: Record<string, string> = {
  'user-laolin': avatarLaolinImg,
  'user-ahai': avatarAhaiImg,
  'user-shenwei': avatarShenweiImg,
  'user-visitor': avatarVisitorImg,
};

/**
 * Framed 60x60 2D smooth 2004 forum member avatars.
 */
export const MemberAvatar: React.FC<{ userId: string }> = ({ userId }) => {
  const src = AVATAR_IMG_MAP[userId] ?? avatarCitizenImg;
  return (
    <img
      src={src}
      alt=""
      width={60}
      height={60}
      className="bbs-avatar-svg"
      aria-hidden="true"
      style={{ display: 'block', width: 60, height: 60, objectFit: 'cover' }}
    />
  );
};
