import assert from 'node:assert/strict';
import { generate } from '../js/skills/index.js';
import { makeRng } from '../js/util.js';
import { topicEvidence, examPaper, paperTopics, practiceLevel, weakTopics } from '../js/assessment.js';
import { topicOf } from '../js/skills/topics.js';
import { SKILL_BY_ID, STRANDS } from '../js/skills/index.js';
import { assessmentSummary } from '../js/parent-view.js';
import { TOPIC_OF } from '../js/skills/topics.js';
import { ALL_SKILLS } from '../js/skills/index.js';
import { assessmentLength, assessmentQuestions, assessmentResult, assessmentStrands, practiceEvidence } from '../js/assessment.js';
import { examStartView, paperView, writtenPaperView } from '../js/assessment-view.js';
import { setLang } from '../js/i18n.js';
import { renderVisual } from '../js/visuals.js';
import { evidenceCard, subjectProgressCard } from '../js/parent-view.js';
import { recordAnswer } from '../js/engine.js';
import { WRITTEN_PAPERS, writtenPaperTotal } from '../js/written-papers.js';
import { GRADES, SUBJECTS, skillsOfGrade } from '../js/skills/index.js';

for (const subject of Object.keys(SUBJECTS)) {
  for (const grade of SUBJECTS[subject].grades) {
    for (const lang of ['en', 'zh']) {
      setLang(lang);
      const report = evidenceCard(subject, grade, {});
      const radar = report.match(/<svg class="parentRadar"[\s\S]*?<\/svg>/)?.[0];
      const topicCount = topicEvidence(subject, grade, {}).rows.length;
      if (grade >= 7 && subject !== 'english') assert(topicCount >= 6, `${subject} ${grade} should show at least six topics`);
      assert(topicCount >= 3 && topicCount <= 8, `${subject} ${grade} shows ${topicCount} topics`);
      assert(radar, `${subject} ${grade} report should contain a radar in ${lang}`);
      assert.equal((radar.match(/<text /g) || []).length, topicCount);
      assert.equal((radar.match(/<circle cx="180" cy="144" r="4"\/>/g) || []).length, topicCount);
      assert.equal((radar.match(/<circle /g) || []).length, topicCount, 'Only recent practice plots the zero defaults');
      assert.equal((report.match(/<td>0% /g) || []).length, topicCount);
    }
    const paperCount = grade <= 0 ? 10 : 18;
    const printable = assessmentQuestions(subject, grade, paperCount, 50, { listening: false });
    assert(printable.every((q) => !q.listenOnly), 'no listening questions on paper');
    assert.equal(printable.length, paperCount, `${subject} ${grade} printable paper length`);
    const gradeSkills = new Set(skillsOfGrade(subject, grade).map((skill) => skill.id).filter((id) => !/-(listen|talk)$/.test(id) || (grade < 3 && subject !== 'putonghua')));
    const printed = new Set(printable.map((q) => q.skillId));
    // A short printable paper covers every skill when it can, and otherwise a different spread each time.
    if (gradeSkills.size <= paperCount) assert.deepEqual(printed, gradeSkills);
    else { assert.equal(printed.size, paperCount); assert([...printed].every((id) => gradeSkills.has(id))); }
    for (const lang of ['zh', 'en']) {
      setLang(lang);
      const topics = paperTopics(subject, grade);
      const paper = examPaper({ subject, grade, topics, count: 20, seed: 50 });
      assert(paper.count >= 10, `${subject} ${grade} exam paper has only ${paper.count} questions`);
      assert.equal(paper.marks, paper.sections.reduce((sum, s) => sum + s.questions.reduce((n, q) => n + q.marks, 0), 0));
      const one = examPaper({ subject, grade, topics: [topics[0]], count: 10, seed: 3 });
      assert(one.sections.every((s) => s.questions.every((q) => topicOf(SKILL_BY_ID[q.skillId]) === topics[0] && !q.listenOnly)), 'only the ticked topic');
      const html = paperView({ subject, grade, paper, topics, selected: topics, count: 20, rich: (value) => value, hasKey: true });
      assert.doesNotMatch(html, /undefined|NaN/);
      assert.match(html, /class="paperAnswers"/);
      assert.doesNotMatch(html, /NaN|>undefined</);
      assert.equal(html.includes('class="paperActivity"'), subject === 'chinese' || subject === 'english');
    }
    for (const seed of [10, 177]) {
      const { count } = assessmentLength(grade);
      const questions = assessmentQuestions(subject, grade, count, seed);
      assert.equal(questions.length, count, `${subject} ${grade} paper length`);
      assert.deepEqual(new Set(questions.map((q) => q.skillId)), new Set(skillsOfGrade(subject, grade).map((skill) => skill.id)));
      if (grade <= 0 && (subject === 'chinese' || subject === 'english')) {
        const listening = questions.filter((q) => q.readAloud);
        assert(listening.length > 0, `${subject} ${grade} has listening questions`);
        assert(listening.every((q) => q.readAloud.lang === (subject === 'chinese' ? 'zh' : 'en')));
      }
      const answers = questions.map((q) => q.kind === 'number' ? String(q.answer) : q.answer !== undefined ? q.answer : q.choices.find((c) => c.correct).id);
      answers[count - 1] = ' ';
      const result = assessmentResult({ subject, grade, questions, answers }, 100);
      assert.equal(result.answered, count - 1);
      assert.equal(result.correct, count - 1);
      assert.equal(Object.values(assessmentStrands(result)).reduce((sum, row) => sum + row.total, 0), count);
    }
  }
}

const skills = skillsOfGrade('maths', 3);
const first = skills[0];
const { strands } = practiceEvidence('maths', 3, { [first.id]: { hist: [0, 1, 1, 1, 1, 0] } });
const sampled = strands.find((row) => row.id === first.strand);
assert.equal(sampled.value, 80);
assert.equal(sampled.seen, 1);
assert.equal(sampled.answers, 5);
assert.equal(sampled.previous, null);
const stats = {};
for (const answer of [0, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1]) recordAnswer(stats, first.id, answer);
assert.deepEqual(stats[first.id].hist, [1, 1, 0, 1, 1, 1]);
assert.deepEqual(stats[first.id].earlierHist, [0, 1, 0, 1]);
const comparable = practiceEvidence('maths', 3, stats).strands.find((row) => row.id === first.strand);
assert.equal(comparable.value, 80);
assert.equal(comparable.previous, 60);
const second = skills.find((skill) => skill.id !== first.id && skill.strand === first.strand);
recordAnswer(stats, second.id, true);
const mixed = practiceEvidence('maths', 3, stats).strands.find((row) => row.id === first.strand);
assert.equal(mixed.value, 90);
assert.equal(mixed.previous, null);
assert(strands.filter((row) => row.id !== first.strand).every((row) => row.value === null));
setLang('en');
const chinese = skillsOfGrade('chinese', 3)[0];
const otherYear = skillsOfGrade('english', 4)[0];
const overview = subjectProgressCard(3, {
  [first.id]: { hist: [0, 0, 0, 0, 0, 1] },
  [second.id]: { hist: [1] },
  [chinese.id]: { hist: [0] },
  [otherYear.id]: { hist: [1] },
});
assert.match(overview, /data-id="maths"[^>]*>/);
assert.match(overview, /aria-pressed="true" data-act="progress-subject" data-id="maths"/);
assert.match(overview, /<strong>\d+%<\/strong> <span>2 of \d+ skills tried/);
assert.match(overview, /class="parentRadar"/);
const switched = subjectProgressCard(3, { [chinese.id]: { hist: [0] } }, 'chinese');
assert.match(switched, /aria-pressed="true" data-act="progress-subject" data-id="chinese"/);
assert.match(switched, /1 of \d+ skills tried/);
assert.match(subjectProgressCard(3, {}, 'english'), /No practice yet/);
console.log('Year assessments and practice evidence passed');

setLang('en');
for (const grade of [-2, -1, 0]) {
  assert.equal(assessmentLength(grade).minutes, null);
  const intro = examStartView({ subject: 'english', grade, now: 100 });
  assert.match(intro, /Adult-guided activities/);
  assert.match(intro, /no timer or score/);
  assert.doesNotMatch(intro, /minutes|Start assessment/);
}
const oldDraft = examStartView({ subject: 'chinese', grade: 0, draft: { subject: 'chinese', grade: 0, deadline: 0 }, now: 100 });
assert.match(oldDraft, /Resume activity/);
assert.doesNotMatch(oldDraft, /View assessment results/);
for (const [id, paper] of Object.entries(WRITTEN_PAPERS)) {
  const hasAudio = id === 'english' || id === 'chinese';
  const audio = paper.sections.find((section) => section.audio)?.audio;
  const total = { maths: 25, english: 29, chinese: 29, senior: 40 }[id];
  assert.equal(writtenPaperTotal(paper), total);
  for (const lang of ['en', 'zh']) {
    setLang(lang);
    const visible = writtenPaperView({ id, hasKey: false, rich: (value) => value, canRead: true });
    const withKey = writtenPaperView({ id, hasKey: true, rich: (value) => value, canRead: true });
    assert.doesNotMatch(visible, /NaN|>undefined</);
    assert.equal(visible.includes('data-act="read-written"'), hasAudio);
    assert.equal(visible.includes('class="writtenGrid"'), id === 'maths');
    assert(!visible.includes('class="paperAnswers"'));
    assert(withKey.includes('class="paperAnswers"'));
    if (hasAudio) {
      assert(!visible.includes(audio.text));
      assert(withKey.includes(audio.text));
    }
  }
}

for (const skill of ALL_SKILLS) assert(TOPIC_OF[skill.id] || STRANDS[skill.strand], `${skill.id} needs a topic or a named strand`);
const s4 = topicEvidence('maths', 10, {});
assert(s4.rows.some((r) => r.revision) && s4.rows.some((r) => !r.revision), 'a senior year mixes its own topics with revision');
const own = topicEvidence('english', 12, { 'en-s6-read': { hist: [1, 1, 0, 1, 1] } }).rows.find((r) => r.id === 'e-read');
assert.equal(own.value, 80);

{
  const [first, second] = skillsOfGrade('maths', 3).filter((s, i, all) => all.findIndex((x) => topicOf(x) === topicOf(s)) === i);
  const result = { subject: 'maths', grade: 3, completedAt: Date.now(), correct: 4, answered: 8, total: 8,
    skills: { [first.id]: { correct: 4, total: 4 }, [second.id]: { correct: 0, total: 4 } } };
  assert.deepEqual(weakTopics(result).map((w) => w.skillId), [second.id]);
  assert.equal(practiceLevel(1, 2), null);
  assert.deepEqual([practiceLevel(4, 4), practiceLevel(3, 5), practiceLevel(1, 4)], ['secure', 'developing', 'building']);
  setLang('en');
  const html = assessmentSummary({ ...result, previous: { completedAt: 1, correct: 2, total: 8, topics: {} } });
  assert.match(html, /What to do next/);
  assert.match(html, /data-act="retest"/);
  assert.match(html, /Last time/);
  console.log('Next steps and exam paper checks passed');
}

// Marks follow the task, and both languages give the same date clues.
{
  const paper = examPaper({ subject: 'science', grade: 4, count: 30, seed: 7 });
  const all = paper.sections.flatMap((s) => s.questions);
  for (const q of all) assert.equal(q.marks, (q.kind === 'choice' ? 1 : 2) + (q.followUp ? 1 : 0), `${q.skillId} marks`);
  const chain = SKILL_BY_ID['sci-p4-life'];
  for (let seed = 1; seed <= 50; seed++) assert.equal(generate(chain, 1, makeRng(seed)).items.length, 4);
  for (let seed = 1; seed <= 50; seed++) {
    const q = generate(SKILL_BY_ID['hum-p6-china'], 1, makeRng(seed));
    for (const item of q.items) assert.deepEqual(item.en.match(/\d{4}/g), item.zh.match(/\d{4}/g));
  }
  console.log('Task marks, whole food chains and matching date clues checked.');
}

// The experiment belongs to practice; assessments and printed papers keep its static starting view.
{
  for (const lang of ['en', 'zh']) {
    const shadow = { type: 'science-shadow' };
    assert.match(renderVisual(shadow, lang, { interactive: true }), /<details class="scienceModel">/);
    assert.doesNotMatch(renderVisual(shadow, lang), /<details/);
    assert.match(renderVisual(shadow, lang), /role="img"/);
  }
  for (const grade of [1, 4, 6]) {
    setLang('en');
    // Which items a paper draws depends on the seed, so take the first seed whose paper draws a diagram item.
    let paper, questions = [];
    for (let seed = 7; seed < 47 && !questions.some((q) => q.visual?.type.startsWith('science-')); seed++) {
      paper = examPaper({ subject: 'science', grade, count: 36, seed });
      questions = paper.sections.flatMap((section) => section.questions);
    }
    const diagramQuestions = questions.filter((q) => q.visual?.type.startsWith('science-'));
    assert(diagramQuestions.length, `P${grade} should have a diagram question in the sample paper`);
    const topics = paperTopics('science', grade);
    const printed = paperView({ subject: 'science', grade, paper, topics, selected: topics, count: 36,
      rich: (value) => value, hasKey: true });
    assert.match(printed, /class="scienceDiagram"/);
    assert.doesNotMatch(printed, /<details class="scienceModel"/);
    for (const q of diagramQuestions) {
      assert.equal(q.choices.filter((choice) => choice.correct).length, 1);
      assert.match(renderVisual(q.visual, 'en'), /class="scienceDiagram"/);
      assert.doesNotMatch(renderVisual(q.visual, 'en'), /<details/);
    }
  }
}
