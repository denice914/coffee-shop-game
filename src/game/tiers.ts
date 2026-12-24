// 餐點升級：同一道賣得夠多就升一級，杯子和擺盤換成更豪華的外形，售價也高一點。
// 級數直接從圖鑑的累計份數算出來，不用另外存。外形在 scene/food.ts 和 scene/food-fancy.ts。
import { ITEM_IDS, type ItemId } from './menu.ts';

export type Tier = 1 | 2 | 3;
export type Tiers = Partial<Record<ItemId, Tier>>;

/** 累計賣出幾份升到第 2、第 3 級 */
export const TIER_GOALS = [15, 60] as const;
export const TIER_NAMES: Record<Tier, string> = { 1: '經典款', 2: '精緻款', 3: '招牌款' };
/** 售價的倍數 */
export const TIER_PRICE: Record<Tier, number> = { 1: 1, 2: 1.05, 3: 1.1 };

export const tierOf = (sold: number): Tier => (sold >= TIER_GOALS[1] ? 3 : sold >= TIER_GOALS[0] ? 2 : 1);

/** 下一級要賣到幾份；已經最高級是 null */
export const nextTierGoal = (sold: number): number | null => TIER_GOALS.find((goal) => sold < goal) ?? null;

/** 升過級的餐點（還在第 1 級的不列） */
export function tiersOf(dishes: Partial<Record<ItemId, number>>): Tiers {
  const tiers: Tiers = {};
  for (const id of ITEM_IDS) {
    const tier = tierOf(dishes[id] ?? 0);
    if (tier > 1) tiers[id] = tier;
  }
  return tiers;
}
