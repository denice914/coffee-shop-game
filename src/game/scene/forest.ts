// 「森林樹屋」家具的模型。中心在原點、正面朝 +z；會發光的零件放進 glow。
import * as THREE from 'three';
import type { ForestKind } from '../furniture.ts';
import { mushroom } from './decor-forest.ts';
import { GOLD, WHITE, disc, heart, ring, star, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape, type Vec } from './shape.ts';
import { flame, ripple, swing } from './stirring.ts';

const BARK = '#8a5a38';
const DARK = '#6a4128';
const LOG = '#c98e58';
const PALE = '#f2cf9a';
const GREENS = ['#4fae55', '#6cc766', '#3d9650', '#8bd873'] as const;
const RED = '#ef5350';
const ORANGE = '#ffab40';
const YELLOW = '#ffd94a';
const PINK = '#ff8fb3';
const CREAM = '#fff1dc';
const STONE = '#b9b3a6';
const INK = '#3a241a';
const FUR = '#b9794a';

const SIDE: Vec = [0, Math.PI / 2, 0];
const leaf = (g: number) => GREENS[g % 4]!;

/** 一片葉子，尖端朝 +y，底部在原點 */
const leafBlade = (l: number, w: number, color: string): Shape => new Shape().ball(w, l * 0.5, 0.02, color, { at: [0, l * 0.5, 0] }, 12).tube(0.006, 0.012, l * 0.95, '#d8f2b8', { at: [0, 0, 0.018] }, 5);

const blossom = (r: number, color: string): Shape => {
  const s = new Shape();
  ring(5, (a) => s.ball(r * 0.55, r * 0.55, r * 0.28, color, { at: [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0] }, 8));
  return s.ball(r * 0.36, r * 0.36, r * 0.36, color === YELLOW ? WHITE : YELLOW, { at: [0, 0, r * 0.18] }, 8);
};

/** 樹幹；頂端看得到年輪 */
function stump(s: Shape, r: number, h: number, at: Vec = [0, 0, 0]): void {
  const [x, y, z] = at;
  s.tube(r, r * 1.12, h, BARK, { at }, 16);
  ring(8, (a, i) => s.tube(r * 0.1, r * 0.2, h * 0.94, i % 2 ? DARK : '#9a6842', { at: [x + Math.cos(a) * r * 0.97, y, z + Math.sin(a) * r * 0.97] }, 6));
  for (const [k, c, t] of [[0.95, PALE, 0.01], [0.66, '#dba868', 0.014], [0.54, PALE, 0.018], [0.24, '#dba868', 0.022]] as const) s.tube(r * k, r * k, t, c, { at: [x, y + h, z] }, 18);
}

/** 眼睛、鼻子和腮紅，畫在朝 +z 的臉上 */
function face(s: Shape, y: number, z: number, gap: number, k = 1, nose = INK): void {
  for (const side of [-1, 1]) s.ball(0.03 * k, 0.04 * k, 0.02, INK, { at: [side * gap, y, z] }, 8).ball(0.045 * k, 0.028 * k, 0.015, '#ff9d9d', { at: [side * gap * 1.7, y - 0.075 * k, z - 0.025 * k] }, 8);
  s.ball(0.035 * k, 0.026 * k, 0.025, nose, { at: [0, y - 0.05 * k, z + 0.03 * k] }, 8);
}

// ---------- 座位 ----------

const STUMP_SEAT: SeatLook = {
  forms: { rug: 'leaf', table: 'stump', stool: 'stump', arm: 'log' },
  rug: ['#3d9650', '#7fcf72'], frame: DARK, cushion: '#8fce6e', arm: BARK, top: PALE, edge: PALE, leg: BARK, stool: PALE,
  back(s) {
    for (const [y, r] of [[0.52, 0.15], [0.78, 0.14], [1.01, 0.12]] as const) s.tube(r, r, 1.6, LOG, { at: [-0.36, y, -0.8], rot: [Math.PI / 2, 0, 0] }, 14).tube(r * 0.8, r * 0.8, 1.62, PALE, { at: [-0.36, y, -0.81], rot: [Math.PI / 2, 0, 0] }, 14);
    for (const z of [-0.45, 0.4]) s.ball(0.07, 0.19, 0.19, z < 0 ? RED : ORANGE, { at: [-0.17, 0.66, z], rot: [0, 0, 0.25] }, 14);
    s.put(mushroom(0.12, 0.11, RED), { at: [-0.36, 1.1, 0.5] });
  },
  center: () => mushroom(0.12, 0.09, RED).ball(0.11, 0.025, 0.1, leaf(1), { at: [0, 0.015, 0] }, 10),
};

const MUSH_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'mushroom', arm: 'roll' },
  rug: [WHITE, '#ffb3a8'], frame: CREAM, cushion: CREAM, arm: RED, top: '#ff7a6b', edge: RED, leg: CREAM, stool: RED,
  back(s) {
    // 三朵蘑菇的傘帽擠在一起當靠背
    s.box(0.2, 0.5, 1.5, CREAM, { at: [-0.36, 0.34, 0] }, 0.09);
    for (const [z, y, r] of [[-0.5, 0.78, 0.36], [0.5, 0.78, 0.36], [0, 0.94, 0.46]] as const) {
      s.ball(0.23, r * 0.75, r, z ? '#ff7a6b' : RED, { at: [-0.36, y, z] }, 18);
      for (const [dy, dz, k] of [[0.28, 0, 0.17], [-0.05, 0.5, 0.13], [-0.02, -0.46, 0.14], [0.48, 0.42, 0.1]] as const) s.ball(0.03, r * k, r * k, WHITE, { at: [-0.145 - dy * 0.1, y + dy * r, z + dz * r] }, 10);
    }
  },
  center: () => new Shape().tube(0.07, 0.05, 0.09, BARK, {}, 12).put(blossom(0.06, PINK), { at: [0, 0.2, 0] }).tube(0.008, 0.008, 0.12, leaf(0), { at: [0, 0.08, 0] }, 5),
};

const NEST_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'oval', stool: 'basket', arm: 'balls' },
  rug: ['#8bd873', '#d9f2b4'], frame: DARK, cushion: '#fff3d1', arm: '#a8703f', top: PALE, edge: LOG, leg: DARK, stool: '#9fd8f0',
  back(s) {
    // 樹枝編的鳥巢，裡面站著兩隻小鳥
    for (let i = 0; i < 30; i++) {
      const t = (i % 15) / 14;
      s.tube(0.022, 0.03, 0.5, [BARK, LOG, DARK, '#a8703f'][i % 4]!, { at: [-0.38 + (i % 3) * 0.05, 0.36 + Math.floor(i / 15) * 0.2 + Math.sin(t * Math.PI) * 0.12, -0.78 + t * 1.36], rot: [1.15 + (i % 5) * 0.2, 0, (i % 3) * 0.12] }, 6);
    }
    s.box(0.14, 0.55, 1.5, '#a8703f', { at: [-0.4, 0.3, 0] }, 0.06);
    for (const [z, c] of [[-0.34, '#6ec3e8'], [0.3, YELLOW]] as const) {
      s.ball(0.17, 0.2, 0.18, c, { at: [-0.3, 1.02, z] }, 16).ball(0.1, 0.12, 0.12, WHITE, { at: [-0.2, 0.97, z] }, 12).tube(0.001, 0.035, 0.08, ORANGE, { at: [-0.14, 1.06, z], rot: [0, 0, -Math.PI / 2] }, 8);
      for (const side of [-1, 1]) s.ball(0.02, 0.026, 0.026, INK, { at: [-0.155, 1.11, z + side * 0.07] }, 8).ball(0.09, 0.11, 0.035, c, { at: [-0.32, 1, z + side * 0.18], rot: [side * 0.4, 0, 0] }, 10);
      s.put(leafBlade(0.1, 0.03, leaf(0)), { at: [-0.3, 1.2, z], rot: SIDE });
    }
  },
  center() {
    const s = new Shape();
    ring(8, (a) => s.ball(0.06, 0.025, 0.025, BARK, { at: [Math.cos(a) * 0.075, 0.025, Math.sin(a) * 0.075], rot: [0, -a + Math.PI / 2, 0] }, 7));
    for (const [x, z, c] of [[-0.03, 0, '#bfe8f5'], [0.03, 0.02, CREAM], [0, -0.035, '#ffd3de']] as const) s.ball(0.032, 0.042, 0.032, c, { at: [x, 0.06, z] }, 9);
    return s;
  },
};

// ---------- 動物 ----------

function bearShape(): Shape {
  const s = new Shape().ball(0.36, 0.4, 0.32, FUR, { at: [0, 0.4, 0] }, 20).ball(0.24, 0.28, 0.12, '#f3d3a6', { at: [0, 0.38, 0.23] }, 16).ball(0.3, 0.27, 0.27, FUR, { at: [0, 0.97, 0.02] }, 20).ball(0.13, 0.1, 0.09, '#f3d3a6', { at: [0, 0.9, 0.26] }, 14);
  for (const side of [-1, 1]) {
    s.ball(0.1, 0.1, 0.07, FUR, { at: [side * 0.22, 1.19, 0] }, 12).ball(0.06, 0.06, 0.04, '#f3d3a6', { at: [side * 0.22, 1.19, 0.05] }, 10);
    s.ball(0.15, 0.14, 0.2, FUR, { at: [side * 0.27, 0.14, 0.22] }, 14).ball(0.09, 0.09, 0.03, '#f3d3a6', { at: [side * 0.28, 0.15, 0.41] }, 12);
    s.ball(0.1, 0.2, 0.1, FUR, { at: [side * 0.3, 0.55, 0.2], rot: [-0.9, 0, side * 0.35] }, 12);
  }
  face(s, 0.99, 0.275, 0.11, 1.1);
  // 抱著的蜂蜜罐
  s.ball(0.16, 0.15, 0.15, ORANGE, { at: [0, 0.5, 0.42] }, 16).tube(0.11, 0.12, 0.05, CREAM, { at: [0, 0.62, 0.42] }, 14);
  for (const [x, h] of [[-0.07, 0.1], [0.02, 0.15], [0.09, 0.08]] as const) s.ball(0.03, h * 0.6, 0.02, YELLOW, { at: [x, 0.6 - h * 0.4, 0.56] }, 8);
  return s;
}

/** 圓弧的搖椅底板，朝左右各一條 */
function rockers(s: Shape, color: string, half: number, gap: number): void {
  const r = 1.2;
  const a = Math.asin(half / r);
  const arc = new Shape().add(new THREE.TorusGeometry(r, 0.035, 8, 20, a * 2), color, { rot: [0, 0, -Math.PI / 2 - a] });
  for (const x of [-gap, gap]) s.put(arc, { at: [x, r + 0.035, 0], rot: SIDE });
}

// ---------- 全部 30 件 ----------

export const FOREST_MODELS: Record<ForestKind, Build> = {
  stumpSeat: (s) => seatSet(s, STUMP_SEAT),
  mushSeat: (s) => seatSet(s, MUSH_SEAT),
  nestSeat: (s) => seatSet(s, NEST_SEAT),

  leafRug(s) {
    for (const [k, c, t] of [[1, '#2f8a48', 0.012], [0.92, '#6cc766', 0.016]] as const) {
      for (const [x, rx, rz] of [[-0.35, 0.75, 0.78], [0.2, 0.75, 0.62], [0.72, 0.5, 0.34]] as const) disc(s, rx * k, rz * k, c, x, 0, t);
    }
    s.box(2.1, 0.02, 0.05, '#d8f2b8', { at: [0, 0, 0] }, 0.005).box(0.35, 0.02, 0.07, BARK, { at: [-1.1, 0, 0] }, 0.005);
    for (let i = 0; i < 5; i++) for (const side of [-1, 1]) s.box(0.5 - i * 0.05, 0.019, 0.03, '#b9e89a', { at: [-0.62 + i * 0.34, 0, side * (0.2 - i * 0.015)], rot: [0, side * -0.75, 0] }, 0.005);
  },
  mossRug(s) {
    for (const [x, z, r, g] of [[-0.5, 0.1, 0.48, 0], [0, -0.22, 0.55, 1], [0.48, 0.05, 0.5, 2], [0.02, 0.3, 0.48, 3], [-0.3, -0.3, 0.36, 3], [0.4, -0.36, 0.32, 0]] as const) disc(s, r, r * 0.85, leaf(g), x, z, 0.012 + g * 0.002);
    for (const [x, z, c] of [[-0.55, 0.05, WHITE], [-0.1, -0.4, PINK], [0.3, 0.3, YELLOW], [0.62, -0.1, WHITE], [0, 0.1, PINK], [-0.25, 0.42, YELLOW]] as const) s.put(blossom(0.075, c), { at: [x, 0.02, z], rot: [-Math.PI / 2, 0, x], scale: [1, 1, 0.3] });
  },
  ringRug(s) {
    [[0.95, DARK], [0.88, PALE], [0.72, LOG], [0.67, PALE], [0.5, LOG], [0.45, PALE], [0.27, LOG], [0.22, PALE], [0.07, LOG]].forEach(([r, c], i) => disc(s, r as number, (r as number) * 0.96, c as string, (i % 3) * 0.012, (i % 2) * 0.014, 0.01 + i * 0.0018));
    s.box(0.4, 0.028, 0.025, LOG, { at: [0.62, 0, 0.28], rot: [0, -0.42, 0] }, 0.005);
  },
  daisyRug(s) {
    ring(10, (a, i) => s.tube(1, 1, 0.012 + (i % 2) * 0.003, i % 2 ? WHITE : '#ffe9f0', { at: [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], rot: [0, -a, 0], scale: [0.4, 1, 0.21] }, 22));
    disc(s, 0.36, 0.36, ORANGE, 0, 0, 0.019);
    disc(s, 0.3, 0.3, YELLOW, 0, 0, 0.022);
    ring(7, (a) => disc(s, 0.035, 0.035, ORANGE, Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.024));
  },

  fernPot(s) {
    stump(s, 0.22, 0.32);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const lean = 0.5 + (i % 3) * 0.28;
      const frond = new Shape().tube(0.008, 0.014, 0.62, leaf(2), {}, 5);
      for (let k = 0; k < 6; k++) for (const side of [-1, 1]) frond.ball(0.085 - k * 0.009, 0.026, 0.012, leaf(i % 2 ? 1 : 0), { at: [side * (0.07 - k * 0.007), 0.16 + k * 0.085, 0], rot: [0, 0, side * 0.5] }, 7);
      s.put(new Shape().put(frond, { rot: [lean, 0, 0] }), { at: [0, 0.3, 0], rot: [0, a, 0] });
    }
  },
  mushPot(s, glow) {
    s.box(0.62, 0.26, 0.46, BARK, {}, 0.05).box(0.66, 0.06, 0.5, LOG, { at: [0, 0.22, 0] }, 0.02).ball(0.28, 0.06, 0.2, leaf(1), { at: [0, 0.28, 0] }, 12);
    for (const [x, z, h, r, c] of [[-0.12, -0.04, 0.4, 0.2, RED], [0.16, 0.05, 0.26, 0.14, ORANGE], [0.02, 0.14, 0.12, 0.09, PINK]] as const) s.put(mushroom(h, r, c), { at: [x, 0.28, z] });
    for (const [x, y] of [[-0.28, 0.62], [0.26, 0.82], [0.06, 1]] as const) glow.ball(0.025, 0.025, 0.025, WHITE, { at: [x, y, 0.12] }, 8);
  },
  vinePost(s) {
    s.box(0.5, 0.1, 0.5, DARK, {}, 0.03).tube(0.07, 0.09, 1.5, LOG, { at: [0, 0.08, 0] }, 10).box(0.6, 0.06, 0.06, LOG, { at: [0, 1.42, 0] }, 0.02);
    for (let i = 0; i < 24; i++) {
      const a = i * 0.75;
      const y = 0.16 + i * 0.056;
      s.ball(0.085, 0.055, 0.03, leaf(i), { at: [Math.cos(a) * 0.12, y, Math.sin(a) * 0.12], rot: [0, -a + Math.PI / 2, i % 2 ? 0.6 : -0.6] }, 8);
      if (i % 3 === 1) s.put(blossom(0.065, i % 2 ? '#b79bff' : PINK), { at: [Math.cos(a) * 0.16, y, Math.sin(a) * 0.16], rot: [0, -a + Math.PI / 2, 0] });
    }
    for (const x of [-0.24, 0.24]) for (let k = 0; k < 4; k++) s.ball(0.05 - k * 0.007, 0.06, 0.05 - k * 0.007, k % 2 ? '#cdb8ff' : '#b79bff', { at: [x, 1.36 - k * 0.075, 0] }, 8);
  },
  bigTree(s, glow) {
    stump(s, 0.3, 0.22);
    s.tube(0.1, 0.19, 1.15, BARK, { at: [0, 0.15, 0] }, 12);
    for (const [a, y, l] of [[0.4, 0.95, 0.5], [2.6, 1.05, 0.46], [4.4, 0.85, 0.42]] as const) s.tube(0.035, 0.07, l, BARK, { at: [0, y, 0], rot: [Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85] }, 8);
    for (const [x, y, z, r, g] of [[0, 1.75, 0, 0.46, 1], [-0.3, 1.45, 0.08, 0.33, 0], [0.32, 1.48, 0.02, 0.34, 3], [0.02, 1.42, 0.26, 0.3, 1], [0, 1.45, -0.26, 0.3, 2], [0.14, 2.02, 0.05, 0.26, 3]] as const) s.ball(r, r * 0.82, r, leaf(g), { at: [x, y, z] }, 14);
    for (const [x, y, z] of [[-0.35, 1.6, 0.35], [0.3, 1.75, 0.38], [0.05, 1.4, 0.55], [0.5, 1.4, 0.25], [-0.1, 2, 0.35]] as const) s.ball(0.06, 0.06, 0.06, RED, { at: [x, y, z] }, 10);
    // 掛著的小鞦韆和燈
    for (const x of [-0.12, 0.12]) s.tube(0.006, 0.006, 0.72, PALE, { at: [x + 0.3, 0.55, 0.28] }, 4);
    s.box(0.32, 0.03, 0.14, LOG, { at: [0.3, 0.54, 0.28] }, 0.01);
    glow.ball(0.055, 0.07, 0.055, WHITE, { at: [-0.4, 1.1, 0.25] }, 10);
    s.tube(0.004, 0.004, 0.22, DARK, { at: [-0.4, 1.15, 0.25] }, 4);
  },

  mushLamp(s, glow) {
    s.ball(0.27, 0.08, 0.27, leaf(0), { at: [0, 0.03, 0] }, 12).tube(0.06, 0.11, 1.15, CREAM, { at: [0, 0.04, 0] }, 12);
    glow.tube(0.25, 0.08, 0.1, WHITE, { at: [0, 1.14, 0] }, 20);
    s.ball(0.28, 0.23, 0.28, RED, { at: [0, 1.24, 0] }, 20);
    ring(6, (a) => s.ball(0.045, 0.025, 0.045, WHITE, { at: [Math.cos(a) * 0.19, 1.39, Math.sin(a) * 0.19], rot: [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7] }, 8));
    s.put(mushroom(0.16, 0.1, ORANGE), { at: [0.17, 0.04, 0.12] });
  },
  lanternLamp(s, glow) {
    s.tube(0.2, 0.26, 0.08, DARK, {}, 8).tube(0.04, 0.06, 1.52, BARK, { at: [-0.1, 0.06, 0] }, 9).tube(0.03, 0.04, 0.42, BARK, { at: [-0.1, 1.52, 0], rot: [0, 0, -1.35] }, 8);
    for (const [x, y] of [[0.02, 1.66], [0.14, 1.63], [-0.16, 1.52]] as const) s.ball(0.08, 0.045, 0.05, leaf(1), { at: [x, y, 0.03] }, 8);
    s.tube(0.006, 0.006, 0.14, DARK, { at: [0.22, 1.46, 0] }, 4).tube(0.03, 0.13, 0.09, DARK, { at: [0.22, 1.38, 0] }, 6).tube(0.13, 0.13, 0.04, DARK, { at: [0.22, 1.06, 0] }, 6);
    ring(6, (a) => s.tube(0.01, 0.01, 0.3, DARK, { at: [0.22 + Math.cos(a) * 0.115, 1.09, Math.sin(a) * 0.115] }, 4));
    glow.tube(0.085, 0.085, 0.27, WHITE, { at: [0.22, 1.1, 0] }, 12);
  },
  acornLamp(s, glow) {
    s.tube(0.16, 0.2, 0.1, BARK, {}, 14).tube(0.03, 0.04, 0.95, LOG, { at: [0, 0.08, 0] }, 9);
    for (const side of [-1, 1]) s.put(leafBlade(0.3, 0.08, leaf(side > 0 ? 1 : 0)), { at: [0, 0.35, 0.02], rot: [0.1, 0, side * 0.9] });
    glow.ball(0.22, 0.27, 0.22, WHITE, { at: [0, 1.2, 0] }, 18);
    s.ball(0.25, 0.16, 0.25, BARK, { at: [0, 1.35, 0] }, 18).tube(0.02, 0.03, 0.12, DARK, { at: [0, 1.48, 0], rot: [0, 0, 0.3] }, 7);
    for (let i = 0; i < 14; i++) s.ball(0.04, 0.025, 0.04, LOG, { at: [Math.cos(i * 2.4) * (0.07 + (i % 4) * 0.05), 1.5 - (i % 4) * 0.032, Math.sin(i * 2.4) * (0.07 + (i % 4) * 0.05)] }, 7);
  },

  trunkShelf(s, _glow, deco) {
    // 剖開的大樹幹，裡面挖成三層
    s.box(1.12, 1.5, 0.05, '#7d4f30', { at: [0, 0.04, -0.19] }, 0.02);
    for (const x of [-0.57, 0.57]) for (const [z, r] of [[-0.14, 0.09], [0.04, 0.08]] as const) s.tube(r, r * 1.2, 1.56, z < 0 ? BARK : '#9a6842', { at: [x, 0, z] }, 9);
    for (const y of [0.08, 0.55, 1.02]) s.box(1.1, 0.06, 0.4, PALE, { at: [0, y, 0.01] }, 0.02);
    for (const [x, r, g] of [[-0.45, 0.24, 0], [0, 0.3, 1], [0.45, 0.25, 3], [-0.22, 0.2, 2], [0.24, 0.2, 0]] as const) s.ball(r, r * 0.62, 0.23, leaf(g), { at: [x, 1.62, 0] }, 12);
    s.put(mushroom(0.1, 0.09, RED), { at: [0.64, 0.5, 0.06] });
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) deco.tube(0.07, 0.07, 0.17, [RED, ORANGE, '#8bd873', '#b79bff', YELLOW][(i + row) % 5]!, { at: [-0.44 + i * 0.22, [0.14, 0.61, 1.08][row]!, 0.05] }, 10).ball(0.075, 0.04, 0.075, PALE, { at: [-0.44 + i * 0.22, [0.33, 0.8, 1.27][row]!, 0.05] }, 10);
  },
  logCase(s, glow, deco) {
    // 橫躺的大木頭當底座，上面兩層玻璃罩
    s.tube(0.28, 0.28, 1.36, BARK, { at: [-0.68, 0.28, 0], rot: [0, 0, -Math.PI / 2] }, 16);
    for (const x of [-0.69, 0.68]) s.tube(0.24, 0.24, 0.015, PALE, { at: [x, 0.28, 0], rot: [0, 0, -Math.PI / 2] }, 16);
    for (const x of [-0.45, 0.45]) s.box(0.1, 0.12, 0.6, DARK, { at: [x, 0, 0] }, 0.03);
    s.box(1.3, 0.06, 0.62, PALE, { at: [0, 0.48, 0] }, 0.02).box(1.2, 0.05, 0.5, PALE, { at: [0, 0.87, 0] }, 0.02);
    for (const x of [-0.6, 0.6]) for (const z of [-0.26, 0.26]) s.tube(0.03, 0.035, 0.76, LOG, { at: [x, 0.52, z] }, 7);
    for (let i = 0; i < 7; i++) s.ball(0.18, 0.09, 0.34, leaf(i), { at: [-0.57 + i * 0.19, 1.3, 0] }, 10);
    for (const [x, c] of [[-0.45, PINK], [0.1, YELLOW], [0.5, WHITE]] as const) s.put(blossom(0.08, c), { at: [x, 1.35, 0.32] });
    for (const x of [-0.3, 0.3]) glow.ball(0.04, 0.05, 0.04, WHITE, { at: [x, 1.2, 0.2] }, 8);
    for (let i = 0; i < 4; i++) deco.ball(0.1, 0.08, 0.1, ['#e8a75c', RED, '#8bd873', '#e8a75c'][i]!, { at: [-0.45 + i * 0.3, 0.62, 0.05] }, 12).put(mushroom(0.09, 0.08, [RED, ORANGE, PINK, RED][i]!), { at: [-0.45 + i * 0.3, 0.92, 0] });
  },
  barrelCart(s, _glow, deco) {
    for (const y of [0.21, 0.67]) s.box(0.86, 0.06, 0.52, PALE, { at: [0, y, 0] }, 0.02).box(0.9, 0.1, 0.03, LOG, { at: [0, y, 0.265] }, 0.01);
    for (const x of [-0.41, 0.41]) for (const z of [-0.23, 0.23]) s.tube(0.03, 0.035, 0.85, BARK, { at: [x, 0.12, z] }, 8);
    for (const z of [-0.29, 0.29]) {
      s.tube(0.17, 0.17, 0.05, LOG, { at: [-0.3, 0.17, z - 0.025], rot: [Math.PI / 2, 0, 0] }, 16).ball(0.05, 0.05, 0.05, DARK, { at: [-0.3, 0.17, z + Math.sign(z) * 0.03] }, 8);
      s.tube(0.03, 0.04, 0.5, BARK, { at: [0.4, 0.8, z * 0.85], rot: [0, 0, -0.75] }, 7);
    }
    s.box(0.06, 0.1, 0.1, DARK, { at: [0.38, 0, 0] }, 0.02).tube(0.035, 0.035, 0.6, RED, { at: [0.72, 1.13, -0.3], rot: [Math.PI / 2, 0, 0] }, 9);
    // 後面的小平台上放一個小木桶
    s.box(0.36, 0.05, 0.36, LOG, { at: [-0.28, 0.91, -0.1] }, 0.015).tube(0.025, 0.025, 0.24, BARK, { at: [-0.14, 0.7, -0.22] }, 6);
    s.tube(0.15, 0.13, 0.26, BARK, { at: [-0.28, 0.95, -0.17] }, 12);
    for (const y of [1, 1.14]) s.ring(0.145, 0.014, GOLD, { at: [-0.28, y, -0.17], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 4; i++) s.put(leafBlade(0.2, 0.05, leaf(i)), { at: [-0.28, 1.18, -0.17], rot: [0.3 * Math.sin(i * 1.6), 0, 0.4 * Math.cos(i * 1.6)] });
    for (let i = 0; i < 3; i++) deco.ball(0.085, 0.085, 0.085, [RED, '#8bd873', ORANGE][i]!, { at: [-0.22 + i * 0.22, 0.815, 0.08] }, 12).ball(0.1, 0.06, 0.08, '#e8a75c', { at: [-0.22 + i * 0.22, 0.33, 0.05] }, 12);
  },
  stumpTable(s, _glow, deco) {
    stump(s, 0.33, 0.52);
    ring(5, (a) => s.ball(0.17, 0.07, 0.08, DARK, { at: [Math.cos(a) * 0.36, 0.04, Math.sin(a) * 0.36], rot: [0, -a, 0] }, 8));
    s.put(mushroom(0.16, 0.12, ORANGE), { at: [0.34, 0, 0.22] }).put(mushroom(0.1, 0.08, RED), { at: [-0.32, 0, 0.28] });
    for (let i = 0; i < 4; i++) s.ball(0.06, 0.035, 0.03, leaf(i), { at: [-0.3 + i * 0.07, 0.4 - i * 0.07, 0.22 + i * 0.035] }, 8);
    deco.tube(0.17, 0.12, 0.16, LOG, { at: [0, 0.55, 0] }, 14).ring(0.15, 0.015, DARK, { at: [0, 0.72, 0] }, Math.PI);
    for (const [x, z, c] of [[-0.07, 0.03, RED], [0.07, 0.04, RED], [0, -0.06, '#8bd873']] as const) deco.ball(0.07, 0.07, 0.07, c, { at: [x, 0.74, z] }, 10);
  },
  birdBooks(s, _glow, deco) {
    // 鳥屋造型的書架
    s.box(0.94, 1.36, 0.05, '#5cb8a0', { at: [0, 0.08, -0.17] }, 0.02);
    for (const x of [-0.46, 0.46]) s.box(0.07, 1.36, 0.4, '#8fe0c4', { at: [x, 0.08, 0] }, 0.02);
    for (const y of [0.06, 0.49, 0.93]) s.box(0.94, 0.06, 0.4, PALE, { at: [0, y, 0] }, 0.02);
    for (const side of [-1, 1]) s.box(0.74, 0.08, 0.5, RED, { at: [side * 0.27, 1.5, 0], rot: [0, 0, side * -0.62] }, 0.03);
    s.add(new THREE.CylinderGeometry(0.46, 0.46, 0.3, 3), '#8fe0c4', { at: [0, 1.44, 0], rot: [Math.PI / 2, Math.PI, 0], scale: [1.05, 1, 0.62] });
    s.tube(0.09, 0.09, 0.02, INK, { at: [0, 1.5, 0.145], rot: [Math.PI / 2, 0, 0] }, 16).ring(0.095, 0.018, PALE, { at: [0, 1.5, 0.165] });
    s.ball(0.1, 0.1, 0.12, YELLOW, { at: [0.3, 1.66, 0.05] }, 12).tube(0.001, 0.025, 0.06, ORANGE, { at: [0.3, 1.67, 0.16], rot: [Math.PI / 2, 0, 0] }, 7);
    for (const side of [-1, 1]) s.ball(0.014, 0.018, 0.014, INK, { at: [0.3 + side * 0.045, 1.7, 0.145] }, 7);
    const books = [RED, '#5cb8c9', YELLOW, '#b79bff', '#8bd873', ORANGE, PINK];
    for (const [row, y] of [0.12].entries()) for (let i = 0; i < 9; i++) s.box(0.075, 0.24 + ((i * 5) % 3) * 0.03, 0.22, books[(i + row) % 7]!, { at: [-0.36 + i * 0.09, y, 0] }, 0.01);
    for (const y of [0.55, 0.99]) for (let i = 0; i < 8; i++) deco.box(0.075, 0.22 + ((i * 7) % 4) * 0.025, 0.22, books[(i * 3 + (y > 0.6 ? 2 : 0)) % 7]!, { at: [-0.32 + i * 0.09, y, 0] }, 0.01);
  },

  frog(s) {
    // 荷葉上的青蛙
    disc(s, 0.44, 0.42, '#3d9650', 0, 0, 0.04);
    disc(s, 0.38, 0.36, '#5fbf62', 0, 0, 0.05);
    s.ball(0.31, 0.29, 0.28, '#7ed957', { at: [0, 0.34, 0] }, 20).ball(0.22, 0.2, 0.1, '#e8ffc8', { at: [0, 0.29, 0.21] }, 16);
    for (const side of [-1, 1]) {
      s.ball(0.1, 0.1, 0.1, '#7ed957', { at: [side * 0.16, 0.64, 0.06] }, 14).ball(0.07, 0.075, 0.04, WHITE, { at: [side * 0.16, 0.65, 0.14] }, 12).ball(0.04, 0.05, 0.02, INK, { at: [side * 0.155, 0.645, 0.178] }, 10);
      s.ball(0.16, 0.12, 0.17, '#6cc948', { at: [side * 0.29, 0.15, 0.02], rot: [0, side * 0.4, 0] }, 14).ball(0.1, 0.04, 0.12, '#6cc948', { at: [side * 0.24, 0.08, 0.26] }, 10);
      s.ball(0.05, 0.03, 0.02, PINK, { at: [side * 0.19, 0.46, 0.235] }, 8);
    }
    s.put(new Shape().ring(0.07, 0.012, INK, {}, Math.PI), { at: [0, 0.48, 0.265], rot: [0.2, 0, Math.PI] });
    s.tube(0.07, 0.09, 0.02, GOLD, { at: [0, 0.6, 0] }, 12);
    ring(5, (a) => s.tube(0.001, 0.03, 0.09, GOLD, { at: [Math.cos(a) * 0.065, 0.61, Math.sin(a) * 0.065] }, 5));
  },
  deer(s) {
    rockers(s, RED, 0.62, 0.22);
    for (const x of [-0.16, 0.16]) for (const z of [-0.26, 0.26]) s.tube(0.055, 0.045, 0.5, FUR, { at: [x, 0.12, z], rot: [z > 0 ? -0.12 : 0.12, 0, 0] }, 9);
    s.ball(0.24, 0.23, 0.42, '#d9945a', { at: [0, 0.68, 0] }, 18).tube(0.11, 0.15, 0.42, '#d9945a', { at: [0, 0.75, 0.3], rot: [0.35, 0, 0] }, 12);
    s.ball(0.17, 0.16, 0.2, '#d9945a', { at: [0, 1.22, 0.5] }, 16).ball(0.1, 0.08, 0.1, CREAM, { at: [0, 1.16, 0.66] }, 12).ball(0.035, 0.03, 0.03, INK, { at: [0, 1.19, 0.755] }, 8);
    for (const side of [-1, 1]) {
      s.ball(0.028, 0.038, 0.02, INK, { at: [side * 0.115, 1.25, 0.645] }, 8).ball(0.045, 0.1, 0.025, '#d9945a', { at: [side * 0.2, 1.33, 0.42], rot: [0, 0, side * -0.9] }, 9);
      s.tube(0.018, 0.028, 0.3, BARK, { at: [side * 0.07, 1.34, 0.45], rot: [0, 0, side * -0.35] }, 6).tube(0.014, 0.02, 0.16, BARK, { at: [side * 0.12, 1.46, 0.45], rot: [0, 0, side * -1] }, 6).tube(0.014, 0.02, 0.12, BARK, { at: [side * 0.15, 1.55, 0.45], rot: [0, 0, side * 0.3] }, 6);
      s.tube(0.025, 0.025, 0.16, LOG, { at: [side * 0.14, 1.08, 0.45], rot: [0, 0, side * -Math.PI / 2] }, 7);
    }
    for (const [x, y, z] of [[0.16, 0.8, -0.1], [-0.17, 0.78, 0.05], [0.2, 0.7, -0.24], [-0.15, 0.82, -0.2], [0.21, 0.7, 0.1]] as const) s.ball(0.03, 0.025, 0.035, CREAM, { at: [x, y, z] }, 7);
    s.box(0.34, 0.07, 0.34, RED, { at: [0, 0.86, -0.04] }, 0.03).ball(0.07, 0.09, 0.06, CREAM, { at: [0, 0.78, -0.42] }, 10).ring(0.135, 0.03, leaf(1), { at: [0, 0.98, 0.38], rot: [Math.PI / 2 + 0.35, 0, 0] });
    s.ball(0.04, 0.04, 0.04, GOLD, { at: [0, 0.92, 0.5] }, 8);
  },
  well(s, glow) {
    for (let row = 0; row < 4; row++) ring(11, (a, i) => s.box(0.24, 0.135, 0.12, ['#c9c3b6', STONE, '#d8d2c6'][(i + row) % 3]!, { at: [Math.cos(a + row * 0.28) * 0.42, row * 0.14, Math.sin(a + row * 0.28) * 0.42], rot: [0, -a - row * 0.28 + Math.PI / 2, 0] }, 0.04));
    s.tube(0.38, 0.38, 0.38, '#3f7fb5', {}, 20);
    glow.tube(0.36, 0.36, 0.01, '#ffffff', { at: [0, 0.4, 0] }, 20);
    s.stir(ripple([0, 0.4, 0], 0.35), () => disc(s, 0.35, 0.35, '#6fd0ee', 0, 0, 0.418));
    for (const x of [-0.46, 0.46]) s.tube(0.04, 0.05, 1.25, BARK, { at: [x, 0, 0] }, 8);
    s.tube(0.045, 0.045, 1, LOG, { at: [-0.5, 1.02, 0], rot: [0, 0, -Math.PI / 2] }, 10).tube(0.008, 0.008, 0.26, PALE, { at: [0, 0.8, 0] }, 4).tube(0.1, 0.08, 0.16, LOG, { at: [0, 0.64, 0] }, 10).ring(0.09, 0.012, GOLD, { at: [0, 0.74, 0], rot: [Math.PI / 2, 0, 0] }).stir(swing([0, 1.06, 0], 0.1, 1.9), 3);
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) s.box(1.2, 0.05, 0.24, i % 2 ? '#ff7a6b' : RED, { at: [0, 1.5 - i * 0.12, side * (0.1 + i * 0.16)], rot: [side * 0.62, 0, 0] }, 0.02);
    s.put(star(0.11, 0.05, YELLOW), { at: [0, 1.66, 0.04] });
    for (const [x, z] of [[0.45, 0.3], [-0.38, 0.4], [0.1, 0.54]] as const) s.put(blossom(0.07, PINK), { at: [x, 0.1, z] });
  },
  bear: (s) => void s.put(bearShape()),
  hedgehog(s) {
    s.ball(0.33, 0.3, 0.36, '#f0cfa2', { at: [0, 0.3, 0.04] }, 18);
    for (let i = 0; i < 54; i++) {
      const u = (i + 0.5) / 54;
      const [b, a] = [Math.acos(1 - u * 1.25), i * 2.4];
      const n: Vec = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)];
      if (n[2] > 0.5) continue;
      s.tube(0.002, 0.055, 0.17, i % 3 ? BARK : '#a8703f', { at: [n[0] * 0.31, 0.32 + n[1] * 0.28, -0.02 + n[2] * 0.33], rot: [Math.atan2(n[2], Math.max(0.15, n[1])) , 0, -Math.atan2(n[0], Math.max(0.2, n[1]))] }, 5);
    }
    s.ball(0.12, 0.1, 0.16, '#f0cfa2', { at: [0, 0.27, 0.38] }, 14);
    for (const side of [-1, 1]) s.ball(0.035, 0.045, 0.02, INK, { at: [side * 0.12, 0.38, 0.365] }, 8).ball(0.05, 0.03, 0.02, PINK, { at: [side * 0.19, 0.29, 0.345] }, 8).ball(0.06, 0.06, 0.03, '#e0b27e', { at: [side * 0.2, 0.52, 0.24] }, 9).ball(0.08, 0.05, 0.1, '#e0b27e', { at: [side * 0.16, 0.04, 0.26] }, 9);
    s.ball(0.045, 0.04, 0.04, INK, { at: [0, 0.3, 0.54] }, 10);
    // 背上頂著蘋果和葉子
    s.ball(0.11, 0.1, 0.11, RED, { at: [0.02, 0.76, -0.05] }, 14).put(leafBlade(0.12, 0.035, leaf(1)), { at: [0.03, 0.84, -0.05], rot: [0, 0, -0.8] }).put(leafBlade(0.2, 0.07, ORANGE), { at: [-0.18, 0.62, 0], rot: [0.3, 0, 0.8] });
  },
  squirrel(s) {
    stump(s, 0.36, 0.3);
    const tail = new Shape();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.42;
      tail.ball(0.13 + Math.sin((i / 7) * Math.PI) * 0.06, 0.15, 0.13 + Math.sin((i / 7) * Math.PI) * 0.05, i % 2 ? '#e07b3c' : '#ee9150', { at: [0, 0.1 + i * 0.11, -0.2 - Math.sin(a) * 0.14] }, 13);
    }
    s.put(tail, { at: [0, 0.32, 0] });
    s.ball(0.19, 0.24, 0.18, '#ee9150', { at: [0, 0.55, 0] }, 16).ball(0.12, 0.17, 0.07, CREAM, { at: [0, 0.53, 0.13] }, 12).ball(0.18, 0.16, 0.16, '#ee9150', { at: [0, 0.89, 0.04] }, 16).ball(0.09, 0.06, 0.06, CREAM, { at: [0, 0.84, 0.16] }, 10);
    for (const side of [-1, 1]) {
      s.ball(0.045, 0.1, 0.03, '#ee9150', { at: [side * 0.11, 1.06, 0.02], rot: [0, 0, side * -0.25] }, 9).ball(0.09, 0.06, 0.13, '#e07b3c', { at: [side * 0.13, 0.36, 0.12] }, 10).tube(0.035, 0.045, 0.18, '#ee9150', { at: [side * 0.15, 0.6, 0.06], rot: [1.1, 0, side * 0.5] }, 8);
    }
    face(s, 0.91, 0.185, 0.075, 0.85);
    s.ball(0.075, 0.09, 0.075, PALE, { at: [0, 0.58, 0.25] }, 12).ball(0.085, 0.05, 0.085, BARK, { at: [0, 0.65, 0.25] }, 12);
    for (const [x, z] of [[0.24, 0.16], [-0.25, 0.12]] as const) s.ball(0.045, 0.055, 0.045, PALE, { at: [x, 0.36, z] }, 8).ball(0.05, 0.03, 0.05, BARK, { at: [x, 0.4, z] }, 8);
  },
  campfire(s, glow) {
    ring(9, (a, i) => s.ball(0.12, 0.09, 0.1, i % 2 ? STONE : '#cfc9bc', { at: [Math.cos(a) * 0.38, 0.06, Math.sin(a) * 0.38], rot: [0, -a, 0] }, 9));
    disc(s, 0.32, 0.32, '#5b3a22', 0, 0, 0.03);
    ring(5, (a) => s.tube(0.04, 0.045, 0.4, BARK, { at: [Math.cos(a) * 0.24, 0.03, Math.sin(a) * 0.24], rot: [-Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85] }, 8));
    for (const [x, z, h, r] of [[0, 0, 0.42, 0.13], [0.1, 0.06, 0.28, 0.08], [-0.1, 0.04, 0.3, 0.085], [0, -0.1, 0.26, 0.08]] as const) glow.tube(0.004, r, h, WHITE, { at: [x, 0.2, z] }, 9).ball(r, r * 0.7, r, WHITE, { at: [x, 0.2, z] }, 10);
    for (const [x, z, h] of [[0.17, -0.05, 0.3], [-0.17, -0.04, 0.34], [0.04, -0.17, 0.46]] as const) s.tube(0.004, 0.1, h, '#ff8a2a', { at: [x, 0.2, z], rot: [0, 0, -x * 0.5] }, 9).ball(0.1, 0.07, 0.09, '#ff8a2a', { at: [x, 0.2, z] }, 10).stir(flame([x, 0.18, z]), 2);
    // 烤棉花糖
    for (const side of [-1, 1]) s.tube(0.01, 0.014, 0.75, LOG, { at: [side * 0.48, 0.1, 0.12], rot: [0, 0, side * 0.8] }, 5).tube(0.055, 0.055, 0.1, side > 0 ? WHITE : '#ffd8c2', { at: [side * 0.01 - side * 0.02, 0.58, 0.12], rot: [0, 0, side * 0.8] }, 10);
  },
  beehive(s) {
    s.box(0.6, 0.06, 0.5, LOG, { at: [0, 0.3, 0] }, 0.02);
    for (const x of [-0.24, 0.24]) for (const z of [-0.18, 0.18]) s.tube(0.03, 0.035, 0.31, BARK, { at: [x, 0, z] }, 7);
    [[0.24, 0.43], [0.27, 0.55], [0.26, 0.67], [0.22, 0.79], [0.16, 0.9], [0.08, 0.98]].forEach(([r, y], i) => s.ball(r!, 0.085, r!, i % 2 ? '#f7b733' : '#ffcf5c', { at: [0, y!, 0] }, 18));
    s.tube(0.075, 0.075, 0.02, INK, { at: [0, 0.5, 0.255], rot: [Math.PI / 2, 0, 0] }, 14).ring(0.08, 0.016, '#e89c1f', { at: [0, 0.5, 0.275] });
    for (const [x, y, z, t] of [[0.36, 0.8, 0.12, 0.4], [-0.34, 0.62, 0.2, -0.5], [0.14, 1.12, 0.16, 0.9]] as const) {
      const bee = new Shape().ball(0.075, 0.06, 0.055, YELLOW, {}, 12).tube(0.061, 0.061, 0.02, INK, { at: [-0.02, 0, 0], rot: [0, 0, -Math.PI / 2] }, 12).ball(0.04, 0.04, 0.04, INK, { at: [0.07, 0.01, 0] }, 9);
      for (const side of [-1, 1]) bee.ball(0.035, 0.06, 0.012, '#dff4ff', { at: [-0.01, 0.075, side * 0.025], rot: [side * 0.4, 0, 0.2] }, 9);
      s.put(bee, { at: [x, y, z], rot: [0, t, 0] });
    }
    for (const x of [-0.22, 0.22]) s.put(blossom(0.06, x < 0 ? PINK : WHITE), { at: [x, 0.38, 0.24] });
  },
  signpost(s) {
    s.ball(0.28, 0.08, 0.24, leaf(0), { at: [0, 0.02, 0] }, 12).tube(0.045, 0.06, 1.5, BARK, { at: [0, 0, 0] }, 9).ball(0.07, 0.05, 0.07, DARK, { at: [0, 1.5, 0] }, 9);
    for (const [y, side, c] of [[1.16, 1, '#8bd873'], [0.88, -1, YELLOW], [0.6, 1, '#ffb3a8']] as const) {
      s.box(0.46, 0.2, 0.05, c, { at: [side * 0.08, y, 0.07] }, 0.015).box(0.145, 0.145, 0.048, c, { at: [side * 0.31, y - 0.0025, 0.07], rot: [0, 0, 0] }, 0.01);
      s.put(new Shape().box(0.142, 0.142, 0.05, c, { at: [0, -0.071, 0] }, 0.01), { at: [side * 0.31, y + 0.1, 0.07], rot: [0, 0, Math.PI / 4] });
    }
    s.put(heart(0.12, 0.02, RED), { at: [0.08, 1.2, 0.11] }).put(mushroom(0.06, 0.055, RED), { at: [-0.08, 0.92, 0.11] }).put(star(0.07, 0.02, WHITE), { at: [0.08, 0.7, 0.11] });
    s.put(mushroom(0.14, 0.1, ORANGE), { at: [0.2, 0.02, 0.14] });
  },
  giantMush(s, glow) {
    // 可以躲雨的大蘑菇，下面有小板凳
    s.tube(0.2, 0.3, 1.2, CREAM, {}, 18).tube(0.68, 0.22, 0.2, '#ffe3c2', { at: [0, 1.1, 0] }, 26).ball(0.72, 0.5, 0.72, RED, { at: [0, 1.28, 0] }, 24);
    for (const [a, k, r] of [[0.5, 0.45, 0.14], [1.6, 0.52, 0.1], [2.7, 0.42, 0.12], [3.8, 0.5, 0.13], [5, 0.46, 0.11], [0, 0.05, 0.16], [5.8, 0.6, 0.08], [1, 0.62, 0.08]] as const) s.ball(r, r * 0.4, r, WHITE, { at: [Math.sin(a) * k, 1.28 + 0.5 * Math.sqrt(Math.max(0, 1 - (k / 0.72) ** 2)), Math.cos(a) * k], rot: [Math.cos(a) * k * 1.1, 0, -Math.sin(a) * k * 1.1] }, 10);
    face(s, 0.5, 0.25, 0.09, 1.2, '#e8a08a');
    ring(6, (a) => glow.ball(0.035, 0.045, 0.035, WHITE, { at: [Math.cos(a + 0.4) * 0.58, 1.06, Math.sin(a + 0.4) * 0.58] }, 8));
    for (const [x, z, h, r, c] of [[0.42, 0.28, 0.18, 0.16, ORANGE], [-0.44, 0.22, 0.14, 0.14, PINK]] as const) s.put(mushroom(h, r, c), { at: [x, 0, z] });
    s.ball(0.5, 0.05, 0.4, leaf(1), { at: [0, 0.01, 0] }, 14);
  },
  treehouse(s, glow) {
    stump(s, 0.3, 0.85);
    ring(5, (a) => s.ball(0.26, 0.09, 0.11, DARK, { at: [Math.cos(a + 0.5) * 0.4, 0.05, Math.sin(a + 0.5) * 0.4], rot: [0, -a - 0.5, 0] }, 9));
    s.box(1.4, 0.08, 1.2, LOG, { at: [0, 0.85, 0] }, 0.03);
    // 小屋
    s.box(0.85, 0.66, 0.7, PALE, { at: [-0.08, 0.93, -0.12] }, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.86, 0.02, 0.71, LOG, { at: [-0.08, 1.02 + i * 0.12, -0.12] }, 0);
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) s.box(0.22, 0.05, 0.92, i % 2 ? leaf(0) : leaf(1), { at: [-0.08 + side * (0.08 + i * 0.14), 1.94 - i * 0.12, -0.12], rot: [0, 0, side * -0.7] }, 0.015);
    for (let i = 0; i < 4; i++) s.box(0.8 - i * 0.2, 0.1, 0.66, PALE, { at: [-0.08, 1.57 + i * 0.09, -0.12] }, 0.01);
    s.box(0.24, 0.42, 0.04, RED, { at: [-0.26, 0.93, 0.24] }, 0.02).ball(0.02, 0.02, 0.02, GOLD, { at: [-0.18, 1.13, 0.27] }, 7);
    glow.box(0.24, 0.22, 0.03, WHITE, { at: [0.13, 1.18, 0.235] }, 0.01);
    s.box(0.28, 0.03, 0.06, BARK, { at: [0.13, 1.16, 0.25] }, 0.005).box(0.02, 0.22, 0.045, BARK, { at: [0.13, 1.18, 0.24] }, 0);
    // 欄杆、梯子和溜滑梯
    for (let i = 0; i < 5; i++) s.tube(0.02, 0.02, 0.26, BARK, { at: [0.64, 0.92, -0.5 + i * 0.18] }, 6);
    s.box(0.05, 0.04, 0.84, BARK, { at: [0.64, 1.16, -0.14] }, 0.01);
    for (const x of [-0.5, -0.22]) s.tube(0.022, 0.022, 0.95, BARK, { at: [x, 0, 0.72], rot: [-0.15, 0, 0] }, 6);
    for (let i = 0; i < 4; i++) s.tube(0.018, 0.018, 0.28, LOG, { at: [-0.5, 0.16 + i * 0.2, 0.7 - i * 0.03], rot: [0, 0, -Math.PI / 2] }, 6);
    s.box(0.34, 0.04, 1, YELLOW, { at: [0.4, 0.42, 0.5], rot: [1.02, 0, 0] }, 0.015);
    for (const x of [0.23, 0.57]) s.box(0.04, 0.1, 1, ORANGE, { at: [x, 0.43, 0.5], rot: [1.02, 0, 0] }, 0.015);
    // 樹冠
    for (const [x, y, z, r, g] of [[-0.55, 1.95, -0.35, 0.3, 2], [0.5, 1.85, -0.3, 0.34, 0], [0.12, 2.2, -0.35, 0.32, 3], [-0.22, 2.2, -0.3, 0.28, 1]] as const) s.ball(r, r * 0.8, r, leaf(g), { at: [x, y, z] }, 12);
    for (const [x, y] of [[0.62, 1.55], [-0.62, 1.6]] as const) glow.ball(0.045, 0.055, 0.045, WHITE, { at: [x, y, 0.1] }, 9);
  },
};
