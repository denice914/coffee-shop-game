// 單人模式的存檔。多人的店之後會用另一個 key，兩邊分開計算。
import { KINDS } from './furniture.ts';
import { ROOMS, repairItems, type Item } from './layout.ts';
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

/** 看不懂的項目略過，其他的補齊、檢查後再用。沒有自己的擺法就回傳 undefined。 */
function checkItems(level: number, items: unknown): Item[] | undefined {
  if (!Array.isArray(items)) return undefined;
  const clean: Item[] = [];
  for (const i of items as (Partial<Item> | null)[]) {
    if (!i || typeof i.kind !== 'string' || !Object.hasOwn(KINDS, i.kind) || !Number.isFinite(i.x) || !Number.isFinite(i.y)) continue;
    clean.push({ kind: i.kind, x: i.x!, y: i.y!, flip: i.flip === true, ...(i.away === true && { away: true }) });
  }
  return repairItems(ROOMS[level]!, clean);
}

export function loadSave(): Save | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null;
    const ok = data?.version === 1 && [data.day, data.coins, data.served].every((n) => Number.isSafeInteger(n) && n! >= 0);
    if (!ok || data.day! < 1) return null;
    // 加入擴建之前的存檔沒有 shop 和 places，用開店時的樣子補上。
    const places = [...new Set<PlaceId>(['city', ...(Array.isArray(data.places) ? data.places.filter(isPlace) : [])])];
    const saved = data.shop ?? newShop();
    const level = Number.isInteger(saved.level) && saved.level >= 0 && saved.level < LEVELS.length ? saved.level : 0;
    const items = checkItems(level, saved.items);
    const shop: Shop = { level, place: places.includes(saved.place) ? saved.place : 'city', ...(items && { items }) };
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
