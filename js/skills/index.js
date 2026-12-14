import { MATHS_SKILLS } from './maths.js';
import { bi } from '../util.js';

export const SUBJECTS = {
  maths: {
    id: 'maths',
    name: bi('數學', 'Maths'),
    emoji: '🔢',
    grades: [1, 2, 3, 4, 5, 6],
    skills: MATHS_SKILLS,
  },
};

export const STRANDS = {
  number: bi('數與代數', 'Number and algebra'),
  measures: bi('度量', 'Measures'),
  shape: bi('圖形與空間', 'Shape and space'),
  data: bi('數據處理', 'Data handling'),
};

export const ALL_SKILLS = Object.values(SUBJECTS).flatMap((s) => s.skills.map((k) => ({ ...k, subject: s.id })));
export const SKILL_BY_ID = Object.fromEntries(ALL_SKILLS.map((s) => [s.id, s]));

export const skillsOfGrade = (subject, grade) => ALL_SKILLS.filter((s) => s.subject === subject && s.grade === grade);

let qCounter = 0;
export function generate(skill, level, rng) {
  const q = skill.gen(rng, level);
  if (q.tags) {
    // A slip that happens to equal the right answer is not a slip.
    const kept = Object.entries(q.tags).filter(([v]) => Number(v) !== q.answer);
    q.tags = kept.length ? Object.fromEntries(kept) : undefined;
  }
  return { ...q, id: `q${++qCounter}`, skillId: skill.id, grade: skill.grade, level };
}
