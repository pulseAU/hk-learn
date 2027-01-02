// Checks every skill generator at every level across many random seeds.
// Run with `npm test`.

import { ALL_SKILLS, generate } from '../js/skills/index.js';
import { TAGS } from '../js/tags.js';
import { makeRng } from '../js/util.js';
import { secondaryCheck } from './secondary_checks.js';
import { isComplete, tap } from '../js/answers.js';

let failures = 0;
const firstBySkill = new Map();
const fail = (msg) => {
  failures++;
  const key = msg.split(' ').slice(0, 2).join(' ');
  if (!firstBySkill.has(key)) {
    firstBySkill.set(key, [0, msg]);
    console.error('FAIL', msg);
  }
  firstBySkill.get(key)[0]++;
};

const BAD = /NaN|undefined|Infinity|\bnull\b|-0\b/;
const SEEDS = 400;

function textOf(x) {
  if (typeof x === 'string') return x;
  if (x && typeof x === 'object' && 'zh' in x) return `${x.zh} | ${x.en}`;
  return String(x);
}

function checkBi(b, where) {
  if (!b || typeof b.zh !== 'string' || typeof b.en !== 'string' || !b.zh.trim() || !b.en.trim()) {
    fail(`${where}: missing zh/en text`);
    return;
  }
  if (BAD.test(b.zh) || BAD.test(b.en)) fail(`${where}: suspicious text "${textOf(b)}"`);
}

// Independent arithmetic check for questions written as "a op b = ?".
// Algebra that should never be shown: a log of a negative number, or a stray "+ 0" or "1x".
const UGLY = /log −|[a-z\)²] \+ 0(?![.\d])|(?<![\d.{])1x|0cos|0sin/;
function formCheck(q, where) {
  if (q.skillId.startsWith('s') && UGLY.test(`${q.text.en} ${q.explain.en}`)) fail(`${where}: untidy algebra "${q.text.en}" ${q.explain.en}`);
  const f = q.skillId === 's2-factor' && /^(\d+)x\(([\d]*)x [+−] (\d+)\)$/.exec(q.choices.find((c) => c.correct).label);
  if (f && gcd(Number(f[2] || 1), Number(f[3])) > 1) fail(`${where}: not fully factorised`);
}

function arithmeticCheck(q, where) {
  const m = /^(\d+(?:\.\d+)?) ([+−×÷]) (\d+(?:\.\d+)?) = \?$/.exec(q.text.en);
  if (!m || q.kind !== 'number') return;
  const a = Number(m[1]), b = Number(m[3]);
  const v = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[m[2]];
  if (Math.abs(v - q.answer) > 1e-9) fail(`${where}: "${q.text.en}" has answer ${q.answer}, expected ${v}`);
}

// Mixed operations and bracket questions, worked out independently.
function exprCheck(q, where) {
  if (q.skillId !== 'p3-brackets' || q.kind !== 'number') return;
  const e = q.text.en.replace(/ = \?$/, '').replace(/−/g, '-').replace(/×/g, '*');
  if (!/^[0-9+\-*() ]+$/.test(e)) return fail(`${where}: odd expression ${e}`);
  const v = Function(`"use strict"; return (${e});`)();
  if (v !== q.answer) fail(`${where}: "${q.text.en}" has answer ${q.answer}, expected ${v}`);
}

// ---- Independent checks for time and fraction questions -------------------

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const rat = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
function parseRat(s) {
  s = s.trim();
  let m = /^(\d+) \{(\d+)\/(\d+)\}$/.exec(s);
  if (m) return rat(Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3]));
  m = /^\{(\d+)\/(\d+)\}$/.exec(s);
  if (m) return rat(Number(m[1]), Number(m[2]));
  m = /^(\d+)$/.exec(s);
  if (m) return [Number(m[1]), 1];
  return null;
}
function fractionCheck(q, where) {
  const m = /^(.+?) ([+−×÷]) (.+?) = \?$/.exec(q.text.en);
  if (!m || q.kind !== 'choice') return;
  const a = parseRat(m[1]), b = parseRat(m[3]);
  if (!a || !b) return;
  let r;
  if (m[2] === '+') r = rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  else if (m[2] === '−') r = rat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
  else if (m[2] === '×') r = rat(a[0] * b[0], a[1] * b[1]);
  else r = rat(a[0] * b[1], a[1] * b[0]);
  const correct = q.choices.find((c) => c.correct);
  const got = parseRat(correct.label);
  if (!got || got[0] !== r[0] || got[1] !== r[1]) fail(`${where}: "${q.text.en}" marked ${correct.label}, expected ${r[0]}/${r[1]}`);
}
const parseClock = (s) => {
  const m = /(\d+):(\d+) ([ap])\.m\./.exec(s);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3] === 'p') h += 12;
  return h * 60 + Number(m[2]);
};
function timeCheck(q, where) {
  if (q.kind !== 'choice' || !/p3-time|p3-timeback/.test(q.skillId)) return;
  const t = parseClock(q.text.en);
  if (t === null) return fail(`${where}: no time in "${q.text.en}"`);
  let d;
  let m = /lasts (\d+) minutes/.exec(q.text.en);
  if (m) d = Number(m[1]);
  else {
    m = /is (?:(\d+) hours?)?(?: ?(\d+) minutes)? long/.exec(q.text.en);
    d = Number(m[1] || 0) * 60 + Number(m[2] || 0);
  }
  const back = /When did it start/.test(q.text.en);
  const want = back ? t - d : t + d;
  const got = parseClock(q.choices.find((c) => c.correct).label.en);
  if (got !== want) fail(`${where}: "${q.text.en}" marked ${got}, expected ${want}`);
  if (q.hintVisual) {
    const [s0, mid, s1] = q.hintVisual.stops;
    if (s0 !== (back ? want : t) || s1 !== (back ? t : want)) fail(`${where}: timeline ends do not match`);
    if (!(s0 < mid && mid < s1)) fail(`${where}: timeline stops out of order ${q.hintVisual.stops}`);
    if (q.hintVisual.steps[0] !== mid - s0 || q.hintVisual.steps[1] !== s1 - mid) fail(`${where}: timeline steps wrong`);
  }
}

// Sort and order questions: every item labelled once, and only the stated answer is complete and right.
function arrangeCheck(q, fail, where) {
  q.items.forEach((item) => checkBi(item, where + ' item'));
  if (new Set(q.items.map((item) => item.zh)).size !== q.items.length) fail(`${where}: two items look the same`);
  if (!isComplete(q, q.answer)) fail(`${where}: answer is not complete`);
  if (q.kind === 'sort') {
    q.bins.forEach((bin) => checkBi(bin, where + ' bin'));
    if (new Set(q.bins.map((bin) => bin.zh)).size !== q.bins.length) fail(`${where}: two groups look the same`);
    if (q.items.length < 3) fail(`${where}: fewer than three items`);
    let value = '';
    q.answer.split(',').forEach((bin, item) => { value = tap(q, value, item, Number(bin)); });
    if (value !== q.answer) fail(`${where}: tapping the groups gives ${value}, not ${q.answer}`);
  } else {
    if (q.items.length < 2) fail(`${where}: fewer than two items`);
    if ([...q.answer.split(',')].sort().join() !== q.items.map((_, i) => String(i)).join()) fail(`${where}: order answer must use each item once`);
    let value = '';
    q.answer.split(',').forEach((item) => { value = tap(q, value, Number(item)); });
    if (value !== q.answer) fail(`${where}: tapping in order gives ${value}, not ${q.answer}`);
  }
}

for (const skill of ALL_SKILLS) {
  for (const level of [1, 2, 3]) {
    const seen = new Set();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const where = `${skill.id} L${level} seed ${seed}`;
      let q;
      try {
        q = generate(skill, level, makeRng(seed));
      } catch (e) {
        fail(`${where}: threw ${e.message}`);
        continue;
      }
      seen.add(JSON.stringify({ ...q, id: 0, choices: q.choices && q.choices.map((c) => c.label).sort() }));
      try { secondaryCheck(q, fail, where); } catch (e) { fail(`${where}: independent check threw ${e.message}`); }
      checkBi(q.text, where + ' text');
      checkBi(q.hint, where + ' hint');
      checkBi(q.explain, where + ' explain');
      formCheck(q, where);

      if (q.kind === 'number') {
        if (!Number.isFinite(q.answer)) fail(`${where}: bad answer ${q.answer}`);
        if (q.answer < 0 && skill.grade < 7) fail(`${where}: negative answer ${q.answer}`);
        if (q.tags) {
          for (const [val, tag] of Object.entries(q.tags)) {
            if (!TAGS[tag]) fail(`${where}: unknown tag ${tag}`);
            if (Number(val) === q.answer) fail(`${where}: tag ${tag} points at the correct answer`);
          }
        }
        if (q.unit) checkBi(q.unit, where + ' unit');
        arithmeticCheck(q, where);
        exprCheck(q, where);
      } else if (q.kind === 'choice') {
        fractionCheck(q, where);
        timeCheck(q, where);
        const cs = q.choices;
        if (!Array.isArray(cs) || cs.length < 3 || cs.length > 4) fail(`${where}: ${cs && cs.length} choices`);
        else {
          if (cs.filter((c) => c.correct).length !== 1) fail(`${where}: need exactly one correct choice`);
          const labels = new Set(cs.map((c) => JSON.stringify(c.label)));
          if (labels.size !== cs.length) fail(`${where}: duplicate choice labels`);
          for (const c of cs) {
            if (c.tag && !TAGS[c.tag]) fail(`${where}: unknown tag ${c.tag}`);
            if (c.correct && c.tag) fail(`${where}: correct choice has a tag`);
            if (BAD.test(textOf(c.label))) fail(`${where}: bad label ${textOf(c.label)}`);
          }
        }
      } else if (q.kind === 'sort' || q.kind === 'order') {
        arrangeCheck(q, fail, where);
      } else {
        fail(`${where}: unknown kind ${q.kind}`);
      }

      if (q.skillId === 's3-data' && level === 2) {
        const frequencies = q.visual.rows[0].slice(1).map(Number);
        const values = q.visual.head.slice(1).map(Number);
        const observations = values.flatMap((value, i) => Array(frequencies[i]).fill(value)).sort((a, b) => a - b);
        const middle = Math.floor(observations.length / 2);
        const median = observations.length % 2 ? observations[middle] : (observations[middle - 1] + observations[middle]) / 2;
        if (q.answer !== median) fail(`${where}: frequency-table median should be ${median}`);
      }

      // Same seed, same question.
      const again = generate(skill, level, makeRng(seed));
      if (JSON.stringify({ ...again, id: 0 }) !== JSON.stringify({ ...q, id: 0 })) fail(`${where}: not deterministic`);
    }
    if (seen.size < 8) fail(`${skill.id} L${level}: only ${seen.size} distinct questions in ${SEEDS} seeds`);
  }
}

console.log(`${ALL_SKILLS.length} skills x 3 levels x ${SEEDS} seeds checked.`);
if (failures) {
  for (const [k, [n, m]] of firstBySkill) console.error(`  ${k}: ${n} (first: ${m.slice(0, 150)})`);
  console.error(`${failures} failure(s).`);
  process.exit(1);
}
console.log('All generator checks passed.');
