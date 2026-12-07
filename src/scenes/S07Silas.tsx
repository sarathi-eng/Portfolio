import { silas as S } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { Camera, Center, Chip, Counter, Kicker, body, title, type SceneProps } from "@/motion/kit";
import { enter, exit, interp, rng, rise } from "@/motion/motion";

const CENTERS = [[0.2, 0.26], [0.72, 0.2], [0.5, 0.55], [0.2, 0.76], [0.8, 0.74]];
const r = rng(7);
const POINTS = Array.from({ length: 72 }, (_, i) => {
  const c = CENTERS[i % CENTERS.length];
  const g = () => (r() + r() + r() - 1.5) * 0.09;
  return { sx: 0.05 + r() * 0.9, sy: 0.05 + r() * 0.9, tx: c[0] + g(), ty: c[1] + g(), ph: r() * 6.28 };
});
const Q = { x: 0.535, y: 0.5 };
const NEAR = POINTS.map((p, i) => ({ i, d: Math.hypot(p.tx - Q.x, p.ty - Q.y) })).sort((a, b) => a.d - b.d).slice(0, 6);

/** Calm: noise settles into meaning — random vectors converge into semantic clusters. */
export function S07Silas({ f, t, dur, portrait }: SceneProps) {
  const out = dur - 6;
  const PW = portrait ? 940 : 760, PH = portrait ? 760 : 600;
  const plotOut = exit(f, out, 36);
  const q = enter(f, 150, D.standard, EASE.land);
  const ring = EASE.out((((t * 60) % 72) / 72));

  return (
    <Camera f={f} t={t} dur={dur}>
      <Center>
        <div style={{ width: portrait ? 940 : 1700, display: "flex", flexDirection: portrait ? "column" : "row", alignItems: portrait ? "flex-start" : "center", justifyContent: "space-between", gap: portrait ? 72 : 80 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: portrait ? 940 : 820 }}>
            <Kicker f={f} dur={dur} index="05">Model release</Kicker>
            <h2 style={{ ...title(portrait ? 112 : 104), ...rise(f, { at: 6, out: out - 6 }) }}>{S.name}</h2>
            <p style={{ ...body(portrait ? 38 : 36), color: C.ink, ...rise(f, { at: 12, out: out - 4 }) }}>{S.tagline}</p>
            <p style={{ ...body(portrait ? 30 : 26), ...rise(f, { at: 18, out: out - 2 }) }}>{S.pitch}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {[...S.stack, S.repo].map((s, i) => (
                <Chip key={s} style={{ ...rise(f, { at: 24 + i * D.offset, out, dist: 20 }), ...(i === S.stack.length ? { color: C.accent, borderColor: C.accent } : {}) }}>{s}</Chip>
              ))}
            </div>
          </div>

          <div style={{ position: "relative", width: PW, height: PH, flex: "none", border: `1.5px solid ${C.line}`, borderRadius: 12, background: C.panel, opacity: Math.min(1, enter(f, 10, D.standard) * 1.4) * (1 - plotOut), transform: `translate3d(0,${(1 - enter(f, 10, D.standard)) * 48 - plotOut * 40}px,0)` }}>
            <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
              {NEAR.map((n, k) => {
                const p = POINTS[n.i];
                const l = interp(f, 160 + k * 3, 184 + k * 3, 0, 1, EASE.out);
                return <line key={k} x1={Q.x * PW} y1={Q.y * PH} x2={(Q.x + (p.tx - Q.x) * l) * PW} y2={(Q.y + (p.ty - Q.y) * l) * PH} stroke={C.accent} strokeWidth={1.5} opacity={0.7 * l} />;
              })}
              {POINTS.map((p, i) => {
                const t = interp(f, 36 + i * 0.4, 130 + i * 0.4, 0, 1, EASE.inOut);
                const w = 4 * Math.sin(t * 0.9 + f / 30 + p.ph);
                const near = NEAR.some((n) => n.i === i) && f > 165;
                return <circle key={i} cx={(p.sx + (p.tx - p.sx) * t) * PW + w} cy={(p.sy + (p.ty - p.sy) * t) * PH - w} r={near ? 6 : 4.5} fill={near ? C.ink : C.dim} opacity={0.35 + 0.65 * t} />;
              })}
              {q > 0 && (
                <g>
                  <circle cx={Q.x * PW} cy={Q.y * PH} r={8 + ring * 34} fill="none" stroke={C.accent} strokeWidth={1.5} opacity={(1 - ring) * q} />
                  <circle cx={Q.x * PW} cy={Q.y * PH} r={9 * q} fill={C.accent} />
                </g>
              )}
            </svg>
            <div style={{ position: "absolute", left: 24, top: 20, fontFamily: FONT.mono, fontSize: portrait ? 22 : 18, color: C.dim }}>
              params <span style={{ color: C.ink }}><Counter f={f} at={20} value={0.6} decimals={1} suffix="B" /></span>
            </div>
            <div style={{ position: "absolute", left: Q.x * PW + 20, top: Q.y * PH + 16, fontFamily: FONT.mono, fontSize: portrait ? 22 : 17, color: C.accent, opacity: q }}>query</div>
          </div>
        </div>
      </Center>
    </Camera>
  );
}
