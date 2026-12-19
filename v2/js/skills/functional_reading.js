import { bi } from '../util.js';
import { readSkill } from './lang.js';

const english = {
  1: [
    ['On the ferry', 'Please sit down. Keep your bag on your lap. Tell an adult if you need help.', [
      ['Where is this sign?', 'On a ferry', 'In a bakery|At a zoo|At a swimming pool'],
      ['What should you do first?', 'Sit down', 'Buy a ticket|Open a window|Run to the door'],
      ['Where should your bag go?', 'On your lap', 'Under the boat|On the floor|By the door'],
      ['Who should you tell if you need help?', 'An adult', 'A fish|A bird|A baby'],
    ]],
    ['At the library', 'Read quietly. Put books on the trolley when you finish. The library closes at five.', [
      ['Where is this notice?', 'At the library', 'On a bus|At a bakery|On a farm'],
      ['How should you read?', 'Quietly', 'Loudly|Quickly|Upside down'],
      ['Where do finished books go?', 'On the trolley', 'In the bin|On the floor|In a bag'],
      ['When does the library close?', 'At five', 'At four|At six|At seven'],
    ]],
  ],
  2: [
    ['Library story time', 'Join us on Saturday at 11 a.m. in the children’s room. Bring your library card. The librarian will tell a story about a rabbit who rides the Star Ferry.', [
      ['When is story time?', 'Saturday at 11 a.m.', 'Sunday at 11 a.m.|Saturday at 1 p.m.|Friday at 11 a.m.'],
      ['Where will everyone meet?', 'In the children’s room', 'On the ferry|At a school gate|At a bus stop'],
      ['What should you bring?', 'A library card', 'An Octopus card|A bag of carrots|A ferry ticket'],
      ['Who will tell the story?', 'The librarian', 'The ferry captain|A bus driver|A parent'],
    ]],
    ['Morning at the market', 'Ava and Grandpa buy six oranges at the market. The shopkeeper puts them in a paper bag. When the bottom tears, Grandpa moves the oranges into his cloth bag.', [
      ['How many oranges do they buy?', 'Six', 'Four|Five|Seven'],
      ['What goes wrong first?', 'The paper bag tears', 'Grandpa loses his bag|An orange is eaten|The market shuts'],
      ['What does Grandpa do next?', 'He puts the oranges in his cloth bag', 'He counts the shops|He throws the oranges away|He buys a new paper bag'],
      ['Who puts the oranges in the paper bag?', 'The shopkeeper', 'Ava|Grandpa|A bus driver'],
    ]],
  ],
  3: [
    ['Message from the swimming coach', 'Saturday’s swimming lesson at 10 a.m. is cancelled because the pool is being cleaned. The lesson will be held at the same time on Sunday. Meet by the main gate and bring your swimming cap.', [
      ['Why has Saturday’s lesson been cancelled?', 'The pool is being cleaned', 'The coach is ill|The swimmers forgot their caps|The gate was locked'],
      ['When is the new lesson?', 'Sunday at 10 a.m.', 'Saturday at 10 a.m.|Sunday at noon|Monday at 10 a.m.'],
      ['Where should swimmers meet?', 'By the main gate', 'By the bus stop|Behind the pool|At the school office'],
      ['What stays the same after the change?', 'The lesson’s start time', 'The lesson’s day|The day the pool is cleaned|The Saturday lesson'],
    ]],
    ['Diary from Cheung Chau', 'We meant to hire bicycles, but rain started when our ferry reached Cheung Chau. We ate lunch under an awning and waited. By two o’clock the rain had stopped, so we walked along the waterfront before taking the ferry home.', [
      ['What was the first plan?', 'Hire bicycles', 'Walk along the waterfront|Have lunch under an awning|Catch a ferry home straight away'],
      ['What changed the plan?', 'Rain began', 'The ferry stopped running|The shops closed|Someone lost a bicycle'],
      ['What did they do after the rain stopped?', 'Walked along the waterfront', 'Hired bicycles|Ate lunch|Waited at home'],
      ['What does the awning probably provide?', 'Shelter from rain', 'A place to hire bicycles|A timetable|A way to cross the harbour'],
    ]],
  ],
  4: [
    ['Volunteer notice', 'The community garden is holding a planting day. Children under ten can join with an adult. Bring a refillable bottle. The organisers provide gloves. If there is a thunderstorm warning, check the website before leaving home.', [
      ['What should each volunteer bring?', 'A refillable bottle', 'Gloves|A spade|A printed website'],
      ['What can an eight-year-old do?', 'Join with an adult', 'Join alone|Only watch from home|Provide gloves to everyone'],
      ['Why might you check the website?', 'The event may change in a thunderstorm', 'You have to buy gloves online|The garden is always closed|Only adults can read the notice'],
      ['Who is this notice mainly for?', 'People who might volunteer', 'Gardeners selling tools|Weather reporters|People buying vegetables'],
    ]],
    ['A quieter lunch break', 'The playground was busy, so our class asked the teacher for a quieter place to eat lunch. At first the room we chose had no shade. We moved to a room next to the hall. Now we can talk without shouting.', [
      ['What problem did the class want to solve?', 'The playground was too busy', 'The hall was locked|Lunch arrived late|The class forgot its books'],
      ['Why did the class leave the first room?', 'It had no shade', 'It was next to the hall|It was too quiet|The teacher was absent'],
      ['Which result suggests the new room works?', 'Pupils can talk without shouting', 'The playground is busy|The hall is locked|The first room has no shade'],
      ['Where is the new lunch spot?', 'Next to the hall', 'On the playground|Inside the first room|In the library'],
    ]],
  ],
  8: [
    ['Pilot programme', 'The district library will open until 9 p.m. on two evenings a week for three months. The scheme aims to help readers who finish work late. The library will record visits and ask users to comment on the new hours before deciding whether to continue.', [
      ['What is the purpose of the trial?', 'To test later hours', 'To shorten opening hours|To charge an evening fee|To replace the library'],
      ['Who is expected to benefit?', 'People who finish work late', 'Only library staff|People who read at noon|Only primary pupils'],
      ['What evidence will affect the decision?', 'Visitor counts and user feedback', 'The age of the building|Book prices|A ferry timetable'],
      ['Why use the word “pilot”?', 'The change is being tried for a fixed period', 'The library is near an airport|The new hours are permanent|Visitors need a licence'],
    ]],
    ['Letter about a school trail', 'Our geography class wants to mark a walking trail around the school. QR codes would give examples of local wildlife. However, visitors without a phone would miss these details, so the class proposes brief printed signs as well.', [
      ['What information would the codes provide?', 'Examples of local wildlife', 'Phone prices|Exam dates|Bus timetables'],
      ['What problem is raised?', 'Some visitors may have no phone', 'There is nowhere to walk|No wildlife is present|Printed signs prevent walking'],
      ['Why add brief printed signs?', 'To share key information with more visitors', 'To stop people following the trail|To hide the wildlife|To replace geography lessons'],
      ['How does the writer treat the QR idea?', 'Supports it with an alternative for some users', 'Rejects it entirely|Thinks everyone should own a phone|Says it has already failed'],
    ]],
  ],
  9: [
    ['Should the school canteen add a refill station?', 'A refill station could cut the number of single-use bottles sold at lunch. But a station in the main corridor might cause queues to block the doors. I suggest placing it beside the covered playground for a month and counting how many pupils use it.', [
      ['What is the writer’s main proposal?', 'Trial a refill station by the playground', 'Ban all drinks|Expand the main corridor|Sell more bottles'],
      ['What is the concern about the corridor?', 'Queues could block the doors', 'There is no hall nearby|Bottles will become cheaper|The corridor is too far from school'],
      ['Why count the number of pupils?', 'To see whether the station is used', 'To find out which bottles are blue|To calculate exam marks|To choose a shorter lunch break'],
      ['Which choice best describes the argument?', 'A possible benefit, a concern and a trial', 'Two benefits and a final decision|Only a complaint|A list of rules for drinking'],
    ]],
    ['A useful collection of harbour photos', 'The exhibition displays photographs of the same stretch of harbour at different dates. The organisers did not choose only the most dramatic pictures. They included routine scenes so that visitors could compare what changed with what stayed familiar.', [
      ['What do the photographs have in common?', 'They show the same stretch of harbour', 'They were taken on one day|They all show storms|They were all taken at night'],
      ['Why include ordinary scenes?', 'To help visitors compare the harbour over time', 'To make visitors ignore earlier photos|To display only the best known images|To show that the harbour never changes'],
      ['What does “routine” suggest here?', 'Part of ordinary life', 'Rare and alarming|Taken without permission|Created on a computer'],
      ['Which is the most suitable title?', 'One harbour, seen across time', 'How to buy a camera|What caused the storm?|The fastest ride across the harbour'],
    ]],
  ],
};

const chinese = {
  1: [
    ['圖書館', '請小聲說話。看完圖書，請放在還書車上。圖書館五點關門。', [
      ['在哪裏會看到這張告示？', '圖書館', '街市|巴士站|麵包店'],
      ['在這裏應怎樣說話？', '小聲說話', '大聲叫喊|一邊跑一邊說|唱歌'],
      ['看完圖書後，應把書放在哪裏？', '還書車上', '地上|袋裏|窗邊'],
      ['圖書館幾點關門？', '五點', '四點|六點|七點'],
    ]],
    ['公園小路', '公園有一條小路。小路旁邊有大樹和長椅。下雨了，小文打開雨傘。', [
      ['小路在哪裏？', '公園', '泳池|課室|廚房'],
      ['小路旁邊有甚麼座位？', '長椅', '沙發|木箱|搖搖椅'],
      ['天氣怎樣了？', '下雨了', '下雪了|出太陽了|打雷了'],
      ['小文打開了甚麼？', '雨傘', '窗戶|書包|水壺'],
    ]],
  ],
  2: [
    ['到街市去', '星期六早上，小晴跟外婆到街市。她們先買青菜，再買豆腐，最後到麵包店買了一個菠蘿包。小晴把麵包袋拿在手上。', [
      ['小晴跟誰去街市？', '外婆', '老師|姐姐|同學'],
      ['她們先買甚麼？', '青菜', '豆腐|菠蘿包|魚'],
      ['她們在哪裏買菠蘿包？', '麵包店', '報攤|公園|圖書館'],
      ['誰拿着麵包袋？', '小晴', '外婆|店員|司機'],
    ]],
    ['給哥哥的便條', '哥哥：媽媽請你放學後到樓下取包裹。我今天要練習合唱，會遲一點回家。餐桌上有一個蘋果給你。妹妹上', [
      ['誰寫了這張便條？', '妹妹', '哥哥|媽媽|合唱老師'],
      ['哥哥要到哪裏取包裹？', '樓下', '餐桌下面|學校|圖書館'],
      ['妹妹為甚麼遲一點回家？', '要練習合唱', '要取包裹|要買蘋果|要坐船'],
      ['哥哥可以在餐桌上找到甚麼？', '一個蘋果', '一個包裹|一個書包|一個橙'],
    ]],
  ],
  3: [
    ['泳課改期', '泳池星期六要清潔，原定星期六上午十時的泳課改到星期日同一時間。請同學在正門等候，並自行帶備泳帽。', [
      ['泳課為甚麼改期？', '泳池要清潔', '教練生病|泳帽用完|正門損壞'],
      ['改期後，泳課甚麼時候開始？', '星期日上午十時', '星期六上午十時|星期日下午十時|星期日上午八時'],
      ['同學在哪裏等候？', '正門', '巴士站|泳池旁邊|更衣室內'],
      ['改期後，甚麼沒有改變？', '開始的時間', '上課的日子|泳池清潔的日子|星期六的課'],
    ]],
    ['渡輪上的日記', '渡輪快到長洲時，下起雨來。我們本來想騎單車，只好先找地方吃午飯。雨停後，我們沿海邊散步，最後坐船回家。', [
      ['我們原本打算在長洲做甚麼？', '騎單車', '沿海散步|立即回家|參加泳課'],
      ['甚麼改變了原來的計劃？', '下雨', '船已停航|單車壞了|吃完午飯'],
      ['雨停後，我們先做甚麼？', '沿海邊散步', '坐船回家|騎單車|吃午飯'],
      ['文中哪個詞表示最後做的事？', '最後', '本來|先|快到'],
    ]],
  ],
  4: [
    ['社區花圃種植日', '社區花圃星期日舉辦種植日，十歲以下的兒童須由成人陪同。主辦單位提供手套，參加者請自備水壺。如果當日有雷暴警告，出門前請先到網站查看最新消息。', [
      ['一名八歲的孩子怎樣才可以參加？', '由成人陪同', '獨自到場|自備手套就可以|種花經驗滿一年'],
      ['參加者必須自備甚麼？', '水壺', '手套|花盆|雨衣'],
      ['為甚麼有雷暴警告時要看網站？', '活動安排可能有變', '要在網上購買水壺|花圃每逢星期日關閉|兒童須在網上考試'],
      ['這則告示主要寫給誰？', '打算參加種植日的人', '找地方買花的人|想加入泳隊的人|製作天氣報告的人'],
    ]],
    ['搬到走廊盡頭', '午膳時，小息操場十分熱鬧。老師提議把閱讀角搬到走廊入口，但那裏經常有人經過。後來，我們改用走廊盡頭的空位，現在可以安靜地讀書。', [
      ['我們為甚麼想搬閱讀角？', '想找安靜的地方讀書', '想找地方踢球|想把走廊封起來|想縮短午膳時間'],
      ['走廊入口有甚麼問題？', '經常有人經過', '光線太暗|地方太偏遠|放滿圖書'],
      ['現在的閱讀角設在哪裏？', '走廊盡頭', '操場中央|走廊入口|圖書館門外'],
      ['哪一項顯示搬遷有效？', '同學現在可以安靜地讀書', '操場仍然熱鬧|入口仍然有人經過|老師最初提議另一處'],
    ]],
  ],
  7: [
    ['海旁單車徑分段維修', '海旁單車徑下周將分段維修。由碼頭至公園入口的一段先暫停開放。其餘路段如常，騎車者可按臨時路牌繞道。工程完成後，單車徑會增設照明。', [
      ['哪一段先暫停開放？', '由碼頭至公園入口', '由港鐵站至碼頭|由公園入口至街市|所有路段'],
      ['騎車者怎樣知道繞道方向？', '查看臨時路牌', '看渡輪時間表|查看泳池告示|等候電話通知'],
      ['工程完成後會增設甚麼？', '照明', '渡輪|商店|公園入口'],
      ['「分段」在這裏指甚麼？', '每次處理部分路段', '全段同時封閉|只有夜間開放|改建成行人路'],
    ]],
    ['交換書本的一天', '學生會原打算讓每位同學帶一本故事書互相交換。報名後，有些同學說家裏沒有可以交換的書。學生會於是設立共享書箱，讓同學先借一本，再決定日後是否捐書。', [
      ['學生會原本打算怎樣安排？', '讓同學各自帶書交換', '讓所有同學捐出課本|讓老師借書給學生會|把書賣給街坊'],
      ['報名後發現了甚麼困難？', '有同學沒有書可以交換', '所有圖書已被借出|同學不會看故事書|沒有同學願意報名'],
      ['共享書箱怎樣幫助同學？', '同學可先借書再決定是否捐書', '同學必須先購買一本書|同學只可捐出課本|同學可以免除閱讀功課'],
      ['哪項最能概括這段文字？', '根據同學的需要調整交換安排', '討論故事書的價格|介紹學生會的新成員|說明課室的規則'],
    ]],
  ],
  8: [
    ['圖書館試行延長開放', '區內圖書館將試行三個月延長開放時間，每星期有兩晚開放至九時，方便下班較遲的讀者。館方會記錄到訪人數，並收集讀者意見，再決定是否繼續。', [
      ['試行計劃的主要目的是甚麼？', '測試延長開放時間的成效', '縮短開放時間|籌款建新館|停止晚間服務'],
      ['計劃主要方便哪些讀者？', '下班較遲的讀者', '只能中午到訪的讀者|只在早上工作的職員|只有小學生'],
      ['館方會根據甚麼作決定？', '到訪人數和讀者意見', '新書數量|巴士班次|圖書館樓齡'],
      ['「試行」一詞表示甚麼？', '在一段時間內測試做法', '安排已永久生效|借閱規則已全部取消|只准職員晚上入館'],
    ]],
    ['課室以外的自然徑', '地理組打算在校園設置自然徑，在沿路標牌加上二維碼，介紹常見的植物。不過，沒有手機的訪客便無法取得資料。因此，我們建議在牌上也印出簡介。', [
      ['二維碼提供甚麼資料？', '常見植物的介紹', '手機價格|考試日期|巴士路線'],
      ['文中提出了甚麼困難？', '部分訪客可能沒有手機', '校園沒有空地|植物不能加上名字|不能印製標牌'],
      ['印出簡介有甚麼作用？', '讓更多訪客能取得基本資料', '阻止訪客靠近植物|取代所有地理課|讓路線更長'],
      ['作者對二維碼的態度是甚麼？', '同意使用，並建議補充做法', '完全反對|認為手機必須列入校規|聲稱它已經失敗'],
    ]],
  ],
};

function compile(banks, isChinese) {
  const prefix = isChinese ? 'cn' : 'en';
  return Object.entries(banks).map(([grade, passages]) => readSkill({
    id: `${prefix}-${grade < 7 ? `p${grade}` : `s${grade - 6}`}-everyday-reading`,
    grade: Number(grade), strand: `${prefix}-read`,
    name: bi('閱讀告示與生活短文', 'Reading notices and everyday texts'),
    hint: bi('重讀相關幾句，找出支持答案的線索。', 'Reread the relevant lines and find the clue that supports your answer.'),
    tag: 'read-detail-miss', secs: grade < 3 ? 45 : 65,
    passages: passages.map(([title, text, qs]) => ({
      title, text, qs: qs.map(([question, answer, wrongs]) => [question, answer, wrongs, 2]),
    })),
  }));
}

export const READING_CHINESE = compile(chinese, true);
export const READING_ENGLISH = compile(english, false);
