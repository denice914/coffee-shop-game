// 客人吃東西的節奏：什麼時候叉一口、什麼時候送到嘴邊、每一道還剩多少。
// 全部從「還要吃幾秒」算出來，不影響規則，兩支手機看到的也一樣。
import { MENU, type ItemId } from '../menu.ts';
import { eatingTime, type Customer } from '../sim.ts';
import { isMug } from './food.ts';

/** eat：用叉子吃；lift：端起杯子喝；sip：低頭用吸管喝 */
export interface Bite {
  how: 'eat' | 'lift' | 'sip';
  item: ItemId;
  /** 這一口做到哪裡（0 到 1） */
  p: number;
  line: number;
}
export interface Meal {
  /** 每一道吃掉幾成 */
  eaten: number[];
  me: Bite | null;
  mate: Bite | null;
}

/** 東西剛送來先驚喜一下才開動；最後留一點時間回味 */
const START = 0.8;
const REST = 0.35;
/** 一口大約幾秒 */
const BITE_SECONDS = 1.3;

export const smooth = (from: number, to: number, x: number): number => {
  const k = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

const howTo = (item: ItemId): Bite['how'] => (MENU[item].station === 'dessert' ? 'eat' : isMug(item) ? 'lift' : 'sip');

/** 一個人照順序吃 lines 這幾道；later 是這一口晚多少開始（兩人分一份時輪流） */
function dine(order: Customer['order'], lines: number[], time: number, seconds: number, eaten: number[], share: number, later = 0): Bite | null {
  const slot = seconds / lines.length;
  let now: Bite | null = null;
  lines.forEach((line, i) => {
    const { item } = order[line]!;
    const how = howTo(item);
    const bites = Math.max(2, Math.round(slot / BITE_SECONDS));
    const at = ((time - i * slot) / slot) * bites - later;
    if (at <= 0) return;
    const bite = Math.min(bites, Math.floor(at));
    const p = at - bite;
    const gone = bite >= bites ? 1 : (bite + (how === 'eat' ? (p > 0.3 ? 1 : 0) : smooth(0.4, 0.7, p))) / bites;
    eaten[line]! += gone * share;
    if (bite < bites) now = { how, item, p, line };
  });
  return now;
}

export function mealOf(c: Customer): Meal {
  const eaten = c.order.map(() => 0);
  if (c.state !== 'eating') return { eaten, me: null, mate: null };
  const total = eatingTime(c);
  const time = total - c.eating - START;
  const seconds = total - START - REST;
  if (time >= seconds) return { eaten: eaten.map(() => 1), me: null, mate: null };
  const all = c.order.map((_, i) => i);
  // 雙胞胎做一樣的事，不用另外算；一杯熱飲沒辦法兩個人一起端
  const two = c.mate !== undefined && c.mate !== 'twins' && (all.length > 1 || howTo(c.order[0]!.item) !== 'lift');
  if (!two) return { me: dine(c.order, all, time, seconds, eaten, 1), mate: null, eaten };
  if (all.length === 1) {
    const me = dine(c.order, all, time, seconds, eaten, 0.5);
    return { me, mate: dine(c.order, all, time, seconds, eaten, 0.5, 0.5), eaten };
  }
  const me = dine(c.order, all.filter((i) => i % 2 === 0), time, seconds, eaten, 1);
  return { me, mate: dine(c.order, all.filter((i) => i % 2 === 1), time, seconds, eaten, 1, 0.35), eaten };
}

/** 嘴巴正在動：剛吃進一口 */
export const chewing = ({ how, p }: Bite): boolean => how === 'eat' && (p > 0.55 || p < 0.2);
/** 杯子離開桌面了 */
export const isLifted = ({ how, p }: Bite): boolean => how === 'lift' && p > 0.27 && p < 0.92;
