// 第二輪家具（五）：恐龍樂園、熱帶海灘、法式宮廷、北歐簡約、萬聖南瓜各補 4 件，每件外形都不同。
// 大型擺設會動的部分畫在 move 裡，原點是 furniture.ts 寫的 motion.at。
import type { DinoPlusKind, NordicPlusKind, PalacePlusKind, SpookyPlusKind, TikiPlusKind } from '../furniture.ts';
import { GOLD, WHITE, heart, ring, star, type Build } from './parts.ts';
import { Shape } from './shape.ts';

const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

// ---------- 恐龍樂園 ----------

const DINO_GREEN = '#5fbf5a';
const DINO_DARK = '#3f8a3a';
const BONE = '#f4ead0';
const ROCK = '#9a8a7a';
const LAVA = '#ff6a2a';

export const DINO_PLUS_MODELS: Record<DinoPlusKind, Build> = {
  digKit(s) {
    // 一盤沙裡露出半截化石骨頭，旁邊擺著刷子和小鏟子
    s.box(0.42, 0.06, 0.28, '#8a5a35', {}, 0.01).box(0.38, 0.04, 0.24, '#f0d090', { at: [0, 0.04, 0] }, 0.01);
    s.tube(0.015, 0.015, 0.22, BONE, { at: [-0.12, 0.09, 0], rot: [0, 0.3, -HALF] }, 6);
    for (const dx of [-0.13, 0.11]) for (const dz of [-0.025, 0.025]) s.ball(0.025, 0.02, 0.02, BONE, { at: [dx, 0.09, dz + dx * 0.3] }, 6);
    for (let i = 0; i < 4; i++) s.ball(0.03, 0.012, 0.015, BONE, { at: [0.1, 0.085, -0.08 + i * 0.03], rot: [0, 0.4, 0] }, 5);
    s.tube(0.008, 0.008, 0.14, '#c98a52', { at: [0.05, 0.1, 0.1], rot: [0, 0.8, -1.3] }, 4).box(0.035, 0.03, 0.025, '#e8b03a', { at: [0.18, 0.09, 0.03] }, 0.01);
    s.box(0.05, 0.005, 0.06, '#9aa0ae', { at: [-0.15, 0.1, 0.09], rot: [0, 0.5, 0] }, 0).tube(0.006, 0.006, 0.08, '#c98a52', { at: [-0.13, 0.1, 0.07], rot: [0, 0.5, -1.4] }, 4);
  },
  eggBed(s) {
    // 一顆大恐龍蛋殼裂成上下兩半，下半邊鋸齒狀是床，上半蓋在旁邊
    s.tube(0.42, 0.3, 0.4, '#f4f0dc', { at: [0, 0.1, 0] }, 22).ball(0.3, 0.12, 0.3, '#f4f0dc', { at: [0, 0.12, 0] }, 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      s.tube(0.001, 0.08, 0.14, '#f4f0dc', { at: [Math.cos(a) * 0.38, 0.5, Math.sin(a) * 0.38], rot: [Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15], scale: [1, 1, 0.5] }, 3);
    }
    for (const [x, y, z] of [[0.2, 0.25, 0.32], [-0.3, 0.35, 0.22], [0.05, 0.45, -0.38]] as const) s.ball(0.07, 0.05, 0.03, '#8fd06a', { at: [x, y, z] }, 6);
    s.tube(0.38, 0.38, 0.05, '#ffe8c8', { at: [0, 0.45, 0] }, 18);
    s.tube(0.22, 0.12, 0.16, '#f4f0dc', { at: [0.5, 0.02, 0.4], rot: [0.3, 0, 0.2] }, 14);
    for (let i = 0; i < 7; i++) s.tube(0.001, 0.05, 0.08, '#f4f0dc', { at: [0.5 + Math.cos(i) * 0.2, 0.16, 0.4 + Math.sin(i) * 0.2] }, 3);
  },
  dinoNest(s) {
    // 用大片蕨葉和石頭圍成的巢，中間軟軟的，邊上躺著一顆斑點蛋
    s.ball(0.55, 0.1, 0.5, '#c9a060', { at: [0, 0.05, 0] }, 14);
    ring(10, (a) => s.ball(0.12, 0.08, 0.1, ROCK, { at: [Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.5] }, 6));
    ring(9, (a) => s.ball(0.25, 0.03, 0.09, a % 1 < 0.5 ? DINO_GREEN : DINO_DARK, { at: [Math.cos(a) * 0.48, 0.18, Math.sin(a) * 0.43], rot: [0, -a, 0.5] }, 8));
    s.ball(0.42, 0.06, 0.37, '#f0e0b8', { at: [0, 0.12, 0] }, 12);
    s.ball(0.1, 0.13, 0.1, '#bfe0f0', { at: [0.42, 0.22, -0.2] }, 10);
    for (let i = 0; i < 4; i++) s.ball(0.02, 0.02, 0.01, '#5a8ab8', { at: [0.42 + Math.cos(i * 1.6) * 0.08, 0.22 + Math.sin(i * 1.6) * 0.08, -0.11] }, 4);
  },
  pteroPole(s, _glow, _deco, move) {
    // 火山岩柱上，三隻翼龍張開翅膀，繞著柱子一圈一圈地飛
    s.tube(0.5, 0.65, 0.35, ROCK, {}, 9).tube(0.25, 0.4, 1.2, '#8a7a6a', { at: [0, 0.35, 0] }, 9);
    for (let i = 0; i < 6; i++) s.ball(0.04, 0.06, 0.03, LAVA, { at: [Math.cos(i) * 0.3, 0.5 + i * 0.15, Math.sin(i) * 0.3] }, 6);
    s.tube(0.18, 0.25, 0.15, '#6a5a4a', { at: [0, 1.55, 0] }, 9).ball(0.14, 0.08, 0.14, LAVA, { at: [0, 1.7, 0] }, 10);
    move.tube(0.04, 0.04, 2.6, '#6a5a4a', {}, 6);
    ring(3, (a, i) => {
      const color = ['#e8774a', '#8a6ad0', '#3fa8a8'][i]!;
      const p = new Shape().ball(0.18, 0.07, 0.07, color, {}, 10).ball(0.08, 0.06, 0.05, color, { at: [0.2, 0.05, 0] }, 8);
      p.tube(0.001, 0.03, 0.18, '#f0d080', { at: [0.27, 0.05, 0], rot: [0, 0, -HALF] }, 5).tube(0.001, 0.04, 0.14, color, { at: [0.15, 0.1, 0], rot: [0, 0, -0.5] }, 4);
      for (const side of [-1, 1]) p.tube(0.001, 0.25, 0.55, color, { at: [0, 0.02, side * 0.03], rot: [side * -HALF, 0, 0], scale: [1, 1, 0.12] }, 3);
      p.ball(0.015, 0.015, 0.01, '#2a2a33', { at: [0.24, 0.08, 0.04] }, 4);
      const [x, z] = [Math.cos(a) * 0.9, Math.sin(a) * 0.9];
      move.box(0.9, 0.025, 0.025, '#6a5a4a', { at: [Math.cos(a) * 0.45, 2.2 - i * 0.25, Math.sin(a) * 0.45], rot: [0, -a, 0] }, 0);
      move.put(p, { at: [x, 2.0 - i * 0.25, z], rot: [0, -a - HALF, 0.1] });
    });
  },
};

// ---------- 熱帶海灘 ----------

const SAND = '#f4d898';
const COCO = '#8a5a35';
const HIBISCUS = '#ff4a7a';
const OCEAN = '#2fb8e8';
const FOAM = '#f0fbff';

export const TIKI_PLUS_MODELS: Record<TikiPlusKind, Build> = {
  sandCastle(s) {
    // 沙堆成的小城堡：三座圓塔、一道城牆，塔頂插一面小旗，旁邊一個小水桶
    s.box(0.34, 0.06, 0.24, SAND, {}, 0.03);
    for (const [x, h] of [[-0.12, 0.18], [0.12, 0.15], [0, 0.26]] as const) {
      s.tube(0.05, 0.055, h, '#ecc880', { at: [x, 0.05, x === 0 ? -0.05 : 0.03] }, 10);
      ring(5, (a) => s.box(0.02, 0.025, 0.02, '#ecc880', { at: [x + Math.cos(a) * 0.045, 0.05 + h, (x === 0 ? -0.05 : 0.03) + Math.sin(a) * 0.045] }, 0));
    }
    s.box(0.24, 0.08, 0.04, '#ecc880', { at: [0, 0.05, 0.06] }, 0.01).tube(0.004, 0.004, 0.1, COCO, { at: [0, 0.31, -0.05] }, 4).box(0.05, 0.03, 0.004, HIBISCUS, { at: [0.025, 0.38, -0.05] }, 0);
    s.tube(0.04, 0.035, 0.06, OCEAN, { at: [0.15, 0, 0.1] }, 10).ring(0.03, 0.004, '#ffd23f', { at: [0.15, 0.08, 0.1] }, Math.PI);
  },
  coconutBed(s) {
    // 剖半的大椰子殼：棕色毛毛外殼、白色椰肉邊，殼口插一朵扶桑花
    s.tube(0.44, 0.3, 0.3, COCO, { at: [0, 0.08, 0] }, 22).ball(0.3, 0.1, 0.3, COCO, { at: [0, 0.1, 0] }, 14);
    for (let i = 0; i < 20; i++) s.box(0.12, 0.012, 0.015, '#6a4028', { at: [Math.cos(i * 0.9) * 0.4, 0.12 + (i % 4) * 0.06, Math.sin(i * 0.9) * 0.4], rot: [0, -i * 0.9, 0.4] }, 0);
    s.tube(0.44, 0.44, 0.03, '#fff8ee', { at: [0, 0.38, 0] }, 24).tube(0.38, 0.38, 0.035, '#f0e8d0', { at: [0, 0.38, 0] }, 24);
    s.ball(0.32, 0.06, 0.32, '#c8f0e0', { at: [0, 0.42, 0] }, 12);
    ring(5, (a) => s.ball(0.06, 0.03, 0.035, HIBISCUS, { at: [0.36 + Math.cos(a) * 0.05, 0.46, 0.25 + Math.sin(a) * 0.05], rot: [0, 0, a] }, 6));
    s.ball(0.02, 0.02, 0.02, '#ffd23f', { at: [0.36, 0.48, 0.25] }, 5);
  },
  beachLounger(s) {
    // 木框沙灘躺椅，條紋帆布靠背斜斜立起，旁邊一頂小陽傘
    for (const z of [-0.32, 0.32]) {
      s.box(1.3, 0.05, 0.05, '#c98a52', { at: [0, 0.25, z] }, 0.01);
      for (const x of [-0.5, 0.5]) s.box(0.05, 0.27, 0.05, '#c98a52', { at: [x, 0, z] }, 0.01);
      s.box(0.05, 0.6, 0.05, '#c98a52', { at: [-0.6, 0.25, z], rot: [0, 0, 0.8] }, 0.01);
    }
    for (let i = 0; i < 6; i++) s.box(0.82, 0.04, 0.105, i % 2 ? WHITE : OCEAN, { at: [0.22, 0.28, -0.27 + i * 0.105] }, 0.005).box(0.5, 0.04, 0.105, i % 2 ? WHITE : OCEAN, { at: [-0.4, 0.5, -0.27 + i * 0.105], rot: [0, 0, 0.8] }, 0.005);
    s.box(0.25, 0.08, 0.5, '#ffe070', { at: [-0.35, 0.5, 0], rot: [0, 0, 0.8] }, 0.04);
    s.tube(0.015, 0.015, 1.0, WHITE, { at: [0.62, 0, -0.38] }, 5);
    for (let i = 0; i < 8; i++) s.tube(0.001, 0.4, 0.2, i % 2 ? HIBISCUS : '#ffd23f', { at: [0.62, 0.95, -0.38], rot: [0, (i * Math.PI) / 4, 0], scale: [1, 1, 0.4] }, 3);
  },
  surfWave(s, _glow, _deco, move) {
    // 藍色大浪捲起來，浪頭白色泡沫；一隻小海獺站在衝浪板上前後搖
    s.box(2.2, 0.12, 1.3, '#1f8ac8', {}, 0.05);
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * Math.PI * 1.3;
      s.box(0.3, 0.28, 1.2, i % 2 ? OCEAN : '#5fd0f0', { at: [-0.75 + Math.sin(a) * 0.45, 0.12 + (1 - Math.cos(a)) * 0.75, -0.05], rot: [0, 0, -a] }, 0.06);
    }
    for (let i = 0; i < 9; i++) s.ball(0.1, 0.08, 0.1, FOAM, { at: [-0.95 + (i % 3) * 0.15, 1.75 - Math.floor(i / 3) * 0.12, -0.45 + i * 0.11] }, 8);
    for (let i = 0; i < 7; i++) s.ball(0.12, 0.05, 0.1, FOAM, { at: [-0.3 + i * 0.22, 0.14, 0.55] }, 8);
    move.ball(0.7, 0.05, 0.2, '#ffd23f', {}, 14).box(1.2, 0.02, 0.04, HIBISCUS, { at: [0, 0.04, 0] }, 0);
    const otter = new Shape().ball(0.12, 0.2, 0.11, '#9a6a4a', { at: [0, 0.25, 0] }, 12).ball(0.1, 0.09, 0.09, '#9a6a4a', { at: [0, 0.5, 0] }, 10).ball(0.07, 0.05, 0.04, '#e8c8a0', { at: [0, 0.47, 0.07] }, 8);
    for (const side of [-1, 1]) {
      otter.ball(0.015, 0.015, 0.01, '#2a2a33', { at: [side * 0.035, 0.53, 0.08] }, 5).ball(0.025, 0.02, 0.015, '#9a6a4a', { at: [side * 0.08, 0.57, 0] }, 5);
      otter.tube(0.03, 0.03, 0.25, '#9a6a4a', { at: [side * 0.1, 0.35, 0], rot: [0, 0, side * -1.2] }, 6);
      otter.tube(0.035, 0.035, 0.12, '#9a6a4a', { at: [side * 0.05, 0.02, 0] }, 6);
    }
    move.put(otter, { at: [0, 0.03, 0] });
  },
};

// ---------- 法式宮廷 ----------

const ROSE = '#f8b8c8';
const BLUSH = '#ffd8e0';
const SKY = '#a8d0f0';
const PEARL = '#fff4ec';

export const PALACE_PLUS_MODELS: Record<PalacePlusKind, Build> = {
  jewelBox(s) {
    // 金色貝殼腳的粉色珠寶盒，蓋子半開，探出一串珍珠項鍊和一顆寶石
    for (const [x, z] of [[-0.13, -0.08], [0.13, -0.08], [-0.13, 0.08], [0.13, 0.08]] as const) s.ball(0.025, 0.02, 0.025, GOLD, { at: [x, 0.02, z] }, 6);
    s.box(0.32, 0.12, 0.2, ROSE, { at: [0, 0.03, 0] }, 0.03).box(0.33, 0.02, 0.21, GOLD, { at: [0, 0.14, 0] }, 0.005);
    s.box(0.32, 0.05, 0.2, ROSE, { at: [0, 0.16, -0.1], rot: [-1.0, 0, 0] }, 0.03).ball(0.04, 0.04, 0.015, GOLD, { at: [0, 0.3, -0.08] }, 8);
    for (let i = 0; i < 12; i++) s.ball(0.015, 0.015, 0.015, PEARL, { at: [-0.12 + i * 0.022, 0.16 + Math.sin(i * 0.3) * 0.02, 0.1 + Math.sin(i * 0.5) * 0.04] }, 6);
    s.tube(0.001, 0.035, 0.03, '#6aa8ff', { at: [0.05, 0.16, 0], rot: [Math.PI, 0, 0] }, 6).tube(0.035, 0.025, 0.02, '#6aa8ff', { at: [0.05, 0.16, 0] }, 6);
  },
  canopyBed(s) {
    // 四柱小床掛著粉紅帷幔，床頭板是一顆愛心，頂上一頂小皇冠
    s.box(0.95, 0.2, 0.85, WHITE, { at: [0, 0.08, 0] }, 0.04).box(0.85, 0.08, 0.75, BLUSH, { at: [0, 0.28, 0] }, 0.04);
    for (const [x, z] of [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]] as const) s.tube(0.03, 0.03, 1.35, GOLD, { at: [x, 0, z] }, 8).ball(0.045, 0.045, 0.045, GOLD, { at: [x, 1.36, z] }, 8);
    s.put(heart(0.5, 0.06, ROSE), { at: [0, 0.3, -0.42] });
    s.box(0.98, 0.06, 0.88, ROSE, { at: [0, 1.32, 0] }, 0.03);
    for (const x of [-0.45, 0.45]) for (const z of [-0.3, 0.3]) s.ball(0.06, 0.48, 0.12, BLUSH, { at: [x * 1.02, 0.88, z * 1.15] }, 10);
    for (let i = 0; i < 8; i++) s.ball(0.07, 0.05, 0.03, ROSE, { at: [-0.42 + i * 0.12, 1.28, 0.44] }, 6);
    const crown = new Shape().tube(0.12, 0.11, 0.08, GOLD, {}, 12);
    ring(5, (a) => crown.tube(0.001, 0.025, 0.08, GOLD, { at: [Math.cos(a) * 0.11, 0.08, Math.sin(a) * 0.11] }, 4).ball(0.015, 0.015, 0.015, '#ff6a8a', { at: [Math.cos(a) * 0.11, 0.17, Math.sin(a) * 0.11] }, 4));
    s.put(crown, { at: [0, 1.38, 0] });
    s.ball(0.15, 0.08, 0.1, PEARL, { at: [-0.2, 0.38, -0.2] }, 10);
  },
  velvetSofa(s) {
    // 天藍色絲絨小沙發：捲曲的扶手、金色彎腳，椅背上緣是波浪形
    for (const [x, z] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]] as const) s.tube(0.025, 0.04, 0.18, GOLD, { at: [x, 0, z], rot: [z * 0.3, 0, -x * 0.3] }, 6);
    s.box(1.25, 0.18, 0.75, SKY, { at: [0, 0.16, 0] }, 0.06).box(1.1, 0.1, 0.6, '#c8e4f8', { at: [0, 0.32, 0.04] }, 0.05);
    for (let i = 0; i < 5; i++) s.ball(0.15, 0.25, 0.08, SKY, { at: [-0.44 + i * 0.22, 0.6 - Math.abs(i - 2) * 0.05, -0.32] }, 10);
    s.box(1.15, 0.3, 0.12, SKY, { at: [0, 0.32, -0.32] }, 0.04);
    for (const x of [-0.6, 0.6]) s.tube(0.12, 0.12, 0.7, SKY, { at: [x, 0.42, -0.35], rot: FLAT }, 14).tube(0.06, 0.06, 0.71, GOLD, { at: [x, 0.42, -0.355], rot: FLAT }, 10);
    for (let i = 0; i < 3; i++) s.ball(0.02, 0.02, 0.015, GOLD, { at: [-0.3 + i * 0.3, 0.55, -0.24] }, 5);
  },
  royalFountain(s, glow, _deco, move) {
    // 三層大理石噴泉，每層邊緣有水往下流，頂上一顆金球被水柱頂著上下跳
    s.tube(0.95, 1.0, 0.35, '#f0ece4', {}, 28).tube(0.88, 0.88, 0.03, '#6ac8f0', { at: [0, 0.3, 0] }, 28);
    s.tube(0.12, 0.18, 0.9, '#e8e0d4', { at: [0, 0.33, 0] }, 12);
    s.tube(0.6, 0.35, 0.2, '#f0ece4', { at: [0, 1.15, 0] }, 24).tube(0.55, 0.55, 0.03, '#6ac8f0', { at: [0, 1.32, 0] }, 24);
    s.tube(0.08, 0.12, 0.45, '#e8e0d4', { at: [0, 1.35, 0] }, 10);
    s.tube(0.32, 0.18, 0.15, '#f0ece4', { at: [0, 1.8, 0] }, 20).tube(0.28, 0.28, 0.03, '#6ac8f0', { at: [0, 1.92, 0] }, 20);
    for (const [r, y, n] of [[0.58, 1.12, 14], [0.3, 1.78, 9]] as const) ring(n, (a) => s.tube(0.018, 0.012, 0.4, '#bfe8ff', { at: [Math.cos(a) * r, y - 0.4, Math.sin(a) * r] }, 4));
    s.tube(0.02, 0.04, 0.3, '#bfe8ff', { at: [0, 1.95, 0] }, 6);
    ring(8, (a) => s.put(heart(0.08, 0.02, ROSE), { at: [Math.cos(a) * 0.98, 0.12, Math.sin(a) * 0.98], rot: [0, -a + HALF, 0] }));
    move.ball(0.1, 0.1, 0.1, GOLD, {}, 12);
    glow.ball(0.05, 0.05, 0.05, '#fff1a8', { at: [0, 2.55, 0] }, 6);
  },
};

// ---------- 北歐簡約 ----------

const BIRCH = '#e8d0a8';
const OAK = '#c8965a';
const SAGE = '#9ab89a';
const GREY = '#b8bcc0';
const MUSTARD = '#e8b84a';

export const NORDIC_PLUS_MODELS: Record<NordicPlusKind, Build> = {
  woodBirds(s) {
    // 三隻圓滾滾的木頭小鳥站在一根樹枝上，大小、顏色各不同
    s.box(0.42, 0.02, 0.12, OAK, {}, 0.01).tube(0.012, 0.012, 0.4, '#8a6a4a', { at: [-0.2, 0.06, 0], rot: [0, 0, -HALF] }, 5);
    for (const [x, r, c] of [[-0.12, 0.06, SAGE], [0.02, 0.075, MUSTARD], [0.14, 0.055, GREY]] as const) {
      s.ball(r, r * 0.9, r * 0.85, c, { at: [x, 0.07 + r, 0] }, 12).tube(0.001, r * 0.3, r * 0.4, '#5a4a3a', { at: [x + r * 0.9, 0.07 + r * 1.15, 0], rot: [0, 0, -HALF] }, 4);
      s.ball(0.008, 0.008, 0.006, '#2a2a33', { at: [x + r * 0.55, 0.07 + r * 1.3, r * 0.45] }, 4).tube(0.001, r * 0.4, r * 0.6, c, { at: [x - r * 0.8, 0.07 + r * 1.05, 0], rot: [0, 0, HALF + 0.4], scale: [1, 1, 0.3] }, 3);
    }
  },
  feltCave(s) {
    // 灰色毛氈做的圓頂貓洞，前面一個圓門，頂上被壓扁剛好可以躺
    s.ball(0.45, 0.42, 0.45, GREY, { at: [0, 0.22, 0] }, 18);
    s.tube(0.42, 0.42, 0.22, GREY, {}, 20);
    for (let i = 0; i < 6; i++) s.ring(0.45 - i * 0.01, 0.008, '#a0a4a8', { at: [0, 0.08 + i * 0.08, 0], rot: FLAT });
    s.tube(0.2, 0.2, 0.06, '#5a5e64', { at: [0, 0.27, 0.4], rot: FLAT }, 18).ring(0.2, 0.03, MUSTARD, { at: [0, 0.27, 0.46] });
    s.ball(0.32, 0.04, 0.32, '#d8dcdf', { at: [0, 0.63, 0] }, 14);
    s.ball(0.04, 0.04, 0.04, MUSTARD, { at: [0.25, 0.62, 0.25] }, 6);
  },
  woodDogBed(s) {
    // 淺色原木框的方形狗床，前緣開低口，墊子上一條鼠尾草綠毯子
    s.box(1.2, 0.12, 0.9, BIRCH, {}, 0.03);
    s.box(1.2, 0.32, 0.06, BIRCH, { at: [0, 0.12, -0.42] }, 0.02);
    for (const x of [-0.57, 0.57]) s.box(0.06, 0.25, 0.9, BIRCH, { at: [x, 0.12, 0] }, 0.02);
    s.box(1.2, 0.1, 0.06, BIRCH, { at: [0, 0.12, 0.42] }, 0.02);
    for (const [x, z] of [[-0.55, -0.4], [0.55, -0.4], [-0.55, 0.4], [0.55, 0.4]] as const) s.tube(0.03, 0.025, 0.08, OAK, { at: [x, -0.04, z] }, 6);
    s.box(1.05, 0.1, 0.75, '#f0ece4', { at: [0, 0.12, 0] }, 0.05).box(0.5, 0.03, 0.76, SAGE, { at: [0.25, 0.22, 0], rot: [0, 0, 0.05] }, 0.01);
  },
  hangingMobile(s, _glow, _deco, move) {
    // 天花板般高的細木架，掛著平衡吊飾：雲、月亮、小鳥和水滴慢慢轉
    s.tube(0.4, 0.45, 0.06, OAK, {}, 20);
    s.tube(0.025, 0.025, 2.4, OAK, { at: [0, 0.06, 0] }, 8);
    s.box(0.04, 0.04, 0.5, OAK, { at: [0, 2.43, -0.25] }, 0.01);
    move.tube(0.005, 0.005, 0.15, '#5a4a3a', { at: [0, -0.15, 0] }, 4);
    move.box(1.6, 0.02, 0.02, OAK, { at: [0, -0.15, 0] }, 0).box(0.02, 0.02, 1.2, OAK, { at: [0, -0.15, 0] }, 0);
    const items: [number, number, (sh: Shape) => void][] = [
      [0.8, 0, (sh) => { for (const [x, r] of [[-0.08, 0.08], [0.06, 0.1], [0.16, 0.07]] as const) sh.ball(r, r * 0.8, 0.05, WHITE, { at: [x, 0, 0] }, 10); }],
      [-0.8, 0, (sh) => { sh.ball(0.14, 0.14, 0.04, MUSTARD, {}, 14).ball(0.12, 0.13, 0.045, '#f0ece4', { at: [0.07, 0.03, 0] }, 12); }],
      [0, 0.6, (sh) => { sh.ball(0.12, 0.08, 0.06, SAGE, {}, 10).tube(0.001, 0.04, 0.06, '#5a4a3a', { at: [0.14, 0.02, 0], rot: [0, 0, -HALF] }, 4).tube(0.001, 0.08, 0.14, SAGE, { at: [0, 0.04, 0], rot: [0, 0, 0.5], scale: [1, 1, 0.3] }, 3); }],
      [0, -0.6, (sh) => { sh.ball(0.08, 0.1, 0.06, '#8ac8e8', {}, 10).tube(0.001, 0.07, 0.1, '#8ac8e8', { at: [0, 0.06, 0] }, 10); }],
    ];
    items.forEach(([x, z, draw], i) => {
      const len = 0.4 + (i % 2) * 0.25;
      move.tube(0.004, 0.004, len, '#5a4a3a', { at: [x, -0.15 - len, z] }, 4);
      const sh = new Shape();
      draw(sh);
      move.put(sh, { at: [x, -0.28 - len, z] });
    });
  },
};

// ---------- 萬聖南瓜 ----------

const PUMPKIN = '#ff8a2a';
const NIGHT = '#3a2a5a';
const WITCH = '#7a4ac0';
const LIME = '#9ae05a';
const GHOST = '#f4f2ff';

export const SPOOKY_PLUS_MODELS: Record<SpookyPlusKind, Build> = {
  witchHat(s) {
    // 尖尖的女巫帽倒過來當糖果盒，帽緣有星星，帽子裡塞滿糖果
    s.tube(0.17, 0.17, 0.02, WITCH, {}, 20);
    s.tube(0.13, 0.03, 0.22, WITCH, { at: [0, 0.02, 0] }, 16).ring(0.13, 0.02, LIME, { at: [0, 0.04, 0], rot: FLAT });
    s.tube(0.035, 0.001, 0.14, WITCH, { at: [0.02, 0.24, 0], rot: [0, 0, -0.7] }, 8);
    s.put(star(0.03, 0.01, GOLD), { at: [0.08, 0.1, 0.11] });
    for (let i = 0; i < 7; i++) s.ball(0.025, 0.02, 0.04, ['#ff5a7a', LIME, '#ffd23f', PUMPKIN][i % 4]!, { at: [-0.1 + (i % 4) * 0.055, 0.03 + Math.floor(i / 4) * 0.02, 0.1 - (i % 3) * 0.03], rot: [0, i, 0] }, 6);
  },
  pumpkinBed(s) {
    // 一顆大南瓜挖出圓門，門上方刻著笑臉眼睛，頂上一根蒂和捲捲藤
    for (let i = 0; i < 8; i++) s.ball(0.24, 0.4, 0.3, i % 2 ? PUMPKIN : '#ff9a3a', { at: [Math.cos((i * Math.PI) / 4) * 0.2, 0.4, Math.sin((i * Math.PI) / 4) * 0.2], rot: [0, -(i * Math.PI) / 4, 0] }, 12);
    s.tube(0.22, 0.24, 0.06, '#4a2a1a', { at: [0, 0.2, 0.4], rot: FLAT, scale: [1, 1, 1] }, 18);
    for (const side of [-1, 1]) s.tube(0.001, 0.07, 0.08, '#4a2a1a', { at: [side * 0.15, 0.55, 0.42], rot: [HALF, 0, 0], scale: [1, 1, 1] }, 3);
    s.tube(0.04, 0.06, 0.18, '#5a8a3a', { at: [0, 0.78, 0], rot: [0, 0, 0.2] }, 8);
    for (let i = 0; i < 6; i++) s.ball(0.025, 0.025, 0.025, LIME, { at: [0.1 + Math.cos(i) * 0.08, 0.82 + i * 0.012, Math.sin(i) * 0.08] }, 5);
    s.ball(0.25, 0.05, 0.25, '#ffd8a8', { at: [0, 0.1, 0.12] }, 12);
  },
  cauldronDog(s, glow) {
    // 黑色三腳大鍋，鍋口冒著綠色泡泡，裡面鋪紫色軟墊
    for (const a of [0.5, 2.6, 4.7]) s.tube(0.04, 0.03, 0.2, '#2a2a33', { at: [Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35] }, 6);
    s.ball(0.5, 0.38, 0.5, '#33333d', { at: [0, 0.38, 0] }, 18);
    s.ring(0.46, 0.06, '#44444f', { at: [0, 0.58, 0], rot: FLAT });
    s.tube(0.43, 0.43, 0.05, WITCH, { at: [0, 0.5, 0] }, 20).ball(0.38, 0.06, 0.38, '#a87ae0', { at: [0, 0.54, 0] }, 12);
    for (const side of [-1, 1]) s.ring(0.08, 0.02, '#44444f', { at: [side * 0.52, 0.48, 0], rot: [0, HALF, 0] });
    for (const [x, z, r] of [[-0.3, -0.25, 0.06], [0.32, -0.15, 0.045], [-0.15, -0.38, 0.04], [0.2, 0.3, 0.05]] as const) glow.ball(r, r, r, LIME, { at: [x, 0.6 + r, z] }, 8);
  },
  ghostTree(s, glow, _deco, move) {
    // 彎彎的紫黑枯樹上掛著南瓜燈，三隻小幽靈繞著樹飄
    s.tube(0.7, 0.9, 0.1, '#5a4a6a', {}, 20);
    s.tube(0.12, 0.2, 1.4, NIGHT, { at: [0, 0.1, 0], rot: [0, 0, 0.08] }, 8);
    for (const [a, len, y] of [[0.6, 0.7, 1.2], [-0.7, 0.6, 1.35], [2.5, 0.5, 1.5]] as const) s.tube(0.03, 0.07, len, NIGHT, { at: [0, y, 0], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] }, 6);
    for (const [x, y, z] of [[0.5, 1.45, 0.25], [-0.45, 1.6, -0.2]] as const) {
      s.tube(0.004, 0.004, 0.12, '#2a2a33', { at: [x, y, z] }, 4);
      s.ball(0.1, 0.08, 0.1, PUMPKIN, { at: [x, y - 0.07, z] }, 10);
      glow.box(0.025, 0.025, 0.01, '#ffe05a', { at: [x - 0.03, y - 0.07, z + 0.095] }, 0).box(0.025, 0.025, 0.01, '#ffe05a', { at: [x + 0.03, y - 0.07, z + 0.095] }, 0);
    }
    ring(3, (a, i) => {
      const g = new Shape().ball(0.16, 0.2, 0.15, GHOST, {}, 12).tube(0.15, 0.17, 0.12, GHOST, { at: [0, -0.18, 0] }, 12);
      for (let k = 0; k < 5; k++) g.ball(0.05, 0.05, 0.05, GHOST, { at: [Math.cos(k * 1.26) * 0.14, -0.2, Math.sin(k * 1.26) * 0.14] }, 6);
      for (const side of [-1, 1]) g.ball(0.025, 0.035, 0.01, '#2a2a33', { at: [side * 0.055, 0.04, 0.14] }, 5).ball(0.05, 0.02, 0.03, GHOST, { at: [side * 0.17, -0.02, 0], rot: [0, 0, side * -0.6] }, 6);
      g.ball(0.025, 0.02, 0.01, '#ff8fb8', { at: [0, -0.03, 0.145] }, 5);
      move.put(g, { at: [Math.cos(a) * 0.85, 0.7 + i * 0.35, Math.sin(a) * 0.85], rot: [0, -a, 0] });
    });
  },
};
