// 咖啡豆的產地和品種。晚上挑一款當「今天的豆子」，有咖啡的飲品都用它烘、用它煮。
// 每款風味不同、加成不同；有些咖啡控客人會指定要喝哪一款，剛好有就很開心。
import { NEEDS } from './kitchen.ts';
import type { ItemId } from './menu.ts';

export interface BeanEffect {
  /** 咖啡飲品的售價、小費倍數 */
  price: number;
  tip: number;
  /** 點咖啡的客人的耐心倍數 */
  patience: number;
  /** 熟客上門機會的倍數 */
  regular: number;
  /** 客人留評論機會的倍數 */
  review: number;
}

export interface Bean {
  name: string;
  /** 產地 */
  place: string;
  icon: string;
  /** 風味 */
  flavor: string;
  /** 買下的價格；0 是開店就有 */
  price: number;
  effect: Partial<BeanEffect>;
  /** 加成的說明 */
  about: string;
}

export const BEANS = {
  brazil: { name: '巴西', place: '巴西・喜拉朵高原', icon: '🌰', flavor: '堅果和可可香，順口好入口', price: 0, effect: {}, about: '入門的招牌豆，沒有特別加成' },
  colombia: { name: '哥倫比亞', place: '哥倫比亞・薇拉', icon: '🍯', flavor: '焦糖甜感，口感圓潤', price: 600, effect: { tip: 1.15 }, about: '喝完心情好，咖啡的小費 +15%' },
  mandheling: { name: '曼特寧', place: '印尼・蘇門答臘', icon: '🌿', flavor: '厚重的草本和黑巧克力', price: 800, effect: { patience: 1.15 }, about: '濃郁耐喝，點咖啡的客人耐心 +15%' },
  ethiopia: { name: '耶加雪菲', place: '衣索比亞', icon: '🌸', flavor: '茉莉花香和莓果的酸甜', price: 1000, effect: { price: 1.1 }, about: '香氣迷人，咖啡飲品售價 +10%' },
  kenya: { name: '肯亞', place: '肯亞・涅里', icon: '🍒', flavor: '明亮的黑醋栗果酸', price: 1200, effect: { regular: 1.4 }, about: '熟客最愛的味道，熟客更常來' },
  alishan: { name: '阿里山', place: '台灣・嘉義', icon: '⛰️', flavor: '蜂蜜和烏龍茶一樣的清甜', price: 1500, effect: { review: 1.5 }, about: '在地好味道，客人更常留評論' },
  blueMountain: { name: '藍山', place: '牙買加', icon: '🏔️', flavor: '乾淨平衡，幾乎不苦', price: 2500, effect: { price: 1.25 }, about: '高級豆，咖啡飲品售價 +25%' },
  geisha: { name: '藝伎', place: '巴拿馬', icon: '🦚', flavor: '柑橘、佛手柑和花香', price: 4000, effect: { price: 1.35, tip: 1.15 }, about: '夢幻逸品，咖啡售價 +35%、小費 +15%' },
} satisfies Record<string, Bean>;

export type BeanId = keyof typeof BEANS;
export const BEAN_IDS = Object.keys(BEANS) as BeanId[];
export const FIRST_BEAN: BeanId = 'brazil';

const PLAIN: BeanEffect = { price: 1, tip: 1, patience: 1, regular: 1, review: 1 };
export const beanEffect = (id: BeanId): BeanEffect => ({ ...PLAIN, ...BEANS[id].effect });

/** 用到咖啡粉的就是咖啡飲品 */
export const isCoffee = (item: ItemId): boolean => (NEEDS[item].ground ?? 0) > 0;

// ---------- 咖啡控客人 ----------

/** 點咖啡的一般客人裡，有多少是會指定豆子的咖啡控 */
export const FAN_CHANCE = 0.4;
/** 剛好有他要的豆子：多給這麼多成的小費 */
export const FAN_TIP = 0.3;
/** 沒有他要的豆子：留下「可惜」評論的機會 */
export const FAN_MISS_REVIEW = 0.45;

// ---------- 圖鑑 ----------

/** 用同一款豆子煮滿這些杯，送一筆獎勵 */
export const CUP_GOALS: { cups: number; reward: number }[] = [
  { cups: 30, reward: 150 },
  { cups: 100, reward: 400 },
  { cups: 300, reward: 1000 },
];

/** 杯數從 before 變成 after，跨過了哪些目標 */
export const goalsPassed = (before: number, after: number) => CUP_GOALS.filter((g) => before < g.cups && after >= g.cups);
