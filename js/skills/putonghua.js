// Putonghua from kindergarten to Primary 6: listening, Hanyu Pinyin, words that differ from Cantonese,
// and sentence building. Written for this site. Traditional characters, as used in Hong Kong classrooms.
import { listenSkill, matchSkill, sentenceSkill, pickSkill, replySkill } from './kit.js';
import { bi } from '../util.js';

const N = (zh, en) => bi(zh, en);
const listen = (id, grade, words) => listenSkill({ id, grade, strand: 'pth-listen', name: N('聽一聽', 'Listening'), words });
const say = (id, grade, sentences) => sentenceSkill({ id, grade, strand: 'pth-say', name: N('排句子', 'Build a sentence'), sentences });
const pinyin = (id, grade, zh, en, pairs) => matchSkill({ id, grade, strand: 'pth-pinyin', name: N(zh, en), ask: '把字詞和拼音配對。=Match each word to its pinyin.', hint: '先聽聲母，再聽聲調。=Check the first sound, then the tone.', pairs: pairs.map(([w, p]) => ['', w, p]) });
const tones = (id, grade, items) => pickSkill({ id, grade, strand: 'pth-pinyin', name: N('聲調', 'Tones'), hint: '第一聲高而平，第二聲上升，第三聲先降後升，第四聲下降。=Tone 1 is high and level, 2 rises, 3 dips, 4 falls.',
  items: items.map(([c, right]) => [`「${c}」在普通話是第幾聲？`, `Which tone is “${c}” in Putonghua?`, [right, ...[1, 2, 3, 4].filter((t) => t !== right)].map((t) => `第${'一二三四'[t - 1]}聲=Tone ${t}`).join('|')]) });
// Cantonese word on the left, Putonghua word on the right.
const words = (id, grade, pairs) => matchSkill({ id, grade, strand: 'pth-word', name: N('粵普詞語', 'Cantonese and Putonghua words'), ask: '把廣東話詞語和普通話詞語配對。=Match the Cantonese word to the Putonghua word.', hint: '想想書面語怎樣寫。=Think of how it is written formally.',
  pairs: pairs.map(([e, c, p, en]) => [e, `${c}=${c} (${en})`, p]), readPartners: 'pth' });
const match = (id, grade, zh, en, pairs) => matchSkill({ id, grade, strand: 'pth-word', name: N(zh, en), ask: '聽一聽，看一看，把圖畫和詞語配對。=Listen, look and match each picture to its word.', hint: '按喇叭聽一聽。=Press the speaker to listen.', pairs: pairs.map(([e, w, en2]) => [e, en2, w]), readPartners: 'pth' });

export const PUTONGHUA_SKILLS = [
  listen('pth-k1-listen', -2, [['🐶', '小狗=dog'], ['🐱', '小貓=cat'], ['🐟', '小魚=fish'], ['🐦', '小鳥=bird'], ['🍎', '蘋果=apple'], ['🍌', '香蕉=banana'], ['⚽', '皮球=ball'], ['🚗', '汽車=car'], ['🌸', '花=flower'], ['⭐', '星星=star']]),
  match('pth-k1-word', -2, '身體詞語', 'Body words', [['👀', '眼睛', 'eyes'], ['👂', '耳朵', 'ears'], ['👃', '鼻子', 'nose'], ['👄', '嘴巴', 'mouth'], ['✋', '手', 'hand'], ['🦶', '腳', 'foot']]),
  say('pth-k1-say', -2, ['你 好', '早上 好', '謝謝 你', '老師 好', '請 坐下', '媽媽 晚安', '爸爸 再見', '大家 早', '很 高興']),

  listen('pth-k2-listen', -1, [['🔴', '紅色=red'], ['🔵', '藍色=blue'], ['🟢', '綠色=green'], ['🟡', '黃色=yellow'], ['🐘', '大象=elephant'], ['🐰', '兔子=rabbit'], ['🐵', '猴子=monkey'], ['🐼', '熊貓=panda'], ['🌧️', '下雨=rain'], ['☀️', '太陽=sun']]),
  match('pth-k2-word', -1, '食物詞語', 'Food words', [['🍚', '米飯', 'rice'], ['🍞', '麪包', 'bread'], ['🥛', '牛奶', 'milk'], ['🥚', '雞蛋', 'egg'], ['🍜', '麪條', 'noodles'], ['🍊', '橙子', 'orange']]),
  say('pth-k2-say', -1, ['我 喜歡 蘋果', '我 有 一本 書', '這 是 小貓', '媽媽 在 家裏', '我 要 喝水', '天 很 藍', '小鳥 會 飛', '我今天 很 開心', '他 在 看 電視']),

  listen('pth-k3-listen', 0, [['1️⃣', '一=one'], ['2️⃣', '二=two'], ['3️⃣', '三=three'], ['4️⃣', '四=four'], ['5️⃣', '五=five'], ['6️⃣', '六=six'], ['7️⃣', '七=seven'], ['8️⃣', '八=eight'], ['9️⃣', '九=nine'], ['🔟', '十=ten']]),
  match('pth-k3-word', 0, '學校用品', 'School things', [['✏️', '鉛筆', 'pencil'], ['📘', '書本', 'book'], ['🎒', '書包', 'school bag'], ['📏', '尺子', 'ruler'], ['✂️', '剪刀', 'scissors'], ['🖍️', '蠟筆', 'crayon']]),
  say('pth-k3-say', 0, ['我 今年 五歲 了', '我 喜歡 上學', '老師 正在 講故事', '請 你 幫幫 我', '公園裏 有 很多花', '我 會 自己 穿鞋', '今天天氣 很 好', '弟弟 正在 睡覺', '我 想 喝 一杯水']),

  replySkill({ id: 'pth-p1-talk', grade: 1, strand: 'pth-talk', name: N('對話', 'Short dialogues'), items: [['你叫甚麼名字？', '我叫小明。|我今年六歲。|我喜歡蘋果。'], ['你今年幾歲？', '我今年六歲。|我叫小明。|我在家裏。'], ['早上好！', '早上好！|晚安！|再見！'], ['謝謝你！', '不客氣。|對不起。|早上好。'], ['你喜歡甚麼顏色？', '我喜歡藍色。|我喜歡跑步。|現在八點。'], ['對不起！', '沒關係。|不客氣。|你好。']] }),
  listen('pth-p1-listen', 1, [['🏫', '學校=school'], ['👩‍🏫', '老師=teacher'], ['🚌', '公共汽車=bus'], ['🚇', '地鐵=underground train'], ['⛴️', '輪船=ship'], ['✈️', '飛機=plane'], ['🚲', '自行車=bicycle'], ['🏥', '醫院=hospital'], ['🏠', '房子=house'], ['🌳', '大樹=tree']]),
  tones('pth-p1-pinyin', 1, [['媽', 1], ['麻', 2], ['馬', 3], ['罵', 4], ['爸', 4], ['書', 1], ['人', 2], ['我', 3], ['大', 4], ['天', 1], ['魚', 2], ['水', 3]]),
  words('pth-p1-word', 1, [['🧊', '雪櫃', '冰箱', 'fridge'], ['🚌', '巴士', '公共汽車', 'bus'], ['🍓', '士多啤梨', '草莓', 'strawberry'], ['🍦', '雪糕', '冰淇淋', 'ice cream'], ['🚽', '廁所', '洗手間', 'toilet'], ['🥄', '匙羹', '勺子', 'spoon'], ['🧦', '襪', '襪子', 'socks']]),
  say('pth-p1-say', 1, ['我每天 早上 七點 起牀', '我 坐 公共汽車 上學', '在 圖書館裏 要 保持安靜', '媽媽 給 我 買了 一本書', '我們 在 操場上 跑步', '請 把 窗戶 打開', '這是 我的 新書包', '吃飯 以前 要 洗手', '爺爺 喜歡 看 報紙']),

  replySkill({ id: 'pth-p2-talk', grade: 2, strand: 'pth-talk', name: N('對話', 'Short dialogues'), items: [['現在幾點了？', '現在三點了。|今天星期三。|我有三本書。'], ['今天星期幾？', '今天星期一。|現在一點。|今天很熱。'], ['你怎麼上學？', '我坐公共汽車上學。|我八點上學。|我的學校很大。'], ['外面下雨了，怎麼辦？', '帶一把雨傘吧。|戴太陽帽吧。|開風扇吧。'], ['你想喝甚麼？', '我想喝牛奶。|我想看書。|我想去公園。'], ['你的書包在哪裏？', '在椅子上。|是藍色的。|很重。']] }),
  listen('pth-p2-listen', 2, [['🏊', '游泳=swimming'], ['🏃', '跑步=running'], ['🎨', '畫畫兒=drawing'], ['🎵', '唱歌=singing'], ['💃', '跳舞=dancing'], ['📖', '看書=reading'], ['⚽', '踢足球=football'], ['🏀', '打籃球=basketball'], ['🚴', '騎車=cycling'], ['🎹', '彈琴=playing piano']]),
  pinyin('pth-p2-pinyin', 2, '聲母辨認', 'First sounds', [['八', 'bā'], ['趴', 'pā'], ['媽', 'mā'], ['發', 'fā'], ['他', 'tā'], ['拿', 'ná'], ['拉', 'lā'], ['哥', 'gē'], ['喝', 'hē'], ['哭', 'kū']]),
  words('pth-p2-word', 2, [['🍅', '番茄', '西紅柿', 'tomato'], ['🥔', '薯仔', '土豆', 'potato'], ['🍜', '即食麪', '方便麪', 'instant noodles'], ['🚕', '的士', '出租車', 'taxi'], ['🏠', '屋企', '家裏', 'home'], ['🛌', '瞓覺', '睡覺', 'sleep'], ['🍽️', '食飯', '吃飯', 'eat a meal']]),
  say('pth-p2-say', 2, ['放學以後我 先 做功課', '星期天我們全家 去 公園', '他 正在 教室裏 寫字', '這件衣服 比 那件 漂亮', '請你 出門 別忘了 帶 雨傘', '我 最 喜歡的 水果 是 草莓', '老師 讓 我們 排好隊', '今天的 作業 我 已經 做完了', '請問 洗手間 在 哪裏']),

  replySkill({ id: 'pth-p3-talk', grade: 3, strand: 'pth-talk', name: N('對話', 'Short dialogues'), items: [['放學以後你做甚麼？', '我先做功課，然後玩。|我每天七點起牀。|我的老師很好。'], ['你為甚麼遲到了？', '因為路上塞車。|所以我很高興。|我明天去。'], ['請問圖書館怎麼走？', '一直走，然後向左拐。|圖書館很安靜。|我借了兩本書。'], ['這件衣服多少錢？', '五十塊錢。|是紅色的。|太大了。'], ['你哪裏不舒服？', '我頭疼。|我很喜歡。|我在學校。'], ['週末你想去哪裏？', '我想去海洋公園。|我昨天很忙。|因為天氣好。']] }),
  listen('pth-p3-listen', 3, [['', '商店=shop'], ['', '上班=go to work'], ['', '知道=know'], ['', '遲到=be late'], ['', '四十=forty'], ['', '事實=fact'], ['', '老師=teacher'], ['', '老實=honest'], ['', '旅行=travel'], ['', '流行=popular']]),
  pinyin('pth-p3-pinyin', 3, '平舌和翹舌音', 'z c s and zh ch sh', [['早', 'zǎo'], ['找', 'zhǎo'], ['草', 'cǎo'], ['炒', 'chǎo'], ['三', 'sān'], ['山', 'shān'], ['字', 'zì'], ['紙', 'zhǐ'], ['四', 'sì'], ['十', 'shí']]),
  words('pth-p3-word', 3, [['', '返學', '上學', 'go to school'], ['', '收工', '下班', 'finish work'], ['', '睇戲', '看電影', 'watch a film'], ['', '飲茶', '喝茶', 'drink tea'], ['', '銀包', '錢包', 'wallet'], ['', '波鞋', '球鞋', 'sports shoes'], ['', '冷衫', '毛衣', 'jumper']]),
  say('pth-p3-say', 3, ['如果明天 下雨 我們 就 不去遠足了', '他因為 生病了 所以 沒有 上學', '雖然 天氣 很熱 但是 他 仍然 去跑步', '我 把 房間 收拾得 乾乾淨淨', '那隻花瓶 被 小貓 打破了', '除了 中文 以外 我 還 喜歡 數學', '這個故事 比 那個 有趣 多了', '請 你 再 說 一遍 好嗎', '叔叔 正在 廚房裏 煮晚飯']),

  replySkill({ id: 'pth-p4-talk', grade: 4, strand: 'pth-talk', name: N('對話', 'Short dialogues'), items: [['你能幫我拿一下嗎？', '好的，沒問題。|我叫小美。|昨天下雨了。'], ['你覺得這本書怎麼樣？', '很有趣，我很喜歡。|在圖書館裏。|三十塊錢。'], ['我忘了帶鉛筆。', '我借給你一枝吧。|我也喜歡畫畫。|現在十點了。'], ['比賽輸了，我很難過。', '別灰心，下次再努力。|恭喜你！|那太好了！'], ['喂，請問王老師在嗎？', '她不在，要留言嗎？|王老師教中文。|我也在上課。'], ['你怎麼不吃青菜？', '我不太喜歡，但會試一試。|我昨天七點吃飯。|菜市場很遠。']] }),
  listen('pth-p4-listen', 4, [['', '眼睛=eyes'], ['', '眼鏡=glasses'], ['', '睡覺=sleep'], ['', '水餃=dumplings'], ['', '請問=may I ask'], ['', '親吻=kiss'], ['', '練習=practise'], ['', '聯繫=contact'], ['', '裙子=skirt'], ['', '蚊子=mosquito']]),
  pinyin('pth-p4-pinyin', 4, 'j q x 和 g k h', 'j q x and g k h', [['雞', 'jī'], ['七', 'qī'], ['西', 'xī'], ['家', 'jiā'], ['瓜', 'guā'], ['花', 'huā'], ['球', 'qiú'], ['休', 'xiū'], ['看', 'kàn'], ['見', 'jiàn']]),
  words('pth-p4-word', 4, [['', '搭車', '乘車', 'take a vehicle'], ['', '傾偈', '聊天', 'chat'], ['', '執拾', '收拾', 'tidy up'], ['', '鍾意', '喜歡', 'like'], ['', '幫手', '幫忙', 'help'], ['', '點解', '為甚麼', 'why'], ['', '而家', '現在', 'now']]),
  say('pth-p4-say', 4, ['只要 堅持 練習 就 一定 會 進步', '他 不但 會游泳 而且 游得 很快', '我 連 一分鐘 也 不想 浪費', '他 一回到家 就 開始 做功課', '無論多忙爸爸 都 堅持 做運動', '這本書 被 同學 借走了', '我們 應該 珍惜 每一滴水', '爸爸 答應 暑假 帶我們 去 北京', '你 寧可 早點出發 也 不要 遲到']),

  replySkill({ id: 'pth-p5-talk', grade: 5, strand: 'pth-talk', name: N('對話', 'Short dialogues'), items: [['你對環保有甚麼看法？', '我們應該從少用膠袋做起。|我家住在九龍。|環保是兩個字。'], ['這次考試你準備得怎麼樣？', '大部分複習好了，還差一點。|考試在禮堂。|我的筆是黑色的。'], ['要不要一起做專題研習？', '好啊，我們先分工吧。|專題很長。|我昨天看電視了。'], ['你為甚麼想參加合唱團？', '因為我喜歡唱歌。|合唱團星期五練習。|一共三十個人。'], ['不好意思，我把你的書弄濕了。', '沒關係，曬乾就行了。|不客氣，請慢用。|恭喜發財！'], ['請你介紹一下香港。', '香港是一座熱鬧的海港城市。|我叫香香。|港鐵很快就到。']] }),
  listen('pth-p5-listen', 5, [['', '經歷=experience'], ['', '驚喜=surprise'], ['', '其實=actually'], ['', '其次=secondly'], ['', '制度=system'], ['', '季度=quarter'], ['', '環保=green'], ['', '晚報=evening paper'], ['', '主人=host'], ['', '主任=director']]),
  pinyin('pth-p5-pinyin', 5, '前鼻音和後鼻音', 'Front and back nasals', [['山', 'shān'], ['商', 'shāng'], ['民', 'mín'], ['名', 'míng'], ['陳', 'chén'], ['城', 'chéng'], ['船', 'chuán'], ['牀', 'chuáng'], ['金', 'jīn'], ['京', 'jīng']]),
  words('pth-p5-word', 5, [['', '雪條', '冰棍兒', 'ice lolly'], ['', '遮', '雨傘', 'umbrella'], ['', '單車', '自行車', 'bicycle'], ['', '飛機師', '飛行員', 'pilot'], ['', '差人', '警察', 'police'], ['', '睇醫生', '看病', 'see a doctor'], ['', '沖涼', '洗澡', 'take a shower']]),
  say('pth-p5-say', 5, ['儘管 困難 很多 我們 還是 完成了 任務', '閱讀 不僅 能 增長知識 還能 開闊視野', '要是 每個人 都 少用膠袋 垃圾 就會 減少', '他的 進步 讓 大家 感到 十分 驚訝', '與其 在家 看電視 不如 出去 做運動', '這次旅行 給 我 留下了 深刻的 印象', '我們 既要 努力學習 也要 注意休息', '隨着 科技 發展 生活 越來越 方便', '老師 鼓勵 我們 遇到 問題 要 多思考']),

  replySkill({ id: 'pth-p6-talk', grade: 6, strand: 'pth-talk', name: N('對話', 'Short dialogues'), items: [['畢業以後，你有甚麼打算？', '我打算繼續努力學習。|我畢業的學校很遠。|打球打了一小時。'], ['你同意少做功課嗎？為甚麼？', '我認為要適量，因為休息也重要。|功課在書包裏。|老師姓陳。'], ['如果朋友在網上被人取笑，你會怎麼做？', '我會安慰他，並告訴老師。|我會跟着笑。|網上有很多遊戲。'], ['你認為閱讀有甚麼好處？', '可以增長知識，開闊視野。|我有五本書。|圖書館九點開門。'], ['遇到困難時，你通常怎麼辦？', '先想辦法，需要時請人幫忙。|困難兩個字很難寫。|我通常坐地鐵。'], ['能不能說一說你最難忘的一件事？', '最難忘的是第一次上台表演。|我忘了帶功課。|一件事是量詞。']] }),
  listen('pth-p6-listen', 6, [['', '權利=rights'], ['', '全部=all'], ['', '以致=with the result that'], ['', '意志=willpower'], ['', '聲明=statement'], ['', '生命=life'], ['', '治理=govern'], ['', '智力=intelligence'], ['', '反應=reaction'], ['', '繁榮=prosperous']]),
  pinyin('pth-p6-pinyin', 6, '多音字', 'Characters with two readings', [['銀行', 'yín háng'], ['行走', 'xíng zǒu'], ['長大', 'zhǎng dà'], ['長短', 'cháng duǎn'], ['音樂', 'yīn yuè'], ['快樂', 'kuài lè'], ['重要', 'zhòng yào'], ['重複', 'chóng fù'], ['覺得', 'jué de'], ['睡覺', 'shuì jiào']]),
  words('pth-p6-word', 6, [['', '爆谷', '爆米花', 'popcorn'], ['', '質素', '質量', 'quality'], ['', '寫字樓', '辦公室', 'office'], ['', '遲啲', '待會兒', 'later'], ['', '搞掂', '辦妥', 'get it done'], ['', '咁啱', '恰巧', 'by chance'], ['', '慳錢', '省錢', 'save money']]),
  say('pth-p6-say', 6, ['他 之所以 能 成功 是因為 從不 放棄', '面對 挑戰 我們 應該 保持 樂觀的 態度', '保護 環境 是 每一個市民 的 責任', '即使 遇到 挫折 也 不要 輕易 灰心', '這項 發明 大大 改善了 人們的 生活', '通過 這次 活動 我 學會了 與人合作', '香港 是 一座 中西文化 交匯的 城市', '只有 懂得 尊重 別人 才能 得到 他人的 敬重', '畢業以後我 會 常常 回來 探望 老師']),
  pickSkill({ id: 'pth-p3-finals', grade: 3, strand: 'pth-pinyin', name: N('選韻母', 'Choose the final'), hint: '大聲讀一讀整個音節。=Say the whole syllable aloud.',
    items: [['準', 'zh_n', 'ǔ|ě|ā|ǐ', '準 zhǔn'], ['身', 'sh_n', 'ē|ū|ā|ō', '身 shēn'], ['春', 'ch_n', 'ū|ē|ā|ī', '春 chūn'], ['坐', 'z__', 'uò|ǒu|ù|è', '坐 zuò'], ['錯', 'c__', 'uò|òu|è|ù', '錯 cuò'], ['腫', 'zh__', 'ǒng|ǔn|ǒu|ǎng', '腫 zhǒng'], ['學', 'x__', 'ué|ié|uó|éi', '學 xué'], ['選', 'x___', 'uǎn|iǎn|uǎng|ǒng', '選 xuǎn']]
      .map(([c, frame, o, full]) => [`「${c}」的拼音是 ${frame}，應填甚麼韻母？`, `${c} is written ${frame}. Which final fills the gap?`, o, null, null, `${full}=${full}`]) }),
  pickSkill({ id: 'pth-p4-yi', grade: 4, strand: 'pth-pinyin', name: N('「一」的變調', 'The changing tone of 一'), hint: '第四聲前讀 yí；第一、二、三聲前讀 yì；表示次序讀 yī。=Before tone 4 say yí. Before tones 1, 2 and 3 say yì. In order numbers say yī.',
    items: [['一起', 'yì'], ['一些', 'yì'], ['一口', 'yì'], ['一天', 'yì'], ['一年', 'yì'], ['一定', 'yí'], ['一共', 'yí'], ['一下', 'yí'], ['一個', 'yí'], ['第一', 'yī']]
      .map(([w, right]) => [`「${w}」的「一」實際讀甚麼？`, `How is 一 said in ${w}?`, [right, ...['yī', 'yí', 'yì'].filter((x) => x !== right)].map((x) => `${x}=${x}`).join('|')]) }),
  pickSkill({ id: 'pth-p4-third', grade: 4, strand: 'pth-pinyin', name: N('三聲變調', 'Two third tones together'), hint: '兩個第三聲相連，前一個讀第二聲。=When two third tones meet, the first is said as tone 2.',
    items: [['你好', 'ní hǎo', 'nǐ hǎo|nì hǎo'], ['很好', 'hén hǎo', 'hěn hǎo|hèn hǎo'], ['雨傘', 'yú sǎn', 'yǔ sǎn|yù sǎn'], ['水果', 'shuí guǒ', 'shuǐ guǒ|shuì guǒ'], ['可以', 'ké yǐ', 'kě yǐ|kè yǐ'], ['洗手', 'xí shǒu', 'xǐ shǒu|xì shǒu'], ['你們', 'nǐ men', 'ní men|nì men'], ['請問', 'qǐng wèn', 'qíng wèn|qìng wèn']]
      .map(([w, right, wrong]) => [`「${w}」的實際讀音是哪一個？`, `How is ${w} actually said?`, `${right}=${right}|${wrong.split('|').map((x) => `${x}=${x}`).join('|')}`]) }),
];
