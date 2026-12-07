import { person } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { Camera, Center, Kicker, title, type SceneProps } from "@/motion/kit";
import { enter, interp, rise } from "@/motion/motion";

/** Payoff: name + call to action. Last scene — it holds, but keeps drifting. */
export function S10Contact({ f, t, dur, portrait }: SceneProps) {
  const line = enter(f, 30, D.slow, EASE.out);
  const drift = interp(f, 60, dur, 0, -16, EASE.inOut);
  return (
    <Camera f={f} t={t} dur={dur} push={0.025}>
      <Center>
        <div style={{ width: portrait ? 940 : 1600, display: "flex", flexDirection: "column", gap: portrait ? 56 : 44, transform: `translate3d(0,${drift}px,0)` }}>
          <Kicker f={f} dur={dur + 999} index="09">Contact</Kicker>
          <h2 style={{ ...title(portrait ? 150 : 168), ...rise(f, { at: 6, dist: 64 }) }}>
            {person.availability}<span style={{ color: C.accent }}>.</span>
          </h2>
          <a href={`mailto:${person.email}`} tabIndex={-1} style={{ fontFamily: FONT.display, fontSize: portrait ? 50 : 64, fontWeight: 500, letterSpacing: "-0.02em", color: C.ink, textDecoration: "none", alignSelf: "flex-start", position: "relative", paddingBottom: 10, pointerEvents: "auto", ...rise(f, { at: 16 }) }}>
            <span className="press" style={{ display: "inline-block" }}>{person.email}</span>
            <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, background: C.accent, transformOrigin: "0 50%", transform: `scaleX(${line})` }} />
          </a>
          <div style={{ display: "grid", gridTemplateColumns: portrait ? "1fr" : "repeat(4, 1fr)", gap: portrait ? 0 : 28, marginTop: 24 }}>
            {person.links.map((l, i) => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer" tabIndex={-1} style={{ display: "flex", flexDirection: "column", gap: 8, padding: portrait ? "24px 0" : "22px 0 0", borderTop: `1.5px solid ${C.lineHi}`, textDecoration: "none", pointerEvents: "auto", ...rise(f, { at: 26 + i * D.offset, dist: 28 }) }}>
                <span className="press" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ fontFamily: FONT.display, fontSize: portrait ? 38 : 32, fontWeight: 600, color: C.ink, letterSpacing: "-0.01em" }}>{l.label} <span style={{ color: C.accent }}>↗</span></span>
                <span style={{ fontFamily: FONT.mono, fontSize: portrait ? 24 : 18, color: C.dim, wordBreak: "break-all" }}>{l.handle}</span>
                </span>
              </a>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT.mono, fontSize: portrait ? 22 : 18, color: C.faint, marginTop: 28, ...rise(f, { at: 44, dist: 16 }) }}>
            <span>{person.name} — {person.role}</span>
            <span>{person.location}</span>
          </div>
        </div>
      </Center>
    </Camera>
  );
}
