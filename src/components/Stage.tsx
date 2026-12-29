"use client";

import { useEffect, useRef, useState } from "react";
import { person } from "@/content";
import { START, STOPS, TOTAL } from "@/world/timeline";
import type { World } from "@/world/world";
import { Captions, type CaptionsHandle } from "./Captions";
import { PointerCursor } from "./PointerCursor";
import { TextVersion } from "./TextVersion";

/* Scroll map: one frame of story per vh/75 of scroll, plus a short rest at every stop. */
type ScrollMap = { knots: { y: number; f: number }[]; h: number };
function buildMap(vh: number): ScrollMap {
  const px = vh / 75, knots = [{ y: 0, f: STOPS[0][0] }, { y: STOPS[0][1] * vh, f: STOPS[0][0] }];
  for (let i = 1; i < STOPS.length; i++) {
    const y = knots[knots.length - 1].y + (STOPS[i][0] - STOPS[i - 1][0]) * px;
    knots.push({ y, f: STOPS[i][0] }, { y: y + STOPS[i][1] * vh, f: STOPS[i][0] });
  }
  return { knots, h: knots[knots.length - 1].y };
}
/** Frame at scroll y. */
function at(m: ScrollMap, y: number) {
  const k = m.knots;
  if (y <= 0) return k[0].f;
  for (let i = 1; i < k.length; i++) { const a = k[i - 1], b = k[i]; if (y < b.y) return a.f + ((y - a.y) / (b.y - a.y)) * (b.f - a.f); }
  return k[k.length - 1].f;
}

/* The playhead follows the page on a critically damped spring: it picks up and lands without a jerk,
 * so separate wheel notches blend into one move. SMOOTH is how far it trails, in seconds. MAX_RATE
 * (x authored speed) stops a hard fling racing through a scene; Home/End and the name skip that cap. */
const SMOOTH = 0.15, MAX_RATE = 2.4, JUMP_MS = 1500;
/** One exact step of the spring; the same motion at 60, 90, 120 or 144 Hz. */
function follow(x: number, v: number, target: number, dt: number, maxV: number) {
  const w = 2 / SMOOTH, lim = maxV * SMOOTH, d = Math.min(lim, Math.max(-lim, x - target)), goal = x - d;
  const j = v + w * d, e = Math.exp(-w * dt), nx = goal + (d + j * dt) * e;
  if ((target - x) * (nx - target) > 0) return { x: target, v: 0 }; // never run past the scroll position
  return { x: nx, v: (v - w * j * dt) * e };
}

/**
 * Scroll-driven film. The opening plays by itself; after that the page scroll IS the timeline.
 * React renders this once: every frame is drawn straight to the canvas and to caption styles.
 */
export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), line = useRef<HTMLDivElement>(null), caps = useRef<CaptionsHandle>(null);
  const jump = useRef(0);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    let alive = true, raf = 0, world: World | null = null, lastW = 0, lastH = 0, map = buildMap(window.innerHeight);
    const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const portrait = window.innerWidth / window.innerHeight < 0.8, root = document.documentElement;
    const theme = document.querySelector('meta[name="theme-color"]');

    const layout = () => {
      const w = window.innerWidth, h = window.innerHeight;
      // Phones resize the window when the address bar slides away. Re-laying out there would kill
      // the finger's momentum, so only real size changes count.
      if (touch && w === lastW && Math.abs(h - lastH) < lastH * 0.25) return;
      const first = !lastW, fNow = at(map, window.scrollY); lastW = w; lastH = h;
      map = buildMap(h); if (track.current) track.current.style.height = `${map.h + h}px`;
      world?.resize();
      if (!first) { const k = map.knots, i = k.findIndex((p, j) => j > 0 && p.f >= fNow && k[j - 1].f <= fNow && p.f !== k[j - 1].f); if (i > 0) window.scrollTo(0, k[i - 1].y + ((fNow - k[i - 1].f) / (k[i].f - k[i - 1].f)) * (k[i].y - k[i - 1].y)); }
    };
    layout();
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const onKey = (e: KeyboardEvent) => { if (e.key === "Home" || e.key === "End") jump.current = performance.now() + JUMP_MS; };
    const move = (e: PointerEvent) => world?.pointer.move(e.clientX, e.clientY), down = (e: PointerEvent) => world?.pointer.down(e.clientX, e.clientY), up = () => world?.pointer.up(), leave = () => world?.pointer.leave();
    const lost = (e: Event) => { e.preventDefault(); if (alive) window.location.reload(); };
    window.addEventListener("resize", layout); window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", down, { passive: true }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); document.addEventListener("pointerleave", leave);
    canvas.current?.addEventListener("webglcontextlost", lost);

    // ?frame=N pins the playhead (used to render stills for review)
    const pin = Number(new URLSearchParams(window.location.search).get("frame") ?? NaN);
    let x = still ? STOPS[0][0] : 0, v = 0, last = 0, t0 = 0, intro = !still, inv = "", fade = 1;
    const step = (now: number) => {
      if (!alive || !world) return;
      raf = requestAnimationFrame(step);
      if (!t0) { t0 = now; last = now; }
      const dt = Math.min(50, now - last); last = now;
      const target = at(map, window.scrollY);
      if (!Number.isNaN(pin)) x = pin;
      else if (still) { // reduced motion: one still per stop, with a plain fade between them
        let s = STOPS[0][0], best = 1e9; for (const [f] of STOPS) if (Math.abs(f - target) < best) { best = Math.abs(f - target); s = f; }
        if (s !== x) { fade -= dt / 160; if (fade <= 0) { x = s; fade = 0; } } else fade = Math.min(1, fade + dt / 220);
        if (stage.current) stage.current.style.opacity = String(fade);
      } else if (intro) {
        const k = dt / (1000 / 60), d = STOPS[0][0] - x, want = d < 0.5 ? 0 : Math.min(1, Math.max(0.12, d / 20)) * (window.scrollY > 8 ? 2.2 : 1);
        v += (want - v) * (1 - Math.pow(0.88, k)); x = Math.min(STOPS[0][0], x + v * k);
        if (STOPS[0][0] - x < 0.5) { x = STOPS[0][0]; intro = false; v = 0; }
      } else {
        if (now > jump.current && Math.abs(target - x) < 1) jump.current = 0;
        const n = follow(x, v, target, dt / 1000, jump.current ? Infinity : MAX_RATE * 60); x = n.x; v = n.v;
        if (Math.abs(target - x) < 0.02 && Math.abs(v) < 0.5) { x = target; v = 0; }
      }
      const f = Math.min(TOTAL - 0.001, Math.max(0, x));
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
    })().catch((e) => { console.error(e); if (alive) setPlain(true); });

    return () => {
      alive = false; cancelAnimationFrame(raf); world?.dispose();
      window.removeEventListener("resize", layout); window.removeEventListener("keydown", onKey); window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); document.removeEventListener("pointerleave", leave);
    };
  }, []);

  if (plain) return <TextVersion />;
  return (
    <>
      <TextVersion srOnly />
      <div ref={track} className="track" />
      <div ref={stage} className="stage">
        <canvas ref={canvas} className="gl" aria-hidden="true" />
        <Captions ref={caps} />
        <header className="hud"><button className="hud-name press" data-magnet onClick={() => { jump.current = performance.now() + JUMP_MS; window.scrollTo({ top: 0, behavior: "smooth" }); }}><span>{person.name}</span></button></header>
        <div className="load" aria-hidden="true"><div ref={line} /></div>
      </div>
      <PointerCursor />
    </>
  );
}
