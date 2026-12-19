// The physics of the claw machine. No graphics here, so it runs the same in the browser and in Node
// (tests/claw.test.js drives it with thousands of simulated plays).
//
// Units: one unit is about 12 cm. The play area is 7.2 wide and 6 deep, and the floor is y = 0.
//   +x is right, +z is toward the player, +y is up.
//
// What is simulated for real
//   - every plush toy is a rigid body (a body sphere and a head sphere) with friction, damping and sleeping
//   - the claw's three prongs are kinematic bodies built from boxes, so they shove, wedge and lift toys
//   - the claw hangs on a cable, so it swings and settles after the gantry speeds up or stops
//   - grip strength varies each play, and a weak grip can loosen while the claw carries a toy

import { CANNON } from '../../vendor/claw-libs.js';

const { Vec3, Quaternion, Body, Sphere, Box, Plane, Material, ContactMaterial, World, SAPBroadphase } = CANNON;

export const DIM = { xMin: -3.6, xMax: 3.6, zMin: -3.0, zMax: 3.0, top: 8.4, rail: 7.7 };
// Height of the fence round the prize chute. The claw carries a toy well above it.
export const FENCE = 3.6;
export const CHUTE = { x0: -3.6, x1: -1.45, z0: 0.95, z1: 3.0, cx: -2.52, cz: 1.97, binY: -3.2 };
// The carriage stops short of the glass by roughly the width of the open claw, so the prongs never poke through.
export const GANTRY = { xMin: -2.6, xMax: 2.6, zMin: -2.0, zMax: 2.0, startX: -2.4, startZ: 1.85 };

// The whole claw is drawn and simulated at this fraction of its first size.
export const CLAW_K = 0.78;
export const TIP_DEPTH = 2.12 * CLAW_K;   // how far the prong tips hang below the head
export const HEAD = { top: 6.9, minY: TIP_DEPTH + 0.18, hubR: 0.46 * CLAW_K, hinge: 0.42 * CLAW_K };
// One prong, drawn from the hinge down. x points out from the claw's axis.
export const PRONG_PTS = [[0, 0], [0.2, -0.85], [0.03, -1.68], [-0.5, -2.12]].map(([x, y]) => [x * CLAW_K, y * CLAW_K]);
export const PRONG_T = 0.1 * CLAW_K, PRONG_D = 0.15 * CLAW_K;
export const SWING = { len: 1.6, g: 24, kick: 0.2, damp: 0.9 };
export const TUNE = { drop: 1 };   // the test lab scales the lowering and lifting speed with this
export const CLOSE = { base: 0.22, weak: 0.6 };
export const OPEN = { idle: 0.42, wide: 0.7 };

// How far the prongs reach out from the claw's axis when open by phi, edge of the steel included.
export function reach(phi) {
  let r = 0;
  for (const [x, y] of PRONG_PTS) r = Math.max(r, x * Math.cos(phi) - y * Math.sin(phi));
  return HEAD.hinge + r + PRONG_T + 0.05;
}
// The widest opening, up to `max`, that still fits in `room` units from the claw's axis to the nearest wall.
export function openingFor(room, max = OPEN.wide) {
  if (reach(max) <= room) return max;
  let lo = 0.12, hi = max;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (reach(m) <= room) lo = m; else hi = m; }
  return lo;
}

export const SPECIES = ['panda', 'fox', 'tiger', 'rabbit', 'octopus', 'unicorn'];
const SHAPES = {
  panda: { rb: 0.56, rh: 0.44, hy: 0.62, ear: 0 },
  fox: { rb: 0.5, rh: 0.42, hy: 0.6, ear: 0 },
  tiger: { rb: 0.52, rh: 0.42, hy: 0.6, ear: 0 },
  rabbit: { rb: 0.47, rh: 0.4, hy: 0.62, ear: 0.2 },
  octopus: { rb: 0.64, rh: 0, hy: 0, ear: 0 },
  unicorn: { rb: 0.5, rh: 0.42, hy: 0.6, ear: 0 },
};
export const shapeOf = (sp) => SHAPES[sp];

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ang = (a, b, k) => a + (b - a) * k;

export class ClawSim {
  constructor(seed = 1, opts = {}) {
    this.rand = rng(seed);
    this.stock = opts.stock || null;
    this.count = this.stock ? this.stock.length - (opts.taken ? opts.taken.length : 0) : opts.count ?? 40;
    this.taken = new Set(opts.taken || []);
    this.fixed = 1 / 120;
    this.time = 0;
    this.events = [];
    this.world = new World({ gravity: new Vec3(0, -46, 0) });
    this.world.allowSleep = true;
    this.world.broadphase = new SAPBroadphase(this.world);
    this.world.solver.iterations = 14;
    this.world.solver.tolerance = 0.001;
    this.world.defaultContactMaterial.contactEquationStiffness = 5e6;
    this.world.defaultContactMaterial.contactEquationRelaxation = 4;

    this.mPlush = new Material('plush');
    this.mWall = new Material('wall');
    this.mClaw = new Material('claw');
    const add = (a, b, friction, restitution) => this.world.addContactMaterial(new ContactMaterial(a, b, { friction, restitution, contactEquationStiffness: 5e6, contactEquationRelaxation: 4 }));
    add(this.mPlush, this.mPlush, 0.7, 0.0);
    add(this.mPlush, this.mWall, 0.85, 0.06);
    add(this.mPlush, this.mClaw, 1.25, 0.0);

    this.prizes = [];
    this.buildCabinet();
    this.buildClaw();
    this.fill();
    // Let the pile settle before anyone sees it.
    for (let i = 0; i < 1300; i++) this.world.step(this.fixed);
    // A toy that rolled into the chute while the pile settled goes back on the heap.
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (const p of this.prizes) {
        const b = p.body.position;
        if (b.y < 0.1 && b.x < CHUTE.x1 + 0.2 && b.z > CHUTE.z0 - 0.2) {
          b.set(-0.5 + this.rand() * 2, 3.2, -2 + this.rand());
          p.body.velocity.setZero(); moved = true;
        }
      }
      if (!moved) break;
      for (let i = 0; i < 300; i++) this.world.step(this.fixed);
    }
    this.prizes.forEach((p) => { p.body.velocity.setZero(); p.body.angularVelocity.setZero(); });
    this.acc = 0;
    // The layout comes from the day, but how firmly the claw grips must not repeat on every visit.
    if (this.stock) this.rand = rng((Date.now() ^ seed) >>> 0);
  }

  // ---- the box the toys live in --------------------------------------------------------------
  buildCabinet() {
    const w = this.world;
    const wall = (hx, hy, hz, x, y, z) => {
      const b = new Body({ mass: 0, material: this.mWall });
      b.addShape(new Box(new Vec3(hx, hy, hz)));
      b.position.set(x, y, z);
      w.addBody(b);
      return b;
    };
    const { xMin, xMax, zMin, zMax } = DIM;
    const c = CHUTE;
    // Floor, with a hole where the chute is.
    wall((xMax - c.x1) / 2, 0.5, (zMax - zMin) / 2, (xMax + c.x1) / 2, -0.5, 0);
    wall((c.x1 - xMin) / 2, 0.5, (c.z0 - zMin) / 2, (c.x1 + xMin) / 2, -0.5, (c.z0 + zMin) / 2);
    // A clear fence round the chute, as tall as the pile, so toys can neither roll in nor sit on the edge of it.
    const lip = FENCE;
    wall(0.09, lip / 2, (c.z1 - c.z0) / 2, c.x1 + 0.09, lip / 2, (c.z0 + c.z1) / 2);
    wall((c.x1 - c.x0) / 2, lip / 2, 0.09, (c.x0 + c.x1) / 2, lip / 2, c.z0 - 0.09);
    // The bin under the chute.
    wall((c.x1 - c.x0) / 2, 0.3, (c.z1 - c.z0) / 2, (c.x0 + c.x1) / 2, c.binY - 0.3, (c.z0 + c.z1) / 2);
    wall(0.2, 3, (c.z1 - c.z0) / 2, c.x1 + 0.2, -1.5, (c.z0 + c.z1) / 2);
    wall((c.x1 - c.x0) / 2, 3, 0.2, (c.x0 + c.x1) / 2, -1.5, c.z0 - 0.2);
    // Four walls and a ceiling.
    wall(0.3, 6, (zMax - zMin) / 2 + 1, xMin - 0.3, 3, 0);
    wall(0.3, 6, (zMax - zMin) / 2 + 1, xMax + 0.3, 3, 0);
    wall((xMax - xMin) / 2 + 1, 6, 0.3, 0, 3, zMin - 0.3);
    wall((xMax - xMin) / 2 + 1, 6, 0.3, 0, 3, zMax + 0.3);
    wall(6, 0.3, 6, 0, 10.5, 0);
  }

  // ---- the claw ----------------------------------------------------------------------------------
  buildClaw() {
    const kin = (material) => new Body({ mass: 0, type: Body.KINEMATIC, material, allowSleep: false });
    this.hub = kin(this.mClaw);
    this.hub.addShape(new Sphere(HEAD.hubR), new Vec3(0, -0.05 * CLAW_K, 0));
    this.world.addBody(this.hub);
    this.prongs = [0, 1, 2].map((i) => {
      const b = kin(this.mClaw);
      for (let s = 0; s < PRONG_PTS.length - 1; s++) {
        const [x0, y0] = PRONG_PTS[s], [x1, y1] = PRONG_PTS[s + 1];
        const len = Math.hypot(x1 - x0, y1 - y0);
        const q = new Quaternion();
        q.setFromAxisAngle(new Vec3(0, 0, 1), Math.atan2(y1 - y0, x1 - x0));
        b.addShape(new Box(new Vec3(len / 2 + PRONG_T * 0.6, PRONG_T, PRONG_D)), new Vec3((x0 + x1) / 2, (y0 + y1) / 2, 0), q);
      }
      this.world.addBody(b);
      return { body: b, yaw: (i * Math.PI * 2) / 3, pos: new Vec3(), quat: new Quaternion() };
    });
    this.claw = {
      x: GANTRY.startX, z: GANTRY.startZ, vx: 0, vz: 0,        // the carriage on the gantry
      y: HEAD.top, vy: 0,                                         // how high the claw hangs
      thx: 0, thz: 0, wx: 0, wz: 0,                               // swing angles and their speeds
      yaw: 0, wyaw: 0,
      phi: OPEN.idle, phiTarget: OPEN.idle, phiRate: 1.6,         // how far the prongs are open
      headPos: new Vec3(), headQuat: new Quaternion(),
      input: { x: 0, z: 0 },
      phase: 'idle', t: 0, strength: 0.8, slipAt: -1, slipped: false, goal: null,
    };
    this.placeClaw(0);
  }

  fill() {
    const out = [];
    if (this.stock) {
      // Today's stock, minus whatever has already been won. The same day always lays out the same way.
      let i = 0;
      for (const s of this.stock) {
        if (this.taken.has(s.id)) continue;
        const p = this.spawn(i++, s.species, s.variant);
        p.stockId = s.id; p.tier = s.tier; if (s.golden) p.golden = true;
        out.push(p);
      }
      return out;
    }
    for (let i = 0; i < this.count; i++) out.push(this.spawn(i));
    return out;
  }

  // Drops a toy in at a random spot above the pile. Species and colourway are chosen at random.
  spawn(i, species, variant) {
    const r = this.rand;
    species = species ?? SPECIES[Math.floor(r() * SPECIES.length)];
    variant = variant ?? Math.floor(r() * 3);
    const sh = SHAPES[species];
    const sc = 0.92 + r() * 0.16;
    const b = new Body({ mass: 0.5 * sc ** 3, material: this.mPlush, linearDamping: 0.3, angularDamping: 0.7, allowSleep: true, sleepSpeedLimit: 0.5, sleepTimeLimit: 0.5 });
    b.addShape(new Sphere(sh.rb * sc));
    if (sh.rh) b.addShape(new Sphere(sh.rh * sc), new Vec3(0, sh.hy * sc, 0.03));
    if (sh.rh) {
      // two stubby arms make the toy lumpy, so a prong can hook one and toys interlock in the pile
      for (const sd of [-1, 1]) b.addShape(new Sphere(sh.rb * 0.34 * sc), new Vec3(sd * sh.rb * 0.86 * sc, 0.04 * sc, sh.rb * 0.12 * sc));
    } else {
      // the octopus sits on its tentacles
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.78; b.addShape(new Sphere(sh.rb * 0.34 * sc), new Vec3(Math.cos(a) * sh.rb * 0.8 * sc, -sh.rb * 0.55 * sc, Math.sin(a) * sh.rb * 0.8 * sc)); }
    }
    if (sh.ear) b.addShape(new Sphere(sh.ear * sc), new Vec3(0, (sh.hy + sh.rh + 0.1) * sc, 0));
    // Choose a spot clear of the chute and the walls, higher up the more toys are already in.
    let x, z;
    // With a daily stock, later toys are dropped closer to the middle, so the heap rises toward a peak
    // and the rare ones sit near the top of it.
    const span = this.stock ? 1 - 0.5 * (i / Math.max(1, this.count - 1)) : 1;
    for (let tries = 0; tries < 30; tries++) {
      x = this.stock ? 0.8 + (r() - 0.5) * (DIM.xMax - DIM.xMin - 2.4) * span : DIM.xMin + 0.9 + r() * (DIM.xMax - DIM.xMin - 1.8);
      z = this.stock ? -0.3 + (r() - 0.5) * (DIM.zMax - DIM.zMin - 1.8) * span : DIM.zMin + 0.9 + r() * (DIM.zMax - DIM.zMin - 1.8);
      const inChute = x < CHUTE.x1 + 0.9 && z > CHUTE.z0 - 0.9;
      if (!inChute) break;
    }
    b.position.set(x, 1.0 + (i % 8) * 1.05 + r() * 0.3, z);
    b.quaternion.setFromEuler((r() - 0.5) * 0.9, r() * Math.PI * 2, (r() - 0.5) * 0.9);
    this.world.addBody(b);
    const p = { id: this.nextId = (this.nextId || 0) + 1, species, variant, scale: sc, body: b, collected: false };
    this.prizes.push(p);
    return p;
  }

  // ---- inputs ---------------------------------------------------------------------------------------
  setInput(x, z) { this.claw.input.x = clamp(x, -1, 1); this.claw.input.z = clamp(z, -1, 1); }
  get phase() { return this.claw.phase; }
  canDrop() { return this.claw.phase === 'idle'; }
  drop() {
    if (!this.canDrop()) return false;
    const c = this.claw;
    c.input.x = c.input.z = 0;
    c.phase = 'lowering';
    c.t = 0;
    c.strength = 0.74 + this.rand() * 0.26;
    // Open as wide as the space around the claw allows, so it never pushes into the glass.
    const hp = c.headPos;
    const room = Math.min(hp.x - DIM.xMin, DIM.xMax - hp.x, hp.z - DIM.zMin, DIM.zMax - hp.z);
    c.open = openingFor(room - 0.04);
    c.phiTarget = c.open;
    c.phiRate = 2.4;
    c.slipped = false;
    return true;
  }
  takeEvents() { const e = this.events; this.events = []; return e; }

  // ---- stepping -----------------------------------------------------------------------------------------
  advance(dt) {
    this.acc = Math.min(this.acc + dt, 0.1);
    while (this.acc >= this.fixed) { this.stepOnce(this.fixed); this.acc -= this.fixed; }
  }

  stepOnce(dt) {
    this.time += dt;
    const phase = this.claw.phase;
    this.runClaw(dt);
    this.placeClaw(dt);
    this.world.step(dt);
    // The claw bodies were moved by velocity, so snap them to where they were meant to be.
    this.snapClaw();
    this.checkPrizes();
    if (phase === 'releasing' && this.claw.phase === 'idle') this.events.push({ type: 'round-end' });
  }

  runClaw(dt) {
    const c = this.claw;
    c.t += dt;
    let wantX = 0, wantZ = 0, auto = false;

    switch (c.phase) {
      case 'idle':
        wantX = c.input.x; wantZ = c.input.z;
        c.phiTarget = OPEN.idle;
        c.phiRate = 1.0;
        break;
      case 'lowering': {
        if (c.t > 0.28) {
          // Lower until the prongs have dug a little way into whatever is underneath, or reach the floor.
          const stop = this.stopHeight();
          const dist = c.y - stop;
          const speed = clamp(dist * 3, 0.65, 3.8) * TUNE.drop;
          c.vy = -Math.min(speed, Math.max(0, dist) / dt);
          if (dist <= 0.01) { c.vy = 0; c.phase = 'settle'; c.t = 0; }
        }
        break;
      }
      case 'settle':
        if (c.t > 0.30) { c.phase = 'closing'; c.t = 0; c.phiTarget = CLOSE.base + (1 - c.strength) * CLOSE.weak; c.phiRate = 0.85; }
        break;
      case 'closing':
        if (Math.abs(c.phi - c.phiTarget) < 0.01 && c.t > 0.6) { c.phase = 'squeeze'; c.t = 0; }
        break;
      case 'squeeze':
        if (c.t > 0.28) {
          c.phase = 'raising'; c.t = 0;
          // A weaker machine may let go partway through the carry.
          c.slipAt = this.rand() < (1 - c.strength) * 2.0 ? 0.6 + this.rand() * 1.6 : -1;
        }
        break;
      case 'raising': {
        const dist = HEAD.top - c.y;
        c.vy = clamp(dist * 3 + 0.3, 0.4, 2.5) * TUNE.drop;
        if (dist <= 0.02) { c.y = HEAD.top; c.vy = 0; c.phase = 'carry'; c.t = 0; c.goal = { x: GANTRY.startX, z: GANTRY.startZ }; }
        break;
      }
      case 'carry': {
        auto = true;
        const g = c.goal;
        const dx = g.x - c.x, dz = g.z - c.z, d = Math.hypot(dx, dz);
        const sp = clamp(d * 1.5, 0, 2.8);
        wantX = d > 1e-3 ? (dx / d) * sp : 0;
        wantZ = d > 1e-3 ? (dz / d) * sp : 0;
        if (c.slipAt >= 0 && !c.slipped && c.t > c.slipAt) {
          c.slipped = true;
          c.phiTarget = c.phi + 0.12 + this.rand() * 0.22;
          c.phiRate = 1.4;
        }
        if (d < 0.05 && Math.hypot(c.vx, c.vz) < 0.2) {
          c.phase = 'releasing'; c.t = 0;
          c.phiTarget = OPEN.wide; c.phiRate = 2.2;
        }
        break;
      }
      case 'releasing': {
        auto = true;
        // A toy can stay wedged between the open prongs. Open fully, shake the carriage a little, and if it
        // is still there after a few seconds give it a firm shove down, so the round never hangs.
        const stuck = c.t > 0.9 ? this.heldToys() : [];
        if (stuck.length) {
          c.phiTarget = OPEN.wide; c.phiRate = 2.2;
          wantX = Math.sin(c.t * 22) * 0.9;
          if (c.t > 2.5 && !c.shoved) {
            c.shoved = true;
            for (const b of stuck) { b.velocity.y = Math.min(b.velocity.y, -3.5); b.wakeUp(); }
          }
        }
        if (c.t > 1.15 && (!stuck.length || c.t > 5)) { c.shoved = false; c.phase = 'idle'; c.t = 0; }
        break;
      }
      default: break;
    }

    // Real claws lift with less force than they grip with, so a weaker grip creeps open while it carries.
    if (c.phase === 'raising' || c.phase === 'carry') c.phiTarget = Math.min(0.9, c.phiTarget + (1 - c.strength) * 0.05 * dt);

    // The gantry motors speed up and slow down at a limited rate.
    const vmax = auto ? 3.6 : 3.3;
    const acc = auto ? 13 : 15;
    const dec = auto ? 17 : 24;
    const tvx = c.phase === 'idle' || auto ? (auto ? wantX : wantX * vmax) : 0;
    const tvz = c.phase === 'idle' || auto ? (auto ? wantZ : wantZ * vmax) : 0;
    const prevVx = c.vx, prevVz = c.vz;
    const slew = (v, t) => {
      const a = Math.abs(t) > Math.abs(v) || Math.sign(t) !== Math.sign(v) && t !== 0 ? acc : dec;
      const dv = t - v;
      return Math.abs(dv) <= a * dt ? t : v + Math.sign(dv) * a * dt;
    };
    c.vx = slew(c.vx, tvx);
    c.vz = slew(c.vz, tvz);
    c.x += c.vx * dt;
    c.z += c.vz * dt;
    // Hitting the end of the rail jolts the claw.
    if (c.x < GANTRY.xMin) { c.x = GANTRY.xMin; c.vx = Math.max(0, c.vx); }
    if (c.x > GANTRY.xMax) { c.x = GANTRY.xMax; c.vx = Math.min(0, c.vx); }
    if (c.z < GANTRY.zMin) { c.z = GANTRY.zMin; c.vz = Math.max(0, c.vz); }
    if (c.z > GANTRY.zMax) { c.z = GANTRY.zMax; c.vz = Math.min(0, c.vz); }
    c.y += c.vy * dt;

    // Cable pendulum. Faster acceleration of the carriage tips the claw back; it then rocks and settles.
    // The cable that matters for swing is short, because the claw is held in a guide, so the length is fixed.
    const ax = (c.vx - prevVx) / dt, az = (c.vz - prevVz) / dt;
    const L = SWING.len, k = SWING.kick;
    const damp = SWING.damp * (c.phase === 'lowering' || c.phase === 'settle' || c.phase === 'closing' || c.phase === 'squeeze' ? 3 : 1);
    c.wx += (-(SWING.g / L) * c.thx - damp * c.wx - (k * ax) / L) * dt;
    c.wz += (-(SWING.g / L) * c.thz - damp * c.wz - (k * az) / L) * dt;
    c.thx = clamp(c.thx + c.wx * dt, -0.3, 0.3);
    c.thz = clamp(c.thz + c.wz * dt, -0.3, 0.3);
    // A slow twist about the cable, set off by moving, and a little idle sway.
    const spd = Math.hypot(c.vx, c.vz);
    c.wyaw += (-6 * c.yaw - 0.9 * c.wyaw + (c.vx * 0.05 - c.vz * 0.03) * Math.sin(this.time * 1.7) * spd) * dt;
    c.yaw = clamp(c.yaw + c.wyaw * dt, -0.5, 0.5);

    // Prongs open and close at a set rate.
    const dphi = c.phiTarget - c.phi;
    const step = c.phiRate * dt;
    c.phi = Math.abs(dphi) <= step ? c.phiTarget : c.phi + Math.sign(dphi) * step;
  }

  // The plushes roll over. Read their world-space collision spheres to find the pile surface.
  pileSurface(x, z, radius = 0) {
    const centre = new Vec3();
    let top = 0;
    for (const p of this.prizes) {
      if (p.collected) continue;
      const body = p.body;
      for (let i = 0; i < body.shapes.length; i++) {
        body.pointToWorldFrame(body.shapeOffsets[i], centre);
        const r = body.shapes[i].radius;
        const distance = Math.max(0, Math.hypot(centre.x - x, centre.z - z) - radius);
        if (distance < r) top = Math.max(top, centre.y + Math.sqrt(r * r - distance * distance));
      }
    }
    return top;
  }

  stopHeight() {
    const { x, z } = this.claw.headPos;
    return clamp(this.pileSurface(x, z, 0.45) + TIP_DEPTH - 1, HEAD.minY, HEAD.top);
  }

  // Works out where the head and prongs should be and gives the bodies the velocity to get there.
  placeClaw(dt) {
    const c = this.claw;
    const L = SWING.len * 1.4;
    let hx = c.x + Math.sin(c.thx) * L, hz = c.z + Math.sin(c.thz) * L;
    const hy = c.y - (1 - Math.cos(Math.hypot(c.thx, c.thz))) * L;
    // Nothing the claw does may carry the prongs through the glass.
    const rr = reach(c.phi);
    const cx = clamp(hx, DIM.xMin + rr, DIM.xMax - rr), cz = clamp(hz, DIM.zMin + rr, DIM.zMax - rr);
    c.headPos.set(cx, hy, cz);
    // Tilt: the head hangs below the carriage, so when it swings out to one side its top leans back toward the cable.
    const qt = new Quaternion();
    qt.setFromEuler(-c.thz, c.yaw, c.thx, 'YXZ');
    c.headQuat.copy(qt);
    this.targets = [[this.hub, c.headPos.clone(), qt.clone()]];
    for (const p of this.prongs) {
      const yawQ = new Quaternion(); yawQ.setFromAxisAngle(new Vec3(0, 1, 0), p.yaw);
      const rz = new Quaternion(); rz.setFromAxisAngle(new Vec3(0, 0, 1), c.phi);
      const local = yawQ.vmult(new Vec3(HEAD.hinge, -0.05 * CLAW_K, 0));
      const hinge = qt.vmult(local);
      const q = qt.mult(yawQ).mult(rz);
      const pos = new Vec3(cx + hinge.x, hy + hinge.y, cz + hinge.z);
      p.pos.copy(pos); p.quat.copy(q);
      this.targets.push([p.body, pos, q]);
    }
    if (dt > 0) {
      for (const [body, pos, q] of this.targets) {
        body.velocity.set((pos.x - body.position.x) / dt, (pos.y - body.position.y) / dt, (pos.z - body.position.z) / dt);
        // angular velocity from the quaternion difference
        const inv = new Quaternion(body.quaternion.x, body.quaternion.y, body.quaternion.z, body.quaternion.w).inverse();
        const d = q.mult(inv);
        if (d.w < 0) { d.x = -d.x; d.y = -d.y; d.z = -d.z; d.w = -d.w; }
        const s = Math.sqrt(1 - d.w * d.w);
        const a = 2 * Math.atan2(s, d.w);
        if (s < 1e-6) body.angularVelocity.set(0, 0, 0);
        else body.angularVelocity.set((d.x / s) * a / dt, (d.y / s) * a / dt, (d.z / s) * a / dt);
      }
    } else {
      for (const [body, pos, q] of this.targets) { body.position.copy(pos); body.quaternion.copy(q); }
    }
  }
  snapClaw() {
    for (const [body, pos, q] of this.targets) { body.position.copy(pos); body.quaternion.copy(q); }
  }

  // Toys still sitting between or just under the prongs.
  heldToys() {
    const c = this.claw, out = [];
    for (const p of this.prizes) {
      if (p.collected) continue;
      const b = p.body.position;
      if (Math.hypot(b.x - c.x, b.z - c.z) < 1.0 && b.y > c.y - TIP_DEPTH - 0.9 && b.y < c.y + 0.3) out.push(p.body);
    }
    return out;
  }

  checkPrizes() {
    for (const p of this.prizes) {
      if (p.collected) continue;
      const b = p.body.position;
      if (!Number.isFinite(b.x + b.y + b.z)) { this.reset(p); continue; }
      // A toy that ends up resting in the chute area without falling through goes back on the pile.
      if (b.x < CHUTE.x1 - 0.1 && b.z > CHUTE.z0 + 0.1 && b.y > 0.3 && b.y < 3 && p.body.velocity.length() < 0.35 && this.claw.phase !== 'carry' && this.claw.phase !== 'releasing') {
        p.stuck = (p.stuck || 0) + this.fixed;
        if (p.stuck > 1.0) { p.stuck = 0; this.reset(p); continue; }
      } else p.stuck = 0;
      if (b.y < -0.4 && b.x > CHUTE.x0 && b.x < CHUTE.x1 && b.z > CHUTE.z0 && b.z < CHUTE.z1) {
        p.collected = true;
        this.events.push({ type: 'prize', prize: p });
      } else if (b.y < -4.5 || b.y > 14 || Math.abs(b.x) > 6 || Math.abs(b.z) > 6) {
        this.reset(p);
      }
    }
  }
  // A toy that somehow left the box goes back on top of the pile.
  reset(p) {
    p.body.position.set(0.4 + this.rand() * 1.2, 4.2, -1.2 + this.rand() * 1.5);
    p.body.velocity.setZero(); p.body.angularVelocity.setZero();
    p.body.quaternion.set(0, 0, 0, 1);
  }

  remove(p) {
    this.world.removeBody(p.body);
    this.prizes = this.prizes.filter((x) => x !== p);
  }
  // Keeps the machine stocked. Returns the new toy so the scene can draw it.
  restock() {
    // With a daily stock there is nothing to top up. What is won stays out until tomorrow.
    if (this.stock) return null;
    const live = this.prizes.filter((p) => !p.collected).length;
    if (live < this.count) return this.spawn(live);
    return null;
  }
}

export { ang };
