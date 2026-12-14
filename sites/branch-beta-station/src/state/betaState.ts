export type BetaEnding = 'flood' | 'release';

export interface ShiftLogEntry {
  id: string;
  time: string;
  level: 'normal' | 'warn' | 'breach';
  text: string;
}

export interface BetaState {
  version: 1;
  resolvedIncidents: string[];
  spectrumDecoded: boolean;
  climaxScareSeen: boolean;
  scareCount: number;
  shiftLogs: ShiftLogEntry[];
  ending: BetaEnding | null;
  audioMuted: boolean;
  reducedIntensity: boolean;
}

const BETA_STORAGE_KEY = 'refract.beta.state.v1';

export function createInitialBetaState(): BetaState {
  return {
    version: 1,
    resolvedIncidents: [],
    spectrumDecoded: false,
    climaxScareSeen: false,
    scareCount: 0,
    shiftLogs: [
      {
        id: 'boot-0',
        time: '00:00',
        level: 'normal',
        text: '值班交接完成：B3 层全部传感器在线，受试者 SUBJ-0412 处于深睡静止期。',
      },
      {
        id: 'boot-1',
        time: '00:39',
        level: 'warn',
        text: '监测异常：B3-0412 房内（CAM-01）静水压突发微升，受试者姿态出现异常变动。',
      },
    ],
    ending: null,
    audioMuted: false,
    reducedIntensity: false,
  };
}

export function loadBetaState(): BetaState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialBetaState();
  }
  try {
    const raw = window.localStorage.getItem(BETA_STORAGE_KEY);
    if (!raw) return createInitialBetaState();
    const parsed = JSON.parse(raw) as Partial<BetaState>;
    if (parsed.version !== 1) return createInitialBetaState();
    return {
      ...createInitialBetaState(),
      ...parsed,
    };
  } catch {
    return createInitialBetaState();
  }
}

export function saveBetaState(state: BetaState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(BETA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetBetaState(): BetaState {
  const fresh = createInitialBetaState();
  saveBetaState(fresh);
  return fresh;
}

export function computeBetaSoundStage(state: BetaState): 0 | 1 | 2 | 3 {
  if (state.ending || state.spectrumDecoded) return 3;
  const count = state.resolvedIncidents.length;
  if (count >= 3) return 3;
  if (count === 2) return 2;
  if (count === 1) return 1;
  return 0;
}
