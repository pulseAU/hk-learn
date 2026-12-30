// Original writing tasks. Each has planning questions first and a draft second.
import { bi } from './util.js';

const task = (id, lang, band, title, prompt, plan) => ({ id, lang, band, title, prompt, plan });

export const WRITING_TASKS = [
  task('en-low-pet', 'en', 'lower', 'A surprise at the door', 'You open the door and find something you did not expect. Write a short story about it. Use 4 to 8 sentences.', ['Who is in your story?', 'What is at the door?', 'What happens at the end?']),
  task('en-low-day', 'en', 'lower', 'My favourite day of the week', 'Which day of the week do you like best? Write about what you do and why you like it.', ['Which day?', 'Two things you do', 'How do you feel?']),
  task('en-up-ferry', 'en', 'upper', 'The last ferry', 'You and your cousin miss the last ferry home from an outlying island. Write a story of about 120 words.', ['Where and when are you?', 'What is the problem?', 'How do you solve it?', 'What did you learn?']),
  task('en-up-letter', 'en', 'upper', 'An email to the principal', 'Write an email to your school principal suggesting one change that would make lunchtime better. Give two reasons.', ['Your idea', 'First reason and an example', 'Second reason and an example', 'A polite ending']),
  task('en-sec-view', 'en', 'secondary', 'Should students have phones at school?', 'Write about 200 words giving your view. Include one point someone might make against you, and answer it.', ['Your view', 'Two points for it', 'One point against and your answer']),
  task('zh-low-park', 'zh', 'lower', '在公園的一天', '寫一寫你在公園看到和做過的事情,寫四至八句。', ['你和誰一起去?', '你看到甚麼?', '你有甚麼感受?']),
  task('zh-low-help', 'zh', 'lower', '我幫了一個忙', '寫一寫你幫助別人的一件事。', ['你幫了誰?', '你怎樣幫?', '對方有甚麼反應?']),
  task('zh-up-rain', 'zh', 'upper', '一場突如其來的大雨', '記敘一次遇上大雨的經歷,約二百字,寫出事情的經過和你的感受。', ['時間和地點', '事情的起因', '經過和你的做法', '結果和感受']),
  task('zh-up-letter', 'zh', 'upper', '給朋友的一封信', '寫信給一位轉校的同學,告訴他學校最近發生的一件事,約二百字。', ['稱呼和問候', '要告訴他的事', '你的想法', '祝福語和署名']),
  task('zh-sec-view', 'zh', 'secondary', '做家務是否子女的責任?', '寫一篇約三百字的文章,說明你的看法,並回應一個相反的意見。', ['你的立場', '兩個理由和例子', '相反意見和你的回應']),
];

export const bandOf = (grade) => (grade <= 3 ? 'lower' : grade <= 6 ? 'upper' : 'secondary');
export const tasksFor = (grade) => (grade < 1 ? [] : WRITING_TASKS.filter((t) => t.band === bandOf(grade)));
export const taskById = (id) => WRITING_TASKS.find((t) => t.id === id) || null;

export const CHECKLIST = {
  en: ['Capital letters and full stops', 'Spelling', 'Past, present and future verbs', 'A clear beginning and ending', 'Read it aloud once'],
  zh: ['標點符號用得正確', '沒有錯別字', '分段清楚', '開頭和結尾完整', '自己朗讀一次'],
};
export const LANG_NAME = { en: bi('英文', 'English'), zh: bi('中文', 'Chinese') };
