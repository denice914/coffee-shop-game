// 客人吃東西的節奏：什麼時候叉一口、什麼時候送到嘴邊、每一道還剩多少。
// 全部從「還要吃幾秒」算出來，不影響規則，兩支手機看到的也一樣。
import { MENU, type ItemId } from '../menu.ts';
import { eatingTime, type Customer } from '../sim.ts';
import { isHot, isMug } from './food.ts';
import type { Savour } from './savour.ts';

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
  /** 吃了第一口，正在回味；這時候 me（mate）是 null */
  mine: Savour | null;
  theirs: Savour | null;
}

/** 東西剛送來先驚喜一下才開動；最後留一點時間回味 */
const START = 0.8;
/** 熱飲要先吹涼，多花一點時間 */
const BLOW = 1.25;
const REST = 0.35;
/** 一口大約幾秒 */
const BITE_SECONDS = 1.1;
/** 吃完第一口回味幾秒；一次吃兩道的短一點 */
const SAVOUR = { one: 1.7, many: 1.05 };

export const smooth = (from: number, to: number, x: number): number => {
  const k = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

export const howTo = (item: ItemId): Bite['how'] => (MENU[item].station === 'dessert' ? 'eat' : isMug(item) ? 'lift' : 'sip');

/** 一個人照順序吃 lines 這幾道；later 是這一口晚多少開始（兩人分一份時輪流） */
function dine(order: Customer['order'], lines: number[], time: number, seconds: number, eaten: number[], share: number, later = 0): { bite: Bite | null; savour: Savour | null } {
  const slot = seconds / lines.length;
  const pause = lines.length > 1 ? SAVOUR.many : SAVOUR.one;
  let now: Bite | null = null;
  let savour: Savour | null = null;
  lines.forEach((line, i) => {
    const { item } = order[line]!;
    const how = howTo(item);
    const bites = Math.max(2, Math.round((slot - pause) / BITE_SECONDS));
    const one = (slot - pause) / bites;
    const passed = time - i * slot - later * one;
    if (passed <= 0) return;
    const t = passed - one;
    if (t > 0 && t < pause) savour = { item, t, seconds: pause };
    // 回味的時候停在吃完第一口的樣子
    const at = t <= 0 ? passed / one : t < pause ? 1 : (passed - pause) / one;
    const bite = Math.min(bites, Math.floor(at));
    const p = at - bite;
    const gone = bite >= bites ? 1 : (bite + (how === 'eat' ? (p > 0.3 ? 1 : 0) : smooth(0.4, 0.7, p))) / bites;
    eaten[line]! += gone * share;
    if (bite < bites && !(t > 0 && t < pause)) now = { how, item, p, line };
  });
  return { bite: now, savour };
}

export function mealOf(c: Customer): Meal {
  const eaten = c.order.map(() => 0);
  const none = { me: null, mate: null, mine: null, theirs: null };
  if (c.state !== 'eating' || c.order.length === 0) return { eaten, ...none };
  const total = eatingTime(c);
  const first = c.order[0]!.item;
  const start = isHot(first) ? BLOW : START;
  const time = total - c.eating - start;
  const seconds = total - start - REST;
  if (time < 0 && start === BLOW) return { eaten, ...none, mine: { item: first, t: time + start, seconds: start, blow: true } };
  if (time >= seconds) return { eaten: eaten.map(() => 1), ...none };
  const all = c.order.map((_, i) => i);
  // 雙胞胎做一樣的事，不用另外算；一杯熱飲沒辦法兩個人一起端
  const two = c.mate !== undefined && c.mate !== 'twins' && (all.length > 1 || howTo(c.order[0]!.item) !== 'lift');
  const share = (me: ReturnType<typeof dine>, mate?: ReturnType<typeof dine>): Meal => ({ eaten, me: me.bite, mine: me.savour, mate: mate?.bite ?? null, theirs: mate?.savour ?? null });
  if (!two) return share(dine(c.order, all, time, seconds, eaten, 1));
  if (all.length === 1) {
    const me = dine(c.order, all, time, seconds, eaten, 0.5);
    return share(me, dine(c.order, all, time, seconds, eaten, 0.5, 0.5));
  }
  const me = dine(c.order, all.filter((i) => i % 2 === 0), time, seconds, eaten, 1);
  return share(me, dine(c.order, all.filter((i) => i % 2 === 1), time, seconds, eaten, 1, 0.35));
}

/** 嘴巴正在動：剛吃進一口 */
export const chewing = ({ how, p }: Bite): boolean => how === 'eat' && (p > 0.55 || p < 0.2);
/** 杯子離開桌面了 */
export const isLifted = ({ how, p }: Bite): boolean => how === 'lift' && p > 0.27 && p < 0.92;
