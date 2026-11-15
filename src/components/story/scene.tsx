"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { bump, clamp01, smooth, story, walkAmount } from "@/lib/story";

/*
  The whole world is built from primitives in the Petzi palette — no model files.
  Layout: a circular park path (radius RING) with the house just outside it at
  angle 0. The walk is one full lap, so the story ends where it began: at home.
  Everything is a pure function of scroll progress `p` (plus time for idle life).
*/

const TAU = Math.PI * 2;
const RING = 9; // walker's path radius
const DOG_RING = 8.35; // Bruno walks on the inside
const HOME_X = 10.7; // Bruno's doormat
const HOUSE_X = 13.2;

const C = {
  ivory: "#fffaf3",
  sand: "#f5e6d5",
  path: "#fcf1e3",
  choc: "#5c2b0b",
  terra: "#b45c2e",
  fur: "#dd9a62",
  skin: "#e8b48b",
};
const FOLIAGE = ["#b45c2e", "#cf7d4c", "#e3a276", "#9a4a22"];

// ── scroll-keyed helpers ────────────────────────────────────────────────────
function keyNum(stops: [number, number][], p: number) {
  for (let i = 1; i < stops.length; i++) {
    if (p <= stops[i][0]) {
      const [p0, v0] = stops[i - 1];
      const [p1, v1] = stops[i];
      return v0 + (v1 - v0) * clamp01((p - p0) / (p1 - p0));
    }
  }
  return stops[stops.length - 1][1];
}

type ColorStops = [number, THREE.Color][];
const stops = (s: [number, string][]): ColorStops =>
  s.map(([p, hex]) => [p, new THREE.Color(hex)]);

function keyColor(s: ColorStops, p: number, out: THREE.Color) {
  for (let i = 1; i < s.length; i++) {
    if (p <= s[i][0]) {
      return out.lerpColors(
        s[i - 1][1],
        s[i][1],
        clamp01((p - s[i - 1][0]) / (s[i][0] - s[i - 1][0])),
      );
    }
  }
  return out.copy(s[s.length - 1][1]);
}

// Day → golden hour → dusk
const SKY_TOP = stops([
  [0, "#fdf8f2"],
  [0.5, "#fdf1e4"],
  [0.74, "#f6cfae"],
  [0.9, "#8a4a26"],
  [1, "#2c1508"],
]);
const SKY_HORIZON = stops([
  [0, "#fbeadb"],
  [0.5, "#f8d9c0"],
  [0.74, "#ee9c68"],
  [0.9, "#e0824f"],
  [1, "#a3532a"],
]);
const SUN_LIGHT = stops([
  [0, "#fff3e4"],
  [0.6, "#ffd9b0"],
  [0.85, "#ff9d5c"],
  [1, "#e07a45"],
]);
const SUN_DISC = stops([
  [0, "#fff6e6"],
  [0.6, "#ffd9a8"],
  [0.85, "#ffa25e"],
  [1, "#f0763a"],
]);

// ── shared materials the director animates ──────────────────────────────────
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {
    top: { value: new THREE.Color("#fdf8f2") },
    horizon: { value: new THREE.Color("#fbeadb") },
  },
  vertexShader: `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 top;
    uniform vec3 horizon;
    varying vec3 vDir;
    void main() {
      float h = clamp(vDir.y * 1.9 + 0.04, 0.0, 1.0);
      gl_FragColor = vec4(mix(horizon, top, pow(h, 0.65)), 1.0);
      #include <colorspace_fragment>
    }`,
});
const sunMat = new THREE.MeshBasicMaterial({ color: "#fff6e6", fog: false });
const windowMat = new THREE.MeshStandardMaterial({
  color: "#e9cdb2",
  emissive: "#ffb765",
  emissiveIntensity: 0,
});
const lampMat = new THREE.MeshStandardMaterial({
  color: "#f6e3cf",
  emissive: "#ffc27a",
  emissiveIntensity: 0,
});
const heartMat = new THREE.MeshBasicMaterial({
  color: "#d9623a",
  transparent: true,
  opacity: 0,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const fog = new THREE.Fog("#fbeadb", 26, 95);

// Scene nodes the director moves, registered by name as they mount
const nodes: Record<string, THREE.Object3D> = {};
const reg = (key: string) => (o: THREE.Object3D | null) => {
  if (o) nodes[key] = o;
};

// ── camera shots ────────────────────────────────────────────────────────────
type Shot = (a: number, pos: THREE.Vector3, look: THREE.Vector3) => void;
const fixed =
  (px: number, py: number, pz: number, lx: number, ly: number, lz: number): Shot =>
  (_a, pos, look) => {
    pos.set(px, py, pz);
    look.set(lx, ly, lz);
  };
// Camera stays inside the ring, a little ahead of the pair, looking back at them
const walkShot: Shot = (a, pos, look) => {
  const k = Math.sin(a / 2) ** 2; // 0 at home, 1 at the far side of the park
  const ca = a + 0.7;
  const cr = 4.2 - 2.4 * k;
  pos.set(Math.cos(ca) * cr, 2.0 + 2.0 * k, Math.sin(ca) * cr);
  const la = a + 0.07;
  look.set(Math.cos(la) * 8.7, 0.85, Math.sin(la) * 8.7);
};
const SHOTS: [number, Shot][] = [
  [0, fixed(-1.5, 5.2, 9.5, 9.6, 1.7, 0)], // hero: the house in its park
  [0.11, fixed(-1.5, 5.2, 9.5, 9.6, 1.7, 0)],
  [0.2, fixed(6.3, 1.5, 2.7, 10.9, 0.8, 0)], // Bruno, waiting
  [0.34, fixed(6.0, 1.7, 2.9, 10.9, 0.8, 0)],
  [0.42, fixed(5.2, 2.5, 5.6, 9.6, 1.0, -1.3)], // walker arrives
  [0.49, fixed(5.6, 2.2, 4.6, 9.7, 1.0, -0.6)],
  [0.55, fixed(5.4, 2.1, 3.6, 9.9, 0.95, 0)], // hello at the door
  [0.61, fixed(5.2, 2.2, 3.4, 9.8, 0.95, 0.2)],
  [0.67, walkShot],
  [0.86, walkShot],
  [0.93, fixed(5.6, 2.1, 3.7, 10.1, 1.0, 0)], // home again
  [1, fixed(1.2, 4.4, 8.6, 10.4, 1.9, 0)], // dusk, lights on
];

const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();
const posA = new THREE.Vector3();
const posB = new THREE.Vector3();
const lookA = new THREE.Vector3();
const lookB = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const col = new THREE.Color();
const lerp = THREE.MathUtils.lerp;

// Director state that persists across frames
const S = {
  p: -1,
  look: new THREE.Vector3(9.6, 1.7, 0),
  w: 0,
  h: 0,
  portrait: false,
};

function Director() {
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const first = S.p < 0;
    S.p = first ? story.progress : S.p + (story.progress - S.p) * (1 - Math.exp(-dt * 5));
    const p = S.p;

    // ── story beats ──
    const arrive = smooth(0.36, 0.5, p);
    const walk = walkAmount(p);
    const a = walk * TAU;
    const out = smooth(0.56, 0.63, p) * (1 - smooth(0.88, 0.94, p)); // Bruno off his mat
    const sit = clamp01(1 - smooth(0.5, 0.55, p) + smooth(0.92, 0.97, p));
    const leash = smooth(0.55, 0.58, p) * (1 - smooth(0.87, 0.9, p));
    const lonely = smooth(0.1, 0.15, p) * (1 - smooth(0.26, 0.29, p));
    const perk = smooth(0.27, 0.3, p);
    const hop = bump(0.5, 0.57, p);
    const wave = clamp01(bump(0.5, 0.56, p) + smooth(0.93, 0.97, p));
    const glow = smooth(0.76, 0.95, p);
    const love = smooth(0.93, 0.97, p);
    const strolling = smooth(0.62, 0.65, p) * (1 - smooth(0.86, 0.88, p));

    // ── walker ──
    const wa = -1.0 * (1 - arrive) + a;
    const walker = nodes.walker;
    walker.position.set(Math.cos(wa) * RING, 0, Math.sin(wa) * RING);
    const faceHome =
      smooth(0.49, 0.53, p) * (1 - smooth(0.6, 0.64, p)) + smooth(0.89, 0.93, p);
    walker.rotation.y = -wa + (faceHome * Math.PI) / 2;
    const wAmp = clamp01(bump(0.36, 0.5, p) + strolling);
    const wSwing = Math.sin(wa * RING * 3.1);
    walker.position.y = Math.abs(Math.cos(wa * RING * 3.1)) * 0.035 * wAmp;
    nodes.wLegL.rotation.x = wSwing * 0.6 * wAmp;
    nodes.wLegR.rotation.x = -wSwing * 0.6 * wAmp;
    nodes.wArmL.rotation.x = -wSwing * 0.5 * wAmp * (1 - wave);
    nodes.wArmL.rotation.z = wave * 2.55 + Math.sin(t * 9) * 0.3 * wave;
    nodes.wArmR.rotation.x = lerp(wSwing * 0.5 * wAmp, -0.7, leash);
    nodes.wHead.rotation.y = faceHome * 0.1 + strolling * -0.35;
    nodes.wHead.rotation.x = (leash + love) * 0.12;

    // ── Bruno ──
    const da = a + 0.13;
    const dog = nodes.dog;
    const dPhase = a * DOG_RING * 5.4 + p * 240;
    const dAmp = clamp01(strolling + bump(0.56, 0.64, p) + bump(0.88, 0.94, p));
    dog.position.set(
      lerp(HOME_X, Math.cos(da) * DOG_RING, out),
      Math.abs(Math.sin(t * 9)) * 0.16 * hop,
      lerp(0, Math.sin(da) * DOG_RING, out),
    );
    // facing the park from the mat; second value keeps the turn short after the lap
    const homeRot = -Math.PI / 2 - (p > 0.75 ? TAU : 0);
    dog.rotation.y = lerp(homeRot, -da, out);

    const swing = Math.sin(dPhase) * 0.75 * dAmp;
    const body = nodes.dBody;
    body.rotation.x = -0.55 * sit;
    body.position.y = 0.42 - 0.2 * sit + Math.abs(Math.cos(dPhase)) * 0.03 * dAmp;
    nodes.dLegFL.rotation.x = 0.55 * sit + swing;
    nodes.dLegFR.rotation.x = 0.55 * sit - swing;
    nodes.dLegFL.scale.y = nodes.dLegFR.scale.y = 1 + 0.25 * sit;
    nodes.dLegRL.rotation.x = -0.65 * sit - swing;
    nodes.dLegRR.rotation.x = -0.65 * sit + swing;

    const joy = clamp01(0.25 + perk * 0.45 + hop + strolling * 0.35 + love) * (1 - lonely);
    nodes.dTail.rotation.z = Math.sin(t * (5 + 11 * joy)) * (0.15 + 0.5 * joy);
    nodes.dTail.rotation.x = -0.75 - 1.2 * lonely;
    nodes.dHead.rotation.x = 0.45 * sit + 0.32 * lonely - 0.28 * love - 0.1 * perk * sit;
    nodes.dHead.rotation.y =
      Math.sin(t * 0.7) * 0.4 * sit * (1 - lonely * 0.7) * (1 - love) +
      Math.sin(t * 1.3) * 0.15 * strolling -
      love * 0.5;
    nodes.dHead.rotation.z = Math.sin(t * 2.2) * 0.12 * perk * sit * (1 - love);
    const ear = 0.2 + perk * 0.75 * (1 - lonely) + Math.abs(Math.sin(dPhase)) * 0.2 * dAmp;
    nodes.dEarL.rotation.z = ear;
    nodes.dEarR.rotation.z = -ear;

    // ── leash: hand → collar ──
    const leashMesh = nodes.leash;
    leashMesh.visible = leash > 0.01;
    if (leashMesh.visible) {
      nodes.wHand.getWorldPosition(v1);
      nodes.dCollar.getWorldPosition(v2);
      const len = v1.distanceTo(v2);
      leashMesh.position.copy(v1).add(v2).multiplyScalar(0.5);
      leashMesh.quaternion.setFromUnitVectors(UP, v2.sub(v1).normalize());
      leashMesh.scale.set(leash, len, leash);
    }

    // ── hearts over a happy dog ──
    heartMat.opacity = love * 0.95;
    for (let i = 0; i < 4; i++) {
      const hrt = nodes[`heart${i}`];
      const f = (t * 0.45 + i * 0.27) % 1;
      hrt.position.set(
        HOME_X - 0.2 + Math.sin(i * 2.4 + t * 0.8) * 0.4,
        1.05 + f * 1.5,
        Math.cos(i * 1.9) * 0.45,
      );
      hrt.quaternion.copy(state.camera.quaternion);
      hrt.scale.setScalar(love * (0.1 + 0.07 * (i % 2)) * Math.sin(Math.PI * f));
    }

    // ── sky, sun and light ──
    keyColor(SKY_TOP, p, skyMat.uniforms.top.value);
    keyColor(SKY_HORIZON, p, skyMat.uniforms.horizon.value);
    fog.color.copy(skyMat.uniforms.horizon.value);
    const el = keyNum([[0, 0.95], [0.6, 0.62], [0.88, 0.13], [1, -0.03]], p);
    v1.set(0.72 * Math.cos(el), Math.sin(el), -0.69 * Math.cos(el));
    nodes.sunDisc.position.copy(v1).multiplyScalar(150);
    keyColor(SUN_DISC, p, sunMat.color);
    const sun = nodes.sun as THREE.DirectionalLight;
    v1.y = Math.max(v1.y, 0.16);
    sun.position.copy(v1).multiplyScalar(40);
    keyColor(SUN_LIGHT, p, sun.color);
    sun.intensity = keyNum([[0, 1.4], [0.7, 1.6], [0.9, 1.2], [1, 0.4]], p);
    const hemi = nodes.hemi as THREE.HemisphereLight;
    hemi.intensity = keyNum([[0, 2.6], [0.7, 2.3], [0.9, 1.5], [1, 0.95]], p);
    hemi.color.copy(keyColor(SKY_TOP, Math.min(p, 0.8), col));
    windowMat.emissiveIntensity = glow * 2.4;
    lampMat.emissiveIntensity = glow * 3;
    (nodes.doorLight as THREE.PointLight).intensity = glow * 16;
    for (let i = 0; i < 5; i++) {
      const cl = nodes[`cloud${i}`];
      cl.position.x = cl.userData.x + Math.sin(t * 0.05 + i) * 3;
    }

    // ── camera ──
    const cam = state.camera as THREE.PerspectiveCamera;
    const { width, height } = state.size;
    if (S.w !== width || S.h !== height) {
      S.w = width;
      S.h = height;
      S.portrait = width < height * 0.9;
      // keep the action clear of the copy: right of it on desktop, below it on phones
      if (S.portrait) cam.setViewOffset(width, height, 0, -height * 0.19, width, height);
      else cam.setViewOffset(width, height, -width * 0.17, 0, width, height);
      cam.fov = S.portrait ? 50 : 36;
      cam.updateProjectionMatrix();
    }
    let i = 1;
    while (i < SHOTS.length - 1 && p > SHOTS[i][0]) i++;
    const [p0, shotA] = SHOTS[i - 1];
    const [p1, shotB] = SHOTS[i];
    shotA(a, posA, lookA);
    shotB(a, posB, lookB);
    const k = smooth(p0, p1, p);
    posA.lerp(posB, k);
    lookA.lerp(lookB, k);
    if (S.portrait) posA.sub(lookA).multiplyScalar(1.3).add(lookA);
    const ease = first ? 1 : 1 - Math.exp(-dt * 6);
    cam.position.lerp(posA, ease);
    S.look.lerp(lookA, ease);
    cam.lookAt(S.look);
  });
  return null;
}

// ── characters ──────────────────────────────────────────────────────────────
function Bruno() {
  const leg = (key: string, x: number, z: number) => (
    <group ref={reg(key)} position={[x, -0.08, z]}>
      <mesh position={[0, -0.16, 0]} castShadow>
        <capsuleGeometry args={[0.055, 0.22, 4, 10]} />
        <meshStandardMaterial color={C.fur} />
      </mesh>
      <mesh position={[0, -0.3, 0.02]}>
        <sphereGeometry args={[0.062, 10, 8]} />
        <meshStandardMaterial color={C.ivory} />
      </mesh>
    </group>
  );
  return (
    <group ref={reg("dog")} position={[HOME_X, 0, 0]}>
      {/* origin at the hips so sitting pivots there */}
      <group ref={reg("dBody")} position={[0, 0.42, -0.3]}>
        <mesh position={[0, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.46, 6, 16]} />
          <meshStandardMaterial color={C.fur} />
        </mesh>
        {/* ivory chest */}
        <mesh position={[0, -0.04, 0.52]} scale={[0.85, 0.9, 0.7]}>
          <sphereGeometry args={[0.19, 14, 12]} />
          <meshStandardMaterial color={C.ivory} />
        </mesh>
        <group ref={reg("dCollar")} position={[0, 0.14, 0.56]} />
        <mesh position={[0, 0.13, 0.56]} rotation={[1.0, 0, 0]}>
          <torusGeometry args={[0.135, 0.028, 8, 20]} />
          <meshStandardMaterial color={C.terra} />
        </mesh>
        <group ref={reg("dHead")} position={[0, 0.24, 0.66]}>
          <mesh castShadow scale={[1, 0.95, 1.05]}>
            <sphereGeometry args={[0.2, 18, 14]} />
            <meshStandardMaterial color={C.fur} />
          </mesh>
          <mesh position={[0, -0.05, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.085, 0.1, 4, 12]} />
            <meshStandardMaterial color={C.ivory} />
          </mesh>
          <mesh position={[0, -0.02, 0.325]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#3a1a06" roughness={0.3} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.085, 0.05, 0.165]}>
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshStandardMaterial color="#2a1205" roughness={0.2} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group
              key={s}
              ref={reg(s > 0 ? "dEarL" : "dEarR")}
              position={[s * 0.15, 0.13, -0.02]}
            >
              <mesh position={[s * 0.02, -0.11, 0]} scale={[0.45, 1, 0.8]} castShadow>
                <sphereGeometry args={[0.12, 12, 10]} />
                <meshStandardMaterial color={C.choc} />
              </mesh>
            </group>
          ))}
        </group>
        <group ref={reg("dTail")} position={[0, 0.12, 0]} rotation={[-0.75, 0, 0]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <capsuleGeometry args={[0.04, 0.26, 4, 8]} />
            <meshStandardMaterial color={C.fur} />
          </mesh>
          <mesh position={[0, 0.31, 0]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshStandardMaterial color={C.ivory} />
          </mesh>
        </group>
        {leg("dLegFL", 0.115, 0.5)}
        {leg("dLegFR", -0.115, 0.5)}
        {leg("dLegRL", 0.115, 0.04)}
        {leg("dLegRR", -0.115, 0.04)}
      </group>
    </group>
  );
}

function Walker() {
  const leg = (key: string, x: number) => (
    <group ref={reg(key)} position={[x, 0.86, 0]}>
      <mesh position={[0, -0.4, 0]} castShadow>
        <capsuleGeometry args={[0.078, 0.62, 4, 10]} />
        <meshStandardMaterial color={C.choc} />
      </mesh>
      <mesh position={[0, -0.8, 0.05]} scale={[1, 0.6, 1.5]}>
        <sphereGeometry args={[0.095, 10, 8]} />
        <meshStandardMaterial color={C.ivory} />
      </mesh>
    </group>
  );
  const arm = (key: string, x: number, hand?: boolean) => (
    <group ref={reg(key)} position={[x, 1.4, 0]}>
      <mesh position={[0, -0.26, 0]} castShadow>
        <capsuleGeometry args={[0.058, 0.42, 4, 10]} />
        <meshStandardMaterial color={C.terra} />
      </mesh>
      <mesh ref={hand ? reg("wHand") : undefined} position={[0, -0.55, 0]}>
        <sphereGeometry args={[0.062, 10, 8]} />
        <meshStandardMaterial color={C.skin} />
      </mesh>
    </group>
  );
  return (
    <group ref={reg("walker")}>
      {leg("wLegL", 0.1)}
      {leg("wLegR", -0.1)}
      <mesh position={[0, 1.16, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.42, 6, 16]} />
        <meshStandardMaterial color={C.terra} />
      </mesh>
      {/* small ivory backpack */}
      <mesh position={[0, 1.2, -0.21]} castShadow>
        <boxGeometry args={[0.28, 0.36, 0.14]} />
        <meshStandardMaterial color={C.ivory} />
      </mesh>
      {arm("wArmL", 0.27)}
      {arm("wArmR", -0.27, true)}
      <group ref={reg("wHead")} position={[0, 1.66, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.17, 18, 14]} />
          <meshStandardMaterial color={C.skin} />
        </mesh>
        <mesh position={[0, 0.02, -0.02]} rotation={[-0.25, 0, 0]}>
          <sphereGeometry args={[0.18, 18, 12, 0, TAU, 0, Math.PI * 0.52]} />
          <meshStandardMaterial color="#3a1a06" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.06, 0.0, 0.158]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#2a1205" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ── world ───────────────────────────────────────────────────────────────────
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function House() {
  return (
    <group position={[HOUSE_X, 0, 0]}>
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 2.3, 3.4]} />
        <meshStandardMaterial color={C.ivory} />
      </mesh>
      <mesh position={[0, 3.02, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.85, 1.5, 4]} />
        <meshStandardMaterial color={C.terra} flatShading />
      </mesh>
      <mesh position={[0.75, 3.15, 0.7]} castShadow>
        <boxGeometry args={[0.42, 1.0, 0.42]} />
        <meshStandardMaterial color="#e9cdb2" />
      </mesh>
      {/* door, facing the park (−x) */}
      <mesh position={[-1.62, 0.68, 0]}>
        <boxGeometry args={[0.08, 1.36, 0.8]} />
        <meshStandardMaterial color={C.choc} />
      </mesh>
      <mesh position={[-1.68, 0.68, 0.26]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#e3a276" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[-1.63, 1.52, 0]}>
        <boxGeometry args={[0.1, 0.12, 1.1]} />
        <meshStandardMaterial color={C.terra} />
      </mesh>
      <mesh position={[-1.95, 0.06, 0]} receiveShadow>
        <boxGeometry args={[0.7, 0.12, 1.3]} />
        <meshStandardMaterial color="#ead5bf" />
      </mesh>
      {/* doormat — Bruno's spot */}
      <mesh position={[-2.55, 0.015, 0]} receiveShadow>
        <boxGeometry args={[0.6, 0.03, 0.9]} />
        <meshStandardMaterial color="#cf7d4c" />
      </mesh>
      {[-1.08, 1.08].map((z) => (
        <group key={z} position={[-1.61, 1.3, z]}>
          <mesh>
            <boxGeometry args={[0.05, 0.86, 0.86]} />
            <meshStandardMaterial color={C.terra} />
          </mesh>
          <mesh position={[-0.02, 0, 0]} material={windowMat}>
            <boxGeometry args={[0.05, 0.7, 0.7]} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 1.3, s * 1.71]}>
          <mesh>
            <boxGeometry args={[0.96, 0.86, 0.05]} />
            <meshStandardMaterial color={C.terra} />
          </mesh>
          <mesh position={[0, 0, s * 0.02]} material={windowMat}>
            <boxGeometry args={[0.8, 0.7, 0.05]} />
          </mesh>
        </group>
      ))}
      <pointLight
        ref={reg("doorLight")}
        position={[-2.3, 1.7, 0]}
        color="#ffb765"
        intensity={0}
        distance={11}
      />
      {[-2.2, 2.2].map((z) => (
        <mesh key={z} position={[-1.9, 0.32, z]} scale={[1, 0.8, 1]} castShadow>
          <icosahedronGeometry args={[0.5, 1]} />
          <meshStandardMaterial color="#cf7d4c" flatShading />
        </mesh>
      ))}
    </group>
  );
}

function Park() {
  const { trees, bushes, flowers, hills, clouds } = useMemo(() => {
    const r = rng(11);
    const trees: { x: number; z: number; s: number; pine: boolean; c: string }[] = [];
    let guard = 0;
    while (trees.length < 52 && guard++ < 2000) {
      const ang = r() * TAU;
      const rad = 11.4 + Math.pow(r(), 1.5) * 16;
      const x = Math.cos(ang) * rad;
      const z = Math.sin(ang) * rad;
      if (Math.hypot(x - HOUSE_X, z) < 4.6) continue; // the house
      if (x > 9 && Math.abs(z) < 2.6 && x < 12) continue; // the front walk
      if (trees.some((o) => Math.hypot(o.x - x, o.z - z) < 1.9)) continue;
      trees.push({
        x,
        z,
        s: 0.85 + r() * 0.95,
        pine: r() < 0.35,
        c: FOLIAGE[Math.floor(r() * FOLIAGE.length)],
      });
    }
    const bushes = Array.from({ length: 16 }, () => {
      const ang = r() * TAU;
      const rad = 5.6 + r() * 1.7;
      return {
        x: Math.cos(ang) * rad,
        z: Math.sin(ang) * rad,
        s: 0.3 + r() * 0.3,
        c: FOLIAGE[Math.floor(r() * 3)],
      };
    });
    const flowers = Array.from({ length: 170 }, () => {
      const ang = r() * TAU;
      const inner = r() < 0.5;
      const rad = inner ? 4.6 + r() * 3.2 : 10.2 + r() * 5;
      return { x: Math.cos(ang) * rad, z: Math.sin(ang) * rad, s: 0.028 + r() * 0.03 };
    });
    const hills = Array.from({ length: 9 }, (_, i) => {
      const ang = (i / 9) * TAU + r() * 0.4;
      const rad = 46 + r() * 16;
      return { x: Math.cos(ang) * rad, z: Math.sin(ang) * rad, s: 11 + r() * 9 };
    });
    const clouds = Array.from({ length: 5 }, (_, i) => {
      const ang = (i / 5) * TAU + r();
      const rad = 34 + r() * 18;
      return { x: Math.cos(ang) * rad, y: 15 + r() * 8, z: Math.sin(ang) * rad, s: 1.6 + r() * 1.4 };
    });
    return { trees, bushes, flowers, hills, clouds };
  }, []);

  const flowerRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = flowerRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    flowers.forEach((f, i) => {
      m.makeScale(f.s, f.s, f.s).setPosition(f.x, f.s * 0.8, f.z);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.set(i % 3 === 0 ? "#fffaf3" : i % 3 === 1 ? "#e3a276" : "#cf7d4c"));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [flowers]);

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[130, 64]} />
        <meshStandardMaterial color={C.sand} />
      </mesh>
      {/* the loop, and the front walk joining it to the door */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <ringGeometry args={[7.75, 9.75, 128]} />
        <meshStandardMaterial color={C.path} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10.5, 0.011, 0]} receiveShadow>
        <planeGeometry args={[2.2, 1.5]} />
        <meshStandardMaterial color={C.path} />
      </mesh>

      {trees.map((tr, i) => (
        <group key={i} position={[tr.x, 0, tr.z]} scale={tr.s} rotation={[0, i * 1.7, 0]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.16, 1.3, 7]} />
            <meshStandardMaterial color={C.choc} />
          </mesh>
          {tr.pine ? (
            <>
              <mesh position={[0, 1.9, 0]} castShadow>
                <coneGeometry args={[0.85, 1.9, 7]} />
                <meshStandardMaterial color={tr.c} flatShading />
              </mesh>
              <mesh position={[0, 2.85, 0]} castShadow>
                <coneGeometry args={[0.6, 1.4, 7]} />
                <meshStandardMaterial color={tr.c} flatShading />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[0, 2.0, 0]} castShadow>
                <icosahedronGeometry args={[1, 1]} />
                <meshStandardMaterial color={tr.c} flatShading />
              </mesh>
              <mesh position={[0.55, 1.5, 0.25]} castShadow>
                <icosahedronGeometry args={[0.62, 1]} />
                <meshStandardMaterial color={tr.c} flatShading />
              </mesh>
            </>
          )}
        </group>
      ))}

      {bushes.map((b, i) => (
        <mesh key={i} position={[b.x, b.s * 0.7, b.z]} scale={[b.s * 1.3, b.s, b.s * 1.3]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={b.c} flatShading />
        </mesh>
      ))}

      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowers.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>

      {/* lamps along the outside of the path — they come on at dusk */}
      {Array.from({ length: 8 }, (_, i) => {
        const ang = (i / 8) * TAU + Math.PI / 8;
        return (
          <group key={i} position={[Math.cos(ang) * 10.3, 0, Math.sin(ang) * 10.3]}>
            <mesh position={[0, 1.1, 0]} castShadow>
              <cylinderGeometry args={[0.035, 0.05, 2.2, 6]} />
              <meshStandardMaterial color={C.choc} />
            </mesh>
            <mesh position={[0, 2.28, 0]} material={lampMat}>
              <sphereGeometry args={[0.15, 12, 10]} />
            </mesh>
          </group>
        );
      })}

      {/* benches facing the path */}
      {[1.35, 3.0, 4.75].map((ang) => (
        <group
          key={ang}
          position={[Math.cos(ang) * 10.55, 0, Math.sin(ang) * 10.55]}
          rotation={[0, -ang - Math.PI / 2, 0]}
        >
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[1.5, 0.07, 0.45]} />
            <meshStandardMaterial color="#cf7d4c" />
          </mesh>
          <mesh position={[0, 0.74, -0.2]} castShadow>
            <boxGeometry args={[1.5, 0.34, 0.06]} />
            <meshStandardMaterial color="#cf7d4c" />
          </mesh>
          {[-0.6, 0.6].map((x) => (
            <mesh key={x} position={[x, 0.2, 0]}>
              <boxGeometry args={[0.07, 0.4, 0.4]} />
              <meshStandardMaterial color={C.choc} />
            </mesh>
          ))}
        </group>
      ))}

      {hills.map((h, i) => (
        <mesh key={i} position={[h.x, -1, h.z]} scale={[h.s, h.s * 0.4, h.s]}>
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color="#e6c9ae" />
        </mesh>
      ))}

      {clouds.map((c, i) => (
        <group
          key={i}
          ref={reg(`cloud${i}`)}
          position={[c.x, c.y, c.z]}
          scale={c.s}
          userData={{ x: c.x }}
        >
          {[[0, 0, 0, 1.5], [1.6, -0.2, 0.2, 1.1], [-1.6, -0.25, -0.1, 1.0], [0.6, 0.5, -0.3, 1.0]].map(
            ([x, y, z, s], j) => (
              <mesh key={j} position={[x, y, z]} scale={[s, s * 0.7, s]}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshStandardMaterial color="#ffffff" emissive="#fff1e2" emissiveIntensity={0.35} fog={false} />
              </mesh>
            ),
          )}
        </group>
      ))}
    </>
  );
}

// Autumn leaves drifting through the park
function Leaves({ count = 70 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: count }, () => ({
      ang: r() * TAU,
      rad: 3 + r() * 11,
      y: r() * 7,
      speed: 0.25 + r() * 0.35,
      spin: 0.6 + r() * 1.6,
      s: 0.07 + r() * 0.06,
    }));
  }, [count]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const c = new THREE.Color();
    seeds.forEach((_, i) => mesh.setColorAt(i, c.set(FOLIAGE[i % FOLIAGE.length])));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [seeds]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    seeds.forEach((l, i) => {
      const y = 7 - ((l.y + t * l.speed) % 7);
      const sway = Math.sin(t * 0.8 + i) * 0.5;
      dummy.position.set(
        Math.cos(l.ang) * l.rad + sway,
        y,
        Math.sin(l.ang) * l.rad + Math.cos(t * 0.6 + i) * 0.4,
      );
      dummy.rotation.set(t * l.spin, i, t * l.spin * 0.7);
      dummy.scale.setScalar(l.s * Math.min(1, y * 2));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <circleGeometry args={[1, 5]} />
      <meshStandardMaterial side={THREE.DoubleSide} flatShading />
    </instancedMesh>
  );
}

const heartGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9);
  s.bezierCurveTo(-1.6, 0.1, -1.1, 1.3, 0, 0.45);
  s.bezierCurveTo(1.1, 1.3, 1.6, 0.1, 0, -0.9);
  return new THREE.ShapeGeometry(s, 10);
})();

export default function Scene({ active }: { active: boolean }) {
  return (
    <Canvas
      flat
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 36, near: 0.1, far: 400, position: [-1.5, 5.2, 9.5] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      scene={{ fog }}
    >
      <mesh material={skyMat} renderOrder={-2}>
        <sphereGeometry args={[220, 32, 20]} />
      </mesh>
      <mesh ref={reg("sunDisc")} material={sunMat}>
        <sphereGeometry args={[9, 24, 16]} />
      </mesh>

      <hemisphereLight ref={reg("hemi")} args={["#fdf8f2", "#f0d6bc", 2.6]} />
      <directionalLight
        ref={reg("sun")}
        castShadow
        intensity={1.4}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-19, 19, 19, -19, 1, 90]} />
      </directionalLight>

      <Park />
      <House />
      <Leaves />
      <Bruno />
      <Walker />
      <mesh ref={reg("leash")} visible={false}>
        <cylinderGeometry args={[0.012, 0.012, 1, 6]} />
        <meshStandardMaterial color={C.choc} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={reg(`heart${i}`)} geometry={heartGeo} material={heartMat} />
      ))}

      <Director />
    </Canvas>
  );
}
