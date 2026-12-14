import { RESONANCE_SLOT_LIST } from '@refract/canon';
import {
  buildCrossSiteHandoffUrl,
  extractIncomingResonanceToken,
  issueResonanceToken,
  verifyResonanceToken,
} from './token.ts';

function assert(cond: unknown, msg: string): void {
  if (!cond) throw new Error(`[PROTOCOL VERIFY FAILED] ${msg}`);
}

console.log('[PROTOCOL OK] Reference Resonance Tokens (Default Salt 0317):');
for (const slot of RESONANCE_SLOT_LIST) {
  const token = issueResonanceToken(slot.slotId, '0317');
  const verified = verifyResonanceToken(token);
  assert(verified.valid, `Failed to verify valid token ${token}`);
  assert(verified.slot?.slotId === slot.slotId, `Wrong slot decoded for ${token}`);

  const tampered = token.slice(0, -1) + (token.endsWith('X') ? 'Y' : 'X');
  assert(!verifyResonanceToken(tampered).valid, `Tampered token should fail: ${tampered}`);

  const link = buildCrossSiteHandoffUrl('http://localhost:5170/', token);
  const parsedUrl = new URL(link);
  const extracted = extractIncomingResonanceToken(parsedUrl);
  assert(extracted === token, `URL handoff extraction mismatch for ${token}`);

  console.log(`  ${slot.slotId} (${slot.branchId}): ${token}`);
}
