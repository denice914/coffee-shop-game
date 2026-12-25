// 廚房機器換造型的模型，每款外形都不同。原點在地上、機器底部中心，正面朝 +z，寬約 1 公尺；名稱和價格在 ../gear.ts。
// 每款分成不動的機身和做東西時會動的零件；烤箱另外有火光（發光材質）。
import * as THREE from 'three';
import type { GearId, Gears } from '../gear.ts';
import type { MachineId } from '../kitchen.ts';
import { MACHINE_HEIGHT, cabinet, machinePart, machineShape, ovenGlow, stove, teaGlass, type MachinePart } from './machines.ts';
import { Shape, type Vec } from './shape.ts';

const STEEL = '#d9e2ea';
const STEEL_DARK = '#9aa8b6';
const WOOD = '#c98a52';
const DARK_WOOD = '#8a5634';
const INK = '#33262c';
const WHITE = '#ffffff';
const GOLD = '#ffc53d';
const BEAN = '#6b3a1e';
const OIL = '#ffcf4d';
const FLAT: Vec = [Math.PI / 2, 0, 0];
const FRONT: Vec = [Math.PI / 2, 0, 0];

export interface MachineModel {
  shape(): Shape;
  part(): MachinePart;
  glow?(): Shape;
  height: number;
}

const around = (count: number, run: (angle: number, i: number) => void): void => {
  for (let i = 0; i < count; i++) run((i / count) * Math.PI * 2, i);
};

/** 旋轉出來的形狀 */
const lathe = (s: Shape, points: readonly (readonly [number, number])[], color: string, at: Vec = [0, 0, 0], scale: Vec = [1, 1, 1], detail = 22): Shape =>
  s.add(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), detail), color, { at, scale });

/** 一片平的形狀；正面朝 +z */
function plate(s: Shape, points: readonly (readonly [number, number])[], depth: number, color: string, at: Vec, rot: Vec = [0, 0, 0]): Shape {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  return s.add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), color, { at, rot });
}

/** 兩顆黑眼睛（帶反光）和腮紅 */
function eyes(s: Shape, at: Vec, apart: number, size: number, blush = '#ff9fae', tilt = 0): Shape {
  const [x, y, z] = at;
  for (const side of [-1, 1]) {
    s.ball(size, size * 1.25, size * 0.6, INK, { at: [x + side * apart, y, z], rot: [tilt, side * 0.2, 0] }, 10).ball(size * 0.36, size * 0.36, size * 0.3, WHITE, { at: [x + side * apart - size * 0.25, y + size * 0.45, z + size * 0.5] }, 6);
    if (blush) s.ball(size * 1.1, size * 0.65, size * 0.35, blush, { at: [x + side * apart * 1.75, y - size * 1.5, z - size * 0.35], rot: [tilt, side * 0.45, 0] }, 8);
  }
  return s;
}

/** 木桌 */
function table(s: Shape, h: number, top: string, leg: string): Shape {
  s.box(0.92, 0.06, 0.76, top, { at: [0, h - 0.06, 0] }, 0.02).box(0.8, 0.04, 0.62, leg, { at: [0, 0.18, 0] }, 0.01);
  for (const [x, z] of [[-0.39, -0.31], [0.39, -0.31], [-0.39, 0.31], [0.39, 0.31]] as const) s.box(0.06, h - 0.06, 0.06, leg, { at: [x, 0, z] }, 0.01);
  return s;
}

const beansOn = (s: Shape, [x, y, z]: Vec, r: number, count = 10): Shape => {
  for (let i = 0; i < count; i++) s.ball(0.032, 0.02, 0.026, i % 3 ? BEAN : '#8a4f2a', { at: [x + Math.cos(i * 2.4) * r * Math.sqrt((i + 0.5) / count), y + 0.008, z + Math.sin(i * 2.4) * r * Math.sqrt((i + 0.5) / count)], rot: [0, i, 0] }, 6);
  return s;
};

const MODELS: Record<GearId, MachineModel> = {
  // ---------- 烘豆機 ----------
  // 車頭朝左，鍋爐裡是豆子；六個輪子會轉
  train: {
    height: 1.25,
    shape() {
      const s = new Shape();
      s.box(1.02, 0.1, 0.72, DARK_WOOD, {}, 0.02);
      for (const z of [-0.24, 0.24]) s.box(1.02, 0.04, 0.05, STEEL_DARK, { at: [0, 0.1, z] }, 0.01);
      s.box(0.94, 0.1, 0.42, '#3a4a78', { at: [0, 0.28, 0] }, 0.03).tube(0.23, 0.23, 0.56, '#e8453c', { at: [0.1, 0.6, 0], rot: [0, 0, Math.PI / 2] }, 22);
      for (const x of [-0.34, -0.12, 0.08]) s.ring(0.232, 0.016, GOLD, { at: [x, 0.6, 0], rot: [0, Math.PI / 2, 0] });
      s.tube(0.2, 0.2, 0.03, '#ffe0a0', { at: [-0.45, 0.6, 0], rot: [0, 0, Math.PI / 2] }, 20).ball(0.06, 0.06, 0.06, GOLD, { at: [-0.49, 0.6, 0] }, 12);
      // 煙囪、汽笛和前面的排障器
      s.tube(0.06, 0.07, 0.2, INK, { at: [-0.32, 0.8, 0] }, 12).tube(0.13, 0.07, 0.12, INK, { at: [-0.32, 0.98, 0] }, 14).tube(0.05, 0.06, 0.1, GOLD, { at: [-0.06, 0.81, 0] }, 12).ball(0.055, 0.045, 0.055, GOLD, { at: [-0.06, 0.92, 0] }, 10);
      plate(s, [[0, 0], [0.13, 0], [0, 0.2]], 0.4, '#ffd23f', [-0.47, 0.1, -0.2], [0, 0, 0]);
      // 駕駛室：窗戶裡看得到烘好的豆子
      s.box(0.36, 0.5, 0.5, '#e8453c', { at: [0.3, 0.36, 0] }, 0.03).box(0.44, 0.06, 0.6, '#3a4a78', { at: [0.3, 0.86, 0] }, 0.03).box(0.2, 0.2, 0.02, '#ffe9b0', { at: [0.3, 0.56, 0.25] }, 0.02).box(0.24, 0.03, 0.04, GOLD, { at: [0.3, 0.54, 0.255] }, 0.01);
      beansOn(s, [0.3, 0.6, 0.27], 0.06, 5);
      return s.tube(0.16, 0.1, 0.12, STEEL, { at: [0.3, 0.92, 0] }, 16).tube(0.14, 0.14, 0.015, BEAN, { at: [0.3, 1.03, 0] }, 16);
    },
    part() {
      const s = new Shape();
      for (const x of [-0.31, 0, 0.31]) {
        s.tube(0.135, 0.135, 0.05, GOLD, { at: [x, 0, 0], rot: FRONT }, 18).ring(0.135, 0.02, INK, { at: [x, 0, 0.03] }).ball(0.03, 0.03, 0.02, '#e8453c', { at: [x, 0, 0.055] }, 8);
        around(5, (a) => s.box(0.022, 0.12, 0.02, '#e8453c', { at: [x, 0, 0.045], rot: [0, 0, a] }, 0));
      }
      s.box(0.66, 0.03, 0.025, STEEL, { at: [0, -0.06, 0.075] }, 0.01);
      return { shape: s, pivot: [0, 0.275, 0.27], motion: 'bob' };
    },
  },
  // 立起來的大輪子，六個小車廂
  ferris: {
    height: 1.5,
    shape() {
      const s = new Shape();
      s.box(0.96, 0.14, 0.72, '#7a5bd0', {}, 0.04).box(0.86, 0.06, 0.62, '#ffd1e6', { at: [0, 0.14, 0] }, 0.02);
      for (const z of [-0.2, 0.17]) for (const side of [-1, 1]) s.tube(0.024, 0.03, 0.72, WHITE, { at: [side * 0.32, 0.18, z], rot: [0, 0, side * 0.45] }, 9);
      s.tube(0.05, 0.05, 0.46, GOLD, { at: [0, 0.82, -0.24], rot: FRONT }, 14);
      // 前面的烤盤和售票亭
      s.tube(0.2, 0.18, 0.07, STEEL_DARK, { at: [0.2, 0.19, 0.2] }, 18);
      beansOn(s, [0.2, 0.26, 0.2], 0.15);
      s.box(0.2, 0.2, 0.18, '#ff8a5c', { at: [-0.27, 0.19, 0.22] }, 0.02).box(0.12, 0.08, 0.02, '#fff4c8', { at: [-0.27, 0.27, 0.31] }, 0.01);
      for (let i = 0; i < 5; i++) s.box(0.05, 0.04, 0.24, i % 2 ? WHITE : '#e8453c', { at: [-0.37 + i * 0.05, 0.38, 0.22], rot: [0, 0, 0] }, 0.01);
      return s;
    },
    part() {
      const s = new Shape();
      const colors = ['#ff5c7a', '#ffb52e', '#5fc96a', '#4fb4ea', '#a07be8', '#ff8a5c'];
      for (const z of [-0.11, 0.11]) s.ring(0.46, 0.02, '#ff7fb0', { at: [0, 0, z] }).ring(0.24, 0.012, '#ffd1e6', { at: [0, 0, z] });
      s.tube(0.08, 0.08, 0.28, GOLD, { at: [0, 0, -0.14], rot: FRONT }, 16);
      around(6, (a, i) => {
        for (const z of [-0.11, 0.11]) s.box(0.022, 0.46, 0.014, WHITE, { at: [0, 0, z], rot: [0, 0, a] }, 0);
        const at: Vec = [Math.sin(a) * -0.46, Math.cos(a) * 0.46, 0];
        s.ball(0.095, 0.082, 0.1, colors[i]!, { at }, 12).ball(0.075, 0.03, 0.08, BEAN, { at: [at[0] * 0.93, at[1] * 0.93, 0.045] }, 9);
      });
      return { shape: s, pivot: [0, 0.86, 0], motion: 'spinZ' };
    },
  },
  // 坐著的小龍，抱著裝豆子的烤盤，嘴邊有火
  dragon: {
    height: 1.4,
    shape() {
      const s = new Shape();
      const green = '#58c26a';
      const belly = '#fff0b8';
      s.tube(0.46, 0.48, 0.1, '#8d96a5', {}, 24).tube(0.43, 0.46, 0.05, '#b4bcc8', { at: [0, 0.1, 0] }, 24);
      s.ball(0.3, 0.32, 0.27, green, { at: [0, 0.44, -0.12] }, 20).ball(0.21, 0.24, 0.1, belly, { at: [0, 0.42, 0.09] }, 16);
      for (const side of [-1, 1]) {
        s.ball(0.12, 0.09, 0.17, green, { at: [side * 0.24, 0.2, 0.12] }, 12).ball(0.03, 0.03, 0.04, WHITE, { at: [side * 0.2, 0.18, 0.28] }, 7).ball(0.03, 0.03, 0.04, WHITE, { at: [side * 0.27, 0.18, 0.27] }, 7);
        s.ball(0.065, 0.13, 0.07, green, { at: [side * 0.26, 0.5, 0.1], rot: [-0.9, 0, side * 0.3] }, 10);
        // 小翅膀
        plate(s, [[0, 0], [0.2, 0.2], [0.25, 0.08], [0.18, 0.06], [0.2, -0.04], [0.1, -0.02]], 0.025, '#ff9f43', [side * 0.2, 0.6, -0.26], [0, side > 0 ? 0.2 : Math.PI - 0.2, 0]);
      }
      // 繞到前面的尾巴
      for (let i = 0; i < 8; i++) { const a = -0.4 - i * 0.24; s.ball(0.1 - i * 0.009, 0.08 - i * 0.007, 0.1 - i * 0.009, green, { at: [Math.cos(a) * -0.4, 0.2, Math.sin(a) * -0.36 - 0.05] }, 9); }
      for (let i = 0; i < 4; i++) s.tube(0, 0.045, 0.1, '#ff9f43', { at: [0, 0.7 - i * 0.13, -0.33 - Math.sin(i * 0.9) * 0.05], rot: [-0.9 - i * 0.2, 0, 0] }, 6);
      s.tube(0.24, 0.2, 0.08, STEEL_DARK, { at: [0, 0.44, 0.24] }, 20).tube(0.22, 0.22, 0.012, '#4a2a1a', { at: [0, 0.515, 0.24] }, 20);
      return beansOn(s, [0, 0.53, 0.24], 0.18, 14);
    },
    part() {
      const green = '#58c26a';
      const s = new Shape().ball(0.27, 0.23, 0.24, green, {}, 20).ball(0.18, 0.12, 0.13, '#8fdc8a', { at: [0, -0.07, 0.18] }, 14);
      for (const side of [-1, 1]) {
        s.ball(0.018, 0.018, 0.014, '#2f7a45', { at: [side * 0.055, -0.03, 0.305] }, 6).tube(0.012, 0.045, 0.16, '#ffd45e', { at: [side * 0.13, 0.17, -0.06], rot: [-0.3, 0, side * -0.3] }, 8);
        plate(s, [[0, 0], [0.15, 0.09], [0.13, -0.05]], 0.03, green, [side * 0.22, 0, -0.04], [0, side > 0 ? 0 : Math.PI, 0]);
      }
      eyes(s, [0, 0.07, 0.205], 0.115, 0.038);
      // 一小團火
      s.ball(0.07, 0.05, 0.08, '#ff7a1a', { at: [0, -0.16, 0.3], rot: [0.6, 0, 0] }, 9).ball(0.04, 0.03, 0.055, '#ffe14d', { at: [0, -0.17, 0.33], rot: [0.6, 0, 0] }, 8);
      return { shape: s, pivot: [0, 0.98, -0.02], motion: 'bob' };
    },
  },

  // ---------- 磨豆機 ----------
  windmill: {
    height: 1.55,
    shape() {
      const s = new Shape();
      s.tube(0.42, 0.46, 0.08, '#8fd06a', {}, 20).tube(0.23, 0.36, 0.86, '#fff4e0', { at: [0, 0.08, -0.06] }, 8).tube(0.02, 0.3, 0.3, '#d9604a', { at: [0, 0.94, -0.06] }, 8).ball(0.035, 0.035, 0.035, GOLD, { at: [0, 1.25, -0.06] }, 8);
      for (let i = 0; i < 3; i++) s.tube(0.345 - i * 0.042, 0.352 - i * 0.042, 0.03, '#d9a066', { at: [0, 0.2 + i * 0.27, -0.06] }, 8);
      // 門、窗和磨好的咖啡粉
      s.box(0.15, 0.26, 0.04, DARK_WOOD, { at: [-0.1, 0.08, 0.255] }, 0.02).ball(0.013, 0.013, 0.013, GOLD, { at: [-0.055, 0.2, 0.28] }, 6).tube(0.05, 0.05, 0.03, '#7cc4ea', { at: [0.1, 0.46, 0.21], rot: FRONT }, 12).ring(0.052, 0.012, DARK_WOOD, { at: [0.1, 0.46, 0.235] });
      s.box(0.2, 0.09, 0.15, WOOD, { at: [0.2, 0.08, 0.3] }, 0.015).ball(0.085, 0.05, 0.06, BEAN, { at: [0.2, 0.17, 0.3] }, 9);
      s.ball(0.06, 0.055, 0.06, '#ff8fb0', { at: [-0.32, 0.12, 0.24] }, 8).ball(0.05, 0.045, 0.05, '#ffd45e', { at: [-0.25, 0.11, 0.33] }, 8);
      return s;
    },
    part() {
      const s = new Shape().tube(0.05, 0.05, 0.1, DARK_WOOD, { at: [0, 0, -0.04], rot: FRONT }, 12).ball(0.045, 0.045, 0.04, GOLD, { at: [0, 0, 0.08] }, 10);
      for (let i = 0; i < 4; i++) {
        const blade = new Shape().box(0.03, 0.47, 0.03, DARK_WOOD, {}, 0.005).box(0.14, 0.33, 0.012, i % 2 ? '#ffe9c0' : '#ff9f8a', { at: [0.075, 0.13, 0] }, 0);
        for (let k = 0; k < 4; k++) blade.box(0.14, 0.012, 0.02, DARK_WOOD, { at: [0.075, 0.14 + k * 0.1, 0] }, 0);
        s.put(blade, { rot: [0, 0, (i * Math.PI) / 2 + 0.3], at: [0, 0, 0.035] });
      }
      return { shape: s, pivot: [0, 0.92, 0.24], motion: 'spinZ' };
    },
  },
  squirrel: {
    height: 1.4,
    shape() {
      const s = new Shape();
      const fur = '#d9803e';
      const cream = '#fff0d6';
      // 樹樁
      s.tube(0.38, 0.44, 0.34, DARK_WOOD, {}, 14).tube(0.36, 0.36, 0.02, '#f0c890', { at: [0, 0.34, 0] }, 14).ring(0.22, 0.01, '#c98a52', { at: [0, 0.362, 0], rot: FLAT }).ring(0.12, 0.01, '#c98a52', { at: [0, 0.362, 0], rot: FLAT });
      s.box(0.2, 0.1, 0.03, '#f0c890', { at: [0, 0.1, 0.405] }, 0.015).ball(0.02, 0.02, 0.02, GOLD, { at: [0, 0.15, 0.43] }, 8);
      // 身體和捲起來的大尾巴
      s.ball(0.2, 0.25, 0.18, fur, { at: [-0.08, 0.58, -0.08] }, 16).ball(0.13, 0.18, 0.06, cream, { at: [-0.06, 0.56, 0.075] }, 12);
      for (let i = 0; i < 14; i++) { const t = i / 13; s.ball(0.1 + Math.sin(t * 2.8) * 0.06, 0.12, 0.1 + Math.sin(t * 2.8) * 0.03, i > 10 ? cream : fur, { at: [0.16 + Math.sin(t * 2.2) * 0.12 + t * t * 0.1, 0.46 + t * 0.6, -0.24 + Math.sin(t * 5) * 0.03] }, 12); }
      s.ball(0.2, 0.18, 0.18, fur, { at: [-0.1, 0.96, -0.02] }, 16).ball(0.1, 0.07, 0.07, cream, { at: [-0.09, 0.9, 0.13] }, 10).ball(0.022, 0.017, 0.016, INK, { at: [-0.09, 0.94, 0.195] }, 7).box(0.035, 0.04, 0.012, WHITE, { at: [-0.09, 0.845, 0.185] }, 0.004);
      for (const side of [-1, 1]) s.tube(0.015, 0.06, 0.14, fur, { at: [-0.1 + side * 0.12, 1.08, -0.02], rot: [0, 0, side * -0.25] }, 8).ball(0.1, 0.05, 0.12, fur, { at: [-0.06 + side * 0.13, 0.4, 0.1] }, 9);
      eyes(s, [-0.095, 0.99, 0.14], 0.085, 0.03);
      return s;
    },
    part() {
      // 抱在懷裡的大橡果，搖把轉著磨
      const s = new Shape().ball(0.15, 0.17, 0.15, '#e8a84e', {}, 16).tube(0.02, 0.05, 0.05, '#c98436', { at: [0, -0.2, 0] }, 9).ball(0.168, 0.085, 0.168, DARK_WOOD, { at: [0, 0.11, 0] }, 16).tube(0.02, 0.02, 0.09, DARK_WOOD, { at: [0, 0.18, 0] }, 7);
      around(9, (a) => s.ball(0.035, 0.022, 0.035, '#a06a40', { at: [Math.sin(a) * 0.145, 0.115, Math.cos(a) * 0.145] }, 6));
      s.box(0.18, 0.02, 0.03, STEEL, { at: [0.09, 0.26, 0] }, 0.005).ball(0.03, 0.03, 0.03, '#e8453c', { at: [0.18, 0.29, 0] }, 8);
      for (const x of [-0.12, 0.05]) s.ball(0.055, 0.045, 0.05, '#d9803e', { at: [x, 0.0, 0.12] }, 8);
      return { shape: s, pivot: [-0.03, 0.62, 0.2], motion: 'shake' };
    },
  },
  gramophone: {
    height: 1.55,
    shape() {
      const s = table(new Shape(), 0.52, '#a8572f', '#7a3a1e');
      s.box(0.6, 0.2, 0.52, '#8a4a2a', { at: [0, 0.52, 0] }, 0.02).box(0.66, 0.04, 0.58, '#c9753e', { at: [0, 0.72, 0] }, 0.015).box(0.2, 0.09, 0.02, '#f0c890', { at: [0, 0.57, 0.265] }, 0.01).ball(0.018, 0.018, 0.018, GOLD, { at: [0, 0.615, 0.285] }, 8);
      // 彎管和像牽牛花的大喇叭（倒豆子的地方）
      const tube = new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, 0.76, -0.2), new THREE.Vector3(0.28, 0.98, -0.24), new THREE.Vector3(0.18, 1.14, -0.2), new THREE.Vector3(0.05, 1.18, -0.08)]);
      s.add(new THREE.TubeGeometry(tube, 14, 0.032, 9), GOLD);
      const horn = lathe(new Shape(), [[0.035, 0], [0.05, 0.1], [0.1, 0.22], [0.2, 0.31], [0.32, 0.35]], GOLD, [0, 0, 0], [1, 1, 1], 9);
      lathe(horn, [[0.31, 0.352], [0.19, 0.318], [0.09, 0.23], [0.001, 0.2]], '#ff8a6a', [0, 0, 0], [1, 1, 1], 9);
      s.put(horn, { at: [0.05, 1.16, -0.1], rot: [0.85, 0, 0.28] });
      return beansOn(s, [-0.06, 1.33, 0.13], 0.07, 6);
    },
    part() {
      const s = new Shape().tube(0.2, 0.2, 0.025, INK, {}, 26).tube(0.075, 0.075, 0.03, '#e8453c', {}, 18).tube(0.012, 0.012, 0.05, STEEL, {}, 8);
      for (const r of [0.11, 0.145, 0.178]) s.ring(r, 0.004, '#6a5a66', { at: [0, 0.026, 0], rot: FLAT });
      return { shape: s.box(0.05, 0.012, 0.014, WHITE, { at: [0.045, 0.024, 0] }, 0), pivot: [-0.07, 0.765, 0.06], motion: 'spinY' };
    },
  },

  // ---------- 煮茶壺 ----------
  whale: {
    height: 1.35,
    shape() {
      const s = new Shape();
      stove(s, 0.92);
      const blue = '#4a9fe0';
      s.ball(0.33, 0.24, 0.27, blue, { at: [0.02, 0.88, 0] }, 22).ball(0.3, 0.15, 0.245, '#eaf6ff', { at: [0.01, 0.8, 0.018] }, 20);
      for (let i = 0; i < 4; i++) s.box(0.3, 0.008, 0.01, '#b9d8ee', { at: [-0.02, 0.72 + i * 0.03, 0.2 + i * 0.014] }, 0);
      // 翹起來的尾巴是把手
      for (let i = 0; i <= 12; i++) { const k = (i / 12) * 5; s.ball(0.12 - k * 0.014, 0.1 - k * 0.012, 0.1 - k * 0.012, blue, { at: [0.28 + k * 0.03, 0.9 + k * k * 0.012, 0] }, 10); }
      for (const side of [-1, 1]) s.ball(0.07, 0.03, 0.13, blue, { at: [0.45, 1.24, side * 0.1], rot: [side * 0.35, side * 0.5, 0] }, 10).ball(0.12, 0.03, 0.07, '#3a86c4', { at: [0.0, 0.74, side * 0.25], rot: [side * 0.5, side * -0.4, 0] }, 9);
      s.ball(0.034, 0.042, 0.02, INK, { at: [-0.19, 0.9, 0.215], rot: [0, -0.6, 0] }, 10).ball(0.012, 0.012, 0.01, WHITE, { at: [-0.205, 0.918, 0.232] }, 6).ball(0.034, 0.02, 0.01, '#ff9fae', { at: [-0.12, 0.84, 0.245] }, 8);
      return teaGlass(s, -0.36, 0.63, 0.27).tube(0.05, 0.06, 0.04, '#3a86c4', { at: [-0.04, 1.1, 0] }, 14);
    },
    part() {
      const s = new Shape().tube(0.022, 0.03, 0.14, '#9fdcff', {}, 9);
      for (const side of [-1, 1]) for (let i = 0; i < 5; i++) s.ball(0.03 + i * 0.003, 0.034, 0.03, i % 2 ? '#d6f2ff' : '#9fdcff', { at: [side * (0.03 + i * 0.032), 0.15 + Math.sin(i * 0.75) * 0.05 - i * 0.012, 0] }, 8);
      return { shape: s, pivot: [-0.04, 1.13, 0], motion: 'bob' };
    },
  },
  elephant: {
    height: 1.35,
    shape() {
      const s = new Shape();
      stove(s, 0.92);
      const gray = '#a9b8d6';
      teaGlass(s, -0.36, 0.63, 0.28).ball(0.27, 0.23, 0.25, gray, { at: [0.08, 0.89, -0.04] }, 20);
      for (const [x, z] of [[-0.06, 0.12], [0.2, 0.12], [-0.06, -0.18], [0.2, -0.18]] as const) s.tube(0.07, 0.075, 0.12, gray, { at: [x, 0.65, z] }, 12).ball(0.05, 0.02, 0.02, WHITE, { at: [x, 0.67, z + 0.068] }, 7);
      s.ball(0.19, 0.18, 0.18, gray, { at: [-0.2, 0.98, 0.04] }, 18);
      // 往上翹的長鼻子就是壺嘴
      for (let i = 0; i < 18; i++) { const t = i / 17; s.ball(0.068 - t * 0.026, 0.068 - t * 0.026, 0.068 - t * 0.026, gray, { at: [-0.34 - Math.sin(t * 2.6) * 0.12, 0.93 - Math.sin(t * 3.1) * 0.1 + t * t * 0.28, 0.08 + t * 0.03] }, 9); }
      for (const side of [-1, 1]) s.ball(0.035, 0.17, 0.13, '#8fa0c4', { at: [-0.13, 1.0, 0.04 + side * 0.22], rot: [side * -0.35, side * 0.55, 0] }, 12).ball(0.02, 0.12, 0.09, '#ffc2cf', { at: [-0.147, 0.995, 0.05 + side * 0.232], rot: [side * -0.35, side * 0.55, 0] }, 10).ball(0.026, 0.026, 0.07, WHITE, { at: [-0.35, 0.88, 0.04 + side * 0.09], rot: [0, 0.4, 0] }, 8);
      s.ball(0.024, 0.032, 0.018, INK, { at: [-0.29, 1.03, 0.175], rot: [0, -0.7, 0] }, 9).ball(0.009, 0.009, 0.008, WHITE, { at: [-0.3, 1.045, 0.188] }, 6);
      // 背上的花毯和尾巴把手
      s.ball(0.2, 0.06, 0.245, '#ff7f9f', { at: [0.09, 1.075, -0.04] }, 16).ring(0.1, 0.02, '#8fa0c4', { at: [0.35, 0.93, -0.04], rot: [0, 0, -1.4] }, Math.PI);
      for (let i = 0; i < 5; i++) s.ball(0.02, 0.02, 0.02, GOLD, { at: [-0.05 + i * 0.07, 1.04 - Math.abs(i - 2) * 0.014, 0.19] }, 7);
      return s;
    },
    part: () => ({ shape: new Shape().tube(0.1, 0.12, 0.035, '#ffb52e', {}, 16).ball(0.09, 0.05, 0.09, '#ffcf6a', { at: [0, 0.04, 0] }, 12).ball(0.035, 0.035, 0.035, '#e8455f', { at: [0, 0.1, 0] }, 9), pivot: [0.09, 1.11, -0.04], motion: 'bob' }),
  },
  samovar: {
    height: 1.5,
    shape() {
      const s = table(new Shape(), 0.5, '#d9604a', '#a83c2c');
      const copper = '#e08a4a';
      const shine = '#ffb878';
      s.tube(0.16, 0.2, 0.06, copper, { at: [0, 0.5, 0] }, 18).tube(0.09, 0.13, 0.06, shine, { at: [0, 0.56, 0] }, 16);
      lathe(s, [[0.1, 0.6], [0.17, 0.66], [0.245, 0.78], [0.26, 0.9], [0.23, 1.0], [0.17, 1.05], [0.12, 1.07]], copper);
      for (const y of [0.78, 0.98]) s.ring(y === 0.78 ? 0.25 : 0.242, 0.014, GOLD, { at: [0, y, 0], rot: FLAT });
      around(10, (a) => s.box(0.02, 0.18, 0.012, shine, { at: [Math.sin(a) * 0.262, 0.79, Math.cos(a) * 0.262], rot: [0.02 * Math.cos(a), a, 0] }, 0.005));
      // 水龍頭、兩邊的把手和等著裝茶的杯子
      s.tube(0.022, 0.022, 0.14, GOLD, { at: [0, 0.7, 0.2], rot: FRONT }, 9).tube(0.02, 0.016, 0.06, GOLD, { at: [0, 0.65, 0.33] }, 9).box(0.09, 0.02, 0.02, '#e8453c', { at: [0, 0.725, 0.3] }, 0.008);
      for (const side of [-1, 1]) s.ring(0.065, 0.016, GOLD, { at: [side * 0.29, 0.92, 0], rot: [0, 0, 0] });
      s.tube(0.045, 0.034, 0.07, WHITE, { at: [0, 0.505, 0.31] }, 12).tube(0.04, 0.04, 0.005, '#c4622e', { at: [0, 0.568, 0.31] }, 12).ring(0.11, 0.012, STEEL, { at: [0, 1.09, 0], rot: FLAT });
      return s;
    },
    part() {
      const s = new Shape().ball(0.12, 0.09, 0.12, '#fffaf0', { at: [0, 0.08, 0] }, 16).tube(0.02, 0.032, 0.13, '#fffaf0', { at: [-0.09, 0.07, 0], rot: [0, 0, 0.9] }, 8).ring(0.055, 0.014, '#fffaf0', { at: [0.13, 0.085, 0] }).ball(0.055, 0.025, 0.055, '#e8455f', { at: [0, 0.165, 0] }, 11).ball(0.02, 0.02, 0.02, GOLD, { at: [0, 0.195, 0] }, 8);
      around(6, (a, i) => s.ball(0.02, 0.02, 0.01, i % 2 ? '#e8455f' : '#4f9fd8', { at: [Math.sin(a) * 0.116, 0.085, Math.cos(a) * 0.116], rot: [0, a, 0] }, 7));
      return { shape: s, pivot: [0, 1.08, 0], motion: 'bob' };
    },
  },

  // ---------- 珍珠鍋 ----------
  cauldron: {
    height: 1.1,
    shape() {
      const s = new Shape();
      s.tube(0.44, 0.47, 0.07, '#8d96a5', {}, 12);
      around(9, (a, i) => s.ball(0.09, 0.07, 0.08, i % 2 ? '#a9b1bd' : '#7f8896', { at: [Math.sin(a) * 0.38, 0.1, Math.cos(a) * 0.36] }, 8));
      for (const a of [0.4, 1.45, 2.5]) s.tube(0.045, 0.045, 0.56, DARK_WOOD, { at: [Math.cos(a) * -0.28, 0.15, Math.sin(a) * -0.28], rot: [0, -a, -Math.PI / 2] }, 9);
      for (let i = 0; i < 7; i++) s.tube(0, 0.05, 0.15 + (i % 3) * 0.04, i % 2 ? '#ffb52e' : '#ff6a2a', { at: [Math.cos(i * 2.4) * 0.17, 0.18, Math.sin(i * 2.4) * 0.17] }, 7);
      const iron = '#4a4258';
      lathe(s, [[0.001, 0.32], [0.2, 0.34], [0.33, 0.45], [0.375, 0.6], [0.35, 0.74], [0.31, 0.8]], iron);
      s.ring(0.325, 0.036, '#5d5470', { at: [0, 0.81, 0], rot: FLAT }).tube(0.31, 0.31, 0.01, '#8a5fd0', { at: [0, 0.79, 0] }, 24);
      for (const side of [-1, 1]) s.ring(0.07, 0.018, GOLD, { at: [side * 0.38, 0.68, 0], rot: [0, Math.PI / 2, 0] }).tube(0.045, 0.03, 0.14, iron, { at: [side * 0.2, 0.22, 0.12] }, 8);
      // 正面的月亮花紋
      return s.ring(0.075, 0.018, GOLD, { at: [0, 0.59, 0.37], rot: [0.1, 0, 0.9] }, Math.PI * 1.25).ball(0.016, 0.016, 0.01, GOLD, { at: [0.12, 0.66, 0.35] }, 7).ball(0.012, 0.012, 0.01, GOLD, { at: [-0.13, 0.52, 0.345] }, 7);
    },
    part() {
      const s = new Shape().tube(0.022, 0.026, 0.52, WOOD, { at: [0.1, -0.06, 0.08], rot: [0.35, 0, -0.4] }, 8);
      for (let i = 0; i < 12; i++) s.ball(0.036, 0.034, 0.036, i % 4 === 0 ? '#c9a5ff' : '#2d1710', { at: [Math.cos(i * 2.4) * 0.24 * Math.sqrt((i + 1) / 12), 0.004, Math.sin(i * 2.4) * 0.24 * Math.sqrt((i + 1) / 12)] }, 8);
      return { shape: s.ball(0.06, 0.055, 0.06, '#c9a5ff', { at: [-0.14, 0.02, 0.1] }, 10).ball(0.045, 0.04, 0.045, '#e0c9ff', { at: [0.02, 0.02, -0.19] }, 9), pivot: [0, 0.81, 0], motion: 'spinY' };
    },
  },
  hotspring: {
    height: 1.05,
    shape() {
      const s = new Shape();
      s.box(1.0, 0.1, 0.8, '#8d7a6a', {}, 0.03);
      for (let i = 0; i < 6; i++) s.box(0.15, 0.04, 0.78, i % 2 ? '#d9a870' : '#c99558', { at: [-0.4 + i * 0.16, 0.1, 0] }, 0.01);
      // 一片一片的木桶
      around(18, (a, i) => s.box(0.135, 0.52, 0.045, i % 2 ? '#e8b878' : '#dba664', { at: [Math.sin(a) * 0.36, 0.14, Math.cos(a) * 0.33], rot: [0, a, 0] }, 0.01));
      for (const y of [0.24, 0.52]) s.add(new THREE.TorusGeometry(0.385, 0.018, 7, 30), '#a8703c', { at: [0, y, 0], rot: FLAT, scale: [1, 0.92, 1] });
      s.tube(0.34, 0.34, 0.01, '#8fe0dc', { at: [0, 0.6, 0], scale: [1, 1, 0.92] }, 26);
      // 竹管流水、溫泉暖簾和毛巾
      s.tube(0.03, 0.03, 0.72, '#8fc25a', { at: [-0.4, 0.14, -0.32] }, 9).tube(0.028, 0.028, 0.24, '#8fc25a', { at: [-0.42, 0.85, -0.32], rot: [0.9, 0, -0.75] }, 9).tube(0.012, 0.014, 0.24, '#c8f4f2', { at: [-0.25, 0.62, -0.18] }, 7);
      s.box(0.3, 0.2, 0.012, '#e8455f', { at: [0.16, 0.36, 0.36], rot: [0, 0.35, 0] }, 0).ring(0.05, 0.011, WHITE, { at: [0.165, 0.445, 0.374], rot: [0, 0.35, 0.4] }, Math.PI * 1.5);
      for (let i = 0; i < 3; i++) s.box(0.012, 0.055, 0.014, WHITE, { at: [0.13 + i * 0.032, 0.46, 0.384 - i * 0.012] }, 0);
      return s.box(0.16, 0.03, 0.2, WHITE, { at: [0.33, 0.65, 0.02], rot: [0, 0.2, 0] }, 0.012).box(0.162, 0.032, 0.05, '#6cc3e0', { at: [0.33, 0.65, 0.05], rot: [0, 0.2, 0] }, 0);
    },
    part() {
      const s = new Shape();
      const duck = (color: string): Shape => new Shape().ball(0.07, 0.05, 0.085, color, { at: [0, 0.03, 0] }, 12).ball(0.05, 0.048, 0.048, color, { at: [0, 0.1, 0.045] }, 12).ball(0.024, 0.011, 0.024, '#ff8a2a', { at: [0, 0.092, 0.098] }, 7).ball(0.008, 0.01, 0.006, INK, { at: [0.02, 0.113, 0.084] }, 5).ball(0.008, 0.01, 0.006, INK, { at: [-0.02, 0.113, 0.084] }, 5).box(0.05, 0.014, 0.05, WHITE, { at: [0, 0.142, 0.045] }, 0.005);
      s.put(duck('#ffd84d'), { at: [0.19, 0, 0.06], rot: [0, -0.3, 0] }).put(duck('#ffa9c4'), { at: [-0.15, 0, 0.13], rot: [0, -2.2, 0] }).put(duck('#ffd84d'), { at: [-0.05, 0, -0.2], rot: [0, 2, 0], scale: [0.8, 0.8, 0.8] });
      for (let i = 0; i < 9; i++) s.ball(0.03, 0.026, 0.03, '#2d1710', { at: [Math.cos(i * 2.4) * (0.06 + (i % 3) * 0.08), 0, Math.sin(i * 2.4) * (0.06 + (i % 3) * 0.08)] }, 7);
      return { shape: s, pivot: [0, 0.615, 0], motion: 'spinY' };
    },
  },
  volcano: {
    height: 1.2,
    shape() {
      const s = new Shape();
      s.tube(0.46, 0.49, 0.07, '#f5dfa0', {}, 18).tube(0.42, 0.45, 0.04, '#7cc76a', { at: [0, 0.07, 0] }, 14);
      lathe(s, [[0.43, 0.09], [0.36, 0.28], [0.29, 0.5], [0.24, 0.72], [0.25, 0.8], [0.21, 0.82], [0.17, 0.74]], '#9a6248', [0, 0, 0], [1, 1, 0.92], 11);
      s.tube(0.19, 0.19, 0.01, '#ff6a2a', { at: [0, 0.755, 0], scale: [1, 1, 0.92] }, 18);
      // 流下來的岩漿
      for (const [a, long, w] of [[0.72, 5, 0.06], [1.35, 3, 0.045], [-0.78, 4, 0.055], [2.6, 4, 0.05], [0.02, 1, 0.05]] as const)
        for (let i = 0; i < long; i++) { const r = 0.245 + i * 0.03; s.ball(w, 0.07, 0.032, i % 2 ? '#ff8a2a' : '#ff5a2a', { at: [Math.sin(a) * r, 0.8 - i * 0.105, Math.cos(a) * r * 0.92], rot: [-0.25 * Math.cos(a), a, 0] }, 9); }
      // 山腳的小椰子樹和笑臉
      s.tube(0.018, 0.028, 0.24, WOOD, { at: [-0.36, 0.1, 0.22], rot: [0, 0, 0.18] }, 7);
      around(5, (a) => s.ball(0.075, 0.014, 0.028, '#4fae4a', { at: [-0.4 + Math.cos(a) * 0.06, 0.345, 0.22 + Math.sin(a) * 0.06], rot: [0, -a, -0.35] }, 7));
      eyes(s, [0, 0.4, 0.318], 0.1, 0.03, '#ffb08a');
      return s.ring(0.03, 0.008, INK, { at: [0, 0.365, 0.33], rot: [0, 0, Math.PI] }, Math.PI);
    },
    part() {
      const s = new Shape();
      for (let i = 0; i < 9; i++) s.ball(0.04, 0.036, 0.04, i % 4 === 1 ? '#ffb52e' : '#2d1710', { at: [Math.cos(i * 2.4) * 0.14 * Math.sqrt((i + 1) / 9), 0.01 + (i % 2) * 0.02, Math.sin(i * 2.4) * 0.13 * Math.sqrt((i + 1) / 9)] }, 8);
      for (const [x, y, z, r] of [[0.03, 0.13, 0, 0.045], [-0.07, 0.2, 0.03, 0.032], [0.08, 0.24, -0.03, 0.026]] as const) s.ball(r, r, r, y > 0.15 ? '#ffb52e' : '#ff6a2a', { at: [x, y, z] }, 9);
      return { shape: s, pivot: [0, 0.775, 0], motion: 'spinY' };
    },
  },

  // ---------- 攪拌機 ----------
  octopus: {
    height: 1.45,
    shape() {
      const s = new Shape();
      cabinet(s, 0.95, 0.62, '#4fb4d8', '#d6f2ff');
      const pink = '#ff7f8f';
      s.tube(0.24, 0.16, 0.2, STEEL, { at: [0, 0.64, 0.1] }, 20).ring(0.24, 0.014, STEEL_DARK, { at: [0, 0.84, 0.1], rot: FLAT }).tube(0.21, 0.2, 0.012, '#fff0c9', { at: [0, 0.79, 0.1] }, 18);
      s.ball(0.25, 0.27, 0.23, pink, { at: [0, 1.14, -0.13] }, 20).ball(0.2, 0.1, 0.18, pink, { at: [0, 0.94, -0.1] }, 14);
      for (const [x, y] of [[-0.12, 1.3], [0.1, 1.33], [0.17, 1.22]] as const) s.ball(0.03, 0.022, 0.012, '#ffb3ba', { at: [x, y, 0.045 - Math.abs(x) * 0.2], rot: [-0.6, 0, 0] }, 7);
      eyes(s, [0, 1.13, 0.092], 0.09, 0.035, '#ff5c74');
      s.ring(0.026, 0.012, '#e85a6c', { at: [0, 1.045, 0.105] });
      // 抱著盆子的觸手，尖端捲起來
      for (const side of [-1, 1]) {
        for (let i = 0; i < 8; i++) { const t = i / 7; s.ball(0.06 - t * 0.022, 0.055 - t * 0.02, 0.06 - t * 0.022, pink, { at: [side * (0.16 + Math.sin(t * 2.6) * 0.16), 0.88 - t * 0.16, -0.05 + t * 0.34] }, 9); }
        for (let i = 0; i < 6; i++) { const t = i / 5; s.ball(0.055 - t * 0.02, 0.05 - t * 0.018, 0.055 - t * 0.02, pink, { at: [side * (0.2 + t * 0.22), 0.84 - Math.sin(t * 2.2) * 0.14 + t * 0.1, -0.16 + t * 0.06] }, 9); }
        s.ball(0.022, 0.022, 0.012, '#ffd6da', { at: [side * 0.29, 0.79, 0.16] }, 6);
      }
      // 小廚師帽
      return s.tube(0.1, 0.09, 0.07, WHITE, { at: [0.05, 1.37, -0.15], rot: [0, 0, -0.18] }, 14).ball(0.13, 0.07, 0.12, WHITE, { at: [0.07, 1.46, -0.15] }, 12);
    },
    part() {
      const s = new Shape().tube(0.016, 0.016, 0.2, STEEL_DARK, { at: [0, 0.02, 0] }, 8).ball(0.045, 0.03, 0.045, '#ff7f8f', { at: [0, 0.2, 0] }, 8);
      for (let i = 0; i < 3; i++) s.add(new THREE.TorusGeometry(0.06, 0.007, 6, 14), STEEL, { at: [0, -0.03, 0], rot: [0, (i * Math.PI) / 3, 0], scale: [1, 1.3, 1] });
      return { shape: s, pivot: [0, 0.86, 0.1], motion: 'spinY' };
    },
  },
  helicopter: {
    height: 1.5,
    shape() {
      const s = new Shape();
      // 停機坪
      s.box(0.98, 0.5, 0.78, '#7f8a9c', {}, 0.04).tube(0.36, 0.36, 0.02, '#5d6778', { at: [0, 0.5, 0] }, 26).ring(0.3, 0.014, GOLD, { at: [0, 0.525, 0], rot: FLAT }).box(0.98, 0.05, 0.02, GOLD, { at: [0, 0.38, 0.385] }, 0);
      const red = '#ff6a4d';
      for (const z of [-0.17, 0.17]) s.tube(0.02, 0.02, 0.62, STEEL_DARK, { at: [0.31, 0.56, z], rot: [0, 0, Math.PI / 2] }, 8).tube(0.013, 0.013, 0.14, STEEL_DARK, { at: [-0.12, 0.56, z] }, 7).tube(0.013, 0.013, 0.14, STEEL_DARK, { at: [0.15, 0.56, z] }, 7);
      // 機身就是攪拌缸，前面是大玻璃窗
      s.ball(0.27, 0.22, 0.24, red, { at: [0, 0.88, 0] }, 20).ball(0.2, 0.17, 0.2, '#a9e4ff', { at: [-0.11, 0.91, 0.035] }, 18).ball(0.275, 0.05, 0.245, WHITE, { at: [0, 0.8, 0] }, 20);
      s.tube(0.03, 0.075, 0.34, red, { at: [0.2, 0.92, -0.02], rot: [0, 0, -1.42] }, 10).box(0.035, 0.2, 0.03, GOLD, { at: [0.52, 0.93, -0.02], rot: [0, 0, -0.2] }, 0.01).ring(0.06, 0.012, STEEL, { at: [0.52, 0.98, 0.02] }).box(0.012, 0.1, 0.01, WHITE, { at: [0.52, 0.93, 0.02], rot: [0, 0, 0.5] }, 0);
      s.ball(0.03, 0.02, 0.02, '#ffe9a0', { at: [-0.3, 0.8, 0.06] }, 8).tube(0.03, 0.04, 0.1, STEEL_DARK, { at: [0, 1.08, 0] }, 10);
      // 窗裡的麵團駕駛員
      return s.ball(0.08, 0.07, 0.05, '#ffe9c0', { at: [-0.12, 0.92, 0.2] }, 10).ball(0.01, 0.014, 0.008, INK, { at: [-0.145, 0.935, 0.247] }, 6).ball(0.01, 0.014, 0.008, INK, { at: [-0.095, 0.935, 0.247] }, 6);
    },
    part() {
      const s = new Shape().ball(0.045, 0.035, 0.045, GOLD, {}, 10);
      for (const a of [0, Math.PI / 2]) s.box(0.86, 0.016, 0.075, a ? '#fff4e0' : '#4a5468', { at: [0, 0, 0], rot: [0, a, 0] }, 0.005);
      for (const [x, z] of [[-0.41, 0], [0.41, 0], [0, -0.41], [0, 0.41]] as const) s.box(0.045, 0.02, 0.045, '#e8453c', { at: [x, -0.002, z] }, 0);
      return { shape: s, pivot: [0, 1.2, 0], motion: 'spinY' };
    },
  },
  bearChef: {
    height: 1.55,
    shape() {
      const s = new Shape();
      cabinet(s, 0.95, 0.5, '#ffd27a', '#fff4e0');
      const fur = '#a86c42';
      s.ball(0.25, 0.25, 0.2, fur, { at: [0, 0.74, -0.14] }, 18).ball(0.2, 0.18, 0.06, WHITE, { at: [0, 0.7, 0.045] }, 14);
      s.ball(0.23, 0.2, 0.2, fur, { at: [0, 1.08, -0.1] }, 18).ball(0.1, 0.075, 0.06, '#f0d0a4', { at: [0, 1.03, 0.09] }, 12).ball(0.03, 0.022, 0.02, INK, { at: [0, 1.06, 0.145] }, 8);
      for (const side of [-1, 1]) {
        s.ball(0.07, 0.07, 0.04, fur, { at: [side * 0.18, 1.23, -0.12] }, 11).ball(0.04, 0.04, 0.02, '#f0d0a4', { at: [side * 0.18, 1.23, -0.085] }, 9);
        // 兩隻手抱著盆子
        s.ball(0.075, 0.15, 0.08, fur, { at: [side * 0.25, 0.75, 0.04], rot: [-1.0, 0, side * 0.25] }, 11).ball(0.065, 0.06, 0.06, fur, { at: [side * 0.225, 0.7, 0.19] }, 10);
        s.ball(0.03, 0.045, 0.016, '#e8455f', { at: [side * 0.05, 0.9, 0.085], rot: [0, 0, side * 1.1] }, 8);
      }
      eyes(s, [0, 1.12, 0.085], 0.095, 0.026, '#ff9f8a');
      s.tube(0.2, 0.12, 0.17, '#5cc0e8', { at: [0, 0.54, 0.22] }, 20).ring(0.2, 0.014, WHITE, { at: [0, 0.71, 0.22], rot: FLAT }).tube(0.17, 0.17, 0.012, '#ffe9a8', { at: [0, 0.675, 0.22] }, 18);
      // 高高的廚師帽
      s.tube(0.135, 0.125, 0.14, WHITE, { at: [0, 1.25, -0.1] }, 16);
      around(6, (a) => s.ball(0.085, 0.07, 0.085, WHITE, { at: [Math.sin(a) * 0.09, 1.42, -0.1 + Math.cos(a) * 0.09] }, 10));
      return s.ball(0.1, 0.08, 0.1, WHITE, { at: [0, 1.46, -0.1] }, 11);
    },
    part() {
      const s = new Shape().tube(0.02, 0.024, 0.2, '#e8453c', { at: [0, 0.07, 0] }, 9);
      for (let i = 0; i < 3; i++) s.add(new THREE.TorusGeometry(0.055, 0.007, 6, 14), STEEL, { at: [0, 0.01, 0], rot: [0, (i * Math.PI) / 3, 0], scale: [1, 1.35, 1] });
      return { shape: s.ball(0.05, 0.014, 0.05, '#fff6d6', { at: [0.06, -0.035, 0] }, 9), pivot: [0, 0.725, 0.22], motion: 'spinY' };
    },
  },

  // ---------- 烤箱 ----------
  pumpkin: {
    height: 1.5,
    shape() {
      const s = new Shape();
      s.tube(0.4, 0.44, 0.12, DARK_WOOD, {}, 16);
      // 一瓣一瓣的南瓜
      around(9, (a, i) => s.ball(0.25, 0.46, 0.25, i % 2 ? '#ff8f2a' : '#ffa03c', { at: [Math.sin(a) * 0.235, 0.58, Math.cos(a) * 0.17], rot: [0, a, 0] }, 16));
      s.ball(0.3, 0.42, 0.26, '#ff8f2a', { at: [0, 0.58, 0] }, 16);
      // 眼睛和嘴巴的洞（火光另外畫）
      for (const side of [-1, 1]) plate(s, [[-0.085, 0], [0.085, 0], [0, 0.14]], 0.03, '#4a2412', [side * 0.16, 0.67, 0.385], [0, side * 0.32, 0]);
      plate(s, [[-0.27, 0.12], [-0.17, 0.09], [-0.13, 0.13], [-0.07, 0.08], [0, 0.12], [0.07, 0.08], [0.13, 0.13], [0.17, 0.09], [0.27, 0.12], [0.2, -0.05], [0.09, -0.12], [-0.09, -0.12], [-0.2, -0.05]], 0.03, '#4a2412', [0, 0.45, 0.4]);
      // 蒂頭煙囪、捲鬚和葉子
      s.tube(0.06, 0.1, 0.26, '#5f8f3a', { at: [0, 0.98, -0.02], rot: [0, 0, -0.12] }, 9).tube(0.085, 0.07, 0.05, '#4a7530', { at: [0.035, 1.23, -0.02], rot: [0, 0, -0.12] }, 9);
      for (const side of [-1, 1]) s.ball(0.15, 0.022, 0.085, '#6fb044', { at: [side * 0.17, 1.02, 0.08], rot: [0.35, side * -0.4, side * 0.2] }, 10);
      for (let i = 0; i < 3; i++) s.ring(0.045 - i * 0.008, 0.01, '#6fb044', { at: [-0.25 - i * 0.025, 1.06 + i * 0.03, 0.08], rot: [0.4, i, 0] }, Math.PI * 1.5);
      return s;
    },
    part: () => ({ shape: new Shape(), pivot: [0, 0, 0], motion: 'none' }),
    glow() {
      const s = new Shape();
      for (const side of [-1, 1]) plate(s, [[-0.06, 0.014], [0.06, 0.014], [0, 0.112]], 0.012, WHITE, [side * 0.163, 0.67, 0.412], [0, side * 0.32, 0]);
      return plate(s, [[-0.22, 0.085], [-0.17, 0.065], [-0.13, 0.1], [-0.07, 0.055], [0, 0.09], [0.07, 0.055], [0.13, 0.1], [0.17, 0.065], [0.22, 0.085], [0.17, -0.04], [0.08, -0.095], [-0.08, -0.095], [-0.17, -0.04]], 0.012, WHITE, [0, 0.45, 0.425]);
    },
  },
  kiln: {
    height: 1.5,
    shape() {
      const s = new Shape();
      const stones = ['#e8d2b4', '#d9bd98', '#f2e0c6', '#cfae88'];
      s.box(1.02, 0.42, 0.8, '#c4a27c', {}, 0.04);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) s.box(0.18, 0.115, 0.05, stones[(i + row * 2) % 4]!, { at: [-0.4 + i * 0.2 + (row % 2) * 0.03 - 0.015, 0.03 + row * 0.13, 0.385] }, 0.02);
      // 放木柴的洞
      s.box(0.36, 0.26, 0.03, '#4a3024', { at: [0.2, 0.06, 0.405] }, 0.04);
      for (const [x, y] of [[0.1, 0.12], [0.2, 0.12], [0.3, 0.12], [0.15, 0.21], [0.25, 0.21]] as const) s.tube(0.045, 0.045, 0.05, DARK_WOOD, { at: [x, y, 0.4], rot: FRONT }, 10).tube(0.034, 0.034, 0.055, '#f0c890', { at: [x, y, 0.4], rot: FRONT }, 10);
      s.box(1.06, 0.06, 0.86, '#f2e0c6', { at: [0, 0.42, 0] }, 0.02);
      // 一圈圈往上縮的石頭圓頂
      s.ball(0.42, 0.5, 0.34, '#d9bd98', { at: [0, 0.5, -0.04] }, 22);
      for (let row = 0; row < 5; row++) {
        const t = row / 5;
        const r = Math.sqrt(1 - (t * 0.93) ** 2);
        around(12 - row * 2, (a, i) => {
          if (Math.cos(a) > 0.72 && row < 3) return;
          s.box(0.17, 0.09, 0.05, stones[(i + row) % 4]!, { at: [Math.sin(a) * 0.415 * r, 0.5 + t * 0.47, -0.04 + Math.cos(a) * 0.335 * r], rot: [-t * 1.1 * Math.cos(a), a, t * 1.1 * Math.sin(a) * 0.4] }, 0.02);
        });
      }
      // 拱形爐口和煙囪
      s.tube(0.23, 0.23, 0.06, '#4a2412', { at: [0, 0.55, 0.27], rot: FRONT }, 24).box(0.46, 0.09, 0.07, '#4a2412', { at: [0, 0.48, 0.295] }, 0);
      for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; s.box(0.1, 0.085, 0.09, i % 2 ? '#d9604a' : '#e87a5c', { at: [Math.cos(a) * 0.235, 0.55 + Math.sin(a) * 0.235 - 0.04, 0.32], rot: [0, 0, a - Math.PI / 2] }, 0.015); }
      return s.box(0.2, 0.36, 0.2, '#d9604a', { at: [0, 0.98, -0.18] }, 0.02).box(0.25, 0.05, 0.25, '#e8d2b4', { at: [0, 1.32, -0.18] }, 0.015);
    },
    part: () => ({ shape: new Shape(), pivot: [0, 0, 0], motion: 'none' }),
    glow() {
      const s = new Shape();
      for (let i = 0; i < 7; i++) s.tube(0, 0.055, 0.13 + Math.sin(i * 2.1 + 1) * 0.045 + (3 - Math.abs(i - 3)) * 0.03, WHITE, { at: [-0.15 + i * 0.05, 0.5, 0.345], scale: [1, 1, 0.35] }, 8);
      return s;
    },
  },
  gingerHouse: {
    height: 1.6,
    shape() {
      const s = new Shape();
      const ginger = '#c97f42';
      s.box(1.0, 0.08, 0.82, WHITE, {}, 0.03).box(0.8, 0.72, 0.64, ginger, { at: [0, 0.08, -0.03] }, 0.03);
      plate(s, [[-0.4, 0], [0.4, 0], [0, 0.42]], 0.6, ginger, [0, 0.8, -0.33]);
      // 糖霜屋頂和垂下來的冰柱
      for (const side of [-1, 1]) {
        s.box(0.66, 0.07, 0.8, WHITE, { at: [side * 0.24, 0.975, -0.03], rot: [0, 0, side * -0.81] }, 0.03);
        for (let i = 0; i < 6; i++) { const t = i / 5; s.ball(0.045, 0.05, 0.035, WHITE, { at: [side * (0.06 + t * 0.39), 1.17 - t * 0.41, 0.36] }, 8); }
        for (let i = 0; i < 4; i++) s.ball(0.042, 0.042, 0.03, ['#ff5c7a', '#5fc96a', '#ffb52e', '#4fb4ea'][i]!, { at: [side * (0.13 + i * 0.1), 1.145 - i * 0.105, 0.2 - (i % 2) * 0.22] }, 8);
        s.tube(0.035, 0.035, 0.7, WHITE, { at: [side * 0.4, 0.08, 0.29] }, 10);
        for (let i = 0; i < 6; i++) s.tube(0.038, 0.038, 0.045, '#e8455f', { at: [side * 0.4, 0.12 + i * 0.115, 0.29], rot: [0.25, 0, 0.2] }, 10);
      }
      // 大門是烤箱門，兩扇小窗
      s.box(0.36, 0.42, 0.04, '#8a4a2a', { at: [0, 0.12, 0.29] }, 0.03).ring(0.18, 0.022, WHITE, { at: [0, 0.53, 0.305] }, Math.PI).tube(0.17, 0.17, 0.035, '#8a4a2a', { at: [0, 0.53, 0.28], rot: FRONT }, 20).box(0.24, 0.035, 0.04, GOLD, { at: [0, 0.49, 0.325] }, 0.012);
      for (const x of [-0.27, 0.27]) s.box(0.13, 0.15, 0.03, '#4a2412', { at: [x, 0.42, 0.285] }, 0.01).box(0.16, 0.03, 0.05, WHITE, { at: [x, 0.39, 0.295] }, 0.01);
      s.ball(0.055, 0.055, 0.03, '#ff5c7a', { at: [0, 0.94, 0.285] }, 12).ring(0.06, 0.013, WHITE, { at: [0, 0.94, 0.29] });
      // 拐杖糖煙囪
      s.box(0.15, 0.36, 0.15, '#b56f38', { at: [0.27, 1.0, -0.14] }, 0.02).ball(0.1, 0.045, 0.1, WHITE, { at: [0.27, 1.37, -0.14] }, 10);
      return s.ball(0.07, 0.07, 0.07, '#8ed66a', { at: [-0.42, 0.14, 0.36] }, 9).ball(0.06, 0.06, 0.06, '#ff9fc4', { at: [0.43, 0.13, 0.38] }, 9);
    },
    part: () => ({ shape: new Shape(), pivot: [0, 0, 0], motion: 'none' }),
    glow() {
      const s = new Shape().box(0.24, 0.26, 0.012, WHITE, { at: [0, 0.18, 0.313] }, 0.005).tube(0.115, 0.115, 0.012, WHITE, { at: [0, 0.55, 0.313], rot: FRONT }, 16);
      for (const x of [-0.27, 0.27]) for (const [dx, dy] of [[-0.03, 0.02], [0.03, 0.02], [-0.03, 0.082], [0.03, 0.082]] as const) s.box(0.045, 0.05, 0.01, WHITE, { at: [x + dx, 0.42 + dy, 0.3] }, 0);
      return s;
    },
  },

  // ---------- 蒸籠 ----------
  pagoda: {
    height: 1.5,
    shape() {
      const s = new Shape();
      stove(s, 0.92);
      for (let i = 0; i < 3; i++) {
        const y = 0.65 + i * 0.2;
        const w = 0.27 - i * 0.035;
        s.tube(w, w, 0.14, i % 2 ? '#f0cb84' : '#e8bd70', { at: [0, y, 0] }, 8);
        around(8, (a) => s.box(0.024, 0.14, 0.02, '#d9483b', { at: [Math.sin(a) * w * 0.985, y, Math.cos(a) * w * 0.985], rot: [0, a, 0] }, 0));
        if (i === 2) continue;
        // 翹起來的屋簷
        s.tube(w - 0.03, w + 0.1, 0.07, '#3f9a7a', { at: [0, y + 0.135, 0] }, 8).ring(w + 0.09, 0.012, GOLD, { at: [0, y + 0.138, 0], rot: FLAT });
        around(8, (a) => s.ball(0.022, 0.034, 0.022, GOLD, { at: [Math.sin(a + 0.393) * (w + 0.1), y + 0.165, Math.cos(a + 0.393) * (w + 0.1)] }, 7));
      }
      return s;
    },
    part() {
      const s = new Shape().tube(0.05, 0.3, 0.17, '#3f9a7a', {}, 8).ring(0.292, 0.012, GOLD, { rot: FLAT }).tube(0.03, 0.045, 0.05, GOLD, { at: [0, 0.16, 0] }, 9);
      around(8, (a) => s.ball(0.022, 0.034, 0.022, GOLD, { at: [Math.sin(a + 0.393) * 0.3, 0.025, Math.cos(a + 0.393) * 0.3] }, 7));
      return { shape: s.ball(0.045, 0.045, 0.045, '#d9483b', { at: [0, 0.24, 0] }, 10).tube(0, 0.02, 0.07, GOLD, { at: [0, 0.275, 0] }, 7), pivot: [0, 1.19, 0], motion: 'bob' };
    },
  },
  tortoise: {
    height: 1.2,
    shape() {
      const s = new Shape();
      const skin = '#9bd66a';
      s.box(1.0, 0.1, 0.8, '#e8d2a0', {}, 0.04).box(0.9, 0.03, 0.7, '#7cc76a', { at: [0, 0.1, 0] }, 0.012);
      for (const [x, z] of [[-0.24, 0.2], [0.26, 0.2], [-0.24, -0.22], [0.26, -0.22]] as const) s.tube(0.1, 0.11, 0.2, skin, { at: [x, 0.13, z] }, 12).ball(0.03, 0.022, 0.02, '#fff4d0', { at: [x - 0.03, 0.15, z + 0.1] }, 6).ball(0.03, 0.022, 0.02, '#fff4d0', { at: [x + 0.03, 0.15, z + 0.1] }, 6);
      s.ball(0.38, 0.12, 0.33, '#ffe9a8', { at: [0.02, 0.36, 0] }, 20);
      // 頭從左邊伸出來
      s.tube(0.08, 0.09, 0.22, skin, { at: [-0.3, 0.36, 0.06], rot: [0, 0, 0.75] }, 11).ball(0.14, 0.125, 0.13, skin, { at: [-0.43, 0.6, 0.08] }, 16);
      s.ball(0.022, 0.028, 0.014, INK, { at: [-0.47, 0.635, 0.198], rot: [0, -0.3, 0] }, 9).ball(0.022, 0.028, 0.014, INK, { at: [-0.375, 0.635, 0.196], rot: [0, 0.3, 0] }, 9).ball(0.028, 0.017, 0.01, '#ff9fae', { at: [-0.34, 0.59, 0.176], rot: [0, 0.6, 0] }, 7).ring(0.02, 0.006, INK, { at: [-0.425, 0.585, 0.206], rot: [0, 0, Math.PI] }, Math.PI);
      s.tube(0.012, 0.045, 0.12, skin, { at: [0.38, 0.3, -0.04], rot: [0, 0, -1.2] }, 8);
      // 背上兩層蒸籠
      for (let i = 0; i < 2; i++) s.tube(0.33, 0.33, 0.15, i ? '#e8c27a' : '#dcb064', { at: [0.04, 0.42 + i * 0.16, 0], scale: [1, 1, 0.94] }, 24).add(new THREE.TorusGeometry(0.332, 0.014, 7, 28), '#b88a46', { at: [0.04, 0.5 + i * 0.16, 0], rot: FLAT, scale: [1, 0.94, 1] });
      return s;
    },
    part() {
      const s = new Shape().ball(0.345, 0.24, 0.32, '#4fa85a', {}, 22).add(new THREE.TorusGeometry(0.34, 0.03, 8, 28), '#8a6a3a', { at: [0, 0.01, 0], rot: FLAT, scale: [1, 0.94, 1] });
      s.tube(0.09, 0.1, 0.02, '#a6dc7a', { at: [0, 0.225, 0] }, 6);
      around(6, (a) => s.tube(0.065, 0.075, 0.02, '#7cc76a', { at: [Math.sin(a) * 0.2, 0.183, Math.cos(a) * 0.186], rot: [Math.cos(a) * 0.48, 0, Math.sin(a) * -0.48] }, 6));
      return { shape: s.ball(0.035, 0.035, 0.035, GOLD, { at: [0, 0.265, 0] }, 9), pivot: [0.04, 0.745, 0], motion: 'bob' };
    },
  },
  bunFace: {
    height: 1.35,
    shape() {
      const s = new Shape();
      stove(s, 0.92);
      s.tube(0.34, 0.34, 0.17, '#e8c27a', { at: [0, 0.65, 0] }, 26).ring(0.342, 0.016, '#b88a46', { at: [0, 0.74, 0], rot: FLAT }).tube(0.31, 0.31, 0.012, '#fff4e0', { at: [0, 0.815, 0] }, 24);
      around(16, (a) => s.box(0.02, 0.17, 0.012, '#c99a52', { at: [Math.sin(a) * 0.342, 0.65, Math.cos(a) * 0.342], rot: [0, a, 0] }, 0));
      // 旁邊的小籠包和醬油碟
      s.ball(0.07, 0.055, 0.07, '#fffaf0', { at: [0.37, 0.68, 0.22] }, 10).ball(0.018, 0.02, 0.018, '#f0dfc4', { at: [0.37, 0.735, 0.22] }, 7);
      return s.tube(0.075, 0.055, 0.025, WHITE, { at: [-0.36, 0.63, 0.27] }, 14).tube(0.06, 0.06, 0.005, '#5a2a1a', { at: [-0.36, 0.652, 0.27] }, 12);
    },
    part() {
      const s = new Shape().ball(0.29, 0.23, 0.28, '#fffaf2', {}, 24);
      // 頂端捏起來的皺摺
      around(9, (a) => s.ball(0.04, 0.12, 0.05, '#fff1de', { at: [Math.sin(a) * 0.1, 0.17, Math.cos(a) * 0.1], rot: [Math.cos(a) * 0.75, a * 0, Math.sin(a) * -0.75] }, 9));
      s.ball(0.05, 0.04, 0.05, '#ffe4c4', { at: [0, 0.25, 0] }, 9);
      for (const side of [-1, 1]) s.ring(0.034, 0.011, INK, { at: [side * 0.1, 0.01, 0.268], rot: [0, side * 0.3, 0] }, Math.PI).ball(0.042, 0.026, 0.014, '#ff9fae', { at: [side * 0.165, -0.05, 0.225], rot: [0, side * 0.6, 0] }, 9);
      return { shape: s.ring(0.028, 0.01, '#d9483b', { at: [0, -0.04, 0.277], rot: [0, 0, Math.PI] }, Math.PI), pivot: [0, 0.985, 0], motion: 'bob' };
    },
  },

  // ---------- 炸鍋 ----------
  pirateShip: {
    height: 1.55,
    shape() {
      const s = new Shape();
      s.box(1.02, 0.12, 0.8, '#3f9fd8', {}, 0.04);
      for (let i = 0; i < 6; i++) s.ball(0.1, 0.05, 0.06, i % 2 ? '#8fd4f2' : '#d6f2ff', { at: [-0.42 + i * 0.17, 0.13, 0.35] }, 9);
      // 船身：一層一層往外張
      for (let i = 0; i < 5; i++) { const w = 0.62 + i * 0.075; s.box(w, 0.1, 0.42 + i * 0.05, i % 2 ? '#b56f38' : '#9a5a2c', { at: [0, 0.12 + i * 0.095, 0] }, 0.03); }
      s.box(0.2, 0.14, 0.62, '#b56f38', { at: [0.42, 0.56, 0] }, 0.03).tube(0.07, 0.09, 0.24, '#9a5a2c', { at: [-0.4, 0.52, 0], rot: [0, 0, 0.9] }, 9).ball(0.05, 0.05, 0.05, GOLD, { at: [-0.61, 0.68, 0] }, 9);
      // 船艙裡的熱油
      s.box(0.64, 0.05, 0.46, '#5a3218', { at: [-0.04, 0.58, 0] }, 0.02).box(0.58, 0.02, 0.4, OIL, { at: [-0.04, 0.615, 0] }, 0.01);
      for (const x of [-0.22, 0, 0.22]) s.tube(0.055, 0.055, 0.03, GOLD, { at: [x, 0.42, 0.29], rot: FRONT }, 12).tube(0.035, 0.035, 0.035, INK, { at: [x, 0.42, 0.29], rot: FRONT }, 10);
      // 桅杆、骷髏旗和帆
      s.tube(0.024, 0.03, 0.92, DARK_WOOD, { at: [0.3, 0.6, -0.16] }, 9).box(0.02, 0.02, 0.5, DARK_WOOD, { at: [0.3, 1.12, -0.05] }, 0);
      s.box(0.6, 0.022, 0.022, DARK_WOOD, { at: [0.06, 1.34, -0.16] }, 0);
      plate(s, [[0, 0], [0.5, 0], [0.46, 0.4], [0.04, 0.4]], 0.02, '#fff4e0', [-0.19, 0.92, -0.17]);
      s.ball(0.085, 0.078, 0.02, INK, { at: [0.06, 1.15, -0.145] }, 14).box(0.09, 0.05, 0.03, INK, { at: [0.06, 1.05, -0.16] }, 0.01);
      for (const side of [-1, 1]) s.ball(0.022, 0.025, 0.012, '#fff4e0', { at: [0.06 + side * 0.034, 1.15, -0.125] }, 8).tube(0.012, 0.012, 0.26, INK, { at: [0.06 - side * 0.1, 0.98, -0.146], rot: [0, 0, side * -0.9] }, 6);
      return plate(s, [[0, 0], [0.18, 0.05], [0, 0.1]], 0.012, '#e8453c', [0.3, 1.42, -0.16]);
    },
    part() {
      const s = new Shape();
      for (const x of [-0.2, 0.1]) {
        s.box(0.22, 0.09, 0.3, STEEL, { at: [x, 0, 0] }, 0.02).ring(0.11, 0.012, GOLD, { at: [x, 0.09, 0], rot: [0, 0, 0] }, Math.PI);
        for (let i = 0; i < 4; i++) s.ring(0.04, 0.018, '#e8a24a', { at: [x - 0.04 + (i % 2) * 0.09, 0.1, -0.07 + Math.floor(i / 2) * 0.14], rot: [1.3, 0, i] });
      }
      return { shape: s, pivot: [-0.02, 0.62, 0.02], motion: 'bob' };
    },
  },
  crocodile: {
    height: 1.35,
    shape() {
      const s = new Shape();
      const green = '#5fb85a';
      const dark = '#3f9447';
      s.box(1.0, 0.1, 0.8, '#6fc3e0', {}, 0.05).ball(0.12, 0.02, 0.09, '#8fd66e', { at: [0.36, 0.11, 0.3] }, 10).ball(0.035, 0.03, 0.035, '#ff9fc4', { at: [0.37, 0.14, 0.3] }, 8);
      // 下顎是油鍋，身體在後面
      s.box(0.84, 0.42, 0.62, green, { at: [0, 0.14, 0.03] }, 0.14).box(0.86, 0.1, 0.64, '#c9ec9a', { at: [0, 0.18, 0.03] }, 0.05).box(0.7, 0.03, 0.48, '#ff8a8a', { at: [0, 0.545, 0.06] }, 0.01).box(0.6, 0.02, 0.38, OIL, { at: [0, 0.57, 0.07] }, 0.01);
      for (let i = 0; i < 6; i++) s.tube(0, 0.036, 0.1, WHITE, { at: [-0.33 + i * 0.132, 0.55, 0.3] }, 6);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) s.tube(0, 0.036, 0.1, WHITE, { at: [side * 0.385, 0.55, 0.16 - i * 0.15] }, 6);
        s.ball(0.12, 0.08, 0.13, green, { at: [side * 0.4, 0.14, 0.26] }, 11);
        for (let i = -1; i <= 1; i++) s.tube(0, 0.02, 0.05, WHITE, { at: [side * 0.4 + i * 0.05, 0.13, 0.37], rot: [1.4, 0, 0] }, 5);
      }
      // 往後掀開的上顎、牙齒、鼻孔和大眼睛
      const jaw = new Shape().box(0.82, 0.6, 0.16, green, {}, 0.07).box(0.66, 0.5, 0.03, '#ff8a8a', { at: [0, 0.03, 0.08] }, 0.01);
      for (let i = 0; i < 6; i++) jaw.tube(0, 0.034, 0.1, WHITE, { at: [-0.31 + i * 0.124, 0.56, 0.06], rot: [Math.PI / 2, 0, 0] }, 6);
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) jaw.tube(0, 0.034, 0.1, WHITE, { at: [side * 0.355, 0.12 + i * 0.15, 0.06], rot: [Math.PI / 2, 0, 0] }, 6);
      s.put(jaw, { at: [0, 0.5, -0.3], rot: [-0.2, 0, 0] });
      for (const side of [-1, 1]) s.ball(0.11, 0.12, 0.1, green, { at: [side * 0.22, 1.12, -0.4] }, 14).ball(0.075, 0.085, 0.04, '#fff6c0', { at: [side * 0.22, 1.13, -0.32] }, 12).ball(0.03, 0.055, 0.02, INK, { at: [side * 0.21, 1.13, -0.282] }, 9);
      for (let i = 0; i < 4; i++) s.tube(0, 0.05, 0.09, dark, { at: [-0.21 + i * 0.14, 1.08, -0.45], rot: [-0.5, 0, 0] }, 5);
      return s;
    },
    part() {
      const s = new Shape();
      for (const x of [-0.16, 0.16]) s.box(0.24, 0.09, 0.28, STEEL, { at: [x, 0, 0] }, 0.02).tube(0.014, 0.014, 0.3, INK, { at: [x, 0.06, 0.12], rot: [0.95, 0, 0] }, 7).tube(0.028, 0.028, 0.1, '#ff5c5c', { at: [x, 0.19, 0.3], rot: [0.95, 0, 0] }, 9).ball(0.06, 0.03, 0.06, '#e8a24a', { at: [x, 0.1, -0.03] }, 9);
      return { shape: s, pivot: [0, 0.565, 0.07], motion: 'bob' };
    },
  },
  bathtub: {
    height: 1.35,
    shape() {
      const s = new Shape();
      for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++) s.box(0.165, 0.05, 0.158, (x + z) % 2 ? '#bfe8f2' : WHITE, { at: [-0.415 + x * 0.166, 0, -0.32 + z * 0.16] }, 0.005);
      // 金色的貓腳
      for (const [x, z] of [[-0.29, 0.2], [0.29, 0.2], [-0.29, -0.2], [0.29, -0.2]] as const) s.tube(0.05, 0.03, 0.18, GOLD, { at: [x, 0.07, z] }, 9).ball(0.06, 0.035, 0.07, GOLD, { at: [x, 0.08, z + 0.02] }, 9);
      const tub: [number, number][] = [[0.001, 0.2], [0.24, 0.21], [0.33, 0.3], [0.37, 0.5], [0.385, 0.68]];
      lathe(s, tub, '#ff9fc4', [0, 0, 0], [1.24, 1, 0.92], 26);
      s.add(new THREE.TorusGeometry(0.39, 0.036, 9, 32), WHITE, { at: [0, 0.69, 0], rot: FLAT, scale: [1.24, 0.92, 1] }).tube(0.37, 0.37, 0.012, OIL, { at: [0, 0.655, 0], scale: [1.24, 1, 0.92] }, 28);
      // 水龍頭、蓮蓬頭和掛著的炸籃
      s.tube(0.022, 0.022, 0.78, GOLD, { at: [0.4, 0.6, -0.26] }, 9).ring(0.13, 0.02, GOLD, { at: [0.27, 1.38, -0.26] }, Math.PI).tube(0.1, 0.045, 0.06, GOLD, { at: [0.14, 1.31, -0.26] }, 14);
      for (const x of [0.33, 0.47]) s.ball(0.034, 0.034, 0.034, WHITE, { at: [x, 0.82, -0.23] }, 9);
      for (let i = 0; i < 7; i++) s.ball(0.05 - (i % 3) * 0.01, 0.045 - (i % 3) * 0.01, 0.05 - (i % 3) * 0.01, i % 2 ? '#fff4c8' : '#ffe58a', { at: [-0.43 + (i % 4) * 0.055, 0.7 + (i % 2) * 0.03, 0.17 - Math.floor(i / 2) * 0.09] }, 9);
      return s.box(0.2, 0.22, 0.02, '#5cc0e8', { at: [0.1, 0.48, 0.355], rot: [-0.12, 0, 0] }, 0.005).box(0.2, 0.03, 0.024, WHITE, { at: [0.1, 0.52, 0.357], rot: [-0.12, 0, 0] }, 0);
    },
    part() {
      const s = new Shape();
      for (const [x, z, color, r] of [[-0.12, 0.05, '#ff8fb0', 0.2], [0.13, 0.12, '#8a4f2a', 1.2], [0.08, -0.14, '#fff0c9', 2.4], [0.3, -0.03, '#ff8fb0', 0.8], [-0.2, -0.13, '#8a4f2a', 3]] as const) {
        s.ring(0.062, 0.032, '#e8a24a', { at: [x, 0, z], rot: [Math.PI / 2 + 0.12, 0, r] }).ring(0.062, 0.027, color, { at: [x, 0.013, z], rot: [Math.PI / 2 + 0.12, 0, r] });
      }
      return { shape: s, pivot: [0, 0.68, 0], motion: 'bob' };
    },
  },
};

/** 這種機器現在的模型；沒換造型就是原本的 */
export function machineModel(machine: MachineId, gears: Gears | undefined): MachineModel {
  const id = gears?.[machine];
  if (id) return MODELS[id];
  return { shape: () => machineShape(machine), part: () => machinePart(machine), ...(machine === 'oven' && { glow: ovenGlow }), height: MACHINE_HEIGHT[machine] };
}
