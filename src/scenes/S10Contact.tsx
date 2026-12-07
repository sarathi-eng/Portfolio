import { person } from "@/content";
import { C, EASE, FONT } from "@/motion/theme";
import { mix } from "@/motion/color";
import { At, Backdrop, Camera, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn, interp } from "@/motion/motion";

/** Payoff. Kinetic type — "Open to Remote." — then the end card on the brand gradient. */
export function S10Contact({ f, t, dur, portrait }: SceneProps) {
  const keys: CamKey[] = [{ at: 0, s: 1.08 }, { at: 120, s: 1 }, { at: 150, s: 1.06 }, { at: dur, s: 1 }];
  const words = person.availability.split(" ");
  const aOut = interp(f, 118, 146, 0, 1, EASE.in);
  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFC8AE" outAt={170} fade={30} />
      <Backdrop kind="brand" f={f} dur={dur + 60} t={t} inAt={134} fade={36} />
      <Camera f={f} t={t} keys={keys}>
        {f < 150 && (
          <At y={portrait ? -20 : 0}>
            <h2 style={{ fontFamily: FONT.display, fontWeight: 520, fontSize: portrait ? 150 : 180, letterSpacing: "-0.045em", margin: 0, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 0.24em", width: portrait ? 1000 : 1700, opacity: 1 - aOut, filter: aOut > 0.01 ? `blur(${aOut * 18}px)` : undefined, transform: `translate3d(0,${-aOut * 60}px,0)` }}>
              {words.map((w, wi) => (
                <span key={wi} style={{ display: "inline-flex" }}>
                  {(w + (wi === words.length - 1 ? "." : "")).split("").map((ch, ci) => {
                    const at = 6 + wi * 20 + ci * 2.4;
                    const k = enter(f, at, 30, EASE.land), kb = enter(f, at, 30, EASE.out);
                    const col = mix(C.accent, C.ink, interp(f, at + 6, at + 26, 0, 1, EASE.inOut));
                    return <span key={ci} style={{ display: "inline-block", color: ch === "." ? C.accent : col, opacity: Math.min(1, kb * 1.5), transform: `translate3d(0,${(1 - k) * 40}px,0)`, filter: kb < 0.97 ? `blur(${(1 - kb) * 10}px)` : undefined }}>{ch}</span>;
                  })}
                </span>
              ))}
            </h2>
          </At>
        )}

        {f >= 140 && (
          <At y={portrait ? -40 : -10}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: portrait ? 34 : 30, textAlign: "center", color: "#fff" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 26, ...focusIn(f, 156, { blur: 18, y: 40, s: 0.9 }) }}>
                <span style={{ width: 104, height: 104, borderRadius: 30, background: "#fff", color: C.accent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 650, fontSize: 70, letterSpacing: "-0.06em" }}>S</span>
                <span style={{ fontFamily: FONT.display, fontWeight: 560, fontSize: portrait ? 104 : 120, letterSpacing: "-0.045em" }}>{person.name}</span>
              </div>
              <div style={{ fontFamily: FONT.display, fontSize: portrait ? 34 : 36, color: "rgba(255,255,255,0.82)", letterSpacing: "-0.01em", ...focusIn(f, 172, { blur: 10 }) }}>{person.role} · {person.location}</div>
              <a href={`mailto:${person.email}`} tabIndex={-1} className="press" style={{ display: "inline-block", marginTop: 12, background: "#fff", color: C.ink, textDecoration: "none", borderRadius: 999, padding: portrait ? "22px 40px" : "24px 46px", fontFamily: FONT.display, fontSize: portrait ? 40 : 40, fontWeight: 520, letterSpacing: "-0.02em", boxShadow: "0 24px 50px -20px rgba(60,10,0,0.6)", ...focusIn(f, 186, { blur: 10, y: 24 }) }}>
                {person.email}
              </a>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, maxWidth: portrait ? 940 : 1500, marginTop: 6 }}>
                {person.links.map((l, i) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noreferrer" tabIndex={-1} className="press" style={{ display: "inline-flex", alignItems: "center", gap: 12, color: "#fff", textDecoration: "none", border: "1.5px solid rgba(255,255,255,0.5)", borderRadius: 999, padding: "14px 26px", fontFamily: FONT.display, fontSize: 26, background: "rgba(255,255,255,0.08)", ...focusIn(f, 200 + i * 4, { blur: 8, y: 20 }) }}>
                    {l.label} <span style={{ opacity: 0.7, fontFamily: FONT.mono, fontSize: 17 }}>{l.handle}</span> ↗
                  </a>
                ))}
              </div>
            </div>
          </At>
        )}
      </Camera>
    </>
  );
}
