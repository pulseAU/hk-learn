import { L, getLang, gradeName } from './i18n.js';
import { GRADES, STRANDS, SUBJECTS, subjectsFor } from './skills/index.js';
import { isArrange } from './answers.js';
import { TOPICS } from './skills/topics.js';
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
    ['papers', '#assessments/papers', '出試卷', 'Make a paper'],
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
    <label>${esc(tr('科目', 'Subject'))}<select id="paperSubject">${subjectsFor(grade).map((s) => `<option value="${s.id}" ${s.id === subject ? 'selected' : ''}>${esc(L(s.name))}</option>`).join('')}</select></label>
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
    ${subject === 'putonghua' ? esc(tr('口語和發音不在評分範圍。', 'Speaking and pronunciation aren’t measured.')) : ''}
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

// On paper, groups are lettered for the child to write in, and steps are numbered in the boxes.
const arrangeOnPaper = (q, rich) => `${q.kind === 'sort'
  ? `<p>${q.bins.map((b, i) => `<b>${'ABC'[i]}</b> ${rich(L(b))}`).join('&emsp;')}</p>`
  : `<p>${esc(tr('在空格寫上次序 1、2、3……', 'Write 1, 2, 3 … in the boxes.'))}</p>`}
  <ul class="paperArrange">${q.items.map((item) => `<li><span class="paperBox"></span> ${rich(L(item))}</li>`).join('')}</ul>`;

export const PAPER_SIZES = [10, 20, 30, 40];

export function paperView({ subject, grade, paper, topics, selected, count, rich, hasKey, sayButton = () => '' }) {
  const subjectName = L(SUBJECTS[subject].name);
  const scored = grade > 0;
  const marks = (n) => tr(n + ' 分', n + (n === 1 ? ' mark' : ' marks'));
  const sectionName = (s, i) => `${tr('甲乙丙丁戊己庚辛'[i] + '部', 'Section ' + 'ABCDEFGH'[i])} · ${L(STRANDS[s.strand])}`;
  let number = 0;
  const body = paper.sections.map((section, i) => {
    let shown = '';
    const first = number + 1;
    const items = section.questions.map((q) => {
      number++;
      const passage = q.passage && JSON.stringify(q.passage) !== shown ? `<div class="passage">${rich(L(q.passage))}</div>` : '';
      shown = q.passage ? JSON.stringify(q.passage) : '';
      return `<li${q.keepForm ? ' data-keep' : ''}>${passage}
        <p>${rich(L(q.text))}${scored ? ` <span class="writtenMarks">[${esc(marks(q.marks - (q.followUp ? 1 : 0)))}]</span>` : ''} ${sayButton(`paper-${number}`, q)}</p>
        ${q.visual ? `<div class="vis">${renderVisual(q.visual, getLang())}</div>` : ''}
        ${isArrange(q) ? arrangeOnPaper(q, rich) : q.kind === 'choice' ? `<ol type="A" class="paperChoices">${q.choices.map((c) => `<li>${rich(L(c.label))}</li>`).join('')}</ol>`
    : `${subject === 'maths' && grade > 0 ? `<p class="paperWorking">${esc(tr('列式：', 'Working:'))}</p><div class="writtenLine"></div><div class="writtenLine"></div>` : ''}<p class="paperBlank">${esc(tr('答案：', 'Answer:'))} ____________________ ${q.unit ? esc(L(q.unit)) : ''}</p>`}
        ${q.followUp ? `<p>${rich(L(q.followUp.text))}${scored ? ` <span class="writtenMarks">[${esc(marks(1))}]</span>` : ''}</p><div class="writtenLine"></div><div class="writtenLine"></div>` : ''}
      </li>`;
    }).join('');
    return `<section class="writtenSection"><h3>${esc(sectionName(section, i))}${scored ? ` <span class="writtenMarks">(${esc(marks(section.marks))})</span>` : ''}</h3>
      <ol class="paperQuestions" start="${first}">${items}</ol></section>`;
  }).join('');
  let answer = 0;
  const key = paper.sections.map((section, i) => {
    const first = answer + 1;
    const items = section.questions.map((q) => {
      answer++;
      let right;
      if (isArrange(q)) right = rich(L(q.explain));
      else if (q.kind === 'number') right = `${esc(fmtNum(q.answer))} ${q.unit ? esc(L(q.unit)) : ''}`;
      else {
        const at = q.choices.findIndex((c) => c.correct);
        right = `${String.fromCharCode(65 + at)}. ${rich(L(q.choices[at].label))}`;
      }
      return `<li${q.keepForm ? ' data-keep' : ''}><b>${right}</b>${scored ? ` <span class="writtenMarks">[${esc(marks(q.marks))}]</span>` : ''}${q.explain && !isArrange(q) ? `<br><small>${rich(L(q.explain))}</small>` : ''}${scored && isArrange(q) && q.marks >= 2 ? `<br><small>${esc(tr('全對給 2 分，至少一半正確給 1 分。', '2 marks if all correct, 1 mark if at least half are.'))}</small>` : ''}${q.followUp ? `<br><small>${esc(tr('第二部分參考答案（1 分）', 'Model answer for the second part (1 mark)'))} ${rich(L(q.followUp.key))}</small>` : ''}</li>`;
    }).join('');
    return `<h3>${esc(sectionName(section, i))}</h3><ol start="${first}">${items}</ol>`;
  }).join('');
  return `
    <section class="card paperControls noprint">
      <h2>${esc(tr('自訂試卷', 'Make an exam paper'))}</h2>
      ${assessmentFilters(subject, grade)}
      <div class="paperFilters"><label>${esc(tr('題數', 'Questions'))}<select id="paperCount">${PAPER_SIZES.map((n) => `<option value="${n}" ${n === count ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <fieldset class="paperTopics"><legend>${esc(tr('範圍', 'Topics'))}</legend>${topics.map((id) =>
    `<label><input type="checkbox" id="paperTopic-${id}" ${selected.includes(id) ? 'checked' : ''}> ${esc(L(TOPICS[id] || STRANDS[id]))}</label>`).join('')}</fieldset>
      <p>${esc(tr(`${paper.count} 題原創題目，可列印或儲存為 PDF。`, `${paper.count} original questions. Print or save as PDF.`))}
      ${paper.count < count ? esc(tr('所選範圍的題目不足，可多選幾個範圍。', 'These topics don’t have enough different questions. Tick more topics for a longer paper.')) : ''}</p>
      <label class="paperKey"><input type="checkbox" id="paperKey" ${hasKey ? 'checked' : ''}> ${esc(tr('包括答案及解說', 'Include worked answers'))}</label>
      <div class="paperButtons"><button class="btn primary" data-act="print">${esc(tr('列印試卷', 'Print paper'))}</button><button class="btn" data-act="new-paper">${esc(tr('換一份', 'New paper'))}</button></div>
    </section>
    <article class="card paperSheet writtenSheet">
      ${printHead({
        title: `${subjectName} · ${tr('模擬試卷', 'Practice exam')}`,
        sub: scored ? `${gradeName(grade)} · ${tr('建議時間 ' + paper.minutes + ' 分鐘 · 共 ' + paper.marks + ' 分', 'Suggested time ' + paper.minutes + ' minutes · ' + paper.marks + ' marks')}` : gradeName(grade),
        fields: nameDateScore(scored ? paper.marks : 0),
        note: tr('請回答所有題目。', 'Answer all questions.'),
      })}
      ${grade <= 0 && subject !== 'maths' ? `<p>${esc(adultReads())}</p>` : ''}
      ${body}
      ${subject === 'chinese' || subject === 'english' ? languageActivity(subject, grade) : ''}
      ${hasKey ? `<section class="paperAnswers">${printHead({ title: tr('答案及解說', 'Worked answers'), sub: `${subjectName} · ${gradeName(grade)}` })}${key}</section>` : ''}
    </article>`;
}

export function writtenPaperView({ id, hasKey, rich, canRead, sayButton = () => '' }) {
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
      <ol class="paperQuestions">${section.items.map((q, n) => `<li>
        <p>${rich(L(q.prompt))}${q.marks ? ` <span class="writtenMarks">[${esc(marks(q.marks))}]</span>` : ''} ${sayButton(`written-${section.title.en}-${n}`, { text: q.prompt })}</p>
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
