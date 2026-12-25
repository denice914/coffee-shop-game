// 做寵物共用的零件：耳朵、鬍鬚、腮紅。每一隻的模型在 pets.ts 和 pets-more.ts。
import type { Shape, Vec } from './shape.ts';

export const INK = '#2b1c22';
export const PINK = '#ff9db5';
export const WHITE = '#ffffff';

/** 穿衣服要量的尺寸：y、z 是位置，r、w、h、len 是粗細和長度 */
export interface Fit {
  /** 頭頂（從頭的原點算）；size 是頭有多寬，0.2 的半寬是 1 */
  top: { y: number; z: number; size: number };
  /** 下巴下面、胸口最前面的一點（從身體算）；r 是脖子多粗，tilt 是項圈前低後高多少，size 是配件多大 */
  neck: { y: number; z: number; r: number; tilt: number; size: number };
  /** 身體中心軸的高度、前後中間、半寬、半高、半長 */
  back: { y: number; z: number; w: number; h: number; len: number };
}

export interface Model {
  fit?: Fit;
  /** 原本就戴著的帽子和項圈：換上別的就先收起來 */
  hat?(s: Shape): void;
  collar?(s: Shape): void;
  body(s: Shape): void;
  /** 頭的原點在 headAt */
  head(s: Shape): void;
  headAt: Vec;
  eyes: { x: number; y: number; z: number; size: number; color?: string };
  /** 腳：左右、前腳和後腳的位置、長度、粗細 */
  leg: { x: number; front: number; back: number; length: number; r: number; color: string; paw: string; pom?: number; /** 只有兩隻腳（鴨子），站在 front 的位置 */ two?: true };
  /** 毛有多蓬：1 是毛茸茸，0.3 是光滑的皮膚或殼 */
  coat?: number;
  tail(s: Shape): void;
  tailAt: Vec;
}

export const SIDES = [-1, 1] as const;

/** 兩頰的腮紅 */
export const blush = (s: Shape, x: number, y: number, z: number) => SIDES.forEach((side) => s.ball(0.035, 0.02, 0.015, PINK, { at: [side * x, y, z], rot: [0, side * 0.6, 0] }, 7));
export const whiskers = (s: Shape, x: number, y: number, z: number) =>
  SIDES.forEach((side) => [-0.02, 0.015].forEach((dy) => s.box(0.13, 0.006, 0.006, WHITE, { at: [side * x, y + dy, z], rot: [0, side * 0.35, side * dy * 8] }, 0.002).mark(0)));

/** 豎起來的三角耳：w 是寬，h 是高，lean 是往外倒多少 */
export function earUp(s: Shape, x: number, y: number, w: number, h: number, lean: number, color: string, round = 0.008): void {
  for (const side of SIDES) {
    s.tube(round, w, h, color, { at: [side * x, y, -0.01], rot: [0, 0, side * -lean], scale: [1, 1, 0.6] }, 12);
    s.tube(round * 0.6, w * 0.6, h * 0.66, PINK, { at: [side * x * 1.01, y + 0.01, -0.01 + w * 0.42], rot: [0.12, 0, side * -lean], scale: [1, 1, 0.4] }, 10);
  }
}
