// 第二輪家具（四）：圖書館書房、沙漠綠洲、蒸氣龐克、快樂農場、音樂廳各補 4 件，每件外形都不同。
// 大型擺設會動的部分畫在 move 裡，原點是 furniture.ts 寫的 motion.at。
import type { DesertPlusKind, FarmPlusKind, LibraryPlusKind, MusicPlusKind, SteamPlusKind } from '../furniture.ts';
import { GOLD, WHITE, ring, star, type Build } from './parts.ts';
import { Shape } from './shape.ts';
import { longHand } from './stirring.ts';

const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

const BOOKS = ['#c83a3a', '#3f6fd8', '#3f8a5a', '#e8b03a', '#7a4fb0', '#e8774a'];

/** 一本立著的書，書背朝 +z */
const book = (s: Shape, x: number, y: number, z: number, w: number, h: number, d: number, color: string, tilt = 0) =>
  s.box(w, h, d, color, { at: [x, y, z], rot: [0, 0, tilt] }, 0.01).box(w * 0.6, 0.015, 0.006, GOLD, { at: [x, y + h * 0.75, z + d / 2] }, 0);

// ---------- 圖書館書房 ----------

const WOOD = '#8a5a35';
const DARK = '#5a3a24';
const LEATHER = '#a8503a';
const GREEN = '#2f6a4a';

export const LIBRARY_PLUS_MODELS: Record<LibraryPlusKind, Build> = {
  owlBookends(s) {
    // 兩隻貓頭鷹書擋夾著一排書
    for (const side of [-1, 1]) {
      const owl = new Shape().box(0.1, 0.02, 0.14, DARK, {}, 0.005).ball(0.06, 0.09, 0.05, '#b9844a', { at: [0, 0.1, 0] }, 10).ball(0.045, 0.06, 0.02, '#f0d8a8', { at: [0, 0.09, 0.04] }, 8);
      for (const e of [-1, 1]) owl.ball(0.02, 0.02, 0.01, WHITE, { at: [e * 0.022, 0.15, 0.045] }, 6).ball(0.01, 0.01, 0.006, '#2a2a33', { at: [e * 0.022, 0.15, 0.052] }, 5).tube(0.001, 0.015, 0.035, '#b9844a', { at: [e * 0.035, 0.18, 0] }, 4);
      owl.tube(0.001, 0.01, 0.02, '#ffb02e', { at: [0, 0.13, 0.05], rot: [Math.PI, 0, 0] }, 4);
      s.put(owl, { at: [side * 0.18, 0, 0] });
    }
    for (let i = 0; i < 6; i++) book(s, -0.12 + i * 0.045, 0, 0, 0.04, 0.17 + (i % 3) * 0.02, 0.12, BOOKS[i]!, i === 5 ? -0.2 : 0);
  },
  bookNook(s) {
    // 書疊成的小塔：中間挖出一個窩，頂上一本攤開的書當平台
    for (let layer = 0; layer < 7; layer++) {
      const y = layer * 0.15;
      const turn = (layer % 2) * 0.12;
      if (layer < 3) for (const x of [-0.33, 0.33]) s.box(0.32, 0.14, 0.75, BOOKS[(layer * 2 + (x > 0 ? 1 : 0)) % 6]!, { at: [x, y, 0], rot: [0, turn, 0] }, 0.02);
      else s.box(0.98 - (layer - 3) * 0.06, 0.14, 0.78, BOOKS[layer % 6]!, { at: [0, y, 0], rot: [0, turn - 0.06, 0] }, 0.02);
      s.box(0.02, 0.1, 0.7, '#fff6e0', { at: [layer < 3 ? 0.5 : 0.48 - (layer - 3) * 0.03, y + 0.02, 0], rot: [0, turn, 0] }, 0);
    }
    for (const side of [-1, 1]) s.box(0.4, 0.03, 0.55, '#fff6e0', { at: [side * 0.2, 1.06, 0], rot: [0, 0, side * -0.12] }, 0.01).box(0.42, 0.02, 0.57, LEATHER, { at: [side * 0.2, 1.05, 0], rot: [0, 0, side * -0.12] }, 0.01);
    s.ball(0.3, 0.05, 0.28, '#e8d8c0', { at: [0, 0.06, 0.1] }, 12);
    s.tube(0.005, 0.005, 0.2, '#c83a3a', { at: [0.1, 0.9, 0.38] }, 4);
  },
  armchairDog(s) {
    // 迷你的綠絨扶手沙發，扣子拉出菱格，腳是金色圓球
    s.box(1.05, 0.25, 0.85, GREEN, { at: [0, 0.08, 0] }, 0.08);
    s.box(0.9, 0.12, 0.65, '#3f8a5a', { at: [0, 0.3, 0.06] }, 0.06);
    s.box(1.05, 0.55, 0.2, GREEN, { at: [0, 0.3, -0.33] }, 0.08);
    for (const x of [-0.48, 0.48]) s.box(0.16, 0.35, 0.85, GREEN, { at: [x, 0.3, 0] }, 0.08).tube(0.09, 0.09, 0.82, GREEN, { at: [x, 0.65, -0.41], rot: FLAT }, 12);
    for (let i = 0; i < 6; i++) s.ball(0.02, 0.02, 0.015, GOLD, { at: [-0.3 + (i % 3) * 0.3, 0.5 + Math.floor(i / 3) * 0.18, -0.22] }, 6);
    for (const [x, z] of [[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]] as const) s.ball(0.05, 0.05, 0.05, GOLD, { at: [x, 0.04, z] }, 8);
    s.ball(0.15, 0.08, 0.12, '#e8d8c0', { at: [0.25, 0.44, 0.1], rot: [0, 0.4, 0] }, 10);
  },
  bookCarousel(s, _glow, _deco, move) {
    // 四面都是書架的旋轉書塔，頂上一盞綠罩檯燈，整座慢慢轉
    s.tube(0.6, 0.65, 0.15, DARK, {}, 20);
    move.box(0.95, 2.1, 0.95, WOOD, {}, 0.03);
    for (let face = 0; face < 4; face++) {
      const a = (face * Math.PI) / 2;
      const shelf = new Shape();
      for (let row = 0; row < 4; row++) {
        shelf.box(0.85, 0.03, 0.06, DARK, { at: [0, 0.12 + row * 0.5, 0] }, 0);
        for (let i = 0; i < 8; i++) book(shelf, -0.37 + i * 0.1, 0.15 + row * 0.5, -0.02, 0.08, 0.3 + ((i + row) % 3) * 0.04, 0.06, BOOKS[(i + row + face) % 6]!);
      }
      move.put(shelf, { at: [Math.sin(a) * 0.48, 0, Math.cos(a) * 0.48], rot: [0, a, 0] });
    }
    move.box(1.05, 0.08, 1.05, DARK, { at: [0, 2.1, 0] }, 0.03);
    move.tube(0.06, 0.08, 0.2, GOLD, { at: [0, 2.18, 0] }, 10).tube(0.02, 0.02, 0.15, GOLD, { at: [0, 2.38, 0] }, 6).ball(0.2, 0.1, 0.12, '#2f8a5a', { at: [0, 2.55, 0] }, 12);
  },
};

// ---------- 沙漠綠洲 ----------

const SAND = '#f0c98a';
const TERRA = '#d8743a';
const TEAL = '#2fa8a8';
const SAFFRON = '#f0a830';
const CAMEL = '#d8a060';

export const DESERT_PLUS_MODELS: Record<DesertPlusKind, Build> = {
  tagine(s) {
    // 彩繪陶盤上蓋著尖尖的圓錐蓋子，蓋頂一顆小圓鈕
    s.tube(0.16, 0.12, 0.05, TEAL, {}, 18).ring(0.15, 0.012, SAFFRON, { at: [0, 0.05, 0], rot: FLAT });
    s.tube(0.03, 0.14, 0.22, TERRA, { at: [0, 0.05, 0] }, 18);
    for (let i = 0; i < 3; i++) s.ring(0.12 - i * 0.035, 0.008, i % 2 ? TEAL : SAFFRON, { at: [0, 0.09 + i * 0.05, 0], rot: FLAT });
    s.ball(0.035, 0.035, 0.035, SAFFRON, { at: [0, 0.29, 0] }, 8);
  },
  tentBed(s) {
    // 條紋布搭成的小三角帳篷，門簾綁到兩邊，門口一盞小油燈
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) s.box(0.04, 0.88, 0.185, i % 2 ? CAMEL : '#c8442a', { at: [side * 0.47, 0, -0.37 + i * 0.185], rot: [0, 0, side * 0.6] }, 0.005);
    s.tube(0.02, 0.02, 0.85, '#8a5a35', { at: [0, 0.76, -0.46], rot: FLAT }, 6).ball(0.04, 0.04, 0.04, SAFFRON, { at: [0, 0.92, -0.46] }, 6);
    for (const side of [-1, 1]) s.ball(0.06, 0.25, 0.05, '#c8442a', { at: [side * 0.32, 0.3, 0.46], rot: [0, 0, side * -0.4] }, 8);
    s.ball(0.32, 0.05, 0.38, '#f0d8a8', { at: [0, 0.05, 0.05] }, 12);
    s.ball(0.06, 0.04, 0.04, GOLD, { at: [0.38, 0.04, 0.55] }, 8).tube(0.005, 0.01, 0.04, '#ff9a2e', { at: [0.42, 0.08, 0.55] }, 4);
  },
  cushionStack(s) {
    // 三個流蘇方坐墊錯開疊在一起，最上面一個最軟
    [[TEAL, 0.95, 0], ['#c8442a', 0.85, 0.3], [SAFFRON, 0.8, -0.25]].forEach(([c, w, turn], i) => {
      const y = i * 0.16;
      s.box(w as number, 0.15, w as number, c as string, { at: [0, y, 0], rot: [0, turn as number, 0] }, 0.07);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
        const [cx, cz] = [((x * (w as number)) / 2) * Math.cos(turn as number) + ((z * (w as number)) / 2) * Math.sin(turn as number), ((z * (w as number)) / 2) * Math.cos(turn as number) - ((x * (w as number)) / 2) * Math.sin(turn as number)];
        s.tube(0.03, 0.015, 0.08, GOLD, { at: [cx, y, cz] }, 6);
      }
      s.box((w as number) * 0.4, 0.152, 0.08, WHITE, { at: [0, y, 0], rot: [0, (turn as number) + Math.PI / 4, 0] }, 0.02);
    });
  },
  rockCamel(s, _glow, _deco, move) {
    // 一隻胖駱駝站在彎彎的搖板上，兩個駝峰間披著彩色毯子
    s.box(2, 0.03, 1, SAND, {}, 0.01);
    for (const z of [-0.3, 0.3]) for (let i = 0; i <= 8; i++) {
      const t = (i - 4) / 4;
      move.box(0.24, 0.07, 0.09, '#8a5a35', { at: [t * 0.9, t * t * 0.18, z], rot: [0, 0, t * 0.4] }, 0.02);
    }
    for (const [x, z] of [[-0.42, -0.25], [0.42, -0.25], [-0.42, 0.25], [0.42, 0.25]] as const) move.tube(0.06, 0.07, 0.62, CAMEL, { at: [x, 0.06, z] }, 8);
    move.ball(0.62, 0.28, 0.32, CAMEL, { at: [0, 0.88, 0] }, 16);
    for (const x of [-0.25, 0.22]) move.ball(0.2, 0.22, 0.22, CAMEL, { at: [x, 1.12, 0] }, 12);
    move.box(0.3, 0.05, 0.62, TEAL, { at: [0, 1.05, 0] }, 0.02);
    for (let i = 0; i < 5; i++) move.box(0.3, 0.051, 0.03, i % 2 ? SAFFRON : '#c8442a', { at: [0, 1.05, -0.24 + i * 0.12] }, 0);
    move.tube(0.11, 0.14, 0.6, CAMEL, { at: [0.5, 0.95, 0], rot: [0, 0, -0.5] }, 10);
    move.ball(0.18, 0.13, 0.13, CAMEL, { at: [0.85, 1.45, 0] }, 12).ball(0.1, 0.08, 0.1, '#e8c090', { at: [1.0, 1.42, 0] }, 10);
    for (const side of [-1, 1]) move.ball(0.025, 0.03, 0.02, '#2a2a33', { at: [0.9, 1.52, side * 0.1] }, 6).ball(0.04, 0.025, 0.02, CAMEL, { at: [0.78, 1.57, side * 0.12] }, 6);
    move.tube(0.012, 0.012, 0.35, CAMEL, { at: [-0.6, 0.98, 0], rot: [0, 0, 2.6] }, 5);
  },
};

// ---------- 蒸氣龐克 ----------

const BRASS = '#d0a040';
const COPPER = '#c8743a';
const IRON = '#4a4a54';

/** 一個齒輪：圓盤加一圈齒，正面朝 +z */
function gear(s: Shape, r: number, depth: number, color: string, at: [number, number, number], teeth = 12): void {
  s.tube(r, r, depth, color, { at, rot: FLAT }, 24).tube(r * 0.3, r * 0.3, depth + 0.01, IRON, { at, rot: FLAT }, 12);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    s.box(r * 0.22, r * 0.22, depth, color, { at: [at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r - r * 0.11, at[2] + depth / 2], rot: [0, 0, a - HALF] }, 0.005);
  }
  s.ring(r * 0.62, r * 0.05, color === BRASS ? COPPER : BRASS, { at: [at[0], at[1], at[2] + depth + 0.005] });
}

export const STEAM_PLUS_MODELS: Record<SteamPlusKind, Build> = {
  pocketWatch(s) {
    // 一只打開的大懷錶靠在小架子上，錶蓋翻開，鏈子垂下來
    s.box(0.2, 0.03, 0.12, '#6a3f2a', {}, 0.01).box(0.03, 0.1, 0.03, BRASS, { at: [0, 0.03, -0.04], rot: [-0.3, 0, 0] }, 0.005);
    s.tube(0.13, 0.13, 0.04, BRASS, { at: [0, 0.18, 0], rot: [1.3, 0, 0] }, 22).tube(0.11, 0.11, 0.045, '#fff8e8', { at: [0, 0.18, 0.003], rot: [1.3, 0, 0] }, 22);
    s.tube(0.13, 0.13, 0.02, BRASS, { at: [0, 0.31, -0.06], rot: [0.2, 0, 0] }, 22);
    for (let i = 0; i < 12; i++) s.box(0.008, i % 3 ? 0.012 : 0.025, 0.006, '#2a2a33', { at: [Math.sin((i * Math.PI) / 6) * 0.09, 0.18 + Math.cos((i * Math.PI) / 6) * 0.088, 0.04 - Math.cos((i * Math.PI) / 6) * 0.02] }, 0);
    s.box(0.008, 0.07, 0.006, '#2a2a33', { at: [0, 0.18, 0.04], rot: [0.27, 0, -0.5] }, 0).stir(longHand([0, 0.18, 0.04], [0, -0.26, -0.96]));
    s.ring(0.02, 0.006, BRASS, { at: [0, 0.32, 0.03] });
    for (let i = 0; i < 6; i++) s.ring(0.012, 0.004, BRASS, { at: [0.03 + i * 0.022, 0.31 - i * 0.05, 0.04], rot: [0, i % 2 ? HALF : 0, 0] });
  },
  boilerBed(s, glow) {
    // 銅鍋爐：圓桶身、鉚釘、壓力錶和煙囪，爐門口亮著火光，頂上鋪墊子
    s.tube(0.4, 0.42, 0.95, COPPER, {}, 20);
    for (const y of [0.05, 0.5, 0.92]) s.ring(0.41, 0.025, BRASS, { at: [0, y, 0], rot: FLAT });
    for (let i = 0; i < 16; i++) s.ball(0.015, 0.015, 0.015, BRASS, { at: [Math.cos(i * 0.4) * 0.41, 0.3, Math.sin(i * 0.4) * 0.41] }, 4);
    s.box(0.45, 0.32, 0.05, IRON, { at: [0, 0.08, 0.4] }, 0.05);
    glow.box(0.35, 0.22, 0.02, '#ff8a2e', { at: [0, 0.12, 0.42] }, 0.04);
    s.tube(0.11, 0.11, 0.04, BRASS, { at: [0.25, 0.7, 0.38], rot: [1.2, 0, 0] }, 16).tube(0.09, 0.09, 0.045, WHITE, { at: [0.25, 0.7, 0.381], rot: [1.2, 0, 0] }, 16).box(0.008, 0.07, 0.006, '#c83a3a', { at: [0.25, 0.71, 0.43], rot: [0.37, 0, 0.6] }, 0);
    s.tube(0.08, 0.08, 0.5, IRON, { at: [-0.3, 0.95, -0.25] }, 12).tube(0.11, 0.08, 0.08, IRON, { at: [-0.3, 1.45, -0.25] }, 12);
    s.tube(0.4, 0.4, 0.06, '#8a4a2a', { at: [0, 0.95, 0] }, 20).ball(0.32, 0.06, 0.32, '#e8c8a0', { at: [0.05, 1.04, 0.05] }, 12);
  },
  minecartDog(s) {
    // 鐵軌上一台礦車，車斗裡塞滿軟墊和一顆金礦石
    for (const z of [-0.3, 0.3]) s.box(1.3, 0.04, 0.05, IRON, { at: [0, 0, z] }, 0.01);
    for (let i = 0; i < 6; i++) s.box(0.1, 0.03, 0.8, '#6a3f2a', { at: [-0.55 + i * 0.22, 0, 0] }, 0.01);
    for (const [x, z] of [[-0.35, -0.3], [0.35, -0.3], [-0.35, 0.3], [0.35, 0.3]] as const) s.tube(0.1, 0.1, 0.05, IRON, { at: [x, 0.12, z], rot: FLAT }, 14);
    s.tube(0.62, 0.48, 0.45, '#7a5a4a', { at: [0, 0.15, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.75] }, 4);

    s.box(0.8, 0.1, 0.55, '#c8a878', { at: [0, 0.3, 0] }, 0.05);
    s.ball(0.1, 0.08, 0.09, GOLD, { at: [0.3, 0.42, -0.18] }, 6);
  },
  gearTower(s, _glow, _deco, move) {
    // 黃銅支架上掛著一顆大齒輪一直轉，旁邊咬著兩顆小齒輪，頂上冒蒸氣的管子
    s.box(1.9, 0.15, 1.1, IRON, {}, 0.04);
    for (const x of [-0.85, 0.85]) s.box(0.12, 2.4, 0.12, BRASS, { at: [x, 0.15, -0.1] }, 0.03);
    s.box(1.8, 0.1, 0.12, BRASS, { at: [0, 2.5, -0.1] }, 0.03);
    s.box(0.1, 1.35, 0.1, COPPER, { at: [0, 0.15, -0.05] }, 0.03);
    gear(s, 0.3, 0.08, COPPER, [-0.7, 2.25, 0.2], 9);
    gear(s, 0.22, 0.08, BRASS, [0.72, 0.5, 0.2], 8);
    s.tube(0.05, 0.05, 0.4, COPPER, { at: [0.6, 2.55, -0.1] }, 10);
    for (let i = 0; i < 3; i++) s.ball(0.08 + i * 0.03, 0.07 + i * 0.02, 0.08, '#f4f4f8', { at: [0.62 + i * 0.05, 3.0 + i * 0.1, -0.1] }, 8);
    gear(move, 0.75, 0.1, BRASS, [0, 0, 0], 16);
    ring(6, (a) => move.box(0.06, 0.48, 0.05, COPPER, { at: [0, 0, 0.02], rot: [0, 0, a] }, 0.01));
  },
};

// ---------- 快樂農場 ----------

const BARN = '#d83a32';
const HAY = '#f0c850';
const PLANK = '#c08a50';
const MILK = '#f8f8f0';

export const FARM_PLUS_MODELS: Record<FarmPlusKind, Build> = {
  butterChurn(s) {
    // 木頭攪奶油桶：鐵箍一圈圈，上面伸出攪拌棒，旁邊一塊奶油
    s.tube(0.11, 0.13, 0.32, PLANK, {}, 14);
    for (let i = 0; i < 8; i++) s.box(0.005, 0.32, 0.012, '#8a5a35', { at: [Math.cos(i * 0.8) * 0.12, 0, Math.sin(i * 0.8) * 0.12], rot: [0, -i * 0.8, 0] }, 0);
    for (const y of [0.05, 0.27]) s.ring(0.125, 0.012, '#5a5a64', { at: [0, y, 0], rot: FLAT });
    s.tube(0.1, 0.11, 0.03, '#8a5a35', { at: [0, 0.32, 0] }, 14).tube(0.012, 0.012, 0.25, '#e8c890', { at: [0, 0.32, 0] }, 6).box(0.06, 0.02, 0.02, '#e8c890', { at: [0, 0.56, 0] }, 0.005);
    s.box(0.08, 0.05, 0.05, '#ffe070', { at: [0.18, 0, 0.06] }, 0.015);
  },
  crateBed(s) {
    // 木條蔬果箱做的貓窩，側面印著紅蘿蔔，角落露出一根紅蘿蔔
    for (let i = 0; i < 3; i++) {
      for (const z of [-0.38, 0.38]) s.box(0.88, 0.14, 0.04, PLANK, { at: [0, 0.04 + i * 0.18, z] }, 0.01);
      for (const x of [-0.42, 0.42]) s.box(0.04, 0.14, 0.78, PLANK, { at: [x, 0.04 + i * 0.18, 0] }, 0.01);
    }
    for (const [x, z] of [[-0.42, -0.38], [0.42, -0.38], [-0.42, 0.38], [0.42, 0.38]] as const) s.box(0.06, 0.6, 0.06, '#8a5a35', { at: [x, 0, z] }, 0.01);
    s.box(0.82, 0.05, 0.72, '#8a5a35', {}, 0.01).ball(0.36, 0.08, 0.3, '#f0e0c0', { at: [0, 0.12, 0] }, 12);
    s.tube(0.04, 0.001, 0.18, '#ff8a2e', { at: [0, 0.3, 0.4], rot: [0, 0, HALF] }, 8);
    for (const dz of [-0.03, 0.03]) s.ball(0.04, 0.012, 0.01, '#3fbf5a', { at: [0.03, 0.3, 0.4 + dz], rot: [0, 0, -0.6] }, 5);
    s.tube(0.05, 0.001, 0.32, '#ff8a2e', { at: [0.3, 0.42, -0.25], rot: [0.5, 0, -0.3] }, 8).ball(0.06, 0.02, 0.03, '#3fbf5a', { at: [0.32, 0.47, -0.28] }, 6);
  },
  barnDog(s) {
    // 紅色小穀倉：白色 X 形門框，雙斜屋頂，閣樓窗戶探出乾草
    s.box(0.95, 0.75, 0.85, BARN, {}, 0.02);
    for (const side of [-1, 1]) s.box(0.62, 0.06, 0.92, '#6a3a30', { at: [side * 0.22, 0.95, 0], rot: [0, 0, side * -0.75] }, 0.02).box(0.28, 0.06, 0.92, '#6a3a30', { at: [side * 0.5, 0.72, 0], rot: [0, 0, side * -0.25] }, 0.02);
    s.box(0.5, 0.55, 0.02, '#5a2a24', { at: [0, 0, 0.43] }, 0.02);
    s.box(0.56, 0.05, 0.03, WHITE, { at: [0, 0.55, 0.44] }, 0.01);
    for (const side of [-1, 1]) s.box(0.05, 0.6, 0.03, WHITE, { at: [side * 0.28, 0, 0.44] }, 0.01).box(0.05, 0.72, 0.03, WHITE, { at: [0, 0.02, 0.45], rot: [0, 0, side * 0.75] }, 0.01);
    s.box(0.2, 0.16, 0.03, WHITE, { at: [0, 0.82, 0.44] }, 0.01).box(0.15, 0.1, 0.035, HAY, { at: [0, 0.84, 0.44] }, 0.01);
    for (let i = 0; i < 5; i++) s.box(0.01, 0.08, 0.01, HAY, { at: [-0.05 + i * 0.025, 0.86, 0.47], rot: [0.6, 0, (i - 2) * 0.3] }, 0);
  },
  farmCarousel(s, _glow, _deco, move) {
    // 乾草圓台上，乳牛、小豬和小羊繞著中間的木柱轉，柱頂一個風向雞
    s.tube(0.98, 1.0, 0.2, PLANK, {}, 28).ring(0.98, 0.04, '#8a5a35', { at: [0, 0.2, 0], rot: FLAT });
    s.tube(0.06, 0.06, 2.0, '#8a5a35', { at: [0, 0.2, 0] }, 10);
    s.box(0.25, 0.012, 0.012, IRON, { at: [0, 2.25, 0] }, 0).ball(0.06, 0.05, 0.02, BARN, { at: [0, 2.32, 0] }, 8).ball(0.035, 0.035, 0.02, BARN, { at: [0.05, 2.38, 0] }, 6);
    move.tube(0.85, 0.85, 0.06, HAY, {}, 28);
    for (let i = 0; i < 18; i++) move.box(0.02, 0.07, 0.02, '#d8a830', { at: [Math.cos(i) * (0.3 + (i % 5) * 0.11), 0.05, Math.sin(i) * (0.3 + (i % 5) * 0.11)], rot: [0.4, i, 0] }, 0);
    // 乳牛
    const cow = new Shape().ball(0.3, 0.17, 0.17, MILK, { at: [0, 0.4, 0] }, 12).ball(0.12, 0.11, 0.1, MILK, { at: [0.32, 0.5, 0] }, 10).ball(0.08, 0.06, 0.09, '#ffb8c0', { at: [0.42, 0.44, 0] }, 8);
    for (const [x, z] of [[-0.1, 0.12], [0.1, -0.13], [-0.18, -0.1]] as const) cow.ball(0.09, 0.07, 0.03, '#2a2a33', { at: [x, 0.45, z] }, 8);
    for (const [x, z] of [[-0.18, -0.1], [0.18, -0.1], [-0.18, 0.1], [0.18, 0.1]] as const) cow.tube(0.035, 0.035, 0.3, MILK, { at: [x, 0, z] }, 6);
    for (const side of [-1, 1]) cow.tube(0.01, 0.02, 0.06, '#f0e0a0', { at: [0.32, 0.6, side * 0.06], rot: [side * 0.6, 0, 0] }, 4);
    // 小豬
    const pig = new Shape().ball(0.2, 0.15, 0.15, '#ffb0c0', { at: [0, 0.25, 0] }, 12).tube(0.05, 0.05, 0.04, '#ff90a8', { at: [0.22, 0.27, 0], rot: [0, 0, -HALF] }, 10);
    for (const [x, z] of [[-0.1, -0.08], [0.1, -0.08], [-0.1, 0.08], [0.1, 0.08]] as const) pig.tube(0.03, 0.03, 0.14, '#ffb0c0', { at: [x, 0, z] }, 6);
    for (const side of [-1, 1]) pig.tube(0.001, 0.04, 0.06, '#ff90a8', { at: [0.13, 0.36, side * 0.07] }, 4);
    // 小羊
    const sheep = new Shape();
    for (let i = 0; i < 7; i++) sheep.ball(0.1, 0.1, 0.1, WHITE, { at: [Math.cos(i) * 0.1, 0.32 + (i % 2) * 0.05, Math.sin(i) * 0.08] }, 8);
    sheep.ball(0.07, 0.08, 0.06, '#3a3a44', { at: [0.18, 0.38, 0] }, 8);
    for (const [x, z] of [[-0.07, -0.06], [0.07, -0.06], [-0.07, 0.06], [0.07, 0.06]] as const) sheep.tube(0.02, 0.02, 0.22, '#3a3a44', { at: [x, 0, z] }, 5);
    [cow, pig, sheep].forEach((animal, i) => {
      const a = (i / 3) * Math.PI * 2;
      move.put(animal, { at: [Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55], rot: [0, -a - HALF, 0] });
    });
  },
};

// ---------- 音樂廳 ----------

const PIANO = '#2a2a33';
const IVORY = '#fff8e8';
const VELVET = '#a8243a';

export const MUSIC_PLUS_MODELS: Record<MusicPlusKind, Build> = {
  harmonica(s) {
    // 一支銀色口琴橫放在絨布上，旁邊插著金色音叉
    s.box(0.36, 0.015, 0.2, VELVET, {}, 0.005);
    s.box(0.24, 0.05, 0.06, '#d8dde6', { at: [-0.04, 0.015, 0.02] }, 0.01).box(0.22, 0.03, 0.065, '#8a5a35', { at: [-0.04, 0.025, 0.02] }, 0);
    for (let i = 0; i < 10; i++) s.box(0.012, 0.012, 0.005, PIANO, { at: [-0.14 + i * 0.022, 0.03, 0.054] }, 0);
    s.tube(0.008, 0.008, 0.06, GOLD, { at: [0.13, 0.015, 0] }, 5).box(0.05, 0.01, 0.01, GOLD, { at: [0.13, 0.075, 0] }, 0);
    for (const dx of [-0.02, 0.02]) s.box(0.008, 0.14, 0.008, GOLD, { at: [0.13 + dx, 0.08, 0] }, 0);
  },
  grandBed(s) {
    // 黑色小平台鋼琴：琴蓋撐開，貓可以趴在琴蓋下的琴弦上，前面一排琴鍵
    const curve = new Shape();
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI;
      curve.box(0.12, 0.3, 0.1, PIANO, { at: [0.25 + Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.38], rot: [0, -a + HALF, 0] }, 0.02);
    }
    s.put(curve, { at: [0, 0.3, 0] });
    s.box(0.7, 0.3, 0.85, PIANO, { at: [-0.12, 0.3, 0] }, 0.03);
    s.box(0.95, 0.03, 0.75, '#c8a060', { at: [0, 0.55, 0] }, 0.01);
    for (let i = 0; i < 10; i++) s.box(0.9, 0.01, 0.01, GOLD, { at: [0, 0.58, -0.3 + i * 0.065] }, 0);
    s.box(1.0, 0.03, 0.8, PIANO, { at: [0.1, 0.62, -0.1], rot: [0.55, 0, 0] }, 0.02).tube(0.01, 0.01, 0.45, PIANO, { at: [0.3, 0.6, -0.1], rot: [0.5, 0, 0] }, 4);
    s.box(0.2, 0.06, 0.85, IVORY, { at: [-0.55, 0.52, 0] }, 0.01);
    for (let i = 0; i < 10; i++) if (i % 7 !== 2 && i % 7 !== 6) s.box(0.1, 0.04, 0.04, PIANO, { at: [-0.52, 0.56, -0.38 + i * 0.085] }, 0.005);
    for (const [x, z] of [[-0.35, -0.35], [-0.35, 0.35], [0.4, 0]] as const) s.tube(0.05, 0.04, 0.3, PIANO, { at: [x, 0, z] }, 8).ball(0.04, 0.03, 0.04, GOLD, { at: [x, 0.02, z] }, 6);
  },
  guitarCase(s) {
    // 打開的吉他琴盒，絨布內襯剛好是一張狗床，上蓋立在後面
    const outline = (sh: Shape, y: number, h: number, c: string, scale = 1) => {
      sh.ball(0.36 * scale, h, 0.32 * scale, c, { at: [-0.32, y, 0], scale: [0.36 * scale, h, 0.32 * scale] }, 16).ball(0.28 * scale, h, 0.25 * scale, c, { at: [0.12, y, 0] }, 16).box(0.45 * scale, h * 2, 0.12 * scale, c, { at: [0.5, y - h, 0] }, 0.03);
    };
    outline(s, 0.1, 0.1, '#2a2a33');
    outline(s, 0.17, 0.06, VELVET, 0.88);
    s.box(1.3, 0.04, 0.05, '#2a2a33', { at: [-0.05, 0.12, -0.36], rot: [-1.2, 0, 0] }, 0.02);
    for (const x of [-0.4, 0.2]) s.box(0.06, 0.03, 0.04, GOLD, { at: [x, 0.18, 0.33] }, 0.01);
    for (let i = 0; i < 3; i++) s.ball(0.06, 0.012, 0.05, ['#ffd23f', '#5fb6e8', '#ff6f91'][i]!, { at: [0.48 + i * 0.05, 0.2, 0.02 - i * 0.03], rot: [0, i, 0] }, 3);
  },
  bigTurntable(s, glow, _deco, move) {
    // 木頭大唱盤機：轉盤上的黑膠一直轉，金色唱臂和一個大喇叭
    s.box(2, 0.5, 1.6, '#8a5a35', {}, 0.06).box(1.94, 0.06, 1.54, '#6a3f2a', { at: [0, 0.5, 0] }, 0.03);
    for (let i = 0; i < 3; i++) s.tube(0.06, 0.06, 0.04, GOLD, { at: [0.7, 0.2 + i * 0.1, 0.8], rot: FLAT }, 12);
    glow.ball(0.03, 0.03, 0.02, '#7fff7a', { at: [0.5, 0.35, 0.81] }, 6);
    move.tube(0.72, 0.72, 0.04, '#2a2a33', {}, 32);
    for (let i = 0; i < 5; i++) move.ring(0.25 + i * 0.09, 0.006, '#4a4a55', { at: [0, 0.045, 0], rot: FLAT });
    move.tube(0.2, 0.2, 0.045, '#ff6f91', {}, 20).put(star(0.1, 0.01, GOLD), { at: [0, 0.05, 0], rot: [-HALF, 0, 0] });
    s.tube(0.08, 0.1, 0.12, GOLD, { at: [0.75, 0.56, -0.5] }, 12);
    s.box(0.03, 0.03, 0.8, GOLD, { at: [0.6, 0.68, -0.15], rot: [0, -0.4, 0] }, 0.01).box(0.06, 0.04, 0.1, '#2a2a33', { at: [0.42, 0.66, 0.22] }, 0.01);
    s.tube(0.04, 0.06, 0.7, GOLD, { at: [-0.75, 0.56, -0.6], rot: [0, 0, 0.3] }, 10).tube(0.45, 0.05, 0.5, GOLD, { at: [-0.95, 1.2, -0.6], rot: [0, 0, 0.6] }, 18);
    for (let i = 0; i < 3; i++) glow.put(star(0.05, 0.01, '#ffe08a'), { at: [-1.1 + i * 0.15, 1.5 + i * 0.12, -0.6] });
  },
};

