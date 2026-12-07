import { stats } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { Camera, Center, Counter, Kicker, body, title, type SceneProps } from "@/motion/kit";
import { enter, exit, rise } from "@/motion/motion";

/** Proof: the four numbers that matter, counted up — never jumped. */
export function S03Proof({ f, t, dur, portrait }: SceneProps) {
  return (
    <Camera f={f} t={t} dur={dur}>
      <Center>
        <div style={{ width: portrait ? 940 : 1600, display: "flex", flexDirection: "column", gap: portrait ? 64 : 56 }}>
          <Kicker f={f} dur={dur} index="02">Proof</Kicker>
          <div style={{ display: "grid", gridTemplateColumns: portrait ? "1fr" : "1fr 1fr", columnGap: 80, rowGap: portrait ? 64 : 56 }}>
            {stats.map((s, i) => {
              const at = 14 + i * 6;
              const out = dur - (stats.length - i) * 4;
              const line = enter(f, at, D.slow, EASE.out) * (1 - exit(f, out, 24));
              return (
                <div key={s.label} style={{ display: "flex", flexDirection: "column", gap: 14, ...rise(f, { at, out }) }}>
                  <div style={{ height: 2, background: C.line, position: "relative" }}>
                    <div style={{ position: "absolute", inset: 0, background: C.accent, transformOrigin: "0 50%", transform: `scaleX(${line * 0.18})` }} />
                  </div>
                  <div style={{ ...title(portrait ? 150 : 132), marginTop: 12 }}>
                    <Counter f={f} at={at + 6} value={s.value} decimals={s.decimals} suffix={s.suffix} />
                  </div>
                  <div style={{ fontFamily: FONT.display, fontSize: portrait ? 38 : 32, fontWeight: 550, color: C.ink, letterSpacing: "-0.01em" }}>{s.label}</div>
                  <div style={{ ...body(portrait ? 28 : 24) }}>{s.note}</div>
                </div>
              );
            })}
          </div>
        </div>
      </Center>
    </Camera>
  );
}
