// 第三十四套家具：復古火車站。月台長椅、號誌燈、行李箱、站名牌和蒸汽火車頭，每件外形都不同。
import type { TrainKind } from '../furniture.ts';
import { GOLD, WHITE, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { longHand, shortHand } from './stirring.ts';

const GREEN = '#2f8a5a';
const DEEP = '#1f5a40';
const RED = '#d8363f';
const IRON = '#3a3f4a';
const STEEL = '#9aa3b0';
const WOOD = '#b0703a';
const LEATHER = '#a8562e';
const TAN = '#e0b878';
const CREAM = '#fff2d6';
const NAVY = '#2a3f7a';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 鐵鑄的捲捲花邊，在 x-y 平面 */
function scroll(s: Shape, at: [number, number, number], size: number, side = 1, color = IRON): void {
  s.ring(size, size * 0.18, color, { at, rot: [0, 0, side > 0 ? 0 : Math.PI] }, Math.PI * 1.5);
  s.ring(size * 0.5, size * 0.16, color, { at: [at[0] + side * size * 0.5, at[1], at[2]], rot: [0, 0, side > 0 ? Math.PI : 0] }, Math.PI);
}

/** 一個舊皮箱，原點在底面中心，把手朝上 */
function suitcase(w: number, h: number, d: number, color: string, sticker = RED): Shape {
  const c = new Shape().box(w, h, d, color, {}, 0.03);
  for (const x of [-w * 0.3, w * 0.3]) c.box(0.04, h + 0.01, d + 0.01, '#6a3a1e', { at: [x, 0, 0] }, 0.01);
  for (const x of [-w / 2 + 0.02, w / 2 - 0.02]) for (const y of [0.02, h - 0.06]) c.box(0.06, 0.06, d + 0.02, GOLD, { at: [x, y, 0] }, 0.01);
  c.ring(0.06, 0.015, '#6a3a1e', { at: [0, h, 0] }, Math.PI);
  c.tube(0.06, 0.06, 0.01, sticker, { at: [w * 0.12, h * 0.55, d / 2], rot: FLAT }, 12);
  return c;
}

/** 一根鐵軌枕木段：兩條鐵軌加枕木，沿 x 方向 */
function track(s: Shape, len: number, at: [number, number, number], gauge = 0.5): void {
  const n = Math.round(len / 0.25);
  for (let i = 0; i < n; i++) s.box(0.12, 0.04, gauge + 0.3, '#7a4a2a', { at: [at[0] - len / 2 + (i + 0.5) * (len / n), at[1], at[2]] }, 0.01);
  for (const z of [-gauge / 2, gauge / 2]) s.box(len, 0.04, 0.05, STEEL, { at: [at[0], at[1] + 0.04, at[2] + z] }, 0.01);
}

// ---------- 座位 ----------

const BENCH_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'trestle', stool: 'cube', arm: 'rail' },
  rug: [GREEN, CREAM], frame: IRON, cushion: WOOD, arm: IRON, top: WOOD, edge: IRON, leg: IRON, stool: WOOD,
  back(s) {
    // 月台木條長椅的椅背，兩邊鑄鐵捲花，上面掛著站名小牌
    for (let i = 0; i < 4; i++) s.box(0.06, 0.12, 1.7, WOOD, { at: [-0.48, 0.45 + i * 0.17, 0], rot: [0, 0, 0.1] }, 0.02);
    for (const z of [-0.88, 0.88]) {
      s.box(0.06, 1.0, 0.06, IRON, { at: [-0.5, 0.2, z] }, 0.01);
      scroll(s, [-0.48, 1.08, z], 0.12, z > 0 ? 1 : -1);
    }
    for (const z of [-0.4, 0.4]) s.tube(0.01, 0.01, 0.3, IRON, { at: [-0.52, 1.15, z] }, 4);
    s.box(0.04, 0.25, 1.1, NAVY, { at: [-0.52, 1.42, 0] }, 0.02).box(0.045, 0.2, 1.05, WHITE, { at: [-0.52, 1.445, 0] }, 0.01);
    for (let i = 0; i < 4; i++) s.box(0.05, 0.08, 0.12, NAVY, { at: [-0.5, 1.5, -0.3 + i * 0.2] }, 0.01);
  },
  center: () => new Shape().put(suitcase(0.12, 0.08, 0.05, LEATHER), {}),
};

const CABIN_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'four', stool: 'round', arm: 'roll' },
  rug: [RED, GOLD], frame: RED, cushion: '#b8323a', arm: RED, top: '#7a3a1e', edge: GOLD, leg: '#7a3a1e', stool: RED,
  back(s) {
    // 老式車廂包廂的牆：木壁板、一扇圓角車窗，上面是金色行李架
    s.box(0.15, 1.6, 1.8, '#7a3a1e', { at: [-0.55, 0.2, 0] }, 0.03);
    s.box(0.04, 0.55, 1.1, '#bfe6ff', { at: [-0.47, 0.85, 0] }, 0.08).box(0.03, 0.05, 1.14, GOLD, { at: [-0.46, 0.83, 0] }, 0.01).box(0.03, 0.05, 1.14, GOLD, { at: [-0.46, 1.4, 0] }, 0.01);
    s.box(0.02, 0.18, 0.5, '#8fd36a', { at: [-0.45, 0.88, -0.2] }, 0.05).box(0.02, 0.12, 0.3, '#6fbf5a', { at: [-0.45, 0.88, 0.25] }, 0.04);
    s.box(0.35, 0.03, 1.6, GOLD, { at: [-0.35, 1.65, 0] }, 0.01);
    for (const z of [-0.7, 0, 0.7]) s.box(0.3, 0.12, 0.03, GOLD, { at: [-0.4, 1.55, z] }, 0.01);
    s.put(suitcase(0.4, 0.2, 0.25, TAN, NAVY), { at: [-0.35, 1.68, -0.35], rot: [0, HALF, 0] });
  },
  center: () => new Shape().tube(0.045, 0.04, 0.06, WHITE, {}, 12).ring(0.03, 0.008, WHITE, { at: [0.05, 0.035, 0] }).tube(0.07, 0.07, 0.008, WHITE, {}, 14),
};

const DINER_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'pedestal' },
  rug: [NAVY, CREAM], top: CREAM, edge: GOLD, leg: IRON,
  chair(s) {
    // 餐車上的高背軟椅：深綠絨布拉扣，頂上一條金邊和小燈
    s.box(0.5, 0.42, 0.55, IRON, {}, 0.04).box(0.52, 0.1, 0.57, GREEN, { at: [0, 0.38, 0] }, 0.05);
    s.box(0.14, 0.9, 0.57, GREEN, { at: [-0.2, 0.42, 0] }, 0.06);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s.ball(0.02, 0.02, 0.02, DEEP, { at: [-0.12, 0.6 + r * 0.22, -0.18 + c * 0.18] }, 6);
    s.box(0.16, 0.04, 0.59, GOLD, { at: [-0.2, 1.32, 0] }, 0.02);
    s.tube(0.04, 0.05, 0.08, GOLD, { at: [-0.2, 1.36, 0] }, 10).ball(0.05, 0.05, 0.05, '#fff1a8', { at: [-0.2, 1.48, 0] }, 8);
  },
  center: () => new Shape().tube(0.02, 0.03, 0.12, '#cfeeff', {}, 10).ball(0.035, 0.03, 0.035, RED, { at: [0, 0.14, 0] }, 8).ball(0.02, 0.04, 0.01, GREEN, { at: [0.02, 0.16, 0] }, 6),
};

const TRUNK_DINING: DiningLook = {
  forms: { rug: 'square', table: 'drum' },
  rug: [TAN, LEATHER], top: TAN, edge: LEATHER, leg: '#6a3a1e',
  chair(s) {
    // 三個皮箱疊成座位，最大的一個立起來當椅背，貼滿旅行貼紙
    s.put(suitcase(0.6, 0.2, 0.5, LEATHER), {}).put(suitcase(0.55, 0.22, 0.45, TAN, NAVY), { at: [0, 0.2, 0], rot: [0, 0.15, 0] });
    s.put(suitcase(0.75, 0.2, 0.55, '#7a8a5a', GOLD), { at: [-0.25, 0.42, 0], rot: [0, HALF, -HALF] });
    for (const [y, z, c] of [[0.75, -0.15, RED], [0.95, 0.12, NAVY], [0.6, 0.15, GOLD]] as const) s.tube(0.07, 0.07, 0.01, c, { at: [-0.14, y, z], rot: [0, 0, HALF] }, 5);
  },
  center: () => new Shape().put(suitcase(0.1, 0.07, 0.05, TAN, NAVY), {}),
};

// ---------- 全部 23 件 ----------

export const TRAIN_MODELS: Record<TrainKind, Build> = {
  platformSeat: (s) => seatSet(s, BENCH_SEAT),
  cabinSeat: (s) => seatSet(s, CABIN_SEAT),
  dinerCarDining: (s) => diningSet(s, DINER_DINING),
  trunkDining: (s) => diningSet(s, TRUNK_DINING),

  railRug(s) {
    // 灰色碎石地毯上鋪著一段彎彎的鐵軌
    s.box(2.4, 0.02, 1.5, '#a8a8a8', {}, 0.02);
    for (let i = 0; i < 40; i++) s.ball(0.04, 0.015, 0.04, ['#8a8a8a', '#c0c0c0', '#9a8a7a'][i % 3]!, { at: [-1.1 + ((i * 53) % 22) / 10, 0.02, -0.65 + ((i * 17) % 13) / 10] }, 4);
    track(s, 2.3, [0, 0.02, 0]);
  },
  ticketRug(s) {
    // 一張超大的復古車票：米色底、紅色條紋、兩邊一排打孔的小洞
    s.box(2.2, 0.02, 1.4, CREAM, {}, 0.04);
    s.box(2.2, 0.025, 0.25, RED, { at: [0, 0, -0.45] }, 0.02);
    s.box(0.02, 0.025, 1.3, '#c8b088', { at: [0.55, 0, 0] }, 0);
    for (let i = 0; i < 9; i++) s.tube(0.03, 0.03, 0.026, '#c8b088', { at: [0.55, 0, -0.6 + i * 0.15] }, 8);
    for (let i = 0; i < 3; i++) s.box(1.1, 0.026, 0.06, NAVY, { at: [-0.35, 0, -0.1 + i * 0.18] }, 0.01);
    s.box(0.3, 0.026, 0.3, RED, { at: [0.85, 0, 0.3] }, 0.15);
  },

  barrowPlant(s) {
    // 老行李推車：兩個大輪子，車上擺三盆花
    for (const z of [-0.3, 0.3]) s.tube(0.2, 0.2, 0.05, IRON, { at: [0.3, 0.2, z], rot: FLAT }, 16).ball(0.04, 0.04, 0.06, GOLD, { at: [0.3, 0.2, z] }, 6);
    s.box(1.0, 0.06, 0.6, WOOD, { at: [0, 0.32, 0] }, 0.02);
    for (const z of [-0.28, 0.28]) s.tube(0.025, 0.025, 1.1, IRON, { at: [-0.45, 0.3, z], rot: [0, 0, 0.35] }, 6);
    s.tube(0.025, 0.025, 0.6, IRON, { at: [-0.83, 1.33, -0.3], rot: FLAT }, 6);
    [[-0.25, '#ff6f9a', 0.3], [0.05, GOLD, 0.45], [0.3, '#b27bff', 0.35]].forEach(([x, c, h]) => {
      s.tube(0.1, 0.08, 0.16, '#d9744a', { at: [x as number, 0.38, 0] }, 12);
      s.ball(0.12, h as number * 0.6, 0.12, '#4fae5a', { at: [x as number, 0.54, 0] }, 10);
      for (let k = 0; k < 4; k++) s.ball(0.035, 0.035, 0.035, c as string, { at: [(x as number) + Math.cos(k * 1.7) * 0.07, 0.54 + (h as number) * 0.45, Math.sin(k * 1.7) * 0.07] }, 6);
    });
  },
  hangingBasket(s) {
    // 黑色鑄鐵桿上伸出一支彎鉤，吊著一大籃垂下來的花
    s.tube(0.2, 0.25, 0.1, IRON, {}, 12).tube(0.035, 0.035, 1.7, IRON, { at: [0, 0.1, 0] }, 8);
    s.box(0.45, 0.04, 0.04, IRON, { at: [0.2, 1.7, 0] }, 0.01);
    scroll(s, [0.15, 1.58, 0], 0.08, 1);
    for (const a of [0, 2.1, 4.2]) s.tube(0.005, 0.005, 0.35, '#555555', { at: [0.4 + Math.cos(a) * 0.1, 1.33, Math.sin(a) * 0.1], rot: [Math.sin(a) * -0.25, 0, Math.cos(a) * 0.25] }, 3);
    s.ball(0.22, 0.14, 0.22, '#8a5a35', { at: [0.4, 1.28, 0] }, 14).ball(0.25, 0.12, 0.25, '#4fae5a', { at: [0.4, 1.35, 0] }, 14);
    for (let i = 0; i < 10; i++) {
      const a = i * 0.63;
      s.ball(0.04, 0.04, 0.04, ['#ff6f9a', WHITE, '#b27bff'][i % 3]!, { at: [0.4 + Math.cos(a) * 0.22, 1.25 - (i % 3) * 0.08, Math.sin(a) * 0.22] }, 6);
      s.tube(0.01, 0.01, 0.2, '#4fae5a', { at: [0.4 + Math.cos(a) * 0.22, 1.1 - (i % 3) * 0.08, Math.sin(a) * 0.22] }, 3);
    }
  },

  signalLamp(s, glow) {
    // 鐵道號誌：黑色柱子頂上三顆燈，綠燈亮著，旁邊有遮光帽
    s.box(0.4, 0.15, 0.4, '#808080', {}, 0.02).tube(0.05, 0.06, 1.2, IRON, { at: [0, 0.15, 0] }, 8);
    s.box(0.3, 0.75, 0.2, IRON, { at: [0, 1.3, 0] }, 0.08);
    [['#ff4a4a', 1.88], ['#ffcf3c', 1.65], ['#4adf7a', 1.42]].forEach(([c, y], i) => {
      if (i === 2) glow.tube(0.08, 0.08, 0.03, WHITE, { at: [0, y as number, 0.1], rot: FLAT }, 14);
      s.tube(0.08, 0.08, 0.025, c as string, { at: [0, y as number, 0.095], rot: FLAT }, 14);
      s.box(0.22, 0.02, 0.12, IRON, { at: [0, (y as number) + 0.1, 0.16] }, 0.01);
    });
    s.box(0.04, 0.5, 0.04, WHITE, { at: [0.18, 0.4, 0] }, 0.01).box(0.04, 0.12, 0.04, RED, { at: [0.18, 0.6, 0] }, 0.01);
  },
  gasLamp(s, glow) {
    // 月台上的高煤氣燈：綠色鑄鐵柱、四面玻璃燈箱、頂上尖帽
    s.tube(0.18, 0.24, 0.3, DEEP, {}, 8).tube(0.05, 0.07, 1.4, DEEP, { at: [0, 0.3, 0] }, 8);
    for (const y of [0.5, 1.0]) s.ring(0.07, 0.02, GOLD, { at: [0, y, 0], rot: FLAT });
    for (const side of [-1, 1]) s.box(0.2, 0.025, 0.025, DEEP, { at: [side * 0.08, 1.6, 0] }, 0.01);
    s.tube(0.13, 0.1, 0.06, DEEP, { at: [0, 1.7, 0] }, 4);
    glow.tube(0.14, 0.11, 0.32, WHITE, { at: [0, 1.76, 0], rot: [0, Math.PI / 4, 0] }, 4);
    for (let i = 0; i < 4; i++) s.box(0.02, 0.34, 0.02, DEEP, { at: [Math.cos((i * Math.PI) / 2 + Math.PI / 4) * 0.15, 1.75, Math.sin((i * Math.PI) / 2 + Math.PI / 4) * 0.15] }, 0.005);
    s.tube(0.001, 0.2, 0.2, DEEP, { at: [0, 2.08, 0], rot: [0, Math.PI / 4, 0] }, 4).ball(0.03, 0.03, 0.03, GOLD, { at: [0, 2.3, 0] }, 6);
  },

  steamerTrunk(s, _glow, deco) {
    // 一個立起來打開的大旅行箱，裡面隔成三層，箱蓋上貼滿貼紙
    s.box(1.1, 1.7, 0.1, LEATHER, { at: [0, 0, -0.25] }, 0.04);
    for (const x of [-0.55, 0.55]) s.box(0.1, 1.7, 0.55, LEATHER, { at: [x, 0, 0] }, 0.03);
    s.box(1.2, 0.1, 0.55, LEATHER, { at: [0, 1.6, 0] }, 0.03).box(1.2, 0.1, 0.55, LEATHER, { at: [0, 0, 0] }, 0.03);
    for (const y of [0.55, 1.1]) s.box(1.0, 0.04, 0.5, TAN, { at: [0, y, 0] }, 0.01);
    for (const y of [0.3, 1.4]) s.box(1.22, 0.06, 0.58, '#6a3a1e', { at: [0, y, 0] }, 0.01);
    for (const [x, y] of [[-0.6, 0.05], [0.6, 0.05], [-0.6, 1.62], [0.6, 1.62]] as const) s.box(0.12, 0.1, 0.58, GOLD, { at: [x, y, 0] }, 0.02);
    s.box(0.08, 1.7, 0.55, '#8a4a26', { at: [-0.85, 0, 0.3], rot: [0, -1.1, 0] }, 0.03);
    for (const [y, c] of [[0.4, RED], [0.9, NAVY], [1.3, GOLD]] as const) s.tube(0.08, 0.08, 0.01, c, { at: [-0.8, y, 0.55], rot: [0, -1.1, HALF] }, 6);
    deco.put(suitcase(0.3, 0.18, 0.2, TAN, RED), { at: [-0.2, 1.14, 0.05] }).ball(0.08, 0.06, 0.08, NAVY, { at: [0.25, 1.17, 0.05] }, 10);
  },
  newsKiosk(s, _glow, deco) {
    // 月台書報攤：綠色小亭子，斜屋頂，前面一排報紙雜誌
    s.box(1.3, 0.8, 0.6, GREEN, {}, 0.04).box(1.34, 0.05, 0.64, CREAM, { at: [0, 0.8, 0] }, 0.02);
    for (const x of [-0.62, 0.62]) s.box(0.06, 1.0, 0.06, DEEP, { at: [x, 0.8, -0.25] }, 0.01);
    s.box(1.5, 0.06, 0.85, RED, { at: [0, 1.8, 0.05], rot: [0.2, 0, 0] }, 0.02);
    for (let i = 0; i < 8; i++) s.tube(0.001, 0.09, 0.1, i % 2 ? CREAM : RED, { at: [-0.65 + i * 0.185, 1.67, 0.45], rot: [Math.PI, 0, 0] }, 12);
    s.box(1.1, 0.25, 0.04, CREAM, { at: [0, 1.4, -0.27] }, 0.02);
    for (let i = 0; i < 4; i++) s.box(0.18, 0.04, 0.01, NAVY, { at: [-0.35 + i * 0.23, 1.5, -0.245] }, 0);
    for (let i = 0; i < 5; i++) s.box(0.2, 0.28, 0.02, [WHITE, '#ffd6dc', '#cfeaff', '#fff1a8', WHITE][i]!, { at: [-0.5 + i * 0.25, 0.4, 0.31], rot: [-0.15, 0, 0] }, 0.01);
    for (let i = 0; i < 3; i++) deco.box(0.22, 0.04, 0.3, [WHITE, '#cfeaff', '#ffd6dc'][i]!, { at: [-0.35 + i * 0.35, 0.86, 0.05] }, 0.01);
  },

  handcar(s) {
    // 鐵軌上的手搖車：小平台、中間一個翹翹板手把，上上下下推
    track(s, 1.5, [0, 0, 0], 0.55);
    for (const x of [-0.4, 0.4]) for (const z of [-0.28, 0.28]) s.tube(0.12, 0.12, 0.04, RED, { at: [x, 0.18, z], rot: FLAT }, 14);
    s.box(1.1, 0.08, 0.7, WOOD, { at: [0, 0.22, 0] }, 0.02);
    for (const x of [-0.5, 0.5]) s.box(0.04, 0.15, 0.7, GOLD, { at: [x, 0.3, 0] }, 0.01);
    s.box(0.12, 0.6, 0.12, RED, { at: [0, 0.3, 0] }, 0.02);
    s.tube(0.03, 0.03, 1.2, IRON, { at: [-0.58, 0.9, 0], rot: [0, 0, -HALF - 0.12] }, 8);
    for (const x of [-0.58, 0.58]) s.tube(0.025, 0.025, 0.6, IRON, { at: [x, 0.9 + x * 0.12, -0.3], rot: FLAT }, 6);
  },
  steamLoco(s) {
    // 一台可以爬上去的小蒸汽火車頭：圓鍋爐、高煙囪、紅色駕駛室和排障器
    for (const x of [-0.6, -0.1, 0.4]) for (const z of [-0.38, 0.38]) s.tube(0.22, 0.22, 0.06, RED, { at: [x, 0.22, z], rot: FLAT }, 18).ball(0.05, 0.05, 0.07, GOLD, { at: [x, 0.22, z] }, 6);
    s.box(1.6, 0.12, 0.7, IRON, { at: [0, 0.3, 0] }, 0.02);
    s.tube(0.33, 0.33, 1.05, IRON, { at: [0.55, 0.75, 0], rot: [0, 0, -HALF] }, 20);
    for (const x of [0.1, 0.4, 0.75]) s.ring(0.335, 0.025, GOLD, { at: [x, 0.75, 0], rot: [0, HALF, 0] });
    s.tube(0.25, 0.25, 0.04, '#55606e', { at: [1.07, 0.75, 0], rot: [0, 0, -HALF] }, 18).ball(0.07, 0.07, 0.04, '#fff1a8', { at: [1.12, 0.85, 0] }, 8);
    s.tube(0.14, 0.09, 0.45, IRON, { at: [0.85, 1.05, 0] }, 14).tube(0.16, 0.16, 0.06, GOLD, { at: [0.85, 1.48, 0] }, 14);
    s.ball(0.12, 0.1, 0.12, GOLD, { at: [0.45, 1.08, 0] }, 10);
    s.box(0.65, 0.95, 0.8, RED, { at: [-0.45, 0.42, 0] }, 0.04).box(0.8, 0.08, 0.95, IRON, { at: [-0.45, 1.37, 0] }, 0.03);
    for (const z of [-0.41, 0.41]) s.box(0.35, 0.3, 0.02, '#bfe6ff', { at: [-0.45, 0.95, z] }, 0.05);
    for (let i = 0; i < 4; i++) s.box(0.04, 0.25, 0.04, IRON, { at: [1.1, 0.12, -0.24 + i * 0.16], rot: [0, 0, 0.5] }, 0.01);
    for (const [x, y, r] of [[0.95, 1.62, 0.13], [1.05, 1.8, 0.16], [1.2, 1.98, 0.2]] as const) s.ball(r, r * 0.8, r, '#f2f4f8', { at: [x, y, 0] }, 10);
  },

  stationClock(s) {
    // 月台的雙面圓鐘，從牆上伸出的鐵臂吊著
    s.box(0.1, 0.12, 0.08, IRON, { at: [0, 0.9, 0.02] }, 0.02).box(0.05, 0.04, 0.45, IRON, { at: [0, 0.95, 0.25] }, 0.01);
    scroll(s, [0, 0.8, 0.15], 0.08, 1);
    const face = new Shape().tube(0.28, 0.28, 0.12, IRON, { rot: [0, 0, HALF] }, 24);
    for (const x of [-0.065, 0.065]) {
      face.tube(0.24, 0.24, 0.01, CREAM, { at: [x, 0, 0], rot: [0, 0, HALF] }, 24);
      for (let i = 0; i < 12; i++) face.box(0.005, 0.04, 0.012, IRON, { at: [x * 1.07, Math.cos((i * Math.PI) / 6) * 0.19, Math.sin((i * Math.PI) / 6) * 0.19], rot: [(i * Math.PI) / 6, 0, 0] }, 0);
      face.box(0.006, 0.14, 0.02, IRON, { at: [x * 1.1, 0, 0], rot: [0.6, 0, 0] }, 0).stir(shortHand([x * 1.1, 0, 0], [-Math.sign(x), 0, 0])).box(0.006, 0.18, 0.015, RED, { at: [x * 1.1, 0, 0], rot: [-1.9, 0, 0] }, 0).stir(longHand([x * 1.1, 0, 0], [-Math.sign(x), 0, 0]));
    }
    s.put(face, { at: [0, 0.55, 0.42] });
    s.tube(0.01, 0.01, 0.12, IRON, { at: [0, 0.83, 0.42] }, 4);
  },
  timetable(s) {
    // 黑色翻牌時刻表：一行行白字小牌，頂上寫著出發
    s.box(1.1, 0.75, 0.06, IRON, {}, 0.03).box(1.0, 0.12, 0.02, '#ffcf3c', { at: [0, 0.6, 0.04] }, 0.01);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 9; c++) {
        s.box(0.085, 0.09, 0.02, '#1f2228', { at: [-0.44 + c * 0.1 + (c > 4 ? 0.03 : 0), 0.06 + r * 0.13, 0.04] }, 0.005);
        if ((r * 7 + c * 3) % 4) s.box(0.05, 0.015, 0.005, WHITE, { at: [-0.44 + c * 0.1 + (c > 4 ? 0.03 : 0), 0.1 + r * 0.13, 0.05] }, 0);
      }
    }
    s.tube(0.02, 0.02, 0.005, '#4adf7a', { at: [0.48, 0.66, 0.06], rot: FLAT }, 8);
  },
  nameBoard(s) {
    // 白底藍邊的站名牌，左右兩個箭頭指往上一站和下一站
    s.box(1.3, 0.4, 0.04, NAVY, { at: [0, 0.15, 0] }, 0.03).box(1.2, 0.3, 0.02, WHITE, { at: [0, 0.2, 0.03] }, 0.02);
    s.box(0.7, 0.08, 0.01, NAVY, { at: [0, 0.33, 0.045] }, 0.01);
    s.box(0.4, 0.04, 0.01, NAVY, { at: [0, 0.25, 0.045] }, 0.01);
    for (const side of [-1, 1]) {
      s.box(0.2, 0.03, 0.01, RED, { at: [side * 0.42, 0.24, 0.045] }, 0);
      s.tube(0.001, 0.045, 0.06, RED, { at: [side * 0.55, 0.255, 0.045], rot: [0, 0, -side * HALF], scale: [1, 1, 0.15] }, 3);
    }
    for (const x of [-0.5, 0.5]) s.box(0.04, 0.4, 0.04, IRON, { at: [x, 0.55, 0.02] }, 0.01);
  },

  conductorCap(s) {
    // 木頭小支架上掛著列車長帽：深藍帽身、黑帽簷、金色徽章
    s.tube(0.08, 0.1, 0.02, WOOD, {}, 14).tube(0.015, 0.015, 0.2, WOOD, { at: [0, 0.02, 0] }, 6);
    s.tube(0.12, 0.1, 0.1, NAVY, { at: [0, 0.2, 0] }, 18).tube(0.125, 0.125, 0.02, GOLD, { at: [0, 0.2, 0] }, 18);
    s.ball(0.11, 0.015, 0.07, '#1f2228', { at: [0, 0.2, 0.1] }, 12);
    s.put(new Shape().tube(0.025, 0.025, 0.01, GOLD, { rot: FLAT }, 5), { at: [0, 0.26, 0.11], rot: [-0.2, 0, 0] });
  },
  railBento(s) {
    // 鐵路便當：木頭方盒打開，白飯、炸豬排、蛋和青菜，旁邊一雙筷子
    s.box(0.3, 0.06, 0.22, WOOD, {}, 0.01).box(0.28, 0.02, 0.2, '#fff8ea', { at: [0, 0.04, 0] }, 0.01);
    s.ball(0.06, 0.03, 0.08, WHITE, { at: [-0.07, 0.06, 0] }, 8).ball(0.012, 0.012, 0.012, RED, { at: [-0.07, 0.09, 0] }, 6);
    s.box(0.1, 0.025, 0.07, '#d9943a', { at: [0.06, 0.06, -0.04], rot: [0, 0.2, 0] }, 0.01);
    s.ball(0.035, 0.015, 0.035, '#ffd84a', { at: [0.06, 0.07, 0.05] }, 8).ball(0.03, 0.02, 0.02, '#4fae5a', { at: [0.11, 0.07, 0.05] }, 6);
    s.box(0.3, 0.02, 0.22, '#7a4a2a', { at: [-0.05, 0, -0.2], rot: [0, 0.15, 0] }, 0.01);
    for (const z of [0.15, 0.17]) s.box(0.26, 0.008, 0.008, '#e0b878', { at: [0, 0.01, z], rot: [0, 0.05, 0] }, 0);
  },
  handLantern(s, glow) {
    // 列車長手提的油燈：紅色燈罩、圓圓的玻璃、上面一個提環
    s.tube(0.09, 0.1, 0.04, RED, {}, 14);
    for (let i = 0; i < 4; i++) s.box(0.015, 0.16, 0.015, RED, { at: [Math.cos((i * Math.PI) / 2) * 0.075, 0.04, Math.sin((i * Math.PI) / 2) * 0.075] }, 0);
    glow.ball(0.07, 0.08, 0.07, WHITE, { at: [0, 0.12, 0] }, 12);
    s.tube(0.1, 0.06, 0.06, RED, { at: [0, 0.2, 0] }, 14).tube(0.02, 0.03, 0.04, RED, { at: [0, 0.26, 0] }, 8);
    s.ring(0.07, 0.01, IRON, { at: [0, 0.3, 0] }, Math.PI);
  },

  trunkBed(s) {
    // 打開的老皮箱當貓床：箱底鋪格子軟墊，箱蓋立起來靠在後面
    s.box(0.95, 0.25, 0.65, LEATHER, {}, 0.04);
    s.box(0.85, 0.06, 0.55, '#ffe6b0', { at: [0, 0.2, 0] }, 0.03);
    for (let i = 0; i < 4; i++) s.box(0.04, 0.065, 0.55, i % 2 ? RED : NAVY, { at: [-0.3 + i * 0.2, 0.2, 0] }, 0.01);
    s.box(0.95, 0.65, 0.08, LEATHER, { at: [0, 0.22, -0.36], rot: [-0.15, 0, 0] }, 0.04);
    for (const x of [-0.3, 0.3]) s.box(0.05, 0.66, 0.09, '#6a3a1e', { at: [x, 0.22, -0.36], rot: [-0.15, 0, 0] }, 0.01);
    for (const [x, c] of [[-0.15, RED], [0.15, GOLD]] as const) s.tube(0.08, 0.08, 0.01, c, { at: [x, 0.6, -0.27], rot: [HALF - 0.15, 0, 0] }, 7);
    for (const x of [-0.46, 0.46]) s.box(0.06, 0.08, 0.67, GOLD, { at: [x, 0.02, 0] }, 0.01);
  },
  cabooseKennel(s) {
    // 紅色守車小狗屋：拱形車頂、頂上小瞭望窗，前面是有欄杆的小陽台，狗狗趴在陽台墊子上
    for (const x of [-0.35, 0.35]) for (const z of [-0.36, 0.36]) s.tube(0.14, 0.14, 0.05, IRON, { at: [x, 0.14, z], rot: FLAT }, 14);
    s.box(1.25, 0.08, 0.8, IRON, { at: [0, 0.2, 0] }, 0.02);
    s.box(0.75, 0.6, 0.72, RED, { at: [-0.22, 0.28, 0] }, 0.04);
    s.tube(0.4, 0.4, 0.8, '#8a1f2a', { at: [-0.62, 0.85, 0], rot: [0, 0, -HALF], scale: [0.3, 1, 1] }, 20);
    s.box(0.35, 0.28, 0.42, RED, { at: [-0.25, 0.95, 0] }, 0.03).box(0.42, 0.05, 0.5, '#8a1f2a', { at: [-0.25, 1.23, 0] }, 0.02);
    for (const z of [-0.215, 0.215]) s.box(0.22, 0.13, 0.02, '#bfe6ff', { at: [-0.25, 1.02, z] }, 0.03);
    for (const z of [-0.37, 0.37]) s.box(0.3, 0.18, 0.02, '#bfe6ff', { at: [-0.22, 0.6, z] }, 0.04);
    s.box(0.02, 0.4, 0.3, '#3a1a1a', { at: [0.16, 0.32, 0] }, 0.1);
    s.box(0.45, 0.06, 0.7, '#ffe6b0', { at: [0.38, 0.28, 0] }, 0.03);
    for (const z of [-0.36, 0.36]) s.box(0.45, 0.04, 0.04, GOLD, { at: [0.38, 0.6, z] }, 0.01);
    s.box(0.04, 0.04, 0.76, GOLD, { at: [0.6, 0.6, 0] }, 0.01);
    for (const [x, z] of [[0.6, -0.36], [0.6, 0.36], [0.6, 0], [0.38, -0.36], [0.38, 0.36]] as const) s.box(0.03, 0.34, 0.03, GOLD, { at: [x, 0.28, z] }, 0.01);
    s.ball(0.05, 0.05, 0.05, '#fff1a8', { at: [0.18, 0.8, 0.3] }, 8);
  },

  turntable(s, glow, _deco, move) {
    // 圓形的火車轉車台，坑裡一段鐵軌載著小火車頭一直轉，周圍一圈小燈
    s.tube(1.05, 1.05, 0.12, '#8a8a8a', {}, 32).tube(0.95, 0.95, 0.13, '#5a5f68', {}, 32);
    ring(16, (a) => glow.ball(0.035, 0.035, 0.035, WHITE, { at: [Math.cos(a) * 1.0, 0.14, Math.sin(a) * 1.0] }, 6));
    move.tube(0.94, 0.94, 0.05, '#7a6a5a', { at: [0, 0.12, 0] }, 32);
    track(move, 1.8, [0, 0.17, 0], 0.4);
    const loco = new Shape();
    for (const x of [-0.25, 0.1, 0.4]) for (const z of [-0.2, 0.2]) loco.tube(0.11, 0.11, 0.04, RED, { at: [x, 0.11, z], rot: FLAT }, 12);
    loco.box(0.9, 0.06, 0.38, IRON, { at: [0.05, 0.12, 0] }, 0.01);
    loco.tube(0.17, 0.17, 0.55, GREEN, { at: [0.55, 0.33, 0], rot: [0, 0, -HALF] }, 16).ring(0.17, 0.015, GOLD, { at: [0.3, 0.33, 0], rot: [0, HALF, 0] });
    loco.tube(0.07, 0.05, 0.22, IRON, { at: [0.45, 0.48, 0] }, 10).tube(0.08, 0.08, 0.03, GOLD, { at: [0.45, 0.69, 0] }, 10);
    loco.box(0.32, 0.45, 0.4, GREEN, { at: [-0.2, 0.18, 0] }, 0.03).box(0.4, 0.04, 0.46, IRON, { at: [-0.2, 0.63, 0] }, 0.02);
    for (const z of [-0.205, 0.205]) loco.box(0.15, 0.13, 0.01, '#bfe6ff', { at: [-0.2, 0.42, z] }, 0.02);
    move.put(loco, { at: [-0.1, 0.21, 0] });
    s.box(0.25, 0.6, 0.06, IRON, { at: [0.75, 0.12, 0.75] }, 0.01).box(0.3, 0.2, 0.08, WHITE, { at: [0.75, 0.72, 0.75] }, 0.02);
  },
};
