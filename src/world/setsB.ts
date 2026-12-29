import * as THREE from "three";
import { ALABASTER, Built, CHARCOAL, Inst, Key, ORANGE, P3, Rope, Spring, V, ball, clamp, floor, hit, lerp, mat, mesh, near, out, pop, pts, random, rbox, rgb, sample, sm, smooth, text, tone, track, tube } from "./lib";

const K = (f: number, c: P3, l: P3, v: number, fit: number): Key => ({ f, c, l, v, fit });

/* a printed page: real lines of type, one matched line in orange */
const page = (dark: boolean, hitAt: number) => {
  const c = document.createElement("canvas"); c.width = 256; c.height = 352; const g = c.getContext("2d")!; g.scale(0.5, 0.5);
  g.fillStyle = dark ? "#2a2826" : "#FBF6EC"; g.fillRect(0, 0, 512, 704); g.fillStyle = dark ? ALABASTER : CHARCOAL; g.fillRect(48, 56, 250, 26);
  for (let i = 0; i < 15; i++) { g.globalAlpha = i === hitAt ? 1 : dark ? 0.5 : 0.34; g.fillStyle = i === hitAt ? ORANGE : dark ? ALABASTER : CHARCOAL; g.fillRect(48, 122 + i * 34, i % 5 === 4 ? 230 : 380 + ((i * 53) % 36), i === hitAt ? 16 : 9); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

/* 5. Vidilearn, find the answer: comb the crate, braid the strands, hand over the winner. */
export function find(p: boolean): Built {
  const group = new THREE.Group(), add = (...m: THREE.Object3D[]) => group.add(...m), B = 24, D = 44, N = 46;
  const faceM = (d: boolean, h: number) => new THREE.MeshBasicMaterial({ map: page(d, h) });
  const plain = faceM(false, -1), found = faceM(false, 6), win = faceM(true, 6), win2 = faceM(true, 4);
  const body = rbox(2.2, 3.03, 0.07, 0.03, 1), face = new THREE.PlaneGeometry(2.12, 2.93); face.translate(0, 0, 0.039);
  const bodies = new Inst(body, mat("paper"), N), faces = new Inst(face, plain, N, false); add(bodies.mesh, faces.mesh);
  const sheet = (m: THREE.Material, dark: boolean) => { const g = new THREE.Group(); g.add(mesh(body, mat(dark ? "ink" : "paper")), mesh(face, m, [0, 0, 0], false)); add(g); return g; };
  const HITS = [17, 24, 31, 37], hits = HITS.map((_, k) => sheet(k === 2 ? win : found, k === 2)), lift = Array.from({ length: N }, () => new Spring(18, 0.55));
  const ranked = Array.from({ length: 7 }, (_, i) => sheet(i === 6 ? win2 : i > 3 ? found : plain, i === 6)), rs = ranked.map(() => new Spring(14, 0.5));
  const best = sheet(win2, true), bs = new Spring(9, 0.6);
  const back = Array.from({ length: 8 }, (_, i) => { const s = sheet(plain, false); s.position.set(D - 3.4 - i * 0.6 + (i % 3) * 0.3, -0.1 + (i % 2) * 0.4, -3.4 - i * 1.1); s.rotation.set(0, 0.3 + i * 0.05, (i % 2 ? 1 : -1) * 0.05); return s; });
  const spheres = ([[2.75, 0.1, 0.05], [4, 0.45, -1.9], [5.4, 0.75, -4.2], [7.1, 1.02, -6.7]] as P3[]).map((q, i) => { const s = ball(0.44 - i * 0.04, mat("gloss"), [D + q[0], q[1], q[2]]); add(s); return { s, q, sp: new Spring(12, 0.4) }; });
  const f1 = floor(-1.52, 0.22, 44), f2 = floor(-1.8, 0.22, 50); f1.position.x = -8; f2.position.x = 40; add(f1, f2);
  const a: P3[] = [], b: P3[] = [];
  for (let i = 0; i <= 44; i++) { const u = i / 44, x = B - 12 + u * 20, k = Math.max(0, 1 - u * 1.9), r = 0.17 + k * 1.7, t = u * 22; a.push([x, -0.95 + Math.cos(t) * r * 0.8 + k * 0.7, 1.7 + Math.sin(t) * r * 0.55]); b.push([x, -0.95 - Math.cos(t) * r * 0.8 + k * 0.7, 1.7 - Math.sin(t) * r * 0.55]); }
  const headA: P3[] = [[-20, 2.4, 6], [-14, 1.2, 1.6], [-10, 1.6, 0.3], [-5, 1.7, 0.32], [0, 1.75, 0.3], [4, 1.75, 0.32], [7.6, 1.7, 0.7]];
  const tail: P3[] = [[D - 9, -0.8, 0], [D - 4, -0.9, 0], [D - 1.6, -0.2, 0.95], [D - 0.3, 0.43, 0.52], [D + 1.1, 0.5, 0.55], [D + 2.7, 0.1, 0.1], [D + 4, 0.45, -1.9], [D + 5.4, 0.75, -4.2], [D + 7.1, 1.02, -6.7], [D + 10, 0.4, -10], [D + 14, -1.5, -13]];
  const main = [...headA, ...a, ...tail], rA = new Rope(620), rB = new Rope(300); rA.set(pts(main), 0.06);
  const second: P3[] = [[-14, 1.2, 1.6], [-10, 0.9, -0.2], [-6, 0.3, -0.5], [-2, 1.1, 0.55], [2, 0.2, -0.45], [6, 1.05, 0.5], [8.6, 0.6, 1.2], ...b]; rB.set(pts(second), 0.06); add(rA.mesh, rB.mesh);
  const nA = main.length - 1, nB = second.length - 1;
  return {
    group, entry: [main[0], main[1]], exit: [main[nA - 1], main[nA]], sun: { d: [6, 12, 7], box: 13 },
    keys: [
      K(18, [-3, 3.4, 11], [-3, 0.7, 0], 32, p ? 7 : 12), K(62, [7.2, 4, 8.2], [0.6, p ? 1.6 : 1.75, 0], 30, p ? 5.6 : 9.6), K(76, [7.6, 3.7, 7.8], [1, p ? 1.6 : 1.75, 0], 30, p ? 5.6 : 9.6),
      K(130, p ? [B + 1, 2.5, 11.5] : [B - 3.2, 2.5, 11.5], p ? [B + 1.9, 0.55, 0] : [B + 0.25, 0.6, 0], 30, p ? 6.6 : 11.4), K(146, p ? [B + 1.4, 2.5, 11.4] : [B - 2.4, 2.5, 11.4], p ? [B + 2.1, 0.55, 0] : [B + 0.5, 0.6, 0], 30, p ? 6.6 : 11.4),
      K(202, [D + 2.6, 0.8, 7.6], p ? [D + 0.6, 0, 0] : [D + 1.35, 0.1, 0], 32, p ? 6.3 : 7.6), K(216, [D + 3, 0.9, 7.4], p ? [D + 0.9, 0, 0] : [D + 1.5, 0.1, 0], 32, p ? 6.3 : 7.6),
    ],
    update({ f, t, dt, ptr }) {
      const tipX = lerp(-9.5, 8, sm(f, 16, 60));
      rA.range(0, track(f, [[0, 0], [16, 2], [60, 6], [84, 7], [126, 7 + 44], [160, 7 + 46], [206, 7 + 49], [226, nA]]) / nA);
      rB.range(0, track(f, [[14, 0], [60, 5], [84, 7], [130, nB]]) / nB);
      if (f < 130) {
        const h = hit(ptr, group, [0, 1, 0], [0, 1.4, 0]);
        for (let i = 0; i < N; i++) {
          const x = -9 + i * 0.36, k = HITS.indexOf(i), l = lift[i].to(h && Math.abs(h.z) < 2.4 ? Math.max(0, 1 - Math.abs(h.x - x) / 0.9) * ptr.k : 0, dt);
          const y = l * 0.42 + (k >= 0 ? pop(tipX, x, x + 2.6) * 0.95 : 0), rz = l * -0.03, ry = Math.PI / 2 - 0.13 - l * 0.12;
          if (k >= 0) { hits[k].position.set(x, y, 0); hits[k].rotation.set(0, ry, rz); bodies.put(i, 0, -50, 0); faces.put(i, 0, -50, 0); }
          else { bodies.put(i, x, y, 0, 0, ry, rz); faces.put(i, x, y, 0, 0, ry, rz); }
        }
        bodies.done(); faces.done();
      }
      const w = hit(ptr, group, [0, 0, 1], [0, 0, 0]);
      const order = [3, 0, 5, 1, 6, 2, 4]; // where each result sits before ranking
      ranked.forEach((s, i) => {
        const inn = out(f, 88 + i * 4, 116 + i * 4), k = sm(f, 112 + i * 1.5, 138 + i * 1.2), u = i / 6, o = order[i] / 6, q = lerp(o, u, k), x = B - 4.7 + q * 8.6, arc = Math.sin(k * Math.PI);
        const l = rs[i].to(near(w, x, 0.6 + u, 1.5, ptr.k), dt);
        s.position.set(x, -0.15 + lerp(0.35, u * u * 1.35, k) - (1 - inn) * 4.4 + arc * 0.5 + l * 0.3, -2.6 + lerp(0.4, u * 2.7, k) + arc * (i % 2 ? 1.4 : -1)); s.rotation.set(-0.05, 0.38 - u * 0.2 + arc * 0.4 - l * 0.12, (1 - k) * 0.14 * (i % 2 ? 1 : -1)); s.scale.setScalar(0.72 + lerp(0.12, u * 0.36, k));
      });
      const e = sm(f, 160, 198), tx = bs.to(w ? clamp((w.x - D) / 6, -1, 1) * ptr.k : 0, dt);
      best.position.set(D - 0.35, 0.1 + (1 - e) * -0.6 + Math.sin(t * 0.8) * 0.03, 0.3); best.rotation.set(-0.04, 0.34 + (1 - e) * 2.2 + tx * 0.35, 0.02); best.scale.setScalar(1.12);
      back.forEach((s, i) => { s.position.y = -0.1 + (i % 2) * 0.4 + Math.sin(t * 0.6 + i) * 0.06; });
      spheres.forEach((s, i) => { const k = s.sp.to(near(w, D + s.q[0], s.q[1], 1.6, ptr.k), dt); s.s.scale.setScalar(Math.max(0.001, pop(f, 186 + i * 7, 204 + i * 7)) * (1 + k * 0.22)); });
    },
  };
}

/* filaments of light: one buffer, one draw. They draw on with uK and carry moving pulses. */
type Fil = { p: P3[]; r: number; c: string; k: number; s: number; at?: [number, number] };
function filaments(list: Fil[], tail: number) {
  const pos: number[] = [], uu: number[] = [], col: number[] = [], idx: number[] = [], S = 26, R = 3;
  for (const l of list) {
    const base = pos.length / 3, P = sample(pts(l.p), S), c = rgb(l.c);
    for (let i = 0; i <= S; i++) { const T = P[Math.min(S, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), n = V(0, 1, 0).cross(T).normalize(), b = T.clone().cross(n); for (let j = 0; j < R; j++) { const a = (j / R) * 6.283; pos.push(P[i].x + (n.x * Math.cos(a) + b.x * Math.sin(a)) * l.r, P[i].y + (n.y * Math.cos(a) + b.y * Math.sin(a)) * l.r, P[i].z + (n.z * Math.cos(a) + b.z * Math.sin(a)) * l.r); uu.push(i / S, l.s, l.at?.[0] ?? 0, l.at?.[1] ?? 1); col.push(c.x, c.y, c.z, l.k); } }
    for (let i = 0; i < S; i++) for (let j = 0; j < R; j++) { const q = base + i * R + j, w = base + i * R + ((j + 1) % R); idx.push(q, w, q + R, w, w + R, q + R); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(uu, 4)); g.setAttribute("aC", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
  const u = { uK: { value: 0 }, uT: { value: 0 }, uTail: { value: tail }, uDim: { value: 1 }, uPtr: { value: new THREE.Vector3(99, 0, 99) }, uPK: { value: 0 }, uBg: { value: rgb(CHARCOAL) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec4 aU, aC; uniform vec3 uPtr; uniform float uPK, uT; varying vec4 vC; varying vec4 vU;
      void main() { vec3 p = position; vec2 d = p.xz - uPtr.xz; float q = exp(-dot(d, d) * .5) * uPK; p.y += q * (.35 + aU.y * .7); p.z += q * sin(aU.y * 40.) * .4; p.y += sin(uT * 1.4 + aU.y * 30. + p.x * .7) * .012; vC = aC; vC.a *= 1. + q; vU = aU; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: /* glsl */ `uniform float uK, uT, uTail, uDim; uniform vec3 uBg; varying vec4 vC, vU;
      void main() { float k = clamp((uK - vU.z) / (vU.w - vU.z), 0., 1.); if (vU.x > k) discard;
        float e = uTail + (1. - uTail) * vU.x * vU.x; float pulse = smoothstep(.9, 1., fract(vU.x * .8 - uT * (.22 + vU.y * .3) + vU.y * 7.)) * .8; float tip = smoothstep(.12, 0., k - vU.x) * step(k, .999) * .8;
        gl_FragColor = vec4(mix(uBg, vC.rgb, clamp((e * vC.a + pulse + tip) * uDim, 0., 1.)), 1.); }` });
  const x = new THREE.Mesh(g, m); x.frustumCulled = false; return { mesh: x, u };
}
let glowT: THREE.CanvasTexture | null = null;
/** soft pool of orange light lying on a surface */
function glow(w: number, h: number, p: P3, flat = true, o = 0.5) {
  if (!glowT) { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.25, 0.55], [0.55, 0.16], [1, 0]].forEach(([s, a]) => r.addColorStop(s, `rgba(255,79,0,${a})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); glowT = new THREE.CanvasTexture(c); glowT.colorSpace = THREE.SRGBColorSpace; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, opacity: o, depthWrite: false, fog: false })); if (flat) m.rotation.x = -Math.PI / 2; m.position.set(...p); m.renderOrder = 3; return m;
}

/* 6. Benchmark: two cores on a dark board, light racing to 429, three trails drawn to scale. */
export function bench(p: boolean): Built {
  const group = new THREE.Group(), add = (...m: THREE.Object3D[]) => group.add(...m), rnd = random(41), B = 30, R = p ? 58 : 62;
  const lit = new THREE.MeshBasicMaterial({ color: ORANGE }), dark = mat("dark");
  add(mesh(rbox(11, 0.5, 8, 0.12), dark, [0, -0.3, 0], false), glow(9, 9.5, [-2.15, 0.02, 0], true, 0.75), glow(9, 9.5, [2.15, 0.02, 0], true, 0.75));
  const blocks: { x: number; z: number; h: number; s: Spring }[] = [], cg = rbox(0.38, 1, 0.37, 0.03, 1); cg.translate(0, 0.5, 0);
  [-2.15, 2.15].forEach((cx) => { const pl = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.1, 4.3), lit); pl.position.set(cx, 0.1, 0); add(pl); for (let a = 0; a < 7; a++) for (let b = 0; b < 9; b++) { if (rnd() < 0.06) continue; blocks.push({ x: cx - 1.5 + a * 0.5, z: -1.92 + b * 0.48, h: 0.12 + rnd() ** 2 * 0.5, s: new Spring(16, 0.4) }); } });
  const chips = new THREE.InstancedMesh(cg, dark, blocks.length); chips.frustumCulled = false; add(chips);
  const caps = new Inst(rbox(0.42, 0.24, 0.32, 0.03, 1), dark, 46, false), pins = new Inst(new THREE.BoxGeometry(16, 0.03, 0.07), mat("num"), 26, false);
  for (let a = 0; a < 46; a++) { const e = a % 2 ? 1 : -1, side = a % 4 < 2, t = -1 + 2 * ((a >> 2) / 11); caps.put(a, side ? e * 4.75 : t * 4.6, 0.08, side ? t * 3.1 : e * 3.2); }
  for (let i = 0; i < 26; i++) pins.put(i, (i % 2 ? 1 : -1) * 13.6, -0.48, -3.6 + (i >> 1) * 0.6);
  add(caps.mesh, pins.mesh);
  const e1: P3[] = [[-22, 5, 10], [-16, 2.2, 7], [-10, 0.6, 3.4], [-6.4, 0.32, 1.6], [-4.6, 0.2, 0.9], [-3.6, 0.14, 0.7]], r1 = new Rope(140, lit), r2 = new Rope(60, lit); r1.set(pts(e1), 0.08); r2.set(pts([[3.6, 0.14, 0.4], [5, 0.24, 0.4], [7, 0.1, 0.8], [9, 0.2, 1]]), 0.08); r1.mesh.castShadow = r2.mesh.castShadow = false; add(r1.mesh, r2.mesh);
  // light racing to 429, over black glass
  const list: Fil[] = [];
  for (let i = 0; i < 150; i++) { const a = rnd() - 0.5, z0 = a * 7.5 + 1.2, y0 = 0.06 + rnd() ** 2 * 1.5, z1 = -0.2 + a * 3.6; list.push({ p: [[B - 21, y0 * 0.6, z0 * 0.5 + 1], [B - 13, y0, z0], [B - 7, y0 * 0.6 + 0.04, z0 * 0.62 + z1 * 0.38], [B - 3.4, 0.05 + y0 * 0.3, z1], [B - 1.7 - Math.abs(a) * 0.6 + rnd() * 0.5, 0.05 + y0 * 0.22, z1 * 0.92]], r: 0.007 + rnd() * 0.02, c: rnd() < 0.1 ? "#FFC9A3" : ORANGE, k: 0.6 + rnd() * 0.7, s: rnd(), at: [rnd() * 0.3, 0.75 + rnd() * 0.25] }); }
  const race1 = filaments(list, 0.25), big = mesh(text("429", 3.1, 0.95, { y: "floor", bevel: 3 }), mat("num"), [B - 0.1, 0.02, -0.4], false); big.rotation.y = p ? -0.7 : -0.98;
  // trails to scale: one unit is 1/U of a millisecond
  const U = p ? 150 : 66, X0 = p ? -3.6 : -9.3, q = (v: number) => R + X0 + v / U, gap = p ? 3.2 : 2.9, l2: Fil[] = [];
  ([[36, gap, ALABASTER, 24, 1], [429, 0, ORANGE, 84, 1.15], [976, -gap, "#A79F92", 40, 0.8]] as const).forEach(([v, z, c, n, br]) => { for (let i = 0; i < n; i++) { const a = (rnd() + rnd() - 1) * 0.62, y = 0.05 + rnd() ** 2 * 0.55; l2.push({ p: [[q(0), y, z + a], [q(v * 0.35), y * 0.9, z + a], [q(v * 0.7), y * 0.7, z + a * 0.8], [q(v), 0.05 + y * 0.55, z + a * 0.62]], r: 0.01 + rnd() * 0.02, c: c === ORANGE && rnd() < 0.1 ? "#FFC9A3" : c, k: (0.35 + rnd() * 0.8) * br, s: rnd(), at: [0, v / 976] }); } });
  const race2 = filaments(l2, 0.3), tags = ([[36, gap], [429, 0], [976, -gap]] as const).map(([v, z]) => { const m = mesh(text(v + " ms", v === 429 ? 1.25 : 0.95, 0.3, { y: "floor", left: true }), v === 429 ? mat("orange") : mat("paper"), [0, 0.02, z], false); return { m, v, x: p ? q(v === 976 ? 976 : v) + (v === 976 ? -4.6 : 0.3) : q(v) + 0.42, z: z + (p && v === 976 ? -1.3 : 0), s: new Spring(14, 0.45) }; });
  const grid = new Inst(new THREE.BoxGeometry(0.02, 0.006, 9.4), new THREE.MeshBasicMaterial({ color: "#4A4641" }), 11, false); for (let t = 0; t <= 10; t++) grid.put(t, q(t * 100), 0.012, -0.1);
  // mirrored copies under a sheet of smoked glass
  const real = new THREE.Group(); real.add(big, race1.mesh, race2.mesh, ...tags.map((t) => t.m)); const refl = real.clone(true); refl.scale.y = -1;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(95, 60), new THREE.MeshBasicMaterial({ color: CHARCOAL, transparent: true, opacity: 0.84 })); glass.rotation.x = -Math.PI / 2; glass.position.set(B + 26, 0, 0); glass.renderOrder = 1; refl.traverse((o) => { o.renderOrder = 0; }); real.traverse((o) => { o.renderOrder = 2; });
  add(refl, glass, real, grid.mesh, glow(8, 7, [B - 2.4, 0.03, 0], true, 0.7), glow(9, 3.2, [q(300), 0.03, 0], true, 0.45));
  const xs = tags[1].x + 4.4, r3 = new Rope(90), ex: P3[] = [[xs, 0.3, 0], [xs + 2, 0.3, 0.2], [R + 13, 1, 1], [R + 19, 1.4, 1.6]]; r3.set(pts(ex)); add(r3.mesh);
  const M = new THREE.Matrix4();
  return {
    group, entry: [e1[0], e1[1]], exit: [ex[2], ex[3]],
    keys: [
      K(18, [-13, 7, 13], [-3, 0.4, 0], 38, p ? 9 : 14), K(50, [-5, 5.6, 8.4], [0.15, 0, 0.1], 36, p ? 9.4 : 10.8), K(62, [-3.6, 5.9, 8.4], [0.4, 0, 0.1], 36, p ? 9.4 : 10.8),
      K(116, [B - 11.2, 1.75, 5.6], [B - 0.7, 1.4, -0.35], 40, p ? 8.2 : 12), K(130, [B - 10.8, 1.9, 6.2], [B - 0.6, 1.4, -0.35], 40, p ? 8.2 : 12),
      K(186, p ? [R - 0.6, 12, 13] : [R - 2.6, 9.2, 16.4], p ? [R + 0.7, 0, -0.2] : [R - 0.4, 0.25, -0.1], 37, p ? 11 : 20), K(204, p ? [R, 11.6, 13] : [R - 1.6, 9, 16.4], p ? [R + 0.7, 0, -0.2] : [R - 0.2, 0.25, -0.1], 37, p ? 11 : 20),
    ],
    update({ f, t, dt, ptr }) {
      r1.range(0, sm(f, 0, 40)); r2.range(0, sm(f, 52, 72)); r3.range(0, sm(f, 194, 216));
      tone(glass.material.color, 1 - sm(f, 216, 244)); glass.material.opacity = 0.84 * (1 - sm(f, 222, 238)); refl.visible = f < 228; // the floor leaves with the dark
      const h = hit(ptr, group, [0, 1, 0], [0, 0.3, 0]);
      blocks.forEach((b, i) => { const l = b.s.to(h ? near(V(h.x, h.z, 0), b.x, b.z, 1.5, ptr.k) : 0, dt), breathe = 1 + Math.sin(t * 2 + b.x * 2 + b.z) * 0.06; M.makeScale(1, b.h * breathe + l * 0.55, 1).setPosition(b.x, 0.14, b.z); chips.setMatrixAt(i, M); }); chips.instanceMatrix.needsUpdate = true;
      race1.u.uK.value = sm(f, 60, 112); race2.u.uK.value = seg2(f, 138, 184);
      for (const r of [race1, race2]) { r.u.uT.value = t; if (h) r.u.uPtr.value.copy(h); r.u.uPK.value = ptr.k; }
      const e = pop(f, 76, 108); big.scale.set(1, Math.max(0.001, e), 1); refl.children[0].scale.copy(big.scale);
      tags.forEach((g, i) => { const k = pop(seg2(f, 138, 184), (g.v / 976) * 0.98, (g.v / 976) * 0.98 + 0.12), l = g.s.to(h ? near(V(h.x, h.z, 0), g.x + 1.8, g.z, 2.4, ptr.k) : 0, dt); [g.m, refl.children[3 + i]].forEach((m) => { m.position.set(g.x, 0.02 + l * 0.25, g.z); m.scale.setScalar(Math.max(0.001, k)); m.rotation.y = (1 - k) * -0.8; }); });
    },
  };
}
const seg2 = (f: number, a: number, b: number) => { const k = clamp((f - a) / (b - a)); return 1 - (1 - k) ** 1.6; };

/* 7. Repo engine: eighteen repositories, one knot, one clean cable. */
export function repos(p: boolean): Built {
  const group = new THREE.Group(), add = (...m: THREE.Object3D[]) => group.add(...m), ink = mat("ink"), B = 28, C = 54, HOT = 9;
  const nodes = Array.from({ length: 18 }, (_, i) => {
    const r = i % 6, l = Math.floor(i / 6), y = -1.55 + l * 1.75, z = (-4.6 + r * 1.85 + l * 0.3) * (p ? 0.8 : 1), x = -6.6 + Math.abs(r - 2.5) * 0.35 + l * 0.3, hot = i === HOT, a = i * 2.4;
    const box = mesh(rbox(0.85, 0.85, 0.85, 0.13), hot ? mat("orange") : ink, [x, y, z]), P = pts([[x + 0.3, y, z], [x + 2.2, y * 0.95 + 0.03, z * 0.96], [x + 5, y * 0.5 + 0.25, z * 0.5], [1.4, 0.45 + Math.sin(a) * 0.4, Math.cos(a) * 0.45], [3.4, 0.45 + Math.sin(a + 0.8) * 0.24, Math.cos(a + 0.8) * 0.24], [5.2, 0.45, 0]]);
    const thick = hot ? 0.09 : 0.05, line = mesh(tube(P, thick, 44, 6), hot ? mat("orange") : ink), lit = mesh(tube(P, 0.085, 44, 6), mat("orange")), pulse = ball(0.13, mat("orange"), [0, 0, 0]); lit.visible = false; pulse.visible = !hot;
    const cv = new THREE.CatmullRomCurve3(P, false, "centripetal"), len = line.geometry.index!.count; add(box, line, lit, pulse); return { box, line, lit, pulse, cv, len, x, y, z, i, s: new Spring(14, 0.42) };
  });
  const main = ball(1.35, mat("gloss"), [5.4, 0.45, 0]), ms = new Spring(10, 0.35); add(main);
  const hz = nodes[HOT], inn = new Rope(80); inn.set(pts([[-24, 1.4, -4], [-16, 1.6, -2], [-10, 0.6, hz.z], [hz.x - 0.4, hz.y, hz.z]])); add(inn.mesh);
  const f1 = floor(-2.1, 0.22, 34), f2 = floor(-3.4, 0.16, 30), f3 = floor(-1.75, 0.24, 36); f1.position.x = 0; f2.position.x = B + 1; f3.position.x = C + 8; add(f1, f2, f3);
  // the knot: three strands, tied and then pulled straight
  const k = 0.86, ofs: P3[] = [[0, 0, 0], [0.2, 0.24, 0.12], [-0.14, 0.3, -0.2]], Q = 96;
  const strands = ofs.map((o, j) => {
    const L: P3[] = [[B - 21.2, 0.45, 0], [B - 15, -0.4 + j * 0.5, 1.2 - j * 0.6], [B - 9, -1.2 + j * 0.5, 1.3], [B - 4.5, -1.35 + j * 0.2, 1.25]], tied: P3[] = [...L]; for (let i = 0; i <= 30; i++) { const t = 0.42 + (i / 30) * (Math.PI * 2 - 0.84); tied.push([B + (Math.sin(t) + 2 * Math.sin(2 * t)) * k + o[0], (Math.cos(t) - 2 * Math.cos(2 * t)) * k + 0.2 + o[1], -Math.sin(3 * t) * 0.95 + o[2]]); }
    const E: P3[] = [[B + 4.5, -0.9, -1.1], [B + 9, -0.3 + j * 0.3, -1.6], [B + 14, -0.1, -4], [C - 7.4, -0.1, -9.4]]; tied.push(...E);
    const loose: P3[] = [...L, [B, -0.9 + j * 0.32, 0.2 - j * 0.3], ...E], rope = new Rope(260); add(rope.mesh); return { rope, a: sample(pts(tied), Q), b: sample(pts(loose), Q), o };
  });
  for (let i = 0; i < 9; i++) add(mesh(tube(pts([[B - 22, 0.4 + (i - 4) * 0.05, -0.3], [B - 15, -1.7 + i * 0.52, -2.8], [B - 6, -1.9 + i * 0.5, -3.6 - (i % 3) * 0.5], [B, -1.8 + i * 0.5, -4], [B + 7, -1.3 + i * 0.34, -3.8 - (i % 2) * 0.6], [B + 14, -0.5 + i * 0.1, -6], [C - 6.6, -0.1 + (i - 4) * 0.06, -9.2]]), 0.05, 70, 5), ink, [0, 0, 0], false));
  // the cable
  const R = 0.33, ax = (t: number) => V(C + 2.1 - t * 7.5, -0.1 - t * 0.05, 3.4 - t * 13 + t * t * 1.5), d = V(-0.46, 0, -0.89).normalize(), sx = V(0, 1, 0).cross(d).normalize(), sy = d.clone().cross(sx);
  const cores = Array.from({ length: 18 }, (_, i) => { const inner = i < 6, rope = new Rope(48, mat("gloss")), e = ball(R * 0.985, mat("gloss"), [0, 0, 0]); add(rope.mesh, e); return { rope, e, r: (inner ? 2 : 3.95) * R, a: inner ? (i * Math.PI) / 3 : ((i - 6) * Math.PI) / 6 + 0.26, i }; });
  const thread: P3[] = []; for (let i = 6; i >= 0; i--) { const q = ax(i / 6); thread.push([q.x, q.y, q.z]); } thread.push([C + 3.1, -0.1, 4.4], [C + 4.4, -0.3, 5], [C + 7, -1.1, 5], [C + 12, -1.3, 3.4], [C + 18, -0.6, 2]);
  const core = new Rope(180); core.set(pts(thread), R * 0.9); add(core.mesh); let lastYaw = 99;
  return {
    group, entry: [[-24, 1.4, -4], [-16, 1.6, -2]], exit: [thread[10], thread[11]], sun: { d: [4, 11, 7], box: 14 },
    keys: [
      K(18, [-12, 2.4, 11], [-4.4, 0.4, 0], 40, p ? 9 : 14), K(76, p ? [-6.6, 5, 12.8] : [-6.4, 3.6, 12.6], p ? [-0.6, 0.1, 0] : [-0.7, -0.1, 0], 38, p ? 12.6 : 16), K(98, p ? [-5.6, 5, 12.8] : [-5, 3.4, 12.8], p ? [-0.4, 0.1, 0] : [-0.4, -0.1, 0], 38, p ? 12.6 : 16),
      K(160, [B - 2.2, 1.3, 10.8], [B + (p ? 0 : 1), 0.2, 0], 33, p ? 7 : 14.4), K(182, [B - 1.4, 1.2, 10], [B + (p ? 0 : 1), 0.2, 0], 33, p ? 7 : 13.8), K(246, [B + 3.6, 1.6, 11.4], [B + 2.4, -0.2, 0], 34, p ? 7 : 11),
      K(316, [C + 4.6, 2.5, 8.6], [C + 0.7, 0.15, 1], 35, p ? 5.6 : 9.6), K(346, [C + 5.4, 2.3, 8.4], [C + 0.9, 0.15, 1.2], 35, p ? 5.6 : 9.6),
    ],
    update({ f, t, dt, ptr }) {
      inn.range(0, sm(f, 0, 26));
      if (f < 150) {
        const r = ptr.ray; let best = -1, bd = 0.75;
        if (ptr.k > 0.3) nodes.forEach((n) => { const q = V(n.x + group.position.x, n.y + group.position.y, n.z + group.position.z), e = r.distanceToPoint(q); if (e < bd) { bd = e; best = n.i; } });
        nodes.forEach((n) => {
          const g = out(f, 26 + n.i * 1.4, 58 + n.i * 1.4), hot = best === n.i, l = n.s.to(hot ? 1 : 0, dt), e = pop(f, 10 + n.i * 1.2, 30 + n.i * 1.2);
          n.box.scale.setScalar(Math.max(0.001, e) * (1 + l * 0.22)); n.box.rotation.y = l * 0.7 + (1 - e) * 1.5; n.box.position.y = n.y + l * 0.16;
          const cnt = Math.floor((n.len / 36) * g) * 36; n.line.geometry.setDrawRange(0, cnt); n.lit.visible = l > 0.05; n.lit.geometry.setDrawRange(0, Math.floor((n.len / 36) * clamp(l) * g) * 36);
          const u = (t * 0.22 + n.i * 0.37) % 1; if (n.i !== HOT) { n.pulse.position.copy(n.cv.getPoint(u)); n.pulse.scale.setScalar(g > 0.98 ? Math.sin(u * Math.PI) * 0.8 + 0.001 : 0.001); }
        });
        const h = hit(ptr, group, [0, 0, 1], [0, 0, 0]); main.scale.setScalar(Math.max(0.001, pop(f, 44, 74)) * (1 + ms.to(near(h, 5.4, 0.45, 2.2, ptr.k), dt) * 0.12));
      }
      if (f > 80 && f < 320) {
        const un = seg3(f, 188, 256), h = hit(ptr, group, [0, 0, 1], [0, 0, 0]);
        strands.forEach((s, j) => { s.rope.set(s.a.map((a, i) => { const u = i / Q, w = smooth(clamp(un * 1.7 - (1 - u) * 0.7)), v = V().lerpVectors(a, s.b[i], w), tight = 1 - 0.1 * sm(f, 150, 182) * (1 - w); v.x = B + (v.x - B) * (Math.abs(v.x - B) < 4 ? tight : 1); const n = near(h, v.x, v.y, 1.6, ptr.k); if (n && h) { v.x += (v.x - h.x) * n * 0.35; v.y += (v.y - h.y) * n * 0.35; v.z += n * 0.5; } v.y += Math.sin(t * 1.1 + u * 9 + j) * 0.03; return v; }), 0.15); s.rope.range(0, track(f, [[78, 0], [104, 0.14], [150, 0.8], [168, 1]])); });
      }
      if (f > 226) {
        const g = sm(f, 236, 308), yaw = ptr.yaw * 1.4 + f * 0.004;
        if (Math.abs(yaw - lastYaw) > 1e-4 || g < 1) { lastYaw = yaw; cores.forEach((c) => { const sp = 1 + (1 - g) * (1.4 + (c.i % 5) * 0.4), P: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) { const q = i / 24, a = c.a + q * 7 + yaw, rr = c.r * lerp(sp, 1, q * 0.4 + 0.6 * g); P.push(ax(q).addScaledVector(sx, Math.cos(a) * rr).addScaledVector(sy, Math.sin(a) * rr)); } c.rope.set(P, R * 0.985); c.e.position.copy(P[0]); }); }
        core.range(0, track(f, [[232, 0], [306, 0.72], [360, 1]]));
      }
    },
  };
}
const seg3 = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
