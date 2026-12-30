import { STOPS } from "./timeline";

/**
 * Scroll input. The page itself has no scroll height: wheel, touch and keys move `y` directly, so a
 * hard flick can never pile up browser momentum and throw the film to the end.
 *
 * `y` is counted in screens. One frame of story is 1/75 of a screen, plus a short rest at every stop.
 */
const PER = 1 / 75;
/** a flick's glide: decay in seconds, drag that ends it cleanly, and its top speed (screens per second) */
const GLIDE = 0.65, DRAG = 0.45, FLICK = 3;
/** how far, in frames, the scroll position may run ahead of the picture */
const LEASH = 100;

export type Drive = {
  y: number; max: number;
  /** finger on the glass: distance moved up in px, and its speed in px/s */
  finger: { on: boolean; up: number; v: number };
  /** true once the visitor has tried to scroll during the opening */
  hurry: boolean; locked: boolean;
  /** true while a tap or key press is carrying the film somewhere by itself */
  readonly gliding: boolean;
  frame(): number; step(dt: number, x: number): void; toFrame(f: number, seconds: number): void; dispose(): void;
};

export function createDrive(o: { firstRest: number; still: boolean; onSwipe: () => void }): Drive {
  const k = [{ y: 0, f: STOPS[0][0] }, { y: o.firstRest, f: STOPS[0][0] }];
  for (let i = 1; i < STOPS.length; i++) { const y = k[k.length - 1].y + (STOPS[i][0] - STOPS[i - 1][0]) * PER; k.push({ y, f: STOPS[i][0] }, { y: y + STOPS[i][1], f: STOPS[i][0] }); }
  const max = k[k.length - 1].y;
  const frameAt = (y: number) => { for (let i = 1; i < k.length; i++) { const a = k[i - 1], b = k[i]; if (y < b.y) return a.f + ((y - a.y) / (b.y - a.y)) * (b.f - a.f); } return k[k.length - 1].f; };
  /** first scroll position that shows frame f */
  const yAt = (f: number) => { if (f <= k[0].f) return 0; for (let i = 1; i < k.length; i++) { const a = k[i - 1], b = k[i]; if (f <= b.f && b.f > a.f) return a.y + ((f - a.f) / (b.f - a.f)) * (b.y - a.y); } return max; };

  let x = STOPS[0][0], flick = 0, tween: { a: number; b: number; t: number; s: number } | null = null;
  const leash = o.still ? 130 : LEASH; // reduced motion jumps from rest to rest, which are up to 219 frames apart
  const D: Drive = {
    y: 0, max, finger: { on: false, up: 0, v: 0 }, hurry: false, locked: !o.still,
    get gliding() { return !!tween; },
    frame: () => frameAt(D.y),
    step(dt, at) {
      x = Math.max(STOPS[0][0], at);
      if (tween) { tween.t = Math.min(1, tween.t + dt / tween.s); const q = tween.t, e = q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2; D.y = tween.a + (tween.b - tween.a) * e; if (q >= 1) tween = null; }
      if (flick) { const e = Math.exp(-dt / GLIDE); move(flick * GLIDE * (1 - e)); flick = Math.sign(flick) * Math.max(0, Math.abs(flick) * e - DRAG * dt); }
    },
    toFrame(f, seconds) { if (D.locked) { D.hurry = true; return; } flick = 0; tween = { a: D.y, b: yAt(f), t: 0, s: seconds }; },
    dispose() { off.forEach((q) => q()); },
  };
  function move(d: number) {
    if (D.locked) { D.hurry = true; return; }
    const n = Math.min(max, Math.max(0, D.y + d));
    D.y = d > 0 ? Math.min(n, Math.max(D.y, yAt(x + leash))) : Math.max(n, Math.min(D.y, yAt(x - leash)));
  }
  const stop = () => { tween = null; flick = 0; };

  const off: (() => void)[] = [];
  const on = <K extends keyof WindowEventMap>(n: K, fn: (e: WindowEventMap[K]) => void) => { window.addEventListener(n, fn, { passive: false }); off.push(() => window.removeEventListener(n, fn)); };

  on("wheel", (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // pinch zoom, sideways swipe
    e.preventDefault(); stop();
    const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1);
    move(Math.max(-0.4, Math.min(0.4, px / window.innerHeight)));
  });

  on("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey) return;
    const onControl = !!(e.target as Element | null)?.closest?.("a,button"), key = e.key;
    if (key === "Home" || (e.metaKey && key === "ArrowUp")) { e.preventDefault(); D.toFrame(0, 1.2); return; }
    if (key === "End" || (e.metaKey && key === "ArrowDown")) { e.preventDefault(); D.toFrame(1e9, 1.2); return; }
    if (e.metaKey) return;
    const d = key === "ArrowDown" ? 0.08 : key === "ArrowUp" ? -0.08 : key === "PageDown" ? 0.85 : key === "PageUp" ? -0.85 : key === " " && !onControl ? (e.shiftKey ? -0.85 : 0.85) : 0;
    if (d) { e.preventDefault(); stop(); move(d); }
  });

  // one finger, 1:1. The first few pixels decide: up/down scrolls, sideways plays with the scene.
  let id = -1, sx = 0, sy = 0, ly = 0, axis = 0, log: { t: number; y: number }[] = [];
  const find = (l: TouchList) => { for (let i = 0; i < l.length; i++) if (l[i].identifier === id) return l[i]; return null; };
  const drop = () => { id = -1; axis = 0; D.finger.on = false; D.finger.v = 0; };
  const speed = (now: number) => { const l = log.filter((p) => now - p.t < 100); if (l.length < 2 || now - l[l.length - 1].t > 60) return 0; const a = l[0], b = l[l.length - 1]; return b.t - a.t < 8 ? 0 : ((a.y - b.y) / (b.t - a.t)) * 1000; };
  on("touchstart", (e) => {
    stop(); if (e.touches.length > 1) return drop();
    const t = e.touches[0]; id = t.identifier; sx = t.clientX; sy = ly = t.clientY; axis = 0; log = []; D.finger.up = 0; D.finger.v = 0;
  });
  on("touchmove", (e) => {
    const t = find(e.touches); if (!t) return;
    if (!axis) { const dx = Math.abs(t.clientX - sx), dy = Math.abs(t.clientY - sy); if (Math.max(dx, dy) < 6) return; axis = dy >= dx ? 1 : 2; ly = t.clientY; if (axis === 1) { D.finger.on = true; o.onSwipe(); } }
    if (e.cancelable) e.preventDefault();
    if (axis !== 1) return;
    move((ly - t.clientY) / window.innerHeight); ly = t.clientY; D.finger.up = sy - ly;
    log.push({ t: e.timeStamp, y: ly }); if (log.length > 24) log.shift(); D.finger.v = speed(e.timeStamp);
  });
  on("touchend", (e) => {
    if (id < 0 || find(e.touches)) return;
    const v = axis === 1 ? speed(e.timeStamp) / window.innerHeight : 0; drop();
    if (Math.abs(v) > 0.12) flick = Math.max(-FLICK, Math.min(FLICK, v));
  });
  on("touchcancel", drop);
  return D;
}
