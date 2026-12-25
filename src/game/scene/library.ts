// 第十六套家具：圖書館書房。高背閱讀椅、書堆、書桌、地球儀、大書櫃和老爺鐘，每件外形都不同。
import type { LibraryKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { longHand, shortHand, swing } from './stirring.ts';

const WALNUT = '#6b3f24';
const OAK = '#b07a45';
const LEATHER = '#8c2f2a';
const GREEN = '#2f6b4a';
const NAVY = '#2b3d6b';
const PAPER = '#fff6e0';
const BRASS = '#d4a845';
const INK = '#2a2530';
const SPINES = ['#b8423a', '#2f6b4a', '#2b3d6b', '#c98a2e', '#6b3f7a', '#8c5a3a', '#3f8a8a'];

/** 一本平放的書：彩色封面夾著米色書頁 */
function flatBook(s: Shape, w: number, h: number, d: number, color: string, at: [number, number, number], turn = 0): void {
  s.box(w, h, d, color, { at, rot: [0, turn, 0] }, 0.01);
  s.box(w - 0.03, h * 0.7, d - 0.02, PAPER, { at: [at[0] + Math.cos(turn) * 0.016, at[1] + h * 0.15, at[2] - Math.sin(turn) * 0.016], rot: [0, turn, 0] }, 0.005);
}

/** 一排站著的書，高矮和顏色輪流變 */
function bookRow(s: Shape, from: number, to: number, y: number, z: number, depth: number, seed: number): void {
  let x = from;
  for (let i = 0; x < to - 0.05; i++) {
    const w = 0.05 + ((i * 7 + seed) % 3) * 0.015;
    const h = 0.26 + ((i * 5 + seed) % 4) * 0.035;
    s.box(w, h, depth, SPINES[(i + seed) % SPINES.length]!, { at: [x + w / 2, y, z] }, 0.008);
    s.box(w + 0.002, 0.015, depth * 0.9, GOLD, { at: [x + w / 2, y + h * 0.75, z] }, 0);
    x += w + 0.008;
  }
}

// ---------- 座位 ----------

const READING_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'pedestal', stool: 'pedestal', arm: 'roll' },
  rug: [LEATHER, PAPER], frame: WALNUT, cushion: LEATHER, arm: LEATHER, top: OAK, edge: WALNUT, leg: WALNUT, stool: GREEN,
  back(s) {
    // 很高的翼背皮椅：兩側向前彎的耳朵，一顆顆釦子壓出格紋
    s.box(0.22, 1.25, 1.6, LEATHER, { at: [-0.45, 0.25, 0] }, 0.1);
    s.ball(0.12, 0.2, 0.8, LEATHER, { at: [-0.45, 1.48, 0] }, 16);
    for (const side of [-1, 1]) s.box(0.4, 0.55, 0.14, LEATHER, { at: [-0.3, 0.9, side * 0.77], rot: [0, side * 0.3, 0] }, 0.07);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) s.ball(0.025, 0.025, 0.025, BRASS, { at: [-0.33, 0.7 + row * 0.25, -0.56 + i * 0.28 + (row % 2) * 0.14 - 0.07] }, 6);
    for (const z of [-0.8, 0.8]) s.tube(0.04, 0.04, 0.25, WALNUT, { at: [-0.45, 0, z] }, 8);
  },
  center: () => {
    const c = new Shape();
    flatBook(c, 0.14, 0.03, 0.1, LEATHER, [0, 0, 0]);
    c.tube(0.03, 0.03, 0.06, WHITE, { at: [0.02, 0.03, 0] }, 10).ring(0.02, 0.006, WHITE, { at: [0.055, 0.06, 0] });
    return c;
  },
};

const BOOK_PILE_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'cube', arm: 'slab' },
  rug: [NAVY, PAPER], frame: OAK, cushion: GREEN, arm: NAVY, top: OAK, edge: WALNUT, leg: WALNUT, stool: LEATHER,
  back(s) {
    // 三疊大書歪歪的堆起來當靠背，最上面那本打開著
    for (const [z, n] of [[-0.5, 5], [0, 6], [0.5, 4]] as const) {
      for (let k = 0; k < n; k++) flatBook(s, 0.34, 0.17, 0.5, SPINES[(k * 3 + n) % SPINES.length]!, [-0.45, 0.2 + k * 0.17, z], ((k * 5 + n) % 3 - 1) * 0.08);
    }
    const open = new Shape();
    for (const side of [-1, 1]) open.box(0.3, 0.03, 0.22, PAPER, { at: [0, 0, side * 0.11], rot: [side * 0.18, 0, 0] }, 0.01);
    open.box(0.32, 0.02, 0.48, LEATHER, { at: [0, -0.02, 0] }, 0.01);
    s.put(open, { at: [-0.45, 1.25, 0] });
  },
  center: () => new Shape().tube(0.04, 0.03, 0.1, NAVY, {}, 10).tube(0.006, 0.006, 0.14, WHITE, { at: [0.01, 0.06, 0], rot: [0, 0, 0.3] }, 5).tube(0.006, 0.006, 0.14, '#ffd23f', { at: [-0.01, 0.06, 0.01], rot: [0.2, 0, -0.2] }, 5),
};

const DESK_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'trestle' },
  rug: [GREEN, PAPER], top: OAK, edge: WALNUT, leg: WALNUT,
  chair(s) {
    // 木頭圖書館椅：直條椅背、上緣彎彎的扶手
    for (const [x, z] of [[-0.2, -0.22], [-0.2, 0.22], [0.2, -0.22], [0.2, 0.22]] as const) s.tube(0.03, 0.03, 0.44, WALNUT, { at: [x, 0, z] }, 8);
    s.box(0.5, 0.06, 0.55, OAK, { at: [0, 0.42, 0] }, 0.03);
    for (const z of [-0.2, -0.1, 0, 0.1, 0.2]) s.box(0.04, 0.5, 0.05, OAK, { at: [-0.23, 0.48, z] }, 0.01);
    s.box(0.06, 0.08, 0.6, WALNUT, { at: [-0.23, 0.98, 0] }, 0.03);
    s.ring(0.3, 0.03, WALNUT, { at: [-0.23, 0.98, 0], rot: [0, Math.PI / 2, 0], scale: [1, 0.25, 1] }, Math.PI);
  },
  center: () => {
    const c = new Shape().tube(0.06, 0.07, 0.02, '#2f6b4a', {}, 12).tube(0.01, 0.01, 0.14, BRASS, { at: [0, 0.02, 0] }, 6);
    c.tube(0.04, 0.08, 0.06, '#2f8a5a', { at: [0, 0.14, 0] }, 12);
    return c;
  },
};

const GLOBE_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [NAVY, GOLD], top: WALNUT, edge: BRASS, leg: WALNUT,
  chair(s) {
    // 圓圓的皮製俱樂部椅，椅背是一整圈彎起來的弧
    s.tube(0.28, 0.3, 0.4, LEATHER, {}, 18).tube(0.27, 0.27, 0.08, '#a8443a', { at: [0, 0.4, 0] }, 18);
    s.ring(0.3, 0.09, LEATHER, { at: [0, 0.62, 0], rot: [Math.PI / 2, 0, Math.PI * 0.75], scale: [1, 1, 1.8] }, Math.PI * 1.1);
    for (let i = 0; i < 4; i++) s.ball(0.02, 0.02, 0.02, BRASS, { at: [Math.cos(i * 0.9 + 1.5) * 0.29, 0.3, Math.sin(i * 0.9 + 1.5) * 0.29] }, 6);
  },
  center: () => {
    const c = new Shape().tube(0.04, 0.05, 0.02, BRASS, {}, 10).tube(0.008, 0.008, 0.05, BRASS, { at: [0, 0.02, 0] }, 6);
    c.ball(0.07, 0.07, 0.07, '#4a9fd8', { at: [0, 0.12, 0] }, 14).ball(0.04, 0.03, 0.05, '#5ab36a', { at: [0.03, 0.14, 0.04] }, 8);
    c.ring(0.08, 0.006, BRASS, { at: [0, 0.12, 0], rot: [0, 0, 0.4] });
    return c;
  },
};

// ---------- 全部 20 件 ----------

export const LIBRARY_MODELS: Record<LibraryKind, Build> = {
  readingSeat: (s) => seatSet(s, READING_SEAT),
  bookPileSeat: (s) => seatSet(s, BOOK_PILE_SEAT),
  deskDining: (s) => diningSet(s, DESK_DINING),
  globeDining: (s) => diningSet(s, GLOBE_DINING),

  persianRug(s) {
    // 深紅底的長方毯：金色邊框、中間一朵菱形花，四角有小花
    s.box(2.4, 0.02, 1.7, LEATHER, {}, 0.01);
    s.box(2.2, 0.024, 1.5, NAVY, {}, 0.01).box(2.06, 0.028, 1.36, LEATHER, {}, 0.01);
    s.tube(0.5, 0.5, 0.032, GOLD, { rot: [0, Math.PI / 4, 0], scale: [1.3, 1, 0.9] }, 4);
    s.tube(0.32, 0.32, 0.036, NAVY, { rot: [0, Math.PI / 4, 0], scale: [1.3, 1, 0.9] }, 4);
    disc(s, 0.1, 0.1, GOLD, 0, 0, 0.04);
    for (const [x, z] of [[-0.85, -0.52], [0.85, -0.52], [-0.85, 0.52], [0.85, 0.52]] as const) disc(s, 0.09, 0.09, GOLD, x, z, 0.032);
    for (let i = 0; i < 12; i++) for (const x of [-1.21, 1.21]) s.box(0.06, 0.01, 0.02, PAPER, { at: [x, 0, -0.7 + i * 0.128] }, 0);
  },
  bookRug(s) {
    // 攤開的一本大書：兩頁微微翹起，上面有一行行字和一條緞帶書籤
    s.box(2.2, 0.02, 1.6, NAVY, {}, 0.03);
    for (const side of [-1, 1]) {
      s.box(1.0, 0.03, 1.45, PAPER, { at: [side * 0.53, 0.01, 0], rot: [0, 0, side * -0.03] }, 0.02);
      for (let i = 0; i < 8; i++) s.box(0.7 - (i % 3) * 0.12, 0.035, 0.03, '#b9a98a', { at: [side * 0.53 - ((i % 3) * 0.06) * side, 0.01, -0.55 + i * 0.15] }, 0);
    }
    s.box(0.08, 0.04, 1.0, LEATHER, { at: [0.05, 0.01, 0.4] }, 0.01);
  },

  ivyPlant(s) {
    // 一疊書當花台，頂上的小盆垂下長長的常春藤
    for (let k = 0; k < 4; k++) flatBook(s, 0.5 - k * 0.04, 0.13, 0.4 - k * 0.03, SPINES[k * 2]!, [0, k * 0.13, 0], (k % 2 ? 0.12 : -0.08));
    s.tube(0.14, 0.11, 0.2, '#d8784a', { at: [0, 0.52, 0] }, 14);
    s.ball(0.17, 0.12, 0.17, '#3f9a4a', { at: [0, 0.78, 0] }, 12);
    for (const [x, z, n] of [[0.16, 0.08, 6], [-0.15, 0.1, 5], [0.05, -0.16, 4]] as const) {
      for (let i = 0; i < n; i++) s.ball(0.05, 0.035, 0.02, i % 2 ? '#4fae5a' : '#3f9a4a', { at: [x + Math.sin(i) * 0.04 + Math.sign(x) * i * 0.02, 0.72 - i * 0.1, z], rot: [0, 0, i * 0.5] }, 6);
    }
  },
  fernStand(s) {
    // 細長三腳木花架上放著一盆蓬蓬的蕨類
    for (const a of [0.5, 2.6, 4.7]) s.tube(0.02, 0.025, 0.8, WALNUT, { at: [Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15], rot: [-Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12] }, 6);
    s.tube(0.2, 0.2, 0.04, WALNUT, { at: [0, 0.78, 0] }, 16).tube(0.16, 0.12, 0.2, PAPER, { at: [0, 0.82, 0] }, 14);
    ring(9, (a, i) => {
      const frond = new Shape().tube(0.006, 0.006, 0.4, '#2f8a4a', {}, 4);
      for (let k = 0; k < 5; k++) frond.ball(0.05 - k * 0.006, 0.012, 0.02, '#3fae5a', { at: [0, 0.08 + k * 0.07, 0] }, 6);
      s.put(frond, { at: [Math.cos(a) * 0.06, 1.0, Math.sin(a) * 0.06], rot: [Math.sin(a) * (0.9 + (i % 2) * 0.3), 0, -Math.cos(a) * (0.9 + (i % 2) * 0.3)] });
    });
  },

  bankerLamp(s, glow) {
    // 高高的黃銅立燈，頂上是彎彎的綠色玻璃燈罩
    s.tube(0.24, 0.26, 0.05, BRASS, {}, 18).tube(0.025, 0.025, 1.35, BRASS, { at: [0, 0.05, 0] }, 8);
    s.ring(0.15, 0.025, BRASS, { at: [0.15, 1.4, 0] }, Math.PI / 2);
    const shade = new Shape().tube(0.12, 0.12, 0.42, GREEN, { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1] }, 18, );
    s.put(shade, { at: [0.15, 1.5, -0.21], rot: [0, 0, 0], scale: [1, 0.55, 1] });
    s.box(0.25, 0.02, 0.44, BRASS, { at: [0.15, 1.43, 0] }, 0.01);
    glow.box(0.2, 0.02, 0.38, '#fff2c8', { at: [0.15, 1.41, 0] }, 0.01);
    s.tube(0.006, 0.006, 0.15, BRASS, { at: [0.15, 1.28, 0.15] }, 4).ball(0.02, 0.02, 0.02, BRASS, { at: [0.15, 1.27, 0.15] }, 6);
  },
  candleStand(s, glow) {
    // 黃銅三叉燭台：中間高、兩邊彎出去，各插一根白蠟燭
    s.tube(0.2, 0.24, 0.06, BRASS, {}, 18).tube(0.03, 0.05, 1.1, BRASS, { at: [0, 0.06, 0] }, 10);
    for (const y of [0.35, 0.7]) s.ball(0.06, 0.04, 0.06, BRASS, { at: [0, y, 0] }, 10);
    for (const side of [-1, 1]) s.ring(0.18, 0.02, BRASS, { at: [side * 0.18, 1.16, 0], rot: [0, side > 0 ? 0 : Math.PI, Math.PI] }, Math.PI / 2);
    for (const x of [-0.36, 0, 0.36]) {
      const y = x === 0 ? 1.3 : 1.16;
      s.tube(0.06, 0.04, 0.05, BRASS, { at: [x, y - 0.02, 0] }, 10).tube(0.035, 0.035, 0.24, PAPER, { at: [x, y, 0] }, 10);
      glow.ball(0.03, 0.06, 0.03, '#ffcc66', { at: [x, y + 0.3, 0] }, 8);
    }
  },

  bookcase(s, _glow, deco) {
    // 深色木頭大書櫃：三層，每層兩邊塞滿書，中間留給商品；頂上雕花
    s.box(1.4, 0.1, 0.55, WALNUT, {}, 0.02);
    for (const x of [-0.67, 0.67]) s.box(0.06, 2, 0.55, WALNUT, { at: [x, 0, 0] }, 0.01);
    s.box(1.4, 2, 0.04, '#55301b', { at: [0, 0, -0.26] }, 0.01);
    for (const y of [0.7, 1.25]) s.box(1.3, 0.04, 0.52, WALNUT, { at: [0, y - 0.04, 0] }, 0.01);
    s.box(1.5, 0.1, 0.6, WALNUT, { at: [0, 1.95, 0] }, 0.02);
    s.ring(0.2, 0.04, WALNUT, { at: [0, 2.05, 0] }, Math.PI);
    for (const [y, seed] of [[0.1, 0], [0.7, 2], [1.25, 4]] as const) {
      bookRow(s, -0.64, -0.38, y, -0.02, 0.4, seed);
      bookRow(s, 0.38, 0.64, y, -0.02, 0.4, seed + 1);
    }
    deco.box(0.3, 0.2, 0.3, SPINES[0]!, { at: [0, 0.1, 0] }, 0.01).ball(0.08, 0.08, 0.08, '#4a9fd8', { at: [0, 0.78, 0] }, 10);
  },
  cardCatalog(s, _glow, deco) {
    // 卡片索引櫃：一格一格的小抽屜，每格有黃銅把手和白色小標籤
    s.box(1.2, 1.15, 0.6, OAK, {}, 0.03).box(1.26, 0.06, 0.64, WALNUT, { at: [0, 1.14, 0] }, 0.02);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
      const [x, y] = [-0.48 + col * 0.24, 0.12 + row * 0.26];
      s.box(0.21, 0.22, 0.02, '#c48b55', { at: [x, y, 0.3] }, 0.01);
      s.box(0.08, 0.04, 0.005, PAPER, { at: [x, y + 0.13, 0.31] }, 0);
      s.ring(0.03, 0.008, BRASS, { at: [x, y + 0.07, 0.315] }, Math.PI);
    }
    deco.box(0.15, 0.1, 0.1, PAPER, { at: [0, 1.2, 0] }, 0.01);
  },

  bookWorm(s) {
    // 綠色圓滾滾的書蟲，戴著圓眼鏡，從一本書裡鑽出來
    flatBook(s, 0.5, 0.14, 0.4, NAVY, [-0.2, 0, 0]);
    for (let i = 0; i < 4; i++) s.ball(0.12 - i * 0.008, 0.12 - i * 0.008, 0.12 - i * 0.008, i % 2 ? '#8ad86b' : '#6bc65a', { at: [-0.05 + i * 0.12, 0.18 + Math.sin(i * 1.1) * 0.08, 0] }, 12);
    s.ball(0.15, 0.15, 0.15, '#8ad86b', { at: [0.42, 0.42, 0] }, 14);
    for (const z of [-0.06, 0.06]) {
      s.ring(0.045, 0.01, INK, { at: [0.56, 0.45, z], rot: [0, Math.PI / 2, 0] });
      s.ball(0.02, 0.02, 0.015, INK, { at: [0.56, 0.45, z] }, 6);
      s.tube(0.006, 0.006, 0.12, INK, { at: [0.4, 0.55, z * 1.3], rot: [z * 2, 0, -0.3] }, 4).ball(0.02, 0.02, 0.02, '#ff8fb8', { at: [0.37, 0.67, z * 1.8] }, 6);
    }
    s.ring(0.04, 0.01, LEATHER, { at: [0.55, 0.37, 0], rot: [0, Math.PI / 2, Math.PI] }, Math.PI);
  },
  grandClock(s) {
    // 高高的老爺鐘：圓鐘面、長長的玻璃門裡掛著金色鐘擺，頂上有尖頂
    s.box(0.6, 0.4, 0.42, WALNUT, {}, 0.03).box(0.46, 1.05, 0.34, WALNUT, { at: [0, 0.4, 0] }, 0.02);
    s.box(0.32, 0.85, 0.02, '#3a2418', { at: [0, 0.5, 0.17] }, 0.01);
    s.tube(0.008, 0.008, 0.55, BRASS, { at: [0, 0.75, 0.18] }, 4).tube(0.08, 0.08, 0.02, BRASS, { at: [0, 0.7, 0.18], rot: [Math.PI / 2, 0, 0] }, 14).stir(swing([0, 1.3, 0.18], 0.17, 3.1), 2);
    s.box(0.6, 0.55, 0.42, WALNUT, { at: [0, 1.45, 0] }, 0.03);
    s.tube(0.2, 0.2, 0.02, PAPER, { at: [0, 1.72, 0.21], rot: [Math.PI / 2, 0, 0] }, 24).ring(0.2, 0.02, BRASS, { at: [0, 1.72, 0.23] });
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; s.box(0.015, 0.035, 0.005, INK, { at: [Math.sin(a) * 0.16, 1.7 + Math.cos(a) * 0.16, 0.235], rot: [0, 0, -a] }, 0); }
    s.box(0.015, 0.12, 0.005, INK, { at: [0, 1.72, 0.24], rot: [0, 0, 0.6] }, 0).stir(shortHand([0, 1.72, 0.24])).box(0.012, 0.15, 0.005, INK, { at: [0, 1.72, 0.242], rot: [0, 0, -2.2] }, 0).stir(longHand([0, 1.72, 0.242]));
    s.tube(0.001, 0.32, 0.12, WALNUT, { at: [0, 2.0, 0], rot: [0, Math.PI / 4, 0], scale: [1.3, 1, 0.9] }, 4).ball(0.04, 0.04, 0.04, BRASS, { at: [0, 2.1, 0] }, 8);
  },

  mapFrame(s) {
    // 金框裡的世界地圖：淺藍海洋上幾塊綠色和米色的大陸
    s.box(1.2, 0.8, 0.05, BRASS, {}, 0.03).box(1.1, 0.7, 0.02, '#a9d8ea', { at: [0, 0.05, 0.03] }, 0.01);
    const lands: [number, number, number, number, string][] = [[-0.32, 0.5, 0.16, 0.12, '#8cc47a'], [-0.25, 0.24, 0.08, 0.13, '#d8c48a'], [0.08, 0.5, 0.1, 0.1, '#8cc47a'], [0.12, 0.28, 0.09, 0.14, '#d8c48a'], [0.34, 0.45, 0.16, 0.1, '#8cc47a'], [0.38, 0.18, 0.07, 0.05, '#d8c48a']];
    for (const [x, y, rx, ry, c] of lands) s.ball(rx, ry, 0.01, c, { at: [x, y, 0.045] }, 10);
    s.ring(0.06, 0.008, LEATHER, { at: [-0.42, 0.18, 0.05] });
    for (let i = 0; i < 4; i++) s.box(0.012, 0.1, 0.005, LEATHER, { at: [-0.42, 0.18, 0.05], rot: [0, 0, (i * Math.PI) / 4] }, 0);
  },
  wallClock(s) {
    // 圓形木框掛鐘，羅馬數字的位置用小金條代替
    s.tube(0.35, 0.35, 0.06, WALNUT, { at: [0, 0.35, 0], rot: [Math.PI / 2, 0, 0] }, 28);
    s.tube(0.3, 0.3, 0.02, PAPER, { at: [0, 0.35, 0.05], rot: [Math.PI / 2, 0, 0] }, 28);
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; s.box(0.02, i % 3 ? 0.04 : 0.07, 0.005, i % 3 ? INK : BRASS, { at: [Math.sin(a) * 0.25, 0.35 + Math.cos(a) * 0.25 - 0.02, 0.07], rot: [0, 0, -a] }, 0); }
    s.box(0.02, 0.16, 0.005, INK, { at: [0, 0.35, 0.075], rot: [0, 0, -0.8] }, 0).stir(shortHand([0, 0.35, 0.075])).box(0.016, 0.22, 0.005, INK, { at: [0, 0.35, 0.078], rot: [0, 0, 2.4] }, 0).stir(longHand([0, 0.35, 0.078]));
    s.ball(0.025, 0.025, 0.01, BRASS, { at: [0, 0.35, 0.08] }, 8);
  },
  bookLedge(s) {
    // 牆上的小木架：一排書、一盞小盆栽和一個書擋
    s.box(1.0, 0.04, 0.22, OAK, { at: [0, 0.05, 0.11] }, 0.01);
    for (const x of [-0.4, 0.4]) s.box(0.04, 0.12, 0.04, WALNUT, { at: [x, -0.05, 0.03], rot: [0.7, 0, 0] }, 0.01);
    bookRow(s, -0.45, 0.15, 0.09, 0.11, 0.17, 3);
    s.box(0.05, 0.18, 0.15, BRASS, { at: [0.2, 0.09, 0.11] }, 0.01);
    s.tube(0.07, 0.06, 0.1, '#d8784a', { at: [0.36, 0.09, 0.11] }, 12).ball(0.08, 0.07, 0.08, '#3f9a4a', { at: [0.36, 0.24, 0.11] }, 10);
  },

  bookStack(s) {
    // 歪歪的一小疊書，最上面放著眼鏡
    for (let k = 0; k < 4; k++) flatBook(s, 0.28 - k * 0.02, 0.06, 0.2 - k * 0.01, SPINES[k + 1]!, [0, k * 0.06, 0], (k - 1.5) * 0.12);
    for (const x of [-0.04, 0.04]) s.ring(0.03, 0.006, INK, { at: [x, 0.25, 0], rot: [Math.PI / 2, 0, 0] });
  },
  inkQuill(s) {
    // 圓墨水瓶插著一根白色羽毛筆
    s.tube(0.07, 0.08, 0.08, INK, {}, 14).tube(0.035, 0.035, 0.03, INK, { at: [0, 0.08, 0] }, 10);
    const quill = new Shape().tube(0.004, 0.004, 0.28, '#dddddd', {}, 4);
    for (let k = 0; k < 6; k++) quill.ball(0.035 - Math.abs(k - 3) * 0.006, 0.03, 0.006, WHITE, { at: [0, 0.12 + k * 0.03, 0] }, 6);
    s.put(quill, { at: [0, 0.08, 0], rot: [0, 0, -0.3] });
  },
  hourglass(s) {
    // 木框沙漏：上下兩個玻璃泡，上面剩一點沙、下面堆成小山
    for (const y of [0, 0.28]) s.tube(0.08, 0.08, 0.03, WALNUT, { at: [0, y, 0] }, 14);
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; s.tube(0.008, 0.008, 0.26, WALNUT, { at: [Math.cos(a) * 0.065, 0.03, Math.sin(a) * 0.065] }, 4); }
    s.tube(0.01, 0.05, 0.12, '#e6f4ff', { at: [0, 0.03, 0] }, 12).tube(0.05, 0.01, 0.12, '#e6f4ff', { at: [0, 0.15, 0] }, 12);
    s.tube(0.001, 0.04, 0.05, '#e8c070', { at: [0, 0.03, 0] }, 12).tube(0.02, 0.035, 0.04, '#e8c070', { at: [0, 0.2, 0] }, 12);
  },
};
