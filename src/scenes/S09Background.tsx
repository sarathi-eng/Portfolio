import { education as E, experience as X } from "@/content";
import { C, EASE, FONT } from "@/motion/theme";
import { At, Backdrop, Camera, body, card, mono, title, type CamKey, type SceneProps } from "@/motion/kit";
import { enter } from "@/motion/motion";

function Doc({ f, at, rot, w, children }: { f: number; at: number; rot: number; w: number; children: React.ReactNode }) {
  const a = enter(f, at, 44, EASE.land), ab = enter(f, at, 44, EASE.out);
  return (
    <div style={{ width: w, ...card(30), padding: "44px 48px", display: "flex", flexDirection: "column", gap: 20, opacity: Math.min(1, ab * 1.4), filter: ab < 0.98 ? `blur(${(1 - ab) * 14}px)` : undefined, transform: `perspective(1600px) translate3d(0,${(1 - a) * 260}px,0) rotateX(${(1 - ab) * 38}deg) rotate(${rot * a}deg)` }}>
      {children}
    </div>
  );
}

/** Trust: two documents settle onto the desk — where the work happens, where the foundations come from. */
export function S09Background({ f, t, dur, portrait }: SceneProps) {
  const keys: CamKey[] = [{ at: 0, s: 1.12, x: portrait ? 0 : -140, y: portrait ? 120 : 0 }, { at: 190, s: 1, x: portrait ? 0 : 40, y: 0 }, { at: dur - 36 }, { at: dur, s: 1.3, b: 18, o: 0, ease: EASE.in }];
  const meta = { display: "flex", flexWrap: "wrap" as const, gap: 16 };
  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFD9C9" />
      <Camera f={f} t={t} keys={keys}>
        <At x={portrait ? 0 : -400} y={portrait ? -430 : 0}>
          <Doc f={f} at={8} rot={portrait ? -1.5 : -3} w={portrait ? 920 : 780}>
            <span style={mono(18, C.accent)}>Experience · {X.period}</span>
            <h2 style={{ ...title(portrait ? 58 : 54), letterSpacing: "-0.035em", lineHeight: 1.05 }}>{X.title}</h2>
            <div style={{ ...meta, ...mono(17) }}><span>{X.org}</span><span>· {X.place}</span></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
              {X.points.map((p, i) => (
                <p key={i} style={{ ...body(portrait ? 25 : 22), display: "flex", gap: 14, opacity: enter(f, 40 + i * 5, 24), transform: `translate3d(0,${(1 - enter(f, 40 + i * 5, 30, EASE.land)) * 14}px,0)` }}>
                  <span style={{ color: C.accent }}>●</span>{p}
                </p>
              ))}
            </div>
          </Doc>
        </At>
        <At x={portrait ? 0 : 440} y={portrait ? 420 : 10}>
          <Doc f={f} at={24} rot={portrait ? 1.5 : 2.5} w={portrait ? 920 : 640}>
            <span style={mono(18, C.accent)}>Education · {E.period}</span>
            <h2 style={{ ...title(portrait ? 58 : 54), letterSpacing: "-0.035em" }}>{E.short}</h2>
            <p style={{ ...body(portrait ? 26 : 23), color: C.ink }}>{E.school}</p>
            <div style={{ ...meta, ...mono(17) }}><span>{E.degree}</span><span>· {E.place}</span></div>
            <div style={{ marginTop: 14, padding: "22px 24px", borderRadius: 20, background: C.well, display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={mono(16)}>Certification · {E.certMeta}</span>
              <span style={{ fontFamily: FONT.display, fontSize: portrait ? 27 : 24, color: C.ink, fontWeight: 520, letterSpacing: "-0.01em" }}>{E.cert}</span>
            </div>
          </Doc>
        </At>
      </Camera>
    </>
  );
}
