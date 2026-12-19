import { bi } from './util.js';

const item = (marks, prompt, key, lines = 2) => ({ marks, prompt, key, lines });
const zh = (text) => bi(text, text);
const names = { maths: bi('數學', 'Maths'), chinese: bi('中文', 'Chinese'), english: bi('英文', 'English') };

const maths = {
  title: bi('小三數學模擬練習', 'P3 Maths exam-style practice'), minutes: 40, sections: [
    { title: bi('甲部 · 數與運算', 'A · Numbers and calculation'), items: [
      item(2, bi('在 45 608 中，數字 5 的位值是多少？把這個數寫成各數位值的和。', 'What is the value of 5 in 45,608? Write 45,608 in expanded form.'), bi('5 000（1 分）；40 000 + 5 000 + 600 + 8（1 分）。', '5,000 (1); 40,000 + 5,000 + 600 + 8 (1).')),
      item(2, bi('計算 708 − 269，寫出算式或直式。', 'Calculate 708 − 269. Show a calculation or column working.'), bi('正確列式或退位過程（1）；439（1）。', 'Valid calculation or regrouping (1); 439 (1).')),
      item(3, bi('圖書館有 96 本書。每個箱子最多放 9 本。裝滿多少箱？還剩多少本？最少要多少個箱才放得下全部圖書？', 'A library has 96 books. A box holds up to 9 books. How many boxes can be filled? How many books are left over? How many boxes are needed for all the books?'), bi('10 箱（1）；餘 6 本（1）；共需要 11 箱（1）。', '10 full boxes (1); 6 books left (1); 11 boxes in total (1).'), 3),
      item(3, bi('蛋撻有八等份。阿晴吃了其中兩份，弟弟吃了一份。兩人一共吃了幾分之幾？還剩幾分之幾？寫出算式。', 'An egg tart is cut into 8 equal pieces. Yan eats 2 pieces and her brother eats 1. What fraction did they eat? What fraction remains? Show your working.'), bi('2/8 + 1/8，或等效圖解（1）；吃了 3/8（1）；剩下 5/8（1）。', '2/8 + 1/8 or equivalent diagram (1); 3/8 eaten (1); 5/8 remains (1).'), 3),
    ] },
    { title: bi('乙部 · 應用與數據', 'B · Applications and data'), items: [
      item(4, bi('乘搭渡輪的船程是 35 分鐘。渡輪在下午 2:45 開出。(a) 何時到達？(b) 步行 12 分鐘到圖書館，能否趕及下午 3:30 的故事活動？說明理由。', 'A 35-minute ferry trip starts at 2:45 p.m. (a) When does it arrive? (b) It takes 12 minutes to walk from the pier to the library. Can you reach the 3:30 p.m. story session? Explain.'), bi('2:45 加 35 分鐘的正確方法（1），下午 3:20（1）；再加 12 分鐘得 3:32（1），不能，遲了兩分鐘（1）。', 'Valid method to add 35 minutes (1), 3:20 p.m. (1); adding 12 minutes gives 3:32 p.m. (1), so no, it is two minutes late (1).'), 4),
      item(3, bi('在地圖上，碼頭在圖書館正西面，而公園在圖書館正北面。(a) 從碼頭到圖書館要向哪個方向走？(b) 公園的正南面是哪個地方？(c) 畫一幅簡圖，標示三個地點和北方向。', 'On a map, the pier is due west of the library, and the park is due north of the library. (a) Which direction is it from the pier to the library? (b) Which place is due south of the park? (c) Sketch a map with all three places and a north arrow.'), bi('東（1）；圖書館（1）；三個地點與北箭頭的相對位置正確（1）。', 'East (1); library (1); all three places positioned correctly relative to the north arrow (1).'), 4),
      { ...item(5, bi('根據下表完成棒形圖。寫上圖表標題，標示星期和本數。畫出各日的棒，並寫出星期四比星期一多借出多少本書。', 'Complete a bar chart from the table. Give it a title, label the days and number of books, and draw the bars. How many more books were borrowed on Thursday than on Monday?'), bi('標題（1）；兩軸標示及均勻刻度（1）；五條棒均正確（2），只錯一條給 1 分；6 本（1）。', 'Title (1); labels and even scale (1); all five bars correct (2), or one bar incorrect (1); 6 books (1).'), 1),
        table: { type: 'table', head: [bi('星期', 'Day'), 'Mon / 一', 'Tue / 二', 'Wed / 三', 'Thu / 四', 'Fri / 五'], rows: [[bi('借書本數', 'Books'), '4', '7', '6', '10', '8']] }, grid: true },
      item(3, bi('一個水壺有 1 公升水。倒出 350 毫升和 250 毫升後，還剩多少毫升？寫出算式。', 'A jug contains 1 litre of water. You pour out 350 mL and then 250 mL. How many millilitres are left? Show your working.'), bi('1 L = 1 000 mL（1）；正確算式（1）；400 mL（1）。', '1 L = 1,000 mL (1); valid calculation (1); 400 mL (1).'), 3),
    ] },
  ],
};

const english = {
  title: bi('小三英文模擬練習', 'P3 English exam-style practice'), minutes: 45,
  sections: [
    { title: bi('甲部 · 閱讀', 'A · Reading'),
      passage: bi('A class clean-up\nMia’s class went to a small beach on Friday. The teacher handed out gloves and gave each team a bag. Mia saw a glass bottle near the rocks. She started to pick it up, but Ben told her to call the teacher. While they waited, they collected paper cups and empty cartons. At the end, their bag was still only half full. The teacher thanked them for making the beach safer and for helping each other.', 'A class clean-up\nMia’s class went to a small beach on Friday. The teacher handed out gloves and gave each team a bag. Mia saw a glass bottle near the rocks. She started to pick it up, but Ben told her to call the teacher. While they waited, they collected paper cups and empty cartons. At the end, their bag was still only half full. The teacher thanked them for making the beach safer and for helping each other.'),
      items: [
        item(2, 'Where did Mia see the bottle? On which day did they visit?', 'Near the rocks (1), on Friday (1).'),
        item(2, 'Name two things the team picked up while waiting.', 'Paper cups (1) and empty cartons (1).'),
        item(2, 'Why was calling the teacher a sensible idea? Use one clue from the story.', 'The item was glass (1); it might break or hurt someone, or an adult could pick it up safely (1).'),
        item(2, 'The bag was only half full. Give one reason why the teacher still thanked the team. Explain using the story.', 'They made the beach safer or helped one another (1); appropriate story evidence, e.g. called the teacher about glass or collected litter (1).'),
      ] },
    { title: bi('乙部 · 語文運用', 'B · Language use'), items: [
      item(2, 'Complete the note with the right form of each verb. “Yesterday we ___ (go) to the beach. Every Friday we ___ (meet) at nine.”', 'went (1); meet (1).'),
      item(2, 'Correct one error in each sentence. “Mia have a bag.” “She picked up two cup.”', 'Mia has a bag (1); She picked up two cups (1).'),
      item(2, 'Join these ideas using because. “Ben called the teacher. He saw broken glass.”', 'Ben called the teacher because he saw broken glass. Award 1 for because and 1 for a complete sentence that keeps the cause and result.'),
    ] },
    { title: bi('丙部 · 聆聽', 'C · Listening'),
      audio: { lang: 'en', text: 'Good morning, Garden Club. This Thursday, please meet outside the school library at half past three. Bring a bottle of water. You do not need gloves. Miss Lee will give each person a pair. If it rains, we will plant seeds in the art room instead.' },
      items: [
        item(3, 'Write the day, time and meeting place.', 'Thursday (1); 3:30 (1); outside the school library (1).'),
        item(2, 'What should you bring? Where will the club go if it rains?', 'A bottle of water (1); the art room (1).'),
      ] },
    { title: bi('丁部 · 寫作', 'D · Writing'), items: [
        item(10, 'Write about 45–60 words to a friend about a class outing in Hong Kong. Say where you went, describe a surprise and explain what you did next. Include a greeting and a closing.', 'Content (4): place, surprise, action and relevant detail. Organisation (2): greeting and closing, logical order. Language (4): clear sentences, vocabulary, verb forms and punctuation. Accept original responses.', 8),
      ] },
    { title: bi('延伸 · 說話', 'Speaking practice'), items: [
      item(0, 'Tell an adult about an outdoor activity you enjoyed. Say where you went, what you did and why you would go again. Then answer one follow-up question.', 'Check whether the child gives relevant details, speaks clearly and responds to the follow-up.', 0),
    ] },
  ],
};

const chinese = {
  title: bi('小三中文模擬練習', 'P3 Chinese exam-style practice'), minutes: 45,
  sections: [
    { title: bi('甲部 · 閱讀', 'A · Reading'),
      passage: zh('雨後的校園\n星期三小息，雨剛停，小晴和小健到操場旁的種植角。小晴發現花盆的泥土還很濕，便把水壺放回架上。小健看到有幾棵幼苗壓彎了，想用手把它們拉直。小晴提議先去問老師。老師帶他們找來細竹枝，再用軟線輕輕固定幼苗。兩人又在花盆旁放了一張提示卡，請同學走過時慢一點。第二天，小健發現幼苗沒有再倒下。他對小晴說：「昨天多等了一會兒，原來很值得。」'),
      items: [
        item(2, zh('事情發生在星期幾？兩人去了校園的哪個地方？'), zh('星期三（1）；操場旁的種植角（1）。')),
        item(2, zh('小晴為甚麼把水壺放回架上？用文中的一項線索說明。'), zh('泥土還很濕（1），所以當時不需要再澆水（1）。')),
        item(2, zh('老師用了哪兩種物料固定幼苗？'), zh('細竹枝（1）、軟線（1）。')),
        item(2, zh('小健說「多等了一會兒」很值得。請用自己的話解釋。'), zh('他們先等老師教合適的方法（1），幼苗得到支撐，第二天沒有再倒下（1）。')),
      ] },
    { title: bi('乙部 · 語文運用', 'B · Language use'), items: [
      item(2, zh('用「因為……所以……」把以下兩句合成一句。泥土還很濕。小晴不再澆水。'), zh('「因為泥土還很濕，所以小晴不再澆水。」關聯詞用得正確（1）；原因和結果完整（1）。')),
      item(2, zh('在下句加上冒號、引號和句號。\n老師說　請大家慢慢走'), zh('老師說：「請大家慢慢走。」冒號位置正確（1）；引號和句號位置正確（1）。')),
      item(2, zh('把「終於」放進句子中重寫，意思要通順。\n等了很久，渡輪到達碼頭了。'), zh('例如「等了很久，渡輪終於到達碼頭了。」詞語位置（1）；意思完整（1）。')),
    ] },
    { title: bi('丙部 · 聆聽', 'C · Listening'),
      audio: { lang: 'zh', text: '各位同學，星期五放學後，我哋會去圖書館聽故事。請你哋三點半喺學校正門集合，記得帶圖書證。聽完故事之後，每人可以借一本書。如果落大雨，就改喺課室聽老師講故事。' },
      items: [
        item(3, zh('活動在星期幾舉行？幾點集合？在哪裏集合？'), zh('星期五（1）；三點半（1）；學校正門（1）。')),
        item(2, zh('要帶甚麼？如果下大雨，活動改在哪裏進行？'), zh('圖書證（1）；課室（1）。')),
      ] },
    { title: bi('丁部 · 實用寫作', 'D · Practical writing'), items: [
      item(10, zh('你是小晴。寫一張便條邀請同學星期六到屋苑花園觀察植物。交代集合時間、地點、要帶甚麼，並說明活動的目的。'), zh('內容（5）：邀請、時間、地點、物品和目的各 1 分。格式（2）：稱呼及署名各 1 分。表達（3）：意思清楚、語句通順及標點得當。接受不同但合理的內容。'), 8),
    ] },
    { title: bi('延伸 · 說話', 'Speaking practice'), items: [
      item(0, zh('用廣東話向成人講述小晴和小健做了甚麼。說出事情的開始、中間和結果，再回答一個追問。'), zh('留意孩子能否按先後次序講述，並用完整語句回應。'), 0),
    ] },
  ],
};

const senior = {
  title: bi('高中中文 · 指定篇章與寫作', 'Senior Chinese · Prescribed texts and writing'), minutes: 65,
  sections: [
    { title: bi('甲部 · 指定篇章', 'A · Prescribed texts'),
      passage: zh('《勸學》節錄：故不積跬步，無以至千里；不積小流，無以成江海。\n《師說》節錄：是故無貴無賤，無長無少，道之所存，師之所存也。\n《魚我所欲也》節錄：二者不可得兼，舍生而取義者也。'),
      items: [
        item(4, zh('《勸學》用了哪兩個比喻？解釋它們共同說明了甚麼道理。'), zh('腳步累積成長途（1）；小水流匯成江海（1）；學習要累積（1），並指出長期堅持才可達到較大的成就（1）。'), 4),
        item(4, zh('根據《師說》所引句，韓愈以甚麼作為從師的準則？他反對哪兩種擇師標準？'), zh('以是否掌握道理、足以傳道為準（2）；不以地位高低（1）或年齡長幼（1）為準。'), 4),
        item(4, zh('用白話翻譯《魚我所欲也》的引句，並說明「二者」指甚麼。'), zh('譯文意思為兩者不能同時得到（1），就捨棄生命而選擇道義（1）；「二者」指生命（1）與道義（1）。'), 4),
      ] },
    { title: bi('乙部 · 實用寫作', 'B · Practical writing'), items: [
      item(10, zh('你是學生會幹事。學校擬延長自修室的開放時間。寫一則通告，交代試行安排、使用規則、收集意見的方法，並解釋安排的目的。'), zh('內容（5）：安排具體、規則可行、有意見渠道、目的明確；格式（2）：通告標題及發出單位等資料；表達（3）：用語得體、條理清楚。'), 10),
    ] },
    { title: bi('丙部 · 命題寫作', 'C · Extended composition'), items: [
      item(18, zh('以「等待的價值」為題，寫一篇文章。可用敘事或議論方式，寫出具體經過或理由，並交代你對題目的理解。'), zh('內容（7）：切題、具體細節或理據、對題目有思考；結構（5）：組織清楚、分段連貫、首尾呼應；表達（6）：用詞貼切、文句自然、標點和字詞準確。'), 18),
    ] },
  ],
};

export const WRITTEN_PAPERS = { maths, english, chinese, senior };
export const writtenPaperName = (id) => id === 'senior' ? bi('高中中文', 'Senior Chinese') : names[id];
export const writtenPaperTotal = (paper) => paper.sections.reduce((sum, section) =>
  sum + section.items.reduce((subtotal, question) => subtotal + question.marks, 0), 0);
