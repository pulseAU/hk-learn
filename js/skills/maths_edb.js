// Primary 1 to 3 learning units in the EDB Learning Content of Primary Mathematics (2017) that the
// site did not yet cover. Every question is written for this site.
import { bi, makeChoices } from '../util.js';
import { compass } from './maths_curriculum.js';

const list = (xs) => bi(xs.map((x) => x.zh).join('、'), xs.map((x) => x.en).join(', '));
const pick4 = (r, right, others) => makeChoices(r, { label: right }, r.shuffle(others.filter((o) => o !== right)).map((label) => ({ label })));

// ---- 1N1 odd and even -----------------------------------------------------
const oddEven = {
  id: 'p1-odd-even', grade: 1, strand: 'number', name: bi('單數和雙數', 'Odd and even numbers'),
  gen(r, level) {
    const max = level === 1 ? 10 : 20;
    if (level < 3) {
      const odd = r.int(0, 1) === 1;
      const nums = Array.from({ length: max }, (_, i) => i + 1);
      const right = r.pick(nums.filter((n) => n % 2 === (odd ? 1 : 0)));
      const wrongs = r.shuffle(nums.filter((n) => n % 2 === (odd ? 0 : 1))).slice(0, 3);
      return { kind: 'choice', text: odd ? bi('哪一個是單數？', 'Which number is odd?') : bi('哪一個是雙數？', 'Which number is even?'),
        choices: makeChoices(r, { label: String(right) }, wrongs.map((n) => ({ label: String(n) }))),
        hint: bi('兩個兩個地分，剩下一個就是單數。', 'Share into pairs. If one is left over, the number is odd.'),
        explain: odd ? bi(`${right} 兩個兩個地分，會剩下 1 個，所以是單數。`, `${right} leaves 1 over when paired, so it is odd.`) : bi(`${right} 剛好可以兩個兩個地分，所以是雙數。`, `${right} splits into pairs with none left, so it is even.`) };
    }
    const n = r.int(1, 17), odd = r.int(0, 1) === 1;
    const answer = n % 2 === (odd ? 1 : 0) ? n + 2 : n + 1;
    return { kind: 'number', text: odd ? bi(`${n} 之後的下一個單數是多少？`, `What is the next odd number after ${n}?`) : bi(`${n} 之後的下一個雙數是多少？`, `What is the next even number after ${n}?`),
      answer, hint: bi('單數和雙數是梅花間竹排列的。', 'Odd and even numbers take turns.'), explain: bi(`${n} 之後是 ${answer}。`, `The answer is ${answer}.`) };
  },
};

// ---- 1S3 directions and positions ----------------------------------------
const ANIMALS = [['🐶', '小狗', 'the dog'], ['🐱', '小貓', 'the cat'], ['🐰', '小兔', 'the rabbit'], ['🐸', '青蛙', 'the frog'], ['🐵', '猴子', 'the monkey'], ['🐼', '熊貓', 'the panda']]
  .map(([e, zh, en]) => ({ e, zh: `${e}${zh}`, en: `${e} ${en}` }));
const position = {
  id: 'p1-position', grade: 1, strand: 'shape', name: bi('方向和位置', 'Positions: left, right, above, below'),
  gen(r, level) {
    const five = r.shuffle(ANIMALS).slice(0, 5);
    const choose = (right) => makeChoices(r, { label: right }, r.shuffle(five.filter((a) => a.e !== right.e)).map((a) => ({ label: a })));
    if (level === 3) {
      const g = r.shuffle(ANIMALS).slice(0, 4); // two rows of two
      const at = r.int(0, 1), up = r.int(0, 1) === 1;
      const ref = up ? g[2 + at] : g[at], right = up ? g[at] : g[2 + at];
      return { kind: 'choice', text: up ? bi(`誰在${ref.zh}的上面？`, `Who is above ${ref.en}?`) : bi(`誰在${ref.zh}的下面？`, `Who is below ${ref.en}?`),
        visual: { type: 'table', head: [g[0].e, g[1].e], rows: [[g[2].e, g[3].e]] },
        choices: makeChoices(r, { label: right }, g.filter((a) => a !== right).map((a) => ({ label: a }))),
        hint: bi('上面是高一行，下面是低一行。', 'Above is the row higher up. Below is the row lower down.'),
        explain: bi(`答案是${right.zh}。`, `The answer is ${right.en}.`) };
    }
    const row = five.map((a) => a.e).join('  ');
    if (level === 2) {
      const i = r.int(1, 3), right = five[i];
      return { kind: 'choice', text: bi(`${row}　誰在${five[i - 1].zh}和${five[i + 1].zh}中間？`, `${row}  Who is between ${five[i - 1].en} and ${five[i + 1].en}?`),
        choices: choose(right), hint: bi('先找出那兩隻動物，再看它們中間。', 'Find the two animals, then look between them.'), explain: bi(`中間的是${right.zh}。`, `${right.en} is between them.`) };
    }
    const i = r.int(1, 3), left = r.int(0, 1) === 1, right = five[left ? i - 1 : i + 1];
    return { kind: 'choice', text: left ? bi(`${row}　誰在${five[i].zh}的左邊旁邊？`, `${row}  Who is just to the left of ${five[i].en}?`) : bi(`${row}　誰在${five[i].zh}的右邊旁邊？`, `${row}  Who is just to the right of ${five[i].en}?`),
      choices: choose(right), hint: bi('左手那邊是左，右手那邊是右。', 'Left is the side of your left hand.'), explain: bi(`答案是${right.zh}。`, `The answer is ${right.en}.`) };
  },
};

// ---- 2S1 faces of solids --------------------------------------------------
const SH = { tri: bi('三角形', 'triangle'), sq: bi('正方形', 'square'), rect: bi('長方形', 'rectangle'), pent: bi('五邊形', 'pentagon'), hex: bi('六邊形', 'hexagon'), circ: bi('圓形', 'circle') };
const SOLIDS = [
  // name, faces, base shape, side shape, description
  [bi('正方體', 'cube'), 6, 'sq', 'sq', bi('6 個正方形', '6 squares')],
  [bi('三角柱', 'triangular prism'), 5, 'tri', 'rect', bi('2 個三角形和 3 個長方形', '2 triangles and 3 rectangles')],
  [bi('五角柱', 'pentagonal prism'), 7, 'pent', 'rect', bi('2 個五邊形和 5 個長方形', '2 pentagons and 5 rectangles')],
  [bi('六角柱', 'hexagonal prism'), 8, 'hex', 'rect', bi('2 個六邊形和 6 個長方形', '2 hexagons and 6 rectangles')],
  [bi('三角錐', 'triangular pyramid'), 4, 'tri', 'tri', bi('4 個三角形', '4 triangles')],
  [bi('四角錐（底是正方形）', 'square pyramid'), 5, 'sq', 'tri', bi('1 個正方形和 4 個三角形', '1 square and 4 triangles')],
  [bi('五角錐', 'pentagonal pyramid'), 6, 'pent', 'tri', bi('1 個五邊形和 5 個三角形', '1 pentagon and 5 triangles')],
  [bi('六角錐', 'hexagonal pyramid'), 7, 'hex', 'tri', bi('1 個六邊形和 6 個三角形', '1 hexagon and 6 triangles')],
];
const faces = {
  id: 'p2-faces', grade: 2, strand: 'shape', name: bi('立體圖形的面', 'Faces of 3-D shapes'),
  gen(r, level) {
    const [name, n, base, side, what] = r.pick(SOLIDS);
    if (level === 1) {
      const askBase = r.int(0, 1) === 1 || base === side, right = SH[askBase ? base : side];
      return { kind: 'choice', text: askBase ? bi(`${name.zh}的底面是甚麼形狀？`, `What shape is the base of a ${name.en}?`) : bi(`${name.zh}的側面是甚麼形狀？`, `What shape are the side faces of a ${name.en}?`),
        choices: pick4(r, right, Object.values(SH)), hint: bi('柱的側面是長方形，錐的側面是三角形。', 'A prism has rectangles on the sides. A pyramid has triangles.'),
        explain: bi(`${name.zh}的面是${what.zh}。`, `A ${name.en} has ${what.en}.`) };
    }
    if (level === 2) return { kind: 'number', text: bi(`${name.zh}有多少個面？`, `How many faces does a ${name.en} have?`), answer: n,
      hint: bi('底面和側面都要數。', 'Count the bases and the sides.'), explain: bi(`${what.zh}，共 ${n} 個面。`, `${what.en}, so ${n} faces.`) };
    return { kind: 'choice', text: bi(`哪一個立體圖形有${what.zh}？`, `Which solid has ${what.en}?`), choices: pick4(r, name, SOLIDS.map((s) => s[0])),
      hint: bi('兩個相同的底面是柱，一個底面是錐。', 'Two matching ends make a prism. One base makes a pyramid.'), explain: bi(`是${name.zh}。`, `It is a ${name.en}.`) };
  },
};

// ---- 2S2 and 3S1: perpendicular and parallel lines -------------------------
const LETTERS = ['A', 'B', 'C', 'D'];
function lineQuestion(r, want) {
  const others = r.shuffle(['parallel', 'perpendicular', 'slant', 'converge'].filter((k) => k !== want));
  const kinds = r.shuffle([want, ...others]);
  const right = LETTERS[kinds.indexOf(want)];
  return { visual: { type: 'linepairs', pairs: kinds.map((k) => ({ k, turn: r.int(0, 11) * 15 })) },
    choices: makeChoices(r, { label: right }, LETTERS.filter((x) => x !== right).map((label) => ({ label }))), right };
}
const perpendicular = {
  id: 'p2-perpendicular', grade: 2, strand: 'shape', name: bi('互相垂直的線', 'Perpendicular lines'),
  gen(r) {
    const q = lineQuestion(r, 'perpendicular');
    return { kind: 'choice', text: bi('哪一組直線互相垂直？', 'Which pair of lines is perpendicular?'), visual: q.visual, choices: q.choices,
      hint: bi('互相垂直的線相交成直角。', 'Perpendicular lines meet at a right angle.'), explain: bi(`${q.right} 組的兩條線相交成直角。`, `The lines in ${q.right} meet at a right angle.`) };
  },
};

const QUAD = { sq: bi('正方形', 'Square'), rect: bi('長方形', 'Rectangle'), para: bi('平行四邊形（不是長方形）', 'Parallelogram that is not a rectangle'), trap: bi('梯形', 'Trapezium'), kite: bi('沒有平行邊的四邊形', 'Quadrilateral with no parallel sides') };
const QUAD_FACTS = [
  ['有四條相等的邊和四個直角的是哪一個？', 'Which has four equal sides and four right angles?', 'sq'],
  ['只有一組對邊平行的是哪一個？', 'Which has only one pair of parallel sides?', 'trap'],
  ['有兩組對邊平行，但沒有直角的是哪一個？', 'Which has two pairs of parallel sides and no right angle?', 'para'],
  ['有四個直角，但四邊不全相等的是哪一個？', 'Which has four right angles but not four equal sides?', 'rect'],
  ['沒有任何一組對邊平行的是哪一個？', 'Which has no parallel sides at all?', 'kite'],
  ['對邊相等、有四個直角，長和闊不同的是哪一個？', 'Which has a length and a width that differ, and four right angles?', 'rect'],
  ['哪一個是四邊相等的長方形？', 'Which is a rectangle with all sides equal?', 'sq'],
  ['哪一個有上底和下底互相平行，兩腰卻不平行？', 'Which has a parallel top and bottom but sides that are not parallel?', 'trap'],
];
const COUNT_PARALLEL = [['sq', 2], ['rect', 2], ['para', 2], ['trap', 1], ['kite', 0]];
const parallel = {
  id: 'p3-parallel', grade: 3, strand: 'shape', name: bi('平行線和四邊形', 'Parallel lines and quadrilaterals'),
  gen(r, level) {
    if (level === 1 || (level === 2 && r.int(0, 1) === 1)) {
      const q = lineQuestion(r, 'parallel');
      return { kind: 'choice', text: bi('哪一組直線互相平行？', 'Which pair of lines is parallel?'), visual: q.visual, choices: q.choices,
        hint: bi('平行線之間的距離處處相等，永不相交。', 'Parallel lines stay the same distance apart and never meet.'), explain: bi(`${q.right} 組的兩條線永不相交。`, `The lines in ${q.right} never meet.`) };
    }
    if (level === 3 && r.int(0, 2) === 0) {
      const [k, n] = r.pick(COUNT_PARALLEL);
      return { kind: 'number', text: bi(`${QUAD[k].zh}有多少組互相平行的對邊？`, `How many pairs of parallel sides are there in this shape: ${QUAD[k].en.toLowerCase()}?`), answer: n,
        hint: bi('上下一組，左右一組，逐組檢查。', 'Check top and bottom, then left and right.'), explain: bi(`有 ${n} 組。`, `There are ${n}.`) };
    }
    const [zh, en, k] = r.pick(QUAD_FACTS);
    return { kind: 'choice', text: bi(zh, en), choices: pick4(r, QUAD[k], Object.values(QUAD)),
      hint: bi('先看有沒有直角，再看有多少組平行邊。', 'Look for right angles, then count pairs of parallel sides.'), explain: bi(`答案是${QUAD[k].zh}。`, `The answer is ${QUAD[k].en.toLowerCase()}.`) };
  },
};

// ---- 3S2 types of triangle -------------------------------------------------
const TRI = { eq: bi('等邊三角形', 'Equilateral triangle'), iso: bi('等腰三角形', 'Isosceles triangle'), sca: bi('不等邊三角形', 'Scalene triangle'), ra: bi('直角三角形', 'Right-angled triangle'), ri: bi('等腰直角三角形', 'Isosceles right-angled triangle') };
const TRI_FACTS = [
  ['所有等邊三角形都是等腰三角形。', 'Every equilateral triangle is also isosceles.'],
  ['所有等腰直角三角形都是直角三角形。', 'Every isosceles right-angled triangle is right-angled.'],
  ['所有等腰直角三角形都是等腰三角形。', 'Every isosceles right-angled triangle is isosceles.'],
  ['三角形任意兩邊的長度相加，必定大於第三邊。', 'Any two sides of a triangle add to more than the third.'],
];
const TRI_FALSE = [
  ['所有等腰三角形都是等邊三角形。', 'Every isosceles triangle is equilateral.'],
  ['所有直角三角形都是等腰三角形。', 'Every right-angled triangle is isosceles.'],
  ['一個三角形可以有兩個直角。', 'A triangle can have two right angles.'],
  ['等邊三角形可以有一個直角。', 'An equilateral triangle can have a right angle.'],
  ['不等邊三角形有兩條邊相等。', 'A scalene triangle has two equal sides.'],
  ['任何三條線段都可以圍成三角形。', 'Any three lengths can make a triangle.'],
  ['所有等腰三角形都有直角。', 'Every isosceles triangle has a right angle.'],
];
const triangleTypes = {
  id: 'p3-triangle-types', grade: 3, strand: 'shape', name: bi('三角形的分類', 'Types of triangle'),
  gen(r, level) {
    if (level === 1) {
      const a = r.int(4, 9), kind = r.pick(['eq', 'iso', 'sca']);
      const sides = r.shuffle(kind === 'eq' ? [a, a, a] : kind === 'iso' ? [a, a, a - 2] : [a, a + 1, a + 2]);
      return { kind: 'choice', text: bi(`一個三角形三邊長 ${sides.join('、')} 厘米。它是哪一種三角形？`, `A triangle has sides ${sides.join(', ')} cm. What kind is it?`),
        choices: makeChoices(r, { label: TRI[kind] }, ['eq', 'iso', 'sca'].filter((k) => k !== kind).map((k) => ({ label: TRI[k] }))),
        hint: bi('數一數有多少條邊相等。', 'Count how many sides are equal.'), explain: bi(`是${TRI[kind].zh}。`, `It is ${TRI[kind].en.toLowerCase()}.`) };
    }
    if (level === 2) {
      const a = r.int(3, 12), kind = r.pick(['ri', 'ra', 'eq']);
      const text = kind === 'ri' ? bi(`一個三角形有一個直角，而且有兩條邊都是 ${a} 厘米。它最準確的名稱是甚麼？`, `A triangle has a right angle and two sides of ${a} cm. What is its most exact name?`)
        : kind === 'ra' ? bi(`一個三角形有一個直角，三邊長 ${3 * a}、${4 * a}、${5 * a} 毫米。它是哪一種三角形？`, `A triangle has a right angle and sides ${3 * a}, ${4 * a} and ${5 * a} mm. What kind is it?`)
          : bi(`一個三角形的周界是 ${3 * a} 厘米，每邊都是 ${a} 厘米。它是哪一種三角形？`, `A triangle has a perimeter of ${3 * a} cm and every side is ${a} cm. What kind is it?`);
      return { kind: 'choice', text, choices: pick4(r, TRI[kind], [TRI.ri, TRI.ra, TRI.eq, TRI.sca]),
        hint: bi('看看有沒有直角，有多少條邊相等。', 'Check for a right angle and for equal sides.'), explain: bi(`是${TRI[kind].zh}。`, `It is ${TRI[kind].en.toLowerCase()}.`) };
    }
    const right = r.pick(TRI_FACTS);
    return { kind: 'choice', text: bi('哪一句一定正確？', 'Which statement is always true?'),
      choices: makeChoices(r, { label: bi(right[0], right[1]) }, r.shuffle(TRI_FALSE).map(([zh, en]) => ({ label: bi(zh, en) }))),
      hint: bi('試畫一個不符合那句話的三角形。', 'Try to draw a triangle that breaks the statement.'), explain: bi(right[0], right[1]) };
  },
};

// ---- 2M2 a.m. and p.m., months and leap years ------------------------------
const PARTS = [bi('上午', 'a.m.'), bi('下午', 'p.m.'), bi('正午', 'Noon'), bi('午夜', 'Midnight')];
const EVENTS = [['早上起牀', 'wake up in the morning', 0], ['吃早餐', 'eat breakfast', 0], ['早上回到學校', 'arrive at school in the morning', 0], ['太陽剛剛升起', 'watch the sun rise', 0],
  ['放學後做功課', 'do homework after school', 1], ['吃晚飯', 'eat dinner', 1], ['看日落', 'watch the sunset', 1], ['晚上睡覺前刷牙', 'brush your teeth before bed at night', 1],
  ['日間 12 時正', 'the 12 o\'clock in the middle of the day', 2], ['晚上 12 時正', 'the 12 o\'clock in the middle of the night', 3]];
const MONTHS = [['一', 'January', 31], ['二', 'February', 0], ['三', 'March', 31], ['四', 'April', 30], ['五', 'May', 31], ['六', 'June', 30], ['七', 'July', 31], ['八', 'August', 31], ['九', 'September', 30], ['十', 'October', 31], ['十一', 'November', 30], ['十二', 'December', 31]];
const isLeap = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
const dayTime = {
  id: 'p2-ampm-calendar', grade: 2, strand: 'measures', name: bi('上午下午、月份和閏年', 'a.m., p.m., months and leap years'),
  gen(r, level) {
    if (level === 1) {
      const [zh, en, k] = r.pick(EVENTS);
      return { kind: 'choice', text: bi(`「${zh}」的時間應該用哪一個詞？`, `Which word fits the time when you ${en.startsWith('the ') ? `see ${en}` : en}?`),
        choices: pick4(r, PARTS[k], PARTS), hint: bi('正午以前是上午，正午以後是下午。', 'Before noon is a.m. After noon is p.m.'), explain: bi(`應用「${PARTS[k].zh}」。`, `It is ${PARTS[k].en}.`) };
    }
    if (level === 2) {
      const [zh, en, d] = r.pick(MONTHS.filter((m) => m[2]));
      return { kind: 'number', text: bi(`${zh}月有多少天？`, `How many days are there in ${en}?`), answer: d,
        hint: bi('可以用拳頭記憶法：凸起的是 31 天。', 'Use your knuckles. A knuckle month has 31 days.'), explain: bi(`${zh}月有 ${d} 天。`, `${en} has ${d} days.`) };
    }
    const year = r.int(2024, 2060), days = isLeap(year) ? 29 : 28;
    return { kind: 'choice', text: bi(`${year} 年的二月有多少天？`, `How many days are there in February ${year}?`),
      choices: makeChoices(r, { label: String(days) }, ['28', '29', '30', '31'].filter((x) => x !== String(days)).map((label) => ({ label }))),
      hint: bi('閏年每 4 年一次，例如 2024 年。', 'Leap years come every 4 years, such as 2024.'), explain: bi(`${year} 年${isLeap(year) ? '是' : '不是'}閏年，二月有 ${days} 天。`, `${year} is ${isLeap(year) ? '' : 'not '}a leap year, so February has ${days} days.`) };
  },
};

// ---- 3M1 millimetres and kilometres ----------------------------------------
const kmmm = {
  id: 'p3-km-mm', grade: 3, strand: 'measures', name: bi('毫米和公里', 'Millimetres and kilometres'),
  gen(r, level) {
    if (level === 1) {
      const cm = r.int(2, 30), mm = r.int(1, 9);
      return { kind: 'number', text: bi(`${cm} 厘米 ${mm} 毫米 = 多少毫米？`, `${cm} cm ${mm} mm = how many mm?`), answer: cm * 10 + mm,
        hint: bi('1 厘米 = 10 毫米。', '1 cm = 10 mm.'), explain: bi(`${cm * 10} + ${mm} = ${cm * 10 + mm}`, `${cm * 10} + ${mm} = ${cm * 10 + mm}`) };
    }
    const km = r.int(1, 9), m = r.int(1, 19) * 50;
    if (level === 2) return { kind: 'number', text: bi(`${km} 公里 ${m} 米 = 多少米？`, `${km} km ${m} m = how many metres?`), answer: km * 1000 + m,
      hint: bi('1 公里 = 1000 米。', '1 km = 1000 m.'), explain: bi(`${km * 1000} + ${m} = ${km * 1000 + m}`, `${km * 1000} + ${m} = ${km * 1000 + m}`) };
    const total = km * 1000 + m, walked = r.int(1, km * 10) * 50;
    return { kind: 'number', text: bi(`路程全長 ${km} 公里 ${m} 米，已走了 ${walked} 米。還要走多少米？`, `A route is ${km} km ${m} m long. You have walked ${walked} m. How many metres are left?`), answer: total - walked,
      hint: bi('先把公里換成米。', 'Change kilometres to metres first.'), explain: bi(`${total} − ${walked} = ${total - walked}`, `${total} − ${walked} = ${total - walked}`) };
  },
};

// ---- 3M2 seconds ------------------------------------------------------------
const seconds = {
  id: 'p3-seconds', grade: 3, strand: 'measures', name: bi('分和秒', 'Minutes and seconds'),
  gen(r, level) {
    const m = r.int(1, level === 1 ? 9 : 5), s = r.int(1, 59);
    if (level === 1) return { kind: 'number', text: bi(`${m} 分 ${s} 秒 = 多少秒？`, `${m} min ${s} s = how many seconds?`), answer: m * 60 + s,
      hint: bi('1 分鐘 = 60 秒。', '1 minute = 60 seconds.'), explain: bi(`${m * 60} + ${s} = ${m * 60 + s}`, `${m * 60} + ${s} = ${m * 60 + s}`) };
    if (level === 2) {
      const total = m * 60 + s, label = bi(`${m} 分 ${s} 秒`, `${m} min ${s} s`);
      return { kind: 'choice', text: bi(`${total} 秒即是多久？`, `How long is ${total} seconds?`),
        choices: makeChoices(r, { label }, [bi(`${m + 1} 分 ${s} 秒`, `${m + 1} min ${s} s`), bi(`${m} 分 ${(s + 10) % 60} 秒`, `${m} min ${(s + 10) % 60} s`), bi(`${Math.floor(total / 100)} 分 ${total % 100} 秒`, `${Math.floor(total / 100)} min ${total % 100} s`), bi(`${m} 分 ${(s + 1) % 60} 秒`, `${m} min ${(s + 1) % 60} s`)].map((l) => ({ label: l }))),
        hint: bi('每 60 秒是 1 分鐘。', 'Every 60 seconds is 1 minute.'), explain: bi(`${total} = ${m} × 60 + ${s}`, `${total} = ${m} × 60 + ${s}`) };
    }
    const a = r.int(61, 150), gap = r.int(3, 40), b = a + gap;
    const show = (t) => bi(`${Math.floor(t / 60)} 分 ${t % 60} 秒`, `${Math.floor(t / 60)} min ${t % 60} s`);
    return { kind: 'number', text: bi(`甲跑完用了 ${show(a).zh}，乙用了 ${show(b).zh}。甲快了多少秒？`, `A takes ${show(a).en} to finish a race and B takes ${show(b).en}. By how many seconds is A faster?`), answer: gap,
      hint: bi('兩個時間都換成秒，再相減。', 'Change both to seconds, then subtract.'), explain: bi(`${b} − ${a} = ${gap}`, `${b} − ${a} = ${gap}`) };
  },
};

// ---- 3M4 24-hour clock ------------------------------------------------------
const hhmm = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
const twelve = (t) => { const pm = t >= 720; return bi(`${pm ? '下午' : '上午'} ${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, '0')}`, `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, '0')} ${pm ? 'p.m.' : 'a.m.'}`); };
const clock24 = {
  id: 'p3-24hour', grade: 3, strand: 'measures', name: bi('24 小時報時制', 'The 24-hour clock'),
  gen(r, level) {
    const t = r.int(1, 11) * 60 + r.int(0, 11) * 5 + (r.int(0, 2) ? 720 : 0);
    const flip = (t + 720) % 1440;
    if (level === 1) return { kind: 'choice', text: bi(`${hhmm(t)} 即是甚麼時間？`, `What time is ${hhmm(t)}?`),
      choices: makeChoices(r, { label: twelve(t) }, [twelve(flip), twelve((t + 120) % 1440), twelve((t + 60) % 1440)].map((label) => ({ label }))),
      hint: bi('大過 12 時，就減去 12，是下午。', 'If the hour is more than 12, take away 12. It is p.m.'), explain: bi(`${hhmm(t)} 是${twelve(t).zh}。`, `${hhmm(t)} is ${twelve(t).en}`) };
    if (level === 2) return { kind: 'choice', text: bi(`${twelve(t).zh}用 24 小時報時制怎樣寫？`, `Write ${twelve(t).en} in 24-hour time.`),
      choices: makeChoices(r, { label: hhmm(t) }, [hhmm(flip), hhmm((t + 120) % 1440), hhmm((t + 60) % 1440)].map((label) => ({ label }))),
      hint: bi('下午的時間加 12（下午 12 時除外）。', 'Add 12 to p.m. hours, except 12 p.m.'), explain: bi(`是 ${hhmm(t)}。`, `It is ${hhmm(t)}.`) };
    const d = r.int(3, 30) * 5;
    return { kind: 'number', text: bi(`列車 ${hhmm(t)} 開出，${hhmm(t + d)} 到達。車程多少分鐘？`, `A train leaves at ${hhmm(t)} and arrives at ${hhmm(t + d)}. How many minutes is the trip?`), answer: d,
      hint: bi('先數到下一個整點，再數餘下的分鐘。', 'Count to the next hour, then the rest.'), explain: bi(`車程是 ${d} 分鐘。`, `The trip takes ${d} minutes.`) };
  },
};

// 2S3 has the four compass points in Primary 2, so the map skill is offered there too.
const compass2 = { ...compass, id: 'p2-compass', grade: 2 };

export const EDB_MATHS = [oddEven, position, faces, perpendicular, compass2, dayTime, parallel, triangleTypes, kmmm, seconds, clock24];
