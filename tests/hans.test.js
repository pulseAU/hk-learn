import { toHans } from '../js/hans.js';
import { ALL_SKILLS, generate } from '../js/skills/index.js';
import { questionVoice } from '../js/question-speech.js';
import { makeRng } from '../js/util.js';

let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };

check(toHans('甚麼時候開始學習？') === '什么时候开始学习？', 'plain sentence');
check(toHans('反覆練習，彷彿在夢裏') === '反复练习，仿佛在梦里', 'word rules');
check(toHans('陳大文，你好！歡迎', ['陳大文']) === '陳大文，你好！欢迎', 'names stay as typed');
check(toHans('Hello 123') === 'Hello 123', 'English is left alone');

// Questions in Chinese and Putonghua read the same with the menus in either language, and simplifying never merges two options.
const both = (x, seen = []) => { if (x && typeof x === 'object') { if (typeof x.zh === 'string' && typeof x.en === 'string') seen.push(x); else Object.values(x).forEach((v) => both(v, seen)); } return seen; };
const merged = new Set();
for (const skill of ALL_SKILLS) {
  const fixed = { chinese: 'zh', putonghua: 'pth' }[skill.subject];
  for (let seed = 1; seed <= 60; seed++) {
    const q = generate(skill, (seed % 3) + 1, makeRng(seed * 977));
    if (fixed) {
      check(q.voice === fixed, `${skill.id} voice`);
      check(both(q).every((p) => p.zh === p.en), `${skill.id} changes with the menu language`);
    }
    if (q.keepForm) continue;
    for (const group of [(q.choices || []).map((c) => c.label?.zh), (q.items || []).map((i) => i.zh), (q.bins || []).map((b) => b.zh)]) {
      const zh = group.filter(Boolean);
      if (new Set(zh.map((s) => toHans(s))).size < new Set(zh).size) merged.add(`${skill.id}: ${zh.join(' / ')}`);
    }
  }
}
check(!merged.size, `options that look the same in Simplified:\n${[...merged].join('\n')}`);

const voices = [{ lang: 'zh-HK' }, { lang: 'zh_CN' }, { lang: 'en-GB' }];
check(questionVoice('「媽」在普通話是第幾聲？', 'en', voices, 'pth').lang === 'zh_CN', 'Putonghua uses a Putonghua voice');
check(questionVoice('看圖認字', 'en', voices, 'zh').lang === 'zh-HK', 'Chinese uses a Cantonese voice');
check(questionVoice('五加三等於多少？', 'zh', voices, 'auto-pth').lang === 'zh_CN', 'Simplified menus read in Putonghua');
check(questionVoice('She goes to school.', 'zh', voices, 'auto-pth').lang === 'en-GB', 'English stays English');
check(questionVoice('你好', 'zh', [{ lang: 'zh-HK' }], 'pth').lang === 'zh-CN', 'no Cantonese voice stands in for Putonghua');

console.log(fails ? `${fails} failed` : 'Simplified Chinese and voice checks passed.');
process.exit(fails ? 1 : 0);
