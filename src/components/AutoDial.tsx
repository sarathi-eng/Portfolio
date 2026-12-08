"use client";

import { useRef } from "react";
import { EASE } from "@/motion/theme";
import { clamp } from "@/motion/ease";

const SIZE = 104, C = SIZE / 2;
const R_TEXT = 33, R_RING = 47;
const SWAP = 0.55; // s

/**
 * Autoscroll dial — a spinning record of the site. The label runs round a circle (kinetic type):
 * it spins while autoscroll plays, drifts while paused, and whips round on hover. The outer ring
 * fills with progress through the story and carries one tick per scene. The centre is the
 * play/pause control. When the label changes, the old ring of text flies outward and fades while
 * the new one lands from inside with a slight overshoot.
 */
export function AutoDial({ t, progress, ticks, auto, atEnd, show, onClick }: {
  t: number; progress: number; ticks: number[]; auto: boolean; atEnd: boolean; show: boolean; onClick: () => void;
}) {
  const s = useRef({ last: t, rot: 0, speed: 0, hover: false, text: "", from: "", at: -10 });
  const st = s.current;
  const dt = clamp(t - st.last, 0, 0.1);
  st.last = t;
  const want = st.hover ? 150 : auto ? 46 : 7; // deg/s
  st.speed += (want - st.speed) * (1 - Math.exp(-dt / 0.35));
  st.rot = (st.rot + st.speed * dt) % 360;

  const text = auto ? "AUTOSCROLL • NOW PLAYING • " : atEnd ? "REPLAY • FROM THE TOP • " : "PAUSED • TAP TO PLAY • ";
  if (st.text !== text) { st.from = st.text; st.text = text; st.at = t; }
  const k = clamp((t - st.at) / SWAP);
  const kin = EASE.land(k), kout = EASE.out(k);

  const circ = 2 * Math.PI * R_TEXT;
  const ring = 2 * Math.PI * R_RING;
  const pulse = auto ? 1 + 0.035 * Math.sin(t * Math.PI * 1.6) : 1;

  const label = (str: string, scale: number, opacity: number, key: string) => (
    <g key={key} transform={`translate(${C} ${C}) scale(${scale}) rotate(${st.rot}) translate(${-C} ${-C})`} opacity={opacity}>
      <text className="dial-text">
        <textPath href="#dial-path" textLength={circ - 2} lengthAdjust="spacing">{str}</textPath>
      </text>
    </g>
  );

  return (
    <button
      className="dial"
      data-show={show ? "1" : "0"}
      data-auto={auto ? "1" : "0"}
      tabIndex={show ? 0 : -1}
      onClick={onClick}
      onPointerEnter={() => { st.hover = true; }}
      onPointerLeave={() => { st.hover = false; }}
      aria-pressed={auto}
      aria-label={auto ? "Pause autoscroll" : atEnd ? "Replay from the top" : "Play autoscroll"}
    >
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        <defs>
          <path id="dial-path" d={`M ${C} ${C} m ${-R_TEXT} 0 a ${R_TEXT} ${R_TEXT} 0 1 1 ${2 * R_TEXT} 0 a ${R_TEXT} ${R_TEXT} 0 1 1 ${-2 * R_TEXT} 0`} />
        </defs>
        {/* progress through the story, one tick per scene */}
        <circle cx={C} cy={C} r={R_RING} className="dial-track" />
        <circle cx={C} cy={C} r={R_RING} className="dial-progress" strokeDasharray={`${ring * clamp(progress)} ${ring}`} transform={`rotate(-90 ${C} ${C})`} />
        {ticks.map((p, i) => {
          const a = p * Math.PI * 2 - Math.PI / 2;
          return <circle key={i} cx={C + Math.cos(a) * R_RING} cy={C + Math.sin(a) * R_RING} r={p <= progress + 1e-4 ? 2.2 : 1.6} className={p <= progress + 1e-4 ? "dial-tick on" : "dial-tick"} />;
        })}
        {/* kinetic label on a circle */}
        {k < 1 && st.from && label(st.from, 1 + 0.28 * kout, 1 - kout, "old")}
        {label(text, 0.78 + 0.22 * kin, clamp(k * 1.6), "new")}
        {/* centre control */}
        <g transform={`translate(${C} ${C}) scale(${pulse})`}>
          <circle r={19} className="dial-core" />
          {auto
            ? <g className="dial-icon"><rect x={-5.5} y={-6.5} width={3.6} height={13} rx={1.2} /><rect x={1.9} y={-6.5} width={3.6} height={13} rx={1.2} /></g>
            : <path className="dial-icon" d="M -3.6 -7 L 7 0 L -3.6 7 Z" strokeLinejoin="round" />}
        </g>
      </svg>
    </button>
  );
}
