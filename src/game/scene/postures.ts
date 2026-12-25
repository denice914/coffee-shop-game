// 坐著的時候每個人的坐法：翹腳、托腮、靠椅背、手指敲桌子、小孩晃腳……，隔一陣子換一個。
// 只影響畫面。腿的角度直接給關節，手的位置跟 chores.ts 一樣用身體座標（桌面高 0.6）。
import * as THREE from 'three';
import type { GaitId } from '../gaits.ts';
import type { Frame } from './chores.ts';
import { tipped } from './duets.ts';
import { smooth } from './meal.ts';

const { sin, abs, max, PI } = Math;
type V = readonly [number, number, number];

/** 左腿、右腿：大腿抬多高、往旁邊轉、往旁邊開，膝蓋彎多少 */
export type Legs = readonly [V, number, V, number];
interface Posture {
  /** 往桌子靠近多少，手肘才放得到桌上 */
  slide?: number;
  legs(t: number): Legs;
  /** 上半身和手；頭的 nod、roll 是加上去的 */
  arms(t: number): Pick<Frame, 'left' | 'right' | 'lean' | 'nod' | 'roll' | 'tilt'>;
}

const THIGH = -1.4;
const KNEE = 1.15;
/** 一條腿：抬多高、往左（正）還是往右開、膝蓋 */
const leg = (up: number, out: number, twist = 0): V => [THIGH + up, twist, out];
/** 隔 every 秒做一次、一次做 long 秒；回傳做到哪裡（0 到 1），沒在做就是 0 */
const now = (t: number, every: number, long: number): number => {
  const at = t % every;
  return at < long ? at / long : 0;
};

const POSTURES = {
  /** 手放在腿上，端端正正 */
  neat: {
    legs: (t) => [leg(0, 0.02), KNEE + sin(t * 1.7) * 0.05, leg(0, -0.02), KNEE + sin(t * 1.7 + 2) * 0.05],
    arms: (t) => ({ left: [0.08, 0.5, 0.2], right: [-0.08, 0.5, 0.2], lean: 0.02, roll: sin(t * 0.8) * 0.04 }),
  },
  /** 翹腳，手疊在膝蓋上，上面那隻腳尖一點一點 */
  cross: {
    legs: (t) => [leg(0.05, 0.04), KNEE + 0.1, leg(-0.24, 0.42), 1.0 + sin(t * 2.6) * 0.1 + max(0, sin(t * 0.7)) * sin(t * 7) * 0.08],
    arms: (t) => ({ left: [0.07, 0.62, 0.25], right: [0.01, 0.65, 0.27], lean: -0.05, roll: 0.05 + sin(t * 0.7) * 0.04 }),
  },
  /** 腳踝交叉往前伸，手指在桌上交握 */
  steeple: {
    legs: (t) => [leg(0.08, -0.2), 0.72 + sin(t * 1.3) * 0.04, leg(0, 0.2), 0.66 + sin(t * 1.3) * 0.04],
    slide: 0.2,
    arms: (t) => ({ left: tipped(0.035, 0.66, 0.31, 0.14), right: tipped(-0.035, 0.66, 0.31, 0.14), lean: 0.14, nod: -0.04, roll: sin(t * 0.6) * 0.06 }),
  },
  /** 一隻手撐著下巴發呆 */
  chin: {
    legs: () => [leg(0, 0.05), KNEE + 0.35, leg(0, 0.1), KNEE + 0.2],
    slide: 0.26,
    arms: (t) => ({ left: tipped(0.1, 0.61, 0.3, 0.26), right: tipped(-0.13, 0.87, 0.27, 0.26), lean: 0.26, nod: -0.1 + sin(t * 0.9) * 0.02, roll: 0.24 + sin(t * 0.55) * 0.05, tilt: 0.06 }),
  },
  /** 兩手捧著臉，腳往後勾 */
  cheeks: {
    legs: (t) => [leg(0.05, 0.04), 1.75 + sin(t * 3) * 0.12, leg(0.05, -0.04), 1.75 + sin(t * 3 + PI) * 0.12],
    slide: 0.28,
    arms: (t) => ({ left: tipped(0.13, 0.86, 0.28, 0.28), right: tipped(-0.13, 0.86, 0.28, 0.28), lean: 0.28, nod: -0.14, roll: sin(t * 1.4) * 0.1 }),
  },
  /** 靠著椅背，兩手抱胸 */
  folded: {
    legs: (t) => [leg(0.06, 0.1), 0.6 + sin(t * 1.1) * 0.04, leg(0.06, -0.1), 0.6],
    arms: (t) => ({ left: [-0.06, 0.7, 0.2], right: [0.06, 0.66, 0.23], lean: -0.17, nod: 0.1, roll: sin(t * 0.5) * 0.05 }),
  },
  /** 往後靠，一隻手掛在椅背上，腳伸得長長的 */
  lounge: {
    legs: (t) => [leg(0.12, 0.12), 0.42, leg(0.04, -0.02), 0.34 + max(0, sin(t * 0.8)) * sin(t * 6) * 0.05],
    arms: (t) => ({ left: [0.1, 0.55, 0.18], right: [-0.36, 0.76, -0.1], lean: -0.19, nod: 0.08, roll: -0.1 + sin(t * 0.6) * 0.05, tilt: -0.06 }),
  },
  /** 手指在桌上輪流敲 */
  drum: {
    legs: () => [leg(0, 0.03), KNEE, leg(0, -0.06), KNEE + 0.25],
    slide: 0.2,
    arms: (t) => {
      const on = max(0, sin(t * 1.3)) > 0.15 ? 1 : 0;
      return { left: tipped(0.1, 0.61, 0.28, 0.1), right: tipped(-0.12, 0.61 + on * abs(sin(t * 11)) * 0.03, 0.31, 0.1), lean: 0.1, roll: sin(t * 0.7) * 0.06 };
    },
  },
  /** 趴在桌上，頭枕著手 */
  flop: {
    legs: (t) => [leg(0.02, 0.05), 1.5 + sin(t * 2.2) * 0.08, leg(0.02, -0.05), 1.35],
    slide: 0.32,
    arms: (t) => ({ left: tipped(0.07, 0.64, 0.33, 0.46), right: tipped(-0.03, 0.64, 0.36, 0.46), lean: 0.46 + sin(t * 1.3) * 0.015, nod: -0.1, roll: -0.3 + sin(t * 0.8) * 0.05, tilt: -0.05 }),
  },
  /** 兩腿併攏斜放，手疊在腿上 */
  prim: {
    legs: () => [leg(0, 0.26), KNEE + 0.1, leg(0, 0.3), KNEE + 0.02],
    arms: (t) => ({ left: [0.02, 0.53, 0.22], right: [-0.01, 0.55, 0.23], lean: 0.0, nod: 0.02, roll: sin(t * 0.8) * 0.05 }),
  },
  /** 兩腿開開，手撐在膝蓋上 */
  wide: {
    legs: () => [leg(0, 0.3), KNEE - 0.02, leg(0, -0.3), KNEE - 0.02],
    arms: (t) => ({ left: [0.18, 0.53, 0.27], right: [-0.18, 0.53, 0.27], lean: 0.13 + sin(t * 1.2) * 0.02, nod: -0.06, roll: sin(t * 0.6) * 0.04 }),
  },
  /** 腳踩不到地：兩隻腳輪流前後晃，手扶著椅子邊 */
  swing: {
    legs: (t) => [leg(0.04, 0.02), 0.95 + sin(t * 5) * 0.5, leg(0.04, -0.02), 0.95 - sin(t * 5) * 0.5],
    arms: (t) => ({ left: [0.21, 0.5, 0.1], right: [-0.21, 0.5, 0.1], lean: 0.06 + sin(t * 5) * 0.03, roll: sin(t * 2.5) * 0.1, tilt: sin(t * 2.5) * 0.05 }),
  },
  /** 踩腳踏車：t 是踏板轉到哪裡 */
  pedal: {
    legs(t) {
      const [down, back] = [Math.cos(t), sin(t) * 0.22];
      return [leg(0.16 + down * 0.42 + back, 0.05), 1.3 - down * 0.6, leg(0.16 - down * 0.42 - back, -0.05), 1.3 + down * 0.6];
    },
    arms: () => ({ left: [0.18, 0.64, 0.3], right: [-0.18, 0.64, 0.3], lean: 0.1 }),
  },
  /** 腳併著上下踢，兩手在桌上輪流拍 */
  patter: {
    legs: (t) => [leg(0.04, 0.03), 0.9 + sin(t * 4) * 0.42, leg(0.04, -0.03), 0.9 + sin(t * 4) * 0.42],
    slide: 0.2,
    arms: (t) => ({ left: tipped(0.11, 0.62 + max(0, sin(t * 6)) * 0.07, 0.29, 0.1), right: tipped(-0.11, 0.62 + max(0, -sin(t * 6)) * 0.07, 0.29, 0.1), lean: 0.1, nod: -0.05, roll: sin(t * 3) * 0.12 }),
  },
  /** 等久了：一隻腳一直抖，手指敲桌子 */
  jiggle: {
    legs: (t) => [leg(0, 0.04), KNEE + 0.1, leg(-abs(sin(t * 13)) * 0.07, -0.06), KNEE + 0.3 + abs(sin(t * 13)) * 0.1],
    slide: 0.2,
    arms: (t) => ({ left: tipped(0.08, 0.62, 0.27, 0.12), right: tipped(-0.12, 0.62 + abs(sin(t * 9)) * 0.03, 0.3, 0.12), lean: 0.12, nod: 0.02, roll: sin(t * 1.5) * 0.06 }),
  },
  /** 等久了：手遮在額頭上往廚房張望 */
  crane: {
    legs: () => [leg(0, 0.05), KNEE + 0.4, leg(0, -0.05), KNEE + 0.4],
    slide: 0.12,
    arms: (t) => {
      const up = smooth(0, 0.25, now(t, 5, 3.2)) * (1 - smooth(0.85, 1, now(t, 5, 3.2)));
      return { left: tipped(0.13, 0.61, 0.28, 0.1), right: tipped(-0.13 - up * 0.05, 0.61 + up * 0.5, 0.28 - up * 0.04, 0.1), lean: 0.1, nod: -0.08 * up, tilt: up * 0.12, roll: up * -0.1 };
    },
  },
  /** 腿上有貓：一手扶著、一手順著毛摸 */
  lap: {
    legs: () => [leg(-0.06, 0.03), KNEE + 0.02, leg(-0.06, -0.03), KNEE + 0.02],
    arms: (t) => ({ left: [0.16, 0.66, 0.2], right: [-0.04 + sin(t * 2.4) * 0.05, 0.8 + sin(t * 2.4) * 0.012, 0.27], lean: 0.08, nod: 0.16, roll: sin(t * 1.2) * 0.07 }),
  },
} satisfies Record<string, Posture>;

/** 上半身轉動的支點 */
const HIPS = 0.56;
/** 彎下腰摸旁邊的東西：at 是要摸的地方（身體座標），seated 是坐著的。手照著彎腰的角度換算 */
export function strokeFrame([x, y, z]: V, t: number, seated: boolean, rub: number): Frame {
  const on = smooth(0, 0.4, t);
  const side = x < 0 ? -1 : 1;
  const lean = (seated ? 0.44 : 0.62) * on;
  const tilt = -side * Math.min(0.55, abs(x)) * on;
  const bow = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, tilt)).invert();
  const spot = new THREE.Vector3(x + sin(t * 7) * rub, y - HIPS, z + Math.cos(t * 7) * rub * 0.6).applyQuaternion(bow);
  const hand: V = [spot.x, spot.y + HIPS + (1 - on) * 0.1, spot.z];
  const rest = seated ? tipped(-side * 0.12, 0.55, 0.22, lean) : tipped(-side * 0.1, 0.5, 0.18, lean);
  return { left: side > 0 ? hand : rest, right: side > 0 ? rest : hand, lean, tilt, nod: 0.1 * on, roll: tilt * 0.6, things: [] };
}

export type PostureId = keyof typeof POSTURES;
export const postureSlide = (id: PostureId): number => (POSTURES[id] as Posture).slide ?? 0;
/** 鏡頭看得到的那隻手、那條腿才是動的那邊：朝左坐的人整個左右反過來（flip） */
const other = ([x, y, z]: V): V => [x, -y, -z];
const across = ([x, y, z]: V): V => [-x, y, z];
export function postureLegs(id: PostureId, t: number, flip = false): Legs {
  const legs: Legs = POSTURES[id].legs(t);
  return flip ? [other(legs[2]), legs[3], other(legs[0]), legs[1]] : legs;
}
export function postureArms(id: PostureId, t: number, flip = false): ReturnType<Posture['arms']> {
  const arms: ReturnType<Posture['arms']> = POSTURES[id].arms(t);
  return flip ? { ...arms, left: across(arms.right), right: across(arms.left), roll: -(arms.roll ?? 0), tilt: -(arms.tilt ?? 0) } : arms;
}

/** 每個年紀會用的坐法 */
type Age = 'child' | 'teen' | 'adult' | 'elder';
const STYLES: Record<Age, readonly PostureId[]> = {
  child: ['swing', 'cheeks', 'patter', 'flop', 'swing'],
  teen: ['cheeks', 'cross', 'flop', 'lounge', 'chin', 'drum'],
  adult: ['cross', 'chin', 'prim', 'folded', 'steeple', 'neat', 'lounge'],
  elder: ['neat', 'wide', 'steeple', 'folded', 'wide'],
};
/** 走路方式就看得出年紀 */
const AGE_OF: Record<GaitId, Age> = {
  skip: 'child', plane: 'child', march: 'child', bounce: 'teen', slouch: 'teen', jog: 'teen',
  steady: 'adult', grace: 'adult', brisk: 'adult', swagger: 'adult', shuffle: 'elder', stroll: 'elder', limp: 'elder',
};
/** 走路大搖大擺的坐得開開的，走路輕巧的坐得端正 */
const HABITS: Partial<Record<GaitId, readonly PostureId[]>> = {
  swagger: ['wide', 'folded', 'lounge', 'steeple'],
  grace: ['prim', 'cross', 'chin', 'neat'],
  slouch: ['lounge', 'flop', 'chin', 'cross'],
};

/** 這個人現在怎麼坐：每個人挑三種輪流換。restless 是等到有點急了（0 到 1） */
export function postureOf(gait: GaitId, seed: number, time: number, restless = 0): PostureId {
  const span = 7 + (seed % 4) * 1.3;
  const turn = Math.floor(time / span + seed * 0.37);
  if (restless > 0) {
    if ((turn + seed) % 2 === 0) return AGE_OF[gait] === 'child' ? 'patter' : 'jiggle';
    if (restless > 0.5) return 'crane';
  }
  const own = HABITS[gait] ?? STYLES[AGE_OF[gait]];
  return own[(seed * 5 + (turn % 3)) % own.length]!;
}
