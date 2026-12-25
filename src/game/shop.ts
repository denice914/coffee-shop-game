// 店的擴建等級和地點：名稱、價格和對規則的影響。外觀在 scene/ 底下。
import { SET_SPENDING, STAR_PATIENCE, STAR_SPENDING, completeSets, starsOf } from './furniture.ts';
import type { DecorId } from './decors.ts';
import type { Brand } from './brand.ts';
import type { Gears } from './gear.ts';
import { buildLayout, growItems, roomOf, type Item, type Layout, type Room } from './layout.ts';
import type { StationId } from './menu.ts';
import { PET_COMFORT, type PetId } from './pets.ts';
import { WEAR_COMFORT, wearCount, type PetOutfits } from './petwear.ts';

export type PlaceId = 'city' | 'seaside';

export interface Shop {
  place: PlaceId;
  /** 換過的裝潢；沒有就是這個地點原本的樣子 */
  decor?: DecorId;
  /** 已經擴建幾次，0 到 3 */
  level: number;
  /** 蓋了店外露台 */
  terrace?: true;
  /** 這家店升到幾星，1 到 6；沒寫就是還沒有星星 */
  rank?: number;
  /** 玩家自己的擺法；沒有就用這個等級的預設擺法 */
  items?: Item[];
  pets?: PetId[];
  /** 每隻寵物身上的衣服（在家休息的也記著） */
  petWear?: PetOutfits;
  /** 店名、招牌、杯子圖案；沒有就是預設 */
  brand?: Brand;
  /** 廚房機器換的造型；沒寫就是原本的樣子 */
  gear?: Gears;
}

export interface Level {
  name: string;
  price: number;
  /** 製作時間乘上這個數字 */
  cooking: number;
  /** 來客間隔乘上這個數字 */
  arrival: number;
  /** 請來的店員會自動做哪些事；空的就是沒有店員 */
  helper: Job[];
  /** 哪些吧台會照訂單自動製作 */
  auto: StationId[];
  /** 客人的耐心乘上這個數字 */
  patience: number;
  /** 一次最多拿幾份餐點 */
  hands: number;
  /** 餐點售價乘上這個數字 */
  spending: number;
  /** 商店裡的說明 */
  perks: string[];
}

export type Job = 'clean' | 'order';

export const LEVELS: Level[] = [
  { name: '街角小店', price: 0, cooking: 1, arrival: 1, helper: [], auto: [], patience: 1, hands: 2, spending: 1, perks: [] },
  { name: '寬敞店面', price: 2000, cooking: 0.85, arrival: 0.92, helper: ['clean', 'order'], auto: [], patience: 1.1, hands: 2, spending: 1, perks: ['5 張桌子，每個吧台多 1 個取餐位', '請一位店員，自動點單和收桌'] },
  { name: '雙排大店', price: 5000, cooking: 0.6, arrival: 0.88, helper: ['clean', 'order'], auto: ['drink', 'dessert'], patience: 1.2, hands: 3, spending: 1, perks: ['8 張桌子，前後兩排', '咖啡師和甜點師照訂單自動製作', '托盤升級，一次拿 3 份'] },
  { name: '旗艦咖啡廳', price: 10000, cooking: 0.5, arrival: 0.85, helper: ['clean', 'order'], auto: ['drink', 'dessert'], patience: 1.3, hands: 4, spending: 1.25, perks: ['10 張桌子，每個吧台 4 個取餐位', '一次拿 4 份', '客人消費多 25%'] },
];

export interface PlaceInfo {
  name: string;
  icon: string;
  about: string;
  /** 第一次搬來的費用，之後來回不用再付 */
  price: number;
  /** 餐點售價乘上這個數字 */
  spending: number;
}

export const PLACES: Record<PlaceId, PlaceInfo> = {
  city: { name: '城市街角', icon: '🏙️', about: '熱鬧的街區，車來人往', price: 0, spending: 1 },
  seaside: { name: '海邊', icon: '🏖️', about: '沙灘、椰子樹和帆船，客人消費多 10%', price: 4000, spending: 1.1 },
};

/** 現在的裝潢 */
export const decorOf = ({ decor, place }: Shop): DecorId => decor ?? place;

/** 現在的房間：大小看擴建等級，布局看裝潢 */
export const baseOf = (shop: Shop): Room => roomOf(shop.level, decorOf(shop), shop.terrace === true);

export const PLACE_IDS = Object.keys(PLACES) as PlaceId[];

/** 同一個 shop 物件只算一次。shop 不直接修改，要改就換一個新的物件。 */
const layouts = new WeakMap<Shop, Layout>();

export function layoutOf(shop: Shop): Layout {
  let layout = layouts.get(shop);
  if (!layout) {
    layout = buildLayout(baseOf(shop), shop.items);
    layout.comfort += petComfort(shop);
    layouts.set(shop, layout);
  }
  return layout;
}

/** 店裡的寵物加的舒適度；穿得漂亮再多一點 */
export const petComfort = ({ pets = [], petWear }: Shop): number => pets.reduce((sum, id) => sum + PET_COMFORT + wearCount(petWear?.[id]) * WEAR_COMFORT, 0);

/** 擴建一級；玩家自己擺過的話盡量保留。 */
export function expanded(shop: Shop): Shop {
  const { items, level, ...rest } = shop;
  const grown = items && growItems(baseOf(shop), roomOf(level + 1, decorOf(shop), shop.terrace === true), items);
  return { ...rest, level: level + 1, ...(grown && { items: grown }) };
}

/** 蓋露台的價錢 */
export const TERRACE_PRICE = 3500;

/** 蓋好露台：店裡的東西不動，多幾張露台的座位 */
export function withTerrace(shop: Shop): Shop {
  const next: Shop = { ...shop, terrace: true };
  return shop.items ? { ...next, items: growItems(baseOf(shop), baseOf(next), shop.items) } : next;
}

/** 舒適度幾顆星，以及客人的耐心和消費要乘上多少 */
export const comfortStars = (shop: Shop): number => starsOf(layoutOf(shop).comfort);
export const patienceOf = (shop: Shop): number => LEVELS[shop.level]!.patience * (1 + comfortStars(shop) * STAR_PATIENCE);
export const spendingOf = (shop: Shop): number => PLACES[shop.place].spending * LEVELS[shop.level]!.spending * (1 + comfortStars(shop) * STAR_SPENDING + setSpending(shop));
/** 收齊幾整套家具，客人就多消費幾個 3% */
export const setSpending = (shop: Shop): number => completeSets(layoutOf(shop).items).length * SET_SPENDING;

export const newShop = (): Shop => ({ place: 'city', level: 0 });
