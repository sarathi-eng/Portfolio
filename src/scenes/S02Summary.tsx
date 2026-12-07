import { person } from "@/content";
import { C, EASE, FONT, GRAD } from "@/motion/theme";
import { lerp } from "@/motion/ease";
import { At, Backdrop, Camera, KeyCap, SearchBar, mono, focus, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn, interp, press, typed } from "@/motion/motion";

/* Problem → framing. We search the role, Enter, and the query itself becomes the first node of a
   flow: what this engineer does → what ships → how it runs. The camera dollies along the flow and
   pulls back to show it whole. */
const TYPE_AT = 24, FPC = 2, ENTER = 72, MOVE = 84, MOVE_LEN = 40;
const N1 = 132, FAN = 170, END = 222, FOCUS_AT = 262;
const FAN_LABELS = [
  { t: "Agentic pipelines", s: "production" },
  { t: "Retrieval engines", s: "production" },
  { t: "Self-healing loops", s: "autonomous" },
];

type P = { x: number; y: number };
function layout(portrait: boolean) {
  return portrait
    ? { q: { x: 0, y: -660 }, n1: { x: 0, y: -390 }, fan: [{ x: -330, y: -60 }, { x: 0, y: -60 }, { x: 330, y: -60 }], end: { x: 0, y: 260 }, foc: { x: 0, y: 560 }, qW: 640, fanW: 300 }
    : { q: { x: -660, y: -40 }, n1: { x: -250, y: -40 }, fan: [{ x: 180, y: -230 }, { x: 180, y: -40 }, { x: 180, y: 150 }], end: { x: 620, y: -40 }, foc: { x: 0, y: 360 }, qW: 380, fanW: 330 };
}

/** cubic S-curve between two points (horizontal in landscape, vertical in portrait) */
function curve(a: P, b: P, vertical: boolean) {
  const c1 = vertical ? { x: a.x, y: (a.y + b.y) / 2 } : { x: (a.x + b.x) / 2, y: a.y };
  const c2 = vertical ? { x: b.x, y: (a.y + b.y) / 2 } : { x: (a.x + b.x) / 2, y: b.y };
  const at = (k: number) => {
    const u = 1 - k;
    return { x: u * u * u * a.x + 3 * u * u * k * c1.x + 3 * u * k * k * c2.x + k * k * k * b.x, y: u * u * u * a.y + 3 * u * u * k * c1.y + 3 * u * k * k * c2.y + k * k * k * b.y };
  };
  return { d: `M${a.x} ${a.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`, at };
}

function Node({ children, w, style }: { children: React.ReactNode; w: number; style?: React.CSSProperties }) {
  return <div style={{ width: w, background: C.card, borderRadius: 26, border: `1px solid ${C.line}`, boxShadow: "0 24px 50px -20px rgba(60,35,15,0.3)", padding: "22px 26px", ...style }}>{children}</div>;
}

export function S02Summary({ f, t, dur, portrait }: SceneProps) {
  const L = layout(portrait);
  const V = portrait;
  const barW = portrait ? 900 : 900;
  const mv = interp(f, MOVE, MOVE + MOVE_LEN, 0, 1, EASE.cine);
  const qPos = { x: lerp(0, L.q.x, mv), y: lerp(0, L.q.y, mv) };

  // connector endpoints: node edges
  const hw = (w: number) => w / 2;
  const out = (p: P, w: number) => (V ? { x: p.x, y: p.y + 58 } : { x: p.x + hw(w), y: p.y });
  const inn = (p: P, w: number) => (V ? { x: p.x, y: p.y - 58 } : { x: p.x - hw(w), y: p.y });
  const n1W = portrait ? 520 : 330, endW = portrait ? 520 : 330;
  const links = [
    { c: curve(out(L.q, L.qW), inn(L.n1, n1W), V), at: N1 - 16 },
    ...L.fan.map((p, i) => ({ c: curve(out(L.n1, n1W), inn(p, L.fanW), V), at: FAN - 14 + i * 4 })),
    ...L.fan.map((p, i) => ({ c: curve(out(p, L.fanW), inn(L.end, endW), V), at: END - 16 + i * 4 })),
  ];

  const keys: CamKey[] = portrait
    ? [
        { at: 0, s: 1.1 }, { at: ENTER, s: 1.16 },
        { at: MOVE + MOVE_LEN, ...focus(0, -560, 1.05) },
        { at: FAN + 20, ...focus(0, -240, 1.0) },
        { at: END + 20, ...focus(0, 60, 0.98) },
        { at: FOCUS_AT + 50, s: 0.94, x: 0, y: 0 },
        { at: dur - 36 }, { at: dur, s: 1.3, b: 18, o: 0, ease: EASE.in },
      ]
    : [
        { at: 0, s: 1.1 }, { at: ENTER, s: 1.16 },
        { at: MOVE + MOVE_LEN, ...focus(-460, -40, 1.12) },
        { at: FAN + 20, ...focus(-160, -40, 1.02) },
        { at: END + 20, ...focus(280, -40, 1.04) },
        { at: FOCUS_AT + 50, s: 0.95, x: 0, y: 0 },
        { at: dur - 36 }, { at: dur, s: 1.3, x: -260, b: 18, o: 0, ease: EASE.in },
      ];

  const qW = lerp(barW, L.qW, mv), qH = lerp(120, 96, mv);
  const typing = f >= TYPE_AT - 8 && f < ENTER + 4;

  return (
    <>
      <Backdrop kind="sky" f={f} dur={dur} t={t} />
      <Camera f={f} t={t} keys={keys}>
        {/* connectors + packets */}
        <svg width="2400" height="2400" viewBox="-1200 -1200 2400 2400" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -1200, marginTop: -1200, overflow: "visible" }}>
          {links.map(({ c, at }, i) => {
            const k = enter(f, at, 22, EASE.inOut);
            if (k <= 0) return null;
            return (
              <g key={i}>
                <path d={c.d} pathLength={1} fill="none" stroke="rgba(22,20,18,0.28)" strokeWidth={2.2} strokeDasharray="1 1" strokeDashoffset={1 - k} />
                {k >= 1 && [0, 0.5].map((o) => {
                  const p = c.at(((t * 0.45 + o + i * 0.13) % 1));
                  return <circle key={o} cx={p.x} cy={p.y} r={5} fill={C.accent} />;
                })}
              </g>
            );
          })}
        </svg>

        {/* the query: search bar → first node */}
        <At x={qPos.x} y={qPos.y}>
          <div style={{ position: "relative", perspective: 1200, ...focusIn(f, 0, { blur: 12, y: 30, len: 30 }) }}>
            <SearchBar w={qW} h={qH} icon={lerp(64, 48, mv)} t={t} caret={typing} placeholder="Search…" text={typed(person.role, f, TYPE_AT, FPC)} style={{ transform: `rotateX(${lerp(10, 0, mv)}deg) scale(${press(f, ENTER)})`, justifyContent: mv > 0.5 ? "flex-start" : undefined }} />
            <div style={{ position: "absolute", top: "100%", marginTop: 18, left: 0, ...mono(16), opacity: enter(f, MOVE + 30, 18) }}>query</div>
          </div>
        </At>
        <At y={portrait ? 130 : 120} x={portrait ? 0 : barW / 2 - 90}>
          <div style={{ opacity: enter(f, ENTER - 20, 12) * (1 - interp(f, MOVE, MOVE + 14, 0, 1, EASE.in)) }}><KeyCap f={f} at={ENTER} /></div>
        </At>

        {/* what he does */}
        <At x={L.n1.x} y={L.n1.y}>
          <Node w={n1W} style={focusIn(f, N1, { blur: 12, x: V ? 0 : -40, y: V ? -30 : 0 })}>
            <div style={mono(16)}>who</div>
            <div style={{ fontFamily: FONT.display, fontSize: 34, fontWeight: 560, letterSpacing: "-0.025em", color: C.ink, marginTop: 6 }}>architects <span style={{ color: C.faint }}>&</span> deploys</div>
          </Node>
        </At>

        {/* what ships */}
        {L.fan.map((p, i) => (
          <At key={i} x={p.x} y={p.y}>
            <Node w={L.fanW} style={{ ...focusIn(f, FAN + i * 5, { blur: 12, x: V ? 0 : -40, y: V ? -30 : 0 }), border: `1.5px solid ${i === 2 ? C.accent : C.line}` }}>
              <div style={mono(16, C.accent)}>{FAN_LABELS[i].s}</div>
              <div style={{ fontFamily: FONT.display, fontSize: portrait ? 30 : 32, fontWeight: 560, letterSpacing: "-0.025em", color: C.ink, marginTop: 6, whiteSpace: "nowrap" }}>{FAN_LABELS[i].t}</div>
            </Node>
          </At>
        ))}

        {/* how it runs */}
        <At x={L.end.x} y={L.end.y}>
          <Node w={endW} style={{ ...focusIn(f, END, { blur: 12, x: V ? 0 : -40, y: V ? -30 : 0 }), background: C.dark, border: `1px solid ${C.dark}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, ...mono(16, "rgba(255,255,255,0.6)") }}>
              <span style={{ width: 10, height: 10, borderRadius: 10, background: C.ok, boxShadow: `0 0 0 ${4 + 3 * Math.sin(t * 4)}px rgba(23,149,90,0.25)` }} /> live
            </div>
            <div style={{ fontFamily: FONT.display, fontSize: 34, fontWeight: 560, letterSpacing: "-0.025em", color: "#fff", marginTop: 6 }}>running unattended</div>
          </Node>
        </At>

        {/* focus */}
        <At x={L.foc.x} y={L.foc.y}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 14, maxWidth: portrait ? 940 : 1600 }}>
            <span style={{ ...mono(20), marginRight: 6, ...focusIn(f, FOCUS_AT, { blur: 8, y: 16 }) }}>strong focus on</span>
            {["latency", "deterministic evaluation", "hardware efficiency"].map((x, i) => (
              <span key={x} style={{ display: "inline-flex", alignItems: "center", gap: 10, background: i === 0 ? GRAD.brand : C.card, color: i === 0 ? "#fff" : C.ink, borderRadius: 999, padding: "14px 26px", fontFamily: FONT.display, fontSize: 28, fontWeight: 520, border: `1px solid ${i === 0 ? "transparent" : C.line}`, ...focusIn(f, FOCUS_AT + 6 + i * 6, { blur: 8, y: 20, s: 0.85 }) }}>{x}</span>
            ))}
          </div>
        </At>
      </Camera>
    </>
  );
}
