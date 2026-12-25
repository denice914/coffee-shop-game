// 成就：達成目標就能領金幣。進度大多從存檔算出來，其餘的記在 save.record。
import { nookKinds } from './nooks.ts';
import { comfortStars, layoutOf, LEVELS, type Shop } from './shop.ts';

/** 存檔裡另外記的累計數字 */
export interface Tally {
  /** 自己親手做的餐點 */
  made: number;
  /** 收進庫存的備料批數 */
  prepped: number;
  /** 拉花或擺盤拿到「完美」的次數 */
  arts: number;
  /** 沒有客人氣走、又服務了 8 位以上的日子 */
  perfect: number;
  /** 累計小費 */
  tips: number;
  /** 單日最高營收 */
  best: number;
  /** 實現的小願望、坐到喜歡位子的客人、處理好的突發事件 */
  wishes: number;
  cozy: number;
  fixed: number;
}

export const RECORD_KEYS = ['made', 'prepped', 'arts', 'perfect', 'tips', 'best', 'wishes', 'cozy', 'fixed'] as const satisfies readonly (keyof Tally)[];
export const newTally = (): Tally => ({ made: 0, prepped: 0, arts: 0, perfect: 0, tips: 0, best: 0, wishes: 0, cozy: 0, fixed: 0 });

/** 算進度需要的存檔內容 */
export interface Progress {
  day: number;
  served: number;
  sold: number;
  shop: Shop;
  places: readonly string[];
  decors: readonly string[];
  owned: readonly string[];
  petHome: readonly string[];
  record: Tally;
}

type Measure = keyof Tally | 'served' | 'days' | 'sold' | 'level' | 'stars' | 'decors' | 'pets' | 'furniture' | 'outfits' | 'nooks';

export interface Trophy {
  icon: string;
  name: string;
  measure: Measure;
  count: number;
  reward: number;
}

const t = (icon: string, name: string, measure: Measure, count: number, reward: number): Trophy => ({ icon, name, measure, count, reward });

export const TROPHIES = {
  served10: t('🙂', '第一批熟客', 'served', 10, 50),
  served100: t('😊', '小有名氣', 'served', 100, 200),
  served500: t('😍', '人氣名店', 'served', 500, 600),
  served1500: t('👑', '傳說中的咖啡店', 'served', 1500, 1500),
  days7: t('📅', '開店一週', 'days', 7, 150),
  days30: t('🗓️', '開店一個月', 'days', 30, 800),
  made50: t('☕', '手作新手', 'made', 50, 100),
  made300: t('🧑‍🍳', '手作職人', 'made', 300, 500),
  prepped20: t('🫘', '備料小幫手', 'prepped', 20, 100),
  prepped150: t('🏭', '中央廚房', 'prepped', 150, 500),
  arts10: t('🎨', '拉花入門', 'arts', 10, 150),
  arts100: t('🌟', '拉花大師', 'arts', 100, 800),
  perfect1: t('💯', '完美的一天', 'perfect', 1, 100),
  perfect10: t('🏅', '服務零失誤', 'perfect', 10, 600),
  tips500: t('💝', '小費存錢筒', 'tips', 500, 200),
  tips3000: t('💎', '大家都愛你', 'tips', 3000, 700),
  best1500: t('💰', '大豐收', 'best', 1500, 300),
  sold30: t('🛍️', '雜貨小舖', 'sold', 30, 200),
  level1: t('🔨', '第一次擴建', 'level', 1, 300),
  level3: t('🏰', '旗艦咖啡廳', 'level', LEVELS.length - 1, 1000),
  stars3: t('🛋️', '舒適小窩', 'stars', 3, 300),
  decors3: t('🎀', '裝潢收藏家', 'decors', 3, 400),
  pets2: t('🐾', '毛孩之家', 'pets', 2, 200),
  furniture20: t('🪑', '家具滿屋', 'furniture', 20, 300),
  wishes30: t('💭', '願望實現所', 'wishes', 30, 200),
  wishes150: t('🌠', '有求必應', 'wishes', 150, 700),
  cozy50: t('💺', '懂客人的店', 'cozy', 50, 200),
  nooks9: t('🗺️', '每張桌子都是風景', 'nooks', 9, 500),
  fixed12: t('🧰', '什麼都難不倒', 'fixed', 12, 400),
  outfits6: t('👗', '時尚達人', 'outfits', 6, 300),
} satisfies { [id: string]: Trophy };

export type TrophyId = keyof typeof TROPHIES;
export const TROPHY_IDS = Object.keys(TROPHIES) as TrophyId[];

/** 開局送的服裝不算進「時尚達人」 */
let giftCount = 0;
export const setGiftCount = (n: number): void => {
  giftCount = n;
};

export function measureOf(p: Progress, measure: Measure): number {
  switch (measure) {
    case 'served':
      return p.served;
    case 'days':
      return p.day - 1;
    case 'sold':
      return p.sold;
    case 'level':
      return p.shop.level;
    case 'stars':
      return comfortStars(p.shop);
    case 'decors':
      return new Set([...p.places, ...p.decors]).size;
    case 'pets':
      return (p.shop.pets?.length ?? 0) + p.petHome.length;
    case 'furniture':
      return layoutOf(p.shop).items.filter((i) => !i.away).length;
    case 'nooks':
      return nookKinds(layoutOf(p.shop)).length;
    case 'outfits':
      return Math.max(0, p.owned.length - giftCount);
    default:
      return p.record[measure];
  }
}

export const isDone = (p: Progress, id: TrophyId): boolean => measureOf(p, TROPHIES[id].measure) >= TROPHIES[id].count;

export const TROPHY_TEXT: { [m in Measure]: (n: number) => string } = {
  served: (n) => `累計服務 ${n} 位客人`,
  days: (n) => `營業滿 ${n} 天`,
  sold: (n) => `賣出 ${n} 件貨架商品`,
  level: (n) => `擴建成「${LEVELS[n]!.name}」`,
  stars: (n) => `舒適度 ${n} 顆星`,
  decors: (n) => `擁有 ${n} 款裝潢`,
  pets: (n) => `養 ${n} 隻寵物`,
  furniture: (n) => `店裡擺出 ${n} 件家具`,
  outfits: (n) => `買 ${n} 件服裝或配件`,
  nooks: (n) => `座位湊出 ${n} 種特色`,
  wishes: (n) => `實現 ${n} 個小願望`,
  cozy: (n) => `${n} 位客人坐到喜歡的位子`,
  fixed: (n) => `處理好 ${n} 件突發事件`,
  made: (n) => `親手做 ${n} 份餐點`,
  prepped: (n) => `備料 ${n} 批`,
  arts: (n) => `拉花或擺盤完美 ${n} 次`,
  perfect: (n) => `${n} 天沒有客人生氣離開（至少服務 8 位）`,
  tips: (n) => `累計小費 🪙 ${n}`,
  best: (n) => `單日營收 🪙 ${n}`,
};
