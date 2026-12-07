import { summary } from "@/content";
import { C, FONT } from "@/motion/theme";
import { mix } from "@/motion/color";
import { Camera, Center, Kicker, body, type SceneProps } from "@/motion/kit";
import { exit, interp, rise } from "@/motion/motion";

/** Problem framing: what the work is, read word by word as the playhead moves. */
export function S02Summary({ f, t, dur, portrait }: SceneProps) {
  const words = summary.statement.split(" ");
  const out = exit(f, dur, 36);
  return (
    <Camera f={f} t={t} dur={dur} panY={-30}>
      <Center>
        <div style={{ width: portrait ? 940 : 1560, display: "flex", flexDirection: "column", gap: 56 }}>
          <Kicker f={f} dur={dur} index="01">Summary</Kicker>
          <p style={{ fontFamily: FONT.display, fontWeight: 550, fontSize: portrait ? 72 : 78, lineHeight: 1.12, letterSpacing: "-0.03em", margin: 0, transform: `translate3d(0,${-out * 40}px,0)`, opacity: 1 - out }}>
            {words.map((w, i) => {
              const p = interp(f, 16 + i * 6, 34 + i * 6);
              const hi = summary.highlight.includes(w);
              return (
                <span key={i} style={{ display: "inline-block", whiteSpace: "pre", color: mix("#2E3035", hi ? C.accent : C.ink, p), transform: `translate3d(0,${(1 - p) * 14}px,0)` }}>
                  {w + (i < words.length - 1 ? " " : "")}
                </span>
              );
            })}
          </p>
          <p style={{ ...body(portrait ? 36 : 34), ...rise(f, { at: 170, out: dur - 4 }) }}>{summary.focus}</p>
        </div>
      </Center>
    </Camera>
  );
}
