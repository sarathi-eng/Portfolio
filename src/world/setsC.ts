import * as THREE from "three";
import { skills } from "@/content";
import { Built, Inst, Key, MatName, P3, Rope, Spring, V, ball, clamp, floor, head, hit, lerp, mat, merge, mesh, move, near, out, pop, pts, random, rbox, sample, shapes, sm, smooth, text, track, tube, widthOf } from "./lib";
import { makePortrait } from "./portrait";

const K = (f: number, c: P3, l: P3, v: number, fit: number): Key => ({ f, c, l, v, fit });

/* 8. Silas: loose digits lock into order around the thread, then three results to scale. */
export function silas(p: boolean): Built {
  const group = new THREE.Group(), add = (...m: THREE.Object3D[]) => group.add(...m), rnd = random(19), Z = -52;
  const RING = p ? 22 : 30, ROWS = p ? 30 : 42, n = RING * ROWS, c = (z: number) => V(Math.sin(z * 0.13) * 1.5, Math.cos(z * 0.17) * 0.5 - 0.4, z);
  const D = Array.from({ length: 10 }, (_, d) => new Inst(text(String(d), 0.38, 0.1, { bevel: 0, seg: 3 }), mat("ink"), Math.ceil(n / 10), false)); D.forEach((d) => add(d.mesh));
  const slot = Array.from({ length: n }, (_, i) => i); for (let i = n; i--; ) { const j = Math.floor(rnd() * i); [slot[i], slot[j]] = [slot[j], slot[i]]; }
  const items = slot.map((s, i) => { const r = Math.floor(s / RING), k = s % RING, z = 7 - r * (p ? 1 : 0.76), o = c(z), a = (k / RING) * Math.PI * 2 + r * 0.045; let L = V((rnd() - 0.5) * (p ? 13 : 21), (rnd() - 0.5) * (p ? 17 : 12), -11 + rnd() * 17); const dz = 9 - L.z, nx = L.x / (dz * 0.344 * (p ? 0.46 : 1.78)), ny = (L.y - 0.5) / (dz * 0.344); if (dz < 1.6) L.x += Math.sign(L.x) * 4; else if (ny > (p ? 0.34 : 0.16) && (p || nx < 0.02)) L.y = 0.5 - Math.abs(ny * dz * 0.344) * 0.86; if (Math.hypot(L.y, L.z - 2) < 1.2) L = V(L.x, L.y + 2.4, L.z); return { d: i % 10, k: Math.floor(i / 10), L, T: o.add(V(Math.cos(a) * 2.35, Math.sin(a) * 2.35, 0)), a: a + Math.PI / 2, r: [rnd() * 6, rnd() * 6, rnd() * 6], s: 0.8 + rnd() * 1.1, at: 54 + r * 0.55 + rnd() * 16 }; });
  const wild = pts([[-22, 1.4, 4], [-15, 0.6, 2], [-11, -1.2, 0.6], [-6, 0.5, 1.4], [-2.4, -0.35, 2.6], [0.2, 0.05, 2.4], [1.7, -0.05, 2]]), run: THREE.Vector3[] = [V(-22, 1.4, 4), V(-15, 0.6, 5), V(-9, 0.2, 8), V(-3, -0.1, 9)]; for (let z = 7; z > -34; z -= 2.4) run.push(c(z));
  const X = [-3.7, 0, 3.7].map((x) => x * (p ? 0.72 : 1)); run.push(V(-1, 0.4, -40), V(-5, 0.6, -46), V(-8, 0.5, Z + 1), V(-6, 0.14, Z + 2.4), V(0, 0.1, Z + 2.7), V(6, 0.14, Z + 2.2), V(12, 0.6, Z + 0.6), V(18, 1.4, Z - 1));
  const Q = 150, W = sample(wild, Q), T = sample(run, Q), rope = new Rope(420), tip = head(rope, 0.13); add(rope.mesh, tip.mesh);
  const vals = [[0.699, 0.74], [0.356, 0.378], [0.467, 0.486]], w = p ? 1.5 : 1.7, S = 5.4;
  const bars = vals.map(([a, b], i) => { const g = new THREE.Group(), body = mesh(rbox(w, a * S, w, 0.05), mat("ink"), [0, (a * S) / 2, 0]), gain = mesh(rbox(w, (b - a) * S, w, 0.035), mat("orange"), [0, a * S + ((b - a) * S) / 2 + 0.012, 0]); g.add(body, gain); g.position.set(X[i], 0, Z); add(g); return { g, gain, y: a * S + ((b - a) * S) / 2 + 0.012, h: a * S, s: new Spring(13, 0.38) }; });
  const fl = floor(0, 0.24, 50); fl.position.z = Z; add(fl);
  const e = run.length;
  return {
    group, entry: [[-22, 1.4, 4], [-15, 0.6, 2]], exit: [[run[e - 2].x, run[e - 2].y, run[e - 2].z], [run[e - 1].x, run[e - 1].y, run[e - 1].z]], sun: { d: [-6, 11, 8], box: 12 },
    keys: [K(16, [-3, 0.8, 13], [-1.4, 0, 0], 38, p ? 6 : 10), K(46, [0, 0.5, 9], [0, 0, 0], 38, p ? 5 : 8.6), K(56, [0.3, 0.5, 8.6], [0, 0, -1], 40, p ? 5 : 8.6), K(108, [0.9, 0.45, 7], [-0.25, -0.1, -6], 52, p ? 7 : 16), K(118, [0.7, 0.3, 5.6], [-0.4, -0.1, -8], 52, p ? 7 : 16), ...[-3, -14, -24].map((z, i) => { const a = c(z), b = c(z - 9); return K(128 + i * 10, [a.x, a.y + 0.3, z], [b.x, b.y + i * 0.4, z - 9], 52, 3); }), K(162, [0.6, 0.9, -32], [-0.6, 1.2, -46], 46, p ? 5 : 14), K(192, p ? [-2, 3, Z + 13.6] : [-3.4, 2.7, Z + 13.6], [0, p ? 2.6 : 2.75, Z], 30, p ? 8.6 : 14.6), K(208, p ? [-1.2, 2.9, Z + 13.6] : [-2, 2.6, Z + 13.6], [0.2, p ? 2.6 : 2.75, Z], 30, p ? 8.6 : 14.6)],
    update({ f, t, dt, ptr }) {
      const m = sm(f, 58, 100); rope.set(W.map((a, i) => V().lerpVectors(a, T[i], m)), lerp(0.06, 0.085, m));
      const u = track(f, [[0, 0], [10, 0.4], [40, 1], [60, 1]]), u2 = track(f, [[60, 1], [100, 0.62], [150, 0.68], [196, 0.93], [216, 1]]); const g = f < 60 ? u : lerp(1, u2, sm(f, 60, 80)); rope.range(0, g); tip.at(g); tip.mesh.visible = g < 0.999;
      if (f < 168) {
        const h = hit(ptr, group, [0, 0, 1], [0, 0, 2]);
        for (const q of items) {
          const k = sm(f, q.at, q.at + 26), z = 1 - k; let x = lerp(q.L.x, q.T.x, k), y = lerp(q.L.y, q.T.y, k) + z * Math.sin(t * 0.5 + q.s * 9) * 0.12; const zz = lerp(q.L.z, q.T.z, k);
          if (h) { const n = near(h, x, y, 1.9, ptr.k); if (n) { x += (x - h.x) * n * 0.6; y += (y - h.y) * n * 0.6; } }
          D[q.d].put(q.k, x, y, zz, q.r[0] * z + z * t * 0.07, q.r[1] * z, q.r[2] * z + q.a * k, lerp(q.s, 1, k) * out(f, -20, 16));
        }
        D.forEach((d) => d.done());
      }
      D.forEach((d) => { d.mesh.visible = f < 168; });
      const h = hit(ptr, group, [0, 0, 1], [0, 0, Z + 0.9]);
      bars.forEach((b, i) => { const k = out(f, 150 + i * 7, 180 + i * 7), l = b.s.to(near(h, X[i], b.h / 2, 1.7, ptr.k), dt); b.g.scale.set(1, Math.max(0.001, k), 1); b.g.rotation.y = l * 0.35; const d = pop(f, 168 + i * 6, 186 + i * 6); b.gain.position.y = b.y + (1 - d) * 3 + l * 0.34; b.gain.scale.setScalar(Math.max(0.001, Math.min(1, d * 1.4))); });
    },
  };
}

/* 9. Skills: beads on the thread, then a full abacus you can push around. */
export function abacus(p: boolean): Built {
  const group = new THREE.Group(), add = (...m: THREE.Object3D[]) => group.add(...m), B = p ? 26 : 34;
  const pill = (s: string, size: number, dark: boolean, seg = 3) => { const g = new THREE.Group(), t = text(s, size, size * 0.1, { seg, bevel: 0, y: "base" }), L = widthOf(t) + size * 2, h = size * 2.35; move(t, 0, -size * 0.36, h / 2 + size * 0.03); g.add(mesh(rbox(L, h, h, h * 0.49, 4), mat(dark ? "ink" : "paper")), mesh(t, mat(dark ? "paper" : "ink"), [0, 0, 0], false)); return { g, L }; };
  // close up: a few beads on a sagging thread
  const cv = new THREE.CatmullRomCurve3(pts([[-24, 6, 7], [-14, 4.2, 4.6], [-7, 1.6, 2.6], [-3, 0.15, 1.2], [1, -0.3, 0], [5, 0.35, -1.6], [9, 1.8, -3.4], [15, 3, -4], [B - 11, 3.4, -1], [B - 8.4, 3.2, 0]]), false, "centripetal"), len = cv.getLength(), line = new Rope(300); line.set(cv.getPoints(90), 0.09); add(line.mesh);
  let s = 0.413 * len; const macro = (["Docker", "Hybrid Search", "Python", "Function Calling", "Hugging Face"]).map((x, i) => { const b = pill(x, 0.36, i % 2 === 1, 5); s += b.L / 2 + [0, 0.1, 0.6, 0.1, 0.1][i]; const r = { g: b.g, s, k: new Spring(12, 0.35) }; s += b.L / 2; add(b.g); return r; });
  // the board
  const size = 0.235, X = p ? 3.55 : 8.6, max = X * 2 - 0.9, rows: { g: number; b: { g: THREE.Group; L: number }[] }[] = [];
  skills.forEach((grp, gi) => { let row = { g: gi, b: [] as { g: THREE.Group; L: number }[] }, w = 0; const cap = p ? max : max * 0.97; grp.items.forEach((it) => { const b = pill(it, size, gi % 2 === 0); if (w + b.L > cap || (!p && row.b.length === 4)) { rows.push(row); row = { g: gi, b: [] }; w = 0; } row.b.push(b); w += b.L + 0.08; }); rows.push(row); });
  const gapY = p ? 0.67 : 0.95, gapG = p ? 0.42 : 0.28, H = (rows.length - 1) * gapY + 3 * gapG, y = (i: number) => H / 2 - i * gapY - rows[i].g * gapG, fh = H + 1.9;
  [-X, X].forEach((x) => add(mesh(rbox(0.5, fh, 0.9, 0.16), mat("ink"), [B + x, 0, 0]))); [1, -1].forEach((k) => add(mesh(rbox(2 * X + 0.5, 0.42, 0.9, 0.16), mat("ink"), [B, (k * fh) / 2, 0])));
  const hx = rows.map(() => 0);
  const beads = rows.map((r, i) => { add(mesh(tube(pts([[B - X, y(i), 0], [B, y(i), 0], [B + X, y(i), 0]]), 0.055, 12, 7), mat("orange"), [0, 0, 0], false)); const total = r.b.reduce((a, b) => a + b.L + 0.08, 0); let x = B - X + 0.42; const free = 2 * X - 0.86 - total; const list = r.b.map((b, j) => { x += b.L / 2; const o = { g: b.g, x, L: b.L, j }; x += b.L / 2 + 0.08; b.g.position.set(x, y(i), 0); add(b.g); return o; }); return { list, free, push: new Spring(11, 0.5), y: y(i) }; });
  const ex: P3[] = [[B + X + 0.2, y(rows.length - 1), 0], [B + X + 3, y(rows.length - 1) - 0.1, 0.6], [B + X + 8, -2.4, 1], [B + X + 14, -2, 0]], outR = new Rope(90); outR.set(pts(ex)); add(outR.mesh);
  const f1 = floor(-2.5, 0.2, 40), f2 = floor(-fh / 2 - 0.25, 0.24, 40); f1.position.x = -4; f2.position.x = B + 4; add(f1, f2); const d = V(), XA = V(1, 0, 0);
  return {
    group, entry: [[-24, 6, 7], [-14, 4.2, 4.6]], exit: [ex[2], ex[3]], sun: { d: [5, 10, 9], box: p ? 11 : 13 },
    keys: [K(14, [-7, 2.6, 9], [-3, 0.8, 1], 38, p ? 6 : 9), K(42, [-2.6, 1.2, 8], [-0.1, 0.15, 0], 36, p ? 5.4 : 9), K(54, [-1.8, 1.1, 8], [0.5, 0.15, 0], 36, p ? 5.4 : 9), K(104, p ? [B - 6, 1, 13] : [B - 12, 2.2, 12.5], [B - 1.2, 0, 0], 34, p ? 7.6 : 14), K(152, p ? [B - 0.6, 0.4, 27.5] : [B - 1.4, 0.6, 27.5], [B, p ? 0.75 : 0.25, 0], 24, p ? 8.5 : 21), K(170, p ? [B, 0.2, 27.5] : [B - 0.2, 0.4, 27.5], [B, p ? 0.75 : 0.25, 0], 24, p ? 8.5 : 21)],
    update({ f, dt, ptr }) {
      line.range(0, track(f, [[0, 0], [40, 0.8], [90, 1]])); outR.range(0, sm(f, 150, 185));
      if (f < 110) { const h = hit(ptr, group, [0, 0, 1], [0, 0, 0.8]); macro.forEach((b, i) => { const sl = (1 - out(f, 4 + (4 - i) * 5, 34 + (4 - i) * 3)) * 9, u = clamp((b.s - sl) / len, 0.02, 0.98), q = cv.getPointAt(u); cv.getTangentAt(u, d); const k = b.k.to(near(h, q.x, q.y, 1.7, ptr.k), dt); b.g.position.copy(q); b.g.position.y += k * 0.18; b.g.quaternion.setFromUnitVectors(XA, d); b.g.rotateX([0.05, -0.08, 0.12, -0.05, 0.1][i] - k * 0.5 + sl * 0.8); }); }
      if (f > 50) {
        const h = hit(ptr, group, [0, 0, 1], [0, 0, 0.2]);
        beads.forEach((r, i) => {
          const on = h && Math.abs(h.y - r.y) < gapY * 0.5 && Math.abs(h.x - B) < X ? ptr.k : 0, push = r.push.to(on ? clamp((h!.x - (B - X)) / (2 * X)) * on : 0, dt);
          if (on && h) hx[i] = h.x; let edge = Infinity; for (let j = r.list.length - 1; j >= 0; j--) { const b = r.list[j], a = 92 + (i / rows.length) * 22 + j * 6, k = pop(f, a, a + 32), start = b.x + r.free * (j === r.list.length - 1 ? 1 : 0.35 + ((i * 7 + j * 3) % 5) * 0.12); let x = lerp(Math.min(start, b.x + r.free), b.x, k); x += r.free * 0.55 * clamp(push * 2.2) * smooth(clamp((b.x + b.L / 2 - hx[i]) / 0.8 + 0.5)); if (x + b.L / 2 > edge - 0.04) x = edge - 0.04 - b.L / 2; edge = x - b.L / 2; b.g.position.x = x; b.g.rotation.x = (x - b.x) * 0.9; }
        });
      }
    },
  };
}

/* 10. Background: a street of years. The last one is still being drawn. */
export function years(p: boolean): Built {
  const group = new THREE.Group(), add = (...m: THREE.Object3D[]) => group.add(...m), ink = mat("ink"), G = 15;
  const solid = ["2023", "2024", "2026"].map((s, i) => { const g = new THREE.Group(), x = i * G, z = [0, -2.5, 0.5][i]; const ch = s.split("").map((c, j) => { const m = mesh(text(c, 3.4, 0.9, { y: "floor", bevel: 3 }), ink, [-3.6 + j * 2.4, 0, 0]); g.add(m); return { m, s: new Spring(10, 0.4) }; }); g.position.set(x, 0, z); add(g); return { g, x, z, ch }; });
  const x3 = 3 * G, z3 = -1.5, sh = "2028".split("").map((c, j) => ({ s: shapes(c, 3.4), j })), wires: THREE.BufferGeometry[] = [], eight: { m: THREE.Mesh; n: number }[] = [];
  sh.forEach(({ s, j }) => { const box = new THREE.Box2(); s.forEach((q) => q.getPoints(8).forEach((v) => box.expandByPoint(v))); const cx = (box.min.x + box.max.x) / 2; s.forEach((q) => [q, ...q.holes].forEach((o) => { const P = o.getSpacedPoints(64).map((v) => V(v.x - cx + x3 - 3.6 + j * 2.4, v.y - box.min.y + 0.06, 0)); P.pop(); [-0.4, 0.4].forEach((z) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((v) => v.clone().setZ(z3 + z)), true), 90, 0.034, 6, true); if (j === 3) { const m = mesh(g, mat("orange")); add(m); eight.push({ m, n: g.index!.count }); } else wires.push(g); }); })); });
  add(mesh(merge(wires), ink), floor(0, 0.3, 90)); (group.children[group.children.length - 1] as THREE.Object3D).position.x = 20;
  const all: P3[] = [[-22, 1, 8], [-14, 0.8, 5], [-7, 1.4, 2.4], [-4.9, 1.9, 1], [-2.4, 1.75, -0.9], [0, 1.6, 0.9], [2.4, 1.4, -0.9], [5, 1.9, 0.6], [G - 5, 1.9, -2], [G - 2.4, 1.7, -3.4], [G, 1.5, -1.5], [G + 2.4, 1.4, -3.4], [G + 5, 1.8, -1.6], [2 * G - 5, 1.8, 0.4], [2 * G - 2.4, 1.6, 1.5], [2 * G, 1.4, -0.5], [2 * G + 2.4, 1.3, 1.5], [2 * G + 5, 0.8, 1.6], [x3 - 6, 0.12, 0.6], [x3, 0.1, 0.4], [x3 + 5, 0.14, 0.2], [x3 + 10, 1, 1], [x3 + 16, 2, 2]];
  const rope = new Rope(520), tip = head(rope, 0.13), n = all.length - 1; rope.set(pts(all)); add(rope.mesh, tip.mesh); const F = p ? 11.4 : 16.4, up = p ? 2.2 : 2.9;
  return {
    group, entry: [all[0], all[1]], exit: [all[n - 1], all[n]], sun: { d: [6, 8, -5], box: 16 },
    keys: [K(12, [-8, 1.2, 13], [-3, 1.8, 0], 38, F), K(38, [-4.6, 1.5, 11], [0, up, 0], 37, F), K(48, [-3.4, 1.5, 11], [0.3, up, 0], 37, F), K(88, [G + 4.8, 1, 9.4], [G, up, -2.5], 38, F), K(98, [G + 5.2, 1, 9.4], [G + 0.4, up, -2.5], 38, F), K(138, [2 * G - 4, 1.2, 11.6], [2 * G, up, 0.5], 37, F), K(148, [2 * G - 3, 1.2, 11.6], [2 * G + 0.3, up, 0.5], 37, F), K(194, [x3 - 2.6, 2.1, 10.6], [x3, up, z3], 36, F), K(206, [x3 - 1.8, 2.1, 10.6], [x3 + 0.3, up, z3], 36, F)],
    update({ f, dt, ptr }) {
      const u = track(f, [[0, 0], [10, 2], [38, 7], [86, 12], [136, 17], [176, 20], [204, 20.4], [215, n]]) / n; rope.range(0, u); tip.at(u); tip.mesh.visible = u < 0.999;
      const e = sm(f, 168, 200); eight.forEach((q, i) => q.m.geometry.setDrawRange(0, Math.floor((q.n / 36) * clamp(e * 1.3 - i * 0.05)) * 36));
      solid.forEach((s, i) => { const h = hit(ptr, group, [0, 0, 1], [0, 0, s.z + 0.5]), a = i * 48 - 6; s.ch.forEach((c, j) => { const k = i ? 1 : pop(f, a + 4 + j * 5, a + 30 + j * 5), l = c.s.to(near(h, s.x - 3.6 + j * 2.4, 1.7, 2, ptr.k), dt); c.m.position.y = (1 - k) * -4.4 + l * 0.32; c.m.rotation.y = l * -0.34; c.m.rotation.x = l * 0.05; }); });
    },
  };
}

/* 1 and 11. The portrait: opening and ending share one face and one framing. */
export const FACE_X = (p: boolean) => (p ? 32 : 44), LINE_Y = (p: boolean) => (p ? -5.6 : -3.3);
export function face(p: boolean, portrait: ReturnType<typeof makePortrait>, ending: boolean): Built {
  const group = new THREE.Group(), X = ending ? FACE_X(p) : 0, u = portrait.u, Y = LINE_Y(p);
  const add = (...m: THREE.Object3D[]) => group.add(...m), view = (f: number, dx = 0, z = 15.4): Key => p ? K(f, [X + dx, -3.1, z], [X, -3.1, 0], 36, 9.6) : K(f, [X - 3.6 + dx, -0.1, z], [X - 3.6, -0.1, 0], 34, 17.4);
  const drop = ball(0.13, mat("orange"), [0, 0, 0]); add(drop);
  if (!ending) {
    const P: P3[] = [[-34, Y, 1.2], [-16, Y, 1.2], [-6, Y, 1.2], [0, Y, 1.2], [6, Y, 1.2], [13, Y, 1.2], [18, Y + 0.4, 1.6]], r = new Rope(160); r.set(pts(P), 0.05); add(r.mesh); const x0 = p ? 1.6 : 0.8, mid = (2 + (x0 + 6) / 6) / 6;
    return {
      group, entry: [P[0], P[1]], exit: [P[5], P[6]],
      keys: [K(0, [p ? 3 : 5, -0.6, 5], [p ? 1.5 : 3, -0.4, 0], 46, p ? 3 : 5), view(118, 0.8, 16.6), view(300), view(312), p ? K(380, [6, -3.6, 15], [5, -3.6, 0], 36, 10) : K(380, [6, -1, 15], [6, -1.4, 0], 35, 16)],
      update({ f }) {
        u.uForm.value = track(f, [[0, 0.02], [130, 1]]); u.uStreak.value = 1 - 0.55 * sm(f, 170, 260); u.uOut.value = sm(f, 318, 384);
        const fall = clamp((f - 128) / 40), y = lerp(-1, Y, fall * fall); drop.visible = f > 112 && f < 178; drop.scale.setScalar(Math.max(0.001, pop(f, 112, 128))); drop.position.set(x0, f > 168 ? Y : y, 1.2);
        const g = sm(f, 166, 200); r.range(mid - g * mid, mid + g * (1 - mid)); r.mesh.visible = f > 166;
      },
    };
  }
  // 11: the offer, then the face again
  const o1 = p ? [mesh(text("Open to", 1.9, 0.6, { y: "base", left: true }), mat("ink"), [-4.3, 3.1, -1.1])] : [mesh(text("Open to", 2, 0.6, { y: "base", left: true }), mat("ink"), [-4.9, 3.1, -1.1])];
  const rem = mesh(text("Remote", p ? 2.55 : 2.75, 0.7, { serif: true, y: "floor", left: true }), mat("ink"), [-4.2, 0, 1.4]), s1 = new Spring(10, 0.4), s2 = new Spring(10, 0.4);
  add(...o1, rem, mesh(rbox(20, 3.07, 8, 0.05), mat("paper"), [4.6, 1.535, -5.42]), floor(0, 0.3, 40)); const top = floor(3.085, 0.2, 1); top.scale.set(20, 7.6, 1); top.position.set(4.6, 3.085, -5.4); add(top);
  const P: P3[] = [[-22, 1.6, -5], [-15, 0.8, -3], [-8.5, 0.5, 0], [-5.4, 0.12, 2.7], [-1, 0.1, 3.1], [3, 0.1, 2.9], [5.4, 0.12, 1.5], [6.6, 0.6, 0.4], [10, 0.4, 1.4], [20, -0.6, 1.8], [X - 14, Y + 0.6, 1.5], [X - 9, Y, 1.2], [X - 3, Y, 1.2], [X + 3, Y, 1.2], [X + 9, Y, 1.2], [X + 16, Y, 1.2]], r = new Rope(420), n = P.length - 1; r.set(pts(P), 0.075); add(r.mesh); drop.visible = false;
  return {
    group, entry: [P[0], P[1]], exit: [P[n - 1], P[n]], sun: { d: [8, 7, -4], box: 14 },
    keys: [K(14, [-9, 1.6, 15], [-3, 2, 0], 36, 12), K(52, [-4.2, 2.3, 13.6], p ? [0.2, 2.5, 0] : [0.35, 2.3, 0], 34, p ? 11.4 : 13.4), K(66, [-3.4, 2.2, 13.8], p ? [0.4, 2.5, 0] : [0.6, 2.3, 0], 34, p ? 11.4 : 13.4), view(140, -1.2, 17), view(214), view(280)],
    update({ f, dt, ptr }) {
      const k = pop(f, 8, 40), h = hit(ptr, group, [0, 0, 1], [0, 0, 0.6]), a = s1.to(near(h, -1, 4, 3.4, ptr.k), dt), b = s2.to(near(h, 0, 1.2, 3.4, ptr.k), dt);
      o1.forEach((m) => { m.position.y = 3.1 + (1 - k) * 5 + a * 0.25; m.rotation.x = -a * 0.1; }); rem.position.y = (1 - pop(f, 18, 50)) * -4 + b * 0.2; rem.rotation.y = b * -0.12;
      r.range(track(f, [[196, 0], [236, 1]]), track(f, [[0, 0], [48, 6 / n], [84, 8 / n], [150, 1]]));
      rem.parent!.children.forEach((c) => { if (c !== r.mesh && c !== drop) c.visible = f < 136; });
      if (f > 72) { portrait.mesh.position.x = X; u.uForm.value = track(f, [[84, 0.02], [176, 1]]); u.uStreak.value = 1 - 0.5 * sm(f, 170, 230); u.uOut.value = 0; }
    },
  };
}
export type { MatName };
