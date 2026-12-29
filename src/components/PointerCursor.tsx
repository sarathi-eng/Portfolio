"use client";

import { useEffect, useRef } from "react";

/**
 * Custom mouse cursor (fine pointers only). Moves 1:1 with the mouse at the system cursor's own
 * speed (drawn on the pointer event itself, no smoothing), and gives every click a tiny press.
 * Hidden on touch devices.
 */
export function PointerCursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    let x = -100, y = -100, s = 1, seen = false, raf = 0, pressT = -1;
    const draw = () => { if (el.current) el.current.style.transform = `translate3d(${x}px,${y}px,0) scale(${s})`; };
    // links and buttons lean towards the mouse and spring back when it leaves
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let held: HTMLElement | null = null;
    const magnet = (e: PointerEvent) => {
      const m = calm ? null : ((e.target as Element | null)?.closest?.("[data-magnet]") as HTMLElement | null);
      if (held && held !== m) held.style.transform = "";
      held = m;
      if (!m) return;
      const r = m.getBoundingClientRect();
      m.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1)}px,0)`;
    };
    const move = (e: PointerEvent) => {
      magnet(e);
      x = e.clientX; y = e.clientY;
      if (el.current) {
        el.current.style.opacity = "1";
        el.current.dataset.hot = (e.target as Element | null)?.closest?.("a,button") ? "1" : "0";
      }
      seen = true;
      draw();
    };
    const down = () => { pressT = 0; if (!raf) raf = requestAnimationFrame(loop); };
    const leave = () => { seen = false; if (el.current) el.current.style.opacity = "0"; };
    // only animates the click press; position is never delayed by a frame loop
    const loop = () => {
      raf = 0;
      if (pressT < 0) return;
      pressT += 1;
      s = 1 - 0.12 * Math.sin(Math.PI * Math.min(1, pressT / 8));
      if (pressT >= 8) { pressT = -1; s = 1; }
      if (seen) draw();
      if (pressT >= 0) raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div ref={el} className="pointer" aria-hidden="true">
      <svg width="26" height="31" viewBox="0 0 24 29">
        <path d="M2 2 L2 23.5 L7.6 18.4 L11.4 26.8 L15.2 25.1 L11.5 16.9 L19 16.9 Z" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
