// Soft toys for the claw machine, built from rounded shapes with a fabric texture.
// Each one matches the physics body in sim.js (same body and head sizes), so what you see is what collides.

import * as THREE from '../../vendor/claw-libs.js';
import { shapeOf } from './sim.js';

const PALETTES = {
  panda: [
    { main: '#f6f4f0', accent: '#2a2a31', nose: '#1b1b20', cheek: '#f3b8bd' },
    { main: '#f2e3cf', accent: '#7a4e34', nose: '#3b2418', cheek: '#f3b8a8' },
    { main: '#f7d6e3', accent: '#b4527a', nose: '#5a2140', cheek: '#ff9db8' },
  ],
  fox: [
    { main: '#f08a2e', accent: '#fff4e4', nose: '#1d1612', tip: '#3b2a22', cheek: '#ffb27a' },
    { main: '#8fa7c2', accent: '#f4f7fb', nose: '#1b2230', tip: '#3d4b63', cheek: '#c6d4e6' },
    { main: '#f5f1ea', accent: '#ffffff', nose: '#2b2024', tip: '#c9bcae', cheek: '#f6c8c8' },
  ],
  tiger: [
    { main: '#f2a53c', accent: '#2c2118', belly: '#fff0d6', nose: '#d96c7a', cheek: '#ffc58a' },
    { main: '#f1eee8', accent: '#41454f', belly: '#ffffff', nose: '#e08a96', cheek: '#f5c8cc' },
    { main: '#a98be0', accent: '#392c63', belly: '#efe6ff', nose: '#f0a2c0', cheek: '#d6c4f6' },
  ],
  rabbit: [
    { main: '#f8f6f4', accent: '#f4b6c6', nose: '#e58aa0', cheek: '#f8c3cf' },
    { main: '#b9b6bd', accent: '#f0b9c8', nose: '#d77a92', cheek: '#e8c9d2' },
    { main: '#f7c8d8', accent: '#fff3f7', nose: '#d96a8c', cheek: '#ff9cb8' },
  ],
  octopus: [
    { main: '#9b6be0', accent: '#d9c4ff', nose: '#4a2c88', cheek: '#ff9dd0' },
    { main: '#2fb9b0', accent: '#b5f1ea', nose: '#17635e', cheek: '#ffa9b5' },
    { main: '#ef5d6f', accent: '#ffc3ca', nose: '#9a2635', cheek: '#ffd1a8' },
  ],
  unicorn: [
    { main: '#faf8ff', accent: '#ff9ed0', mane2: '#8ec7ff', nose: '#e7a4c4', cheek: '#ffc1dc', horn: '#f6cf55' },
    { main: '#d9ccf7', accent: '#7f6ad8', mane2: '#ff9ed0', nose: '#b58bd6', cheek: '#ffc1dc', horn: '#f6cf55' },
    { main: '#c9f1de', accent: '#4cc59a', mane2: '#ffe08a', nose: '#8fd3b6', cheek: '#ffc9c0', horn: '#f6cf55' },
  ],
};
const GOLD = { main: '#f5c343', accent: '#fff2b0', mane2: '#fff2b0', nose: '#a1701a', cheek: '#ffd978', tip: '#a1701a', belly: '#ffe8a0', horn: '#fff7cf' };

let furMap = null;
function fur() {
  if (furMap) return furMap;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2600; i++) {
    const v = 90 + Math.random() * 90;
    g.fillStyle = `rgb(${v},${v},${v})`;
    const x = Math.random() * 128, y = Math.random() * 128;
    g.fillRect(x, y, 1.2, 1.2 + Math.random() * 1.4);
  }
  furMap = new THREE.CanvasTexture(c);
  furMap.wrapS = furMap.wrapT = THREE.RepeatWrapping;
  furMap.repeat.set(2.2, 2.2);
  return furMap;
}

const cache = new Map();
function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!cache.has(key)) {
    cache.set(key, new THREE.MeshPhysicalMaterial({
      color, roughness: 0.92, metalness: 0, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45),
      bumpMap: o.smooth ? null : fur(), bumpScale: 0.9, envMapIntensity: 0.55, ...o.extra,
    }));
  }
  return cache.get(key);
}
const glossy = (color) => mat(color, { smooth: true, extra: { roughness: 0.18, sheen: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 } });

const sphereG = new THREE.SphereGeometry(1, 28, 20);
const coneG = new THREE.ConeGeometry(1, 1, 18);

function ball(parent, material, r, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(sphereG, material);
  m.scale.set(r * sx, r * sy, r * sz);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function face(g, p, rh, hy, eyeGap = 0.38, eyeY = 0.1, noseColor = p.nose) {
  const eye = glossy('#15151a');
  const shine = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) {
    ball(g, eye, rh * 0.13, s * rh * eyeGap, hy + rh * eyeY, rh * 0.9, 1, 1.15, 0.7);
    ball(g, shine, rh * 0.045, s * rh * eyeGap + rh * 0.04, hy + rh * eyeY + rh * 0.06, rh * 1.0);
    const ch = ball(g, mat(p.cheek, { smooth: true }), rh * 0.16, s * rh * 0.58, hy - rh * 0.22, rh * 0.74, 1, 0.65, 0.4);
    ch.castShadow = false;
  }
  ball(g, glossy(noseColor), rh * 0.1, 0, hy - rh * 0.1, rh * 1.0, 1.2, 0.85, 0.8);
}

export function makePlush(species, variant = 0, scale = 1, golden = false) {
  const sh = shapeOf(species);
  const p = golden ? GOLD : PALETTES[species][variant % 3];
  const g = new THREE.Group();
  const body = mat(p.main), acc = mat(p.accent), main = body;
  const rb = sh.rb * scale, rh = sh.rh * scale, hy = sh.hy * scale;
  const inner = new THREE.Group();
  inner.scale.setScalar(1);
  g.add(inner);
  const B = (r, x, y, z, a, b, c, m = main) => ball(inner, m, r, x, y, z, a, b, c);

  if (species === 'octopus') {
    B(rb, 0, 0.12 * scale, 0, 1, 1.08, 1);
    // tentacles drawn as chains of shrinking balls curling outward
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      for (let k = 0; k < 5; k++) {
        const r = rb * (0.3 - k * 0.04);
        const rad = rb * (0.65 + k * 0.28);
        B(r, Math.cos(a) * rad, -rb * 0.62 + Math.sin(k * 0.6) * 0.06, Math.sin(a) * rad, 1, 0.9, 1);
      }
    }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28; B(rb * 0.12, Math.cos(a) * rb * 0.55, rb * 0.55, Math.sin(a) * rb * 0.55, 1, 1, 1, acc); }
    face(inner, p, rb * 1.0, 0.1 * scale, 0.36, 0.12);
  } else {
    // body, belly, little feet
    B(rb, 0, 0, 0, 1, 1.02, 0.95);
    const belly = species === 'tiger' ? mat(p.belly) : species === 'panda' ? mat(species === 'panda' && variant === 0 ? '#ffffff' : p.main) : acc;
    if (species !== 'unicorn' || true) B(rb * 0.62, 0, -rb * 0.05, rb * 0.62, 1, 1.05, 0.55, belly);
    for (const s of [-1, 1]) {
      B(rb * 0.3, s * rb * 0.5, -rb * 0.78, rb * 0.42, 1, 0.8, 1.35, species === 'panda' ? acc : main);
      B(rb * 0.22, s * rb * 0.92, rb * 0.05, rb * 0.15, 0.9, 1.5, 0.9, species === 'panda' ? acc : main); // arms
    }
    // head
    B(rh, 0, hy, 0.03, 1.08, 1, 1);
    face(inner, p, rh, hy, species === 'rabbit' ? 0.36 : 0.4, 0.08);
    const muzzle = species === 'fox' ? acc : species === 'tiger' ? mat(p.belly) : species === 'panda' ? mat('#ffffff') : null;
    if (muzzle) B(rh * 0.42, 0, hy - rh * 0.22, rh * 0.72, 1.15, 0.8, 0.8, muzzle);

    if (species === 'panda') {
      for (const s of [-1, 1]) {
        B(rh * 0.3, s * rh * 0.78, hy + rh * 0.78, 0, 1, 1, 0.7, acc);
        B(rh * 0.24, s * rh * 0.4, hy + rh * 0.02, rh * 0.86, 1.1, 1.35, 0.5, acc);
      }
    } else if (species === 'fox') {
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(coneG, main);
        ear.scale.set(rh * 0.36, rh * 0.75, rh * 0.2);
        ear.position.set(s * rh * 0.62, hy + rh * 0.96, 0);
        ear.rotation.z = -s * 0.22;
        ear.castShadow = true; inner.add(ear);
        const tip = new THREE.Mesh(coneG, mat(p.tip));
        tip.scale.set(rh * 0.2, rh * 0.38, rh * 0.12);
        tip.position.set(s * rh * 0.68, hy + rh * 1.18, 0.01);
        tip.rotation.z = -s * 0.22; inner.add(tip);
      }
      // tail
      B(rb * 0.45, 0, -rb * 0.2, -rb * 1.05, 0.8, 0.8, 1.7);
      B(rb * 0.2, 0, -rb * 0.2, -rb * 1.68, 1, 1, 1, acc);
    } else if (species === 'tiger') {
      for (const s of [-1, 1]) {
        B(rh * 0.3, s * rh * 0.72, hy + rh * 0.78, 0, 1, 1, 0.7);
        B(rh * 0.17, s * rh * 0.72, hy + rh * 0.78, rh * 0.12, 1, 1, 0.6, mat(p.belly));
      }
      const stripe = mat(p.accent);
      for (let i = -2; i <= 2; i++) {
        const st = ball(inner, stripe, rb * 0.08, i * rb * 0.34, rb * 0.55, -rb * 0.58 + Math.abs(i) * rb * 0.14, 1, 2.4, 0.5);
        st.rotation.z = i * 0.18;
      }
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) ball(inner, stripe, rh * 0.06, s * rh * 0.93, hy + rh * (0.1 + k * 0.22), rh * 0.3, 0.6, 1.5, 1.3);
      B(rb * 0.16, 0, -rb * 0.3, -rb * 1.0, 1, 1, 2.6);
    } else if (species === 'rabbit') {
      for (const s of [-1, 1]) {
        const e = B(rh * 0.27, s * rh * 0.42, hy + rh * 1.35, -0.02, 1, 2.6, 0.6);
        e.rotation.z = -s * 0.1;
        const ei = ball(inner, acc, rh * 0.15, s * rh * 0.42, hy + rh * 1.35, rh * 0.1, 0.9, 2.2, 0.5);
        ei.rotation.z = -s * 0.1;
      }
      B(rb * 0.3, 0, -rb * 0.1, -rb * 0.95, 1, 1, 1, mat('#ffffff'));
    } else if (species === 'unicorn') {
      const horn = new THREE.Mesh(coneG, new THREE.MeshPhysicalMaterial({ color: p.horn, roughness: 0.25, metalness: 0.6, clearcoat: 1, envMapIntensity: 1.4 }));
      horn.scale.set(rh * 0.15, rh * 0.8, rh * 0.15);
      horn.position.set(0, hy + rh * 1.08, rh * 0.28);
      horn.rotation.x = 0.22; horn.castShadow = true; inner.add(horn);
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(coneG, main);
        ear.scale.set(rh * 0.17, rh * 0.4, rh * 0.12);
        ear.position.set(s * rh * 0.55, hy + rh * 0.92, -rh * 0.1);
        ear.rotation.z = -s * 0.3; inner.add(ear);
      }
      for (let i = 0; i < 5; i++) {
        B(rh * 0.2, 0, hy + rh * 0.66 - i * rh * 0.3, -rh * 0.72 - i * rh * 0.04, 1.1, 1, 0.9, i % 2 ? mat(p.mane2) : acc);
      }
      for (let i = 0; i < 4; i++) B(rb * 0.17, 0, -rb * 0.1 - i * rb * 0.2, -rb * 0.95 - i * rb * 0.08, 1.3, 1, 1, i % 2 ? mat(p.mane2) : acc);
    }
  }
  // Gather the head into its own group, pivoting at the neck, so it can wobble on its own.
  if (species !== 'octopus') {
    const headG = new THREE.Group();
    const pivot = hy * 0.72;
    headG.position.y = pivot;
    const parts = inner.children.filter((c) => c.position.y > hy - rh * 0.65 && c.position.y > pivot * 0.9);
    for (const c of parts) { inner.remove(c); c.position.y -= pivot; headG.add(c); }
    inner.add(headG);
    g.userData.head = headG;
  }
  g.userData.inner = inner;
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.species = species;
  return g;
}

// A little flat tag so a plush reads as "prize" when it sits near the glass. Unused for the golden one.
export { PALETTES };
