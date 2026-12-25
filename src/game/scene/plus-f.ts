// 第二輪家具（六）：運動場、美術工作室、歐風麵包坊、機器人實驗室、西部牛仔各補 4 件，每件外形都不同。
// 大型擺設會動的部分畫在 move 裡，原點是 furniture.ts 寫的 motion.at。
import type { ArtPlusKind, BakeryPlusKind, RobotPlusKind, SportsPlusKind, WestPlusKind } from '../furniture.ts';
import { WHITE, ring, star, type Build } from './parts.ts';
import { Shape } from './shape.ts';
import { turntable } from './stirring.ts';

const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

// ---------- 運動場 ----------

const TURF = '#4fbf5a';
const TEAM_RED = '#e8394a';
const TEAM_BLUE = '#2f6fd8';
const ORANGE = '#ff8a2a';
const NET = '#f4f4f8';

export const SPORTS_PLUS_MODELS: Record<SportsPlusKind, Build> = {
  miniHoop(s) {
    // 夾在吧台邊的小籃框：白色籃板、橘色框和網子，底下一顆小籃球
    s.box(0.2, 0.03, 0.14, '#5a5a64', {}, 0.01).box(0.03, 0.32, 0.03, '#5a5a64', { at: [0, 0.03, -0.05] }, 0.01);
    s.box(0.26, 0.18, 0.02, WHITE, { at: [0, 0.32, -0.05] }, 0.01).box(0.1, 0.07, 0.022, TEAM_RED, { at: [0, 0.34, -0.049] }, 0);
    s.ring(0.06, 0.008, ORANGE, { at: [0, 0.33, 0.02], rot: FLAT });
    for (let i = 0; i < 8; i++) s.box(0.004, 0.07, 0.004, NET, { at: [Math.cos(i * 0.8) * 0.055, 0.26, 0.02 + Math.sin(i * 0.8) * 0.055], rot: [Math.sin(i * 0.8) * -0.2, 0, Math.cos(i * 0.8) * 0.2] }, 0);
    s.ball(0.05, 0.05, 0.05, ORANGE, { at: [0.08, 0.08, 0.05] }, 10).ring(0.05, 0.004, '#3a2a1a', { at: [0.08, 0.08, 0.05] });
  },
  bleacherCat(s) {
    // 三階藍色看台，每一階都可以趴，最高那層插一面加油旗
    for (let i = 0; i < 3; i++) {
      s.box(1.1, 0.3 * (i + 1), 0.3, i % 2 ? TEAM_BLUE : '#4a8af0', { at: [0, 0, 0.3 - i * 0.3] }, 0.03);
      s.box(1.12, 0.03, 0.3, '#d8dde6', { at: [0, 0.3 * (i + 1), 0.3 - i * 0.3] }, 0.01);
    }
    s.tube(0.01, 0.01, 0.55, '#5a5a64', { at: [0.45, 0.9, -0.3] }, 4).box(0.3, 0.18, 0.01, TEAM_RED, { at: [0.6, 1.27, -0.3] }, 0);
    s.put(star(0.05, 0.01, '#ffd23f'), { at: [0.6, 1.36, -0.29] });
    s.ball(0.06, 0.06, 0.06, WHITE, { at: [-0.4, 0.36, 0.3] }, 8);
  },
  goalBed(s) {
    // 一座小足球門，網子後面拉著，門裡鋪草皮墊，角落一顆足球
    for (const x of [-0.62, 0.62]) s.tube(0.03, 0.03, 0.8, WHITE, { at: [x, 0, 0.3] }, 8).box(0.03, 0.03, 0.7, WHITE, { at: [x, 0.02, -0.05] }, 0.01).tube(0.02, 0.02, 0.95, WHITE, { at: [x, 0.8, 0.3], rot: [-2.45, 0, 0] }, 6);
    s.tube(0.03, 0.03, 1.27, WHITE, { at: [-0.635, 0.8, 0.3], rot: [0, 0, -HALF] }, 8);
    for (let i = 0; i < 9; i++) s.box(0.006, 0.006, 0.95, '#d8dde6', { at: [-0.6 + i * 0.15, 0.4, -0.05], rot: [-0.85, 0, 0] }, 0);
    for (let i = 0; i < 5; i++) s.box(1.24, 0.006, 0.006, '#d8dde6', { at: [0, 0.1 + i * 0.16, 0.3 - i * 0.13] }, 0);
    s.box(1.15, 0.06, 0.65, TURF, { at: [0, 0, 0.0] }, 0.02).box(1.0, 0.065, 0.02, WHITE, { at: [0, 0, 0.2] }, 0);
    const ball = new Shape().ball(0.1, 0.1, 0.1, WHITE, {}, 12);
    ring(5, (a) => ball.ball(0.03, 0.03, 0.03, '#2a2a33', { at: [Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0.05] }, 5));
    s.put(ball, { at: [0.45, 0.16, 0.35] });
  },
  tetherball(s, _glow, _deco, move) {
    // 草皮圓台中間一根高柱，繩子拴著一顆排球繞著柱子快速轉
    s.tube(0.95, 1.0, 0.08, TURF, {}, 28).ring(0.8, 0.02, WHITE, { at: [0, 0.08, 0], rot: FLAT });
    s.tube(0.04, 0.05, 2.3, '#d8dde6', { at: [0, 0.08, 0] }, 8).ball(0.06, 0.06, 0.06, TEAM_RED, { at: [0, 2.4, 0] }, 8);
    for (let i = 0; i < 4; i++) s.ring(0.05, 0.01, i % 2 ? TEAM_RED : TEAM_BLUE, { at: [0, 0.4 + i * 0.5, 0], rot: FLAT });
    move.tube(0.006, 0.006, 0.82, '#8a6a4a', { at: [0, 2.2, 0], rot: [0, 0, -2.2] }, 4);
    const ball = new Shape().ball(0.16, 0.16, 0.16, WHITE, {}, 14);
    for (const [c, r] of [['#ffd23f', 0], [TEAM_BLUE, 1.05], ['#ffd23f', 2.1]] as const) ball.ring(0.16, 0.025, c, { rot: [0, r, 0.6] }, Math.PI * 0.8);
    move.put(ball, { at: [0.68, 1.68, 0] });
  },
};

// ---------- 美術工作室 ----------

const PAINTS = ['#ff4a5a', '#ffc23d', '#3fbf6a', '#3f8fe8', '#a86fe8', '#ff8a2a'];
const CANVAS = '#fff8ec';
const EASEL = '#c8965a';

export const ART_PLUS_MODELS: Record<ArtPlusKind, Build> = {
  brushRinse(s) {
    // 三個洗筆罐，水被顏料染成不同顏色，裡面插著畫筆
    PAINTS.slice(0, 3).forEach((c, i) => {
      const x = -0.12 + i * 0.12;
      s.tube(0.05, 0.05, 0.1, '#e8f4ff', { at: [x, 0, 0] }, 12).tube(0.045, 0.045, 0.07, c, { at: [x, 0.005, 0] }, 12);
      s.tube(0.006, 0.006, 0.22, EASEL, { at: [x, 0.03, 0], rot: [0, i, 0.25 - i * 0.2] }, 4).tube(0.012, 0.004, 0.04, PAINTS[i + 3]!, { at: [x + Math.sin(0.25 - i * 0.2) * -0.22, 0.24, 0], rot: [0, 0, 0.25 - i * 0.2] }, 6);
    });
    s.box(0.12, 0.005, 0.08, WHITE, { at: [0.14, 0, 0.08], rot: [0, 0.3, 0] }, 0);
    for (let i = 0; i < 3; i++) s.ball(0.015, 0.003, 0.015, PAINTS[i]!, { at: [0.11 + i * 0.03, 0.006, 0.08] }, 5);
  },
  bucketBed(s) {
    // 大油漆桶：桶邊流下彩色油漆，鐵提把倒在一邊，桶口鋪墊子
    s.tube(0.4, 0.38, 0.38, '#d8dde6', {}, 22).ring(0.4, 0.02, '#a8adb8', { at: [0, 0.37, 0], rot: FLAT });
    s.box(0.5, 0.18, 0.01, PAINTS[3]!, { at: [0, 0.1, 0.385] }, 0).box(0.3, 0.05, 0.011, WHITE, { at: [0, 0.16, 0.39] }, 0);
    PAINTS.forEach((c, i) => {
      const a = (i / 6) * Math.PI * 2;
      s.box(0.08, 0.12 + (i % 3) * 0.06, 0.03, c, { at: [Math.cos(a) * 0.395, 0.38 - 0.12 - (i % 3) * 0.06, Math.sin(a) * 0.395], rot: [0, -a + HALF, 0] }, 0.015);
      s.ball(0.05, 0.03, 0.03, c, { at: [Math.cos(a) * 0.395, 0.25 - (i % 3) * 0.06, Math.sin(a) * 0.395] }, 6);
    });
    s.ring(0.38, 0.012, '#5a5a64', { at: [0.1, 0.38, 0], rot: [HALF - 0.4, 0, 0] }, Math.PI);
    s.tube(0.37, 0.37, 0.04, '#ffe8d8', { at: [0, 0.37, 0] }, 20).ball(0.32, 0.05, 0.32, '#ffd0dc', { at: [0, 0.41, 0] }, 12);
  },
  canvasTent(s) {
    // 兩片畫布靠在一起搭成三角帳篷，畫布上有彩色筆觸，木框撐著
    for (const side of [-1, 1]) {
      s.box(0.05, 1.05, 1.0, EASEL, { at: [side * 0.52, 0, 0], rot: [0, 0, side * 0.55] }, 0.02);
      s.box(0.02, 0.95, 0.9, CANVAS, { at: [side * 0.55, 0.03, 0], rot: [0, 0, side * 0.55] }, 0.01);
      for (let i = 0; i < 4; i++) {
        const h = 0.2 + i * 0.18;
        s.ball(0.02, 0.1, 0.09, PAINTS[(i + (side > 0 ? 2 : 0)) % 6]!, { at: [side * (0.58 - Math.sin(0.55) * h), Math.cos(0.55) * h, -0.25 + i * 0.15], rot: [0, 0, side * 0.55] }, 8);
      }
    }
    s.ball(0.38, 0.05, 0.4, '#e8e0f0', { at: [0, 0.05, 0.05] }, 12);
    s.tube(0.012, 0.012, 0.5, EASEL, { at: [-0.35, 0, 0.55], rot: [0.3, 0, 0.6] }, 4).tube(0.025, 0.012, 0.06, PAINTS[0]!, { at: [-0.63, 0.42, 0.7] }, 6);
  },
  spinArt(s, glow, _deco, move) {
    // 圓桶機台上一面圓畫布一直轉，上面甩出彩色漩渦，旁邊四罐顏料噴頭
    s.tube(0.85, 0.95, 0.7, '#f0f0f4', {}, 28).ring(0.88, 0.05, PAINTS[4]!, { at: [0, 0.7, 0], rot: FLAT });
    for (let i = 0; i < 6; i++) s.box(0.3, 0.12, 0.02, PAINTS[i]!, { at: [Math.cos(i * 1.05) * 0.92, 0.3, Math.sin(i * 1.05) * 0.92], rot: [0, -i * 1.05 + HALF, 0] }, 0.01);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI * 0.75 + i * 0.25;
      s.tube(0.02, 0.02, 0.85, '#8a8e98', { at: [Math.cos(a) * 0.8, 0.7, Math.sin(a) * 0.8] }, 5);
      s.tube(0.07, 0.07, 0.2, PAINTS[i]!, { at: [Math.cos(a) * 0.8, 1.45, Math.sin(a) * 0.8] }, 10).tube(0.015, 0.03, 0.1, '#5a5a64', { at: [Math.cos(a) * 0.72, 1.42, Math.sin(a) * 0.72], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] }, 6);
    }
    move.tube(0.7, 0.7, 0.04, CANVAS, {}, 32);
    for (let arm = 0; arm < 6; arm++) for (let k = 0; k < 9; k++) {
      const r = 0.08 + k * 0.07;
      const a = arm * 1.05 + k * 0.3;
      move.ball(0.05 - k * 0.003, 0.012, 0.05 - k * 0.003, PAINTS[arm]!, { at: [Math.cos(a) * r, 0.045, Math.sin(a) * r] }, 6);
    }
    glow.ball(0.03, 0.03, 0.03, '#7fff7a', { at: [0.6, 0.6, 0.62] }, 6);
  },
};

// ---------- 歐風麵包坊 ----------

const CRUST = '#d8913a';
const CRUST_DARK = '#a8622a';
const FLOUR = '#fbf6ec';
const BRICK = '#c8644a';

export const BAKERY_PLUS_MODELS: Record<BakeryPlusKind, Build> = {
  standMixer(s) {
    // 薄荷色桌上型攪拌機：彎頭機身、銀色攪拌盆，打蛋器探進盆裡
    s.box(0.32, 0.04, 0.2, '#7fd8c0', {}, 0.02).box(0.08, 0.3, 0.12, '#7fd8c0', { at: [-0.11, 0.04, 0] }, 0.04);
    s.box(0.3, 0.1, 0.13, '#7fd8c0', { at: [0.0, 0.32, 0] }, 0.05).ball(0.05, 0.05, 0.05, '#7fd8c0', { at: [0.14, 0.37, 0] }, 8);
    s.tube(0.09, 0.06, 0.13, '#d8dde6', { at: [0.05, 0.04, 0] }, 16).tube(0.085, 0.085, 0.01, FLOUR, { at: [0.05, 0.14, 0] }, 16);
    for (let i = 0; i < 4; i++) s.ring(0.03, 0.004, '#a8adb8', { at: [0.05, 0.22, 0], rot: [0, (i * Math.PI) / 4, 0], scale: [1, 2.2, 1] }).stir(turntable([0.05, 0.22, 0], 4));
    s.tube(0.006, 0.006, 0.08, '#a8adb8', { at: [0.05, 0.24, 0] }, 4).tube(0.015, 0.015, 0.03, '#5a5a64', { at: [-0.12, 0.38, 0.07], rot: FLAT }, 8);
  },
  ovenBed(s, glow) {
    // 圓頂磚窯：拱形窯口亮著暖光，貓可以睡窯頂或窯口前的墊子
    s.box(1.0, 0.3, 0.85, BRICK, {}, 0.03);
    for (let i = 0; i < 4; i++) s.box(1.01, 0.012, 0.86, '#e8d8c8', { at: [0, 0.06 + i * 0.075, 0] }, 0);
    s.ball(0.48, 0.55, 0.42, BRICK, { at: [0, 0.3, -0.03] }, 16);
    for (let i = 0; i < 5; i++) s.ring(0.48 * Math.cos(i * 0.28), 0.01, '#a8503a', { at: [0, 0.3 + 0.55 * Math.sin(i * 0.28), -0.03], rot: FLAT, scale: [1, 0.88, 1] });
    s.ring(0.2, 0.05, '#e8d8c8', { at: [0, 0.38, 0.4] }, Math.PI).box(0.4, 0.22, 0.02, '#3a2a24', { at: [0, 0.18, 0.4] }, 0);
    glow.ball(0.16, 0.12, 0.02, '#ff9a3a', { at: [0, 0.32, 0.41] }, 10);
    s.tube(0.08, 0.08, 0.3, '#8a5a4a', { at: [0.25, 0.75, -0.15] }, 10);
    s.ball(0.3, 0.04, 0.28, '#f0e0c8', { at: [0, 0.86, -0.05] }, 12);
    s.box(0.5, 0.05, 0.3, '#f0e0c8', { at: [0, 0.3, 0.6] }, 0.02);
    for (let i = 0; i < 3; i++) s.ball(0.07, 0.04, 0.05, CRUST, { at: [-0.42 + i * 0.05, 0.33, 0.42 - i * 0.05] }, 8);
  },
  pretzelBed(s) {
    // 平放的巨大蝴蝶餅：粗粗的麵條打一個結，上面撒著白色鹽粒
    const loop = (cx: number, cz: number) => s.ring(0.3, 0.12, CRUST, { at: [cx, 0.13, cz], rot: FLAT, scale: [1, 1, 0.9] });
    loop(-0.28, -0.08);
    loop(0.28, -0.08);
    s.ring(0.55, 0.12, CRUST_DARK, { at: [0, 0.13, 0.05], rot: FLAT, scale: [1, 0.65, 1] }, Math.PI);
    for (const side of [-1, 1]) s.tube(0.1, 0.1, 0.55, CRUST, { at: [side * 0.08, 0.13, 0.05], rot: [HALF, 0, side * 0.5] }, 10);
    s.tube(0.45, 0.45, 0.05, '#f0dcb0', { at: [0, 0.02, -0.05], scale: [1.3, 1, 0.7] }, 20);
    for (let i = 0; i < 30; i++) s.box(0.02, 0.015, 0.02, WHITE, { at: [Math.cos(i * 2.4) * (0.2 + (i % 5) * 0.08), 0.25, Math.sin(i * 2.4) * (0.1 + (i % 4) * 0.08) - 0.05] }, 0);
  },
  flourMill(s, _glow, _deco, move) {
    // 白牆紅頂的磨坊小塔，前面四片布帆風車一直轉，門口堆著麵粉袋
    s.tube(0.55, 0.7, 1.9, FLOUR, {}, 16);
    s.tube(0.001, 0.72, 0.7, '#a8503a', { at: [0, 1.9, 0] }, 16);
    s.box(0.3, 0.45, 0.04, '#8a5a35', { at: [0, 0, 0.66] }, 0.1).box(0.2, 0.2, 0.03, '#a8d8f0', { at: [0, 1.1, 0.57] }, 0.04);
    for (const x of [-0.75, 0.6]) {
      s.ball(0.17, 0.2, 0.15, '#f0e0c0', { at: [x, 0.2, 0.45] }, 10).tube(0.06, 0.04, 0.08, '#f0e0c0', { at: [x, 0.36, 0.45] }, 8);
      s.put(star(0.05, 0.01, CRUST_DARK), { at: [x, 0.22, 0.6] });
    }
    move.tube(0.08, 0.08, 0.15, '#6a3f2a', { rot: FLAT }, 10);
    ring(4, (a) => {
      const sail = new Shape().box(0.05, 0.9, 0.04, '#8a5a35', {}, 0.01);
      sail.box(0.3, 0.75, 0.02, '#fff4e0', { at: [0.16, 0.12, 0.02] }, 0.01);
      for (let i = 0; i < 4; i++) sail.box(0.3, 0.01, 0.025, '#8a5a35', { at: [0.16, 0.2 + i * 0.18, 0.02] }, 0);
      move.put(sail, { at: [0, 0, 0.1], rot: [0, 0, a] });
    });
  },
};

// ---------- 機器人實驗室 ----------

const METAL = '#c8d0dc';
const STEEL = '#8a94a8';
const CYAN = '#4ae0ff';
const ROBO_ORANGE = '#ff8a3a';
const DARK = '#2a3040';

export const ROBOT_PLUS_MODELS: Record<RobotPlusKind, Build> = {
  coffeeBot(s, glow) {
    // 圓頭小機器人捧著一杯咖啡，螢幕臉上是笑眼
    s.tube(0.09, 0.1, 0.04, STEEL, {}, 14).box(0.16, 0.18, 0.12, METAL, { at: [0, 0.04, 0] }, 0.04);
    s.ball(0.1, 0.09, 0.09, METAL, { at: [0, 0.32, 0] }, 14).box(0.13, 0.08, 0.02, DARK, { at: [0, 0.28, 0.08] }, 0.02);
    for (const side of [-1, 1]) glow.ring(0.018, 0.005, CYAN, { at: [side * 0.03, 0.33, 0.095] }, Math.PI);
    s.tube(0.005, 0.005, 0.08, STEEL, { at: [0, 0.4, 0] }, 4).ball(0.018, 0.018, 0.018, ROBO_ORANGE, { at: [0, 0.48, 0] }, 6);
    for (const side of [-1, 1]) s.tube(0.018, 0.018, 0.12, STEEL, { at: [side * 0.09, 0.2, 0], rot: [-1.2, 0, 0] }, 6);
    s.tube(0.035, 0.03, 0.06, WHITE, { at: [0, 0.14, 0.12] }, 10).tube(0.03, 0.03, 0.005, '#6a3f2a', { at: [0, 0.195, 0.12] }, 10);
    for (let i = 0; i < 3; i++) s.ball(0.012, 0.02, 0.012, '#f0f0f4', { at: [(i - 1) * 0.012, 0.23 + i * 0.02, 0.12] }, 4);
  },
  chargePod(s, glow) {
    // 透明圓頂的充電艙：底座有一圈亮燈，貓躺在裡面充電
    s.tube(0.42, 0.46, 0.18, METAL, {}, 22);
    ring(12, (a) => glow.box(0.05, 0.03, 0.01, CYAN, { at: [Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45], rot: [0, -a + HALF, 0] }, 0));
    s.tube(0.38, 0.38, 0.03, DARK, { at: [0, 0.18, 0] }, 22).ball(0.3, 0.04, 0.3, '#5a6a8a', { at: [0, 0.2, 0] }, 12);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      s.box(0.03, 0.03, 0.03, STEEL, { at: [Math.cos(a) * 0.4, 0.2 + Math.abs(Math.sin(a * 0.5)) * 0, Math.sin(a) * 0.4] }, 0);
    }
    s.ring(0.4, 0.025, STEEL, { at: [0, 0.2, 0], rot: [0, 0, 0] }, Math.PI).ring(0.4, 0.025, STEEL, { at: [0, 0.2, 0], rot: [0, HALF, 0] }, Math.PI);
    s.box(0.16, 0.14, 0.05, DARK, { at: [0, 0.03, 0.43] }, 0.02);
    glow.box(0.1, 0.03, 0.01, '#7fff7a', { at: [-0.01, 0.1, 0.46] }, 0).box(0.03, 0.03, 0.01, '#7fff7a', { at: [0.05, 0.1, 0.46] }, 0);
  },
  metalKennel(s, glow) {
    // 銀色金屬狗屋，屋頂有天線和衛星碟，門框亮著一圈藍光
    s.box(0.95, 0.7, 0.85, METAL, {}, 0.04);
    for (let i = 0; i < 6; i++) s.ball(0.015, 0.015, 0.015, STEEL, { at: [-0.4 + i * 0.16, 0.65, 0.43] }, 4);
    for (const side of [-1, 1]) s.box(0.62, 0.06, 0.95, STEEL, { at: [side * 0.24, 0.88, 0], rot: [0, 0, side * -0.6] }, 0.02);
    s.box(0.44, 0.48, 0.02, DARK, { at: [0, 0, 0.43] }, 0.12);
    glow.ring(0.22, 0.015, CYAN, { at: [0, 0.26, 0.44] }, Math.PI).box(0.015, 0.26, 0.01, CYAN, { at: [-0.22, 0, 0.44] }, 0).box(0.015, 0.26, 0.01, CYAN, { at: [0.22, 0, 0.44] }, 0);
    s.tube(0.01, 0.01, 0.3, STEEL, { at: [0.2, 1.05, 0] }, 4).ball(0.03, 0.03, 0.03, ROBO_ORANGE, { at: [0.2, 1.36, 0] }, 6);
    s.ball(0.12, 0.05, 0.12, METAL, { at: [-0.2, 1.1, 0], rot: [0.6, 0, 0.3] }, 10);
    s.box(0.2, 0.08, 0.02, DARK, { at: [0, 0.55, 0.44] }, 0.01);
  },
  gyroRings(s, glow, _deco, move) {
    // 金屬底座撐著三個套在一起的大圓環，中間一顆發光核心，圓環一直轉
    s.tube(0.55, 0.65, 0.25, DARK, {}, 6).tube(0.45, 0.45, 0.04, METAL, { at: [0, 0.25, 0] }, 6);
    for (const side of [-1, 1]) s.box(0.1, 1.0, 0.1, STEEL, { at: [side * 0.8, 0.25, 0] }, 0.03).box(0.25, 0.08, 0.12, STEEL, { at: [side * 0.72, 1.2, 0] }, 0.02);
    s.box(1.7, 0.08, 0.12, STEEL, { at: [0, 0.25, 0] }, 0.02);
    glow.ball(0.16, 0.16, 0.16, CYAN, { at: [0, 1.5, 0] }, 14);
    move.ring(0.75, 0.04, METAL, { rot: [0, 0, 0] }).ring(0.6, 0.035, ROBO_ORANGE, { rot: [HALF, 0, 0] }).ring(0.45, 0.03, STEEL, { rot: [0, HALF, 0.6] });
    for (const a of [0, Math.PI]) move.ball(0.05, 0.05, 0.05, ROBO_ORANGE, { at: [Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0] }, 8);
    ring(6, (a) => move.box(0.04, 0.06, 0.06, CYAN, { at: [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6] }, 0.01));
  },
};

// ---------- 西部牛仔 ----------

const WOOD = '#a8703a';
const WOOD_DARK = '#6a4024';
const CANVAS_W = '#f4ead8';
const DUST = '#e8c890';
const RUST = '#c85a2a';

export const WEST_PLUS_MODELS: Record<WestPlusKind, Build> = {
  campKettle(s, glow) {
    // 三根樹枝架著一只琺瑯咖啡壺，底下是小營火
    for (const a of [0.3, 2.4, 4.5]) s.tube(0.01, 0.012, 0.42, WOOD_DARK, { at: [Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14], rot: [Math.sin(a) * -0.33, 0, Math.cos(a) * 0.33] }, 4);
    for (const a of [0, 1.3, 2.6, 3.9, 5.2]) s.ball(0.03, 0.025, 0.03, '#8a8a8a', { at: [Math.cos(a) * 0.1, 0.02, Math.sin(a) * 0.1] }, 5);
    for (const a of [0.4, 1.9, 3.5]) s.tube(0.012, 0.012, 0.14, WOOD_DARK, { at: [Math.cos(a) * 0.06, 0.02, Math.sin(a) * 0.06], rot: [0, -a, 1.4] }, 4);
    glow.tube(0.001, 0.05, 0.1, '#ff8a2a', { at: [0, 0.03, 0] }, 6).tube(0.001, 0.03, 0.07, '#ffe05a', { at: [0.01, 0.04, 0.01] }, 5);
    s.tube(0.05, 0.08, 0.15, '#3f6fd8', { at: [0, 0.18, 0] }, 14).tube(0.03, 0.05, 0.03, '#3f6fd8', { at: [0, 0.33, 0] }, 12);
    for (let i = 0; i < 9; i++) s.ball(0.01, 0.01, 0.005, WHITE, { at: [Math.cos(i * 0.7) * 0.07, 0.22 + (i % 3) * 0.035, Math.sin(i * 0.7) * 0.07] }, 4);
    s.tube(0.01, 0.015, 0.09, '#3f6fd8', { at: [0.06, 0.24, 0], rot: [0, 0, -0.9] }, 5).ring(0.04, 0.006, '#5a5a64', { at: [0, 0.38, 0] }, Math.PI);
  },
  barrelBed(s) {
    // 一個木桶橫躺著，前面開口鋪了紅格子毯，桶上再立一個小木桶可以爬
    s.tube(0.32, 0.32, 0.8, WOOD, { at: [0, 0.32, -0.4], rot: FLAT }, 18).ball(0.33, 0.33, 0.2, WOOD, { at: [0, 0.32, 0], scale: [1, 1, 1] }, 14);
    for (const z of [-0.33, 0, 0.33]) s.ring(0.335, 0.02, '#5a5a64', { at: [0, 0.32, z] });
    s.tube(0.28, 0.28, 0.02, '#3a2414', { at: [0, 0.32, 0.4], rot: FLAT }, 18);
    s.box(0.45, 0.03, 0.4, '#c83a3a', { at: [0, 0.05, 0.25] }, 0.01);
    for (let i = 0; i < 3; i++) s.box(0.45, 0.032, 0.03, CANVAS_W, { at: [0, 0.05, 0.12 + i * 0.12] }, 0);
    s.tube(0.15, 0.17, 0.22, WOOD, { at: [0.05, 0.6, -0.1] }, 14).ring(0.17, 0.012, '#5a5a64', { at: [0.05, 0.65, -0.1], rot: FLAT }).tube(0.15, 0.15, 0.01, WOOD_DARK, { at: [0.05, 0.82, -0.1] }, 14);
  },
  wagonBed(s) {
    // 迷你篷車：木車斗、兩個大輪子，白色拱形帆布篷，車斗裡鋪乾草
    s.box(1.2, 0.3, 0.7, WOOD, { at: [0, 0.2, 0] }, 0.03);
    for (let i = 0; i < 4; i++) s.box(1.21, 0.012, 0.71, WOOD_DARK, { at: [0, 0.25 + i * 0.07, 0] }, 0);
    for (const x of [-0.42, 0.42]) for (const z of [-0.4, 0.4]) {
      s.ring(0.22, 0.03, WOOD_DARK, { at: [x, 0.22, z] });
      ring(6, (a) => s.box(0.02, 0.22, 0.02, WOOD_DARK, { at: [x, 0.22, z], rot: [0, 0, a] }, 0));
    }
    for (let i = 0; i < 4; i++) s.ring(0.38, 0.02, WOOD_DARK, { at: [-0.45 + i * 0.3, 0.5, 0], rot: [0, HALF, 0] }, Math.PI);
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI;
      s.box(0.98, 0.02, 0.15, CANVAS_W, { at: [0, 0.5 + Math.sin(a) * 0.37, Math.cos(a) * 0.37], rot: [-a + HALF, 0, 0] }, 0);
    }
    s.ball(0.5, 0.06, 0.28, DUST, { at: [0, 0.5, 0] }, 12);
  },
  windPump(s, _glow, _deco, move) {
    // 鐵架高塔上的西部風車：一圈葉片一直轉，尾巴一片寫著星星的尾翼，底下水槽
    for (const [x, z] of [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]] as const) s.tube(0.03, 0.035, 2.5, RUST, { at: [x, 0, z], rot: [z * 0.2, 0, -x * 0.2] }, 5);
    for (let i = 0; i < 4; i++) {
      const w = 0.55 - i * 0.12;
      for (const z of [-1, 1]) s.box(w * 2, 0.025, 0.025, RUST, { at: [0, 0.4 + i * 0.6, z * (w * 0.82)] }, 0);
      for (const x of [-1, 1]) s.box(0.025, 0.025, w * 1.64, RUST, { at: [x * w, 0.4 + i * 0.6, 0] }, 0);
    }
    s.box(0.25, 0.2, 0.3, '#5a5a64', { at: [0, 2.45, 0] }, 0.03);
    s.box(0.04, 0.04, 0.6, '#5a5a64', { at: [0, 2.55, -0.5] }, 0.01).box(0.03, 0.4, 0.5, '#d8dde6', { at: [0, 2.35, -0.85] }, 0.01);
    s.put(star(0.12, 0.01, RUST), { at: [0.02, 2.55, -0.85], rot: [0, HALF, 0] });
    s.box(0.9, 0.3, 0.45, WOOD, { at: [0.3, 0, 0.55] }, 0.03).box(0.8, 0.02, 0.35, '#5fb6e8', { at: [0.3, 0.27, 0.55] }, 0);
    move.tube(0.07, 0.07, 0.12, '#5a5a64', { rot: FLAT }, 10).ring(0.65, 0.02, '#5a5a64', { at: [0, 0, 0.06] });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      move.box(0.12, 0.55, 0.01, i % 2 ? '#d8dde6' : '#e84a3a', { at: [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.06], rot: [0.3, 0, a - HALF] }, 0);
    }
  },
};

