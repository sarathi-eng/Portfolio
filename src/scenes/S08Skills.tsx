import { skills } from "@/content";
import { C, D, FONT } from "@/motion/theme";
import { Camera, Center, Kicker, title, type SceneProps } from "@/motion/kit";
import { rise } from "@/motion/motion";

/** Breadth: four groups, items staggered per column (never all at once). */
export function S08Skills({ f, t, dur, portrait }: SceneProps) {
  const out = dur - 4;
  return (
    <Camera f={f} t={t} dur={dur} panY={-24}>
      <Center>
        <div style={{ width: portrait ? 940 : 1700, display: "flex", flexDirection: "column", gap: portrait ? 64 : 56 }}>
          <Kicker f={f} dur={dur} index="06">Technical skills</Kicker>
          <div style={{ display: "grid", gridTemplateColumns: portrait ? "1fr 1fr" : "repeat(4, 1fr)", columnGap: portrait ? 40 : 48, rowGap: 72 }}>
            {skills.map((g, gi) => (
              <div key={g.group} style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                <div style={{ ...rise(f, { at: 8 + gi * 4, out: out - (skills.length - gi) * 3 }), marginBottom: 22 }}>
                  <div style={{ fontFamily: FONT.mono, fontSize: portrait ? 22 : 18, color: C.accent, marginBottom: 10 }}>0{gi + 1}</div>
                  <h3 style={{ ...title(portrait ? 38 : 31), lineHeight: 1.1, letterSpacing: "-0.02em" }}>{g.group}</h3>
                </div>
                {g.items.map((it, j) => (
                  <div key={it} style={{ fontFamily: FONT.display, fontSize: portrait ? 28 : 24, color: C.dim, padding: "11px 0", borderTop: `1.5px solid ${C.line}`, ...rise(f, { at: 18 + gi * 3 + j * 2, out: out - (g.items.length - j), dist: 20, len: D.standard }) }}>
                    {it}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Center>
    </Camera>
  );
}
