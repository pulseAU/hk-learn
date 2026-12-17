// The 3D side of the spin-and-grab machine. It draws whatever PegGame (game.js) says is happening.

import * as THREE from '../../vendor/claw-libs.js';
import { RoomEnvironment } from '../../vendor/claw-libs.js';
import { makePlush } from '../claw/plush.js';
import { PEGS, PITCH, TIMING } from './game.js';

const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const FONT = '"PingFang HK","Noto Sans HK","Microsoft JhengHei",system-ui,sans-serif';

// Geometry, in the same units as the claw machine (about 12 cm).
const R = 3.0;              // the pegs sit on this circle
const WHEEL_Y = 5.6;        // height of the platter
const TOOTH_TOP = WHEEL_Y + 0.42;
const TIP_TOP = 8.0;        // the arm's fingertip when it is lifted
const FLOOR = 1.2;
const HOLE = new THREE.Vector3(-2.9, FLOOR, 3.0);
const TIER_COLOUR = { common: '#4fd08a', uncommon: '#4aa3ff', rare: '#a874ff', legend: '#ffcf3a' };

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
const ease = (x) => x * x * (3 - 2 * x);

export function createScene(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1a0f3d');
  scene.fog = new THREE.Fog('#1a0f3d', 28, 64);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.7;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 120);
  const view = { yaw: 0, pitch: 0.34, tYaw: 0, tPitch: 0.34, zoom: 1, tZoom: 1, t: 0.3, aspect: 0.8, preset: 'front' };
  const target = new THREE.Vector3(0, 6.3, 0.6);

  // ---- materials ---------------------------------------------------------------------------------------
  const paint = new THREE.MeshPhysicalMaterial({ color: '#c9288f', roughness: 0.3, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 });
  const paint2 = new THREE.MeshPhysicalMaterial({ color: '#3a37c9', roughness: 0.32, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#e8edf3', roughness: 0.12, metalness: 1, envMapIntensity: 1.5 });
  const dark = new THREE.MeshStandardMaterial({ color: '#16121f', roughness: 0.6, metalness: 0.2 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#d8e6ff', transparent: true, opacity: 0.1, roughness: 0.02, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false });
  const neon = (colour, k = 1.6) => new THREE.MeshStandardMaterial({ color: '#111', emissive: colour, emissiveIntensity: k, roughness: 0.4 });
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

  const cab = new THREE.Group();
  scene.add(cab);
  const add = (geo, mat, x, y, z, cast = true, recv = true, parent = cab) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; parent.add(m); return m;
  };

  // ---- the cabinet ---------------------------------------------------------------------------------------
  const W = 9, D = 9;                         // inside width and depth
  const TOP = 9.4;                            // where the canopy starts
  const stars = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#1d1a6b'); gr.addColorStop(0.55, '#4b2a9c'); gr.addColorStop(1, '#a23ea6');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.6})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 2.4 + 0.5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,214,102,.55)'; g.beginPath(); g.arc(380, 150, 46, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,214,102,.5)'; g.lineWidth = 8; g.beginPath(); g.ellipse(380, 150, 86, 20, -0.35, 0, 7); g.stroke();
  });
  const backMat = new THREE.MeshStandardMaterial({ map: stars, emissive: '#ffffff', emissiveMap: stars, emissiveIntensity: 0.45, roughness: 0.8 });
  add(box(W + 0.6, TOP - FLOOR, 0.2), backMat, 0, (TOP + FLOOR) / 2, -D / 2 - 0.1, false, true);
  // base, with a floor on top
  const baseH = 4.6;
  add(box(W + 1.2, baseH, D + 1.2), paint, 0, FLOOR - baseH / 2 - 0.1, 0.0);
  add(box(W + 1.6, 0.25, D + 1.6), dark, 0, FLOOR - baseH - 0.2, 0);
  const floorTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2a2380'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3d34b0';
    for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) if ((x + y) % 2) g.fillRect(x * 32, y * 32, 32, 32);
  }, [3, 3]);
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7 });
  // floor with a hole for the prize chute
  const hx = HOLE.x, hz = HOLE.z, hs = 1.1;
  add(box(W, 0.2, hz - hs + D / 2), floorMat, 0, FLOOR - 0.1, (-D / 2 + hz - hs) / 2);
  add(box(W, 0.2, D / 2 - hz - hs), floorMat, 0, FLOOR - 0.1, (D / 2 + hz + hs) / 2);
  add(box(hx - hs + W / 2, 0.2, 2 * hs), floorMat, (hx - hs - W / 2) / 2, FLOOR - 0.1, hz);
  add(box(W / 2 - hx - hs, 0.2, 2 * hs), floorMat, (hx + hs + W / 2) / 2, FLOOR - 0.1, hz);
  const rim = neon('#2fe6a5', 1.3);
  for (const [w, d, x, z] of [[2 * hs + 0.2, 0.1, hx, hz - hs - 0.05], [2 * hs + 0.2, 0.1, hx, hz + hs + 0.05], [0.1, 2 * hs, hx - hs - 0.05, hz], [0.1, 2 * hs, hx + hs + 0.05, hz]]) add(box(w, 0.1, d), rim, x, FLOOR + 0.02, z, false, false);
  const holeGlow = new THREE.PointLight('#2fe6a5', 4, 6, 1.6);
  holeGlow.position.set(hx, FLOOR - 0.6, hz);
  cab.add(holeGlow);
  // corner posts with neon strips
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(box(0.4, TOP - FLOOR, 0.4), paint2, sx * (W / 2 + 0.2), (TOP + FLOOR) / 2, sz * (D / 2 + 0.2));
    add(box(0.08, TOP - FLOOR - 0.4, 0.08), neon(sx * sz > 0 ? '#ff4fb0' : '#4fd8ff'), sx * (W / 2 + 0.02), (TOP + FLOOR) / 2, sz * (D / 2 + 0.02), false, false);
  }
  // glass
  const gf = new THREE.Mesh(box(W + 0.4, TOP - FLOOR, 0.05), glass); gf.position.set(0, (TOP + FLOOR) / 2, D / 2 + 0.1); gf.renderOrder = 3; cab.add(gf);
  for (const sx of [-1, 1]) { const gs = new THREE.Mesh(box(0.05, TOP - FLOOR, D), glass); gs.position.set(sx * (W / 2 + 0.2), (TOP + FLOOR) / 2, 0); gs.renderOrder = 3; cab.add(gs); }
  // canopy and marquee
  const mq = canvasTex(1296, 260, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#ff5fb2'); gr.addColorStop(0.5, '#ffd0ec'); gr.addColorStop(1, '#ff5fb2');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3a37c9'; g.fillRect(0, 0, w, 16); g.fillRect(0, h - 16, w, 16);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = `900 130px ${FONT}`;
    g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#fff'; g.strokeText('轉盤抓寶', 60, 100);
    g.fillStyle = '#3a37c9'; g.fillText('轉盤抓寶', 60, 100);
    g.font = `800 52px system-ui, "Arial Rounded MT Bold", sans-serif`;
    g.fillStyle = '#c9288f'; g.fillText('SPIN & GRAB  ·  學習樂園', 66, 202);
    g.fillStyle = '#3a37c9'; g.beginPath(); g.roundRect(w - 330, 40, 270, 180, 24); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = `900 72px ${FONT}`; g.fillText('㩒停 STOP', w - 195, 104);
    g.font = '800 44px system-ui, sans-serif'; g.fillText('6 coins', w - 195, 172);
  });
  const mqMat = new THREE.MeshStandardMaterial({ map: mq, emissive: '#ffffff', emissiveMap: mq, emissiveIntensity: 0.6, roughness: 0.5 });
  add(box(W + 1.6, 2.0, D + 0.8), paint, 0, TOP + 1.0, 0.1);
  const mqFace = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.0, (W + 1.0) * 260 / 1296), mqMat);
  mqFace.position.set(0, TOP + 1.0, D / 2 + 0.52); cab.add(mqFace);
  const bulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.1, 10, 8);
  const nb = 28;
  for (let i = 0; i < nb; i++) {
    const m = new THREE.MeshStandardMaterial({ color: '#222', emissive: '#bff3ff', emissiveIntensity: 1 });
    const b = new THREE.Mesh(bulbGeo, m);
    const u = i / nb, wdt = W + 1.4;
    if (u < 0.5) b.position.set(-wdt / 2 + (u / 0.5) * wdt, TOP + 2.0, D / 2 + 0.55);
    else b.position.set(wdt / 2 - ((u - 0.5) / 0.5) * wdt, TOP - 0.02, D / 2 + 0.55);
    cab.add(b); bulbs.push(m);
  }
  // prize chute sign on the base
  const sign = canvasTex(512, 96, (g, w, h) => {
    g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1b2a5c'; g.font = `900 56px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('取物口  PRIZE', w / 2, h / 2 + 2);
  });
  const signM = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.64), new THREE.MeshStandardMaterial({ map: sign, emissive: '#fff', emissiveMap: sign, emissiveIntensity: 0.7 }));
  signM.position.set(hx, FLOOR - 1.1, D / 2 + 0.52); cab.add(signM);
  // control panel, with the big STOP button
  const panel = new THREE.Group();
  panel.position.set(0, FLOOR - 0.5, D / 2 + 1.1);
  panel.rotation.x = 0.5;
  cab.add(panel);
  add(box(6.2, 0.4, 1.9), dark, 0, 0, 0, true, true, panel);
  add(box(6.4, 0.16, 2.1), paint2, 0, -0.22, 0, true, true, panel);
  const btnMat = new THREE.MeshStandardMaterial({ color: '#ff2f55', emissive: '#ff2f55', emissiveIntensity: 0.4, roughness: 0.3 });
  const btn = add(new THREE.CylinderGeometry(0.62, 0.7, 0.34, 32), btnMat, 0, 0.3, 0, true, false, panel);
  add(new THREE.CylinderGeometry(0.82, 0.86, 0.12, 32), chrome, 0, 0.2, 0, true, false, panel);
  for (const sx of [-1, 1]) {
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 3), neon('#ffd23f', 1.2));
    arrow.position.set(sx * 1.7, 0.25, 0); arrow.rotation.z = -sx * Math.PI / 2; panel.add(arrow);
  }

  // ---- lights ---------------------------------------------------------------------------------------------
  scene.add(new THREE.HemisphereLight('#c9b9ff', '#4a2670', 0.5));
  const key = new THREE.DirectionalLight('#fff2e8', 2.4);
  key.position.set(4, 15, 10); key.target.position.set(0, 4, 0); key.castShadow = true;
  const smap = coarse ? 1024 : 2048;
  key.shadow.mapSize.set(smap, smap);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 9, bottom: -3, near: 4, far: 34 });
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  scene.add(key, key.target);
  const top = new THREE.PointLight('#e8f4ff', 60, 24, 1.5); top.position.set(0, 8.8, 1); scene.add(top);
  const pinkL = new THREE.PointLight('#ff4fb0', 14, 16, 1.7); pinkL.position.set(-5.5, 5, 5.5); scene.add(pinkL);
  const cyanL = new THREE.PointLight('#4fd8ff', 14, 16, 1.7); cyanL.position.set(5.5, 5, 5.5); scene.add(cyanL);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(32, 48), new THREE.MeshStandardMaterial({ color: '#241a44', roughness: 0.55, metalness: 0.25, envMapIntensity: 0.6 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = FLOOR - baseH - 0.35; ground.receiveShadow = true; scene.add(ground);

  // ---- the wheel ----------------------------------------------------------------------------------------------
  const wheel = new THREE.Group();
  wheel.position.set(0, 0, 0);
  scene.add(wheel);
  const stripes = canvasTex(512, 64, (g, w, h) => {
    const cols = ['#ff4f6d', '#ffd23f', '#4fd8ff', '#7be07b', '#a874ff', '#ff9f43'];
    for (let i = 0; i < 48; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect((i * w) / 48, 0, w / 48 - 3, h); }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, w, 8);
  });
  stripes.wrapS = THREE.RepeatWrapping;
  const platterSide = new THREE.MeshStandardMaterial({ map: stripes, emissive: '#fff', emissiveMap: stripes, emissiveIntensity: 0.35, roughness: 0.5 });
  const platterTop = new THREE.MeshStandardMaterial({ color: '#f4f0ff', roughness: 0.3, metalness: 0.2, envMapIntensity: 1.2 });
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.1, R - 0.1, 0.34, 72), [platterSide, platterTop, platterTop]);
  platter.position.y = WHEEL_Y; platter.castShadow = true; platter.receiveShadow = true; wheel.add(platter);
  const hubMat = new THREE.MeshPhysicalMaterial({ color: '#7fe8ff', emissive: '#37b9ff', emissiveIntensity: 0.9, transparent: true, opacity: 0.85, roughness: 0.1, clearcoat: 1 });
  const hub = new THREE.Mesh(new THREE.SphereGeometry(1.25, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), hubMat);
  hub.position.y = WHEEL_Y + 0.17; wheel.add(hub);
  const hubLight = new THREE.PointLight('#5fd4ff', 12, 8, 1.6); hubLight.position.set(0, WHEEL_Y + 0.8, 0); wheel.add(hubLight);
  const toothGeo = box(1, 0.5, 0.34);
  // the shaft that holds the wheel up
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, TOP - WHEEL_Y, 16), chrome);
  shaft.position.y = (TOP + WHEEL_Y) / 2 + 0.3; scene.add(shaft);

  // one holder per peg: a tooth, a string and the plush
  let holders = [];
  const sway = { lag: 0, vlag: 0, tilt: 0 };
  function clearWheel() {
    for (const h of holders) { wheel.remove(h.root); h.root.traverse((o) => { if (o.geometry && o.geometry !== toothGeo) o.geometry.dispose(); }); }
    holders = [];
  }
  const stringMat = new THREE.MeshStandardMaterial({ color: '#f5f5ff', roughness: 0.6 });
  function buildWheel(pegs) {
    clearWheel();
    pegs.forEach((p, i) => {
      const a = i * PITCH;
      const root = new THREE.Group();
      root.position.set(R * Math.sin(a), 0, R * Math.cos(a));
      root.rotation.y = a;
      // the tooth, as wide as the touch zone
      const tooth = new THREE.Mesh(toothGeo, new THREE.MeshStandardMaterial({ color: TIER_COLOUR[p.tier], emissive: TIER_COLOUR[p.tier], emissiveIntensity: p.tier === 'legend' ? 0.9 : 0.35, roughness: 0.35, metalness: 0.2 }));
      tooth.scale.x = p.width * PITCH * R;
      tooth.position.set(0, WHEEL_Y + 0.17, 0.0);
      tooth.castShadow = true; root.add(tooth);
      const pivot = new THREE.Group();
      pivot.position.set(0, WHEEL_Y - 0.08, 0);
      root.add(pivot);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), stringMat);
      str.position.y = -0.28; pivot.add(str);
      const toy = makePlush(p.species, p.variant, 0.62, !!p.golden);
      toy.position.y = -1.12;
      toy.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
      pivot.add(toy);
      wheel.add(root);
      holders.push({ root, pivot, toy, tooth, peg: p, gone: false });
    });
  }

  // ---- the arm ---------------------------------------------------------------------------------------------------
  const arm = new THREE.Group();
  arm.position.set(0, 0, R);
  scene.add(arm);
  add(box(0.9, 0.7, 0.9), paint2, 0, TOP - 0.4, 0, true, false, arm);
  add(box(0.5, 0.25, 0.5), chrome, 0, TOP - 0.85, 0, true, false, arm);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 12), chrome); rod.castShadow = true; arm.add(rod);
  const finger = new THREE.Group(); arm.add(finger);
  const tipM = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), new THREE.MeshStandardMaterial({ color: '#ff5fa2', roughness: 0.5 })); tipM.castShadow = true; finger.add(tipM);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.3, 14), chrome); collar.position.y = 0.2; finger.add(collar);
  // a glowing arrow marks where the arm will touch
  const marker = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 4), neon('#ff3b4d', 1.5)); cone.rotation.x = Math.PI; marker.add(cone);
  const stem = new THREE.Mesh(box(0.3, 0.8, 0.3), neon('#ff3b4d', 1.5)); stem.position.y = 0.8; marker.add(stem);
  marker.position.set(0, TOOTH_TOP + 1.5, R + 0.75); marker.scale.setScalar(0.85); scene.add(marker);

  // ---- prize flying to the chute -----------------------------------------------------------------------------------------
  let flying = null;
  const tmp = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
  function releasePrize(h) {
    h.toy.getWorldPosition(tmp); h.toy.getWorldQuaternion(tmpQ);
    h.root.remove(h.pivot); wheel.remove(h.root); h.gone = true;
    scene.add(h.toy);
    h.toy.position.copy(tmp); h.toy.quaternion.copy(tmpQ);
    flying = { toy: h.toy, from: tmp.clone(), t: 0, spin: new THREE.Vector3((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6) };
  }
  function clearFlying() { if (flying) { scene.remove(flying.toy); flying = null; } }

  // ---- state for the controls ------------------------------------------------------------------------------------------------
  const ui = { pressed: false, ready: true };
  function setControls(pressed, ready) { ui.pressed = pressed; ui.ready = ready; }

  // ---- camera -------------------------------------------------------------------------------------------------------------------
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
  function fitDist(yaw) {
    const halfW = Math.abs(Math.cos(yaw)) * 6.5 + Math.abs(Math.sin(yaw)) * 5.4;
    return Math.max(halfW / (view.t * view.aspect), 5.6 / view.t);
  }
  const PRESETS = { front: [0, 0.34], side: [1.5, 0.2], high: [0.0, 0.95] };
  function setView(name) { const p = PRESETS[name]; if (!p) return; view.preset = name; view.tYaw = p[0]; view.tPitch = p[1]; view.tZoom = 1; }
  const zoomBy = (f) => { view.tZoom = THREE.MathUtils.clamp(view.tZoom * f, 0.8, 3.2); };
  const ptrs = new Map();
  let pinch = 0, drag = null;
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
    ptrs.delete(e.pointerId); pinch = 0; drag = null;
    if (ptrs.size === 1) { const [p] = [...ptrs.values()]; drag = { x: p.x, y: p.y, yaw: view.tYaw, pitch: view.tPitch }; }
  };
  const onWheel = (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0015)); };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  // ---- one frame -----------------------------------------------------------------------------------------------------------------------
  let time = 0, idleAngle = Math.random() * 6.28, lastOmega = 0, wheelAngle = 0;
  const upV = new THREE.Vector3(0, 1, 0);
  // game is the running PegGame, or null while the machine waits for a coin.
  function frame(dt, game) {
    time += dt;
    let omega;
    if (game) { wheelAngle = game.angle; omega = game.omega; } else { omega = 0.42; idleAngle += omega * dt; wheelAngle = idleAngle; }
    wheel.rotation.y = wheelAngle;
    // the prizes swing: out with the speed of the wheel, and back or forward when it speeds up or slows down
    const alpha = (omega - lastOmega) / Math.max(dt, 1e-3);
    lastOmega = omega;
    const h = Math.min(dt, 1 / 30);
    sway.vlag += (-60 * sway.lag - 3.2 * sway.vlag - THREE.MathUtils.clamp(alpha, -40, 40) * 0.06) * h;
    sway.lag = THREE.MathUtils.clamp(sway.lag + sway.vlag * h, -0.6, 0.6);
    sway.tilt += (0.03 + Math.min(omega * omega, 9) * 0.055 - sway.tilt) * Math.min(1, h * 8);
    holders.forEach((hd, i) => {
      if (hd.gone) return;
      hd.pivot.rotation.set(-sway.tilt, 0, sway.lag + Math.sin(time * 1.7 + i) * 0.015);
    });
    // the arm
    let reach = 0, dip = 0, wiggle = 0, contactY = TOOTH_TOP + 0.08;
    if (game) {
      reach = ease(game.arm);
      if (game.phase === 'retract' && game.result && !game.result.hit) {
        const k = Math.min(1, game.t / 0.55);
        dip = Math.sin(k * Math.PI) * 0.75;
        wiggle = Math.sin(game.t * 30) * 0.08 * (1 - k);
      }
      if (game.phase === 'pickup') reach = 1 - ease(Math.min(1, Math.max(0, (game.t - 0.5) / 0.9)));
    }
    const tipY = THREE.MathUtils.lerp(TIP_TOP, contactY, reach) - dip;
    finger.position.set(wiggle, tipY, 0);
    const rodTop = TOP - 0.9;
    rod.scale.y = Math.max(0.01, rodTop - tipY - 0.25);
    rod.position.set(wiggle * 0.5, (rodTop + tipY + 0.25) / 2, 0);
    marker.position.y = TOOTH_TOP + 1.5 + Math.sin(time * 5) * 0.14;
    marker.visible = !!game && game.phase !== 'done' || !game;
    // pick up
    if (game && game.phase === 'pickup' && game.result?.hit && !flying) {
      const hd = holders[game.result.index];
      if (hd && !hd.gone && game.t > 0.35) releasePrize(hd);
    }
    if (flying) {
      flying.t += dt;
      const t = flying.t;
      const to = HOLE;
      const k = Math.min(1, t / 0.9);
      const e = ease(k);
      flying.toy.position.set(
        THREE.MathUtils.lerp(flying.from.x, to.x, e),
        THREE.MathUtils.lerp(flying.from.y, to.y + 1.0, e) + Math.sin(k * Math.PI) * 1.3 - (t > 0.9 ? (t - 0.9) * (t - 0.9) * 14 : 0),
        THREE.MathUtils.lerp(flying.from.z, to.z, e),
      );
      flying.toy.rotation.x += flying.spin.x * dt * (1 - k * 0.8);
      flying.toy.rotation.y += flying.spin.y * dt * (1 - k * 0.8);
      flying.toy.rotation.z += flying.spin.z * dt * (1 - k * 0.8);
      if (t > 1.5) { scene.remove(flying.toy); flying = null; }
    }
    // controls and lights
    const pulse = ui.ready ? 0.5 + 0.45 * Math.sin(time * 6) : 0.08;
    btnMat.emissiveIntensity = ui.pressed ? 1.6 : pulse;
    btn.position.y = ui.pressed ? 0.22 : 0.3;
    const k = Math.floor(time * 12) % nb;
    bulbs.forEach((m, i) => { const dd = (i - k + nb) % nb; m.emissiveIntensity = dd < 5 ? 1.6 - dd * 0.28 : 0.15; });
    hubMat.emissiveIntensity = 0.8 + Math.sin(time * 2.2) * 0.25;
    holeGlow.intensity = 3.5 + Math.sin(time * 3) * 1.2;
    // camera
    view.yaw += (view.tYaw - view.yaw) * 0.08;
    view.pitch += (view.tPitch - view.pitch) * 0.08;
    view.zoom += (view.tZoom - view.zoom) * 0.12;
    const sw = drag || ptrs.size ? 0 : Math.sin(time * 0.35) * 0.02;
    const yaw = view.yaw + sw, pitch = view.pitch;
    const dist = fitDist(view.yaw) / view.zoom;
    camera.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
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
    envTex.dispose(); pmrem.dispose();
    renderer.dispose();
  }

  resize();
  const api = { frame, resize, buildWheel, clearFlying, setControls, setView, zoomBy, dispose, renderer, scene, camera, view, get angle() { return wheelAngle; } };
  void TIMING; void PEGS; void upV;
  return api;
}
