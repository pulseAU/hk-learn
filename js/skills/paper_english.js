// English topics added after looking at the kinds of task in P1 to P6 school papers. All wording is written for this site.
import { pickSkill, orderQuestion, tx } from './kit.js';
import { bi } from '../util.js';

const pick = (id, grade, strand, zh, en, hint, items) => pickSkill({ id, grade, strand, name: bi(zh, en), hint, items });
const gap = (s, options) => [`選出最適合的詞語。\n${s}`, `Choose the best word.\n${s}`, options];
const fix = (s, options) => [`句中有一個錯處。正確的寫法是哪一個？\n${s}`, `There is one mistake. Which word corrects it?\n${s}`, options];
const q = (text, zh, en, options) => [`${text}\n${zh}`, `${text}\n${en}`, options];

// Tap the words into a sentence. No sentence repeats a word, so there is only one right order.
const wordOrder = (id, grade, zh, en, sentences) => ({
  id, grade, strand: 'en-gram', name: bi(zh, en),
  gen(r) {
    const words = r.pick(sentences).split(' ');
    return orderQuestion(r, {
      text: bi('把詞語排成正確的句子。', 'Put the words in order to make a sentence.'),
      hint: bi('大寫字母開頭，句號結尾。', 'Start with the capital letter and end with the full stop.'),
      labels: words.map(tx),
    });
  },
});

const PLAN = 'Saturday plan\n9:00 Take the MTR to Central.\n10:00 Ride the Peak Tram up The Peak.\n12:30 Have dim sum.\n2:00 Take the Star Ferry to Tsim Sha Tsui.\n3:00 Visit the Space Museum.';
const plan = (zh, en, options) => q(PLAN, zh, en, options);

export const PAPER_ENGLISH = [
  pick('en-p1-there', 1, 'en-gram', 'There is 和 There are', 'There is and There are', '一個用 is，兩個或以上用 are。=One uses is. Two or more use are.', [
    gap('There ___ a computer on the desk.', 'is|are|am|have'), gap('There ___ six chairs in the room.', 'are|is|am|has'), gap('There ___ two fans on the wall.', 'are|is|am|has'),
    gap('There ___ a bin near the door.', 'is|are|am|have'), gap('There ___ five books in my bag.', 'are|is|am|has'), gap('There ___ an apple on the plate.', 'is|are|am|have'),
    gap('There are three ___ on the shelf.', 'dolls|doll|a doll|the doll'), gap('There is a ___ in the classroom.', 'window|windows|two windows|some windows'),
  ]),
  pick('en-p1-have', 1, 'en-gram', 'have 和 has', 'have and has', 'he、she、it 和一個人名用 has。=He, she, it and one name take has.', [
    gap('I ___ three pencils.', 'have|has|is|am'), gap('He ___ nine toy cars.', 'has|have|is|are'), gap('They ___ seven rubbers.', 'have|has|is|am'), gap('She ___ a red bag.', 'has|have|are|am'),
    gap('Tom ___ five boxes.', 'has|have|are|am'), gap('We ___ a class pet.', 'have|has|is|am'), gap('My cat ___ a long tail.', 'has|have|are|am'), gap('You ___ a nice smile.', 'have|has|is|am'),
  ]),
  pick('en-p1-punct', 1, 'en-gram', '大寫字母和標點', 'Capital letters and punctuation', '句子和人名要大寫，最後要有標點。=Sentences and names start with capitals and end with a mark.', [
    ...[['Good morning, Miss Lee.', 'good morning, Miss Lee.|Good morning Miss lee|Good Morning, miss Lee'], ['Is this your ruler?', 'is this your ruler?|Is this your ruler.|Is This Your ruler'],
      ['My name is Peter.', 'my name is peter.|My name is peter.|My Name is Peter'], ['Do you like apples?', 'do you like apples?|Do you like apples.|Do you like Apples'],
      ['I can swim.', 'i can swim.|I can swim|i Can swim.'], ['Goodbye, Mr. Wong.', 'goodbye, mr. wong.|Goodbye mr. wong|Goodbye, Mr. wong?'],
      ['Today is Monday.', 'today is monday.|Today is monday.|today is Monday'], ['Where are you?', 'where are you?|Where are you.|Where Are You']]
      .map(([right, wrong]) => ['哪一句寫得正確？', 'Which sentence is written correctly?', `${right}|${wrong}`]),
  ]),
  wordOrder('en-p1-order', 1, '排句子', 'Word order', ['I have three pencils.', 'She has a red bag.', 'This is my teacher.', 'There are two cats.', 'He likes to draw.', 'We sit down quietly.', 'Please close the door.', 'My mum is tall.']),
  pick('en-p1-classroom', 1, 'en-vocab', '課室指示語', 'Classroom instructions', '想一想遇到這情況要做甚麼。=Think about what to do then.', [
    gap('The board is dirty. Please ___.', 'clean the board|turn on the fan|open your lunch box|stand up'), gap('It is very hot. Please ___.', 'turn on the fan|close the window|put on your coat|sit down'),
    gap('We are going home. Please ___.', 'turn off the light|turn on the light|open your book|take out your pencil'), gap('The teacher is speaking. Please ___.', 'do not talk|sing loudly|run around|stand on the chair'),
    gap('This is a library. Please ___.', 'keep quiet|eat here|run fast|shout'), gap('You have finished reading. Please ___.', 'put the book back|tear the page|eat the book|turn on the fan'),
    gap('It is dark in here. Please ___.', 'turn on the light|turn off the light|close your eyes|clean the board'), gap('The floor is wet. Please ___.', 'do not run|run fast|jump here|sit on it'),
  ]),
  pick('en-p4-prep', 4, 'en-gram', '介詞運用', 'Prepositions in sentences', '看看介詞前後的詞語常怎樣搭配。=Look at the words that usually go together.', [
    gap('Both ___ them want to be class monitor.', 'of|for|to|with'), gap('Amy invited me to have dinner ___ her house.', 'at|on|of|from'), gap('Please look ___ your little brother while I cook.', 'after|into|over|up'),
    gap('Dad is very proud ___ my sister.', 'of|for|at|with'), gap('I am studying hard ___ the English test.', 'for|to|of|at'), gap('The cat got stuck ___ the tree.', 'in|at|of|for'),
    gap('He ran ___ of the room to see what had happened.', 'out|off|away|over'), gap('We share our snacks ___ each other.', 'with|to|for|of'),
  ]),
  pick('en-p4-proof', 4, 'en-gram', '改正句子錯誤', 'Proofreading', '讀整句，留意眾數、時態和介詞。=Check plurals, tense and prepositions.', [
    fix('There are many fun thing to do in Hong Kong.', 'things|thinging|a thing|thingy'), fix('You can spent a day in the park.', 'spend|spending|spends|to spend'),
    fix('We can look in the beautiful flowers there.', 'at|on|of|to'), fix('You can go to a cinema to watching a film.', 'watch|watched|watches|watcher'),
    fix('After that, you can eat an delicious dessert.', 'a|much|many|an the'), fix('You can go hike in the countryside.', 'hiking|hiked|hikes|to hiking'),
    fix('It are fun to live here.', 'is|am|be|were'), fix('Finaly, we can swim at the beach.', 'Finally|Finaley|Finely|Final'),
  ]),
  pick('en-p4-join', 4, 'en-gram', '用連接詞合句', 'Joining sentences', '看兩部分的關係是原因、結果、相反還是條件。=Is it a reason, a result, a contrast or a condition?', [
    gap('___ it was raining, they kept playing football.', 'Although|Because|So|Or'), gap('You will be late ___ you do not hurry.', 'if|so|although|and'),
    gap('Wash your hands ___ you eat.', 'before|or|so|but'), gap('I was tired, ___ I went to bed early.', 'so|because|although|if'),
    gap('He does not eat meat ___ fish.', 'or|so|if|before'), gap('Maggie drinks milk ___ eats fruit every morning.', 'and|but|if|although'),
    gap('Take an umbrella ___ you leave home.', 'before|although|so|or'), gap('___ you practise every day, you will improve.', 'If|Although|So|Or'),
  ]),
  pick('en-p4-measure', 4, 'en-gram', '詢問高度、重量和長度', 'How tall, how heavy, how long', '看答句用甚麼單位或答甚麼。=Look at the answer to find what is being asked.', [
    gap('"___ is your sister?" "She is 1.25 metres."', 'How tall|How heavy|How many|How often'), gap('"___ is the puppy?" "It is 3 kilograms."', 'How heavy|How tall|How far|How old'),
    gap('"___ is her hair?" "It is 25 centimetres."', 'How long|How much|How heavy|How often'), gap('"___ is the wall?" "It is not more than one metre."', 'How high|How heavy|How many|How long ago'),
    gap('"___ is it to the station?" "About two kilometres."', 'How far|How tall|How heavy|How old'), gap('"___ is your brother?" "He is five."', 'How old|How far|How high|How many'),
    gap('"___ do you swim?" "Twice a week."', 'How often|How long|How much|How far'), gap('"___ is this bag?" "It is 80 dollars."', 'How much|How many|How heavy|How far'),
  ]),
  pick('en-p5-qwords', 5, 'en-gram', '疑問詞（進階）', 'Question words', '先看回答的是人、物主、次數、時間還是距離。=Check what the answer is about.', [
    gap('"___ shoe is this?" "It is Cinderella\'s."', 'Whose|Who|Which|Where'), gap('"___ have you lived here?" "Since I was born."', 'How long|How far|How often|How much'),
    gap('"___ have you visited us?" "Five times this year."', 'How many times|How long|How much|How far'), gap('"___ is the lady on the stage?" "She is my mother."', 'Who|Whose|Which|What time'),
    gap('"___ is it now?" "Nearly twelve."', 'What time|How long|How often|When was'), gap('"___ is it to the gate?" "About 300 metres."', 'How far|How long ago|How high|How much'),
    gap('"___ bag do you want, the red one or the blue one?"', 'Which|Who|Whose|Why'), gap('"___ servants do you have?" "Twenty."', 'How many|How much|How long|How far'),
  ]),
  pick('en-p5-tense', 5, 'en-gram', '書信中的時態', 'Tenses in a letter', '找時間詞，例如 yesterday、now、next 和 since。=Look for time words such as yesterday, now, next and since.', [
    gap('I ___ to you for two months.', 'have not written|do not write|am not writing|will not write'), gap('I ___ to Hong Kong this coming Sunday.', 'will come|came|have come|was coming'),
    gap('Yesterday we ___ to the museum.', 'went|go|have gone|will go'), gap('Last week I ___ many old buildings.', 'visited|visit|have visited|will visit'),
    gap('I know you love ___ stickers.', 'collecting|collected|collects|collect'), gap('This morning I ___ a gift for you.', 'bought|buy|will buy|buying'),
    gap('Now I ___ my holiday with Grandma.', 'am spending|spent|spend to|was spending'), gap('We ___ here since Monday.', 'have been|are|were|will be'),
  ]),
  pick('en-p5-plan', 5, 'en-read', '閱讀行程表', 'Reading a day plan', '找出時間和地點，再回答。=Find the time and place first.', [
    plan('他們怎樣到中環？', 'How do they get to Central?', 'By MTR|By tram|By ferry|By taxi'), plan('午飯吃甚麼？', 'What do they eat for lunch?', 'Dim sum|Steak|Noodles|Seafood'),
    plan('下午二時他們做甚麼？', 'What do they do at 2:00?', 'Take the Star Ferry|Visit the museum|Have lunch|Ride the Peak Tram'), plan('最後到哪裏？', 'Where do they go last?', 'The Space Museum|The Peak|Central|A restaurant'),
    plan('上山用甚麼交通工具？', 'How do they go up The Peak?', 'By the Peak Tram|By MTR|By bus|On foot'), plan('午飯之前有幾項活動？', 'How many activities come before lunch?', 'Two|One|Three|Four'),
  ]),
  pick('en-p6-prep', 6, 'en-gram', '新聞中的介詞', 'Prepositions in news writing', '留意固定搭配和日期前的介詞。=Watch for set phrases and the word used before a date.', [
    gap('The thief was sent to prison ___ six months.', 'for|since|during|at'), gap('He pointed a toy gun ___ the shopkeeper.', 'at|to|on|for'), gap('The accident happened ___ 5 July.', 'on|in|at|by'),
    gap('The driver handed himself ___ to the police.', 'in|on|out|off'), gap('A man armed ___ a stick entered the shop.', 'with|by|of|in'), gap('This was very upsetting ___ the staff.', 'for|of|by|at'),
    gap('She paid the bill ___ cash.', 'in|on|at|with a'), gap('One ___ the windows was broken.', 'of|in|from|with'),
  ]),
  pick('en-p6-proof', 6, 'en-gram', '段落校對', 'Proofreading (P6)', '留意主謂一致、時態、代名詞和介詞。=Check agreement, tense, pronouns and prepositions.', [
    fix('Sam is my best friends.', 'friend|friendly|a friends|friendship'), fix('We have known each other since ten years.', 'for|from|in|during'),
    fix('He never play tricks on others.', 'plays|playing|is play|to play'), fix('I met him when I am ten.', 'was|were|be|being'),
    fix('One day, he saw my and helped me home.', 'me|I|mine|myself'), fix('He had his thirtyth birthday party last week.', 'thirtieth|thirty|thirteenth|thirtyieth'),
    fix('The party lasted from 7 p.m. between 10 p.m.', 'to|and|at|with'), fix('He received an watch from his parents.', 'a|an a|many|much'),
  ]),

  pick('en-p2-third', 2, 'en-gram', '改正動詞', 'Fix the verb', 'he、she、it 或一個人，動詞要加 s。兩個人不用加。=One person takes a verb with s. Two people do not.', [
    fix('May go to bed at nine every night.', 'goes|going|gos|to go'), fix('Ken get up at seven.', 'gets|getting|to get|geting'),
    fix('Lily have a shower every day.', 'has|haves|having|is have'), fix('Tom and Ann doesn\'t like milk.', 'don\'t|isn\'t|aren\'t|not'),
    fix('I like eat ice cream.', 'eating|eats|ate|eaten'), fix('My sister brush her teeth after breakfast.', 'brushes|brushs|brushing|to brush'),
    fix('He watch television after dinner.', 'watches|watchs|watching|to watch'), fix('We goes to school by bus.', 'go|going|gone|to going'),
  ]),
  pick('en-p2-wh', 2, 'en-gram', 'What、Why 和 What time', 'What, Why and What time', '看答句講的是事情、原因還是時間。=Is the answer a thing, a reason or a time?', [
    gap('"___ does Ben do on Sundays?" "He draws."', 'What|Why|What time|Which'), gap('"___ do you like summer?" "Because I can swim."', 'Why|What|What time|Where'),
    gap('"___ does Miss Lam go to school?" "At eight o\'clock."', 'What time|Why|What colour|Who'), gap('"___ do you wear in winter?" "A thick coat."', 'What|Why|What time|When'),
    gap('"___ colour does Amy like?" "Pink."', 'What|Why|What time|Who'), gap('"___ is Tim crying?" "Because he lost his toy."', 'Why|What|What time|Which'),
    gap('"___ do you have lunch?" "At one o\'clock."', 'What time|What colour|Why|Who'), gap('"___ is in your bag?" "Two books."', 'What|Why|What time|How'),
  ]),
  pick('en-p2-festival', 2, 'en-vocab', '節日', 'Festivals', '想想這個節日大家做甚麼。=Think about what people do at this festival.', [
    gap('We watch boat races at the ___ Festival.', 'Dragon Boat|Mid-Autumn|Lantern|Christmas'), gap('We eat mooncakes at the ___ Festival.', 'Mid-Autumn|Dragon Boat|Easter|Christmas'),
    gap('We get red packets at Chinese ___.', 'New Year|Christmas|Easter|Halloween'), gap('We decorate a tree at ___.', 'Christmas|Easter|the Dragon Boat Festival|Chinese New Year'),
    gap('We look for chocolate eggs at ___.', 'Easter|Christmas|the Mid-Autumn Festival|New Year'), gap('Children dress up and say "Trick or treat!" at ___.', 'Halloween|Easter|Christmas|the Dragon Boat Festival'),
  ]),
  pick('en-p3-punct', 3, 'en-gram', '標點和撇號', 'Punctuation and apostrophes', '大寫：句首、人名、地名、節日。所有格和縮寫要用撇號。=Capitals for sentence starts, names, places and festivals. Use an apostrophe for belonging and short forms.', [
    ...[['Amy\'s dog is so cute.', 'Amys dog is so cute.|amy\'s dog is so cute.|Amys\' dog is so cute.'], ['We shouldn\'t step on the grass.', 'We shouldnt step on the grass.|We should\'nt step on the grass.|we shouldn\'t step on the grass.'],
      ['It is seven o\'clock now.', 'It is seven oclock now.|It is seven o clock now.|it is seven o\'clock now.'], ['Mum and I visited Ocean Park last Easter.', 'Mum and i visited Ocean Park last Easter.|Mum and I visited ocean park last Easter.|Mum and I visited Ocean Park last easter.'],
      ['I like apples, pears and mangoes.', 'I like apples pears and mangoes.|I like, apples pears and mangoes.|i like apples, pears and mangoes.'], ['What a lovely garden!', 'what a lovely garden!|What a lovely garden?|What a lovely Garden!'],
      ['Where is Tom\'s school bag?', 'Where is Toms school bag?|Where is tom\'s school bag?|Where is Tom\'s school bag.']]
      .map(([right, wrong]) => ['哪一句寫得正確？', 'Which sentence is written correctly?', `${right}|${wrong}`]),
  ]),

  pick('en-p2-floor', 2, 'en-vocab', '樓層', 'Floors in a building', 'G/F 是地下，1/F 是 first floor。=G/F is the ground floor and 1/F is the first floor.', [
    gap('The office is on G/F. It is on the ___ floor.', 'ground|first|second|third'), gap('The music room is on 3/F. It is on the ___ floor.', 'third|three|thirteenth|first'),
    gap('The library is on 1/F. It is on the ___ floor.', 'first|one|second|ground'), gap('The art room is on 5/F. It is on the ___ floor.', 'fifth|five|fifteenth|fourth'),
    gap('The hall is on 2/F. It is on the ___ floor.', 'second|two|third|twelfth'), gap('The tuck shop is ___ the ground floor.', 'on|at|to|of'),
  ]),
  pick('en-p2-do', 2, 'en-gram', 'Do 和 Does 問句', 'Questions with Do and Does', 'I、we、they、you 用 do；he、she、it 和一個人用 does。=Use do with I, we, they and you. Use does with he, she, it and one name.', [
    gap('___ you like potatoes?', 'Do|Does|Are|Is'), gap('___ Ken have a brother?', 'Does|Do|Is|Has'), gap('___ your friends live in Sha Tin?', 'Do|Does|Are|Is'), gap('___ she wear a red coat in winter?', 'Does|Do|Is|Has'),
    gap('"Do you like bananas?" "No, I ___."', 'don\'t|doesn\'t|am not|isn\'t'), gap('"Does Amy swim?" "Yes, she ___."', 'does|do|is|has'), gap('"Does he have a dog?" "No, he ___."', 'doesn\'t|don\'t|isn\'t|hasn\'t'), gap('Does May ___ a pencil case?', 'have|has|having|had'),
  ]),
  pick('en-p2-how', 2, 'en-gram', '怎樣上學', 'How people get there', '乘搭交通工具用 by；步行用 on foot。=Use by for transport and on foot for walking.', [
    gap('Mike goes to school ___ school bus.', 'by|on foot|at|with'), gap('Avery walks to school. She goes to school ___ foot.', 'on|by|in|with'), gap('Mr. Lee goes to work ___ MTR.', 'by|on foot|under|at'),
    gap('"___ do you go to the park?" "On foot."', 'How|What|Where|Who'), gap('Fiona goes home by ___.', 'taxi|foot|walk|road'), gap('My aunt goes to Cheung Chau ___ ferry.', 'by|on foot|in to|at'),
  ]),
  pick('en-p2-jobs', 2, 'en-vocab', '猜職業', 'Guess the job', '看看這個人每天做甚麼。=Think about what the person does.', [
    ...[['I put out fires. I am a ___.', 'firefighter|teacher|chef|driver'], ['I look after sick people in a hospital. I am a ___.', 'nurse|farmer|singer|postman'], ['I bring letters to your home. I am a ___.', 'postman|doctor|cook|pilot'],
      ['I catch bad people. I am a ___.', 'police officer|dentist|waiter|painter'], ['I cook food in a restaurant. I am a ___.', 'chef|nurse|pilot|cleaner'], ['I look after your teeth. I am a ___.', 'dentist|driver|farmer|singer'], ['I fly a plane. I am a ___.', 'pilot|postman|teacher|chef']]
      .map(([s, o]) => gap(s, o)),
  ]),
  pick('en-p6-feel', 6, 'en-vocab', '-ed 和 -ing 形容詞', 'Adjectives with -ed and -ing', '-ed 形容人的感受；-ing 形容令人有這感受的事物。=-ed is how someone feels. -ing describes what causes the feeling.', [
    gap('The film was very ___. We could not stop watching.', 'exciting|excited|excite|excitement'), gap('Karen felt ___ when she watched the ghost film.', 'frightened|frightening|frighten|fright'),
    gap('I do not like long speeches. They are ___.', 'boring|bored|bore|boredom'), gap('Tom was ___ because he had nothing to do.', 'bored|boring|bore|boredom'),
    gap('We are ___ in science.', 'interested|interesting|interest|interests'), gap('It was a ___ day. I walked for hours.', 'tiring|tired|tire|tiredness'),
    gap('The children were ___ by the magic show.', 'amazed|amazing|amaze|amazement'), gap('The news was ___. Nobody expected it.', 'surprising|surprised|surprise|surprises'),
  ]),
  pick('en-p6-time', 6, 'en-gram', 'for、since、already、yet', 'Time words with tenses', '留意是一段時間、起點，還是已經或尚未發生。=Is it a length of time, a starting point, done, or not done?', [
    gap('We have lived here ___ 2019.', 'since|for|during|from'), gap('I have kept fish ___ three years.', 'for|since|during|from'), gap('Susan has ___ finished her homework.', 'already|yet|since|ago'),
    gap('He has not had lunch ___.', 'yet|already|since|ago'), gap('I learnt to ride a bicycle ___ I was six.', 'when|since|yet|during'), gap('The phone rang ___ I was having a shower.', 'while|during|yet|since'),
    gap('___ I got home, I washed my hands.', 'When|During|Yet|Since then'), gap('Have you packed your bag ___?', 'yet|since|ago|for'),
  ]),
  pick('en-p1-doing', 1, 'en-gram', '正在做甚麼', 'What are they doing?', '正在做的事用 is 或 are 加 ing。=Use is or are with an -ing word.', [
    gap('🐸 What are the frogs doing? They are ___.', 'jumping|jump|jumps|jumped'),
    gap('🐦 What is the bird doing? It is ___.', 'singing|sing|sings|sang'),
    gap('🐱 What is the cat doing? It is ___.', 'sleeping|sleep|sleeps|slept'),
    gap('🐟 The fish ___ swimming.', 'are|am|be|do'),
    gap('🐶 The dog ___ running.', 'is|are|am|be'),
    gap('🐒 What is the monkey doing? It is ___.', 'climbing|climb|climbs|climbed'),
  ]),
  pick('en-p1-praise', 1, 'en-vocab', '讚賞別人', 'Praising others', '想一想在這情況下會說甚麼。=Think about what you would say.', [
    gap('Your friend wins a race. You say, "___!"', 'Well done|Sorry|Goodbye|No, thank you'),
    gap('Your classmate draws a nice picture. You say, "What a ___ picture!"', 'beautiful|hungry|sleepy|angry'),
    gap('Your friend gets full marks. You say, "___!"', 'Good job|Excuse me|Good night|Be quiet'),
    gap('Someone says you did well. You say, "___."', 'Thank you|Sorry|Never|Go away'),
  ]),
  pick('en-p3-feel', 3, 'en-vocab', '感受詞', 'Words for feelings', '看看發生了甚麼事。=Look at what happened.', [
    gap('Ken was ___ because nobody played with him.', 'sad|excited|proud|full'),
    gap('May felt ___ when she watched the monster film.', 'scared|bored|hungry|proud'),
    gap('Eric was ___ because his sister broke his cup.', 'angry|happy|sleepy|full'),
    gap('Sandy was ___ because Grandma was in hospital.', 'worried|excited|proud|glad'),
    gap('Alice was ___ on her first trip to the theme park.', 'excited|sad|angry|bored'),
    gap('Joe did not have breakfast, so he was very ___.', 'hungry|full|scared|proud'),
    gap('Lily was ___ when she got a present she did not expect.', 'surprised|bored|thirsty|angry'),
  ]),
  pick('en-p3-plural', 3, 'en-vocab', '不規則眾數', 'Plurals that change', '有些字的眾數不是只加 s。=Some plurals do not just add s.', [
    gap('one mouse, two ___', 'mice|mouses|mouse|mices'),
    gap('one child, three ___', 'children|childs|childrens|childes'),
    gap('one ferry, two ___', 'ferries|ferrys|ferryes|ferry'),
    gap('one bus, four ___', 'buses|buss|bus|busies'),
    gap('one tooth, two ___', 'teeth|tooths|toothes|teeths'),
    gap('one leaf, many ___', 'leaves|leafs|leafes|leavs'),
    gap('one foot, two ___', 'feet|foots|feets|footes'),
    gap('one sheep, five ___', 'sheep|sheeps|sheepes|shoop'),
  ]),
  pick('en-p4-often', 4, 'en-gram', '頻率副詞', 'Adverbs of frequency', 'always 是每次，usually 通常，sometimes 有時，seldom 很少，never 從不。=Always means every time and never means not once.', [
    gap('I jog every single morning. I ___ jog in the morning.', 'always|never|seldom|sometimes'),
    gap('Tom has not eaten durian even once. He ___ eats durian.', 'never|always|often|usually'),
    gap('May swims only once or twice a year. She ___ swims.', 'seldom|always|usually|often'),
    gap('Ben watches TV on six days out of seven. He ___ watches TV.', 'usually|never|seldom|hardly'),
    gap('Which sentence is correct?', 'She always walks to school.|She walks always to school.|Always she walk to school.|She always walk to school.'),
    gap('Which sentence is correct?', 'He is never late.|He never late is.|He late is never.|Never he late is.'),
  ]),
  pick('en-p4-there', 4, 'en-gram', 'There was、were 和 could', 'The past with there and could', '一個用 was，多於一個用 were；could 後面用原形動詞。=Use was for one and were for more. Use the base verb after could.', [
    gap('___ there a library in your school last year?', 'Was|Were|Is|Are'),
    gap('There ___ any computers 100 years ago.', 'weren\'t|wasn\'t|isn\'t|don\'t'),
    gap('There ___ a lot of rice in the bag yesterday.', 'was|were|are|is'),
    gap('I could ___ when I was five.', 'swim|swam|swimming|to swim'),
    gap('When he was one, he ___ tie his shoes.', 'could not|can not|did not could|not could'),
    gap('There ___ three cats on the roof this morning.', 'were|was|is|be'),
  ]),
  pick('en-p5-verbprep', 5, 'en-gram', '動詞和形容詞配搭介詞', 'Words that take a preposition', '有些字和固定的介詞一起用。=Some words go with a fixed preposition.', [
    gap('She apologised ___ being late.', 'for|to|of|at'),
    gap('I am looking forward ___ meeting you.', 'to|for|at|of'),
    gap('He succeeded ___ passing the exam.', 'in|on|at|to'),
    gap('Amy is good ___ playing the piano.', 'at|of|on|for'),
    gap('Do not laugh ___ others.', 'at|to|on|of'),
    gap('The boy is accused ___ taking the money.', 'of|for|to|at'),
    gap('Please wait ___ me outside.', 'for|to|at|of'),
    gap('I am interested ___ history.', 'in|on|at|for'),
  ]),
  pick('en-p5-report', 5, 'en-gram', '轉述別人的話', 'Reported speech', '轉述過去說的話時，動詞時態通常要向過去移一步，代詞也要改。=In reported speech the tense usually moves back and the pronouns change.', [
    gap('Ben said, "I like music." → Ben said that he ___ music.', 'liked|like|liking|to like'),
    gap('Amy said, "I will call you." → Amy said that she ___ call me.', 'would|shall|can|is'),
    gap('Dad said, "I am tired." → Dad said that he ___ tired.', 'was|am|be|were'),
    gap('Sam said, "I fed my dog." → Sam said that he ___ his dog.', 'had fed|has feed|feeding|have fed'),
    gap('Miss Lee said, "We are ready." → Miss Lee said that ___ ready.', 'they were|we was|they be|she were'),
    gap('Lily said, "I can swim." → Lily said that she ___ swim.', 'could|may be|will can|can to'),
  ]),
  pick('en-p5-during', 5, 'en-gram', 'during 和 until', 'During and until', 'during 表示在某段時間之內；until 表示直到某時。=During means within a period. Until means up to a time.', [
    gap('Please wait here ___ 3 o\'clock.', 'until|during|while|since'),
    gap('I read a book ___ the car ride.', 'during|until|while|by'),
    gap('The shop is open ___ 8 p.m.', 'until|during|for|since'),
    gap('It rained ___ the whole night.', 'during|until|while|by'),
    gap('Do not talk ___ the exam.', 'during|until|while|since'),
    gap('I stayed up ___ midnight.', 'until|during|in|for'),
  ]),
  pick('en-p5-passive', 5, 'en-gram', '被動語態', 'The passive voice', '被動語態用 be 加過去分詞。=The passive uses be with a past participle.', [
    gap('Who made the cake? The cake ___ by Mum.', 'was made|made|was make|is making'),
    gap('The classrooms ___ by the cleaner yesterday.', 'were cleaned|was cleaned|cleaned|are clean'),
    gap('The picture was ___ by an artist.', 'painted|paint|painting|paints'),
    gap('Our homework ___ by the teacher every day.', 'is marked|marks|is marking|marked'),
    gap('Which means the same as "The chef cooked the meal"?', 'The meal was cooked by the chef.|The chef was cooked by the meal.|The meal cooked the chef.|The meal is cooking the chef.'),
    gap('This bridge was ___ in 1990.', 'built|build|builded|building'),
  ]),
];
