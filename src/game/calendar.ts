// 季節、天氣和節日：只看第幾天，同一天永遠一樣，雙人時兩支手機也會一致。
// 天氣會改變客人多寡和想點的東西；節日客人更多、消費更高，還有節日推薦餐點。
import type { ItemId } from './menu.ts';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'sunny' | 'cloudy' | 'rain' | 'hot' | 'snow';
export type FestivalId = 'sakura' | 'fireworks' | 'halloween' | 'christmas' | 'lantern' | 'dragonboat' | 'moon' | 'newyear';

/** 一季幾天；四季輪一次是一年 */
export const SEASON_DAYS = 7;
export const YEAR_DAYS = SEASON_DAYS * 4;

export const SEASONS: Record<Season, { name: string; icon: string }> = {
  spring: { name: '春天', icon: '🌱' },
  summer: { name: '夏天', icon: '🌻' },
  autumn: { name: '秋天', icon: '🍁' },
  winter: { name: '冬天', icon: '⛄' },
};
const SEASON_IDS = Object.keys(SEASONS) as Season[];

/** 熱飲、冰飲和暖呼呼的甜點 */
const HOT: ItemId[] = ['americano', 'latte', 'cappuccino', 'mocha', 'macchiato', 'matcha'];
const COLD: ItemId[] = ['fruitTea', 'bubbleTea', 'lemonade', 'berryShake', 'iceCream'];
const WARM: ItemId[] = ['pie', 'waffle', 'pancake', 'croissant'];

export interface WeatherInfo {
  name: string;
  icon: string;
  /** 來客間隔乘上這個數字：小於 1 代表客人比較多 */
  arrival: number;
  likes: ItemId[];
  news: string;
}

export const WEATHERS: Record<Weather, WeatherInfo> = {
  sunny: { name: '晴天', icon: '☀️', arrival: 1, likes: [], news: '天氣很好，適合喝杯咖啡' },
  cloudy: { name: '多雲', icon: '⛅', arrival: 1, likes: [], news: '涼涼的陰天' },
  rain: { name: '下雨', icon: '🌧️', arrival: 1.15, likes: [...HOT, ...WARM], news: '下雨了，客人少一點，熱飲和熱甜點賣得好' },
  hot: { name: '大熱天', icon: '🥵', arrival: 0.9, likes: COLD, news: '好熱！冰飲和冰淇淋特別受歡迎' },
  snow: { name: '下雪', icon: '❄️', arrival: 1.1, likes: ['mocha', 'latte', 'macchiato', 'pancake', 'waffle'], news: '下雪了，大家想喝熱呼呼的' },
};

/** 每季會出現哪些天氣，越多次越常見 */
const CHANCES: Record<Season, Weather[]> = {
  spring: ['sunny', 'sunny', 'cloudy', 'rain'],
  summer: ['sunny', 'hot', 'hot', 'rain'],
  autumn: ['sunny', 'cloudy', 'cloudy', 'rain'],
  winter: ['snow', 'snow', 'cloudy', 'sunny'],
};

export interface FestivalInfo {
  name: string;
  icon: string;
  season: Season;
  /** 單數年還是雙數年過；兩組節日每年輪流 */
  year: 0 | 1;
  /** 這一季的第幾天 */
  on: number;
  likes: ItemId[];
  news: string;
}

export const FESTIVALS: Record<FestivalId, FestivalInfo> = {
  sakura: { name: '櫻花祭', icon: '🌸', season: 'spring', year: 0, on: 5, likes: ['matcha', 'cake', 'berryShake'], news: '櫻花祭！客人變多，抹茶和草莓甜點最搶手' },
  fireworks: { name: '夏日煙火祭', icon: '🎆', season: 'summer', year: 0, on: 5, likes: ['lemonade', 'bubbleTea', 'iceCream'], news: '晚上有煙火！客人變多，冰涼的最好賣' },
  halloween: { name: '萬聖節', icon: '🎃', season: 'autumn', year: 0, on: 5, likes: ['pie', 'mocha', 'cupcake'], news: '萬聖節！客人變多，南瓜色的派和摩卡最受歡迎' },
  christmas: { name: '聖誕節', icon: '🎄', season: 'winter', year: 0, on: 5, likes: ['cookie', 'latte', 'cake'], news: '聖誕快樂！客人變多，餅乾和蛋糕賣得最好' },
  lantern: { name: '元宵燈會', icon: '🏮', season: 'spring', year: 1, on: 5, likes: ['bubbleTea', 'matcha', 'pudding', 'dorayaki'], news: '元宵燈會！整條街掛滿燈籠，圓滾滾的珍珠和布丁最應景' },
  dragonboat: { name: '端午節', icon: '🐲', season: 'summer', year: 1, on: 5, likes: ['fruitTea', 'lemonade', 'croissant', 'scone'], news: '端午節！划完龍舟的客人都來了，清涼的茶和現烤麵包最搶手' },
  moon: { name: '中秋節', icon: '🥮', season: 'autumn', year: 1, on: 5, likes: ['fruitTea', 'pie', 'americano', 'starMousse'], news: '中秋節！大家烤肉賞月，圓圓的派配水果茶剛剛好' },
  newyear: { name: '跨年夜', icon: '🎇', season: 'winter', year: 1, on: 5, likes: ['macchiato', 'berryShake', 'donut', 'puffTower'], news: '跨年夜！大家等著一起倒數，熱鬧的甜點和奶昔賣得最好' },
};
export const FESTIVAL_IDS = Object.keys(FESTIVALS) as FestivalId[];

/** 節日客人多、消費也高 */
export const FESTIVAL_ARRIVAL = 0.82;
export const FESTIVAL_SPENDING = 1.15;
/** 客人點天氣或節日推薦餐點的機會 */
export const LIKE_CHANCE = 0.45;

/** 第幾年，從 0 開始 */
export const yearOf = (day: number): number => Math.floor((day - 1) / YEAR_DAYS);
export const seasonOf = (day: number): Season => SEASON_IDS[Math.floor((day - 1) / SEASON_DAYS) % 4]!;
/** 這一季的第幾天，從 1 開始 */
export const dayOfSeason = (day: number): number => ((day - 1) % SEASON_DAYS) + 1;

export function festivalOf(day: number): FestivalId | null {
  const season = seasonOf(day);
  return FESTIVAL_IDS.find((id) => FESTIVALS[id].season === season && FESTIVALS[id].year === yearOf(day) % 2 && FESTIVALS[id].on === dayOfSeason(day)) ?? null;
}

/** 固定的亂數：同一天永遠一樣 */
export function dayRandom(day: number, salt = 0): number {
  let t = (day * 2654435761 + salt * 40503) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function weatherOf(day: number): Weather {
  // 前兩天在學怎麼開店，天氣都很好；節日也不下雨。
  if (day <= 2 || festivalOf(day)) return seasonOf(day) === 'winter' ? 'snow' : 'sunny';
  const list = CHANCES[seasonOf(day)];
  return list[Math.floor(dayRandom(day, 1) * list.length)]!;
}

export interface DayInfo {
  season: Season;
  weather: Weather;
  festival: FestivalId | null;
  arrival: number;
  spending: number;
  likes: ItemId[];
  news: string;
}

export function dayInfo(day: number): DayInfo {
  const weather = weatherOf(day);
  const festival = festivalOf(day);
  const w = WEATHERS[weather];
  const f = festival ? FESTIVALS[festival] : null;
  return {
    season: seasonOf(day),
    weather,
    festival,
    arrival: w.arrival * (f ? FESTIVAL_ARRIVAL : 1),
    spending: f ? FESTIVAL_SPENDING : 1,
    likes: f ? f.likes : w.likes,
    news: f ? `${f.icon} ${f.news}` : `${w.icon} ${w.news}`,
  };
}

/** 再過幾天是下一個節日 */
export function nextFestival(day: number): { id: FestivalId; days: number } {
  for (let d = day; ; d++) {
    const id = festivalOf(d);
    if (id) return { id, days: d - day };
  }
}
