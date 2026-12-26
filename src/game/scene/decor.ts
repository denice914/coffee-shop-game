// 店面的裝潢：牆、地板、窗戶、吧台、燈、角落和外觀。每一款都是自己的外形，不是換顏色。
// 新增裝潢：照 Decor 寫一個檔案，加進 room.ts 的 STYLE_DECORS，再到 decors.ts（目錄）填名稱和價格。
import { COUNTER_HEIGHT, COUNTER_Y, DOOR, WALL, type Layout, type Station } from '../layout.ts';
import type { Ground } from './ground.ts';
import { Shape, type Vec } from './shape.ts';
import type { Surface } from './surfaces.ts';
import type { ExtraWindow } from './windows.ts';

/** 窗戶的形狀；square 是整面的方窗 */
export type WindowForm = 'square' | 'round' | 'arch' | 'heart' | ExtraWindow;

export interface Decor {
  window: WindowForm;
  /** 地板有多亮、縫有多深 */
  ground: Ground;
  /** 畫地板；單位和店內座標一樣 */
  floor(ctx: CanvasRenderingContext2D, width: number, depth: number): void;
  /** 後牆和左牆，包括牆腳、牆頂、門框；glow 是晚上會亮的零件 */
  walls(s: Shape, glow: Shape, layout: Layout): void;
  /** 窗框；x 是窗戶中心，窗景是另外貼上去的圖 */
  frame(s: Shape, glow: Shape, x: number): void;
  /** 飲品吧台後面的造型牆 */
  backdrop(s: Shape, glow: Shape, station: Station): void;
  drinkBar(s: Shape, glow: Shape, station: Station): void;
  dessertBar(s: Shape, glow: Shape, station: Station): void;
  /** 壁燈；原點在牆面上，正面朝 +z */
  lamp(s: Shape, glow: Shape): void;
  /** 左後方角落的大擺設，範圍大約 1.6 × 2；ember 是會發紅光的火 */
  corner(s: Shape, glow: Shape, ember: Shape): void;
  /** 掛飾、植物、垃圾桶、招牌和店面前緣 */
  extras(s: Shape, glow: Shape, layout: Layout): void;
}

/** 左牆在廚房角落和用餐區中間的那一小段，掛東西的中心；各款的東西大約 1.3 公尺寬 */
export const NOOK = 2.56;

export const DOOR_FROM = DOOR.y - 0.75;
export const DOOR_TO = DOOR.y + 0.75;

/** 每隔 step 放一個；從 from 開始，不超過 to。 */
export function along(from: number, to: number, step: number, place: (at: number, i: number) => void): void {
  const count = Math.max(1, Math.round((to - from) / step));
  for (let i = 0; i < count; i++) place(from + ((i + 0.5) * (to - from)) / count, i);
}

/** 後牆和左牆的牆身，門口留空 */
export function shell(s: Shape, { width, depth }: Layout, back: string, side: string, surface: Surface = 'plaster'): void {
  s.box(width + 0.5, WALL, 0.25, back, { at: [width / 2, 0, -0.125] }, 0.02);
  s.box(0.25, WALL, DOOR_FROM, side, { at: [-0.125, 0, DOOR_FROM / 2] }, 0.02);
  s.box(0.25, WALL, depth - DOOR_TO, side, { at: [-0.125, 0, (DOOR_TO + depth) / 2] }, 0.02).as(surface, 3);
  s.box(0.25, 0.7, 1.5, side, { at: [-0.125, WALL - 0.7, DOOR.y] }, 0.02);
}

/** 左牆上能貼東西的兩段：門的後面和前面 */
export const sideRuns = ({ depth }: Layout): [number, number][] => [[0, DOOR_FROM], [DOOR_TO, depth]];

/** 寫著今日推薦的黑板，後面的框 */
export const boardFrame = (s: Shape, color: string, radius = 0.04) => s.box(2.28, 1.22, 0.07, color, { at: [3.75, 1.2, 0.14] }, radius);

/** 吧台右邊的兩層杯架 */
export function cups(s: Shape, shelf: string, colors: readonly string[]): void {
  for (const y of [1.62, 2.12]) s.box(1.3, 0.06, 0.28, shelf, { at: [5.85, y, 0.27] }, 0.02);
  for (let i = 0; i < 5; i++) {
    const x = 5.35 + i * 0.25;
    s.tube(0.085, 0.06, 0.14, colors[i % colors.length]!, { at: [x, 1.68, 0.28] }, 12);
    s.tube(0.07, 0.07, 0.2, colors[(i + 2) % colors.length]!, { at: [x, 2.18, 0.28] }, 12);
  }
}

/** 吧台的底座和檯面；正面的裝飾由各款自己加，正面的位置是 FRONT。 */
export function counterBody(s: Shape, { left, right }: Pick<Station, 'left' | 'right'>, body: string, foot: string, top: string, surface?: Surface): void {
  const [w, x, h] = [right - left, (left + right) / 2, COUNTER_HEIGHT];
  s.box(w, 0.12, 0.8, foot, { at: [x, 0, COUNTER_Y] }, 0.02).box(w, h - 0.2, 0.86, body, { at: [x, 0.1, COUNTER_Y] }, 0.06);
  if (surface) s.as(surface);
  s.box(w + 0.16, 0.1, 1.04, top, { at: [x, h - 0.1, COUNTER_Y] }, 0.04).as('polish');
}

export const FRONT = COUNTER_Y + 0.43;

/** 面向 +z 的圓片 */
export const coin = (s: Shape, r: number, depth: number, color: string, at: Vec, segments = 20) => s.tube(r, r, depth, color, { at, rot: [Math.PI / 2, 0, 0] }, segments);

export const hex = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void => {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) ctx.lineTo(x + Math.cos((i * Math.PI) / 3) * r, y + Math.sin((i * Math.PI) / 3) * r);
  ctx.closePath();
};

export const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

/** 固定的亂數，同一個 i 每次都一樣 */
export const noise = (i: number): number => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
