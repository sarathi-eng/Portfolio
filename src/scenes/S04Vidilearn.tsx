import { vidilearn as V } from "@/content";
import { C, EASE, FONT, GRAD, SHADOW } from "@/motion/theme";
import { lerp } from "@/motion/ease";
import { At, Backdrop, Camera, Chip, Cursor, body, card, focus, mono, title, type CamKey, type SceneProps, type Waypoint } from "@/motion/kit";
import { enter, exit, focusIn, interp, press } from "@/motion/motion";

/*
 * Shot A (0–130)  brand moment on orange: four blocks assemble into the mark, "Vidilearn" lands.
 * Shot B (120–392) the app panel: a hand clicks each source to ingest it — loses its place for
 *                  about a second between PDFs and DOCX — then the camera pushes into "Ingest & index".
 * Shot C (392–)   zoom-through into the retrieval pipeline; the camera dollies along it, then pulls back.
 */
const ROWS = [176, 200, 294, 316];
const RUN = 342;
const STOP_B = 352, C_AT = 394;

const PW = 600, PH = 660;
const rowTop = (i: number) => 150 + i * 92;
const BTN = { top: 150 + 4 * 92 + 12, h: 88 };

type N = { id: string; cx: number; cy: number; w: number; h: number; t: string; s: string; stage: number };
function pipe(portrait: boolean): { W: number; H: number; nodes: N[]; edges: [string, string, number][] } {
  const p = V.pipeline;
  const L: Record<string, [number, number, number, number]> = portrait
    ? { src: [450, 60, 560, 110], extract: [450, 250, 460, 110], sparse: [225, 440, 410, 110], dense: [675, 440, 410, 110], fuse: [450, 630, 320, 110], rerank: [450, 830, 640, 130], serve: [450, 1030, 520, 120] }
    : { src: [125, 220, 250, 130], extract: [420, 220, 230, 120], sparse: [710, 110, 240, 110], dense: [710, 330, 240, 110], fuse: [985, 220, 170, 110], rerank: [1265, 220, 260, 140], serve: [1545, 220, 230, 140] };
  const info: Record<string, [string, string, number]> = {
    src: ["4 sources", "YouTube · PDF · DOCX · Web", 0],
    extract: [p.extract[0], p.extract[1], 1], sparse: [p.sparse[0], p.sparse[1], 2], dense: [p.dense[0], p.dense[1], 2],
    fuse: [p.fuse[0], p.fuse[1], 3], rerank: [p.rerank[0], p.rerank[1], 4], serve: [p.serve[0], p.serve[1], 5],
  };
  const nodes = Object.keys(L).map((id) => ({ id, cx: L[id][0], cy: L[id][1], w: L[id][2], h: L[id][3], t: info[id][0], s: info[id][1], stage: info[id][2] }));
  return {
    W: portrait ? 900 : 1680, H: portrait ? 1100 : 440, nodes,
    edges: [["src", "extract", 1], ["extract", "sparse", 2], ["extract", "dense", 2], ["sparse", "fuse", 3], ["dense", "fuse", 3], ["fuse", "rerank", 4], ["rerank", "serve", 5]],
  };
}
function curve(A: N, B: N, portrait: boolean) {
  if (!portrait) { const x0 = A.cx + A.w / 2, y0 = A.cy, x1 = B.cx - B.w / 2, y1 = B.cy, m = (x0 + x1) / 2; return [x0, y0, m, y0, m, y1, x1, y1]; }
  const x0 = A.cx, y0 = A.cy + A.h / 2, x1 = B.cx, y1 = B.cy - B.h / 2, m = (y0 + y1) / 2; return [x0, y0, x0, m, x1, m, x1, y1];
}
function cubic(c: number[], k: number) {
  const u = 1 - k, w = [u * u * u, 3 * u * u * k, 3 * u * k * k, k * k * k];
  return { x: w[0] * c[0] + w[1] * c[2] + w[2] * c[4] + w[3] * c[6], y: w[0] * c[1] + w[1] * c[3] + w[2] * c[5] + w[3] * c[7] };
}
const cyc = (v: number, n: number) => ((v % n) + n) % n;

function Icon({ i }: { i: number }) {
  const st = { stroke: C.ink, strokeWidth: 2, fill: "none", strokeLinejoin: "round" as const };
  return (
    <svg width="30" height="30" viewBox="0 0 30 30">
      {i === 0 && <><rect x="3" y="6" width="24" height="18" rx="5" {...st} /><path d="M13 11 L19 15 L13 19 Z" fill={C.ink} /></>}
      {(i === 1 || i === 2) && <><path d="M8 3 H18 L24 9 V27 H8 Z" {...st} /><path d="M18 3 V9 H24" {...st} /><path d={i === 1 ? "M11 16 H21 M11 20 H18" : "M11 15 H21 M11 19 H21 M11 23 H16"} {...st} /></>}
      {i === 3 && <><circle cx="15" cy="15" r="11" {...st} /><path d="M4 15 H26 M15 4 C10 9 10 21 15 26 M15 4 C20 9 20 21 15 26" {...st} /></>}
    </svg>
  );
}

export function S04Vidilearn({ f, t, dur, portrait }: SceneProps) {
  // panel coordinates → canvas (panel centred on canvas)
  const pc = (x: number, y: number) => ({ x: x - PW / 2, y: y - PH / 2 });
  const btn = pc(PW / 2, BTN.top + BTN.h / 2);
  const rows = pc(PW / 2, rowTop(1) + 80);
  const P = pipe(portrait);
  const pn = (id: string) => { const n = P.nodes.find((m) => m.id === id)!; return { x: n.cx - P.W / 2, y: n.cy - P.H / 2 }; };
  const first = pn(portrait ? "src" : "extract"), last = pn("serve");

  const keys: CamKey[] = [
    { at: 0, s: 1.1 }, { at: 100, s: 1 },
    { at: 150, s: 1, x: 0, y: 0 },
    { at: 176, ...focus(rows.x, rows.y, 1.1) },
    { at: 316, ...focus(rows.x, rows.y + 40, 1.22) },
    { at: RUN, ...focus(btn.x, btn.y, 1.6) },
    { at: STOP_B, ...focus(btn.x, btn.y, 1.62) },
    { at: C_AT - 2, ...focus(btn.x, btn.y, 3.4), b: 22, o: 0, ease: EASE.in },
    { at: C_AT - 1, ...focus(first.x, first.y, 1.7), b: 16, o: 0 },
    { at: C_AT + 26, ...focus(first.x, first.y, 1.6), b: 0, o: 1, ease: EASE.out },
    { at: 520, ...focus(last.x, last.y, 1.5) },
    { at: 580, s: 1, x: 0, y: 0 },
    { at: dur - 36 }, { at: dur, s: 1.3, b: 18, o: 0, ease: EASE.in },
  ];

  // Shot A — brand mark assembles
  const aOut = interp(f, 100, 132, 0, 1, EASE.in);
  const blocks = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const spin = interp(f, 50, 84, 0, 45, EASE.land);

  // Shot B — cursor path with the hesitation
  const rowPt = (i: number) => ({ x: PW - 150, y: rowTop(i) + 40 });
  const mid = (k: number, dx: number) => ({ x: lerp(rowPt(1).x, rowPt(2).x, k) + dx, y: lerp(rowPt(1).y, rowPt(2).y, k) });
  const wps: Waypoint[] = [
    { at: 150, x: PW + 300, y: PH + 120 },
    { at: ROWS[0], ...rowPt(0) },
    { at: ROWS[1], ...rowPt(1) },
    { at: 222, ...mid(0.6, 90), bend: 0.1 },
    { at: 250, ...mid(0.25, 60), bend: -0.25 },
    { at: 276, ...mid(0.75, 40), bend: 0.2 },
    { at: ROWS[2], ...rowPt(2) },
    { at: ROWS[3], ...rowPt(3) },
    { at: RUN, x: PW / 2 + 60, y: BTN.top + BTN.h / 2 + 10 },
  ];
  const glow = enter(f, RUN, 40, EASE.out);

  // Shot C — pipeline
  const flowOn = enter(f, 486, 12);
  const phase = t * 2.2;

  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFC9B0" inAt={110} />
      <Backdrop kind="brand" f={f} dur={dur} t={t} outAt={136} fade={28} />
      <Camera f={f} t={t} keys={keys}>
        {f < 140 && (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - aOut, filter: aOut > 0.01 ? `blur(${aOut * 20}px)` : undefined, transform: `scale(${1 + aOut * 0.5})` }}>
            <At y={-110}>
              <div style={{ position: "relative", width: 0, height: 0, transform: `rotate(${spin}deg)` }}>
                {blocks.map(([sx, sy], i) => {
                  const k = enter(f, 6 + i * 4, 40, EASE.land), kb = enter(f, 6 + i * 4, 40, EASE.out);
                  const d = lerp(360, 34, k);
                  return <span key={i} style={{ position: "absolute", left: sx * d - 26, top: sy * d * 0.8 - 26, width: 52, height: 52, borderRadius: 14, background: "#fff", opacity: Math.min(1, kb * 1.5), transform: `rotate(${(1 - kb) * 90 * sx}deg) scale(${0.5 + 0.5 * k})`, filter: kb < 0.97 ? `blur(${(1 - kb) * 10}px)` : undefined }} />;
                })}
              </div>
            </At>
            <At y={90}>
              <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
                <h2 style={{ ...title(160), color: "#fff", ...focusIn(f, 40, { blur: 16, y: 40 }) }}>{V.name}</h2>
                <p style={{ ...body(36), color: "rgba(255,255,255,0.85)", ...focusIn(f, 58, { blur: 10, y: 20 }) }}>{V.tagline}</p>
              </div>
            </At>
          </div>
        )}

        {f >= 112 && f < C_AT && (
          <At>
            <div style={{ position: "relative", width: PW, height: PH, ...focusIn(f, 120, { blur: 20, s: 0.8, y: 60, len: 36 }) }}>
              <div style={{ position: "absolute", left: PW / 2 - 400, top: BTN.top + BTN.h / 2 - 400, width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle, rgba(242,86,29,0.45) 0%, transparent 60%)", opacity: glow * (1 - interp(f, RUN + 30, C_AT, 0, 1)), transform: `scale(${0.3 + glow})`, pointerEvents: "none" }} />
              <div style={{ position: "absolute", inset: 0, ...card(36) }} />
              <div style={{ position: "absolute", left: 36, top: 34, right: 36, display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: GRAD.brand }} />
                <span style={{ fontFamily: FONT.display, fontWeight: 620, fontSize: 28, color: C.ink, letterSpacing: "-0.02em" }}>vidilearn</span>
                <Chip style={{ marginLeft: "auto", fontSize: 16, color: C.accent, borderColor: "rgba(242,86,29,0.35)" }}>{V.npm}</Chip>
              </div>
              <div style={{ position: "absolute", left: 36, top: 88, right: 36, ...body(20) }}>{V.stack.join(" · ")}</div>
              {V.sources.map((s, i) => {
                const picked = f >= ROWS[i];
                const k = enter(f, ROWS[i], 16, EASE.out);
                return (
                  <div key={s} style={{ position: "absolute", left: 36, right: 36, top: rowTop(i), height: 76, borderRadius: 20, background: picked ? "#FFF3EC" : C.well, border: `2px solid ${picked ? C.accent : "transparent"}`, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", transform: `scale(${press(f, ROWS[i])})`, ...{ opacity: enter(f, 132 + i * 3, 24) } }}>
                    <Icon i={i} />
                    <span style={{ fontFamily: FONT.display, fontSize: 26, color: C.ink, fontWeight: 480 }}>{s}</span>
                    <span style={{ marginLeft: "auto", ...mono(17, C.ok), opacity: k, transform: `translate3d(${(1 - k) * 12}px,0,0)` }}>✓ ingested</span>
                  </div>
                );
              })}
              <div style={{ position: "absolute", left: 36, right: 36, top: BTN.top, height: BTN.h, borderRadius: 22, background: GRAD.brand, boxShadow: "0 20px 40px -18px rgba(222,47,30,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 600, fontSize: 30, color: "#fff", letterSpacing: "-0.01em", transform: `scale(${press(f, RUN)})` }}>
                Ingest &amp; index
              </div>
              <Cursor f={f} wps={wps} clicks={[...ROWS, RUN]} opacity={enter(f, 150, 12)} />
            </div>
          </At>
        )}

        {f >= C_AT - 2 && (
          <At>
            <div style={{ position: "relative", width: P.W, height: P.H }}>
              <svg width={P.W} height={P.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                {P.edges.map(([a, b, st], i) => {
                  const c = curve(P.nodes.find((n) => n.id === a)!, P.nodes.find((n) => n.id === b)!, portrait);
                  const at = C_AT + 6 + (st - 1) * 18;
                  return <path key={i} d={`M${c[0]} ${c[1]}C${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]}`} pathLength={1} fill="none" stroke={C.lineHi} strokeWidth={2.5} strokeDasharray="1 1" strokeDashoffset={1 - interp(f, at, at + 22, 0, 1, EASE.inOut)} />;
                })}
                {flowOn > 0 && P.edges.map(([a, b, st], i) => {
                  const k = cyc(phase - st, 7);
                  if (k >= 1) return null;
                  const pt = cubic(curve(P.nodes.find((n) => n.id === a)!, P.nodes.find((n) => n.id === b)!, portrait), EASE.inOut(k));
                  return <circle key={`p${i}`} cx={pt.x} cy={pt.y} r={8} fill={C.accent} opacity={flowOn} />;
                })}
              </svg>
              {P.nodes.map((n) => {
                const k = cyc(phase - n.stage, 7);
                const hot = flowOn > 0 && n.stage > 0 && k < 0.6;
                return (
                  <div key={n.id} style={{ position: "absolute", left: n.cx - n.w / 2, top: n.cy - n.h / 2, width: n.w, height: n.h, ...card(22), boxShadow: SHADOW.soft, border: `1.5px solid ${hot ? C.accent : C.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 16px", textAlign: "center", ...focusIn(f, C_AT + n.stage * 18, { blur: 12, s: 0.85, y: 20 }) }}>
                    <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: n.id === "src" ? 30 : 25, color: C.ink, letterSpacing: "-0.015em", lineHeight: 1.15 }}>{n.t}</div>
                    <div style={mono(15, hot ? C.accent : C.dim)}>{n.s}</div>
                  </div>
                );
              })}
            </div>
          </At>
        )}
        {f >= C_AT && (
          <At y={portrait ? 690 : 330}>
            <p style={{ ...body(portrait ? 28 : 26), textAlign: "center", width: portrait ? 900 : 1300, ...focusIn(f, 560, { blur: 8 }) }}>{V.pitch}</p>
          </At>
        )}
      </Camera>
    </>
  );
}
