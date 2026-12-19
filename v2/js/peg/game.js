// The spin-and-grab machine, without any graphics. A wheel of pegs turns past an arm. The player presses STOP,
// the wheel slows down, and a moment later the arm reaches down at a fixed spot. If a peg is under it the
// prize on that peg comes off. If there is a gap, the arm finds nothing. tests/peg.test.js plays it thousands of times.
//
// Angles are in radians. Peg i sits at (angle + i * PITCH) round the wheel, and the arm is at 0, in front.

export const PEGS = 12;
export const TAU = Math.PI * 2;
export const PITCH = TAU / PEGS;
// How much of its slot each tier's peg fills. The rarer the prize, the thinner the peg that holds it,
// so it is harder to touch. Together the pegs cover a little under half of the wheel.
export const TOOTH = { common: 0.52, uncommon: 0.44, rare: 0.34, legend: 0.24 };
// What hangs on the wheel each round. Twelve pegs, with the rare ones in the minority.
export const MIX = { legend: 1, rare: 2, uncommon: 3, common: 6 };
const SPECIES = { rare: ['unicorn'], uncommon: ['tiger', 'octopus'], common: ['panda', 'fox', 'rabbit'] };
const ALL = ['panda', 'fox', 'tiger', 'rabbit', 'octopus', 'unicorn'];

export const TIMING = { delay: 0.35, reach: 0.8, pickup: 1.5, retract: 1.0, maxSpin: 20 };
// The arm touches down this long after STOP is pressed.
export const CONTACT = TIMING.delay + TIMING.reach;

export const wrap = (a) => { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; };

// A fresh wheel. Which prize hangs where is shuffled every round.
export function makeWheel(rand = Math.random) {
  const list = [];
  for (const [tier, n] of Object.entries(MIX)) {
    for (let k = 0; k < n; k++) {
      const pool = tier === 'legend' ? ALL : SPECIES[tier];
      list.push({ tier, species: pool[Math.floor(rand() * pool.length)], variant: tier === 'legend' ? 0 : Math.floor(rand() * 3), golden: tier === 'legend', width: TOOTH[tier] });
    }
  }
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list.map((p, i) => ({ ...p, index: i }));
}

export class PegGame {
  constructor(wheel, rand = Math.random, opts = {}) {
    this.rand = rand;
    this.pegs = wheel;
    this.angle = opts.angle ?? rand() * TAU;
    this.dir = opts.dir ?? (rand() < 0.5 ? 1 : -1);
    this.base = 1.35 + rand() * 0.8;            // radians a second
    this.omega = this.dir * this.base;
    this.phase = 'spin';                          // spin, brake, pickup, retract, done
    this.t = 0;                                   // time in the current phase
    this.clock = 0;
    this.arm = 0;                                 // 0 up, 1 touching down
    this.k = 0;
    this.result = null;
    this.events = [];
  }

  // The angle of peg i as seen from the arm. Zero means it is right under it.
  offset(i) { return wrap(this.angle + i * PITCH); }
  // The peg under the arm, or -1 when the arm is over a gap.
  under() {
    let best = -1, bestD = Infinity;
    for (let i = 0; i < PEGS; i++) {
      const d = Math.abs(this.offset(i));
      if (d < bestD) { bestD = d; best = i; }
    }
    return bestD <= this.pegs[best].width * PITCH / 2 ? best : -1;
  }

  stop() {
    if (this.phase !== 'spin') return false;
    this.phase = 'brake'; this.t = 0;
    this.k = 2.0 + this.rand() * 1.2;             // how hard the brake bites varies a little each time
    this.events.push({ type: 'stop' });
    return true;
  }
  takeEvents() { const e = this.events; this.events = []; return e; }

  step(dt) {
    this.clock += dt; this.t += dt;
    const before = Math.floor((-this.dir * this.angle) / PITCH);
    if (this.phase === 'spin') {
      // The wheel never turns at quite the same speed, which makes it harder to time.
      // it speeds up from a slow turn when the coin goes in
      const ramp = Math.min(1, 0.3 + this.clock * 0.5);
      this.omega = this.dir * this.base * ramp * (1 + 0.22 * Math.sin(this.clock * 0.9) + 0.1 * Math.sin(this.clock * 2.3 + 1));
      if (this.t >= TIMING.maxSpin) this.stop();
    } else if (this.phase === 'brake') {
      this.omega *= Math.exp(-this.k * dt);
      if (Math.abs(this.omega) < 0.015) this.omega = 0;
      this.arm = Math.min(1, Math.max(0, (this.t - TIMING.delay) / TIMING.reach));
      if (this.t >= CONTACT) {
        const i = this.under();
        this.result = { hit: i >= 0, index: i, prize: i >= 0 ? this.pegs[i] : null, margin: i >= 0 ? this.pegs[i].width * PITCH / 2 - Math.abs(this.offset(i)) : 0 };
        this.arm = 1;
        this.events.push({ type: this.result.hit ? 'hit' : 'miss', index: i });
        this.phase = this.result.hit ? 'pickup' : 'retract'; this.t = 0;
        this.omega *= 0.25;
      }
    } else if (this.phase === 'pickup') {
      this.omega = 0;
      if (this.t >= TIMING.pickup) { this.phase = 'done'; this.events.push({ type: 'end', result: this.result }); }
    } else if (this.phase === 'retract') {
      this.omega *= Math.exp(-4 * dt);
      this.arm = Math.max(0, 1 - this.t / TIMING.retract);
      if (this.t >= TIMING.retract) { this.phase = 'done'; this.events.push({ type: 'end', result: this.result }); }
    }
    this.angle = wrap(this.angle + this.omega * dt);
    // A tick each time a peg passes the arm.
    const after = Math.floor((-this.dir * this.angle) / PITCH);
    if (after !== before && this.omega !== 0) this.events.push({ type: 'tick', speed: Math.abs(this.omega) });
  }
}
