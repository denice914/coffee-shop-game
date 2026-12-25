// 第十一套家具：馬戲團。條紋帳篷、大鼓、爆米花、跳火圈、砲彈和小小旋轉木馬，每件外形都不同。
import type { CircusKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { turntable } from './stirring.ts';

const RED = '#e8394a';
const CREAM = '#fff4dc';
const BLUE = '#3f6fd8';
const YELLOW = '#ffc93c';
const PURPLE = '#8a4fd1';
const GREEN = '#3fbf7a';
const DARK = '#5a2a3a';
const PINK = '#ff8fb8';

/** 紅白相間的條紋，沿著 z 排成一片 */
function stripes(s: Shape, w: number, h: number, d: number, count: number, at: [number, number, number], a = RED, b = WHITE): void {
  for (let i = 0; i < count; i++) s.box(w, h, d / count, i % 2 ? b : a, { at: [at[0], at[1], at[2] - d / 2 + (i + 0.5) * (d / count)] }, 0.01);
}

// ---------- 座位 ----------

const TENT_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'drum', stool: 'cube', arm: 'balls' },
  rug: [YELLOW, RED], frame: DARK, cushion: RED, arm: YELLOW, top: CREAM, edge: GOLD, leg: BLUE, stool: BLUE,
  back(s) {
    // 紅白條紋的帳篷布當靠背，頂上是三角旗和金色尖頂
    stripes(s, 0.16, 1.0, 1.7, 8, [-0.42, 0.25, 0]);
    for (let i = 0; i < 4; i++) s.tube(0.001, 0.22, 0.3, i % 2 ? RED : WHITE, { at: [-0.42, 1.25, -0.64 + i * 0.43], scale: [0.4, 1, 1] }, 4);
    s.tube(0.02, 0.02, 0.4, GOLD, { at: [-0.42, 1.2, 0] }, 6);
    s.put(star(0.12, 0.04, GOLD), { at: [-0.42, 1.68, 0], rot: [0, Math.PI / 2, 0] });
  },
  center: () => new Shape().tube(0.05, 0.04, 0.1, RED, {}, 10).ball(0.06, 0.05, 0.06, CREAM, { at: [0, 0.12, 0] }, 8),
};

const DRUM_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'pedestal', arm: 'roll' },
  rug: [BLUE, YELLOW], frame: BLUE, cushion: YELLOW, arm: BLUE, top: WHITE, edge: RED, leg: GOLD, stool: RED,
  back(s) {
    // 一面立起來的大鼓：藍色鼓身、白色鼓皮、金色的鼓釘和交叉的繩子
    s.tube(0.72, 0.72, 0.22, BLUE, { at: [-0.53, 0.88, 0], rot: [0, 0, Math.PI / 2] }, 28);
    s.tube(0.66, 0.66, 0.23, WHITE, { at: [-0.535, 0.88, 0], rot: [0, 0, Math.PI / 2] }, 28);
    for (const x of [-0.42, -0.65]) s.ring(0.72, 0.03, RED, { at: [x, 0.88, 0], rot: [0, Math.PI / 2, 0] });
    ring(10, (a) => s.ball(0.035, 0.035, 0.035, GOLD, { at: [-0.42, 0.88 + Math.sin(a) * 0.72, Math.cos(a) * 0.72] }, 6));
    for (const side of [-1, 1]) s.tube(0.03, 0.03, 0.6, '#ffe4a8', { at: [-0.36, 0.55, side * 0.25], rot: [side * 0.6, 0, 0] }, 6).ball(0.06, 0.06, 0.06, RED, { at: [-0.36, 1.05, side * 0.5] }, 8);
  },
  center: () => new Shape().tube(0.07, 0.07, 0.06, RED, {}, 12).tube(0.06, 0.06, 0.065, WHITE, {}, 12),
};

const POPCORN_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'four' },
  rug: [RED, CREAM], top: CREAM, edge: RED, leg: WHITE,
  chair(s) {
    // 爆米花盒子做的椅子：紅白直條紋、上緣冒出一顆顆爆米花當椅背
    for (let i = 0; i < 6; i++) s.box(0.09, 0.46, 0.55, i % 2 ? WHITE : RED, { at: [-0.22 + i * 0.09, 0, 0] }, 0.01);
    s.box(0.56, 0.06, 0.58, CREAM, { at: [0, 0.42, 0] }, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.08, 0.6, 0.11, i % 2 ? WHITE : RED, { at: [-0.25, 0.46, -0.22 + i * 0.11] }, 0.01);
    for (let i = 0; i < 9; i++) s.ball(0.07, 0.06, 0.07, i % 3 ? CREAM : YELLOW, { at: [-0.24 + (i % 2) * 0.05, 1.08 + (i % 3) * 0.04, -0.26 + i * 0.065] }, 7);
  },
  center: () => {
    const c = new Shape();
    for (let i = 0; i < 4; i++) c.box(0.025, 0.14, 0.1, i % 2 ? WHITE : RED, { at: [-0.04 + i * 0.026, 0, 0] }, 0);
    for (let i = 0; i < 5; i++) c.ball(0.025, 0.02, 0.025, CREAM, { at: [-0.04 + i * 0.02, 0.15, (i % 2) * 0.03 - 0.015] }, 6);
    return c;
  },
};

const HOOP_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [RED, YELLOW], top: YELLOW, edge: RED, leg: PURPLE,
  chair(s) {
    // 表演用的高台凳，背後立著一個綁著火焰緞帶的大圓圈
    s.tube(0.28, 0.32, 0.42, PURPLE, {}, 18).tube(0.3, 0.3, 0.06, GOLD, { at: [0, 0.42, 0] }, 18);
    for (let i = 0; i < 6; i++) s.put(star(0.05, 0.02, GOLD), { at: [Math.cos(i) * 0.3, 0.22, Math.sin(i) * 0.3], rot: [0, -i + Math.PI / 2, 0] });
    s.ring(0.45, 0.04, '#d8dde6', { at: [-0.3, 1.0, 0], rot: [0, Math.PI / 2, 0] });
    for (const side of [-1, 1]) s.tube(0.025, 0.025, 0.58, DARK, { at: [-0.3, 0, side * 0.45] }, 6);
    ring(8, (a) => s.ball(0.05, 0.11, 0.05, ['#ff6a1f', '#ffc93c'][Math.round(a) % 2]!, { at: [-0.3, 1.0 + Math.sin(a) * 0.48, Math.cos(a) * 0.48], rot: [Math.cos(a) * 0.5, 0, 0] }, 7));
  },
  center: () => new Shape().ring(0.06, 0.015, RED, { rot: [Math.PI / 2, 0, 0], at: [0, 0.02, 0] }).ball(0.04, 0.04, 0.04, YELLOW, { at: [0, 0.05, 0] }, 8),
};

// ---------- 全部 20 件 ----------

export const CIRCUS_MODELS: Record<CircusKind, Build> = {
  tentSeat: (s) => seatSet(s, TENT_SEAT),
  drumSeat: (s) => seatSet(s, DRUM_SEAT),
  popcornDining: (s) => diningSet(s, POPCORN_DINING),
  hoopDining: (s) => diningSet(s, HOOP_DINING),

  arenaRug(s) {
    // 表演場地的圓台：紅色外圈、一圈金色星星、中間黃色
    disc(s, 1, 1, RED, 0, 0, 0.02);
    disc(s, 0.82, 0.82, WHITE, 0, 0, 0.024);
    disc(s, 0.76, 0.76, YELLOW, 0, 0, 0.028);
    ring(10, (a) => s.put(star(0.07, 0.01, GOLD), { at: [Math.cos(a) * 0.9, 0.03, Math.sin(a) * 0.9], rot: [-Math.PI / 2, 0, a] }));
    s.put(star(0.3, 0.01, RED), { at: [0, 0.032, 0], rot: [-Math.PI / 2, 0, 0] });
  },
  tentRug(s) {
    // 一排排彩色三角旗攤平在藍底上
    s.box(2.4, 0.02, 1.6, BLUE, {}, 0.01);
    const colors = [RED, YELLOW, GREEN, PINK, WHITE];
    for (let row = 0; row < 3; row++) {
      s.box(2.3, 0.022, 0.03, WHITE, { at: [0, 0, -0.55 + row * 0.5] }, 0);
      for (let i = 0; i < 8; i++) s.tube(0.001, 0.13, 0.024, colors[(i + row) % 5]!, { at: [-1.0 + i * 0.285, 0.002, -0.45 + row * 0.5], scale: [1, 1, 1.6], rot: [0, Math.PI / 6, 0] }, 3);
    }
  },

  balloonPlant(s) {
    // 條紋花盆裡插著彩色氣球，細繩彎彎的
    stripes(s, 0.4, 0.4, 0.4, 5, [0, 0, 0], BLUE, WHITE);
    s.tube(0.21, 0.21, 0.04, YELLOW, { at: [0, 0.4, 0] }, 14);
    const balloons: [number, number, number, string][] = [[0, 1.6, 0, RED], [-0.22, 1.4, 0.1, YELLOW], [0.22, 1.45, -0.05, GREEN], [0.05, 1.28, 0.2, PINK], [-0.08, 1.3, -0.2, PURPLE]];
    for (const [x, y, z, c] of balloons) {
      s.tube(0.004, 0.004, y - 0.5, '#888888', { at: [x * 0.2, 0.42, z * 0.2], rot: [z * 0.25, 0, -x * 0.25] }, 3);
      s.ball(0.15, 0.19, 0.15, c, { at: [x, y + 0.05, z] }, 12).tube(0.001, 0.03, 0.05, c, { at: [x, y - 0.17, z] }, 6);
    }
  },
  elephantTopiary(s) {
    // 修剪成小象形狀的綠樹：圓身體、大耳朵、捲起來的鼻子，戴著紅色小帽
    s.box(0.5, 0.35, 0.5, RED, {}, 0.05).box(0.55, 0.05, 0.55, YELLOW, { at: [0, 0.35, 0] }, 0.02);
    const leaf = '#3d9650';
    s.ball(0.32, 0.26, 0.24, leaf, { at: [-0.05, 0.75, 0] }, 14);
    for (const [x, z] of [[-0.25, -0.12], [-0.25, 0.12], [0.15, -0.12], [0.15, 0.12]] as const) s.tube(0.07, 0.07, 0.25, leaf, { at: [x, 0.4, z] }, 8);
    s.ball(0.2, 0.19, 0.18, leaf, { at: [0.28, 0.98, 0] }, 12);
    for (const side of [-1, 1]) s.ball(0.04, 0.17, 0.14, '#4fae62', { at: [0.22, 1.0, side * 0.2] }, 10);
    for (let i = 0; i < 5; i++) s.ball(0.06 - i * 0.006, 0.06 - i * 0.006, 0.06 - i * 0.006, leaf, { at: [0.45 + Math.sin(i * 0.6) * 0.12, 0.92 - i * 0.08 + (i > 3 ? 0.1 : 0), 0] }, 8);
    s.tube(0.001, 0.08, 0.16, RED, { at: [0.28, 1.15, 0] }, 10).ball(0.03, 0.03, 0.03, YELLOW, { at: [0.28, 1.32, 0] }, 6);
  },

  spotLamp(s, glow) {
    // 三腳架上的大聚光燈，斜斜朝向前方
    for (const a of [0.4, 2.5, 4.6]) s.tube(0.02, 0.025, 1.3, DARK, { at: [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32], rot: [-Math.sin(a) * 0.24, 0, Math.cos(a) * 0.24] }, 6);
    s.ball(0.06, 0.06, 0.06, DARK, { at: [0, 1.25, 0] }, 8);
    const head = new Shape().tube(0.2, 0.14, 0.45, '#2a2a33', { rot: [Math.PI / 2, 0, 0] }, 16).ring(0.2, 0.03, GOLD, { at: [0, 0, 0] });
    s.put(head, { at: [0, 1.4, -0.15], rot: [-0.5, 0, 0] });
    glow.tube(0.17, 0.17, 0.02, WHITE, { at: [0, 1.4, -0.15], rot: [Math.PI / 2 - 0.5, 0, 0] }, 16);
  },
  marqueeLamp(s, glow) {
    // 一顆大星星立在柱子上，邊緣排滿小燈泡
    s.tube(0.25, 0.28, 0.1, RED, {}, 16).tube(0.03, 0.03, 1.1, GOLD, { at: [0, 0.1, 0] }, 8);
    s.put(star(0.42, 0.12, RED), { at: [0, 1.5, 0] });
    s.put(star(0.34, 0.13, YELLOW), { at: [0, 1.5, 0.01] });
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const r = (i % 2 ? 0.52 : 1) * 0.36;
      glow.ball(0.035, 0.035, 0.035, WHITE, { at: [Math.cos(a) * r, 1.5 + Math.sin(a) * r, 0.08] }, 8);
    }
  },

  ticketBooth(s, glow, deco) {
    // 小小售票亭：條紋屋頂、圓窗口，前面兩層放商品
    s.box(1.2, 1.4, 0.6, BLUE, { at: [0, 0, -0.05] }, 0.04);
    s.box(1.24, 0.06, 0.66, GOLD, { at: [0, 0.4, 0] }, 0.02).box(1.24, 0.06, 0.66, GOLD, { at: [0, 0.9, 0] }, 0.02);
    s.box(1.1, 0.9, 0.04, '#2d4f9e', { at: [0, 0.03, 0.23] }, 0.01);
    s.ring(0.18, 0.03, GOLD, { at: [0, 1.18, 0.26] });
    glow.tube(0.16, 0.16, 0.02, WHITE, { at: [0, 1.18, 0.25], rot: [Math.PI / 2, 0, 0] }, 16);
    for (let i = 0; i < 8; i++) s.tube(0.001, 0.45, 0.5, i % 2 ? RED : WHITE, { at: [0, 1.4, -0.05], rot: [0, (i * Math.PI) / 4, 0], scale: [1, 1, 0.35] }, 3);
    s.ball(0.06, 0.06, 0.06, GOLD, { at: [0, 1.92, -0.05] }, 8);
    deco.box(0.4, 0.06, 0.2, RED, { at: [-0.3, 0.46, 0.1] }, 0.01).box(0.4, 0.06, 0.2, YELLOW, { at: [0.3, 0.96, 0.1] }, 0.01);
  },
  peanutCart(s, _glow, deco) {
    // 有大車輪的花生推車，頂上撐著紅白小傘
    for (const z of [-0.33, 0.33]) s.tube(0.28, 0.28, 0.05, DARK, { at: [-0.3, 0.28, z], rot: [Math.PI / 2, 0, 0] }, 18).ring(0.26, 0.03, YELLOW, { at: [-0.3, 0.28, z + 0.03] });
    s.box(1.1, 0.5, 0.6, RED, { at: [0.1, 0.25, 0] }, 0.05).box(1.15, 0.06, 0.66, YELLOW, { at: [0.1, 0.7, 0] }, 0.02);
    s.tube(0.04, 0.04, 0.3, DARK, { at: [0.62, 0.3, 0], rot: [0, 0, -1.1] }, 6);
    s.tube(0.02, 0.02, 0.8, WHITE, { at: [0.1, 0.72, 0] }, 6);
    for (let i = 0; i < 8; i++) s.tube(0.001, 0.55, 0.22, i % 2 ? RED : WHITE, { at: [0.1, 1.28, 0], rot: [0, (i * Math.PI) / 4, 0], scale: [1, 1, 0.42] }, 3);
    for (let i = 0; i < 6; i++) deco.ball(0.05, 0.03, 0.03, '#d8a464', { at: [-0.15 + i * 0.08, 0.78, (i % 2) * 0.1 - 0.05] }, 6);
  },

  cannon(s) {
    // 架在輪子上的彩色大砲，砲口塞著星星
    for (const z of [-0.32, 0.32]) {
      s.tube(0.3, 0.3, 0.08, '#8a5a3a', { at: [-0.1, 0.3, z - 0.04], rot: [Math.PI / 2, 0, 0] }, 18);
      ring(8, (a) => s.tube(0.02, 0.02, 0.3, YELLOW, { at: [-0.1, 0.3, z], rot: [0, 0, a] }, 4));
    }
    s.box(0.7, 0.2, 0.5, '#8a5a3a', { at: [-0.1, 0.2, 0] }, 0.04);
    const barrel = new Shape().tube(0.25, 0.2, 1.2, PURPLE, {}, 18);
    for (const y of [0.15, 0.55, 0.95]) barrel.ring(0.25 - y * 0.04, 0.04, GOLD, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    barrel.ring(0.2, 0.05, GOLD, { at: [0, 1.2, 0], rot: [Math.PI / 2, 0, 0] });
    s.put(barrel, { at: [-0.3, 0.45, 0], rot: [0, 0, -1.0] });
    s.put(star(0.14, 0.06, YELLOW), { at: [0.72, 1.12, 0], rot: [0, Math.PI / 2, -0.6] });
  },
  miniCarousel(s) {
    // 圓頂條紋旋轉木馬：中間一根金柱，三匹小馬上上下下
    s.tube(0.75, 0.75, 0.18, RED, {}, 28).tube(0.72, 0.72, 0.02, GOLD, { at: [0, 0.18, 0] }, 28);
    s.tube(0.06, 0.06, 1.7, GOLD, { at: [0, 0.2, 0] }, 10);
    const still = s.pieces.length;
    for (let i = 0; i < 12; i++) s.tube(0.001, 0.8, 0.45, i % 2 ? RED : WHITE, { at: [0, 1.6, 0], rot: [0, (i * Math.PI) / 6, 0], scale: [1, 1, 0.27] }, 3);
    s.tube(0.8, 0.8, 0.08, YELLOW, { at: [0, 1.55, 0] }, 28);
    ring(12, (a) => s.ball(0.04, 0.04, 0.04, WHITE, { at: [Math.cos(a) * 0.8, 1.59, Math.sin(a) * 0.8] }, 6));
    s.ball(0.08, 0.08, 0.08, GOLD, { at: [0, 2.08, 0] }, 10);
    ring(3, (a, i) => {
      const [x, z] = [Math.cos(a) * 0.5, Math.sin(a) * 0.5];
      const y = 0.55 + i * 0.12;
      s.tube(0.015, 0.015, 1.35, GOLD, { at: [x, 0.2, z] }, 5);
      const horse = new Shape().ball(0.22, 0.11, 0.09, [WHITE, PINK, '#bfe3ff'][i]!, {}, 12).ball(0.08, 0.1, 0.07, [WHITE, PINK, '#bfe3ff'][i]!, { at: [0.2, 0.14, 0], rot: [0, 0, -0.4] }, 10);
      horse.box(0.12, 0.04, 0.2, [RED, BLUE, PURPLE][i]!, { at: [0, 0.08, 0] }, 0.02);
      for (const dx of [-0.13, 0.12]) horse.tube(0.025, 0.02, 0.2, [WHITE, PINK, '#bfe3ff'][i]!, { at: [dx, -0.25, 0], rot: [0, 0, dx * 3] }, 5);
      s.put(horse, { at: [x, y, z], rot: [0, -a - Math.PI / 2, 0] });
    });
    // 底座不動，頂蓋和小馬一起慢慢轉
    s.stir(turntable([0, 0, 0], 0.55), s.pieces.length - still);
  },

  clownPoster(s) {
    // 圓角海報板：藍底上一張小丑臉，紅鼻子、彩色頭髮
    s.box(0.8, 1.1, 0.05, YELLOW, {}, 0.04).box(0.7, 1.0, 0.03, BLUE, { at: [0, 0.05, 0.03] }, 0.03);
    s.ball(0.24, 0.26, 0.06, CREAM, { at: [0, 0.6, 0.07] }, 14);
    for (const side of [-1, 1]) {
      s.ball(0.14, 0.12, 0.05, [RED, GREEN][(side + 1) / 2]!, { at: [side * 0.24, 0.72, 0.06] }, 10);
      s.ball(0.04, 0.05, 0.02, '#2a2a33', { at: [side * 0.08, 0.68, 0.12] }, 8);
    }
    s.ball(0.06, 0.06, 0.06, RED, { at: [0, 0.6, 0.14] }, 10);
    s.ring(0.1, 0.018, RED, { at: [0, 0.5, 0.12] }, Math.PI).box(0.01, 0.01, 0.01, RED, { at: [0, 0.4, 0.12] }, 0);
    s.tube(0.001, 0.13, 0.25, PURPLE, { at: [0, 0.84, 0.07] }, 8).ball(0.04, 0.04, 0.04, YELLOW, { at: [0, 1.1, 0.07] }, 6);
    for (let i = 0; i < 5; i++) s.box(0.1, 0.05, 0.02, [RED, YELLOW, GREEN, PINK, WHITE][i]!, { at: [-0.24 + i * 0.12, 0.15, 0.05] }, 0.01);
  },
  juggleRack(s) {
    // 木頭掛架上掛著保齡瓶形的雜耍棒和三顆球
    s.box(0.9, 0.08, 0.06, '#a65a2e', { at: [0, 0.45, 0] }, 0.02);
    for (const x of [-0.42, 0.42]) s.box(0.06, 0.1, 0.12, '#a65a2e', { at: [x, 0.42, 0.04] }, 0.02);
    [RED, BLUE, YELLOW, GREEN].forEach((c, i) => {
      const x = -0.3 + i * 0.2;
      s.tube(0.03, 0.03, 0.15, WHITE, { at: [x, 0.33, 0.1] }, 8).ball(0.07, 0.15, 0.07, c, { at: [x, 0.2, 0.1] }, 10).ball(0.04, 0.04, 0.04, WHITE, { at: [x, 0.05, 0.1] }, 8);
      s.ring(0.03, 0.006, '#555555', { at: [x, 0.5, 0.1] });
    });
    for (const [x, c] of [[-0.25, PINK], [0, PURPLE], [0.25, YELLOW]] as const) s.ball(0.07, 0.07, 0.07, c, { at: [x, 0.6, 0.08] }, 10);
  },
  pennantWall(s) {
    // 兩條彎彎的三角旗，掛在左右兩個金色釘子上
    for (const x of [-0.78, 0.78]) s.ball(0.04, 0.04, 0.04, GOLD, { at: [x, 0.55, 0.03] }, 6);
    const colors = [RED, YELLOW, BLUE, GREEN, PINK, PURPLE];
    for (const [sag, y0] of [[0.18, 0.55], [0.14, 0.3]] as const) {
      for (let i = 0; i < 9; i++) {
        const t = (i + 0.5) / 9;
        const x = -0.78 + t * 1.56;
        const y = y0 - Math.sin(t * Math.PI) * sag;
        s.tube(0.001, 0.08, 0.02, colors[(i + (y0 > 0.4 ? 0 : 3)) % 6]!, { at: [x, y, 0.06], rot: [Math.PI / 2, 0, 0], scale: [1, 1.6, 1] }, 3);
      }
    }
  },

  popcornMachine(s, glow) {
    // 紅色小推車造型的爆米花機，玻璃箱裡堆滿爆米花
    s.box(0.42, 0.18, 0.28, RED, {}, 0.03);
    for (const [x, z] of [[-0.18, -0.11], [0.18, -0.11], [-0.18, 0.11], [0.18, 0.11]] as const) s.box(0.03, 0.3, 0.03, GOLD, { at: [x, 0.18, z] }, 0.01);
    s.box(0.38, 0.03, 0.24, '#e6f6ff', { at: [0, 0.18, 0] }, 0.01).box(0.38, 0.28, 0.02, '#cfeaff', { at: [0, 0.2, -0.11] }, 0.005);
    for (let i = 0; i < 22; i++) s.ball(0.045, 0.04, 0.045, i % 4 ? CREAM : YELLOW, { at: [-0.15 + (i % 6) * 0.06, 0.24 + Math.floor(i / 6) * 0.045, ((i * 7) % 5) * 0.035 - 0.07] }, 6);
    s.box(0.1, 0.02, 0.06, '#ffffff', { at: [0.12, 0.21, 0.08], rot: [0, 0.3, 0] }, 0.005);
    s.box(0.44, 0.06, 0.3, RED, { at: [0, 0.48, 0] }, 0.02).tube(0.001, 0.18, 0.12, RED, { at: [0, 0.54, 0], scale: [1.2, 1, 0.8] }, 4);
    glow.ball(0.03, 0.03, 0.03, WHITE, { at: [0, 0.6, 0.08] }, 6);
  },
  cottonCandy(s) {
    // 圓桶機器旁邊插著兩支粉紅和藍色的棉花糖
    s.box(0.3, 0.12, 0.26, BLUE, {}, 0.03).tube(0.12, 0.1, 0.14, WHITE, { at: [-0.05, 0.12, 0] }, 16);
    s.tube(0.13, 0.13, 0.02, PINK, { at: [-0.05, 0.26, 0] }, 16).ball(0.09, 0.05, 0.09, '#ffd0e4', { at: [-0.05, 0.28, 0] }, 10);
    for (const [x, c] of [[0.14, PINK], [0.2, '#9fd8ff']] as const) {
      s.tube(0.008, 0.008, 0.28, CREAM, { at: [x, 0.12, 0.02] }, 4);
      s.ball(0.07, 0.09, 0.07, c, { at: [x, 0.46, 0.02] }, 10);
    }
  },
  ticketRoll(s) {
    // 一大捲紅色票券，前面拉出一長條，上面印著星星
    s.tube(0.12, 0.12, 0.14, RED, { at: [-0.05, 0.12, -0.07], rot: [Math.PI / 2, 0, 0] }, 18).tube(0.04, 0.04, 0.15, GOLD, { at: [-0.05, 0.12, -0.075], rot: [Math.PI / 2, 0, 0] }, 10);
    s.box(0.04, 0.02, 0.12, '#a65a2e', { at: [-0.11, 0, 0] }, 0.005).box(0.04, 0.02, 0.12, '#a65a2e', { at: [0.01, 0, 0] }, 0.005);
    for (let i = 0; i < 3; i++) s.box(0.1, 0.008, 0.12, RED, { at: [0.03 + i * 0.05, 0.01, 0.06], rot: [0, 0, 0] }, 0.002).box(0.03, 0.01, 0.03, YELLOW, { at: [0.03 + i * 0.05, 0.012, 0] }, 0);
  },
};
