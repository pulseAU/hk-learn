// Humanities topics added after looking at K1 sorting sheets, a P3 revision sheet and a P4 Hong Kong history booklet. All wording is written for this site.
import { sortSkill, pickSkill } from './kit.js';
import { bi } from '../util.js';

const pick = (id, grade, strand, zh, en, items) => pickSkill({ id, grade, strand, name: bi(zh, en), hint: '先排除一定不對的答案。=Cross out the answers that cannot be right.', items });
const q = (zh, en, options) => [zh, en, options];

export const PAPER_HUMANITIES = [
  sortSkill({ id: 'hum-k1-place', grade: -2, strand: 'hum-society', name: bi('醫院和學校', 'Hospital and school'),
    ask: '這些在醫院還是學校？=Hospital or school?', hint: '想想你在哪裏見過它。=Where have you seen it?', bins: ['🏥 醫院=Hospital', '🏫 學校=School'],
    items: [['🚑', '救護車=ambulance', 0], ['💉', '針筒=syringe', 0], ['🩺', '聽診器=stethoscope', 0], ['💊', '藥丸=pills', 0], ['📒', '習作簿=exercise book', 1], ['🚌', '校車=school bus', 1], ['🧑‍🏫', '老師=teacher', 1]] }),
  pick('hum-p3-consumer', 3, 'hum-society', '做個精明消費者', 'Being a careful shopper', [
    q('購買食物前，應先檢查甚麼？', 'What should you check before buying food?', '食用期限=The use-by date|店員的姓名=The shop assistant’s name|貨架的顏色=The colour of the shelf|商店的大小=The size of the shop'),
    q('買了有問題的貨品，應該保留甚麼？', 'What should you keep in case goods are faulty?', '收據=The receipt|購物車=The trolley|宣傳單張=The leaflet|包裝膠紙=The sticky tape'),
    q('使用八達通時，哪個做法正確？', 'Which is the right way to use an Octopus card?', '妥善保管，量入為出=Keep it safe and spend within your means|借給陌生人=Lend it to strangers|隨處放置=Leave it anywhere|見到甚麼都買=Buy whatever you see'),
    q('哪一樣是消費者的權利？', 'Which is a consumer right?', '知道貨品的正確資料=To get true information about goods|不付款取走貨品=To take goods without paying|弄壞貨品不用賠=To damage goods freely|插隊付款=To jump the queue'),
    q('由香港到澳門，乘搭哪種交通工具經水路前往？', 'Which goes from Hong Kong to Macau over water?', '噴射船=Jetfoil|電車=Tram|小巴=Minibus|港鐵=MTR'),
    q('米埔濕地主要讓甚麼在那裏覓食和棲息？', 'Mai Po wetland is a feeding and resting place for what?', '候鳥=Migratory birds|企鵝=Penguins|駱駝=Camels|北極熊=Polar bears'),
  ]),
  pick('hum-p4-ancient', 4, 'hum-china', '古代香港', 'Early Hong Kong', [
    q('李鄭屋漢墓建於哪個朝代？', 'From which dynasty is the Lei Cheng Uk tomb?', '漢朝=Han|唐朝=Tang|宋朝=Song|清朝=Qing'),
    q('宋王臺紀念哪個朝代的末代皇帝？', 'Sung Wong Toi remembers the last emperors of which dynasty?', '宋朝=Song|漢朝=Han|元朝=Yuan|明朝=Ming'),
    q('圍村四周建圍牆，主要是為了甚麼？', 'Why did walled villages have walls?', '防禦盜賊=To keep out bandits|收藏雨水=To store rain|方便賣貨=To sell goods|遮擋陽光=For shade'),
    q('宗祠主要有甚麼用途？', 'What is an ancestral hall mainly for?', '祭祀祖先和商議村中大事=Honouring ancestors and discussing village matters|飼養牲畜=Keeping animals|停泊船隻=Mooring boats|存放軍票=Storing military notes'),
    q('清朝在東涌興建炮台，主要是為了甚麼？', 'Why was Tung Chung Fort built?', '加強海防=To defend the coast|接待遊客=To welcome tourists|儲存食水=To store water|舉行考試=To hold exams'),
    q('早年香港很多居民靠甚麼為生？', 'How did many early residents make a living?', '捕魚和耕種=Fishing and farming|開飛機=Flying planes|拍電影=Making films|開地鐵=Running trains'),
  ]),
  pick('hum-p4-modern', 4, 'hum-china', '開埠後的香港', 'Hong Kong after 1841', [
    q('1842 年簽訂的哪一條條約把香港島割讓給英國？', 'Which treaty of 1842 gave Hong Kong Island to Britain?', '《南京條約》=Treaty of Nanking|《北京條約》=Convention of Peking|《馬關條約》=Treaty of Shimonoseki|《辛丑條約》=Boxer Protocol'),
    q('1898 年，英國向清政府租借了哪一個地區？', 'What did Britain lease in 1898?', '新界=The New Territories|香港島=Hong Kong Island|澳門=Macau|廣州=Guangzhou'),
    q('香港第一個水塘是哪一個？', 'What was Hong Kong’s first reservoir?', '薄扶林水塘=Pok Fu Lam Reservoir|萬宜水庫=High Island Reservoir|船灣淡水湖=Plover Cove Reservoir|石壁水塘=Shek Pik Reservoir'),
    q('日本佔領香港的時期大約有多久？', 'About how long did the Japanese occupation last?', '三年零八個月=Three years and eight months|八個星期=Eight weeks|十年=Ten years|二十五年=Twenty five years'),
    q('廉政公署在 1974 年成立，主要打擊甚麼？', 'The ICAC was set up in 1974 to fight what?', '貪污=Corruption|山火=Hill fires|噪音=Noise|水浸=Flooding'),
    q('1953 年石硤尾大火後，政府開始興建甚麼？', 'What did the government start building after the 1953 Shek Kip Mei fire?', '公共房屋=Public housing|機場=An airport|海底隧道=A cross-harbour tunnel|主題公園=A theme park'),
    q('香港在哪一年回歸中國？', 'In which year did Hong Kong return to China?', '1997=1997|1949=1949|1984=1984|2008=2008'),
  ]),
  pick('hum-p1-relatives', 1, 'hum-society', '認識親戚', 'Relatives', [
    q('媽媽的姐姐，我應該稱呼她甚麼？', 'What do I call my mother’s older sister?', '姨母=Mother’s sister|姑母=Father’s sister|嬸嬸=Uncle’s wife|表姐=Older cousin'),
    q('爸爸的父親是我的甚麼人？', 'Who is my father’s father to me?', '祖父=Grandfather (paternal)|外祖父=Grandfather (maternal)|舅父=Uncle|堂兄=Cousin'),
    q('爸爸的弟弟，我應該稱呼他甚麼？', 'What do I call my father’s younger brother?', '叔叔=Father’s younger brother|舅父=Mother’s brother|姨丈=Aunt’s husband|伯父=Father’s older brother'),
    q('媽媽的兄弟是我的甚麼人？', 'Who is my mother’s brother to me?', '舅父=Uncle|叔叔=Father’s younger brother|伯父=Father’s older brother|姑丈=Aunt’s husband'),
    q('親戚來探訪時，我們應該怎樣做？', 'What should we do when relatives visit?', '有禮貌地招待=Welcome them politely|躲在房間不理會=Hide in the room|搶走他們的東西=Take their things|大聲吵鬧=Make a lot of noise'),
  ]),
  pick('hum-p1-park', 1, 'hum-society', '公園的設施和守則', 'Parks and park rules', [
    q('在公園裏想休息，可以使用甚麼設施？', 'Which can you use to rest in a park?', '涼亭=A pavilion|郵筒=A post box|交通燈=A traffic light|提款機=A cash machine'),
    q('哪一項不適合在公園裏做？', 'What should you not do in a park?', '踐踏花草=Trample the plants|散步=Take a walk|寫生=Draw pictures|做運動=Exercise'),
    q('兒童遊樂場的軟墊地面有甚麼作用？', 'Why does a playground have soft mats?', '保護遊人安全=To keep people safe|讓花草生長=To grow plants|儲存雨水=To store rain|停泊單車=To park bicycles'),
    q('吃完東西後，垃圾應該放在哪裏？', 'Where should rubbish go?', '垃圾桶=A bin|花圃=A flower bed|長椅上=On a bench|水池裏=In the pond'),
    q('觀察小動物時，我們應該怎樣做？', 'How should we watch small animals?', '保持安靜，不傷害牠們=Stay quiet and do not hurt them|向牠們擲石=Throw stones at them|大聲驚嚇牠們=Shout at them|把牠們帶回家=Take them home'),
  ]),
  pick('hum-p4-yuefei', 4, 'hum-china', '歷史人物：岳飛', 'A figure from history: Yue Fei', [
    q('岳飛是哪一個朝代的名將？', 'In which dynasty was Yue Fei a general?', '宋朝=Song|漢朝=Han|唐朝=Tang|清朝=Qing'),
    q('岳飛主要帶兵抵抗哪一方？', 'Whom did Yue Fei mainly fight?', '金兵=The Jin army|英軍=The British army|匈奴=The Xiongnu|倭寇=Pirates from Japan'),
    q('岳飛帶領的軍隊被人稱為甚麼？', 'What was his army called?', '岳家軍=The Yue family army|八旗軍=The Eight Banners|黃巾軍=The Yellow Turbans|湘軍=The Xiang army'),
    q('傳說岳飛背上刺了哪四個字？', 'Which four characters are said to be on his back?', '精忠報國=Serve the country loyally|天下為公=The world belongs to all|自強不息=Never stop improving|温故知新=Learn from the old'),
    q('岳飛的故事最能表現哪一種品德？', 'Which quality does his story show?', '忠心愛國=Loyalty to his country|貪圖享樂=Love of comfort|自私自利=Selfishness|半途而廢=Giving up halfway'),
  ]),
];
