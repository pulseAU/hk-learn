// Plays the claw machine physics thousands of steps at a time and checks it behaves.
import { ClawSim, DIM, CHUTE, GANTRY, PRONG_PTS } from '../js/claw/sim.js';
import { makeStock, daySeed, remaining, TIERS, STOCK_SIZE } from '../js/claw/stock.js';

let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };

// Steers the claw over a point the way a player would, by holding a direction until it is close.
function moveTo(sim, x, z, maxSecs = 12) {
  const dt = 1 / 60;
  for (let t = 0; t < maxSecs; t += dt) {
    const c = sim.claw;
    const dx = x - c.x, dz = z - c.z;
    sim.setInput(Math.abs(dx) < 0.05 ? 0 : Math.sign(dx), Math.abs(dz) < 0.05 ? 0 : Math.sign(dz));
    sim.advance(dt);
    if (Math.abs(dx) < 0.07 && Math.abs(dz) < 0.07) break;
  }
  sim.setInput(0, 0);
  // wait for the swing to die down a bit, as a patient player would
  for (let t = 0; t < 1.2; t += 1 / 60) sim.advance(1 / 60);
}

function play(sim, tx, tz) {
  moveTo(sim, tx, tz);
  check(sim.drop(), 'the claw should accept a drop when idle');
  let secs = 0, won = 0;
  while (secs < 60) {
    sim.advance(1 / 60);
    secs += 1 / 60;
    for (const e of sim.takeEvents()) {
      if (e.type === 'prize') won++;
      if (e.type === 'round-end') {
        check(sim.heldToys().length === 0, 'no toy should still be stuck in the claw when the round ends');
        return { won, secs };
      }
    }
  }
  check(false, 'a round should finish within a minute');
  return { won, secs };
}

const t0 = Date.now();
const sim = new ClawSim(7);

// 1. The pile settles inside the box and nothing is NaN.
for (const p of sim.prizes) {
  const b = p.body.position;
  check(Number.isFinite(b.x + b.y + b.z), 'toy position should be a number');
  check(b.y > -0.3 && b.y < 6 && b.x > DIM.xMin - 0.2 && b.x < DIM.xMax + 0.2 && b.z > DIM.zMin - 0.2 && b.z < DIM.zMax + 0.2, `toy should rest inside the box, got ${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)}`);
  check(!(b.x < CHUTE.x1 && b.z > CHUTE.z0 && b.y < 0.1), 'no toy should start in the chute');
}
const restHeights = sim.prizes.map((p) => p.body.position.y);
check(Math.max(...restHeights) < 4.2, 'the pile should not be taller than the claw reach');

// A tilted toy has a lower drop surface than the same toy standing up.
{
  const s = new ClawSim(5, { count: 0 });
  const plush = s.spawn(0, 'panda', 0);
  plush.body.position.set(0, 1, 0);
  plush.body.quaternion.setFromEuler(0, 0, 0);
  const upright = s.pileSurface(0, 0, 0.45);
  plush.body.quaternion.setFromEuler(0, 0, Math.PI / 2);
  check(upright - s.pileSurface(0, 0, 0.45) > 0.35, 'the drop surface should follow the actual orientation of the toy');
  check(s.pileSurface(3, -2) === 0, 'the aim should show floor height when nothing is underneath');
  plush.collected = true;
  check(s.pileSurface(0, 0) === 0, 'collected toys should be ignored when aiming');
}
{
  const s = new ClawSim(2, { count: 0 });
  const r = play(s, 1.5, -1.5);
  check(r.won === 0 && r.secs < 12.5, 'an empty drop should resolve promptly with no prize');
  check(s.canDrop(), 'the machine should be ready again after releasing');
}

// 2. The claw swings and settles.
{
  const s = new ClawSim(3);
  const c = s.claw;
  s.setInput(1, 0);
  for (let i = 0; i < 90; i++) s.advance(1 / 60);
  s.setInput(0, 0);
  let peak = 0;
  for (let i = 0; i < 60; i++) { s.advance(1 / 60); peak = Math.max(peak, Math.abs(c.thx)); }
  check(peak > 0.05, `the claw should swing after stopping, peak ${peak.toFixed(3)}`);
  for (let i = 0; i < 60 * 8; i++) s.advance(1 / 60);
  check(Math.abs(c.thx) < 0.02, `the swing should settle, was ${c.thx.toFixed(3)}`);
  check(c.x <= GANTRY.xMax + 1e-6 && c.x > 1, 'the gantry should stop at the rail');
}

// 2b. The claw lags behind the carriage and leans back toward the cable, whichever way it moves.
for (const [ix, iz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
  const s = new ClawSim(5);
  const c = s.claw;
  c.x = 0; c.z = 0;   // start mid rail so it is not stopped by the end
  s.setInput(ix, iz);
  for (let i = 0; i < 30; i++) { s.advance(1 / 60); }
  const lagX = c.headPos.x - c.x, lagZ = c.headPos.z - c.z;
  const up = c.headQuat.vmult(new (c.headPos.constructor)(0, 1, 0));
  check(lagX * ix <= 0.001 && lagZ * iz <= 0.001, `moving (${ix},${iz}) the head should trail the carriage, lag ${lagX.toFixed(3)},${lagZ.toFixed(3)}`);
  check(Math.abs(lagX) + Math.abs(lagZ) > 0.02, 'the head should visibly trail');
  check(up.x * lagX <= 0.0001 && up.z * lagZ <= 0.0001 && Math.abs(up.x) + Math.abs(up.z) > 0.01, `the top of the head should lean back toward the cable, up ${up.x.toFixed(3)},${up.z.toFixed(3)} lag ${lagX.toFixed(3)},${lagZ.toFixed(3)}`);
}

// 2c. The prongs never leave the glass box, even when the claw is flung to every corner and dropped there.
{
  const s = new ClawSim(11);
  const c = s.claw;
  let outside = 0, worst = 0;
  for (const [ix, iz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    s.setInput(ix, iz);
    for (let i = 0; i < 60 * 3; i++) s.advance(1 / 60);
    s.setInput(0, 0);
    s.drop();
    for (let i = 0; i < 60 * 40 && !(c.phase === 'idle' && i > 60); i++) {
      s.advance(1 / 60);
      for (const p of s.prongs) {
        const q = p.body.position;
        // check each point along the prong
        for (const [px, py] of PRONG_PTS) {
          const v = p.body.quaternion.vmult(new (q.constructor)(px, py, 0));
          const X = q.x + v.x, Z = q.z + v.z;
          const over = Math.max(DIM.xMin - X, X - DIM.xMax, DIM.zMin - Z, Z - DIM.zMax);
          if (over > worst) worst = over;
          if (over > 0.02) outside++;
        }
      }
      s.takeEvents();
    }
  }
  check(outside === 0, `the prongs should stay inside the glass, worst overshoot ${worst.toFixed(3)}`);
}

// 3. Aim at toys and see how often the claw brings one home.
let plays = 0, wins = 0, lifted = 0, longest = 0;
const trials = Number(process.env.CLAW_TRIALS || 24);
for (let k = 0; k < trials; k++) {
  const s = new ClawSim(100 + k);
  // aim at the top toy that is not in the way of the chute
  const live = s.prizes.filter((p) => !(p.body.position.x < CHUTE.x1 + 0.8 && p.body.position.z > CHUTE.z0 - 0.8));
  live.sort((a, b) => b.body.position.y - a.body.position.y);
  const target = live[0];
  const tx = Math.min(GANTRY.xMax, Math.max(GANTRY.xMin, target.body.position.x));
  const tz = Math.min(GANTRY.zMax, Math.max(GANTRY.zMin, target.body.position.z));
  // A real player is never exact, so be off by up to half a toy width.
  const jitter = (k % 5) * 0.14;
  const r = play(s, tx + (k % 2 ? jitter : -jitter), tz + (k % 3 ? jitter * 0.6 : -jitter * 0.6));
  plays++; wins += r.won ? 1 : 0; longest = Math.max(longest, r.secs);
  const hi = Math.max(...s.prizes.map((p) => p.body.position.y));
  check(Number.isFinite(hi) && hi < 14, 'no toy should fly out of the machine');
  for (const p of s.prizes) {
    const b = p.body.position;
    check(Number.isFinite(b.x + b.y + b.z), 'toy position should stay a number');
  }
  if (target.collected) lifted++;
}
const rate = wins / plays;
console.log(`claw plays ${plays}, toys won ${wins} (${Math.round(rate * 100)}%), aimed toy won ${lifted}, longest round ${longest.toFixed(1)}s, ${((Date.now() - t0) / 1000).toFixed(1)}s to run`);
check(longest < 12.5, 'the claw should finish an aimed round within 12.5 simulated seconds');
check(rate >= 0.2, `a careful player should win sometimes, won ${Math.round(rate * 100)}%`);
check(rate <= 0.75, `it should not be too easy, won ${Math.round(rate * 100)}%`);

// 4. The daily stock is a pyramid, is the same all day, and what was won stays out.
{
  const st = makeStock(daySeed('2026-12-18'));
  const count = (id) => st.filter((x) => x.tier === id).length;
  check(st.length === STOCK_SIZE && TIERS.every((t) => count(t.id) === t.stock), 'the stock follows the pyramid');
  check(count('legend') < count('rare') && count('rare') < count('uncommon') && count('uncommon') < count('common'), 'rarer tiers have fewer toys');
  check(JSON.stringify(makeStock(daySeed('2026-12-18'))) === JSON.stringify(st), 'the same day gives the same stock');
  check(JSON.stringify(makeStock(daySeed('2026-12-19'))) !== JSON.stringify(st), 'another day gives different stock');
  check(st[st.length - 1].golden, 'the golden plush is dropped last, so it lands on top');
  const s = new ClawSim(daySeed('2026-12-18'), { stock: st, taken: [3, 4, 5] });
  check(s.prizes.length === STOCK_SIZE - 3 && !s.prizes.some((p) => [3, 4, 5].includes(p.stockId)), 'toys already won today are not in the machine');
  check(s.restock() === null, 'a won toy is not replaced until tomorrow');
  const rem = remaining(st, [3, 4, 5]);
  check(Object.values(rem).reduce((a, b) => a + b, 0) === STOCK_SIZE - 3, 'the remaining count matches');
  check(s.prizes.filter((p) => p.golden).length === 1 && s.prizes.filter((p) => p.tier === 'rare').length === 4, 'the golden plush and the rare ones are in the machine');
  const inChute = s.prizes.filter((p) => p.body.position.x < CHUTE.x1 && p.body.position.z > CHUTE.z0);
  check(inChute.length === 0, 'nothing rests in the prize chute area');
}

// 5. Plays aimed near the chute never leave toys sitting in the prize area.
{
  const s = new ClawSim(21);
  for (let k = 0; k < 12; k++) {
    const live = s.prizes.filter((p) => !p.collected).sort((a, b) => Math.hypot(a.body.position.x - CHUTE.cx, a.body.position.z - CHUTE.cz) - Math.hypot(b.body.position.x - CHUTE.cx, b.body.position.z - CHUTE.cz));
    const t = live[k % 3].body.position;
    play(s, Math.max(-2.5, Math.min(2.5, t.x)), Math.max(-1.9, Math.min(1.9, t.z)));
    for (const p of s.prizes.filter((q) => q.collected)) s.remove(p);
    s.restock();
  }
  for (let i = 0; i < 240; i++) s.advance(1 / 60);
  const stuck = s.prizes.filter((p) => !p.collected && p.body.position.x < CHUTE.x1 - 0.1 && p.body.position.z > CHUTE.z0 + 0.1);
  check(stuck.length === 0, `no toy should be left in the prize area, found ${stuck.length}`);
}

console.log(fails ? `${fails} claw check(s) failed` : 'Claw checks passed.');
process.exit(fails ? 1 : 0);
