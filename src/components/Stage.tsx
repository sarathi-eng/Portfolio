"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { INTRO, SCENES, TOTAL } from "@/scenes";
import { FPS } from "@/motion/theme";
import { TextVersion } from "./TextVersion";

type Size = { vw: number; vh: number };

/** Canvas sized from the viewport; content is laid out from the centre of a 1920-wide (or 1080-wide portrait) frame. */
function canvasFor({ vw, vh }: Size) {
  const portrait = vw / vh < 1;
  const s = portrait ? Math.min(vw / 1080, vh / 1700) : Math.min(vw / 1920, vh / 1000);
  return { portrait, s, W: vw / s, H: vh / s };
}

const pxPerFrame = (vh: number) => Math.max(3, vh * 0.0042);
const tc = (f: number) => {
  const sec = f / FPS;
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60), fr = Math.floor(f % FPS);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(fr).padStart(2, "0")}`;
};

export default function Stage() {
  const [mode, setMode] = useState<"motion" | "text">("motion");
  const [size, setSize] = useState<Size | null>(null);
  const [ready, setReady] = useState(false);
  const [frame, setFrame] = useState(0);
  const target = useRef(INTRO);
  const shown = useRef(0);
  const raf = useRef(0);
  const readyRef = useRef(false);

  const tick = useCallback(() => {
    const d = target.current - shown.current;
    if (Math.abs(d) < 0.02) {
      shown.current = target.current;
      raf.current = 0;
    } else {
      shown.current += d * 0.12;
      raf.current = requestAnimationFrame(tick);
    }
    setFrame(shown.current);
  }, []);
  const kick = useCallback(() => {
    if (readyRef.current && !raf.current) raf.current = requestAnimationFrame(tick);
  }, [tick]);

  const onScroll = useCallback(() => {
    const px = pxPerFrame(window.innerHeight);
    const f = INTRO + window.scrollY / px;
    target.current = Math.min(TOTAL - 0.001, Math.max(INTRO, f));
    kick();
  }, [kick]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMode("text");
    const resize = () => {
      setSize({ vw: window.innerWidth, vh: window.innerHeight });
      onScroll();
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    // Fonts must be in before frame 0 renders — a fallback font is a bug.
    Promise.all([
      document.fonts.load('650 100px "Inter Tight Variable"'),
      document.fonts.load('400 20px "JetBrains Mono"'),
    ])
      .then(() => document.fonts.ready)
      .finally(() => {
        readyRef.current = true;
        setReady(true);
        onScroll();
      });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf.current);
    };
  }, [onScroll]);

  if (mode === "text") {
    return (
      <>
        <button className="hud-btn hud-fixed" onClick={() => { setMode("motion"); window.scrollTo(0, 0); }}>▶ Play motion version</button>
        <TextVersion />
      </>
    );
  }

  const cv = size ? canvasFor(size) : null;
  const px = size ? pxPerFrame(size.vh) : 4;
  const f = Math.min(TOTAL - 0.001, Math.max(0, frame));
  const idx = SCENES.findIndex((s) => f >= s.start && f < s.start + s.dur);
  const scene = SCENES[idx < 0 ? SCENES.length - 1 : idx];
  const Scene = scene.C;
  const jump = (start: number) => window.scrollTo({ top: Math.max(0, start - INTRO) * px + 2, behavior: "smooth" });

  return (
    <>
      <button className="hud-btn hud-fixed" onClick={() => setMode("text")}>Text version</button>
      <TextVersion srOnly />
      <div style={{ height: size ? (TOTAL - INTRO) * px + size.vh : "100vh" }}>
        <div className="stage" aria-hidden="true" style={{ opacity: ready ? 1 : 0, backgroundPosition: `0 ${-f * 0.5}px` }}>
          {cv && (
            <div className="canvas" style={{ width: cv.W, height: cv.H, transform: `translate(-50%,-50%) scale(${cv.s})` }}>
              <Scene f={f - scene.start} dur={scene.dur} W={cv.W} H={cv.H} portrait={cv.portrait} />
            </div>
          )}

          <header className="hud hud-top">
            <button className="hud-name" tabIndex={-1} onClick={() => jump(0)}>SARATHI S</button>
            <div className="hud-right">
              <span className="hud-chapter">{scene.label}</span>
              <span className="hud-tc">{tc(f)} <span className="hud-dim">/ {tc(TOTAL)}</span></span>
            </div>
          </header>

          <nav className="hud hud-bottom">
            <div className="track">
              {SCENES.map((s, i) => {
                const p = Math.min(1, Math.max(0, (f - s.start) / s.dur));
                return (
                  <button key={s.id} tabIndex={-1} className={`seg${i === idx ? " on" : ""}`} style={{ flexGrow: s.dur }} onClick={() => jump(s.start + (i === 0 ? 0 : 6))}>
                    <span className="seg-bar"><span style={{ transform: `scaleX(${p})` }} /></span>
                    <span className="seg-label">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </>
  );
}
