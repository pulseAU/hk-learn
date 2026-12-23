// Primary 3 practice in the shapes that the Hong Kong Territory-wide System Assessment (TSA) uses.
// Everything here is written fresh for this site. Only the task types come from studying the
// public papers (a school card, a letter, a story, "the word X refers to", putting events in order,
// finding a word in a paragraph, listening to a short talk). No passage or question is copied.

import { bi } from '../util.js';
import { Q, itemSkill, readSkill } from './lang.js';
import { moreCards, moreLetters, moreStories, moreRefers, moreMeanings, moreEnListen, moreFindWord, moreOrder, moreZhStories, moreZhListen } from './p3_more.js';

// ---------------------------------------------------------------- English reading

const cards = [
  ['Book Week card', `Dear Primary 3 students,
Book Week starts on Monday.
Story Time is in the library at 10:30 a.m. Mr Lam will read a story about a robot.
Book Swap is in the hall from 12:00 to 1:00. Bring one old book and take a new one home.
Drawing Corner is in Room 4 in the afternoon. Draw your favourite character and you may win a sticker.
Book Week ends on Friday at 3:30 p.m.`, [
    ['Book Week starts on ____.', 'Monday', 'Tuesday|Thursday|Friday'],
    ['Where is Story Time?', 'In the library', 'In the hall|In Room 4|On the playground'],
    ['What is Mr Lam’s story about?', 'A robot', 'A dog|A ship|A dragon'],
    ['What should students bring to Book Swap?', 'One old book', 'One new book|A pencil case|A sticker'],
    ['How long is Book Swap?', 'One hour', 'Half an hour|Two hours|All afternoon'],
    ['What may students win in Drawing Corner?', 'A sticker', 'A robot|A new book|A ticket'],
  ]],
  ['Class picnic card', `Class 3B Picnic
Day: Saturday
Place: Sai Kung Country Park
Meet: 9:00 a.m. at the school gate
Bring: a hat, a water bottle and a sandwich
Games: kite flying and football
Go home: 4:00 p.m.
If it rains, we will have the picnic on the next Saturday.`, [
    ['Where is the picnic?', 'In a country park', 'At the school|On a beach|At a zoo'],
    ['Where do students meet?', 'At the school gate', 'At the park gate|On the bus|At the station'],
    ['What should students bring?', 'A hat, a water bottle and a sandwich', 'A kite, a ball and a hat|A water bottle, a ball and a book|A sandwich, a kite and a coat'],
    ['Which game can students play?', 'Kite flying', 'Swimming|Basketball|Chess'],
    ['The picnic ends at ____.', '4:00 p.m.', '9:00 a.m.|3:00 p.m.|5:00 p.m.'],
    ['What will happen if it rains?', 'The picnic will be a week later', 'The picnic will be cancelled for ever|Students will meet at 4:00 p.m.|Students will play in the hall'],
  ]],
  ['Pet Day card', `Pet Day is coming!
Date: Friday, 20 June
Time: 2:00 p.m. to 3:30 p.m.
Place: School playground
Children may bring a small pet in a box or a cage. Dogs and cats must stay with an adult.
Mrs Wong, the vet, will talk about how to look after pets.
Everyone can have a free drink at 3:00 p.m.`, [
    ['Pet Day is on ____.', 'Friday', 'Monday|Wednesday|Sunday'],
    ['Where is Pet Day?', 'On the school playground', 'In the hall|At the vet’s|In the library'],
    ['How do children bring a small pet?', 'In a box or a cage', 'In a bag|On a bus|In their pockets'],
    ['Who will talk about pets?', 'Mrs Wong', 'Mr Lam|The headmaster|A student'],
    ['Pet Day ends at ____.', '3:30 p.m.', '2:00 p.m.|3:00 p.m.|4:30 p.m.'],
    ['What can everyone have at 3:00 p.m.?', 'A free drink', 'A pet|A new book|A big lunch'],
  ]],
  ['Science Club notice', `Science Club
We meet every Wednesday after school in Room 12.
This week, we will make a small boat with paper and foil. Then we will see which boat can hold the most coins.
Bring a pair of scissors. We will give you the paper, the foil and the coins.
Come at 3:45 p.m. The club ends at 4:30 p.m.`, [
    ['When does the club meet?', 'Every Wednesday', 'Every Friday|Every morning|Every Saturday'],
    ['What will students make this week?', 'A small boat', 'A kite|A robot|A pet box'],
    ['What will the boats hold?', 'Coins', 'Water|Sweets|Pencils'],
    ['What should students bring?', 'A pair of scissors', 'Some foil|Some coins|Some paper'],
    ['How long does the club last?', '45 minutes', '15 minutes|One hour|Two hours'],
  ]],
];

const letters = [
  ['A letter from Kay', `Dear Grandma,
How are you? Last Friday my class went to a farm. We took a bus at eight o’clock.
At the farm, I saw two cows, five ducks and a little goat. The goat was white and it had a black nose. It ate my apple! Ben laughed a lot because he thought it was funny.
Then a farmer showed us how to make cheese. It was hard work, so we were tired. We went home at four o’clock.
I want to take you to the farm one day.
Love,
Kay`, [
    ['Who is Kay writing to?', 'Her grandmother', 'Her teacher|Her friend Ben|The farmer'],
    ['How did the class go to the farm?', 'By bus', 'On foot|By ferry|By train'],
    ['What colour was the goat’s nose?', 'Black', 'White|Brown|Pink'],
    ['Why did Ben laugh?', 'The goat ate Kay’s apple', 'The farmer fell down|The cheese was hot|The ducks ran away'],
    ['Read the sentence “It ate my apple!” The word “It” refers to ____.', 'the goat', 'Kay|the farmer|the bus'],
    ['Why were the children tired?', 'Making cheese was hard work', 'They walked home|They did not sleep|They carried the cows'],
  ]],
  ['A letter from Mei', `Dear Sam,
Thank you for my birthday card. I had a lovely birthday! Mum bought me a hamster. I call her Coco.
Coco is small and brown. She sleeps all day and runs on her wheel at night, so I can hear her when I go to bed. She likes nuts, but she does not like carrots.
Yesterday Coco got out of her cage. We looked everywhere. At last, Dad found her under the sofa. She was eating a biscuit!
Please come and see her on Sunday.
Your friend,
Mei`, [
    ['What did Mum buy for Mei?', 'A hamster', 'A card|A wheel|A sofa'],
    ['When does Coco run on her wheel?', 'At night', 'In the morning|At lunch time|On Sunday only'],
    ['What does Coco not like?', 'Carrots', 'Nuts|Biscuits|Her cage'],
    ['Where did Dad find Coco?', 'Under the sofa', 'In her cage|On the wheel|In the kitchen'],
    ['Read the sentence “She was eating a biscuit!” The word “She” refers to ____.', 'Coco', 'Mei|Mum|Sam'],
    ['What does Mei want Sam to do on Sunday?', 'See Coco', 'Buy a hamster|Send a card|Find the cage'],
  ]],
  ['A letter from Josh', `Dear Aunt Lily,
Our Sports Day was last Thursday. The weather was bad, so we did not run on the field. We played games in the hall.
I joined the bean bag race with my friend Tom. At first, we were slow because the bags kept dropping. Then Tom said, “Let’s walk and hold the bag with both hands.” We did that and finished second. I was very happy.
Our teacher gave each of us a medal. I put mine on my desk.
See you at the weekend.
Love,
Josh`, [
    ['Where did the children play on Sports Day?', 'In the hall', 'On the field|In the park|At the pool'],
    ['Why did they not run on the field?', 'The weather was bad', 'The field was closed|They were tired|They had no shoes'],
    ['Who did Josh race with?', 'Tom', 'Aunt Lily|His teacher|His brother'],
    ['Who said “Let’s walk”?', 'Tom', 'Josh|The teacher|Aunt Lily'],
    ['What problem did the boys have at first?', 'The bags kept dropping', 'They lost the medal|They were late|The hall was cold'],
    ['Where did Josh put his medal?', 'On his desk', 'In his bag|On the field|On the bus'],
  ]],
];

const stories = [
  ['The Brave Little Crab', `Cody the crab lived on a beach. The other crabs ran away when the big waves came, but Cody wanted to see the sea.
One day, he walked slowly to the water’s edge. A wave hit him and he rolled over three times. “Help!” he cried.
A kind turtle saw him and pushed him back to the sand. “The sea is not a place for small crabs,” said the turtle. “But you are brave.”
Cody smiled. From that day, he played near the water, but he never went in alone.`, [
    ['Where did Cody live?', 'On a beach', 'In a pond|In a boat|In a tree'],
    ['Why did the other crabs run away?', 'Big waves came', 'A turtle came|They were hungry|It was night'],
    ['What happened when the wave hit Cody?', 'He rolled over', 'He swam away|He fell asleep|He found a shell'],
    ['Who helped Cody?', 'A turtle', 'A fish|A bird|A boy'],
    ['In the story, the word “brave” means ____.', 'not afraid', 'very tired|very small|not kind'],
    ['Read the sentence “He never went in alone.” The word “He” refers to ____.', 'Cody', 'the turtle|the wave|the sand'],
  ]],
  ['The Missing Lunch Box', `Nina opened her bag at lunch time, but her lunch box was not there. She felt worried. “I left it on the school bus,” she thought.
Her classmate Ray saw her face. “Don’t cry,” he said. “You can share my sandwich.” Nina said thank you and ate half of it.
After school, the bus driver gave Nina her lunch box. Inside was a note from Mum. It said, “I love you.” Nina smiled and put the note in her pocket.`, [
    ['What was missing?', 'Nina’s lunch box', 'Nina’s bag|Ray’s sandwich|Mum’s note'],
    ['Where did Nina think she left it?', 'On the school bus', 'In the classroom|At home|In the library'],
    ['Who shared a sandwich with Nina?', 'Ray', 'The bus driver|Her mum|Her teacher'],
    ['In the story, the word “worried” means ____.', 'afraid that something bad may happen', 'very hungry|full of fun|ready to sleep'],
    ['Read the sentence “Don’t cry,” he said. The word “he” refers to ____.', 'Ray', 'Nina|the bus driver|Mum'],
    ['What was in the lunch box?', 'A note from Mum', 'A sandwich from Ray|A toy bus|A pocket'],
  ]],
  ['A Cold Morning', `It was a very cold morning, so Grandpa gave Leo a warm scarf. Leo did not want to wear it. “It is itchy,” he said.
On the way to school, the wind blew hard. Leo’s ears and neck felt like ice. He put the scarf on quickly. Soon he was warm again.
In class, his friend Amy had no scarf and her nose was red. Leo took off his scarf and gave it to her. “Take it,” he said. “I have my jacket.” Amy gave him a big smile.`, [
    ['Why did Leo not want to wear the scarf?', 'It was itchy', 'It was too big|It was wet|It was not his'],
    ['What did the wind do on the way to school?', 'It blew hard', 'It stopped|It took the scarf|It made Leo hot'],
    ['Why did Leo put the scarf on?', 'He felt cold', 'Grandpa told the teacher|Amy asked for it|It was his favourite'],
    ['Whose nose was red?', 'Amy’s', 'Leo’s|Grandpa’s|The teacher’s'],
    ['What did Leo do for Amy?', 'He gave her his scarf', 'He bought her a jacket|He told the teacher|He took her home'],
    ['Read the sentence “Take it,” he said. The word “it” refers to ____.', 'the scarf', 'the jacket|the class|the wind'],
  ]],
];

const toRead = (banks) => banks.map(([title, text, qs]) => ({
  title, text, qs: qs.map(([q, a, w]) => [q, a, w, 2]),
}));

const hintRead = bi('回到短文，找出有關的一句，再選答案。', 'Go back to the text, find the line that answers the question, then choose.');

export const P3_ENGLISH_READING = [
  readSkill({
    id: 'en-p3-card', grade: 3, strand: 'en-read', tag: 'read-detail-miss', secs: 70, hint: hintRead,
    name: bi('閱讀校內卡片', 'Read a school card'), passages: toRead([...cards, ...moreCards]),
  }),
  readSkill({
    id: 'en-p3-letter', grade: 3, strand: 'en-read', tag: 'read-detail-miss', secs: 80, hint: hintRead,
    name: bi('閱讀書信', 'Read a letter'), passages: toRead([...letters, ...moreLetters]),
  }),
  readSkill({
    id: 'en-p3-story', grade: 3, strand: 'en-read', tag: 'read-inference-miss', secs: 90, hint: hintRead,
    name: bi('閱讀短故事', 'Read a short story'), passages: toRead([...stories, ...moreStories]),
  }),
];

// ---------------------------------------------------------------- English reference and word meaning

const refers = [
  ['Tom has a new kite. He flies it in the park every Sunday.', 'it', 'the kite', 'Tom|the park|Sunday'],
  ['Amy and Ben went to the zoo. They saw a tall giraffe.', 'They', 'Amy and Ben', 'the zoo|the giraffe|the teachers'],
  ['Grandma made some soup. She put it on the table.', 'She', 'Grandma', 'the soup|the table|Mum'],
  ['My brother has a puppy. Its fur is soft and white.', 'Its', 'the puppy’s', 'my brother’s|the table’s|the park’s'],
  ['The teacher gave Lily and Kim some stickers. They said thank you.', 'They', 'Lily and Kim', 'the teacher|the stickers|all the students'],
  ['Dad and I washed the car. We were very tired afterwards.', 'We', 'Dad and I', 'the car|Dad|my friends'],
  ['Mia put her shoes by the door. Then she went to the kitchen.', 'she', 'Mia', 'the door|the kitchen|Mum'],
  ['Some birds sat in the tree. Children threw stones at them, so they flew away.', 'they', 'the birds', 'the children|the stones|the trees'],
  ['Ken met Joe at the gate. He gave Joe a small present.', 'He', 'Ken', 'Joe|the gate|the teacher'],
  ['There are two mangoes on the plate. I will eat one and you can eat the other one.', 'one', 'a mango', 'a plate|a table|a friend'],
  ['Sue’s phone fell into the water. It stopped working.', 'It', 'the phone', 'the water|Sue|the day'],
  ['Uncle Jim has two sons. They are both good at swimming.', 'They', 'Uncle Jim’s sons', 'Uncle Jim and his wife|the swimming pools|two teachers'],
];

const meanings = [
  ['The elephant is huge. It is bigger than a car.', 'huge', 'very big', 'very old|very loud|very small'],
  ['Mum was delighted when she got a present from us.', 'delighted', 'very happy', 'very angry|very tired|very late'],
  ['The soup is too hot. Please wait a moment.', 'moment', 'a very short time', 'a long holiday|a big bowl|a sad story'],
  ['Kim is polite. She always says please and thank you.', 'polite', 'having good manners', 'very noisy|very strong|always late'],
  ['It is silent in the library. No one is talking.', 'silent', 'very quiet', 'very bright|very crowded|very cold'],
  ['We were exhausted after the long walk, so we sat down to rest.', 'exhausted', 'very tired', 'very hungry|very brave|very cold'],
  ['Peter is generous. He shares his toys with everyone.', 'generous', 'happy to give things to others', 'afraid of dogs|good at running|always asking for help'],
  ['Her room was tidy. Everything was in its place.', 'tidy', 'neat', 'dark|round|empty'],
  ['He whispered the secret, so no one else could hear.', 'whispered', 'spoke very softly', 'shouted loudly|sang a song|wrote a note'],
  ['The water in the pool is shallow. I can see the bottom.', 'shallow', 'not deep', 'very cold|very dirty|very wide'],
];

export const P3_ENGLISH_WORDS = [
  itemSkill({
    id: 'en-p3-refers', grade: 3, strand: 'en-read', tag: 'reference-miss', secs: 40,
    name: bi('代詞指甚麼', 'What does the word refer to?'),
    hint: bi('代詞通常指前面剛提過的人或物。', 'A word like “he” or “it” usually points back to a person or thing named just before.'),
    items: [...refers, ...moreRefers].map(([text, word, answer, wrongs]) => Q(
      `The word “${word}” refers to ____.`, answer, wrongs, 2, { p: text, e: bi(`「${word}」在這裏指「${answer}」。`, `Here “${word}” means ${answer}.`) },
    )),
  }),
  itemSkill({
    id: 'en-p3-meaning', grade: 3, strand: 'en-vocab', tag: 'synonym-mix', secs: 40,
    name: bi('根據句子猜詞義', 'Work out a word from the sentence'),
    hint: bi('看看前後的句子，會有線索。', 'Look at the other words in the sentence for a clue.'),
    items: [...meanings, ...moreMeanings].map(([text, word, answer, wrongs]) => Q(
      `In the sentence, the word “${word}” means ____.`, answer, wrongs, 2, { p: text, e: bi(`「${word}」的意思是「${answer}」。`, `“${word}” means ${answer}.`) },
    )),
  }),
];

// ---------------------------------------------------------------- English listening

const enListen = [
  ['Ken and Mum are at a sports shop. Ken says, “Mum, I need new shoes for PE lessons.” Mum asks, “What colour do you want?” Ken says, “White, please.” Mum looks at the price. The white shoes cost one hundred and twenty dollars. “That is too much,” she says. They choose a pair of blue shoes for ninety dollars instead. Ken says thank you.', [
    ['Where are Ken and Mum?', 'At a sports shop', 'At a school|At a bus stop|At a bank'],
    ['Why does Ken need new shoes?', 'For PE lessons', 'For a party|For the beach|For a wedding'],
    ['What colour shoes do they buy?', 'Blue', 'White|Black|Red'],
    ['How much are the shoes they buy?', 'Ninety dollars', 'Forty dollars|One hundred dollars|One hundred and twenty dollars'],
  ]],
  ['It is Amy’s birthday on Saturday. She is inviting three friends to her house at two o’clock. Her dad will make pizza and her mum will bake a chocolate cake. After lunch, they will play board games because it will rain.', [
    ['When is Amy’s party?', 'On Saturday', 'On Sunday|On Friday|On Monday'],
    ['What time does the party start?', 'At two o’clock', 'At ten o’clock|At four o’clock|At six o’clock'],
    ['What will Mum make?', 'A chocolate cake', 'A pizza|Some soup|Some biscuits'],
    ['Why will the children play board games?', 'It will rain', 'It will be hot|They are tired|They have no ball'],
  ]],
  ['Sam goes to the library after school. He wants a book about sharks, but the librarian says all the shark books are out. She shows him a book about whales instead. Sam borrows it. He can keep it for two weeks.', [
    ['What book did Sam want?', 'A book about sharks', 'A book about whales|A book about dogs|A book about boats'],
    ['What does the librarian show him?', 'A book about whales', 'A book about sharks|A map|A newspaper'],
    ['How long can Sam keep the book?', 'Two weeks', 'Two days|One month|One week'],
  ]],
  ['Lucy and her brother Dan are talking about Sunday. Lucy wants to go to the beach, but Dan wants to fly a kite in the park. Mum says the wind will be strong on Sunday, so a kite will be fun. They decide to go to the park. Lucy will bring the sandwiches and Dan will bring the kite.', [
    ['Where do they decide to go?', 'To the park', 'To the beach|To the library|To the shop'],
    ['Who will bring the sandwiches?', 'Lucy', 'Dan|Mum|Dad'],
    ['Why does Mum think a kite will be fun?', 'The wind will be strong', 'The sun will be hot|The park will be empty|The kite is new'],
  ]],
  ['Ben cannot find his cat, Milo. He looks in the kitchen and under his bed. Then his sister hears a small noise in the wardrobe. They open the door and see Milo sleeping on a pile of clothes. Ben is very happy and gives Milo some fish.', [
    ['Who is missing?', 'Milo', 'Ben’s sister|A fish|A friend'],
    ['Where is Milo at last?', 'In the wardrobe', 'Under the bed|In the kitchen|In the garden'],
    ['What does Ben give Milo?', 'Some fish', 'Some milk|Some clothes|A new bed'],
  ]],
];

export const P3_ENGLISH_LISTEN = [itemSkill({
  id: 'en-p3-listen', grade: 3, strand: 'en-listen', tag: 'listening-context', secs: 60,
  name: bi('聽短段落，答問題', 'Listen to a short talk and answer'),
  hint: bi('再按一次喇叭，留心時間、地點和人物。', 'Press the speaker again and listen for times, places and people.'),
  items: [...enListen, ...moreEnListen].flatMap(([script, qs]) => qs.map(([q, a, w]) => Q(q, a, w, 2, {
    p: script, lo: true, listen: { lang: 'en', text: `${script} ${q}` },
    e: bi(`聽力原文：${script}`, `What was said: ${script}`),
  }))),
})];

// ---------------------------------------------------------------- Chinese

const findWord = [
  ['小明的書包很重。他每天背着書包走上斜路，累得滿頭大汗。', '文中哪一個詞語，形容小明流了很多汗、非常辛苦？', '滿頭大汗', '背着書包|走上斜路|每天'],
  ['公園裏的花開得很漂亮，紅的、黃的、白的，五彩繽紛，吸引了很多蝴蝶飛來。', '文中哪一個詞語，形容花的顏色很多、很好看？', '五彩繽紛', '吸引|蝴蝶|公園'],
  ['弟弟看見爸爸帶回來一盒蛋糕，高興得手舞足蹈。', '文中哪一個詞語，形容弟弟非常高興？', '手舞足蹈', '一盒蛋糕|帶回來|看見'],
  ['下課鐘聲一響，同學們你推我擠地跑出課室，操場上頓時熱鬧起來。', '文中哪一個詞語，形容操場上人多又有生氣？', '熱鬧', '鐘聲|課室|頓時'],
  ['颱風來了，狂風呼呼地吹，大雨嘩啦嘩啦地下，街上沒有一個行人。', '文中哪一個詞語，形容風很猛烈？', '狂風', '行人|大雨|街上'],
  ['媽媽煮的湯香噴噴的，一打開鍋蓋，香味就飄滿了整個廚房。', '文中哪一個詞語，形容湯的氣味很好？', '香噴噴', '鍋蓋|整個|廚房'],
  ['夜晚，天空掛着一輪明月，星星一閃一閃的，像無數小眼睛。', '文中哪一個詞語，形容星星忽明忽暗地發光？', '一閃一閃', '明月|夜晚|眼睛'],
  ['老師說的故事十分有趣，全班同學都聽得入迷，教室裏安靜極了。', '文中哪一個詞語，形容同學聽得非常專心？', '入迷', '有趣|安靜|故事'],
];

const orderStories = [
  ['弟弟學騎單車', ['爸爸把單車推到公園', '爸爸扶着單車，弟弟慢慢踏上去', '爸爸放開手，弟弟自己騎了一圈', '弟弟高興地向爸爸揮手'], [2, 0, 3, 1]],
  ['媽媽煮麪', ['媽媽把水煮開', '她把麪條放進鍋裏', '麪條熟了，她把麪條撈進碗裏', '最後加上青菜和雞蛋'], [3, 1, 0, 2]],
  ['小美上學', ['鬧鐘響了，小美起牀', '她洗臉刷牙', '吃完早餐，她背起書包', '她跟媽媽道別後出門'], [1, 3, 0, 2]],
  ['種豆子', ['同學把豆子放進泥土裏', '每天替豆子澆水', '豆子長出嫩芽', '嫩芽長成綠色的豆苗'], [2, 0, 3, 1]],
  ['一場大雨', ['天空突然佈滿烏雲', '大雨嘩啦嘩啦地下', '雨停了', '天邊出現一道彩虹'], [3, 2, 0, 1]],
  ['小欣買書', ['小欣在書店挑了一本故事書', '她排隊付錢', '回到家，她先洗乾淨手', '她坐在沙發上開心地閱讀'], [1, 3, 2, 0]],
  ['小文畫畫', ['小文拿出紙和顏色筆', '她先畫出一棵大樹', '再畫上幾隻小鳥', '最後在畫上簽名'], [2, 0, 3, 1]],
  ['姐姐洗衣服', ['姐姐把衣服放進洗衣機', '她倒入洗衣液', '衣服洗乾淨後，她把衣服拿出來', '她把衣服晾在陽台上'], [3, 0, 2, 1]],
];

const LETTERS = ['A', 'B', 'C', 'D'];
const orderItems = [...orderStories, ...moreOrder].map(([title, events, shown]) => {
  // shown[i] is which event appears as option i, so the reader sees the events out of order.
  const letterOf = (eventIndex) => LETTERS[shown.indexOf(eventIndex)];
  const right = [0, 1, 2, 3].map(letterOf);
  const swap = (i) => { const s = right.slice(); [s[i], s[i + 1]] = [s[i + 1], s[i]]; return s.join('→'); };
  const list = shown.map((ev, i) => `${LETTERS[i]}. ${events[ev]}`).join('\n');
  return Q(`《${title}》按事情發生的先後次序，排列下面各項。`, right.join('→'), [swap(0), swap(1), swap(2)], 2, {
    p: list, e: bi(`先後次序是 ${right.join('→')}。`, `The right order is ${right.join(' then ')}.`),
  });
});

const zhStories = [
  ['小蝸牛上樹', `第一段：春天到了，小蝸牛想爬上大樹，看看樹頂的風景。可是它爬得很慢，爬了一整天，還在樹腳。
第二段：小螞蟻看見了，笑着說：「你這麼慢，甚麼時候才到呢？」小蝸牛說：「我慢慢爬，一定可以到。」
第三段：過了五天，小蝸牛終於爬到樹頂。它看見遠處的海和藍天，高興極了。小螞蟻這才明白，只要不放棄，就會成功。`, [
    ['小蝸牛為甚麼想爬上大樹？', '想看看樹頂的風景', '想找小螞蟻玩|想吃樹上的葉子|想躲避大雨'],
    ['小螞蟻為甚麼笑小蝸牛？', '因為小蝸牛爬得很慢', '因為小蝸牛爬得很快|因為小蝸牛掉下來了|因為小蝸牛不會爬樹'],
    ['小蝸牛過了多少天才爬到樹頂？', '五天', '一天|三天|十天'],
    ['下列哪一項是第三段的主要內容？', '小蝸牛成功爬到樹頂', '小螞蟻搬走了食物|小蝸牛在樹腳睡覺|春天的花開了'],
    ['這個故事告訴我們甚麼道理？', '只要不放棄，就會成功', '跑得快才會成功|做事要靠別人幫忙|慢慢走一定會迷路'],
  ]],
  ['借傘', `第一段：放學時，天空突然下起大雨。小玲沒有帶雨傘，站在校門口不知道怎麼辦。
第二段：同學小志看見了，說：「我們一起撐傘回家吧！」小玲說：「謝謝你，不過這樣你會被雨淋濕的。」小志笑着說：「沒關係，我們走近一點就可以了。」
第三段：回到家，小玲的衣服是乾的，小志的左肩卻濕透了。小玲心裏很感動，第二天送了一張感謝卡給小志。`, [
    ['小玲為甚麼站在校門口不知道怎麼辦？', '因為她沒有帶雨傘', '因為她忘了帶書包|因為她找不到小志|因為她不想回家'],
    ['小志想出了甚麼辦法？', '和小玲一起撐傘', '借自己的雨衣給小玲|叫小玲留在學校|請老師送小玲回家'],
    ['回到家，誰的衣服濕了？', '小志', '小玲|老師|媽媽'],
    ['第三段中，小玲心裏有甚麼感受？', '感動', '生氣|害怕|無聊'],
    ['下列哪一項是第二段的主要內容？', '小志提議和小玲一起撐傘', '小玲不想回家|兩個人在雨中玩耍|老師來到校門口'],
  ]],
  ['校園小菜園', `第一段：我們學校有一個小菜園，每個班級都分到一塊地。三年級同學種了番茄、生菜和小白菜。
第二段：每天小息，值日生會去澆水、拔草。老師說，菜苗像小朋友，需要細心照顧。
第三段：兩個月後，番茄紅了，生菜也長大了。同學們把蔬菜摘下來，一起煮了一鍋蔬菜湯，喝起來又鮮又甜。`, [
    ['三年級同學種了哪些蔬菜？', '番茄、生菜和小白菜', '白菜、蘿蔔和玉米|西瓜、番茄和豆|生菜、菠菜和南瓜'],
    ['值日生小息時做甚麼？', '澆水、拔草', '摘蔬菜|煮湯|賣蔬菜'],
    ['老師說菜苗像甚麼？', '小朋友', '小動物|大樹|花朵'],
    ['下列哪一項是第三段的主要內容？', '同學收成蔬菜，並煮了蔬菜湯', '同學第一次把菜種下去|老師教大家怎樣澆水|學校準備新建菜園'],
    ['為甚麼菜苗需要細心照顧？', '因為菜苗像小朋友', '因為菜苗很貴|因為菜園很大|因為老師喜歡吃蔬菜'],
  ]],
];

const zhListen = [
  ['小欣和媽媽到文具店買東西。小欣說：「媽媽，我想買一枝紅色的原子筆。」媽媽說：「你不是已經有很多枝了嗎？」小欣說：「那些筆的墨水都用完了。」媽媽就買了兩枝筆和一本筆記簿給她。', [
    ['小欣想買甚麼顏色的原子筆？', '紅色', '藍色|黑色|綠色'],
    ['小欣為甚麼想買新的筆？', '舊筆的墨水用完了', '舊筆弄丟了|她喜歡新的顏色|媽媽叫她買'],
    ['媽媽買了甚麼給小欣？', '兩枝筆和一本筆記簿', '一枝筆和一把尺|三本書|兩本筆記簿'],
  ]],
  ['星期六，爸爸問大家想去哪裏。哥哥想去游泳，妹妹想去圖書館。媽媽說天氣很熱，去游泳比較好。妹妹說：「那下星期日我們再去圖書館吧！」大家都同意了。', [
    ['這個星期六，他們決定去哪裏？', '游泳', '圖書館|公園|電影院'],
    ['媽媽為甚麼說去游泳比較好？', '因為天氣很熱', '因為哥哥最喜歡游泳|因為圖書館關門|因為下雨'],
    ['他們甚麼時候再去圖書館？', '下星期日', '這個星期日|下星期六|明天'],
  ]],
  ['阿俊今天沒有上學，因為他發燒了。媽媽帶他去看醫生。醫生叫他多喝水、多休息，還給了他藥。阿俊說他想快點好起來，回學校見朋友。', [
    ['阿俊為甚麼沒有上學？', '因為他發燒了', '因為他起牀遲了|因為他忘了帶書包|因為學校放假'],
    ['醫生叫阿俊做甚麼？', '多喝水、多休息', '多吃糖果|多做運動|多看書'],
    ['阿俊為甚麼想快點好起來？', '想回學校見朋友', '想去旅行|想吃好東西|想玩遊戲機'],
  ]],
  ['小莉在公園遇見外婆。外婆正在打太極，動作很慢，很優美。小莉問：「外婆，你為甚麼每天早上都來打太極？」外婆說：「這樣身體會更健康，心情也會變好。」小莉說她也想學。', [
    ['外婆在公園做甚麼？', '打太極', '跑步|跳舞|放風箏'],
    ['外婆為甚麼每天早上都來打太極？', '想令身體更健康', '想認識新朋友|想看小莉|想等天氣變涼'],
    ['最後，小莉說了甚麼？', '她也想學', '她想回家|她想買早餐|她想跑步'],
  ]],
  ['小宇家裏養了一隻烏龜。烏龜每天只吃一點點菜葉，大部分時間躲在殼裏。小宇每個星期替牠換一次水。他說，烏龜雖然不會說話，但是很可愛。', [
    ['烏龜每天吃甚麼？', '一點點菜葉', '很多魚|一些麪包|一條蟲'],
    ['小宇多久替烏龜換一次水？', '每個星期一次', '每天一次|每個月一次|每年一次'],
    ['小宇覺得烏龜怎樣？', '很可愛', '很吵|很兇|很麻煩'],
  ]],
];

export const P3_CHINESE = [
  itemSkill({
    id: 'cn-p3-findword', grade: 3, strand: 'cn-word', tag: 'synonym-mix', secs: 50,
    name: bi('從短文找出合適的詞語', 'Find the right word in a paragraph'),
    hint: bi('先讀題目要找的意思，再回到短文逐個詞語核對。', 'Read what meaning is wanted, then check each word in the paragraph.'),
    items: [...findWord, ...moreFindWord].map(([text, question, answer, wrongs]) => Q(question, answer, wrongs, 2, {
      p: text, e: bi(`「${answer}」最能表達這個意思。`, `“${answer}” fits this meaning best.`),
    })),
  }),
  itemSkill({
    id: 'cn-p3-order', grade: 3, strand: 'cn-read', tag: 'order-mix', secs: 60,
    name: bi('排列事情的先後次序', 'Put events in order'),
    hint: bi('找出「先、然後、最後」這些線索，想一想事情怎樣開始、怎樣結束。', 'Look for first, then and last, and think how the event starts and how it ends.'),
    items: orderItems,
  }),
  readSkill({
    id: 'cn-p3-story', grade: 3, strand: 'cn-read', tag: 'read-detail-miss', secs: 90,
    name: bi('閱讀分段故事', 'Read a story in sections'),
    hint: bi('先找出題目問的那一段，再重讀。', 'Find the section the question asks about, then read it again.'),
    passages: [...zhStories, ...moreZhStories].map(([title, text, qs]) => ({ title, text, qs: qs.map(([q, a, w]) => [q, a, w, 2]) })),
  }),
  itemSkill({
    id: 'cn-p3-listen', grade: 3, strand: 'cn-listen', tag: 'listening-context', secs: 60,
    name: bi('聆聽短文，回答問題', 'Listen to a short talk and answer'),
    hint: bi('再按一次喇叭，留心人物、時間和原因。', 'Press the speaker again and listen for people, times and reasons.'),
    items: [...zhListen, ...moreZhListen].flatMap(([script, qs]) => qs.map(([q, a, w]) => Q(q, a, w, 2, {
      p: script, lo: true, listen: { lang: 'zh', text: `${script} ${q}` },
      e: bi(`聽力原文：${script}`, `What was said: ${script}`),
    }))),
  }),
];
