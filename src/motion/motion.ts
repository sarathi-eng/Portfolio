import type { CSSProperties } from "react";
import { clamp, lerp, type Ease } from "./ease";
import { D, EASE } from "./theme";

/** Map frame f from [a,b] to [from,to] with easing. Clamped. */
export function interp(f: number, a: number, b: number, from = 0, to = 1, ease: Ease = EASE.signature) {
  if (b === a) return f >= b ? to : from;
  return lerp(from, to, ease(clamp((f - a) / (b - a))));
}

/** Entrance progress 0→1 starting at `start`. */
export const enter = (f: number, start: number, len: number = D.standard, ease: Ease = EASE.signature) =>
  interp(f, start, start + len, 0, 1, ease);

/** Exit progress 0→1 ending at `end` (ease-in, faster than entrance). */
export const exit = (f: number, end: number, len: number = D.exit) => interp(f, end - len, end, 0, 1, EASE.in);

export type RiseOpts = {
  /** frame the element starts entering */
  at: number;
  /** frame the element finishes exiting (scene duration minus offset) */
  out?: number;
  dist?: number;
  len?: number;
  outLen?: number;
  ease?: Ease;
  x?: boolean;
};

/** Standard entrance: rise + fade in, then lift + fade out. Pure function of f. */
export function rise(f: number, o: RiseOpts): CSSProperties {
  const dist = o.dist ?? 48;
  const a = enter(f, o.at, o.len ?? D.standard, o.ease ?? EASE.land);
  const b = o.out === undefined ? 0 : exit(f, o.out, o.outLen ?? D.exit);
  const d = (1 - a) * dist - b * dist * 0.75;
  return {
    opacity: clamp(Math.min(Math.max(a, 0) * 1.4, 1) * (1 - b)),
    transform: o.x ? `translate3d(${d}px,0,0)` : `translate3d(0,${d}px,0)`,
    willChange: "transform, opacity",
  };
}

/** Click press: 1 → 0.96 → 1 over D.press frames, starting at `at`. */
export function press(f: number, at: number) {
  const t = (f - at) / D.press;
  if (t <= 0 || t >= 1) return 1;
  return 1 - 0.04 * Math.sin(Math.PI * t);
}

/** Deterministic PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function fmt(v: number, decimals: number) {
  return v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Point on a quadratic bezier — used for arced travel (never straight lines). */
export function arc(t: number, x0: number, y0: number, x1: number, y1: number, bend = 0.15) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / len) * len * bend, cy = my + (dx / len) * len * bend;
  const u = 1 - t;
  return { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 };
}
