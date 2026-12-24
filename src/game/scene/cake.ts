// 訂製蛋糕的模型：一層一層疊起來，每種蛋糕體、奶油、水果和插牌都有自己的外形。
// 底部在 y = 0，最下層半徑大約 0.42。
import * as THREE from 'three';
import type { Cake, CakeBase, CreamId, ToppingId, TopperId } from '../cakes.ts';
import { turn } from './food-parts.ts';
import { GOLD, WHITE, heart, ring } from './parts.ts';
import { Shape, type Vec } from './shape.ts';

/** 每一層的半徑和高度 */
const RADIUS = [0.42, 0.31, 0.21];
const HEIGHT = 0.21;

/** 從中心往某個角度，邊緣離多遠（0 度在右邊、90 度在前面） */
const EDGE: Record<CakeBase, (a: number) => number> = {
  round: () => 1,
  square: (a) => Math.min(1.16, 0.9 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))),
  heart: (a) => heartEdge(a),
  flower: (a) => 0.94 + 0.11 * Math.abs(Math.cos(a * 3)) - 0.02,
  hex: (a) => 0.94 / Math.cos((((a + Math.PI * 2) % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6),
  star: (a) => 0.86 + 0.24 * Math.pow(Math.abs(Math.cos((a - Math.PI / 2) * 2.5 + Math.PI)), 1.6),
};
const SPONGE: Record<CakeBase, string> = { round: '#f6d489', square: '#7b4526', heart: '#ff9db8', flower: '#c9acf2', hex: '#f0ae35', star: '#a6cd62' };

/** 愛心：先算出曲線上的點，再查每個角度的距離 */
const HEART = Array.from({ length: 180 }, (_, i) => {
  const t = (i / 180) * Math.PI * 2;
  const x = 16 * Math.sin(t) ** 3;
  const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  return { a: Math.atan2(y - 1, x), r: Math.hypot(x, y - 1) / 15.2 };
}).sort((p, q) => p.a - q.a);
function heartEdge(angle: number): number {
  const a = Math.atan2(Math.sin(angle), Math.cos(angle));
  let best = HEART[0]!;
  for (const p of HEART) if (Math.abs(p.a - a) < Math.abs(best.a - a)) best = p;
  return Math.max(0.5, best.r * 1.02);
}

type XZ = [number, number];
/** 邊緣上的一點 */
const at = (base: CakeBase, r: number, a: number): XZ => {
  const k = r * EDGE[base](a);
  return [Math.cos(a) * k, Math.sin(a) * k];
};

/** 沿著邊緣平均走 count 步，給位置和朝外的方向 */
function around(base: CakeBase, r: number, count: number, place: (x: number, z: number, out: number, i: number) => void, shift = 0): void {
  const fine = 240;
  const points = Array.from({ length: fine + 1 }, (_, i) => at(base, r, (i / fine) * Math.PI * 2 + 0.001));
  const lengths = [0];
  for (let i = 1; i <= fine; i++) lengths.push(lengths[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  const total = lengths[fine]!;
  let k = 0;
  for (let i = 0; i < count; i++) {
    const want = ((i + shift) / count) * total;
    while (lengths[k + 1]! < want && k < fine - 1) k++;
    const [p, q] = [points[k]!, points[k + 1]!];
    const t = (want - lengths[k]!) / Math.max(1e-6, lengths[k + 1]! - lengths[k]!);
    // 邊緣是順時針走的，朝外就是切線往外轉 90 度
    place(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2, i);
  }
}

/** 照這個形狀擠出來的一塊，底部在 y */
function slab(s: Shape, base: CakeBase, r: number, y: number, h: number, color: string, round = 0.022): void {
  const outline = new THREE.Shape();
  const steps = base === 'round' ? 40 : 72;
  for (let i = 0; i <= steps; i++) {
    const [x, z] = at(base, r - round, (i / steps) * Math.PI * 2);
    if (i === 0) outline.moveTo(x, -z);
    else outline.lineTo(x, -z);
  }
  const block = new THREE.ExtrudeGeometry(outline, { depth: h - round * 2, bevelEnabled: round > 0, bevelSize: round, bevelThickness: round, bevelSegments: 2, curveSegments: 1, steps: 1 });
  s.add(block, color, { at: [0, y + round, 0], rot: [-Math.PI / 2, 0, 0] });
}

/** 一層蛋糕加上奶油 */
function tier(s: Shape, base: CakeBase, cream: CreamId, r: number, y: number): void {
  const top = y + HEIGHT;
  switch (cream) {
    case 'naked': {
      // 三片蛋糕夾兩層鮮奶油
      const cut = HEIGHT / 3;
      for (let i = 0; i < 3; i++) slab(s, base, r * 0.98, y + i * cut, cut - 0.018, SPONGE[base], 0.01);
      for (let i = 0; i < 2; i++) slab(s, base, r * 1.02, y + (i + 1) * cut - 0.026, 0.034, WHITE, 0.012);
      slab(s, base, r * 0.92, top - 0.022, 0.03, '#fff7ea', 0.01);
      return;
    }
    case 'pearl':
      slab(s, base, r, y, HEIGHT, '#fff6ea');
      slab(s, base, r * 1.004, y + 0.075, 0.03, SPONGE[base], 0);
      for (const [height, size] of [[y + 0.022, 0.03], [top, 0.024]] as const) around(base, r * 1.0, Math.round(r * 62), (x, z) => s.ball(size, size, size, WHITE, { at: [x, height, z] }, 7));
      return;
    case 'drip': {
      slab(s, base, r, y, HEIGHT, SPONGE[base]);
      slab(s, base, r * 1.02, top - 0.012, 0.03, '#5a2a14', 0.012);
      const count = Math.round(r * 42);
      around(base, r * 1.0, count, (x, z, _, i) => {
        const long = 0.05 + ((i * 7) % 5) * 0.018;
        s.tube(0.021, 0.019, long, '#5a2a14', { at: [x, top - long, z] }, 8).ball(0.022, 0.024, 0.022, '#5a2a14', { at: [x, top - long, z] }, 8);
      });
      return;
    }
    case 'rose': {
      slab(s, base, r * 0.95, y, HEIGHT, '#ffe3ec');
      const count = Math.round(r * 27);
      for (const [row, height] of [[0, y + 0.055], [1, y + 0.155]] as const) {
        around(base, r * 0.97, count, (x, z, out, i) => {
          const color = ['#ff8fb3', '#ffb4cb', '#ffd3e0'][(i + row) % 3]!;
          const [nx, nz] = [Math.cos(out), Math.sin(out)];
          const face = Math.PI / 2 - out;
          s.ball(0.056, 0.056, 0.028, color, { at: [x, height, z], rot: [0, face, 0] }, 9);
          for (const [k, size] of [[0.034, 0.013], [0.016, 0.011]] as const) s.ring(k, size, color === '#ffd3e0' ? '#ffb4cb' : '#ffd9e5', { at: [x + nx * 0.02, height, z + nz * 0.02], rot: [0, face, i] }, 5);
        }, row * 0.5);
      }
      around(base, r * 0.86, Math.round(r * 40), (x, z) => s.ball(0.024, 0.02, 0.024, '#fff3f7', { at: [x, top, z] }, 7));
      return;
    }
    case 'ruffle': {
      slab(s, base, r * 0.94, y, HEIGHT, '#eafaf5');
      const count = Math.round(r * 44);
      ['#bfeadd', '#d7f4ea', '#f2fffb'].forEach((color, row) => {
        around(base, r * (1.0 - row * 0.015), count, (x, z, out, i) => s.ball(0.034, 0.05, 0.018, color, { at: [x + Math.cos(out) * (i % 2) * 0.012, y + 0.036 + row * 0.066, z + Math.sin(out) * (i % 2) * 0.012], rot: [0.35, Math.PI / 2 - out, 0] }, 7), (row % 2) * 0.5);
      });
      around(base, r * 0.95, count, (x, z, _, i) => s.ball(0.022, 0.012 + (i % 2) * 0.01, 0.022, '#f2fffb', { at: [x, top, z] }, 6));
      return;
    }
    case 'basket': {
      slab(s, base, r * 0.96, y, HEIGHT, '#d99a4e');
      const count = Math.round(r * 20) * 2;
      around(base, r * 0.975, count, (x, z, out, i) => {
        s.tube(0.011, 0.011, HEIGHT - 0.01, '#b9763a', { at: [x, y, z] }, 5);
        for (let row = 0; row < 5; row++) if ((row + i) % 2 === 0) s.box(((r * 6.6) / count) * 1.25, 0.03, 0.022, row % 4 < 2 ? '#ffe1ab' : '#ffd38a', { at: [x + Math.cos(out) * 0.012, y + 0.012 + row * 0.04, z + Math.sin(out) * 0.012], rot: [0, Math.PI / 2 - out, 0] }, 0.01);
      });
      // 籃子邊的麻花
      around(base, r * 0.98, Math.round(r * 46), (x, z, out, i) => s.ball(0.034, 0.018, 0.02, i % 2 ? '#ffe1ab' : '#f0b768', { at: [x, top, z], rot: [0, Math.PI / 2 - out, 0.5] }, 7));
      slab(s, base, r * 0.92, top - 0.02, 0.028, '#fff6e2', 0.01);
      return;
    }
  }
}

/** 一顆水果或點綴，坐在 (0, 0, 0) 上面 */
export function toppingShape(id: ToppingId): Shape {
  const s = new Shape();
  switch (id) {
    case 'strawberry':
      turn(s, [[0, 0.086], [0.018, 0.08], [0.04, 0.05], [0.043, 0.022], [0.03, 0.004], [0, 0]], '#ff2d4f');
      for (let i = 0; i < 9; i++) s.ball(0.004, 0.006, 0.004, '#ffe27a', { at: [Math.cos(i * 2.1) * 0.036, 0.022 + (i % 3) * 0.017, Math.sin(i * 2.1) * 0.036] }, 5);
      ring(5, (a) => s.ball(0.022, 0.004, 0.01, '#3fbf4f', { at: [Math.cos(a) * 0.026, 0.004, -Math.sin(a) * 0.026], rot: [0, a, 0] }, 6));
      break;
    case 'blueberry':
      for (const [x, y, z] of [[-0.026, 0.025, 0.014], [0.027, 0.025, 0.012], [0, 0.025, -0.027], [0, 0.062, 0]] as Vec[]) s.ball(0.029, 0.027, 0.029, '#4a5fc8', { at: [x, y, z] }, 9).tube(0.012, 0.007, 0.008, '#2c3a8a', { at: [x, y + 0.022, z] }, 6);
      s.ball(0.026, 0.005, 0.013, '#5fc36a', { at: [0.034, 0.045, -0.014], rot: [0, 0.4, 0.4] }, 6);
      break;
    case 'cherry':
      for (const side of [-1, 1]) {
        s.ball(0.033, 0.031, 0.033, '#d8132f', { at: [side * 0.034, 0.03, 0] }, 11).ball(0.008, 0.006, 0.005, '#ffb0bb', { at: [side * 0.034 - 0.012, 0.045, 0.024] }, 5);
        s.tube(0.0045, 0.0045, 0.085, '#5b8f3a', { at: [side * 0.032, 0.054, 0], rot: [0, 0, side * 0.42] }, 5);
      }
      s.ball(0.03, 0.005, 0.014, '#4fb544', { at: [0.026, 0.132, 0], rot: [0, 0, 0.3] }, 6);
      break;
    case 'orange':
      s.tube(0.06, 0.06, 0.018, '#ff8a1f', { at: [0, 0.05, -0.009], rot: [Math.PI / 2, 0, 0] }, 20).tube(0.053, 0.053, 0.021, '#fff0cf', { at: [0, 0.05, -0.0105], rot: [Math.PI / 2, 0, 0] }, 20);
      ring(7, (a) => s.ball(0.021, 0.012, 0.018, '#ff9d2e', { at: [Math.cos(a) * 0.028, 0.05 + Math.sin(a) * 0.028, 0], rot: [0, 0, a] }, 7));
      break;
    case 'grape':
      for (const [x, y, z] of [[-0.028, 0.022, 0.012], [0.028, 0.022, 0.012], [0, 0.022, -0.028], [0, 0.024, 0.038], [-0.017, 0.056, 0.004], [0.018, 0.056, 0], [0, 0.088, 0]] as Vec[]) s.ball(0.024, 0.024, 0.024, '#9a55d6', { at: [x, y, z] }, 9);
      s.tube(0.005, 0.005, 0.03, '#7d5232', { at: [0, 0.106, 0], rot: [0, 0, 0.3] }, 5).ball(0.028, 0.005, 0.02, '#4fb544', { at: [0.022, 0.116, 0], rot: [0, 0, 0.3] }, 6);
      break;
    case 'kiwi':
      s.ball(0.056, 0.056, 0.02, '#8a6236', { at: [0, 0.05, 0] }, 14).tube(0.05, 0.05, 0.03, '#8fd14a', { at: [0, 0.05, -0.006], rot: [Math.PI / 2, 0, 0] }, 18).tube(0.017, 0.017, 0.034, '#f3f7cf', { at: [0, 0.05, -0.007], rot: [Math.PI / 2, 0, 0] }, 12);
      ring(9, (a) => s.ball(0.0045, 0.007, 0.004, '#2f2a1c', { at: [Math.cos(a) * 0.028, 0.05 + Math.sin(a) * 0.028, 0.025], rot: [0, 0, a - Math.PI / 2] }, 5));
      break;
    case 'macaron':
      for (const [y, flip] of [[0.022, 1], [0.052, -1]] as const) s.ball(0.05, 0.022, 0.05, flip > 0 ? '#7fd6c2' : '#ffa8c5', { at: [0, y, 0] }, 14).tube(0.052, 0.052, 0.008, flip > 0 ? '#6cc7b2' : '#ff93b6', { at: [0, flip > 0 ? 0.024 : 0.044, 0] }, 14);
      s.tube(0.045, 0.045, 0.014, WHITE, { at: [0, 0.031, 0] }, 14);
      break;
    case 'bloom':
      ring(6, (a) => s.ball(0.03, 0.009, 0.019, '#ffffff', { at: [Math.cos(a) * 0.034, 0.03, -Math.sin(a) * 0.034], rot: [0, a, 0.35] }, 8));
      s.ball(0.02, 0.013, 0.02, '#ffc53d', { at: [0, 0.032, 0] }, 9);
      for (const side of [-1, 1]) s.ball(0.034, 0.005, 0.014, '#63c74d', { at: [side * 0.045, 0.012, 0.03], rot: [0, side * -0.6, 0] }, 6);
      break;
  }
  return s;
}

const RAINBOW = ['#ff7a7a', '#ffb45c', '#ffe27a', '#8fe08a', '#7cc8ff', '#b79bf0'];

/** 插牌；glow 是會亮的燭火 */
export function topperShape(id: TopperId): { s: Shape; glow: Shape } {
  const [s, glow] = [new Shape(), new Shape()];
  switch (id) {
    case 'candles':
      [[-0.07, 0.17, '#ff8fb0'], [0, 0.21, '#7cc8ff'], [0.07, 0.17, '#ffd23f']].forEach(([x, h, color], i) => {
        const [cx, ch] = [x as number, h as number];
        s.tube(0.014, 0.014, ch, WHITE, { at: [cx, 0, i === 1 ? -0.015 : 0.02] }, 9);
        for (let k = 0; k < 4; k++) s.ring(0.014, 0.0045, color as string, { at: [cx, 0.025 + k * (ch / 4.4), i === 1 ? -0.015 : 0.02], rot: [Math.PI / 2 - 0.4, 0, 0] });
        glow.ball(0.013, 0.026, 0.013, WHITE, { at: [cx, ch + 0.028, i === 1 ? -0.015 : 0.02] }, 8);
      });
      break;
    case 'hearts':
      s.tube(0.006, 0.006, 0.16, GOLD, { at: [-0.05, 0, 0], rot: [0, 0, 0.12] }, 6).tube(0.006, 0.006, 0.22, GOLD, { at: [0.045, 0, 0], rot: [0, 0, -0.1] }, 6);
      s.put(heart(0.085, 0.03, '#ff3b5c'), { at: [-0.075, 0.2, 0], rot: [0, 0, 0.15] }).put(heart(0.105, 0.03, '#ff8fb0'), { at: [0.07, 0.275, 0], rot: [0, 0, -0.15] });
      break;
    case 'crown':
      s.tube(0.1, 0.09, 0.05, GOLD, { at: [0, 0.005, 0] }, 18).ring(0.097, 0.012, '#ffe07a', { at: [0, 0.012, 0], rot: [Math.PI / 2, 0, 0] });
      ring(6, (a, i) => s.tube(0, 0.036, 0.075, GOLD, { at: [Math.cos(a) * 0.09, 0.05, Math.sin(a) * 0.09] }, 4).ball(0.014, 0.014, 0.014, i % 2 ? '#ff3b5c' : '#5ad0e8', { at: [Math.cos(a) * 0.09, 0.132, Math.sin(a) * 0.09] }, 8));
      s.ball(0.082, 0.06, 0.082, '#b3264a', { at: [0, 0.05, 0] }, 12);
      break;
    case 'bear': {
      const fur = '#d99a5b';
      s.ball(0.062, 0.066, 0.055, fur, { at: [0, 0.06, 0] }, 13).ball(0.04, 0.044, 0.02, '#ffe6c2', { at: [0, 0.058, 0.042] }, 10).ball(0.066, 0.06, 0.058, fur, { at: [0, 0.16, 0] }, 13);
      for (const side of [-1, 1]) s.ball(0.024, 0.024, 0.014, fur, { at: [side * 0.048, 0.212, 0] }, 9).ball(0.013, 0.013, 0.01, '#ffc9b0', { at: [side * 0.048, 0.212, 0.01] }, 7).ball(0.024, 0.022, 0.032, fur, { at: [side * 0.042, 0.018, 0.045] }, 9).ball(0.019, 0.034, 0.019, fur, { at: [side * 0.062, 0.078, 0.022], rot: [0.5, 0, side * 0.6] }, 8).ball(0.0075, 0.0095, 0.005, '#2f2622', { at: [side * 0.024, 0.168, 0.055] }, 6).ball(0.012, 0.007, 0.004, '#ffa8a8', { at: [side * 0.042, 0.148, 0.049] }, 6);
      s.ball(0.024, 0.018, 0.016, '#ffe6c2', { at: [0, 0.145, 0.054] }, 9).ball(0.008, 0.006, 0.005, '#2f2622', { at: [0, 0.152, 0.07] }, 6);
      for (const side of [-1, 1]) s.ball(0.02, 0.014, 0.01, '#ff4d6d', { at: [side * 0.018, 0.108, 0.056], rot: [0, 0, side * 0.4] }, 7);
      break;
    }
    case 'rainbow':
      RAINBOW.forEach((color, k) => s.ring(0.15 - k * 0.015, 0.0085, color, { at: [0, 0.03, 0] }, Math.PI));
      for (const side of [-1, 1]) for (const [dx, dy, r] of [[0, 0.03, 0.04], [-0.032, 0.022, 0.028], [0.032, 0.022, 0.028]] as const) s.ball(r, r * 0.8, r * 0.8, WHITE, { at: [side * 0.112 + dx, dy, 0.01] }, 9);
      break;
    case 'gradcap':
      s.tube(0.07, 0.076, 0.06, '#2e3550', { at: [0, 0.02, 0] }, 16).box(0.23, 0.018, 0.23, '#3a4368', { at: [0, 0.082, 0], rot: [0, 0.5, 0] }, 0.005).ball(0.012, 0.008, 0.012, GOLD, { at: [0, 0.104, 0] }, 8);
      s.box(0.13, 0.006, 0.008, GOLD, { at: [0.052, 0.101, 0.03], rot: [0, -0.5, 0] }, 0).tube(0.004, 0.004, 0.07, GOLD, { at: [0.11, 0.034, 0.062] }, 5).tube(0.005, 0.014, 0.035, GOLD, { at: [0.11, 0.004, 0.062] }, 8);
      s.tube(0.016, 0.016, 0.13, '#fff6df', { at: [-0.065, 0.018, 0.1], rot: [0, 0, -Math.PI / 2] }, 9).ring(0.017, 0.005, '#ff4d6d', { at: [0, 0.018, 0.1], rot: [0, Math.PI / 2, 0] });
      break;
    case 'balloons':
      [[-0.075, 0.2, '#ff7a9c'], [0.07, 0.215, '#7cc8ff'], [0, 0.285, '#ffd23f'], [0.015, 0.17, '#9fe6c6']].forEach(([x, y, color], i) => {
        const [bx, by] = [x as number, y as number];
        s.ball(0.048, 0.058, 0.048, color as string, { at: [bx, by, i === 3 ? 0.055 : 0] }, 12).tube(0.004, 0.011, 0.012, color as string, { at: [bx, by - 0.068, i === 3 ? 0.055 : 0] }, 6);
        s.tube(0.0025, 0.0025, by - 0.06, '#8a7a70', { at: [0, 0, 0], rot: [i === 3 ? 0.33 : 0, 0, -bx / Math.max(0.1, by)] }, 4);
      });
      s.ball(0.022, 0.014, 0.022, '#ff4d6d', { at: [0, 0.012, 0] }, 8);
      break;
    case 'arch':
      for (let k = 0; k <= 12; k++) {
        const a = Math.PI * (k / 12);
        const spot: Vec = [Math.cos(a) * 0.115, 0.09 + Math.sin(a) * 0.13, 0];
        s.ball(0.024, 0.022, 0.022, k % 2 ? '#63c74d' : '#4fb544', { at: spot }, 8);
        s.ball(0.017, 0.017, 0.014, ['#ff8fb0', WHITE, '#ffd23f'][k % 3]!, { at: [spot[0], spot[1], 0.021] }, 8);
      }
      for (const side of [-1, 1]) s.tube(0.009, 0.009, 0.095, WHITE, { at: [side * 0.115, 0, 0] }, 7);
      // 兩隻小鳥
      for (const side of [-1, 1]) s.ball(0.026, 0.024, 0.02, side < 0 ? '#ffffff' : '#bfe3ff', { at: [side * 0.03, 0.028, 0.012] }, 9).ball(0.016, 0.016, 0.015, side < 0 ? '#ffffff' : '#bfe3ff', { at: [side * 0.018, 0.056, 0.014] }, 8).ball(0.003, 0.004, 0.003, '#2f2622', { at: [side * 0.016, 0.06, 0.029] }, 5);
      s.put(heart(0.028, 0.012, '#ff3b5c'), { at: [0, 0.098, 0.014] });
      break;
  }
  return { s, glow };
}

/** 整個蛋糕；plate 是底下的蛋糕盤 */
export function cakeShape({ tiers, cream, toppings, topper }: Cake, plate = true): { s: Shape; glow: Shape; height: number } {
  const [s, glow] = [new Shape(), new Shape()];
  let y = 0;
  if (plate) {
    turn(s, [[0.2, 0], [0.17, 0.03], [0.06, 0.05], [0.06, 0.09], [0.5, 0.1], [0.53, 0.125], [0.5, 0.13], [0, 0.13]], '#fff7f0');
    s.ring(0.52, 0.012, GOLD, { at: [0, 0.122, 0], rot: [Math.PI / 2, 0, 0] });
    y = 0.13;
  }
  const last = tiers.length - 1;
  tiers.forEach((base, i) => {
    const r = RADIUS[i]!;
    tier(s, base, cream, r, y);
    y += HEIGHT;
    if (toppings.length === 0) return;
    // 水果排在露出來的那一圈上；最上層圍著插牌
    const next = tiers[i + 1];
    const count = next ? Math.round(r * 24) : [9, 7, 6][i]!;
    const inner = next ? RADIUS[i + 1]! : 0;
    const spot = next ? (r + inner) / 2 / r : 0.74;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + 0.26;
      const [x, z] = at(base, r * (next ? Math.max(spot, (inner * EDGE[next](a) + 0.058) / (r * EDGE[base](a))) : spot), a);
      s.put(toppingShape(toppings[k % toppings.length]!), { at: [x, y + 0.004, z], rot: [0, Math.PI / 2 - a, 0], scale: next ? [0.92, 0.92, 0.92] : [1, 1, 1] });
    }
  });
  if (topper) {
    const part = topperShape(topper);
    const k = [1.2, 1.05, 0.86][last]!;
    s.put(part.s, { at: [0, y, 0], scale: [k, k, k] });
    if (!part.glow.empty) glow.put(part.glow, { at: [0, y, 0], scale: [k, k, k] });
    y += 0.26 * k;
  }
  return { s, glow, height: y };
}

/** 只看一種蛋糕體或奶油的樣品，給選單用 */
export const baseSample = (base: CakeBase): Shape => {
  const s = new Shape();
  tier(s, base, 'naked', RADIUS[0]!, 0);
  return s;
};
export const creamSample = (cream: CreamId): Shape => {
  const s = new Shape();
  tier(s, 'round', cream, RADIUS[1]!, 0);
  return s;
};
