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

const stepFor = (vh: number) => Math.round(vh * 0.9);

/**
 * Playback, not scrubbing. Each scroll notch snaps to the next "stop"; the playhead then PLAYS
 * the film there at its authored speed (1×) — forward when you scroll down, in reverse when you
 * scroll up — speeding up only to cover long jumps. The play rate itself eases in and out, so
 * every start and stop is soft. An ambient clock keeps the camera alive on every hold.
 */
export default function Stage() {
  const [vp, setVp] = useState<{ vw: number; vh: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState({ f: 0, t: 0 });
  const target = useRef(STOPS[0]);

  useEffect(() => {
    let alive = true;
    const onScroll = () => {
      const i = Math.round(window.scrollY / stepFor(window.innerHeight));
      target.current = STOPS[Math.min(STOPS.length - 1, Math.max(0, i))];
    };
    const onResize = () => { setVp({ vw: window.innerWidth, vh: window.innerHeight }); onScroll(); };
    onResize();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });

    // ?frame=N pins the playhead (used to render stills for review)
    const pin = Number(new URLSearchParams(window.location.search).get("frame") ?? NaN);
    let x = 0, v = 0, acc = 0, last = 0, t0 = 0, raf = 0;
    const loop = (now: number) => {
      if (!alive) return;
      if (!t0) { t0 = now; last = now; }
      acc += Math.min(100, now - last);
      last = now;
      if (!Number.isNaN(pin)) { x = pin; acc = 0; }
      while (acc >= 1000 / 60) {
        const d = target.current - x, dist = Math.abs(d);
        const want = dist < 0.5 ? 0 : Math.sign(d) * Math.max(1, dist / 150);
        v += (want - v) * 0.12;
        const nx = x + v;
        if (dist < 0.5 || Math.sign(target.current - nx) !== Math.sign(d)) { x = target.current; if (dist < 0.5) v *= 0.5; }
        else x = nx;
        acc -= 1000 / 60;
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
        onScroll();
        raf = requestAnimationFrame(loop);
      });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const step = vp ? stepFor(vp.vh) : 800;
  const f = Math.min(TOTAL - 0.001, Math.max(0, clock.f));
  const idx = Math.max(0, SCENES.findIndex((s) => f >= s.start && f < s.start + s.dur));
  const scene = SCENES[idx];
  const Scene = scene.C;
  const cv = vp ? canvasFor(vp.vw, vp.vh) : null;
  const goScene = (i: number) => {
    const k = STOPS.findIndex((s) => s >= SCENES[i].start);
    window.scrollTo({ top: Math.max(0, k) * step, behavior: "smooth" });
  };

  return (
    <>
      <TextVersion srOnly />
      <div style={{ position: "relative", height: vp ? (STOPS.length - 1) * step + vp.vh : "100vh" }}>
        {STOPS.map((_, i) => <div key={i} className="snap" style={{ top: i * step }} />)}
        <div className="stage">
          {ready && cv && (
            <>
              <div className="canvas" aria-hidden="true" style={{ width: cv.W, height: cv.H, transform: `translate(-50%,-50%) scale(${cv.s})` }}>
                <Scene f={f - scene.start} t={clock.t} dur={scene.dur} W={cv.W} H={cv.H} portrait={cv.portrait} />
              </div>
              <header className="hud hud-top">
                <button className="hud-name press" onClick={() => goScene(0)}>SARATHI S</button>
                <span className="hud-chapter">{String(idx + 1).padStart(2, "0")} — {scene.label}</span>
              </header>
              <nav className="hud hud-bottom" aria-label="Chapters">
                <div className="track">
                  {SCENES.map((s, i) => {
                    const p = Math.min(1, Math.max(0, (f - s.start) / s.dur));
                    return (
                      <button key={s.id} className={`seg press${i === idx ? " on" : ""}`} style={{ flexGrow: s.dur }} onClick={() => goScene(i)} aria-label={`Play ${s.label}`}>
                        <span className="seg-bar"><span style={{ transform: `scaleX(${p})` }} /></span>
                        <span className="seg-label">{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>
            </>
          )}
        </div>
      </div>
      {ready && <PointerCursor />}
    </>
  );
}
