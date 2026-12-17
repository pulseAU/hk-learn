import { L, getLang, gradeName } from './i18n.js';
import { GRADES, SUBJECTS } from './skills/index.js';
import { fmtNum, bi } from './util.js';
import { renderVisual } from './visuals.js';
import { printHead, nameDateScore } from './print-sheet.js';
import { assessmentLength } from './assessment.js';
import { WRITTEN_PAPERS, writtenPaperName, writtenPaperTotal } from './written-papers.js';

const tr = (zh, en) => L(bi(zh, en));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function assessmentNav(active) {
  const tabs = [
    ['exams', '#assessments', '年級評估', 'Year assessments'],
    ['written', '#assessments/written', '模擬練習', 'Exam-style papers'],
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

export function examStartView({ subject, grade, draft, now, guidedComplete }) {
  const { count, minutes } = assessmentLength(grade);
  const guided = minutes === null;
  const draftGuided = draft?.grade <= 0;
  return `<section class="card noprint">
    <h2>${esc(guided ? tr('成人陪伴活動', 'Adult-guided activities') : tr('全年級評估', 'Year assessment'))}</h2>
    ${guidedComplete && guided ? `<p class="panel ok" role="status">${esc(tr('活動完成。可以和孩子聊聊哪道題最有趣。', 'Activity complete. Talk with your child about a question they enjoyed.'))}</p>` : ''}
    ${draft ? `<div class="assessmentResume">
      <strong>${esc(L(SUBJECTS[draft.subject].name))} · ${esc(gradeName(draft.grade))}</strong>
      <button class="btn primary" data-act="start-exam">${esc(draftGuided ? tr('繼續活動', 'Resume activity') : draft.deadline <= now
        ? tr('查看評估結果', 'View assessment results') : tr('繼續評估', 'Resume assessment'))}</button>
    </div>` : ''}
    ${assessmentFilters(subject, grade)}
    ${draft ? '' : `<p>${esc(guided ? tr('不設時限或分數。成人可陪同孩子隨時停下。', 'Take your time together. The activity has no timer or score.') : tr(count + ' 題 · ' + minutes + ' 分鐘', count + ' questions · ' + minutes + ' minutes'))}</p>
      <button class="btn primary" data-act="start-exam">${esc(guided ? tr('開始活動', 'Start activity') : tr('開始評估', 'Start assessment'))}</button>`}
    ${guided ? `<p class="muted">${esc(adultReads())}</p>` : `<p class="muted">${esc(tr('交卷前可返回修改答案。離開頁面後計時繼續。', 'You can review answers before submitting. The timer keeps running if you leave.'))}</p>
    <p class="muted">${esc(tr('這份評估抽樣涵蓋本網站題庫的技能。', 'This assessment samples skills from the question bank.'))}
    <a href="#assessments/written">${esc(tr('另做設有評分指引的模擬練習', 'Open exam-style papers with marking guides'))}</a></p>`}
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
      ${printHead({
        title: `${subjectName} · ${tr('練習卷', 'Practice paper')}`,
        sub: gradeName(grade),
        fields: nameDateScore(questions.length),
        note: tr('請在每題下方作答。完成後交由家長或老師核對。', 'Answer each question below it. An adult can check the answers afterwards.'),
      })}
      ${grade <= 0 && subject !== 'maths' ? `<p>${esc(adultReads())}</p>` : ''}
      <ol class="paperQuestions">${questions.map((q) => `<li>
        ${q.passage ? `<div class="passage">${rich(L(q.passage))}</div>` : ''}
        <p>${rich(L(q.text))}</p>
        ${q.visual ? `<div class="vis">${renderVisual(q.visual, getLang())}</div>` : ''}
        ${q.kind === 'choice' ? `<ol type="A" class="paperChoices">${q.choices.map((c) => `<li>${rich(L(c.label))}</li>`).join('')}</ol>` : `<p class="paperBlank">____________________ ${q.unit ? esc(L(q.unit)) : ''}</p>`}
      </li>`).join('')}</ol>
      ${subject !== 'maths' ? languageActivity(subject, grade) : ''}
      ${hasKey ? `<section class="paperAnswers">${printHead({ title: tr('答案', 'Answer key'), sub: `${subjectName} · ${gradeName(grade)}` })}<ol>${questions.map((q) => {
        if (q.kind === 'number') return `<li>${esc(fmtNum(q.answer))} ${q.unit ? esc(L(q.unit)) : ''}</li>`;
        const key = q.choices.findIndex((c) => c.correct);
        return `<li>${String.fromCharCode(65 + key)}. ${rich(L(q.choices[key].label))}</li>`;
      }).join('')}</ol></section>` : ''}
    </article>`;
}

export function writtenPaperView({ id, hasKey, rich, canRead }) {
  const paper = WRITTEN_PAPERS[id];
  const total = writtenPaperTotal(paper);
  const labels = Object.keys(WRITTEN_PAPERS);
  const marks = (points) => tr(points + ' 分', points + (points === 1 ? ' mark' : ' marks'));
  const box = (number) => Array.from({ length: number }, () => '<div class="writtenLine"></div>').join('');
  const audio = paper.sections.find((section) => section.audio)?.audio;
  return `<section class="card paperControls noprint">
    <h2>${esc(tr('模擬練習', 'Exam-style papers'))}</h2>
    <nav class="assessmentNav" aria-label="${esc(tr('選擇練習卷', 'Choose a paper'))}">
      ${labels.map((key) => `<a class="btn soft" href="#assessments/written/${key}" ${key === id ? 'aria-current="page"' : ''}>
        ${esc((key === 'senior' ? '' : tr('小三 ', 'P3 ')) + L(writtenPaperName(key)))}</a>`).join('')}
    </nav>
    <p>${esc(tr('原創練習。寫下答案後，由成人按評分指引評閱。', 'Write your answers, then ask an adult to mark them using the marking guide.'))}</p>
    <label class="paperKey"><input type="checkbox" id="writtenKey" ${hasKey ? 'checked' : ''}> ${esc(tr('包括評分指引及聆聽講稿', 'Include marking guide and listening script'))}</label>
    <button class="btn primary" data-act="print">${esc(tr('列印試卷', 'Print paper'))}</button>
  </section>
  <article class="card paperSheet writtenSheet">
    ${printHead({
      title: L(paper.title),
      sub: tr('建議時間 ' + paper.minutes + ' 分鐘 · 共 ' + total + ' 分', 'Suggested time ' + paper.minutes + ' minutes · ' + total + ' marks'),
      fields: nameDateScore(total),
    })}
    ${paper.sections.map((section) => `<section class="writtenSection">
      <h3>${esc(L(section.title))}</h3>
      ${section.passage ? `<div class="passage">${rich(L(section.passage))}</div>` : ''}
      ${section.audio ? `<p>${esc(tr('先讀題目。聆聽兩次，再寫答案。成人可用評分指引的講稿朗讀。', 'Read the questions first. Listen twice, then write your answers. An adult can read the script in the marking guide.'))}</p>
        ${canRead ? `<p class="noprint"><button type="button" class="btn soft" data-act="read-written">${esc(tr('播放聆聽材料', 'Play listening passage'))}</button></p>` : ''}
        <p class="quizSpeechStatus tiny noprint" role="status"></p>` : ''}
      <ol class="paperQuestions">${section.items.map((q) => `<li>
        <p>${rich(L(q.prompt))}${q.marks ? ` <span class="writtenMarks">[${esc(marks(q.marks))}]</span>` : ''}</p>
        ${q.table ? `<div class="vis">${renderVisual(q.table, getLang())}</div>` : ''}
        ${q.grid ? `<svg class="writtenGrid" viewBox="0 0 320 160" role="img" aria-label="${esc(tr('可繪圖的空白方格', 'Blank grid for the chart'))}"><defs><pattern id="paperGrid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0 H0 V16" fill="none" stroke="#a4aba9" stroke-width="1"/></pattern></defs><rect width="320" height="160" fill="url(#paperGrid)" stroke="#737d79"/></svg>` : ''}
        ${box(q.lines)}
      </li>`).join('')}</ol>
    </section>`).join('')}
    ${hasKey ? `<section class="paperAnswers">
      ${printHead({ title: tr('評分指引', 'Marking guide'), sub: L(paper.title) })}
      ${audio ? `<h3>${esc(tr('聆聽講稿', 'Listening script'))}</h3><p>${esc(audio.text)}</p>` : ''}
      ${paper.sections.map((section) => `<h3>${esc(L(section.title))}</h3><ol>
        ${section.items.map((q) => `<li>${rich(L(q.key))}</li>`).join('')}
      </ol>`).join('')}
    </section>` : ''}
  </article>`;
}
