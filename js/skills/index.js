import { CURRICULUM_MATHS } from './maths_curriculum.js';
import { MATHS_SKILLS } from './maths.js';
import { K_SKILLS } from './maths_k.js';
import { MORE_SKILLS } from './maths_more.js';
import { JUNIOR_SKILLS } from './maths_junior.js';
import { SENIOR_SKILLS } from './maths_senior.js';
import { CHINESE_SKILLS } from './chinese.js';
import { ENGLISH_SKILLS } from './english.js';
import { READING_CHINESE, READING_ENGLISH } from './functional_reading.js';
import { EARLY_CHINESE, EARLY_ENGLISH } from './early_language.js';
import { S1_MORE_ENGLISH, S1_MORE_CHINESE } from './s1_more.js';
import { P3_MATHS_TSA } from './maths_p3_tsa.js';
import { P3_ENGLISH_READING, P3_ENGLISH_WORDS, P3_ENGLISH_LISTEN, P3_CHINESE } from './p3_tsa_style.js';
import { EDB_MATHS } from './maths_edb.js';
import { EDB_CHINESE } from './chinese_edb.js';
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
    skills: [...K_SKILLS, ...MATHS_SKILLS, ...MORE_SKILLS, ...JUNIOR_SKILLS, ...SENIOR_SKILLS, ...CURRICULUM_MATHS, ...P3_MATHS_TSA, ...EDB_MATHS].sort(byGrade),
  },
  chinese: {
    id: 'chinese',
    name: bi('中文', 'Chinese'),
    emoji: '📖',
    grades: GRADES,
    skills: [...CHINESE_SKILLS, ...EARLY_CHINESE, ...READING_CHINESE, ...P3_CHINESE, ...S1_MORE_CHINESE, ...EDB_CHINESE].sort(byGrade),
  },
  english: {
    id: 'english',
    name: bi('英文', 'English'),
    emoji: '🔤',
    grades: GRADES,
    skills: [...ENGLISH_SKILLS, ...EARLY_ENGLISH, ...READING_ENGLISH, ...P3_ENGLISH_READING, ...P3_ENGLISH_WORDS, ...P3_ENGLISH_LISTEN, ...S1_MORE_ENGLISH].sort(byGrade),
  },
};

export const STRANDS = {
  number: bi('數與代數', 'Number and algebra'),
  measures: bi('度量', 'Measures'),
  shape: bi('圖形與空間', 'Shape and space'),
  data: bi('數據處理', 'Data handling'),
  'cn-listen': bi('聆聽', 'Listening'),
  'en-listen': bi('聆聽', 'Listening'),
  'cn-char': bi('字形與字音', 'Characters'),
  'cn-word': bi('詞語', 'Words'),
  'cn-sent': bi('句子與標點', 'Sentences and punctuation'),
  'cn-read': bi('閱讀理解', 'Reading'),
  'cn-cult': bi('文言與文學', 'Classical Chinese and literature'),
  'en-sound': bi('字母與語音', 'Letters and sounds'),
  'en-vocab': bi('詞彙', 'Vocabulary'),
  'en-gram': bi('語法', 'Grammar'),
  'en-read': bi('閱讀理解', 'Reading'),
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
