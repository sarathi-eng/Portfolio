"use client";

import { useEffect, useState } from "react";
import { SCENES, STOPS, TOTAL } from "@/scenes";
import { TextVersion } from "./TextVersion";
import { PointerCursor } from "./PointerCursor";

/** Canvas is locked: 1920×1080 (1080×1920 cutdown on portrait screens), scaled to fit, positioned from the centre. */
function canvasFor(vw: number, vh: number) {
  const portrait = vw / vh < 0.8;
  const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
  return { portrait, W, H, s: Math.min(vw / W, vh / H) };
}

/* Scroll map: native page scroll drives the playhead. Between holds, PX scroll pixels = 1 frame;
 * at every scene's hold the frame stays put for HOLD px so you can read before it moves on. */
const PX = 10, HOLD = 700;
const KNOTS: { y: number; f: number }[] = (() => {
  const k = [{ y: 0, f: STOPS[0] }, { y: HOLD, f: STOPS[0] }];
  for (let i = 1; i < STOPS.length; i++) {
    const y = k[k.length - 1].y + (STOPS[i] - STOPS[i - 1]) * PX;
    k.push({ y, f: STOPS[i] }, { y: y + (i === STOPS.length - 1 ? 0 : HOLD), f: STOPS[i] });
  }
  return k;
})();
const SCROLL_H = KNOTS[KNOTS.length - 1].y;
function frameAt(y: number) {
  if (y <= 0) return KNOTS[0].f;
  for (let i = 1; i < KNOTS.length; i++) {
    const a = KNOTS[i - 1], b = KNOTS[i];
    if (y <= b.y) return b.y === a.y ? b.f : a.f + ((y - a.y) / (b.y - a.y)) * (b.f - a.f);
  }
  return KNOTS[KNOTS.length - 1].f;
}

/**
 * Scroll-driven website. The opening plays by itself on load (S → search bar → URL → name).
 * After that the page scroll IS the timeline: scroll down plays forward, scroll up plays in
 * reverse, at the speed you scroll. The playhead follows the scroll through a soft spring, so
 * every start and stop eases; an ambient clock keeps the camera alive on every hold.
 */
export default function Stage() {
  const [vp, setVp] = useState<{ vw: number; vh: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState({ f: 0, t: 0 });

  useEffect(() => {
    let alive = true;
    const onResize = () => setVp({ vw: window.innerWidth, vh: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    // ?frame=N pins the playhead (used to render stills for review)
    const pin = Number(new URLSearchParams(window.location.search).get("frame") ?? NaN);
    let x = 0, v = 0, last = 0, t0 = 0, raf = 0, intro = true;
    // Frame-rate independent: every display refresh (60/120/144 Hz) advances the playhead by real
    // elapsed time, so nothing stutters on high-refresh screens.
    const loop = (now: number) => {
      if (!alive) return;
      if (!t0) { t0 = now; last = now; }
      const dt = Math.min(50, now - last);
      last = now;
      if (!Number.isNaN(pin)) { x = pin; intro = false; }
      else if (intro) {
        // the opening plays at its authored speed (1×) with a soft landing on its hold
        const k = dt / (1000 / 60);
        const d = STOPS[0] - x;
        const want = d < 0.5 ? 0 : Math.min(1, Math.max(0.12, d / 20));
        v += (want - v) * (1 - Math.pow(0.88, k));
        x = Math.min(STOPS[0], x + v * k);
        if (STOPS[0] - x < 0.5) { x = STOPS[0]; intro = false; v = 0; }
      } else {
        // follow the scroll with a ~40 ms time constant: no perceptible lag, but wheel notches
        // are smoothed into motion instead of jumping
        const target = frameAt(window.scrollY);
        x += (target - x) * (1 - Math.exp(-dt / 40));
        if (Math.abs(target - x) < 0.01) x = target;
      }
      setClock({ f: x, t: (now - t0) / 1000 });
      raf = requestAnimationFrame(loop);
    };

    // Load the fonts before rendering anything — a fallback font is a bug.
    Promise.all([document.fonts.load('560 100px "Inter Tight Variable"'), document.fonts.load('400 20px "JetBrains Mono"')])
      .then(() => document.fonts.ready)
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        setReady(true);
        raf = requestAnimationFrame(loop);
      });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const f = Math.min(TOTAL - 0.001, Math.max(0, clock.f));
  const scene = SCENES.find((s) => f >= s.start && f < s.start + s.dur) ?? SCENES[0];
  const Scene = scene.C;
  const cv = vp ? canvasFor(vp.vw, vp.vh) : null;
  const goTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <>
      <TextVersion srOnly />
      <div style={{ position: "relative", height: `calc(100vh + ${SCROLL_H}px)` }}>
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
