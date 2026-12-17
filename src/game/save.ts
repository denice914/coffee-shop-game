// 單人模式的存檔。多人的店之後會用另一個 key，兩邊分開計算。
import { STYLE_DECOR_IDS, ownsDecor, type DecorId, type StyleDecorId } from './decors.ts';
import { KINDS } from './furniture.ts';
import { GOODS, GOODS_IDS, MOST_STOCK, PRICE_STEP, highestPrice, type GoodsId } from './goods.ts';
import { KITCHEN, ROOMS, repairItems, type Item } from './layout.ts';
import { MOST_PANTRY, PREP_IDS, RAW_IDS, STARTER, type Pantry } from './kitchen.ts';
import { DEFAULT_LOOKS, checkLook, checkLooks, checkOwned, GIFTS, type Look, type Looks, type OwnedId } from './outfits.ts';
import { RECORD_KEYS, TROPHY_IDS, newTally, type Tally, type TrophyId } from './trophies.ts';
import { PET_IDS, petLimit, type PetCare, type PetId } from './pets.ts';
import { GUEST_IDS, SPECIAL_IDS, type GuestId, type SpecialId } from './guests.ts';
import { ITEM_IDS, type ItemId } from './menu.ts';
import { TASK_IDS, WEEK_KEYS, newWeekTally, type TaskId, type WeekTally } from './orders.ts';
import { CREW_ROLES, STAFF_IDS, STARTERS, type CrewRole, type StaffId } from './staff.ts';
import { LEVELS, PLACES, newShop, type PlaceId, type Shop } from './shop.ts';

const KEY = 'coffee-save-solo';

/** 一種商品的庫存、定價，和有沒有上架 */
export interface Owned {
  count: number;
  price: number;
  out: boolean;
}

export interface Save {
  /** 2：加了廚房，店面往前加深；原料和備料存在 pantry */
  version: 2;
  /** 下一個要營業的日子 */
  day: number;
  coins: number;
  served: number;
  shop: Shop;
  /** 已經付過搬家費的地點 */
  places: PlaceId[];
  /** 買過的裝潢 */
  decors: StyleDecorId[];
  goods: Partial<Record<GoodsId, Owned>>;
  /** 累計賣出幾件貨架商品 */
  sold: number;
  /** 買過的服裝和配件 */
  owned: OwnedId[];
  /** 店裡每個人現在的造型 */
  looks: Looks;
  /** 原料和備料的庫存 */
  pantry: Pantry;
  /** 成就用的累計數字 */
  record: Tally;
  /** 已經領過獎勵的成就 */
  trophies: TrophyId[];
  /** 每位熟客的好感點數 */
  friends: Partial<Record<GuestId, number>>;
  /** 見過的熟客和特別客人 */
  met: (GuestId | SpecialId)[];
  /** 每道餐點累計賣出幾份（圖鑑） */
  dishes: Partial<Record<ItemId, number>>;
  /** 這一週的任務進度 */
  week: WeekSave;
  /** 雇用的店員和排班 */
  staff: StaffSave;
  /** 每隻寵物的心情和親密度 */
  petCare: Partial<Record<PetId, PetCare>>;
}

export interface WeekSave {
  /** 第幾週（從 0 開始） */
  index: number;
  tally: WeekTally;
  /** 已經領過獎勵的任務 */
  claimed: TaskId[];
  /** 三個任務都完成的大獎領過了沒 */
  bonus: boolean;
}

export interface StaffSave {
  hired: StaffId[];
  roles: Record<CrewRole, StaffId>;
  /** 沒在上班的人換下來的造型；排班時換回去 */
  looks: Partial<Record<StaffId, Look>>;
}

export const newWeek = (index: number): WeekSave => ({ index, tally: newWeekTally(), claimed: [], bonus: false });
export const newStaff = (): StaffSave => ({ hired: Object.values(STARTERS), roles: { ...STARTERS }, looks: {} });

export const newSave = (): Save => ({ version: 2, day: 1, coins: 0, served: 0, shop: newShop(), places: ['city'], decors: [], goods: {}, sold: 0, owned: [...GIFTS], looks: DEFAULT_LOOKS, pantry: { ...STARTER }, record: newTally(), trophies: [], friends: {}, met: [], dishes: {}, week: newWeek(0), staff: newStaff(), petCare: {} });

const isPlace = (id: unknown): id is PlaceId => typeof id === 'string' && Object.hasOwn(PLACES, id);

/** 看不懂的項目略過，其他的補齊、檢查後再用。沒有自己的擺法就回傳 undefined。 */
function checkItems(level: number, items: unknown, shift: number): Item[] | undefined {
  if (!Array.isArray(items)) return undefined;
  const clean: Item[] = [];
  for (const i of items as (Partial<Item> | null)[]) {
    if (!i || typeof i.kind !== 'string' || !Object.hasOwn(KINDS, i.kind) || !Number.isFinite(i.x) || !Number.isFinite(i.y)) continue;
    clean.push({ kind: i.kind, x: i.x!, y: Math.round((i.y! + shift) * 100) / 100, flip: i.flip === true, ...(i.away === true && { away: true }) });
  }
  return repairItems(ROOMS[level]!, clean);
}

const isCount = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;

function checkPantry(pantry: unknown): Pantry {
  const clean: Pantry = {};
  for (const id of [...RAW_IDS, ...PREP_IDS]) {
    const n = (pantry as Record<string, unknown> | null | undefined)?.[id];
    if (isCount(n) && n > 0) clean[id] = Math.min(MOST_PANTRY, n);
  }
  return clean;
}

function checkRecord(record: unknown): Tally {
  const clean = newTally();
  for (const key of RECORD_KEYS) {
    const n = (record as Record<string, unknown> | null | undefined)?.[key];
    if (isCount(n)) clean[key] = n;
  }
  return clean;
}

function checkGoods(goods: unknown): Save['goods'] {
  const clean: Save['goods'] = {};
  for (const id of GOODS_IDS) {
    const saved = (goods as Record<string, Partial<Owned> | null> | null | undefined)?.[id];
    if (!saved || !isCount(saved.count)) continue;
    const price = isCount(saved.price) ? Math.round(saved.price / PRICE_STEP) * PRICE_STEP : GOODS[id].fair;
    clean[id] = { count: Math.min(MOST_STOCK, saved.count), price: Math.max(GOODS[id].cost, Math.min(highestPrice(id), price)), out: saved.out === true };
  }
  return clean;
}

/** 每個 key 都是已知 id、值是非負整數的表 */
function checkCounts<K extends string>(ids: readonly K[], saved: unknown): Partial<Record<K, number>> {
  const clean: Partial<Record<K, number>> = {};
  for (const id of ids) {
    const n = (saved as Record<string, unknown> | null | undefined)?.[id];
    if (isCount(n) && n > 0) clean[id] = n;
  }
  return clean;
}

function checkWeek(saved: unknown, day: number): WeekSave {
  const week = saved as Partial<WeekSave> | null | undefined;
  const index = Math.floor((day - 1) / 7);
  if (!week || (week.index !== index && week.index !== Math.floor((day - 2) / 7))) return newWeek(index);
  const tally = newWeekTally();
  for (const key of WEEK_KEYS) {
    const n = (week.tally as Record<string, unknown> | undefined)?.[key];
    if (isCount(n)) tally[key] = n;
  }
  return { index: week.index, tally, claimed: TASK_IDS.filter((id) => Array.isArray(week.claimed) && week.claimed.includes(id)), bonus: week.bonus === true };
}

function checkStaff(saved: unknown, owned: readonly OwnedId[]): StaffSave {
  const staff = saved as Partial<StaffSave> | null | undefined;
  const hired = [...new Set<StaffId>([...Object.values(STARTERS), ...STAFF_IDS.filter((id) => Array.isArray(staff?.hired) && staff.hired.includes(id))])];
  const roles = { ...STARTERS };
  const used = new Set<StaffId>();
  for (const role of CREW_ROLES) {
    const id = staff?.roles?.[role];
    if (id && hired.includes(id) && !used.has(id)) roles[role] = id;
    used.add(roles[role]);
  }
  const looks: StaffSave['looks'] = {};
  for (const id of hired) if (staff?.looks?.[id]) looks[id] = checkLook(staff.looks[id], 'helper', owned);
  // 重複排班的話，退回開店時的人。
  if (new Set(Object.values(roles)).size < CREW_ROLES.length) return { hired, roles: { ...STARTERS }, looks };
  return { hired, roles, looks };
}

function checkCare(saved: unknown): Save['petCare'] {
  const clean: Save['petCare'] = {};
  for (const id of PET_IDS) {
    const care = (saved as Record<string, Partial<PetCare> | null> | null | undefined)?.[id];
    if (!care || !Number.isFinite(care.mood) || !isCount(care.love)) continue;
    clean[id] = { mood: Math.max(0, Math.min(100, Math.round(care.mood!))), love: care.love };
  }
  return clean;
}

export function loadSave(): Save | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? 'null') as (Omit<Partial<Save>, 'version'> & { version?: number }) | null;
    const ok = (data?.version === 1 || data?.version === 2) && [data.day, data.coins, data.served].every(isCount);
    if (!ok || data.day! < 1) return null;
    // 加入擴建之前的存檔沒有 shop 和 places，用開店時的樣子補上。
    const places = [...new Set<PlaceId>(['city', ...(Array.isArray(data.places) ? data.places.filter(isPlace) : [])])];
    const saved = data.shop ?? newShop();
    const level = Number.isInteger(saved.level) && saved.level >= 0 && saved.level < LEVELS.length ? saved.level : 0;
    // 第 1 版還沒有廚房：家具跟著店面往前移，再送一份開店食材。
    const old = data.version === 1;
    const items = checkItems(level, saved.items, old ? KITCHEN : 0);
    const owned: unknown[] | undefined = saved.pets;
    const pets: PetId[] = Array.isArray(owned) ? [...new Set(owned.filter((id): id is PetId => PET_IDS.includes(id as PetId)))].slice(0, petLimit(level)) : [];
    const bought: unknown = data.decors;
    const decors = STYLE_DECOR_IDS.filter((id) => Array.isArray(bought) && bought.includes(id));
    const decor: DecorId | undefined = saved.decor && ownsDecor({ places, decors }, saved.decor) ? saved.decor : undefined;
    const shop: Shop = { level, place: places.includes(saved.place) ? saved.place : 'city', ...(decor && { decor }), ...(items && { items }), ...(pets.length > 0 && { pets }) };
    const sold = isCount(data.sold) ? data.sold : 0;
    const wardrobe = checkOwned(data.owned);
    const pantry = old ? { ...STARTER } : checkPantry(data.pantry);
    return { version: 2, day: data.day!, coins: data.coins!, served: data.served!, shop, places, decors, goods: checkGoods(data.goods), sold, owned: wardrobe, looks: checkLooks(data.looks, wardrobe), pantry, record: checkRecord(data.record), trophies: TROPHY_IDS.filter((id) => Array.isArray(data.trophies) && data.trophies.includes(id)),
      friends: checkCounts(GUEST_IDS, data.friends),
      met: [...GUEST_IDS, ...SPECIAL_IDS].filter((id) => Array.isArray(data.met) && data.met.includes(id)),
      dishes: checkCounts(ITEM_IDS, data.dishes),
      week: checkWeek(data.week, data.day!),
      staff: checkStaff(data.staff, wardrobe),
      petCare: checkCare(data.petCare),
    };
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
