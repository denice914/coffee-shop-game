// 第三十五套家具：電玩街機。像素方塊、搖桿、卡帶、霓虹燈和夾娃娃機，每件外形都不同。
import type { ArcadeKind } from '../furniture.ts';
import { GOLD, WHITE, glassJar, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const INK = '#2a2440';
const PURPLE = '#7a4fe0';
const PINK = '#ff4fa8';
const CYAN = '#2fd8f0';
const LIME = '#7ff04a';
const YELLOW = '#ffd23c';
const RED = '#ff4a5a';
const GREY = '#c8ccd8';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 用小方塊排出一張像素圖；rows 是由上往下的字串，字元對到顏色，點是空格。在 x-y 平面 */
function pixels(s: Shape, rows: string[], colors: Record<string, string>, size: number, at: [number, number, number], depth = size): void {
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    const color = colors[ch];
    if (color) s.box(size, size, depth, color, { at: [at[0] + (c - (row.length - 1) / 2) * size, at[1] + (rows.length - 1 - r) * size, at[2]] }, size * 0.12);
  }));
}

const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];

/** 一個大搖桿：底座、桿子、圓球頭 */
function joystick(size: number, ball = RED): Shape {
  return new Shape().box(0.3 * size, 0.1 * size, 0.3 * size, INK, {}, 0.03 * size).tube(0.02 * size, 0.025 * size, 0.3 * size, GREY, { at: [0, 0.1 * size, 0] }, 8).ball(0.07 * size, 0.07 * size, 0.07 * size, ball, { at: [0, 0.42 * size, 0] }, 12);
}

/** 一個遊戲手把，平放，面朝上 */
function gamepad(size: number, body = PURPLE): Shape {
  const g = new Shape().box(0.36 * size, 0.06 * size, 0.18 * size, body, {}, 0.05 * size);
  for (const x of [-1, 1]) g.ball(0.09 * size, 0.04 * size, 0.1 * size, body, { at: [x * 0.16 * size, 0.03 * size, 0.04 * size] }, 10);
  g.box(0.08 * size, 0.02 * size, 0.025 * size, INK, { at: [-0.1 * size, 0.06 * size, 0] }, 0).box(0.025 * size, 0.02 * size, 0.08 * size, INK, { at: [-0.1 * size, 0.06 * size, 0] }, 0);
  [[0.1, -0.03, RED], [0.14, 0, YELLOW], [0.1, 0.03, LIME], [0.06, 0, CYAN]].forEach(([x, z, c]) => g.tube(0.015 * size, 0.015 * size, 0.02 * size, c as string, { at: [(x as number) * size, 0.06 * size, (z as number) * size] }, 8));
  return g;
}

// ---------- 座位 ----------

const PIXEL_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'cube', arm: 'slab' },
  rug: [INK, PINK], frame: INK, cushion: PINK, arm: PURPLE, top: CYAN, edge: INK, leg: INK, stool: YELLOW,
  back(s) {
    // 一顆用方塊拼成的像素大愛心立在後面
    const heart = new Shape();
    pixels(heart, HEART, { X: RED }, 0.22, [0, 0, 0], 0.15);
    pixels(heart, ['.W.....', 'WW.....'], { W: WHITE }, 0.22, [0, 0.88, 0.02], 0.14);
    s.put(heart, { at: [-0.5, 0.35, 0], rot: [0, HALF, 0] });
  },
  center: () => {
    const c = new Shape();
    pixels(c, ['.X.', 'XXX', '.X.'], { X: YELLOW }, 0.04, [0, 0, 0]);
    return c;
  },
};

const STICK_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'drum', stool: 'round', arm: 'roll' },
  rug: [PURPLE, CYAN], frame: INK, cushion: PURPLE, arm: INK, top: INK, edge: CYAN, leg: GREY, stool: RED,
  back(s) {
    // 靠背是一大片控制面板，左邊一支大搖桿，右邊一排彩色按鈕
    s.box(0.5, 0.55, 1.8, INK, { at: [-0.5, 0.3, 0], rot: [0, 0, 0.35] }, 0.06);
    s.put(joystick(2.2), { at: [-0.55, 0.85, -0.45], rot: [0, 0, 0.35] });
    [RED, YELLOW, LIME, CYAN].forEach((c, i) => s.tube(0.1, 0.1, 0.08, c, { at: [-0.6 + i * 0.02, 0.83 + i * 0.01, 0.05 + i * 0.22], rot: [0, 0, 0.35] }, 14));
    for (let i = 0; i < 9; i++) s.ball(0.03, 0.03, 0.03, [PINK, CYAN, YELLOW][i % 3]!, { at: [-0.37, 0.4, -0.8 + i * 0.2] }, 6);
  },
  center: () => new Shape().put(joystick(0.35, CYAN), {}),
};

const CART_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'four' },
  rug: [INK, PURPLE], top: GREY, edge: PURPLE, leg: INK,
  chair(s) {
    // 灰色方凳，背後插著一張超大的遊戲卡帶，貼紙上畫著星星
    s.box(0.5, 0.44, 0.5, '#5a5870', {}, 0.05).box(0.5, 0.06, 0.5, PINK, { at: [0, 0.42, 0] }, 0.03);
    s.box(0.1, 0.95, 0.6, GREY, { at: [-0.2, 0.42, 0] }, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.11, 0.05, 0.08, '#9a9eac', { at: [-0.2, 1.38, -0.2 + i * 0.1] }, 0.01);
    s.box(0.02, 0.5, 0.48, CYAN, { at: [-0.14, 0.75, 0] }, 0.02);
    s.put(star(0.12, 0.02, YELLOW), { at: [-0.13, 1.0, 0], rot: [0, HALF, 0] });
    for (let i = 0; i < 6; i++) s.box(0.11, 0.08, 0.03, GOLD, { at: [-0.2, 0.42, -0.2 + i * 0.08] }, 0);
  },
  center: () => new Shape().box(0.12, 0.02, 0.14, GREY, {}, 0.01).box(0.1, 0.021, 0.07, PINK, { at: [0, 0, 0.02] }, 0.01),
};

const PAD_DINING: DiningLook = {
  forms: { rug: 'square', table: 'pedestal' },
  rug: [PINK, WHITE], top: WHITE, edge: PINK, leg: PURPLE,
  chair(s) {
    // 圓凳後面立著一個巨大的遊戲手把，十字鍵和四顆按鈕都朝前
    s.tube(0.25, 0.27, 0.42, PURPLE, {}, 16).ball(0.26, 0.07, 0.26, PINK, { at: [0, 0.42, 0] }, 14);
    s.put(gamepad(3.2), { at: [-0.25, 1.0, 0], rot: [0, 0, HALF] });
    s.box(0.08, 0.5, 0.08, INK, { at: [-0.25, 0.42, 0] }, 0.02);
  },
  center: () => new Shape().put(gamepad(0.4, CYAN), {}),
};

// ---------- 全部 23 件 ----------

export const ARCADE_MODELS: Record<ArcadeKind, Build> = {
  pixelSeat: (s) => seatSet(s, PIXEL_SEAT),
  stickSeat: (s) => seatSet(s, STICK_SEAT),
  cartDining: (s) => diningSet(s, CART_DINING),
  padDining: (s) => diningSet(s, PAD_DINING),

  pixelRug(s) {
    // 深紫底上，用方塊拼出一隻像素小貓臉
    s.box(2.2, 0.02, 1.6, INK, {}, 0.03);
    const cat = new Shape();
    pixels(cat, ['X.....X', 'XX...XX', 'XXXXXXX', 'XWBXBWX', 'XXXPXXX', '.XXXXX.'], { X: YELLOW, W: WHITE, B: INK, P: PINK }, 0.16, [0, 0, 0], 0.02);
    s.put(cat, { at: [0, 0.02, 0.4], rot: [-HALF, 0, 0] });
    for (let i = 0; i < 12; i++) s.box(0.06, 0.025, 0.06, [CYAN, PINK, LIME][i % 3]!, { at: [-1 + ((i * 7) % 12) * 0.17, 0, -0.7 + (i % 2) * 1.4] }, 0.01);
  },
  danceRug(s) {
    // 跳舞機的踩踏墊：九宮格，四個方向的箭頭會發亮
    s.box(1.9, 0.04, 1.9, '#5a5870', {}, 0.04);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s.box(0.56, 0.05, 0.56, (r + c) % 2 ? INK : '#3a3458', { at: [-0.6 + c * 0.6, 0, -0.6 + r * 0.6] }, 0.03);
    [[0, -0.6, 0, PINK], [0, 0.6, Math.PI, CYAN], [-0.6, 0, -HALF, LIME], [0.6, 0, HALF, YELLOW]].forEach(([x, z, a, c]) => {
      s.tube(0.2, 0.2, 0.06, c as string, { at: [x as number, 0, z as number], rot: [0, a as number, 0], scale: [1, 1, 0.9] }, 3);
      s.box(0.12, 0.06, 0.18, c as string, { at: [(x as number) * 1.2, 0, (z as number) * 1.2] }, 0.01);
    });
    s.put(star(0.15, 0.06, WHITE), { at: [0, 0.03, 0], rot: [-HALF, 0, 0] });
  },

  pixelTree(s) {
    // 方方正正的像素樹：方塊樹幹、一層層方塊葉子，還有像素蘋果
    s.box(0.45, 0.3, 0.45, '#8a5a35', {}, 0.02);
    s.box(0.2, 0.7, 0.2, '#8a5a35', { at: [0, 0.3, 0] }, 0.01);
    for (const [y, w] of [[0.85, 0.8], [1.15, 0.65], [1.4, 0.45]] as const) s.box(w, 0.3, w, y > 1.3 ? '#5fd85a' : '#3fbf4a', { at: [0, y, 0] }, 0.01);
    for (const [x, y, z] of [[0.41, 0.95, 0.1], [-0.2, 1.25, 0.33], [0.1, 1.5, 0.23]] as const) s.box(0.1, 0.1, 0.1, RED, { at: [x, y, z] }, 0.01);
  },
  neonCactus(s, glow) {
    // 黑色方盆裡，霓虹燈管彎成的仙人掌，燈管會亮
    s.box(0.45, 0.35, 0.45, INK, {}, 0.04).box(0.48, 0.04, 0.48, PINK, { at: [0, 0.35, 0] }, 0.02);
    glow.tube(0.035, 0.035, 0.9, WHITE, { at: [0, 0.38, 0] }, 8);
    for (const side of [-1, 1]) {
      glow.tube(0.03, 0.03, 0.2, WHITE, { at: [side * 0.02, 0.7 + side * 0.1, 0], rot: [0, 0, -side * HALF] }, 8);
      glow.tube(0.03, 0.03, 0.3, WHITE, { at: [side * 0.22, 0.7 + side * 0.1, 0] }, 8);
    }
    s.tube(0.05, 0.05, 0.92, LIME, { at: [0, 0.37, -0.03] }, 8);
    for (const side of [-1, 1]) s.tube(0.045, 0.045, 0.31, LIME, { at: [side * 0.22, 0.69 + side * 0.1, -0.03] }, 8);
    s.ball(0.05, 0.05, 0.05, PINK, { at: [0, 1.32, 0] }, 8);
  },

  boltLamp(s, glow) {
    // 一道閃電形狀的霓虹燈，三段折線連在一起，立在圓底座上
    s.tube(0.25, 0.28, 0.08, INK, {}, 16).tube(0.03, 0.03, 0.45, GREY, { at: [0, 0.08, 0] }, 6);
    const pts: [number, number][] = [[0.0, 0.5], [0.18, 0.95], [-0.08, 1.0], [0.12, 1.55]];
    for (let i = 0; i < 3; i++) {
      const [[px, py], [qx, qy]] = [pts[i]!, pts[i + 1]!];
      const len = Math.hypot(qx - px, qy - py);
      const rot: [number, number, number] = [0, 0, Math.atan2(-(qx - px), qy - py)];
      s.box(0.14, len + 0.06, 0.05, YELLOW, { at: [px, py - 0.03, -0.03], rot }, 0.02);
      glow.box(0.07, len, 0.06, WHITE, { at: [px, py, 0], rot }, 0.02);
    }
  },
  coinLamp(s, glow) {
    // 一枚立起來的大金幣燈，中間印著星星，邊緣一圈小燈
    s.box(0.5, 0.1, 0.3, INK, {}, 0.03).box(0.1, 0.5, 0.1, GREY, { at: [0, 0.1, 0] }, 0.02);
    s.tube(0.5, 0.5, 0.12, GOLD, { at: [0, 1.1, -0.06], rot: FLAT }, 28).tube(0.42, 0.42, 0.13, YELLOW, { at: [0, 1.1, -0.065], rot: FLAT }, 28);
    s.put(star(0.25, 0.04, GOLD), { at: [0, 1.1, 0.07] });
    ring(14, (a) => glow.ball(0.03, 0.03, 0.03, WHITE, { at: [Math.cos(a) * 0.46, 1.1 + Math.sin(a) * 0.46, 0.07] }, 6));
  },

  prizeCase(s, glow, deco) {
    // 兌獎玻璃櫃：深色櫃身，玻璃層板，頂上一排霓虹燈寫著獎
    s.box(1.3, 0.5, 0.6, INK, {}, 0.04).box(1.3, 0.05, 0.6, PINK, { at: [0, 0.5, 0] }, 0.02);
    for (const x of [-0.63, 0.63]) s.box(0.04, 1.3, 0.6, '#cfeaff', { at: [x, 0.5, 0] }, 0.01);
    s.box(1.3, 1.3, 0.03, '#3a3458', { at: [0, 0.5, -0.28] }, 0.01);
    for (const y of [0.95, 1.4]) s.box(1.26, 0.03, 0.55, '#cfeaff', { at: [0, y, 0] }, 0.01);
    s.box(1.36, 0.25, 0.64, PURPLE, { at: [0, 1.8, 0] }, 0.04);
    for (let i = 0; i < 8; i++) glow.ball(0.035, 0.035, 0.035, WHITE, { at: [-0.56 + i * 0.16, 1.92, 0.33] }, 6);
    for (let i = 0; i < 4; i++) s.box(0.15, 0.03, 0.02, [CYAN, YELLOW, LIME, PINK][i]!, { at: [-0.4 + i * 0.27, 0.25, 0.31] }, 0.01);
    deco.ball(0.1, 0.12, 0.1, PINK, { at: [-0.3, 1.55, 0.05] }, 10).ball(0.1, 0.12, 0.1, CYAN, { at: [0.3, 1.55, 0.05] }, 10);
  },
  consoleRack(s, _glow, deco) {
    // 低矮的電視櫃，上面放一台方方的老電視，螢幕裡一個像素愛心
    s.box(1.5, 0.55, 0.6, PURPLE, {}, 0.04);
    for (const x of [-0.37, 0.37]) s.box(0.7, 0.4, 0.02, '#5a3fb0', { at: [x, 0.08, 0.3] }, 0.02).ball(0.03, 0.03, 0.02, GOLD, { at: [x + (x > 0 ? -0.28 : 0.28), 0.28, 0.32] }, 6);
    s.box(0.8, 0.6, 0.5, GREY, { at: [0, 0.55, -0.05] }, 0.06).box(0.62, 0.45, 0.02, INK, { at: [0, 0.62, 0.21] }, 0.04);
    pixels(s, HEART, { X: RED }, 0.05, [0, 0.7, 0.225], 0.01);
    for (const side of [-1, 1]) s.tube(0.008, 0.008, 0.3, INK, { at: [side * 0.1, 1.15, -0.05], rot: [0, 0, -side * 0.5] }, 4);
    deco.put(gamepad(1.1), { at: [-0.45, 0.55, 0.15] }).put(gamepad(1.1, CYAN), { at: [0.5, 0.55, 0.15], rot: [0, 0.3, 0] });
  },

  clawMachine(s, glow) {
    // 夾娃娃機：玻璃箱裡堆滿彩色娃娃，頂上一隻金色爪子
    s.box(0.9, 0.7, 0.8, PINK, {}, 0.05).box(0.92, 0.05, 0.82, YELLOW, { at: [0, 0.7, 0] }, 0.02);
    for (const [x, z] of [[-0.43, -0.38], [0.43, -0.38], [-0.43, 0.38], [0.43, 0.38]] as const) s.box(0.04, 0.85, 0.04, PINK, { at: [x, 0.7, z] }, 0.01);
    s.box(0.86, 0.02, 0.76, '#e6f6ff', { at: [0, 0.73, 0] }, 0);
    s.box(0.95, 0.3, 0.85, PINK, { at: [0, 1.55, 0] }, 0.05);
    for (let i = 0; i < 6; i++) glow.ball(0.03, 0.03, 0.03, WHITE, { at: [-0.35 + i * 0.14, 1.7, 0.43] }, 6);
    for (let i = 0; i < 12; i++) s.ball(0.09, 0.08, 0.09, [YELLOW, CYAN, LIME, PURPLE, WHITE][i % 5]!, { at: [-0.3 + (i % 4) * 0.2, 0.82 + Math.floor(i / 4) * 0.06, -0.25 + Math.floor(i / 4) * 0.2] }, 8);
    s.tube(0.008, 0.008, 0.3, GREY, { at: [0.1, 1.25, 0] }, 4);
    for (const a of [0, 2.1, 4.2]) s.tube(0.012, 0.012, 0.14, GOLD, { at: [0.1, 1.25, 0], rot: [Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6] }, 4);
    s.put(joystick(0.8), { at: [-0.2, 0.7, 0.3] });
    s.tube(0.05, 0.05, 0.03, RED, { at: [0.2, 0.7, 0.3] }, 10);
  },
  pinball(s, glow) {
    // 斜斜的彈珠台：圓圓的彈跳柱、兩支擋板，後面立著一塊閃亮的背板
    for (const [x, z] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]] as const) s.tube(0.03, 0.03, x > 0 ? 0.8 : 0.65, GREY, { at: [x, 0, z] }, 6);
    s.box(1.3, 0.18, 0.75, PURPLE, { at: [0, 0.72, 0], rot: [0, 0, 0.12] }, 0.04);
    s.box(1.2, 0.02, 0.65, INK, { at: [0, 0.89, 0], rot: [0, 0, 0.12] }, 0.01);
    for (const [x, z, c] of [[0.2, -0.15, RED], [0.3, 0.15, CYAN], [0.0, 0.05, YELLOW]] as const) s.tube(0.07, 0.07, 0.08, c, { at: [x, 0.92 + x * 0.12, z] }, 14).tube(0.05, 0.05, 0.09, WHITE, { at: [x, 0.92 + x * 0.12, z] }, 14);
    for (const side of [-1, 1]) s.box(0.22, 0.04, 0.05, YELLOW, { at: [-0.45, 0.88, side * 0.12], rot: [0, side * 0.5, 0.12] }, 0.02);
    s.ball(0.035, 0.035, 0.035, GREY, { at: [-0.15, 0.93, -0.05] }, 8);
    s.box(0.12, 0.85, 0.75, INK, { at: [0.62, 0.85, 0] }, 0.04).box(0.02, 0.6, 0.62, PINK, { at: [0.56, 0.95, 0] }, 0.03);
    s.put(star(0.18, 0.03, YELLOW), { at: [0.55, 1.28, 0], rot: [0, -HALF, 0] });
    for (let i = 0; i < 6; i++) glow.ball(0.025, 0.025, 0.025, WHITE, { at: [0.55, 1.62, -0.3 + i * 0.12] }, 6);
  },

  pixelStars(s) {
    // 牆上三顆大小不同的像素星星，像在閃
    const st = ['..X..', '.XXX.', 'XXXXX', '.XXX.', '.X.X.'];
    pixels(s, st, { X: YELLOW }, 0.08, [-0.3, 0.3, 0.04], 0.04);
    pixels(s, st, { X: CYAN }, 0.05, [0.25, 0.55, 0.03], 0.03);
    pixels(s, st, { X: PINK }, 0.04, [0.3, 0.1, 0.03], 0.03);
  },
  neonSign(s, glow) {
    // 霓虹燈招牌：深色底板上，粉紅愛心和青色手把的燈管
    s.box(1.2, 0.7, 0.04, INK, {}, 0.05);
    const h = new Shape();
    pixels(h, HEART, { X: PINK }, 0.06, [0, 0, 0], 0.03);
    s.put(h, { at: [-0.3, 0.2, 0.04] });
    for (let i = 0; i < HEART.length; i++) glow.ball(0.02, 0.02, 0.02, WHITE, { at: [-0.3 + ((i * 3) % 7 - 3) * 0.06, 0.25 + i * 0.05, 0.08] }, 4);
    s.put(gamepad(1.4, CYAN), { at: [0.27, 0.38, 0.05], rot: [HALF, 0, 0] });
    for (const x of [-0.5, 0.5]) s.tube(0.006, 0.006, 0.25, GREY, { at: [x, 0.7, 0.02] }, 4);
  },
  scoreBoard(s, glow) {
    // 高分排行板：三列彩色的分數格，第一名旁邊有皇冠
    s.box(0.9, 0.8, 0.05, '#3a3458', {}, 0.04).box(0.8, 0.12, 0.02, PINK, { at: [0, 0.62, 0.03] }, 0.01);
    [YELLOW, GREY, '#e0915a'].forEach((c, i) => {
      s.box(0.1, 0.1, 0.02, c, { at: [-0.3, 0.42 - i * 0.15, 0.04] }, 0.02);
      for (let k = 0; k < 5; k++) s.box(0.07, 0.08, 0.02, LIME, { at: [-0.12 + k * 0.1, 0.43 - i * 0.15, 0.04] }, 0.01);
    });
    s.tube(0.001, 0.05, 0.06, GOLD, { at: [-0.3, 0.53, 0.06] }, 3);
    glow.ball(0.02, 0.02, 0.02, WHITE, { at: [0.35, 0.66, 0.05] }, 4);
  },

  tokenJar(s) {
    // 胖胖的玻璃罐裝滿金色代幣，罐子外面還散著幾枚
    for (let i = 0; i < 14; i++) s.tube(0.035, 0.035, 0.012, GOLD, { at: [Math.cos(i * 2.4) * 0.06, 0.02 + i * 0.012, Math.sin(i * 2.4) * 0.06], rot: [0.3 * Math.sin(i), 0, 0.3 * Math.cos(i)] }, 10);
    glassJar(s, 0.12, 0.24);
    s.tube(0.125, 0.125, 0.04, RED, { at: [0, 0.24, 0] }, 16);
    s.tube(0.035, 0.035, 0.012, GOLD, { at: [0.15, 0, 0.05] }, 10).tube(0.035, 0.035, 0.012, GOLD, { at: [0.12, 0.012, 0.1], rot: [0.2, 0, 0] }, 10);
  },
  handheld(s) {
    // 一台立著的掌上遊戲機：小螢幕、十字鍵、兩顆按鈕
    const h = new Shape().box(0.18, 0.28, 0.04, '#d8dce8', {}, 0.03).box(0.13, 0.1, 0.01, '#9be05a', { at: [0, 0.15, 0.02] }, 0.01);
    h.box(0.05, 0.015, 0.012, INK, { at: [-0.04, 0.07, 0.02] }, 0).box(0.015, 0.05, 0.012, INK, { at: [-0.04, 0.05, 0.02] }, 0);
    for (const [x, y] of [[0.04, 0.06], [0.065, 0.08]] as const) h.tube(0.012, 0.012, 0.012, RED, { at: [x, y, 0.02], rot: FLAT }, 8);
    s.put(h, { rot: [-0.25, 0, 0] });
    s.box(0.16, 0.02, 0.12, INK, { at: [0, 0, -0.04] }, 0.01);
  },
  pixelMug(s) {
    // 方方的像素馬克杯，杯身一顆紅愛心，冒出方塊熱氣
    s.box(0.16, 0.18, 0.16, WHITE, {}, 0.01).box(0.14, 0.01, 0.14, '#7a4a2a', { at: [0, 0.17, 0] }, 0);
    pixels(s, ['XX.XX', 'XXXXX', '.XXX.', '..X..'], { X: RED }, 0.022, [0, 0.05, 0.085], 0.01);
    s.box(0.04, 0.12, 0.04, WHITE, { at: [0.11, 0.03, 0] }, 0.01).box(0.06, 0.03, 0.04, WHITE, { at: [0.09, 0.12, 0] }, 0.01).box(0.06, 0.03, 0.04, WHITE, { at: [0.09, 0.03, 0] }, 0.01);
    for (let i = 0; i < 3; i++) s.box(0.03, 0.03, 0.03, '#e6ecf5', { at: [-0.02 + (i % 2) * 0.03, 0.22 + i * 0.04, 0] }, 0.005);
  },

  consoleBed(s) {
    // 一台超大遊戲主機當貓床：頂上凹進去鋪軟墊，正面一排彩色指示燈
    s.box(1.0, 0.4, 0.7, GREY, {}, 0.06).box(1.0, 0.05, 0.7, PURPLE, { at: [0, 0.2, 0] }, 0.02);
    s.box(0.8, 0.06, 0.55, '#a8acb8', { at: [0, 0.38, 0] }, 0.03).ball(0.36, 0.06, 0.24, PINK, { at: [0, 0.43, 0] }, 14);
    for (let i = 0; i < 4; i++) s.box(0.06, 0.04, 0.02, [RED, LIME, CYAN, YELLOW][i]!, { at: [0.2 + i * 0.08, 0.1, 0.36] }, 0.01);
    s.box(0.3, 0.05, 0.02, INK, { at: [-0.25, 0.1, 0.36] }, 0.01);
    s.put(gamepad(1.5), { at: [0.55, 0, 0.45], rot: [0, -0.4, 0] });
  },
  tvKennel(s) {
    // 一台好大的老電視，螢幕拆掉變成狗窩的門，頭上兩根天線
    const TV = '#e0a060';
    s.box(1.1, 0.1, 0.75, TV, {}, 0.05).box(1.1, 0.12, 0.75, TV, { at: [0, 0.73, 0] }, 0.06);
    s.box(1.1, 0.85, 0.08, TV, { at: [0, 0, -0.33] }, 0.04);
    s.box(0.08, 0.85, 0.75, TV, { at: [-0.51, 0, 0] }, 0.04).box(0.3, 0.85, 0.75, TV, { at: [0.4, 0, 0] }, 0.04);
    s.box(0.04, 0.7, 0.05, INK, { at: [-0.45, 0.08, 0.36] }, 0.02).box(0.04, 0.7, 0.05, INK, { at: [0.23, 0.08, 0.36] }, 0.02);
    s.box(0.72, 0.04, 0.05, INK, { at: [-0.11, 0.7, 0.36] }, 0.02).box(0.72, 0.04, 0.05, INK, { at: [-0.11, 0.08, 0.36] }, 0.02);
    s.box(0.65, 0.05, 0.6, '#ffe6b0', { at: [-0.1, 0.1, 0.02] }, 0.03);
    for (const y of [0.55, 0.35]) s.tube(0.05, 0.05, 0.04, GREY, { at: [0.43, y, 0.38], rot: FLAT }, 12);
    for (let i = 0; i < 4; i++) s.box(0.12, 0.015, 0.02, INK, { at: [0.43, 0.15 + i * 0.03, 0.38] }, 0);
    for (const side of [-1, 1]) s.tube(0.012, 0.012, 0.5, GREY, { at: [0, 0.85, 0], rot: [0, 0, side * 0.5] }, 4).ball(0.03, 0.03, 0.03, RED, { at: [-side * 0.24, 1.29, 0] }, 6);
  },

  prizeWheel(s, glow, _deco, move) {
    // 立起來的大幸運轉盤：八格彩色扇形一直轉，頂上一個指針，周圍一圈燈泡
    s.box(1.1, 0.2, 0.6, INK, {}, 0.04);
    for (const side of [-1, 1]) s.box(0.12, 1.5, 0.12, PURPLE, { at: [side * 0.45, 0.1, -0.12], rot: [0, 0, side * 0.2] }, 0.03);
    move.tube(0.95, 0.95, 0.08, WHITE, { rot: FLAT, at: [0, 0, -0.04] }, 32);
    const colors = [PINK, YELLOW, CYAN, LIME, PURPLE, RED, '#ff9a2e', '#5f8aff'];
    for (let i = 0; i < 8; i++) move.box(0.5, 0.88, 0.02, colors[i]!, { at: [0, 0, 0.04 + i * 0.003], rot: [0, 0, (i * Math.PI) / 4] }, 0).put(star(0.07, 0.02, WHITE), { at: [Math.cos((i * Math.PI) / 4 + HALF) * 0.65, Math.sin((i * Math.PI) / 4 + HALF) * 0.65, 0.06] });
    move.tube(0.12, 0.12, 0.1, GOLD, { rot: FLAT, at: [0, 0, 0.02] }, 16);
    ring(20, (a) => glow.ball(0.035, 0.035, 0.035, WHITE, { at: [Math.cos(a) * 1.02, 1.55 + Math.sin(a) * 1.02, 0.06] }, 6));
    s.tube(0.001, 0.08, 0.22, RED, { at: [0, 2.72, 0.12], rot: [Math.PI, 0, 0] }, 3);
  },
};
