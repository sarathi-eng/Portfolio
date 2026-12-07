"use client";

import { useEffect, useRef, useState } from "react";
import { SCENES, STOPS, TOTAL } from "@/scenes";
import { TextVersion } from "./TextVersion";
import { PointerCursor } from "./PointerCursor";

/** Canvas is locked: 1920×1080 (1080×1920 cutdown on portrait screens), scaled to fit, positioned from the centre. */
function canvasFor(vw: number, vh: number) {
  const portrait = vw / vh < 0.8;
  const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
  return { portrait, W, H, s: Math.min(vw / W, vh / H) };
}

/**
 * Playback, not scrubbing. Each scroll gesture (wheel, swipe, key) advances to the next scene's hold; the playhead then
 * PLAYS the whole scene at its authored speed (1×) — forward when you scroll down, in reverse when
 * you scroll up — and never parks mid-scene. The play rate itself eases in and out, so
 * every start and stop is soft. An ambient clock keeps the camera alive on every hold.
 */
export default function Stage() {
  const [vp, setVp] = useState<{ vw: number; vh: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [hud, setHud] = useState(true);
  const [clock, setClock] = useState({ f: 0, t: 0 });
  const target = useRef(STOPS[0]);

  const stopIdx = useRef(0);

  useEffect(() => {
    let alive = true;
    // One gesture = one scene. Wheel/trackpad bursts (including inertia) count once; then swipe and keys.
    const go = (d: number) => {
      stopIdx.current = Math.min(STOPS.length - 1, Math.max(0, stopIdx.current + d));
      target.current = STOPS[stopIdx.current];
    };
    let wAcc = 0, locked = false, quiet = 0 as unknown as ReturnType<typeof setTimeout>;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      clearTimeout(quiet);
      quiet = setTimeout(() => { locked = false; wAcc = 0; }, 240);
      if (locked) return;
      wAcc += e.deltaY * (e.deltaMode === 1 ? 32 : 1);
      if (Math.abs(wAcc) > 30) { go(Math.sign(wAcc)); locked = true; wAcc = 0; }
    };
    let y0: number | null = null;
    const onTouchStart = (e: TouchEvent) => { y0 = e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => { if (y0 !== null) e.preventDefault(); };
    const onTouchEnd = (e: TouchEvent) => {
      if (y0 === null) return;
      const dy = y0 - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 40) go(Math.sign(dy));
      y0 = null;
    };
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (["ArrowDown", "PageDown", " "].includes(k)) { e.preventDefault(); go(1); }
      else if (["ArrowUp", "PageUp"].includes(k)) { e.preventDefault(); go(-1); }
      else if (k === "Home") { e.preventDefault(); go(-STOPS.length); }
      else if (k === "End") { e.preventDefault(); go(STOPS.length); }
    };
    const onResize = () => setVp({ vw: window.innerWidth, vh: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);

    // ?frame=N pins the playhead (used to render stills for review)
    const qs = new URLSearchParams(window.location.search);
    let pin = Number(qs.get("frame") ?? NaN);
    // ?render=1: video export. window.__frame(n) sets the frame; the ambient clock follows it
    // (t = n / 60) so every exported frame is deterministic.
    const render = qs.get("render") === "1";
    if (render) { pin = 0; (window as unknown as { __frame: (n: number) => void }).__frame = (n: number) => { pin = n; }; }
    let x = 0, v = 0, acc = 0, last = 0, t0 = 0, raf = 0;
    const loop = (now: number) => {
      if (!alive) return;
      if (!t0) { t0 = now; last = now; }
      acc += Math.min(100, now - last);
      last = now;
      if (!Number.isNaN(pin)) { x = pin; acc = 0; }
      while (acc >= 1000 / 60) {
        const d = target.current - x, dist = Math.abs(d);
        // 1× (authored speed); soft landing over the last ~20 frames; only a jump of more than a
        // whole scene (e.g. the name button) is allowed to run faster than real time.
        const want = dist < 0.5 ? 0 : Math.sign(d) * Math.min(Math.max(1, dist / 900), Math.max(0.12, dist / 20));
        v += (want - v) * 0.12;
        const nx = x + v;
        if (dist < 0.5 || Math.sign(target.current - nx) !== Math.sign(d)) { x = target.current; if (dist < 0.5) v *= 0.5; }
        else x = nx;
        acc -= 1000 / 60;
      }
      setClock({ f: x, t: render ? pin / 60 : (now - t0) / 1000 });
      raf = requestAnimationFrame(loop);
    };

    // Load the fonts before rendering anything — a fallback font is a bug.
    Promise.all([document.fonts.load('560 100px "Inter Tight Variable"'), document.fonts.load('400 20px "JetBrains Mono"')])
      .then(() => document.fonts.ready)
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        setReady(true);
        if (render) setHud(false);
        raf = requestAnimationFrame(loop);
      });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(quiet);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const f = Math.min(TOTAL - 0.001, Math.max(0, clock.f));
  const scene = SCENES.find((s) => f >= s.start && f < s.start + s.dur) ?? SCENES[0];
  const Scene = scene.C;
  const cv = vp ? canvasFor(vp.vw, vp.vh) : null;
  const goTop = () => { stopIdx.current = 0; target.current = STOPS[0]; };

  return (
    <>
      <TextVersion srOnly />
      <div style={{ position: "relative", height: "100vh" }}>
        <div className="stage" data-f={Math.round(f)}>
          {ready && cv && (
            <>
              <div className="canvas" aria-hidden="true" style={{ width: cv.W, height: cv.H, transform: `translate(-50%,-50%) scale(${cv.s})` }}>
                <Scene f={f - scene.start} t={clock.t} dur={scene.dur} W={cv.W} H={cv.H} portrait={cv.portrait} />
              </div>
              {hud && <header className="hud hud-top">
                <button className="hud-name press" onClick={goTop}>SARATHI S</button>
              </header>}
            </>
          )}
        </div>
      </div>
      {ready && hud && <PointerCursor />}
    </>
  );
}
