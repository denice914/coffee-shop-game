// 第二批配件：14 頂跟著新服裝附贈的帽子，和 13 款單買的頭飾、眼鏡、背飾。原點和 accessories.ts 一樣。
import * as THREE from 'three';
import type { AccessoryId } from '../outfits.ts';
import { Shape, type Vec } from './shape.ts';
import { around, bow, flower, lathe, lean, plate, star, type Profile } from './tailor.ts';

type MoreId = Extract<
  AccessoryId,
  | 'beeHat' | 'penguinHat' | 'pirateHat' | 'strawHat' | 'bunCovers' | 'swanTiara' | 'helmet' | 'ballCap' | 'jokduri' | 'shellCrown' | 'pumpkinHat' | 'ninjaBand' | 'bellflower' | 'beanie'
  | 'sprout' | 'partyHat' | 'antlers' | 'topHat' | 'mushroomHat' | 'cloudHat' | 'starGlasses' | 'monocle' | 'goggles' | 'balloons' | 'turtleShell' | 'foxTail' | 'rocketPack'
>;

const WHITE = '#ffffff';
const GOLD = '#ffc53d';
const INK = '#33262c';
const O: Vec = [0, 0, 0];
const FLAT: Vec = [Math.PI / 2, 0, 0];
/** 蓋住頭頂的圓帽身 */
const DOME: Profile = [[0.264, -0.1], [0.262, -0.02], [0.212, 0.07], [0.12, 0.122], [0.001, 0.138]];
const band = (color: string): Shape => new Shape().ring(0.262, 0.014, color, { at: [0, -0.255, 0] }, Math.PI);

/** 圍著臉的側牆，前面留一個開口（open 是左右各開多少） */
const sideWall = (r: number, y0: number, y1: number, open: number): THREE.BufferGeometry => new THREE.LatheGeometry([new THREE.Vector2(r * 0.93, y0), new THREE.Vector2(r, (y0 + y1) / 2), new THREE.Vector2(r, y1)], 24, open, Math.PI * 2 - open * 2);

/** 眼鏡的鏡腳 */
const arms = (s: Shape, color: string): Shape => {
  for (const side of [-1, 1]) s.box(0.01, 0.012, 0.16, color, { at: [side * 0.19, 0.012, -0.08], rot: [0, side * -0.12, 0] }, 0.003);
  return s;
};

export const MORE: Record<MoreId, () => Shape> = {
  beeHat: () => {
    const dark = '#4a3226';
    const s = lathe(new Shape(), DOME, '#ffc928', 1, O);
    lathe(s, [[0.27, -0.108], [0.27, -0.06]], dark, 1, O);
    lathe(s, [[0.246, 0.018], [0.222, 0.06]], dark, 1, O);
    for (const side of [-1, 1]) {
      // 觸角前端捲起來
      s.tube(0.009, 0.012, 0.17, dark, { at: [side * 0.075, 0.09, 0.04], rot: [0.1, 0, side * -0.35] }, 8);
      s.ring(0.034, 0.01, dark, { at: [side * 0.168, 0.255, 0.057], rot: [0, 0, side > 0 ? -1.3 : 1.4] }, Math.PI * 1.35).ball(0.024, 0.024, 0.024, '#ffc928', { at: [side * 0.166, 0.222, 0.06] }, 9);
    }
    return s;
  },
  penguinHat: () => {
    const navy = '#3d5488';
    const s = lathe(new Shape(), [[0.29, -0.16], [0.302, -0.06], [0.268, 0.045], [0.16, 0.125], [0.001, 0.15]], navy, 1.02, [0, 0, -0.012]);
    for (const side of [-1, 1]) {
      s.ball(0.085, 0.07, 0.03, WHITE, { at: [side * 0.085, 0, 0.243], rot: [-0.32, side * 0.32, side * 0.2] }, 13);
      s.ball(0.02, 0.028, 0.012, INK, { at: [side * 0.088, 0.008, 0.272], rot: [-0.3, side * 0.3, 0] }, 9).ball(0.007, 0.009, 0.006, WHITE, { at: [side * 0.088 + 0.008, 0.02, 0.281] }, 6);
    }
    s.tube(0.004, 0.048, 0.1, '#ff9a2e', { at: [0, -0.035, 0.262], rot: [1.65, 0, 0], scale: [1.25, 1, 0.7] }, 12);
    for (let i = -1; i <= 1; i++) s.ball(0.014, 0.05, 0.014, navy, { at: [i * 0.022, 0.18, -0.02], rot: [-0.3, 0, i * -0.5] }, 8);
    return s;
  },
  pirateHat: () => {
    const black = '#2c2733';
    const s = lathe(new Shape(), [[0.21, -0.08], [0.19, 0.04], [0.12, 0.11], [0.001, 0.13]], black, 1, O);
    // 前後兩片翹起來的大帽簷
    const brim = Array.from({ length: 17 }, (_, i) => {
      const a = (i / 16) * Math.PI;
      return [Math.cos(a) * 0.4, -0.02 + Math.sin(a) * (0.2 + Math.sin(a) * 0.045)] as const;
    });
    for (const face of [1, -1]) {
      plate(s, brim, 0.022, black, [0, -0.085, face * 0.215 - 0.011], [face * -0.3, 0, 0]);
      for (let i = 0; i < 16; i++) {
        const [x, y] = brim[i]!;
        s.ball(0.02, 0.013, 0.015, GOLD, { at: [x, -0.085 + y * 0.955, face * (0.215 - y * 0.295)] }, 7);
      }
    }
    // 骷髏頭和交叉的骨頭
    for (const side of [-1, 1]) s.box(0.17, 0.022, 0.014, WHITE, { at: [0, -0.012, 0.226], rot: [-0.3, 0, side * 0.45] }, 0.006);
    s.ball(0.056, 0.05, 0.026, WHITE, { at: [0, 0.048, 0.208] }, 13).box(0.05, 0.03, 0.022, WHITE, { at: [0, -0.012, 0.228], rot: [-0.3, 0, 0] }, 0.008);
    for (const side of [-1, 1]) s.ball(0.014, 0.017, 0.009, INK, { at: [side * 0.022, 0.046, 0.232] }, 8);
    // 羽毛
    for (let i = 0; i < 6; i++) s.ball(0.03 - i * 0.002, 0.045, 0.012, i % 2 ? '#ff8a8f' : '#e0394a', { at: [0.24 + i * 0.03, 0.06 + i * 0.036, 0.06 - i * 0.03], rot: [0, 0, -0.8] }, 9);
    return s;
  },
  strawHat: () => {
    const straw = '#f3cf7e';
    const s = lathe(new Shape(), [[0.43, -0.115], [0.425, -0.1], [0.34, -0.085], [0.236, -0.085], [0.226, 0.03], [0.17, 0.095], [0.001, 0.11]], straw, 1, O);
    for (const r of [0.3, 0.355, 0.41]) s.ring(r, 0.005, '#d9ac55', { at: [0, -0.086 - (r - 0.3) * 0.12, 0], rot: FLAT });
    lathe(s, [[0.241, -0.082], [0.236, -0.03]], '#e2564a', 1, O);
    flower(s, [0.13, -0.045, 0.2], 0.045, '#fff8ea', [-0.1, 0.6, 0]);
    s.ball(0.034, 0.012, 0.018, '#4fae5c', { at: [0.18, -0.07, 0.17], rot: [0, 0.6, 0.4] }, 8);
    return s;
  },
  bunCovers: () => {
    const s = new Shape();
    for (const side of [-1, 1]) {
      const x = side * 0.2;
      s.ball(0.085, 0.082, 0.085, '#d8304a', { at: [x, -0.015, 0.02] }, 16).ring(0.066, 0.014, GOLD, { at: [x * 0.88, -0.07, 0.02], rot: [Math.PI / 2, side * -0.5, 0] });
      flower(s, [x, 0, 0.105], 0.034, '#ffd9e4');
      // 流蘇垂到臉旁邊
      s.tube(0.004, 0.004, 0.14, GOLD, { at: [side * 0.285, -0.19, 0.07] }, 5).ball(0.014, 0.014, 0.014, '#54c3a5', { at: [side * 0.285, -0.12, 0.07] }, 8).tube(0.012, 0.02, 0.07, '#d8304a', { at: [side * 0.285, -0.25, 0.07] }, 9);
    }
    return s;
  },
  swanTiara: () => {
    const s = new Shape().ring(0.255, 0.012, '#e6ecf6', { at: [0, -0.06, 0], rot: [Math.PI / 2 + 0.12, 0, 0] });
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) s.ball(0.022, 0.075 - i * 0.004, 0.012, i % 2 ? '#eaf3ff' : WHITE, { at: [side * (0.125 + i * 0.026), 0.015 - i * 0.02, 0.19 - i * 0.045], rot: [-0.25, side * i * 0.3, side * (-0.35 - i * 0.18)] }, 9);
    for (const [x, h] of [[0, 0.085], [-0.05, 0.06], [0.05, 0.06]] as const) s.tube(0.002, 0.02, h, '#d8e6ff', { at: [x, -0.03, 0.247 - Math.abs(x) * 0.25] }, 7).ball(0.014, 0.014, 0.014, x === 0 ? '#ff8fb8' : '#8fd8ff', { at: [x, -0.03 + h, 0.247 - Math.abs(x) * 0.25] }, 8);
    return s;
  },
  helmet: () => {
    const steel = '#b4c0d6';
    const s = lathe(new Shape(), [[0.292, -0.1], [0.288, 0], [0.225, 0.095], [0.12, 0.145], [0.001, 0.16]], steel, 1, O);
    // 臉的兩側和後面
    s.add(sideWall(0.292, -0.34, -0.09, 0.95), steel);
    s.ring(0.292, 0.012, GOLD, { at: [0, -0.1, 0], rot: FLAT });
    // 掀起來的面罩
    s.ball(0.2, 0.075, 0.1, '#8c9ab6', { at: [0, 0.02, 0.2], rot: [-0.5, 0, 0] }, 16);
    for (let i = -2; i <= 2; i++) s.box(0.01, 0.06, 0.01, '#5d677c', { at: [i * 0.045, -0.005, 0.293 - Math.abs(i) * 0.012], rot: [-0.45, i * 0.2, 0] }, 0.003);
    for (const side of [-1, 1]) s.ball(0.028, 0.028, 0.02, GOLD, { at: [side * 0.285, -0.07, 0.04], rot: [0, side * 1.57, 0] }, 10);
    // 紅色的羽飾，從頭頂往後彎
    for (let i = 0; i < 8; i++) s.ball(0.036, 0.062 - i * 0.002, 0.05, i % 2 ? '#ff6d7a' : '#d8344a', { at: [0, 0.2 + Math.sin(i * 0.42) * 0.09 - i * 0.012, 0.09 - i * 0.055], rot: [0.5 - i * 0.28, 0, 0] }, 10);
    return s;
  },
  ballCap: () => {
    const blue = '#2f6fd8';
    const s = lathe(new Shape(), [[0.268, -0.1], [0.268, -0.02], [0.22, 0.075], [0.12, 0.128], [0.001, 0.142]], blue, 1, O);
    s.ball(0.2, 0.018, 0.17, '#1f4fa8', { at: [0, -0.1, 0.27], rot: [0.12, 0, 0] }, 18).ball(0.02, 0.014, 0.02, WHITE, { at: [0, 0.145, 0] }, 8);
    for (let i = 0; i < 6; i++) s.box(0.006, 0.2, 0.006, '#1f4fa8', { at: [Math.sin(i * 1.047 + 0.52) * 0.272, -0.095, Math.cos(i * 1.047 + 0.52) * 0.272], rot: [-0.24 * Math.cos(i * 1.047 + 0.52), 0, 0.24 * Math.sin(i * 1.047 + 0.52)] }, 0);
    return star(s, [0, -0.005, 0.258], 0.052, WHITE, [-0.3, 0, 0]);
  },
  jokduri: () => {
    // 小小的六角帽，戴在頭頂前面
    const s = new Shape().tube(0.085, 0.066, 0.085, '#332b45', { at: [0, 0.0, 0.05] }, 6).tube(0.088, 0.088, 0.012, GOLD, { at: [0, 0.08, 0.05] }, 6).tube(0.069, 0.069, 0.012, GOLD, { at: [0, 0, 0.05] }, 6);
    s.ball(0.03, 0.022, 0.03, '#ff6d9a', { at: [0, 0.1, 0.05] }, 10).ball(0.013, 0.013, 0.013, WHITE, { at: [0, 0.126, 0.05] }, 8);
    around(6, (a, i) => s.ball(0.014, 0.014, 0.01, ['#ff7f9c', '#ffd45c', '#6fcf97'][i % 3]!, { at: [Math.sin(a) * 0.075, 0.045, 0.05 + Math.cos(a) * 0.075] }, 8));
    for (let i = 0; i < 4; i++) s.ball(0.009, 0.009, 0.009, WHITE, { at: [0, 0.0 - i * 0.02, 0.135 + i * 0.012] }, 6);
    // 兩邊的紅色長髮帶
    for (const side of [-1, 1]) s.box(0.045, 0.3, 0.012, '#d8304a', { at: [side * 0.27, -0.36, -0.03], rot: [0, side * 0.9, side * 0.1] }, 0.004).box(0.046, 0.03, 0.014, GOLD, { at: [side * 0.262, -0.33, -0.03], rot: [0, side * 0.9, side * 0.1] }, 0.003);
    return s;
  },
  shellCrown: () => {
    const s = band('#ffe3b0');
    // 頭頂一片大扇貝
    for (let i = -3; i <= 3; i++) s.ball(0.026, 0.095 - Math.abs(i) * 0.008, 0.022, i % 2 ? '#ffc6dc' : '#ff9ec4', { at: [Math.sin(i * 0.32) * 0.085, 0.045 + Math.cos(i * 0.32) * 0.05, 0.07], rot: [-0.15, 0, i * -0.32] }, 10);
    s.ball(0.022, 0.02, 0.022, WHITE, { at: [0, 0.015, 0.095] }, 9);
    star(s, [0.185, -0.055, 0.12], 0.062, '#ff9a5c', [-0.2, 0.7, 0.3]);
    s.ball(0.016, 0.016, 0.012, '#ffd2a8', { at: [0.194, -0.055, 0.136] }, 7);
    for (let i = 0; i < 9; i++) {
      const a = -1.15 + i * 0.29;
      if (Math.abs(a) > 0.35) s.ball(0.017, 0.017, 0.017, WHITE, { at: [Math.sin(a) * 0.272, Math.cos(a) * 0.272 - 0.255, 0.03] }, 8);
    }
    // 海草垂在另一邊
    for (let i = 0; i < 5; i++) s.ball(0.014, 0.034, 0.01, i % 2 ? '#2aa9a0' : '#5fd6c2', { at: [-0.265 - Math.sin(i * 1.4) * 0.012, -0.12 - i * 0.045, 0.06], rot: [0, 0, Math.cos(i * 1.4) * 0.5] }, 8);
    return s;
  },
  pumpkinHat: () => {
    const s = new Shape();
    around(10, (a, i) => s.ball(0.088, 0.115, 0.075, i % 2 ? '#ff9632' : '#f57d1f', { at: [Math.sin(a) * 0.16, -0.01, Math.cos(a) * 0.16], rot: [0, a, 0] }, 12));
    s.ball(0.17, 0.08, 0.17, '#ff9632', { at: [0, 0.03, 0] }, 14);
    s.tube(0.022, 0.036, 0.08, '#5a8f3c', { at: [0, 0.09, 0], rot: [0, 0, -0.15] }, 7).tube(0.02, 0.022, 0.06, '#5a8f3c', { at: [0.012, 0.162, 0], rot: [0, 0, -0.9] }, 7);
    plate(s, [[0, 0], [0.06, 0.04], [0.12, 0.02], [0.13, -0.04], [0.08, -0.07], [0.03, -0.05]], 0.012, '#4fae5c', [-0.05, 0.115, 0.04], [-1.1, 0, 2.6]);
    // 捲捲的藤
    for (let i = 0; i < 12; i++) s.ball(0.008, 0.008, 0.008, '#6cc474', { at: [0.07 + Math.cos(i * 0.75) * 0.03 + i * 0.006, 0.12 + Math.sin(i * 0.75) * 0.03, 0.06] }, 6);
    return s;
  },
  ninjaBand: () => {
    const red = '#e0394a';
    const s = lathe(new Shape(), [[0.281, -0.17], [0.286, -0.135], [0.28, -0.1]], red, 1, O);
    s.box(0.17, 0.062, 0.02, '#cfd6e4', { at: [0, -0.166, 0.276] }, 0.01);
    star(s, [0, -0.135, 0.288], 0.024, '#6d7690');
    for (const side of [-1, 1]) s.ball(0.008, 0.008, 0.006, '#6d7690', { at: [side * 0.07, -0.135, 0.29] }, 6);
    // 後面打結，兩條帶子飄起來
    s.ball(0.034, 0.034, 0.028, red, { at: [0, -0.135, -0.292] }, 10);
    for (const [side, len] of [[1, 5], [-1, 4]] as const) for (let i = 0; i < len; i++) s.box(0.055, 0.042, 0.01, i % 2 ? '#c92c40' : red, { at: [side * (0.04 + i * 0.045), -0.165 - i * 0.022, -0.305 - i * 0.012], rot: [0, side * 0.2, side * (-0.5 + Math.sin(i) * 0.25)] }, 0.003);
    return s;
  },
  bellflower: () => {
    const s = lathe(new Shape(), [[0.3, -0.13], [0.265, -0.06], [0.245, 0.02], [0.18, 0.12], [0.07, 0.19], [0.001, 0.2]], '#b98cff', 1, O);
    // 帽簷是往外翹的花瓣尖
    around(7, (a) => s.ball(0.095, 0.02, 0.085, '#d3b4ff', { at: [Math.sin(a) * 0.3, -0.135, Math.cos(a) * 0.3], rot: [0.35, a, 0] }, 12));
    around(7, (a) => s.box(0.008, 0.15, 0.008, '#a274ec', { at: [Math.sin(a + 0.45) * 0.272, -0.09, Math.cos(a + 0.45) * 0.272], rot: [-0.18 * Math.cos(a + 0.45), 0, 0.18 * Math.sin(a + 0.45)] }, 0));
    around(5, (a) => s.ball(0.03, 0.014, 0.07, '#6cc46a', { at: [Math.sin(a) * 0.055, 0.185, Math.cos(a) * 0.055], rot: [0.5, a, 0] }, 8));
    for (let i = 0; i < 6; i++) s.ball(0.014, 0.02, 0.014, '#6cc46a', { at: [Math.sin(i * 0.5) * 0.05, 0.2 + i * 0.024 - i * i * 0.0016, 0] }, 8);
    return s.ball(0.02, 0.026, 0.02, '#e8fbff', { at: [0.05, 0.27, 0] }, 9);
  },
  beanie: () => {
    const wool = '#ff8f6b';
    const cream = '#fff1dc';
    const s = lathe(new Shape(), DOME, wool, 1, O);
    around(16, (a) => s.ball(0.026, 0.095, 0.014, '#ff7a55', { at: [Math.sin(a) * 0.226, 0.03, Math.cos(a) * 0.226], rot: lean(a, -0.72) }, 8));
    around(20, (a) => s.ball(0.036, 0.046, 0.026, cream, { at: [Math.sin(a) * 0.272, -0.095, Math.cos(a) * 0.272], rot: [0, a, 0] }, 8));
    // 大毛球
    s.ball(0.075, 0.075, 0.075, cream, { at: [0, 0.19, 0] }, 12);
    for (let i = 0; i < 14; i++) s.ball(0.03, 0.03, 0.03, i % 2 ? WHITE : cream, { at: [Math.sin(i * 2.4) * 0.058, 0.19 + Math.cos(i * 1.7) * 0.055, Math.cos(i * 2.4) * 0.058] }, 6);
    // 護耳和辮子
    for (const side of [-1, 1]) {
      s.ball(0.03, 0.085, 0.07, wool, { at: [side * 0.285, -0.18, 0.02] }, 11);
      for (let i = 0; i < 4; i++) s.ball(0.019, 0.026, 0.019, i % 2 ? cream : wool, { at: [side * 0.292, -0.275 - i * 0.034, 0.03] }, 8);
      s.ball(0.028, 0.028, 0.028, cream, { at: [side * 0.292, -0.42, 0.03] }, 9);
    }
    return s;
  },

  // ---------- 單買的頭飾 ----------
  sprout: () => {
    const s = new Shape().tube(0.011, 0.015, 0.11, '#6cc46a', { at: [0, -0.01, 0] }, 8);
    for (const side of [-1, 1]) s.ball(0.075, 0.016, 0.042, side > 0 ? '#7ddb73' : '#5fbf5c', { at: [side * 0.068, 0.118, 0], rot: [0, 0, side * 0.45] }, 12).ball(0.05, 0.006, 0.005, '#d6f7c9', { at: [side * 0.068, 0.133, 0], rot: [0, 0, side * 0.45] }, 7);
    return s;
  },
  partyHat: () => {
    const rot: Vec = [0, 0, -0.16];
    const s = new Shape();
    const colors = ['#ff6f91', '#ffd45c', '#5fc9f0', '#8fd96a', '#b98cff'];
    // 一圈一圈的彩色圓錐
    for (let i = 0; i < 5; i++) {
      const cone = new Shape().tube(0.115 * (1 - (i + 1) / 5) + 0.004, 0.115 * (1 - i / 5) + 0.004, 0.062, colors[i]!, { at: [0, i * 0.062, 0] }, 20);
      s.put(cone, { at: [0.02, -0.03, 0.03], rot });
    }
    for (let i = 0; i < 9; i++) s.ball(0.02, 0.02, 0.02, i % 2 ? WHITE : '#ffe27a', { at: [0.07 + Math.sin(i * 2.4) * 0.024, 0.285 + Math.cos(i * 1.9) * 0.022, 0.03 + Math.cos(i * 2.4) * 0.024] }, 7);
    around(14, (a) => s.ball(0.02, 0.014, 0.02, WHITE, { at: [0.02 + Math.sin(a) * 0.12, -0.03 - Math.sin(a) * 0.019, 0.03 + Math.cos(a) * 0.12] }, 7));
    return s;
  },
  antlers: () => {
    const wood = '#9a6a3c';
    const s = band('#7a4a2a');
    for (const side of [-1, 1]) {
      s.tube(0.014, 0.02, 0.15, wood, { at: [side * 0.11, -0.01, 0], rot: [0, 0, side * -0.45] }, 8).tube(0.01, 0.014, 0.12, wood, { at: [side * 0.172, 0.12, 0], rot: [0, 0, side * 0.15] }, 8);
      s.tube(0.009, 0.013, 0.09, wood, { at: [side * 0.145, 0.06, 0], rot: [0, 0, side * -1.2] }, 8).tube(0.008, 0.011, 0.075, wood, { at: [side * 0.168, 0.15, 0], rot: [0, 0, side * -0.95] }, 8);
      s.ball(0.05, 0.035, 0.02, wood, { at: [side * 0.24, -0.08, 0.02], rot: [0, 0, side * 0.35] }, 10).ball(0.03, 0.02, 0.012, '#ffd9b8', { at: [side * 0.24, -0.08, 0.034], rot: [0, 0, side * 0.35] }, 8);
      s.ball(0.045, 0.012, 0.024, '#3fae4c', { at: [side * 0.045, 0.018, 0.035], rot: [0, side * 0.3, side * 0.35] }, 8);
    }
    for (const [x, y] of [[-0.014, 0.022], [0.014, 0.022], [0, 0.044]] as const) s.ball(0.018, 0.018, 0.018, '#e0394a', { at: [x, y, 0.045] }, 8);
    return s;
  },
  topHat: () => {
    const rot: Vec = [0.05, 0, -0.32];
    const hat = new Shape().tube(0.15, 0.15, 0.012, '#3b3350', {}, 24).tube(0.098, 0.082, 0.13, '#3b3350', { at: [0, 0.01, 0] }, 22).tube(0.086, 0.084, 0.034, '#ff6f91', { at: [0, 0.012, 0] }, 22);
    // 玫瑰和小紗網
    for (let i = 0; i < 7; i++) hat.ball(0.03 - i * 0.002, 0.026, 0.014, i % 2 ? '#ff4f6d' : '#ff8096', { at: [0.05 + Math.sin(i * 0.95) * 0.02, 0.04 + Math.cos(i * 0.95) * 0.02, 0.086 + i * 0.004], rot: [0, 0.4, i * 0.9] }, 8);
    for (const side of [-1, 1]) hat.ball(0.034, 0.013, 0.012, '#4fae5c', { at: [0.05 + side * 0.044, 0.022, 0.082], rot: [0, 0.4, side * 0.5] }, 8);
    return new Shape().put(hat, { at: [0.12, -0.02, 0.05], rot });
  },
  mushroomHat: () => {
    const red = '#ef4a4a';
    const s = lathe(new Shape(), [[0.25, -0.1], [0.36, -0.1], [0.395, -0.055], [0.36, 0.05], [0.24, 0.145], [0.1, 0.19], [0.001, 0.2]], red, 1, O);
    lathe(s, [[0.24, -0.115], [0.372, -0.1]], '#fff0dc', 1, O);
    for (const [a, r, y, size] of [[0.3, 0.315, 0.085, 0.056], [1.5, 0.33, 0.07, 0.045], [2.7, 0.31, 0.09, 0.055], [3.9, 0.33, 0.07, 0.045], [5.2, 0.32, 0.08, 0.05], [0.95, 0.18, 0.165, 0.042], [3.2, 0.17, 0.17, 0.045], [5.0, 0.16, 0.172, 0.036]] as const)
      s.ball(size, size * 0.45, size, WHITE, { at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [Math.cos(a) * (r > 0.25 ? 0.95 : 0.35), 0, -Math.sin(a) * (r > 0.25 ? 0.95 : 0.35)] }, 11);
    return s;
  },
  cloudHat: () => {
    const s = new Shape();
    // 彩虹架在兩朵雲中間
    ['#ff7f8f', '#ffc061', '#ffe97a', '#8fdc8a', '#7cc7f5'].forEach((color, i) => s.ring(0.2 - i * 0.021, 0.0115, color, { at: [0, 0.03, 0] }, Math.PI));
    for (const side of [-1, 1]) for (const [x, y, r] of [[0, 0, 0.062], [0.055, -0.012, 0.045], [-0.055, -0.012, 0.045], [0.02, 0.038, 0.042]] as const) s.ball(r * 1.15, r, r, WHITE, { at: [side * 0.165 + x, 0.035 + y, 0.012] }, 11);
    return s;
  },

  // ---------- 眼鏡 ----------
  starGlasses: () => {
    const s = arms(new Shape().box(0.05, 0.012, 0.012, '#ffb400', { at: [0, 0.012, 0.008] }, 0.004), '#ffb400');
    for (const side of [-1, 1]) {
      star(s, [side * 0.107, -0.004, -0.004], 0.088, '#ffcf33', [0, side * 0.2, 0]);
      star(s, [side * 0.107, -0.004, 0.006], 0.06, '#7a4fd0', [0, side * 0.2, 0]);
      s.ball(0.01, 0.007, 0.003, WHITE, { at: [side * 0.107 - 0.018, 0.016, 0.024] }, 6);
    }
    return s;
  },
  monocle: () => {
    // 只有一邊，垂著金鍊子
    const s = new Shape().ring(0.074, 0.011, GOLD, { at: [0.105, 0, 0.002], rot: [0, 0.2, 0] }).ball(0.012, 0.012, 0.01, GOLD, { at: [0.182, -0.012, -0.008] }, 8);
    for (let i = 0; i < 11; i++) s.ball(0.0075, 0.0075, 0.0075, i % 2 ? '#ffe08a' : GOLD, { at: [0.186 + Math.sin(i * 0.3) * 0.022, -0.03 - i * 0.02, -0.012 - i * 0.004] }, 6);
    return s.box(0.034, 0.008, 0.005, WHITE, { at: [0.088, 0.03, 0.008], rot: [0, 0.2, 0.6] }, 0.002);
  },
  goggles: () => {
    const strap = '#7a4a2a';
    const s = new Shape().box(0.05, 0.03, 0.03, strap, { at: [0, -0.012, 0.005] }, 0.01);
    for (const side of [-1, 1]) {
      const rot: Vec = [Math.PI / 2, 0, side * -0.22];
      s.tube(0.088, 0.096, 0.045, '#b8803e', { at: [side * 0.108, 0, -0.022], rot }, 20).tube(0.07, 0.07, 0.05, '#8fe0ff', { at: [side * 0.108, 0, -0.022], rot }, 18);
      s.ball(0.022, 0.012, 0.004, WHITE, { at: [side * 0.108 - 0.02, 0.03, 0.03], rot: [0, 0, 0.5] }, 7);
      s.box(0.022, 0.055, 0.2, strap, { at: [side * 0.212, -0.026, -0.11], rot: [0, side * -0.16, 0] }, 0.006);
    }
    return s;
  },

  // ---------- 背飾 ----------
  balloons: () => {
    const s = new Shape().ball(0.02, 0.02, 0.02, '#ff8fb8', { at: [0, 0, 0] }, 8);
    for (const [x, y, z, color, r] of [[-0.35, 0.66, -0.2, '#ff6f91', 0.115], [0.36, 0.74, -0.2, '#5fc9f0', 0.12], [0.02, 0.92, -0.24, '#ffd45c', 0.125]] as const) {
      s.ball(r, r * 1.18, r, color, { at: [x, y, z] }, 16).tube(0.004, 0.018, 0.024, color, { at: [x, y - r * 1.18 - 0.018, z] }, 8).ball(0.022, 0.034, 0.01, WHITE, { at: [x - r * 0.4, y + r * 0.45, z + r * 0.78], rot: [0, 0, 0.5] }, 7);
      // 綁在一起的線
      const end = [x, y - r * 1.18, z] as const;
      const len = Math.hypot(...end);
      s.tube(0.004, 0.004, len, '#fff4e6', { at: [0, 0, 0], rot: [Math.asin(end[2] / len) , 0, Math.asin(-x / len)] }, 5);
    }
    return bow(s, [0, 0.01, -0.02], 0.05, '#ff6f91');
  },
  turtleShell: () => {
    const s = new Shape().ball(0.19, 0.215, 0.1, '#4fae5c', { at: [0, -0.04, -0.04] }, 20).ball(0.205, 0.23, 0.045, '#ffe3a0', { at: [0, -0.04, -0.02] }, 20);
    // 一塊一塊的六角龜甲
    for (const [x, y] of [[0, -0.04], [0, 0.08], [0, -0.16], [0.095, 0.02], [-0.095, 0.02], [0.095, -0.1], [-0.095, -0.1]] as const) {
      const k = Math.sqrt(Math.max(0, 1 - (x / 0.19) ** 2 - ((y + 0.04) / 0.215) ** 2));
      s.tube(0.042, 0.05, 0.022, '#3a8f4a', { at: [x, y, -0.03 - 0.1 * k], rot: [-Math.PI / 2 + (y + 0.04) * 1.6, 0, x * 2.2] }, 6);
    }
    for (const side of [-1, 1]) s.box(0.026, 0.2, 0.014, '#a0703c', { at: [side * 0.08, -0.1, 0.262], rot: [-0.06, 0, 0] }, 0.006);
    return s;
  },
  foxTail: () => {
    const s = new Shape();
    // 從腰後面甩到旁邊再往上翹的大尾巴，尾尖是白的
    for (let i = 0; i < 12; i++) {
      const k = i / 11;
      const r = 0.035 + Math.sin(Math.min(1, k * 1.05) * Math.PI) ** 0.8 * 0.075;
      s.ball(r, r, r, i > 8 ? '#fff6ea' : '#f58a38', { at: [k * 0.4 - Math.max(0, k - 0.75) * 0.3, -0.27 - Math.sin(k * Math.PI) * 0.09 + k * k * 0.27, -0.06 - Math.sin(k * 2.6) * 0.13] }, 13);
    }
    return s.tube(0.003, 0.04, 0.09, '#fff6ea', { at: [0.325, 0.02, -0.13], rot: [0, 0, 0.35] }, 10);
  },
  rocketPack: () => {
    const s = new Shape().box(0.1, 0.16, 0.05, '#8b96ab', { at: [0, -0.12, -0.03] }, 0.015);
    for (const side of [-1, 1]) {
      const x = side * 0.085;
      s.tube(0.062, 0.062, 0.2, '#eef2fa', { at: [x, -0.13, -0.08] }, 16).ball(0.062, 0.075, 0.062, '#ff5a5f', { at: [x, 0.07, -0.08] }, 14).tube(0.063, 0.063, 0.022, '#5fc9f0', { at: [x, -0.05, -0.08] }, 16);
      s.tube(0.035, 0.055, 0.045, '#5d677c', { at: [x, -0.175, -0.08] }, 12);
      // 火焰
      s.tube(0.04, 0.002, 0.12, '#ff9a2e', { at: [x, -0.295, -0.08] }, 10).tube(0.022, 0.002, 0.085, '#ffe97a', { at: [x, -0.258, -0.078], scale: [1, 1, 1.9] }, 8);
      plate(s, [[0, 0], [side * 0.075, -0.05], [side * 0.075, -0.11], [0, -0.07]], 0.014, '#ff5a5f', [x + side * 0.055, -0.04, -0.087]);
      s.box(0.026, 0.2, 0.014, '#5d677c', { at: [side * 0.08, -0.1, 0.262], rot: [-0.06, 0, 0] }, 0.006);
    }
    return star(s, [0, -0.03, -0.062], 0.034, GOLD, [0, Math.PI, 0]);
  },
};
