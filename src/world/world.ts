import * as THREE from "three";
import { ALABASTER, Built, CHARCOAL, Key, ORANGE, P3, Pointer, Rope, V, clamp, lerp, loadMaterials, rgb, sm, tone } from "./lib";
import { makeDust, makePortrait, split } from "./portrait";
import { SCENES, START, STOPS, TOTAL } from "./timeline";
import { ingest, pinFog, proof, statement } from "./setsA";
import { bench, find, repos } from "./setsB";
import { createBubble, type Bubble } from "./bubble";
import { FACE_X, LINE_Y, abacus, face, silas, years } from "./setsC";

/** Smooth path through keys that never overshoots and comes to rest wherever two keys match. */
class Path {
  private m: Float64Array[] = [];
  constructor(private f: number[], private y: number[][], private cut: boolean[]) {
    const n = f.length;
    for (let c = 0; c < y[0].length; c++) {
      const d = new Float64Array(n - 1), m = new Float64Array(n);
      for (let i = 0; i < n - 1; i++) d[i] = cut[i + 1] ? 0 : (y[i + 1][c] - y[i][c]) / (f[i + 1] - f[i]);
      for (let i = 1; i < n - 1; i++) { const h0 = f[i] - f[i - 1], h1 = f[i + 1] - f[i]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]); }
      this.m.push(m);
    }
  }
  at(x: number, o: number[]) {
    const { f, y } = this, n = f.length; let i = 0;
    while (i < n - 2 && x >= f[i + 1]) i++;
    const h = f[i + 1] - f[i], k = this.cut[i + 1] ? 0 : clamp((x - f[i]) / h), a = k * k * (3 - 2 * k), b = k * (1 - k) * (1 - k) * h, e = k * k * (k - 1) * h;
    for (let c = 0; c < this.m.length; c++) o[c] = y[i][c] * (1 - a) + y[i + 1][c] * a + b * this.m[c][i] + e * this.m[c][i + 1];
    return o;
  }
}

export type World = {
  render: (f: number, t: number, dt: number) => void;
  resize: () => void;
  /** screen position (CSS px) of a point inside a scene */
  project: (scene: number, p: P3) => { x: number; y: number; on: boolean };
  pointer: { move: (x: number, y: number) => void; down: (x: number, y: number) => void; up: () => void; leave: () => void };
  dark: (f: number) => number;
  dpr: () => number;
  /** phones only: the "swipe up" bubble */
  bubble: Bubble | null;
  dispose: () => void;
};

const GAP: P3[] = [[4, 0.5, -4], [8, 1, -2], [8, 1.5, -2], [6, 1, -2], [6, -6, -4], [8, 5, -4], [8, 1, -4], [6, 0, -2], [8, 0, -2], [8, 0.5, -2]];

export async function createWorld(canvas: HTMLCanvasElement, opts: { portrait: boolean; touch: boolean; still: boolean }, progress: (k: number) => void): Promise<World> {
  const { portrait, touch, still } = opts;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", stencil: false });
  R.setClearColor(CHARCOAL); R.info.autoReset = true;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 160), fog = new THREE.Fog(ALABASTER, 20, 60); S.fog = fog;
  await loadMaterials(); progress(0.08);

  /* the ground: a full-screen quad, so the flip from charcoal to alabaster is one line opening up */
  const orb = { value: new THREE.Vector4(0.5, 0.5, 0, 0) }, asp = { value: 1 };
  const quad = new THREE.PlaneGeometry(2, 2), VS = `void main() { gl_Position = vec4(position.xy, 0., 1.); }`;
  const ground = new THREE.Mesh(quad, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...split, uA: { value: rgb(ALABASTER) }, uC: { value: rgb(CHARCOAL) } }, vertexShader: VS, fragmentShader: `uniform float uBand, uY, uH, uDark; uniform vec3 uA, uC; void main() { float lit = max(1. - uDark, step(abs(gl_FragCoord.y / uH - uY), uBand)); gl_FragColor = vec4(mix(uC, uA, lit), 1.); }` }));
  ground.renderOrder = -100; ground.frustumCulled = false; S.add(ground);
  const wipe = new THREE.Mesh(quad, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, uniforms: { uO: { value: rgb(ORANGE) }, orb, asp, uH: split.uH }, vertexShader: VS, fragmentShader: `uniform vec3 uO; uniform vec4 orb; uniform float asp, uH; void main() { vec2 p = gl_FragCoord.xy / uH; float d = length(p - vec2(orb.x * asp, orb.y)), w = 1.5 / uH; float a = (1. - smoothstep(orb.z - w, orb.z + w, d)) * smoothstep(orb.w - w, orb.w + w, d); if (a < .01) discard; gl_FragColor = vec4(uO, a); }` }));
  wipe.renderOrder = 100; wipe.frustumCulled = false; wipe.visible = false; S.add(wipe);

  const sun = new THREE.DirectionalLight("#fff", 1), SM = touch ? 1024 : 2048;
  sun.castShadow = true; sun.shadow.mapSize.set(SM, SM); sun.shadow.camera.near = 1; sun.shadow.camera.far = 80; sun.shadow.radius = touch ? 3 : 5; sun.shadow.bias = -0.0004; S.add(sun, sun.target);

  /* build one set per frame, so the loading line keeps moving */
  const portraitMesh = makePortrait(); S.add(portraitMesh.mesh);
  const makers: (() => Built)[] = [() => face(portrait, portraitMesh, false), () => statement(portrait), () => proof(portrait), () => ingest(portrait), () => find(portrait), () => bench(portrait), () => repos(portrait), () => silas(portrait), () => abacus(portrait), () => years(portrait), () => face(portrait, portraitMesh, true)];
  const sets: Built[] = [], links: { rope: Rope; f: number }[] = [], O = V(), spine: THREE.Vector3[] = [];
  for (let i = 0; i < makers.length; i++) {
    const b = makers[i]();
    if (i) { const x = sets[i - 1].exit[1], e = b.entry[0], g = GAP[i - 1]; O.add(V(x[0] - e[0] + g[0], x[1] - e[1] + g[1], x[2] - e[2] + g[2])); }
    b.group.position.copy(O);
    if (i) { const a = sets[i - 1], at = (s: Built, p: P3) => V(...p).add(s.group.position), r = new Rope(90); r.set([at(a, a.exit[0]), at(a, a.exit[1]), at(b, b.entry[0]), at(b, b.entry[1])], 0.085); S.add(r.mesh); links.push({ rope: r, f: SCENES[i].start }); }
    S.add(b.group); sets.push(b); progress(0.08 + (0.6 * (i + 1)) / makers.length);
    await new Promise((r) => setTimeout(r, 0));
  }
  /* one camera path through every set */
  const F: number[] = [], Y: number[][] = [], cuts: boolean[] = [];
  sets.forEach((b, i) => b.keys.forEach((k: Key) => { const g = b.group.position; F.push(SCENES[i].start + k.f); Y.push([k.c[0] + g.x, k.c[1] + g.y, k.c[2] + g.z, k.l[0] + g.x, k.l[1] + g.y, k.l[2] + g.z, k.v, k.fit]); cuts.push(!!k.cut); }));
  const path = new Path(F, Y, cuts);
  { const o: number[] = []; for (let i = 0; i < (touch ? 420 : 900); i++) { path.at(START.statement + 10 + ((TOTAL - START.statement - 260) * i) / (touch ? 420 : 900), o); spine.push(V(o[3], o[4], o[5])); } }
  const dust = makeDust(spine); S.add(dust.mesh);

  /* ---------- pointer ---------- */
  const ndc = new THREE.Vector2(9, 9), caster = new THREE.Raycaster(); let tx = 0, ty = 0, want = 0, pressAt = -9, now = 0, dragX = 0, vyaw = 0;
  const ptr: Pointer = { ray: caster.ray, k: 0, press: 9, down: false, x: 0, y: 0, yaw: 0 };
  const place = (x: number, y: number) => { const r = canvas.getBoundingClientRect(); ndc.set((x / r.width) * 2 - 1, 1 - (y / r.height) * 2); tx = ndc.x; ty = ndc.y; };
  const pointer = {
    move(x: number, y: number) { if (ptr.down) { vyaw = (x - dragX) * 0.006; ptr.yaw += vyaw; dragX = x; } place(x, y); want = 1; },
    down(x: number, y: number) { place(x, y); want = 1; ptr.down = true; pressAt = now; dragX = x; vyaw = 0; },
    up() { ptr.down = false; if (touch) want = 0; }, leave() { want = 0; ptr.down = false; },
  };

  const bubble = touch ? createBubble(still) : null;

  /* ---------- size and quality ---------- */
  let W = 1, H = 1, quality = 0, slow = 0, seen = 0;
  const ratio = () => { const cap = touch ? 2 : 2, dpr = Math.min(window.devicePixelRatio || 1, cap), px = Math.sqrt((touch ? 1.9e6 : 3.7e6) / (W * H)); return Math.min(dpr, Math.max(1, px)) * [1, 0.82, 0.68, 0.55][quality]; };
  const resize = () => { W = canvas.clientWidth || window.innerWidth; H = canvas.clientHeight || window.innerHeight; R.setPixelRatio(ratio()); R.setSize(W, H, false); cam.aspect = W / H; split.uH.value = R.domElement.height; asp.value = W / H; };
  resize();

  const dark = (f: number) => f < START.opening + 222 ? 1 : f < START.bench ? sm(f, START.bench - 18, START.bench + 12) : f < START.contact ? 1 - sm(f, START.repos - 14, START.repos + 14) : f > START.contact + 196 ? 1 : 0;
  const o: number[] = new Array(8).fill(0), pos = V(), look = V(), right = V(), up = V(), v = V(), fx = FACE_X(portrait), lineP: P3 = [0, LINE_Y(portrait), 1.2];

  const project = (i: number, p: P3) => { v.set(...p).add(sets[i].group.position).project(cam); return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, on: v.z < 1 }; };

  function render(f: number, t: number, dt: number) {
    // if this device can't hold 60, trade a little sharpness for smoothness (before drawing: resizing clears the canvas)
    if (dt > 0 && dt < 0.2 && !still) { seen++; slow = lerp(slow, dt * 1000, 0.05); if (seen > 70 && slow > 20.5 && quality < 3) { quality++; seen = 0; slow = 16; resize(); } }
    now = t; if (still) t = 0;
    path.at(f, o); pos.set(o[0], o[1], o[2]); look.set(o[3], o[4], o[5]);
    let d = pos.distanceTo(look);
    // keep the needed width in frame: widen the lens a little, then step back (shorter phones keep the same height in frame too)
    let tan = Math.tan((o[6] * Math.PI) / 360); const fit = o[7] * (portrait ? Math.max(1, cam.aspect / 0.462) : 1), s = Math.max(1, fit / (2 * d * tan * cam.aspect)), lens = Math.min(s, 1.22); tan *= lens; pos.sub(look).multiplyScalar(s / lens).add(look); d *= s / lens;
    const ease = 1 - Math.exp(-dt * 5); ptr.x += (tx * want - ptr.x) * ease; ptr.y += (ty * want - ptr.y) * ease; ptr.k += (want - ptr.k) * (1 - Math.exp(-dt * 9)); ptr.press = Math.max(0, now - pressAt);
    if (!ptr.down) { ptr.yaw += vyaw * dt * 60; vyaw *= Math.exp(-dt * 2.4); }
    if (!still) { // the camera leans with the pointer and never sits perfectly still: near things move more than far ones
      right.subVectors(look, pos).normalize(); up.set(0, 1, 0); right.cross(up).normalize();
      pos.addScaledVector(right, d * (ptr.x * 0.055 + Math.sin(t * 0.37) * 0.006)); pos.y += d * (ptr.y * 0.03 + Math.sin(t * 0.29 + 1) * 0.004);
    }
    cam.fov = (Math.atan(tan) * 360) / Math.PI; cam.position.copy(pos); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    caster.setFromCamera(ndc, cam);

    const dk = dark(f), local = f - START.contact; split.uDark.value = dk; tone(fog.color, dk); fog.near = d + 7; fog.far = d + 40;
    split.uBand.value = f < 222 ? sm(f, 186, 222) * 1.1 : local > 196 ? (1 - sm(local, 198, 238)) * 1.1 : 0;
    if (split.uBand.value > 0 || f < 222) split.uY.value = 1 - project(f < 400 ? 0 : 10, f < 400 ? lineP : [fx, lineP[1], 1.2]).y / H;
    const w = f - START.ingest; wipe.visible = w > 149 && w < 184;
    if (wipe.visible) { const c = w < 159 ? project(3, [26 + 2.4, 0.6, 0.3]) : { x: W / 2, y: H * 0.48 }, far = Math.hypot(1, asp.value) * 1.05; orb.value.set(clamp(c.x / W), clamp(1 - c.y / H), sm(w, 149, 158) * far, sm(w, 162, 182) * far); if (w < 162) orb.value.w = -1; }

    let act = 0; for (let i = 0; i < sets.length; i++) if (f >= SCENES[i].start - 12) act = i;
    const c = { f: 0, t, dt, ptr };
    sets.forEach((b, i) => { const l = f - SCENES[i].start; b.group.visible = l > -34 && l < SCENES[i].dur + 26; if (b.group.visible) { c.f = l; b.update(c); } });
    // links only bridge the gap: each set draws its own stretch, start to end
    links.forEach((l) => { const k = f - l.f; l.rope.mesh.visible = k > -13 && k < 240; l.rope.range(1 / 3, lerp(1 / 3, 2 / 3, clamp((k + 14) / 14))); });
    portraitMesh.mesh.visible = f < START.opening + 384 || local > 84;
    if (portraitMesh.mesh.visible) {
      const e = f < 500 ? 0 : 10, u = portraitMesh.u, g = sets[e].group.position; portraitMesh.mesh.position.set(g.x + (e ? fx : 0), g.y, g.z); u.uT.value = t;
      const n = caster.ray.direction, k = (g.z - caster.ray.origin.z) / n.z; u.uPtr.value.set(caster.ray.origin.x + n.x * k - portraitMesh.mesh.position.x, caster.ray.origin.y + n.y * k - g.y); u.uPtrK.value = ptr.k; u.uPress.value = ptr.press;
    }
    dust.u.uT.value = t; dust.u.uFar.value = d + 26; dust.u.uK.value = sm(f, 330, 420) * (1 - sm(local, 60, 130));
    if (act === 2 || act === 1) pinFog(sets[2], fog.near, fog.far);
    const L = sets[act].sun; sun.castShadow = !!L && quality < 3;
    if (L) { const cx = clampTo(look, sets[act].group.position); sun.target.position.copy(cx); sun.position.set(cx.x + L.d[0] * 2.4, cx.y + L.d[1] * 2.4, cx.z + L.d[2] * 2.4); const b = sun.shadow.camera; if (b.right !== L.box) { b.left = b.bottom = -L.box; b.right = b.top = L.box; b.updateProjectionMatrix(); } sun.target.updateMatrixWorld(); }
    R.render(S, cam);
    if (bubble?.visible) { R.autoClear = false; R.render(bubble.scene, bubble.cam); R.autoClear = true; }
  }
  /** shadow box follows the look point in whole steps, so shadows never crawl */
  const cc = V(); const clampTo = (l: THREE.Vector3, q: THREE.Vector3) => cc.set(Math.round(l.x / 2) * 2, q.y, Math.round(l.z / 2) * 2);

  /* draw every rest point once while the page is still covered, so nothing uploads mid-scroll */
  R.setPixelRatio(1); R.setSize(160, 100, false);
  if (bubble) bubble.visible = true; // its shaders too
  const warm = [...STOPS.map((q) => q[0]), 360, START.ingest + 160];
  for (let i = 0; i < warm.length; i++) { render(warm[i], 0, 0); progress(0.68 + (0.32 * (i + 1)) / warm.length); if (i % 2) await new Promise((r) => setTimeout(r, 0)); }
  if (bubble) bubble.visible = false;
  resize();
  return { render, resize, project, pointer, dark, bubble, dpr: () => R.getPixelRatio(), dispose: () => { S.traverse((x) => { const m = x as THREE.Mesh; m.geometry?.dispose?.(); }); R.dispose(); } };
}
