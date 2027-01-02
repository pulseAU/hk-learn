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
import { SCIENCE_SKILLS } from './science.js';
import { HUMANITIES_SKILLS } from './humanities.js';
import { PUTONGHUA_SKILLS } from './putonghua.js';
import { PAPER_MATHS } from './paper_maths.js';
import { PAPER_CHINESE } from './paper_chinese.js';
import { PAPER_ENGLISH } from './paper_english.js';
import { PAPER_SCIENCE } from './paper_science.js';
import { PAPER_HUMANITIES } from './paper_humanities.js';
import { bi, inChinese } from '../util.js';

// One ladder from kindergarten to the end of secondary school. K1 is -2, K2 is -1,
// K3 is 0, P1 to P6 are 1 to 6, and S1 to S6 are 7 to 12.
export const GRADE_MIN = -2;
export const GRADE_MAX = 12;
export const stageOf = (g) => (g <= 0 ? 'k' : g <= 6 ? 'p' : 's');
export const GRADES = Array.from({ length: GRADE_MAX - GRADE_MIN + 1 }, (_, i) => GRADE_MIN + i);

const byGrade = (a, b) => a.grade - b.grade;
// Science, Humanities and Putonghua run from kindergarten to Primary 6.
export const PRIMARY_GRADES = GRADES.filter((g) => g <= 6);

export const SUBJECTS = {
  maths: {
    id: 'maths',
    name: bi('數學', 'Maths'),
    emoji: '🔢',
    grades: GRADES,
    skills: [...K_SKILLS, ...MATHS_SKILLS, ...MORE_SKILLS, ...JUNIOR_SKILLS, ...SENIOR_SKILLS, ...CURRICULUM_MATHS, ...P3_MATHS_TSA, ...EDB_MATHS, ...PAPER_MATHS].sort(byGrade),
  },
  chinese: {
    id: 'chinese',
    name: bi('中文', 'Chinese'),
    emoji: '📖',
    grades: GRADES,
    skills: [...CHINESE_SKILLS, ...EARLY_CHINESE, ...READING_CHINESE, ...P3_CHINESE, ...S1_MORE_CHINESE, ...EDB_CHINESE, ...PAPER_CHINESE].sort(byGrade),
  },
  english: {
    id: 'english',
    name: bi('英文', 'English'),
    emoji: '🔤',
    grades: GRADES,
    skills: [...ENGLISH_SKILLS, ...EARLY_ENGLISH, ...READING_ENGLISH, ...P3_ENGLISH_READING, ...P3_ENGLISH_WORDS, ...P3_ENGLISH_LISTEN, ...S1_MORE_ENGLISH, ...PAPER_ENGLISH].sort(byGrade),
  },
};

SUBJECTS.science = { id: 'science', name: bi('科學', 'Science'), emoji: '🔬', grades: PRIMARY_GRADES, skills: [...SCIENCE_SKILLS, ...PAPER_SCIENCE].sort(byGrade) };
SUBJECTS.humanities = { id: 'humanities', name: bi('人文', 'Humanities'), emoji: '🌏', grades: PRIMARY_GRADES, skills: [...HUMANITIES_SKILLS, ...PAPER_HUMANITIES].sort(byGrade) };
SUBJECTS.putonghua = { id: 'putonghua', name: bi('普通話', 'Putonghua'), emoji: '🗣️', grades: PRIMARY_GRADES, skills: [...PUTONGHUA_SKILLS].sort(byGrade) };

// These questions are about how a Traditional character is written, so the Simplified setting leaves them alone.
const ABOUT_CHARACTERS = new Set([]);
for (const [id, voice] of [['chinese', 'zh'], ['putonghua', 'pth']]) {
  SUBJECTS[id].skills = SUBJECTS[id].skills.map((s) => {
    const keep = s.strand === 'cn-char' || ABOUT_CHARACTERS.has(s.id);
    return { ...s, gen: (...args) => { const q = inChinese(s.gen(...args), voice); if (keep) q.keepForm = true; return q; } };
  });
}

export const subjectsFor = (grade) => Object.values(SUBJECTS).filter((s) => s.grades.includes(grade));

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
  'sci-life': bi('生命與環境', 'Life and environment'),
  'sci-matter': bi('物質與能量', 'Matter and energy'),
  'sci-earth': bi('地球與太空', 'Earth and space'),
  'sci-tech': bi('科技與工程', 'Technology and engineering'),
  'hum-self': bi('健康與生活', 'Health and living'),
  'hum-society': bi('社會與文化', 'Society and culture'),
  'hum-china': bi('國家與歷史', 'Country and history'),
  'hum-world': bi('環境與世界', 'Environment and world'),
  'pth-listen': bi('聆聽', 'Listening'),
  'pth-talk': bi('對話理解', 'Dialogues'),
  'pth-pinyin': bi('拼音', 'Pinyin'),
  'pth-word': bi('詞語', 'Words'),
  'pth-say': bi('句子', 'Sentences'),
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
