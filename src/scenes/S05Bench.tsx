import { vidilearn as V } from "@/content";
import { C, EASE, FONT, GRAD } from "@/motion/theme";
import { lerp } from "@/motion/ease";
import { At, Backdrop, Camera, Counter, Pill, body, mono, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn } from "@/motion/motion";

/** Benchmark: a dark instrument widget reads 53.5 ms; the other numbers fan out around it. */
export function S05Bench({ f, t, dur, portrait }: SceneProps) {
  const keys: CamKey[] = [{ at: 0, s: 1.75 }, { at: 40, s: 1.7 }, { at: 150, s: 1 }, { at: dur - 36 }, { at: dur, s: 1.32, b: 18, o: 0, ease: EASE.in }];
  const [head, ...rest] = V.bench;
  const spots = portrait ? [[-235, -470], [235, -470], [-235, 470], [235, 470]] : [[-560, -170], [560, -170], [-560, 160], [560, 160]];
  const pulse = 1 + 0.05 * Math.sin(t * 2.4);
  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFC4CC" />
      <Camera f={f} t={t} keys={keys}>
        <At y={portrait ? 0 : -10}>
          <div style={{ position: "relative", ...focusIn(f, 0, { blur: 20, s: 0.7, y: 0, len: 36 }) }}>
            <div style={{ position: "absolute", left: -260, top: -200, width: 820, height: 820, borderRadius: "50%", background: "radial-gradient(circle, rgba(242,86,29,0.28) 0%, transparent 60%)", transform: `scale(${pulse})` }} />
            <div style={{ position: "relative", width: 300, height: 420, borderRadius: 72, background: C.dark, boxShadow: "0 40px 90px -30px rgba(20,10,5,0.6)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "34px 0 40px" }}>
              <div style={{ width: 124, height: 124, borderRadius: 34, background: GRAD.brand, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 52, height: 52, borderRadius: 12, background: "#fff", transform: `scale(${0.92 + 0.08 * Math.sin(t * 2.4)})` }} />
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontFamily: FONT.display, fontWeight: 560, fontSize: 76, color: "#fff", letterSpacing: "-0.04em", lineHeight: 1 }}>
                  <Counter f={f} at={20} value={head.value} decimals={head.decimals} suffix="" />
                  <span style={{ fontSize: 34, color: "#FF9A6B", marginLeft: 6 }}>ms</span>
                </div>
                <div style={{ ...mono(18, "#9C958C"), marginTop: 12 }}>{head.label}</div>
              </div>
            </div>
          </div>
        </At>
        {rest.map((b, i) => {
          const at = 92 + i * 6;
          const k = enter(f, at, 36, EASE.land), kb = enter(f, at, 36, EASE.out);
          const [x, y] = spots[i];
          return (
            <At key={b.label} x={lerp(x * 0.15, x, k)} y={lerp(y * 0.15, y, k)}>
              <div style={{ opacity: Math.min(1, kb * 1.4), filter: kb < 0.97 ? `blur(${(1 - kb) * 12}px)` : undefined, transform: `scale(${0.7 + 0.3 * k})` }}>
                <Pill style={{ padding: "18px 30px", gap: 16 }}>
                  <span style={{ fontFamily: FONT.display, fontWeight: 580, fontSize: 40, letterSpacing: "-0.03em" }}>
                    <Counter f={f} at={at + 6} value={b.value} decimals={b.decimals} suffix={b.suffix} />
                  </span>
                  <span style={mono(18)}>{b.label}</span>
                </Pill>
              </div>
            </At>
          );
        })}
        <At y={portrait ? 700 : 360}>
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 14, alignItems: "center", width: portrait ? 940 : 1400 }}>
            <p style={{ fontFamily: FONT.display, fontWeight: 520, fontSize: portrait ? 40 : 36, color: C.ink, letterSpacing: "-0.02em", margin: 0, ...focusIn(f, 128, { blur: 10 }) }}>
              Benchmarked on a <span style={{ color: C.accent }}>{V.hardware}</span>
            </p>
            {V.hardening.map((h, i) => (
              <p key={h} style={{ ...body(portrait ? 24 : 22), ...focusIn(f, 142 + i * 6, { blur: 8, y: 14 }) }}>{h}</p>
            ))}
          </div>
        </At>
      </Camera>
    </>
  );
}
