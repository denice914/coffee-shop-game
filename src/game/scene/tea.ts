// 第四套家具：和風茶屋。紙門、摺扇、鳥居、榻榻米、盆景、石燈籠和太鼓，每件外形都不同。
import * as THREE from 'three';
import type { TeaKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, star, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { ripple, stream, swing } from './stirring.ts';

const WOOD = '#c08a5a';
const DARK = '#5a3a2a';
const PAPER = '#fff8ea';
const RED = '#e8503a';
const MATCHA = '#9cc25e';
const LEAF = ['#5e9e48', '#7cba5a', '#4a8a3e'] as const;
const TATAMI = '#d8cf8c';
const INDIGO = '#3d5c9e';
const STONE = '#b3aea3';
const INK = '#2e2622';

/** 半圓的扇面，圓心在原點，朝 +x 立起來（在 y-z 平面） */
function fanBlade(r: number, from: number, to: number, depth: number, color: string): Shape {
  return new Shape().add(new THREE.CylinderGeometry(r, r, depth, 20, 1, false, from, to - from), color, { rot: [0, 0, Math.PI / 2] });
}

/** 小茶杯 */
const teaCup = (s: Shape, x: number, y: number, z: number, color = PAPER) => s.tube(0.07, 0.05, 0.08, color, { at: [x, y, z] }, 12).tube(0.06, 0.06, 0.01, MATCHA, { at: [x, y + 0.07, z] }, 12);

// ---------- 座位 ----------

const SHOJI_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'four', stool: 'cube', arm: 'slab' },
  rug: ['#3f6b3a', TATAMI], frame: WOOD, cushion: MATCHA, arm: WOOD, top: '#e8c08e', edge: DARK, leg: DARK, stool: INDIGO,
  back(s) {
    // 一片紙門：木框、和紙、格子
    s.box(0.1, 0.95, 1.6, DARK, { at: [-0.38, 0.28, 0] }, 0.02).box(0.11, 0.84, 1.48, PAPER, { at: [-0.37, 0.34, 0] }, 0.01);
    for (const z of [-0.37, 0, 0.37]) s.box(0.12, 0.84, 0.03, DARK, { at: [-0.37, 0.34, z] }, 0);
    for (const y of [0.62, 0.9]) s.box(0.12, 0.03, 1.48, DARK, { at: [-0.37, y, 0] }, 0);
    s.box(0.2, 0.06, 1.76, DARK, { at: [-0.38, 1.22, 0] }, 0.02);
  },
  center: () => {
    const s = new Shape();
    teaCup(s, -0.06, 0, 0);
    s.tube(0.08, 0.09, 0.12, '#7a5a40', { at: [0.08, 0, 0.04] }, 10).ring(0.06, 0.012, DARK, { at: [0.08, 0.16, 0.04] }, Math.PI);
    return s;
  },
};

const FAN_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'round', arm: 'roll' },
  rug: [RED, '#ffe3d6'], frame: DARK, cushion: '#ffd6cf', arm: RED, top: '#f3d9b0', edge: DARK, leg: DARK, stool: RED,
  back(s) {
    // 打開的大摺扇，紅白相間，扇骨在下面收成一點
    const fan = new Shape();
    for (let i = 0; i < 8; i++) fan.put(fanBlade(0.86, (i * Math.PI) / 8, ((i + 1) * Math.PI) / 8, 0.05, i % 2 ? PAPER : RED));
    fan.put(fanBlade(0.3, 0, Math.PI, 0.07, DARK));
    for (let i = 0; i <= 8; i++) {
      const a = (i * Math.PI) / 8;
      fan.box(0.06, 0.86, 0.025, DARK, { at: [0, 0, 0], rot: [a - Math.PI / 2, 0, 0] }, 0);
    }
    fan.ball(0.06, 0.06, 0.06, GOLD, {}, 10);
    s.put(fan, { at: [-0.4, 0.42, 0] });
    s.box(0.18, 0.4, 1.5, DARK, { at: [-0.38, 0.2, 0] }, 0.05);
  },
  center: () => {
    const s = new Shape();
    // 三色糰子
    s.tube(0.006, 0.006, 0.26, WOOD, { at: [0, 0, 0], rot: [0, 0, 0.5] }, 4);
    for (const [k, c] of [[0, '#ff9fb5'], [1, WHITE], [2, MATCHA]] as const) s.ball(0.04, 0.04, 0.04, c, { at: [-0.03 - k * 0.04, 0.06 + k * 0.07, 0] }, 10);
    return s;
  },
};

const GATE_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'trestle', stool: 'basket', arm: 'rail' },
  rug: [INDIGO, PAPER], frame: RED, cushion: PAPER, arm: RED, top: WOOD, edge: DARK, leg: RED, stool: '#f0c75e',
  back(s) {
    // 紅色鳥居：兩根柱子、上翹的笠木、中間的匾額
    for (const z of [-0.66, 0.66]) s.tube(0.07, 0.08, 1.4, RED, { at: [-0.38, 0, z] }, 12).tube(0.1, 0.1, 0.08, INK, { at: [-0.38, 0, z] }, 12);
    s.box(0.14, 0.08, 1.6, RED, { at: [-0.38, 1.1, 0] }, 0.02);
    s.box(0.2, 0.1, 1.9, RED, { at: [-0.38, 1.36, 0] }, 0.03).box(0.22, 0.06, 2.0, INK, { at: [-0.38, 1.46, 0] }, 0.02);
    for (const side of [-1, 1]) s.box(0.22, 0.06, 0.24, INK, { at: [-0.38, 1.5, side * 1.02], rot: [side * -0.35, 0, 0] }, 0.02);
    s.box(0.1, 0.24, 0.2, INK, { at: [-0.36, 1.14, 0] }, 0.02).box(0.11, 0.18, 0.14, GOLD, { at: [-0.35, 1.17, 0] }, 0.01);
  },
  center: () => {
    const s = new Shape();
    s.tube(0.1, 0.08, 0.04, INK, {}, 14);
    s.tube(0.006, 0.006, 0.2, LEAF[0], { at: [0, 0.03, 0] }, 4).ball(0.05, 0.035, 0.05, '#ff9fb5', { at: [0, 0.22, 0] }, 10);
    return s;
  },
};

// ---------- 擺飾的零件 ----------

/** 平平的一片松葉，像雲朵 */
const pad = (s: Shape, x: number, y: number, z: number, r: number, g: number) => {
  s.ball(r, r * 0.32, r * 0.8, LEAF[g % 3]!, { at: [x, y, z] }, 12).ball(r * 0.7, r * 0.28, r * 0.6, LEAF[(g + 1) % 3]!, { at: [x + r * 0.2, y + r * 0.16, z] }, 10);
};

/** 竹子一根，節一段一段 */
function stalk(s: Shape, x: number, z: number, h: number, r: number): void {
  s.tube(r, r, h, '#7fb24e', { at: [x, 0, z] }, 9);
  for (let y = 0.3; y < h; y += 0.32) s.tube(r * 1.15, r * 1.15, 0.025, '#5c8f36', { at: [x, y, z] }, 9);
  for (let k = 0; k < 3; k++) s.ball(0.03, 0.13, 0.012, LEAF[k % 3]!, { at: [x + (k - 1) * 0.07, h + 0.02 - k * 0.12, z + 0.04], rot: [0.3, k * 1.6, (k - 1) * 0.9] }, 8);
}

/** 疊起來的小屋頂，四角上翹 */
function roof(s: Shape, y: number, half: number, color: string): void {
  s.tube(half * 0.55, half * 1.42, 0.16, color, { at: [0, y, 0], rot: [0, Math.PI / 4, 0] }, 4);
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) s.ball(0.05, 0.035, 0.05, color, { at: [dx * half, y + 0.03, dz * half] }, 8);
}

// ---------- 全部 20 件 ----------

export const TEA_MODELS: Record<TeaKind, Build> = {
  shojiSeat: (s) => seatSet(s, SHOJI_SEAT),
  fanSeat: (s) => seatSet(s, FAN_SEAT),
  gateSeat: (s) => seatSet(s, GATE_SEAT),

  tatamiRug(s) {
    // 三張榻榻米：一張直放、兩張橫放，邊緣有深綠色的布邊
    for (const [x, z, w, d] of [[-0.55, 0, 1.08, 1.58], [0.55, -0.4, 1.08, 0.78], [0.55, 0.4, 1.08, 0.78]] as const) {
      s.box(w, 0.024, d, '#3f6b3a', { at: [x, 0, z] }, 0.005);
      const long = w < d;
      s.box(long ? w - 0.1 : w, 0.03, long ? d : d - 0.1, TATAMI, { at: [x, 0, z] }, 0.005);
      for (let i = 1; i < 10; i++) {
        const t = -0.5 + i / 10;
        if (long) s.box(w - 0.12, 0.031, 0.008, '#c4ba74', { at: [x, 0, z + t * d] }, 0);
        else s.box(0.008, 0.031, d - 0.12, '#c4ba74', { at: [x + t * w, 0, z] }, 0);
      }
    }
  },
  waveRug(s) {
    // 一排排的同心半圓疊起來，像海浪
    disc(s, 0.95, 0.95, INDIGO, 0, 0, 0.012);
    for (let row = 0; row < 9; row++) {
      const z = -0.8 + row * 0.2;
      for (let col = 0; col < 9; col++) {
        const x = -0.8 + col * 0.2 + (row % 2) * 0.1;
        if (Math.hypot(x, z) > 0.78) continue;
        [[0.2, WHITE], [0.16, INDIGO], [0.12, WHITE], [0.08, INDIGO], [0.04, WHITE]].forEach(([r, c], k) => disc(s, r as number, r as number, c as string, x, z, 0.014 + row * 0.0025 + k * 0.0004));
      }
    }
    s.ring(0.95, 0.03, GOLD, { at: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0] });
  },
  koiRug(s) {
    // 圓石圍起來的池塘，荷葉和兩隻錦鯉
    disc(s, 1.2, 0.8, '#8e8a80', 0, 0, 0.016);
    disc(s, 1.1, 0.7, '#5bb7d6', 0, 0, 0.02);
    disc(s, 0.8, 0.48, '#7fcbe4', 0.1, 0, 0.022);
    ring(14, (a, i) => s.ball(0.11, 0.04, 0.09, i % 2 ? STONE : '#d0ccc2', { at: [Math.cos(a) * 1.15, 0.02, Math.sin(a) * 0.76] }, 8));
    for (const [x, z, r] of [[-0.7, 0.25, 0.17], [0.65, -0.35, 0.14], [0.5, 0.35, 0.11]] as const) {
      disc(s, r, r, '#58a64a', x, z, 0.03);
      s.ball(0.05, 0.03, 0.05, '#ffb3c6', { at: [x, 0.04, z] }, 8);
    }
    for (const [x, z, a, c] of [[-0.2, -0.15, 0.5, '#ff7a3a'], [0.2, 0.2, 3.4, WHITE]] as const) {
      s.ball(0.22, 0.03, 0.08, c, { at: [x, 0.03, z], rot: [0, a, 0] }, 10);
      s.ball(0.07, 0.025, 0.05, c === WHITE ? '#ff7a3a' : WHITE, { at: [x + Math.cos(a) * 0.06, 0.045, z - Math.sin(a) * 0.06], rot: [0, a, 0] }, 8);
      s.ball(0.06, 0.02, 0.08, c, { at: [x - Math.cos(a) * 0.24, 0.03, z + Math.sin(a) * 0.24], rot: [0, a, 0] }, 8);
    }
  },

  bonsai(s) {
    // 長方形的釉燒盆，彎彎的樹幹和雲朵一樣的松葉
    s.box(0.72, 0.16, 0.46, INDIGO, { at: [0, 0.05, 0] }, 0.03).box(0.66, 0.02, 0.4, '#6b4b33', { at: [0, 0.2, 0] }, 0.01);
    for (const x of [-0.28, 0.28]) for (const z of [-0.16, 0.16]) s.box(0.08, 0.05, 0.08, INK, { at: [x, 0, z] }, 0.01);
    const trunk: [number, number, number][] = [[0, 0.2, 0], [0.08, 0.35, 0], [-0.05, 0.5, 0.02], [0.06, 0.62, 0], [-0.08, 0.74, 0]];
    for (let i = 0; i < trunk.length - 1; i++) {
      const [a, b] = [trunk[i]!, trunk[i + 1]!];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      s.tube(0.04 - i * 0.006, 0.05 - i * 0.006, len + 0.02, '#7a5236', { at: a, rot: [0, 0, -Math.atan2(b[0] - a[0], b[1] - a[1])] }, 8);
    }
    pad(s, -0.22, 0.52, 0.02, 0.2, 0);
    pad(s, 0.2, 0.66, 0, 0.18, 1);
    pad(s, -0.06, 0.82, 0, 0.2, 2);
    s.ball(0.06, 0.04, 0.06, STONE, { at: [0.22, 0.22, 0.1] }, 8).ball(0.12, 0.02, 0.1, '#7cba5a', { at: [-0.15, 0.21, 0.08] }, 8);
  },
  bamboo(s) {
    // 竹編的圓盆，種了五根高低不同的竹子
    s.tube(0.3, 0.24, 0.34, '#d9b878', {}, 16);
    for (let i = 0; i < 4; i++) s.ring(0.27 + i * 0.015, 0.012, '#b08a4e', { at: [0, 0.06 + i * 0.08, 0], rot: [Math.PI / 2, 0, 0] });
    for (const [x, z, h] of [[-0.1, -0.06, 1.9], [0.09, 0.02, 1.6], [-0.02, 0.12, 1.3], [0.14, -0.12, 1.75], [-0.16, 0.1, 1.1]] as const) stalk(s, x, z, h, 0.035);
  },
  maple(s) {
    // 紅葉楓樹，地上落了幾片葉子
    s.tube(0.36, 0.3, 0.3, '#8a5a3a', {}, 14).tube(0.32, 0.32, 0.02, '#4a3424', { at: [0, 0.29, 0] }, 14);
    s.tube(0.07, 0.11, 1.2, '#6b4530', { at: [0, 0.3, 0] }, 10);
    for (const [a, y, l] of [[0.6, 1.1, 0.45], [2.6, 1.2, 0.42], [4.4, 1.0, 0.4]] as const) s.tube(0.025, 0.05, l, '#6b4530', { at: [0, y, 0], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] }, 7);
    const reds = ['#e8402e', '#ff6a3a', '#f0902e', '#d42f3f'];
    for (const [x, y, z, r, c] of [[0, 1.85, 0, 0.42, 0], [-0.34, 1.6, 0.1, 0.3, 1], [0.34, 1.62, -0.02, 0.32, 3], [0.05, 1.55, 0.3, 0.28, 2], [0, 1.6, -0.3, 0.28, 0], [0.12, 2.1, 0.06, 0.24, 1]] as const) s.ball(r, r * 0.8, r, reds[c]!, { at: [x, y, z] }, 13);
    for (const [x, z, a, c] of [[0.42, 0.3, 0.3, 0], [-0.4, 0.35, 1.2, 2], [0.1, 0.48, 2.2, 1]] as const) s.put(star(0.07, 0.012, reds[c]!), { at: [x, 0.01, z], rot: [-Math.PI / 2, 0, a] });
  },

  stoneLamp(s, glow) {
    // 石燈籠：六角底座、柱子、火袋、大屋頂和寶珠
    s.tube(0.28, 0.3, 0.1, STONE, {}, 6).tube(0.08, 0.1, 0.5, '#c4bfb4', { at: [0, 0.1, 0] }, 8).tube(0.26, 0.18, 0.1, STONE, { at: [0, 0.6, 0] }, 6);
    s.tube(0.18, 0.18, 0.3, '#c4bfb4', { at: [0, 0.7, 0] }, 6);
    glow.box(0.18, 0.18, 0.4, WHITE, { at: [0, 0.76, 0] }, 0.01).box(0.4, 0.18, 0.18, WHITE, { at: [0, 0.76, 0] }, 0.01);
    s.tube(0.08, 0.38, 0.2, STONE, { at: [0, 1.0, 0] }, 6);
    for (let i = 0; i < 6; i++) s.ball(0.05, 0.04, 0.05, STONE, { at: [Math.cos((i * Math.PI) / 3) * 0.37, 1.04, Math.sin((i * Math.PI) / 3) * 0.37] }, 6);
    s.ball(0.07, 0.09, 0.07, '#c4bfb4', { at: [0, 1.27, 0] }, 10).tube(0.001, 0.05, 0.08, '#c4bfb4', { at: [0, 1.33, 0] }, 8);
    s.ball(0.2, 0.04, 0.18, '#6e9e50', { at: [0.12, 0.02, 0.15] }, 9);
  },
  paperLamp(s, glow) {
    // 三腳竹架掛著一顆和紙圓燈
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      s.tube(0.018, 0.022, 1.55, '#b98c50', { at: [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24], rot: [Math.sin(a) * -0.16, 0, Math.cos(a) * 0.16] }, 6);
    }
    s.tube(0.04, 0.04, 0.06, DARK, { at: [0, 1.5, 0] }, 8).tube(0.006, 0.006, 0.12, INK, { at: [0, 1.38, 0] }, 4);
    glow.ball(0.26, 0.32, 0.26, WHITE, { at: [0, 1.0, 0] }, 18);
    for (const y of [0.78, 0.9, 1.0, 1.1, 1.22]) {
      const r = Math.sqrt(Math.max(0, 1 - ((y - 1) / 0.32) ** 2)) * 0.265;
      s.ring(r, 0.008, DARK, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    }
    for (const y of [0.66, 1.3]) s.tube(0.1, 0.1, 0.05, RED, { at: [0, y, 0] }, 14);
    s.ring(0.1, 0.012, GOLD, { at: [0, 0.6, 0], rot: [Math.PI / 2, 0, 0] });
  },

  stepShelf(s, _glow, deco) {
    // 違棚：上層一塊短板，旁邊高低錯開；下面是紙門小櫃
    for (const x of [-0.68, 0.68]) s.box(0.06, 1.66, 0.46, WOOD, { at: [x, 0, 0] }, 0.015);
    s.box(1.42, 0.06, 0.5, DARK, { at: [0, 1.64, 0] }, 0.02).box(1.3, 1.6, 0.03, '#e8d6b4', { at: [0, 0.04, -0.21] }, 0.01);
    s.box(1.3, 0.12, 0.44, DARK, {}, 0.02).box(1.3, 0.05, 0.44, WOOD, { at: [0, 0.7, 0] }, 0.015);
    s.box(0.7, 0.05, 0.4, WOOD, { at: [0, 1.15, 0] }, 0.015).box(0.36, 0.04, 0.36, WOOD, { at: [-0.48, 0.98, 0] }, 0.012).box(0.36, 0.04, 0.36, WOOD, { at: [0.48, 1.34, 0] }, 0.012);
    s.box(0.03, 0.2, 0.03, DARK, { at: [-0.31, 0.98, 0.1] }, 0).box(0.03, 0.2, 0.03, DARK, { at: [0.31, 1.18, 0.1] }, 0);
    // 下層的小紙門
    for (const x of [-0.33, 0.33]) s.box(0.6, 0.5, 0.03, PAPER, { at: [x, 0.16, 0.2] }, 0.01).box(0.6, 0.02, 0.035, DARK, { at: [x, 0.4, 0.2] }, 0).box(0.02, 0.5, 0.035, DARK, { at: [x, 0.16, 0.2] }, 0);
    teaCup(deco, -0.12, 1.2, 0.02, RED);
    teaCup(deco, 0.12, 1.2, 0.02);
    deco.tube(0.08, 0.1, 0.26, INDIGO, { at: [-0.3, 0.75, 0] }, 10).tube(0.03, 0.05, 0.1, INDIGO, { at: [-0.3, 1.0, 0] }, 8).ball(0.05, 0.04, 0.05, '#ff9fb5', { at: [-0.3, 1.13, 0] }, 8);
    deco.box(0.34, 0.08, 0.24, '#7a5236', { at: [0.25, 0.75, 0] }, 0.02).box(0.3, 0.06, 0.2, '#ffe0a8', { at: [0.25, 0.83, 0] }, 0.02);
  },
  tansu(s, _glow, deco) {
    // 抽屜櫃：黑鐵把手的抽屜，上面再架一塊板
    s.box(1.38, 0.86, 0.5, '#b07a4a', {}, 0.02).box(1.42, 0.04, 0.54, DARK, { at: [0, 0.84, 0] }, 0.01);
    for (const [y, cols] of [[0.08, 2], [0.34, 3], [0.6, 2]] as const) {
      for (let i = 0; i < cols; i++) {
        const w = 1.3 / cols;
        const x = -0.65 + w * (i + 0.5);
        s.box(w - 0.04, 0.22, 0.02, '#c99460', { at: [x, y, 0.25] }, 0.01);
        s.ring(0.035, 0.008, INK, { at: [x, y + 0.08, 0.27] }, Math.PI).box(0.1, 0.03, 0.01, INK, { at: [x, y + 0.11, 0.265] }, 0);
      }
    }
    for (const x of [-0.6, 0.6]) s.box(0.05, 0.46, 0.05, DARK, { at: [x, 0.86, -0.18] }, 0.01);
    s.box(1.3, 0.05, 0.3, WOOD, { at: [0, 1.29, -0.1] }, 0.015);
    for (const x of [-0.69, 0.69]) for (const y of [0.1, 0.7]) s.box(0.03, 0.12, 0.12, INK, { at: [x, y, 0.15] }, 0.01);
    teaCup(deco, -0.2, 0.88, 0.08);
    teaCup(deco, 0, 0.88, 0.08, RED);
    deco.ball(0.12, 0.1, 0.12, '#a0704a', { at: [0.3, 0.98, 0.06] }, 12).tube(0.02, 0.02, 0.1, DARK, { at: [0.42, 0.98, 0.06], rot: [0, 0, -1] }, 6);
    deco.tube(0.05, 0.05, 0.22, '#3e3a36', { at: [-0.2, 1.33, -0.1] }, 10).tube(0.07, 0.04, 0.12, '#e8d6b4', { at: [0.2, 1.33, -0.1] }, 10);
  },
  snackCart(s, _glow, deco) {
    // 木頭推車：兩個大輪子、兩層板、小小的布簾屋頂
    s.box(1.0, 0.05, 0.5, WOOD, { at: [0, 0.28, 0] }, 0.015).box(1.0, 0.05, 0.5, WOOD, { at: [0, 0.76, 0] }, 0.015);
    for (const x of [-0.47, 0.47]) for (const z of [-0.22, 0.22]) s.box(0.04, 1.06, 0.04, DARK, { at: [x, 0.04, z] }, 0.01);
    for (const x of [-0.5, 0.5]) {
      s.ring(0.17, 0.025, DARK, { at: [x * 1.1, 0.17, 0], rot: [0, Math.PI / 2, 0] });
      for (let i = 0; i < 4; i++) s.box(0.02, 0.32, 0.02, WOOD, { at: [x * 1.1, 0.01, 0], rot: [(i * Math.PI) / 4, 0, 0] }, 0);
    }
    s.box(1.1, 0.04, 0.6, DARK, { at: [0, 1.08, 0] }, 0.01);
    for (let i = 0; i < 5; i++) s.box(0.2, 0.2, 0.01, i % 2 ? PAPER : INDIGO, { at: [-0.44 + i * 0.22, 0.88, 0.3] }, 0.005);
    s.tube(0.015, 0.015, 0.5, DARK, { at: [0.5, 0.76, 0], rot: [0, 0, -1.2] }, 6);
    for (let i = 0; i < 3; i++) {
      const x = -0.26 + i * 0.26;
      deco.tube(0.004, 0.004, 0.18, WOOD, { at: [x, 0.8, 0], rot: [0, 0, 0.3] }, 4);
      for (const [k, c] of [[0, '#ff9fb5'], [1, WHITE], [2, MATCHA]] as const) deco.ball(0.035, 0.035, 0.035, c, { at: [x - 0.02 - k * 0.02, 0.84 + k * 0.045, 0] }, 8);
      deco.tube(0.08, 0.06, 0.06, i === 1 ? RED : INK, { at: [x, 0.33, 0] }, 12).ball(0.06, 0.04, 0.06, '#c9a870', { at: [x, 0.4, 0] }, 9);
    }
  },

  luckyCat(s) {
    // 舉起一隻手招客人的白貓，脖子上有紅項圈和鈴鐺
    s.box(0.5, 0.12, 0.4, RED, {}, 0.04);
    s.ball(0.26, 0.3, 0.24, WHITE, { at: [0, 0.42, 0] }, 18).ball(0.25, 0.22, 0.22, WHITE, { at: [0, 0.82, 0.02] }, 18);
    for (const side of [-1, 1]) {
      s.tube(0.001, 0.09, 0.14, WHITE, { at: [side * 0.15, 0.97, 0], rot: [0, 0, side * -0.3] }, 8).tube(0.001, 0.05, 0.08, '#ffb3c6', { at: [side * 0.15, 0.99, 0.03], rot: [0, 0, side * -0.3] }, 8);
      s.ball(0.035, 0.022, 0.02, INK, { at: [side * 0.09, 0.84, 0.22] }, 8);
      s.ball(0.04, 0.025, 0.02, '#ffb3c6', { at: [side * 0.15, 0.77, 0.2] }, 8);
    }
    s.ball(0.025, 0.018, 0.02, '#ff7a9c', { at: [0, 0.78, 0.24] }, 8);
    s.ring(0.17, 0.03, RED, { at: [0, 0.64, 0.02], rot: [Math.PI / 2 - 0.2, 0, 0] }).ball(0.05, 0.05, 0.05, GOLD, { at: [0, 0.6, 0.2] }, 10);
    s.ball(0.07, 0.16, 0.07, WHITE, { at: [0.24, 0.95, 0.06], rot: [0, 0, -0.25] }, 12).ball(0.075, 0.06, 0.06, WHITE, { at: [0.27, 1.1, 0.06] }, 10);
    s.ball(0.08, 0.1, 0.07, WHITE, { at: [-0.14, 0.45, 0.2] }, 10).tube(0.1, 0.1, 0.02, GOLD, { at: [-0.14, 0.45, 0.27], rot: [Math.PI / 2, 0, 0] }, 16);
    s.ball(0.06, 0.05, 0.05, '#ffb347', { at: [0.1, 0.68, -0.18] }, 8).ball(0.07, 0.05, 0.05, INK, { at: [-0.12, 0.6, -0.2] }, 8);
  },
  taiko(s) {
    // 大太鼓：鼓面朝前，架在交叉的木架上，旁邊兩根鼓棒
    const drum = new Shape().ball(0.42, 0.42, 0.34, '#a0522d', {}, 20);
    for (const z of [-0.3, 0.3]) {
      drum.tube(0.38, 0.38, 0.04, '#f3e3c3', { at: [0, 0, z - 0.02], rot: [Math.PI / 2, 0, 0] }, 24);
      ring(14, (a) => drum.ball(0.02, 0.02, 0.02, GOLD, { at: [Math.cos(a) * 0.38, Math.sin(a) * 0.38, z * 0.98] }, 6));
    }
    drum.put(new Shape().ball(0.11, 0.11, 0.01, RED, {}, 12), { at: [0, 0, 0.33] });
    s.put(drum, { at: [0, 0.68, 0] });
    for (const side of [-1, 1]) {
      s.box(0.08, 0.9, 0.08, INK, { at: [side * 0.26, 0, 0], rot: [0, 0, side * 0.45] }, 0.02);
      s.box(0.08, 0.9, 0.08, INK, { at: [side * -0.12, 0, 0], rot: [0, 0, side * -0.45] }, 0.02);
    }
    s.box(0.9, 0.06, 0.5, INK, {}, 0.02);
    for (const side of [-1, 1]) s.tube(0.02, 0.025, 0.5, WOOD, { at: [side * 0.42, 0.1, 0.32], rot: [0.2, 0, side * 1.2] }, 6).ball(0.035, 0.035, 0.035, WOOD, { at: [side * 0.42 + side * 0.46, 0.28, 0.42] }, 8);
  },
  daruma(s) {
    // 圓滾滾的紅色不倒翁，白臉、大眼睛、金色花紋
    s.ball(0.34, 0.4, 0.32, RED, { at: [0, 0.4, 0] }, 20);
    s.ball(0.2, 0.18, 0.08, '#fff3e3', { at: [0, 0.52, 0.26] }, 16);
    for (const side of [-1, 1]) {
      s.ball(0.055, 0.055, 0.02, WHITE, { at: [side * 0.08, 0.56, 0.33] }, 10);
      if (side < 0) s.ball(0.03, 0.03, 0.02, INK, { at: [side * 0.08, 0.56, 0.345] }, 8);
      s.box(0.1, 0.02, 0.015, INK, { at: [side * 0.08, 0.63, 0.335], rot: [0, 0, side * -0.3] }, 0);
      s.ball(0.07, 0.025, 0.015, INK, { at: [side * 0.05, 0.45, 0.33], rot: [0, 0, side * 0.4] }, 8);
    }
    s.ball(0.16, 0.08, 0.03, GOLD, { at: [0, 0.25, 0.3] }, 12).ball(0.1, 0.05, 0.02, '#fff3e3', { at: [0, 0.25, 0.325] }, 10);
    s.ring(0.2, 0.015, GOLD, { at: [0, 0.4, 0.02], rot: [0.25, 0, 0] });
  },
  bambooFountain(s) {
    // 添水：竹筒蓄水後敲到石頭；前面是石盆和小水池
    disc(s, 0.55, 0.36, '#8e8a80', 0.05, 0.05, 0.03);
    s.stir(ripple([0.05, 0, 0.05], 0.46), () => disc(s, 0.46, 0.28, '#7fcbe4', 0.05, 0.05, 0.035));
    s.tube(0.2, 0.24, 0.28, STONE, { at: [-0.35, 0, -0.15] }, 10).tube(0.16, 0.16, 0.02, '#5bb7d6', { at: [-0.35, 0.27, -0.15] }, 12).stir(ripple([-0.35, 0.27, -0.15], 0.16));
    for (const x of [0.12, 0.32]) s.tube(0.03, 0.03, 0.55, '#7fb24e', { at: [x, 0, -0.18] }, 8);
    s.tube(0.012, 0.012, 0.26, DARK, { at: [0.1, 0.42, -0.18], rot: [0, 0, -Math.PI / 2] }, 5);
    s.tube(0.055, 0.05, 0.7, '#8fc25a', { at: [-0.02, 0.32, -0.18], rot: [0, 0, 1.15] }, 10).tube(0.056, 0.056, 0.02, '#5c8f36', { at: [0.2, 0.42, -0.18], rot: [0, 0, 1.15] }, 10).stir(swing([0.2, 0.42, -0.18], 0.17, 1.1), 2);
    // 水從上面的竹管滴下來
    for (let k = 0; k < 3; k++) s.ball(0.016, 0.04, 0.016, '#d8f2ff', { at: [-0.08, 0.64 - k * 0.012, -0.15] }, 6).stir(stream([-0.08, 0.64 - k * 0.012, -0.15], [0, -0.3, 0], 1.2));
    s.tube(0.04, 0.04, 0.5, '#7fb24e', { at: [-0.55, 0.55, -0.15], rot: [0, 0, -1.3] }, 8);
    s.tube(0.035, 0.035, 0.7, '#7fb24e', { at: [-0.6, 0, -0.15] }, 8);
    for (const [x, z, r] of [[0.45, 0.25, 0.09], [0.32, 0.32, 0.06], [-0.2, 0.3, 0.07]] as const) s.ball(r, r * 0.6, r, '#d0ccc2', { at: [x, 0.03, z] }, 8);
  },
  zenGarden(s) {
    // 枯山水：木框裡的白沙耙出波紋，三顆石頭和青苔
    s.box(1.6, 0.14, 1.2, '#a8784a', {}, 0.02).box(1.48, 0.15, 1.08, '#f1ebdc', {}, 0.01);
    for (let i = 0; i < 9; i++) s.box(1.44, 0.152, 0.02, '#ddd5c2', { at: [0, 0, -0.48 + i * 0.12] }, 0);
    for (const [x, z, r] of [[-0.35, -0.1, 0.22], [0.3, 0.15, 0.16], [0.42, -0.25, 0.1]] as const) {
      for (let k = 1; k <= 3; k++) s.ring(r + k * 0.06, 0.012, '#ddd5c2', { at: [x, 0.155, z], rot: [Math.PI / 2, 0, 0] });
      disc(s, r + 0.18, r + 0.18, '#f1ebdc', x, z, 0.151);
      s.ball(r, r * 0.9, r * 0.8, '#8e8a80', { at: [x, 0.15, z], rot: [0, x * 3, 0.2] }, 10).ball(r * 0.6, r * 0.25, r * 0.5, '#6aa84f', { at: [x - r * 0.3, 0.15 + r * 0.7, z] }, 8);
    }
    s.tube(0.006, 0.006, 0.6, WOOD, { at: [-0.7, 0.15, 0.5], rot: [0, 0, 0.9] }, 4).box(0.2, 0.03, 0.04, WOOD, { at: [-0.25, 0.48, 0.5] }, 0.01);
  },
  pagoda(s, glow) {
    // 五重塔：一層比一層小，每層有上翹的屋頂，頂端是金色相輪
    s.box(1.1, 0.15, 1.1, STONE, {}, 0.02);
    let y = 0.15;
    for (let i = 0; i < 5; i++) {
      const half = 0.42 - i * 0.055;
      s.box(half * 1.3, 0.24, half * 1.3, i % 2 ? '#f3e3c3' : RED, { at: [0, y, 0] }, 0.01);
      glow.box(0.1, 0.12, 0.02, WHITE, { at: [0, y + 0.06, half * 0.66] }, 0.005);
      roof(s, y + 0.24, half, '#3e4a5a');
      y += 0.37;
    }
    s.tube(0.02, 0.02, 0.5, GOLD, { at: [0, y, 0] }, 8);
    for (let k = 0; k < 6; k++) s.ring(0.05 - k * 0.004, 0.012, GOLD, { at: [0, y + 0.08 + k * 0.06, 0], rot: [Math.PI / 2, 0, 0] });
    s.ball(0.04, 0.05, 0.04, GOLD, { at: [0, y + 0.5, 0] }, 8);
  },
};
