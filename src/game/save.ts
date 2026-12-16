// 單人模式的存檔。多人的店之後會用另一個 key，兩邊分開計算。
import { LEVELS, PLACES, newShop, type PlaceId, type Shop } from './shop.ts';

const KEY = 'coffee-save-solo';

export interface Save {
  version: 1;
  /** 下一個要營業的日子 */
  day: number;
  coins: number;
  served: number;
  shop: Shop;
  /** 已經付過搬家費的地點 */
  places: PlaceId[];
}

export const newSave = (): Save => ({ version: 1, day: 1, coins: 0, served: 0, shop: newShop(), places: ['city'] });

const isPlace = (id: unknown): id is PlaceId => typeof id === 'string' && Object.hasOwn(PLACES, id);

export function loadSave(): Save | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null;
    const ok = data?.version === 1 && [data.day, data.coins, data.served].every((n) => Number.isSafeInteger(n) && n! >= 0);
    if (!ok || data.day! < 1) return null;
    // 加入擴建之前的存檔沒有 shop 和 places，用開店時的樣子補上。
    const places = [...new Set<PlaceId>(['city', ...(Array.isArray(data.places) ? data.places.filter(isPlace) : [])])];
    const { level, place } = data.shop ?? newShop();
    const shop: Shop = {
      level: Number.isInteger(level) && level >= 0 && level < LEVELS.length ? level : 0,
      place: places.includes(place) ? place : 'city',
    };
    return { version: 1, day: data.day!, coins: data.coins!, served: data.served!, shop, places };
  } catch {
    return null;
  }
}

export function writeSave(save: Save): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}
