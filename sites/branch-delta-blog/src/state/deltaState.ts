import type { SoundscapeStage } from '@refract/audio-fx';

export type DeltaEnding = 'takeover' | 'purge-410' | 'lighthouse-redirect';

export interface TicketMessage {
  id: string;
  sender: 'visitor' | 'daemon' | 'system';
  authorLabel: string;
  timestamp: string;
  text: string;
}

export interface DeltaState {
  version: 1;
  /** Secret path /draft/0317 discovered via internal permalink bar */
  discoveredDraft: boolean;
  /** Opened the Cookie / DOM forensic panel */
  inspectedCookie: boolean;
  /** Played Shen Wei's 2009 voice blog attachment */
  heardVoiceDiary: boolean;
  /** Interrogation stages cracked against the living 404 daemon */
  crackedLoopback: boolean; // confronted 127.0.0.1 / L.Y. / 0412
  crackedArchiveUnit: boolean; // confronted ARCHIVE_UNIT_00 / L.Chen / 陆沉
  crackedCallback: boolean; // confronted 0590-4040317 / SW-1114 / /draft/0317
  ticketLog: TicketMessage[];
  ending: DeltaEnding | null;
  reducedIntensity: boolean;
  audioMuted: boolean;
}

const STORAGE_KEY = 'refract.delta.state.v1';

export const INITIAL_TICKET_LOG: TicketMessage[] = [
  {
    id: 'msg-init-1',
    sender: 'system',
    authorLabel: 'HTTP 404 自动工单守护进程',
    timestamp: '2009-11-15 03:17:00',
    text: '域名 goodnight.baixi.me 已于 2009 年 11 月 15 日到期释放。当前为死链自动客服托管窗口，编号 #0412 尚未关闭。',
  },
  {
    id: 'msg-init-2',
    sender: 'visitor',
    authorLabel: '访客 L.Y. (IP: 127.0.0.1)',
    timestamp: '昨日 03:17:04',
    text: '请把我的界面注销，我还在里面。我关掉了浏览器，但标题栏一直停在晚安白汐。',
  },
  {
    id: 'msg-init-3',
    sender: 'daemon',
    authorLabel: '404 自动客服',
    timestamp: '刚才',
    text: '您好，欢迎访问已过期的个人站点。系统检测到您的本地会话正在查看旧页——请问您是要替上一位归档员继续维护，还是查询某条失效链接？',
  },
];

export function createInitialDeltaState(): DeltaState {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return {
    version: 1,
    discoveredDraft: false,
    inspectedCookie: false,
    heardVoiceDiary: false,
    crackedLoopback: false,
    crackedArchiveUnit: false,
    crackedCallback: false,
    ticketLog: INITIAL_TICKET_LOG,
    ending: null,
    reducedIntensity: Boolean(prefersReduced),
    audioMuted: true,
  };
}

export function loadDeltaState(): DeltaState {
  if (typeof window === 'undefined') return createInitialDeltaState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDeltaState();
    const parsed = JSON.parse(raw) as Partial<DeltaState>;
    if (parsed.version !== 1) return createInitialDeltaState();
    return {
      ...createInitialDeltaState(),
      ...parsed,
      ticketLog:
        Array.isArray(parsed.ticketLog) && parsed.ticketLog.length > 0
          ? parsed.ticketLog
          : INITIAL_TICKET_LOG,
    };
  } catch {
    return createInitialDeltaState();
  }
}

export function saveDeltaState(state: DeltaState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetDeltaState(): DeltaState {
  const fresh = createInitialDeltaState();
  saveDeltaState(fresh);
  return fresh;
}

export function computeDeltaStage(state: DeltaState): SoundscapeStage {
  if (state.ending) return 3;
  const crackedCount =
    Number(state.crackedLoopback) +
    Number(state.crackedArchiveUnit) +
    Number(state.crackedCallback);
  if (crackedCount >= 3) return 3;
  if (crackedCount >= 2 || (state.discoveredDraft && state.inspectedCookie)) return 2;
  if (crackedCount >= 1 || state.discoveredDraft || state.inspectedCookie) return 1;
  return 0;
}
