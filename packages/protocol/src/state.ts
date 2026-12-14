import {
  BRANCHES,
  type EndingId,
  type ResonanceSlotId,
  type SubBranchId,
} from '@refract/canon';

export type WorldStage = 0 | 1 | 2 | 3;

export interface AuditEntry {
  id: string;
  timestamp: string;
  source: string;
  message: string;
  level: 'info' | 'anomaly' | 'warning' | 'system';
}

export interface WorldState {
  version: 1;
  /** Sub-branches salvaged via Hub forensic routing */
  salvagedBranches: SubBranchId[];
  /** Cross-site resonance slots verified via tokens from independent Sub-ARGs */
  verifiedResonanceSlots: ResonanceSlotId[];
  /** Extra hidden snapshots uncovered via search or salvage */
  discoveredSnapshots: string[];
  /** Evidence photo IDs inspected in the Forensic Image Viewer */
  inspectedEvidence: string[];
  /** Anomaly hotspots tagged by the player on photos/documents */
  foundAnomalies: string[];
  /** Player's personal notebook notes */
  investigatorNotes: string;
  /** Accessibility / horror comfort toggle */
  reducedIntensity: boolean;
  /** Ambient audio muted toggle */
  audioMuted: boolean;
  /** Unlocked ending, if reached */
  unlockedEnding: EndingId | null;
  /** Chronological forensic audit trail */
  auditTrail: AuditEntry[];
  /** Last updated ISO timestamp */
  updatedAt: string;
}

export function createInitialWorldState(): WorldState {
  return {
    version: 1,
    salvagedBranches: [],
    verifiedResonanceSlots: [],
    discoveredSnapshots: ['SNAP-001', 'SNAP-002', 'SNAP-003', 'SNAP-004', 'SNAP-005'],
    inspectedEvidence: [],
    foundAnomalies: [],
    investigatorNotes: '',
    reducedIntensity: false,
    audioMuted: true,
    unlockedEnding: null,
    auditTrail: [
      {
        id: 'init-0',
        timestamp: '2026-11-14 03:17:04',
        source: 'KEEPER/L.CHEN',
        message: '自动归档守护进程暂停：等待人工介入校验白汐异常路由段。',
        level: 'system',
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export function computeSyncPercent(state: WorldState): number {
  let total = 0;
  for (const branchId of state.salvagedBranches) {
    total += BRANCHES[branchId]?.salvage?.hubSyncReward ?? 0;
  }
  return Math.min(100, total);
}

export function computeWorldStage(syncPercent: number): WorldStage {
  if (syncPercent >= 75) return 3;
  if (syncPercent >= 50) return 2;
  if (syncPercent >= 25) return 1;
  return 0;
}

export function getStageMeta(stage: WorldStage): {
  code: string;
  label: string;
  description: string;
} {
  switch (stage) {
    case 0:
      return {
        code: 'STAGE-0',
        label: '冷静归档期',
        description: '本地只读归档模式。协议漂移处于低噪背景态。',
      };
    case 1:
      return {
        code: 'STAGE-1',
        label: '渗漏征兆期',
        description: '检测到未授权的夜间快照修订记录，部分字段出现轻微偏移。',
      };
    case 2:
      return {
        code: 'STAGE-2',
        label: '协议失稳期',
        description: '多个平行网段正在向本机回传残缺数据包，边界隔离减弱。',
      };
    case 3:
      return {
        code: 'STAGE-3',
        label: '零点临近 / 路由暴露',
        description: '警告：主现实与白汐折光网段即将对齐，所有观测记录已被反向索引。',
      };
  }
}

export function appendAudit(
  state: WorldState,
  entry: Omit<AuditEntry, 'id' | 'timestamp'>,
): WorldState {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const nextEntry: AuditEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: `${hh}:${mm}:${ss}`,
  };
  return {
    ...state,
    auditTrail: [nextEntry, ...state.auditTrail].slice(0, 60),
    updatedAt: now.toISOString(),
  };
}
