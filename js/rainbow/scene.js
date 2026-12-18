// The 3D side of the rainbow toss. It draws a glass-topped table, the printed board, the token and the aiming guide.
// All the rules and the physics live in game.js. This file only shows what it is told.
//
// The world uses the board's own units. x runs left to right, z runs from the back of the board (0) towards
// the player, and y is up. One unit is one token radius, about 1.2 cm.

import * as THREE from '../../vendor/claw-libs.js';
import { RoomEnvironment } from '../../vendor/claw-libs.js';
import { BOARD, CIRCLES, CIRCLE_R, COIN_R, LINE, RAINBOWS, ZONES, START, HAND_H } from './game.js';
import { makePlush } from '../claw/plush.js';
import { L } from '../i18n.js';
import { bi } from '../util.js';

const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const COL = { red: '#e63946', yellow: '#ffcf33', green: '#2fa866', blue: '#3b82f6' };
const FACE = { panda: '🐼', fox: '🦊', rabbit: '🐰', tiger: '🐯', octopus: '🐙', unicorn: '🦄' };
const FACE_BG = ['#ffd6e7', '#d9ecff', '#e1f5d8', '#fff0c2', '#e8dcff'];
const GLASS_Y = 0.12;       // the sheet of glass over the board
const COIN_T = 0.32;        // thickness of the token
const RULE = bi('掂到黑線即輸', 'Touching the black line loses');

// How far the camera sits behind the player's hand, and where it looks.
const HOME = { pos: new THREE.Vector3(BOARD.w / 2, 30, START.y + 14), look: new THREE.Vector3(BOARD.w / 2, 1, 31) };
const COUNTER_Z = START.y - 7;   // the throwing counter, where you stand behind
const ease = (x) => x * x * (3 - 2 * x);

function canvasTex(w, h, draw, aniso = 8) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

// The printed board, drawn once as a picture and laid on the table.
function boardTexture(maxAniso) {
  const PX = coarse ? 28 : 38; // pixels per token radius
  return canvasTex(BOARD.w * PX, BOARD.h * PX, (ctx) => {
    const s = PX;
    ctx.fillStyle = '#fff4f8'; ctx.fillRect(0, 0, BOARD.w * s, BOARD.h * s);
    const outline = (w) => { ctx.lineWidth = w * 2 * s; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; };
    for (const r of RAINBOWS) {
      for (const z of [...ZONES].reverse()) {
        ctx.beginPath(); ctx.arc(r.x * s, r.y * s, z.outer * s, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = COL[z.id]; ctx.fill(); outline(LINE); ctx.stroke();
      }
      const R = ZONES[ZONES.length - 1].outer;
      ctx.beginPath(); ctx.moveTo((r.x - R) * s, r.y * s); ctx.lineTo((r.x + R) * s, r.y * s); outline(LINE); ctx.stroke();
    }
    for (const c of CIRCLES) {
      ctx.beginPath(); ctx.arc(c.x * s, c.y * s, CIRCLE_R * s, 0, 7);
      ctx.fillStyle = FACE_BG[(c.x * 3 | 0) % FACE_BG.length]; ctx.fill(); outline(LINE); ctx.stroke();
      ctx.font = `${CIRCLE_R * 1.25 * s}px system-ui, "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
      ctx.fillText(FACE[c.face], c.x * s, c.y * s + 0.08 * s);
    }
  }, maxAniso);
}

function coinFaceTexture() {
  return canvasTex(256, 256, (ctx, w) => {
    const g = ctx.createRadialGradient(w * 0.38, w * 0.34, 8, w / 2, w / 2, w * 0.5);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(0.55, '#f1cf62'); g.addColorStop(1, '#c6962a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = 'rgba(120,84,10,.7)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(w / 2, w / 2, w * 0.4, 0, 7); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(w / 2, w / 2, w * 0.46, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(120,84,10,.55)';
    for (let i = 0; i < 5; i++) { // a small five-petal flower in the middle
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.ellipse(w / 2 + Math.cos(a) * w * 0.1, w / 2 + Math.sin(a) * w * 0.1, w * 0.08, w * 0.05, a, 0, 7); ctx.fill();
    }
  }, 4);
}

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 2 : 2.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#7a3f17');
  scene.fog = new THREE.Fog('#7a3f17', 150, 330);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.5;
  scene.add(new THREE.HemisphereLight('#fff0d8', '#b96a2a', 0.85));
  const sun = new THREE.DirectionalLight('#ffffff', 1.1);
  sun.position.set(20, 60, 90);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 400);
  camera.position.copy(HOME.pos);
  const lookAt = HOME.look.clone();
  camera.lookAt(lookAt);

  // ---- the shop: a wooden table with a glass top, a throwing counter, and shelves of toys behind ----
  const wood = new THREE.MeshStandardMaterial({ color: '#ec8a2a', roughness: 0.55, metalness: 0.04 });
  const woodDark = new THREE.MeshStandardMaterial({ color: '#c9691d', roughness: 0.6, metalness: 0.03 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#d8dde4', roughness: 0.5 });
  const bulb = new THREE.MeshBasicMaterial({ color: '#fff8e2', toneMapped: false });
  const solid = (mat, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); scene.add(m); return m; };
  const FLOOR_Y = -34;
  const tx0 = -9, tx1 = BOARD.w + 9, tz0 = -9, tz1 = START.y - 3;
  solid(wood, tx0, tx1, FLOOR_Y, 0, tz0, tz1);
  solid(woodDark, tx0 - 0.1, tx1 + 0.1, -9, -7.6, tz0 - 0.1, tz1 + 0.1);   // a trim around the table
  // the throwing counter along the front, with the line you must not cross
  solid(woodDark, tx0 - 2, tx1 + 2, -12, 3.6, COUNTER_Z - 2, tz1 + 0.2);
  solid(wood, tx0 - 2, tx1 + 2, 3.6, 4.1, COUNTER_Z - 2, tz1 + 0.2);
  solid(new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false }), tx0 - 2, tx1 + 2, 4.1, 4.2, COUNTER_Z - 1.6, COUNTER_Z - 1.0);
  // the shop floor, tiled
  const tiles = canvasTex(256, 256, (ctx, w) => {
    ctx.fillStyle = '#f3c58a'; ctx.fillRect(0, 0, w, w);
    ctx.fillStyle = '#e8a45a'; ctx.fillRect(0, 0, w / 2, w / 2); ctx.fillRect(w / 2, w / 2, w / 2, w / 2);
    ctx.strokeStyle = 'rgba(120,60,10,.35)'; ctx.lineWidth = 3; ctx.strokeRect(0, 0, w, w);
  }, maxAniso);
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(14, 14);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(BOARD.w / 2, FLOOR_Y, 40);
  scene.add(floor);
  // the back wall, with three shelves of toys lit from underneath
  const WALL_Z = -22;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(260, 140), new THREE.MeshStandardMaterial({ color: '#f2a458', roughness: 0.8 }));
  wall.position.set(BOARD.w / 2, 20, WALL_Z); scene.add(wall);
  // The shelves of toys never move, so they are drawn once into a picture and hung on the wall. That keeps the
  // scene light enough for a phone, since forty soft toys are a lot of little shapes.
  const SHELVES = [3.5, 13, 22.5];
  const X0 = -40, X1 = 90, Y1 = 34;
  const bakeShelves = () => {
    const bs = new THREE.Scene();
    bs.environment = envTex; bs.environmentIntensity = 0.55;
    bs.add(new THREE.HemisphereLight('#fff0d8', '#b96a2a', 1.0));
    const sun2 = new THREE.DirectionalLight('#ffffff', 1.2); sun2.position.set(10, 30, 60); bs.add(sun2);
    const board = new THREE.MeshStandardMaterial({ color: '#fff3dd', roughness: 0.5 });
    const box = (mat, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); bs.add(m); };
    const SP = ['panda', 'fox', 'tiger', 'rabbit', 'octopus', 'unicorn'];
    const base = SP.flatMap((sp) => [0, 1, 2].map((v) => makePlush(sp, v, 4.4)));
    let n = 0;
    SHELVES.forEach((y, row) => {
      box(board, X0, X1, y - 0.8, y, 0, 9);
      box(bulb, X0, X1, y + 8.2, y + 8.7, 8.2, 8.8);
      for (let x = X0 + 8 + (row % 2) * 6; x <= X1 - 6; x += 12.5) {
        const toy = base[(n * 5 + row * 2) % base.length].clone(true);
        n++;
        toy.position.set(x + Math.sin(n * 7) * 1.2, y + 2.9, 4.8);
        toy.rotation.y = Math.sin(n * 3.1) * 0.35;
        bs.add(toy);
      }
    });
    const cam = new THREE.OrthographicCamera(X0, X1, Y1, 0, 1, 80);
    cam.position.set(0, 0, 40); cam.lookAt(0, 0, 0); cam.position.x = 0;
    const PXU = coarse ? 12 : 16;
    const rt = new THREE.WebGLRenderTarget((X1 - X0) * PXU, Y1 * PXU, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    const prevClear = renderer.getClearAlpha(), prevColor = renderer.getClearColor(new THREE.Color());
    renderer.setRenderTarget(rt);
    renderer.setClearColor('#000000', 0);
    renderer.clear();
    renderer.render(bs, cam);
    renderer.setRenderTarget(null);
    renderer.setClearColor(prevColor, prevClear);
    bs.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    return rt;
  };
  const shelfRT = bakeShelves();
  const shelfPic = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Y1), new THREE.MeshBasicMaterial({ map: shelfRT.texture, transparent: true, toneMapped: false }));
  shelfPic.position.set((X0 + X1) / 2, Y1 / 2, WALL_Z + 0.3);
  scene.add(shelfPic);
  // red lanterns hung from the ceiling, as in the arcade
  const lantern = new THREE.MeshStandardMaterial({ color: '#ff2f1f', emissive: '#ff3b1f', emissiveIntensity: 1.3, roughness: 0.5 });
  for (let x = -34; x <= 86; x += 9) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10), lantern);
    m.scale.y = 1.15; m.position.set(x, 33 + Math.sin(x) * 1.6, WALL_Z + 11 + Math.cos(x * 2) * 2); scene.add(m);
  }

  const boardTex = boardTexture(maxAniso);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshBasicMaterial({ map: boardTex, toneMapped: false }));
  board.rotation.x = -Math.PI / 2; board.position.set(BOARD.w / 2, 0.02, BOARD.h / 2);
  scene.add(board);
  // the glass sheet, which catches the light and makes the whole thing look slippery
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshPhysicalMaterial({
    color: '#ffffff', transparent: true, opacity: 0.06, roughness: 0.04, metalness: 0, envMapIntensity: 1.6, clearcoat: 1, depthWrite: false,
  }));
  glass.rotation.x = -Math.PI / 2; glass.position.set(BOARD.w / 2, GLASS_Y, BOARD.h / 2);
  scene.add(glass);
  // edges of the board and the rubber strip along the front
  const rim = (x, z, w, d, h = 1.1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rubber); m.position.set(x, h / 2, z); scene.add(m); };
  rim(BOARD.w / 2, -0.7, BOARD.w + 2.8, 1.4);
  rim(-0.7, BOARD.h / 2, 1.4, BOARD.h + 1.4);
  rim(BOARD.w + 0.7, BOARD.h / 2, 1.4, BOARD.h + 1.4);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(BOARD.w + 2.8, 0.55, 1.5), new THREE.MeshStandardMaterial({ color: '#5d6573', roughness: 0.9 }));
  strip.position.set(BOARD.w / 2, 0.27, BOARD.h + 1.15);
  scene.add(strip);
  // lit edges along the glass, like the real tables
  for (const x of [-0.7, BOARD.w + 0.7]) solid(bulb, x - 0.25, x + 0.25, 1.1, 1.4, 0, BOARD.h);
  solid(bulb, 0, BOARD.w, 1.1, 1.4, -0.95, -0.45);
  // the warning that is printed on the real table
  const warn = new THREE.Mesh(new THREE.PlaneGeometry(40, 4), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
  warn.rotation.x = -Math.PI / 2; warn.position.set(BOARD.w / 2, 0.03, BOARD.h + 5.2);
  const drawWarn = () => {
    const tex = canvasTex(1024, 102, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.font = '800 76px "PingFang HK","Noto Sans HK","Microsoft JhengHei",system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(L(RULE), w / 2, h / 2);
    }, 4);
    warn.material.map?.dispose(); warn.material.map = tex; warn.material.needsUpdate = true;
  };
  drawWarn();
  scene.add(warn);

  // ---- tokens ----
  const faceTex = coinFaceTexture();
  const coinGeo = new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_T, 48);
  const sideMat = new THREE.MeshStandardMaterial({ color: '#e3b64a', roughness: 0.28, metalness: 1, envMapIntensity: 1.6 });
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.3, metalness: 0.85, envMapIntensity: 1.5 });
  const makeCoin = () => { const m = new THREE.Mesh(coinGeo, [sideMat, faceMat, faceMat]); m.visible = false; scene.add(m); return m; };
  const shadowTex = canvasTex(64, 64, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
  }, 1);
  const makeShadow = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; };
  const ringGeo = new THREE.RingGeometry(COIN_R + 0.18, COIN_R + 0.42, 40);
  const makeRing = (colour) => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.95, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; };

  const hand = makeCoin(), handShadow = makeShadow(); handShadow.visible = false;
  const flyer = makeCoin(), flyShadow = makeShadow();
  const parked = Array.from({ length: 6 }, () => ({ coin: makeCoin(), ring: makeRing('#ffffff') }));
  const spot = makeRing('#ffffff');

  // ---- the aiming guide ----
  const dotGeo = new THREE.SphereGeometry(0.32, 10, 8);
  const ARC_N = 46;
  const arc = new THREE.InstancedMesh(dotGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }), ARC_N);
  arc.frustumCulled = false;
  arc.count = 0;
  scene.add(arc);
  const guideRing = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 56), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }));
  guideRing.rotation.x = -Math.PI / 2; guideRing.visible = false;
  const guideFill = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false }));
  guideFill.rotation.x = -Math.PI / 2; guideFill.visible = false;
  scene.add(guideRing, guideFill);
  // a thin pin standing on the spot, so it can be seen from far away
  const guidePin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false }));
  const guideBall = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  guidePin.visible = guideBall.visible = false;
  scene.add(guidePin, guideBall);
  const guideDot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), new THREE.MeshBasicMaterial({ color: '#111111', transparent: true, opacity: 0.8, depthWrite: false }));
  guideDot.rotation.x = -Math.PI / 2; guideDot.visible = false; scene.add(guideDot);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), ps = new THREE.Vector3();
  function placeDots(mesh, pts, n) {
    const k = Math.min(n, pts.length);
    for (let i = 0; i < k; i++) { ps.set(pts[i][1], pts[i][3] + GLASS_Y + 0.25, pts[i][2]); m4.compose(ps, q, sc); mesh.setMatrixAt(i, m4); }
    mesh.count = k; mesh.instanceMatrix.needsUpdate = true;
  }
  function sample(points, n) {
    if (points.length <= n) return points;
    const out = [];
    for (let i = 0; i < n; i++) out.push(points[Math.round((i / (n - 1)) * (points.length - 1))]);
    return out;
  }

  // The preview shows the flight (white dots) and the spot where the token will touch down (the ring, which is as
  // wide as your hand's wobble). It does not say where the token ends up. That depends on the slide, which you
  // learn by playing.
  function setGuide(sim, ringR, tone) {
    if (!sim) { arc.count = 0; guideRing.visible = guideFill.visible = guideDot.visible = guidePin.visible = guideBall.visible = false; return; }
    const landT = sim.land.t;
    const air = sim.path.filter((p) => p[0] <= landT + 1e-6);
    placeDots(arc, sample(air, ARC_N), ARC_N);
    const { x, y } = sim.land;
    guideRing.position.set(x, GLASS_Y + 0.05, y);
    guideFill.position.set(x, GLASS_Y + 0.04, y);
    guideDot.position.set(x, GLASS_Y + 0.06, y);
    guidePin.position.set(x, GLASS_Y + 2.5, y); guideBall.position.set(x, GLASS_Y + 5.2, y);
    guidePin.material.color.set(tone); guideBall.material.color.set(tone);
    guideRing.scale.setScalar(ringR); guideFill.scale.setScalar(ringR);
    guideRing.material.color.set(tone); guideFill.material.color.set(tone);
    guideRing.visible = guideFill.visible = guideDot.visible = guidePin.visible = guideBall.visible = true;
  }

  // ---- showing the tokens ----
  let tNow = 0;
  function setHand(on, bob = 1) {
    hand.visible = on;
    if (!on) return;
    const y = HAND_H + Math.sin(tNow * 2.2) * 0.35 * bob;
    hand.position.set(START.x, y, START.y);
    hand.rotation.set(-0.5 + Math.sin(tNow * 1.4) * 0.08, tNow * 0.9, 0);
      }
  const ax = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  // x, z on the glass, h above it, turn = how far it has tumbled, dir = which way it is travelling
  function setFlyer(f) {
    if (!f) { flyer.visible = flyShadow.visible = false; return; }
    flyer.visible = flyShadow.visible = true;
    const flat = f.h <= 0.001;
    flyer.position.set(f.x, GLASS_Y + COIN_T / 2 + Math.max(0, f.h), f.y);
    ax.set(Math.cos(f.dir), 0, Math.sin(f.dir)); // axis the token tumbles about
    qa.setFromAxisAngle(ax, f.turn);
    qb.setFromAxisAngle(new THREE.Vector3(0, 1, 0), f.spin || 0);
    flyer.quaternion.copy(qa).multiply(qb);
    if (flat && !f.wobble) flyer.quaternion.copy(qb);
    flyShadow.position.set(f.x, GLASS_Y + 0.02, f.y);
    flyShadow.scale.setScalar(2.4 + f.h * 0.04);
    flyShadow.material.opacity = Math.max(0.2, 1 - f.h / 40);
  }
  function setParked(list) {
    parked.forEach((p, i) => {
      const c = list[i];
      p.coin.visible = !!c; p.ring.visible = !!c && !!c.won;
      if (!c) return;
      p.coin.position.set(c.x, GLASS_Y + COIN_T / 2, c.y);
      p.coin.rotation.set(0, c.a || 0, 0);
      p.ring.position.set(c.x, GLASS_Y + 0.03, c.y);
    });
  }
  function setSpot(p) {
    spot.visible = !!p;
    if (p) { spot.position.set(p.x, GLASS_Y + 0.05, p.y); spot.scale.setScalar(1 + 0.08 * Math.sin(tNow * 8)); }
  }

  // ---- the camera ----
  const goal = { pos: HOME.pos.clone(), look: HOME.look.clone() };
  let shake = 0;
  function cameraHome() { goal.pos.copy(HOME.pos); goal.look.copy(HOME.look); }
  function cameraClose(x, z) { goal.pos.set(x, 12.5, z + 6.5); goal.look.set(x, 0, z - 0.2); }
  function cameraFollow(x, z) { // a gentle pull towards the token while it slides
    goal.pos.set(HOME.pos.x + (x - HOME.pos.x) * 0.25, HOME.pos.y - 3, HOME.pos.z - 8);
    goal.look.set(HOME.look.x + (x - HOME.look.x) * 0.5, 0, Math.max(6, z));
  }

  let W = 1, H = 1;
  function resize(w, h) {
    W = w; H = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // a narrow screen needs a taller field of view so the whole board still fits across
    camera.fov = camera.aspect < 0.95 ? 60 + (0.95 - camera.aspect) * 40 : 60;
    camera.updateProjectionMatrix();
  }

  function frame(dt) {
    tNow += dt;
    const f = 1 - Math.pow(0.002, dt);
    camera.position.lerp(goal.pos, f);
    lookAt.lerp(goal.look, f);
    camera.lookAt(lookAt);
    if (shake > 0) { shake = Math.max(0, shake - dt * 3); camera.position.x += (Math.random() - 0.5) * shake * 0.25; }
    renderer.render(scene, camera);
  }
  function setLanguage() { drawWarn(); }
  const bump = () => { shake = 1; };

  function dispose() {
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const mt of mats) { mt.map?.dispose?.(); mt.dispose?.(); }
    });
    shelfRT.dispose();
    envTex.dispose(); pmrem.dispose();
    renderer.dispose();
  }

  return { resize, frame, dispose, setGuide, setHand, setFlyer, setParked, setSpot, cameraHome, cameraClose, cameraFollow, setLanguage, bump, renderer, camera, get size() { return { W, H }; } };
}
