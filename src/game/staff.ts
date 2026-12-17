// 店員：每個人個性不同，有的手快但常出錯，有的慢但做得漂亮。
// 外場（點單收桌）擴建一次後才有；咖啡師和甜點師擴建成雙排大店後才會自己做餐點。
// 雇用的人可以排到任何一個位置，衣服在「人物造型」裡換。
import type { Look } from './outfits.ts';

export type CrewRole = 'helper' | 'drink' | 'dessert';
export const CREW_ROLES: CrewRole[] = ['helper', 'drink', 'dessert'];
export const CREW_ROLE_NAMES: Record<CrewRole, string> = { helper: '外場', drink: '咖啡師', dessert: '甜點師' };

/** 對規則的影響 */
export interface Traits {
  /** 走路速度的倍數（外場用） */
  speed: number;
  /** 製作時間的倍數，越小越快（咖啡師、甜點師用） */
  cook: number;
  /** 做壞要重做的機會 */
  oops: number;
  /** 做出漂亮餐點時多拿的小費比例 */
  art: number;
  /** 點單時讓客人恢復多少耐心（外場用） */
  charm: number;
}

export const PLAIN: Traits = { speed: 1, cook: 1, oops: 0, art: 0, charm: 0 };

export interface StaffInfo {
  name: string;
  about: string;
  price: number;
  look: Look;
  traits: Traits;
  /** 開店就在的人 */
  starter?: CrewRole;
}

export const STAFF = {
  xiang: { name: '小翔', about: '開店就在的好幫手，什麼都做得剛剛好', price: 0, look: { face: 'boy', hair: 'boy', body: 'boy' }, traits: PLAIN, starter: 'helper' },
  wenye: { name: '文也', about: '開店就在的咖啡師，穩穩的', price: 0, look: { face: 'fumiriya', hair: 'fumiriya', body: 'fumiriya' }, traits: PLAIN, starter: 'drink' },
  victoria: { name: '維多', about: '開店就在的甜點師，穩穩的', price: 0, look: { face: 'victoria', hair: 'victoria', body: 'victoria' }, traits: PLAIN, starter: 'dessert' },
  dash: { name: '阿疾', about: '手腳超快，但常常手滑要重做', price: 1500, look: { face: 'shibu', hair: 'fumiriya', body: 'sailor', hat: 'headphones' }, traits: { speed: 1.4, cook: 0.72, oops: 0.18, art: 0, charm: 0 } },
  slowpoke: { name: '慢慢', about: '動作慢吞吞，但做出來的漂亮到客人多給小費', price: 1800, look: { face: 'shino', hair: 'shino', body: 'maid', hat: 'maidBand' }, traits: { speed: 0.8, cook: 1.25, oops: 0, art: 0.15, charm: 0.05 } },
  smiley: { name: '小陽', about: '笑容滿分，客人被招呼過心情都會變好', price: 2000, look: { face: 'vivi', hair: 'neko', body: 'lop', hat: 'lopHat' }, traits: { speed: 1.1, cook: 1, oops: 0.04, art: 0, charm: 0.25 } },
  master: { name: '老師傅', about: '經驗老到，又快又穩，請來要花比較多錢', price: 3500, look: { face: 'darkness', hair: 'vita', body: 'chef', hat: 'chefHat' }, traits: { speed: 1.05, cook: 0.8, oops: 0, art: 0.08, charm: 0.05 } },
  rookie: { name: '小新', about: '便宜的新人，偶爾出錯，但很認真', price: 600, look: { face: 'neko', hair: 'boy', body: 'shibu', glasses: 'roundGlasses' }, traits: { speed: 1, cook: 1.1, oops: 0.1, art: 0, charm: 0.08 } },
} satisfies Record<string, StaffInfo>;

export type StaffId = keyof typeof STAFF;
export const STAFF_IDS = Object.keys(STAFF) as StaffId[];
export const STARTERS: Record<CrewRole, StaffId> = { helper: 'xiang', drink: 'wenye', dessert: 'victoria' };

/** 每項能力換成 1～5 顆星，給畫面看 */
export function ratings({ speed, cook, oops, art, charm }: Traits): { label: string; stars: number }[] {
  const clamp = (n: number) => Math.max(1, Math.min(5, Math.round(n)));
  return [
    { label: '速度', stars: clamp(3 + (speed - 1) * 5) },
    { label: '手藝', stars: clamp(3 + (1 - cook) * 6 + art * 8) },
    { label: '穩定', stars: clamp(5 - oops * 20) },
    { label: '親切', stars: clamp(2 + charm * 10) },
  ];
}

/** 這個位置現在有沒有在上班：外場要擴建一次，咖啡師和甜點師要擴建兩次才會自己做 */
export const isWorking = (role: CrewRole, level: number): boolean => (role === 'helper' ? level >= 1 : level >= 2);

// ---------- 店員成長 ----------

/** 經驗值到這些數字時升級：Lv1 到 Lv5 */
export const STAFF_XP = [0, 30, 80, 160, 280];
export const MOST_STAFF_LEVEL = STAFF_XP.length;
export const staffLevel = (xp: number): number => STAFF_XP.filter((need) => xp >= need).length;

/** 上一天班拿多少經驗：底薪 10，服務越多客人越多 */
export const workXp = (served: number): number => 10 + Math.floor(served / 3);
/** 上課：一晚一次，花錢換經驗；等級越高越貴 */
export const LESSON_XP = 40;
export const lessonPrice = (level: number): number => 150 + level * 100;

/** 升級後的個性：每升一級手腳快一點、穩一點、手藝和親切也進步 */
export function grownTraits(traits: Traits, level: number): Traits {
  const up = Math.max(0, level - 1);
  return {
    speed: traits.speed * (1 + up * 0.04),
    cook: traits.cook * (1 - up * 0.04),
    oops: traits.oops * (1 - up * 0.18),
    art: traits.art + up * 0.02,
    charm: traits.charm + up * 0.02,
  };
}
