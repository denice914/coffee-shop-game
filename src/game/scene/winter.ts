// 第七套家具：冬日小屋。毛線、雪橇、冰屋、雪花、雪松、蠟燭、雪人、企鵝和麋鹿雪橇，每件外形都不同。
import * as THREE from 'three';
import type { WinterKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, star, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const RED = '#d9383f';
const GREEN = '#2f7d4f';
const PINE = ['#2f7d4f', '#3d9660', '#256b42'] as const;
const SNOW = '#f7fbff';
const ICE = '#bfe6ff';
const NAVY = '#2c3e66';
const WOOD = '#a8703f';
const DARK = '#5e3a24';
const CREAM = '#fff3dc';
const INK = '#2e2622';

/** 圓弧的雪橇滑板，沿著 z，前端往上捲 */
function runner(s: Shape, x: number, length: number, color: string): void {
  s.box(0.04, 0.04, length, color, { at: [x, 0, 0] }, 0.015);
  s.add(new THREE.TorusGeometry(0.14, 0.02, 6, 12, Math.PI), color, { at: [x, 0.14, length / 2], rot: [0, Math.PI / 2, -Math.PI / 2] });
}

/** 一層層的松樹；k 是大小 */
function pine(s: Shape, x: number, y: number, z: number, k: number, snow = true): void {
  for (let i = 0; i < 4; i++) {
    s.tube(0.04 * k, (0.42 - i * 0.085) * k, 0.4 * k, PINE[i % 3], { at: [x, y + i * 0.26 * k, z] }, 10);
    if (snow) s.tube(0.03 * k, (0.3 - i * 0.07) * k, 0.12 * k, SNOW, { at: [x, y + (i * 0.26 + 0.3) * k, z] }, 10);
  }
}

// ---------- 座位 ----------

const KNIT_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'drum', stool: 'round', arm: 'roll' },
  rug: [RED, CREAM], frame: DARK, cushion: CREAM, arm: CREAM, top: WOOD, edge: DARK, leg: DARK, stool: RED,
  back(s) {
    // 粗毛線織的靠背，一條條麻花紋，上面一顆毛球
    s.box(0.22, 0.85, 1.6, CREAM, { at: [-0.37, 0.25, 0] }, 0.1);
    for (const z of [-0.55, -0.18, 0.18, 0.55]) for (let k = 0; k < 6; k++) s.ball(0.06, 0.08, 0.09, '#f3e2c0', { at: [-0.25, 0.38 + k * 0.12, z + (k % 2 ? 0.04 : -0.04)], rot: [k % 2 ? 0.6 : -0.6, 0, 0] }, 8);
    s.box(0.24, 0.12, 1.62, RED, { at: [-0.37, 1.05, 0] }, 0.05);
    s.ball(0.14, 0.14, 0.14, RED, { at: [-0.37, 1.28, 0.62] }, 12);
  },
  center: () => {
    const s = new Shape().tube(0.06, 0.05, 0.1, RED, {}, 12).tube(0.055, 0.055, 0.01, '#6b3a22', { at: [0, 0.095, 0] }, 12);
    for (const [x, z] of [[-0.02, 0], [0.02, 0.02]] as const) s.ball(0.018, 0.018, 0.018, WHITE, { at: [x, 0.11, z] }, 6);
    s.ring(0.03, 0.01, RED, { at: [0.065, 0.05, 0], rot: [0, 0, -Math.PI / 2] }, Math.PI);
    return s;
  },
};

const SLED_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'trestle', stool: 'cube', arm: 'log' },
  rug: [GREEN, '#e8f2e4'], frame: RED, cushion: '#fff8ec', arm: WOOD, top: WOOD, edge: DARK, leg: DARK, stool: GREEN,
  back(s) {
    // 一台立起來的木雪橇當靠背，滑板在後面捲上去
    for (let i = 0; i < 5; i++) s.box(0.06, 0.95, 0.24, i % 2 ? '#c08a4a' : WOOD, { at: [-0.38, 0.25, -0.56 + i * 0.28] }, 0.02);
    for (const y of [0.55, 1.05]) s.box(0.08, 0.08, 1.5, DARK, { at: [-0.36, y, 0] }, 0.02);
    // 兩邊像雪橇前端一樣往後捲
    for (const z of [-0.74, 0.74]) s.tube(0.04, 0.04, 1.0, RED, { at: [-0.44, 0.2, z] }, 8).ring(0.16, 0.04, RED, { at: [-0.3, 1.2, z] }, Math.PI * 1.3);
    s.tube(0.01, 0.01, 0.4, '#c8b8a0', { at: [-0.4, 1.2, 0], rot: [Math.PI / 2, 0, 0] }, 4);
  },
  center: () => {
    const s = new Shape().tube(0.04, 0.05, 0.03, GOLD, {}, 10);
    s.tube(0.03, 0.03, 0.12, CREAM, { at: [0, 0.03, 0] }, 10);
    return s;
  },
};

const IGLOO_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'basket', arm: 'balls' },
  rug: [ICE, SNOW], frame: ICE, cushion: WHITE, arm: SNOW, top: '#e8f6ff', edge: ICE, leg: '#9fd0ee', stool: '#9fd0ee',
  back(s) {
    // 冰塊堆起來的半圓冰屋，中間開一個小門洞
    s.add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI, 0, Math.PI / 2), SNOW, { at: [-0.32, 0.18, 0], scale: [0.85, 1.05, 0.4], rot: [0, -Math.PI / 2, 0] });
    for (let row = 0; row < 4; row++) {
      const y = 0.32 + row * 0.24;
      const r = 0.85 * Math.cos(Math.asin((y - 0.18) / 1.1));
      s.ring(r, 0.012, ICE, { at: [-0.32, y, 0], rot: [Math.PI / 2, 0, Math.PI / 2], scale: [1, 0.47, 1] }, Math.PI);
    }
    s.box(0.1, 0.4, 0.34, '#7fb0d0', { at: [-0.1, 0.36, 0] }, 0.08);
  },
  center: () => {
    const s = new Shape();
    for (const [x, z, h] of [[-0.03, 0, 0.12], [0.03, 0.02, 0.09], [0, -0.04, 0.07]] as const) s.tube(0.001, 0.025, h, ICE, { at: [x, 0, z] }, 6);
    return s;
  },
};

// ---------- 全部 20 件 ----------

export const WINTER_MODELS: Record<WinterKind, Build> = {
  knitSeat: (s) => seatSet(s, KNIT_SEAT),
  sledSeat: (s) => seatSet(s, SLED_SEAT),
  iglooSeat: (s) => seatSet(s, IGLOO_SEAT),

  flakeRug(s) {
    // 深藍圓毯上一朵六角雪花
    disc(s, 1.0, 1.0, NAVY, 0, 0, 0.018);
    disc(s, 0.92, 0.92, '#38518a', 0, 0, 0.02);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const arm = new Shape().box(0.08, 0.026, 0.8, SNOW, { at: [0, 0, 0.4] }, 0.01);
      for (const [z, l] of [[0.3, 0.22], [0.55, 0.16]] as const) for (const side of [-1, 1]) arm.box(0.05, 0.026, l, ICE, { at: [side * l * 0.35, 0, z + l * 0.35], rot: [0, side * 0.8, 0] }, 0.01);
      s.put(arm, { at: [0, 0.01, 0], rot: [0, a, 0] });
    }
    disc(s, 0.12, 0.12, SNOW, 0, 0, 0.04);
    ring(18, (a) => disc(s, 0.03, 0.03, SNOW, Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0.024));
  },
  sheepRug(s) {
    // 一隻趴著的綿羊：蓬鬆的毛、黑臉和四隻小腳
    for (let i = 0; i < 30; i++) {
      const [x, z] = [(((i * 37) % 13) / 12 - 0.5) * 1.5, (((i * 17) % 9) / 8 - 0.5) * 1.1];
      s.ball(0.2, 0.05, 0.2, i % 3 ? SNOW : '#ece6da', { at: [x, 0.01, z] }, 10);
    }
    s.ball(0.24, 0.05, 0.2, INK, { at: [0.92, 0.02, 0] }, 12);
    for (const side of [-1, 1]) {
      s.ball(0.1, 0.03, 0.05, INK, { at: [0.88, 0.02, side * 0.24], rot: [0, side * 0.5, 0] }, 8);
      s.ball(0.04, 0.03, 0.03, WHITE, { at: [1.02, 0.05, side * 0.08] }, 6);
      for (const x of [-0.45, 0.45]) s.ball(0.08, 0.03, 0.06, INK, { at: [x, 0.01, side * 0.72] }, 8);
    }
  },
  plaidRug(s) {
    // 紅黑格子毛毯，兩頭有流蘇
    s.box(2.2, 0.024, 1.5, RED, {}, 0.01);
    for (let i = 0; i < 6; i++) s.box(0.18, 0.027, 1.5, '#7a1e24', { at: [-0.9 + i * 0.36, 0, 0] }, 0);
    for (let i = 0; i < 4; i++) s.box(2.2, 0.028, 0.18, '#7a1e24', { at: [0, 0, -0.54 + i * 0.36] }, 0);
    for (let i = 0; i < 6; i++) s.box(0.03, 0.03, 1.5, '#ffd94a', { at: [-0.72 + i * 0.36, 0, 0] }, 0);
    for (const x of [-1.14, 1.14]) for (let i = 0; i < 14; i++) s.box(0.1, 0.02, 0.03, '#7a1e24', { at: [x, 0, -0.68 + i * 0.105] }, 0);
  },

  snowPine(s) {
    // 種在木桶裡的雪松，每層都積了雪
    s.tube(0.3, 0.26, 0.36, WOOD, {}, 14);
    for (const y of [0.06, 0.28]) s.ring(0.29, 0.02, INK, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.27, 0.27, 0.03, SNOW, { at: [0, 0.35, 0] }, 14).tube(0.04, 0.05, 0.2, DARK, { at: [0, 0.36, 0] }, 8);
    pine(s, 0, 0.5, 0, 1.1);
    s.ball(0.06, 0.06, 0.06, SNOW, { at: [0, 1.75, 0] }, 8);
  },
  holly(s) {
    // 木架上掛著一圈冬青花環，綁紅色蝴蝶結
    for (const side of [-1, 1]) s.box(0.06, 1.3, 0.06, DARK, { at: [side * 0.3, 0, -0.1], rot: [0.15, 0, side * -0.18] }, 0.01).box(0.06, 1.3, 0.06, DARK, { at: [side * 0.3, 0, 0.12], rot: [-0.15, 0, side * -0.18] }, 0.01);
    s.box(0.5, 0.05, 0.06, DARK, { at: [0, 1.2, 0] }, 0.01);
    ring(16, (a, i) => {
      const [x, y] = [Math.cos(a) * 0.3, 0.82 + Math.sin(a) * 0.3];
      s.ball(0.08, 0.04, 0.03, PINE[i % 3], { at: [x, y, 0.06], rot: [0, 0, a + (i % 2 ? 0.7 : -0.7)] }, 7);
      if (i % 3 === 0) s.ball(0.03, 0.03, 0.03, RED, { at: [x * 1.06, y, 0.1] }, 6);
    });
    s.ball(0.08, 0.06, 0.04, RED, { at: [-0.08, 0.55, 0.1], rot: [0, 0, 0.4] }, 8).ball(0.08, 0.06, 0.04, RED, { at: [0.08, 0.55, 0.1], rot: [0, 0, -0.4] }, 8).ball(0.035, 0.035, 0.035, RED, { at: [0, 0.55, 0.12] }, 6);
    s.tube(0.004, 0.004, 0.36, RED, { at: [0, 0.82, 0.05] }, 3);
  },
  xmasTree(s, glow) {
    // 聖誕樹：彩球、小燈、頂上的星星，底下放著禮物
    s.tube(0.2, 0.24, 0.24, RED, {}, 12);
    pine(s, 0, 0.24, 0, 1.45, false);
    ring(12, (a, i) => {
      const y = 0.45 + (i % 4) * 0.36;
      const r = (0.5 - (i % 4) * 0.11) * 1.0;
      (i % 2 ? glow : s).ball(0.05, 0.05, 0.05, i % 2 ? WHITE : [RED, GOLD, '#4dabf7'][i % 3]!, { at: [Math.cos(a) * r, y, Math.sin(a) * r] }, 8);
    });
    s.put(star(0.16, 0.05, GOLD), { at: [0, 1.95, 0] });
    for (const [x, z, w, c] of [[0.4, 0.3, 0.22, '#4dabf7'], [-0.35, 0.35, 0.18, GOLD], [0.1, 0.48, 0.16, '#69db7c']] as const) {
      s.box(w, w * 0.8, w, c, { at: [x, 0, z] }, 0.015).box(w + 0.01, w * 0.8 + 0.005, 0.03, RED, { at: [x, 0, z] }, 0).box(0.03, w * 0.8 + 0.006, w + 0.01, RED, { at: [x, 0, z] }, 0);
    }
  },

  candleLamp(s, glow) {
    // 鐵燭台上三根粗蠟燭，蠟油往下流
    s.tube(0.22, 0.26, 0.05, INK, {}, 14).tube(0.025, 0.03, 1.1, INK, { at: [0, 0.05, 0] }, 8);
    s.tube(0.36, 0.3, 0.04, INK, { at: [0, 1.12, 0] }, 16);
    for (const [x, z, h] of [[-0.2, 0, 0.3], [0.04, 0.06, 0.4], [0.22, -0.04, 0.24]] as const) {
      s.tube(0.065, 0.065, h, CREAM, { at: [x, 1.16, z] }, 12);
      for (let k = 0; k < 3; k++) s.ball(0.02, 0.05, 0.02, CREAM, { at: [x + Math.cos(k * 2.1) * 0.065, 1.16 + h - 0.06, z + Math.sin(k * 2.1) * 0.065] }, 6);
      s.tube(0.004, 0.004, 0.03, INK, { at: [x, 1.16 + h, z] }, 3);
      glow.ball(0.03, 0.06, 0.03, WHITE, { at: [x, 1.16 + h + 0.07, z] }, 8);
    }
    s.ring(0.3, 0.015, GOLD, { at: [0, 1.14, 0], rot: [Math.PI / 2, 0, 0] });
  },
  iceLamp(s, glow) {
    // 一束發光的冰柱水晶，底座積著雪
    s.ball(0.3, 0.12, 0.28, SNOW, {}, 14);
    for (const [x, z, h, r, lean] of [[0, 0, 1.6, 0.1, 0], [-0.13, 0.05, 1.15, 0.08, 0.2], [0.14, -0.04, 1.3, 0.08, -0.18], [0.05, 0.14, 0.9, 0.07, -0.1], [-0.08, -0.13, 0.8, 0.06, 0.15]] as const) {
      const crystal = new Shape().tube(r, r, h * 0.82, ICE, {}, 6).tube(0.001, r, h * 0.18, ICE, { at: [0, h * 0.82, 0] }, 6);
      s.put(crystal, { at: [x, 0.05, z], rot: [lean, 0, lean] });
      glow.tube(r * 0.5, r * 0.5, h * 0.7, WHITE, { at: [x, 0.1, z], rot: [lean, 0, lean] }, 6);
    }
  },

  woodRack(s, _glow, deco) {
    // 鐵框柴火架，下層塞滿木柴，上層放東西
    for (const x of [-0.62, 0.62]) s.box(0.05, 1.45, 0.5, INK, { at: [x, 0, 0] }, 0.01);
    s.box(1.3, 0.04, 0.5, INK, { at: [0, 0.46, 0] }, 0.01).box(1.3, 0.04, 0.5, INK, { at: [0, 0.96, 0] }, 0.01).box(1.3, 0.04, 0.5, INK, { at: [0, 1.42, 0] }, 0.01);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - (row % 2); i++) {
      const x = -0.5 + i * 0.2 + (row % 2) * 0.1;
      s.tube(0.07, 0.07, 0.46, WOOD, { at: [x, 0.08 + row * 0.13, -0.23], rot: [Math.PI / 2, 0, 0] }, 9).tube(0.055, 0.055, 0.005, '#e8c08a', { at: [x, 0.08 + row * 0.13, 0.235], rot: [Math.PI / 2, 0, 0] }, 9);
    }
    for (const x of [-0.5, 0.5]) for (let k = 0; k < 3; k++) s.tube(0.05, 0.05, 0.4, '#8a5a30', { at: [x + (k - 1) * 0.08, 1.5 + (k % 2) * 0.08, -0.2], rot: [Math.PI / 2, 0, 0] }, 8);
    for (const x of [-0.3, 0, 0.3]) {
      deco.tube(0.07, 0.06, 0.12, [RED, GREEN, CREAM][Math.round(x * 3.4) + 1]!, { at: [x, 1.0, 0] }, 12).ring(0.04, 0.01, RED, { at: [x + 0.08, 1.06, 0], rot: [0, 0, -Math.PI / 2] }, Math.PI);
      deco.box(0.2, 0.1, 0.2, [GOLD, RED, '#4dabf7'][Math.round(x * 3.4) + 1]!, { at: [x, 0.5, 0] }, 0.02);
    }
  },
  giftStack(s, _glow, deco) {
    // 疊起來的大禮物盒，凹進去的格子放商品
    const box = (x: number, y: number, w: number, h: number, c: string, ribbon: string) => s.box(w, h, 0.56, c, { at: [x, y, 0] }, 0.02).box(w + 0.01, h + 0.005, 0.05, ribbon, { at: [x, y, 0.2] }, 0).box(0.05, h + 0.006, 0.57, ribbon, { at: [x + w * 0.3, y, 0] }, 0);
    box(-0.42, 0, 0.36, 0.58, RED, GOLD);
    box(0.42, 0, 0.36, 0.58, GREEN, RED);
    box(0, 0, 0.5, 0.58, '#4dabf7', WHITE);
    s.box(1.2, 0.04, 0.56, CREAM, { at: [0, 0.58, 0] }, 0.01);
    for (const x of [-0.5, 0.5]) box(x, 0.62, 0.2, 0.5, x < 0 ? GOLD : '#b197fc', RED);
    s.box(0.9, 0.04, 0.5, CREAM, { at: [0, 1.08, 0] }, 0.01);
    box(0, 1.12, 0.5, 0.36, RED, WHITE);
    for (const side of [-1, 1]) s.ball(0.1, 0.06, 0.04, GOLD, { at: [side * 0.08, 1.54, 0], rot: [0, 0, side * -0.5] }, 8);
    for (const x of [-0.2, 0, 0.2]) deco.ball(0.08, 0.08, 0.08, [RED, GOLD, '#4dabf7'][Math.round(x * 5) + 1]!, { at: [x, 0.7, 0.05] }, 10).tube(0.02, 0.02, 0.04, GOLD, { at: [x, 0.78, 0.05] }, 6);
  },
  cocoaCart(s, glow, deco) {
    // 紅色熱可可推車：條紋小棚子、大茶壺和杯子
    s.box(1.1, 0.04, 0.5, WOOD, { at: [0, 0.26, 0] }, 0.015).box(1.1, 0.5, 0.5, RED, { at: [0, 0.3, 0] }, 0.03).box(1.14, 0.04, 0.54, CREAM, { at: [0, 0.8, 0] }, 0.015);
    for (const x of [-0.42, 0.42]) s.ring(0.12, 0.03, INK, { at: [x, 0.13, 0.27] }).tube(0.03, 0.03, 0.04, GOLD, { at: [x, 0.13, 0.27], rot: [Math.PI / 2, 0, 0] }, 8);
    for (const x of [-0.52, 0.52]) s.tube(0.018, 0.018, 0.6, '#d8d0c0', { at: [x, 0.82, -0.2] }, 6);
    for (let i = 0; i < 6; i++) s.box(0.19, 0.04, 0.5, i % 2 ? RED : CREAM, { at: [-0.475 + i * 0.19, 1.4, -0.02], rot: [0.25, 0, 0] }, 0.01);
    for (let i = 0; i < 6; i++) s.ball(0.095, 0.06, 0.02, i % 2 ? RED : CREAM, { at: [-0.475 + i * 0.19, 1.36, 0.24] }, 8);
    s.box(0.6, 0.12, 0.02, CREAM, { at: [0, 0.48, 0.26] }, 0.02);
    s.tube(0.03, 0.022, 0.08, '#6b3a22', { at: [-0.2, 0.5, 0.27], rot: [Math.PI / 2, 0, 0] }, 10);
    glow.ball(0.02, 0.02, 0.02, WHITE, { at: [0.2, 1.3, 0.2] }, 6).ball(0.02, 0.02, 0.02, WHITE, { at: [-0.2, 1.3, 0.2] }, 6);
    deco.ball(0.14, 0.12, 0.14, '#c0c8d0', { at: [-0.25, 0.92, 0] }, 12).tube(0.02, 0.03, 0.14, '#c0c8d0', { at: [-0.1, 0.92, 0], rot: [0, 0, -1] }, 6);
    for (const x of [0.05, 0.2, 0.35]) deco.tube(0.05, 0.04, 0.08, [RED, GREEN, CREAM][Math.round(x * 6.6) % 3]!, { at: [x, 0.84, 0.08] }, 10).ball(0.035, 0.02, 0.035, WHITE, { at: [x, 0.93, 0.08] }, 6);
    for (const x of [-0.25, 0, 0.25]) deco.box(0.16, 0.1, 0.14, '#c08a4a', { at: [x, 0.32, 0] }, 0.02);
  },

  snowman(s) {
    // 三顆雪球堆成的雪人，紅圍巾、紅蘿蔔鼻子和水桶帽
    s.ball(0.36, 0.32, 0.36, SNOW, { at: [0, 0.3, 0] }, 18).ball(0.26, 0.24, 0.26, SNOW, { at: [0, 0.78, 0] }, 16).ball(0.2, 0.19, 0.2, SNOW, { at: [0, 1.16, 0] }, 16);
    s.tube(0.21, 0.21, 0.08, RED, { at: [0, 0.94, 0] }, 14).box(0.1, 0.3, 0.03, RED, { at: [0.12, 0.66, 0.2], rot: [0, 0, 0.2] }, 0.01);
    s.tube(0.001, 0.04, 0.2, '#ff8a3a', { at: [0, 1.15, 0.18], rot: [Math.PI / 2, 0, 0] }, 8);
    for (const side of [-1, 1]) {
      s.ball(0.03, 0.03, 0.02, INK, { at: [side * 0.07, 1.23, 0.18] }, 6);
      s.tube(0.012, 0.016, 0.38, DARK, { at: [side * 0.22, 0.8, 0], rot: [0, 0, side * -1.0] }, 5);
    }
    for (const y of [0.72, 0.84, 0.36, 0.5]) s.ball(0.025, 0.025, 0.02, INK, { at: [0, y, y > 0.6 ? 0.26 : 0.36] }, 6);
    s.tube(0.13, 0.15, 0.18, '#4dabf7', { at: [0, 1.3, 0], rot: [0, 0, 0.15] }, 12);
  },
  penguin(s) {
    // 企鵝搖搖：黑白圓身體、黃嘴黃腳，坐在藍色的弧形底座
    const bend = Math.asin(0.45 / 1.2);
    const arc = new Shape().add(new THREE.TorusGeometry(1.2, 0.035, 8, 20, bend * 2), '#4dabf7', { rot: [0, 0, -Math.PI / 2 - bend] });
    for (const x of [-0.24, 0.24]) s.put(arc, { at: [x, 1.235, 0], rot: [0, Math.PI / 2, 0] });
    s.box(0.5, 0.04, 0.8, '#4dabf7', { at: [0, 0.08, 0] }, 0.02);
    s.ball(0.28, 0.34, 0.26, INK, { at: [0, 0.48, 0] }, 16).ball(0.2, 0.28, 0.12, WHITE, { at: [0, 0.46, 0.16] }, 14);
    s.ball(0.2, 0.18, 0.18, INK, { at: [0, 0.86, 0.02] }, 14).ball(0.14, 0.12, 0.08, WHITE, { at: [0, 0.84, 0.12] }, 12);
    for (const side of [-1, 1]) {
      s.ball(0.03, 0.035, 0.02, INK, { at: [side * 0.06, 0.88, 0.19] }, 6).ball(0.035, 0.022, 0.01, '#ffb3c6', { at: [side * 0.1, 0.82, 0.19] }, 6);
      s.ball(0.06, 0.2, 0.1, INK, { at: [side * 0.27, 0.5, 0], rot: [0, 0, side * 0.3] }, 10);
      s.ball(0.07, 0.03, 0.11, '#ffb02e', { at: [side * 0.1, 0.13, 0.18] }, 8);
    }
    s.tube(0.001, 0.035, 0.08, '#ffb02e', { at: [0, 0.84, 0.2], rot: [Math.PI / 2, 0, 0] }, 6);
    s.tube(0.21, 0.21, 0.06, RED, { at: [0, 0.68, 0] }, 14);
  },
  snowGlobe(s) {
    // 木底座的雪花水晶球，裡面有一間小屋和兩棵樹
    s.tube(0.3, 0.34, 0.2, WOOD, {}, 18).tube(0.27, 0.3, 0.06, GOLD, { at: [0, 0.18, 0] }, 18);
    s.tube(0.24, 0.24, 0.03, SNOW, { at: [0, 0.24, 0] }, 16);
    s.box(0.16, 0.12, 0.14, RED, { at: [0, 0.26, 0] }, 0.01).tube(0.02, 0.13, 0.1, SNOW, { at: [0, 0.38, 0], rot: [0, Math.PI / 4, 0] }, 4);
    pine(s, -0.14, 0.26, -0.04, 0.32);
    pine(s, 0.15, 0.26, 0.02, 0.26);
    for (let i = 0; i < 9; i++) s.ball(0.012, 0.012, 0.012, WHITE, { at: [Math.cos(i * 2.3) * 0.18, 0.4 + (i % 4) * 0.08, Math.sin(i * 2.3) * 0.18] }, 4);
    // 玻璃球只畫出亮亮的弧線，看得到裡面
    for (const a of [0, Math.PI / 3, (Math.PI * 2) / 3]) s.ring(0.3, 0.008, '#e8f6ff', { at: [0, 0.5, 0], rot: [0, a, 0] }, Math.PI);
    s.ring(0.3, 0.01, '#e8f6ff', { at: [0, 0.5, 0], rot: [Math.PI / 2, 0, 0] }).ball(0.08, 0.05, 0.02, WHITE, { at: [-0.14, 0.68, 0.22] }, 8);
  },
  fox(s) {
    // 蜷起來睡覺的北極狐，大尾巴圍著身體
    s.ball(0.3, 0.22, 0.24, SNOW, { at: [0, 0.22, 0] }, 16);
    s.add(new THREE.TorusGeometry(0.3, 0.12, 10, 16, Math.PI * 1.2), SNOW, { at: [0, 0.14, 0.02], rot: [Math.PI / 2, 0, 0.3] });
    s.ball(0.07, 0.07, 0.07, '#e8eef4', { at: [0.28, 0.14, 0.26] }, 8);
    s.ball(0.15, 0.13, 0.15, SNOW, { at: [-0.2, 0.32, 0.15] }, 14).ball(0.07, 0.05, 0.09, SNOW, { at: [-0.22, 0.28, 0.3] }, 10).ball(0.02, 0.02, 0.02, INK, { at: [-0.22, 0.3, 0.39] }, 6);
    for (const side of [-1, 1]) {
      s.tube(0.001, 0.06, 0.12, SNOW, { at: [-0.2 + side * 0.08, 0.42, 0.1], rot: [-0.2, 0, side * -0.3] }, 8);
      s.box(0.05, 0.01, 0.01, INK, { at: [-0.2 + side * 0.06, 0.35, 0.28] }, 0);
    }
    s.tube(0.2, 0.2, 0.03, '#4dabf7', { at: [-0.2, 0.24, 0.15], rot: [0.3, 0, 0] }, 14);
  },
  iceCastle(s, glow) {
    // 冰雪城堡：淡藍的牆、四座尖塔和冰柱
    s.box(1.2, 0.8, 1.0, ICE, {}, 0.04).box(1.24, 0.06, 1.04, SNOW, { at: [0, 0.8, 0] }, 0.02);
    for (let i = 0; i < 7; i++) s.box(0.1, 0.12, 0.08, ICE, { at: [-0.54 + i * 0.18, 0.86, 0.48] }, 0.01);
    for (const [x, z] of [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]] as const) {
      s.tube(0.16, 0.18, 1.3, '#d8f0ff', { at: [x, 0, z] }, 10).tube(0.001, 0.22, 0.5, '#8fc8f0', { at: [x, 1.3, z] }, 10).ball(0.04, 0.04, 0.04, SNOW, { at: [x, 1.82, z] }, 6);
      s.tube(0.19, 0.19, 0.04, SNOW, { at: [x, 1.28, z] }, 10);
    }
    s.tube(0.2, 0.22, 1.5, '#d8f0ff', { at: [0, 0.4, -0.1] }, 12).tube(0.001, 0.26, 0.6, '#8fc8f0', { at: [0, 1.9, -0.1] }, 12);
    s.ring(0.2, 0.05, '#8fc8f0', { at: [0, 0.3, 0.5] }, Math.PI).box(0.4, 0.3, 0.02, '#7fb0d0', { at: [0, 0, 0.5] }, 0.01);
    for (let i = 0; i < 8; i++) s.tube(0.03, 0.001, 0.14 + (i % 3) * 0.06, '#e8f6ff', { at: [-0.5 + i * 0.14, 0.62 - (i % 3) * 0.06, 0.51], rot: [Math.PI, 0, 0] }, 5);
    for (const x of [-0.3, 0.3]) glow.box(0.12, 0.18, 0.01, WHITE, { at: [x, 0.42, 0.505] }, 0.01);
    glow.ball(0.05, 0.05, 0.05, WHITE, { at: [0, 1.3, 0.12] }, 8);
  },
  sleigh(s) {
    // 紅色雪橇和拉著它的小麋鹿
    const sled = new Shape();
    for (const x of [-0.28, 0.28]) runner(sled, x, 1.0, GOLD);
    sled.box(0.62, 0.36, 0.9, RED, { at: [0, 0.14, -0.05] }, 0.08).box(0.62, 0.42, 0.12, RED, { at: [0, 0.4, -0.45] }, 0.05);
    sled.box(0.5, 0.12, 0.6, CREAM, { at: [0, 0.48, -0.08] }, 0.04);
    sled.ring(0.18, 0.025, GOLD, { at: [0, 0.58, -0.5] }, Math.PI);
    for (const [x, z, c] of [[-0.12, -0.25, '#4dabf7'], [0.14, -0.2, GOLD]] as const) sled.box(0.18, 0.16, 0.16, c, { at: [x, 0.58, z] }, 0.015).box(0.19, 0.165, 0.03, RED, { at: [x, 0.58, z] }, 0);
    s.put(sled, { at: [0, 0, -0.3] });
    // 小麋鹿
    const deer = new Shape().ball(0.18, 0.2, 0.3, '#b9794a', { at: [0, 0.6, 0] }, 14);
    for (const [x, z] of [[-0.1, -0.18], [0.1, -0.18], [-0.1, 0.18], [0.1, 0.18]] as const) deer.tube(0.035, 0.03, 0.48, '#8a5a3a', { at: [x, 0.05, z] }, 6);
    deer.ball(0.12, 0.13, 0.14, '#b9794a', { at: [0, 0.9, 0.3] }, 12).ball(0.045, 0.045, 0.045, RED, { at: [0, 0.88, 0.45] }, 8);
    for (const side of [-1, 1]) {
      deer.ball(0.02, 0.025, 0.015, INK, { at: [side * 0.06, 0.95, 0.42] }, 6);
      deer.tube(0.012, 0.015, 0.22, '#8a5a3a', { at: [side * 0.06, 1.0, 0.26], rot: [-0.3, 0, side * -0.5] }, 5).tube(0.01, 0.012, 0.1, '#8a5a3a', { at: [side * 0.12, 1.12, 0.22], rot: [0.3, 0, side * 0.4] }, 4);
    }
    deer.tube(0.21, 0.21, 0.04, RED, { at: [0, 0.74, 0.2], rot: [0.5, 0, 0] }, 12).ball(0.04, 0.04, 0.04, GOLD, { at: [0, 0.7, 0.4] }, 6);
    s.put(deer, { at: [0, 0, 0.55], scale: [0.85, 0.85, 0.85] });
    for (const side of [-1, 1]) s.tube(0.008, 0.008, 0.6, '#6b3a22', { at: [side * 0.15, 0.5, 0.2], rot: [Math.PI / 2 - 0.15, 0, 0] }, 4);
  },
};
