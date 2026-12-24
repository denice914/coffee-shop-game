// 熟客教的拿手點心：和熟客夠熟（三顆心）以後，開心來過的那天打烊，對方會留下來教一道。
// 全部用店裡原本就有的原料和備料組合，不用買新機器；學會之後每天都在菜單上。
import { REGULARS, favouriteOf, heartsOf, GUEST_IDS, type GuestId } from './guests.ts';
import { canCook } from './kitchen.ts';
import { TAUGHT_IDS, type ItemId } from './menu.ts';

export interface Lesson {
  item: ItemId;
  /** 哪裡來的食譜，手帳上的一句話 */
  origin: string;
  /** 三拍：拿出食譜、一起做、學會了 */
  lines: [string, string, string];
}

export const LESSONS: Record<GuestId, Lesson> = {
  office: {
    item: 'tiramisu',
    origin: '林小姐加班時的救命甜點',
    lines: ['「加班到想哭的那天，就靠這個撐過去的。」林小姐從公事包裡抽出一張食譜。', '咖啡要趁熱、奶油要輕輕抹，她連抹奶油都像在做簡報。', '最後撒上可可粉——「學會了！以後加班，我就來你這裡。」'],
  },
  artist: {
    item: 'macaron',
    origin: '小光照著調色盤調出來的顏色',
    lines: ['「我把調色盤吃掉了！」小光打開素描本，裡面畫滿了圓圓的馬卡龍。', '兩個人像在調顏料，一點一點把蛋白霜調成彩虹。', '一顆顏色一個口味。「比我的畫還漂亮，不公平啦！」'],
  },
  runner: {
    item: 'fruitTart',
    origin: '阿凱每次完賽，媽媽都會烤的塔',
    lines: ['「這是我媽的祕方，跑完步補充體力用的！」阿凱喘著氣衝進來。', '水果切好、一片一片排整齊，他排得比配速還認真。', '「就是這個味道！」阿凱舉起水果塔，像舉起獎盃一樣。'],
  },
  writer: {
    item: 'scone',
    origin: '雪莉小說裡那間茶館的招牌',
    lines: ['「第七章出現的那個司康，其實是我外婆的食譜。」雪莉翻開泛黃的筆記本。', '麵團不能揉太久，要像寫稿一樣，寫到剛剛好就停筆。', '剝開還冒著煙，抹上奶油和草莓。「嗯，這一章可以完稿了。」'],
  },
  catLover: {
    item: 'dorayaki',
    origin: '小鈴家的貓踩了一腳才想到的',
    lines: ['「我家的貓在麵糊上踩了一腳，結果超可愛的！」小鈴笑著拿出照片。', '小火慢慢煎，翻面的時候兩個人都不敢呼吸。', '蓋上肉球印章！「喵～這樣就完成了。」'],
  },
  blogger: {
    item: 'canele',
    origin: '布丁吃遍三十家才寫下來的筆記',
    lines: ['「我吃了三十家的可麗露，這是我的祕密筆記。」布丁壓低了聲音。', '外殼要烤到黑得發亮，裡面還要軟軟的，兩個人蹲在烤箱前面等。', '「喀滋」一聲，布丁的眼睛亮了：「這篇我不寫，留給你！」'],
  },
  astronomer: {
    item: 'starMousse',
    origin: '星博士夜裡觀星時畫的草圖',
    lines: ['「你看，土星其實長得很像慕斯。」星博士攤開一張畫滿圓圈的星圖。', '巧克力淋下去的那一刻，兩個人同時「哇」了一聲。', '「我把這顆星取名叫……嗯，先吃掉再說。」'],
  },
  idol: {
    item: 'puffTower',
    origin: '小葵練舞室裡偷偷慶祝用的',
    lines: ['「每次練完新舞，我們就疊一座泡芙塔慶祝！」小葵踮著腳走進來。', '一顆、兩顆、三顆……焦糖要當膠水，手要比跳舞還穩。', '疊到最高的那顆放上去，沒有倒！「安可！安可！」'],
  },
};

export const teacherOf = (item: ItemId): GuestId => GUEST_IDS.find((id) => LESSONS[id].item === item)!;

/** 要幾顆心才肯教 */
export const LESSON_HEARTS = 3;

/** 今天打烊後誰要來教：今天開心來過、夠熟、還沒教過，而且明天店裡做得出來；一天最多一道 */
export function lessonToday(happy: ReadonlySet<GuestId>, friends: Partial<Record<GuestId, number>>, learned: readonly ItemId[], tomorrow: number): GuestId | null {
  return GUEST_IDS.find((id) => happy.has(id) && !learned.includes(LESSONS[id].item) && heartsOf(friends[id] ?? 0) >= LESSON_HEARTS && canCook(LESSONS[id].item, tomorrow)) ?? null;
}

/** 這位熟客愛吃的：最愛的那一樣，和自己教的那一道 */
export const lovedBy = (guest: GuestId, item: ItemId, menu: readonly ItemId[]): boolean => item === LESSONS[guest].item || item === favouriteOf(guest, menu);

/** 照順序排好、不重複的學會清單；存檔和連線傳來的資料用 */
export const checkLearned = (data: unknown): ItemId[] => TAUGHT_IDS.filter((id) => Array.isArray(data) && data.includes(id));

export const lessonTitle = (guest: GuestId): string => `${REGULARS[guest].name}的拿手點心`;
