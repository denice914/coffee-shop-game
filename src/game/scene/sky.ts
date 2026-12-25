// 第五套家具：天空雲朵。雲朵、氣球、翅膀、彩虹、紙飛機和天空小島，每件外形都不同。
import * as THREE from 'three';
import type { SkyKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { spin } from './stirring.ts';

const SKY = '#8fd3ff';
const DEEP = '#4aa8f0';
const CLOUD = '#f2f8ff';
const SUN = '#ffd447';
const ORANGE = '#ffa94d';
const PINK = '#ffb3d0';
const LILAC = '#c9b5ff';
const MINT = '#9fe6c6';
const LEAF = ['#6cc766', '#4fae55', '#8bd873'] as const;
const INK = '#2e3550';
const WICKER = '#d9a866';
const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffd447', '#69db7c', '#4dabf7', '#b197fc'] as const;

/** 一朵雲：幾顆球擠在一起 */
function puff(s: Shape, x: number, y: number, z: number, r: number, color = WHITE): void {
  for (const [dx, dy, k] of [[0, 0.15, 1], [-0.7, 0, 0.75], [0.7, 0, 0.78], [-0.3, -0.12, 0.8], [0.35, -0.1, 0.8]] as const) s.ball(r * k, r * k * 0.85, r * k * 0.85, k === 1 ? color : CLOUD, { at: [x + dx * r, y + dy * r, z] }, 12);
}

/** 平面三角形的板子，點在 x-z 平面（y 朝上），厚度 depth */
function plate(points: [number, number][], depth: number, color: string): Shape {
  const outline = new THREE.Shape();
  points.forEach(([x, z], i) => (i ? outline.lineTo(x, -z) : outline.moveTo(x, -z)));
  return new Shape().add(new THREE.ExtrudeGeometry(outline, { depth, bevelEnabled: false }), color, { rot: [-Math.PI / 2, 0, 0] });
}

/** 小小的笑臉，正面朝 +z */
function smile(s: Shape, x: number, y: number, z: number, k: number): void {
  for (const side of [-1, 1]) s.ball(0.03 * k, 0.04 * k, 0.02 * k, INK, { at: [x + side * 0.08 * k, y + 0.03 * k, z] }, 8).ball(0.035 * k, 0.022 * k, 0.01 * k, PINK, { at: [x + side * 0.15 * k, y - 0.03 * k, z] }, 8);
  s.ring(0.045 * k, 0.012 * k, INK, { at: [x, y - 0.01 * k, z], rot: [0, 0, Math.PI] }, Math.PI);
}

// ---------- 座位 ----------

const CLOUD_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'oval', stool: 'mushroom', arm: 'balls' },
  rug: [SKY, CLOUD], frame: '#cfe6ff', cushion: WHITE, arm: WHITE, top: '#fff6d8', edge: '#8fc1ff', leg: '#cfe6ff', stool: SUN,
  back(s) {
    // 一大朵蓬鬆的雲當靠背，後面躲著小太陽
    s.ball(0.3, 0.4, 0.2, SUN, { at: [-0.45, 1.2, 0.55] }, 14);
    for (const [z, y, r] of [[-0.55, 0.72, 0.34], [0, 0.88, 0.44], [0.55, 0.72, 0.34], [-0.28, 1.08, 0.3], [0.3, 1.1, 0.32]] as const) s.ball(0.22, r, r, z === 0 ? WHITE : CLOUD, { at: [-0.36, y, z] }, 16);
    s.box(0.2, 0.45, 1.5, CLOUD, { at: [-0.36, 0.2, 0] }, 0.1);
  },
  center: () => {
    const s = new Shape();
    puff(s, 0, 0.12, 0, 0.06);
    for (const dx of [-0.04, 0, 0.04]) s.ball(0.012, 0.02, 0.012, DEEP, { at: [dx, 0.04 + Math.abs(dx), 0] }, 6);
    return s;
  },
};

const BALLOON_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'basket', arm: 'roll' },
  rug: [PINK, '#fff0f6'], frame: WICKER, cushion: '#ffe8a8', arm: '#c98e4e', top: WHITE, edge: WICKER, leg: '#c98e4e', stool: '#ffe8a8',
  back(s) {
    // 籐編靠背，上面綁著三顆氣球
    s.box(0.16, 0.62, 1.6, WICKER, { at: [-0.38, 0.22, 0] }, 0.05);
    for (let i = 0; i < 6; i++) s.box(0.17, 0.025, 1.6, '#c08a4a', { at: [-0.38, 0.3 + i * 0.09, 0] }, 0);
    for (let i = 0; i < 12; i++) s.box(0.175, 0.6, 0.02, '#e8bf80', { at: [-0.38, 0.22, -0.74 + i * 0.135] }, 0);
    for (const [z, y, c] of [[-0.5, 1.45, PINK], [0.05, 1.62, SKY], [0.55, 1.42, SUN]] as const) {
      s.ball(0.22, 0.26, 0.22, c, { at: [-0.4, y, z] }, 16).tube(0.001, 0.035, 0.05, c, { at: [-0.4, y - 0.3, z] }, 8);
      s.tube(0.004, 0.004, y - 1.12, '#8a8a9a', { at: [-0.4, 0.82, z * 0.6], rot: [z * 0.25, 0, 0] }, 4);
      s.ball(0.04, 0.07, 0.03, WHITE, { at: [-0.3, y + 0.08, z + 0.08] }, 8);
    }
  },
  center: () => {
    const s = new Shape().tube(0.04, 0.05, 0.03, WICKER, {}, 10).tube(0.003, 0.003, 0.16, '#8a8a9a', { at: [0, 0.03, 0] }, 4);
    s.ball(0.06, 0.07, 0.06, PINK, { at: [0, 0.24, 0] }, 12);
    return s;
  },
};

const WING_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'drum', stool: 'pedestal', arm: 'slab' },
  rug: [LILAC, WHITE], frame: WHITE, cushion: '#efe7ff', arm: WHITE, top: '#fff6d8', edge: GOLD, leg: GOLD, stool: LILAC,
  back(s) {
    // 一對展開的大翅膀，中間上方一圈金色光環
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const a = 0.25 + i * 0.22;
        const len = 0.6 - i * 0.05;
        s.ball(0.07, len, 0.13, i < 2 ? WHITE : i < 4 ? '#f4efff' : LILAC, { at: [-0.38, 0.62 + Math.cos(a) * len * 0.9, side * (0.2 + Math.sin(a) * len * 0.9)], rot: [side * -a, 0, 0] }, 12);
      }
      s.ball(0.09, 0.3, 0.3, WHITE, { at: [-0.38, 0.95, side * 0.32] }, 14);
    }
    s.ring(0.2, 0.03, GOLD, { at: [-0.38, 1.6, 0], rot: [Math.PI / 2 - 0.3, 0, 0] });
    s.box(0.18, 0.5, 1.4, WHITE, { at: [-0.36, 0.2, 0] }, 0.08);
  },
  center: () => {
    const s = new Shape().ball(0.025, 0.14, 0.05, WHITE, { at: [0, 0.1, 0], rot: [0, 0, 0.4] }, 10);
    s.tube(0.004, 0.004, 0.2, GOLD, { at: [0.04, 0, 0], rot: [0, 0, 0.4] }, 4);
    return s;
  },
};

// ---------- 全部 20 件 ----------

export const SKY_MODELS: Record<SkyKind, Build> = {
  puffSeat: (s) => seatSet(s, CLOUD_SEAT),
  balloonSeat: (s) => seatSet(s, BALLOON_SEAT),
  wingSeat: (s) => seatSet(s, WING_SEAT),

  puffRug(s) {
    // 白色的雲，外面一圈淡藍邊
    const blobs = [[0, 0, 0.62, 0.5], [-0.65, 0.12, 0.45, 0.38], [0.68, 0.1, 0.45, 0.38], [-0.3, -0.35, 0.42, 0.34], [0.35, -0.38, 0.4, 0.33], [0.05, 0.38, 0.45, 0.3]] as const;
    for (const [grow, color, top] of [[0.06, SKY, 0.02], [0, WHITE, 0.026]] as const) for (const [x, z, rx, rz] of blobs) disc(s, rx + grow, rz + grow, color, x, z, top);
    for (const [x, z] of [[-0.4, 0.05], [0.4, 0.1]] as const) disc(s, 0.04, 0.05, INK, x, z, 0.03);
    disc(s, 0.06, 0.04, PINK, -0.55, 0.15, 0.03);
    disc(s, 0.06, 0.04, PINK, 0.55, 0.2, 0.03);
  },
  rainbowRug(s) {
    // 半圓的彩虹，兩頭各一朵雲
    RAINBOW.forEach((c, i) => s.add(new THREE.CylinderGeometry(1, 1, 0.02 + i * 0.003, 32, 1, false, Math.PI / 2, Math.PI), c, { at: [0, 0.01 + i * 0.0015, 0.5], scale: [1.08 - i * 0.1, 1, 1.08 - i * 0.1] }));
    s.add(new THREE.CylinderGeometry(1, 1, 0.04, 32, 1, false, Math.PI / 2, Math.PI), '#e8f6ff', { at: [0, 0.01, 0.5], scale: [0.48, 1, 0.48] });
    for (const x of [-0.82, 0.82]) for (const [dx, dz, r] of [[0, 0.45, 0.24], [-0.2, 0.5, 0.17], [0.2, 0.52, 0.18]] as const) disc(s, r, r * 0.8, WHITE, x + dx, dz, 0.035);
  },
  sunRug(s) {
    // 笑咪咪的太陽，一圈三角形光芒
    ring(12, (a, i) => s.put(plate([[-0.14, 0], [0.14, 0], [0, 0.3]], 0.02, i % 2 ? ORANGE : SUN), { at: [Math.cos(a) * 0.62, 0.005, Math.sin(a) * 0.62], rot: [0, -a - Math.PI / 2, 0] }));
    disc(s, 0.66, 0.66, ORANGE, 0, 0, 0.02);
    disc(s, 0.6, 0.6, SUN, 0, 0, 0.026);
    for (const side of [-1, 1]) disc(s, 0.05, 0.07, INK, side * 0.2, -0.1, 0.03);
    for (const side of [-1, 1]) disc(s, 0.09, 0.06, PINK, side * 0.34, 0.08, 0.03);
    s.ring(0.16, 0.025, INK, { at: [0, 0.03, 0.05], rot: [Math.PI / 2, 0, 0] }, Math.PI);
  },

  cloudPot(s) {
    // 白底藍條紋的花盆，樹冠修剪成三朵雲
    s.tube(0.28, 0.22, 0.36, WHITE, {}, 16).tube(0.285, 0.285, 0.06, DEEP, { at: [0, 0.22, 0] }, 16);
    s.tube(0.04, 0.05, 0.7, '#8a5a3a', { at: [0, 0.34, 0] }, 8);
    for (const [y, r, g] of [[0.7, 0.2, 0], [1.05, 0.25, 1], [1.4, 0.18, 2]] as const) for (const dx of [-0.7, 0, 0.7]) s.ball(r * 0.8, r * 0.7, r * 0.8, LEAF[(g + (dx > 0 ? 1 : 0)) % 3]!, { at: [dx * r, y, 0.02] }, 12);
  },
  dandelion(s) {
    // 三根蒲公英，絨毛球和飄起來的種子
    s.tube(0.24, 0.2, 0.3, SKY, {}, 14).tube(0.22, 0.22, 0.02, '#6b4b33', { at: [0, 0.29, 0] }, 14);
    for (const [x, z, h, lean] of [[-0.08, 0, 0.9, -0.15], [0.08, 0.04, 1.05, 0.1], [0, -0.08, 0.75, 0.05]] as const) {
      s.tube(0.012, 0.015, h, LEAF[1], { at: [x, 0.3, z], rot: [0, 0, lean] }, 5);
      const [tx, ty] = [x - Math.sin(lean) * h, 0.3 + Math.cos(lean) * h];
      s.ball(0.14, 0.14, 0.14, '#fbfbff', { at: [tx, ty, z] }, 14).ball(0.04, 0.04, 0.04, '#d8d0b8', { at: [tx, ty, z] }, 8);
      ring(10, (a) => s.tube(0.003, 0.003, 0.16, '#e6e0d0', { at: [tx, ty, z], rot: [Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2] }, 3));
    }
    for (const [x, y, z] of [[0.3, 1.35, 0.1], [0.42, 1.2, -0.05], [0.22, 1.5, -0.1]] as const) s.ball(0.035, 0.035, 0.035, WHITE, { at: [x, y, z] }, 8).tube(0.003, 0.003, 0.08, '#c8c0a8', { at: [x, y - 0.08, z] }, 3);
    for (let i = 0; i < 5; i++) s.ball(0.03, 0.15, 0.012, LEAF[i % 3]!, { at: [Math.cos(i * 1.3) * 0.12, 0.4, Math.sin(i * 1.3) * 0.12], rot: [Math.sin(i * 1.3) * 0.7, 0, -Math.cos(i * 1.3) * 0.7] }, 7);
    s.ball(0.06, 0.03, 0.06, SUN, { at: [0.16, 0.42, 0.12] }, 10);
  },
  sunflower(s) {
    // 木盆裡三朵高高的向日葵
    s.box(0.76, 0.32, 0.5, '#c98e4e', {}, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.02, 0.32, 0.52, '#a8703f', { at: [-0.3 + i * 0.15, 0, 0] }, 0);
    for (const [x, h, k] of [[-0.22, 1.5, 0.9], [0.05, 1.75, 1], [0.26, 1.3, 0.8]] as const) {
      s.tube(0.018, 0.024, h - 0.3, LEAF[1], { at: [x, 0.3, 0] }, 6);
      for (const side of [-1, 1]) s.ball(0.12 * k, 0.05, 0.07, LEAF[0], { at: [x + side * 0.1, 0.3 + h * 0.4, 0.02], rot: [0, 0, side * 0.5] }, 9);
      const head = new Shape();
      ring(14, (a) => head.ball(0.06 * k, 0.15 * k, 0.02, SUN, { at: [Math.cos(a) * 0.17 * k, Math.sin(a) * 0.17 * k, 0], rot: [0, 0, a - Math.PI / 2] }, 8));
      head.tube(0.12 * k, 0.12 * k, 0.05, '#7a4a28', { rot: [Math.PI / 2, 0, 0] }, 16);
      s.put(head, { at: [x, h, 0.06], rot: [-0.25, x, 0] });
    }
  },

  sunLamp(s, glow) {
    // 細桿頂端一顆發光的太陽
    s.tube(0.22, 0.26, 0.06, DEEP, {}, 16).tube(0.025, 0.025, 1.4, WHITE, { at: [0, 0.06, 0] }, 8);
    glow.ball(0.2, 0.2, 0.12, WHITE, { at: [0, 1.6, 0] }, 16);
    ring(10, (a, i) => s.put(plate([[-0.05, 0], [0.05, 0], [0, 0.14]], 0.03, i % 2 ? ORANGE : SUN), { at: [Math.cos(a) * 0.22, 1.6 + Math.sin(a) * 0.22, -0.015], rot: [Math.PI / 2, 0, a - Math.PI / 2] }));
    smile(s, 0, 1.6, 0.12, 1);
  },
  rainLamp(s, glow) {
    // 彎彎的桿子吊著一朵發光的雲，下面掛著雨滴
    s.tube(0.22, 0.26, 0.06, '#cfe6ff', { at: [-0.15, 0, 0] }, 16).tube(0.025, 0.025, 1.45, '#9aa6c0', { at: [-0.15, 0.06, 0] }, 8);
    s.ring(0.15, 0.025, '#9aa6c0', { at: [0, 1.5, 0] }, Math.PI);
    s.tube(0.004, 0.004, 0.1, '#9aa6c0', { at: [0.15, 1.4, 0] }, 4);
    for (const [dx, dy, r] of [[0, 0.18, 0.18], [-0.17, 0.08, 0.13], [0.17, 0.08, 0.14], [0.06, 0.02, 0.12]] as const) glow.ball(r, r * 0.85, r * 0.85, WHITE, { at: [0.15 + dx, 1.22 + dy, 0] }, 12);
    for (const [dx, l] of [[-0.12, 0.3], [0, 0.42], [0.13, 0.26], [0.24, 0.36]] as const) {
      s.tube(0.003, 0.003, l, '#b8c4dc', { at: [0.15 + dx, 1.22 - l, 0] }, 3);
      s.ball(0.035, 0.05, 0.035, SKY, { at: [0.15 + dx, 1.18 - l, 0] }, 8).tube(0.001, 0.03, 0.05, SKY, { at: [0.15 + dx, 1.2 - l, 0] }, 8);
    }
  },

  airship(s, _glow, deco) {
    // 上面是飛船氣囊，下面吊著兩層的吊籃貨架
    s.box(1.3, 0.05, 0.54, WICKER, { at: [0, 0.2, 0] }, 0.02).box(1.3, 0.05, 0.54, WICKER, { at: [0, 0.68, 0] }, 0.02);
    s.box(1.36, 0.16, 0.58, '#c08a4a', { at: [0, 0.04, 0] }, 0.04).box(1.36, 0.06, 0.58, '#c08a4a', { at: [0, 1.08, 0] }, 0.02);
    for (const x of [-0.64, 0.64]) for (const z of [-0.24, 0.24]) s.tube(0.025, 0.025, 1.06, '#8a5a3a', { at: [x, 0.06, z] }, 6);
    for (const x of [-0.5, 0.5]) s.tube(0.006, 0.006, 0.36, '#8a8a9a', { at: [x, 1.12, 0], rot: [0, 0, x * 0.4] }, 4);
    s.ball(0.72, 0.34, 0.34, '#ff8fa3', { at: [0, 1.65, 0] }, 20);
    for (const x of [-0.35, 0, 0.35]) s.ring(0.345 * Math.sqrt(1 - (x / 0.72) ** 2), 0.012, WHITE, { at: [x, 1.65, 0], rot: [0, Math.PI / 2, 0] });
    for (const r of [0, Math.PI / 2]) s.box(0.3, 0.26, 0.03, DEEP, { at: [0.72, 1.52, 0], rot: [r, 0, 0] }, 0.02);
    s.ball(0.03, 0.12, 0.03, '#9aa6c0', { at: [-0.75, 1.65, 0] }, 8).ball(0.04, 0.04, 0.04, GOLD, { at: [-0.72, 1.65, 0] }, 8);
    for (const x of [-0.42, -0.14, 0.14, 0.42]) {
      deco.ball(0.08, 0.09, 0.08, [PINK, SKY, SUN, MINT][(x * 10 + 9) % 4 | 0]!, { at: [x, 0.84, 0] }, 12);
      deco.box(0.18, 0.14, 0.14, [LILAC, SUN, PINK, SKY][(x * 10 + 9) % 4 | 0]!, { at: [x, 0.25, 0] }, 0.03);
    }
  },
  cloudStack(s, _glow, deco) {
    // 三片雲朵當層板，用彩虹色的細柱撐著
    RAINBOW.forEach((c, i) => s.tube(0.022, 0.022, 1.5, c, { at: [-0.55 + (i % 3) * 0.55, 0, i < 3 ? -0.16 : 0.16] }, 6));
    for (const y of [0.5, 1.0, 1.48]) {
      s.box(1.2, 0.05, 0.42, CLOUD, { at: [0, y, 0] }, 0.02);
      for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) s.ball(0.15, 0.08, 0.2, WHITE, { at: [x, y + 0.02, 0.04] }, 10);
    }
    s.ball(0.12, 0.12, 0.08, SUN, { at: [0.4, 1.64, 0] }, 12);
    for (const [x, y] of [[-0.35, 1.05], [0, 1.05], [0.35, 1.05], [-0.3, 0.55], [0.3, 0.55]] as const) deco.tube(0.07, 0.07, 0.16, [PINK, SKY, MINT, LILAC, SUN][(x * 10 + 5) % 5 | 0]!, { at: [x, y + 0.02, 0] }, 12).ball(0.07, 0.04, 0.07, WHITE, { at: [x, y + 0.2, 0] }, 10);
  },
  kiteRack(s, _glow, deco) {
    // A 字梯一樣的層架，兩旁掛著菱形風箏
    for (const side of [-1, 1]) for (const z of [-0.2, 0.2]) s.box(0.05, 1.8, 0.05, WHITE, { at: [side * 0.48, 0, z], rot: [0, 0, side * 0.12] }, 0.01);
    for (const [y, half] of [[1.1, 0.3], [0.62, 0.38], [0.14, 0.45]] as const) s.box(half * 2 + 0.16, 0.04, 0.46, SKY, { at: [0, y - 0.04, 0] }, 0.015);
    for (const [x, y, c, a] of [[-0.6, 1.25, PINK, 0.2], [0.62, 1.05, SUN, -0.25], [0.1, 1.6, MINT, 0.1]] as const) {
      const kite = new Shape().box(0.26, 0.26, 0.015, c, { rot: [0, 0, Math.PI / 4] }, 0.005).box(0.37, 0.012, 0.02, WHITE, { at: [0, 0.18, 0] }, 0).box(0.012, 0.37, 0.02, WHITE, { at: [0, 0, 0] }, 0);
      for (let k = 0; k < 4; k++) kite.box(0.05, 0.03, 0.01, RAINBOW[k]!, { at: [Math.sin(k) * 0.04, -0.08 - k * 0.08, 0], rot: [0, 0, k * 0.5] }, 0);
      s.put(kite, { at: [x, y, 0.25], rot: [0, 0, a] });
    }
    for (const [y, xs] of [[1.1, [-0.2, 0.2]], [0.62, [-0.25, 0.05, 0.3]], [0.14, [-0.3, 0, 0.3]]] as const) for (const x of xs) deco.box(0.16, 0.16, 0.16, [PINK, SKY, SUN, LILAC][Math.abs(Math.round(x * 10)) % 4]!, { at: [x, y, 0] }, 0.04).box(0.17, 0.03, 0.17, WHITE, { at: [x, y + 0.08, 0] }, 0.01);
  },

  bluebird(s) {
    // 坐在雲朵坐墊上的圓滾滾青鳥
    puff(s, 0, 0.12, 0, 0.2);
    s.ball(0.3, 0.32, 0.28, DEEP, { at: [0, 0.5, 0] }, 18).ball(0.2, 0.2, 0.12, '#fff3d6', { at: [0, 0.45, 0.2] }, 14);
    for (const side of [-1, 1]) {
      s.ball(0.06, 0.18, 0.16, '#3a8ad8', { at: [side * 0.28, 0.5, -0.02], rot: [0, 0, side * 0.4] }, 12);
      s.ball(0.04, 0.045, 0.02, INK, { at: [side * 0.1, 0.62, 0.25] }, 8).ball(0.04, 0.025, 0.01, PINK, { at: [side * 0.17, 0.55, 0.24] }, 8);
    }
    s.tube(0.001, 0.05, 0.1, ORANGE, { at: [0, 0.57, 0.3], rot: [Math.PI / 2, 0, 0] }, 8);
    s.ball(0.04, 0.12, 0.08, '#3a8ad8', { at: [0, 0.82, -0.04], rot: [-0.5, 0, 0] }, 10).ball(0.14, 0.06, 0.1, '#3a8ad8', { at: [0, 0.4, -0.3], rot: [0.6, 0, 0] }, 10);
  },
  plane(s) {
    // 摺紙飛機，插在細桿上，機頭朝前上方
    const fly = new Shape();
    for (const side of [-1, 1]) fly.put(plate([[0, 0.55], [side * 0.45, -0.45], [side * 0.06, -0.45]], 0.015, side < 0 ? '#bfe3ff' : '#ffd6e6'), { rot: [0, 0, side * 0.12] });
    fly.put(plate([[0, 0.55], [0, -0.45], [-0.16, -0.45]], 0.015, DEEP), { rot: [0, 0, Math.PI / 2] });
    for (const side of [-1, 1]) fly.box(0.012, 0.02, 0.9, DEEP, { at: [side * 0.22, 0.03, -0.1], rot: [0, -side * 0.42, 0] }, 0);
    s.put(fly, { at: [0, 0.9, 0], rot: [0.25, 0.3, 0] });
    s.tube(0.2, 0.24, 0.06, SKY, {}, 16).tube(0.02, 0.02, 0.85, '#9aa6c0', { at: [0, 0.06, 0] }, 6);
    for (const [x, y] of [[0.4, 0.5], [-0.35, 0.7]] as const) puff(s, x, y, -0.2, 0.08);
  },
  windmill(s) {
    // 四片彩色扇葉的大風車，插在一小片草地上
    disc(s, 0.38, 0.38, LEAF[0], 0, 0, 0.05);
    s.tube(0.03, 0.035, 1.5, WHITE, { at: [0, 0.05, 0] }, 8);
    const wheel = new Shape();
    for (let i = 0; i < 4; i++) wheel.put(plate([[0, 0], [0.42, 0.06], [0.24, 0.32]], 0.02, [PINK, SKY, SUN, MINT][i]!), { rot: [Math.PI / 2, (i * Math.PI) / 2, 0] });
    wheel.ball(0.06, 0.06, 0.06, GOLD, {}, 10);
    s.put(wheel.stirAll(spin([0, 0, 0], 1.6)), { at: [0, 1.55, 0.06], rot: [0, 0, 0.3] });
    for (const [a, c] of [[0.5, PINK], [2, SUN], [3.6, WHITE], [5, LILAC]] as const) s.ball(0.05, 0.04, 0.05, c, { at: [Math.cos(a) * 0.25, 0.08, Math.sin(a) * 0.25] }, 8);
  },
  balloon(s) {
    // 熱氣球：條紋氣囊、繩子和籐編吊籃
    s.box(0.46, 0.36, 0.46, WICKER, {}, 0.04).box(0.5, 0.06, 0.5, '#a8703f', { at: [0, 0.34, 0] }, 0.02);
    for (let i = 0; i < 4; i++) s.box(0.47, 0.02, 0.47, '#c08a4a', { at: [0, 0.06 + i * 0.08, 0] }, 0);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) s.tube(0.006, 0.006, 0.75, '#8a7050', { at: [x * 0.2, 0.38, z * 0.2], rot: [z * 0.25, 0, -x * 0.25] }, 4);
    s.ball(0.62, 0.72, 0.62, RAINBOW[0], { at: [0, 1.62, 0] }, 24);
    for (let i = 0; i < 6; i++) s.ring(0.63, 0.05, RAINBOW[(i + 1) % 6]!, { at: [0, 1.62, 0], rot: [0, (i * Math.PI) / 6, 0], scale: [1, 1.15, 1] });
    s.tube(0.24, 0.12, 0.22, RAINBOW[2], { at: [0, 0.98, 0] }, 16);
    s.ball(0.18, 0.06, 0.18, SUN, { at: [0, 2.32, 0] }, 12);
  },
  rainbow(s) {
    // 站起來的彩虹拱門，兩腳踩在雲上
    RAINBOW.forEach((c, i) => s.ring(0.82 - i * 0.075, 0.04, c, { at: [0, 0.32, 0], scale: [1, 1.12, 1] }, Math.PI));
    for (const x of [-0.6, 0.6]) puff(s, x, 0.25, 0.05, 0.2);
    for (const [x, y] of [[-0.2, 1.45], [0.4, 1.3]] as const) s.ball(0.04, 0.04, 0.04, SUN, { at: [x, y, 0.1] }, 8);
  },
  skyIsland(s) {
    // 飄在雲上的小島：倒三角的岩石、草地、小屋、樹和瀑布
    puff(s, 0, 0.22, 0, 0.32);
    s.tube(0.15, 0.05, 0.12, CLOUD, { at: [0, 0.38, 0] }, 10);
    s.tube(0.62, 0.12, 0.7, '#a87a54', { at: [0, 0.6, 0] }, 9).tube(0.66, 0.62, 0.1, LEAF[0], { at: [0, 1.28, 0] }, 18);
    for (let i = 0; i < 4; i++) s.ball(0.08, 0.06, 0.05, '#8a603e', { at: [Math.cos(i * 1.7) * 0.3, 0.9 - i * 0.07, Math.sin(i * 1.7) * 0.3] }, 7);
    s.box(0.36, 0.3, 0.3, WHITE, { at: [-0.15, 1.38, -0.05] }, 0.02).tube(0.06, 0.3, 0.22, PINK, { at: [-0.15, 1.68, -0.05], rot: [0, Math.PI / 4, 0] }, 4);
    s.box(0.1, 0.16, 0.02, '#c08a4a', { at: [-0.15, 1.38, 0.11] }, 0.01).box(0.08, 0.08, 0.02, SKY, { at: [-0.02, 1.5, 0.11] }, 0.005);
    s.tube(0.03, 0.04, 0.4, '#8a5a3a', { at: [0.32, 1.38, 0.1] }, 7).ball(0.2, 0.22, 0.2, LEAF[2], { at: [0.32, 1.86, 0.1] }, 12);
    s.box(0.12, 0.8, 0.03, '#bfe6ff', { at: [0.3, 0.6, 0.48], rot: [0.12, 0, 0] }, 0.02).box(0.08, 0.8, 0.035, WHITE, { at: [0.3, 0.6, 0.49], rot: [0.12, 0, 0] }, 0.02);
    for (const [x, z] of [[0.05, 0.35], [-0.4, 0.3]] as const) s.ball(0.04, 0.04, 0.04, SUN, { at: [x, 1.4, z] }, 8);
  },
};
