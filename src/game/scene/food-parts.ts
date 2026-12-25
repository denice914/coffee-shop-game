// 做升級餐點共用的零件：盤子、托盤、高腳架、鮮奶油、水果片……。飲料在 food-fancy.ts，甜點在 food-fancy-sweets.ts。
import { Shape, type Vec } from './shape.ts';
import { around, lathe, type Profile } from './tailor.ts';

/** 杯子上貼圖案的位置：離地多高、那裡的杯身半徑、圖案大小 */
export interface Badge {
  y: number;
  r: number;
  size: number;
}
export interface Dish {
  make: () => Shape;
  badge?: Badge;
}

export const WHITE = '#ffffff';
export const GOLD = '#f2b632';
export const WOOD = '#c98d54';
export const BROWN = '#5a2a14';
export const RED = '#ff2d4f';
export const LEAF = '#3fbf4f';
const O: Vec = [0, 0, 0];

/** 轉一圈的形狀 */
export const turn = (s: Shape, profile: Profile, color: string, at: Vec = O): Shape => lathe(s, profile, color, 1, at);

/** 花瓣邊的盤子 */
export function petals(color: string, rim: string, r = 0.2, count = 10): Shape {
  const s = new Shape().tube(r * 0.86, r * 0.6, 0.022, color, {}, 20);
  around(count, (a) => s.ball(r * 0.2, 0.012, r * 0.2, rim, { at: [Math.sin(a) * r * 0.86, 0.018, Math.cos(a) * r * 0.86] }, 8));
  return s.ware();
}

/** 高腳蛋糕架；h 是檯面高度 */
export function stand(color: string, rim: string, h = 0.1, r = 0.19): Shape {
  const s = turn(new Shape(), [[r * 0.58, 0], [r * 0.53, 0.014], [0.035, 0.03], [0.026, h * 0.55], [0.045, h - 0.02], [r, h - 0.012], [r, h], [0.001, h]], color);
  around(14, (a) => s.ball(r * 0.095, 0.022, r * 0.095, rim, { at: [Math.sin(a) * r, h - 0.012, Math.cos(a) * r] }, 6));
  return s.ware();
}

/** 兩邊有把手的托盤 */
export function tray(w: number, d: number, color = WOOD): Shape {
  const edge = '#a86f3b';
  const s = new Shape().box(w, 0.02, d, color, {}, 0.008).box(w, 0.018, 0.014, edge, { at: [0, 0.014, d / 2 - 0.007] }, 0).box(w, 0.018, 0.014, edge, { at: [0, 0.014, 0.007 - d / 2] }, 0);
  for (const side of [-1, 1]) s.ring(0.032, 0.008, edge, { at: [side * (w / 2), 0.02, 0], rot: [0, Math.PI / 2, 0] }, Math.PI);
  return s.ware();
}

export function berry(s: Shape, x: number, y: number, z: number, size = 1): Shape {
  s.ball(0.045 * size, 0.04 * size, 0.045 * size, RED, { at: [x, y + 0.012 * size, z] }, 12).tube(0.0435 * size, 0.013 * size, 0.055 * size, RED, { at: [x, y - 0.053 * size, z] }, 12);
  for (let i = 0; i < 6; i++) s.ball(0.0035 * size, 0.005 * size, 0.0025 * size, '#ffd98a', { at: [x + Math.sin(i * 1.05) * 0.0425 * size, y + (i % 2 ? 0.004 : -0.012) * size, z + Math.cos(i * 1.05) * 0.0425 * size], rot: [0, i * 1.05, 0] }, 5);
  for (let i = 0; i < 5; i++) s.ball(0.009 * size, 0.004 * size, 0.021 * size, LEAF, { at: [x + Math.sin(i * 1.257) * 0.02 * size, y + 0.05 * size, z + Math.cos(i * 1.257) * 0.02 * size], rot: [0.35, i * 1.257, 0] }, 6);
  return s;
}

/** 擠成一圈一圈的鮮奶油，越往上越小 */
export function swirl(s: Shape, y: number, r: number, h: number, color = WHITE, at: [number, number] = [0, 0]): Shape {
  for (let i = 0; i < 4; i++) {
    const k = 1 - i / 4;
    s.ball(r * k + 0.01, h * 0.2, r * k + 0.01, color, { at: [at[0] + Math.sin(i * 1.8) * 0.006, y + h * (0.12 + i * 0.23), at[1] + Math.cos(i * 1.8) * 0.006] }, 10);
  }
  return s.tube(0.001, r * 0.26, h * 0.24, color, { at: [at[0], y + h * 0.86, at[1]] }, 8);
}

export function spoon(s: Shape, at: Vec, turnBy: number, color = GOLD): Shape {
  const one = new Shape().box(0.012, 0.008, 0.13, color, { at: [0, 0, -0.05] }, 0).ball(0.02, 0.008, 0.03, color, { at: [0, 0.005, 0.03] }, 8);
  return s.put(one.ware(), { at, rot: [0, turnBy, 0] });
}

export const straw = (s: Shape, color: string, at: Vec, h = 0.2, lean = -0.2, r = 0.014): Shape => s.tube(r, r, h, color, { at, rot: [0, 0, lean] }, 8).mark(0);

/** 水果切片 */
export const slice = (s: Shape, skin: string, inside: string, at: Vec, rot: Vec = [Math.PI / 2, 0, 0.3], r = 0.062): Shape =>
  s.tube(r, r, 0.02, skin, { at, rot }, 14).tube(r * 0.78, r * 0.78, 0.024, inside, { at, rot }, 14);

export function mint(s: Shape, x: number, y: number, z: number): Shape {
  for (const side of [-1, 1]) s.ball(0.028, 0.008, 0.016, '#4fc46a', { at: [x + side * 0.02, y, z], rot: [0, 0, side * 0.5] }, 7);
  return s;
}

/** 小紙傘 */
export function umbrella(s: Shape, at: Vec, color: string, second: string): Shape {
  const one = new Shape().tube(0.005, 0.005, 0.17, '#e8c48a', { at: [0, -0.13, 0] }, 6).tube(0.004, 0.085, 0.04, color, {}, 10);
  around(5, (a) => one.ball(0.018, 0.006, 0.03, second, { at: [Math.sin(a) * 0.055, 0.016, Math.cos(a) * 0.055], rot: [0.42, a, 0] }, 6));
  return s.put(one, { at, rot: [0.25, 0, -0.45] });
}

export const donut = (s: Shape, at: Vec, size: number, icing: string, rot: Vec = [Math.PI / 2, 0, 0]): Shape =>
  s.ring(0.085 * size, 0.045 * size, '#e2a45a', { at, rot }).ring(0.085 * size, 0.041 * size, icing, { at: [at[0], at[1] + 0.012 * size, at[2]], rot });

/** 彎彎的可頌 */
export function croissant(size = 1): Shape {
  const s = new Shape();
  for (let i = -3; i <= 3; i++) {
    const r = (0.062 - Math.abs(i) * 0.012) * size;
    s.ball(0.034 * size, r, r, i % 2 ? '#d98a35' : '#efab55', { at: [i * 0.04 * size, r, Math.abs(i) ** 1.6 * 0.014 * size - 0.02], rot: [0, -i * 0.25, 0] }, 8);
  }
  return s;
}
