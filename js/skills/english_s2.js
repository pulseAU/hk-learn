// English for S4 to S6. Aimed at the multiple choice style of language use, cloze, vocabulary
// and reading that sits behind the HKDSE English Language Paper 1 (reading) and Paper 3 (grammar
// and usage in context). Writing, listening and speaking cannot be marked here.
// All passages are written for this site.

import { bi } from '../util.js';
import { Q, itemSkill, readSkill } from './lang.js';
import { C, fill } from './en_util.js';

const mk = (rows, e) => rows.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏用 ${a}。`, e ? e(s, a) : fill(s, a)) }));

// ---------------------------------------------------------------- S4

// A short passage with numbered blanks, then one question per blank.
const clozePassage = (title, text, blanks) => ({
  title,
  text,
  qs: blanks.map(([n, a, w, d]) => [`Choose the best word for blank (${n}).`, a, w, d, `Blank (${n}) needs "${a}".`]),
});
const s4Cloze = readSkill({
  id: 'en-s4-cloze', grade: 10, strand: 'en-gram',
  name: bi('短文填空', 'Cloze passages'),
  tag: 'cloze-mix', secs: 90,
  hint: bi('先讀完整段短文，再看每個空格前後的詞語，想一想需要甚麼詞類。', 'Read the whole passage first, then look at the words around each gap and decide what kind of word it needs.'),
  passages: [
    clozePassage('The Night Market', 'The night market has been (1) popular place for tourists for decades. Visitors can buy everything (2) cheap souvenirs to fresh seafood. (3) the crowds are large, the atmosphere is friendly. Many stallholders have worked there (4) over thirty years.', [
      [1, 'a', 'an|some|these', 2], [2, 'from', 'at|for|with', 2], [3, 'Although', 'Because|Unless|So', 2], [4, 'for', 'since|during|in', 3],
    ]),
    clozePassage('Cycling to School', 'More students now cycle to school than ever before. This is (1) good for their health and good for the environment. If the number of cyclists (2), the roads will become less crowded. However, cycle lanes are still (3) few. The government should build more so that cycling is safer, (4) it is a sensible way to travel.', [
      [1, 'both', 'either|neither|each', 3], [2, 'keeps growing', 'will keep growing|kept growing|is kept growing', 3], [3, 'very', 'much|a little|less', 3], [4, 'because', 'although|unless|so that', 3],
    ]),
    clozePassage('A Good Night\'s Sleep', 'Teenagers need about nine hours of sleep every night, but many get far (1). One reason is (2) they stay up late using their phones. Studies show that students who sleep well (3) better marks than those who do not. Parents (4) to make sure their children keep phones out of the bedroom.', [
      [1, 'less', 'fewer|little|least', 3], [2, 'that', 'what|where|whose', 3], [3, 'get', 'gets|getting|to get', 3], [4, 'should try', 'should trying|should tries|should tried', 3],
    ]),
    clozePassage('Volunteering', 'Last summer, I volunteered at an elderly home. At first, I was nervous (1) I had never spoken to elderly people before. (2), the residents were very friendly and soon I felt at ease. I (3) them with board games and reading the newspaper. The experience has taught me (4) patient I need to be.', [
      [1, 'because', 'so|but|although', 2], [2, 'However', 'Therefore|Moreover|For example', 3], [3, 'helped', 'helping|help|was helped', 3], [4, 'how', 'what|which|who', 3],
    ]),
  ],
});

const WF2 = [
  ['The ___ of the city has doubled in ten years. (populate)', 'population', 'popular|populous|popularly', 2], ['She is a very ___ person who never gives up. (determine)', 'determined', 'determination|determining|determinedly', 3],
  ['It is ___ to cross the road without looking. (danger)', 'dangerous', 'dangerously|endanger|dangered', 2], ['He solved the problem ___. (easy)', 'easily', 'easy|ease|easier', 1],
  ['There has been a ___ rise in prices this year. (sharp)', 'sharp', 'sharply|sharpen|sharpness', 3], ['The ___ of the new bridge took three years. (construct)', 'construction', 'constructive|constructed|constructing', 2],
  ['I was ___ by his kindness. (touch)', 'touched', 'touching|touch|touchy', 3], ['The ___ of clean water is limited. (supply)', 'supply', 'supplied|supplying|supplies', 3],
  ['Smoking is ___ to health. (harm)', 'harmful', 'harming|harmed|harmfully', 2], ['The teacher\'s ___ helped me a lot. (advise)', 'advice', 'advisable|advised|advising', 2],
  ['The ___ of the meeting is to choose a new captain. (purpose)', 'purpose', 'purposely|purposeful|purposed', 3],
  ['She felt ___ after the test results. (relieve)', 'relieved', 'relieving|relieve|relievedly', 3], ['It is ___ that the team will win. (like)', 'likely', 'likelihood|likeness|liking', 3],
  ['The plan was ___ because nobody agreed. (success)', 'unsuccessful', 'unsuccessfully|successless|insuccessful', 3], ['He ___ the instructions and did the exercise wrongly. (understand)', 'misunderstood', 'understood|understanding|ununderstood', 2],
  ['He ___ the rules and was punished. (obey)', 'disobeyed', 'unobeyed|misobeyed|inobeyed', 3], ['The ___ of the film was very moving. (end)', 'ending', 'endless|ended|endly', 2],
  ['Please read the ___ carefully. (instruct)', 'instructions', 'instructive|instructed|instructor', 2], ['The ___ drove the bus. (drive)', 'driver', 'driven|driving|drove', 1],
  ['She is the most ___ person I know. (create)', 'creative', 'creation|creatively|created', 2], ['His ___ shocked us all. (die)', 'death', 'dead|dying|deadly', 2],
  ['The ___ of the book was not clear. (mean)', 'meaning', 'meant|meaningless|meaningful', 2],
];
const s4Word = itemSkill({
  id: 'en-s4-wordform', grade: 10, strand: 'en-vocab',
  name: bi('詞形變化（字根、前綴、後綴）', 'Word formation'),
  tag: 'word-form-mix',
  hint: bi('先看空格在句子裏是甚麼詞類，再加上合適的前綴或後綴，例如 -tion、-ful、-ly、un-、dis-。', 'Decide the word class the gap needs, then add a prefix or suffix such as tion, ful, ly, un or dis.'),
  items: WF2.map(([s, a, w, d]) => C(s, a, w.split('|'), d, { e: bi(`這裏要用 ${a}。`, `The word needed is "${a}".`) })),
});

const s4Read = readSkill({
  id: 'en-s4-read', grade: 10, strand: 'en-read',
  name: bi('閱讀理解（中四）', 'Reading comprehension (S4)'),
  tag: 'read-inference-miss', secs: 120,
  hint: bi('先找出每段的主旨句，再回去找問題需要的細節。', 'Find the main point of each paragraph first, then look for the detail each question needs.'),
  passages: [
    { title: 'Phone-Free Lunch', text: 'Last term, a Hong Kong secondary school introduced a phone-free lunch hour. At first, students complained. "What am I supposed to do for forty minutes?" asked one Form 4 student. Within weeks, however, the canteen became noisier and more cheerful. Students played cards, practised instruments and joined clubs. A survey at the end of the term found that seventy percent of students felt less stressed, although a small group said they missed checking messages. The principal admitted that the policy was not perfect, but said it had given students "something they had almost forgotten, which is time to talk to each other".', qs: [
      ['How did students feel about the policy at first?', 'Unhappy about it', 'Delighted with it|Not interested|Confused by it', 1], ['What changed in the canteen after a few weeks?', 'It became livelier', 'It became quieter|It closed earlier|It became cleaner', 2],
      ['What does the survey suggest?', 'Most students felt less stressed', 'Most students missed their phones|Everyone liked the policy|Stress levels did not change', 2], ['What does the principal imply by "something they had almost forgotten"?', 'Face to face conversation', 'Playing cards|Finishing lunch quickly|Using phones wisely', 3],
      ['Which word best describes the principal\'s attitude?', 'Realistic', 'Doubtful|Angry|Careless', 3],
    ] },
    { title: 'The Last Tram Driver', visual: { type: 'hk-scene', scene: 'tram', caption: bi('港島電車', 'Hong Kong Island tram') }, text: 'Mr Cheung has driven a tram in Hong Kong for thirty-one years. Every day, he rises at five, travels to the depot and checks his tram before the first service. "People think it is boring to go back and forth on the same track," he says, smiling, "but no two journeys are the same." He notices new shops opening, children growing up and regular passengers who wave to him. Next year, he will retire. Asked what he will miss, he did not mention the tram. "The passengers," he said quietly. "They are the reason I came to work."', qs: [
      ['What does Mr Cheung do before the first service?', 'He checks his tram', 'He talks to passengers|He cleans the track|He repairs the depot', 1], ['What does Mr Cheung mean by "no two journeys are the same"?', 'Every trip brings something new to notice', 'The route changes every day|The tram speed is different each time|He drives different trams', 2],
      ['What will Mr Cheung miss most?', 'The passengers', 'The tram|The early mornings|The track', 2], ['Why does the writer say he "did not mention the tram"?', 'To show that people mattered more to him', 'To show he disliked the tram|To show he forgot the tram|To show he was embarrassed', 3],
      ['What is the tone of the passage?', 'Warm and respectful', 'Critical and angry|Funny and playful|Sad and hopeless', 3],
    ] },
    { title: 'Plastic in the Ocean', text: 'Every year, about eight million tonnes of plastic enter the world\'s oceans. Over time, large pieces break into tiny fragments called microplastics, which are eaten by fish and eventually reach our dinner plates. Some countries have banned plastic bags, and many supermarkets now charge for them. Experts, however, warn that such measures are not enough. They argue that the real solution is to produce less plastic in the first place, rather than to rely on recycling alone, since only a small fraction of plastic is ever recycled.', qs: [
      ['What are microplastics?', 'Tiny pieces broken from larger plastic', 'A kind of fish|A type of bag|A recycling machine', 1], ['How do microplastics reach people?', 'Fish eat them and people eat the fish', 'People drink sea water|They float in the air|They are sold in supermarkets', 2],
      ['What do experts say about banning plastic bags?', 'It helps but is not enough', 'It solves the problem|It does nothing at all|It makes the problem worse', 2], ['What is the experts\' main argument?', 'Less plastic should be made', 'More plastic should be recycled|The oceans should be cleaned by machines|People should eat less fish', 3],
      ['The word "fraction" is closest in meaning to', 'a small part', 'a large amount|a new kind|a strange idea', 3],
    ] },
  ],
});

// ---------------------------------------------------------------- S5

const PV = [
  ['He decided to ___ smoking for his health.', 'give up', 'give in|give out|give away', 1], ['Please ___ your shoes before you enter the house.', 'take off', 'take up|take in|take over', 1], ['The plane will ___ at ten o\'clock.', 'take off', 'take up|take in|take after', 2],
  ['I am ___ forward to the summer holiday.', 'looking', 'looking up|looking after|looking for', 1], ['Can you ___ my cat while I am away?', 'look after', 'look for|look up|look into', 1], ['I cannot find my keys. I have been ___ them for an hour.', 'looking for', 'looking after|looking up|looking into', 1],
  ['You should ___ the word in a dictionary.', 'look up', 'look after|look for|look out', 2], ['The meeting was ___ because of the typhoon.', 'called off', 'called up|called on|called for', 2], ['She ___ her mother. They both have curly hair.', 'takes after', 'takes up|takes off|takes in', 3],
  ['We ran ___ of milk, so I went to the shop.', 'out', 'off|up|away', 2], ['He ___ with his brother, so he did not speak to him for days.', 'fell out', 'fell off|fell for|fell behind', 3], ['I could not ___ what he was saying because the line was bad.', 'make out', 'make up|make for|make into', 3],
  ['Our plan did not ___. We had to start again.', 'work out', 'work on|work up|work off', 3], ['It is time to ___ the TV. You have watched enough.', 'turn off', 'turn up|turn into|turn over', 1],
  ['She ___ her cold after a week in bed.', 'got over', 'got off|got on|got by', 3], ['I will ___ you at the station at six.', 'pick up', 'pick on|pick out|pick off', 2], ['The fire ___ in the kitchen.', 'broke out', 'broke up|broke in|broke down', 3],
  ['Our car ___ on the way to the airport.', 'broke down', 'broke out|broke up|broke in', 2], ['Please ___ the form and return it to me.', 'fill in', 'fill up|fill on|fill with', 2], ['It was a hard decision, but she decided to ___ the offer.', 'turn down', 'turn up|turn on|turn in', 3],
  ['Why don\'t you ___ yoga? It helps you relax.', 'take up', 'take off|take in|take over', 3],
];
const s5Phrasal = itemSkill({
  id: 'en-s5-phrasal', grade: 11, strand: 'en-vocab',
  name: bi('片語動詞', 'Phrasal verbs'),
  tag: 'phrasal-mix',
  hint: bi('片語動詞的意思常常和單個動詞不同，先想一想整句的意思。', 'A phrasal verb often means something quite different from the verb alone. Think about the meaning of the whole sentence.'),
  items: mk(PV, (s, a) => `${fill(s, a)}`),
});

// [question, answer, wrongs, tier]
const REG = [
  ['Which sentence is more suitable for a letter to a principal?', 'I am writing to ask for permission to hold a charity sale.', 'Hey, can we do a charity sale?|Give us permission for a charity sale.|We want to hold a sale, okay?', 2],
  ['Which is the most formal way to begin an email to a company?', 'Dear Sir or Madam,', 'Hi there,|Hey guys,|What\'s up,', 1], ['Which closing is suitable after "Dear Mr Wong"?', 'Yours sincerely,', 'See ya,|Cheers mate,|Bye for now,', 2],
  ['Which is the more formal word?', 'purchase', 'buy|get|grab', 1], ['Which is the more formal word?', 'assist', 'help|give a hand|chip in', 2], ['Which is the more formal word?', 'commence', 'start|kick off|get going', 2],
  ['Which sentence is more formal?', 'I would appreciate your prompt reply.', 'Write back ASAP.|Reply soon, please.|Get back to me quick.', 2], ['Which is more suitable in a message to a close friend?', 'Wanna come to the cinema tonight?', 'I would be delighted if you could join me at the cinema this evening.|Would you care to accompany me to the cinema?|I request your presence at the cinema.', 2],
  ['Which sentence is more suitable for a school speech?', 'Good morning, everyone. Today I would like to talk about recycling.', 'Yo, listen up. Recycling time.|Hey, what\'s up? Let\'s talk trash.|OK. So, recycling. Yeah.', 2],
  ['Which sentence sounds the most polite?', 'Would you mind lending me your pen, please?', 'Give me your pen.|Pen. Now.|I need your pen.', 1], ['Which word is more suitable in a formal report?', 'approximately', 'about|around|roughly speaking', 3],
  ['Which sentence is more suitable for a formal letter of complaint?', 'I am disappointed with the quality of the service I received.', 'Your service was rubbish.|I really hate your service.|Your service is totally awful!', 3], ['Which is the most suitable ending for a formal letter when you do not know the name of the person?', 'Yours faithfully,', 'Yours sincerely,|Love,|Best wishes mate,', 3],
  ['Which sentence is more formal?', 'There has been a significant increase in the number of visitors.', 'Loads more people are coming.|Tons of visitors are showing up.|A heap more tourists turn up.', 2], ['Which word is more suitable for a formal article?', 'inform', 'tell|let know|fill in', 2],
  ['Which sentence is more suitable for a speech to the whole school?', 'I am delighted to welcome you all to our annual sports day.', 'Hey you lot, welcome to sports day.|Yo, welcome, everybody.|OK, so, sports day, right.', 3], ['Which sentence is the most suitable in an application letter?', 'I would like to apply for the position of library assistant.', 'I wanna be your library helper.|Give me the library job.|Can I get the library job?', 2],
  ['Which is the more formal expression?', 'I regret to inform you', 'I am sorry to say|Sorry, but|Bad news is', 3], ['Which is the more formal word?', 'require', 'need|want|got to have', 2],
  ['Which sentence is suitable for a text message to a friend?', 'See you at 5. Don\'t be late!', 'I look forward to meeting you at five o\'clock.|I trust you will arrive punctually.|Kindly arrive on time.', 1], ['Which sentence is more suitable for a formal proposal?', 'It is recommended that more bins be placed in the playground.', 'We need loads of bins in the playground.|Put more bins in the playground.|More bins would be cool.', 3],
];
const s5Register = itemSkill({
  id: 'en-s5-register', grade: 11, strand: 'en-vocab',
  name: bi('語體（正式與非正式）', 'Formal and informal English'),
  tag: 'register-mix',
  hint: bi('想一想這是寫給誰的、在甚麼場合用。正式的語氣少用縮寫和俚語，用語更完整。', 'Think who you are writing to and where. Formal English avoids slang and contractions and uses fuller wording.'),
  items: REG.map(([s, a, w, d]) => Q(bi(s, s), a, w.split('|'), d, { e: bi(`「${a}」最合乎場合。`, `"${a}" suits the situation best.`) })),
});

// A marked sentence. Four parts are labelled A to D and one has an error. The answer is a letter.
const ERR = [
  ['(A) Each of the students (B) have (C) finished (D) the test.', 'B', 2], ['(A) She (B) suggested (C) to go (D) home early.', 'C', 3], ['(A) There (B) are (C) a lot of (D) rubbish on the street.', 'B', 3],
  ['(A) If it (B) will rain (C) tomorrow, (D) we will stay at home.', 'B', 1], ['(A) He is (B) the taller (C) boy (D) in our class.', 'B', 2], ['(A) I have (B) lived here (C) since (D) five years.', 'C', 2],
  ['(A) The news (B) were (C) shocking (D) to everyone.', 'B', 3], ['(A) She (B) asked me (C) where did I (D) live.', 'C', 3], ['(A) My brother (B) is good (C) at (D) play football.', 'D', 2],
  ['(A) She (B) has (C) some (D) informations about it.', 'D', 2], ['(A) I look forward (B) to (C) see you (D) next week.', 'C', 3], ['(A) The book (B) which (C) I bought it (D) was expensive.', 'C', 3],
  ['(A) He (B) did not (C) went (D) to school yesterday.', 'C', 1], ['(A) We (B) must (C) to hurry (D) or we will miss the bus.', 'C', 1], ['(A) The (B) informations (C) on the website (D) helped me a lot.', 'B', 2],
  ['(A) She (B) is looking (C) forward (D) for the holiday.', 'D', 3], ['(A) Despite (B) of the rain, (C) we went (D) to the park.', 'B', 3], ['(A) Mary is (B) interested (C) on (D) music.', 'C', 2],
  ['(A) I (B) enjoy (C) to read (D) books.', 'C', 2], ['(A) He is (B) used to (C) get up (D) early.', 'C', 3], ['(A) There (B) are (C) much (D) people in the hall.', 'C', 2],
  ['(A) The woman (B) who (C) live (D) next door is a nurse.', 'C', 3], ['(A) If I (B) will (C) have time, I (D) will help you.', 'B', 2],
];
const s5Error = itemSkill({
  id: 'en-s5-error', grade: 11, strand: 'en-gram',
  name: bi('找出錯誤', 'Spot the error'),
  tag: 'error-spot-miss',
  hint: bi('逐個標了 A 至 D 的部分檢查，看看主語和動詞是否配合，時態、介詞和詞形是否正確。', 'Check each part A to D. Look at subject and verb agreement, tense, prepositions and word forms.'),
  items: ERR.map(([s, a, d]) => Q(bi('哪一部分有錯誤？', 'Which part has an error?'), a, ['A', 'B', 'C', 'D'].filter((x) => x !== a), d, { p: s, e: bi(`有錯的是 ${a}。`, `The error is in part ${a}.`) })),
});

const s5Read = readSkill({
  id: 'en-s5-read', grade: 11, strand: 'en-read',
  name: bi('閱讀理解（中五）', 'Reading comprehension (S5)'),
  tag: 'read-inference-miss', secs: 120,
  hint: bi('留意作者用的詞語和語氣，答案有時要從上下文推想。', 'Notice the writer\'s word choice and tone. Some answers must be worked out from context.'),
  passages: [
    { title: 'Why We Procrastinate', text: 'Everyone has put off a task until the last minute. Psychologists say procrastination is not simply laziness. Rather, it is a way of avoiding unpleasant feelings such as anxiety or boredom. By choosing something easier, we feel better for a short while, but the task remains and the stress grows. One effective remedy is to break a large job into small steps. Finishing even one small step creates a sense of progress, which makes the next step feel less daunting.', qs: [
      ['According to psychologists, why do people procrastinate?', 'To avoid unpleasant feelings', 'Because they are lazy|Because they enjoy pressure|Because they have too much time', 2], ['What happens after we choose an easier task?', 'We feel better briefly but the stress grows', 'We finish both tasks|We feel proud for a long time|The original task disappears', 2],
      ['What is the suggested remedy?', 'Breaking a big job into small steps', 'Working only at night|Asking others to do it|Waiting until we feel ready', 2], ['The word "daunting" is closest in meaning to', 'frightening', 'boring|simple|exciting', 3],
      ['What can be inferred from the passage?', 'Starting a small step makes it easier to continue', 'Procrastination only affects students|Small tasks are not important|Stress helps people work harder', 3],
    ] },
    { title: 'Letter to the Editor', visual: { type: 'hk-scene', scene: 'library', caption: bi('社區圖書館', 'Neighbourhood library') }, text: 'Dear Editor, I am writing to express my concern about the proposed closure of the Sai Wan public library. The library is not just a place for books; it is where elderly residents read newspapers, where children from small flats do their homework and where unemployed people use free computers to look for jobs. The government argues that digital books can replace it. This overlooks the fact that many of the library\'s users do not own a computer. I urge the authorities to reconsider before this community loses a vital service. Yours faithfully, Chan Tai-man.', qs: [
      ['Why is the writer writing the letter?', 'To oppose the closure of a library', 'To ask for more books|To thank the government|To advertise digital books', 1], ['Which group is NOT mentioned as a library user?', 'Tourists', 'Elderly residents|Children|Unemployed people', 2],
      ['What does the writer think of the government\'s argument?', 'It ignores the needs of some users', 'It is completely correct|It is unclear|It is too expensive', 3], ['What is the purpose of the final sentences?', 'To urge the authorities to change their mind', 'To describe the library|To compare two libraries|To tell a story', 3],
      ['Why does the writer end with "Yours faithfully"?', 'He does not know the editor\'s name', 'He is angry|He is a friend of the editor|He wants a reply by phone', 3],
    ] },
    { title: 'Street Food', visual: { type: 'hk-scene', scene: 'market', caption: bi('香港街頭小食', 'Hong Kong street food') }, text: 'Walk through any neighbourhood in Hong Kong and you will smell egg waffles, fish balls and roasted chestnuts. Street food has been part of the city\'s life for generations, offering cheap meals to workers in a hurry. In recent years, however, many hawker licences have not been renewed, and some stalls have disappeared. Supporters say that street food is part of Hong Kong\'s identity, while critics point to hygiene concerns and blocked pavements. A fair solution, some suggest, might be to set up designated areas where hawkers can trade under clear rules.', qs: [
      ['What is street food described as offering?', 'Cheap meals for busy people', 'Expensive dishes|Healthy but slow meals|Food only for tourists', 1], ['What has happened to many hawker licences?', 'They have not been renewed', 'They have become cheaper|They have been given to restaurants|They have doubled in number', 2],
      ['What do critics worry about?', 'Hygiene and blocked pavements', 'High prices|Foreign tourists|Noise from music', 2], ['What is the writer\'s attitude to the issue?', 'Balanced, presenting both sides', 'Strongly against street food|Strongly in favour of street food|Not interested', 3],
      ['What does "designated areas" most likely mean?', 'Places set aside for a particular use', 'Places that are closed|Places that are private|Places that are very old', 3],
    ] },
  ],
});

// ---------------------------------------------------------------- S6

const ADV = [
  ['Not only ___ late, but he also forgot his homework.', 'was he', 'he was|did he|he is', 3], ['Hardly ___ arrived when the rain started.', 'had we', 'we had|have we|did we', 3], ['Never ___ such a beautiful sunset.', 'have I seen', 'I have seen|I saw|did I saw', 3],
  ['I wish I ___ more time to study yesterday.', 'had had', 'have|had|would have', 3], ['I wish I ___ taller. I cannot reach the shelf.', 'were', 'am|will be|had been', 2], ['If only I ___ to him. Now it is too late.', 'had listened', 'listened|would listen|listen', 3],
  ['It is high time we ___.', 'left', 'leave|will leave|are leaving', 3], ['___ I known the truth, I would have told you.', 'Had', 'Have|Did|If', 3], ['Seldom ___ such kindness.', 'do we see', 'we see|we do see|are we seeing', 3],
  ['Only after the exam ___ how much he had missed.', 'did he realise', 'he realised|he did realise|had he realised', 3], ['Little ___ that the surprise was waiting for her.', 'did she know', 'she knew|she did know|had she known', 3], ['No sooner had she sat down ___ the phone rang.', 'than', 'when|that|then', 3],
  ['The boy, ___ parents are both doctors, wants to be a teacher.', 'whose', 'who|whom|which', 2], ['If I ___ in your position, I would think twice.', 'were', 'am|had been|will be', 2],
  ['The more you practise, ___ you become.', 'the better', 'better|the best|best', 3], ['I would rather you ___ the window.', 'closed', 'close|will close|closing', 3], ['By the time we arrived, the film ___.', 'had started', 'started|has started|starts', 2],
  ['It was not until midnight ___ the rain stopped.', 'that', 'when|which|so', 3], ['___ you have finished, you may leave.', 'Once', 'Unless|Although|During', 2], ['She is believed ___ the best student in the school.', 'to be', 'being|be|that is', 3],
  ['He pretended ___ asleep.', 'to be', 'being|be|been', 2], ['___ hard he tried, he could not open the door.', 'However', 'Whatever|Whenever|Whoever', 3],
];
const s6Adv = itemSkill({
  id: 'en-s6-adv', grade: 12, strand: 'en-gram',
  name: bi('高階語法（倒裝、wish、虛擬語氣）', 'Advanced grammar'),
  tag: 'advanced-grammar-mix',
  hint: bi('Never、hardly、not only 放在句首時，後面的助動詞和主語倒裝。wish 後面的時態要「後退」一步。', 'After never, hardly or not only at the start, the auxiliary comes before the subject. After wish the tense steps back.'),
  items: mk(ADV),
});

// [word in a sentence, meaning, wrongs, tier]
const VC = [
  ['The company\'s profits dwindled after the new competitor opened.', 'dwindled', 'gradually became smaller', 'suddenly rose|stayed the same|were shared', 3],
  ['His reckless driving put everyone in danger.', 'reckless', 'careless of the risks', 'very slow|very skilful|very noisy', 3], ['The politician gave an ambiguous answer, so nobody knew his real view.', 'ambiguous', 'unclear', 'long|honest|angry', 3],
  ['The scientist was praised for her meticulous research.', 'meticulous', 'very careful about details', 'very fast|very expensive|very famous', 3], ['The two sides reached a compromise.', 'compromise', 'an agreement where each gives something up', 'a serious argument|a long delay|a secret plan', 3],
  ['The old building was demolished to make way for a park.', 'demolished', 'pulled down', 'painted|moved|repaired', 2], ['She was thrilled by the unexpected gift.', 'thrilled', 'very excited', 'very tired|very worried|very confused', 2],
  ['The sudden announcement left everyone bewildered.', 'bewildered', 'confused', 'delighted|silent|annoyed', 3], ['He is notorious for his bad temper.', 'notorious', 'well known for something bad', 'proud|famous for kindness|unknown', 3], ['The firefighters showed great valour.', 'valour', 'courage', 'speed|laziness|luck', 3],
  ['The plan is feasible if we have enough money.', 'feasible', 'possible to do', 'impossible|very dangerous|very old', 3], ['Her sarcastic remark upset him.', 'sarcastic', 'saying the opposite to mock', 'very kind|very long|very quiet', 3],
  ['They tried to persuade him to change his mind.', 'persuade', 'convince', 'force|forget|warn', 2], ['The villagers were hospitable to strangers.', 'hospitable', 'friendly to guests', 'afraid of guests|rude to guests|unaware of guests', 3],
  ['The new rule is controversial, and people argue about it.', 'controversial', 'causing disagreement', 'very popular|very simple|very old', 3], ['He made a hasty decision and regretted it later.', 'hasty', 'done too quickly', 'carefully planned|very wise|very old', 2],
  ['The report highlights the need for change.', 'highlights', 'draws attention to', 'hides|repeats|ignores', 2], ['The scene was so tranquil that we did not want to leave.', 'tranquil', 'calm and peaceful', 'busy|dangerous|dark', 3],
  ['She was determined to overcome her fear of heights.', 'overcome', 'deal with successfully', 'give in to|forget|avoid', 2], ['His generosity was widely admired.', 'generosity', 'willingness to give', 'laziness|anger|shyness', 2],
  ['The speaker\'s humble manner won everyone over.', 'humble', 'not proud', 'very loud|very rude|very formal', 2], ['The prices fluctuated wildly during the year.', 'fluctuated', 'went up and down', 'stayed the same|kept falling|rose sharply once', 3],
];
const s6Vocab = itemSkill({
  id: 'en-s6-vocab', grade: 12, strand: 'en-vocab',
  name: bi('上下文詞義', 'Vocabulary in context'),
  tag: 'vocab-meaning-mix',
  hint: bi('用上下文推想生字的意思，再把選項代入句子，看看是否通順。', 'Use the context to guess the word, then put your choice back in the sentence to see if it fits.'),
  items: VC.map(([s, w, a, x, d]) => Q(bi(`「${w}」在句子中的意思是甚麼？`, `What does "${w}" mean in the sentence?`), a, x.split('|'), d, { p: s, e: bi(`${w} 的意思是 ${a}。`, `"${w}" means "${a}".`) })),
});

const s6Read = readSkill({
  id: 'en-s6-read', grade: 12, strand: 'en-read',
  name: bi('閱讀理解（中六）', 'Reading comprehension (S6)'),
  tag: 'read-inference-miss', secs: 120,
  hint: bi('分清楚作者說的是事實、意見，還是推測；注意轉折詞，例如 however、although。', 'Separate fact from opinion and guess. Watch for turning words like however and although.'),
  passages: [
    { title: 'The Value of Failure', text: 'We tend to celebrate success and hide our failures. Yet many innovations began as mistakes. The sticky note, for example, was born when a scientist produced a glue that was too weak for its intended use. Rather than discarding it, a colleague saw a way to hold a bookmark in place. Such stories suggest that failure is not the opposite of success but part of the process leading to it. Schools, however, often reward only correct answers, which may discourage students from taking risks. If we want a generation of inventors, we might begin by allowing them to fail safely.', qs: [
      ['What is the point of the sticky note example?', 'Useful ideas can come from mistakes', 'Glue is easy to invent|Scientists never fail|Bookmarks are important', 2], ['What does the writer say about the relationship between failure and success?', 'Failure is part of the path to success', 'They are exact opposites|They are unrelated|Success causes failure', 2],
      ['What criticism is made of schools?', 'They reward only correct answers', 'They teach too many subjects|They give too little homework|They have too many inventors', 2], ['What does "fail safely" suggest?', 'Failing without serious consequences', 'Failing on purpose|Avoiding any risk|Failing in public', 3],
      ['What is the writer\'s tone?', 'Thoughtful and encouraging', 'Angry and bitter|Humorous and silly|Neutral and uninterested', 3],
    ] },
    { title: 'The Quiet Revolution', text: 'In many cities, the humble bicycle is quietly changing how people move. Once seen as a toy or a poor man\'s transport, it is now praised as cheap, clean and healthy. Yet cycling remains unpopular where roads are dangerous. Research shows that people cycle more when they can ride on protected lanes, even if the total distance is longer. This suggests that safety, rather than convenience, is the deciding factor. Cities that wish to cut pollution may therefore get better results from building a few well-designed lanes than from urging residents to "be more green".', qs: [
      ['How has the view of bicycles changed?', 'They are now valued as cheap, clean and healthy', 'They are now seen as toys|They are now seen as too slow|They are now banned in cities', 2], ['According to research, when do people cycle more?', 'When protected lanes are available', 'When distances are shorter|When bikes are cheaper|When it does not rain', 2],
      ['What does the writer conclude is the deciding factor?', 'Safety', 'Convenience|Price|Fashion', 2], ['The phrase "be more green" refers to', 'persuading people to act in environmentally friendly ways', 'painting bikes green|planting more trees|building green roofs', 3],
      ['What does the writer suggest cities should do?', 'Build a few good cycle lanes', 'Ban cars completely|Advertise cycling more|Lower bike prices', 3],
    ] },
    { title: 'A Long Walk Home', text: 'The last bus had left the Tai Po stop, and rain was falling steadily. Mei looked at her phone; the battery was dead. She pulled her jacket over her head and began to walk. At first she was furious with herself for missing the bus. But after twenty minutes, something changed. The streets were empty, and the lights shone in puddles like scattered coins. She noticed the smell of wet leaves, the sound of her own footsteps. By the time she reached home, soaked and smiling, she realised that she had not felt so calm in months.', qs: [
      ['How did Mei feel at first?', 'Angry with herself', 'Calm|Excited|Homesick', 1], ['What does the simile "like scattered coins" describe?', 'The lights shining in puddles', 'The sound of her steps|The falling rain|The smell of wet leaves', 2],
      ['Why was Mei smiling at the end?', 'The walk had made her feel peaceful', 'She had saved money|She had caught the bus|She had found her phone', 3], ['What does the passage suggest about unexpected events?', 'They can lead to unexpected pleasure', 'They always cause trouble|They should be avoided|They are boring', 3],
      ['Which word best describes the mood of the final sentence?', 'Peaceful', 'Anxious|Bitter|Angry', 2],
    ] },
  ],
});

export const ENGLISH_S2 = [s4Cloze, s4Word, s4Read, s5Phrasal, s5Register, s5Error, s5Read, s6Adv, s6Vocab, s6Read];
