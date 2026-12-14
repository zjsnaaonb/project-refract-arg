export type CoreBranchId = 'hub' | 'alpha' | 'beta' | 'gamma' | 'delta';

/** Open branch identifier — supports unlimited N future independent sub-ARGs. */
export type BranchId = CoreBranchId | (string & {});

export type SubBranchId = Exclude<CoreBranchId, 'hub'>;

export type HorrorTier = 1 | 2 | 3;

export type ResonanceSlotId =
  | 'SLOT-ALPHA'
  | 'SLOT-BETA'
  | 'SLOT-GAMMA'
  | 'SLOT-DELTA'
  | 'SLOT-EPSILON'
  | 'SLOT-ZETA';

export type EndingId = 'convergence' | 'severed' | 'lighthouse';

export interface BranchSalvageRule {
  /** Primary drifting domain players discover in Hub forensics */
  domain: string;
  /** Additional accepted domain/IP aliases (case-insensitive) */
  acceptedDomains: string[];
  /** Anchor verification keywords/IDs accepted alongside the domain */
  acceptedKeys: string[];
  /** Solo progression percentage gained inside the Hub ARG (sums to 100% solo!) */
  hubSyncReward: number;
  /** Snapshot ID unlocked upon salvaging this dossier in Hub */
  unlocksSnapshotId: string;
}

export interface BranchDefinition {
  id: BranchId;
  code: string;
  title: string;
  subtitle: string;
  eraLabel: string;
  genreTags: string[];
  horrorTier: HorrorTier;
  horrorDescription: string;
  gameplaySummary: string;
  /** Standalone status of this independent web ARG */
  status: 'live' | 'in-development' | 'planned';
  /** Independent local dev URL (when each site runs as its own standalone web app) */
  devUrl: string;
  /** Production URL env override key */
  prodEnvKey: string;
  /** Shared worldview lore connections (background ties, never a hard lock!) */
  worldviewConnections: string[];
  /** Optional Hub solo investigation salvage rule (for Hub's own 0%->100% campaign) */
  salvage?: BranchSalvageRule;
  /** Optional bonus cross-world echo slot (purely optional Easter egg) */
  resonanceSlot?: ResonanceSlotId;
}

export interface EntityBranchVariant {
  branchId: BranchId;
  alias: string;
  role: string;
  lastKnownStatus: string;
  recordRef: string;
  note: string;
}

export interface CanonEntity {
  id: string;
  name: string;
  codename: string;
  sharedTraits: string[];
  summary: string;
  variants: EntityBranchVariant[];
}

export interface HardAnchor {
  id: string;
  label: string;
  value: string;
  category: 'time' | 'location' | 'phone' | 'frequency' | 'code' | 'person-id';
  appearsIn: BranchId[];
  notes: string;
}

export interface ResonanceSlotSpec {
  slotId: ResonanceSlotId;
  branchId: BranchId;
  shortCode: 'A1' | 'B2' | 'G3' | 'D4' | 'E5' | 'Z6';
  eventId: string;
  title: string;
  diegeticSource: string;
  /** Optional bonus lore unlocked when bringing an echo code from a standalone sub-ARG */
  bonusLore: string;
}
