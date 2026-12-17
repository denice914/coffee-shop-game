// 第三十二套家具：極地企鵝。冰山、浮冰、企鵝、北極熊、海豹和極光，每件外形都不同。
import type { PolarKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const ICE = '#bfe9ff';
const ICE2 = '#8fd3f5';
const SNOW = '#f4fbff';
const SEA = '#2f7fe0';
const NAVY = '#1f2f5a';
const INK = '#262b3d';
const BEAK = '#ff9a2e';
const RED = '#ff5a5a';
const MINT = '#5ff0b0';
const VIOLET = '#b27bff';
const GREY = '#9aa6b8';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 一隻站著的小企鵝，面向 +x */
function penguin(size = 1, scarf = RED): Shape {
  const p = new Shape().ball(0.16 * size, 0.24 * size, 0.15 * size, INK, { at: [0, 0.24 * size, 0] }, 14);
  p.ball(0.06 * size, 0.18 * size, 0.11 * size, WHITE, { at: [0.11 * size, 0.22 * size, 0] }, 12);
  p.ball(0.12 * size, 0.12 * size, 0.12 * size, INK, { at: [0.02 * size, 0.5 * size, 0] }, 12);
  for (const z of [-1, 1]) {
    p.ball(0.02 * size, 0.025 * size, 0.02 * size, WHITE, { at: [0.11 * size, 0.53 * size, z * 0.045 * size] }, 6);
    p.ball(0.04 * size, 0.12 * size, 0.025 * size, INK, { at: [0, 0.26 * size, z * 0.15 * size], rot: [z * 0.3, 0, 0] }, 8);
    p.ball(0.06 * size, 0.02 * size, 0.04 * size, BEAK, { at: [0.06 * size, 0.01 * size, z * 0.06 * size] }, 6);
  }
  p.tube(0.001, 0.035 * size, 0.07 * size, BEAK, { at: [0.17 * size, 0.48 * size, 0], rot: [0, 0, -HALF] }, 6);
  p.tube(0.11 * size, 0.12 * size, 0.04 * size, scarf, { at: [0.01 * size, 0.38 * size, 0] }, 12);
  return p;
}

/** 一塊不規則的冰塊 */
function berg(s: Shape, w: number, h: number, d: number, at: [number, number, number], turn: number, color = ICE): void {
  s.box(w, h, d, color, { at, rot: [0, turn, 0] }, Math.min(w, h, d) * 0.15);
  s.box(w * 0.6, h * 0.35, d * 0.7, SNOW, { at: [at[0] + 0.02, at[1] + h - 0.02, at[2]], rot: [0.15, turn + 0.4, 0.1] }, 0.03);
}

/** 一條魚，頭朝 +x */
function fish(size: number, color: string): Shape {
  return new Shape()
    .ball(0.12 * size, 0.06 * size, 0.035 * size, color, {}, 10)
    .tube(0.001, 0.06 * size, 0.06 * size, color, { at: [-0.14 * size, 0, 0], rot: [0, 0, HALF], scale: [1, 1, 0.4] }, 4)
    .ball(0.012 * size, 0.012 * size, 0.01 * size, INK, { at: [0.07 * size, 0.015 * size, 0.03 * size] }, 6);
}

// ---------- 座位 ----------

const PENGUIN_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'oval', stool: 'round', arm: 'balls' },
  rug: [ICE, SNOW], frame: INK, cushion: WHITE, arm: INK, top: SNOW, edge: SEA, leg: INK, stool: BEAK,
  back(s) {
    // 一隻好大的企鵝站在沙發後面，張開翅膀抱住大家
    s.ball(0.32, 0.75, 0.75, INK, { at: [-0.55, 0.85, 0] }, 18);
    s.ball(0.2, 0.6, 0.55, WHITE, { at: [-0.4, 0.8, 0] }, 16);
    s.ball(0.25, 0.28, 0.32, INK, { at: [-0.5, 1.6, 0] }, 14);
    for (const z of [-1, 1]) {
      s.ball(0.04, 0.05, 0.04, WHITE, { at: [-0.3, 1.66, z * 0.12] }, 8).ball(0.025, 0.03, 0.025, INK, { at: [-0.27, 1.66, z * 0.12] }, 6);
      s.ball(0.1, 0.45, 0.08, INK, { at: [-0.45, 0.95, z * 0.8], rot: [z * 0.6, 0, 0] }, 10);
      s.ball(0.05, 0.03, 0.05, '#ff9fb0', { at: [-0.28, 1.56, z * 0.2] }, 6);
    }
    s.tube(0.001, 0.07, 0.14, BEAK, { at: [-0.25, 1.58, 0], rot: [0, 0, -HALF] }, 8);
  },
  center: () => new Shape().put(penguin(0.25), {}),
};

const BERG_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'cube', arm: 'slab' },
  rug: [SEA, ICE], frame: ICE2, cushion: SNOW, arm: ICE, top: ICE, edge: WHITE, leg: ICE2, stool: ICE,
  back(s) {
    // 高高低低的尖冰山排成靠背，頂上積著雪
    const peaks: [number, number, number][] = [[-0.62, 1.1, 0.35], [-0.25, 1.6, 0.42], [0.15, 1.3, 0.38], [0.55, 0.95, 0.32]];
    for (const [z, h, r] of peaks) {
      s.tube(0.001, r, h, [ICE, ICE2][Math.round(h * 10) % 2]!, { at: [-0.5, 0.25, z] }, 5);
      s.tube(0.001, r * 0.4, h * 0.25, SNOW, { at: [-0.5, 0.25 + h * 0.76, z] }, 5);
    }
    s.box(0.25, 0.3, 1.7, ICE2, { at: [-0.5, 0.2, 0] }, 0.06);
  },
  center: () => new Shape().tube(0.001, 0.06, 0.14, ICE, {}, 5).tube(0.001, 0.025, 0.04, SNOW, { at: [0, 0.1, 0] }, 5),
};

const FLOE_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'drum' },
  rug: [SEA, ICE], top: ICE, edge: WHITE, leg: ICE2,
  chair(s) {
    // 一大塊方冰塊當座位，後面兩片斜斜的冰板當椅背
    berg(s, 0.5, 0.42, 0.5, [0, 0, 0], 0.1);
    s.box(0.5, 0.05, 0.5, '#e6f6ff', { at: [0, 0.42, 0] }, 0.03);
    s.box(0.14, 0.75, 0.42, ICE2, { at: [-0.22, 0.42, -0.1], rot: [0.1, 0, 0.12] }, 0.04);
    s.box(0.12, 0.6, 0.3, ICE, { at: [-0.2, 0.42, 0.2], rot: [-0.15, 0, 0.08] }, 0.04);
    s.tube(0.001, 0.08, 0.14, SNOW, { at: [-0.27, 1.16, -0.08] }, 5);
  },
  center: () => new Shape().put(fish(0.6, '#ff9f6b'), { at: [0, 0.03, 0] }),
};

const BEAR_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [ICE2, SNOW], top: SNOW, edge: SEA, leg: WHITE,
  chair(s) {
    // 圓圓的北極熊臉當椅背，兩隻熊掌當前腳
    s.tube(0.25, 0.27, 0.42, WHITE, {}, 18).ball(0.26, 0.07, 0.26, '#eaf4ff', { at: [0, 0.42, 0] }, 16);
    for (const z of [-0.14, 0.14]) s.ball(0.12, 0.08, 0.1, WHITE, { at: [0.2, 0.04, z] }, 10).ball(0.03, 0.02, 0.03, '#d8c0c8', { at: [0.3, 0.06, z] }, 6);
    s.ball(0.12, 0.38, 0.38, WHITE, { at: [-0.25, 0.95, 0] }, 18);
    for (const z of [-1, 1]) {
      s.ball(0.08, 0.1, 0.1, WHITE, { at: [-0.27, 1.27, z * 0.27] }, 10).ball(0.04, 0.06, 0.06, '#ffc8d4', { at: [-0.2, 1.27, z * 0.27] }, 8);
      s.ball(0.02, 0.035, 0.03, INK, { at: [-0.13, 1.02, z * 0.12] }, 6);
      s.ball(0.02, 0.04, 0.05, '#ffb3c4', { at: [-0.13, 0.9, z * 0.2] }, 6);
    }
    s.ball(0.08, 0.07, 0.1, '#f1f6ff', { at: [-0.13, 0.86, 0] }, 10).ball(0.03, 0.025, 0.04, INK, { at: [-0.06, 0.9, 0] }, 6);
  },
  center: () => new Shape().tube(0.05, 0.04, 0.08, SEA, {}, 12).ball(0.045, 0.03, 0.045, SNOW, { at: [0, 0.08, 0] }, 10),
};

// ---------- 全部 23 件 ----------

export const POLAR_MODELS: Record<PolarKind, Build> = {
  penguinSeat: (s) => seatSet(s, PENGUIN_SEAT),
  bergSeat: (s) => seatSet(s, BERG_SEAT),
  floeDining: (s) => diningSet(s, FLOE_DINING),
  bearDining: (s) => diningSet(s, BEAR_DINING),

  auroraRug(s) {
    // 深藍色夜空地毯上，三條綠和紫的極光彎彎流過
    s.box(2.3, 0.02, 1.6, NAVY, {}, 0.02);
    [MINT, VIOLET, '#7fd8ff'].forEach((c, band) => {
      for (let i = 0; i < 14; i++) {
        const x = -1.05 + i * 0.162;
        s.box(0.17, 0.024 + band * 0.002, 0.14, c, { at: [x, 0, -0.45 + band * 0.4 + Math.sin(i * 0.7 + band) * 0.15], rot: [0, Math.cos(i * 0.7 + band) * 0.4, 0] }, 0.01);
      }
    });
    for (let i = 0; i < 10; i++) s.ball(0.02, 0.01, 0.02, WHITE, { at: [-1 + ((i * 37) % 20) / 10, 0.03, -0.7 + ((i * 13) % 14) / 10] }, 4);
  },
  floeRug(s) {
    // 藍色海面上漂著好幾塊不規則的白色浮冰
    disc(s, 1.05, 0.85, SEA, 0, 0, 0.02);
    const floes: [number, number, number, number][] = [[-0.45, -0.25, 0.35, 5], [0.35, -0.3, 0.3, 6], [0.05, 0.35, 0.4, 7], [-0.55, 0.35, 0.2, 5], [0.65, 0.3, 0.18, 6]];
    for (const [x, z, r, n] of floes) s.tube(r, r * 1.05, 0.04, SNOW, { at: [x, 0, z], rot: [0, x * 3, 0] }, n).tube(r * 0.8, r * 0.8, 0.045, ICE, { at: [x, 0, z], rot: [0, x * 3 + 0.3, 0] }, n);
    s.put(penguin(0.35), { at: [0.05, 0.04, 0.35] });
  },

  crystalPlant(s, glow) {
    // 冰做的花盆裡長出一叢尖尖的冰晶，尖端微微發光
    s.tube(0.25, 0.2, 0.32, ICE2, {}, 8).tube(0.27, 0.27, 0.05, SNOW, { at: [0, 0.3, 0] }, 8);
    const spikes: [number, number, number, number][] = [[0, 1.1, 0, 0], [0.12, 0.8, 0.05, 0.35], [-0.12, 0.85, -0.04, -0.3], [0.03, 0.7, -0.14, 0.1], [-0.05, 0.65, 0.14, -0.1]];
    for (const [x, h, z, tilt] of spikes) {
      s.tube(0.001, 0.07, h, [ICE, ICE2, '#d8f2ff'][Math.round(h * 10) % 3]!, { at: [x, 0.33, z], rot: [z * 2, 0, -tilt] }, 6);
      glow.ball(0.025, 0.025, 0.025, '#e4f8ff', { at: [x + Math.sin(tilt) * h * 0.95, 0.33 + Math.cos(tilt) * h * 0.95, z + z * 2 * h * 0.5] }, 6);
    }
  },
  kelpBucket(s) {
    // 藍色鐵桶裡冒出捲捲的海帶，還有一條魚從裡面探頭
    s.tube(0.25, 0.22, 0.45, SEA, {}, 16).ring(0.25, 0.02, WHITE, { at: [0, 0.45, 0], rot: FLAT }).ring(0.235, 0.015, WHITE, { at: [0, 0.15, 0], rot: FLAT });
    for (const [x, z, h] of [[0, 0, 1.3], [-0.1, 0.08, 1.0], [0.11, -0.06, 1.1], [0.05, 0.12, 0.85]] as const) {
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        s.ball(0.05 - t * 0.02, 0.09, 0.03, ['#2fae6a', '#4fd08a'][i % 2]!, { at: [x + Math.sin(i * 1.3 + x * 10) * 0.06, 0.45 + t * (h - 0.45), z], rot: [0, x * 10, Math.sin(i * 1.3) * 0.5] }, 6);
      }
    }
    s.put(fish(1, '#ffb36b'), { at: [0.2, 0.55, 0.1], rot: [0, -0.4, 0.6] });
  },

  auroraLamp(s, glow) {
    // 細桿上掛著三條彎彎的極光緞帶，綠、紫、藍輪流發光
    s.tube(0.24, 0.27, 0.06, NAVY, {}, 16).tube(0.02, 0.02, 1.7, GREY, { at: [0, 0.06, 0] }, 6);
    s.box(0.7, 0.03, 0.03, GREY, { at: [0, 1.74, 0] }, 0.01);
    [MINT, VIOLET, '#7fd8ff'].forEach((c, k) => {
      const x = -0.28 + k * 0.28;
      for (let i = 0; i < 7; i++) s.box(0.08, 0.12, 0.015, c, { at: [x + Math.sin(i * 0.9 + k) * 0.05, 1.62 - i * 0.12, 0], rot: [0, 0, Math.cos(i * 0.9 + k) * 0.3] }, 0.005);
      glow.ball(0.05, 0.05, 0.05, WHITE, { at: [x, 1.66, 0.03] }, 8);
    });
  },
  sealLamp(s, glow) {
    // 坐在冰台上的灰色小海豹，鼻尖頂著一顆會發光的球
    berg(s, 0.6, 0.35, 0.5, [0, 0, 0], 0.2);
    s.ball(0.2, 0.32, 0.18, GREY, { at: [0, 0.65, 0], rot: [0, 0, -0.25] }, 14);
    s.ball(0.14, 0.13, 0.13, GREY, { at: [0.12, 1.0, 0] }, 12);
    for (const z of [-1, 1]) {
      s.ball(0.02, 0.025, 0.02, INK, { at: [0.22, 1.04, z * 0.06] }, 6);
      s.ball(0.12, 0.04, 0.06, GREY, { at: [0.1, 0.6, z * 0.17], rot: [z * 0.6, 0, -0.5] }, 8);
    }
    s.ball(0.05, 0.035, 0.05, '#c8d0dc', { at: [0.24, 0.97, 0] }, 8).ball(0.02, 0.015, 0.02, INK, { at: [0.28, 0.99, 0] }, 6);
    s.ball(0.15, 0.04, 0.08, GREY, { at: [-0.2, 0.4, 0], rot: [0, 0, 0.3] }, 8);
    glow.ball(0.18, 0.18, 0.18, '#ffe9a8', { at: [0.22, 1.3, 0] }, 16);
    for (let i = 0; i < 3; i++) s.ring(0.181, 0.012, [RED, SEA, BEAK][i]!, { at: [0.22, 1.3, 0], rot: [0, (i * Math.PI) / 3, 0] });
  },

  bergShelf(s, _glow, deco) {
    // 三層冰板架，冰柱一根根撐著，頂上一座小冰山
    for (const y of [0.15, 0.65, 1.15]) s.box(1.3, 0.08, 0.55, ICE, { at: [0, y, 0] }, 0.03);
    for (const x of [-0.58, 0.58]) for (const z of [-0.2, 0.2]) s.tube(0.05, 0.06, 1.15, ICE2, { at: [x, 0.15, z] }, 6);
    for (const y of [0.15, 0.65, 1.15]) for (let i = 0; i < 6; i++) s.tube(0.02, 0.001, 0.08 + (i % 3) * 0.04, '#d8f2ff', { at: [-0.5 + i * 0.2, y - 0.1 - (i % 3) * 0.04, 0.26] }, 5);
    s.tube(0.001, 0.4, 0.6, ICE2, { at: [0, 1.23, -0.05] }, 5).tube(0.001, 0.15, 0.22, SNOW, { at: [0, 1.62, -0.05] }, 5);
    deco.put(penguin(0.45, SEA), { at: [-0.35, 1.23, 0.1] }).put(penguin(0.4, BEAK), { at: [0.4, 1.23, 0.1] });
  },
  shipShelf(s, _glow, deco) {
    // 紅色破冰船的船頭當貨架：甲板兩層，船首尖尖的，前面還劈開一塊冰
    s.box(1.2, 0.55, 0.62, RED, {}, 0.06);
    s.tube(0.001, 0.31, 0.45, RED, { at: [0.6, 0, 0], rot: [0, 0, -HALF], scale: [1, 1, 1] }, 4);
    s.box(1.2, 0.1, 0.64, NAVY, {}, 0.03).box(1.22, 0.05, 0.66, WHITE, { at: [0, 0.55, 0] }, 0.02);
    for (let i = 0; i < 4; i++) s.tube(0.05, 0.05, 0.02, ICE, { at: [-0.4 + i * 0.25, 0.3, 0.31], rot: FLAT }, 14).ring(0.05, 0.012, WHITE, { at: [-0.4 + i * 0.25, 0.3, 0.33] });
    s.box(0.8, 0.55, 0.22, WHITE, { at: [-0.1, 0.6, -0.2] }, 0.04).box(0.82, 0.05, 0.26, SEA, { at: [-0.1, 1.15, -0.2] }, 0.02);
    for (let i = 0; i < 3; i++) s.box(0.12, 0.1, 0.02, '#a8d8ff', { at: [-0.32 + i * 0.22, 0.85, -0.085] }, 0.01);
    s.tube(0.08, 0.09, 0.35, BEAK, { at: [-0.3, 1.2, -0.2] }, 12).tube(0.09, 0.09, 0.06, INK, { at: [-0.3, 1.5, -0.2] }, 12);
    berg(s, 0.25, 0.15, 0.3, [0.9, 0, 0.2], 0.4);
    deco.box(0.5, 0.1, 0.3, '#ffb36b', { at: [0.05, 0.6, 0.12] }, 0.02).put(fish(0.8, '#9fd8ff'), { at: [0.05, 0.75, 0.14] });
  },

  sealBounce(s) {
    // 圓滾滾的小海豹趴在彈簧上，鼻子頂著一顆條紋球
    for (let i = 0; i < 6; i++) s.ring(0.18, 0.025, GREY, { at: [0, 0.08 + i * 0.07, 0], rot: FLAT });
    s.tube(0.3, 0.32, 0.08, SEA, {}, 18);
    s.ball(0.38, 0.22, 0.22, '#b5bfcc', { at: [0, 0.6, 0] }, 16);
    s.ball(0.16, 0.15, 0.15, '#b5bfcc', { at: [0.35, 0.72, 0] }, 12);
    for (const z of [-1, 1]) s.ball(0.02, 0.025, 0.02, INK, { at: [0.47, 0.78, z * 0.06] }, 6).ball(0.12, 0.03, 0.06, GREY, { at: [0.15, 0.45, z * 0.2], rot: [z * 0.4, 0, -0.3] }, 8);
    s.ball(0.15, 0.05, 0.1, GREY, { at: [-0.4, 0.55, 0], rot: [0, 0, -0.3] }, 8);
    for (let i = 0; i < 4; i++) s.ball(0.12, 0.12, 0.12, [RED, WHITE, SEA, BEAK][i]!, { at: [0.5, 0.98, 0], rot: [0, (i * Math.PI) / 2, 0], scale: [1, 1, 0.3 + (i % 2) * 0.7] }, 12);
  },
  bergSlide(s) {
    // 一座大冰山，背面鑿出階梯，正面滑下去的冰滑道，頂上插一面小旗
    s.tube(0.001, 0.85, 1.6, ICE, { at: [-0.25, 0, 0] }, 6).tube(0.001, 0.4, 0.5, SNOW, { at: [-0.25, 1.15, 0] }, 6);
    s.box(0.5, 0.1, 0.5, ICE2, { at: [-0.25, 1.1, 0] }, 0.04);
    for (let i = 0; i < 5; i++) s.box(0.22, 0.06, 0.45, SNOW, { at: [-0.85 + i * 0.1, i * 0.22, 0] }, 0.02);
    for (let i = 0; i < 8; i++) s.box(0.24, 0.05, 0.5, ICE2, { at: [0.15 + i * 0.12, 1.05 - i * 0.14, 0], rot: [0, 0, 0.85] }, 0.02);
    for (const z of [-0.27, 0.27]) for (let i = 0; i < 8; i++) s.box(0.24, 0.12, 0.04, WHITE, { at: [0.15 + i * 0.12, 1.06 - i * 0.14, z], rot: [0, 0, 0.85] }, 0.02);
    s.tube(0.01, 0.01, 0.45, GREY, { at: [-0.25, 1.6, 0] }, 4).box(0.25, 0.15, 0.01, RED, { at: [-0.12, 1.85, 0] }, 0.01);
    s.put(penguin(0.7), { at: [1.0, 0, 0.25], rot: [0, 0.4, 0] });
  },

  auroraWindow(s, glow) {
    // 圓頂窗框裡是夜空：極光彎彎飄著，下面一排雪山
    s.box(0.95, 0.9, 0.05, WHITE, {}, 0.04).tube(0.475, 0.475, 0.05, WHITE, { at: [0, 0.9, 0], rot: FLAT }, 24, );
    s.box(0.85, 0.85, 0.03, NAVY, { at: [0, 0.03, 0.03] }, 0.02).tube(0.425, 0.425, 0.03, NAVY, { at: [0, 0.88, 0.03], rot: FLAT }, 24);
    [MINT, VIOLET].forEach((c, k) => {
      for (let i = 0; i < 8; i++) s.box(0.11, 0.07, 0.01, c, { at: [-0.36 + i * 0.1, 0.85 - k * 0.2 + Math.sin(i * 0.8 + k) * 0.08, 0.06], rot: [0, 0, Math.cos(i * 0.8 + k) * 0.6] }, 0.01);
    });
    for (const [x, h] of [[-0.25, 0.35], [0.05, 0.45], [0.3, 0.3]] as const) s.tube(0.001, 0.18, h, SNOW, { at: [x, 0.05, 0.05], scale: [1, 1, 0.15] }, 4);
    s.box(1.0, 0.06, 0.12, WHITE, { at: [0, 0, 0.06] }, 0.02);
    for (const [x, y] of [[-0.25, 1.1], [0.2, 1.2], [0.3, 0.95], [-0.05, 1.25]] as const) glow.ball(0.015, 0.015, 0.01, WHITE, { at: [x, y, 0.05] }, 4);
  },
  penguinLedge(s) {
    // 一條冰藍色的小壁架，上面站著三隻大小不一的企鵝
    s.box(1.0, 0.06, 0.2, ICE2, { at: [0, 0.2, 0.1] }, 0.02);
    for (let i = 0; i < 6; i++) s.tube(0.02, 0.001, 0.06 + (i % 2) * 0.05, '#d8f2ff', { at: [-0.4 + i * 0.16, 0.14 - (i % 2) * 0.05, 0.18] }, 5);
    [[-0.3, 0.55, RED], [0, 0.75, SEA], [0.3, 0.45, MINT]].forEach(([x, size, c]) => s.put(penguin(size as number, c as string), { at: [x as number, 0.26, 0.1], rot: [0, -HALF, 0] }));
  },
  expeditionMap(s) {
    // 牛皮紙地圖：藍海、白色大陸，插著紅旗，下面還有一個指南針
    s.box(1.0, 0.7, 0.03, '#e8d2a0', {}, 0.02).box(0.9, 0.6, 0.02, '#9fd0ff', { at: [0, 0.05, 0.02] }, 0.01);
    s.ball(0.22, 0.16, 0.015, SNOW, { at: [-0.12, 0.4, 0.035] }, 7).ball(0.12, 0.1, 0.015, SNOW, { at: [0.18, 0.28, 0.035] }, 6);
    s.tube(0.006, 0.006, 0.12, INK, { at: [-0.1, 0.4, 0.05] }, 4).box(0.07, 0.045, 0.005, RED, { at: [-0.065, 0.48, 0.05] }, 0);
    for (let i = 0; i < 5; i++) s.ball(0.008, 0.008, 0.005, RED, { at: [0.12 - i * 0.05, 0.18 + i * 0.045, 0.04] }, 4);
    s.tube(0.07, 0.07, 0.02, '#c98f45', { at: [0.32, 0.13, 0.03], rot: FLAT }, 16).tube(0.055, 0.055, 0.022, WHITE, { at: [0.32, 0.13, 0.035], rot: FLAT }, 16);
    s.tube(0.001, 0.015, 0.05, RED, { at: [0.32, 0.13, 0.06] }, 4);
  },

  penguinCup(s) {
    // 企鵝造型的馬克杯：黑杯身白肚子，杯口長出兩隻小翅膀當把手
    s.tube(0.1, 0.09, 0.2, INK, {}, 16).ball(0.06, 0.08, 0.02, WHITE, { at: [0, 0.1, 0.085] }, 10);
    for (const x of [-1, 1]) s.ball(0.02, 0.02, 0.01, WHITE, { at: [x * 0.035, 0.17, 0.09] }, 6).ball(0.025, 0.06, 0.02, INK, { at: [x * 0.11, 0.1, 0], rot: [0, 0, x * 0.4] }, 8);
    s.tube(0.001, 0.015, 0.03, BEAK, { at: [0, 0.15, 0.1], rot: [HALF, 0, 0] }, 6);
    s.tube(0.085, 0.085, 0.01, '#8a5a3a', { at: [0, 0.195, 0] }, 14).ball(0.05, 0.02, 0.05, WHITE, { at: [0, 0.2, 0] }, 10);
  },
  fishTins: s => {
    // 三個魚罐頭疊成小塔，最上面那罐打開了，冒出一條小魚
    [[0, 0, SEA], [0.09, 0, RED], [0.045, 0.055, MINT]].forEach(([x, y, c], i) => {
      const at: [number, number, number] = [(x as number) - 0.045, y as number, i === 2 ? 0 : 0.01];
      s.tube(0.05, 0.05, 0.055, c as string, { at }, 14).ring(0.05, 0.006, '#d0d6e0', { at: [at[0], at[1] + 0.055, at[2]], rot: FLAT });
    });
    s.tube(0.04, 0.04, 0.005, '#d0d6e0', { at: [0.03, 0.12, -0.05], rot: [0.8, 0, 0] }, 14);
    s.put(fish(0.45, '#ffb36b'), { at: [0, 0.14, 0], rot: [0, 0, 0.6] });
  },
  shavedIce(s) {
    // 冰山形狀的刨冰：藍碗裡堆成尖山，淋上莓果醬，插一支小旗
    s.tube(0.12, 0.07, 0.07, SEA, {}, 16).tube(0.12, 0.12, 0.01, WHITE, { at: [0, 0.07, 0] }, 16);
    s.tube(0.001, 0.12, 0.2, SNOW, { at: [0, 0.07, 0] }, 7).ball(0.1, 0.05, 0.1, SNOW, { at: [0, 0.09, 0] }, 10);
    s.ball(0.06, 0.04, 0.06, '#ff6f9a', { at: [0, 0.2, 0], scale: [1, 1, 1] }, 8).ball(0.02, 0.02, 0.02, RED, { at: [0.03, 0.24, 0.02] }, 6);
    s.tube(0.003, 0.003, 0.12, GREY, { at: [-0.04, 0.12, 0] }, 4).box(0.05, 0.03, 0.002, MINT, { at: [-0.015, 0.215, 0] }, 0);
  },

  floeBed(s) {
    // 一塊厚厚的浮冰當貓床，冰面鋪藍色毛毯，旁邊插一條小魚玩具
    s.tube(0.42, 0.45, 0.25, ICE, { rot: [0, 0.3, 0] }, 7).tube(0.38, 0.4, 0.04, SNOW, { at: [0, 0.25, 0], rot: [0, 0.5, 0] }, 7);
    s.ball(0.32, 0.06, 0.3, '#9fd0ff', { at: [0, 0.28, 0] }, 14);
    for (let i = 0; i < 4; i++) s.tube(0.03, 0.001, 0.1, '#d8f2ff', { at: [Math.cos(i * 1.6) * 0.44, 0.15, Math.sin(i * 1.6) * 0.44] }, 5);
    s.tube(0.008, 0.008, 0.45, '#c98f45', { at: [-0.35, 0.25, -0.3], rot: [0, 0, 0.3] }, 4).put(fish(0.6, RED), { at: [-0.5, 0.7, -0.3], rot: [0, 0, -1.2] });
  },
  boatKennel(s) {
    // 一艘小木划船，裡面鋪條紋毯子，船尾掛著救生圈
    s.ball(0.55, 0.28, 0.35, '#c98f45', { at: [0, 0.28, 0], scale: [1, 1, 1] }, 18);
    s.box(1.15, 0.2, 0.72, '#c98f45', { at: [0, 0.28, 0] }, 0.08);
    s.ball(0.48, 0.06, 0.28, '#ffe6b0', { at: [0, 0.5, 0] }, 14);
    for (let i = 0; i < 4; i++) s.box(0.12, 0.02, 0.5, i % 2 ? WHITE : SEA, { at: [-0.25 + i * 0.16, 0.53, 0] }, 0.01);
    for (const z of [-0.35, 0.35]) s.box(1.18, 0.06, 0.06, RED, { at: [0, 0.55, z] }, 0.03);
    for (const x of [-0.56, 0.56]) s.box(0.06, 0.06, 0.74, RED, { at: [x, 0.55, 0] }, 0.03);
    s.ring(0.14, 0.04, WHITE, { at: [-0.6, 0.4, 0], rot: [0, HALF, 0] });
    for (let i = 0; i < 4; i++) s.box(0.06, 0.08, 0.06, RED, { at: [-0.6, 0.36 + Math.sin((i * Math.PI) / 2) * 0.14, Math.cos((i * Math.PI) / 2) * 0.14] }, 0.01);
  },

  penguinParade(s, glow, _deco, move) {
    // 圓形冰舞台，中間一座小冰山，五隻企鵝排隊繞著它一直走
    s.tube(1.0, 1.05, 0.18, ICE2, {}, 28).tube(0.98, 0.98, 0.02, SNOW, { at: [0, 0.18, 0] }, 28);
    ring(16, (a) => glow.ball(0.035, 0.035, 0.035, '#e4f8ff', { at: [Math.cos(a) * 1.02, 0.12, Math.sin(a) * 1.02] }, 6));
    s.tube(0.001, 0.45, 1.4, ICE, { at: [0, 0.2, 0] }, 6).tube(0.001, 0.22, 0.6, SNOW, { at: [0, 1.0, 0] }, 6);
    s.tube(0.01, 0.01, 0.4, GREY, { at: [0, 1.5, 0] }, 4).box(0.25, 0.15, 0.01, RED, { at: [0.13, 1.72, 0] }, 0.01);
    ring(5, (a, i) => move.put(penguin(0.95, [RED, SEA, MINT, BEAK, VIOLET][i]!), { at: [Math.cos(a) * 0.72, 0.2, Math.sin(a) * 0.72], rot: [0, -a - HALF, 0] }));
  },
};
