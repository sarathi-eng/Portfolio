"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { prewarmRepo3D } from "@/scenes/Repo3D";
import { repoCanvas } from "@/scenes/S06Repos";
import { SCENES, STOPS, TOTAL } from "@/scenes";
import { TextVersion } from "./TextVersion";
import { PointerCursor } from "./PointerCursor";

/** Canvas is locked: 1920×1080 (1080×1920 cutdown on portrait screens), scaled to fit, positioned from the centre. */
function canvasFor(vw: number, vh: number) {
  const portrait = vw / vh < 0.8;
  const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
  return { portrait, W, H, s: Math.min(vw / W, vh / H) };
}

/** Screen-reader copy never changes, so one shared element keeps it out of the per-frame render. */
const TEXT = <TextVersion srOnly />;

/* Scroll map, sized to the viewport: PX = SLOW × vh/120, so with SLOW 1.6 a 300-frame scene plays
 * over 4 screens of scroll (one wheel notch ≈ 8 frames on a 900px screen), then holds for 0.6 screen.
 * At a steady reading scroll (~6 notches a second) the story runs close to its authored speed. */
/** Manual scroll speed divisor: the story moves SLOW× slower per pixel scrolled. */
const SLOW = 1.6;
type ScrollMap = { knots: { y: number; f: number }[]; h: number };
function buildMap(vh: number): ScrollMap {
  const px = (vh / 120) * SLOW, hold = vh * 0.6;
  const knots = [{ y: 0, f: STOPS[0] }, { y: hold, f: STOPS[0] }];
  for (let i = 1; i < STOPS.length; i++) {
    const y = knots[knots.length - 1].y + (STOPS[i] - STOPS[i - 1]) * px;
    knots.push({ y, f: STOPS[i] }, { y: y + (i === STOPS.length - 1 ? 0 : hold), f: STOPS[i] });
  }
  return { knots, h: knots[knots.length - 1].y };
}
/** Frame at scroll y. */
function at(m: ScrollMap, y: number) {
  const k = m.knots;
  if (y <= 0) return k[0].f;
  for (let i = 1; i < k.length; i++) {
    const a = k[i - 1], b = k[i];
    if (y < b.y) return a.f + ((y - a.y) / (b.y - a.y)) * (b.f - a.f);
  }
  return k[k.length - 1].f;
}

/* Manual scroll: the playhead follows the page on a critically damped spring. It picks up and lands
 * without a jerk, so separate wheel notches blend into one move. SMOOTH is how far it trails, in
 * seconds (same feel as the usual smooth-scroll default, lerp 0.1 at 60 Hz). MAX_RATE (× authored
 * speed) stops a hard fling racing through a scene; Home/End and the name button skip that cap. */
const SMOOTH = 0.15, MAX_RATE = 2.4, JUMP_MS = 1500;

/** One exact step of a critically damped spring; the same motion at 60, 90, 120 or 144 Hz. */
function follow(x: number, v: number, target: number, dt: number, maxV: number) {
  const w = 2 / SMOOTH, lim = maxV * SMOOTH;
  const d = Math.min(lim, Math.max(-lim, x - target)), goal = x - d;
  const j = v + w * d, e = Math.exp(-w * dt);
  const nx = goal + (d + j * dt) * e;
  // never run past the scroll position
  if ((target - x) * (nx - target) > 0) return { x: target, v: 0 };
  return { x: nx, v: (v - w * j * dt) * e };
}

/**
 * Scroll-driven website. The opening plays by itself on load (S → search bar → URL → name).
 * After that the page scroll IS the timeline, smoothed by a short spring: scroll down plays
 * forward, scroll up plays in reverse. Nothing moves the page except the reader.
 */
export default function Stage() {
  const [vp, setVp] = useState<{ vw: number; vh: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState({ f: 0, t: 0 });
  const [scrollH, setScrollH] = useState(0);
  const map = useRef<ScrollMap | null>(null);
  const jumpUntil = useRef(0); // a deliberate long jump (Home/End, name button) is under way

  useEffect(() => {
    let alive = true, lastW = 0, lastH = 0;
    const touchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const onResize = () => {
      // Phones resize the window when the address bar slides away. Re-laying out and calling
      // scrollTo there kills the finger's momentum, so only real size changes count.
      const w = window.innerWidth, h = window.innerHeight;
      if (touchOnly && w === lastW && Math.abs(h - lastH) < lastH * 0.25) return;
      lastW = w; lastH = h;
      setVp({ vw: window.innerWidth, vh: window.innerHeight });
      // keep the same story position when the viewport (and so the scroll map) changes size
      const old = map.current, fNow = old ? at(old, window.scrollY) : null;
      map.current = buildMap(window.innerHeight);
      setScrollH(map.current.h);
      if (old && fNow !== null) {
        const k = map.current.knots;
        const i = k.findIndex((p, j) => j > 0 && p.f >= fNow && k[j - 1].f <= fNow && p.f !== k[j - 1].f);
        if (i > 0) window.scrollTo(0, k[i - 1].y + ((fNow - k[i - 1].f) / (k[i].f - k[i - 1].f)) * (k[i].y - k[i - 1].y));
      }
    };
    onResize();
    window.addEventListener("resize", onResize);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Home" || e.key === "End") jumpUntil.current = performance.now() + JUMP_MS;
    };
    window.addEventListener("keydown", onKey);

    // ?frame=N pins the playhead (used to render stills for review)
    const pin = Number(new URLSearchParams(window.location.search).get("frame") ?? NaN);
    let x = 0, v = 0, last = 0, t0 = 0, raf = 0, intro = true;
    // Frame-rate independent: every display refresh (60/120/144 Hz) advances by real elapsed time.
    const step = (now: number) => {
      if (!t0) { t0 = now; last = now; }
      const dt = Math.min(50, now - last);
      last = now;
      const m = map.current!;
      if (!Number.isNaN(pin)) x = pin;
      else if (intro) {
        // the opening plays at its authored speed (1×) with a soft landing on its hold
        const k = dt / (1000 / 60);
        const d = STOPS[0] - x;
        const want = d < 0.5 ? 0 : Math.min(1, Math.max(0.12, d / 20));
        v += (want - v) * (1 - Math.pow(0.88, k));
        x = Math.min(STOPS[0], x + v * k);
        if (STOPS[0] - x < 0.5) { x = STOPS[0]; intro = false; v = 0; }
      } else {
        const target = at(m, window.scrollY);
        if (now > jumpUntil.current && Math.abs(target - x) < 1) jumpUntil.current = 0;
        const n = follow(x, v, target, dt / 1000, jumpUntil.current ? Infinity : MAX_RATE * 60);
        x = n.x; v = n.v;
        if (Math.abs(target - x) < 0.02 && Math.abs(v) < 0.5) { x = target; v = 0; }
      }
      setClock({ f: x, t: (now - t0) / 1000 });
    };
    // Commit inside the frame. A plain setState here would render in a later task, often after the
    // browser has painted, which shows up as uneven motion.
    const loop = (now: number) => {
      if (!alive) return;
      flushSync(() => step(now));
      raf = requestAnimationFrame(loop);
    };

    // Load the fonts before rendering anything — a fallback font is a bug.
    Promise.all([document.fonts.load('560 100px "Inter Tight Variable"'), document.fonts.load('400 20px "JetBrains Mono"')])
      .then(() => document.fonts.ready)
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        setReady(true);
        // Build the WebGL scene now, while the page is still blank, so it can't freeze a scroll later.
        const c = canvasFor(window.innerWidth, window.innerHeight), r = repoCanvas(c.portrait);
        prewarmRepo3D(r.w, r.h);
        raf = requestAnimationFrame(loop);
      });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const f = Math.min(TOTAL - 0.001, Math.max(0, clock.f));
  const scene = SCENES.find((s) => f >= s.start && f < s.start + s.dur) ?? SCENES[0];
  const Scene = scene.C;
  const cv = vp ? canvasFor(vp.vw, vp.vh) : null;
  const goTop = () => { jumpUntil.current = performance.now() + JUMP_MS; window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <>
      {TEXT}
      <div style={{ position: "relative", height: `calc(100vh + ${scrollH}px)` }}>
        <div className="stage" data-f={Math.round(f)}>
          {ready && cv && (
            <>
              <div className="canvas" aria-hidden="true" style={{ width: cv.W, height: cv.H, transform: `translate(-50%,-50%) scale(${cv.s})` }}>
                <Scene f={f - scene.start} t={clock.t} dur={scene.dur} W={cv.W} H={cv.H} portrait={cv.portrait} />
              </div>
              <header className="hud hud-top">
                <button className="hud-name press" onClick={goTop}>SARATHI S</button>
              </header>
            </>
          )}
        </div>
      </div>
      {ready && <PointerCursor />}
    </>
  );
}
