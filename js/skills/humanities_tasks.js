// Map reading and budgeting questions. The town, prices and people are made up for this site.
import { bi, makeChoices } from '../util.js';

const PLACES = [['🏫', '學校', 'school'], ['📚', '圖書館', 'library'], ['🏥', '診所', 'clinic'], ['🥬', '街市', 'market'], ['🛝', '公園', 'park'], ['📮', '郵政局', 'post office']];
const DIRS = [['北', 'north'], ['東', 'east'], ['南', 'south'], ['西', 'west']];
const AT = [[1, 0], [2, 1], [1, 2], [0, 1]]; // column and row of north, east, south and west on a 3 by 3 map

export function mapSkill(info) {
  return {
    ...info,
    gen(r) {
      const [mid, ...rest] = r.shuffle(PLACES);
      const around = rest.slice(0, 4);
      const at = r.pick([0, 1, 2, 3]);
      const spots = [mid, ...around].map(([e, zh, en], i) => ({ e, zh, en, x: i ? AT[i - 1][0] : 1, y: i ? AT[i - 1][1] : 1 }));
      const [dzh, den] = DIRS[at];
      return {
        kind: 'choice', marks: 1,
        text: bi(`看地圖。${mid[1]}的${dzh}面是甚麼地方？`, `Look at the map. What is ${den} of the ${mid[2]}?`),
        visual: { type: 'townmap', spots },
        choices: makeChoices(r, { label: bi(around[at][1], around[at][2]) }, around.filter((_, i) => i !== at).map(([, zh, en]) => ({ label: bi(zh, en) })), 4),
        hint: bi('地圖上方是北面。順時針是北、東、南、西。', 'North is at the top. Clockwise: north, east, south, west.'),
        explain: bi(`${around[at][1]}在${mid[1]}的${dzh}面。`, `The ${around[at][2]} is ${den} of the ${mid[2]}.`),
        followUp: {
          text: bi(`由${around[at][1]}到${mid[1]}，應向哪個方向走？`, `Which way do you walk from the ${around[at][2]} to the ${mid[2]}?`),
          key: bi(`向${DIRS[(at + 2) % 4][0]}走。`, `Walk ${DIRS[(at + 2) % 4][1]}.`),
        },
      };
    },
  };
}

const THINGS = [['午飯', 'lunch', 25, 45, true], ['來回車費', 'return bus fare', 10, 24, true], ['飲用水', 'water', 6, 12, true], ['貼紙', 'stickers', 12, 30, false], ['雪糕', 'ice cream', 10, 22, false], ['小玩具', 'a small toy', 20, 40, false]];

export function budgetSkill(info) {
  return {
    ...info,
    gen(r) {
      const needs = r.shuffle(THINGS.filter((x) => x[4])).slice(0, 2);
      const want = r.pick(THINGS.filter((x) => !x[4]));
      const rows = [...needs, want].map(([zh, en, lo, hi]) => ({ zh, en, cost: r.int(lo, hi) }));
      const need = rows[0].cost + rows[1].cost;
      const have = need + rows[2].cost + r.int(3, 20);
      const left = have - need;
      const money = (n) => bi(`$${n}`, `$${n}`);
      const list = (lang) => rows.map((x) => `${x[lang]} $${x.cost}`).join(lang === 'zh' ? '、' : ', ');
      return {
        kind: 'choice', marks: 1,
        text: bi(`你有 $${have}。價錢：${list('zh')}。先支付需要的${rows[0].zh}和${rows[1].zh}，還剩多少錢？`,
          `You have $${have}. Prices: ${list('en')}. After paying for what you need, the ${rows[0].en} and the ${rows[1].en}, how much is left?`),
        choices: makeChoices(r, { label: money(left) }, [left - rows[2].cost, have - rows[0].cost, left + 10, left + 2].filter((n) => n > 0 && n !== left).map((n) => ({ label: money(n) })), 4),
        hint: bi('先把兩項需要的價錢加起來。', 'Add the two things you need first.'),
        explain: bi(`$${have} − $${rows[0].cost} − $${rows[1].cost} = $${left}`, `$${have} − $${rows[0].cost} − $${rows[1].cost} = $${left}`),
        followUp: {
          text: bi(`買完需要的東西後，你會買${rows[2].zh}還是儲蓄？說明理由。`, `After the things you need, would you buy the ${rows[2].en} or save? Give a reason.`),
          key: bi('任何一個選擇都可以，理由須合理，例如考慮需要、想要和將來的用途。', 'Either choice is fine with a sensible reason, such as needs, wants or saving for later.'),
        },
      };
    },
  };
}
