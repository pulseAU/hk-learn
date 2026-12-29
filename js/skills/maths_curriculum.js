import { bi, clockLabel, makeChoices } from '../util.js';

const weekdays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日']
  .map((zh, i) => bi(zh, ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i]));

const calendar = {
  id: 'p1-calendar', grade: 1, strand: 'measures', name: bi('看月曆', 'Reading a calendar'),
  gen(r, level) {
    const month = r.int(1, 12), year = r.int(2025, 2029);
    const start = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const date = r.int(2, days - 2), weekday = (start + date - 1) % 7;
    const rows = Array.from({ length: Math.ceil((start + days) / 7) }, (_, week) =>
      weekdays.map((_, col) => {
        const d = week * 7 + col - start + 1;
        return d > 0 && d <= days ? String(d) : '';
      }));
    const label = new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-HK', { month: 'long', timeZone: 'UTC' });
    const offset = level === 1 ? 0 : level === 2 ? 1 : -1;
    const answer = (weekday + offset + 7) % 7;
    const text = [
      bi(`這個月的 ${date} 日是星期幾？`, `What day of the week is ${label} ${date}?`),
      bi(`這個月的 ${date} 日之後一天是星期幾？`, `What day of the week is the day after ${label} ${date}?`),
      bi(`這個月的 ${date} 日之前一天是星期幾？`, `What day of the week is the day before ${label} ${date}?`),
    ][level - 1];
    return {
      kind: 'choice', text, visual: { type: 'table', head: weekdays.map((w) => bi(w.zh.at(-1), w.en.slice(0, 3))), rows },
      choices: makeChoices(r, { label: weekdays[answer] }, weekdays.filter((_, i) => i !== answer).map((label) => ({ label }))),
      hint: bi('找出日期，再看該列頂部的星期。', 'Find the date and look at the day at the top of its column.'),
      explain: bi(`${month} 月 ${date + offset} 日是${weekdays[answer].zh}。`, `${label} ${date + offset} falls on ${weekdays[answer].en}.`),
    };
  },
};

const minutes = {
  id: 'p2-clock-minutes', grade: 2, strand: 'measures', name: bi('讀出時和分', 'Telling the time to the minute'),
  gen(r, level) {
    const h = r.int(1, 12);
    const m = level === 1 ? 5 * r.int(1, 11) : (level === 2 ? r.int(1, 59) : r.int(45, 59));
    const label = clockLabel(h, m);
    return {
      kind: 'choice', text: bi('鐘面顯示甚麼時間？', 'What time does the clock show?'),
      visual: { type: 'clock', h, m },
      choices: makeChoices(r, { label }, [
        clockLabel(h, (m + 5) % 60), clockLabel(h, (m + 59) % 60), clockLabel(h % 12 + 1, m),
      ].map((label) => ({ label }))),
      hint: bi('由 12 開始數長針走過的小格，每小格是一分鐘。', 'Count the small marks from 12 to the minute hand. Each mark is one minute.'),
      explain: bi(`短針已過 ${h}，長針指出 ${m} 分，即 ${label}。`, `The hour hand has passed ${h}. The minute hand shows ${m} minutes, so it is ${label}.`),
    };
  },
};

const place = {
  id: 'p3-five-digit', grade: 3, strand: 'number', name: bi('五位數與位值', 'Five-digit numbers and place value'),
  gen(r, level) {
    const digits = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    const first = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !digits.includes(d)));
    digits.unshift(first);
    const number = Number(digits.join(''));
    const position = level === 1 ? 0 : r.int(0, 3);
    const value = digits[position] * 10 ** (4 - position);
    const expanded = digits.map((d, i) => d * 10 ** (4 - i)).filter(Boolean).join(' + ');
    return {
      kind: 'number', answer: level === 3 ? number : value,
      text: level === 3 ? bi(`${expanded} 等於哪一個五位數？`, `Which five-digit number equals ${expanded}?`)
        : bi(`在 ${number} 中，數字 ${digits[position]} 的位值是多少？`, `What is the value of the digit ${digits[position]} in ${number}?`),
      hint: bi('由右向左是個位、十位、百位、千位和萬位。', 'From right to left, the places are ones, tens, hundreds, thousands and ten-thousands.'),
      explain: level === 3 ? bi(`${expanded} = ${number}`, `${expanded} = ${number}`) : bi(`這個數字代表 ${value}。`, `The digit is worth ${value}.`),
    };
  },
};

const division = {
  id: 'p4-long-division', grade: 4, strand: 'number', name: bi('長除法與餘數', 'Long division and remainders'),
  gen(r, level) {
    const divisor = r.int(level === 1 ? 11 : 13, level === 1 ? 19 : 49);
    const remainder = level === 1 ? 0 : r.int(1, divisor - 1);
    const quotient = r.int(level === 1 ? 2 : 10, Math.floor((999 - remainder) / divisor));
    const total = divisor * quotient + remainder;
    return {
      kind: 'number', answer: level === 3 ? remainder : quotient,
      text: level === 3
        ? bi(`班上有 ${total} 張紙，每 ${divisor} 張一疊。疊好後還剩多少張？`, `A class has ${total} sheets of paper. Each complete pile holds ${divisor} sheets. How many sheets are left over?`)
        : bi(`${total} ÷ ${divisor} 的商是多少？`, `What is the whole-number quotient when ${total} is divided by ${divisor}?`),
      hint: bi('用長除法求商。餘數要小於除數。', 'Use long division to find the quotient. The remainder must be smaller than the divisor.'),
      explain: bi(`${divisor} × ${quotient} + ${remainder} = ${total}`, `${divisor} × ${quotient} + ${remainder} = ${total}`),
    };
  },
};

const area = {
  id: 'p5-area-polygons', grade: 5, strand: 'measures', name: bi('平行四邊形和三角形的面積', 'Area of parallelograms and triangles'),
  gen(r, level) {
    const base = 2 * r.int(3, 15), height = r.int(3, 18), triangle = level > 1;
    const answer = triangle ? base * height / 2 : base * height;
    return {
      kind: 'number', answer, unit: bi('平方米', 'm²'),
      text: triangle ? bi(`公園裏有一塊三角形花圃，底長 ${base} 米，垂直高度是 ${height} 米。面積是多少？`, `A triangular flower bed in a park has a base of ${base} m and a perpendicular height of ${height} m. What is its area?`)
        : bi(`社區花園裏有一塊平行四邊形花圃，底長 ${base} 米，垂直高度是 ${height} 米。面積是多少？`, `A parallelogram-shaped flower bed in a community garden has a base of ${base} m and a perpendicular height of ${height} m. What is its area?`),
      visual: { type: 'area-diagram', triangle, base, height },
      hint: triangle ? bi('三角形面積 = 底 × 垂直高度 ÷ 2。', 'Triangle area = base × perpendicular height ÷ 2.') : bi('平行四邊形面積 = 底 × 垂直高度。', 'Parallelogram area = base × perpendicular height.'),
      explain: bi(`${base} × ${height}${triangle ? ' ÷ 2' : ''} = ${answer} m²`, `${base} × ${height}${triangle ? ' ÷ 2' : ''} = ${answer} m²`),
    };
  },
};

const compoundBars = {
  id: 'p5-compound-bars', grade: 5, strand: 'data', name: bi('複合棒形圖', 'Compound bar charts'),
  gen(r, level) {
    const sites = [bi('甲館', 'Branch A'), bi('乙館', 'Branch B'), bi('丙館', 'Branch C')];
    const months = [bi('五月', 'May'), bi('六月', 'June')];
    const series = sites.map(() => r.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 2));
    const index = r.int(0, 2), month = r.int(0, 1), [a, b] = series[index].map((n) => n * 1000);
    return {
      kind: 'number', answer: [month === 0 ? a : b, Math.abs(a - b), a + b][level - 1],
      visual: { type: 'compound-bars', sites, months, series },
      text: [
        bi(`圖書館${sites[index].zh}在${months[month].zh}有多少人到訪？`, `How many people visited library ${sites[index].en} in ${months[month].en}?`),
        bi(`圖書館${sites[index].zh}在五月和六月的到訪人數相差多少？`, `What is the difference in visits to ${sites[index].en} between May and June?`),
        bi(`圖書館${sites[index].zh}在五月和六月共有多少人次到訪？`, `How many visits did ${sites[index].en} receive across May and June in total?`),
      ][level - 1],
      hint: bi('先看圖例分辨月份，每個刻度代表一千人次。', 'Use the key to find the month. Each step on the scale represents one thousand visits.'),
      explain: [
        bi(`所求的人數是 ${month === 0 ? a : b}。`, `The chart shows ${month === 0 ? a : b} visits.`),
        bi(`${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`, `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`),
        bi(`${a} + ${b} = ${a + b}`, `${a} + ${b} = ${a + b}`),
      ][level - 1],
    };
  },
};

const symmetry = {
  id: 'p6-symmetry', grade: 6, strand: 'shape', name: bi('線對稱', 'Line symmetry'),
  gen(r) {
    const [shape, answer] = r.pick([['square', 4], ['rectangle', 2], ['triangle', 3], ['circle', 7], ['pentagon', 5], ['hexagon', 6], ['scalene', 0], ['isosceles', 1]]);
    const label = (n) => n === 7 ? bi('無限多條', 'Infinitely many') : String(n);
    return {
      kind: 'choice', text: bi('這個圖形有多少條對稱軸？', 'How many lines of symmetry does this shape have?'),
      visual: { type: 'shape', shape, color: r.int(0, 3) },
      choices: makeChoices(r, { label: label(answer) }, Array.from({ length: 8 }, (_, n) => n).filter((n) => n !== answer).map((n) => ({ label: label(n) }))),
      hint: bi('想像沿一條直線摺疊，兩半會完全重疊嗎？', 'Imagine folding along a straight line. Would both halves match exactly?'),
      explain: answer === 7 ? bi('圓的每一條直徑都是對稱軸。', 'Every diameter is a line of symmetry.')
        : bi(`這個圖形有 ${answer} 條對稱軸。`, `This shape has ${answer} ${answer === 1 ? 'line' : 'lines'} of symmetry.`),
    };
  },
};

const charts = {
  id: 'p6-line-pie-charts', grade: 6, strand: 'data', name: bi('折線圖與圓形圖', 'Line graphs and pie charts'),
  gen(r, level) {
    if (level === 3) {
      const parts = r.shuffle([1, 2, 3, 4]).map((x) => x * 10);
      const labels = [bi('步行', 'Walk'), bi('巴士', 'Bus'), bi('港鐵', 'MTR'), bi('其他', 'Other')];
      const i = r.int(0, 3), total = r.int(2, 12) * 10, answer = total * parts[i] / 100;
      return {
        kind: 'number', answer, visual: { type: 'pie-study', parts, labels },
        text: bi(`共有 ${total} 名學生參加上學交通調查。選擇「${labels[i].zh}」的有多少人？`, `A survey asks ${total} students how they get to school. How many chose “${labels[i].en}”?`),
        hint: bi('用總人數乘以圖中的百分比。', 'Multiply the total number of students by the percentage shown.'),
        explain: bi(`${total} × ${parts[i]}% = ${answer}`, `${total} × ${parts[i]}% = ${answer}`),
      };
    }
    const values = r.shuffle([2, 4, 6, 8, 10, 12]).slice(0, 5);
    const labels = weekdays.slice(0, 5).map((w) => bi(w.zh.at(-1), w.en.slice(0, 3)));
    const i = r.int(0, 4), j = (i + r.int(1, 4)) % 5;
    const answer = level === 1 ? values[i] : Math.abs(values[i] - values[j]);
    return {
      kind: 'number', answer, visual: { type: 'line-study', values, labels },
      text: level === 1 ? bi(`圖書館的閱讀角在${weekdays[i].zh}有多少人到訪？`, `How many people visited the library reading corner on ${weekdays[i].en}?`)
        : bi(`閱讀角在${weekdays[i].zh}和${weekdays[j].zh}的到訪人數相差多少？`, `What is the difference in reading corner visits between ${weekdays[i].en} and ${weekdays[j].en}?`),
      hint: bi('沿着日期向上找到圓點，再看它對應的數值。', 'Follow the day up to its point, then read across to the value.'),
      explain: level === 1 ? bi(`圖上顯示 ${answer} 人。`, `The graph shows ${answer} visitors.`) : bi(`${Math.max(values[i], values[j])} − ${Math.min(values[i], values[j])} = ${answer}`, `${Math.max(values[i], values[j])} − ${Math.min(values[i], values[j])} = ${answer}`),
    };
  },
};


const compassDirections = [
  bi('北', 'North'), bi('東', 'East'), bi('南', 'South'), bi('西', 'West'),
];
const mapPlaces = [
  bi('碼頭', 'Pier'), bi('圖書館', 'Library'), bi('公園', 'Park'), bi('街市', 'Market'),
  bi('泳池', 'Swimming pool'), bi('學校', 'School'), bi('球場', 'Sports ground'), bi('郵局', 'Post office'),
];

export const compass = {
  id: 'p3-compass', grade: 3, strand: 'shape', name: bi('地圖上的四個方向', 'Four compass directions on a map'),
  gen(r, level) {
    const [centre, ...surrounding] = r.shuffle(mapPlaces).slice(0, 5);
    const [north, east, south, west] = surrounding;
    const target = r.int(0, 3), reverse = level === 3, direction = compassDirections[(target + (reverse ? 2 : 0)) % 4];
    const from = reverse ? surrounding[target] : centre;
    const to = reverse ? centre : surrounding[target];
    const findPlace = level === 2;
    const answer = findPlace ? to : direction;
    const options = findPlace ? surrounding : compassDirections;
    return {
      kind: 'choice',
      text: findPlace
        ? bi(from.zh + '的正' + direction.zh + '面是哪裏？', 'Which place is due ' + direction.en.toLowerCase() + ' of ' + from.en + '?')
        : bi('從' + from.zh + '到' + to.zh + '，要向哪個方向走？', 'Which direction do you go from ' + from.en + ' to ' + to.en + '?'),
      visual: { type: 'table', head: ['', bi('↑ 北', '↑ North'), ''], rows: [['', north, ''], [west, centre, east], ['', south, '']] },
      choices: makeChoices(r, { label: answer }, options.filter((option) => option !== answer).map((label) => ({ label }))),
      hint: bi('按圖中的北箭頭判斷。上北、下南、左西、右東。', 'Use the north arrow. North is up, south is down, west is left and east is right.'),
      explain: bi(to.zh + '在' + from.zh + '的正' + direction.zh + '面。', to.en + ' is due ' + direction.en.toLowerCase() + ' of ' + from.en + '.'),
    };
  },
};

const trapezium = {
  id: 'p5-trapezium', grade: 5, strand: 'measures', name: bi('梯形面積', 'Area of a trapezium'),
  gen(r, level) {
    const top = 2 * r.int(2, 8), bottom = top + 2 * r.int(1, 6);
    const h = r.int(3, 16), area = (top + bottom) * h / 2, findHeight = level === 3;
    const context = level === 1
      ? bi('一個梯形的兩條平行邊長 ' + top + ' 米和 ' + bottom + ' 米。', 'A trapezium has parallel sides of ' + top + ' m and ' + bottom + ' m.')
      : bi('一塊梯形花圃的兩條平行邊長 ' + top + ' 米和 ' + bottom + ' 米。', 'A trapezium-shaped garden bed has parallel sides of ' + top + ' m and ' + bottom + ' m.');
    return {
      kind: 'number', answer: findHeight ? h : area, unit: findHeight ? bi('米', 'm') : bi('平方米', 'm²'),
      text: findHeight
        ? bi(context.zh + '面積為 ' + area + ' 平方米。垂直高度是多少？', context.en + ' Its area is ' + area + ' m². What is its perpendicular height?')
        : bi(context.zh + '垂直高度為 ' + h + ' 米。面積是多少？', context.en + ' Its perpendicular height is ' + h + ' m. What is its area?'),
      visual: { type: 'area-diagram', trapezium: true, base: bottom, top, height: findHeight ? null : h },
      hint: bi('梯形面積 =（上底 + 下底）× 垂直高度 ÷ 2。', 'Area = (sum of parallel sides) × perpendicular height ÷ 2.'),
      explain: findHeight
        ? bi(area + ' × 2 ÷ (' + top + ' + ' + bottom + ') = ' + h, area + ' × 2 ÷ (' + top + ' + ' + bottom + ') = ' + h)
        : bi('(' + top + ' + ' + bottom + ') × ' + h + ' ÷ 2 = ' + area, '(' + top + ' + ' + bottom + ') × ' + h + ' ÷ 2 = ' + area),
    };
  },
};

export const CURRICULUM_MATHS = [calendar, minutes, place, compass, division, area, trapezium, compoundBars, symmetry, charts];
