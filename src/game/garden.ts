// 店後面的小菜園：自己種咖啡樹、草莓、茶樹這些原料，比進貨便宜。
// 晚上種下、澆水；每營業一天長大一天，成熟後收成進原料庫存。前一晚有澆水的話，收成會多一點。
import type { RawId } from './kitchen.ts';

export interface Crop {
  name: string;
  icon: string;
  /** 收成的原料 */
  gives: RawId;
  /** 要長幾天 */
  days: number;
  /** 沒澆過水時收成幾份 */
  yield: number;
  /** 種子的價錢 */
  seed: number;
}

export const CROPS = {
  coffee: { name: '咖啡樹', icon: '🌳', gives: 'beans', days: 3, yield: 3, seed: 40 },
  strawberry: { name: '草莓', icon: '🍓', gives: 'berry', days: 2, yield: 5, seed: 15 },
  teaBush: { name: '茶樹', icon: '🍃', gives: 'tea', days: 2, yield: 3, seed: 14 },
  lemonTree: { name: '檸檬樹', icon: '🍋', gives: 'lemon', days: 2, yield: 5, seed: 12 },
  orange: { name: '柳橙樹', icon: '🍊', gives: 'fruit', days: 2, yield: 5, seed: 15 },
  apple: { name: '蘋果樹', icon: '🍎', gives: 'apple', days: 3, yield: 5, seed: 15 },
  wheat: { name: '小麥', icon: '🌾', gives: 'flour', days: 2, yield: 5, seed: 15 },
  cacao: { name: '可可樹', icon: '🫘', gives: 'choco', days: 3, yield: 5, seed: 15 },
} satisfies Record<string, Crop>;

export type CropId = keyof typeof CROPS;
export const CROP_IDS = Object.keys(CROPS) as CropId[];

/** 一格菜園：種了什麼、長了幾天、澆過幾次水、今晚澆過了沒 */
export interface Plot {
  crop: CropId;
  age: number;
  water: number;
  watered: boolean;
}

/** 開店就有的菜園格數，和最多能擴到幾格 */
export const FIRST_PLOTS = 3;
export const MOST_PLOTS = 6;
/** 第 n 格（從 0 數）要花多少錢開墾 */
export const plotPrice = (index: number): number => 300 + (index - FIRST_PLOTS) * 250;

/** 每次澆水多收成一份，最多多幾份 */
export const MOST_WATER_BONUS = 2;

export const isRipe = (plot: Plot): boolean => plot.age >= CROPS[plot.crop].days;
export const harvestOf = (plot: Plot): number => CROPS[plot.crop].yield + Math.min(MOST_WATER_BONUS, plot.water);

/** 過了一天：每格長大一天，昨晚有澆水的記下來 */
export function growDay(plots: (Plot | null)[]): (Plot | null)[] {
  return plots.map((plot) => plot && { ...plot, age: plot.age + 1, water: plot.water + (plot.watered && !isRipe(plot) ? 1 : 0), watered: false });
}

/** 還要幾天成熟 */
export const daysLeft = (plot: Plot): number => Math.max(0, CROPS[plot.crop].days - plot.age);

/** 長大的樣子，給畫面看 */
export function stageIcon(plot: Plot): string {
  if (isRipe(plot)) return CROPS[plot.crop].icon;
  return plot.age === 0 ? '🌰' : '🌱';
}
