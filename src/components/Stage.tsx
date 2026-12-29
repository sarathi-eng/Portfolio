"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { prewarmRepo3D } from "@/scenes/Repo3D";
import { repoCanvas } from "@/scenes/S06Repos";
import { SCENES, STOPS, TOTAL } from "@/scenes";
import { TextVersion } from "./TextVersion";
import { PointerCursor } from "./PointerCursor";
import { KineticLabel } from "./KineticLabel";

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
type ScrollMap = { knots: { y: number; f: number }[]; px: number; hold: number; h: number };
function buildMap(vh: number): ScrollMap {
  const px = (vh / 120) * SLOW, hold = vh * 0.6;
  const knots = [{ y: 0, f: STOPS[0] }, { y: hold, f: STOPS[0] }];
  for (let i = 1; i < STOPS.length; i++) {
    const y = knots[knots.length - 1].y + (STOPS[i] - STOPS[i - 1]) * px;
    knots.push({ y, f: STOPS[i] }, { y: y + (i === STOPS.length - 1 ? 0 : hold), f: STOPS[i] });
  }
  return { knots, px, hold, h: knots[knots.length - 1].y };
}
/** Frame at scroll y, plus whether y sits in a read-hold. */
function at(m: ScrollMap, y: number) {
  const k = m.knots;
  if (y <= 0) return { f: k[0].f, hold: true };
  for (let i = 1; i < k.length; i++) {
    const a = k[i - 1], b = k[i];
    if (y < b.y) return { f: a.f === b.f ? b.f : a.f + ((y - a.y) / (b.y - a.y)) * (b.f - a.f), hold: a.f === b.f };
  }
  return { f: k[k.length - 1].f, hold: true };
}


/* Auto-play: plays the story at 1.3× its authored speed and rests READ seconds on every hold. */
const AUTO_RATE = 1.3, READ = 2;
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
 * forward, scroll up plays in reverse. Autoscroll starts by itself after the opening; the
 * moment the reader scrolls (wheel, touch or keys) it pauses and they drive. The AUTOSCROLL button resumes.
 */
export default function Stage() {
  const [vp, setVp] = useState<{ vw: number; vh: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState({ f: 0, t: 0 });
  const [auto, setAuto] = useState(false);
  const [scrollH, setScrollH] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const map = useRef<ScrollMap | null>(null);
  const autoRef = useRef({ on: false, y: 0 });
  const hoverAt = useRef(-100);
  const jumpUntil = useRef(0); // a deliberate long jump (Home/End, name button) is under way
  const touched = useRef(false); // the reader has scrolled by hand at least once

  const setAutoOn = (on: boolean) => {
    autoRef.current.on = on;
    autoRef.current.y = window.scrollY;
    setAuto(on);
  };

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
      const old = map.current, fNow = old ? at(old, window.scrollY).f : null;
      map.current = buildMap(window.innerHeight);
      setScrollH(map.current.h);
      if (old && fNow !== null) {
        const k = map.current.knots;
        const i = k.findIndex((p, j) => j > 0 && p.f >= fNow && k[j - 1].f <= fNow && p.f !== k[j - 1].f);
        if (i > 0) window.scrollTo(0, k[i - 1].y + ((fNow - k[i - 1].f) / (k[i].f - k[i - 1].f)) * (k[i].y - k[i - 1].y));
        autoRef.current.y = window.scrollY;
      }
    };
    onResize();
    window.addEventListener("resize", onResize);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    // the reader takes over: any manual scroll input stops auto-play
    const stop = () => { touched.current = true; if (autoRef.current.on) setAutoOn(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Home" || e.key === "End") jumpUntil.current = performance.now() + JUMP_MS;
      if (!(e.target as Element)?.closest?.("button")) stop();
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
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
      if (!Number.isNaN(pin)) { x = pin; if (intro) { intro = false; setIntroDone(true); } }
      else if (intro) {
        // the opening plays at its authored speed (1×) with a soft landing on its hold
        const k = dt / (1000 / 60);
        const d = STOPS[0] - x;
        const want = d < 0.5 ? 0 : Math.min(1, Math.max(0.12, d / 20));
        v += (want - v) * (1 - Math.pow(0.88, k));
        x = Math.min(STOPS[0], x + v * k);
        if (STOPS[0] - x < 0.5) {
          x = STOPS[0]; intro = false; v = 0; autoRef.current.y = window.scrollY; setIntroDone(true);
          if (!touched.current) setAutoOn(true); // autoscroll starts by itself unless the reader already took over
        }
      } else {
        const A = autoRef.current;
        if (A.on) {
          // 1.5× story speed through the motion; READ seconds of rest across each hold
          const here = at(m, A.y);
          const speed = here.hold ? m.hold / READ : AUTO_RATE * 60 * m.px; // px per second
          A.y = Math.min(m.h, A.y + (speed * dt) / 1000);
          window.scrollTo(0, A.y);
          if (A.y >= m.h) setAutoOn(false);
        }
        if (A.on) {
          // auto-play already runs at a fixed, readable rate; keep the speed so taking over is seamless
          const p = at(m, A.y);
          x = p.f; v = p.hold ? 0 : AUTO_RATE * 60;
        } else {
          const target = at(m, window.scrollY).f;
          if (now > jumpUntil.current && Math.abs(target - x) < 1) jumpUntil.current = 0;
          const n = follow(x, v, target, dt / 1000, jumpUntil.current ? Infinity : MAX_RATE * 60);
          x = n.x; v = n.v;
          if (Math.abs(target - x) < 0.02 && Math.abs(v) < 0.5) { x = target; v = 0; }
        }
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
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const f = Math.min(TOTAL - 0.001, Math.max(0, clock.f));
  const scene = SCENES.find((s) => f >= s.start && f < s.start + s.dur) ?? SCENES[0];
  const Scene = scene.C;
  const cv = vp ? canvasFor(vp.vw, vp.vh) : null;
  const goTop = () => { setAutoOn(false); jumpUntil.current = performance.now() + JUMP_MS; window.scrollTo({ top: 0, behavior: "smooth" }); };
  const atEnd = map.current ? clock.f >= map.current.knots[map.current.knots.length - 1].f - 0.5 : false;
  const toggleAuto = () => {
    if (auto) return setAutoOn(false);
    if (atEnd) window.scrollTo(0, 0); // replay from the top
    setAutoOn(true);
  };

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
                <button className="hud-auto" data-show={introDone ? "1" : "0"} tabIndex={introDone ? 0 : -1} onClick={toggleAuto} aria-pressed={auto} aria-label={auto ? "Pause autoscroll" : atEnd ? "Replay autoscroll" : "Autoscroll"} onPointerEnter={() => { hoverAt.current = clock.t; }}>
                  <span className="hud-auto-icon" aria-hidden="true">
                    {auto
                      ? <svg width="10" height="10" viewBox="0 0 10 10"><rect x="1.5" y="1" width="2.4" height="8" rx="0.8" /><rect x="6.1" y="1" width="2.4" height="8" rx="0.8" /></svg>
                      : <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2.2 1.2 L8.6 5 L2.2 8.8 Z" /></svg>}
                  </span>
                  <KineticLabel text={auto ? "PAUSE" : atEnd ? "REPLAY" : "AUTOSCROLL"} t={clock.t} active={auto} hoverAt={hoverAt.current} />
                </button>
              </header>
            </>
          )}
        </div>
      </div>
      {ready && <PointerCursor />}
    </>
  );
}
