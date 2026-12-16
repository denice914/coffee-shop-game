// 店內座標，單位約等於公尺；x 往右、y 往鏡頭方向。畫面和規則共用。
// 每個擴建等級有一份 Layout；吧台、桌子、牆和鏡頭都從這裡算，新增店型只要加一筆資料。
import type { StationId } from './menu.ts';

export interface Point {
  x: number;
  y: number;
}

export interface Station {
  left: number;
  right: number;
  /** 做好的餐點放在哪些位置 */
  slots: number[];
  /** 製作時站的位置 */
  center: number;
}

export interface Layout {
  width: number;
  depth: number;
  tables: Point[];
  stations: Record<StationId, Station>;
  trash: Point;
  /** 前後兩排座位之間的直走道；只有一排時是 null */
  crossing: number | null;
}

export const WALL = 3;
export const COUNTER_Y = 1.3;
export const COUNTER_HEIGHT = 0.95;
/** 沙發在桌子左邊，客人面向右邊，鏡頭看得到臉。 */
export const SOFA_OFFSET = -1.05;

/** 店員走在吧台和座位之間，客人走在第一排座位前方。 */
const COUNTER_AISLE_Y = 2.3;
const TABLE_AISLE_Y = 3.4;
const GUEST_Y = 6.6;
const FIRST_ROW = 4.75;
const SECOND_ROW = 8.45;

export const DOOR: Point = { x: -0.7, y: GUEST_Y };
export const QUEUE: Point[] = [
  { x: 1, y: 5.4 },
  { x: 1, y: 4.4 },
  { x: 1, y: 3.4 },
];
export const START: Point = { x: 7, y: COUNTER_AISLE_Y };

function station(left: number, count: number): Station {
  return { left, right: left + 2.3 + count, center: left + 1.1, slots: Array.from({ length: count }, (_, i) => left + 2.7 + i) };
}

function layout(width: number, depth: number, rows: number[][], slots: number, crossing: number | null): Layout {
  const drink = station(2.4, slots);
  const dessert = station(drink.right + 0.6, slots);
  return {
    width,
    depth,
    tables: rows.flatMap((xs, row) => xs.map((x) => ({ x, y: row === 0 ? FIRST_ROW : SECOND_ROW }))),
    stations: { drink, dessert },
    trash: { x: dessert.right + 0.9, y: COUNTER_Y },
    crossing,
  };
}

/** 依擴建等級排列：開店的小店，加上三次擴建。 */
export const LAYOUTS: Layout[] = [
  layout(14, 7.5, [[3.7, 6.3, 8.9, 11.5]], 2, null),
  layout(17.6, 7.5, [[3.7, 6.3, 8.9, 11.5, 14.1]], 3, null),
  layout(17.6, 10.2, [[3.7, 6.3, 9.7, 12.3], [3.7, 6.3, 9.7, 12.3]], 3, 7.7),
  layout(19.2, 10.2, [[3.7, 6.3, 8.9, 12.3, 14.9], [3.7, 6.3, 8.9, 12.3, 14.9]], 4, 10.3),
];

export const atTable = (table: Point): Point => ({ x: table.x, y: table.y - 1.35 });
export const atCounter = (x: number): Point => ({ x, y: COUNTER_AISLE_Y });
export const chair = (table: Point): Point => ({ x: table.x + SOFA_OFFSET + 0.08, y: table.y });

/** 店員下一段要走到哪裡：前後排之間要繞到中間的直走道，不穿過沙發。 */
export function nextStep({ crossing }: Layout, from: Point, to: Point): Point {
  if (crossing === null) return to;
  const middle = (TABLE_AISLE_Y + GUEST_Y) / 2;
  const front = from.y > middle;
  if (to.y > middle === front && (from.y <= TABLE_AISLE_Y || from.y >= GUEST_Y)) return to;
  const [near, far] = to.y > middle ? [TABLE_AISLE_Y, GUEST_Y] : [GUEST_Y, TABLE_AISLE_Y];
  return { x: crossing, y: from.x === crossing ? far : near };
}

/** 沙發和桌子之間的縫 */
const GAP = 0.45;

export function pathToSeat(from: Point, table: Point): Point[] {
  const target = chair(table);
  return [
    { x: from.x, y: GUEST_Y },
    { x: target.x + GAP, y: GUEST_Y },
    { x: target.x + GAP, y: target.y },
    target,
  ];
}

export function pathOut(from: Point, seated: boolean): Point[] {
  const x = seated ? from.x + GAP : from.x;
  return [...(seated ? [{ x, y: from.y }] : []), { x, y: GUEST_Y }, DOOR];
}
