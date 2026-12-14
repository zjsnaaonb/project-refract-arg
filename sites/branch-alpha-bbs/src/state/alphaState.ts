export type BoardId = 'all' | 'livelihood' | 'nighttalk' | 'archive';

export type AlphaEnding = 'publish' | 'purge';

export interface AlphaState {
  version: 1;
  restoredFloors: string[];
  inspectedUsers: string[];
  loggedInLaolin: boolean;
  readPmIds: string[];
  ending: AlphaEnding | null;
  audioMuted: boolean;
  reducedIntensity: boolean;
}

const ALPHA_STORAGE_KEY = 'refract.alpha.state.v1';

export function createInitialAlphaState(): AlphaState {
  return {
    version: 1,
    restoredFloors: [],
    inspectedUsers: [],
    loggedInLaolin: false,
    readPmIds: [],
    ending: null,
    audioMuted: true,
    reducedIntensity: false,
  };
}

export function loadAlphaState(): AlphaState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialAlphaState();
  }
  try {
    const raw = window.localStorage.getItem(ALPHA_STORAGE_KEY);
    if (!raw) return createInitialAlphaState();
    const parsed = JSON.parse(raw) as Partial<AlphaState>;
    if (parsed.version !== 1) return createInitialAlphaState();
    return {
      ...createInitialAlphaState(),
      ...parsed,
    };
  } catch {
    return createInitialAlphaState();
  }
}

export function saveAlphaState(state: AlphaState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(ALPHA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures
  }
}

export function resetAlphaState(): AlphaState {
  const fresh = createInitialAlphaState();
  saveAlphaState(fresh);
  return fresh;
}

/**
 * Restrained atmospheric progression stage driven by social archaeology findings.
 * Never gates endings on external sites; honors reducedIntensity cleanly.
 */
export function computeAlphaStage(state: AlphaState): 0 | 1 | 2 | 3 {
  if (state.ending) return 3;
  let score = state.restoredFloors.length;
  if (state.loggedInLaolin) score += 1;
  if (score >= 3) return 3;
  if (score === 2) return 2;
  if (score === 1) return 1;
  return 0;
}
