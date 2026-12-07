import { person, summary } from "@/content";
import { C, EASE, FONT, GRAD } from "@/motion/theme";
import { lerp } from "@/motion/ease";
import { At, Backdrop, Camera, Caret, Cursor, body, card, focus, mono, type CamKey, type SceneProps, type Waypoint } from "@/motion/kit";
import { enter, interp, press, typed } from "@/motion/motion";

const CLICK = 58, TYPE_AT = 66, CARD_AT = 118, WORDS_AT = 160, WPF = 5;

/** Problem framing: a prompt gets clicked, typed, and unfolds into the summary — on a warm sky. */
export function S02Summary({ f, t, dur, portrait }: SceneProps) {
  const words = summary.statement.split(" ");
  const pillW = portrait ? 900 : 880;
  const keys: CamKey[] = [
    { at: 0, s: 1.04 },
    { at: CLICK, ...focus(pillW / 2 - 200, 0, 1.2) },
    { at: 112, s: 1, x: 0, y: 0 },
    { at: 150, s: 0.95 },
    { at: 290, s: 1.04 },
    { at: dur - 36, s: 1.04 },
    { at: dur, s: 1.3, x: -280, b: 18, o: 0, ease: EASE.in },
  ];
  const wps: Waypoint[] = [
    { at: 14, x: 560, y: 420 },
    { at: CLICK, x: pillW / 2 - 200, y: 18 },
    { at: 104, x: 640, y: 300 },
  ];
  const lift = interp(f, 110, 150, 0, 1, EASE.cine);
  const pill = {
    opacity: enter(f, 0, 20) * (1 - lift),
    filter: lift > 0.02 ? `blur(${lift * 14}px)` : `blur(${(1 - enter(f, 0, 24, EASE.out)) * 14}px)`,
    transform: `translate3d(0,${lerp(0, -280, lift) + (1 - enter(f, 0, 30, EASE.land)) * 30}px,0) scale(${press(f, CLICK)})`,
  };
  const ca = enter(f, CARD_AT, 48, EASE.out), cl = enter(f, CARD_AT, 48, EASE.land);
  const n = Math.max(0, Math.floor((f - WORDS_AT) / WPF));
  const typing = f >= TYPE_AT && f < TYPE_AT + person.role.length * 2 + 30;
  const focusLineAt = WORDS_AT + words.length * WPF + 16;
  const cardW = portrait ? 960 : 1180;

  return (
    <>
      <Backdrop kind="sky" f={f} dur={dur} t={t} />
      <Camera f={f} t={t} keys={keys}>
        <At>
          <div style={{ width: pillW, height: 104, borderRadius: 52, ...card(52), display: "flex", alignItems: "center", gap: 22, padding: "0 30px", ...pill }}>
            <span style={{ width: 46, height: 46, borderRadius: 14, background: GRAD.brand, flex: "none" }} />
            <span style={{ fontFamily: FONT.display, fontSize: 36, color: f < TYPE_AT ? C.faint : C.ink, letterSpacing: "-0.01em" }}>
              {f < TYPE_AT ? "Search…" : typed(person.role, f, TYPE_AT, 2)}
              {typing && <Caret t={t} h={36} />}
            </span>
          </div>
        </At>

        <At y={portrait ? 0 : 20}>
          <div style={{ width: cardW, ...card(30), overflow: "hidden", opacity: Math.min(1, ca * 1.4), filter: ca < 0.98 ? `blur(${(1 - ca) * 14}px)` : undefined, transform: `perspective(1600px) translate3d(0,${(1 - cl) * 180}px,0) rotateX(${(1 - ca) * 26}deg) rotateY(${(1 - ca) * -16}deg) scale(${0.88 + 0.12 * cl})` }}>
            <div style={{ height: 64, display: "flex", alignItems: "center", gap: 10, padding: "0 26px", borderBottom: `1px solid ${C.line}`, background: "#FBFAF8" }}>
              {["#F0EDE8", "#F0EDE8", "#F0EDE8"].map((c, i) => <span key={i} style={{ width: 13, height: 13, borderRadius: 13, background: c, border: `1px solid ${C.line}` }} />)}
              <span style={{ ...mono(18), marginLeft: 16 }}>summary.md</span>
              <span style={{ ...mono(18), marginLeft: "auto", color: C.faint }}>{person.name}</span>
            </div>
            <div style={{ padding: portrait ? "48px 52px 56px" : "56px 64px 64px", display: "flex", flexDirection: "column", gap: 34 }}>
              <p style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: portrait ? 58 : 60, lineHeight: 1.16, letterSpacing: "-0.03em", color: C.ink, margin: 0 }}>
                {words.map((w, i) => {
                  const on = i < n;
                  const hi = summary.highlight.includes(w);
                  return (
                    <span key={i} style={{ opacity: on ? 1 : 0, color: hi ? C.accent : C.ink }}>
                      {w}{i === n - 1 && f < focusLineAt && <Caret t={t} h={52} />}{i < words.length - 1 ? " " : ""}
                    </span>
                  );
                })}
              </p>
              <p style={{ ...body(portrait ? 32 : 30), opacity: enter(f, focusLineAt, 24), transform: `translate3d(0,${(1 - enter(f, focusLineAt, 30, EASE.land)) * 16}px,0)` }}>{summary.focus}</p>
            </div>
          </div>
        </At>

        <At>
          <div style={{ position: "relative", width: 0, height: 0 }}>
            <Cursor f={f} wps={wps} clicks={[CLICK]} opacity={enter(f, 14, 12) * (1 - interp(f, 92, 106, 0, 1, EASE.in))} />
          </div>
        </At>
      </Camera>
    </>
  );
}
