// Chinese topics added after looking at the kinds of task in K1 to P3 worksheets. All wording is written for this site.
import { sortSkill, pickSkill } from './kit.js';
import { bi } from '../util.js';

const pick = (id, grade, strand, zh, en, hint, items) => pickSkill({ id, grade, strand, name: bi(zh, en), hint, items });
const ask = (zh, en, options) => [zh, en, options];
const blank = (sentence, options) => ask(`填上適當的詞語。\n${sentence}`, `Fill in the blank.\n${sentence}`, options);
const diary = '「三月五日　星期六　晴\n今天爸爸帶我到公園放風箏。起初風很小，風箏飛不起來。後來起風了，風箏越飛越高，我高興得拍起手來。」';
const read = (zh, en, options) => ask(`閱讀日記，回答問題。\n${diary}\n${zh}`, `Read the diary.\n${diary}\n${en}`, options);

export const PAPER_CHINESE = [
  sortSkill({
    id: 'c-k1-bag', grade: -2, strand: 'cn-word', name: bi('上學用品', 'Things for school'),
    ask: '哪些東西要放進書包帶回學校？=Which things go in your school bag?', hint: '想一想上課時用甚麼。=Think about what you use in class.',
    bins: ['帶回學校=Take to school', '留在家裏=Leave at home'],
    items: [['📖', '圖書=book', 0], ['🥤', '水壺=water bottle', 0], ['🧻', '紙巾=tissues', 0], ['📒', '手冊=handbook', 0], ['✏️', '鉛筆=pencil', 0],
      ['🍬', '糖果=sweets', 1], ['🧸', '玩具熊=teddy bear', 1], ['🎮', '遊戲機=game console', 1], ['🛏️', '枕頭=pillow', 1]],
  }),
  pick('c-k2-fill', -1, 'cn-sent', '填上詞語', 'Fill in the word', '把詞語放進句子讀一讀。=Read the sentence with each word in it.', [
    blank('我們要＿＿食物，不要浪費。', '珍惜|春天|小狗|雨傘'), blank('＿＿來了，花兒都開了。', '春天|珍惜|書包|椅子'),
    blank('＿＿搖着尾巴歡迎我。', '小狗|春天|電燈|牙刷'), blank('下雨了，我們要帶＿＿。', '雨傘|太陽|蘋果|皮球'),
    blank('晚上，＿＿掛在天空上。', '月亮|牙刷|小魚|桌子'), blank('口渴了，我想喝＿＿。', '清水|皮鞋|鉛筆|帽子'),
    blank('＿＿在水裏游來游去。', '金魚|小鳥|兔子|蝴蝶'), blank('睡覺前，我會＿＿。', '刷牙|上學|吃早餐|放風箏'),
  ]),
  pick('c-k3-makeword', 0, 'cn-word', '配成詞語', 'Make a word from two characters', '把兩個字連起來讀一讀。=Say the two characters together.', [
    ...[['學', '校|飯|魚|草'], ['書', '包|雨|跑|紅'], ['太', '陽|紙|鞋|吃'], ['牛', '奶|門|走|藍'], ['雨', '傘|糖|寫|耳'], ['花', '園|筷|喝|刀'], ['朋', '友|樹|睡|米'], ['老', '師|河|坐|瓜']]
      .map(([c, o]) => ask(`「${c}」可以和哪個字配成詞語？`, `Which character makes a word with ${c}?`, o)),
  ]),
  pick('c-k3-radical', 0, 'cn-char', '部首拼字', 'Build a character from its parts', '部首放在左邊，讀一讀拼出來的字。=Put the radical on the left and picture the character.', [
    ...[['氵', '可', '河|何|呵|柯'], ['亻', '尔', '你|您|他|她'], ['口', '乞', '吃|乞|汔|屹'], ['艹', '化', '花|化|華|草'], ['木', '不', '杯|坏|盃|怀'], ['扌', '丁', '打|訂|叮|釘'], ['女', '馬', '媽|嗎|碼|罵'], ['虫', '胡', '蝴|湖|糊|葫']]
      .map(([a, b, o]) => ask(`「${a}」加「${b}」是哪個字？`, `Which character is ${a} plus ${b}?`, o)),
  ]),
  pick('c-p3-fourword', 3, 'cn-word', '四字詞語運用', 'Four character phrases', '先看句子描寫的是心情、天氣還是景色。=Is the sentence about a feeling, the weather or a view?', [
    blank('聽到明天去旅行，弟弟＿＿地跳起來。', '興高采烈|天朗氣清|濛濛細雨|垂頭喪氣'), blank('今天＿＿，正好到郊外走走。', '天朗氣清|異口同聲|急不及待|人山人海'),
    blank('老師問誰想參加，同學們＿＿地說：「我！」', '異口同聲|碧波盪漾|五彩繽紛|自言自語'), blank('禮物一到手，妹妹就＿＿地打開它。', '急不及待|天朗氣清|依依不捨|風和日麗'),
    blank('花園裏開滿了＿＿的鮮花。', '五彩繽紛|興高采烈|異口同聲|一望無際'), blank('窗外下着＿＿，街道像蒙上一層薄紗。', '濛濛細雨|傾盆大雨|璀璨奪目|鳥語花香'),
    blank('海面＿＿，小船輕輕地搖晃。', '碧波盪漾|車水馬龍|急不及待|五光十色'), blank('維港的夜景燈火通明，真是＿＿。', '璀璨奪目|依依不捨|垂頭喪氣|風平浪靜'),
  ]),
  pick('c-p3-walkradical', 3, 'cn-char', '「辶」和「廴」部的字', 'Characters with the walking radicals', '先讀整個詞語，再看哪個字的意思合適。=Read the whole word, then check the meaning.', [
    blank('我們要早點出門，以免＿到。', '遲|遊|運|過'), blank('因為下雨，比賽要＿期舉行。', '延|迎|建|送'), blank('主人站在門口＿接客人。', '迎|逃|近|邊'),
    blank('過馬路要小心，不可以追＿。', '逐|選|週|逗'), blank('老師＿議我們每天閱讀。', '建|延|廷|通'), blank('暑假我們到海洋公園＿玩。', '遊|遲|造|避'),
    blank('圖書館的書看完要按時歸＿。', '還|這|遠|達'), blank('請你把這封信＿給校長。', '送|速|追|退'),
  ]),
  pick('c-p3-diary', 3, 'cn-read', '閱讀日記', 'Reading a diary', '答案可以在日記裏找到。=The answer is in the diary.', [
    read('這一天天氣怎樣？', 'What was the weather?', '晴天|雨天|陰天|颱風天'), read('「我」和誰到公園？', 'Who went to the park with the writer?', '爸爸|媽媽|老師|弟弟'),
    read('起初風箏為甚麼飛不起來？', 'Why did the kite not fly at first?', '風太小|線斷了|下大雨|風箏破了'), read('「我」的心情最後怎樣？', 'How did the writer feel at the end?', '高興|害怕|生氣|難過'),
    read('日記中的活動在哪裏進行？', 'Where did it happen?', '公園|學校|沙灘|天台'), read('這篇日記主要寫甚麼？', 'What is the diary mainly about?', '放風箏|做功課|看電影|過生日'),
  ]),
];
