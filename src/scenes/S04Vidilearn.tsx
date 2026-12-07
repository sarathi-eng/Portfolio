import { vidilearn as V } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { Camera, Chip, Kicker, body, title, type SceneProps } from "@/motion/kit";
import { enter, exit, interp, rise } from "@/motion/motion";

type N = { id: string; cx: number; cy: number; w: number; h: number; t: string; s?: string; stage: number; order: number };
type E = { a: string; b: string; stage: number };

const EDGE_AT = 52, EDGE_STEP = 24, EDGE_LEN = 22, FLOW_AT = 186;

function layout(portrait: boolean): { W: number; H: number; nodes: N[] } {
  const p = V.pipeline;
  if (!portrait) {
    return {
      W: 1700, H: 500,
      nodes: [
        ...V.sources.map((t, i) => ({ id: `src${i}`, cx: 115, cy: 62 + i * 125, w: 230, h: 76, t, stage: -1, order: i })),
        { id: "extract", cx: 430, cy: 250, w: 230, h: 110, t: p.extract[0], s: p.extract[1], stage: 0, order: 0 },
        { id: "sparse", cx: 740, cy: 150, w: 240, h: 100, t: p.sparse[0], s: p.sparse[1], stage: 1, order: 0 },
        { id: "dense", cx: 740, cy: 350, w: 240, h: 100, t: p.dense[0], s: p.dense[1], stage: 1, order: 1 },
        { id: "fuse", cx: 1020, cy: 250, w: 160, h: 100, t: p.fuse[0], s: p.fuse[1], stage: 2, order: 0 },
        { id: "rerank", cx: 1300, cy: 250, w: 250, h: 130, t: p.rerank[0], s: p.rerank[1], stage: 3, order: 0 },
        { id: "serve", cx: 1590, cy: 250, w: 220, h: 130, t: p.serve[0], s: p.serve[1], stage: 4, order: 0 },
      ],
    };
  }
  return {
    W: 960, H: 1340,
    nodes: [
      ...V.sources.map((t, i) => ({ id: `src${i}`, cx: 112 + i * 245, cy: 50, w: 225, h: 96, t, stage: -1, order: i })),
      { id: "extract", cx: 480, cy: 310, w: 460, h: 110, t: p.extract[0], s: p.extract[1], stage: 0, order: 0 },
      { id: "sparse", cx: 235, cy: 550, w: 430, h: 100, t: p.sparse[0], s: p.sparse[1], stage: 1, order: 0 },
      { id: "dense", cx: 725, cy: 550, w: 430, h: 100, t: p.dense[0], s: p.dense[1], stage: 1, order: 1 },
      { id: "fuse", cx: 480, cy: 780, w: 320, h: 100, t: p.fuse[0], s: p.fuse[1], stage: 2, order: 0 },
      { id: "rerank", cx: 480, cy: 1010, w: 640, h: 130, t: p.rerank[0], s: p.rerank[1], stage: 3, order: 0 },
      { id: "serve", cx: 480, cy: 1250, w: 520, h: 130, t: p.serve[0], s: p.serve[1], stage: 4, order: 0 },
    ],
  };
}

const EDGES: E[] = [
  ...[0, 1, 2, 3].map((i) => ({ a: `src${i}`, b: "extract", stage: 0 })),
  { a: "extract", b: "sparse", stage: 1 },
  { a: "extract", b: "dense", stage: 1 },
  { a: "sparse", b: "fuse", stage: 2 },
  { a: "dense", b: "fuse", stage: 2 },
  { a: "fuse", b: "rerank", stage: 3 },
  { a: "rerank", b: "serve", stage: 4 },
];

function curve(A: N, B: N, portrait: boolean) {
  if (!portrait) {
    const x0 = A.cx + A.w / 2, y0 = A.cy, x1 = B.cx - B.w / 2, y1 = B.cy, m = (x0 + x1) / 2;
    return [x0, y0, m, y0, m, y1, x1, y1];
  }
  const x0 = A.cx, y0 = A.cy + A.h / 2, x1 = B.cx, y1 = B.cy - B.h / 2, m = (y0 + y1) / 2;
  return [x0, y0, x0, m, x1, m, x1, y1];
}
function cubic(c: number[], t: number) {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return { x: k[0] * c[0] + k[1] * c[2] + k[2] * c[4] + k[3] * c[6], y: k[0] * c[1] + k[1] * c[3] + k[2] * c[5] + k[3] * c[7] };
}
const cyc = (v: number, n: number) => ((v % n) + n) % n;

export function S04Vidilearn({ f, dur, portrait }: SceneProps) {
  const { W, H, nodes } = layout(portrait);
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const out = dur - 8;
  const flowOn = enter(f, FLOW_AT, D.quick) * (1 - exit(f, out - 20, 20));
  const P = (f - FLOW_AT) / 26;
  const diagramOut = exit(f, out, 36);

  return (
    <Camera f={f} dur={dur} push={0.03} panX={portrait ? 0 : -24}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: portrait ? 72 : 60 }}>
        <div style={{ width: portrait ? 940 : 1700, display: "flex", flexDirection: "column", gap: portrait ? 32 : 28 }}>
          <Kicker f={f} dur={dur} index="03">Featured project</Kicker>
          <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", justifyContent: "space-between", alignItems: portrait ? "flex-start" : "flex-end", gap: portrait ? 28 : 60 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 style={{ ...title(portrait ? 128 : 112), ...rise(f, { at: 6, out: out - 6 }) }}>{V.name}</h2>
              <p style={{ ...body(portrait ? 38 : 34), color: C.ink, ...rise(f, { at: 12, out: out - 4 }) }}>{V.tagline}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: portrait ? 940 : 620 }}>
              <p style={{ ...body(portrait ? 30 : 23), ...rise(f, { at: 18, out: out - 2 }) }}>{V.pitch}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {[...V.stack, V.npm].map((s, i) => (
                  <Chip key={s} style={{ ...rise(f, { at: 22 + i * D.offset, out, dist: 20 }), ...(i === V.stack.length ? { color: C.accent, borderColor: C.accent } : {}) }}>{s}</Chip>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: "relative", width: W, height: H, opacity: 1 - diagramOut, transform: `translate3d(0,${-diagramOut * 40}px,0)` }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {EDGES.map((e, i) => {
              const c = curve(byId[e.a], byId[e.b], portrait);
              const at = EDGE_AT + e.stage * EDGE_STEP + (e.stage === 0 ? byId[e.a].order * 2 : 0);
              const p = interp(f, at, at + EDGE_LEN, 0, 1, EASE.inOut);
              return (
                <path key={i} d={`M${c[0]} ${c[1]}C${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]}`} pathLength={1} fill="none" stroke={C.lineHi} strokeWidth={2} strokeDasharray="1 1" strokeDashoffset={1 - p} />
              );
            })}
            {flowOn > 0 &&
              EDGES.map((e, i) => {
                const t = cyc(P - e.stage, 6);
                if (t >= 1) return null;
                const pt = cubic(curve(byId[e.a], byId[e.b], portrait), EASE.inOut(t));
                return <circle key={`p${i}`} cx={pt.x} cy={pt.y} r={7} fill={C.accent} opacity={flowOn} />;
              })}
          </svg>
          {nodes.map((n) => {
            const at = n.stage < 0 ? 40 + n.order * D.offset : EDGE_AT + n.stage * EDGE_STEP + 10 + n.order * D.offset;
            const a = enter(f, at, D.standard, EASE.land);
            const hot = flowOn > 0 && n.stage >= 0 && cyc(P - n.stage - 1, 6) < 0.6;
            const s = (0.9 + 0.1 * a) * (hot ? 1 - 0.04 * Math.sin(Math.PI * (cyc(P - n.stage - 1, 6) / 0.6)) : 1);
            return (
              <div key={n.id} style={{ position: "absolute", left: n.cx - n.w / 2, top: n.cy - n.h / 2, width: n.w, height: n.h, opacity: Math.min(1, a * 1.5), transform: `scale(${s})`, border: `1.5px solid ${hot ? C.accent : C.lineHi}`, background: C.panel, borderRadius: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 14px", textAlign: "center" }}>
                <div style={{ fontFamily: n.s ? FONT.display : FONT.mono, fontSize: n.s ? (portrait ? 30 : 25) : portrait ? 22 : 20, fontWeight: n.s ? 600 : 400, color: n.s ? C.ink : C.dim, letterSpacing: n.s ? "-0.01em" : "0.02em", lineHeight: 1.2 }}>{n.t}</div>
                {n.s && <div style={{ fontFamily: FONT.mono, fontSize: portrait ? 20 : 16, color: hot ? C.accent : C.dim }}>{n.s}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </Camera>
  );
}
