// 第二輪家具（三）：馬戲團、太空站、中華茶樓、叢林探險、玩具積木各補 4 件——
// 一件吧台小物、兩件寵物用品和一件會動的大型擺設，每件外形都不同。
// 大型擺設會動的部分畫在 move 裡，原點是 furniture.ts 寫的 motion.at。
import type { ChinesePlusKind, CircusPlusKind, JunglePlusKind, SpacePlusKind, ToyboxPlusKind } from '../furniture.ts';
import { GOLD, WHITE, glassJar, ring, star, type Build } from './parts.ts';
import { Shape } from './shape.ts';
import { flame, ripple, stream } from './stirring.ts';

const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];
const FACE_X: [number, number, number] = [0, HALF, 0];

// ---------- 馬戲團 ----------

const RED = '#e8394a';
const BLUE = '#3f6fd8';
const YELLOW = '#ffc93c';
const PURPLE = '#8a4fd1';
const CREAM = '#fff4dc';
const MANE = '#e8892a';

export const CIRCUS_PLUS_MODELS: Record<CircusPlusKind, Build> = {
  lionPlush(s) {
    // 坐著的小獅子：一圈蓬蓬的鬃毛，脖子上繫紅色領結
    s.ball(0.1, 0.11, 0.09, YELLOW, { at: [0, 0.1, 0] }, 12);
    ring(12, (a) => s.ball(0.05, 0.05, 0.04, MANE, { at: [Math.cos(a) * 0.1, 0.25 + Math.sin(a) * 0.1, 0.0] }, 8));
    s.ball(0.085, 0.08, 0.08, YELLOW, { at: [0, 0.25, 0.03] }, 12).ball(0.04, 0.03, 0.03, CREAM, { at: [0, 0.22, 0.1] }, 8).ball(0.015, 0.012, 0.01, '#5a2a3a', { at: [0, 0.24, 0.12] }, 6);
    for (const side of [-1, 1]) s.ball(0.012, 0.015, 0.01, '#2a2a33', { at: [side * 0.035, 0.28, 0.1] }, 6).ball(0.035, 0.03, 0.05, YELLOW, { at: [side * 0.06, 0.02, 0.06] }, 8);
    for (const side of [-1, 1]) s.ball(0.035, 0.025, 0.015, RED, { at: [side * 0.035, 0.17, 0.08], rot: [0, 0, side * 0.3] }, 6);
    s.tube(0.01, 0.01, 0.15, YELLOW, { at: [-0.08, 0.05, -0.06], rot: [0, 0, 0.9] }, 5).ball(0.025, 0.025, 0.025, MANE, { at: [-0.19, 0.12, -0.06] }, 6);
  },
  drumBed(s) {
    // 一面平放的大鼓：條紋鼓身，鼓面鋪軟墊，鼓棒交叉靠在旁邊
    s.tube(0.43, 0.43, 0.5, BLUE, {}, 24);
    for (let i = 0; i < 12; i++) s.box(0.04, 0.5, 0.02, i % 2 ? YELLOW : WHITE, { at: [Math.cos((i * Math.PI) / 6) * 0.44, 0, Math.sin((i * Math.PI) / 6) * 0.44], rot: [0, -(i * Math.PI) / 6 + HALF, 0.5] }, 0);
    for (const y of [0.02, 0.48]) s.ring(0.44, 0.035, RED, { at: [0, y, 0], rot: FLAT });
    s.tube(0.4, 0.4, 0.03, CREAM, { at: [0, 0.5, 0] }, 24).ball(0.36, 0.06, 0.36, '#ffd0dc', { at: [0, 0.54, 0] }, 14);
    for (const side of [-1, 1]) s.tube(0.018, 0.018, 0.6, '#c98a52', { at: [0.42, 0, 0.3], rot: [side * 0.3, 0, 0.35] }, 6).ball(0.04, 0.04, 0.04, WHITE, { at: [0.22, 0.56, 0.3 + side * 0.17] }, 6);
  },
  podiumDog(s) {
    // 三層表演台階：中間最高，兩側矮，台面有星星
    for (const [x, h, w, c] of [[0, 0.6, 0.45, RED], [-0.4, 0.3, 0.38, BLUE], [0.4, 0.42, 0.38, PURPLE]] as const) {
      s.tube(w / 2 + 0.02, w / 2 + 0.04, h, c, { at: [x, 0, 0] }, 18).tube(w / 2 + 0.03, w / 2 + 0.03, 0.03, YELLOW, { at: [x, h - 0.03, 0] }, 18);
      s.put(star(0.08, 0.02, GOLD), { at: [x, h * 0.45, w / 2 + 0.04] });
    }
    s.ball(0.2, 0.04, 0.2, CREAM, { at: [0, 0.62, 0] }, 12);
  },
  swingRide(s, glow, _deco, move) {
    // 中間一根條紋柱子，頂上傘蓋帶著六張吊椅一起轉
    s.tube(0.55, 0.65, 0.15, RED, {}, 24).tube(0.5, 0.5, 0.02, YELLOW, { at: [0, 0.15, 0] }, 24);
    for (let i = 0; i < 8; i++) s.tube(0.08, 0.08, 0.28, i % 2 ? RED : WHITE, { at: [0, 0.15 + i * 0.28, 0] }, 12);
    move.tube(0.001, 1.05, 0.45, RED, { at: [0, 2.3, 0] }, 12);
    for (let i = 0; i < 12; i++) move.tube(0.001, 1.06, 0.46, i % 2 ? RED : WHITE, { at: [0, 2.29, 0], rot: [0, (i * Math.PI) / 6, 0], scale: [1, 1, 0.27] }, 3);
    move.ring(1.0, 0.04, YELLOW, { at: [0, 2.3, 0], rot: FLAT });
    ring(12, (a) => glow.ball(0.035, 0.035, 0.035, '#fff1a8', { at: [Math.cos(a) * 1.0, 2.32, Math.sin(a) * 1.0] }, 6));
    ring(6, (a, i) => {
      const [x, z] = [Math.cos(a) * 0.95, Math.sin(a) * 0.95];
      move.tube(0.006, 0.006, 1.2, '#cfd6e0', { at: [x, 1.1, z] }, 4);
      move.box(0.28, 0.05, 0.24, [BLUE, YELLOW, PURPLE][i % 3]!, { at: [x, 1.05, z], rot: [0, -a, 0] }, 0.02).box(0.04, 0.22, 0.24, [BLUE, YELLOW, PURPLE][i % 3]!, { at: [x - Math.cos(a) * 0.12, 1.05, z - Math.sin(a) * 0.12], rot: [0, -a, 0] }, 0.02);
    });
    move.ball(0.1, 0.1, 0.1, GOLD, { at: [0, 2.8, 0] }, 10);
  },
};

// ---------- 太空站 ----------

const HULL = '#e8edf5';
const STEEL = '#9aa6bd';
const NEON = '#5ae0ff';
const ORANGE = '#ff8a3d';

export const SPACE_PLUS_MODELS: Record<SpacePlusKind, Build> = {
  spaceLava(s, glow) {
    // 火箭形狀的熔岩燈：銀色底座和尖頂，中間一顆顆會發光的泡泡
    s.tube(0.1, 0.12, 0.1, STEEL, {}, 14).tube(0.001, 0.08, 0.12, STEEL, { at: [0, 0.38, 0] }, 14);
    for (const a of [0, 2.1, 4.2]) s.box(0.02, 0.1, 0.07, ORANGE, { at: [Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1], rot: [0, -a, 0] }, 0.01);
    glassJar(s, 0.075, 0.28, '#7f5acf', [0, 0.1, 0]);
    for (const [y, r] of [[0.14, 0.05], [0.22, 0.035], [0.3, 0.04], [0.34, 0.025]] as const) glow.ball(r, r * 1.2, r, ['#ff5ab8', NEON][Math.round(y * 10) % 2]!, { at: [(y - 0.24) * 0.2, y, 0] }, 8);
  },
  capsuleBed(s, glow) {
    // 蛋形的白色太空艙，前面開了一個大圓窗當門，裡面亮著小燈
    s.ball(0.42, 0.5, 0.42, HULL, { at: [0, 0.5, 0] }, 18);
    s.tube(0.3, 0.3, 0.06, '#3a4466', { at: [0, 0.4, 0.38], rot: FLAT }, 20).ring(0.3, 0.04, STEEL, { at: [0, 0.4, 0.42] });
    s.ball(0.26, 0.04, 0.26, '#bfe6ff', { at: [0, 0.18, 0.12] }, 12);
    for (const a of [0.5, 2.6, 4.7]) s.tube(0.03, 0.05, 0.25, STEEL, { at: [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], rot: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4] }, 6);
    s.tube(0.01, 0.01, 0.2, STEEL, { at: [0, 0.98, 0] }, 4);
    glow.ball(0.04, 0.04, 0.04, NEON, { at: [0, 1.2, 0] }, 8);
    for (let i = 0; i < 5; i++) glow.ball(0.02, 0.02, 0.02, ['#ff5ab8', NEON, '#7fff7a'][i % 3]!, { at: [Math.cos(i * 0.6 + 0.6) * 0.41, 0.55 + Math.sin(i * 0.6 + 0.6) * 0.3, 0.18] }, 5);
  },
  craterBed(s) {
    // 灰色月球坑：凸起的坑緣、裡面一面插著小旗子
    s.ring(0.42, 0.16, '#c8ccd8', { at: [0, 0.1, 0], rot: FLAT, scale: [1, 1, 0.8] });
    s.tube(0.42, 0.45, 0.06, '#a8adbd', {}, 24);
    for (const [x, z, r] of [[-0.5, -0.35, 0.08], [0.5, 0.3, 0.1], [0.3, -0.45, 0.06]] as const) s.ring(r, 0.025, '#b8bccb', { at: [x, 0.03, z], rot: FLAT });
    s.tube(0.008, 0.008, 0.45, STEEL, { at: [0.48, 0.1, -0.2] }, 4).box(0.18, 0.11, 0.01, '#ff5a5a', { at: [0.57, 0.44, -0.2] }, 0);
    s.ball(0.06, 0.035, 0.06, '#a8adbd', { at: [-0.55, 0.02, 0.38] }, 8);
  },
  radarDish(s, glow, _deco, move) {
    // 三腳鐵架頂著一面白色大碟形天線，一直慢慢地轉、找訊號
    s.box(1.4, 0.1, 1.4, '#5a6278', {}, 0.04);
    for (const a of [0.3, 2.4, 4.5]) s.tube(0.04, 0.05, 1.15, STEEL, { at: [Math.cos(a) * 0.5, 0.1, Math.sin(a) * 0.5], rot: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4] }, 6);
    s.tube(0.1, 0.12, 0.2, STEEL, { at: [0, 0.95, 0] }, 12);
    const dish = new Shape();
    dish.ball(0.75, 0.22, 0.75, HULL, { rot: [0, 0, 0] }, 20).ball(0.68, 0.18, 0.68, '#cfd6e0', { at: [0, 0.06, 0] }, 20);
    for (const a of [0, 2.1, 4.2]) dish.tube(0.012, 0.012, 0.6, STEEL, { at: [Math.cos(a) * 0.55, 0.12, Math.sin(a) * 0.55], rot: [Math.sin(a) * -0.75, 0, Math.cos(a) * 0.75] }, 4);
    dish.ball(0.06, 0.06, 0.06, ORANGE, { at: [0, 0.55, 0] }, 8);
    move.tube(0.08, 0.08, 0.3, STEEL, {}, 10);
    move.put(dish, { at: [0, 0.75, 0.1], rot: [0.9, 0, 0] });
    for (let i = 0; i < 3; i++) glow.ring(0.12 + i * 0.1, 0.012, NEON, { at: [0, 2.6 + i * 0.05, 0], rot: FLAT }, Math.PI * 0.6);
  },
};

// ---------- 中華茶樓 ----------

const CN_RED = '#d8343a';
const JADE = '#3faa7a';
const DARK_WOOD = '#5a2e1e';
const TANGERINE = '#ff9a1f';

export const CHINESE_PLUS_MODELS: Record<ChinesePlusKind, Build> = {
  tangerineTray(s) {
    // 紅漆圓盤上疊成小山的年柑，頂上插一張紅色春聯小卡
    s.tube(0.17, 0.14, 0.04, CN_RED, {}, 18).ring(0.165, 0.012, GOLD, { at: [0, 0.04, 0], rot: FLAT });
    for (const [x, y, z] of [[-0.07, 0.08, -0.05], [0.07, 0.08, -0.04], [0, 0.08, 0.07], [-0.08, 0.08, 0.06], [0.08, 0.08, 0.05], [0, 0.15, 0]] as const) {
      s.ball(0.055, 0.05, 0.055, TANGERINE, { at: [x, y, z] }, 10).ball(0.02, 0.008, 0.012, '#3f8a3a', { at: [x + 0.01, y + 0.05, z] }, 5);
    }
    s.tube(0.004, 0.004, 0.12, '#8a5a35', { at: [0, 0.18, 0] }, 4).box(0.05, 0.08, 0.005, CN_RED, { at: [0, 0.28, 0], rot: [0, 0, Math.PI / 4] }, 0).box(0.03, 0.03, 0.007, GOLD, { at: [0, 0.31, 0] }, 0);
  },
  lanternBed(s) {
    // 一盞橫躺的大紅燈籠，前面開口墊著軟墊，兩端是金色燈籠頭和流蘇
    s.ball(0.5, 0.36, 0.36, CN_RED, { at: [0, 0.38, -0.05] }, 18);
    for (let i = 0; i < 6; i++) s.ring(0.36 * Math.sin(((i + 1) / 7) * Math.PI), 0.012, '#a82a2e', { at: [-0.4 + i * 0.16, 0.38, -0.05], rot: FACE_X });
    s.tube(0.2, 0.2, 0.08, GOLD, { at: [0.5, 0.38, -0.05], rot: [0, 0, -HALF] }, 14).tube(0.2, 0.2, 0.08, GOLD, { at: [-0.58, 0.38, -0.05], rot: [0, 0, -HALF] }, 14);
    s.tube(0.26, 0.26, 0.05, '#3a1a14', { at: [0, 0.3, 0.3], rot: FLAT, scale: [1.2, 1, 0.8] }, 18);
    s.box(0.7, 0.08, 0.55, '#ffd0a0', { at: [0, 0.06, 0.15] }, 0.04);
    for (const x of [-0.7, 0.7]) s.tube(0.005, 0.005, 0.18, GOLD, { at: [x, 0.2, -0.05] }, 4).tube(0.03, 0.01, 0.15, CN_RED, { at: [x, 0.05, -0.05] }, 6);
  },
  pavilionDog(s) {
    // 四根紅柱子撐起一座兩層翹簷的小涼亭，地上一張圓竹蓆
    s.tube(0.52, 0.55, 0.12, '#c9c2b0', {}, 8).tube(0.42, 0.42, 0.05, '#d8c088', { at: [0, 0.12, 0] }, 20);
    for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]] as const) s.tube(0.04, 0.04, 0.75, CN_RED, { at: [x, 0.12, z] }, 8);
    s.tube(0.001, 0.8, 0.28, JADE, { at: [0, 0.87, 0], rot: [0, Math.PI / 4, 0] }, 4).tube(0.001, 0.45, 0.22, JADE, { at: [0, 1.08, 0], rot: [0, Math.PI / 4, 0] }, 4);
    for (const [x, z] of [[-0.56, -0.56], [0.56, -0.56], [-0.56, 0.56], [0.56, 0.56]] as const) s.tube(0.001, 0.03, 0.12, GOLD, { at: [x, 0.84, z], rot: [z * -0.8, 0, x * 0.8] }, 4);
    s.ball(0.06, 0.08, 0.06, GOLD, { at: [0, 1.3, 0] }, 8);
    s.box(0.7, 0.04, 0.04, CN_RED, { at: [0, 0.78, 0.42] }, 0.01).box(0.12, 0.1, 0.02, GOLD, { at: [0, 0.68, 0.44] }, 0.01);
  },
  spinLantern(s, glow, _deco, move) {
    // 六角走馬燈：紅木框和紙燈罩固定，裡面一圈剪影小馬和魚不停地轉
    s.tube(0.5, 0.55, 0.12, DARK_WOOD, {}, 6).tube(0.05, 0.06, 0.6, DARK_WOOD, { at: [0, 0.12, 0] }, 8);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      s.box(0.04, 1.2, 0.04, CN_RED, { at: [Math.cos(a) * 0.62, 0.72, Math.sin(a) * 0.62] }, 0.01);
      s.box(0.6, 1.1, 0.012, '#fff0c8', { at: [Math.cos(a + Math.PI / 6) * 0.54, 0.77, Math.sin(a + Math.PI / 6) * 0.54], rot: [0, -a - Math.PI / 6 + HALF, 0] }, 0);
    }
    for (const y of [0.72, 1.9]) s.tube(0.66, 0.66, 0.06, CN_RED, { at: [0, y, 0] }, 6);
    s.tube(0.001, 0.7, 0.4, CN_RED, { at: [0, 1.96, 0] }, 6).ball(0.06, 0.06, 0.06, GOLD, { at: [0, 2.4, 0] }, 8);
    for (let i = 0; i < 6; i++) s.tube(0.006, 0.006, 0.3, GOLD, { at: [Math.cos((i * Math.PI) / 3) * 0.66, 1.62, Math.sin((i * Math.PI) / 3) * 0.66] }, 4).tube(0.03, 0.012, 0.18, CN_RED, { at: [Math.cos((i * Math.PI) / 3) * 0.66, 1.5, Math.sin((i * Math.PI) / 3) * 0.66] }, 6);
    glow.ball(0.1, 0.14, 0.1, '#ffcf6a', { at: [0, 1.25, 0] }, 10);
    move.tube(0.012, 0.012, 1.0, DARK_WOOD, {}, 4);
    ring(5, (a, i) => {
      const fig = new Shape();
      if (i % 2) fig.ball(0.12, 0.07, 0.015, '#3a1a14', {}, 10).tube(0.001, 0.06, 0.08, '#3a1a14', { at: [-0.12, 0, 0], rot: [0, 0, HALF], scale: [1, 1, 0.2] }, 3);
      else {
        fig.ball(0.13, 0.06, 0.015, '#3a1a14', {}, 10).ball(0.05, 0.06, 0.015, '#3a1a14', { at: [0.13, 0.07, 0] }, 8);
        for (const dx of [-0.08, 0.08]) fig.box(0.02, 0.12, 0.015, '#3a1a14', { at: [dx, -0.14, 0] }, 0);
      }
      move.put(fig, { at: [Math.cos(a) * 0.45, 0.45 + (i % 2) * 0.2, Math.sin(a) * 0.45], rot: [0, -a - HALF, 0] });
    });
  },
};

// ---------- 叢林探險 ----------

const LEAF = '#3faa4a';
const LEAF_LIGHT = '#7fd65a';
const TRUNK = '#8a5a35';
const VINE = '#4a8a3a';
const FUR = '#9a6038';

export const JUNGLE_PLUS_MODELS: Record<JunglePlusKind, Build> = {
  frogFountain(s) {
    // 石頭小水池上蹲著一隻綠青蛙，嘴巴吐出一道水柱
    s.tube(0.17, 0.18, 0.07, '#9a9a8a', {}, 12).tube(0.14, 0.14, 0.02, '#5fb6e8', { at: [0, 0.06, 0] }, 14).stir(ripple([0, 0.06, 0], 0.14));
    for (const a of [0.5, 2, 3.4, 4.8]) s.ball(0.05, 0.03, 0.05, '#8a8a7a', { at: [Math.cos(a) * 0.17, 0.07, Math.sin(a) * 0.17] }, 6);
    s.ball(0.08, 0.06, 0.07, LEAF_LIGHT, { at: [-0.04, 0.13, -0.04] }, 10);
    for (const side of [-1, 1]) s.ball(0.03, 0.03, 0.03, LEAF_LIGHT, { at: [-0.04 + side * 0.04, 0.19, 0] }, 8).ball(0.015, 0.015, 0.012, '#2a2a33', { at: [-0.04 + side * 0.04, 0.2, 0.025] }, 5);
    s.tube(0.01, 0.012, 0.12, '#bfe8ff', { at: [0.0, 0.14, 0.04], rot: [-0.9, 0, 0] }, 6).ball(0.025, 0.015, 0.025, '#bfe8ff', { at: [0, 0.08, 0.14] }, 6).stir(flame([0, 0.07, 0.14]));
    for (const k of [0, 1]) s.ball(0.013, 0.013, 0.02, WHITE, { at: [0, 0.15 - k * 0.01, 0.045] }, 6).stir(stream([k * 0.004, 0.15 - k * 0.01, 0.045], [0, -0.07, 0.1], 1.7));
    s.ball(0.05, 0.008, 0.04, LEAF, { at: [0.09, 0.075, 0.05] }, 8);
  },
  nestBed(s) {
    // 三根樹枝撐起一個大鳥巢，巢裡有羽毛軟墊和兩顆藍色蛋
    for (const a of [0.4, 2.5, 4.6]) s.tube(0.04, 0.06, 0.7, TRUNK, { at: [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], rot: [Math.sin(a) * -0.3, 0, Math.cos(a) * 0.3] }, 6);
    for (let i = 0; i < 5; i++) s.ring(0.38 - i * 0.02, 0.05, i % 2 ? '#b98a52' : '#9a6a3a', { at: [0, 0.62 + i * 0.04, 0], rot: [HALF + (i - 2) * 0.05, 0, i * 0.4] });
    s.ball(0.3, 0.05, 0.3, '#fff0d8', { at: [0, 0.66, 0] }, 12);
    for (const [x, z] of [[0.2, 0.15], [0.26, 0.04]] as const) s.ball(0.05, 0.065, 0.05, '#7fc8e8', { at: [x, 0.72, z] }, 8);
    for (let i = 0; i < 3; i++) s.ball(0.12, 0.03, 0.05, ['#ff5a5a', '#ffd23f', '#3fa8e8'][i]!, { at: [-0.3 + i * 0.05, 0.86, -0.2], rot: [0, 0, 0.8 - i * 0.3] }, 8);
  },
  hammockDog(s) {
    // 兩根竹竿中間綁一張彎彎的吊床，竿頂長著大葉子
    for (const x of [-0.72, 0.72]) {
      s.tube(0.04, 0.05, 1.2, '#c9b26a', { at: [x, 0, 0] }, 8);
      for (let i = 0; i < 4; i++) s.ring(0.045, 0.008, '#8a7a3a', { at: [x, 0.25 + i * 0.25, 0], rot: FLAT });
      for (let k = 0; k < 4; k++) s.ball(0.25, 0.03, 0.08, LEAF, { at: [x + Math.cos(k * 1.6) * 0.18, 1.22, Math.sin(k * 1.6) * 0.18], rot: [0, -k * 1.6, -0.4] }, 8);
    }
    for (let i = 0; i <= 10; i++) {
      const t = (i - 5) / 5;
      s.box(0.13, 0.04, 0.6, i % 2 ? '#ffb05a' : '#ff6f5a', { at: [t * 0.6, 0.42 + t * t * 0.3, 0], rot: [0, 0, t * 0.6] }, 0.01);
    }
    for (const side of [-1, 1]) s.tube(0.008, 0.008, 0.25, '#e8d8a0', { at: [side * 0.62, 0.7, 0], rot: [0, 0, side * 0.9] }, 4);
  },
  monkeyVine(s, _glow, _deco, move) {
    // 兩棵樹之間的粗樹枝上垂下一條藤蔓，小猴子抓著藤蔓來回盪
    for (const x of [-0.85, 0.85]) {
      s.tube(0.12, 0.16, 2.4, TRUNK, { at: [x, 0, 0] }, 10);
      for (let k = 0; k < 6; k++) s.ball(0.32, 0.06, 0.12, k % 2 ? LEAF : LEAF_LIGHT, { at: [x + Math.cos(k) * 0.3, 2.45 + (k % 2) * 0.1, Math.sin(k) * 0.3], rot: [0, -k, -0.35] }, 8);
    }
    s.tube(0.07, 0.07, 1.75, TRUNK, { at: [-0.87, 2.45, 0], rot: [0, 0, -HALF] }, 8);
    for (let i = 0; i < 7; i++) s.ball(0.05, 0.035, 0.03, LEAF_LIGHT, { at: [-0.7 + i * 0.23, 2.42, 0.06] }, 6);
    s.box(2, 0.1, 1.1, '#6a8a3a', {}, 0.04);
    move.tube(0.018, 0.018, 1.45, VINE, { at: [0, -1.45, 0] }, 5);
    for (let i = 0; i < 5; i++) move.ball(0.05, 0.025, 0.03, LEAF_LIGHT, { at: [0.03, -0.25 - i * 0.25, 0], rot: [0, 0, 0.6] }, 6);
    const monkey = new Shape().ball(0.13, 0.15, 0.11, FUR, {}, 12).ball(0.11, 0.1, 0.1, FUR, { at: [0, 0.2, 0.02] }, 12).ball(0.07, 0.05, 0.04, '#e8c08a', { at: [0, 0.18, 0.1] }, 8);
    for (const side of [-1, 1]) {
      monkey.ball(0.04, 0.04, 0.02, '#e8c08a', { at: [side * 0.11, 0.22, 0.02] }, 6).ball(0.012, 0.014, 0.01, '#2a2a33', { at: [side * 0.035, 0.23, 0.11] }, 5);
      monkey.tube(0.025, 0.025, 0.25, FUR, { at: [side * 0.06, 0.25, 0], rot: [0, 0, side * -0.25] }, 5);
      monkey.tube(0.028, 0.028, 0.18, FUR, { at: [side * 0.06, -0.12, 0.03], rot: [0.6, 0, 0] }, 5);
    }
    monkey.tube(0.015, 0.015, 0.3, FUR, { at: [0, -0.05, -0.08], rot: [-1.8, 0, 0] }, 5);
    move.put(monkey, { at: [0, -1.85, 0] });
  },
};

// ---------- 玩具積木 ----------

const TOYS = ['#ff4d5a', '#ffc23d', '#3fbf6a', '#3f8fe8', '#a86fe8', '#ff8a3d'];

export const TOYBOX_PLUS_MODELS: Record<ToyboxPlusKind, Build> = {
  ringStacker(s) {
    // 木底座插一根柱子，彩色圓圈由大到小疊上去，頂上一顆圓頭
    s.tube(0.12, 0.13, 0.04, '#e8b06a', {}, 16).tube(0.015, 0.015, 0.3, '#e8b06a', { at: [0, 0.04, 0] }, 8);
    for (let i = 0; i < 5; i++) s.ring(0.09 - i * 0.012, 0.03 - i * 0.002, TOYS[i]!, { at: [0, 0.07 + i * 0.055, 0], rot: FLAT });
    s.ball(0.04, 0.04, 0.04, TOYS[5]!, { at: [0, 0.36, 0] }, 10);
  },
  blockHouse(s) {
    // 彩色積木疊的小房子：方塊牆、圓拱門、三角屋頂，屋頂平台可以趴
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
      if (row < 2 && (i === 1 || i === 2)) continue;
      s.box(0.24, 0.22, 0.8, TOYS[(row + i) % 6]!, { at: [-0.36 + i * 0.24, row * 0.22, 0] }, 0.03);
    }
    s.tube(0.24, 0.24, 0.8, TOYS[4]!, { at: [0, 0.44, -0.4], rot: FLAT }, 16, );
    s.box(0.5, 0.06, 0.82, TOYS[1]!, { at: [0, 0.62, 0] }, 0.02);
    for (const side of [-1, 1]) s.box(0.06, 0.58, 0.82, TOYS[side > 0 ? 0 : 3]!, { at: [side * 0.48, 0.66, 0], rot: [0, 0, side * 1.0] }, 0.02);
    s.box(0.9, 0.06, 0.82, TOYS[2]!, { at: [0, 0.96, 0] }, 0.02);
    s.ball(0.28, 0.04, 0.3, '#fff0e0', { at: [0, 1.02, 0] }, 12);
    s.ball(0.25, 0.04, 0.25, '#fff0e0', { at: [0, 0.06, 0.15] }, 12);
  },
  toyCarBed(s) {
    // 紅色玩具車：大大的黃輪子、圓圓的車燈，車斗變成狗床
    s.box(1.25, 0.25, 0.7, TOYS[0]!, { at: [0, 0.12, 0] }, 0.1);
    s.box(0.36, 0.38, 0.66, TOYS[0]!, { at: [0.42, 0.3, 0] }, 0.1).box(0.04, 0.22, 0.5, '#bfe6ff', { at: [0.4, 0.42, 0] }, 0.02);
    s.box(0.78, 0.12, 0.56, '#ffe8c8', { at: [-0.18, 0.3, 0] }, 0.05);
    for (const [x, z] of [[-0.4, -0.38], [0.4, -0.38], [-0.4, 0.38], [0.4, 0.38]] as const) s.tube(0.16, 0.16, 0.1, '#2a2a33', { at: [x, 0.16, z], rot: FLAT }, 16).tube(0.08, 0.08, 0.11, TOYS[1]!, { at: [x, 0.16, z], rot: FLAT }, 12);
    for (const z of [-0.22, 0.22]) s.ball(0.06, 0.06, 0.03, '#fff1a8', { at: [0.63, 0.26, z] }, 8);
    s.ball(0.05, 0.05, 0.05, TOYS[1]!, { at: [0.42, 0.72, 0] }, 8);
  },
  rockHorse(s, _glow, _deco, move) {
    // 一匹大木馬站在彎彎的搖板上，紅鞍、毛線鬃毛，整隻前後搖
    for (const z of [-0.32, 0.32]) {
      for (let i = 0; i <= 8; i++) {
        const t = (i - 4) / 4;
        move.box(0.24, 0.07, 0.08, '#c98a52', { at: [t * 0.9, t * t * 0.18, z], rot: [0, 0, t * 0.4] }, 0.02);
      }
    }
    for (const [x, z] of [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]] as const) move.tube(0.05, 0.06, 0.55, '#e8b06a', { at: [x, 0.08, z], rot: [z * 0.3, 0, -x * 0.2] }, 8);
    move.ball(0.62, 0.26, 0.3, '#f0d0a0', { at: [0, 0.85, 0] }, 16);
    move.box(0.45, 0.08, 0.5, TOYS[0]!, { at: [-0.05, 1.08, 0] }, 0.04).box(0.06, 0.2, 0.5, TOYS[1]!, { at: [-0.05, 0.9, 0] }, 0.02);
    move.tube(0.14, 0.18, 0.55, '#f0d0a0', { at: [0.5, 0.95, 0], rot: [0, 0, -0.6] }, 12);
    move.ball(0.2, 0.15, 0.15, '#f0d0a0', { at: [0.85, 1.42, 0], rot: [0, 0, -0.4] }, 12);
    for (const side of [-1, 1]) move.ball(0.03, 0.03, 0.02, '#2a2a33', { at: [0.92, 1.5, side * 0.12] }, 6).tube(0.001, 0.05, 0.12, '#f0d0a0', { at: [0.72, 1.55, side * 0.07] }, 5);
    for (let i = 0; i < 7; i++) move.ball(0.07, 0.07, 0.07, TOYS[(i % 3) + 3]!, { at: [0.68 - i * 0.07, 1.58 - i * 0.09, 0] }, 8);
    for (let i = 0; i < 5; i++) move.ball(0.06, 0.09, 0.06, TOYS[3 + (i % 3)]!, { at: [-0.62 - i * 0.05, 0.85 - i * 0.08, 0] }, 8);
    s.box(1.9, 0.04, 0.9, '#ffe8c8', {}, 0.02);
  },
};

