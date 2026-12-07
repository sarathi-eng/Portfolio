import { repoEngine as R } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { alpha } from "@/motion/color";
import { Camera, Chip, Kicker, body, title, type SceneProps } from "@/motion/kit";
import { arc, enter, exit, interp, press, rise } from "@/motion/motion";

/* Story: three repos hit merge collisions, the open-conflict counter climbs to 3, the camera
   pushes in while a subagent resolves each one. When the counter drops back to zero the
   camera pulls back and we finally see the whole board clear. */
const HOT = [7, 10, 15];
const CONFLICT = [100, 108, 116];
const ARRIVE = [178, 210, 242];
const MERGED = ARRIVE.map((a) => a + 4);
const DIFF_AT = 130, DISPATCH = 146;
const ZERO = MERGED[2] + 20; // counter reaches 0
const T = { pushIn: [88, 148], pullBack: [ZERO + 4, ZERO + 76], clear: ZERO, cron: ZERO + 34 };

function geo(portrait: boolean) {
  return portrait
    ? { W: 960, H: 1020, cols: 3, tw: 300, th: 72, gx: 30, gy: 16, gridY: 76, stepsX: 0, stepsY: 620, stepsW: 960, stepH: 64, cronY: 900, counter: { x: 0, y: 0 }, origin: "540px 1180px" }
    : { W: 1700, H: 480, cols: 6, tw: 160, th: 96, gx: 18, gy: 18, gridY: 0, stepsX: 1150, stepsY: 96, stepsW: 550, stepH: 72, cronY: 420, counter: { x: 1150, y: 0 }, origin: "960px 690px" };
}

/** Rolling integer: the digits roll through fractional values, never jump. */
function Roll({ v, size, color }: { v: number; size: number; color: string }) {
  const base = Math.floor(v + 1e-6), frac = v - base;
  return (
    <span style={{ display: "inline-block", height: size, overflow: "hidden", lineHeight: `${size}px`, fontVariantNumeric: "tabular-nums", color }}>
      <span style={{ display: "flex", flexDirection: "column", transform: `translate3d(0,${-frac * size}px,0)` }}>
        <span>{base}</span>
        <span>{base + 1}</span>
      </span>
    </span>
  );
}

export function S06Repos({ f, t, dur, portrait }: SceneProps) {
  const g = geo(portrait);
  const out = dur - 8;
  const tile = (i: number) => ({ x: (i % g.cols) * (g.tw + g.gx), y: g.gridY + Math.floor(i / g.cols) * (g.th + g.gy) });
  const stepAt = [CONFLICT[0] + 2, DIFF_AT, DISPATCH, MERGED[0]];
  const origin = { x: g.stepsX + 12, y: g.stepsY + 2 * g.stepH + g.stepH / 2 - 6 };
  const centres = HOT.map((i) => ({ x: tile(i).x + g.tw / 2, y: tile(i).y + g.th / 2 }));

  // subagent token: origin → A → B → C, arcing, dwelling a beat on each
  const legs = [
    { a: DISPATCH, b: ARRIVE[0], from: origin, to: centres[0] },
    { a: MERGED[0], b: ARRIVE[1], from: centres[0], to: centres[1] },
    { a: MERGED[1], b: ARRIVE[2], from: centres[1], to: centres[2] },
  ];
  let tok = origin;
  legs.forEach((l, i) => {
    if (f >= l.a) tok = arc(interp(f, l.a, l.b, 0, 1, EASE.hand), l.from.x, l.from.y, l.to.x, l.to.y, i % 2 ? -0.2 : 0.2);
  });
  const tokOn = enter(f, DISPATCH - 6, D.quick) * (1 - interp(f, MERGED[2] + 2, MERGED[2] + 14, 0, 1, EASE.in));
  const tokScale = ARRIVE.reduce((s, a) => s * press(f, a), 1);

  const conflicts = HOT.reduce((sum, _, j) => sum + interp(f, CONFLICT[j], CONFLICT[j] + 14, 0, 1, EASE.out) - interp(f, MERGED[j], MERGED[j] + 20, 0, 1, EASE.out), 0);
  const clear = enter(f, T.clear, D.standard);

  const zoom = interp(f, T.pushIn[0], T.pushIn[1], 1, 1.08, EASE.inOut) * interp(f, T.pullBack[0], T.pullBack[1], 1, 0.94 / 1.08, EASE.inOut);
  const mainOut = exit(f, out, 30);

  return (
    <Camera f={f} t={t} dur={dur} push={0} zoom={zoom} origin={g.origin}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: portrait ? 60 : 64 }}>
        <div style={{ width: portrait ? 940 : 1700, display: "flex", flexDirection: "column", gap: 26 }}>
          <Kicker f={f} dur={dur} index="04">Featured project · {R.count}+ repos</Kicker>
          <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", justifyContent: "space-between", alignItems: portrait ? "flex-start" : "flex-end", gap: portrait ? 22 : 60 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 style={{ ...title(portrait ? 96 : 84), whiteSpace: portrait ? "normal" : "nowrap", ...rise(f, { at: 6, out: out - 6 }) }}>{R.name}</h2>
              <p style={{ ...body(portrait ? 34 : 34), color: C.ink, ...rise(f, { at: 12, out: out - 4 }) }}>{R.tagline}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: portrait ? 940 : 600 }}>
              <p style={{ ...body(portrait ? 26 : 23), ...rise(f, { at: 18, out: out - 2 }) }}>{R.pitch}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {R.stack.map((s, i) => <Chip key={s} style={rise(f, { at: 22 + i * D.offset, out, dist: 20 })}>{s}</Chip>)}
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: "relative", width: g.W, height: g.H, opacity: 1 - mainOut, transform: `translate3d(0,${-mainOut * 40}px,0)` }}>
          {/* open-conflict counter */}
          <div style={{ position: "absolute", left: g.counter.x, top: g.counter.y, display: "flex", alignItems: "center", gap: 18, fontFamily: FONT.mono, fontSize: portrait ? 22 : 18, letterSpacing: "0.06em", textTransform: "uppercase", color: C.dim, ...rise(f, { at: 44, out: out - 4, dist: 20 }) }}>
            <span>Open conflicts</span>
            <span style={{ ...title(portrait ? 52 : 48), display: "inline-flex" }}>
              <Roll v={Math.max(0, conflicts)} size={portrait ? 52 : 48} color={conflicts > 0.5 ? C.err : f >= T.clear ? C.ok : C.ink} />
            </span>
            <span style={{ color: C.ok, opacity: clear, transform: `translate3d(${(1 - clear) * 16}px,0,0)` }}>all clear</span>
          </div>

          {Array.from({ length: R.count }, (_, i) => {
            const p = tile(i);
            const a = enter(f, 30 + i * 1.5, 24, EASE.land);
            const j = HOT.indexOf(i);
            const st = j < 0 || f < CONFLICT[j] ? "ok" : f < DIFF_AT ? "conflict" : f < ARRIVE[j] - 28 ? "diff" : f < MERGED[j] ? "resolving" : "merged";
            const live = st !== "ok";
            const shake = j >= 0 && f >= CONFLICT[j] && f < CONFLICT[j] + 16 ? Math.sin((f - CONFLICT[j]) * 1.7) * 8 * (1 - (f - CONFLICT[j]) / 16) : 0;
            const land = j >= 0 && f >= MERGED[j] ? 1 + 0.06 * (1 - enter(f, MERGED[j], D.standard, EASE.out)) : 1;
            const pr = j >= 0 ? press(f, ARRIVE[j]) : 1;
            const col = st === "ok" || st === "merged" ? C.ok : st === "resolving" ? C.accent : C.err;
            const label = { ok: "synced", conflict: "merge conflict", diff: "isolating diff", resolving: "resolving…", merged: "PR merged" }[st];
            return (
              <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: g.tw, height: g.th, borderRadius: 10, background: live ? alpha(col, 0.08) : C.panel, border: `1.5px ${st === "diff" ? "dashed" : "solid"} ${live ? col : f >= T.clear ? alpha(C.ok, 0.35 * clear) : C.line}`, padding: portrait ? "8px 14px" : "14px 16px", display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "space-between", opacity: Math.min(1, Math.max(0, a) * 1.5), transform: `translate3d(${shake}px,${(1 - a) * 24}px,0) scale(${land * pr})` }}>
                <span style={{ fontFamily: FONT.mono, fontSize: portrait ? 19 : 18, color: C.dim, whiteSpace: "nowrap" }}>repo {String(i + 1).padStart(2, "0")}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: FONT.mono, fontSize: portrait ? 17 : 15, color: live ? col : C.faint, whiteSpace: "nowrap" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 8, background: col, flex: "none" }} />
                  {label}
                </span>
              </div>
            );
          })}

          {R.steps.map((s, i) => {
            const lit = enter(f, stepAt[i], D.quick + 6, EASE.out);
            return (
              <div key={s} style={{ position: "absolute", left: g.stepsX, top: g.stepsY + i * g.stepH, width: g.stepsW, height: g.stepH - 12, display: "flex", alignItems: "center", gap: 20, paddingLeft: 28, ...rise(f, { at: 40 + i * D.offset, out: out - 4, dist: 24, x: true }) }}>
                <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: C.line }} />
                <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: i === 3 ? C.ok : C.accent, transformOrigin: "50% 0", transform: `scaleY(${lit})` }} />
                <span style={{ fontFamily: FONT.mono, fontSize: portrait ? 22 : 20, color: lit > 0.5 ? (i === 3 ? C.ok : C.accent) : C.faint }}>0{i + 1}</span>
                <span style={{ fontFamily: FONT.display, fontSize: portrait ? 32 : 28, fontWeight: 550, letterSpacing: "-0.01em", color: lit > 0.5 ? C.ink : C.faint, transform: `translate3d(${lit * 6}px,0,0)` }}>{s}</span>
              </div>
            );
          })}

          {tokOn > 0 && (
            <div style={{ position: "absolute", left: tok.x, top: tok.y, transform: `translate(-50%,-50%) scale(${tokScale})`, opacity: tokOn, fontFamily: FONT.mono, fontSize: portrait ? 22 : 17, color: C.bg, background: C.accent, borderRadius: 999, padding: "6px 14px", whiteSpace: "nowrap", zIndex: 3, boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }}>
              subagent
            </div>
          )}

          <div style={{ position: "absolute", left: 0, top: g.cronY, width: g.W, display: "flex", alignItems: "center", gap: 24, paddingTop: 22, borderTop: `1.5px solid ${C.line}`, ...rise(f, { at: T.cron, out: out - 2, dist: 24 }) }}>
            <svg width="34" height="34" viewBox="0 0 34 34" style={{ flex: "none" }}>
              <circle cx="17" cy="17" r="15" fill="none" stroke={C.lineHi} strokeWidth="2" />
              <line x1="17" y1="17" x2="17" y2="6" stroke={C.ink} strokeWidth="2" transform={`rotate(${(t * 30) % 360} 17 17)`} />
            </svg>
            <span style={{ fontFamily: FONT.mono, fontSize: portrait ? 28 : 24, color: C.accent, whiteSpace: "nowrap" }}>{R.cron.time}</span>
            <span style={{ ...body(portrait ? 26 : 22) }}>{R.cron.text}</span>
          </div>
        </div>
      </div>
    </Camera>
  );
}
