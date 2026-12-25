// 第三十七套家具：竹林熊貓。熊貓、竹節、蒸籠和包子，每件外形都不同。
import type { PandaKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { swing } from './stirring.ts';

const INK = '#2a2a30';
const BAMBOO = '#7cc24a';
const BAMBOO2 = '#5aa83a';
const NODE = '#4a8a2a';
const LEAF = '#3f9a3a';
const STRAW = '#d9b878';
const STEAM = '#c8a060';
const PINK = '#ffb3c4';
const RED = '#e8394a';
const CREAM = '#fff6e6';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 一根竹子：一節一節，頂上幾片葉子，沿 y 往上 */
function bamboo(s: Shape, h: number, at: [number, number, number], r = 0.05, leaves = true): void {
  const n = Math.max(2, Math.round(h / 0.3));
  for (let i = 0; i < n; i++) {
    s.tube(r, r, h / n - 0.01, i % 2 ? BAMBOO : BAMBOO2, { at: [at[0], at[1] + (i * h) / n, at[2]] }, 10);
    s.tube(r * 1.15, r * 1.15, 0.02, NODE, { at: [at[0], at[1] + ((i + 1) * h) / n - 0.015, at[2]] }, 10);
  }
  if (leaves) for (const [a, tilt] of [[0.5, 0.7], [2.4, 0.9], [4.2, 0.6]] as const) s.ball(0.16, 0.02, 0.05, LEAF, { at: [at[0] + Math.cos(a) * 0.12, at[1] + h - 0.05, at[2] + Math.sin(a) * 0.12], rot: [0, -a, tilt] }, 6);
}

/** 一隻坐著的熊貓，面朝 +x */
function panda(size = 1): Shape {
  const p = new Shape().ball(0.3 * size, 0.32 * size, 0.3 * size, WHITE, { at: [0, 0.32 * size, 0] }, 16);
  p.ball(0.31 * size, 0.12 * size, 0.31 * size, INK, { at: [0, 0.42 * size, 0] }, 14);
  p.ball(0.24 * size, 0.22 * size, 0.24 * size, WHITE, { at: [0.04 * size, 0.78 * size, 0] }, 16);
  for (const z of [-1, 1]) {
    p.ball(0.08 * size, 0.08 * size, 0.06 * size, INK, { at: [-0.02 * size, 0.98 * size, z * 0.17 * size] }, 10);
    p.ball(0.05 * size, 0.07 * size, 0.045 * size, INK, { at: [0.22 * size, 0.82 * size, z * 0.08 * size], rot: [z * 0.4, 0, 0] }, 8);
    p.ball(0.015 * size, 0.018 * size, 0.012 * size, WHITE, { at: [0.26 * size, 0.84 * size, z * 0.08 * size] }, 6);
    p.ball(0.03 * size, 0.02 * size, 0.03 * size, PINK, { at: [0.22 * size, 0.72 * size, z * 0.15 * size] }, 6);
    p.ball(0.1 * size, 0.16 * size, 0.08 * size, INK, { at: [0.2 * size, 0.42 * size, z * 0.2 * size], rot: [z * 0.3, 0, -0.6] }, 10);
    p.ball(0.11 * size, 0.08 * size, 0.1 * size, INK, { at: [0.18 * size, 0.06 * size, z * 0.18 * size] }, 10);
  }
  p.ball(0.035 * size, 0.025 * size, 0.03 * size, INK, { at: [0.27 * size, 0.76 * size, 0] }, 6);
  return p;
}

/** 一個蒸籠，原點在底面中心 */
function steamer(s: Shape, r: number, h: number, at: [number, number, number], lid = true): void {
  s.tube(r, r, h, STRAW, { at }, 20).ring(r, 0.02, STEAM, { at: [at[0], at[1] + 0.02, at[2]], rot: FLAT }).ring(r, 0.02, STEAM, { at: [at[0], at[1] + h - 0.01, at[2]], rot: FLAT });
  if (lid) s.ball(r, r * 0.3, r, STRAW, { at: [at[0], at[1] + h, at[2]] }, 16).tube(r * 0.15, r * 0.15, r * 0.35, STEAM, { at: [at[0], at[1] + h, at[2]] }, 8);
}

/** 一顆包子 */
function bun(s: Shape, r: number, at: [number, number, number]): void {
  s.ball(r, r * 0.7, r, CREAM, { at }, 12);
  for (let i = 0; i < 6; i++) s.ball(r * 0.15, r * 0.1, r * 0.5, '#f0e2c8', { at: [at[0] + Math.cos(i) * r * 0.4, at[1] + r * 0.55, at[2] + Math.sin(i) * r * 0.4], rot: [0, -i, 0.4] }, 5);
}

// ---------- 座位 ----------

const PANDA_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'round', arm: 'balls' },
  rug: [BAMBOO, CREAM], frame: INK, cushion: WHITE, arm: INK, top: CREAM, edge: INK, leg: BAMBOO2, stool: INK,
  back(s) {
    // 一隻好大的熊貓坐在沙發後面，兩手往前抱
    s.put(panda(1.75), { at: [-0.65, 0.05, 0] });
  },
  center: () => {
    const c = new Shape();
    bun(c, 0.05, [0, 0.03, 0]);
    return c;
  },
};

const BAMBOO_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'trestle', stool: 'basket', arm: 'rail' },
  rug: [BAMBOO2, STRAW], frame: BAMBOO2, cushion: STRAW, arm: BAMBOO, top: STRAW, edge: BAMBOO2, leg: BAMBOO2, stool: STRAW,
  back(s) {
    // 一整排高高低低的竹子當靠背，竹梢垂下葉子
    for (let i = 0; i < 9; i++) bamboo(s, 0.9 + Math.sin(i * 1.7) * 0.25 + 0.3, [-0.5 - (i % 2) * 0.08, 0.2, -0.8 + i * 0.2], 0.06, i % 2 === 0);
    for (const y of [0.55, 0.95]) s.box(0.06, 0.05, 1.8, STEAM, { at: [-0.44, y, 0] }, 0.02);
  },
  center: () => new Shape().tube(0.035, 0.035, 0.12, BAMBOO, {}, 8).tube(0.04, 0.04, 0.015, NODE, { at: [0, 0.06, 0] }, 8),
};

const BUN_DINING: DiningLook = {
  forms: { rug: 'round', table: 'drum' },
  rug: [STRAW, RED], top: STRAW, edge: STEAM, leg: STEAM,
  chair(s) {
    // 胖胖的白包子當坐墊，後面立著三層蒸籠當椅背
    s.tube(0.25, 0.27, 0.3, STRAW, {}, 16);
    bun(s, 0.27, [0, 0.38, 0]);
    for (let i = 0; i < 3; i++) steamer(s, 0.22, 0.2, [-0.3, 0.3 + i * 0.21, 0], i === 2);
  },
  center: () => {
    const c = new Shape();
    steamer(c, 0.06, 0.05, [0, 0, 0]);
    return c;
  },
};

const FACE_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'four' },
  rug: [WHITE, INK], top: WHITE, edge: INK, leg: INK,
  chair(s) {
    // 黑色圓凳，背後是一張圓圓的熊貓臉，黑眼圈、黑耳朵
    s.tube(0.24, 0.26, 0.42, INK, {}, 16).ball(0.25, 0.07, 0.25, WHITE, { at: [0, 0.42, 0] }, 14);
    s.ball(0.12, 0.38, 0.4, WHITE, { at: [-0.25, 0.95, 0] }, 18);
    for (const z of [-1, 1]) {
      s.ball(0.08, 0.12, 0.12, INK, { at: [-0.27, 1.3, z * 0.3] }, 10);
      s.ball(0.04, 0.1, 0.08, INK, { at: [-0.14, 1.0, z * 0.14], rot: [z * 0.5, 0, 0] }, 8).ball(0.02, 0.025, 0.02, WHITE, { at: [-0.11, 1.02, z * 0.14] }, 6);
      s.ball(0.02, 0.04, 0.05, PINK, { at: [-0.14, 0.86, z * 0.22] }, 6);
    }
    s.ball(0.03, 0.025, 0.04, INK, { at: [-0.13, 0.88, 0] }, 6);
  },
  center: () => new Shape().tube(0.03, 0.03, 0.08, BAMBOO, {}, 8).ball(0.05, 0.015, 0.02, LEAF, { at: [0.02, 0.09, 0], rot: [0, 0, 0.5] }, 5),
};

// ---------- 全部 23 件 ----------

export const PANDA_MODELS: Record<PandaKind, Build> = {
  pandaSeat: (s) => seatSet(s, PANDA_SEAT),
  bambooSeat: (s) => seatSet(s, BAMBOO_SEAT),
  bunDining: (s) => diningSet(s, BUN_DINING),
  pandaFaceDining: (s) => diningSet(s, FACE_DINING),

  pawRug(s) {
    // 米白色地毯上，一路走過的熊貓黑腳印
    s.box(2.2, 0.02, 1.5, CREAM, {}, 0.05);
    for (let i = 0; i < 6; i++) {
      const [x, z] = [-0.9 + i * 0.36, (i % 2 ? 0.25 : -0.25) + Math.sin(i * 0.8) * 0.1];
      s.ball(0.12, 0.02, 0.1, INK, { at: [x, 0.02, z] }, 10);
      for (let k = 0; k < 4; k++) s.ball(0.035, 0.02, 0.035, INK, { at: [x + 0.12, 0.02, z - 0.09 + k * 0.06] }, 6);
    }
  },
  bambooMat(s) {
    // 圓形竹蓆：一圈圈竹篾編起來，深淺交錯，中間印一個熊貓小臉
    for (let i = 0; i < 7; i++) s.tube(1.0 - i * 0.13, 1.0 - i * 0.13, 0.02 + i * 0.002, i % 2 ? STRAW : '#c8a060', {}, 32);
    ring(24, (a) => s.box(0.02, 0.022, 0.85, STEAM, { at: [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], rot: [0, -a + HALF, 0] }, 0));
    s.tube(0.2, 0.2, 0.04, WHITE, {}, 20);
    for (const x of [-1, 1]) s.ball(0.06, 0.02, 0.05, INK, { at: [0.02, 0.04, x * 0.07] }, 8).ball(0.06, 0.02, 0.06, INK, { at: [-0.15, 0.03, x * 0.15] }, 8);
    s.ball(0.025, 0.02, 0.03, INK, { at: [0.1, 0.04, 0] }, 6);
  },

  shootPot(s) {
    // 方竹盆裡冒出一根根尖尖的竹筍，包著一層層筍殼
    s.box(0.6, 0.3, 0.6, STEAM, {}, 0.03);
    for (let i = 0; i < 4; i++) s.box(0.62, 0.03, 0.62, i % 2 ? STRAW : '#b8904a', { at: [0, 0.05 + i * 0.07, 0] }, 0.01);
    for (const [x, z, h] of [[0, 0, 0.9], [-0.15, 0.12, 0.6], [0.16, -0.1, 0.7], [0.12, 0.15, 0.45]] as const) {
      for (let k = 0; k < 4; k++) s.tube(0.001, 0.12 - k * 0.02, h * (1 - k * 0.2), ['#c8a050', '#a8803a', '#d8b868', '#b8904a'][k]!, { at: [x, 0.3 + k * 0.05, z], rot: [0, k, 0] }, 6);
      s.tube(0.001, 0.02, 0.08, BAMBOO, { at: [x, 0.3 + h * 0.95, z] }, 5);
    }
  },
  mossPanda(s) {
    // 圓圓的苔球做成熊貓的樣子：綠苔身體、黑色苔耳朵和眼圈，坐在木盤上
    s.tube(0.35, 0.35, 0.06, STEAM, {}, 16);
    s.ball(0.3, 0.3, 0.3, '#6fbf4a', { at: [0, 0.36, 0] }, 16).ball(0.23, 0.22, 0.23, '#7fd05a', { at: [0, 0.82, 0] }, 14);
    for (const z of [-1, 1]) {
      s.ball(0.08, 0.08, 0.06, '#2f5a2a', { at: [-0.02, 1.02, z * 0.16] }, 8);
      s.ball(0.04, 0.06, 0.04, '#2f5a2a', { at: [0.2, 0.86, z * 0.08] }, 8);
    }
    s.ball(0.03, 0.025, 0.03, '#2f5a2a', { at: [0.23, 0.78, 0] }, 6);
    s.ball(0.06, 0.06, 0.04, PINK, { at: [0.15, 1.04, -0.1] }, 8);
  },

  bambooLamp(s, glow) {
    // 一根粗竹筒挖出一排圓洞當燈，燈光從洞裡透出來
    s.tube(0.22, 0.25, 0.08, STEAM, {}, 12);
    const n = 5;
    for (let i = 0; i < n; i++) {
      s.tube(0.15, 0.15, 0.33, i % 2 ? BAMBOO : BAMBOO2, { at: [0, 0.08 + i * 0.34, 0] }, 14);
      s.tube(0.17, 0.17, 0.03, NODE, { at: [0, 0.4 + i * 0.34, 0] }, 14);
      if (i > 0) for (const a of [0, 2.1, 4.2]) glow.tube(0.04, 0.04, 0.02, WHITE, { at: [Math.cos(a + i) * 0.15, 0.25 + i * 0.34, Math.sin(a + i) * 0.15], rot: [HALF, 0, -(a + i) + HALF] }, 10);
    }
    for (const [a, tilt] of [[0.8, 0.6], [3.5, 0.8]] as const) s.ball(0.22, 0.02, 0.07, LEAF, { at: [Math.cos(a) * 0.18, 1.8, Math.sin(a) * 0.18], rot: [0, -a, tilt] }, 6);
  },
  moonPanda(s, glow) {
    // 小熊貓坐在竹枝上，抱著一顆發光的圓月亮
    s.tube(0.25, 0.28, 0.08, STEAM, {}, 14);
    bamboo(s, 1.05, [0, 0.08, 0], 0.035, false);
    glow.ball(0.3, 0.3, 0.3, WHITE, { at: [0.05, 1.45, 0] }, 18);
    s.put(panda(0.45), { at: [-0.25, 1.15, 0] });
    for (const [a, tilt] of [[0.4, 0.8], [2.8, 0.6]] as const) s.ball(0.16, 0.02, 0.05, LEAF, { at: [Math.cos(a) * 0.1, 1.05, Math.sin(a) * 0.1], rot: [0, -a, tilt] }, 6);
  },

  steamerShelf(s, _glow, deco) {
    // 三層大蒸籠疊成的架子，每層前面打開，蓋子上插竹葉
    for (let i = 0; i < 3; i++) {
      const y = i * 0.55;
      s.tube(0.62, 0.62, 0.05, STRAW, { at: [0, y, 0], scale: [1.05, 1, 0.55] }, 24);
      s.tube(0.62, 0.62, 0.4, STRAW, { at: [0, y + 0.05, -0.22], scale: [1.05, 1, 0.18] }, 24);
      s.ring(0.62, 0.025, STEAM, { at: [0, y + 0.46, 0], rot: FLAT, scale: [1.05, 0.55, 1] });
    }
    s.ball(0.65, 0.15, 0.36, STRAW, { at: [0, 1.65, 0] }, 18).tube(0.06, 0.06, 0.12, STEAM, { at: [0, 1.75, 0] }, 8);
    s.ball(0.25, 0.02, 0.07, LEAF, { at: [0.15, 1.85, 0], rot: [0, 0.3, 0.6] }, 6);
    for (let i = 0; i < 3; i++) bun(deco, 0.08, [-0.3 + i * 0.3, 1.18, 0.1]);
  },
  bambooLadder(s, _glow, deco) {
    // 一座斜靠的竹梯架，橫桿上擺東西，頂上掛一串紅燈籠
    for (const x of [-0.6, 0.6]) for (const z of [-0.2, 0.2]) s.tube(0.04, 0.04, 1.75, BAMBOO2, { at: [x, 0, z], rot: [z > 0 ? 0.15 : -0.15, 0, 0] }, 8);
    for (const y of [0.35, 0.85, 1.35]) {
      s.box(1.3, 0.05, 0.4, STRAW, { at: [0, y, 0] }, 0.01);
      for (const x of [-0.6, 0.6]) s.tube(0.05, 0.05, 0.03, NODE, { at: [x, y + 0.02, 0] }, 8);
    }
    s.tube(0.03, 0.03, 1.3, BAMBOO, { at: [-0.65, 1.75, 0], rot: [0, 0, -HALF] }, 8);
    for (const x of [-0.35, 0.35]) s.tube(0.005, 0.005, 0.15, INK, { at: [x, 1.6, 0] }, 3).ball(0.08, 0.1, 0.08, RED, { at: [x, 1.52, 0] }, 10);
    deco.put(new Shape().tube(0.07, 0.07, 0.12, CREAM, {}, 12).ball(0.05, 0.03, 0.05, BAMBOO, { at: [0, 0.12, 0] }, 8), { at: [-0.3, 0.9, 0] }).put(new Shape().tube(0.08, 0.06, 0.1, RED, {}, 12), { at: [0.3, 0.9, 0] });
  },

  pandaBall(s) {
    // 熊貓趴在一顆大彩球上，四隻手腳抱緊，球可以滾來滾去
    s.ball(0.42, 0.42, 0.42, '#ffd23c', { at: [0, 0.42, 0] }, 20);
    for (let i = 0; i < 4; i++) s.ring(0.425, 0.04, [RED, '#3a8ad8', BAMBOO, PINK][i]!, { at: [0, 0.42, 0], rot: [0, (i * Math.PI) / 4, 0] });
    s.put(panda(0.7), { at: [-0.05, 0.6, 0], rot: [0, 0, -0.15] });
  },
  bambooSwing(s) {
    // 竹子搭的鞦韆架，坐板上鋪小坐墊，架上爬著藤蔓
    for (const x of [-0.6, 0.6]) {
      bamboo(s, 1.8, [x, 0, -0.3], 0.05, false);
      bamboo(s, 1.8, [x, 0, 0.3], 0.05, false);
      s.tube(0.04, 0.04, 0.6, BAMBOO2, { at: [x, 1.8, -0.3], rot: FLAT }, 8);
    }
    s.tube(0.05, 0.05, 1.3, BAMBOO, { at: [-0.65, 1.85, 0], rot: [0, 0, -HALF] }, 10);
    s.stir(swing([0, 1.85, 0], 0.12, 1.7, [1, 0, 0]), () => {
      for (const x of [-0.25, 0.25]) for (const z of [-0.12, 0.12]) s.tube(0.008, 0.008, 1.3, STEAM, { at: [x, 0.55, z] }, 4);
      s.box(0.65, 0.05, 0.35, STRAW, { at: [0, 0.52, 0] }, 0.02).ball(0.25, 0.05, 0.14, RED, { at: [0, 0.58, 0] }, 12);
    });
    for (let i = 0; i < 8; i++) s.ball(0.08, 0.02, 0.04, LEAF, { at: [-0.6 + i * 0.17, 1.82 - (i % 2) * 0.06, 0.05], rot: [0, i, 0.6] }, 6);
  },

  pandaScroll(s) {
    // 長長的掛軸，米色畫紙上畫著竹子和一隻在吃竹子的熊貓
    s.tube(0.025, 0.025, 0.7, STEAM, { at: [-0.35, 1.05, 0.03], rot: [0, 0, -HALF] }, 8).tube(0.03, 0.03, 0.75, INK, { at: [-0.375, 0.05, 0.03], rot: [0, 0, -HALF] }, 8);
    s.box(0.6, 1.0, 0.01, CREAM, { at: [0, 0.07, 0.03] }, 0);
    for (const x of [-0.18, -0.05]) for (let i = 0; i < 4; i++) s.box(0.025, 0.18, 0.01, '#5a8a4a', { at: [x, 0.3 + i * 0.19, 0.04] }, 0.005);
    s.put(panda(0.35), { at: [0.12, 0.15, 0.04], rot: [0, -HALF, 0], scale: [1, 1, 0.2] });
    s.tube(0.04, 0.04, 0.01, RED, { at: [0.2, 0.95, 0.04], rot: FLAT }, 4);
    s.tube(0.004, 0.004, 0.25, INK, { at: [0, 1.08, 0.03], rot: [0, 0, 0.6] }, 3).tube(0.004, 0.004, 0.25, INK, { at: [0, 1.08, 0.03], rot: [0, 0, -0.6] }, 3);
  },
  windChime(s) {
    // 一根橫竹吊著五支長短不同的竹管風鈴，中間掛一片竹葉
    s.tube(0.03, 0.03, 0.7, BAMBOO2, { at: [-0.35, 0.8, 0.12], rot: [0, 0, -HALF] }, 8);
    s.box(0.04, 0.12, 0.15, STEAM, { at: [0, 0.82, 0.05] }, 0.01);
    for (let i = 0; i < 5; i++) {
      const [x, len] = [-0.28 + i * 0.14, 0.3 + Math.abs(i - 2) * 0.08];
      // 五支竹管各晃各的
      s.stir(swing([x, 0.8, 0.12], 0.09, 1.9 + i * 0.13), () => {
        s.tube(0.004, 0.004, 0.12, '#8a6a4a', { at: [x, 0.68, 0.12] }, 3);
        s.tube(0.03, 0.03, len, i % 2 ? BAMBOO : BAMBOO2, { at: [x, 0.68 - len, 0.12] }, 8).tube(0.035, 0.035, 0.015, NODE, { at: [x, 0.68 - len / 2, 0.12] }, 8);
      });
    }
    s.tube(0.004, 0.004, 0.45, '#8a6a4a', { at: [0.07, 0.25, 0.14] }, 3).ball(0.12, 0.015, 0.04, LEAF, { at: [0.07, 0.2, 0.14], rot: [HALF, 0, HALF] }, 6).stir(swing([0.07, 0.75, 0.14], 0.15, 1.6), 2);
  },
  roundWindow(s) {
    // 圓形竹框窗，窗外是一片竹林剪影
    s.ring(0.45, 0.06, BAMBOO2, { at: [0, 0.5, 0.04] });
    ring(12, (a) => s.tube(0.065, 0.065, 0.02, NODE, { at: [Math.cos(a) * 0.45, 0.5 + Math.sin(a) * 0.45, 0.04], rot: FLAT }, 8));
    s.tube(0.42, 0.42, 0.02, '#dff3d0', { at: [0, 0.5, 0.0], rot: FLAT }, 28);
    for (const [x, h] of [[-0.25, 0.65], [-0.08, 0.8], [0.12, 0.7], [0.27, 0.55]] as const) {
      for (let i = 0; i < 4; i++) s.box(0.04, h / 4 - 0.01, 0.01, '#5a9a4a', { at: [x, 0.5 - 0.4 + Math.abs(x) * 0.3 + (i * h) / 4, 0.02] }, 0.005);
      s.ball(0.08, 0.02, 0.01, '#5a9a4a', { at: [x + 0.06, 0.1 + Math.abs(x) * 0.3 + h, 0.02], rot: [0, 0, -0.5] }, 5);
    }
  },

  bambooCup(s) {
    // 竹筒做的杯子，插一根竹吸管，杯身綁紅繩
    s.tube(0.08, 0.08, 0.2, BAMBOO, {}, 12).tube(0.09, 0.09, 0.02, NODE, { at: [0, 0.0, 0] }, 12).tube(0.075, 0.075, 0.005, '#d8e8b0', { at: [0, 0.198, 0] }, 12);
    s.ring(0.081, 0.008, RED, { at: [0, 0.1, 0], rot: FLAT });
    s.tube(0.01, 0.01, 0.2, '#a8c870', { at: [0.02, 0.12, 0], rot: [0, 0, -0.25] }, 6);
  },
  baoBasket(s) {
    // 一籠小蒸籠打開蓋子，裡面三顆包子，蓋子斜靠在旁邊
    steamer(s, 0.15, 0.08, [0, 0, 0], false);
    for (let i = 0; i < 3; i++) bun(s, 0.055, [Math.cos(i * 2.1) * 0.06, 0.09, Math.sin(i * 2.1) * 0.06]);
    s.ball(0.15, 0.04, 0.15, STRAW, { at: [0.14, 0.12, -0.1], rot: [0, 0, 1.2] }, 14);
  },
  brushStand(s) {
    // 竹製毛筆架上掛著三支毛筆，前面一方黑硯台
    s.box(0.32, 0.03, 0.1, STEAM, { at: [0, 0, -0.06] }, 0.01);
    for (const x of [-0.14, 0.14]) s.tube(0.012, 0.012, 0.3, BAMBOO2, { at: [x, 0.03, -0.06] }, 6);
    s.tube(0.015, 0.015, 0.32, BAMBOO, { at: [-0.16, 0.32, -0.06], rot: [0, 0, -HALF] }, 6);
    for (let i = 0; i < 3; i++) s.tube(0.008, 0.008, 0.18, STRAW, { at: [-0.08 + i * 0.08, 0.13, -0.06] }, 5).tube(0.012, 0.001, 0.05, INK, { at: [-0.08 + i * 0.08, 0.08, -0.06] }, 6);
    s.box(0.16, 0.03, 0.1, INK, { at: [0.05, 0, 0.08] }, 0.01).box(0.06, 0.035, 0.04, '#111111', { at: [0.08, 0, 0.08] }, 0.005);
  },

  basketBed(s) {
    // 竹編的圓籃子貓窩，邊緣捲一圈，裡面鋪熊貓花紋的軟墊
    s.tube(0.45, 0.38, 0.3, STRAW, {}, 20);
    for (let i = 0; i < 4; i++) s.ring(0.43 - i * 0.02, 0.014, STEAM, { at: [0, 0.06 + i * 0.07, 0], rot: FLAT });
    s.ring(0.45, 0.05, STEAM, { at: [0, 0.3, 0], rot: FLAT });
    s.ball(0.38, 0.06, 0.38, WHITE, { at: [0, 0.27, 0] }, 16);
    for (const [x, z] of [[0.15, 0.1], [-0.18, -0.05], [0.05, -0.2]] as const) s.ball(0.07, 0.03, 0.06, INK, { at: [x, 0.31, z] }, 8);
  },
  pandaPillow(s) {
    // 一個趴著的大熊貓抱枕，狗狗可以靠在它的肚子上睡
    s.ball(0.65, 0.22, 0.42, WHITE, { at: [0, 0.22, 0] }, 18);
    s.ball(0.3, 0.2, 0.43, INK, { at: [0.15, 0.24, 0] }, 14);
    s.ball(0.28, 0.25, 0.28, WHITE, { at: [0.6, 0.3, 0] }, 14);
    for (const z of [-1, 1]) {
      s.ball(0.07, 0.07, 0.05, INK, { at: [0.56, 0.53, z * 0.2] }, 8);
      s.ball(0.05, 0.07, 0.04, INK, { at: [0.84, 0.34, z * 0.09] }, 8);
      s.ball(0.15, 0.1, 0.12, INK, { at: [-0.5, 0.1, z * 0.3] }, 10);
      s.ball(0.12, 0.08, 0.1, INK, { at: [0.35, 0.08, z * 0.38] }, 10);
    }
    s.ball(0.04, 0.03, 0.04, INK, { at: [0.87, 0.26, 0] }, 6);
    s.ball(0.42, 0.06, 0.28, '#ffe6b0', { at: [-0.15, 0.08, 0.32] }, 12);
  },

  pandaSwing(s, _glow, _deco, move) {
    // 高高的竹子拱門上吊著一個大鞦韆，熊貓坐在上面一直盪，地上長滿竹叢
    for (const z of [-0.85, 0.85]) for (const x of [-0.22, 0.22]) bamboo(s, 2.5, [x, 0, z], 0.07, true);
    s.tube(0.07, 0.07, 1.9, BAMBOO2, { at: [0, 2.45, -0.95], rot: FLAT }, 10);
    for (const x of [-0.75, 0.75]) for (const z of [-0.45, 0.45]) bamboo(s, 0.6 + Math.abs(z) * 0.4, [x, 0, z], 0.03);
    disc(s, 1.1, 0.75, '#7fc86a', 0, 0, 0.03);
    for (const z of [-0.2, 0.2]) move.tube(0.01, 0.01, 1.7, STEAM, { at: [0, -1.7, z] }, 4);
    move.box(0.5, 0.06, 0.55, STRAW, { at: [0, -1.75, 0] }, 0.02);
    move.put(panda(0.75), { at: [0, -1.7, 0] });
  },
};
