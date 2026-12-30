// Primary Science (and the kindergarten steps into it), following the topics in the Curriculum Development
// Council's Science (Primary 1 to 6) framework. Every question is written for this site.
import { sortSkill, matchSkill, orderSkill, pickSkill, chainSkill } from './kit.js';
import { bi } from '../util.js';

const N = (zh, en) => bi(zh, en);
const L_ = 'sci-life', M = 'sci-matter', E = 'sci-earth', T = 'sci-tech';
const sortAsk = '把每樣東西放進正確的一組。=Put each one in the right group.';
const matchAsk = '把左右配對。=Match them up.';
const orderAsk = '按先後次序點選。=Tap them in the right order.';
const look = '逐個想一想，它有甚麼特點？=Think about each one. What is special about it?';
const first = '先找出最先發生的一項。=Find what happens first.';

const sort = (id, grade, strand, zh, en, bins, items, ask = sortAsk) => sortSkill({ id, grade, strand, name: N(zh, en), ask, hint: look, bins, items });
const match = (id, grade, strand, zh, en, pairs, ask = matchAsk) => matchSkill({ id, grade, strand, name: N(zh, en), ask, hint: look, pairs });
const order = (id, grade, strand, zh, en, steps, ask = orderAsk) => orderSkill({ id, grade, strand, name: N(zh, en), ask, hint: first, steps });
const pick = (id, grade, strand, zh, en, items, hint = '先排除一定不對的答案。=Cross out the answers that cannot be right.') => pickSkill({ id, grade, strand, name: N(zh, en), hint, items });

export const SCIENCE_SKILLS = [
  // K1
  sort('sci-k1-life', -2, L_, '動物和植物', 'Animals and plants', ['動物=Animal', '植物=Plant'], [
    ['🐶', '狗=dog', 0], ['🐱', '貓=cat', 0], ['🐟', '魚=fish', 0], ['🐦', '鳥=bird', 0], ['🐘', '大象=elephant', 0],
    ['🌳', '樹=tree', 1], ['🌻', '向日葵=sunflower', 1], ['🌵', '仙人掌=cactus', 1], ['🌷', '鬱金香=tulip', 1]]),
  match('sci-k1-matter', -2, M, '感官', 'My senses', [
    ['👀', '眼睛=eyes', '看=see'], ['👂', '耳朵=ears', '聽=hear'], ['👃', '鼻子=nose', '聞=smell'], ['👅', '舌頭=tongue', '嘗味道=taste'], ['✋', '手=hands', '摸=touch']]),
  sort('sci-k1-earth', -2, E, '白天和晚上', 'Day and night', ['白天=Daytime', '晚上=Night'], [
    ['☀️', '太陽=sun', 0], ['🏫', '上學=going to school', 0], ['🥣', '吃早餐=breakfast', 0], ['🌈', '彩虹=rainbow', 0],
    ['🌙', '睡前故事=bedtime story', 1], ['⭐', '星星=stars', 1], ['🛌', '睡覺=sleeping', 1], ['🦉', '貓頭鷹出來=owls come out', 1]]),
  match('sci-k1-tech', -2, T, '日用品', 'Everyday tools', [
    ['☂️', '雨傘=umbrella', '擋雨=keeps off rain'], ['✂️', '剪刀=scissors', '剪紙=cuts paper'], ['🥄', '匙羹=spoon', '喝湯=for soup'],
    ['🪥', '牙刷=toothbrush', '刷牙=cleans teeth'], ['🔦', '電筒=torch', '照亮=gives light'], ['🧹', '掃帚=broom', '掃地=sweeps floors']]),

  // K2
  sort('sci-k2-life', -1, L_, '生物和非生物', 'Living and not living', ['生物=Living', '非生物=Not living'], [
    ['🐰', '兔子=rabbit', 0], ['🌳', '樹=tree', 0], ['🐜', '螞蟻=ant', 0], ['🌱', '幼苗=seedling', 0], ['👶', '嬰兒=baby', 0],
    ['🪨', '石頭=stone', 1], ['🚗', '汽車=car', 1], ['🧸', '玩具熊=teddy bear', 1], ['🥄', '匙羹=spoon', 1]]),
  sort('sci-k2-matter', -1, M, '浮和沉', 'Float or sink', ['浮=Floats', '沉=Sinks'], [
    ['🍃', '樹葉=leaf', 0], ['🦆', '玩具鴨=toy duck', 0], ['🏐', '皮球=ball', 0], ['🪵', '木塊=block of wood', 0],
    ['🪨', '石頭=stone', 1], ['🔑', '鐵鎖匙=iron key', 1], ['🪙', '硬幣=coin', 1], ['🥄', '金屬匙羹=metal spoon', 1]],
  '放進水裏，會浮還是沉？=In water, will it float or sink?'),
  match('sci-k2-earth', -1, E, '天氣和用品', 'Weather and what we use', [
    ['🌧️', '下雨天=rainy', '雨傘=umbrella'], ['☀️', '猛烈陽光=very sunny', '太陽帽=sun hat'], ['🥶', '寒冷=cold', '厚外套=warm coat'],
    ['🥵', '炎熱=hot', '風扇=fan'], ['🌙', '漆黑=dark', '電筒=torch']]),
  order('sci-k2-tech', -1, T, '洗手', 'Washing hands', [
    ['🚰', '弄濕雙手=wet your hands'], ['🧼', '加梘液=add soap'], ['🙌', '搓手=rub your hands'], ['💦', '沖水=rinse'], ['🧻', '抹乾=dry']]),

  // K3
  match('sci-k3-life', 0, L_, '動物的家', 'Animal homes', [
    ['🐦', '小鳥=bird', '鳥巢=nest'], ['🐝', '蜜蜂=bee', '蜂巢=hive'], ['🐟', '魚=fish', '水裏=water'],
    ['🐒', '猴子=monkey', '樹林=forest'], ['🐫', '駱駝=camel', '沙漠=desert'], ['🐧', '帝企鵝=emperor penguin', '南極=Antarctica']]),
  sort('sci-k3-matter', 0, M, '磁石吸得起嗎', 'Will a magnet pick it up?', ['吸得起=Yes', '吸不起=No'], [
    ['📎', '鐵造萬字夾=steel paper clip', 0], ['🔩', '鐵螺絲=iron screw', 0], ['🧷', '鋼扣針=steel safety pin', 0], ['📌', '鐵圖釘=iron drawing pin', 0],
    ['📄', '紙=paper', 1], ['🪵', '木塊=wood', 1], ['🧽', '海綿=sponge', 1], ['🥤', '塑膠杯=plastic cup', 1]]),
  order('sci-k3-earth', 0, E, '植物生長', 'How a plant grows', [
    ['🌰', '種子=seed'], ['🌱', '發芽=shoot'], ['🌿', '長出葉子=leaves grow'], ['🌼', '開花=flower'], ['🍅', '結果=fruit']]),
  sort('sci-k3-tech', 0, T, '用電和不用電', 'Does it use electricity?', ['用電=Uses electricity', '不用電=No electricity'], [
    ['📺', '電視=television', 0], ['💻', '電腦=computer', 0], ['🧊', '雪櫃=fridge', 0], ['📱', '手提電話=phone', 0],
    ['📘', '圖書=book', 1], ['✂️', '剪刀=scissors', 1], ['🪀', '搖搖=yo-yo', 1], ['🧹', '掃帚=broom', 1]]),

  // P1
  match('sci-p1-life', 1, L_, '身體部分', 'Body parts and their jobs', [
    ['👀', '眼睛=eyes', '看東西=seeing'], ['👂', '耳朵=ears', '聽聲音=hearing'], ['🦷', '牙齒=teeth', '咬碎食物=chewing'],
    ['🦵', '腿=legs', '走路=walking'], ['✋', '手=hands', '拿東西=holding'], ['👃', '鼻子=nose', '呼吸和聞氣味=breathing and smelling']]),
  sort('sci-p1-matter', 1, M, '光源', 'Sources of light', ['會發光=Gives its own light', '不會發光=Does not'], [
    ['☀️', '太陽=the Sun', 0], ['🕯️', '點燃的蠟燭=lit candle', 0], ['💡', '亮着的燈泡=lit bulb', 0], ['🔥', '火=fire', 0],
    ['🌙', '月亮=the Moon', 1], ['🪞', '鏡子=mirror', 1], ['📘', '書本=book', 1], ['🥄', '金屬匙=metal spoon', 1]]),
  pick('sci-p1-earth', 1, E, '地球、水和空氣', 'Earth, water and air', [
    ['太陽從哪一個方向升起？', 'In which direction does the Sun rise?', '東方=East|西方=West|北方=North|南方=South'],
    ['太陽在哪一個方向落下？', 'In which direction does the Sun set?', '西方=West|東方=East|北方=North|南方=South'],
    ['地球表面大部分被甚麼覆蓋？', 'What covers most of the Earth’s surface?', '海洋=Ocean|沙漠=Desert|森林=Forest|城市=Cities'],
    ['包圍着地球的空氣層叫做甚麼？', 'What do we call the layer of air around the Earth?', '大氣層=Atmosphere|海洋=Ocean|泥土=Soil|岩石=Rock'],
    ['太陽出來時是一天的甚麼時候？', 'When the Sun is up, it is…', '白天=daytime|黑夜=night|午夜=midnight'],
    ['海水嘗起來是甚麼味道？', 'What does sea water taste like?', '鹹=Salty|甜=Sweet|酸=Sour|苦=Bitter'],
    ['以下哪一樣做法能保護海洋？', 'Which helps to protect the ocean?', '不亂拋垃圾=Not littering|把膠袋丟進海=Throwing bags into the sea|浪費食水=Wasting water'],
    ['人沒有以下哪一樣，幾分鐘也活不下去？', 'Which can we not live without for even a few minutes?', '空氣=Air|玩具=Toys|糖果=Sweets|電視=Television'],
    ['屏幕上的影子是怎樣形成的？', 'What makes the shadow on the screen?', '卡紙擋住部分光線=The card blocks some of the light|卡紙自己發光=The card gives off light|屏幕自己變黑=The screen turns black on its own', { type: 'science-shadow' }, null, '手電筒照向屏幕，但卡紙擋住了部分光線。移開卡紙，光便能照到那一部分。=The torch shines towards the screen, but the card blocks some of its light. When the card moves away, light can reach that area.'],
  ]),
  sort('sci-p1-tech', 1, T, '善用電子產品', 'Using screens wisely', ['好習慣=Good habit', '壞習慣=Bad habit'], [
    ['⏰', '限時使用平板=limiting tablet time', 0], ['💡', '在光線充足處閱讀屏幕=using screens in good light', 0], ['🌳', '休息時望遠處=looking far away on breaks', 0], ['🙋', '先問家長才下載=asking before downloading', 0],
    ['🛌', '躺在牀上看手機=using a phone lying in bed', 1], ['🚶', '邊走路邊看手機=walking while looking at a phone', 1], ['🌃', '玩遊戲到深夜=gaming late at night', 1], ['🍜', '邊吃飯邊看影片=watching videos at meals', 1]]),

  // P2
  match('sci-p2-life', 2, L_, '植物的部分', 'Parts of a plant', [
    ['', '根=roots', '吸收水分=take in water'], ['', '莖=stem', '支撐和運送水分=holds up and carries water'], ['', '葉=leaves', '製造食物=make food'],
    ['', '花=flower', '幫助繁殖=help make seeds'], ['', '果實=fruit', '保護種子=protects the seeds']]),
  sort('sci-p2-matter', 2, M, '推和拉', 'Push or pull', ['推=Push', '拉=Pull'], [
    ['🛒', '把購物車向前送=sending a trolley forward', 0], ['🚪', '關上向外開的門=shutting a door away from you', 0], ['🔘', '按門鈴=pressing a doorbell', 0], ['⚽', '踢足球出去=kicking a ball away', 0],
    ['🗄️', '打開抽屜=opening a drawer', 1], ['🪢', '拔河=tug of war', 1], ['🧳', '拖着行李喼=dragging a suitcase behind you', 1], ['🌱', '拔蘿蔔=pulling up a radish', 1]]),
  pick('sci-p2-earth', 2, E, '天氣和四季', 'Weather and seasons', [
    ['量度氣温要用甚麼？', 'What do we use to measure air temperature?', '温度計=Thermometer|直尺=Ruler|磅=Scales|指南針=Compass'],
    ['雷暴時應該怎樣做？', 'What should you do in a thunderstorm?', '留在室內=Stay indoors|在大樹下避雨=Shelter under a tall tree|游泳=Go swimming|放風箏=Fly a kite'],
    ['懸掛八號風球時，應該怎樣做？', 'What should you do when Typhoon Signal No. 8 is up?', '留在安全的室內=Stay safely indoors|到海邊看浪=Watch waves by the sea|去郊外遠足=Go hiking'],
    ['哪一個季節通常最炎熱？', 'Which season is usually the hottest?', '夏季=Summer|冬季=Winter|春季=Spring|秋季=Autumn'],
    ['哪一個季節很多樹木長出新芽？', 'In which season do many trees grow new shoots?', '春季=Spring|冬季=Winter|秋季=Autumn'],
    ['香港的秋天天氣通常怎樣？', 'What is autumn in Hong Kong usually like?', '涼爽乾燥=Cool and dry|寒冷下雪=Freezing and snowy|悶熱多雨=Humid and very rainy'],
    ['天文台發出紅色暴雨警告表示甚麼？', 'What does a red rainstorm warning mean?', '雨勢很大=Very heavy rain|天氣很熱=Very hot weather|風很乾=Very dry wind'],
    ['天氣寒冷時，有些鳥類會怎樣？', 'What do some birds do when it gets cold?', '飛到較暖的地方=Fly somewhere warmer|長出花朵=Grow flowers|潛到海底睡覺=Sleep on the sea bed'],
  ]),
  sort('sci-p2-tech', 2, T, '磁石', 'Magnets', ['會互相吸引=Attract', '會互相排斥=Repel'], [
    ['🧲', 'N極靠近S極=N pole near S pole', 0], ['🧲', 'S極靠近N極=S pole near N pole', 0], ['📎', '磁石靠近鐵夾=magnet near a steel clip', 0], ['🔩', '磁石靠近鐵釘=magnet near an iron nail', 0],
    ['🧲', 'N極靠近N極=N pole near N pole', 1], ['🧲', 'S極靠近S極=S pole near S pole', 1], ['🟥', '兩個北極面對面=two north poles face to face', 1], ['🟦', '兩個南極面對面=two south poles face to face', 1]]),

  // P3
  sort('sci-p3-life', 3, L_, '動物分類', 'Grouping animals', ['哺乳類=Mammal', '鳥類=Bird', '魚類=Fish'], [
    ['🐶', '狗=dog', 0], ['🐘', '大象=elephant', 0], ['🐬', '海豚=dolphin', 0], ['🦇', '蝙蝠=bat', 0],
    ['🐧', '企鵝=penguin', 1], ['🦆', '鴨=duck', 1], ['🦉', '貓頭鷹=owl', 1], ['🐠', '熱帶魚=tropical fish', 2], ['🦈', '鯊魚=shark', 2]]),
  sort('sci-p3-matter', 3, M, '固體、液體和氣體', 'Solids, liquids and gases', ['固體=Solid', '液體=Liquid', '氣體=Gas'], [
    ['🧊', '冰=ice', 0], ['🪨', '石頭=stone', 0], ['📘', '書=book', 0], ['💧', '水=water', 1], ['🥛', '牛奶=milk', 1], ['🛢️', '食油=cooking oil', 1],
    ['💨', '水蒸氣=water vapour', 2], ['🎈', '氣球裏的空氣=air in a balloon', 2], ['🫧', '二氧化碳=carbon dioxide', 2]]),
  order('sci-p3-earth', 3, E, '水循環', 'The water cycle', [
    ['☀️', '太陽令海水受熱=the Sun warms the sea'], ['💨', '水蒸發成水蒸氣=water evaporates'], ['☁️', '水蒸氣遇冷凝結成雲=vapour cools and forms clouds'],
    ['🌧️', '雨水降落地面=rain falls'], ['🏞️', '水沿河流回到大海=rivers carry it back to the sea']]),
  match('sci-p3-tech', 3, T, '簡單機械和能量', 'Simple machines and energy', [
    ['🛝', '斜面=slope', '省力地把重物移上高處=raises loads with less force'], ['🛞', '滾軸=rollers', '減少摩擦搬重物=move loads with less friction'],
    ['🚩', '定滑輪=fixed pulley', '改變用力方向=changes the direction of pull'], ['💡', '燈泡=light bulb', '電能變成光能=electricity to light'],
    ['🔊', '揚聲器=speaker', '電能變成聲能=electricity to sound'], ['🌀', '風扇=fan', '電能變成動能=electricity to movement']]),

  // P4
  chainSkill({
    id: 'sci-p4-life', grade: 4, strand: L_, name: N('食物鏈', 'Food chains'),
    ask: '按食物鏈次序點選，由製造食物的開始。=Tap in food chain order, starting with the food maker.',
    hint: '植物能自己製造食物。=Plants make their own food.',
    chains: [
      [['🌿', '水草=water plants'], ['🦐', '蝦=shrimp'], ['🐟', '小魚=small fish'], ['🦅', '魚鷹=osprey']],
      [['🌱', '草=grass'], ['🦗', '蚱蜢=grasshopper'], ['🐸', '青蛙=frog'], ['🐍', '蛇=snake']],
      [['🍃', '樹葉=leaves'], ['🐛', '毛蟲=caterpillar'], ['🐦', '小鳥=small bird'], ['🦅', '鷹=eagle']],
      [['🌾', '稻株=rice plant'], ['🐭', '田鼠=field mouse'], ['🐍', '蛇=snake'], ['🦅', '鷹=eagle']],
    ],
    followUp: (first, second) => ({
      text: N(`如果${first.zh}消失了，${second.zh}會怎樣？為甚麼？`, `What might happen to the ${second.en} population if its food source disappears? Why?`),
      key: N(`${second.zh}會因缺少食物而減少。`, `The ${second.en} would have less food, so its numbers could fall.`),
    }),
  }),
  pick('sci-p4-fair', 4, T, '公平測試', 'Fair tests', [
    ['比較哪一種紙巾吸水較多，哪一項應保持相同？', 'You are comparing which paper towel soaks up more water. What should stay the same?', '紙巾的大小=The size of each piece|紙巾的種類=The type of towel|吸到的水量=The amount of water soaked up', null, ['為甚麼要保持這一項相同？=Why must it stay the same?', '否則無法知道差別是由紙巾種類還是大小造成。=Otherwise we cannot tell whether the type or the size caused the difference.']],
    ['比較哪一種紙巾吸水較多，應改變哪一項？', 'You are comparing which paper towel soaks up more water. What should you change?', '紙巾的種類=The type of towel|水的份量=How much water you pour out|浸泡的時間=How long it soaks'],
    ['比較金屬匙和木匙哪一個傳熱較快，哪一項應保持相同？', 'You are testing whether a metal or a wooden spoon passes on heat faster. What should stay the same?', '熱水的温度=The starting water temperature|匙的材料=What the spoon is made of|匙柄上的蠟融化所需的時間=The time the wax on the handle takes to melt'],
    ['測試光照對植物生長的影響，哪一項應該改變？', 'You are testing how light affects plant growth. What should you change?', '光照多少=The amount of light|澆水多少=The amount of water|植物的種類=The kind of plant', null, ['說出一項應保持相同的事，並解釋原因。=Name one thing to keep the same and say why.', '例如水量相同，這樣生長的差別才是由光造成。=For example the same water, so any difference in growth comes from the light.']],
    ['測試水温對糖溶解快慢的影響，哪一項應保持相同？', 'You are testing how water temperature affects how fast sugar dissolves. What should stay the same?', '糖的份量=The amount of sugar|水的温度=The water temperature|溶解所需時間=The time taken to dissolve'],
    ['想知道斜度如何影響玩具車行駛的距離，圖中的測試應怎樣改良？', 'You want to find out how ramp steepness affects how far a toy car travels. How should you improve this test?', '兩次都用同一輛車=Use the same car on both ramps|把兩塊斜板調至同一斜度=Make both ramps equally steep|用手推其中一輛車=Give one car a push', { type: 'science-ramps', differentCars: true }, ['為甚麼要這樣改良？=Why would that make the test fairer?', '車輛不同也可能影響行駛的距離。=Different cars could travel different distances even on the same slope.'], '要測試斜度的影響，應改變斜度，但保持其他條件相同，例如使用同一輛車。=To test the effect of steepness, change the slope and keep other conditions the same, including which car you use.'],
    ['兩次都用同一輛玩具車，從斜板頂放手。要比較斜度對行駛距離的影響，應量度甚麼？', 'You let the same toy car roll from the top of each ramp. What should you measure to compare how far it rolls?', '車子離開斜板後到停止點的距離=The distance from the bottom of each ramp to where the car stops|玩具車的高度=The height of the toy car|試驗開始時的室温=The room temperature at the start', { type: 'science-ramps', differentCars: false }],
    ['為甚麼實驗最好重複做幾次？', 'Why is it a good idea to repeat a test several times?', '令結果更可靠=It makes the result more reliable|令實驗更快=It makes the test quicker|令結果一定相同=It forces the results to match'],
    ['小明比較兩種肥料時，一盆放窗邊，一盆放櫃內。問題在哪裏？', 'Ming compares two plant foods with one pot by the window and one in a cupboard. What is wrong?', '兩盆的光照不同=The pots get different light|用了兩盆植物=He used two pots|用了兩種肥料=He used two plant foods'],
    ['比較哪種杯保温較好，量度甚麼最合適？', 'You are testing which cup keeps water warm best. What should you measure?', '一段時間後的水温=The water temperature after a set time|杯的顏色=The colour of each cup|杯的價錢=The price of each cup'],
  ], '一次只改變一項。=Change only one thing at a time.'),
  sort('sci-p4-matter', 4, M, '物理變化和化學變化', 'Physical or chemical change', ['物理變化=Physical', '化學變化=Chemical'], [
    ['🧊', '冰塊融化=ice melting', 0], ['✂️', '把紙剪開=cutting paper', 0], ['🧂', '鹽溶在水裏=salt dissolving in water', 0], ['💨', '水沸騰=water boiling', 0],
    ['🔥', '紙燃燒=paper burning', 1], ['🔩', '鐵釘生鏽=a nail rusting', 1], ['🥚', '煮熟雞蛋=boiling an egg', 1], ['🍞', '麵包烤焦=toast burning', 1]]),
  pick('sci-p4-earth', 4, E, '天氣、氣候和四季', 'Weather, climate and seasons', [
    ['地球分為哪三層？', 'Which three layers make up the Earth?', '地殼、地幔、地核=Crust, mantle, core|泥土、沙、水=Soil, sand, water|海洋、陸地、空氣=Sea, land, air'],
    ['日夜交替主要是因為甚麼？', 'What mainly causes day and night?', '地球自轉=The Earth spinning|太陽繞着地球轉=The Sun circling the Earth|雲遮住太陽=Clouds covering the Sun|月亮繞地球轉=The Moon circling the Earth'],
    ['四季形成的主要原因是甚麼？', 'What is the main cause of the seasons?', '地軸傾斜並繞太陽公轉=The tilted Earth circling the Sun|地球離月亮遠近=Distance from the Moon|地球自轉的快慢=How fast the Earth spins'],
    ['「氣候」指的是甚麼？', 'What does “climate” mean?', '一個地方長期的天氣情況=The usual weather of a place over many years|今天下午的天氣=This afternoon’s weather|某一小時的氣温=The temperature in one hour'],
    ['哪一種氣體增加會加劇全球暖化？', 'More of which gas adds to global warming?', '二氧化碳=Carbon dioxide|氧氣=Oxygen|氮氣=Nitrogen|氦氣=Helium'],
    ['以下哪一樣有助減慢全球暖化？', 'Which helps to slow global warming?', '乘搭公共交通=Taking public transport|整天開冷氣=Leaving the air conditioner on|砍伐樹木=Cutting down trees'],
    ['香港常見的花崗岩屬於甚麼？', 'Granite, common in Hong Kong, is a kind of…', '岩石=rock|泥土=soil|金屬=metal|塑膠=plastic'],
    ['地球自轉一周大約需要多久？', 'About how long does the Earth take to spin once?', '一天=One day|一個月=One month|一年=One year|一小時=One hour'],
    ['地球繞太陽一周大約需要多久？', 'About how long does the Earth take to circle the Sun?', '一年=One year|一天=One day|一個月=One month|一星期=One week'],
  ]),
  sort('sci-p4-tech', 4, T, '導電體和絕緣體', 'Conductors and insulators', ['導電=Conducts', '不導電=Does not'], [
    ['🔑', '銅鎖匙=brass key', 0], ['📎', '鋼造萬字夾=steel paper clip', 0], ['🥄', '不鏽鋼匙=steel spoon', 0], ['🪙', '金屬硬幣=metal coin', 0],
    ['🪵', '乾木條=dry wooden stick', 1], ['🧤', '橡膠手套=rubber glove', 1], ['🥤', '塑膠飲管=plastic straw', 1], ['📄', '乾紙條=dry paper strip', 1]]),

  // P5
  match('sci-p5-life', 5, L_, '人體系統', 'Body organs', [
    ['', '肺=lungs', '交換氧氣和二氧化碳=swap oxygen and carbon dioxide'], ['', '胃=stomach', '攪拌和消化食物=churns and digests food'],
    ['', '小腸=small intestine', '吸收大部分養分=absorbs most nutrients'], ['', '大腸=large intestine', '吸收水分=takes back water'],
    ['', '口腔=mouth', '咀嚼食物=chews food'], ['', '氣管=windpipe', '把空氣送到肺=carries air to the lungs']]),
  sort('sci-p5-matter', 5, M, '可逆和不可逆的變化', 'Reversible or not', ['可逆=Can be reversed', '不可逆=Cannot'], [
    ['💧', '水結成冰=water freezing', 0], ['🍫', '朱古力融化=chocolate melting', 0], ['🧂', '糖溶在水裏=sugar dissolving', 0], ['🕯️', '蠟熔化=wax melting', 0],
    ['🔥', '木柴燃燒=wood burning', 1], ['🔩', '鐵生鏽=iron rusting', 1], ['🍳', '煎雞蛋=frying an egg', 1], ['🎂', '把麪糊焗成蛋糕=baking a cake', 1]]),
  pick('sci-p5-earth', 5, E, '太陽系和地貌', 'Solar system and landforms', [
    ['太陽系中最大的行星是哪一顆？', 'Which is the largest planet in the Solar System?', '木星=Jupiter|地球=Earth|火星=Mars|金星=Venus'],
    ['哪一顆行星最接近太陽？', 'Which planet is closest to the Sun?', '水星=Mercury|金星=Venus|地球=Earth|海王星=Neptune'],
    ['地球是由太陽數起的第幾顆行星？', 'Counting from the Sun, which planet is the Earth?', '第三顆=Third|第一顆=First|第二顆=Second|第四顆=Fourth'],
    ['以下哪一個是恆星？', 'Which of these is a star?', '太陽=The Sun|月球=The Moon|火星=Mars|地球=Earth'],
    ['哪一顆行星有明顯的光環？', 'Which planet has the most obvious rings?', '土星=Saturn|水星=Mercury|金星=Venus|火星=Mars'],
    ['化石通常在哪一類岩石中找到？', 'In which kind of rock are fossils usually found?', '沉積岩=Sedimentary rock|火成岩=Igneous rock|玻璃=Glass'],
    ['地震主要由甚麼引起？', 'What mainly causes earthquakes?', '地殼板塊活動=Movement of the Earth’s plates|大風吹過=Strong winds|月圓=A full Moon'],
    ['河水長年沖刷最可能形成甚麼？', 'What is a river most likely to carve out over a very long time?', '峽谷=A valley gorge|沙漠=A desert|火山=A volcano|冰川=A glacier'],
    ['加熱後的空氣會怎樣？', 'What does heated air do?', '上升=Rises|下沉=Sinks|消失=Disappears|結冰=Freezes'],
  ]),
  match('sci-p5-tech', 5, T, '能量轉換', 'Energy changes', [
    ['☀️', '太陽能板=solar panel', '光能→電能=light to electricity'], ['🍞', '多士爐=toaster', '電能→熱能=electricity to heat'],
    ['🚲', '單車發電機=bike dynamo', '動能→電能=movement to electricity'], ['🕯️', '蠟燭=candle', '化學能→光和熱=chemical energy to light and heat'],
    ['🎸', '彈結他=plucking a guitar', '動能→聲能=movement to sound'], ['🌀', '電風扇=electric fan', '電能→動能=electricity to movement']]),

  // P6
  pick('sci-p6-cells', 6, L_, '細胞和顯微鏡', 'Cells and microscopes', [
    ['生物的基本單位是甚麼？', 'What is the basic unit of living things?', '細胞=Cell|器官=Organ|系統=System'],
    ['圖中是哪一種細胞？', 'Which kind of cell is shown?', '植物細胞=A plant cell|動物細胞=An animal cell|兩者都不是=Neither', { type: 'cell', plant: true }, ['寫出一個你的判斷根據。=Give one reason for your answer.', '它有細胞壁（或葉綠體）。=It has a cell wall (or chloroplasts).']],
    ['圖中是哪一種細胞？', 'Which kind of cell is shown?', '動物細胞=An animal cell|植物細胞=A plant cell|兩者都不是=Neither', { type: 'cell', plant: false }, ['寫出一個你的判斷根據。=Give one reason for your answer.', '它沒有細胞壁和葉綠體。=It has no cell wall and no chloroplasts.']],
    ['植物細胞有而動物細胞沒有的是甚麼？', 'What do plant cells have that animal cells do not?', '細胞壁=Cell wall|細胞膜=Cell membrane|細胞核=Nucleus'],
    ['控制細胞活動的是哪一部分？', 'Which part controls what the cell does?', '細胞核=Nucleus|細胞壁=Cell wall|細胞膜=Cell membrane'],
    ['控制物質進出細胞的是哪一部分？', 'Which part controls what goes in and out of the cell?', '細胞膜=Cell membrane|細胞核=Nucleus|葉綠體=Chloroplast'],
    ['植物細胞中哪一部分幫助製造食物？', 'Which part of a plant cell helps make food?', '葉綠體=Chloroplast|細胞核=Nucleus|細胞膜=Cell membrane'],
    ['用甚麼儀器觀察細胞？', 'Which instrument do we use to see cells?', '顯微鏡=Microscope|望遠鏡=Telescope|指南針=Compass'],
    ['用顯微鏡時，應先用哪一個物鏡？', 'Which lens should you start with on a microscope?', '放大倍數最低的=The lowest power|放大倍數最高的=The highest power|隨便一個=Any one'],
  ], '想想細胞各部分的工作。=Think about the job of each part of a cell.'),
  sort('sci-p6-life', 6, L_, '身體系統', 'Which body system?', ['循環系統=Circulatory', '泌尿系統=Urinary', '神經系統=Nervous'], [
    ['❤️', '心臟=heart', 0], ['🩸', '血管=blood vessels', 0], ['🔴', '血液=blood', 0], ['🫘', '腎臟=kidneys', 1], ['💧', '膀胱=bladder', 1], ['🚰', '輸尿管=ureters', 1],
    ['🧠', '腦=brain', 2], ['🦴', '脊髓=spinal cord', 2], ['⚡', '神經=nerves', 2]]),
  sort('sci-p6-matter', 6, M, '反射和折射', 'Reflection or refraction', ['光的反射=Reflection', '光的折射=Refraction'], [
    ['🪞', '照鏡子=seeing yourself in a mirror', 0], ['🔭', '潛望鏡看見牆後=a periscope seeing over a wall', 0], ['🏞️', '湖面出現倒影=a reflection on a lake', 0], ['🚗', '車的後視鏡=a car mirror', 0],
    ['🥢', '水中的筷子像折斷=a chopstick looking bent in water', 1], ['🏊', '泳池看起來較淺=a pool looking shallower', 1], ['🔍', '放大鏡放大字=a magnifying glass', 1], ['👓', '眼鏡鏡片改變光路=spectacle lenses bending light', 1]]),
  pick('sci-p6-earth', 6, E, '太陽、地球和月球', 'Sun, Earth and Moon', [
    ['月球為甚麼看起來會發光？', 'Why does the Moon look bright?', '它反射太陽光=It reflects sunlight|它自己燃燒=It is burning|它反射城市燈光=It reflects city lights'],
    ['從圖中地球上被影子遮到的地方看，會看到甚麼現象？', 'What would someone in the shadow on Earth see?', '日食=A solar eclipse|月食=A lunar eclipse|滿月=A full Moon', { type: 'science-eclipse', solar: true }, null, '月球在太陽和地球之間。從地球上月影覆蓋的地方看，月球會遮住部分或整個太陽。=The Moon passes between the Sun and Earth. From the shadow on Earth, the Moon appears to cover part or all of the Sun.'],
    ['圖中月球進入影子。這是甚麼現象？', 'In the diagram, the Moon passes into a shadow. What event is shown?', '月食=A lunar eclipse|日食=A solar eclipse|日落=Sunset', { type: 'science-eclipse', solar: false }, null, '地球在太陽和月球之間。月球進入地球的影子，便發生月食。=Earth is between the Sun and Moon. A lunar eclipse happens when the Moon passes into Earth’s shadow.'],
    ['月球繞地球一周大約需要多久？', 'About how long does the Moon take to go round the Earth?', '一個月=A month|一天=A day|一年=A year|一星期=A week'],
    ['潮汐漲退主要受甚麼影響？', 'What mainly causes the tides?', '月球的引力=The Moon’s gravity|船隻的數目=The number of ships|雨量=Rainfall'],
    ['農曆十五晚上通常看到甚麼月相？', 'What Moon do we usually see on the 15th of a lunar month?', '滿月=Full Moon|新月=New Moon|上弦月=First quarter'],
    ['煤和石油是甚麼？', 'What are coal and oil?', '化石燃料=Fossil fuels|可再生能源=Renewable energy|金屬=Metals'],
    ['觀察太陽時，應該怎樣做？', 'How should you look at the Sun safely?', '用合格的濾光工具=Use a proper solar filter|直接用肉眼看=Look straight at it|用望遠鏡直接看=Point binoculars at it'],
    ['以下哪一種是可再生能源？', 'Which is a renewable energy source?', '風能=Wind|煤=Coal|石油=Oil|天然氣=Natural gas'],
  ]),
  sort('sci-p6-tech', 6, T, '槓桿、滑輪和齒輪', 'Levers, pulleys and gears', ['槓桿=Lever', '滑輪=Pulley', '齒輪=Gears'], [
    ['✂️', '剪刀=scissors', 0], ['🎢', '蹺蹺板=seesaw', 0], ['🔨', '用鎚拔釘=a hammer pulling a nail', 0], ['🥢', '筷子=chopsticks', 0],
    ['🚩', '升旗滑車=flagpole wheel', 1], ['🏗️', '吊臂的繩輪=crane rope wheels', 1], ['🪣', '井口的繩輪=well rope wheel', 1],
    ['⚙️', '手動打蛋器的齒=cogs in a hand whisk', 2], ['🕰️', '鐘錶內的齒=cogs in a clock', 2], ['🚲', '單車齒盤和飛輪=bicycle cogs', 2]]),
];
