import { person, stats } from "@/content";
import { C, FONT, GRAD, SHADOW, EASE } from "@/motion/theme";
import { lerp } from "@/motion/ease";
import { At, Backdrop, Camera, Counter, Pill, body, mono, title, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn, interp } from "@/motion/motion";

/** Attention. An app tile whose badge climbs to 17,000+, then the name lands. */
export function S01Intro({ f, t, dur, portrait }: SceneProps) {
  const keys: CamKey[] = [{ at: 0, s: 1.12 }, { at: 200, s: 1 }, { at: dur - 40, s: 1 }, { at: dur, s: 1.4, b: 18, o: 0, ease: EASE.in }];
  const up = interp(f, 112, 156, 0, 1, EASE.cine);
  const tile = focusIn(f, 0, { blur: 22, s: 0.55, y: 0, len: 40 });
  const badge = interp(f, 30, 110, 1, 1.4, EASE.out) * (0.6 + 0.4 * enter(f, 22, 20, EASE.land));
  const users = stats[1];
  const words = person.name.split(" ");
  const nameSize = portrait ? 190 : 220;
  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFC2A6" />
      <Camera f={f} t={t} keys={keys}>
        <At y={lerp(0, portrait ? -470 : -300, up)}>
          <div style={{ transform: `scale(${lerp(1, 0.5, up)})` }}>
            <div style={{ position: "relative", width: 240, height: 240, borderRadius: 62, background: GRAD.brand, boxShadow: "0 40px 80px -30px rgba(222,47,30,0.6)", display: "flex", alignItems: "center", justifyContent: "center", ...tile }}>
              <span style={{ ...title(170, 600), color: "#fff", letterSpacing: "-0.06em", marginTop: -10 }}>S</span>
              <span style={{ position: "absolute", right: -46, top: -30, background: C.err, color: "#fff", borderRadius: 999, padding: "8px 20px", fontFamily: FONT.display, fontWeight: 600, fontSize: 40, boxShadow: SHADOW.soft, transform: `scale(${badge})`, transformOrigin: "20% 80%", opacity: enter(f, 22, 12) }}>
                <Counter f={f} at={30} len={80} value={users.value} suffix="+" suffixColor="#fff" />
              </span>
            </div>
            <div style={{ ...mono(22), textAlign: "center", marginTop: 26, opacity: enter(f, 40, 20) * (1 - interp(f, 100, 116, 0, 1, EASE.in)) }}>{users.label.toLowerCase()}</div>
          </div>
        </At>

        <At y={portrait ? -60 : 40}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: portrait ? 34 : 30, textAlign: "center" }}>
            <h1 aria-label={person.name} style={{ ...title(nameSize), display: "flex", gap: "0.22em", whiteSpace: "nowrap" }}>
              {words.map((w, i) => (
                <span key={w} style={{ display: "inline-block", ...focusIn(f, 124 + i * 8, { blur: 18, y: 50, s: 0.9 }) }}>
                  {w}{i === words.length - 1 && <span style={{ color: C.accent }}>.</span>}
                </span>
              ))}
            </h1>
            <p style={{ ...body(portrait ? 40 : 42), maxWidth: portrait ? 900 : 1400, ...focusIn(f, 146, { blur: 10, y: 24 }) }}>
              <span style={{ color: C.ink, fontWeight: 520 }}>{person.role}</span>
              {portrait ? <br /> : " — "}
              {person.focus}
            </p>
            <div style={focusIn(f, 162, { blur: 8, y: 20 })}>
              <Pill>
                <span style={{ width: 10, height: 10, borderRadius: 10, background: C.ok, boxShadow: `0 0 0 6px rgba(23,149,90,0.14)` }} />
                {person.location} · {person.availability}
              </Pill>
            </div>
          </div>
        </At>

        <At y={portrait ? 720 : 430}>
          <div style={{ ...mono(18), display: "flex", alignItems: "center", gap: 12, opacity: enter(f, 186, 20), transform: `translate3d(0,${Math.sin(t * 3.2) * 6}px,0)` }}>
            scroll
            <svg width="16" height="22" viewBox="0 0 16 22" fill="none"><path d="M8 1v19M1 13l7 7 7-7" stroke={C.accent} strokeWidth="2" /></svg>
          </div>
        </At>
      </Camera>
    </>
  );
}
