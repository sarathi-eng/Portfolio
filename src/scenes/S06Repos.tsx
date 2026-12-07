import { repoEngine as R } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { alpha } from "@/motion/color";
import { Camera, Chip, Kicker, body, title, type SceneProps } from "@/motion/kit";
import { arc, enter, exit, interp, press, rise } from "@/motion/motion";

const HOT = 7; // the tile that hits a merge collision
const T = { conflict: 100, diff: 122, dispatch: 140, travel: [146, 182] as const, merged: 186, cron: 204 };

function geo(portrait: boolean) {
  return portrait
    ? { W: 960, H: 1180, cols: 3, tw: 300, th: 88, gx: 30, gy: 20, stepsX: 0, stepsY: 690, stepsW: 960, stepH: 76, cronY: 1030 }
    : { W: 1700, H: 430, cols: 6, tw: 160, th: 96, gx: 18, gy: 18, stepsX: 1150, stepsY: 0, stepsW: 550, stepH: 76, cronY: 360 };
}

export function S06Repos({ f, dur, portrait }: SceneProps) {
  const g = geo(portrait);
  const out = dur - 8;
  const tile = (i: number) => ({ x: (i % g.cols) * (g.tw + g.gx), y: Math.floor(i / g.cols) * (g.th + g.gy) });
  const hot = tile(HOT);
  const stepAt = [T.conflict + 2, T.diff, T.dispatch, T.merged];
  const origin = { x: g.stepsX + 12, y: g.stepsY + 2 * g.stepH + g.stepH / 2 - 6 };
  const target = { x: hot.x + g.tw / 2, y: hot.y + g.th / 2 };
  const tt = interp(f, T.travel[0], T.travel[1], 0, 1, EASE.inOut);
  const tok = arc(tt, origin.x, origin.y, target.x, target.y, portrait ? -0.25 : 0.2);
  const tokOn = enter(f, T.dispatch, D.quick) * (1 - interp(f, T.merged, T.merged + D.quick, 0, 1, EASE.in));
  const mainOut = exit(f, out, 36);

  return (
    <Camera f={f} dur={dur} push={0.03}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: portrait ? 72 : 64 }}>
        <div style={{ width: portrait ? 940 : 1700, display: "flex", flexDirection: "column", gap: 28 }}>
          <Kicker f={f} dur={dur} index="04">Featured project · {R.count}+ repos</Kicker>
          <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", justifyContent: "space-between", alignItems: portrait ? "flex-start" : "flex-end", gap: portrait ? 28 : 60 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 style={{ ...title(portrait ? 112 : 84), whiteSpace: portrait ? "normal" : "nowrap", ...rise(f, { at: 6, out: out - 6 }) }}>{R.name}</h2>
              <p style={{ ...body(portrait ? 38 : 34), color: C.ink, ...rise(f, { at: 12, out: out - 4 }) }}>{R.tagline}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: portrait ? 940 : 600 }}>
              <p style={{ ...body(portrait ? 30 : 23), ...rise(f, { at: 18, out: out - 2 }) }}>{R.pitch}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {R.stack.map((s, i) => <Chip key={s} style={rise(f, { at: 22 + i * D.offset, out, dist: 20 })}>{s}</Chip>)}
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: "relative", width: g.W, height: g.H, opacity: 1 - mainOut, transform: `translate3d(0,${-mainOut * 40}px,0)` }}>
          {Array.from({ length: R.count }, (_, i) => {
            const p = tile(i);
            const a = enter(f, 30 + i * 1.5, 24, EASE.land);
            const isHot = i === HOT;
            const st = !isHot || f < T.conflict ? "ok" : f < T.diff ? "conflict" : f < T.dispatch ? "diff" : f < T.merged ? "resolving" : "merged";
            const shake = isHot && f >= T.conflict && f < T.conflict + 16 ? Math.sin((f - T.conflict) * 1.7) * 8 * (1 - (f - T.conflict) / 16) : 0;
            const land = isHot && f >= T.merged ? 1 + 0.06 * (1 - enter(f, T.merged, D.standard, EASE.out)) : 1;
            const col = st === "ok" || st === "merged" ? C.ok : st === "resolving" ? C.accent : C.err;
            const label = { ok: "synced", conflict: "merge conflict", diff: "isolating diff", resolving: "resolving…", merged: "PR merged" }[st];
            return (
              <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: g.tw, height: g.th, borderRadius: 10, background: isHot && st !== "ok" ? alpha(col, 0.08) : C.panel, border: `1.5px ${st === "diff" ? "dashed" : "solid"} ${isHot && st !== "ok" ? col : C.line}`, padding: "14px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: Math.min(1, a * 1.5), transform: `translate3d(${shake}px,${(1 - a) * 24}px,0) scale(${land * (isHot ? press(f, T.travel[1]) : 1)})` }}>
                <span style={{ fontFamily: FONT.mono, fontSize: portrait ? 22 : 18, color: C.dim }}>repo {String(i + 1).padStart(2, "0")}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: FONT.mono, fontSize: portrait ? 20 : 15, color: isHot && st !== "ok" ? col : C.faint, whiteSpace: "nowrap" }}>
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
                <span style={{ fontFamily: FONT.mono, fontSize: portrait ? 24 : 20, color: lit > 0.5 ? (i === 3 ? C.ok : C.accent) : C.faint }}>0{i + 1}</span>
                <span style={{ fontFamily: FONT.display, fontSize: portrait ? 34 : 28, fontWeight: 550, letterSpacing: "-0.01em", color: lit > 0.5 ? C.ink : C.faint, transform: `translate3d(${lit * 6}px,0,0)` }}>{s}</span>
              </div>
            );
          })}

          {tokOn > 0 && (
            <div style={{ position: "absolute", left: tok.x, top: tok.y, transform: "translate(-50%,-50%)", opacity: tokOn, fontFamily: FONT.mono, fontSize: portrait ? 22 : 17, color: C.bg, background: C.accent, borderRadius: 999, padding: "6px 14px", whiteSpace: "nowrap" }}>
              subagent
            </div>
          )}

          <div style={{ position: "absolute", left: 0, top: g.cronY, width: g.W, display: "flex", alignItems: "center", gap: 24, paddingTop: 22, borderTop: `1.5px solid ${C.line}`, ...rise(f, { at: T.cron, out: out - 2, dist: 24 }) }}>
            <svg width="34" height="34" viewBox="0 0 34 34" style={{ flex: "none" }}>
              <circle cx="17" cy="17" r="15" fill="none" stroke={C.lineHi} strokeWidth="2" />
              <line x1="17" y1="17" x2="17" y2="6" stroke={C.ink} strokeWidth="2" transform={`rotate(${interp(f, T.cron, dur, 0, 360, EASE.inOut)} 17 17)`} />
            </svg>
            <span style={{ fontFamily: FONT.mono, fontSize: portrait ? 30 : 24, color: C.accent, whiteSpace: "nowrap" }}>{R.cron.time}</span>
            <span style={{ ...body(portrait ? 28 : 22) }}>{R.cron.text}</span>
          </div>
        </div>
      </div>
    </Camera>
  );
}
