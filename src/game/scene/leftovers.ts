// 吃完以後桌上剩下什麼：照客人點的東西留下不一樣的痕跡（咖啡漬、蛋糕屑、奶油痕、滴下來的糖漿、果核……），
// 旁邊還有一張用過的紙巾，揉的、摺的、擰的都有。只影響畫面；收桌子的方式和時間都跟以前一樣。
import * as THREE from 'three';
import type { ItemId } from '../menu.ts';
import { Shape } from './shape.ts';

const { sin, cos, PI } = Math;
/** 桌面、盤子裡面的高度（餐點自己的座標） */
const MAT = 0.006;
const DISH = 0.036;
const STEEL = '#c9d3dd';
const WHITE = '#fffdf6';

/** 照順序給一串固定的亂數，每次做出來都一樣 */
const dice = (seed: number) => {
  let n = seed * 9301 + 49297;
  return (from: number, to: number): number => {
    n = (n * 9301 + 49297) % 233280;
    return from + (n / 233280) * (to - from);
  };
};

/** 碎屑：撒在盤子上，幾顆掉到桌上 */
function crumbs(s: Shape, colors: readonly string[], count: number, size: number, seed: number, flat = 0.7): Shape {
  const roll = dice(seed);
  for (let i = 0; i < count; i++) {
    const out = i % 4 === 3;
    const [a, r] = [roll(0, PI * 2), out ? roll(0.24, 0.32) : roll(0.02, 0.15)];
    const k = size * roll(0.6, 1.3);
    s.box(k * 1.3, k * flat, k, colors[i % colors.length]!, { at: [cos(a) * r, out ? MAT : DISH, sin(a) * r], rot: [roll(-0.4, 0.4), roll(0, 3), roll(-0.4, 0.4)] }, k * 0.2);
  }
  return s;
}
/** 一灘：大小不一的幾片疊在一起，邊邊不整齊 */
function pool(s: Shape, color: string, x: number, z: number, r: number, y = DISH, seed = 1): Shape {
  const roll = dice(seed);
  s.ball(r, 0.005, r * 0.85, color, { at: [x, y, z] }, 14);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.6 + roll(0, 1);
    s.ball(r * roll(0.35, 0.6), 0.0045, r * roll(0.3, 0.5), color, { at: [x + cos(a) * r * 0.75, y, z + sin(a) * r * 0.7] }, 9);
  }
  return s;
}
/** 叉子刮過的一道奶油 */
function smear(s: Shape, color: string, x: number, z: number, long: number, turn: number, y = DISH): Shape {
  for (let i = 0; i < 5; i++) {
    const t = i / 4 - 0.5;
    s.ball(0.03 - Math.abs(t) * 0.012, 0.011 - i * 0.0014, 0.021 - i * 0.002, color, { at: [x + cos(turn) * t * long, y + 0.002, z + sin(turn) * t * long + sin(i * 2) * 0.007], rot: [0, -turn, 0] }, 8);
  }
  return s;
}
/** 杯底印在桌上的一圈，有個缺口，旁邊一兩滴 */
function stain(s: Shape, color: string, x: number, z: number, r = 0.1, gap = 1.1, seed = 1): Shape {
  const roll = dice(seed);
  s.add(new THREE.TorusGeometry(r, 0.007, 4, 26, PI * 2 - gap), color, { at: [x, MAT, z], rot: [PI / 2, 0, roll(0, 6)], scale: [1, 1, 0.5] });
  for (let i = 0; i < 3; i++) s.ball(0.013 - i * 0.003, 0.004, 0.012 - i * 0.003, color, { at: [x + r * roll(1.1, 1.6), MAT, z + roll(-0.1, 0.1)] }, 7);
  return s;
}
const fork = (s: Shape, x: number, z: number, turn: number): Shape => {
  const f = new Shape().box(0.02, 0.01, 0.15, STEEL, { at: [0, 0, 0.06] }, 0.004).box(0.05, 0.01, 0.03, STEEL, { at: [0, 0, -0.03] }, 0.005);
  for (const k of [-1, 0, 1]) f.box(0.009, 0.009, 0.05, STEEL, { at: [k * 0.019, 0, -0.065] }, 0);
  return s.put(f, { at: [x, DISH + 0.004, z], rot: [0.05, turn, 0] });
};
const spoon = (s: Shape, x: number, z: number, turn: number, dip?: string): Shape => {
  const f = new Shape().box(0.014, 0.01, 0.16, STEEL, { at: [0, 0, 0.07] }, 0.004).ball(0.027, 0.008, 0.038, STEEL, { at: [0, 0.004, -0.04] }, 12);
  if (dip) f.ball(0.019, 0.008, 0.027, dip, { at: [0, 0.008, -0.04] }, 9);
  return s.put(f, { at: [x, DISH + 0.004, z], rot: [0.05, turn, 0] });
};
/** 吸管的包裝紙：捲成一小截、皺皺的 */
const straw = (s: Shape, x: number, z: number, turn: number, color: string): Shape => {
  const f = new Shape();
  for (let i = 0; i < 8; i++) f.box(0.028, 0.012, 0.02, i % 3 === 1 ? color : WHITE, { at: [i * 0.021 - 0.08, 0.002 + (i % 2) * 0.007, sin(i * 1.1) * 0.02], rot: [0, i % 2 ? 0.5 : -0.4, i % 2 ? 0.45 : -0.45] }, 0.002);
  return s.put(f, { at: [x, MAT, z], rot: [0, turn, 0] });
};

const MESS: Record<ItemId, (s: Shape) => void> = {
  // ---------- 飲料：杯子旁邊的桌面 ----------
  americano: (s) => { stain(s, '#6b3d22', 0.17, 0.08, 0.095, 1.2, 3); stain(s, '#8a5a3a', 0.08, 0.17, 0.09, 3.4, 7); },
  latte: (s) => { stain(s, '#c49a6c', 0.17, 0.05, 0.1, 1.6, 5); s.ball(0.03, 0.008, 0.024, WHITE, { at: [0.2, MAT, 0.17] }, 9).ball(0.016, 0.007, 0.014, WHITE, { at: [0.24, MAT, 0.14] }, 7); },
  cappuccino: (s) => { const roll = dice(4); for (let i = 0; i < 14; i++) { const r = roll(0.007, 0.018); s.ball(r, r * 0.6, r, WHITE, { at: [0.17 + roll(-0.05, 0.08), MAT + 0.002, 0.08 + roll(-0.08, 0.1)] }, 7); } s.ball(0.05, 0.004, 0.034, '#8a5230', { at: [0.17, MAT, -0.08] }, 10); },
  mocha: (s) => { pool(s, '#4a2817', 0.18, 0.08, 0.04, MAT, 5); for (let i = 0; i < 5; i++) s.tube(0.006, 0.006, 0.045, '#5a321c', { at: [0.12 + i * 0.03, MAT + 0.006, 0.17 + sin(i * 2) * 0.02], rot: [PI / 2, 0, i * 1.1] }, 6); },
  macchiato: (s) => { for (let i = 0; i < 7; i++) s.ball(0.022, 0.006, 0.01, '#d08a2a', { at: [0.11 + i * 0.024, MAT, 0.09 + (i % 2) * 0.045], rot: [0, i % 2 ? 0.7 : -0.7, 0] }, 7); s.ball(0.017, 0.012, 0.017, '#e8a43c', { at: [0.27, MAT, 0.11] }, 8); },
  matcha: (s) => { const roll = dice(8); s.ball(0.055, 0.005, 0.04, '#8fbc56', { at: [0.18, MAT, 0.08] }, 11); for (let i = 0; i < 12; i++) s.ball(0.006, 0.004, 0.006, '#6fa23c', { at: [0.18 + roll(-0.1, 0.1), MAT, 0.09 + roll(-0.09, 0.1)] }, 5); s.box(0.012, 0.012, 0.13, '#dcb878', { at: [0.13, MAT, 0.17], rot: [0, 1.1, 0] }, 0.004); },
  fruitTea: (s) => { straw(s, 0.17, 0.13, 0.4, '#ff9f43'); s.tube(0.042, 0.042, 0.01, '#ff9a2e', { at: [0.19, MAT, 0.03], rot: [0.12, 0, 0] }, 16).tube(0.034, 0.034, 0.012, '#ffd08a', { at: [0.19, MAT, 0.03], rot: [0.12, 0, 0] }, 14); s.ball(0.02, 0.006, 0.012, '#5fb84f', { at: [0.12, MAT + 0.004, 0.19], rot: [0, 0.6, 0] }, 8); },
  bubbleTea: (s) => { straw(s, 0.16, 0.16, -0.3, '#7a5bd0'); for (const [x, z] of [[0.18, 0.06], [0.215, 0.085], [0.17, 0.1], [0.25, 0.04]] as const) s.ball(0.018, 0.017, 0.018, '#2d1710', { at: [x, MAT + 0.012, z] }, 9); pool(s, '#d8b48c', 0.2, 0.07, 0.035, MAT, 9); },
  lemonade: (s) => { straw(s, 0.17, 0.15, 0.8, '#5fc4e8'); s.tube(0.045, 0.045, 0.011, '#ffe04a', { at: [0.18, MAT, 0.05], rot: [0.1, 0, 0.1] }, 16).tube(0.036, 0.036, 0.013, '#fff6b8', { at: [0.18, MAT, 0.05], rot: [0.1, 0, 0.1] }, 14); for (let i = 0; i < 5; i++) s.box(0.02, 0.014, 0.018, '#dff4ff', { at: [0.24 + sin(i * 2.2) * 0.04, MAT, 0.12 + cos(i * 2.2) * 0.04], rot: [0, i, 0] }, 0.004); },
  berryShake: (s) => { straw(s, 0.15, 0.17, 0.1, '#ff7fa6'); pool(s, '#ff9fc0', 0.19, 0.06, 0.045, MAT, 3); for (let i = 0; i < 4; i++) s.ball(0.024, 0.006, 0.01, '#5fb84f', { at: [0.23 + cos(i * 1.57) * 0.018, MAT + 0.008, 0.14 + sin(i * 1.57) * 0.018], rot: [0, -i * 1.57, 0.3] }, 7); },
  // ---------- 甜點：盤子上 ----------
  cookie: (s) => { crumbs(s, ['#d99a4e', '#c4823a', '#5a3018'], 15, 0.026, 2); s.ball(0.05, 0.014, 0.03, '#d99a4e', { at: [-0.05, DISH + 0.004, 0.03], rot: [0, 0.5, 0] }, 9); },
  pudding: (s) => { pool(s, '#8a4a18', 0, 0.02, 0.085, DISH, 4); smear(s, '#ffe08a', 0.03, -0.03, 0.09, 0.4); spoon(s, 0.1, 0.05, 0.7, '#ffe08a'); },
  cake: (s) => { smear(s, WHITE, -0.03, 0.02, 0.15, 0.5); smear(s, '#ffd1dc', 0.04, -0.05, 0.09, -0.3); crumbs(s, ['#ffdf9a', '#f5c876'], 10, 0.021, 6); for (let i = 0; i < 5; i++) s.ball(0.017, 0.004, 0.008, '#4fae52', { at: [-0.08 + cos(i * 1.257) * 0.014, DISH + 0.006, -0.06 + sin(i * 1.257) * 0.014], rot: [0, -i * 1.257, 0.3] }, 6); fork(s, 0.09, 0.04, 0.5); },
  donut: (s) => { const roll = dice(11); for (let i = 0; i < 22; i++) s.box(0.02, 0.007, 0.007, ['#ff7fae', '#7fd3e8', '#ffe45e', '#ffffff', '#a0e07a'][i % 5]!, { at: [cos(i * 2.4) * roll(0.02, 0.17), DISH, sin(i * 2.4) * roll(0.02, 0.17)], rot: [0, roll(0, 3), 0] }, 0.002); for (let i = 0; i < 3; i++) s.ball(0.03, 0.007, 0.016, '#ff9fc4', { at: [-0.07 + i * 0.06, DISH, 0.03 - (i % 2) * 0.07], rot: [0, i, 0] }, 8); },
  croissant: (s) => { const roll = dice(13); for (let i = 0; i < 20; i++) { const out = i % 4 === 0; const r = out ? roll(0.22, 0.32) : roll(0.02, 0.16); s.ball(roll(0.014, 0.034), 0.004, roll(0.008, 0.018), i % 3 ? '#e8b05a' : '#c98436', { at: [cos(i * 2.4) * r, out ? MAT : DISH + 0.004, sin(i * 2.4) * r], rot: [roll(-0.4, 0.4), i, roll(-0.4, 0.4)] }, 7); } },
  cupcake: (into) => {
    // 剝下來攤平的紙杯，放在旁邊的桌面上
    const s = new Shape();
    for (let i = 0; i < 14; i++) s.box(0.02, 0.006, 0.07, i % 2 ? '#ff9fc4' : '#ffc4da', { at: [cos(i * 0.449) * 0.085, DISH + 0.004 + (i % 2) * 0.006, sin(i * 0.449) * 0.085], rot: [0.18, PI / 2 - i * 0.449, 0] }, 0);
    s.tube(0.058, 0.058, 0.005, '#ffd9e6', { at: [0, DISH, 0] }, 14); crumbs(s, ['#e8b86a', '#8a5230'], 8, 0.018, 9); smear(s, '#c9a5ff', -0.02, 0.01, 0.06, 1);
    into.put(s, { at: [0.25, MAT - DISH, -0.02], scale: [0.85, 1, 0.85] });
  },
  iceCream: (into) => { const s = new Shape(); pool(s, '#ffd9e4', -0.04, 0.03, 0.075, DISH, 5); pool(s, '#fff4cf', 0.06, -0.02, 0.055, DISH + 0.002, 8); pool(s, '#7a4a2c', 0.0, -0.07, 0.03, DISH + 0.004, 2); s.tube(0.002, 0.03, 0.07, '#e2ab62', { at: [0.1, DISH + 0.014, 0.08], rot: [0, 0.5, PI / 2] }, 8); s.ring(0.022, 0.004, '#4fae52', { at: [-0.1, DISH + 0.012, -0.05], rot: [1.3, 0, 0] }, 2.6); spoon(s, 0.12, 0.02, 1.0); into.put(s, { at: [0.23, MAT - DISH, 0.02], rot: [0, 0.5, 0], scale: [0.9, 1, 0.9] }); },
  pie: (s) => { crumbs(s, ['#dca052', '#c2813a', '#efc27c'], 12, 0.03, 21, 0.5); pool(s, '#e0a03c', -0.02, 0.0, 0.05, DISH, 6); s.box(0.03, 0.02, 0.028, '#f5d98a', { at: [-0.05, DISH, 0.05], rot: [0, 0.6, 0] }, 0.006).box(0.026, 0.018, 0.024, '#f5d98a', { at: [0.03, DISH, -0.05], rot: [0, 1.6, 0] }, 0.006); fork(s, 0.1, 0.05, 0.9); },
  waffle: (s) => { pool(s, '#b5651d', 0.02, 0.02, 0.07, DISH, 12); for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) if (i + k !== 3) s.box(0.028, 0.02, 0.028, '#dc9f4e', { at: [-0.09 + i * 0.034, DISH, -0.08 + k * 0.034] }, 0.004); smear(s, WHITE, 0.05, -0.05, 0.07, 0.9); fork(s, 0.11, 0.05, 0.3); },
  pancake: (s) => { for (let i = 0; i < 9; i++) s.ball(0.017 - (i % 3) * 0.003, 0.006, 0.02, '#d68a26', { at: [-0.12 + i * 0.028, DISH, sin(i * 0.9) * 0.055] }, 8); s.box(0.036, 0.012, 0.034, '#fff0a0', { at: [-0.02, DISH, 0.075], rot: [0, 0.4, 0] }, 0.006); crumbs(s, ['#f5d590', '#dca052'], 7, 0.026, 23, 0.5); fork(s, 0.1, 0.03, -0.4); },
  tiramisu: (s) => { const roll = dice(31); for (let i = 0; i < 26; i++) { const [a, r] = [roll(0, 6.28), roll(0.01, 0.17)]; s.ball(0.009, 0.004, 0.009, i % 4 ? '#5a321c' : '#7a4a2c', { at: [cos(a) * r, DISH, sin(a) * r] }, 5); } smear(s, '#fff0d0', 0, 0, 0.14, -0.4); s.ball(0.04, 0.012, 0.02, '#a8703c', { at: [-0.08, DISH, 0.05], rot: [0, 0.7, 0] }, 8); spoon(s, 0.11, 0.03, 0.4, '#fff0d0'); },
  macaron: (s) => { for (const [i, c] of ['#ff9fc4', '#a0dcb0', '#c9b0ff', '#ffd98a'].entries()) { const a = i * 1.57 + 0.4; s.ball(0.036, 0.012, 0.017, c, { at: [cos(a) * 0.095, DISH + 0.004, sin(a) * 0.095], rot: [0, a, 0.15] }, 9); s.box(0.016, 0.01, 0.014, c, { at: [cos(a + 0.6) * 0.06, DISH, sin(a + 0.6) * 0.06], rot: [0, i, 0] }, 0.003); } },
  fruitTart: (s) => { crumbs(s, ['#dca052', '#e8b86a'], 9, 0.028, 41, 0.6); pool(s, '#fff0a8', 0, 0.01, 0.05, DISH, 14); s.ball(0.02, 0.018, 0.02, '#4a6fd0', { at: [-0.06, DISH + 0.012, -0.03] }, 9).ball(0.026, 0.006, 0.024, '#8fd14f', { at: [0.06, DISH + 0.002, 0.05] }, 10).ball(0.008, 0.007, 0.008, '#f6ffe4', { at: [0.06, DISH + 0.004, 0.05] }, 6); fork(s, 0.11, 0, 0.7); },
  scone: (s) => { crumbs(s, ['#efc98a', '#d9a860'], 14, 0.032, 51); pool(s, '#c8324a', -0.05, 0.05, 0.035, DISH, 17); s.ball(0.035, 0.014, 0.028, '#fff8e0', { at: [0.06, DISH + 0.004, 0.02] }, 10); s.box(0.018, 0.008, 0.19, STEEL, { at: [0.12, DISH + 0.002, 0.0], rot: [0, 0.3, 0] }, 0.004).box(0.026, 0.006, 0.05, '#c8324a', { at: [0.09, DISH + 0.008, -0.08], rot: [0, 0.3, 0] }, 0.003); },
  dorayaki: (s) => { smear(s, '#5a2a24', -0.03, 0.02, 0.12, 0.3); for (let i = 0; i < 4; i++) s.ball(0.012, 0.01, 0.009, '#7a3a30', { at: [0.02 + i * 0.03, DISH + 0.002, -0.05 + sin(i * 2) * 0.03] }, 7); s.ball(0.045, 0.01, 0.02, '#c98436', { at: [-0.09, DISH + 0.004, -0.05], rot: [0, 1, 0] }, 9); s.tube(0.006, 0.003, 0.17, '#d9b070', { at: [0.13, DISH + 0.006, 0.08], rot: [PI / 2, 0, 0.5] }, 6); },
  canele: (s) => { for (let i = 0; i < 9; i++) s.box(0.022, 0.016, 0.018, i % 2 ? '#5a2a14' : '#7a3f1e', { at: [cos(i * 2.4) * 0.1, DISH, sin(i * 2.4) * 0.09], rot: [0, i, 0.3] }, 0.004); s.ball(0.03, 0.012, 0.022, '#f0cf80', { at: [0, DISH + 0.002, 0.02] }, 9); pool(s, '#a8601c', -0.05, -0.03, 0.028, DISH, 19); },
  starMousse: (s) => { smear(s, '#4a4aa8', -0.03, 0.01, 0.15, 0.2); smear(s, '#8a6fd8', 0.03, -0.05, 0.1, -0.5); for (const [x, z] of [[0.05, 0.06], [-0.09, -0.05], [0.0, 0.09], [0.1, -0.02], [-0.06, 0.09]] as const) for (const a of [0, 1.05, 2.1]) s.box(0.028, 0.006, 0.006, '#ffe066', { at: [x, DISH + 0.003, z], rot: [0, a, 0] }, 0); spoon(s, 0.12, 0.04, 0.9, '#4a4aa8'); },
  puffTower: (s) => { for (let i = 0; i < 6; i++) s.ball(0.026, 0.009, 0.02, i % 2 ? '#e0a552' : '#c98436', { at: [cos(i * 1.9) * 0.1, DISH + 0.004, sin(i * 1.9) * 0.09], rot: [0.3, i, 0] }, 8); for (let i = 0; i < 4; i++) s.tube(0.0025, 0.0025, 0.13, '#e8a43c', { at: [-0.05 + i * 0.035, DISH + 0.008, 0.06], rot: [PI / 2, 0, i * 0.8 - 1] }, 4); smear(s, '#fff0c0', 0, 0, 0.09, 0.8); },
};

const NAPKIN = '#fff8f2';
/** 用過的紙巾 */
const NAPKINS: ((s: Shape) => void)[] = [
  // 揉成一團
  (s) => { const roll = dice(5); for (let i = 0; i < 9; i++) s.box(0.075, 0.03, 0.06, i % 3 ? NAPKIN : '#ffe9e4', { at: [roll(-0.02, 0.02), 0.012 + roll(0, 0.024), roll(-0.02, 0.02)], rot: [roll(-0.8, 0.8), i * 0.7, roll(-0.8, 0.8)] }, 0.005); },
  // 對折的，印著口紅印
  (s) => { s.box(0.13, 0.006, 0.12, NAPKIN, { at: [0, 0.003, 0], rot: [0, 0.3, 0] }, 0).box(0.125, 0.005, 0.1, '#fffdfa', { at: [0.004, 0.009, -0.006], rot: [0.04, 0.38, 0] }, 0); for (const k of [-1, 1]) s.ball(0.018, 0.003, 0.009, '#ff6f8f', { at: [0.012 + k * 0.012, 0.016, -0.004], rot: [0, k * -0.35, 0] }, 8); s.ball(0.024, 0.003, 0.008, '#ff6f8f', { at: [0.012, 0.016, 0.012] }, 8); },
  // 擰成一條
  (s) => { for (let i = 0; i < 9; i++) s.box(0.026, 0.024, 0.026, i % 2 ? NAPKIN : '#f2e6de', { at: [-0.08 + i * 0.02, 0.004, sin(i * 0.8) * 0.014], rot: [i * 0.5, 0, 0] }, 0.004); s.box(0.05, 0.006, 0.06, NAPKIN, { at: [0.11, 0.008, 0.012], rot: [0.2, 0.3, 0.2] }, 0); },
  // 折成小船
  (s) => { for (const k of [-1, 1]) s.box(0.15, 0.045, 0.005, k > 0 ? NAPKIN : '#f2e6de', { at: [0, 0.004, k * 0.018], rot: [k * 0.42, 0, 0] }, 0); s.add(new THREE.ConeGeometry(0.045, 0.07, 4), '#fffdfa', { at: [0, 0.055, 0], scale: [1, 1, 0.35] }); },
  // 撕成小片
  (s) => { const roll = dice(9); for (let i = 0; i < 11; i++) s.box(roll(0.02, 0.045), 0.004, roll(0.016, 0.034), i % 3 ? NAPKIN : '#ffe9e4', { at: [roll(-0.08, 0.08), 0.002 + (i % 3) * 0.004, roll(-0.06, 0.06)], rot: [roll(-0.2, 0.2), i, roll(-0.2, 0.2)] }, 0); },
  // 折成愛心留在桌上
  (s) => { for (const k of [-1, 1]) s.tube(0.026, 0.026, 0.008, '#ffc4d2', { at: [k * 0.021, 0, -0.012] }, 14); s.box(0.06, 0.008, 0.06, '#ffc4d2', { at: [0, 0, 0.0], rot: [0, PI / 4, 0] }, 0).box(0.05, 0.004, 0.003, '#ff9fb4', { at: [0, 0.008, 0.002], rot: [0, PI / 4, 0] }, 0); },
];

const cache = new Map<string, THREE.BufferGeometry>();
function cached(key: string, draw: (s: Shape) => void): THREE.BufferGeometry {
  let geometry = cache.get(key);
  if (!geometry) {
    const s = new Shape();
    draw(s);
    cache.set(key, (geometry = s.geometry()));
    // 疊在一起的面已經分開了，併成一桌的時候不用再找一次
    geometry.userData.settled = true;
  }
  return geometry;
}
/** 這道餐點吃完的樣子；位置和餐點一樣 */
const messOf = (item: ItemId): THREE.BufferGeometry => cached(item, MESS[item]);

/** 客人還在吃的時候先做好，一次一道；回傳這次有沒有做 */
export function warmLitter(items: readonly ItemId[]): boolean {
  const cold = items.find((item) => !cache.has(item));
  if (cold) messOf(cold);
  return cold !== undefined;
}

/** 一桌吃完留下的全部：每個盤子旁邊的痕跡，加上一張紙巾，併成一塊；at 是盤子在桌上的哪裡 */
export function litter(plates: readonly { item: ItemId; at: THREE.Matrix4 }[], seed: number): THREE.BufferGeometry {
  const s = new Shape();
  for (const { item, at } of plates) s.take(messOf(item).clone().applyMatrix4(at));
  s.take(napkinOf(seed).clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, seed * 1.7, 0)), new THREE.Vector3(1, 1, 1))));
  return s.geometry();
}
const napkinOf = (seed: number): THREE.BufferGeometry => cached(`napkin${Math.abs(seed) % NAPKINS.length}`, NAPKINS[Math.abs(seed) % NAPKINS.length]!);
