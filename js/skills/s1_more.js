// More Secondary 1 Chinese and English: reading, grammar, word use and listening. All written for this site.

import { bi } from '../util.js';
import { Q, itemSkill, readSkill } from './lang.js';
import { C, fill } from './en_util.js';

const gram = (rows) => rows.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) }));

const PP = [
  ['I ___ my homework, so I can watch TV now.', 'have finished', 'was finishing|am finishing|had been finishing', 1], ['She ___ to Japan twice.', 'has been', 'was being|is going|have been', 1],
  ['We ___ the museum last Sunday.', 'visited', 'have visited|has visited|are visiting', 1], ['___ you ever eaten snake soup?', 'Have', 'Did|Are|Has', 1],
  ['He ___ here since 2020.', 'has lived', 'lived|is living|was living', 2], ['They ___ each other for five years.', 'have known', 'are knowing|knew about|have been knew', 2],
  ['My uncle ___ to Hong Kong two days ago.', 'came back', 'has come back|have come back|was coming back', 2], ['I ___ not seen Amy yet today.', 'have', 'did|am|has', 2],
  ['The train ___ already left.', 'has', 'have|is|did', 1], ['When ___ you buy that bag?', 'did', 'have|has|were', 2],
  ['So far, we ___ three chapters.', 'have read', 'are reading|had reading|were reading', 3], ['It is the best film I ___.', 'have ever seen', 'did ever see|am ever seeing|ever have saw', 3],
];
const PREP = [
  ['The meeting is ___ Monday morning.', 'on', 'in|at|by', 1], ['School starts ___ eight o\'clock.', 'at', 'on|in|to', 1], ['My birthday is ___ August.', 'in', 'on|at|of', 1], ['She is good ___ drawing.', 'at', 'in|on|for', 1],
  ['We are interested ___ science.', 'in', 'on|at|for', 2], ['He is afraid ___ the dark.', 'of', 'at|with|from', 2], ['The library is ___ the bank and the post office.', 'between', 'among|beside|through', 2], ['I have been waiting ___ twenty minutes.', 'for', 'since|during|from', 2],
  ['Please look ___ your little brother while I cook.', 'after', 'at|for|into', 2], ['The cat jumped ___ the wall into the garden.', 'over', 'under|between|among', 1], ['We arrived ___ the airport early.', 'at', 'to|on|for', 3], ['This box is full ___ old photos.', 'of', 'with|by|from', 3],
];
const CON = [
  ['I was tired, ___ I went to bed early.', 'so', 'because|but|or', 1], ['He did not join us ___ he was ill.', 'because', 'so|but|or', 1], ['She is small ___ very strong.', 'but', 'so|because|or', 1], ['Hurry up, ___ you will be late.', 'or', 'and|so|but', 1],
  ['___ it was raining, they played football.', 'Although', 'Because|So|Unless', 2], ['You cannot go out ___ you finish your work.', 'until', 'because|so|while', 2], ['___ you study hard, you will not pass.', 'Unless', 'Although|Because|Since', 3], ['The soup was ___ hot that I could not drink it.', 'so', 'too|very|such', 2],
  ['We stayed indoors ___ the weather was bad.', 'since', 'unless|although|until', 2], ['___ his hard work, he did not win.', 'Despite', 'Although|However|Because', 3], ['The bus was late. ___, we arrived on time.', 'However', 'Because|Although|Unless', 3], ['I will call you ___ I get home.', 'when', 'although|unless|despite', 1],
];
const WF = [
  ['Please drive ___. (care)', 'carefully', 'careful|care|careless', 1], ['The film was very ___. (interest)', 'interesting', 'interested|interest|interestingly', 1], ['We were ___ to hear the news. (surprise)', 'surprised', 'surprising|surprise|surprisingly', 2], ['Health is more important than ___. (wealthy)', 'wealth', 'wealthy|wealthier|wealthily', 2],
  ['She sang ___ at the concert. (beautiful)', 'beautifully', 'beautiful|beauty|beautify', 1], ['His ___ made his parents proud. (succeed)', 'success', 'succeed|successful|successfully', 2], ['The roads are ___ in typhoons. (danger)', 'dangerous', 'danger|dangerously|endanger', 1], ['We had a long ___ about the plan. (discuss)', 'discussion', 'discuss|discussing|discussed', 2],
  ['It is ___ to lift this box alone. (possible)', 'impossible', 'possibly|possibility|possibling', 3], ['He is a famous ___. (science)', 'scientist', 'science|scientific|sciences', 1], ['Thank you for your ___. (kind)', 'kindness', 'kindly|kinder|unkind', 2], ['The children played ___ in the park. (happy)', 'happily', 'happy|happiness|happier', 1],
];

const enListen = [
  ['Attention, please. The school sports day has been moved from Friday to next Tuesday because heavy rain is expected. It will still be held at the Wan Chai Sports Ground. Students should arrive by half past eight.', [
    ['When is the sports day now?', 'Next Tuesday', 'This Friday|Next Friday|This Tuesday'], ['Why was it moved?', 'Heavy rain is expected', 'The ground is closed|There is an exam|The weather is too hot'], ['What time should students arrive?', '8:30', '8:00|9:30|7:30'],
  ]],
  ['Good morning. I am calling about the volunteer work at the food bank. We need helpers on Saturday from two to five in the afternoon. You will pack rice and tinned food into bags. Please wear covered shoes.', [
    ['Where is the volunteer work?', 'At a food bank', 'At a library|At a hospital|At a beach'], ['How long is the work?', 'Three hours', 'Two hours|Five hours|All day'], ['What must helpers wear?', 'Covered shoes', 'A school uniform|A red cap|Sandals'],
  ]],
  ['Mia says she wanted to join the drama club, but it meets at the same time as her piano lesson. Instead, she has signed up for the photography club, which meets on Thursdays. Her father is lending her his old camera.', [
    ['Why can Mia not join the drama club?', 'It clashes with her piano lesson', 'It is already full|She is too shy|It costs too much'], ['Which club has she joined?', 'Photography', 'Drama|Music|Chess'], ['Who is lending her a camera?', 'Her father', 'Her teacher|Her mother|A classmate'],
  ]],
  ['Welcome to the Science Museum. The robot show begins at eleven on the second floor. Photographs are allowed, but please turn off the flash. Food and drinks may only be taken in the café on the ground floor.', [
    ['Where is the robot show?', 'On the second floor', 'On the ground floor|In the café|Outside the museum'], ['What must visitors do when taking photos?', 'Turn off the flash', 'Pay a fee|Ask a guard|Stand in a queue'], ['Where can visitors eat?', 'In the café', 'At the robot show|On any floor|In the gift shop'],
  ]],
];

const READ = [
  { title: 'A Message from the Past', text: 'When workers repaired the roof of our old school hall, they found a tin box. Inside were a few photographs, a bus ticket and a letter written by a Secondary 1 student in 1975. She described walking forty minutes to school and sharing one textbook with her desk mate. At the end she asked, "Do you still have to queue for water in summer?" Our class decided to write a reply and put it in a new box, together with a photograph of ourselves.', qs: [
    ['Where was the tin box found?', 'In the roof of the school hall', 'Under a desk in a classroom|In the library cupboard|Behind the school gate', 1], ['Who wrote the letter?', 'A student in 1975', 'A worker repairing the roof|A former school principal|A bus driver in the area', 2],
    ['What does the letter suggest about school life then?', 'It was harder than it is now', 'It was easier than it is now|Students never had any books|Nobody walked to school', 3], ['What did the class decide to do?', 'Write a reply for the future', 'Send the box to a museum|Throw the old things away|Repair the roof themselves', 1],
  ] },
  { title: 'Screens at Bedtime', text: 'Many students use their phones in bed. The light from the screen can make the brain think it is still daytime, so it becomes harder to fall asleep. Messages and games also keep the mind busy. Some families now leave all phones in the living room after nine o\'clock. Chloe, aged twelve, tried this for two weeks. "I was annoyed at first," she said, "but now I wake up before my alarm."', qs: [
    ['What is one effect of screen light?', 'It makes falling asleep harder', 'It helps the eyes to rest well|It makes the room too warm|It wakes the whole family', 1], ['What do some families do after nine?', 'Leave phones in the living room', 'Turn off all the lights at once|Play games together in bed|Buy a new alarm clock', 1],
    ['How did Chloe feel at the start?', 'Annoyed', 'Delighted|Frightened|Proud', 2], ['Why does the writer mention Chloe?', 'To show that the idea can work', 'To show that phones are cheap|To say that alarms are useless|To complain about her family', 3],
  ] },
];

export const S1_MORE_ENGLISH = [
  itemSkill({ id: 'en-s1-perfect', grade: 7, strand: 'en-gram', tag: 'tense-mix', name: bi('現在完成式與過去式', 'Present perfect and simple past'),
    hint: bi('有明確過去時間用過去式；與現在有關用 have / has + 過去分詞。', 'A finished past time takes the simple past. A link with now takes have or has plus the past participle.'), items: gram(PP) }),
  itemSkill({ id: 'en-s1-prep', grade: 7, strand: 'en-gram', tag: 'preposition-mix', name: bi('介詞', 'Prepositions'),
    hint: bi('留意時間、地點和固定搭配。', 'Think about time, place and fixed pairs of words.'), items: gram(PREP) }),
  itemSkill({ id: 'en-s1-connect', grade: 7, strand: 'en-gram', tag: 'connective-mix', name: bi('連接詞', 'Linking words'),
    hint: bi('先弄清兩部分是因果、轉折還是條件。', 'Decide whether the two parts show a reason, a contrast or a condition.'), items: gram(CON) }),
  itemSkill({ id: 'en-s1-wordform', grade: 7, strand: 'en-vocab', tag: 'word-form-mix', name: bi('詞形變化', 'Word forms'),
    hint: bi('看看空格需要名詞、形容詞還是副詞。', 'Work out whether the gap needs a noun, an adjective or an adverb.'), items: gram(WF) }),
  itemSkill({ id: 'en-s1-listen', grade: 7, strand: 'en-listen', tag: 'listening-context', secs: 60, name: bi('聆聽短訊息', 'Listen to a short message'),
    hint: bi('留意時間、地點和改變了的安排。', 'Listen for times, places and any change of plan.'),
    items: enListen.flatMap(([script, qs]) => qs.map(([q, a, w]) => Q(q, a, w, 2, { p: script, lo: true, listen: { lang: 'en', text: `${script} ${q}` }, e: bi(`聽力原文：${script}`, `What was said: ${script}`) }))) }),
];
export const S1_MORE_READING = READ;

const zhRead = [
  ['父親的舊單車', `父親有一輛舊單車，車身的油漆早已剝落，鈴聲也變得沙啞。我多次勸他換一輛新的，他總是笑笑，說「還能走」。
上星期整理舊照片，我看見一張相片：年輕的父親推着那輛單車，後座坐着一個哭得滿臉通紅的小孩。母親說，那天我發高燒，半夜叫不到車，父親就是這樣推着我跑到醫院。
第二天，我默默拿起抹布，把單車擦了一遍。`, [
    ['作者起初對舊單車有甚麼看法？', '認為應該換掉', '認為十分珍貴|認為可以賣錢|認為不應使用', 1], ['相片中哭着的小孩是誰？', '作者', '作者的父親|作者的弟弟|鄰居的孩子', 2],
    ['父親不願換車，最可能的原因是甚麼？', '單車盛載着重要回憶', '新單車的價錢太高|他不懂得騎新單車|舊單車走得比較快', 3], ['作者擦單車的行動反映了甚麼？', '對父親的體會和感激', '想盡快把單車賣掉|被母親責備後不滿|打算自己學騎單車', 3],
  ]],
  ['塑膠餐具', `香港每天棄置大量塑膠餐具，其中不少只用了十多分鐘。塑膠在自然環境中很難分解，會碎成微粒，流入海洋，再被魚類吞下。
要減少這些垃圾，並不困難。外出時帶備自己的餐具，點外賣時說一聲「不用餐具」，都是簡單的做法。一個人的力量雖小，但全港市民一起做，效果便十分可觀。`, [
    ['本文主要想帶出甚麼？', '市民應減少使用塑膠餐具', '魚類喜歡吞食塑膠微粒|外賣食物並不合乎衞生|香港的海洋比從前乾淨', 2], ['塑膠流入海洋前會怎樣？', '碎成微粒', '完全分解|變成泥土|浮上天空', 1],
    ['下列哪一項是作者建議的做法？', '自備餐具', '停止外出用膳|把餐具丟進大海|改用更多膠袋', 1], ['「效果便十分可觀」中「可觀」的意思是甚麼？', '成效很大', '值得觀看|可以看見|十分好看', 2],
  ]],
  ['第一次做義工', `暑假時，我到老人中心做義工。起初我以為工作很簡單，不過是派派飯、掃掃地。
那天，陳婆婆拉着我的手，把同一個故事說了三遍。我有點不耐煩，卻見她說到兒子時，眼睛亮了起來。社工告訴我，她的兒子移居外國，已多年沒有回來。
離開時，我跟婆婆說：「下星期我再來聽你講。」`, [
    ['作者起初認為義工工作怎樣？', '十分簡單', '非常辛苦|很有意義|相當危險', 1], ['陳婆婆說故事時，作者最初有何感受？', '不耐煩', '很感動|很害怕|很羨慕', 1],
    ['陳婆婆重複說故事，最可能是因為甚麼？', '掛念兒子，渴望有人傾聽', '想考驗作者的記性|不喜歡中心的飯菜|希望社工送她回家', 3], ['結尾一句顯示作者有甚麼改變？', '學會關心和聆聽別人', '決定不再做義工|想移居外國生活|打算學習寫故事', 3],
  ]],
];

const WORDS = [
  ['面對困難，他沒有退縮，反而＿＿＿地繼續嘗試。', '鍥而不捨', '半途而廢|漫不經心|得過且過', 1], ['圖書館內要保持安靜，不可＿＿＿。', '大聲喧嘩', '全神貫注|專心致志|默默耕耘', 1], ['他做事＿＿＿，常常只做了一半便放下。', '虎頭蛇尾', '一絲不苟|持之以恆|有條不紊', 2], ['聽到這個好消息，全家人都＿＿＿。', '喜出望外', '垂頭喪氣|愁眉苦臉|怒氣沖沖', 1],
  ['姐姐的房間收拾得＿＿＿，每樣東西都放在固定位置。', '井井有條', '亂七八糟|七零八落|雜亂無章', 1], ['比賽前，隊員都＿＿＿，期望取得佳績。', '摩拳擦掌', '無精打采|心灰意冷|按兵不動', 2], ['這道題目看似複雜，其實答案＿＿＿。', '顯而易見', '深不可測|撲朔迷離|莫名其妙', 2], ['老師的一番話令我＿＿＿，決定改過。', '恍然大悟', '無動於衷|一頭霧水|置若罔聞', 2],
  ['山上的風景美得＿＿＿，令人不願離開。', '目不暇給', '目不識丁|目中無人|目瞪口呆', 3], ['我們做實驗時必須＿＿＿，不能有半點馬虎。', '一絲不苟', '敷衍了事|掉以輕心|粗枝大葉', 1], ['他對朋友的意見總是＿＿＿，毫不理會。', '置若罔聞', '洗耳恭聽|從善如流|虛心受教', 3], ['颱風過後，街道上的樹木＿＿＿。', '東歪西倒', '欣欣向榮|鬱鬱葱葱|生機勃勃', 2],
];
const LINK = [
  ['＿＿＿天氣惡劣，比賽＿＿＿照常舉行。', '儘管……仍然', '因為……所以|如果……就|不但……而且', 1], ['他＿＿＿會彈鋼琴，＿＿＿會拉小提琴。', '不但……而且', '雖然……但是|因為……所以|與其……不如', 1], ['＿＿＿你肯努力，＿＿＿一定會進步。', '只要……就', '雖然……卻|不是……而是|即使……也', 1], ['＿＿＿坐着空想，＿＿＿動手嘗試。', '與其……不如', '不但……還|因為……因此|除非……否則', 2],
  ['＿＿＿遇到再大的困難，我＿＿＿不會放棄。', '即使……也', '只有……才|因為……所以|不是……就是', 2], ['＿＿＿親身經歷過，＿＿＿能明白其中的辛酸。', '只有……才', '儘管……還|不但……也|寧可……也不', 2], ['他遲到＿＿＿是睡過了頭，＿＿＿路上交通擠塞。', '不是……而是', '雖然……但是|只要……就|即使……也', 2], ['他＿＿＿自己吃虧，＿＿＿讓朋友受罪。', '寧可……也不', '因為……所以|不但……而且|如果……就', 3],
  ['＿＿＿帶備雨具，＿＿＿可能會淋濕。', '除非……否則', '不僅……更|由於……因此|儘管……還是', 3], ['＿＿＿連日大雨，＿＿＿山坡出現鬆土。', '由於……因此', '儘管……仍|與其……不如|不但……反而', 1], ['他受到批評後，＿＿＿沒有生氣，＿＿＿向對方道謝。', '不但……反而', '只有……才|即使……也|既然……就', 3], ['＿＿＿你已經答應了，＿＿＿應該做到。', '既然……就', '雖然……可是|不是……就是|寧可……也要', 2],
];
const zhListen = [
  ['各位同學請注意：原定於本星期五舉行的閱讀分享會，因禮堂維修，改在下星期一午膳後於圖書館舉行。參加的同學請帶備一本最近讀過的書。', [
    ['分享會改在何時舉行？', '下星期一午膳後', '本星期五放學後|下星期五早上|本星期一小息'], ['改期的原因是甚麼？', '禮堂維修', '天氣惡劣|老師請假|人數不足'], ['參加者要帶甚麼？', '一本最近讀過的書', '一篇自己寫的文章|一份午餐|一張圖書證'],
  ]],
  ['子朗對同學說：「我本來想參加足球隊，可是上次扭傷了腳，醫生叫我休息一個月。所以我先去幫忙記錄比賽成績，等康復了再下場。」', [
    ['子朗為甚麼暫時不踢球？', '腳受了傷', '功課太多|沒有球鞋|父母反對'], ['醫生叫他休息多久？', '一個月', '一星期|三天|半年'], ['子朗現在負責甚麼？', '記錄比賽成績', '擔任守門員|訓練新隊員|購買球衣'],
  ]],
  ['電台消息：受寒冷天氣影響，明早市區氣溫只有攝氏十度左右，新界再低兩三度。市民外出應多穿衣服，並留意家中長者的身體狀況。', [
    ['明早市區氣溫大約多少？', '十度', '七度|十三度|二十度'], ['哪一區比市區更冷？', '新界', '港島|九龍|離島機場'], ['消息提醒市民留意誰的身體狀況？', '長者', '嬰兒|學生|運動員'],
  ]],
];

export const S1_MORE_CHINESE = [
  readSkill({ id: 'cn-s1-read', grade: 7, strand: 'cn-read', tag: 'read-inference-miss', secs: 110, name: bi('閱讀理解（中一）', 'Reading comprehension (S1)'),
    hint: bi('先看問題，再回到文章找依據。', 'Read the question, then find the evidence in the text.'), passages: zhRead.map(([title, text, qs]) => ({ title, text, qs })) }),
  itemSkill({ id: 'cn-s1-words', grade: 7, strand: 'cn-word', tag: 'idiom-meaning-mix', secs: 45, name: bi('詞語和成語運用', 'Choosing words and idioms'),
    hint: bi('先看上下文的意思，再逐個詞語代入。', 'Read the whole sentence, then try each word in the gap.'), items: WORDS.map(([s, a, w, d]) => Q(s, a, w, d, { e: bi(`這裏應用「${a}」。`, `The right choice is “${a}”.`) })) }),
  itemSkill({ id: 'cn-s1-link', grade: 7, strand: 'cn-sent', tag: 'connective-mix', secs: 45, name: bi('關聯詞語', 'Paired linking words'),
    hint: bi('先判斷兩個分句是因果、轉折、條件還是選擇關係。', 'Decide how the two clauses relate before choosing.'), items: LINK.map(([s, a, w, d]) => Q(s, a, w, d, { e: bi(`這裏用「${a}」。`, `The right pair is “${a}”.`) })) }),
  itemSkill({ id: 'cn-s1-listen', grade: 7, strand: 'cn-listen', tag: 'listening-context', secs: 60, name: bi('聆聽短訊息', 'Listen to a short message'),
    hint: bi('留意時間、原因和人物。', 'Listen for times, reasons and people.'),
    items: zhListen.flatMap(([script, qs]) => qs.map(([q, a, w]) => Q(q, a, w, 2, { p: script, lo: true, listen: { lang: 'zh', text: `${script} ${q}` }, e: bi(`聽力原文：${script}`, `What was said: ${script}`) }))) }),
];
