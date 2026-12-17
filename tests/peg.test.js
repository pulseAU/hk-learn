// Plays the spin-and-grab machine many times at random moments and checks the odds feel right.
import { PegGame, makeWheel, PEGS, MIX, TOOTH, PITCH, CONTACT } from '../js/peg/game.js';
import { rng } from '../js/claw/sim.js';

let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };

// A wheel has the right mix, and the prizes are shuffled each time.
{
  const r = rng(5);
  const w = makeWheel(r);
  check(w.length === PEGS, 'twelve pegs');
  for (const [tier, n] of Object.entries(MIX)) check(w.filter((p) => p.tier === tier).length === n, `${n} ${tier} pegs`);
  check(w.filter((p) => p.golden).length === 1 && w.every((p) => p.golden === (p.tier === 'legend')), 'one golden plush, on the top tier');
  check(w.filter((p) => p.tier === 'rare').every((p) => p.species === 'unicorn'), 'rare pegs hold unicorns');
  check(JSON.stringify(makeWheel(rng(6)).map((p) => p.tier)) !== JSON.stringify(w.map((p) => p.tier)), 'the order changes from round to round');
  const cover = w.reduce((n, p) => n + p.width, 0) / PEGS;
  check(cover > 0.4 && cover < 0.5, `the pegs should cover just under half the wheel, got ${cover.toFixed(2)}`);
}

// Press STOP at a random moment, many times.
{
  const r = rng(11);
  const N = 6000;
  let hits = 0;
  const byTier = { legend: 0, rare: 0, uncommon: 0, common: 0 };
  let longest = 0;
  for (let n = 0; n < N; n++) {
    const g = new PegGame(makeWheel(r), r);
    const press = r() * 8;
    let end = null, t = 0;
    while (t < 30) {
      g.step(1 / 60); t += 1 / 60;
      if (t >= press) g.stop();
      for (const e of g.takeEvents()) if (e.type === 'end') end = e;
      if (end) break;
    }
    check(!!end, 'every round finishes');
    longest = Math.max(longest, t - press);
    check(Number.isFinite(g.angle), 'the wheel angle stays a number');
    if (end.result.hit) { hits++; byTier[end.result.prize.tier]++; }
  }
  const rate = hits / N;
  console.log(`peg plays ${N}, hit ${(rate * 100).toFixed(1)}%, legend ${byTier.legend}, rare ${byTier.rare}, uncommon ${byTier.uncommon}, common ${byTier.common}, longest ${longest.toFixed(1)}s after STOP`);
  check(rate > 0.38 && rate < 0.52, `it should be close to a coin toss, hit ${(rate * 100).toFixed(1)}%`);
  check(byTier.common > byTier.uncommon && byTier.uncommon > byTier.rare && byTier.rare > byTier.legend, 'the rarer the prize, the less often it comes off');
  check(byTier.legend / hits < 0.06, 'the golden plush is hard to get');
  check(longest < CONTACT + 3, 'a round ends a few seconds after STOP');
}

// Waiting too long stops the wheel for you.
{
  const g = new PegGame(makeWheel(rng(3)), rng(4));
  let t = 0, ended = false;
  while (t < 40 && !ended) { g.step(1 / 60); t += 1 / 60; for (const e of g.takeEvents()) if (e.type === 'end') ended = true; }
  check(ended && t < 30, 'the machine stops by itself after a while');
}

console.log(fails ? `${fails} peg check(s) failed` : 'Peg checks passed.');
process.exit(fails ? 1 : 0);
