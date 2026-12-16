// 店內座標（邏輯單位），畫面和規則共用。
import type { StationId } from './menu.ts';

export interface Point {
  x: number;
  y: number;
}

export const WORLD = { width: 960, height: 432 };

/** 店員走道在吧台和桌子之間，客人走道在桌子前方，兩邊不會互相穿過。 */
export const STAFF_Y = 240;
const GUEST_Y = 416;

export const DOOR: Point = { x: -30, y: GUEST_Y };
export const QUEUE: Point[] = [
  { x: 66, y: 392 },
  { x: 66, y: 332 },
  { x: 66, y: 272 },
];

export const TABLES: Point[] = [220, 400, 580, 760].map((x) => ({ x, y: 350 }));
export const CHAIR_OFFSET = 56;

export const STATIONS: Record<StationId, { left: number; right: number; slots: number[]; center: number }> = {
  drink: { left: 130, right: 450, slots: [320, 400], center: 215 },
  dessert: { left: 490, right: 810, slots: [680, 760], center: 575 },
};

export const TRASH: Point = { x: 885, y: 190 };

export function chair(seat: number): Point {
  const table = TABLES[seat]!;
  return { x: table.x + CHAIR_OFFSET, y: table.y + 4 };
}

export function pathToSeat(from: Point, seat: number): Point[] {
  const target = chair(seat);
  return [{ x: from.x, y: GUEST_Y }, { x: target.x, y: GUEST_Y }, target];
}

export function pathOut(from: Point): Point[] {
  return [{ x: from.x, y: GUEST_Y }, DOOR];
}
