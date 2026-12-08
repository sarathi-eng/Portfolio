/**
 * MOTION DIRECTION — "a launch film you scroll through"
 *
 * Concept: airy paper stage, one hero UI element per shot, cinematic camera (dolly pans,
 *   deep zooms into UI, zoom-through-blur transitions), 3D cards settling flat, a hand cursor
 *   that clicks with a press, type that types. Warm sky and brand-gradient moments between.
 * Playback: the opening plays by itself; after that native page scroll IS the timeline —
 *   scroll down plays forward, scroll up plays in reverse, eased through a soft spring, with a
 *   read-hold at every scene.
 * Archetype: Premium (soft, confident). Emotion: calm → curiosity → precision → relief → resolve.
 * Easing: entrances land with a slight overshoot (0.34, 1.56, 0.64, 1) over 30f; exits ease-in
 *   over 18f; camera uses a strong ease-in-out (0.7, 0, 0.2, 1) and adds motion blur by speed.
 *   An ambient sway keeps the camera alive on every hold.
 * Durations @60fps: quick 12f · standard 30f · slow 54f. Count-ups 60f. Offset 3f.
 */
import { bezier } from "./ease";

export const FPS = 60;

export const C = {
  paper: "#F6F4F0",
  card: "#FFFFFF",
  well: "#F3F0EB",
  line: "#E8E3DC",
  lineHi: "#D8D1C7",
  ink: "#161412",
  dim: "#6E6862",
  faint: "#ABA49B",
  accent: "#F2561D",
  accent2: "#DE2F1E",
  ok: "#17955A",
  err: "#E2363D",
  link: "#2F4BD8",
  dark: "#1A1817",
};

export const GRAD = {
  brand: "linear-gradient(140deg, #FF7A2A 0%, #F2561D 45%, #DE2F1E 100%)",
};

export const SHADOW = {
  card: "0 1px 0 rgba(22,20,18,0.04), 0 30px 70px -18px rgba(60,35,15,0.22), 0 10px 24px -12px rgba(60,35,15,0.12)",
  soft: "0 1px 0 rgba(22,20,18,0.04), 0 14px 34px -14px rgba(60,35,15,0.25)",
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
  cine: bezier(0.7, 0, 0.2, 1),
  hand: bezier(0.45, 0, 0.25, 1.08),
};

export const D = { quick: 12, standard: 30, slow: 54, exit: 18, count: 60, offset: 3, press: 8 };
