// The Primary 3 and S1 zones. Each one gathers a year level's exam style practice in one place, so a child
// preparing for the P3 TSA or the S1 school exams can work through a timed paper or drill one task at a time.

import { L, gradeName } from './i18n.js';
import { SUBJECTS, subjectsFor, skillsOfGrade } from './skills/index.js';
import { assessmentLength } from './assessment.js';
import { WRITTEN_PAPERS } from './written-papers.js';
import { P3_ENGLISH_READING, P3_ENGLISH_WORDS, P3_ENGLISH_LISTEN, P3_CHINESE } from './skills/p3_tsa_style.js';
import { P3_MATHS_TSA } from './skills/maths_p3_tsa.js';
import { bi } from './util.js';

const tr = (zh, en) => L(bi(zh, en));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Skills written in the shapes of the TSA papers. They are listed first in the P3 zone.
const TSA_IDS = new Set([...P3_ENGLISH_READING, ...P3_ENGLISH_WORDS, ...P3_ENGLISH_LISTEN, ...P3_CHINESE, ...P3_MATHS_TSA].map((s) => s.id));

export const ZONES = {
  p3: {
    id: 'p3', grade: 3, icon: '🎒',
    name: bi('小三專區', 'Primary 3 zone'), short: bi('小三', 'P3'),
    blurb: bi('為小三全港性系統評估（TSA）而設。先做限時模擬卷，再按題型逐項練習。', 'Built for the Primary 3 TSA. Try a timed paper, then practise one task type at a time.'),
    tsa: true,
  },
  s1: {
    id: 's1', grade: 7, icon: '🏫',
    name: bi('中一專區', 'S1 zone'), short: bi('中一', 'S1'),
    blurb: bi('為中一校內考試而設。限時模擬卷、有評分指引的模擬練習，以及逐個技能練習。', 'Built for S1 school exams. Timed papers, exam-style papers with marking guides, and skill by skill practice.'),
    tsa: false,
  },
};

const recent = (stat) => {
  const h = (stat?.hist || []).slice(-5);
  return h.length ? `${h.filter(Boolean).length}/${h.length}` : '';
};

function skillRow(skill, stats) {
  const r = recent(stats[skill.id]);
  return `<li class="zoneSkill">
    <span class="zsName">${esc(L(skill.name))}</span>
    ${r ? `<span class="zsScore" title="${esc(tr('最近的答對題數', 'Recent answers right'))}">${esc(r)}</span>` : ''}
    <button class="btn soft sm" data-act="assessment-drill" data-id="${esc(skill.id)}">${esc(tr('練習', 'Practise'))}</button>
  </li>`;
}

export function zoneView({ zone, subject, stats, draft, summary }) {
  const z = ZONES[zone];
  const { count, minutes } = assessmentLength(z.grade);
  const skills = skillsOfGrade(subject, z.grade);
  const formats = z.tsa ? skills.filter((s) => TSA_IDS.has(s.id)) : [];
  const rest = skills.filter((s) => !formats.includes(s));
  const resume = draft && draft.grade === z.grade && draft.subject === subject;
  const otherDraft = draft && !resume;
  const writtenId = subject;
  return `<section class="card zoneHero" data-zone="${z.id}">
      <h1><span aria-hidden="true">${z.icon}</span> ${esc(L(z.name))}</h1>
      <p>${esc(L(z.blurb))}</p>
      <div class="subjects zoneSubjects" role="group" aria-label="${esc(tr('科目', 'Subject'))}">${subjectsFor(z.grade).map((x) =>
        `<button class="subj ${x.id === subject ? 'on' : ''}" aria-pressed="${x.id === subject}" data-act="zone-subject" data-id="${x.id}"><span aria-hidden="true">${x.emoji}</span> ${esc(L(x.name))}</button>`).join('')}</div>
    </section>
    <section class="card zonePaper">
      <h2>${esc(tr('限時模擬卷', 'Timed mock paper'))}</h2>
      <p>${esc(tr(`${gradeName(z.grade)}${L(SUBJECTS[subject].name)}，${count} 題，${minutes} 分鐘。交卷後會看到分數和各範疇的表現。`, `${gradeName(z.grade)} ${L(SUBJECTS[subject].name)}, ${count} questions, ${minutes} minutes. You get a score and a breakdown when you hand in.`))}</p>
      ${otherDraft ? `<p class="muted">${esc(tr('你有另一份未完成的評估。請先完成或放棄它。', 'You have another assessment in progress. Finish or leave it first.'))}</p><a class="btn soft" href="#assessments">${esc(tr('前往評估', 'Go to Assessments'))}</a>`
        : `<button class="btn primary" data-act="zone-exam" data-zone="${z.id}" data-subject="${subject}">${esc(resume ? tr('繼續模擬卷', 'Resume paper') : tr('開始模擬卷', 'Start paper'))}</button>`}
      <div class="zoneLinks">
        ${WRITTEN_PAPERS[writtenId] ? `<a class="btn soft sm" href="#assessments/written/${writtenId}">${esc(tr('有評分指引的模擬練習', 'Exam-style paper with marking guide'))}</a>` : ''}
        <button class="btn soft sm" data-act="zone-print" data-zone="${z.id}" data-subject="${subject}">${esc(tr('列印練習卷', 'Printable paper'))}</button>
        ${z.tsa ? `<a class="btn soft sm" href="https://bca.hkeaa.edu.hk/web/TSA/en/PriPaperSchema.html" target="_blank" rel="noopener">${esc(tr('考評局歷屆試卷', 'Official HKEAA papers'))}</a>` : ''}
      </div>
    </section>
    ${summary || ''}
    ${formats.length ? `<section class="card zoneList"><h2>${esc(tr('按考試題型練習', 'Practise by exam task'))}</h2>
      <ul>${formats.map((s) => skillRow(s, stats)).join('')}</ul></section>` : ''}
    <section class="card zoneList"><h2>${esc(formats.length ? tr('其他課題', 'Other topics') : tr('逐個技能練習', 'Practise by skill'))}</h2>
      <ul>${rest.map((s) => skillRow(s, stats)).join('')}</ul></section>`;
}
