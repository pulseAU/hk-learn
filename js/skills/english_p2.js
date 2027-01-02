// English for P4 to P6. Follows the EDB English Language Curriculum Guide (P1 to P6), Key Stage 2
// grammar items: simple past, comparison, question words, present perfect, future forms, modal
// verbs, connectives, the first conditional and word forms, plus short reading passages.

import { bi } from '../util.js';
import { Q, itemSkill, readSkill } from './lang.js';
import { C, fill } from './en_util.js';

// ---------------------------------------------------------------- P4

// [sentence, answer, wrongs, tier]
const PAST = [
  ['Yesterday I ___ to the park.', 'went', 'go|going|goed', 1], ['Last week we ___ a movie.', 'saw', 'see|seen|seed', 1], ['She ___ a new bag last Sunday.', 'bought', 'buy|buyed|buying', 1],
  ['They ___ football after school yesterday.', 'played', 'play|plays|playing', 1], ['He ___ his homework last night.', 'did', 'do|does|doed', 1], ['I ___ breakfast at seven this morning.', 'had', 'have|haves|haved', 1],
  ['We ___ to the museum by bus.', 'went', 'go|goes|gone', 1], ['My mother ___ a cake yesterday.', 'made', 'make|maked|makes', 1], ['Last week the boy ___ a letter to his friend.', 'wrote', 'write|writed|written', 2],
  ['Tom ___ his bike to school last year.', 'rode', 'ride|rided|ridden', 2], ['Yesterday the children ___ a song in the hall.', 'sang', 'sing|singed|sung', 2], ['Amy ___ her keys on the train yesterday.', 'lost', 'lose|losed|loses', 2],
  ['We ___ a lot of fish at the market last Saturday.', 'ate', 'eat|eated|eaten', 2], ['The teacher ___ us a story last week.', 'told', 'tell|telled|tells', 2], ['It ___ heavily all day yesterday.', 'rained', 'rain|rains|raining', 1],
  ['During yesterday’s match, he ___ the ball very hard.', 'kicked', 'kick|kicks|kicking', 1], ['Yesterday she ___ the door slowly.', 'opened', 'open|opens|opening', 1], ['I ___ hard for the test last week.', 'studied', 'study|studyed|studies', 2],
  ['On its last trip, the bus ___ at the corner.', 'stopped', 'stop|stoped|stops', 2], ['My uncle ___ me a present on my birthday.', 'gave', 'give|gived|given', 2], ['The bird ___ away when we came near.', 'flew', 'fly|flyed|flown', 3],
  ['Yesterday I ___ my wallet in the shop.', 'left', 'leave|leaved|leaves', 3], ['We ___ our grandparents last Sunday.', 'visited', 'visit|visits|visiting', 1], ['Last night he ___ his friend at the station.', 'met', 'meet|meeted|meets', 2],
  ['Did you ___ the film yesterday?', 'enjoy', 'enjoyed|enjoys|enjoying', 3], ['She did not ___ the answer.', 'know', 'knew|knows|known', 3], ['___ he go to school by bus last week?', 'Did', 'Do|Does|Was', 3],
  ['We ___ in the sea last summer.', 'swam', 'swim|swimmed|swum', 3], ['Yesterday the tall man ___ over the fence.', 'jumped', 'jump|jumps|jumping', 1], ['The dog ___ its bone under the tree.', 'buried', 'bury|burys|burying', 3],
];
const p4Past = itemSkill({
  id: 'en-p4-past', grade: 4, strand: 'en-gram',
  name: bi('簡單過去時', 'Simple past tense'),
  tag: 'tense-mix',
  hint: bi('看看有沒有 yesterday、last week 這類過去的時間。規則動詞加 ed，不規則動詞要記住；有 did 時動詞用原形。', 'Look for past time words like yesterday or last week. Regular verbs add ed, irregular ones change. After did, use the plain verb.'),
  items: PAST.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) })),
});

// [sentence, answer, wrongs, tier]
const CMP = [
  ['My bag is ___ than yours.', 'heavier', 'more heavy|heavyer|heaviest', 1], ['Tom is ___ than his brother.', 'taller', 'more tall|tallest|tallter', 1], ['This box is ___ than that one.', 'bigger', 'biger|more big|biggest', 1],
  ['Today is ___ than yesterday.', 'hotter', 'hoter|more hot|hottest', 1], ['Amy is ___ than Betty.', 'happier', 'more happy|happyer|happiest', 2], ['This test is ___ than the last one.', 'easier', 'more easy|easyer|easiest', 2],
  ['Our classroom is ___ than yours.', 'larger', 'more large|largeer|largest', 2], ['Your English is ___ than mine.', 'better', 'gooder|more good|best', 2], ['This film is ___ than that one.', 'worse', 'more bad|worst|more worse', 3],
  ['This book is ___ than that one.', 'more interesting', 'interestinger|most interesting|more interest', 2], ['The blue dress is ___ than the red one.', 'more expensive', 'expensiver|most expensive|more expensively', 2],
  ['Peter is the ___ boy in our class.', 'tallest', 'taller|most tall|tall', 1], ['This is the ___ day of the year.', 'hottest', 'hotter|most hot|hotest', 2], ['She is the ___ girl in the team.', 'fastest', 'faster|most fast|fastter', 1],
  ['Mount Everest is the ___ mountain in the world.', 'highest', 'higher|most high|more high', 2], ['That was the ___ film I have ever seen.', 'most exciting', 'excitingest|more exciting|exciting', 3], ['Today is the ___ day of my life.', 'happiest', 'happyest|most happy|happier', 2],
  ['My mother is a ___ cook than my father.', 'better', 'more good|gooder|best', 3], ['A lion is ___ than a cat.', 'stronger', 'more strong|strongest|strongger', 1], ['The blue whale is the ___ animal in the sea.', 'biggest', 'bigger|most big|bigest', 2],
  ['He runs ___ than I do.', 'faster', 'more fast|fastest|fastter', 2], ['Summer is ___ than spring.', 'hotter', 'more hot|hottest|hoter', 2], ['This is the ___ bag in the shop.', 'cheapest', 'cheaper|most cheap|cheapist', 2],
  ['Mary is the ___ student in our class.', 'most careful', 'carefulest|more careful|carefuler', 3],
];
const p4Compare = itemSkill({
  id: 'en-p4-compare', grade: 4, strand: 'en-gram',
  name: bi('比較級和最高級', 'Comparatives and superlatives'),
  tag: 'comparison-mix',
  hint: bi('兩個比較用 -er 或 more，三個以上用 -est 或 most。短的字加 er／est，長的字用 more／most。', 'Two things use er or more. Three or more use est or most. Short words add er or est, long words use more or most.'),
  items: CMP.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) })),
});

// [sentence, answer, wrongs, tier]
const WH = [
  ['___ is your birthday? It is in May.', 'When', 'Where|Who|Why', 1], ['___ do you live? I live in Kowloon.', 'Where', 'When|Who|Why', 1], ['___ is that man? He is my uncle.', 'Who', 'What|Where|When', 1],
  ['___ is your favourite colour? It is blue.', 'What', 'Who|Where|When', 1], ['___ are you late? Because the bus was late.', 'Why', 'Who|When|Where', 1], ['___ do you go to school? I go by MTR.', 'How', 'Who|Where|Which', 1],
  ['___ books do you have? I have six.', 'How many', 'How much|How long|How old', 2], ['___ is this pen? It is ten dollars.', 'How much', 'How many|How long|How old', 2], ['___ is your sister? She is eight.', 'How old', 'How long|How many|How much', 2],
  ['___ is your bag, the red one or the blue one?', 'Which', 'Who|When|Why', 2], ['___ bag is this? It is Tom\'s.', 'Whose', 'Who|Which|Where', 2], ['___ is the film? It is two hours long.', 'How long', 'How old|How many|How much', 3],
  ['___ do you get up? At six o\'clock.', 'What time', 'How time|Which time|Whose time', 2], ['___ do you play football? Twice a week.', 'How often', 'How long|How many|How much', 3], ['___ is the weather today? It is sunny.', 'How', 'Who|Which|When', 2],
  ['___ is your teacher? Miss Chan is my teacher.', 'Who', 'What|Where|Whose', 1], ['___ are you doing? I am reading.', 'What', 'Who|When|Whose', 1], ['___ is the bank? It is next to the post office.', 'Where', 'When|Who|Why', 1],
  ['___ is taller, Tom or Peter?', 'Who', 'Whose|How|Where', 2], ['___ do you like, apples or oranges?', 'Which', 'Whose|Who|Why', 2], ['___ water is there in the bottle? Half a litre.', 'How much', 'How many|How long|How old', 3],
];
const p4Wh = itemSkill({
  id: 'en-p4-wh', grade: 4, strand: 'en-gram',
  name: bi('疑問詞', 'Question words'),
  tag: 'wh-mix',
  hint: bi('看看回答說的是時間、地點、人物、原因、數量，還是方法，再選對應的疑問詞。', 'Check what the answer gives, a time, a place, a person, a reason, an amount or a way, then pick the matching question word.'),
  items: WH.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`根據答案，這裏要用 ${a}。`, `From the answer, the question word is ${a}.`) })),
});

// ---------------------------------------------------------------- P5

// [sentence, answer, wrongs, tier]
const PERF = [
  ['I have ___ that film three times.', 'seen', 'saw|see|seeing', 1], ['She has ___ her homework.', 'done', 'did|do|doing', 1], ['We have ___ here for five years.', 'lived', 'live|living|lives', 1],
  ['He has just ___ lunch.', 'had', 'has|have|having', 1], ['They have ___ to Japan twice.', 'been', 'was|be|being', 2], ['Have you ever ___ a horse?', 'ridden', 'rode|ride|riding', 2],
  ['My brother has ___ his leg.', 'broken', 'broke|break|breaking', 2], ['I have ___ a letter to my pen pal.', 'written', 'wrote|write|writing', 2], ['We have known each other ___ 2020.', 'since', 'for|from|during', 2],
  ['We have known each other ___ three years.', 'for', 'since|from|during', 2], ['I have ___ finished my homework. (it is finished)', 'already', 'yet|ever|never', 2], ['Have you finished your homework ___?', 'yet', 'ever|never|since', 2],
  ['Have you ___ been to Australia?', 'ever', 'yet|since|for', 2], ['She has ___ eaten sushi. It is her first time.', 'never', 'ever|already|since', 3], ['The bus ___ not arrived yet.', 'has', 'have|is|does', 3],
  ['___ you seen my pencil case?', 'Have', 'Has|Did|Are', 3], ['He has ___ his keys, so he cannot get in.', 'lost', 'lose|losing|losed', 1], ['I have ___ my breakfast already.', 'eaten', 'ate|eat|eating', 2],
  ['Tom has ___ his room this morning.', 'cleaned', 'clean|cleaning|cleans', 1], ['It has ___ raining since morning.', 'been', 'being|was|be', 3], ['We have ___ the answer. Now we can start.', 'found', 'find|finding|finded', 2],
  ['She has lived in Hong Kong ___ she was born.', 'since', 'for|from|during', 3], ['They have ___ for an hour. Let us stop.', 'worked', 'work|working|works', 3], ['Have you ___ your teeth?', 'brushed', 'brush|brushing|brushes', 1],
];
const p5Perfect = itemSkill({
  id: 'en-p5-perfect', grade: 5, strand: 'en-gram',
  name: bi('現在完成時', 'Present perfect tense'),
  tag: 'tense-mix',
  hint: bi('have 或 has 後面用過去分詞（done, seen, been）。一段時間用 for，開始的時間點用 since。', 'After have or has use the past participle (done, seen, been). Use for with a length of time and since with a starting point.'),
  items: PERF.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) })),
});

// [sentence, answer, wrongs, tier]
const FUT = [
  ['Look at those dark clouds. It ___ rain.', 'is going to', 'will be|does|has', 2], ['I think it ___ be sunny tomorrow.', 'will', 'is going|does|has', 1], ['Tomorrow I ___ visit my grandmother. I have bought the tickets.', 'am going to', 'will be|does|did', 2],
  ['Don\'t worry. I ___ help you carry the bag.', 'will', 'am going|did|have', 2], ['Next week we ___ to the zoo.', 'are going', 'is going|goes|went', 1], ['She ___ a baby soon. The doctor said so.', 'is going to have', 'has|will has|had', 3],
  ['There ___ a test next Monday.', 'will be', 'will is|was|are being', 3], ['I am sure he ___ the race.', 'will win', 'won|is win|winning', 2], ['What are you going to ___ this weekend?', 'do', 'doing|did|does', 2],
  ['We ___ have a picnic tomorrow if it does not rain.', 'will', 'did|have|are going', 2], ['The train ___ at 9:30 tomorrow.', 'leaves', 'left|leaving|has left', 3], ['Where ___ you go next summer?', 'will', 'did|do be|has', 2],
  ['I ___ my homework tonight.', 'will do', 'did|done|does do', 1], ['It is going to ___ cold tomorrow.', 'be', 'is|being|was', 2], ['They ___ move to a new flat next month.', 'are going to', 'did|is going|has', 2],
  ['I think he ___ come to the party.', 'will not', 'is not|did not|has not', 3], ['Tom ___ in Class 6A next year.', 'will be', 'was|is being|will being', 2], ['Be careful! You ___ fall.', 'are going to', 'did|has|will fell', 3],
  ['___ you help me with my project tomorrow?', 'Will', 'Did|Are|Have', 2], ['I\'m tired. I ___ go to bed early tonight.', 'will', 'did|have|am going', 3], ['We ___ the school hall next week.', 'will clean', 'cleaned|cleans|have clean', 3],
  ['The sun ___ rise at six tomorrow.', 'will', 'did|has|is', 2], ['She says she ___ be a doctor when she grows up.', 'will', 'did|has|is', 2],
];
const p5Future = itemSkill({
  id: 'en-p5-future', grade: 5, strand: 'en-gram',
  name: bi('將來時', 'Talking about the future'),
  tag: 'tense-mix',
  hint: bi('已經有計劃或看到跡象用 be going to；臨時決定或估計用 will；will 後面動詞用原形。', 'Plans and clear signs use be going to. Quick decisions and guesses use will. After will the verb stays plain.'),
  items: FUT.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) })),
});

// [sentence, answer, wrongs, tier]
const MOD = [
  ['You ___ run in the corridor. It is dangerous.', 'must not', 'should|can|need', 1], ['You ___ wear a helmet when you ride a bike.', 'should', 'might not|did|are', 1], ['___ I borrow your pen, please?', 'May', 'Must|Did|Are', 1],
  ['My brother ___ swim when he was four.', 'could', 'can|must|is', 2], ['It is raining. You ___ take an umbrella.', 'should', 'must not|cannot|did', 1], ['You ___ bring any food. We have plenty.', 'do not need to', 'must not|cannot|did', 3],
  ['___ you speak Japanese?', 'Can', 'Are|Does|Is', 1], ['He ___ be at home. The light is on.', 'must', 'does|did|is', 3], ['I ___ do my homework before I can watch TV.', 'have to', 'am to|should to|must to', 2],
  ['You ___ eat so many sweets. They are bad for your teeth.', 'should not', 'must|can|will', 2], ['It ___ rain tomorrow, but I am not sure.', 'might', 'must to|had|did', 3], ['___ I come in, please?', 'May', 'Did|Am|Are', 1],
  ['Students ___ wear school uniform on school days.', 'must', 'might|could be|do', 2], ['She ___ play the piano very well. She has practised for years.', 'can', 'must to|might to|have', 1], ['You ___ be tired. You have been working all day.', 'must', 'must to|should to|do', 3],
  ['We ___ talk loudly in the library.', 'must not', 'should|may|can', 1], ['If you feel ill, you ___ see a doctor.', 'should', 'cannot|did|are', 2], ['___ you pass me the salt, please?', 'Could', 'Must|Should|Might', 2],
  ['You ___ finish your lunch. It is up to you.', 'do not have to', 'must not|cannot|should not', 3], ['Tom ___ go to the party. He has not decided yet.', 'may', 'must|should|did', 3],
];
const p5Modal = itemSkill({
  id: 'en-p5-modal', grade: 5, strand: 'en-gram',
  name: bi('情態動詞', 'Modal verbs'),
  tag: 'modal-mix',
  hint: bi('can 表示能力；should 是建議；must 是必須；must not 是禁止；may 和 could 可用來有禮貌地請求。', 'Can is ability, should is advice, must is a strong rule, must not forbids, and may or could ask politely.'),
  items: MOD.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) })),
});

const p5Read = readSkill({
  id: 'en-p5-read', grade: 5, strand: 'en-read',
  name: bi('閱讀理解（小五）', 'Reading comprehension (P5)'),
  tag: 'read-detail-miss', secs: 80,
  hint: bi('先讀一次短文，再回到文中找出每道題的答案。', 'Read the passage once, then go back to find each answer.'),
  passages: [
    { title: 'Amy\'s Saturday', text: 'Amy gets up at eight o\'clock on Saturday. She does not have to go to school, so she eats a big breakfast with her family. After that, she goes to the park with her little brother, Ben. They fly a kite there. In the afternoon, it rains, so they stay at home and play board games. Amy likes Saturdays because she can spend time with her family.', qs: [
      ['What time does Amy get up on Saturday?', 'At eight o\'clock', 'At seven o\'clock|At nine o\'clock|At noon', 1], ['Who goes to the park with Amy?', 'Her brother', 'Her mother|Her teacher|Her friend', 1],
      ['Why do Amy and Ben stay at home in the afternoon?', 'Because it rains', 'Because they are tired|Because they have a test|Because Ben is ill', 2], ['Why does Amy like Saturdays?', 'She can spend time with her family', 'She does not eat breakfast|She goes to school|She plays alone', 2],
    ] },
    { title: 'A Day at Ocean Park', visual: { type: 'hk-scene', scene: 'park', caption: bi('海洋公園', 'Ocean Park') },
      text: 'Our class went to Ocean Park last Friday. We took a school bus and arrived at ten o’clock. First, we saw the pandas eating bamboo. Later, when we stopped to look out over the sea, a gust of wind blew a boy’s hat off his head. Our teacher caught it just before it fell into a flower bed. At twelve o’clock we ate our packed lunches in the shade. We went back to school at three.',
      qs: [
        ['How did the class get to Ocean Park?', 'By school bus', 'By MTR|On foot|By taxi', 1], ['What were the pandas doing?', 'Eating bamboo', 'Sleeping|Climbing a tree|Playing with a ball', 1],
        ['What made the hat fly off?', 'A gust of wind', 'A monkey pulled it off|The boy threw it|The teacher dropped it', 2], ['Where did the class eat lunch?', 'In the shade', 'On the bus|In the school hall|On the water', 2],
      ] },
    { title: 'At the Central Ferry Piers',
      visual: { type: 'hk-scene', scene: 'ferry', caption: bi('中環碼頭', 'Central Ferry Piers') },
      text: 'Maya and her grandad were walking towards the ferry when she saw a small umbrella under a bench. She wanted to run ahead because their boat was nearly ready to leave. Grandad asked her to take the umbrella to the staff counter first. A woman hurried back and thanked Maya for finding it. Maya and Grandad had to wait for another boat, but she was glad they had stopped.',
      qs: [
        ['Where did Maya find the umbrella?', 'Under a bench', 'On the ferry|At home|Beside the ticket machine', 1],
        ['Why did Maya want to run ahead?', 'Their boat was nearly ready to leave', 'She was looking for her grandad|It had started raining|She wanted to find a seat at the counter', 2],
        ['What did Grandad ask Maya to do?', 'Take the umbrella to the staff counter', 'Leave the umbrella on the bench|Take the umbrella home|Ask the woman to buy another umbrella', 1],
        ['Which idea best fits the story?', 'Helping the owner was worth the wait', 'It is best to hurry past things you find|The next ferry was faster|Maya was unhappy she had helped', 3],
      ] },
    { title: 'Save Water', text: 'Water is very important, but we are using too much of it. Here are some easy ways to save water. Turn off the tap when you brush your teeth. Take a shower instead of a bath because a shower uses less water. If a tap is dripping, tell an adult to fix it. A small drip can waste more than a hundred litres of water a month. If everyone does these small things, we can save a lot of water.', qs: [
      ['What should you do when you brush your teeth?', 'Turn off the tap', 'Take a bath|Use more water|Tell an adult', 1], ['Why is a shower better than a bath?', 'It uses less water', 'It takes more time|It is warmer|It is cheaper to build', 2],
      ['What should you do if a tap is dripping?', 'Tell an adult', 'Turn it on more|Ignore it|Use it for the garden', 2], ['What is the main idea of the passage?', 'Small actions can save water', 'Baths are better than showers|Water is not important|Taps are expensive', 3],
    ] },
  ],
});

// ---------------------------------------------------------------- P6

// [sentence, answer, wrongs, tier]
const CONN = [
  ['I stayed at home ___ it was raining.', 'because', 'but|so|although', 1], ['It was raining, ___ I stayed at home.', 'so', 'because|although|unless', 1], ['___ it was raining, we went out.', 'Although', 'Because|So|Unless', 2],
  ['You cannot enter ___ you have a ticket.', 'unless', 'because|although|so', 3], ['Wash your hands ___ you eat.', 'before', 'because|so|but', 1], ['Wait here ___ I come back.', 'until', 'because|but|although', 2],
  ['I like tea, ___ I do not like coffee.', 'but', 'so|because|until', 1], ['She was tired, ___ she went to bed early.', 'so', 'but|although|until', 1], ['He studied hard ___ he wanted to pass the exam.', 'because', 'so|but|although', 1],
  ['___ he is very young, he can cook well.', 'Although', 'Because|So|Unless', 2], ['I will call you ___ I arrive.', 'when', 'although|but|because', 1], ['He listened to music ___ he did his homework.', 'while', 'or|so|unless', 2],
  ['We will go hiking ___ the weather is good.', 'if', 'but|although|unless', 2], ['___ you leave now, you will be late.', 'Unless', 'If not|Although|Because', 3], ['I did not go out ___ I had a cold.', 'because', 'so|but|if', 1],
  ['He is rich, ___ he is not happy.', 'but', 'because|so|if', 2], ['She was ill, ___ she still went to school.', 'but', 'so|because|if', 2], ['Brush your teeth ___ you go to bed.', 'before', 'after|until|but', 1],
  ['We stayed inside ___ the rain stopped.', 'until', 'unless|because|although', 3], ['___ she was very tired, she kept working.', 'Although', 'So|Because|Unless', 2], ['I was late ___ the bus broke down.', 'because', 'so|but|unless', 2],
  ['The shop was closed, ___ we went home.', 'so', 'because|although|unless', 2], ['Turn off the light ___ you leave the room.', 'when', 'although|so|but', 2],
];
const p6Connect = itemSkill({
  id: 'en-p6-connect', grade: 6, strand: 'en-gram',
  name: bi('連接詞', 'Linking words'),
  tag: 'connective-mix',
  hint: bi('先弄清兩句之間是原因、結果、轉折，還是時間先後。because 帶出原因，so 帶出結果，but 和 although 表示轉折。', 'Work out how the two parts relate, reason, result, contrast or time. Because gives a reason, so gives a result, but and although show contrast.'),
  items: CONN.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`兩句之間的關係要用 ${a}。`, fill(s, a)) })),
});

// [sentence, answer, wrongs, tier]
const COND = [
  ['If it ___ tomorrow, we will stay at home.', 'rains', 'will rain|rained|rain', 1], ['If you study hard, you ___ pass the test.', 'will', 'would|did|are', 1], ['If I ___ time, I will help you.', 'have', 'will have|had|am having', 1],
  ['If she ___ late, she will miss the bus.', 'is', 'will be|was|would be', 2], ['We will go to the beach if the weather ___ fine.', 'is', 'will be|was|would be', 2], ['If you heat ice, it ___.', 'melts', 'melted|is melted|would melt', 3],
  ['Unless you hurry, you ___ miss the train.', 'will', 'would|did|are', 3], ['If you ___ me, I will tell you the answer.', 'ask', 'will ask|asked|asking', 1], ['If he ___ hard, he will not pass.', 'does not work', 'will not work|did not work|is not work', 3],
  ['I will give you my book if you ___ it back.', 'bring', 'will bring|brought|brings', 2], ['If it is sunny tomorrow, we ___ for a picnic.', 'will go', 'went|go to|would go', 1], ['If I see him, I ___ him your message.', 'will give', 'gave|gives|would give', 2],
  ['If you eat too much, you ___ ill.', 'will feel', 'felt|feel to|would feel', 2], ['___ you finish early, you can play outside.', 'If', 'Unless|Although|Until', 2], ['___ you do not tidy your room, you cannot go out.', 'If', 'Unless|Although|Until', 3],
  ['___ you tidy your room, you cannot go out.', 'Unless', 'If|Although|Until', 3], ['If they ___ the game, they will be happy.', 'win', 'will win|won|winning', 2], ['If my friends ___, I will make a cake.', 'come', 'will come|came|coming', 2],
  ['If Tom ___ the bus, he will be late.', 'misses', 'will miss|missed|missing', 3], ['What will you do if you ___ the match?', 'lose', 'will lose|lost|losing', 3],
];
const p6Cond = itemSkill({
  id: 'en-p6-cond1', grade: 6, strand: 'en-gram',
  name: bi('第一類條件句（If ... will ...）', 'The first conditional'),
  tag: 'conditional-mix',
  hint: bi('if 後面的句子用簡單現在時，主句用 will；不能在 if 後面用 will。', 'The if part uses the simple present and the main part uses will. Do not put will after if.'),
  items: COND.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) })),
});

// [sentence, answer, wrongs, tier]
const WF = [
  ['She sings ___.', 'beautifully', 'beautiful|beauty|beautify', 1], ['He is a ___ swimmer.', 'good', 'well|goodly|goodness', 1], ['The test was ___, so everyone passed.', 'easy', 'easily|ease|easiness', 1],
  ['She is a very ___ student. (success)', 'successful', 'success|succeed|successfully', 2], ['He ran ___ to catch the bus. (quick)', 'quickly', 'quick|quicken|quickness', 1], ['Please be ___ when you cross the road. (care)', 'careful', 'carefully|carelessly|cared', 2],
  ['My ___ is Chinese. (teach)', 'teacher', 'teaching|taught|teach', 2], ['This is a very ___ story. (interest)', 'interesting', 'interested|interest|interestingly', 2], ['I am ___ in science. (interest)', 'interested', 'interesting|interest|interestingly', 3],
  ['The weather is ___ today. (sun)', 'sunny', 'sunnily|sunning|suns', 2],
  ['He is ___ about the test. (worry)', 'worried', 'worry|worriedly|worriness', 3], ['She is a ___ painter. (fame)', 'famous', 'famously|fame|fameful', 3],
  ['The ___ is waiting for the bus. (travel)', 'traveller', 'travelling|travel|travelled', 3], ['He answered all the questions ___. (correct)', 'correctly', 'correction|correcting|corrected', 2], ['I feel ___ today. (health)', 'healthy', 'health|healthily|healed', 3],
  ['We had a ___ time at the party. (wonder)', 'wonderful', 'wonderfully|wonder|wondered', 2], ['The singer has a very ___ voice. (beauty)', 'beautiful', 'beautifully|beauty|beautify', 2],
  ['It is ___ to be late for school. (polite)', 'impolite', 'unpolite|dispolite|nonpolite', 3], ['He is ___ about the answer. (sure)', 'unsure', 'insure|unsured|nonsure', 3],
];
const p6Word = itemSkill({
  id: 'en-p6-wordform', grade: 6, strand: 'en-vocab',
  name: bi('詞形變化', 'Word forms'),
  tag: 'word-form-mix',
  hint: bi('先看空格要放形容詞、副詞、名詞還是動詞：形容詞形容名詞，副詞形容動詞。', 'Decide whether the gap needs an adjective, adverb, noun or verb. Adjectives describe nouns, adverbs describe verbs.'),
  items: WF.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏要用 ${a}。`, fill(s.replace(/ \([^)]*\)/, ''), a)) })),
});

const p6Read = readSkill({
  id: 'en-p6-read', grade: 6, strand: 'en-read',
  name: bi('閱讀理解（小六）', 'Reading comprehension (P6)'),
  tag: 'read-inference-miss', secs: 90,
  hint: bi('有些答案不會直接寫出來，要根據上下文推想。', 'Some answers are not stated directly. Work them out from the passage.'),
  passages: [
    { title: 'The New Library', visual: { type: 'hk-scene', scene: 'library', caption: bi('學校圖書館', 'School library') }, text: 'Our school in Sham Shui Po has a new library. It has bright lights, soft chairs and thousands of books. On the first day, many students came to look around. Mr Lee, the librarian, showed them how to borrow books with a card. "You may borrow three books at a time," he said, "and you must return them after two weeks." Kelly found a book about dinosaurs. She was so excited that she forgot to go to her next lesson and was late for class.', qs: [
      ['How many books can a student borrow at a time?', 'Three', 'Two|Four|Thousands', 1], ['How long can students keep the books?', 'Two weeks', 'Two days|Three weeks|One month', 1],
      ['Why was Kelly late for class?', 'She was too excited about a book', 'She could not find the library|She lost her card|Mr Lee stopped her', 2], ['What is the best title for the passage?', 'Opening Day at the Library', 'A Lesson About Dinosaurs|Mr Lee\'s Holiday|Late for Class', 3],
    ] },
    { title: 'Tom\'s Mistake', text: 'Tom did not finish his homework last night because he played computer games until ten o\'clock. This morning, his teacher asked everyone to hand in their homework. Tom\'s face turned red. He said, "I am sorry, Miss Wong. I did not finish it." Miss Wong did not shout at him. She said, "Thank you for telling the truth. Please bring it tomorrow, and remember to plan your time better." Tom nodded. That night, he did his homework first and played games for only half an hour.', qs: [
      ['Why did Tom not finish his homework?', 'He played computer games', 'He was ill|He lost his book|He forgot the date', 1], ['Why did Tom\'s face turn red?', 'He felt embarrassed', 'He felt angry|He felt hot|He was proud', 2],
      ['How did Miss Wong respond?', 'She was calm and gave him advice', 'She shouted at him|She gave him extra homework|She sent him home', 2], ['What did Tom learn?', 'To manage his time better', 'To stop playing games forever|To lie to his teacher|To skip homework', 3],
    ] },
    { title: 'Bees', text: 'Bees are small insects, but they are very important. When a bee visits a flower to drink nectar, pollen sticks to its body. The bee then flies to another flower and the pollen falls off. This helps plants make fruits and seeds. Without bees, we would have far fewer apples, strawberries and almonds. Sadly, the number of bees is falling. Farmers are using fewer chemicals on their fields, and people are planting more flowers to help the bees survive.', qs: [
      ['What do bees drink from flowers?', 'Nectar', 'Water|Pollen|Juice', 1], ['How do bees help plants?', 'They carry pollen from flower to flower', 'They eat harmful insects|They water the plants|They plant seeds in the soil', 2],
      ['What would happen without bees?', 'We would have fewer fruits', 'We would have more apples|Flowers would grow faster|Farmers would earn more', 2], ['Which of these helps bees?', 'Planting more flowers', 'Cutting down trees|Using more chemicals|Building more roads', 3],
    ] },
  ],
});

export const ENGLISH_P2 = [p4Past, p4Compare, p4Wh, p5Perfect, p5Future, p5Modal, p5Read, p6Connect, p6Cond, p6Word, p6Read];
