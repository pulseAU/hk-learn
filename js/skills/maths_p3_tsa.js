// Primary 3 Mathematics in the shapes that the Hong Kong TSA uses. Written fresh for this site. Only the
// task types come from the public papers (digit clues, numbers in words, two step problems, division
// with a remainder, money with cents, equal fractions, units, shapes and angles).

import { bi, NAMES, makeChoices, numChoices, fmtNum, frac } from '../util.js';
import { Q, itemSkill } from './lang.js';

const nm = (r) => r.pick(NAMES);

// ---------------------------------------------------------------- numbers

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function below100(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''); }
function below1000(n) {
  const h = Math.floor(n / 100), rest = n % 100;
  return [h ? `${ONES[h]} hundred` : '', rest ? (h ? 'and ' : '') + below100(rest) : ''].filter(Boolean).join(' ');
}
const inWords = (n) => {
  const th = Math.floor(n / 1000), rest = n % 1000;
  const head = `${below1000(th)} thousand`;
  if (!rest) return head;
  return `${head} ${rest < 100 ? 'and ' : ''}${below1000(rest)}`;
};
const ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
function inChinese(n) {
  const wan = Math.floor(n / 10000);
  const digits = [Math.floor(n / 1000) % 10, Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
  const units = ['千', '百', '十', ''];
  let out = `${ZH[wan]}萬`, zero = false;
  digits.forEach((d, i) => {
    if (d === 0) { if (out && !out.endsWith('零') && digits.slice(i).some(Boolean)) zero = true; return; }
    if (zero) { out += '零'; zero = false; }
    out += ZH[d] + units[i];
  });
  return out;
}

const PLACES = [
  [bi('萬位', 'ten thousands'), 4], [bi('千位', 'thousands'), 3], [bi('百位', 'hundreds'), 2], [bi('十位', 'tens'), 1], [bi('個位', 'units'), 0],
];

export const digitClues = {
  id: 'p3-digit-clues', grade: 3, strand: 'number', name: bi('按位值提示寫出五位數', 'Write a number from place clues'),
  gen(r, level) {
    const digits = Array.from({ length: 5 }, () => r.int(0, 9));
    if (digits[0] === 0) digits[0] = r.int(1, 9);
    if (level === 1) digits[1] = r.int(1, 9);
    const number = Number(digits.join(''));
    const order = r.shuffle([0, 1, 2, 3, 4]);
    const lines = order.map((i) => [`數字「${digits[i]}」在${PLACES[i][0].zh}。`, `The digit ${digits[i]} is in the ${PLACES[i][0].en} place.`]);
    return {
      kind: 'number', answer: number,
      text: bi(`按提示寫出一個五位數。\n${lines.map((l) => l[0]).join('\n')}`, `Write a 5-digit number from the clues.\n${lines.map((l) => l[1]).join('\n')}`),
      hint: bi('先畫五個空格，由左至右是萬、千、百、十、個位，再逐個填入。', 'Draw five boxes for ten thousands, thousands, hundreds, tens and units, then fill each one in.'),
      explain: bi(`答案是 ${number}。`, `The number is ${number}.`),
    };
  },
};

export const wordsToNumber = {
  id: 'p3-words-numeral', grade: 3, strand: 'number', name: bi('用文字寫出的數目', 'Numbers written in words'),
  gen(r, level) {
    const th = r.int(10, 99);
    const rest = level === 1 ? r.int(1, 9) * 100 : level === 2 ? r.pick([5, 7, 9, 40, 60]) + r.int(0, 1) * 100 : r.int(100, 999);
    const n = th * 1000 + rest;
    let swap = level === 3 ? Number(String(n).replace(/(\d)(\d)(\d)(\d)(\d)/, '$1$2$4$3$5')) : n + (level === 2 ? 50 : 100);
    if (swap === n) swap = n + 100;
    return {
      kind: 'number', answer: n,
      text: bi(`把「${inChinese(n)}」寫成數字。`, `Write “${inWords(n)}” in numerals.`),
      tags: { [fmtNum(swap)]: 'zero-placeholder' },
      hint: bi('沒有讀出來的位要用 0 補上。', 'A place that is not read out needs a 0.'),
      explain: bi(`${inChinese(n)} = ${n}`, `${inWords(n)} = ${n}`),
    };
  },
};

export const betweenEven = {
  id: 'p3-between', grade: 3, strand: 'number', name: bi('比較五位數（排序與中間的數）', 'Order and compare five-digit numbers'),
  gen(r, level) {
    if (level === 1) {
      const xs = new Set();
      while (xs.size < 4) xs.add(r.int(10000, 99999));
      const list = [...xs];
      const smallest = r.chance(0.5);
      const ans = smallest ? Math.min(...list) : Math.max(...list);
      return {
        kind: 'choice', text: smallest ? bi('哪一個數最小？', 'Which number is the smallest?') : bi('哪一個數最大？', 'Which number is the largest?'),
        choices: makeChoices(r, { label: String(ans) }, list.filter((x) => x !== ans).map((x) => ({ label: String(x), tag: 'compare-units' }))),
        hint: bi('先比萬位，相同才比千位，如此類推。', 'Compare the ten thousands first. If they match, compare the thousands, and so on.'),
        explain: bi(`${ans} 是${smallest ? '最小' : '最大'}的。`, `${ans} is the ${smallest ? 'smallest' : 'largest'}.`),
      };
    }
    const lo = r.int(20, 70) * 1000 + r.int(0, 9) * 2 * 100 + 2 * r.int(0, 40);
    const hi = lo + r.int(8, 15) * 1000 + 2 * r.int(0, 300);
    const odd = (x) => (x % 2 ? x : x + 1);
    const mid = Math.floor((lo + hi) / 2) % 2 ? Math.floor((lo + hi) / 2) + 1 : Math.floor((lo + hi) / 2);
    const wrongs = [
      { label: String(odd(mid)) }, { label: String(lo - 2000 + (lo % 2)), tag: 'compare-units' },
      { label: String(hi + 4000 - (hi % 2)), tag: 'compare-units' }, { label: String(odd(lo + 1000)) },
    ];
    return {
      kind: 'choice',
      text: bi(`三個雙數由小至大排列：${lo}、？、${hi}。方格內的數可以是哪一個？`, `Three even numbers go from smallest to largest ${lo}, ?, ${hi}. Which number could be in the box?`),
      choices: makeChoices(r, { label: String(mid) }, wrongs),
      hint: bi('這個數要比第一個大、比最後一個小，而且個位是雙數。', 'It must be bigger than the first, smaller than the last, and even.'),
      explain: bi(`${mid} 是雙數，而且在 ${lo} 和 ${hi} 之間。`, `${mid} is even and lies between ${lo} and ${hi}.`),
    };
  },
};

// ---------------------------------------------------------------- word problems

export const twoStep = {
  id: 'p3-two-step', grade: 3, strand: 'number', name: bi('兩步應用題', 'Two step problems'),
  gen(r, level) {
    const n = nm(r);
    const big = level === 3;
    const kinds = [
      () => {
        const start = r.int(big ? 250 : 120, big ? 480 : 260), off = r.int(20, 80), on = r.int(30, 150);
        return { ans: start - off + on, zh: `一列火車上原有 ${start} 人。到站後 ${off} 人下車，${on} 人上車。現在車上有多少人？`,
          en: `A train has ${start} people. At the station ${off} get off and ${on} get on. How many people are on the train now?`, ex: `${start} − ${off} + ${on}` };
      },
      () => {
        const packs = r.int(3, 9), each = r.int(2, 8), more = r.int(5, 30);
        return { ans: packs * each + more, zh: `${n.zh}有 ${packs} 包氣球，每包 ${each} 個。弟弟再給她 ${more} 個。她現在有多少個氣球？`,
          en: `${n.en} has ${packs} packs of balloons with ${each} in each pack. Her brother gives her ${more} more. How many balloons does she have now?`, ex: `${packs} × ${each} + ${more}` };
      },
      () => {
        const price = r.int(4, 9), cnt = r.int(5, 9), pay = Math.ceil((price * cnt + 5) / 50) * 50;
        return { ans: pay - price * cnt, zh: `每個蘋果 ${price} 元。陳老師付 ${pay} 元買 ${cnt} 個蘋果，應找回多少元？`,
          en: `Each apple costs ${price} dollars. Miss Chan pays ${pay} dollars for ${cnt} apples. How much change does she get?`, ex: `${pay} − ${price} × ${cnt}` };
      },
      () => {
        const pk = r.int(4, 9), per = r.int(6, 12), ken = r.int(10, pk * per - 5);
        return { ans: pk * per - ken, zh: `美美有 ${pk} 包貼紙，每包 ${per} 張。家樂有 ${ken} 張。家樂比美美少多少張？`,
          en: `Mei has ${pk} packets of stickers with ${per} in each. Ka Lok has ${ken}. How many fewer does Ka Lok have than Mei?`, ex: `${pk} × ${per} − ${ken}` };
      },
      () => {
        const total = r.int(2, 9) * 4 * (big ? 100 : 50), c = 4;
        return { ans: total / c + r.int(0, 0), zh: `${c} 張戲票共 ${total} 元，平均每張多少元？`, en: `${c} tickets cost ${total} dollars altogether. On average, how much is one ticket?`, ex: `${total} ÷ ${c}` };
      },
    ];
    const k = r.pick(level === 1 ? kinds.slice(0, 3) : kinds)();
    return {
      kind: 'number', answer: k.ans,
      text: bi(k.zh, k.en), tags: {},
      hint: bi('先想清楚要先算哪一步，再算第二步。', 'Decide which step comes first, do it, then do the second step.'),
      explain: bi(`${k.ex} = ${k.ans}`, `${k.ex} = ${k.ans}`),
    };
  },
};

export const divWord = {
  id: 'p3-div-word', grade: 3, strand: 'number', name: bi('除法應用題與餘數', 'Division problems with remainders'),
  gen(r, level) {
    const per = r.int(5, 9), q = r.int(8, 15), rem = r.int(1, per - 1), total = per * q + rem;
    const item = r.pick(['月餅', '雞蛋', '糖果', '書本']);
    const en = { 月餅: 'mooncakes', 雞蛋: 'eggs', 糖果: 'sweets', 書本: 'books' }[item];
    const mode = level === 1 ? 'left' : level === 2 ? 'boxes' : r.pick(['boxes', 'need']);
    if (mode === 'left') {
      return { kind: 'number', answer: rem, text: bi(`${total} 個${item}，每盒裝 ${per} 個，裝滿 ${q} 盒後剩下多少個？`, `There are ${total} ${en}. Each box takes ${per}. After filling ${q} boxes, how many are left?`),
        hint: bi('用除法，餘數就是剩下的數量。', 'Divide. The remainder is what is left.'), explain: bi(`${total} ÷ ${per} = ${q} … ${rem}`, `${total} ÷ ${per} = ${q} remainder ${rem}`) };
    }
    if (mode === 'boxes') {
      return { kind: 'number', answer: q, tags: { [String(q + 1)]: 'quotient-as-remainder' },
        text: bi(`${total} 個${item}，每盒要裝 ${per} 個才算裝滿。最多可以裝滿多少盒？`, `A box needs ${per} ${en} to be full. There are ${total} ${en}. At most how many boxes can be filled?`),
        hint: bi('只計算裝滿的盒數，餘下的不夠一盒。', 'Count full boxes only. The rest are not enough for another box.'), explain: bi(`${total} ÷ ${per} = ${q} … ${rem}，最多 ${q} 盒。`, `${total} ÷ ${per} = ${q} remainder ${rem}, so ${q} full boxes.`) };
    }
    return { kind: 'number', answer: q + 1, tags: { [String(q)]: 'quotient-as-remainder' },
      text: bi(`${total} 個${item}，每盒最多裝 ${per} 個。最少需要多少個盒子才能全部裝好？`, `There are ${total} ${en}. A box holds at most ${per}. What is the fewest number of boxes needed to hold all of them?`),
      hint: bi('有餘數時，還要多一個盒子。', 'When there is a remainder you need one more box.'), explain: bi(`${total} ÷ ${per} = ${q} … ${rem}，所以要 ${q + 1} 個盒子。`, `${total} ÷ ${per} = ${q} remainder ${rem}, so ${q + 1} boxes.`) };
  },
};

export const moneyCents = {
  id: 'p3-money-cents', grade: 3, strand: 'measures', name: bi('元與角、分（小數的錢）', 'Dollars and cents'),
  gen(r, level) {
    const d1 = r.int(2, 60), c1 = r.pick([10, 20, 30, 40, 50, 60, 70, 80, 90, 5, 25, 75]);
    const a = d1 + c1 / 100;
    if (level === 1) {
      return { kind: 'number', answer: c1, text: bi(`$${a.toFixed(2)} 是 ${d1} 元和多少分？`, `$${a.toFixed(2)} is ${d1} dollars and how many cents?`),
        hint: bi('小數點後面的是分。', 'The digits after the point are the cents.'), explain: bi(`$${a.toFixed(2)} = ${d1} 元 ${c1} 分`, `$${a.toFixed(2)} = ${d1} dollars ${c1} cents`) };
    }
    const d2 = d1 + r.int(5, 40), c2 = r.pick([10, 20, 30, 40, 50, 60, 70, 80, 90]);
    const b = d2 + c2 / 100;
        if (level === 2) {
      const diff = Math.round((b - a) * 100) / 100;
      return { kind: 'number', answer: diff, unit: bi('元', 'dollars'), text: bi(`雨衣 $${a.toFixed(2)}，雨傘 $${b.toFixed(2)}。雨衣比雨傘便宜多少元？`, `A raincoat costs $${a.toFixed(2)} and an umbrella $${b.toFixed(2)}. How many dollars cheaper is the raincoat?`),
        hint: bi('把元和分對齊後相減。', 'Line up the dollars and cents, then subtract.'), explain: bi(`${b.toFixed(2)} − ${a.toFixed(2)} = ${diff}`, `${b.toFixed(2)} − ${a.toFixed(2)} = ${diff}`) };
    }
    const pay = Math.ceil(a + 1);
    const ch = Math.round((pay - a) * 100) / 100;
    return { kind: 'number', answer: ch, unit: bi('元', 'dollars'), text: bi(`一個紙杯蛋糕 $${a.toFixed(2)}。小文付 $${pay}，應找回多少元？`, `A cupcake costs $${a.toFixed(2)}. Carl pays $${pay}. How many dollars change should he get?`),
      hint: bi('用付的錢減去價錢。', 'Take the price away from what he pays.'), explain: bi(`${pay} − ${a.toFixed(2)} = ${ch}`, `${pay} − ${a.toFixed(2)} = ${ch}`) };
  },
};

// ---------------------------------------------------------------- fractions

export const sameDenominator = {
  id: 'p3-fraction-same', grade: 3, strand: 'number', name: bi('同分母分數與等值分數', 'Same-denominator and equal fractions'),
  gen(r, level) {
    if (level === 1) {
      const base = r.pick([2, 3, 4, 5]), m = r.int(2, 5);
      const right = frac(m, base * m);
      const wrongs = [frac(m, base * m + 1), frac(m + 1, base * m), frac(m + 1, base * m + base + 1), frac(m, base * m + 2)].map((label) => ({ label, tag: 'add-denominators' }));
      return { kind: 'choice', text: bi(`哪一個分數等於 ${frac(1, base)}？`, `Which fraction is equal to ${frac(1, base)}?`),
        choices: makeChoices(r, { label: right }, wrongs),
        hint: bi('分子和分母同時乘以相同的數，分數的大小不變。', 'Multiply the top and bottom by the same number. The size stays the same.'),
        explain: bi(`${frac(1, base)} = ${right}`, `${frac(1, base)} = ${right}`) };
    }
    const d = r.pick([9, 10, 11, 12]);
    if (level === 2) {
      const a = r.int(1, 3), b = r.int(1, 3), c = r.int(1, 3);
      const s = a + b + c;
      return { kind: 'choice', text: bi(`${frac(a, d)} + ${frac(b, d)} + ${frac(c, d)} = ?`, `${frac(a, d)} + ${frac(b, d)} + ${frac(c, d)} = ?`),
        choices: makeChoices(r, { label: frac(s, d) }, [{ label: frac(s, 3 * d), tag: 'add-denominators' }, { label: frac(s + 1, d) }, { label: frac(s - 1, d) }, { label: frac(s, d + 1) }]),
        hint: bi('分母相同時，只把分子相加，分母不變。', 'With the same denominator, add the tops and keep the bottom.'), explain: bi(`${a} + ${b} + ${c} = ${s}，所以是 ${frac(s, d)}。`, `${a} + ${b} + ${c} = ${s}, so ${frac(s, d)}.`) };
    }
    const n = nm(r); let m = nm(r);
    while (m.zh === n.zh) m = nm(r);
    const lil = r.int(5, 8), nick = r.int(1, lil - 2);
    return { kind: 'choice', text: bi(`${n.zh}喝了一盒果汁的 ${frac(lil, 10)}，${m.zh}喝了 ${frac(nick, 10)}。${n.zh}比${m.zh}多喝了這盒果汁的幾分之幾？`, `${n.en} drinks ${frac(lil, 10)} of a carton of juice and ${m.en} drinks ${frac(nick, 10)}. How much more of the carton does ${n.en} drink?`),
      choices: makeChoices(r, { label: frac(lil - nick, 10) }, [{ label: frac(lil + nick, 10), tag: 'plus-minus-mixup' }, { label: frac(lil - nick, 0 + 20), tag: 'add-denominators' }, { label: frac(lil - nick + 1, 10) }, { label: frac(lil - nick - 1 || 1, 10) }]),
      hint: bi('分母相同，分子相減。', 'Same denominator, so subtract the tops.'), explain: bi(`${lil} − ${nick} = ${lil - nick}，答案是 ${frac(lil - nick, 10)}。`, `${lil} − ${nick} = ${lil - nick}, so ${frac(lil - nick, 10)}.`) };
  },
};

// ---------------------------------------------------------------- measures

export const capacityMl = {
  id: 'p3-capacity-ml', grade: 3, strand: 'measures', name: bi('容量（毫升與公升）', 'Capacity in millilitres and litres'),
  gen(r, level) {
    if (level === 1) {
      const n = r.pick([2, 4, 5, 8, 10]), L = r.int(1, 3);
      return { kind: 'number', answer: (L * 1000) / n, unit: bi('毫升', 'mL'),
        text: bi(`${L} 公升的水剛好可以倒滿 ${n} 個一樣的杯子。每個杯子的容量是多少毫升？`, `${L} L of water exactly fills ${n} identical cups. What is the capacity of one cup in mL?`),
        tags: { [String(n)]: 'l-ml-mixup' }, hint: bi('1 公升 = 1 000 毫升，再平均分。', '1 L = 1 000 mL. Then share it equally.'), explain: bi(`${L * 1000} ÷ ${n} = ${(L * 1000) / n}`, `${L * 1000} ÷ ${n} = ${(L * 1000) / n}`) };
    }
    if (level === 2) {
      const l = r.int(1, 4), ml = r.pick([100, 200, 250, 300, 500, 750]);
      return { kind: 'number', answer: l * 1000 + ml, unit: bi('毫升', 'mL'), text: bi(`${l} 公升 ${ml} 毫升 = 多少毫升？`, `${l} L ${ml} mL = how many mL?`),
        tags: { [String(l * 100 + ml)]: 'l-ml-mixup' }, hint: bi('先把公升化成毫升再相加。', 'Change the litres to mL, then add.'), explain: bi(`${l} × 1 000 + ${ml} = ${l * 1000 + ml}`, `${l} × 1 000 + ${ml} = ${l * 1000 + ml}`) };
    }
    const cap = r.pick([250, 400, 500, 750]), cups = r.pick([2, 3, 4]);
    return { kind: 'number', answer: cap * cups, unit: bi('毫升', 'mL'),
      text: bi(`把容器 P 裝滿水，再全部倒進空量杯，剛好是 ${cups} 次的 ${cap} 毫升。容器 P 的容量是多少毫升？`, `Container P is filled with water and poured into an empty measuring cup. It takes ${cups} full cups of ${cap} mL. What is the capacity of P in mL?`),
      hint: bi('每杯的毫升數乘以杯數。', 'Multiply the amount in each cup by the number of cups.'), explain: bi(`${cap} × ${cups} = ${cap * cups}`, `${cap} × ${cups} = ${cap * cups}`) };
  },
};

const unitItem = (zh, en, answer, wrongs, d = 2) => Q(bi(zh, en), answer, wrongs, d, { e: bi(`合適的單位是「${answer}」。`, `The best unit is ${answer}.`) });
export const unitsSkill = itemSkill({
  id: 'p3-units', grade: 3, strand: 'measures', tag: 'metre-cm-mixup', secs: 30,
  name: bi('選擇合適的單位', 'Choose a suitable unit'),
  hint: bi('想一想這件東西有多長、多重或多大，再選單位。', 'Picture how long, heavy or big it is, then pick the unit.'),
  items: [
    unitItem('一本練習簿的厚度約是 4 ____。', 'An exercise book is about 4 ____ thick.', 'mm', ['cm', 'm', 'km'], 2),
    unitItem('一張學生椅的重量約是 3 ____。', 'A student chair weighs about 3 ____.', 'kg', ['g', 'mL', 'cm']),
    unitItem('籃球架的高度約是 3 ____。', 'A basketball stand is about 3 ____ tall.', 'm', ['cm', 'km', 'kg']),
    unitItem('一湯匙的容量約是 15 ____。', 'A tablespoon holds about 15 ____.', 'mL', ['L', 'g', 'cm']),
    unitItem('平板電腦的長度約是 24 ____。', 'A tablet computer is about 24 ____ long.', 'cm', ['m', 'mm', 'km']),
    unitItem('一枚硬幣的重量約是 5 ____。', 'A coin weighs about 5 ____.', 'g', ['kg', 'mL', 'm']),
    unitItem('一桶礦泉水的容量約是 5 ____。', 'A big bottle of water holds about 5 ____.', 'L', ['mL', 'kg', 'cm']),
    unitItem('由學校步行到車站約是 800 ____。', 'The walk from school to the station is about 800 ____.', 'm', ['cm', 'mm', 'kg']),
    unitItem('一枝鉛筆的長度約是 18 ____。', 'A pencil is about 18 ____ long.', 'cm', ['m', 'mm', 'g']),
    unitItem('一個蘋果的重量約是 150 ____。', 'An apple weighs about 150 ____.', 'g', ['kg', 'mL', 'cm']),
    unitItem('一個魚缸可以裝約 30 ____ 的水。', 'A fish tank holds about 30 ____ of water.', 'L', ['mL', 'g', 'm']),
    unitItem('香港島到九龍的海底隧道長約 2 ____。', 'The cross-harbour tunnel is about 2 ____ long.', 'km', ['m', 'cm', 'kg']),
    unitItem('一粒米的長度約是 6 ____。', 'A grain of rice is about 6 ____ long.', 'mm', ['cm', 'm', 'g']),
    unitItem('一個小學生的體重約是 28 ____。', 'A Primary 3 child weighs about 28 ____.', 'kg', ['g', 'L', 'm']),
  ],
});

// ---------------------------------------------------------------- shapes

const T = {
  sphere: bi('球體', 'sphere'), cone: bi('圓錐', 'cone'), cube: bi('立方體', 'cube'), cylinder: bi('圓柱體', 'cylinder'), pyramid: bi('角錐', 'pyramid'),
  parallelogram: bi('平行四邊形', 'parallelogram'), rectangle: bi('長方形', 'rectangle'), triangle: bi('三角形', 'triangle'), circle: bi('圓形', 'circle'),
  trapezium: bi('梯形', 'trapezium'), square: bi('正方形', 'square'), acute: bi('銳角', 'acute'), obtuse: bi('鈍角', 'obtuse'), right: bi('直角', 'right'),
  straight: bi('平角', 'straight'), full: bi('周角', 'full turn'), perpendicular: bi('垂直', 'perpendicular'), parallel: bi('平行', 'parallel'),
  same: bi('相同', 'equal'), slanting: bi('斜行', 'slanting'), isosceles: bi('等腰三角形', 'isosceles'), equilateral: bi('等邊三角形', 'equilateral'),
  rightTri: bi('直角三角形', 'right-angled'), quad: bi('四邊形', 'quadrilateral'),
};
const N = (x) => bi(String(x), String(x));
const lab = (k) => (typeof k === 'string' && T[k] ? T[k] : N(k));
const shapeItem = (zh, en, answer, wrongs, d = 2) => Q(bi(zh, en), lab(answer), wrongs.map((w) => [lab(w)]), d, { e: bi(`答案是「${lab(answer).zh}」。`, `The answer is ${lab(answer).en}.`) });
export const shapeFacts = itemSkill({
  id: 'p3-shape-facts', grade: 3, strand: 'shape', tag: 'shape-names', secs: 40,
  name: bi('認識平面圖形、立體圖形和角', '2-D shapes, 3-D shapes and angles'),
  hint: bi('想一想它有幾個面、幾條邊或角的大小。', 'Think about its faces, sides or the size of the angle.'),
  items: [
    shapeItem('哪一個立體圖形沒有平的面，只有一個彎曲的面？', 'Which 3-D shape has no flat face?', 'sphere', ['cone', 'cube', 'pyramid'], 1),
    shapeItem('哪一個立體圖形有六個正方形的面？', 'Which 3-D shape has six square faces?', 'cube', ['sphere', 'cone', 'cylinder'], 1),
    shapeItem('哪一個立體圖形有一個圓形的底和一個尖尖的頂點？', 'Which 3-D shape has a circular base and one pointed top?', 'cone', ['cylinder', 'sphere', 'cube'], 2),
    shapeItem('哪一個立體圖形有兩個圓形的面和一個彎曲的面？', 'Which 3-D shape has two circular faces and one curved face?', 'cylinder', ['cone', 'sphere', 'pyramid'], 2),
    shapeItem('哪一個立體圖形的側面都是三角形，並且在頂部相遇？', 'Which 3-D shape has triangular sides that meet at the top?', 'pyramid', ['cylinder', 'sphere', 'cube'], 2),
    shapeItem('哪一個平面圖形有四條邊，對邊平行，但四個角不一定是直角？', 'Which 2-D shape has four sides, opposite sides parallel, and angles that need not be right angles?', 'parallelogram', ['rectangle', 'triangle', 'circle'], 3),
    shapeItem('哪一個四邊形只有一對平行的邊？', 'Which four-sided shape has exactly one pair of parallel sides?', 'trapezium', ['rectangle', 'square', 'parallelogram'], 3),
    shapeItem('哪一個平面圖形的四條邊都一樣長，四個角都是直角？', 'Which 2-D shape has four equal sides and four right angles?', 'square', ['trapezium', 'triangle', 'parallelogram'], 1),
    shapeItem('比直角小的角，叫做甚麼角？', 'An angle smaller than a right angle is called an ____ angle.', 'acute', ['obtuse', 'right', 'straight'], 2),
    shapeItem('比直角大，但比平角小的角，叫做甚麼角？', 'An angle bigger than a right angle but smaller than a straight line is called an ____ angle.', 'obtuse', ['acute', 'right', 'full'], 2),
    shapeItem('一個長方形有多少個直角？', 'How many right angles does a rectangle have?', 4, [2, 3, 1], 1),
    shapeItem('時鐘在 3 時正，時針和分針之間的角是甚麼角？', 'At 3 o’clock the hands of a clock form what kind of angle?', 'right', ['acute', 'obtuse', 'straight'], 2),
    shapeItem('兩條直線相交成直角，這兩條直線互相怎樣？', 'Two lines that meet at a right angle are ____ to each other.', 'perpendicular', ['parallel', 'same', 'slanting'], 2),
    shapeItem('一個三角形恰有兩條邊一樣長，它是甚麼三角形？', 'A triangle with exactly two equal sides is called a(n) ____ triangle.', 'isosceles', ['equilateral', 'rightTri', 'quad'], 2),
    shapeItem('一個三角形三條邊都一樣長，它是甚麼三角形？', 'A triangle with three equal sides is called a(n) ____ triangle.', 'equilateral', ['isosceles', 'rightTri', 'trapezium'], 2),
    shapeItem('立方體有多少個頂點？', 'How many vertices (corners) does a cube have?', 8, [6, 12, 4], 3),
  ],
});

export const P3_MATHS_TSA = [digitClues, wordsToNumber, betweenEven, twoStep, divWord, moneyCents, sameDenominator, capacityMl, unitsSkill, shapeFacts];
