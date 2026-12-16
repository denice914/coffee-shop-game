// 寵物目錄。外觀在 scene/pets.ts，走來走去和撒嬌在 scene/crew.ts。
// 只是加一點舒適度，不用餵食照顧。

export interface PetInfo {
  kind: 'cat' | 'dog';
  name: string;
  icon: string;
  about: string;
  price: number;
}

export const PETS = {
  orange: { kind: 'cat', name: '橘貓', icon: '🐱', about: '愛睡覺，最喜歡壁爐邊', price: 900 },
  tuxedo: { kind: 'cat', name: '賓士貓', icon: '🐱', about: '穿著燕尾服的小紳士', price: 1200 },
  calico: { kind: 'cat', name: '三花貓', icon: '🐱', about: '喜歡坐在客人旁邊', price: 1500 },
  shiba: { kind: 'dog', name: '柴犬', icon: '🐶', about: '叫一聲就跑過來', price: 900 },
  bichon: { kind: 'dog', name: '比熊犬', icon: '🐶', about: '像一團會走路的棉花糖', price: 1200 },
  husky: { kind: 'dog', name: '哈士奇', icon: '🐶', about: '精力充沛，整天巡店', price: 1500 },
} satisfies Record<string, PetInfo>;

export type PetId = keyof typeof PETS;
export const PET_IDS = Object.keys(PETS) as PetId[];

/** 每隻寵物加多少舒適度 */
export const PET_COMFORT = 8;
/** 開店時最多養 1 隻，每擴建一次多 1 隻 */
export const petLimit = (level: number): number => level + 1;
