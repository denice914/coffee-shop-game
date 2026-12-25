// 客人的評論和店的口碑。客人離開時有機會留一則短評（星星加一句話），最近的評論平均就是口碑。
// 口碑越好，路過的人越願意進來。
import type { GuestId, SpecialId } from './guests.ts';
import { REGULARS, SPECIALS } from './guests.ts';
import type { IncidentId } from './incidents.ts';
import { LOCALS, type LocalId } from './locals.ts';
import { MENU, type ItemId } from './menu.ts';
import { NOOKS, type NookId } from './nooks.ts';
import { PAIRS, type PairId } from './pairs.ts';
import { EVENT_LINES, NICKNAMES, REVIEW_LINES } from './review-lines.ts';
import { theme, type ThemeId } from './themes.ts';

/** 客人留言的原因；決定說什麼話 */
export type ReviewReason = 'angry' | 'forgot' | 'slow' | 'ok' | 'fast' | 'favourite' | 'comfy' | 'music' | 'live' | 'window' | 'party' | 'partyMiss' | 'bean' | 'beanMiss' | 'pet' | 'story' | 'influencer' | 'pair' | 'local' | 'terrace' | 'theme' | 'cozy' | 'wish' | 'event' | 'rank' | 'dish';

/** 從模擬來的一則評論 */
export interface ReviewNote {
  stars: number;
  reason: ReviewReason;
  guest?: GuestId;
  special?: SpecialId;
  local?: LocalId;
  mate?: PairId;
  theme?: ThemeId;
  /** 吃了什麼、坐在哪種位子、今天發生了什麼事 */
  item?: ItemId;
  nook?: NookId;
  incident?: IncidentId;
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

/** 從最近幾則評論算口碑 */
export const KEEP_REVIEWS = 40;
/** 還沒有評論時的口碑 */
export const START_FAME = 3.5;

function linesOf({ reason, theme: id, mate, incident }: ReviewNote, turn: number): string[] {
  if (reason === 'pair') return PAIRS[mate ?? 'couple'].reviews;
  if (reason === 'event') return (incident && EVENT_LINES[incident]) ?? REVIEW_LINES.ok;
  return reason === 'theme' && id && turn % 3 ? theme(id).reviews : REVIEW_LINES[reason];
}

export function reviewOf(note: ReviewNote, day: number, salt: number): Review {
  const texts = linesOf(note, day + salt);
  // 沒有寫吃了什麼的（舊存檔、包場），跳過提到餐點的句子
  const usable = note.item ? texts : texts.filter((line) => !line.includes('{dish}'));
  const text = usable[(salt * 3 + day) % usable.length]!.replace('{dish}', note.item ? MENU[note.item].name : '').replace('{nook}', NOOKS[note.nook ?? 'quiet'].name);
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
