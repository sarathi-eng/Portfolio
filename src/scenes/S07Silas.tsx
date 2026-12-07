import { silas as S } from "@/content";
import { C, EASE, FONT } from "@/motion/theme";
import { lerp } from "@/motion/ease";
import { At, Backdrop, Camera, Chip, Counter, body, card, mono, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn, interp, press, rng } from "@/motion/motion";

const CENTERS = [[0.2, 0.28], [0.72, 0.22], [0.5, 0.58], [0.2, 0.76], [0.82, 0.74]];
const r = rng(7);
const POINTS = Array.from({ length: 70 }, (_, i) => {
  const c = CENTERS[i % CENTERS.length];
  const g = () => (r() + r() + r() - 1.5) * 0.085;
  return { sx: 0.05 + r() * 0.9, sy: 0.08 + r() * 0.84, tx: c[0] + g(), ty: c[1] + g(), ph: r() * 6.28 };
});
const Q = { x: 0.53, y: 0.54 };
const NEAR = POINTS.map((p, i) => ({ i, d: Math.hypot(p.tx - Q.x, p.ty - Q.y) })).sort((a, b) => a.d - b.d).slice(0, 6);
const LINK = 66;

/** Link: the model connects to Hugging Face; then noise settles into semantic clusters. */
export function S07Silas({ f, t, dur, portrait }: SceneProps) {
  const keys: CamKey[] = [{ at: 0, s: 1.3 }, { at: 96, s: 1.28 }, { at: 168, s: 1 }, { at: dur - 36 }, { at: dur, s: 1.3, b: 18, o: 0, ease: EASE.in }];
  const up = interp(f, 104, 150, 0, 1, EASE.cine);
  const rowY = lerp(0, portrait ? -560 : -340, up), rowS = lerp(1, 0.82, up);
  const L = enter(f, 18, 34, EASE.land), Rr = enter(f, 36, 34, EASE.land);
  const linked = enter(f, LINK, 18, EASE.out);
  const PW = portrait ? 940 : 1040, PH = portrait ? 700 : 460;
  const q = enter(f, 196, 30, EASE.land);
  const ring = EASE.out(((t * 60) % 80) / 80);
  const pill = (txt: string, k: number, side: -1 | 1) => (
    <div style={{ position: "absolute", top: 0, [side < 0 ? "right" : "left"]: 30, transform: `translate3d(${side * (1 - k) * -120}px,-50%,0)`, opacity: Math.min(1, Math.max(0, k) * 1.4), filter: k < 0.95 ? `blur(${(1 - Math.min(1, k)) * 8}px)` : undefined, whiteSpace: "nowrap" }}>
      <span style={{ display: "inline-block", fontFamily: FONT.display, fontSize: portrait ? 44 : 50, fontWeight: 480, color: C.link, background: "#fff", border: `2.5px solid ${C.link}`, borderRadius: 999, padding: portrait ? "10px 34px" : "12px 40px", letterSpacing: "-0.02em" }}>{txt}</span>
    </div>
  );
  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#D8D6FF" />
      <Camera f={f} t={t} keys={keys}>
        <At y={rowY}>
          <div style={{ position: "relative", width: 0, height: 0, transform: `scale(${rowS})` }}>
            {pill(S.name, L, -1)}
            {pill("Hugging Face", Rr, 1)}
            <div style={{ position: "absolute", left: -46, top: -46, width: 92, height: 92, borderRadius: 99, background: linked > 0.5 ? C.link : C.dark, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 30px -12px rgba(20,20,60,0.5)", transform: `scale(${enter(f, 0, 26, EASE.land) * press(f, LINK)})`, transition: "none" }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" /><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" /></svg>
            </div>
          </div>
        </At>

        <At y={portrait ? 90 : 40}>
          <div style={{ position: "relative", width: PW, height: PH, ...card(30), overflow: "hidden", ...focusIn(f, 118, { blur: 16, s: 0.88, y: 80, len: 40 }) }}>
            <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
              {NEAR.map((n, k) => {
                const p = POINTS[n.i], l = interp(f, 206 + k * 3, 230 + k * 3, 0, 1, EASE.out);
                return <line key={k} x1={Q.x * PW} y1={Q.y * PH} x2={(Q.x + (p.tx - Q.x) * l) * PW} y2={(Q.y + (p.ty - Q.y) * l) * PH} stroke={C.accent} strokeWidth={2} opacity={0.75 * l} />;
              })}
              {POINTS.map((p, i) => {
                const k = interp(f, 140 + i * 0.4, 210 + i * 0.4, 0, 1, EASE.inOut);
                const w = 4 * Math.sin(t * 0.9 + p.ph);
                const near = NEAR.some((n) => n.i === i) && f > 210;
                return <circle key={i} cx={(p.sx + (p.tx - p.sx) * k) * PW + w} cy={(p.sy + (p.ty - p.sy) * k) * PH - w} r={near ? 7 : 5} fill={near ? C.ink : C.faint} opacity={0.4 + 0.6 * k} />;
              })}
              {q > 0 && <g><circle cx={Q.x * PW} cy={Q.y * PH} r={10 + ring * 40} fill="none" stroke={C.accent} strokeWidth={2} opacity={(1 - ring) * q} /><circle cx={Q.x * PW} cy={Q.y * PH} r={10 * q} fill={C.accent} /></g>}
            </svg>
            <div style={{ position: "absolute", left: 28, top: 24, ...mono(19) }}>params <span style={{ color: C.ink }}><Counter f={f} at={150} value={0.6} decimals={1} suffix="B" /></span></div>
            <div style={{ position: "absolute", left: Q.x * PW + 22, top: Q.y * PH + 14, ...mono(18, C.accent), opacity: q }}>query</div>
            <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
              {[S.tagline, ...S.stack, S.repo].map((s, i) => <Chip key={s} style={{ fontSize: 16, ...(i === 3 ? { color: C.accent } : {}) }}>{s}</Chip>)}
            </div>
          </div>
        </At>
        <At y={portrait ? 560 : 340}>
          <p style={{ ...body(portrait ? 28 : 24), textAlign: "center", width: portrait ? 900 : 1200, ...focusIn(f, 190, { blur: 8 }) }}>{S.pitch}</p>
        </At>
      </Camera>
    </>
  );
}
