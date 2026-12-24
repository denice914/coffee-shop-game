export type StationId = 'drink' | 'dessert';

export interface MenuItem {
  name: string;
  /** 暫代美術，P4 換成正式圖 */
  icon: string;
  station: StationId;
  price: number;
  /** 在吧台組合的秒數；從玻璃櫃拿的甜點很快 */
  time: number;
}

/** 同一個吧台裡，越後面越晚解鎖。 */
export const MENU = {
  americano: { name: '美式咖啡', icon: '☕', station: 'drink', price: 48, time: 3 },
  matcha: { name: '抹茶拿鐵', icon: '🍵', station: 'drink', price: 66, time: 4 },
  fruitTea: { name: '水果茶', icon: '🥤', station: 'drink', price: 60, time: 3.5 },
  latte: { name: '拿鐵', icon: '🥛', station: 'drink', price: 66, time: 4 },
  bubbleTea: { name: '珍珠奶茶', icon: '🧋', station: 'drink', price: 84, time: 4 },
  lemonade: { name: '檸檬氣泡水', icon: '🍋', station: 'drink', price: 66, time: 3 },
  cappuccino: { name: '卡布奇諾', icon: '☁️', station: 'drink', price: 72, time: 4.5 },
  berryShake: { name: '草莓奶昔', icon: '🍓', station: 'drink', price: 90, time: 4.5 },
  mocha: { name: '摩卡', icon: '🍫', station: 'drink', price: 90, time: 4.5 },
  macchiato: { name: '焦糖瑪奇朵', icon: '🍯', station: 'drink', price: 102, time: 5 },
  cookie: { name: '手工餅乾', icon: '🍪', station: 'dessert', price: 42, time: 1.2 },
  pudding: { name: '焦糖布丁', icon: '🍮', station: 'dessert', price: 54, time: 1.2 },
  cake: { name: '草莓蛋糕', icon: '🍰', station: 'dessert', price: 78, time: 3.5 },
  donut: { name: '甜甜圈', icon: '🍩', station: 'dessert', price: 60, time: 1.2 },
  croissant: { name: '可頌', icon: '🥐', station: 'dessert', price: 66, time: 1.2 },
  cupcake: { name: '杯子蛋糕', icon: '🧁', station: 'dessert', price: 72, time: 3 },
  iceCream: { name: '冰淇淋聖代', icon: '🍨', station: 'dessert', price: 84, time: 3 },
  pie: { name: '蘋果派', icon: '🥧', station: 'dessert', price: 90, time: 1.5 },
  waffle: { name: '格子鬆餅', icon: '🧇', station: 'dessert', price: 96, time: 5 },
  pancake: { name: '舒芙蕾鬆餅', icon: '🥞', station: 'dessert', price: 108, time: 6 },
} satisfies Record<string, MenuItem>;

export type ItemId = keyof typeof MENU;

export const ITEM_IDS = Object.keys(MENU) as ItemId[];

/** 開店時每個吧台有幾種；之後每隔幾天各多一種 */
const FIRST_ITEMS = 3;
const DAYS_PER_ITEM = 3;

const allFor = (station: StationId): ItemId[] => ITEM_IDS.filter((id) => MENU[id].station === station);

/** 這一天賣得出的餐點 */
export function itemsFor(station: StationId, day: number): ItemId[] {
  return allFor(station).slice(0, FIRST_ITEMS + Math.floor((day - 1) / DAYS_PER_ITEM));
}

export const menuOf = (day: number): ItemId[] => [...itemsFor('drink', day), ...itemsFor('dessert', day)];

/** 這一天才解鎖的餐點 */
export function newItems(day: number): ItemId[] {
  const before = day > 1 ? menuOf(day - 1) : menuOf(1);
  return menuOf(day).filter((id) => !before.includes(id));
}

/** 還要幾天才有新餐點；全部解鎖後是 null。 */
export function daysToNewItem(day: number): number | null {
  if (menuOf(day).length === ITEM_IDS.length) return null;
  return DAYS_PER_ITEM - ((day - 1) % DAYS_PER_ITEM);
}
