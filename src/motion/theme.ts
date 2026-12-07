/**
 * MOTION DIRECTION — "scroll is the playhead"
 *
 * Archetype: Corporate / Professional ("precise engineering"). Functional motion,
 *   predictable patterns, uniform stagger. One archetype for the whole film.
 * Emotion per scene: Title confidence · Summary clarity · Proof credibility ·
 *   Vidilearn precision · Benchmarks rigor · Repo engine control → relief ·
 *   Silas calm · Skills breadth · Background trust · Contact resolve.
 * Primary property: position (rise) and scale; opacity only ever rides along.
 * Easing: entrances land with a slight overshoot (0.34, 1.56, 0.64, 1) over 30f;
 *   exits ease-in over 18f (60% of the entrance). Camera: ease-in-out only, and it never
 *   stops: an ambient sway driven by wall-clock time sits on top of the scroll-driven move.
 * Cursor: arcs between targets (quadratic bezier), hand easing with tiny overshoot,
 *   every click presses 1 → 0.96 → 1 over 8f.
 * Durations @60fps: quick 12f · standard 30f · slow 54f. Count-ups 60f.
 * Entrance pattern: rise 48px + fade, 3f offset per element (group stagger ≤ 30f).
 *
 * Every visual is a pure function of the frame number. The frame comes from the
 * scroll position: scroll down = play forward, scroll up = play in reverse.
 */
import { bezier } from "./ease";

export const FPS = 60;

export const C = {
  bg: "#0B0C0E",
  panel: "#121417",
  line: "#25282D",
  lineHi: "#3A3E45",
  ink: "#ECE9E2",
  dim: "#8C8B87",
  faint: "#55565A",
  accent: "#FF5B23",
  ok: "#5FD39A",
  err: "#FF4D5E",
};

export const FONT = {
  display: '"Inter Tight Variable", "Inter Tight", system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
};

export const EASE = {
  signature: bezier(0.2, 0, 0, 1),
  land: bezier(0.34, 1.56, 0.64, 1),
  out: bezier(0.16, 1, 0.3, 1),
  in: bezier(0.55, 0, 1, 0.45),
  inOut: bezier(0.65, 0, 0.35, 1),
  /** hand travel: eases in and out, settles with a tiny overshoot */
  hand: bezier(0.45, 0, 0.25, 1.08),
};

export const D = {
  quick: 12,
  standard: 30,
  slow: 54,
  exit: 18, // 60% of standard
  count: 60,
  offset: 3,
  press: 8,
};
