// 第二十三套家具：法式宮廷。洛可可沙發、貴妃椅、皇冠高背椅、水晶燭台、天鵝和大鍵琴，每件外形都不同。
import type { PalaceKind } from '../furniture.ts';
import { WHITE, disc, heart, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const ROSE = '#f4a6c0';
const BLUSH = '#ffd6e2';
const MINT = '#a8dcc8';
const SKY = '#a8c8f0';
const CREAM = '#fff4e4';
const GILT = '#e8b84a';
const PLUM = '#8a3a6a';
const LEAF = '#4a9a5a';
const CRYSTAL = '#e6f6ff';

/** 一段金色捲渦：一個大半圈加一顆小球 */
function scroll(s: Shape, r: number, at: [number, number, number], turn: [number, number, number] = [0, 0, 0]): void {
  const c = new Shape().ring(r, r * 0.25, GILT, {}, Math.PI * 1.5).ball(r * 0.35, r * 0.35, r * 0.35, GILT, { at: [r, 0, 0] }, 8);
  s.put(c, { at, rot: turn });
}

/** 一盞小燭台：金色杯子、白蠟燭和火焰 */
function candle(s: Shape, glow: Shape, at: [number, number, number]): void {
  s.tube(0.05, 0.03, 0.05, GILT, { at }, 10).tube(0.025, 0.025, 0.14, CREAM, { at: [at[0], at[1] + 0.05, at[2]] }, 8);
  glow.ball(0.025, 0.05, 0.025, '#ffcc66', { at: [at[0], at[1] + 0.24, at[2]] }, 8);
}

// ---------- 座位 ----------

const ROCOCO_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'oval', stool: 'pedestal', arm: 'roll' },
  rug: [ROSE, CREAM], frame: GILT, cushion: BLUSH, arm: ROSE, top: CREAM, edge: GILT, leg: GILT, stool: MINT,
  back(s) {
    // 波浪形的高椅背：粉紅鈕扣軟墊、金色雕花外框，頂上一顆金皇冠
    s.box(0.18, 0.95, 1.55, ROSE, { at: [-0.45, 0.3, 0] }, 0.1);
    s.ball(0.1, 0.35, 0.78, ROSE, { at: [-0.45, 1.22, 0] }, 16);
    s.ring(0.8, 0.04, GILT, { at: [-0.37, 1.2, 0], rot: [0, Math.PI / 2, 0], scale: [1, 0.45, 1] }, Math.PI);
    for (const side of [-1, 1]) scroll(s, 0.12, [-0.36, 1.05, side * 0.72], [0, Math.PI / 2, side > 0 ? 0 : Math.PI]);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) s.ball(0.025, 0.025, 0.025, GILT, { at: [-0.35, 0.65 + row * 0.22, -0.45 + i * 0.3 + (row % 2) * 0.15 - 0.075] }, 6);
    const crown = new Shape().tube(0.14, 0.12, 0.1, GILT, {}, 14);
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; crown.tube(0.001, 0.03, 0.1, GILT, { at: [Math.cos(a) * 0.12, 0.1, Math.sin(a) * 0.12] }, 4).ball(0.02, 0.02, 0.02, ROSE, { at: [Math.cos(a) * 0.12, 0.21, Math.sin(a) * 0.12] }, 6); }
    s.put(crown, { at: [-0.45, 1.55, 0] });
  },
  center: () => {
    const c = new Shape().tube(0.04, 0.05, 0.05, GILT, {}, 10).tube(0.035, 0.025, 0.06, CRYSTAL, { at: [0, 0.05, 0] }, 10);
    for (let i = 0; i < 3; i++) c.ball(0.03, 0.03, 0.03, ROSE, { at: [Math.cos(i * 2) * 0.03, 0.13, Math.sin(i * 2) * 0.03] }, 8);
    return c;
  },
};

const DAYBED_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'round', arm: 'slab' },
  rug: [MINT, GILT], frame: GILT, cushion: MINT, arm: MINT, top: CREAM, edge: GILT, leg: GILT, stool: ROSE,
  back(s) {
    // 貴妃椅：一邊高高捲起的扶手、一邊低，椅背像波浪往下滑，上面擺兩顆圓枕
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      s.box(0.18, 0.5 + (1 - t) * 0.6, 0.2, MINT, { at: [-0.45, 0.25, -0.8 + t * 1.6] }, 0.08);
    }
    s.tube(0.22, 0.22, 0.25, MINT, { at: [-0.3, 1.05, -0.85], rot: [Math.PI / 2, 0, 0] }, 16);
    s.ring(0.22, 0.03, GILT, { at: [-0.3, 1.05, -0.86] });
    scroll(s, 0.14, [-0.36, 0.95, -0.95], [0, 0, 0]);
    for (const [z, c] of [[-0.4, ROSE], [0.1, BLUSH]] as const) s.tube(0.1, 0.1, 0.35, c, { at: [-0.25, 0.65, z - 0.17], rot: [Math.PI / 2, 0, 0] }, 14).ball(0.03, 0.03, 0.03, GILT, { at: [-0.25, 0.65, z + 0.19] }, 6);
    for (let i = 0; i < 9; i++) s.ball(0.03, 0.03, 0.03, GILT, { at: [-0.36, 0.78 + (1 - i / 8) * 0.6, -0.8 + (i / 8) * 1.6] }, 6);
  },
  center: () => new Shape().tube(0.07, 0.05, 0.015, GILT, {}, 12).ball(0.035, 0.03, 0.035, ROSE, { at: [-0.03, 0.03, 0] }, 8).ball(0.035, 0.03, 0.035, MINT, { at: [0.03, 0.03, 0.01] }, 8).ball(0.035, 0.03, 0.035, SKY, { at: [0, 0.06, 0] }, 8),
};

const LOUIS_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'pedestal' },
  rug: [SKY, CREAM], top: CREAM, edge: GILT, leg: GILT,
  chair(s) {
    // 路易式椅子：彎彎的金色細腳、椅背是一個橢圓框，裡面包著淡藍絲絨
    for (const [x, z] of [[-0.2, -0.22], [-0.2, 0.22], [0.2, -0.22], [0.2, 0.22]] as const) s.tube(0.025, 0.035, 0.4, GILT, { at: [x, 0, z], rot: [z * 0.3, 0, -x * 0.3] }, 8);
    s.box(0.52, 0.08, 0.56, SKY, { at: [0, 0.4, 0] }, 0.04).box(0.54, 0.03, 0.58, GILT, { at: [0, 0.38, 0] }, 0.01);
    s.ball(0.04, 0.3, 0.24, SKY, { at: [-0.24, 0.82, 0] }, 16);
    s.ring(0.27, 0.025, GILT, { at: [-0.23, 0.82, 0], rot: [0, Math.PI / 2, 0], scale: [1.25, 1, 1] });
    s.put(heart(0.06, 0.02, ROSE), { at: [-0.19, 1.14, 0], rot: [0, Math.PI / 2, 0] });
  },
  center: () => {
    const c = new Shape().tube(0.05, 0.035, 0.05, WHITE, {}, 12).ring(0.025, 0.008, WHITE, { at: [0.055, 0.03, 0] });
    c.tube(0.045, 0.045, 0.005, GILT, { at: [0, 0.05, 0] }, 12).tube(0.07, 0.07, 0.008, WHITE, {}, 14);
    return c;
  },
};

const CROWN_DINING: DiningLook = {
  forms: { rug: 'round', table: 'oval' },
  rug: [PLUM, GILT], top: CREAM, edge: GILT, leg: PLUM,
  chair(s) {
    // 很高的紫色絨布椅，椅背頂端是一頂金色皇冠
    for (const [x, z] of [[-0.2, -0.22], [-0.2, 0.22], [0.2, -0.22], [0.2, 0.22]] as const) s.tube(0.035, 0.03, 0.4, GILT, { at: [x, 0, z] }, 8);
    s.box(0.52, 0.1, 0.56, PLUM, { at: [0, 0.38, 0] }, 0.05);
    s.box(0.1, 0.8, 0.5, PLUM, { at: [-0.23, 0.45, 0] }, 0.06);
    for (const z of [-0.27, 0.27]) s.tube(0.03, 0.03, 0.85, GILT, { at: [-0.23, 0.42, z] }, 8);
    s.tube(0.2, 0.18, 0.12, GILT, { at: [-0.23, 1.25, 0] }, 14);
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; s.tube(0.001, 0.04, 0.12, GILT, { at: [-0.23 + Math.cos(a) * 0.17, 1.37, Math.sin(a) * 0.17] }, 4).ball(0.025, 0.025, 0.025, i % 2 ? ROSE : SKY, { at: [-0.23 + Math.cos(a) * 0.17, 1.5, Math.sin(a) * 0.17] }, 6); }
  },
  center: () => {
    // 小小的水晶吊燈
    const c = new Shape().tube(0.005, 0.005, 0.12, GILT, {}, 4).ring(0.05, 0.008, GILT, { at: [0, 0.06, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) c.ball(0.012, 0.02, 0.012, CRYSTAL, { at: [Math.cos(i) * 0.05, 0.04, Math.sin(i) * 0.05] }, 6);
    return c.tube(0.03, 0.04, 0.01, GILT, {}, 10);
  },
};

// ---------- 全部 20 件 ----------

export const PALACE_MODELS: Record<PalaceKind, Build> = {
  rococoSeat: (s) => seatSet(s, ROCOCO_SEAT),
  daybedSeat: (s) => seatSet(s, DAYBED_SEAT),
  louisDining: (s) => diningSet(s, LOUIS_DINING),
  crownDining: (s) => diningSet(s, CROWN_DINING),

  parquetRug(s) {
    // 凡爾賽宮那種斜格拼花地板：深淺木頭交錯，外圈一道金邊
    s.box(2.2, 0.02, 2.2, GILT, {}, 0.01);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const [x, z] = [-0.78 + i * 0.52, -0.78 + j * 0.52];
      s.box(0.5, 0.025, 0.5, (i + j) % 2 ? '#c8905a' : '#e0b07a', { at: [x, 0, z] }, 0.005);
      s.box(0.68, 0.028, 0.05, (i + j) % 2 ? '#e0b07a' : '#c8905a', { at: [x, 0, z], rot: [0, ((i + j) % 2 ? 1 : -1) * Math.PI / 4, 0] }, 0);
    }
  },
  garlandRug(s) {
    // 淡藍圓毯，外圈一圈粉紅玫瑰和綠葉
    disc(s, 1.08, 1.08, SKY, 0, 0, 0.02);
    disc(s, 0.9, 0.9, CREAM, 0, 0, 0.024);
    ring(16, (a, i) => {
      s.ball(0.09, 0.03, 0.09, i % 2 ? ROSE : '#ff8aa8', { at: [Math.cos(a) * 0.98, 0.03, Math.sin(a) * 0.98] }, 10);
      s.ball(0.07, 0.015, 0.035, LEAF, { at: [Math.cos(a + 0.2) * 0.98, 0.028, Math.sin(a + 0.2) * 0.98], rot: [0, -a, 0] }, 6);
    });
    s.put(heart(0.25, 0.01, ROSE), { at: [0, 0.03, 0], rot: [-Math.PI / 2, 0, 0] });
  },

  coneTopiary(s) {
    // 白色方盆上一棵修剪成三層圓錐的小樹，盆角有金色小球
    s.box(0.45, 0.4, 0.45, WHITE, {}, 0.03);
    for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] as const) s.ball(0.04, 0.04, 0.04, GILT, { at: [x, 0.44, z] }, 8);
    s.tube(0.04, 0.04, 0.25, '#7a5028', { at: [0, 0.4, 0] }, 6);
    for (const [y, r] of [[0.62, 0.26], [0.96, 0.2], [1.25, 0.14]] as const) s.tube(0.03, r, 0.4, LEAF, { at: [0, y, 0] }, 14);
    s.ball(0.05, 0.05, 0.05, GILT, { at: [0, 1.68, 0] }, 8);
  },
  orangeTree(s) {
    // 凡爾賽式的木箱花盆，圓球樹冠上掛滿小橘子
    s.box(0.5, 0.5, 0.5, MINT, {}, 0.02);
    for (const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]] as const) s.box(0.06, 0.56, 0.06, WHITE, { at: [x, 0, z] }, 0.01).ball(0.04, 0.04, 0.04, GILT, { at: [x, 0.6, z] }, 8);
    s.tube(0.04, 0.05, 0.6, '#7a5028', { at: [0, 0.5, 0] }, 8);
    s.ball(0.35, 0.33, 0.35, '#3f8a4a', { at: [0, 1.32, 0] }, 16);
    for (let i = 0; i < 10; i++) { const a = i * 2.4; const y = 1.15 + (i % 4) * 0.12; s.ball(0.05, 0.05, 0.05, '#ff9a2a', { at: [Math.cos(a) * 0.32, y, Math.sin(a) * 0.32] }, 8); }
  },

  girandole(s, glow) {
    // 金色燭台立燈：一圈五根蠟燭，下面垂著一串串水晶
    s.tube(0.22, 0.26, 0.05, GILT, {}, 16).tube(0.03, 0.05, 1.4, GILT, { at: [0, 0.05, 0] }, 10);
    for (const y of [0.5, 1.0]) s.ball(0.06, 0.05, 0.06, GILT, { at: [0, y, 0] }, 10);
    ring(5, (a) => {
      s.tube(0.012, 0.012, 0.25, GILT, { at: [0, 1.45, 0], rot: [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1] }, 5);
      candle(s, glow, [Math.cos(a) * 0.22, 1.55, Math.sin(a) * 0.22]);
      for (let k = 0; k < 3; k++) s.ball(0.015, 0.025, 0.015, CRYSTAL, { at: [Math.cos(a) * 0.16, 1.4 - k * 0.05, Math.sin(a) * 0.16] }, 6);
    });
    candle(s, glow, [0, 1.6, 0]);
  },
  pearlLamp(s, glow) {
    // 粉紅絲綢燈罩，邊緣垂著一圈珍珠流蘇，燈柱像一疊珍珠
    s.tube(0.2, 0.22, 0.05, GILT, {}, 14);
    for (let k = 0; k < 12; k++) s.ball(0.05 - (k % 2) * 0.012, 0.05, 0.05 - (k % 2) * 0.012, k % 2 ? GILT : CREAM, { at: [0, 0.1 + k * 0.09, 0] }, 10);
    s.tube(0.15, 0.3, 0.35, ROSE, { at: [0, 1.15, 0] }, 20);
    glow.tube(0.14, 0.28, 0.02, '#fff2c8', { at: [0, 1.16, 0] }, 20);
    ring(14, (a) => { for (let k = 0; k < 2; k++) s.ball(0.02, 0.02, 0.02, CREAM, { at: [Math.cos(a) * 0.29, 1.1 - k * 0.05, Math.sin(a) * 0.29] }, 6); });
    s.ball(0.04, 0.04, 0.04, GILT, { at: [0, 1.53, 0] }, 8);
  },

  vitrine(s, _glow, deco) {
    // 鍍金玻璃展示櫃：彎腳、弧形頂，兩層層板，框上有捲渦
    for (const [x, z] of [[-0.52, 0.2], [0.52, 0.2], [-0.52, -0.2], [0.52, -0.2]] as const) s.tube(0.03, 0.05, 0.3, GILT, { at: [x, 0, z], rot: [z * 0.4, 0, -x * 0.2] }, 8);
    s.box(1.2, 0.08, 0.55, CREAM, { at: [0, 0.3, 0] }, 0.02);
    for (const x of [-0.57, 0.57]) s.box(0.06, 1.35, 0.55, GILT, { at: [x, 0.3, 0] }, 0.01);
    s.box(1.2, 1.35, 0.03, BLUSH, { at: [0, 0.3, -0.26] }, 0.01);
    for (const x of [-0.3, 0.3]) s.box(0.012, 1.3, 0.012, GILT, { at: [x, 0.32, 0.27] }, 0);
    for (const y of [0.65, 1.2]) s.box(1.1, 0.03, 0.5, CRYSTAL, { at: [0, y - 0.03, 0] }, 0.01);
    s.box(1.26, 0.08, 0.6, GILT, { at: [0, 1.65, 0] }, 0.02);
    s.ring(0.3, 0.05, GILT, { at: [0, 1.72, 0.2] }, Math.PI);
    scroll(s, 0.08, [-0.4, 1.8, 0.25]);
    scroll(s, 0.08, [0.4, 1.8, 0.25], [0, Math.PI, 0]);
    deco.tube(0.08, 0.06, 0.2, WHITE, { at: [0, 0.38, 0] }, 12).tube(0.05, 0.05, 0.1, ROSE, { at: [-0.2, 0.68, 0] }, 12);
  },
  commode(s, _glow, deco) {
    // 鼓肚子的五斗櫃：淡綠漆面、金色把手和彎彎的腳，檯面放商品
    for (const [x, z] of [[-0.55, 0.22], [0.55, 0.22], [-0.55, -0.22], [0.55, -0.22]] as const) s.tube(0.04, 0.06, 0.16, GILT, { at: [x, 0, z] }, 8);
    s.box(1.25, 0.85, 0.55, MINT, { at: [0, 0.15, 0] }, 0.08);
    s.ball(0.6, 0.38, 0.06, MINT, { at: [0, 0.57, 0.25] }, 16);
    for (const y of [0.35, 0.6, 0.85]) {
      s.box(1.1, 0.01, 0.01, GILT, { at: [0, y + 0.1, 0.31] }, 0);
      for (const x of [-0.3, 0.3]) s.ring(0.035, 0.01, GILT, { at: [x, y, 0.32] }, Math.PI).ball(0.02, 0.02, 0.02, GILT, { at: [x, y + 0.02, 0.32] }, 6);
    }
    s.box(1.32, 0.06, 0.6, CREAM, { at: [0, 1.0, 0] }, 0.02);
    deco.tube(0.08, 0.05, 0.2, SKY, { at: [-0.3, 1.06, 0] }, 12).ball(0.06, 0.06, 0.06, ROSE, { at: [-0.3, 1.3, 0] }, 8);
  },

  swan(s) {
    // 白天鵝坐在淡藍色的水波上：彎彎的長脖子、橘色嘴巴、翅膀微微張開，身體朝前
    s.ball(0.3, 0.06, 0.5, SKY, { at: [0, 0.03, 0] }, 16);
    s.ball(0.22, 0.2, 0.38, WHITE, { at: [0, 0.28, -0.05] }, 16);
    for (const side of [-1, 1]) s.ball(0.06, 0.15, 0.3, '#f4f4fa', { at: [side * 0.18, 0.36, -0.1], rot: [0.4, 0, side * 0.4] }, 12);
    s.tube(0.001, 0.12, 0.18, WHITE, { at: [0, 0.32, -0.38], rot: [-1.2, 0, 0] }, 10);
    for (let k = 0; k < 7; k++) { const t = k / 6; s.ball(0.06, 0.06, 0.06, WHITE, { at: [0, 0.4 + Math.sin(t * Math.PI * 0.9) * 0.45, 0.2 + Math.sin(t * Math.PI * 1.3) * 0.1 - t * 0.05] }, 10); }
    s.ball(0.08, 0.07, 0.1, WHITE, { at: [0, 0.88, 0.2] }, 12);
    s.tube(0.03, 0.001, 0.1, '#ff8a2a', { at: [0, 0.86, 0.28], rot: [Math.PI / 2 + 0.2, 0, 0] }, 8);
    for (const x of [-0.05, 0.05]) s.ball(0.015, 0.015, 0.015, '#2a2a33', { at: [x, 0.9, 0.26] }, 6);
    s.put(new Shape().tube(0.04, 0.03, 0.06, GILT, {}, 10), { at: [0, 0.95, 0.18] });
  },
  harpsichord(s) {
    // 大鍵琴：翅膀形的琴身、掀開的琴蓋內面畫著花，前面一排黑白鍵
    for (const [x, z] of [[-0.6, -0.25], [0.55, -0.25], [-0.6, 0.25], [0.15, 0.25]] as const) s.tube(0.04, 0.03, 0.6, GILT, { at: [x, 0, z] }, 8);
    const body = new Shape().box(1.4, 0.25, 0.5, SKY, { at: [-0.0, 0, 0] }, 0.03);
    s.put(body, { at: [0, 0.6, 0], scale: [1, 1, 1] });
    s.box(0.5, 0.25, 0.3, SKY, { at: [0.5, 0.6, -0.1], rot: [0, 0.4, 0] }, 0.03);
    s.box(1.3, 0.03, 0.45, CREAM, { at: [0, 0.85, 0] }, 0.01);
    for (let i = 0; i < 14; i++) s.box(0.04, 0.03, 0.14, i % 3 === 1 ? '#2a2a33' : WHITE, { at: [-0.5 + i * 0.045, 0.86, 0.22] }, 0.003);
    const lid = new Shape().box(1.3, 0.03, 0.45, SKY, {}, 0.02).box(1.1, 0.032, 0.35, CREAM, {}, 0.01);
    for (let i = 0; i < 5; i++) lid.ball(0.04, 0.035, 0.04, ROSE, { at: [-0.4 + i * 0.2, 0.01, Math.sin(i) * 0.08] }, 8);
    s.put(lid, { at: [0, 0.88, -0.22], rot: [-1.1, 0, 0] });
    for (const x of [-0.65, 0.65]) scroll(s, 0.06, [x, 0.6, 0.25]);
  },

  goldMirror(s) {
    // 橢圓金框鏡，頂上一個蝴蝶結，兩側有捲渦
    s.ball(0.36, 0.5, 0.04, GILT, { at: [0, 0.52, 0.02] }, 20);
    s.ball(0.3, 0.44, 0.03, '#dceef8', { at: [0, 0.52, 0.045] }, 20);
    s.box(0.12, 0.5, 0.005, WHITE, { at: [-0.1, 0.4, 0.075], rot: [0, 0, 0.5] }, 0);
    for (const side of [-1, 1]) {
      scroll(s, 0.07, [side * 0.33, 0.25, 0.06], [0, side > 0 ? Math.PI : 0, 0]);
      s.tube(0.001, 0.08, 0.13, ROSE, { at: [0, 1.0, 0.07], rot: [0, 0, side * Math.PI / 2], scale: [1, 1, 0.3] }, 4);
    }
    s.ball(0.035, 0.035, 0.03, ROSE, { at: [0, 1.0, 0.08] }, 8);
  },
  catPortrait(s) {
    // 金框肖像畫：一隻戴著小皇冠、穿著藍色禮服的貓咪貴族
    s.box(0.8, 1.0, 0.06, GILT, {}, 0.04).box(0.66, 0.86, 0.02, '#3a5a4a', { at: [0, 0.07, 0.04] }, 0.01);
    s.ball(0.24, 0.2, 0.02, SKY, { at: [0, 0.22, 0.06] }, 14);
    s.box(0.04, 0.14, 0.01, WHITE, { at: [0, 0.22, 0.075] }, 0);
    s.ball(0.15, 0.13, 0.03, '#f0a860', { at: [0, 0.55, 0.06] }, 14);
    for (const side of [-1, 1]) {
      s.tube(0.001, 0.06, 0.1, '#f0a860', { at: [side * 0.1, 0.64, 0.06], rot: [0, 0, -side * 0.3], scale: [1, 1, 0.3] }, 4);
      s.ball(0.02, 0.025, 0.01, '#2a2a33', { at: [side * 0.055, 0.57, 0.09] }, 6);
      s.box(0.07, 0.004, 0.004, '#2a2a33', { at: [side * 0.12, 0.52, 0.09], rot: [0, 0, side * 0.15] }, 0);
    }
    s.ball(0.015, 0.012, 0.01, ROSE, { at: [0, 0.53, 0.095] }, 6);
    s.tube(0.07, 0.06, 0.05, GILT, { at: [0, 0.67, 0.06] }, 10);
  },
  lilyBanner(s) {
    // 金色橫桿上垂著一面紫色長旗，中間一朵金色鳶尾花，下緣尖尖的
    s.tube(0.02, 0.02, 0.8, GILT, { at: [-0.4, 0.98, 0.04], rot: [0, 0, -Math.PI / 2] }, 6);
    for (const x of [-0.4, 0.4]) s.ball(0.035, 0.035, 0.035, GILT, { at: [x, 0.98, 0.04] }, 8);
    s.box(0.6, 0.75, 0.02, PLUM, { at: [0, 0.2, 0.04] }, 0.01);
    for (const side of [-1, 1]) s.tube(0.001, 0.15, 0.2, PLUM, { at: [side * 0.15, 0.2, 0.04], rot: [Math.PI, 0, 0], scale: [1, 1, 0.1] }, 3);
    s.ball(0.04, 0.12, 0.012, GILT, { at: [0, 0.62, 0.055] }, 8);
    for (const side of [-1, 1]) s.ball(0.03, 0.1, 0.012, GILT, { at: [side * 0.07, 0.56, 0.055], rot: [0, 0, side * 0.7] }, 8);
    s.box(0.18, 0.03, 0.015, GILT, { at: [0, 0.5, 0.055] }, 0.005);
    s.box(0.5, 0.02, 0.01, GILT, { at: [0, 0.9, 0.055] }, 0);
  },

  teacupTower(s) {
    // 三個茶杯和碟子歪歪地疊成一座小塔
    [ROSE, MINT, SKY].forEach((c, i) => {
      const y = i * 0.11;
      s.tube(0.08, 0.08, 0.012, WHITE, { at: [i * 0.01, y, 0] }, 14).ring(0.08, 0.006, GILT, { at: [i * 0.01, y + 0.012, 0], rot: [Math.PI / 2, 0, 0] });
      s.tube(0.055, 0.04, 0.07, c, { at: [i * 0.01, y + 0.012, 0], rot: [0, i, 0] }, 14).ring(0.025, 0.008, c, { at: [i * 0.01 + 0.06, y + 0.05, 0] });
    });
  },
  perfume(s) {
    // 圓胖的粉紅玻璃香水瓶，瓶蓋是一顆鑽石形，旁邊垂著噴氣球
    s.ball(0.07, 0.08, 0.05, ROSE, { at: [0, 0.08, 0] }, 14).tube(0.015, 0.02, 0.04, GILT, { at: [0, 0.15, 0] }, 8);
    s.tube(0.001, 0.035, 0.05, CRYSTAL, { at: [0, 0.19, 0], rot: [Math.PI, 0, 0] }, 6).tube(0.035, 0.001, 0.02, CRYSTAL, { at: [0, 0.19, 0] }, 6);
    s.tube(0.004, 0.004, 0.1, GILT, { at: [0.02, 0.12, 0], rot: [0, 0, -1.6] }, 4).ball(0.025, 0.03, 0.025, ROSE, { at: [0.13, 0.08, 0] }, 8);
  },
  cakeStand(s) {
    // 三層金邊點心架，每層放著馬卡龍和小蛋糕
    s.tube(0.008, 0.008, 0.4, GILT, {}, 6).ball(0.02, 0.02, 0.02, GILT, { at: [0, 0.41, 0] }, 6);
    [[0.14, 0.02], [0.11, 0.15], [0.08, 0.28]].forEach(([r, y], i) => {
      s.tube(r, r * 0.9, 0.012, WHITE, { at: [0, y, 0] }, 16).ring(r, 0.006, GILT, { at: [0, y + 0.012, 0], rot: [Math.PI / 2, 0, 0] });
      const colors = [ROSE, MINT, SKY, '#ffe08a'];
      for (let k = 0; k < 3 + (2 - i); k++) { const a = (k * Math.PI * 2) / (3 + (2 - i)); s.ball(0.025, 0.018, 0.025, colors[(k + i) % 4]!, { at: [Math.cos(a) * r * 0.6, y + 0.03, Math.sin(a) * r * 0.6] }, 8); }
    });
  },
};
