import type { SoundscapeStage } from '@refract/audio-fx';

export type EpsilonEnding = 'simulcast' | 'power-cut' | 'phase-cancel';

export type CableChannelId = 'CH01' | 'CH04' | 'CH07' | 'CH14' | 'TUNER';

export interface EpsilonState {
  version: 1;
  watchedChannels: CableChannelId[];
  visitedTeletext: string[];
  lockedGhostSignal: boolean;
  heardBroadcastTape: boolean;
  ending: EpsilonEnding | null;
  reducedIntensity: boolean;
  audioMuted: boolean;
}

const STORAGE_KEY = 'refract.epsilon.state.v1';

export function createInitialEpsilonState(): EpsilonState {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return {
    version: 1,
    watchedChannels: ['CH01'],
    visitedTeletext: ['100'],
    lockedGhostSignal: false,
    heardBroadcastTape: false,
    ending: null,
    reducedIntensity: Boolean(prefersReduced),
    audioMuted: true,
  };
}

export function loadEpsilonState(): EpsilonState {
  if (typeof window === 'undefined') return createInitialEpsilonState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialEpsilonState();
    const parsed = JSON.parse(raw) as Partial<EpsilonState>;
    if (parsed.version !== 1) return createInitialEpsilonState();
    return {
      ...createInitialEpsilonState(),
      ...parsed,
    };
  } catch {
    return createInitialEpsilonState();
  }
}

export function saveEpsilonState(state: EpsilonState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetEpsilonState(): EpsilonState {
  const fresh = createInitialEpsilonState();
  saveEpsilonState(fresh);
  return fresh;
}

export function computeEpsilonStage(state: EpsilonState): SoundscapeStage {
  if (state.ending) return 3;
  let score = 0;
  if (state.watchedChannels.length >= 3) score += 1;
  if (state.visitedTeletext.includes('317')) score += 1;
  if (state.lockedGhostSignal) score += 1;
  if (state.visitedTeletext.includes('404')) score += 1;
  if (score >= 4) return 3;
  if (score >= 2) return 2;
  if (score >= 1) return 1;
  return 0;
}
