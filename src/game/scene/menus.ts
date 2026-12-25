// 客人看的菜單：每種裝潢一種外形（攤開是愛心、星星、扇子、葉子……），兩頁可以打開、合上，中間還有一張會翻的紙。
// 看菜單、招手、指著點餐、合起來還給店員，都在這裡算手和菜單在哪裡。只影響畫面，點餐的規則和等待的時間都不變。
import * as THREE from 'three';
import type { DecorId } from '../decors.ts';
import type { Frame, Thing } from './chores.ts';
import { smooth } from './meal.ts';
import { Shape } from './shape.ts';

const { sin, cos, abs, max, PI } = Math;
type P = readonly [x: number, y: number];
type V = readonly [number, number, number];

/** 沿著角度走一圈的右半邊：從正上方繞到正下方 */
const half = (r: (a: number) => number, steps = 22, squash = 1): P[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i / steps) * PI;
    return [max(0, sin(a) * r(a)), cos(a) * r(a) * squash] as const;
  });
const heart = (): P[] =>
  Array.from({ length: 21 }, (_, i) => {
    const a = (i / 20) * PI;
    return [0.0105 * 16 * sin(a) ** 3, 0.0098 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) + 0.02] as const;
  });
const star = (): P[] => Array.from({ length: 6 }, (_, i) => { const a = (i / 5) * PI; const r = i % 2 ? 0.09 : 0.175; return [max(0, sin(a) * r), cos(a) * r] as const; });

interface Card {
  /** 封面、鑲邊 */
  cover: string;
  trim: string;
  /** 右半邊的外形：從書背上面沿著外側繞到書背下面 */
  outline: () => P[];
  /** 封面上的圖案（右半邊），z 正的是外面 */
  mark: (s: Shape) => void;
}

const CARDS: Record<DecorId, Card> = {
  /** 城市：長方形皮夾板，圓角、咖啡杯 */
  city: {
    cover: '#2f6f62', trim: '#e9b94b',
    outline: () => [[0, 0.14], [0.135, 0.14], [0.155, 0.12], [0.155, -0.12], [0.135, -0.14], [0, -0.14]],
    mark: (s) => s.tube(0.032, 0.022, 0.04, '#fff6e6', { at: [0.075, -0.012, 0.014], scale: [1, 1, 0.4] }, 14).ring(0.014, 0.005, '#fff6e6', { at: [0.11, 0.01, 0.014] }).box(0.09, 0.007, 0.006, '#e9b94b', { at: [0.075, -0.03, 0.014] }, 0).box(0.1, 0.006, 0.006, '#e9b94b', { at: [0.075, 0.085, 0.012] }, 0),
  },
  /** 海邊：兩片帆，書背是桅杆 */
  seaside: {
    cover: '#ffffff', trim: '#2f8fd0',
    outline: () => [[0, 0.175], [0.05, 0.11], [0.1, 0.02], [0.16, -0.12], [0, -0.13]],
    mark: (s) => { for (let i = 0; i < 3; i++) s.box(0.045 + i * 0.034, 0.02, 0.006, i === 1 ? '#ff6b5e' : '#2f8fd0', { at: [0.028 + i * 0.016, 0.055 - i * 0.062, 0.012] }, 0); s.tube(0.008, 0.008, 0.35, '#c98a52', { at: [0, -0.16, 0.006] }, 8); },
  },
  /** 甜點：攤開是一顆大愛心 */
  sweets: {
    cover: '#ff7fae', trim: '#ffffff',
    outline: heart,
    mark: (s) => { for (const [x, y, c] of [[0.05, 0.07, '#ffe45e'], [0.1, 0.05, '#7fd3e8'], [0.06, 0, '#ffffff'], [0.1, -0.005, '#b8f0a0'], [0.03, -0.06, '#7fd3e8']] as const) s.box(0.024, 0.008, 0.008, c, { at: [x, y, 0.012], rot: [0, 0, x * 23] }, 0.003); },
  },
  /** 星空：攤開是五角星 */
  stars: {
    cover: '#3d3f9a', trim: '#ffd84d',
    outline: star,
    mark: (s) => { s.ball(0.02, 0.02, 0.008, '#ffd84d', { at: [0.055, 0.02, 0.012] }, 10); for (const [x, y] of [[0.03, 0.09], [0.1, 0.045], [0.05, -0.05]] as const) s.ball(0.007, 0.007, 0.005, '#ffffff', { at: [x, y, 0.012] }, 6); },
  },
  /** 森林：大葉子，邊邊有鋸齒 */
  forest: {
    cover: '#4fae52', trim: '#2f7a3a',
    outline: () => half((a) => 0.105 + 0.075 * abs(cos(a)) ** 2.2 + (Math.round((a / PI) * 22) % 2 ? 0.012 : 0), 22),
    mark: (s) => { s.box(0.008, 0.33, 0.008, '#2f7a3a', { at: [0, -0.2, 0.01] }, 0); for (let i = 0; i < 4; i++) s.box(0.085 - abs(i - 1.5) * 0.018, 0.006, 0.006, '#2f7a3a', { at: [0.042, 0.07 - i * 0.055, 0.012], rot: [0, 0, 0.5] }, 0); },
  },
  /** 花園：六片花瓣 */
  garden: {
    cover: '#ff9fc4', trim: '#fff2a8',
    outline: () => half((a) => 0.135 + 0.032 * cos(a * 6), 30),
    mark: (s) => { s.tube(0.045, 0.045, 0.01, '#ffd23f', { at: [0, 0, 0.012], rot: [PI / 2, 0, 0] }, 16); for (const a of [0.5, 1.55, 2.6]) s.ball(0.012, 0.03, 0.005, '#ff6b9d', { at: [sin(a) * 0.09, cos(a) * 0.09, 0.012], rot: [0, 0, -a] }, 8); },
  },
  /** 茶屋：摺扇 */
  tea: {
    cover: '#e8523f', trim: '#e9b94b',
    outline: () => [...Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 1.2; const r = 0.235 + (i % 2 ? 0 : 0.008); return [sin(a) * r, cos(a) * r - 0.12] as const; }), [0.045, -0.105], [0, -0.12]],
    mark: (s) => { for (let i = 1; i < 5; i++) s.box(0.005, 0.15, 0.006, '#e9b94b', { at: [sin(i * 0.27) * 0.075, cos(i * 0.27) * 0.075 - 0.12, 0.012], rot: [0, 0, -i * 0.27] }, 0); s.ball(0.026, 0.026, 0.006, '#fff6e6', { at: [0.09, 0.055, 0.012] }, 14); },
  },
  /** 冬日：積雪的小屋 */
  winter: {
    cover: '#a65a3a', trim: '#ffffff',
    outline: () => [[0, 0.17], [0.17, 0.045], [0.135, 0.045], [0.135, -0.13], [0, -0.13]],
    mark: (s) => { s.box(0.21, 0.032, 0.012, '#ffffff', { at: [0.083, 0.1, 0.01], rot: [0, 0, -0.635] }, 0.008).box(0.05, 0.055, 0.008, '#ffe08a', { at: [0.075, -0.04, 0.012] }, 0.004).box(0.006, 0.055, 0.01, '#ffffff', { at: [0.075, -0.04, 0.013] }, 0).box(0.05, 0.006, 0.01, '#ffffff', { at: [0.075, -0.016, 0.013] }, 0); },
  },
  /** 魔法：尖拱形的咒語書，有月亮和扣環 */
  magic: {
    cover: '#6a3fb0', trim: '#e9b94b',
    outline: () => [[0, 0.18], [0.05, 0.145], [0.1, 0.085], [0.135, 0.01], [0.14, -0.14], [0, -0.14]],
    mark: (s) => { s.ring(0.032, 0.008, '#ffd84d', { at: [0.065, 0.0, 0.012], rot: [0, 0, 0.9] }, PI * 1.25).ball(0.008, 0.008, 0.005, '#ffd84d', { at: [0.08, 0.055, 0.012] }, 6); for (const y of [-0.105, 0.03]) s.box(0.03, 0.02, 0.012, '#e9b94b', { at: [0.128, y - 0.01, 0.006] }, 0.004); },
  },
  /** 天空：一朵雲，下面有彩虹 */
  sky: {
    cover: '#ffffff', trim: '#8fd0ff',
    outline: () => half((a) => 0.125 + 0.03 * abs(sin(a * 2.5 + 0.6)), 28, 0.86),
    mark: (s) => ['#ff7f8f', '#ffd45e', '#7fd3a0', '#7fb8f0'].forEach((c, i) => s.ring(0.085 - i * 0.015, 0.006, c, { at: [0, -0.05, 0.01], rot: [0, 0, 0] }, PI / 2)),
  },
};

const PAPER = '#fff8e8';
const slab = (s: Shape, points: readonly P[], depth: number, color: string, z: number, k = 1): void => {
  const middle = points.reduce((sum, [x]) => sum + x, 0) / points.length;
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => { const at: P = [middle * (1 - k) + x * k, y * k]; if (i === 0) shape.moveTo(...at); else shape.lineTo(...at); });
  s.add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), color, { at: [0, 0, z] });
};

/** 菜單的一片（右半邊）；另一片是左右反過來的同一片。page 是中間會翻的那張紙 */
export function menuShape(id: DecorId | 'page'): Shape {
  const s = new Shape();
  if (id === 'page') return s.box(0.105, 0.19, 0.003, PAPER, { at: [0.056, -0.095, 0] }, 0).box(0.07, 0.006, 0.005, '#c9b8a0', { at: [0.056, 0.04, 0] }, 0).box(0.07, 0.006, 0.005, '#c9b8a0', { at: [0.056, 0.01, 0] }, 0).box(0.05, 0.03, 0.005, '#ffb35c', { at: [0.056, -0.05, 0] }, 0);
  const { cover, trim, outline, mark } = CARDS[id];
  const points = outline();
  slab(s, points, 0.006, trim, 0);
  slab(s, points, 0.007, cover, 0.003, 0.88);
  slab(s, points, 0.004, PAPER, -0.004, 0.84);
  mark(s);
  // 裡面的字和小圖
  for (const [y, w] of [[0.045, 0.06], [0.02, 0.05], [-0.03, 0.06], [-0.055, 0.045]] as const) s.box(w, 0.006, 0.003, '#c9a98a', { at: [0.06, y, -0.006] }, 0);
  return s;
}

export type MenuId = `menu:${DecorId | 'page'}`;
/** 看多久、點餐多久 */
export const READ_SECONDS = 2.6;
export const ORDER_SECONDS = 1.7;

/** 看的時候斜斜地躺著，裡面那面朝上，鏡頭才看得到 */
const LIE = 0.95;
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** 一本菜單：中心在哪裡、往外倒多少、打開多少（1 是攤平） */
const SIZE = 1.3;
const book = (id: DecorId, at: V, tilt: number, open: number): Thing[] => {
  const fold = (1 - open) * (PI / 2);
  return [
    { id: `menu:${id}`, at, rot: [tilt, 0, 0], scale: SIZE },
    { id: `menu:${id}`, at, rot: [tilt, -2 * fold, 0], scale: [-SIZE, SIZE, SIZE] },
  ];
};

/** 坐下來拿起菜單翻一翻，手指點著下巴想一想 */
function read(id: DecorId, t: number): Frame {
  const up = smooth(0, 0.35, t);
  const flip = smooth(0.85, 1.3, t);
  const hum = smooth(1.5, 1.75, t) * (1 - smooth(2.3, 2.6, t));
  const open = smooth(0.12, 0.45, t) * 0.82;
  const y = mix(0.66, 0.76, up);
  const turning = flip > 0 && flip < 1;
  // 手指跟著那一頁從右翻到左
  const page: V = [mix(-0.12, 0.1, flip), y + sin(flip * PI) * 0.06, 0.32];
  return {
    left: [0.17, y - 0.05, 0.29],
    right: turning ? page : hum > 0 ? [mix(-0.17, -0.07, hum), mix(y - 0.05, 0.88, hum), mix(0.29, 0.25, hum)] : [-0.17, y - 0.05, 0.29],
    lean: 0.05,
    nod: 0.12 - hum * 0.2,
    roll: hum * 0.24 + sin(t * 2.2) * 0.05,
    things: [...book(id, [0, y, 0.36], LIE, 0.1 + open), ...(turning ? [{ id: 'menu:page' as const, at: [0, y + 0.012, 0.35] as V, rot: [LIE, flip * PI, 0] as V, scale: SIZE }] : [])],
  };
}

/** 決定好了：一手拿著合起來的菜單，一手舉起來招呼 */
function call(id: DecorId, t: number): Frame {
  const shut = smooth(0, 0.3, t);
  const up = smooth(0.1, 0.4, t);
  const swing = sin(t * 9) * 0.06 * up;
  return {
    left: [mix(0.14, 0.12, shut), 0.68, 0.29],
    right: [mix(-0.17, -0.42, up) + swing, mix(0.7, 1.08, up), mix(0.29, 0.12, up)],
    nod: -0.06,
    roll: sin(t * 3) * 0.06,
    things: book(id, [mix(0, 0.02, shut), mix(0.76, 0.74, shut), 0.36], mix(LIE, 0.75, shut), mix(0.92, 0.04, shut)),
  };
}

/** 指著菜單點餐，點完合起來遞出去；最後 0.2 秒菜單已經在店員手上 */
function order(id: DecorId, t: number): Frame {
  const open = smooth(0, 0.2, t) * (1 - smooth(1.15, 1.4, t));
  const give = smooth(1.3, 1.5, t);
  const tap = open > 0.6 ? max(0, sin(t * 9)) : 0;
  const line = t < 0.75 ? 0.05 : -0.03;
  const at: V = [mix(0.02, 0.04, give), mix(0.72, 0.8, give), mix(0.36, 0.4, give)];
  return {
    left: [mix(0.13, 0.1, give), mix(0.65, 0.72, give), 0.31],
    right: open > 0.4 ? [-0.06, 0.76 + line * 0.5 - tap * 0.015, 0.36 + line] : [-0.12, 0.62, 0.26],
    lean: 0.1 + give * 0.08,
    nod: open > 0.6 ? 0.1 : -0.08,
    roll: sin(t * 3) * 0.05,
    things: t < 1.5 ? book(id, at, LIE - give * 0.3, 0.04 + open * 0.88) : [],
  };
}

const ACTS = { read, call, order };
export type MenuAct = keyof typeof ACTS;
export const menuFrame = (id: DecorId, act: MenuAct, t: number): Frame => ACTS[act](id, t);
