/**
 * Real-time physics & easing primitives inspired by onetake's motion grammar:
 * - Damped harmonic springs (spring / swiftSpring / ring)
 * - Fast-snap expoOut (t80 ≈ 0.23) & smootherstep curves
 * - Deterministic camera/impact shake & heat-cooling interpolation
 */

export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sstep = (e0: number, e1: number, x: number): number => {
  const k = clamp((x - e0) / (e1 - e0), 0, 1);
  return k * k * (3 - 2 * k);
};

const EXPO = 1 - Math.pow(2, -10);

export const ease = {
  expoOut: (u: number): number =>
    u <= 0 ? 0 : u >= 1 ? 1 : (1 - Math.pow(2, -10 * u)) / EXPO,
  cubicOut: (u: number): number => 1 - Math.pow(1 - clamp(u), 3),
  quintInOut: (u: number): number =>
    u < 0.5 ? 16 * Math.pow(u, 5) : 1 - Math.pow(-2 * u + 2, 5) / 2,
  smoother: (u: number): number => {
    const k = clamp(u);
    return k * k * k * (k * (k * 6 - 15) + 10);
  },
};

/** Damped spring step response 0 -> 1 from rest (zeta < 1 overshoots, 1 is critical). */
export function spring(tau: number, zeta = 0.62, omega = 22): number {
  if (tau <= 0) return 0;
  if (zeta < 1) {
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    return (
      1 -
      Math.exp(-zeta * omega * tau) *
        (Math.cos(wd * tau) + ((zeta * omega) / wd) * Math.sin(wd * tau))
    );
  }
  if (zeta === 1) {
    return 1 - Math.exp(-omega * tau) * (1 + omega * tau);
  }
  const q = omega * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * omega + q;
  const r2 = -zeta * omega - q;
  return 1 - (r2 * Math.exp(r1 * tau) - r1 * Math.exp(r2 * tau)) / (r2 - r1);
}

/** SwiftUI-calibrated named springs: smooth (b=0), snappy (b=0.15), bouncy (b=0.3). */
export function swiftSpring(
  tau: number,
  kind: 'smooth' | 'snappy' | 'bouncy' = 'snappy',
  duration = 0.42,
): number {
  const bounce = kind === 'smooth' ? 0 : kind === 'snappy' ? 0.15 : 0.3;
  return spring(tau, 1 - bounce, (2 * Math.PI) / duration);
}

/** Decaying oscillation around 0 — tactile press / landing impact ring-out. */
export function ring(tau: number, decay = 9, omega = 26): number {
  return tau <= 0 ? 0 : Math.exp(-decay * tau) * Math.sin(omega * tau);
}

/** Deterministic damped micro-shake for anomaly impacts. */
export function computeShake(
  tau: number,
  { amp = 5, decay = 11, freq = 22 }: { amp?: number; decay?: number; freq?: number } = {},
): { x: number; y: number; rot: number } {
  if (tau <= 0 || tau > 0.7) return { x: 0, y: 0, rot: 0 };
  const env = amp * Math.exp(-decay * tau);
  const w = 2 * Math.PI * tau;
  return {
    x: env * Math.sin(w * freq),
    y: 0.65 * env * Math.sin(w * freq * 1.31),
    rot: 0.04 * env * Math.sin(w * freq * 0.77),
  };
}

export type RgbTuple = [number, number, number];

export function blendRgb(a: RgbTuple, b: RgbTuple, t: number): string {
  const k = clamp(t);
  const r = Math.round(lerp(a[0], b[0], k));
  const g = Math.round(lerp(a[1], b[1], k));
  const bl = Math.round(lerp(a[2], b[2], k));
  return `rgb(${r}, ${g}, ${bl})`;
}
