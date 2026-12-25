// 店門：每種裝潢一種門，樣子和開法都不同（玻璃推門、百葉彈簧門、巧克力門、月亮滑門、圓頂木板門、矮柵門、紙拉門、
// 上下兩段的門、自己會開的尖拱門、珠簾）。有人走近就推開，走過去以後自己盪回來；只影響畫面。
import * as THREE from 'three';
import type { DecorId } from '../decors.ts';
import { DOOR } from '../layout.ts';
import { Shape, glass, many, solid } from './shape.ts';
import { moving } from './still.ts';

const { sin, cos, abs, max, min, PI, sign } = Math;

/** 一扇門：平放在牆的方向上，合葉在 z=0，往 +z 長出去；+x 是店裡 */
interface Leaf {
  shape: () => Shape;
  glass?: () => Shape;
  /** 靠鏡頭這邊的那一扇：左右反過來 */
  near?: true;
  /** 慢多少才跟上（上下兩段的門） */
  lag?: number;
}
interface Model {
  /** 推開轉、往兩邊滑、珠子往旁邊撥 */
  way: 'swing' | 'slide' | 'beads';
  leaves: Leaf[];
  /** 開到多大（弧度或公尺） */
  most: number;
  /** 彈簧多硬、多快停下來 */
  stiff: number;
  damp: number;
  /** 兩邊都能推；不是的話一律往店裡開 */
  both?: true;
  /** 手要不要碰到門 */
  touch: 'push' | 'part' | 'slide' | null;
  /** 多遠就開始開 */
  early: number;
  /** 自己會開的魔法門會冒星星 */
  magic?: true;
  /** 掛在門上會晃的小牌子：掛點和樣子 */
  tag?: { at: readonly [number, number, number]; shape: () => Shape };
}

/** 門洞一半多寬（扣掉門框） */
const HALF = 0.67;
/** 在牆的平面上切一塊板子：z 往右、y 往上 */
function slab(s: Shape, points: readonly (readonly [z: number, y: number])[], thick: number, color: string, x = 0): Shape {
  const shape = new THREE.Shape();
  points.forEach(([a, b], i) => (i === 0 ? shape.moveTo(a, b) : shape.lineTo(a, b)));
  return s.add(new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }), color, { at: [x + thick / 2, 0, 0], rot: [0, -PI / 2, 0] });
}
const bar = (s: Shape, z: number, y: number, w: number, h: number, thick: number, color: string, r = 0.01, x = 0): Shape => s.box(thick, h, w, color, { at: [x, y, z + w / 2] }, r);
const disc = (s: Shape, z: number, y: number, r: number, thick: number, color: string): Shape => s.tube(r, r, thick, color, { at: [thick / 2, y, z], rot: [0, 0, PI / 2] }, 18);

const DARK = '#5a3420';
const GOLD = '#ffc53d';

const MODELS: Record<DecorId, Model> = {
  /** 城市：大玻璃推門，掛著小木牌 */
  city: {
    way: 'swing', most: 1.45, stiff: 95, damp: 13, touch: 'push', early: 1.5,
    leaves: [{
      shape() {
        const s = new Shape();
        const w = HALF * 2;
        for (const z of [0, w - 0.11]) bar(s, z, 0.02, 0.11, 2.22, 0.07, '#2f6f62');
        for (const [y, h] of [[0.02, 0.34], [1.12, 0.07], [2.12, 0.12]] as const) bar(s, 0.1, y, w - 0.2, h, 0.06, '#2f6f62');
        bar(s, 0.2, 0.08, w - 0.4, 0.2, 0.075, '#3f8a7a', 0.02);
        for (const x of [-0.07, 0.07]) s.tube(0.018, 0.018, 0.8, GOLD, { at: [x, 0.72, w - 0.17] }, 10);
        for (const y of [0.74, 1.48]) s.tube(0.013, 0.013, 0.16, GOLD, { at: [0.08, y, w - 0.17], rot: [0, 0, PI / 2] }, 8);
        return s;
      },
      glass: () => bar(new Shape(), 0.1, 0.34, HALF * 2 - 0.2, 1.8, 0.02, '#cfeef5', 0),
    }],
    tag: {
      at: [0.06, 1.98, 0.6],
      shape() {
        const s = new Shape();
        for (const z of [-0.12, 0.12]) s.tube(0.005, 0.005, 0.2, DARK, { at: [0, -0.2, z * 0.9], rot: [z * 0.6, 0, 0] }, 5);
        bar(s, -0.2, -0.44, 0.4, 0.25, 0.025, '#fff6e6', 0.02);
        bar(s, -0.17, -0.41, 0.34, 0.19, 0.032, '#d9604a', 0.01);
        s.tube(0.05, 0.035, 0.07, '#fff6e6', { at: [0.02, -0.355, -0.01], scale: [0.3, 1, 1] }, 12);
        return s.add(new THREE.TorusGeometry(0.022, 0.008, 6, 12), '#fff6e6', { at: [0.02, -0.315, 0.05], rot: [0, PI / 2, 0] });
      },
    },
  },
  /** 海邊：腰上面那一截的百葉彈簧門 */
  seaside: {
    way: 'swing', most: 1.35, stiff: 62, damp: 2.6, both: true, touch: 'push', early: 1.05,
    leaves: [{ shape: louvre }, { shape: louvre, near: true }],
  },
  /** 甜點：一格一格的巧克力，餅乾邊、糖霜往下滴 */
  sweets: {
    way: 'swing', most: 1.4, stiff: 80, damp: 6, both: true, touch: 'push', early: 1.25,
    leaves: [{ shape: chocolate }, { shape: chocolate, near: true }],
  },
  /** 星空：一整顆月亮，從中間分成兩半滑開 */
  stars: {
    way: 'slide', most: 0.68, stiff: 60, damp: 13, touch: null, early: 1.7,
    leaves: [{ shape: moon }, { shape: moon, near: true }],
  },
  /** 森林：圓頂的厚木板門，葉子窗、橡實門把 */
  forest: {
    way: 'swing', most: 1.4, stiff: 70, damp: 12, touch: 'push', early: 1.6,
    leaves: [{
      shape() {
        const s = new Shape();
        const w = HALF * 2;
        // 板子由低到高再變低，排成圓頂
        for (let i = 0; i < 6; i++) {
          const z = (i + 0.5) * (w / 6);
          const top = 1.5 + 0.55 * Math.sqrt(max(0, 1 - ((z - w / 2) / (w / 2 + 0.06)) ** 2));
          bar(s, i * (w / 6) + 0.006, 0.02, w / 6 - 0.012, top, 0.07, ['#a8703c', '#b97f48', '#9c6636'][i % 3]!, 0.02);
        }
        for (const y of [0.32, 1.28]) bar(s, 0.04, y, w - 0.08, 0.1, 0.1, DARK, 0.03);
        // 葉子形狀的小窗
        s.ball(0.045, 0.2, 0.13, '#ffe9a0', { at: [0, 1.62, w / 2], rot: [0.5, 0, 0] }, 14).ball(0.05, 0.215, 0.012, '#4f8a3a', { at: [0, 1.62, w / 2], rot: [0.5, 0, 0] }, 10);
        for (const x of [-0.06, 0.06]) s.ball(0.035, 0.05, 0.04, '#e8a84e', { at: [x, 0.98, w - 0.16] }, 10).ball(0.04, 0.025, 0.045, DARK, { at: [x, 1.02, w - 0.16] }, 10);
        // 從上面垂下來的藤蔓
        for (let i = 0; i < 7; i++) s.ball(0.03, 0.055, 0.045, i % 2 ? '#5fb84f' : '#7ccc62', { at: [0.05, 1.9 - i * 0.11, 0.13 + sin(i * 1.3) * 0.05], rot: [i % 2 ? 0.7 : -0.7, 0, 0] }, 7);
        return s;
      },
    }],
  },
  /** 花園：到膝蓋的白色矮柵門，中間有愛心 */
  garden: {
    way: 'swing', most: 1.35, stiff: 55, damp: 2.2, both: true, touch: 'push', early: 1.05,
    leaves: [{ shape: picket }, { shape: picket, near: true }],
  },
  /** 茶屋：紙拉門，滑進牆裡 */
  tea: {
    way: 'slide', most: 0.64, stiff: 75, damp: 15, touch: 'slide', early: 1.5,
    leaves: [{ shape: shoji }, { shape: shoji, near: true }],
  },
  /** 冬日：上下兩段的門，下半推開、上半慢一步才跟上 */
  winter: {
    way: 'swing', most: 1.42, stiff: 85, damp: 10, touch: 'push', early: 1.55,
    leaves: [
      {
        shape() {
          const s = new Shape();
          const w = HALF * 2;
          bar(s, 0, 0.02, w, 0.98, 0.07, '#c0392f', 0.02);
          for (const z of [0.1, w / 2 + 0.03]) bar(s, z, 0.14, w / 2 - 0.13, 0.66, 0.095, '#e25a4c', 0.03);
          bar(s, -0.01, 0.94, w + 0.02, 0.07, 0.17, '#fff6e6', 0.02);
          s.ball(0.075, 0.045, 0.3, '#ffffff', { at: [0, 1.01, w * 0.32] }, 12).ball(0.065, 0.035, 0.2, '#ffffff', { at: [0, 1.01, w * 0.74] }, 10);
          for (const x of [-0.07, 0.07]) s.ball(0.035, 0.035, 0.035, GOLD, { at: [x, 0.76, w - 0.13] }, 10);
          return s;
        },
      },
      {
        lag: 0.11,
        shape() {
          const s = new Shape();
          const w = HALF * 2;
          for (const z of [0, w - 0.16]) bar(s, z, 1.06, 0.16, 1.16, 0.07, '#c0392f', 0.02);
          for (const y of [1.06, 2.06]) bar(s, 0.1, y, w - 0.2, 0.16, 0.07, '#c0392f', 0.02);
          bar(s, 0.15, 1.2, w - 0.3, 0.88, 0.02, '#ffe7a6', 0);
          // 菱格子
          for (const k of [-1, 0, 1]) for (const a of [0.75, -0.75]) s.box(0.045, 0.98, 0.025, '#fff6e6', { at: [0, 1.64 - cos(a) * 0.49, w / 2 + k * 0.32 - sin(a) * 0.49], rot: [a, 0, 0] }, 0);
          // 一串小鈴鐺
          for (let i = 0; i < 3; i++) s.ball(0.045, 0.045, 0.045, GOLD, { at: [0.08, 1.13, w / 2 + (i - 1) * 0.1] }, 10);
          return s.ball(0.05, 0.035, 0.08, '#2f7d4f', { at: [0.07, 1.2, w / 2 - 0.05], rot: [0.5, 0, 0] }, 8).ball(0.05, 0.035, 0.08, '#2f7d4f', { at: [0.07, 1.2, w / 2 + 0.05], rot: [-0.5, 0, 0] }, 8);
        },
      },
    ],
  },
  /** 魔法：很高的尖拱門，還沒碰到就自己打開 */
  magic: {
    way: 'swing', most: 1.38, stiff: 26, damp: 8.5, touch: null, early: 2.1, magic: true,
    leaves: [{ shape: gothic }, { shape: gothic, near: true }],
  },
  /** 天空：彩虹珠簾，一串一串往旁邊撥 */
  sky: { way: 'beads', leaves: [], most: 0.62, stiff: 38, damp: 3, both: true, touch: 'part', early: 0.75 },
};

function louvre(): Shape {
  const s = new Shape();
  const w = HALF - 0.01;
  for (const z of [0, w - 0.09]) bar(s, z, 0.44, 0.09, 0.98, 0.055, '#ffffff', 0.015);
  for (const [y, h] of [[0.44, 0.1], [1.32, 0.1]] as const) bar(s, 0.06, y, w - 0.12, h, 0.055, '#ffffff', 0.015);
  for (let i = 0; i < 6; i++) s.box(0.09, 0.022, w - 0.16, i % 2 ? '#8fd0ee' : '#5ab4e0', { at: [0, 0.6 + i * 0.12, w / 2], rot: [0, 0, 0.6] }, 0.005);
  // 外側高、中間低的波浪頂
  slab(s, [[0, 1.4], [0, 1.6], [0.14, 1.62], [0.3, 1.55], [0.46, 1.44], [w, 1.4]], 0.05, '#ffffff');
  return s.ball(0.035, 0.075, 0.075, '#ff8a7a', { at: [0, 1.5, 0.12] }, 12);
}

function chocolate(): Shape {
  const s = new Shape();
  const w = HALF - 0.01;
  bar(s, 0, 0.03, w, 2.0, 0.05, '#e2ab62', 0.03);
  for (let i = 0; i < 9; i++) for (const z of [0, w]) s.ball(0.035, 0.05, 0.03, '#d2954a', { at: [0, 0.14 + i * 0.22, z] }, 7);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) {
    const [z, y] = [0.05 + c * 0.285, 0.1 + r * 0.355];
    bar(s, z, y, 0.27, 0.335, 0.085, '#6b3a22', 0.02);
    bar(s, z + 0.045, y + 0.05, 0.18, 0.235, 0.115, '#7d4729', 0.03);
  }
  // 糖霜從上面滴下來，各滴長短不一
  bar(s, -0.01, 1.92, w + 0.02, 0.13, 0.13, '#ff9fc4', 0.05);
  for (let i = 0; i < 5; i++) s.ball(0.066, 0.09 + (i % 3) * 0.045, 0.058, '#ff9fc4', { at: [0, 1.93, 0.07 + i * 0.13] }, 10);
  for (const x of [-0.09, 0.09]) for (let i = 0; i < 6; i++) s.tube(0.026, 0.026, 0.07, i % 2 ? '#ffffff' : '#ff5c86', { at: [x, 0.84 + i * 0.07, w - 0.08] }, 10);
  return s;
}

function moon(): Shape {
  const s = new Shape();
  // 半顆月亮：圓心在兩扇門中間
  const half = Array.from({ length: 19 }, (_, i) => [HALF - sin((i / 18) * PI) * 0.655, 1.02 + cos((i / 18) * PI) * 0.99] as const);
  slab(s, half, 0.07, '#ffe07a');
  slab(s, half.map(([z, y]) => [HALF - (HALF - z) * 0.9, 1.02 + (y - 1.02) * 0.93] as const), 0.085, '#fff0b0');
  for (const [z, y, r] of [[0.3, 1.45, 0.1], [0.46, 0.72, 0.13], [0.22, 0.95, 0.065], [0.55, 1.18, 0.05]] as const) disc(s, z, y, r, 0.1, '#f2cf68');
  // 下面墊著兩朵雲
  for (const [z, r] of [[0.1, 0.13], [0.28, 0.17], [0.48, 0.13]] as const) s.ball(0.075, r * 0.8, r, '#ffffff', { at: [0, r * 0.7, z] }, 12);
  return s;
}

function picket(): Shape {
  const s = new Shape();
  const w = HALF - 0.01;
  for (let i = 0; i < 5; i++) {
    const h = 0.72 + sin((i / 4) * PI) * 0.16;
    bar(s, 0.01 + i * 0.133, 0.1, 0.095, h, 0.04, '#ffffff', 0.012);
    s.ball(0.021, 0.055, 0.048, '#ffffff', { at: [0, 0.1 + h, 0.057 + i * 0.133] }, 10);
  }
  for (const y of [0.24, 0.62]) bar(s, 0, y, w, 0.07, 0.065, '#ffffff', 0.012);
  for (const z of [-0.042, 0.042]) s.ball(0.045, 0.062, 0.062, '#ff7fa6', { at: [0, 0.52, w / 2 + z] }, 12);
  s.add(new THREE.ConeGeometry(0.088, 0.13, 4), '#ff7fa6', { at: [0, 0.445, w / 2], rot: [PI, 0, 0], scale: [0.5, 1, 1] });
  // 纏在上面的小花
  for (const [z, y, c] of [[0.08, 0.83, '#ffd23f'], [0.2, 0.93, '#ff9fc4'], [0.5, 0.9, '#a88bff']] as const) {
    for (let k = 0; k < 5; k++) s.ball(0.014, 0.024, 0.024, c, { at: [0.05, y + sin(k * 1.257) * 0.03, z + cos(k * 1.257) * 0.03] }, 6);
    s.ball(0.02, 0.017, 0.017, '#fff6c8', { at: [0.058, y, z] }, 6);
  }
  return s;
}

function shoji(): Shape {
  const s = new Shape();
  const w = HALF + 0.03;
  bar(s, 0.02, 0.4, w - 0.04, 1.72, 0.018, '#fffaf0', 0);
  for (const z of [0, w - 0.05]) bar(s, z, 0.02, 0.05, 2.14, 0.05, '#6b4326', 0.006);
  for (const [y, h] of [[0.02, 0.06], [0.36, 0.05], [2.1, 0.06]] as const) bar(s, 0.03, y, w - 0.06, h, 0.05, '#6b4326', 0.006);
  bar(s, 0.05, 0.08, w - 0.1, 0.28, 0.03, '#a8703c', 0);
  for (let i = 1; i < 5; i++) bar(s, 0.04, 0.4 + i * 0.34, w - 0.08, 0.018, 0.034, '#8a5a34', 0);
  for (const z of [w * 0.34, w * 0.66]) bar(s, z - 0.009, 0.4, 0.018, 1.7, 0.034, '#8a5a34', 0);
  // 圓形的手把，紙上透出一枝竹影
  disc(s, w - 0.12, 1.0, 0.045, 0.06, DARK);
  for (const [z, y, a] of [[0.2, 1.62, 0.7], [0.29, 1.5, -0.7], [0.18, 1.36, 0.7]] as const) s.ball(0.013, 0.028, 0.095, '#b8d49a', { at: [0, y, z], rot: [a, 0, 0] }, 9);
  return s;
}

function gothic(): Shape {
  const s = new Shape();
  const w = HALF - 0.005;
  const arch = (k: number, thick: number, color: string): void => {
    const p: [number, number][] = [[w * (1 - k), 0.02 + (1 - k)], [w * (1 - k), 1.42]];
    for (let i = 1; i <= 8; i++) p.push([w * (1 - k) + (w * k) * (i / 8) ** 1.35, 1.42 + sin((i / 8) * 1.25) * 0.86 * k]);
    slab(s, [...p, [w, 0.02 + (1 - k)]], thick, color);
  };
  arch(1, 0.07, '#5a3a86');
  arch(0.86, 0.09, '#7550a8');
  for (const y of [0.42, 1.25]) {
    bar(s, 0, y, 0.44, 0.065, 0.12, '#3a3348', 0.01);
    s.ball(0.06, 0.06, 0.075, '#3a3348', { at: [0, y + 0.032, 0.46] }, 10);
  }
  s.add(new THREE.TorusGeometry(0.06, 0.014, 7, 16), GOLD, { at: [0.075, 0.95, w - 0.12], rot: [0, PI / 2, 0] });
  // 發亮的月亮和星星
  s.add(new THREE.TorusGeometry(0.1, 0.028, 7, 16, PI * 1.25), GOLD, { at: [0.05, 1.68, w * 0.6], rot: [0, PI / 2, 0.9] });
  for (const [z, y] of [[0.17, 1.62], [0.5, 1.93], [0.24, 0.78], [0.45, 0.66]] as const) s.ball(0.055, 0.022, 0.022, '#ffe58a', { at: [0, y, z] }, 6);
  return s;
}

/** 珠簾：一串的樣子，每串換顏色 */
const STRANDS = 13;
const RAINBOW = ['#ff7f8f', '#ffab5e', '#ffe066', '#8fdc8a', '#7fc4ff', '#9f9bff', '#e59bff'];
function strand(): THREE.BufferGeometry {
  const s = new Shape();
  let y = -0.04;
  for (let i = 0; y > -1.92; i++) {
    const big = i % 3 === 1;
    const r = big ? 0.05 : 0.032;
    y -= r + 0.012;
    if (i % 6 === 4) s.ball(0.03, 0.03, 0.062, '#ffffff', { at: [0, y, 0] }, 8).ball(0.03, 0.036, 0.036, '#ffffff', { at: [0, y + 0.026, 0.008] }, 8);
    else s.ball(r, r * (big ? 1.15 : 0.9), r, '#ffffff', { at: [0, y, 0] }, big ? 9 : 7);
    y -= r + 0.012;
  }
  return s.geometry();
}

/** 走近門口的人：在門的哪裡、往哪邊走（正的是進店裡） */
export interface Walker {
  x: number;
  z: number;
  way: number;
}

interface Hinge {
  objects: THREE.Object3D[];
  near: boolean;
  lag: number;
  angle: number;
  speed: number;
}

export class Door {
  readonly root = moving(new THREE.Group());
  private readonly model: Model;
  private readonly hinges: Hinge[] = [];
  private readonly beads: THREE.InstancedMesh | null = null;
  /** 每串珠子：往旁邊、往前面偏多少和速度 */
  private readonly drift = Array.from({ length: STRANDS }, () => [0, 0, 0, 0] as [number, number, number, number]);
  private tag: THREE.Object3D | null = null;
  private dangle = 0;
  private dangling = 0;
  private side = 1;
  private opened = 0;
  private quiet = false;

  constructor(decor: DecorId) {
    this.model = MODELS[decor];
    const { leaves, way, tag } = this.model;
    this.root.position.set(way === 'slide' ? -0.125 : -0.03, 0, DOOR.y);
    for (const leaf of leaves) {
      const group = moving(new THREE.Group());
      const add = (shape: Shape, material: THREE.Material): void => {
        const mesh = new THREE.Mesh(shape.geometry(), material);
        // 不要被併進不會動的那一塊
        mesh.renderOrder = 1;
        mesh.castShadow = mesh.receiveShadow = material === solid;
        group.add(mesh);
      };
      add(leaf.shape(), solid);
      if (leaf.glass) add(leaf.glass(), glass);
      const near = leaf.near === true;
      group.position.z = near ? HALF : -HALF;
      if (near) group.scale.z = -1;
      if (tag) {
        const mesh = new THREE.Mesh(tag.shape().geometry(), solid);
        mesh.renderOrder = 1;
        mesh.position.set(...tag.at);
        this.tag = moving(mesh);
        group.add(mesh);
      }
      this.root.add(group);
      this.hinges.push({ objects: [group], near, lag: leaf.lag ?? 0, angle: 0, speed: 0 });
    }
    if (way === 'beads') {
      const mesh = new THREE.InstancedMesh(strand(), many, STRANDS);
      for (let i = 0; i < STRANDS; i++) mesh.setColorAt(i, new THREE.Color(RAINBOW[i % RAINBOW.length]!));
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      const rail = new Shape().tube(0.03, 0.03, HALF * 2 + 0.1, '#ffffff', { at: [0, 2.2, -HALF - 0.05], rot: [PI / 2, 0, 0] }, 10).mesh();
      rail.renderOrder = 1;
      this.root.add(mesh, rail);
      this.beads = moving(mesh);
      this.hang(0);
    }
  }

  /** 手要怎麼碰這扇門；開得夠大、不用手的門是 null */
  get touch(): Model['touch'] {
    return this.model.touch;
  }

  /** 每格更新；回傳這一格是不是剛好被推開（魔法門要冒星星） */
  update(dt: number, walkers: readonly Walker[], time: number): 'opened' | null {
    const { model } = this;
    const { early, both, stiff, damp, most, way } = model;
    // 正要過門、或還站在門中間的人
    const here = walkers.filter(({ x, z, way: to }) => abs(z) < 0.95 && (to > 0 ? x > -early && x < 0.75 : to < 0 ? x < early && x > -0.75 : abs(x) < 0.55));
    const wants = here.length > 0;
    if (!wants && this.quiet) return null;
    if (wants && this.opened < 0.08 && both) this.side = sign(here[0]!.way || 1);
    const step = min(0.05, dt);
    let busy = wants;
    if (this.beads) {
      busy = this.part(step, here) || busy;
      this.hang(time);
    }
    for (const hinge of this.hinges) {
      const goal = wants ? (way === 'slide' ? 1 : both ? this.side : 1) : 0;
      // 上半段慢一步：跟著下半段走，不直接跟著人
      const lead = hinge.lag ? this.hinges[0]!.angle : goal;
      // 分兩小步算，彈簧才穩
      for (let i = 0; i < 2; i++) {
        hinge.speed += ((lead - hinge.angle) * stiff - hinge.speed * damp) * (step / 2);
        hinge.angle += hinge.speed * (step / 2);
      }
      if (way === 'slide' || !both) hinge.angle = max(0, hinge.angle);
      hinge.angle = max(-1.12, min(1.12, hinge.angle));
      busy ||= abs(hinge.angle) > 0.002 || abs(hinge.speed) > 0.01;
      const out = hinge.near ? -1 : 1;
      for (const object of hinge.objects) {
        if (way === 'slide') object.position.z = out * (-HALF - hinge.angle * most);
        else object.rotation.y = out * hinge.angle * most;
      }
    }
    const now = this.hinges[0] ? abs(this.hinges[0].angle) : 0;
    if (this.tag) {
      // 牌子跟著門甩一下
      this.dangling += (-this.dangle * 70 - this.dangling * 2.6 - (this.hinges[0]?.speed ?? 0) * 4) * step;
      this.dangle += this.dangling * step;
      this.tag.rotation.z = max(-0.7, min(0.5, this.dangle));
      busy ||= abs(this.dangle) > 0.004 || abs(this.dangling) > 0.02;
    }
    const fresh = wants && now > 0.12 && this.opened <= 0.12;
    this.opened = now;
    this.quiet = !busy;
    return fresh && model.magic ? 'opened' : null;
  }

  /** 珠子往走過來的人兩邊讓開，走過去以後晃回來 */
  private part(step: number, here: readonly Walker[]): boolean {
    let busy = false;
    this.drift.forEach((d, i) => {
      const z = -HALF + ((i + 0.5) / STRANDS) * HALF * 2;
      let [aside, ahead] = [0, 0];
      for (const w of here) {
        const near = max(0, 1 - abs(w.x) / 0.6) * max(0, 1 - abs(z - w.z) / 0.5);
        aside += near * (z >= w.z ? 1 : -1) * 0.34;
        ahead += near * (w.way || 1) * 0.5;
      }
      d[2] += ((aside - d[0]) * this.model.stiff - d[2] * this.model.damp) * step;
      d[0] += d[2] * step;
      d[3] += ((ahead - d[1]) * this.model.stiff - d[3] * this.model.damp) * step;
      d[1] += d[3] * step;
      busy ||= abs(d[0]) + abs(d[1]) > 0.004 || abs(d[2]) + abs(d[3]) > 0.02;
    });
    return busy;
  }

  private readonly slot = { at: new THREE.Vector3(), turn: new THREE.Quaternion(), size: new THREE.Vector3(1, 1, 1), all: new THREE.Matrix4() };
  private hang(time: number): void {
    const { at, turn, size, all } = this.slot;
    this.drift.forEach(([aside, ahead], i) => {
      at.set(0, 2.2, -HALF + ((i + 0.5) / STRANDS) * HALF * 2);
      // 往 +z 偏是繞 x 轉負的，往 +x 偏是繞 z 轉正的
      turn.setFromEuler(new THREE.Euler(-aside + sin(time * 1.1 + i) * 0.008, 0, ahead));
      size.set(1, 1 - (i % 3) * 0.03, 1);
      this.beads!.setMatrixAt(i, all.compose(at, turn, size));
    });
    this.beads!.instanceMatrix.needsUpdate = true;
  }
}
