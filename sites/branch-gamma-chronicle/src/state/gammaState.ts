import type { SoundscapeStage } from '@refract/audio-fx';

export type GammaEnding = 'redacted' | 'restored' | 'sealed-lighthouse';

export interface LineageRepairAnswers {
  branchTitle: string;
  relocationFate: string;
  gen17Entry: string;
}

export interface GammaState {
  version: 1;
  /** Number of times the user opened the redacted 7th House entry (3 triggers cinnabar backlash) */
  seventhInspectCount: number;
  tabooTriggered: boolean;
  /** Map survey spots examined (e.g. shrine, bridge, house7, stele) */
  surveyedSites: string[];
  /** Whether the user pushed the reservoir water level slider down to 03:17 low-tide anomaly */
  discoveredLowTide: boolean;
  /** Sealed dossier BX-1996-07 unlocked */
  dossierUnlocked: boolean;
  /** Read Shen Wei's hidden red-ink marginalia */
  readShenMarginalia: boolean;
  /** Played Shen Wei's late-night scanner voice tape */
  heardVoiceMemo: boolean;
  /** Repaired 7th house lineage selections */
  lineageRepair: LineageRepairAnswers;
  lineageVerified: boolean;
  ending: GammaEnding | null;
  reducedIntensity: boolean;
  audioMuted: boolean;
}

const STORAGE_KEY = 'refract.gamma.state.v1';

export function createInitialGammaState(): GammaState {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return {
    version: 1,
    seventhInspectCount: 0,
    tabooTriggered: false,
    surveyedSites: [],
    discoveredLowTide: false,
    dossierUnlocked: false,
    readShenMarginalia: false,
    heardVoiceMemo: false,
    lineageRepair: {
      branchTitle: '',
      relocationFate: '',
      gen17Entry: '',
    },
    lineageVerified: false,
    ending: null,
    reducedIntensity: Boolean(prefersReduced),
    audioMuted: true,
  };
}

export function loadGammaState(): GammaState {
  if (typeof window === 'undefined') return createInitialGammaState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGammaState();
    const parsed = JSON.parse(raw) as Partial<GammaState>;
    if (parsed.version !== 1) return createInitialGammaState();
    return {
      ...createInitialGammaState(),
      ...parsed,
      lineageRepair: {
        ...createInitialGammaState().lineageRepair,
        ...(parsed.lineageRepair ?? {}),
      },
    };
  } catch {
    return createInitialGammaState();
  }
}

export function saveGammaState(state: GammaState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function resetGammaState(): GammaState {
  const fresh = createInitialGammaState();
  saveGammaState(fresh);
  return fresh;
}

export function computeGammaStage(state: GammaState): SoundscapeStage {
  if (state.ending) return 3;
  let score = 0;
  if (state.surveyedSites.length >= 2) score += 1;
  if (state.discoveredLowTide) score += 1;
  if (state.dossierUnlocked) score += 1;
  if (state.tabooTriggered || state.lineageVerified) score += 1;
  if (score >= 4) return 3;
  if (score >= 2) return 2;
  if (score >= 1) return 1;
  return 0;
}
