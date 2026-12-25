// 廚房的機器：每台都是不同的外形。原點在地上、機器底部中心，正面朝 +z（鏡頭那邊），寬約 1 公尺。
import type { MachineId } from '../kitchen.ts';
import { Shape } from './shape.ts';

const STEEL = '#d9e2ea';
const STEEL_DARK = '#9aa8b6';
const WOOD = '#c98a52';
const BLACK = '#3a3340';
const WHITE = '#ffffff';

/** 機器底下的檯子：櫃子、門片和把手 */
export function cabinet(s: Shape, w: number, h: number, body: string, top: string, doors = 2): void {
  s.box(w, 0.08, 0.78, BLACK, {}, 0.02).box(w, h - 0.08, 0.82, body, { at: [0, 0.06, 0] }, 0.05).box(w + 0.06, 0.06, 0.9, top, { at: [0, h - 0.02, 0] }, 0.03);
  for (let i = 0; i < doors; i++) {
    const x = (i - (doors - 1) / 2) * (w / doors);
    s.box(w / doors - 0.08, h - 0.28, 0.03, top, { at: [x, 0.16, 0.41] }, 0.03).box(0.12, 0.03, 0.03, STEEL_DARK, { at: [x, h - 0.24, 0.44] }, 0.01);
  }
}

function roaster(): Shape {
  const s = new Shape();
  cabinet(s, 0.95, 0.55, '#e2643f', '#ffe0b3');
  // 橫躺的滾筒、上面的漏斗、前面的冷卻盤
  s.tube(0.12, 0.12, 0.08, BLACK, { at: [0.34, 0.85, -0.05], rot: [0, 0, -Math.PI / 2] }, 16)
    .box(0.08, 0.3, 0.3, '#b8562f', { at: [-0.35, 0.7, -0.05] }, 0.02)
    .tube(0.2, 0.05, 0.25, STEEL, { at: [-0.05, 1.08, -0.1] }, 16)
    .tube(0.05, 0.05, 0.1, STEEL_DARK, { at: [-0.05, 1.0, -0.1] }, 10)
    .tube(0.26, 0.24, 0.07, STEEL_DARK, { at: [0.12, 0.55, 0.22] }, 20)
    .box(0.04, 0.45, 0.04, BLACK, { at: [0.38, 0.55, -0.32] }, 0.01)
    .tube(0.07, 0.07, 0.35, STEEL_DARK, { at: [0.38, 0.95, -0.32] }, 10);
  for (let i = 0; i < 10; i++) s.ball(0.03, 0.02, 0.03, '#6b3a1e', { at: [0.12 + Math.cos(i * 2.4) * 0.15 * ((i % 3) / 3 + 0.3), 0.62, 0.22 + Math.sin(i * 2.4) * 0.15 * ((i % 3) / 3 + 0.3)] }, 6);
  return s;
}

function grinder(): Shape {
  const s = new Shape();
  // 木頭小桌，上面一台高高的磨豆機，旁邊放一袋豆子
  s.box(0.85, 0.06, 0.7, WOOD, { at: [0, 0.7, 0] }, 0.02);
  for (const [x, z] of [[-0.36, -0.28], [0.36, -0.28], [-0.36, 0.28], [0.36, 0.28]] as const) s.box(0.06, 0.7, 0.06, '#a66b3a', { at: [x, 0, z] }, 0.01);
  s.box(0.75, 0.04, 0.6, '#a66b3a', { at: [0, 0.2, 0] }, 0.01)
    .box(0.3, 0.32, 0.32, '#2fb7a5', { at: [-0.12, 0.76, -0.05] }, 0.06)
    .box(0.18, 0.04, 0.2, STEEL_DARK, { at: [-0.12, 0.76, 0.18] }, 0.01)
    .tube(0.05, 0.08, 0.1, STEEL, { at: [-0.12, 0.98, 0.14], rot: [Math.PI / 2, 0, 0] }, 12)

    .tube(0.06, 0.05, 0.09, WHITE, { at: [-0.12, 0.8, 0.2] }, 12)
    .box(0.24, 0.32, 0.18, '#d9b98a', { at: [0.26, 0.76, 0] }, 0.06)
    .ball(0.1, 0.05, 0.07, '#6b3a1e', { at: [0.26, 1.08, 0] }, 8);
  return s;
}

/** 低矮的爐台，上面有一圈爐火 */
export function stove(s: Shape, w: number): void {
  cabinet(s, w, 0.62, STEEL, STEEL_DARK, 1);
  s.ring(0.17, 0.025, BLACK, { at: [0, 0.65, -0.02], rot: [Math.PI / 2, 0, 0] });
  for (const x of [-0.2, 0, 0.2]) s.ball(0.035, 0.035, 0.02, '#ff5c5c', { at: [x, 0.42, 0.45] }, 8);
}

/** 等著接茶的玻璃杯：金色的杯架，裡面的茶在煮的時候才畫 */
export function teaGlass(s: Shape, x: number, y: number, z: number): Shape {
  s.tube(0.075, 0.06, 0.015, '#fffaf0', { at: [x, y, z] }, 16).tube(0.05, 0.05, 0.012, '#ffb52e', { at: [x, y + 0.013, z] }, 14);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) s.box(0.009, 0.16, 0.009, '#ffb52e', { at: [x + dx * 0.036, y + 0.015, z + dz * 0.036] }, 0);
  return s
    .ring(0.052, 0.007, '#ffb52e', { at: [x, y + 0.175, z], rot: [Math.PI / 2, 0, 0] })
    .ring(0.052, 0.006, '#ffb52e', { at: [x, y + 0.09, z], rot: [Math.PI / 2, 0, 0] })
    .ring(0.035, 0.008, '#ffb52e', { at: [x + 0.082, y + 0.1, z] });
}

function kettle(): Shape {
  const s = new Shape();
  stove(s, 0.9);
  // 圓滾滾的大茶壺，加上兩罐茶葉
  s.ball(0.26, 0.22, 0.26, '#f6f0e6', { at: [-0.05, 0.88, -0.02] }, 18)
    .tube(0.04, 0.07, 0.3, '#f6f0e6', { at: [0.2, 0.82, -0.02], rot: [0, 0, -0.95] }, 10)
    .ring(0.14, 0.025, '#ffb52e', { at: [-0.05, 1.1, -0.02], rot: [0, 0, 0] }, Math.PI)
    .ring(0.26, 0.018, '#ff7fa5', { at: [-0.05, 0.86, -0.02], rot: [Math.PI / 2, 0, 0] });
  teaGlass(s, 0.4, 0.63, 0.06);
  for (const [x, c] of [[0.32, '#3fae6a'], [0.42, '#ff7fa5']] as const) s.tube(0.06, 0.06, 0.2, c, { at: [x, 0.62, -0.28] }, 12).tube(0.065, 0.065, 0.04, '#ffd23f', { at: [x, 0.82, -0.28] }, 12);
  return s;
}

function pot(): Shape {
  const s = new Shape();
  stove(s, 0.9);
  // 又寬又深的湯鍋，鍋蓋斜靠、湯勺插在裡面
  s.tube(0.3, 0.27, 0.36, STEEL, { at: [0, 0.64, -0.02] }, 22)
    .tube(0.27, 0.27, 0.02, '#8a5a38', { at: [0, 0.96, -0.02] }, 22)
    .ring(0.06, 0.02, STEEL_DARK, { at: [-0.32, 0.9, -0.02], rot: [0, Math.PI / 2, 0] })
    .ring(0.06, 0.02, STEEL_DARK, { at: [0.32, 0.9, -0.02], rot: [0, Math.PI / 2, 0] })
    .tube(0.3, 0.3, 0.03, STEEL_DARK, { at: [0.38, 0.62, -0.3], rot: [0.2, 0, 1.3] }, 22);
  return s;
}

function mixer(): Shape {
  const s = new Shape();
  cabinet(s, 0.95, 0.8, '#ffd9e6', WHITE);
  // 立式攪拌機：底座、直立的柱子、往前伸的機頭和攪拌缸；旁邊一袋麵粉
  s.box(0.3, 0.08, 0.38, '#ff6f91', { at: [-0.15, 0.82, -0.05] }, 0.03)
    .box(0.13, 0.42, 0.14, '#ff6f91', { at: [-0.15, 0.88, -0.2] }, 0.05)
    .box(0.17, 0.15, 0.4, '#ff6f91', { at: [-0.15, 1.24, -0.06] }, 0.06)
    .tube(0.15, 0.1, 0.2, STEEL, { at: [-0.15, 0.89, 0.04] }, 18)

    .box(0.28, 0.36, 0.2, '#fff6e0', { at: [0.25, 0.82, -0.1] }, 0.08)
    .box(0.29, 0.07, 0.21, '#ffb52e', { at: [0.25, 0.97, -0.1] }, 0.03)
    .ball(0.05, 0.03, 0.05, WHITE, { at: [0.25, 1.2, -0.1] }, 8);
  for (let i = 0; i < 3; i++) s.ball(0.04, 0.035, 0.04, '#fff0c9', { at: [0.18 + i * 0.09, 0.84, 0.24] }, 8);
  return s;
}

function oven(): Shape {
  const s = new Shape();
  // 高高的方形烤箱：兩層門、玻璃窗、旋鈕和上面的排氣管
  s.box(1.0, 0.12, 0.8, BLACK, {}, 0.02)
    .box(1.0, 1.08, 0.82, '#ff9f43', { at: [0, 0.1, 0] }, 0.08)
    .box(1.04, 0.08, 0.86, '#ffe0b3', { at: [0, 1.16, 0] }, 0.03);
  for (const y of [0.22, 0.68]) {
    s.box(0.74, 0.38, 0.04, '#ffe0b3', { at: [-0.08, y, 0.41] }, 0.04).box(0.56, 0.22, 0.03, '#4a2412', { at: [-0.08, y + 0.08, 0.43] }, 0.03).box(0.5, 0.04, 0.04, STEEL, { at: [-0.08, y + 0.32, 0.45] }, 0.015);
  }
  for (const y of [0.36, 0.56, 0.82, 1.0]) s.tube(0.05, 0.05, 0.05, WHITE, { at: [0.39, y, 0.43], rot: [Math.PI / 2, 0, 0] }, 12);
  s.tube(0.08, 0.08, 0.3, STEEL_DARK, { at: [0.3, 1.22, -0.25] }, 12).tube(0.1, 0.1, 0.05, STEEL_DARK, { at: [0.3, 1.5, -0.25] }, 12);
  return s;
}

/** 烤箱窗戶裡的火光（用發光材質） */
export function ovenGlow(): Shape {
  const s = new Shape();
  for (const y of [0.22, 0.68]) s.box(0.5, 0.17, 0.01, WHITE, { at: [-0.08, y + 0.105, 0.445] }, 0.01);
  return s;
}

function steamer(): Shape {
  const s = new Shape();
  stove(s, 0.9);
  // 三層竹蒸籠疊起來，上面是圓頂蓋子
  for (let i = 0; i < 3; i++) {
    const y = 0.66 + i * 0.15;
    s.tube(0.27, 0.27, 0.14, i % 2 ? '#e8c27a' : '#dcb064', { at: [-0.03, y, -0.02] }, 22).ring(0.272, 0.014, '#b88a46', { at: [-0.03, y + 0.07, -0.02], rot: [Math.PI / 2, 0, 0] });
  }
  return s;
}

function fryer(): Shape {
  const s = new Shape();
  cabinet(s, 0.95, 0.82, STEEL, STEEL_DARK);
  // 兩格方形油槽，各插一個炸籃，把手翹起來
  for (const x of [-0.22, 0.22]) {
    s.box(0.36, 0.06, 0.5, BLACK, { at: [x, 0.82, -0.02] }, 0.02).box(0.3, 0.02, 0.44, '#ffcf4d', { at: [x, 0.86, -0.02] }, 0.01);
  }
  s.box(0.95, 0.3, 0.06, STEEL_DARK, { at: [0, 0.82, -0.4] }, 0.02);
  return s;
}

const BUILD: Record<MachineId, () => Shape> = { roaster, grinder, kettle, pot, mixer, oven, steamer, fryer };

/** 做東西時會動的零件：轉、晃、上下跳。pivot 是零件在機器裡的位置，零件本身以原點為中心。 */
export type Motion = 'spinX' | 'spinY' | 'spinZ' | 'shake' | 'bob' | 'none';

export interface MachinePart {
  shape: Shape;
  pivot: [number, number, number];
  motion: Motion;
}

/** 會冒蒸氣的機器（做的時候冒白煙） */
export const STEAMY: Record<MachineId, boolean> = { roaster: false, grinder: false, kettle: true, pot: true, mixer: false, oven: false, steamer: true, fryer: true };

const PARTS: Record<MachineId, () => MachinePart> = {
  roaster: () => {
    // 橫躺的滾筒，上面有幾條凸起的肋條，轉起來才看得出來
    const s = new Shape()
      .tube(0.24, 0.24, 0.62, '#b8562f', { at: [-0.31, 0, 0], rot: [0, 0, -Math.PI / 2] }, 20)
      .tube(0.2, 0.2, 0.64, '#ffb84d', { at: [-0.32, 0, 0], rot: [0, 0, -Math.PI / 2] }, 20);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      s.box(0.56, 0.05, 0.05, '#7a3418', { at: [0, Math.cos(a) * 0.235 - 0.025, Math.sin(a) * 0.235], rot: [a, 0, 0] }, 0.01);
    }
    return { shape: s, pivot: [0, 0.85, -0.05], motion: 'spinX' };
  },
  grinder: () => ({
    shape: new Shape()
      .tube(0.2, 0.08, 0.34, '#e7f7ff', {}, 18)
      .tube(0.205, 0.205, 0.04, '#2fb7a5', { at: [0, 0.34, 0] }, 18)
      .tube(0.12, 0.06, 0.15, '#6b3a1e', { at: [0, 0.04, 0] }, 14),
    pivot: [-0.12, 1.08, -0.05],
    motion: 'shake',
  }),
  kettle: () => ({
    shape: new Shape().tube(0.08, 0.1, 0.04, '#ffb52e', {}, 14).ball(0.035, 0.035, 0.035, '#ffb52e', { at: [0, 0.06, 0] }, 8),
    pivot: [-0.05, 1.08, -0.02],
    motion: 'bob',
  }),
  pot: () => {
    const s = new Shape().tube(0.018, 0.018, 0.55, WOOD, { at: [0.08, -0.08, 0.07], rot: [0.3, 0, -0.35] }, 8);
    for (let i = 0; i < 9; i++) s.ball(0.035, 0.03, 0.035, '#2d1710', { at: [Math.cos(i * 2.1) * 0.17, 0, Math.sin(i * 2.1) * 0.17] }, 7);
    return { shape: s, pivot: [0, 0.98, -0.02], motion: 'spinY' };
  },
  mixer: () => ({
    shape: new Shape()
      .tube(0.015, 0.015, 0.14, STEEL_DARK, {}, 8)
      .ball(0.05, 0.06, 0.05, STEEL_DARK, { at: [0, -0.05, 0] }, 8)
      .box(0.11, 0.012, 0.012, STEEL, { at: [0, -0.06, 0] }, 0)
      .box(0.012, 0.012, 0.11, STEEL, { at: [0, -0.06, 0] }, 0),
    pivot: [-0.15, 1.1, 0.06],
    motion: 'spinY',
  }),
  oven: () => ({ shape: new Shape(), pivot: [0, 0, 0], motion: 'none' }),
  steamer: () => ({
    shape: new Shape().ball(0.27, 0.13, 0.27, '#e8c27a', {}, 18).ball(0.05, 0.04, 0.05, '#b88a46', { at: [0, 0.13, 0] }, 8),
    pivot: [-0.03, 1.11, -0.02],
    motion: 'bob',
  }),
  fryer: () => {
    const s = new Shape();
    for (const x of [-0.22, 0.22]) {
      s.box(0.26, 0.1, 0.34, '#c9d3dd', { at: [x, 0, -0.03] }, 0.02)
        .tube(0.016, 0.016, 0.3, BLACK, { at: [x, 0.06, 0.12], rot: [0.9, 0, 0] }, 8)
        .tube(0.03, 0.03, 0.12, '#ff5c5c', { at: [x, 0.23, 0.33], rot: [0.9, 0, 0] }, 10);
    }
    return { shape: s, pivot: [0, 0.84, -0.02], motion: 'bob' };
  },
};

export const machinePart = (id: MachineId): MachinePart => PARTS[id]();

export const machineShape = (id: MachineId): Shape => BUILD[id]();

/** 機器放大多少擺進廚房 */
export const MACHINE_SCALE = 1.18;

/** 機器的高度（放大前），用來放頭上的泡泡和點擊範圍 */
export const MACHINE_HEIGHT: Record<MachineId, number> = { roaster: 1.15, grinder: 1.45, kettle: 1.15, pot: 1.0, mixer: 1.4, oven: 1.55, steamer: 1.28, fryer: 1.15 };
