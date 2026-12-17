// 第三十套家具：西部牛仔。馬鞍、柵欄、篷車輪、木桶、警長星星、仙人掌、風滾草、機械牛和套索，每件外形都不同。
import type { WestKind } from '../furniture.ts';
import { GOLD, disc, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const LEATHER = '#a8603a';
const LEATHER2 = '#7a4020';
const TAN = '#e8c08a';
const WOOD = '#b87a48';
const DARK = '#6a4024';
const DENIM = '#4a6aa8';
const RED = '#d84a3a';
const SAND = '#f0d8a8';
const CACTUS = '#5aa85a';
const CACTUS2 = '#3a8a4a';
const ROPE = '#d8b878';
const IRON = '#3a3a40';
const CLAY = '#d0784a';
const PINK = '#ff7ab0';
const ORANGE = '#f08a3a';
const CREAM = '#fff4dc';

/** 牛仔帽：寬帽沿兩邊翹起、中間凹的帽頂和一圈紅帶；帽沿底在原點 */
function hat(size: number, color: string): Shape {
  const h = new Shape().ball(size, size * 0.06, size * 0.78, color, { at: [0, size * 0.06, 0] }, 18);
  for (const side of [-1, 1]) h.ball(size * 0.45, size * 0.12, size * 0.18, color, { at: [0, size * 0.14, side * size * 0.68], rot: [side * 0.5, 0, 0] }, 12);
  h.tube(size * 0.4, size * 0.48, size * 0.5, color, { at: [0, size * 0.08, 0] }, 16);
  h.tube(size * 0.49, size * 0.49, size * 0.1, RED, { at: [0, size * 0.1, 0] }, 16);
  h.ball(size * 0.4, size * 0.1, size * 0.4, color, { at: [0, size * 0.58, 0] }, 14);
  h.box(size * 0.5, size * 0.05, size * 0.08, LEATHER2, { at: [0, size * 0.62, 0] }, 0.005);
  return h;
}

/** 篷車木輪，立著、正面朝 +x；中心在原點 */
function wheel(r: number): Shape {
  const w = new Shape().ring(r, r * 0.08, DARK, { rot: [0, Math.PI / 2, 0] });
  ring(10, (a) => w.box(r * 0.05, r * 0.95, r * 0.05, WOOD, { rot: [a, 0, 0] }, 0));
  return w.tube(r * 0.18, r * 0.18, r * 0.2, DARK, { at: [-r * 0.1, 0, 0], rot: [0, 0, -Math.PI / 2] }, 12);
}

/** 一個馬蹄鐵，開口朝上、正面朝 +z；底端在原點 */
function horseshoe(size: number, color: string): Shape {
  const h = new Shape().ring(size, size * 0.22, color, { at: [0, size, 0], rot: [0, 0, Math.PI * 1.1] }, Math.PI * 1.2);
  return h;
}

/** 木桶：中間鼓鼓的，三圈黑鐵箍；底端在原點 */
function barrel(r: number, h: number): Shape {
  const b = new Shape().tube(r, r * 0.85, h / 2, WOOD, { at: [0, h / 2, 0] }, 18).tube(r * 0.85, r, h / 2, WOOD, {}, 18);
  for (const y of [0.12, 0.5, 0.88]) b.tube(r * (y === 0.5 ? 1.02 : 0.95), r * (y === 0.5 ? 1.02 : 0.95), h * 0.05, IRON, { at: [0, h * y - h * 0.025, 0] }, 18);
  return b.tube(r * 0.83, r * 0.83, 0.01, DARK, { at: [0, h, 0] }, 18);
}

// ---------- 座位 ----------

const SADDLE_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'trestle', stool: 'stump', arm: 'slab' },
  rug: [RED, SAND], frame: WOOD, cushion: DENIM, arm: LEATHER, top: WOOD, edge: DARK, leg: DARK, stool: WOOD,
  back(s) {
    // 後面的木馬架上放著一副大馬鞍，紅色鞍墊、前面的鞍角和兩邊垂下的馬鐙
    for (const z of [-0.7, 0.7]) for (const dx of [-0.15, 0.15]) s.tube(0.035, 0.035, 0.9, DARK, { at: [-0.55 + dx, 0.1, z], rot: [0, 0, dx * 1.6] }, 6);
    s.box(0.12, 0.1, 1.7, WOOD, { at: [-0.55, 0.95, 0] }, 0.03);
    s.box(0.6, 0.04, 0.9, RED, { at: [-0.55, 1.02, 0] }, 0.02).box(0.62, 0.042, 0.1, SAND, { at: [-0.55, 1.02, 0.3] }, 0).box(0.62, 0.042, 0.1, SAND, { at: [-0.55, 1.02, -0.3] }, 0);
    s.ball(0.25, 0.1, 0.4, LEATHER, { at: [-0.55, 1.1, 0] }, 16);
    s.ball(0.22, 0.2, 0.08, LEATHER, { at: [-0.55, 1.18, -0.38], rot: [0.4, 0, 0] }, 14);
    s.tube(0.04, 0.05, 0.2, LEATHER2, { at: [-0.55, 1.1, 0.36] }, 10).ball(0.07, 0.04, 0.07, LEATHER2, { at: [-0.55, 1.32, 0.36] }, 10);
    for (const dx of [-0.3, 0.3]) {
      s.box(0.02, 0.45, 0.07, LEATHER2, { at: [-0.55 + dx, 0.66, 0] }, 0.005);
      s.ring(0.06, 0.015, IRON, { at: [-0.55 + dx, 0.62, 0], rot: [0, Math.PI / 2, 0] });
    }
  },
  center: () => new Shape().put(horseshoe(0.04, GOLD), { at: [0, 0.008, 0], rot: [-Math.PI / 2, 0, 0] }),
};

const FENCE_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'stump', stool: 'basket', arm: 'log' },
  rug: [ORANGE, SAND], frame: DARK, cushion: RED, arm: WOOD, top: WOOD, edge: DARK, leg: DARK, stool: ROPE,
  back(s) {
    // 牧場木柵欄當靠背：三根柱子、三條橫木，中間柱子釘著一個幸運馬蹄鐵
    for (const z of [-0.8, 0, 0.8]) s.box(0.12, 1.3, 0.12, DARK, { at: [-0.5, 0.1, z] }, 0.02).tube(0.001, 0.085, 0.08, DARK, { at: [-0.5, 1.4, z], rot: [0, Math.PI / 4, 0] }, 4);
    for (const [y, r] of [[0.55, 0.04], [0.85, -0.03], [1.15, 0.02]] as const) s.box(0.06, 0.1, 1.85, WOOD, { at: [-0.44, y, 0], rot: [r, 0, 0] }, 0.02);
    s.put(horseshoe(0.12, '#9aa0a8'), { at: [-0.43, 1.18, 0], rot: [0, Math.PI / 2, 0] });
    s.ring(0.12, 0.02, ROPE, { at: [-0.42, 0.6, 0.45], rot: [0, Math.PI / 2, 0] }).ring(0.1, 0.02, ROPE, { at: [-0.41, 0.6, 0.45], rot: [0, Math.PI / 2, 0] });
  },
  center: () => new Shape().tube(0.035, 0.035, 0.09, '#c8a070', {}, 12).box(0.03, 0.03, 0.035, '#c8a070', { at: [0.04, 0.03, 0] }, 0.01),
};

const WAGON_DINING: DiningLook = {
  forms: { rug: 'square', table: 'trestle' },
  rug: [DENIM, SAND], top: WOOD, edge: DARK, leg: DARK,
  chair(s) {
    // 木板凳，椅背是一個篷車的大木輪
    for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) s.box(0.06, 0.42, 0.06, DARK, { at: [x, 0, z] }, 0.01);
    s.box(0.48, 0.06, 0.48, WOOD, { at: [0, 0.42, 0] }, 0.02);
    s.box(0.04, 0.42, 0.06, DARK, { at: [-0.22, 0.48, 0] }, 0.01);
    s.put(wheel(0.36), { at: [-0.24, 0.85, 0] });
  },
  center: () => new Shape().put(hat(0.06, TAN)),
};

const BARREL_DINING: DiningLook = {
  forms: { rug: 'round', table: 'drum' },
  rug: [LEATHER, TAN], top: WOOD, edge: IRON, leg: WOOD,
  chair(s) {
    // 一個大木桶當椅子，坐墊是紅色皮革，後面的木柱上掛著一頂牛仔帽
    s.put(barrel(0.25, 0.42));
    s.tube(0.24, 0.24, 0.06, RED, { at: [0, 0.42, 0] }, 18);
    s.box(0.08, 0.85, 0.08, DARK, { at: [-0.26, 0.3, 0] }, 0.02);
    s.put(hat(0.28, TAN), { at: [-0.22, 1.0, 0], rot: [0, 0, 0.5] });
  },
  center: () => new Shape().put(barrel(0.04, 0.08)),
};

// ---------- 全部 20 件 ----------

export const WEST_MODELS: Record<WestKind, Build> = {
  saddleSeat: (s) => seatSet(s, SADDLE_SEAT),
  fenceSeat: (s) => seatSet(s, FENCE_SEAT),
  wagonDining: (s) => diningSet(s, WAGON_DINING),
  barrelDining: (s) => diningSet(s, BARREL_DINING),

  sheriffRug(s) {
    // 一顆大大的金色警長星星，每個星角頂著一顆小圓球
    const size = 0.8;
    s.put(star(size, 0.02, GOLD, 0.01), { at: [0, 0.01, 0], rot: [-Math.PI / 2, 0, 0], scale: [1.3, 1, 1] });
    s.put(star(size * 0.6, 0.022, '#e8a830', 0.01), { at: [0, 0.015, 0], rot: [-Math.PI / 2, 0, 0], scale: [1.3, 1, 1] });
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + (i * Math.PI * 2) / 5;
      disc(s, 0.1, 0.1, GOLD, Math.cos(a) * size * 1.3, -Math.sin(a) * size, 0.03);
    }
    disc(s, 0.16, 0.16, CREAM, 0, 0, 0.035);
  },
  canyonRug(s) {
    // 峽谷夕陽條紋：紅、橘、沙色一層層，中間一排鋸齒圖案
    const bands = [RED, ORANGE, SAND, '#c85a3a', SAND, ORANGE, RED];
    bands.forEach((c, i) => s.box(2.3, 0.02, 0.23, c, { at: [0, 0, -0.69 + i * 0.23] }, 0));
    for (let i = 0; i < 9; i++) s.box(0.16, 0.024, 0.16, DARK, { at: [-1.0 + i * 0.25, 0, 0], rot: [0, Math.PI / 4, 0] }, 0);
    for (const side of [-1, 1]) for (let i = 0; i < 12; i++) s.box(0.02, 0.015, 0.1, ROPE, { at: [side * 1.17, 0, -0.66 + i * 0.12] }, 0);
  },

  pricklyPear(s) {
    // 陶盆裡的仙人掌果：一片片扁扁的綠色掌，頂上長著粉紅色果子
    s.tube(0.24, 0.18, 0.3, CLAY, {}, 16).tube(0.26, 0.26, 0.06, CLAY, { at: [0, 0.3, 0] }, 16);
    const pads: [number, number, number, number][] = [[0, 0.55, 0, 0], [-0.18, 0.85, 0.02, 0.5], [0.17, 0.9, -0.02, -0.4], [0, 1.1, 0.02, 0.1]];
    for (const [x, y, z, r] of pads) {
      s.ball(0.17, 0.22, 0.05, y > 0.8 ? CACTUS : CACTUS2, { at: [x, y, z], rot: [0, 0, r] }, 14);
      for (const [dx, dy] of [[-0.06, 0.05], [0.06, -0.05], [0, 0.12], [0.05, 0.08]] as const) s.ball(0.008, 0.008, 0.01, CREAM, { at: [x + dx, y + dy, z + 0.05] }, 4);
    }
    for (const [x, y] of [[-0.25, 1.06], [0.27, 1.1], [0.05, 1.32], [-0.08, 1.33]] as const) s.ball(0.04, 0.05, 0.04, PINK, { at: [x, y, 0] }, 8);
  },
  tumbleweed(s) {
    // 半個木桶當花盆，裡面卡著一團亂糟糟的風滾草，旁邊冒出一株小仙人掌
    s.tube(0.3, 0.26, 0.35, WOOD, {}, 18);
    for (const y of [0.05, 0.27]) s.tube(0.3, 0.3, 0.04, IRON, { at: [0, y, 0] }, 18);
    s.tube(0.28, 0.28, 0.02, '#a8805a', { at: [0, 0.33, 0] }, 18);
    for (let i = 0; i < 12; i++) s.ring(0.22 + (i % 3) * 0.03, 0.008, i % 2 ? '#c8a060' : '#a88040', { at: [0.05, 0.6, 0], rot: [i * 0.53, i * 1.1, i * 0.37] });
    s.tube(0.05, 0.06, 0.4, CACTUS, { at: [-0.18, 0.33, 0.1] }, 10).ball(0.05, 0.05, 0.05, CACTUS, { at: [-0.18, 0.73, 0.1] }, 10);
    s.tube(0.03, 0.03, 0.12, CACTUS, { at: [-0.18, 0.5, 0.1], rot: [0.9, 0, 0] }, 8).tube(0.03, 0.03, 0.12, CACTUS, { at: [-0.18, 0.57, 0.2] }, 8);
  },

  wheelLamp(s, glow) {
    // 一根木柱撐起橫放的篷車木輪當吊燈，輪圈上一圈燭火
    s.box(0.45, 0.08, 0.45, DARK, {}, 0.02).box(0.1, 1.55, 0.1, WOOD, { at: [0, 0.08, 0] }, 0.02);
    s.put(wheel(0.32), { at: [0, 1.6, 0], rot: [0, 0, Math.PI / 2] });
    ring(6, (a) => {
      const [x, z] = [Math.cos(a) * 0.32, Math.sin(a) * 0.32];
      s.tube(0.025, 0.025, 0.08, CREAM, { at: [x, 1.63, z] }, 8);
      glow.ball(0.02, 0.04, 0.02, '#ffd24a', { at: [x, 1.75, z] }, 6);
    });
  },
  cactusNeon(s, glow) {
    // 木箱座上的霓虹仙人掌燈，晚上亮成一棵綠色大仙人掌的輪廓
    s.box(0.5, 0.15, 0.35, DARK, {}, 0.03).box(0.4, 0.05, 0.04, IRON, { at: [0, 0.15, 0] }, 0);
    const N = '#6aff7a';
    glow.tube(0.025, 0.025, 1.2, N, { at: [0, 0.2, 0] }, 8).ball(0.025, 0.025, 0.025, N, { at: [0, 1.4, 0] }, 8);
    glow.tube(0.025, 0.025, 0.2, N, { at: [0, 0.65, 0], rot: [0, 0, Math.PI / 2] }, 8).tube(0.025, 0.025, 0.35, N, { at: [-0.2, 0.65, 0] }, 8).ball(0.025, 0.025, 0.025, N, { at: [-0.2, 1.0, 0] }, 8);
    glow.tube(0.025, 0.025, 0.2, N, { at: [0, 0.85, 0], rot: [0, 0, -Math.PI / 2] }, 8).tube(0.025, 0.025, 0.28, N, { at: [0.2, 0.85, 0] }, 8).ball(0.025, 0.025, 0.025, N, { at: [0.2, 1.13, 0] }, 8);
    for (const y of [0.4, 1.2]) s.box(0.04, 0.03, 0.06, IRON, { at: [0, y, -0.03] }, 0);
  },

  saloonCabinet(s, _glow, deco) {
    // 酒館木櫃：下面兩扇蝙蝠翼小門，中間和頂上放商品，頂上還有一排汽水瓶
    s.box(1.3, 0.85, 0.55, WOOD, {}, 0.02);
    for (const side of [-1, 1]) {
      const x = side * 0.3;
      s.box(0.54, 0.6, 0.03, DARK, { at: [x, 0.12, 0.28] }, 0.02);
      for (let k = 0; k < 4; k++) s.box(0.06, 0.4, 0.035, WOOD, { at: [x - 0.18 + k * 0.12, 0.2, 0.285] }, 0);
      s.ball(0.27, 0.08, 0.02, DARK, { at: [x, 0.72, 0.28] }, 12);
    }
    for (const x of [-0.62, 0.62]) s.box(0.06, 0.75, 0.55, DARK, { at: [x, 0.85, 0] }, 0.01);
    s.box(1.3, 0.04, 0.55, DARK, { at: [0, 0.85, 0] }, 0.01).box(1.2, 0.7, 0.03, '#d8a46a', { at: [0, 0.85, -0.26] }, 0);
    s.box(1.36, 0.06, 0.6, DARK, { at: [0, 1.55, 0] }, 0.02);
    deco.put(barrel(0.1, 0.2), { at: [-0.3, 0.89, 0] }).put(hat(0.12, LEATHER), { at: [0.3, 0.89, 0] });
    deco.tube(0.035, 0.04, 0.2, '#6a3a20', { at: [-0.1, 1.61, 0] }, 10).tube(0.035, 0.04, 0.2, '#3a7a4a', { at: [0.1, 1.61, 0] }, 10);
  },
  tackRack(s, _glow, deco) {
    // 馬具架：木架上掛著繩圈和馬蹄鐵，下層躺著一個馬鞍袋，頂上木板放商品
    for (const x of [-0.6, 0.6]) for (const z of [-0.25, 0.25]) s.box(0.07, 1.0, 0.07, DARK, { at: [x, 0, z] }, 0.01);
    s.box(1.3, 0.06, 0.6, WOOD, { at: [0, 1.0, 0] }, 0.02).box(1.2, 0.05, 0.55, WOOD, { at: [0, 0.15, 0] }, 0.01);
    s.box(1.2, 0.05, 0.05, DARK, { at: [0, 0.72, 0.27] }, 0.01);
    for (const [x, r] of [[-0.35, 0.16], [-0.1, 0.13]] as const) {
      s.ring(r, 0.025, ROPE, { at: [x, 0.74 - r, 0.3] }).ring(r * 0.85, 0.022, ROPE, { at: [x + 0.02, 0.74 - r, 0.32] });
    }
    for (const x of [0.2, 0.42]) s.put(horseshoe(0.08, '#9aa0a8'), { at: [x, 0.5, 0.3] });
    s.box(0.5, 0.25, 0.3, LEATHER, { at: [0, 0.2, 0] }, 0.08).ball(0.03, 0.03, 0.01, GOLD, { at: [0, 0.35, 0.15] }, 8);
    deco.put(hat(0.13, TAN), { at: [-0.3, 1.06, 0] }).box(0.18, 0.12, 0.14, LEATHER2, { at: [0.3, 1.06, 0] }, 0.03);
  },

  mechBull(s) {
    // 酒館的機械牛：圓鼓鼓的身體、彎彎的牛角，背上一副小馬鞍，站在紅色軟墊台上
    s.tube(0.38, 0.42, 0.2, RED, {}, 20).tube(0.08, 0.1, 0.3, IRON, { at: [0, 0.2, 0] }, 10);
    s.ball(0.27, 0.25, 0.5, '#5a3a2a', { at: [0, 0.68, 0] }, 16);
    s.ball(0.17, 0.17, 0.2, '#5a3a2a', { at: [0, 0.78, 0.52] }, 14);
    s.ball(0.12, 0.08, 0.08, '#e8b8a0', { at: [0, 0.7, 0.68] }, 10);
    for (const x of [-0.05, 0.05]) s.ball(0.015, 0.02, 0.01, IRON, { at: [x, 0.71, 0.76] }, 6);
    for (const side of [-1, 1]) {
      s.ball(0.022, 0.025, 0.02, IRON, { at: [side * 0.1, 0.87, 0.66] }, 6);
      s.ring(0.12, 0.025, CREAM, { at: [side * 0.18, 0.92, 0.5], rot: [0, 0, side > 0 ? 0 : Math.PI / 2] }, Math.PI / 2);
      s.ball(0.07, 0.04, 0.03, '#5a3a2a', { at: [side * 0.18, 0.86, 0.48] }, 8);
    }
    s.ball(0.2, 0.06, 0.22, LEATHER, { at: [0, 0.92, 0] }, 12).ball(0.12, 0.1, 0.04, LEATHER, { at: [0, 0.97, -0.18], rot: [0.3, 0, 0] }, 10);
    s.tube(0.02, 0.01, 0.3, '#5a3a2a', { at: [0, 0.75, -0.5], rot: [-2.4, 0, 0] }, 6);
  },
  lassoPost(s) {
    // 木樁頂上轉著一圈大大的套索，樁腳下盤著一捆繩子，掛著一個小鈴鐺
    s.box(0.5, 0.06, 0.5, DARK, {}, 0.02).box(0.14, 0.9, 0.14, WOOD, { at: [0, 0.06, 0] }, 0.02);
    s.tube(0.001, 0.1, 0.08, WOOD, { at: [0, 0.96, 0], rot: [0, Math.PI / 4, 0] }, 4);
    s.ring(0.32, 0.022, ROPE, { at: [0, 1.15, 0], rot: [Math.PI / 2 - 0.2, 0, 0] });
    s.tube(0.018, 0.018, 0.35, ROPE, { at: [0, 0.82, 0.05], rot: [0.5, 0, 0] }, 6);
    for (let k = 0; k < 4; k++) s.ring(0.18 - k * 0.012, 0.025, ROPE, { at: [0.05, 0.1 + k * 0.04, 0.05], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.004, 0.004, 0.1, IRON, { at: [0.08, 0.62, 0] }, 4).tube(0.02, 0.045, 0.07, GOLD, { at: [0.08, 0.55, 0] }, 10);
  },

  wantedPoster(s) {
    // 舊舊的懸賞海報：黑色標題列、一隻戴牛仔帽的貓、下面幾顆星星，四角釘著釘子
    s.box(0.7, 0.9, 0.02, '#f0dcae', {}, 0.01);
    s.box(0.56, 0.1, 0.01, LEATHER2, { at: [0, 0.75, 0.015] }, 0);
    for (let i = 0; i < 6; i++) s.box(0.05, 0.06, 0.012, CREAM, { at: [-0.2 + i * 0.08, 0.77, 0.018] }, 0);
    s.ball(0.15, 0.13, 0.02, '#e8a060', { at: [0, 0.45, 0.02] }, 14);
    for (const side of [-1, 1]) s.tube(0.001, 0.06, 0.08, '#e8a060', { at: [side * 0.1, 0.55, 0.02], rot: [Math.PI / 2, 0, side * -0.3] }, 3);
    for (const side of [-1, 1]) s.ball(0.018, 0.022, 0.01, LEATHER2, { at: [side * 0.055, 0.47, 0.04] }, 6);
    s.ball(0.015, 0.01, 0.01, PINK, { at: [0, 0.43, 0.04] }, 6);
    s.put(hat(0.15, DARK), { at: [0, 0.57, 0.03], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.3] });
    for (let i = 0; i < 3; i++) s.put(star(0.04, 0.01, RED), { at: [-0.1 + i * 0.1, 0.18, 0.02] });
    for (const [x, y] of [[-0.3, 0.84], [0.3, 0.84], [-0.3, 0.05], [0.3, 0.05]] as const) s.ball(0.015, 0.015, 0.015, IRON, { at: [x, y, 0.02] }, 6);
  },
  sheriffBadge(s) {
    // 圓木牌上一枚大大的警長星星徽章，外面一圈金邊
    s.tube(0.3, 0.3, 0.04, WOOD, { at: [0, 0.3, 0], rot: [Math.PI / 2, 0, 0] }, 24);
    s.ring(0.25, 0.02, GOLD, { at: [0, 0.3, 0.03] });
    s.put(star(0.2, 0.025, GOLD), { at: [0, 0.3, 0.04] });
    for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + (i * Math.PI * 2) / 5; s.ball(0.025, 0.025, 0.025, GOLD, { at: [Math.cos(a) * 0.2, 0.3 + Math.sin(a) * 0.2, 0.05] }, 8); }
    s.tube(0.05, 0.05, 0.02, '#e8a830', { at: [0, 0.3, 0.07], rot: [Math.PI / 2, 0, 0] }, 14);
  },
  hatRack(s) {
    // 牆上一條木板和三根木釘：掛著一頂牛仔帽、一捆套索和一條紅色領巾
    s.box(1.0, 0.1, 0.04, DARK, { at: [0, 0.35, 0] }, 0.02);
    for (const x of [-0.32, 0, 0.32]) s.tube(0.018, 0.018, 0.12, WOOD, { at: [x, 0.4, 0.02], rot: [Math.PI / 2 - 0.3, 0, 0] }, 6);
    s.put(hat(0.17, TAN), { at: [-0.32, 0.32, 0.08], rot: [Math.PI / 2 - 0.2, 0, 0] });
    s.ring(0.12, 0.018, ROPE, { at: [0, 0.3, 0.06] }).ring(0.1, 0.016, ROPE, { at: [0.01, 0.29, 0.07] });
    s.tube(0.001, 0.14, 0.02, RED, { at: [0.32, 0.26, 0.04], rot: [Math.PI / 2, 0, Math.PI], scale: [1, 1, 1.3] }, 3);
    for (const [x, y] of [[0.29, 0.22], [0.35, 0.2], [0.31, 0.15]] as const) s.ball(0.01, 0.01, 0.005, CREAM, { at: [x, y, 0.06] }, 5);
  },

  cowboyHat(s) {
    // 一頂放在吧台上的棕色牛仔帽
    s.put(hat(0.12, LEATHER));
  },
  boot(s) {
    // 一隻高筒牛仔靴，鞋跟後面有銀色馬刺
    s.box(0.16, 0.05, 0.07, LEATHER2, {}, 0.02).ball(0.04, 0.03, 0.035, LEATHER2, { at: [0.07, 0.03, 0] }, 8);
    s.box(0.04, 0.03, 0.06, IRON, { at: [-0.06, 0, 0] }, 0.005);
    s.tube(0.04, 0.035, 0.16, LEATHER, { at: [-0.03, 0.04, 0] }, 12);
    for (const y of [0.1, 0.15]) s.ring(0.04, 0.004, GOLD, { at: [-0.03, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.ring(0.02, 0.004, '#c0c6d0', { at: [-0.1, 0.04, 0] }).tube(0.003, 0.003, 0.04, '#c0c6d0', { at: [-0.08, 0.04, 0], rot: [0, 0, Math.PI / 2] }, 4);
  },
  miniCactus(s) {
    // 小陶盆裡的小仙人掌，舉著兩隻手，頭上開一朵粉紅花
    s.tube(0.05, 0.04, 0.06, CLAY, {}, 12);
    s.tube(0.03, 0.032, 0.12, CACTUS, { at: [0, 0.06, 0] }, 10).ball(0.03, 0.03, 0.03, CACTUS, { at: [0, 0.18, 0] }, 10);
    for (const side of [-1, 1]) s.tube(0.014, 0.014, 0.05, CACTUS, { at: [side * 0.085, 0.11, 0] }, 6).tube(0.014, 0.014, 0.05, CACTUS, { at: [side * 0.035, 0.11, 0], rot: [0, 0, -side * Math.PI / 2] }, 6);
    s.ball(0.018, 0.012, 0.018, PINK, { at: [0, 0.21, 0] }, 8);
  },
};
