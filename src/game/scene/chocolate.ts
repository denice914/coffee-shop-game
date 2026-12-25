// 第三十八套家具：巧克力工廠。巧克力磚、松露、輸送帶、管線和攪拌大桶，每件外形都不同。
import type { ChocolateKind } from '../furniture.ts';
import { GOLD, WHITE, heart, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { ripple, turntable } from './stirring.ts';

const DARK = '#4a2a1a';
const MILK = '#8a5232';
const CREAMY = '#c08a5a';
const WHITECHOC = '#fff0d8';
const PINK = '#ff8fb8';
const MINT = '#7fe0c0';
const RED = '#e03a4a';
const STEEL = '#b8c0cc';
const COPPER = '#d0844a';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 一片巧克力磚，在 x-y 平面，格子朝 +z */
function bar(s: Shape, cols: number, rows: number, cell: number, at: [number, number, number], color = MILK, bite = false): void {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (bite && r === rows - 1 && c === cols - 1) continue;
    s.box(cell * 0.92, cell * 0.92, cell * 0.35, color, { at: [at[0] + (c - (cols - 1) / 2) * cell, at[1] + r * cell, at[2]] }, cell * 0.12);
  }
  s.box(cols * cell, rows * cell, cell * 0.2, DARK, { at: [at[0], at[1] - cell * 0.04, at[2] - cell * 0.2] }, cell * 0.05);
}

/** 一顆松露巧克力，放在小紙杯裡 */
function truffle(s: Shape, r: number, at: [number, number, number], color = DARK, top = CREAMY): void {
  s.tube(r * 1.05, r * 0.8, r * 0.7, WHITE, { at }, 12);
  s.ball(r, r * 0.95, r, color, { at: [at[0], at[1] + r * 0.8, at[2]] }, 12);
  s.ball(r * 0.5, r * 0.15, r * 0.5, top, { at: [at[0], at[1] + r * 1.7, at[2]] }, 8);
}

/** 一顆糖果紙包起來的夾心糖，兩頭扭轉，沿 x */
function bonbon(s: Shape, r: number, at: [number, number, number], wrap = PINK, rot: [number, number, number] = [0, 0, 0]): void {
  const b = new Shape().ball(r, r * 0.85, r * 0.85, wrap, {}, 12);
  for (const side of [-1, 1]) b.tube(r * 0.15, r * 0.6, r * 0.6, wrap, { at: [side * r * 0.85, 0, 0], rot: [0, 0, -side * HALF] }, 8);
  b.ring(r * 0.86, r * 0.06, GOLD, { rot: [0, HALF, 0] });
  s.put(b, { at, rot });
}

/** 一條往下滴的巧克力醬 */
function drip(s: Shape, x: number, y: number, z: number, len: number, color = MILK): void {
  s.tube(0.03, 0.03, len, color, { at: [x, y - len, z] }, 8).ball(0.045, 0.06, 0.045, color, { at: [x, y - len, z] }, 8);
}

// ---------- 座位 ----------

const BAR_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'cube', arm: 'slab' },
  rug: [MILK, WHITECHOC], frame: DARK, cushion: CREAMY, arm: MILK, top: WHITECHOC, edge: DARK, leg: DARK, stool: MILK,
  back(s) {
    // 一大片被咬了一口的巧克力磚立在後面，上緣還滴著巧克力
    const b = new Shape();
    bar(b, 5, 4, 0.34, [0, 0, 0], MILK, true);
    s.put(b, { at: [-0.5, 0.3, 0], rot: [0, HALF, 0] });
    for (const z of [-0.55, -0.1, 0.35]) drip(s, -0.42, 1.65, z, 0.15 + Math.abs(z) * 0.2);
  },
  center: () => {
    const c = new Shape();
    truffle(c, 0.04, [0, 0, 0]);
    return c;
  },
};

const TRUFFLE_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'drum', stool: 'mushroom', arm: 'balls' },
  rug: [WHITECHOC, PINK], frame: DARK, cushion: PINK, arm: DARK, top: WHITECHOC, edge: MILK, leg: DARK, stool: PINK,
  back(s) {
    // 一排大大小小的松露巧克力，裝在白色皺紙杯裡，頂上點綴不同口味
    const tops = [CREAMY, PINK, MINT, WHITECHOC, GOLD];
    for (let i = 0; i < 5; i++) truffle(s, 0.2 + (i % 2) * 0.04, [-0.5, 0.35 + (i % 2) * 0.1, -0.72 + i * 0.36], [DARK, MILK][i % 2], tops[i]);
  },
  center: () => {
    const c = new Shape();
    truffle(c, 0.035, [0, 0, 0], MILK, PINK);
    return c;
  },
};

const BONBON_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [PINK, WHITECHOC], top: WHITECHOC, edge: PINK, leg: DARK,
  chair(s) {
    // 圓圓的巧克力凳，椅背是一顆超大的粉紅包裝夾心糖
    s.tube(0.25, 0.25, 0.42, MILK, {}, 18).tube(0.26, 0.26, 0.06, DARK, { at: [0, 0.4, 0] }, 18);
    for (let i = 0; i < 6; i++) drip(s, Math.cos(i) * 0.25, 0.42, Math.sin(i) * 0.25, 0.08 + (i % 3) * 0.06, DARK);
    s.box(0.06, 0.4, 0.06, DARK, { at: [-0.22, 0.42, 0] }, 0.02);
    bonbon(s, 0.26, [-0.25, 1.05, 0], PINK, [0, HALF, 0]);
  },
  center: () => {
    const c = new Shape();
    bonbon(c, 0.04, [0, 0.035, 0], MINT);
    return c;
  },
};

const MUG_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'oval' },
  rug: [CREAMY, WHITECHOC], top: WHITECHOC, edge: MILK, leg: MILK,
  chair(s) {
    // 一個巨大的熱可可杯當椅子：棉花糖坐墊，杯耳朝後當椅背
    s.tube(0.27, 0.24, 0.45, RED, {}, 18).tube(0.25, 0.25, 0.02, MILK, { at: [0, 0.43, 0] }, 18);
    for (let i = 0; i < 5; i++) s.tube(0.08, 0.08, 0.08, WHITE, { at: [Math.cos(i * 1.3) * 0.12, 0.44, Math.sin(i * 1.3) * 0.12] }, 10);
    s.ring(0.25, 0.07, RED, { at: [-0.3, 0.9, 0], rot: [0, 0, 0] }, Math.PI * 1.2);
    s.box(0.1, 0.5, 0.12, RED, { at: [-0.28, 0.38, 0] }, 0.04);
    for (let i = 0; i < 3; i++) s.ball(0.05, 0.05, 0.05, '#f2f2f2', { at: [0.05, 0.6 + i * 0.12, (i % 2) * 0.05] }, 8);
  },
  center: () => new Shape().tube(0.04, 0.035, 0.07, RED, {}, 12).ball(0.03, 0.015, 0.03, WHITE, { at: [0, 0.07, 0] }, 8),
};

// ---------- 全部 23 件 ----------

export const CHOCOLATE_MODELS: Record<ChocolateKind, Build> = {
  barSeat: (s) => seatSet(s, BAR_SEAT),
  truffleSeat: (s) => seatSet(s, TRUFFLE_SEAT),
  bonbonDining: (s) => diningSet(s, BONBON_DINING),
  mugDining: (s) => diningSet(s, MUG_DINING),

  drizzleRug(s) {
    // 白巧克力色的地毯上，淋了幾道彎彎曲曲的牛奶巧克力醬
    s.box(2.2, 0.02, 1.6, WHITECHOC, {}, 0.05);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 18; i++) s.ball(0.07, 0.02, 0.05, [MILK, DARK, PINK, MILK][k]!, { at: [-1 + i * 0.12, 0.02, -0.55 + k * 0.36 + Math.sin(i * 0.9 + k) * 0.12] }, 6);
    for (let i = 0; i < 10; i++) s.box(0.06, 0.025, 0.02, [PINK, MINT, GOLD][i % 3]!, { at: [-0.9 + ((i * 7) % 19) / 10, 0.02, -0.7 + ((i * 3) % 14) / 10], rot: [0, i, 0] }, 0.01);
  },
  foilRug(s) {
    // 金箔包裝紙攤開的地毯：皺皺的金色方塊，中間露出一塊心形巧克力
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) s.box(0.36, 0.02 + ((i * 3 + j * 5) % 4) * 0.004, 0.36, [GOLD, '#ffd96b', '#e8b030'][(i + j * 2) % 3]!, { at: [-0.9 + i * 0.36, 0, -0.54 + j * 0.36], rot: [0, ((i + j) % 3) * 0.04, 0] }, 0.01);
    s.put(heart(0.6, 0.06, DARK), { at: [0, 0.03, 0.05], rot: [-HALF, 0, 0] });
    s.put(heart(0.45, 0.065, MILK), { at: [0, 0.035, 0.02], rot: [-HALF, 0, 0] });
  },

  cocoaTree(s) {
    // 小可可樹：樹幹上直接長出一顆顆黃橙色的可可果
    s.tube(0.25, 0.2, 0.3, COPPER, {}, 14);
    s.tube(0.06, 0.09, 1.0, '#7a4a2a', { at: [0, 0.3, 0] }, 10);
    for (const [x, y, z, r] of [[0, 1.45, 0, 0.42], [-0.3, 1.3, 0.1, 0.28], [0.3, 1.3, -0.05, 0.3]] as const) s.ball(r, r * 0.75, r, '#3f9a3a', { at: [x, y, z] }, 12);
    for (const [y, a, c] of [[0.55, 0.3, '#ffb03c'], [0.75, 2.4, '#e8702a'], [0.95, 4.3, '#ffcf3c'], [0.65, 5.4, '#c84a2a']] as const) {
      const pod = new Shape().ball(0.06, 0.14, 0.06, c, {}, 10);
      for (let k = 0; k < 5; k++) pod.box(0.008, 0.24, 0.008, '#a85a1a', { at: [Math.cos(k * 1.25) * 0.058, -0.12, Math.sin(k * 1.25) * 0.058] }, 0);
      s.put(pod, { at: [Math.cos(a) * 0.12, y, Math.sin(a) * 0.12], rot: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3] });
    }
  },
  mintPot(s) {
    // 巧克力做的花盆，種著一大叢薄荷，旁邊插一片薄荷巧克力
    s.tube(0.26, 0.2, 0.32, DARK, {}, 16).tube(0.27, 0.27, 0.05, MILK, { at: [0, 0.3, 0] }, 16);
    for (let i = 0; i < 5; i++) drip(s, Math.cos(i * 1.3) * 0.26, 0.33, Math.sin(i * 1.3) * 0.26, 0.06 + (i % 2) * 0.06, MILK);
    for (let i = 0; i < 18; i++) {
      const [a, y] = [i * 2.3, 0.4 + (i % 6) * 0.11];
      s.ball(0.09, 0.02, 0.06, i % 2 ? '#4fc88a' : '#2fae6a', { at: [Math.cos(a) * 0.12, y, Math.sin(a) * 0.12], rot: [0, -a, 0.5] }, 6);
    }
    s.tube(0.012, 0.015, 0.6, '#2f8a4a', { at: [0, 0.33, 0] }, 5);
    s.box(0.18, 0.18, 0.03, MINT, { at: [0.15, 0.35, 0.18], rot: [0, 0.3, 0.2] }, 0.02).box(0.16, 0.16, 0.035, DARK, { at: [0.15, 0.36, 0.17], rot: [0, 0.3, 0.2] }, 0.02);
  },

  dropLamp(s, glow) {
    // 一顆水滴形的大巧克力燈，下半部包著金箔，尖端冒出一條小紙旗
    s.tube(0.2, 0.24, 0.08, DARK, {}, 16).tube(0.025, 0.025, 0.7, GOLD, { at: [0, 0.08, 0] }, 8);
    s.ball(0.34, 0.3, 0.34, GOLD, { at: [0, 1.0, 0] }, 18);
    glow.ball(0.3, 0.3, 0.3, WHITE, { at: [0, 1.08, 0] }, 18).tube(0.001, 0.3, 0.55, WHITE, { at: [0, 1.1, 0] }, 18);
    s.tube(0.004, 0.004, 0.25, WHITE, { at: [0, 1.6, 0] }, 3).box(0.25, 0.08, 0.005, '#f8f8ff', { at: [0.13, 1.78, 0] }, 0);
  },
  pipeLamp(s, glow) {
    // 工廠銅管彎來彎去，中間一個壓力錶，管口吊著一顆亮燈泡
    s.box(0.5, 0.12, 0.5, '#5a4a4a', {}, 0.03);
    s.tube(0.06, 0.06, 1.0, COPPER, { at: [-0.12, 0.12, 0] }, 10);
    s.ring(0.18, 0.06, COPPER, { at: [0.06, 1.12, 0] }, Math.PI);
    s.tube(0.06, 0.06, 0.5, COPPER, { at: [0.24, 0.62, 0] }, 10);
    s.tube(0.1, 0.1, 0.04, STEEL, { at: [-0.12, 0.7, 0.06], rot: FLAT }, 16).tube(0.08, 0.08, 0.045, WHITE, { at: [-0.12, 0.7, 0.07], rot: FLAT }, 16);
    s.box(0.01, 0.07, 0.01, RED, { at: [-0.12, 0.7, 0.12], rot: [0, 0, -0.7] }, 0);
    for (const y of [0.3, 1.0]) s.tube(0.08, 0.08, 0.05, STEEL, { at: [-0.12, y, 0] }, 10);
    s.tube(0.1, 0.06, 0.1, STEEL, { at: [0.24, 0.52, 0] }, 10);
    glow.ball(0.12, 0.15, 0.12, WHITE, { at: [0.24, 0.42, 0] }, 12);
  },

  conveyorShelf(s, _glow, deco) {
    // 工廠輸送帶：兩層滾輪帶子，一顆顆巧克力在上面排隊，側邊一個控制箱
    for (const y of [0.45, 1.05]) {
      s.box(1.4, 0.08, 0.5, '#3a3a40', { at: [0, y, 0] }, 0.03);
      for (let i = 0; i < 7; i++) s.tube(0.05, 0.05, 0.52, STEEL, { at: [-0.6 + i * 0.2, y + 0.04, -0.26], rot: FLAT }, 10);
      for (const z of [-0.26, 0.26]) s.box(1.4, 0.12, 0.03, '#ffcf3c', { at: [0, y - 0.02, z] }, 0.01);
    }
    for (const x of [-0.65, 0.65]) for (const z of [-0.2, 0.2]) s.box(0.06, 1.1, 0.06, '#5a5a64', { at: [x, 0, z] }, 0.01);
    s.box(0.25, 0.5, 0.3, RED, { at: [0.85, 0.5, 0] }, 0.03).tube(0.04, 0.04, 0.02, '#4adf7a', { at: [0.85, 0.85, 0.16], rot: FLAT }, 8).tube(0.04, 0.04, 0.02, '#ff4a4a', { at: [0.85, 0.75, 0.16], rot: FLAT }, 8);
    for (let i = 0; i < 4; i++) deco.ball(0.07, 0.06, 0.07, [DARK, MILK][i % 2]!, { at: [-0.45 + i * 0.3, 1.18, 0.05] }, 10);
  },
  moldCabinet(s, _glow, deco) {
    // 巧克力模具櫃：上面是玻璃門，門上掛著心形和星形的銅模
    s.box(1.3, 0.7, 0.6, MILK, {}, 0.04);
    for (const x of [-0.32, 0.32]) s.box(0.6, 0.6, 0.02, DARK, { at: [x, 0.05, 0.3] }, 0.03).ball(0.03, 0.03, 0.02, GOLD, { at: [x > 0 ? 0.06 : -0.06, 0.4, 0.32] }, 6);
    s.box(1.3, 1.0, 0.1, MILK, { at: [0, 0.7, -0.25] }, 0.03);
    for (const x of [-0.65, 0.65]) s.box(0.06, 1.0, 0.5, MILK, { at: [x, 0.7, 0] }, 0.02);
    s.box(1.36, 0.1, 0.55, DARK, { at: [0, 1.7, 0] }, 0.03);
    s.box(1.24, 0.03, 0.45, WHITECHOC, { at: [0, 1.15, 0] }, 0.01);
    for (const [x, kind] of [[-0.35, 0], [0, 1], [0.35, 0]] as const) {
      if (kind === 0) s.put(heart(0.18, 0.03, COPPER), { at: [x, 1.45, -0.18] });
      else s.ring(0.09, 0.03, COPPER, { at: [x, 1.5, -0.18] });
    }
    for (let i = 0; i < 3; i++) deco.put(new Shape().box(0.18, 0.04, 0.12, [DARK, MILK, PINK][i]!, {}, 0.01), { at: [-0.35 + i * 0.35, 0.72, 0.05] });
  },

  mixerTub(s) {
    // 會轉的攪拌桶：鐵桶裡滿滿的巧克力，一支大攪拌棒插在中間
    s.tube(0.5, 0.42, 0.6, STEEL, {}, 22).ring(0.5, 0.035, '#8a929e', { at: [0, 0.6, 0], rot: FLAT });
    s.tube(0.47, 0.47, 0.02, MILK, { at: [0, 0.57, 0] }, 22).stir(ripple([0, 0.57, 0], 0.47));
    for (let i = 0; i < 6; i++) s.ball(0.1, 0.03, 0.06, DARK, { at: [Math.cos(i) * 0.25, 0.6, Math.sin(i) * 0.25], rot: [0, -i, 0] }, 6).stir(turntable([0, 0, 0], 0.8));
    s.tube(0.03, 0.03, 0.9, '#8a929e', { at: [0, 0.3, 0], rot: [0, 0, 0.15] }, 8).stir(turntable([0, 0, 0], 1.3));
    for (const side of [-1, 1]) s.box(0.25, 0.04, 0.06, '#8a929e', { at: [0.02, 0.5, side * 0.1], rot: [0, side * 0.6, 0] }, 0.01).stir(turntable([0, 0, 0], 1.3));
    s.ball(0.07, 0.07, 0.07, RED, { at: [-0.13, 1.18, 0] }, 10).stir(turntable([0, 0, 0], 1.3));
    for (const side of [-1, 1]) s.tube(0.03, 0.03, 0.2, '#5a5a64', { at: [side * 0.4, 0, side * 0.1] }, 6);
  },
  meltSlide(s) {
    // 一座巧克力山，正面流下寬寬的巧克力溜滑梯，山頂插一根餅乾棒和草莓
    s.tube(0.25, 0.75, 1.5, MILK, { at: [-0.4, 0, 0] }, 16).ball(0.28, 0.12, 0.28, DARK, { at: [-0.4, 1.5, 0] }, 12);
    for (let i = 0; i < 8; i++) drip(s, -0.4 + Math.cos(i * 0.8) * 0.3, 1.5, Math.sin(i * 0.8) * 0.3, 0.2 + (i % 3) * 0.15, DARK);
    s.box(1.45, 0.06, 0.55, DARK, { at: [0.25, 0.65, 0], rot: [0, 0, -0.9] }, 0.03);
    for (const z of [-0.28, 0.28]) s.box(1.45, 0.14, 0.05, WHITECHOC, { at: [0.25, 0.65, z], rot: [0, 0, -0.9] }, 0.02);
    s.box(0.35, 0.05, 0.55, DARK, { at: [0.95, 0, 0] }, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.3, 0.05, 0.4, CREAMY, { at: [-1.0 + i * 0.03, 0.08 + i * 0.28, 0] }, 0.01);
    s.tube(0.03, 0.03, 0.45, '#e8c08a', { at: [-0.45, 1.55, 0], rot: [0, 0, 0.2] }, 6).ball(0.08, 0.1, 0.08, RED, { at: [-0.25, 1.65, 0.1] }, 10);
  },

  moldWall(s) {
    // 掛在牆上的大巧克力模具板：一格格凹槽裡放著心形、星形和圓形的巧克力
    s.box(0.9, 0.7, 0.05, STEEL, {}, 0.04);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const [x, y] = [-0.28 + c * 0.28, 0.2 + r * 0.32];
      s.box(0.22, 0.22, 0.03, '#8a929e', { at: [x, y - 0.11, 0.03] }, 0.04);
      if ((r + c) % 3 === 0) s.put(heart(0.14, 0.04, [DARK, MILK][r]!), { at: [x, y - 0.05, 0.06] });
      else if ((r + c) % 3 === 1) s.tube(0.08, 0.08, 0.04, [MILK, PINK][r]!, { at: [x, y, 0.05], rot: FLAT }, 5);
      else s.tube(0.08, 0.08, 0.04, [WHITECHOC, DARK][r]!, { at: [x, y, 0.05], rot: FLAT }, 16);
    }
  },
  gaugeWall(s) {
    // 牆上一排工廠壓力錶，用銅管連起來，管子尾巴有個小閥門
    s.tube(0.03, 0.03, 1.1, COPPER, { at: [-0.55, 0.3, 0.06], rot: [0, 0, -HALF] }, 8);
    for (const [x, r] of [[-0.35, 0.13], [0, 0.17], [0.32, 0.12]] as const) {
      s.tube(0.02, 0.02, 0.12, COPPER, { at: [x, 0.3, 0.06] }, 6);
      s.tube(r, r, 0.06, COPPER, { at: [x, 0.42 + r, 0.04], rot: FLAT }, 18).tube(r * 0.85, r * 0.85, 0.065, WHITECHOC, { at: [x, 0.42 + r, 0.045], rot: FLAT }, 18);
      ring(5, (a) => s.box(0.006, 0.03, 0.01, DARK, { at: [x + Math.cos(a) * r * 0.65, 0.42 + r + Math.sin(a) * r * 0.65, 0.11] }, 0));
      s.box(0.01, r * 0.7, 0.01, RED, { at: [x, 0.42 + r, 0.115], rot: [0, 0, -0.8 + x] }, 0);
    }
    s.ring(0.06, 0.015, RED, { at: [0.55, 0.3, 0.1] });
  },
  chocoPoster(s) {
    // 復古巧克力海報：粉紅底，一片大巧克力磚斜斜地放著，下面一條金色緞帶
    s.box(0.75, 1.05, 0.03, PINK, {}, 0.03).box(0.68, 0.98, 0.01, '#ffd6e4', { at: [0, 0.035, 0.02] }, 0.02);
    const b = new Shape();
    bar(b, 3, 4, 0.1, [0, 0, 0], MILK, true);
    s.put(b, { at: [0, 0.35, 0.05], rot: [0, 0, 0.3] });
    s.box(0.6, 0.12, 0.02, GOLD, { at: [0, 0.12, 0.04] }, 0.02);
    for (const side of [-1, 1]) s.tube(0.001, 0.06, 0.02, '#e8b030', { at: [side * 0.33, 0.18, 0.04], rot: [HALF, 0, side * HALF] }, 3);
  },

  truffleBox(s) {
    // 打開的心形禮盒，裡面一格格放著六顆松露巧克力，蓋子靠在後面
    s.put(heart(0.36, 0.06, RED), { at: [0, 0.03, 0.18], rot: [-HALF, 0, 0] });
    s.put(heart(0.3, 0.061, '#ffd6e4'), { at: [0, 0.034, 0.15], rot: [-HALF, 0, 0] });
    for (const [x, z] of [[-0.07, -0.08], [0.07, -0.08], [-0.1, 0.03], [0.1, 0.03], [0, -0.01], [0, 0.1]] as const) truffle(s, 0.035, [x, 0.06, z + 0.02], [DARK, MILK][Math.round(x * 50) % 2 ? 1 : 0], [PINK, GOLD, MINT][Math.round(z * 30 + 3) % 3]);
    s.put(heart(0.36, 0.03, RED), { at: [0, 0.03, -0.17], rot: [-0.3, 0, 0] });
  },
  bittenBar(s) {
    // 撕開一半包裝紙的巧克力棒，露出咬過的一角，立在小盤子上
    s.tube(0.12, 0.1, 0.02, WHITE, {}, 16);
    const b = new Shape();
    bar(b, 2, 5, 0.06, [0, 0, 0], MILK, true);
    b.box(0.13, 0.17, 0.035, RED, { at: [0, -0.01, -0.005] }, 0.01).box(0.135, 0.025, 0.04, GOLD, { at: [0, 0.14, -0.005] }, 0.005);
    s.put(b, { at: [0, 0.02, 0], rot: [-0.15, 0.3, 0] });
  },
  dippedBerries(s) {
    // 高腳杯裡插著四顆沾了巧克力的草莓
    s.tube(0.07, 0.07, 0.01, '#e6f2ff', {}, 14).tube(0.01, 0.01, 0.1, '#e6f2ff', { at: [0, 0.01, 0] }, 6).tube(0.09, 0.03, 0.08, '#e6f2ff', { at: [0, 0.1, 0] }, 14);
    for (let i = 0; i < 4; i++) {
      const [a, tilt] = [i * 1.57 + 0.4, 0.35];
      const x = Math.cos(a) * 0.04;
      const z = Math.sin(a) * 0.04;
      const berry = new Shape().tube(0.002, 0.002, 0.12, '#e8c08a', { at: [0, -0.12, 0] }, 3).ball(0.03, 0.04, 0.03, RED, {}, 8).ball(0.032, 0.025, 0.032, [DARK, WHITECHOC][i % 2]!, { at: [0, 0.02, 0] }, 8).ball(0.025, 0.01, 0.025, '#3f9a3a', { at: [0, -0.035, 0] }, 6);
      s.put(berry, { at: [x * 2, 0.28, z * 2], rot: [Math.sin(a) * tilt, 0, -Math.cos(a) * tilt] });
    }
  },

  giftBed(s) {
    // 打開的大心形巧克力禮盒當貓床，鋪粉紅軟墊，旁邊放著盒蓋和緞帶
    s.put(heart(1.0, 0.28, RED), { at: [0, 0.14, 0.5], rot: [-HALF, 0, 0] });
    s.put(heart(0.85, 0.06, '#ffd6e4'), { at: [0, 0.38, 0.43], rot: [-HALF, 0, 0] });
    s.ball(0.3, 0.06, 0.25, PINK, { at: [0, 0.42, -0.1] }, 12);
    s.ring(0.08, 0.025, GOLD, { at: [0.38, 0.3, 0.25], rot: [0, 0.5, 0] }).ring(0.08, 0.025, GOLD, { at: [0.46, 0.3, 0.2], rot: [0, 0.5, 0] });
  },
  barMat(s) {
    // 一大片平躺的巧克力磚狗墊，格子都是軟軟的方枕頭，一角被咬掉
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      if (r === 2 && c === 3) continue;
      s.box(0.3, 0.14, 0.28, MILK, { at: [-0.45 + c * 0.3, 0.06, -0.29 + r * 0.29] }, 0.06);
    }
    s.box(1.25, 0.08, 0.9, DARK, {}, 0.04);
    for (let i = 0; i < 3; i++) s.ball(0.04, 0.03, 0.04, DARK, { at: [0.5 + (i % 2) * 0.06, 0.05, 0.25 + i * 0.05] }, 6);
  },

  bigMixer(s, glow, _deco, move) {
    // 巧克力工廠的大攪拌槽：銅色大鍋上面一支攪拌臂一直轉，巧克力從水管流進來
    s.tube(0.95, 0.8, 0.9, COPPER, {}, 28).ring(0.95, 0.06, '#a8602a', { at: [0, 0.9, 0], rot: FLAT });
    s.tube(0.9, 0.9, 0.02, MILK, { at: [0, 0.86, 0] }, 28);
    for (let i = 0; i < 4; i++) s.box(0.08, 0.9, 0.08, '#5a5a64', { at: [Math.cos((i * Math.PI) / 2 + 0.78) * 0.85, 0, Math.sin((i * Math.PI) / 2 + 0.78) * 0.85] }, 0.02);
    s.tube(0.06, 0.06, 1.9, '#5a5a64', { at: [0.85, 0, -0.55] }, 8).box(0.9, 0.06, 0.06, '#5a5a64', { at: [0.4, 1.9, -0.55] }, 0.01);
    s.tube(0.07, 0.07, 0.7, '#8a929e', { at: [-0.95, 1.6, 0.0], rot: [0, 0, -1.3] }, 10);
    s.tube(0.06, 0.06, 0.45, MILK, { at: [-0.35, 0.88, 0] }, 8);
    s.tube(0.1, 0.1, 0.35, '#5a5a64', { at: [0, 1.5, 0] }, 12);
    s.box(1.2, 0.08, 0.15, '#5a5a64', { at: [0.25, 1.85, -0.28], rot: [0, 0.4, 0] }, 0.02);
    move.tube(0.04, 0.04, 0.7, '#8a929e', { at: [0, 0.8, 0] }, 8);
    for (const a of [0, Math.PI]) move.box(0.6, 0.12, 0.05, '#8a929e', { at: [Math.cos(a) * 0.3, 0.88, Math.sin(a) * 0.3], rot: [0, -a, 0.3] }, 0.02);
    ring(4, (a) => move.ball(0.12, 0.04, 0.08, DARK, { at: [Math.cos(a) * 0.55, 0.88, Math.sin(a) * 0.55], rot: [0, -a, 0] }, 6));
    ring(10, (a) => glow.ball(0.03, 0.03, 0.03, WHITE, { at: [Math.cos(a) * 0.96, 0.75, Math.sin(a) * 0.96] }, 6));
  },
};
