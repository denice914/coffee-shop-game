// 店裡原本就有的盆栽和花架。每一種的外形都不同，不是換花盆顏色。
import { WHITE, ring } from './parts.ts';
import { Shape } from './shape.ts';

const WOOD_DARK = '#6b3420';
const GREEN = '#35c25c';
const LIME = '#62db70';

/** 大葉盆栽；k 是大小 */
export function leafPot(k: number, color: string): Shape {
  const s = new Shape().tube(0.24 * k, 0.17 * k, 0.36 * k, color).tube(0.26 * k, 0.26 * k, 0.06 * k, color, { at: [0, 0.33 * k, 0] });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const lean = 0.35 + (i % 3) * 0.28;
    s.ball(0.09 * k, 0.34 * k, 0.035 * k, i % 2 ? '#2fbf5b' : '#57d66b', {
      at: [Math.cos(a) * lean * 0.34 * k, (0.72 - lean * 0.14) * k, Math.sin(a) * lean * 0.34 * k],
      rot: [Math.sin(a) * lean, -a, -Math.cos(a) * lean],
    }, 10);
  }
  return s;
}

/** 仙人掌，種在陶土圓盆裡 */
function cactus(): Shape {
  const s = new Shape().ball(0.25, 0.2, 0.25, '#ff8a5c', { at: [0, 0.17, 0] }, 16).tube(0.2, 0.22, 0.06, '#ffb08a', { at: [0, 0.3, 0] }, 18).tube(0.17, 0.17, 0.02, '#e8c98a', { at: [0, 0.35, 0] }, 16);
  const stem = (x: number, y: number, r: number, h: number) => {
    s.ball(r, h, r, '#3fae62', { at: [x, y, 0] }, 14);
    ring(6, (a) => s.ball(r * 0.22, h * 0.94, r * 0.22, '#72d48a', { at: [x + Math.cos(a) * r * 0.86, y, Math.sin(a) * r * 0.86] }, 7));
  };
  stem(0, 0.66, 0.13, 0.36);
  s.tube(0.05, 0.05, 0.16, '#3fae62', { at: [0.08, 0.62, 0], rot: [0, 0, -Math.PI / 2] }, 10).tube(0.05, 0.05, 0.14, '#3fae62', { at: [-0.08, 0.54, 0], rot: [0, 0, Math.PI / 2] }, 10);
  stem(0.22, 0.75, 0.06, 0.15);
  stem(-0.2, 0.65, 0.055, 0.13);
  ring(5, (a) => s.ball(0.045, 0.025, 0.03, '#ff6f9c', { at: [Math.cos(a) * 0.045, 1.03, Math.sin(a) * 0.045], rot: [0, -a, 0.4] }, 7));
  return s;
}

/** 修剪成兩顆圓球的小樹，種在方木箱裡 */
function topiary(): Shape {
  const s = new Shape().box(0.4, 0.34, 0.4, WHITE, {}, 0.03).tube(0.03, 0.035, 0.6, WOOD_DARK, { at: [0, 0.3, 0] }, 8);
  for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) s.box(0.06, 0.4, 0.06, '#e0984f', { at: [x, 0, z] }, 0.015).ball(0.04, 0.04, 0.04, '#ffc53d', { at: [x, 0.42, z] }, 8);
  for (const [y, r] of [[0.58, 0.22], [0.92, 0.155]] as const) {
    s.ball(r, r, r, '#3aa857', { at: [0, y, 0] }, 14);
    for (let i = 0; i < 12; i++) {
      const [a, b] = [i * 2.4, Math.asin(((i + 0.5) / 12) * 2 - 1)];
      s.ball(r * 0.26, r * 0.26, r * 0.26, i % 3 ? '#5fcf74' : '#ff8fb0', { at: [Math.cos(a) * Math.cos(b) * r * 0.9, y + Math.sin(b) * r * 0.9, Math.sin(a) * Math.cos(b) * r * 0.9] }, 7);
    }
  }
  return s;
}

const POTS = [() => leafPot(0.9, WHITE), cactus, topiary];
export const basePlant = (index: number): Shape => POTS[index % POTS.length]!();

/** 兩層木架 */
function shelves(s: Shape): void {
  for (const dx of [-0.5, 0.5]) s.box(0.05, 0.75, 0.3, WOOD_DARK, { at: [dx, 0, 0] }, 0.015);
  for (const y of [0.2, 0.55]) {
    s.box(1.05, 0.16, 0.3, WHITE, { at: [0, y, 0] }, 0.03);
    for (let i = 0; i < 6; i++) {
      const x = -0.42 + i * 0.168;
      s.ball(0.11, 0.11, 0.13, i % 2 ? GREEN : LIME, { at: [x, y + 0.2, 0] }, 9);
      if (i % 2) s.ball(0.045, 0.045, 0.045, y > 0.4 ? '#ff5c8a' : '#ffd23f', { at: [x, y + 0.3, 0.05] }, 8);
    }
  }
}

/** 長花箱裡一排鬱金香 */
function tulips(s: Shape): void {
  s.box(1.08, 0.3, 0.32, '#ff9a5c', { at: [0, 0.05, 0] }, 0.05).box(1.1, 0.06, 0.34, '#ffc08f', { at: [0, 0.3, 0] }, 0.02);
  for (const x of [-0.42, 0.42]) s.ball(0.07, 0.07, 0.07, WOOD_DARK, { at: [x, 0.05, 0] }, 8);
  for (let i = 0; i < 7; i++) {
    const [x, h, z] = [-0.43 + i * 0.143, 0.24 + (i % 3) * 0.07, i % 2 ? 0.06 : -0.05];
    const color = ['#ff5c8a', '#ffd23f', '#ffffff', '#b07bff'][i % 4]!;
    s.tube(0.012, 0.014, h, '#3fae5a', { at: [x, 0.34, z] }, 6).ball(0.055, 0.07, 0.055, color, { at: [x, 0.4 + h, z] }, 10);
    for (const a of [0, 2.1, 4.2]) s.tube(0.002, 0.032, 0.07, color, { at: [x + Math.cos(a) * 0.028, 0.43 + h, z + Math.sin(a) * 0.028] }, 6);
    for (const side of [-1, 1]) s.ball(0.02, 0.14, 0.045, i % 2 ? GREEN : LIME, { at: [x + side * 0.04, 0.44, z], rot: [0, 0, side * -0.25] }, 8);
  }
}

/** 小拱門花籬，爬滿玫瑰 */
function trellis(s: Shape): void {
  s.box(1.08, 0.2, 0.3, '#5ccfc0', { at: [0, 0, 0] }, 0.04);
  for (let i = 0; i < 6; i++) s.box(0.035, 0.42 + Math.sin((i / 5) * Math.PI) * 0.22, 0.03, WHITE, { at: [-0.46 + i * 0.184, 0.18, 0] }, 0.01);
  for (const y of [0.34, 0.5]) s.box(1, 0.03, 0.035, WHITE, { at: [0, y, 0] }, 0.01);
  s.put(new Shape().ring(0.5, 0.025, WHITE, {}, Math.PI), { at: [0, 0.56, 0], scale: [1, 0.56, 1] });
  for (let i = 0; i < 15; i++) {
    const x = -0.48 + i * 0.0685;
    const y = 0.28 + Math.abs(Math.sin(i * 1.9)) * 0.3 + Math.sin((i / 14) * Math.PI) * 0.22;
    s.ball(0.085, 0.06, 0.07, i % 2 ? GREEN : '#2fa850', { at: [x, y, i % 3 ? 0.05 : -0.05] }, 8);
    if (i % 2) s.ball(0.05, 0.05, 0.04, i % 4 === 1 ? '#ff5c8a' : '#ffb3c9', { at: [x, y + 0.04, 0.1] }, 9).ball(0.022, 0.022, 0.02, '#ffe0ea', { at: [x, y + 0.045, 0.135] }, 7);
  }
}

const PLANTERS = [shelves, tulips, trellis];
export const basePlanter = (s: Shape, index: number): void => PLANTERS[index % PLANTERS.length]!(s);
