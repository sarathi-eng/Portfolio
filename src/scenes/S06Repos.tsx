import { repoEngine as R } from "@/content";
import { C, D, EASE, FONT, GRAD } from "@/motion/theme";
import { alpha } from "@/motion/color";
import { lerp } from "@/motion/ease";
import { At, Backdrop, Camera, Chip, body, focus, mono, title, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn, interp, press } from "@/motion/motion";

/* The engine is the core; 18 repos orbit it, synced by packets along the spokes. Three collide —
   the core counts the open conflicts. It isolates the diff, then sends a subagent down each spoke;
   each repo merges green. At zero a green wave clears the ring and the camera pulls back. */
const HOT = [2, 8, 14];
const CONFLICT = [96, 104, 112];
const DIFF_AT = 136, DISPATCH = 186;
const ARRIVE = [222, 258, 294];
const LEG = 30;
const ZERO = ARRIVE[2] + 14;
const CRON = ZERO + 36;

function geo(portrait: boolean) {
  return portrait
    ? { rc: { x: 0, y: -380 }, r: 350, ry: 370, core: 230, col: { x: 0, y: 470, w: 940 } }
    : { rc: { x: -390, y: 20 }, r: 420, ry: 350, core: 230, col: { x: 500, y: 20, w: 640 } };
}

function Roll({ v, size, color }: { v: number; size: number; color: string }) {
  const base = Math.floor(v + 1e-6), frac = v - base;
  return (
    <span style={{ display: "inline-block", height: size, overflow: "hidden", lineHeight: `${size}px`, fontVariantNumeric: "tabular-nums", color }}>
      <span style={{ display: "flex", flexDirection: "column", transform: `translate3d(0,${-frac * size}px,0)` }}><span>{base}</span><span>{base + 1}</span></span>
    </span>
  );
}

export function S06Repos({ f, t, dur, portrait }: SceneProps) {
  const g = geo(portrait);
  const rot = -90 + f * 0.025; // the ring turns slowly, always
  const pos = (i: number, rr = g.r) => {
    const a = ((rot + (i * 360) / R.count) * Math.PI) / 180;
    return { x: g.rc.x + Math.cos(a) * rr, y: g.rc.y + Math.sin(a) * rr * (g.ry / g.r) };
  };
  const coreR = g.core / 2;

  const keys: CamKey[] = [
    { at: 0, ...focus(g.rc.x, g.rc.y, 1.45) },
    { at: 92, s: 1.0, x: 0, y: 0 },
    { at: DISPATCH - 6, ...focus(portrait ? 0 : -60, portrait ? -120 : 10, 1.05) },
    { at: ZERO + 4, ...focus(portrait ? 0 : -60, portrait ? -120 : 10, 1.06) },
    { at: ZERO + 70, s: 0.95, x: 0, y: 0 },
    { at: dur - 36 }, { at: dur, s: 1.3, b: 18, o: 0, ease: EASE.in },
  ];

  const state = (i: number) => {
    const j = HOT.indexOf(i);
    if (j < 0 || f < CONFLICT[j]) return "ok";
    if (f < DIFF_AT) return "conflict";
    if (f < ARRIVE[j] - LEG) return "diff";
    if (f < ARRIVE[j]) return "resolving";
    return "merged";
  };
  const conflicts = HOT.reduce((sum, _, j) => sum + interp(f, CONFLICT[j], CONFLICT[j] + 14, 0, 1, EASE.out) - interp(f, ARRIVE[j], ARRIVE[j] + 20, 0, 1, EASE.out), 0);
  const clear = enter(f, ZERO, D.standard, EASE.land);
  const stepAt = [CONFLICT[0] + 4, DIFF_AT, DISPATCH, ARRIVE[0]];
  const step = stepAt.filter((s) => f >= s).length - 1;
  const wave = interp(f, ZERO, ZERO + 50, 0, 1, EASE.out);

  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow={f >= ZERO ? "#CFEBD9" : "#FFD3C0"} />
      <Camera f={f} t={t} keys={keys}>
        {/* spokes, sync packets, subagents */}
        <svg width="2400" height="2400" viewBox="-1200 -1200 2400 2400" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -1200, marginTop: -1200, overflow: "visible" }}>
          <ellipse cx={g.rc.x} cy={g.rc.y} rx={g.r} ry={g.ry} fill="none" stroke="rgba(22,20,18,0.07)" strokeWidth={1.5} strokeDasharray="4 8" opacity={enter(f, 6, 30)} />
          {Array.from({ length: R.count }, (_, i) => {
            const k = enter(f, 10 + i * 1.4, 26, EASE.inOut);
            const a = pos(i, coreR + 8), b = pos(i, g.r - 34);
            const st = state(i);
            const hot = st === "conflict" || st === "diff";
            const col = hot ? C.err : st === "resolving" ? C.accent : st === "merged" ? C.ok : "rgba(22,20,18,0.2)";
            const px = (u: number) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) });
            const j = HOT.indexOf(i);
            const pk = px((t * 0.35 + i * 0.137) % 1);
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={lerp(a.x, b.x, k)} y2={lerp(a.y, b.y, k)} stroke={col} strokeWidth={hot ? 2.4 : 1.6} strokeDasharray={st === "diff" ? "6 6" : undefined} />
                {k >= 1 && st === "ok" && <circle cx={pk.x} cy={pk.y} r={3.5} fill="rgba(22,20,18,0.35)" />}
                {j >= 0 && f >= ARRIVE[j] - LEG && f < ARRIVE[j] + 2 && (() => {
                  const u = interp(f, ARRIVE[j] - LEG, ARRIVE[j], 0, 1, EASE.hand);
                  const p = px(u);
                  return <circle cx={p.x} cy={p.y} r={11} fill={C.accent} stroke="#fff" strokeWidth={3} />;
                })()}
              </g>
            );
          })}
          {wave > 0 && wave < 1 && <circle cx={g.rc.x} cy={g.rc.y} r={lerp(coreR, g.ry + 140, wave)} fill="none" stroke={C.ok} strokeWidth={3} opacity={1 - wave} />}
        </svg>

        {/* repos */}
        {Array.from({ length: R.count }, (_, i) => {
          const p = pos(i);
          const a = enter(f, 18 + i * 1.4, 26, EASE.land);
          const st = state(i);
          const j = HOT.indexOf(i);
          const live = st !== "ok";
          const col = st === "ok" || st === "merged" ? C.ok : st === "resolving" ? C.accent : C.err;
          const shake = j >= 0 && f >= CONFLICT[j] && f < CONFLICT[j] + 16 ? Math.sin((f - CONFLICT[j]) * 1.7) * 7 * (1 - (f - CONFLICT[j]) / 16) : 0;
          const land = j >= 0 && f >= ARRIVE[j] ? 1 + 0.1 * (1 - enter(f, ARRIVE[j], D.standard, EASE.out)) : 1;
          return (
            <At key={i} x={p.x + shake} y={p.y}>
              <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 16px", borderRadius: 999, background: live ? alpha(col, 0.1) : C.card, border: `1.5px ${st === "diff" ? "dashed" : "solid"} ${live ? col : f >= ZERO ? alpha(C.ok, 0.45 * clear) : C.line}`, boxShadow: live ? "none" : "0 10px 22px -12px rgba(60,35,15,0.3)", opacity: Math.min(1, Math.max(0, a) * 1.5), transform: `scale(${(0.6 + 0.4 * a) * land * (j >= 0 ? press(f, ARRIVE[j]) : 1)})` }}>
                <span style={{ width: 9, height: 9, borderRadius: 9, background: col, flex: "none" }} />
                <span style={{ ...mono(17, C.ink), whiteSpace: "nowrap" }}>{st === "merged" ? "✓ " : ""}repo {String(i + 1).padStart(2, "0")}</span>
              </div>
            </At>
          );
        })}

        {/* the engine core */}
        <At x={g.rc.x} y={g.rc.y}>
          <div style={{ width: g.core, height: g.core, borderRadius: "50%", background: f >= ZERO ? C.card : C.dark, boxShadow: f >= ZERO ? `0 0 0 ${10 * clear}px ${alpha(C.ok, 0.12)}, 0 30px 60px -20px rgba(60,35,15,0.35)` : "0 30px 60px -20px rgba(20,10,5,0.55)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, ...focusIn(f, 0, { blur: 10, s: 0.6, y: 0, len: 34 }) }}>
            <span style={{ ...mono(14, f >= ZERO ? C.dim : "rgba(255,255,255,0.55)"), letterSpacing: "0.12em" }}>{f >= ZERO ? "ALL CLEAR" : "OPEN CONFLICTS"}</span>
            <span style={{ ...title(84, 600), display: "inline-flex" }}><Roll v={Math.max(0, conflicts)} size={84} color={conflicts > 0.5 ? "#FF6A5E" : f >= ZERO ? C.ok : "#fff"} /></span>
            <span style={{ width: 34, height: 4, borderRadius: 4, background: GRAD.brand, opacity: f >= ZERO ? 0 : 1 }} />
          </div>
        </At>

        {/* narration column */}
        <At x={g.col.x} y={g.col.y}>
          <div style={{ width: g.col.w, display: "flex", flexDirection: "column", alignItems: portrait ? "center" : "flex-start", textAlign: portrait ? "center" : "left", gap: 18 }}>
            <h2 style={{ ...title(portrait ? 76 : 64), ...focusIn(f, 64, { blur: 12, y: 30 }) }}>{R.name}</h2>
            <p style={{ ...body(portrait ? 30 : 26), ...focusIn(f, 72, { blur: 8, y: 20 }) }}>{R.pitch}</p>
            <div style={{ display: "flex", gap: 10, ...focusIn(f, 78, { blur: 6, y: 16 }) }}>{R.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 14, alignItems: portrait ? "center" : "flex-start" }}>
              {R.steps.map((s, i) => {
                const lit = enter(f, stepAt[i], 18, EASE.out);
                const cur = i === step && f < ZERO;
                return (
                  <div key={s} style={{ display: "flex", alignItems: "center", gap: 16, height: 52, opacity: 0.35 + 0.65 * lit, transform: `translate3d(${cur ? 10 : 0}px,0,0)`, transition: "none", ...focusIn(f, 84 + i * 4, { blur: 6, y: 12 }) }}>
                    <span style={{ width: 32, height: 32, borderRadius: 10, flex: "none", background: lit > 0.5 ? (i === 3 ? C.ok : C.accent) : C.well, display: "flex", alignItems: "center", justifyContent: "center", ...mono(15, lit > 0.5 ? "#fff" : C.faint), transform: `scale(${1 + 0.15 * Math.sin(Math.PI * lit)})` }}>{i + 1}</span>
                    <span style={{ fontFamily: FONT.display, fontSize: portrait ? 32 : 30, fontWeight: cur ? 600 : 500, color: C.ink, letterSpacing: "-0.015em" }}>{s}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8, ...focusIn(f, CRON, { blur: 8, y: 12 }) }}>
              <svg width="30" height="30" viewBox="0 0 34 34" style={{ flex: "none" }}><circle cx="17" cy="17" r="15" fill="none" stroke={C.lineHi} strokeWidth="2" /><line x1="17" y1="17" x2="17" y2="6" stroke={C.ink} strokeWidth="2" transform={`rotate(${(t * 30) % 360} 17 17)`} /></svg>
              <span style={{ ...mono(19, C.accent), whiteSpace: "nowrap" }}>{R.cron.time}</span>
              <span style={body(19)}>daily sitemap → Google Indexing API</span>
            </div>
          </div>
        </At>
      </Camera>
    </>
  );
}
