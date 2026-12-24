// 每週比賽：每 7 天打烊後，輪流辦咖啡飲品大賽和甜點評比。挑一道參賽、做拉花或擺盤，
// 三位評審各給 10 分。得獎拿獎金，獎盃擺在店裡，路過的人更願意進來。

import { MENU, isTaught, itemsFor, type ItemId, type StationId } from './menu.ts';
import { BEANS, isCoffee, type BeanId } from './beans.ts';

export const CONTEST_EVERY = 7;
/** 第幾天打烊後有比賽 */
export const isContestDay = (day: number): boolean => day >= CONTEST_EVERY && day % CONTEST_EVERY === 0;
export const nextContestDay = (day: number): number => Math.max(CONTEST_EVERY, Math.ceil(day / CONTEST_EVERY) * CONTEST_EVERY);

export const CONTESTS: Record<StationId, { name: string; icon: string }> = {
  drink: { name: '咖啡飲品大賽', icon: '☕' },
  dessert: { name: '甜點評比', icon: '🍰' },
};
/** 單數週比飲品、雙數週比甜點 */
export const contestKind = (day: number): StationId => (Math.floor(day / CONTEST_EVERY) % 2 === 1 ? 'drink' : 'dessert');

// ---------- 口味主題 ----------

export const FLAVOURS = {
  fruity: { name: '水果風味', icon: '🍓', items: ['fruitTea', 'lemonade', 'berryShake', 'cake', 'pie', 'iceCream', 'fruitTart', 'scone'] },
  milky: { name: '濃濃奶香', icon: '🥛', items: ['matcha', 'latte', 'bubbleTea', 'cappuccino', 'pudding', 'iceCream', 'pancake', 'tiramisu', 'puffTower', 'starMousse'] },
  coffee: { name: '咖啡香', icon: '☕', items: ['americano', 'latte', 'cappuccino', 'mocha', 'macchiato', 'tiramisu'] },
  sweet: { name: '甜蜜蜜', icon: '🍯', items: ['bubbleTea', 'berryShake', 'mocha', 'macchiato', 'pudding', 'donut', 'cupcake', 'iceCream', 'waffle', 'canele', 'macaron', 'puffTower'] },
  baked: { name: '剛出爐', icon: '🥐', items: ['cookie', 'croissant', 'pie', 'waffle', 'pancake', 'cupcake', 'cake', 'scone', 'canele', 'dorayaki', 'fruitTart'] },
  cute: { name: '可愛造型', icon: '🎀', items: ['bubbleTea', 'berryShake', 'donut', 'cupcake', 'iceCream', 'cake', 'macaron', 'dorayaki', 'starMousse'] },
} as const satisfies Record<string, { name: string; icon: string; items: readonly ItemId[] }>;

export type FlavourId = keyof typeof FLAVOURS;
const FLAVOUR_IDS = Object.keys(FLAVOURS) as FlavourId[];
export const hasFlavour = (flavour: FlavourId, item: ItemId): boolean => (FLAVOURS[flavour].items as readonly ItemId[]).includes(item);

/** 這場比賽的主題：看日子挑一個，至少要有一道參賽餐點對得上 */
export function themeOf(day: number, entries: ItemId[]): FlavourId {
  const fits = FLAVOUR_IDS.filter((id) => entries.some((item) => hasFlavour(id, item)));
  const list = fits.length > 0 ? fits : FLAVOUR_IDS;
  return list[Math.floor(day / CONTEST_EVERY) % list.length]!;
}

/** 可以參賽的餐點：這個吧台已經解鎖的，加上跟熟客學會的 */
export const entriesOf = (day: number, learned: readonly ItemId[] = []): ItemId[] => itemsFor(contestKind(day), day, learned);

// ---------- 評分 ----------

export type Place = 'gold' | 'silver' | 'bronze' | 'ribbon';
export const PLACES: Record<Place, { name: string; icon: string; prize: number; min: number; arrival: number }> = {
  gold: { name: '冠軍', icon: '🥇', prize: 1500, min: 26, arrival: 0.03 },
  silver: { name: '亞軍', icon: '🥈', prize: 800, min: 22, arrival: 0.02 },
  bronze: { name: '季軍', icon: '🥉', prize: 400, min: 18, arrival: 0.01 },
  ribbon: { name: '參加獎', icon: '🎗️', prize: 100, min: 0, arrival: 0 },
};
const PLACE_ORDER: Place[] = ['gold', 'silver', 'bronze', 'ribbon'];

export interface Award {
  day: number;
  kind: StationId;
  place: Place;
  item: ItemId;
}
/** 獎盃最多讓客人多幾成 */
export const MOST_AWARD_ARRIVAL = 0.12;
export const awardArrival = (awards: Award[]): number => 1 - Math.min(MOST_AWARD_ARRIVAL, awards.reduce((sum, a) => sum + PLACES[a.place].arrival, 0));
/** 店裡最多擺幾座獎盃（最新的、名次高的優先） */
export const SHOWN_AWARDS = 6;
export const shownAwards = (awards: Award[]): Award[] =>
  [...awards].sort((a, b) => PLACE_ORDER.indexOf(a.place) - PLACE_ORDER.indexOf(b.place) || b.day - a.day).slice(0, SHOWN_AWARDS);

export interface Entry {
  item: ItemId;
  day: number;
  theme: FlavourId;
  bean: BeanId;
  grade: 'perfect' | 'good' | 'miss';
  /** 杯子有沒有印自己的圖案 */
  cup: boolean;
  /** 這道總共賣過幾份 */
  practice: number;
  /** 最近的平均星數（沒有評論是 0） */
  stars: number;
  /** 0～1 的運氣 */
  luck: number;
}

export interface Judge {
  icon: string;
  name: string;
  score: number;
  lines: string[];
  comment: string;
}

const clamp = (n: number) => Math.max(1, Math.min(10, Math.round(n)));

export function judge(entry: Entry): { judges: Judge[]; total: number; place: Place } {
  const { item, theme, bean, grade, cup, practice, stars, luck } = entry;
  const kind = MENU[item].station;
  const all = itemsFor(kind, 999);
  const rank = isTaught(item) ? 1 : all.indexOf(item) / Math.max(1, all.length - 1);
  const themed = hasFlavour(theme, item);
  const beanBonus = isCoffee(item) ? Math.min(3, Math.round(BEANS[bean].price / 1300)) : 0;
  const tasteLines = [`${MENU[item].name}的基本分 ${5 + Math.round(rank * 2)}`, ...(themed ? [`符合主題「${FLAVOURS[theme].name}」+2`] : []), ...(beanBonus > 0 ? [`${BEANS[bean].name}豆 +${beanBonus}`] : [])];
  const taste = clamp(5 + Math.round(rank * 2) + (themed ? 2 : 0) + beanBonus);
  const looksBase = grade === 'perfect' ? 9 : grade === 'good' ? 7 : 4;
  const cupBonus = kind === 'drink' && cup ? 1 : 0;
  const looks = clamp(looksBase + cupBonus);
  const lookLines = [grade === 'perfect' ? '完美的拉花擺盤 9' : grade === 'good' ? '做得不錯 7' : '有點歪掉 4', ...(cupBonus ? ['自己設計的杯子 +1'] : [])];
  const practiced = Math.min(3, Math.floor(practice / 15));
  const famous = stars > 0 ? Math.max(0, Math.min(3, Math.round((stars - 3) * 1.5))) : 0;
  const lucky = luck >= 0.5 ? 1 : 0;
  const crowd = clamp(3 + practiced + famous + lucky);
  const crowdLines = [`基本 3`, ...(practiced > 0 ? [`賣過 ${practice} 份，很熟練 +${practiced}`] : []), ...(famous > 0 ? [`店的口碑好 +${famous}`] : []), ...(lucky ? ['評審剛好很喜歡 +1'] : [])];
  const say = (score: number, good: string, ok: string, bad: string) => (score >= 9 ? good : score >= 6 ? ok : bad);
  const judges: Judge[] = [
    { icon: '👨‍🍳', name: '主廚評審', score: taste, lines: tasteLines, comment: say(taste, '「這個味道，我會記很久。」', '「不錯喝／好吃，很順口。」', '「還可以再多一點特色。」') },
    { icon: '🎨', name: '美感評審', score: looks, lines: lookLines, comment: say(looks, '「漂亮到捨不得吃！」', '「看起來很用心。」', '「下次手可以再穩一點喔。」') },
    { icon: '📣', name: '人氣評審', score: crowd, lines: crowdLines, comment: say(crowd, '「大家都在討論你的店！」', '「有聽過這家，蠻受歡迎的。」', '「多賣幾次、多累積好評吧！」') },
  ];
  const total = taste + looks + crowd;
  const place = PLACE_ORDER.find((p) => total >= PLACES[p].min)!;
  return { judges, total, place };
}

/** 學生和比賽主題用的：甜點和甜的飲料 */
export const isSweet = (item: ItemId): boolean => MENU[item].station === 'dessert' || hasFlavour('sweet', item) || hasFlavour('fruity', item);
