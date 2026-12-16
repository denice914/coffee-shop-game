// 店內座標，單位約等於公尺；x 往右、y 往鏡頭方向。畫面和規則共用。
import type { StationId } from './menu.ts';

export interface Point {
  x: number;
  y: number;
}

export const ROOM = { width: 14, depth: 7.5, wall: 3 };

/** 店員走在吧台和座位之間，客人走在座位前方，兩邊不會互相穿過。 */
const COUNTER_AISLE_Y = 2.3;
const TABLE_AISLE_Y = 3.4;
const GUEST_Y = 6.6;

export const DOOR: Point = { x: -0.7, y: GUEST_Y };
export const QUEUE: Point[] = [
  { x: 1, y: 5.4 },
  { x: 1, y: 4.4 },
  { x: 1, y: 3.4 },
];

export const TABLES: Point[] = [3.7, 6.3, 8.9, 11.5].map((x) => ({ x, y: 4.75 }));
/** 沙發在桌子左邊，客人面向右邊，鏡頭看得到臉。 */
export const SOFA_OFFSET = -1.05;

export const COUNTER_Y = 1.3;
export const COUNTER_HEIGHT = 0.95;
export const STATIONS: Record<StationId, { left: number; right: number; slots: number[]; center: number }> = {
  drink: { left: 2.4, right: 6.7, slots: [5.1, 6.1], center: 3.5 },
  dessert: { left: 7.3, right: 11.6, slots: [10, 11], center: 8.4 },
};

export const TRASH: Point = { x: 12.5, y: 1.3 };

export const START: Point = { x: 7, y: COUNTER_AISLE_Y };
export const atTable = (seat: number): Point => ({ x: TABLES[seat]!.x, y: TABLE_AISLE_Y });
export const atCounter = (x: number): Point => ({ x, y: COUNTER_AISLE_Y });

export function chair(seat: number): Point {
  const table = TABLES[seat]!;
  return { x: table.x + SOFA_OFFSET + 0.08, y: table.y };
}

/** 沙發和桌子之間的縫 */
const GAP = 0.45;

export function pathToSeat(from: Point, seat: number): Point[] {
  const target = chair(seat);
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
