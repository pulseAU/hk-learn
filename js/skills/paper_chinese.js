// Chinese topics added after looking at the kinds of task in K1 to P3 worksheets. All wording is written for this site.
import { pickSkill, sentenceSkill } from './kit.js';
import { bi } from '../util.js';

const pick = (id, grade, strand, zh, en, hint, items) => pickSkill({ id, grade, strand, name: bi(zh, en), hint, items });
const ask = (zh, en, options) => [zh, en, options];
const blank = (sentence, options) => ask(`填上適當的詞語。\n${sentence}`, `Fill in the blank.\n${sentence}`, options);
const diary = '「三月五日　星期六　晴\n今天爸爸帶我到公園放風箏。起初風很小，風箏飛不起來。後來起風了，風箏越飛越高，我高興得拍起手來。」';
const read = (zh, en, options) => ask(`閱讀日記，回答問題。\n${diary}\n${zh}`, `Read the diary.\n${diary}\n${en}`, options);

const orderSentence = (id, grade, sentences) => sentenceSkill({ id, grade, strand: 'cn-sent', name: bi('重組句子', 'Put the sentence in order'), sentences,
  ask: '把詞語排成通順的句子。=Put the words in order to make a sentence.', lang: null });
// Questions on one short passage, which stays on screen with each of them.
const passage = (id, grade, zh, en, text, qs) => [pick(id, grade, 'cn-read', zh, en, '答案可以在短文裏找到。=Look back at the passage.',
  qs.map(([qz, qe, o]) => ask(`${text}\n\n${qz}`, `Read the passage.\n${text}\n\n${qe}`, o)))];

export const PAPER_CHINESE = [
  pick('c-k1-bag', -2, 'cn-word', '上學用品', 'Things for school', '想一想上課時用甚麼。=Think about what you use in class.', [
    ...[['📖 圖書', '🛏️ 枕頭|🧸 玩具熊|🎮 遊戲機'], ['🥤 水壺', '🍳 煎鍋|🧸 玩具熊|🛁 浴缸'], ['🧻 紙巾', '🎮 遊戲機|🛏️ 枕頭|📺 電視'], ['📒 手冊', '🍬 糖果|⚽ 皮球|🛁 浴缸'], ['✏️ 鉛筆', '🍭 波板糖|📺 電視|🛏️ 枕頭'], ['🎒 書包', '🧸 玩具熊|🍳 煎鍋|🚲 單車']]
      .map(([right, wrong]) => ask(`哪一樣東西上學時要帶？`, `Which one do you take to school?`, `${right}|${wrong}`)),
  ]),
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

  pick('c-k2-vehicle', -1, 'cn-word', '交通工具', 'Vehicles', '看看圖畫，想想它叫甚麼。=Look at the picture and think of its name.', [
    ...[['🚕', '的士|巴士|單車|飛機'], ['🚌', '巴士|的士|輪船|單車'], ['🚑', '救護車|消防車|的士|火車'], ['🚒', '消防車|救護車|巴士|飛機'], ['🚲', '單車|汽車|輪船|火車'], ['✈️', '飛機|輪船|巴士|單車'], ['🚢', '輪船|飛機|火車|的士'], ['🚆', '火車|單車|輪船|巴士']]
      .map(([e, o]) => ask(`${e} 是甚麼？`, `What is ${e}?`, o)),
  ]),
  pick('c-p2-mouth', 2, 'cn-char', '加上「口」字旁', 'Add the mouth radical', '讀出新字，再想想意思。=Say the new character and think of its meaning.', [
    ...[['尼', '呢|泥|妮|伲'], ['支', '吱|技|枝|肢'], ['馬', '嗎|媽|碼|罵'], ['昌', '唱|娼|菖|猖'], ['及', '吸|級|极|汲'], ['未', '味|妹|昧|沬'], ['欠', '吹|炊|坎|砍'], ['曷', '喝|渴|歇|揭']]
      .map(([b, o]) => ask(`「${b}」加上「口」字旁，會變成哪個字？`, `Add the mouth radical to ${b}. Which character do you get?`, o)),
  ]),
  orderSentence('c-p2-order', 2, ['我 把 功課 做完了', '媽媽 喜歡 穿 藍色的衣服', '弟弟 在公園裏 踢足球', '老師 教 我們 摺紙', '爸爸 每天早上 看 報紙', '我們全家 昨天 去 海灘', '圖書館裏 有 很多 圖書']),
  ...passage('c-p2-story', 2, '閱讀小故事', 'A short story', '星期天，婆婆在家裏做蘿蔔糕。我幫她洗蘿蔔，哥哥幫她擺碗碟。蒸好以後，滿屋都是香味。婆婆把第一塊蘿蔔糕送給鄰居陳伯伯。', [
    ['婆婆做了甚麼？', 'What did Grandma make?', '蘿蔔糕|蛋糕|麪包|湯圓'], ['「我」幫忙做甚麼？', 'How did the writer help?', '洗蘿蔔|擺碗碟|掃地|買菜'], ['第一塊蘿蔔糕送給了誰？', 'Who got the first piece?', '陳伯伯|哥哥|老師|爸爸'], ['蒸好以後，屋裏怎樣？', 'What was the home like after steaming?', '充滿香味|很安靜|很寒冷|很黑暗'],
  ]),
  ...passage('c-p4-story', 4, '閱讀理解：重用', 'Reading: reuse', '學校最近推行「自備餐盒日」。起初不少同學嫌麻煩，認為用即棄餐盒方便得多。後來老師帶大家點算垃圾，才發現一天午飯便丟掉了三大袋飯盒。從此，大家寧願多花幾分鐘清洗餐盒，也不想讓堆填區再添負擔。', [
    ['起初同學為甚麼不想自備餐盒？', 'Why did pupils dislike the idea at first?', '覺得麻煩|餐盒太貴|老師不准|飯菜不好吃'], ['甚麼事令同學改變了想法？', 'What changed their minds?', '點算垃圾|看了電影|得到獎品|天氣轉熱'], ['文中「添負擔」的意思是甚麼？', 'What does 添負擔 mean here?', '增加壓力|增加樂趣|減少工作|節省金錢'], ['這篇短文主要想說明甚麼？', 'What is the main point?', '減少即棄餐具|午飯要定時|垃圾要分類出售|要多做運動'],
  ]),
  ...passage('c-p5-story', 5, '閱讀理解：籠中鳥', 'Reading: the caged bird', '外公養了一隻畫眉。每天清晨，他提着鳥籠到公園，讓牠曬曬太陽。我起初覺得牠的叫聲十分動聽，後來才留意到，每當麻雀從頭上掠過，牠便不停地撞向籠邊。那一刻，我忽然不敢肯定，牠是在唱歌，還是在呼喚。', [
    ['外公每天清晨做甚麼？', 'What did Grandpa do each morning?', '帶鳥到公園|到市場買鳥|清洗鳥籠後睡覺|放走畫眉'], ['畫眉看見麻雀飛過時有甚麼反應？', 'What did the bird do when sparrows passed?', '不停撞向籠邊|安靜地睡覺|低頭吃飼料|躲在角落'], ['最後一句表現了「我」怎樣的心情？', 'How does the writer feel in the last line?', '疑惑和同情|興奮和自豪|憤怒和害怕|輕鬆和滿足'], ['畫眉撞向籠邊，可能表示牠渴望甚麼？', 'What might the bird long for?', '自由|食物|睡眠|掌聲'],
  ]),
  ...passage('c-p6-speech', 6, '閱讀理解：畢業前夕', 'Reading: before graduation', '畢業禮前一天，我仍背不熟講辭。班主任沒有催我，只陪我在空蕩蕩的禮堂裏走了一圈，指着最後一排說：「你只要讓坐在那裏的人聽清楚便行了。」第二天，我望着最後一排，一字一句地說下去，竟忘了自己原本有多害怕。', [
    ['「我」在畢業禮前一天遇到甚麼困難？', 'What was the problem?', '講辭背不熟|找不到禮堂|忘了帶禮物|和同學吵架'], ['班主任用甚麼方法幫助「我」？', 'How did the teacher help?', '給「我」一個清晰而簡單的目標|替「我」上台演講|嚴厲催促「我」背誦|叫「我」放棄演講'], ['「空蕩蕩」形容禮堂怎樣？', 'What does 空蕩蕩 describe?', '沒有甚麼人和東西|十分擠擁|非常吵鬧|光線昏暗'], ['第二天「我」的表現怎樣？', 'How did the speech go?', '專心地完成了演講|因害怕而中途停下|沒有出席|只看着講稿不作聲'],
  ]),
];
