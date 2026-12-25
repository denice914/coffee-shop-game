// 店的星等：從新開的小店一路升到六星。目標都是平常玩就會累積的，不限時、升了不會掉；
// 每升一階，店裡店外就多一樣看得到的東西（模型在 scene/honours.ts）。
import { fameOfRatings, type Rating } from './reviews.ts';
import { heartsOf } from './guests.ts';
import { nookKinds } from './nooks.ts';
import { LEVELS, comfortStars, layoutOf, type Shop } from './shop.ts';
import { tierOf } from './tiers.ts';
import type { Tally } from './trophies.ts';

/** 算星等需要的存檔內容 */
export interface Standing {
  served: number;
  shop: Shop;
  record: Tally;
  ratings: readonly Rating[];
  friends: Partial<Record<string, number>>;
  dishes: Partial<Record<string, number>>;
  places: readonly string[];
  decors: readonly string[];
}

const MEASURES = {
  served: { have: (s: Standing) => s.served, text: (n: number) => `服務 ${n} 位客人` },
  level: { have: (s: Standing) => s.shop.level, text: (n: number) => `擴建成「${LEVELS[n]!.name}」` },
  stars: { have: (s: Standing) => comfortStars(s.shop), text: (n: number) => `舒適度 ${n} 顆星` },
  nooks: { have: (s: Standing) => nookKinds(layoutOf(s.shop)).length, text: (n: number) => `座位特色 ${n} 種` },
  wishes: { have: (s: Standing) => s.record.wishes, text: (n: number) => `實現 ${n} 個小願望` },
  cozy: { have: (s: Standing) => s.record.cozy, text: (n: number) => `${n} 位坐到喜歡的位子` },
  fame: { have: (s: Standing) => (s.ratings.length > 0 ? fameOfRatings(s.ratings) : 0), text: (n: number) => `口碑 ${n} 顆星` },
  hearts: { have: (s: Standing) => Object.values(s.friends).filter((points) => heartsOf(points ?? 0) >= 3).length, text: (n: number) => `${n} 位熟客到 3 顆心` },
  tiers: { have: (s: Standing) => Object.values(s.dishes).filter((sold) => tierOf(sold ?? 0) >= 2).length, text: (n: number) => `${n} 道餐點升級擺盤` },
  decors: { have: (s: Standing) => new Set([...s.places, ...s.decors]).size, text: (n: number) => `擁有 ${n} 款裝潢` },
} satisfies Record<string, { have: (s: Standing) => number; text: (n: number) => string }>;

type Measure = keyof typeof MEASURES;

export interface Rank {
  name: string;
  goals: [Measure, number][];
  gift: number;
  /** 升上來以後店裡多了什麼 */
  change: string;
}

/** 第 i 個是升上 i + 1 星 */
export const RANKS: Rank[] = [
  { name: '街坊愛店', goals: [['served', 40], ['nooks', 5], ['wishes', 5]], gift: 300, change: '招牌上亮起第一顆星，門口鋪上迎賓圓墊' },
  { name: '人氣小館', goals: [['served', 150], ['level', 1], ['stars', 1], ['cozy', 20]], gift: 600, change: '牆頭爬滿花藤和小燈串，門邊點起兩盞壁燈' },
  { name: '城市名店', goals: [['served', 400], ['nooks', 8], ['wishes', 30], ['hearts', 2]], gift: 1200, change: '從門口鋪一條長地毯到吧台，吧台繫上緞帶' },
  { name: '夢幻名店', goals: [['served', 900], ['level', 2], ['fame', 4], ['tiers', 6]], gift: 2200, change: '牆上掛起長旗，店門口圍了一圈花圃和路燈' },
  { name: '傳說咖啡館', goals: [['served', 1800], ['stars', 3], ['cozy', 300], ['decors', 3]], gift: 3800, change: '牆頭立起會轉的黃金咖啡杯，店外多一座噴水池' },
  { name: '星光殿堂', goals: [['served', 3500], ['nooks', 11], ['wishes', 200], ['hearts', 6]], gift: 6000, change: '招牌戴上皇冠，屋頂飄著一圈會發光的星星' },
];

/** 每一顆星，小費多幾成 */
export const RANK_TIP = 0.02;
export const isRank = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1 && (value as number) <= RANKS.length;

export interface Step {
  text: string;
  have: number;
  need: number;
  done: boolean;
}

/** 升上第 rank 星的每個條件現在做到哪 */
export const stepsTo = (rank: number, s: Standing): Step[] =>
  RANKS[rank - 1]!.goals.map(([measure, need]) => {
    const have = MEASURES[measure].have(s);
    return { text: MEASURES[measure].text(need), have, need, done: have >= need };
  });

export const rankOf = (shop: Shop): number => shop.rank ?? 0;
/** 現在可不可以升星 */
export const canRise = (s: Standing): boolean => rankOf(s.shop) < RANKS.length && stepsTo(rankOf(s.shop) + 1, s).every((step) => step.done);
