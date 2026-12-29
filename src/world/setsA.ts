import * as THREE from "three";
import { ALABASTER, Built, Inst, Key, ORANGE, P3, Rope, Spring, V, advance, clamp, floor, head, hit, into, lerp, mat, mesh, move, near, out, pop, pts, random, rbox, rgb, sample, sm, text, track } from "./lib";

/* 2. Statement: phrases on a staircase, a fallen word stood back up, one word lassoed. */
export function statement(p: boolean): Built {
  const group = new THREE.Group(), add = (...m: THREE.Object3D[]) => group.add(...m);
  const B = 24, L = p ? 44 : 45, ink = mat("ink"), stepH = p ? 3.4 : 1.95;
  const lines = [["Agentic", "pipelines"], ["Retrieval", "engines"], ["Self-healing", "loops"]];
  const steps = lines.map((w, i) => {
    const z = 3 - i * 2.6, h = 0.55 + i * stepH, g = new THREE.Group();
    add(mesh(rbox(p ? 14 : 17, h, 14, 0.05), mat("paper"), [p ? 0.6 : 1.1, h / 2, z - 7]));
    const f = floor(h + 0.012, 0.2, 1); f.scale.set(p ? 14 : 17, 2.7, 1); f.position.set(p ? 0.6 : 1.1, h + 0.012, z - 1.3); add(f);
    if (p) w.forEach((s, j) => g.add(mesh(text(s, 1.42, 0.42, { y: "base", left: true }), ink, [0, j ? 0 : 1.74, 0])));
    else g.add(mesh(text(w.join(" "), 1.12, 0.42, { y: "base", left: true }), ink));
    g.position.set(p ? -5.4 : -6.4 + i * 0.7, h + 0.02, z + 0.3);
    add(g);
    return { g, y: h + 0.02, z: z + 0.3, s: new Spring(12, 0.5) };
  });
  add(floor(0));
  // the word that falls over
  const word = "self-healing".split(""), size = 1.5;
  let x = -word.reduce((a, c) => a + advance(c, size) + 0.09, 0) / 2;
  const letters = word.map((c) => {
    const w = advance(c, size) + 0.09, g = new THREE.Group(), t = text(c, size, 0.5, { y: "base" });
    move(t, 0, c === "g" ? 0.33 : 0, 0.25);
    g.add(mesh(t, ink));
    g.position.set(B + x + w / 2, 0, 0);
    const r = { g, x: x + w / 2, s: new Spring(15, 0.4) };
    x += w; add(g);
    return r;
  });
  const una = new THREE.Group();
  una.add(mesh(text("unattended", 1.8, 0.5, { serif: true, y: "floor" }), ink));
  una.position.set(L + 0.1, 0, 0); add(una);
  const run = mesh(text("running", 1, 0.36, { y: "floor", left: true }), ink, [L - 3.1, 2.7, -0.4]); add(run);

  const loop: P3[] = [];
  for (let i = 0; i <= 26; i++) { const a = Math.PI + (i / 26) * Math.PI * 2.02; loop.push([L + Math.cos(a) * 4.85, 1.02 + Math.sin(a) * 0.98, -Math.sin(a) * 1.7]); }
  const h1 = 0.55 + 0.13, h2 = 0.55 + stepH + 0.1;
  const stair: P3[] = p
    ? [[-14, 0.6, 9], [-10, 0.2, 7], [-6, 0.12, 5], [0, 0.1, 4.6], [5, 0.12, 4.3], [7.9, 0.5, 3.4], [7.9, h1 + 0.2, 1.9], [5.5, h1, 1.75], [0, h1, 1.75], [-5.5, h1, 1.8], [-7.3, h1 + 1.4, 1], [-6, h2, -0.7], [-2, h2, -0.85], [4, h2, -0.85], [8.4, h2 - 0.4, -0.2], [11, 1.4, 1.6]]
    : [[-20, 1.4, 9], [-14, 0.3, 7], [-9, 0.12, 5.6], [-4, 0.1, 4.6], [3, 0.1, 4.5], [8.6, 0.12, 4.3], [10.4, 0.5, 3.4], [10, h1 + 0.1, 2], [6, h1, 1.7], [-3, h1, 1.7], [-7.3, h1 + 0.12, 1.8], [-8.3, 1.8, 0.9], [-7, h2, -0.6], [-4.6, h2, -0.95], [3, h2, -0.95], [9.4, h2 - 0.3, -0.4]];
  const all: P3[] = [...stair, [B - 9.5, 0.5, 2.6], [B - 7, 0.14, 1.6], [B - 4.6, 0.1, 1.15], [B, 0.1, 1.05], [B + 4.6, 0.1, 1.15], [B + 7, 0.14, 1.4], [L - 9.5, 0.6, -1.6], [L - 7, 1, -1.4], ...loop, [L - 3.4, 0.1, 2.3], [L + 1, 0.1, 3], [L + 6, 0.1, 2.4], [L + 13, 0.6, 0]];
  const rope = new Rope(560); rope.set(pts(all)); const tip = head(rope); add(rope.mesh, tip.mesh);
  const s0 = stair.length, n = all.length - 1;
  const keys: Key[] = p
    ? [{ f: 22, c: [-6, 3, 22], l: [-1, 3, 0], v: 33, fit: 13 }, { f: 62, c: [-3.4, 8.8, 19], l: [0, 4.9, 0], v: 33, fit: 12.6 }, { f: 76, c: [-3, 8.8, 19], l: [0.2, 4.9, 0], v: 33, fit: 12.6 }]
    : [{ f: 22, c: [-10, 2.4, 15], l: [-2, 1.9, 0], v: 35, fit: 15 }, { f: 62, c: [-4.4, 5.4, 16.5], l: [-0.1, 2.75, 0], v: 33, fit: 15 }, { f: 76, c: [-3.6, 5.8, 16.6], l: [0.4, 2.75, 0], v: 33, fit: 15 }];
  keys.push(
    { f: 116, c: [B - 1.4, 5, 11], l: [B - 0.4, 0.35, 0.1], v: 37, fit: 16.4 },
    { f: 150, c: [B + 1.5, 2.5, 11.4], l: [B, 0.75, 0], v: 34, fit: 16.4 }, { f: 158, c: [B + 1.8, 2.5, 11.4], l: [B + 0.2, 0.75, 0], v: 34, fit: 16.4 },
    { f: 200, c: [L - 2.4, 3.1, 11.6], l: [L + 0.1, 1.7, 0], v: 33, fit: 10.8 }, { f: 212, c: [L - 1.8, 3, 11.8], l: [L + 0.3, 1.7, 0], v: 33, fit: 10.8 });
  return {
    group, keys, entry: [all[0], all[1]], exit: [all[n - 1], all[n]], sun: { d: [6, 10, 5.5], box: 15 },
    update({ f, dt, ptr }) {
      const u = track(f, [[4, 0], [62, s0 - 3], [96, s0], [122, s0 + 1], [150, s0 + 6], [168, s0 + 7], [200, n - 3], [216, n]]) / n;
      rope.range(0, u); tip.at(u); tip.mesh.visible = u < 0.999;
      steps.forEach((s, i) => {
        const h = hit(ptr, group, [0, 0, 1], [0, 0, s.z]), k = s.s.to(near(h, h ? clamp(h.x, -5, 5) : 0, s.y + 0.6, 1.3, ptr.k), dt);
        const r = pop(f, 14 + i * 10, 40 + i * 10);
        s.g.position.y = s.y - (1 - r) * 2.6 + k * 0.28; s.g.rotation.x = (1 - r) * -0.5 - k * 0.12; s.g.scale.y = Math.max(0.001, r);
      });
      const h = hit(ptr, group, [0, 0, 1], [0, 0, 0.3]), tx = tip.mesh.position.x - B;
      letters.forEach((l, i) => {
        const down = into(f, 88 + i * 1.7, 100 + i * 1.7) * 1.5, up = f > 118 ? pop(tx, l.x - 0.5, l.x + 1.7) : 0;
        const poke = l.s.to(near(h, B + l.x, 0.6, 1.5, ptr.k), dt);
        l.g.rotation.x = -down * (1 - up) - poke * 0.34; l.g.rotation.y = (i % 2 ? 0.12 : -0.1) * (down / 1.5) * (1 - up);
        l.g.position.y = poke * 0.05;
      });
      const e = hit(ptr, group, [0, 0, 1], [L, 0, 0]);
      una.rotation.y = (e ? clamp((e.x - L) / 9, -1, 1) * 0.16 * ptr.k : 0) + (1 - sm(f, 160, 200)) * -0.5;
      run.position.y = 2.7 + (1 - out(f, 164, 196)) * 3.4; run.rotation.y = una.rotation.y * 0.6;
    },
  };
}

/* 3. Proof: a bed of pins. On a desktop there are exactly 27,368 of them. */
export function proof(p: boolean): Built {
  const group = new THREE.Group(), GX = p ? 116 : 236, GZ = p ? 150 : 136, sp = 0.1, N = p ? 14600 : 27368;
  const cells: [number, number, number][] = [];
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) cells.push([i, j, Math.abs((i - (GX - 1) / 2) / (GX / 2)) ** 7 + Math.abs((j - (GZ - 1) / 2) / (GZ / 2)) ** 7]);
  cells.sort((a, b) => a[2] - b[2]); cells.length = N;
  const mask = (s: string, size: number, dy = 0) => {
    const k = 3, c = document.createElement("canvas"); c.width = GX * k; c.height = GZ * k;
    const g = c.getContext("2d", { willReadFrequently: true })!; g.font = `700 ${size * k}px "Geist Variable"`; g.textAlign = "center";
    const m = g.measureText(s); g.fillText(s, c.width / 2, (c.height + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 + dy * k);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    return (i: number, j: number) => { let t = 0; for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) t += d[((j * k + y) * c.width + i * k + x) * 4 + 3]; return t / (255 * k * k) > 0.5 ? 255 : 0; };
  };
  const M = p ? [mask("0.688", 38), mask("+0.027", 31), mask("27,368", 33, -2)] : [mask("0.688", 78), mask("+0.027", 62), mask("27,368", 68, -4)];
  const rnd = random(23), cols: P3[] = [];
  if (p) for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) cols.push([-3.6 + q * 3.6, 1.4 + rnd() * 1.1, -5.7 + r * 2.28]);
  else for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) cols.push([-9 + q * 3.6, 1.7 + rnd() * 1.4, -4.2 + r * 4.2]);
  const R = p ? 0.72 : 0.92, tex = new Uint8Array(GX * GZ * 4);
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) {
    const o = (j * GX + i) * 4, x = (i - (GX - 1) / 2) * sp, z = (j - (GZ - 1) / 2) * sp;
    for (let c = 0; c < 3; c++) tex[o + c] = M[c](i, j);
    const col = cols.find(([a, , b]) => Math.hypot(x - a, z - b) < R); tex[o + 3] = col ? (col[1] / 3.2) * 255 : 0;
  }
  const map = new THREE.DataTexture(tex, GX, GZ); map.needsUpdate = true;
  const pin = new THREE.CylinderGeometry(0.047, 0.047, 3.4, 6, 1); pin.translate(0, -1.7, 0);
  const g = new THREE.InstancedBufferGeometry(); g.index = pin.index; g.setAttribute("position", pin.attributes.position); g.setAttribute("normal", pin.attributes.normal);
  g.setAttribute("aC", new THREE.InstancedBufferAttribute(new Float32Array(cells.flatMap(([i, j]) => [i, j])), 2));
  const v4 = () => new THREE.Vector4(), u = {
    uTex: { value: map }, uG: { value: new THREE.Vector2(GX, GZ) }, uPrev: { value: v4() }, uNext: { value: v4() }, uX: { value: -14 }, uDir: { value: 1 }, uT: { value: 0 },
    uPtr: { value: new THREE.Vector2(99, 99) }, uPK: { value: 0 }, uPress: { value: 9 }, uA: { value: rgb("#EFE7D8") }, uC: { value: rgb("#1D1B1A") }, uO: { value: rgb(ORANGE) }, uBg: { value: rgb(ALABASTER) }, uFog: { value: new THREE.Vector2(20, 60) },
  };
  const bed = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: /* glsl */ `
      attribute vec2 aC; uniform sampler2D uTex; uniform vec2 uG, uPtr, uFog; uniform vec4 uPrev, uNext; uniform float uX, uDir, uT, uPK, uPress; uniform vec3 uA, uC, uO, uBg;
      varying vec3 vC;
      const vec4 H = vec4(1.15, 1.1, .95, 3.2);
      vec4 st(vec2 xz) { vec2 c = xz / .1 + (uG - 1.) * .5; vec4 m = texture2D(uTex, (c + .5) / uG) * step(0., c.x) * step(0., c.y) * step(c.x, uG.x - 1.) * step(c.y, uG.y - 1.);
        float s = smoothstep(-.25, 1.4, (uX - xz.x) * uDir); vec4 w = mix(uPrev, uNext, s); return vec4(m.rgb, m.a) * w; }
      float up(vec4 m) { return dot(m, H); }
      void main() {
        vec2 xz = (aC - (uG - 1.) * .5) * .1; vec4 m = st(xz); float h = up(m);
        float wave = sin(xz.x * .8 + xz.y * .5 + uT * .7) * .035;
        float bar = exp(-pow(xz.x - uX, 2.) * 2.) * .4;
        float d = distance(xz, uPtr), dent = -exp(-d * d * .55) * .62 * uPK + exp(-pow(d - 2.1, 2.) * 2.2) * .09 * uPK;
        float ring = exp(-pow(d - uPress * 9., 2.) * 1.4) * exp(-uPress * 1.7) * .75;
        vec2 L = vec2(-.92, -.39); float sh = 0.;
        sh = max(sh, smoothstep(0., .3, up(st(xz + L * .3)) - h - .22)); sh = max(sh, smoothstep(0., .3, up(st(xz + L * .8)) - h - .58)); sh = max(sh, smoothstep(0., .3, up(st(xz + L * 1.5)) - h - 1.08)); sh = max(sh, smoothstep(0., .3, up(st(xz + L * 2.6)) - h - 1.9));
        float k = clamp(m.r + m.b + step(.08, m.a), 0., 1.), o = clamp(m.g, 0., 1.);
        vec3 c = mix(mix(uA, uC, k), uO, o);
        float cap = step(.5, normal.y), side = max(0., dot(normal, normalize(vec3(-.7, 0., .55))));
        float lum = mix(mix(.6, .86, side) * mix(1., .93, step(position.y, -1.)), 1.03, cap);
        c = c * lum * (1. - sh * .34) + (1. - cap) * side * k * .1 + cap * k * .035;
        vec3 q = position + vec3(xz.x, h + wave + bar + dent + ring, xz.y);
        vec4 v = modelViewMatrix * vec4(q, 1.); vC = mix(c, uBg, smoothstep(uFog.x, uFog.y, -v.z)); gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.); }`,
  }));
  bed.frustumCulled = false; group.add(bed, floor(-3.6, 0.2));
  const slab = mesh(rbox(GX * sp * 0.97, 3.1, GZ * sp * 0.97, 0.9), mat("paper"), [0, -1.9, 0]); group.add(slab); // gives the bed one soft shadow
  const Z = (GZ * sp) / 2, W = (GX * sp) / 2, E = W + 6;
  const bar = (X: number) => sample(pts([[-E - 6, -1.4, -Z - 5], [-E, -1.6, -Z - 4.4], [lerp(-E, X, 0.6), -1.3, -Z - 3.4], [X - 0.6, 0, -Z - 1.7], [X, 0.72, -Z * 0.55], [X, 0.62, 0], [X, 0.72, Z * 0.55], [X + 0.5, 1.4, Z + 1.2], [lerp(X, E, 0.4), 1.2, Z + 2], [E, 1.2, Z + 1], [E + 6, 1.8, Z - 2]]), 90);
  const weave: P3[] = [[-E - 6, -1.4, -Z - 5], [-E, -1.6, -Z - 4.4]], per = p ? 3 : 6;
  for (let r = 0; r < cols.length / per; r++) {
    const row = cols.slice(r * per, r * per + per); if (r % 2) row.reverse();
    row.forEach((c, k) => { weave.push([c[0], c[1] + 0.1, c[2]]); const nx = row[k + 1]; if (nx) weave.push([(c[0] + nx[0]) / 2, Math.min(c[1], nx[1]) - 0.28, c[2]]); });
    const e = row[per - 1], s = r % 2 ? -1 : 1; if ((r + 1) * per < cols.length) weave.push([e[0] + s * (p ? 1.5 : 2), e[1] * 0.7, e[2] + (p ? 1.14 : 2.1)]);
  }
  if (p) weave.push([-W - 1, 1, Z + 1.5], [0, 0.9, Z + 2.4]);
  weave.push([E, 1.2, Z + 1], [E + 6, 1.8, Z - 2]);
  const woven = sample(pts(weave), 90), rope = new Rope(420); group.add(rope.mesh);
  const beats: [number, number, number, number, number][] = [[14, 48, -1, 0, 1], [62, 94, 0, 1, -1], [110, 144, 1, 2, 1], [160, 198, 2, 3, -1]];
  const one = (v: THREE.Vector4, i: number) => v.set(+(i === 0), +(i === 1), +(i === 2), +(i === 3));
  const K = (f: number, c: P3, l: P3, v: number, fit: number): Key => ({ f, c, l, v, fit });
  const keys = p
    ? [K(20, [-8, 5, 17], [0, 0, 0], 36, 13), K(52, [-3, 14, 10.6], [0, -0.4, 0], 36, 12.6), K(60, [-2.8, 14.2, 10.6], [0, -0.4, 0], 36, 12.6), K(98, [3.2, 13, 11], [0, -0.4, 0], 36, 12.6), K(108, [3, 13.2, 11], [0, -0.4, 0], 36, 12.6), K(148, [-2.8, 14.6, 10], [0, -0.6, 0], 36, 12.8), K(158, [-2.6, 14.6, 10], [0, -0.6, 0], 36, 12.8), K(202, [-4.6, 9, 14], [0, -0.4, 0.4], 36, 13), K(214, [-4, 9, 14.4], [0, -0.4, 0.4], 36, 13)]
    : [K(20, [-13, 3.4, 15], [-3, 0, 0], 40, 18), K(52, [-6, 10, 17.4], [0.2, 0.9, -1.4], 39, 23), K(60, [-5.6, 10.2, 17.4], [0.4, 0.9, -1.4], 39, 23), K(98, [6, 14.6, 14.6], [0.2, 0.6, -1.6], 40, 23), K(108, [5.4, 14.8, 14.8], [0.2, 0.6, -1.6], 40, 23), K(148, [-7.4, 13.8, 18.2], [0, 0.7, -1.6], 38, 23), K(158, [-7, 13.8, 18.2], [0, 0.7, -1.6], 38, 23), K(202, [-7.4, 8.8, 17.4], [0, 1.7, -0.6], 40, 22.5), K(214, [-6, 8.4, 17.6], [0.4, 1.7, -0.6], 40, 22.5)];
  return {
    group, keys, entry: [[-E - 6, -1.4, -Z - 5], [-E, -1.6, -Z - 4.4]], exit: [[E, 1.2, Z + 1], [E + 6, 1.8, Z - 2]], sun: { d: [-8, 9, -4], box: 18 },
    update({ f, t, ptr }) {
      let i = 0; while (i < 3 && f >= beats[i + 1][0]) i++;
      const [a, b, prev, next, dir] = beats[i], k = sm(f, a, b), S = W + 1.6, X = lerp(-S, S, dir > 0 ? k : 1 - k);
      one(u.uPrev.value, prev); one(u.uNext.value, next); u.uDir.value = dir; u.uX.value = X; u.uT.value = t;
      const h = hit(ptr, group, [0, 1, 0], [0, 0.3, 0]); if (h) u.uPtr.value.set(h.x, h.z);
      u.uPK.value = ptr.k; u.uPress.value = ptr.press;
      const w = sm(f, 176, 206), line = bar(X);
      rope.range(0, sm(f, 0, 16)); rope.set(w > 0 ? line.map((v, j) => v.lerp(woven[j], w)) : line, 0.085);
    },
  };
}
export const pinFog = (b: Built, n: number, fr: number) => ((b.group.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uFog.value.set(n, fr);

/* 4. Vidilearn, feed it anything: a tray, one button, pages shattered into tiles and restacked. */
export function ingest(p: boolean): Built {
  const group = new THREE.Group(), add = (...m: THREE.Object3D[]) => group.add(...m), ink = mat("ink"), pap = mat("paper"), org = mat("orange");
  const B = 26, T = 60, rnd = random(77);
  // tray
  const tw = p ? 5.6 : 7.6;
  ([[tw, 1.9, 0.45, 0, 1.35], [tw, 1.9, 0.45, 0, -1.35], [0.45, 1.9, 3.15, -tw / 2 + 0.22, 0], [0.45, 1.9, 3.15, tw / 2 - 0.22, 0]] as const).forEach(([x, y, z, a, b]) => add(mesh(rbox(x, y, z, 0.12), ink, [a, -0.95, b])));
  add(mesh(rbox(tw - 0.8, 0.1, 2.4, 0.04), org, [0, -0.75, 0]), floor(-1.9));
  const bar = (g: THREE.Group, y: number, L: number, x: number, m = ink, h = 0.075) => g.add(mesh(new THREE.BoxGeometry(L, h, 0.04), m, [x + L / 2, y, 0.1], false));
  const label = (g: THREE.Group, s: string, z: number, x: number, y: number) => g.add(mesh(text(s, z, 0.07, { left: true, bevel: 0 }), ink, [x, y, 0.1], false));
  const cards = [
    { r: [0.1, 0.35, 0.24], at: p ? [-1.7, 3.9, 0.2] : [-3.2, 2.9, 0.2], w: 3.1, h: 1.9, m: ink, d: (g: THREE.Group) => { const s = new THREE.Shape(); s.moveTo(-0.34, -0.44); s.lineTo(0.5, 0); s.lineTo(-0.34, 0.44); g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), pap, [0, 0.12, 0.08], false)); bar(g, -0.72, 2.5, -1.25, mat("dark")); bar(g, -0.72, 1.1, -1.25, org, 0.1); } },
    { r: [-0.12, 0.22, -0.1], at: p ? [-0.9, 1, 0.1] : [-0.55, 1, 0.1], w: 1.9, h: 2.6, m: pap, d: (g: THREE.Group) => { label(g, "PDF", 0.5, -0.72, 0.85); [1.45, 1.3, 1.42, 0.9, 1.4, 1.1].forEach((l, i) => bar(g, 0.35 - i * 0.23, l, -0.72)); } },
    { r: [0.16, -0.3, -0.26], at: p ? [1.5, 5.6, -0.3] : [1.75, 2.75, -0.3], w: 1.9, h: 2.6, m: pap, d: (g: THREE.Group) => { label(g, "DOCX", 0.35, -0.72, 0.85); [1.3, 1.42, 1.1, 1.44, 1.36, 0.7].forEach((l, i) => bar(g, 0.35 - i * 0.23, l, -0.72)); } },
    { r: [-0.05, -0.42, 0.14], at: p ? [1.5, 2.4, 0.3] : [4.35, 1.55, 0.3], w: 3, h: 2, m: pap, d: (g: THREE.Group) => { g.add(mesh(rbox(3, 0.42, 0.2, 0.08), ink, [0, 0.8, 0], false)); [0, 1, 2].forEach((i) => g.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), i ? pap : org, [-1.25 + i * 0.24, 0.8, 0.12], false))); label(g, "Web", 0.5, -1.2, 0.15); bar(g, -0.35, 2.3, -1.2); bar(g, -0.6, 1.6, -1.2); } },
  ].map((c, i) => { const g = new THREE.Group(); g.add(mesh(rbox(c.w, c.h, 0.16, 0.075), c.m)); c.d(g); add(g); return { g, at: c.at, r: c.r, i, sx: new Spring(9, 0.5), sy: new Spring(9, 0.5) }; });
  // button
  const key = new THREE.Group(), bw = p ? 0.8 : 1; key.position.set(B, 0, 0); key.scale.setScalar(bw); add(key);
  key.add(mesh(rbox(10, 0.9, 4.2, 0.42, 4), ink, [0, -0.2, 0]), mesh(rbox(8.6, 0.5, 2.9, 0.24, 3), mat("dark"), [0, 0.06, 0]));
  const cap = new THREE.Group(); cap.add(mesh(rbox(8.2, 0.72, 2.5, 0.34, 4), org)); key.add(cap);
  const lab = mesh(text("Ingest & index", 0.66, 0.1), ink, [-0.3, 0.38, 0], false); lab.rotation.x = -Math.PI / 2; cap.add(lab);
  const sh = new THREE.Shape(); ([[0, 0], [0, -2.6], [0.62, -2.05], [1.02, -2.98], [1.44, -2.8], [1.05, -1.9], [1.85, -1.85]] as const).forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  const cur = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.28, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 }), pap); key.add(cur);
  const kf = floor(-0.64, 0.24, 40); kf.position.x = B; add(kf);
  const press = new Spring(26, 0.45);
  // thread: over the cards, into the tray; then a cable into the button
  const inn = pts([[-20, 3, -6], [-13, 3.4, -5], [-7, 4.6, -2], [-3.2, 4.4, -0.9], [-1.2, 3.2, -0.7], [0.3, 2.7, -0.75], [1.3, 1.4, -0.7], [1.8, 0, -0.3], [2, -0.8, 0]]), rA = new Rope(140); rA.set(inn);
  const rB = new Rope(120); rB.set(pts([[tw / 2 - 0.3, -1.5, 0], [tw / 2 + 1.2, -1.78, 0.4], [8, -1.8, 2.2], [13, -1.7, 1.4], [17, -0.6, -0.6], [B - 5.6 * bw, -0.3, 0], [B - 4.6 * bw, -0.2, 0]]), 0.1);
  add(rA.mesh, rB.mesh);
  // tiles → pages
  const c = (x: number) => V(T + x, -0.35 + Math.sin(x * 0.55) * 0.5, 0.35 * Math.cos(x * 0.5));
  const rC = new Rope(200); rC.set([-13, -9, -7, -4.5, -2, 0, 2, 4, 6, 8, 11, 15].map(c)); add(rC.mesh);
  const tg = rbox(0.4, 0.34, 0.13, 0.045, 1), n = 88, cream = new Inst(tg, pap, n), dark = new Inst(tg, ink, 4), hot = new Inst(tg, org, 5);
  let ci = 0, di = 0, hi = 0; const px = p ? -3.4 : -5.4;
  const tiles = Array.from({ length: n }, (_, i) => { const x = i % 8, y = Math.floor(i / 8), h = y === 4 && x < 5, d = y === 0 && x < 4; const b = h ? hot : d ? dark : cream; return { b, k: h ? hi++ : d ? di++ : ci++, x: px + x * 0.43, y: 2.15 - y * 0.4, at: 182 + (7 - x) * 3.2 + rnd() * 14, r: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], to: 2.2 + Math.floor(rnd() * 13) * 0.55 }; });
  cream.mesh.count = ci; add(cream.mesh, dark.mesh, hot.mesh);
  const pages = new Inst(rbox(1.15, 1.5, 0.1, 0.045, 1), pap, 12), best = mesh(rbox(1.15, 1.5, 0.1, 0.045, 1), ink); add(pages.mesh, best);
  const tf = floor(-2.4, 0.22, 50); tf.position.x = T; add(tf);
  const K = (f: number, c: P3, l: P3, v: number, fit: number, cut = false): Key => ({ f, c, l, v, fit, cut });
  const keys = [
    K(20, [-9, 5.4, 13], [-2, 2, 0], 34, 10), p ? K(62, [-2.6, 4.8, 13], [0, 2.1, 0], 34, 7.4) : K(62, [-5.8, 4.4, 12.6], [-2.3, 1.45, 0], 34, 15.4), p ? K(82, [-1.6, 6, 11.6], [0, 0.6, 0], 34, 7) : K(82, [-1.4, 6, 11.6], [0.2, 0.2, 0], 34, 10.4),
    K(122, [B - 2.6, 5.4, 9.4], [B + 0.6, 0.1, 0.3], 33, p ? 9.4 : 13.4), K(136, [B - 2.2, 5.4, 9.2], [B + 0.6, 0.1, 0.3], 33, p ? 9.4 : 13.4), K(158, [B + 1.6, 3.2, 4.4], [B + 1.8, 0.4, 0.2], 33, 5),
    K(159, [T - 1.6, 1.4, 10], [T - 1.4, 0.3, 0], 35, p ? 5.4 : 9, true), K(196, [T - 1, 2, 12.4], [T - 0.8, 0.2, 0], 35, p ? 6.4 : 12), K(222, [T + (p ? 1.6 : 0.4), 2.4, 13], [T + (p ? 1.4 : 0.1), 0.15, 0], 35, p ? 8 : 13), K(234, [T + (p ? 2 : 0.8), 2.4, 13], [T + (p ? 1.8 : 0.5), 0.15, 0], 35, p ? 8 : 13),
  ];
  const e0 = c(11), e1 = c(15);
  return {
    group, keys, entry: [[-20, 3, -6], [-13, 3.4, -5]], exit: [[e0.x, e0.y, e0.z], [e1.x, e1.y, e1.z]], sun: { d: [-1, 11, 6], box: 14 },
    update({ f, t, dt, ptr }) {
      rA.range(0, track(f, [[0, 0], [56, 1]])); rB.range(0, sm(f, 78, 120));
      const h = hit(ptr, group, [0, 0, 1], [0, 0, 0.4]);
      cards.forEach((k) => {
        const inK = out(f, 6 + k.i * 7, 44 + k.i * 6), dr = into(f, 70 + k.i * 3, 88 + k.i * 3), bob = Math.sin(t * 1.1 + k.i * 1.7) * 0.07 * (1 - dr);
        const [ax, ay, az] = k.at, q = near(h, ax, ay, 2.4, ptr.k), tx = k.sx.to(q * (h ? h.x - ax : 0), dt), ty = k.sy.to(q * (h ? h.y - ay : 0), dt);
        k.g.position.set(lerp(ax, ax * 0.42, dr), lerp(ay + (1 - inK) * (8 + k.i), -1, dr) + bob, lerp(az, 0, dr) + q * 0.4);
        k.g.rotation.set(k.r[0] + (1 - inK) * 1.4 - ty * 0.3, k.r[1] + (1 - inK) * -0.9 + tx * 0.3, k.r[2] * (1 + (1 - inK) * 2) + dr * 0.5); k.g.scale.setScalar(lerp(1, 0.52, dr)); k.g.visible = dr < 1;
      });
      const b = hit(ptr, group, [0, 1, 0], [0, 0.6, 0]), over = b && Math.abs(b.x - B) < 4.2 * bw && Math.abs(b.z) < 1.3 * bw ? ptr.k : 0;
      const push = Math.max(sm(f, 142, 149), press.to(over * 0.25 + (ptr.down ? over * 0.75 : 0), dt));
      cap.position.y = 0.28 - push * 0.2;
      const ck = out(f, 92, 132), hv = 1 - sm(f, 136, 146);
      cur.position.set(3.15 + (1 - ck) * 7, 0.98 + (1 - ck) * 6 + hv * 0.55 - push * 0.16, 0.3 + (1 - ck) * 4); cur.rotation.set(-1.05 + hv * 0.12, -0.12, 0.1 + (1 - ck) * 0.7);
      rC.range(0, track(f, [[158, 0.3], [232, 1]]));
      if (f > 150) {
        const w = hit(ptr, group, [0, 0, 1], [0, 0, 0.5]), got = new Array(13).fill(0);
        tiles.forEach((s) => {
          const k = sm(f, s.at, s.at + 26), sx = s.x + T, sl = Math.round((s.to - 2.2) / 0.55); got[sl] = Math.max(got[sl], sm(f, s.at + 16, s.at + 30));
          const ex = lerp(s.x, p ? s.to * 0.62 + 0.5 : s.to, k), q = c(ex), a = Math.sin(k * Math.PI), nr = near(w, T + ex, s.y, 1.3, ptr.k) * (1 - k);
          s.b.put(s.k, lerp(sx, q.x, k), lerp(s.y, q.y, k) + a * s.r[1] * 2.6 + nr * 0.12, lerp(0.6, q.z, k) + a * s.r[0] * 2.6 + nr * 0.5, s.r[0] * a * 6 + nr * s.r[0], s.r[1] * a * 6 + nr * s.r[1], s.r[2] * a * 4, Math.max(0.001, 1 - sm(k, 0.86, 1)));
        });
        cream.done(); dark.done(); hot.done();
        let i = 0; got.forEach((k, j) => { const x = p ? (2.2 + j * 0.55) * 0.62 + 0.5 : 2.2 + j * 0.55, q = c(x), s = Math.max(0.001, pop(k, 0, 1)) * (p ? 0.8 : 1), l = near(w, q.x, q.y, 1.5, ptr.k) * 0.35; if (j === 5) { best.position.set(q.x, q.y + l, q.z); best.rotation.y = Math.PI / 2 - 0.35; best.scale.setScalar(s); } else pages.put(i++, q.x, q.y + l, q.z, 0, Math.PI / 2 - 0.35, 0, s); });
        pages.done();
      }
    },
  };
}
