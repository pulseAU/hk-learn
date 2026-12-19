// Chinese for kindergarten (K1 to K3). Grade numbers are -2, -1 and 0.
//
// The EDB Kindergarten Education Curriculum Guide (2017) wants young children to meet
// characters in meaningful contexts (pictures, names, stories) and not to drill them.
// So every question here is look and tap. Nothing needs writing. The characters come
// from the pictures and words children meet first (nature, body, family, food, things).

import { bi } from '../util.js';
import { Q, same, itemSkill, pairSkill } from './lang.js';

const pic = (emoji) => ({ type: 'pic', emoji });
const NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

// ---------------------------------------------------------------- K1

// [picture, character, tier]
const PICCHARS = [
  ['🌞', '日', 1], ['🌙', '月', 1], ['⛰️', '山', 1], ['💧', '水', 1], ['🔥', '火', 1], ['🌳', '木', 1], ['👄', '口', 1], ['✋', '手', 1],
  ['👁️', '目', 2], ['👂', '耳', 2], ['❤️', '心', 2], ['🌸', '花', 2], ['🚗', '車', 2], ['🚪', '門', 2], ['🌧️', '雨', 2], ['🐮', '牛', 2], ['🐑', '羊', 2], ['🦶', '足', 2],
  ['🐟', '魚', 3], ['🐦', '鳥', 3], ['⭐', '星', 3], ['☁️', '雲', 3], ['📖', '書', 3], ['🐴', '馬', 3], ['🐶', '狗', 3],
];

const k1Pic = itemSkill({
  id: 'c-k1-pic', grade: -2, strand: 'cn-char',
  name: bi('看圖認字', 'Match the picture to the character'),
  hint: bi('先看圖畫，想一想它叫什麼，再找一找哪個字最像它的樣子。', 'Look at the picture, say what it is, then find the character that goes with it.'),
  tag: 'picture-char-mix',
  auto: true,
  items: PICCHARS.flatMap(([e, c, d]) => [
    Q(bi('這幅圖是哪一個字？', 'Which character goes with this picture?'), c, [], d, { v: pic(e), g: 'f', e: bi(`這是「${c}」。`, `This picture is the character 「${c}」.`) }),
    Q(bi(`哪一幅圖是「${c}」？`, `Which picture is the character 「${c}」?`), e, [], d, { g: 'r', e: bi(`「${c}」就是這幅圖。`, `The character 「${c}」 matches this picture.`) }),
  ]),
});

const EMO = ['🍎', '⭐', '🐟', '🎈', '🍪', '🐥'];
const numItems = [];
for (let n = 1; n <= 10; n++) {
  const near = [n - 1, n + 1, n + 2, n - 2, n - 3, n + 3].filter((x) => x >= 1 && x <= 10 && x !== n);
  for (const e of EMO) {
    numItems.push(Q(bi('數一數，一共有幾個？', 'Count them. Which number is it?'), NUM[n - 1], near.slice(0, 3).map((x) => NUM[x - 1]), n <= 3 ? 1 : n <= 6 ? 2 : 3,
      { v: { type: 'emoji', emoji: e, n, group: n > 5 ? 5 : 0 }, e: bi(`有 ${n} 個，寫作「${NUM[n - 1]}」。`, `There are ${n}, written 「${NUM[n - 1]}」.`) }));
  }
  const dig = near.slice(0, 3).map(String);
  numItems.push(Q(bi(`「${NUM[n - 1]}」是數字幾？`, `Which number is 「${NUM[n - 1]}」?`), String(n), dig, n <= 3 ? 1 : n <= 6 ? 2 : 3,
    { e: bi(`「${NUM[n - 1]}」就是 ${n}。`, `「${NUM[n - 1]}」 means ${n}.`) }));
}
const k1Num = itemSkill({
  id: 'c-k1-num', grade: -2, strand: 'cn-char',
  name: bi('漢字數字一至十', 'Chinese numerals one to ten'),
  hint: bi('一、二、三，一、二、三，從頭唱一次，數到對的那個字。', 'Count one, two, three along the numerals until you reach the number.'),
  tag: 'numeral-mix',
  items: numItems,
});

// ---------------------------------------------------------------- K2

const k2Opp = pairSkill({
  id: 'c-k2-opp', grade: -1, strand: 'cn-word',
  name: bi('反義詞（相反的字）', 'Opposites'),
  tag: 'antonym-mix',
  hint: bi('想一想：一個是這樣，另一個就剛剛相反。例如「冷」和「熱」。', 'Think of the word that means the other way round, like cold and hot.'),
  fwd: (x) => bi(`「${x}」的相反是哪一個字？`, `Which character means the opposite of 「${x}」?`),
  rev: (y) => bi(`「${y}」的相反是哪一個字？`, `Which character means the opposite of 「${y}」?`),
  explain: (x, y) => bi(`「${x}」和「${y}」是一對反義詞。`, `「${x}」 and 「${y}」 are opposites.`),
  pairs: [
    ['大', '小', 1, ['細']], ['上', '下', 1], ['多', '少', 1], ['長', '短', 1], ['高', '矮', 1, ['低']], ['前', '後', 1], ['左', '右', 1],
    ['開', '關', 1], ['冷', '熱', 1], ['快', '慢', 1], ['遠', '近', 1], ['黑', '白', 1],
    ['輕', '重', 2], ['新', '舊', 2], ['男', '女', 2], ['天', '地', 2], ['日', '夜', 2], ['早', '晚', 2], ['胖', '瘦', 2], ['好', '壞', 2], ['進', '出', 2],
    ['深', '淺', 3], ['厚', '薄', 3], ['乾', '濕', 3], ['真', '假', 3], ['苦', '甜', 3],
  ],
});

// [picture, word, tier]
const PICWORDS = [
  ['🍎', '蘋果', 1], ['🍌', '香蕉', 1], ['🍉', '西瓜', 1], ['🐶', '小狗', 1], ['🐱', '小貓', 1], ['🚗', '汽車', 1], ['✈️', '飛機', 1], ['🌞', '太陽', 1],
  ['🌙', '月亮', 2], ['⭐', '星星', 2], ['🌸', '花朵', 2], ['🦋', '蝴蝶', 2], ['🐘', '大象', 2], ['🐒', '猴子', 2], ['🐰', '兔子', 2], ['🚌', '巴士', 2], ['🚢', '輪船', 2], ['🍞', '麵包', 2], ['🥛', '牛奶', 2], ['🏠', '房子', 2],
  ['☂️', '雨傘', 3], ['🎒', '書包', 3], ['⌚', '手錶', 3], ['🚲', '單車', 3], ['🎈', '氣球', 3], ['🏫', '學校', 3], ['🍦', '雪糕', 3], ['🧦', '襪子', 3], ['👟', '鞋子', 3], ['🚇', '地鐵', 3],
];
const k2Word = itemSkill({
  id: 'c-k2-word', grade: -1, strand: 'cn-word',
  name: bi('看圖認詞語', 'Match the picture to the word'),
  hint: bi('先說出圖畫是什麼，再看哪個詞語的字最像你說的。', 'Say what the picture is, then pick the word that matches.'),
  tag: 'picture-char-mix',
  auto: true,
  items: PICWORDS.map(([e, w, d]) => Q(bi('這幅圖是哪一個詞語？', 'Which word goes with this picture?'), w, [], d, { v: pic(e), g: 'f', e: bi(`這是「${w}」。`, `This picture is 「${w}」.`) })),
});

// ---------------------------------------------------------------- K3

// [character, strokes]. Counts follow the Hong Kong stroke order (筆順) in the EDB character list.
export const STROKES = [
  ['一', 1], ['二', 2], ['人', 2], ['十', 2], ['三', 3], ['大', 3], ['小', 3], ['山', 3], ['口', 3], ['上', 3], ['下', 3], ['工', 3], ['子', 3], ['女', 3], ['川', 3], ['千', 3],
  ['日', 4], ['月', 4], ['水', 4], ['火', 4], ['木', 4], ['手', 4], ['中', 4], ['天', 4], ['不', 4], ['心', 4], ['王', 4], ['牛', 4],
  ['田', 5], ['目', 5], ['白', 5], ['石', 5], ['出', 5], ['生', 5], ['左', 5], ['右', 5], ['立', 5], ['母', 5], ['本', 5], ['正', 5],
  ['老', 6], ['回', 6], ['先', 6], ['年', 6], ['好', 6], ['耳', 6], ['米', 6], ['竹', 6],
  ['男', 7], ['見', 7], ['花', 7], ['足', 7], ['走', 7], ['車', 7], ['每', 7], ['住', 7],
  ['雨', 8], ['門', 8], ['長', 8], ['金', 8], ['青', 8], ['明', 8], ['的', 8], ['林', 8],
];
const k3Stroke = itemSkill({
  id: 'c-k3-stroke', grade: 0, strand: 'cn-char',
  name: bi('數筆畫', 'Counting strokes'),
  hint: bi('用手指在空中寫一寫，每寫一筆就數一次，筆尖離開紙才算完一畫。', 'Trace the character in the air with your finger and count each stroke.'),
  tag: 'stroke-count-off',
  items: STROKES.map(([c, n]) => {
    const near = [n - 1, n + 1, n + 2, n - 2].filter((x) => x >= 1);
    return Q(bi(`「${c}」有幾畫？`, `How many strokes does 「${c}」 have?`), String(n), near.slice(0, 3).map(String), n <= 3 ? 1 : n <= 5 ? 2 : 3,
      { v: { type: 'glyph', text: c }, e: bi(`「${c}」一共有 ${n} 畫。`, `「${c}」 has ${n} strokes.`) });
  }),
});

// [picture, sentence, tier]
const PICSENT = [
  ['🏊', '小明在游泳。', 1], ['🏃', '小明在跑步。', 1], ['😴', '小明在睡覺。', 1], ['📖', '小明在看書。', 1], ['🚴', '小明在騎單車。', 1], ['🎤', '小明在唱歌。', 1],
  ['🍽️', '小明在吃飯。', 2], ['⚽', '小明在踢足球。', 2], ['🎨', '小明在畫畫。', 2], ['🪁', '小明在放風箏。', 2], ['🚿', '小明在洗澡。', 2], ['🪥', '小明在刷牙。', 2],
  ['🎹', '小明在彈鋼琴。', 3], ['🧹', '小明在掃地。', 3], ['🛒', '小明在買東西。', 3], ['🪁', '小明在放風箏。', 3],
].filter((x, i, a) => a.findIndex((y) => y[1] === x[1]) === i);
const k3Sent = itemSkill({
  id: 'c-k3-picsent', grade: 0, strand: 'cn-sent',
  name: bi('看圖選句子', 'Match the picture to the sentence'),
  hint: bi('先看看圖畫裏的人在做什麼，再讀句子最後的幾個字。', 'Look at what the person is doing, then read the end of each sentence.'),
  tag: 'picture-char-mix',
  auto: true,
  items: PICSENT.map(([e, s, d]) => Q(bi('哪一句最合這幅圖？', 'Which sentence goes with this picture?'), s, [], d, { v: pic(e), g: 'f', e: bi(`圖畫裏是：${s}`, `The picture shows 「${s}」.`) })),
});

export const CHINESE_K = [k1Pic, k1Num, k2Opp, k2Word, k3Stroke, k3Sent];
