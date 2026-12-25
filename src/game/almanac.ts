// 行事曆：現場演奏、包場、旅行商人、節日和比賽各在哪一天。
// 全部排在同一張表，才不會幾件擠在同一天、過幾天又什麼都沒有。只看第幾天，兩支手機算出來一樣。

export type Happening = 'show' | 'party' | 'trader' | 'festival' | 'contest';

export const HAPPENINGS: Record<Happening, { icon: string; name: string }> = {
  show: { icon: '🎸', name: '現場演奏' },
  party: { icon: '🎉', name: '包場預約' },
  trader: { icon: '🐫', name: '旅行商人' },
  festival: { icon: '🎊', name: '節日' },
  contest: { icon: '🏅', name: '比賽' },
};

const WEEK = 7;
/** 兩種星期輪流：商人、節日、比賽固定在第 3、5、7 天，中間穿插演奏和包場 */
const WEEKS: readonly (readonly Happening[])[] = [
  ['party', 'show', 'trader', 'show', 'festival', 'party', 'contest'],
  ['show', 'party', 'trader', 'party', 'festival', 'show', 'contest'],
];
/** 頭兩天先學開店，不排事情 */
const FROM = 3;

export const happeningOn = (day: number): Happening | null => (day < FROM ? null : WEEKS[Math.floor((day - 1) / WEEK) % WEEKS.length]![(day - 1) % WEEK]!);

/** 這一天（含）之後，下一次是第幾天 */
export function nextOf(what: Happening, day: number): number {
  let d = Math.max(FROM, day);
  while (happeningOn(d) !== what) d++;
  return d;
}

/** 這一天之前已經有過幾次；用來輪流 */
export function timesBefore(what: Happening, day: number): number {
  let n = 0;
  for (let d = FROM; d < day; d++) if (happeningOn(d) === what) n++;
  return n;
}
