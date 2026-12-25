// 第十九套家具：快樂農場。乾草堆、紅穀倉、拖拉機、牛奶桶、玉米、風車和小豬，每件外形都不同。
import type { FarmKind } from '../furniture.ts';
import { WHITE, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { spin } from './stirring.ts';

const HAY = '#f2cf5a';
const BARN = '#c8393a';
const WOOD = '#b07a45';
const DARKWOOD = '#7a4a2a';
const GRASS = '#7cc65a';
const SOIL = '#8a5a3a';
const TIN = '#c8ced8';
const INK = '#2a2a33';
const PINK = '#ffb0c0';
const GREEN = '#3fae5a';
const ORANGE = '#ff8a2a';

/** 一捆乾草：方塊加上兩條綁繩和一點亂翹的草 */
function bale(s: Shape, w: number, h: number, d: number, at: [number, number, number]): void {
  s.box(w, h, d, HAY, { at }, 0.05);
  for (const t of [-0.25, 0.25]) s.box(w + 0.01, h + 0.01, 0.025, '#c89a3a', { at: [at[0], at[1] - 0.005, at[2] + t * d] }, 0.01);
  for (let i = 0; i < 4; i++) s.box(0.015, 0.08, 0.015, '#e8bf4a', { at: [at[0] - w / 3 + i * (w / 4.5), at[1] + h - 0.02, at[2] + ((i * 3) % 5 - 2) * 0.05], rot: [0.3 * ((i % 2) * 2 - 1), 0, 0.3] }, 0);
}

// ---------- 座位 ----------

const HAY_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'trestle', stool: 'cube', arm: 'slab' },
  rug: [GRASS, HAY], frame: WOOD, cushion: '#e85a5a', arm: HAY, top: WOOD, edge: DARKWOOD, leg: DARKWOOD, stool: HAY,
  back(s) {
    // 疊成小山的乾草捆當靠背，旁邊插著一把木柄乾草叉
    bale(s, 0.4, 0.45, 0.8, [-0.45, 0.1, -0.42]);
    bale(s, 0.4, 0.45, 0.8, [-0.45, 0.1, 0.42]);
    bale(s, 0.38, 0.42, 0.8, [-0.47, 0.55, 0]);
    s.tube(0.02, 0.02, 1.4, WOOD, { at: [-0.3, 0.1, 0.82], rot: [0, 0, 0.15] }, 6);
    for (const dz of [-0.06, 0, 0.06]) s.tube(0.008, 0.008, 0.22, TIN, { at: [-0.5, 1.42, 0.82 + dz], rot: [0, 0, 0.15] }, 4);
    s.box(0.02, 0.02, 0.16, TIN, { at: [-0.49, 1.42, 0.82] }, 0);
  },
  center: () => new Shape().tube(0.05, 0.04, 0.08, TIN, {}, 10).ball(0.04, 0.05, 0.04, '#ffd23f', { at: [-0.01, 0.12, 0] }, 8).ball(0.035, 0.045, 0.035, WHITE, { at: [0.03, 0.11, 0.02] }, 8),
};

const BARN_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'four', stool: 'round', arm: 'rail' },
  rug: [BARN, WHITE], frame: BARN, cushion: HAY, arm: WHITE, top: WHITE, edge: BARN, leg: WHITE, stool: BARN,
  back(s) {
    // 紅色穀倉的正面：白邊大門上一個 X、尖屋頂、頂樓一扇小窗
    s.box(0.15, 1.1, 1.6, BARN, { at: [-0.45, 0.2, 0] }, 0.02);
    for (const side of [-1, 1]) s.box(0.16, 0.9, 0.9, BARN, { at: [-0.45, 1.28, side * 0.4], rot: [side * -0.8, 0, 0] }, 0.02);
    for (const side of [-1, 1]) s.box(0.17, 0.06, 0.95, WHITE, { at: [-0.45, 1.3 + 0.0, side * 0.42], rot: [side * -0.8, 0, 0] }, 0.01);
    s.box(0.16, 0.7, 0.7, BARN, { at: [-0.44, 0.3, 0] }, 0.01);
    for (const [y, z, h, w] of [[0.3, 0, 0.06, 0.7], [0.95, 0, 0.06, 0.7]] as const) s.box(0.17, h, w, WHITE, { at: [-0.44, y, z] }, 0.01);
    for (const z of [-0.35, 0.35]) s.box(0.17, 0.7, 0.06, WHITE, { at: [-0.44, 0.3, z] }, 0.01);
    for (const side of [-1, 1]) s.box(0.17, 0.92, 0.05, WHITE, { at: [-0.44, 0.17, side * 0.0], rot: [side * 0.78, 0, 0] }, 0.01);
    s.box(0.17, 0.25, 0.25, WHITE, { at: [-0.44, 1.35, 0] }, 0.02).box(0.18, 0.18, 0.18, '#6b3a2a', { at: [-0.44, 1.38, 0] }, 0.01);
  },
  center: () => new Shape().box(0.12, 0.06, 0.08, WOOD, {}, 0.01).ball(0.03, 0.03, 0.03, '#e8394a', { at: [-0.03, 0.08, 0] }, 8).ball(0.03, 0.03, 0.03, GREEN, { at: [0.03, 0.08, 0] }, 8),
};

const TRACTOR_DINING: DiningLook = {
  forms: { rug: 'fringe', table: 'trestle' },
  rug: [HAY, GREEN], top: WOOD, edge: DARKWOOD, leg: DARKWOOD,
  chair(s) {
    // 拖拉機的鐵座椅：彈簧柱撐著有洞洞的鐵盤，後面一個大黑輪子
    s.tube(0.2, 0.22, 0.05, INK, {}, 14).tube(0.04, 0.04, 0.3, TIN, { at: [0, 0.05, 0] }, 8);
    for (let k = 0; k < 4; k++) s.ring(0.07, 0.012, '#888888', { at: [0, 0.1 + k * 0.06, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.26, 0.22, 0.08, '#e8394a', { at: [0, 0.36, 0] }, 18);
    ring(6, (a) => s.tube(0.025, 0.025, 0.09, '#a82a2a', { at: [Math.cos(a) * 0.13, 0.36, Math.sin(a) * 0.13] }, 8));
    s.box(0.06, 0.3, 0.5, '#e8394a', { at: [-0.2, 0.42, 0], rot: [0, 0, 0.1] }, 0.05);
    s.tube(0.34, 0.34, 0.12, INK, { at: [-0.34, 0.62, -0.06], rot: [Math.PI / 2, 0, 0] }, 20);
    s.tube(0.16, 0.16, 0.13, '#ffd23f', { at: [-0.34, 0.62, -0.065], rot: [Math.PI / 2, 0, 0] }, 16);
    ring(10, (a) => s.box(0.08, 0.05, 0.13, '#3a3a44', { at: [-0.34 + Math.cos(a) * 0.35, 0.62 + Math.sin(a) * 0.35 - 0.025, 0], rot: [0, 0, a] }, 0.01));
  },
  center: () => new Shape().ball(0.06, 0.05, 0.05, '#ff4d4d', {}, 10).tube(0.005, 0.005, 0.04, '#7a4a2a', { at: [0, 0.04, 0] }, 4).ball(0.02, 0.01, 0.015, GREEN, { at: [0.015, 0.075, 0] }, 6),
};

const MILK_DINING: DiningLook = {
  forms: { rug: 'round', table: 'drum' },
  rug: [WHITE, INK], top: WHITE, edge: INK, leg: TIN,
  chair(s) {
    // 牛奶桶凳子：鐵桶身、圓肩膀，後面一片黑白乳牛斑的椅背和一對小角
    s.tube(0.22, 0.24, 0.3, TIN, {}, 16).tube(0.15, 0.22, 0.1, TIN, { at: [0, 0.3, 0] }, 16);
    s.tube(0.25, 0.25, 0.06, INK, { at: [0, 0.4, 0] }, 16);
    for (const y of [0.05, 0.25]) s.ring(0.235, 0.012, '#9aa0aa', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.box(0.08, 0.55, 0.5, WHITE, { at: [-0.22, 0.42, 0] }, 0.06);
    for (const [y, z, r] of [[0.7, -0.1, 0.1], [0.55, 0.13, 0.08], [0.85, 0.12, 0.06]] as const) s.ball(0.02, r, r * 1.2, INK, { at: [-0.175, y, z] }, 10);
    for (const side of [-1, 1]) s.tube(0.03, 0.01, 0.12, '#f5e6c8', { at: [-0.22, 0.95, side * 0.2], rot: [side * 0.5, 0, 0] }, 6);
  },
  center: () => new Shape().tube(0.035, 0.04, 0.12, '#f5faff', {}, 10).tube(0.02, 0.02, 0.03, '#3a8ad8', { at: [0, 0.12, 0] }, 8),
};

// ---------- 全部 20 件 ----------

export const FARM_MODELS: Record<FarmKind, Build> = {
  haySeat: (s) => seatSet(s, HAY_SEAT),
  barnSeat: (s) => seatSet(s, BARN_SEAT),
  tractorDining: (s) => diningSet(s, TRACTOR_DINING),
  milkDining: (s) => diningSet(s, MILK_DINING),

  veggieRug(s) {
    // 一壟一壟的泥土田，冒出胡蘿蔔葉子和小菜苗
    s.box(2.4, 0.02, 1.6, GRASS, {}, 0.02);
    for (let row = 0; row < 4; row++) {
      const z = -0.56 + row * 0.37;
      s.box(2.1, 0.035, 0.22, SOIL, { at: [0, 0, z] }, 0.03);
      for (let i = 0; i < 7; i++) {
        const x = -0.9 + i * 0.3;
        if (row % 2) s.ball(0.06, 0.03, 0.05, '#8ad86b', { at: [x, 0.05, z] }, 8);
        else { s.tube(0.03, 0.001, 0.04, ORANGE, { at: [x, 0.03, z] }, 6); for (const r of [-0.4, 0, 0.4]) s.box(0.01, 0.07, 0.01, GREEN, { at: [x, 0.05, z], rot: [r, 0, r] }, 0); }
      }
    }
  },
  cowRug(s) {
    // 圓角的乳牛毯：白底上幾塊黑色大斑
    s.ball(1.1, 0.012, 0.85, WHITE, { at: [0, 0.01, 0] }, 20);
    for (const [x, z, rx, rz] of [[-0.5, -0.3, 0.3, 0.2], [0.3, 0.2, 0.35, 0.25], [0.65, -0.35, 0.15, 0.12], [-0.4, 0.45, 0.18, 0.15], [0.05, -0.5, 0.12, 0.1]] as const) s.ball(rx, 0.014, rz, INK, { at: [x, 0.012, z] }, 12);
  },

  cornPlant(s) {
    // 木桶裡三根玉米株，長長的葉子，掛著黃澄澄的玉米
    s.tube(0.25, 0.22, 0.35, WOOD, {}, 14);
    for (const y of [0.06, 0.28]) s.ring(0.245, 0.015, '#666666', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    for (const [x, z, h] of [[0, 0, 1.6], [-0.1, 0.08, 1.3], [0.1, -0.06, 1.4]] as const) {
      s.tube(0.02, 0.025, h - 0.35, '#5aa04a', { at: [x, 0.35, z] }, 6);
      for (let k = 0; k < 3; k++) s.box(0.04, 0.4, 0.01, '#6bbe5a', { at: [x, 0.6 + k * 0.28, z], rot: [0, k * 2, (k % 2 ? 1 : -1) * 0.7] }, 0);
      s.ball(0.04, 0.12, 0.04, '#ffd23f', { at: [x + 0.04, 0.75 + h * 0.15, z] }, 8).tube(0.001, 0.05, 0.12, '#8ad86b', { at: [x + 0.04, 0.6 + h * 0.15, z] }, 6);
    }
  },
  veggieCrate(s) {
    // 木條箱裝滿高麗菜和胡蘿蔔，邊上一個南瓜
    s.box(0.7, 0.35, 0.45, WOOD, {}, 0.02);
    for (const y of [0.1, 0.24]) s.box(0.72, 0.04, 0.47, DARKWOOD, { at: [0, y, 0] }, 0.01);
    for (const x of [-0.18, 0.12]) s.ball(0.14, 0.13, 0.14, '#8ad86b', { at: [x, 0.42, 0] }, 12);
    for (let i = 0; i < 3; i++) {
      s.put(new Shape().tube(0.001, 0.035, 0.2, ORANGE, {}, 8), { at: [0.28, 0.42, -0.1 + i * 0.1], rot: [Math.PI, 0, 0.2] });
      for (const r of [-0.3, 0.3]) s.box(0.012, 0.15, 0.012, GREEN, { at: [0.28, 0.42, -0.1 + i * 0.1], rot: [r, 0, r] }, 0);
    }
    s.ball(0.15, 0.11, 0.15, ORANGE, { at: [-0.25, 0.11, 0.25] }, 12).tube(0.015, 0.015, 0.06, '#5a7a3a', { at: [-0.25, 0.21, 0.25] }, 5);
  },

  postLantern(s, glow) {
    // 木頭圍籬柱上掛一盞煤油燈，旁邊還有一小段柵欄
    s.box(0.12, 1.5, 0.12, WOOD, {}, 0.02).tube(0.001, 0.1, 0.08, WOOD, { at: [0, 1.5, 0], rot: [0, Math.PI / 4, 0] }, 4);
    s.box(0.3, 0.04, 0.04, DARKWOOD, { at: [0.12, 1.4, 0] }, 0.01);
    for (const y of [0.3, 0.7]) s.box(0.04, 0.08, 0.45, WOOD, { at: [0.03, y, 0.25] }, 0.01);
    s.box(0.08, 0.9, 0.08, WOOD, { at: [0, 0, 0.45] }, 0.01);
    s.tube(0.07, 0.08, 0.04, INK, { at: [0.25, 1.1, 0] }, 12).tube(0.05, 0.05, 0.03, INK, { at: [0.25, 1.33, 0] }, 12);
    glow.ball(0.06, 0.1, 0.06, '#ffcf6a', { at: [0.25, 1.24, 0] }, 10);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) s.tube(0.006, 0.006, 0.2, INK, { at: [0.25 + Math.cos(a) * 0.06, 1.14, Math.sin(a) * 0.06] }, 4);
    s.ring(0.05, 0.008, INK, { at: [0.25, 1.4, 0] }, Math.PI);
  },
  windmillLamp(s, glow) {
    // 白色小風車塔：四片格子扇葉，窗戶在晚上會亮
    s.tube(0.22, 0.3, 1.3, WHITE, {}, 8).tube(0.001, 0.28, 0.35, BARN, { at: [0, 1.3, 0] }, 8);
    s.box(0.18, 0.3, 0.02, '#6b3a2a', { at: [0, 0, 0.27] }, 0.02);
    glow.box(0.12, 0.14, 0.02, '#ffcf6a', { at: [0, 0.75, 0.24] }, 0.01);
    s.tube(0.04, 0.04, 0.15, INK, { at: [0, 1.35, 0.22], rot: [Math.PI / 2, 0, 0] }, 8);
    for (let i = 0; i < 4; i++) {
      const blade = new Shape().box(0.03, 0.6, 0.02, WOOD, { at: [0, 0.04, 0] }, 0);
      blade.box(0.15, 0.5, 0.01, '#f5e6c8', { at: [0.08, 0.12, 0] }, 0);
      for (let k = 0; k < 4; k++) blade.box(0.15, 0.01, 0.015, WOOD, { at: [0.08, 0.15 + k * 0.12, 0] }, 0);
      s.put(blade.stirAll(spin([0, 0, 0], 0.9)), { at: [0, 1.35, 0.37], rot: [0, 0, (i * Math.PI) / 2 + 0.3] });
    }
  },

  eggShelf(s, _glow, deco) {
    // 雞舍造型的木架：尖屋頂、三層，每層側邊的格子裡放著雞蛋
    s.box(1.2, 0.08, 0.6, WOOD, {}, 0.02);
    for (const x of [-0.56, 0.56]) s.box(0.08, 1.45, 0.6, WOOD, { at: [x, 0, 0] }, 0.01);
    s.box(1.2, 1.45, 0.03, '#d89a5a', { at: [0, 0, -0.28] }, 0.01);
    for (const y of [0.6, 1.1]) s.box(1.06, 0.04, 0.56, DARKWOOD, { at: [0, y - 0.04, 0] }, 0.01);
    for (const side of [-1, 1]) s.box(0.75, 0.06, 0.66, BARN, { at: [side * 0.3, 1.58, 0], rot: [0, 0, side * -0.5] }, 0.02);
    for (const [y, x] of [[0.1, -0.42], [0.6, 0.42], [1.1, -0.42]] as const) for (let k = 0; k < 3; k++) s.ball(0.04, 0.05, 0.04, k % 2 ? '#f5e6c8' : WHITE, { at: [x + (k - 1) * 0.06, y + 0.05, 0.1] }, 8);
    deco.box(0.3, 0.12, 0.2, HAY, { at: [0, 0.1, 0] }, 0.02).tube(0.08, 0.08, 0.16, TIN, { at: [0, 0.6, 0] }, 12).ball(0.1, 0.08, 0.1, '#ff4d4d', { at: [0, 1.15, 0] }, 10);
  },
  produceCart(s, _glow, deco) {
    // 木頭手推車：兩個大輪子、斜斜的蔬果格子，頂上一把格子遮陽傘
    for (const z of [-0.36, 0.36]) {
      s.tube(0.28, 0.28, 0.05, DARKWOOD, { at: [0.3, 0.28, z - 0.02], rot: [Math.PI / 2, 0, 0] }, 18);
      ring(6, (a) => s.box(0.03, 0.5, 0.02, WOOD, { at: [0.3, 0.28 - 0.25, z], rot: [0, 0, a] }, 0));
    }
    s.box(1.2, 0.18, 0.62, WOOD, { at: [0, 0.55, 0] }, 0.02).box(1.22, 0.05, 0.64, DARKWOOD, { at: [0, 0.7, 0] }, 0.01);
    for (const [x, c] of [[-0.4, '#ff4d4d'], [0, '#ffd23f'], [0.4, '#8ad86b']] as const) for (let k = 0; k < 4; k++) s.ball(0.05, 0.05, 0.05, c, { at: [x + (k % 2) * 0.08 - 0.04, 0.68, 0.22 + Math.floor(k / 2) * 0.06 - 0.03] }, 8);
    s.tube(0.03, 0.03, 0.5, DARKWOOD, { at: [-0.65, 0.4, 0], rot: [0, 0, 1.2] }, 6);
    s.tube(0.02, 0.02, 0.7, WOOD, { at: [0, 0.72, -0.25] }, 6);
    for (let i = 0; i < 8; i++) s.tube(0.001, 0.5, 0.18, i % 2 ? WHITE : '#3a8ad8', { at: [0, 1.4, -0.25], rot: [0, (i * Math.PI) / 4, 0], scale: [1, 1, 0.42] }, 3);
    deco.box(0.3, 0.1, 0.15, HAY, { at: [0, 0.75, -0.1] }, 0.02);
  },

  piglet(s) {
    // 粉紅色圓滾滾的小豬：大鼻子、捲尾巴、坐在一塊乾草上
    bale(s, 0.6, 0.15, 0.4, [0, 0, 0]);
    s.ball(0.24, 0.2, 0.18, PINK, { at: [0, 0.35, 0] }, 16);
    s.ball(0.16, 0.15, 0.15, PINK, { at: [0.24, 0.48, 0] }, 14);
    s.tube(0.07, 0.07, 0.06, '#ff8fa8', { at: [0.38, 0.46, 0], rot: [0, 0, -Math.PI / 2] }, 12);
    for (const z of [-0.025, 0.025]) s.ball(0.012, 0.018, 0.012, '#c84a6a', { at: [0.445, 0.46, z] }, 6);
    for (const z of [-0.07, 0.07]) {
      s.ball(0.02, 0.025, 0.02, INK, { at: [0.36, 0.54, z] }, 6);
      s.tube(0.001, 0.06, 0.08, PINK, { at: [0.2, 0.6, z * 1.3], rot: [z * 4, 0, -0.4] }, 4);
      for (const x of [-0.12, 0.12]) s.tube(0.04, 0.04, 0.1, PINK, { at: [x, 0.15, z * 1.6] }, 8);
    }
    s.ring(0.04, 0.012, '#ff8fa8', { at: [-0.27, 0.42, 0], rot: [0, Math.PI / 2, 0] }, Math.PI * 1.6);
  },
  tractor(s) {
    // 紅色小拖拉機：後面兩個大輪子、前面兩個小輪子、高高的排氣管，車身朝前
    s.box(0.5, 0.35, 0.9, BARN, { at: [0, 0.3, 0.15] }, 0.06);
    s.box(0.44, 0.3, 0.5, BARN, { at: [0, 0.65, -0.2] }, 0.04).box(0.48, 0.04, 0.55, INK, { at: [0, 1.15, -0.2] }, 0.01);
    for (const [x, z] of [[-0.2, -0.43], [0.2, -0.43], [-0.2, 0.03], [0.2, 0.03]] as const) s.tube(0.015, 0.015, 0.5, INK, { at: [x, 0.65, z] }, 4);
    s.tube(0.03, 0.03, 0.45, INK, { at: [0.15, 0.65, 0.45] }, 8);
    s.box(0.4, 0.06, 0.06, TIN, { at: [0, 0.4, 0.6] }, 0.01);
    for (const side of [-1, 1]) {
      s.tube(0.36, 0.36, 0.15, INK, { at: [side * 0.25, 0.36, -0.3], rot: [0, 0, side * -Math.PI / 2] }, 20).tube(0.18, 0.18, 0.16, '#ffd23f', { at: [side * 0.25, 0.36, -0.3], rot: [0, 0, side * -Math.PI / 2] }, 14);
      s.tube(0.17, 0.17, 0.1, INK, { at: [side * 0.25, 0.17, 0.45], rot: [0, 0, side * -Math.PI / 2] }, 14).tube(0.08, 0.08, 0.11, '#ffd23f', { at: [side * 0.25, 0.17, 0.45], rot: [0, 0, side * -Math.PI / 2] }, 10);
    }
    s.box(0.2, 0.06, 0.2, '#6b3a2a', { at: [0, 0.62, -0.2] }, 0.02);
  },

  horseshoe(s) {
    // 一個銀色的 U 形馬蹄鐵，開口朝上，掛在一個小釘子上
    s.ring(0.2, 0.045, TIN, { at: [0, 0.3, 0.05], rot: [0, 0, Math.PI] }, Math.PI * 1.25);
    for (let i = 0; i < 6; i++) { const a = Math.PI + 0.3 + (i * Math.PI * 0.6) / 5; s.ball(0.015, 0.015, 0.015, '#666666', { at: [Math.cos(a) * 0.2, 0.3 + Math.sin(a) * 0.2, 0.09] }, 5); }
    s.ball(0.025, 0.025, 0.025, DARKWOOD, { at: [0, 0.55, 0.03] }, 6);
    s.box(0.24, 0.05, 0.01, BARN, { at: [0, 0.48, 0.03] }, 0.01);
  },
  farmSign(s) {
    // 舊木板釘成的招牌，畫著紅色的穀倉、一顆太陽和綠色田野
    for (let i = 0; i < 3; i++) s.box(1.2, 0.22, 0.04, i % 2 ? WOOD : '#c49060', { at: [0, 0.08 + i * 0.22, 0], rot: [0, 0, (i - 1) * 0.01] }, 0.01);
    for (const x of [-0.5, 0.5]) for (let i = 0; i < 3; i++) s.ball(0.015, 0.015, 0.01, INK, { at: [x, 0.19 + i * 0.22, 0.025] }, 5);
    s.box(1.0, 0.12, 0.01, GRASS, { at: [0, 0.12, 0.025] }, 0);
    s.box(0.24, 0.18, 0.01, BARN, { at: [-0.15, 0.24, 0.027] }, 0).tube(0.001, 0.17, 0.1, BARN, { at: [-0.15, 0.42, 0.027], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.05] }, 4);
    s.ball(0.07, 0.07, 0.01, '#ffd23f', { at: [0.3, 0.52, 0.027] }, 12);
  },
  wheatWreath(s) {
    // 一圈麥穗編成的花圈，下面綁著紅格子蝴蝶結
    ring(14, (a) => {
      const ear = new Shape().tube(0.006, 0.006, 0.12, '#c89a3a', {}, 4);
      for (let k = 0; k < 4; k++) for (const side of [-1, 1]) ear.ball(0.014, 0.025, 0.01, HAY, { at: [side * 0.012, 0.12 + k * 0.025, 0] }, 6);
      s.put(ear, { at: [Math.cos(a) * 0.28, 0.4 + Math.sin(a) * 0.28, 0.05], rot: [0, 0, a - 0.3] });
    });
    s.ring(0.3, 0.025, '#c89a3a', { at: [0, 0.4, 0.04] });
    for (const side of [-1, 1]) s.tube(0.001, 0.08, 0.12, BARN, { at: [0, 0.12, 0.08], rot: [0, 0, side * Math.PI / 2], scale: [1, 1, 0.3] }, 4);
    s.ball(0.035, 0.035, 0.03, BARN, { at: [0, 0.12, 0.08] }, 8);
  },

  eggBasket(s) {
    // 籐編小籃子裡堆著雞蛋，提把彎彎的
    s.tube(0.16, 0.12, 0.12, '#c89a5a', {}, 16);
    for (const y of [0.03, 0.08]) s.ring(0.14 + y * 0.3, 0.008, '#a07040', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) s.ball(0.04, 0.05, 0.04, i % 2 ? '#f5e0c0' : WHITE, { at: [Math.cos(i) * (i < 5 ? 0.08 : 0), 0.13 + (i < 5 ? 0 : 0.04), Math.sin(i) * (i < 5 ? 0.08 : 0)] }, 8);
    s.ring(0.14, 0.012, '#a07040', { at: [0, 0.1, 0] }, Math.PI);
  },
  milkBottles(s) {
    // 三瓶玻璃牛奶瓶，瓶蓋顏色不同
    [-0.1, 0, 0.1].forEach((x, i) => {
      s.tube(0.045, 0.045, 0.16, '#f8fbff', { at: [x, 0, (i % 2) * 0.04] }, 12).tube(0.03, 0.045, 0.06, '#f8fbff', { at: [x, 0.16, (i % 2) * 0.04] }, 12);
      s.tube(0.032, 0.032, 0.02, ['#3a8ad8', '#e8394a', '#3fae5a'][i]!, { at: [x, 0.22, (i % 2) * 0.04] }, 10);
    });
  },
  jamJars(s) {
    // 兩罐果醬，蓋子包著格子布，綁著麻繩
    for (const [x, c, h] of [[-0.08, '#c8394a', 0.14], [0.08, '#8a3a9a', 0.11]] as const) {
      s.tube(0.06, 0.06, h, c, { at: [x, 0, 0] }, 14);
      s.tube(0.075, 0.07, 0.04, x < 0 ? '#ff6a6a' : '#6ab4ff', { at: [x, h, 0] }, 14).ring(0.063, 0.006, '#c89a5a', { at: [x, h + 0.01, 0], rot: [Math.PI / 2, 0, 0] });
      s.box(0.06, 0.04, 0.005, WHITE, { at: [x, h * 0.35, 0.06] }, 0);
    }
  },
};
