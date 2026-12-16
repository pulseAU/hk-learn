import assert from 'node:assert/strict';
import { assessmentLength, assessmentQuestions, assessmentResult, assessmentStrands, practiceEvidence } from '../js/assessment.js';
import { GRADES, SUBJECTS, skillsOfGrade } from '../js/skills/index.js';

for (const subject of Object.keys(SUBJECTS)) {
  for (const grade of GRADES) {
    for (const seed of [10, 177]) {
      const { count } = assessmentLength(grade);
      const questions = assessmentQuestions(subject, grade, count, seed);
      assert.equal(questions.length, count, `${subject} ${grade} paper length`);
      assert.deepEqual(new Set(questions.map((q) => q.skillId)), new Set(skillsOfGrade(subject, grade).map((skill) => skill.id)));
      const answers = questions.map((q) => q.kind === 'number' ? String(q.answer) : q.choices.find((c) => c.correct).id);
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
assert(strands.filter((row) => row.id !== first.strand).every((row) => row.value === null));
console.log('Year assessments and practice evidence passed');
