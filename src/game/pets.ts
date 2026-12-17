// 寵物目錄。外觀在 scene/pets.ts，走來走去和撒嬌在 scene/crew.ts。
// 加一點舒適度；摸摸、餵零食、丟球讓牠們開心，開心的寵物會招來客人。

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

// ---------- 照顧寵物 ----------

/** 每隻寵物的心情（0～100）和累積的親密度 */
export interface PetCare {
  mood: number;
  love: number;
}

export type PetTreat = 'pat' | 'snack' | 'ball';

export const TREATS: Record<PetTreat, { name: string; icon: string; price: number; mood: number; love: number }> = {
  pat: { name: '摸摸', icon: '🤚', price: 0, mood: 8, love: 1 },
  snack: { name: '餵零食', icon: '🍖', price: 30, mood: 30, love: 2 },
  ball: { name: '丟球', icon: '🎾', price: 0, mood: 15, love: 1 },
};
export const TREAT_IDS = Object.keys(TREATS) as PetTreat[];

/** 新來的寵物心情；每過一天掉多少 */
export const NEW_CARE: PetCare = { mood: 60, love: 0 };
export const MOOD_DROP = 20;
/** 心情到這裡算開心：開心的寵物會招來客人 */
export const HAPPY_MOOD = 60;
/** 每隻開心的寵物讓來客間隔短多少 */
export const PET_LURE = 0.05;
/** 親密度到這些數字多一顆心 */
export const PET_HEARTS = [5, 15, 30, 50, 80];
export const petHeartsOf = (love: number): number => PET_HEARTS.filter((need) => love >= need).length;
export const careOf = (care: Partial<Record<PetId, PetCare>>, id: PetId): PetCare => care[id] ?? NEW_CARE;

export function moodText(mood: number): string {
  return mood >= 85 ? '超開心 🥰' : mood >= HAPPY_MOOD ? '開心 😊' : mood >= 30 ? '普通 🙂' : '無聊 😿';
}
