import {
  RESONANCE_SLOTS,
  RESONANCE_SLOT_LIST,
  type ResonanceSlotId,
  type ResonanceSlotSpec,
} from '@refract/canon';

/**
 * Shared protocol pepper for stateless offline token verification across
 * completely independent static frontend deployments.
 * Format: RF-<SHORT_CODE>-<4-CHAR-SALT>-<4-CHAR-SIG>
 * Example: RF-A1-0317-8K4P
 */
const PROTOCOL_PEPPER = 'REFRACT::BAIXI::0317::4040317::GREY-TIDE';
const ALPHABET = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function mixHash(input: string, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
    h = ((h << 13) | (h >>> 19)) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

function encodeSignature(slot: ResonanceSlotSpec, salt: string): string {
  const payload = `${PROTOCOL_PEPPER}|${slot.slotId}|${slot.branchId}|${slot.eventId}|${salt}`;
  const h1 = mixHash(payload, 0x811c9dc5);
  const h2 = mixHash(payload.split('').reverse().join(''), 0x9e3779b1 ^ h1);
  const base = ALPHABET.length;
  const c0 = ALPHABET[h1 % base]!;
  const c1 = ALPHABET[Math.floor(h1 / base) % base]!;
  const c2 = ALPHABET[h2 % base]!;
  const c3 = ALPHABET[Math.floor(h2 / base) % base]!;
  return `${c0}${c1}${c2}${c3}`;
}

export function normalizeSalt(rawSalt: string): string {
  const cleaned = rawSalt.toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (cleaned.length < 4) {
    return (cleaned + '0317').slice(0, 4);
  }
  return cleaned.slice(0, 4);
}

/**
 * Issue a deterministic, offline-verifiable Resonance Token from any Sub-ARG.
 * Players can either copy-paste this short code into the Hub ARG, or click
 * a cross-site handoff link carrying it.
 */
export function issueResonanceToken(slotId: ResonanceSlotId, rawSalt = '0317'): string {
  const slot = RESONANCE_SLOTS[slotId];
  const salt = normalizeSalt(rawSalt);
  const sig = encodeSignature(slot, salt);
  return `RF-${slot.shortCode}-${salt}-${sig}`;
}

export interface TokenVerificationResult {
  valid: boolean;
  slot?: ResonanceSlotSpec;
  token?: string;
  salt?: string;
  reason?: string;
}

export function verifyResonanceToken(rawInput: string): TokenVerificationResult {
  const normalized = rawInput.trim().toUpperCase().replace(/\s+/g, '');
  const match = /^RF-([A-Z0-9]{2})-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(normalized);
  if (!match) {
    return {
      valid: false,
      reason: '格式无效。共振凭证格式应为 RF-XX-XXXX-XXXX（例如从各平行分支提取的校验串）。',
    };
  }

  const [, shortCode, salt, providedSig] = match;
  const slot = RESONANCE_SLOT_LIST.find((item) => item.shortCode === shortCode);
  if (!slot) {
    return {
      valid: false,
      reason: `未知分支段代码「${shortCode}」。`,
    };
  }

  const expectedSig = encodeSignature(slot, salt!);
  if (providedSig !== expectedSig) {
    return {
      valid: false,
      reason: '校验签名不匹配：该数据包可能已损坏或并非由对应平行分支签发。',
    };
  }

  return {
    valid: true,
    slot,
    token: normalized,
    salt,
  };
}

/**
 * Build a cross-site handoff URL that carries a verified resonance token
 * in the URL hash fragment so it works cleanly across totally separate domains
 * without leaking secrets to server access logs.
 */
export function buildCrossSiteHandoffUrl(baseUrl: string, token: string): string {
  const url = new URL(baseUrl);
  const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
  hashParams.set('drift', token);
  url.hash = hashParams.toString();
  return url.toString();
}

export function extractIncomingResonanceToken(locationLike: {
  search: string;
  hash: string;
}): string | null {
  const hashRaw = locationLike.hash.replace(/^#/, '');
  const hashParams = new URLSearchParams(hashRaw);
  const fromHash = hashParams.get('drift') ?? hashParams.get('sync');
  if (fromHash) return fromHash;

  const searchParams = new URLSearchParams(locationLike.search);
  return searchParams.get('drift') ?? searchParams.get('sync');
}
