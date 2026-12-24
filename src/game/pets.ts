// 寵物目錄。外觀在 scene/pets.ts，走來走去和撒嬌在 scene/crew.ts。
// 加一點舒適度；摸摸、餵零食、丟球讓牠們開心，開心的寵物會招來客人。

export interface PetInfo {
  /** 決定用哪種床；critter 是貓狗以外的，睡狗窩和共用的床 */
  kind: 'cat' | 'dog' | 'critter';
  /** 叫聲（檔名在 sound.ts） */
  voice: 'cat' | 'dog' | 'quack' | 'squeak';
  name: string;
  icon: string;
  about: string;
  price: number;
}

export const PETS = {
  orange: { kind: 'cat', voice: 'cat', name: '橘貓', icon: '🐱', about: '愛睡覺，最喜歡壁爐邊', price: 900 },
  tuxedo: { kind: 'cat', voice: 'cat', name: '賓士貓', icon: '🐱', about: '穿著燕尾服的小紳士', price: 1200 },
  calico: { kind: 'cat', voice: 'cat', name: '三花貓', icon: '🐱', about: '喜歡坐在客人旁邊', price: 1500 },
  shiba: { kind: 'dog', voice: 'dog', name: '柴犬', icon: '🐶', about: '叫一聲就跑過來', price: 900 },
  bichon: { kind: 'dog', voice: 'dog', name: '比熊犬', icon: '🐶', about: '像一團會走路的棉花糖', price: 1200 },
  husky: { kind: 'dog', voice: 'dog', name: '哈士奇', icon: '🐶', about: '精力充沛，整天巡店', price: 1500 },
  duck: { kind: 'critter', voice: 'quack', name: '柯爾鴨', icon: '🦆', about: '搖搖擺擺跟在你後面', price: 1000 },
  hedgehog: { kind: 'critter', voice: 'squeak', name: '刺蝟', icon: '🦔', about: '一害羞就捲成一顆球', price: 1100 },
  sphynx: { kind: 'cat', voice: 'cat', name: '無毛貓', icon: '🐈', about: '怕冷，一定要穿毛衣', price: 1800 },
  bernard: { kind: 'dog', voice: 'dog', name: '聖伯納犬', icon: '🐕', about: '脖子上的小木桶裝著熱可可', price: 2000 },
  capybara: { kind: 'critter', voice: 'squeak', name: '水豚', icon: '🦫', about: '頭上頂著橘子，什麼都不急', price: 2400 },
  redpanda: { kind: 'critter', voice: 'squeak', name: '小熊貓', icon: '🦝', about: '尾巴比身體還蓬', price: 2800 },
} satisfies Record<string, PetInfo>;

export type PetId = keyof typeof PETS;
export const PET_IDS = Object.keys(PETS) as PetId[];

/** 每隻寵物加多少舒適度 */
export const PET_COMFORT = 8;
/** 店裡同時最多幾隻：開店時 1 隻，每擴建一次多 1 隻。再多養的先在家休息，可以換班。 */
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
/** 在家休息的寵物每天恢復多少心情，最多恢復到這裡 */
export const HOME_REST = 10;
export const HOME_MOOD = 80;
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

// ---------- 客人帶來的寵物 ----------

/** 客人牽來的寵物：外形都和店裡能養的不一樣，只會跟著主人進出 */
export const GUEST_PETS = {
  corgi: { kind: 'dog', name: '柯基', icon: '🐕' },
  dachshund: { kind: 'dog', name: '臘腸狗', icon: '🌭' },
  poodle: { kind: 'dog', name: '貴賓狗', icon: '🐩' },
  bunny: { kind: 'critter', name: '小白兔', icon: '🐇' },
  frenchie: { kind: 'dog', name: '法鬥', icon: '🐶' },
  piglet: { kind: 'critter', name: '迷你豬', icon: '🐷' },
  tortoise: { kind: 'critter', name: '陸龜', icon: '🐢' },
  alpaca: { kind: 'critter', name: '小羊駝', icon: '🦙' },
  /** 突發事件溜進店裡的野貓，不會跟客人來 */
  stray: { kind: 'cat', name: '小野貓', icon: '🐈' },
  /** 觀星故事裡長大的小貓，只跟著小鈴和星博士來 */
  sirius: { kind: 'cat', name: '天狼', icon: '🐈' },
} as const;

export type GuestPetId = keyof typeof GUEST_PETS;
export const GUEST_PET_IDS = Object.keys(GUEST_PETS) as GuestPetId[];
/** 會跟著客人來的 */
export const VISITING_PET_IDS = GUEST_PET_IDS.filter((id) => id !== 'stray' && id !== 'sirius');
export type AnyPetId = PetId | GuestPetId;

export const kindOf = (id: AnyPetId): PetInfo['kind'] => (id in PETS ? PETS[id as PetId].kind : GUEST_PETS[id as GuestPetId].kind);

/** 一般客人帶寵物來的機會 */
export const GUEST_PET_CHANCE = 0.14;
/** 店裡有自己的寵物時，帶寵物來的客人看牠們玩在一起，比較有耐心 */
export const PET_PLAYDATE_PATIENCE = 1.2;
