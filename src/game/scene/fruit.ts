// 第三十三套家具：夏日水果攤。西瓜、柳橙、櫻桃、檸檬和葡萄，每件外形都不同。
import type { FruitKind } from '../furniture.ts';
import { WHITE, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const MELON = '#ff4f6a';
const RIND = '#2f9e4f';
const RIND2 = '#7fd36a';
const ORANGE = '#ff9a1f';
const PEEL = '#ffbe4a';
const LEMON = '#ffe14a';
const CHERRY = '#e0203a';
const GRAPE = '#8a4fd1';
const LEAF = '#3fae54';
const WOOD = '#c98f52';
const DARKWOOD = '#8a5a35';
const SEED = '#2a2a2a';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 半圓西瓜片，立在 x-y 平面，弧朝上，原點在平邊中間 */
function melonSlice(r: number, depth: number): Shape {
  const m = new Shape();
  for (let i = 0; i <= 12; i++) m.box(r * 0.3, r * 0.85, depth, MELON, { rot: [0, 0, -HALF + (i * Math.PI) / 12] }, 0);
  m.ring(r * 0.88, r * 0.06, RIND2, {}, Math.PI).ring(r * 0.96, r * 0.07, RIND, {}, Math.PI);
  m.box(r * 2, r * 0.06, depth, RIND2, { at: [0, -r * 0.03, 0] }, 0);
  for (let i = 0; i < 7; i++) {
    const a = 0.35 + i * 0.4;
    m.ball(0.035 * r, 0.06 * r, 0.02, SEED, { at: [Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, depth / 2 + 0.01], rot: [0, 0, a - HALF] }, 6);
  }
  return m;
}

/** 一顆圓水果，頂上帶一片葉子 */
function fruit(s: Shape, r: number, color: string, at: [number, number, number], leaf = true): void {
  s.ball(r, r * 0.95, r, color, { at }, 10);
  if (leaf) s.ball(r * 0.45, r * 0.12, r * 0.25, LEAF, { at: [at[0] + r * 0.3, at[1] + r * 0.95, at[2]], rot: [0, 0.5, 0.3] }, 6);
}

/** 一串葡萄，往下吊 */
function grapes(s: Shape, at: [number, number, number], size = 1): void {
  const rows = [3, 3, 2, 1];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) s.ball(0.045 * size, 0.045 * size, 0.045 * size, GRAPE, { at: [at[0] + (i - (n - 1) / 2) * 0.07 * size, at[1] - row * 0.065 * size, at[2] + (row % 2) * 0.02 * size] }, 8);
  });
  s.tube(0.008, 0.008, 0.08 * size, DARKWOOD, { at: [at[0], at[1] + 0.02, at[2]] }, 4);
}

/** 一片柳橙切片，平躺，面朝上 */
function orangeSlice(s: Shape, r: number, at: [number, number, number], color = ORANGE, rot: [number, number, number] = [0, 0, 0]): void {
  const o = new Shape().tube(r, r, 0.03, color, {}, 20).tube(r * 0.88, r * 0.88, 0.035, '#fff4dc', {}, 20);
  ring(8, (a) => o.tube(r * 0.36, r * 0.36, 0.04, color === LEMON ? '#fff07a' : PEEL, { at: [Math.cos(a) * r * 0.45, 0, Math.sin(a) * r * 0.45], rot: [0, -a, 0], scale: [1.3, 1, 0.7] }, 3));
  s.put(o, { at, rot });
}

// ---------- 座位 ----------

const MELON_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'four', stool: 'round', arm: 'roll' },
  rug: [RIND2, WHITE], frame: RIND, cushion: MELON, arm: RIND, top: '#fff4dc', edge: MELON, leg: RIND, stool: MELON,
  back(s) {
    // 一大片立起來的西瓜當靠背，紅肉黑籽綠皮
    s.put(melonSlice(0.85, 0.22), { at: [-0.5, 0.3, 0], rot: [0, HALF, 0] });
  },
  center: () => {
    const c = new Shape();
    c.put(melonSlice(0.08, 0.04), { at: [0, 0, 0] });
    return c;
  },
};

const ORANGE_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'pedestal', arm: 'balls' },
  rug: [ORANGE, '#fff4dc'], frame: ORANGE, cushion: '#fff4dc', arm: PEEL, top: '#fff4dc', edge: ORANGE, leg: LEAF, stool: LEMON,
  back(s) {
    // 一整片圓柳橙切片立在後面，頂上冒出綠葉
    orangeSlice(s, 0.8, [-0.5, 0.95, 0], ORANGE, [0, 0, HALF]);
    for (const [z, tilt] of [[-0.15, 0.5], [0.15, -0.5]] as const) s.ball(0.25, 0.04, 0.12, LEAF, { at: [-0.5, 1.8, z], rot: [tilt, 0, 0] }, 10);
    s.tube(0.03, 0.03, 0.2, DARKWOOD, { at: [-0.5, 1.7, 0] }, 6);
  },
  center: () => {
    const c = new Shape();
    orangeSlice(c, 0.07, [0, 0.03, 0], LEMON, [0.3, 0, 0]);
    return c;
  },
};

const CRATE_DINING: DiningLook = {
  forms: { rug: 'square', table: 'trestle' },
  rug: [WOOD, '#ffe6b0'], top: '#ffe6b0', edge: WOOD, leg: DARKWOOD,
  chair(s) {
    // 翻過來的木頭水果箱當座位，背後疊一個裝滿柳橙的箱子當椅背
    for (let i = 0; i < 3; i++) s.box(0.5, 0.11, 0.5, WOOD, { at: [0, 0.03 + i * 0.14, 0] }, 0.01);
    for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]] as const) s.box(0.06, 0.46, 0.06, DARKWOOD, { at: [x, 0, z] }, 0.01);
    s.box(0.18, 0.45, 0.5, WOOD, { at: [-0.18, 0.46, 0] }, 0.02);
    for (let i = 0; i < 3; i++) fruit(s, 0.08, ORANGE, [-0.13, 0.98, -0.15 + i * 0.15], i === 1);
    s.box(0.02, 0.1, 0.3, '#fff4dc', { at: [-0.08, 0.66, 0] }, 0.01);
  },
  center: () => {
    const c = new Shape().tube(0.07, 0.05, 0.04, WOOD, {}, 12);
    for (let i = 0; i < 3; i++) fruit(c, 0.03, [CHERRY, LEMON, ORANGE][i]!, [Math.cos(i * 2.1) * 0.03, 0.07, Math.sin(i * 2.1) * 0.03], false);
    return c;
  },
};

const CHERRY_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'oval' },
  rug: [CHERRY, '#ffd6dc'], top: WHITE, edge: CHERRY, leg: LEAF,
  chair(s) {
    // 兩顆並排的大櫻桃當座墊，彎彎的綠梗往後翹成椅背，頂上一片大葉子
    for (const z of [-0.14, 0.14]) s.ball(0.2, 0.22, 0.17, CHERRY, { at: [0, 0.24, z] }, 14);
    s.box(0.42, 0.04, 0.5, '#ffd6dc', { at: [0, 0.44, 0] }, 0.02);
    for (const z of [-0.14, 0.14]) s.tube(0.03, 0.025, 0.8, LEAF, { at: [-0.14, 0.42, z], rot: [-z * 1.2, 0, 0.25] }, 6);
    s.ball(0.06, 0.3, 0.2, LEAF, { at: [-0.32, 1.3, 0], rot: [0, 0, 0.4] }, 10).box(0.02, 0.4, 0.02, '#2a8a3e', { at: [-0.3, 1.1, 0], rot: [0, 0, 0.4] }, 0);
  },
  center: () => {
    const c = new Shape();
    for (const x of [-0.02, 0.02]) c.ball(0.025, 0.025, 0.025, CHERRY, { at: [x, 0.025, 0] }, 8).tube(0.003, 0.003, 0.06, LEAF, { at: [x, 0.04, 0], rot: [0, 0, -x * 15] }, 3);
    return c;
  },
};

// ---------- 全部 23 件 ----------

export const FRUIT_MODELS: Record<FruitKind, Build> = {
  melonSeat: (s) => seatSet(s, MELON_SEAT),
  orangeSeat: (s) => seatSet(s, ORANGE_SEAT),
  crateDining: (s) => diningSet(s, CRATE_DINING),
  cherryDining: (s) => diningSet(s, CHERRY_DINING),

  citrusRug(s) {
    // 一大片柳橙切片平鋪在地上
    orangeSlice(s, 1, [0, 0, 0]);
  },
  labelRug(s) {
    // 復古水果箱標籤的樣子：藍底、黃邊框、上面一條紅緞帶，中間畫一顆大柳橙和兩片葉子
    s.box(2.3, 0.02, 1.6, '#2f5fb0', {}, 0.04);
    s.box(2.1, 0.022, 1.4, '#ffd84a', {}, 0.03).box(1.95, 0.024, 1.25, '#3f7fd8', {}, 0.03);
    s.box(1.6, 0.026, 0.25, '#e8394a', { at: [0, 0, -0.45] }, 0.04);
    for (const side of [-1, 1]) s.tube(0.001, 0.14, 0.026, '#c42a3a', { at: [side * 0.85, 0, -0.45], rot: [0, side > 0 ? 0 : Math.PI, 0], scale: [1, 1, 0.9] }, 3);
    s.ball(0.42, 0.03, 0.42, ORANGE, { at: [0, 0.02, 0.15] }, 20);
    for (let i = 0; i < 5; i++) s.ball(0.04, 0.032, 0.04, PEEL, { at: [Math.cos(i * 1.3) * 0.22, 0.03, 0.15 + Math.sin(i * 1.3) * 0.22] }, 6);
    for (const side of [-1, 1]) s.ball(0.22, 0.03, 0.1, LEAF, { at: [side * 0.25, 0.025, -0.2], rot: [0, side * 0.5, 0] }, 10);
    for (const [x, z] of [[-0.85, 0.5], [0.85, 0.5]] as const) s.ball(0.08, 0.03, 0.08, '#fff4dc', { at: [x, 0.03, z] }, 5);
  },

  lemonTree(s) {
    // 方木盆裡的小檸檬樹：圓圓的樹冠掛滿黃檸檬
    s.box(0.5, 0.4, 0.5, WHITE, {}, 0.04).box(0.54, 0.05, 0.54, '#6fb8e8', { at: [0, 0.38, 0] }, 0.02);
    s.tube(0.04, 0.06, 0.6, DARKWOOD, { at: [0, 0.4, 0] }, 8);
    s.ball(0.45, 0.4, 0.45, LEAF, { at: [0, 1.25, 0] }, 14);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.2;
      const y = 1.0 + (i % 3) * 0.22;
      const r = 0.45 * Math.sqrt(1 - ((y - 1.25) / 0.45) ** 2);
      s.ball(0.07, 0.055, 0.055, LEMON, { at: [Math.cos(a) * r, y, Math.sin(a) * r] }, 8);
    }
  },
  grapeArch(s) {
    // 兩根木柱架起的小拱門，上面爬滿葡萄藤，垂下好幾串葡萄
    for (const x of [-0.4, 0.4]) s.tube(0.04, 0.05, 1.4, DARKWOOD, { at: [x, 0, 0] }, 8).box(0.2, 0.12, 0.2, WOOD, { at: [x, 0, 0] }, 0.02);
    s.ring(0.4, 0.04, DARKWOOD, { at: [0, 1.4, 0] }, Math.PI);
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI;
      s.ball(0.13, 0.08, 0.13, i % 2 ? LEAF : '#5fc76a', { at: [Math.cos(a) * 0.42, 1.4 + Math.sin(a) * 0.42, 0] }, 8);
    }
    for (const [x, y] of [[-0.3, 1.55], [0, 1.68], [0.3, 1.55], [-0.4, 1.2], [0.4, 1.25]] as const) grapes(s, [x, y - 0.12, 0.12], 0.9);
  },

  pearLamp(s, glow) {
    // 細長燈桿頂上，一顆梨子形狀的大燈泡，梨梗和葉子當燈帽
    s.tube(0.22, 0.25, 0.06, RIND, {}, 16).tube(0.025, 0.025, 1.1, RIND, { at: [0, 0.06, 0] }, 8);
    glow.ball(0.25, 0.25, 0.25, WHITE, { at: [0, 1.38, 0] }, 16).ball(0.15, 0.2, 0.15, WHITE, { at: [0, 1.62, 0] }, 14);
    s.tube(0.08, 0.1, 0.08, '#b8e86a', { at: [0, 1.13, 0] }, 12);
    s.tube(0.02, 0.025, 0.15, DARKWOOD, { at: [0, 1.8, 0], rot: [0, 0, 0.2] }, 6).ball(0.12, 0.03, 0.06, LEAF, { at: [0.1, 1.92, 0], rot: [0, 0, -0.3] }, 8);
  },
  juiceLamp(s, glow) {
    // 一個巨大的果汁杯燈：杯子發光，插著彎吸管，杯緣夾一片柳橙
    s.tube(0.28, 0.3, 0.08, ORANGE, {}, 18);
    s.tube(0.03, 0.03, 0.5, WHITE, { at: [0, 0.08, 0] }, 8);
    glow.tube(0.3, 0.2, 0.75, WHITE, { at: [0, 0.6, 0] }, 18);
    s.ring(0.3, 0.025, PEEL, { at: [0, 1.35, 0], rot: FLAT });
    s.tube(0.025, 0.025, 0.6, '#ff6f9a', { at: [0.05, 1.1, 0], rot: [0, 0, -0.2] }, 8).tube(0.025, 0.025, 0.2, '#ff6f9a', { at: [0.17, 1.68, 0], rot: [0, 0, -1.2] }, 8);
    orangeSlice(s, 0.15, [-0.28, 1.35, 0], ORANGE, [0, 0, HALF]);
  },

  fruitStall(s, _glow, deco) {
    // 斜斜的三層水果木箱，上面是條紋遮陽篷
    for (let i = 0; i < 3; i++) {
      const y = 0.15 + i * 0.45;
      const z = 0.15 - i * 0.15;
      s.box(1.3, 0.2, 0.32, WOOD, { at: [0, y, z], rot: [0.25, 0, 0] }, 0.02);
      s.box(1.3, 0.04, 0.32, DARKWOOD, { at: [0, y + 0.22, z] }, 0.01);
    }
    for (const x of [-0.65, 0.65]) s.box(0.06, 1.85, 0.06, DARKWOOD, { at: [x, 0, -0.25] }, 0.01).box(0.06, 0.6, 0.06, DARKWOOD, { at: [x, 0, 0.25] }, 0.01);
    for (let i = 0; i < 7; i++) s.box(0.2, 0.03, 0.7, i % 2 ? WHITE : RIND, { at: [-0.6 + i * 0.2, 1.85, 0.05], rot: [-0.25, 0, 0] }, 0.01);
    for (let i = 0; i < 6; i++) s.tube(0.001, 0.1, 0.1, i % 2 ? WHITE : RIND, { at: [-0.5 + i * 0.2, 1.68, 0.4], rot: [Math.PI, 0, 0] }, 3);
    for (let i = 0; i < 5; i++) deco.ball(0.08, 0.08, 0.08, [ORANGE, LEMON, CHERRY, ORANGE, '#9be05a'][i]!, { at: [-0.4 + i * 0.2, 1.17, 0.05] }, 8);
  },
  juiceStand(s, _glow, deco) {
    // 小果汁吧台：條紋檯面、側面一台大榨汁機、上面插一把柳橙色陽傘
    s.box(1.3, 0.75, 0.6, '#fff4dc', {}, 0.04);
    for (let i = 0; i < 6; i++) s.box(0.1, 0.7, 0.02, i % 2 ? ORANGE : LEMON, { at: [-0.5 + i * 0.2, 0.02, 0.3] }, 0.01);
    s.box(1.38, 0.06, 0.66, ORANGE, { at: [0, 0.75, 0] }, 0.02);
    s.tube(0.12, 0.1, 0.3, '#cfeeff', { at: [0.55, 0.81, -0.15] }, 14).tube(0.1, 0.1, 0.2, ORANGE, { at: [0.55, 0.82, -0.15] }, 14).box(0.25, 0.08, 0.25, '#d0d6e0', { at: [0.55, 1.1, -0.15] }, 0.03);
    s.tube(0.02, 0.02, 1.2, WHITE, { at: [-0.55, 0.8, -0.2] }, 6);
    for (let i = 0; i < 8; i++) s.tube(0.001, 0.6, 0.25, i % 2 ? ORANGE : WHITE, { at: [-0.55, 2.0, -0.2], rot: [0, (i * Math.PI) / 4, 0], scale: [1, 1, 0.42] }, 3);
    for (let i = 0; i < 3; i++) deco.tube(0.05, 0.04, 0.16, [ORANGE, MELON, LEMON][i]!, { at: [-0.2 + i * 0.2, 0.81, 0.1] }, 10).tube(0.008, 0.008, 0.12, WHITE, { at: [-0.18 + i * 0.2, 0.9, 0.1], rot: [0, 0, -0.3] }, 4);
  },

  citrusTop(s) {
    // 柳橙造型的大陀螺：下面尖尖的，頂上一根梗可以轉
    s.ball(0.06, 0.06, 0.06, PEEL, { at: [0, 0.06, 0] }, 8).tube(0.5, 0.02, 0.38, PEEL, { at: [0, 0.07, 0] }, 20).ball(0.5, 0.24, 0.5, ORANGE, { at: [0, 0.62, 0] }, 20);
    for (let i = 0; i < 8; i++) s.box(0.04, 0.3, 0.02, PEEL, { at: [Math.cos((i * Math.PI) / 4) * 0.48, 0.47, Math.sin((i * Math.PI) / 4) * 0.48], rot: [0, -(i * Math.PI) / 4, 0] }, 0.01);
    s.tube(0.04, 0.05, 0.3, DARKWOOD, { at: [0, 0.8, 0] }, 8).ball(0.2, 0.04, 0.1, LEAF, { at: [0.15, 0.92, 0], rot: [0, 0, -0.3] }, 8);
  },
  melonCar(s) {
    // 半顆西瓜做成的小跑車：四個柳橙片輪子，前面兩個檸檬大燈
    s.ball(0.75, 0.42, 0.45, RIND, { at: [0, 0.3, 0] }, 20);
    for (let i = 0; i < 7; i++) s.box(0.04, 0.5, 0.92, '#1f7a3a', { at: [-0.6 + i * 0.2, 0.15, 0] }, 0.02);
    s.ball(0.7, 0.04, 0.42, MELON, { at: [0, 0.68, 0] }, 18).ball(0.7, 0.02, 0.42, RIND2, { at: [0, 0.65, 0] }, 18);
    for (let i = 0; i < 8; i++) s.ball(0.025, 0.012, 0.035, SEED, { at: [-0.45 + (i % 4) * 0.3, 0.72, i < 4 ? -0.15 : 0.15] }, 6);
    s.box(0.35, 0.25, 0.5, '#ffd6dc', { at: [-0.25, 0.7, 0] }, 0.08);
    for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]] as const) orangeSlice(s, 0.2, [x, 0.2, z], ORANGE, [HALF, 0, 0]);
    for (const z of [-0.2, 0.2]) s.ball(0.06, 0.08, 0.08, LEMON, { at: [0.72, 0.4, z] }, 10);
  },

  priceBoard(s) {
    // 小黑板價目表：木框、上面畫著西瓜、柳橙、櫻桃
    s.box(0.9, 0.7, 0.04, DARKWOOD, {}, 0.03).box(0.8, 0.6, 0.02, '#2f4a3a', { at: [0, 0.05, 0.02] }, 0.01);
    s.put(melonSlice(0.12, 0.02), { at: [-0.25, 0.45, 0.05] });
    s.ball(0.08, 0.08, 0.02, ORANGE, { at: [0.02, 0.5, 0.05] }, 10);
    for (const x of [0.22, 0.28]) s.ball(0.04, 0.04, 0.02, CHERRY, { at: [x, 0.47, 0.05] }, 8);
    for (let i = 0; i < 3; i++) s.box(0.5, 0.025, 0.01, WHITE, { at: [0, 0.15 + i * 0.07, 0.04] }, 0.005);
    s.tube(0.006, 0.006, 0.35, '#888888', { at: [-0.2, 0.7, 0.02], rot: [0, 0, -0.9] }, 3).tube(0.006, 0.006, 0.35, '#888888', { at: [0.2, 0.7, 0.02], rot: [0, 0, 0.9] }, 3);
  },
  lemonGarland(s) {
    // 檸檬片和柳橙片輪流串成一長條，兩頭打蝴蝶結
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      orangeSlice(s, 0.08, [-0.72 + t * 1.44, 0.45 - Math.sin(t * Math.PI) * 0.18, 0.06], i % 2 ? ORANGE : LEMON, [HALF, 0, 0]);
    }
    for (const x of [-0.75, 0.75]) s.ball(0.05, 0.04, 0.02, LEAF, { at: [x - 0.04, 0.48, 0.04], rot: [0, 0, 0.5] }, 6).ball(0.05, 0.04, 0.02, LEAF, { at: [x + 0.04, 0.48, 0.04], rot: [0, 0, -0.5] }, 6);
  },
  wallBasket(s) {
    // 半邊編織籃掛在牆上，滿出來的水果和一串葡萄垂下
    s.tube(0.4, 0.3, 0.35, WOOD, { at: [0, 0.15, 0.0], scale: [1, 1, 0.45] }, 16);
    for (let i = 0; i < 4; i++) s.ring(0.38 - i * 0.025, 0.012, DARKWOOD, { at: [0, 0.18 + i * 0.08, 0.0], rot: FLAT, scale: [1, 0.45, 1] });
    fruit(s, 0.1, ORANGE, [-0.15, 0.55, 0.08]);
    fruit(s, 0.09, '#9be05a', [0.12, 0.55, 0.06]);
    fruit(s, 0.08, LEMON, [0, 0.6, 0.14], false);
    grapes(s, [0.3, 0.45, 0.12]);
    s.tube(0.008, 0.008, 0.25, DARKWOOD, { at: [0, 0.5, -0.02] }, 4).ring(0.25, 0.015, DARKWOOD, { at: [0, 0.5, -0.02] }, Math.PI);
  },

  handJuicer(s) {
    // 玻璃小壺上頂著尖尖的榨汁頭，旁邊擺半顆柳橙
    s.tube(0.09, 0.08, 0.14, '#cfeeff', {}, 14).tube(0.07, 0.07, 0.1, PEEL, { at: [0, 0.01, 0] }, 14);
    s.tube(0.13, 0.11, 0.03, WHITE, { at: [0, 0.14, 0] }, 16).tube(0.001, 0.05, 0.08, WHITE, { at: [0, 0.17, 0] }, 10);
    s.tube(0.001, 0.03, 0.05, '#cfeeff', { at: [0.1, 0.12, 0], rot: [0, 0, -1.2] }, 6);
    s.ball(0.07, 0.06, 0.07, ORANGE, { at: [0.15, 0.02, 0.1] }, 10);
    orangeSlice(s, 0.065, [0.15, 0.06, 0.1]);
  },
  melonBowl(s) {
    // 挖空的半顆西瓜當盅，裡面裝滿紅、橘、綠的水果球
    s.ball(0.1, 0.05, 0.1, RIND, { at: [0, 0.04, 0] }, 12).tube(0.17, 0.1, 0.13, RIND, { at: [0, 0.01, 0] }, 18).ring(0.165, 0.015, RIND2, { at: [0, 0.14, 0], rot: FLAT }).tube(0.15, 0.15, 0.01, MELON, { at: [0, 0.12, 0] }, 18);
    for (let i = 0; i < 10; i++) s.ball(0.035, 0.035, 0.035, [MELON, PEEL, '#9be05a'][i % 3]!, { at: [Math.cos(i * 2.3) * (0.03 + (i % 3) * 0.04), 0.15 + (i % 2) * 0.02, Math.sin(i * 2.3) * (0.03 + (i % 3) * 0.04)] }, 8);
    s.ball(0.04, 0.012, 0.025, '#3fae54', { at: [0.05, 0.19, 0.02] }, 6);
  },
  fruitSkewers(s) {
    // 高玻璃杯裡插著四支彩色水果串
    s.tube(0.08, 0.07, 0.2, '#cfeeff', {}, 14).tube(0.065, 0.06, 0.06, '#ffd6dc', { at: [0, 0.01, 0] }, 14);
    [[-0.03, 0.2], [0.03, -0.15], [0, 0.05], [0.04, 0.3]].forEach(([x, tilt], i) => {
      s.tube(0.004, 0.004, 0.38, '#f2e2c0', { at: [x!, 0.03, 0], rot: [tilt! * 0.5, 0, tilt!] }, 3);
      for (let k = 0; k < 3; k++) {
        const y = 0.25 + k * 0.045;
        s.ball(0.022, 0.02, 0.022, [MELON, LEMON, GRAPE, ORANGE, '#9be05a'][(i + k) % 5]!, { at: [x! - Math.sin(tilt!) * y, 0.03 + Math.cos(tilt!) * y, Math.sin(tilt! * 0.5) * y] }, 6);
      }
    });
  },

  melonBed(s) {
    // 半顆大西瓜挖成的貓窩：外面綠條紋，裡面紅紅的軟墊
    s.tube(0.48, 0.38, 0.35, RIND, {}, 22).ball(0.38, 0.1, 0.38, RIND, { at: [0, 0.02, 0] }, 18);
    for (let i = 0; i < 10; i++) s.box(0.05, 0.36, 0.03, '#1f7a3a', { at: [Math.cos((i * Math.PI) / 5) * 0.44, 0, Math.sin((i * Math.PI) / 5) * 0.44], rot: [0, -(i * Math.PI) / 5 + HALF, 0.12] }, 0.01);
    s.ring(0.45, 0.04, RIND2, { at: [0, 0.35, 0], rot: FLAT });
    s.tube(0.42, 0.42, 0.02, MELON, { at: [0, 0.32, 0] }, 20).ball(0.36, 0.06, 0.36, '#ff8094', { at: [0, 0.34, 0] }, 16);
    for (let i = 0; i < 6; i++) s.ball(0.02, 0.012, 0.03, SEED, { at: [Math.cos(i) * 0.25, 0.39, Math.sin(i) * 0.25] }, 6);
  },
  crateKennel(s) {
    // 側躺的大水果木箱當狗窩：箱板一條條，側面印著柳橙，裡面鋪毯子
    for (let i = 0; i < 4; i++) {
      s.box(1.2, 0.04, 0.17, WOOD, { at: [0, 0.75, -0.3 + i * 0.2] }, 0.01);
      s.box(1.2, 0.04, 0.17, WOOD, { at: [0, 0, -0.3 + i * 0.2] }, 0.01);
      s.box(0.04, 0.17, 0.8, WOOD, { at: [-0.58, 0.04 + i * 0.18, 0] }, 0.01);
    }
    s.box(1.2, 0.78, 0.04, '#d9a865', { at: [0, 0, -0.38] }, 0.01);
    s.ball(0.12, 0.12, 0.01, ORANGE, { at: [0.15, 0.4, -0.41] }, 12).ball(0.06, 0.03, 0.01, LEAF, { at: [0.2, 0.52, -0.41] }, 6);
    s.ball(0.01, 0.12, 0.12, ORANGE, { at: [0.62, 0.4, 0] }, 12).ball(0.01, 0.03, 0.06, LEAF, { at: [0.62, 0.52, 0.05] }, 6);
    s.box(1.0, 0.08, 0.7, '#ffe6b0', { at: [0.05, 0.04, 0] }, 0.04);
    for (let i = 0; i < 3; i++) s.box(1.0, 0.085, 0.08, '#ff9f6b', { at: [0.05, 0.04, -0.2 + i * 0.2] }, 0.01);
  },

  fruitWheel(s, _glow, _deco, move) {
    // 小小的水果摩天輪：兩根腳架撐著大輪子，輪邊掛著各種大水果一起轉
    for (const z of [-0.35, 0.35]) for (const side of [-1, 1]) s.tube(0.05, 0.06, 1.75, '#ff6f9a', { at: [side * 0.45, 0, z], rot: [0, 0, side * 0.28] }, 8);
    s.box(1.6, 0.15, 0.95, RIND2, {}, 0.05);
    move.tube(0.1, 0.1, 0.8, LEMON, { rot: FLAT, at: [0, 0, -0.4] }, 12);
    for (const z of [-0.3, 0.3]) {
      move.ring(1.0, 0.04, WHITE, { at: [0, 0, z] });
      for (let i = 0; i < 8; i++) move.box(0.03, 1.0, 0.03, WHITE, { at: [0, 0, z], rot: [0, 0, (i * Math.PI) / 4] }, 0.01);
    }
    const kinds = [ORANGE, MELON, LEMON, GRAPE, CHERRY, '#9be05a', PEEL, MELON];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      fruit(move, 0.16, kinds[i]!, [Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0]);
    }
  },
};
