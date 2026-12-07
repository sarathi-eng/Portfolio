import type { CSSProperties, ReactNode } from "react";
import { C, D, EASE, FONT } from "./theme";
import { arc, enter, exit, fmt, interp, press, rise } from "./motion";

/** f = scroll-driven frame (story). t = wall-clock seconds (ambient life only: the film never freezes). */
export type SceneProps = { f: number; t: number; dur: number; W: number; H: number; portrait: boolean };

const TAU = Math.PI * 2;

/**
 * One camera per scene. Scroll drives a slow ease-in-out push/pan; on top, an ambient sway
 * (sine = soft start, soft stop) driven by wall-clock time, so the camera is never static.
 */
export function Camera({
  f, t, dur, children, push = 0.035, panX = 0, panY = 0, zoom = 1, origin = "50% 50%",
}: { f: number; t: number; dur: number; children: ReactNode; push?: number; panX?: number; panY?: number; zoom?: number; origin?: string }) {
  const s = interp(f, 0, dur, 1, 1 + push, EASE.inOut) * zoom * (1 + 0.008 * Math.sin((t * TAU) / 9));
  const x = interp(f, 0, dur, 0, panX, EASE.inOut) + 16 * Math.sin((t * TAU) / 13);
  const y = interp(f, 0, dur, 0, panY, EASE.inOut) + 10 * Math.sin((t * TAU) / 10 + 1.3);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate3d(${x}px,${y}px,0) scale(${s})`, transformOrigin: origin }}>
      {children}
    </div>
  );
}

export type Waypoint = { at: number; x: number; y: number; bend?: number };

/** Cursor position at frame f: arcs between waypoints with hand easing. Holds at the ends. */
export function cursorAt(f: number, wps: Waypoint[]) {
  if (f <= wps[0].at) return { x: wps[0].x, y: wps[0].y };
  for (let i = 0; i < wps.length - 1; i++) {
    const a = wps[i], b = wps[i + 1];
    if (f < b.at) {
      const k = EASE.hand((f - a.at) / (b.at - a.at));
      return arc(k, a.x, a.y, b.x, b.y, b.bend ?? (i % 2 ? -0.15 : 0.15));
    }
  }
  const l = wps[wps.length - 1];
  return { x: l.x, y: l.y };
}

/** Scripted cursor: arrow + click ripple; tiny press on every click. Position in the parent's coordinates. */
export function Cursor({ f, wps, clicks, opacity = 1, size = 34 }: { f: number; wps: Waypoint[]; clicks: number[]; opacity?: number; size?: number }) {
  const p = cursorAt(f, wps);
  const s = clicks.reduce((acc, at) => acc * press(f, at), 1);
  return (
    <div style={{ position: "absolute", left: p.x, top: p.y, opacity, pointerEvents: "none", zIndex: 4 }}>
      {clicks.map((at) => {
        const e = (f - at) / 18;
        if (e < 0 || e > 1) return null;
        const k = EASE.out(e);
        return <span key={at} style={{ position: "absolute", left: 0, top: 0, width: 56, height: 56, marginLeft: -28, marginTop: -28, borderRadius: 99, border: `2px solid ${C.accent}`, transform: `scale(${0.2 + k * 0.8})`, opacity: 1 - k }} />;
      })}
      <svg width={size} height={size * 1.2} viewBox="0 0 24 29" style={{ position: "absolute", left: -2, top: -2, transform: `scale(${s})`, transformOrigin: "2px 2px", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.45))" }}>
        <path d="M2 2 L2 23.5 L7.6 18.4 L11.4 26.8 L15.2 25.1 L11.5 16.9 L19 16.9 Z" fill={C.ink} stroke={C.bg} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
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
