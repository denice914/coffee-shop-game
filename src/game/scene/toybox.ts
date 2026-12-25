// 第十五套家具：玩具積木。方塊積木、小火車、蠟筆、拼圖、陀螺和驚喜盒，每件外形都不同。
import type { ToyboxKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { spin, turntable } from './stirring.ts';

const RED = '#ff4d4d';
const BLUE = '#3d8bff';
const YELLOW = '#ffd23f';
const GREEN = '#4cc66a';
const ORANGE = '#ff9a3c';
const PURPLE = '#9b6bff';
const WOOD = '#e8b87a';
const INK = '#2f3545';
const BRIGHT = [RED, BLUE, YELLOW, GREEN, ORANGE, PURPLE];

/** 一塊積木：方塊頂上有兩顆圓凸點 */
function brick(s: Shape, w: number, h: number, d: number, color: string, at: [number, number, number], studs = true): void {
  s.box(w, h, d, color, { at }, 0.03);
  if (!studs) return;
  const n = Math.max(1, Math.round(w / 0.2));
  for (let i = 0; i < n; i++) s.tube(0.05, 0.05, 0.04, color, { at: [at[0] - w / 2 + (i + 0.5) * (w / n), at[1] + h, at[2]] }, 10);
}

// ---------- 座位 ----------

const BLOCK_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'cube', arm: 'slab' },
  rug: [BLUE, YELLOW], frame: RED, cushion: YELLOW, arm: BLUE, top: WHITE, edge: GREEN, leg: RED, stool: GREEN,
  back(s) {
    // 一面疊起來的彩色積木牆，最上面是一塊拱門積木
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 4; i++) {
        const z = -0.64 + i * 0.43 + (row % 2) * 0.1 - 0.05;
        s.box(0.2, 0.28, 0.4, BRIGHT[(row * 2 + i) % 6]!, { at: [-0.45, 0.3 + row * 0.29, z] }, 0.03);
      }
    }
    s.box(0.2, 0.3, 0.9, PURPLE, { at: [-0.45, 1.17, 0] }, 0.04);
    s.ring(0.22, 0.06, WHITE, { at: [-0.34, 1.17, 0], rot: [0, Math.PI / 2, 0] }, Math.PI);
    for (const z of [-0.3, 0.3]) s.tube(0.08, 0.08, 0.05, PURPLE, { at: [-0.45, 1.47, z] }, 12);
  },
  center: () => new Shape().box(0.08, 0.08, 0.08, RED, {}, 0.01).box(0.08, 0.08, 0.08, BLUE, { at: [0, 0.08, 0], rot: [0, 0.5, 0] }, 0.01),
};

const TRAIN_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'drum', stool: 'round', arm: 'roll' },
  rug: [GREEN, WHITE], frame: BLUE, cushion: RED, arm: BLUE, top: YELLOW, edge: RED, leg: BLUE, stool: YELLOW,
  back(s) {
    // 側躺的小火車頭當靠背：藍色鍋爐、紅色駕駛室、黃色大輪子和煙囪
    s.tube(0.3, 0.3, 1.0, BLUE, { at: [-0.45, 0.75, -0.55], rot: [Math.PI / 2, 0, 0] }, 20);
    s.tube(0.31, 0.31, 0.04, RED, { at: [-0.45, 0.75, 0.43], rot: [Math.PI / 2, 0, 0] }, 20);
    s.box(0.5, 0.8, 0.55, RED, { at: [-0.45, 0.45, 0.6] }, 0.05).box(0.6, 0.08, 0.65, INK, { at: [-0.45, 1.25, 0.6] }, 0.03);
    s.box(0.04, 0.22, 0.3, '#bfe3ff', { at: [-0.19, 0.85, 0.6] }, 0.02);
    s.tube(0.08, 0.12, 0.3, INK, { at: [-0.45, 1.0, -0.3] }, 12).tube(0.14, 0.14, 0.06, INK, { at: [-0.45, 1.3, -0.3] }, 12);
    s.ball(0.1, 0.1, 0.06, YELLOW, { at: [-0.45, 0.75, -1.06] }, 12);
    for (const z of [-0.45, 0.05, 0.55]) s.tube(0.2, 0.2, 0.06, YELLOW, { at: [-0.2, 0.3, z], rot: [0, 0, -Math.PI / 2] }, 16).tube(0.06, 0.06, 0.07, RED, { at: [-0.2, 0.3, z], rot: [0, 0, -Math.PI / 2] }, 8);
  },
  center: () => new Shape().tube(0.04, 0.05, 0.12, BLUE, {}, 10).tube(0.02, 0.03, 0.06, INK, { at: [0, 0.12, 0] }, 8),
};

const CRAYON_DINING: DiningLook = {
  forms: { rug: 'fringe', table: 'four' },
  rug: [YELLOW, ORANGE], top: WHITE, edge: BLUE, leg: YELLOW,
  chair(s) {
    // 一排大蠟筆並起來當椅背，坐墊是一塊方積木
    s.box(0.5, 0.42, 0.55, BLUE, {}, 0.05).box(0.52, 0.06, 0.57, WHITE, { at: [0, 0.42, 0] }, 0.03);
    [RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE].forEach((c, i) => {
      const z = -0.24 + i * 0.096;
      s.tube(0.045, 0.045, 0.6, c, { at: [-0.24, 0.42, z] }, 10).tube(0.046, 0.046, 0.06, WHITE, { at: [-0.24, 0.6, z] }, 10);
      s.tube(0.001, 0.045, 0.1, c, { at: [-0.24, 1.02, z] }, 10);
    });
  },
  center: () => new Shape().tube(0.05, 0.05, 0.1, WHITE, {}, 12).tube(0.012, 0.012, 0.14, RED, { at: [-0.02, 0.06, 0], rot: [0, 0, 0.2] }, 6).tube(0.012, 0.012, 0.14, GREEN, { at: [0.02, 0.06, 0.01], rot: [0.2, 0, -0.2] }, 6),
};

const ABC_DINING: DiningLook = {
  forms: { rug: 'square', table: 'drum' },
  rug: [PURPLE, YELLOW], top: YELLOW, edge: PURPLE, leg: GREEN,
  chair(s) {
    // 三塊大字母方塊疊成的椅子：兩塊當底，一塊斜放當椅背
    s.box(0.5, 0.42, 0.5, RED, {}, 0.06);
    for (const [x, y, z] of [[0.251, 0.21, 0], [0, 0.21, 0.251]] as const) s.box(x ? 0.02 : 0.3, 0.3, z ? 0.02 : 0.3, WHITE, { at: [x, y - 0.15, z] }, 0.01);
    s.box(0.2, 0.5, 0.5, BLUE, { at: [-0.18, 0.42, 0], rot: [0, 0, 0.1] }, 0.05);
    s.ball(0.1, 0.1, 0.02, YELLOW, { at: [-0.06, 0.7, 0] , rot: [0, Math.PI / 2, 0] }, 12);
    s.ball(0.05, 0.05, 0.02, BLUE, { at: [-0.05, 0.7, 0] , rot: [0, Math.PI / 2, 0] }, 10);
  },
  center: () => new Shape().box(0.09, 0.09, 0.09, GREEN, {}, 0.01).box(0.04, 0.05, 0.005, WHITE, { at: [0, 0.02, 0.046] }, 0),
};

// ---------- 全部 20 件 ----------

export const TOYBOX_MODELS: Record<ToyboxKind, Build> = {
  blockSeat: (s) => seatSet(s, BLOCK_SEAT),
  trainSeat: (s) => seatSet(s, TRAIN_SEAT),
  crayonDining: (s) => diningSet(s, CRAYON_DINING),
  abcDining: (s) => diningSet(s, ABC_DINING),

  puzzleRug(s) {
    // 四塊大拼圖：每塊有凸出來的圓耳朵，咬住旁邊那塊
    const colors = [RED, BLUE, YELLOW, GREEN];
    for (let i = 0; i < 4; i++) {
      const [x, z] = [i % 2 ? 0.55 : -0.55, i < 2 ? -0.55 : 0.55];
      s.box(1.06, 0.03, 1.06, colors[i]!, { at: [x, 0, z] }, 0.01);
    }
    for (const [x, z, c] of [[0, -0.55, RED], [0, 0.55, YELLOW], [-0.55, 0, BLUE], [0.55, 0, GREEN]] as const) disc(s, 0.16, 0.16, c, x + (x === 0 ? 0.08 : 0), z + (z === 0 ? 0.08 : 0), 0.034);
  },
  roadRug(s) {
    // 綠色草地上一圈灰色馬路、白色虛線，角落有兩棟小房子
    s.box(2.4, 0.02, 1.6, '#7fd36b', {}, 0.01);
    for (const [w, d, x, z] of [[2.0, 0.3, 0, -0.55], [2.0, 0.3, 0, 0.55], [0.3, 1.4, -0.85, 0], [0.3, 1.4, 0.85, 0]] as const) s.box(w, 0.025, d, '#6b7280', { at: [x, 0, z] }, 0.01);
    for (let i = 0; i < 7; i++) for (const z of [-0.55, 0.55]) s.box(0.12, 0.028, 0.03, WHITE, { at: [-0.72 + i * 0.24, 0, z] }, 0);
    for (const [x, c] of [[-0.25, RED], [0.25, BLUE]] as const) {
      s.box(0.22, 0.14, 0.2, c, { at: [x, 0, 0] }, 0.02);
      s.tube(0.001, 0.17, 0.12, YELLOW, { at: [x, 0.14, 0], rot: [0, Math.PI / 4, 0] }, 4);
    }
  },

  pinwheelPlant(s) {
    // 積木花盆裡插著三支彩色風車
    brick(s, 0.4, 0.35, 0.4, YELLOW, [0, 0, 0]);
    s.box(0.36, 0.04, 0.36, '#7a5236', { at: [0, 0.33, 0] }, 0.01);
    for (const [x, z, h, rot] of [[0, 0, 1.4, 0], [-0.12, 0.08, 1.1, 0.5], [0.13, -0.05, 1.2, -0.4]] as const) {
      s.tube(0.012, 0.012, h - 0.35, GREEN, { at: [x, 0.35, z] }, 6);
      const wheel = new Shape();
      for (let i = 0; i < 4; i++) wheel.tube(0.001, 0.09, 0.2, BRIGHT[(i + Math.round(h * 10)) % 6]!, { at: [0, 0, 0], rot: [0, 0, (i * Math.PI) / 2] , scale: [1, 1, 0.2] }, 3);
      wheel.ball(0.03, 0.03, 0.03, WHITE, {}, 8);
      s.put(wheel.stirAll(spin([0, 0, 0], 1.4 + h)), { at: [x, h, z + 0.02], rot: [0, rot, 0] });
    }
  },
  blockTree(s) {
    // 方方的樹：一根積木樹幹，頂上疊著大小不同的綠色方塊
    brick(s, 0.5, 0.15, 0.5, BLUE, [0, 0, 0], false);
    s.box(0.16, 0.7, 0.16, '#a0683a', { at: [0, 0.15, 0] }, 0.02);
    for (const [x, y, z, size, c] of [[0, 0.8, 0, 0.5, GREEN], [-0.15, 1.15, 0.05, 0.36, '#6bd66b'], [0.14, 1.2, -0.06, 0.32, '#3fae5a'], [0, 1.42, 0, 0.24, '#8ae07a']] as const) {
      s.box(size, size, size, c, { at: [x, y, z] }, 0.03);
    }
    for (const [x, y, z] of [[0.26, 1.0, 0.1], [-0.2, 1.05, 0.26], [0.05, 1.33, 0.2]] as const) s.ball(0.05, 0.05, 0.05, RED, { at: [x, y, z] }, 8);
  },

  crayonLamp(s, glow) {
    // 一支站著的大蠟筆，筆尖上頂著一顆圓燈
    s.tube(0.22, 0.24, 0.08, INK, {}, 16);
    s.tube(0.13, 0.13, 1.2, ORANGE, { at: [0, 0.08, 0] }, 16);
    for (const y of [0.25, 1.05]) s.tube(0.135, 0.135, 0.1, INK, { at: [0, y, 0] }, 16);
    s.tube(0.135, 0.135, 0.4, WHITE, { at: [0, 0.5, 0] }, 16);
    s.tube(0.001, 0.13, 0.3, ORANGE, { at: [0, 1.28, 0] }, 16);
    glow.ball(0.17, 0.17, 0.17, '#fff2c8', { at: [0, 1.7, 0] }, 14);
  },
  spinTopLamp(s, glow) {
    // 一顆大陀螺：上寬下尖，彩色條紋，頂上的柄會發光
    s.tube(0.04, 0.001, 0.35, INK, {}, 10);
    const bands = [RED, YELLOW, BLUE, GREEN];
    for (let i = 0; i < 4; i++) {
      const y = 0.3 + i * 0.16;
      const r0 = 0.05 + i * 0.09;
      s.tube(r0 + 0.09, r0, 0.16, bands[i]!, { at: [0, y, 0] }, 20);
    }
    s.tube(0.38, 0.38, 0.12, PURPLE, { at: [0, 0.94, 0] }, 20).tube(0.1, 0.38, 0.2, WHITE, { at: [0, 1.06, 0] }, 20);
    s.tube(0.04, 0.04, 0.2, INK, { at: [0, 1.26, 0] }, 8);
    glow.ball(0.12, 0.12, 0.12, '#fff2c8', { at: [0, 1.48, 0] }, 12);
  },

  toyChest(s, _glow, deco) {
    // 掀開蓋子的木頭玩具箱，箱子裡冒出球和小熊耳朵；箱蓋上可以擺商品
    s.box(1.2, 0.7, 0.6, WOOD, {}, 0.05);
    for (const x of [-0.45, 0, 0.45]) s.box(0.3, 0.4, 0.02, BRIGHT[Math.round(x * 4 + 2)]!, { at: [x, 0.15, 0.3] }, 0.02);
    s.box(1.25, 0.06, 0.62, RED, { at: [0, 0.68, 0] }, 0.02);
    s.box(1.25, 0.5, 0.06, RED, { at: [0, 0.7, -0.33], rot: [-0.25, 0, 0] }, 0.03);
    s.put(star(0.1, 0.03, YELLOW), { at: [0, 1.0, -0.3], rot: [-0.25, 0, 0] });
    deco.ball(0.1, 0.1, 0.1, BLUE, { at: [-0.35, 0.82, 0] }, 10).box(0.14, 0.14, 0.14, GREEN, { at: [0.35, 0.74, 0.05], rot: [0, 0.4, 0] }, 0.02);
  },
  blockShelf(s, _glow, deco) {
    // 兩根疊積木的柱子撐著三塊層板
    for (const x of [-0.55, 0.55]) for (let k = 0; k < 6; k++) s.box(0.2, 0.3, 0.5, BRIGHT[(k + (x > 0 ? 3 : 0)) % 6]!, { at: [x, k * 0.3, 0] }, 0.03);
    for (const y of [0.2, 0.7, 1.2]) s.box(1.3, 0.05, 0.52, WOOD, { at: [0, y - 0.05, 0] }, 0.02);
    for (const x of [-0.55, 0.55]) s.tube(0.06, 0.06, 0.05, YELLOW, { at: [x, 1.8, 0] }, 10);
    deco.box(0.15, 0.15, 0.15, RED, { at: [-0.2, 0.2, 0] }, 0.02).ball(0.08, 0.08, 0.08, BLUE, { at: [0.2, 0.78, 0] }, 10).box(0.2, 0.1, 0.1, GREEN, { at: [0, 1.2, 0] }, 0.02);
  },

  jackBox(s) {
    // 彈簧驚喜盒：條紋盒子、彈簧上探出一顆笑臉圓球，戴著小尖帽
    s.box(0.5, 0.45, 0.5, BLUE, {}, 0.04);
    for (const z of [-0.252, 0.252]) s.put(star(0.08, 0.01, YELLOW), { at: [0, 0.22, z] });
    s.box(0.52, 0.05, 0.52, YELLOW, { at: [0, 0.45, 0] }, 0.02);
    s.box(0.5, 0.04, 0.5, RED, { at: [0, 0.5, -0.24], rot: [-1.3, 0, 0] }, 0.02);
    for (let k = 0; k < 5; k++) s.ring(0.09, 0.015, '#c8ced8', { at: [0, 0.52 + k * 0.05, 0], rot: [Math.PI / 2, 0, 0] });
    s.ball(0.17, 0.17, 0.17, '#ffe0c2', { at: [0, 0.9, 0] }, 14);
    for (const x of [-0.06, 0.06]) s.ball(0.025, 0.03, 0.02, INK, { at: [x, 0.93, 0.15] }, 8);
    s.ring(0.06, 0.012, RED, { at: [0, 0.88, 0.16], rot: [0, 0, Math.PI] }, Math.PI);
    s.ball(0.04, 0.04, 0.04, RED, { at: [0, 0.9, 0.17] }, 8);
    s.tube(0.001, 0.12, 0.2, PURPLE, { at: [0, 1.03, 0] }, 12).ball(0.035, 0.035, 0.035, YELLOW, { at: [0, 1.24, 0] }, 8);
  },
  toyTrain(s) {
    // 圓形木軌道上跑著火車頭和兩節車廂，中間有一棵小樹和車站
    s.ring(0.62, 0.05, WOOD, { at: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.58, 0.58, 0.02, '#8ad86b', {}, 28);
    ring(16, (a) => s.box(0.05, 0.02, 0.2, '#a0683a', { at: [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], rot: [0, -a, 0] }, 0));
    s.box(0.3, 0.25, 0.2, YELLOW, { at: [-0.1, 0.02, 0] }, 0.02).tube(0.001, 0.22, 0.15, RED, { at: [-0.1, 0.27, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.7] }, 4);
    s.tube(0.03, 0.03, 0.2, '#a0683a', { at: [0.22, 0.02, 0.12] }, 6).ball(0.1, 0.12, 0.1, GREEN, { at: [0.22, 0.3, 0.12] }, 10);
    const cars: [number, string][] = [[0, RED], [0.5, BLUE], [1.0, GREEN]];
    for (const [a0, c] of cars) {
      const a = a0 + 0.3;
      const car = new Shape().box(0.3, 0.16, 0.18, c, { at: [0, 0.05, 0] }, 0.03);
      for (const x of [-0.09, 0.09]) for (const z of [-0.1, 0.1]) car.tube(0.05, 0.05, 0.03, INK, { at: [x, 0.06, z], rot: [Math.PI / 2, 0, 0] }, 10);
      if (a0 === 0) car.tube(0.04, 0.05, 0.12, INK, { at: [0.08, 0.21, 0] }, 8).box(0.1, 0.12, 0.18, YELLOW, { at: [-0.1, 0.21, 0] }, 0.02);
      else car.ball(0.06, 0.06, 0.06, BRIGHT[Math.round(a0 * 4)]!, { at: [0, 0.25, 0] }, 8);
      s.stir(turntable([0, 0, 0], 0.7), () => s.put(car, { at: [Math.cos(a) * 0.62, 0.02, Math.sin(a) * 0.62], rot: [0, -a - Math.PI / 2, 0] }));
    }
  },

  kiteWall(s) {
    // 菱形風箏掛在牆上，尾巴是一串蝴蝶結
    const kite = new Shape();
    kite.tube(0.001, 0.38, 0.05, RED, { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1.3] }, 4);
    kite.box(0.02, 0.9, 0.02, WOOD, { at: [0, -0.45, 0.03] }, 0).box(0.6, 0.02, 0.02, WOOD, { at: [0, 0.05, 0.03] }, 0);
    kite.tube(0.001, 0.18, 0.052, YELLOW, { at: [0, 0, 0.001], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1.3] }, 4);
    s.put(kite, { at: [0, 0.65, 0.03], rot: [0, 0, 0] });
    for (let i = 0; i < 4; i++) {
      const [x, y] = [Math.sin(i * 1.2) * 0.1, 0.08 + i * 0.05 - i * 0.06];
      s.ball(0.03, 0.03, 0.02, BRIGHT[i]!, { at: [x, y + 0.15, 0.05] }, 6);
      for (const side of [-1, 1]) s.tube(0.001, 0.04, 0.06, BRIGHT[i]!, { at: [x + side * 0.03, y + 0.15, 0.05], rot: [0, 0, side * Math.PI / 2] }, 3);
    }
    s.tube(0.005, 0.005, 0.32, '#888888', { at: [0, 0.18, 0.04] }, 4);
  },
  chalkBoard(s) {
    // 木框小黑板，上面畫著太陽、房子和彩色線條；下緣放著粉筆
    s.box(1.2, 0.8, 0.05, WOOD, {}, 0.03).box(1.1, 0.7, 0.02, '#2f4f45', { at: [0, 0.05, 0.03] }, 0.01);
    s.ring(0.09, 0.015, YELLOW, { at: [-0.35, 0.55, 0.05] });
    ring(8, (a) => s.box(0.05, 0.012, 0.01, YELLOW, { at: [-0.35 + Math.cos(a) * 0.14, 0.55 + Math.sin(a) * 0.14, 0.05], rot: [0, 0, a] }, 0));
    s.box(0.24, 0.16, 0.005, WHITE, { at: [0.2, 0.15, 0.045] }, 0).tube(0.001, 0.18, 0.12, WHITE, { at: [0.2, 0.31, 0.045], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.03] }, 4);
    for (let i = 0; i < 3; i++) s.box(0.3, 0.012, 0.005, ['#ff9ac2', '#9fd8ff', '#b5f28a'][i]!, { at: [-0.3, 0.18 + i * 0.07, 0.045], rot: [0, 0, 0.1 * (i - 1)] }, 0);
    s.box(1.1, 0.04, 0.1, WOOD, { at: [0, 0, 0.05] }, 0.01);
    [WHITE, RED, YELLOW].forEach((c, i) => s.tube(0.012, 0.012, 0.08, c, { at: [0.2 + i * 0.1, 0.05, 0.07], rot: [0, 0, Math.PI / 2] }, 6));
  },
  carShelf(s) {
    // 牆上一條小木架，排著三台彩色玩具車
    s.box(1.0, 0.05, 0.2, WOOD, { at: [0, 0.15, 0.1] }, 0.01);
    for (const x of [-0.4, 0.4]) s.box(0.04, 0.15, 0.15, WOOD, { at: [x, 0, 0.07] }, 0.01);
    [RED, BLUE, YELLOW].forEach((c, i) => {
      const x = -0.3 + i * 0.3;
      s.box(0.22, 0.08, 0.13, c, { at: [x, 0.22, 0.11] }, 0.03).box(0.12, 0.07, 0.11, c, { at: [x - 0.02, 0.3, 0.11] }, 0.03);
      s.box(0.08, 0.05, 0.115, '#bfe3ff', { at: [x - 0.02, 0.31, 0.11] }, 0.01);
      for (const dx of [-0.07, 0.07]) s.tube(0.035, 0.035, 0.14, INK, { at: [x + dx, 0.23, 0.04], rot: [Math.PI / 2, 0, 0] }, 10);
    });
  },

  dominoSet(s) {
    // 一排站著的骨牌，最前面一張已經倒下
    for (let i = 0; i < 6; i++) {
      const tilt = i === 0 ? 1.1 : 0;
      const domino = new Shape().box(0.06, 0.16, 0.02, i % 2 ? INK : WHITE, {}, 0.005);
      domino.ball(0.012, 0.012, 0.005, i % 2 ? WHITE : INK, { at: [0, 0.05, 0.012] }, 6).ball(0.012, 0.012, 0.005, i % 2 ? WHITE : INK, { at: [0, 0.11, 0.012] }, 6);
      s.put(domino, { at: [-0.18 + i * 0.07, 0, 0], rot: [0, Math.PI / 2, tilt] });
    }
  },
  colorCube(s) {
    // 每一面九格不同顏色的小方塊
    s.box(0.18, 0.18, 0.18, INK, {}, 0.02);
    const faces: [number, number, number, number, number, number][] = [[0, 0.18, 0, 0.17, 0.005, 0.17], [0, 0.09, 0.09, 0.17, 0.17, 0.005], [0.09, 0.09, 0, 0.005, 0.17, 0.17]];
    faces.forEach(([x, y, z, w, h, d], f) => {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const [a, b] = [(i - 1) * 0.055, (j - 1) * 0.055];
        const at: [number, number, number] = f === 0 ? [a, y, b] : f === 1 ? [a, y + b - 0.025, z] : [x, y + b - 0.025, a];
        s.box(w === 0.005 ? 0.005 : 0.048, h === 0.005 ? 0.005 : 0.048, d === 0.005 ? 0.005 : 0.048, BRIGHT[(i + j * 2 + f) % 6]!, { at }, 0.008);
      }
    });
  },
  windupDuck(s) {
    // 黃色小鴨，背上插著發條鑰匙
    s.ball(0.12, 0.09, 0.08, YELLOW, { at: [0, 0.1, 0] }, 12).ball(0.07, 0.07, 0.07, YELLOW, { at: [0.08, 0.22, 0] }, 12);
    s.ball(0.05, 0.02, 0.04, ORANGE, { at: [0.15, 0.21, 0] }, 8);
    for (const z of [-0.035, 0.035]) s.ball(0.012, 0.015, 0.01, INK, { at: [0.12, 0.24, z] }, 6);
    for (const z of [-0.05, 0.05]) s.box(0.06, 0.02, 0.04, ORANGE, { at: [0.02, 0, z] }, 0.01);
    s.tube(0.01, 0.01, 0.08, '#c8ced8', { at: [-0.1, 0.14, 0], rot: [0, 0, Math.PI / 2] }, 6);
    for (const y of [-0.035, 0.035]) s.ball(0.03, 0.03, 0.008, GOLD, { at: [-0.19, 0.14 + y, 0], rot: [0, Math.PI / 2, 0] }, 8);
  },
};
