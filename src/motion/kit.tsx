import type { CSSProperties, ReactNode } from "react";
import { C, D, EASE, FONT, GRAD, SHADOW } from "./theme";
const GRAD_BRAND = GRAD.brand;
import { lerp, type Ease } from "./ease";
import { arc, enter, fmt, interp, press } from "./motion";

/** f = story frame (plays at authored speed). t = wall-clock seconds (ambient only). */
export type SceneProps = { f: number; t: number; dur: number; W: number; H: number; portrait: boolean };

const TAU = Math.PI * 2;

/* ---------------- camera ---------------- */

export type CamKey = { at: number; s?: number; x?: number; y?: number; rx?: number; ry?: number; b?: number; o?: number; ease?: Ease };
type Cam = { s: number; x: number; y: number; rx: number; ry: number; b: number; o: number };
const CAM0: Cam = { s: 1, x: 0, y: 0, rx: 0, ry: 0, b: 0, o: 1 };
const PROPS = ["s", "x", "y", "rx", "ry", "b", "o"] as const;

/** Camera framing that puts canvas point (px,py) — relative to centre — in the middle at scale s. */
export const focus = (px: number, py: number, s: number) => ({ s, x: -px * s, y: -py * s });

export function camAt(f: number, keys: CamKey[]): Cam {
  let prev: Cam & { at: number } = { ...CAM0, ...keys[0] } as Cam & { at: number };
  if (f <= keys[0].at) return prev;
  for (let i = 1; i < keys.length; i++) {
    const next = { ...prev, ...keys[i] } as Cam & { at: number; ease?: Ease };
    if (f < next.at) {
      const k = (keys[i].ease ?? EASE.cine)((f - prev.at) / (next.at - prev.at));
      const r = { ...prev };
      for (const p of PROPS) r[p] = lerp(prev[p], next[p], k);
      return r;
    }
    prev = next;
  }
  return prev;
}

/**
 * One camera per scene. Keyframed eased moves (never linear), and an ambient sway on top so it is never static — not even on a hold.
 */
export function Camera({ f, t, keys, children, sway = 1 }: { f: number; t: number; keys: CamKey[]; children: ReactNode; sway?: number }) {
  const a = camAt(f, keys);
  const blur = a.b; // explicit only (zoom-through transitions) — no speed blur: it smears text and costs frames
  const sx = sway * 14 * Math.sin((t * TAU) / 13), sy = sway * 9 * Math.sin((t * TAU) / 10 + 1.3);
  const ss = 1 + sway * 0.008 * Math.sin((t * TAU) / 9);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a.o, filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined, transform: `translate3d(${a.x + sx}px,${a.y + sy}px,0) scale(${a.s * ss}) perspective(1800px) rotateX(${a.rx}deg) rotateY(${a.ry}deg)`, transformOrigin: "50% 50%" }}>
      {children}
    </div>
  );
}

/* ---------------- backdrops ---------------- */

export function Backdrop({ kind, f, dur, t, glow = "#FFC3A6", inAt = 0, outAt, fade = 24 }: { kind: "paper" | "sky" | "brand"; f: number; dur: number; t: number; glow?: string; inAt?: number; outAt?: number; fade?: number }) {
  const end = outAt ?? dur;
  const o = enter(f, inAt, fade, EASE.inOut) * (1 - interp(f, end - fade, end, 0, 1, EASE.inOut));
  const drift = (k: number, a: number) => a * Math.sin((t * TAU) / k);
  const base: CSSProperties = { position: "absolute", inset: "-40%", opacity: o };
  if (kind === "paper") {
    const br = 1 + 0.06 * Math.sin((t * TAU) / 7);
    return (
      <div style={base}>
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 1300, height: 1300, marginLeft: -650, marginTop: -650, borderRadius: "50%", background: `radial-gradient(circle, ${glow} 0%, transparent 62%)`, opacity: 0.75, transform: `translate3d(${drift(17, 40)}px,${drift(13, 30)}px,0) scale(${br})` }} />
      </div>
    );
  }
  if (kind === "sky") {
    const blobs = [
      { x: -520, y: -300, r: 520, c: "rgba(255,238,220,0.85)", k: 19 },
      { x: 480, y: -220, r: 600, c: "rgba(255,190,160,0.7)", k: 23 },
      { x: -200, y: 260, r: 700, c: "rgba(214,160,92,0.55)", k: 29 },
      { x: 620, y: 330, r: 560, c: "rgba(171,128,64,0.5)", k: 17 },
    ];
    return (
      <div style={{ ...base, background: "linear-gradient(180deg, #F08A4B 0%, #F2A774 30%, #F5CDA5 52%, #D9B07A 70%, #A9884F 100%)" }}>
        {blobs.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: b.r * 2, height: b.r * 2, marginLeft: b.x - b.r, marginTop: b.y - b.r, borderRadius: "50%", background: `radial-gradient(circle, ${b.c} 0%, transparent 65%)`, transform: `translate3d(${drift(b.k, 60)}px,${drift(b.k * 0.8, 24)}px,0)` }} />
        ))}
      </div>
    );
  }
  return (
    <div style={{ ...base, background: "linear-gradient(180deg, #FF7A2A 0%, #F2561D 40%, #D3311C 68%, #3A1208 100%)" }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 1400, marginLeft: -700, marginTop: -760, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,170,0.45) 0%, transparent 60%)", transform: `translate3d(${drift(15, 50)}px,${drift(11, 30)}px,0)` }} />
    </div>
  );
}

/* ---------------- layout helpers ---------------- */

export function Center({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</div>;
}

/** Absolutely place a child at (x,y) relative to the canvas centre. */
export function At({ x = 0, y = 0, children, style }: { x?: number; y?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transform: `translate3d(${x}px,${y}px,0)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: "max-content", transform: "translate(-50%,-50%)", ...style }}>{children}</div>
    </div>
  );
}

export const card = (r = 28): CSSProperties => ({ background: C.card, borderRadius: r, boxShadow: SHADOW.card, border: `1px solid ${C.line}` });

export function Pill({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 12, background: C.card, borderRadius: 999, padding: "14px 26px", boxShadow: SHADOW.soft, border: `1px solid ${C.line}`, fontFamily: FONT.display, fontSize: 24, color: C.ink, whiteSpace: "nowrap", ...style }}>
      {children}
    </span>
  );
}

export function Chip({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", fontFamily: FONT.mono, fontSize: 18, color: C.ink, background: C.card, border: `1px solid ${C.line}`, borderRadius: 999, padding: "8px 16px", whiteSpace: "nowrap", ...style }}>
      {children}
    </span>
  );
}

/** Count-up: ~1 s ease-out, never jumps in one frame. */
export function Counter({ f, at, value, decimals = 0, suffix = "", len = D.count, suffixColor = C.accent }: { f: number; at: number; value: number; decimals?: number; suffix?: string; len?: number; suffixColor?: string }) {
  const v = interp(f, at, at + len, 0, value, EASE.out);
  return (
    <span style={{ fontVariantNumeric: "tabular-nums" }}>
      {fmt(v, decimals)}
      <span style={{ color: suffixColor }}>{suffix}</span>
    </span>
  );
}

export const title = (size: number, weight = 560): CSSProperties => ({ fontFamily: FONT.display, fontWeight: weight, fontSize: size, lineHeight: 1.0, letterSpacing: "-0.04em", color: C.ink, margin: 0 });
export const body = (size: number): CSSProperties => ({ fontFamily: FONT.display, fontWeight: 420, fontSize: size, lineHeight: 1.38, letterSpacing: "-0.01em", color: C.dim, margin: 0 });
export const mono = (size: number, color: string = C.dim): CSSProperties => ({ fontFamily: FONT.mono, fontSize: size, color, letterSpacing: "0.02em" });

export function Caret({ t, color = C.accent, h = 44 }: { t: number; color?: string; h?: number }) {
  return <span style={{ display: "inline-block", width: 3, height: h, marginLeft: 4, verticalAlign: "middle", background: color, opacity: Math.sin(t * 7) > -0.2 ? 1 : 0, borderRadius: 2 }} />;
}

/* ---------------- scripted cursor ---------------- */

export type Waypoint = { at: number; x: number; y: number; bend?: number };

export function cursorAt(f: number, wps: Waypoint[]) {
  if (f <= wps[0].at) return { x: wps[0].x, y: wps[0].y };
  for (let i = 0; i < wps.length - 1; i++) {
    const a = wps[i], b = wps[i + 1];
    if (f < b.at) return arc(EASE.hand((f - a.at) / (b.at - a.at)), a.x, a.y, b.x, b.y, b.bend ?? (i % 2 ? -0.15 : 0.15));
  }
  const l = wps[wps.length - 1];
  return { x: l.x, y: l.y };
}

/** Pointing-hand cursor: travels in arcs, settles with a tiny overshoot, presses on every click. */
export function Cursor({ f, wps, clicks, opacity = 1, size = 54, at }: { f: number; wps?: Waypoint[]; clicks: number[]; opacity?: number; size?: number; at?: { x: number; y: number } }) {
  const p = at ?? cursorAt(f, wps ?? [{ at: 0, x: 0, y: 0 }]);
  const s = clicks.reduce((acc, c) => acc * (1 - 2.5 * (1 - press(f, c))), 1);
  return (
    <div style={{ position: "absolute", left: p.x, top: p.y, opacity, pointerEvents: "none", zIndex: 6 }}>
      {clicks.map((c) => {
        const e = (f - c) / 22;
        if (e < 0 || e > 1) return null;
        const k = EASE.out(e);
        return <span key={c} style={{ position: "absolute", left: -34, top: -34, width: 68, height: 68, borderRadius: 99, border: `2.5px solid ${C.accent}`, transform: `scale(${0.2 + k * 0.9})`, opacity: 1 - k }} />;
      })}
      <svg width={size} height={size * 1.12} viewBox="0 0 32 36" style={{ position: "absolute", left: -(size * 13) / 32, top: -size * 0.04, transform: `scale(${s})`, transformOrigin: "40% 4%", filter: "drop-shadow(0 8px 10px rgba(40,25,10,0.28))", overflow: "visible" }}>
        <g stroke={C.ink} strokeWidth="3.2" fill={C.ink} strokeLinejoin="round">
          <Hand />
        </g>
        <g fill="#fff"><Hand /></g>
        <g stroke={C.ink} strokeWidth="1.3" strokeLinecap="round">
          <line x1="15.6" y1="17.5" x2="15.6" y2="21.5" />
          <line x1="20.6" y1="18" x2="20.6" y2="22" />
          <line x1="25.4" y1="19" x2="25.4" y2="22.5" />
        </g>
      </svg>
    </div>
  );
}
function Hand() {
  return (
    <>
      <rect x="10" y="1.5" width="6" height="21" rx="3" />
      <rect x="15.4" y="11" width="5.6" height="12" rx="2.8" />
      <rect x="20.4" y="12.6" width="5.4" height="11" rx="2.7" />
      <rect x="25.2" y="14.6" width="5" height="9.6" rx="2.5" />
      <path d="M8.5 19 L30.2 19 L30.2 25 C30.2 31 26.5 34.5 21 34.5 L16 34.5 C12 34.5 9.6 32.4 8.4 29.4 Z" />
      <rect x="2.4" y="16.6" width="6" height="12.5" rx="3" transform="rotate(-38 5.4 22.8)" />
    </>
  );
}

/* ---------------- search bar + key cap (intro / summary) ---------------- */

export function SearchBar({ w, h = 120, text, placeholder, caret, t, icon = 72, style }: { w: number; h?: number; text: string; placeholder: string; caret: boolean; t: number; icon?: number; style?: CSSProperties }) {
  const fs = Math.round(h * 0.36);
  return (
    <div style={{ width: w, height: h, borderRadius: h / 2, background: C.card, boxShadow: SHADOW.card, border: `1px solid ${C.line}`, display: "flex", alignItems: "center", gap: 24, padding: `0 ${h * 0.24}px`, ...style }}>
      <span style={{ width: icon, height: icon, borderRadius: icon * 0.28, background: GRAD_BRAND, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", ...title(icon * 0.7, 600), color: "#fff" }}>S</span>
      <span style={{ fontFamily: FONT.display, fontSize: fs, letterSpacing: "-0.015em", color: text ? C.ink : C.faint, whiteSpace: "nowrap" }}>
        {text || placeholder}
        {caret && <Caret t={t} h={fs} />}
      </span>
    </div>
  );
}

export function KeyCap({ f, at, label = "enter", style }: { f: number; at: number; label?: string; style?: CSSProperties }) {
  const p = press(f, at);
  const down = 1 - (p - 0.96) / 0.04;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, ...mono(20, C.ink), background: C.card, border: `1px solid ${C.lineHi}`, borderRadius: 14, padding: "10px 18px", boxShadow: `0 ${6 - 4 * down}px 0 ${C.line}`, transform: `translate3d(0,${4 * down}px,0) scale(${p})`, ...style }}>
      {label} <span style={{ color: C.accent }}>↵</span>
    </span>
  );
}
