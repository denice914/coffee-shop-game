// 客人自己帶來的東西：手上提的包包、坐下時掛在椅背的外套、放在桌上的小物，還有街上的人撐的傘、拿的冰淇淋和咖啡。
// 坐下時東西會留在座位旁邊，離開時帶走；只影響畫面。
import * as THREE from 'three';
import { dayInfo, dayRandom } from '../calendar.ts';
import { KINDS, SHOP_SCALE } from '../furniture.ts';
import { SOFA_OFFSET, spotOn, type Item, type Point } from '../layout.ts';
import type { Handoffs } from './handoffs.ts';
import { Shape, solid, type Vec } from './shape.ts';

const HALF = Math.PI / 2;
const GOLD = '#ffc53d';
const INK = '#3a3340';
const WHITE = '#ffffff';

/** 提把：從 -w 到 w 的半圈，最高點在原點 */
const handle = (s: Shape, w: number, h: number, color: string, z = 0, thick = 0.008): Shape => s.ring(w, thick, color, { at: [0, -h, z], scale: [1, h / w, 1] }, Math.PI);

// ---------- 包包：手提的地方是原點，往下掛 ----------

const BAGS = {
  // 帆布袋，印著一隻貓
  tote: () => {
    const s = new Shape().box(0.25, 0.23, 0.07, '#fff1d6', { at: [0, -0.37, 0] }, 0.025).box(0.252, 0.03, 0.074, '#7fc7a4', { at: [0, -0.37, 0] }, 0.012);
    for (const z of [-0.032, 0.032]) handle(s, 0.07, 0.15, '#7fc7a4', z);
    s.ball(0.05, 0.044, 0.008, INK, { at: [0, -0.24, 0.036] }, 12);
    for (const side of [-1, 1]) s.tube(0, 0.022, 0.035, INK, { at: [side * 0.032, -0.212, 0.036], rot: [0, 0, side * -0.25], scale: [1, 1, 0.3] }, 4).ball(0.007, 0.01, 0.003, WHITE, { at: [side * 0.018, -0.236, 0.044] }, 6);
    return s;
  },
  // 圓圓的口金包
  clasp: () => {
    const s = new Shape().ball(0.13, 0.1, 0.055, '#ff6f91', { at: [0, -0.24, 0] }, 18).tube(0.012, 0.012, 0.19, GOLD, { at: [0.095, -0.155, 0], rot: [0, 0, HALF] }, 8);
    s.ball(0.017, 0.017, 0.017, GOLD, { at: [-0.013, -0.135, 0] }, 8).ball(0.017, 0.017, 0.017, GOLD, { at: [0.013, -0.135, 0] }, 8);
    handle(s, 0.075, 0.14, GOLD, 0, 0.005);
    for (const [x, y] of [[-0.05, -0.24], [0.045, -0.21], [0.01, -0.28]] as const) s.ball(0.016, 0.016, 0.006, '#ffd8e2', { at: [x, y, 0.052] }, 8);
    return s;
  },
  // 方方的公事包
  briefcase: () => {
    const s = new Shape().box(0.31, 0.21, 0.075, '#8a5632', { at: [0, -0.27, 0] }, 0.018).box(0.312, 0.09, 0.08, '#a86f3b', { at: [0, -0.15, 0] }, 0.016);
    for (const x of [-0.08, 0.08]) s.box(0.028, 0.045, 0.012, GOLD, { at: [x, -0.165, 0.04] }, 0.004);
    s.box(0.1, 0.022, 0.024, '#6b3f22', { at: [0, -0.012, 0] }, 0.008);
    for (const x of [-0.05, 0.05]) s.box(0.018, 0.06, 0.02, '#6b3f22', { at: [x, -0.065, 0] }, 0.005);
    return s;
  },
  // 藤編籃子，蓋著格子布
  basket: () => {
    const s = new Shape();
    for (let i = 0; i < 4; i++) s.ring(0.1 + i * 0.009, 0.019, i % 2 ? '#dba560' : '#c98a42', { at: [0, -0.32 + i * 0.03, 0], rot: [HALF, 0, 0], scale: [1.18, 0.82, 1] });
    s.tube(0.13, 0.1, 0.02, '#c98a42', { at: [0, -0.335, 0], scale: [1.1, 1, 0.76] }, 18).ball(0.14, 0.05, 0.1, '#ff6b6b', { at: [0, -0.215, 0] }, 14);
    for (let i = -2; i <= 2; i++) s.box(0.012, 0.004, 0.17, WHITE, { at: [i * 0.045, -0.168 - Math.abs(i) * 0.008, 0], rot: [0, 0, i * -0.22] }, 0);
    return handle(s, 0.12, 0.22, '#b87a3a', 0, 0.012);
  },
  // 書包：掀蓋、扣環、掛一個小熊吊飾
  school: () => {
    const s = new Shape().box(0.24, 0.24, 0.1, '#e8455f', { at: [0, -0.32, 0] }, 0.04).box(0.246, 0.16, 0.03, '#ff6a80', { at: [0, -0.235, 0.046] }, 0.014).box(0.05, 0.05, 0.02, GOLD, { at: [0, -0.255, 0.06] }, 0.006);
    s.box(0.18, 0.05, 0.03, '#ff8a9c', { at: [0, -0.312, 0.05] }, 0.01);
    handle(s, 0.045, 0.085, '#b82f48', 0, 0.01);
    s.ball(0.024, 0.024, 0.02, '#c98d54', { at: [0.125, -0.2, 0.045] }, 9);
    for (const side of [-1, 1]) s.ball(0.01, 0.01, 0.008, '#c98d54', { at: [0.125 + side * 0.018, -0.178, 0.045] }, 6);
    return s;
  },
  // 圓筒旅行袋
  duffel: () => {
    const s = new Shape().tube(0.09, 0.09, 0.32, '#4fa8c9', { at: [0.16, -0.24, 0], rot: [0, 0, HALF] }, 18);
    for (const x of [-0.155, 0.155]) s.ball(0.02, 0.09, 0.09, '#2f7f9f', { at: [x, -0.24, 0] }, 14);
    for (const x of [-0.07, 0.07]) s.ring(0.091, 0.011, '#fff1d6', { at: [x, -0.24, 0], rot: [0, HALF, 0] });
    for (const z of [-0.03, 0.03]) handle(s, 0.07, 0.15, '#fff1d6', z);
    return s;
  },
  // 束口水桶包，兩條流蘇
  bucket: () => {
    const s = new Shape().tube(0.088, 0.1, 0.2, '#b78bff', { at: [0, -0.33, 0] }, 18).tube(0.104, 0.104, 0.03, '#8a5fd6', { at: [0, -0.335, 0] }, 18);
    for (let i = 0; i < 10; i++) s.ball(0.024, 0.026, 0.024, '#c9a6ff', { at: [Math.sin(i * 0.628) * 0.075, -0.13, Math.cos(i * 0.628) * 0.075] }, 7);
    s.ring(0.088, 0.008, GOLD, { at: [0, -0.155, 0], rot: [HALF, 0, 0] });
    handle(s, 0.085, 0.14, '#8a5fd6');
    for (const x of [-0.02, 0.025]) s.tube(0.003, 0.003, 0.07, GOLD, { at: [x, -0.225, 0.094] }, 4).tube(0.006, 0.014, 0.035, GOLD, { at: [x, -0.26, 0.096] }, 7);
    return s;
  },
  // 逛街買的紙袋，綁著緞帶
  shopping: () => {
    const s = new Shape().box(0.2, 0.25, 0.1, '#8fd8e8', { at: [0, -0.35, 0] }, 0.006).box(0.204, 0.045, 0.104, WHITE, { at: [0, -0.255, 0] }, 0.004).ball(0.05, 0.05, 0.03, '#ffe9f0', { at: [-0.04, -0.1, 0] }, 8).ball(0.045, 0.055, 0.03, WHITE, { at: [0.04, -0.095, 0] }, 8);
    for (const side of [-1, 1]) s.ball(0.032, 0.022, 0.012, '#ff6f91', { at: [side * 0.03, -0.232, 0.058], rot: [0, 0, side * 0.4] }, 9);
    s.ball(0.014, 0.014, 0.012, '#ff6f91', { at: [0, -0.232, 0.062] }, 7);
    for (const z of [-0.04, 0.04]) handle(s, 0.045, 0.1, '#ff6f91', z, 0.005);
    return s;
  },
} satisfies Record<string, () => Shape>;

// ---------- 掛在椅背的外套：原點是椅背頂端，前面朝 +z ----------

/** 披在椅背上的布：前面一片、後面一片、上面圓圓的 */
const draped = (color: string, w: number, front: number, back: number): Shape =>
  new Shape()
    .tube(0.035, 0.035, w, color, { at: [w / 2, 0.008, 0], rot: [0, 0, HALF] }, 12)
    .box(w, front, 0.03, color, { at: [0, -front, 0.03], rot: [-0.05, 0, 0] }, 0.012)
    .box(w * 1.04, back, 0.03, color, { at: [0, -back, -0.035], rot: [0.04, 0, 0] }, 0.012);

const COATS = {
  // 牛角扣大衣，袖子垂下來
  duffle: () => {
    const s = draped('#c98a52', 0.36, 0.28, 0.42);
    for (const side of [-1, 1]) s.box(0.085, 0.3, 0.05, '#b87a42', { at: [side * 0.19, -0.3, 0.02], rot: [0, 0, side * 0.09] }, 0.024).box(0.09, 0.03, 0.055, '#fff1d6', { at: [side * 0.204, -0.305, 0.02], rot: [0, 0, side * 0.09] }, 0.01);
    for (let i = 0; i < 3; i++) s.tube(0.008, 0.008, 0.06, '#6b3f22', { at: [0.03, -0.08 - i * 0.075, 0.052], rot: [0, 0, HALF] }, 6);
    return s.ball(0.12, 0.045, 0.06, '#a86f3b', { at: [0, 0.02, -0.03] }, 14);
  },
  // 毛線開襟衫，一排圓扣子
  cardigan: () => {
    const s = draped('#ff9ab5', 0.34, 0.24, 0.32);
    for (let i = 0; i < 6; i++) s.box(0.012, 0.23, 0.006, '#ff7fa0', { at: [-0.14 + i * 0.056, -0.235, 0.045], rot: [-0.05, 0, 0] }, 0);
    for (let i = 0; i < 3; i++) s.ball(0.012, 0.012, 0.006, WHITE, { at: [0, -0.06 - i * 0.07, 0.054] }, 8);
    for (const side of [-1, 1]) s.ball(0.045, 0.14, 0.035, '#ff9ab5', { at: [side * 0.175, -0.14, 0.03], rot: [0, 0, side * 0.12] }, 10);
    return s;
  },
  // 條紋長圍巾，兩頭有鬚鬚
  scarf: () => {
    const s = new Shape();
    for (const [x, long, z] of [[-0.05, 0.36, 0.035], [0.06, 0.26, 0.04]] as const) {
      s.box(0.1, long, 0.024, '#4fb3a5', { at: [x, -long, z] }, 0.01);
      for (let i = 0; i < 3; i++) s.box(0.102, 0.028, 0.026, '#fff1d6', { at: [x, -long + 0.04 + i * 0.075, z] }, 0.004);
      for (let i = 0; i < 5; i++) s.tube(0.006, 0.004, 0.045, '#4fb3a5', { at: [x - 0.04 + i * 0.02, -long - 0.04, z] }, 5);
    }
    return s.tube(0.04, 0.04, 0.24, '#4fb3a5', { at: [0.12, 0.008, 0], rot: [0, 0, HALF] }, 12).box(0.12, 0.2, 0.024, '#4fb3a5', { at: [0, -0.2, -0.035] }, 0.01);
  },
  // 連帽外套，帽子有兩隻耳朵
  hoodie: () => {
    const s = draped('#7b8cff', 0.35, 0.25, 0.36);
    s.ball(0.12, 0.1, 0.05, '#6a7bf0', { at: [0, -0.1, -0.075] }, 14).box(0.2, 0.09, 0.02, '#6a7bf0', { at: [0, -0.22, 0.045], rot: [-0.05, 0, 0] }, 0.01);
    for (const side of [-1, 1]) {
      s.ball(0.035, 0.05, 0.018, '#7b8cff', { at: [side * 0.07, 0.0, -0.09], rot: [0, 0, side * -0.3] }, 9).ball(0.02, 0.03, 0.02, '#ffc9d8', { at: [side * 0.07, 0.002, -0.095], rot: [0, 0, side * -0.3] }, 8);
      s.tube(0.004, 0.004, 0.12, WHITE, { at: [side * 0.035, -0.13, 0.054] }, 5).ball(0.009, 0.009, 0.009, WHITE, { at: [side * 0.035, -0.135, 0.056] }, 6);
    }
    return s;
  },
  // 黃色雨衣，上面還有一滴一滴的水珠
  raincoat: () => {
    const s = draped('#ffd84a', 0.38, 0.3, 0.4);
    s.tube(0.14, 0.17, 0.05, '#ffe27a', { at: [0, -0.02, 0], scale: [1, 1, 0.42] }, 18);
    for (let i = 0; i < 9; i++) s.ball(0.011, 0.015, 0.008, '#bfe9ff', { at: [-0.15 + (i % 5) * 0.075, -0.07 - ((i * 7) % 5) * 0.045, 0.052] }, 7);
    return s;
  },
} satisfies Record<string, () => Shape>;

// ---------- 放在桌上的小東西：原點是底部中心 ----------

const TRINKETS = {
  // 有貓耳朵手機殼的手機
  phone: () => {
    const s = new Shape().box(0.085, 0.012, 0.155, '#ff8fb5', {}, 0.006).box(0.072, 0.004, 0.132, '#2f3550', { at: [0, 0.011, 0] }, 0).box(0.05, 0.002, 0.035, '#8fe0ff', { at: [0, 0.015, -0.03] }, 0);
    for (const side of [-1, 1]) s.tube(0.018, 0.022, 0.012, '#ff8fb5', { at: [side * 0.026, 0, -0.082] }, 8);
    return s;
  },
  keys: () => {
    const s = new Shape().ring(0.026, 0.005, GOLD, { at: [0, 0.008, 0], rot: [HALF, 0, 0] }).ball(0.026, 0.014, 0.026, '#ffcf4a', { at: [-0.05, 0.013, 0.01] }, 10).ball(0.012, 0.012, 0.012, '#ff8a3d', { at: [-0.078, 0.012, 0.012] }, 7).ball(0.005, 0.005, 0.005, INK, { at: [-0.058, 0.025, 0.018] }, 5);
    for (const a of [0.4, -0.35]) s.put(new Shape().box(0.07, 0.007, 0.013, '#b8c0cc', { at: [0.055, 0.003, 0] }, 0.002).box(0.01, 0.007, 0.022, '#b8c0cc', { at: [0.08, 0.003, 0.008] }, 0), { rot: [0, a, 0] });
    return s;
  },
  // 翻到一半蓋著的書
  book: () => {
    const s = new Shape();
    for (const side of [-1, 1]) s.box(0.085, 0.008, 0.13, '#3f9b8a', { at: [side * 0.036, 0.018, 0], rot: [0, 0, side * -0.42] }, 0.002).box(0.078, 0.012, 0.12, '#fffaf0', { at: [side * 0.036, 0.004, 0], rot: [0, 0, side * -0.42] }, 0.002);
    return s.box(0.016, 0.01, 0.13, '#2f7f70', { at: [0, 0.036, 0] }, 0.004).box(0.012, 0.004, 0.05, '#ff5c74', { at: [0.012, 0.002, 0.08] }, 0);
  },
  glasses: () => {
    const s = new Shape();
    for (const side of [-1, 1]) s.ring(0.026, 0.005, '#c0392f', { at: [side * 0.032, 0.027, 0.02] }).ball(0.024, 0.024, 0.003, '#4a4560', { at: [side * 0.032, 0.027, 0.02] }, 12).box(0.005, 0.005, 0.085, '#c0392f', { at: [side * 0.056, 0.027, -0.022], rot: [0.28, side * 0.16, 0] }, 0);
    return s.box(0.016, 0.005, 0.005, '#c0392f', { at: [0, 0.028, 0.02] }, 0);
  },
  // 打開的小錢包，露出鈔票
  wallet: () => new Shape().box(0.1, 0.024, 0.07, '#8fc45a', {}, 0.01).box(0.102, 0.01, 0.04, '#7ab04a', { at: [0, 0.02, 0.012] }, 0.004).ball(0.01, 0.006, 0.01, GOLD, { at: [0, 0.031, 0.024] }, 8).box(0.07, 0.004, 0.04, '#fff1d6', { at: [0.006, 0.013, -0.028], rot: [0, 0.08, 0] }, 0),
  // 復古相機
  camera: () => new Shape().box(0.12, 0.07, 0.045, '#5a4a52', {}, 0.012).box(0.122, 0.024, 0.047, '#e2e6ee', { at: [0, 0.05, 0] }, 0.008).tube(0.03, 0.03, 0.035, '#2f2a38', { at: [0, 0.035, 0.02], rot: [HALF, 0, 0] }, 16).tube(0.021, 0.021, 0.004, '#8fd0ff', { at: [0, 0.035, 0.054], rot: [HALF, 0, 0] }, 14).tube(0.01, 0.01, 0.012, '#ff5c5c', { at: [0.04, 0.073, 0] }, 9),
} satisfies Record<string, () => Shape>;

// ---------- 走在街上時手裡拿的：原點是手握的地方 ----------

const umbrella = (panels: readonly string[], round: number, deep: number, grip: string): Shape => {
  const s = new Shape().tube(0.009, 0.009, 0.92, '#e2e6ee', { at: [0, -0.06, 0] }, 7).tube(0.016, 0.016, 0.1, grip, { at: [0, -0.1, 0] }, 9).ring(0.024, 0.01, grip, { at: [0.024, -0.1, 0], rot: [0, 0, Math.PI] }, Math.PI);
  const n = 8;
  for (let i = 0; i < n; i++) s.add(new THREE.SphereGeometry(0.52, 4, 5, (i / n) * Math.PI * 2, (Math.PI * 2) / n, 0, round), panels[i % panels.length]!, { at: [0, 0.86 - 0.52 * deep, 0], scale: [1, deep, 1] });
  return s.ball(0.014, 0.03, 0.014, grip, { at: [0, 0.87, 0] }, 7);
};
const CARRIED = {
  umbrella: () => umbrella(['#ff6f91', '#fff4f0'], 1.25, 0.62, '#b8475f'),
  // 深深的圓頂傘，邊上一圈白點
  dome: () => {
    const s = umbrella(['#6fc3df'], 1.5, 0.95, WHITE);
    for (let i = 0; i < 16; i++) s.ball(0.022, 0.022, 0.012, WHITE, { at: [Math.sin(i * 0.393) * 0.505, 0.47 + (i % 2) * 0.11, Math.cos(i * 0.393) * 0.505], rot: [0, i * 0.393, 0] }, 7);
    return s;
  },
  // 小朋友的青蛙傘
  frog: () => {
    const s = umbrella(['#6fcf5f', '#7fdc6e'], 1.3, 0.7, '#ff8a3d');
    for (const side of [-1, 1]) s.ball(0.085, 0.085, 0.075, '#6fcf5f', { at: [side * 0.2, 0.86, 0.12] }, 12).ball(0.058, 0.058, 0.03, WHITE, { at: [side * 0.2, 0.875, 0.18] }, 10).ball(0.03, 0.034, 0.02, INK, { at: [side * 0.2, 0.875, 0.206] }, 8);
    return s;
  },
  // 外帶咖啡
  togo: () => new Shape().tube(0.04, 0.03, 0.1, WHITE, { at: [0, -0.05, 0] }, 14).tube(0.0385, 0.034, 0.045, '#c98a52', { at: [0, -0.03, 0] }, 14).tube(0.036, 0.043, 0.016, '#5a4038', { at: [0, 0.05, 0] }, 14),
  // 外送保溫袋、送貨的木箱
  hotbag: () => new Shape().box(0.32, 0.24, 0.24, '#ff7a2e', { at: [0, -0.12, 0] }, 0.03).box(0.324, 0.05, 0.244, WHITE, { at: [0, -0.02, 0] }, 0.01).box(0.33, 0.02, 0.25, '#e0620d', { at: [0, 0.115, 0] }, 0.01).ball(0.05, 0.05, 0.012, '#fff6ea', { at: [0, -0.05, 0.123] }, 12).box(0.12, 0.02, 0.02, '#e0620d', { at: [0, 0.14, 0] }, 0.006),
  crateMilk: () => {
    const s = new Shape();
    for (const y of [-0.12, -0.03]) s.box(0.34, 0.05, 0.02, '#c98a52', { at: [0, y, 0.12] }, 0.004).box(0.34, 0.05, 0.02, '#c98a52', { at: [0, y, -0.12] }, 0.004).box(0.02, 0.05, 0.24, '#b87a42', { at: [0.165, y, 0] }, 0.004).box(0.02, 0.05, 0.24, '#b87a42', { at: [-0.165, y, 0] }, 0.004);
    s.box(0.33, 0.02, 0.24, '#b87a42', { at: [0, -0.13, 0] }, 0);
    for (let i = 0; i < 6; i++) s.tube(0.042, 0.042, 0.13, WHITE, { at: [-0.1 + (i % 3) * 0.1, -0.11, i < 3 ? -0.055 : 0.055] }, 12).tube(0.02, 0.038, 0.05, WHITE, { at: [-0.1 + (i % 3) * 0.1, 0.02, i < 3 ? -0.055 : 0.055] }, 12).tube(0.024, 0.024, 0.02, i % 2 ? '#4fa8e0' : '#ff6f91', { at: [-0.1 + (i % 3) * 0.1, 0.07, i < 3 ? -0.055 : 0.055] }, 10);
    return s;
  },
  crateFruit: () => {
    const s = new Shape().box(0.34, 0.16, 0.26, '#dba560', { at: [0, -0.13, 0] }, 0.01).box(0.3, 0.02, 0.22, '#8a5a30', { at: [0, 0.02, 0] }, 0);
    for (let i = 0; i < 12; i++) s.ball(0.042, 0.04, 0.042, ['#ff4f5e', '#ffb52e', '#ff4f5e', '#9fd05a'][(i * 5) % 4]!, { at: [-0.11 + (i % 4) * 0.073, 0.045 + (i % 3) * 0.008, -0.075 + Math.floor(i / 4) * 0.075] }, 9);
    return s.box(0.14, 0.07, 0.008, '#fff6e6', { at: [0, -0.09, 0.132] }, 0);
  },
  // 一包麵粉
  sackFlour: () => new Shape().box(0.3, 0.27, 0.2, '#fff1d6', { at: [0, -0.14, 0] }, 0.07).box(0.2, 0.05, 0.09, '#fff1d6', { at: [0, 0.12, 0] }, 0.02).box(0.21, 0.018, 0.1, '#c9803a', { at: [0, 0.115, 0] }, 0.006).ball(0.062, 0.062, 0.012, '#e9a94b', { at: [0, -0.01, 0.1] }, 14).ball(0.02, 0.045, 0.01, '#fff6e6', { at: [0, -0.01, 0.11], rot: [0, 0, 0.3] }, 8),
  ball: () => {
    const s = new Shape();
    for (let i = 0; i < 6; i++) s.add(new THREE.SphereGeometry(0.17, 5, 10, (i / 6) * Math.PI * 2, Math.PI / 3), ['#ff6b6b', '#ffffff', '#ffd23f', '#2bb7c9', '#ffffff', '#7bd88f'][i]!);
    return s;
  },
  // 外帶的蛋糕盒：綁緞帶，前面一扇透明小窗
  cakebox: () => {
    const s = new Shape().box(0.32, 0.24, 0.3, '#fff4f6', { at: [0, 0, 0] }, 0.012).box(0.2, 0.12, 0.006, '#bfe6ff', { at: [0, 0.05, 0.15] }, 0.004).ball(0.07, 0.035, 0.004, '#ff9ab5', { at: [0, 0.1, 0.153] }, 10).box(0.326, 0.035, 0.306, '#ff6f91', { at: [0, 0.205, 0] }, 0.004);
    for (const side of [-1, 1]) s.ball(0.055, 0.035, 0.03, '#ff6f91', { at: [side * 0.05, 0.27, 0], rot: [0, 0, side * 0.45] }, 9);
    return s.ball(0.022, 0.022, 0.022, '#e8455f', { at: [0, 0.262, 0] }, 8);
  },
  splash: () => new Shape().ball(0.03, 0.04, 0.03, '#d9f6ff', {}, 7),
} satisfies Record<string, () => Shape>;

export type BagId = keyof typeof BAGS;
export type CoatId = keyof typeof COATS;
export type TrinketId = keyof typeof TRINKETS;
export type OwnId = BagId | CoatId | TrinketId | keyof typeof CARRIED;
const MAKE: Record<OwnId, () => Shape> = { ...BAGS, ...COATS, ...TRINKETS, ...CARRIED };
export const ownShape = (id: OwnId): Shape => MAKE[id]();
const [BAG_IDS, COAT_IDS, TRINKET_IDS] = [Object.keys(BAGS), Object.keys(COATS), Object.keys(TRINKETS)] as [BagId[], CoatId[], TrinketId[]];

// ---------- 這位客人帶了什麼 ----------

export interface Kit {
  bag: BagId | null;
  coat: CoatId | null;
  trinket: TrinketId | null;
}

/** seed 一樣就帶一樣的東西；full 是背上已經有東西，不用再提包包 */
export function kitOf(day: number, seed: number, full: boolean): Kit {
  const { season, weather } = dayInfo(day);
  const roll = (salt: number) => dayRandom(day * 1000 + seed, 1400 + salt);
  const pick = <T>(list: readonly T[], salt: number): T => list[Math.floor(roll(salt) * list.length)]!;
  const cold = season === 'winter' ? 0.6 : season === 'autumn' ? 0.45 : 0.22;
  return {
    bag: !full && roll(1) < 0.72 ? pick(BAG_IDS, 2) : null,
    coat: weather === 'rain' ? (roll(3) < 0.55 ? 'raincoat' : null) : weather !== 'hot' && roll(3) < cold ? pick(COAT_IDS.filter((id) => id !== 'raincoat'), 4) : null,
    trinket: roll(5) < 0.7 ? pick(TRINKET_IDS, 6) : null,
  };
}

// ---------- 放在座位旁邊 ----------

const down = new THREE.Vector3();
/** 家具在店裡的這一點有多高（從正上方往下看）；沒有東西是 0 */
export function topAt(object: THREE.Object3D, x: number, z: number): number {
  let top = 0;
  object.updateMatrixWorld(true);
  object.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.geometry.index) return;
    const inverse = new THREE.Matrix4().copy(o.matrixWorld).invert();
    const { x: px, z: pz } = down.set(x, 0, z).applyMatrix4(inverse);
    const [at, index] = [o.geometry.attributes.position!.array, o.geometry.index.array];
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i]! * 3, index[i + 1]! * 3, index[i + 2]! * 3];
      const [ax, az, bx, bz, cx, cz] = [at[a]! - px, at[a + 2]! - pz, at[b]! - px, at[b + 2]! - pz, at[c]! - px, at[c + 2]! - pz];
      if ((ax > 0 && bx > 0 && cx > 0) || (ax < 0 && bx < 0 && cx < 0) || (az > 0 && bz > 0 && cz > 0) || (az < 0 && bz < 0 && cz < 0)) continue;
      const [u, v, w] = [bx * cz - bz * cx, cx * az - cz * ax, ax * bz - az * bx];
      if ((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0)) continue;
      const area = u + v + w;
      if (Math.abs(area) < 1e-7) continue;
      const y = (u * at[a + 1]! + v * at[b + 1]! + w * at[c + 1]!) / area;
      top = Math.max(top, down.set(px, y, pz).applyMatrix4(o.matrixWorld).y);
    }
  });
  return top;
}

const facing = ({ flip, turn }: Item): number => (flip ? Math.PI : 0) - ((turn ?? 0) * Math.PI) / 2;
/** 每一種先做幾份放著 */
const COPIES = 2;

interface Left {
  meshes: THREE.Mesh[];
}

/** 客人留在座位旁邊的東西。模型一開始就全部擺好、藏起來，跟家具一起畫，不會多花時間 */
export class Belongings {
  private readonly pool = new Map<OwnId, THREE.Mesh[]>();
  private readonly used = new Map<string, Left>();
  /** 量過的高度記下來；家具一搬動整個重做，不會記錯 */
  private readonly heights = new Map<string, number>();
  private heightOf(object: THREE.Object3D, x: number, z: number): number {
    const key = `${object.id}|${x.toFixed(3)}|${z.toFixed(3)}`;
    const known = this.heights.get(key) ?? topAt(object, x, z);
    this.heights.set(key, known);
    return known;
  }
  /** 有人在用的；一樣一樣拿出來的時候，還沒輪到的先藏著 */
  private readonly taken = new Set<THREE.Mesh>();

  private free(mesh: THREE.Mesh): void {
    mesh.visible = false;
    this.taken.delete(mesh);
  }

  constructor(home: THREE.Object3D) {
    for (const id of [...BAG_IDS, ...COAT_IDS, ...TRINKET_IDS]) {
      const geometry = (models.get(id) ?? models.set(id, ownShape(id).geometry()).get(id))!;
      this.pool.set(id, Array.from({ length: COPIES }, () => {
        const mesh = new THREE.Mesh(geometry, solid);
        mesh.receiveShadow = true;
        mesh.visible = false;
        mesh.scale.setScalar(SHOP_SCALE * (id in TRINKETS ? 1.35 : id in BAGS ? 1.12 : 1));
        home.add(mesh);
        return mesh;
      }));
    }
  }

  private take(id: OwnId): THREE.Mesh | null {
    const mesh = this.pool.get(id)?.find((m) => !this.taken.has(m)) ?? null;
    if (mesh) this.taken.add(mesh);
    return mesh;
  }

  /** 坐下來：包包放旁邊、外套掛椅背、小東西放桌上；從手的位置滑過去。回傳有沒有真的放下包包 */
  settle(key: string, kit: Kit, table: Item, furniture: THREE.Object3D, top: number, palm: Vec, handoffs: Handoffs): boolean {
    if (this.used.has(key)) return true;
    const meshes: THREE.Mesh[] = [];
    this.used.set(key, { meshes });
    const turn = facing(table);
    const on = (dx: number, dy: number): Point => spotOn(table, dx * SHOP_SCALE, dy * SHOP_SCALE);
    const put = (id: OwnId, at: { x: number; y: number }, h: number, angle: number, wait: number): void => {
      const mesh = this.take(id);
      if (!mesh) return;
      mesh.position.set(at.x, h, at.y);
      mesh.rotation.set(0, angle, 0);
      meshes.push(mesh);
      mesh.visible = false;
      handoffs.land(mesh, palm, 0.45, 0.16, wait);
    };
    // 沙發上坐著的人旁邊還有位子；一張一張的椅子，包包就放腳邊
    const single = KINDS[table.kind].sale?.category === 'dining' || table.kind === 'patio';
    if (kit.bag) {
      const long = -ownBottom(kit.bag) * SHOP_SCALE * 1.12;
      for (const dy of [0.47, -0.47]) {
        const at = on(single ? SOFA_OFFSET + 0.05 : SOFA_OFFSET + 0.12, single ? dy * 1.15 : dy);
        const h = this.heightOf(furniture, at.x, at.y);
        // 扶手、盆栽這種太高的地方不放
        if (h > 0.62) continue;
        put(kit.bag, at, (h < 0.3 ? 0.03 : h) + long, 0.4, 0.1);
        break;
      }
    }
    if (kit.coat) {
      // 找出椅背最高的地方
      let best: { x: number; y: number; h: number } | null = null;
      for (let dx = -0.18; dx >= -0.62; dx -= 0.04) {
        const at = on(SOFA_OFFSET + dx, single ? -0.04 : -0.36);
        const h = this.heightOf(furniture, at.x, at.y);
        if (h > 0.6 && h < 1.3 && (!best || h > best.h + 0.02)) best = { ...at, h };
      }
      if (best) put(kit.coat, best, best.h + 0.01, turn + Math.PI / 2, 0.45);
    }
    if (kit.trinket) {
      const at = on(-0.17, -0.44);
      const h = this.heightOf(furniture, at.x, at.y);
      if (h > top - 0.08 && h < top + 0.05) put(kit.trinket, at, h + 0.004, turn + Math.PI / 2 + 0.3, 0.8);
    }
    return meshes.length > 0;
  }

  /** 要走了：東西一樣一樣收回手上 */
  gather(key: string, palm: Vec, handoffs: Handoffs, quick: boolean): void {
    const left = this.used.get(key);
    if (!left) return;
    this.used.delete(key);
    left.meshes.forEach((mesh, i) => {
      const { x, y, z } = mesh.position;
      const at = { x, y, z };
      if (quick) return this.free(mesh);
      mesh.position.set(palm[0], palm[1], palm[2]);
      handoffs.land(mesh, [at.x, at.y, at.z], 0.38, 0.14, i * 0.16, () => this.free(mesh));
    });
  }

  /** 沒有這位客人了（關店、換天） */
  keep(alive: ReadonlySet<string>): void {
    for (const [key, { meshes }] of [...this.used]) {
      if (alive.has(key)) continue;
      for (const mesh of meshes) this.free(mesh);
      this.used.delete(key);
    }
  }
}
const models = new Map<OwnId, THREE.BufferGeometry>();

const bottoms = new Map<OwnId, number>();
/** 包包底部比提把低多少（負的） */
function ownBottom(id: OwnId): number {
  let low = bottoms.get(id);
  if (low === undefined) bottoms.set(id, (low = ownShape(id).bounds()[0][1]));
  return low;
}
