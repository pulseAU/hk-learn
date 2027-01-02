// Chinese for S1 to S3. Follows the junior secondary Chinese Language curriculum (EDB, S1 to S3):
// first classical Chinese (words and meanings from the Analects and common ancient usage),
// figures of speech, explanatory and argument methods, and spotting faulty sentences.
// All classical lines used are from texts in the public domain.

import { bi } from '../util.js';
import { Q, itemSkill, readSkill } from './lang.js';

// ---------------------------------------------------------------- S1

// [line, word, meaning, wrong meanings, tier]
const WY = [
  ['學而時習之，不亦說乎？', '習', '温習', '習慣|習俗|習氣', 2], ['學而時習之，不亦說乎？', '說', '高興（通「悅」）', '說話|說明|學說', 2],
  ['温故而知新，可以為師矣。', '故', '舊的知識', '原因|故事|所以', 2], ['己所不欲，勿施於人。', '欲', '想要', '禁止|害怕|相信', 2], ['己所不欲，勿施於人。', '施', '加給（強加）', '讓他|拒絕|請求', 3],
  ['三人行，必有我師焉。', '行', '走路、同行', '銀行|行為|行動', 2], ['三人行，必有我師焉。', '師', '值得學習的人', '軍隊|工匠|醫生', 2],
  ['過猶不及。', '猶', '如同', '猶豫|可是|因為', 3], ['過猶不及。', '及', '達到', '以及|及時|及格', 3],
  ['君子坦蕩蕩，小人長戚戚。', '坦蕩蕩', '心胸開闊', '道路平坦|身體強壯|地方寬大', 3], ['君子坦蕩蕩，小人長戚戚。', '戚戚', '憂愁', '親戚|歡笑|兇狠', 3],
  ['歲寒，然後知松柏之後凋也。', '凋', '凋謝、落葉', '生長|開花|成熟', 3], ['見賢思齊焉。', '賢', '有德行才能的人', '朋友|富人|官員', 2], ['見賢思齊焉。', '齊', '看齊、相等', '整齊|齊全|齊國', 3],
];
// [word, classical meaning, modern meanings that are wrong in a classical text, tier]
const GU = [
  ['走', '跑', '步行|站立|睡覺', 1], ['去', '離開', '前往|回來|到達', 1], ['湯', '熱水', '菜湯|糖水|冷水', 1], ['妻子', '妻子和兒女', '太太|丈夫|母親', 2],
  ['河', '黃河', '長江|小溪|護城河', 2], ['顧', '回頭看', '照顧|顧客|僱用', 2], ['布衣', '平民', '官員|僧人|商人', 2], ['期', '約定', '期待|星期|學期', 3],
];
const s1Wy = itemSkill({
  id: 'c-s1-wy', grade: 7, strand: 'cn-cult',
  name: bi('文言字詞入門', 'First steps in classical words'),
  tag: 'wy-word-mix',
  hint: bi('文言字詞的意思常和今天不同。把意思代回句子裏，看看通不通順。', 'Classical words often differ from today. Put the meaning back into the line and see if it reads well.'),
  items: [
    ...WY.map(([l, w, a, x, d]) => Q(bi(`《論語》中「${l}」的「${w}」，意思是甚麼？`, `In the Analects line 「${l}」, what does 「${w}」 mean?`), a, x, d, { e: bi(`在這句裏，「${w}」解作「${a}」。`, `In this line 「${w}」 means 「${a}」.`) })),
    ...GU.map(([w, a, x, d]) => Q(bi(`「${w}」在文言文中常見的意思是甚麼？`, `What does 「${w}」 usually mean in classical Chinese?`), a, x, d, { e: bi(`文言文裏的「${w}」多解作「${a}」，和今天的意思不同。`, `In classical Chinese 「${w}」 usually means 「${a}」, which differs from today.`) })),
  ],
});

const RH = ['明喻', '暗喻', '擬人', '對比', '反覆', '排比', '對偶', '設問', '反問', '誇張'];
const RH_EN = { 明喻: 'simile', 暗喻: 'metaphor', 擬人: 'personification', 對比: 'contrast', 反覆: 'repetition', 排比: 'parallelism', 對偶: 'couplet', 設問: 'self-question', 反問: 'rhetorical question', 誇張: 'hyperbole' };
const RHS = [
  ['她的臉紅得像蘋果。', '明喻', 1], ['教室就像一個温暖的大家庭。', '明喻', 1], ['時間就是金錢。', '暗喻', 2], ['母親是一盞燈，照亮我前行的路。', '暗喻', 2], ['他是一頭不知疲倦的老黃牛。', '暗喻', 2],
  ['風兒輕輕地哼着搖籃曲，哄着小花入睡。', '擬人', 1], ['小溪邊的野花向我點頭微笑。', '擬人', 1],
  ['一邊是熱鬧的街市，一邊是寂靜的小巷。', '對比', 2], ['他嘴上說不在乎，心裏卻比誰都在意。', '對比', 2],
  ['我愛你，我愛你，我愛你，我的家鄉。', '反覆', 2], ['春天，鳥兒歌唱；夏天，蟬兒鳴叫；秋天，蟋蟀低吟。', '排比', 2],
  ['兩個黃鸝鳴翠柳，一行白鷺上青天。', '對偶', 3], ['誰能說這不是一種幸福呢？', '反問', 2], ['甚麼是幸福？幸福就是和家人在一起。', '設問', 2],
  ['聽了這個消息，全場一片寂靜，連針掉在地上都聽得見。', '誇張', 2],
];
const s1Rhet = itemSkill({
  id: 'c-s1-rhet', grade: 7, strand: 'cn-sent',
  name: bi('修辭手法（明喻、暗喻及其他）', 'Figures of speech'),
  tag: 'rhetoric-mix',
  hint: bi('明喻有「像、如、好比」，暗喻用「是、成為」；想一想句子在比甚麼、突出甚麼。', 'A simile uses 像 or 如, a metaphor says one thing is another. Ask what is being compared or stressed.'),
  items: RHS.map(([s, a, d]) => {
    const near = { 設問: ['反問'], 反問: ['設問'], 排比: ['對偶', '擬人'], 對偶: ['排比'], 對比: ['對偶', '排比'], 反覆: ['排比'] }[a] || [];
    const w = RH.filter((x) => x !== a && !near.includes(x));
    return Q(bi(`「${s}」運用了哪一種修辭手法？`, `Which figure of speech does 「${s}」 use?`), a, w, d, { e: bi(`這句運用了${a}。`, `This sentence uses ${RH_EN[a]}.`) });
  }),
});

// ---------------------------------------------------------------- S2

const s2Xuci = itemSkill({
  id: 'c-s2-xuci', grade: 8, strand: 'cn-cult',
  name: bi('文言虛詞', 'Classical function words'),
  tag: 'wy-word-mix',
  hint: bi('虛詞要看前後文。想一想它在句子裏起甚麼作用。', 'Function words depend on context. Ask what job the word does in the line.'),
  items: [
    Q(bi('「學而不思則罔」中的「而」表示甚麼關係？', 'What relation does 「而」 show in 「學而不思則罔」?'), '轉折', '承接|並列|因果', 2),
    Q(bi('「温故而知新」中的「而」表示甚麼關係？', 'What relation does 「而」 show in 「温故而知新」?'), '承接', '轉折|假設|因果', 2),
    Q(bi('「君子和而不同」中的「而」表示甚麼關係？', 'What relation does 「而」 show in 「君子和而不同」?'), '轉折', '承接|假設|因果', 2),
    Q(bi('「青，取之於藍」中的「於」解作甚麼？', 'What does 「於」 mean in 「青，取之於藍」?'), '從', '在|比|被', 2),
    Q(bi('「冰，水為之，而寒於水」中的「於」解作甚麼？', 'What does 「於」 mean in 「冰，水為之，而寒於水」?'), '比', '從|在|被', 3),
    Q(bi('「不拘於時，學於余」中，「不拘於時」的「於」表示甚麼？', 'What does 「於」 show in 「不拘於時」?'), '被（表示被動）', '在|比|從', 3),
    Q(bi('「不以物喜，不以己悲」中的「以」解作甚麼？', 'What does 「以」 mean in 「不以物喜，不以己悲」?'), '因為', '把|用|拿', 3),
    Q(bi('「以羊易之」中的「以」解作甚麼？', 'What does 「以」 mean in 「以羊易之」?'), '用', '因為|所以|已經', 2),
    Q(bi('「學而時習之」中的「之」是甚麼？', 'What is 「之」 in 「學而時習之」?'), '代詞，指所學的內容', '結構助詞「的」|動詞「到」|語氣助詞', 2),
    Q(bi('「愚公之妻獻疑曰」中的「之」解作甚麼？', 'What does 「之」 mean in 「愚公之妻獻疑曰」?'), '的（結構助詞）', '代詞「它」|動詞「到」|語氣助詞', 2),
    Q(bi('「余人各復延至其家」中的「其」解作甚麼？', 'What does 「其」 mean in 「余人各復延至其家」?'), '他的', '其中|難道|那個', 3),
    Q(bi('「其真無馬邪」中的「其」帶有甚麼語氣？', 'What tone does 「其」 add in 「其真無馬邪」?'), '反問（難道）', '命令|感謝|祈求', 3),
    Q(bi('「賢者」的「者」是甚麼意思？', 'What does 「者」 mean in 「賢者」?'), '……的人', '這個|……的事|嗎', 2),
    Q(bi('「不亦說乎」中的「乎」是甚麼語氣詞？', 'What kind of particle is 「乎」 in 「不亦說乎」?'), '疑問語氣，相當於「嗎」', '感嘆語氣|命令語氣|判斷語氣', 2),
    Q(bi('「是知也」中的「也」表示甚麼語氣？', 'What does 「也」 show in 「是知也」?'), '判斷語氣', '疑問語氣|感嘆語氣|命令語氣', 2),
  ],
});

const MET = ['列數字', '舉例子', '作比較', '打比方', '下定義', '分類別', '引資料'];
const METS = [
  ['地球的表面積約為五億一千萬平方公里，其中海洋約佔百分之七十一。', '列數字', 1], ['河馬每天要吃約四十公斤的草。', '列數字', 1],
  ['蝙蝠的耳朵就像雷達一樣，能接收反射回來的超聲波。', '打比方', 2], ['植物的葉子，好比一座座小小的工廠，不停地製造養分。', '打比方', 2],
  ['有些動物會冬眠，例如熊、蛇和青蛙。', '舉例子', 1], ['常見的海洋哺乳動物有鯨魚和海豚。', '舉例子', 1],
  ['與鐵相比，同樣大小的鋁要輕得多。', '作比較', 2], ['與地球相比，火星的體積小得多。', '作比較', 2],
  ['所謂「光年」，是指光在一年內走過的距離。', '下定義', 2], ['水是由氫和氧組成的化合物。', '下定義', 2],
  ['按照形狀，雲可以分為層雲、積雲和卷雲三大類。', '分類別', 2], ['《本草綱目》記載，薄荷可以清涼解熱。', '引資料', 3], ['根據國際天文學聯會的資料，冥王星在二〇〇六年被重新分類為矮行星。', '引資料', 3],
];
const s2Explain = itemSkill({
  id: 'c-s2-explain', grade: 8, strand: 'cn-read',
  name: bi('說明方法', 'Methods of explanation'),
  tag: 'method-mix',
  hint: bi('看看句子用了數字、比喻、例子，還是跟別的東西比較。', 'Look for numbers, a comparison to something else, examples, or a definition.'),
  items: METS.map(([s, a, d]) => Q(bi(`「${s}」運用了哪一種說明方法？`, `Which method of explanation does 「${s}」 use?`), a, MET.filter((x) => x !== a), d, { e: bi(`這句運用了「${a}」。`, `This sentence uses 「${a}」.`) })),
});

// ---------------------------------------------------------------- S3

const ARG = ['舉例論證', '引用論證', '比喻論證', '對比論證', '道理論證'];
const ARGS = [
  ['愛迪生經歷上千次失敗才發明電燈，可見成功需要堅持。', '舉例論證', 1], ['居里夫人一生專心研究，兩度獲得諾貝爾獎，可見專注能成就大事。', '舉例論證', 2],
  ['古人說：「書山有路勤為徑」，可見讀書要勤奮。', '引用論證', 1], ['孔子說：「學而不思則罔」，可見學習要結合思考。', '引用論證', 2],
  ['人生就像一場馬拉松，不在起步快慢，而在能否堅持到終點。', '比喻論證', 2], ['閱讀好比給心靈吃飯，不讀書，心靈便會餓得枯萎。', '比喻論證', 2],
  ['勤奮的人收穫滿滿，懶惰的人兩手空空。', '對比論證', 2], ['誠信是立身之本。沒有誠信，別人就不再信任你，事業也難以成功。', '道理論證', 3],
];
const s3Argue = itemSkill({
  id: 'c-s3-argue', grade: 9, strand: 'cn-read',
  name: bi('論證方法', 'Ways of arguing'),
  tag: 'method-mix',
  hint: bi('看看作者用甚麼來支持觀點，是事例、名言、比喻、對比，還是直接講道理？', 'What backs up the point, an example, a quotation, a comparison, a contrast, or plain reasoning?'),
  items: ARGS.map(([s, a, d]) => Q(bi(`「${s}」運用了哪一種論證方法？`, `Which way of arguing does 「${s}」 use?`), a, ARG.filter((x) => x !== a), d, { e: bi(`這是「${a}」。`, `This is 「${a}」.`) })),
});

const FAULT = ['成分殘缺', '搭配不當', '否定不當', '重複累贅', '前後矛盾', '歧義'];
const FAULT_EN = { 成分殘缺: 'a missing part of the sentence', 搭配不當: 'words that do not go together', 否定不當: 'a wrongly placed negative', 重複累贅: 'repeated or wordy phrasing', 前後矛盾: 'a contradiction', 歧義: 'two possible meanings' };
const FAULTS = [
  ['通過這次參觀，使我們增長了見識。', '成分殘缺', 2], ['經過老師的耐心講解，終於明白了這個道理。', '成分殘缺', 2], ['老師和同學們的幫助下，他終於進步了。', '成分殘缺', 3],
  ['我們要防止不再發生類似的錯誤。', '否定不當', 3], ['我們要避免不再犯同樣的錯誤。', '否定不當', 3],
  ['這部電影大約有三個小時左右。', '重複累贅', 1], ['他十分非常高興。', '重複累贅', 1],
  ['我們要發揚勤勞和節儉的缺點。', '搭配不當', 2], ['這幾年，我們的生活水平不斷發展。', '搭配不當', 3],
  ['他長得又高又矮，站在人群中很顯眼。', '前後矛盾', 1], ['全班同學都參加了比賽，只有小明一個人沒有參加。', '前後矛盾', 2],
  ['小明和小華的哥哥去了圖書館。', '歧義', 3], ['他和老師的朋友去了公園。', '歧義', 3],
];
const s3Error = itemSkill({
  id: 'c-s3-error', grade: 9, strand: 'cn-sent',
  name: bi('辨識語病', 'Naming sentence faults'),
  tag: 'sentence-fault',
  hint: bi('先找出句子的主語、動詞和賓語，再看看有沒有缺少、重複或配不起來的詞語。', 'Find the subject, verb and object first, then check for gaps, repeats or words that do not fit together.'),
  items: FAULTS.map(([s, a, d]) => Q(bi(`「${s}」這個句子有甚麼毛病？`, `What is wrong with 「${s}」?`), a, FAULT.filter((x) => x !== a), d, { e: bi(`這句的毛病是「${a}」。`, `The fault is 「${a}」, meaning ${FAULT_EN[a]}.`) })),
});

const s3Read = readSkill({
  id: 'c-s3-read', grade: 9, strand: 'cn-read',
  name: bi('閱讀理解（初中）', 'Reading comprehension (junior secondary)'),
  tag: 'read-inference-miss', secs: 100,
  hint: bi('先弄清文章的主旨，再回頭看看每個問題對應哪一段。', 'Get the main point first, then find which part each question points to.'),
  passages: [
    { text: '清晨，母親總是第一個起床。廚房裏傳來鍋鏟輕輕碰撞的聲音，那是我童年最安心的音樂。後來我到外地讀書，每次打電話回家，母親總說：「我很好，你不用掛心。」可我知道，她一定又在燈下為我縫補舊衣。直到今天，我才明白，母愛從不張揚，卻一直都在。', qs: [
      ['「那是我童年最安心的音樂」運用了哪一種修辭手法？', '暗喻', '擬人|誇張|對比', 2], ['母親說「我很好，你不用掛心」，反映她怎樣的心情？', '不想讓兒女擔心，默默承擔', '不關心兒女|對兒女感到生氣|過得非常輕鬆', 3],
      ['「她一定又在燈下為我縫補舊衣」是作者的甚麼？', '根據母親的性格作出的推想', '親眼所見|母親親口所說|鄰居轉述', 3], ['全文的主旨是甚麼？', '讚頌母愛默默無聲而偉大', '批評母親太囉唆|說明縫補衣服的方法|記述外地讀書的生活', 2],
    ] },
    { text: '有人認為網絡資訊豐富，不用再背誦知識。其實，記憶是思考的基礎。若腦中毫無知識，面對海量資訊便無從判斷真假，也無從深入思考。因此，網絡可以輔助學習，卻不能取代記憶與思考。', qs: [
      ['作者的中心論點是甚麼？', '網絡不能取代記憶與思考', '網絡毫無用處|應該完全不用網絡|背誦比思考重要', 2], ['作者怎樣反駁「不用再背誦知識」的看法？', '指出記憶是思考的基礎', '指出網絡資訊不準確|指出背誦比閱讀快|指出老師要求背誦', 2],
      ['全文主要運用了哪一種論證方法？', '道理論證', '舉例論證|引用論證|比喻論證', 3], ['「因此」之後的句子，在文中有甚麼作用？', '總結全文，點明觀點', '提出新的例子|引入另一個話題|表示疑問', 3],
    ] },
    { text: '暴雨傾盆，我在巴士站等了半小時，巴士還是沒有來。身旁一位老伯伯默默地把傘移到我頭上，自己的半邊肩膀卻早已濕透。我連聲道謝，他只擺擺手說：「下雨天，誰都有需要的時候。」巴士到了，他排在我後面，上車時還提醒司機等一等後面的人。那一刻，雨聲彷彿小了，我心裏卻暖烘烘的。', qs: [
      ['「自己的半邊肩膀卻早已濕透」表現老伯伯怎樣的特點？', '先人後己，願意付出', '不愛惜身體|不懂得照顧自己|喜歡淋雨', 2], ['老伯伯說「下雨天，誰都有需要的時候」，顯示他怎樣的想法？', '互相幫助是理所當然的事', '希望得到回報|覺得作者很可憐|不想多說話', 3],
      ['「暖烘烘」寫出了作者甚麼感受？', '受到善意而感動、温暖', '天氣突然變熱|對老伯伯感到不滿|感到尷尬', 2], ['老伯伯為甚麼提醒司機「等一等後面的人」？', '他體貼別人，不想有人被留下', '他急着趕時間|他想和司機聊天|他不喜歡排隊', 2],
    ] },
  ],
});

export const CHINESE_S1 = [s1Wy, s1Rhet, s2Xuci, s2Explain, s3Argue, s3Error, s3Read];
