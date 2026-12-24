// 各種年紀和體型的客人：爺爺奶奶、高個子、圓滾滾的大叔、推嬰兒車的媽媽……
// 只影響樣子，規則和一般客人一樣。看第幾天和客人編號決定，雙人時兩支手機會看到一樣的人。
// 身材的比例在這裡，衣服、髮型和隨身物品的模型在 scene/folks.ts。
import { dayRandom } from './calendar.ts';
import type { AvatarName, ColorId } from './outfits.ts';

export interface Folk {
  name: string;
  /** 身材：左右前後多寬、多高；頭的大小 */
  wide: number;
  tall: number;
  head: number;
  /** 駝背多少（往前傾的弧度） */
  stoop: number;
  hair: AvatarName;
  hairColor?: ColorId;
}

export const FOLKS = {
  grandpa: { name: '拄拐杖的爺爺', wide: 1, tall: 0.92, head: 1, stoop: 0.24, hair: 'shibu', hairColor: 'white' },
  grandma: { name: '提毛線籃的奶奶', wide: 1.06, tall: 0.84, head: 1, stoop: 0.2, hair: 'shibu', hairColor: 'silver' },
  lanky: { name: '好高的籃球員', wide: 1.02, tall: 1.34, head: 0.98, stoop: 0, hair: 'boy' },
  uncle: { name: '圓滾滾的大叔', wide: 1.34, tall: 0.96, head: 1.04, stoop: -0.06, hair: 'fumiriya', hairColor: 'black' },
  mom: { name: '推嬰兒車的媽媽', wide: 1.02, tall: 1.03, head: 1, stoop: 0, hair: 'shino' },
  pupil: { name: '揹書包的小學生', wide: 0.82, tall: 0.68, head: 0.88, stoop: 0, hair: 'shibu' },
  coach: { name: '壯壯的健身教練', wide: 1.16, tall: 1.12, head: 0.98, stoop: -0.05, hair: 'fumiriya', hairColor: 'black' },
  dad: { name: '揹著寶寶的爸爸', wide: 1.06, tall: 1.16, head: 1, stoop: 0, hair: 'boy', hairColor: 'brown' },
} satisfies Record<string, Folk>;

export type FolkId = keyof typeof FOLKS;
export const FOLK_IDS = Object.keys(FOLKS) as FolkId[];
export const isFolk = (id: string): id is FolkId => Object.hasOwn(FOLKS, id);

/** 一天會遇到幾種；模型要先做好，太多會佔記憶體 */
const A_DAY = 5;
/** 一個人來的一般客人裡，多少是這些人 */
const FOLK_CHANCE = 0.42;
/** 親子裡有多少是祖孫 */
const ELDER_CHANCE = 0.5;

/** 今天會遇到的幾種，每天換一批 */
export function folksOf(day: number): FolkId[] {
  return FOLK_IDS.map((id, i) => ({ id, at: dayRandom(day, 300 + i) }))
    .sort((a, b) => a.at - b.at)
    .slice(0, A_DAY)
    .map(({ id }) => id);
}

/** 這位一個人來的客人是哪一種；null 就是平常的樣子 */
export function folkOf(day: number, id: number): FolkId | null {
  if (dayRandom(day * 1000 + id, 320) >= FOLK_CHANCE) return null;
  const today = folksOf(day);
  // 照編號輪流，同時在店裡的才不會是同一種
  return today[(id + day) % today.length]!;
}

/** 帶小孩來的有時是爺爺奶奶 */
export function elderOf(day: number, id: number): FolkId | null {
  const elders = folksOf(day).filter((f) => f === 'grandpa' || f === 'grandma');
  return elders.length > 0 && dayRandom(day * 1000 + id, 330) < ELDER_CHANCE ? elders[id % elders.length]! : null;
}
