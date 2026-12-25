// 吃了第一口的反應：每道餐點都不一樣（熱咖啡呼一口氣、奶泡沾成鬍子、檸檬酸到皺臉、冰到抱頭……）。
// 只影響畫面。手和小東西的位置跟 chores.ts 一樣用身體座標；face 裡的東西貼在臉上，會跟著頭動，原點在兩眼中間。
import type { ItemId } from '../menu.ts';
import type { Frame, Thing } from './chores.ts';
import type { Mood } from './people.ts';
import { Shape } from './shape.ts';

const { sin, cos, abs, min, max, PI } = Math;
type V = readonly [number, number, number];

/** 只有品嚐時才會出現的小東西 */
const TIDBITS = {
  /** 拿鐵：薄薄一道奶泡 */
  milkLip: () => new Shape().ball(0.036, 0.014, 0.014, '#fffdf6', { at: [-0.022, 0, 0], rot: [0, 0, 0.3] }, 10).ball(0.036, 0.014, 0.014, '#fffdf6', { at: [0.022, 0, 0], rot: [0, 0, -0.3] }, 10),
  /** 卡布奇諾：兩端翹起來的大鬍子 */
  curlyLip: () => {
    const s = new Shape();
    for (const side of [-1, 1]) s.ball(0.05, 0.023, 0.02, '#fffdf6', { at: [side * 0.032, 0, 0], rot: [0, 0, side * -0.25] }, 12).ball(0.024, 0.017, 0.016, '#fffdf6', { at: [side * 0.082, 0.006, -0.008] }, 10).ring(0.015, 0.008, '#fffdf6', { at: [side * 0.104, 0.026, -0.016] });
    return s;
  },
  caramel: () => new Shape().ball(0.015, 0.011, 0.009, '#c9701e', {}, 8).ball(0.007, 0.014, 0.006, '#c9701e', { at: [0.004, -0.014, 0] }, 7),
  cream: () => new Shape().ball(0.024, 0.02, 0.018, '#fffdf6', {}, 10).ball(0.014, 0.014, 0.012, '#fffdf6', { at: [0.002, 0.014, 0.008] }, 8).ball(0.006, 0.01, 0.006, '#fffdf6', { at: [0.004, 0.028, 0.01] }, 6),
  breath: () => new Shape().ball(0.03, 0.026, 0.03, '#ffffff', {}, 9).ball(0.02, 0.018, 0.02, '#ffffff', { at: [0.026, -0.006, 0] }, 8).ball(0.018, 0.016, 0.018, '#ffffff', { at: [-0.024, -0.004, 0.006] }, 8),
  cocoa: () => new Shape().ball(0.028, 0.022, 0.026, '#8a5230', {}, 8).ball(0.018, 0.016, 0.018, '#a86a42', { at: [0.024, 0.008, 0] }, 7),
  heart: () => new Shape().ball(0.022, 0.022, 0.012, '#ff5c86', { at: [-0.015, 0.01, 0] }, 9).ball(0.022, 0.022, 0.012, '#ff5c86', { at: [0.015, 0.01, 0] }, 9).tube(0.033, 0.001, 0.036, '#ff5c86', { at: [0, -0.036, 0], scale: [1, 1, 0.36] }, 12),
  zap: () => new Shape().box(0.014, 0.05, 0.01, '#ffd21f', { at: [0.008, 0, 0], rot: [0, 0, 0.5] }, 0).box(0.014, 0.05, 0.01, '#ffd21f', { at: [-0.004, -0.034, 0], rot: [0, 0, 0.5] }, 0).box(0.032, 0.012, 0.01, '#ffd21f', { at: [0.002, 0.006, 0] }, 0),
  icicle: () => new Shape().tube(0.013, 0.001, 0.055, '#a8e4ff', { at: [0, -0.055, 0] }, 7).tube(0.01, 0.001, 0.036, '#d8f4ff', { at: [0.02, -0.036, 0] }, 7).tube(0.009, 0.001, 0.03, '#d8f4ff', { at: [-0.018, -0.03, 0] }, 7),
  flake: () => {
    const s = new Shape();
    for (let i = 0; i < 3; i++) s.box(0.062, 0.009, 0.008, '#e8f8ff', { at: [0, -0.0045, 0], rot: [0, 0, (i * PI) / 3] }, 0);
    return s;
  },
  drop: () => new Shape().ball(0.013, 0.014, 0.013, '#8fdcff', {}, 9).tube(0.001, 0.011, 0.02, '#8fdcff', { at: [0, 0.006, 0] }, 9),
  chubby: () => new Shape().ball(0.05, 0.043, 0.024, '#ffc4b8', {}, 14).ball(0.026, 0.02, 0.012, '#ff9fa6', { at: [0, 0, 0.015] }, 10),
  halfCookie: () => {
    const s = new Shape().tube(0.064, 0.068, 0.02, '#d99a4e', { rot: [PI / 2, 0, 0] }, 18);
    for (const [x, y] of [[-0.03, 0.02], [0.02, 0.03], [0.03, -0.02], [-0.01, -0.03], [-0.04, -0.015]] as const) s.ball(0.01, 0.01, 0.007, '#5a3018', { at: [x, y, 0.021] }, 7);
    return s.ball(0.024, 0.02, 0.018, '#fff4e4', { at: [0.012, 0.064, 0.01] }, 8);
  },
  crumb: () => new Shape().box(0.014, 0.01, 0.012, '#d99a4e', {}, 0),
  pastry: () => new Shape().ball(0.018, 0.004, 0.011, '#efb55a', {}, 7),
  jiggle: () => new Shape().tube(0.05, 0.066, 0.075, '#ffd45e', {}, 18).tube(0.051, 0.051, 0.014, '#a85a24', { at: [0, 0.07, 0] }, 18).ball(0.014, 0.014, 0.014, '#ff4d5e', { at: [0, 0.095, 0] }, 9),
  donutLens: () => {
    const s = new Shape().ring(0.052, 0.024, '#e9a94b').ring(0.052, 0.021, '#ff8fb5', { at: [0, 0, 0.009] });
    for (let i = 0; i < 9; i++) s.box(0.013, 0.005, 0.005, ['#ffffff', '#7fd3e8', '#ffe45e'][i % 3]!, { at: [cos(i * 0.7) * 0.053, sin(i * 0.7) * 0.053, 0.031], rot: [0, 0, i * 1.3] }, 0);
    return s;
  },
  sprinkle: () => new Shape().box(0.024, 0.008, 0.008, '#ff7fae', {}, 0.003),
  honey: () => new Shape().ball(0.016, 0.018, 0.016, '#ffb52e', {}, 9).tube(0.001, 0.013, 0.028, '#ffb52e', { at: [0, 0.008, 0] }, 9),
  cloud: () => new Shape().ball(0.075, 0.05, 0.06, '#ffffff', {}, 12).ball(0.055, 0.04, 0.05, '#ffffff', { at: [0.07, -0.01, 0] }, 10).ball(0.05, 0.036, 0.05, '#ffffff', { at: [-0.068, -0.012, 0] }, 10),
  macaron: () => new Shape().ball(0.04, 0.018, 0.04, '#ff9fc4', { at: [0, 0.014, 0] }, 14).tube(0.036, 0.036, 0.01, '#fff6ea', { at: [0, -0.004, 0] }, 14).ball(0.04, 0.018, 0.04, '#ff9fc4', { at: [0, -0.012, 0] }, 14),
  berry: () => new Shape().ball(0.028, 0.026, 0.026, '#ff4d5e', { at: [0, 0.008, 0] }, 10).ball(0.018, 0.02, 0.018, '#ff4d5e', { at: [0, -0.014, 0] }, 9).ball(0.022, 0.007, 0.022, '#4fae52', { at: [0, 0.032, 0] }, 7),
  orange: () => new Shape().tube(0.033, 0.033, 0.014, '#ff9a2e', { rot: [PI / 2, 0, 0] }, 16).tube(0.027, 0.027, 0.016, '#ffc766', { at: [0, 0, -0.001], rot: [PI / 2, 0, 0] }, 16),
  kiwi: () => new Shape().ball(0.032, 0.026, 0.014, '#9a7a3e', {}, 12).ball(0.027, 0.021, 0.012, '#8fd14f', { at: [0, 0, 0.005] }, 12).ball(0.009, 0.008, 0.006, '#f6ffe4', { at: [0, 0, 0.015] }, 8),
  bowtie: () => new Shape().tube(0.001, 0.03, 0.05, '#5b4bb5', { at: [0.05, 0, 0], rot: [0, 0, PI / 2] }, 4).tube(0.001, 0.03, 0.05, '#5b4bb5', { at: [-0.05, 0, 0], rot: [0, 0, -PI / 2] }, 4).ball(0.014, 0.014, 0.012, '#ffd45e', {}, 9),
  teacup: () => new Shape().tube(0.045, 0.026, 0.045, '#ffffff', {}, 16).ring(0.017, 0.006, '#ffffff', { at: [0.05, 0.024, 0] }).tube(0.04, 0.04, 0.004, '#b5672e', { at: [0, 0.042, 0] }, 16),
  catEar: () => new Shape().tube(0.001, 0.062, 0.1, '#ffb35c', { scale: [1, 1, 0.5] }, 4).tube(0.001, 0.036, 0.066, '#ffd3dc', { at: [0, 0.004, 0.017], scale: [1, 1, 0.3] }, 4),
  paw: () => {
    const s = new Shape().ball(0.054, 0.05, 0.05, '#ffb35c', {}, 12).ball(0.022, 0.018, 0.01, '#ff9fb0', { at: [0, -0.008, 0.044] }, 9);
    for (const x of [-0.026, 0, 0.026]) s.ball(0.01, 0.01, 0.007, '#ff9fb0', { at: [x, 0.022 - abs(x) * 0.25, 0.04] }, 7);
    return s;
  },
  /** 蝴蝶的一邊翅膀 */
  wing: () => new Shape().ball(0.046, 0.034, 0.003, '#ff9ed2', { at: [0.044, 0.026, 0], rot: [0, 0, 0.5] }, 10).ball(0.032, 0.026, 0.003, '#ffd23f', { at: [0.034, -0.022, 0], rot: [0, 0, -0.5] }, 9).ball(0.012, 0.01, 0.005, '#ffffff', { at: [0.06, 0.034, 0] }, 6).ball(0.007, 0.034, 0.007, '#5a3a4a', {}, 7),
  boing: () => new Shape().ring(0.06, 0.006, '#ffb35c', { rot: [0, 0, -0.6] }, 1.2),
  star: () => {
    const s = new Shape().ball(0.017, 0.017, 0.012, '#ffe45e', {}, 8);
    for (let i = 0; i < 5; i++) s.tube(0.001, 0.013, 0.032, '#ffe45e', { at: [sin((i * PI * 2) / 5) * 0.01, cos((i * PI * 2) / 5) * 0.01, 0], rot: [0, 0, (-i * PI * 2) / 5], scale: [1, 1, 0.6] }, 5);
    return s;
  },
  puff: () => new Shape().ball(0.056, 0.046, 0.056, '#e9b05c', {}, 12).ball(0.03, 0.016, 0.03, '#fff6ea', { at: [0, 0.038, 0] }, 10),
} satisfies Record<string, () => Shape>;

export type TidbitId = keyof typeof TIDBITS;
export const isTidbit = (id: string): id is TidbitId => Object.hasOwn(TIDBITS, id);
export const tidbitShape = (id: TidbitId): Shape => TIDBITS[id]();

export interface SavourFrame extends Frame {
  /** 頭往旁邊歪、身體往旁邊歪、整個人往上 */
  roll?: number;
  tilt?: number;
  lift?: number;
  /** 貼在臉上的東西 */
  face?: Thing[];
}

interface Taste {
  icon: string;
  say: string;
  mood: Mood;
  /** 後半段換成這個表情 */
  then?: Mood;
  /** 嘴巴動個不停 */
  chew?: true;
  /** t 是過了幾秒，k 是進行到哪裡（0 到 1） */
  frame(t: number, k: number): SavourFrame;
}

/** 兩手左右對稱 */
const both = (x: number, y: number, z: number): { left: V; right: V } => ({ left: [x, y, z], right: [-x, y, z] });
const none = { things: [] };
/** 從 0 長到 1，最後再縮回去 */
const pop = (k: number, grow = 0.12): number => max(0.01, min(1, k / grow, (1 - k) / 0.12));
/** 一直從一個地方冒出來、往外飄的東西 */
const stream = (id: TidbitId, count: number, t: number, speed: number, at: (k: number, i: number) => V, size: (k: number) => number = (k) => sin(k * PI)): Thing[] =>
  Array.from({ length: count }, (_, i) => {
    const k = (t * speed + i / count) % 1;
    return { id, at: at(k, i), rot: [0, 0, sin(i * 2.7 + t * 2) * 0.6], scale: max(0.01, size(k)) };
  });
/** 繞著頭轉一圈 */
const orbit = (ids: readonly TidbitId[], t: number, radius: number, height: number, scale: number): Thing[] =>
  ids.map((id, i) => {
    const a = t * 3.4 + (i / ids.length) * PI * 2;
    return { id, at: [sin(a) * radius, height + sin(a * 2 + i) * 0.025, cos(a) * radius], rot: [0, 0, sin(t * 4 + i) * 0.4], scale };
  });

const TASTES: Record<ItemId, Taste> = {
  // ---------- 熱飲 ----------
  americano: {
    icon: '☕', say: '哈～好香', mood: 'love',
    frame: (t) => ({ ...both(0.075, 0.62, 0.3), ...none, lean: -0.08, nod: -0.2, face: stream('breath', 4, t, 0.9, (k, i) => [sin(i * 2.1) * 0.05 * k + k * 0.06, -0.12 + k * k * 0.16, 0.05 + k * 0.22], (k) => 0.4 + sin(k * PI) * 0.9) }),
  },
  latte: {
    icon: '🥛', say: '沾到奶泡了', mood: 'wow', then: 'laugh',
    frame: (t, k) => ({ left: [0.13, 0.6, 0.28], right: k < 0.55 ? [-0.13, 0.6, 0.28] : [-0.03 + sin(t * 15) * 0.05, 0.93, 0.26], ...none, roll: k < 0.55 ? 0.12 : -0.06, face: k < 0.78 ? [{ id: 'milkLip', at: [0, -0.088, 0.014], scale: 1.05 }] : [] }),
  },
  cappuccino: {
    icon: '🎩', say: '奶泡紳士駕到', mood: 'smug',
    frame: (t) => ({ ...both(0.125 + sin(t * 9) * 0.014, 0.91 + cos(t * 9) * 0.014, 0.25), ...none, nod: -0.1, roll: sin(t * 3) * 0.1, face: [{ id: 'curlyLip', at: [0, -0.094, 0.016], rot: [0, 0, sin(t * 6) * 0.06], scale: 0.92 }] }),
  },
  matcha: {
    icon: '🍵', say: '心靜下來了', mood: 'sleepy',
    frame: (t, k) => ({ ...both(0.02, 0.74, 0.29), lean: sin(k * PI) * 0.12, nod: sin(k * PI) * 0.18, things: Array.from({ length: 5 }, (_, i) => ({ id: 'leaf' as const, at: [sin(i * 1.7 + t * 1.3) * 0.33, 1.32 - ((t * 0.3 + i * 0.2) % 1) * 0.62, 0.12 + cos(i * 2.3 + t) * 0.2] as V, rot: [t * 2 + i, i, t + i] as V, scale: 1.9 })) }),
  },
  mocha: {
    icon: '🍫', say: '暖到心裡', mood: 'love',
    frame: (t) => ({ left: [-0.09, 0.72, 0.22], right: [0.09, 0.67, 0.24], tilt: sin(t * 3.4) * 0.1, roll: sin(t * 3.4) * 0.1, things: stream('heart', 4, t, 0.7, (k, i) => [(i % 2 ? 1 : -1) * (0.16 + k * 0.1), 0.86 + k * 0.42, 0.2], (k) => sin(k * PI) * 1.25) }),
  },
  macchiato: {
    icon: '🍯', say: '甜到瞇眼睛', mood: 'wink',
    frame: (t) => ({ left: [0.14, 0.91, 0.22], right: [-0.14, 0.6, 0.26], ...none, roll: 0.2 + sin(t * 5) * 0.05, face: [{ id: 'caramel', at: [-0.05, -0.116, 0.002], scale: 1.2 }, { id: 'glint', at: [0.12, 0.06, 0.05], rot: [0, 0, t * 2], scale: 0.35 + abs(sin(t * 5)) * 0.35 }] }),
  },
  // ---------- 冰飲 ----------
  lemonade: {
    icon: '🍋', say: '好酸！', mood: 'sour', then: 'wow',
    frame: (t, k) => {
      const hard = k < 0.68 ? 1 : 0;
      return { ...both(0.13, 0.7 + hard * 0.05, 0.22), things: hard ? [-1, 1].flatMap((s) => [0, 1].map((i) => ({ id: 'zap' as const, at: [s * (0.27 + i * 0.05 + abs(sin(t * 14 + i)) * 0.03), 1.18 - i * 0.14, 0.12] as V, rot: [0, 0, s * -0.4] as V, scale: 1.2 }))) : [], lean: hard * -0.05, nod: hard * 0.14, roll: hard * sin(t * 34) * 0.05, lift: hard * 0.012 };
    },
  },
  berryShake: {
    icon: '🥶', say: '冰到頭了！', mood: 'sour',
    frame: (t) => ({ ...both(0.16, 1.0, 0.16), things: [], nod: 0.16, tilt: sin(t * 40) * 0.012, roll: sin(t * 26) * 0.035, face: [-0.075, 0.075].map((x) => ({ id: 'icicle' as const, at: [x, 0.105, 0.012] as V, scale: 1.05 })) }),
  },
  iceCream: {
    icon: '❄️', say: '涼颼颼～', mood: 'wow', then: 'happy',
    frame: (t) => ({ left: [-0.08, 0.74 + sin(t * 20) * 0.03, 0.22], right: [0.08, 0.69 - sin(t * 20) * 0.03, 0.24], tilt: sin(t * 38) * 0.014, nod: 0.08, things: stream('flake', 6, t, 0.55, (k, i) => [sin(i * 2.5) * 0.36, 1.34 - k * 0.6, 0.16 + cos(i * 1.9) * 0.18], (k) => sin(k * PI) * 1.15) }),
  },
  fruitTea: {
    icon: '🍊', say: '好清爽！', mood: 'happy',
    frame: (t, k) => ({ ...both(0.16 + pop(k) * 0.17, 0.62 + pop(k) * 0.36, 0.08), lean: -0.1, nod: -0.12, things: Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * PI - 0.0; const r = 0.2 + ((t * 0.9) % 1) * 0.28; return { id: 'drop' as const, at: [cos(a) * r, 1.06 + sin(a) * r * 0.75, 0.16] as V, rot: [0, 0, a - PI / 2] as V, scale: max(0.01, sin(((t * 0.9) % 1) * PI)) * 1.5 }; }) }),
  },
  bubbleTea: {
    icon: '🧋', say: '嚼嚼嚼', mood: 'smile', chew: true,
    frame: (t) => ({ ...both(0.14, 0.6, 0.28), ...none, roll: sin(t * 6) * 0.07, face: [-1, 1].map((s) => ({ id: 'chubby' as const, at: [s * 0.1, -0.1, -0.024] as V, scale: 0.72 + max(0, sin(t * 6) * s) * 0.62 })) }),
  },
  // ---------- 甜點 ----------
  cookie: {
    icon: '🍪', say: '喀滋喀滋', mood: 'happy', chew: true,
    frame: (t) => ({ ...both(0.075, 0.87, 0.27), nod: abs(sin(t * 11)) * 0.07, things: [{ id: 'halfCookie', at: [0, 0.86, 0.33], rot: [0.1, 0, sin(t * 11) * 0.05], scale: 1 }, ...stream('crumb', 7, t, 1.5, (k, i) => [sin(i * 2.3) * (0.05 + k * 0.1), 0.92 - k * k * 0.34, 0.31 + cos(i * 1.7) * 0.05], () => 1.1)] }),
  },
  pudding: {
    icon: '🍮', say: 'ㄉㄨㄞㄉㄨㄞ', mood: 'laugh',
    frame: (t) => {
      const w = sin(t * 11);
      return { ...both(0.105, 0.6, 0.29), tilt: w * 0.13, roll: -w * 0.16, things: [{ id: 'jiggle', at: [w * 0.012, 0.6, 0.31], rot: [0, 0, -w * 0.24], scale: [1.05 + abs(w) * 0.07, 1.1 - abs(w) * 0.12, 1.05] }] };
    },
  },
  cake: {
    icon: '🍰', say: '沾到鼻子了', mood: 'wow', then: 'laugh',
    frame: (t, k) => ({ left: [0.13, 0.6, 0.28], right: k < 0.6 ? [-0.13, 0.6, 0.28] : [-0.02 + sin(t * 13) * 0.02, 0.97, 0.27], ...none, nod: k < 0.6 ? 0.1 : -0.04, roll: k < 0.6 ? sin(t * 5) * 0.12 : 0, face: k < 0.8 ? [{ id: 'cream', at: [0, -0.036, 0.032], rot: [0.5, 0, 0], scale: 1.1 }] : [] }),
  },
  donut: {
    icon: '🍩', say: '看到你了', mood: 'wink',
    frame: (t) => ({ left: [0.115, 0.98, 0.29], right: [-0.14, 0.6, 0.26], ...none, roll: -0.12 + sin(t * 4) * 0.08, face: [{ id: 'donutLens', at: [0.062, 0.002, 0.075], rot: [0, 0, t], scale: 1.12 }] }),
  },
  croissant: {
    icon: '🥐', say: '酥到掉滿地', mood: 'shy',
    frame: (t) => ({ left: [0.13, 0.6, 0.27], right: [-0.03 + sin(t * 10) * 0.07, 0.73, 0.25], nod: 0.2, things: stream('pastry', 10, t, 0.8, (k, i) => [sin(i * 2.4) * 0.13 + sin(k * 9 + i) * 0.03, 0.93 - k * 0.42, 0.28 + cos(i * 1.6) * 0.05], () => 1.25) }),
  },
  cupcake: {
    icon: '🧁', say: '要融化了～', mood: 'love',
    frame: (t) => ({ ...both(0.145, 0.9, 0.2), tilt: sin(t * 2.6) * 0.09, roll: sin(t * 2.6) * 0.16, things: stream('sprinkle', 9, t, 0.5, (k, i) => [sin(i * 2.9) * 0.34, 1.36 - k * 0.55, 0.16 + cos(i * 2.1) * 0.16], (k) => sin(k * PI) * 1.4) }),
  },
  pie: {
    icon: '🥧', say: '燙燙燙！', mood: 'wow', chew: true,
    frame: (t) => ({ left: [0.17 + sin(t * 20) * 0.05, 0.93, 0.27], right: [-0.14, 0.62, 0.26], ...none, lean: -0.05, nod: -0.08, face: stream('breath', 5, t, 1.5, (k, i) => [sin(i * 2.6) * 0.06 * k - k * 0.05, -0.12 + k * 0.03, 0.05 + k * 0.26], (k) => 0.3 + sin(k * PI) * 0.7) }),
  },
  waffle: {
    icon: '🧇', say: '外脆內軟！', mood: 'happy',
    frame: (t) => {
      const beat = abs(sin(t * 7));
      return { ...both(0.2, 0.72 + beat * 0.12, 0.18), lift: beat * 0.02, nod: -beat * 0.06, things: stream('honey', 4, t, 0.7, (k, i) => [(i - 1.5) * 0.17, 1.33 - k * 0.3, 0.15], (k) => sin(k * PI) * 1.3) };
    },
  },
  pancake: {
    icon: '☁️', say: '輕飄飄～', mood: 'love',
    frame: (t, k) => ({ ...both(0.33, 0.72 + sin(t * 4) * 0.06, 0.08), lift: sin(k * PI) * 0.14, tilt: sin(t * 2) * 0.05, things: [-1, 1].map((s) => ({ id: 'cloud' as const, at: [s * 0.3, 0.5 + sin(t * 3 + s) * 0.03, 0.16] as V, scale: pop(k) * 1.15 })) }),
  },
  tiramisu: {
    icon: '🟤', say: '咳咳，可可粉', mood: 'sour', then: 'smile',
    frame: (t, k) => {
      const cough = k < 0.7 ? max(0, sin(t * 11)) : 0;
      return { left: [0.13, 0.6, 0.26], right: [-0.03, 0.88, 0.27], lean: cough * 0.1, nod: cough * 0.16, things: k < 0.8 ? stream('cocoa', 6, t, 1.2, (n, i) => [sin(i * 2.2) * 0.14 * n, 0.92 + cos(i * 1.4) * 0.06 * n, 0.32 + n * 0.16], (n) => 0.5 + n * 1.1 - n * n * 1.4) : [] };
    },
  },
  macaron: {
    icon: '🎨', say: '一口一個', mood: 'smug',
    frame: (t, k) => ({ left: [0.06, 0.68, 0.26], right: [-0.1, 0.82 + sin(k * PI) * 0.06, 0.3], roll: -0.12, nod: -0.06, things: [{ id: 'macaron', at: [-0.09, 0.9 + sin(k * PI) * 0.06, 0.33], rot: [0.5, t * 2, 0.2], scale: 1.15 }, { id: 'glint', at: [-0.17, 0.98, 0.33], rot: [0, 0, t * 2], scale: 0.2 + abs(sin(t * 6)) * 0.45 }] }),
  },
  fruitTart: {
    icon: '🍓', say: '好多水果！', mood: 'wow', then: 'happy',
    frame: (t, k) => ({ ...both(0.05, 0.76, 0.28), nod: -0.12, roll: sin(t * 3.4) * 0.08, things: orbit(['berry', 'orange', 'kiwi', 'berry', 'orange', 'kiwi'], t, 0.36, 1.2, pop(k) * 1.25) }),
  },
  scone: {
    icon: '🫖', say: '真是優雅', mood: 'smug',
    frame: (t) => ({ left: [0.02, 0.72, 0.24], right: [-0.13, 0.85, 0.28], nod: -0.14, roll: 0.08 + sin(t * 2) * 0.04, things: [{ id: 'teacup', at: [-0.13, 0.88, 0.32], rot: [0, PI, sin(t * 3) * 0.08], scale: 1.1 }, { id: 'bowtie', at: [0, 0.8, 0.17], scale: 1.15 }] }),
  },
  dorayaki: {
    icon: '🐱', say: '喵～', mood: 'happy',
    frame: (t, k) => {
      const [a, b] = [max(0, sin(t * 7)) * 0.07, max(0, -sin(t * 7)) * 0.07];
      return { left: [0.15, 0.84 + a, 0.24], right: [-0.15, 0.84 + b, 0.24], roll: sin(t * 3.5) * 0.12, things: [{ id: 'paw', at: [0.15, 0.89 + a, 0.27], scale: 1 }, { id: 'paw', at: [-0.15, 0.89 + b, 0.27], scale: 1 }], face: [-1, 1].map((s) => ({ id: 'catEar' as const, at: [s * 0.15, 0.27, -0.05] as V, rot: [0, 0, s * -0.36 + sin(t * 9) * 0.03] as V, scale: pop(k) * 1.6 })) };
    },
  },
  canele: {
    icon: '🔔', say: '好有嚼勁', mood: 'smile', chew: true,
    frame: (t) => {
      const beat = abs(sin(t * 8));
      return { ...both(0.15, 0.6 + beat * 0.03, 0.27), lift: beat * 0.05, things: [-1, 1].flatMap((s) => [0, 1].map((i) => ({ id: 'boing' as const, at: [s * (0.22 + i * 0.06 + beat * 0.03), 0.98, 0.1] as V, rot: [0, s < 0 ? PI : 0, 0] as V, scale: 1 + i * 0.5 }))) };
    },
  },
  starMousse: {
    icon: '🌟', say: '看到星星了', mood: 'wow',
    frame: (t, k) => ({ ...both(0.045, 0.78, 0.27), nod: -0.24, things: orbit(['star', 'star', 'star', 'star', 'star'], t, 0.34, 1.32, pop(k) * 1.5) }),
  },
  puffTower: {
    icon: '🗼', say: '疊這麼高！', mood: 'laugh',
    frame: (t, k) => {
      const tall = min(3, Math.floor(k * 5) + 1);
      return { left: [0.11, 0.56, 0.3], right: [-0.13, 0.62 + tall * 0.05, 0.27], nod: -0.05 * tall, things: Array.from({ length: tall }, (_, i) => ({ id: 'puff' as const, at: [sin(t * 5 + i) * 0.008 * i, 0.62 + i * 0.088, 0.36] as V, scale: 1.1 - i * 0.13 })) };
    },
  },
};

/** 正在回味哪一道、過了幾秒、一共幾秒 */
export interface Savour {
  item: ItemId;
  t: number;
  seconds: number;
  /** 還沒喝，正在把熱飲吹涼 */
  blow?: true;
}
/** 兩手圍著杯子、湊過去吹兩口氣 */
function blowing(t: number, k: number): SavourFrame {
  const breath = max(0, sin(t * 8));
  return {
    ...both(0.1, 0.6, 0.3), ...none, lean: pop(k, 0.25) * 0.16, nod: pop(k, 0.25) * 0.14 - breath * 0.04,
    face: stream('breath', 4, t, 1.9, (n, i) => [sin(i * 2.3) * 0.05 * n, -0.12 - n * 0.09, 0.05 + n * 0.24], (n) => sin(n * PI) * 1.25 * breath),
  };
}
export const savourFrame = ({ item, t, seconds, blow }: Savour): SavourFrame => (blow ? blowing(t, min(1, t / seconds)) : TASTES[item].frame(t, min(1, t / seconds)));
export const savourMood = ({ item, t, seconds, blow }: Savour): Mood => (blow ? 'wow' : t > seconds * 0.6 ? (TASTES[item].then ?? TASTES[item].mood) : TASTES[item].mood);
export const savourChews = ({ item, blow }: Savour): boolean => !blow && TASTES[item].chew === true;
export const savourWords = (item: ItemId): { icon: string; say: string } => TASTES[item];
