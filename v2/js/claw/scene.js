// The 3D side of the claw machine. It only draws what ClawSim (sim.js) says is happening.

import * as THREE from '../../vendor/claw-libs.js';
import { RoomEnvironment } from '../../vendor/claw-libs.js';
import { DIM, CHUTE, GANTRY, HEAD, PRONG_PTS, PRONG_T, CLAW_K, FENCE } from './sim.js';
import { makePlush } from './plush.js';

const RAIL_Y = 7.75;
const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}


// The Learning Garden mark, an abacus, drawn with paths so it does not depend on an emoji font.
function drawAbacus(g, x, y, w, h) {
  const r = Math.min(w, h) * 0.12;
  g.save();
  g.translate(x, y);
  g.fillStyle = '#b4682b';
  g.beginPath(); g.roundRect(0, 0, w, h, r); g.fill();
  g.fillStyle = '#ffe9c2';
  g.beginPath(); g.roundRect(w * 0.07, h * 0.09, w * 0.86, h * 0.82, r * 0.6); g.fill();
  const cols = ['#e5484d', '#ff9f1c', '#2fbf71', '#2f7de1', '#8f6bff'];
  const rods = 5;
  for (let i = 0; i < rods; i++) {
    const rx = w * (0.18 + (i * 0.64) / (rods - 1));
    g.strokeStyle = '#8a5a2b'; g.lineWidth = Math.max(2, w * 0.025);
    g.beginPath(); g.moveTo(rx, h * 0.1); g.lineTo(rx, h * 0.9); g.stroke();
    const bw = w * 0.115, bh = h * 0.1;
    // two beads pushed up and three pushed down, as on a real soroban
    const ys = [0.2, 0.31, 0.58, 0.69, 0.8];
    ys.forEach((yy, k) => {
      g.fillStyle = cols[(i + (k > 1 ? 1 : 0)) % cols.length];
      g.beginPath(); g.ellipse(rx, h * yy, bw, bh, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.45)';
      g.beginPath(); g.ellipse(rx - bw * 0.3, h * yy - bh * 0.3, bw * 0.4, bh * 0.28, 0, 0, 7); g.fill();
    });
  }
  g.strokeStyle = '#8a5a2b'; g.lineWidth = Math.max(2, w * 0.03);
  g.beginPath(); g.moveTo(w * 0.07, h * 0.45); g.lineTo(w * 0.93, h * 0.45); g.stroke();
  g.restore();
}

function cylBetween(a, b, r, material, seg = 12) {
  const d = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), material);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.castShadow = true;
  return m;
}

export function createScene(canvas, sim, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0f1b3d');
  scene.fog = new THREE.Fog('#0f1b3d', 26, 60);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.7;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 120);
  const view = { yaw: 0, pitch: 0.23, tYaw: 0, tPitch: 0.23, zoom: 1, tZoom: 1, fit: 22, t: 0.3, aspect: 0.8, preset: 'front' };
  const target = new THREE.Vector3(0, 3.1, 0.6);

  // ---- materials -----------------------------------------------------------------------------------
  const paint = new THREE.MeshPhysicalMaterial({ color: '#1f66e8', roughness: 0.3, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 });
  const paint2 = new THREE.MeshPhysicalMaterial({ color: '#ffcf33', roughness: 0.34, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#e8edf3', roughness: 0.12, metalness: 1, envMapIntensity: 1.5 });
  const dark = new THREE.MeshStandardMaterial({ color: '#16121f', roughness: 0.6, metalness: 0.2 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#23202b', roughness: 0.85 });
  const red = new THREE.MeshPhysicalMaterial({ color: '#ff3b4d', roughness: 0.25, clearcoat: 1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false });

  const felt = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2f5fd0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.07})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2;
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
  }, [4, 3]);
  const floorMat = new THREE.MeshStandardMaterial({ map: felt, roughness: 0.95, envMapIntensity: 0.3 });

  const backTex = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#dff3ff'); gr.addColorStop(0.6, '#bfe4ff'); gr.addColorStop(1, '#9fd2f7');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.22;
    for (let yy = 0; yy < 3; yy++) for (let xx = 0; xx < 3; xx++) drawAbacus(g, 24 + xx * 168 + (yy % 2) * 40, 20 + yy * 170, 110, 90);
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (const [x, y, sc] of [[110, 120, 1], [360, 70, 1.3], [430, 300, 0.9]]) {
      g.beginPath(); g.arc(x, y, 30 * sc, 0, 7); g.arc(x + 32 * sc, y + 6, 24 * sc, 0, 7); g.arc(x - 30 * sc, y + 8, 22 * sc, 0, 7); g.fill();
    }
  });
  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.8, emissive: '#ffffff', emissiveMap: backTex, emissiveIntensity: 0.3 });

  // ---- the cabinet -----------------------------------------------------------------------------------
  const cab = new THREE.Group();
  scene.add(cab);
  const add = (geo, mat, x, y, z, cast = true, recv = true) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; cab.add(m); return m;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const { xMin, xMax, zMin, zMax } = DIM;
  const W = xMax - xMin, D = zMax - zMin;

  // show floor
  const fx = (xMax + CHUTE.x1) / 2, fw = xMax - CHUTE.x1;
  add(box(fw, 0.2, D), floorMat, fx, -0.1, 0);
  add(box(CHUTE.x1 - xMin, 0.2, CHUTE.z0 - zMin), floorMat, (CHUTE.x1 + xMin) / 2, -0.1, (CHUTE.z0 + zMin) / 2);
  // chute: lip, bin and glow
  const lipMat = new THREE.MeshStandardMaterial({ color: '#2fe6a5', emissive: '#12c98a', emissiveIntensity: 0.8, roughness: 0.4 });
  add(box(0.16, 0.62, CHUTE.z1 - CHUTE.z0), lipMat, CHUTE.x1 + 0.09, 0.31, (CHUTE.z0 + CHUTE.z1) / 2);
  add(box(CHUTE.x1 - CHUTE.x0, 0.62, 0.16), lipMat, (CHUTE.x0 + CHUTE.x1) / 2, 0.31, CHUTE.z0 - 0.09);
  add(box(CHUTE.x1 - CHUTE.x0, 0.2, CHUTE.z1 - CHUTE.z0), new THREE.MeshStandardMaterial({ color: '#26203a', roughness: 0.8 }), (CHUTE.x0 + CHUTE.x1) / 2, CHUTE.binY - 0.1, (CHUTE.z0 + CHUTE.z1) / 2);
  // A clear acrylic fence above the lip, as tall as the heap, so the prize area stays clear.
  const fenceMat = new THREE.MeshPhysicalMaterial({ color: '#d9fff0', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false });
  const fh = FENCE - 0.62;
  const sideFence = add(box(0.05, fh, CHUTE.z1 - CHUTE.z0), fenceMat, CHUTE.x1 + 0.09, 0.62 + fh / 2, (CHUTE.z0 + CHUTE.z1) / 2, false, false);
  const backFence = add(box(CHUTE.x1 - CHUTE.x0, fh, 0.05), fenceMat, (CHUTE.x0 + CHUTE.x1) / 2, 0.62 + fh / 2, CHUTE.z0 - 0.09, false, false);
  sideFence.renderOrder = backFence.renderOrder = 2;
  add(box(0.16, 0.08, CHUTE.z1 - CHUTE.z0), lipMat, CHUTE.x1 + 0.09, FENCE, (CHUTE.z0 + CHUTE.z1) / 2, false, false);
  add(box(CHUTE.x1 - CHUTE.x0, 0.08, 0.16), lipMat, (CHUTE.x0 + CHUTE.x1) / 2, FENCE, CHUTE.z0 - 0.09, false, false);
  const chuteGlow = new THREE.PointLight('#2fe6a5', 6, 7, 1.6);
  chuteGlow.position.set(CHUTE.cx, -0.8, CHUTE.cz);
  cab.add(chuteGlow);

  // back, sides, top
  add(box(W + 0.6, 8.6, 0.2), backMat, 0, 4.3, zMin - 0.1, false, true);
  add(box(W + 0.4, 0.3, D + 0.2), dark, 0, 8.75, 0, false, false);

  // base
  const baseH = 4.0, baseY = -baseH / 2 - 0.2;
  add(box(W + 1.4, baseH, 0.4), paint, 0, baseY, zMin - 0.2);
  add(box(0.4, baseH, D + 0.6), paint, xMin - 0.5, baseY, 0.3);
  add(box(0.4, baseH, D + 0.6), paint, xMax + 0.5, baseY, 0.3);
  add(box(W + 1.4, 0.3, D + 0.9), dark, 0, -baseH - 0.2, 0.2);
  // front of the base, right of the prize window
  const frontX0 = CHUTE.x1 + 0.25, frontX1 = xMax + 0.7;
  const frontW = frontX1 - frontX0;
  add(box(frontW, baseH, 0.4), paint, (frontX0 + frontX1) / 2, baseY, zMax + 0.2);
  add(box(0.5, baseH, 0.4), paint, xMin - 0.5 + 0.35, baseY, zMax + 0.2);
  add(box(CHUTE.x1 - xMin + 0.4, 0.7, 0.4), paint, (CHUTE.x1 + xMin) / 2 - 0.1, -3.45, zMax + 0.2);
  add(box(CHUTE.x1 - xMin + 0.4, 0.5, 0.4), paint, (CHUTE.x1 + xMin) / 2 - 0.1, -0.25, zMax + 0.2);
  // prize window (smoked glass) so you can see a toy land
  const win = add(box(CHUTE.x1 - xMin - 0.1, 2.8, 0.1), new THREE.MeshPhysicalMaterial({ color: '#2b3a52', transparent: true, opacity: 0.28, roughness: 0.05, envMapIntensity: 2 }), (CHUTE.x1 + xMin) / 2 - 0.1, -1.9, zMax + 0.35, false, false);
  win.renderOrder = 2;
  const door = add(box(CHUTE.x1 - xMin - 0.1, 0.12, 0.5), chrome, (CHUTE.x1 + xMin) / 2 - 0.1, -3.3, zMax + 0.4, true, false);
  door.castShadow = false;
  // control panel, angled
  const panel = new THREE.Group();
  panel.position.set((frontX0 + frontX1) / 2, -1.2, zMax + 0.75);
  panel.rotation.x = 0.5;   // the back edge is higher, so the panel faces the player
  cab.add(panel);
  const pw = frontW - 0.3;
  const pm = new THREE.Mesh(box(pw, 0.35, 1.4), paint2); pm.castShadow = true; pm.receiveShadow = true; panel.add(pm);
  const plate = new THREE.Mesh(box(pw - 0.3, 0.05, 1.1), new THREE.MeshStandardMaterial({ color: '#1c1830', roughness: 0.5 }));
  plate.position.y = 0.2; panel.add(plate);

  // joystick, tilts with the input
  const joy = new THREE.Group();
  joy.position.set(-pw * 0.22, 0.25, 0.05);
  panel.add(joy);
  const jb = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.12, 24), chrome); joy.add(jb);
  const stick = new THREE.Group(); stick.position.y = 0.05; joy.add(stick);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.7, 12), chrome); sh.position.y = 0.35; stick.add(sh);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), red); knob.position.y = 0.78; knob.castShadow = true; stick.add(knob);
  // drop button
  const btnMat = new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb300', emissiveIntensity: 0.2, roughness: 0.3 });
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.18, 28), btnMat);
  btn.position.set(pw * 0.2, 0.3, 0.05); panel.add(btn);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 10, 32), chrome); ring.rotation.x = Math.PI / 2; ring.position.set(pw * 0.2, 0.25, 0.05); panel.add(ring);
  const slot = new THREE.Mesh(box(0.55, 0.06, 0.12), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#7cf0ff', emissiveIntensity: 0.9 }));
  slot.position.set(0, 0.24, 0.32); panel.add(slot);


  // the little price display on the control panel
  {
    const tex = canvasTex(520, 150, (g, ww, hh) => {
      g.fillStyle = '#06122e'; g.fillRect(0, 0, ww, hh);
      g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.strokeRect(4, 4, ww - 8, hh - 8);
      g.fillStyle = '#ffd23f'; g.textBaseline = 'middle'; g.textAlign = 'left';
      g.font = '900 84px system-ui, sans-serif'; g.fillText('6', 36, hh / 2 + 4);
      g.font = '800 38px "PingFang HK","Noto Sans HK","Microsoft JhengHei",system-ui,sans-serif';
      g.fillStyle = '#7cf0ff'; g.fillText('金幣 COINS', 112, hh / 2 - 22);
      g.fillStyle = '#ffffff'; g.font = '700 30px system-ui, sans-serif'; g.fillText('INSERT COIN 投幣', 112, hh / 2 + 28);
    });
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.49), new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 1.1 }));
    disp.rotation.x = -Math.PI / 2; disp.position.set(0, 0.235, -0.3); panel.add(disp);
  }

  // pillars and LED strips
  const ledMats = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * (xMax + 0.1), pz = sz === -1 ? zMin - 0.05 : zMax + 0.05;
    add(box(0.36, 9.6, 0.36), chrome, px, 4.45, pz);
    const led = new THREE.MeshStandardMaterial({ color: '#111', emissive: '#7cf0ff', emissiveIntensity: 1.6 });
    ledMats.push(led);
    add(box(0.08, 8.4, 0.08), led, px - sx * 0.2, 4.3, pz - sz * 0.2, false, false);
  }

  // two fluorescent tubes across the roof, like the bright white lighting inside a Hong Kong shop machine
  const tubeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#f4fbff', emissiveIntensity: 2.4 });
  for (const tz of [-1.6, 1.6]) add(box(W - 1.2, 0.12, 0.2), tubeMat, 0, 8.45, tz, false, false);
  // price and exit signs
  const sign = (w, h, draw, x, y, z, rx = 0) => {
    const tex = canvasTex(Math.round(w * 160), Math.round(h * 160), draw);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.7, roughness: 0.6 }));
    m.position.set(x, y, z); m.rotation.x = rx; cab.add(m); return m;
  };
  sign(CHUTE.x1 - xMin - 0.5, 0.42, (g, ww, hh) => {
    g.fillStyle = '#ffd23f'; g.fillRect(0, 0, ww, hh);
    g.fillStyle = '#1b2a5c'; g.font = '900 ' + Math.round(hh * 0.62) + 'px "PingFang HK","Noto Sans HK","Microsoft JhengHei",system-ui,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('取物口  PRIZE', ww / 2, hh / 2 + 2);
  }, (CHUTE.x1 + xMin) / 2 - 0.1, -0.25, zMax + 0.41);
  // marquee
  const mq = canvasTex(1296, 240, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#ffd23f'); gr.addColorStop(0.5, '#fff1a8'); gr.addColorStop(1, '#ffd23f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e5484d'; g.fillRect(0, 0, w, 16); g.fillRect(0, h - 16, w, 16);
    drawAbacus(g, 70, 34, 210, 172);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = '900 118px "PingFang HK", "Noto Sans HK", "Microsoft JhengHei", system-ui, sans-serif';
    g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.strokeText('學習樂園', 320, 96);
    g.fillStyle = '#1b4fc4'; g.fillText('學習樂園', 320, 96);
    g.font = '800 46px system-ui, "Arial Rounded MT Bold", sans-serif';
    g.fillStyle = '#e5484d'; g.fillText('LEARNING GARDEN', 326, 186);
    // price flag
    g.fillStyle = '#e5484d'; g.beginPath(); g.roundRect(w - 330, 38, 270, 164, 22); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = '900 70px "PingFang HK", "Noto Sans HK", "Microsoft JhengHei", system-ui, sans-serif';
    g.fillText('夾公仔', w - 195, 98);
    g.font = '800 40px system-ui, sans-serif'; g.fillText('CLAW · 6', w - 195, 166);
  });
  const mqMat = new THREE.MeshStandardMaterial({ map: mq, emissive: '#ffffff', emissiveMap: mq, emissiveIntensity: 0.65, roughness: 0.5 });
  const mqBox = add(box(W + 1.6, 1.9, D + 0.7), paint, 0, 9.85, 0.1);
  const mqFace = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.9, (W + 0.9) * 240 / 1296), mqMat);
  mqFace.position.set(0, 9.85, zMax + 0.46); cab.add(mqFace);
  // chasing bulbs round the marquee
  const bulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.1, 10, 8);
  const nb = 26;
  for (let i = 0; i < nb; i++) {
    const m = new THREE.MeshStandardMaterial({ color: '#222', emissive: '#ffe28a', emissiveIntensity: 1 });
    const b = new THREE.Mesh(bulbGeo, m);
    const u = i / nb;
    const wdt = W + 1.4;
    if (u < 0.5) b.position.set(-wdt / 2 + (u / 0.5) * wdt, 10.7, zMax + 0.48);
    else b.position.set(wdt / 2 - ((u - 0.5) / 0.5) * wdt, 8.98, zMax + 0.48);
    cab.add(b); bulbs.push(m);
  }
  // glass: front and the two sides
  const gf = new THREE.Mesh(box(W + 0.2, 8.7, 0.05), glass); gf.position.set(0, 4.35, zMax + 0.02); gf.renderOrder = 3; cab.add(gf);
  for (const sx of [-1, 1]) { const gs = new THREE.Mesh(box(0.05, 8.7, D), glass); gs.position.set(sx * (xMax + 0.02), 4.35, 0); gs.renderOrder = 3; cab.add(gs); }
  // floor under the machine, for the shadow and a little reflection
  const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: '#241a44', roughness: 0.55, metalness: 0.25, envMapIntensity: 0.6 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -4.4; ground.receiveShadow = true; scene.add(ground);

  // ---- the gantry and claw ----------------------------------------------------------------------------------
  const gantry = new THREE.Group();
  scene.add(gantry);
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(box(0.22, 0.26, D - 0.3), chrome); r.position.set(sx * (xMax - 0.2), RAIL_Y + 0.3, 0); r.castShadow = true; gantry.add(r); }
  const bridge = new THREE.Mesh(box(W - 0.3, 0.3, 0.36), chrome); bridge.castShadow = true; gantry.add(bridge);
  const bridgeCar = []; for (const sx of [-1, 1]) { const e = new THREE.Mesh(box(0.5, 0.4, 0.5), paint2); e.castShadow = true; gantry.add(e); bridgeCar.push([e, sx]); }
  const carriage = new THREE.Mesh(box(0.9, 0.42, 0.8), paint); carriage.castShadow = true; gantry.add(carriage);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), dark); gantry.add(cable);

  const clawG = new THREE.Group();
  clawG.scale.setScalar(CLAW_K);
  scene.add(clawG);
  const hubM = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.5, 24), paint); hubM.position.y = 0.12; hubM.castShadow = true; clawG.add(hubM);
  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.3, 20), chrome); hubCap.position.y = 0.5; clawG.add(hubCap);
  const hubBall = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 16), chrome); hubBall.position.y = -0.22; hubBall.castShadow = true; clawG.add(hubBall);
  const links = [];
  const prongG = sim.prongs.map((p, i) => {
    const link = new THREE.Group(); clawG.add(link);
    const lk = new THREE.Mesh(box(0.5, 0.1, 0.16), chrome); lk.position.set(0.25, -0.05, 0); lk.castShadow = true; link.add(lk);
    link.rotation.y = p.yaw; links.push(link);
    const g = new THREE.Group(); scene.add(g);
    const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.14 * CLAW_K, 14, 10), chrome); g.add(pivot);
    for (let s = 0; s < PRONG_PTS.length - 1; s++) {
      const a = new THREE.Vector3(PRONG_PTS[s][0], PRONG_PTS[s][1], 0), b = new THREE.Vector3(PRONG_PTS[s + 1][0], PRONG_PTS[s + 1][1], 0);
      const last = s === PRONG_PTS.length - 2;
      g.add(cylBetween(a, b, PRONG_T * (last ? 0.95 : 0.85), last ? new THREE.MeshStandardMaterial({ color: '#d7dde6', roughness: 0.2, metalness: 1 }) : chrome));
      const j = new THREE.Mesh(new THREE.SphereGeometry(PRONG_T * 1.05, 12, 10), chrome); j.position.copy(b); g.add(j);
    }
    const tip = new THREE.Mesh(new THREE.SphereGeometry(PRONG_T * 1.5, 14, 10), rubber);
    tip.position.set(PRONG_PTS[3][0], PRONG_PTS[3][1], 0); tip.scale.set(1, 1, 1.3); tip.castShadow = true; g.add(tip);
    return g;
  });

  // ---- lighting -------------------------------------------------------------------------------------------------
  scene.add(new THREE.HemisphereLight('#bcd2ff', '#3b2a66', 0.45));
  const key = new THREE.DirectionalLight('#fff2e0', 2.6);
  key.position.set(4, 14, 9);
  key.target.position.set(0, 1, 0);
  key.castShadow = true;
  const smap = coarse ? 1024 : 2048;
  key.shadow.mapSize.set(smap, smap);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7; key.shadow.camera.top = 9; key.shadow.camera.bottom = -6;
  key.shadow.camera.near = 4; key.shadow.camera.far = 32;
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  scene.add(key, key.target);
  const warm = new THREE.PointLight('#f4fbff', 55, 22, 1.5); warm.position.set(0, 7.9, 1.0); warm.castShadow = false; scene.add(warm);
  const pinkL = new THREE.PointLight('#ffd23f', 9, 14, 1.8); pinkL.position.set(-4.5, 4, 5); scene.add(pinkL);
  const tealL = new THREE.PointLight('#5fa0ff', 9, 14, 1.8); tealL.position.set(4.5, 4, 5); scene.add(tealL);

  // ---- toys -------------------------------------------------------------------------------------------------------
  const toyMeshes = new Map();
  function addPrize(p) {
    const m = makePlush(p.species, p.variant, p.scale, !!p.golden);
    if (p.golden) {
      const halo = new THREE.PointLight('#ffd45a', 3, 3.2, 2); halo.position.set(0, 0.6, 0.6); m.add(halo);
    }
    // keep shadow cost in check: only the big pieces cast
    m.traverse((o) => { if (o.isMesh) o.castShadow = o.scale.x > 0.28; });
    scene.add(m);
    toyMeshes.set(p.id, m);
    syncToy(p);
  }
  // Plush toys are soft. The head lags behind the body when the toy is knocked or dropped, the whole toy squashes on impact,
  // and both spring back. None of this touches the physics, it only changes how the toy is drawn.
  const _q = new THREE.Quaternion(), _a = new THREE.Vector3();
  function syncToy(p, dt = 1 / 60) {
    const m = toyMeshes.get(p.id);
    if (!m) return;
    const b = p.body;
    m.position.set(b.position.x, b.position.y, b.position.z);
    m.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    const st = m.userData.soft || (m.userData.soft = { vx: b.velocity.x, vy: b.velocity.y, vz: b.velocity.z, ax: 0, az: 0, wx: 0, wz: 0, sq: 0, sv: 0 });
    const h = Math.min(dt, 1 / 30);
    // acceleration of the toy, as it feels it
    _a.set((b.velocity.x - st.vx) / h, (b.velocity.y - st.vy) / h, (b.velocity.z - st.vz) / h);
    st.vx = b.velocity.x; st.vy = b.velocity.y; st.vz = b.velocity.z;
    if (_a.lengthSq() > 40000) _a.setLength(200);
    _q.copy(m.quaternion).invert();
    _a.applyQuaternion(_q);
    const head = m.userData.head;
    if (head) {
      // two springs, one for each way the head can tip
      st.wx += (-90 * st.ax - 5 * st.wx + _a.z * 0.012) * h;
      st.wz += (-90 * st.az - 5 * st.wz - _a.x * 0.012) * h;
      st.ax = THREE.MathUtils.clamp(st.ax + st.wx * h, -0.5, 0.5);
      st.az = THREE.MathUtils.clamp(st.az + st.wz * h, -0.5, 0.5);
      head.rotation.set(st.ax, 0, st.az);
    }
    // squash along the toy's own up direction when something hits it
    st.sv += (-160 * st.sq - 9 * st.sv + Math.abs(_a.y) * 0.004 + Math.hypot(_a.x, _a.z) * 0.0012) * h;
    st.sq = THREE.MathUtils.clamp(st.sq + st.sv * h, -0.12, 0.2);
    const inner = m.userData.inner;
    if (inner) inner.scale.set(1 + st.sq * 0.5, 1 - st.sq, 1 + st.sq * 0.5);
  }
  function removePrize(p) {
    const m = toyMeshes.get(p.id);
    if (!m) return;
    scene.remove(m);
    toyMeshes.delete(p.id);
  }
  for (const p of sim.prizes) addPrize(p);

  // The marker follows the claw head across the surface of the pile while aiming.
  const aim = new THREE.Group();
  for (const [inner, outer, colour, order] of [[0.24, 0.39, '#17213c', 19], [0.28, 0.35, '#fff3a0', 20]]) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(inner, outer, 32),
      new THREE.MeshBasicMaterial({ color: colour, depthTest: false, depthWrite: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.renderOrder = order;
    aim.add(ring);
  }
  aim.visible = false;
  scene.add(aim);

  // ---- input state shown on the panel ------------------------------------------------------------------------------------
  const ui = { jx: 0, jz: 0, btn: false, ready: true };
  function setControls(jx, jz, pressed, ready) { ui.jx = jx; ui.jz = jz; ui.btn = pressed; ui.ready = ready; }

  // ---- camera -------------------------------------------------------------------------------------------------------------
  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth, h = canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.9 ? 36 : 30;
    view.t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    view.aspect = camera.aspect;
    camera.updateProjectionMatrix();
  }
  // How far back the camera must be to fit the cabinet, for the angle it is looking from.
  function fitDist(yaw) {
    const halfW = Math.abs(Math.cos(yaw)) * 6.2 + Math.abs(Math.sin(yaw)) * 4.9;
    return Math.max(halfW / (view.t * view.aspect), 9.9 / view.t);
  }
  const PRESETS = { front: [0, 0.23], side: [1.5, 0.1], high: [0.0, 0.85] };
  function setView(name) {
    const p = PRESETS[name];
    if (!p) return;
    view.preset = name;
    view.tYaw = p[0]; view.tPitch = p[1]; view.tZoom = 1;
  }
  const zoomBy = (f) => { view.tZoom = THREE.MathUtils.clamp(view.tZoom * f, 0.8, 3.2); };

  // One finger or the mouse turns the view, two fingers pinch to zoom, the wheel zooms.
  const ptrs = new Map();
  let pinch = 0;
  const onDown = (e) => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture?.(e.pointerId);
    if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, yaw: view.tYaw, pitch: view.tPitch };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); drag = null; }
  };
  const onMove = (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch > 0 && d > 0) view.tZoom = THREE.MathUtils.clamp(view.tZoom * (d / pinch), 0.8, 3.2);
      pinch = d;
      return;
    }
    if (!drag) return;
    view.tYaw = THREE.MathUtils.clamp(drag.yaw - (e.clientX - drag.x) * 0.007, -1.75, 1.75);
    view.tPitch = THREE.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.005, -0.05, 1.15);
    view.preset = '';
  };
  const onUp = (e) => {
    ptrs.delete(e.pointerId);
    pinch = 0;
    drag = null;
    if (ptrs.size === 1) { const [p] = [...ptrs.values()]; drag = { x: p.x, y: p.y, yaw: view.tYaw, pitch: view.tPitch }; }
  };
  const onWheel = (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0015)); };
  let drag = null;
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  let time = 0;

  function frame(dt) {
    time += dt;
    const c = sim.claw;
    // toys
    for (const p of sim.prizes) syncToy(p, dt);
    // gantry
    bridge.position.set(0, RAIL_Y + 0.3, c.z);
    for (const [e, sx] of bridgeCar) e.position.set(sx * (xMax - 0.2), RAIL_Y + 0.3, c.z);
    carriage.position.set(c.x, RAIL_Y + 0.1, c.z);
    aim.visible = ui.ready;
    if (aim.visible) {
      const { x, z } = c.headPos;
      aim.position.set(x, sim.pileSurface(x, z, 0.35) + 0.09, z);
    }
    // claw head
    clawG.position.set(c.headPos.x, c.headPos.y, c.headPos.z);
    clawG.quaternion.set(c.headQuat.x, c.headQuat.y, c.headQuat.z, c.headQuat.w);
    sim.prongs.forEach((p, i) => {
      prongG[i].position.set(p.pos.x, p.pos.y, p.pos.z);
      prongG[i].quaternion.set(p.quat.x, p.quat.y, p.quat.z, p.quat.w);
    });
    // cable from carriage to the top of the head
    const top = tmpV.set(0, 0.62 * CLAW_K, 0).applyQuaternion(clawG.quaternion).add(clawG.position);
    const from = new THREE.Vector3(c.x, RAIL_Y - 0.1, c.z);
    const d = new THREE.Vector3().subVectors(top, from);
    const len = Math.max(0.01, d.length());
    cable.scale.set(1, len, 1);
    cable.position.copy(from).addScaledVector(d, 0.5);
    cable.quaternion.copy(tmpQ.setFromUnitVectors(up, d.normalize()));
    // controls
    stick.rotation.z = THREE.MathUtils.lerp(stick.rotation.z, -ui.jx * 0.42, 0.35);
    stick.rotation.x = THREE.MathUtils.lerp(stick.rotation.x, -0.38 + ui.jz * 0.42, 0.35);
    const pulse = ui.ready ? 0.45 + 0.4 * Math.sin(time * 5) : 0.05;
    btnMat.emissiveIntensity = ui.btn ? 1.4 : pulse;
    btn.position.y = ui.btn ? 0.24 : 0.3;
    // lights
    const k = Math.floor(time * 12) % nb;
    bulbs.forEach((m, i) => { const dd = (i - k + nb) % nb; m.emissiveIntensity = dd < 5 ? 1.6 - dd * 0.28 : 0.15; });
    ledMats.forEach((m, i) => { m.emissive.setHSL(((time * 0.08) + i * 0.12) % 1, 0.9, 0.55); });
    chuteGlow.intensity = 5 + Math.sin(time * 3) * 1.5;
    // camera easing and a slow idle sway
    view.yaw += (view.tYaw - view.yaw) * 0.08;
    view.pitch += (view.tPitch - view.pitch) * 0.08;
    view.zoom += (view.tZoom - view.zoom) * 0.12;
    const sway = drag || ptrs.size ? 0 : Math.sin(time * 0.35) * 0.025;
    const yaw = view.yaw + sway, pitch = view.pitch;
    const dist = fitDist(view.yaw) / view.zoom;
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      target.y + Math.sin(pitch) * dist,
      target.z + Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  function dispose() {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
    canvas.removeEventListener('wheel', onWheel);
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    aim.children.forEach((ring) => ring.material.dispose());
    envTex.dispose(); pmrem.dispose();
    renderer.dispose();
  }

  resize();
  return { frame, resize, addPrize, removePrize, setControls, setView, zoomBy, dispose, renderer, scene, camera, view, target };
}
