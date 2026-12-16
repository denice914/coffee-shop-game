export type StationId = 'drink' | 'dessert';

export interface MenuItem {
  name: string;
  /** 暫代美術，P4 換成正式圖 */
  icon: string;
  station: StationId;
  price: number;
  /** 製作秒數 */
  time: number;
}

export const MENU = {
  americano: { name: '美式咖啡', icon: '☕', station: 'drink', price: 30, time: 3 },
  matcha: { name: '抹茶拿鐵', icon: '🍵', station: 'drink', price: 45, time: 5 },
  fruitTea: { name: '水果茶', icon: '🥤', station: 'drink', price: 40, time: 4 },
  cookie: { name: '手工餅乾', icon: '🍪', station: 'dessert', price: 25, time: 2.5 },
  pudding: { name: '焦糖布丁', icon: '🍮', station: 'dessert', price: 35, time: 3.5 },
  cake: { name: '草莓蛋糕', icon: '🍰', station: 'dessert', price: 50, time: 5 },
} satisfies Record<string, MenuItem>;

export type ItemId = keyof typeof MENU;

export const ITEM_IDS = Object.keys(MENU) as ItemId[];

export function itemsFor(station: StationId): ItemId[] {
  return ITEM_IDS.filter((id) => MENU[id].station === station);
}
