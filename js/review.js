// A page for checking that questions suit their level. It builds each skill's questions from fixed seeds,
// so the same question comes back next time and a flag can be traced to it.
import { SUBJECTS } from './skills/index.js';
import { makeRng, fmtNum } from './util.js';
import { renderVisual } from './visuals.js';

const root = document.getElementById('review');
const KEY = 'hklearn.review';
const SEEDS = 300;
const FIRST = 6;
const VERDICTS = ['', 'Fine', 'Too easy', 'Too hard', 'Wrong or unclear'];
let flags = {};
try { flags = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* start empty */ }
let subject = 'english';
let grade = 1;
let lang = 'en';
const more = {};
const cache = new Map();

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (x) => (x && typeof x === 'object' ? x[lang] : x ?? '');
const rich = (s) => esc(s)
  .replace(/\{([^{}/]+)\/([^{}/]+)\}/g, (_, n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`)
  .replace(/\^\{([^{}]+)\}/g, (_, e) => `<sup>${e}</sup>`);
const gradeName = (g) => (g <= 0 ? `K${g + 3}` : g <= 6 ? `P${g}` : `S${g - 6}`);
const answerOf = (q) => (q.kind === 'sort' || q.kind === 'order' ? L(q.explain)
  : q.kind === 'number' ? `${fmtNum(q.answer)}${q.unit ? ` ${L(q.unit)}` : ''}`
    : L(q.choices.find((c) => c.correct)?.label));

// Two seeds that give the same wording, picture and answer count as one question.
function variants(skill) {
  if (cache.has(skill.id)) return cache.get(skill.id);
  const seen = new Map();
  for (let seed = 1; seed <= SEEDS; seed += 1) {
    const q = skill.gen(makeRng(seed));
    const key = JSON.stringify([q.text, q.passage, q.visual, q.readAloud?.text, (q.items || []).map((i) => i.en).sort(), q.kind === 'sort' || q.kind === 'order' ? '' : answerOf(q)]);
    if (!seen.has(key)) seen.set(key, { seed, q });
  }
  const out = [...seen.values()];
  cache.set(skill.id, out);
  return out;
}

const skillsShown = () => SUBJECTS[subject].skills.filter((s) => s.grade === grade);

function body(q) {
  return `${q.passage ? `<div class="passage">${rich(L(q.passage))}</div>` : ''}
    ${q.readAloud ? `<p class="muted">🔊 Read aloud: ${esc(q.readAloud.text)}</p>` : ''}
    <p>${rich(L(q.text))}</p>${q.visual ? `<div class="vis">${renderVisual(q.visual, lang)}</div>` : ''}
    ${q.choices ? `<ul>${q.choices.map((c) => `<li class="${c.correct ? 'right' : ''}">${rich(L(c.label))}${c.correct ? ' ✓' : ''}</li>`).join('')}</ul>` : ''}
    ${q.items ? `<p>Items: ${q.items.map((i) => esc(L(i))).join(', ')}</p>` : ''}
    ${q.choices ? '' : `<p class="right">Answer: ${rich(answerOf(q))}</p>`}
    <p class="muted">${rich(L(q.explain))}</p>
    ${q.followUp ? `<p>Written part (printed papers): ${rich(L(q.followUp.text))}<br><span class="right">Model answer: ${rich(L(q.followUp.key))}</span></p>` : ''}`;
}

function row(skill, { seed, q }) {
  const id = `${skill.id}#${seed}`;
  const f = flags[id] || {};
  return `<div class="qrow">${body(q)}
    <div class="noprint"><select data-flag="${id}" data-part="verdict" aria-label="Verdict">${VERDICTS.map((v) => `<option value="${v}" ${f.verdict === v ? 'selected' : ''}>${v || 'Not checked'}</option>`).join('')}</select>
    <input type="text" data-flag="${id}" data-part="note" placeholder="Comment (optional)" value="${esc(f.note)}"></div></div>`;
}

function draw() {
  const s = SUBJECTS[subject];
  if (!s.grades.includes(grade)) grade = s.grades.find((g) => g === 1) ?? s.grades[0];
  const skills = skillsShown();
  root.innerHTML = `<h1>Question review</h1>
    <div class="card noprint">
      <select id="subject" aria-label="Subject">${Object.values(SUBJECTS).map((x) => `<option value="${x.id}" ${x.id === subject ? 'selected' : ''}>${x.name.en}</option>`).join('')}</select>
      <select id="grade" aria-label="Year">${s.grades.map((g) => `<option value="${g}" ${g === grade ? 'selected' : ''}>${gradeName(g)}</option>`).join('')}</select>
      <select id="lang" aria-label="Language"><option value="en" ${lang === 'en' ? 'selected' : ''}>English wording</option><option value="zh" ${lang === 'zh' ? 'selected' : ''}>中文版本</option></select>
      <p class="muted">${skills.length} skills for ${s.name.en} ${gradeName(grade)}. Flags are kept in this browser only, so download them when you finish.</p>
      <button class="btn soft" data-do="all">Show every question</button>
      <button class="btn soft" data-do="print">Print</button>
      <button class="btn primary" data-do="csv">Download my flags (${Object.keys(flags).length})</button>
    </div>
    ${skills.map((skill) => {
    const v = variants(skill);
    const n = more[skill.id] || FIRST;
    return `<section class="card"><h2>${esc(skill.name.en)} · ${esc(skill.name.zh)}</h2>
      <p class="muted">${v.length > SEEDS / 4 ? `Generated with changing numbers or words, so there's no fixed list. ${v.length} different ones found.` : `${v.length} different questions.`}</p>
      ${v.slice(0, n).map((x) => row(skill, x)).join('')}
      ${v.length > n ? `<button class="btn soft noprint" data-do="more" data-id="${skill.id}">Show more (${v.length - n} left)</button>` : ''}</section>`;
  }).join('') || '<p>No skills for this year.</p>'}`;
}

// A leading =, +, - or @ would be run as a formula by a spreadsheet.
const cell = (v) => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
function download() {
  const all = Object.values(SUBJECTS).flatMap((s) => s.skills.map((k) => ({ s, k })));
  const rows = [['Subject', 'Year', 'Skill', 'Question ID', 'Question', 'Answer', 'Verdict', 'Comment']];
  for (const [id, f] of Object.entries(flags)) {
    const [skillId, seed] = id.split('#');
    const found = all.find((x) => x.k.id === skillId);
    if (!found) continue;
    const q = found.k.gen(makeRng(Number(seed)));
    rows.push([found.s.name.en, gradeName(found.k.grade), found.k.name.en, id, L(q.text), answerOf(q), f.verdict, f.note]);
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = 'question-review.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

root.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.id === 'subject') { subject = el.value; return draw(); }
  if (el.id === 'grade') { grade = Number(el.value); return draw(); }
  if (el.id === 'lang') { lang = el.value; return draw(); }
  const id = el.dataset.flag;
  if (!id) return;
  const f = { ...flags[id], [el.dataset.part]: el.value };
  if (f.verdict || f.note) flags[id] = f; else delete flags[id];
  try { localStorage.setItem(KEY, JSON.stringify(flags)); } catch { /* storage full or blocked */ }
  root.querySelector('[data-do="csv"]').textContent = `Download my flags (${Object.keys(flags).length})`;
});
root.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-do]');
  if (!el) return;
  if (el.dataset.do === 'more') { more[el.dataset.id] = (more[el.dataset.id] || FIRST) + 20; draw(); }
  if (el.dataset.do === 'all') { for (const k of skillsShown()) more[k.id] = SEEDS; draw(); }
  if (el.dataset.do === 'print') window.print();
  if (el.dataset.do === 'csv') download();
});
draw();
