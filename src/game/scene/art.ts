// 第二十七套家具：美術工作室。調色盤、顏料管、畫架、顏料罐、畫筆、鉛筆、陶藝轉盤，每件外形都不同。
import type { ArtKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { spin, turntable } from './stirring.ts';

const RED = '#ff5a5a';
const ORANGE = '#ff9a3a';
const YEL = '#ffd23f';
const GREEN = '#4cc46a';
const BLUE = '#3a8ef0';
const PURPLE = '#a46af0';
const PINK = '#ff8ac8';
const WOOD = '#d8a46a';
const DARK = '#8a5a3a';
const CANVAS = '#fbf6ea';
const INK = '#2e2a30';
const STEEL = '#c0c6d0';
const CLAY = '#c9784a';
const PAINTS = [RED, ORANGE, YEL, GREEN, BLUE, PURPLE, PINK];

/** 平放的調色盤：腰果形木板、拇指洞和一圈顏料；中心在原點 */
function palette(rx: number, rz: number): Shape {
  const p = new Shape().ball(rx, 0.03, rz, WOOD, {}, 24);
  p.tube(rx * 0.15, rx * 0.15, 0.065, DARK, { at: [rx * 0.5, -0.03, rz * 0.3] }, 14);
  for (let i = 0; i < 6; i++) {
    const a = 1.0 + i * 0.8;
    p.ball(rx * 0.14, 0.035, rx * 0.14, PAINTS[i]!, { at: [Math.cos(a) * rx * 0.6, 0.02, Math.sin(a) * rz * 0.6] }, 10);
  }
  return p;
}

/** 一支直立的畫筆：木柄、銀色筆箍和沾了顏料的筆尖；底端在原點 */
function brush(len: number, r: number, handle: string, tip: string): Shape {
  return new Shape()
    .tube(r * 0.8, r, len * 0.68, handle, {}, 10)
    .tube(r * 0.9, r * 0.8, len * 0.12, STEEL, { at: [0, len * 0.68, 0] }, 10)
    .tube(r * 0.95, r * 0.9, len * 0.08, CANVAS, { at: [0, len * 0.8, 0] }, 10)
    .tube(0.002, r * 0.95, len * 0.14, tip, { at: [0, len * 0.88, 0] }, 10);
}

/** 一條直立的顏料管：白色管身、彩色標籤、尾端壓扁，蓋子朝上；底端在原點 */
function paintTube(h: number, r: number, color: string): Shape {
  return new Shape()
    .box(r * 2.2, h * 0.08, r * 0.5, STEEL, {}, 0.01)
    .tube(r, r * 0.6, h * 0.7, WHITE, { at: [0, h * 0.06, 0] }, 14)
    .tube(r * 1.02, r * 0.85, h * 0.3, color, { at: [0, h * 0.3, 0] }, 14)
    .tube(r * 0.4, r, h * 0.08, WHITE, { at: [0, h * 0.76, 0] }, 14)
    .tube(r * 0.45, r * 0.45, h * 0.16, color, { at: [0, h * 0.84, 0] }, 12);
}

/** 一支直立的色鉛筆：粉紅橡皮、銀箍、六角筆身和削尖的筆頭；底端在原點 */
function pencil(len: number, r: number, color: string): Shape {
  return new Shape()
    .tube(r, r, len * 0.08, PINK, {}, 12)
    .tube(r * 1.04, r * 1.04, len * 0.06, STEEL, { at: [0, len * 0.08, 0] }, 12)
    .tube(r, r, len * 0.66, color, { at: [0, len * 0.14, 0] }, 6)
    .tube(r * 0.25, r, len * 0.16, '#f2cf9a', { at: [0, len * 0.8, 0] }, 6)
    .tube(0.001, r * 0.25, len * 0.04, color, { at: [0, len * 0.96, 0] }, 6);
}

/** 一罐油漆：鐵罐、彩色標籤、蓋子上流下來的顏料；底端在原點 */
function paintCan(r: number, h: number, color: string): Shape {
  const c = new Shape().tube(r, r, h, STEEL, {}, 18).tube(r * 1.01, r * 1.01, h * 0.45, color, { at: [0, h * 0.2, 0] }, 18);
  c.tube(r * 1.03, r * 1.03, h * 0.06, color, { at: [0, h, 0] }, 18);
  for (const a of [0.4, 1.9, 3.6, 5.0]) c.ball(r * 0.12, h * 0.16, r * 0.08, color, { at: [Math.cos(a) * r, h * 0.88, Math.sin(a) * r] }, 8);
  c.ring(r * 0.7, r * 0.04, STEEL, { at: [0, h * 0.5, 0], rot: [0, 0, 0] }, Math.PI);
  return c;
}

// ---------- 座位 ----------

const PALETTE_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'round', arm: 'balls' },
  rug: [YEL, CANVAS], frame: WOOD, cushion: BLUE, arm: WOOD, top: WHITE, edge: RED, leg: DARK, stool: YEL,
  back(s) {
    // 一塊比人還大的調色盤立在後面當靠背，旁邊斜插一支大畫筆
    s.put(palette(0.6, 0.92), { at: [-0.5, 0.95, 0], rot: [0, 0, -Math.PI / 2] });
    s.put(brush(1.5, 0.05, BLUE, RED), { at: [-0.42, 0.2, 0.62], rot: [-0.3, 0, 0.1] });
  },
  center: () => new Shape().put(paintCan(0.04, 0.07, GREEN)),
};

const TUBE_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'drum', stool: 'cube', arm: 'slab' },
  rug: [PURPLE, CANVAS], frame: CANVAS, cushion: PINK, arm: CANVAS, top: YEL, edge: PURPLE, leg: INK, stool: GREEN,
  back(s) {
    // 五條巨大的顏料管排排站當靠背，高高低低、每條一個顏色
    [RED, YEL, GREEN, BLUE, PURPLE].forEach((c, i) => {
      s.put(paintTube(0.95 + (i % 2) * 0.25, 0.15, c), { at: [-0.5, 0.25, -0.68 + i * 0.34] });
    });
  },
  center: () => {
    const c = new Shape();
    c.put(paintTube(0.1, 0.018, RED), { at: [0, 0.02, 0], rot: [0, 0, Math.PI / 2] });
    c.ball(0.03, 0.012, 0.025, RED, { at: [0.06, 0.01, 0] }, 10);
    return c;
  },
};

const EASEL_DINING: DiningLook = {
  forms: { rug: 'square', table: 'trestle' },
  rug: [CANVAS, BLUE], top: WOOD, edge: DARK, leg: DARK,
  chair(s) {
    // 木頭小方凳，椅背是一座畫架，上面夾著一幅太陽和小山的畫
    for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) s.tube(0.025, 0.025, 0.42, DARK, { at: [x, 0, z] }, 8);
    s.box(0.48, 0.06, 0.48, WOOD, { at: [0, 0.42, 0] }, 0.02);
    for (const z of [-0.17, 0.17]) s.tube(0.025, 0.025, 1.05, DARK, { at: [-0.22, 0.42, z], rot: [0, 0, 0.12] }, 6);
    s.box(0.1, 0.03, 0.56, DARK, { at: [-0.2, 0.7, 0] }, 0.01);
    s.box(0.04, 0.52, 0.5, CANVAS, { at: [-0.24, 0.73, 0] }, 0.01);
    s.ball(0.01, 0.2, 0.25, '#9ad4ff', { at: [-0.215, 1.08, 0] }, 12);
    s.ball(0.012, 0.13, 0.24, GREEN, { at: [-0.21, 0.79, -0.06] }, 12).ball(0.012, 0.1, 0.18, '#3aa85a', { at: [-0.205, 0.78, 0.1] }, 12);
    s.ball(0.014, 0.06, 0.06, YEL, { at: [-0.205, 1.1, 0.12] }, 10);
  },
  center: () => {
    // 洗筆杯插著三支小畫筆
    const c = new Shape().tube(0.04, 0.035, 0.08, '#bfe6ff', {}, 12);
    [RED, YEL, BLUE].forEach((t, i) => c.put(brush(0.16, 0.006, DARK, t), { at: [-0.015 + i * 0.015, 0.02, 0], rot: [0, 0, -0.25 + i * 0.25] }));
    return c;
  },
};

const PAINT_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'drum' },
  rug: [ORANGE, CANVAS], top: WHITE, edge: RED, leg: STEEL,
  chair(s) {
    // 一大罐油漆當椅子，蓋子上流下彩色顏料，後面立著一支大刷子當椅背
    s.put(paintCan(0.25, 0.44, BLUE));
    s.ball(0.15, 0.02, 0.12, YEL, { at: [0.05, 0.48, 0.05] }, 12);
    s.tube(0.06, 0.06, 0.65, WOOD, { at: [-0.26, 0.3, 0] }, 10);
    s.box(0.1, 0.12, 0.4, STEEL, { at: [-0.26, 0.95, 0] }, 0.02);
    s.box(0.12, 0.2, 0.42, CANVAS, { at: [-0.26, 1.07, 0] }, 0.03);
    s.box(0.125, 0.08, 0.425, RED, { at: [-0.26, 1.21, 0] }, 0.03);
  },
  center: () => new Shape().put(paintCan(0.045, 0.08, PINK)),
};

// ---------- 全部 20 件 ----------

export const ART_MODELS: Record<ArtKind, Build> = {
  paletteSeat: (s) => seatSet(s, PALETTE_SEAT),
  tubeSeat: (s) => seatSet(s, TUBE_SEAT),
  easelDining: (s) => diningSet(s, EASEL_DINING),
  paintDining: (s) => diningSet(s, PAINT_DINING),

  splatterRug(s) {
    // 畫畫墊在地上的帆布，灑滿一點一點的顏料
    s.box(2.3, 0.015, 1.6, CANVAS, {}, 0.005);
    const blots: [number, number, number][] = [[-0.8, -0.4, 0.22], [-0.3, 0.35, 0.18], [0.4, -0.3, 0.25], [0.85, 0.4, 0.16], [0.05, 0.05, 0.12], [-0.85, 0.45, 0.1], [0.7, -0.6, 0.09], [-0.4, -0.6, 0.08], [0.3, 0.55, 0.1]];
    blots.forEach(([x, z, r], i) => {
      const c = PAINTS[i % PAINTS.length]!;
      disc(s, r, r * 0.8, c, x, z, 0.024, i);
      for (let k = 0; k < 3; k++) { const a = i * 1.3 + k * 2.1; disc(s, r * 0.22, r * 0.22, c, x + Math.cos(a) * r * 1.4, z + Math.sin(a) * r * 1.2, 0.024); }
    });
  },
  paletteRug(s) {
    // 地上一塊大調色盤，拇指洞和一圈顏料都在
    disc(s, 1.1, 0.85, WOOD, 0, 0, 0.02);
    disc(s, 0.17, 0.17, '#f4e8d0', 0.55, 0.25, 0.026);
    for (let i = 0; i < 6; i++) {
      const a = 1.0 + i * 0.8;
      disc(s, 0.16, 0.14, PAINTS[i]!, Math.cos(a) * 0.68, Math.sin(a) * 0.52, 0.03, i);
    }
  },

  brushVase(s) {
    // 濺滿顏料的大花瓶，插著一把長長短短的大畫筆
    s.tube(0.2, 0.15, 0.45, CANVAS, {}, 18).tube(0.16, 0.2, 0.08, CANVAS, { at: [0, 0.45, 0] }, 18);
    for (const [y, a, c] of [[0.15, 0.3, RED], [0.3, 2.0, BLUE], [0.22, 4.0, YEL], [0.38, 5.2, GREEN]] as const) s.ball(0.03, 0.04, 0.03, c, { at: [Math.cos(a) * 0.18, y, Math.sin(a) * 0.18] }, 8);
    [[RED, -0.3, 0], [YEL, 0.15, 0.25], [BLUE, 0.3, -0.2], [GREEN, -0.1, -0.35], [PURPLE, 0.05, 0.4], [PINK, -0.2, 0.2]].forEach(([tip, rx, rz], i) => {
      s.put(brush(0.75 + (i % 3) * 0.12, 0.025, i % 2 ? DARK : WOOD, tip as string), { at: [0, 0.35, 0], rot: [rx as number, 0, rz as number] });
    });
  },
  paperFlowers(s) {
    // 白色方盆裡插著摺紙花，每朵花瓣都是一片一片的彩色方塊
    s.box(0.42, 0.35, 0.42, WHITE, {}, 0.04).box(0.38, 0.03, 0.38, DARK, { at: [0, 0.33, 0] }, 0.01);
    const flowers: [number, number, number, string][] = [[0, 1.2, 0, PINK], [-0.15, 0.95, 0.08, YEL], [0.16, 0.85, -0.05, BLUE], [0.05, 0.7, 0.16, ORANGE]];
    for (const [x, y, z, c] of flowers) {
      s.tube(0.012, 0.012, y - 0.33, GREEN, { at: [x * 0.5, 0.34, z * 0.5], rot: [z * 0.4, 0, -x * 0.4] }, 5);
      ring(5, (a) => s.box(0.13, 0.015, 0.13, c, { at: [x + Math.cos(a) * 0.07, y, z + Math.sin(a) * 0.07], rot: [0.35 * Math.sin(a), Math.PI / 4 - a, -0.35 * Math.cos(a)] }, 0));
      s.ball(0.03, 0.03, 0.03, WHITE, { at: [x, y + 0.02, z] }, 8);
    }
    for (const side of [-1, 1]) s.ball(0.1, 0.015, 0.05, GREEN, { at: [side * 0.12, 0.6, 0], rot: [0, 0, side * 0.5] }, 8);
  },

  drafterLamp(s, glow) {
    // 製圖桌夾燈：圓底座、兩段可彎的手臂和彈簧，燈罩朝前低頭照著
    s.tube(0.2, 0.22, 0.06, INK, {}, 16).tube(0.03, 0.03, 0.9, STEEL, { at: [0, 0.06, 0] }, 8);
    s.ball(0.05, 0.05, 0.05, RED, { at: [0, 0.96, 0] }, 10);
    s.tube(0.022, 0.022, 0.6, STEEL, { at: [0, 0.96, 0], rot: [0, 0, -0.6] }, 8);
    s.tube(0.008, 0.008, 0.55, '#888888', { at: [0, 0.98, 0.04], rot: [0, 0, -0.65] }, 4);
    s.ball(0.045, 0.045, 0.045, RED, { at: [0.34, 1.45, 0] }, 10);
    s.tube(0.022, 0.022, 0.35, STEEL, { at: [0.34, 1.45, 0], rot: [0, 0, -2.0] }, 8);
    s.tube(0.07, 0.16, 0.2, RED, { at: [0.64, 1.3, 0], rot: [0, 0, 2.6] }, 16);
    glow.ball(0.07, 0.04, 0.07, '#fffbe0', { at: [0.7, 1.18, 0] }, 12);
  },
  pencilLamp(s, glow) {
    // 一支比人還高的黃色鉛筆，筆尖頂著一顆會發光的紙燈球
    s.tube(0.22, 0.24, 0.05, DARK, {}, 16);
    s.put(pencil(1.45, 0.1, YEL), { at: [0, 0.05, 0] });
    for (let i = 0; i < 3; i++) s.box(0.005, 1.0, 0.02, '#e8b020', { at: [Math.cos((i * Math.PI * 2) / 3 + Math.PI / 6) * 0.1, 0.25, Math.sin((i * Math.PI * 2) / 3 + Math.PI / 6) * 0.1] }, 0);
    glow.ball(0.17, 0.17, 0.17, '#fff2c8', { at: [0, 1.62, 0] }, 16);
    s.ring(0.17, 0.006, WOOD, { at: [0, 1.62, 0], rot: [Math.PI / 2, 0, 0] });
  },

  paintShelf(s, _glow, deco) {
    // 兩支大色鉛筆當柱子，中間架三層木板，最上面一排顏料管
    for (const [x, c] of [[-0.58, BLUE], [0.58, RED]] as const) s.put(pencil(1.7, 0.065, c), { at: [x, 0, 0] });
    for (const y of [0.35, 0.95, 1.5]) s.box(1.08, 0.04, 0.45, WOOD, { at: [0, y - 0.04, 0] }, 0.01);
    [RED, ORANGE, YEL, GREEN, BLUE, PURPLE].forEach((c, i) => s.put(paintTube(0.2, 0.04, c), { at: [-0.4 + i * 0.16, 1.5, 0] }));
    deco.put(paintCan(0.08, 0.14, GREEN), { at: [-0.3, 0.95, 0] }).put(paintCan(0.08, 0.14, PINK), { at: [0.3, 0.95, 0] });
    deco.box(0.3, 0.2, 0.2, CANVAS, { at: [0, 0.35, 0] }, 0.02);
  },
  canvasRack(s, _glow, deco) {
    // 矮木架隔成幾格，插著一幅幅畫布，頂上的木板放商品
    s.box(1.3, 0.06, 0.6, DARK, {}, 0.02).box(1.3, 0.06, 0.6, WOOD, { at: [0, 1.0, 0] }, 0.02);
    for (const x of [-0.62, -0.2, 0.2, 0.62]) s.box(0.04, 0.95, 0.55, WOOD, { at: [x, 0.05, 0] }, 0.01);
    const art: [number, string, string][] = [[-0.5, '#9ad4ff', YEL], [-0.36, PINK, WHITE], [-0.05, GREEN, RED], [0.1, YEL, BLUE], [0.36, PURPLE, ORANGE], [0.5, CANVAS, GREEN]];
    for (const [x, bg, dot] of art) {
      s.box(0.03, 0.7, 0.45, bg, { at: [x, 0.06, 0], rot: [0, 0, x > 0 ? -0.08 : 0.08] }, 0.01);
      s.ball(0.02, 0.09, 0.09, dot, { at: [x + (x > 0 ? -0.04 : 0.04), 0.5, 0] }, 10);
    }
    deco.box(0.2, 0.15, 0.2, CANVAS, { at: [0, 1.06, 0] }, 0.02);
  },

  mannequin(s) {
    // 木頭素描人偶：一節一節的身體和圓圓的關節，舉手打招呼
    s.box(0.36, 0.05, 0.36, DARK, {}, 0.02).tube(0.015, 0.015, 0.25, STEEL, { at: [0, 0.05, 0] }, 6);
    const W = '#e8c08a';
    s.ball(0.07, 0.05, 0.1, W, { at: [0, 0.33, 0] }, 10);
    for (const z of [-0.06, 0.06]) {
      s.tube(0.03, 0.035, 0.28, W, { at: [0, 0.05, z] }, 8).ball(0.035, 0.035, 0.035, W, { at: [0, 0.2, z] }, 8);
    }
    s.ball(0.11, 0.17, 0.13, W, { at: [0, 0.52, 0] }, 12);
    s.ball(0.04, 0.04, 0.04, W, { at: [0, 0.73, 0] }, 8).ball(0.08, 0.1, 0.08, W, { at: [0, 0.85, 0] }, 12);
    s.ball(0.035, 0.035, 0.035, W, { at: [0, 0.65, -0.15] }, 8).ball(0.035, 0.035, 0.035, W, { at: [0, 0.65, 0.15] }, 8);
    s.tube(0.025, 0.03, 0.22, W, { at: [0, 0.65, -0.15], rot: [0.3, 0, 0] }, 8);
    s.tube(0.025, 0.03, 0.22, W, { at: [0, 0.65, 0.15], rot: [-2.4, 0, 0] }, 8);
    s.ball(0.035, 0.035, 0.035, W, { at: [0, 0.82, 0.3] }, 8).tube(0.022, 0.025, 0.18, W, { at: [0, 0.82, 0.3], rot: [-0.3, 0, 0] }, 8);
    s.ball(0.03, 0.04, 0.03, W, { at: [0, 1.02, 0.35] }, 8);
  },
  potteryWheel(s) {
    // 陶藝轉盤：木凳、圓形轉盤和接泥巴的圈，轉盤上正在拉一個陶花瓶
    s.box(0.55, 0.45, 0.55, WOOD, {}, 0.04).box(0.6, 0.05, 0.6, DARK, { at: [0, 0.45, 0] }, 0.02);
    s.ring(0.25, 0.04, '#9aa4b0', { at: [0, 0.55, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.22, 0.22, 0.04, '#6a727c', { at: [0, 0.5, 0] }, 24);
    s.tube(0.1, 0.13, 0.12, CLAY, { at: [0, 0.54, 0] }, 16).ball(0.13, 0.1, 0.13, CLAY, { at: [0, 0.7, 0] }, 14);
    s.tube(0.07, 0.06, 0.12, CLAY, { at: [0, 0.76, 0] }, 14).ring(0.07, 0.015, CLAY, { at: [0, 0.88, 0], rot: [Math.PI / 2, 0, 0] });
    // 陶土上的指痕和轉盤上的刻痕，看得出來在轉
    s.stir(turntable([0, 0, 0], 4), () => s.ball(0.02, 0.05, 0.05, '#a85a34', { at: [0.125, 0.7, 0] }, 8).ball(0.02, 0.03, 0.04, '#a85a34', { at: [-0.118, 0.62, 0] }, 8).box(0.1, 0.004, 0.02, WHITE, { at: [0.165, 0.541, 0] }, 0));
    s.box(0.2, 0.08, 0.15, CLAY, { at: [0.35, 0, 0.3] }, 0.05).tube(0.12, 0.1, 0.1, '#bfe6ff', { at: [-0.35, 0, 0.35] }, 14);
  },

  abstractArt(s) {
    // 白框裡的抽象畫：紅圓、藍三角、黃方塊和一條彎彎的黑線
    s.box(1.0, 0.8, 0.05, WHITE, {}, 0.02).box(0.9, 0.7, 0.02, CANVAS, { at: [0, 0.05, 0.03] }, 0);
    s.tube(0.14, 0.14, 0.02, RED, { at: [-0.22, 0.5, 0.04], rot: [Math.PI / 2, 0, 0] }, 24);
    s.tube(0.17, 0.17, 0.02, BLUE, { at: [0.2, 0.32, 0.045], rot: [Math.PI / 2, 0, 0] }, 3);
    s.box(0.2, 0.2, 0.02, YEL, { at: [0.25, 0.48, 0.042], rot: [0, 0, 0.3] }, 0);
    s.ring(0.12, 0.012, INK, { at: [-0.15, 0.2, 0.05] }, Math.PI);
    s.ring(0.12, 0.012, INK, { at: [0.09, 0.2, 0.05], rot: [0, 0, Math.PI] }, Math.PI);
  },
  swatchWall(s) {
    // 軟木板上釘著一格格色票，每張下面一條白色標籤
    s.box(0.9, 0.7, 0.04, '#d8b07a', {}, 0.02);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
      const c = PAINTS[(row * 4 + col) % PAINTS.length]!;
      const [x, y] = [-0.3 + col * 0.2, 0.08 + row * 0.2];
      s.box(0.15, 0.16, 0.01, WHITE, { at: [x, y, 0.025] }, 0).box(0.13, 0.11, 0.012, c, { at: [x, y + 0.04, 0.026] }, 0);
      s.ball(0.012, 0.012, 0.01, row === 1 ? RED : BLUE, { at: [x, y + 0.155, 0.035] }, 6);
    }
  },
  colorWheel(s) {
    // 圓形色環：十二片彩虹扇形繞一圈，中間一個白點
    const hues = ['#ff4a4a', '#ff7a3a', '#ffa83a', '#ffd23f', '#c8e04a', '#4cc46a', '#3ac4b0', '#3aa8f0', '#3a6af0', '#7a5af0', '#b05af0', '#f05ab0'];
    s.tube(0.4, 0.4, 0.03, WHITE, { at: [0, 0.4, 0], rot: [Math.PI / 2, 0, 0] }, 32);
    hues.forEach((c, i) => {
      const a = (i * Math.PI * 2) / 12;
      s.box(0.18, 0.3, 0.02, c, { at: [Math.sin(a) * 0.08, 0.4 + Math.cos(a) * 0.08, 0.045], rot: [0, 0, -a] }, 0).stir(spin([0, 0.4, 0], 0.2));
    });
    s.tube(0.09, 0.09, 0.03, WHITE, { at: [0, 0.4, 0.05], rot: [Math.PI / 2, 0, 0] }, 20);
  },

  brushJar(s) {
    // 陶土筆筒裡插著四支畫筆
    s.tube(0.05, 0.045, 0.11, CLAY, {}, 14);
    [RED, YEL, BLUE, GREEN].forEach((t, i) => s.put(brush(0.2, 0.007, i % 2 ? WOOD : DARK, t), { at: [-0.02 + (i % 2) * 0.03, 0.02, -0.015 + (i > 1 ? 0.03 : 0)], rot: [(i > 1 ? 0.2 : -0.2), 0, (i % 2 ? -0.2 : 0.2)] }));
  },
  paintTubes(s) {
    // 三條躺著的顏料管，紅色那條擠出一小坨顏料
    [RED, YEL, BLUE].forEach((c, i) => s.put(paintTube(0.2, 0.025, c), { at: [-0.08 + i * 0.008, 0.025, -0.05 + i * 0.05], rot: [0, 0, -Math.PI / 2] }));
    s.ball(0.025, 0.012, 0.02, RED, { at: [0.15, 0.012, -0.05] }, 10).ball(0.012, 0.012, 0.012, RED, { at: [0.15, 0.025, -0.05] }, 8);
  },
  clayBuddy(s) {
    // 歪歪的黏土小人：圓肚子、小手和笑臉
    s.ball(0.06, 0.055, 0.05, CLAY, { at: [0, 0.055, 0] }, 12).ball(0.045, 0.042, 0.04, CLAY, { at: [0.005, 0.14, 0] }, 12);
    for (const z of [-0.06, 0.06]) s.ball(0.015, 0.03, 0.015, CLAY, { at: [0, 0.08, z], rot: [z * 6, 0, 0] }, 8);
    for (const z of [-0.016, 0.016]) s.ball(0.006, 0.008, 0.006, INK, { at: [0.04, 0.15, z] }, 6);
    s.ring(0.012, 0.003, INK, { at: [0.042, 0.13, 0], rot: [0, Math.PI / 2, Math.PI] }, Math.PI);
    s.ball(0.008, 0.008, 0.008, PINK, { at: [0.035, 0.135, 0.028] }, 6).ball(0.008, 0.008, 0.008, PINK, { at: [0.035, 0.135, -0.028] }, 6);
  },
};
