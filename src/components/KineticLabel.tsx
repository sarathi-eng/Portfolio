"use client";

import { useRef } from "react";
import { EASE } from "@/motion/theme";
import { clamp } from "@/motion/ease";

type Roll = { period: number; dur: number; stagger: number; from: number };
const IDLE: Roll = { period: 5, dur: 0.5, stagger: 0.045, from: 1.2 };
const ACTIVE: Roll = { period: 1.6, dur: 0.42, stagger: 0.035, from: 0 };
const HOVER: Roll = { period: Infinity, dur: 0.46, stagger: 0.03, from: 0 };
const SWAP = { dur: 0.36, stagger: 0.028 };

/** Roll progress 0→1 for letter i under a repeating schedule (pure function of t). */
function roll(t: number, i: number, r: Roll, start: number) {
  const local = t - start - r.from;
  if (local < 0) return 0;
  const p = Number.isFinite(r.period) ? local % r.period : local;
  return EASE.inOut(clamp((p - i * r.stagger) / r.dur));
}

/**
 * Kinetic typography label. Every glyph sits in its own window with an identical copy below it;
 * rolling a letter slides the copy up into place (seamless, so it can repeat). Idle: a slow
 * staggered wave every few seconds. Hover: one wave right away. Active: a continuous ticker wave.
 * Changing the text sends the old letters out the top and lands the new ones from below.
 * Everything is a pure function of the clock t, like the rest of the site.
 */
export function KineticLabel({ text, t, active, hoverAt }: { text: string; t: number; active: boolean; hoverAt: number }) {
  const s = useRef({ text, from: "", at: -100, mode: active, modeAt: 0 });
  if (s.current.text !== text) s.current = { ...s.current, text, from: s.current.text, at: t };
  if (s.current.mode !== active) s.current = { ...s.current, mode: active, modeAt: t };

  const swapK = (i: number) => EASE.land(clamp((t - s.current.at - i * SWAP.stagger) / SWAP.dur));
  const swapping = t - s.current.at < SWAP.dur + SWAP.stagger * 12;
  const hovering = t - hoverAt < HOVER.dur + HOVER.stagger * 12;

  const letter = (ch: string, i: number, y: number, key: string, extra?: React.CSSProperties) => (
    <span key={key} className="kt-cell" style={extra}>
      <span className="kt-col" style={{ transform: `translate3d(0,${-y * 50}%,0)` }}>
        <span>{ch}</span>
        <span>{ch}</span>
      </span>
    </span>
  );

  const chars = text.split("");
  return (
    <span className="kt" aria-hidden="true">
      {chars.map((ch, i) => {
        if (swapping) {
          const k = swapK(i);
          return letter(ch, i, 0, `n${i}${ch}`, { transform: `translate3d(0,${(1 - k) * 110}%,0)`, opacity: Math.min(1, k * 1.6) });
        }
        const r = hovering ? roll(t, i, HOVER, hoverAt) : roll(t, i, active ? ACTIVE : IDLE, s.current.modeAt);
        return letter(ch, i, r >= 1 ? 0 : r, `n${i}${ch}`);
      })}
      {swapping && (
        <span className="kt-old">
          {s.current.from.split("").map((ch, i) => {
            const k = swapK(i);
            return letter(ch, i, 0, `o${i}${ch}`, { transform: `translate3d(0,${-k * 110}%,0)`, opacity: 1 - k });
          })}
        </span>
      )}
    </span>
  );
}
