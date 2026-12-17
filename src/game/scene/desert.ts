// 第十七套家具：沙漠綠洲。駱駝、帳幕、馬賽克、仙人掌、椰棗樹、鏤空銅燈和飛毯，每件外形都不同。
import type { DesertKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const SAND = '#f2cf8a';
const TERRA = '#d8683a';
const TEAL = '#1f9e9a';
const INDIGO = '#3a4fa8';
const SAFFRON = '#f5a623';
const PLUM = '#9a3a6a';
const CAMEL = '#c8955a';
const PALM = '#3f9a4a';
const BRASS = '#d9a640';
const TILES = [TEAL, INDIGO, SAFFRON, TERRA, WHITE];

/** 一片棕櫚葉：一根葉梗兩邊排著細長葉片 */
function frond(length: number, color = PALM): Shape {
  const f = new Shape().tube(0.012, 0.018, length, '#7a8a3a', {}, 5);
  for (let k = 1; k < 7; k++) for (const side of [-1, 1]) f.box(0.03, 0.2 - k * 0.012, 0.01, color, { at: [side * 0.07, (k / 7) * length, 0], rot: [0, 0, side * 1.1] }, 0);
  return f;
}

// ---------- 座位 ----------

const CAMEL_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'drum', stool: 'basket', arm: 'balls' },
  rug: [TERRA, SAFFRON], frame: CAMEL, cushion: TERRA, arm: SAFFRON, top: SAND, edge: TEAL, leg: CAMEL, stool: TEAL,
  back(s) {
    // 趴著的駱駝當靠背：兩個駝峰、長脖子往前彎，背上披著彩色鞍毯
    s.ball(0.25, 0.45, 0.95, CAMEL, { at: [-0.45, 0.5, 0] }, 18);
    for (const z of [-0.35, 0.3]) s.ball(0.2, 0.3, 0.25, CAMEL, { at: [-0.45, 0.95, z] }, 14);
    s.box(0.52, 0.04, 0.5, TERRA, { at: [-0.45, 0.88, -0.02], rot: [0, 0, 0] }, 0.02);
    for (let i = 0; i < 5; i++) s.ball(0.025, 0.04, 0.025, SAFFRON, { at: [-0.2, 0.8, -0.22 + i * 0.1] }, 6);
    const neck = new Shape().tube(0.1, 0.13, 0.6, CAMEL, {}, 12);
    s.put(neck, { at: [-0.45, 0.6, 0.8], rot: [0.5, 0, 0] });
    s.ball(0.13, 0.12, 0.2, CAMEL, { at: [-0.45, 1.15, 1.05] }, 12);
    for (const x of [-0.53, -0.37]) s.ball(0.022, 0.03, 0.02, '#2a2a33', { at: [x, 1.2, 1.15] }, 6);
    for (const x of [-0.55, -0.35]) s.ball(0.03, 0.06, 0.03, CAMEL, { at: [x, 1.28, 0.98] }, 6);
  },
  center: () => new Shape().tube(0.07, 0.04, 0.03, BRASS, {}, 12).ball(0.03, 0.025, 0.03, '#7a3a2a', { at: [-0.02, 0.04, 0] }, 6).ball(0.03, 0.025, 0.03, '#7a3a2a', { at: [0.025, 0.04, 0.02] }, 6),
};

const CANOPY_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'oval', stool: 'round', arm: 'roll' },
  rug: [INDIGO, SAFFRON], frame: TEAL, cushion: SAFFRON, arm: PLUM, top: SAND, edge: BRASS, leg: CAMEL, stool: PLUM,
  back(s) {
    // 兩根木柱撐起彎彎的帳幕，布簾往兩邊綁起來，邊緣垂著流蘇
    for (const z of [-0.85, 0.85]) s.tube(0.04, 0.04, 1.9, CAMEL, { at: [-0.5, 0, z] }, 8).ball(0.07, 0.07, 0.07, BRASS, { at: [-0.5, 1.92, z] }, 8);
    s.box(0.12, 0.9, 1.6, PLUM, { at: [-0.52, 0.3, 0] }, 0.04);
    for (let i = 0; i < 6; i++) s.box(0.13, 0.9, 0.04, SAFFRON, { at: [-0.52, 0.3, -0.65 + i * 0.26] }, 0.01);
    s.ring(0.85, 0.08, TERRA, { at: [-0.5, 1.85, 0], rot: [0, Math.PI / 2, Math.PI] , scale: [1, 0.35, 1] }, Math.PI);
    for (const side of [-1, 1]) {
      s.ball(0.12, 0.45, 0.14, TERRA, { at: [-0.42, 1.25, side * 0.72] }, 10);
      s.ring(0.08, 0.02, BRASS, { at: [-0.42, 1.1, side * 0.72], rot: [Math.PI / 2, 0, 0] });
    }
    for (let i = 0; i < 9; i++) s.tube(0.015, 0.001, 0.12, BRASS, { at: [-0.42, 1.6 - Math.sin((i / 8) * Math.PI) * 0.28, -0.8 + i * 0.2] }, 5);
  },
  center: () => new Shape().tube(0.05, 0.06, 0.06, TEAL, {}, 10).tube(0.03, 0.05, 0.05, TEAL, { at: [0, 0.06, 0] }, 10).tube(0.01, 0.001, 0.06, BRASS, { at: [0, 0.11, 0] }, 6),
};

const MOSAIC_DINING: DiningLook = {
  forms: { rug: 'square', table: 'pedestal' },
  rug: [TEAL, SAND], top: INDIGO, edge: SAFFRON, leg: CAMEL,
  chair(s) {
    // 拱形椅背中間挖一個鑰匙孔形的窗，坐墊是彩磚拼成的
    s.box(0.5, 0.42, 0.5, CAMEL, {}, 0.04);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s.box(0.15, 0.03, 0.15, TILES[(i + j * 2) % 5]!, { at: [-0.16 + i * 0.16, 0.42, -0.16 + j * 0.16] }, 0.01);
    for (const side of [-1, 1]) s.box(0.08, 0.55, 0.14, CAMEL, { at: [-0.21, 0.42, side * 0.18] }, 0.02);
    s.ring(0.2, 0.07, CAMEL, { at: [-0.21, 0.97, 0], rot: [0, Math.PI / 2, 0] }, Math.PI);
    s.box(0.08, 0.12, 0.5, CAMEL, { at: [-0.21, 0.42, 0] }, 0.02);
    s.ball(0.04, 0.04, 0.04, BRASS, { at: [-0.21, 1.25, 0] }, 8);
  },
  center: () => {
    const c = new Shape().tube(0.06, 0.04, 0.04, TERRA, {}, 12);
    for (let i = 0; i < 5; i++) c.ball(0.02, 0.02, 0.02, ['#ff6a3a', '#ffb43a', '#ff3a6a'][i % 3]!, { at: [Math.cos(i * 1.3) * 0.03, 0.05, Math.sin(i * 1.3) * 0.03] }, 6);
    return c;
  },
};

const OASIS_DINING: DiningLook = {
  forms: { rug: 'leaf', table: 'oval' },
  rug: [PALM, SAND], top: SAND, edge: TEAL, leg: CAMEL,
  chair(s) {
    // 籐編圓凳，後面插著一把扇形的棕櫚葉當椅背
    s.tube(0.25, 0.22, 0.44, '#d9b36a', {}, 16);
    for (const y of [0.1, 0.22, 0.34]) s.ring(0.235, 0.015, CAMEL, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.26, 0.26, 0.05, TEAL, { at: [0, 0.42, 0] }, 16);
    for (let i = 0; i < 7; i++) {
      const a = -0.9 + (i * 1.8) / 6;
      s.put(frond(0.75), { at: [-0.22, 0.45, 0], rot: [a, 0, 0.15] });
    }
  },
  center: () => {
    const c = new Shape().tube(0.04, 0.05, 0.08, TEAL, {}, 10);
    for (let i = 0; i < 3; i++) c.put(frond(0.12), { at: [0, 0.08, 0], rot: [(i - 1) * 0.5, 0, 0], scale: [0.4, 1, 0.4] });
    return c;
  },
};

// ---------- 全部 20 件 ----------

export const DESERT_MODELS: Record<DesertKind, Build> = {
  camelSeat: (s) => seatSet(s, CAMEL_SEAT),
  canopySeat: (s) => seatSet(s, CANOPY_SEAT),
  mosaicDining: (s) => diningSet(s, MOSAIC_DINING),
  oasisDining: (s) => diningSet(s, OASIS_DINING),

  dunesRug(s) {
    // 沙色毯子上一道道彎彎的沙丘紋，角落一個小太陽
    s.box(2.3, 0.02, 1.7, SAND, {}, 0.02);
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 10; i++) {
        const x = -1.0 + i * 0.22;
        s.box(0.23, 0.026, 0.05, row % 2 ? '#e0b36a' : CAMEL, { at: [x, 0, -0.6 + row * 0.3 + Math.sin(i * 0.9 + row) * 0.06], rot: [0, Math.cos(i * 0.9 + row) * 0.3, 0] }, 0);
      }
    }
    disc(s, 0.14, 0.14, SAFFRON, 0.85, -0.55, 0.032);
  },
  kilimRug(s) {
    // 紅底織毯：一排排菱形，邊上有鋸齒紋
    s.box(2.2, 0.02, 1.6, TERRA, {}, 0.01);
    for (let i = 0; i < 4; i++) {
      const x = -0.75 + i * 0.5;
      s.tube(0.22, 0.22, 0.026, i % 2 ? INDIGO : SAFFRON, { at: [x, 0, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 1.6] }, 4);
      s.tube(0.1, 0.1, 0.03, WHITE, { at: [x, 0, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 1.6] }, 4);
    }
    for (const z of [-0.68, 0.68]) for (let i = 0; i < 14; i++) s.tube(0.08, 0.08, 0.026, TEAL, { at: [-1.02 + i * 0.157, 0, z], rot: [0, Math.PI / 4, 0] }, 4);
  },

  saguaro(s) {
    // 陶盆裡的大仙人掌：兩隻手臂往上彎，頂上開一朵粉紅花
    s.tube(0.22, 0.17, 0.3, TERRA, {}, 14).tube(0.23, 0.23, 0.05, '#e88a5a', { at: [0, 0.28, 0] }, 14);
    s.tube(0.12, 0.13, 1.1, '#4fae6a', { at: [0, 0.3, 0] }, 12).ball(0.12, 0.1, 0.12, '#4fae6a', { at: [0, 1.4, 0] }, 12);
    for (const [side, y, h] of [[-1, 0.7, 0.4], [1, 0.9, 0.3]] as const) {
      s.tube(0.07, 0.07, 0.2, '#4fae6a', { at: [side * 0.1, y, 0], rot: [0, 0, -side * Math.PI / 2] }, 10);
      s.tube(0.07, 0.07, h, '#4fae6a', { at: [side * 0.28, y - 0.05, 0] }, 10).ball(0.07, 0.06, 0.07, '#4fae6a', { at: [side * 0.28, y - 0.05 + h, 0] }, 10);
    }
    ring(5, (a) => s.ball(0.05, 0.02, 0.03, '#ff7ab0', { at: [Math.cos(a) * 0.05, 1.5, Math.sin(a) * 0.05], rot: [0, -a, 0.6] }, 6));
    s.ball(0.025, 0.025, 0.025, SAFFRON, { at: [0, 1.52, 0] }, 6);
  },
  datePalm(s) {
    // 一節一節的樹幹，頂上散開長長的葉子，垂著一串串椰棗
    s.tube(0.35, 0.3, 0.25, SAND, {}, 16);
    for (let k = 0; k < 8; k++) s.tube(0.09 - k * 0.003, 0.11 - k * 0.003, 0.2, k % 2 ? '#a07040' : '#8a5a30', { at: [Math.sin(k * 0.2) * 0.04, 0.25 + k * 0.19, 0] }, 10);
    ring(8, (a, i) => s.put(frond(0.85), { at: [0.03, 1.75, 0], rot: [Math.sin(a) * (1.3 + (i % 2) * 0.3), 0, -Math.cos(a) * (1.3 + (i % 2) * 0.3)] }));
    for (const a of [0.8, 3.6]) for (let k = 0; k < 6; k++) s.ball(0.035, 0.045, 0.035, '#8a3a1a', { at: [Math.cos(a) * 0.14 + (k % 2) * 0.03, 1.62 - Math.floor(k / 2) * 0.06, Math.sin(a) * 0.14] }, 6);
  },

  brassLantern(s, glow) {
    // 彎鉤立柱上掛一盞鏤空銅燈，燈身上下尖、中間鼓起來
    s.tube(0.22, 0.25, 0.05, BRASS, {}, 16).tube(0.025, 0.025, 1.6, BRASS, { at: [-0.15, 0.05, 0] }, 8);
    s.ring(0.15, 0.025, BRASS, { at: [0, 1.65, 0] }, Math.PI);
    s.tube(0.006, 0.006, 0.12, BRASS, { at: [0.15, 1.53, 0] }, 4);
    s.tube(0.04, 0.16, 0.18, BRASS, { at: [0.15, 1.12, 0] }, 8).tube(0.16, 0.04, 0.22, BRASS, { at: [0.15, 1.3, 0] }, 8);
    s.tube(0.03, 0.001, 0.1, BRASS, { at: [0.15, 1.02, 0], rot: [Math.PI, 0, 0] }, 8);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; glow.ball(0.025, 0.05, 0.025, '#ffcf6a', { at: [0.15 + Math.cos(a) * 0.15, 1.3, Math.sin(a) * 0.15] }, 6); }
    glow.ball(0.08, 0.1, 0.08, '#ffcf6a', { at: [0.15, 1.3, 0] }, 10);
  },
  starLantern(s, glow) {
    // 木架上吊著一顆八角星燈，旁邊兩顆小的
    s.box(0.6, 0.06, 0.4, CAMEL, {}, 0.02);
    for (const x of [-0.26, 0.26]) s.tube(0.025, 0.025, 1.8, CAMEL, { at: [x, 0.06, 0] }, 8);
    s.box(0.62, 0.05, 0.05, CAMEL, { at: [0, 1.82, 0] }, 0.02);
    for (const [x, y, size] of [[0, 1.25, 0.22], [-0.17, 1.55, 0.09], [0.17, 1.5, 0.1]] as const) {
      s.tube(0.004, 0.004, 1.82 - y - size, '#666666', { at: [x, y + size, 0] }, 4);
      for (const turn of [0, Math.PI / 4]) s.put(star(size, size * 0.6, BRASS), { at: [x, y, 0], rot: [0, 0, turn] });
      glow.ball(size * 0.55, size * 0.55, size * 0.55, '#ffcf6a', { at: [x, y, 0] }, 10);
    }
  },

  spiceStall(s, _glow, deco) {
    // 有條紋遮陽棚的香料攤：檯面放商品，前面一排冒尖的彩色香料堆
    s.box(1.2, 0.7, 0.6, CAMEL, {}, 0.03).box(1.25, 0.05, 0.65, '#a07040', { at: [0, 0.7, 0] }, 0.02);
    for (const x of [-0.58, 0.58]) s.tube(0.025, 0.025, 0.8, '#a07040', { at: [x, 0.7, -0.28] }, 6);
    for (let i = 0; i < 6; i++) s.box(0.22, 0.03, 0.55, i % 2 ? WHITE : TERRA, { at: [-0.55 + i * 0.22, 1.5, -0.05], rot: [0.35, 0, 0] }, 0.01);
    [TERRA, SAFFRON, '#7a9a3a', PLUM, '#c8443a'].forEach((c, i) => {
      const x = -0.48 + i * 0.24;
      s.tube(0.1, 0.1, 0.08, '#e0c090', { at: [x, 0.3, 0.38] }, 12).tube(0.001, 0.09, 0.14, c, { at: [x, 0.38, 0.38] }, 12);
    });
    s.box(1.2, 0.06, 0.2, '#a07040', { at: [0, 0.27, 0.38] }, 0.01);
    deco.tube(0.08, 0.08, 0.15, TEAL, { at: [-0.3, 0.75, 0] }, 12).tube(0.06, 0.06, 0.1, SAFFRON, { at: [0.3, 0.75, 0] }, 12);
  },
  archNiche(s, _glow, deco) {
    // 白牆上挖兩個拱形壁龕，邊緣鑲著藍綠色磁磚
    s.box(1.2, 0.1, 0.5, SAND, {}, 0.02);
    for (const x of [-0.56, 0.56]) s.box(0.08, 1.75, 0.5, SAND, { at: [x, 0, 0] }, 0.02);
    s.box(1.2, 2, 0.05, '#f5e6c8', { at: [0, 0, -0.23] }, 0.01);
    s.box(1.2, 0.04, 0.48, SAND, { at: [0, 0.96, 0] }, 0.01);
    for (const y of [0.96, 1.75]) s.ring(0.48, 0.08, SAND, { at: [0, y - 0.05, 0.2] }, Math.PI);
    s.box(1.2, 0.3, 0.5, SAND, { at: [0, 1.7, 0] }, 0.02);
    s.ring(0.48, 0.03, TEAL, { at: [0, 1.65, 0.26] }, Math.PI);
    for (let i = 0; i < 8; i++) s.box(0.07, 0.07, 0.01, TILES[i % 4]!, { at: [-0.52 + (i % 2) * 1.04, 0.2 + Math.floor(i / 2) * 0.4, 0.255], rot: [0, 0, Math.PI / 4] }, 0);
    deco.tube(0.08, 0.05, 0.22, TERRA, { at: [0, 0.1, 0] }, 12).tube(0.05, 0.05, 0.12, TEAL, { at: [0, 1.0, 0] }, 12);
  },

  meerkat(s) {
    // 站著張望的狐獴：長身體、小手放在胸前，眼睛一圈黑
    s.box(0.4, 0.1, 0.4, SAND, {}, 0.05);
    s.ball(0.12, 0.25, 0.1, '#d8b070', { at: [0, 0.35, 0] }, 14).ball(0.08, 0.16, 0.06, '#f0d8a8', { at: [0.03, 0.33, 0.04] }, 10);
    s.ball(0.09, 0.08, 0.08, '#d8b070', { at: [0, 0.65, 0.02] }, 12).ball(0.04, 0.035, 0.05, '#d8b070', { at: [0, 0.63, 0.1] }, 8);
    s.ball(0.015, 0.015, 0.015, '#2a2a33', { at: [0, 0.645, 0.145] }, 6);
    for (const x of [-0.04, 0.04]) {
      s.ball(0.025, 0.02, 0.01, '#5a3a2a', { at: [x, 0.68, 0.08] }, 6).ball(0.012, 0.012, 0.008, WHITE, { at: [x, 0.685, 0.088] }, 6);
      s.ball(0.025, 0.06, 0.025, '#d8b070', { at: [x * 1.5, 0.45, 0.09], rot: [0.5, 0, 0] }, 6);
      s.ball(0.02, 0.02, 0.015, '#8a6a4a', { at: [x * 1.8, 0.73, 0], rot: [0, 0, x * 8] }, 6);
    }
    s.tube(0.02, 0.035, 0.32, '#c8a060', { at: [0, 0.1, -0.08], rot: [-1.2, 0, 0] }, 8);
  },
  flyingCarpet(s) {
    // 微微波浪的飛毯，四角垂著金色流蘇，上面放一顆神燈和軟墊
    const waves = 8;
    for (let i = 0; i < waves; i++) {
      const x = -0.7 + (i + 0.5) * (1.4 / waves);
      s.box(1.4 / waves + 0.01, 0.04, 0.9, i % 2 ? PLUM : '#b04a7a', { at: [x, 0.35 + Math.sin(i * 0.8) * 0.06, 0], rot: [0, 0, Math.cos(i * 0.8) * 0.08] }, 0.01);
    }
    for (let i = 0; i < 8; i++) s.box(0.1, 0.042, 0.06, SAFFRON, { at: [-0.62 + i * 0.18, 0.36 + Math.sin(i) * 0.05, 0.4] }, 0);
    for (const [x, z] of [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]] as const) s.tube(0.03, 0.001, 0.16, GOLD, { at: [x, 0.22, z] }, 6).ball(0.035, 0.035, 0.035, GOLD, { at: [x, 0.38, z] }, 6);
    s.ball(0.2, 0.08, 0.2, TEAL, { at: [-0.25, 0.48, 0] }, 12);
    s.ball(0.11, 0.07, 0.08, BRASS, { at: [0.3, 0.5, 0] }, 12).tube(0.02, 0.04, 0.14, BRASS, { at: [0.38, 0.5, 0], rot: [0, 0, -1.2] }, 8);
    s.ring(0.05, 0.012, BRASS, { at: [0.18, 0.52, 0] }, Math.PI * 1.2).tube(0.04, 0.04, 0.04, BRASS, { at: [0.3, 0.56, 0] }, 10);
  },

  archMirror(s) {
    // 拱形的鏡子，外框鑲滿小磁磚
    s.box(0.7, 0.7, 0.04, BRASS, {}, 0.02);
    s.tube(0.35, 0.35, 0.04, BRASS, { at: [0, 0.7, 0], rot: [Math.PI / 2, 0, 0] }, 24);
    s.box(0.56, 0.62, 0.02, '#d8eef8', { at: [0, 0.06, 0.03] }, 0.01).tube(0.28, 0.28, 0.02, '#d8eef8', { at: [0, 0.68, 0.03], rot: [Math.PI / 2, 0, 0] }, 24);
    ring(12, (a) => { if (Math.sin(a) > -0.1) s.box(0.05, 0.05, 0.01, TILES[Math.round(a * 3) % 4]!, { at: [Math.cos(a) * 0.315, 0.7 + Math.sin(a) * 0.315, 0.045], rot: [0, 0, Math.PI / 4] }, 0); });
    for (let i = 0; i < 6; i++) for (const x of [-0.315, 0.315]) s.box(0.05, 0.05, 0.01, TILES[i % 4]!, { at: [x, 0.08 + i * 0.11, 0.045], rot: [0, 0, Math.PI / 4] }, 0);
    s.box(0.18, 0.4, 0.005, WHITE, { at: [-0.1, 0.3, 0.045], rot: [0, 0, 0.5] }, 0);
  },
  tileWall(s) {
    // 九塊花磚拼成一片：每塊中間一朵四瓣花
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const [x, y] = [-0.33 + i * 0.33, 0.17 + j * 0.33];
      const bg = (i + j) % 2 ? WHITE : '#f5e6c8';
      s.box(0.32, 0.32, 0.03, bg, { at: [x, y - 0.16, 0] }, 0.01);
      for (let k = 0; k < 4; k++) s.ball(0.06, 0.035, 0.01, (i + j) % 2 ? INDIGO : TEAL, { at: [x + Math.cos((k * Math.PI) / 2) * 0.06, y + Math.sin((k * Math.PI) / 2) * 0.06, 0.03], rot: [0, 0, (k * Math.PI) / 2] }, 8);
      s.ball(0.03, 0.03, 0.012, SAFFRON, { at: [x, y, 0.035] }, 8);
      for (const [cx, cy] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]] as const) s.box(0.06, 0.06, 0.01, TERRA, { at: [x + cx, y + cy - 0.03, 0.025], rot: [0, 0, Math.PI / 4] }, 0);
    }
  },
  camelTapestry(s) {
    // 木棍上掛的織毯：夕陽、沙丘和一排駱駝剪影，下緣垂著流蘇
    s.tube(0.025, 0.025, 1.3, CAMEL, { at: [-0.65, 0.88, 0.03], rot: [0, 0, -Math.PI / 2] }, 8);
    s.box(1.1, 0.75, 0.02, SAFFRON, { at: [0, 0.12, 0.03] }, 0.01);
    s.box(1.1, 0.25, 0.022, '#ff8a4a', { at: [0, 0.62, 0.031] }, 0);
    s.ball(0.12, 0.12, 0.01, '#fff0a0', { at: [0.25, 0.6, 0.045] }, 12);
    s.ball(0.55, 0.16, 0.01, '#d8783a', { at: [-0.0, 0.2, 0.045] }, 14).box(1.1, 0.12, 0.012, '#d8783a', { at: [0, 0.08, 0.045] }, 0);
    for (let i = 0; i < 3; i++) {
      const x = -0.3 + i * 0.25;
      const c = new Shape().ball(0.07, 0.04, 0.005, PLUM, {}, 8).ball(0.03, 0.04, 0.005, PLUM, { at: [-0.01, 0.04, 0] }, 6);
      c.box(0.015, 0.08, 0.005, PLUM, { at: [0.07, 0.0, 0], rot: [0, 0, -0.3] }, 0).ball(0.025, 0.018, 0.005, PLUM, { at: [0.1, 0.08, 0] }, 6);
      for (const dx of [-0.04, 0.04]) c.box(0.01, 0.07, 0.005, PLUM, { at: [dx, -0.1, 0] }, 0);
      s.put(c, { at: [x, 0.42, 0.05] });
    }
    for (let i = 0; i < 11; i++) s.box(0.02, 0.1, 0.01, TERRA, { at: [-0.5 + i * 0.1, 0.03, 0.03] }, 0);
  },

  mintTeapot(s) {
    // 高高的銀色茶壺，長長的壺嘴，配兩個小玻璃杯
    s.ball(0.09, 0.08, 0.09, '#d8dde6', { at: [0, 0.09, 0] }, 14).tube(0.04, 0.07, 0.1, '#d8dde6', { at: [0, 0.14, 0] }, 12);
    s.tube(0.001, 0.05, 0.08, '#d8dde6', { at: [0, 0.24, 0] }, 12).ball(0.015, 0.015, 0.015, BRASS, { at: [0, 0.33, 0] }, 6);
    s.tube(0.012, 0.02, 0.18, '#d8dde6', { at: [0.07, 0.07, 0], rot: [0, 0, -0.9] }, 6);
    s.ring(0.05, 0.012, '#d8dde6', { at: [-0.1, 0.15, 0] }, Math.PI);
    for (const z of [-0.07, 0.07]) s.tube(0.03, 0.025, 0.07, '#a8dcd0', { at: [0.1, 0, z + 0.03] }, 10).ball(0.015, 0.01, 0.015, '#3fae5a', { at: [0.1, 0.075, z + 0.03] }, 6);
  },
  datesBowl(s) {
    // 藍綠花紋的淺盤上堆著椰棗
    s.tube(0.17, 0.1, 0.06, TEAL, {}, 18).tube(0.15, 0.15, 0.005, WHITE, { at: [0, 0.06, 0] }, 18);
    for (let i = 0; i < 9; i++) { const r = i < 6 ? 0.08 : 0.03; const a = i * (i < 6 ? 1.05 : 2.1); s.ball(0.035, 0.025, 0.02, '#7a3a1a', { at: [Math.cos(a) * r, 0.08 + (i < 6 ? 0 : 0.03), Math.sin(a) * r], rot: [0, a, 0] }, 8); }
  },
  sandBottle(s) {
    // 透明小瓶裝著一層層彩色細沙，瓶口塞著軟木塞
    ['#d8683a', SAFFRON, TEAL, PLUM, SAND].forEach((c, i) => s.tube(0.055, 0.055, 0.045, c, { at: [0, i * 0.045, 0] }, 14));
    s.tube(0.025, 0.055, 0.05, '#e6f4ff', { at: [0, 0.225, 0] }, 14).tube(0.022, 0.022, 0.04, CAMEL, { at: [0, 0.27, 0] }, 10);
  },
};
