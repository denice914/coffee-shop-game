// 第六套家具：花園溫室。長椅、玫瑰拱門、樹籬、花箱、路燈、小矮人、噴泉和涼亭，每件外形都不同。
import * as THREE from 'three';
import type { GardenKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { flame, ripple, stream } from './stirring.ts';

const IRON = '#3e5a4a';
const WOOD = '#b98656';
const DARK = '#6e4a32';
const TERRA = '#d8794a';
const LEAF = ['#4fae55', '#6cc766', '#3d9650', '#8bd873'] as const;
const ROSE = '#ff5c7a';
const PINK = '#ffa8c0';
const YELLOW = '#ffd94a';
const LILAC = '#b79bff';
const STONE = '#c9c3b6';
const INK = '#2e2622';
const leaf = (g: number) => LEAF[g % 4]!;

/** 一朵小花，正面朝 +z */
function bloom(s: Shape, x: number, y: number, z: number, r: number, color: string): void {
  ring(5, (a) => s.ball(r * 0.55, r * 0.55, r * 0.3, color, { at: [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, z] }, 7));
  s.ball(r * 0.35, r * 0.35, r * 0.35, YELLOW, { at: [x, y, z + r * 0.15] }, 7);
}

/** 玫瑰：一圈圈花瓣包起來的球 */
const rose = (s: Shape, x: number, y: number, z: number, r: number, color = ROSE) => s.ball(r, r * 0.85, r, color, { at: [x, y, z] }, 10).ring(r * 0.55, r * 0.18, '#d93a5a', { at: [x, y + r * 0.6, z], rot: [Math.PI / 2, 0, 0] });

/** 鬱金香：莖、兩片葉子和杯狀的花 */
function tulip(s: Shape, x: number, z: number, h: number, color: string): void {
  s.tube(0.012, 0.015, h, leaf(1), { at: [x, 0, z] }, 5);
  for (const side of [-1, 1]) s.ball(0.03, 0.14, 0.012, leaf(0), { at: [x + side * 0.03, h * 0.35, z], rot: [0, 0, side * 0.35] }, 7);
  s.tube(0.055, 0.035, 0.1, color, { at: [x, h, z] }, 8);
  for (const a of [0, 2.1, 4.2]) s.ball(0.03, 0.06, 0.02, color, { at: [x + Math.cos(a) * 0.035, h + 0.1, z + Math.sin(a) * 0.035], rot: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3] }, 6);
}

// ---------- 座位 ----------

const BENCH_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'round', arm: 'rail' },
  rug: [leaf(2), '#a8e08a'], frame: IRON, cushion: '#fff3d6', arm: WOOD, top: WOOD, edge: IRON, leg: IRON, stool: TERRA,
  back(s) {
    // 公園長椅：鑄鐵捲花的骨架，橫的木條
    for (const z of [-0.74, 0.74]) {
      s.box(0.06, 0.95, 0.06, IRON, { at: [-0.4, 0.2, z] }, 0.015);
      s.ring(0.12, 0.018, IRON, { at: [-0.4, 0.95, z * 0.88], rot: [0, Math.PI / 2, 0] });
    }
    for (let i = 0; i < 4; i++) s.box(0.06, 0.1, 1.56, WOOD, { at: [-0.38, 0.5 + i * 0.16, 0] }, 0.02);
    for (const z of [-0.35, 0.35]) s.ring(0.1, 0.015, IRON, { at: [-0.42, 1.18, z], rot: [0, Math.PI / 2, 0] }, Math.PI);
  },
  center: () => {
    const s = new Shape().tube(0.05, 0.04, 0.08, TERRA, {}, 10);
    bloom(s, 0, 0.14, 0, 0.05, PINK);
    s.tube(0.006, 0.006, 0.08, leaf(1), { at: [0, 0.06, 0] }, 4);
    return s;
  },
};

const ARCH_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'pedestal', stool: 'pedestal', arm: 'roll' },
  rug: [ROSE, '#ffe6ec'], frame: WHITE, cushion: '#ffd6e0', arm: WHITE, top: '#fff8ee', edge: WHITE, leg: WHITE, stool: '#ffd6e0',
  back(s) {
    // 白色鐵拱門，爬滿玫瑰
    for (const z of [-0.72, 0.72]) s.tube(0.03, 0.03, 1.2, WHITE, { at: [-0.4, 0.15, z] }, 8);
    s.ring(0.72, 0.03, WHITE, { at: [-0.4, 1.35, 0], rot: [0, Math.PI / 2, 0] }, Math.PI);
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * Math.PI;
      const [y, z] = [1.35 + Math.sin(a) * 0.72, Math.cos(a) * 0.72];
      s.ball(0.1, 0.07, 0.08, leaf(i), { at: [-0.4, y, z] }, 8);
      if (i % 2) rose(s, -0.33, y, z, 0.07, i % 4 === 1 ? ROSE : PINK);
    }
    for (const z of [-0.72, 0.72]) for (let k = 0; k < 4; k++) s.ball(0.08, 0.06, 0.07, leaf(k), { at: [-0.36, 0.4 + k * 0.25, z] }, 8);
    s.box(0.14, 0.5, 1.4, '#fff0f4', { at: [-0.36, 0.2, 0] }, 0.08);
  },
  center: () => {
    const s = new Shape().tube(0.03, 0.04, 0.12, '#bfe6ff', {}, 10);
    rose(s, 0, 0.18, 0, 0.045);
    rose(s, 0.04, 0.15, 0.03, 0.035, PINK);
    return s;
  },
};

const HEDGE_SEAT: SeatLook = {
  forms: { rug: 'leaf', table: 'trestle', stool: 'cube', arm: 'slab' },
  rug: [leaf(2), leaf(3)], frame: leaf(2), cushion: '#fff3d6', arm: leaf(0), top: WOOD, edge: DARK, leg: DARK, stool: leaf(1),
  back(s) {
    // 修剪成方塊和圓球的樹籬
    s.box(0.36, 0.9, 1.7, leaf(0), { at: [-0.38, 0.15, 0] }, 0.1);
    for (let i = 0; i < 18; i++) s.ball(0.06, 0.06, 0.06, leaf(i + 1), { at: [-0.2, 0.3 + (i % 3) * 0.25, -0.7 + Math.floor(i / 3) * 0.28] }, 6);
    for (const z of [-0.6, 0, 0.6]) s.tube(0.02, 0.02, 0.12, DARK, { at: [-0.38, 1.03, z] }, 5).ball(0.16, 0.16, 0.16, leaf(1), { at: [-0.38, 1.24, z] }, 12);
    for (const z of [-0.3, 0.3]) bloom(s, -0.19, 0.95, z, 0.06, z < 0 ? WHITE : YELLOW);
  },
  center: () => new Shape().box(0.12, 0.08, 0.08, TERRA, {}, 0.01).ball(0.07, 0.06, 0.05, leaf(1), { at: [0, 0.12, 0] }, 9),
};

// ---------- 全部 20 件 ----------

export const GARDEN_MODELS: Record<GardenKind, Build> = {
  benchSeat: (s) => seatSet(s, BENCH_SEAT),
  archSeat: (s) => seatSet(s, ARCH_SEAT),
  hedgeSeat: (s) => seatSet(s, HEDGE_SEAT),

  lawnRug(s) {
    // 長方形草皮，四邊種一圈小花
    s.box(2.2, 0.025, 1.6, leaf(2), {}, 0.01).box(2.05, 0.03, 1.45, '#8fd96a', {}, 0.01);
    for (let i = 0; i < 40; i++) s.box(0.015, 0.032, 0.05, '#6cc766', { at: [-0.95 + (i % 10) * 0.21 + (i % 3) * 0.03, 0, -0.6 + Math.floor(i / 10) * 0.4 + (i % 2) * 0.1], rot: [0, i, 0] }, 0);
    for (let i = 0; i < 14; i++) for (const z of [-0.74, 0.74]) s.put(new Shape().ball(0.05, 0.02, 0.05, [WHITE, PINK, YELLOW, LILAC][i % 4]!, {}, 7), { at: [-1.0 + i * 0.154, 0.03, z] });
  },
  stoneRug(s) {
    // 圓形碎石地上幾塊踏腳石，縫裡長小草
    disc(s, 0.95, 0.95, '#e2dccd', 0, 0, 0.015);
    for (let i = 0; i < 60; i++) disc(s, 0.02, 0.02, ['#c9c3b6', '#b5ae9f', '#f1ede4'][i % 3]!, Math.cos(i * 2.4) * (i / 60) * 0.88, Math.sin(i * 2.4) * (i / 60) * 0.88, 0.017);
    for (const [x, z, r] of [[-0.45, 0.3, 0.26], [0.05, -0.05, 0.3], [0.48, -0.38, 0.24], [0.42, 0.42, 0.18], [-0.4, -0.45, 0.2]] as const) {
      disc(s, r, r * 0.85, '#a8a294', x, z, 0.035, x);
      disc(s, r * 0.9, r * 0.75, STONE, x, z, 0.04, x);
    }
    ring(8, (a, i) => s.ball(0.05, 0.04, 0.03, leaf(i), { at: [Math.cos(a) * 0.62, 0.02, Math.sin(a) * 0.62] }, 6));
  },
  tulipRug(s) {
    // 一朵大鬱金香：三片花瓣、莖和葉子
    for (const [grow, c, t] of [[0.05, '#c9304e', 0.02], [0, ROSE, 0.026]] as const) {
      disc(s, 0.42 + grow, 0.5 + grow, c, 0, -0.3, t);
      disc(s, 0.28 + grow, 0.55 + grow, c, -0.38, -0.42, t, 0.3);
      disc(s, 0.28 + grow, 0.55 + grow, c, 0.38, -0.42, t, -0.3);
    }
    disc(s, 0.22, 0.35, '#ff8fa8', 0, -0.32, 0.03);
    s.box(0.07, 0.025, 0.85, leaf(2), { at: [0, 0, 0.55] }, 0.01);
    for (const side of [-1, 1]) disc(s, 0.16, 0.42, leaf(1), side * 0.22, 0.55, 0.022, side * 0.5);
  },

  tulipBox(s) {
    // 長條木花箱，一排五顏六色的鬱金香
    s.box(0.95, 0.32, 0.4, WOOD, {}, 0.02).box(0.99, 0.05, 0.44, DARK, { at: [0, 0.3, 0] }, 0.01).box(0.88, 0.02, 0.34, '#6b4b33', { at: [0, 0.32, 0] }, 0.01);
    for (let i = 0; i < 4; i++) s.box(0.02, 0.3, 0.41, DARK, { at: [-0.36 + i * 0.24, 0, 0] }, 0);
    [ROSE, YELLOW, PINK, LILAC, '#ff9a3c', WHITE, ROSE].forEach((c, i) => {
      const tall = 0.32 + (i % 3) * 0.07;
      const t = new Shape();
      tulip(t, 0, 0, tall, c);
      s.put(t, { at: [-0.39 + i * 0.13, 0.32, (i % 2) * 0.08 - 0.04] });
    });
  },
  rosebush(s) {
    // 圓圓的玫瑰花叢，種在陶盆裡
    s.tube(0.3, 0.24, 0.34, TERRA, {}, 14).tube(0.32, 0.32, 0.06, '#c4683c', { at: [0, 0.3, 0] }, 14);
    for (const [x, y, z, r, g] of [[0, 0.72, 0, 0.36, 0], [-0.2, 0.6, 0.12, 0.24, 1], [0.22, 0.62, 0.05, 0.25, 2], [0.02, 0.95, 0.05, 0.22, 3]] as const) s.ball(r, r * 0.85, r, leaf(g), { at: [x, y, z] }, 12);
    for (const [x, y, z, c] of [[-0.25, 0.75, 0.22, ROSE], [0.1, 0.9, 0.28, PINK], [0.3, 0.7, 0.2, ROSE], [-0.05, 0.6, 0.32, '#fff0a8'], [0.0, 1.08, 0.15, ROSE], [-0.3, 0.95, 0.05, PINK]] as const) rose(s, x, y, z, 0.07, c);
  },
  topiary(s) {
    // 剪成小兔子形狀的樹，坐在方形盆裡
    s.box(0.6, 0.34, 0.6, WHITE, {}, 0.03).box(0.64, 0.06, 0.64, '#e8e4dc', { at: [0, 0.32, 0] }, 0.02);
    s.tube(0.03, 0.04, 0.2, DARK, { at: [0, 0.36, 0] }, 6);
    s.ball(0.32, 0.34, 0.3, leaf(0), { at: [0, 0.82, 0] }, 16).ball(0.22, 0.21, 0.2, leaf(1), { at: [0, 1.28, 0.06] }, 14);
    for (const side of [-1, 1]) s.ball(0.07, 0.24, 0.06, leaf(1), { at: [side * 0.1, 1.6, 0.02], rot: [0, 0, side * -0.2] }, 10);
    s.ball(0.11, 0.1, 0.1, leaf(3), { at: [0, 0.68, -0.32] }, 10);
    for (const side of [-1, 1]) s.ball(0.025, 0.03, 0.02, INK, { at: [side * 0.08, 1.32, 0.25] }, 6);
    s.ball(0.03, 0.025, 0.02, PINK, { at: [0, 1.25, 0.27] }, 6);
    for (const [x, z, c] of [[0.2, 0.25, PINK], [-0.22, 0.24, YELLOW]] as const) bloom(s, x, 0.42, z, 0.05, c);
  },

  postLamp(s, glow) {
    // 墨綠色的鑄鐵路燈，玻璃燈箱和捲花
    s.tube(0.16, 0.2, 0.1, IRON, {}, 10).tube(0.035, 0.05, 1.6, IRON, { at: [0, 0.1, 0] }, 10);
    for (const side of [-1, 1]) s.ring(0.1, 0.012, IRON, { at: [side * 0.1, 1.4, 0] }, Math.PI * 1.3);
    s.box(0.2, 0.04, 0.2, IRON, { at: [0, 1.66, 0] }, 0.01);
    glow.box(0.16, 0.22, 0.16, WHITE, { at: [0, 1.7, 0] }, 0.01);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) s.box(0.02, 0.24, 0.02, IRON, { at: [dx * 0.09, 1.69, dz * 0.09] }, 0);
    s.tube(0.03, 0.17, 0.12, IRON, { at: [0, 1.92, 0], rot: [0, Math.PI / 4, 0] }, 4).ball(0.03, 0.04, 0.03, GOLD, { at: [0, 2.06, 0] }, 8);
    for (let k = 0; k < 6; k++) s.ball(0.05, 0.035, 0.03, leaf(k), { at: [Math.cos(k * 1.1) * 0.05, 0.3 + k * 0.18, Math.sin(k * 1.1) * 0.05 + 0.03] }, 7);
  },
  bellLamp(s, glow) {
    // 一根彎彎的鈴蘭花莖，垂著一顆顆發光的小鈴鐺
    s.tube(0.22, 0.26, 0.08, TERRA, {}, 14).ball(0.2, 0.05, 0.2, leaf(1), { at: [0, 0.08, 0] }, 10);
    const stem: [number, number][] = [[0, 0.08], [0.02, 0.5], [0.06, 0.9], [0.12, 1.3], [0.24, 1.58], [0.4, 1.66]];
    for (let i = 0; i < stem.length - 1; i++) {
      const [[x0, y0], [x1, y1]] = [stem[i]!, stem[i + 1]!];
      s.tube(0.02, 0.025, Math.hypot(x1 - x0, y1 - y0) + 0.02, leaf(1), { at: [x0, y0, 0], rot: [0, 0, -Math.atan2(x1 - x0, y1 - y0)] }, 6);
    }
    for (const side of [-1, 1]) s.ball(0.07, 0.5, 0.02, leaf(0), { at: [side * 0.09, 0.55, 0.02], rot: [0, 0.3, side * -0.18] }, 10);
    for (const [x, y] of [[0.1, 1.38], [0.2, 1.5], [0.3, 1.55], [0.4, 1.52]] as const) {
      s.tube(0.004, 0.004, 0.08, leaf(1), { at: [x, y - 0.04, 0] }, 3);
      glow.tube(0.025, 0.065, 0.1, WHITE, { at: [x, y - 0.16, 0] }, 10);
    }
  },

  pottingBench(s, _glow, deco) {
    // 園藝工作台：兩層板子，背板上掛著小工具
    for (const x of [-0.64, 0.64]) for (const z of [-0.24, 0.24]) s.box(0.06, z < 0 ? 1.5 : 0.82, 0.06, DARK, { at: [x, 0, z] }, 0.01);
    s.box(1.36, 0.05, 0.56, WOOD, { at: [0, 0.77, 0] }, 0.015).box(1.36, 0.04, 0.5, WOOD, { at: [0, 0.2, 0] }, 0.015);
    s.box(1.34, 0.6, 0.03, '#d9b98a', { at: [0, 0.85, -0.25] }, 0.01).box(1.34, 0.05, 0.16, DARK, { at: [0, 1.42, -0.2] }, 0.01);
    for (let i = 0; i < 5; i++) s.box(0.02, 0.6, 0.032, '#c8a576', { at: [-0.54 + i * 0.27, 0.85, -0.235] }, 0);
    s.box(0.04, 0.22, 0.02, '#9aa0a8', { at: [-0.3, 1.0, -0.22] }, 0.005).box(0.12, 0.1, 0.02, '#9aa0a8', { at: [-0.3, 1.18, -0.22] }, 0.01);
    s.tube(0.008, 0.008, 0.25, DARK, { at: [0.3, 0.95, -0.22] }, 4).box(0.1, 0.05, 0.02, '#9aa0a8', { at: [0.3, 1.2, -0.22] }, 0.005);
    s.tube(0.06, 0.08, 0.12, TERRA, { at: [0.5, 1.45, -0.2] }, 10).ball(0.08, 0.06, 0.06, leaf(2), { at: [0.5, 1.6, -0.2] }, 8);
    for (const x of [-0.42, -0.14, 0.14, 0.42]) {
      deco.tube(0.08, 0.06, 0.12, TERRA, { at: [x, 0.82, 0] }, 10).ball(0.08, 0.08, 0.08, leaf(Math.round((x + 0.42) * 10)), { at: [x, 0.98, 0] }, 9);
      deco.tube(0.07, 0.05, 0.1, '#c4683c', { at: [x, 0.24, 0] }, 10);
    }
  },
  glassCase(s, glow, deco) {
    // 小溫室造型的玻璃櫃：白框、斜屋頂、三層板
    s.box(1.2, 0.08, 0.55, WHITE, {}, 0.02);
    for (const x of [-0.58, 0.58]) for (const z of [-0.25, 0.25]) s.box(0.04, 1.5, 0.04, WHITE, { at: [x, 0.08, z] }, 0.01);
    for (const y of [0.18, 0.68, 1.18]) s.box(1.14, 0.03, 0.5, '#e8f6ef', { at: [0, y - 0.03, 0] }, 0.01);
    for (const side of [-1, 1]) s.box(0.66, 0.03, 0.56, WHITE, { at: [side * 0.29, 1.62, 0], rot: [0, 0, side * -0.55] }, 0.01).box(0.64, 0.02, 0.52, '#d8f3e6', { at: [side * 0.28, 1.63, 0], rot: [0, 0, side * -0.55] }, 0);
    s.box(0.04, 0.04, 0.56, WHITE, { at: [0, 1.78, 0] }, 0.01).ball(0.04, 0.04, 0.04, GOLD, { at: [0, 1.84, 0.26] }, 8);
    glow.ball(0.03, 0.03, 0.03, WHITE, { at: [-0.3, 1.5, 0.1] }, 6).ball(0.03, 0.03, 0.03, WHITE, { at: [0.3, 1.5, 0.1] }, 6);
    for (const [y, xs] of [[1.18, [-0.3, 0, 0.3]], [0.68, [-0.3, 0, 0.3]], [0.18, [-0.3, 0, 0.3]]] as const) for (const x of xs) {
      deco.tube(0.07, 0.05, 0.1, [TERRA, WHITE, '#bfe6ff'][(y * 10) % 3 | 0]!, { at: [x, y, 0] }, 10);
      deco.put(new Shape().tube(0.01, 0.01, 0.1, leaf(1), {}, 4).ball(0.05, 0.05, 0.05, [ROSE, YELLOW, LILAC, PINK][Math.abs(Math.round(x * 10 + y * 10)) % 4]!, { at: [0, 0.12, 0] }, 8), { at: [x, y + 0.1, 0] });
    }
  },
  barrow(s, _glow, deco) {
    // 木頭手推車：前面一個輪子，後面兩根把手，車斗裡放東西
    s.box(0.9, 0.3, 0.6, '#7fb8d8', { at: [0, 0.3, 0] }, 0.05).box(0.84, 0.04, 0.54, '#5a8fae', { at: [0, 0.48, 0] }, 0.01);
    s.ring(0.17, 0.035, INK, { at: [0.5, 0.18, 0], rot: [0, 0, 0] }).tube(0.06, 0.06, 0.08, '#9aa0a8', { at: [0.5, 0.18, -0.04], rot: [Math.PI / 2, 0, 0] }, 10);
    for (const z of [-0.22, 0.22]) {
      s.tube(0.022, 0.022, 0.75, DARK, { at: [-0.55, 0.62, z], rot: [0, 0, -1.35] }, 6);
      s.box(0.04, 0.3, 0.04, DARK, { at: [-0.3, 0, z] }, 0.01);
    }
    for (const x of [-0.25, 0, 0.25]) deco.ball(0.1, 0.1, 0.1, [ROSE, YELLOW, '#ff9a3c'][Math.round(x * 4 + 1)]!, { at: [x, 0.6, 0] }, 10).ball(0.04, 0.03, 0.04, leaf(1), { at: [x, 0.7, 0] }, 6);
  },

  gnome(s) {
    // 尖帽子、大鬍子的花園小矮人，抱著一朵花
    s.tube(0.2, 0.24, 0.08, STONE, {}, 12);
    s.ball(0.2, 0.25, 0.18, '#5a8fe0', { at: [0, 0.32, 0] }, 14).box(0.4, 0.05, 0.36, '#6e4a32', { at: [0, 0.3, 0] }, 0.02);
    s.ball(0.15, 0.14, 0.14, '#ffd6b8', { at: [0, 0.62, 0.02] }, 14).ball(0.04, 0.04, 0.04, '#ffab8a', { at: [0, 0.6, 0.16] }, 8);
    s.ball(0.15, 0.18, 0.08, WHITE, { at: [0, 0.48, 0.12] }, 12);
    for (const side of [-1, 1]) s.ball(0.022, 0.025, 0.015, INK, { at: [side * 0.06, 0.66, 0.14] }, 6);
    s.tube(0.001, 0.17, 0.42, '#e8402e', { at: [0, 0.7, 0], rot: [-0.18, 0, 0] }, 14);
    for (const side of [-1, 1]) s.ball(0.06, 0.06, 0.06, '#ffd6b8', { at: [side * 0.18, 0.38, 0.12] }, 8);
    s.tube(0.008, 0.008, 0.2, leaf(1), { at: [0.12, 0.32, 0.18] }, 4);
    bloom(s, 0.12, 0.55, 0.2, 0.06, YELLOW);
  },
  ladybug(s) {
    // 瓢蟲搖搖馬：紅殼黑點，底下兩條弧形底座
    const bend = Math.asin(0.5 / 1.2);
    const arc = new Shape().add(new THREE.TorusGeometry(1.2, 0.035, 8, 20, bend * 2), DARK, { rot: [0, 0, -Math.PI / 2 - bend] });
    for (const x of [-0.3, 0.3]) s.put(arc, { at: [x, 1.235, 0], rot: [0, Math.PI / 2, 0] });
    s.ball(0.34, 0.24, 0.48, '#e8402e', { at: [0, 0.42, -0.05] }, 18);
    s.box(0.02, 0.16, 0.88, INK, { at: [0, 0.48, -0.05] }, 0.01);
    for (const [x, z, r] of [[-0.18, -0.2, 0.07], [0.18, -0.25, 0.06], [-0.2, 0.12, 0.06], [0.2, 0.1, 0.07], [0, -0.42, 0.05]] as const) s.ball(r, r * 0.6, r, INK, { at: [x, 0.58, z] }, 8);
    s.ball(0.2, 0.18, 0.16, INK, { at: [0, 0.48, 0.46] }, 14);
    for (const side of [-1, 1]) {
      s.ball(0.05, 0.05, 0.03, WHITE, { at: [side * 0.08, 0.54, 0.6] }, 8).ball(0.025, 0.025, 0.02, INK, { at: [side * 0.08, 0.54, 0.62] }, 6);
      s.tube(0.008, 0.008, 0.22, INK, { at: [side * 0.06, 0.62, 0.5], rot: [0.5, 0, side * -0.35] }, 4).ball(0.03, 0.03, 0.03, INK, { at: [side * 0.13, 0.8, 0.6] }, 6);
      s.box(0.04, 0.04, 0.24, YELLOW, { at: [side * 0.12, 0.62, 0.24] }, 0.015);
    }
  },
  scarecrow(s) {
    // 稻草人：十字木架、格子襯衫、草帽和稻草
    s.tube(0.03, 0.04, 1.6, DARK, {}, 6).box(1.0, 0.05, 0.05, DARK, { at: [0, 1.15, 0] }, 0.01);
    s.box(0.42, 0.55, 0.22, '#5a8fe0', { at: [0, 0.68, 0] }, 0.06);
    for (let i = 0; i < 4; i++) s.box(0.43, 0.025, 0.225, '#e8402e', { at: [0, 0.74 + i * 0.1, 0] }, 0);
    for (const side of [-1, 1]) {
      s.box(0.3, 0.14, 0.16, '#5a8fe0', { at: [side * 0.34, 1.08, 0] }, 0.04);
      for (let k = 0; k < 4; k++) s.box(0.012, 0.1, 0.012, YELLOW, { at: [side * (0.5 + k * 0.015), 1.06 - k * 0.02, -0.03 + k * 0.02], rot: [0, 0, side * (0.6 + k * 0.2)] }, 0);
    }
    s.ball(0.18, 0.19, 0.17, '#f3d9a8', { at: [0, 1.42, 0] }, 14);
    for (const side of [-1, 1]) s.box(0.06, 0.012, 0.01, INK, { at: [side * 0.07, 1.47, 0.17], rot: [0, 0, Math.PI / 4] }, 0).box(0.06, 0.012, 0.01, INK, { at: [side * 0.07, 1.47, 0.17], rot: [0, 0, -Math.PI / 4] }, 0);
    s.ring(0.05, 0.01, INK, { at: [0, 1.37, 0.17], rot: [0, 0, Math.PI] }, Math.PI);
    s.tube(0.34, 0.36, 0.03, '#e8c06a', { at: [0, 1.56, 0] }, 16).tube(0.15, 0.18, 0.14, '#e8c06a', { at: [0, 1.58, 0] }, 14).tube(0.185, 0.185, 0.03, '#e8402e', { at: [0, 1.6, 0] }, 14);
    s.ball(0.06, 0.05, 0.04, ROSE, { at: [0.14, 1.66, 0.1] }, 8);
  },
  birdBath(s) {
    // 石頭小鳥浴盆，盆邊停著兩隻小鳥
    s.tube(0.24, 0.3, 0.1, STONE, {}, 12).tube(0.08, 0.12, 0.6, '#d6d0c3', { at: [0, 0.1, 0] }, 10);
    s.tube(0.42, 0.14, 0.18, STONE, { at: [0, 0.7, 0] }, 18).tube(0.37, 0.37, 0.02, '#8fd3ff', { at: [0, 0.868, 0] }, 18).stir(ripple([0, 0.86, 0], 0.37));
    for (const [a, c] of [[0.6, '#ff9a3c'], [2.6, '#6ec3e8']] as const) {
      const [x, z] = [Math.cos(a) * 0.38, Math.sin(a) * 0.38];
      s.ball(0.08, 0.07, 0.1, c, { at: [x, 0.96, z], rot: [0, -a, 0] }, 10).ball(0.05, 0.05, 0.05, c, { at: [x + Math.cos(a) * 0.02, 1.05, z + Math.sin(a) * 0.02 + 0.06] }, 8);
      s.tube(0.001, 0.015, 0.04, YELLOW, { at: [x, 1.05, z + 0.11], rot: [Math.PI / 2, 0, 0] }, 6);
    }
    for (let k = 0; k < 5; k++) s.ball(0.06, 0.05, 0.04, leaf(k), { at: [Math.cos(k * 1.3) * 0.12, 0.2 + k * 0.1, Math.sin(k * 1.3) * 0.12] }, 7);
  },
  tierFountain(s) {
    // 三層石頭噴泉，水從上面一層層流下來
    s.tube(0.68, 0.7, 0.28, STONE, {}, 22).tube(0.6, 0.6, 0.03, '#8fd3ff', { at: [0, 0.26, 0] }, 22).stir(ripple([0, 0.26, 0], 0.6));
    s.tube(0.1, 0.14, 0.6, '#d6d0c3', { at: [0, 0.28, 0] }, 12).tube(0.42, 0.14, 0.14, STONE, { at: [0, 0.86, 0] }, 18).tube(0.37, 0.37, 0.02, '#8fd3ff', { at: [0, 0.99, 0] }, 18).stir(ripple([0, 0.99, 0], 0.37));
    s.tube(0.07, 0.1, 0.4, '#d6d0c3', { at: [0, 1.0, 0] }, 10).tube(0.24, 0.08, 0.1, STONE, { at: [0, 1.38, 0] }, 14).tube(0.2, 0.2, 0.02, '#8fd3ff', { at: [0, 1.47, 0] }, 14).stir(ripple([0, 1.47, 0], 0.2));
    s.ball(0.06, 0.12, 0.06, '#bfe6ff', { at: [0, 1.6, 0] }, 10).stir(flame([0, 1.48, 0]));
    // 一條水柱、一顆往下掉的水滴，輪流
    ring(10, (a, i) => {
      const at: [number, number, number] = [Math.cos(a) * 0.42, 0.82, Math.sin(a) * 0.42];
      s.ball(0.022, 0.16, 0.022, '#bfe6ff', { at }, 6).ball(0.04, 0.07, 0.04, '#ffffff', { at: [at[0], 0.94, at[2]] }, 6).stir(stream([at[0], 0.94, at[2]], [Math.cos(a) * 0.06, -0.6, Math.sin(a) * 0.06], 1.1 + (i % 3) * 0.12));
    });
    ring(8, (a, i) => {
      const at: [number, number, number] = [Math.cos(a) * 0.24, 1.32, Math.sin(a) * 0.24];
      s.ball(0.018, 0.1, 0.018, '#bfe6ff', { at }, 6).ball(0.03, 0.05, 0.03, '#ffffff', { at: [at[0], 1.42, at[2]] }, 6).stir(stream([at[0], 1.42, at[2]], [Math.cos(a) * 0.05, -0.38, Math.sin(a) * 0.05], 1.3 + (i % 3) * 0.12));
    });
    for (const [a, c] of [[0.4, ROSE], [2.5, YELLOW], [4.5, LILAC]] as const) bloom(s, Math.cos(a) * 0.72, 0.18, Math.sin(a) * 0.72 + 0.03, 0.06, c);
  },
  gazebo(s, glow) {
    // 白色八角涼亭：柱子、圓頂和吊燈
    s.tube(0.85, 0.85, 0.12, '#e8e4dc', {}, 8);
    ring(8, (a, i) => {
      s.tube(0.04, 0.045, 1.5, WHITE, { at: [Math.cos(a) * 0.72, 0.12, Math.sin(a) * 0.72] }, 8);
      if (i > 1 && i < 7 && i !== 2) s.box(0.55, 0.05, 0.04, WHITE, { at: [Math.cos(a + 0.39) * 0.67, 0.5, Math.sin(a + 0.39) * 0.67], rot: [0, -a - 0.39 + Math.PI / 2, 0] }, 0.01);
      s.ball(0.08, 0.06, 0.06, leaf(i), { at: [Math.cos(a) * 0.74, 1.2 - (i % 3) * 0.2, Math.sin(a) * 0.74] }, 7);
      if (i % 2) s.ball(0.05, 0.05, 0.05, i % 4 === 1 ? ROSE : PINK, { at: [Math.cos(a) * 0.78, 1.3, Math.sin(a) * 0.78] }, 7);
    });
    s.tube(0.88, 0.88, 0.08, WHITE, { at: [0, 1.62, 0] }, 8).ball(0.85, 0.48, 0.85, '#bfe0c8', { at: [0, 1.66, 0] }, 16);
    s.tube(0.02, 0.06, 0.2, WHITE, { at: [0, 2.12, 0] }, 8).ball(0.05, 0.06, 0.05, GOLD, { at: [0, 2.36, 0] }, 8);
    s.tube(0.006, 0.006, 0.3, IRON, { at: [0, 1.32, 0] }, 4);
    glow.ball(0.08, 0.1, 0.08, WHITE, { at: [0, 1.25, 0] }, 10);
  },
};
