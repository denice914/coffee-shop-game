// 每日外送訂單和每週任務。
// 外送：外送員騎車來，停在店外右邊等，做好指定的餐點拿過去，湊齊就拿到報酬。一天最多三張，一張一張來，等多久都沒關係。
// 每週任務：一週換一次，三個目標，各有獎勵，全部完成再多一筆。
import { dayRandom } from './calendar.ts';
import { MENU, menuOf, type ItemId } from './menu.ts';

export interface DeliveryOrder {
  /** 誰訂的 */
  from: string;
  icon: string;
  item: ItemId;
  count: number;
  /** 湊齊後拿到的金幣 */
  reward: number;
  /** 開店後第幾秒來 */
  at: number;
}

const CLIENTS = [
  { from: '隔壁辦公室', icon: '🏢' },
  { from: '對面的書店', icon: '📚' },
  { from: '巷口的花店', icon: '💐' },
  { from: '附近的小學', icon: '🏫' },
  { from: '樓上的健身房', icon: '🏋️' },
  { from: '街角的診所', icon: '🏥' },
];

/** 從第幾天開始有外送；報酬是售價的幾倍 */
export const ORDERS_FROM = 3;
const ORDER_PAY = 1.6;

/** 一天最多幾張，和從第幾天開始才有那麼多 */
const MOST_FROM = [ORDERS_FROM, 6, 12];
/** 每一張大約開店後第幾秒來 */
const ORDER_TIMES = [18, 92, 160];

/** 這一天的外送單，照來的順序；同一天永遠一樣 */
export function ordersOf(day: number): DeliveryOrder[] {
  const most = MOST_FROM.filter((from) => day >= from).length;
  if (most === 0) return [];
  // 有時候少一張，不會每天都一樣
  const total = Math.max(1, most - Number(dayRandom(day, 10) < 0.4));
  const menu = [...menuOf(day)];
  const clients = [...CLIENTS];
  const take = <T>(list: T[], salt: number): T => list.splice(Math.floor(dayRandom(day, salt) * list.length), 1)[0]!;
  return Array.from({ length: total }, (_, i) => {
    const client = take(clients, 7 + i * 20);
    const item = take(menu, 8 + i * 20);
    // 張數多的日子每張少一點，一整天要做的份數和以前差不多
    const count = (total === 1 ? 2 : 1) + Math.floor(dayRandom(day, 9 + i * 20) * (total === 3 ? 2 : 3));
    return { ...client, item, count, reward: Math.round((MENU[item].price * count * ORDER_PAY) / 10) * 10, at: ORDER_TIMES[i]! + Math.round(dayRandom(day, 11 + i * 20) * 16) };
  });
}

// ---------- 每週任務 ----------

/** 一週累計的數字 */
export interface WeekTally {
  served: number;
  arts: number;
  sold: number;
  regulars: number;
  prepped: number;
  orders: number;
  /** 沒有客人氣走的日子 */
  calm: number;
  /** 營收 */
  income: number;
}

export const WEEK_KEYS = ['served', 'arts', 'sold', 'regulars', 'prepped', 'orders', 'calm', 'income'] as const satisfies readonly (keyof WeekTally)[];
export const newWeekTally = (): WeekTally => ({ served: 0, arts: 0, sold: 0, regulars: 0, prepped: 0, orders: 0, calm: 0, income: 0 });

export const WEEK_DAYS = 7;
export const weekOf = (day: number): number => Math.floor((day - 1) / WEEK_DAYS);

export interface Task {
  icon: string;
  text: (n: number) => string;
  measure: keyof WeekTally;
  /** 第幾週的目標：基本數量加上每週多一點，有上限 */
  base: number;
  grow: number;
  most: number;
  /** 每個單位給多少金幣 */
  pay: number;
}

export const TASKS = {
  serve: { icon: '😊', text: (n) => `服務 ${n} 位客人`, measure: 'served', base: 40, grow: 10, most: 120, pay: 5 },
  art: { icon: '🎨', text: (n) => `拉花或擺盤「完美」${n} 次`, measure: 'arts', base: 15, grow: 5, most: 60, pay: 12 },
  sell: { icon: '🛍️', text: (n) => `賣出 ${n} 件貨架商品`, measure: 'sold', base: 8, grow: 4, most: 40, pay: 20 },
  regular: { icon: '💕', text: (n) => `招待熟客 ${n} 次`, measure: 'regulars', base: 4, grow: 2, most: 15, pay: 40 },
  prep: { icon: '🫘', text: (n) => `備料 ${n} 批`, measure: 'prepped', base: 12, grow: 4, most: 50, pay: 10 },
  deliver: { icon: '🛵', text: (n) => `完成 ${n} 張外送單`, measure: 'orders', base: 4, grow: 2, most: 12, pay: 40 },
  calm: { icon: '💯', text: (n) => `${n} 天沒有客人生氣離開`, measure: 'calm', base: 2, grow: 1, most: 5, pay: 80 },
  income: { icon: '💰', text: (n) => `一週營收 ${n} 金幣`, measure: 'income', base: 5000, grow: 1500, most: 30000, pay: 0.06 },
} satisfies Record<string, Task>;

export type TaskId = keyof typeof TASKS;
export const TASK_IDS = Object.keys(TASKS) as TaskId[];
/** 三個都完成再多給 */
export const WEEK_BONUS = 300;

export interface WeekTask {
  id: TaskId;
  count: number;
  reward: number;
}

/** 這一週的三個任務；第一週不排要貨架或外送的 */
export function tasksOf(week: number): WeekTask[] {
  const pool = TASK_IDS.filter((id) => week > 0 || (id !== 'sell' && id !== 'deliver' && id !== 'regular'));
  const picked: TaskId[] = [];
  for (let salt = 0; picked.length < 3 && salt < 50; salt++) {
    const id = pool[Math.floor(dayRandom(week + 1000, salt) * pool.length)]!;
    if (!picked.includes(id)) picked.push(id);
  }
  return picked.map((id) => {
    const { base, grow, most, pay } = TASKS[id];
    const count = Math.min(most, base + grow * week);
    return { id, count, reward: Math.max(50, Math.round((count * pay) / 10) * 10) };
  });
}
