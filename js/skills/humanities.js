// Primary Humanities (and kindergarten beginnings), following the learning foci for each year in the
// Curriculum Development Council's Primary Humanities documents. Every question is written for this site.
import { sortSkill, matchSkill, orderSkill, pickSkill } from './kit.js';
import { mapSkill, budgetSkill } from './humanities_tasks.js';
import { bi } from '../util.js';

const N = (zh, en) => bi(zh, en);
const S = 'hum-self', C = 'hum-society', H = 'hum-china', W = 'hum-world';
const sortAsk = '把每樣放進正確的一組。=Put each one in the right group.';
const matchAsk = '把左右配對。=Match them up.';
const orderAsk = '按先後次序點選。=Tap them in the right order.';
const think = '想想日常生活中的情況。=Think about everyday life.';
const first = '先找出最先發生的一項。=Find what happens first.';
const habits = ['好做法=Good choice', '不好的做法=Not a good choice'];

const sort = (id, grade, strand, zh, en, bins, items, ask = sortAsk) => sortSkill({ id, grade, strand, name: N(zh, en), ask, hint: think, bins, items });
const match = (id, grade, strand, zh, en, pairs, ask = matchAsk) => matchSkill({ id, grade, strand, name: N(zh, en), ask, hint: think, pairs });
const order = (id, grade, strand, zh, en, steps, ask = orderAsk) => orderSkill({ id, grade, strand, name: N(zh, en), ask, hint: first, steps });
const pick = (id, grade, strand, zh, en, items, hint = '先排除一定不對的答案。=Cross out the answers that cannot be right.') => pickSkill({ id, grade, strand, name: N(zh, en), hint, items });

export const HUMANITIES_SKILLS = [
  // K1
  match('hum-k1-self', -2, S, '我的家人', 'My family', [
    ['👨', '爸爸的爸爸=Dad’s dad', '爺爺=grandpa (paternal)'], ['👩', '爸爸的媽媽=Dad’s mum', '嫲嫲=grandma (paternal)'],
    ['👴', '媽媽的爸爸=Mum’s dad', '公公=grandpa (maternal)'], ['👵', '媽媽的媽媽=Mum’s mum', '婆婆=grandma (maternal)'],
    ['👱', '媽媽的兄弟=Mum’s brother', '舅舅=uncle (kau fu)'], ['👩‍🦰', '爸爸的姊妹=Dad’s sister', '姑姐=aunt (gu)']]),
  match('hum-k1-society', -2, C, '幫助我們的人', 'People who help us', [
    ['👩‍⚕️', '醫生=doctor', '看病=treats the sick'], ['👨‍🚒', '消防員=firefighter', '救火=puts out fires'], ['👮', '警察=police officer', '維持治安=keeps us safe'],
    ['👩‍🏫', '老師=teacher', '教導學生=teaches'], ['👨‍🍳', '廚師=chef', '煮食=cooks'], ['🚌', '司機=driver', '駕車=drives']]),
  sort('hum-k1-china', -2, H, '節日食物和活動', 'Festival food and fun', ['中秋節=Mid-Autumn', '端午節=Tuen Ng', '農曆新年=Lunar New Year'], [
    ['🥮', '月餅=mooncake', 0], ['🏮', '玩燈籠=lanterns', 0], ['🌕', '賞月=watching the moon', 0], ['🍙', '糉子=rice dumpling', 1], ['🐉', '龍舟=dragon boat', 1], ['🥁', '划龍舟打鼓=drumming on a dragon boat', 1],
    ['🧧', '利是=red packet', 2], ['🍊', '年桔=New Year kumquats', 2], ['🌸', '行年宵=New Year flower market', 2]]),
  sort('hum-k1-world', -2, W, '愛護環境', 'Looking after our world', habits, [
    ['🚮', '垃圾放進垃圾桶=putting litter in the bin', 0], ['🚰', '用完水關水龍頭=turning the tap off', 0], ['💡', '離開房間關燈=switching lights off', 0], ['♻️', '回收膠樽=recycling bottles', 0],
    ['🌷', '摘公園的花=picking park flowers', 1], ['🍬', '亂拋糖紙=dropping wrappers', 1], ['💦', '玩水浪費食水=wasting water', 1], ['📄', '紙只用一角就丟掉=binning paper barely used', 1]]),

  // K2
  sort('hum-k2-self', -1, S, '健康食物', 'Healthy food', ['多吃=Eat more', '少吃=Eat less'], [
    ['🥦', '西蘭花=broccoli', 0], ['🍎', '蘋果=apple', 0], ['🥕', '紅蘿蔔=carrot', 0], ['🍌', '香蕉=banana', 0], ['🍚', '米飯=rice', 0],
    ['🍬', '糖果=sweets', 1], ['🍟', '薯條=fries', 1], ['🥤', '汽水=soft drink', 1], ['🍩', '冬甩=doughnut', 1]]),
  sort('hum-k2-society', -1, C, '安全和危險', 'Safe or dangerous', ['安全=Safe', '危險=Dangerous'], [
    ['🚸', '拖着大人過馬路=crossing with an adult', 0], ['🚦', '看見綠燈公仔才過路=waiting for the green man', 0], ['🪑', '乘車時坐好=sitting properly on the bus', 0], ['⛑️', '踏單車戴頭盔=wearing a helmet', 0],
    ['🔥', '玩火=playing with fire', 1], ['🔌', '手指插進插座=fingers in a socket', 1], ['🏃', '在泳池邊奔跑=running by a pool', 1], ['🪟', '爬上窗邊=climbing to a window', 1]]),
  match('hum-k2-china', -1, H, '認識中國', 'Getting to know China', [
    ['🐼', '中國的國寶動物=China’s treasured animal', '大熊貓=giant panda'], ['🇨🇳', '我們的國旗=our national flag', '五星紅旗=Five-star Red Flag'],
    ['🌺', '香港區旗上的花=flower on the Hong Kong flag', '紫荊花=bauhinia'], ['🏯', '我們國家的首都=our capital city', '北京=Beijing'],
    ['🥢', '中國人吃飯常用=used for eating', '筷子=chopsticks']]),
  match('hum-k2-world', -1, W, '香港的交通工具', 'Getting around Hong Kong', [
    ['🚋', '叮叮=ding ding', '在路軌上行駛的電車=tram on rails in the street'], ['⛴️', '天星小輪=Star Ferry', '在海上航行=sails across the harbour'],
    ['🚇', '港鐵=MTR', '常在地底行駛=often runs underground'], ['✈️', '飛機=plane', '在天空飛行=flies in the sky'], ['🚌', '雙層巴士=double decker', '在馬路上分上下兩層=two floors on the road']]),

  // K3
  sort('hum-k3-self', 0, S, '自己的事自己做', 'What I can do myself', ['我可以自己做=I can do it', '要大人幫忙=Ask a grown-up'], [
    ['👟', '穿鞋=putting on shoes', 0], ['🎒', '收拾書包=packing my bag', 0], ['🧸', '收拾玩具=tidying toys', 0], ['🦷', '刷牙=brushing teeth', 0], ['👕', '穿衣服=getting dressed', 0],
    ['🔪', '用利刀切水果=cutting fruit with a sharp knife', 1], ['🔥', '開火煮食=cooking on the stove', 1], ['💊', '吃藥=taking medicine', 1], ['🪜', '爬高取物=climbing to reach things', 1]]),
  match('hum-k3-society', 0, C, '社區設施', 'Places in my neighbourhood', [
    ['📚', '圖書館=library', '借書=borrow books'], ['🏥', '醫院=hospital', '看急症=emergency care'], ['📮', '郵政局=post office', '寄信=send letters'],
    ['🛝', '遊樂場=playground', '玩耍=play'], ['🚒', '消防局=fire station', '消防車出發=fire engines leave from here'], ['🥬', '街市=wet market', '買菜=buy vegetables']]),
  order('hum-k3-china', 0, H, '一年的節日', 'Festivals through the year', [
    ['🧧', '農曆新年=Lunar New Year'], ['🌿', '清明節=Ching Ming'], ['🐉', '端午節=Tuen Ng'], ['🥮', '中秋節=Mid-Autumn'], ['⛰️', '重陽節=Chung Yeung']],
  '按一年中出現的次序點選。=Tap the festivals in the order they come in the year.'),
  sort('hum-k3-world', 0, W, '分類回收', 'Sorting recycling', ['廢紙=Paper', '塑膠=Plastic', '金屬=Metal'], [
    ['📰', '舊報紙=old newspaper', 0], ['📦', '紙箱=cardboard box', 0], ['📄', '用過的紙=used paper', 0], ['🧴', '洗頭水膠樽=shampoo bottle', 1], ['🥤', '膠飲管=plastic straw', 1], ['🛍️', '膠袋=plastic bag', 1],
    ['🥫', '汽水鋁罐=drink can', 2], ['🔩', '舊螺絲=old screw', 2], ['🗝️', '舊鎖匙=old key', 2]]),

  // P1: school life, family, green living, healthy eating, festivals, I am Chinese
  sort('hum-p1-self', 1, S, '做個盡責的小學生', 'Being a responsible pupil', habits, [
    ['🎒', '前一晚收拾書包=packing the night before', 0], ['✋', '發言前舉手=raising your hand', 0], ['⏰', '準時上學=arriving on time', 0], ['🧹', '保持課室整潔=keeping the classroom tidy', 0],
    ['🏃', '在走廊奔跑=running in the corridor', 1], ['🗣️', '老師說話時聊天=chatting while the teacher talks', 1], ['📕', '忘記做功課也不理=ignoring missed homework', 1], ['🫳', '未經同意拿別人文具=taking others’ things without asking', 1]]),
  pick('hum-p1-society', 1, C, '家庭和節日', 'Family and festivals', [
    ['哥哥和弟弟中，誰年紀較大？', 'Who is older, gor gor or dai dai?', '哥哥=Elder brother|弟弟=Younger brother|一樣大=The same age'],
    ['爸爸的姊妹應該稱呼甚麼？', 'What do we call Dad’s sister?', '姑母=Aunt (gu)|姨母=Aunt (yi)|嬸嬸=Aunt (sum)'],
    ['媽媽的姊妹應該稱呼甚麼？', 'What do we call Mum’s sister?', '姨母=Aunt (yi)|姑母=Aunt (gu)|伯母=Aunt (bak)'],
    ['聖誕節在哪一天？', 'When is Christmas Day?', '12月25日=25 December|1月1日=1 January|10月1日=1 October'],
    ['端午節常見的活動是甚麼？', 'What is a Tuen Ng activity?', '賽龍舟=Dragon boat races|賞月=Watching the moon|派利是=Giving red packets'],
    ['清明節人們通常做甚麼？', 'What do families often do at Ching Ming?', '掃墓紀念祖先=Visit and tidy ancestors’ graves|吃月餅=Eat mooncakes|放鞭炮慶祝=Set off firecrackers'],
    ['家人忙碌時，你可以怎樣做？', 'What can you do when your family is busy?', '幫忙做簡單家務=Help with simple chores|大吵大鬧=Make a big fuss|弄亂房間=Make a mess'],
    ['收到禮物時應該說甚麼？', 'What do you say when you get a present?', '多謝=Thank you|沒有=Nothing|再見=Goodbye'],
  ]),
  match('hum-p1-china', 1, H, '國家的象徵', 'Symbols of our country', [
    ['🇨🇳', '國旗=national flag', '五星紅旗=Five-star Red Flag'], ['🎵', '國歌=national anthem', '《義勇軍進行曲》=March of the Volunteers'],
    ['🏛️', '國徽上的建築=building on the national emblem', '天安門=Tiananmen'], ['🏙️', '首都=capital', '北京=Beijing'], ['📅', '國慶日=National Day', '10月1日=1 October']]),
  sort('hum-p1-world', 1, W, '綠色生活', 'Green living', ['環保=Green', '不環保=Not green'], [
    ['🛍️', '自備購物袋=bringing your own bag', 0], ['🚰', '自備水樽=carrying a water bottle', 0], ['📄', '紙張兩面使用=using both sides of paper', 0], ['🚇', '乘公共交通工具=taking public transport', 0],
    ['🥢', '經常用即棄餐具=using throwaway cutlery often', 1], ['❄️', '開冷氣又開窗=air con on with the window open', 1], ['🍱', '點太多食物吃不完=ordering food you cannot finish', 1], ['💡', '出門不關燈=leaving lights on', 1]]),

  // P2: getting along, self-management, community, outing safety, Chinese nation to Qin, HKSAR, information
  sort('hum-p2-self', 2, S, '需要和想要', 'Needs and wants', ['需要=Need', '想要=Want'], [
    ['💧', '清水=clean water', 0], ['🍚', '三餐=meals', 0], ['🏠', '住所=a home', 0], ['👕', '衣服=clothes', 0],
    ['🎮', '新遊戲機=a new game console', 1], ['🧸', '第十隻毛公仔=a tenth soft toy', 1], ['🍭', '糖果=sweets', 1], ['✨', '閃卡=shiny trading cards', 1]],
  '哪些是生活必需的？哪些只是想要？=Which do we need to live, and which do we only want?'),
  pick('hum-p2-society', 2, C, '郊遊安全和資訊素養', 'Safe outings and safe clicks', [
    ['行山前應該先做甚麼？', 'What should you do before a hike?', '查看天氣預報=Check the weather forecast|穿拖鞋=Put on flip flops|不帶水=Leave your water'],
    ['遠足時迷路，應該怎樣做？', 'You get lost on a walk. What should you do?', '留在原地並求助=Stay put and get help|自己亂走=Wander off alone|爬上懸崖看路=Climb a cliff to look'],
    ['在香港要召喚緊急服務，應打哪個號碼？', 'Which number calls emergency services in Hong Kong?', '999|123|100|888'],
    ['游泳應該到哪裏？', 'Where should you swim?', '有救生員的泳灘或泳池=A beach or pool with lifeguards|水塘=A reservoir|排水渠=A drain'],
    ['網上陌生人問你的地址，應該怎樣做？', 'A stranger online asks for your address. What do you do?', '不回覆並告訴大人=Do not reply, tell an adult|馬上告訴他=Tell them at once|約他見面=Arrange to meet'],
    ['密碼應該告訴誰？', 'Who should know your password?', '只有自己和家長=Only you and your parents|全班同學=The whole class|網友=Online friends'],
    ['用別人的圖畫做功課，應該怎樣？', 'You use someone else’s picture in homework. What should you do?', '註明出處=Say where it came from|說是自己畫的=Say you drew it|刪掉作者名字=Remove the artist’s name'],
    ['朋友取笑別人並叫你轉發，應該怎樣做？', 'A friend asks you to forward something mocking a classmate. What do you do?', '不轉發並告訴老師=Do not send it, tell a teacher|立即轉發=Forward it|加上表情符號=Add emojis'],
  ]),
  order('hum-p2-china', 2, H, '由遠古到秦朝', 'From ancient times to Qin', [
    ['🔥', '遠古人類用火=early people use fire'], ['🌾', '炎帝和黃帝的傳說=legends of Yandi and Huangdi'], ['🌊', '大禹治水=Yu controls the floods'],
    ['🏺', '商朝使用甲骨文=Shang writes on oracle bones'], ['📜', '孔子講學=Confucius teaches'], ['🏯', '秦始皇統一六國=Qin Shi Huang unites China']]),
  pick('hum-p2-world', 2, W, '香港特別行政區', 'The Hong Kong SAR', [
    ['香港特別行政區在哪一年成立？', 'In which year was the Hong Kong SAR set up?', '1997|1949|2000|1984'],
    ['香港回歸祖國紀念日是哪一天？', 'Which day marks Hong Kong’s return to China?', '7月1日=1 July|10月1日=1 October|1月1日=1 January'],
    ['香港特區區旗是甚麼顏色的底？', 'What colour is the background of the HKSAR flag?', '紅色=Red|藍色=Blue|綠色=Green|黃色=Yellow'],
    ['區旗中央是甚麼花？', 'Which flower is in the middle of the HKSAR flag?', '紫荊花=Bauhinia|牡丹=Peony|荷花=Lotus|梅花=Plum blossom'],
    ['區旗上的紫荊花有多少片花瓣？', 'How many petals does the flag’s bauhinia have?', '5|4|6|8'],
    ['香港是中國的哪一類地區？', 'What kind of region of China is Hong Kong?', '特別行政區=Special Administrative Region|直轄市=Municipality|省=Province|自治區=Autonomous region'],
    ['香港行政首長的職位叫甚麼？', 'What is the head of the HKSAR Government called?', '行政長官=Chief Executive|市長=Mayor|省長=Governor'],
    ['升掛國旗、奏唱國歌時應該怎樣做？', 'What do you do when the flag is raised and the anthem plays?', '肅立=Stand respectfully|跑來跑去=Run about|吃東西=Eat a snack'],
  ]),

  // P3: peers, healthy living, green living, Basic Law and one country two systems, many cultures, climate, heritage, history
  sort('hum-p3-self', 3, S, '健康生活', 'Healthy living', ['有益健康=Good for health', '損害健康=Harms health'], [
    ['🏃', '每天做運動=exercising daily', 0], ['😴', '充足睡眠=enough sleep', 0], ['🚰', '多喝清水=drinking water', 0], ['🥗', '多吃蔬果=eating fruit and vegetables', 0],
    ['🚬', '吸煙=smoking', 1], ['🍺', '兒童喝酒=a child drinking alcohol', 1], ['💊', '吃來歷不明的藥=taking unknown pills', 1], ['📱', '通宵玩手機=on the phone all night', 1]]),
  match('hum-p3-society', 3, C, '一國兩制的生活例子', 'One country, two systems in daily life', [
    ['💵', '香港使用的貨幣=money used in Hong Kong', '港元=Hong Kong dollar'], ['💴', '內地使用的貨幣=money used on the Mainland', '人民幣=Renminbi'],
    ['🚗', '香港車輛行駛方向=side of the road in Hong Kong', '靠左=left'], ['🚙', '內地車輛行駛方向=side of the road on the Mainland', '靠右=right'],
    ['📜', '香港的憲制性文件之一=a constitutional document for Hong Kong', '《基本法》=the Basic Law'], ['🛡️', '負責香港防務=responsible for Hong Kong’s defence', '中央人民政府=Central People’s Government']]),
  match('hum-p3-china', 3, H, '漢代人物和傳統美德', 'Han figures and virtues', [
    ['🐫', '張騫=Zhang Qian', '出使西域=travelled to the Western Regions'], ['📄', '蔡倫=Cai Lun', '改良造紙術=improved papermaking'],
    ['📖', '司馬遷=Sima Qian', '寫《史記》=wrote the Records of the Grand Historian'], ['🍐', '孔融讓梨=Kong Rong and the pears', '謙讓=giving way'],
    ['🛏️', '黃香温席=Huang Xiang warms the bed', '孝順=caring for parents'], ['🕳️', '匡衡鑿壁偷光=Kuang Heng borrows light', '勤學=hard study']]),
  pick('hum-p3-world', 3, W, '香港氣候、古蹟和環境', 'Climate, heritage and places', [
    ['香港夏天的天氣通常怎樣？', 'What is summer usually like in Hong Kong?', '炎熱潮濕=Hot and humid|寒冷乾燥=Cold and dry|經常下雪=Often snowy'],
    ['香港的熱帶氣旋通常在甚麼時候較多？', 'When are tropical cyclones most common in Hong Kong?', '夏季和秋季=Summer and autumn|冬季=Winter|農曆新年=Lunar New Year'],
    ['位於尖沙咀的前九廣鐵路遺跡是甚麼？', 'What remains of the old railway terminus in Tsim Sha Tsui?', '鐘樓=The Clock Tower|燈塔=A lighthouse|城門=A city gate'],
    ['中國最長的河流是哪一條？', 'Which is China’s longest river?', '長江=Yangtze|黃河=Yellow River|珠江=Pearl River|黑龍江=Heilongjiang'],
    ['世界上最高的山峰位於中國和尼泊爾邊界，它是？', 'Which is the world’s highest peak, on China’s border with Nepal?', '珠穆朗瑪峰=Mount Qomolangma (Everest)|泰山=Mount Tai|黃山=Mount Huang|太平山=Victoria Peak'],
    ['萬里長城主要位於中國哪一部分？', 'In which part of China is the Great Wall mainly found?', '北部=The north|南部=The south|海南島=Hainan'],
    ['兵馬俑在哪個城市附近？', 'The Terracotta Army is near which city?', '西安=Xi’an|上海=Shanghai|廣州=Guangzhou|成都=Chengdu'],
    ['香港是多元文化社會，我們應怎樣對待不同文化的人？', 'Hong Kong has many cultures. How should we treat one another?', '尊重和包容=With respect and openness|取笑他們=By making fun|不理會=By ignoring them'],
  ]),

  // P4: geography and climate, disasters, culture, Tang Song Yuan, social development, rule of law, health, media
  pick('hum-p4-self', 4, S, '疾病預防和媒體素養', 'Staying well and media sense', [
    ['預防傳染病，最基本的做法是甚麼？', 'What is the most basic way to prevent infection?', '勤洗手=Wash hands often|共用毛巾=Share towels|不通風=Keep windows shut'],
    ['預防蚊子傳播疾病，應該怎樣做？', 'How do you cut mosquito-borne disease?', '清除積水=Clear standing water|多放花盆底盤=Keep plant saucers full|夜晚開窗不設紗網=Leave windows unscreened'],
    ['看到驚人的網上消息，應先做甚麼？', 'You see a shocking post. What do you do first?', '向可靠來源查證=Check a reliable source|立即轉發=Share it at once|相信標題=Believe the headline'],
    ['以下哪一項屬於個人私隱？', 'Which is private information?', '身分證號碼=Your identity card number|今天的天氣=Today’s weather|港鐵路線圖=The MTR map'],
    ['未經授權下載電影，侵犯了甚麼？', 'Downloading a film without permission breaks…', '知識產權=intellectual property rights|交通規則=traffic rules|校服規定=uniform rules'],
    ['廣告的主要目的通常是甚麼？', 'What is an advertisement usually for?', '吸引人購買或支持=To persuade people to buy or support|提供功課=To set homework|預報天氣=To forecast weather'],
    ['以下哪一項有助預防近視？', 'Which helps prevent short sight?', '多做戶外活動=Spend time outdoors|在黑暗中看手機=Use a phone in the dark|長時間不眨眼=Stare without blinking'],
    ['同學在網上被欺負，你應該怎樣做？', 'A classmate is bullied online. What should you do?', '告訴可信任的大人=Tell a trusted adult|一起取笑=Join in|轉發給別人看=Pass it round'],
  ]),
  match('hum-p4-society', 4, C, '中華文化和世界文化', 'Chinese and world culture', [
    ['🖌️', '文房四寶之一=one of the four treasures of the study', '毛筆=writing brush'], ['🎭', '廣東傳統戲曲=Cantonese traditional theatre', '粵劇=Cantonese opera'],
    ['🗼', '艾菲爾鐵塔=Eiffel Tower', '法國=France'], ['🔺', '金字塔=pyramids', '埃及=Egypt'], ['🗻', '富士山=Mount Fuji', '日本=Japan'], ['🕌', '泰姬陵=Taj Mahal', '印度=India']]),
  pick('hum-p4-china', 4, H, '唐、宋、元', 'Tang, Song and Yuan', [
    ['哪一個是唐、宋、元的正確先後次序？', 'Which is the right order, earliest first?', '唐、宋、元=Tang, Song, Yuan|宋、唐、元=Song, Tang, Yuan|元、唐、宋=Yuan, Tang, Song'],
    ['唐朝的首都是哪一座城市？', 'Which city was the Tang capital?', '長安=Chang’an|臨安=Lin’an|大都=Dadu'],
    ['哪一位是唐朝著名詩人？', 'Who was a famous poet of the Tang dynasty?', '李白=Li Bai|孔子=Confucius|司馬遷=Sima Qian'],
    ['前往天竺取經的唐朝僧人是誰？', 'Which Tang monk travelled to India to bring back scriptures?', '玄奘=Xuanzang|鄭和=Zheng He|張騫=Zhang Qian'],
    ['畢昇在哪一個朝代發明活字印刷術？', 'In which dynasty did Bi Sheng invent movable type?', '宋朝=Song|唐朝=Tang|元朝=Yuan'],
    ['世界上較早使用的紙幣「交子」出現在哪一個朝代？', 'Jiaozi, an early paper money, appeared in which dynasty?', '宋朝=Song|唐朝=Tang|元朝=Yuan', null, ['紙幣比大量銅錢有甚麼方便？=Why is paper money easier than lots of coins?', '較輕，攜帶和交易較方便。=It is lighter and easier to carry and trade with.']],
    ['哪一位建立元朝？', 'Who founded the Yuan dynasty?', '忽必烈=Kublai Khan|秦始皇=Qin Shi Huang|李世民=Li Shimin'],
    ['元朝的首都稱為甚麼？', 'What was the Yuan capital called?', '大都=Dadu|長安=Chang’an|臨安=Lin’an'],
    ['意大利旅行家馬可孛羅在哪一個朝代來到中國？', 'In which dynasty did the Italian traveller Marco Polo come to China?', '元朝=Yuan|唐朝=Tang|宋朝=Song'],
  ]),
  mapSkill({ id: 'hum-p4-map', grade: 4, strand: W, name: N('看地圖', 'Reading a map') }),
  pick('hum-p4-world', 4, W, '香港地理和自然災害', 'Hong Kong geography and natural disasters', [
    ['香港分為哪三個主要部分？', 'What are the three main areas of Hong Kong?', '香港島、九龍、新界=Hong Kong Island, Kowloon, New Territories|澳門、珠海、深圳=Macao, Zhuhai, Shenzhen|北京、上海、天津=Beijing, Shanghai, Tianjin'],
    ['分隔香港島和九龍的是甚麼？', 'What separates Hong Kong Island from Kowloon?', '維多利亞港=Victoria Harbour|深圳河=Shenzhen River|吐露港=Tolo Harbour'],
    ['香港最高的山是哪一座？', 'What is Hong Kong’s highest mountain?', '大帽山=Tai Mo Shan|太平山=Victoria Peak|獅子山=Lion Rock|鳳凰山=Lantau Peak'],
    ['香港面積最大的島嶼是哪一個？', 'Which is Hong Kong’s largest island?', '大嶼山=Lantau|香港島=Hong Kong Island|南丫島=Lamma|長洲=Cheung Chau'],
    ['香港位於中國的哪個方位？', 'Where in China is Hong Kong?', '南部沿海=On the southern coast|北部內陸=Inland in the north|西部高原=On a western plateau'],
    ['暴雨後山坡最可能出現甚麼危險？', 'What is a danger on slopes after heavy rain?', '山泥傾瀉=Landslips|沙塵暴=Sandstorms|雪崩=Avalanches'],
    ['地震時在室內，應該怎樣做？', 'What should you do indoors in an earthquake?', '伏下、掩護、握緊=Drop, cover and hold on|跑向窗邊=Run to the window|乘升降機=Take the lift'],
    ['全球暖化可能令海平面怎樣？', 'What may global warming do to sea level?', '上升=Raise it|下降很多=Lower it a lot|完全不變=Leave it unchanged'],
    ['香港大部分食水來自哪裏？', 'Where does most of Hong Kong’s fresh water come from?', '廣東的東江水=Dongjiang water from Guangdong|雨季的井水=Wells|海底泉水=Springs under the sea'],
  ]),

  // P5: puberty, emotions, money, economy, national development, geography, first aid, Ming figures
  sort('hum-p5-self', 5, S, '面對壓力', 'Handling stress', ['健康的方法=Healthy way', '不健康的方法=Unhealthy way'], [
    ['🗣️', '向信任的人傾訴=talking to someone you trust', 0], ['🏃', '做運動=exercising', 0], ['🗓️', '把工作分成小步驟=breaking work into steps', 0], ['😴', '保持充足睡眠=sleeping enough', 0],
    ['🤐', '長期把煩惱藏起=bottling everything up', 1], ['🤬', '向家人發脾氣=taking it out on family', 1], ['🎮', '通宵打機逃避=gaming all night to escape', 1], ['🍩', '一有壓力就暴吃零食=snacking through every worry', 1]]),
  sort('hum-p5-society', 5, C, '理財：收入和支出', 'Money: income and spending', ['收入=Income', '支出=Spending'], [
    ['💼', '爸爸的薪金=a parent’s salary', 0], ['🧧', '收到利是=red packet money received', 0], ['🏦', '銀行利息=bank interest', 0], ['🏠', '出租單位收到租金=rent received from a tenant', 0],
    ['🛒', '買日用品=buying groceries', 1], ['🚇', '交車費=paying fares', 1], ['💡', '交電費=paying the power bill', 1], ['📚', '買參考書=buying a book', 1]]),
  match('hum-p5-china', 5, H, '明代人物和國家成就', 'Ming figures and national achievements', [
    ['⛵', '鄭和=Zheng He', '率領船隊遠航=led fleets on great voyages'], ['🌿', '李時珍=Li Shizhen', '編寫《本草綱目》=wrote the Compendium of Materia Medica'],
    ['🚀', '神舟飛船=Shenzhou', '載人航天=crewed space flight'], ['🌕', '嫦娥工程=Chang’e programme', '探測月球=explores the Moon'],
    ['🛰️', '北斗系統=BeiDou', '衞星導航=satellite navigation'], ['🚄', '高速鐵路=high-speed rail', '快速連接城市=links cities fast']]),
  budgetSkill({ id: 'hum-p5-budget', grade: 5, strand: C, name: N('做預算', 'Planning a budget') }),
  pick('hum-p5-world', 5, W, '香港經濟、國家地理和急救', 'Economy, geography and first aid', [
    ['香港被稱為國際甚麼中心？', 'Hong Kong is known as an international centre of…', '金融=finance|畜牧=cattle farming|採礦=mining'],
    ['以下哪一項是香港的四大支柱行業之一？', 'Which is one of Hong Kong’s four key industries?', '旅遊=Tourism|捕鯨=Whaling|伐木=Logging'],
    ['中國地勢大致怎樣？', 'How does China’s land generally slope?', '西高東低=High in the west, low in the east|東高西低=High in the east, low in the west|南北一樣高=Level everywhere'],
    ['被稱為「世界屋脊」的是哪裏？', 'Which area is called the “Roof of the World”?', '青藏高原=Qinghai-Tibet Plateau|華北平原=North China Plain|四川盆地=Sichuan Basin'],
    ['輕微燙傷應該先怎樣處理？', 'What do you do first for a small burn?', '用流動清水沖洗降温=Cool it under running water|塗牙膏=Put toothpaste on it|弄破水泡=Burst the blisters'],
    ['流鼻血時應該怎樣做？', 'What should you do for a nosebleed?', '坐直、頭稍向前、捏住鼻翼=Sit up, lean forward, pinch the soft part|仰起頭=Tip the head back|用力擤鼻=Blow hard'],
    ['發現有人昏迷，應先做甚麼？', 'You find someone unconscious. What do you do first?', '注意安全並呼叫大人或打999=Check it is safe and get help or call 999|給他飲水=Give them a drink|自行搬走他=Drag them away'],
    ['「先使未來錢」的主要風險是甚麼？', 'What is the main risk of spending money you do not yet have?', '欠債和利息=Debt and interest|儲蓄變多=Savings grow|物品免費=Things become free'],
  ]),

  // P6: online traps, healthy life, Qing to today, constitution and Basic Law, participation, conservation, global issues
  sort('hum-p6-self', 6, S, '拒絕網絡陷阱', 'Avoiding online traps', ['安全=Safe', '陷阱警號=Warning sign'], [
    ['🔐', '啟用雙重認證=turning on two-step sign in', 0], ['🙅', '拒絕陌生人的約會=turning down a stranger’s invitation', 0], ['👨‍👩‍👧', '遇到可疑事告訴家長=telling parents about odd messages', 0], ['🔎', '核實網站是否可信=checking a site is genuine', 0],
    ['💰', '聲稱包賺不賠的投資=an investment that “cannot lose”', 1], ['🎁', '中獎要先付手續費=a prize that needs a fee first', 1], ['📸', '網友要求傳私密照片=an online friend asking for private photos', 1], ['🎲', '遊戲邀你充值賭博=a game asking you to pay to gamble', 1]]),
  match('hum-p6-society', 6, C, '香港特區政府架構', 'How the HKSAR is governed', [
    ['🏛️', '立法會=Legislative Council', '制定法律=makes laws'], ['⚖️', '法院=the courts', '審理案件=judges cases'], ['🏢', '政府=the Government', '執行政策=carries out policy'],
    ['👤', '行政長官=Chief Executive', '特區首長=heads the Region'], ['📜', '《中華人民共和國憲法》=PRC Constitution', '國家的根本大法=the country’s highest law'], ['📘', '《基本法》=Basic Law', '訂明特區的制度=sets out the Region’s systems']]),
  order('hum-p6-china', 6, H, '近現代大事', 'Modern history in order', [
    ['⚔️', '鴉片戰爭=the First Opium War'], ['🚩', '辛亥革命=the Xinhai Revolution'], ['📣', '五四運動=the May Fourth Movement'], ['🛡️', '全面抗日戰爭爆發=full-scale war against Japan'],
    ['🇨🇳', '中華人民共和國成立=founding of the PRC'], ['🚪', '實行改革開放=reform and opening up'], ['🌺', '香港回歸祖國=Hong Kong returns to China'], ['🚀', '首次載人航天=first crewed space flight']]),
  pick('hum-p6-world', 6, W, '保育和全球議題', 'Conservation and global issues', [
    ['「可持續發展」的意思是甚麼？', 'What does “sustainable development” mean?', '滿足今天需要而不損害後代=Meeting today’s needs without harming future generations|盡快用盡資源=Using up resources quickly|停止所有發展=Stopping all development'],
    ['減廢的首要做法是甚麼？', 'What is the first step in cutting waste?', '源頭減廢=Making less waste to begin with|多建堆填區=Building more landfills|全部燒掉=Burning everything'],
    ['米埔濕地以甚麼聞名？', 'What is Mai Po wetland known for?', '候鳥棲息=Migratory birds|滑雪=Skiing|沙漠植物=Desert plants'],
    ['聯合國的主要宗旨之一是甚麼？', 'What is one main aim of the United Nations?', '維護世界和平與安全=Keeping world peace and security|舉辦球賽=Running ball games|發行港元=Issuing Hong Kong dollars'],
    ['世界衞生組織主要關注甚麼？', 'What does the World Health Organization mainly deal with?', '全球公共衞生=Global public health|太空探索=Space travel|天氣預報=Weather forecasts'],
    ['「公平貿易」主要希望幫助誰？', 'Who does fair trade mainly aim to help?', '發展中地區的生產者=Producers in developing areas|電視觀眾=Television viewers|遊客=Tourists'],
    ['一地失收令另一地物價上升，這反映甚麼？', 'A failed harvest in one place raises prices elsewhere. This shows…', '全球相互依存=global interdependence|各地完全獨立=places are unconnected|天氣不重要=weather does not matter'],
    ['以下哪一項是公民參與社會的合適方式？', 'Which is a fitting way to take part in your community?', '參與義工服務=Volunteering|破壞公物=Damaging public property|散播謠言=Spreading rumours'],
  ]),
];
