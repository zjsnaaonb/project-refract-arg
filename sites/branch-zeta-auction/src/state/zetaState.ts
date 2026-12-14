import type { SoundscapeStage } from '@refract/audio-fx';

export type ZetaEnding = 'bought' | 'delisted' | 'sealed-vault';

export interface ZetaState {
  version: 1;
  inspectedLots: string[];
  tracedWaybill: boolean;
  heardCassette: boolean;
  ending: ZetaEnding | null;
  reducedIntensity: boolean;
  audioMuted: boolean;
}

const STORAGE_KEY = 'refract.zeta.state.v1';

export function createInitialZetaState(): ZetaState {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return {
    version: 1,
    inspectedLots: ['lot-watch'],
    tracedWaybill: false,
    heardCassette: false,
    ending: null,
    reducedIntensity: Boolean(prefersReduced),
    audioMuted: true,
  };
}

export function loadZetaState(): ZetaState {
  if (typeof window === 'undefined') return createInitialZetaState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialZetaState();
    const parsed = JSON.parse(raw) as Partial<ZetaState>;
    if (parsed.version !== 1) return createInitialZetaState();
    return {
      ...createInitialZetaState(),
      ...parsed,
    };
  } catch {
    return createInitialZetaState();
  }
}

export function saveZetaState(state: ZetaState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetZetaState(): ZetaState {
  const fresh = createInitialZetaState();
  saveZetaState(fresh);
  return fresh;
}

export function computeZetaStage(state: ZetaState): SoundscapeStage {
  if (state.ending) return 3;
  let score = 0;
  if (state.inspectedLots.length >= 2) score += 1;
  if (state.inspectedLots.length >= 4) score += 1;
  if (state.tracedWaybill) score += 1;
  if (state.heardCassette) score += 1;
  if (score >= 4) return 3;
  if (score >= 2) return 2;
  if (score >= 1) return 1;
  return 0;
}
