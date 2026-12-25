// 第三十六套家具：露營野趣。獨木舟、折疊椅、睡袋、露營車和森林水車，每件外形都不同。
import type { CampingKind } from '../furniture.ts';
import { WHITE, disc, glassJar, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { swing } from './stirring.ts';

const FOREST = '#2f7a4a';
const MOSS = '#6fbf4a';
const PINE = '#1f6a3a';
const BARK = '#7a4a2a';
const WOOD = '#c08a52';
const ORANGE = '#ff8a2e';
const RED = '#e04a3a';
const SKY = '#4aa8e0';
const SAND = '#f2dca8';
const KHAKI = '#c8b07a';
const IRON = '#4a4f58';
const CREAM = '#fff4dc';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 一顆松樹：幾層綠色圓錐疊起來 */
function pine(s: Shape, h: number, at: [number, number, number]): void {
  s.tube(h * 0.05, h * 0.06, h * 0.25, BARK, { at }, 6);
  for (let i = 0; i < 3; i++) s.tube(0.001, h * (0.32 - i * 0.07), h * 0.4, i % 2 ? FOREST : PINE, { at: [at[0], at[1] + h * (0.2 + i * 0.22), at[2]] }, 10);
}

/** 一根橫躺的木頭，沿 x 方向 */
function log(s: Shape, r: number, len: number, at: [number, number, number], turn = 0): void {
  s.tube(r, r, len, BARK, { at: [at[0] - (len / 2) * Math.cos(turn), at[1] + r, at[2] + (len / 2) * Math.sin(turn)], rot: [0, turn, -HALF] }, 12);
  for (const side of [-1, 1]) s.tube(r * 0.9, r * 0.9, 0.01, '#e8c08a', { at: [at[0] + side * (len / 2 + 0.005) * Math.cos(turn), at[1] + r, at[2] - side * (len / 2) * Math.sin(turn)], rot: [0, turn, HALF] }, 12);
}

// ---------- 座位 ----------

const CANOE_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'trestle', stool: 'stump', arm: 'log' },
  rug: [SAND, ORANGE], frame: BARK, cushion: ORANGE, arm: BARK, top: WOOD, edge: BARK, leg: BARK, stool: WOOD,
  back(s) {
    // 一艘紅色獨木舟側立著當靠背，兩支船槳交叉插在旁邊
    s.ball(0.15, 0.32, 0.95, RED, { at: [-0.52, 0.75, 0] }, 18);
    s.ball(0.155, 0.04, 0.9, CREAM, { at: [-0.52, 1.05, 0], rot: [0.0, 0, 0] }, 14);
    for (const z of [-0.4, 0, 0.4]) s.box(0.3, 0.04, 0.04, WOOD, { at: [-0.52, 0.85, z] }, 0.01);
    for (const side of [-1, 1]) {
      s.tube(0.02, 0.02, 1.3, WOOD, { at: [-0.4, 0.2, side * 0.85], rot: [side * 0.3, 0, 0] }, 6);
      s.ball(0.03, 0.16, 0.07, WOOD, { at: [-0.4, 1.38, side * 0.85 - side * 0.37] }, 8);
    }
  },
  center: () => new Shape().tube(0.04, 0.035, 0.08, SKY, {}, 10).ring(0.025, 0.007, SKY, { at: [0.045, 0.045, 0] }),
};

const FOLD_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'round', arm: 'rail' },
  rug: [FOREST, KHAKI], frame: IRON, cushion: FOREST, arm: IRON, top: KHAKI, edge: IRON, leg: IRON, stool: ORANGE,
  back(s) {
    // 折疊露營椅的布椅背，鐵管撐著，旁邊掛著杯架和小旗
    for (const z of [-0.8, 0.8]) s.tube(0.025, 0.025, 1.3, IRON, { at: [-0.45, 0.15, z], rot: [0, 0, 0.12] }, 6);
    s.box(0.04, 0.9, 1.6, FOREST, { at: [-0.5, 0.45, 0], rot: [0, 0, 0.12] }, 0.02);
    for (let i = 0; i < 3; i++) s.box(0.045, 0.06, 1.6, MOSS, { at: [-0.5 + i * 0.03, 0.6 + i * 0.25, 0], rot: [0, 0, 0.12] }, 0.01);
    s.box(0.03, 0.04, 1.7, IRON, { at: [-0.6, 1.4, 0], rot: [0, 0, 0.12] }, 0.01);
    s.tube(0.06, 0.05, 0.08, IRON, { at: [-0.3, 0.5, 0.95] }, 10).tube(0.04, 0.035, 0.1, ORANGE, { at: [-0.3, 0.52, 0.95] }, 10);
    s.tube(0.01, 0.01, 0.4, IRON, { at: [-0.6, 1.4, -0.85] }, 4).tube(0.001, 0.1, 0.18, ORANGE, { at: [-0.55, 1.7, -0.85], rot: [0, 0, HALF], scale: [1, 1, 0.1] }, 3);
  },
  center: () => {
    const c = new Shape();
    pine(c, 0.18, [0, 0, 0]);
    return c;
  },
};

const COOLER_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'trestle' },
  rug: [SKY, WHITE], top: WOOD, edge: BARK, leg: BARK,
  chair(s) {
    // 藍色保冷箱當座位，白色蓋子，背後綁一個捲起來的睡墊當靠背
    s.box(0.55, 0.38, 0.45, SKY, {}, 0.05).box(0.57, 0.08, 0.47, WHITE, { at: [0, 0.38, 0] }, 0.04);
    for (const z of [-0.24, 0.24]) s.box(0.2, 0.05, 0.03, WHITE, { at: [0, 0.25, z] }, 0.02);
    for (const z of [-0.18, 0.18]) s.box(0.04, 0.6, 0.06, IRON, { at: [-0.25, 0.4, z] }, 0.01);
    s.tube(0.15, 0.15, 0.55, ORANGE, { at: [-0.25, 0.9, -0.275], rot: FLAT }, 14).ring(0.15, 0.02, BARK, { at: [-0.25, 0.9, -0.1] }).ring(0.15, 0.02, BARK, { at: [-0.25, 0.9, 0.1] });
    s.tube(0.1, 0.1, 0.56, '#ffb36b', { at: [-0.25, 0.9, -0.28], rot: FLAT }, 12);
  },
  center: () => new Shape().tube(0.035, 0.035, 0.12, '#cfd6e0', {}, 10).tube(0.036, 0.036, 0.05, ORANGE, { at: [0, 0.04, 0] }, 10),
};

const DIRECTOR_DINING: DiningLook = {
  forms: { rug: 'square', table: 'stump' },
  rug: [ORANGE, SAND], top: '#d9a865', edge: BARK, leg: BARK,
  chair(s) {
    // 木頭交叉腳的帆布導演椅，椅背上別著露營徽章，掛著一盞小燈
    for (const z of [-0.25, 0.25]) {
      s.box(0.6, 0.04, 0.04, WOOD, { at: [0, 0.2, z], rot: [0, 0, 0.6] }, 0.01).box(0.6, 0.04, 0.04, WOOD, { at: [0, 0.2, z], rot: [0, 0, -0.6] }, 0.01);
      s.box(0.5, 0.04, 0.04, WOOD, { at: [0, 0.4, z] }, 0.01);
      s.box(0.04, 0.6, 0.04, WOOD, { at: [-0.25, 0.4, z] }, 0.01);
    }
    s.box(0.45, 0.04, 0.5, RED, { at: [0, 0.42, 0] }, 0.01);
    s.box(0.03, 0.3, 0.52, RED, { at: [-0.25, 0.65, 0] }, 0.01);
    s.tube(0.07, 0.07, 0.01, SAND, { at: [-0.23, 0.8, 0], rot: [0, 0, HALF] }, 6);
    s.tube(0.03, 0.03, 0.01, FOREST, { at: [-0.225, 0.8, 0], rot: [0, 0, HALF] }, 3);
    s.ball(0.05, 0.06, 0.05, '#fff1a8', { at: [-0.25, 1.05, 0.3] }, 8).tube(0.005, 0.005, 0.06, IRON, { at: [-0.25, 1.1, 0.3] }, 3);
  },
  center: () => new Shape().tube(0.035, 0.04, 0.09, '#e6ecf5', {}, 10).ring(0.035, 0.006, '#3a6fd8', { at: [0, 0.09, 0], rot: FLAT }),
};

// ---------- 全部 23 件 ----------

export const CAMPING_MODELS: Record<CampingKind, Build> = {
  canoeSeat: (s) => seatSet(s, CANOE_SEAT),
  foldSeat: (s) => seatSet(s, FOLD_SEAT),
  coolerDining: (s) => diningSet(s, COOLER_DINING),
  directorDining: (s) => diningSet(s, DIRECTOR_DINING),

  trailRug(s) {
    // 步道地圖地毯：等高線一圈圈，一條紅色虛線小路通往小旗
    s.box(2.2, 0.02, 1.6, '#e8f0c8', {}, 0.03);
    for (const [x, z, r] of [[-0.4, 0.1, 0.6], [0.55, -0.2, 0.45]] as const) for (let i = 0; i < 4; i++) s.ring(r - i * 0.13, 0.012, '#9ac07a', { at: [x, 0.02, z], rot: FLAT, scale: [1.3, 1, 1] });
    for (let i = 0; i < 10; i++) s.box(0.08, 0.025, 0.03, RED, { at: [-0.9 + i * 0.16, 0.01, 0.5 - Math.sin(i * 0.5) * 0.4], rot: [0, Math.cos(i * 0.5) * 0.4, 0] }, 0.01);
    s.tube(0.01, 0.01, 0.2, IRON, { at: [0.65, 0.02, -0.25] }, 4).box(0.1, 0.06, 0.01, ORANGE, { at: [0.7, 0.18, -0.25] }, 0);
    pine(s, 0.3, [-0.8, 0.02, -0.5]);
  },
  sleepingRug(s) {
    // 一條攤開的大睡袋：拉鍊打開翻出格子內裡，頭那邊一顆枕頭
    s.box(1.0, 0.08, 2.1, SKY, {}, 0.06);
    s.box(0.95, 0.085, 2.0, '#ff9f6b', { at: [0.02, 0, 0] }, 0.05);
    for (let i = 0; i < 6; i++) s.box(0.95, 0.088, 0.06, i % 2 ? RED : CREAM, { at: [0.02, 0, -0.75 + i * 0.3] }, 0.01);
    s.box(0.55, 0.1, 1.1, SKY, { at: [0.45, 0.02, 0.45], rot: [0, -0.15, 0.2] }, 0.05);
    s.ball(0.3, 0.1, 0.18, WHITE, { at: [0, 0.12, -0.8] }, 12);
    s.box(0.03, 0.09, 1.9, '#cfd6e0', { at: [-0.5, 0, 0] }, 0.01);
  },

  pineconePot(s) {
    // 一顆超大的松果種在木盆裡，旁邊冒出兩根小蕨葉
    s.tube(0.28, 0.24, 0.3, WOOD, {}, 12);
    for (let i = 0; i < 4; i++) s.ring(0.27 - i * 0.01, 0.015, BARK, { at: [0, 0.06 + i * 0.07, 0], rot: FLAT });
    for (let row = 0; row < 7; row++) {
      const r = 0.28 * Math.sin(((row + 1) / 8) * Math.PI) + 0.05;
      ring(8, (a) => s.ball(0.07, 0.05, 0.09, row % 2 ? '#a86a3a' : BARK, { at: [Math.cos(a + row * 0.4) * r, 1.15 - row * 0.11, Math.sin(a + row * 0.4) * r], rot: [0, -a - row * 0.4, 0.5] }, 6));
    }
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) s.ball(0.06, 0.015, 0.03, MOSS, { at: [side * (0.2 + i * 0.05), 0.35 + i * 0.07, 0.15], rot: [0, 0, side * 0.6] }, 6);
  },
  mossLog(s) {
    // 長滿青苔的倒木：上面長出小蘑菇和蕨類
    log(s, 0.2, 1.0, [0, 0, 0]);
    for (let i = 0; i < 6; i++) s.ball(0.12, 0.05, 0.12, MOSS, { at: [-0.4 + i * 0.16, 0.39, (i % 2) * 0.06 - 0.03] }, 8);
    for (const [x, c, h] of [[-0.3, RED, 0.12], [-0.18, RED, 0.08], [0.25, ORANGE, 0.14]] as const) s.tube(0.015, 0.02, h, CREAM, { at: [x, 0.38, 0.08] }, 6).ball(0.06, 0.035, 0.06, c, { at: [x, 0.38 + h, 0.08] }, 10);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) s.ball(0.05, 0.012, 0.025, FOREST, { at: [0.05 + i * 0.12, 0.42 + k * 0.08, -0.05 + Math.sin(i) * 0.05], rot: [0, i, 0.5 + k * 0.1] }, 5);
  },

  stringPole(s, glow) {
    // 插在地上的木桿，頂上拉出兩條垂下來的小燈串，地上用石頭壓住
    for (let i = 0; i < 6; i++) s.ball(0.08, 0.06, 0.08, '#9a9aa0', { at: [Math.cos(i) * 0.16, 0.03, Math.sin(i) * 0.16] }, 6);
    s.tube(0.04, 0.05, 1.9, WOOD, {}, 8);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const [x, y] = [side * t * 0.38, 1.85 - t * 0.9 + Math.sin(t * Math.PI) * 0.12];
        s.ball(0.008, 0.008, 0.008, IRON, { at: [x, y + 0.02, 0] }, 4);
        if (i > 0) glow.ball(0.035, 0.045, 0.035, WHITE, { at: [x, y - 0.03, 0] }, 8);
      }
    }
  },
  fireflyJar(s, glow) {
    // 樹樁小桌上一個大玻璃罐，裡面飛著一顆顆發光的螢火蟲，蓋子打了小洞
    s.tube(0.25, 0.3, 0.6, BARK, {}, 12).tube(0.24, 0.24, 0.01, '#e8c08a', { at: [0, 0.6, 0] }, 12);
    for (let i = 0; i < 3; i++) s.ring(0.17 - i * 0.05, 0.006, WOOD, { at: [0, 0.611, 0], rot: FLAT });
    glassJar(s, 0.2, 0.55, '#dff3ff', [0, 0.61, 0]);
    s.tube(0.205, 0.205, 0.06, '#c8a03a', { at: [0, 1.15, 0] }, 16).ring(0.1, 0.012, '#8a6a2a', { at: [0, 1.25, 0] }, Math.PI);
    for (let i = 0; i < 9; i++) glow.ball(0.03, 0.03, 0.03, WHITE, { at: [Math.cos(i * 2.4) * 0.12, 0.7 + ((i * 37) % 40) / 100, Math.sin(i * 2.4) * 0.12] }, 6);
    for (let i = 0; i < 3; i++) s.ball(0.05, 0.012, 0.025, MOSS, { at: [Math.cos(i * 2) * 0.13, 0.63, Math.sin(i * 2) * 0.13], rot: [0, i * 2, 0] }, 5);
  },

  backpackShelf(s, _glow, deco) {
    // 一個超大登山背包站著，前面拉開變成兩層置物格，側邊掛著水壺和睡墊
    s.box(1.1, 1.6, 0.55, ORANGE, {}, 0.15);
    s.ball(0.55, 0.2, 0.28, ORANGE, { at: [0, 1.58, 0] }, 14).box(0.9, 0.08, 0.5, RED, { at: [0, 1.62, 0.03] }, 0.04);
    s.box(0.9, 1.0, 0.05, '#c86a2a', { at: [0, 0.25, 0.27] }, 0.08);
    for (const y of [0.3, 0.8]) s.box(0.85, 0.04, 0.35, KHAKI, { at: [0, y, 0.12] }, 0.01);
    for (const x of [-0.25, 0.25]) s.box(0.06, 1.6, 0.04, IRON, { at: [x, 0.05, -0.3] }, 0.01);
    s.tube(0.1, 0.1, 0.25, SKY, { at: [0.63, 0.55, 0] }, 12).tube(0.04, 0.04, 0.06, IRON, { at: [0.63, 0.8, 0] }, 8);
    s.tube(0.12, 0.12, 0.9, FOREST, { at: [-0.45, 1.85, 0], rot: [0, 0, -HALF] }, 12);
    deco.tube(0.08, 0.07, 0.15, SKY, { at: [-0.2, 0.84, 0.1] }, 10).box(0.22, 0.1, 0.2, KHAKI, { at: [0.2, 0.84, 0.1] }, 0.02);
  },
  woodpileRack(s, _glow, deco) {
    // 木框柴火架：上面兩層放東西，最下面堆滿一根根柴，旁邊靠著斧頭
    for (const x of [-0.65, 0.65]) s.box(0.08, 1.5, 0.5, WOOD, { at: [x, 0, 0] }, 0.02);
    for (const y of [0.6, 1.05]) s.box(1.3, 0.05, 0.5, WOOD, { at: [0, y, 0] }, 0.01);
    s.tube(0.001, 0.85, 0.35, '#5a7a4a', { at: [0, 1.5, 0], scale: [1, 1, 0.45] }, 4);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) {
      s.tube(0.09, 0.09, 0.45, BARK, { at: [-0.45 + i * 0.18 + r * 0.09, 0.09 + r * 0.16, -0.22], rot: FLAT }, 10);
      s.tube(0.08, 0.08, 0.01, '#e8c08a', { at: [-0.45 + i * 0.18 + r * 0.09, 0.09 + r * 0.16, 0.235], rot: FLAT }, 10);
    }
    s.tube(0.015, 0.015, 0.55, WOOD, { at: [0.8, 0, 0.2], rot: [0, 0, 0.2] }, 5).box(0.12, 0.08, 0.02, '#a0a8b8', { at: [0.72, 0.5, 0.2], rot: [0, 0, 0.2] }, 0.01);
    deco.tube(0.08, 0.08, 0.1, ORANGE, { at: [-0.3, 1.1, 0.05] }, 10).tube(0.06, 0.06, 0.14, SKY, { at: [0.3, 1.1, 0.05] }, 10);
  },

  compassToy(s) {
    // 平放的大羅盤，紅藍指針可以轉，外圈刻著方向
    s.tube(0.55, 0.6, 0.2, '#c8a03a', {}, 28).tube(0.5, 0.5, 0.21, CREAM, {}, 28);
    ring(4, (a) => s.tube(0.001, 0.08, 0.25, IRON, { at: [Math.cos(a) * 0.3, 0.22, Math.sin(a) * 0.3], rot: [HALF, 0, -a + HALF], scale: [1, 1, 0.1] }, 3));
    ring(16, (a) => s.box(0.02, 0.01, 0.06, IRON, { at: [Math.cos(a) * 0.45, 0.21, Math.sin(a) * 0.45], rot: [0, -a, 0] }, 0));
    s.tube(0.001, 0.07, 0.35, RED, { at: [0, 0.24, 0], rot: [HALF, 0, 0], scale: [1, 1, 0.25] }, 4).tube(0.001, 0.07, 0.35, SKY, { at: [0, 0.24, 0], rot: [-HALF, 0, 0], scale: [1, 1, 0.25] }, 4).stir(swing([0, 0, 0], 0.7, 0.8, [0, 1, 0]), 2);
    s.ball(0.05, 0.03, 0.05, '#c8a03a', { at: [0, 0.25, 0] }, 8);
    s.ring(0.08, 0.025, '#c8a03a', { at: [0.62, 0.12, 0], rot: [0, HALF, 0] });
  },
  camperVan: (s) => {
    // 可以爬進去玩的復古小露營車：上白下綠、圓圓車頭燈、車頂載著獨木舟
    for (const x of [-0.55, 0.55]) for (const z of [-0.42, 0.42]) s.tube(0.2, 0.2, 0.08, IRON, { at: [x, 0.2, z - (z > 0 ? 0 : 0.08)], rot: FLAT }, 16).tube(0.1, 0.1, 0.09, '#cfd6e0', { at: [x, 0.2, z - (z > 0 ? 0 : 0.08)], rot: FLAT }, 12);
    s.box(1.8, 0.55, 0.9, FOREST, { at: [0, 0.22, 0] }, 0.1);
    s.box(1.6, 0.55, 0.88, CREAM, { at: [-0.08, 0.75, 0] }, 0.14);
    s.box(0.04, 0.35, 0.7, '#bfe6ff', { at: [0.73, 0.85, 0] }, 0.06);
    for (const z of [-0.45, 0.45]) for (const x of [-0.45, 0.15]) s.box(0.4, 0.3, 0.02, '#bfe6ff', { at: [x, 0.85, z] }, 0.06);
    for (const z of [-0.3, 0.3]) s.ball(0.07, 0.07, 0.05, '#fff1a8', { at: [0.91, 0.45, z] }, 10);
    s.box(0.06, 0.08, 0.8, '#cfd6e0', { at: [0.92, 0.28, 0] }, 0.02);
    s.ball(0.8, 0.08, 0.16, RED, { at: [-0.1, 1.42, 0] }, 14);
    s.box(0.08, 0.45, 0.5, ORANGE, { at: [-0.92, 0.35, 0] }, 0.03);
  },

  trailSigns(s) {
    // 一根木樁上釘著三塊指向不同方向的箭頭木牌
    s.box(0.1, 0.9, 0.08, BARK, { at: [0, 0, 0.04] }, 0.02);
    [[0.65, 0.25, ORANGE], [0.45, -0.2, MOSS], [0.25, 0.15, SKY]].forEach(([y, a, c]) => {
      const sign = new Shape().box(0.55, 0.12, 0.03, WOOD, { at: [0.2, 0, 0] }, 0.02).tube(0.001, 0.09, 0.03, WOOD, { at: [0.5, 0.06, 0], rot: [HALF, 0, -HALF] }, 3);
      sign.box(0.3, 0.03, 0.01, c as string, { at: [0.15, 0.045, 0.02] }, 0);
      s.put(sign, { at: [0, y as number, 0.1], rot: [0, 0, a as number], scale: [(a as number) < 0 ? -1 : 1, 1, 1] });
    });
  },
  paddleWall(s) {
    // 兩支彩色船槳交叉掛在牆上，中間綁一個救生哨和繩結
    for (const [a, c] of [[0.6, RED], [-0.6, SKY]] as const) {
      const p = new Shape().tube(0.025, 0.025, 0.8, WOOD, {}, 6).ball(0.09, 0.22, 0.03, c, { at: [0, 0.9, 0] }, 10).box(0.08, 0.06, 0.06, BARK, { at: [0, -0.02, 0] }, 0.02);
      s.put(p, { at: [0, 0.05, 0.05], rot: [0, 0, a] });
    }
    s.ring(0.06, 0.02, ORANGE, { at: [0, 0.48, 0.07] }).ball(0.04, 0.03, 0.03, ORANGE, { at: [0.0, 0.36, 0.07] }, 6);
  },
  badgeBanner(s) {
    // 一面長長的三角旗，上面別著五個圓圓的露營徽章
    s.tube(0.015, 0.015, 1.2, WOOD, { at: [-0.6, 0.75, 0.03], rot: [0, 0, -HALF] }, 6);
    s.tube(0.001, 0.6, 0.03, FOREST, { at: [0, 0.45, 0.03], rot: [HALF, 0, Math.PI], scale: [1, 1, 0.5] }, 3);
    [ORANGE, SKY, RED, SAND, MOSS].forEach((c, i) => {
      const [x, y] = [-0.35 + i * 0.17, 0.62 - Math.abs(i - 2) * 0.03 - (i === 2 ? 0.18 : 0)];
      s.tube(0.06, 0.06, 0.015, c, { at: [x, y, 0.06], rot: FLAT }, 12).ring(0.06, 0.008, WHITE, { at: [x, y, 0.07] });
    });
  },

  enamelMugs(s) {
    // 三個白色琺瑯杯，藍色杯緣，掛在小木架上
    s.box(0.35, 0.03, 0.12, WOOD, {}, 0.01).box(0.03, 0.22, 0.03, WOOD, { at: [0, 0.03, -0.03] }, 0.01).box(0.3, 0.02, 0.02, WOOD, { at: [0, 0.23, -0.03] }, 0.01);
    for (const [x, y, rot] of [[-0.1, 0.03, 0], [0.11, 0.03, 0.3], [0.03, 0.12, 0]] as const) {
      if (y > 0.1) continue;
      s.tube(0.045, 0.04, 0.08, WHITE, { at: [x, y, 0.02], rot: [0, rot, 0] }, 12).ring(0.045, 0.006, '#3a6fd8', { at: [x, y + 0.08, 0.02], rot: FLAT }).ring(0.025, 0.006, WHITE, { at: [x + 0.05, y + 0.04, 0.02] });
    }
    s.tube(0.035, 0.03, 0.07, WHITE, { at: [0.08, 0.13, -0.01], rot: [Math.PI, 0, 0] }, 12).ring(0.035, 0.006, '#3a6fd8', { at: [0.08, 0.06, -0.01], rot: FLAT });
  },
  smoreKit(s) {
    // 木盤上放著餅乾、巧克力和棉花糖，一支長籤插著烤焦的棉花糖
    s.box(0.32, 0.03, 0.22, WOOD, {}, 0.02);
    for (let i = 0; i < 3; i++) s.box(0.07, 0.015, 0.07, '#d9a058', { at: [-0.1, 0.03 + i * 0.015, -0.04] }, 0.005);
    s.box(0.08, 0.015, 0.05, '#5a3420', { at: [0.02, 0.03, -0.05] }, 0.004);
    for (let i = 0; i < 3; i++) s.tube(0.022, 0.022, 0.04, WHITE, { at: [0.08 + (i % 2) * 0.04, 0.03, 0.03 + i * 0.02] }, 10);
    s.tube(0.004, 0.004, 0.25, '#c8a070', { at: [0.1, 0.03, -0.08], rot: [0, 0, -1.0] }, 3);
    s.tube(0.025, 0.025, 0.045, '#d98a3a', { at: [0.29, 0.15, -0.08], rot: [0, 0, -1.0] }, 10);
  },
  campStove: (s, glow) => {
    // 小小的露營瓦斯爐，上面一個小平底鍋煎著荷包蛋
    s.tube(0.08, 0.08, 0.1, '#3a6fd8', {}, 12).tube(0.03, 0.03, 0.04, IRON, { at: [0, 0.1, 0] }, 8);
    for (const a of [0, 2.1, 4.2]) s.box(0.12, 0.01, 0.015, IRON, { at: [Math.cos(a) * 0.05, 0.14, Math.sin(a) * 0.05], rot: [0, -a, 0] }, 0);
    glow.tube(0.035, 0.02, 0.02, WHITE, { at: [0, 0.13, 0] }, 8);
    s.tube(0.11, 0.09, 0.03, IRON, { at: [0, 0.15, 0] }, 16).box(0.15, 0.015, 0.03, BARK, { at: [0.17, 0.17, 0] }, 0.005);
    s.ball(0.05, 0.01, 0.05, WHITE, { at: [0, 0.18, 0] }, 10).ball(0.02, 0.015, 0.02, '#ffc93c', { at: [0, 0.19, 0] }, 8);
  },

  bagBed(s) {
    // 捲成甜甜圈的睡袋貓窩，中間凹下去，邊上露出格子內裡
    s.ring(0.32, 0.15, SKY, { at: [0, 0.15, 0], rot: FLAT });
    s.ring(0.32, 0.12, '#ff9f6b', { at: [0, 0.2, 0], rot: FLAT }, 2.2);
    s.tube(0.3, 0.3, 0.06, SKY, {}, 18).ball(0.28, 0.05, 0.28, '#ffe6b0', { at: [0, 0.07, 0] }, 14);
    s.ball(0.12, 0.08, 0.1, WHITE, { at: [-0.25, 0.3, 0] }, 10);
  },
  cabinKennel(s) {
    // 圓木搭的小木屋狗窩：一根根原木疊起來，三角屋頂，前面有小門廊
    for (let i = 0; i < 5; i++) {
      for (const z of [-0.35, 0.35]) log(s, 0.06, 1.0, [-0.1, i * 0.12, z]);
      log(s, 0.06, 0.75, [-0.58, i * 0.12 + 0.06, 0], HALF);
    }
    for (let i = 0; i < 4; i++) for (const z of [-0.27, 0.27]) log(s, 0.06, 0.2, [0.38, i * 0.12 + 0.06, z], HALF);
    log(s, 0.06, 0.75, [0.38, 0.54, 0], HALF);
    for (const side of [-1, 1]) s.box(1.65, 0.06, 0.55, '#8a3a2a', { at: [0.12, 0.6, side * 0.22], rot: [-side * 0.65, 0, 0] }, 0.02);
    s.box(0.45, 0.05, 0.7, '#ffe6b0', { at: [0.66, 0, 0] }, 0.02);
    for (const z of [-0.36, 0.36]) s.box(0.05, 0.62, 0.05, BARK, { at: [0.88, 0, z] }, 0.01);
  },

  pondRaft(s, glow, _deco, move) {
    // 石頭圍起來的小湖，湖中間一艘小木筏上下漂著，筏上插著小旗、坐著一隻橡皮鴨，岸邊長著蘆葦
    disc(s, 1.0, 0.8, '#4a8ad8', 0, 0, 0.06);
    disc(s, 0.85, 0.66, '#6fb0f0', 0, 0, 0.065);
    ring(14, (a) => s.ball(0.13, 0.09, 0.13, ['#9a9aa0', '#b8b8c0'][Math.round(a * 3) % 2]!, { at: [Math.cos(a) * 0.98, 0.04, Math.sin(a) * 0.78] }, 6));
    for (const [x, z] of [[-0.75, -0.35], [-0.68, -0.48], [0.8, 0.3]] as const) for (let i = 0; i < 3; i++) s.tube(0.01, 0.012, 0.6 + i * 0.1, MOSS, { at: [x + i * 0.04, 0.05, z] }, 4).ball(0.025, 0.08, 0.025, BARK, { at: [x + i * 0.04, 0.7 + i * 0.1, z] }, 6);
    for (let i = 0; i < 5; i++) move.tube(0.07, 0.07, 0.9, WOOD, { at: [-0.45, 0.12, -0.28 + i * 0.14], rot: [0, 0, -HALF] }, 8);
    for (const x of [-0.3, 0.3]) move.box(0.06, 0.03, 0.72, BARK, { at: [x, 0.2, 0] }, 0.01);
    move.tube(0.015, 0.015, 0.8, BARK, { at: [-0.2, 0.2, 0] }, 5).tube(0.001, 0.15, 0.25, ORANGE, { at: [-0.05, 0.85, 0], rot: [0, 0, HALF], scale: [1, 1, 0.1] }, 3);
    move.ball(0.12, 0.1, 0.1, '#ffd23c', { at: [0.2, 0.3, 0.05] }, 10).ball(0.07, 0.07, 0.07, '#ffd23c', { at: [0.27, 0.43, 0.05] }, 10).tube(0.001, 0.035, 0.06, ORANGE, { at: [0.36, 0.43, 0.05], rot: [0, 0, -HALF] }, 6);
    move.box(0.25, 0.15, 0.2, RED, { at: [0.0, 0.2, -0.15] }, 0.03);
    glow.ball(0.04, 0.05, 0.04, WHITE, { at: [0.85, 0.75, -0.4] }, 6);
    s.tube(0.01, 0.01, 0.7, BARK, { at: [0.85, 0.05, -0.4] }, 4);
  },
};
