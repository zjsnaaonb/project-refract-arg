import React, { useEffect, useRef, useState } from 'react';
import { blendRgb, clamp, computeShake, ease, spring, sstep, type RgbTuple } from './physics.ts';

/**
 * Ticking integer counter (onetake ui-reel §10: counters tick whole numbers on easeOutExpo).
 */
export function useAnimatedNumber(target: number, durationMs = 580): number {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = fromRef.current;
    if (startVal === target) {
      setDisplay(target);
      return;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const u = clamp((now - startTime) / durationMs, 0, 1);
      const next = Math.round(startVal + (target - startVal) * ease.expoOut(u));
      setDisplay(next);
      if (u < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        fromRef.current = target;
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      fromRef.current = target;
    };
  }, [target, durationMs]);

  return display;
}

export interface SpringBox {
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
}

/**
 * Spring-driven sliding indicator (onetake `chase` carry grammar).
 * Tracks an active child element's offsetLeft/offsetWidth inside a relative container
 * with real damped spring physics instead of instant jumps.
 */
export function useSpringIndicator(
  containerRef: React.RefObject<HTMLElement | null>,
  activeKey: string,
  selector = '.is-active',
  opts?: { zeta?: number; omega?: number },
): SpringBox {
  const zeta = opts?.zeta ?? 0.72;
  const omega = opts?.omega ?? 26;
  const [box, setBox] = useState<SpringBox>({ x: 0, y: 0, w: 0, h: 0, visible: false });
  const currentRef = useRef<SpringBox>({ x: 0, y: 0, w: 0, h: 0, visible: false });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const measureAndGlide = (instant = false) => {
      const container = containerRef.current;
      if (!container) return;
      const activeEl = container.querySelector<HTMLElement>(selector);
      if (!activeEl) {
        setBox((prev) => ({ ...prev, visible: false }));
        return;
      }

      const target: SpringBox = {
        x: activeEl.offsetLeft,
        y: activeEl.offsetTop,
        w: activeEl.offsetWidth,
        h: activeEl.offsetHeight,
        visible: true,
      };

      if (instant || !currentRef.current.visible) {
        currentRef.current = target;
        setBox(target);
        return;
      }

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      const from = { ...currentRef.current };
      const t0 = performance.now();

      const tick = (now: number) => {
        const tau = (now - t0) / 1000;
        const k = spring(tau, zeta, omega);
        const next: SpringBox = {
          x: from.x + (target.x - from.x) * k,
          y: from.y + (target.y - from.y) * k,
          w: from.w + (target.w - from.w) * k,
          h: from.h + (target.h - from.h) * k,
          visible: true,
        };
        currentRef.current = next;
        setBox(next);

        if (tau < 0.72) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          currentRef.current = target;
          setBox(target);
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    measureAndGlide(false);

    const onResize = () => measureAndGlide(true);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef, activeKey, selector, zeta, omega]);

  return box;
}

export interface RectTarget {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type CornerPoints = [[number, number], [number, number], [number, number], [number, number]];

const CORNER_OMEGAS: [number, number, number, number] = [15, 19, 13, 21];
const CORNER_DELAYS: [number, number, number, number] = [0, 0.032, 0.056, 0.018];

/**
 * onetake `cornerChase` in live interactive React:
 * Four corner brackets chase the target rect with independent spring omegas (15/19/13/21)
 * and staggered delays (0–56 ms) so the corners trail and snap around the target organically.
 */
export function useCornerChase(target: RectTarget | null, pad = 6): CornerPoints | null {
  const [corners, setCorners] = useState<CornerPoints | null>(null);
  const currentRef = useRef<CornerPoints | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!target) {
      setCorners(null);
      currentRef.current = null;
      return;
    }

    const goal: CornerPoints = [
      [target.x - pad, target.y - pad],
      [target.x + target.w + pad, target.y - pad],
      [target.x - pad, target.y + target.h + pad],
      [target.x + target.w + pad, target.y + target.h + pad],
    ];

    if (!currentRef.current) {
      // Spawn slightly expanded outward so even the first lock-on snaps in cleanly
      const start: CornerPoints = [
        [goal[0][0] - 18, goal[0][1] - 18],
        [goal[1][0] + 18, goal[1][1] - 18],
        [goal[2][0] - 18, goal[2][1] + 18],
        [goal[3][0] + 18, goal[3][1] + 18],
      ];
      currentRef.current = start;
    }

    const from = currentRef.current.map((p) => [p[0], p[1]]) as CornerPoints;
    const t0 = performance.now();

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    const tick = (now: number) => {
      const tau = (now - t0) / 1000;
      const next = ([0, 1, 2, 3] as const).map((i) => {
        const k = spring(tau - CORNER_DELAYS[i], 0.62, CORNER_OMEGAS[i]);
        return [
          from[i][0] + (goal[i][0] - from[i][0]) * k,
          from[i][1] + (goal[i][1] - from[i][1]) * k,
        ] as [number, number];
      }) as CornerPoints;

      currentRef.current = next;
      setCorners(next);

      if (tau < 0.85) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = goal;
        setCorners(goal);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [target?.x, target?.y, target?.w, target?.h, pad]);

  return corners;
}

/**
 * Deterministic micro-shake transform string driven by onetake's damped shake formula.
 */
export function useMicroShake(triggerCount: number, enabled = true): string {
  const [transform, setTransform] = useState('none');
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (triggerCount <= 0 || !enabled) {
      setTransform('none');
      return;
    }

    const t0 = performance.now();
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    const tick = (now: number) => {
      const tau = (now - t0) / 1000;
      if (tau > 0.42) {
        setTransform('none');
        return;
      }
      const s = computeShake(tau, { amp: 4.5, decay: 12, freq: 24 });
      setTransform(`translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.rot.toFixed(3)}deg)`);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [triggerCount, enabled]);

  return transform;
}

const HOT_CRIMSON: RgbTuple = [220, 38, 38];
const HOT_BLUE: RgbTuple = [37, 99, 235];
const COOL_INK: RgbTuple = [38, 42, 48];
const COOL_CRIMSON_INK: RgbTuple = [127, 29, 29];

interface HeatTypeTextProps {
  text: string;
  tone?: 'crimson' | 'blue';
  cps?: number;
  coolSec?: number;
  disabled?: boolean;
}

/**
 * onetake `heatType`: newest glyphs rise on a spring and arrive hot-coloured,
 * cooling into calm editorial ink over `coolSec`.
 */
export const HeatTypeText: React.FC<HeatTypeTextProps> = ({
  text,
  tone = 'crimson',
  cps = 34,
  coolSec = 0.45,
  disabled = false,
}) => {
  const [elapsed, setElapsed] = useState(disabled ? 99 : 0);

  useEffect(() => {
    if (disabled) {
      setElapsed(99);
      return;
    }
    setElapsed(0);
    const t0 = performance.now();
    const totalDuration = text.length / cps + coolSec + 0.15;
    let raf = 0;

    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      setElapsed(t);
      if (t < totalDuration) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, cps, coolSec, disabled]);

  if (disabled) {
    return <span>{text}</span>;
  }

  const hotColor = tone === 'crimson' ? HOT_CRIMSON : HOT_BLUE;
  const finalColor = tone === 'crimson' ? COOL_CRIMSON_INK : COOL_INK;
  const visibleCount = clamp(Math.floor(elapsed * cps) + 1, 0, text.length);

  return (
    <span className="heat-type-line" aria-label={text}>
      {text.slice(0, visibleCount).split('').map((ch, idx) => {
        const age = elapsed - idx / cps;
        const coolK = sstep(0.2, 1, age / coolSec);
        const riseK = spring(age, 0.58, 28);
        const dy = (1 - riseK) * 5;
        const color = blendRgb(hotColor, finalColor, coolK);
        return (
          <span
            key={idx}
            style={{
              display: 'inline-block',
              transform: Math.abs(dy) > 0.08 ? `translateY(${dy.toFixed(2)}px)` : undefined,
              color,
              whiteSpace: ch === ' ' ? 'pre' : undefined,
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};
