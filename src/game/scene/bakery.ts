// 第二十八套家具：歐風麵包坊。法國麵包、可頌、麵粉袋、麵包籃、麥穗、蝴蝶餅、揉麵機和送麵包腳踏車，每件外形都不同。
import type { BakeryKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { turntable } from './stirring.ts';

const CRUST = '#d8924a';
const CRUST2 = '#b8702e';
const DOUGH = '#f6dca8';
const FLOUR = '#fffaf0';
const RED = '#e85a5a';
const PINKRED = '#ff9a9a';
const WICKER = '#c8964e';
const WICKER2 = '#a8763a';
const WOOD = '#c8945a';
const DARK = '#7a5030';
const WHEAT = '#e8c060';
const LEAF = '#6aa86a';
const STEEL = '#c0c6d0';
const IRON = '#3a3a40';
const BUTTER = '#ffe680';
const BLUE = '#5a8ad8';

/** 一條法國麵包，沿 x 方向躺著，上面有斜斜的割痕；中心在原點 */
function baguette(len: number, r: number): Shape {
  const b = new Shape().ball(len / 2, r, r, CRUST, {}, 16);
  for (const k of [-0.3, 0, 0.3]) b.ball(len * 0.09, r * 0.22, r * 0.45, DOUGH, { at: [k * len, r * 0.86, 0], rot: [0, 0.7, 0] }, 8);
  return b;
}

/** 一個可頌，平躺、兩角朝 -x；R 是彎的半徑 */
function croissant(R: number, fat: number): Shape {
  const c = new Shape();
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.38;
    const r = fat * (1 - Math.abs(i) * 0.2);
    c.ball(r * 0.9, r * 0.8, r, i % 2 ? CRUST2 : CRUST, { at: [Math.cos(a) * R, 0, Math.sin(a) * R], rot: [0, -a, 0] }, 12);
  }
  return c;
}

/** 一顆圓麵包，頂上割一個十字；中心在原點 */
function boule(rx: number, ry: number, rz: number): Shape {
  return new Shape()
    .ball(rx, ry, rz, CRUST, {}, 16)
    .box(rx * 1.1, ry * 0.12, rz * 0.12, DOUGH, { at: [0, ry * 0.88, 0] }, 0.01)
    .box(rx * 0.12, ry * 0.12, rz * 1.1, DOUGH, { at: [0, ry * 0.88, 0] }, 0.01);
}

/** 一個蝴蝶餅，立著、正面朝 +z；中心在原點 */
function pretzel(size: number, color: string): Shape {
  const t = size * 0.13;
  return new Shape()
    .ring(size, t, color, { scale: [1, 0.85, 1] }, Math.PI * 1.6)
    .ring(size * 0.45, t, color, { at: [-size * 0.35, -size * 0.05, 0] })
    .ring(size * 0.45, t, color, { at: [size * 0.35, -size * 0.05, 0] })
    .ball(t * 0.4, t * 0.4, t * 0.4, WHITE, { at: [-size * 0.5, size * 0.45, t] }, 6)
    .ball(t * 0.4, t * 0.4, t * 0.4, WHITE, { at: [size * 0.3, size * 0.55, t] }, 6)
    .ball(t * 0.4, t * 0.4, t * 0.4, WHITE, { at: [size * 0.6, 0, t] }, 6);
}

/** 一根麥穗，直立；底端在原點 */
function wheat(h: number): Shape {
  const w = new Shape().tube(0.008, 0.01, h * 0.75, '#d8b050', {}, 4);
  for (let k = 0; k < 6; k++) for (const side of [-1, 1]) w.ball(0.018, 0.035, 0.014, WHEAT, { at: [side * 0.018, h * 0.75 + k * 0.04, 0], rot: [0, 0, side * -0.4] }, 6);
  w.tube(0.002, 0.004, h * 0.15, WHEAT, { at: [0, h * 0.98, 0] }, 3);
  return w;
}

// ---------- 座位 ----------

const BAGUETTE_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'trestle', stool: 'basket', arm: 'log' },
  rug: [RED, FLOUR], frame: WOOD, cushion: PINKRED, arm: CRUST, top: FLOUR, edge: RED, leg: DARK, stool: WICKER,
  back(s) {
    // 三條長長的法國麵包橫著疊起來當靠背，頂上斜放一條
    for (const [y, x] of [[0.45, -0.42], [0.7, -0.46], [0.95, -0.5]] as const) s.put(baguette(1.7, 0.12), { at: [x, y, 0], rot: [0, Math.PI / 2, 0] });
    s.put(baguette(1.2, 0.1), { at: [-0.5, 1.2, 0.15], rot: [0.25, Math.PI / 2, 0] });
  },
  center: () => new Shape().put(croissant(0.05, 0.035), { at: [0.03, 0.03, 0] }),
};

const CROISSANT_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'pedestal', stool: 'mushroom', arm: 'roll' },
  rug: [WHEAT, FLOUR], frame: CRUST2, cushion: BUTTER, arm: CRUST, top: WHITE, edge: CRUST2, leg: CRUST2, stool: CRUST,
  back(s) {
    // 一個巨大的可頌立在後面，彎成拱門的樣子把沙發圍起來
    s.put(croissant(0.82, 0.3), { at: [-0.5, 0.25, 0], rot: [0, 0, Math.PI / 2] });
  },
  center: () => new Shape().tube(0.05, 0.05, 0.01, WHITE, {}, 14).put(boule(0.035, 0.03, 0.035), { at: [0, 0.03, 0] }),
};

const FLOUR_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [BLUE, FLOUR], top: WOOD, edge: DARK, leg: DARK,
  chair(s) {
    // 一袋鼓鼓的麵粉當椅子，袋口綁著麻繩，後面立著一支木頭麵包鏟
    s.tube(0.25, 0.27, 0.4, FLOUR, {}, 16).ball(0.26, 0.09, 0.25, FLOUR, { at: [0, 0.4, 0] }, 14);
    s.box(0.02, 0.12, 0.2, BLUE, { at: [0.255, 0.15, 0] }, 0.01);
    s.ball(0.01, 0.04, 0.04, BLUE, { at: [0.27, 0.32, 0] }, 8);
    s.tube(0.03, 0.03, 0.5, WOOD, { at: [-0.25, 0.3, 0] }, 8);
    s.box(0.04, 0.5, 0.48, WOOD, { at: [-0.25, 0.75, 0] }, 0.18);
    s.put(boule(0.03, 0.1, 0.1), { at: [-0.215, 1.0, 0] });
  },
  center: () => new Shape().put(baguette(0.2, 0.025), { at: [0, 0.025, 0], rot: [0, 0.5, 0] }),
};

const BASKET_DINING: DiningLook = {
  forms: { rug: 'round', table: 'drum' },
  rug: [PINKRED, WHITE], top: FLOUR, edge: WICKER, leg: WICKER,
  chair(s) {
    // 一個大藤籃當椅子，坐墊蓋著紅白格子布，後面靠著一顆大圓麵包
    s.tube(0.27, 0.22, 0.42, WICKER, {}, 18);
    for (const y of [0.1, 0.2, 0.3]) s.ring(0.25 + y * 0.12, 0.015, WICKER2, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.ring(0.27, 0.03, WICKER2, { at: [0, 0.42, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.25, 0.25, 0.06, WHITE, { at: [0, 0.42, 0] }, 18);
    for (const [x, z] of [[-0.12, -0.12], [0.12, 0.12], [-0.12, 0.12], [0.12, -0.12]] as const) s.box(0.12, 0.062, 0.12, RED, { at: [x, 0.42, z] }, 0.01);
    s.put(boule(0.13, 0.33, 0.3), { at: [-0.26, 0.82, 0] });
  },
  center: () => {
    const c = new Shape().ball(0.07, 0.03, 0.05, WICKER, { at: [0, 0.02, 0] }, 12);
    for (const x of [-0.025, 0.025]) c.ball(0.025, 0.02, 0.025, CRUST, { at: [x, 0.04, 0] }, 10);
    return c;
  },
};

// ---------- 全部 20 件 ----------

export const BAKERY_MODELS: Record<BakeryKind, Build> = {
  baguetteSeat: (s) => seatSet(s, BAGUETTE_SEAT),
  croissantSeat: (s) => seatSet(s, CROISSANT_SEAT),
  flourDining: (s) => diningSet(s, FLOUR_DINING),
  basketDining: (s) => diningSet(s, BASKET_DINING),

  ginghamRug(s) {
    // 紅白格子的野餐桌巾，四邊有一圈蕾絲
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
      const c = i % 2 && j % 2 ? RED : i % 2 || j % 2 ? PINKRED : WHITE;
      s.box(0.25, 0.02, 0.25, c, { at: [-1.0 + i * 0.25, 0, -0.625 + j * 0.25] }, 0);
    }
    ring(28, (a) => s.ball(0.06, 0.012, 0.06, WHITE, { at: [Math.cos(a) * 1.18, 0.008, Math.sin(a) * 0.8] }, 8));
  },
  wheatRug(s) {
    // 奶油色橢圓毯上躺著一根大麥穗，左右兩排麥粒
    disc(s, 1.1, 0.8, FLOUR, 0, 0, 0.02);
    s.box(1.8, 0.03, 0.04, '#d8b050', { at: [-0.1, 0, 0] }, 0);
    for (let k = 0; k < 7; k++) for (const side of [-1, 1]) disc(s, 0.12, 0.06, WHEAT, -0.1 + k * 0.13, side * 0.09, 0.032, side * 0.6);
    disc(s, 0.12, 0.06, WHEAT, 0.84, 0, 0.032);
    for (const side of [-1, 1]) s.box(0.5, 0.034, 0.012, WHEAT, { at: [1.1, 0, side * 0.08], rot: [0, side * 0.2, 0] }, 0);
  },

  wheatVase(s) {
    // 藍白陶罐插著一大把麥穗，繫著紅色緞帶
    s.tube(0.14, 0.2, 0.25, '#e8eef8', {}, 16).tube(0.11, 0.14, 0.18, '#e8eef8', { at: [0, 0.25, 0] }, 16);
    s.tube(0.205, 0.205, 0.05, BLUE, { at: [0, 0.12, 0] }, 16);
    s.ring(0.115, 0.02, RED, { at: [0, 0.38, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9;
      s.put(wheat(1.0 + (i % 3) * 0.08), { at: [Math.cos(a) * 0.04, 0.35, Math.sin(a) * 0.04], rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] });
    }
  },
  herbCrate(s) {
    // 木箱種香草：左邊迷迭香、中間羅勒、右邊細細的蔥，前面插一張小木牌
    for (const y of [0, 0.12, 0.24]) s.box(0.78, 0.09, 0.48, WOOD, { at: [0, y, 0] }, 0.01);
    s.box(0.74, 0.04, 0.44, DARK, { at: [0, 0.3, 0] }, 0);
    for (let i = 0; i < 7; i++) s.tube(0.006, 0.008, 0.4 + (i % 3) * 0.08, '#4a8a5a', { at: [-0.3 + (i % 3) * 0.04, 0.33, -0.12 + i * 0.04], rot: [(i - 3) * 0.08, 0, 0.1] }, 4);
    for (let i = 0; i < 9; i++) s.ball(0.06, 0.02, 0.045, LEAF, { at: [Math.cos(i * 0.7) * 0.07, 0.42 + (i % 3) * 0.06, Math.sin(i * 0.7) * 0.1], rot: [0, i * 0.7, 0.4] }, 8);
    for (let i = 0; i < 8; i++) s.tube(0.006, 0.006, 0.35, '#7ac86a', { at: [0.25 + (i % 2) * 0.05, 0.33, -0.14 + i * 0.04] }, 4);
    s.tube(0.006, 0.006, 0.25, DARK, { at: [0, 0.2, 0.26] }, 4).box(0.18, 0.1, 0.015, FLOUR, { at: [0, 0.42, 0.26] }, 0.01);
  },

  pretzelLamp(s, glow) {
    // 黑鐵燈柱伸出一支手臂，掛著麵包店的蝴蝶餅招牌，下面吊一盞燈
    s.box(0.4, 0.06, 0.4, IRON, {}, 0.02).tube(0.03, 0.04, 1.75, IRON, { at: [0, 0.06, 0] }, 8);
    s.tube(0.02, 0.02, 0.5, IRON, { at: [0, 1.7, 0], rot: [0, 0, -Math.PI / 2] }, 6);
    s.ring(0.1, 0.012, IRON, { at: [0.1, 1.62, 0] }, Math.PI * 0.6);
    s.tube(0.006, 0.006, 0.1, IRON, { at: [0.35, 1.6, 0] }, 4);
    s.put(pretzel(0.17, CRUST2), { at: [0.35, 1.42, 0] });
    s.tube(0.004, 0.004, 0.25, IRON, { at: [0.12, 1.45, 0] }, 4).tube(0.04, 0.07, 0.06, IRON, { at: [0.12, 1.39, 0] }, 10);
    glow.ball(0.06, 0.07, 0.06, '#fff2c8', { at: [0.12, 1.33, 0] }, 12);
  },
  loafLamp(s, glow) {
    // 三腳木架頂著一顆大圓麵包形狀的燈罩，晚上像剛出爐一樣暖暖地亮
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; s.tube(0.02, 0.025, 1.15, WOOD, { at: [Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18], rot: [-Math.sin(a) * 0.15, 0, Math.cos(a) * 0.15] }, 6); }
    s.tube(0.08, 0.08, 0.04, WOOD, { at: [0, 1.12, 0] }, 10);
    glow.ball(0.26, 0.2, 0.26, '#ffcf88', { at: [0, 1.3, 0] }, 18);
    s.box(0.5, 0.03, 0.05, DOUGH, { at: [0, 1.48, 0] }, 0.01).box(0.05, 0.03, 0.5, DOUGH, { at: [0, 1.48, 0] }, 0.01);
  },

  breadRack(s, _glow, deco) {
    // 木頭麵包架：兩層放商品，最上面一個高藤籃插滿法國麵包，旁邊一塊小黑板
    for (const x of [-0.62, 0.62]) for (const z of [-0.24, 0.24]) s.box(0.06, 1.45, 0.06, DARK, { at: [x, 0, z] }, 0.01);
    for (const y of [0.4, 1.0]) s.box(1.3, 0.05, 0.55, WOOD, { at: [0, y - 0.05, 0] }, 0.01);
    s.box(1.3, 0.05, 0.55, WOOD, { at: [0, 1.42, 0] }, 0.01);
    s.tube(0.16, 0.13, 0.3, WICKER, { at: [-0.3, 1.47, 0] }, 14).ring(0.16, 0.02, WICKER2, { at: [-0.3, 1.77, 0], rot: [Math.PI / 2, 0, 0] });
    for (const [dx, dz, r] of [[-0.05, 0, 0.1], [0.06, 0.04, -0.12], [0, -0.06, 0.05]] as const) s.put(baguette(0.55, 0.05), { at: [-0.3 + dx, 1.75, dz], rot: [0, 0, Math.PI / 2 + r] });
    s.box(0.36, 0.28, 0.03, IRON, { at: [0.3, 1.47, 0] }, 0.01).box(0.04, 0.12, 0.03, WOOD, { at: [0.3, 1.75, 0] }, 0);
    s.box(0.2, 0.02, 0.005, WHITE, { at: [0.3, 1.62, 0.017] }, 0);
    deco.put(baguette(0.5, 0.06), { at: [-0.2, 1.06, 0] }).put(boule(0.12, 0.09, 0.12), { at: [0.3, 1.05, 0] });
    deco.put(croissant(0.1, 0.06), { at: [-0.2, 0.44, 0] }).put(boule(0.1, 0.08, 0.1), { at: [0.3, 0.44, 0] });
  },
  trayRack(s, _glow, deco) {
    // 烘焙房的鐵推車，一層一層的烤盤，下面幾盤是剛出爐的小餐包，底下有輪子
    for (const x of [-0.45, 0.45]) for (const z of [-0.25, 0.25]) {
      s.tube(0.02, 0.02, 1.45, STEEL, { at: [x, 0.08, z] }, 6);
      s.ball(0.05, 0.05, 0.03, IRON, { at: [x, 0.05, z] }, 8);
    }
    for (const y of [0.25, 0.5, 0.75, 1.05, 1.35]) s.box(0.94, 0.025, 0.54, '#9aa4b0', { at: [0, y - 0.025, 0] }, 0.005);
    for (const y of [0.25, 0.5]) for (let i = 0; i < 4; i++) for (const z of [-0.12, 0.12]) s.ball(0.07, 0.05, 0.07, i % 2 ? CRUST : CRUST2, { at: [-0.33 + i * 0.22, y + 0.04, z] }, 10);
    s.box(0.94, 0.03, 0.04, STEEL, { at: [0, 1.53, 0.25] }, 0);
    deco.ball(0.08, 0.06, 0.08, CRUST, { at: [-0.2, 0.8, 0] }, 10).ball(0.08, 0.06, 0.08, CRUST2, { at: [0.2, 0.8, 0] }, 10);
    deco.put(croissant(0.08, 0.05), { at: [0, 1.4, 0] });
  },

  doughMixer(s) {
    // 胖胖的薄荷色揉麵機：機頭彎過來，攪拌勾伸進鋼盆，盆裡一團麵糰
    const MINT = '#8ad8c0';
    s.box(0.6, 0.12, 0.45, MINT, {}, 0.05);
    s.box(0.18, 0.75, 0.3, MINT, { at: [-0.2, 0.1, 0] }, 0.08);
    s.box(0.6, 0.24, 0.32, MINT, { at: [0.02, 0.8, 0] }, 0.1);
    s.ball(0.04, 0.04, 0.02, WHITE, { at: [-0.12, 0.9, 0.165] }, 8);
    s.tube(0.02, 0.02, 0.16, STEEL, { at: [0.16, 0.64, 0] }, 6).ring(0.05, 0.012, STEEL, { at: [0.16, 0.6, 0] }, Math.PI * 1.4).stir(turntable([0.16, 0, 0], 3), 2);
    s.tube(0.22, 0.14, 0.32, STEEL, { at: [0.16, 0.13, 0] }, 20);
    s.ball(0.18, 0.08, 0.18, DOUGH, { at: [0.16, 0.42, 0] }, 14);
  },
  breadBike(s) {
    // 送麵包的紅色腳踏車：兩個大輪子、前面的藤籃插著法國麵包
    for (const z of [-0.45, 0.45]) {
      s.ring(0.28, 0.03, IRON, { at: [0, 0.3, z], rot: [0, Math.PI / 2, 0] });
      ring(8, (a) => s.box(0.006, 0.28, 0.006, STEEL, { at: [0, 0.3, z], rot: [a, 0, 0] }, 0));
      s.ball(0.03, 0.03, 0.03, STEEL, { at: [0, 0.3, z] }, 6);
    }
    s.tube(0.022, 0.022, 0.7, RED, { at: [0, 0.32, -0.45], rot: [Math.PI / 2 - 0.25, 0, 0] }, 6);
    s.tube(0.022, 0.022, 0.5, RED, { at: [0, 0.3, 0.45], rot: [-0.35, 0, 0] }, 6);
    s.tube(0.022, 0.022, 0.55, RED, { at: [0, 0.75, 0.3], rot: [Math.PI / 2, 0, 0] }, 6);
    s.tube(0.02, 0.02, 0.45, RED, { at: [0, 0.3, -0.15], rot: [0, 0, 0] }, 6).box(0.1, 0.04, 0.2, IRON, { at: [0, 0.76, -0.18] }, 0.02);
    s.tube(0.015, 0.015, 0.4, IRON, { at: [-0.2, 0.9, 0.45], rot: [0, 0, -Math.PI / 2] }, 6);
    s.box(0.32, 0.2, 0.26, WICKER, { at: [0, 0.75, 0.62] }, 0.03);
    for (const [x, r] of [[-0.07, 0.15], [0.04, -0.1], [0.1, 0.25]] as const) s.put(baguette(0.42, 0.04), { at: [x, 0.95, 0.62], rot: [r, 0, Math.PI / 2] });
  },

  bakerySign(s) {
    // 木頭招牌：中間一個金色可頌，兩邊各一把麥穗
    s.box(1.1, 0.6, 0.05, DARK, {}, 0.05).box(1.0, 0.5, 0.02, WOOD, { at: [0, 0.05, 0.03] }, 0.04);
    s.put(croissant(0.16, 0.08), { at: [0, 0.27, 0.07], rot: [Math.PI / 2, 0, Math.PI / 2] });
    for (const side of [-1, 1]) for (const k of [-0.2, 0, 0.2]) s.put(wheat(0.32), { at: [side * 0.36, 0.1, 0.06], rot: [0, 0, side * (k - 0.1)] });
  },
  rollingPins(s) {
    // 牆上一排木釘，橫掛三支擀麵棍，旁邊吊著打蛋器
    s.box(0.9, 0.08, 0.04, DARK, { at: [0, 0.4, 0] }, 0.02);
    for (const x of [-0.3, 0.3]) s.tube(0.015, 0.015, 0.08, DARK, { at: [x, 0.43, 0.02], rot: [Math.PI / 2, 0, 0] }, 6);
    for (const [y, len] of [[0.32, 0.6], [0.2, 0.55], [0.08, 0.5]] as const) {
      s.tube(0.035, 0.035, len * 0.7, WOOD, { at: [-len * 0.35, y, 0.06], rot: [0, 0, -Math.PI / 2] }, 12);
      for (const side of [-1, 1]) s.tube(0.015, 0.015, len * 0.15, DARK, { at: [side * len * 0.35, y, 0.06], rot: [0, 0, -side * Math.PI / 2] }, 8);
    }
    s.tube(0.01, 0.01, 0.15, STEEL, { at: [0.38, 0.22, 0.04] }, 6);
    for (const r of [0, 0.6, 1.2, 1.8, 2.4]) s.ring(0.05, 0.004, STEEL, { at: [0.38, 0.15, 0.04], rot: [0, r, 0], scale: [1, 1.6, 1] }, Math.PI);
  },
  cuttingBoards(s) {
    // 三塊不同木色、不同形狀的砧板掛在牆上，最前面那塊是豬鼻子形的
    s.box(0.32, 0.75, 0.03, '#a8703e', { at: [-0.22, 0.1, 0] }, 0.12).tube(0.02, 0.02, 0.04, DARK, { at: [-0.22, 0.75, 0], rot: [Math.PI / 2, 0, 0] }, 8);
    s.box(0.28, 0.6, 0.03, '#e0b880', { at: [0.05, 0.05, 0.03] }, 0.06).tube(0.035, 0.035, 0.18, '#e0b880', { at: [0.05, 0.65, 0.045] }, 10);
    s.tube(0.17, 0.17, 0.03, WOOD, { at: [0.25, 0.3, 0.06], rot: [Math.PI / 2, 0, 0] }, 20);
    for (const side of [-1, 1]) s.ball(0.05, 0.05, 0.015, WOOD, { at: [0.25 + side * 0.12, 0.45, 0.06] }, 10);
    s.ball(0.06, 0.04, 0.012, '#f0c8a0', { at: [0.25, 0.27, 0.09] }, 10);
    for (const side of [-1, 1]) s.ball(0.01, 0.012, 0.005, DARK, { at: [0.25 + side * 0.02, 0.27, 0.1] }, 6);
  },

  bunBasket(s) {
    // 小藤籃鋪格子布，裝著四個圓餐包
    s.ball(0.15, 0.05, 0.09, WICKER, { at: [0, 0.04, 0] }, 14);
    s.box(0.2, 0.01, 0.14, PINKRED, { at: [0, 0.06, 0] }, 0);
    for (const [x, z] of [[-0.07, -0.02], [0, 0.03], [0.07, -0.02], [0, -0.04]] as const) s.ball(0.04, 0.032, 0.04, CRUST, { at: [x, 0.09, z] }, 10);
  },
  butterDish(s) {
    // 白瓷碟上一塊奶油，插著一把小抹刀
    s.tube(0.09, 0.08, 0.015, WHITE, {}, 18);
    s.box(0.1, 0.05, 0.07, BUTTER, { at: [0, 0.015, 0] }, 0.012).box(0.03, 0.03, 0.07, BUTTER, { at: [0.06, 0.015, 0] }, 0.01);
    s.box(0.12, 0.008, 0.02, STEEL, { at: [0.03, 0.06, 0], rot: [0, 0, -0.35] }, 0.004).box(0.06, 0.014, 0.022, WOOD, { at: [-0.06, 0.09, 0], rot: [0, 0, -0.35] }, 0.006);
  },
  baguetteBag(s) {
    // 牛皮紙袋裡插著兩條法國麵包
    s.box(0.13, 0.2, 0.08, '#c8a070', {}, 0.01);
    s.box(0.131, 0.04, 0.081, RED, { at: [0, 0.12, 0] }, 0);
    s.put(baguette(0.34, 0.025), { at: [-0.02, 0.26, -0.01], rot: [0, 0, Math.PI / 2 - 0.1] });
    s.put(baguette(0.3, 0.022), { at: [0.03, 0.24, 0.015], rot: [0, 0, Math.PI / 2 + 0.15] });
  },
};
