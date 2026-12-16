// 「草莓甜點屋」家具的模型。中心在原點、正面朝 +z；會發光的零件放進 glow。
import * as THREE from 'three';
import { SOFA_OFFSET } from '../layout.ts';
import type { SweetKind } from '../furniture.ts';
import { foodShape } from './food.ts';
import { Shape } from './shape.ts';

const RED = '#ff3355';
const PINK = '#ff8fb3';
const PALE = '#ffd3e0';
const CREAM = '#fff6e6';
const WHITE = '#ffffff';
const LEAF = '#3fbf5a';
const LEAF_LIGHT = '#6fdc7c';
const GOLD = '#ffc53d';
const CHOCO = '#6b3420';
const BISCUIT = '#e8a654';
const MINT = '#5fd6c3';
const CANDY = [RED, '#ffd23f', MINT, '#8f7bff', '#ff9a3d'];

const ring = (count: number, place: (angle: number, i: number) => void) => {
  for (let i = 0; i < count; i++) place((i * Math.PI * 2) / count, i);
};

/** 草莓：尖端朝下，size 是半徑。小顆的（seeds = false）用很多次，所以做得簡單。 */
function berry(size: number, seeds = true): Shape {
  const detail = seeds ? 18 : 9;
  const s = new Shape().ball(size, size * 0.85, size, RED, { at: [0, size * 0.35, 0] }, detail).ball(size * 0.72, size * 1.05, size * 0.72, RED, { at: [0, -size * 0.1, 0] }, detail);
  if (!seeds) return s.ball(size * 0.62, size * 0.16, size * 0.62, LEAF, { at: [0, size * 1.14, 0] }, 6);
  for (const [y, r, n] of [[0.55, 0.97, 7], [0.1, 0.98, 8], [-0.45, 0.73, 6]] as const) {
    ring(n, (a) => s.ball(size * 0.045, size * 0.08, size * 0.045, '#ffe27a', { at: [Math.cos(a + y) * size * r, size * y, Math.sin(a + y) * size * r] }, 6));
  }
  ring(6, (a) => s.ball(size * 0.4, size * 0.07, size * 0.16, LEAF, { at: [Math.cos(a) * size * 0.36, size * 1.17, Math.sin(a) * size * 0.36], rot: [0, -a, -0.25] }, 10));
  return s.tube(size * 0.07, size * 0.09, size * 0.32, LEAF, { at: [0, size * 1.15, 0] }, 8);
}

/** 愛心的板子，底端在原點、正面朝 +z；round 是邊緣的圓角。 */
function heart(size: number, depth: number, color: string, round = Math.min(depth, size * 0.12)): Shape {
  const k = size - round * 2;
  const outline = new THREE.Shape();
  outline.moveTo(0, 0);
  outline.bezierCurveTo(-0.14 * k, 0.16 * k, -0.52 * k, 0.4 * k, -0.52 * k, 0.69 * k);
  outline.bezierCurveTo(-0.52 * k, 1.04 * k, -0.1 * k, 1.08 * k, 0, 0.78 * k);
  outline.bezierCurveTo(0.1 * k, 1.08 * k, 0.52 * k, 1.04 * k, 0.52 * k, 0.69 * k);
  outline.bezierCurveTo(0.52 * k, 0.4 * k, 0.14 * k, 0.16 * k, 0, 0);
  const plate = new THREE.ExtrudeGeometry(outline, { depth, steps: 1, curveSegments: 8, bevelEnabled: round > 0, bevelThickness: round, bevelSize: round, bevelSegments: 3 });
  return new Shape().add(plate, color, { at: [0, round, -depth / 2] });
}

function rose(s: Shape, x: number, y: number, z: number, r: number, color: string): void {
  s.ball(r, r * 0.85, r, color, { at: [x, y, z] }, 10).ball(r * 0.55, r * 0.5, r * 0.55, PALE, { at: [x, y + r * 0.5, z] }, 8);
}

// ---------- 座位 ----------

interface SeatLook {
  rug: [string, string];
  frame: string;
  cushion: string;
  arm: string;
  top: string;
  edge: string;
  leg: string;
  stool: string;
  /** 靠背和裝飾；原點是沙發中心 */
  back(s: Shape): void;
  /** 桌上的小擺設 */
  center(): Shape;
}

/** 和原本的座位同樣大小，客人坐的位置才對得上。 */
function seatSet(s: Shape, look: SeatLook): void {
  s.box(2.15, 0.025, 1.95, look.rug[0], { at: [-0.4, 0, 0] }, 0.01);
  s.box(2.0, 0.03, 1.8, look.rug[1], { at: [-0.4, 0, 0] }, 0.01);

  const sofa = new Shape().box(0.88, 0.2, 1.62, look.frame, { at: [0, 0.1, 0] }, 0.06);
  for (const dx of [-0.34, 0.34]) for (const dz of [-0.68, 0.68]) sofa.ball(0.07, 0.07, 0.07, GOLD, { at: [dx, 0.06, dz] }, 10);
  for (const dz of [-0.36, 0.36]) sofa.box(0.72, 0.2, 0.7, look.cushion, { at: [0.08, 0.28, dz] }, 0.09);
  for (const dz of [-0.83, 0.83]) {
    sofa.box(0.84, 0.42, 0.17, look.arm, { at: [0, 0.16, dz] }, 0.08);
    sofa.tube(0.12, 0.12, 0.86, look.arm, { at: [-0.43, 0.6, dz], rot: [0, 0, -Math.PI / 2] }, 14);
  }
  look.back(sofa);
  s.put(sofa, { at: [SOFA_OFFSET, 0, 0] });

  s.box(0.86, 0.06, 1.32, look.edge, { at: [0, 0.6, 0] }, 0.03);
  s.box(0.8, 0.085, 1.24, look.top, { at: [0, 0.6, 0] }, 0.04);
  s.tube(0.08, 0.1, 0.6, look.leg, {}, 14).tube(0.1, 0.32, 0.08, look.leg, {}, 18);
  s.put(look.center(), { at: [0.12, 0.685, -0.46] });

  const [ox, oz] = [0.72, 0.15];
  s.tube(0.23, 0.2, 0.12, look.stool, { at: [ox, 0.34, oz] }).tube(0.05, 0.06, 0.32, look.leg, { at: [ox, 0.04, oz] }, 10).tube(0.1, 0.17, 0.06, look.leg, { at: [ox, 0, oz] });
}

const BERRY_SEAT: SeatLook = {
  rug: [WHITE, '#ffb3c6'], frame: WHITE, cushion: RED, arm: '#ff5f7c', top: CREAM, edge: LEAF, leg: WHITE, stool: RED,
  back(s) {
    for (const dz of [-0.4, 0.4]) {
      s.ball(0.2, 0.44, 0.42, RED, { at: [-0.33, 0.66, dz] }, 18);
      for (const [y, z] of [[0.85, -0.16], [0.85, 0.16], [0.68, 0], [0.6, -0.24], [0.6, 0.24]] as const) s.ball(0.02, 0.035, 0.02, '#ffe27a', { at: [-0.14 - Math.abs(z) * 0.12, y, dz + z] }, 6);
      ring(5, (a) => s.ball(0.07, 0.03, 0.15, LEAF, { at: [-0.33 + Math.sin(a) * 0.08, 1.07, dz + Math.cos(a) * 0.13], rot: [0, a, 0] }, 8));
    }
  },
  center: () => berry(0.1, false).tube(0.12, 0.09, 0.03, WHITE, { at: [0, -0.12, 0] }),
};

const CAKE_SEAT: SeatLook = {
  rug: ['#ffe3a8', CREAM], frame: BISCUIT, cushion: CREAM, arm: PINK, top: PINK, edge: WHITE, leg: BISCUIT, stool: CREAM,
  back(s) {
    s.box(0.26, 0.34, 1.6, '#ffe08a', { at: [-0.33, 0.28, 0] }, 0.05);
    s.box(0.28, 0.1, 1.62, RED, { at: [-0.33, 0.6, 0] }, 0.03);
    s.box(0.26, 0.18, 1.6, '#ffe08a', { at: [-0.33, 0.69, 0] }, 0.05);
    s.box(0.32, 0.12, 1.66, WHITE, { at: [-0.33, 0.85, 0] }, 0.05);
    for (let i = 0; i < 6; i++) {
      s.ball(0.07, 0.09, 0.09, WHITE, { at: [-0.17, 0.84, -0.68 + i * 0.272] }, 10);
      if (i % 2) s.put(berry(0.1, false), { at: [-0.33, 1.04, -0.82 + i * 0.272] });
      else s.ball(0.12, 0.09, 0.12, WHITE, { at: [-0.33, 0.99, -0.55 + i * 0.272] }, 12);
    }
  },
  center: () => foodShape('cake'),
};

const HEART_SEAT: SeatLook = {
  rug: [PINK, '#ffe3ec'], frame: '#c93a6a', cushion: PINK, arm: '#ff6f9c', top: WHITE, edge: PINK, leg: GOLD, stool: PINK,
  back(s) {
    for (const dz of [-0.4, 0.4]) {
      s.put(heart(0.84, 0.1, '#ff4f86'), { at: [-0.33, 0.3, dz], rot: [0, Math.PI / 2, 0] });
      s.put(heart(0.4, 0.04, PALE), { at: [-0.18, 0.54, dz], rot: [0, Math.PI / 2, 0] });
    }
  },
  center: () => {
    const s = new Shape().tube(0.05, 0.07, 0.16, WHITE, {}, 12);
    for (const [x, z] of [[0, 0], [0.06, 0.04], [-0.06, 0.03], [0, -0.06]] as const) rose(s, x, 0.21, z, 0.05, RED);
    return s;
  },
};

// ---------- 地毯 ----------

/** 平面圖案：由下往上疊幾層薄片。 */
const disc = (s: Shape, rx: number, rz: number, color: string, x: number, z: number, top: number, rot = 0) => s.tube(1, 1, top, color, { at: [x, 0, z], rot: [0, rot, 0], scale: [rx, 1, rz] }, 28);

const heartFlat = (s: Shape, size: number, color: string, top: number) => s.put(heart(size, 0.004, color, 0), { at: [0, top, size * 0.45], rot: [-Math.PI / 2, 0, 0] });

// ---------- 全部 30 件 ----------

type Build = (s: Shape, glow: Shape) => void;

export const SWEET_MODELS: Record<SweetKind, Build> = {
  berrySeat: (s) => seatSet(s, BERRY_SEAT),
  cakeSeat: (s) => seatSet(s, CAKE_SEAT),
  heartSeat: (s) => seatSet(s, HEART_SEAT),

  berryRug(s) {
    disc(s, 0.92, 0.72, '#ff6d88', 0, -0.06, 0.012);
    disc(s, 0.62, 0.74, '#ff6d88', 0, 0.22, 0.0125);
    for (const [x, z] of [[-0.5, -0.1], [0, 0], [0.5, -0.1], [-0.28, 0.35], [0.28, 0.35], [0, 0.68]] as const) disc(s, 0.045, 0.08, '#ffe9a0', x, z, 0.016);
    for (const a of [-1, -0.5, 0, 0.5, 1]) disc(s, 0.13, 0.28, LEAF, a * 0.5, -0.7 + Math.abs(a) * 0.05, 0.018, a * -0.8);
  },
  heartRug(s) {
    heartFlat(s, 1.86, WHITE, 0.012);
    heartFlat(s, 1.66, PINK, 0.016);
    heartFlat(s, 0.8, PALE, 0.019);
  },
  cookieRug(s) {
    disc(s, 0.84, 0.84, '#d38a3c', 0, 0, 0.012);
    disc(s, 0.76, 0.76, '#f0b565', 0, 0, 0.016);
    for (const [x, z, r] of [[0.1, 0.1, 0.1], [-0.4, 0.2, 0.09], [0.42, -0.2, 0.11], [-0.15, -0.42, 0.1], [0.3, 0.46, 0.08], [-0.28, 0.54, 0.07], [0.2, -0.58, 0.07], [-0.55, -0.15, 0.07]] as const) disc(s, r, r * 0.85, CHOCO, x, z, 0.019, x);
  },
  picnicRug(s) {
    s.box(2.6, 0.012, 1.8, WHITE, {}, 0.01);
    for (let i = 0; i < 5; i++) s.box(0.26, 0.015, 1.8, '#ff9db5', { at: [-1.04 + i * 0.52, 0, 0] }, 0.01);
    for (let j = 0; j < 3; j++) {
      s.box(2.6, 0.017, 0.28, '#ff9db5', { at: [0, 0, -0.6 + j * 0.6] }, 0.01);
      for (let i = 0; i < 5; i++) s.box(0.26, 0.019, 0.28, '#ff5f80', { at: [-1.04 + i * 0.52, 0, -0.6 + j * 0.6] }, 0.01);
    }
  },

  berryPot(s) {
    s.tube(0.26, 0.19, 0.32, WHITE).tube(0.28, 0.28, 0.07, PINK, { at: [0, 0.28, 0] });
    ring(9, (a, i) => s.ball(0.17, 0.05, 0.12, i % 2 ? LEAF : LEAF_LIGHT, { at: [Math.cos(a) * 0.17, 0.47 + (i % 3) * 0.07, Math.sin(a) * 0.17], rot: [0, -a, 0.3] }, 10));
    ring(5, (a) => s.put(berry(0.07, false), { at: [Math.cos(a + 0.5) * 0.27, 0.4, Math.sin(a + 0.5) * 0.27] }));
    ring(3, (a) => s.ball(0.04, 0.02, 0.04, WHITE, { at: [Math.cos(a) * 0.1, 0.66, Math.sin(a) * 0.1] }, 8));
  },
  roseStand(s) {
    s.tube(0.2, 0.26, 0.1, WHITE).tube(0.09, 0.12, 0.8, WHITE, { at: [0, 0.1, 0] }).tube(0.24, 0.12, 0.14, WHITE, { at: [0, 0.88, 0] });
    s.ring(0.12, 0.025, GOLD, { at: [0, 0.5, 0], rot: [Math.PI / 2, 0, 0] });
    s.ball(0.3, 0.28, 0.3, LEAF, { at: [0, 1.2, 0] }, 14);
    for (const [y, r, n] of [[1.08, 0.27, 7], [1.28, 0.25, 6], [1.44, 0.12, 3]] as const) ring(n, (a, i) => rose(s, Math.cos(a + y) * r, y, Math.sin(a + y) * r, 0.09, i % 2 ? RED : '#ff6f9c'));
  },
  berryTower(s) {
    s.tube(0.05, 0.05, 1.25, '#c98650');
    for (const [y, r] of [[0.02, 0.38], [0.45, 0.3], [0.85, 0.21]] as const) {
      s.tube(r, r * 0.78, 0.2, '#d9825a', { at: [0, y, 0] }).tube(r * 1.04, r * 1.04, 0.05, '#eb9a70', { at: [0, y + 0.17, 0] });
      ring(8, (a, i) => {
        s.ball(0.1, 0.07, 0.1, i % 2 ? LEAF : LEAF_LIGHT, { at: [Math.cos(a) * r * 0.75, y + 0.26, Math.sin(a) * r * 0.75] }, 8);
        if (i % 2) s.put(berry(0.06, false), { at: [Math.cos(a) * r * 1.05, y + 0.18, Math.sin(a) * r * 1.05] });
      });
    }
    s.ball(0.14, 0.12, 0.14, LEAF_LIGHT, { at: [0, 1.2, 0] }, 10).put(berry(0.09), { at: [0, 1.32, 0] });
  },
  cherryTree(s) {
    s.box(0.8, 0.34, 0.8, WHITE, {}, 0.06).box(0.82, 0.07, 0.82, PINK, { at: [0, 0.29, 0] }, 0.03).box(0.7, 0.03, 0.7, CHOCO, { at: [0, 0.34, 0] }, 0.01);
    s.tube(0.06, 0.11, 1.0, '#8a5238', { at: [0, 0.34, 0], rot: [0, 0, 0.06] }, 10);
    s.tube(0.03, 0.05, 0.55, '#8a5238', { at: [0, 1.05, 0], rot: [0, 0, -0.75] }, 8).tube(0.03, 0.05, 0.5, '#8a5238', { at: [-0.05, 1.1, 0], rot: [0.5, 0, 0.7] }, 8);
    for (const [x, y, z, r, c] of [[0, 1.9, 0, 0.42, '#ffb7cf'], [0.34, 1.6, 0.08, 0.3, '#ff9fc0'], [-0.36, 1.62, 0.05, 0.31, '#ffc9dc'], [0, 1.6, 0.32, 0.3, '#ffd9e6'], [0.05, 1.62, -0.3, 0.3, '#ff9fc0']] as const) s.ball(r, r * 0.8, r, c, { at: [x, y, z] }, 14);
    ring(11, (a, i) => s.ball(0.045, 0.045, 0.03, i % 2 ? WHITE : '#ff6f9c', { at: [Math.cos(a) * 0.5, 1.6 + (i % 4) * 0.12, Math.sin(a) * 0.46] }, 8));
    ring(6, (a) => s.ball(0.035, 0.01, 0.03, '#ffb7cf', { at: [Math.cos(a) * 0.25, 0.375, Math.sin(a) * 0.25] }, 6));
  },

  berryLamp(s, glow) {
    s.tube(0.22, 0.25, 0.06, WHITE).tube(0.03, 0.03, 1.12, GOLD, { at: [0, 0.05, 0] }, 10);
    s.put(berry(0.25), { at: [0, 1.38, 0] });
    glow.tube(0.14, 0.16, 0.06, WHITE, { at: [0, 1.07, 0] });
  },
  coneLamp(s, glow) {
    s.tube(0.2, 0.25, 0.07, PINK).tube(0.21, 0.05, 0.85, BISCUIT, { at: [0, 0.06, 0] });
    for (let i = 0; i < 4; i++) s.ring(0.085 + i * 0.037, 0.012, '#c97f35', { at: [0, 0.25 + i * 0.19, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.25, 0.22, 0.09, '#d48c3e', { at: [0, 0.88, 0] });
    glow.ball(0.26, 0.15, 0.26, WHITE, { at: [0, 1.06, 0] }).ball(0.2, 0.13, 0.2, WHITE, { at: [0, 1.23, 0] }).ball(0.13, 0.12, 0.13, WHITE, { at: [0, 1.38, 0] });
    s.ball(0.07, 0.07, 0.07, RED, { at: [0, 1.53, 0] }, 10);
  },
  candyLamp(s, glow) {
    s.tube(0.19, 0.22, 0.09, WHITE, { at: [-0.12, 0, 0] });
    for (let i = 0; i < 9; i++) s.tube(0.055, 0.055, 0.16, i % 2 ? WHITE : RED, { at: [-0.12, 0.08 + i * 0.16, 0] }, 12);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI - (i / 6) * Math.PI;
      s.ball(0.06, 0.06, 0.06, i % 2 ? WHITE : RED, { at: [0.06 + Math.cos(a) * 0.18, 1.54 + Math.sin(a) * 0.18, 0] }, 10);
    }
    s.tube(0.02, 0.02, 0.1, GOLD, { at: [0.24, 1.42, 0] }, 8).tube(0.05, 0.13, 0.08, GOLD, { at: [0.24, 1.36, 0] });
    glow.ball(0.12, 0.13, 0.12, WHITE, { at: [0.24, 1.27, 0] });
    s.put(heart(0.2, 0.04, PINK), { at: [-0.12, 0.8, 0.07] });
  },

  jamShelf(s) {
    for (const x of [-0.6, 0.6]) s.box(0.07, 1.5, 0.42, WHITE, { at: [x, 0, 0] }, 0.03);
    s.box(1.2, 1.4, 0.04, PALE, { at: [0, 0.06, -0.19] }, 0.02);
    for (const [row, y] of [0.08, 0.55, 1.02].entries()) {
      s.box(1.18, 0.06, 0.42, WHITE, { at: [0, y, 0] }, 0.02);
      for (let i = 0; i < 5; i++) {
        const [x, color] = [-0.44 + i * 0.22, CANDY[(i + row) % 5]!];
        s.tube(0.08, 0.08, 0.19, color, { at: [x, y + 0.06, 0.04] }, 12).tube(0.085, 0.09, 0.05, row % 2 ? RED : WHITE, { at: [x, y + 0.25, 0.04] }, 12);
      }
    }
    s.box(1.36, 0.09, 0.5, PINK, { at: [0, 1.48, 0] }, 0.04);
    for (let i = 0; i < 7; i++) s.ball(0.09, 0.08, 0.04, i % 2 ? WHITE : PINK, { at: [-0.54 + i * 0.18, 1.47, 0.24] }, 10);
  },
  cakeCase(s) {
    s.box(1.36, 0.5, 0.66, PINK, {}, 0.05).box(1.2, 0.3, 0.04, PALE, { at: [0, 0.1, 0.33] }, 0.02);
    for (const x of [-0.65, 0.65]) for (const z of [-0.3, 0.3]) s.tube(0.025, 0.025, 0.78, GOLD, { at: [x, 0.5, z] }, 8);
    const cakes = ['cake', 'pudding', 'cookie'] as const;
    for (const [row, y] of [0.5, 0.88].entries()) {
      s.box(1.32, 0.04, 0.62, WHITE, { at: [0, y, 0] }, 0.015);
      for (let i = 0; i < 4; i++) s.put(foodShape(cakes[(i + row) % 3]!), { at: [-0.48 + i * 0.32, y + 0.04, 0.08], scale: [0.95, 0.95, 0.95] });
    }
    s.box(1.42, 0.08, 0.72, WHITE, { at: [0, 1.26, 0] }, 0.03);
    for (let i = 0; i < 8; i++) s.ball(0.09, 0.07, 0.04, i % 2 ? RED : WHITE, { at: [-0.62 + i * 0.178, 1.26, 0.35] }, 10);
  },
  teaCart(s) {
    for (const y of [0.22, 0.68]) s.box(0.95, 0.05, 0.56, y > 0.5 ? CREAM : PINK, { at: [0, y, 0] }, 0.02).box(1, 0.03, 0.6, GOLD, { at: [0, y - 0.02, 0] }, 0.01);
    for (const x of [-0.45, 0.45]) {
      for (const z of [-0.25, 0.25]) {
        s.tube(0.02, 0.02, 0.8, GOLD, { at: [x, 0.08, z] }, 8);
        s.tube(0.09, 0.09, 0.04, CHOCO, { at: [x, 0.09, z - 0.02], rot: [Math.PI / 2, 0, 0] }, 14);
      }
      s.box(0.03, 0.03, 0.52, GOLD, { at: [x, 0.87, 0] }, 0.01);
    }
    s.ball(0.15, 0.13, 0.15, WHITE, { at: [-0.22, 0.86, 0] }).tube(0.02, 0.035, 0.18, WHITE, { at: [-0.11, 0.85, 0], rot: [0, 0, -0.9] }, 8).ring(0.08, 0.018, RED, { at: [-0.37, 0.87, 0] });
    s.ball(0.035, 0.035, 0.035, RED, { at: [-0.22, 1.0, 0] }, 8);
    s.put(foodShape('cake'), { at: [0.2, 0.73, -0.06] }).put(foodShape('fruitTea'), { at: [0.28, 0.73, 0.15], scale: [0.6, 0.6, 0.6] });
    s.put(foodShape('cookie'), { at: [-0.22, 0.27, 0.04] }).put(foodShape('pudding'), { at: [0.2, 0.27, 0.04] });
  },
  giftTable(s) {
    s.tube(0.42, 0.42, 0.05, WHITE, { at: [0, 0.5, 0] }, 24).tube(0.43, 0.46, 0.4, PALE, { at: [0, 0.12, 0] }, 24).tube(0.46, 0.46, 0.03, PINK, { at: [0, 0.1, 0] }, 24).tube(0.3, 0.3, 0.1, CHOCO);
    const gift = (w: number, h: number, box: string, ribbon: string) => new Shape().box(w, h, w, box, {}, 0.02).box(w + 0.01, h + 0.005, 0.05, ribbon, {}, 0.01).box(0.05, h + 0.005, w + 0.01, ribbon, {}, 0.01)
      .ball(0.06, 0.035, 0.03, ribbon, { at: [-0.05, h + 0.03, 0], rot: [0, 0, 0.4] }, 8).ball(0.06, 0.035, 0.03, ribbon, { at: [0.05, h + 0.03, 0], rot: [0, 0, -0.4] }, 8);
    s.put(gift(0.34, 0.26, RED, '#ffd23f'), { at: [-0.12, 0.55, -0.08], rot: [0, 0.3, 0] });
    s.put(gift(0.22, 0.18, MINT, WHITE), { at: [0.19, 0.55, 0.08], rot: [0, -0.4, 0] });
    s.put(gift(0.2, 0.15, '#8f7bff', PALE), { at: [-0.12, 0.82, -0.08], rot: [0, 0.9, 0] });
  },
  bookShelf(s) {
    for (const x of [-0.5, 0.5]) s.box(0.07, 1.4, 0.42, BISCUIT, { at: [x, 0, 0] }, 0.02);
    s.box(1, 1.36, 0.04, '#f6c98a', { at: [0, 0.02, -0.19] }, 0.01);
    for (const [row, y] of [0.06, 0.5, 0.94].entries()) {
      s.box(1, 0.05, 0.42, BISCUIT, { at: [0, y, 0] }, 0.02);
      for (let i = 0; i < 7; i++) {
        if (row === 1 && i > 4) continue;
        const h = 0.27 + ((i * 3 + row) % 3) * 0.035;
        s.box(0.085, h, 0.27, CANDY[(i * 2 + row) % 5]!, { at: [-0.38 + i * 0.115, y + 0.05, 0.02], rot: [0, 0, i === 4 ? -0.1 : 0] }, 0.01);
      }
    }
    s.put(berry(0.09), { at: [0.32, 0.66, 0.05] });
    s.box(1.1, 0.07, 0.48, WHITE, { at: [0, 1.38, 0] }, 0.03);
    for (let i = 0; i < 6; i++) s.ball(0.1, 0.06, 0.05, WHITE, { at: [-0.45 + i * 0.18, 1.37, 0.23] }, 10);
  },

  jukebox(s, glow) {
    s.box(0.86, 1.0, 0.52, RED, {}, 0.06).tube(0.43, 0.43, 0.52, RED, { at: [0, 1.0, -0.26], rot: [Math.PI / 2, 0, 0] }, 24);
    s.box(0.92, 0.1, 0.58, CHOCO, {}, 0.03);
    glow.ring(0.36, 0.035, WHITE, { at: [0, 1.0, 0.27] }, Math.PI);
    for (const x of [-0.36, 0.36]) glow.box(0.07, 0.8, 0.04, WHITE, { at: [x, 0.2, 0.26] }, 0.02);
    s.tube(0.27, 0.27, 0.02, '#2b2233', { at: [0, 1.0, 0.26], rot: [Math.PI / 2, 0, 0] }, 24).tube(0.09, 0.09, 0.03, '#ffd23f', { at: [0, 1.0, 0.26], rot: [Math.PI / 2, 0, 0] }, 16);
    s.box(0.56, 0.14, 0.08, WHITE, { at: [0, 0.6, 0.25] }, 0.02);
    for (let i = 0; i < 6; i++) s.box(0.06, 0.06, 0.03, CANDY[i % 5]!, { at: [-0.2 + i * 0.08, 0.64, 0.29] }, 0.01);
    s.box(0.54, 0.34, 0.04, '#ffe0a0', { at: [0, 0.2, 0.26] }, 0.02);
    for (let i = 0; i < 5; i++) s.box(0.03, 0.3, 0.03, GOLD, { at: [-0.2 + i * 0.1, 0.22, 0.285] }, 0.01);
    s.put(heart(0.2, 0.05, '#ffd23f'), { at: [0, 1.38, 0.2] });
  },
  gingerHouse(s, glow) {
    s.box(1.16, 0.06, 1.06, WHITE, {}, 0.03).box(0.86, 0.62, 0.76, BISCUIT, { at: [0, 0.05, 0] }, 0.03);
    // 山牆：越往上越窄的薄片
    for (let i = 0; i < 6; i++) s.box(0.84 - i * 0.14, 0.085, 0.74, BISCUIT, { at: [0, 0.66 + i * 0.08, 0] }, 0.01);
    for (const side of [-1, 1]) {
      s.box(0.76, 0.07, 0.94, CHOCO, { at: [side * 0.27, 0.86, 0], rot: [0, 0, side * -0.82] }, 0.02);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) s.ball(0.05, 0.05, 0.05, CANDY[(i + j) % 5]!, { at: [side * (0.14 + i * 0.17), 1.08 - i * 0.18, -0.33 + j * 0.22] }, 8);
    }
    for (let i = 0; i < 6; i++) s.ball(0.07, 0.06, 0.09, WHITE, { at: [0, 1.19, -0.4 + i * 0.16] }, 8);
    s.box(0.24, 0.4, 0.04, CHOCO, { at: [0, 0.06, 0.385] }, 0.02).ball(0.02, 0.02, 0.02, '#ffd23f', { at: [0.07, 0.25, 0.415] }, 6);
    for (const x of [-0.28, 0.28]) {
      glow.box(0.16, 0.16, 0.03, WHITE, { at: [x, 0.32, 0.385] }, 0.01);
      s.box(0.2, 0.03, 0.06, WHITE, { at: [x, 0.49, 0.39] }, 0.01).box(0.2, 0.03, 0.06, WHITE, { at: [x, 0.28, 0.39] }, 0.01);
    }
    s.put(heart(0.2, 0.03, RED), { at: [0, 0.74, 0.385] });
    s.tube(0.07, 0.07, 0.32, RED, { at: [0.26, 1.0, -0.15] }, 10).ball(0.1, 0.06, 0.1, WHITE, { at: [0.26, 1.33, -0.15] }, 8);
    for (const x of [-0.46, 0.46]) s.tube(0.03, 0.03, 0.26, WHITE, { at: [x, 0.05, 0.42] }, 8).ball(0.09, 0.09, 0.04, x < 0 ? RED : MINT, { at: [x, 0.36, 0.42] }, 10);
  },
  balloons(s) {
    s.box(0.26, 0.2, 0.26, PINK, {}, 0.03).box(0.27, 0.205, 0.06, WHITE, {}, 0.01);
    const balls = [[0, 1.62, 0, RED], [-0.2, 1.4, 0.06, '#ffd23f'], [0.2, 1.42, 0.02, MINT], [0.03, 1.28, 0.2, PINK], [0, 1.34, -0.18, '#8f7bff']] as const;
    for (const [x, y, z, color] of balls) {
      const length = Math.hypot(x, y - 0.38, z);
      s.tube(0.006, 0.006, length, WHITE, { at: [0, 0.2, 0], rot: [z / length, 0, -x / length] }, 5);
      s.ball(0.17, 0.21, 0.17, color, { at: [x, y, z] }, 16).ball(0.03, 0.03, 0.03, color, { at: [x, y - 0.21, z] }, 6).ball(0.035, 0.05, 0.02, WHITE, { at: [x - 0.06, y + 0.08, z + 0.145] }, 6);
    }
  },
  bunny(s) {
    const fur = '#fff3f6';
    s.ball(0.36, 0.38, 0.32, fur, { at: [0, 0.38, -0.05] }).ball(0.23, 0.25, 0.1, PALE, { at: [0, 0.37, 0.2] });
    s.ball(0.33, 0.3, 0.3, fur, { at: [0, 0.94, 0] }).ball(0.04, 0.03, 0.03, '#ff6f9c', { at: [0, 0.91, 0.3] }, 8).ball(0.13, 0.13, 0.13, WHITE, { at: [0, 0.3, -0.38] });
    for (const side of [-1, 1]) {
      s.ball(0.09, 0.28, 0.07, fur, { at: [side * 0.15, 1.36, -0.02], rot: [0, 0, side * -0.18] }).ball(0.05, 0.2, 0.04, PINK, { at: [side * 0.15, 1.35, 0.035], rot: [0, 0, side * -0.18] });
      s.ball(0.032, 0.045, 0.02, '#4a2418', { at: [side * 0.12, 1.0, 0.275] }, 8).ball(0.055, 0.035, 0.02, PINK, { at: [side * 0.2, 0.9, 0.24] }, 8);
      s.ball(0.12, 0.12, 0.23, fur, { at: [side * 0.24, 0.12, 0.26] }).ball(0.07, 0.07, 0.03, PINK, { at: [side * 0.24, 0.13, 0.475] }, 8);
      s.ball(0.09, 0.2, 0.1, fur, { at: [side * 0.3, 0.5, 0.14], rot: [-0.6, 0, side * 0.4] });
      s.ball(0.11, 0.07, 0.05, RED, { at: [side * 0.09, 0.69, 0.25], rot: [0, 0, side * -0.3] }, 10);
    }
    s.put(berry(0.13), { at: [0, 0.48, 0.37] });
  },
  bigBerry(s) {
    s.tube(0.4, 0.42, 0.08, WHITE, {}, 24).tube(0.34, 0.34, 0.1, PINK, {}, 24).put(berry(0.4), { at: [0, 0.6, 0] });
    const face = new Shape().ring(0.05, 0.012, '#4a1420', { at: [0, 0.57, 0.4], rot: [0, 0, Math.PI] }, Math.PI);
    for (const side of [-1, 1]) face.ball(0.035, 0.05, 0.02, '#4a1420', { at: [side * 0.12, 0.62, 0.395] }, 8).ball(0.05, 0.03, 0.02, '#ff9db5', { at: [side * 0.21, 0.54, 0.35] }, 8);
    s.put(face, { rot: [0, 0.4, 0] });
  },
  bigCupcake(s) {
    s.tube(0.45, 0.32, 0.5, PINK, {}, 24);
    ring(16, (a) => s.box(0.05, 0.5, 0.05, WHITE, { at: [Math.cos(a) * 0.385, 0, Math.sin(a) * 0.385], rot: [0, -a, -0.25] }, 0.01));
    s.ball(0.5, 0.22, 0.5, CREAM, { at: [0, 0.62, 0] }, 20).ball(0.4, 0.2, 0.4, WHITE, { at: [0, 0.82, 0] }, 18).ball(0.28, 0.18, 0.28, CREAM, { at: [0, 1.0, 0] }, 16).ball(0.16, 0.13, 0.16, WHITE, { at: [0, 1.14, 0] });
    for (const [y, r, n] of [[0.7, 0.48, 9], [0.91, 0.37, 7]] as const) ring(n, (a, i) => s.box(0.03, 0.09, 0.03, CANDY[i % 5]!, { at: [Math.cos(a) * r, y, Math.sin(a) * r], rot: [a, 0, 0.8] }, 0.01));
    s.put(berry(0.13), { at: [0, 1.32, 0] });
  },
  iceSign(s) {
    s.tube(0.22, 0.25, 0.07, WHITE).tube(0.17, 0.03, 0.62, BISCUIT, { at: [0, 0.06, 0] });
    for (let i = 0; i < 3; i++) s.ring(0.075 + i * 0.042, 0.01, '#c97f35', { at: [0, 0.24 + i * 0.17, 0], rot: [Math.PI / 2, 0, 0] });
    s.ball(0.22, 0.2, 0.22, PINK, { at: [0, 0.8, 0] }).ball(0.19, 0.18, 0.19, CREAM, { at: [0, 1.03, 0] }).ball(0.15, 0.15, 0.15, MINT, { at: [0, 1.22, 0] });
    s.ball(0.06, 0.06, 0.06, RED, { at: [0, 1.39, 0] }, 10).tube(0.03, 0.03, 0.3, CHOCO, { at: [0.12, 1.2, 0], rot: [0, 0, -0.5] }, 8);
  },
  trophy(s) {
    s.box(0.62, 0.36, 0.62, WHITE, {}, 0.05).box(0.66, 0.07, 0.66, GOLD, { at: [0, 0.33, 0] }, 0.03).box(0.36, 0.16, 0.03, '#ffd23f', { at: [0, 0.1, 0.31] }, 0.01);
    s.tube(0.1, 0.2, 0.14, GOLD, { at: [0, 0.4, 0] }).tube(0.06, 0.06, 0.12, GOLD, { at: [0, 0.53, 0] });
    s.tube(0.3, 0.14, 0.42, '#ffcf4d', { at: [0, 0.64, 0] }, 24).tube(0.31, 0.31, 0.05, '#ffe08a', { at: [0, 1.04, 0] }, 24).tube(0.27, 0.27, 0.01, '#6b3420', { at: [0, 1.085, 0] }, 24);
    s.ring(0.13, 0.035, GOLD, { at: [0.3, 0.86, 0] });
    s.put(heart(0.2, 0.05, RED), { at: [0, 0.78, 0.25] });
    for (const x of [-0.08, 0.06]) s.ball(0.025, 0.1, 0.025, WHITE, { at: [x, 1.22, 0], rot: [0, 0, x * 4] }, 8);
  },
  cakeTower(s) {
    s.tube(0.5, 0.52, 0.06, GOLD, {}, 28);
    let y = 0.06;
    for (const [i, r] of [0.47, 0.39, 0.31, 0.23, 0.15].entries()) {
      s.tube(r, r, 0.3, i % 2 ? PINK : CREAM, { at: [0, y, 0] }, 28).tube(r + 0.015, r + 0.015, 0.07, i % 2 ? WHITE : RED, { at: [0, y + 0.24, 0] }, 28);
      ring(Math.round(r * 24), (a, j) => {
        s.ball(0.05, 0.05, 0.05, WHITE, { at: [Math.cos(a) * r, y + 0.03, Math.sin(a) * r] }, 8);
        if (j % 2) s.put(berry(0.045, false), { at: [Math.cos(a) * (r - 0.03), y + 0.35, Math.sin(a) * (r - 0.03)] });
      });
      y += 0.31;
    }
    s.put(heart(0.3, 0.05, RED), { at: [0, y, 0] });
  },
  fountain(s) {
    s.tube(0.3, 0.46, 0.16, GOLD, {}, 24).tube(0.07, 0.1, 1.2, GOLD, { at: [0, 0.1, 0] });
    for (const [y, r] of [[0.28, 0.5], [0.68, 0.36], [1.02, 0.23]] as const) {
      s.tube(r, r * 0.6, 0.14, WHITE, { at: [0, y, 0] }, 26).tube(r * 0.92, r * 0.92, 0.02, CHOCO, { at: [0, y + 0.13, 0] }, 26);
    }
    for (const [top, bottom, r] of [[1.14, 0.8, 0.24], [0.8, 0.4, 0.37]] as const) ring(10, (a) => s.ball(0.045, (top - bottom) / 2, 0.045, '#8a4628', { at: [Math.cos(a) * r, (top + bottom) / 2, Math.sin(a) * r] }, 8));
    s.ball(0.12, 0.14, 0.12, CHOCO, { at: [0, 1.28, 0] });
    ring(6, (a, i) => (i % 2 ? s.put(berry(0.07, false), { at: [Math.cos(a) * 0.42, 0.48, Math.sin(a) * 0.42] }) : s.box(0.1, 0.1, 0.1, WHITE, { at: [Math.cos(a) * 0.42, 0.42, Math.sin(a) * 0.42], rot: [0, a, 0] }, 0.03)));
  },
  carousel(s, glow) {
    s.tube(0.8, 0.84, 0.14, PINK, {}, 32).tube(0.76, 0.76, 0.03, CREAM, { at: [0, 0.13, 0] }, 32).tube(0.13, 0.13, 1.4, '#ffd23f', { at: [0, 0.14, 0] });
    ring(12, (a) => glow.ball(0.035, 0.035, 0.035, WHITE, { at: [Math.cos(a) * 0.82, 0.08, Math.sin(a) * 0.82] }, 8));
    ring(4, (a, i) => {
      const color = [WHITE, '#ffd9a0', PALE, '#c9f2ea'][i]!;
      const horse = new Shape()
        .ball(0.2, 0.12, 0.1, color, { at: [0, 0.5, 0] })
        .ball(0.07, 0.16, 0.07, color, { at: [0.17, 0.65, 0], rot: [0, 0, -0.5] })
        .ball(0.12, 0.065, 0.06, color, { at: [0.27, 0.76, 0], rot: [0, 0, -0.35] })
        .ball(0.04, 0.16, 0.035, CANDY[i]!, { at: [0.1, 0.71, 0], rot: [0, 0, -0.4] })
        .ball(0.1, 0.04, 0.04, CANDY[i]!, { at: [-0.23, 0.52, 0], rot: [0, 0, 0.8] })
        .box(0.16, 0.05, 0.18, CANDY[i]!, { at: [0, 0.58, 0] }, 0.02);
      for (const x of [-0.12, 0.12]) for (const z of [-0.05, 0.05]) horse.tube(0.025, 0.02, 0.24, color, { at: [x, 0.22, z], rot: [0, 0, x * 2] }, 6);
      const at: [number, number, number] = [Math.cos(a + 0.6) * 0.52, i % 2 ? 0.1 : 0, Math.sin(a + 0.6) * 0.52];
      s.put(horse, { at, rot: [0, -a - 0.6 - Math.PI / 2, 0], scale: [0.9, 1, 0.9] }).tube(0.018, 0.018, 1.36, GOLD, { at: [at[0], 0.14, at[2]] }, 8);
    });
    s.tube(0.84, 0.84, 0.12, WHITE, { at: [0, 1.46, 0] }, 32);
    // 條紋尖頂：一圈由外往內縮的扇片
    for (const [y, r] of [[1.56, 0.78], [1.66, 0.6], [1.76, 0.42], [1.86, 0.24]] as const) {
      ring(16, (a, i) => s.box(0.2, 0.12, r * 0.42, i % 2 ? RED : WHITE, { at: [Math.cos(a) * r, y, Math.sin(a) * r], rot: [0, Math.PI / 2 - a, 0] }, 0.01));
      s.tube(r * 0.82, r, 0.1, '#ff7f99', { at: [0, y, 0] }, 24);
    }
    ring(16, (a, i) => s.ball(0.1, 0.09, 0.04, i % 2 ? RED : '#ffd23f', { at: [Math.cos(a) * 0.84, 1.46, Math.sin(a) * 0.84], rot: [0, Math.PI / 2 - a, 0] }, 10));
    s.ball(0.08, 0.08, 0.08, '#ffd23f', { at: [0, 2.02, 0] }, 12);
  },
};
