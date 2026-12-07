"use client";

import { useEffect, useRef } from "react";

/**
 * Custom mouse cursor (fine pointers only). Follows the hand through a spring — never linear —
 * and gives every click a tiny press. Hidden on touch devices.
 */
export function PointerCursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    let tx = -100, ty = -100, x = -100, y = -100, vx = 0, vy = 0, seen = false, raf = 0;
    let pressT = -1, hot = false;
    const K = 0.22, D = 2 * Math.sqrt(K) * 0.85; // slight underdamping: settles with a tiny overshoot
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      if (!seen) { x = tx; y = ty; seen = true; }
      hot = !!(e.target as Element | null)?.closest?.("a,button");
    };
    const down = () => { pressT = 0; };
    const leave = () => { seen = false; tx = ty = x = y = -100; };
    const loop = () => {
      vx = vx * (1 - D) + (tx - x) * K; vy = vy * (1 - D) + (ty - y) * K;
      x += vx; y += vy;
      let s = 1;
      if (pressT >= 0) { pressT += 1; s = 1 - 0.12 * Math.sin(Math.PI * Math.min(1, pressT / 8)); if (pressT >= 8) pressT = -1; }
      if (el.current) {
        el.current.style.transform = `translate3d(${x}px,${y}px,0) scale(${s})`;
        el.current.style.opacity = seen ? "1" : "0";
        el.current.dataset.hot = hot ? "1" : "0";
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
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
