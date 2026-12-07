import { stats } from "@/content";
import { C, EASE, FONT } from "@/motion/theme";
import { At, Backdrop, Camera, Counter, Pill, body, card, mono, title, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn } from "@/motion/motion";

/** Proof: four cards swing in on a slow lateral dolly; counters run ~1 s, never jump. */
export function S03Proof({ f, t, dur, portrait }: SceneProps) {
  const keys: CamKey[] = [{ at: 0, s: 1.14, x: portrait ? 0 : 240, y: portrait ? 160 : 0 }, { at: 210, s: 1, x: 0, y: 0 }, { at: dur - 36 }, { at: dur, s: 1.32, b: 18, o: 0, ease: EASE.in }];
  const cw = portrait ? 460 : 360, ch = portrait ? 430 : 400;
  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFD6BF" />
      <Camera f={f} t={t} keys={keys}>
        <At y={portrait ? -560 : -320}>
          <div style={focusIn(f, 2, { blur: 10 })}><Pill style={{ fontSize: 22 }}><span style={{ color: C.accent }}>●</span> Proof</Pill></div>
        </At>
        <At y={portrait ? 60 : 40}>
          <div style={{ display: "grid", gridTemplateColumns: portrait ? `repeat(2, ${cw}px)` : `repeat(4, ${cw}px)`, gap: portrait ? 36 : 32 }}>
            {stats.map((s, i) => {
              const at = 10 + i * 8;
              const a = enter(f, at, 40, EASE.land), ab = enter(f, at, 40, EASE.out);
              return (
                <div key={s.label} style={{ ...card(30), height: ch, padding: 36, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: Math.min(1, ab * 1.4), filter: ab < 0.98 ? `blur(${(1 - ab) * 14}px)` : undefined, transform: `perspective(1400px) translate3d(${(1 - a) * 140}px,0,0) rotateY(${(1 - ab) * -42}deg) scale(${0.9 + 0.1 * a})` }}>
                  <span style={mono(18, C.faint)}>0{i + 1}</span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div style={{ ...title(portrait ? 92 : 80, 560), whiteSpace: "nowrap" }}>
                      <Counter f={f} at={at + 18} value={s.value} decimals={s.decimals} suffix={s.suffix} />
                    </div>
                    <div style={{ fontFamily: FONT.display, fontSize: portrait ? 30 : 26, fontWeight: 560, color: C.ink, letterSpacing: "-0.015em" }}>{s.label}</div>
                    <div style={body(portrait ? 23 : 20)}>{s.note}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </At>
      </Camera>
    </>
  );
}
