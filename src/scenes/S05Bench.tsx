import { vidilearn as V } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { Camera, Center, Counter, Kicker, body, title, type SceneProps } from "@/motion/kit";
import { enter, exit, rise } from "@/motion/motion";

/** Payoff of the fix: Vidilearn measured on a dual-core laptop CPU. */
export function S05Bench({ f, t, dur, portrait }: SceneProps) {
  const out = dur - 4;
  return (
    <Camera f={f} t={t} dur={dur} panY={-20}>
      <Center>
        <div style={{ width: portrait ? 940 : 1700, display: "flex", flexDirection: "column", gap: portrait ? 64 : 64 }}>
          <Kicker f={f} dur={dur} index="03">Vidilearn · benchmark</Kicker>
          <h2 style={{ ...title(portrait ? 92 : 84), maxWidth: 1300, ...rise(f, { at: 8, out: out - 10 }) }}>
            Benchmarked on a <span style={{ color: C.accent }}>{V.hardware}</span>.
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: portrait ? "1fr" : "repeat(5, 1fr)", gap: portrait ? 0 : 28 }}>
            {V.bench.map((b, i) => {
              const at = 28 + i * 5;
              const o = out - (V.bench.length - i) * 3;
              const line = enter(f, at, D.slow, EASE.out) * (1 - exit(f, o, 20));
              return (
                <div key={b.label} style={{ display: "flex", flexDirection: portrait ? "row" : "column", justifyContent: portrait ? "space-between" : "flex-start", alignItems: portrait ? "baseline" : "flex-start", gap: 12, padding: portrait ? "26px 0" : 0, borderBottom: portrait ? `1.5px solid ${C.line}` : "none", ...rise(f, { at, out: o }) }}>
                  {!portrait && <div style={{ width: "100%", height: 2, background: C.line }}><div style={{ height: 2, background: C.ink, transformOrigin: "0 50%", transform: `scaleX(${line})` }} /></div>}
                  <div style={{ ...title(portrait ? 100 : 76), marginTop: portrait ? 0 : 18 }}>
                    <Counter f={f} at={at + 4} value={b.value} decimals={b.decimals} suffix={b.suffix} />
                  </div>
                  <div style={{ fontFamily: FONT.mono, fontSize: portrait ? 26 : 20, color: C.dim, letterSpacing: "0.03em" }}>{b.label}</div>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", gap: portrait ? 24 : 60 }}>
            {V.hardening.map((h, i) => (
              <p key={h} style={{ ...body(portrait ? 30 : 24), flex: 1, display: "flex", gap: 16, ...rise(f, { at: 96 + i * 6, out: out - 2 }) }}>
                <span style={{ color: C.accent, fontFamily: FONT.mono }}>→</span>
                {h}
              </p>
            ))}
          </div>
        </div>
      </Center>
    </Camera>
  );
}
