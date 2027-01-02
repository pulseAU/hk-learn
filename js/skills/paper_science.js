// Science topics added after looking at the unit headings in P1 and P4 study summaries. All wording is written for this site.
import { sortSkill, pickSkill } from './kit.js';
import { bi } from '../util.js';

const pick = (id, grade, strand, zh, en, items) => pickSkill({ id, grade, strand, name: bi(zh, en), hint: '先排除一定不對的答案。=Cross out the answers that cannot be right.', items });
const q = (zh, en, options) => [zh, en, options];

export const PAPER_SCIENCE = [
  sortSkill({ id: 'sci-p1-natural', grade: 1, strand: 'sci-matter', name: bi('自然物品和人造物品', 'Natural and made things'),
    ask: '分一分：自然物品還是人造物品？=Natural, or made by people?', hint: '沒有人做，本來就有的是自然物品。=Natural things exist without people making them.',
    bins: ['自然物品=Natural', '人造物品=Made by people'],
    items: [['🪨', '石頭=stone', 0], ['🍃', '樹葉=leaf', 0], ['💧', '雨水=rain water', 0], ['🐚', '貝殼=shell', 0], ['🪑', '椅子=chair', 1], ['🥤', '塑膠杯=plastic cup', 1], ['✂️', '剪刀=scissors', 1], ['📺', '電視=television', 1]] }),
  pick('sci-p1-daynight', 1, 'sci-earth', '日和夜', 'Day and night', [
    q('白天天空中常見到甚麼？', 'What do we usually see in the sky by day?', '太陽=The sun|很多星星=Many stars|路燈=Street lamps|煙花=Fireworks'),
    q('晚上天色怎樣？', 'What is the sky like at night?', '昏暗=Dark|明亮=Bright|一直是藍色=Always blue|很熱=Very hot'),
    q('下面哪一樣自己會發光？', 'Which one gives out its own light?', '太陽=The sun|鏡子=A mirror|書本=A book|椅子=A chair'),
    q('早上太陽看起來怎樣移動？', 'How does the sun seem to move in the morning?', '升起=It rises|落下=It sets|停着不動=It stays still|向地下鑽=It goes underground'),
    q('傍晚太陽看起來怎樣移動？', 'How does the sun seem to move in the evening?', '落下=It sets|升起=It rises|停在頭頂=It stays overhead|變成月亮=It turns into the moon'),
    q('為甚麼不可以直接望向太陽？', 'Why must we not look straight at the sun?', '會傷害眼睛=It can hurt our eyes|會令天黑=It makes it dark|太陽會躲起來=The sun will hide|會下雨=It will rain'),
  ]),
  pick('sci-p1-health', 1, 'sci-life', '保護身體', 'Looking after the body', [
    q('哪一樣幫助我們切斷和咀嚼食物？', 'What helps us bite and chew food?', '牙齒=Teeth|頭髮=Hair|指甲=Nails|耳朵=Ears'),
    q('哪一樣幫助支撐身體？', 'What helps hold the body up?', '脊柱=The backbone|舌頭=The tongue|眼睫毛=Eyelashes|皮膚上的毛=Body hair'),
    q('怎樣閱讀能保護眼睛？', 'How should we read to protect our eyes?', '在光線充足的地方=In good light|躺着看=Lying down|在車上看=In a moving bus|在黑暗中看=In the dark'),
    q('哪個習慣能保護牙齒？', 'Which habit protects our teeth?', '早晚刷牙=Brushing morning and night|睡前吃糖=Sweets before bed|用牙開瓶=Opening bottles with teeth|常喝汽水=Lots of fizzy drinks'),
    q('我們用哪一個器官嗅氣味？', 'Which part do we smell with?', '鼻子=Nose|眼睛=Eyes|耳朵=Ears|手=Hands'),
    q('人長大時，乳齒脫落後會長出甚麼？', 'What grows after the milk teeth fall out?', '恆齒=Adult teeth|新的乳齒=New milk teeth|指甲=Nails|甚麼也沒有=Nothing'),
  ]),
  sortSkill({ id: 'sci-p4-disease', grade: 4, strand: 'sci-life', name: bi('傳染病和非傳染病', 'Diseases that spread and that do not'),
    ask: '這些是傳染病還是非傳染病？=Does it spread from person to person?', hint: '想一想病會不會由一個人傳給另一個人。=Can one person pass it to another?',
    bins: ['傳染病=Spreads', '非傳染病=Does not spread'],
    items: [['🤧', '流行性感冒=influenza', 0], ['🤢', '霍亂=cholera', 0], ['🔴', '水痘=chickenpox', 0], ['✋', '手足口病=hand, foot and mouth disease', 0], ['❤️', '冠心病=coronary heart disease', 1], ['🩸', '糖尿病=diabetes', 1], ['🫁', '肺癌=lung cancer', 1], ['🩺', '高血壓=high blood pressure', 1]] }),
  pick('sci-p4-adapt', 4, 'sci-life', '動植物適應環境', 'How living things suit their homes', [
    q('仙人掌的葉變成刺，主要有甚麼好處？', 'A cactus has spines instead of wide leaves. How does this help?', '減少水分流失=It loses less water|吸引蜜蜂=It attracts bees|長得更快=It grows faster|在水中浮起=It floats'),
    q('沙漠植物的根淺而廣，有甚麼作用？', 'Why do many desert plants have wide, shallow roots?', '下雨後快速吸水=To take in rain quickly|抵擋動物=To keep animals away|製造食物=To make food|保持温暖=To keep warm'),
    q('北極熊腳掌寬大又有毛，有甚麼幫助？', 'A polar bear has wide, furry paws. How does this help?', '在冰面行走不易滑倒=It slips less on ice|可以飛行=It can fly|可以爬樹找葉=It can climb trees for leaves|看得更遠=It can see farther'),
    q('鴨子在羽毛上塗油脂，有甚麼作用？', 'Why does a duck spread oil on its feathers?', '防水=To keep water out|引火=To start fires|減少睡眠=To sleep less|發光=To glow'),
    q('熱帶雨林的植物努力向上長，是為了甚麼？', 'Why do rainforest plants grow tall?', '爭取陽光=To reach sunlight|避開雨水=To avoid rain|吸收月光=To catch moonlight|減少空氣=To get less air'),
    q('魚用甚麼在水中呼吸？', 'What does a fish breathe with?', '鰓=Gills|肺=Lungs|鰭=Fins|鱗=Scales'),
  ]),
  pick('sci-p4-plants', 4, 'sci-life', '植物繁殖', 'How plants reproduce', [
    q('花粉由雄蕊傳到雌蕊上，叫做甚麼？', 'Pollen moving to the female part of a flower is called what?', '授粉=Pollination|蒸發=Evaporation|發芽=Germination|冬眠=Hibernation'),
    q('哪一項常幫助花朵傳播花粉？', 'What often carries pollen between flowers?', '昆蟲=Insects|石頭=Stones|魚=Fish|泥土=Soil'),
    q('蒲公英的種子主要靠甚麼傳播？', 'How are dandelion seeds mainly spread?', '風=Wind|動物吞食=Being eaten|果實爆開=Bursting pods|水流=Flowing water'),
    q('有鈎刺的種子主要怎樣傳播？', 'How are seeds with hooks spread?', '黏在動物身上=By sticking to animals|隨風飄=Floating in wind|浮在海上=Floating at sea|自己走路=Walking'),
    q('椰子的種子主要靠甚麼傳播？', 'How are coconut seeds mainly spread?', '水=Water|風=Wind|蜜蜂=Bees|黏在毛上=Sticking to fur'),
    q('種子開始長出根和芽，叫做甚麼？', 'A seed growing its first root and shoot is called what?', '發芽=Germination|授粉=Pollination|落葉=Leaf fall|凝結=Condensation'),
  ]),
  pick('sci-p4-friction', 4, 'sci-matter', '摩擦力', 'Friction', [
    q('哪一種地面的摩擦力最大？', 'Which surface gives the most friction?', '粗糙的地毯=A rough carpet|光滑的冰面=Smooth ice|濕的瓷磚=Wet tiles|打蠟地板=A waxed floor'),
    q('鞋底有花紋主要是為了甚麼？', 'Why do shoe soles have patterns?', '增加摩擦力防滑=More friction to stop slipping|減輕重量=To be lighter|增加浮力=To float|保持清潔=To stay clean'),
    q('在門鉸上加潤滑油有甚麼作用？', 'What does oil on a door hinge do?', '減少摩擦力=Reduces friction|增加摩擦力=Adds friction|令門變重=Makes the door heavier|產生磁力=Makes it magnetic'),
    q('推動的箱子慢慢停下來，主要因為甚麼？', 'A pushed box slows and stops mainly because of what?', '摩擦力=Friction|浮力=Upthrust|磁力=Magnetism|光=Light'),
    q('兩手互相摩擦會怎樣？', 'What happens when you rub your hands together?', '變暖=They get warm|變冷=They get cold|發出光=They glow|變輕=They get lighter'),
    q('行李箱裝輪子有甚麼好處？', 'Why does a suitcase have wheels?', '減少摩擦力，拉起來省力=Less friction, easier to pull|增加摩擦力=More friction|增加重量=More weight|防水=Waterproofing'),
  ]),
  pick('sci-p4-earth2', 4, 'sci-earth', '地球的結構和轉動', 'Inside the Earth and how it turns', [
    q('地球最外面的一層是甚麼？', 'What is the outer layer of the Earth?', '地殼=Crust|地幔=Mantle|地核=Core|大海=The sea'),
    q('地殼下面的一層是甚麼？', 'Which layer lies under the crust?', '地幔=Mantle|地核=Core|大氣層=Atmosphere|泥土=Soil'),
    q('地球最中心的部分是甚麼？', 'What is at the centre of the Earth?', '地核=Core|地殼=Crust|地幔=Mantle|岩石山=A rock mountain'),
    q('日夜交替主要是因為甚麼？', 'What mainly causes day and night?', '地球自轉=The Earth spinning|地球公轉=The Earth going round the sun|月球發光=The moon shining|雲的移動=Clouds moving'),
    q('地球自轉一周大約要多久？', 'How long does one spin of the Earth take?', '一天=A day|一星期=A week|一個月=A month|一年=A year'),
    q('地球繞太陽一周大約要多久？', 'How long does the Earth take to go round the sun?', '一年=A year|一天=A day|一個月=A month|十年=Ten years'),
  ]),

  sortSkill({ id: 'sci-k1-shine', grade: -2, strand: 'sci-matter', name: bi('會發光的東西', 'Things that give light'),
    ask: '哪些東西自己會發光？=Which things give out light?', hint: '在黑暗中還看得見它亮嗎？=Would it still shine in a dark room?',
    bins: ['會發光=Gives light', '不會發光=No light'], items: [['☀️', '太陽=sun', 0], ['🔦', '亮着的電筒=torch switched on', 0], ['🕯️', '點着的蠟燭=lit candle', 0], ['⚡', '閃電=lightning', 0], ['🪨', '石頭=rock', 1], ['🌽', '粟米=corn', 1], ['🪞', '鏡子=mirror', 1]] }),
  pick('sci-p5-circuit', 5, 'sci-tech', '電路和電磁鐵', 'Circuits and electromagnets', [
    q('燈泡要亮起來，電路必須怎樣？', 'What must be true for a bulb to light?', '是一個沒有缺口的閉合電路=The circuit is complete with no gaps|有一個缺口=There is one gap|沒有電池=There is no battery|全部用膠線=It is all plastic'),
    q('電路中的開關打開（斷開）時會怎樣？', 'What happens when the switch is open?', '電流不能通過=No current flows|燈泡更亮=The bulb is brighter|電池變大=The battery grows|電流加倍=The current doubles'),
    q('乾電池在電路中有甚麼作用？', 'What does a dry cell do in a circuit?', '提供電力=Supplies electrical energy|阻止電流=Stops the current|發出光=Gives out light|隔熱=Blocks heat'),
    q('電線外層為甚麼包着塑膠？', 'Why are wires covered in plastic?', '塑膠是絕緣體，可防觸電=Plastic is an insulator and prevents shocks|塑膠能導電=Plastic conducts electricity|令電線發熱=To heat the wire|增加磁力=To add magnetism'),
    q('把通電的電線繞在鐵釘上，鐵釘會怎樣？', 'A live wire is coiled round an iron nail. What happens to the nail?', '產生磁力，成為電磁鐵=It becomes an electromagnet|變成絕緣體=It becomes an insulator|熔化=It melts|浮起來=It floats'),
    q('怎樣可以令電磁鐵吸起更多曲別針？', 'How can an electromagnet pick up more paper clips?', '增加電線圈數=Add more turns of wire|減少電線圈數=Use fewer turns|拿走電池=Remove the battery|用木棒代替鐵釘=Swap the nail for wood'),
    q('哪一種電器主要利用電來發熱？', 'Which appliance mainly turns electricity into heat?', '電暖爐=Electric heater|電風扇=Electric fan|收音機=Radio|電腦滑鼠=Computer mouse'),
  ]),
];
