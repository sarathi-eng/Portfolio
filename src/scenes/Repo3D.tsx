"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { repoEngine as R } from "@/content";
import { C, D, EASE, FONT } from "@/motion/theme";
import { alpha } from "@/motion/color";
import { clamp, lerp, type Ease } from "@/motion/ease";
import { enter, interp, press } from "@/motion/motion";
import { title, mono } from "@/motion/kit";

/* "Merge river" — 18 repo branches flow as 3D strands into one `main` trunk. Three strands collide
   and knot together (the merge collision); the engine boxes the knot (isolated diff), sends a
   subagent down each knotted strand, the knot unties, the strand runs green and merges. At zero a
   green pulse runs down main. Every beat is a pure function of the playhead f, so scrolling up
   plays it in exact reverse. t (wall clock) only drives ambient flow; the pointer adds parallax,
   drag-to-orbit, and hovering a repo lights its whole branch. */
export const HOT = [3, 9, 13];
export const CONFLICT = [96, 104, 112];
export const DIFF_AT = 136, DISPATCH = 186;
export const ARRIVE = [222, 258, 294];
export const LEG = 30;
export const ZERO = ARRIVE[2] + 14;
export const CRON = ZERO + 36;

type St = "ok" | "conflict" | "diff" | "resolving" | "merged";
export function nodeState(i: number, f: number): St {
  const j = HOT.indexOf(i);
  if (j < 0 || f < CONFLICT[j]) return "ok";
  if (f < DIFF_AT) return "conflict";
  if (f < ARRIVE[j] - LEG) return "diff";
  if (f < ARRIVE[j]) return "resolving";
  return "merged";
}
export function openConflicts(f: number) {
  return HOT.reduce((sum, _, j) => sum + interp(f, CONFLICT[j], CONFLICT[j] + 14, 0, 1, EASE.out) - interp(f, ARRIVE[j], ARRIVE[j] + 20, 0, 1, EASE.out), 0);
}

/* geometry (world units): sources on the left, knot in the middle, main on the right */
const X0 = -4.1, XM = 2.3, XMAIN = 3.3;
const KNOT = new THREE.Vector3(-0.7, 0.12, 0);
const SEG = 120, RAD = 8;
const ROW = 0.33;
function source(i: number) {
  // one column of repos, bowed toward the camera so it reads as a curved wall in depth
  const k = i / (R.count - 1);
  return new THREE.Vector3(X0 - 0.35 * Math.sin(Math.PI * k), (8.5 - i) * ROW, 0.9 * Math.sin(Math.PI * k) - 0.45);
}
/** 0 = untangled (flows freely), 1 = fully knotted around the collision point. */
function knotAmt(i: number, f: number) {
  const j = HOT.indexOf(i);
  if (j < 0) return 0;
  return interp(f, CONFLICT[j] - 10, CONFLICT[j] + 10, 0, 1, EASE.land) * (1 - interp(f, ARRIVE[j], ARRIVE[j] + 24, 0, 1, EASE.out));
}
/** The untangled path never changes, so it is sampled once per repo. */
const BASE: THREE.Vector3[][] = [];
function basePath(i: number): THREE.Vector3[] {
  if (BASE[i]) return BASE[i];
  const s = source(i);
  const base = new THREE.CatmullRomCurve3([
    s,
    new THREE.Vector3(-2.4, s.y * 0.85, s.z * 0.8),
    new THREE.Vector3(-0.3, s.y * 0.48, s.z * 0.45),
    new THREE.Vector3(1.4, s.y * 0.12, s.z * 0.1),
    new THREE.Vector3(XM, 0, 0),
  ], false, "catmullrom", 0.4);
  return (BASE[i] = base.getSpacedPoints(SEG));
}
function strand(i: number, amt: number, t: number): THREE.Vector3[] {
  const pts = basePath(i);
  if (amt <= 0.001) return pts;
  const j = HOT.indexOf(i);
  return pts.map((p, k) => {
    const u = k / SEG;
    const w = u < 0.22 || u > 0.7 ? 0 : Math.sin((Math.PI * (u - 0.22)) / 0.48) ** 2;
    const pull = w * amt * 0.88;
    const q = p.clone().lerp(KNOT, pull);
    const r = 0.34 * w * amt;
    const a = u * 46 + j * 2.09 + t * 0.6 * amt;
    q.y += Math.cos(a) * r;
    q.z += Math.sin(a) * r;
    return q;
  });
}

/* 3D camera keyframes. Opens low, looking down the river from behind the repos → swings to a side
   view of the whole flow → pushes in on the knot → pulls back and rises once main is clear. */
type K3 = { at: number; tx: number; ty: number; d: number; el: number; az: number; ease?: Ease };
const CAM3: K3[] = [
  { at: 0, tx: -2.6, ty: 0.2, d: 9.5, el: 8, az: -50 },
  { at: 92, tx: -0.5, ty: 0, d: 19.5, el: 12, az: -12 },
  { at: DISPATCH - 6, tx: -0.8, ty: 0.1, d: 15, el: 16, az: -6 },
  { at: ZERO + 4, tx: -0.4, ty: 0, d: 17.5, el: 14, az: 4 },
  { at: ZERO + 70, tx: -0.4, ty: 0, d: 20, el: 15, az: 10 },
];
function cam3(f: number) {
  let p = CAM3[0];
  if (f <= p.at) return p;
  for (let i = 1; i < CAM3.length; i++) {
    const n = CAM3[i];
    if (f < n.at) {
      const k = (n.ease ?? EASE.cine)((f - p.at) / (n.at - p.at));
      return { at: f, tx: lerp(p.tx, n.tx, k), ty: lerp(p.ty, n.ty, k), d: lerp(p.d, n.d, k), el: lerp(p.el, n.el, k), az: lerp(p.az, n.az, k) };
    }
    p = n;
  }
  return p;
}

const DEG = Math.PI / 180;
const COLS = new Map<string, THREE.Color>();
/** cached colour lookup (returns a fresh copy only where it gets mutated) */
const col = (h: string) => { let c = COLS.get(h); if (!c) { c = new THREE.Color(h); COLS.set(h, c); } return c; };
const RAY = new THREE.Raycaster(), NDC = new THREE.Vector2();
const STRAND = "#CFC6BA";
const STC: Record<St, string> = { ok: STRAND, conflict: C.err, diff: C.err, resolving: C.accent, merged: C.ok };

type Node = {
  box: THREE.Mesh<RoundedBoxGeometry, THREE.MeshStandardMaterial>;
  tube: THREE.Mesh<THREE.TubeGeometry, THREE.MeshStandardMaterial>;
  packets: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>[];
  amt: number; tw: number; pts: THREE.Vector3[];
};
type World = {
  renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera;
  main: THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhysicalMaterial>;
  trunk: THREE.Mesh<THREE.TubeGeometry, THREE.MeshStandardMaterial>;
  pulse: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  wave: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  diff: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineDashedMaterial>;
  diffFill: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
  shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  nodes: Node[];
  agents: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>[];
  dispose: () => void;
};

function tubeFrom(pts: THREE.Vector3[], r: number) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), SEG, r, RAD, false);
}

/** Reshape a strand by rewriting its existing GPU buffers (same vertex count every time). */
function reshape(g: THREE.BufferGeometry, pts: THREE.Vector3[], r: number) {
  const next = tubeFrom(pts, r);
  for (const k of ["position", "normal"] as const) {
    const a = g.getAttribute(k) as THREE.BufferAttribute;
    (a.array as Float32Array).set(next.getAttribute(k).array as Float32Array);
    a.needsUpdate = true;
  }
  g.boundingSphere = null; // recomputed for culling and hover
}

const fullRatio = () => Math.min(2, (window.devicePixelRatio || 1) * 1.25);
function build(canvas: HTMLCanvasElement, w: number, h: number): World {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(fullRatio());
  renderer.setSize(w, h, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xfff6ee, 0xe6dccf, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 10, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc3a6, 0.9);
  rim.position.set(-8, 2, -6);
  scene.add(rim);

  // soft contact shadow under the river
  const sc = document.createElement("canvas");
  sc.width = 256; sc.height = 256;
  const g2 = sc.getContext("2d")!;
  const grd = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(60,35,15,0.18)");
  grd.addColorStop(0.6, "rgba(60,35,15,0.05)");
  grd.addColorStop(1, "rgba(60,35,15,0)");
  g2.fillStyle = grd;
  g2.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(-0.4, -2.6, 0);
  scene.add(shadow);

  const boxGeo = new RoundedBoxGeometry(0.24, 0.24, 0.24, 4, 0.06);
  const pkGeo = new THREE.SphereGeometry(0.045, 12, 8);
  const nodes: Node[] = Array.from({ length: R.count }, (_, i) => {
    const box = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }));
    const pts = strand(i, 0, 0);
    const tube = new THREE.Mesh(tubeFrom(pts, 0.04), new THREE.MeshStandardMaterial({ color: col(STRAND), roughness: 0.5 }));
    const packets = [0, 1].map(() => new THREE.Mesh(pkGeo, new THREE.MeshBasicMaterial({ color: col(C.ink) })));
    scene.add(box, tube, ...packets);
    return { box, tube, packets, amt: 0, tw: 0, pts };
  });

  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(XM - 0.05, 0, 0), new THREE.Vector3(XMAIN, 0, 0)), 24, 0.11, 16, false),
    new THREE.MeshStandardMaterial({ color: col(C.ink), roughness: 0.35 }),
  );
  scene.add(trunk);
  const main = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 32), new THREE.MeshPhysicalMaterial({ color: col(C.dark), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18 }));
  main.position.set(XMAIN + 0.5, 0, 0);
  scene.add(main);
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshBasicMaterial({ color: col(C.ok), transparent: true }));
  scene.add(pulse);
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: col(C.ok), transparent: true }));
  wave.rotation.y = Math.PI / 2;
  wave.position.copy(main.position);
  scene.add(wave);

  const box = new THREE.BoxGeometry(2.1, 1.7, 1.7);
  const diff = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineDashedMaterial({ color: col(C.err), dashSize: 0.12, gapSize: 0.09, transparent: true }));
  diff.computeLineDistances();
  diff.position.copy(KNOT);
  const diffFill = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: col(C.err), transparent: true, opacity: 0, depthWrite: false }));
  diffFill.position.copy(KNOT);
  scene.add(diff, diffFill);

  const agentGeo = new THREE.SphereGeometry(0.15, 24, 16);
  const agents = HOT.map(() => {
    const m = new THREE.Mesh(agentGeo, new THREE.MeshStandardMaterial({ color: col(C.accent), emissive: col(C.accent), emissiveIntensity: 0.55, roughness: 0.3 }));
    scene.add(m);
    return m;
  });

  const dispose = () => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
    });
    shadowTex.dispose();
    renderer.dispose();
  };
  return { renderer, scene, camera, main, trunk, pulse, wave, diff, diffFill, shadow, nodes, agents, dispose };
}

/* One world is kept for the whole visit: creating a WebGL context and compiling its shaders takes
   long enough to freeze a scroll, so it is built before the story starts and reused on every pass. */
let kept: { w: number; h: number; world: World } | null = null;
function worldFor(w: number, h: number): World | null {
  if (kept && kept.w === w && kept.h === h) return kept.world;
  kept?.world.dispose();
  kept = null;
  try {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = `position:absolute;inset:0;width:${w}px;height:${h}px`;
    const world = build(canvas, w, h);
    kept = { w, h, world };
    return world;
  } catch {
    return null; // no WebGL here: the labels and copy still tell the story
  }
}
/** Build the world, compile every shader and upload every buffer ahead of the scene. */
export function prewarmRepo3D(w: number, h: number) {
  const W3 = worldFor(w, h);
  if (!W3) return;
  W3.camera.position.set(0, 0, 24);
  W3.camera.lookAt(0, 0, 0);
  W3.renderer.compile(W3.scene, W3.camera);
  W3.renderer.render(W3.scene, W3.camera);
  // reading a pixel back waits for the GPU, so none of this work lands on a later frame
  W3.renderer.getContext().readPixels(0, 0, 1, 1, 6408, 5121, new Uint8Array(4)); // RGBA, UNSIGNED_BYTE
}

/** point at arc-length fraction u along a sampled strand */
function along(pts: THREE.Vector3[], u: number, out: THREE.Vector3) {
  const x = clamp(u) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(x));
  return out.lerpVectors(pts[k], pts[k + 1], x - k);
}

/** Interactive three.js merge river. Sized in canvas px, centred on its parent <At>. */
export function Repo3D({ f, t, w, h }: { f: number; t: number; w: number; h: number }) {
  const holdRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<(HTMLDivElement | null)[]>([]);
  const counterRef = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const ui = useRef({ px: 0, py: 0, sx: 0, sy: 0, yaw: 0, vyaw: 0, drag: false, lx: 0, nx: 9, ny: 9, tick: 0, hover: -1, last: 0, slow: 0 });

  useEffect(() => {
    world.current = worldFor(w, h);
    const canvas = world.current?.renderer.domElement;
    if (canvas) holdRef.current?.appendChild(canvas);
    const u = ui.current;
    const onMove = (e: PointerEvent) => {
      u.px = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      u.py = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
      const r = wrapRef.current?.getBoundingClientRect();
      if (r) { u.nx = ((e.clientX - r.left) / r.width) * 2 - 1; u.ny = -((e.clientY - r.top) / r.height) * 2 + 1; }
      if (u.drag) { const dx = e.clientX - u.lx; u.lx = e.clientX; u.vyaw = dx * 0.2; u.yaw = clamp(u.yaw + dx * 0.2, -40, 40); }
    };
    const onDown = (e: PointerEvent) => { u.drag = true; u.lx = e.clientX; u.vyaw = 0; };
    const onUp = () => { u.drag = false; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    const wrap = wrapRef.current;
    wrap?.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      wrap?.removeEventListener("pointerdown", onDown);
      canvas?.remove();
      world.current = null;
    };
  }, [w, h]);

  useEffect(() => {
    const W3 = world.current;
    if (!W3) return;
    const u = ui.current;
    // Devices that can't hold 60 fps here trade a little 3D resolution for it, one step at a time.
    const now = performance.now(), gap = now - u.last;
    u.last = now;
    if (gap < 200) u.slow = gap > 21 ? u.slow + 1 : Math.max(0, u.slow - 1);
    if (u.slow > 20) {
      const r = W3.renderer.getPixelRatio();
      if (r > 1) W3.renderer.setPixelRatio(Math.max(1, r * 0.8));
      u.slow = 0;
    }
    u.sx += (u.px - u.sx) * 0.06;
    u.sy += (u.py - u.sy) * 0.06;
    if (!u.drag) { u.vyaw *= 0.92; u.yaw = clamp(u.yaw + u.vyaw, -40, 40) * 0.995; }

    // camera: story move (f) + ambient sway (t) + pointer parallax + drag orbit
    const c = cam3(f);
    const az = (c.az + u.yaw + u.sx * 10 + 2 * Math.sin((t * Math.PI * 2) / 13)) * DEG;
    const el = clamp(c.el - u.sy * 6 + 1.2 * Math.sin((t * Math.PI * 2) / 10 + 1.3), 2, 70) * DEG;
    W3.camera.position.set(c.tx + Math.sin(az) * Math.cos(el) * c.d, c.ty + Math.sin(el) * c.d, Math.cos(az) * Math.cos(el) * c.d);
    W3.camera.lookAt(c.tx, c.ty, 0);
    W3.camera.updateMatrixWorld();

    const clear = enter(f, ZERO, D.standard, EASE.land);
    const zeroK = interp(f, ZERO - 6, ZERO + 18, 0, 1, EASE.inOut);

    // hover a repo → light its whole branch
    // (picked every 3rd frame: 50 ms is not visible, testing 18 tubes every frame is not free)
    const pick = u.tick++ % 3 === 0;
    let hover = pick || u.drag ? -1 : u.hover;
    if (pick && Math.abs(u.nx) <= 1 && Math.abs(u.ny) <= 1 && !u.drag) {
      RAY.setFromCamera(NDC.set(u.nx, u.ny), W3.camera);
      const hit = RAY.intersectObjects(W3.nodes.flatMap((n) => [n.box, n.tube]), false)[0];
      if (hit) hover = W3.nodes.findIndex((n) => n.box === hit.object || n.tube === hit.object);
    }
    u.hover = hover;
    if (wrapRef.current) wrapRef.current.style.cursor = u.drag ? "grabbing" : hover >= 0 ? "pointer" : "grab";

    const v = new THREE.Vector3();
    W3.nodes.forEach((n, i) => {
      const st = nodeState(i, f);
      const j = HOT.indexOf(i);
      const amt = knotAmt(i, f);
      // rebuild only while the strand is changing shape
      if (Math.abs(amt - n.amt) > 1e-4 || (amt > 0.001 && Math.abs(t * 0.6 * amt - n.tw) > 0.02)) {
        n.pts = strand(i, amt, t);
        reshape(n.tube.geometry, n.pts, j >= 0 ? 0.055 : 0.04);
        n.amt = amt;
        n.tw = t * 0.6 * amt;
      }
      // strands draw themselves from the repo toward main, staggered
      const grow = enter(f, 8 + i * 2, 48, EASE.inOut);
      n.tube.geometry.setDrawRange(0, Math.floor(grow * SEG) * RAD * 6);
      n.tube.visible = grow > 0.002;
      const lit = hover === i;
      const tint = col(STC[st]).clone();
      if (st === "ok" && clear > 0) tint.lerp(col(C.ok), 0.45 * clear);
      n.tube.material.color.copy(lit ? col(C.ink) : tint);
      n.tube.material.emissive.copy(st === "ok" ? col("#000000") : col(STC[st])).multiplyScalar(st === "diff" ? 0.25 + 0.2 * Math.abs(Math.sin(f * 0.25)) : 0.2);

      // the repo cube at the head of its branch
      const ent = enter(f, 4 + i * 1.6, 26, EASE.land);
      const s0 = source(i);
      const shake = j >= 0 && f >= CONFLICT[j] && f < CONFLICT[j] + 16 ? Math.sin((f - CONFLICT[j]) * 1.7) * 0.1 * (1 - (f - CONFLICT[j]) / 16) : 0;
      const land = j >= 0 && f >= ARRIVE[j] ? 1 + 0.18 * (1 - enter(f, ARRIVE[j], D.standard, EASE.out)) : 1;
      n.box.position.set(s0.x - 0.2 + shake - (1 - ent) * 0.8, s0.y + 0.06 * Math.sin(t * 0.9 + i * 1.7), s0.z);
      n.box.scale.setScalar(Math.max(0.001, ent) * land * (j >= 0 ? press(f, ARRIVE[j]) : 1) * (lit ? 1.18 : 1));
      n.box.rotation.set(0.15 * Math.sin(t * 0.6 + i), 0.3 * Math.sin(t * 0.4 + i * 2), 0);
      const bt = st === "ok" ? col("#FFFFFF") : col(STC[st]);
      n.box.material.color.copy(col("#FFFFFF")).lerp(bt, st === "ok" ? 0 : st === "merged" ? 0.5 : 0.8);

      // commits flowing toward main on healthy branches (ambient)
      n.packets.forEach((p, k) => {
        const pu = (t * 0.12 + i * 0.137 + k * 0.5) % 1;
        p.visible = grow >= 1 && (st === "ok" || st === "merged");
        along(n.pts, pu, p.position);
        p.material.color.copy(st === "merged" || clear > 0.5 ? col(C.ok) : col(C.ink));
      });

      // labels sit to the left of each repo cube, scaled by depth
      const el2 = labelsRef.current[i];
      if (el2) {
        v.copy(n.box.position).setX(n.box.position.x - 0.2).project(W3.camera);
        const dd = W3.camera.position.distanceTo(n.box.position);
        el2.style.transform = `translate3d(${((v.x + 1) / 2) * w}px,${((1 - v.y) / 2) * h}px,0) translate(-100%,-50%) scale(${clamp(c.d / dd, 0.7, 1.3) * (lit ? 1.1 : 1)})`;
        el2.style.opacity = String(clamp(ent * 1.5) * (v.z < 1 ? 1 : 0) * lerp(0.75, 1, clamp(s0.z + 0.7)));
        el2.style.zIndex = String(Math.round(100 - dd * 4));
        el2.dataset.st = st;
        el2.dataset.hover = lit ? "1" : "0";
        const txt = `${st === "merged" ? "✓ " : ""}repo ${String(i + 1).padStart(2, "0")}`;
        if (el2.textContent !== txt) el2.textContent = txt;
      }
    });

    // isolated diff: a dashed box drops around the knot, then dissolves once the last strand merges
    const dIn = enter(f, DIFF_AT, D.standard, EASE.land), dOut = interp(f, ARRIVE[2], ARRIVE[2] + 24, 0, 1, EASE.in);
    const dk = dIn * (1 - dOut);
    W3.diff.visible = W3.diffFill.visible = dk > 0.002;
    W3.diff.scale.setScalar(lerp(1.35, 1, dIn) * (1 + 0.15 * dOut));
    W3.diffFill.scale.copy(W3.diff.scale);
    W3.diff.rotation.y = W3.diffFill.rotation.y = (1 - dIn) * 0.5;
    W3.diff.material.opacity = dk * 0.9;
    W3.diffFill.material.opacity = dk * 0.06;

    // subagents run down each knotted strand from its repo to the knot
    W3.agents.forEach((m, j) => {
      const live = f >= ARRIVE[j] - LEG && f < ARRIVE[j] + 2;
      m.visible = live;
      if (!live) return;
      const uu = interp(f, ARRIVE[j] - LEG, ARRIVE[j], 0, 0.46, EASE.hand);
      along(W3.nodes[HOT[j]].pts, uu, m.position);
      m.scale.setScalar(clamp(uu / 0.06) * (1 + 0.25 * Math.sin((Math.PI * uu) / 0.46)));
    });

    // main: the trunk grows last; dark until every conflict clears, then a green pulse runs down it
    const tg = enter(f, 40, 40, EASE.inOut);
    W3.trunk.geometry.setDrawRange(0, Math.floor(tg * 24) * 16 * 6);
    W3.trunk.material.color.copy(col(C.ink)).lerp(col(C.ok), zeroK);
    const ms = enter(f, 60, 34, EASE.land) * (1 + 0.02 * Math.sin((t * Math.PI * 2) / 4)) * (1 + 0.14 * Math.sin(Math.PI * clear));
    W3.main.scale.setScalar(Math.max(0.001, ms));
    W3.main.material.color.copy(col(C.dark)).lerp(col("#FFFFFF"), zeroK);
    W3.main.material.emissive.copy(col(C.ok)).multiplyScalar(0.1 * zeroK);
    const pu = interp(f, ZERO - 18, ZERO + 6, 0, 1, EASE.inOut);
    W3.pulse.visible = pu > 0 && pu < 1;
    W3.pulse.position.set(lerp(XM, XMAIN + 0.5, pu), 0, 0);
    const wv = interp(f, ZERO, ZERO + 50, 0, 1, EASE.out);
    W3.wave.visible = wv > 0 && wv < 1;
    W3.wave.scale.setScalar(lerp(0.7, 2, wv));
    W3.wave.material.opacity = 1 - wv;
    W3.shadow.material.opacity = enter(f, 60, 40);

    W3.renderer.render(W3.scene, W3.camera);

    // status card pinned above main
    if (counterRef.current) {
      v.copy(W3.main.position).setY(0.95).project(W3.camera);
      counterRef.current.style.transform = `translate3d(${((v.x + 1) / 2) * w}px,${((1 - v.y) / 2) * h}px,0) translate(-80%,-100%) scale(${clamp(15 / c.d, 0.8, 1.2)})`;
    }
  });

  const conflicts = Math.max(0, openConflicts(f));
  const done = f >= ZERO;
  const cardIn = enter(f, 70, D.standard, EASE.land);

  return (
    <div ref={wrapRef} style={{ position: "relative", width: w, height: h, touchAction: "pan-y", userSelect: "none" }}>
      <style>{labelCss}</style>
      <div ref={holdRef} style={{ position: "absolute", inset: 0 }} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {Array.from({ length: R.count }, (_, i) => (
          <div key={i} ref={(el) => { labelsRef.current[i] = el; }} className="repo3d-label" style={{ position: "absolute", left: 0, top: 0, opacity: 0, ...mono(13, C.ink) }} />
        ))}
        <div ref={counterRef} style={{ position: "absolute", left: 0, top: 0, zIndex: 200, transformOrigin: "80% 100%" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "12px 20px 10px", borderRadius: 20, background: done ? C.card : C.dark, border: `1.5px solid ${done ? alpha(C.ok, 0.5) : "transparent"}`, boxShadow: "0 20px 40px -18px rgba(40,20,5,0.45)", opacity: clamp(cardIn * 1.4), transform: `translate3d(0,${(1 - cardIn) * 20}px,0) scale(${0.9 + 0.1 * cardIn})` }}>
            <span style={{ ...mono(12, done ? C.dim : "rgba(255,255,255,0.6)"), letterSpacing: "0.12em", whiteSpace: "nowrap" }}>main · {done ? "ALL CLEAR" : "OPEN CONFLICTS"}</span>
            <span style={{ ...title(58, 600), display: "inline-flex" }}><Roll v={conflicts} size={58} color={conflicts > 0.5 ? "#FF6A5E" : done ? C.ok : "#fff"} /></span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Roll({ v, size, color }: { v: number; size: number; color: string }) {
  const base = Math.floor(v + 1e-6), frac = v - base;
  return (
    <span style={{ display: "inline-block", height: size, overflow: "hidden", lineHeight: `${size}px`, fontVariantNumeric: "tabular-nums", color, fontFamily: FONT.display }}>
      <span style={{ display: "flex", flexDirection: "column", transform: `translate3d(0,${-frac * size}px,0)` }}><span>{base}</span><span>{base + 1}</span></span>
    </span>
  );
}

const labelCss = `
.repo3d-label { white-space: nowrap; padding: 3px 9px; margin-left: -8px; border-radius: 999px; background: rgba(255,255,255,0.86); border: 1.5px solid ${C.line}; box-shadow: 0 8px 18px -12px rgba(60,35,15,0.3); transform-origin: 100% 50%; will-change: transform, opacity; }
.repo3d-label[data-st="conflict"], .repo3d-label[data-st="diff"] { color: ${C.err} !important; border-color: ${C.err}; background: ${alpha(C.err, 0.1)}; }
.repo3d-label[data-st="diff"] { border-style: dashed; }
.repo3d-label[data-st="resolving"] { color: ${C.accent} !important; border-color: ${C.accent}; background: ${alpha(C.accent, 0.1)}; }
.repo3d-label[data-st="merged"] { color: ${C.ok} !important; border-color: ${alpha(C.ok, 0.6)}; background: ${alpha(C.ok, 0.08)}; }
.repo3d-label[data-hover="1"] { border-color: ${C.ink}; }
`;
