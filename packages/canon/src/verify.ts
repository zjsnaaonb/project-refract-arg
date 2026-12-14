import {
  BRANCHES,
  HUB_SALVAGE_BRANCH_IDS,
  UNIVERSE_SUB_BRANCHES,
  WORLD_ORIGIN,
} from './branches.ts';
import { CANON_ENTITIES } from './entities.ts';
import { HARD_ANCHORS, RESONANCE_SLOTS, RESONANCE_SLOT_LIST } from './anchors.ts';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`[CANON VERIFY FAILED] ${message}`);
  }
}

let totalHubSoloSync = 0;

for (const branchId of HUB_SALVAGE_BRANCH_IDS) {
  const branch = BRANCHES[branchId];
  assert(branch, `Missing core branch definition: ${branchId}`);
  assert(branch.salvage, `Hub salvage branch ${branchId} must define salvage rules`);
  assert(
    branch.salvage!.acceptedDomains.includes(branch.salvage!.domain),
    `Branch ${branchId} primary domain must be in acceptedDomains`,
  );
  assert(branch.salvage!.acceptedKeys.length > 0, `Branch ${branchId} must have salvage keys`);
  totalHubSoloSync += branch.salvage!.hubSyncReward;
}

assert(
  totalHubSoloSync === 100,
  `Hub standalone progression must reach 100% solo without locking on sub-sites (got ${totalHubSoloSync}%)`,
);

for (const slot of RESONANCE_SLOT_LIST) {
  assert(RESONANCE_SLOTS[slot.slotId], `Missing optional echo slot ${slot.slotId}`);
  assert(BRANCHES[slot.branchId], `Echo slot ${slot.slotId} references unknown branch ${slot.branchId}`);
}

for (const entity of CANON_ENTITIES) {
  assert(entity.variants.length >= 2, `Entity ${entity.name} must span multiple branches`);
  for (const variant of entity.variants) {
    assert(BRANCHES[variant.branchId], `Entity ${entity.name} references unknown branch ${variant.branchId}`);
  }
}

for (const anchor of HARD_ANCHORS) {
  assert(anchor.appearsIn.length >= 2, `Hard anchor ${anchor.id} should connect >= 2 branches`);
  for (const bid of anchor.appearsIn) {
    assert(BRANCHES[bid], `Anchor ${anchor.id} references unknown branch ${bid}`);
  }
}

console.log(`[CANON OK] ${WORLD_ORIGIN.projectName} (1 + N Standalone Architecture)`);
console.log(
  `  Hub Standalone Progress: ${totalHubSoloSync}% | Open Sub-Branches Registered: ${UNIVERSE_SUB_BRANCHES.length} | Optional Echoes: ${RESONANCE_SLOT_LIST.length}`,
);
console.log(`  Shared Entities: ${CANON_ENTITIES.length} | Worldview Anchors: ${HARD_ANCHORS.length}`);
