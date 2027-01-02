// The learning engine. No DOM in here, so it can be tested with plain node.
//
// Three pieces
//   Placement      finds the child's working level and which skills are shaky
//   PracticeRound  a short round that leans on weak skills and fixes mistakes
//   recordAnswer   keeps per skill history that the report reads

import { ALL_SKILLS, SKILL_BY_ID, skillsOfGrade, generate, GRADE_MIN, GRADE_MAX } from './skills/index.js';
import { bi } from './util.js';
import { today } from './store.js';

// ---------------------------------------------------------------- stats

export const newStat = () => ({ att: 0, cor: 0, hist: [], lvl: 2, run: 0, tags: {}, last: null });

// `ratio` is time taken divided by the target time. Only answers that were right first time
// and timed are passed in, so a fast guess never counts as speed.
export function recordAnswer(stats, skillId, correct, tag, ratio = null) {
  const s = (stats[skillId] ||= newStat());
  if (ratio != null && correct) {
    (s.sp ||= []).push(Math.round(ratio * 100) / 100);
    if (s.sp.length > 6) s.sp.shift();
  }
  s.att++;
  if (correct) s.cor++;
  s.hist.push(correct ? 1 : 0);
  if (s.hist.length > 6) {
    // Keep four older answers for the parent report. Practice still uses the last six.
    const earlier = s.earlierHist ||= [];
    earlier.push(s.hist.shift());
    if (earlier.length > 4) earlier.shift();
  }
  if (correct) {
    s.run++;
    if (s.run >= 2) { s.lvl = Math.min(3, s.lvl + 1); s.run = 0; }
  } else {
    s.run = 0;
    s.lvl = Math.max(1, s.lvl - 1);
    if (tag) s.tags[tag] = (s.tags[tag] || 0) + 1;
  }
  s.last = Date.now();
}

// unseen | early | strong | shaky | gap
// One right answer is only 'early'. A parent report should not call that strong.
export function status(stat) {
  if (!stat || !stat.att) return 'unseen';
  const h = stat.hist;
  if (h.length === 1) return h[0] ? 'early' : 'shaky';
  const acc = h.reduce((a, b) => a + b, 0) / h.length;
  return acc >= 0.8 ? 'strong' : acc >= 0.5 ? 'shaky' : 'gap';
}

// fast | ok | slow, from the last few timed first-try answers. Needs three before it says anything.
export function speedStatus(stat) {
  const sp = stat && stat.sp;
  if (!sp || sp.length < 3) return null;
  const sorted = sp.slice().sort((a, b) => a - b);
  const med = sorted[Math.floor(sorted.length / 2)];
  return med <= 0.6 ? 'fast' : med <= 1 ? 'ok' : 'slow';
}

// Seconds a child gets to earn the speed bonus. These are starting guesses, not measured on children.
// A skill can set its own `secs` to override.
// A question with a passage gets extra reading time: about one second for every three characters past the first 40.
const readingSecs = (q) => Math.ceil(Math.max(0, String(q.text?.zh || '').length - 40) / 3);

export function targetSecs(q) {
  const skill = SKILL_BY_ID[q.skillId];
  if (skill && skill.secs) return skill.secs + readingSecs(q);
  const g = q.grade;
  const base = g <= 1 ? 15 : g === 2 ? 20 : g === 3 ? 25 : g === 4 ? 30 : g === 5 ? 40 : g === 6 ? 45 : g === 7 ? 40 : g === 8 ? 50 : g === 9 ? 55 : g === 10 ? 60 : g === 11 ? 70 : 75;
  const lv = q.level === 1 ? 0.8 : q.level === 3 ? 1.4 : 1;
  const kind = q.kind === 'number' ? 1.2 : q.kind === 'sort' || q.kind === 'order' ? 1.8 : 1;
  const vis = q.visual ? 1.2 : 1;
  return Math.min(180, Math.max(8, Math.round(base * lv * kind * vis)) + readingSecs(q));
}

export const COMBO_AT = 3;
export const COMBO_BONUS = 2;

export const accuracy = (stat) => (stat && stat.hist.length ? stat.hist.reduce((a, b) => a + b, 0) / stat.hist.length : null);

// ---------------------------------------------------------------- placement

// A year can hold ten skills. Placement only needs a spread across strands, so
// take them round robin from number, measures, shape and data.
const OWN_MAX = 6;
export function sampleSkills(skills, n, rng) {
  const byStrand = {};
  for (const sk of rng.shuffle(skills)) (byStrand[sk.strand] ||= []).push(sk);
  const lanes = rng.shuffle(Object.values(byStrand));
  const out = [];
  while (out.length < n && lanes.some((x) => x.length)) for (const lane of lanes) if (lane.length && out.length < n) out.push(lane.shift());
  return out;
}

export class Placement {
  constructor(subject, grade, rng) {
    this.subject = subject;
    this.grade = grade;
    this.rng = rng;
    this.phase = 'own'; // own -> probe -> confirm -> done
    this.results = [];
    this.cur = null;
    this.queue = sampleSkills(skillsOfGrade(subject, grade), OWN_MAX, rng).map((skill) => ({ skill, level: 2, kind: 'main' }));
  }

  next() {
    if (this.cur) return this.cur;
    while (!this.queue.length && this.phase !== 'done') this._advance();
    if (!this.queue.length) return null;
    const item = this.queue.shift();
    const q = generate(item.skill, item.level, this.rng);
    q.item = item;
    this.cur = q;
    return q;
  }

  record(correct, tag) {
    const q = this.cur;
    this.results.push({ skillId: q.skillId, grade: q.grade, level: q.level, kind: q.item.kind, correct, tag });
    this.cur = null;
  }

  get asked() { return this.results.length; }
  get estimatedTotal() {
    const more = this.phase === 'own' ? 5 : this.phase === 'probe' ? 2 : 0;
    return this.results.length + this.queue.length + (this.cur ? 1 : 0) + more;
  }
  get done() { return this.phase === 'done' && !this.cur && !this.queue.length; }

  _advance() {
    if (this.phase === 'own') {
      const own = this.results.filter((r) => r.kind === 'main');
      const acc = own.filter((r) => r.correct).length / Math.max(1, own.length);
      const up = this.grade < GRADE_MAX, down = this.grade > GRADE_MIN;
      const pick = (g, n) => sampleSkills(skillsOfGrade(this.subject, g), n, this.rng).map((skill) => ({ skill, level: 2, kind: 'probe' }));
      let probes = [];
      if (acc >= 0.75) { if (up) probes = pick(this.grade + 1, 3); }
      else if (acc <= 0.4) { if (down) probes = pick(this.grade - 1, 3); }
      else { if (down) probes.push(...pick(this.grade - 1, 2)); if (up) probes.push(...pick(this.grade + 1, 2)); }
      this.queue = probes;
      this.phase = 'probe';
    } else if (this.phase === 'probe') {
      // Ask a fresh question on anything missed, so one slip is not read as a gap.
      const wrong = this.results.filter((r) => !r.correct && r.kind !== 'confirm');
      this.queue = wrong.slice(0, 6).map((r) => ({ skill: SKILL_BY_ID[r.skillId], level: r.level, kind: 'confirm' }));
      this.phase = 'confirm';
    } else {
      this.phase = 'done';
    }
  }
}

export function placementSummary(results, ownGrade) {
  const by = {};
  for (const r of results) {
    if (r.kind === 'confirm') continue;
    const g = (by[r.grade] ||= { n: 0, c: 0 });
    g.n++;
    if (r.correct) g.c++;
  }
  const grades = Object.keys(by).map(Number);
  const ok = grades.filter((g) => by[g].n >= 2 && by[g].c / by[g].n >= 0.6).sort((a, b) => b - a);
  const level = ok.length ? ok[0] : Math.max(GRADE_MIN, Math.min(...grades) - 1);
  const foundation = !ok.length;
  return { grade: ownGrade, level, foundation, byGrade: by };
}

// ---------------------------------------------------------------- practice

const WEIGHT = { gap: 3, shaky: 2, unseen: 1.5, early: 1, strong: 0.6 };

export function practicePool(subject, grade, level) {
  const lo = Math.max(GRADE_MIN, Math.min(grade, level) - 1);
  const hi = Math.min(GRADE_MAX, Math.max(grade, level));
  return ALL_SKILLS.filter((s) => s.subject === subject && s.grade >= lo && s.grade <= hi);
}

export class PracticeRound {
  // `only` is a skill id for a round that drills one skill. `year` keeps a round to that year's own skills.
  constructor(subject, profile, stats, placement, rng, n = 6, only = null, year = null) {
    this.rng = rng;
    this.stats = stats;
    this.results = [];
    this.cur = null;
    const level = placement ? placement.level : profile.grade;
    const pool = only ? [SKILL_BY_ID[only]] : year !== null ? ALL_SKILLS.filter((s) => s.subject === subject && s.grade === year) : practicePool(subject, profile.grade, level);
    this.queue = this._plan(pool, only ? Math.min(n, 5) : n);
  }

  _plan(pool, n) {
    const out = [];
    let left = pool.slice();
    let lastId = null;
    while (out.length < n) {
      if (!left.length) left = pool.slice();
      let cands = left.filter((s) => s.id !== lastId);
      if (!cands.length) cands = left;
      const ws = cands.map((s) => WEIGHT[status(this.stats[s.id])]);
      let x = this.rng.next() * ws.reduce((a, b) => a + b, 0), i = 0;
      while (i < ws.length - 1 && x >= ws[i]) { x -= ws[i]; i++; }
      const skill = cands[i];
      left = left.filter((s) => s.id !== skill.id);
      lastId = skill.id;
      const st = this.stats[skill.id];
      out.push({ skill, level: st ? st.lvl : 2, kind: 'main' });
    }
    return out;
  }

  next() {
    if (this.cur) return this.cur;
    if (!this.queue.length) return null;
    const item = this.queue.shift();
    const q = generate(item.skill, item.level, this.rng);
    q.item = item;
    this.cur = q;
    return q;
  }

  // firstTry: right on the first attempt. recovered: right after the hint.
  record({ firstTry, recovered = false, tag, ratio = null, secs = null, target = null, bonus = 0 }) {
    const q = this.cur;
    const kind = q.item.kind;
    this.results.push({ skillId: q.skillId, kind, firstTry, recovered, tag, level: q.level, ratio, secs, target, bonus, text: q.text });
    if (!firstTry && kind !== 'fix') {
      // A fresh question on the same skill a couple of turns later, to see if it stuck.
      this.queue.splice(Math.min(this.queue.length, 2), 0, { skill: q.item.skill, level: q.item.level, kind: 'fix' });
    }
    this.cur = null;
  }

  get asked() { return this.results.length; }
  get estimatedTotal() { return this.results.length + this.queue.length + (this.cur ? 1 : 0); }
  get done() { return !this.cur && !this.queue.length; }
}

// A round earns a bonus at the end when every question was answered within its expected time and most were right,
// so rushing through with guesses earns nothing. Nobody sees a clock while answering.
export const QUICK_XP = 20;
export const QUICK_COINS = 10;

export function roundSummary(results) {
  let xp = 0, first = 0, fixed = 0, fixTotal = 0, bonusXp = 0;
  const mains = results.filter((r) => r.kind !== 'fix');
  for (const r of results) {
    bonusXp += r.bonus || 0;
    xp += r.bonus || 0;
    if (r.firstTry) { xp += r.kind === 'fix' ? 15 : 10; if (r.kind !== 'fix') first++; }
    else if (r.recovered) xp += 5;
    if (r.kind === 'fix') { fixTotal++; if (r.firstTry) fixed++; }
  }
  const acc = mains.length ? first / mains.length : 0;
  const stars = acc >= 0.85 ? 3 : acc >= 0.6 ? 2 : 1;
  const times = results.filter((r) => r.secs != null).map((r) => ({ skillId: r.skillId, text: r.text, secs: r.secs, slow: r.secs > r.target }));
  const seconds = times.reduce((a, x) => a + x.secs, 0);
  const quickBonus = mains.length >= 5 && acc >= 0.8 && times.length === results.length && times.every((x) => !x.slow) ? QUICK_XP : 0;
  xp += quickBonus;
  return { xp, first, total: mains.length, fixed, fixTotal, stars, bonusXp, times, seconds, quickBonus };
}

// ---------------------------------------------------------------- rewards

export const STICKERS = [
  { id: 'tram', emoji: '🚋', name: bi('叮叮', 'Ding Ding tram') },
  { id: 'ferry', emoji: '⛴️', name: bi('天星小輪', 'Star Ferry') },
  { id: 'peak', emoji: '🏔️', name: bi('太平山頂', 'Victoria Peak') },
  { id: 'dimsum', emoji: '🥟', name: bi('點心', 'Dim sum') },
  { id: 'tea', emoji: '🧋', name: bi('絲襪奶茶', 'Milk tea') },
  { id: 'harbour', emoji: '🌃', name: bi('維港夜景', 'Harbour lights') },
  { id: 'dragon', emoji: '🐉', name: bi('龍舟', 'Dragon boat') },
  { id: 'lantern', emoji: '🏮', name: bi('燈籠', 'Lantern') },
  { id: 'waffle', emoji: '🧇', name: bi('雞蛋仔', 'Egg waffle') },
  { id: 'mtr', emoji: '🚇', name: bi('港鐵', 'MTR') },
  { id: 'redpacket', emoji: '🧧', name: bi('利是', 'Red packet') },
  { id: 'skyline', emoji: '🏙️', name: bi('城市天際線', 'City skyline') },
];

export function nextSticker(owned) {
  return STICKERS.find((s) => !owned.includes(s.id)) || null;
}

export function touchDay(days) {
  const t = today();
  if (days.last === t) return days;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const yd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
  return { count: days.last === yd ? days.count + 1 : 1, last: t };
}

// ---------------------------------------------------------------- report helpers

// Slips that happened at least twice. These are the ones worth telling a parent about.
export function recurringSlips(stats, minCount = 2) {
  const out = [];
  for (const [skillId, st] of Object.entries(stats)) {
    for (const [tag, n] of Object.entries(st.tags || {})) {
      if (n >= minCount) out.push({ skillId, tag, n });
    }
  }
  return out.sort((a, b) => b.n - a.n);
}

export function focusSkills(subject, stats, limit = 3) {
  const rank = { gap: 0, shaky: 1 };
  return ALL_SKILLS.filter((s) => s.subject === subject && status(stats[s.id]) in rank)
    .sort((a, b) => rank[status(stats[a.id])] - rank[status(stats[b.id])] || a.grade - b.grade)
    .slice(0, limit);
}

// ---------------------------------------------------------------- Band and HKDSE guides
// These are rough guides worked out from practice answers on this site. They are not
// calibrated against real school banding or HKDSE results, and the report says so.

const LEVEL_WEIGHT = { 1: 0.6, 2: 0.85, 3: 1 };
// How well a skill is known, from 0 to 1. Accuracy counts for more when the questions were harder.
export function mastery(stat) {
  if (!stat || stat.hist.length < 3) return null;
  return accuracy(stat) * (LEVEL_WEIGHT[stat.lvl] || 0.85);
}

function meanMastery(stats, skills) {
  const ms = skills.map((s) => mastery(stats[s.id])).filter((m) => m !== null);
  if (!skills.length || ms.length < Math.max(2, Math.ceil(skills.length / 2))) return { m: null, counted: ms.length, total: skills.length };
  return { m: ms.reduce((a, b) => a + b, 0) / ms.length, counted: ms.length, total: skills.length };
}

// Band 1, 2 or 3 for the skills of one class.
export function bandGuide(stats, classSkills) {
  const { m, counted, total } = meanMastery(stats, classSkills);
  return { band: m === null ? null : m >= 0.8 ? 1 : m >= 0.55 ? 2 : 3, m, counted, total };
}

export const DSE_STEPS = [['5**', 0.95], ['5*', 0.9], ['5', 0.82], ['4', 0.7], ['3', 0.55], ['2', 0.4], ['1', 0]];
// An estimated HKDSE level from the S4 up to the child's own class skills.
export function dseGuide(stats, seniorSkills) {
  const { m, counted, total } = meanMastery(stats, seniorSkills);
  return { level: m === null ? null : DSE_STEPS.find(([, min]) => m >= min)[0], m, counted, total };
}
