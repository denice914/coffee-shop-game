// 客人的評論和店的口碑。客人離開時有機會留一則短評（星星加一句話），最近的評論平均就是口碑。
// 口碑越好，路過的人越願意進來。
import type { GuestId, SpecialId } from './guests.ts';
import { REGULARS, SPECIALS } from './guests.ts';
import { LOCALS, type LocalId } from './locals.ts';
import { PAIRS, type PairId } from './pairs.ts';
import { theme, type ThemeId } from './themes.ts';

/** 客人留言的原因；決定說什麼話 */
export type ReviewReason = 'angry' | 'forgot' | 'slow' | 'ok' | 'fast' | 'favourite' | 'comfy' | 'music' | 'live' | 'window' | 'party' | 'partyMiss' | 'bean' | 'beanMiss' | 'pet' | 'story' | 'influencer' | 'pair' | 'local' | 'terrace' | 'theme';

/** 從模擬來的一則評論 */
export interface ReviewNote {
  stars: number;
  reason: ReviewReason;
  guest?: GuestId;
  special?: SpecialId;
  local?: LocalId;
  mate?: PairId;
  theme?: ThemeId;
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

const TEXTS: Record<Exclude<ReviewReason, 'pair'>, string[]> = {
  theme: ['大家都認真打扮了，好像在參加派對', '下次變裝日是什麼時候？我要約朋友來'],
  local: ['這個地方的布置，像回到家一樣', '走了好遠的路來，很值得', '下次帶老家的朋友一起來'],
  terrace: ['坐在露台吹風喝咖啡，整個人都放鬆了', '露台的位子太棒了，陽光剛剛好', '在外面看街景配甜點，好像在旅行'],
  angry: ['排好久都沒位子，只好先走了……', '在門口等到腿痠，下次再來吧'],
  forgot: ['點完等好久都沒上菜', '我的餐點好像被忘記了 😢'],
  slow: ['好喝，但等有點久', '東西不錯，上菜再快一點就更好了'],
  ok: ['還不錯，會再來', '咖啡穩穩的，很舒服', '價錢合理，味道也好'],
  fast: ['上菜超快！上班前來剛剛好', '一坐下就點到餐，效率滿分', '動作好快，店員好厲害'],
  favourite: ['吃到我最愛的，今天好幸福', '每次來都點這個，一樣好吃！'],
  comfy: ['店裡布置好可愛，坐著好放鬆', '沙發好舒服，一不小心就坐了一下午', '家具好有特色，每個角落都想拍照'],
  live: ['現場演奏太棒了，聽到咖啡都忘了喝', '下次什麼時候有人來表演？我要坐最前面', '點一杯咖啡就有現場音樂，也太幸福'],
  music: ['店裡的音樂好好聽', '一邊聽音樂一邊喝咖啡，太享受了'],
  window: ['被櫥窗裡的甜點吸引進來的！', '路過看到櫥窗好漂亮，忍不住進來'],
  party: ['派對辦得好成功，謝謝你們！', '包場的餐點和布置都好棒'],
  partyMiss: ['派對的餐點沒有送齊，有點可惜', '包場那天好像有點手忙腳亂'],
  bean: ['今天剛好是我想喝的豆子，太幸運了！', '這支豆子的香氣好棒，懂咖啡的店', '專程來喝這款豆子，果然沒失望'],
  beanMiss: ['想喝的豆子今天沒有，有點可惜', '希望下次能喝到我喜歡的那款豆子'],
  pet: ['我家狗狗和店裡的毛孩玩得好開心', '可以帶寵物來真好，牠一直搖尾巴', '毛孩們湊在一起太療癒了'],
  story: ['在這家店發生了一輩子難忘的事', '謝謝你們陪我們走到今天 💕'],
  influencer: ['拍起來超好看，已經發文推薦了！', '粉絲一定會喜歡這裡，下次帶大家來'],
};

const NICKNAMES = ['路過的上班族', '附近的大學生', '帶小孩的媽媽', '散步的爺爺', '遛狗的姊姊', '拍照的觀光客', '下課的高中生', '來約會的情侶'];

/** 從最近幾則評論算口碑 */
export const KEEP_REVIEWS = 40;
/** 還沒有評論時的口碑 */
export const START_FAME = 3.5;

export function reviewOf(note: ReviewNote, day: number, salt: number): Review {
  const texts = note.reason === 'theme' && note.theme && (salt + day) % 3 ? theme(note.theme).reviews : note.reason === 'pair' ? PAIRS[note.mate ?? 'couple'].reviews : TEXTS[note.reason];
  const text = texts[(salt + day) % texts.length]!;
  const known = note.guest ? REGULARS[note.guest] : note.special ? SPECIALS[note.special] : note.local ? LOCALS[note.local] : null;
  const who = known ? `${known.icon} ${known.name}` : note.mate ? `${PAIRS[note.mate].icon} ${PAIRS[note.mate].who}` : `🙂 ${NICKNAMES[(note.look + day + salt) % NICKNAMES.length]}`;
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

// ---------- 每天挑幾則 ----------

/** 每天最多留下幾則好評、幾則負評；沒有就不硬塞 */
export const DAILY_GOOD = 2;
export const DAILY_BAD = 2;
/** 四顆星以上算好評，其他算要改進的 */
export const isGood = (review: Pick<Review, 'stars'>): boolean => review.stars >= 4;

/** 從今天所有評論裡挑：好評、負評各最多兩則，同一句話不重複，先挑說法不一樣的 */
export function pickReviews(said: readonly Review[]): Review[] {
  const choose = (pool: Review[], most: number) => {
    const chosen: Review[] = [];
    // 先挑星數最極端的（最好的好評、最差的負評）
    for (const r of pool) if (chosen.length < most && !chosen.some((c) => c.text === r.text)) chosen.push(r);
    return chosen;
  };
  const good = choose(said.filter(isGood).sort((a, b) => b.stars - a.stars), DAILY_GOOD);
  const bad = choose(said.filter((r) => !isGood(r)).sort((a, b) => a.stars - b.stars), DAILY_BAD);
  return [...good, ...bad];
}

/** 每天全部評論的星數加總，口碑用這個算（挑出來給人看的只是一部分） */
export interface Rating {
  day: number;
  sum: number;
  count: number;
}

/** 口碑看最近幾天 */
export const RATING_DAYS = 7;

export function fameOfRatings(ratings: readonly Rating[]): number {
  const count = ratings.reduce((n, r) => n + r.count, 0);
  if (count === 0) return START_FAME;
  return Math.round((ratings.reduce((n, r) => n + r.sum, 0) / count) * 10) / 10;
}

/** 舊存檔沒有每日加總：用留下來的評論補一份 */
export function ratingsFrom(reviews: readonly Review[]): Rating[] {
  const days = new Map<number, Rating>();
  for (const r of reviews) {
    const day = days.get(r.day) ?? { day: r.day, sum: 0, count: 0 };
    day.sum += r.stars;
    day.count++;
    days.set(r.day, day);
  }
  return [...days.values()].sort((a, b) => b.day - a.day).slice(0, RATING_DAYS);
}
