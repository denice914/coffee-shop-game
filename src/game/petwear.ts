// 寵物服裝目錄：帽子、脖子、背上各穿一件。買一次，每隻寵物都能穿。外形在 scene/pet-wear.ts。
import { PET_IDS, type PetId } from './pets.ts';

export type WearSlot = 'hat' | 'neck' | 'back';
export const WEAR_SLOTS: Record<WearSlot, string> = { hat: '頭上', neck: '脖子', back: '背上' };

export const PET_WEAR = {
  knitCap: { slot: 'hat', name: '毛球毛線帽', icon: '🧶', price: 180 },
  petCrown: { slot: 'hat', name: '小皇冠', icon: '👑', price: 480 },
  witchCap: { slot: 'hat', name: '巫師尖帽', icon: '🧙', price: 320 },
  sunHat: { slot: 'hat', name: '向日葵草帽', icon: '👒', price: 220 },
  frogCap: { slot: 'hat', name: '青蛙帽', icon: '🐸', price: 280 },
  petChef: { slot: 'hat', name: '小廚師帽', icon: '👨‍🍳', price: 200 },
  flowerRing: { slot: 'hat', name: '花圈', icon: '🌸', price: 240 },
  longScarf: { slot: 'neck', name: '長圍巾', icon: '🧣', price: 180 },
  bigBow: { slot: 'neck', name: '大蝴蝶結', icon: '🎀', price: 160 },
  goldBell: { slot: 'neck', name: '金鈴鐺項圈', icon: '🔔', price: 200 },
  ruffle: { slot: 'neck', name: '荷葉邊圍兜', icon: '🫧', price: 220 },
  necktie: { slot: 'neck', name: '上班族領帶', icon: '👔', price: 160 },
  heroCape: { slot: 'back', name: '英雄披風', icon: '🦸', price: 360 },
  dayPack: { slot: 'back', name: '小書包', icon: '🎒', price: 300 },
  angelWings: { slot: 'back', name: '天使翅膀', icon: '🪽', price: 520 },
  dinoSpikes: { slot: 'back', name: '恐龍背鰭', icon: '🦖', price: 420 },
  hotdogBun: { slot: 'back', name: '熱狗麵包', icon: '🌭', price: 380 },
  saddleBags: { slot: 'back', name: '小馬鞍袋', icon: '🐴', price: 340 },
} satisfies Record<string, { slot: WearSlot; name: string; icon: string; price: number }>;

export type PetWearId = keyof typeof PET_WEAR;
export const PET_WEAR_IDS = Object.keys(PET_WEAR) as PetWearId[];

/** 一隻寵物身上的衣服 */
export type PetOutfit = Partial<Record<WearSlot, PetWearId>>;
export type PetOutfits = Partial<Record<PetId, PetOutfit>>;

/** 店裡的寵物每穿一件，舒適度加多少 */
export const WEAR_COMFORT = 1;
export const wearCount = (outfit: PetOutfit | undefined): number => (outfit ? Object.keys(outfit).length : 0);

/** 穿上或脫下一件；同一個部位只能穿一件 */
export function dressed(outfits: PetOutfits | undefined, pet: PetId, id: PetWearId): PetOutfits {
  const { slot } = PET_WEAR[id];
  const { [slot]: worn, ...rest } = outfits?.[pet] ?? {};
  const next: PetOutfit = worn === id ? rest : { ...rest, [slot]: id };
  const { [pet]: _, ...others } = outfits ?? {};
  return wearCount(next) > 0 ? { ...others, [pet]: next } : others;
}

/** 讀存檔時檢查：只留買過、部位對的 */
export function checkOutfits(saved: unknown, owned: readonly PetWearId[]): PetOutfits | undefined {
  const clean: PetOutfits = {};
  for (const pet of PET_IDS) {
    const outfit = (saved as PetOutfits | null | undefined)?.[pet];
    if (!outfit) continue;
    const next: PetOutfit = {};
    for (const slot of Object.keys(WEAR_SLOTS) as WearSlot[]) {
      const id = outfit[slot];
      if (id && owned.includes(id) && PET_WEAR[id].slot === slot) next[slot] = id;
    }
    if (wearCount(next) > 0) clean[pet] = next;
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}
