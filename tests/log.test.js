import * as M from '../js/log.js';

let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };

{
  let log = {};
  log = M.logRound(log, '2026-12-19', 30); log = M.logRound(log, '2026-12-19', 20); log = M.logRound(log, '2026-12-17', 10);
  const w = M.weekSummary(log, '2026-12-19');
  check(w.days.length === 7 && w.days[0].key === '2026-12-19' && w.days[2].key === '2026-12-17', 'a week runs back from today');
  check(w.rounds === 3 && w.xp === 60 && w.active === 2, 'the week adds up');
  check(M.weekSummary(log, '2027-01-02').rounds === 0, 'older days drop out of the week');
  let big = {};
  for (let i = 1; i <= 50; i++) big = M.logRound(big, `2026-11-${String(i % 28 + 1).padStart(2, '0')}-${i}`, 1);
  check(Object.keys(big).length <= 35, 'the log keeps about five weeks');
  check(M.weekSummary({}, '2026-03-01').days[1].key === '2026-02-28', 'the week crosses month ends');
}

console.log(fails ? `${fails} failed` : 'Weekly log checks passed.');
process.exit(fails ? 1 : 0);
