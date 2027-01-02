// English for P1 to P3. Follows the EDB English Language Curriculum Guide (P1 to P6), Key Stage 1
// grammar items: articles, plural nouns, demonstratives, the verb be, prepositions of place and time,
// simple present tense, and common opposites and word groups.

import { bi } from '../util.js';
import { Q, itemSkill, pairSkill } from './lang.js';
import { C, fill } from './en_util.js';

// ---------------------------------------------------------------- P1

// [noun, right article, tier]
const AN = [
  ['apple', 'an', 1], ['egg', 'an', 1], ['orange', 'an', 1], ['umbrella', 'an', 1], ['elephant', 'an', 1], ['ice cream', 'an', 2], ['ant', 'an', 1], ['owl', 'an', 2],
  ['insect', 'an', 3], ['cat', 'a', 1], ['dog', 'a', 1], ['book', 'a', 1], ['ferry ticket', 'a', 1], ['egg waffle', 'an', 2], ['Octopus card', 'an', 2], ['pencil', 'a', 1], ['banana', 'a', 1], ['bag', 'a', 1],
  ['university', 'a', 3], ['uniform', 'a', 3], ['boy', 'a', 1], ['girl', 'a', 1], ['teacher', 'a', 2], ['eraser', 'an', 2],
];
const p1Article = itemSkill({
  id: 'en-p1-article', grade: 1, strand: 'en-gram',
  name: bi('a、an 和 the', 'a, an and the'),
  tag: 'article-mix',
  hint: bi('看看後面那個詞的第一個「聲音」，是元音（a, e, i, o, u 的聲音）就用 an。', 'Listen to the first sound of the next word. A vowel sound takes an.'),
  items: [
    ...AN.map(([n, a, d]) => C(`This is ___ ${n}.`, a, [a === 'a' ? 'an' : 'a', 'two', 'many'], d,
      { e: bi(`${n} 的開頭是${a === 'an' ? '元音' : '輔音'}的聲音，所以用 ${a}。`, `${n} starts with ${a === 'an' ? 'a vowel' : 'a consonant'} sound, so we say ${a}.`) })),
    ...[['sun', 2], ['moon', 2], ['sky', 3], ['sea', 3], ['ground', 3]].map(([n, d]) =>
      C(`We can see ___ ${n}.`, 'the', ['two', 'many', 'these'], d, { e: bi(`世界上只有一個 ${n}，所以用 the。`, `There is only one ${n}, so we say the.`) })),
  ],
});

// [singular, plural, wrong plurals, tier]
const PL = [
  ['cat', 'cats', 'cates|catses', 1], ['dog', 'dogs', 'doges|dogies', 1], ['book', 'books', 'bookes|bookies', 1], ['toy', 'toys', 'toies|toyes', 1],
  ['box', 'boxes', 'boxs|boxies', 1], ['bus', 'buses', 'buss|busies', 2], ['dish', 'dishes', 'dishs|dishies', 2], ['watch', 'watches', 'watchs|watchies', 2],
  ['baby', 'babies', 'babys|babyes', 2], ['city', 'cities', 'citys|cityes', 2], ['family', 'families', 'familys|familyes', 2], ['day', 'days', 'daies|dayes', 1],
  ['child', 'children', 'childs|childes', 2], ['man', 'men', 'mans|manes', 2], ['woman', 'women', 'womans|womanes', 2], ['foot', 'feet', 'foots|footes', 2],
  ['tooth', 'teeth', 'tooths|toothes', 2], ['mouse', 'mice', 'mouses|mouse', 3], ['leaf', 'leaves', 'leafs|leafes', 3], ['knife', 'knives', 'knifes|knifees', 3],
  ['fish', 'fish', 'fishs|fishies', 3], ['sheep', 'sheep', 'sheeps|sheepies', 3], ['potato', 'potatoes', 'potatos|potatoies', 3], ['wolf', 'wolves', 'wolfs|wolfes', 3],
  ['bag', 'bags', 'bages|bagies', 1], ['strawberry', 'strawberries', 'strawberrys|strawberryes', 3], ['glass', 'glasses', 'glasss|glassies', 2], ['peach', 'peaches', 'peachs|peachies', 3],
];
const p1Plural = itemSkill({
  id: 'en-p1-plural', grade: 1, strand: 'en-gram',
  name: bi('眾數名詞（plural）', 'Plural nouns'),
  tag: 'plural-mix',
  hint: bi('多數的字加 s；以 s, x, ch, sh 結尾的加 es；輔音加 y 的把 y 變成 ies；有些字是特別的。', 'Most add s. Words ending in s, x, ch or sh add es. A consonant plus y becomes ies. Some are irregular.'),
  items: PL.map(([s, p, w, d]) => Q(bi(`「${s}」的眾數（多於一個）是哪一個？`, `What is the plural of "${s}"?`), p, w, d, { e: bi(`${s} 的眾數是 ${p}。`, `The plural of ${s} is ${p}.`) })),
});

// [sentence with a blank, answer, tier]
const TH = [
  ['(near, one) ___ is my bag.', 'This', 1], ['(far, one) ___ is my teacher.', 'That', 1], ['(near, many) ___ are my shoes.', 'These', 1], ['(far, many) ___ are my friends.', 'Those', 1],
  ['(near, one) ___ is a pencil.', 'This', 1], ['(far, one) ___ is a bird.', 'That', 1], ['(near, many) ___ are apples.', 'These', 1], ['(far, many) ___ are birds.', 'Those', 1],
  ['(near, many) ___ are my books.', 'These', 2], ['(far, one) ___ is my school.', 'That', 2], ['(far, many) ___ are tall trees.', 'Those', 2], ['(near, one) ___ is my sister.', 'This', 2],
  ['Look at ___ cat over there. (far, one)', 'that', 2], ['Look at ___ flowers in my hand. (near, many)', 'these', 3], ['Do you like ___ shoes on the shelf over there? (far, many)', 'those', 3],
  ['___ boy near me is my brother. (near, one)', 'This', 3],
];
const p1This = itemSkill({
  id: 'en-p1-this', grade: 1, strand: 'en-gram',
  name: bi('this、that、these、those', 'this, that, these, those'),
  tag: 'demonstrative-mix',
  hint: bi('近的用 this / these，遠的用 that / those；一個用 this / that，很多個用 these / those。', 'Near uses this or these, far uses that or those. One uses this or that, many uses these or those.'),
  items: TH.map(([s, a, d]) => {
    const all = ['this', 'that', 'these', 'those'];
    const cap = a[0] === a[0].toUpperCase();
    const wr = all.filter((x) => x !== a.toLowerCase()).map((x) => (cap ? x[0].toUpperCase() + x.slice(1) : x));
    return C(s, a, wr, d, { e: bi(`看看是近還是遠，是一個還是很多個，答案是 ${a}。`, `Check near or far, one or many. The answer is ${a}.`) });
  }),
});

// ---------------------------------------------------------------- P2

// [sentence, answer, wrongs, tier]
const BE = [
  ['I ___ a student.', 'am', 'is|are', 1], ['You ___ my friend.', 'are', 'am|is', 1], ['He ___ a doctor.', 'is', 'am|are', 1], ['She ___ nine years old.', 'is', 'am|are', 1],
  ['It ___ a rabbit.', 'is', 'am|are', 1], ['We ___ in Class 2A.', 'are', 'am|is', 1], ['They ___ happy.', 'are', 'am|is', 1], ['My mother ___ a nurse.', 'is', 'am|are', 1],
  ['The books ___ on the desk.', 'are', 'am|is', 1], ['My cat ___ black.', 'is', 'am|are', 1], ['Tom and Amy ___ in Victoria Park.', 'are', 'am|is', 2], ['___ you hungry?', 'Are', 'Am|Is', 2],
  ['___ she your teacher?', 'Is', 'Am|Are', 2], ['I ___ not tired.', 'am', 'is|are', 2], ['He ___ not at home.', 'is', 'am|are', 2], ['The girls ___ not in the classroom.', 'are', 'am|is', 2],
  ['There ___ a pen on the table.', 'is', 'am|are', 3], ['There ___ two pens on the table.', 'are', 'am|is', 3], ['___ the boys in the playground?', 'Are', 'Am|Is', 3], ['My friends ___ at the tram stop.', 'are', 'am|is', 2],
  ['Where ___ my school bag?', 'is', 'am|are', 3], ['Where ___ my shoes?', 'are', 'am|is', 3], ['How old ___ you?', 'are', 'am|is', 2], ['What ___ your name?', 'is', 'am|are', 2],
];
const p2Be = itemSkill({
  id: 'en-p2-be', grade: 2, strand: 'en-gram',
  name: bi('am、is、are', 'am, is, are'),
  tag: 'be-verb-mix',
  hint: bi('I 用 am；he, she, it 和單數名詞用 is；you, we, they 和眾數名詞用 are。', 'I takes am. He, she, it and one thing take is. You, we, they and many things take are.'),
  items: BE.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, `${fill(s, a)}`) })),
});

// [sentence, answer, wrongs, tier]
const PREP = [
  ['The ball is ___ the box. (inside)', 'in', 'on|under|behind', 1], ['The book is ___ the desk. (on top)', 'on', 'in|under|behind', 1], ['The cat is ___ the chair. (below it)', 'under', 'on|in|between', 1],
  ['The boy is ___ the tree. (at the back of it)', 'behind', 'on|in|under', 2], ['The dog is ___ the door. (at the front of it)', 'in front of', 'behind|under|between', 2], ['The girl is ___ Tom and Amy. (in the middle)', 'between', 'under|behind|in', 2],
  ['My house is ___ the school. (very near it)', 'next to', 'under|between|in', 2], ['The lamp is ___ the bed. (beside it)', 'next to', 'in|under|on', 2],
  ['We get up ___ seven o\'clock.', 'at', 'in|on|under', 2], ['We have PE ___ Monday.', 'on', 'in|at|under', 2], ['It is hot ___ summer.', 'in', 'on|at|under', 2], ['I read a story ___ night.', 'at', 'in|on|behind', 3],
  ['My birthday is ___ July.', 'in', 'on|at|between', 2], ['We have a party ___ Saturday.', 'on', 'in|at|next to', 3], ['I eat breakfast ___ the morning.', 'in', 'on|at|under', 2], ['He is ___ school now.', 'at', 'on|between|under', 3],
  ['The cake is ___ the plate.', 'on', 'under|between|behind', 1], ['The fish are ___ the water.', 'in', 'on|between|behind', 1], ['The bird is flying ___ the tree. (above it)', 'over', 'under|behind|between', 3],
  ['Walk ___ the road carefully. (from one side to the other)', 'across', 'under|between|in', 3], ['He comes ___ Hong Kong.', 'from', 'at|on|under', 3], ['The bus goes ___ the park. (towards it)', 'to', 'on|under|between', 3],
  ['The pen is ___ the bag. (inside)', 'in', 'on|under|from', 1], ['We play football ___ the park.', 'in', 'on|from|between', 2],
];
const p2Prep = itemSkill({
  id: 'en-p2-prep', grade: 2, strand: 'en-gram',
  name: bi('地方和時間介詞', 'Prepositions of place and time'),
  tag: 'preposition-mix',
  hint: bi('地方：in（裏面）、on（上面）、under（下面）；時間：at 點鐘、on 星期幾、in 月份和季節。', 'Place words show where. For time, use at for clock times, on for days and in for months and seasons.'),
  items: PREP.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) })),
});

// [question, answer, wrongs, tier]
const CAT = [
  ['Which one is an animal?', 'tiger', 'table|pencil|rice', 1], ['Which one is a fruit?', 'banana', 'chair|bus|shirt', 1], ['Which one is a drink?', 'juice', 'cake|shoe|desk', 1],
  ['Which one is a vehicle?', 'bus', 'apple|book|cow', 1], ['Which one is a body part?', 'arm', 'door|rice|train', 1], ['Which one is clothing?', 'jacket', 'pencil|bird|milk', 1],
  ['Which one is a family member?', 'uncle', 'tiger|spoon|banana', 1], ['Which one is a school thing?', 'ruler', 'tiger|sofa|bus', 1], ['Which one is a kind of weather?', 'windy', 'bread|bag|chair', 2],
  ['Which one is a job?', 'nurse', 'apple|window|rainy', 2], ['Which one is a place?', 'library', 'pencil|monkey|red', 2], ['Which one is furniture?', 'sofa', 'orange|train|dress', 2],
  ['Which one is a vegetable?', 'carrot', 'cherry|bread|milk', 2], ['Which one is a season?', 'winter', 'Monday|rice|nurse', 2], ['Which one is a day of the week?', 'Friday', 'July|winter|noon', 2],
  ['Which one is a month?', 'March', 'Monday|spring|window', 2], ['Which one is a shape?', 'triangle', 'tomato|tiger|table', 3], ['Which one is a sport?', 'swimming', 'singing|sleeping|sofa', 3],
  ['Which word does not belong? apple, banana, orange, bus', 'bus', 'apple|banana|orange', 2], ['Which word does not belong? dog, cat, rabbit, chair', 'chair', 'dog|cat|rabbit', 2],
  ['Which word does not belong? red, blue, green, table', 'table', 'red|blue|green', 2], ['Which word does not belong? mother, father, sister, desk', 'desk', 'mother|father|sister', 2],
  ['Which word does not belong? hand, foot, head, sock', 'sock', 'hand|foot|head', 3], ['Which word does not belong? doctor, teacher, nurse, hospital', 'hospital', 'doctor|teacher|nurse', 3],
  ['Which word does not belong? spring, summer, Monday, winter', 'Monday', 'spring|summer|winter', 3], ['Which word does not belong? bus, train, plane, bed', 'bed', 'bus|train|plane', 2],
];
const p2Group = itemSkill({
  id: 'en-p2-group', grade: 2, strand: 'en-vocab',
  name: bi('詞語分類', 'Word groups'),
  tag: 'word-group-mix',
  hint: bi('想一想每個詞屬於哪一類，再找出不屬於那一類的。', 'Decide what group each word belongs to, then pick the one that fits (or does not fit).'),
  items: CAT.map(([s, a, w, d]) => Q(bi(`${s}`, `${s}`), a, w, d, { e: bi(`「${a}」是正確答案。`, `"${a}" is the answer.`) })),
});

// ---------------------------------------------------------------- P3

// [sentence, answer, wrongs, tier]
const SP = [
  ['He ___ to school by bus every day.', 'goes', 'go|going|gone', 1], ['My sister ___ English very well.', 'speaks', 'speak|speaking|to speak', 1], ['Tom ___ milk every morning.', 'drinks', 'drink|drinking|to drink', 1],
  ['They ___ football after school.', 'play', 'plays|playing|to play', 1], ['I ___ my teeth before bed.', 'brush', 'brushes|brushing|to brush', 1], ['The cat ___ on the sofa.', 'sleeps', 'sleep|sleeping|to sleep', 1],
  ['She ___ TV at night.', 'watches', 'watch|watching|watchs', 2], ['He ___ his homework after dinner.', 'does', 'do|doing|doed', 2], ['My mother ___ a red bag.', 'has', 'have|having|haves', 2],
  ['The baby ___ a lot.', 'cries', 'cry|crying|crys', 2], ['Amy ___ English at school.', 'studies', 'study|studying|studys', 2], ['The bird ___ in the sky.', 'flies', 'fly|flying|flys', 2],
  ['___ she like fish?', 'Does', 'Do|Is|Are', 2], ['___ they live near here?', 'Do', 'Does|Is|Are', 2], ['He does not ___ vegetables.', 'like', 'likes|liking|liked', 3], ['My father does not ___ coffee.', 'drink', 'drinks|drinking|drank', 3],
  ['We ___ to the park on Sundays.', 'go', 'goes|going|gone', 1], ['It ___ a lot in summer.', 'rains', 'rain|raining|to rain', 2], ['The shop ___ at nine o\'clock.', 'opens', 'open|opening|to open', 2],
  ['The bus ___ at eight fifteen.', 'leaves', 'leave|leaving|leaved', 3], ['The teacher ___ us a story every Friday.', 'tells', 'tell|telling|to tell', 2], ['Does Peter ___ the piano?', 'play', 'plays|playing|played', 3],
  ['He ___ up at six every day.', 'gets', 'get|getting|to get', 1], ['My grandmother ___ in Kowloon.', 'lives', 'live|living|to live', 1],
];
const p3Present = itemSkill({
  id: 'en-p3-present', grade: 3, strand: 'en-gram',
  name: bi('簡單現在時', 'Simple present tense'),
  tag: 'tense-mix',
  hint: bi('he, she, it 和單數名詞，動詞要加 s 或 es；有 does 或 do 的時候，動詞用原形。', 'With he, she, it or one person, the verb takes s or es. After do, does or does not, the verb stays plain.'),
  items: SP.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, fill(s, a)) })),
});

// [correct spelling, wrong spellings, tier]. Wrong spellings are not English words.
const SPELL = [
  ['friend', 'freind|frend|firend', 1], ['because', 'becuase|becouse|becase', 2], ['beautiful', 'beutiful|beatiful|beautifull', 2], ['school', 'scool|shcool|schoool', 1],
  ['sister', 'sistar|sisster|sistir', 1], ['family', 'familly|famly|fammily', 1], ['Wednesday', 'Wensday|Wendesday|Wednsday', 3], ['library', 'libary|librery|liberry', 3],
  ['tomorrow', 'tommorow|tomorow|tomorrrow', 3], ['different', 'diferent|diffirent|differant', 3], ['people', 'peple|peeple|poeple', 2], ['breakfast', 'brekfast|breakfest|brakefast', 2],
  ['believe', 'beleive|beleve|beliave', 3], ['kitchen', 'kichen|kitcen|kitchin', 2], ['orange', 'orenge|oranje|oringe', 1], ['thirsty', 'thirsity|thursty|thrsty', 3],
  ['bicycle', 'bicicle|bycicle|bicycel', 3], ['yellow', 'yelow|yellaw|yeloww', 1], ['purple', 'purpel|perple|purpal', 2], ['rabbit', 'rabit|rabbat|rabbbit', 1],
  ['lunch', 'lunsh|lunche|luch', 1], ['popular', 'populer|popullar|poppular', 3], ['sandwich', 'sandwitch|sanwich|sandwhich', 3], ['elephant', 'elefant|elephent|elephnat', 2],
  ['together', 'togther|togeter|togethar', 2], ['teacher', 'techer|teachar|teecher', 1], ['August', 'Agust|Augest|Auggust', 3], ['Saturday', 'Saterday|Saturdey|Satarday', 2],
];
const p3Spell = itemSkill({
  id: 'en-p3-spell', grade: 3, strand: 'en-vocab',
  name: bi('正確串字', 'Spot the right spelling'),
  tag: 'spelling-mix',
  hint: bi('在心裏慢慢唸一次，看看哪一個串法最像你學過的。', 'Say the word slowly in your head and see which spelling looks right.'),
  items: SPELL.map(([a, w, d]) => Q(bi('哪一個串法是正確的？', 'Which spelling is correct?'), a, w, d, { e: bi(`正確串法是 ${a}。`, `The correct spelling is ${a}.`) })),
});

const p3Opp = pairSkill({
  id: 'en-p3-opp', grade: 3, strand: 'en-vocab',
  name: bi('反義詞', 'Opposites'),
  tag: 'antonym-mix',
  hint: bi('想一想，哪一個詞的意思剛剛相反。', 'Find the word that means the other way round.'),
  fwd: (x) => bi(`哪一個詞和「${x}」的意思相反？`, `Which word is the opposite of "${x}"?`),
  rev: (y) => bi(`哪一個詞和「${y}」的意思相反？`, `Which word is the opposite of "${y}"?`),
  explain: (x, y) => bi(`${x} 和 ${y} 是一對反義詞。`, `${x} and ${y} are opposites.`),
  pairs: [
    ['big', 'small', 1, ['little', 'tiny']], ['hot', 'cold', 1, ['cool']], ['up', 'down', 1], ['happy', 'sad', 1, ['unhappy']], ['fast', 'slow', 1], ['tall', 'short', 1, ['small']],
    ['open', 'close', 1, ['shut']], ['day', 'night', 1], ['clean', 'dirty', 2], ['full', 'empty', 2], ['heavy', 'light', 2], ['early', 'late', 2],
    ['strong', 'weak', 2], ['rich', 'poor', 2], ['cheap', 'expensive', 2], ['dry', 'wet', 2], ['quiet', 'noisy', 2, ['loud']], ['near', 'far', 2],
    ['thick', 'thin', 3], ['hard', 'soft', 3], ['brave', 'afraid', 3, ['scared']], ['sweet', 'sour', 3], ['borrow', 'lend', 3],
    ['arrive', 'leave', 3, ['depart']], ['buy', 'sell', 2],
  ],
});

export const ENGLISH_P1 = [p1Article, p1Plural, p1This, p2Be, p2Prep, p2Group, p3Present, p3Spell, p3Opp];
