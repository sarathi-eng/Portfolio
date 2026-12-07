import { education as E, experience as X } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { Camera, Center, Kicker, body, title, type SceneProps } from "@/motion/kit";
import { enter, exit, rise } from "@/motion/motion";

/** Trust: where the work happens and where the foundations come from. */
export function S09Background({ f, t, dur, portrait }: SceneProps) {
  const out = dur - 4;
  const div = enter(f, 10, D.slow, EASE.out) * (1 - exit(f, out, 24));
  const meta = { fontFamily: FONT.mono, fontSize: portrait ? 24 : 20, color: C.dim, letterSpacing: "0.03em" } as const;
  return (
    <Camera f={f} t={t} dur={dur}>
      <Center>
        <div style={{ width: portrait ? 940 : 1700, display: "flex", flexDirection: portrait ? "column" : "row", gap: portrait ? 80 : 100 }}>
          <section style={{ flex: 1.25, display: "flex", flexDirection: "column", gap: 26 }}>
            <Kicker f={f} dur={dur} index="07">Experience</Kicker>
            <h2 style={{ ...title(portrait ? 72 : 64), ...rise(f, { at: 6, out: out - 8 }) }}>{X.title}</h2>
            <div style={{ ...meta, display: "flex", flexWrap: "wrap", gap: 20, ...rise(f, { at: 10, out: out - 6 }) }}>
              <span style={{ color: C.accent }}>{X.period}</span><span>{X.org}</span><span>{X.place}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 10 }}>
              {X.points.map((p, i) => (
                <p key={i} style={{ ...body(portrait ? 30 : 25), display: "flex", gap: 16, ...rise(f, { at: 18 + i * 4, out: out - 4 + i, dist: 28 }) }}>
                  <span style={{ color: C.accent, fontFamily: FONT.mono }}>→</span>{p}
                </p>
              ))}
            </div>
          </section>

          <div style={{ width: portrait ? "100%" : 2, height: portrait ? 2 : "auto", background: C.line, position: "relative", opacity: 1 - exit(f, out, 24) }}>
            <div style={{ position: "absolute", inset: 0, background: C.lineHi, transformOrigin: "0 0", transform: portrait ? `scaleX(${div})` : `scaleY(${div})` }} />
          </div>

          <section style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
            <Kicker f={f} dur={dur} index="08" at={8}>Education</Kicker>
            <h2 style={{ ...title(portrait ? 72 : 64), ...rise(f, { at: 14, out: out - 8 }) }}>{E.short}</h2>
            <p style={{ ...body(portrait ? 30 : 26), color: C.ink, ...rise(f, { at: 18, out: out - 6 }) }}>{E.school}</p>
            <div style={{ ...meta, display: "flex", flexWrap: "wrap", gap: 20, ...rise(f, { at: 22, out: out - 4 }) }}>
              <span style={{ color: C.accent }}>{E.period}</span><span>{E.degree}</span><span>{E.place}</span>
            </div>
            <div style={{ marginTop: 26, paddingTop: 26, borderTop: `1.5px solid ${C.line}`, display: "flex", flexDirection: "column", gap: 10, ...rise(f, { at: 30, out: out - 2 }) }}>
              <span style={meta}>Certification</span>
              <span style={{ ...body(portrait ? 32 : 27), color: C.ink }}>{E.cert}</span>
              <span style={meta}>{E.certMeta}</span>
            </div>
          </section>
        </div>
      </Center>
    </Camera>
  );
}
