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

/** 同一個吧台裡，越後面越晚解鎖。 */
export const MENU = {
  americano: { name: '美式咖啡', icon: '☕', station: 'drink', price: 30, time: 3 },
  matcha: { name: '抹茶拿鐵', icon: '🍵', station: 'drink', price: 45, time: 5 },
  fruitTea: { name: '水果茶', icon: '🥤', station: 'drink', price: 40, time: 4 },
  milk: { name: '蜂蜜鮮奶', icon: '🥛', station: 'drink', price: 40, time: 3 },
  juice: { name: '鮮榨果汁', icon: '🧃', station: 'drink', price: 45, time: 3.5 },
  bubbleTea: { name: '珍珠奶茶', icon: '🧋', station: 'drink', price: 55, time: 5 },
  lemonade: { name: '檸檬氣泡水', icon: '🍋', station: 'drink', price: 50, time: 4 },
  coconut: { name: '椰子冰沙', icon: '🥥', station: 'drink', price: 60, time: 5 },
  berryShake: { name: '草莓奶昔', icon: '🍓', station: 'drink', price: 65, time: 5.5 },
  tropical: { name: '熱帶特調', icon: '🍹', station: 'drink', price: 70, time: 6 },
  cookie: { name: '手工餅乾', icon: '🍪', station: 'dessert', price: 25, time: 2.5 },
  pudding: { name: '焦糖布丁', icon: '🍮', station: 'dessert', price: 35, time: 3.5 },
  cake: { name: '草莓蛋糕', icon: '🍰', station: 'dessert', price: 50, time: 5 },
  donut: { name: '甜甜圈', icon: '🍩', station: 'dessert', price: 40, time: 3 },
  croissant: { name: '可頌', icon: '🥐', station: 'dessert', price: 45, time: 3.5 },
  cupcake: { name: '杯子蛋糕', icon: '🧁', station: 'dessert', price: 50, time: 4 },
  iceCream: { name: '冰淇淋聖代', icon: '🍨', station: 'dessert', price: 55, time: 4 },
  pie: { name: '蘋果派', icon: '🥧', station: 'dessert', price: 60, time: 5 },
  waffle: { name: '格子鬆餅', icon: '🧇', station: 'dessert', price: 65, time: 5.5 },
  pancake: { name: '舒芙蕾鬆餅', icon: '🥞', station: 'dessert', price: 70, time: 6 },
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
