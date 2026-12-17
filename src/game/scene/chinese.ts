// 第十三套家具：中華茶樓。圈椅、屏風、八仙桌、轉盤圓桌、宮燈、多寶格、醒獅和小龍舟，每件外形都不同。
import type { ChineseKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const RED = '#c8282e';
const LACQUER = '#7a1f1f';
const ROSEWOOD = '#5a2a1c';
const JADE = '#4fb39a';
const CREAM = '#fbecd0';
const INK = '#2a2a33';
const YELLOW = '#ffcf3f';
const BLUE = '#2f5f9e';

// ---------- 座位 ----------

const ROUND_BACK: SeatLook = {
  forms: { rug: 'fringe', table: 'four', stool: 'pedestal', arm: 'rail' },
  rug: [GOLD, RED], frame: ROSEWOOD, cushion: RED, arm: ROSEWOOD, top: ROSEWOOD, edge: LACQUER, leg: ROSEWOOD, stool: ROSEWOOD,
  back(s) {
    // 圈椅：一條彎彎的木頭扶手從右繞到左，中間一片雕花靠背板
    s.ring(0.82, 0.045, ROSEWOOD, { at: [0.15, 0.95, 0], rot: [Math.PI / 2, 0, 0], scale: [0.7, 1, 1] }, Math.PI);
    s.ring(0.82, 0.045, ROSEWOOD, { at: [0.15, 0.95, 0], rot: [Math.PI / 2, 0, Math.PI / 2], scale: [1, 0.7, 1] }, 0.01);
    s.box(0.06, 0.7, 0.5, ROSEWOOD, { at: [-0.42, 0.3, 0] }, 0.03);
    s.ring(0.14, 0.03, GOLD, { at: [-0.38, 0.75, 0], rot: [0, Math.PI / 2, 0] });
    for (const z of [-0.8, 0.8]) s.tube(0.03, 0.03, 0.55, ROSEWOOD, { at: [0.2, 0.4, z] }, 6);
  },
  center: () => new Shape().tube(0.05, 0.03, 0.05, WHITE, {}, 12).tube(0.03, 0.05, 0.04, BLUE, { at: [0, 0.05, 0] }, 12),
};

const SCREEN_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'trestle', stool: 'cube', arm: 'slab' },
  rug: [LACQUER, CREAM], frame: LACQUER, cushion: '#e8a33d', arm: LACQUER, top: ROSEWOOD, edge: GOLD, leg: ROSEWOOD, stool: RED,
  back(s) {
    // 四片摺疊屏風，米白底上畫著山和一枝梅花
    for (let i = 0; i < 4; i++) {
      const z = -0.66 + i * 0.44;
      const panel = new Shape().box(0.05, 1.45, 0.42, LACQUER, {}, 0.02).box(0.04, 1.2, 0.34, CREAM, { at: [0.012, 0.13, 0] }, 0.01);
      s.put(panel, { at: [-0.45 + (i % 2) * 0.06, 0.15, z], rot: [0, (i % 2 ? 0.2 : -0.2), 0] });
    }
    for (const [z, h] of [[-0.5, 0.45], [-0.1, 0.6], [0.3, 0.38]] as const) s.tube(0.001, 0.22, h, '#9ab0b8', { at: [-0.41, 0.5, z], scale: [0.1, 1, 1] }, 4);
    s.tube(0.012, 0.012, 0.5, INK, { at: [-0.4, 0.95, 0.5], rot: [0.9, 0, 0] }, 4);
    for (const [y, z] of [[1.05, 0.6], [1.15, 0.45], [1.0, 0.35], [1.2, 0.68]] as const) s.ball(0.03, 0.03, 0.01, '#ff8fb1', { at: [-0.39, y, z] }, 6);
  },
  center: () => new Shape().tube(0.04, 0.06, 0.12, JADE, {}, 10).ball(0.02, 0.06, 0.02, '#ff8fb1', { at: [0, 0.16, 0] }, 6),
};

const DRUM_DINING: DiningLook = {
  forms: { rug: 'fringe', table: 'four' },
  rug: [JADE, CREAM], top: ROSEWOOD, edge: LACQUER, leg: ROSEWOOD,
  chair(s) {
    // 瓷鼓凳：圓鼓鼓的青花瓷身體，四面開著圓孔，再加一片矮靠背
    s.ball(0.27, 0.24, 0.27, WHITE, { at: [0, 0.22, 0] }, 18);
    s.tube(0.22, 0.22, 0.04, WHITE, { at: [0, 0.42, 0] }, 18).tube(0.22, 0.22, 0.04, WHITE, { at: [0, 0, 0] }, 18);
    for (const y of [0.1, 0.35]) s.ring(0.26, 0.012, BLUE, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    ring(4, (a) => s.ring(0.06, 0.012, BLUE, { at: [Math.cos(a) * 0.27, 0.22, Math.sin(a) * 0.27], rot: [0, -a + Math.PI / 2, 0] }));
    s.box(0.05, 0.45, 0.42, ROSEWOOD, { at: [-0.25, 0.42, 0] }, 0.04);
  },
  table(s) {
    // 方方正正的八仙桌，桌腳之間有一圈雕花的牙板
    s.box(0.9, 0.08, 1.35, ROSEWOOD, { at: [0, 0.6, 0] }, 0.02);
    for (const x of [-0.38, 0.38]) for (const z of [-0.6, 0.6]) s.box(0.07, 0.6, 0.07, ROSEWOOD, { at: [x, 0, z] }, 0.01);
    for (const z of [-0.6, 0.6]) s.box(0.72, 0.1, 0.03, LACQUER, { at: [0, 0.48, z] }, 0.01);
    for (const x of [-0.38, 0.38]) s.box(0.03, 0.1, 1.15, LACQUER, { at: [x, 0.48, 0] }, 0.01);
  },
  center: () => new Shape().tube(0.07, 0.06, 0.04, BLUE, {}, 12).tube(0.06, 0.06, 0.05, WHITE, { at: [0, 0.04, 0] }, 12),
};

const SUSAN_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [RED, GOLD], top: RED, edge: GOLD, leg: LACQUER,
  chair(s) {
    // 紅漆官帽椅：兩端翹起的搭腦、直直的靠背板
    s.box(0.5, 0.06, 0.55, LACQUER, { at: [0, 0.4, 0] }, 0.02).box(0.45, 0.05, 0.5, RED, { at: [0, 0.45, 0] }, 0.02);
    for (const x of [-0.22, 0.22]) for (const z of [-0.24, 0.24]) s.box(0.05, 0.4, 0.05, LACQUER, { at: [x, 0, z] }, 0.01);
    for (const z of [-0.24, 0.24]) s.box(0.05, 0.7, 0.05, LACQUER, { at: [-0.22, 0.45, z] }, 0.01);
    s.box(0.08, 0.06, 0.72, LACQUER, { at: [-0.22, 1.15, 0] }, 0.03);
    for (const z of [-0.37, 0.37]) s.ball(0.04, 0.04, 0.06, LACQUER, { at: [-0.22, 1.2, z] }, 8);
    s.box(0.04, 0.62, 0.22, ROSEWOOD, { at: [-0.22, 0.5, 0] }, 0.02).ball(0.06, 0.06, 0.02, GOLD, { at: [-0.19, 0.95, 0] }, 10);
  },
  table(s) {
    // 大圓桌上一個會轉的玻璃轉盤
    s.tube(0.1, 0.35, 0.1, LACQUER, {}, 18).tube(0.07, 0.07, 0.5, LACQUER, { at: [0, 0.1, 0] }, 10);
    s.tube(1, 1, 0.07, RED, { at: [0, 0.6, 0], scale: [0.48, 1, 0.66] }, 28).tube(1, 1, 0.02, GOLD, { at: [0, 0.6, 0], scale: [0.49, 1, 0.67] }, 28);
    s.tube(1, 1, 0.03, '#d8f0ea', { at: [0, 0.67, 0], scale: [0.3, 1, 0.4] }, 24);
  },
  center: () => {
    const c = new Shape();
    for (const [x, z] of [[-0.06, 0], [0.06, 0.03], [0, -0.06]] as const) c.tube(0.04, 0.05, 0.04, '#e8c89a', { at: [x, 0, z] }, 10).ball(0.03, 0.015, 0.03, WHITE, { at: [x, 0.045, z] }, 8);
    return c;
  },
};

// ---------- 全部 20 件 ----------

export const CHINESE_MODELS: Record<ChineseKind, Build> = {
  roundBackSeat: (s) => seatSet(s, ROUND_BACK),
  screenSeat: (s) => seatSet(s, SCREEN_SEAT),
  drumDining: (s) => diningSet(s, DRUM_DINING),
  susanDining: (s) => diningSet(s, SUSAN_DINING),

  auspiciousRug(s) {
    // 紅底地毯上三朵捲捲的金色祥雲，外面一圈回紋邊
    s.box(2.2, 0.02, 1.8, GOLD, {}, 0.01).box(2.05, 0.024, 1.65, RED, {}, 0.01);
    for (const [x, z, k] of [[-0.5, -0.3, 1], [0.45, 0.25, 0.9], [-0.1, 0.45, 0.7]] as const) {
      for (const [dx, dz, r] of [[0, 0, 0.18], [-0.2, 0.05, 0.13], [0.2, 0.05, 0.13], [0.1, -0.12, 0.1]] as const) {
        disc(s, r * k, r * k, GOLD, x + dx * k, z + dz * k, 0.028);
        disc(s, r * k * 0.6, r * k * 0.6, RED, x + dx * k, z + dz * k, 0.031);
      }
    }
    for (let i = 0; i < 10; i++) for (const z of [-0.75, 0.75]) s.box(0.12, 0.027, 0.04, GOLD, { at: [-0.9 + i * 0.2, 0, z] }, 0);
  },
  coinRug(s) {
    // 圓形古錢：中間方孔，四個方向各有一個小圓點
    disc(s, 0.95, 0.95, '#c99a3a', 0, 0, 0.02);
    disc(s, 0.85, 0.85, YELLOW, 0, 0, 0.024);
    s.box(0.5, 0.03, 0.5, '#c99a3a', {}, 0.01).box(0.38, 0.032, 0.38, LACQUER, {}, 0.01);
    ring(4, (a) => disc(s, 0.1, 0.1, '#c99a3a', Math.cos(a + Math.PI / 4) * 0.55, Math.sin(a + Math.PI / 4) * 0.55, 0.03));
  },

  luckyBamboo(s) {
    // 青瓷高盆裡的富貴竹，一節一節往上長，綁著紅緞帶
    s.tube(0.2, 0.17, 0.45, JADE, {}, 14).ring(0.2, 0.02, WHITE, { at: [0, 0.3, 0], rot: [Math.PI / 2, 0, 0] });
    for (const [x, z, h] of [[0, 0, 1.4], [-0.07, 0.05, 1.15], [0.07, -0.03, 1.25], [0.03, 0.08, 0.95]] as const) {
      for (let k = 0; k < Math.round(h / 0.25); k++) s.tube(0.025, 0.025, 0.23, '#6abf4b', { at: [x, 0.45 + k * 0.25, z] }, 8).tube(0.03, 0.03, 0.02, '#8ad868', { at: [x, 0.45 + k * 0.25 + 0.22, z] }, 8);
      for (const side of [-1, 1]) s.ball(0.03, 0.12, 0.012, '#4fae3a', { at: [x + side * 0.06, 0.45 + h - 0.05, z], rot: [0, 0, side * 0.7] }, 6);
    }
    s.ring(0.07, 0.015, RED, { at: [0, 0.8, 0.02], rot: [Math.PI / 2, 0, 0] });
    for (const side of [-1, 1]) s.box(0.03, 0.12, 0.01, RED, { at: [side * 0.03, 0.66, 0.1], rot: [0, 0, side * 0.3] }, 0);
  },
  pineBonsai(s) {
    // 長方形紫砂盆，裡面一棵歪歪的老松，枝葉一層層像雲
    s.box(0.85, 0.2, 0.5, '#8a4a32', {}, 0.03).box(0.8, 0.03, 0.45, '#5a6a3a', { at: [0, 0.2, 0] }, 0.01);
    for (const x of [-0.35, 0.35]) s.box(0.1, 0.05, 0.4, '#8a4a32', { at: [x, -0.02, 0] }, 0.01);
    s.tube(0.07, 0.09, 0.45, '#6a4a32', { at: [-0.1, 0.2, 0], rot: [0, 0, -0.5] }, 8);
    s.tube(0.05, 0.07, 0.35, '#6a4a32', { at: [0.08, 0.55, 0], rot: [0, 0, 0.9] }, 8);
    for (const [x, y, z, r] of [[-0.25, 0.85, 0, 0.22], [0.22, 0.72, 0.05, 0.18], [0.0, 1.0, -0.05, 0.15], [0.3, 0.92, -0.05, 0.12]] as const) s.ball(r, r * 0.35, r * 0.8, '#3d7a4a', { at: [x, y, z] }, 12);
    s.ball(0.06, 0.04, 0.05, '#9a9a9a', { at: [0.25, 0.24, 0.1] }, 8);
  },

  palaceLamp(s, glow) {
    // 六角宮燈：紅木架子、六面米色燈紙，下面垂著紅流蘇，掛在彎彎的燈桿上
    s.box(0.5, 0.06, 0.5, ROSEWOOD, {}, 0.02).tube(0.03, 0.03, 1.6, ROSEWOOD, { at: [-0.18, 0.06, 0] }, 8);
    s.tube(0.025, 0.025, 0.45, ROSEWOOD, { at: [-0.18, 1.66, 0], rot: [0, 0, -1.2] }, 6);
    s.tube(0.008, 0.008, 0.15, GOLD, { at: [0.22, 1.67, 0] }, 4);
    s.tube(0.22, 0.22, 0.05, ROSEWOOD, { at: [0.22, 1.62, 0] }, 6).tube(0.22, 0.22, 0.05, ROSEWOOD, { at: [0.22, 1.12, 0] }, 6);
    glow.tube(0.2, 0.2, 0.45, WHITE, { at: [0.22, 1.17, 0] }, 6);
    for (let i = 0; i < 6; i++) s.box(0.025, 0.45, 0.025, ROSEWOOD, { at: [0.22 + Math.cos((i * Math.PI) / 3) * 0.21, 1.17, Math.sin((i * Math.PI) / 3) * 0.21] }, 0.005);
    for (let i = 0; i < 6; i++) s.tube(0.012, 0.005, 0.25, RED, { at: [0.22 + Math.cos((i * Math.PI) / 3) * 0.2, 0.87, Math.sin((i * Math.PI) / 3) * 0.2] }, 4);
    s.tube(0.001, 0.12, 0.1, GOLD, { at: [0.22, 1.67, 0] }, 6);
  },
  lotusLamp(s, glow) {
    // 一朵大蓮花：粉紅花瓣圍成一圈，中間發光，底下是荷葉當底座
    s.tube(0.32, 0.3, 0.04, '#4f9a4f', {}, 18).tube(0.03, 0.04, 0.9, '#4f9a4f', { at: [0, 0.04, 0] }, 8);
    for (const [r, tilt, n, c] of [[0.24, 0.9, 8, '#ffb0c8'], [0.18, 0.55, 6, '#ff8fb1']] as const) {
      ring(n, (a) => s.ball(0.07, 0.2, 0.035, c, { at: [Math.cos(a) * r * 0.6, 1.08, Math.sin(a) * r * 0.6], rot: [Math.sin(a) * tilt, 0, -Math.cos(a) * tilt] }, 8));
    }
    glow.ball(0.1, 0.1, 0.1, WHITE, { at: [0, 1.1, 0] }, 12);
    s.ball(0.06, 0.03, 0.06, YELLOW, { at: [0, 1.2, 0] }, 10);
  },

  curioShelf(s, _glow, deco) {
    // 多寶格：紅木櫃子隔成大小不一的格子，擺著花瓶和小茶壺
    s.box(1.4, 0.1, 0.48, ROSEWOOD, { at: [0, 0, -0.02] }, 0.02);
    for (const x of [-0.67, 0.67]) s.box(0.06, 1.9, 0.48, ROSEWOOD, { at: [x, 0, -0.02] }, 0.01);
    s.box(1.4, 1.9, 0.04, LACQUER, { at: [0, 0, -0.24] }, 0.01);
    for (const y of [0.18, 0.73, 1.28]) s.box(1.32, 0.04, 0.44, ROSEWOOD, { at: [0, y - 0.04, 0.02] }, 0.01);
    for (const [x, y, h] of [[-0.2, 0.18, 0.55], [0.3, 0.73, 0.55], [-0.35, 1.28, 0.55]] as const) s.box(0.04, h, 0.44, ROSEWOOD, { at: [x, y, 0.02] }, 0.01);
    s.box(1.46, 0.08, 0.52, ROSEWOOD, { at: [0, 1.88, 0] }, 0.02);
    for (const x of [-0.7, 0.7]) s.box(0.12, 0.08, 0.04, ROSEWOOD, { at: [x, 1.95, 0], rot: [0, 0, x > 0 ? -0.4 : 0.4] }, 0.02);
    deco.ball(0.1, 0.14, 0.1, BLUE, { at: [-0.45, 0.32, 0.05] }, 12).tube(0.04, 0.06, 0.12, WHITE, { at: [-0.45, 0.42, 0.05] }, 10);
    deco.ball(0.1, 0.08, 0.1, '#8a4a32', { at: [0.5, 0.82, 0.05] }, 12).tube(0.02, 0.015, 0.1, '#8a4a32', { at: [0.62, 0.8, 0.05], rot: [0, 0, -1] }, 6);
    deco.tube(0.08, 0.06, 0.3, JADE, { at: [0.1, 1.28, 0.05] }, 12);
  },
  dimsumCart(s, _glow, deco) {
    // 不鏽鋼點心推車：兩層架子、四個小輪子，上層疊著蒸籠
    for (const [x, z] of [[-0.5, -0.27], [0.5, -0.27], [-0.5, 0.27], [0.5, 0.27]] as const) {
      s.tube(0.02, 0.02, 1.0, '#c8ced8', { at: [x, 0.08, z] }, 6);
      s.tube(0.06, 0.06, 0.04, INK, { at: [x, 0.06, z - 0.02], rot: [Math.PI / 2, 0, 0] }, 10);
    }
    for (const y of [0.3, 0.7]) s.box(1.1, 0.04, 0.6, '#c8ced8', { at: [0, y - 0.04, 0] }, 0.01);
    s.tube(0.02, 0.02, 0.6, '#c8ced8', { at: [0.55, 1.05, -0.3], rot: [Math.PI / 2, 0, 0] }, 6);
    for (const [x, n] of [[-0.25, 3], [0.2, 2]] as const) for (let k = 0; k < n; k++) deco.tube(0.17, 0.17, 0.1, '#e8c89a', { at: [x, 0.7 + k * 0.1, 0] }, 16).ring(0.17, 0.01, '#c9a06a', { at: [x, 0.75 + k * 0.1, 0], rot: [Math.PI / 2, 0, 0] });
  },

  lionDance(s) {
    // 醒獅頭：大眼睛、金色毛邊、紅色獅身拖在後面
    s.box(0.6, 0.5, 0.8, RED, { at: [-0.2, 0.15, 0] }, 0.2);
    for (let i = 0; i < 6; i++) s.ball(0.05, 0.08, 0.05, YELLOW, { at: [-0.2 + (i - 2.5) * 0.12, 0.66, 0] }, 6);
    s.ball(0.38, 0.4, 0.42, '#ffcf3f', { at: [0.25, 0.75, 0] }, 16);
    s.ball(0.32, 0.32, 0.38, RED, { at: [0.33, 0.78, 0] }, 16);
    for (const side of [-1, 1]) {
      s.ball(0.1, 0.1, 0.06, WHITE, { at: [0.55, 0.92, side * 0.15] }, 10).ball(0.05, 0.05, 0.03, INK, { at: [0.6, 0.92, side * 0.15] }, 8);
      s.ball(0.08, 0.04, 0.1, JADE, { at: [0.45, 1.06, side * 0.17], rot: [side * 0.3, 0, 0] }, 8);
    }
    s.ball(0.05, 0.05, 0.05, '#ff8fb1', { at: [0.66, 0.78, 0] }, 8);
    s.box(0.12, 0.05, 0.38, WHITE, { at: [0.58, 0.58, 0] }, 0.02);
    s.tube(0.02, 0.02, 0.2, '#d8dde6', { at: [0.35, 1.1, 0] }, 4).ball(0.05, 0.05, 0.05, '#d8dde6', { at: [0.35, 1.3, 0] }, 6);
    for (let i = 0; i < 4; i++) s.ball(0.07, 0.07, 0.07, YELLOW, { at: [-0.6 - i * 0.05, 0.5 - i * 0.08, (i % 2) * 0.1 - 0.05] }, 6);
  },
  dragonBoat(s) {
    // 細長的小龍舟：龍頭高高翹起、龍尾捲起來，船身一排鱗片，中間一面鼓
    const hull = new Shape();
    for (let i = 0; i < 7; i++) {
      const z = -0.85 + i * 0.28;
      const w = 0.4 - Math.abs(i - 3) * 0.06;
      hull.box(w * 2, 0.3, 0.3, i % 2 ? JADE : '#3f9a80', { at: [0, 0.2 + Math.abs(i - 3) * 0.04, z] }, 0.08);
    }
    s.put(hull);
    for (let i = 0; i < 7; i++) s.ball(0.05, 0.05, 0.02, YELLOW, { at: [0.32, 0.36, -0.75 + i * 0.25] }, 6);
    s.tube(0.08, 0.1, 0.45, '#3f9a80', { at: [0, 0.4, 0.95], rot: [0.5, 0, 0] }, 10);
    s.ball(0.16, 0.13, 0.22, '#3f9a80', { at: [0, 0.85, 1.12] }, 12);
    for (const side of [-1, 1]) s.ball(0.04, 0.04, 0.04, WHITE, { at: [side * 0.1, 0.92, 1.25] }, 6).tube(0.015, 0.005, 0.25, YELLOW, { at: [side * 0.08, 0.95, 1.05], rot: [-0.9, 0, side * 0.3] }, 4);
    s.box(0.2, 0.04, 0.12, RED, { at: [0, 0.75, 1.3] }, 0.02);
    for (let k = 0; k < 4; k++) s.ball(0.07 - k * 0.012, 0.07 - k * 0.012, 0.07 - k * 0.012, '#3f9a80', { at: [0, 0.4 + k * 0.12, -0.95 - Math.sin(k * 0.8) * 0.1] }, 8);
    s.tube(0.15, 0.15, 0.2, RED, { at: [0, 0.4, 0] }, 14).tube(0.14, 0.14, 0.205, CREAM, { at: [0, 0.4, 0] }, 14);
  },

  fanPainting(s) {
    // 半圓摺扇攤開掛在牆上，扇面畫著山水，竹骨一根根
    for (let i = 0; i <= 6; i++) {
      const angle = Math.PI * 0.1 + (i * Math.PI * 0.8) / 6;
      s.box(0.02, 0.6, 0.015, '#c9935e', { at: [0, 0.05, 0.02], rot: [0, 0, angle - Math.PI / 2] }, 0.005);
    }
    for (let i = 0; i < 6; i++) {
      const angle = Math.PI * 0.1 + ((i + 0.5) * Math.PI * 0.8) / 6;
      s.box(0.31, 0.32, 0.012, i % 2 ? CREAM : '#f4e2c0', { at: [Math.cos(angle) * 0.42, 0.05 + Math.sin(angle) * 0.42 - 0.16, 0.03], rot: [0, 0, angle - Math.PI / 2] }, 0.005);
    }
    for (const [x, h] of [[-0.2, 0.15], [0.05, 0.22], [0.25, 0.12]] as const) s.tube(0.001, 0.1, h, '#7a9aa8', { at: [x, 0.42, 0.04], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.1] }, 3);
    s.ball(0.04, 0.04, 0.02, RED, { at: [0.35, 0.55, 0.045] }, 8);
    s.ball(0.04, 0.04, 0.02, GOLD, { at: [0, 0.05, 0.04] }, 8);
  },
  knotCharm(s) {
    // 紅色中國結：上面一顆玉珠，中間菱形的結，底下長長的流蘇
    s.tube(0.008, 0.008, 0.2, RED, { at: [0, 0.9, 0.04] }, 4).ball(0.05, 0.05, 0.05, JADE, { at: [0, 0.88, 0.05] }, 10);
    const knot = new Shape();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) knot.ring(0.045, 0.014, RED, { at: [(i - j) * 0.06, (i + j) * 0.06, 0] });
    s.put(knot, { at: [0, 0.4, 0.05] });
    for (const side of [-1, 1]) s.ring(0.06, 0.016, RED, { at: [side * 0.22, 0.58, 0.05] });
    s.tube(0.04, 0.04, 0.05, GOLD, { at: [0, 0.3, 0.05] }, 10);
    for (let i = 0; i < 7; i++) s.tube(0.01, 0.006, 0.3, RED, { at: [(i - 3) * 0.012, 0.0, 0.05] }, 4);
  },
  scroll(s) {
    // 長長的山水掛軸：上下木軸、米色畫心，山、小船和紅色印章
    s.tube(0.03, 0.03, 0.78, ROSEWOOD, { at: [-0.39, 1.36, 0.04], rot: [0, 0, -Math.PI / 2] }, 8).tube(0.04, 0.04, 0.8, ROSEWOOD, { at: [-0.4, 0.03, 0.04], rot: [0, 0, -Math.PI / 2] }, 8);
    s.box(0.66, 1.32, 0.012, '#c9b896', { at: [0, 0.04, 0.03] }, 0);
    s.box(0.56, 1.1, 0.014, CREAM, { at: [0, 0.14, 0.032] }, 0);
    for (const [x, y, w, h, c] of [[-0.1, 0.55, 0.22, 0.45, '#6a8a8a'], [0.12, 0.6, 0.18, 0.32, '#8aa6a6'], [0.0, 0.85, 0.12, 0.2, '#a8c0c0']] as const) s.tube(0.001, w, h, c, { at: [x, y, 0.04], scale: [1, 1, 0.05] }, 3);
    s.box(0.12, 0.02, 0.01, INK, { at: [0.05, 0.35, 0.045] }, 0.005).box(0.01, 0.08, 0.01, INK, { at: [0.05, 0.36, 0.045] }, 0);
    s.box(0.05, 0.05, 0.01, RED, { at: [0.2, 1.05, 0.045] }, 0);
    s.tube(0.004, 0.004, 0.18, ROSEWOOD, { at: [0, 1.36, 0.04] }, 3);
  },

  teaSet(s) {
    // 茶盤上一把紫砂小壺和四個小茶杯
    s.box(0.52, 0.04, 0.28, ROSEWOOD, {}, 0.01);
    for (let i = 0; i < 5; i++) s.box(0.5, 0.005, 0.01, LACQUER, { at: [0, 0.04, -0.1 + i * 0.05] }, 0);
    s.ball(0.07, 0.06, 0.07, '#8a4a32', { at: [-0.13, 0.1, 0] }, 12).tube(0.015, 0.012, 0.07, '#8a4a32', { at: [-0.06, 0.09, 0], rot: [0, 0, -0.9] }, 6);
    s.ring(0.035, 0.01, '#8a4a32', { at: [-0.2, 0.11, 0] }).ball(0.015, 0.012, 0.015, '#8a4a32', { at: [-0.13, 0.17, 0] }, 6);
    for (const [x, z] of [[0.06, -0.06], [0.14, -0.06], [0.06, 0.06], [0.14, 0.06]] as const) s.tube(0.025, 0.018, 0.035, WHITE, { at: [x, 0.04, z] }, 10);
  },
  steamers: (s) => {
    // 三層竹蒸籠疊起來，頂上蓋子有提手，旁邊一個小包子
    for (let k = 0; k < 3; k++) s.tube(0.13, 0.13, 0.08, '#e8c89a', { at: [-0.03, k * 0.085, 0] }, 16).ring(0.13, 0.008, '#c9a06a', { at: [-0.03, 0.04 + k * 0.085, 0], rot: [Math.PI / 2, 0, 0] });
    s.ball(0.13, 0.04, 0.13, '#d8b07a', { at: [-0.03, 0.26, 0] }, 14).box(0.08, 0.02, 0.015, '#c9a06a', { at: [-0.03, 0.3, 0] }, 0.005);
    s.ball(0.04, 0.03, 0.04, WHITE, { at: [0.13, 0.025, 0.08] }, 10);
  },
  abacus(s) {
    // 木框算盤斜靠著，一根根直桿上串著深色算珠
    const a = new Shape().box(0.48, 0.03, 0.03, ROSEWOOD, {}, 0.005).box(0.48, 0.03, 0.03, ROSEWOOD, { at: [0, 0.27, 0] }, 0.005);
    for (const x of [-0.23, 0.23]) a.box(0.03, 0.3, 0.03, ROSEWOOD, { at: [x, 0, 0] }, 0.005);
    a.box(0.46, 0.02, 0.03, ROSEWOOD, { at: [0, 0.19, 0] }, 0.005);
    for (let i = 0; i < 7; i++) {
      const x = -0.18 + i * 0.06;
      a.tube(0.004, 0.004, 0.27, '#c9935e', { at: [x, 0.02, 0] }, 3);
      for (const y of [0.22, 0.05, 0.085, 0.12 - (i % 3) * 0.03]) a.ball(0.022, 0.014, 0.022, INK, { at: [x, y, 0] }, 8);
    }
    s.put(a, { at: [0, 0, 0.02], rot: [-0.35, 0, 0] });
  },
};
