import { repoEngine as R } from "@/content";
import { C, EASE, FONT } from "@/motion/theme";
import { At, Backdrop, Camera, Chip, body, focus, mono, title, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn } from "@/motion/motion";
import { CONFLICT, CRON, DIFF_AT, DISPATCH, ARRIVE, ZERO, Repo3D } from "./Repo3D";

/* Merge river (three.js): 18 repo branches flow into one `main` trunk. Three strands collide and
   knot — main counts the open conflicts. The engine boxes the knot (isolated diff), sends a
   subagent down each knotted strand; each unties and merges green. At zero a green pulse runs down
   main and the 3D camera rises. Drag to orbit, hover a repo to light its branch. */
function geo(portrait: boolean) {
  return portrait
    ? { rc: { x: 0, y: -380 }, r: 350, ry: 370, core: 230, col: { x: 0, y: 470, w: 940 }, cw: 1040, ch: 940 }
    : { rc: { x: -390, y: 20 }, r: 420, ry: 350, core: 230, col: { x: 500, y: 20, w: 640 }, cw: 1120, ch: 1040 };
}

/** Size of the 3D view for a layout (used to build it ahead of time). */
export const repoCanvas = (portrait: boolean) => { const g = geo(portrait); return { w: g.cw, h: g.ch }; };

export function S06Repos({ f, t, dur, portrait }: SceneProps) {
  const g = geo(portrait);
  const keys: CamKey[] = [
    { at: 0, ...focus(g.rc.x, g.rc.y, 1.45) },
    { at: 92, s: 1.0, x: 0, y: 0 },
    { at: DISPATCH - 6, ...focus(portrait ? 0 : -60, portrait ? -120 : 10, 1.05) },
    { at: ZERO + 4, ...focus(portrait ? 0 : -60, portrait ? -120 : 10, 1.06) },
    { at: ZERO + 70, s: 0.95, x: 0, y: 0 },
    { at: dur - 36 }, { at: dur, s: 1.3, b: 18, o: 0, ease: EASE.in },
  ];

  const stepAt = [CONFLICT[0] + 4, DIFF_AT, DISPATCH, ARRIVE[0]];
  const step = stepAt.filter((s) => f >= s).length - 1;

  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow={f >= ZERO ? "#CFEBD9" : "#FFD3C0"} />
      <Camera f={f} t={t} keys={keys}>
        {/* the engine, in 3D */}
        <At x={g.rc.x} y={g.rc.y}>
          <Repo3D f={f} t={t} w={g.cw} h={g.ch} />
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
