// 偶爾出的小糗：打噴嚏、打嗝、湯匙掉了、手機差點飛出去、走路絆一下、打瞌睡、吸管戳到臉、蝴蝶停在鼻子上。
// 他們自己會處理好，不用玩家管；只影響畫面。手和東西的位置跟 chores.ts 一樣用身體座標。
import type { Frame, Thing } from './chores.ts';
import { tipped } from './duets.ts';
import { smooth } from './meal.ts';
import type { Mood } from './people.ts';

const { sin, abs, max, exp, PI } = Math;
type V = readonly [number, number, number];
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** 從 from 開始升到 1，到 to 又降回 0 */
const span = (t: number, from: number, to: number, soft = 0.2): number => smooth(from, from + soft, t) * (1 - smooth(to - soft, to, t));
const L: V = [0.13, 0.6, 0.24];
const R: V = [-0.13, 0.6, 0.24];

/** 坐著等、坐著吃、排隊、走路 */
export type Moment = 'wait' | 'eat' | 'queue' | 'walk';
interface Mishap {
  seconds: number;
  when: readonly Moment[];
  /** 只有喝有吸管的飲料時才會 */
  straw?: true;
  frame(t: number): Frame;
  mood(t: number): Mood;
  talk?(t: number): boolean;
  /** 什麼時候冒出小圖示或一句話 */
  cues: readonly (readonly [at: number, icon: string, text?: true])[];
}

const MISHAPS = {
  /** 哈……啾！然後擦擦鼻子 */
  sneeze: {
    seconds: 3.2,
    when: ['wait', 'eat', 'queue'],
    cues: [[1.02, '哈啾！', true], [1.15, '🤧']],
    mood: (t) => (t < 0.95 ? 'worried' : t < 1.35 ? 'cry' : t < 2.6 ? 'shy' : 'smile'),
    talk: () => false,
    frame(t) {
      // 吸氣吸兩次，頭越仰越高，最後整個人往前彈
      const draw = (smooth(0.1, 0.4, t) * 0.5 + smooth(0.55, 0.92, t) * 0.5) * (1 - smooth(0.95, 1.05, t));
      const burst = t > 1 ? exp(-(t - 1) * 3.4) : 0;
      const wipe = span(t, 1.55, 2.75, 0.22);
      const lean = -0.14 * draw + 0.42 * burst;
      const up = max(smooth(0.6, 0.98, t) * (1 - smooth(1.3, 1.5, t)), wipe);
      const rub = wipe > 0.8 ? sin(t * 16) * 0.018 : 0;
      return {
        left: tipped(L[0], L[1], L[2], lean),
        right: tipped(mix(R[0], -0.02 + rub, up), mix(R[1], 0.95, up), mix(R[2], 0.3, up), lean),
        lean,
        nod: -0.42 * draw + 0.3 * burst,
        things: wipe > 0.3 ? [{ id: 'napkin', at: tipped(-0.01 + rub, 0.97, 0.31, lean), rot: [0.2, 0, rub * 6], scale: 0.9 }] : [],
      };
    },
  },
  /** 打嗝：身體彈三下，趕快摀住嘴 */
  hiccup: {
    seconds: 3.6,
    when: ['eat'],
    cues: [[0.3, '嗝！', true], [1.25, '嗝！', true], [2.15, '💦']],
    mood: (t) => ([0.3, 1.25, 2.15].some((at) => t > at && t < at + 0.3) ? 'wow' : t < 3 ? 'shy' : 'smile'),
    frame(t) {
      const jolt = [0.3, 1.25, 2.15].reduce((sum, at) => sum + (t > at ? exp(-(t - at) * 9) : 0), 0);
      const cover = span(t, 0.4, 3.3, 0.25);
      return { left: L, right: [mix(R[0], -0.02, cover), mix(R[1], 0.92, cover) + jolt * 0.02, mix(R[2], 0.28, cover)], lean: -0.1 * jolt + 0.05, nod: -0.16 * jolt + cover * 0.08, tilt: sin(t * 3) * 0.02, things: [] };
    },
  },
  /** 湯匙掉到地上：咦？彎腰撿起來擦一擦 */
  spoon: {
    seconds: 4.2,
    when: ['wait', 'eat'],
    cues: [[0.62, '❗'], [2.9, '✨']],
    mood: (t) => (t < 0.45 ? 'smile' : t < 1.1 ? 'wow' : t < 3 ? 'shy' : 'happy'),
    frame(t) {
      const down = span(t, 1.1, 2.4, 0.4);
      const lean = 0.78 * down;
      const wipe = span(t, 2.6, 3.9, 0.25);
      const held = t > 1.75;
      const spin = t < 0.35 ? t * 12 : 0;
      const slip = smooth(0.32, 0.66, t);
      const hand: V = held && down < 0.5 ? [-0.06, mix(0.62, 0.76, wipe), 0.3] : [mix(R[0], -0.31, down), mix(0.66, 0.2, down), 0.27];
      // 沒被拿著的時候用原來的位置，要扣掉彎腰
      const floor: V = [mix(-0.13, -0.33, slip), mix(0.72, 0.05, slip * slip) + abs(sin(max(0, t - 0.66) * 14)) * 0.05 * exp(-max(0, t - 0.66) * 6), 0.3];
      const at = held ? ([hand[0], hand[1] + 0.05, hand[2] + 0.03] as const) : floor;
      return {
        left: tipped(...(wipe > 0.4 ? ([0.04 + sin(t * 12) * 0.03, 0.78, 0.31] as const) : L), lean),
        right: tipped(...hand, lean),
        lean,
        tilt: down * 0.2,
        nod: smooth(0.4, 0.7, t) * (1 - smooth(2.3, 2.7, t)) * 0.3 * (1 - down) + down * 0.1,
        roll: smooth(0.4, 0.7, t) * (1 - smooth(2.3, 2.7, t)) * -0.12,
        things: [
          { id: 'spoon', at: tipped(...at, lean), rot: held ? [0, 0.4, 0.3] : [spin, slip * 5, slip * 7], scale: 1.1 },
          ...(wipe > 0.5 ? [{ id: 'napkin' as const, at: tipped(0.02 + sin(t * 12) * 0.03, 0.82, 0.32, lean), scale: 0.8 } satisfies Thing] : []),
        ],
      };
    },
  },
  /** 手機從手裡彈出去，左撈右撈接住了 */
  phone: {
    seconds: 3.2,
    when: ['wait', 'queue'],
    cues: [[0.5, '❗'], [2.1, '😮‍💨']],
    mood: (t) => (t < 0.45 ? 'calm' : t < 1.7 ? 'wow' : t < 2.5 ? 'shy' : 'smile'),
    frame(t) {
      const flying = t > 0.45 && t < 1.65;
      const k = flying ? (t - 0.45) / 0.4 : 0;
      const n = Math.floor(k);
      const hop = flying ? abs(sin(k * PI)) : 0;
      const side = [-0.02, 0.12, -0.1, 0][Math.min(3, n)]!;
      const next = [0.12, -0.1, 0, 0][Math.min(3, n)]!;
      const x = flying ? mix(side, next, k - n) : 0;
      const y = 0.76 + hop * 0.17;
      const hug = smooth(1.62, 1.85, t) * (1 - smooth(2.7, 3, t));
      const grab = flying ? sin(k * PI * 2) * 0.05 : 0;
      return {
        left: [flying ? x + 0.09 : 0.05, 0.72 + grab, mix(0.28, 0.2, hug)],
        right: [flying ? x - 0.09 : -0.05, 0.72 - grab, mix(0.28, 0.2, hug)],
        lean: flying ? 0.08 : -0.04 * hug,
        nod: flying ? -0.1 + hop * -0.1 : 0.1 * hug,
        roll: flying ? x * -1.2 : 0,
        tilt: flying ? x * -0.5 : 0,
        things: [{ id: 'phone', at: [x, flying ? y : mix(0.76, 0.8, hug), mix(0.3, 0.23, hug)], rot: flying ? [k * 5, k * 3, k * 4] : [-0.3, 0, 0] }],
      };
    },
  },
  /** 走路絆了一下，拍拍衣服，假裝沒事 */
  stumble: {
    seconds: 2.2,
    when: ['walk'],
    cues: [[0.12, '❗'], [1.25, '🎵']],
    mood: (t) => (t < 0.7 ? 'wow' : t < 1.1 ? 'shy' : 'smug'),
    talk: (t) => t > 1.2 && t < 1.9,
    frame(t) {
      const fall = t < 0.75 ? sin((t / 0.75) * PI) : 0;
      const wind = sin(t * 26) * 0.1 * fall;
      return { left: [0.3 + fall * 0.06, 0.72 + fall * 0.12 + wind, 0.1 + fall * 0.14], right: [-0.3 - fall * 0.06, 0.72 + fall * 0.12 - wind, 0.1 + fall * 0.14], lean: fall * 0.52, nod: fall * -0.2, tilt: wind * 0.8, things: [] };
    },
  },
  /** 打瞌睡：頭一點一點，突然驚醒，擦擦嘴角 */
  doze: {
    seconds: 6.2,
    when: ['wait'],
    cues: [[1.2, '💤'], [2.7, '💤'], [4.15, '❗']],
    mood: (t) => (t < 0.7 ? 'calm' : t < 4.1 ? 'sleepy' : t < 4.8 ? 'wow' : 'shy'),
    frame(t) {
      // 慢慢往下掉，拉回來一點，再往下掉
      const sink = t < 4.1 ? smooth(0.4, 2.2, t) * 0.7 - span(t, 2.2, 2.75, 0.2) * 0.4 + smooth(2.9, 4, t) * 0.4 : 0;
      const wake = t > 4.1 ? exp(-(t - 4.1) * 5) : 0;
      const wipe = span(t, 4.7, 5.8, 0.25);
      return {
        left: tipped(L[0], L[1], L[2], sink * 0.2),
        right: tipped(mix(R[0], -0.05 + sin(t * 9) * 0.02 * wipe, wipe), mix(R[1], 0.9, wipe), mix(R[2], 0.27, wipe), sink * 0.2),
        lean: sink * 0.2 - wake * 0.14,
        nod: sink * 0.42 - wake * 0.24,
        roll: sink * 0.22 + (t > 4.3 ? sin((t - 4.3) * 5) * 0.12 * exp(-(t - 4.3) * 1.5) : 0),
        tilt: sink * 0.08,
        things: [],
      };
    },
  },
  /** 低頭找吸管，戳到臉頰兩次才喝到 */
  straw: {
    seconds: 3.4,
    when: ['eat'],
    straw: true,
    cues: [[0.75, '❓'], [2.5, '😅']],
    mood: (t) => (t < 0.7 ? 'happy' : t < 1.9 ? 'wow' : t < 2.4 ? 'happy' : 'shy'),
    talk: (t) => (t > 0.45 && t < 0.7) || (t > 1.35 && t < 1.6),
    frame(t) {
      const lean = span(t, 0.15, 2.9, 0.35) * 0.32;
      const miss = span(t, 0.6, 1.15, 0.14);
      const again = span(t, 1.45, 1.95, 0.14);
      return {
        left: tipped(0.12, 0.6, 0.28, lean),
        right: tipped(-0.12, 0.6, 0.28, lean),
        lean: lean - (miss + again) * 0.05,
        nod: 0.12 * (lean / 0.32) - (miss + again) * 0.12,
        roll: miss * 0.3 - again * 0.28,
        things: [],
      };
    },
  },
  /** 蝴蝶停在鼻子上：不敢動，變成鬥雞眼 */
  butterfly: {
    seconds: 5,
    when: ['wait', 'queue'],
    cues: [[1.5, '🦋'], [4.3, '💕']],
    mood: (t) => (t < 1.2 ? 'smile' : t < 3.9 ? 'wow' : 'happy'),
    frame(t) {
      const come = smooth(0, 1.2, t);
      const go = smooth(3.7, 4.9, t);
      const beat = 0.35 + abs(sin(t * (come < 1 || go > 0 ? 22 : 3.4))) * 0.95;
      const [x, y, z] = [(1 - come) * 0.42 + sin(t * 5) * 0.05 * (1 - come) - go * 0.5, 0.02 + (1 - come) * 0.3 + go * 0.45 + sin(t * 7) * 0.02 * (1 - come + go), 0.07 + (1 - come) * 0.12 + go * 0.1];
      const point = span(t, 1.9, 3.6, 0.3);
      return {
        left: L,
        right: [mix(R[0], -0.1, point), mix(R[1], 0.8, point), mix(R[2], 0.3, point)],
        nod: -0.08 * come * (1 - go) - go * 0.2,
        roll: go * -0.2,
        things: [],
        face: t > 4.95 ? [] : [
          { id: 'wing', at: [x, y, z], rot: [0.9, beat, 0], scale: 1.5 },
          { id: 'wing', at: [x, y, z], rot: [0.9, -beat, 0], scale: [-1.5, 1.5, 1.5] },
        ],
      };
    },
  },
} satisfies Record<string, Mishap>;

export type MishapId = keyof typeof MISHAPS;
export const mishap = (id: MishapId): Mishap => MISHAPS[id];
const IDS = Object.keys(MISHAPS) as MishapId[];
/** 這時候可能發生的事；sipping 是桌上有插吸管的飲料 */
let last: MishapId | null = null;
export function pickMishap(when: Moment, sipping: boolean, seed: number): MishapId {
  // 不要連續兩次都一樣
  const list = IDS.filter((id) => id !== last && (MISHAPS[id] as Mishap).when.includes(when) && (!(MISHAPS[id] as Mishap).straw || sipping));
  return (last = list[Math.abs(Math.floor(seed)) % list.length] ?? 'sneeze');
}
