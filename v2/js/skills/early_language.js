import { bi } from '../util.js';
import { Q, itemSkill } from './lang.js';

const objects = [
  ['🎒', '書包', 'school bag', 'Pack your school bag.'],
  ['☂️', '雨傘', 'umbrella', 'Open your umbrella.'],
  ['📘', '圖書', 'book', 'Close your book.'],
  ['🪁', '風箏', 'kite', 'Fly your kite.'],
  ['🍌', '香蕉', 'banana', 'Peel the banana.'],
  ['🧢', '帽子', 'cap', 'Put on your cap.'],
  ['🚌', '巴士', 'bus', 'Get on the bus.'],
  ['⚽', '足球', 'football', 'Kick the football.'],
  ['🚪', '門', 'door', 'Shut the door.'],
  ['✏️', '鉛筆', 'pencil', 'Pick up the pencil.'],
  ['🧦', '襪子', 'socks', 'Take off your socks.'],
  ['🔑', '鎖匙', 'key', 'Find the key.'],
];
const instructions = [
  '執好書包。', '打開雨傘。', '合上圖書。', '放風箏。', '剝香蕉皮。', '戴上帽子。',
  '上巴士。', '踢足球。', '關門。', '拿起鉛筆。', '脫下襪子。', '找找鎖匙。',
];

const stories = [
  ['下雨了。小晴和爸爸在巴士站等車。她打開雨傘。', 'It starts to rain. Mia and Dad are waiting at the bus stop. She opens her umbrella.', '小晴打開了甚麼？', 'What does Mia open?', '☂️', '🎒|📘|🚪'],
  ['小樂在公園拿出麵包。一隻小鳥飛到他旁邊。他把麵包收好。', 'Leo takes out his bread at the park. A bird lands beside him. He puts the bread away.', '哪種動物飛到小樂旁邊？', 'Which animal lands beside Leo?', '🐦', '🐱|🐢|🐰'],
  ['外婆帶小安到街市。她們買了香蕉，回家一起吃。', 'Grandma takes Ann to the market. They buy bananas and eat them at home.', '她們買了甚麼？', 'What do they buy?', '🍌', '🍎|🍇|🍐'],
  ['放學後，美美到圖書館借了一本書。她把書放進書包。', 'May borrows a book from the library after school. She puts the book in her school bag.', '美美把書放在哪裏？', 'Where does May put her book?', '🎒', '🗑️|📦|🧺'],
  ['小傑和哥哥在公園玩。哥哥把足球踢過來，小傑用腳把球停住。', 'Jay and his brother play at the park. His brother kicks the football to him. Jay stops it with his foot.', '小傑用甚麼把球停住？', 'What does Jay use to stop the ball?', '🦶', '✋|👃|👂'],
  ['一隻貓睡在梳化上。門鈴響了，貓醒過來，望向門口。', 'A cat is asleep on the sofa. The doorbell rings. The cat wakes and looks at the door.', '甚麼聲音把貓吵醒了？', 'What noise wakes the cat?', '🔔', '🥁|🎸|📯'],
  ['中秋節晚上，阿欣提着燈籠到樓下。她看見圓圓的月亮。', 'At Mid-Autumn Festival, Yan takes her lantern outside. She sees a round moon.', '阿欣在天上看見甚麼？', 'What does Yan see in the sky?', '🌕', '✈️|🪁|☀️'],
  ['港鐵到站了。車門打開，小康先讓乘客下車，再走進車廂。', 'The MTR train arrives. The doors open. Hong lets people get off before he gets on.', '小康乘搭甚麼交通工具？', 'What does Hong travel on?', '🚆', '🚌|🚕|⛴️'],
];

function earlyLanguage(isChinese) {
  const prefix = isChinese ? 'cn' : 'en';
  const strand = isChinese ? 'cn-listen' : 'en-listen';
  const lang = isChinese ? 'zh' : 'en';
  const hint = bi('再聽一次，試試指出合適的圖畫。', 'Listen again and point to the picture that fits.');
  const make = (year, name, items) => itemSkill({
    id: `${prefix}-k${year}-listen`, grade: year - 3, strand, name, hint,
    items, auto: true, tag: 'listening-context',
  });
  return [
    make(1, bi('聽詞語，指圖畫', 'Listen and point'), objects.map(([image, zh, en]) => {
      const word = isChinese ? zh : en;
      return Q(bi(`找一找：${word}`, `Find the picture: ${word}`), image, [], 2, {
        listen: { lang, text: isChinese ? `找一找。${word}。` : `Point to the ${word}.` },
        e: bi(`${word} 配這幅圖。`, `This picture shows the ${en}.`),
      });
    })),
    make(2, bi('聽指示，選圖畫', 'Listen to instructions'), objects.map(([image, zh, en, instruction], i) => {
      const phrase = isChinese ? instructions[i] : instruction;
      return Q(bi(`聽一聽：${phrase} 選出你聽到的物件。`, `Listen: ${phrase} Pick the thing you heard.`), image, [], 2, {
        listen: { lang, text: phrase },
        e: bi(`指示提到「${isChinese ? zh : en}」。`, `The instruction mentions ${isChinese ? zh : en}.`),
      });
    })),
    make(3, bi('聽故事，找線索', 'Listen to a short story'), stories.map(([zh, en, zhQuestion, enQuestion, answer, wrongs]) => {
      const passage = isChinese ? zh : en;
      const question = isChinese ? zhQuestion : enQuestion;
      return Q(question, answer, wrongs, 2, { p: passage, listen: { lang, text: `${passage} ${question}` } });
    })),
  ];
}

export const EARLY_CHINESE = earlyLanguage(true);
export const EARLY_ENGLISH = earlyLanguage(false);
