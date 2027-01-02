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

const order = (id, grade, sentences) => sentenceSkill({ id, grade, strand: 'cn-sent', name: bi('重組段落', 'Put the paragraph in order'), sentences,
  ask: '把句子排成通順的段落。=Put the sentences in order to make a paragraph.', lang: null });
const sound = (s, options) => ask(`填上表示聲音的詞語。\n${s}`, `Choose the sound word.\n${s}`, options);
const part = (s, options) => ask(s, s, options);
const plain = (s, options) => ask(s, s, options);
const rewrite = (s, how, howEn, options) => ask(`${how}\n${s}`, `${howEn}\n${s}`, options);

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
  orderSentence('c-p2-order', 2, ['我 把 功課 做完了', '媽媽 喜歡 穿 藍色的衣服', '弟弟 在公園裏 踢足球', '老師 教 我們 摺紙', '爸爸 正在 看 報紙', '我們全家 一起 去 海灘', '圖書館裏 有 很多 圖書']),
  ...passage('c-p2-story', 2, '閱讀小故事', 'A short story', '星期天，婆婆在家裏做蘿蔔糕。我幫她洗蘿蔔，哥哥幫她擺碗碟。蒸好以後，滿屋都是香味。婆婆把第一塊蘿蔔糕送給鄰居陳伯伯。', [
    ['婆婆做了甚麼？', 'What did Grandma make?', '蘿蔔糕|蛋糕|麪包|湯圓'], ['「我」幫忙做甚麼？', 'How did the writer help?', '洗蘿蔔|擺碗碟|掃地|買菜'], ['第一塊蘿蔔糕送給了誰？', 'Who got the first piece?', '陳伯伯|哥哥|老師|爸爸'], ['蒸好以後，屋裏怎樣？', 'What was the home like after steaming?', '充滿香味|很安靜|很寒冷|很黑暗'],
    ['這件事在星期幾發生？', 'On which day did this happen?', '星期天|星期一|星期三|星期五'], ['這個故事可以看出婆婆是個怎樣的人？', 'What does the story show about Grandma?', '樂於分享|十分懶惰|常常發脾氣|非常膽小'],
  ]),
  ...passage('c-p4-story', 4, '閱讀理解：重用', 'Reading: reuse', '學校最近推行「自備餐盒日」。起初不少同學嫌麻煩，認為用即棄餐盒方便得多。後來老師帶大家點算垃圾，才發現一天午飯便丟掉了三大袋飯盒。從此，大家寧願多花幾分鐘清洗餐盒，也不想讓堆填區再添負擔。', [
    ['起初同學為甚麼不想自備餐盒？', 'Why did pupils dislike the idea at first?', '覺得麻煩|餐盒太貴|老師不准|飯菜不好吃'], ['甚麼事令同學改變了想法？', 'What changed their minds?', '點算垃圾|看了電影|得到獎品|天氣轉熱'], ['文中「添負擔」的意思是甚麼？', 'What does 添負擔 mean here?', '增加壓力|增加樂趣|減少工作|節省金錢'], ['這篇短文主要想說明甚麼？', 'What is the main point?', '減少即棄餐具|午飯要定時|垃圾要分類出售|要多做運動'],
    ['是誰帶大家點算垃圾？', 'Who counted the rubbish with the pupils?', '老師|校長|家長|清潔工人'], ['文中「寧願」一詞表示同學怎樣？', 'What does 寧願 show about the pupils?', '經比較後作出選擇|被迫無奈地服從|一點也不在乎|仍然覺得不公平'],
  ]),
  ...passage('c-p5-story', 5, '閱讀理解：籠中鳥', 'Reading: the caged bird', '外公養了一隻畫眉。每天清晨，他提着鳥籠到公園，讓牠曬曬太陽。我起初覺得牠的叫聲十分動聽，後來才留意到，每當麻雀從頭上掠過，牠便不停地撞向籠邊。那一刻，我忽然不敢肯定，牠是在唱歌，還是在呼喚。', [
    ['外公每天清晨做甚麼？', 'What did Grandpa do each morning?', '帶鳥到公園|到市場買鳥|清洗鳥籠後睡覺|放走畫眉'], ['畫眉看見麻雀飛過時有甚麼反應？', 'What did the bird do when sparrows passed?', '不停撞向籠邊|安靜地睡覺|低頭吃飼料|躲在角落'], ['最後一句表現了「我」怎樣的心情？', 'How does the writer feel in the last line?', '疑惑和同情|興奮和自豪|憤怒和害怕|輕鬆和滿足'], ['畫眉撞向籠邊，可能表示牠渴望甚麼？', 'What might the bird long for?', '自由|食物|睡眠|掌聲'],
    ['「我」起初覺得畫眉的叫聲怎樣？', 'What did the writer first think of the song?', '十分動聽|非常刺耳|有氣無力|毫不特別'], ['「忽然不敢肯定」表示「我」的想法怎樣了？', 'What does the sudden doubt show?', '開始改變|沒有不同|更加堅定|完全忘記'],
  ]),
  ...passage('c-p6-speech', 6, '閱讀理解：畢業前夕', 'Reading: before graduation', '畢業禮前一天，我仍背不熟講辭。班主任沒有催我，只陪我在空蕩蕩的禮堂裏走了一圈，指着最後一排說：「你只要讓坐在那裏的人聽清楚便行了。」第二天，我望着最後一排，一字一句地說下去，竟忘了自己原本有多害怕。', [
    ['「我」在畢業禮前一天遇到甚麼困難？', 'What was the problem?', '講辭背不熟|找不到禮堂|忘了帶禮物|和同學吵架'], ['班主任用甚麼方法幫助「我」？', 'How did the teacher help?', '給「我」一個清晰而簡單的目標|替「我」上台演講|嚴厲催促「我」背誦|叫「我」放棄演講'], ['「空蕩蕩」形容禮堂怎樣？', 'What does 空蕩蕩 describe?', '沒有甚麼人和東西|十分擠擁|非常吵鬧|光線昏暗'], ['第二天「我」的表現怎樣？', 'How did the speech go?', '專心地完成了演講|因害怕而中途停下|沒有出席|只看着講稿不作聲'],
    ['班主任叫「我」讓哪裏的人聽清楚？', 'Who did the teacher ask the writer to reach?', '最後一排|第一排|台側|禮堂門外'], ['這篇文章主要帶出甚麼道理？', 'What is the lesson?', '專注於眼前目標可減少恐懼|背書越快越好|上台不必準備|害怕便應該放棄'],
  ]),

  pick('c-k2-bugs', -1, 'cn-word', '認識小昆蟲和小動物', 'Little creatures', '看看圖畫，想想牠叫甚麼。=Look at the picture and think of its name.',
    [['🐝', '蜜蜂'], ['🦋', '蝴蝶'], ['🐜', '螞蟻'], ['🕷️', '蜘蛛'], ['🦟', '蚊子'], ['🐌', '蝸牛'], ['🐛', '毛蟲'], ['🐞', '甲蟲']]
      .map(([e, w], i, all) => ask(`${e} 是甚麼？`, `What is ${e}?`, [w, ...[1, 3, 5].map((k) => all[(i + k) % all.length][1])].join('|')))),
  pick('c-p1-sound', 1, 'cn-word', '象聲詞', 'Sound words', '在心裏學一學那種聲音。=Make the sound in your head.', [
    sound('小狗＿＿地叫。', '汪汪|喵喵|呱呱|喔喔'), sound('小貓＿＿地叫。', '喵喵|汪汪|咩咩|噹噹'), sound('青蛙＿＿地叫。', '呱呱|咩咩|喔喔|汪汪'), sound('公雞＿＿地啼。', '喔喔|呱呱|喵喵|沙沙'),
    sound('小羊＿＿地叫。', '咩咩|汪汪|喔喔|砰砰'), sound('小鳥在樹上＿＿地唱歌。', '吱吱|汪汪|咩咩|砰砰'), sound('上課鐘＿＿地響了。', '噹噹|呱呱|咩咩|喵喵'), sound('風吹過樹葉，＿＿作響。', '沙沙|喔喔|汪汪|咩咩'),
  ]),
  ...passage('c-p3-poem', 3, '古詩：春曉', 'A classical poem', '《春曉》孟浩然\n春眠不覺曉，處處聞啼鳥。\n夜來風雨聲，花落知多少。', [
    ['詩中描寫的是哪一個季節？', 'Which season is it?', '春天|夏天|秋天|冬天'], ['詩人醒來時聽到甚麼？', 'What did the poet hear on waking?', '鳥叫聲|鐘聲|狗吠聲|讀書聲'], ['「不覺曉」的意思是甚麼？', 'What does 不覺曉 mean?', '不知不覺天已亮了|整晚沒有睡覺|不喜歡早上|忘記了回家'],
    ['昨夜的天氣怎樣？', 'What was the weather last night?', '颳風下雨|風和日麗|大雪紛飛|炎熱無風'], ['「花落知多少」流露了詩人怎樣的心情？', 'What feeling does the last line show?', '對落花的關心和惋惜|對鳥兒的害怕|對工作的不滿|對遠行的期待'], ['這首詩每句有多少個字？', 'How many characters are in each line?', '五個|四個|六個|七個'],
  ]),
  order('c-p4-paraorder', 4, [
    '出門前，媽媽提醒我帶雨傘。 走到半路，天上忽然下起大雨。 我連忙打開雨傘擋雨。 回到學校時，我的衣服一點也沒有濕。',
    '星期六早上，我們一家出發去郊遊。 到了郊野公園，我們沿着小徑登山。 走到山頂後，大家坐下來吃午餐。 傍晚，我們才依依不捨地下山回家。',
    '小明在操場上拾到一個錢包。 他打開看看，裏面有一張學生證。 於是，他把錢包交給老師。 失主領回錢包後，連聲向他道謝。',
  ]),
  order('c-p6-paraorder', 6, [
    '起初，我對游泳十分害怕，連把頭放進水裏也不敢。 後來，在教練耐心指導下，我慢慢學會了閉氣。 經過幾個月練習，我已能游畢全程。 如今回想起來，幸好當天沒有放棄。',
    '不少人以為浪費食物只是小事。 事實上，香港每天都有大量廚餘送往堆填區。 堆填區的空間有限，終有一天會飽和。 因此，我們應由吃多少、取多少做起。',
    '比賽開始時，我隊一直落後。 中場休息時，教練着我們多傳球、少單打。 下半場我們依照指示合作，分數漸漸追近。 最後一刻，我們終於反敗為勝。',
  ]),
  pick('c-p4-rewrite', 4, 'cn-sent', '把字句和被字句', 'Changing the sentence pattern', '意思要和原句一樣，看清楚誰做了甚麼。=Keep the same meaning. Check who did what.', [
    ...[['弟弟打破了花瓶。', '花瓶被弟弟打破了。', '弟弟被花瓶打破了。|花瓶把弟弟打破了。|花瓶打破了弟弟。'], ['大風吹倒了小樹。', '小樹被大風吹倒了。', '大風被小樹吹倒了。|小樹把大風吹倒了。|小樹吹倒了大風。'],
      ['哥哥吃光了餅乾。', '餅乾被哥哥吃光了。', '哥哥被餅乾吃光了。|餅乾把哥哥吃光了。|餅乾吃光了哥哥。']]
      .map(([s, right, wrong]) => rewrite(s, '哪一句是正確的「被」字句？', 'Which is the correct 被 sentence?', `${right}|${wrong}`)),
    ...[['雨水淋濕了我的書包。', '雨水把我的書包淋濕了。', '我的書包把雨水淋濕了。|雨水被我的書包淋濕了。|我把雨水的書包淋濕了。'], ['妹妹收拾好玩具。', '妹妹把玩具收拾好。', '玩具把妹妹收拾好。|妹妹被玩具收拾好。|玩具把好妹妹收拾。'],
      ['同學們打掃乾淨了課室。', '同學們把課室打掃乾淨了。', '課室把同學們打掃乾淨了。|同學們被課室打掃乾淨了。|課室同學們把打掃乾淨了。']]
      .map(([s, right, wrong]) => rewrite(s, '哪一句是正確的「把」字句？', 'Which is the correct 把 sentence?', `${right}|${wrong}`)),
  ]),
  pick('c-p6-rewrite', 6, 'cn-sent', '轉述句和反問句', 'Reported speech and rhetorical questions', '轉述時要改代詞；反問句的意思和原句要一致。=Change the pronouns in reported speech. A rhetorical question must keep the meaning.', [
    ...[['爸爸對我說：「我明天帶你去看展覽。」', '爸爸對我說，他明天帶我去看展覽。', '爸爸對我說，我明天帶你去看展覽。|爸爸對我說，他明天帶你去看展覽。|爸爸對他說，我明天帶他去看展覽。'],
      ['老師對小芬說：「你的作文寫得很好。」', '老師對小芬說，她的作文寫得很好。', '老師對小芬說，你的作文寫得很好。|老師對小芬說，我的作文寫得很好。|小芬對老師說，她的作文寫得很好。'],
      ['哥哥對媽媽說：「我會照顧弟弟。」', '哥哥對媽媽說，他會照顧弟弟。', '哥哥對媽媽說，我會照顧弟弟。|哥哥對媽媽說，她會照顧弟弟。|媽媽對哥哥說，他會照顧弟弟。']]
      .map(([s, right, wrong]) => rewrite(s, '哪一句是正確的轉述句？', 'Which is the correct reported sentence?', `${right}|${wrong}`)),
    ...[['我們應該珍惜食水。', '難道我們不應該珍惜食水嗎？', '難道我們應該珍惜食水嗎？|我們應該珍惜食水嗎？也許不必。|難道我們不可以浪費食水嗎？'], ['這麼美的景色不能不令人讚歎。', '這麼美的景色，怎能不令人讚歎呢？', '這麼美的景色，怎能令人讚歎呢？|這麼美的景色，為甚麼要讚歎呢？|這麼美的景色，難道令人失望嗎？']]
      .map(([s, right, wrong]) => rewrite(s, '哪一句反問句的意思和原句相同？', 'Which rhetorical question keeps the meaning?', `${right}|${wrong}`)),
  ]),
  pick('c-k1-weather', -2, 'cn-word', '天氣', 'The weather', '看看圖畫，天氣是怎樣的？=Look at the picture. What is the weather like?',
    [['☀️', '晴天'], ['🌧️', '雨天'], ['☁️', '陰天'], ['🌬️', '大風'], ['❄️', '下雪']]
      .map(([e, w], i, all) => ask(`${e} 是甚麼天氣？`, `What is the weather? ${e}`, [w, ...[1, 2, 3].map((k) => all[(i + k) % all.length][1])].join('|')))),
  pick('c-k1-daytime', -2, 'cn-word', '早上、中午、晚上', 'Times of day', '想一想你甚麼時候做這件事。=Think about when you do it.', [
    ask('🌅 太陽剛剛升起，是甚麼時候？', 'The sun has just come up. What time of day is it?', '早上|中午|晚上'), ask('🌙 天黑了，看見月亮，是甚麼時候？', 'It is dark and the moon is out. What time of day is it?', '晚上|早上|中午'),
    ask('🍱 吃午飯的時候是甚麼時候？', 'When do we eat lunch?', '中午|早上|晚上'), ask('⏰ 起牀上學是甚麼時候？', 'When do we get up for school?', '早上|中午|晚上'),
    ask('🛌 睡覺前聽故事是甚麼時候？', 'When do we hear a bedtime story?', '晚上|早上|中午'),
  ]),
  ...passage('c-p2-idiom-story', 2, '成語故事：鑿壁借光', 'An old story: borrowing light', '古時候，有個叫匡衡的孩子很喜歡讀書，可是家裏窮，晚上沒有錢點燈。他發現鄰居家的燈光很亮，便在牆上開了一個小洞，讓光線照過來。匡衡借着這一點光，每晚用心讀書，長大後成了很有學問的人。', [
    ['匡衡晚上為甚麼沒有燈？', 'Why had Kuang Heng no lamp at night?', '家裏貧窮|他怕光|家人不准|天氣太熱'], ['他在哪裏開了一個小洞？', 'Where did he make a small hole?', '牆上|屋頂|地上|窗簾上'], ['光線是從哪裏來的？', 'Where did the light come from?', '鄰居家|月亮|街燈|學校'],
    ['匡衡長大後怎樣？', 'What was he like when he grew up?', '很有學問|很有氣力|很會做飯|很愛睡覺'], ['這個故事讚賞匡衡甚麼？', 'What does the story praise?', '勤奮好學|喜歡玩耍|善於唱歌|跑得很快'],
  ]),
  pick('c-p5-wordsense', 5, 'cn-word', '詞義辨析', 'Choosing between close words', '把每個詞放進句子裏讀一次。=Read the sentence with each word in it.', [
    blank('站在山頂上，整個維港的景色＿＿眼前。', '呈現|表現|出現過|展覽'), blank('爸爸做事很＿＿，每個細節都檢查清楚。', '仔細|詳盡|精緻|細小'),
    blank('經過大家的努力，問題終於得到＿＿。', '解決|解釋|解散|了解'), blank('圖書館裏要＿＿安靜，以免打擾別人。', '保持|保存|保護|保證'),
    blank('老師＿＿我們多閱讀課外書。', '鼓勵|鼓掌|獎勵|勉強'), blank('這次旅行給我留下了深刻的＿＿。', '印象|想像|現象|形象'),
    blank('他雖然失敗了，但沒有＿＿。', '氣餒|氣憤|氣派|氣味'), blank('天氣突然轉涼，媽媽＿＿我要多穿衣服。', '叮囑|囑託|委託|請教'),
  ]),
  ...passage('c-p5-trip', 5, '閱讀理解：登山頂', 'Reading: a trip to the Peak', '星期六清晨，我和表哥乘纜車到太平山頂。車廂沿着陡峭的路軌慢慢上升，兩旁的樓房彷彿都傾斜了，我緊張得握住扶手。到了山頂，薄霧仍未散去，我不免有些失望。我們沿着小路走了半圈，陽光忽然穿過雲層，維港和九龍的高樓一下子清晰起來。表哥笑着說：「幸好沒有急着下山。」', [
    ['他們乘甚麼上山頂？', 'How did they go up the Peak?', '纜車|巴士|地鐵|渡輪'], ['樓房「彷彿都傾斜了」是因為甚麼？', 'Why did the buildings seem to lean?', '纜車沿陡坡上升|樓房快要倒塌|那天刮大風|「我」閉着眼睛'], ['剛到山頂時「我」有甚麼感受？', 'How did the writer feel on arriving?', '失望|自豪|憤怒|害怕'],
    ['景色甚麼時候清晰起來？', 'When did the view become clear?', '陽光穿過雲層後|剛下纜車時|下山以後|天黑以後'], ['表哥的話表示甚麼？', 'What does the cousin mean?', '耐心等一會是值得的|下次不要再來|纜車走得太慢|應該早點回家'],
  ]),
  ...passage('c-p6-roof', 6, '閱讀理解：天台上的綠色', 'Reading: green roofs', '不少城市開始在天台栽種植物。泥土和植物能阻擋部分陽光，使頂層室內較為清涼，從而減少開冷氣的需要。下雨時，綠化天台可暫時留住一些雨水，減輕排水渠的壓力。不過，天台綠化並非處處可行：樓宇結構必須承受得起泥土和水的重量，日後亦要有人定期打理。因此，動工之前應先請專業人士評估。', [
    ['綠化天台怎樣令頂層較清涼？', 'How does a green roof cool the top floor?', '阻擋部分陽光|製造冷風|反射雨水|增加窗戶'], ['下雨時綠化天台有甚麼作用？', 'What does it do when it rains?', '暫時留住雨水|令雨停止|把雨水變成食水|阻止颱風'], ['下列哪一項是文中提到的限制？', 'Which limit does the text mention?', '樓宇要承受得起重量|植物一定不能開花|只限郊區樓宇|每天要更換泥土'],
    ['作者建議動工前做甚麼？', 'What should be done before starting?', '請專業人士評估|先買冷氣機|拆除排水渠|通知全港市民'], ['本文的寫作手法以甚麼為主？', 'What kind of writing is this mainly?', '說明|抒情|記敘人物|詩歌'],
  ]),
  pick('c-p1-parts', 1, 'cn-char', '部件組合', 'Putting parts together', '把兩個部件合起來寫一寫。=Write the two parts together.', [
    part('亻 ＋ 立 ＝ ？', '位|住|倍|信'),
    part('氵 ＋ 青 ＝ ？', '清|情|晴|請'),
    part('扌 ＋ 丁 ＝ ？', '打|釘|訂|燈'),
    part('犭 ＋ 句 ＝ ？', '狗|夠|拘|駒'),
    part('忄 ＋ 白 ＝ ？', '怕|拍|伯|泊'),
    part('女 ＋ 子 ＝ ？', '好|妙|姓|如'),
    part('日 ＋ 月 ＝ ？', '明|朋|晶|昌'),
    part('木 ＋ 木 ＝ ？', '林|森|相|村'),
  ]),
  pick('c-p2-pictograph', 2, 'cn-char', '象形字', 'Characters drawn from pictures', '想一想這個字最初像甚麼。=Think what the character first looked like.', [
    plain('哪一個字最初是按太陽的形狀造的？', '日|月|目|白'),
    plain('哪一個字最初像一座有三個山峯的山？', '山|上|出|土'),
    plain('哪一個字最初像流動的水？', '水|火|木|小'),
    plain('哪一個字最初像一棵樹？', '木|本|大|米'),
    plain('哪一個字最初像一隻眼睛？', '目|日|口|耳'),
    plain('哪一個字最初像彎彎的月亮？', '月|石|舟|用'),
    plain('哪一個字最初像燃燒的火焰？', '火|水|人|大'),
  ]),
  pick('c-p3-choose', 3, 'cn-word', '選詞填充', 'Choosing the right word', '把詞語放進句子裏讀一次。=Read the sentence with each word in it.', [
    blank('大家都很忙，請你不要再給我們添＿＿了。', '麻煩|可惜|精彩|欣賞'),
    blank('這場表演十分＿＿，同學們看得目不轉睛。', '精彩|麻煩|打算|堆積'),
    blank('明天是假期，爸爸＿＿帶我們去郊外。', '打算|打掃|打擾|打開'),
    blank('弟弟誠懇地＿＿我出席他的表演。', '邀請|請假|舉行|欣賞'),
    blank('學校下星期＿＿運動會。', '舉行|舉手|進步|行走'),
    blank('這麼好看的花被人摘掉，真是＿＿。', '可惜|可愛|可以|可能'),
    blank('書桌上＿＿了很多舊報紙。', '堆積|堆沙|積極|集合'),
  ]),
  pick('c-p5-connect', 5, 'cn-sent', '進階關聯詞', 'Linking words for upper primary', '先分清是因果、轉折、假設還是遞進。=Decide if it shows cause, contrast, condition or addition.', [
    blank('＿＿天氣多惡劣，郵差叔叔＿＿按時送信。', '無論……都|雖然……所以|因為……但是|如果……卻'),
    blank('他＿＿沒有氣餒，＿＿更加努力練習。', '不但……反而|因為……所以|只要……就|與其……不如'),
    blank('＿＿坐着空想，＿＿動手試一試。', '與其……不如|雖然……但是|不但……而且|因為……所以'),
    blank('＿＿大家肯合作，問題＿＿能解決。', '只要……就|即使……也|雖然……卻|不是……而是'),
    blank('＿＿明天下大雨，比賽＿＿會照常舉行。', '即使……也|只要……就|因為……所以|不但……而且'),
    blank('這＿＿是他一個人的責任，＿＿是我們全組的責任。', '不是……而是|一邊……一邊|因為……所以|雖然……但是'),
  ]),
];
