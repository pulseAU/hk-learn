// Simulates children with a known true level to see how well placement finds it,
// and checks the practice round keeps its promises.

import { Placement, placementSummary, PracticeRound, roundSummary, recordAnswer, status, speedStatus, targetSecs, QUICK_XP } from '../js/engine.js';
import { makeRng } from '../js/util.js';
import { GRADE_MIN, GRADE_MAX, ALL_SKILLS, generate } from '../js/skills/index.js';

let failures = 0;
const check = (cond, msg) => { if (!cond) { failures++; console.error('FAIL', msg); } };

function pCorrect(skillGrade, trueLevel) {
  if (skillGrade <= trueLevel - 1) return 0.95;
  if (skillGrade === trueLevel) return 0.85;
  if (skillGrade === trueLevel + 1) return 0.3;
  return 0.08;
}

let runs = 0, exact = 0, within1 = 0, maxQ = 0, sumQ = 0;
for (let grade = GRADE_MIN; grade <= GRADE_MAX; grade++) {
  for (const delta of [-2, -1, 0, 1]) {
    const trueLevel = grade + delta;
    if (trueLevel < GRADE_MIN || trueLevel > GRADE_MAX) continue;
    for (let seed = 1; seed <= 150; seed++) {
      const rng = makeRng((grade + 5) * 1000 + (delta + 3) * 100000 + seed);
      const sim = makeRng(seed * 7 + 1);
      const p = new Placement('maths', grade, rng);
      let guard = 0;
      while (p.next()) {
        const ok = sim.next() < pCorrect(p.cur.grade, trueLevel);
        p.record(ok, undefined);
        if (++guard > 40) { check(false, 'placement did not finish'); break; }
      }
      const s = placementSummary(p.results, grade);
      runs++;
      if (s.level === trueLevel) exact++;
      if (Math.abs(s.level - trueLevel) <= 1) within1++;
      maxQ = Math.max(maxQ, p.asked);
      sumQ += p.asked;
    }
  }
}
console.log(`placement: ${runs} simulated children, exact ${(100 * exact / runs).toFixed(0)}%, within one grade ${(100 * within1 / runs).toFixed(0)}%, questions avg ${(sumQ / runs).toFixed(1)} max ${maxQ}`);
check(within1 / runs >= 0.9, 'placement should land within one grade for 90% of children');
check(exact / runs >= 0.55, 'placement should hit the exact level for 55% of children');
check(maxQ <= 18, 'placement should stay short');

// Practice round: a missed question brings back a fresh one on the same skill.
{
  const rng = makeRng(5);
  const stats = {};
  const round = new PracticeRound('maths', { grade: 4 }, stats, { level: 4 }, rng, 6);
  const q = round.next();
  const skill = q.skillId;
  round.record({ firstTry: false, recovered: true, tag: undefined });
  const ids = [];
  let guard = 0;
  while (round.next() && guard++ < 20) { ids.push(round.cur.skillId + ':' + round.cur.item.kind); round.record({ firstTry: true }); }
  check(ids.includes(skill + ':fix'), 'a missed question should come back as a fix question');
  const sum = roundSummary(round.results);
  check(sum.total === 6, 'round should have 6 main questions');
  check(sum.fixTotal === 1 && sum.fixed === 1, 'one fix question, answered right');
}

// Status moves with evidence.
{
  const st = {};
  check(status(st.x) === 'unseen', 'unseen at start');
  recordAnswer(st, 'x', true);
  check(status(st.x) === 'early', 'one right answer is only early, not strong');
  st.x = undefined;
  recordAnswer(st, 'x', false);
  check(status(st.x) === 'shaky', 'one miss is shaky, not a gap');
  recordAnswer(st, 'x', false);
  check(status(st.x) === 'gap', 'two misses is a gap');
  for (let i = 0; i < 6; i++) recordAnswer(st, 'x', true);
  check(status(st.x) === 'strong', 'recovers to strong');
  check(st.x.lvl === 3, 'level climbs with success');
}

// Timer targets and speed.
{
  let lo = 1e9, hi = 0;
  for (const sk of ALL_SKILLS) {
    for (const level of [1, 2, 3]) {
      const q = generate(sk, level, makeRng(level * 31 + sk.grade + 9));
      const t = targetSecs(q);
      lo = Math.min(lo, t); hi = Math.max(hi, t);
      check(Number.isInteger(t) && t >= 8 && t <= 180, `target ${t}s out of range for ${sk.id} L${level}`);
    }
  }
  console.log(`Target times run from ${lo}s to ${hi}s.`);

  const st = {};
  recordAnswer(st, 'x', true, undefined, 0.4);
  recordAnswer(st, 'x', true, undefined, 0.5);
  check(speedStatus(st.x) === null, 'speed needs three timed answers');
  recordAnswer(st, 'x', true, undefined, 0.45);
  check(speedStatus(st.x) === 'fast', 'three quick answers read as fast');
  recordAnswer(st, 'x', false, 'some-tag', 5);
  check(st.x.sp.length === 3, 'a wrong answer never adds a speed sample');
  recordAnswer(st, 'x', true);
  check(st.x.sp.length === 3, 'an untimed answer adds no speed sample');
  const sl = {};
  for (const r of [1.4, 1.8, 1.2, 1.6]) recordAnswer(sl, 'y', true, undefined, r);
  check(speedStatus(sl.y) === 'slow', 'slow when the median is over target');
  for (let i = 0; i < 10; i++) recordAnswer(sl, 'y', true, undefined, 0.8);
  check(sl.y.sp.length === 6 && speedStatus(sl.y) === 'ok', 'only the last six samples are kept');

  const round = new PracticeRound('maths', { grade: 3 }, {}, null, makeRng(5), 3);
  round.next(); round.record({ firstTry: true, ratio: 0.4, secs: 6, target: 15, bonus: 7 });
  round.next(); round.record({ firstTry: true, ratio: 1.5, secs: 30, target: 20 });
  round.next(); round.record({ firstTry: false, recovered: true, tag: 'x', secs: 8, target: 20 });
  const sum = roundSummary(round.results);
  check(sum.xp === 10 + 7 + 10 + 5, `round xp should include bonus, got ${sum.xp}`);
  check(sum.seconds === 44 && sum.times.filter((x) => x.slow).length === 1 && sum.bonusXp === 7, 'round time summary');
  const quick = Array.from({ length: 5 }, () => ({ firstTry: true, kind: 'new', secs: 5, target: 20 }));
  check(roundSummary(quick).quickBonus === QUICK_XP && roundSummary(quick).xp === 50 + QUICK_XP, 'a quick round earns the bonus');
  check(roundSummary([...quick.slice(1), { ...quick[0], secs: 25 }]).quickBonus === 0, 'one slow question means no bonus');
  check(roundSummary(quick.map((r) => ({ ...r, firstTry: false }))).quickBonus === 0, 'quick wrong guesses earn nothing');
}

if (failures) { console.error(`${failures} failure(s)`); process.exit(1); }
console.log('Engine checks passed.');
