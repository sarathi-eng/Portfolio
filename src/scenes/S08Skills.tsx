import { skills } from "@/content";
import { C, EASE, FONT, GRAD } from "@/motion/theme";
import { At, Backdrop, Camera, card, focus, mono, title, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn } from "@/motion/motion";

/** Breadth: an app window; the camera tracks across each column at 1.6×, items fill in as it arrives, then pulls back. */
export function S08Skills({ f, t, dur, portrait }: SceneProps) {
  const WW = portrait ? 980 : 1640, WH = portrait ? 1500 : 760;
  const colW = portrait ? 430 : 360;
  const centres = portrait
    ? [[-235, -330], [235, -330], [-235, 330], [235, 330]]
    : [[-576, -40], [-192, -40], [192, -40], [576, -40]];
  const S = portrait ? 1.55 : 1.65;
  const arrive = [40, 84, 128, 172];
  const keys: CamKey[] = [
    { at: 0, ...focus(centres[0][0], centres[0][1] - 60, S + 0.15), b: 2 },
    { at: arrive[0], ...focus(centres[0][0], centres[0][1], S), b: 0 },
    { at: arrive[0] + 20, ...focus(centres[0][0], centres[0][1], S * 1.01) },
    ...arrive.slice(1).flatMap((at, j) => [{ at, ...focus(centres[j + 1][0], centres[j + 1][1], S) }, { at: at + 20, ...focus(centres[j + 1][0], centres[j + 1][1], S * 1.01) }]),
    { at: 236, s: 1, x: 0, y: 0 },
    { at: dur - 36 }, { at: dur, s: 1.3, b: 18, o: 0, ease: EASE.in },
  ];
  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFE0C7" />
      <Camera f={f} t={t} keys={keys}>
        <At>
          <div style={{ width: WW, height: WH, ...card(30), overflow: "hidden", ...focusIn(f, 0, { blur: 10, s: 0.96, len: 30 }) }}>
            <div style={{ height: 66, display: "flex", alignItems: "center", gap: 10, padding: "0 26px", borderBottom: `1px solid ${C.line}`, background: "#FBFAF8" }}>
              {[0, 1, 2].map((i) => <span key={i} style={{ width: 13, height: 13, borderRadius: 13, background: "#F0EDE8", border: `1px solid ${C.line}` }} />)}
              <span style={{ ...mono(18), marginLeft: 16 }}>technical-skills</span>
              <span style={{ marginLeft: "auto", width: 34, height: 34, borderRadius: 10, background: GRAD.brand }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${portrait ? 2 : 4}, ${colW}px)`, justifyContent: "center", gap: portrait ? 40 : 24, padding: portrait ? "50px 40px" : "46px 40px" }}>
              {skills.map((g, j) => {
                const here = enter(f, arrive[j] - 16, 24);
                return (
                  <div key={g.group} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div style={{ ...mono(17, C.accent), ...focusIn(f, arrive[j] - 22, { blur: 8, y: 14 }) }}>0{j + 1}</div>
                    <h3 style={{ ...title(34, 580), letterSpacing: "-0.025em", lineHeight: 1.1, marginBottom: 10, ...focusIn(f, arrive[j] - 18, { blur: 10, y: 18 }) }}>{g.group}</h3>
                    {g.items.map((it, k) => (
                      <div key={it} style={{ fontFamily: FONT.display, fontSize: 24, color: C.ink, background: here > 0.5 ? C.well : C.well, borderRadius: 14, padding: "12px 18px", ...focusIn(f, arrive[j] - 12 + k * 3, { blur: 8, y: 16, s: 0.96 }) }}>{it}</div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </At>
      </Camera>
    </>
  );
}
