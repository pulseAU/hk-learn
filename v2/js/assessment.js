import { generate, skillsOfGrade, SKILL_BY_ID } from './skills/index.js';
import { makeRng } from './util.js';
import { TOPIC_ORDER, topicOf } from './skills/topics.js';

export const assessmentLength = (grade) => grade <= 0
  ? { count: 15, minutes: null }
  : { count: 36, minutes: 60 };

// `listening: false` leaves out questions that must be heard, for paper and for devices that cannot read aloud.
export function assessmentQuestions(subject, grade, count, seed, { listening = true } = {}) {
  const rng = makeRng(seed);
  const skills = rng.shuffle(skillsOfGrade(subject, grade));
  const questions = [], seen = new Set();
  for (let pass = 0; pass < count && questions.length < count; pass++) {
    for (const skill of skills) {
      if (questions.length === count) break;
      // Try alternate generated questions before moving on from a small bank.
      for (let retry = 0; retry < 6; retry++) {
        const q = generate(skill, (pass + retry) % 3 + 1, rng);
        if (!listening && q.listenOnly) break;
        const choices = q.choices?.map((choice) => JSON.stringify(choice.label)).sort();
        const key = JSON.stringify([q.text, q.passage, q.visual, choices]);
        if (seen.has(key)) continue;
        seen.add(key);
        questions.push(q);
        break;
      }
    }
  }
  return questions;
}

export function assessmentResult(draft, now) {
  const skills = {};
  let correct = 0, answered = 0;
  draft.questions.forEach((question, i) => {
    const input = draft.answers[i]?.trim() || '';
    const isCorrect = Boolean(input) && (question.kind === 'number'
      ? /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input) && Math.abs(Number(input) - question.answer) < 1e-6
      : question.choices.some((choice) => choice.id === input && choice.correct));
    const key = question.skillId;
    const tally = skills[key] ||= { correct: 0, total: 0 };
    tally.total++;
    if (input) answered++;
    if (isCorrect) { correct++; tally.correct++; }
  });
  return { subject: draft.subject, grade: draft.grade, completedAt: now, correct, answered, total: draft.questions.length, skills };
}

export function assessmentStrands(result) {
  const strands = {};
  for (const [id, score] of Object.entries(result.skills)) {
    const skill = SKILL_BY_ID[id];
    if (!skill) continue;
    const tally = strands[skill.strand] ||= { correct: 0, total: 0 };
    tally.correct += score.correct;
    tally.total += score.total;
  }
  return strands;
}

export function practiceEvidence(subject, grade, stats) {
  const strands = {};
  const skills = skillsOfGrade(subject, grade).map((skill) => {
    const stat = stats[skill.id];
    const history = stat?.hist || [];
    const recent = history.slice(-5);
    const earlier = [...(stat?.earlierHist || []), ...history.slice(0, -5)].slice(-5);
    const ratio = recent.length ? recent.filter(Boolean).length / recent.length : null;
    const earlierRatio = earlier.length >= 3 ? earlier.filter(Boolean).length / earlier.length : null;
    const row = strands[skill.strand] ||= { total: 0, seen: 0, score: 0, answers: 0, previousSeen: 0, previousScore: 0 };
    row.total++;
    if (ratio !== null) { row.seen++; row.score += ratio; row.answers += recent.length; }
    if (earlierRatio !== null) { row.previousSeen++; row.previousScore += earlierRatio; }
    return { ...skill, ratio, answers: recent.length, earlierRatio };
  });
  return {
    strands: Object.entries(strands).map(([id, row]) => ({
      id, ...row,
      value: row.seen ? Math.round(row.score / row.seen * 100) : null,
      // Compare the same set of practised skills in each topic.
      previous: row.seen && row.seen === row.previousSeen ? Math.round(row.previousScore / row.seen * 100) : null,
    })),
    skills,
  };
}

// What the radar shows. Each spoke is a topic (Fractions, Equations, Trigonometry). A year may only
// hold three or four topics, so when it holds fewer than minAxes the chart also shows topics from
// earlier years, marked as revision, so higher years still get a full picture.
const evidenceOf = (skill, stats) => {
  const history = stats[skill.id]?.hist || [];
  const recent = history.slice(-5);
  const earlier = [...(stats[skill.id]?.earlierHist || []), ...history.slice(0, -5)].slice(-5);
  return {
    ratio: recent.length ? recent.filter(Boolean).length / recent.length : null,
    answers: recent.length,
    earlierRatio: earlier.length >= 3 ? earlier.filter(Boolean).length / earlier.length : null,
  };
};
function topicRow(id, skills, stats, revision) {
  const row = { id, revision, total: skills.length, seen: 0, score: 0, answers: 0, previousSeen: 0, previousScore: 0 };
  for (const skill of skills) {
    const e = evidenceOf(skill, stats);
    if (e.ratio !== null) { row.seen++; row.score += e.ratio; row.answers += e.answers; }
    if (e.earlierRatio !== null) { row.previousSeen++; row.previousScore += e.earlierRatio; }
  }
  return {
    ...row,
    value: row.seen ? Math.round(row.score / row.seen * 100) : null,
    previous: row.seen && row.seen === row.previousSeen ? Math.round(row.previousScore / row.seen * 100) : null,
  };
}

export function topicEvidence(subject, grade, stats, minAxes = grade >= 7 ? 8 : grade >= 4 ? 7 : 6) {
  const ownSkills = skillsOfGrade(subject, grade);
  const ownTopics = new Set(ownSkills.map(topicOf));
  const byOrder = (a, b) => TOPIC_ORDER.indexOf(a) - TOPIC_ORDER.indexOf(b);
  const rows = [...ownTopics].sort(byOrder).map((id) => topicRow(id, ownSkills.filter((k) => topicOf(k) === id), stats, false));
  // earlier years, nearest first, never reaching back into kindergarten for a school year
  const floor = grade >= 2 ? 1 : -2;
  const pool = [];
  for (let g = grade - 1; g >= floor; g--) pool.push(...skillsOfGrade(subject, g));
  const have = new Set(ownTopics);
  const revision = [];
  // the more advanced topics of the nearest years come first, so the chart shows what this year builds on
  for (let g = grade - 1; g >= floor && have.size < minAxes; g--) {
    for (const id of [...new Set(skillsOfGrade(subject, g).map(topicOf))].sort((a, b) => byOrder(b, a))) {
      if (have.size >= minAxes) break;
      if (have.has(id)) continue;
      have.add(id);
      revision.push(topicRow(id, pool.filter((k) => topicOf(k) === id), stats, true));
    }
  }
  rows.push(...revision.sort((a, b) => byOrder(a.id, b.id)));
  // the youngest years have only two topics, so borrow from the next year to give the chart a shape
  for (let g = grade + 1; g <= 12 && rows.length < 3; g++) {
    for (const id of [...new Set(skillsOfGrade(subject, g).map(topicOf))].sort(byOrder)) {
      if (rows.length >= 3) break;
      if (have.has(id)) continue;
      have.add(id);
      rows.push({ ...topicRow(id, [], stats, false), upcoming: true, value: null, previous: null });
    }
  }
  return { rows, skills: practiceEvidence(subject, grade, stats).skills };
}

export function assessmentTopics(result) {
  const topics = {};
  for (const [id, score] of Object.entries(result.skills)) {
    const skill = SKILL_BY_ID[id];
    if (!skill) continue;
    const tally = topics[topicOf(skill)] ||= { correct: 0, total: 0 };
    tally.correct += score.correct;
    tally.total += score.total;
  }
  return topics;
}
