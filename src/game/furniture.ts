// 家具目錄：名稱、佔地、價格、舒適度和解鎖條件。模型在 scene/room.ts（原本就有的）和 scene/sweets.ts（草莓甜點屋）。
// 新增家具：在 SWEETS 加一筆，再到 sweets.ts 加同名的模型。
import type { Box } from './nav.ts';

/** 店裡原本就有的家具，件數看擴建等級 */
export type BaseKind = 'table' | 'planter' | 'plant' | 'piano' | 'easel' | 'mascot';

export type Category = 'seat' | 'rug' | 'plant' | 'lamp' | 'shelf' | 'toy';

export const CATEGORIES: Record<Category, string> = {
  seat: '🛋️ 座位',
  rug: '🧶 地毯',
  plant: '🌸 植物',
  lamp: '💡 燈飾',
  shelf: '🧁 櫃架',
  toy: '🎠 擺飾',
};

/** 達成目標才能免費領的家具 */
export interface Goal {
  kind: 'served' | 'days' | 'level' | 'stars';
  count: number;
}

export interface Furniture {
  name: string;
  icon: string;
  /** 佔地範圍和走路要繞開的部分，以家具中心為準。[左, 後, 右, 前] */
  box: Box;
  solids: Box[];
  height: number;
  /** 擺出來加多少舒適度 */
  comfort: number;
  /** 客人可以坐，算一張桌子 */
  seat?: true;
  /** 鋪在地上，可以踩過去，上面也能放別的家具 */
  flat?: true;
  /** 有 sale 的才會出現在家具商店 */
  sale?: { category: Category; price: number; goal?: Goal };
}

const TABLE: Pick<Furniture, 'box' | 'solids' | 'height' | 'seat'> = {
  box: [-1.6, -0.95, 0.97, 0.95],
  solids: [[-1.55, -0.92, -0.6, 0.92], [-0.42, -0.65, 0.42, 0.65], [0.49, -0.08, 0.95, 0.38]],
  height: 0.9,
  seat: true,
};

const BASE: Record<BaseKind, Furniture> = {
  table: { name: '座位', icon: '🛋️', ...TABLE, comfort: 0 },
  planter: { name: '花架', icon: '🌷', box: [-0.55, -0.17, 0.55, 0.17], solids: [[-0.55, -0.17, 0.55, 0.17]], height: 0.9, comfort: 1 },
  plant: { name: '盆栽', icon: '🪴', box: [-0.28, -0.28, 0.28, 0.28], solids: [[-0.22, -0.22, 0.22, 0.22]], height: 1, comfort: 1 },
  piano: { name: '鋼琴', icon: '🎹', box: [-1, -0.8, 0.45, 0.8], solids: [[-1, -0.25, -0.5, 0.25], [-0.5, -0.8, 0.45, 0.8]], height: 1.3, comfort: 1 },
  easel: { name: '立牌', icon: '🪧', box: [-0.4, -0.6, 0.4, 0.2], solids: [[-0.4, -0.5, 0.4, 0.15]], height: 1.3, comfort: 1 },
  mascot: { name: '大擺飾', icon: '🧸', box: [-0.65, -0.75, 0.65, 0.95], solids: [[-0.5, -0.6, 0.5, 0.8]], height: 1.4, comfort: 1 },
};

const seat = (name: string, icon: string, price: number, comfort: number, goal?: Goal): Furniture => ({
  name, icon, ...TABLE, comfort, sale: { category: 'seat', price, ...(goal && { goal }) },
});

const rug = (name: string, icon: string, w: number, d: number, price: number, comfort: number): Furniture => ({
  name, icon, box: [-w / 2, -d / 2, w / 2, d / 2], solids: [], height: 0.04, comfort, flat: true, sale: { category: 'rug', price },
});

const thing = (category: Category, name: string, icon: string, [w, d, height]: [number, number, number], price: number, comfort: number, goal?: Goal): Furniture => {
  const box: Box = [-w / 2, -d / 2, w / 2, d / 2];
  return { name, icon, box, solids: [box], height, comfort, sale: { category, price, ...(goal && { goal }) } };
};

/** 第一套風格：草莓甜點屋，共 30 件。 */
const SWEETS = {
  berrySeat: seat('草莓沙發座', '🍓', 900, 10),
  cakeSeat: seat('奶油蛋糕座', '🍰', 1200, 13),
  heartSeat: seat('愛心雙人座', '💗', 0, 16, { kind: 'served', count: 100 }),

  berryRug: rug('草莓地毯', '🍓', 1.9, 2, 180, 4),
  heartRug: rug('愛心地毯', '💗', 2, 1.8, 220, 4),
  cookieRug: rug('餅乾圓毯', '🍪', 1.7, 1.7, 150, 3),
  picnicRug: rug('野餐格紋毯', '🧺', 2.6, 1.8, 260, 5),

  berryPot: thing('plant', '草莓盆栽', '🍓', [0.6, 0.6, 0.8], 160, 4),
  roseStand: thing('plant', '玫瑰花柱', '🌹', [0.6, 0.6, 1.7], 320, 6),
  berryTower: thing('plant', '三層草莓塔', '🪴', [0.8, 0.8, 1.4], 380, 7),
  cherryTree: thing('plant', '室內櫻花樹', '🌸', [0.9, 0.9, 2.3], 0, 12, { kind: 'days', count: 10 }),

  berryLamp: thing('lamp', '草莓立燈', '🍓', [0.55, 0.55, 1.7], 300, 6),
  coneLamp: thing('lamp', '霜淇淋立燈', '🍦', [0.55, 0.55, 1.6], 350, 6),
  candyLamp: thing('lamp', '拐杖糖燈', '🍭', [0.7, 0.45, 1.8], 420, 7),

  jamShelf: thing('shelf', '果醬層架', '🍯', [1.3, 0.5, 1.6], 450, 8),
  cakeCase: thing('shelf', '蛋糕展示櫃', '🍰', [1.4, 0.7, 1.4], 900, 13),
  teaCart: thing('shelf', '下午茶推車', '🫖', [1.1, 0.65, 1.1], 520, 9),
  giftTable: thing('shelf', '禮物小桌', '🎁', [0.9, 0.9, 1.1], 340, 6),
  bookShelf: thing('shelf', '食譜書櫃', '📚', [1.1, 0.5, 1.5], 480, 8),

  jukebox: thing('toy', '點唱機', '🎵', [0.95, 0.65, 1.6], 1100, 15),
  gingerHouse: thing('toy', '薑餅屋', '🏠', [1.2, 1.1, 1.5], 800, 12),
  balloons: thing('toy', '氣球束', '🎈', [0.6, 0.6, 1.9], 140, 3),
  bunny: thing('toy', '兔子玩偶', '🐰', [1, 1, 1.5], 560, 9),
  bigBerry: thing('toy', '巨大草莓', '🍓', [0.9, 0.9, 1.2], 380, 7),
  bigCupcake: thing('toy', '巨大杯子蛋糕', '🧁', [1, 1, 1.5], 700, 11),
  iceSign: thing('toy', '霜淇淋招牌', '🍦', [0.6, 0.5, 1.4], 260, 5),
  trophy: thing('toy', '金咖啡杯獎座', '🏆', [0.7, 0.7, 1.4], 0, 12, { kind: 'stars', count: 3 }),
  cakeTower: thing('toy', '五層大蛋糕', '🎂', [1.1, 1.1, 2], 0, 16, { kind: 'served', count: 300 }),
  fountain: thing('toy', '巧克力噴泉', '🍫', [1.1, 1.1, 1.5], 0, 16, { kind: 'level', count: 2 }),
  carousel: thing('toy', '旋轉木馬', '🎠', [1.7, 1.7, 2.1], 0, 22, { kind: 'served', count: 600 }),
} satisfies Record<string, Furniture>;

export type SweetKind = keyof typeof SWEETS;
export type ItemKind = BaseKind | SweetKind;

export const KINDS: Record<ItemKind, Furniture> = { ...BASE, ...SWEETS };
export const SALE_KINDS = Object.keys(SWEETS) as SweetKind[];

export const isBase = (kind: ItemKind): kind is BaseKind => Object.hasOwn(BASE, kind);
/** 同一款最多買幾件；目標獎品只有一件 */
export const mostOf = (kind: ItemKind): number => (KINDS[kind].sale?.goal ? 1 : 4);

// ---------- 舒適度 ----------

/** 同一款擺超過這個數量，多的不再加舒適度 */
export const COMFORT_REPEAT = 2;
/** 舒適度到多少有幾顆星 */
export const STARS = [20, 45, 75, 110, 150];
/** 每顆星讓客人多有耐心、多消費多少 */
export const STAR_PATIENCE = 0.04;
export const STAR_SPENDING = 0.02;

export function comfortOf(items: { kind: ItemKind; away?: boolean }[]): number {
  const counts = new Map<ItemKind, number>();
  let total = 0;
  for (const { kind, away } of items) {
    if (away) continue;
    const count = (counts.get(kind) ?? 0) + 1;
    counts.set(kind, count);
    if (count <= COMFORT_REPEAT) total += KINDS[kind].comfort;
  }
  return total;
}

export const starsOf = (comfort: number): number => STARS.filter((need) => comfort >= need).length;
