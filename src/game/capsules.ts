// 扭蛋：每天打烊後免費轉一次，轉出來的小模型不會重複，擺進展示架慢慢收集。模型在 scene/minis.ts。
import type { ItemId } from './menu.ts';
import type { AnyPetId } from './pets.ts';
import type { LocalId } from './locals.ts';

export interface Mini {
  name: string;
  series: SeriesId;
}

export const SERIES = {
  food: { name: '點心小隊', icon: '🍮', about: '長了手腳的甜點和飲料，每一個都有自己的打扮', reward: 600 },
  pet: { name: '毛孩寫真', icon: '🐾', about: '店裡養得到的、客人帶來的，通通縮小一號', reward: 600 },
  guest: { name: '街角的客人', icon: '🎎', about: '各個地方才遇得到的客人，連帽子和道具都做出來了', reward: 600 },
  hidden: { name: '隱藏版', icon: '✨', about: '比較難轉到的特別款', reward: 1000 },
} as const;
export type SeriesId = keyof typeof SERIES;
export const SERIES_IDS = Object.keys(SERIES) as SeriesId[];

/** 點心小隊用哪一道餐點來做 */
export const FOOD_MINIS = {
  pudding: '布丁畫家', cake: '蛋糕國王', bubbleTea: '珍奶音樂人', iceCream: '聖代度假客', cupcake: '杯子蛋糕壽星', croissant: '可頌圍巾哥', pancake: '鬆餅大廚', waffle: '格子鬆餅紳士', pie: '蘋果派牛仔', cappuccino: '卡布睡帽寶寶', berryShake: '草莓奶昔芭蕾', fruitTea: '水果茶船長',
} as const satisfies Partial<Record<ItemId, string>>;
export const PET_MINIS = {
  calico: '三花貓', shiba: '柴犬', duck: '柯爾鴨', hedgehog: '刺蝟', capybara: '水豚', redpanda: '小熊貓', corgi: '柯基', dachshund: '臘腸狗', poodle: '貴賓狗', bunny: '小白兔', alpaca: '小羊駝', tortoise: '陸龜',
} as const satisfies Partial<Record<AnyPetId, string>>;
export const GUEST_MINIS = {
  jazz: '爵士樂手', diver: '深海潛水員', surfer: '衝浪高手', gingerbread: '薑餅人', alien: '外星旅人', moonRabbit: '搗麻糬的月兔', treeSpirit: '樹精爺爺', gnome: '森林小矮人', samurai: '櫻花武士', fox: '狐仙', snowman: '雪人', snail: '蝸牛爺爺',
} as const satisfies Partial<Record<LocalId, string>>;
export const HIDDEN_MINIS = { tinyShop: '小小咖啡館', tinyMachine: '迷你扭蛋機', cupBalloon: '咖啡杯熱氣球', goldBean: '黃金咖啡豆' } as const;

export type FoodMini = keyof typeof FOOD_MINIS;
export type PetMini = keyof typeof PET_MINIS;
export type GuestMini = keyof typeof GUEST_MINIS;
export type HiddenMini = keyof typeof HIDDEN_MINIS;
export type MiniId = `food-${FoodMini}` | `pet-${PetMini}` | `guest-${GuestMini}` | `hidden-${HiddenMini}`;

export const MINIS = Object.fromEntries(
  ([['food', FOOD_MINIS], ['pet', PET_MINIS], ['guest', GUEST_MINIS], ['hidden', HIDDEN_MINIS]] as const).flatMap(([series, names]) => Object.entries(names).map(([id, name]) => [`${series}-${id}`, { name, series }])),
) as Record<MiniId, Mini>;
export const MINI_IDS = Object.keys(MINIS) as MiniId[];
export const minisOf = (series: SeriesId): MiniId[] => MINI_IDS.filter((id) => MINIS[id].series === series);

/** 每天轉一次；全部收齊以後，改成轉出金幣 */
export interface CapsuleSave {
  /** 上次轉的時候，接下來要開第幾天 */
  day: number;
  /** 轉到的小模型，照順序 */
  got: MiniId[];
}
export const NO_CAPSULES: CapsuleSave = { day: 0, got: [] };
/** 隱藏版比較難轉到 */
const HIDDEN_WEIGHT = 0.35;
export const FULL_COINS = 80;

export const canSpin = ({ day: last }: CapsuleSave, day: number): boolean => day > 1 && last < day;

/** 轉出哪一個；已經有的不會再出現，全部都有了就回傳 null */
export function spin({ got }: CapsuleSave, roll = Math.random()): MiniId | null {
  const left = MINI_IDS.filter((id) => !got.includes(id));
  const weight = (id: MiniId): number => (MINIS[id].series === 'hidden' ? HIDDEN_WEIGHT : 1);
  let at = roll * left.reduce((sum, id) => sum + weight(id), 0);
  return left.find((id) => (at -= weight(id)) < 0) ?? left.at(-1) ?? null;
}

/** 多了這一個，有沒有剛好收齊一整套 */
export const seriesDone = (series: SeriesId, got: readonly MiniId[]): boolean => minisOf(series).every((id) => got.includes(id));

export function checkCapsules(saved: unknown): CapsuleSave {
  const { day, got } = (saved ?? {}) as Partial<CapsuleSave>;
  return { day: Number.isInteger(day) && day! >= 0 ? day! : 0, got: Array.isArray(got) ? [...new Set(got.filter((id): id is MiniId => Object.hasOwn(MINIS, id)))] : [] };
}

/** 三座展示架各擺第幾個到第幾個 */
export const CASES = { miniRack: [0, 12], miniHouse: [12, 28], miniTower: [28, 40] } as const;
