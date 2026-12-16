// 貨架商品：批發價、參考價，以及客人願不願意買。
// 打烊後進貨、定價，上架的商品分給店裡的貨架；客人吃完可能會去逛，不用玩家操作。
import type { Layout, Shelf } from './layout.ts';

export interface Goods {
  name: string;
  icon: string;
  /** 進一個要多少 */
  cost: number;
  /** 客人覺得合理的價格 */
  fair: number;
  /** 價格合理時，多少客人會想買；貴的東西比較少人買 */
  interest: number;
}

export const GOODS = {
  candy: { name: '糖果罐', icon: '🍬', cost: 10, fair: 20, interest: 0.95 },
  teaBag: { name: '茶包', icon: '🍃', cost: 15, fair: 30, interest: 0.92 },
  jam: { name: '草莓果醬', icon: '🍓', cost: 20, fair: 40, interest: 0.88 },
  cookieTin: { name: '餅乾鐵盒', icon: '🍪', cost: 25, fair: 50, interest: 0.85 },
  honey: { name: '蜂蜜', icon: '🍯', cost: 25, fair: 50, interest: 0.84 },
  choco: { name: '巧克力磚', icon: '🍫', cost: 30, fair: 60, interest: 0.8 },
  beans: { name: '咖啡豆', icon: '🫘', cost: 35, fair: 70, interest: 0.76 },
  cakeBox: { name: '盒裝蛋糕', icon: '🍰', cost: 40, fair: 80, interest: 0.72 },
  mug: { name: '馬克杯', icon: '☕', cost: 50, fair: 100, interest: 0.66 },
  charm: { name: '小熊吊飾', icon: '🧸', cost: 60, fair: 120, interest: 0.6 },
} satisfies Record<string, Goods>;

export type GoodsId = keyof typeof GOODS;
export const GOODS_IDS = Object.keys(GOODS) as GoodsId[];

/** 上架中的商品 */
export interface Stock {
  id: GoodsId;
  count: number;
  price: number;
}

/** 同一種最多囤幾個 */
export const MOST_STOCK = 30;
export const PRICE_STEP = 5;
export const highestPrice = (id: GoodsId): number => GOODS[id].fair * 3;

/** 舒適度每顆星，客人能接受的價格高一點 */
const STAR_PRICE = 0.03;

/** 走到貨架前的客人，有多少機率會買。比合理價貴八成就沒人買。 */
export function buyChance(id: GoodsId, price: number, stars: number): number {
  const { fair, interest } = GOODS[id];
  const ratio = price / (fair * (1 + stars * STAR_PRICE));
  return interest * Math.max(0, Math.min(1, ratio <= 1 ? 0.8 + (1 - ratio) * 0.4 : 1.8 - ratio));
}

/** 上架越多種，客人越想去逛。 */
export const visitChance = (kinds: number): number => (kinds === 0 ? 0 : Math.min(0.85, 0.35 + kinds * 0.08));

/** 全部貨架加起來可以放幾種商品 */
export const shelfRoom = ({ shelves }: Layout): number => shelves.reduce((sum, s) => sum + s.slots, 0);

/** 商品照順序放進貨架，每格一種；回傳每座貨架放了哪些。 */
export function shelved({ shelves }: Layout, stocks: Stock[]): { shelf: Shelf; stocks: Stock[] }[] {
  let from = 0;
  return shelves.map((shelf) => ({ shelf, stocks: stocks.slice(from, (from += shelf.slots)) }));
}
