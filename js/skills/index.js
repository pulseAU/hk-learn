import { MATHS_SKILLS } from './maths.js';
import { K_SKILLS } from './maths_k.js';
import { MORE_SKILLS } from './maths_more.js';
import { JUNIOR_SKILLS } from './maths_junior.js';
import { SENIOR_SKILLS } from './maths_senior.js';
import { bi } from '../util.js';

// One ladder from kindergarten to the end of secondary school. K1 is -2, K2 is -1,
// K3 is 0, P1 to P6 are 1 to 6, and S1 to S6 are 7 to 12.
export const GRADE_MIN = -2;
export const GRADE_MAX = 12;
export const stageOf = (g) => (g <= 0 ? 'k' : g <= 6 ? 'p' : 's');
export const GRADES = Array.from({ length: GRADE_MAX - GRADE_MIN + 1 }, (_, i) => GRADE_MIN + i);

const byGrade = (a, b) => a.grade - b.grade;

export const SUBJECTS = {
  maths: {
    id: 'maths',
    name: bi('數學', 'Maths'),
    emoji: '🔢',
    grades: GRADES,
    skills: [...K_SKILLS, ...MATHS_SKILLS, ...MORE_SKILLS, ...JUNIOR_SKILLS, ...SENIOR_SKILLS].sort(byGrade),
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
