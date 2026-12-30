import * as THREE from "three";

/**
 * The soap bubble that asks phone visitors to swipe up. A thin film with moving interference
 * colours on a sphere that wobbles like jelly: it leans after the finger, and pops once the film
 * is on its way. Drawn in its own flat pass, in CSS pixels, on top of the scene.
 */
const NOISE = /* glsl */ `
  float wob(vec3 p, float t) { return sin(p.x * 2.1 + t * 1.7) * sin(p.y * 2.6 - t * 1.3) + 0.6 * sin(p.z * 3.4 + p.x * 1.7 + t * 2.1) + 0.4 * sin(p.y * 4.3 + p.z * 2.0 - t * 2.7); }`;
const VERT = /* glsl */ `
  uniform float uT, uAmp, uS; varying vec3 vN, vP; ${NOISE}
  vec3 bend(vec3 n) { float w = 1.0 + uAmp * wob(n, uT); return n * w * vec3(1.0 - uS * 0.18 * n.y, 1.0, 1.0); }
  void main() {
    vec3 n = normalize(position), a = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0., 1., 0.)) : cross(n, vec3(1., 0., 0.))), b = cross(n, a);
    vec3 p = bend(n), q = bend(normalize(n + a * 0.03)), r = bend(normalize(n + b * 0.03));
    vN = normalize(mat3(modelMatrix) * cross(q - p, r - p)); if (dot(vN, mat3(modelMatrix) * n) < 0.0) vN = -vN;
    vP = n; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const FRAG = /* glsl */ `
  uniform float uT, uK, uPop; varying vec3 vN, vP; ${NOISE}
  float glow(vec2 p, vec2 c, vec2 r) { vec2 d = (p - c) / r; return smoothstep(1.0, 0.25, dot(d, d)); }
  void main() {
    vec3 n = normalize(vN); float z = clamp(n.z, 0.0, 1.0), rim = pow(1.0 - z, 2.4), edge = 0.0;
    if (uPop > 0.0) { float h = dot(normalize(vP), normalize(vec3(-0.25, 0.8, 0.55))) + 0.1 * wob(vP * 1.6, uT), c = 1.05 - uPop * 2.4; if (h > c) discard; edge = smoothstep(0.16, 0.0, c - h); }
    // film: thicker towards the bottom, always sliding
    float film = 1.15 + 0.55 * (0.5 - 0.5 * vP.y) + 0.16 * wob(vP * 1.15 + vec3(0.0, uT * 0.12, 0.0), uT * 0.45);
    vec3 hue = 0.5 + 0.5 * cos(6.2832 * (film * (0.55 + 0.9 * z) * vec3(1.0, 1.24, 1.52) + vec3(0.02, 0.12, 0.3)));
    hue = mix(vec3(dot(hue, vec3(0.33))), hue, 0.72); vec3 col = mix(hue, vec3(1.0, 0.46, 0.2), 0.2); // softened, and warmed towards the site's orange
    float a = 0.1 + 0.78 * rim + 0.1 * (1.0 - z);
    col = mix(col, col * 0.62, smoothstep(0.72, 1.0, rim)); // the thin dark outline a real bubble has against light
    float hi = glow(n.xy, vec2(-0.46, 0.56), vec2(0.27, 0.15)) + 0.55 * glow(n.xy, vec2(0.52, -0.6), vec2(0.2, 0.09)) + 0.8 * glow(n.xy, vec2(-0.66, 0.3), vec2(0.06, 0.07));
    col = mix(col, vec3(1.0), clamp(hi + edge * 0.6, 0.0, 1.0)); a = max(a, clamp(hi, 0.0, 1.0) * 0.92); a = max(a, edge * 0.8);
    gl_FragColor = vec4(col, a * uK * smoothstep(0.0, 0.2, z)); // feathered outline
  }`;
const DROPS = 16;
const DROP_VERT = /* glsl */ `
  attribute vec3 seed; uniform float uPop, uR, uDpr; varying float vA;
  void main() { float k = 1.0 - pow(1.0 - uPop, 2.0); vec2 d = vec2(cos(seed.x), sin(seed.x)); vA = uPop > 0.0 ? 1.0 - uPop * uPop : 0.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(d * uR * (0.95 + k * (0.35 + seed.y * 0.75)) - vec2(0.0, uPop * uPop * 26.0), 0.0, 1.0); gl_PointSize = (2.5 + seed.z * 5.0) * (1.0 - 0.5 * uPop) * uDpr; }`;
const DROP_FRAG = /* glsl */ `
  varying float vA; void main() { vec2 p = gl_PointCoord - 0.5; float d = length(p) * 2.0; if (d > 1.0) discard; vec3 c = mix(vec3(0.98, 0.55, 0.32), vec3(0.45, 0.72, 0.86), gl_PointCoord.y); gl_FragColor = vec4(c, vA * (0.35 + 0.6 * smoothstep(0.45, 0.95, d))); }`;

/** where the label should sit this frame */
export type BubbleView = { x: number; y: number; sx: number; sy: number; k: number };
export type Bubble = ReturnType<typeof createBubble>;

export function createBubble(still: boolean) {
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -400, 400);
  const u = { uT: { value: 0 }, uAmp: { value: 0.02 }, uS: { value: 0 }, uK: { value: 1 }, uPop: { value: 0 }, uR: { value: 50 }, uDpr: { value: 1 } };
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 20), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false }));
  const g = new THREE.BufferGeometry(), seed = new Float32Array(DROPS * 3); for (let i = 0; i < DROPS; i++) seed.set([(i / DROPS) * 6.283 + ((i * 37) % 10) * 0.03, ((i * 53) % 17) / 17, ((i * 29) % 13) / 13], i * 3);
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DROPS * 3), 3)); g.setAttribute("seed", new THREE.BufferAttribute(seed, 3));
  const drops = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: DROP_VERT, fragmentShader: DROP_FRAG, transparent: true, depthTest: false, depthWrite: false })); drops.frustumCulled = ball.frustumCulled = false;
  scene.add(ball, drops);

  // springs: height above home, stretch, and size. Light damping is what makes it feel like jelly.
  let h = 0, hv = 0, s = 0, sv = 0, k = 0, kv = 0, idle = 0, out = 0; const view: BubbleView = { x: 0, y: 0, sx: 1, sy: 1, k: 0 };
  const spring = (x: number, v: number, to: number, w: number, z: number, dt: number) => { const a = (to - x) * w * w - 2 * z * w * v; return [x + (v + a * dt) * dt, v + a * dt] as const; };

  return {
    scene, cam, view, visible: false,
    step(dt: number, o: { show: boolean; home: { x: number; y: number; r: number; rise: number }; W: number; H: number; dpr: number; finger: { on: boolean; up: number; v: number } }) {
      const { show, home, finger } = o;
      if (show) { if (out) { out = 0; k = kv = h = hv = s = sv = idle = 0; } } else if (k > 0.3 && !out) out = 1e-4; else if (!out) k = kv = 0;
      if (out) out = Math.min(1, out + dt / (still ? 0.12 : 0.34));
      this.visible = (show || (out > 0 && out < 1)) && home.r > 0; if (!this.visible) { view.k = 0; return; }
      u.uT.value += dt * (still ? 0 : 1); idle = finger.on ? 0 : idle + dt;
      // every few seconds it gathers itself and floats up, to show the gesture
      const c = still ? 0 : (idle + 1.4) % 3.6, dip = c > 2.0 && c < 2.28, go = c >= 2.28 && c < 2.95, live = finger.on ? 1 : 0;
      const toH = live ? Math.max(-26, Math.min(o.H * 0.3, finger.up * 0.62)) : dip ? -9 : go ? home.rise : still ? 0 : Math.sin(u.uT.value * 1.5) * 4;
      const toS = live ? Math.max(-0.28, Math.min(0.42, finger.v / 3200)) : dip ? -0.2 : go ? 0.2 : 0;
      for (let i = 0, n = 4, q = dt / n; i < n; i++) { [h, hv] = spring(h, hv, toH, live ? 16 : 8, live ? 0.6 : 0.42, q); [s, sv] = spring(s, sv, toS, 17, 0.17, q); if (!out) [k, kv] = still ? [1, 0] : spring(k, kv, 1, 11, 0.36, q); }
      s = Math.max(-0.4, Math.min(0.6, s));
      const sy = 1 + s, sx = 1 / Math.sqrt(sy), sway = still ? 0 : Math.sin(u.uT.value * 0.9) * 3, R = home.r * Math.max(0.001, k) * (1 + out * 0.14);
      u.uAmp.value = still ? 0.012 : 0.02 + Math.min(0.05, Math.abs(sv) * 0.008) + (1 - Math.min(1, k)) * 0.05; u.uS.value = s; u.uPop.value = out; u.uK.value = 1; u.uR.value = R; u.uDpr.value = o.dpr;
      view.x = home.x + sway; view.y = home.y - h; view.sx = sx; view.sy = sy; view.k = out ? Math.max(0, 1 - out * 4) : Math.min(1, Math.max(0, k * 1.6 - 0.6)) * (live ? Math.max(0, 1 - Math.max(0, h - 6) / 34) : 1); // the words let go as soon as you do it
      ball.position.set(view.x, o.H - view.y, 0); ball.scale.set(R * sx, R * sy, R); drops.position.copy(ball.position); drops.visible = out > 0 && !still;
      if (cam.right !== o.W || cam.top !== o.H) { cam.right = o.W; cam.top = o.H; cam.updateProjectionMatrix(); }
    },
  };
}
