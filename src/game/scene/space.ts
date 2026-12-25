// 第十二套家具：太空站。太空艙、土星環、飛碟、火箭、外星植物、機器狗和登月小艇，每件外形都不同。
import * as THREE from 'three';
import type { SpaceKind } from '../furniture.ts';
import { GOLD, WHITE, crescent, disc, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { spin, turntable } from './stirring.ts';

const NAVY = '#26305e';
const SILVER = '#d5dbe6';
const STEEL = '#8a94a8';
const ORANGE = '#ff8a3d';
const CYAN = '#5ee0ff';
const LIME = '#8ef06a';
const VIOLET = '#9b6bff';
const DARK = '#1c2040';
const GLASS = '#cfefff';

// ---------- 座位 ----------

const POD_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'pedestal', arm: 'roll' },
  rug: [NAVY, VIOLET], frame: SILVER, cushion: ORANGE, arm: WHITE, top: WHITE, edge: SILVER, leg: STEEL, stool: ORANGE,
  back(s) {
    // 白色蛋形太空艙把沙發包起來，頂上一圈藍色舷窗
    s.ball(0.42, 0.9, 0.95, WHITE, { at: [-0.32, 0.75, 0] }, 22);
    s.ball(0.3, 0.7, 0.8, ORANGE, { at: [-0.16, 0.78, 0] }, 18);
    for (const z of [-0.45, 0, 0.45]) s.tube(0.09, 0.09, 0.05, CYAN, { at: [-0.55, 1.35, z], rot: [0, 0, Math.PI / 2] }, 14).ring(0.09, 0.02, SILVER, { at: [-0.62, 1.35, z], rot: [0, Math.PI / 2, 0] });
  },
  center: () => new Shape().ball(0.06, 0.06, 0.06, CYAN, { at: [0, 0.06, 0] }, 12).ring(0.09, 0.01, SILVER, { at: [0, 0.06, 0], rot: [1.2, 0, 0] }),
};

const SATURN_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'oval', stool: 'round', arm: 'balls' },
  rug: [VIOLET, NAVY], frame: NAVY, cushion: '#ffd27a', arm: VIOLET, top: SILVER, edge: VIOLET, leg: SILVER, stool: VIOLET,
  back(s) {
    // 半顆土星當靠背：有條紋的球，外面套著一圈斜斜的光環
    s.ball(0.25, 0.7, 0.7, '#f2c46d', { at: [-0.42, 0.9, 0] }, 20);
    for (const y of [0.7, 0.95, 1.2]) s.ball(0.26, 0.05, 0.6, '#e09a4f', { at: [-0.42, y, 0] }, 16);
    s.ring(0.95, 0.05, '#ffe3b0', { at: [-0.4, 0.95, 0], rot: [0, Math.PI / 2, 0.35] });
    s.ring(0.82, 0.03, '#d8b0ff', { at: [-0.4, 0.95, 0], rot: [0, Math.PI / 2, 0.35] });
  },
  center: () => {
    const c = new Shape().ball(0.05, 0.05, 0.05, '#f2c46d', { at: [0, 0.07, 0] }, 12);
    c.ring(0.08, 0.008, '#ffe3b0', { at: [0, 0.07, 0], rot: [1.3, 0, 0] });
    return c;
  },
};

const ASTRO_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [STEEL, NAVY], top: SILVER, edge: NAVY, leg: STEEL,
  chair(s) {
    // 太空人造型椅：背上是大大的頭盔，扶手是鼓鼓的太空衣
    s.box(0.55, 0.3, 0.6, WHITE, { at: [0, 0.15, 0] }, 0.12);
    for (const z of [-0.3, 0.3]) s.ball(0.12, 0.16, 0.1, WHITE, { at: [0.05, 0.5, z] }, 10);
    s.box(0.2, 0.55, 0.55, WHITE, { at: [-0.25, 0.42, 0] }, 0.1).box(0.04, 0.2, 0.3, '#ff5d5d', { at: [-0.14, 0.6, 0] }, 0.03);
    s.ball(0.32, 0.3, 0.32, WHITE, { at: [-0.25, 1.22, 0] }, 18);
    s.ball(0.2, 0.18, 0.24, '#2b3a7a', { at: [-0.06, 1.22, 0] }, 14);
    s.ball(0.06, 0.04, 0.08, CYAN, { at: [0.02, 1.28, 0.05] }, 8);
    for (const [x, z] of [[-0.2, -0.22], [0.2, -0.22], [-0.2, 0.22], [0.2, 0.22]] as const) s.tube(0.04, 0.05, 0.16, STEEL, { at: [x, 0, z] }, 8);
  },
  center: () => new Shape().tube(0.03, 0.03, 0.16, SILVER, {}, 8).tube(0.001, 0.035, 0.06, '#ff5d5d', { at: [0, 0.16, 0] }, 8),
};

const UFO_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [DARK, LIME], top: SILVER, edge: SILVER, leg: STEEL,
  chair(s) {
    // 白色鬱金香椅：一根細腳撐著圓圓的殼
    s.tube(0.25, 0.28, 0.03, WHITE, {}, 20).tube(0.04, 0.04, 0.3, WHITE, { at: [0, 0.03, 0] }, 10);
    s.add(lathe([[0.04, 0.3], [0.22, 0.36], [0.3, 0.5], [0.33, 0.8], [0.3, 0.95]], Math.PI * 0.75, Math.PI * 1.5), WHITE, { at: [0, 0, 0] });
    s.tube(0.25, 0.24, 0.08, LIME, { at: [0.02, 0.4, 0] }, 18);
  },
  table(s) {
    // 飛碟桌：銀色碟子、底下一圈發光小燈，頂上玻璃罩
    s.tube(0.08, 0.3, 0.12, STEEL, {}, 18).tube(0.05, 0.05, 0.45, STEEL, { at: [0, 0.1, 0] }, 10);
    s.ball(0.62, 0.08, 0.68, SILVER, { at: [0, 0.6, 0] }, 24);
    ring(10, (a) => s.ball(0.04, 0.03, 0.04, LIME, { at: [Math.cos(a) * 0.5, 0.55, Math.sin(a) * 0.55] }, 6));
    s.tube(0.55, 0.6, 0.06, '#e8edf5', { at: [0, 0.62, 0], scale: [1, 1, 1.1] }, 24);
  },
  center: () => new Shape().ball(0.07, 0.07, 0.07, GLASS, { at: [0, 0.05, 0] }, 12).ball(0.03, 0.04, 0.03, LIME, { at: [0, 0.04, 0] }, 8),
};

/** 繞著 y 軸轉出來的形狀；points 是 [半徑, 高度] */
const lathe = (points: [number, number][], from = 0, length = Math.PI * 2) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 24, from, length);

// ---------- 全部 20 件 ----------

export const SPACE_MODELS: Record<SpaceKind, Build> = {
  podSeat: (s) => seatSet(s, POD_SEAT),
  saturnSeat: (s) => seatSet(s, SATURN_SEAT),
  astroDining: (s) => diningSet(s, ASTRO_DINING),
  ufoDining: (s) => diningSet(s, UFO_DINING),

  craterRug(s) {
    // 灰灰的月球表面，一個個坑洞，旁邊插著小旗子
    disc(s, 1.05, 1.0, '#b9bcc6', 0, 0, 0.02);
    for (const [x, z, r] of [[-0.4, -0.3, 0.28], [0.35, 0.2, 0.22], [-0.1, 0.45, 0.16], [0.45, -0.45, 0.13], [-0.55, 0.3, 0.11]] as const) {
      disc(s, r, r, '#9a9eab', x, z, 0.026);
      disc(s, r * 0.75, r * 0.75, '#c9ccd4', x, z, 0.03);
    }
    s.tube(0.008, 0.008, 0.3, SILVER, { at: [0.1, 0.02, -0.1] }, 4).box(0.14, 0.09, 0.01, '#ff5d5d', { at: [0.17, 0.24, -0.1] }, 0);
  },
  galaxyRug(s) {
    // 深藍底上一個漩渦星系，旋臂是一顆顆小星點
    s.box(2.3, 0.02, 1.7, DARK, {}, 0.02);
    disc(s, 0.2, 0.15, '#ffe9b0', 0, 0, 0.026);
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < 16; i++) {
        const a = arm * Math.PI + i * 0.35;
        const r = 0.18 + i * 0.045;
        disc(s, 0.05 - i * 0.002, 0.04 - i * 0.002, [VIOLET, CYAN, '#ffb0e0'][i % 3]!, Math.cos(a) * r * 1.3, Math.sin(a) * r, 0.026);
      }
    }
    for (const [x, z] of [[-0.95, -0.6], [0.9, 0.55], [0.8, -0.65], [-0.85, 0.6]] as const) s.put(star(0.06, 0.01, GOLD), { at: [x, 0.03, z], rot: [-Math.PI / 2, 0, 0] });
  },

  alienPlant(s, glow) {
    // 紫色石頭盆裡長出彎彎的觸手，尖端是發光的小球
    s.ball(0.32, 0.22, 0.3, '#6a5a8a', { at: [0, 0.18, 0] }, 12).tube(0.26, 0.26, 0.04, '#3a2a5a', { at: [0, 0.34, 0] }, 14);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const h = 0.55 + (i % 3) * 0.18;
      let [x, y, z] = [Math.cos(a) * 0.08, 0.36, Math.sin(a) * 0.08];
      for (let k = 0; k < 5; k++) {
        const nx = x + Math.cos(a) * 0.05 * k * 0.5;
        const nz = z + Math.sin(a) * 0.05 * k * 0.5;
        s.ball(0.045 - k * 0.004, h / 8, 0.045 - k * 0.004, '#4fbf8a', { at: [nx, y + h / 10, nz] }, 7);
        [x, y, z] = [nx, y + h / 5, nz];
      }
      glow.ball(0.06, 0.06, 0.06, WHITE, { at: [x, y + 0.03, z] }, 10);
    }
  },
  domePlant(s) {
    // 金屬底座上的玻璃罩，裡面一株小樹和發亮的蘑菇
    s.tube(0.3, 0.34, 0.2, STEEL, {}, 18).tube(0.32, 0.32, 0.04, SILVER, { at: [0, 0.2, 0] }, 18);
    for (const a of [0.3, 2.4, 4.4]) s.box(0.06, 0.08, 0.02, CYAN, { at: [Math.cos(a) * 0.32, 0.06, Math.sin(a) * 0.32], rot: [0, -a + Math.PI / 2, 0] }, 0.01);
    s.tube(0.03, 0.04, 0.35, '#8a5a3a', { at: [0, 0.24, 0] }, 6).ball(0.16, 0.13, 0.16, '#5dbb63', { at: [0, 0.65, 0] }, 12);
    for (const [x, z] of [[0.15, 0.1], [-0.13, 0.08]] as const) s.tube(0.015, 0.015, 0.08, WHITE, { at: [x, 0.24, z] }, 5).ball(0.05, 0.03, 0.05, '#ff7fd1', { at: [x, 0.33, z] }, 8);
    s.ball(0.29, 0.42, 0.29, GLASS, { at: [0, 0.6, 0] }, 16);
    s.ball(0.05, 0.05, 0.05, SILVER, { at: [0, 1.04, 0] }, 8);
  },

  rocketLamp(s, glow) {
    // 站在三片尾翼上的火箭，圓窗透出光，尾巴噴著發光的火焰
    for (let i = 0; i < 3; i++) s.box(0.04, 0.45, 0.25, '#ff5d5d', { at: [Math.cos((i * Math.PI * 2) / 3) * 0.17, 0.12, Math.sin((i * Math.PI * 2) / 3) * 0.17], rot: [0, -(i * Math.PI * 2) / 3, 0] }, 0.02);
    s.tube(0.18, 0.15, 0.25, STEEL, { at: [0, 0.2, 0] }, 16).tube(0.2, 0.18, 1.1, WHITE, { at: [0, 0.45, 0] }, 18);
    s.tube(0.001, 0.2, 0.4, '#ff5d5d', { at: [0, 1.55, 0] }, 18).ball(0.04, 0.04, 0.04, '#ff5d5d', { at: [0, 1.96, 0] }, 6);
    for (const y of [0.85, 1.2]) {
      s.ring(0.08, 0.02, SILVER, { at: [0, y, 0.19] });
      glow.tube(0.07, 0.07, 0.02, WHITE, { at: [0, y, 0.19], rot: [Math.PI / 2, 0, 0] }, 12);
    }
    glow.tube(0.12, 0.001, 0.2, WHITE, { at: [0, 0.0, 0] }, 12);
  },
  orbitLamp(s, glow) {
    // 中間一顆發光的太陽，外面三圈斜斜的軌道上各有一顆行星
    s.tube(0.25, 0.3, 0.06, NAVY, {}, 18).tube(0.025, 0.025, 1.1, SILVER, { at: [0, 0.06, 0] }, 8);
    glow.ball(0.17, 0.17, 0.17, WHITE, { at: [0, 1.4, 0] }, 16);
    [[0.3, 0.2, CYAN], [0.42, -0.5, '#ff7a7a'], [0.55, 0.9, LIME]].forEach(([r, tilt, c], i) => {
      const size = 0.05 + i * 0.01;
      const planet = new Shape().ball(size, size, size, c as string, { at: [Math.cos(i * 2.1) * (r as number), Math.sin(i * 2.1) * (r as number), 0] }, 10);
      s.put(planet.stirAll(spin([0, 0, 0], 1.3 - i * 0.35)), { at: [0, 1.4, 0], rot: [Math.PI / 2 + (tilt as number) * 0.3, tilt as number, 0] });
      s.ring(r as number, 0.01, SILVER, { at: [0, 1.4, 0], rot: [Math.PI / 2 + (tilt as number) * 0.3, tilt as number, 0] });
    });
  },

  supplyShelf(s, glow, deco) {
    // 圓角補給艙：三層格子、側邊一排指示燈，頂上有把手
    s.box(1.3, 0.1, 0.55, SILVER, { at: [0, 0, -0.03] }, 0.04);
    s.box(1.3, 0.12, 0.55, SILVER, { at: [0, 1.72, -0.03] }, 0.05);
    s.box(1.2, 1.8, 0.05, STEEL, { at: [0, 0, -0.28] }, 0.02);
    for (const y of [0.12, 0.62, 1.12]) s.box(1.1, 0.04, 0.48, NAVY, { at: [0, y - 0.04, 0] }, 0.01);
    for (const x of [-0.6, 0.6]) s.box(0.1, 1.7, 0.56, WHITE, { at: [x, 0.05, -0.03] }, 0.04);
    for (let i = 0; i < 5; i++) glow.ball(0.025, 0.025, 0.02, WHITE, { at: [0.6, 0.4 + i * 0.25, 0.26] }, 6);
    s.tube(0.03, 0.03, 0.5, STEEL, { at: [-0.25, 1.85, 0], rot: [0, 0, Math.PI / 2] }, 8);
    deco.box(0.3, 0.25, 0.25, ORANGE, { at: [-0.2, 0.12, 0] }, 0.04).box(0.25, 0.3, 0.25, CYAN, { at: [0.25, 0.62, 0] }, 0.04).tube(0.1, 0.1, 0.25, LIME, { at: [0, 1.12, 0] }, 12);
  },
  consoleShelf(s, glow, deco) {
    // 斜斜的控制台：上面一排螢幕和彩色按鈕，台面放商品
    s.box(1.4, 0.7, 0.6, NAVY, {}, 0.06);
    s.box(1.42, 0.05, 0.64, SILVER, { at: [0, 0.7, 0] }, 0.02);
    s.box(1.4, 0.5, 0.15, NAVY, { at: [0, 0.75, -0.25], rot: [-0.3, 0, 0] }, 0.04);
    for (const x of [-0.45, 0, 0.45]) glow.box(0.36, 0.3, 0.02, WHITE, { at: [x, 0.85, -0.19], rot: [-0.3, 0, 0] }, 0.02);
    [ORANGE, LIME, CYAN, '#ff5d5d', VIOLET, ORANGE].forEach((c, i) => s.tube(0.03, 0.03, 0.03, c, { at: [-0.5 + i * 0.2, 0.5, 0.31], rot: [Math.PI / 2, 0, 0] }, 10));
    deco.ball(0.08, 0.08, 0.08, CYAN, { at: [-0.3, 0.83, 0.1] }, 10).box(0.2, 0.1, 0.15, ORANGE, { at: [0.3, 0.75, 0.1] }, 0.03);
  },

  robotDog(s) {
    // 方方的鐵皮機器狗：天線尾巴、圓眼睛和彈簧腿
    s.box(0.5, 0.22, 0.3, SILVER, { at: [0, 0.3, 0] }, 0.06);
    for (const [x, z] of [[-0.17, -0.1], [-0.17, 0.1], [0.17, -0.1], [0.17, 0.1]] as const) {
      for (let k = 0; k < 4; k++) s.ring(0.04, 0.012, STEEL, { at: [x, 0.06 + k * 0.06, z], rot: [Math.PI / 2, 0, 0] });
      s.ball(0.05, 0.03, 0.06, NAVY, { at: [x, 0.03, z] }, 8);
    }
    s.box(0.28, 0.24, 0.26, WHITE, { at: [0.33, 0.45, 0] }, 0.06);
    for (const z of [-0.07, 0.07]) s.tube(0.04, 0.04, 0.03, CYAN, { at: [0.48, 0.6, z], rot: [0, 0, Math.PI / 2] }, 10);
    for (const z of [-0.12, 0.12]) s.box(0.06, 0.16, 0.08, ORANGE, { at: [0.28, 0.66, z], rot: [z * 2, 0, 0] }, 0.03);
    s.tube(0.01, 0.01, 0.3, STEEL, { at: [-0.25, 0.4, 0], rot: [0, 0, 0.6] }, 4).ball(0.03, 0.03, 0.03, '#ff5d5d', { at: [-0.42, 0.65, 0] }, 6);
  },
  lander(s, glow) {
    // 四腳登月小艇：金色箔片的下艙、白色上艙和圓窗，旁邊一架小梯子
    for (const a of [0.78, 2.36, 3.93, 5.5]) {
      s.tube(0.025, 0.025, 0.85, SILVER, { at: [Math.cos(a) * 0.35, 0.1, Math.sin(a) * 0.35], rot: [Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45] }, 6);
      s.tube(0.12, 0.12, 0.03, SILVER, { at: [Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65] }, 12);
    }
    s.tube(0.48, 0.48, 0.5, GOLD, { at: [0, 0.6, 0] }, 8);
    s.ball(0.45, 0.4, 0.45, WHITE, { at: [0, 1.3, 0] }, 16);
    s.ring(0.12, 0.03, SILVER, { at: [0, 1.35, 0.42] });
    glow.tube(0.11, 0.11, 0.02, WHITE, { at: [0, 1.35, 0.42], rot: [Math.PI / 2, 0, 0] }, 14);
    s.tube(0.01, 0.01, 0.35, STEEL, { at: [0.2, 1.65, 0] }, 4).ball(0.12, 0.04, 0.12, SILVER, { at: [0.2, 2.0, 0], rot: [0, 0, 0.6] }, 12);
    for (let i = 0; i < 5; i++) s.box(0.3, 0.03, 0.04, SILVER, { at: [0, 0.12 + i * 0.12, 0.55 + i * 0.02] }, 0.01);
    s.put(crescent(0.08, 0.02, GOLD), { at: [-0.3, 1.45, 0.34], rot: [0, -0.6, 0] });
  },

  porthole(s, glow) {
    // 圓形舷窗：厚厚的銀框、一圈螺絲，窗裡看得到星星和一顆小行星
    s.tube(0.45, 0.45, 0.08, STEEL, { at: [0, 0.45, 0], rot: [Math.PI / 2, 0, 0] }, 28);
    s.ring(0.42, 0.05, SILVER, { at: [0, 0.45, 0.09] });
    ring(10, (a) => s.ball(0.025, 0.025, 0.02, NAVY, { at: [Math.cos(a) * 0.42, 0.45 + Math.sin(a) * 0.42, 0.13] }, 6));
    s.tube(0.36, 0.36, 0.09, DARK, { at: [0, 0.45, 0.005], rot: [Math.PI / 2, 0, 0] }, 24);
    s.ball(0.1, 0.1, 0.03, '#ff9a5d', { at: [0.12, 0.52, 0.1] }, 12);
    for (const [x, y] of [[-0.18, 0.6], [-0.1, 0.3], [0.2, 0.3], [-0.25, 0.42]] as const) glow.ball(0.015, 0.015, 0.01, WHITE, { at: [x, y, 0.1] }, 5);
  },
  starChart(s) {
    // 深藍板子上用金線連起來的星座，四角有銀色釘子
    s.box(1.2, 0.8, 0.04, NAVY, {}, 0.03).box(1.24, 0.84, 0.03, SILVER, { at: [0, -0.02, -0.01] }, 0.02);
    const pts: [number, number][] = [[-0.45, 0.2], [-0.25, 0.4], [-0.05, 0.3], [0.1, 0.55], [0.3, 0.45], [0.45, 0.65], [0.25, 0.2]];
    pts.forEach(([x, y], i) => {
      s.put(star(0.04, 0.02, GOLD), { at: [x, y, 0.04] });
      const next = pts[i + 1];
      if (!next) return;
      const [dx, dy] = [next[0] - x, next[1] - y];
      s.box(Math.hypot(dx, dy), 0.008, 0.01, '#ffe7a0', { at: [x + dx / 2, y + dy / 2 - 0.004, 0.035], rot: [0, 0, Math.atan2(dy, dx)] }, 0);
    });
    for (const [x, y] of [[-0.56, 0.04], [0.56, 0.04], [-0.56, 0.74], [0.56, 0.74]] as const) s.ball(0.025, 0.025, 0.02, SILVER, { at: [x, y, 0.04] }, 6);
  },
  satellite(s) {
    // 一顆小衛星：金色方盒身體、左右兩片藍色太陽能板和一支碟形天線
    s.box(0.3, 0.3, 0.2, GOLD, { at: [0, 0.2, 0.08] }, 0.03);
    for (const side of [-1, 1]) {
      s.tube(0.012, 0.012, 0.14, SILVER, { at: [side * 0.15, 0.35, 0.08], rot: [0, 0, side * -Math.PI / 2] }, 4);
      const panel = new Shape().box(0.38, 0.26, 0.02, '#2f5fd0', {}, 0.01);
      for (let i = 1; i < 3; i++) panel.box(0.01, 0.26, 0.025, SILVER, { at: [-0.19 + i * 0.127, 0, 0] }, 0);
      panel.box(0.38, 0.01, 0.025, SILVER, { at: [0, 0.13, 0] }, 0);
      s.put(panel, { at: [side * 0.48, 0.22, 0.08] });
    }
    s.tube(0.012, 0.012, 0.15, SILVER, { at: [0, 0.5, 0.08] }, 4);
    s.add(lathe([[0, 0], [0.08, 0.02], [0.14, 0.07]]), WHITE, { at: [0, 0.62, 0.1], rot: [0.5, 0, 0] });
  },

  foodTubes(s) {
    // 一個小盒子裡插著三支像牙膏的太空食物
    s.box(0.36, 0.1, 0.2, SILVER, {}, 0.02);
    [ORANGE, LIME, '#ff7fa5'].forEach((c, i) => {
      const x = -0.11 + i * 0.11;
      s.box(0.08, 0.22, 0.04, c, { at: [x, 0.08, 0], rot: [0, 0, (i - 1) * 0.15] }, 0.02).tube(0.02, 0.02, 0.04, WHITE, { at: [x + (i - 1) * 0.03, 0.29, 0] }, 8);
    });
  },
  deskGlobe(s) {
    // 銀色半圈支架上的地球儀，藍色海洋配綠色陸地
    s.tube(0.1, 0.13, 0.04, NAVY, {}, 16).tube(0.015, 0.02, 0.08, SILVER, { at: [0, 0.04, 0] }, 8);
    s.ball(0.15, 0.15, 0.15, '#3f8ae0', { at: [0, 0.3, 0] }, 16);
    for (const [y, a, r] of [[0.36, 0.4, 0.09], [0.24, 2.2, 0.08], [0.32, 4.0, 0.07]] as const) s.stir(turntable([0, 0.3, 0], -0.5), () => s.ball(r, r * 0.8, 0.04, '#5dbb63', { at: [Math.cos(a) * 0.13, y, Math.sin(a) * 0.13], rot: [0, -a + Math.PI / 2, 0] }, 8));
    s.ring(0.18, 0.012, SILVER, { at: [0, 0.3, 0], rot: [0, 0, 0.4] }, Math.PI);
  },
  alienBuddy(s) {
    // 綠色小外星人公仔：大頭、三隻眼睛、兩根觸角
    s.ball(0.09, 0.1, 0.08, LIME, { at: [0, 0.1, 0] }, 12);
    s.ball(0.13, 0.11, 0.11, LIME, { at: [0, 0.27, 0] }, 14);
    for (const [x, y] of [[-0.06, 0.29], [0, 0.31], [0.06, 0.29]] as const) s.ball(0.028, 0.03, 0.02, '#1c2040', { at: [x, y, 0.1] }, 8).ball(0.01, 0.01, 0.01, WHITE, { at: [x + 0.01, y + 0.01, 0.115] }, 4);
    for (const side of [-1, 1]) s.tube(0.008, 0.008, 0.1, LIME, { at: [side * 0.05, 0.36, 0], rot: [0, 0, side * -0.4] }, 4).ball(0.022, 0.022, 0.022, VIOLET, { at: [side * 0.09, 0.45, 0] }, 6);
  },
};
