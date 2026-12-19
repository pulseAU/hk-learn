import assert from 'node:assert/strict';
import { rollPlush, BOARD, CIRCLES, CIRCLE_R, COIN_R, LINE, RAINBOWS, RAINBOW_R, ZONES, judge, PRIZE_OF, START, V_MIN, V_MAX, ELEV_MIN, ELEV_MAX, ELEV_DEFAULT, aimFor, simulate, release, scatterOf, powerOf, speedOf } from '../js/rainbow/game.js';

// seeded random numbers, so the test is repeatable
let seed = 12345;
const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

// geometry: the middle of every band wins, the black line loses
const r0 = RAINBOWS[0];
for (const z of ZONES) {
  const mid = z.id === 'blue' ? 1.18 : (z.inner + z.outer) / 2;
  assert.equal(judge(r0.x, r0.y - mid).zone, z.id, `${z.id} should win in the middle`);
}
const edge = ZONES[2].inner; // between green and yellow
assert.equal(judge(r0.x, r0.y - edge).zone, 'line', 'on the line between bands loses');
assert.equal(judge(r0.x, r0.y - (edge - COIN_R + 0.02)).zone, 'line', 'touching the line from the inside loses');
assert.equal(judge(r0.x + 0.1, r0.y + 0.2).zone, 'line', 'on the base line loses');
assert.equal(judge(25, 21.5).zone, 'none');
assert.equal(judge(25, 60).zone, 'none', 'off the board is a miss');
for (const z of ZONES) assert(z.outer - z.inner > 2 * COIN_R + 2 * LINE, `${z.id} band must be wider than the token`);
for (const [i, a] of RAINBOWS.entries()) for (const b of RAINBOWS.slice(i + 1)) assert(Math.hypot(a.x - b.x, a.y - b.y) > 0.1);
for (const r of RAINBOWS) assert(r.x - RAINBOW_R >= -0.5 && r.x + RAINBOW_R <= BOARD.w + 0.5, 'rainbows fit the board');
const c0 = CIRCLES[0];
assert.equal(judge(c0.x, c0.y).zone, 'circle');
assert.equal(judge(c0.x + CIRCLE_R - COIN_R, c0.y).zone, 'line');

// the throw. Harder throws go further, and the same pull always gives the same result when nothing is random
assert(START.y > BOARD.h + 15, 'you stand well back from the board');
const mk = (v, elev = ELEV_DEFAULT, yaw = 0) => simulate({ yaw, elev, v });
assert(mk(150).land.y > mk(200).land.y, 'a harder throw lands further away');
assert(mk(150).final.y < mk(150).land.y, 'the token slides on after it lands');
assert(mk(200).final.y > mk(200).land.y - 1, 'a hard throw bounces off the back wall');
assert(mk(130).land.y - mk(130).final.y > 10, 'the acrylic is slippery, so the token glides a good way');
assert(mk(130).time > mk(130).land.t + 0.15, 'the slide takes a visible moment');
assert.deepEqual(mk(180).final, mk(180).final, 'no randomness without a random function');
assert(simulate({ yaw: 0.1, elev: ELEV_DEFAULT, v: 180 }).final.x > START.x, 'a positive yaw sends it to the right');
assert(mk(180, ELEV_MAX).time > mk(180, ELEV_MIN).time, 'a high lob stays in the air longer');
const lowSlide = mk(125, ELEV_MIN).land.y - mk(125, ELEV_MIN).final.y;
const highSlide = mk(125, ELEV_MAX).land.y - mk(125, ELEV_MAX).final.y;
assert(highSlide < lowSlide, 'a high lob slides less than a flat throw');
assert(Math.abs(powerOf(speedOf(0.4)) - 0.4) < 1e-9 && speedOf(0) === V_MIN && speedOf(1) === V_MAX);
// the guide: aimFor finds a throw that comes to rest where you want
for (const target of [{ x: 25, y: 30 }, { x: 11.9, y: 22 }, { x: 38, y: 12 }]) {
  for (const e of [ELEV_DEFAULT, ELEV_MAX * 0.8, ELEV_MAX * 0.95]) {
    const a = aimFor(target, e), f = simulate(a).final;
    assert(Math.hypot(f.x - target.x, f.y - target.y) < 0.8, `aimFor reaches ${JSON.stringify(target)} at ${(e * 57.3).toFixed(0)} deg, got ${f.x.toFixed(2)},${f.y.toFixed(2)}`);
    assert(a.v >= V_MIN && a.v <= V_MAX, 'the throw is within the power range');
  }
}
const sc = scatterOf(aimFor({ x: 25, y: 25 }));
assert(sc.r > 0.7 && sc.r < 3, `the aiming ring has a sensible size (${sc.r.toFixed(2)})`);
// a token that goes off the back is stopped by the wall, not lost
const far = simulate({ yaw: 0, elev: ELEV_DEFAULT, v: V_MAX });
assert(far.final.y >= 0.5 && far.final.x >= 0.5 && far.final.x <= BOARD.w - 0.5);
// a token that drops short of the board stays on the apron and loses
const short = simulate({ yaw: 0, elev: ELEV_DEFAULT, v: V_MIN });
assert.equal(judge(short.final.x, short.final.y).zone, 'none');

// how often does each kind of player win, throwing at the best spot of each band with a steady hand?
function rate(aimAt, elev, n = 260) {
  const counts = {};
  for (let i = 0; i < n; i++) {
    const rb = RAINBOWS[i % RAINBOWS.length];
    const a = aimFor({ x: rb.x, y: rb.y - aimAt }, elev);
    const f = simulate(release(a, rand), rand).final;
    const r = judge(f.x, f.y);
    counts[r.zone] = (counts[r.zone] || 0) + 1;
  }
  return Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, +(100 * v / n).toFixed(1)]));
}
const el = (d) => (d * Math.PI) / 180;
const best = { red: rate(9.55, el(45)), yellow: rate(6.55, el(45)), green: rate(3.75, el(45)), blue: rate(1.18, el(45)) };
console.log('exact aim, high lob', JSON.stringify({ red: best.red.red, yellow: best.yellow.yellow, green: best.green.green, blue: best.blue.blue }));
assert(best.red.red > 15 && best.red.red < 70, 'a good throw at red wins fairly often');
assert(best.yellow.yellow < best.red.red + 8 && best.green.green < best.yellow.yellow + 8 && best.blue.blue < best.green.green + 4, 'narrower bands win less often');
assert(best.blue.blue >= 1 && best.blue.blue < 20, 'blue is hard but possible');
const flat = rate(6.55, el(15)).yellow;
console.log('exact aim, flat throw at yellow', flat);
assert(flat < best.yellow.yellow + 6, 'a flat throw is no easier than a lob');

// a throw at a random spot, with no aiming at all
let any = 0, n = 2500;
for (let i = 0; i < n; i++) {
  const t = { x: 3 + rand() * (BOARD.w - 6), y: 5 + rand() * (BOARD.h - 10) };
  const f = simulate(release(aimFor(t, ELEV_DEFAULT), rand), rand).final;
  if (PRIZE_OF(judge(f.x, f.y).zone)) any++;
}
console.log('random target wins', (100 * any / n).toFixed(1) + '%');
assert(any / n > 0.03 && any / n < 0.25, 'a random throw wins a few times in a hundred');
console.log('Rainbow checks passed.');

let golden = 0; const species = new Set();
for (let i = 0; i < 4000; i++) { const p = rollPlush('rare', rand); if (p.golden) golden++; species.add(p.species); }
assert(golden > 800 && golden < 1200, 'about a quarter of blue prizes are golden');
assert.equal(rollPlush('common', rand).golden, false);
console.log('Rainbow prizes passed.');
