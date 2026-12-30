"use client";

import { useEffect, useRef, useState } from "react";
import { person } from "@/content";
import { START, STOPS, TOTAL } from "@/world/timeline";
import { createDrive } from "@/world/scroll";
import type { World } from "@/world/world";
import { Captions, type CaptionsHandle } from "./Captions";
import { PointerCursor } from "./PointerCursor";
import { TextVersion } from "./TextVersion";

/* The playhead follows the scroll position on a critically damped spring: it picks up and lands without a jerk,
 * so separate wheel notches blend into one move. SMOOTH is how far it trails, in seconds. MAX_RATE
 * (x authored speed) stops a hard fling racing through a scene; Home/End and taps skip that cap. */
const SMOOTH = 0.15, MAX_RATE = 2.4;
/** One exact step of the spring; the same motion at 60, 90, 120 or 144 Hz. */
function follow(x: number, v: number, target: number, dt: number, maxV: number) {
  const w = 2 / SMOOTH, lim = maxV * SMOOTH, d = Math.min(lim, Math.max(-lim, x - target)), goal = x - d;
  const j = v + w * d, e = Math.exp(-w * dt), nx = goal + (d + j * dt) * e;
  if ((target - x) * (nx - target) > 0) return { x: target, v: 0 }; // never run past the scroll position
  return { x: nx, v: (v - w * j * dt) * e };
}

/**
 * Scroll-driven film. The opening plays by itself; after that the scroll IS the timeline.
 * React renders this once: every frame is drawn straight to the canvas and to caption styles.
 */
export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), label = useRef<HTMLButtonElement>(null), line = useRef<HTMLDivElement>(null), caps = useRef<CaptionsHandle>(null);
  const goto = useRef<(f: number, seconds: number) => void>(() => undefined);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    let alive = true, raf = 0, world: World | null = null;
    const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const portrait = window.innerWidth / window.innerHeight < 0.8, root = document.documentElement;
    const theme = document.querySelector('meta[name="theme-color"]');

    const drive = createDrive({ firstRest: touch ? 0.08 : 0.15, still, onSwipe: () => world?.pointer.up() });
    goto.current = (f, seconds) => drive.toFrame(f, seconds);
    let home = { x: 0, y: 0, r: 0, rise: 0 };
    const layout = () => {
      world?.resize();
      // the bubble floats in the free space under the title
      const place = stage.current?.querySelector<HTMLElement>(".place"), W = window.innerWidth, H = window.innerHeight; if (!place || !touch) return;
      const top = (place.offsetParent as HTMLElement).offsetTop + place.offsetTop + place.offsetHeight, free = H - top, r = Math.min(58, Math.max(40, (free - 34) / 2));
      home = { x: W / 2, y: Math.min(H - r - 14, top + free * 0.54), r, rise: Math.min(64, Math.max(30, free * 0.3)) };
    };
    layout();

    // while a finger scrolls, the scene under it stays still; a sideways drag still plays with it
    const move = (e: PointerEvent) => { if (!drive.finger.on) world?.pointer.move(e.clientX, e.clientY); }, down = (e: PointerEvent) => world?.pointer.down(e.clientX, e.clientY), up = () => world?.pointer.up(), leave = () => world?.pointer.leave();
    const lost = (e: Event) => { e.preventDefault(); if (alive) window.location.reload(); };
    window.addEventListener("resize", layout);
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", down, { passive: true }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); document.addEventListener("pointerleave", leave);
    canvas.current?.addEventListener("webglcontextlost", lost);

    // ?frame=N pins the playhead (used to render stills for review)
    const pin = Number(new URLSearchParams(window.location.search).get("frame") ?? NaN);
    let x = still ? STOPS[0][0] : 0, v = 0, last = 0, t0 = 0, intro = !still, inv = "", fade = 1, free = false;
    const step = (now: number) => {
      if (!alive || !world) return;
      raf = requestAnimationFrame(step);
      if (!t0) { t0 = now; last = now; }
      const dt = Math.min(50, now - last); last = now;
      drive.step(dt / 1000, x); const target = drive.frame();
      if (!Number.isNaN(pin)) x = pin;
      else if (still) { // reduced motion: one still per stop, with a plain fade between them
        let s = STOPS[0][0], best = 1e9; for (const [f] of STOPS) if (Math.abs(f - target) < best) { best = Math.abs(f - target); s = f; }
        if (s !== x) { fade -= dt / 160; if (fade <= 0) { x = s; fade = 0; } } else fade = Math.min(1, fade + dt / 220);
        if (stage.current) stage.current.style.opacity = String(fade);
      } else if (intro) {
        const k = dt / (1000 / 60), d = STOPS[0][0] - x, want = d < 0.5 ? 0 : Math.min(1, Math.max(0.12, d / 20)) * (drive.hurry ? 2.2 : 1);
        v += (want - v) * (1 - Math.pow(0.88, k)); x = Math.min(STOPS[0][0], x + v * k);
        if (STOPS[0][0] - x < 0.5) { x = STOPS[0][0]; intro = false; v = 0; drive.locked = false; }
      } else {
        if (drive.gliding) free = true; else if (Math.abs(target - x) < 1) free = false;
        const n = follow(x, v, target, dt / 1000, free ? Infinity : MAX_RATE * 60); x = n.x; v = n.v;
        if (Math.abs(target - x) < 0.02 && Math.abs(v) < 0.5) { x = target; v = 0; }
      }
      const f = Math.min(TOTAL - 0.001, Math.max(0, x));
      const b = world.bubble, l = label.current;
      if (b && l) {
        b.step(dt / 1000, { show: !intro && f < 312 && drive.y < 0.2, home, W: window.innerWidth, H: window.innerHeight, dpr: world.dpr(), finger: drive.finger });
        const q = b.view, on = b.visible && q.k > 0.01; if (l.style.visibility !== (on ? "visible" : "hidden")) l.style.visibility = on ? "visible" : "hidden";
        if (on) { l.style.opacity = q.k.toFixed(3); l.style.width = l.style.height = `${home.r * 2}px`; l.style.transform = `translate3d(${(q.x - home.r).toFixed(2)}px,${(q.y - home.r).toFixed(2)}px,0) scale(${q.sx.toFixed(3)},${q.sy.toFixed(3)})`; }
      }
      world.render(f, (now - t0) / 1000, dt / 1000); caps.current?.update(f, world, portrait, still);
      const d = world.dark(f) > 0.5 ? "1" : "0"; if (d !== inv) { inv = d; root.dataset.dark = d; theme?.setAttribute("content", d === "1" ? "#1B1A19" : "#F1EBE0"); }
      if (stage.current) stage.current.dataset.f = String(Math.round(f));
      root.dataset.busy = (f > START.silas + 16 && f < START.silas + 150) || (portrait && f > START.skills + 120 && f < START.skills + 196) ? "1" : "0"; // objects pass behind the name
      root.dataset.past = f > 350 && f < START.contact + 200 ? "1" : "0";
    };

    const bar = (k: number) => { if (line.current) line.current.style.transform = `scaleX(${k})`; };
    root.dataset.dark = "1";
    (async () => {
      // the fonts are drawn into 3D textures, so they must be ready first
      await Promise.all(['700 80px "Geist Variable"', '500 20px "Geist Variable"', '600 58px "Geist Mono Variable"'].map((s) => document.fonts.load(s))).catch(() => undefined);
      const { createWorld } = await import("@/world/world"); if (!alive || !canvas.current) return;
      const w = await createWorld(canvas.current, { portrait, touch, still }, bar); if (!alive) return w.dispose();
      world = w; stage.current?.setAttribute("data-ready", "1"); raf = requestAnimationFrame(step);
    })().catch((e) => { console.error(e); if (alive) { drive.dispose(); setPlain(true); } });

    return () => {
      alive = false; cancelAnimationFrame(raf); drive.dispose(); world?.dispose();
      window.removeEventListener("resize", layout); window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); document.removeEventListener("pointerleave", leave);
    };
  }, []);

  if (plain) return <TextVersion />;
  return (
    <>
      <TextVersion srOnly />
      <div ref={stage} className="stage">
        <canvas ref={canvas} className="gl" aria-hidden="true" />
        <Captions ref={caps} />
        <button ref={label} className="bubble" style={{ visibility: "hidden" }} aria-label="Swipe up or tap to start" onClick={() => goto.current(STOPS[1][0], 2)}>
          <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M2 8 8 2l6 6" /></svg>Swipe up
        </button>
        <header className="hud"><button className="hud-name press" data-magnet onClick={() => goto.current(0, 1.2)}><span>{person.name}</span></button></header>
        <div className="load" aria-hidden="true"><div ref={line} /></div>
      </div>
      <PointerCursor />
    </>
  );
}
