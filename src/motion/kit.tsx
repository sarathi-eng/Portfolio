import type { CSSProperties, ReactNode } from "react";
import { C, D, EASE, FONT } from "./theme";
import { enter, exit, fmt, interp, rise } from "./motion";

export type SceneProps = { f: number; dur: number; W: number; H: number; portrait: boolean };

/** One camera per scene: always a slow micro-push (nothing ever fully stops) + optional eased pan. */
export function Camera({
  f, dur, children, push = 0.035, panX = 0, panY = 0,
}: { f: number; dur: number; children: ReactNode; push?: number; panX?: number; panY?: number }) {
  const s = interp(f, 0, dur, 1, 1 + push, EASE.inOut);
  const x = interp(f, 0, dur, 0, panX, EASE.inOut);
  const y = interp(f, 0, dur, 0, panY, EASE.inOut);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate3d(${x}px,${y}px,0) scale(${s})`, transformOrigin: "50% 50%" }}>
      {children}
    </div>
  );
}

/** Full-canvas layer, children centred. Everything is positioned from the canvas centre. */
export function Center({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
      {children}
    </div>
  );
}

/** Section kicker: index + title, with a hairline that draws on. */
export function Kicker({ f, dur, index, children, at = 0 }: { f: number; dur: number; index: string; children: ReactNode; at?: number }) {
  const line = enter(f, at + 4, D.slow) * (1 - exit(f, dur - 6, 24));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.08em", textTransform: "uppercase", color: C.dim, ...rise(f, { at, out: dur - 4, dist: 24 }) }}>
      <span style={{ color: C.accent }}>{index}</span>
      <span style={{ width: 80 * line, height: 2, background: C.lineHi, display: "inline-block" }} />
      <span>{children}</span>
    </div>
  );
}

/** Count-up: ~1 s ease-out, never jumps in one frame. */
export function Counter({ f, at, value, decimals = 0, suffix = "", len = D.count }: { f: number; at: number; value: number; decimals?: number; suffix?: string; len?: number }) {
  const v = interp(f, at, at + len, 0, value, EASE.out);
  return (
    <span style={{ fontVariantNumeric: "tabular-nums" }}>
      {fmt(v, decimals)}
      <span style={{ color: C.accent }}>{suffix}</span>
    </span>
  );
}

export function Chip({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", fontFamily: FONT.mono, fontSize: 20, color: C.ink, border: `1.5px solid ${C.lineHi}`, borderRadius: 6, padding: "8px 14px", whiteSpace: "nowrap", ...style }}>
      {children}
    </span>
  );
}

export const title = (size: number): CSSProperties => ({
  fontFamily: FONT.display,
  fontWeight: 650,
  fontSize: size,
  lineHeight: 0.98,
  letterSpacing: "-0.035em",
  color: C.ink,
  margin: 0,
});

export const body = (size: number): CSSProperties => ({
  fontFamily: FONT.display,
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.35,
  letterSpacing: "-0.01em",
  color: C.dim,
  margin: 0,
});
