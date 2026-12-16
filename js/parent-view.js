import { L, getLang, gradeName } from './i18n.js';
import { GRADES, STRANDS, SUBJECTS } from './skills/index.js';
import { fmtNum, bi } from './util.js';
import { renderVisual } from './visuals.js';
import { assessmentLength, assessmentStrands, practiceEvidence } from './assessment.js';

const tr = (zh, en) => L(bi(zh, en));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function radar(rows) {
  // A radar needs at least three axes. The table covers years with fewer strands.
  if (rows.length < 3) return '';
  const position = (i, ratio) => {
    const angle = 2 * Math.PI * i / rows.length - Math.PI / 2;
    return [127 + Math.cos(angle) * 90 * ratio, 115 + Math.sin(angle) * 90 * ratio];
  };
  const points = (ratio) => rows.map((_, i) => position(i, ratio).join(',')).join(' ');
  return `<svg class="parentRadar" viewBox="0 0 254 234" role="img" aria-label="${esc(tr('各範疇近期正確率，詳細數值見表格', 'Radar of recent accuracy by strand, with scores in the table'))}">
    ${[.25,.5,.75,1].map((r) => `<polygon points="${points(r)}" fill="none" stroke="#bbc9dc"/>`).join('')}
    ${rows.map((_, i) => `<path d="M127 115 L${position(i, 1).join(' ')}" stroke="#bbc9dc"/>`).join('')}
    ${rows.every((r) => r.value !== null) ? `<polygon points="${rows.map((r, i) => position(i, r.value / 100).join(',')).join(' ')}" fill="#204fae22"/>` : ''}
    ${rows.map((row, i) => {
      const next = rows[(i + 1) % rows.length];
      const [x, y] = position(i, (row.value || 0) / 100), [lx, ly] = position(i, 1.17);
      return `${row.value !== null && next.value !== null ? `<path d="M${x} ${y} L${position(i + 1, next.value / 100).join(' ')}" fill="none" stroke="#204fae" stroke-width="2"/>` : ''}
      ${row.value !== null ? `<circle cx="${x}" cy="${y}" r="4" fill="#204fae"/>` : ''}
      <text x="${lx}" y="${ly}" dominant-baseline="middle" text-anchor="middle">${i + 1}</text>`;
    }).join('')}
  </svg>`;
}

export function evidenceCard(subject, grade, stats) {
  const { strands, skills } = practiceEvidence(subject, grade, stats);
  const started = skills.filter((skill) => skill.answers > 0).length;
  const needsWork = skills.filter((skill) => skill.ratio !== null && skill.ratio < 0.75)
    .sort((a, b) => a.ratio - b.ratio || b.answers - a.answers);
  const unseen = skills.filter((skill) => skill.ratio === null);
  const next = [...needsWork, ...unseen].slice(0, 3);
  const graphic = radar(strands);
  return `<section class="card evidenceCard">
    <div class="paperFilters">
      <h2>${esc(tr('學習進度', 'Progress by topic'))} · ${esc(gradeName(grade))}</h2>
      <label class="noprint">${esc(tr('年級', 'Year level'))}<select id="reportGrade">${GRADES.map((g) => `<option value="${g}" ${g === grade ? 'selected' : ''}>${esc(gradeName(g))}</option>`).join('')}</select></label>
    </div>
    <p class="muted">${esc(tr(`已練習 ${started}/${skills.length} 項技能。每項技能按最近最多五次作答計算，同一範疇的技能等權重。`, `${started} of ${skills.length} skills practised. Scores average up to five recent answers per skill, with equal weight per skill within each topic.`))}</p>
    <div class="parentEvidence ${graphic ? 'hasRadar' : ''}">${graphic}
      <table class="parentTable"><thead><tr><th>${esc(tr('範疇', 'Topic'))}</th><th>${esc(tr('正確率', 'Accuracy'))}</th><th>${esc(tr('技能覆蓋', 'Skills tried'))}</th></tr></thead>
      <tbody>${strands.map((row, i) => `<tr><th scope="row">${graphic ? `${i + 1}. ` : ''}${esc(L(STRANDS[row.id]))}</th>
      <td>${row.value === null ? esc(tr('未測試', 'Untested')) : `${row.value}% <small> · ${row.answers} ${esc(tr('題', 'answers'))}</small>`}</td><td>${row.seen}/${row.total}</td></tr>`).join('')}</tbody></table>
    </div>
    <h3>${esc(tr('下一步', 'What to practise next'))}</h3>
    ${next.length ? `<ul class="parentNext">${next.map((s) => `<li><span><b>${esc(L(s.name))}</b><small>${s.ratio === null ? esc(tr('未練習', 'Not yet practised')) : `${Math.round(s.ratio * 100)}% · ${s.answers} ${esc(tr('題', 'answers'))}`}</small></span><button class="btn soft noprint" data-act="drill" data-id="${s.id}">${esc(tr('練習', 'Practise'))}</button></li>`).join('')}</ul>` : ''}
    <p class="muted">${esc(tr('先練習較弱和未練習的技能，再做本年級評估。掌握本年級題目後，可試做下一年級的評估。', 'Work through the gaps and untested skills, then take a year assessment. When this year’s work feels secure, try the next year’s assessment.'))}</p>
    <button class="btn primary noprint" data-act="papers" data-grade="${grade}">${esc(tr('試卷與評估', 'Papers and assessments'))}</button>
  </section>`;
}

export function assessmentSummary(result) {
  const rows = Object.entries(assessmentStrands(result));
  return `<section class="card assessmentSummary">
    <h2>${esc(tr('最近全年級評估', 'Latest year assessment'))} · ${esc(gradeName(result.grade))}</h2>
    <p class="parentScore"><strong>${result.correct}/${result.total}</strong><span>${esc(tr(`已答 ${result.answered} 題`, `${result.answered} answered`))} · ${esc(new Date(result.completedAt).toLocaleDateString(getLang() === 'zh' ? 'zh-HK' : 'en-HK'))}</span></p>
    <table class="parentTable"><thead><tr><th>${esc(tr('範疇', 'Topic'))}</th><th>${esc(tr('答對題數', 'Correct'))}</th></tr></thead>
    <tbody>${rows.map(([id, row]) => `<tr><th scope="row">${esc(L(STRANDS[id]))}</th><td>${row.correct}/${row.total}</td></tr>`).join('')}</tbody></table>
  </section>`;
}

export function paperView({ subject, grade, questions, draft, rich, hasKey }) {
  const { count, minutes } = assessmentLength(grade);
  const subjectName = L(SUBJECTS[subject].name);
  return `
    <section class="card paperControls noprint">
      <h1>${esc(tr('試卷與評估', 'Papers and assessments'))}</h1>
      <div class="paperFilters">
        <label>${esc(tr('科目', 'Subject'))}<select id="paperSubject">${Object.values(SUBJECTS).map((s) => `<option value="${s.id}" ${s.id === subject ? 'selected' : ''}>${esc(L(s.name))}</option>`).join('')}</select></label>
        <label>${esc(tr('年級', 'Year level'))}<select id="paperGrade">${GRADES.map((g) => `<option value="${g}" ${g === grade ? 'selected' : ''}>${esc(gradeName(g))}</option>`).join('')}</select></label>
      </div>
      <div class="paperOptions">
        <div><h2>${esc(tr('列印練習卷', 'Printable practice paper'))}</h2>
          <p>${esc(tr(`${questions.length} 題原創練習題，可列印或儲存為 PDF。`, `${questions.length} original questions. Print or save as PDF.`))}</p>
          <label class="paperKey"><input type="checkbox" id="paperKey" ${hasKey ? 'checked' : ''}> ${esc(tr('包括答案', 'Include answer key'))}</label>
          <div class="paperButtons"><button class="btn primary" data-act="print">${esc(tr('列印試卷', 'Print paper'))}</button><button class="btn" data-act="new-paper">${esc(tr('換一份', 'New paper'))}</button></div>
        </div>
        <div><h2>${esc(tr('全年級評估', 'Year assessment'))}</h2>
          <p>${esc(tr(`${count} 題，${minutes} 分鐘，可返回修改答案。離開頁面後計時繼續。`, `${count} questions · ${minutes} minutes. Review answers before submitting. The timer keeps running if you leave.`))}</p>
          <button class="btn primary" data-act="start-exam">${esc(draft ? tr('繼續評估', 'Resume assessment') : tr('開始評估', 'Start assessment'))}</button>
          ${draft ? `<p class="tiny muted">${esc(tr('進行中', 'In progress'))} · ${esc(L(SUBJECTS[draft.subject].name))} · ${esc(gradeName(draft.grade))}</p>` : ''}
        </div>
      </div>
      <p class="muted">${esc(tr('評估涵蓋本網站題庫的技能。語文題測試閱讀及語文知識。', 'Assessments sample skills in the HK Learn question bank. Language papers cover reading and language knowledge.'))}</p>
      <details class="officialPapers"><summary>${esc(tr('考評局評估資源', 'Official HKEAA assessment resources'))}</summary>
        <p>${esc(tr('全港性系統評估提供小三、小六和中三的評估資源。', 'TSA resources are available for P3, P6 and S3.'))}</p>
        <a href="https://bca.hkeaa.edu.hk/web/TSA/en/PriPaperSchema.html" target="_blank" rel="noopener">${esc(tr('小學試卷及評卷參考', 'Primary papers and marking schemes'))}</a>
        <a href="https://hkbca.hkeaa.edu.hk/web/TSA/en/SecPaperSchema.html" target="_blank" rel="noopener">${esc(tr('中學試卷及評卷參考', 'Secondary papers and marking schemes'))}</a>
      </details>
    </section>
    <article class="card paperSheet">
      <h2>${esc(subjectName)} · ${esc(gradeName(grade))} · ${esc(tr('練習卷', 'Practice paper'))}</h2>
      <p>${esc(tr('姓名', 'Name'))} ____________________ &nbsp; ${esc(tr('日期', 'Date'))} ____________</p>
      <ol class="paperQuestions">${questions.map((q) => `<li>
        ${q.passage ? `<div class="passage">${rich(L(q.passage))}</div>` : ''}
        <p>${rich(L(q.text))}</p>
        ${q.visual ? `<div class="vis">${renderVisual(q.visual, getLang())}</div>` : ''}
        ${q.kind === 'choice' ? `<ol type="A" class="paperChoices">${q.choices.map((c) => `<li>${rich(L(c.label))}</li>`).join('')}</ol>` : `<p class="paperBlank">____________________ ${q.unit ? esc(L(q.unit)) : ''}</p>`}
      </li>`).join('')}</ol>
      ${hasKey ? `<section class="paperAnswers"><h2>${esc(tr('答案', 'Answer key'))}</h2><ol>${questions.map((q) => {
        if (q.kind === 'number') return `<li>${esc(fmtNum(q.answer))} ${q.unit ? esc(L(q.unit)) : ''}</li>`;
        const key = q.choices.findIndex((c) => c.correct);
        return `<li>${String.fromCharCode(65 + key)}. ${rich(L(q.choices[key].label))}</li>`;
      }).join('')}</ol></section>` : ''}
    </article>`;
}
