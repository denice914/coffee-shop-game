// 店長日記：每天打烊自動寫一頁，兩三句話，挑當天最值得記的事。
// 只看第幾天和當天發生的事，不用玩家動手；照片另外存（見 save.ts），只有重要的日子才有。
import { FESTIVALS, dayInfo, dayOfSeason, dayRandom, type FestivalId, type Season, type Weather } from './calendar.ts';
import { REGULARS, type GuestId, type SpecialId } from './guests.ts';
import { LOCALS, type LocalId } from './locals.ts';
import { INCIDENTS, type IncidentId } from './incidents.ts';
import { theme, type ThemeId } from './themes.ts';
import { PERFORMERS, fullName, type PerformerId } from './shows.ts';

export interface DiaryPage {
  day: number;
  icon: string;
  /** 大日子才有標題 */
  title?: string;
  lines: string[];
  /** 那天打烊時店的樣子，今昔對照用：擴建等級、地點、寵物幾隻、招待過幾位、見過幾位熟客 */
  shop: { level: number; place: string; pets: number; served: number; friends: number };
}

/** 最多留幾頁；第一頁永遠留著，才能今昔對照 */
export const KEEP_PAGES = 150;
/** 朋友的手機只收到最近幾頁 */
export const FRIEND_PAGES = 6;
/** 一頁最多幾句（晚上擴建、搬家會多補一句） */
const LINES = 3;
export const MOST_LINES = 5;

/** 當天發生的事；沒有的就不寫 */
export interface DayFacts {
  day: number;
  served: number;
  lost: number;
  /** 開店到今天總共招待過幾位（含今天） */
  total: number;
  income: number;
  /** 之前賺最多的一天 */
  best: number;
  /** 故事今天有進展：那一章的內容 */
  stories: { icon: string; title: string; text: string; big: boolean }[];
  /** 明天有大日子 */
  tomorrow: string | null;
  party: { name: string; ok: boolean } | null;
  /** 今天有現場演奏；first 是第一次來 */
  show: { id: PerformerId; first: boolean } | null;
  /** 今天是變裝日 */
  theme: ThemeId | null;
  /** 今天交出去的訂製蛋糕：名稱、願望是不是全做到 */
  cake: { name: string; perfect: boolean } | null;
  /** 今天第一次見到的客人 */
  newcomers: (GuestId | SpecialId | LocalId)[];
  /** 今天變熟的熟客 */
  closer: { name: string; hearts: number }[];
  incident: { id: IncidentId; solved: boolean } | null;
  /** 今天第一次賣的餐點 */
  debut: string[];
  grown: string[];
  wishes: number;
  arts: number;
  requests: number;
  shipped: boolean;
  critic: boolean;
  influencer: boolean;
  praise: string | null;
  pets: string[];
  ripe: boolean;
}

// ---------- 開頭：天氣、季節和節日 ----------

const WEATHER_LINES: Record<Weather, string[]> = {
  sunny: ['一早陽光就灑進店裡，心情也跟著亮了起來。', '天空藍得像剛洗過，整間店都暖洋洋的。', '好天氣！開門的時候，街上已經有人在散步了。', '陽光照在杯子上，亮晶晶的，看了就開心。', '今天的天空很高很遠，適合開店。'],
  cloudy: ['今天雲很厚，店裡的燈看起來特別溫暖。', '陰陰的一天，最適合窩在店裡聞咖啡香。', '雲慢慢地飄，時間好像也跟著慢下來。', '太陽躲了一整天，不過店裡一點也不冷清。'],
  rain: ['外面下著雨，雨聲配上磨豆聲，剛剛好。', '下雨了，門口的傘架一下子就插滿了。', '雨打在窗戶上，客人都捨不得離開。', '一整天都在下雨，熱飲賣得特別快。'],
  hot: ['熱到柏油路都在冒煙，冰塊用得比什麼都快。', '今天熱得不像話，大家一進門就喊「好涼！」', '蟬叫了一整天，冰飲也搖了一整天。', '太陽好大，連路過的貓都躲進屋簷下。'],
  snow: ['下雪了，窗外白茫茫一片，店裡卻暖呼呼的。', '門口積了一層薄薄的雪，客人留下一排小腳印。', '雪靜靜地下，大家都捧著熱飲不肯放。', '哈出來的氣都變成白煙，幸好有熱拿鐵。'],
};

const SEASON_LINES: Record<Season, string> = {
  spring: '春天來了，街上的樹冒出了嫩芽。',
  summer: '夏天開始了，該多準備一點冰塊。',
  autumn: '秋天到了，風裡有一點點涼。',
  winter: '冬天來了，出門前多圍了一條圍巾。',
};

const FESTIVAL_LINES: Record<FestivalId, string[]> = {
  sakura: ['櫻花祭！花瓣一路飄進店裡，落在客人的蛋糕旁邊。', '街上的櫻花全開了，今天整條街都是粉紅色的。'],
  fireworks: ['夏日煙火祭！打烊前，大家一起擠在窗邊看煙火。', '煙火一朵接一朵，店裡每個人的臉都被照亮了。'],
  halloween: ['萬聖節！今天進門的不知道是客人還是小妖怪。', '南瓜燈亮了一整天，糖果差點不夠發。'],
  christmas: ['聖誕節！門口掛上了花圈，店裡都是薑餅的味道。', '聖誕快樂。今天的每一杯咖啡，好像都特別甜。'],
  lantern: ['元宵燈會！大兔子燈籠站在門口，小朋友都捨不得回家。', '天燈一盞一盞飛上去，今天店裡的人都偷偷許了願。'],
  dragonboat: ['端午節！門外停了一艘龍舟，鼓聲咚咚咚響了一整天。', '今天的雞蛋真的立起來了，全店的人一起拍手。'],
  moon: ['中秋節！門口烤肉的香味一直飄進來，差點忘了自己在開咖啡店。', '月亮好大好圓，大家搬了椅子，邊喝茶邊看兔子。'],
  newyear: ['跨年夜！「五、四、三、二、一——」全店一起大喊，煙火剛好亮起來。', '今年的最後一天，謝謝每一位推開門的客人。'],
};

// ---------- 當天的事 ----------

const INCIDENT_LINES: Record<IncidentId, [ok: string[], missed: string[]]> = {
  blackout: [['營業到一半突然停電，衝去修好電箱的時候，全店都在鼓掌。', '停電的那幾秒，有人輕輕唱起了歌。電來了，反而有點可惜。'], ['今天停電了，黑漆漆的，好在後來電自己來了。']],
  spill: [['有人打翻了飲料，趕快擦乾淨，那位客人一直說謝謝。', '地板濕了一大片，拖完之後，反而比早上還亮。'], ['有人打翻了飲料，我卻忙到沒空去擦。下次要快一點。']],
  stray: [['一隻小野貓溜了進來，摸了摸，牠就在腳邊呼嚕呼嚕。', '今天有位沒預約的客人：一隻小野貓。臨走前還回頭看了我一眼。'], ['有隻小野貓溜進來逛了一圈，還沒摸到就走了。']],
  balloon: [['小朋友的氣球飛走了，跳了三次才抓到，他笑得比氣球還圓。', '幫忙抓回了一顆氣球。小朋友說要把它取名叫「咖啡」。'], ['有顆氣球飛走了，大家一起抬頭看著它越來越小。']],
  bird: [['有隻小鳥飛進來，停在我手上看了我好久，才慢慢飛出去。', '今天的背景音樂是一隻迷路的小鳥唱的。'], ['一隻小鳥飛進來逛了一圈，自己找到了門口。']],
  leak: [['天花板滴水，擺了一個水桶。滴答、滴答，居然跟音樂對上了拍子。'], ['天花板滴了一陣子水，後來自己停了。明天要記得抬頭看看。']],
  menus: [['一陣風把菜單吹得滿地都是，趴在地上一張一張撿，客人也笑著來幫忙。'], ['風把菜單吹散了，等我回頭，客人已經排得整整齊齊放在桌上。']],
  bulb: [['牆上的燈一閃一閃，換了新的燈泡以後，才發現原來那面牆這麼漂亮。'], ['牆上的燈閃了一陣子，最後自己好了。它大概只是想引起注意。']],
  ducks: [['鴨媽媽帶著一排小鴨走進店裡，餵了一點麥子，牠們排隊跟我點頭。', '今天最準時的客人是一家子鴨子，離開的時候也排得整整齊齊。'], ['一家子鴨子走進來逛了一圈，又排隊走出去了。沒有點餐。']],
  camera: [['電視台來採訪，問我咖啡好喝的祕密。我想了很久，說：「因為有人在等。」', '今天上電視了！緊張到把「歡迎光臨」講成「歡迎回家」。'], ['電視台來拍了一些畫面，我忙到沒空說話。希望有拍到我好看的那一面。']],
  parcel: [['收到一箱新鮮的試用品，拆箱的時候，店裡的人都圍過來看。'], ['送來一箱試用品，可是忙到沒空簽收，又被載走了。']],
  rainbow: [['下午天空出現一道好大的彩虹，全店的人都放下杯子往外看。', '今天看到彩虹了。有客人說，這是整條街最好的位子。'], ['下午天空出現一道好大的彩虹，全店的人都放下杯子往外看。', '今天看到彩虹了。有客人說，這是整條街最好的位子。']],
  crowd: [['一下子湧進來一群人，店裡瞬間熱鬧得像在辦喜事。'], ['一下子湧進來一群人，店裡瞬間熱鬧得像在辦喜事。']],
};

/** 第一次見到特別的客人 */
const SPECIAL_LINES: Record<SpecialId, string> = {
  critic: '來了一位神祕的客人，每吃一口就在筆記本上寫幾個字。',
  rush: '有位客人一路小跑步進來，又一路小跑步出去，連椅子都沒坐熱。',
  bigEater: '有位客人一口氣點了三份，吃得乾乾淨淨，看得我都餓了。',
  tourist: '有位觀光客拿著地圖走進來，說在好遠的地方就聽過這間店。',
  influencer: '有位客人舉著手機在店裡轉了好幾圈，原來是網紅。',
};

/** 第一次見面怎麼寫；同一天見到第二位就寫短一點 */
function meetLine(id: GuestId | SpecialId | LocalId, first: boolean): string {
  if (Object.hasOwn(LOCALS, id)) return `今天來了一位很特別的客人，是${LOCALS[id as LocalId].name}：${LOCALS[id as LocalId].about}。`;
  if (!Object.hasOwn(REGULARS, id)) return SPECIAL_LINES[id as SpecialId];
  const { name, about } = REGULARS[id as GuestId];
  return first ? `今天第一次見到${name}：${about}。` : `${name}也是第一次來，希望還會再見面。`;
}

interface Note {
  /** 越大越值得記 */
  weight: number;
  icon: string;
  text: string;
  title?: string;
}

const DAY_MARKS = new Set([7, 30, 50, 100, 150, 200, 300, 365, 500]);
const SERVED_MARKS = [100, 300, 500, 1000, 2000, 3000, 5000, 10000, 20000];

export interface Milestone {
  icon: string;
  title: string;
  text: string;
}

/** 今天是不是值得拍大合照的日子：開店滿幾天，或招待滿幾位 */
export function milestoneOf(day: number, before: number, total: number): Milestone | null {
  if (DAY_MARKS.has(day) || (day > 500 && day % 100 === 0)) return { icon: '🎂', title: `開店第 ${day} 天`, text: `不知不覺，已經開店 ${day} 天了。大家一起來拍張照！` };
  const mark = SERVED_MARKS.filter((n) => before < n && total >= n).pop();
  return mark ? { icon: '🎊', title: `第 ${mark} 位客人`, text: `今天，迎來了第 ${mark} 位客人。大家一起來拍張照！` } : null;
}

/** 這幾頁寫過的句子先不重複 */
const FRESH_PAGES = 8;

/** 寫今天這一頁；before 是之前的日記，新的在前面 */
export function writePage(f: DayFacts, shop: DiaryPage['shop'], before: readonly DiaryPage[] = []): DiaryPage {
  const { weather, season, festival } = dayInfo(f.day);
  const used = new Set(before.slice(0, FRESH_PAGES).flatMap((page) => page.lines));
  const choose = (list: readonly string[], salt: number): string => {
    const fresh = list.filter((text) => !used.has(text));
    const from = fresh.length > 0 ? fresh : list;
    return from[Math.floor(dayRandom(f.day, 60 + salt) * from.length)]!;
  };
  const notes: Note[] = [];
  const add = (when: unknown, weight: number, icon: string, texts: string[], title?: string) => {
    if (!when) return;
    const text = choose(texts, weight);
    // 最近才寫過一樣的，就讓給別的事
    notes.push({ weight: used.has(text) ? weight / 4 : weight, icon, text, ...(title && { title }) });
  };

  for (const s of f.stories) add(true, s.big ? 100 : 92, s.icon, [s.text], s.big ? s.title : undefined);
  const mark = milestoneOf(f.day, f.total - f.served, f.total);
  add(mark, 96, mark?.icon ?? '', [mark?.icon === '🎂' ? `今天是開店第 ${f.day} 天。回頭看看，走了好遠，也才剛開始。` : `今天迎來了${mark?.title ?? ''}。謝謝每一個推開這扇門的人。`], mark?.title);
  add(f.party?.ok, 88, '🎉', [`${f.party?.name}辦得好熱鬧，每個人走的時候都在笑。`, `${f.party?.name}圓滿結束！收拾到一半，還找到一頂忘記帶走的派對帽。`], '包場派對');
  add(f.cake?.perfect, 86, '🎂', [`${f.cake?.name}交出去了，對方捧著蛋糕，笑得好開心。`, `昨晚疊的${f.cake?.name}，跟對方想的一模一樣。`], '訂製蛋糕');
  add(f.cake && !f.cake.perfect, 70, '🎂', [`${f.cake?.name}被捧走了，希望切蛋糕的時候大家都開心。`], '訂製蛋糕');
  add(f.theme, 84, f.theme ? theme(f.theme).icon : '', f.theme ? theme(f.theme).diary : [''], f.theme ? theme(f.theme).name : undefined);
  if (f.show) {
    const { icon, name, instrument, song } = PERFORMERS[f.show.id];
    add(f.show.first, 85, icon, [`${fullName(f.show.id)}來店門口表演，${instrument}一響，整條街都慢了下來。走之前還把〈${song.name}〉的唱片送給我們。`], '現場演奏');
    add(!f.show.first, 68, icon, [`${name}又帶著${instrument}來了，大家一聽到〈${song.name}〉就跟著搖。`, `今天的〈${song.name}〉比上次還好聽，${name}說是咖啡的功勞。`], '現場演奏');
  }
  add(f.party && !f.party.ok, 64, '🥺', [`${f.party?.name}的餐點沒來得及湊齊，心裡有點過意不去。`]);
  const [first, second] = f.newcomers;
  if (first) add(true, 82, '🙋', [meetLine(first, true)]);
  if (second) add(true, 50, '🙋', [meetLine(second, false)]);
  const best = [...f.closer].sort((a, b) => b.hearts - a.hearts)[0];
  add(best && best.hearts >= 5, 86, '💖', [`${best?.name}說，這裡就像自己的家。聽到的時候，差點把杯子摔了。`]);
  add(best && best.hearts < 5, 56, '💗', [`和${best?.name}越來越有話聊了，還收到一份小禮物。`, `${best?.name}今天多坐了一會兒，跟我說了一個小祕密。`]);
  add(f.critic, 74, '📝', ['那位很挑剔的美食評論家，居然把盤子吃得乾乾淨淨，還寫了好評！', '美食評論家走的時候點了點頭，我猜那就是「好吃」的意思。', '報紙上有我們店的小專欄！剪下來，貼在收銀機旁邊。', '評論家又來了，這次還問我能不能外帶一份回家。']);
  add(f.influencer, 60, '🤳', ['有位網紅在店裡拍了好多照片，明天說不定會很忙。', '有人在店裡開直播，我端著咖啡經過，好像也入鏡了。', '網路上又多了好多店裡的照片，每一張看起來都好好吃。']);
  add(f.incident, f.incident?.solved ? 72 : 46, f.incident?.id === 'spill' ? '🧽' : INCIDENTS[f.incident?.id ?? 'crowd'].icon, INCIDENT_LINES[f.incident?.id ?? 'crowd'][f.incident?.solved ? 0 : 1]);
  add(f.debut.length > 0, 62, '🍽️', [`菜單上多了${f.debut.join('和')}，端出第一份的時候，手還有點抖。`]);
  add(f.day > 3 && f.best > 0 && f.income > f.best, 58, '🏃', ['今天是開店以來最忙的一天，腳好痠，可是好開心。', '忙到沒時間喝水，打烊時才發現，今天破紀錄了。']);
  add(f.grown.length > 0, 54, '🧑‍🍳', [`${f.grown[0]}的手藝又進步了，不用我說，就知道下一步要做什麼。`]);
  add(f.lost === 0 && f.served >= 8, 48, '👏', ['今天沒有一位客人等到不耐煩，偷偷給自己拍了拍手。', '每一位客人都是笑著走出去的。', '今天每一桌都剛剛好，像排練過一樣順。', '沒有人皺眉頭，這樣的一天最棒了。']);
  add(f.lost >= 5, 44, '😮‍💨', ['有點手忙腳亂，幾位客人等不及先走了。明天再加油。', '今天忙不過來，對先離開的客人有點不好意思。', '客人一多就亂了手腳，明天早點把料備好。']);
  add(f.wishes > 0, 47, '💭', ['有位客人的小願望，今天在店裡實現了。', '幫客人完成了一個小願望，看到那個笑容就值得了。', '有人說，來這裡許的願都會成真。我可沒偷偷幫忙。']);
  add(f.shipped, 34, '🛵', ['外送的餐點準時出發了，希望送到的時候還是熱的。', '外送員的箱子裝得滿滿的，騎走前又檢查了一遍，一樣都沒少。', '外送的客人回傳了一張空盤子的照片。']);
  add(f.arts >= 3, 36, '🎨', ['拉花越來越順手了，有客人捨不得喝，拍了好久的照。', '今天畫的愛心，每一顆都沒有歪掉。', '有位小朋友趴在吧台邊看我拉花，眼睛睜得好大。']);
  add(f.praise, 40, '💌', [`有位客人留言說：「${f.praise}」看了好幾遍。`, `收到一則留言：「${f.praise}」今天可以睡個好覺了。`]);
  add(f.requests > 0, 30, '🎵', ['有客人點了一首老歌，整間店都跟著哼了起來。', '換了客人點的歌，角落那一桌輕輕打起了拍子。']);
  const pet = f.pets[Math.floor(dayRandom(f.day, 59) * f.pets.length)];
  add(pet, 28, '🐾', [`${pet}在店裡巡了好幾圈，最後在客人腳邊睡著了。`, `${pet}今天特別黏人，一直跟在我後面走。`, `${pet}趴在門口曬太陽，客人都要繞路走。`]);
  add(f.ripe, 26, '🌱', ['菜園裡有東西成熟了，明天就摘來用。', '去菜園澆水，發現又多了幾顆熟透的，好有成就感。']);
  add(true, 10, '☕', ['平平淡淡的一天，不過咖啡香還是很好聞。', '打烊後給自己沖了一杯，安安靜靜地喝完。', '最後一位客人離開後，店裡只剩下時鐘的聲音。', '關燈前回頭看了一眼，還是好喜歡這間店。']);
  add(f.tomorrow, 78, '📅', [`明天是個大日子：${f.tomorrow}。今晚大概睡不著了。`]);

  notes.sort((a, b) => b.weight - a.weight);
  const opening = festival ? choose(FESTIVAL_LINES[festival], 0) : dayOfSeason(f.day) === 1 && f.day > 1 ? SEASON_LINES[season] : choose(WEATHER_LINES[weather], 0);
  const top = notes.slice(0, LINES - 1);
  // 故事一章比較長，那天就少寫一句
  if (top[0] && top[0].text.length > 34) top.length = 1;
  const head = top.find((n) => n.title);
  const title = f.day === 1 ? '開店第一天' : (head?.title ?? (festival ? FESTIVALS[festival].name : undefined));
  const main = head ?? (festival ? undefined : top[0]);
  const lines = f.day === 1 ? ['終於開店了！門打開的那一刻，手心都是汗。', f.served > 0 ? `第一天招待了 ${f.served} 位客人，希望他們明天還會再來。` : '第一天手忙腳亂，還沒招待到客人。明天一定會更順。'] : [opening, ...top.map((n) => n.text)];
  return { day: f.day, icon: f.day === 1 ? '🎀' : festival && !head ? FESTIVALS[festival].icon : (main?.icon ?? '☕'), ...(title && { title }), lines, shop };
}

/** 打烊後又發生了大事（擴建、搬家、新寵物、比賽得獎）：在最近那頁補一句 */
export function addLine(pages: readonly DiaryPage[], line: string, shop: DiaryPage['shop'], title?: string): DiaryPage[] {
  const [page, ...rest] = pages;
  if (!page || page.lines.length >= MOST_LINES || page.lines.includes(line)) return [...pages];
  return [{ ...page, lines: [...page.lines, line], shop, ...(title && !page.title && { title }) }, ...rest];
}

/** 新的一頁放最前面；太舊的丟掉，但第一頁永遠留著 */
export function addPage(pages: readonly DiaryPage[], page: DiaryPage): DiaryPage[] {
  const all = [page, ...pages.filter((p) => p.day !== page.day)];
  return all.length <= KEEP_PAGES ? all : [...all.slice(0, KEEP_PAGES - 1), all.at(-1)!];
}

export function checkPages(saved: unknown): DiaryPage[] {
  if (!Array.isArray(saved)) return [];
  const count = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0;
  return saved
    .filter((p: Partial<DiaryPage> | null) => p && count(p.day) && typeof p.icon === 'string' && Array.isArray(p.lines) && p.lines.length > 0 && p.lines.every((l) => typeof l === 'string'))
    .slice(0, KEEP_PAGES)
    .map((p: DiaryPage) => {
      const s = (p.shop ?? {}) as Partial<DiaryPage['shop']>;
      const n = (v: unknown) => (count(v) ? v : 0);
      return {
        day: p.day,
        icon: p.icon.slice(0, 12),
        ...(typeof p.title === 'string' && { title: p.title.slice(0, 20) }),
        lines: p.lines.slice(0, MOST_LINES).map((l) => l.slice(0, 90)),
        shop: { level: n(s.level), place: typeof s.place === 'string' ? s.place.slice(0, 20) : 'city', pets: n(s.pets), served: n(s.served), friends: n(s.friends) },
      };
    });
}
