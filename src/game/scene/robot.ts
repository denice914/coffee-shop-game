// 第二十九套家具：機器人實驗室。電路板、大機器人、舊螢幕、馬蹄磁鐵、培養艙、太陽能花、機械手臂和無人機，每件外形都不同。
import type { RobotKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { turntable } from './stirring.ts';

const LAB = '#eef2f6';
const TEAL = '#3ac8c8';
const CYAN = '#6af0ff';
const PCB = '#2a9a5a';
const PCB2 = '#1f7a48';
const COPPER = '#e0a24a';
const STEEL = '#b8c0cc';
const DARK = '#3a4048';
const CHIP = '#22262c';
const ORANGE = '#ff8a3a';
const RED = '#ff4a4a';
const YEL = '#ffd23f';
const NAVY = '#24346a';

/** 螢幕上的笑臉：兩個眼睛和一張彎嘴，正面朝 +z；中心在原點 */
function smile(s: Shape, size: number, color: string, at: [number, number, number], rot: [number, number, number] = [0, 0, 0]): void {
  const f = new Shape();
  for (const x of [-0.3, 0.3]) f.box(size * 0.16, size * 0.24, size * 0.04, color, { at: [x * size, 0.05 * size, 0] }, 0);
  f.ring(size * 0.28, size * 0.04, color, { at: [0, -0.05 * size, 0], rot: [0, 0, Math.PI] }, Math.PI);
  s.put(f, { at, rot });
}

/** 一個晶片：黑色方塊，兩邊一排銀色針腳；平放，底端在原點 */
function chip(s: Shape, w: number, d: number, at: [number, number, number]): void {
  s.box(w, 0.03, d, CHIP, { at }, 0.005);
  const n = Math.max(2, Math.round(w / 0.05));
  for (let i = 0; i < n; i++) for (const side of [-1, 1]) s.box(0.012, 0.012, 0.03, STEEL, { at: [at[0] - w / 2 + (i + 0.5) * (w / n), at[1], at[2] + side * (d / 2 + 0.012)] }, 0);
}

// ---------- 座位 ----------

const CIRCUIT_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'cube', arm: 'slab' },
  rug: [PCB, LAB], frame: DARK, cushion: TEAL, arm: PCB, top: LAB, edge: COPPER, leg: DARK, stool: CHIP,
  back(s) {
    // 一大片綠色電路板立在後面，上面有銅線、晶片和電容
    const b = new Shape().box(1.0, 0.06, 1.7, PCB, {}, 0.02);
    for (const [x, z, w, d] of [[-0.3, 0, 0.02, 1.4], [0.1, -0.3, 0.6, 0.02], [0.1, 0.35, 0.5, 0.02], [0.3, 0.05, 0.02, 0.7], [-0.1, -0.6, 0.4, 0.02]] as const) b.box(w, 0.075, d, COPPER, { at: [x, 0, z] }, 0);
    chip(b, 0.3, 0.3, [0.05, 0.06, 0]);
    chip(b, 0.2, 0.15, [-0.25, 0.06, 0.55]);
    for (const [x, z, c] of [[0.35, -0.55, '#3a6af0'], [0.35, -0.42, ORANGE], [-0.3, -0.35, YEL]] as const) b.tube(0.05, 0.05, 0.14, c, { at: [x, 0.06, z] }, 12);
    for (const z of [-0.7, -0.6, 0.7]) b.ball(0.035, 0.035, 0.035, RED, { at: [0.4, 0.08, z] }, 8);
    s.put(b, { at: [-0.5, 0.85, 0], rot: [0, 0, -Math.PI / 2] });
  },
  center: () => {
    const c = new Shape();
    chip(c, 0.1, 0.08, [0, 0, 0]);
    return c;
  },
};

const BOT_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'pedestal', arm: 'rail' },
  rug: [TEAL, LAB], frame: STEEL, cushion: ORANGE, arm: LAB, top: WHITE, edge: TEAL, leg: STEEL, stool: TEAL,
  back(s) {
    // 一個大機器人坐在後面張開雙手抱住沙發，頭上是會笑的螢幕臉和天線
    s.box(0.42, 0.75, 1.1, LAB, { at: [-0.58, 0.25, 0] }, 0.15);
    s.box(0.02, 0.3, 0.4, TEAL, { at: [-0.36, 0.5, 0] }, 0.04);
    for (const [z, c] of [[-0.1, RED], [0, YEL], [0.1, '#4cc46a']] as const) s.ball(0.03, 0.03, 0.03, c, { at: [-0.35, 0.72, z] }, 8);
    s.box(0.4, 0.45, 0.6, LAB, { at: [-0.58, 1.0, 0] }, 0.12);
    s.box(0.02, 0.3, 0.46, CHIP, { at: [-0.37, 1.07, 0] }, 0.04);
    smile(s, 0.3, CYAN, [-0.355, 1.22, 0], [0, Math.PI / 2, 0]);
    s.tube(0.015, 0.015, 0.2, STEEL, { at: [-0.58, 1.45, 0] }, 6).ball(0.05, 0.05, 0.05, RED, { at: [-0.58, 1.67, 0] }, 10);
    for (const side of [-1, 1]) {
      s.ball(0.12, 0.12, 0.12, TEAL, { at: [-0.55, 0.85, side * 0.6] }, 12);
      s.tube(0.07, 0.07, 0.55, LAB, { at: [-0.5, 0.82, side * 0.65], rot: [0, 0, -Math.PI / 2 + 0.3] }, 12);
      s.ball(0.09, 0.08, 0.09, TEAL, { at: [0.0, 0.68, side * 0.68] }, 12);
    }
  },
  center: () => new Shape().ball(0.04, 0.04, 0.04, LAB, { at: [0, 0.04, 0] }, 12).tube(0.004, 0.004, 0.04, STEEL, { at: [0, 0.07, 0] }, 4).ball(0.01, 0.01, 0.01, RED, { at: [0, 0.115, 0] }, 6),
};

const MONITOR_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [NAVY, CYAN], top: LAB, edge: TEAL, leg: STEEL,
  chair(s) {
    // 金屬方椅，椅背是一台舊式大螢幕，畫面上一張笑臉
    for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) s.tube(0.022, 0.022, 0.42, STEEL, { at: [x, 0, z] }, 6);
    s.box(0.48, 0.06, 0.48, TEAL, { at: [0, 0.42, 0] }, 0.02);
    s.tube(0.03, 0.03, 0.2, STEEL, { at: [-0.2, 0.48, 0] }, 6);
    s.box(0.32, 0.4, 0.48, '#d8d2c0', { at: [-0.24, 0.66, 0] }, 0.05);
    s.box(0.02, 0.3, 0.38, '#1a3a2a', { at: [-0.075, 0.71, 0] }, 0.03);
    smile(s, 0.22, '#6aff9a', [-0.064, 0.86, 0], [0, Math.PI / 2, 0]);
    s.box(0.02, 0.03, 0.06, RED, { at: [-0.075, 0.67, 0.17] }, 0);
  },
  center: () => {
    const c = new Shape().box(0.1, 0.01, 0.06, DARK, {}, 0.004);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) c.box(0.022, 0.008, 0.02, LAB, { at: [-0.03 + i * 0.03, 0.01, -0.012 + j * 0.025] }, 0);
    return c;
  },
};

const MAGNET_DINING: DiningLook = {
  forms: { rug: 'round', table: 'drum' },
  rug: [RED, LAB], top: STEEL, edge: RED, leg: DARK,
  chair(s) {
    // 圓鐵凳，後面立著一個大紅色馬蹄磁鐵，銀色兩端朝上，旁邊吸著幾顆螺絲
    s.tube(0.24, 0.2, 0.42, DARK, {}, 16).tube(0.25, 0.25, 0.06, STEEL, { at: [0, 0.42, 0] }, 16);
    s.ring(0.22, 0.07, RED, { at: [-0.24, 0.78, 0], rot: [0, Math.PI / 2, Math.PI] }, Math.PI);
    for (const z of [-0.22, 0.22]) {
      s.tube(0.07, 0.07, 0.2, RED, { at: [-0.24, 0.78, z] }, 12);
      s.tube(0.072, 0.072, 0.13, STEEL, { at: [-0.24, 0.98, z] }, 12);
    }
    for (const [y, z] of [[1.16, -0.22], [1.14, 0.2]] as const) s.tube(0.015, 0.015, 0.06, STEEL, { at: [-0.24, y, z] }, 6).tube(0.03, 0.03, 0.012, STEEL, { at: [-0.24, y + 0.06, z] }, 6);
  },
  center: () => new Shape().ring(0.035, 0.012, RED, { at: [0, 0.05, 0], rot: [0, 0, Math.PI] }, Math.PI).tube(0.012, 0.012, 0.02, STEEL, { at: [-0.035, 0.02, 0] }, 6).tube(0.012, 0.012, 0.02, STEEL, { at: [0.035, 0.02, 0] }, 6),
};

// ---------- 全部 20 件 ----------

export const ROBOT_MODELS: Record<RobotKind, Build> = {
  circuitSeat: (s) => seatSet(s, CIRCUIT_SEAT),
  botSeat: (s) => seatSet(s, BOT_SEAT),
  monitorDining: (s) => diningSet(s, MONITOR_DINING),
  magnetDining: (s) => diningSet(s, MAGNET_DINING),

  circuitRug(s) {
    // 深綠電路板地毯：銅線彎來彎去，接到圓形接點和黑色晶片
    s.box(2.3, 0.015, 1.6, PCB2, {}, 0.005);
    const trace = (x: number, z: number, w: number, d: number) => s.box(w, 0.022, d, COPPER, { at: [x, 0, z] }, 0);
    trace(-0.6, 0, 0.03, 1.2); trace(-0.2, -0.6, 0.8, 0.03); trace(0.2, -0.3, 0.03, 0.6); trace(0.55, 0, 0.7, 0.03); trace(-0.4, 0.55, 0.4, 0.03); trace(0.6, 0.4, 0.03, 0.8);
    for (const [x, z] of [[-0.6, -0.6], [-0.6, 0.6], [0.2, -0.6], [0.9, 0], [0.6, 0.75], [-0.2, 0.55]] as const) disc(s, 0.07, 0.07, COPPER, x, z, 0.026);
    chip(s, 0.4, 0.3, [-0.1, 0.01, 0.05]);
    chip(s, 0.25, 0.2, [0.75, 0.01, -0.45]);
  },
  hexRug(s) {
    // 六角形的實驗室地磚，白、灰、青綠拼在一起
    s.box(2.2, 0.012, 1.5, '#7a8696', {}, 0.005);
    const colors = [LAB, '#c8d0da', TEAL, LAB, '#c8d0da'];
    let i = 0;
    for (let row = -2; row <= 2; row++) for (let col = -3; col <= 3; col++) {
      const x = col * 0.33 + (row % 2 ? 0.165 : 0);
      if (Math.abs(x) > 1.05) continue;
      s.tube(0.16, 0.16, 0.025 + (i % 3 === 0 ? 0.008 : 0), colors[i++ % colors.length]!, { at: [x, 0, row * 0.29], rot: [0, Math.PI / 6, 0] }, 6);
    }
  },

  podPlant(s, glow) {
    // 圓柱培養艙：銀色骨架圍成籠子，裡面一株小芽，頂上的燈晚上亮成粉紫色
    s.tube(0.27, 0.29, 0.25, LAB, {}, 20).box(0.12, 0.08, 0.02, TEAL, { at: [0, 0.1, 0.28] }, 0.01);
    s.tube(0.22, 0.22, 0.03, '#7a5030', { at: [0, 0.25, 0] }, 18);
    ring(6, (a) => s.tube(0.015, 0.015, 0.9, STEEL, { at: [Math.cos(a) * 0.24, 0.25, Math.sin(a) * 0.24] }, 6));
    for (const y of [0.6, 0.95]) s.ring(0.24, 0.01, STEEL, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.02, 0.025, 0.4, '#4a9a4a', { at: [0, 0.27, 0] }, 6);
    for (const [y, a] of [[0.45, 0], [0.55, 2.1], [0.65, 4.2]] as const) s.ball(0.12, 0.02, 0.06, '#6ac86a', { at: [Math.cos(a) * 0.08, y, Math.sin(a) * 0.08], rot: [0, -a, 0.3] }, 8);
    s.ball(0.07, 0.04, 0.05, '#8ae07a', { at: [0, 0.69, 0] }, 8);
    s.tube(0.28, 0.27, 0.12, LAB, { at: [0, 1.15, 0] }, 20).ball(0.05, 0.05, 0.05, RED, { at: [0, 1.29, 0] }, 8);
    glow.tube(0.2, 0.2, 0.02, '#e88aff', { at: [0, 1.13, 0] }, 18);
  },
  solarFlower(s) {
    // 太陽能花：花瓣是一片片深藍色的太陽能板，中間一個黃色太陽
    s.tube(0.17, 0.14, 0.25, DARK, {}, 14).tube(0.02, 0.025, 0.95, STEEL, { at: [0, 0.25, 0] }, 6);
    for (const side of [-1, 1]) s.box(0.22, 0.015, 0.1, '#4a9a4a', { at: [side * 0.12, 0.55 + side * 0.1, 0], rot: [0, 0, side * 0.4] }, 0.01);
    const head = new Shape();
    ring(8, (a) => {
      head.box(0.22, 0.12, 0.015, NAVY, { at: [Math.cos(a) * 0.2, Math.sin(a) * 0.2 - 0.06, 0], rot: [0, 0, a - Math.PI / 2 + Math.PI / 2] }, 0.005);
      head.box(0.2, 0.004, 0.017, '#8aa0d8', { at: [Math.cos(a) * 0.2, Math.sin(a) * 0.2 - 0.002, 0], rot: [0, 0, a] }, 0);
    });
    head.tube(0.1, 0.1, 0.04, YEL, { at: [0, 0, -0.01], rot: [Math.PI / 2, 0, 0] }, 18);
    s.put(head, { at: [0, 1.3, 0], rot: [-0.25, 0, 0] });
  },

  beaconLamp(s, glow) {
    // 黃黑斜紋的柱子，頂上一盞橘色旋轉警示燈
    s.box(0.42, 0.06, 0.42, DARK, {}, 0.02);
    for (let i = 0; i < 7; i++) s.tube(0.07, 0.07, 0.2, i % 2 ? CHIP : YEL, { at: [0, 0.06 + i * 0.2, 0] }, 12);
    s.tube(0.13, 0.13, 0.06, DARK, { at: [0, 1.46, 0] }, 14);
    glow.tube(0.11, 0.12, 0.16, ORANGE, { at: [0, 1.52, 0] }, 14);
    glow.ball(0.11, 0.08, 0.11, ORANGE, { at: [0, 1.68, 0] }, 14);
    s.box(0.03, 0.2, 0.25, STEEL, { at: [0, 1.52, 0] }, 0).stir(turntable([0, 0, 0], 3.2));
  },
  antennaLamp(s, glow) {
    // 三角鐵塔天線：橫桿交叉的骨架、一個小碟形天線，塔尖的紅燈一閃一閃
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      s.tube(0.015, 0.02, 1.7, STEEL, { at: [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22], rot: [-Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12] }, 5);
    }
    for (const y of [0.4, 0.8, 1.2]) s.ring(0.22 - y * 0.12, 0.01, RED, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.008, 0.008, 0.3, STEEL, { at: [0, 1.65, 0] }, 4);
    s.tube(0.2, 0.02, 0.07, WHITE, { at: [0.12, 1.1, 0.05], rot: [0.4, 0, -1.0] }, 16);
    glow.ball(0.05, 0.05, 0.05, RED, { at: [0, 1.97, 0] }, 10);
  },

  partsDrawer(s, _glow, deco) {
    // 零件櫃：下面一格格小抽屜貼著彩色標籤，上面開放兩層放商品
    s.box(1.2, 0.8, 0.5, LAB, {}, 0.02);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
      const [x, y] = [-0.48 + col * 0.24, 0.05 + row * 0.19];
      s.box(0.2, 0.15, 0.02, '#c8d0da', { at: [x, y, 0.25] }, 0.01);
      s.box(0.08, 0.025, 0.025, [RED, YEL, TEAL, ORANGE, '#4cc46a'][(row + col) % 5]!, { at: [x, y + 0.1, 0.255] }, 0);
      s.box(0.06, 0.015, 0.03, DARK, { at: [x, y + 0.04, 0.26] }, 0.005);
    }
    for (const x of [-0.58, 0.58]) s.box(0.04, 0.6, 0.5, LAB, { at: [x, 0.8, 0] }, 0.01);
    s.box(1.2, 0.05, 0.5, LAB, { at: [0, 1.35, 0] }, 0.01).box(1.12, 0.6, 0.02, '#c8d0da', { at: [0, 0.8, -0.24] }, 0);
    deco.box(0.15, 0.15, 0.15, ORANGE, { at: [-0.3, 0.8, 0] }, 0.03).ball(0.08, 0.08, 0.08, TEAL, { at: [0.3, 0.88, 0] }, 10);
    deco.box(0.2, 0.06, 0.12, DARK, { at: [0, 1.4, 0] }, 0.02);
  },
  serverRack(s, glow, deco) {
    // 黑色伺服器機櫃：一台台主機閃著綠藍小燈，中間空一格、頂上放商品
    s.box(0.9, 0.06, 0.7, DARK, {}, 0.01);
    for (const x of [-0.43, 0.43]) s.box(0.04, 1.65, 0.7, CHIP, { at: [x, 0.06, 0] }, 0.01);
    s.box(0.82, 1.65, 0.03, CHIP, { at: [0, 0.06, -0.33] }, 0);
    for (let k = 0; k < 6; k++) {
      const y = 0.1 + k * 0.13;
      s.box(0.8, 0.11, 0.6, DARK, { at: [0, y, 0] }, 0.01);
      for (let i = 0; i < 6; i++) s.box(0.06, 0.012, 0.01, '#555c66', { at: [-0.3 + i * 0.07, y + 0.05, 0.3] }, 0);
      glow.ball(0.012, 0.012, 0.008, k % 2 ? '#4aff8a' : CYAN, { at: [0.3, y + 0.055, 0.305] }, 6);
      glow.ball(0.012, 0.012, 0.008, k % 3 ? '#4aff8a' : ORANGE, { at: [0.34, y + 0.055, 0.305] }, 6);
    }
    s.box(0.82, 0.04, 0.66, DARK, { at: [0, 0.91, 0] }, 0.01);
    s.box(0.9, 0.05, 0.7, DARK, { at: [0, 1.7, 0] }, 0.01);
    deco.box(0.25, 0.18, 0.2, TEAL, { at: [0, 0.95, 0] }, 0.03).box(0.2, 0.08, 0.15, LAB, { at: [0, 1.75, 0] }, 0.02);
  },

  robotArm(s) {
    // 橘色機械手臂：圓底座、三節關節，夾子正夾著一杯咖啡
    s.tube(0.3, 0.33, 0.12, DARK, {}, 20).tube(0.2, 0.22, 0.12, ORANGE, { at: [0, 0.12, 0] }, 18);
    s.ball(0.1, 0.1, 0.1, DARK, { at: [0, 0.3, 0] }, 12);
    s.tube(0.07, 0.07, 0.55, ORANGE, { at: [0, 0.3, 0], rot: [0, 0, -0.35] }, 12);
    s.ball(0.09, 0.09, 0.09, DARK, { at: [0.19, 0.82, 0] }, 12);
    s.tube(0.055, 0.055, 0.45, ORANGE, { at: [0.19, 0.82, 0], rot: [0, 0, -1.9] }, 12);
    s.ball(0.07, 0.07, 0.07, DARK, { at: [0.61, 0.68, 0] }, 10);
    for (const z of [-0.07, 0.07]) s.box(0.04, 0.16, 0.025, STEEL, { at: [0.64, 0.52, z] }, 0.01);
    s.tube(0.05, 0.04, 0.1, WHITE, { at: [0.64, 0.5, 0] }, 12).tube(0.042, 0.042, 0.01, '#6a3a1a', { at: [0.64, 0.595, 0] }, 12);
    s.box(0.12, 0.08, 0.01, CHIP, { at: [0, 0.14, 0.215] }, 0.01).ball(0.015, 0.015, 0.01, '#4aff8a', { at: [-0.03, 0.18, 0.222] }, 6);
  },
  drone(s) {
    // 白色四軸無人機：四支手臂末端的螺旋槳、一顆鏡頭眼睛，下面吊著一個小包裹
    s.tube(0.35, 0.35, 0.02, '#c8d0da', {}, 24);
    s.box(0.1, 0.022, 0.4, YEL, {}, 0).box(0.4, 0.022, 0.1, YEL, {}, 0).box(0.1, 0.024, 0.1, '#c8d0da', {}, 0);
    const y = 0.55;
    s.box(0.18, 0.2, 0.18, '#cccccc', { at: [0, y - 0.22, 0] }, 0.03).box(0.185, 0.04, 0.04, RED, { at: [0, y - 0.15, 0] }, 0);
    s.tube(0.004, 0.004, 0.1, DARK, { at: [0, y - 0.12, 0] }, 4);
    s.ball(0.17, 0.08, 0.17, WHITE, { at: [0, y, 0] }, 16);
    s.ball(0.05, 0.05, 0.05, CHIP, { at: [0.15, y - 0.01, 0] }, 10).ball(0.02, 0.02, 0.02, CYAN, { at: [0.19, y, 0] }, 6);
    ring(4, (a) => {
      const [cx, cz] = [Math.cos(a + Math.PI / 4) * 0.32, Math.sin(a + Math.PI / 4) * 0.32];
      s.tube(0.018, 0.018, 0.3, LAB, { at: [cx * 0.25, y + 0.03, cz * 0.25], rot: [Math.sin(a + Math.PI / 4) * Math.PI / 2, 0, -Math.cos(a + Math.PI / 4) * Math.PI / 2] }, 6);
      s.tube(0.03, 0.03, 0.06, DARK, { at: [cx, y, cz] }, 8);
      s.box(0.26, 0.008, 0.04, TEAL, { at: [cx, y + 0.07, cz], rot: [0, a, 0] }, 0.004).stir(turntable([cx, 0, cz], 13));
      s.tube(0.003, 0.003, 0.1, STEEL, { at: [cx, y - 0.1, cz] }, 4);
    });
  },

  ledFace(s, glow) {
    // 黑色面板上的點陣燈，排成一張眨眼的笑臉
    s.box(0.8, 0.6, 0.05, CHIP, {}, 0.03);
    const on = new Set(['2,7', '3,7', '2,6', '3,6', '6,7', '7,7', '1,3', '2,2', '3,2', '4,2', '5,2', '6,2', '7,3']);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
      const [x, y] = [-0.28 + i * 0.07, 0.06 + j * 0.06];
      if (on.has(`${i},${j}`)) glow.box(0.045, 0.04, 0.012, CYAN, { at: [x, y, 0.03] }, 0);
      else s.box(0.045, 0.04, 0.008, '#2e3440', { at: [x, y, 0.026] }, 0);
    }
  },
  pegboard(s) {
    // 洞洞板上掛著扳手、螺絲起子和尖嘴鉗
    s.box(1.0, 0.7, 0.03, '#d8c8a8', {}, 0.01);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) s.tube(0.008, 0.008, 0.005, '#8a7a5a', { at: [-0.44 + i * 0.08, 0.06 + j * 0.08, 0.016], rot: [Math.PI / 2, 0, 0] }, 6);
    // 扳手
    s.box(0.04, 0.4, 0.02, STEEL, { at: [-0.3, 0.12, 0.04] }, 0.01).ring(0.05, 0.02, STEEL, { at: [-0.3, 0.57, 0.04] }, Math.PI * 1.5).ring(0.035, 0.015, STEEL, { at: [-0.3, 0.12, 0.04] });
    // 螺絲起子
    s.box(0.06, 0.18, 0.05, ORANGE, { at: [-0.05, 0.42, 0.05] }, 0.025).tube(0.01, 0.01, 0.25, STEEL, { at: [-0.05, 0.17, 0.05] }, 6);
    // 尖嘴鉗
    for (const side of [-1, 1]) {
      s.box(0.035, 0.22, 0.02, RED, { at: [0.25 + side * 0.06, 0.15, 0.04], rot: [0, 0, side * 0.15] }, 0.015);
      s.box(0.02, 0.18, 0.02, STEEL, { at: [0.25 + side * 0.012, 0.37, 0.04], rot: [0, 0, -side * 0.06] }, 0.005);
    }
    s.tube(0.02, 0.02, 0.03, STEEL, { at: [0.25, 0.37, 0.03], rot: [Math.PI / 2, 0, 0] }, 8);
  },
  waveScope(s, glow) {
    // 示波器：灰色機身，綠色格線螢幕上跑著一條波浪，右邊一排旋鈕
    s.box(0.8, 0.6, 0.08, '#9aa4b0', {}, 0.04);
    s.box(0.5, 0.42, 0.02, '#0e2a1a', { at: [-0.1, 0.09, 0.04] }, 0.02);
    for (let i = 1; i < 5; i++) s.box(0.004, 0.4, 0.004, '#2a5a3a', { at: [-0.35 + i * 0.1, 0.1, 0.052] }, 0);
    for (let j = 1; j < 4; j++) s.box(0.48, 0.004, 0.004, '#2a5a3a', { at: [-0.1, 0.09 + j * 0.105, 0.052] }, 0);
    for (let k = 0; k < 24; k++) { const x = -0.33 + k * 0.02; glow.ball(0.008, 0.008, 0.006, '#6aff9a', { at: [x, 0.3 + Math.sin(k * 0.55) * 0.12, 0.055] }, 5); }
    for (const [y, c] of [[0.45, RED], [0.3, YEL], [0.15, TEAL]] as const) s.tube(0.035, 0.035, 0.03, c, { at: [0.28, y, 0.04], rot: [Math.PI / 2, 0, 0] }, 12);
  },

  battery(s) {
    // 一顆站著的大電池，綠色電量條和閃電符號
    s.tube(0.045, 0.045, 0.16, CHIP, {}, 16).tube(0.046, 0.046, 0.06, '#4cc46a', { at: [0, 0.03, 0] }, 16);
    s.tube(0.047, 0.047, 0.05, COPPER, { at: [0, 0.11, 0] }, 16).tube(0.015, 0.015, 0.02, STEEL, { at: [0, 0.16, 0] }, 10);
    s.box(0.004, 0.05, 0.02, YEL, { at: [0.046, 0.06, 0], rot: [0.5, 0, 0] }, 0);
  },
  boltJar(s) {
    // 沒有蓋子的小罐子裝滿螺絲和螺帽，蓋子放在旁邊
    s.tube(0.055, 0.055, 0.012, '#cfe6f0', {}, 16);
    for (const y of [0.05, 0.1]) s.ring(0.055, 0.005, '#cfe6f0', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      s.tube(0.016, 0.016, 0.012, STEEL, { at: [Math.cos(a) * 0.03, 0.012 + (i % 3) * 0.025, Math.sin(a) * 0.03], rot: [i * 0.4, 0, i * 0.3] }, 6);
    }
    s.tube(0.006, 0.006, 0.08, STEEL, { at: [0.01, 0.04, 0], rot: [0, 0, 0.3] }, 5).tube(0.014, 0.014, 0.012, STEEL, { at: [-0.012, 0.115, 0] }, 6);
    s.tube(0.06, 0.06, 0.018, RED, { at: [0.1, 0, 0.03] }, 16);
  },
  miniBot(s) {
    // 圓滾滾的小機器人公仔：兩個輪子、藍色眼睛和一根天線
    for (const z of [-0.045, 0.045]) s.tube(0.025, 0.025, 0.015, CHIP, { at: [0, 0.025, z], rot: [Math.PI / 2, 0, 0] }, 12);
    s.ball(0.06, 0.06, 0.055, LAB, { at: [0, 0.08, 0] }, 14).box(0.01, 0.04, 0.06, TEAL, { at: [0.052, 0.07, 0] }, 0.01);
    for (const z of [-0.02, 0.02]) s.ball(0.008, 0.012, 0.008, CYAN, { at: [0.058, 0.085, z] }, 6);
    s.tube(0.003, 0.003, 0.05, STEEL, { at: [0, 0.135, 0] }, 4).ball(0.01, 0.01, 0.01, RED, { at: [0, 0.19, 0] }, 6);
  },
};
