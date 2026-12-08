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

/* Story beats (frames in scene 6). Everything below is a pure function of f, so the scene plays
   forward on scroll down and in exact reverse on scroll up. t (wall clock) only drives ambient drift;
   the pointer adds parallax tilt, drag-to-orbit and hover lift on top. */
export const HOT = [2, 8, 14];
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

/* 3D camera keyframes: low, close push on the core → crane up to reveal the ring → lean in for the
   dispatch → after zero, rise toward a top-down "all clear" view. Easy-ease between every key. */
type K3 = { at: number; d: number; el: number; az: number; ease?: Ease };
const CAM3: K3[] = [
  { at: 0, d: 11.5, el: 9, az: -38 },
  { at: 92, d: 16, el: 30, az: -6 },
  { at: DISPATCH - 6, d: 15, el: 25, az: 10 },
  { at: ZERO + 4, d: 15, el: 30, az: 16 },
  { at: ZERO + 70, d: 17.5, el: 48, az: 26 },
];
function cam3(f: number) {
  let p = CAM3[0];
  if (f <= p.at) return p;
  for (let i = 1; i < CAM3.length; i++) {
    const n = CAM3[i];
    if (f < n.at) {
      const k = (n.ease ?? EASE.cine)((f - p.at) / (n.at - p.at));
      return { at: f, d: lerp(p.d, n.d, k), el: lerp(p.el, n.el, k), az: lerp(p.az, n.az, k) };
    }
    p = n;
  }
  return p;
}

const RR = 4.3; // ring radius (world units)
const CORE = 1.2;
const DEG = Math.PI / 180;
const col = (h: string) => new THREE.Color(h);
const STC: Record<St, string> = { ok: "#FFFFFF", conflict: C.err, diff: C.err, resolving: C.accent, merged: C.ok };

type World = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  core: THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhysicalMaterial>;
  shell: THREE.Mesh<THREE.IcosahedronGeometry, THREE.MeshBasicMaterial>;
  halo: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  ring: THREE.LineLoop<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  wave: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  nodes: { box: THREE.Mesh<RoundedBoxGeometry, THREE.MeshStandardMaterial>; led: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>; spoke: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>; packet: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial> }[];
  agents: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>[];
  dispose: () => void;
};

function build(canvas: HTMLCanvasElement, w: number, h: number): World {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(2, (window.devicePixelRatio || 1) * 1.25));
  renderer.setSize(w, h, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xfff6ee, 0xe6dccf, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  key.position.set(6, 10, 7);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc3a6, 0.9);
  rim.position.set(-8, 3, -6);
  scene.add(rim);

  // soft contact shadow under the whole engine
  const sc = document.createElement("canvas");
  sc.width = sc.height = 256;
  const g2 = sc.getContext("2d")!;
  const grd = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(60,35,15,0.22)");
  grd.addColorStop(0.55, "rgba(60,35,15,0.07)");
  grd.addColorStop(1, "rgba(60,35,15,0)");
  g2.fillStyle = grd;
  g2.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(RR * 2.3, RR * 2.3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.5;
  scene.add(shadow);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(CORE, 64, 48),
    new THREE.MeshPhysicalMaterial({ color: col(C.dark), roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.18 }),
  );
  scene.add(core);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(CORE * 1.32, 1), new THREE.MeshBasicMaterial({ color: col(C.ink), wireframe: true, transparent: true, opacity: 0.12 }));
  scene.add(shell);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(CORE * 1.55, 0.025, 8, 128), new THREE.MeshBasicMaterial({ color: col(C.accent), transparent: true }));
  halo.rotation.x = Math.PI / 2;
  scene.add(halo);

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 160; i++) { const a = (i / 160) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * RR, -0.02, Math.sin(a) * RR)); }
  const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: col(C.ink), dashSize: 0.08, gapSize: 0.16, transparent: true, opacity: 0.22 }));
  ring.computeLineDistances();
  scene.add(ring);

  const wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 160), new THREE.MeshBasicMaterial({ color: col(C.ok), transparent: true, opacity: 0 }));
  wave.rotation.x = Math.PI / 2;
  scene.add(wave);

  const boxGeo = new RoundedBoxGeometry(0.62, 0.62, 0.62, 4, 0.14);
  const ledGeo = new THREE.SphereGeometry(0.075, 16, 12);
  const pkGeo = new THREE.SphereGeometry(0.05, 12, 8);
  const nodes = Array.from({ length: R.count }, () => {
    const box = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.02 }));
    const led = new THREE.Mesh(ledGeo, new THREE.MeshBasicMaterial({ color: col(C.ok) }));
    const spoke = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: col(C.ink), transparent: true, opacity: 0.2 }));
    const packet = new THREE.Mesh(pkGeo, new THREE.MeshBasicMaterial({ color: col(C.ink), transparent: true, opacity: 0.4 }));
    scene.add(box, led, spoke, packet);
    return { box, led, spoke, packet };
  });
  const agentGeo = new THREE.SphereGeometry(0.17, 24, 16);
  const agents = HOT.map(() => {
    const m = new THREE.Mesh(agentGeo, new THREE.MeshStandardMaterial({ color: col(C.accent), emissive: col(C.accent), emissiveIntensity: 0.5, roughness: 0.3 }));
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
  return { renderer, scene, camera, core, shell, halo, ring, wave, shadow, nodes, agents, dispose };
}

/** Interactive three.js repo engine. Sized in canvas px, centred on its parent <At>. */
export function Repo3D({ f, t, w, h }: { f: number; t: number; w: number; h: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<(HTMLDivElement | null)[]>([]);
  const counterRef = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  // user input: pointer parallax (smoothed), drag yaw with inertia, hovered node
  const ui = useRef({ px: 0, py: 0, sx: 0, sy: 0, yaw: 0, vyaw: 0, drag: false, lx: 0, hover: -1, nx: 9, ny: 9 });

  useEffect(() => {
    if (!canvasRef.current) return;
    world.current = build(canvasRef.current, w, h);
    const u = ui.current;
    const onMove = (e: PointerEvent) => {
      u.px = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      u.py = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
      const r = wrapRef.current?.getBoundingClientRect();
      if (r) { u.nx = ((e.clientX - r.left) / r.width) * 2 - 1; u.ny = -((e.clientY - r.top) / r.height) * 2 + 1; }
      if (u.drag) { const dx = e.clientX - u.lx; u.lx = e.clientX; u.vyaw = dx * 0.25; u.yaw += dx * 0.25; }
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
      world.current?.dispose();
      world.current = null;
    };
  }, [w, h]);

  useEffect(() => {
    const W3 = world.current;
    if (!W3) return;
    const u = ui.current;
    u.sx += (u.px - u.sx) * 0.06;
    u.sy += (u.py - u.sy) * 0.06;
    if (!u.drag) { u.vyaw *= 0.94; u.yaw += u.vyaw; }

    // camera: story dolly (f) + ambient sway (t) + pointer parallax + drag orbit
    const c = cam3(f);
    const az = (c.az + u.yaw + u.sx * 12 + 2.2 * Math.sin((t * Math.PI * 2) / 13)) * DEG;
    const el = clamp(c.el - u.sy * 7 + 1.2 * Math.sin((t * Math.PI * 2) / 10 + 1.3), 4, 80) * DEG;
    W3.camera.position.set(Math.sin(az) * Math.cos(el) * c.d, Math.sin(el) * c.d, Math.cos(az) * Math.cos(el) * c.d);
    W3.camera.lookAt(0, -0.15, 0);
    W3.camera.updateMatrixWorld();

    const clear = enter(f, ZERO, D.standard, EASE.land);
    const zeroK = interp(f, ZERO - 6, ZERO + 18, 0, 1, EASE.inOut);

    // core: dark engine → bright "all clear" with a green glow ring; scales in with a slight overshoot
    const cs = lerp(0.4, 1, enter(f, 0, 34, EASE.land)) * (1 + 0.015 * Math.sin((t * Math.PI * 2) / 4));
    W3.core.scale.setScalar(cs);
    W3.core.material.color.copy(col(C.dark)).lerp(col("#FFFFFF"), zeroK);
    W3.core.material.emissive.copy(col(C.ok)).multiplyScalar(0.08 * zeroK);
    W3.shell.scale.setScalar(cs);
    W3.shell.rotation.set(t * 0.07, f * 0.004 + t * 0.11, 0);
    W3.shell.material.color.copy(col(C.ink)).lerp(col(C.ok), zeroK);
    W3.shell.material.opacity = 0.12 * enter(f, 10, 30);
    W3.halo.scale.setScalar(cs * (1 + 0.12 * clear));
    W3.halo.rotation.z = f * 0.01;
    W3.halo.material.color.copy(col(C.accent)).lerp(col(C.ok), zeroK);
    W3.halo.material.opacity = enter(f, 14, 30) * 0.9;

    W3.ring.material.opacity = 0.22 * enter(f, 6, 30);
    W3.shadow.material.opacity = enter(f, 70, 40); // only once the camera has pulled back (it would clip on the close-up)

    const wv = interp(f, ZERO, ZERO + 50, 0, 1, EASE.out);
    W3.wave.visible = wv > 0 && wv < 1;
    W3.wave.scale.setScalar(lerp(CORE * 1.2, RR + 1.6, wv));
    W3.wave.material.opacity = 1 - wv;

    // hover: raycast the repo cubes (pointer inside the canvas only)
    let hover = -1;
    if (Math.abs(u.nx) <= 1 && Math.abs(u.ny) <= 1 && !u.drag) {
      const rc = new THREE.Raycaster();
      rc.setFromCamera(new THREE.Vector2(u.nx, u.ny), W3.camera);
      const hit = rc.intersectObjects(W3.nodes.map((n) => n.box), false)[0];
      if (hit) hover = W3.nodes.findIndex((n) => n.box === hit.object);
    }
    u.hover = hover;
    if (wrapRef.current) wrapRef.current.style.cursor = u.drag ? "grabbing" : hover >= 0 ? "pointer" : "grab";

    const rot = (-90 + f * 0.025) * DEG; // the ring turns slowly, always
    const v = new THREE.Vector3();
    const camPos = W3.camera.position;
    const depth: { i: number; d: number }[] = [];

    W3.nodes.forEach((n, i) => {
      const st = nodeState(i, f);
      const j = HOT.indexOf(i);
      const a = rot + (i * Math.PI * 2) / R.count;
      const ent = enter(f, 18 + i * 1.4, 26, EASE.land);
      const shake = j >= 0 && f >= CONFLICT[j] && f < CONFLICT[j] + 16 ? Math.sin((f - CONFLICT[j]) * 1.7) * 0.14 * (1 - (f - CONFLICT[j]) / 16) : 0;
      const land = j >= 0 && f >= ARRIVE[j] ? 1 + 0.18 * (1 - enter(f, ARRIVE[j], D.standard, EASE.out)) : 1;
      const lift = hover === i ? 0.32 : 0;
      const hot = st === "conflict" || st === "diff";
      const bob = 0.14 * Math.sin(t * 0.9 + i * 1.7) + (hot ? 0.35 * clamp((f - CONFLICT[j]) / 14) * (1 - clamp((f - ARRIVE[j] + 4) / 20)) : 0);
      const x = Math.cos(a) * RR - Math.sin(a) * shake;
      const z = Math.sin(a) * RR + Math.cos(a) * shake;
      const y = (1 - ent) * -1.4 + bob + lift;

      const s = Math.max(0.001, ent) * land * (j >= 0 ? press(f, ARRIVE[j]) : 1) * (hover === i ? 1.12 : 1);
      n.box.position.set(x, y, z);
      n.box.scale.setScalar(s);
      n.box.rotation.set(0.2 * Math.sin(t * 0.7 + i), -a + t * 0.15 + (hot ? f * 0.02 : 0), 0.15 * Math.sin(t * 0.5 + i * 2));
      const tint = st === "ok" ? col("#FFFFFF") : col(STC[st]);
      const mix = st === "ok" ? 0 : st === "merged" ? 0.55 * (1 - 0.4 * clear) : 0.8;
      n.box.material.color.copy(col("#FFFFFF")).lerp(tint, mix);
      n.box.material.emissive.copy(tint).multiplyScalar(st === "ok" ? 0 : 0.18);

      n.led.position.set(x, y + 0.31 * s + 0.06, z);
      n.led.scale.setScalar(s);
      n.led.material.color.copy(col(st === "ok" || st === "merged" ? C.ok : st === "resolving" ? C.accent : C.err));

      // spoke grows out from the core; dashed-looking flicker while the diff is isolated
      const k = enter(f, 10 + i * 1.4, 26, EASE.inOut);
      const r0 = CORE * 1.15, r1 = RR - 0.42;
      const ax = Math.cos(a), az2 = Math.sin(a);
      const p0 = new THREE.Vector3(ax * r0, 0, az2 * r0);
      const p1 = new THREE.Vector3(lerp(ax * r0, x * (r1 / RR), k), lerp(0, y * 0.9, k), lerp(az2 * r0, z * (r1 / RR), k));
      const pos = n.spoke.geometry.attributes.position as THREE.BufferAttribute;
      pos.setXYZ(0, p0.x, p0.y, p0.z);
      pos.setXYZ(1, p1.x, p1.y, p1.z);
      pos.needsUpdate = true;
      n.spoke.visible = k > 0.001;
      n.spoke.material.color.copy(col(st === "ok" ? C.ink : st === "merged" ? C.ok : st === "resolving" ? C.accent : C.err));
      n.spoke.material.opacity = st === "ok" ? 0.22 : st === "diff" ? 0.45 + 0.4 * Math.abs(Math.sin(f * 0.25)) : 0.9;

      // sync packet riding the spoke (ambient), only on healthy, fully-drawn spokes
      const pu = (t * 0.35 + i * 0.137) % 1;
      n.packet.visible = k >= 1 && st === "ok";
      n.packet.position.lerpVectors(p0, p1, pu);

      v.set(x, y + 0.62 * s + 0.12, z);
      depth.push({ i, d: camPos.distanceTo(n.box.position) });
      const el2 = labelsRef.current[i];
      if (el2) {
        v.project(W3.camera);
        const dd = camPos.distanceTo(n.box.position);
        const ds = clamp(c.d / dd, 0.7, 1.35);
        el2.style.transform = `translate3d(${((v.x + 1) / 2) * w}px,${((1 - v.y) / 2) * h}px,0) translate(-50%,-100%) scale(${ds * (hover === i ? 1.12 : 1)})`;
        // occlusion: hide the label while its repo is behind the core
        const tc = clamp(-camPos.dot(n.box.position.clone().sub(camPos)) / Math.max(1e-6, n.box.position.clone().sub(camPos).lengthSq()), 0, 1);
        const miss = n.box.position.clone().sub(camPos).multiplyScalar(tc).add(camPos).length();
        const occ = dd > camPos.length() ? clamp((miss - CORE * cs) / 0.5) : 1;
        el2.style.opacity = String(clamp(ent * 1.5) * occ * lerp(0.55, 1, clamp((c.d + RR - dd) / (2 * RR))));
        el2.dataset.st = st;
        el2.dataset.hover = hover === i ? "1" : "0";
        const txt = `${st === "merged" ? "✓ " : ""}repo ${String(i + 1).padStart(2, "0")}`;
        if (el2.textContent !== txt) el2.textContent = txt;
      }
    });
    depth.sort((p, q) => q.d - p.d).forEach((p, z) => { const el2 = labelsRef.current[p.i]; if (el2) el2.style.zIndex = String(z + 1); });

    // subagents: launched from the core, ride a lifted arc out to each conflicted repo
    W3.agents.forEach((m, j) => {
      const live = f >= ARRIVE[j] - LEG && f < ARRIVE[j] + 2;
      m.visible = live;
      if (!live) return;
      const uu = interp(f, ARRIVE[j] - LEG, ARRIVE[j], 0, 1, EASE.hand);
      const a = rot + (HOT[j] * Math.PI * 2) / R.count;
      const rr = lerp(CORE * 1.6, RR - 0.3, uu);
      m.position.set(Math.cos(a) * rr, Math.sin(Math.PI * uu) * 1.1, Math.sin(a) * rr);
      m.scale.setScalar(Math.max(0.001, clamp(uu / 0.15)) * (1 + 0.25 * Math.sin(Math.PI * uu)));
    });

    W3.renderer.render(W3.scene, W3.camera);

    // HUD counter pinned to the projected core
    if (counterRef.current) {
      v.set(0, 0, 0).project(W3.camera);
      counterRef.current.style.transform = `translate3d(${((v.x + 1) / 2) * w}px,${((1 - v.y) / 2) * h}px,0) translate(-50%,-50%) scale(${clamp(15 / c.d, 0.85, 1.35) * cs})`;
    }
  });

  const conflicts = Math.max(0, openConflicts(f));
  const done = f >= ZERO;

  return (
    <div ref={wrapRef} style={{ position: "relative", width: w, height: h, touchAction: "pan-y", userSelect: "none" }}>
      <style>{labelCss}</style>
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: w, height: h }} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {Array.from({ length: R.count }, (_, i) => (
          <div key={i} ref={(el) => { labelsRef.current[i] = el; }} className="repo3d-label" style={{ position: "absolute", left: 0, top: 0, opacity: 0, ...mono(15, C.ink) }} />
        ))}
        <div ref={counterRef} style={{ position: "absolute", left: 0, top: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, zIndex: 40, opacity: enter(f, 8, 30) }}>
          <span style={{ ...mono(13, done ? C.dim : "rgba(255,255,255,0.6)"), letterSpacing: "0.12em", whiteSpace: "nowrap" }}>{done ? "ALL CLEAR" : "OPEN CONFLICTS"}</span>
          <span style={{ ...title(76, 600), display: "inline-flex" }}><Roll v={conflicts} size={76} color={conflicts > 0.5 ? "#FF6A5E" : done ? C.ok : "#fff"} /></span>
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

export const labelCss = `
.repo3d-label { white-space: nowrap; padding: 7px 12px; border-radius: 999px; background: rgba(255,255,255,0.86); border: 1.5px solid ${C.line}; box-shadow: 0 10px 22px -12px rgba(60,35,15,0.3); backdrop-filter: blur(6px); transform-origin: 50% 100%; will-change: transform, opacity; }
.repo3d-label[data-st="conflict"], .repo3d-label[data-st="diff"] { color: ${C.err} !important; border-color: ${C.err}; background: ${alpha(C.err, 0.1)}; }
.repo3d-label[data-st="diff"] { border-style: dashed; }
.repo3d-label[data-st="resolving"] { color: ${C.accent} !important; border-color: ${C.accent}; background: ${alpha(C.accent, 0.1)}; }
.repo3d-label[data-st="merged"] { color: ${C.ok} !important; border-color: ${alpha(C.ok, 0.6)}; background: ${alpha(C.ok, 0.08)}; }
.repo3d-label[data-hover="1"] { border-color: ${C.ink}; }
`;
