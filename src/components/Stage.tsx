"use client";

import { useEffect, useRef, useState } from "react";
import { INTRO, SCENES, TOTAL } from "@/scenes";
import { TextVersion } from "./TextVersion";
import { PointerCursor } from "./PointerCursor";

/** Canvas is locked: 1920×1080 (1080×1920 cutdown on portrait screens), scaled to fit, positioned from the centre. */
const LAND = { W: 1920, H: 1080 }, PORT = { W: 1080, H: 1920 };
function canvasFor(vw: number, vh: number) {
  const portrait = vw / vh < 0.8;
  const { W, H } = portrait ? PORT : LAND;
  return { portrait, W, H, s: Math.min(vw / W, vh / H) };
}

const pxPerFrame = (vh: number) => Math.max(3, vh * 0.0042);

/* Playhead spring (critically damped): moves start softly and stop softly — no linear scrubbing. */
const K = 0.016, DAMP = 2 * Math.sqrt(K);

export default function Stage() {
  const [vp, setVp] = useState<{ vw: number; vh: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState({ f: 0, t: 0 });
  const target = useRef(INTRO);

  useEffect(() => {
    let alive = true;
    const onScroll = () => {
      const f = INTRO + window.scrollY / pxPerFrame(window.innerHeight);
      target.current = Math.min(TOTAL - 0.001, Math.max(INTRO, f));
    };
    const onResize = () => { setVp({ vw: window.innerWidth, vh: window.innerHeight }); onScroll(); };
    onResize();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });

    // The loop never stops: the story frame follows scroll through a spring, and an ambient clock
    // keeps the camera and data moving when the scroll rests. Fixed 60 Hz steps on any display.
    let x = 0, v = 0, acc = 0, last = 0, t0 = 0, raf = 0;
    const loop = (now: number) => {
      if (!alive) return;
      if (!t0) { t0 = now; last = now; }
      acc += Math.min(100, now - last);
      last = now;
      while (acc >= 1000 / 60) {
        v = v * (1 - DAMP) + (target.current - x) * K;
        x += v;
        acc -= 1000 / 60;
      }
      setClock({ f: x, t: (now - t0) / 1000 });
      raf = requestAnimationFrame(loop);
    };

    // Load the fonts before rendering anything — a fallback font is a bug.
    Promise.all([document.fonts.load('650 100px "Inter Tight Variable"'), document.fonts.load('400 20px "JetBrains Mono"')])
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

  const px = vp ? pxPerFrame(vp.vh) : 4;
  const f = Math.min(TOTAL - 0.001, Math.max(0, clock.f));
  const idx = Math.max(0, SCENES.findIndex((s) => f >= s.start && f < s.start + s.dur));
  const scene = SCENES[idx];
  const Scene = scene.C;
  const cv = vp ? canvasFor(vp.vw, vp.vh) : null;
  const jump = (start: number) => window.scrollTo({ top: Math.max(0, start - INTRO) * px + 2, behavior: "smooth" });
  const t = clock.t;

  return (
    <>
      <TextVersion srOnly />
      <div style={{ height: vp ? (TOTAL - INTRO) * px + vp.vh : "100vh" }}>
        <div className="stage" style={{ backgroundPosition: `${10 * Math.sin(t * 0.45)}px ${-f * 0.35 + 8 * Math.sin(t * 0.37)}px` }}>
          {ready && cv && (
            <>
              <div className="canvas" aria-hidden="true" style={{ width: cv.W, height: cv.H, transform: `translate(-50%,-50%) scale(${cv.s})` }}>
                <Scene f={f - scene.start} t={t} dur={scene.dur} W={cv.W} H={cv.H} portrait={cv.portrait} />
              </div>

              <header className="hud hud-top">
                <button className="hud-name press" onClick={() => jump(0)}>SARATHI S</button>
                <span className="hud-chapter">{String(idx + 1).padStart(2, "0")} — {scene.label}</span>
              </header>

              <nav className="hud hud-bottom" aria-label="Chapters">
                <div className="track">
                  {SCENES.map((s, i) => {
                    const p = Math.min(1, Math.max(0, (f - s.start) / s.dur));
                    return (
                      <button key={s.id} className={`seg press${i === idx ? " on" : ""}`} style={{ flexGrow: s.dur }} onClick={() => jump(s.start + (i === 0 ? 0 : 6))} aria-label={`Play from ${s.label}`}>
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
