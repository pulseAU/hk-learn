// English for kindergarten (K1 to K3). Grade numbers are -2, -1 and 0.
//
// The EDB Kindergarten Education Curriculum Guide (2017) treats English as a language to enjoy
// through songs, stories and pictures. So every question here is look and tap, with letters,
// pictures, counting, colours and rhymes. Nothing needs typing or writing.

import { bi } from '../util.js';
import { Q, itemSkill } from './lang.js';

const pic = (emoji) => ({ type: 'pic', emoji });
const letter = (text, sub) => ({ type: 'glyph', text, sub, grid: false });

// ---------------------------------------------------------------- K1

const ALPHA = 'abcdefghijklmnopqrstuvwxyz'.split('');
const k1Letter = itemSkill({
  id: 'en-k1-letter', grade: -2, strand: 'en-sound',
  name: bi('大寫和小寫字母', 'Capital and small letters'),
  tag: 'letter-mix',
  hint: bi('大寫字母和小寫字母是一對一對的。想一想哪個小寫字母和它是好朋友。', 'Each capital has a small partner. Find the one that goes with it.'),
  items: ALPHA.map((c, i) => {
    // wrong letters are neighbours or look-alikes, never the letter itself
    const look = { b: ['d', 'p', 'q'], d: ['b', 'p', 'q'], p: ['q', 'b', 'd'], q: ['p', 'g', 'b'], m: ['n', 'w', 'h'], n: ['m', 'h', 'u'], u: ['n', 'v', 'w'], v: ['u', 'w', 'y'], w: ['v', 'm', 'u'], i: ['j', 'l', 't'], j: ['i', 'l', 'g'], l: ['i', 'j', 't'], t: ['l', 'f', 'i'] }[c];
    const w = look || [ALPHA[(i + 1) % 26], ALPHA[(i + 5) % 26], ALPHA[(i + 9) % 26]];
    return Q(bi('哪一個小寫字母和這個大寫字母是一對？', 'Which small letter goes with this capital letter?'), c, w, 'aeiou'.includes(c) || 'mnstb'.includes(c) ? 1 : 2,
      { v: letter(c.toUpperCase()), e: bi(`${c.toUpperCase()} 的小寫是 ${c}。`, `The small letter for ${c.toUpperCase()} is ${c}.`) });
  }),
});

// [emoji, word, tier]
const WORDS1 = [
  ['🍎', 'apple', 1], ['🐱', 'cat', 1], ['🐶', 'dog', 1], ['🐟', 'fish', 1], ['🐦', 'bird', 1], ['🌞', 'sun', 1], ['🌙', 'moon', 1], ['⭐', 'star', 1],
  ['🚗', 'car', 1], ['🏠', 'house', 1], ['📖', 'book', 1], ['🌳', 'tree', 1], ['🍌', 'banana', 2], ['🥚', 'egg', 2], ['🐮', 'cow', 2], ['🐷', 'pig', 2],
  ['🐸', 'frog', 2], ['🐘', 'elephant', 2], ['🚌', 'bus', 2], ['🍞', 'bread', 2], ['🎂', 'cake', 2], ['👁️', 'eye', 2], ['👃', 'nose', 2], ['👂', 'ear', 2],
  ['👄', 'mouth', 2], ['✋', 'hand', 2], ['🐰', 'rabbit', 3], ['🦁', 'lion', 3], ['🐒', 'monkey', 3], ['🍊', 'orange', 3], ['☂️', 'umbrella', 3],
];
const k1Pic = itemSkill({
  id: 'en-k1-pic', grade: -2, strand: 'en-vocab',
  name: bi('看圖認詞', 'Picture and word'),
  tag: 'picture-word-mix', auto: true,
  hint: bi('先看圖畫，在心裏說出它的英文，再找出聽起來一樣的詞。', 'Say the name of the picture in your head, then find the word.'),
  items: WORDS1.map(([e, w, d]) => Q(bi('這幅圖是哪一個詞？', 'Which word goes with this picture?'), w, [], d, { v: pic(e), g: 'f', e: bi(`這是 ${w}。`, `The word is “${w}”.`) })),
});

// ---------------------------------------------------------------- K2

// [emoji, word, first letter, letters to keep out of the wrong options, tier]
const SOUNDS = [
  ['🍎', 'apple', 'a', [], 1], ['⚽', 'ball', 'b', [], 1], ['🐱', 'cat', 'c', ['k'], 1], ['🐶', 'dog', 'd', [], 1], ['🥚', 'egg', 'e', [], 2], ['🐟', 'fish', 'f', [], 1],
  ['🐐', 'goat', 'g', ['j'], 2], ['🎩', 'hat', 'h', [], 2], ['🪁', 'kite', 'k', ['c'], 2], ['🦁', 'lion', 'l', [], 1], ['🌙', 'moon', 'm', [], 1], ['🪺', 'nest', 'n', [], 2],
  ['🍊', 'orange', 'o', [], 3], ['🐷', 'pig', 'p', [], 1], ['🐰', 'rabbit', 'r', [], 2], ['🌞', 'sun', 's', ['c'], 1], ['🐯', 'tiger', 't', [], 2], ['☂️', 'umbrella', 'u', [], 3],
  ['🚐', 'van', 'v', [], 3], ['⌚', 'watch', 'w', [], 2], ['🦓', 'zebra', 'z', [], 3], ['🐒', 'monkey', 'm', [], 2], ['🧃', 'juice', 'j', ['g'], 3],
];
const k2Sound = itemSkill({
  id: 'en-k2-sound', grade: -1, strand: 'en-sound',
  name: bi('第一個聲音', 'First sound of a word'),
  tag: 'sound-mix',
  hint: bi('慢慢唸出圖畫的名字，聽一聽第一個聲音是甚麼。', 'Say the word slowly and listen to the first sound.'),
  items: SOUNDS.map(([e, w, c, ban, d], i) => {
    const pool = SOUNDS.map((s) => s[2]).filter((x, j, a) => x !== c && !ban.includes(x) && a.indexOf(x) === j);
    const w3 = [pool[(i * 3) % pool.length], pool[(i * 3 + 7) % pool.length], pool[(i * 3 + 13) % pool.length]];
    return Q(bi('這幅圖的英文，第一個字母是甚麼？', 'What letter does this word begin with?'), c, [...new Set(w3)].concat(pool.filter((x) => !w3.includes(x))).slice(0, 3), d,
      { v: pic(e), e: bi(`${w} 以 ${c} 開頭。`, `${w} begins with ${c}.`) });
  }),
});

const NUMW = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const EMO = ['🍎', '⭐', '🐟', '🎈', '🍪', '🐥'];
const numItems = [];
for (let n = 1; n <= 10; n++) {
  const near = [n - 1, n + 1, n + 2, n - 2, n - 3, n + 3].filter((x) => x >= 1 && x <= 10 && x !== n).slice(0, 3);
  const d = n <= 3 ? 1 : n <= 6 ? 2 : 3;
  for (const e of EMO) {
    numItems.push(Q(bi('數一數，這是哪一個數字詞？', 'Count them. Which number word is it?'), NUMW[n - 1], near.map((x) => NUMW[x - 1]), d,
      { v: { type: 'emoji', emoji: e, n, group: n > 5 ? 5 : 0 }, e: bi(`有 ${n} 個，英文是 ${NUMW[n - 1]}。`, `There are ${n}. In English that is ${NUMW[n - 1]}.`) }));
  }
  numItems.push(Q(bi(`「${NUMW[n - 1]}」是數字幾？`, `Which number is "${NUMW[n - 1]}"?`), String(n), near.map(String), d, { e: bi(`${NUMW[n - 1]} 就是 ${n}。`, `${NUMW[n - 1]} is ${n}.`) }));
}
const k2Num = itemSkill({
  id: 'en-k2-num', grade: -1, strand: 'en-vocab',
  name: bi('數字英文詞 one 至 ten', 'Number words one to ten'),
  tag: 'number-word-mix',
  hint: bi('一個一個數，再想一想英文怎樣說。', 'Count one by one, then say it in English.'),
  items: numItems,
});

const COLOURS = [['🔴', 'red', 1], ['🔵', 'blue', 1], ['🟢', 'green', 1], ['🟡', 'yellow', 1], ['🟠', 'orange', 2], ['🟣', 'purple', 2], ['⚫', 'black', 2], ['⚪', 'white', 2], ['🟤', 'brown', 3]];
const k2Colour = itemSkill({
  id: 'en-k2-colour', grade: -1, strand: 'en-vocab',
  name: bi('顏色', 'Colours'),
  tag: 'picture-word-mix', auto: true,
  hint: bi('看看圓點是甚麼顏色，再想一想英文怎樣說。', 'Look at the colour of the dot and say it in English.'),
  items: COLOURS.flatMap(([e, w, d]) => [
    Q(bi('這是甚麼顏色？', 'What colour is this?'), w, [], d, { v: pic(e), g: 'f', e: bi(`這是 ${w}。`, `It is ${w}.`) }),
    Q(bi('這是甚麼顏色？', 'What colour is this?'), w, [], d, { v: { type: 'emoji', emoji: e, n: 3, group: 0 }, g: 'f', e: bi(`這是 ${w}。`, `It is ${w}.`) }),
  ]),
});

// ---------------------------------------------------------------- K3

// Families of words that rhyme. Wrong options come from other families.
const FAMS = [
  ['cat', 'hat', 'mat', 'bat'], ['dog', 'frog', 'log', 'fog'], ['sun', 'run', 'fun', 'bun'], ['pen', 'hen', 'ten', 'men'], ['bed', 'red', 'sled', 'shed'],
  ['ball', 'wall', 'tall', 'fall'], ['bee', 'tree', 'three', 'see'], ['cake', 'lake', 'make', 'snake'], ['star', 'car', 'jar', 'far'], ['moon', 'spoon', 'noon', 'soon'],
  ['fox', 'box', 'locks', 'socks'], ['mouse', 'house'], ['light', 'night', 'right', 'fight'], ['boat', 'coat', 'goat', 'float'], ['ring', 'king', 'sing', 'wing'],
  ['book', 'cook', 'look', 'hook'], ['day', 'play', 'say', 'way'], ['pig', 'big', 'dig', 'wig'],
];
const rhymeItems = [];
FAMS.forEach((fam, i) => {
  const wrong = [FAMS[(i + 1) % FAMS.length][0], FAMS[(i + 4) % FAMS.length][1] || FAMS[(i + 4) % FAMS.length][0], FAMS[(i + 8) % FAMS.length][0]];
  const d = i < 6 ? 1 : i < 12 ? 2 : 3;
  const n = fam.length;
  for (let j = 0; j < Math.min(n, 3); j++) {
    const a = fam[j];
    const b = fam[(j + 1) % n];
    rhymeItems.push(Q(bi(`哪一個詞和 ${a} 押韻（聽起來尾音相同）？`, `Which word rhymes with ${a}?`), b, wrong, d, { e: bi(`${a} 和 ${b} 的尾音一樣。`, `${a} and ${b} end with the same sound.`) }));
  }
});
const k3Rhyme = itemSkill({
  id: 'en-k3-rhyme', grade: 0, strand: 'en-sound',
  name: bi('押韻的詞', 'Words that rhyme'),
  tag: 'rhyme-mix',
  hint: bi('唸出兩個詞，聽一聽最後的聲音是否一樣。', 'Say both words and listen to the end sounds.'),
  items: rhymeItems,
});

const WORDS2 = [
  ['🥛', 'milk', 1], ['🍚', 'rice', 1], ['🍪', 'cookie', 1], ['⚽', 'ball', 1], ['🎈', 'balloon', 1], ['🚲', 'bicycle', 2], ['✈️', 'plane', 2], ['🚢', 'ship', 2],
  ['🪑', 'chair', 2], ['🛏️', 'bed', 2], ['👕', 'shirt', 2], ['👟', 'shoe', 2], ['🎒', 'bag', 2], ['✏️', 'pencil', 2], ['⏰', 'clock', 2], ['🔑', 'key', 3],
  ['🦆', 'duck', 2], ['🐢', 'turtle', 3], ['🦋', 'butterfly', 3], ['🐻', 'bear', 2], ['🐘', 'elephant', 2], ['🌈', 'rainbow', 3], ['🍓', 'strawberry', 3],
  ['🍇', 'grapes', 3], ['🥕', 'carrot', 3], ['🍦', 'ice cream', 2], ['🌧️', 'rain', 2], ['☃️', 'snowman', 3],
];
const k3Pic = itemSkill({
  id: 'en-k3-pic', grade: 0, strand: 'en-vocab',
  name: bi('看圖認詞（日常用品、動物和食物）', 'Picture words, things animals and food'),
  tag: 'picture-word-mix', auto: true,
  hint: bi('先在心裏說出圖畫的名字，再找出那個詞。', 'Say the name of the picture in your head, then find the word.'),
  items: WORDS2.map(([e, w, d]) => Q(bi('這幅圖是哪一個詞？', 'Which word goes with this picture?'), w, [], d, { v: pic(e), g: 'f', e: bi(`這是 ${w}。`, `This is ${w}.`) })),
});

const k3Say = itemSkill({
  id: 'en-k3-greet', grade: 0, strand: 'en-vocab',
  name: bi('日常用語', 'Everyday words'),
  tag: 'greeting-mix',
  hint: bi('想一想這個情景裏，你會對朋友說甚麼。', 'Think what you would say to a friend in this situation.'),
  items: [
    Q(bi('早上見到老師，你會說？', 'You meet your teacher in the morning. What do you say?'), 'Good morning!', 'Good night!|Goodbye!|Sorry!', 1),
    Q(bi('睡覺前，你會對媽媽說？', 'Before bed, what do you say to Mum?'), 'Good night!', 'Good morning!|Hello!|Thank you!', 1),
    Q(bi('別人給你禮物，你會說？', 'Someone gives you a present. What do you say?'), 'Thank you!', 'Sorry!|Goodbye!|Good night!', 1),
    Q(bi('你不小心撞到朋友，你會說？', 'You bump into a friend by mistake. What do you say?'), 'Sorry!', 'Thank you!|Hello!|Good morning!', 1),
    Q(bi('放學了，你會對同學說？', 'School is over. What do you say to your classmate?'), 'Goodbye!', 'Good morning!|Hello!|Sorry!', 1),
    Q(bi('第一次見到新同學，你會說？', 'You meet a new classmate. What do you say?'), 'Hello!', 'Goodbye!|Good night!|Sorry!', 1),
    Q(bi('你想請別人幫忙，應該說？', 'You want to ask for help. What do you say?'), 'Please help me.', 'Thank you.|Good night.|Goodbye.', 2),
    Q(bi('別人問你好不好，你會說？', 'Someone asks "How are you?" What do you say?'), "I'm fine, thank you.", 'Good night.|My name is Tom.|Goodbye.', 2),
    Q(bi('別人問你叫甚麼名字，你會說？', 'Someone asks "What is your name?" What do you say?'), 'My name is Amy.', "I'm fine.|I'm six.|Good morning.", 2),
    Q(bi('別人問你幾歲，你會說？', 'Someone asks "How old are you?" What do you say?'), "I'm six.", 'My name is Amy.|I like red.|Good night.', 2),
    Q(bi('你想要一杯水，可以說？', 'You want a glass of water. What can you say?'), 'Water, please.', 'Water, goodbye.|Water, sorry.|Water, good night.', 3),
    Q(bi('朋友說 "Thank you."，你可以回答？', 'A friend says "Thank you." What can you answer?'), "You're welcome.", 'Good night.|Sorry.|Goodbye.', 3),
  ],
});

export const ENGLISH_K = [k1Letter, k1Pic, k2Sound, k2Num, k2Colour, k3Rhyme, k3Pic, k3Say];
