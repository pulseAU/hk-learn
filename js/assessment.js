import { generate, skillsOfGrade, SKILL_BY_ID } from './skills/index.js';
import { makeRng } from './util.js';

export const assessmentLength = (grade) => grade <= 0
  ? { count: 15, minutes: null }
  : { count: 36, minutes: 60 };

export function assessmentQuestions(subject, grade, count, seed) {
  const rng = makeRng(seed);
  const skills = rng.shuffle(skillsOfGrade(subject, grade));
  const questions = [], seen = new Set();
  for (let pass = 0; pass < count && questions.length < count; pass++) {
    for (const skill of skills) {
      if (questions.length === count) break;
      // Try alternate generated questions before moving on from a small bank.
      for (let retry = 0; retry < 6; retry++) {
        const q = generate(skill, (pass + retry) % 3 + 1, rng);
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
