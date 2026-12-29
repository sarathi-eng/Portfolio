import * as THREE from "three";
import { FACE } from "./face";
import { ALABASTER, CHARCOAL, ORANGE, digitAtlas, random, rgb } from "./lib";

const COLS = 120, STEP = 1 / 12;
/** Screen-space split shared by the ground and the digits, so both flip on the same line. */
export const split = { uBand: { value: 0 }, uY: { value: 0.5 }, uH: { value: 1 }, uDark: { value: 1 } };

/** The portrait: about 5,500 digits, one draw call. All motion happens on the GPU. */
export function makePortrait() {
  const rows = FACE.split("\n"), rnd = random(11);
  const pos: number[] = [], dat: number[] = [], rn: number[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < COLS; x++) {
      const c = row[x];
      if (!c || c === ".") continue;
      const l = Number(c) / 9;
      pos.push((x - COLS / 2) * STEP, (rows.length / 2 - y) * STEP * 1.02, (l - 0.5) * 0.7);
      dat.push(Number(c), l);
      rn.push(rnd(), rnd(), rnd());
    }
  });
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("aPos", new THREE.InstancedBufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aD", new THREE.InstancedBufferAttribute(new Float32Array(dat), 2));
  g.setAttribute("aR", new THREE.InstancedBufferAttribute(new Float32Array(rn), 3));
  const uniforms = {
    ...split, uTex: { value: digitAtlas() }, uT: { value: 0 }, uForm: { value: 0 }, uStreak: { value: 1 }, uOut: { value: 0 },
    uPtr: { value: new THREE.Vector2(99, 99) }, uPtrK: { value: 0 }, uPress: { value: 9 },
    uA: { value: rgb(ALABASTER) }, uC: { value: rgb(CHARCOAL) }, uO: { value: rgb(ORANGE) },
  };
  const m = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: /* glsl */ `
      attribute vec3 aPos, aR; attribute vec2 aD;
      uniform float uT, uForm, uStreak, uOut, uPtrK, uPress; uniform vec2 uPtr;
      varying vec2 vUv; varying float vL, vHot, vA;
      void main() {
        float side = aPos.x / 10. + .5;
        float k = clamp(uForm * 1.8 - side * .45 - aR.x * .35, 0., 1.); k = 1. - pow(1. - k, 3.);
        vec3 from = vec3(13. + aR.y * 24., (aR.x - .5) * 1.4, (aR.z - .5) * 15.);
        vec3 p = mix(from, aPos, k);
        p.y += sin(k * 3.1416) * (aR.y - .5) * 5.;
        float e = max(0., side * 1.9 - 1.05 + (aR.x - .5) * .55) * uStreak;
        float w = sin(uT * (.5 + aR.y) + aR.z * 6.28);
        p += e * vec3(.8 + 5. * aR.y + w * .25, (aR.z - .6) * 2.7 + w * .18, (aR.x - .3) * 3.);
        float o = clamp(uOut * 1.9 - (1. - side) * .7 - aR.x * .2, 0., 1.); o *= o;
        p += o * vec3(17. + 12. * aR.y, (aR.z - .5) * 7., (aR.x - .5) * 10.);
        vec2 d = p.xy - uPtr; float r2 = dot(d, d), r = sqrt(r2) + .0001;
        float q = exp(-r2 / .3) * uPtrK;
        float ring = exp(-pow(r - uPress * 7., 2.) * 2.) * exp(-uPress * 2.6);
        p.xy += d / r * (q * .5 + ring * .5); p.z += q * 1.1 + ring * 1.2;
        float dg = mod(aD.x + floor(uT * (1. + aR.x * 2.)) * step(.95, aR.y) * step(.02, e + q), 10.);
        vUv = vec2((dg + uv2(position)) / 10., position.y + .5);
        vL = aD.y; vHot = step(.984, aR.y) * step(.03, e + o); vA = 1. - o * .4;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p + position * .108 * (1. + vHot * .6), 1.);
      }`.replace("uv2(position)", "position.x + .5"),
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform float uBand, uY, uH, uDark; uniform vec3 uA, uC, uO;
      varying vec2 vUv; varying float vL, vHot, vA;
      void main() {
        float a = texture2D(uTex, vUv).r; if (a < .04) discard;
        float lit = max(1. - uDark, step(abs(gl_FragCoord.y / uH - uY), uBand));
        vec3 c = mix(uA, uC, lit); float tone = mix(.12 + .88 * vL, .4 + .6 * pow(1. - vL, .7), lit);
        gl_FragColor = vec4(mix(c, uO, vHot), a * mix(tone, 1., vHot) * vA);
      }`,
  });
  const x = new THREE.Mesh(g, m);
  x.frustumCulled = false;
  x.renderOrder = 2;
  return { mesh: x, u: uniforms };
}

/** Loose digits floating along the whole journey. They sit at every depth, so any scroll gives parallax. */
export function makeDust(points: THREE.Vector3[]) {
  const rnd = random(5), pos: number[] = [], dat: number[] = [];
  for (const p of points) {
    const a = rnd() * 6.283, r = 6 + rnd() * 13;
    pos.push(p.x + (rnd() - 0.5) * 16, p.y + Math.sin(a) * r * 0.62 + 1.5, p.z + Math.cos(a) * r - 2);
    dat.push(Math.floor(rnd() * 10), rnd());
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("aPos", new THREE.InstancedBufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aD", new THREE.InstancedBufferAttribute(new Float32Array(dat), 2));
  const uniforms = { uTex: { value: digitAtlas() }, uT: { value: 0 }, uDark: split.uDark, uFar: { value: 50 }, uK: { value: 0 }, uA: { value: rgb(ALABASTER) }, uC: { value: rgb(CHARCOAL) } };
  const m = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec3 aPos; attribute vec2 aD; uniform float uT, uFar; varying vec2 vUv; varying float vA;
      void main() {
        vec3 p = aPos; p.y += sin(uT * .3 + aD.y * 6.28) * .35;
        vec4 v = viewMatrix * vec4(p, 1.); float z = -v.z, r = (aD.y - .5) * 1.4, c = cos(r), s = sin(r);
        v.xy += mat2(c, s, -s, c) * position.xy * (.16 + .2 * aD.y);
        vA = smoothstep(2.5, 6., z) * (1. - smoothstep(uFar * .45, uFar * .9, z));
        vUv = vec2((aD.x + position.x + .5) / 10., position.y + .5); gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform float uDark, uK; uniform vec3 uA, uC; varying vec2 vUv; varying float vA;
      void main() { float a = texture2D(uTex, vUv).r * vA * uK; if (a < .01) discard; gl_FragColor = vec4(mix(uC, uA, uDark), a * .3); }`,
  });
  const x = new THREE.Mesh(g, m);
  x.frustumCulled = false;
  return { mesh: x, u: uniforms };
}
