import * as M from '../js/mission.js';

let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };
const skills = [
  { id: 'a', grade: 3 }, { id: 'b', grade: 3 }, { id: 'c', grade: 4 }, { id: 'd', grade: 4 }, { id: 'e', grade: 4 },
];
const status = (s) => (s ? s.st : 'unseen');

// choosing the skill
{
  const none = M.chooseSkill({ day: '2026-12-19', skills, stats: {}, status, latestPaper: null, grade: 4 });
  check(['c', 'd', 'e'].includes(none), 'with no evidence it picks an unseen skill from the child\'s year');
  const stats = { a: { st: 'gap' }, b: { st: 'shaky' }, c: { st: 'strong' } };
  const seen = new Set();
  for (let i = 0; i < 6; i++) seen.add(M.chooseSkill({ day: `2026-12-${10 + i}`, skills, stats, status, latestPaper: null, grade: 4 }));
  check(seen.has('a') && seen.has('b') && !seen.has('c'), 'weak skills are picked and strong ones are not');
  check(M.chooseSkill({ day: '2026-12-19', skills, stats, status, latestPaper: null, grade: 4 }) === M.chooseSkill({ day: '2026-12-19', skills, stats, status, latestPaper: null, grade: 4 }), 'the same day gives the same skill');
  const paper = { skills: { d: { correct: 0, total: 3 }, e: { correct: 3, total: 3 } } };
  const p = M.chooseSkill({ day: '2026-12-19', skills, stats: { c: { st: 'strong' }, e: { st: 'strong' } }, status, latestPaper: paper, grade: 4 });
  check(p === 'd', 'a skill missed on a paper comes first');
  check(M.chooseSkill({ day: '2026-12-19', skills: [], stats: {}, status, latestPaper: null, grade: 4 }) === null, 'no skills gives null');
}

// the mission itself
{
  const day = '2026-12-19', pick = () => 'a';
  let m = M.ensureMission(null, { day, subject: 'maths', pick, placed: true });
  check(m.skill === 'a' && !m.level && M.doneCount(m) === 0 && M.nextStep(m) === 'weak', 'a new mission starts at the weak skill');
  check(M.ensureMission(m, { day, subject: 'maths', pick: () => 'b', placed: true }) === m, 'it is kept for the rest of the day');
  check(M.ensureMission(m, { day, subject: 'chinese', pick: () => 'b', placed: true }).skill === 'b', 'a new subject before any step gives a new mission');
  let r = M.finishStep(m, 'play');
  check(r.changed && r.bonus === 0 && M.nextStep(r.m) === 'weak', 'a game counts whenever it is played');
  const kept = M.ensureMission(r.m, { day, subject: 'chinese', pick: () => 'b', placed: true });
  check(kept.done.play && kept.skill === 'b', 'a game played today still counts in a new subject');
  r = M.finishStep(r.m, 'weak'); check(r.bonus === 0 && !r.m.paid, 'two steps pay nothing yet');
  const started = M.ensureMission(r.m, { day, subject: 'chinese', pick: () => 'z', placed: true });
  check(started === r.m, 'once a step is done the mission stays on that subject');
  r = M.finishStep(r.m, 'mix');
  check(r.bonus === M.MISSION_BONUS && r.m.paid && M.isComplete(r.m) && M.nextStep(r.m) === null, 'the third step pays the bonus');
  check(M.finishStep(r.m, 'mix').changed === false && M.finishStep(r.m, 'nonsense').bonus === 0, 'a step pays once');
  check(M.ensureMission(r.m, { day: '2026-12-20', subject: 'maths', pick, placed: true }).done.weak === false, 'tomorrow is a fresh mission');
  check(M.newMission(day, 'maths', null, false).level === true, 'a child who has not placed gets the find-your-level step');
}

// streak and log
{
  check(M.streakNow({ count: 5, last: '2026-12-19' }, '2026-12-19', '2026-12-18') === 5, 'practised today keeps the streak');
  check(M.streakNow({ count: 5, last: '2026-12-18' }, '2026-12-19', '2026-12-18') === 5, 'yesterday keeps it alive');
  check(M.streakNow({ count: 5, last: '2026-12-10' }, '2026-12-19', '2026-12-18') === 0, 'a gap ends it');
  check(M.streakNow({ count: 0, last: null }, '2026-12-19', '2026-12-18') === 0, 'no practice, no streak');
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

console.log(fails ? `${fails} failed` : 'Mission checks passed.');
process.exit(fails ? 1 : 0);
