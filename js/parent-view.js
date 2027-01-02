import { L, getLang, gradeName } from './i18n.js';
import { GRADES, STRANDS, SUBJECTS, subjectsFor } from './skills/index.js';
import { TOPICS } from './skills/topics.js';
import { bi } from './util.js';
import { RETEST_DAYS, assessmentTopics, practiceEvidence, practiceLevel, topicEvidence, weakTopics } from './assessment.js';
import { SKILL_BY_ID } from './skills/index.js';

const tr = (zh, en) => L(bi(zh, en));
const topicName = (id) => L(TOPICS[id] || STRANDS[id] || bi(id, id));
const LEVELS = { building: bi('仍在打基礎', 'Building'), developing: bi('漸見掌握', 'Developing'), secure: bi('掌握穩固', 'Secure') };
const levelTag = (correct, total) => {
  const id = practiceLevel(correct, total);
  return id ? `<span class="pLevel pLevel-${id}">${esc(L(LEVELS[id]))}</span>` : `<small>${esc(tr('題數太少', 'Too few to say'))}</small>`;
};
const day = (time) => new Date(time).toLocaleDateString(getLang() === 'zh' ? 'zh-HK' : 'en-HK', { day: 'numeric', month: 'short' });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function labelLines(label, limit) {
  if (getLang() === 'zh') {
    const chars = [...label];
    return chars.length > 7 && limit < 20 ? [chars.slice(0, Math.ceil(chars.length / 2)).join(''), chars.slice(Math.ceil(chars.length / 2)).join('')] : [label];
  }
  const lines = [];
  for (const word of label.split(' ')) {
    const last = lines.at(-1);
    if (last && last.length + word.length + 1 <= limit) lines[lines.length - 1] += ' ' + word;
    else lines.push(word);
  }
  return lines;
}

function radar(rows) {
  if (rows.length < 3) return '';
  const position = (i, ratio) => {
    const angle = 2 * Math.PI * i / rows.length - Math.PI / 2;
    return [180 + Math.cos(angle) * 87 * ratio, 144 + Math.sin(angle) * 87 * ratio];
  };
  const points = (ratio) => rows.map((_, i) => position(i, ratio).join(',')).join(' ');
  const series = (field) => `<g class="radarSeries ${field}">
    ${rows.every((row) => row[field] !== null) ? `<polygon class="radarFill" points="${rows.map((row, i) => position(i, row[field] / 100).join(',')).join(' ')}"/>` : ''}
    ${rows.map((row, i) => {
      if (row[field] === null) return '';
      const [x, y] = position(i, row[field] / 100);
      const next = rows[(i + 1) % rows.length][field];
      return `${next !== null ? `<path d="M${x} ${y} L${position(i + 1, next / 100).join(' ')}"/>` : ''}<circle cx="${x}" cy="${y}" r="4"/>`;
    }).join('')}
  </g>`;
  return `<svg class="parentRadar" viewBox="0 0 360 292" role="img" aria-label="${esc(tr('學習進度雷達圖，詳細數值見下方。', 'Learning progress radar. Scores are listed below.'))}">
    <g class="radarGrid">
      ${[.25, .5, .75, 1].map((r) => `<polygon points="${points(r)}"/>`).join('')}
      ${rows.map((row, i) => `<path class="${row.upcoming ? 'outsideGrade' : row.revision ? 'revision' : ''}" d="M180 144 L${position(i, 1).join(' ')}"/>`).join('')}
    </g>
    ${series('value')}${series('previous')}
    ${rows.map((row, i) => {
      const [outerX, outerY] = position(i, 1);
      const x = 180 + (outerX - 180) * 1.49;
      const y = 144 + (outerY - 144) * 1.40;
      const lines = labelLines(row.label, Math.abs(x - 180) > 40 ? 13 : 25);
      return `<text class="${row.upcoming ? 'outsideGrade' : row.revision ? 'revision' : ''}" x="${x}" y="${y - (lines.length - 1) * 7}" dominant-baseline="middle" text-anchor="middle">${lines.map((line, n) => `<tspan x="${x}" dy="${n ? 15 : 0}">${esc(line)}</tspan>`).join('')}</text>`;
    }).join('')}
  </svg>`;
}

// The card on the home page. It shows the same topic chart as the parent report, one subject at a time.
export function subjectProgressCard(grade, stats, subjectId = 'maths') {
  const subject = SUBJECTS[subjectId]?.grades.includes(grade) ? SUBJECTS[subjectId] : SUBJECTS.maths;
  const { rows: topicRows, skills } = topicEvidence(subject.id, grade, stats);
  const rows = topicRows.map((row) => ({ ...row, label: topicName(row.id), value: row.value ?? 0 }));
  const tried = skills.filter((skill) => skill.answers > 0);
  const overall = tried.length ? Math.round(100 * tried.reduce((sum, skill) => sum + skill.ratio, 0) / tried.length) : 0;
  const graphic = radar(rows);
  return `<section class="card subjectProgress" aria-labelledby="subjectProgressTitle">
    <h2 id="subjectProgressTitle">${esc(tr('學習進度', 'Learning progress'))} · ${esc(gradeName(grade))}</h2>
    <div class="subjects progressTabs" role="group" aria-label="${esc(tr('科目', 'Subject'))}">${subjectsFor(grade).map((x) => `<button class="subj ${x.id === subject.id ? 'on' : ''}" aria-pressed="${x.id === subject.id}" data-act="progress-subject" data-id="${x.id}"><span aria-hidden="true">${x.emoji}</span> ${esc(L(x.name))}</button>`).join('')}</div>
    <div class="subjectProgressBody">
      ${graphic || ''}
      <div>
        <p class="progressTotal"><strong>${overall}%</strong> <span>${esc(tried.length
          ? tr(`已練習 ${tried.length}/${skills.length} 項技能`, `${tried.length} of ${skills.length} skills tried`)
          : tr('未開始練習', 'No practice yet'))}</span></p>
        <ul class="topicBars">${rows.map((row) => `<li class="${row.revision ? 'revision' : row.upcoming ? 'outsideGrade' : ''}">
          <span>${esc(row.label)}</span><i style="--v:${row.value}%"></i><b>${row.upcoming ? '—' : `${row.value}%`}</b></li>`).join('')}</ul>
        <button class="btn soft" data-act="report" data-subject="${subject.id}">${esc(tr('查看完整報告', 'Open the full report'))}</button>
      </div>
    </div>
    <p class="tiny muted">${esc(tr('近期正確率。斜體範疇來自較低年級，用來温習基礎。', 'Recent accuracy. Italic topics come from earlier years, to keep the basics fresh.'))}</p>
  </section>`;
}

export function evidenceCard(subject, grade, stats) {
  const { rows: topicRows, skills } = topicEvidence(subject, grade, stats);
  const started = skills.filter((skill) => skill.answers > 0).length;
  const needsWork = skills.filter((skill) => skill.ratio !== null && skill.ratio < 0.75)
    .sort((a, b) => a.ratio - b.ratio || b.answers - a.answers);
  const unseen = skills.filter((skill) => skill.ratio === null);
  const next = [...needsWork, ...unseen].slice(0, 3);
  const rows = topicRows.map((row) => ({ ...row, label: topicName(row.id) }));
  const graphic = radar(rows.map((row) => ({ ...row, value: row.value ?? 0 })));
  const hasPrevious = rows.some((row) => row.previous !== null);
  const hasRevision = rows.some((row) => row.revision);
  const hasUpcoming = rows.some((row) => row.upcoming);
  return `<section class="card evidenceCard">
    <div class="paperFilters">
      <h2>${esc(tr('學習進度圖', 'Learning progress'))} · ${esc(gradeName(grade))}</h2>
      <label class="noprint">${esc(tr('年級', 'Year level'))}<select id="reportGrade">${GRADES.map((g) => `<option value="${g}" ${g === grade ? 'selected' : ''}>${esc(gradeName(g))}</option>`).join('')}</select></label>
    </div>
    <div class="parentEvidence ${graphic ? 'hasRadar' : ''}">
      ${graphic ? `<figure class="progressFigure">${graphic}
        <figcaption class="radarLegend">
          <span class="recent">${esc(tr('近期練習', 'Recent practice'))}</span>
          ${hasPrevious ? `<span class="earlier">${esc(tr('較早練習', 'Earlier practice'))}</span>` : ''}
        </figcaption>
      </figure>` : ''}
      <div>
        <table class="parentTable"><thead><tr><th>${esc(tr('範疇', 'Topic'))}</th><th>${esc(tr('近期', 'Recent'))}</th>
          ${hasPrevious ? `<th>${esc(tr('較早', 'Earlier'))}</th>` : ''}
          <th>${esc(tr('技能覆蓋', 'Skills tried'))}</th></tr></thead>
        <tbody>${rows.map((row) => `<tr${row.revision ? ' class="revision"' : row.upcoming ? ' class="outsideGrade"' : ''}><th scope="row">${esc(row.label)}${row.revision ? ` <small>${esc(tr('温習', 'revision'))}</small>` : row.upcoming ? ` <small>${esc(tr('之後學習', 'later'))}</small>` : ''}</th>
          <td>${row.value ?? 0}% <small>· ${row.value === null ? esc(tr('未評估', 'Unassessed')) : `${row.answers} ${esc(tr('題', 'answers'))}`}</small>${row.value !== null && row.answers >= 3 ? ' ' + levelTag(row.value, 100) : ''}</td>
          ${hasPrevious ? `<td>${row.previous === null ? '—' : `${row.previous}%`}</td>` : ''}
          <td>${row.upcoming ? '—' : `${row.seen}/${row.total}`}</td></tr>`).join('')}</tbody></table>
        ${!graphic ? `<p class="tiny muted">${esc(tr('這個年級的範疇太少，正確率以表格顯示。', 'This year has fewer than three topics, so scores are shown in the table.'))}</p>` : ''}
        ${rows.some((row) => row.value === null) ? `<p class="tiny muted">${esc(tr('未有作答紀錄的範疇在圖中顯示為 0%。', 'The chart shows 0% for topics with no recorded answers.'))}</p>` : ''}
        ${hasRevision ? `<p class="tiny muted">${esc(tr('標示「温習」的範疇來自較低年級，用來顯示基礎是否穩固。', 'Topics marked revision come from earlier years, to show whether the foundations are secure.'))}</p>` : ''}
        ${hasUpcoming ? `<p class="tiny muted">${esc(tr('灰色範疇會在較高年級學習。', 'Grey topics are studied in later years.'))}</p>` : ''}
        ${hasPrevious
          ? `<p class="tiny muted">${esc(tr('較早分數使用同一批技能在近期五題之前的三至五次作答。', 'Earlier scores use the preceding three to five answers per skill, for the same set of skills.'))}</p>`
          : `<p class="tiny muted">${esc(tr('每項已練習的技能最少作答八次後，便可比較較早的分數。', 'Earlier scores appear once each practised skill in the topic has at least eight recorded answers.'))}</p>`}
      </div>
    </div>
    <p class="muted">${esc(tr(`已練習 ${started}/${skills.length} 項技能。每項技能按最近最多五次作答計算，同一範疇的技能等權重。`, `${started} of ${skills.length} skills practised. Recent accuracy uses up to five answers per skill. Each practised skill has equal weight within its topic.`))}</p>
    <h3>${esc(tr('下一步', 'What to practise next'))}</h3>
    ${next.length ? `<ul class="parentNext">${next.map((s) => `<li><span><b>${esc(L(s.name))}</b><small>${s.ratio === null ? esc(tr('未練習', 'Not yet practised')) : `${Math.round(s.ratio * 100)}% · ${s.answers} ${esc(tr('題', 'answers'))}`}</small></span><button class="btn soft noprint" data-act="drill" data-id="${s.id}">${esc(tr('練習', 'Practise'))}</button></li>`).join('')}</ul>` : ''}
    <p class="muted">${esc(tr('先練習較弱和未練習的技能，再做本年級評估。掌握本年級題目後，可試做下一年級的評估。', 'Work through the gaps and untested skills, then take a year assessment. When this year’s work feels secure, try the next year’s assessment.'))}</p>
    <button class="btn primary noprint" data-act="assessments" data-grade="${grade}">${esc(tr('前往評估', 'Open assessments'))}</button>
  </section>`;
}

function nextSteps(result) {
  const weak = weakTopics(result);
  const due = result.completedAt + RETEST_DAYS * 86400000;
  const ready = Date.now() >= due;
  return `<h3>${esc(tr('下一步', 'What to do next'))}</h3>
    ${weak.length ? `<ol class="nextSteps">${weak.map((w) => `<li><span><b>${esc(topicName(w.id))}</b><small>${w.correct}/${w.total} · ${esc(L(SKILL_BY_ID[w.skillId].name))}</small></span><button class="btn soft noprint" data-act="assessment-drill" data-id="${w.skillId}">${esc(tr('練習', 'Practise'))}</button></li>`).join('')}</ol>`
    : `<p>${esc(tr('這次全部答對。可以試做下一年級的試卷。', 'Every question was right. Try a paper from the next year.'))}</p>`}
    <p>${esc(ready ? tr('現在可以重測，看看有沒有進步。', 'It’s time to retest and see what has changed.') : tr(`先練習，${day(due)}後重測。`, `Practise first, then retest from ${day(due)}.`))}</p>
    <button class="btn ${ready ? 'primary' : 'ghost'} noprint" data-act="retest" data-subject="${result.subject}" data-grade="${result.grade}">${esc(ready ? tr('開始重測', 'Start the retest') : tr('現在重測', 'Retest now'))}</button>`;
}

export function assessmentSummary(result) {
  const rows = Object.entries(assessmentTopics(result));
  const before = result.previous;
  return `<section class="card assessmentSummary">
    <h2>${esc(tr('最近全年級評估', 'Latest year assessment'))} · ${esc(gradeName(result.grade))}</h2>
    <p class="parentScore"><strong>${result.correct}/${result.total}</strong><span>${esc(tr(`已答 ${result.answered} 題`, `${result.answered} answered`))} · ${esc(new Date(result.completedAt).toLocaleDateString(getLang() === 'zh' ? 'zh-HK' : 'en-HK'))}</span></p>
    <p>${levelTag(result.correct, result.total)}${before ? ` <span class="muted">${esc(tr(`上次（${day(before.completedAt)}）${before.correct}/${before.total}`, `Last time (${day(before.completedAt)}) ${before.correct}/${before.total}`))}</span>` : ''}</p>
    <table class="parentTable"><thead><tr><th>${esc(tr('範疇', 'Topic'))}</th><th>${esc(tr('答對題數', 'Correct'))}</th>${before ? `<th>${esc(tr('上次', 'Last time'))}</th>` : ''}<th>${esc(tr('練習水平', 'Practice level'))}</th></tr></thead>
    <tbody>${rows.map(([id, row]) => `<tr><th scope="row">${esc(topicName(id))}</th><td>${row.correct}/${row.total}</td>${before ? `<td>${before.topics[id] ? `${before.topics[id].correct}/${before.topics[id].total}` : '—'}</td>` : ''}<td>${levelTag(row.correct, row.total)}</td></tr>`).join('')}</tbody></table>
    <p class="tiny muted">${esc(tr('練習水平只反映本網站的練習結果，並非學校派位組別。', 'Practice levels reflect results on this site only. They are not a school banding.'))}</p>
    ${nextSteps(result)}
  </section>`;
}
