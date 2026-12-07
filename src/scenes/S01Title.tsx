import { person } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { Camera, Center, body, title, type SceneProps } from "@/motion/kit";
import { enter, exit, interp, rise } from "@/motion/motion";

/** Attention. Frames 0–90 autoplay on load; scroll takes over from frame 90. */
export function S01Title({ f, t, dur, portrait }: SceneProps) {
  const size = portrait ? 230 : 300;
  const letters = person.name.split("");
  const n = letters.length;
  const drift = interp(f, 90, dur, 0, -40, EASE.inOut);
  const hint = enter(f, 70, D.standard) * (1 - interp(f, 100, 140, 0, 1, EASE.in));
  const bob = Math.sin(t * 4) * 6;
  return (
    <Camera f={f} t={t} dur={dur} push={0.06}>
      <Center>
        <div style={{ width: portrait ? 940 : 1640, display: "flex", flexDirection: "column", gap: portrait ? 48 : 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT.mono, fontSize: portrait ? 26 : 24, letterSpacing: "0.08em", textTransform: "uppercase", color: C.dim, ...rise(f, { at: 6, out: dur - 20, dist: 24 }) }}>
            <span style={{ width: 14, height: 14, background: C.accent, display: "inline-block" }} />
            {person.role}
          </div>

          <h1 aria-label={person.name} style={{ ...title(size), display: "flex", flexWrap: "wrap", transform: `translate3d(${drift}px,0,0)` }}>
            {letters.map((ch, i) => {
              const a = enter(f, 10 + i * D.offset, 40, EASE.out);
              const b = exit(f, dur - (n - i) * 2, 30);
              return (
                <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.08em", marginBottom: "-0.08em", paddingRight: "0.06em", marginRight: "-0.06em" }}>
                  <span style={{ display: "inline-block", whiteSpace: "pre", transform: `translate3d(0,${(1 - a) * 105 - b * 105}%,0)`, color: ch === "S" && i === n - 1 ? C.accent : C.ink }}>
                    {ch}
                  </span>
                </span>
              );
            })}
          </h1>

          <p style={{ ...body(portrait ? 56 : 58), color: C.ink, ...rise(f, { at: 40, out: dur - 10 }) }}>
            {person.focus}
          </p>

          <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", justifyContent: "space-between", alignItems: portrait ? "flex-start" : "center", gap: 28, marginTop: portrait ? 40 : 24, fontFamily: FONT.mono, fontSize: portrait ? 26 : 22, color: C.dim, letterSpacing: "0.04em" }}>
            <span style={rise(f, { at: 52, out: dur - 6, dist: 24 })}>
              {person.location} <span style={{ color: C.faint }}>/</span> {person.availability}
            </span>
            <span style={{ opacity: hint, transform: `translate3d(0,${bob}px,0)`, color: C.ink, display: "flex", alignItems: "center", gap: 14 }}>
              Scroll to play
              <svg width="18" height="26" viewBox="0 0 18 26" fill="none"><path d="M9 1v22M1 15l8 8 8-8" stroke={C.accent} strokeWidth="2" /></svg>
            </span>
          </div>
        </div>
      </Center>
    </Camera>
  );
}
