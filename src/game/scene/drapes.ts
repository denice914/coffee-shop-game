// 窗戶上的布簾：每一款裝潢的剪裁都不一樣，風一吹下襬會輕輕晃。
import * as THREE from 'three';
import type { DecorId } from '../decors.ts';
import { star } from './parts.ts';
import { Shape } from './shape.ts';
import type { Stir } from './stirring.ts';

/** 窗簾桿的高度和離牆多遠 */
const TOP = 2.8;
const OUT = 0.25;

/** 一塊有皺褶的布；u 是左到右、v 是上到下，都是 0 到 1 */
interface Sheet {
  left: number;
  right: number;
  /** 每個位置垂多長 */
  drop: (u: number) => number;
  folds: number;
  deep?: number;
  /** 往哪裡束起來：在多高（v）、收到哪個 x、收多緊 */
  tie?: readonly [number, number, number];
  z?: number;
  top?: number;
}

/** 剪下整塊布的一部分：直條紋、橫條紋、滾邊都用這個 */
function cut(s: Shape, { left, right, drop, folds, deep = 0.028, tie, z = OUT, top = TOP }: Sheet, color: string, [u0, u1]: readonly [number, number] = [0, 1], [v0, v1]: readonly [number, number] = [0, 1], lift = 0): void {
  const across = Math.max(3, Math.round(folds * 6 * (u1 - u0)));
  const down = Math.max(1, Math.round(8 * (v1 - v0)));
  const at: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) {
    const [u, v] = [u0 + ((u1 - u0) * i) / across, v0 + ((v1 - v0) * j) / down];
    let x = left + (right - left) * u;
    let bulge = 1;
    if (tie) {
      // 束起來的地方最窄，下面再散開一點
      const near = v < tie[0] ? (v / tie[0]) ** 2.2 : 1 - ((v - tie[0]) / (1 - tie[0])) * 0.45;
      x += (tie[1] - x) * near * tie[2];
      bulge = 1 + near * 0.7;
    }
    at.push(x, top - drop(u) * v, z + lift + Math.sin(u * folds * Math.PI * 2) * deep * (0.55 + 0.45 * v) * bulge);
  }
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) {
    const a = j * (across + 1) + i;
    const b = a + across + 1;
    index.push(a, b, b + 1, a, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(at), 3));
  g.setIndex(new THREE.BufferAttribute(Uint16Array.from(index), 1));
  g.computeVertexNormals();
  s.add(g, color);
}

/** 掛著、下面會晃；most 是晃多大 */
const breeze = (x: number, most = 1, top = TOP): Stir => ({ act: 'hang', at: [x, top, OUT], axis: [0.016 * most, 0, 0.03 * most], rate: 1.15 });
const flat = (long: number) => (): number => long;

function rod(s: Shape, x: number, half: number, color: string, tip: string, y = TOP): void {
  s.tube(0.022, 0.022, half * 2, color, { at: [x - half, y, OUT], rot: [0, 0, -Math.PI / 2] }, 8);
  for (const side of [-1, 1]) s.ball(0.045, 0.045, 0.045, tip, { at: [x + side * half, y, OUT] }, 10);
}

/** 別在布上的小花 */
function flower(size: number, color: string): Shape {
  const s = new Shape();
  for (let i = 0; i < 6; i++) s.ball(size * 0.42, size * 0.6, size * 0.2, color, { at: [Math.sin((i * Math.PI) / 3) * size * 0.62, Math.cos((i * Math.PI) / 3) * size * 0.62, 0], rot: [0, 0, (-i * Math.PI) / 3] }, 9);
  return s.ball(size * 0.36, size * 0.36, size * 0.3, '#ffb52e', { at: [0, 0, size * 0.14] }, 9);
}

export const DRAPES: Record<DecorId, (s: Shape, x: number) => void> = {
  // 粉紅直條紋的小短簾，下襬一個一個半圓
  city(s, x) {
    rod(s, x, 0.98, '#ffffff', '#ff8b3d');
    s.stir(breeze(x), () => {
      const one: Sheet = { left: x - 0.94, right: x + 0.94, folds: 8, drop: (u) => 0.3 + Math.abs(Math.sin(u * Math.PI * 8)) * 0.07 };
      for (let i = 0; i < 16; i++) cut(s, one, i % 2 ? '#ffffff' : '#ff8fb0', [i / 16, (i + 1) / 16]);
    });
  },
  // 兩邊各一片藍白橫條的帆布，用粗繩綁著
  seaside(s, x) {
    for (const side of [-1, 1]) s.stir(breeze(x + side * 0.8), () => {
      const one: Sheet = { left: x + side * 0.8 - 0.17, right: x + side * 0.8 + 0.17, folds: 2, drop: flat(1.25), tie: [0.62, x + side * 0.88, 0.5], top: 2.46 };
      for (let i = 0; i < 8; i++) cut(s, one, i % 2 ? '#ffffff' : '#3f8fd6', [0, 1], [i / 8, (i + 1) / 8]);
      s.ring(0.085, 0.02, '#e8d2a4', { at: [x + side * 0.85, 2.46 - 1.25 * 0.62, OUT], rot: [Math.PI / 2, 0, 0], scale: [1, 0.7, 1] });
    });
  },
  // 兩層像奶油一樣的荷葉邊，中間一個大蝴蝶結
  sweets(s, x) {
    s.stir(breeze(x, 0.9), () => {
      for (const [k, [long, color]] of ([[0.5, '#ffb3cc'], [0.28, '#fff6ea']] as const).entries()) cut(s, { left: x - 0.95, right: x + 0.95, folds: 11 - k * 2, deep: 0.045, drop: (u) => long * (0.72 + 0.55 * Math.abs(u - 0.5) * 2) + Math.abs(Math.sin(u * Math.PI * (11 - k * 2))) * 0.05, z: OUT + k * 0.05 }, color);
    });
    for (const side of [-1, 1]) s.ball(0.15, 0.09, 0.05, '#ff5f8f', { at: [x + side * 0.14, TOP, OUT + 0.12], rot: [0, 0, side * 0.35] }, 12).box(0.07, 0.24, 0.02, '#ff5f8f', { at: [x + side * 0.08, TOP - 0.26, OUT + 0.12], rot: [0, 0, side * 0.3] }, 0.01);
    s.ball(0.055, 0.055, 0.05, '#ff3d78', { at: [x, TOP, OUT + 0.15] }, 10);
  },
  // 一串一串的星星珠簾，長短不一
  stars(s, x) {
    rod(s, x, 0.92, '#ffd23f', '#ffffff', TOP + 0.06);
    for (let i = 0; i < 11; i++) {
      const at = x - 0.85 + i * 0.17;
      const long = 0.28 + Math.abs(i - 5) * 0.12 + (i % 2) * 0.07;
      s.stir(breeze(at, 1.7, TOP + 0.06), () => {
        s.tube(0.006, 0.006, long, '#e9dcff', { at: [at, TOP + 0.06 - long, OUT] }, 4);
        for (let k = 1; k * 0.13 < long; k++) s.ball(0.02, 0.02, 0.02, ['#ffffff', '#d9b8ff', '#9fd0ff'][(i + k) % 3]!, { at: [at, TOP + 0.06 - k * 0.13, OUT] }, 7);
        s.put(star(i % 2 ? 0.06 : 0.045, 0.025, i % 2 ? '#ffe27a' : '#ffffff'), { at: [at, TOP - long, OUT] });
      });
    }
  },
  // 米白的布剪成一排三角形，滾紅邊、縫著葉子
  forest(s, x) {
    s.tube(0.035, 0.03, 2.0, '#7a4a2a', { at: [x - 1.0, TOP + 0.02, OUT], rot: [0, 0, -Math.PI / 2 + 0.02] }, 8);
    s.stir(breeze(x), () => {
      const one: Sheet = { left: x - 0.92, right: x + 0.92, folds: 6, deep: 0.018, drop: (u) => 0.2 + (1 - Math.abs(((u * 6) % 1) * 2 - 1)) * 0.22, top: TOP };
      cut(s, one, '#fff3d6');
      cut(s, one, '#e0503f', [0, 1], [0.86, 1], 0.006);
      cut(s, { ...one, drop: flat(0.05) }, '#5f9a3f', [0, 1], [0, 1], 0.012);
      for (let i = 0; i < 6; i++) for (const side of [-1, 1]) s.ball(0.035, 0.06, 0.012, side > 0 ? '#7cc24a' : '#4f9b3a', { at: [x - 0.77 + i * 0.307 + side * 0.025, TOP - 0.2, OUT + 0.03], rot: [0, 0, side * 0.6] }, 8);
    });
  },
  // 靛藍暖簾：開三道衩，中間印一個白圈
  tea(s, x) {
    s.tube(0.026, 0.026, 1.9, '#7fb24e', { at: [x - 0.95, TOP + 0.04, OUT], rot: [0, 0, -Math.PI / 2] }, 8);
    for (let i = 0; i < 4; i++) {
      const [a, b] = [x - 0.84 + i * 0.425, x - 0.84 + (i + 1) * 0.425 - 0.02];
      s.stir(breeze(a, 1.25), () => {
        cut(s, { left: a, right: b, folds: 1, deep: 0.012, drop: flat(0.5), top: TOP + 0.03 }, '#34518f');
        s.put(new Shape().ring(0.075, 0.014, '#ffffff'), { at: [(a + b) / 2, TOP - 0.22, OUT + 0.02], scale: [1, 1, 0.4] });
        s.box(0.05, 0.08, 0.012, '#34518f', { at: [(a + b) / 2, TOP - 0.02, OUT] }, 0);
      });
    }
  },
  // 七條彩虹緞帶，尾巴剪成燕尾
  sky(s, x) {
    rod(s, x, 0.9, '#ffffff', '#ffd23f', TOP + 0.1);
    const colors = ['#ff6b81', '#ffa94d', '#ffe066', '#6fdc8c', '#5cc8ff', '#7f8cff', '#c78bff'];
    for (let i = 0; i < 14; i++) {
      const at = x - 0.84 + i * 0.1292;
      const far = Math.abs(i - 6.5) / 6.5;
      s.stir(breeze(at, 1.5, TOP + 0.1), () => cut(s, { left: at - 0.045, right: at + 0.045, folds: 1, deep: 0.01, drop: (u) => 0.22 + far ** 2 * 0.62 + Math.abs(u - 0.5) * 0.12, top: TOP + 0.1 }, colors[i % 7]!));
    }
  },
  // 粉紅薄紗往兩邊撩起來，交會的地方別一朵花
  garden(s, x) {
    rod(s, x, 1.0, '#c98a4a', '#7cc24a', TOP + 0.08);
    for (const side of [-1, 1]) {
      s.stir(breeze(x + side * 0.5, 0.8, TOP + 0.08), () => {
        const [near, far] = [x + side * 0.02, x + side * 0.96];
        cut(s, { left: Math.min(near, far), right: Math.max(near, far), folds: 5, deep: 0.03, drop: (u) => { const k = side > 0 ? u : 1 - u; return 0.12 + Math.sin(Math.min(1, k * 1.05) * Math.PI * 0.62) * 0.3 + k ** 5 * 0.62; }, top: TOP + 0.08 }, side > 0 ? '#ffc4d4' : '#ffd3df');
      });
      s.put(flower(0.09, side > 0 ? '#ff8fb0' : '#ffd23f'), { at: [x + side * 0.93, TOP - 0.02, OUT + 0.07] });
    }
    s.put(flower(0.13, '#ffffff'), { at: [x, TOP + 0.04, OUT + 0.07] });
  },
  // 紅格紋的短簾，下襬一排毛球
  winter(s, x) {
    rod(s, x, 0.96, '#8a5a34', '#ffffff');
    s.stir(breeze(x, 0.9), () => {
      const one: Sheet = { left: x - 0.9, right: x + 0.9, folds: 7, drop: flat(0.36) };
      cut(s, one, '#d9383f');
      for (let i = 0; i < 7; i++) cut(s, one, '#fff4e6', [(i + 0.36) / 7, (i + 0.6) / 7], [0, 1], 0.004);
      for (const v of [0.26, 0.66]) cut(s, one, '#2f7a4a', [0, 1], [v, v + 0.13], 0.008);
      for (let i = 0; i < 15; i++) s.ball(0.04, 0.04, 0.04, '#ffffff', { at: [x - 0.87 + i * 0.1243, TOP - 0.385, OUT] }, 8);
    });
  },
  // 紫絨布長簾左右束起來，金色流蘇綁帶
  magic(s, x) {
    rod(s, x, 1.02, '#ffc53d', '#ffe27a', TOP + 0.08);
    for (const side of [-1, 1]) s.stir(breeze(x + side * 0.7, 0.8, TOP + 0.08), () => {
      const [near, far] = [x + side * 0.2, x + side * 0.98];
      const one: Sheet = { left: Math.min(near, far), right: Math.max(near, far), folds: 4, deep: 0.035, drop: flat(1.62), tie: [0.6, x + side * 0.92, 0.72], top: TOP + 0.08 };
      cut(s, one, '#7a3fc0');
      cut(s, one, '#ffc53d', [0, 1], [0.95, 1], 0.006);
      s.ring(0.12, 0.025, '#ffc53d', { at: [x + side * 0.9, TOP + 0.08 - 1.62 * 0.6, OUT], rot: [Math.PI / 2, 0, 0], scale: [1, 0.7, 1] }).tube(0.035, 0.02, 0.16, '#ffd96a', { at: [x + side * 0.8, TOP - 1.12, OUT + 0.08] }, 8);
    });
    // 上面蓋一條垂下來的帷幔
    s.stir(breeze(x, 0.6, TOP + 0.08), () => cut(s, { left: x - 1, right: x + 1, folds: 6, deep: 0.03, drop: (u) => 0.16 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.16, z: OUT + 0.06, top: TOP + 0.1 }, '#5b2a9a'));
  },
};
