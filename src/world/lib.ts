import * as THREE from "three";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import geist from "./geist.json";
import serifData from "./serif.json";

/** 70 / 25 / 5: Warm Alabaster, Deep Charcoal, International Orange. */
export const ALABASTER = "#F1EBE0", CHARCOAL = "#1B1A19", ORANGE = "#FF4F00";
/** raw sRGB triplet for hand-written shaders */
export const rgb = (h: string) => new THREE.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const TA = rgb(ALABASTER), TC = rgb(CHARCOAL);
/** background colour at darkness k, mixed exactly like the ground shader so floors never show an edge */
export const tone = (c: THREE.Color, k: number) => c.setRGB(lerp(TA.x, TC.x, k), lerp(TA.y, TC.y, k), lerp(TA.z, TC.z, k), THREE.SRGBColorSpace);

export type P3 = [number, number, number];
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ---------- timing: everything is a pure function of the frame ---------- */
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
export const smooth = (k: number) => k * k * (3 - 2 * k);
/** eased 0→1 between two frames */
export const sm = (f: number, a: number, b: number) => smooth(seg(f, a, b));
export const out = (f: number, a: number, b: number) => 1 - Math.pow(1 - seg(f, a, b), 3);
export const into = (f: number, a: number, b: number) => Math.pow(seg(f, a, b), 2.4);
/** lands with a small overshoot */
export const pop = (f: number, a: number, b: number) => {
  const k = seg(f, a, b) - 1, c = 1.5;
  return 1 + (c + 1) * k * k * k + c * k * k;
};

export function random(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s % 100000) / 100000; };
}

/* ---------- materials: studio light baked into 256px spheres, so nothing is lit per pixel ---------- */
const NAMES = ["ink", "gloss", "paper", "orange", "dark", "num"] as const;
export type MatName = (typeof NAMES)[number];
/** nudges each baked sphere to the exact palette value */
const TINT: Partial<Record<MatName, THREE.Color>> = { paper: new THREE.Color("#F3ECDF").multiplyScalar(1.22), orange: new THREE.Color(1.05, 0.62, 0.1), num: new THREE.Color(1.9, 1.75, 1.6) };
const mats = {} as Record<MatName, THREE.MeshMatcapMaterial>;
export async function loadMaterials() {
  const loader = new THREE.TextureLoader();
  await Promise.all(NAMES.map(async (n) => {
    const t = await loader.loadAsync(`/world/mc-${n}.jpg`);
    t.colorSpace = THREE.SRGBColorSpace;
    mats[n] = new THREE.MeshMatcapMaterial({ matcap: t, color: TINT[n] ?? "#fff" });
  }));
}
export const mat = (n: MatName) => mats[n];

/* ---------- geometry ---------- */
const sans = new Font(geist as never), serif = new Font(serifData as never);
type TextOpts = { serif?: boolean; left?: boolean; /** sit on the lowest point, on the baseline, or centre */ y?: "floor" | "base" | "mid"; seg?: number; bevel?: number };
export function text(s: string, size: number, depth: number, o: TextOpts = {}) {
  const g = new TextGeometry(s, { font: o.serif ? serif : sans, size, depth, curveSegments: o.seg ?? 6, bevelEnabled: o.bevel !== 0, bevelThickness: size * 0.014, bevelSize: size * 0.011, bevelSegments: o.bevel ?? 2 });
  g.computeBoundingBox();
  const b = g.boundingBox!;
  g.translate(o.left ? -b.min.x : -(b.min.x + b.max.x) / 2, o.y === "base" ? 0 : o.y === "floor" ? -b.min.y : -(b.min.y + b.max.y) / 2, -depth / 2);
  g.computeBoundingBox();
  return g;
}
export const widthOf = (g: THREE.BufferGeometry) => g.boundingBox!.max.x - g.boundingBox!.min.x;
export const advance = (ch: string, size: number) => {
  const g = (geist as { glyphs: Record<string, { ha: number }>; resolution: number });
  return ((g.glyphs[ch]?.ha ?? 500) * size) / g.resolution;
};
export const rbox = (x: number, y: number, z: number, r: number, s = 2) => new RoundedBoxGeometry(x, y, z, s, r);
export const move = (g: THREE.BufferGeometry, x: number, y: number, z: number) => g.translate(x, y, z);
export const merge = (list: THREE.BufferGeometry[]) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k); return g; }), false)!;
export function mesh(g: THREE.BufferGeometry, m: THREE.Material, p: P3 = [0, 0, 0], shadow = true) {
  const x = new THREE.Mesh(g, m);
  x.position.set(...p);
  x.castShadow = shadow;
  return x;
}
export const tube = (pts: THREE.Vector3[], r: number, segs = 60, rad = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), segs, r, rad);

/** Invisible floor that only shows soft shadows. */
export function floor(y: number, opacity = 0.24, size = 90) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ color: CHARCOAL, opacity, fog: true }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.receiveShadow = true;
  return m;
}

/* ---------- the thread ---------- */
const RAD = 9;
/** One stretch of the orange thread. `set` re-bends it in place, so it can animate every frame. */
export class Rope {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  private n: number;
  private bent = -1;
  private last = [-1, -1];
  private P: THREE.Vector3[] = [];
  private pos: Float32Array;
  private nor: Float32Array;
  constructor(n = 200, m: THREE.Material = mat("orange")) {
    this.n = n;
    const g = new THREE.BufferGeometry(), idx: number[] = [];
    this.pos = new Float32Array((n + 2) * RAD * 3); // one spare ring: see range()
    this.nor = new Float32Array((n + 2) * RAD * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < RAD; j++) {
      const a = i * RAD + j, b = i * RAD + ((j + 1) % RAD), c = a + RAD, d = b + RAD;
      idx.push(a, b, c, b, d, c);
    }
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
  }
  set(points: THREE.Vector3[], r = 0.085) {
    const { n, pos, nor } = this, curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
    const P = this.P;
    for (let i = 0; i <= n; i++) P[i] = curve.getPoint(i / n, P[i]);
    this.bent = -1; this.last[0] = -1;
    const T = V(), N = V(0, 1, 0), B = V();
    for (let i = 0; i <= n; i++) {
      T.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize();
      N.addScaledVector(T, -N.dot(T));
      if (N.lengthSq() < 1e-6) N.set(0.3, 0.2, 1).addScaledVector(T, -(0.3 * T.x + 0.2 * T.y + T.z));
      N.normalize();
      B.crossVectors(T, N);
      for (let j = 0; j < RAD; j++) {
        const a = (j / RAD) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * RAD + j) * 3;
        const nx = N.x * c + B.x * s, ny = N.y * c + B.y * s, nz = N.z * c + B.z * s;
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
        pos[k] = P[i].x + nx * r; pos[k + 1] = P[i].y + ny * r; pos[k + 2] = P[i].z + nz * r;
      }
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
  point(u: number) { const x = clamp(u) * this.n, i = Math.min(this.n - 1, Math.floor(x)); return V().lerpVectors(this.P[i], this.P[i + 1], x - i); }
  /** show only the stretch between a and b (0..1) */
  range(a: number, b: number) {
    if (a === this.last[0] && b === this.last[1]) return;
    this.last[0] = a; this.last[1] = b;
    const i = Math.round(clamp(a) * this.n);
    // slide the last ring to the exact end, so the tip glides instead of stepping and meets the head
    const A = this.mesh.geometry.attributes.position as THREE.BufferAttribute, e = clamp(b) * this.n, k0 = Math.floor(e), k = e - k0;
    if (this.bent >= 0) { this.pos.copyWithin(this.bent * RAD * 3, (this.n + 1) * RAD * 3, (this.n + 2) * RAD * 3); this.bent = -1; A.needsUpdate = true; }
    const j = k > 0.001 && k0 < this.n ? k0 + 1 : k0;
    if (j > k0) {
      const o = j * RAD * 3, q = k0 * RAD * 3; this.pos.copyWithin((this.n + 1) * RAD * 3, o, o + RAD * 3);
      for (let m = 0; m < RAD * 3; m++) this.pos[o + m] = this.pos[q + m] + (this.pos[o + m] - this.pos[q + m]) * k;
      this.bent = j; A.needsUpdate = true;
    }
    this.mesh.geometry.setDrawRange(i * RAD * 6, Math.max(0, j - i) * RAD * 6);
  }
}

/* ---------- digits: one texture, one draw call per field ---------- */
let atlas: THREE.CanvasTexture | null = null;
export function digitAtlas() {
  if (atlas) return atlas;
  const c = document.createElement("canvas");
  c.width = 640; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, 640, 64);
  g.fillStyle = "#fff"; g.font = '600 58px "Geist Mono Variable"'; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < 10; i++) g.fillText(String(i), i * 64 + 32, 35);
  atlas = new THREE.CanvasTexture(c);
  atlas.generateMipmaps = true;
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  return atlas;
}

/* ---------- what a set gets every frame ---------- */
export type Pointer = {
  /** ray through the pointer, world space */
  ray: THREE.Ray;
  /** 0 = no pointer, 1 = present (eased) */
  k: number;
  /** seconds since the last press */
  press: number;
  down: boolean;
  /** eased -1..1 screen position */
  x: number; y: number;
  /** drag spin, with momentum */
  yaw: number;
};
export type Ctx = { f: number; t: number; dt: number; ptr: Pointer };
/** Camera key: position, look-at, vertical field of view, and the width that must stay in frame on any screen. */
export type Key = { f: number; c: P3; l: P3; v: number; fit: number; cut?: boolean };
export type Built = {
  group: THREE.Group;
  keys: Key[];
  /** the thread's way in (approach, start) and out (end, departure) */
  entry: [P3, P3]; exit: [P3, P3];
  update: (c: Ctx) => void;
  sun?: { d: P3; box: number };
};

const plane = new THREE.Plane(), hitV = V(), nV = V(), pV = V();
/** where the pointer's ray meets a plane, in the group's own space */
export function hit(ptr: Pointer, group: THREE.Object3D, normal: P3, at: P3): THREE.Vector3 | null {
  if (ptr.k < 0.02) return null;
  plane.setFromNormalAndCoplanarPoint(nV.set(...normal), pV.set(...at).add(group.position));
  return ptr.ray.intersectPlane(plane, hitV) ? hitV.clone().sub(group.position) : null;
}
/** 1 at the pointer, falling to 0 at distance r */
export const near = (p: THREE.Vector3 | null, x: number, y: number, r: number, k = 1) => {
  if (!p) return 0;
  const d = Math.hypot(p.x - x, p.y - y) / r;
  return d >= 1 ? 0 : (1 - d * d) ** 2 * k;
};
/** a value that chases its target like a light spring; keeps hover reactions soft at any refresh rate */
export class Spring {
  x = 0; private v = 0;
  constructor(private w = 14, private z = 0.62) {}
  to(target: number, dt: number) {
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = Math.min(dt, 0.05) / n;
    for (let i = 0; i < n; i++) { this.v += (this.w * this.w * (target - this.x) - 2 * this.z * this.w * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
}

export const pts = (list: P3[], dx = 0, dy = 0, dz = 0) => list.map(([x, y, z]) => V(x + dx, y + dy, z + dz));
export const sample = (list: THREE.Vector3[], n: number) => new THREE.CatmullRomCurve3(list, false, "centripetal").getPoints(n);
/** piecewise-linear lookup: [[frame, value], ...] */
export function track(f: number, list: [number, number][]) {
  if (f <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (f < list[i][0]) return lerp(list[i - 1][1], list[i][1], (f - list[i - 1][0]) / (list[i][0] - list[i - 1][0]));
  return list[list.length - 1][1];
}
export const shapes = (s: string, size: number) => sans.generateShapes(s, size);
const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), sc = V(), ps = V();
export class Inst {
  mesh: THREE.InstancedMesh;
  constructor(g: THREE.BufferGeometry, m: THREE.Material, n: number, shadow = true) {
    this.mesh = new THREE.InstancedMesh(g, m, n);
    this.mesh.castShadow = shadow;
    this.mesh.frustumCulled = false;
  }
  put(i: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) {
    this.mesh.setMatrixAt(i, m4.compose(ps.set(x, y, z), qt.setFromEuler(eu.set(rx, ry, rz)), sc.setScalar(s)));
  }
  done() { this.mesh.instanceMatrix.needsUpdate = true; }
}
export const ball = (r: number, m: THREE.Material, p: P3) => mesh(new THREE.SphereGeometry(r, 40, 28), m, p);
/** the round head that leads a growing thread */
export function head(rope: Rope, r = 0.12) { const b = ball(r, mat("orange"), [0, 0, 0]); return { mesh: b, at: (u: number) => b.position.copy(rope.point(u)) }; }
