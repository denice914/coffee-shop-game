// 第十套家具：復古懷舊。餐車卡座、黑膠唱片、老爺車、熔岩燈、汽水冰箱、老電視、大型電玩和電話亭，每件外形都不同。
import type { RetroKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const RED = '#e8414f';
const CREAM = '#fff1d6';
const MINT = '#7fd8c4';
const TEAL = '#2fa6a0';
const MUSTARD = '#f2b632';
const ORANGE = '#f27b35';
const CHROME = '#d8dde6';
const BLACK = '#2a2a33';
const BROWN = '#8a5a3a';
const DARK = '#5a3a28';
const PINK = '#ff8fb1';
const SKY = '#7fc8ff';

/** 白邊輪胎，軸朝 z */
const wheel = (s: Shape, x: number, y: number, z: number, r: number) => s.tube(r, r, 0.12, BLACK, { at: [x, y, z - 0.06], rot: [Math.PI / 2, 0, 0] }, 16).tube(r * 0.6, r * 0.6, 0.13, WHITE, { at: [x, y, z - 0.065], rot: [Math.PI / 2, 0, 0] }, 14).tube(r * 0.3, r * 0.3, 0.14, CHROME, { at: [x, y, z - 0.07], rot: [Math.PI / 2, 0, 0] }, 10);

// ---------- 座位 ----------

const BOOTH_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'pedestal', stool: 'pedestal', arm: 'slab' },
  rug: [BLACK, CREAM], frame: CHROME, cushion: RED, arm: RED, top: MINT, edge: CHROME, leg: CHROME, stool: RED,
  back(s) {
    // 美式餐車的紅色卡座：高靠背上一條條車縫線，頂上包著亮亮的鉻邊
    s.box(0.24, 1.05, 1.7, RED, { at: [-0.4, 0.2, 0] }, 0.1);
    for (let i = 0; i < 5; i++) s.box(0.02, 0.85, 0.03, '#c42f3c', { at: [-0.27, 0.3, -0.6 + i * 0.3] }, 0);
    s.tube(0.06, 0.06, 1.72, CHROME, { at: [-0.4, 1.25, -0.86], rot: [Math.PI / 2, 0, 0] }, 10);
    s.box(0.04, 0.3, 0.9, CHROME, { at: [-0.54, 1.3, 0] }, 0.02).box(0.03, 0.22, 0.82, SKY, { at: [-0.54, 1.34, 0] }, 0.01);
  },
  center: () => new Shape().tube(0.035, 0.03, 0.12, RED, {}, 10).tube(0.01, 0.01, 0.06, MUSTARD, { at: [0, 0.12, 0] }, 6).tube(0.03, 0.025, 0.1, MUSTARD, { at: [0.08, 0, 0] }, 10),
};

const VINYL_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'drum', stool: 'round', arm: 'roll' },
  rug: [BLACK, PINK], frame: BLACK, cushion: PINK, arm: BLACK, top: CREAM, edge: BLACK, leg: CHROME, stool: PINK,
  back(s) {
    // 一張立起來的大黑膠唱片，一圈圈的紋路，中間是紅色標籤
    s.tube(0.85, 0.85, 0.1, BLACK, { at: [-0.45, 0.95, 0], rot: [0, 0, Math.PI / 2] }, 32);
    for (const r of [0.75, 0.62, 0.5]) s.ring(r, 0.008, '#4a4a58', { at: [-0.34, 0.95, 0], rot: [0, Math.PI / 2, 0] });
    s.tube(0.25, 0.25, 0.11, RED, { at: [-0.445, 0.95, 0], rot: [0, 0, Math.PI / 2] }, 20);
    s.tube(0.04, 0.04, 0.12, CREAM, { at: [-0.44, 0.95, 0], rot: [0, 0, Math.PI / 2] }, 10);
    s.box(0.03, 0.06, 0.25, '#ffffff', { at: [-0.33, 0.62, 0.18], rot: [0.6, 0, 0] }, 0.01);
  },
  center: () => new Shape().tube(0.07, 0.07, 0.01, BLACK, {}, 16).tube(0.025, 0.025, 0.012, RED, {}, 10),
};

const CAR_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'four', stool: 'cube', arm: 'rail' },
  rug: [TEAL, CREAM], frame: MINT, cushion: CREAM, arm: MINT, top: CREAM, edge: CHROME, leg: CHROME, stool: MINT,
  back(s) {
    // 老爺車的車尾當靠背：兩邊翹起的尾翼、紅色尾燈、鉻保險桿和備胎
    s.box(0.35, 0.6, 1.8, MINT, { at: [-0.42, 0.15, 0] }, 0.12);
    for (const z of [-0.85, 0.85]) {
      s.tube(0.001, 0.3, 0.45, MINT, { at: [-0.42, 0.7, z], rot: [0, 0, 0], scale: [0.4, 1, 0.5] }, 3);
      s.ball(0.06, 0.1, 0.05, RED, { at: [-0.28, 0.6, z] }, 8);
    }
    s.box(0.1, 0.1, 1.9, CHROME, { at: [-0.25, 0.15, 0] }, 0.05);
    s.box(0.04, 0.12, 0.3, '#f6f0c0', { at: [-0.24, 0.35, 0] }, 0.02);
    s.tube(0.22, 0.22, 0.1, BLACK, { at: [-0.5, 0.95, 0], rot: [0, 0, Math.PI / 2] }, 16).tube(0.13, 0.13, 0.11, WHITE, { at: [-0.495, 0.95, 0], rot: [0, 0, Math.PI / 2] }, 14);
  },
  center: () => new Shape().box(0.12, 0.05, 0.08, RED, {}, 0.02).ball(0.02, 0.02, 0.02, CHROME, { at: [0.04, 0.05, 0.04] }, 6),
};

// ---------- 全部 20 件 ----------

export const RETRO_MODELS: Record<RetroKind, Build> = {
  boothSeat: (s) => seatSet(s, BOOTH_SEAT),
  vinylSeat: (s) => seatSet(s, VINYL_SEAT),
  carSeat: (s) => seatSet(s, CAR_SEAT),

  checkRug(s) {
    // 黑白棋盤格，外面一圈紅邊
    s.box(2, 0.02, 2, RED, {}, 0.01);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) s.box(0.3, 0.025, 0.3, (i + j) % 2 ? BLACK : CREAM, { at: [-0.75 + i * 0.3, 0, -0.75 + j * 0.3] }, 0);
  },
  recordRug(s) {
    // 圓形黑膠唱片：細細的紋路和中間的粉紅標籤
    disc(s, 0.95, 0.95, BLACK, 0, 0, 0.02);
    for (const r of [0.85, 0.72, 0.6, 0.48]) s.ring(r, 0.008, '#4a4a58', { at: [0, 0.022, 0], rot: [Math.PI / 2, 0, 0] });
    disc(s, 0.3, 0.3, PINK, 0, 0, 0.026);
    disc(s, 0.06, 0.06, CREAM, 0, 0, 0.03);
    s.box(0.5, 0.026, 0.06, WHITE, { at: [0.35, 0, -0.45], rot: [0, 0.7, 0] }, 0.01);
  },
  zigzagRug(s) {
    // 七十年代的鋸齒條紋：芥末黃、橘色和青綠一排排折來折去
    s.box(2.4, 0.02, 1.6, CREAM, {}, 0.01);
    [MUSTARD, ORANGE, TEAL, ORANGE, MUSTARD].forEach((c, row) => {
      for (let i = 0; i < 8; i++) s.box(0.36, 0.026, 0.12, c, { at: [-1.05 + i * 0.3, 0, -0.6 + row * 0.3], rot: [0, i % 2 ? 0.6 : -0.6, 0] }, 0);
    });
  },

  snakePlant(s) {
    // 細腳的芥末黃花盆，插著一片片直挺挺的虎尾蘭
    for (const a of [0.5, 2.6, 4.7]) s.tube(0.015, 0.015, 0.32, BLACK, { at: [Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16], rot: [Math.sin(a) * -0.2, 0, Math.cos(a) * 0.2] }, 5);
    s.tube(0.24, 0.17, 0.32, MUSTARD, { at: [0, 0.3, 0] }, 14).tube(0.22, 0.22, 0.02, DARK, { at: [0, 0.6, 0] }, 14);
    for (const [x, z, h, lean] of [[0, 0, 0.75, 0], [-0.1, 0.06, 0.6, 0.2], [0.1, -0.04, 0.65, -0.18], [0.04, 0.11, 0.5, -0.1], [-0.06, -0.1, 0.55, 0.12]] as const) {
      s.ball(0.06, h / 2, 0.02, '#3d8a50', { at: [x, 0.6 + h / 2, z], rot: [0, x * 8, lean] }, 8);
      s.ball(0.062, h * 0.45, 0.012, '#d8e27a', { at: [x, 0.62 + h / 2, z], rot: [0, x * 8, lean] }, 8);
    }
  },
  macrame(s) {
    // 三腳木架吊著繩編花籃，裡面的綠蘿垂下來
    for (const a of [0.5, 2.6, 4.7]) s.tube(0.025, 0.03, 1.75, '#c9935e', { at: [Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34], rot: [-Math.sin(a) * 0.19, 0, Math.cos(a) * 0.19] }, 6);
    s.ball(0.05, 0.05, 0.05, '#c9935e', { at: [0, 1.7, 0] }, 8);
    for (const a of [0, 2.1, 4.2]) s.tube(0.006, 0.006, 0.6, CREAM, { at: [Math.cos(a) * 0.15, 1.05, Math.sin(a) * 0.15], rot: [Math.sin(a) * -0.24, 0, Math.cos(a) * 0.24] }, 3);
    for (const y of [1.2, 1.35]) s.ring(0.09 - (y - 1.2) * 0.3, 0.012, CREAM, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.ball(0.17, 0.14, 0.17, '#e8c89a', { at: [0, 1.0, 0] }, 12);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      for (let k = 0; k < 4; k++) s.ball(0.05, 0.035, 0.03, k % 2 ? '#5dbb63' : '#3d9650', { at: [Math.cos(a) * 0.18, 1.08 - k * 0.12 - (i % 3) * 0.04, Math.sin(a) * 0.18], rot: [0, a, 0] }, 6);
    }
  },
  atomTree(s) {
    // 原子造型的雕塑樹：細細的棒子四面八方伸出去，尾端是彩色小球
    s.tube(0.3, 0.34, 0.12, BLACK, {}, 16).tube(0.05, 0.06, 1.4, BROWN, { at: [0, 0.12, 0] }, 8).ball(0.1, 0.1, 0.1, BLACK, { at: [0, 1.25, 0] }, 10);
    const colors = [MUSTARD, ORANGE, TEAL, RED, MINT, PINK];
    for (let i = 0; i < 20; i++) {
      const up = 0.3 + (i % 4) * 0.35;
      const a = i * 2.4;
      const [dx, dy, dz] = [Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)];
      const len = 0.4 + (i % 3) * 0.15;
      const base: [number, number, number] = [0, 1.05 + (i % 5) * 0.1, 0];
      s.tube(0.022, 0.022, len, BLACK, { at: base, rot: [Math.atan2(dz, dy), 0, -Math.atan2(dx, Math.hypot(dy, dz))] }, 4);
      s.ball(0.1, 0.1, 0.1, colors[i % colors.length]!, { at: [base[0] + dx * len, base[1] + dy * len, base[2] + dz * len] }, 10);
    }
  },

  lavaLamp(s, glow) {
    // 鉻色火箭形底座，上面是熔岩燈，裡面的泡泡會發光
    s.tube(0.12, 0.22, 0.35, CHROME, {}, 14).tube(0.16, 0.12, 0.6, PINK, { at: [0, 0.35, 0] }, 14);
    s.tube(0.08, 0.16, 0.2, CHROME, { at: [0, 0.95, 0] }, 14);
    for (const [y, r, z] of [[0.5, 0.08, 0.08], [0.7, 0.06, 0.108], [0.82, 0.05, 0.125]] as const) glow.ball(r, r * 1.2, r, WHITE, { at: [(y - 0.65) * 0.3, y, z] }, 8);
    s.ball(0.09, 0.06, 0.09, ORANGE, { at: [0, 0.42, 0] }, 10);
    s.tube(0.13, 0.13, 0.05, CHROME, { at: [0, 1.15, 0] }, 12).ball(0.04, 0.04, 0.04, CHROME, { at: [0, 1.22, 0] }, 6);
  },
  arcLamp(s, glow) {
    // 大理石底座上一根大大的弧形鐵桿，前端吊著半圓燈罩
    s.box(0.36, 0.22, 0.36, CREAM, { at: [-0.4, 0, 0] }, 0.04);
    s.tube(0.025, 0.025, 1.3, CHROME, { at: [-0.4, 0.22, 0] }, 6);
    s.ring(0.475, 0.025, CHROME, { at: [0.075, 1.52, 0] }, Math.PI);
    s.tube(0.008, 0.008, 0.14, CHROME, { at: [0.55, 1.4, 0] }, 4);
    s.tube(0.06, 0.3, 0.26, MUSTARD, { at: [0.55, 1.16, 0] }, 18).ball(0.06, 0.04, 0.06, MUSTARD, { at: [0.55, 1.42, 0] }, 8);
    glow.ball(0.2, 0.05, 0.2, WHITE, { at: [0.55, 1.17, 0] }, 12);
  },

  sodaFridge(s, _glow, deco) {
    // 圓角的紅色復古冰箱，門開著，裡面兩層放汽水
    s.box(1.0, 1.7, 0.65, RED, { at: [-0.05, 0, -0.02] }, 0.14);
    s.box(0.84, 1.3, 0.04, '#f6f3ee', { at: [-0.05, 0.12, 0.29] }, 0.02);
    for (const y of [0.6, 1.1]) s.box(0.84, 0.03, 0.4, CHROME, { at: [-0.05, y - 0.02, 0.1] }, 0.005);
    s.box(0.84, 0.32, 0.04, CREAM, { at: [-0.05, 1.32, 0.31] }, 0.03);
    s.box(0.06, 1.3, 0.62, RED, { at: [0.47, 0.12, 0.62], rot: [0, -1.25, 0] }, 0.04);
    s.box(0.04, 0.3, 0.04, CHROME, { at: [0.25, 0.7, 0.95], rot: [0, -1.25, 0] }, 0.02);
    deco.box(0.5, 0.12, 0.03, WHITE, { at: [-0.05, 1.42, 0.34] }, 0.02);
    for (const x of [-0.25, -0.05, 0.15]) deco.tube(0.03, 0.03, 0.18, [ORANGE, TEAL, PINK][Math.round((x + 0.25) * 5)]!, { at: [x, 0.14, 0.1] }, 8);
  },
  recordRack(s, _glow, deco) {
    // 矮矮的柚木唱片櫃，細腳斜斜的，格子裡插著彩色唱片封套，上面擺唱盤
    for (const [x, z] of [[-0.62, -0.18], [0.62, -0.18], [-0.62, 0.18], [0.62, 0.18]] as const) s.tube(0.02, 0.03, 0.2, BLACK, { at: [x, 0, z], rot: [z * 1.2, 0, -x * 0.25] }, 5);
    s.box(1.5, 0.58, 0.48, '#b5733f', { at: [0, 0.2, 0] }, 0.03);
    s.box(0.7, 0.48, 0.04, DARK, { at: [-0.375, 0.25, 0.24] }, 0.01).ball(0.03, 0.03, 0.02, GOLD, { at: [-0.1, 0.5, 0.27] }, 6);
    s.box(0.68, 0.46, 0.3, '#6b4128', { at: [0.375, 0.26, 0.1] }, 0.01);
    const sleeves = [MUSTARD, TEAL, RED, PINK, ORANGE, MINT, SKY, CREAM];
    sleeves.forEach((c, i) => deco.box(0.05, 0.4, 0.36, c, { at: [0.1 + i * 0.075, 0.27, 0.11], rot: [0, 0, (i % 3) * 0.06] }, 0.005));
    s.box(0.5, 0.06, 0.36, BLACK, { at: [-0.4, 0.78, -0.02] }, 0.02).tube(0.14, 0.14, 0.015, '#4a4a58', { at: [-0.44, 0.84, -0.02] }, 18).tube(0.04, 0.04, 0.02, RED, { at: [-0.44, 0.84, -0.02] }, 10);
    s.tube(0.008, 0.008, 0.2, CHROME, { at: [-0.25, 0.86, -0.12], rot: [0, 0, 1.3] }, 4);
  },
  tvCabinet(s, glow) {
    // 木頭電視櫃上一台圓角老電視，兔耳天線、旋鈕，底下兩層開放格子
    s.box(1.2, 0.85, 0.56, '#b5733f', {}, 0.04);
    s.box(1.1, 0.04, 0.5, DARK, { at: [0, 0.42, 0.03] }, 0.01).box(1.1, 0.04, 0.5, DARK, { at: [0, 0.04, 0.03] }, 0.01);
    s.box(1.1, 0.78, 0.04, DARK, { at: [0, 0.04, -0.22] }, 0.01);
    s.box(0.9, 0.62, 0.5, TEAL, { at: [0, 0.85, -0.02] }, 0.12);
    s.box(0.58, 0.46, 0.04, '#3a4a50', { at: [-0.1, 0.93, 0.22] }, 0.08);
    glow.box(0.5, 0.38, 0.02, WHITE, { at: [-0.1, 0.97, 0.24] }, 0.07);
    for (const y of [1.2, 1.06]) s.tube(0.04, 0.04, 0.04, CREAM, { at: [0.33, y, 0.22], rot: [Math.PI / 2, 0, 0] }, 10);
    for (const side of [-1, 1]) s.tube(0.008, 0.008, 0.5, CHROME, { at: [0, 1.47, -0.05], rot: [0, 0, side * 0.5] }, 4).ball(0.025, 0.025, 0.025, CHROME, { at: [side * -0.24, 1.91, -0.05] }, 6);
    s.ball(0.07, 0.04, 0.07, BLACK, { at: [0, 1.47, -0.05] }, 8);
  },

  gumball(s) {
    // 紅色底座的扭蛋糖果機，透明圓罩裡塞滿彩色糖球
    s.tube(0.22, 0.26, 0.5, RED, {}, 14).box(0.14, 0.12, 0.05, CHROME, { at: [0, 0.25, 0.22] }, 0.02);
    s.tube(0.03, 0.03, 0.04, CHROME, { at: [0, 0.31, 0.24], rot: [Math.PI / 2, 0, 0] }, 8);
    s.tube(0.2, 0.22, 0.1, RED, { at: [0, 0.5, 0] }, 14);
    const colors = [RED, MUSTARD, TEAL, PINK, ORANGE, SKY, MINT, WHITE];
    let n = 0;
    for (let lat = -2; lat <= 2; lat++) {
      const y = 0.84 + lat * 0.11;
      const r = Math.sqrt(Math.max(0.01, 0.27 * 0.27 - (lat * 0.11) ** 2));
      ring(Math.max(3, Math.round(r * 30)), (a) => s.ball(0.06, 0.06, 0.06, colors[n++ % colors.length]!, { at: [Math.cos(a + lat) * r, y, Math.sin(a + lat) * r] }, 8));
    }
    s.ball(0.2, 0.2, 0.2, '#e8f6ff', { at: [0, 0.84, 0] }, 10);
    s.tube(0.12, 0.16, 0.1, RED, { at: [0, 1.1, 0] }, 14).ball(0.05, 0.05, 0.05, CHROME, { at: [0, 1.22, 0] }, 8);
  },
  arcade(s, glow) {
    // 大型電玩機台：斜斜的螢幕、搖桿、彩色按鈕和頂上的發光招牌
    s.box(0.8, 1.6, 0.7, '#6a4ac9', { at: [0, 0, -0.05] }, 0.04);
    for (const x of [-0.41, 0.41]) s.box(0.04, 1.6, 0.72, MUSTARD, { at: [x, 0, -0.05] }, 0.01);
    s.box(0.72, 0.5, 0.06, BLACK, { at: [0, 0.98, 0.28], rot: [-0.25, 0, 0] }, 0.03);
    glow.box(0.6, 0.4, 0.02, WHITE, { at: [0, 1.02, 0.31], rot: [-0.25, 0, 0] }, 0.02);
    s.box(0.78, 0.08, 0.3, BLACK, { at: [0, 0.82, 0.3], rot: [0.25, 0, 0] }, 0.03);
    s.tube(0.012, 0.012, 0.12, CHROME, { at: [-0.18, 0.9, 0.38] }, 5).ball(0.04, 0.04, 0.04, RED, { at: [-0.18, 1.03, 0.38] }, 8);
    for (const [x, c] of [[0.05, RED], [0.15, MUSTARD], [0.25, TEAL]] as const) s.tube(0.03, 0.03, 0.03, c, { at: [x, 0.89, 0.38 - (x - 0.05) * 0.1] }, 10);
    s.box(0.84, 0.28, 0.2, BLACK, { at: [0, 1.5, 0.15] }, 0.03);
    glow.box(0.76, 0.2, 0.02, WHITE, { at: [0, 1.54, 0.26] }, 0.01);
    s.box(0.2, 0.08, 0.02, CHROME, { at: [0, 0.4, 0.3] }, 0.01);
  },
  robotToy(s) {
    // 鐵皮機器人：方方的身體、表盤胸口、鉗子手和天線
    for (const side of [-1, 1]) s.box(0.16, 0.36, 0.22, '#9aa4b0', { at: [side * 0.12, 0, 0] }, 0.03).box(0.2, 0.06, 0.28, RED, { at: [side * 0.12, 0, 0.02] }, 0.02);
    s.box(0.5, 0.5, 0.34, CHROME, { at: [0, 0.36, 0] }, 0.06);
    s.ring(0.09, 0.015, RED, { at: [0, 0.62, 0.17] }).tube(0.08, 0.08, 0.02, CREAM, { at: [0, 0.62, 0.16], rot: [Math.PI / 2, 0, 0] }, 14);
    s.box(0.01, 0.07, 0.01, BLACK, { at: [0.02, 0.6, 0.18], rot: [0, 0, -0.6] }, 0);
    for (const side of [-1, 1]) {
      s.tube(0.04, 0.04, 0.3, '#9aa4b0', { at: [side * 0.27, 0.78, 0], rot: [0, 0, side * 2.6] }, 8);
      s.ring(0.06, 0.022, RED, { at: [side * 0.42, 0.5, 0.02] }, Math.PI * 1.5);
    }
    s.box(0.38, 0.3, 0.3, CHROME, { at: [0, 0.86, 0] }, 0.05);
    for (const side of [-1, 1]) s.tube(0.05, 0.05, 0.03, MUSTARD, { at: [side * 0.09, 1.02, 0.15], rot: [Math.PI / 2, 0, 0] }, 12);
    s.box(0.16, 0.03, 0.01, BLACK, { at: [0, 0.92, 0.155] }, 0);
    s.tube(0.01, 0.01, 0.16, BLACK, { at: [0, 1.16, 0] }, 4).ball(0.04, 0.04, 0.04, RED, { at: [0, 1.32, 0] }, 8);
  },
  rockingHorse(s) {
    // 木頭搖搖馬：弧形搖腳、圓身體、毛線鬃毛和紅馬鞍
    for (const z of [-0.18, 0.18]) s.ring(0.9, 0.03, DARK, { at: [0, 0.92, z], rot: [0, 0, Math.PI + 0.85] }, Math.PI - 1.7);
    for (const x of [-0.3, 0.3]) for (const z of [-0.18, 0.18]) s.tube(0.03, 0.03, 0.42, '#c9935e', { at: [x, 0.08, z], rot: [z * -0.4, 0, x * 0.3] }, 6);
    s.ball(0.42, 0.18, 0.16, '#e8c89a', { at: [0, 0.6, 0] }, 14);
    s.box(0.3, 0.06, 0.34, RED, { at: [-0.02, 0.74, 0] }, 0.03);
    s.tube(0.08, 0.1, 0.32, '#e8c89a', { at: [0.32, 0.65, 0], rot: [0, 0, -0.5] }, 10);
    s.ball(0.18, 0.12, 0.11, '#e8c89a', { at: [0.55, 0.98, 0], rot: [0, 0, -0.4] }, 12);
    for (let i = 0; i < 5; i++) s.ball(0.05, 0.05, 0.05, ORANGE, { at: [0.3 + i * 0.05, 0.82 + i * 0.05, 0] }, 6);
    for (const side of [-1, 1]) {
      s.ball(0.02, 0.025, 0.02, BLACK, { at: [0.6, 1.03, side * 0.09] }, 6);
      s.tube(0.001, 0.035, 0.08, '#e8c89a', { at: [0.48, 1.08, side * 0.06] }, 5);
    }
    for (let i = 0; i < 4; i++) s.ball(0.04, 0.08, 0.04, ORANGE, { at: [-0.45 - i * 0.03, 0.62 - i * 0.07, 0] }, 6);
  },
  phoneBooth(s, glow) {
    // 紅色電話亭：格子窗、頂上發光的招牌和裡面的電話
    s.box(1.0, 0.08, 1.0, RED, {}, 0.02);
    for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]] as const) s.box(0.1, 1.85, 0.1, RED, { at: [x, 0.08, z] }, 0.02);
    s.box(0.9, 1.6, 0.04, '#c42f3c', { at: [0, 0.15, -0.45] }, 0.01);
    for (const [rot, x, z] of [[0, 0, 0.45], [Math.PI / 2, -0.45, 0], [Math.PI / 2, 0.45, 0]] as const) {
      const pane = new Shape().box(0.8, 1.3, 0.03, '#bfe3ff', {}, 0.01);
      for (let i = 1; i < 3; i++) pane.box(0.05, 1.3, 0.04, RED, { at: [-0.4 + i * 0.267, 0, 0] }, 0);
      for (let j = 1; j < 6; j++) pane.box(0.8, 0.04, 0.04, RED, { at: [0, j * 0.217, 0] }, 0);
      s.put(pane, { at: [x, 0.5, z], rot: [0, rot, 0] });
    }
    s.box(0.9, 0.08, 0.9, RED, { at: [0, 0.35, 0] }, 0.01);
    s.box(1.08, 0.2, 1.08, RED, { at: [0, 1.93, 0] }, 0.03).box(0.9, 0.18, 0.9, RED, { at: [0, 2.12, 0] }, 0.08);
    glow.box(0.6, 0.12, 0.02, WHITE, { at: [0, 1.96, 0.55] }, 0.01);
    s.ball(0.06, 0.06, 0.06, GOLD, { at: [0, 2.3, 0] }, 8);
    s.box(0.2, 0.28, 0.1, BLACK, { at: [0, 1.0, -0.4] }, 0.03).box(0.06, 0.18, 0.06, BLACK, { at: [0.12, 1.06, -0.36] }, 0.02);
  },
  retroCar(s) {
    // 薄荷綠的小老爺車：圓圓的車頭燈、白邊輪胎、鉻保險桿和小敞篷
    for (const [x, z] of [[-0.6, 0.45], [0.6, 0.45], [-0.6, -0.45], [0.6, -0.45]] as const) wheel(s, x, 0.2, z, 0.2);
    s.box(1.9, 0.4, 0.9, MINT, { at: [0, 0.2, 0] }, 0.18);
    for (const x of [-0.6, 0.6]) s.ball(0.3, 0.2, 0.47, MINT, { at: [x, 0.42, 0] }, 14);
    s.box(0.8, 0.35, 0.8, CREAM, { at: [-0.15, 0.58, 0] }, 0.14);
    s.box(0.06, 0.32, 0.76, '#bfe3ff', { at: [0.28, 0.58, 0], rot: [0, 0, 0.3] }, 0.02);
    for (const x of [-0.97, 0.97]) s.box(0.08, 0.1, 0.95, CHROME, { at: [x, 0.18, 0] }, 0.04);
    for (const z of [-0.28, 0.28]) {
      s.ball(0.09, 0.09, 0.09, '#fff6c0', { at: [0.94, 0.42, z] }, 10).ring(0.09, 0.018, CHROME, { at: [0.96, 0.42, z], rot: [0, Math.PI / 2, 0] });
      s.ball(0.05, 0.07, 0.05, RED, { at: [-0.95, 0.42, z] }, 8);
    }
    s.box(0.04, 0.12, 0.3, CHROME, { at: [0.98, 0.26, 0] }, 0.02);
  },
};
