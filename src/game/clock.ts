// 營業中的時間：早上 8 點開門、晚上 8 點打烊。午餐和放學時客人比較多，光線也跟著時間變。

export const OPEN_HOUR = 8;
export const CLOSE_HOUR = 20;

/** 0 是剛開門、1 是打烊 → 幾點幾分 */
export function clockText(progress: number): string {
  const minutes = Math.floor((OPEN_HOUR + (CLOSE_HOUR - OPEN_HOUR) * Math.min(1, Math.max(0, progress))) * 60);
  return `${Math.floor(minutes / 60)}:${String(Math.floor((minutes % 60) / 10) * 10).padStart(2, '0')}`;
}

export const clockIcon = (progress: number): string => (progress < 0.25 ? '🌅' : progress < 0.7 ? '☀️' : '🌇');

/** 一天裡客人特別多的時段：arrival 是來客間隔的倍數（越小越多人） */
export interface Rush {
  id: 'lunch' | 'school';
  from: number;
  to: number;
  arrival: number;
  text: string;
}

export const RUSHES: readonly Rush[] = [
  // 11:30～13:30
  { id: 'lunch', from: 0.29, to: 0.46, arrival: 0.68, text: '🍱 午餐時間到了，客人變多了！' },
  // 16:00～17:30：學生比較愛甜的
  { id: 'school', from: 0.67, to: 0.79, arrival: 0.82, text: '🎒 放學了！學生們來喝東西' },
];
/** 其他時段的來客間隔：整天平均起來和以前差不多 */
export const QUIET_ARRIVAL = 1.1;
/** 放學時段，學生點甜點或甜飲的機會 */
export const STUDENT_SWEET = 0.6;

export const rushAt = (progress: number): Rush | undefined => RUSHES.find((r) => progress >= r.from && progress < r.to);
export const arrivalAt = (progress: number): number => rushAt(progress)?.arrival ?? QUIET_ARRIVAL;

/** 陽光：早上柔和偏橘、中午最亮、傍晚橘紅；angle 是太陽從東（-1）走到西（1） */
interface SunKey {
  at: number;
  color: [number, number, number];
  intensity: number;
  height: number;
}
const SUN: readonly SunKey[] = [
  { at: 0, color: [1, 0.84, 0.66], intensity: 1.85, height: 7 },
  { at: 0.45, color: [1, 0.95, 0.84], intensity: 2.45, height: 14 },
  { at: 0.75, color: [1, 0.76, 0.52], intensity: 2.05, height: 9 },
  { at: 1, color: [1, 0.5, 0.32], intensity: 1.75, height: 5 },
];

/** 天光：傍晚慢慢變成暖橘色（0 是平常，1 是最橘） */
export const duskAt = (progress: number): number => Math.min(1, Math.max(0, (progress - 0.68) / 0.32));

/** 天有多黑：下午六點左右開始變暗，打烊的時候已經快黑了（1 是全黑） */
export const DARK_AT_CLOSING = 0.6;
export const darkAt = (progress: number): number => {
  const t = Math.min(1, Math.max(0, (progress - 0.8) / 0.2));
  return t * t * (3 - 2 * t) * DARK_AT_CLOSING;
};

export function sunAt(progress: number): { color: [number, number, number]; intensity: number; height: number; side: number } {
  const p = Math.min(1, Math.max(0, progress));
  let i = 0;
  while (i < SUN.length - 2 && p > SUN[i + 1]!.at) i++;
  const a = SUN[i]!;
  const b = SUN[i + 1]!;
  const t = (p - a.at) / (b.at - a.at);
  const mix = (x: number, y: number) => x + (y - x) * t;
  return {
    color: [mix(a.color[0], b.color[0]), mix(a.color[1], b.color[1]), mix(a.color[2], b.color[2])],
    intensity: mix(a.intensity, b.intensity),
    height: mix(a.height, b.height),
    side: p * 2 - 1,
  };
}
