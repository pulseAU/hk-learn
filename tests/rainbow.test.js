import assert from 'node:assert/strict';
import { rollPlush, BOARD, CIRCLES, CIRCLE_R, COIN_R, LINE, RAINBOWS, RAINBOW_R, ZONES, judge, sigmaAt, SIGMA_MIN, SIGMA_MAX, throwToken, PRIZE_OF } from '../js/rainbow/game.js';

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
assert(sigmaAt(0) >= SIGMA_MIN - 1e-9 && sigmaAt(0.85) <= SIGMA_MAX + 1e-9);

// how often does each kind of player win, aiming at the best spot of each band?
function rate(sigma, aimAt, n = 40000) {
  const counts = {};
  for (let i = 0; i < n; i++) {
    const rb = RAINBOWS[i % RAINBOWS.length];
    const aim = { x: rb.x, y: rb.y - aimAt };
    const r = judge(...Object.values(throwToken(aim, sigma, rand).final));
    counts[r.zone] = (counts[r.zone] || 0) + 1;
  }
  return Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, +(100 * v / n).toFixed(1)]));
}
const best = { red: rate(SIGMA_MIN, 9.55), yellow: rate(SIGMA_MIN, 6.55), green: rate(SIGMA_MIN, 3.75), blue: rate(SIGMA_MIN, 1.18) };
const average = { red: rate(1.4, 9.55), yellow: rate(1.4, 6.55), green: rate(1.4, 3.75), blue: rate(1.4, 1.18) };
console.log('careful aim (ring at its smallest)', JSON.stringify(best));
console.log('average timing', JSON.stringify(average));
assert(best.red.red > 35 && best.red.red < 80, 'a careful throw at red wins often');
assert(best.yellow.yellow < best.red.red && best.green.green < best.yellow.yellow && best.blue.blue < best.green.green, 'harder bands win less often');
assert(best.blue.blue > 1 && best.blue.blue < 20, 'blue is hard but possible');
assert(average.red.red < best.red.red && average.blue.blue < best.blue.blue, 'sloppy timing does worse');

// a random throw anywhere on the board
let any = 0, n = 30000;
for (let i = 0; i < n; i++) {
  const aim = { x: rand() * BOARD.w, y: rand() * BOARD.h };
  const r = judge(...Object.values(throwToken(aim, 2.6, rand).final));
  if (PRIZE_OF(r.zone)) any++;
}
console.log('random throw wins', (100 * any / n).toFixed(1) + '%');
assert(any / n > 0.03 && any / n < 0.2, 'a random throw wins a few times in a hundred');
console.log('Rainbow checks passed.');

let golden = 0; const species = new Set();
for (let i = 0; i < 4000; i++) { const p = rollPlush('rare', rand); if (p.golden) golden++; species.add(p.species); }
assert(golden > 800 && golden < 1200, 'about a quarter of blue prizes are golden');
assert.equal(rollPlush('common', rand).golden, false);
console.log('Rainbow prizes passed.');
