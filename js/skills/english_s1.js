// English for S1 to S3. Follows the EDB English Language Curriculum Guide (Secondary 1 to 3) grammar
// items: past continuous, quantifiers, the passive, relative clauses, reported speech, the second and
// third conditional, gerunds and infinitives, plus vocabulary in context and a reading skill.

import { bi } from '../util.js';
import { Q, itemSkill, readSkill } from './lang.js';
import { C, fill } from './en_util.js';
import { S1_MORE_READING } from './s1_more.js';

const mk = (rows, e) => rows.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, e ? e(s, a) : fill(s, a)) }));

// ---------------------------------------------------------------- S1

const PC = [
  ['I ___ TV when the phone rang.', 'was watching', 'have watched|have been watching|am watching', 1], ['She ___ in the park when it started to rain.', 'was walking', 'has walked|has been walking|walks', 1],
  ['What ___ you doing at eight o\'clock last night?', 'were', 'was|did|are', 1], ['They ___ football when the teacher called them.', 'were playing', 'have played|have been playing|play', 1],
  ['While I ___ breakfast, my brother came in.', 'was having', 'have had|have been having|have', 2], ['He ___ his bike when he fell off.', 'was riding', 'has ridden|has been riding|is riding', 2],
  ['We ___ dinner when the lights went out.', 'were having', 'have had|are having|have', 2], ['It ___ heavily when we left home.', 'was raining', 'has rained|has been raining|rains', 2],
  ['Tom broke his arm while he ___ basketball.', 'was playing', 'has played|plays|has been playing', 2], ['I saw an accident while I ___ home.', 'was walking', 'have walked|walk|am walking', 3],
  ['She ___ when I came into the room.', 'was sleeping', 'has slept|sleeps|has been sleeping', 2], ['The children ___ in the garden at four o\'clock yesterday.', 'were playing', 'have played|plays|are playing', 3],
  ['I ___ not listening when the teacher gave the instructions.', 'was', 'were|did|am', 3], ['What ___ she doing when you saw her?', 'was', 'were|did|is', 2],
  ['The phone rang while Amy ___ a shower.', 'was taking', 'has taken|takes|has been taking', 3], ['At this time yesterday, we ___ on the beach.', 'were lying', 'have lain|lie|are lying', 3],
  ['He ___ a book when the bell rang.', 'was reading', 'is reading|reads|has read', 1], ['My parents ___ about holidays when I walked in.', 'were talking', 'have talked|talk|are talking', 2],
  ['When I opened the door, the baby ___.', 'was crying', 'is crying|cries|has cried', 2], ['The students ___ quietly when the principal arrived.', 'were working', 'have worked|work|are working', 3],
];
const s1Past = itemSkill({
  id: 'en-s1-pastcont', grade: 7, strand: 'en-gram',
  name: bi('過去進行時', 'Past continuous tense'),
  tag: 'tense-mix',
  hint: bi('正在進行的動作用 was / were + -ing；打斷它的短動作用簡單過去時。', 'A longer action in progress uses was or were plus ing. A short action that interrupts it uses the simple past.'),
  items: mk(PC),
});

const QU = [
  ['There is not ___ milk in the fridge.', 'much', 'many|few|a few', 1], ['How ___ students are there in your class?', 'many', 'much|little|a little', 1], ['I have ___ friends in Hong Kong, so I am never lonely.', 'many', 'much|little|a little', 1],
  ['We need ___ rice for dinner.', 'some', 'a few|many|any', 1], ['Do you have ___ brothers or sisters?', 'any', 'much|a|every', 2], ['There are only ___ apples left. Let us buy more.', 'a few', 'a little|much|an', 2],
  ['I have ___ time. I can help you.', 'a little', 'a few|many|few', 2], ['She has ___ friends, so she often feels lonely.', 'few', 'a few|a little|much', 3], ['There is ___ water in the bottle. We must find some more.', 'little', 'a few|few|many', 3],
  ['Would you like ___ tea?', 'some', 'much|many|a few', 2], ['There are not ___ chairs in the room.', 'enough', 'much|little|a little', 3], ['___ of the students passed. Only two failed.', 'Most', 'Much|Little|A little', 3],
  ['I do not have ___ money with me.', 'much', 'many|a few|few', 2], ['He ate ___ cakes and felt ill.', 'too many', 'too much|much|a little', 2], ['There is ___ sugar in my coffee. It is too sweet.', 'too much', 'too many|many|a few', 2],
  ['Can I have ___ more rice, please?', 'a little', 'a few|many|few', 2], ['There are ___ people on the beach today. It is very crowded.', 'a lot of', 'much|a little|little', 2], ['There is ___ cheese in the sandwich. It is very thin.', 'hardly any', 'a lot of|too much|too many', 3],
  ['I bought ___ new books yesterday.', 'a few', 'a little|much|little', 2], ['___ water is needed to stay healthy.', 'Plenty of', 'Many|A few|Few', 3], ['Is there ___ bread left?', 'any', 'a few|many|a', 2], ['He gave me ___ advice about my project.', 'some', 'a few|many|an', 3],
  ['I think there is ___ chance of rain. The sky is clear.', 'little', 'a few|few|many', 3],
];
const s1Quant = itemSkill({
  id: 'en-s1-quant', grade: 7, strand: 'en-gram',
  name: bi('數量詞', 'Quantifiers'),
  tag: 'quantifier-mix',
  hint: bi('可數名詞用 many、few、a few；不可數名詞用 much、little、a little。some 用於肯定句，any 用於疑問和否定句。', 'Countable nouns take many, few or a few. Uncountable nouns take much, little or a little. Some goes in statements, any in questions and negatives.'),
  items: mk(QU),
});

const s1Read = readSkill({
  id: 'en-s1-read', grade: 7, strand: 'en-read',
  name: bi('閱讀理解（中一）', 'Reading comprehension (S1)'),
  tag: 'read-detail-miss', secs: 100,
  hint: bi('先看問題，再到短文中找出相關的句子。', 'Read the question first, then find the matching lines in the text.'),
  passages: [
    { title: 'A New School', text: 'On the first day of Secondary 1 at his new school in Sha Tin, Jason felt nervous. His new school was much bigger than his primary school, and he did not know anybody. During the break, a boy named Kevin asked him if he wanted to join a game of table tennis. Jason had never played before, but Kevin taught him the basic rules. By the end of the day, Jason had made two new friends. On the bus home, he thought, "Maybe secondary school won\'t be so bad after all."', qs: [
      ['How did Jason feel on the first day?', 'Nervous', 'Excited|Very angry|Very bored', 1], ['Who taught Jason the rules of table tennis?', 'Kevin', 'His teacher|His older brother|A girl in his class', 1],
      ['Why did Jason think secondary school "won\'t be so bad"?', 'He made new friends', 'The new school turned out to be small|He won every game of table tennis|The lessons were easier than before', 2], ['What does "nervous" mean?', 'A little afraid or worried', 'Very sleepy and ready for bed|Very proud of doing something well|Extremely happy about a surprise', 3],
    ] },
    { title: 'Recycling at School', text: 'Last month, the Green Club started a recycling programme at our school in Tsuen Wan. There are now three bins in every classroom, one for paper, one for plastic and one for cans. Each Friday, club members collect the full bins and take them to the recycling centre. In the first month, the school recycled over 300 kilograms of paper, which is about the weight of two adult pandas. The principal said she was proud of everyone and hoped to double the amount by the end of the year.', qs: [
      ['Who started the recycling programme?', 'The Green Club', 'The school principal|A group of parents|The recycling centre', 1], ['How many bins are in each classroom?', 'Three', 'Two|Four|One', 1],
      ['What does the writer compare the paper to?', 'The weight of two pandas', 'The size of one whole classroom|The length of a school bus|The number of students there', 2], ['What does the principal hope to do?', 'Recycle twice as much by the end of the year', 'Stop the programme when the school year is over|Buy a much bigger set of bins for every classroom|Close the Green Club and start a new one instead', 2],
    ] },
    { title: 'Learning to Cook', text: 'My grandmother lives with us, and she is the best cook I know. Last summer, I asked her to teach me how to make dumplings. At first, I was terrible at it. The dough stuck to my fingers and the dumplings fell apart in the water. Grandma just laughed and showed me again, slowly. After a week, my dumplings looked almost as good as hers. She said that cooking takes patience, not only skill. Now I make dumplings for the whole family every Sunday.', qs: [
      ['Why did the dumplings fall apart in the beginning?', 'The writer was not skilled yet', 'The water in the pot was far too hot|Grandma had made them the day before|The dough had been left out to dry', 2], ['How did Grandma react to the writer\'s mistakes?', 'She laughed and showed the writer again', 'She became angry and left the kitchen|She stopped teaching for the whole summer|She told the writer to give up cooking', 2],
      ['What did Grandma say about cooking?', 'It needs patience as well as skill', 'It is something only adults should try|It needs a set of expensive tools|It can be learnt in a single afternoon', 2], ['What can we say about the writer?', 'The writer improved by practising', 'The writer has always disliked cooking|The writer is rather afraid of Grandma|The writer no longer cooks at all', 3],
    ] },
    ...S1_MORE_READING,
  ],
});

// ---------------------------------------------------------------- S2

const PAS = [
  ['The window ___ by Tom yesterday.', 'was broken', 'broke|is broken|has broken', 1], ['English ___ in many countries.', 'is spoken', 'speaks|is speaking|spoke', 1], ['The homework ___ by the students every day.', 'is done', 'does|is doing|did', 1],
  ['This bridge ___ in 1998.', 'was built', 'built|is built|has built', 1], ['A new library ___ next year.', 'will be built', 'will build|is building|built', 2], ['The thief ___ by the police last night.', 'was caught', 'caught|is caught|has caught', 1],
  ['These books ___ in the library.', 'are kept', 'keep|keeps|kept', 2], ['The letter ___ yet.', 'has not been sent', 'has not sent|was not sending|did not sent', 3], ['The result ___ tomorrow.', 'will be announced', 'will announce|announced|is announcing', 2],
  ['The rubbish ___ every morning.', 'is collected', 'collects|collected|is collecting', 2], ['The painting ___ by a famous artist.', 'was painted', 'painted|is painting|paints', 2], ['Rice ___ in southern China.', 'is grown', 'grows|is growing|grew', 2],
  ['The matches ___ because of the rain.', 'were cancelled', 'cancelled|are cancelling|have cancel', 3], ['Many trees ___ by the typhoon last week.', 'were blown down', 'blew down|are blown down|blow down', 3], ['Our school ___ in 1960.', 'was founded', 'founded|is founding|has founded', 2],
  ['The report ___ by Friday.', 'must be finished', 'must finish|must finishing|must be finish', 3], ['The room ___ at the moment.', 'is being cleaned', 'is cleaning|cleans|has cleaned', 3], ['He ___ to the party by his friend.', 'was invited', 'invited|is inviting|has invite', 2],
  ['The film ___ by millions of people.', 'has been seen', 'has seen|saw|is seen to', 3], ['Dinner ___ at seven o\'clock.', 'is served', 'serves|is serving|served', 2], ['The mobile phone ___ by Martin Cooper in 1973.', 'was invented', 'invented|is invented|invents', 2],
  ['Passports ___ at the airport.', 'are checked', 'check|are checking|checked', 2],
];
const s2Passive = itemSkill({
  id: 'en-s2-passive', grade: 8, strand: 'en-gram',
  name: bi('被動語態', 'The passive voice'),
  tag: 'passive-mix',
  hint: bi('做動作的人不重要，或是受影響的事物是重點，就用 be + 過去分詞。時態由 be 來決定。', 'When the thing affected is the focus, use be plus the past participle. The tense is shown by be.'),
  items: mk(PAS),
});

const REL = [
  ['The man ___ lives next door is a doctor.', 'who', 'which|whose|where', 1], ['The book ___ I bought yesterday is very interesting.', 'which', 'who|whose|where', 1], ['This is the girl ___ father is a pilot.', 'whose', 'who|which|where', 2],
  ['That is the park ___ we play football.', 'where', 'who|which|whose', 2], ['The teacher ___ taught us last year has left.', 'who', 'which|whose|where', 1], ['The film ___ we watched last night was exciting.', 'that', 'who|whose|where', 2],
  ['I know a boy ___ can speak five languages.', 'who', 'which|whose|where', 1], ['The restaurant ___ we had lunch was crowded.', 'where', 'who|which|whose', 2], ['The bag ___ is on the table is mine.', 'which', 'who|whose|where', 1],
  ['She is the singer ___ song is number one now.', 'whose', 'who|which|where', 3], ['The dog ___ bit me belongs to my neighbour.', 'that', 'whose|where|whom', 3], ['The town ___ I was born is a small fishing village.', 'where', 'who|which|whose', 2],
  ['This is the boy ___ I told you about.', 'whom', 'whose|where|which', 3], ['The woman ___ bag was stolen called the police.', 'whose', 'who|which|where', 3], ['Is this the pen ___ you lost?', 'that', 'who|whose|where', 2],
  ['He is the man ___ car was damaged in the accident.', 'whose', 'who|which|where', 3], ['The shop ___ sells comics is closed today.', 'which', 'who|whose|where', 2], ['Here is the photo ___ I took in Japan.', 'which', 'who|whose|where', 1],
  ['I like people ___ are honest.', 'who', 'which|whose|where', 1], ['The house ___ my grandparents live is very old.', 'where', 'who|which|whose', 3],
];
const s2Relative = itemSkill({
  id: 'en-s2-relative', grade: 8, strand: 'en-gram',
  name: bi('關係從句', 'Relative clauses'),
  tag: 'relative-mix',
  hint: bi('who 指人，which 指物，whose 表示「……的」，where 指地方。', 'Who is for people, which for things, whose shows ownership and where is for places.'),
  items: mk(REL),
});

const REP = [
  ['She said, "I am tired." → She said that she ___ tired.', 'was', 'is|am|were', 1], ['He said, "I live in Kowloon." → He said that he ___ in Kowloon.', 'lived', 'lives|live|has lived', 1],
  ['Tom said, "I will help you." → Tom said that he ___ help me.', 'would', 'will|can|shall', 2], ['Amy said, "I am playing tennis." → Amy said that she ___ tennis.', 'was playing', 'is playing|played|has played', 2],
  ['"Where do you live?" he asked me. → He asked me where I ___.', 'lived', 'live|do live|did live', 2], ['"Do you like fish?" she asked. → She asked if I ___ fish.', 'liked', 'like|do like|will like', 2],
  ['"Close the window," the teacher said. → The teacher told us ___ the window.', 'to close', 'closing|close|that close', 3], ['"Don\'t run in the corridor," he said. → He told us ___ in the corridor.', 'not to run', 'don\'t run|to not running|no run', 3],
  ['"I have finished my homework," Peter said. → Peter said that he ___ his homework.', 'had finished', 'has finished|finishes|finished to', 3], ['"I can swim," Mary said. → Mary said that she ___ swim.', 'could', 'can|will|should', 2],
  ['"We are going to Japan next week," they said. → They said that they ___ to Japan the following week.', 'were going', 'are going|went|will go', 3], ['"I saw him yesterday," she said. → She said that she ___ him the day before.', 'had seen', 'saw|has seen|sees', 3],
  ['"What time does the film start?" she asked. → She asked what time the film ___.', 'started', 'starts|does start|did start', 3], ['He said, "I like music." → He said that he ___ music.', 'liked', 'likes|like|has liked', 1],
  ['The boy said, "I am hungry." → The boy said that he ___ hungry.', 'was', 'is|am|were', 1], ['"Are you ready?" he asked. → He asked ___.', 'if I was ready', 'am I ready|was I ready|if was I ready', 3],
  ['"Please sit down," the nurse said. → The nurse asked me ___.', 'to sit down', 'sitting down|sit down|that sit down', 3], ['"I will call you tomorrow," he said. → He said that he ___ call me the next day.', 'would', 'will|can|has', 3],
];
const s2Reported = itemSkill({
  id: 'en-s2-reported', grade: 8, strand: 'en-gram',
  name: bi('間接引語', 'Reported speech'),
  tag: 'reported-mix',
  hint: bi('轉成間接引語時，時態通常「後退」一步（is → was, will → would）；問句不用倒裝。', 'In reported speech the tense usually steps back (is becomes was, will becomes would). Questions do not invert.'),
  items: mk(REP),
});

// ---------------------------------------------------------------- S3

const CD = [
  ['If I ___ a million dollars, I would travel around the world.', 'had', 'have|will have|would have', 1], ['If I were you, I ___ apologise.', 'would', 'will|did|am going to', 1], ['If it rained, we ___ at home.', 'would stay', 'will stay|stayed|stay', 1],
  ['If she ___ harder, she would have passed the exam.', 'had studied', 'studied|has studied|would study', 2], ['If I had known the answer, I ___ told you.', 'would have', 'will have|would|had', 2], ['If they had left earlier, they ___ the train.', 'would not have missed', 'would not miss|did not miss|will not miss', 3],
  ['If you ___ more carefully, you would not make so many mistakes.', 'read', 'will read|had read|would read', 2], ['I would be happier if I ___ more friends.', 'had', 'have|would have|will have', 2], ['If he ___ the bus, he would have been on time.', 'had caught', 'caught|catches|would catch', 3],
  ['If I ___ rich, I would buy a big house.', 'were', 'am|will be|would be', 2], ['What ___ you do if you saw a ghost?', 'would', 'will|did|have', 1], ['If I had not eaten so much, I ___ ill yesterday.', 'would not have felt', 'would not feel|did not feel|will not feel', 3],
  ['If we ___ a car, we could go there more easily.', 'had', 'have|would have|will have', 2], ['If it had not rained, we ___ to the beach.', 'would have gone', 'would go|went|will go', 3], ['If the weather were better, we ___ outside.', 'could eat', 'can eat|ate|will eat', 3],
  ['___ I you, I would take the job.', 'Were', 'Was|Am|If', 3], ['If she ___ the invitation, she would have come.', 'had received', 'received|has received|would receive', 3], ['If I ___ a bird, I would fly to you.', 'were', 'am|will be|have been', 2],
  ['You would not be so tired if you ___ to bed earlier.', 'went', 'will go|would go|going', 3], ['If I had a dog, I ___ it every morning.', 'would walk', 'will walk|walked|have walked', 2],
];
const s3Cond = itemSkill({
  id: 'en-s3-cond23', grade: 9, strand: 'en-gram',
  name: bi('第二、三類條件句', 'Second and third conditionals'),
  tag: 'conditional-mix',
  hint: bi('不真實的現在：if + 過去式，would + 動詞。不能改變的過去：if + had + 過去分詞，would have + 過去分詞。', 'Unreal present, if plus the past, would plus a verb. Unchangeable past, if plus had plus a participle, would have plus a participle.'),
  items: mk(CD),
});

const GI = [
  ['I enjoy ___ in the sea.', 'swimming', 'to swim|swim|swam', 1], ['She wants ___ a doctor.', 'to be', 'being|be|been', 1], ['He suggested ___ to the cinema.', 'going', 'to go|go|went', 2],
  ['We decided ___ a taxi.', 'to take', 'taking|take|took', 1], ['Would you mind ___ the window?', 'closing', 'to close|close|closed', 2], ['I hope ___ you again soon.', 'to see', 'seeing|see|saw', 1],
  ['She avoided ___ the question.', 'answering', 'to answer|answer|answered', 3], ['He promised ___ on time.', 'to be', 'being|be|been', 2], ['They finished ___ the room at five.', 'painting', 'to paint|paint|painted', 2],
  ['I forgot ___ the door, so the thief came in. (I did not lock it)', 'to lock', 'locking|lock|locked', 3], ['I will never forget ___ the sea for the first time. (I saw it)', 'seeing', 'to see|see|saw', 3], ['He stopped ___ because he was tired. (He no longer ran)', 'running', 'to run|run|ran', 3],
  ['He stopped ___ some water. (He paused so that he could drink)', 'to drink', 'drinking|drink|drank', 3], ['She is good at ___ pictures.', 'drawing', 'to draw|draw|drew', 2], ['I am looking forward to ___ you.', 'meeting', 'meet|to meet|met', 3],
  ['It is important ___ plenty of water.', 'to drink', 'drinking|drink|drank', 2], ['He refused ___ me the answer.', 'to tell', 'telling|tell|told', 3], ['She can\'t help ___ when she sees funny videos.', 'laughing', 'to laugh|laugh|laughed', 3],
  ['I am used to ___ up early.', 'getting', 'get|to get|got', 3], ['They agreed ___ the plan.', 'to follow', 'following|follow|followed', 3], ['Do you mind ___ here?', 'waiting', 'to wait|wait|waited', 2],
  ['We went to the library ___ some books.', 'to borrow', 'borrowing|borrow|for borrow', 2], ['He is too tired ___ any more.', 'to walk', 'walking|walk|for walk', 3],
];
const s3Gerund = itemSkill({
  id: 'en-s3-gerund', grade: 9, strand: 'en-gram',
  name: bi('動詞 -ing 與 to 不定式', 'Gerunds and infinitives'),
  tag: 'verb-pattern-mix',
  hint: bi('enjoy、mind、avoid、finish 後面用 -ing；want、decide、hope、promise 後面用 to；stop 和 forget 看意思。', 'Enjoy, mind, avoid and finish take ing. Want, decide, hope and promise take to. Stop and forget depend on the meaning.'),
  items: mk(GI),
});

// [word, closest meaning, wrongs, tier]
const SYN = [
  ['huge', 'enormous', 'tiny|ordinary|slender', 1], ['rapid', 'quick', 'slow|thin|steady', 1], ['reluctant', 'unwilling', 'eager|certain|grateful', 3], ['fragile', 'easily broken', 'very heavy|very old|very expensive', 3],
  ['ancient', 'very old', 'very big|very tall|very new', 1], ['generous', 'willing to give', 'afraid to ask|too tired|always late', 2], ['decline', 'become less', 'become more|stay still|move away', 3], ['abundant', 'plentiful', 'rare|useless|ancient', 3],
  ['anxious', 'worried', 'calm|bored|cheerful', 2], ['brief', 'short', 'long|difficult|noisy', 1], ['purchase', 'buy', 'sell|borrow|steal', 2], ['assist', 'help', 'ask|stop|delay', 2],
  ['conceal', 'hide', 'show|find|break', 3], ['hesitate', 'pause before acting', 'act at once|shout loudly|run away', 3], ['obvious', 'easy to see', 'hard to find|very small|very rare', 2],
  ['demand', 'ask for strongly', 'give away|talk about|forget', 3], ['frequently', 'often', 'never|rarely|suddenly', 2], ['courageous', 'brave', 'careless|weak|lazy', 2],
  ['tremble', 'shake', 'jump|sleep|laugh', 2], ['scarce', 'hard to find', 'easy to find|very large|very cheap', 3], ['permit', 'allow', 'refuse|forget|prepare', 2],
  ['ambitious', 'eager to succeed', 'afraid of failing|easily bored|very friendly', 3], ['vanish', 'disappear', 'appear|grow|return', 2], ['neglect', 'fail to take care of', 'look after|find out|pay for', 3],
];
const s3Vocab = itemSkill({
  id: 'en-s3-vocab', grade: 9, strand: 'en-vocab',
  name: bi('詞義（意思最接近）', 'Words with similar meanings'),
  tag: 'vocab-meaning-mix',
  hint: bi('把每個選項代入句子，看看哪一個意思最接近。', 'Put each option in place of the word and see which keeps the meaning.'),
  items: SYN.map(([w, a, x, d]) => Q(bi(`「${w}」的意思最接近哪一項？`, `Which choice is closest in meaning to "${w}"?`), a, x.split('|'), d, { e: bi(`${w} 的意思是 ${a}。`, `"${w}" means "${a}".`) })),
});

export const ENGLISH_S1 = [s1Past, s1Quant, s1Read, s2Passive, s2Relative, s2Reported, s3Cond, s3Gerund, s3Vocab];
