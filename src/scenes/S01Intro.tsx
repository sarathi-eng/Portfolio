import { person } from "@/content";
import { C, EASE, GRAD, SHADOW } from "@/motion/theme";
import { lerp } from "@/motion/ease";
import { At, Backdrop, Camera, KeyCap, Pill, body, mono, title, type CamKey, type SceneProps } from "@/motion/kit";
import { enter, focusIn, interp, press, typed } from "@/motion/motion";

const URL = "sarathi.alfo.online";
const MORPH = 40, TYPE_AT = 96, FPC = 2.2, ENTER = 158, NAME_AT = 196;

/** Attention. It always starts from the S. The tile opens into a search bar seen from a low angle,
 *  types the address, Enter — and we push through it onto the name. */
export function S01Intro({ f, t, dur, portrait }: SceneProps) {
  const barW = portrait ? 940 : 1080, barH = portrait ? 128 : 124;
  const m = interp(f, MORPH, MORPH + 44, 0, 1, EASE.cine); // tile → bar
  const tileIn = focusIn(f, 0, { blur: 18, s: 0.5, y: 0, len: 36 });
  const tile = lerp(240, barH * 0.6, m);
  const tileX = lerp(0, -barW / 2 + barH * 0.24 + tile / 2, m);
  const w = lerp(240, barW, m), h = lerp(240, barH, m);
  const text = typed(URL, f, TYPE_AT, FPC);
  const typing = f >= TYPE_AT - 10 && f < ENTER + 6;

  // low angle: the bar is seen from below, the camera rises to eye level as it types
  const tilt = interp(f, MORPH, ENTER, 50, 14, EASE.inOut);
  const barKeys: CamKey[] = [
    { at: 0, s: 1.15 }, { at: MORPH + 44, s: 1, y: portrait ? 0 : 40 },
    { at: ENTER, s: 1.14, y: 0 },
    { at: ENTER + 34, s: 4.2, b: 14, o: 0, ease: EASE.in },
  ];
  const nameKeys: CamKey[] = [{ at: NAME_AT - 10, s: 1.1 }, { at: NAME_AT + 90, s: 1 }, { at: dur - 40, s: 0.98 }, { at: dur, s: 1.4, b: 18, o: 0, ease: EASE.in }];
  const words = person.name.split(" ");

  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFC2A6" />
      {f < ENTER + 36 && (
        <Camera f={f} t={t} keys={barKeys}>
          <At>
            <div style={{ perspective: 760 }}>
              <div style={{ position: "relative", width: w, height: h, transform: `rotateX(${tilt * m}deg) scale(${press(f, ENTER)})`, transformOrigin: "50% 100%" }}>
                {/* bar body */}
                <div style={{ position: "absolute", inset: 0, borderRadius: lerp(62, barH / 2, m), background: C.card, border: `1px solid ${C.line}`, boxShadow: SHADOW.card, opacity: m }} />
                <span style={{ position: "absolute", left: barH * 0.24 + barH * 0.6 + 26, top: "50%", transform: "translateY(-50%)", fontFamily: "inherit", opacity: enter(f, MORPH + 40, 16) }}>
                  <span style={{ ...title(Math.round(barH * 0.34), 440), color: text ? C.ink : C.faint, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>
                    {text || "Search or type a URL"}
                    {typing && <span style={{ display: "inline-block", width: 3, height: barH * 0.34, marginLeft: 4, verticalAlign: "middle", background: C.accent, opacity: Math.sin(t * 7) > -0.2 ? 1 : 0 }} />}
                  </span>
                </span>
                {/* the S tile, which becomes the bar's icon */}
                <div style={{ position: "absolute", left: "50%", top: "50%", width: tile, height: tile, marginLeft: -tile / 2 + tileX, marginTop: -tile / 2, borderRadius: tile * 0.26, background: GRAD.brand, boxShadow: `0 ${lerp(40, 8, m)}px ${lerp(80, 20, m)}px -${lerp(30, 8, m)}px rgba(222,47,30,0.6)`, display: "flex", alignItems: "center", justifyContent: "center", ...tileIn }}>
                  <span style={{ ...title(tile * 0.7, 600), color: "#fff", letterSpacing: "-0.06em", marginTop: -tile * 0.04 }}>S</span>
                </div>
              </div>
            </div>
          </At>
          <At y={barH / 2 + 80} x={portrait ? 0 : barW / 2 - 90}>
            <div style={{ opacity: enter(f, ENTER - 22, 14) }}><KeyCap f={f} at={ENTER} /></div>
          </At>
        </Camera>
      )}

      {f >= NAME_AT - 12 && (
        <Camera f={f} t={t} keys={nameKeys}>
          <At y={portrait ? -60 : 0}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: portrait ? 34 : 30, textAlign: "center" }}>
              <h1 aria-label={person.name} style={{ ...title(portrait ? 190 : 220), display: "flex", gap: "0.22em", whiteSpace: "nowrap" }}>
                {words.map((wd, i) => (
                  <span key={wd} style={{ display: "inline-block", ...focusIn(f, NAME_AT + i * 8, { blur: 18, y: 50, s: 0.9 }) }}>
                    {wd}{i === words.length - 1 && <span style={{ color: C.accent }}>.</span>}
                  </span>
                ))}
              </h1>
              <p style={{ ...body(portrait ? 40 : 42), maxWidth: portrait ? 900 : 1400, ...focusIn(f, NAME_AT + 22, { blur: 10, y: 24 }) }}>
                <span style={{ color: C.ink, fontWeight: 520 }}>{person.role}</span>
                {portrait ? <br /> : " — "}
                {person.focus}
              </p>
              <div style={focusIn(f, NAME_AT + 38, { blur: 8, y: 20 })}>
                <Pill>
                  <span style={{ width: 10, height: 10, borderRadius: 10, background: C.ok, boxShadow: `0 0 0 6px rgba(23,149,90,0.14)` }} />
                  {person.location} · {person.availability}
                </Pill>
              </div>
            </div>
          </At>
          <At y={portrait ? 720 : 400}>
            <div style={{ ...mono(18), display: "flex", alignItems: "center", gap: 12, opacity: enter(f, NAME_AT + 60, 20), transform: `translate3d(0,${Math.sin(t * 3.2) * 6}px,0)` }}>
              scroll
              <svg width="16" height="22" viewBox="0 0 16 22" fill="none"><path d="M8 1v19M1 13l7 7 7-7" stroke={C.accent} strokeWidth="2" /></svg>
            </div>
          </At>
        </Camera>
      )}
    </>
  );
}
