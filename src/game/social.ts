// 店的社群帳號：拍一張店裡的照片發文，照片越好看、越熱鬧，按讚和新追蹤的人越多。
// 追蹤的人多了，路過的人也更想進來；追蹤到一定人數，網紅會來店裡。

/** 一則發文 */
export interface Post {
  day: number;
  likes: number;
  /** 這篇帶來幾位新追蹤 */
  gained: number;
  caption: string;
  score: number;
}

/** 拍照時店裡的樣子 */
export interface PhotoParts {
  /** 舒適度星數 0～5 */
  comfort: number;
  /** 擺出 3 種以上的家具風格有幾套 */
  sets: number;
  pets: number;
  /** 店裡的客人（營業中才有） */
  guests: number;
  /** 櫥窗裡的甜點（營業中才擺出來） */
  showcase: number;
  festival: boolean;
  /** 有自己取店名、換招牌或杯子 */
  brand: boolean;
  /** 和上一篇的擺法一樣：追蹤的人會覺得膩 */
  same: boolean;
}

/** 一天只能發一篇 */
export const POSTS_PER_DAY = 1;
export const KEEP_POSTS = 12;
/** 相簿最多留幾張照片（存在手機裡） */
export const KEEP_PHOTOS = 6;

/** 照片的分數和加分的理由 */
export function photoScore(p: PhotoParts): { score: number; lines: string[] } {
  const parts: [string, number][] = [
    [`舒適度 ${'★'.repeat(p.comfort) || '☆'}`, p.comfort * 8],
    [`成套的家具 ${p.sets} 套`, Math.min(4, p.sets) * 7],
    [`寵物 ${p.pets} 隻`, Math.min(3, p.pets) * 6],
    [`店裡的客人 ${p.guests} 位`, Math.min(10, p.guests) * 3],
    [`櫥窗甜點 ${p.showcase} 樣`, p.showcase * 4],
    ['節日布置', p.festival ? 12 : 0],
    ['自己的店名和招牌', p.brand ? 6 : 0],
  ];
  const kept = parts.filter(([, n]) => n > 0);
  const base = 10 + kept.reduce((sum, [, n]) => sum + n, 0);
  const score = Math.round(p.same ? base * 0.5 : base);
  return { score, lines: [...kept.map(([text, n]) => `${text} +${n}`), ...(p.same ? ['跟上一篇一樣，大家有點膩了 ×0.5'] : [])] };
}

/** 按讚數：分數越高、追蹤越多，讚越多。luck 是 0～1 的亂數 */
export const likesOf = (score: number, followers: number, luck: number): number => Math.round(score * (1 + followers / 150) * (0.8 + luck * 0.4));
/** 新追蹤：主要看照片好不好，讚多也會帶一些 */
export const gainedOf = (score: number, likes: number): number => Math.max(1, Math.round(score * 0.5 + likes * 0.05));

/** 追蹤人數對來客間隔的倍數：最多客人多一成八 */
export const followerArrival = (followers: number): number => 1 - Math.min(0.15, followers / 6000);

export function followerText(followers: number): string {
  const change = Math.round((1 / followerArrival(followers) - 1) * 100);
  return change > 0 ? `看過貼文的人會來店裡（客人 +${change}%）` : '追蹤的人還不多';
}

/** 追蹤到這麼多人，網紅就會來 */
export const INFLUENCER_FOLLOWERS = 300;
/** 網紅開心離開時發文，帶來這麼多新追蹤 */
export const INFLUENCER_GAIN = 80;

const CAPTIONS = ['今天的店裡 ☕', '午後的小角落 🌤️', '來杯咖啡休息一下吧 💕', '新的布置大家喜歡嗎？✨', '今天也謝謝大家光臨 🙏', '甜點剛出爐 🍰', '等你來坐坐 🪑', '一起度過悠閒的時光 🎵'];

export function captionOf(name: string, day: number, open: boolean): string {
  const line = CAPTIONS[(day * 7 + (open ? 3 : 0)) % CAPTIONS.length]!;
  return `#${name} ${line}`;
}
