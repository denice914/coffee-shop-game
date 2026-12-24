// 旅行商人的獨家家具：從世界各地帶回來的 18 件，平常的家具商店買不到。
// 原點在底部中間、正面朝 +z；牆面的底邊在原點，吧台小物放在檯面上。
import type { TraderKind } from '../furniture.ts';
import { GOLD, WHITE, crescent, heart, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape, type Vec } from './shape.ts';
import { around, flower, lathe, lean, plate } from './tailor.ts';

const HALF = Math.PI / 2;
const FLAT: Vec = [HALF, 0, 0];
const SIDES = [-1, 1] as const;
const INK = '#33262c';
const WOOD = '#c98a4a';
const DARK = '#7a4a2a';
const RED = '#e04a4a';
const TEAL = '#2f9c95';
const SAND = '#f0d29a';

const turn = (s: Shape, profile: [number, number][], color: string, at: Vec = [0, 0, 0]): Shape => lathe(s, profile, color, 1, at);

/** 跪坐的大象當靠背，背上披著繡花毯、頂著小轎亭 */
const ELEPHANT: SeatLook = {
  forms: { rug: 'fringe', table: 'drum', stool: 'round', arm: 'roll' },
  rug: ['#ffb52e', '#d9447a'], frame: '#8fa3b8', cushion: '#d9447a', arm: '#ffb52e', top: SAND, edge: '#d9447a', leg: WOOD, stool: '#6a5acd',
  back(s) {
    const gray = '#9db2c7';
    s.ball(0.27, 0.52, 0.78, gray, { at: [-0.45, 0.55, -0.12] }, 18).ball(0.27, 0.31, 0.3, gray, { at: [-0.4, 0.98, 0.78] }, 16);
    for (const side of SIDES) {
      s.ball(0.045, 0.24, 0.2, gray, { at: [-0.4 + side * 0.29, 1.02, 0.62], rot: [0, side * 0.5, 0] }, 14).ball(0.03, 0.17, 0.14, '#ffc1d0', { at: [-0.4 + side * 0.312, 1.02, 0.635], rot: [0, side * 0.5, 0] }, 12);
      s.ball(0.026, 0.034, 0.02, INK, { at: [-0.4 + side * 0.13, 1.07, 1.045] }, 8).ball(0.034, 0.02, 0.012, '#ff9db0', { at: [-0.4 + side * 0.19, 0.99, 1.02] }, 8);
      s.tube(0.03, 0.012, 0.16, '#fffaf0', { at: [-0.4 + side * 0.13, 0.82, 1.0], rot: [1.9, 0, 0] }, 9);
    }
    // 鼻子往上捲，捲著一朵花
    for (let i = 0; i < 9; i++) s.ball(0.085 - i * 0.005, 0.075, 0.075, gray, { at: [-0.4, 0.86 - Math.sin(i * 0.42) * 0.22 + i * 0.022, 1.06 + Math.sin(i * 0.3) * 0.18] }, 10);
    flower(s, [-0.4, 0.98, 1.22], 0.07, '#ff5c85', [0, 0, 0]);
    // 額飾和繡花毯
    s.ball(0.12, 0.05, 0.1, '#d9447a', { at: [-0.4, 1.27, 0.84] }, 10).ball(0.035, 0.045, 0.02, GOLD, { at: [-0.4, 1.2, 1.0] }, 8);
    s.box(0.58, 0.06, 0.72, '#d9447a', { at: [-0.45, 1.02, -0.2] }, 0.03).box(0.6, 0.4, 0.62, '#d9447a', { at: [-0.45, 0.65, -0.2] }, 0.03);
    for (let i = 0; i < 7; i++) s.ball(0.024, 0.036, 0.024, GOLD, { at: [-0.145, 0.65, -0.47 + i * 0.09] }, 7);
    for (const z of [-0.36, -0.04]) flower(s, [-0.14, 0.86, z], 0.055, '#ffe27a', [0, HALF, 0]);
    // 小轎亭
    for (const dx of SIDES) for (const dz of SIDES) s.tube(0.022, 0.022, 0.55, GOLD, { at: [-0.45 + dx * 0.2, 1.06, -0.2 + dz * 0.24] }, 7);
    turn(s, [[0.4, 0], [0.38, 0.05], [0.24, 0.2], [0.06, 0.3], [0.001, 0.38]], '#6a5acd', [-0.45, 1.58, -0.2]);
    around(14, (a) => s.ball(0.024, 0.036, 0.024, GOLD, { at: [-0.45 + Math.sin(a) * 0.39, 1.57, -0.2 + Math.cos(a) * 0.39] }, 6));
    s.ball(0.045, 0.045, 0.045, GOLD, { at: [-0.45, 1.98, -0.2] }, 9);
  },
  center: () => {
    const c = new Shape().tube(0.07, 0.05, 0.03, GOLD, {}, 12);
    for (let i = 0; i < 3; i++) flower(c, [Math.sin(i * 2.1) * 0.03, 0.05, Math.cos(i * 2.1) * 0.03], 0.03, ['#ff8fb0', '#ffd23f', WHITE][i]!, [-HALF, 0, 0]);
    return c;
  },
};

/** 桌子中間撐著一把油紙傘，椅背是半開的扇形紙傘 */
const PARASOL: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: ['#c8323c', '#ffe9cf'], top: '#8a4b2a', edge: '#5a2f1c', leg: '#5a2f1c',
  chair(s) {
    s.box(0.5, 0.08, 0.54, '#8a4b2a', { at: [0, 0.36, 0] }, 0.02).box(0.46, 0.06, 0.5, '#e8505a', { at: [0.01, 0.43, 0] }, 0.03);
    for (const dx of SIDES) for (const dz of SIDES) s.tube(0.026, 0.03, 0.37, '#5a2f1c', { at: [dx * 0.2, 0, dz * 0.22] }, 7);
    for (let i = -4; i <= 4; i++) {
      const rib = new Shape().box(0.02, 0.56, 0.105, i % 2 ? '#fff1da' : '#e8505a', { at: [0, 0.08, 0] }, 0).box(0.03, 0.62, 0.014, '#5a2f1c', { at: [0.006, 0.04, 0.05] }, 0);
      s.put(rib, { at: [-0.22, 0.42, 0], rot: [i * 0.2, 0, 0] });
    }
    s.ball(0.05, 0.05, 0.05, GOLD, { at: [-0.2, 0.46, 0] }, 9);
  },
  center() {
    const c = new Shape().tube(0.06, 0.08, 0.05, '#5a2f1c', {}, 12).tube(0.016, 0.016, 1.12, '#c9935e', {}, 8);
    c.tube(0.05, 0.62, 0.26, '#e8505a', { at: [0, 1.0, 0] }, 16).tube(0.052, 0.4, 0.175, '#fff1da', { at: [0, 1.092, 0] }, 16).tube(0.04, 0.17, 0.085, '#e8505a', { at: [0, 1.19, 0] }, 16);
    around(16, (a) => c.box(0.012, 0.012, 0.6, '#8a4b2a', { at: [Math.sin(a) * 0.32, 1.115, Math.cos(a) * 0.32], rot: lean(a, 0.42) }, 0).ball(0.016, 0.02, 0.016, GOLD, { at: [Math.sin(a) * 0.62, 0.995, Math.cos(a) * 0.62] }, 6));
    around(5, (a) => flower(c, [Math.sin(a) * 0.5, 1.09, Math.cos(a) * 0.5], 0.05, '#ffb7d0', lean(a, -1.15)));
    return c.ball(0.035, 0.05, 0.035, DARK, { at: [0, 1.29, 0] }, 8);
  },
};

export const TRADER_MODELS: Record<TraderKind, Build> = {
  elephantSeat: (s) => seatSet(s, ELEPHANT),
  parasolDining: (s) => diningSet(s, PARASOL),

  peacockRug(s) {
    // 開屏的孔雀：一層一層的羽毛往上展開，身體在下面正中間
    const at = (a: number, r: number): [number, number] => [Math.sin(a) * r, 0.62 - Math.cos(a) * r];
    ([[13, 1.18, '#2f8f7a', '#ffd24a'], [11, 0.92, '#3fb58f', '#4f7fe8'], [8, 0.64, '#7fd68a', '#ff9f5a']] as const).forEach(([count, r, feather, eye], row) => {
      for (let i = 0; i < count; i++) {
        const a = -1.5 + (i / (count - 1)) * 3;
        const [x, z] = at(a, r);
        const top = 0.02 + row * 0.004;
        s.tube(1, 1, top, feather, { at: [x, 0, z], rot: [0, -a, 0], scale: [0.14, 1, 0.24] }, 14).tube(1, 1, top + 0.003, eye, { at: [x, 0, z], rot: [0, -a, 0], scale: [0.072, 1, 0.1] }, 12).tube(1, 1, top + 0.006, INK, { at: [x, 0, z], scale: [0.03, 1, 0.036] }, 9);
      }
    });
    s.tube(1, 1, 0.034, '#2f6fd6', { at: [0, 0, 0.42], scale: [0.2, 1, 0.3] }, 18).tube(0.12, 0.12, 0.038, '#2f6fd6', { at: [0, 0, 0.08] }, 16);
    for (const side of SIDES) s.tube(0.018, 0.018, 0.042, INK, { at: [side * 0.045, 0, 0.06] }, 8);
    s.tube(0.034, 0.034, 0.042, '#ffb52e', { at: [0, 0, 0.12], rot: [0, 0.5, 0] }, 3);
    for (const x of [-0.06, 0, 0.06]) s.box(0.012, 0.036, 0.1, '#4f7fe8', { at: [x, 0, -0.08], rot: [0, x * -5, 0] }, 0).tube(0.022, 0.022, 0.04, '#ffd24a', { at: [x * 1.8, 0, -0.14] }, 8);
  },

  baobab(s) {
    // 胖胖的猴麵包樹：水桶一樣的樹幹，頂上才長出一小叢一小叢的葉子
    s.tube(0.36, 0.4, 0.2, '#d9774a', {}, 18).tube(0.33, 0.33, 0.012, '#6b4a2a', { at: [0, 0.195, 0] }, 16);
    for (let i = 0; i < 12; i++) s.box(0.06, 0.06, 0.012, i % 2 ? SAND : TEAL, { at: [Math.sin(i * 0.524) * 0.385, 0.07, Math.cos(i * 0.524) * 0.385], rot: [0, i * 0.524, HALF / 2] }, 0);
    turn(s, [[0.2, 0], [0.26, 0.2], [0.27, 0.5], [0.2, 0.78], [0.14, 0.86], [0.001, 0.9]], '#c9a27a', [0, 0.2, 0]);
    for (let i = 0; i < 9; i++) s.ball(0.02, 0.26, 0.02, '#b08a62', { at: [Math.sin(i * 0.7) * 0.255, 0.58, Math.cos(i * 0.7) * 0.255] }, 6);
    for (const [a, lean, h, r] of [[0.3, 0.9, 0.42, 0.17], [1.7, 0.75, 0.36, 0.14], [2.9, 0.95, 0.4, 0.16], [4.3, 0.8, 0.44, 0.17], [5.4, 0.55, 0.4, 0.13]] as const) {
      const limb = new Shape().tube(0.03, 0.065, h, '#c9a27a', {}, 8).ball(r, r * 0.5, r, '#5fae54', { at: [0, h, 0], rot: [-lean, 0, 0] }, 11).ball(r * 0.6, r * 0.42, r * 0.6, '#7fcf6a', { at: [0, h + 0.07, 0.02] }, 9).ball(0.035, 0.05, 0.035, '#e8c05a', { at: [0.03, h - 0.14, 0.06] }, 7);
      s.put(new Shape().put(limb, { rot: [lean, 0, 0] }), { at: [Math.sin(a) * 0.08, 0.98, Math.cos(a) * 0.08], rot: [0, a, 0] });
    }
    // 樹洞裡探出頭的狐猴
    s.ball(0.095, 0.12, 0.03, '#6b4a2a', { at: [0, 0.62, 0.25] }, 12).ball(0.06, 0.055, 0.05, '#b9b4b0', { at: [0, 0.6, 0.27] }, 10);
    for (const side of SIDES) s.ball(0.022, 0.022, 0.012, INK, { at: [side * 0.026, 0.61, 0.312] }, 7).ball(0.009, 0.009, 0.006, '#ffb52e', { at: [side * 0.026, 0.61, 0.324] }, 5).ball(0.02, 0.026, 0.014, WHITE, { at: [side * 0.05, 0.655, 0.265] }, 7);
    s.ball(0.01, 0.008, 0.008, INK, { at: [0, 0.588, 0.322] }, 5);
  },

  clogPlanter(s) {
    // 一隻大木鞋，尖尖的鞋頭往上翹，鞋口種滿鬱金香
    const clog = new Shape();
    const shell = turn(new Shape(), [[0.001, 0], [0.12, 0.015], [0.19, 0.07], [0.215, 0.18], [0.225, 0.34], [0.235, 0.5], [0.215, 0.64], [0.165, 0.76], [0.1, 0.85], [0.05, 0.9], [0.001, 0.92]], '#ffd24a');
    clog.put(shell, { at: [0, 0.18, -0.46], rot: FLAT, scale: [1, 1, 0.78] });
    for (let i = 0; i < 9; i++) clog.ball(0.1 - i * 0.0095, 0.085 - i * 0.0072, 0.09 - i * 0.0075, '#ffd24a', { at: [0, 0.19 + i * i * 0.0026, 0.33 + i * 0.022] }, 12);
    clog.box(0.28, 0.08, 0.2, '#e8b52e', { at: [0, 0, -0.33] }, 0.03).box(0.3, 0.05, 0.3, '#e8b52e', { at: [0, 0, 0.02] }, 0.03);
    clog.tube(0.2, 0.185, 0.12, '#ffd24a', { at: [0, 0.24, -0.2] }, 20).ring(0.195, 0.022, '#e8505a', { at: [0, 0.36, -0.2], rot: FLAT }).tube(0.18, 0.18, 0.012, '#5a3a22', { at: [0, 0.35, -0.2] }, 16);
    // 鞋面和兩邊畫的花
    flower(clog, [0, 0.36, 0.1], 0.07, '#3f7fd6', [-1.45, 0, 0]);
    for (const side of SIDES) {
      flower(clog, [side * 0.232, 0.2, 0.02], 0.055, '#e8505a', [0, side * HALF, 0]);
      for (const dz of SIDES) clog.ball(0.01, 0.022, 0.045, '#4fae5c', { at: [side * 0.225, 0.17, 0.02 + dz * 0.085], rot: [dz * 0.4, 0, 0] }, 7);
    }
    s.put(clog, { rot: [0, -0.7, 0] });
    const colors = ['#ff5c85', '#ffd23f', '#a86fe0', '#ff8a4a', '#ff5c85', WHITE, '#e8323f'];
    colors.forEach((color, i) => {
      const [x, z] = [0.129 + Math.sin(i * 2.4) * 0.11, -0.146 + Math.cos(i * 2.4) * 0.1];
      const h = 0.34 + (i % 3) * 0.09;
      s.tube(0.009, 0.011, h, '#4f9a4a', { at: [x, 0.34, z], rot: [Math.cos(i * 2.4) * 0.16, 0, -Math.sin(i * 2.4) * 0.16] }, 5);
      const [tx, tz] = [x + Math.sin(i * 2.4) * 0.16 * h, z + Math.cos(i * 2.4) * 0.16 * h];
      ring(3, (a) => s.ball(0.034, 0.062, 0.034, color, { at: [tx + Math.sin(a) * 0.02, 0.37 + h, tz + Math.cos(a) * 0.02], rot: [Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2] }, 8));
      s.ball(0.022, 0.13, 0.008, '#5fb85a', { at: [x + 0.03, 0.45, z], rot: [0, i, 0.35] }, 7);
    });
  },

  mosaicLamps(s, glow) {
    // 彎彎的銅架上掛著五顆高低不同的馬賽克彩燈
    s.tube(0.24, 0.28, 0.06, '#a8703a', {}, 18).tube(0.03, 0.036, 1.55, '#b8803e', {}, 10).ring(0.3, 0.026, '#b8803e', { at: [0, 1.55, 0] }, Math.PI).ball(0.05, 0.07, 0.05, GOLD, { at: [0, 1.88, 0] }, 9);
    for (const side of SIDES) s.ring(0.09, 0.016, '#b8803e', { at: [side * 0.3, 1.46, 0], rot: [0, 0, side > 0 ? Math.PI * 0.95 : -0.05] }, Math.PI);
    const tiles = ['#ff5c7c', '#ffb52e', '#4fc3e8', '#8fe07a', '#b58cff', WHITE];
    ([[-0.38, 1.12, 0, 0.15, 0], [0.38, 1.2, 0, 0.14, 2], [-0.14, 0.86, 0.12, 0.12, 4], [0.17, 0.72, 0.1, 0.13, 1], [0, 1.3, 0.08, 0.11, 3]] as const).forEach(([x, y, z, r, shift]) => {
      s.tube(0.005, 0.005, 1.5 - y, '#b8803e', { at: [x, y + r, z] }, 4).tube(r * 0.4, r * 0.55, 0.04, '#b8803e', { at: [x, y + r * 0.86, z] }, 10).ball(0.02, 0.034, 0.02, GOLD, { at: [x, y - r * 1.12, z] }, 7);
      glow.ball(r * 0.94, r * 0.94, r * 0.94, tiles[shift]!, { at: [x, y, z] }, 14);
      // 一圈圈的彩色玻璃片
      ([[-0.55, 6], [0, 8], [0.55, 6]] as const).forEach(([up, count], row) => ring(count, (a, i) => {
        const out = Math.sqrt(1 - up * up) * r;
        glow.ball(r * 0.26, r * 0.26, r * 0.1, tiles[(i + row + shift + 1) % 6]!, { at: [x + Math.sin(a + row * 0.4) * out * 0.95, y + up * r, z + Math.cos(a + row * 0.4) * out * 0.95], rot: [-up, a + row * 0.4, 0] }, 6);
      }));
    });
  },

  genieLamp(s, glow) {
    // 神燈裡飄出來的精靈，雙手抱胸、捧著一顆發光的願望
    turn(s, [[0.26, 0], [0.24, 0.04], [0.07, 0.09], [0.06, 0.14], [0.2, 0.2], [0.25, 0.28], [0.2, 0.36], [0.09, 0.41], [0.001, 0.43]], GOLD);
    for (let i = 0; i < 7; i++) s.ball(0.062 - i * 0.004, 0.05, 0.05, GOLD, { at: [0.22 + i * 0.045, 0.28 + (i / 6) ** 2 * 0.12, 0] }, 9);
    s.ring(0.1, 0.022, GOLD, { at: [-0.28, 0.3, 0] }).ball(0.035, 0.035, 0.035, '#ff5c85', { at: [0, 0.28, 0.245] }, 9);
    around(8, (a) => s.ball(0.016, 0.016, 0.016, '#4fc3e8', { at: [Math.sin(a) * 0.235, 0.24, Math.cos(a) * 0.235] }, 6));
    const smoke = '#6fc8f5';
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      s.ball(0.05 + t * 0.1, 0.075, 0.05 + t * 0.075, i % 2 ? smoke : '#8fd8ff', { at: [0.5 - t * 0.44 + Math.sin(t * 5) * 0.08, 0.42 + t * 0.5, Math.sin(t * 6) * 0.05] }, 10);
    }
    // 上半身
    s.ball(0.2, 0.17, 0.14, smoke, { at: [0.04, 1.08, 0] }, 15).ball(0.19, 0.17, 0.17, smoke, { at: [0.04, 1.4, 0.01] }, 16).ring(0.17, 0.035, GOLD, { at: [0.04, 0.95, 0], rot: FLAT, scale: [1, 0.75, 1] });
    for (const side of SIDES) {
      s.ball(0.06, 0.13, 0.06, smoke, { at: [0.04 + side * 0.2, 1.08, 0.05], rot: [-0.5, 0, side * 0.4] }, 10).ball(0.13, 0.045, 0.05, smoke, { at: [0.04 + side * 0.09, 1.04, 0.15], rot: [0, side * 0.3, side * 0.15] }, 10).ring(0.05, 0.016, GOLD, { at: [0.04 + side * 0.15, 1.05, 0.14], rot: [0, HALF, 0] });
      s.ball(0.022, 0.03, 0.012, INK, { at: [0.04 + side * 0.07, 1.42, 0.165] }, 8).ball(0.028, 0.016, 0.01, '#ff9db8', { at: [0.04 + side * 0.115, 1.36, 0.145] }, 7).ball(0.035, 0.05, 0.025, smoke, { at: [0.04 + side * 0.2, 1.4, 0] }, 8).ring(0.022, 0.006, GOLD, { at: [0.04 + side * 0.215, 1.335, 0] });
    }
    s.ring(0.03, 0.007, INK, { at: [0.04, 1.36, 0.172], rot: [0, 0, Math.PI] }, Math.PI);
    // 紅色小帽和辮子
    s.tube(0.09, 0.13, 0.1, '#e8505a', { at: [0.04, 1.52, 0] }, 14).ring(0.13, 0.016, GOLD, { at: [0.04, 1.53, 0], rot: FLAT }).ball(0.04, 0.05, 0.04, INK, { at: [0.04, 1.66, 0] }, 9).ball(0.024, 0.07, 0.024, INK, { at: [0.08, 1.72, -0.02], rot: [0, 0, -0.6] }, 7);
    glow.put(star(0.09, 0.03, '#ffe66a'), { at: [0.04, 1.17, 0.24] });
  },

  matryoshka(s) {
    // 五個一家：每一個的頭巾、花樣和表情都不同
    const family: [number, number, number, string, string, string][] = [[-0.42, 0.02, 0.4, '#e8505a', '#ffd23f', 'flower'], [-0.02, -0.06, 0.34, '#3f7fd6', '#fff3dc', 'heart'], [0.3, 0.02, 0.27, '#4fae5c', '#ff9dc0', 'star'], [0.52, 0.12, 0.2, '#a86fe0', '#ffe27a', 'dot'], [0.12, 0.24, 0.14, '#ff8a4a', WHITE, 'flower']];
    family.forEach(([x, z, k, color, scarf, pattern], n) => {
      const d = new Shape();
      turn(d, [[0.55, 0], [0.72, 0.12], [0.86, 0.5], [0.8, 0.95], [0.55, 1.3], [0.5, 1.42]], color);
      d.ball(0.6, 0.6, 0.58, scarf, { at: [0, 1.78, 0] }, 18).ball(0.44, 0.44, 0.2, '#ffe3cf', { at: [0, 1.76, 0.42] }, 16);
      for (const side of SIDES) {
        d.ball(0.24, 0.16, 0.1, ['#7a4a2a', '#3a2a2a', '#d98a3a', '#7a4a2a', '#ffcf6a'][n]!, { at: [side * 0.17, 2.04, 0.5], rot: [0, 0, side * -0.45] }, 9);
        if (n === 4) d.ring(0.06, 0.018, INK, { at: [side * 0.16, 1.76, 0.62], rot: [0, 0, Math.PI] }, Math.PI);
        else d.ball(0.05, 0.07, 0.03, INK, { at: [side * 0.16, 1.78, 0.61] }, 8);
        d.ball(0.075, 0.045, 0.02, '#ff8fa8', { at: [side * 0.27, 1.62, 0.57] }, 8);
        d.ball(0.16, 0.09, 0.07, scarf, { at: [side * 0.14, 1.26, 0.6], rot: [0, 0, side * 0.5] }, 8);
      }
      d.ring(0.05, 0.02, '#d8324a', { at: [0, 1.6, 0.63], rot: [0, 0, Math.PI] }, Math.PI);
      if (pattern === 'flower') flower(d, [0, 0.66, 0.84], 0.26, scarf, [0.05, 0, 0]);
      else if (pattern === 'heart') d.put(heart(0.5, 0.05, '#ff7f9c'), { at: [0, 0.42, 0.85] });
      else if (pattern === 'star') d.put(star(0.3, 0.05, '#ffe27a'), { at: [0, 0.68, 0.86] });
      else for (let i = 0; i < 7; i++) d.ball(0.075, 0.075, 0.03, scarf, { at: [Math.sin(-0.9 + i * 0.3) * 0.84, 0.5 + (i % 2) * 0.35, Math.cos(-0.9 + i * 0.3) * 0.84] }, 7);
      around(12, (a) => d.ball(0.07, 0.07, 0.04, scarf, { at: [Math.sin(a) * 0.73, 0.14, Math.cos(a) * 0.73] }, 6));
      s.put(d, { at: [x, 0, z], scale: [k, k, k], rot: [0, -x * 0.35, 0] });
    });
  },

  moai(s) {
    // 頂著咖啡杯的摩艾石像，旁邊蹲一隻小的
    const stone = '#a9a6b8';
    const dark = '#85829a';
    const head = (): Shape => {
      const m = new Shape().box(0.62, 0.42, 0.44, dark, {}, 0.12).box(0.56, 1.02, 0.5, stone, { at: [0, 0.3, 0] }, 0.13).box(0.6, 0.15, 0.24, stone, { at: [0, 0.98, 0.18] }, 0.06).box(0.17, 0.46, 0.2, stone, { at: [0, 0.62, 0.24] }, 0.07).ball(0.13, 0.07, 0.1, stone, { at: [0, 0.65, 0.33] }, 10);
      m.box(0.34, 0.05, 0.1, dark, { at: [0, 0.48, 0.24] }, 0.02).box(0.36, 0.05, 0.1, stone, { at: [0, 0.42, 0.25] }, 0.025);
      for (const side of SIDES) m.ball(0.085, 0.05, 0.05, dark, { at: [side * 0.16, 0.92, 0.25] }, 9).ball(0.034, 0.034, 0.02, WHITE, { at: [side * 0.155, 0.915, 0.29] }, 7).ball(0.018, 0.02, 0.012, INK, { at: [side * 0.155, 0.915, 0.31] }, 6).box(0.07, 0.5, 0.17, stone, { at: [side * 0.3, 0.52, 0] }, 0.03);
      return m;
    };
    s.put(head(), { at: [-0.12, 0, -0.05] });
    s.tube(0.27, 0.22, 0.2, '#ff7a6a', { at: [-0.12, 1.32, -0.05] }, 18).ring(0.09, 0.028, '#ff7a6a', { at: [0.18, 1.42, -0.05] }).tube(0.245, 0.245, 0.01, '#5a2a14', { at: [-0.12, 1.515, -0.05] }, 18).ball(0.1, 0.02, 0.09, WHITE, { at: [-0.12, 1.527, -0.05] }, 10);
    s.put(head(), { at: [0.42, 0, 0.22], scale: [0.42, 0.42, 0.42], rot: [0, -0.35, 0] });
    flower(s, [0.33, 0.56, 0.24], 0.07, '#ff8fb0', [-0.4, 0, 0.3]);
    for (const [x, z] of [[-0.42, 0.3], [0.1, 0.36], [0.62, -0.1]] as const) for (const k of [-1, 0, 1]) s.ball(0.02, 0.09, 0.012, '#6fbf5a', { at: [x + k * 0.03, 0.07, z], rot: [0, 0, k * -0.4] }, 6);
  },

  sphinxCat(s, glow) {
    // 戴著法老頭巾的貓咪人面獅身像，後面有兩座小金字塔
    s.box(1.3, 0.1, 0.85, '#e0b874', {}, 0.03);
    s.tube(0.004, 0.42, 0.62, SAND, { at: [-0.38, 0.1, -0.18], rot: [0, Math.PI / 4, 0] }, 4).tube(0.004, 0.27, 0.4, '#e8c078', { at: [0.45, 0.1, -0.22], rot: [0, Math.PI / 4, 0] }, 4);
    const fur = '#f0c47a';
    s.ball(0.22, 0.17, 0.34, fur, { at: [0.05, 0.28, -0.02] }, 15).ball(0.17, 0.17, 0.15, fur, { at: [0.05, 0.38, 0.18] }, 13);
    for (const side of SIDES) s.box(0.12, 0.1, 0.4, fur, { at: [0.05 + side * 0.13, 0.1, 0.27] }, 0.045).ball(0.09, 0.12, 0.14, fur, { at: [0.05 + side * 0.18, 0.22, -0.16] }, 10);
    for (let i = 0; i < 6; i++) s.ball(0.034, 0.034, 0.034, fur, { at: [0.32 + Math.sin(i * 0.5) * 0.06, 0.16 + i * 0.05, -0.24 + i * 0.03] }, 7);
    // 頭巾有藍金條紋
    s.ball(0.27, 0.24, 0.19, '#3f6fd6', { at: [0.05, 0.72, 0.1] }, 18);
    for (const side of SIDES) {
      s.box(0.12, 0.36, 0.1, '#3f6fd6', { at: [0.05 + side * 0.21, 0.36, 0.16], rot: [0, 0, side * 0.12] }, 0.03);
      for (let i = 0; i < 4; i++) s.box(0.125, 0.03, 0.105, GOLD, { at: [0.05 + side * (0.225 - i * 0.004), 0.4 + i * 0.08, 0.16], rot: [0, 0, side * 0.12] }, 0);
      s.tube(0.004, 0.07, 0.13, '#3f6fd6', { at: [0.05 + side * 0.16, 0.9, 0.1], rot: [0, 0, side * -0.25] }, 9);
    }
    s.ball(0.2, 0.17, 0.13, fur, { at: [0.05, 0.7, 0.21] }, 16).ring(0.2, 0.022, GOLD, { at: [0.05, 0.8, 0.2], rot: [0.25, 0, 0] }, Math.PI).ball(0.026, 0.05, 0.026, GOLD, { at: [0.05, 0.94, 0.27] }, 8);
    for (const side of SIDES) {
      s.ball(0.032, 0.04, 0.016, INK, { at: [0.05 + side * 0.08, 0.72, 0.325] }, 9).ball(0.05, 0.009, 0.01, INK, { at: [0.05 + side * 0.125, 0.725, 0.312], rot: [0, 0, side * 0.35] }, 6).ball(0.01, 0.014, 0.006, WHITE, { at: [0.05 + side * 0.08 + 0.01, 0.735, 0.34] }, 5);
      s.ring(0.022, 0.006, INK, { at: [0.05 + side * 0.022, 0.655, 0.335], rot: [0, 0, Math.PI] }, Math.PI);
    }
    s.ball(0.016, 0.012, 0.012, '#d8607a', { at: [0.05, 0.68, 0.34] }, 6);
    glow.ball(0.03, 0.03, 0.02, '#4fe0d0', { at: [0.05, 0.89, 0.3] }, 8);
  },

  carnivalMasks(s) {
    // 三副嘉年華面具：羽毛的、長鼻子的、太陽的
    for (let i = -4; i <= 4; i++) s.ball(0.045, 0.24, 0.014, ['#7a4fd6', '#ff5c9c', '#2f9c95'][(i + 4) % 3]!, { at: [i * 0.055, 0.92 - Math.abs(i) * 0.02, 0.03], rot: [0, 0, i * -0.2] }, 9);
    s.ball(0.27, 0.12, 0.06, '#8a5fe8', { at: [0, 0.68, 0.05] }, 16).ball(0.05, 0.06, 0.03, GOLD, { at: [0, 0.74, 0.1] }, 9);
    for (const side of SIDES) s.ball(0.07, 0.036, 0.03, INK, { at: [side * 0.11, 0.68, 0.096], rot: [0, 0, side * 0.2] }, 10).ring(0.066, 0.01, GOLD, { at: [side * 0.11, 0.68, 0.106], rot: [0, 0, side * 0.2], scale: [1.15, 0.7, 1] });
    // 長鼻子
    s.ball(0.17, 0.2, 0.07, '#fff6ea', { at: [-0.4, 0.27, 0.05] }, 15).tube(0.012, 0.055, 0.26, '#fff6ea', { at: [-0.4, 0.24, 0.09], rot: [HALF + 0.35, 0, 0] }, 10).ring(0.15, 0.014, GOLD, { at: [-0.4, 0.3, 0.085] }, Math.PI);
    for (const side of SIDES) s.ball(0.032, 0.026, 0.02, INK, { at: [-0.4 + side * 0.075, 0.31, 0.11] }, 8);
    s.ring(0.05, 0.01, '#d8324a', { at: [-0.4, 0.17, 0.115], rot: [0, 0, Math.PI] }, Math.PI);
    // 太陽
    ring(12, (a, i) => s.tube(0.002, 0.045, i % 2 ? 0.12 : 0.17, i % 2 ? '#ffb52e' : GOLD, { at: [0.4 + Math.sin(a) * 0.15, 0.27 + Math.cos(a) * 0.15, 0.04], rot: [0, 0, -a], scale: [1, 1, 0.4] }, 5));
    s.ball(0.17, 0.17, 0.07, '#ffd84a', { at: [0.4, 0.27, 0.05] }, 16);
    for (const side of SIDES) s.ring(0.032, 0.008, INK, { at: [0.4 + side * 0.066, 0.3, 0.114] }, Math.PI).ball(0.03, 0.018, 0.01, '#ff8a5a', { at: [0.4 + side * 0.1, 0.24, 0.103] }, 7);
    s.ring(0.045, 0.01, '#d8503a', { at: [0.4, 0.235, 0.118], rot: [0, 0, Math.PI] }, Math.PI);
    for (const x of [-0.4, 0.4]) for (const [k, color] of ['#ff5c9c', '#4fb6ff'].entries()) s.box(0.024, 0.26, 0.008, color, { at: [x - 0.03 + k * 0.06, -0.09, 0.03], rot: [0, 0, 0.12 - k * 0.24] }, 0);
  },

  cuckooClock(s, glow, _deco, move) {
    // 山中小屋造型的咕咕鐘，小鳥一直探頭出來搖
    s.box(0.52, 0.5, 0.2, '#8a5632', { at: [0, 0.4, 0.1] }, 0.02);
    for (const side of SIDES) {
      s.box(0.46, 0.05, 0.3, '#5a3420', { at: [side * 0.17, 0.955, 0.12], rot: [0, 0, side * -0.62] }, 0.012);
      for (let i = 0; i < 4; i++) s.ball(0.03, 0.05, 0.012, i % 2 ? '#5fae54' : '#7fcf6a', { at: [side * (0.08 + i * 0.09), 1.01 - i * 0.064, 0.275], rot: [0, 0, side * -0.6] }, 7);
      s.ball(0.045, 0.13, 0.02, '#4f9a4a', { at: [side * 0.27, 0.5, 0.2], rot: [0, 0, side * 0.2] }, 8);
      // 松果鐘擺
      s.tube(0.004, 0.004, 0.34 + (side > 0 ? 0.08 : 0), GOLD, { at: [side * 0.13, 0.06 - (side > 0 ? 0.08 : 0), 0.12] }, 4);
      for (let i = 0; i < 3; i++) s.ball(0.042 - i * 0.008, 0.034, 0.042 - i * 0.008, i % 2 ? '#a86f3b' : '#8a5632', { at: [side * 0.13, 0.05 - (side > 0 ? 0.08 : 0) - i * 0.034, 0.12] }, 8);
    }
    plate(s, [[-0.26, 0], [0.26, 0], [0, 0.22]], 0.18, '#8a5632', [0, 0.89, 0.02]);
    s.tube(0.165, 0.165, 0.02, '#fff3dc', { at: [0, 0.6, 0.2], rot: FLAT }, 20).ring(0.165, 0.02, GOLD, { at: [0, 0.6, 0.215] });
    ring(12, (a) => s.box(0.012, 0.024, 0.008, INK, { at: [Math.sin(a) * 0.13, 0.588 + Math.cos(a) * 0.13, 0.222] }, 0));
    s.box(0.016, 0.09, 0.008, INK, { at: [0, 0.6, 0.226], rot: [0, 0, 0.9] }, 0).box(0.012, 0.12, 0.008, INK, { at: [0, 0.6, 0.23], rot: [0, 0, -0.6] }, 0);
    s.box(0.17, 0.15, 0.02, '#3a2418', { at: [0, 0.83, 0.2] }, 0.01);
    for (const side of SIDES) s.box(0.09, 0.15, 0.012, '#e8505a', { at: [side * 0.125, 0.83, 0.235], rot: [0, side * -0.9, 0] }, 0.004);
    glow.ball(0.02, 0.02, 0.012, '#ffe27a', { at: [0, 1.04, 0.212] }, 7);
    // 會動的小鳥
    move.tube(0.012, 0.012, 0.14, GOLD, { at: [0, 0, -0.06], rot: FLAT }, 6).ball(0.055, 0.05, 0.065, '#4fb6ff', { at: [0, 0.035, 0.1] }, 11).ball(0.04, 0.038, 0.038, '#4fb6ff', { at: [0, 0.095, 0.13] }, 10).tube(0.001, 0.014, 0.04, '#ffb52e', { at: [0, 0.09, 0.165], rot: FLAT }, 6);
    for (const side of SIDES) move.ball(0.008, 0.01, 0.006, INK, { at: [side * 0.018, 0.105, 0.164] }, 5).ball(0.014, 0.03, 0.045, '#2f8fd6', { at: [side * 0.052, 0.045, 0.09] }, 7);
  },

  luckyCat(s, _glow, _deco, move) {
    // 招財貓：一手抱著金幣，另一手一直招呀招
    s.tube(0.17, 0.18, 0.05, '#e8505a', {}, 18).ring(0.175, 0.012, GOLD, { at: [0, 0.045, 0], rot: FLAT });
    s.ball(0.14, 0.15, 0.12, WHITE, { at: [0, 0.18, 0] }, 15).ball(0.135, 0.115, 0.11, WHITE, { at: [0, 0.38, 0.01] }, 16).ring(0.1, 0.02, '#e8323f', { at: [0, 0.28, 0.01], rot: FLAT }).ball(0.026, 0.026, 0.026, GOLD, { at: [0, 0.262, 0.115] }, 9);
    for (const side of SIDES) {
      s.tube(0.003, 0.05, 0.08, side > 0 ? '#e89a4a' : WHITE, { at: [side * 0.08, 0.45, 0], rot: [0, 0, side * -0.3] }, 9).tube(0.002, 0.026, 0.045, '#ff9db0', { at: [side * 0.08, 0.452, 0.026], rot: [0, 0, side * -0.3] }, 7);
      s.ring(0.022, 0.006, INK, { at: [side * 0.05, 0.388, 0.115] }, Math.PI).ball(0.022, 0.013, 0.008, '#ff9db0', { at: [side * 0.085, 0.355, 0.103] }, 7).ball(0.045, 0.03, 0.06, WHITE, { at: [side * 0.08, 0.065, 0.1] }, 9);
      for (const y of [0.355, 0.375]) s.box(0.055, 0.004, 0.004, INK, { at: [side * 0.12, y, 0.092], rot: [0, side * 0.6, side * 0.1] }, 0);
    }
    s.ball(0.05, 0.05, 0.02, '#4a3a3a', { at: [-0.075, 0.46, 0.06] }, 8).ball(0.011, 0.008, 0.008, '#ff7a90', { at: [0, 0.368, 0.12] }, 6);
    // 小判金幣
    s.ball(0.056, 0.085, 0.014, GOLD, { at: [-0.055, 0.17, 0.125], rot: [0, 0, 0.12] }, 14);
    for (const y of [0.14, 0.17, 0.2]) s.box(0.05, 0.007, 0.006, '#c8871a', { at: [-0.055, y, 0.14], rot: [0, 0, 0.12] }, 0);
    s.ball(0.036, 0.05, 0.036, WHITE, { at: [-0.12, 0.2, 0.09], rot: [0, 0, 0.6] }, 9);
    move.ball(0.036, 0.1, 0.036, WHITE, { at: [0, 0.09, 0] }, 10).ball(0.044, 0.042, 0.04, WHITE, { at: [0, 0.19, 0.012] }, 10);
    for (const x of [-0.018, 0.018]) move.ball(0.01, 0.012, 0.006, '#ff9db0', { at: [x, 0.2, 0.05] }, 5);
  },

  snowGlobe(s, glow) {
    // 環遊世界雪花球：小鐵塔、金字塔和帆船擠在一起
    s.tube(0.17, 0.2, 0.09, '#8a4b2a', {}, 20).ring(0.178, 0.012, GOLD, { at: [0, 0.088, 0], rot: FLAT }).box(0.16, 0.045, 0.012, GOLD, { at: [0, 0.022, 0.19] }, 0.006);
    s.tube(0.15, 0.15, 0.012, WHITE, { at: [0, 0.088, 0] }, 18);
    const tower = new Shape();
    for (const dx of SIDES) for (const dz of SIDES) tower.box(0.012, 0.11, 0.012, '#d06a3a', { at: [dx * 0.026, 0, dz * 0.026], rot: [dz * -0.2, 0, dx * 0.2] }, 0);
    tower.box(0.05, 0.01, 0.05, '#d06a3a', { at: [0, 0.075, 0] }, 0).tube(0.004, 0.018, 0.13, '#d06a3a', { at: [0, 0.1, 0] }, 4);
    s.put(tower, { at: [0, 0.098, -0.03] });
    s.tube(0.001, 0.056, 0.075, SAND, { at: [-0.075, 0.098, 0.03], rot: [0, Math.PI / 4, 0] }, 4);
    s.ball(0.04, 0.02, 0.02, RED, { at: [0.075, 0.11, 0.04] }, 9).tube(0.003, 0.003, 0.08, DARK, { at: [0.075, 0.12, 0.04] }, 4);
    plate(s, [[0, 0], [0.045, 0], [0, 0.065]], 0.005, WHITE, [0.079, 0.13, 0.04]);
    for (let i = 0; i < 12; i++) glow.ball(0.0065, 0.0065, 0.0065, WHITE, { at: [Math.sin(i * 2.4) * 0.11, 0.17 + (i / 12) * 0.17, Math.cos(i * 2.4) * 0.09] }, 5);
    // 玻璃罩只畫後半圈和反光，前面看得清楚
    s.ring(0.165, 0.007, '#d9f3ff', { at: [0, 0.23, 0] }).ring(0.165, 0.004, '#d9f3ff', { at: [0, 0.23, 0], rot: [0, 0.9, 0] }).ring(0.165, 0.004, '#d9f3ff', { at: [0, 0.23, 0], rot: [0, -0.9, 0] });
    s.ball(0.012, 0.045, 0.006, WHITE, { at: [-0.1, 0.3, 0.11], rot: [0, -0.7, -0.6] }, 8).ball(0.028, 0.028, 0.028, GOLD, { at: [0, 0.415, 0] }, 9);
  },

  pyramidBed(s, glow) {
    // 金字塔貓窩：門口開在前面，兩旁有小火把，裡面鋪著藍色軟墊
    s.box(1.0, 0.06, 0.95, '#e0b874', {}, 0.02);
    for (let i = 0; i < 5; i++) {
      const w = 0.92 - i * 0.17;
      const y = 0.06 + i * 0.13;
      if (i < 3) {
        // 前面留門
        s.box(w, 0.13, w * 0.5, i % 2 ? SAND : '#e8c078', { at: [0, y, -w * 0.22] }, 0.01);
        for (const side of SIDES) s.box((w - 0.44) / 2, 0.13, w * 0.52, i % 2 ? SAND : '#e8c078', { at: [side * (0.22 + (w - 0.44) / 4), y, w * 0.2] }, 0.01);
      } else s.box(w, 0.13, w, i % 2 ? SAND : '#e8c078', { at: [0, y, 0] }, 0.01);
    }
    s.tube(0.003, 0.14, 0.17, GOLD, { at: [0, 0.71, 0], rot: [0, Math.PI / 4, 0] }, 4);
    s.box(0.4, 0.36, 0.02, '#4a3424', { at: [0, 0.07, 0.03] }, 0).ball(0.26, 0.06, 0.26, '#3f7fd6', { at: [0, 0.1, 0.24] }, 14).ball(0.19, 0.04, 0.19, '#6fa8f0', { at: [0, 0.135, 0.24] }, 12);
    for (const side of SIDES) {
      s.tube(0.03, 0.02, 0.26, DARK, { at: [side * 0.38, 0.06, 0.44] }, 7);
      glow.ball(0.04, 0.065, 0.04, '#ff9f2a', { at: [side * 0.38, 0.36, 0.44] }, 8).ball(0.02, 0.036, 0.02, '#ffe66a', { at: [side * 0.38, 0.35, 0.47] }, 6);
      // 塔頂的貓臉：瞇瞇眼和兩隻耳朵
      s.ring(0.034, 0.009, INK, { at: [side * 0.085, 0.595, 0.212] }, Math.PI).tube(0.004, 0.055, 0.1, '#e8c078', { at: [side * 0.14, 0.7, 0.14], rot: [0, 0, side * -0.2] }, 8);
    }
    s.ball(0.02, 0.015, 0.012, '#d8607a', { at: [0, 0.565, 0.212] }, 7);
  },

  yurtBed(s) {
    // 蒙古包狗窩：白毛氈、紅藍花邊、捲起來的門簾
    s.tube(0.62, 0.62, 0.05, '#a8703a', {}, 24);
    const wallAt = (from: number, to: number, r: number, y: number, h: number, color: string) => {
      const steps = 14;
      for (let i = 0; i < steps; i++) {
        const a = from + ((to - from) * (i + 0.5)) / steps;
        s.box(((to - from) / steps) * r * 1.08, h, 0.05, color, { at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [0, a, 0] }, 0);
      }
    };
    wallAt(0.5, Math.PI * 2 - 0.5, 0.55, 0.05, 0.4, '#fffaf0');
    wallAt(0.5, Math.PI * 2 - 0.5, 0.572, 0.36, 0.05, '#e8505a');
    wallAt(0.5, Math.PI * 2 - 0.5, 0.572, 0.12, 0.04, '#3f7fd6');
    for (let i = 0; i < 10; i++) {
      const a = 0.75 + i * 0.53;
      s.box(0.08, 0.08, 0.02, i % 2 ? GOLD : '#3f7fd6', { at: [Math.sin(a) * 0.585, 0.19, Math.cos(a) * 0.585], rot: [0, a, 0] }, 0);
    }
    s.tube(0.14, 0.66, 0.3, '#fffaf0', { at: [0, 0.45, 0] }, 22).tube(0.16, 0.2, 0.05, '#e8505a', { at: [0, 0.72, 0] }, 14).ball(0.05, 0.05, 0.05, GOLD, { at: [0, 0.8, 0] }, 9);
    around(12, (a) => s.box(0.02, 0.012, 0.54, '#3f7fd6', { at: [Math.sin(a) * 0.4, 0.594, Math.cos(a) * 0.4], rot: lean(a, 0.52) }, 0));
    for (const side of SIDES) s.box(0.06, 0.42, 0.07, '#d8503a', { at: [side * 0.27, 0.05, 0.5] }, 0.015).ball(0.05, 0.15, 0.05, '#ffb52e', { at: [side * 0.24, 0.3, 0.54] }, 9);
    s.box(0.62, 0.07, 0.07, '#d8503a', { at: [0, 0.39, 0.515] }, 0.015).ball(0.34, 0.07, 0.32, '#8fc4ff', { at: [0, 0.1, 0.16] }, 14).ball(0.25, 0.04, 0.24, '#cfe6ff', { at: [0, 0.145, 0.18] }, 12);
    // 門邊的小骨頭
    s.tube(0.016, 0.016, 0.12, WHITE, { at: [0.42, 0.07, 0.56], rot: [0, 0.4, HALF] }, 7);
    for (const side of SIDES) for (const dz of SIDES) s.ball(0.022, 0.022, 0.022, WHITE, { at: [0.36 + side * 0.055, 0.07, 0.56 + dz * 0.016] }, 7);
  },

  travelBalloon(s, glow, _deco, move) {
    // 環遊世界的熱氣球：掛滿皮箱和旗子的籃子，上下輕輕飄
    s.tube(0.5, 0.58, 0.12, '#8a5632', {}, 20).tube(0.52, 0.52, 0.012, '#7fcf6a', { at: [0, 0.118, 0] }, 20);
    for (let i = 0; i < 8; i++) s.ball(0.05, 0.03, 0.05, ['#ff8fb0', '#ffe27a'][i % 2]!, { at: [Math.sin(i * 0.785) * 0.42, 0.15, Math.cos(i * 0.785) * 0.42] }, 7);
    s.box(0.34, 0.24, 0.14, '#c8683a', { at: [0.4, 0.13, 0.3], rot: [0, -0.4, 0] }, 0.03).box(0.36, 0.03, 0.15, GOLD, { at: [0.4, 0.23, 0.3], rot: [0, -0.4, 0] }, 0);
    const basket = '#c9935e';
    move.box(0.5, 0.34, 0.5, basket, { at: [0, -0.1, 0] }, 0.05).box(0.54, 0.06, 0.54, DARK, { at: [0, 0.22, 0] }, 0.02);
    for (const y of [-0.04, 0.05, 0.14]) move.box(0.515, 0.02, 0.515, '#a8703a', { at: [0, y, 0] }, 0);
    for (const dx of SIDES) for (const dz of SIDES) {
      move.tube(0.01, 0.01, 0.52, DARK, { at: [dx * 0.23, 0.26, dz * 0.23], rot: [dz * -0.05, 0, dx * 0.05] }, 5).ball(0.05, 0.09, 0.05, SAND, { at: [dx * 0.29, 0.06, dz * 0.16] }, 8);
    }
    glow.ball(0.001, 0.001, 0.001, '#ffb52e', { at: [0, 0, 0] }, 4);
    move.tube(0.05, 0.06, 0.08, '#6a7280', { at: [0, 0.5, 0] }, 9).ball(0.045, 0.09, 0.045, '#ff9f2a', { at: [0, 0.64, 0] }, 8).ball(0.025, 0.05, 0.025, '#ffe66a', { at: [0, 0.62, 0.03] }, 6);
    // 一片一片不同顏色的氣球布
    const cloth = ['#ff6f7f', '#fff3dc', '#4fb6e8', '#ffd24a', '#ff6f7f', '#fff3dc', '#4fb6e8', '#ffd24a', '#8fd67a', '#fff3dc'];
    cloth.forEach((color, i) => {
      const a = (i / cloth.length) * Math.PI * 2;
      move.ball(0.235, 0.6, 0.235, color, { at: [Math.sin(a) * 0.37, 1.36, Math.cos(a) * 0.37] }, 12);
    });
    move.ball(0.52, 0.62, 0.52, '#ffd24a', { at: [0, 1.37, 0] }, 16).ball(0.17, 0.06, 0.17, '#ff6f7f', { at: [0, 1.96, 0] }, 11).tube(0.24, 0.2, 0.07, '#ff6f7f', { at: [0, 0.76, 0] }, 14);
    // 一圈三角旗，和一隻戴帽子的小熊
    around(12, (a, i) => plate(move, [[-0.045, 0], [0.045, 0], [0, -0.1]], 0.008, ['#ff8fb0', '#8fe0c0', '#ffe27a'][i % 3]!, [Math.sin(a) * 0.385, 0.27, Math.cos(a) * 0.385], [0, a, 0]));
    move.ball(0.1, 0.095, 0.09, '#c98a4a', { at: [0, 0.35, 0.06] }, 12).ball(0.045, 0.035, 0.03, '#f0d0a0', { at: [0, 0.33, 0.14] }, 8).ball(0.014, 0.011, 0.01, INK, { at: [0, 0.345, 0.168] }, 6);
    for (const side of SIDES) move.ball(0.034, 0.034, 0.02, '#c98a4a', { at: [side * 0.075, 0.43, 0.05] }, 8).ball(0.011, 0.014, 0.008, INK, { at: [side * 0.036, 0.372, 0.142] }, 6);
  },

  puppetTheatre(s, glow, _deco, move) {
    // 木偶小劇場：紅布幕、波浪舞台，中間的國王和公主轉圈跳舞
    s.box(1.5, 0.62, 0.62, '#7a4fd6', {}, 0.04).box(1.56, 0.08, 0.68, GOLD, { at: [0, 0.6, 0] }, 0.02);
    for (let i = 0; i < 5; i++) s.put(star(0.09, 0.02, i % 2 ? '#ffe27a' : '#ff9dc0'), { at: [-0.56 + i * 0.28, 0.32, 0.32] });
    for (const side of SIDES) {
      s.box(0.12, 1.15, 0.5, '#d8a03a', { at: [side * 0.7, 0.68, -0.05] }, 0.02);
      for (let i = 0; i < 4; i++) s.ball(0.055, 0.5, 0.06, i % 2 ? '#e8323f' : '#c8202f', { at: [side * (0.62 - i * 0.07), 1.2 + i * 0.05, 0.12 - i * 0.02], rot: [0, 0, side * i * 0.05] }, 9);
      s.ring(0.07, 0.018, GOLD, { at: [side * 0.55, 1.02, 0.13], rot: FLAT });
    }
    s.box(1.36, 1.1, 0.03, '#8fd0ff', { at: [0, 0.68, -0.27] }, 0);
    for (const [x, y, r] of [[-0.35, 1.45, 0.1], [-0.24, 1.42, 0.08], [0.3, 1.3, 0.09], [0.4, 1.32, 0.07]] as const) s.ball(r * 1.3, r, 0.03, WHITE, { at: [x, y, -0.245] }, 9);
    for (let i = 0; i < 7; i++) s.ball(0.13, 0.09, 0.04, i % 2 ? '#6fbf5a' : '#8fd67a', { at: [-0.54 + i * 0.18, 0.72, -0.23] }, 9);
    s.box(1.62, 0.12, 0.56, GOLD, { at: [0, 1.8, -0.05] }, 0.02);
    for (let i = 0; i < 9; i++) s.ball(0.095, 0.13, 0.05, i % 2 ? '#e8323f' : '#ffd23f', { at: [-0.68 + i * 0.17, 1.76, 0.2] }, 9);
    s.put(crescent(0.17, 0.05, GOLD), { at: [0, 2.08, 0] });
    for (const side of SIDES) glow.ball(0.05, 0.05, 0.05, '#ffe66a', { at: [side * 0.6, 1.98, 0.1] }, 9).put(star(0.07, 0.02, '#ffe66a'), { at: [side * 0.3, 2.02, 0.1] });
    for (let i = 0; i < 7; i++) glow.ball(0.026, 0.026, 0.02, '#fff3b0', { at: [-0.6 + i * 0.2, 0.66, 0.35] }, 7);
    // 吊著線的木偶：國王和公主
    move.tube(0.3, 0.3, 0.03, '#c98a4a', {}, 18);
    for (const side of SIDES) {
      const x = side * 0.14;
      const king = side < 0;
      if (king) move.box(0.13, 0.16, 0.1, '#e8505a', { at: [x, 0.13, 0] }, 0.03).box(0.05, 0.12, 0.05, '#3f4f9c', { at: [x - 0.035, 0.03, 0] }, 0.01).box(0.05, 0.12, 0.05, '#3f4f9c', { at: [x + 0.035, 0.03, 0] }, 0.01);
      else turn(move, [[0.13, 0], [0.1, 0.1], [0.05, 0.2], [0.06, 0.27]], '#ff9dc0', [x, 0.03, 0]);
      move.ball(0.075, 0.075, 0.07, '#ffe0c4', { at: [x, 0.37, 0] }, 12).ball(0.08, king ? 0.05 : 0.07, 0.07, king ? '#8a5632' : '#ffcf6a', { at: [x, 0.4, -0.02] }, 11);
      if (king) move.ball(0.05, 0.035, 0.03, '#8a5632', { at: [x, 0.33, 0.055] }, 8);
      move.tube(0.055, 0.045, 0.035, GOLD, { at: [x, 0.435, 0] }, 6);
      for (const eye of SIDES) move.ball(0.009, 0.012, 0.006, INK, { at: [x + eye * 0.026, 0.378, 0.066] }, 5);
      for (const arm of SIDES) move.ball(0.02, 0.07, 0.02, king ? '#e8505a' : '#ffe0c4', { at: [x + arm * 0.095, 0.25, 0.01], rot: [0, 0, arm * 0.9] }, 7).tube(0.003, 0.003, 0.72, WHITE, { at: [x + arm * 0.13, 0.29, 0.01] }, 3);
    }
  },
};
