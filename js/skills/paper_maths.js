// Maths topics added after looking at the kinds of question in K3 to P6 school papers. All questions are written for this site.
import { pickSkill } from './kit.js';
import { bi, makeChoices, frac } from '../util.js';

const number = (zh, en, answer, hint, explain) => ({ kind: 'number', text: bi(zh, en), answer, hint: bi(...hint), explain: bi(...explain) });
const skill = (id, grade, strand, zh, en, gen) => ({ id, grade, strand, name: bi(zh, en), gen });
const solid = (emoji, zh, en, options) => [`${emoji} ${zh}是甚麼立體圖形？`, `What solid shape is ${en} ${emoji}?`, options];

const digitGap = skill('p2-digit-gap', 2, 'number', '數字的位值相差', 'How far apart two digits are in value', (r, level) => {
  const len = level === 1 ? 3 : 4;
  const [i, j] = r.shuffle([...Array(len).keys()]).slice(0, 2).sort((a, b) => a - b);
  const d = r.int(2, 9);
  const digits = Array.from({ length: len }, (_, k) => (k === i || k === j ? d : r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d))));
  const a = d * 10 ** (len - 1 - i), b = d * 10 ** (len - 1 - j), n = digits.join('');
  return number(`在數字 ${n} 中，兩個「${d}」表示的數值相差多少？`, `In ${n}, what is the difference between the values of the two ${d}s?`, a - b,
    ['先寫出每個數字代表多少。', 'Write down what each digit is worth.'], [`${a} − ${b} = ${a - b}`, `${a} − ${b} = ${a - b}`]);
});

const boxes = skill('p2-boxes', 2, 'number', '最少要多少個盒', 'Fewest boxes needed', (r, level) => {
  const size = r.int(3, level === 1 ? 5 : 9), full = r.int(2, level === 3 ? 9 : 6), left = r.int(1, size - 1), n = size * full + left;
  return number(`一個盒子最多可放 ${size} 個蛋撻。現有 ${n} 個蛋撻，最少要用多少個盒子？`, `A box holds at most ${size} egg tarts. How many boxes are needed for ${n} egg tarts?`, full + 1,
    ['剩下的蛋撻也要用一個盒子。', 'The ones left over still need a box.'], [`${n} ÷ ${size} = ${full} 餘 ${left}，所以要 ${full + 1} 個盒子。`, `${n} ÷ ${size} = ${full} remainder ${left}, so ${full + 1} boxes.`]);
});

const units = skill('p2-units', 2, 'measures', '複名數換算', 'Changing mixed units', (r, level) => {
  const [big, small, per, bigEn, smallEn] = r.pick([['公斤', '克', 1000, 'kg', 'g'], ['米', '厘米', 100, 'm', 'cm'], ['分鐘', '秒', 60, 'min', 's']]);
  const a = r.int(1, level === 1 ? 3 : 9), b = per === 60 ? r.int(1, 59) : level === 3 ? r.int(1, 9) * (per === 1000 ? 5 : 1) : r.int(1, 9) * (per / 10), total = a * per + b;
  return number(`${a} ${big} ${b} ${small} = ? ${small}`, `${a} ${bigEn} ${b} ${smallEn} = ? ${smallEn}`, total,
    [`1 ${big} = ${per} ${small}。`, `1 ${bigEn} = ${per} ${smallEn}.`], [`${a} × ${per} + ${b} = ${total}`, `${a} × ${per} + ${b} = ${total}`]);
});

const orders = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest])));
const buildNumber = skill('p5-build-number', 5, 'number', '用數字卡組成指定的數', 'Build a number from digit cards', (r, level) => {
  const len = level + 3; // 4, 5 or 6 digits, always with a zero and both odd and even digits
  const digits = r.shuffle([0, r.pick([2, 4, 6, 8]), ...r.shuffle([1, 3, 5, 7, 9]).slice(0, len - 2)]);
  const biggest = r.int(0, 1) === 1, even = r.int(0, 1) === 1;
  const all = orders(digits).filter((d) => d[0] !== 0 && d.at(-1) % 2 === (even ? 0 : 1)).map((d) => Number(d.join('')));
  const answer = biggest ? Math.max(...all) : Math.min(...all);
  return number(`用 ${digits.join('、')} 組成最${biggest ? '大' : '小'}的 ${len} 位${even ? '雙' : '單'}數（每個數字只用一次）。`,
    `Use ${digits.join(', ')} once each to make the ${biggest ? 'largest' : 'smallest'} ${len}-digit ${even ? 'even' : 'odd'} number.`, answer,
    ['先決定個位用哪個數字，首位不可以是 0。', 'Choose the last digit first. The first digit cannot be 0.'], [`答案是 ${answer}。`, `The answer is ${answer}.`]);
});

const expression = skill('p5-expression', 5, 'number', '用代數式表示數量', 'Writing an expression', (r, level) => {
  const a = r.int(6, 20) * 5, b = r.int(2, 5) * 5, x = r.pick(['h', 'k', 'm', 'y']);
  const kind = level === 1 ? 0 : r.int(0, 2);
  const [zh, en, right, wrong] = [
    [`小明有 $${a}，姐姐比他多 $${x}。姐姐有多少元？`, `Ming has $${a}. His sister has $${x} more. How much has she?`, `${a} + ${x}`, [`${a} − ${x}`, `${a}${x}`, `${x} − ${a}`]],
    [`媽媽有 $${x}，用了 $${b} 後還餘多少元？`, `Mum has $${x} and spends $${b}. How much is left?`, `${x} − ${b}`, [`${b} − ${x}`, `${x} + ${b}`, `${b}${x}`]],
    [`小明有 $${a}，姐姐比他多 $${x}。姐姐買書用了 $${b}，還餘多少元？`, `Ming has $${a}. His sister has $${x} more, then spends $${b} on a book. How much has she left?`, `${a} + ${x} − ${b}`, [`${a} − ${x} − ${b}`, `${a} + ${x} + ${b}`, `${x} − ${a} − ${b}`]],
  ][kind];
  return { kind: 'choice', text: bi(zh, en), choices: makeChoices(r, { label: right }, wrong.map((label) => ({ label }))),
    hint: bi('「多」用加，「用了」用減。', 'More means add. Spending means take away.'), explain: bi(`代數式是 ${right}。`, `The expression is ${right}.`) };
});

const approx = skill('p6-approx-range', 6, 'number', '近似值的可能範圍', 'Which number rounds to this', (r, level) => {
  const unit = [1000, 10000, 100000][level - 1];
  const name = [['千位', 'thousand'], ['萬位', 'ten thousand'], ['十萬位', 'hundred thousand']][level - 1];
  const target = r.int(12, 89) * unit, half = unit / 2, tenth = unit / 10;
  const right = target - half + r.int(0, 9) * tenth;
  const wrong = [target - half - r.int(1, 4) * tenth, target + half + r.int(0, 4) * tenth, target + unit + r.int(1, 4) * tenth];
  return { kind: 'choice', text: bi(`一個數取近似值至${name[0]}後是 ${target}。這個數可能是哪一個？`, `A number rounded to the nearest ${name[1]} is ${target}. Which could it be?`),
    choices: makeChoices(r, { label: String(right) }, wrong.map((n) => ({ label: String(n) }))),
    hint: bi(`可能的數由 ${target - half} 起，小於 ${target + half}。`, `It is at least ${target - half} and less than ${target + half}.`),
    explain: bi(`${right} 取近似值至${name[0]}是 ${target}。`, `${right} rounds to ${target}.`) };
});

const factorSum = skill('p6-factor-sum', 6, 'number', '所有因數的和', 'Adding all the factors', (r, level) => {
  const n = r.pick([[6, 8, 9, 10, 14, 15, 16, 21, 22, 25], [12, 18, 20, 24, 27, 28, 30, 32, 33, 35], [36, 40, 42, 45, 48, 54, 56, 60, 72, 84]][level - 1]);
  const factors = Array.from({ length: n }, (_, i) => i + 1).filter((f) => n % f === 0), sum = factors.reduce((a, b) => a + b, 0);
  return number(`${n} 的所有因數相加是多少？`, `What do all the factors of ${n} add up to?`, sum,
    ['因數要成對找，1 和它本身也要算。', 'Find factors in pairs, including 1 and the number itself.'], [`${factors.join(' + ')} = ${sum}`, `${factors.join(' + ')} = ${sum}`]);
});

const solids = pickSkill({
  id: 'k3-solid-names', grade: 0, strand: 'shape', name: bi('立體圖形的名稱', 'Names of solid shapes'), hint: '看它有沒有尖頂、平面和彎面。=Look for points, flat faces and curved faces.',
  items: [solid('⚽', '足球', 'a football', '球體=Sphere|圓柱體=Cylinder|圓錐體=Cone|正方體=Cube'), solid('🥫', '罐頭', 'a tin', '圓柱體=Cylinder|球體=Sphere|圓錐體=Cone|長方體=Cuboid'),
    solid('🍦', '雪糕筒', 'an ice cream cone', '圓錐體=Cone|圓柱體=Cylinder|球體=Sphere|正方體=Cube'), solid('🎲', '骰子', 'a dice', '正方體=Cube|球體=Sphere|圓錐體=Cone|圓柱體=Cylinder'),
    solid('🧃', '紙包飲品', 'a juice carton', '長方體=Cuboid|球體=Sphere|圓錐體=Cone|圓柱體=Cylinder'), solid('⛺', '三角形帳篷', 'a ridge tent', '三角柱體=Triangular prism|圓柱體=Cylinder|球體=Sphere|正方體=Cube'),
    solid('🔺', '埃及金字塔', 'an Egyptian pyramid', '四角錐體=Square pyramid|圓錐體=Cone|正方體=Cube|圓柱體=Cylinder'), solid('🍊', '橙', 'an orange', '球體=Sphere|長方體=Cuboid|圓錐體=Cone|圓柱體=Cylinder')],
});

const weigh = pickSkill({
  id: 'k1-weight', grade: -2, strand: 'measures', name: bi('輕和重', 'Heavy and light'), hint: '想一想拿起來費不費力。=Think about which is hardest to lift.',
  items: [['🐘 大象', '🐶 小狗', '🐜 螞蟻'], ['🚗 汽車', '🚲 單車', '🍃 樹葉'], ['🍉 西瓜', '🍎 蘋果', '🍓 草莓'], ['🛋️ 沙發', '🎒 書包', '✏️ 鉛筆'], ['🦁 獅子', '🐱 小貓', '🦋 蝴蝶'], ['🚌 巴士', '🛵 電單車', '🎈 氣球']]
    .flatMap(([h, m, l]) => [['哪一樣最重？', 'Which one is the heaviest?', `${h}|${m}|${l}`], ['哪一樣最輕？', 'Which one is the lightest?', `${l}|${m}|${h}`]]),
});

const delivery = skill('p3-delivery', 3, 'measures', '按重量收費', 'Charging by weight', (r, level) => {
  const fee = r.pick([5, 8, 10, 12, 15]), steps = r.int(1, level === 1 ? 2 : 4);
  const extra = level === 3 ? (steps - 1) * 500 + r.int(1, 4) * 100 : steps * 500;
  const grams = 1000 + extra, kg = Math.floor(grams / 1000), g = grams % 1000;
  const weightZh = `${kg} 公斤${g ? ` ${g} 克` : ''}`, weightEn = `${kg} kg${g ? ` ${g} g` : ''}`;
  return number(`送貨收費：首 1 公斤免費，之後每 500 克收 ${fee} 元（不足 500 克也當作 500 克）。包裹重 ${weightZh}，運費是多少元？`,
    `Delivery is free for the first 1 kg. After that it costs $${fee} for each 500 g, and part of 500 g counts as 500 g. What is the charge for ${weightEn}?`, steps * fee,
    ['先找出超過 1 公斤多少克。', 'First find how many grams are over 1 kg.'], [`超過 ${extra} 克，要收 ${steps} 次：${steps} × ${fee} = ${steps * fee} 元。`, `${extra} g over, so ${steps} × $${fee} = $${steps * fee}.`]);
});

const fractionType = skill('p4-fraction-type', 4, 'number', '真分數、假分數和帶分數', 'Kinds of fraction', (r, level) => {
  const d = r.int(3, level === 1 ? 7 : 12), kind = r.int(0, 2);
  const n = kind === 0 ? r.int(1, d - 1) : kind === 1 ? d + r.int(level === 3 ? 0 : 1, d) : r.int(1, d - 1);
  const shown = kind === 2 ? `${r.int(1, 5)}${frac(n, d)}` : frac(n, d);
  const names = [bi('真分數', 'Proper fraction'), bi('假分數', 'Improper fraction'), bi('帶分數', 'Mixed number')];
  return { kind: 'choice', text: bi(`${shown} 是哪一種分數？`, `What kind of fraction is ${shown}?`),
    choices: makeChoices(r, { label: names[kind] }, names.filter((_, i) => i !== kind).map((label) => ({ label })), 3),
    hint: bi('看分子和分母哪個較大，前面有沒有整數。', 'Compare top and bottom, and look for a whole number in front.'),
    explain: bi('分子小於分母是真分數；分子等於或大於分母是假分數；整數加真分數是帶分數。', 'Proper: top smaller than bottom. Improper: top equal or bigger. Mixed: a whole number with a proper fraction.') };
});

const mixed = skill('p4-mixed-improper', 4, 'number', '帶分數化假分數', 'Mixed number to improper fraction', (r, level) => {
  const d = r.int(3, level === 1 ? 6 : 11), w = r.int(1, level === 3 ? 9 : 4), n = r.int(1, d - 1), top = w * d + n;
  return { kind: 'choice', text: bi(`${w}${frac(n, d)} 化為假分數是多少？`, `Write ${w}${frac(n, d)} as an improper fraction.`),
    choices: makeChoices(r, { label: frac(top, d) }, [w + n, w * n + d, top + d, top - 1, top + 1].map((x) => ({ label: frac(x, d) }))),
    hint: bi('整數 × 分母，再加分子。', 'Whole number × bottom, then add the top.'), explain: bi(`${w} × ${d} + ${n} = ${top}`, `${w} × ${d} + ${n} = ${top}`) };
});

const toDecimal = skill('p4-fraction-decimal', 4, 'number', '分數化小數', 'Fraction to decimal', (r, level) => {
  const d = [10, 100, 1000][level - 1];
  let n = r.int(1, d - 1);
  if (n % 10 === 0) n += 1;
  const value = n / d;
  return number(`把 ${frac(n, d)} 寫成小數。`, `Write ${frac(n, d)} as a decimal.`, value,
    ['分母有幾個 0，小數點後就有幾個位。', 'Count the zeros in the bottom number.'], [`${frac(n, d)} = ${value}`, `${frac(n, d)} = ${value}`]);
});

const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const toRoman = (n) => ROMAN.reduce(([out, left], [v, s]) => [out + s.repeat(Math.floor(left / v)), left % v], ['', n])[0];
const roman = skill('p5-roman', 5, 'number', '羅馬數字', 'Roman numerals', (r, level) => {
  const n = level === 1 ? r.int(2, 39) : level === 2 ? r.int(40, 399) : r.int(400, 2999);
  return number(`羅馬數字 ${toRoman(n)} 代表哪個數？`, `What number is the Roman numeral ${toRoman(n)}?`, n,
    ['I=1、V=5、X=10、L=50、C=100、D=500、M=1000。小的寫在大的左邊要減。', 'I=1, V=5, X=10, L=50, C=100, D=500, M=1000. A smaller letter before a bigger one is taken away.'], [`${toRoman(n)} = ${n}`, `${toRoman(n)} = ${n}`]);
});

const nearOne = skill('p6-near-one', 6, 'number', '最接近 1 的分數', 'Which fraction is nearest to 1', (r, level) => {
  const pool = [];
  for (let d = 3; d <= (level === 1 ? 8 : level === 2 ? 12 : 16); d++) for (let n = 1; n <= d * 2 - 1; n++) if (n !== d) pool.push([n, d]);
  const gap = ([n, d]) => Math.abs(n - d) / d;
  const chosen = [];
  for (const f of r.shuffle(pool)) { if (chosen.every((c) => Math.abs(gap(c) - gap(f)) > 0.04)) chosen.push(f); if (chosen.length === 4) break; }
  const best = chosen.reduce((a, b) => (gap(a) <= gap(b) ? a : b));
  return { kind: 'choice', text: bi('哪一個分數的值最接近 1？', 'Which fraction is closest to 1?'),
    choices: makeChoices(r, { label: frac(...best) }, chosen.filter((f) => f !== best).map((f) => ({ label: frac(...f) }))),
    hint: bi('算一算每個分數和 1 相差多少。', 'Work out how far each one is from 1.'),
    explain: bi(`${frac(...best)} 和 1 只相差 ${frac(Math.abs(best[0] - best[1]), best[1])}。`, `${frac(...best)} is only ${frac(Math.abs(best[0] - best[1]), best[1])} away from 1.`) };
});

const mixedOps = skill('p6-mixed-ops', 6, 'number', '小數四則混合計算', 'Order of operations with decimals', (r, level) => {
  const a = r.int(11, 99) / 10, c = r.pick([2, 4, 5]), q = r.int(2, 30) / 10, b = Math.round(q * c * 10) / 10, e = r.int(2, 6);
  const round = (x) => Math.round(x * 100) / 100;
  const [expr, answer] = level === 1 ? [`${a} + ${b} ÷ ${c}`, round(a + q)] : level === 2 ? [`${a} + ${b} ÷ ${c} × ${e}`, round(a + q * e)] : [`(${a} + ${b}) × ${e} − ${q}`, round((a + b) * e - q)];
  return number(`${expr} = ?`, `${expr} = ?`, answer, ['先做括號，再做乘除，最後做加減。', 'Brackets first, then × and ÷, then + and −.'], [`${expr} = ${answer}`, `${expr} = ${answer}`]);
});

const timesWord = skill('p2-times-word', 2, 'number', '乘法應用題', 'Multiplication problems', (r, level) => {
  const a = r.int(2, level === 1 ? 5 : 9), b = r.int(2, level === 3 ? 10 : 6);
  const [box, item, unit, boxEn, itemEn] = r.pick([['盒', '鉛筆', '枝', 'box', 'pencils'], ['袋', '橙', '個', 'bag', 'oranges'], ['排', '椅子', '張', 'row', 'chairs'], ['包', '貼紙', '張', 'pack', 'stickers']]);
  return number(`每${box}有 ${a} ${unit}${item}，${b} ${box}共有多少${unit}？`, `There are ${a} ${itemEn} in each ${boxEn}. How many are there in ${b}?`, a * b,
    ['想一想有幾個幾。', 'Think of how many groups of how many.'], [`${a} × ${b} = ${a * b}`, `${a} × ${b} = ${a * b}`]);
});

const interval = skill('p2-interval', 2, 'measures', '經過了多久', 'How much time has passed', (r, level) => {
  const h = r.int(1, 8);
  if (level === 1) { const n = r.int(1, 3); return number(`由下午 ${h} 時到下午 ${h + n} 時，經過了多少小時？`, `How many hours are there from ${h} p.m. to ${h + n} p.m.?`, n, ['數一數時針走了幾格。', 'Count the hours the hour hand moves.'], [`${h + n} − ${h} = ${n}`, `${h + n} − ${h} = ${n}`]); }
  const m = r.int(0, level === 2 ? 5 : 11) * 5, d = level === 2 ? r.int(1, 10 - m / 5) * 5 : r.int(13, 22) * 5;
  const t = (x) => `${h + Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
  return number(`由 ${t(m)} 到 ${t(m + d)}，經過了多少分鐘？`, `How many minutes are there from ${t(m)} to ${t(m + d)}?`, d, ['1 小時是 60 分鐘。', 'One hour is 60 minutes.'], [`經過了 ${d} 分鐘。`, `${d} minutes have passed.`]);
});

const timeTools = pickSkill({
  id: 'p2-time-tools', grade: 2, strand: 'measures', name: bi('計時工具', 'Telling time then and now'), hint: '想想它靠甚麼來計時。=Think about how it measures time.',
  items: [['哪一種是古代的計時工具？', 'Which is an old way of telling time?', '日晷|電子錶|手提電話|鬧鐘'], ['日晷靠甚麼顯示時間？', 'What does a sundial use?', '太陽的影子|流動的水|流下的沙|電池'], ['沙漏靠甚麼來計時？', 'What does an hourglass use?', '流下的沙|太陽的影子|燃燒的香|電池'],
    ['哪一種工具在陰天時不能使用？', 'Which cannot be used on a cloudy day?', '日晷|沙漏|手錶|電子鐘'], ['要量度跑 50 米所用的時間，哪一種最適合？', 'Which is best for timing a 50 m run?', '秒錶|月曆|日晷|沙漏'], ['要查看下星期三是幾號，應該看甚麼？', 'Where do you find next Wednesday’s date?', '月曆|秒錶|沙漏|體重秤']],
});

const addSub = skill('p3-addsub-mixed', 3, 'number', '加減混合計算', 'Adding and taking away together', (r, level) => {
  const top = level === 1 ? 99 : level === 2 ? 999 : 4999;
  const a = r.int(Math.ceil(top / 3), top), b = r.int(10, a - 5), c = r.int(10, Math.floor(top / 2));
  const answer = a - b + c;
  return number(`${a} − ${b} + ${c} = ?`, `${a} − ${b} + ${c} = ?`, answer, ['由左至右計算。', 'Work from left to right.'], [`${a} − ${b} = ${a - b}，${a - b} + ${c} = ${answer}`, `${a} − ${b} = ${a - b}, then ${a - b} + ${c} = ${answer}`]);
});

const primes = skill('p4-prime', 4, 'number', '質數和合成數', 'Prime and composite numbers', (r, level) => {
  const top = level === 1 ? 20 : level === 2 ? 50 : 90, isP = (n) => n > 1 && ![2, 3, 5, 7].some((p) => n !== p && n % p === 0);
  const all = Array.from({ length: top - 1 }, (_, i) => i + 2), wantPrime = r.int(0, 1) === 1;
  const right = r.pick(all.filter((n) => isP(n) === wantPrime)), wrong = r.shuffle(all.filter((n) => isP(n) !== wantPrime)).slice(0, 3);
  return { kind: 'choice', text: bi(`哪一個是${wantPrime ? '質數' : '合成數'}？`, `Which one is a ${wantPrime ? 'prime' : 'composite'} number?`),
    choices: makeChoices(r, { label: String(right) }, wrong.map((n) => ({ label: String(n) }))),
    hint: bi('質數只有 1 和它本身兩個因數。', 'A prime has only two factors, 1 and itself.'),
    explain: bi(`${right} 是${wantPrime ? '質數' : '合成數'}。`, `${right} is ${wantPrime ? 'prime' : 'composite'}.`) };
});

const compass8 = skill('p4-compass8', 4, 'shape', '八個主要方向', 'The eight directions', (r, level) => {
  const D = [['北', 'north'], ['東北', 'north-east'], ['東', 'east'], ['東南', 'south-east'], ['南', 'south'], ['西南', 'south-west'], ['西', 'west'], ['西北', 'north-west']];
  const from = r.int(0, 7), steps = r.pick(level === 1 ? [2, 4] : level === 2 ? [1, 2, 3] : [3, 5, 7]), right = r.int(0, 1) === 1;
  const to = (from + (right ? steps : 8 - steps)) % 8, deg = steps * 45;
  return { kind: 'choice', text: bi(`小明面向${D[from][0]}，向${right ? '右' : '左'}轉 ${deg}° 後，他面向哪一方？`, `Ming faces ${D[from][1]} and turns ${deg}° to the ${right ? 'right' : 'left'}. Which way does he face now?`),
    choices: makeChoices(r, { label: bi(...D[to]) }, [1, 4, 7, 2].map((k) => ({ label: bi(...D[(to + k) % 8]) })), 4),
    hint: bi('八個方向之間，每格是 45°。右轉是順時針。', 'Each step between the eight directions is 45°. Turning right is clockwise.'),
    explain: bi(`向${right ? '右' : '左'}轉 ${deg}° 即移 ${steps} 格，面向${D[to][0]}。`, `${deg}° is ${steps} steps, so he faces ${D[to][1]}.`) };
});

const kPosition = pickSkill({
  id: 'k1-position', grade: -2, strand: 'shape', name: bi('上面、下面、裏面、外面', 'Above, below, inside, outside'), hint: '想一想它在哪裏。=Think about where it is.',
  items: [['天花板在我們的哪裏？', 'Where is the ceiling?', '上面|下面|裏面'], ['地板在我們的哪裏？', 'Where is the floor?', '下面|上面|裏面'], ['牛奶倒進杯子後，在杯子的哪裏？', 'Where is milk after you pour it into a cup?', '裏面|外面|上面'],
    ['下雨時我們不出門，是留在屋的哪裏？', 'When it rains and we stay in, where are we?', '裏面|外面|下面'], ['在公園玩耍時，我們在屋的哪裏？', 'When we play in the park, where are we?', '外面|裏面|下面'], ['走路時，地面在鞋子的哪裏？', 'When you walk, where is the ground compared with your shoes?', '下面|上面|裏面']],
});

const skipTwo = skill('k2-skip', -1, 'number', '找規律：下一個數', 'What number comes next', (r, level) => {
  const step = level === 1 ? 1 : level === 2 ? 2 : r.pick([2, 5]), start = step === 5 ? r.int(1, 5) * 5 : r.int(1, 8), seq = [0, 1, 2].map((i) => start + i * step), a = start + 3 * step;
  return { kind: 'choice', text: bi(`${seq.join('、')}、？ 下一個是甚麼？`, `${seq.join(', ')}, ? What comes next?`), choices: makeChoices(r, { label: String(a) }, [a - 1, a + 1, a + 2].map((n) => ({ label: String(n) }))),
    hint: bi('看看每次多了多少。', 'See how much it goes up each time.'), explain: bi(`每次加 ${step}，下一個是 ${a}。`, `It goes up by ${step}, so ${a} is next.`) };
});

const howMany = skill('k2-howmany-more', -1, 'number', '多了幾個', 'How many more', (r, level) => {
  const [a, b] = r.shuffle(['🐱', '🐶', '🐰', '🐻']).slice(0, 2), few = r.int(2, level === 1 ? 3 : 5), d = r.int(1, level === 3 ? 4 : 3);
  return { kind: 'choice', text: bi(`${a.repeat(few + d)}\n${b.repeat(few)}\n${a} 比 ${b} 多幾隻？`, `${a.repeat(few + d)}\n${b.repeat(few)}\nHow many more ${a} than ${b}?`), choices: makeChoices(r, { label: String(d) }, [d + 1, d + 2, 2 * few + d].map((n) => ({ label: String(n) }))),
    hint: bi('一隻對一隻，看看剩下幾隻。', 'Match them one to one and count the ones left over.'), explain: bi(`多 ${d} 隻。`, `There are ${d} more.`) };
});

const reflex = skill('p6-reflex', 6, 'shape', '反角', 'Reflex angles', (r, level) => {
  const a = level === 1 ? r.int(3, 16) * 10 : r.int(21, 169), back = level === 3 && r.int(0, 1) === 1;
  return back
    ? number(`一個反角是 ${360 - a}°，圍成一周的另一個角是多少度？`, `A reflex angle is ${360 - a}°. What is the other angle in the full turn?`, a, ['一周是 360°。', 'A full turn is 360°.'], [`360° − ${360 - a}° = ${a}°`, `360° − ${360 - a}° = ${a}°`])
    : number(`一個角是 ${a}°，與它合成一周的反角是多少度？`, `An angle is ${a}°. What is the reflex angle that completes the full turn?`, 360 - a, ['一周是 360°。', 'A full turn is 360°.'], [`360° − ${a}° = ${360 - a}°`, `360° − ${a}° = ${360 - a}°`]);
});

const journey = skill('p6-journey', 6, 'measures', '行程應用題', 'Journeys and speed', (r, level) => {
  const v = r.int(8, 16) * 5, t = r.int(2, 5);
  if (level === 1) return number(`一輛車以每小時 ${v} 公里行駛，${t} 小時可行多少公里？`, `A car travels at ${v} km/h. How far does it go in ${t} hours?`, v * t, ['路程 = 速率 × 時間。', 'Distance = speed × time.'], [`${v} × ${t} = ${v * t}`, `${v} × ${t} = ${v * t}`]);
  if (level === 2) return number(`路程 ${v * t} 公里，以每小時 ${v} 公里行駛，需要多少小時？`, `How many hours does it take to travel ${v * t} km at ${v} km/h?`, t, ['時間 = 路程 ÷ 速率。', 'Time = distance ÷ speed.'], [`${v * t} ÷ ${v} = ${t}`, `${v * t} ÷ ${v} = ${t}`]);
  const v2 = v + 2 * r.int(1, 4) * 5, avg = (v + v2) / 2;
  return number(`一輛車先以每小時 ${v} 公里行駛 ${t} 小時，再以每小時 ${v2} 公里行駛 ${t} 小時。全程平均速率是每小時多少公里？`, `A car goes at ${v} km/h for ${t} hours, then at ${v2} km/h for ${t} hours. What is its average speed in km/h?`, avg,
    ['平均速率 = 總路程 ÷ 總時間。', 'Average speed = total distance ÷ total time.'], [`(${v * t} + ${v2 * t}) ÷ ${2 * t} = ${avg}`, `(${v * t} + ${v2 * t}) ÷ ${2 * t} = ${avg}`]);
});

export const PAPER_MATHS = [solids, digitGap, boxes, units, buildNumber, expression, approx, factorSum,
  weigh, delivery, fractionType, mixed, toDecimal, roman, nearOne, mixedOps,
  timesWord, interval, timeTools, addSub, primes, compass8, kPosition, skipTwo, howMany, reflex, journey];
