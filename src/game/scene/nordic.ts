// 第二十四套家具：北歐簡約。淺木條、圓胖模組沙發、Y 字椅、蛋形椅、紙球燈和木雕小馬，每件外形都不同。
import type { NordicKind } from '../furniture.ts';
import { WHITE, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const BIRCH = '#e8cfa0';
const OAK = '#c8a070';
const LINEN = '#f0ebe0';
const FOG = '#c8ccd0';
const SAGE = '#9ab89a';
const DUSK = '#5a6a80';
const MUSTARD = '#e8b84a';
const BLUSH = '#e8b0a8';
const CHARCOAL = '#3a3d44';
const LEAF = '#4a8a4a';

// ---------- 座位 ----------

const SLAT_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'four', stool: 'round', arm: 'rail' },
  rug: [LINEN, FOG], frame: BIRCH, cushion: FOG, arm: BIRCH, top: BIRCH, edge: OAK, leg: OAK, stool: SAGE,
  back(s) {
    // 一排細細的淺木條當椅背，上面披著一張白色羊毛毯
    for (let i = 0; i < 13; i++) s.box(0.06, 1.0, 0.07, BIRCH, { at: [-0.45, 0.25, -0.78 + i * 0.13] }, 0.01);
    s.box(0.1, 0.06, 1.7, OAK, { at: [-0.45, 1.24, 0] }, 0.02);
    const throwBlanket = new Shape();
    for (let i = 0; i < 6; i++) throwBlanket.ball(0.08, 0.08, 0.1, WHITE, { at: [0, -i * 0.08, (i % 2) * 0.05] }, 8);
    s.put(throwBlanket, { at: [-0.4, 1.25, 0.5] });
    s.box(0.2, 0.4, 0.5, WHITE, { at: [-0.35, 0.8, 0.5], rot: [0, 0, 0.1] }, 0.1);
    s.box(0.15, 0.35, 0.4, MUSTARD, { at: [-0.32, 0.55, -0.5], rot: [0.1, 0, 0.15] }, 0.08);
  },
  center: () => new Shape().tube(0.04, 0.035, 0.12, WHITE, {}, 12).tube(0.004, 0.004, 0.1, LEAF, { at: [0, 0.12, 0] }, 4).ball(0.02, 0.025, 0.012, LEAF, { at: [0.015, 0.2, 0] }, 6),
};

const MODULE_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'pedestal', stool: 'cube', arm: 'balls' },
  rug: [FOG, WHITE], frame: FOG, cushion: LINEN, arm: FOG, top: WHITE, edge: CHARCOAL, leg: CHARCOAL, stool: MUSTARD,
  back(s) {
    // 三塊圓胖的模組靠墊並排，前面靠著兩顆幾何花紋小抱枕
    for (const z of [-0.55, 0, 0.55]) s.box(0.35, 0.85, 0.54, FOG, { at: [-0.45, 0.25, z] }, 0.16);
    for (const [z, c] of [[-0.35, DUSK], [0.35, BLUSH]] as const) {
      s.box(0.12, 0.32, 0.32, c, { at: [-0.22, 0.52, z], rot: [0, 0, 0.2] }, 0.07);
      for (let i = 0; i < 3; i++) s.box(0.005, 0.03, 0.25, WHITE, { at: [-0.15 + 0.02, 0.6 + i * 0.07, z], rot: [0, 0, 0.2] }, 0);
    }
  },
  center: () => new Shape().tube(0.06, 0.06, 0.01, OAK, {}, 14).tube(0.035, 0.035, 0.05, WHITE, { at: [-0.02, 0.01, 0] }, 12).tube(0.025, 0.025, 0.08, MUSTARD, { at: [0.03, 0.01, 0.01] }, 10),
};

const WISHBONE_DINING: DiningLook = {
  forms: { rug: 'square', table: 'oval' },
  rug: [SAGE, LINEN], top: BIRCH, edge: OAK, leg: OAK,
  chair(s) {
    // Y 字椅：彎成半圓的椅背扶手，中間一根 Y 形木片，坐墊是編織紙繩
    for (const [x, z] of [[0.2, -0.22], [0.2, 0.22]] as const) s.tube(0.025, 0.03, 0.42, OAK, { at: [x, 0, z] }, 8);
    for (const z of [-0.22, 0.22]) s.tube(0.025, 0.03, 0.72, OAK, { at: [-0.18, 0, z], rot: [0, 0, 0.05] }, 8);
    s.box(0.45, 0.05, 0.5, '#d8c090', { at: [0, 0.4, 0] }, 0.02);
    for (let i = 0; i < 6; i++) s.box(0.44, 0.052, 0.012, '#c8a870', { at: [0, 0.4, -0.2 + i * 0.08] }, 0);
    s.ring(0.27, 0.025, OAK, { at: [-0.02, 0.72, 0], rot: [Math.PI / 2, 0, Math.PI / 2] }, Math.PI);
    for (const side of [-1, 1]) s.box(0.04, 0.22, 0.03, OAK, { at: [-0.2, 0.5, side * 0.04], rot: [side * 0.35, 0, 0] }, 0.01);
    s.box(0.04, 0.12, 0.04, OAK, { at: [-0.2, 0.42, 0] }, 0.01);
  },
  center: () => {
    const c = new Shape().tube(0.05, 0.04, 0.02, CHARCOAL, {}, 12);
    for (let i = 0; i < 3; i++) c.tube(0.012, 0.012, 0.08 + i * 0.02, WHITE, { at: [-0.025 + i * 0.025, 0.02, 0] }, 8);
    return c;
  },
};

const EGG_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [DUSK, LINEN], top: WHITE, edge: CHARCOAL, leg: CHARCOAL,
  chair(s) {
    // 蛋形單椅：一整片弧形外殼把人包起來，裡面是芥末黃軟墊，底下一根金屬腳
    s.tube(0.22, 0.25, 0.03, CHARCOAL, {}, 16).tube(0.03, 0.03, 0.3, '#a8aab0', { at: [0, 0.03, 0] }, 8);
    s.ball(0.2, 0.55, 0.4, MUSTARD, { at: [-0.18, 0.8, 0] }, 20);
    s.ball(0.32, 0.12, 0.34, MUSTARD, { at: [0.02, 0.38, 0] }, 16);
    s.box(0.2, 0.4, 0.5, '#f8d880', { at: [-0.12, 0.6, 0] }, 0.1);
    s.ball(0.25, 0.05, 0.3, '#f8d880', { at: [0.05, 0.45, 0] }, 14);
  },
  center: () => new Shape().ball(0.06, 0.07, 0.06, WHITE, { at: [0, 0.06, 0] }, 14).tube(0.006, 0.006, 0.12, '#8a7a5a', { at: [0, 0.1, 0] }, 4).ball(0.03, 0.015, 0.03, SAGE, { at: [0, 0.22, 0] }, 6),
};

// ---------- 全部 20 件 ----------

export const NORDIC_MODELS: Record<NordicKind, Build> = {
  slatSeat: (s) => seatSet(s, SLAT_SEAT),
  moduleSeat: (s) => seatSet(s, MODULE_SEAT),
  wishboneDining: (s) => diningSet(s, WISHBONE_DINING),
  eggDining: (s) => diningSet(s, EGG_DINING),

  gridRug(s) {
    // 米白色的地毯，用細細的灰線畫出大小不一的方格，一格塗芥末黃
    s.box(2.3, 0.02, 1.7, LINEN, {}, 0.02);
    for (const x of [-0.75, -0.2, 0.45]) s.box(0.025, 0.025, 1.6, CHARCOAL, { at: [x, 0, 0] }, 0);
    for (const z of [-0.35, 0.3]) s.box(2.2, 0.025, 0.025, CHARCOAL, { at: [0, 0, z] }, 0);
    s.box(0.5, 0.024, 0.6, MUSTARD, { at: [0.12, 0, -0.03] }, 0);
    s.box(0.55, 0.024, 0.48, SAGE, { at: [-0.475, 0, 0.56] }, 0);
  },
  pebbleRug(s) {
    // 由幾顆不同大小的鵝卵石形狀拼成，灰、綠、米色交錯
    const stones: [number, number, number, number, string][] = [[-0.6, -0.3, 0.5, 0.4, FOG], [0.2, -0.4, 0.55, 0.38, SAGE], [0.75, 0.15, 0.35, 0.45, LINEN], [-0.2, 0.35, 0.6, 0.38, '#d8d0c0'], [-0.85, 0.4, 0.25, 0.3, SAGE]];
    for (const [x, z, rx, rz, c] of stones) s.ball(rx, 0.015, rz, c, { at: [x, 0.012, z] }, 16);
  },

  fiddleFig(s) {
    // 白色水泥盆裡的琴葉榕：直直的樹幹，一片片大片小提琴形狀的葉子
    s.tube(0.25, 0.2, 0.4, '#e0e0dc', {}, 16);
    s.tube(0.03, 0.04, 1.0, '#7a5a3a', { at: [0, 0.4, 0] }, 8);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.3;
      const y = 0.85 + (i / 10) * 0.85;
      s.ball(0.15, 0.2, 0.03, LEAF, { at: [Math.cos(a) * 0.17, y, Math.sin(a) * 0.17], rot: [Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5] }, 10);
    }
  },
  pampas(s) {
    // 高高的陶瓶插著蓬鬆的米色蒲葦
    s.tube(0.1, 0.18, 0.35, BLUSH, {}, 16).tube(0.06, 0.1, 0.15, BLUSH, { at: [0, 0.35, 0] }, 14);
    for (const [r, len] of [[-0.3, 1.0], [0.25, 1.05], [0, 1.1], [-0.5, 0.85], [0.5, 0.9]] as const) {
      s.tube(0.006, 0.006, len, '#c8b890', { at: [0, 0.45, 0], rot: [r * 0.3, 0, r] }, 4);
      s.ball(0.06, 0.2, 0.06, '#f0e4c8', { at: [-Math.sin(r) * len, 0.45 + Math.cos(r) * len, Math.sin(r * 0.3) * len], rot: [r * 0.3, 0, r] }, 10);
    }
  },

  tripodLamp(s, glow) {
    // 三根淺木腳撐起一個白色布筒燈罩
    for (const a of [0.5, 2.6, 4.7]) s.tube(0.025, 0.03, 1.5, OAK, { at: [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], rot: [-Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2] }, 8);
    s.tube(0.24, 0.24, 0.35, LINEN, { at: [0, 1.4, 0] }, 20);
    glow.tube(0.22, 0.22, 0.02, '#fff2c8', { at: [0, 1.39, 0] }, 20);
    s.ring(0.24, 0.008, CHARCOAL, { at: [0, 1.75, 0], rot: [Math.PI / 2, 0, 0] });
  },
  globeLamp(s, glow) {
    // 細細的黑色燈桿，頂上一顆白色紙燈籠球
    s.tube(0.18, 0.2, 0.04, CHARCOAL, {}, 14).tube(0.012, 0.012, 1.1, CHARCOAL, { at: [0, 0.04, 0] }, 6);
    glow.ball(0.25, 0.25, 0.25, '#fff6e4', { at: [0, 1.35, 0] }, 18);
    for (let k = 0; k < 6; k++) s.ring(0.25 * Math.sin(((k + 1) * Math.PI) / 7), 0.004, '#e0d8c8', { at: [0, 1.35 - 0.25 * Math.cos(((k + 1) * Math.PI) / 7), 0], rot: [Math.PI / 2, 0, 0] });
  },

  ladderShelf(s, _glow, deco) {
    // 靠牆的木梯層架：兩根斜斜的梯腳，層板越往上越窄
    for (const x of [-0.5, 0.5]) {
      s.box(0.05, 1.9, 0.05, OAK, { at: [x, 0, 0.2], rot: [-0.2, 0, 0] }, 0.01);
      s.box(0.05, 1.9, 0.05, OAK, { at: [x, 0, -0.26] }, 0.01);
    }
    for (const [y, d] of [[0.2, 0.55], [0.7, 0.45], [1.2, 0.35]] as const) s.box(1.05, 0.04, d, BIRCH, { at: [0, y - 0.04, -0.27 + d / 2] }, 0.01);
    deco.tube(0.08, 0.07, 0.18, WHITE, { at: [-0.25, 0.2, -0.05] }, 12).box(0.25, 0.1, 0.18, SAGE, { at: [0.2, 0.7, -0.1] }, 0.02).ball(0.08, 0.08, 0.08, LEAF, { at: [0, 1.28, -0.15] }, 10);
  },
  cubeShelf(s, _glow, deco) {
    // 白色方格收納櫃：上下兩排各三格，有幾格放著編織收納籃
    s.box(1.3, 1.3, 0.5, WHITE, {}, 0.02);
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      const [x, y] = [-0.42 + col * 0.42, 0.06 + row * 0.62];
      s.box(0.38, 0.56, 0.02, '#e8e8e4', { at: [x, y, 0.24] }, 0.01);
      if ((row + col) % 2) s.box(0.34, 0.36, 0.3, row ? '#c8a870' : FOG, { at: [x, y, 0.12] }, 0.04).ring(0.04, 0.01, CHARCOAL, { at: [x, y + 0.28, 0.27] }, Math.PI);
    }
    s.box(1.3, 0.04, 0.5, WHITE, { at: [0, 0.63, 0] }, 0.01);
    deco.box(0.3, 0.16, 0.2, DUSK, { at: [0, 1.3, 0] }, 0.03).tube(0.06, 0.06, 0.12, MUSTARD, { at: [0, 0.66, 0.05] }, 12);
  },

  dalaHorse(s) {
    // 木雕紅色小馬：方方的身體、畫著白色和藍色的花紋，站在木台上
    s.box(0.7, 0.08, 0.35, OAK, {}, 0.02);
    const RED = '#d8423a';
    s.box(0.45, 0.25, 0.16, RED, { at: [0, 0.35, 0] }, 0.05);
    for (const x of [-0.17, 0.17]) s.box(0.1, 0.28, 0.12, RED, { at: [x, 0.08, 0] }, 0.03);
    s.box(0.14, 0.35, 0.14, RED, { at: [0.2, 0.55, 0], rot: [0, 0, -0.3] }, 0.04);
    s.box(0.22, 0.12, 0.13, RED, { at: [0.32, 0.78, 0], rot: [0, 0, -0.3] }, 0.04);
    s.box(0.04, 0.3, 0.16, '#2a4a8a', { at: [0.13, 0.62, 0], rot: [0, 0, -0.3] }, 0.01);
    s.tube(0.04, 0.02, 0.2, '#2a4a8a', { at: [-0.24, 0.45, 0], rot: [0, 0, 1.0] }, 6);
    for (const z of [-0.081, 0.081]) {
      s.box(0.3, 0.12, 0.005, '#2a4a8a', { at: [0, 0.4, z] }, 0.03);
      for (let i = 0; i < 3; i++) s.ball(0.025, 0.025, 0.004, i === 1 ? MUSTARD : WHITE, { at: [-0.08 + i * 0.08, 0.46, z * 1.04] }, 6);
      s.ball(0.015, 0.015, 0.004, WHITE, { at: [0.38, 0.82, z * 0.82] }, 6);
    }
  },
  rockingChair(s) {
    // 木頭搖椅：弧形的搖腳、高高的直條椅背，坐墊上放著小抱枕；椅子朝前
    for (const x of [-0.28, 0.28]) {
      const runner = new Shape();
      for (let i = 0; i < 10; i++) { const a = -0.5 + (i / 9) * 1.0; runner.box(0.05, 0.04, 0.12, OAK, { at: [0, 1.0 - Math.cos(a) * 1.0, Math.sin(a) * 1.0], rot: [a, 0, 0] }, 0.01); }
      s.put(runner, { at: [x, 0.02, 0] });
      s.tube(0.025, 0.025, 0.4, OAK, { at: [x, 0.05, 0.2] }, 6).tube(0.025, 0.025, 1.05, OAK, { at: [x, 0.05, -0.2], rot: [-0.15, 0, 0] }, 6);
    }
    s.box(0.62, 0.05, 0.48, BIRCH, { at: [0, 0.45, 0] }, 0.02);
    for (let i = 0; i < 5; i++) s.box(0.06, 0.6, 0.03, BIRCH, { at: [-0.22 + i * 0.11, 0.55, -0.27], rot: [-0.15, 0, 0] }, 0.01);
    s.box(0.62, 0.06, 0.05, OAK, { at: [0, 1.13, -0.36], rot: [-0.15, 0, 0] }, 0.02);
    s.box(0.32, 0.25, 0.12, DUSK, { at: [0, 0.52, -0.18], rot: [-0.2, 0, 0] }, 0.06);
  },

  plateWall(s) {
    // 牆上掛著五個大小不同的瓷盤，有的畫藍色花紋
    const plates: [number, number, number, string][] = [[-0.32, 0.35, 0.16, WHITE], [0.05, 0.42, 0.2, '#e8eef8'], [0.38, 0.32, 0.13, WHITE], [-0.1, 0.1, 0.1, '#f8f0e8'], [0.22, 0.08, 0.09, WHITE]];
    plates.forEach(([x, y, r, c], i) => {
      s.tube(r, r, 0.02, c, { at: [x, y, 0.01], rot: [Math.PI / 2, 0, 0] }, 20);
      s.ring(r * 0.75, 0.006, i % 2 ? DUSK : '#7a9ac8', { at: [x, y, 0.032] });
      if (i % 2 === 0) for (let k = 0; k < 4; k++) s.ball(r * 0.18, r * 0.08, 0.004, DUSK, { at: [x, y, 0.033], rot: [0, 0, (k * Math.PI) / 2] }, 6);
    });
  },
  lineArt(s) {
    // 細木框裡一張簡單的線條畫：一張側臉、一片葉子和一顆太陽
    s.box(0.7, 0.9, 0.03, OAK, {}, 0.01).box(0.62, 0.82, 0.01, LINEN, { at: [0, 0.04, 0.02] }, 0);
    s.ring(0.14, 0.008, CHARCOAL, { at: [-0.05, 0.5, 0.03] }, Math.PI * 1.6);
    s.box(0.008, 0.25, 0.005, CHARCOAL, { at: [0.08, 0.2, 0.03], rot: [0, 0, 0.1] }, 0);
    s.ball(0.08, 0.08, 0.004, BLUSH, { at: [0.15, 0.65, 0.028] }, 12);
    s.ball(0.04, 0.1, 0.004, SAGE, { at: [-0.18, 0.2, 0.028], rot: [0, 0, 0.4] }, 8);
  },
  mountainPrint(s) {
    // 橫幅的山景版畫：深藍、灰藍、淡綠三層山，天上一顆白太陽
    s.box(1.0, 0.7, 0.03, CHARCOAL, {}, 0.01).box(0.92, 0.62, 0.01, '#f4efe4', { at: [0, 0.04, 0.02] }, 0);
    for (const [x, w, h, c, z] of [[-0.18, 0.3, 0.36, FOG, 0.026], [0.17, 0.3, 0.3, DUSK, 0.028], [-0.02, 0.42, 0.16, SAGE, 0.03]] as const) s.tube(0.001, w, h, c, { at: [x, 0.05, z], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.02] }, 4);
    s.ball(0.06, 0.06, 0.004, WHITE, { at: [0.28, 0.5, 0.03] }, 12);
  },

  candleTray(s, glow) {
    // 木托盤上三根高高矮矮的蠟燭和一小撮乾燥花
    s.box(0.34, 0.02, 0.18, OAK, {}, 0.01);
    for (const [x, h] of [[-0.1, 0.12], [0, 0.08], [0.09, 0.15]] as const) {
      s.tube(0.03, 0.03, h, LINEN, { at: [x, 0.02, 0] }, 10);
      glow.ball(0.012, 0.025, 0.012, '#ffcc66', { at: [x, h + 0.05, 0] }, 6);
    }
    s.tube(0.003, 0.003, 0.1, '#a08860', { at: [0.14, 0.02, 0.05], rot: [0, 0, -0.3] }, 4).ball(0.02, 0.025, 0.02, BLUSH, { at: [0.17, 0.12, 0.05] }, 6);
  },
  pourOver(s) {
    // 細嘴手沖壺和玻璃分享壺，上面架著陶瓷濾杯
    s.tube(0.06, 0.07, 0.12, CHARCOAL, { at: [-0.08, 0, 0] }, 14).tube(0.004, 0.01, 0.14, CHARCOAL, { at: [-0.02, 0.06, 0], rot: [0, 0, -0.9] }, 6);
    s.ring(0.04, 0.008, CHARCOAL, { at: [-0.15, 0.07, 0] }, Math.PI);
    s.tube(0.055, 0.06, 0.12, '#e6f4ff', { at: [0.09, 0, 0] }, 14).tube(0.055, 0.055, 0.06, '#6a4a30', { at: [0.09, 0, 0] }, 14);
    s.tube(0.065, 0.035, 0.07, WHITE, { at: [0.09, 0.12, 0] }, 14);
  },
  mugTree(s) {
    // 木頭杯架，彎彎的枝上掛著三個不同顏色的馬克杯
    s.tube(0.08, 0.09, 0.02, OAK, {}, 12).tube(0.012, 0.012, 0.32, OAK, { at: [0, 0.02, 0] }, 6);
    [[0, SAGE], [2.1, BLUSH], [4.2, DUSK]].forEach(([a, c]) => {
      const ang = a as number;
      s.tube(0.006, 0.006, 0.08, OAK, { at: [0, 0.22 + ang * 0.015, 0], rot: [Math.sin(ang) * 1.2, 0, -Math.cos(ang) * 1.2] }, 4);
      s.tube(0.035, 0.032, 0.07, c as string, { at: [Math.cos(ang) * 0.1, 0.13 + ang * 0.015, Math.sin(ang) * 0.1] }, 10);
    });
  },
};
