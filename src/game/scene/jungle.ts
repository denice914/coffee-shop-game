// 第十四套家具：叢林探險。芭蕉葉、茅草屋、竹編、探險營地、龜背芋、火把、藤蔓吊橋和大象溜滑梯，每件外形都不同。
import type { JungleKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { flame } from './stirring.ts';

const LEAF = '#3f9a4a';
const LEAF_LIGHT = '#6cc05a';
const BAMBOO = '#c9b45a';
const STRAW = '#e0b85a';
const BARK = '#7a5232';
const KHAKI = '#c8b07a';
const CANVAS = '#e8dcb8';
const ORANGE = '#ff8a2a';
const RED = '#e2473a';
const BLUE = '#3aa0d8';
const DARK = '#3a2a1c';

/** 一片長葉子，從 at 往 angle 方向伸出去 */
function leaf(s: Shape, at: [number, number, number], length: number, yaw: number, droop: number, color = LEAF): void {
  s.ball(length / 2, 0.02, length / 5, color, { at: [at[0] + Math.cos(yaw) * length * 0.45, at[1] - droop * length * 0.3, at[2] - Math.sin(yaw) * length * 0.45], rot: [0, yaw, -droop] }, 10);
}

// ---------- 座位 ----------

const LEAF_SEAT: SeatLook = {
  forms: { rug: 'leaf', table: 'stump', stool: 'stump', arm: 'log' },
  rug: [LEAF, LEAF_LIGHT], frame: BARK, cushion: LEAF_LIGHT, arm: BARK, top: '#c9935e', edge: BARK, leg: BARK, stool: LEAF,
  back(s) {
    // 三片大大的芭蕉葉從沙發後面張開，中間的葉脈清清楚楚
    for (const [z, tilt] of [[-0.55, -0.35], [0, 0], [0.55, 0.35]] as const) {
      const blade = new Shape().ball(0.04, 0.75, 0.3, LEAF, { at: [0, 0.75, 0] }, 12).box(0.05, 1.4, 0.02, LEAF_LIGHT, { at: [0.015, 0.05, 0] }, 0.01);
      for (let k = 0; k < 6; k++) for (const side of [-1, 1]) blade.box(0.045, 0.015, 0.22, LEAF_LIGHT, { at: [0.012, 0.3 + k * 0.18, side * 0.11], rot: [side * 0.5, 0, 0] }, 0);
      s.put(blade, { at: [-0.45, 0.15, z], rot: [tilt, 0, 0.12] });
    }
  },
  center: () => new Shape().ball(0.06, 0.05, 0.06, '#8a5a32', { at: [0, 0.05, 0] }, 10).ball(0.05, 0.02, 0.05, WHITE, { at: [0, 0.09, 0] }, 10),
};

const HUT_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'trestle', stool: 'basket', arm: 'rail' },
  rug: [STRAW, '#a8743a'], frame: BAMBOO, cushion: ORANGE, arm: BAMBOO, top: BAMBOO, edge: STRAW, leg: BAMBOO, stool: ORANGE,
  back(s) {
    // 茅草小屋：竹柱撐著一片斜斜的草頂，頂上垂下一圈草鬚
    for (const z of [-0.8, 0.8]) s.tube(0.04, 0.04, 1.65, BAMBOO, { at: [-0.4, 0, z] }, 8);
    s.box(0.12, 0.8, 1.6, '#b9894a', { at: [-0.45, 0.25, 0] }, 0.02);
    for (let i = 0; i < 8; i++) s.box(0.13, 0.8, 0.02, '#9a6a32', { at: [-0.45, 0.25, -0.7 + i * 0.2] }, 0);
    const roof = new Shape();
    for (let row = 0; row < 3; row++) roof.box(0.85 - row * 0.15, 0.1, 1.95, STRAW, { at: [row * 0.08, row * 0.1, 0] }, 0.04);
    for (let i = 0; i < 18; i++) roof.box(0.02, 0.18, 0.03, '#c99a4a', { at: [0.42, -0.15, -0.92 + i * 0.108] }, 0);
    s.put(roof, { at: [-0.3, 1.62, 0], rot: [0, 0, 0.3] });
  },
  center: () => new Shape().tube(0.06, 0.05, 0.12, '#a8743a', {}, 10).ball(0.04, 0.08, 0.04, RED, { at: [0, 0.18, 0] }, 8),
};

const BAMBOO_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'four' },
  rug: [BAMBOO, '#e8d8a0'], top: BAMBOO, edge: '#a8943a', leg: BAMBOO,
  chair(s) {
    // 竹編椅：一根根竹子排成座面，靠背是彎成拱形的竹條
    for (let i = 0; i < 6; i++) s.tube(0.04, 0.04, 0.55, BAMBOO, { at: [-0.22 + i * 0.09, 0.44, -0.27], rot: [Math.PI / 2, 0, 0] }, 8);
    for (const [x, z] of [[-0.22, -0.24], [0.22, -0.24], [-0.22, 0.24], [0.22, 0.24]] as const) {
      s.tube(0.035, 0.035, 0.44, BAMBOO, { at: [x, 0, z] }, 8);
      s.ring(0.04, 0.008, '#a8943a', { at: [x, 0.22, z], rot: [Math.PI / 2, 0, 0] });
    }
    for (const r of [0.28, 0.2]) s.ring(r, 0.03, BAMBOO, { at: [-0.24, 0.6, 0], rot: [0, Math.PI / 2, 0] }, Math.PI);
    for (const z of [-0.28, 0.28]) s.tube(0.03, 0.03, 0.18, BAMBOO, { at: [-0.24, 0.44, z] }, 6);
  },
  center: () => new Shape().tube(0.04, 0.04, 0.14, BAMBOO, {}, 8).ball(0.035, 0.035, 0.035, '#ffd23f', { at: [0.07, 0.03, 0] }, 8),
};

const EXPLORER_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [KHAKI, '#8a7a4a'], top: KHAKI, edge: BARK, leg: BARK,
  chair(s) {
    // 帆布導演椅：交叉的木腳、帆布椅面和椅背
    for (const z of [-0.25, 0.25]) {
      for (const side of [-1, 1]) s.box(0.04, 0.6, 0.04, BARK, { at: [0, 0, z], rot: [0, 0, side * 0.55] }, 0.01);
      s.box(0.5, 0.04, 0.04, BARK, { at: [0, 0.4, z] }, 0.01);
      s.box(0.04, 0.55, 0.04, BARK, { at: [-0.22, 0.4, z] }, 0.01);
    }
    s.box(0.48, 0.03, 0.5, '#4a6a3a', { at: [0, 0.42, 0] }, 0.01);
    s.box(0.03, 0.25, 0.54, '#4a6a3a', { at: [-0.22, 0.72, 0] }, 0.01);
  },
  table(s) {
    // 木箱疊成的桌子，箱子上印著箭頭，旁邊吊著一盞營燈
    s.box(0.8, 0.58, 1.2, '#b98a52', { at: [0, 0, 0] }, 0.02);
    for (const y of [0.08, 0.5]) s.box(0.82, 0.06, 1.22, '#8a5a32', { at: [0, y, 0] }, 0.01);
    for (const x of [-0.39, 0.39]) s.box(0.02, 0.58, 0.06, '#8a5a32', { at: [x, 0, 0] }, 0);
    s.box(0.84, 0.05, 1.3, '#d8b07a', { at: [0, 0.58, 0] }, 0.01);
    s.box(0.01, 0.12, 0.2, DARK, { at: [0.41, 0.25, -0.1] }, 0).tube(0.001, 0.06, 0.08, DARK, { at: [0.41, 0.38, -0.1], scale: [0.2, 1, 1] }, 3);
  },
  center: () => new Shape().tube(0.05, 0.06, 0.04, '#6a6a6a', {}, 10).tube(0.04, 0.04, 0.1, '#fff2b0', { at: [0, 0.04, 0] }, 10).tube(0.05, 0.04, 0.03, '#6a6a6a', { at: [0, 0.14, 0] }, 10),
};

// ---------- 全部 20 件 ----------

export const JUNGLE_MODELS: Record<JungleKind, Build> = {
  leafSeat: (s) => seatSet(s, LEAF_SEAT),
  hutSeat: (s) => seatSet(s, HUT_SEAT),
  bambooDining: (s) => diningSet(s, BAMBOO_DINING),
  explorerDining: (s) => diningSet(s, EXPLORER_DINING),

  tigerRug(s) {
    // 橘色老虎皮花紋的地毯，黑色的條紋彎彎的
    disc(s, 1.15, 0.8, ORANGE, 0, 0, 0.02);
    for (let i = 0; i < 9; i++) {
      const x = -0.9 + i * 0.22;
      for (const side of [-1, 1]) s.box(0.06, 0.026, 0.45 - Math.abs(i - 4) * 0.03, DARK, { at: [x, 0, side * 0.35], rot: [0, side * (0.3 + (i % 2) * 0.2), 0] }, 0.01);
    }
    disc(s, 0.5, 0.3, '#ffe8c8', 0, 0, 0.024);
  },
  riverRug(s) {
    // 藍色彎彎的小溪，兩邊是草地，溪裡踩著幾顆圓石頭
    s.box(2.4, 0.02, 1.5, LEAF_LIGHT, {}, 0.02);
    for (let i = 0; i < 12; i++) {
      const x = -1.1 + i * 0.2;
      disc(s, 0.16, 0.22, BLUE, x, Math.sin(i * 0.7) * 0.3, 0.024);
    }
    for (const [x, z] of [[-0.6, -0.05], [0, 0.15], [0.55, -0.2]] as const) disc(s, 0.12, 0.1, '#c9c9c0', x, Math.sin((x + 1.1) * 3.5) * 0.3 + z * 0.3, 0.03);
    for (const [x, z] of [[-0.9, 0.55], [0.8, 0.5], [0.3, -0.6]] as const) disc(s, 0.06, 0.06, '#ffd23f', x, z, 0.026);
  },

  monstera(s) {
    // 藤編盆裡的龜背芋：大片心形葉子，葉面上開著缺口
    for (let i = 0; i < 4; i++) s.ring(0.28 - i * 0.015, 0.04, '#c9a06a', { at: [0, 0.06 + i * 0.09, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.25, 0.22, 0.36, '#b98a52', {}, 14).tube(0.24, 0.24, 0.03, DARK, { at: [0, 0.35, 0] }, 14);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      const h = 0.8 + (i % 3) * 0.25;
      s.tube(0.015, 0.015, h, LEAF, { at: [0, 0.36, 0], rot: [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35] }, 5);
      const tip: [number, number, number] = [Math.cos(a) * h * 0.34, 0.36 + h * 0.94, Math.sin(a) * h * 0.34];
      const blade = new Shape().ball(0.24, 0.02, 0.2, LEAF, {}, 14);
      for (const side of [-1, 1]) blade.box(0.12, 0.025, 0.035, '#f0f6e6', { at: [0.05, 0.002, side * 0.1], rot: [0, side * 0.5, 0] }, 0);
      s.put(blade, { at: tip, rot: [0, -a, -0.4] });
    }
  },
  pitcherPlant(s) {
    // 三腳木架吊著藤籃，垂下來的藤蔓上掛著一個個豬籠草的小壺
    for (const a of [0.5, 2.6, 4.7]) s.tube(0.025, 0.03, 1.8, BARK, { at: [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], rot: [-Math.sin(a) * 0.16, 0, Math.cos(a) * 0.16] }, 6);
    s.tube(0.006, 0.006, 0.4, DARK, { at: [0, 1.35, 0] }, 3);
    s.ball(0.2, 0.12, 0.2, '#c9a06a', { at: [0, 1.3, 0] }, 12).ball(0.18, 0.06, 0.18, LEAF, { at: [0, 1.4, 0] }, 12);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.25;
      const [x, z] = [Math.cos(a) * 0.17, Math.sin(a) * 0.17];
      const drop = 0.3 + (i % 3) * 0.15;
      s.tube(0.008, 0.008, drop, LEAF, { at: [x, 1.3 - drop, z] }, 4);
      s.tube(0.04, 0.025, 0.14, '#b8d84a', { at: [x, 1.15 - drop - 0.14, z] }, 8).tube(0.045, 0.045, 0.02, '#c8384a', { at: [x, 1.15 - drop, z] }, 8);
      s.ball(0.035, 0.015, 0.03, '#c8384a', { at: [x + 0.02, 1.17 - drop, z] }, 6);
    }
  },

  torchLamp(s, glow) {
    // 綁著麻繩的竹火把，頂上一團發光的火焰
    s.tube(0.07, 0.09, 0.12, '#8a7a6a', {}, 10);
    s.tube(0.045, 0.045, 1.45, BAMBOO, { at: [0, 0.1, 0] }, 8);
    for (const y of [0.5, 0.95, 1.4]) s.ring(0.05, 0.01, '#a8743a', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.11, 0.06, 0.2, '#a8743a', { at: [0, 1.5, 0] }, 10);
    glow.ball(0.1, 0.16, 0.1, WHITE, { at: [0, 1.78, 0] }, 10);
    s.ball(0.06, 0.12, 0.06, ORANGE, { at: [0.03, 1.8, 0.04] }, 8).stir(flame([0.03, 1.68, 0.04]));
  },
  fireflyLamp(s, glow) {
    // 樹樁上放著一個大玻璃罐，木塞蓋子，罐子裡飛著發光的螢火蟲
    s.tube(0.25, 0.3, 0.55, BARK, {}, 12);
    for (const r of [0.12, 0.2]) s.ring(r, 0.008, '#c9a06a', { at: [0, 0.551, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.22, 0.22, 0.75, '#e0f4ff', { at: [0, 0.55, 0] }, 16);
    s.tube(0.15, 0.22, 0.08, '#e0f4ff', { at: [0, 1.3, 0] }, 16).tube(0.12, 0.13, 0.1, '#c9a06a', { at: [0, 1.36, 0] }, 12);
    s.tube(0.006, 0.006, 0.12, DARK, { at: [0, 1.46, 0] }, 3).ring(0.07, 0.008, DARK, { at: [0, 1.6, 0] }, Math.PI);
    for (let i = 0; i < 9; i++) glow.ball(0.025, 0.025, 0.025, WHITE, { at: [Math.cos(i * 2.3) * 0.13, 0.7 + (i % 5) * 0.12, Math.sin(i * 2.3) * 0.13] }, 6);
  },

  crateShelf(s, _glow, deco) {
    // 幾個探險木箱疊成架子，貼著標籤，綁著麻繩
    for (const [x, y, w, h] of [[-0.35, 0, 0.7, 0.5], [0.35, 0, 0.7, 0.5], [0, 0.5, 1.4, 0.5]] as const) {
      s.box(w, h, 0.55, '#b98a52', { at: [x, y, 0] }, 0.02);
      s.box(w - 0.08, h - 0.08, 0.02, '#8a5a32', { at: [x, y + 0.04, 0.27] }, 0.01);
    }
    s.box(0.3, 0.18, 0.02, CANVAS, { at: [-0.35, 0.15, 0.285] }, 0.01).box(0.3, 0.18, 0.02, CANVAS, { at: [0.35, 0.15, 0.285] }, 0.01);
    s.tube(0.012, 0.012, 1.45, '#d8b07a', { at: [-0.72, 0.75, 0.29], rot: [0, 0, -Math.PI / 2] }, 4);
    deco.ball(0.14, 0.11, 0.14, '#8a7a5a', { at: [-0.35, 1.08, 0] }, 12).box(0.4, 0.04, 0.3, '#e8dcb8', { at: [0.3, 1.0, 0], rot: [0, 0.3, 0] }, 0.01);
  },
  vineShelf(s, _glow, deco) {
    // 兩根粗樹幹之間掛著兩層木板吊橋，藤蔓和小花纏在上面
    for (const x of [-0.65, 0.65]) s.tube(0.09, 0.11, 1.8, BARK, { at: [x, 0, 0] }, 10);
    for (const y of [0.55, 1.15]) {
      for (let i = 0; i < 8; i++) s.box(0.14, 0.04, 0.5, '#c9935e', { at: [-0.49 + i * 0.14, y - 0.04 - Math.sin(((i + 0.5) / 8) * Math.PI) * 0.04, 0] }, 0.01);
      for (const z of [-0.24, 0.24]) s.ring(0.7, 0.012, '#a8743a', { at: [0, y + 0.62, z] }, Math.PI * 0.18);
    }
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      s.ball(0.06, 0.035, 0.035, LEAF, { at: [-0.65 + t * 1.3, 1.72 - Math.sin(t * Math.PI) * 0.18, 0.12], rot: [0, 0, i] }, 6);
      if (i % 3 === 0) s.ball(0.04, 0.04, 0.04, '#ff7fa5', { at: [-0.65 + t * 1.3, 1.7 - Math.sin(t * Math.PI) * 0.18, 0.16] }, 6);
    }
    deco.ball(0.1, 0.1, 0.1, '#7a5232', { at: [-0.25, 0.6, 0] }, 10).ball(0.08, 0.1, 0.08, '#ffd23f', { at: [0.25, 1.22, 0] }, 10);
  },

  parrotPerch(s) {
    // 木頭棲架上站著一隻紅藍黃的大鸚鵡
    s.tube(0.25, 0.28, 0.08, BARK, {}, 14).tube(0.03, 0.03, 1.2, BARK, { at: [0, 0.08, 0] }, 8);
    s.tube(0.03, 0.03, 0.6, BARK, { at: [-0.3, 1.28, 0], rot: [0, 0, -Math.PI / 2] }, 8);
    s.tube(0.05, 0.05, 0.04, '#d8dde6', { at: [0.25, 1.25, 0] }, 10);
    const bird = new Shape();
    bird.ball(0.12, 0.2, 0.12, RED, { at: [0, 0.2, 0], rot: [0, 0, -0.2] }, 12);
    bird.ball(0.1, 0.1, 0.1, RED, { at: [0.04, 0.42, 0] }, 12).ball(0.06, 0.06, 0.06, WHITE, { at: [0.09, 0.43, 0] }, 8);
    bird.ball(0.04, 0.05, 0.04, DARK, { at: [0.15, 0.39, 0], rot: [0, 0, -0.6] }, 8);
    for (const side of [-1, 1]) bird.ball(0.04, 0.16, 0.05, BLUE, { at: [-0.02, 0.2, side * 0.11], rot: [side * 0.2, 0, -0.3] }, 10).ball(0.035, 0.08, 0.04, '#ffd23f', { at: [0.0, 0.32, side * 0.1] }, 8);
    bird.ball(0.04, 0.22, 0.03, BLUE, { at: [-0.12, -0.05, 0], rot: [0, 0, -0.4] }, 8);
    s.put(bird, { at: [0, 1.28, 0] });
  },
  elephant(s) {
    // 灰色大象：背上有樓梯，長鼻子彎下來就是溜滑梯
    const grey = '#a8adb8';
    s.ball(0.55, 0.45, 0.45, grey, { at: [-0.1, 0.8, 0] }, 16);
    for (const [z, x] of [[-0.25, -0.45], [0.25, -0.45], [-0.25, 0.25], [0.25, 0.25]] as const) s.tube(0.14, 0.15, 0.5, grey, { at: [x, 0, z] }, 12);
    s.ball(0.35, 0.33, 0.32, grey, { at: [0.45, 1.15, 0] }, 14);
    for (const side of [-1, 1]) {
      s.ball(0.06, 0.3, 0.25, '#c0c4cc', { at: [0.35, 1.18, side * 0.38], rot: [side * 0.3, 0, 0] }, 12);
      s.ball(0.04, 0.05, 0.04, DARK, { at: [0.74, 1.25, side * 0.13] }, 6);
    }
    for (let i = 0; i < 8; i++) s.box(0.22, 0.04, 0.3, i % 2 ? '#ffd23f' : '#ff8a2a', { at: [0.8 + i * 0.07, 1.0 - i * 0.13, 0], rot: [0, 0, -1.1] }, 0.02);
    s.box(0.5, 0.06, 0.6, RED, { at: [-0.15, 1.22, 0] }, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.12, 0.04, 0.4, '#c9935e', { at: [-0.75 - i * 0.05, 1.1 - i * 0.24, 0] }, 0.01);
    for (const z of [-0.2, 0.2]) s.tube(0.02, 0.02, 1.25, '#c9935e', { at: [-0.75, 0, z], rot: [0, 0, 0.2] }, 5);
  },

  tribalMask(s) {
    // 長橢圓的木雕面具：彩色條紋、圓眼睛和尖尖的下巴，兩側垂著羽毛
    s.ball(0.22, 0.4, 0.06, '#a8743a', { at: [0, 0.45, 0.04] }, 16);
    for (const [y, c] of [[0.7, RED], [0.58, '#ffd23f'], [0.25, BLUE]] as const) s.box(0.3, 0.03, 0.02, c, { at: [0, y, 0.09] }, 0.01);
    for (const side of [-1, 1]) {
      s.ring(0.05, 0.015, WHITE, { at: [side * 0.09, 0.5, 0.09] }).ball(0.025, 0.025, 0.01, DARK, { at: [side * 0.09, 0.5, 0.1] }, 6);
      for (let k = 0; k < 3; k++) s.ball(0.025, 0.11, 0.01, [RED, '#ffd23f', LEAF][k]!, { at: [side * (0.24 + k * 0.03), 0.3 - k * 0.07, 0.03], rot: [0, 0, side * (0.3 + k * 0.15)] }, 6);
    }
    s.tube(0.001, 0.04, 0.1, '#8a5a32', { at: [0, 0.38, 0.09] }, 4);
    s.box(0.12, 0.03, 0.02, DARK, { at: [0, 0.27, 0.095] }, 0.01);
  },
  treasureMap(s) {
    // 捲邊的藏寶地圖：小島、虛線路線和紅色的 X，角落一個羅盤
    s.box(1.0, 0.75, 0.015, '#f2dca8', { at: [0, 0.02, 0.02] }, 0);
    for (const y of [0, 0.77]) s.tube(0.035, 0.035, 1.05, '#d8b878', { at: [-0.525, y, 0.04], rot: [0, 0, -Math.PI / 2] }, 10);
    s.tube(1, 1, 0.01, LEAF_LIGHT, { at: [-0.1, 0.4, 0.028], rot: [Math.PI / 2, 0, 0], scale: [0.28, 1, 0.18] }, 16);
    s.tube(1, 1, 0.01, LEAF_LIGHT, { at: [0.3, 0.22, 0.028], rot: [Math.PI / 2, 0, 0], scale: [0.12, 1, 0.08] }, 12);
    for (let i = 0; i < 6; i++) s.box(0.05, 0.012, 0.01, '#8a5a32', { at: [-0.4 + i * 0.1, 0.62 - Math.sin(i) * 0.08, 0.035], rot: [0, 0, 0.3] }, 0);
    for (const r of [0.6, -0.6]) s.box(0.1, 0.02, 0.01, RED, { at: [0.2, 0.55, 0.04], rot: [0, 0, r] }, 0);
    s.ring(0.07, 0.01, '#8a5a32', { at: [0.38, 0.15, 0.035] }).box(0.01, 0.12, 0.01, RED, { at: [0.38, 0.09, 0.04] }, 0);
  },
  vineGarland(s) {
    // 一條彎彎的藤蔓，掛滿葉子和紅色、黃色的熱帶花
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const x = -0.72 + t * 1.44;
      const y = 0.6 - Math.sin(t * Math.PI) * 0.35;
      s.ball(0.025, 0.025, 0.025, '#5a7a32', { at: [x, y, 0.05] }, 5);
      leaf(s, [x, y, 0.08], 0.16, i % 2 ? 0.6 : -0.6 + Math.PI, 0.6, i % 3 ? LEAF : LEAF_LIGHT);
      if (i % 4 === 1) ring(5, (a) => s.ball(0.035, 0.035, 0.015, i % 8 === 1 ? RED : '#ffd23f', { at: [x + Math.cos(a) * 0.04, y - 0.05 + Math.sin(a) * 0.04, 0.11] }, 6));
    }
    for (const x of [-0.72, 0.72]) s.ball(0.03, 0.03, 0.03, GOLD, { at: [x, 0.62, 0.03] }, 6);
  },

  coconutCups(s) {
    // 兩個剖開的椰子杯，插著吸管和小紙傘
    for (const [x, c] of [[-0.11, '#ff7fa5'], [0.11, '#ffd23f']] as const) {
      s.ball(0.1, 0.09, 0.1, '#7a5232', { at: [x, 0.08, 0] }, 12).tube(0.085, 0.085, 0.015, WHITE, { at: [x, 0.15, 0] }, 12);
      s.tube(0.006, 0.006, 0.18, c, { at: [x + 0.02, 0.12, 0], rot: [0, 0, -0.25] }, 4);
      s.tube(0.001, 0.06, 0.03, c, { at: [x - 0.03, 0.25, 0.02], rot: [0.3, 0, 0.3] }, 8);
    }
  },
  bananaHook: (s) => {
    // 木頭掛勾上吊著一大串黃色香蕉
    s.tube(0.08, 0.1, 0.03, BARK, {}, 12).tube(0.012, 0.012, 0.42, BARK, { at: [0, 0.03, 0] }, 6);
    s.ring(0.06, 0.01, BARK, { at: [0.06, 0.45, 0] }, Math.PI);
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.35;
      s.tube(0.022, 0.018, 0.2, '#ffd23f', { at: [0.12 + Math.sin(a) * 0.02, 0.18, Math.sin(a) * 0.05], rot: [a * 0.6, 0, -0.35] }, 6).ball(0.015, 0.015, 0.015, DARK, { at: [0.19 + Math.sin(a) * 0.02, 0.37, Math.sin(a) * 0.08] }, 4);
    }
    s.tube(0.015, 0.015, 0.06, '#7a6a2a', { at: [0.12, 0.38, 0] }, 5);
  },
  compass(s) {
    // 打開蓋子的黃銅指南針，裡面紅藍指針
    s.tube(0.12, 0.12, 0.05, '#c9933a', {}, 18).tube(0.1, 0.1, 0.052, '#fff6e0', {}, 18);
    s.box(0.012, 0.01, 0.16, RED, { at: [0, 0.052, -0.04], rot: [0, 0.5, 0] }, 0).box(0.012, 0.01, 0.16, BLUE, { at: [0, 0.052, 0.04], rot: [0, 0.5, 0] }, 0);
    s.tube(0.12, 0.12, 0.02, '#c9933a', { at: [0, 0.05, -0.12], rot: [-1.1, 0, 0] }, 18);
    s.ball(0.02, 0.02, 0.02, GOLD, { at: [0, 0.06, 0] }, 6);
  },
};
