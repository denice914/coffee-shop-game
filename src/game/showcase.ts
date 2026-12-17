// 門口的甜點櫥窗：打烊後挑幾樣甜點擺出去，開店時會用掉一份材料做展示品。
// 擺得越豐富（種類不同、有應景的），路過的人越容易被吸引進來，也比較會點櫥窗裡的甜點。
import { MENU, type ItemId } from './menu.ts';

/** 櫥窗有幾格 */
export const SHOWCASE_SLOTS = 3;
/** 客人點餐時，從櫥窗甜點裡挑的機會 */
export const SHOWCASE_CHANCE = 0.3;

/** 櫥窗的分數：每種不同的甜點 1 分，應景的（天氣、節日推薦）再加 1 分 */
export function showcaseScore(items: readonly ItemId[], likes: readonly ItemId[]): number {
  const kinds = [...new Set(items)];
  return kinds.length + (kinds.some((id) => likes.includes(id)) ? 1 : 0);
}

/** 櫥窗讓來客間隔變短多少：每分少 4% */
export const showcaseArrival = (score: number): number => 1 - score * 0.04;

export function showcaseText(items: readonly ItemId[], likes: readonly ItemId[]): string {
  const score = showcaseScore(items, likes);
  if (score === 0) return '櫥窗是空的';
  const bonus = Math.round((1 / showcaseArrival(score) - 1) * 100);
  return `櫥窗 ${'✨'.repeat(score)}：路過的客人 +${bonus}%`;
}

export const isDessert = (id: ItemId): boolean => MENU[id].station === 'dessert';
