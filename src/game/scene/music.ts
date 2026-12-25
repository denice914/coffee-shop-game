// 第二十套家具：音樂廳。大提琴、音符、譜架、管風琴、琴鍵、豎琴和留聲機，每件外形都不同。
import type { MusicKind } from '../furniture.ts';
import { GOLD, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { spin, swing, turntable } from './stirring.ts';

const WINE = '#8a2340';
const VELVET = '#c23a55';
const EBONY = '#2a2228';
const IVORY = '#fff6e6';
const SPRUCE = '#c8783a';
const MAPLE = '#8a4a22';
const BRASS = '#e0b040';
const COPPER = '#c8693a';

/** 一個音符：橢圓音頭、直直的符桿；朝 +z 那面是正面 */
function note(s: Shape, at: [number, number, number], size: number, color: string, flag = true): void {
  s.ball(size * 0.6, size * 0.42, size * 0.25, color, { at, rot: [0, 0, 0.4] }, 12);
  s.tube(size * 0.08, size * 0.08, size * 2.2, color, { at: [at[0] + size * 0.52, at[1], at[2]] }, 6);
  if (flag) s.box(size * 0.5, size * 0.15, size * 0.12, color, { at: [at[0] + size * 0.75, at[1] + size * 1.9, at[2]], rot: [0, 0, -0.6] }, 0.01);
}

/** 弦樂器的琴身：上下兩個扁圓、中間細腰；朝 +z */
function fiddle(s: Shape, size: number, at: [number, number, number], turn: [number, number, number] = [0, 0, 0]): void {
  const f = new Shape();
  f.ball(size * 0.5, size * 0.55, size * 0.14, SPRUCE, { at: [0, size * 0.55, 0] }, 16);
  f.ball(size * 0.4, size * 0.42, size * 0.14, SPRUCE, { at: [0, size * 1.3, 0] }, 16);
  f.ball(size * 0.32, size * 0.3, size * 0.13, SPRUCE, { at: [0, size * 0.95, 0] }, 12);
  f.box(size * 0.1, size * 1.05, size * 0.06, EBONY, { at: [0, size * 1.1, size * 0.14] }, 0.01);
  f.tube(size * 0.05, size * 0.05, size * 0.5, MAPLE, { at: [0, size * 1.65, 0] }, 6);
  f.ball(size * 0.08, size * 0.1, size * 0.06, MAPLE, { at: [0, size * 2.2, 0] }, 8);
  for (const x of [-0.18, 0.18]) f.box(size * 0.025, size * 0.3, size * 0.01, EBONY, { at: [x * size, size * 0.75, size * 0.14] }, 0);
  f.box(size * 0.3, size * 0.05, size * 0.04, EBONY, { at: [0, size * 0.55, size * 0.14] }, 0);
  for (let i = 0; i < 4; i++) f.box(size * 0.006, size * 1.6, size * 0.006, '#dddddd', { at: [(i - 1.5) * size * 0.025, size * 0.55, size * 0.17] }, 0);
  s.put(f, { at, rot: turn });
}

// ---------- 座位 ----------

const CELLO_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'pedestal', arm: 'roll' },
  rug: [WINE, GOLD], frame: EBONY, cushion: VELVET, arm: VELVET, top: EBONY, edge: GOLD, leg: EBONY, stool: WINE,
  back(s) {
    // 一把巨大的大提琴斜靠在沙發後面，琴身朝前，旁邊一支琴弓
    s.box(0.18, 0.7, 1.6, VELVET, { at: [-0.45, 0.25, 0] }, 0.08);
    fiddle(s, 0.75, [-0.55, 0.15, 0.1], [0, Math.PI / 2, 0.08]);
    s.tube(0.012, 0.012, 1.3, MAPLE, { at: [-0.35, 0.3, -0.7], rot: [0.5, 0, 0] }, 5);
  },
  center: () => {
    const c = new Shape();
    note(c, [0, 0.03, 0], 0.06, EBONY);
    return c.box(0.1, 0.02, 0.06, GOLD, {}, 0.005);
  },
};

const NOTE_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'drum', stool: 'round', arm: 'balls' },
  rug: [EBONY, IVORY], frame: EBONY, cushion: IVORY, arm: EBONY, top: IVORY, edge: EBONY, leg: GOLD, stool: VELVET,
  back(s) {
    // 兩個用橫槓連起來的八分音符，黑亮亮地站在沙發後面
    const pair = new Shape();
    for (const z of [-0.55, 0.45]) {
      pair.ball(0.32, 0.22, 0.14, EBONY, { at: [0, 0.4, z], rot: [0.4, 0, 0] }, 16);
      pair.tube(0.04, 0.04, 1.15, EBONY, { at: [0, 0.45, z + 0.26] }, 8);
    }
    pair.box(0.1, 0.14, 1.1, EBONY, { at: [0, 1.5, -0.0], rot: [0.08, 0, 0] }, 0.02);
    pair.box(0.1, 0.1, 1.05, EBONY, { at: [0, 1.32, -0.0], rot: [0.08, 0, 0] }, 0.02);
    s.put(pair, { at: [-0.48, 0, 0], rot: [0, 0, 0] });
    s.box(0.2, 0.6, 1.6, IVORY, { at: [-0.4, 0.25, 0] }, 0.08);
    s.ball(0.05, 0.05, 0.05, GOLD, { at: [-0.4, 0.88, -0.75] }, 8);
  },
  center: () => new Shape().tube(0.04, 0.05, 0.02, GOLD, {}, 10).tube(0.01, 0.01, 0.08, GOLD, { at: [0, 0.02, 0] }, 6).ball(0.03, 0.025, 0.03, '#ff8fb8', { at: [0, 0.12, 0] }, 8),
};

const STAND_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [VELVET, GOLD], top: EBONY, edge: GOLD, leg: EBONY,
  chair(s) {
    // 演奏會的絨布椅：黑色細腳，椅背上立著一座斜斜的譜架
    for (const [x, z] of [[-0.2, -0.22], [-0.2, 0.22], [0.2, -0.22], [0.2, 0.22]] as const) s.tube(0.025, 0.025, 0.42, EBONY, { at: [x, 0, z] }, 8);
    s.box(0.52, 0.08, 0.55, VELVET, { at: [0, 0.4, 0] }, 0.04);
    s.tube(0.02, 0.02, 0.45, EBONY, { at: [-0.24, 0.45, 0] }, 6);
    const stand = new Shape().box(0.03, 0.4, 0.55, EBONY, {}, 0.01).box(0.05, 0.03, 0.55, EBONY, { at: [0.03, 0, 0] }, 0.01);
    stand.box(0.005, 0.32, 0.22, IVORY, { at: [0.018, 0.05, -0.13] }, 0).box(0.005, 0.32, 0.22, IVORY, { at: [0.018, 0.05, 0.13] }, 0);
    for (let i = 0; i < 4; i++) stand.box(0.006, 0.005, 0.42, '#777777', { at: [0.022, 0.12 + i * 0.06, 0] }, 0);
    s.put(stand, { at: [-0.24, 0.88, 0], rot: [0, 0, -0.25] });
  },
  center: () => {
    const c = new Shape().tube(0.005, 0.005, 0.1, EBONY, {}, 4);
    c.box(0.005, 0.06, 0.08, IVORY, { at: [0, 0.08, 0], rot: [0, 0, -0.3] }, 0);
    return c.tube(0.03, 0.035, 0.01, EBONY, {}, 8);
  },
};

const ORGAN_DINING: DiningLook = {
  forms: { rug: 'fringe', table: 'oval' },
  rug: [WINE, IVORY], top: MAPLE, edge: GOLD, leg: EBONY,
  chair(s) {
    // 管風琴的長木凳，後面立著一排高低不同的金色音管
    s.box(0.45, 0.06, 0.6, MAPLE, { at: [0, 0.4, 0] }, 0.02);
    for (const z of [-0.25, 0.25]) s.box(0.4, 0.4, 0.06, MAPLE, { at: [0, 0, z] }, 0.02);
    s.box(0.42, 0.06, 0.54, VELVET, { at: [0, 0.46, 0] }, 0.03);
    s.box(0.12, 0.3, 0.62, MAPLE, { at: [-0.24, 0.4, 0] }, 0.02);
    const heights = [0.55, 0.7, 0.85, 1.0, 0.85, 0.7, 0.55];
    heights.forEach((h, i) => {
      const z = -0.27 + i * 0.09;
      s.tube(0.035, 0.035, h, BRASS, { at: [-0.24, 0.7, z] }, 10);
      s.box(0.02, 0.03, 0.04, EBONY, { at: [-0.2, 0.78, z] }, 0);
    });
  },
  center: () => {
    const c = new Shape();
    for (let i = 0; i < 4; i++) c.tube(0.012, 0.012, 0.06 + i * 0.025, BRASS, { at: [-0.03 + i * 0.02, 0, 0] }, 6);
    return c.box(0.1, 0.02, 0.04, MAPLE, {}, 0.005);
  },
};

// ---------- 全部 20 件 ----------

export const MUSIC_MODELS: Record<MusicKind, Build> = {
  celloSeat: (s) => seatSet(s, CELLO_SEAT),
  noteSeat: (s) => seatSet(s, NOTE_SEAT),
  standDining: (s) => diningSet(s, STAND_DINING),
  organDining: (s) => diningSet(s, ORGAN_DINING),

  keysRug(s) {
    // 一大段鋼琴鍵盤：白鍵一條條排好，黑鍵兩個三個一組
    s.box(2.4, 0.02, 1.3, EBONY, {}, 0.02);
    for (let i = 0; i < 14; i++) s.box(0.16, 0.03, 1.15, IVORY, { at: [-1.105 + i * 0.17, 0, 0.04] }, 0.01);
    for (let i = 0; i < 13; i++) if (![2, 6, 9].includes(i)) s.box(0.1, 0.045, 0.7, EBONY, { at: [-1.02 + i * 0.17, 0, -0.18] }, 0.01);
    s.box(2.4, 0.04, 0.12, WINE, { at: [0, 0, -0.6] }, 0.01);
  },
  staffRug(s) {
    // 米色毯子上五條線、一個高音譜號和幾顆跳動的音符
    s.box(2.2, 0.02, 1.6, IVORY, {}, 0.02);
    for (let i = 0; i < 5; i++) s.box(2.0, 0.026, 0.025, EBONY, { at: [0, 0, -0.4 + i * 0.2] }, 0);
    const clef = new Shape().ring(0.2, 0.035, EBONY, { at: [0, 0, 0.05], rot: [Math.PI / 2, 0, 0] }).ring(0.12, 0.035, EBONY, { at: [0.05, 0, -0.3], rot: [Math.PI / 2, 0, 0] });
    clef.box(0.06, 0.02, 1.0, EBONY, { at: [0.05, 0, -0.15] }, 0.01).ball(0.06, 0.02, 0.06, EBONY, { at: [0, 0, 0.4] }, 8);
    s.put(clef, { at: [-0.75, 0.02, 0] });
    for (const [x, z] of [[-0.2, 0.1], [0.15, -0.1], [0.5, 0.2], [0.8, -0.2]] as const) {
      s.ball(0.08, 0.02, 0.06, EBONY, { at: [x, 0.025, z], rot: [0, 0.5, 0] }, 10);
      s.box(0.025, 0.02, 0.45, EBONY, { at: [x + 0.07, 0.025, z - 0.22] }, 0);
    }
  },

  tubaPlant(s) {
    // 一支直立的低音號，大喇叭口朝上，裡面插滿紅花
    s.tube(0.16, 0.2, 0.08, EBONY, {}, 14);
    s.ball(0.2, 0.22, 0.12, BRASS, { at: [0, 0.4, 0] }, 16);
    s.ring(0.13, 0.04, BRASS, { at: [0, 0.4, 0.06] });
    s.tube(0.06, 0.06, 0.45, BRASS, { at: [0.12, 0.45, 0] }, 10);
    s.tube(0.3, 0.07, 0.35, BRASS, { at: [0.12, 0.9, 0] }, 20);
    s.tube(0.27, 0.27, 0.02, '#a07020', { at: [0.12, 1.23, 0] }, 20);
    for (const y of [0.55, 0.65]) s.tube(0.025, 0.025, 0.06, IVORY, { at: [-0.12, y, 0.06] }, 6);
    ring(7, (a, i) => s.ball(0.08, 0.06, 0.08, i % 2 ? '#e8394a' : '#ff8fb8', { at: [0.12 + Math.cos(a) * 0.15, 1.28, Math.sin(a) * 0.15] }, 8));
    s.ball(0.1, 0.07, 0.1, '#3fae5a', { at: [0.12, 1.25, 0] }, 10).ball(0.06, 0.06, 0.06, '#ffd23f', { at: [0.12, 1.33, 0] }, 8);
  },
  clefTree(s) {
    // 修剪成高音譜號形狀的綠樹，種在黑色方盆裡
    s.box(0.45, 0.35, 0.4, EBONY, {}, 0.04).box(0.48, 0.05, 0.43, GOLD, { at: [0, 0.33, 0] }, 0.02);
    const leaf = '#3f9a4a';
    s.tube(0.05, 0.05, 1.25, leaf, { at: [0.05, 0.38, 0] }, 8);
    s.ring(0.17, 0.07, leaf, { at: [0, 0.75, 0] });
    s.ring(0.11, 0.06, leaf, { at: [0.0, 1.45, 0] }, Math.PI * 1.4);
    s.ball(0.08, 0.08, 0.08, leaf, { at: [-0.1, 0.45, 0] }, 10);
    s.ball(0.07, 0.07, 0.07, '#4fae5a', { at: [0.05, 1.65, 0] }, 10);
  },

  micLamp(s, glow) {
    // 復古圓形麥克風架在黑色支架上，網罩會發光
    s.tube(0.2, 0.22, 0.04, EBONY, {}, 16).tube(0.02, 0.02, 1.3, '#c8ced8', { at: [0, 0.04, 0] }, 8);
    s.ring(0.12, 0.02, '#c8ced8', { at: [0, 1.48, 0], rot: [0, Math.PI / 2, 0] }, Math.PI);
    glow.ball(0.12, 0.15, 0.1, '#fff2c8', { at: [0, 1.5, 0] }, 14);
    for (let k = 0; k < 5; k++) s.ring(0.12 * Math.sin(((k + 1) * Math.PI) / 6), 0.008, '#c8ced8', { at: [0, 1.5 - 0.15 * Math.cos(((k + 1) * Math.PI) / 6), 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.03, 0.03, 0.1, EBONY, { at: [0, 1.28, 0] }, 8);
  },
  metronomeLamp(s, glow) {
    // 大節拍器：上窄下寬的木箱、擺錘斜斜擺著，頂上一顆燈
    const body = new Shape().tube(0.08, 0.3, 1.3, MAPLE, { rot: [0, Math.PI / 4, 0] }, 4);
    s.put(body, { scale: [1, 1, 0.7] });
    s.box(0.24, 0.9, 0.02, IVORY, { at: [0, 0.2, 0.15], rot: [0, 0, 0] }, 0.01);
    for (let i = 0; i < 8; i++) s.box(0.06, 0.01, 0.005, EBONY, { at: [0, 0.3 + i * 0.1, 0.162] }, 0);
    s.box(0.025, 0.9, 0.02, '#c8ced8', { at: [0, 0.2, 0.18] }, 0);
    s.box(0.1, 0.08, 0.04, BRASS, { at: [0, 0.75, 0.19] }, 0.01).stir(swing([0, 0.2, 0.18], 0.34, 3.6), 2);
    glow.ball(0.1, 0.1, 0.1, '#fff2c8', { at: [0, 1.42, 0] }, 12);
  },

  instrumentCase(s, _glow, deco) {
    // 酒紅色的展示櫃：最上層躺著一支小號，下面兩層放商品，櫃腳彎彎的
    for (const [x, z] of [[-0.58, 0.24], [0.58, 0.24], [-0.58, -0.24], [0.58, -0.24]] as const) s.tube(0.03, 0.05, 0.15, GOLD, { at: [x, 0, z] }, 8);
    s.box(1.3, 0.08, 0.6, WINE, { at: [0, 0.15, 0] }, 0.02);
    for (const x of [-0.62, 0.62]) s.box(0.06, 1.7, 0.6, WINE, { at: [x, 0.15, 0] }, 0.01);
    s.box(1.3, 1.7, 0.03, '#5a1528', { at: [0, 0.15, -0.28] }, 0.01);
    for (const y of [0.65, 1.2]) s.box(1.2, 0.04, 0.56, WINE, { at: [0, y - 0.04, 0] }, 0.01);
    s.box(1.36, 0.08, 0.64, GOLD, { at: [0, 1.82, 0] }, 0.02);
    const horn = new Shape().tube(0.02, 0.02, 0.5, BRASS, { rot: [0, 0, -Math.PI / 2] }, 8).tube(0.12, 0.02, 0.2, BRASS, { at: [0.5, 0, 0], rot: [0, 0, -Math.PI / 2] }, 14);
    horn.ring(0.06, 0.02, BRASS, { at: [0.15, 0.06, 0] }, Math.PI * 1.5);
    for (const x of [0.15, 0.22, 0.29]) horn.tube(0.015, 0.015, 0.08, BRASS, { at: [x, 0.02, 0] }, 6);
    s.put(horn, { at: [-0.35, 1.95, 0] });
    deco.box(0.35, 0.2, 0.25, EBONY, { at: [0, 0.23, 0] }, 0.04).ball(0.08, 0.08, 0.08, BRASS, { at: [0.1, 0.72, 0] }, 10);
  },
  drumShelf(s, _glow, deco) {
    // 兩座銅色定音鼓並排，上面搭一塊木板放商品，鼓槌擱在旁邊
    for (const x of [-0.32, 0.32]) {
      for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3 + 0.5; s.tube(0.02, 0.02, 0.45, EBONY, { at: [x + Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15] }, 6); }
      s.tube(0.3, 0.15, 0.4, COPPER, { at: [x, 0.42, 0] }, 20);
      s.tube(0.31, 0.31, 0.03, IVORY, { at: [x, 0.82, 0] }, 20);
      ring(6, (a) => s.box(0.02, 0.12, 0.02, '#c8ced8', { at: [x + Math.cos(a) * 0.31, 0.72, Math.sin(a) * 0.31] }, 0));
    }
    s.box(1.2, 0.06, 0.55, MAPLE, { at: [0, 0.94, 0] }, 0.02);
    for (const z of [-0.05, 0.05]) s.tube(0.01, 0.01, 0.4, MAPLE, { at: [-0.2, 1.0, 0.25 + z], rot: [0, 0, -Math.PI / 2 + 0.1] }, 5).ball(0.035, 0.035, 0.035, IVORY, { at: [0.2, 1.04, 0.25 + z] }, 8);
    deco.box(0.25, 0.12, 0.2, VELVET, { at: [0.3, 1.0, 0] }, 0.02);
  },

  harp(s) {
    // 金色豎琴：前面一根雕花柱子、頂上彎彎的琴頸，斜斜的共鳴箱和一排琴弦
    s.box(0.5, 0.1, 0.4, GOLD, {}, 0.03);
    s.tube(0.04, 0.05, 1.4, GOLD, { at: [0.2, 0.1, 0] }, 10);
    for (const y of [0.3, 1.2]) s.ball(0.07, 0.05, 0.07, GOLD, { at: [0.2, y, 0] }, 10);
    s.box(0.14, 1.35, 0.16, SPRUCE, { at: [-0.12, 0.05, 0], rot: [0, 0, -0.25] }, 0.04);
    s.ring(0.25, 0.04, GOLD, { at: [0.0, 1.42, 0], rot: [0, 0, 0] }, Math.PI);
    s.ball(0.06, 0.06, 0.06, GOLD, { at: [0.25, 1.48, 0] }, 8);
    for (let i = 0; i < 9; i++) {
      const x = -0.06 + i * 0.03;
      const top = 1.42 + Math.sqrt(Math.max(0, 0.25 ** 2 - (x - 0.0) ** 2)) * 0.9;
      const bottom = 0.2 + (x + 0.15) * 0.25 * 4;
      s.box(0.004, top - bottom, 0.004, i % 3 ? IVORY : '#e8394a', { at: [x + 0.03, bottom, 0] }, 0);
    }
  },
  gramophone(s) {
    // 木箱留聲機：側邊有手搖把，轉盤上放著唱片，一支大大的銅喇叭往上翻開
    s.box(0.6, 0.35, 0.6, MAPLE, {}, 0.04).box(0.64, 0.04, 0.64, GOLD, { at: [0, 0.35, 0] }, 0.01);
    s.tube(0.25, 0.25, 0.02, EBONY, { at: [0, 0.39, 0] }, 24).tube(0.06, 0.06, 0.022, VELVET, { at: [0, 0.39, 0] }, 12);
    // 唱片上的反光和標籤，轉的時候看得出來
    s.stir(turntable([0, 0.39, 0], 2.4), () => s.box(0.44, 0.003, 0.016, '#6a5a6a', { at: [0, 0.41, 0] }, 0).box(0.05, 0.004, 0.03, IVORY, { at: [0.028, 0.412, 0] }, 0));
    s.tube(0.02, 0.02, 0.15, GOLD, { at: [0.31, 0.15, 0], rot: [0, 0, -Math.PI / 2] }, 6).box(0.03, 0.12, 0.03, GOLD, { at: [0.45, 0.1, 0] }, 0.01).tube(0.025, 0.025, 0.08, EBONY, { at: [0.45, 0.04, 0], rot: [0, 0, -Math.PI / 2] }, 6);
    s.tube(0.025, 0.025, 0.4, BRASS, { at: [0.22, 0.39, -0.22] }, 8);
    s.ring(0.12, 0.025, BRASS, { at: [0.1, 0.79, -0.22], rot: [0, 0, 0] }, Math.PI / 2);
    const horn = new Shape().tube(0.04, 0.025, 0.25, BRASS, {}, 12).tube(0.42, 0.04, 0.5, COPPER, { at: [0, 0.25, 0] }, 24);
    horn.tube(0.4, 0.4, 0.02, '#8a4020', { at: [0, 0.74, 0] }, 24);
    s.put(horn, { at: [0.0, 0.92, -0.22], rot: [0.9, 0, 0] });
  },

  violinWall(s) {
    // 一把小提琴斜掛在牆上，旁邊靠著琴弓
    fiddle(s, 0.42, [0, 0.05, 0.05], [0, 0, 0.12]);
    s.tube(0.008, 0.008, 0.95, MAPLE, { at: [0.17, 0.0, 0.08], rot: [0, 0, 0.05] }, 5);
    s.box(0.01, 0.92, 0.004, IVORY, { at: [0.19, 0.02, 0.08], rot: [0, 0, 0.05] }, 0);
    s.ball(0.02, 0.02, 0.02, '#888888', { at: [0, 0.95, 0.02] }, 5);
  },
  noteGarland(s) {
    // 一條彎彎的金線，掛著黑色和紅色的小音符
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.5) / 12;
      s.box(0.12, 0.012, 0.012, GOLD, { at: [-0.7 + t * 1.4, 0.55 - Math.sin(t * Math.PI) * 0.18, 0.03], rot: [0, 0, Math.cos(t * Math.PI) * 0.5] }, 0);
    }
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5;
      note(s, [-0.62 + t * 1.24, 0.3 - Math.sin(t * Math.PI) * 0.16, 0.05], 0.09, i % 2 ? VELVET : EBONY, i % 2 === 0);
    }
  },
  sheetFrame(s) {
    // 金框裡一張泛黃的樂譜：兩行五線譜和一排音符
    s.box(1.0, 0.8, 0.05, GOLD, {}, 0.03).box(0.88, 0.68, 0.02, '#f5e6c0', { at: [0, 0.06, 0.03] }, 0.01);
    for (const top of [0.62, 0.32]) for (let i = 0; i < 5; i++) s.box(0.76, 0.006, 0.004, '#8a7a5a', { at: [0, top - i * 0.035, 0.042] }, 0);
    for (let i = 0; i < 7; i++) for (const top of [0.62, 0.32]) {
      const x = -0.28 + i * 0.09;
      const y = top - 0.14 + ((i * 3) % 5) * 0.03;
      s.ball(0.018, 0.013, 0.004, EBONY, { at: [x, y, 0.045], rot: [0, 0, 0.4] }, 8).box(0.005, 0.08, 0.003, EBONY, { at: [x + 0.016, y, 0.045] }, 0);
    }
  },

  maracas(s) {
    // 兩支交叉擺著的彩色沙鈴
    [[-0.05, 0.4, '#ff8a2a'], [0.05, -0.4, '#3fae5a']].forEach(([x, r, c]) => {
      const m = new Shape().tube(0.015, 0.02, 0.14, MAPLE, {}, 6).ball(0.06, 0.07, 0.06, c as string, { at: [0, 0.2, 0] }, 12);
      for (const y of [0.17, 0.23]) m.ring(0.058, 0.006, '#ffd23f', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
      s.put(m, { at: [x as number, 0.03, 0], rot: [r as number, 0, (r as number) * 0.8] });
    });
  },
  triangleBell(s) {
    // 小架子上吊著一個銀色三角鐵，旁邊放著敲棒
    s.box(0.22, 0.02, 0.12, MAPLE, {}, 0.005).tube(0.008, 0.008, 0.28, MAPLE, { at: [-0.09, 0.02, 0] }, 5).box(0.12, 0.01, 0.01, MAPLE, { at: [-0.04, 0.29, 0] }, 0);
    s.tube(0.002, 0.002, 0.05, '#666666', { at: [0.01, 0.24, 0] }, 4);
    const corners: [number, number][] = [[0.01, 0.24], [-0.07, 0.1], [0.09, 0.1]];
    corners.forEach(([x0, y0], i) => {
      const [x1, y1] = corners[(i + 1) % 3]!;
      if (i === 2) return; // 三角鐵頂端留一個小缺口
      s.tube(0.007, 0.007, Math.hypot(x1 - x0, y1 - y0), '#d8dde6', { at: [x0, y0, 0], rot: [0, 0, Math.atan2(-(x1 - x0), y1 - y0)] }, 5);
    });
    s.tube(0.007, 0.007, 0.14, '#d8dde6', { at: [0.09, 0.1, 0], rot: [0, 0, Math.atan2(0.07, 0.12)] }, 5);
    s.tube(0.004, 0.004, 0.14, '#d8dde6', { at: [0.05, 0.02, 0.04], rot: [0, 0, -Math.PI / 2] }, 4);
  },
  crankBox(s) {
    // 木頭小音樂盒，側面一支搖把，蓋子上一顆金星
    s.box(0.2, 0.12, 0.15, MAPLE, {}, 0.01).box(0.21, 0.03, 0.16, SPRUCE, { at: [0, 0.12, 0] }, 0.01);
    s.tube(0.008, 0.008, 0.05, GOLD, { at: [0.1, 0.07, 0], rot: [0, 0, -Math.PI / 2] }, 5).box(0.01, 0.06, 0.01, GOLD, { at: [0.15, 0.04, 0] }, 0).tube(0.01, 0.01, 0.03, VELVET, { at: [0.15, 0.04, 0], rot: [Math.PI / 2, 0, 0] }, 6).stir(spin([0.15, 0.07, 0], 2, [1, 0, 0]), 2);
    s.ball(0.025, 0.025, 0.01, GOLD, { at: [0, 0.155, 0] , rot: [Math.PI / 2, 0, 0] }, 5);
    for (let i = 0; i < 6; i++) s.box(0.008, 0.06, 0.003, '#c8ced8', { at: [-0.05 + i * 0.02, 0.03, 0.076] }, 0);
  },
};
