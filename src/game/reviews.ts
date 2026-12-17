// 客人的評論和店的口碑。客人離開時有機會留一則短評（星星加一句話），最近的評論平均就是口碑。
// 口碑越好，路過的人越願意進來。
import type { GuestId, SpecialId } from './guests.ts';
import { REGULARS, SPECIALS } from './guests.ts';

/** 客人留言的原因；決定說什麼話 */
export type ReviewReason = 'angry' | 'forgot' | 'slow' | 'ok' | 'fast' | 'favourite' | 'comfy' | 'music' | 'window' | 'party' | 'partyMiss';

/** 從模擬來的一則評論 */
export interface ReviewNote {
  stars: number;
  reason: ReviewReason;
  guest?: GuestId;
  special?: SpecialId;
  /** 一般客人的編號，用來挑暱稱 */
  look: number;
}

/** 存起來的一則評論 */
export interface Review {
  day: number;
  stars: number;
  who: string;
  text: string;
}

const TEXTS: Record<ReviewReason, string[]> = {
  angry: ['排好久都沒位子，只好先走了……', '在門口等到腿痠，下次再來吧'],
  forgot: ['點完等好久都沒上菜', '我的餐點好像被忘記了 😢'],
  slow: ['好喝，但等有點久', '東西不錯，上菜再快一點就更好了'],
  ok: ['還不錯，會再來', '咖啡穩穩的，很舒服', '價錢合理，味道也好'],
  fast: ['上菜超快！上班前來剛剛好', '一坐下就點到餐，效率滿分', '動作好快，店員好厲害'],
  favourite: ['吃到我最愛的，今天好幸福', '每次來都點這個，一樣好吃！'],
  comfy: ['店裡布置好可愛，坐著好放鬆', '沙發好舒服，一不小心就坐了一下午', '家具好有特色，每個角落都想拍照'],
  music: ['店裡的音樂好好聽', '一邊聽音樂一邊喝咖啡，太享受了'],
  window: ['被櫥窗裡的甜點吸引進來的！', '路過看到櫥窗好漂亮，忍不住進來'],
  party: ['派對辦得好成功，謝謝你們！', '包場的餐點和布置都好棒'],
  partyMiss: ['派對的餐點沒有送齊，有點可惜', '包場那天好像有點手忙腳亂'],
};

const NICKNAMES = ['路過的上班族', '附近的大學生', '帶小孩的媽媽', '散步的爺爺', '遛狗的姊姊', '拍照的觀光客', '下課的高中生', '來約會的情侶'];

/** 從最近幾則評論算口碑 */
export const KEEP_REVIEWS = 40;
/** 還沒有評論時的口碑 */
export const START_FAME = 3.5;

export function reviewOf(note: ReviewNote, day: number, salt: number): Review {
  const texts = TEXTS[note.reason];
  const text = texts[(salt + day) % texts.length]!;
  const who = note.guest ? `${REGULARS[note.guest].icon} ${REGULARS[note.guest].name}` : note.special ? `${SPECIALS[note.special].icon} ${SPECIALS[note.special].name}` : `🙂 ${NICKNAMES[(note.look + day + salt) % NICKNAMES.length]}`;
  return { day, stars: Math.max(1, Math.min(5, note.stars)), who, text };
}

/** 口碑：最近評論的平均星數，一位小數 */
export function fameOf(reviews: readonly Review[]): number {
  if (reviews.length === 0) return START_FAME;
  return Math.round((reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length) * 10) / 10;
}

/** 口碑對來客間隔的倍數：5 顆星客人多一成二，2 顆星少一成多 */
export const fameArrival = (fame: number): number => 1 - (fame - START_FAME) * 0.08;

/** 給畫面看：客人多了或少了幾成 */
export function fameText(fame: number): string {
  const change = Math.round((1 / fameArrival(fame) - 1) * 100);
  return change > 0 ? `路過的人更願意進來（客人 +${change}%）` : change < 0 ? `口碑不太好，客人變少了（${change}%）` : '口碑普通';
}

export const starText = (stars: number): string => '⭐'.repeat(Math.round(stars));

/** 每位客人留評論的機會 */
export const REVIEW_CHANCE = 0.4;
