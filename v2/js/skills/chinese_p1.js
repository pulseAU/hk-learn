// Chinese for Primary 1 to 3. Content follows the EDB Primary Chinese Language learning
// objectives (2023) for Key Stage 1: strokes and components, measure words, opposites and
// near synonyms, punctuation, and common confusable characters.

import { bi } from '../util.js';
import { Q, same, itemSkill, pairSkill } from './lang.js';

// ---------------------------------------------------------------- P1

// [noun, right measure word, wrong ones, tier]. Every wrong word really is wrong for the noun.
const MEASURES = [
  ['書', '本', '張|枝|條', 1], ['紙', '張', '本|枝|條', 1], ['鉛筆', '枝', '本|張|個', 1], ['魚', '條', '張|枝|本', 1], ['蘋果', '個', '條|枝|張', 1],
  ['雨傘', '把', '張|條|枚', 2], ['椅子', '張', '隻|條|枝', 2], ['汽車', '輛', '隻|條|張', 2], ['樹', '棵', '隻|條|張', 2], ['衣服', '件', '張|隻|條', 2],
  ['褲子', '條', '件|隻|張', 2], ['飯', '碗', '本|條|隻', 2], ['水', '杯', '本|條|隻', 2], ['小鳥', '隻', '條|張|本', 1],
  ['船', '艘', '本|張|枝', 3], ['飛機', '架', '條|枝|張', 3], ['山', '座', '條|張|枝', 3], ['信', '封', '本|枝|條', 3], ['歌', '首', '本|張|條', 3], ['剪刀', '把', '張|條|隻', 3],
];
const p1Measure = itemSkill({
  id: 'c-p1-measure', grade: 1, strand: 'cn-word',
  name: bi('量詞配搭', 'Measure words'),
  tag: 'measure-mix',
  hint: bi('想一想那件東西是什麼樣子，是長長的、扁扁的，還是一本一本的。', 'Think about the thing. Is it long, flat, or bound like a book?'),
  items: MEASURES.map(([n, a, w, d]) => Q(bi(`「一___${n}」，空格應填哪一個量詞？`, `Which measure word fits 「一___${n}」?`), a, w, d,
    { e: bi(`我們說「一${a}${n}」。`, `We say 「一${a}${n}」.`) })),
});

const MARKS = [['。', '句號'], ['，', '逗號'], ['？', '問號'], ['！', '感嘆號'], ['、', '頓號']];
const markItems = MARKS.map(([m, name]) => Q(bi(`哪一個是${name}？`, `Which one is the ${{ 句號: 'full stop', 逗號: 'comma', 問號: 'question mark', 感嘆號: 'exclamation mark', 頓號: 'enumeration comma' }[name]}?`), m,
  MARKS.filter(([x]) => x !== m).map(([x]) => x).slice(0, 3), 1, { e: bi(`「${m}」叫做${name}。`, `「${m}」 is called the ${name}.`) }));
// [sentence with a blank, mark, wrong marks, tier]
const SENT_MARKS = [
  ['媽媽問：「你吃飯了___」', '？', '。|，|！', 1], ['我今年六歲___', '。', '？|、|，', 1], ['你今年幾歲___', '？', '。|，|！', 1],
  ['多麼美麗的花朵___', '！', '？|、|，', 1], ['你看見我的書包了嗎___', '？', '。|，|、', 1], ['明天我們去九龍公園玩___', '。', '？|、|，', 1],
  ['你坐過天星小輪嗎___', '？', '。|，|、', 1], ['維港的夜景真美麗___', '！', '？|、|，', 1],
  ['我喜歡菠蘿包___蛋撻和雞蛋仔。', '、', '。|？|！', 2], ['小明___小美和小欣都是我的好朋友。', '、', '。|？|！', 2],
  ['因為下雨___所以我們留在家。', '，', '。|？|、', 2], ['老師問：「誰知道答案___」', '？', '。|，|、', 2], ['這隻小貓多麼可愛___', '！', '？|、|，', 2],
];
const p1Punct = itemSkill({
  id: 'c-p1-punct', grade: 1, strand: 'cn-sent',
  name: bi('認識標點符號', 'Punctuation marks'),
  tag: 'punctuation-mix',
  hint: bi('問句用問號，說完一件事用句號，很驚喜或很激動用感嘆號。', 'Questions end with ？, plain statements with 。, and surprised or excited sentences with ！.'),
  items: [
    ...markItems,
    ...SENT_MARKS.map(([s, a, w, d]) => Q(bi(`空格應填哪一個標點符號？\n${s}`, `Which punctuation mark goes in the blank?\n${s}`), a, w, d, { e: bi(`這裏應該用「${a}」。`, `The mark that fits here is 「${a}」.`) })),
  ],
});

// ---------------------------------------------------------------- P2

// [character, component, wrong components, tier, name]
const COMP = [
  ['河', '氵', '扌|艹|亻', 1, '三點水'], ['海', '氵', '扌|亻|口', 1, '三點水'], ['洗', '氵', '扌|艹|女', 1, '三點水'], ['湖', '氵', '亻|扌|艹', 1, '三點水'],
  ['打', '扌', '氵|艹|亻', 1, '提手旁'], ['抱', '扌', '氵|口|女', 1, '提手旁'], ['拍', '扌', '亻|艹|木', 1, '提手旁'],
  ['休', '亻', '扌|氵|口', 1, '單人旁'], ['你', '亻', '氵|女|艹', 1, '單人旁'], ['作', '亻', '扌|口|木', 1, '單人旁'],
  ['吃', '口', '氵|亻|扌', 1, '口字旁'], ['叫', '口', '扌|女|氵', 1, '口字旁'], ['唱', '口', '亻|艹|木', 1, '口字旁'],
  ['花', '艹', '扌|氵|口', 2, '草字頭'], ['草', '艹', '亻|女|氵', 2, '草字頭'], ['菜', '艹', '扌|亻|氵', 2, '草字頭'],
  ['媽', '女', '亻|氵|扌', 2, '女字旁'], ['姐', '女', '口|氵|艹', 2, '女字旁'], ['妹', '女', '亻|扌|口', 2, '女字旁'],
  ['樹', '木', '亻|扌|氵', 2, '木字旁'], ['桌', '木', '艹|亻|女', 2, '木字頭'],
  ['情', '忄', '氵|扌|亻', 3, '豎心旁'], ['快', '忄', '扌|氵|口', 3, '豎心旁'], ['想', '心', '日|女|言', 3, '心字底'],
  ['說', '言', '氵|亻|金', 3, '言字旁'], ['話', '言', '扌|木|氵', 3, '言字旁'], ['跑', '足', '氵|亻|手', 3, '足字旁'], ['路', '足', '氵|亻|扌', 3, '足字旁'],
  ['錢', '金', '氵|亻|言', 3, '金字旁'], ['晴', '日', '氵|扌|亻', 3, '日字旁'],
];
const p2Comp = itemSkill({
  id: 'c-p2-comp', grade: 2, strand: 'cn-char',
  name: bi('認識偏旁', 'Character components'),
  tag: 'component-mix',
  hint: bi('偏旁常常告訴我們這個字跟什麼有關，例如三點水跟水有關。', 'The component often hints at the meaning. For example, 氵 is about water.'),
  items: COMP.map(([c, a, w, d, nm]) => Q(bi(`「${c}」的偏旁是哪一個？`, `Which component does 「${c}」 have?`), a, w, d,
    { v: { type: 'glyph', text: c }, e: bi(`「${c}」的偏旁是「${a}」（${nm}）。`, `「${c}」 has the component 「${a}」.`) })),
});
export const COMPONENTS = COMP.map(([c, a, , , nm]) => [c, a, nm]);

const p2Syn = pairSkill({
  id: 'c-p2-syn', grade: 2, strand: 'cn-word',
  name: bi('近義詞', 'Words with similar meaning'),
  tag: 'synonym-mix',
  hint: bi('近義詞是意思差不多的詞語，代進句子裏讀一讀，意思不變就對了。', 'Words with similar meaning can swap into a sentence without changing it.'),
  fwd: (x) => bi(`哪一個詞語和「${x}」的意思最接近？`, `Which word is closest in meaning to 「${x}」?`),
  rev: (y) => bi(`哪一個詞語和「${y}」的意思最接近？`, `Which word is closest in meaning to 「${y}」?`),
  explain: (x, y) => bi(`「${x}」和「${y}」意思相近。`, `「${x}」 and 「${y}」 mean nearly the same.`),
  pairs: [
    ['高興', '快樂', 1, ['開心']], ['漂亮', '美麗', 1], ['馬上', '立刻', 1], ['爸爸', '父親', 1], ['媽媽', '母親', 1], ['老師', '教師', 1],
    ['忽然', '突然', 2], ['仔細', '細心', 2], ['美味', '可口', 2], ['許多', '很多', 2, ['不少']], ['休息', '歇息', 2], ['寬闊', '廣闊', 2],
    ['驚奇', '驚訝', 3], ['懷念', '思念', 3], ['愛惜', '珍惜', 3], ['誠實', '老實', 3], ['安靜', '寧靜', 3], ['辛苦', '辛勞', 3],
  ],
});

// ---------------------------------------------------------------- P3

// [sentence frame with ___, right character, wrong characters, tier, why]
const SIM = [
  ['我們在學校___你。', '等', '筆|竿|寺', 1, '等待'], ['我___學校等你。', '在', '再|才|左', 1, '在表示地點'], ['請你___說一遍。', '再', '在|才|左', 1, '再表示重複'],
  ['___陽從東方升起。', '太', '大|犬|夫', 1, '太陽'], ['中___我們一起吃飯。', '午', '牛|干|千', 1, '中午'], ['請你走___教室。', '入', '人|八|大', 1, '進入'],
  ['媽媽叫我___下來。', '坐', '座|做|作', 2, '坐是動作'], ['我們要完成功課，不能偷懶，快去___功課。', '做', '坐|座|作', 2, '做功課'],
  ['他每天寫日記，也愛寫___文。', '作', '做|坐|座', 2, '作文'], ['天色___經黑了。', '已', '以|己|巳', 2, '已經'], ['放學___後，我先做功課。', '以', '已|己|巳', 2, '以後'],
  ['___己的事要自己做。', '自', '白|百|目', 2, '自己'], ['一___個人去了公園。', '千', '干|于|午', 2, '一千'], ['這個週___我們去郊遊。', '末', '未|木|本', 2, '週末'],
  ['天色還___亮，我們別出門。', '未', '末|木|本', 2, '尚未'], ['戰___保護國家。', '士', '土|工|干', 3, '戰士'], ['花園裏的泥___很濕。', '土', '士|工|干', 3, '泥土'],
  ['他肚子很___，吃了三碗飯。', '飽', '跑|抱|泡', 3, '飽是吃得足夠'], ['媽媽在廚房___飯。', '煮', '者|著|署', 3, '煮飯'], ['他___著書包上學。', '背', '北|貝|倍', 3, '背書包'],
  ['我們要___守校規。', '遵', '尊|導|奪', 3, '遵守'], ['我們要___重別人。', '尊', '遵|導|奪', 3, '尊重'],
];
const p3Sim = itemSkill({
  id: 'c-p3-simchar', grade: 3, strand: 'cn-char',
  name: bi('形近字與同音字', 'Look-alike and sound-alike characters'),
  tag: 'similar-char',
  hint: bi('把每個字代進句子裏讀一讀，看看哪一個字的意思最合適。', 'Try each character in the sentence and see which one makes sense.'),
  items: SIM.map(([s, a, w, d, why]) => Q(bi(`哪一個字填在空格最適合？\n${s}`, `Which character fits the blank best?\n${s}`), a, w, d, { e: bi(`應該填「${a}」，因為${why}。`, `The right one is 「${a}」. ${why}.`) })),
});

// [blank phrase, right verb, wrong verbs, tier]. A wrong verb must not make a normal phrase.
const COL = [
  ['___歌', '唱', '跳|畫|吃', 1], ['___舞', '跳', '唱|寫|喝', 1], ['___飯', '吃', '喝|看|聽', 1], ['___水', '喝', '吃|穿|讀', 1], ['___電視', '看', '聽|吃|穿', 1], ['___音樂', '聽', '看|吃|穿', 1],
  ['___帽子', '戴', '穿|吃|喝', 2], ['___眼鏡', '戴', '穿|吃|喝', 2], ['___鞋子', '穿', '戴|吃|寫', 2], ['___字', '寫', '吃|穿|唱', 2], ['___電話', '打', '做|寫|吃', 2],
  ['___錯誤', '犯', '做|作|打', 3], ['___決心', '下', '打|作|做', 3], ['___風箏', '放', '寫|穿|吃', 2], ['___球', '踢', '唱|寫|吃', 2], ['___書包', '背', '吃|喝|踢', 3],
];
const p3Col = itemSkill({
  id: 'c-p3-collocate', grade: 3, strand: 'cn-word',
  name: bi('詞語搭配', 'Words that go together'),
  tag: 'collocation-mix',
  hint: bi('讀一讀「動詞＋名詞」，哪一個說起來最自然？', 'Say the whole phrase aloud. Which one sounds natural?'),
  items: COL.map(([s, a, w, d]) => Q(bi(`哪一個詞語填在空格最適合？\n「${s}」`, `Which word fits the blank best?\n「${s}」`), a, w, d, { e: bi(`我們說「${s.replace('___', a)}」。`, `We say 「${s.replace('___', a)}」.`) })),
});

export const CHINESE_P1 = [p1Measure, p1Punct, p2Comp, p2Syn, p3Sim, p3Col];
