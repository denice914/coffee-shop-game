import { pictureOf } from './pictures.ts';

export type StationId = 'drink' | 'dessert';

export interface MenuItem {
  name: string;
  /** 模型拍的小圖（pictures.ts） */
  icon: string;
  station: StationId;
  price: number;
  /** 在吧台組合的秒數；從玻璃櫃拿的甜點很快 */
  time: number;
  /** 熟客教的拿手點心：不跟著天數解鎖，學會了才會出現在菜單上 */
  taught?: true;
}

/** 同一個吧台裡，越後面越晚解鎖；最後八道是熟客教的（誰教哪一道在 recipes.ts）。 */
export const MENU = {
  americano: { name: '美式咖啡', icon: pictureOf('americano'), station: 'drink', price: 48, time: 3 },
  matcha: { name: '抹茶拿鐵', icon: pictureOf('matcha'), station: 'drink', price: 66, time: 4 },
  fruitTea: { name: '水果茶', icon: pictureOf('fruitTea'), station: 'drink', price: 60, time: 3.5 },
  latte: { name: '拿鐵', icon: pictureOf('latte'), station: 'drink', price: 66, time: 4 },
  bubbleTea: { name: '珍珠奶茶', icon: pictureOf('bubbleTea'), station: 'drink', price: 84, time: 4 },
  lemonade: { name: '檸檬氣泡水', icon: pictureOf('lemonade'), station: 'drink', price: 66, time: 3 },
  cappuccino: { name: '卡布奇諾', icon: pictureOf('cappuccino'), station: 'drink', price: 72, time: 4.5 },
  berryShake: { name: '草莓奶昔', icon: pictureOf('berryShake'), station: 'drink', price: 90, time: 4.5 },
  mocha: { name: '摩卡', icon: pictureOf('mocha'), station: 'drink', price: 90, time: 4.5 },
  macchiato: { name: '焦糖瑪奇朵', icon: pictureOf('macchiato'), station: 'drink', price: 102, time: 5 },
  cookie: { name: '手工餅乾', icon: pictureOf('cookie'), station: 'dessert', price: 42, time: 1.2 },
  pudding: { name: '焦糖布丁', icon: pictureOf('pudding'), station: 'dessert', price: 54, time: 1.2 },
  cake: { name: '草莓蛋糕', icon: pictureOf('cake'), station: 'dessert', price: 78, time: 3.5 },
  donut: { name: '甜甜圈', icon: pictureOf('donut'), station: 'dessert', price: 60, time: 1.2 },
  croissant: { name: '可頌', icon: pictureOf('croissant'), station: 'dessert', price: 66, time: 1.2 },
  cupcake: { name: '杯子蛋糕', icon: pictureOf('cupcake'), station: 'dessert', price: 72, time: 3 },
  iceCream: { name: '冰淇淋聖代', icon: pictureOf('iceCream'), station: 'dessert', price: 84, time: 3 },
  pie: { name: '蘋果派', icon: pictureOf('pie'), station: 'dessert', price: 90, time: 1.5 },
  waffle: { name: '格子鬆餅', icon: pictureOf('waffle'), station: 'dessert', price: 96, time: 5 },
  pancake: { name: '舒芙蕾鬆餅', icon: pictureOf('pancake'), station: 'dessert', price: 108, time: 6 },
  tiramisu: { name: '提拉米蘇', icon: pictureOf('tiramisu'), station: 'dessert', price: 114, time: 3, taught: true },
  macaron: { name: '調色盤馬卡龍', icon: pictureOf('macaron'), station: 'dessert', price: 102, time: 3, taught: true },
  fruitTart: { name: '繽紛水果塔', icon: pictureOf('fruitTart'), station: 'dessert', price: 105, time: 3, taught: true },
  scone: { name: '英式司康', icon: pictureOf('scone'), station: 'dessert', price: 96, time: 2.5, taught: true },
  dorayaki: { name: '貓掌銅鑼燒', icon: pictureOf('dorayaki'), station: 'dessert', price: 96, time: 2.5, taught: true },
  canele: { name: '可麗露', icon: pictureOf('canele'), station: 'dessert', price: 108, time: 2.5, taught: true },
  starMousse: { name: '星空慕斯', icon: pictureOf('starMousse'), station: 'dessert', price: 105, time: 3, taught: true },
  puffTower: { name: '泡芙塔', icon: pictureOf('puffTower'), station: 'dessert', price: 114, time: 3, taught: true },
} satisfies Record<string, MenuItem>;

export type ItemId = keyof typeof MENU;

export const ITEM_IDS = Object.keys(MENU) as ItemId[];
/** 熟客教的拿手點心 */
export const isTaught = (id: ItemId): boolean => 'taught' in MENU[id];
export const TAUGHT_IDS = ITEM_IDS.filter(isTaught);
/** 跟著天數解鎖的餐點 */
export const BASE_IDS = ITEM_IDS.filter((id) => !isTaught(id));

/** 開店時每個吧台有幾種；之後每隔幾天各多一種 */
const FIRST_ITEMS = 3;
const DAYS_PER_ITEM = 3;

const allFor = (station: StationId): ItemId[] => BASE_IDS.filter((id) => MENU[id].station === station);

/** 這一天賣得出的餐點；learned 是跟熟客學會的 */
export function itemsFor(station: StationId, day: number, learned: readonly ItemId[] = []): ItemId[] {
  return [...allFor(station).slice(0, FIRST_ITEMS + Math.floor((day - 1) / DAYS_PER_ITEM)), ...learned.filter((id) => MENU[id].station === station)];
}

export const menuOf = (day: number, learned: readonly ItemId[] = []): ItemId[] => [...itemsFor('drink', day, learned), ...itemsFor('dessert', day, learned)];

/** 這一天才解鎖的餐點 */
export function newItems(day: number): ItemId[] {
  const before = day > 1 ? menuOf(day - 1) : menuOf(1);
  return menuOf(day).filter((id) => !before.includes(id));
}

/** 還要幾天才有新餐點；全部解鎖後是 null。 */
export function daysToNewItem(day: number): number | null {
  if (menuOf(day).length === BASE_IDS.length) return null;
  return DAYS_PER_ITEM - ((day - 1) % DAYS_PER_ITEM);
}
