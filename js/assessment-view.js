import { L, getLang, gradeName } from './i18n.js';
import { GRADES, SUBJECTS } from './skills/index.js';
import { fmtNum, bi } from './util.js';
import { renderVisual } from './visuals.js';
import { assessmentLength } from './assessment.js';

const tr = (zh, en) => L(bi(zh, en));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function assessmentNav(active) {
  const tabs = [
    ['exams', '#assessments', '限時評估', 'Timed exams'],
    ['papers', '#assessments/papers', '練習卷', 'Practice papers'],
    ['past', '#assessments/past-papers', '歷屆試卷', 'Past papers'],
  ];
  return `<header class="card assessmentHeader noprint">
    <h1>${esc(tr('評估', 'Assessments'))}</h1>
    <nav class="assessmentNav" aria-label="${esc(tr('評估分類', 'Assessment sections'))}">${tabs.map(([id, href, zh, en]) =>
      `<a class="btn soft" href="${href}" ${active === id ? 'aria-current="page"' : ''}>${esc(tr(zh, en))}</a>`).join('')}
    </nav>
  </header>`;
}

function assessmentFilters(subject, grade) {
  return `<div class="paperFilters">
    <label>${esc(tr('科目', 'Subject'))}<select id="paperSubject">${Object.values(SUBJECTS).map((s) => `<option value="${s.id}" ${s.id === subject ? 'selected' : ''}>${esc(L(s.name))}</option>`).join('')}</select></label>
    <label>${esc(tr('年級', 'Year level'))}<select id="paperGrade">${GRADES.map((g) => `<option value="${g}" ${g === grade ? 'selected' : ''}>${esc(gradeName(g))}</option>`).join('')}</select></label>
  </div>`;
}

const adultReads = () => tr('成人可朗讀題目，孩子可指圖或口頭作答。', 'An adult can read the questions aloud. Children can point or answer orally.');

function languageActivity(subject, grade) {
  const inChinese = subject === 'chinese';
  const task = grade <= 0
    ? (inChinese
      ? tr('想像你在街市看見一檔水果。選一種水果，用廣東話說出它的名字和顏色。成人可先示範，再請孩子試試。', 'Imagine a fruit stall at the market. Name one fruit in Cantonese and say what colour it is. An adult can give an example first.')
      : tr('想像你在街市看見一檔水果。選一種水果，用英文說出它的名字和顏色。成人可先示範，再請孩子試試。', 'Imagine a fruit stall at the market. Name one fruit in English and say what colour it is. An adult can give an example first.'))
    : grade <= 3
      ? tr('告訴朋友你去香港某個地方的一次經歷。先口頭說一次，再寫兩至四句。寫出地點和發生的一件事。', 'Tell a friend about a visit to somewhere in Hong Kong. Say it aloud first, then write two to four sentences. Include where you went and one thing that happened.')
      : grade <= 6
        ? tr('寫一張便條，邀請同學參加社區花園的活動。寫出日期、時間、集合地點和要帶的物品。然後口頭介紹活動。', 'Write a note inviting a classmate to a community garden event. Include the day, time, meeting point and what to bring. Then explain the plan aloud.')
        : grade <= 9
          ? tr('為學校通訊寫一段短文，建議改善校園的一個地方。解釋建議、給出理由，並說明同學如何受惠。然後向一位聽眾簡介。', 'Write a short piece for your school newsletter proposing one improvement to the school. Explain the idea, give a reason and describe who would benefit. Then present it briefly to a listener.')
          : tr('建議學校採用一個減少午膳浪費的方法。為校方寫一篇短文，提出建議、解釋理由，並回應一項可預見的異議。然後口頭總結。', 'Write a short proposal recommending how your school could reduce lunch waste. Explain your reasoning and address one likely objection. Then summarise it aloud.');
  const direction = grade <= 0 ? '' : tr(inChinese ? '請用中文完成。' : '請用英文完成。', inChinese ? 'Respond in Chinese.' : 'Respond in English.');
  return `<section class="paperActivity"><h3>${esc(grade <= 0 ? tr('口語活動', 'Speaking activity') : tr('口語及寫作活動', 'Speaking and writing activity'))}</h3>
    <p>${esc(task)} ${esc(direction)}</p>
    <p class="muted">${esc(tr('這項活動由成人或老師帶領，不計分。', 'An adult or teacher can lead this activity. It is unscored.'))}</p></section>`;
}

export function examStartView({ subject, grade, draft, now }) {
  const { count, minutes } = assessmentLength(grade);
  return `<section class="card noprint">
    <h2>${esc(tr('全年級評估', 'Year assessment'))}</h2>
    ${draft ? `<div class="assessmentResume">
      <strong>${esc(L(SUBJECTS[draft.subject].name))} · ${esc(gradeName(draft.grade))}</strong>
      <button class="btn primary" data-act="start-exam">${esc(draft.deadline <= now
        ? tr('查看評估結果', 'View assessment results')
        : tr('繼續評估', 'Resume assessment'))}</button>
    </div>` : ''}
    ${assessmentFilters(subject, grade)}
    ${draft ? '' : `<p>${esc(tr(`${count} 題 · ${minutes} 分鐘`, `${count} questions · ${minutes} minutes`))}</p>
      <button class="btn primary" data-act="start-exam">${esc(tr('開始評估', 'Start assessment'))}</button>`}
    <p class="muted">${esc(tr('交卷前可返回修改答案。離開頁面後計時繼續。', 'You can review answers before submitting. The timer keeps running if you leave.'))}</p>
    <p class="muted">${esc(tr('評估抽樣涵蓋本網站題庫的技能。各校的語文教學進度可能不同。', 'The assessment samples skills from the question bank. Schools may teach language topics in a different order.'))}</p>
    ${subject !== 'maths' ? `<p class="muted">${esc(grade <= 0 ? adultReads() : tr('語文評估測試理解和語文知識。口語及寫作活動在練習卷內。', 'Language exams assess comprehension and language knowledge. Speaking and writing activities are available in the practice papers.'))}</p>` : ''}
  </section>`;
}

export function pastPapersView() {
  return `<section class="card officialPapers">
    <h2>${esc(tr('考評局全港性系統評估（TSA）', 'Official HKEAA TSA papers'))}</h2>
    <p>${esc(tr('考評局提供小三、小六和中三的評估試卷及評卷參考。', 'The HKEAA publishes assessment papers and marking schemes for P3, P6 and S3.'))}</p>
    <div class="paperButtons">
      <a class="btn soft" href="https://bca.hkeaa.edu.hk/web/TSA/en/PriPaperSchema.html" target="_blank" rel="noopener">${esc(tr('小三及小六試卷', 'P3 and P6 papers'))}</a>
      <a class="btn soft" href="https://hkbca.hkeaa.edu.hk/web/TSA/en/SecPaperSchema.html" target="_blank" rel="noopener">${esc(tr('中三試卷', 'S3 papers'))}</a>
    </div>
  </section>`;
}

export function paperView({ subject, grade, questions, rich, hasKey }) {
  const subjectName = L(SUBJECTS[subject].name);
  return `
    <section class="card paperControls noprint">
      <h2>${esc(tr('列印練習卷', 'Printable practice paper'))}</h2>
      ${assessmentFilters(subject, grade)}
      <p>${esc(tr(`${questions.length} 題原創練習題，可列印或儲存為 PDF。`, `${questions.length} original questions. Print or save as PDF.`))}</p>
      <label class="paperKey"><input type="checkbox" id="paperKey" ${hasKey ? 'checked' : ''}> ${esc(tr('包括答案', 'Include answer key'))}</label>
      <div class="paperButtons"><button class="btn primary" data-act="print">${esc(tr('列印試卷', 'Print paper'))}</button><button class="btn" data-act="new-paper">${esc(tr('換一份', 'New paper'))}</button></div>
    </section>
    <article class="card paperSheet">
      <h2>${esc(subjectName)} · ${esc(gradeName(grade))} · ${esc(tr('練習卷', 'Practice paper'))}</h2>
      <p>${esc(tr('姓名', 'Name'))} ____________________ &nbsp; ${esc(tr('日期', 'Date'))} ____________</p>
      ${grade <= 0 && subject !== 'maths' ? `<p>${esc(adultReads())}</p>` : ''}
      <ol class="paperQuestions">${questions.map((q) => `<li>
        ${q.passage ? `<div class="passage">${rich(L(q.passage))}</div>` : ''}
        <p>${rich(L(q.text))}</p>
        ${q.visual ? `<div class="vis">${renderVisual(q.visual, getLang())}</div>` : ''}
        ${q.kind === 'choice' ? `<ol type="A" class="paperChoices">${q.choices.map((c) => `<li>${rich(L(c.label))}</li>`).join('')}</ol>` : `<p class="paperBlank">____________________ ${q.unit ? esc(L(q.unit)) : ''}</p>`}
      </li>`).join('')}</ol>
      ${subject !== 'maths' ? languageActivity(subject, grade) : ''}
      ${hasKey ? `<section class="paperAnswers"><h2>${esc(tr('答案', 'Answer key'))}</h2><ol>${questions.map((q) => {
        if (q.kind === 'number') return `<li>${esc(fmtNum(q.answer))} ${q.unit ? esc(L(q.unit)) : ''}</li>`;
        const key = q.choices.findIndex((c) => c.correct);
        return `<li>${String.fromCharCode(65 + key)}. ${rich(L(q.choices[key].label))}</li>`;
      }).join('')}</ol></section>` : ''}
    </article>`;
}
