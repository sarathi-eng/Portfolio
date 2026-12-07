import { repoEngine as R } from "@/content";
import { C, D, EASE, FONT, GRAD, SHADOW } from "@/motion/theme";
import { alpha } from "@/motion/color";
import { At, Backdrop, Camera, Chip, Cursor, body, card, focus, mono, title, type CamKey, type SceneProps } from "@/motion/kit";
import { arc, enter, focusIn, interp, press } from "@/motion/motion";

/* Three repos collide, the open-conflict counter climbs to 3 while the camera pushes in. A hand
   drags a subagent to each one. When the counter drops back to zero, the camera pulls back and
   we finally see the whole board clear. */
const HOT = [7, 10, 15];
const CONFLICT = [100, 108, 116];
const DIFF_AT = 130, DISPATCH = 200;
const ARRIVE = [228, 262, 296];
const MERGED = ARRIVE.map((a) => a + 4);
const ZERO = MERGED[2] + 20;
const CRON = ZERO + 40;

function geo(portrait: boolean) {
  return portrait
    ? { cols: 3, tw: 290, th: 104, gap: 16, board: { x: 0, y: -40 }, panel: { x: 0, y: 610, w: 920 }, head: { y: -760 } }
    : { cols: 6, tw: 168, th: 112, gap: 16, board: { x: -300, y: 70 }, panel: { x: 560, y: 70, w: 500 }, head: { y: -330 } };
}

function Roll({ v, size, color }: { v: number; size: number; color: string }) {
  const base = Math.floor(v + 1e-6), frac = v - base;
  return (
    <span style={{ display: "inline-block", height: size, overflow: "hidden", lineHeight: `${size}px`, fontVariantNumeric: "tabular-nums", color }}>
      <span style={{ display: "flex", flexDirection: "column", transform: `translate3d(0,${-frac * size}px,0)` }}><span>{base}</span><span>{base + 1}</span></span>
    </span>
  );
}

export function S06Repos({ f, t, dur, portrait }: SceneProps) {
  const g = geo(portrait);
  const bw = g.cols * g.tw + (g.cols - 1) * g.gap, bh = Math.ceil(R.count / g.cols) * (g.th + g.gap) - g.gap;
  const tile = (i: number) => ({ x: (i % g.cols) * (g.tw + g.gap), y: Math.floor(i / g.cols) * (g.th + g.gap) });
  const tileC = (i: number) => ({ x: g.board.x - bw / 2 + tile(i).x + g.tw / 2, y: g.board.y - bh / 2 + tile(i).y + g.th / 2 });

  const fx = 0, fy = portrait ? 60 : 70;
  const keys: CamKey[] = [
    { at: 0, s: 1.02 }, { at: 88, s: 1.02 },
    { at: 150, ...focus(fx, fy, 1.05) },
    { at: ZERO + 4, ...focus(fx, fy, 1.07) },
    { at: ZERO + 80, s: 0.94, x: 0, y: 0 },
    { at: dur - 36 }, { at: dur, s: 1.3, b: 18, o: 0, ease: EASE.in },
  ];

  const stepAt = [CONFLICT[0] + 2, DIFF_AT, DISPATCH, MERGED[0]];
  const conflicts = HOT.reduce((sum, _, j) => sum + interp(f, CONFLICT[j], CONFLICT[j] + 14, 0, 1, EASE.out) - interp(f, MERGED[j], MERGED[j] + 20, 0, 1, EASE.out), 0);
  const clear = enter(f, ZERO, D.standard, EASE.land);

  // subagent pill, dragged by the hand: panel → A → B → C, arcing
  const origin = { x: g.panel.x - (portrait ? 300 : 150), y: g.panel.y + (portrait ? -40 : 40) };
  const pts = HOT.map(tileC);
  const legs = [{ a: DISPATCH, b: ARRIVE[0], from: origin, to: pts[0] }, { a: MERGED[0], b: ARRIVE[1], from: pts[0], to: pts[1] }, { a: MERGED[1], b: ARRIVE[2], from: pts[1], to: pts[2] }];
  let tok = origin;
  legs.forEach((l, i) => { if (f >= l.a) tok = arc(interp(f, l.a, l.b, 0, 1, EASE.hand), l.from.x, l.from.y, l.to.x, l.to.y, i % 2 ? -0.22 : 0.22); });
  const tokOn = enter(f, DISPATCH - 10, D.quick) * (1 - interp(f, MERGED[2] + 4, MERGED[2] + 18, 0, 1, EASE.in));
  const tilt = interp(f, 14, 80, 1, 0, EASE.out);

  return (
    <>
      <Backdrop kind="paper" f={f} dur={dur} t={t} glow="#FFD3C0" />
      <Camera f={f} t={t} keys={keys}>
        <At y={g.head.y} x={portrait ? 0 : -17}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: portrait ? "center" : "flex-start", textAlign: portrait ? "center" : "left", gap: 14, width: portrait ? 940 : 1640 }}>
            <h2 style={{ ...title(portrait ? 88 : 76), ...focusIn(f, 4, { blur: 14 }) }}>{R.name}</h2>
            <p style={{ ...body(portrait ? 30 : 28), ...focusIn(f, 12, { blur: 10 }) }}>{R.pitch}</p>
            <div style={{ display: "flex", gap: 10, ...focusIn(f, 20, { blur: 8 }) }}>{R.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
          </div>
        </At>

        <At x={g.board.x} y={g.board.y}>
          <div style={{ position: "relative", width: bw, height: bh, transform: `perspective(1600px) rotateX(${tilt * 42}deg) translate3d(0,${tilt * 120}px,0)`, transformOrigin: "50% 100%", opacity: enter(f, 10, 24) }}>
            {Array.from({ length: R.count }, (_, i) => {
              const p = tile(i);
              const a = enter(f, 18 + i * 1.5, 26, EASE.land);
              const j = HOT.indexOf(i);
              const st = j < 0 || f < CONFLICT[j] ? "ok" : f < DIFF_AT ? "conflict" : f < ARRIVE[j] - 26 ? "diff" : f < MERGED[j] ? "resolving" : "merged";
              const live = st !== "ok";
              const shake = j >= 0 && f >= CONFLICT[j] && f < CONFLICT[j] + 16 ? Math.sin((f - CONFLICT[j]) * 1.7) * 8 * (1 - (f - CONFLICT[j]) / 16) : 0;
              const land = j >= 0 && f >= MERGED[j] ? 1 + 0.07 * (1 - enter(f, MERGED[j], D.standard, EASE.out)) : 1;
              const col = st === "ok" || st === "merged" ? C.ok : st === "resolving" ? C.accent : C.err;
              const label = { ok: "synced", conflict: "merge conflict", diff: "isolating diff", resolving: "resolving…", merged: "PR merged" }[st];
              return (
                <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: g.tw, height: g.th, borderRadius: 20, background: live ? alpha(col, 0.07) : C.card, boxShadow: live ? "none" : SHADOW.soft, border: `1.5px ${st === "diff" ? "dashed" : "solid"} ${live ? col : f >= ZERO ? alpha(C.ok, 0.4 * clear) : C.line}`, padding: "16px 18px", display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: Math.min(1, Math.max(0, a) * 1.5), transform: `translate3d(${shake}px,${(1 - a) * 24}px,0) scale(${land * (j >= 0 ? press(f, ARRIVE[j]) : 1)})` }}>
                  <span style={{ ...mono(18, C.ink), whiteSpace: "nowrap" }}>repo {String(i + 1).padStart(2, "0")}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 8, ...mono(15, live ? col : C.faint), whiteSpace: "nowrap" }}>
                    <span style={{ width: 8, height: 8, borderRadius: 8, background: col, flex: "none" }} />{label}
                  </span>
                </div>
              );
            })}
          </div>
        </At>

        <At x={g.panel.x} y={g.panel.y}>
          <div style={{ width: g.panel.w, ...card(28), padding: "28px 30px", display: "flex", flexDirection: "column", gap: 10, ...focusIn(f, 40, { blur: 14, x: portrait ? 0 : 80, y: portrait ? 60 : 0 }) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 14, borderBottom: `1px solid ${C.line}`, marginBottom: 6 }}>
              <span style={mono(17)}>OPEN CONFLICTS</span>
              <span style={{ ...title(54, 600), display: "inline-flex" }}><Roll v={Math.max(0, conflicts)} size={54} color={conflicts > 0.5 ? C.err : f >= ZERO ? C.ok : C.ink} /></span>
              <span style={{ marginLeft: "auto", ...mono(17, C.ok), opacity: clear, transform: `scale(${0.8 + 0.2 * clear})` }}>✓ all clear</span>
            </div>
            {R.steps.map((s, i) => {
              const lit = enter(f, stepAt[i], 18, EASE.out);
              return (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 16, height: 52 }}>
                  <span style={{ width: 30, height: 30, borderRadius: 10, flex: "none", background: lit > 0.5 ? (i === 3 ? C.ok : C.accent) : C.well, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...mono(15, lit > 0.5 ? "#fff" : C.faint), transform: `scale(${1 + 0.12 * Math.sin(Math.PI * lit)})` }}>{i + 1}</span>
                  <span style={{ fontFamily: FONT.display, fontSize: 26, fontWeight: 520, color: lit > 0.5 ? C.ink : C.faint, letterSpacing: "-0.01em" }}>{s}</span>
                </div>
              );
            })}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10, paddingTop: 16, borderTop: `1px solid ${C.line}`, ...focusIn(f, CRON, { blur: 8, y: 12 }) }}>
              <svg width="30" height="30" viewBox="0 0 34 34" style={{ flex: "none" }}><circle cx="17" cy="17" r="15" fill="none" stroke={C.lineHi} strokeWidth="2" /><line x1="17" y1="17" x2="17" y2="6" stroke={C.ink} strokeWidth="2" transform={`rotate(${(t * 30) % 360} 17 17)`} /></svg>
              <span style={{ ...mono(19, C.accent), whiteSpace: "nowrap" }}>{R.cron.time}</span>
              <span style={body(17)}>daily sitemap → Google Indexing API</span>
            </div>
          </div>
        </At>

        {tokOn > 0 && (
          <At x={tok.x} y={tok.y}>
            <div style={{ position: "relative", opacity: tokOn }}>
              <span style={{ display: "inline-block", background: GRAD.brand, color: "#fff", borderRadius: 999, padding: "8px 18px", fontFamily: FONT.mono, fontSize: 18, boxShadow: "0 14px 30px -10px rgba(222,47,30,0.6)", transform: `scale(${ARRIVE.reduce((s, a) => s * press(f, a), 1)})` }}>subagent</span>
              <Cursor f={f} at={{ x: 40, y: 22 }} clicks={ARRIVE} />
            </div>
          </At>
        )}
      </Camera>
    </>
  );
}
