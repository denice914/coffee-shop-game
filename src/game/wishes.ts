// 客人的小願望：坐著等餐時頭上冒出想法泡泡，照著做客人會很開心、多給小費。沒做到也不會生氣。

export const WISHES = {
  water: { icon: '💧', say: '可以給我一杯水嗎？', how: '點一下那桌，送水過去' },
  sweet: { icon: '🍰', say: '好想再吃點甜的…', how: '客人追加了一份甜點，送過去就好' },
  play: { icon: '🎈', say: '店員可以表演一下嗎？', how: '去玩一下店裡會動的家具' },
  clean: { icon: '🧹', say: '旁邊的桌子好亂喔', how: '把髒桌子都收乾淨' },
} as const;

export type WishId = keyof typeof WISHES;
export const WISH_IDS = Object.keys(WISHES) as WishId[];

export interface Wish {
  id: WishId;
  /** 還要幾秒才冒出來；冒出來後還能等幾秒 */
  delay: number;
  left: number;
  /** 冒出來了沒、做到了沒 */
  shown: boolean;
  done: boolean;
}

/** 等餐的客人有多少會許願、冒出來前等幾秒、願望會掛多久 */
export const WISH_CHANCE = 0.35;
export const WISH_DELAY = [3, 9] as const;
export const WISH_SECONDS = 20;
/** 做到了：多給售價的幾成小費、耐心恢復多少 */
export const WISH_TIP = 0.25;
export const WISH_PATIENCE = 0.3;
/** 送水要幾秒 */
export const WATER_SECONDS = 0.4;
