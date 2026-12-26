// 坐下來看店的時候才有的天花板，十種裝潢各有各的樑、燈和掛飾；牆上兩扇窗中間的掛飾在 ornaments.ts。
// 高度從 y 開始往上算，往下最多垂到 2.2 公尺左右，不會打到站著的人。
import type { DecorId } from '../decors.ts';
import { crescent, heart, star } from './parts.ts';
import type { Shape, Vec } from './shape.ts';
import { spin, turntable } from './stirring.ts';

const { PI, sin, cos, atan2, hypot } = Math;
export const noise = (i: number): number => {
  const v = sin(i * 91.7 + 4.3) * 43758.5453;
  return v - Math.floor(v);
};

export interface Roof {
  s: Shape;
  /** 晚上會亮的零件 */
  glow: Shape;
  width: number;
  depth: number;
  /** 天花板的底面多高 */
  y: number;
}

/** 用餐區上面平均分成一格一格，每一格大約 wide 公尺寬、一共 rows 排 */
function grid({ width, depth }: Roof, wide: number, rows: number, place: (x: number, z: number, i: number) => void): void {
  const cols = Math.max(2, Math.round(width / wide));
  const from = 3.9;
  for (let j = 0, i = 0; j < rows; j++) for (let k = 0; k < cols; k++, i++) place(((k + 0.5) * width) / cols, from + ((j + 0.5) * (depth - from)) / rows, i);
}

const slab = ({ s, width, depth, y }: Roof, color: string): Shape => s.box(width + 0.5, 0.14, depth + 0.5, color, { at: [width / 2, y, depth / 2] }, 0);
/** 掛著的東西：輕輕晃 */
const dangle = (s: Shape, at: Vec, build: () => void, most = 1): void => void s.stir({ act: 'hang', at, axis: [0.012 * most, 0, 0.017 * most], rate: 0.9 + noise(at[0] + at[2]) * 0.4 }, build);
const cord = (s: Shape, x: number, z: number, from: number, to: number, color: string, r = 0.012): Shape => s.tube(r, r, from - to, color, { at: [x, to, z] }, 6);
export const around = (count: number, place: (a: number, i: number) => void): void => {
  for (let i = 0; i < count; i++) place((i / count) * PI * 2, i);
};

/** 一朵胖胖的雲 */
export function puff(s: Shape, x: number, y: number, z: number, k: number, color = '#ffffff'): void {
  for (const [dx, dy, dz, r] of [[0, 0, 0, 0.5], [0.45, 0.04, 0.05, 0.36], [-0.46, 0.05, -0.04, 0.38], [0.16, -0.08, 0.3, 0.34], [-0.2, -0.06, -0.28, 0.32]] as const) s.ball(r * k, r * 0.62 * k, r * k, color, { at: [x + dx * k, y + dy * k, z + dz * k] }, 12);
}

export const CEILINGS: Record<DecorId, (roof: Roof) => void> = {
  // 木格子天花板、琺瑯吊燈、慢慢轉的吊扇、一串三角旗
  city(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#fff1d8');
    const cols = Math.round(width / 2.3);
    const rows = Math.round(depth / 2.3);
    for (let i = 0; i <= cols; i++) s.box(0.16, 0.16, depth, '#8a4a28', { at: [(i * width) / cols, y - 0.14, depth / 2] }, 0.02);
    for (let i = 0; i <= rows; i++) s.box(width, 0.12, 0.14, '#a65a2e', { at: [width / 2, y - 0.11, (i * depth) / rows] }, 0.02);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s.box(width / cols - 0.6, 0.03, depth / rows - 0.6, '#ffe2b0', { at: [((i + 0.5) * width) / cols, y - 0.02, ((j + 0.5) * depth) / rows] }, 0);
    grid(r, 3.6, 2, (x, z, i) => dangle(s, [x, y, z], () => {
      const c = ['#ff5c74', '#22b8a7', '#ffc53d'][i % 3]!;
      cord(s, x, z, y, 2.62, '#4a2a1a');
      s.tube(0.06, 0.1, 0.1, '#ffd76a', { at: [x, 2.56, z] }, 12).tube(0.1, 0.34, 0.2, c, { at: [x, 2.37, z] }, 20).ring(0.335, 0.018, '#ffffff', { at: [x, 2.375, z], rot: [PI / 2, 0, 0] });
      s.tube(0.3, 0.3, 0.012, '#fff6e0', { at: [x, 2.385, z] }, 18);
      glow.ball(0.11, 0.12, 0.11, '#ffffff', { at: [x, 2.34, z] }, 12);
    }));
    for (const x of [width * 0.3, width * 0.7]) {
      const z = depth * 0.62;
      cord(s, x, z, y, 2.78, '#6b3420', 0.03);
      s.ball(0.15, 0.1, 0.15, '#6b3420', { at: [x, 2.76, z] }, 14);
      s.stir(turntable([x, 2.76, z], 1.5), () => around(4, (a) => s.box(0.86, 0.02, 0.2, '#c07a45', { at: [x + cos(a) * 0.58, 2.76, z + sin(a) * 0.58], rot: [0.12, -a, 0] }, 0.01)));
      glow.ball(0.1, 0.08, 0.1, '#ffffff', { at: [x, 2.64, z] }, 12);
    }
    for (const z of [4.3, depth - 0.5]) for (let i = 0; i < width * 2; i++) {
      const drop = sin((((i / 2) % 3) / 3) * PI) * 0.22;
      s.tube(0.002, 0.13, 0.22, ['#ff5c74', '#ffd23f', '#22b8a7', '#7a6cff'][i % 4]!, { at: [i / 2 + 0.25, y - 0.18 - drop, z], rot: [PI, 0, 0], scale: [1, 1, 0.14] }, 4);
    }
  },

  // 船艙的白木板、垂下來的漁網、玻璃浮球燈、救生圈和船槳
  seaside(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#dff4fa');
    for (let i = 0; i * 0.5 < width; i++) s.box(0.47, 0.05, depth, i % 2 ? '#ffffff' : '#eef9fc', { at: [i * 0.5 + 0.25, y - 0.04, depth / 2] }, 0.01).as('grain');
    // 彎彎的船肋骨
    for (let z = 1.4; z < depth; z += 2.4) {
      s.box(width, 0.14, 0.18, '#2f8fd0', { at: [width / 2, y - 0.17, z] }, 0.03);
      for (const [x, side] of [[0.5, 1], [width - 0.5, -1]] as const) s.box(1.1, 0.14, 0.16, '#2f8fd0', { at: [x, y - 0.42, z], rot: [0, 0, side * 0.7] }, 0.03);
    }
    // 漁網：中間垂得最低，裡面兜著海星和貝殼
    for (const [cx, k] of [[width * 0.27, 0], [width * 0.74, 5]] as const) {
      const cz = depth * 0.62;
      const low = (u: number, v: number) => y - 0.16 - (1 - u * u) * (1 - v * v) * 0.42;
      for (let i = 0; i <= 8; i++) for (let j = 0; j < 8; j++) {
        const [u, v, w] = [i / 4 - 1, j / 4 - 1, (j + 1) / 4 - 1];
        // 一條沿著 x、一條沿著 z
        const tilt = low(u, w) - low(u, v);
        s.box(hypot(0.425, tilt), 0.014, 0.014, '#dcb878', { at: [cx + ((v + w) / 2) * 1.7, (low(v, u) + low(w, u)) / 2, cz + u * 1.4], rot: [0, 0, atan2(tilt, 0.425)] }, 0);
        s.box(0.014, 0.014, hypot(0.35, tilt), '#dcb878', { at: [cx + u * 1.7, (low(u, v) + low(u, w)) / 2, cz + ((v + w) / 2) * 1.4], rot: [-atan2(tilt, 0.35), 0, 0] }, 0);
      }
      ['#ff7d6b', '#ffd23f', '#ff9fb5'].forEach((c, i) => s.put(star(0.17, 0.06, c), { at: [cx - 0.5 + i * 0.5, low(-0.3 + i * 0.3, 0.1) - 0.02, cz + 0.1 + noise(i + k) * 0.4], rot: [PI / 2, 0, i] }));
    }
    grid(r, 3.9, 2, (x, z, i) => dangle(s, [x, y, z], () => {
      cord(s, x, z, y - 0.1, 2.7, '#c99862', 0.02);
      glow.ball(0.2, 0.2, 0.2, '#ffffff', { at: [x, 2.48, z] }, 16);
      const c = i % 2 ? '#c99862' : '#ffffff';
      s.ring(0.212, 0.016, c, { at: [x, 2.48, z] }).ring(0.212, 0.016, c, { at: [x, 2.48, z], rot: [0, PI / 2, 0] }).ring(0.212, 0.016, c, { at: [x, 2.48, z], rot: [PI / 2, 0, 0] }).tube(0.05, 0.07, 0.07, '#c99862', { at: [x, 2.65, z] }, 10);
    }));
    // 救生圈和船槳
    const [bx, bz] = [width * 0.5, depth * 0.48];
    s.stir(spin([bx, 2.62, bz], 0.35, [0, 1, 0]), () => {
      s.ring(0.3, 0.085, '#ffffff', { at: [bx, 2.6, bz] });
      around(4, (a) => s.ball(0.12, 0.12, 0.11, '#ff5c4e', { at: [bx + cos(a) * 0.3, 2.6 + sin(a) * 0.3, bz] }, 10));
    });
    cord(s, bx, bz, y, 2.95, '#c99862');
    for (const side of [-1, 1]) s.box(1.7, 0.05, 0.07, '#c99862', { at: [bx + side * 3.2, y - 0.32, 4.6], rot: [0, side * 0.24, 0] }, 0.02).box(0.5, 0.035, 0.22, '#ff7d6b', { at: [bx + side * 3.2 + 0.95, y - 0.32, 4.6 - side * 0.23], rot: [0, side * 0.24, 0] }, 0.015);
  },

  // 草莓鮮奶油：滴下來的糖霜、糖果吊燈、甜甜圈和棒棒糖
  sweets(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#ffc4d4');
    // 一道一道的奶油，邊緣一滴一滴
    for (let i = 0; i * 1.5 < depth + 0.6; i++) {
      const z = i * 1.5 + 0.2;
      const c = ['#fff8ee', '#ff9dbb'][i % 2]!;
      s.box(width, 0.12, 0.5, c, { at: [width / 2, y - 0.09, z] }, 0.05);
      for (let k = 0; k * 0.55 < width; k++) {
        const long = 0.07 + noise(k + i * 50) * 0.24;
        s.ball(0.11, long, 0.11, c, { at: [k * 0.55 + 0.2, y - 0.08 - long * 0.4, z + (k % 2 ? 0.16 : -0.16)] }, 9);
      }
    }
    // 糖果吊燈：兩層圓環，掛著軟糖和小燈
    const lamps = Math.round(width / 6.5);
    for (let i = 0; i < lamps; i++) {
      const [x, z] = [((i + 0.5) * width) / lamps, depth * 0.62];
      s.stir(turntable([x, y, z], 0.12), () => {
        cord(s, x, z, y, 2.4, '#ffffff', 0.03);
        s.ring(0.62, 0.05, '#ff4767', { at: [x, 2.62, z], rot: [PI / 2, 0, 0] }).ring(0.36, 0.045, '#fff8ee', { at: [x, 2.42, z], rot: [PI / 2, 0, 0] });
        around(10, (a, k) => s.ball(0.055, 0.055, 0.055, k % 2 ? '#ffffff' : '#ffd23f', { at: [x + cos(a) * 0.62, 2.55, z + sin(a) * 0.62] }, 9));
        around(5, (a, k) => s.ball(0.1, 0.075, 0.1, ['#7ed0ff', '#ffd23f', '#9be08a', '#c79bff', '#ff9dbb'][k]!, { at: [x + cos(a) * 0.36, 2.34, z + sin(a) * 0.36] }, 10));
      });
      around(5, (a) => glow.ball(0.075, 0.1, 0.075, '#ffffff', { at: [x + cos(a + 0.3) * 0.62, 2.75, z + sin(a + 0.3) * 0.62] }, 10));
      s.put(heart(0.3, 0.12, '#ff4767'), { at: [x, 2.12, z] });
    }
    grid(r, 2.9, 2, (x, z, i) => dangle(s, [x, y, z], () => {
      const h = 2.35 + noise(i) * 0.3;
      cord(s, x, z, y, h + 0.2, '#ffffff');
      if (i % 3 === 0) {
        s.ring(0.17, 0.09, '#eeb26a', { at: [x, h, z] }).ring(0.17, 0.075, ['#ff9dbb', '#7a4630', '#a8e6d0'][(i / 3) % 3]!, { at: [x, h, z + 0.03] });
        around(7, (a, k) => s.ball(0.014, 0.03, 0.014, ['#ffd23f', '#7ed0ff', '#ffffff'][k % 3]!, { at: [x + cos(a) * 0.17, h + sin(a) * 0.17, z + 0.105], rot: [0, 0, a] }, 6));
      } else if (i % 3 === 1) {
        const c = ['#ff4767', '#7ed0ff', '#9be08a'][Math.floor(i / 3) % 3]!;
        for (const [k, color] of [[0.24, c], [0.16, '#ffffff'], [0.09, c]] as const) s.tube(k, k, 0.05 + (0.24 - k) * 0.35, color, { at: [x, h, z - 0.03], rot: [PI / 2, 0, 0] }, 22);
        s.tube(0.016, 0.016, 0.34, '#ffffff', { at: [x, h - 0.56, z] }, 6);
      } else {
        s.ball(0.15, 0.13, 0.13, '#c79bff', { at: [x, h, z] }, 12);
        for (const side of [-1, 1]) s.tube(0.03, 0.12, 0.17, '#e4d0ff', { at: [x + side * 0.12, h, z], rot: [0, 0, (-side * PI) / 2] }, 8);
      }
    }, 1.5));
  },

  // 圓頂夜空：一圈圈的天幕、連成線的星座、會轉的行星和月亮燈
  stars(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#3c47ae');
    const [cx, cz] = [width / 2, depth * 0.58];
    for (const [k, c] of [[1, '#6f7ee8'], [0.8, '#5a68d8'], [0.6, '#4a58c9']] as const) s.ring(1, 0.006, c, { at: [cx, y - 0.01, cz], rot: [PI / 2, 0, 0], scale: [width * 0.46 * k, depth * 0.4 * k, 6] });
    for (const z of [0.2, depth - 0.1]) s.box(width, 0.2, 0.2, '#ffc94a', { at: [width / 2, y - 0.16, z] }, 0.03);
    // 星座：星星之間連線
    const dots = Array.from({ length: 26 }, (_, i): [number, number] => [0.8 + noise(i) * (width - 1.6), 1 + noise(i + 60) * (depth - 1.8)]);
    dots.forEach(([x, z], i) => {
      glow.put(star(0.09 + noise(i + 9) * 0.07, 0.03, '#ffffff', 0), { at: [x, y - 0.03, z], rot: [PI / 2, 0, i] });
      const near = dots.slice(i + 1).map(([a, b]) => ({ a, b, d: hypot(a - x, b - z) })).sort((p, q) => p.d - q.d)[0];
      if (near && near.d < 3.4) s.box(near.d, 0.008, 0.016, '#c9d2ff', { at: [(x + near.a) / 2, y - 0.02, (z + near.b) / 2], rot: [0, -atan2(near.b - z, near.a - x), 0] }, 0);
    });
    // 行星儀：從中間伸出去，慢慢繞
    cord(s, cx, cz, y, 2.55, '#ffc94a', 0.03);
    s.ball(0.12, 0.12, 0.12, '#ffc94a', { at: [cx, 2.66, cz] }, 12);
    glow.ball(0.3, 0.3, 0.3, '#ffe9a0', { at: [cx, 2.42, cz] }, 18);
    ([['#ff9fd0', 0.22, 1.3], ['#ffb45c', 0.28, 2.1], ['#8fd0ff', 0.18, 2.9], ['#c9b8ff', 0.24, 3.6]] as const).forEach(([c, size, far], i) => s.stir(turntable([cx, 2.7, cz], 0.22 - i * 0.045), () => {
      const a = i * 1.9;
      const [x, z] = [cx + cos(a) * far, cz + sin(a) * far];
      s.box(far, 0.022, 0.022, '#ffc94a', { at: [(x + cx) / 2, 2.72, (z + cz) / 2], rot: [0, -a, 0] }, 0);
      cord(s, x, z, 2.73, 2.45, '#ffffff');
      s.ball(size, size, size, c, { at: [x, 2.42 - size * 0.3, z] }, 16);
      if (i % 2) s.ring(size * 1.5, size * 0.14, '#ffe08a', { at: [x, 2.42 - size * 0.3, z], rot: [PI / 2 - 0.35, 0.2, 0], scale: [1, 1, 0.4] });
    }));
    grid(r, 4.6, 2, (x, z, i) => {
      if (hypot(x - cx, z - cz) < 1.2) return;
      const h = 2.35 + noise(i) * 0.25;
      cord(s, x, z, y, h + 0.24, '#c9b8ff');
      glow.put(i % 2 ? crescent(0.26, 0.1, '#ffffff') : star(0.26, 0.1, '#ffffff'), { at: [x, h, z] });
    });
  },

  // 樹屋：放射狀的圓木樑、一大片樹葉、垂下來的藤蔓、蘑菇燈
  forest(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#a8703f');
    for (let i = 0; i * 0.42 < width; i++) s.box(0.39, 0.05, depth, ['#c08850', '#b57c46', '#ab7240'][i % 3]!, { at: [i * 0.42 + 0.2, y - 0.04, depth / 2] }, 0.01).as('grain');
    const [cx, cz] = [width / 2, depth * 0.55];
    around(10, (a) => {
      const far = Math.min(Math.abs(width / 2 / cos(a)), Math.abs((sin(a) > 0 ? depth - cz : cz) / (sin(a) || 1e-6)));
      s.tube(0.09, 0.13, far, '#8a5a38', { at: [cx, y - 0.14, cz], rot: [0, -a, -PI / 2] }, 9);
    });
    s.ring(0.75, 0.11, '#6a4128', { at: [cx, y - 0.16, cz], rot: [PI / 2, 0, 0] });
    const greens = ['#4cb85a', '#63d06a', '#3aa14e', '#86dc7a'];
    for (let i = 0; i < width * 3.2; i++) {
      const [x, z] = [noise(i) * width, i % 3 ? (noise(i + 31) < 0.5 ? noise(i + 5) * 1.1 : depth - noise(i + 5) * 1.1) : 3.8 + noise(i + 5) * (depth - 4.2)];
      s.ball(0.42 + noise(i + 2) * 0.2, 0.2 + noise(i + 3) * 0.14, 0.4, greens[i % 4]!, { at: [x, y - 0.03, z], rot: [0, i, 0] }, 9);
    }
    for (let i = 0; i < width * 1.3; i++) {
      const [x, z] = [noise(i + 71) * width, 3.8 + noise(i + 17) * (depth - 4)];
      const long = 0.35 + noise(i + 23) * 0.45;
      dangle(s, [x, y, z], () => {
        cord(s, x, z, y, y - long, '#3aa14e', 0.012);
        for (let k = 0; k * 0.12 < long; k++) s.ball(0.055, 0.02, 0.035, greens[(i + k) % 4]!, { at: [x + (k % 2 ? 0.05 : -0.05), y - 0.1 - k * 0.12, z], rot: [0, 0, k % 2 ? -0.5 : 0.5] }, 7);
        if (i % 3 === 0) s.ball(0.05, 0.05, 0.05, ['#ff7fa8', '#ffd447', '#ffffff'][(i / 3) % 3]!, { at: [x, y - long, z] }, 8);
      }, 2);
    }
    grid(r, 3.9, 2, (x, z, i) => {
      cord(s, x, z, y, 2.74, '#8a5a38', 0.022);
      s.ball(0.32, 0.2, 0.32, ['#ef5350', '#ffb347', '#5cb8c9'][i % 3]!, { at: [x, 2.6, z] }, 16);
      around(6, (a, k) => s.ball(0.045, 0.03, 0.045, '#ffffff', { at: [x + cos(a) * 0.22, 2.7 - (k % 2) * 0.03, z + sin(a) * 0.22] }, 8));
      glow.tube(0.09, 0.13, 0.24, '#fff3d6', { at: [x, 2.36, z] }, 12);
    });
  },

  // 和室：木格子配和紙、竹竿、圓的和長的紙燈籠、風鈴
  tea(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#efe2c8');
    const [cols, rows] = [Math.round(width / 1.15), Math.round(depth / 1.15)];
    for (let i = 0; i <= cols; i++) s.box(0.07, 0.1, depth, '#4e3426', { at: [(i * width) / cols, y - 0.09, depth / 2] }, 0.01);
    for (let i = 0; i <= rows; i++) s.box(width, 0.08, 0.07, '#4e3426', { at: [width / 2, y - 0.08, (i * depth) / rows] }, 0.01);
    for (const z of [depth * 0.42, depth * 0.8]) {
      s.box(width, 0.24, 0.24, '#5d3f2c', { at: [width / 2, y - 0.3, z] }, 0.03).as('grain');
      s.tube(0.05, 0.05, width, '#8fbf5a', { at: [0, y - 0.42, z + 0.24], rot: [0, 0, -PI / 2] }, 10);
      for (let i = 0; i * 0.8 < width; i++) s.ring(0.052, 0.012, '#5f9a3a', { at: [i * 0.8 + 0.4, y - 0.42, z + 0.24], rot: [0, PI / 2, 0] });
    }
    grid(r, 3.1, 2, (x, z, i) => {
      const long = i % 2 === 1;
      cord(s, x, z, y, 2.74, '#4e3426');
      const [w, h] = long ? [0.17, 0.3] : [0.27, 0.23];
      glow.ball(w, h, w, long ? '#ffd9c0' : '#fff6e0', { at: [x, 2.46, z] }, 16);
      for (let k = -2; k <= 2; k++) s.ring(w * Math.sqrt(1 - (k * 0.36) ** 2) + 0.004, 0.007, long ? '#e04a3a' : '#c9a878', { at: [x, 2.46 + k * 0.36 * h, z], rot: [PI / 2, 0, 0] });
      for (const side of [-1, 1]) s.tube(0.09, 0.09, 0.045, '#2e2622', { at: [x, 2.44 + side * h, z] }, 12);
      s.tube(0.03, 0.012, 0.16, '#e04a3a', { at: [x, 2.42 - h - 0.14, z] }, 8);
    });
    // 風鈴：玻璃罩和寫字的紙條
    for (let i = 0; i < Math.round(width / 3.4); i++) {
      const [x, z] = [(i + 0.5) * 3.4, depth * 0.8 + 0.24];
      dangle(s, [x, y - 0.42, z], () => {
        s.ball(0.1, 0.085, 0.1, ['#8fd8e8', '#ffb3c0', '#bfe6a0'][i % 3]!, { at: [x, y - 0.6, z] }, 12).ring(0.09, 0.008, '#ffffff', { at: [x, y - 0.645, z], rot: [PI / 2, 0, 0] });
        cord(s, x, z, y - 0.45, y - 0.8, '#ffffff', 0.006);
        s.box(0.08, 0.24, 0.008, '#fffaf0', { at: [x, y - 1.02, z] }, 0).box(0.025, 0.13, 0.01, '#e04a3a', { at: [x, y - 0.96, z] }, 0);
      }, 3.5);
    }
  },

  // 天空：一團團白雲、兩道彩虹、飄著的熱氣球、紙飛機和太陽燈
  sky(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#5cb8ff');
    for (let i = 0; i < width * 1.5; i++) puff(s, noise(i) * width, y - 0.02, noise(i + 44) * depth, 0.75 + noise(i + 8) * 0.75, i % 4 ? '#ffffff' : '#eaf5ff');
    for (const [x, z, a] of [[width * 0.3, depth * 0.5, 0.25], [width * 0.76, depth * 0.72, -0.2]] as const) ['#ff7f8f', '#ffab5e', '#ffe066', '#8fdc8a', '#7fc4ff', '#b79bff'].forEach((c, i) => s.ring(1.5 - i * 0.085, 0.045, c, { at: [x, y - 0.02, z], rot: [PI, a, 0], scale: [1, 0.42, 1] }, PI));
    // 太陽燈
    const [sx, sz] = [width * 0.52, depth * 0.6];
    cord(s, sx, sz, y, 2.8, '#ffd447');
    glow.ball(0.3, 0.3, 0.3, '#ffe89a', { at: [sx, 2.5, sz] }, 18);
    s.stir(spin([sx, 2.5, sz], 0.3), () => around(12, (a, k) => s.box(0.05, k % 2 ? 0.16 : 0.24, 0.03, '#ffc21f', { at: [sx + sin(a) * 0.37, 2.5 + cos(a) * 0.37, sz], rot: [0, 0, -a] }, 0.01)));
    grid(r, 3.3, 2, (x, z, i) => {
      if (hypot(x - sx, z - sz) < 0.9) return;
      dangle(s, [x, y, z], () => {
        const h = 2.52 + noise(i) * 0.14;
        if (i % 3 === 2) {
          cord(s, x, z, y, h, '#ffffff', 0.008);
          for (const side of [-1, 1]) s.box(0.24, 0.012, 0.5, '#ffffff', { at: [x + side * 0.11, h - 0.04, z], rot: [0.12, side * 0.2, side * 0.35] }, 0);
          s.box(0.014, 0.12, 0.46, '#d8eaff', { at: [x, h - 0.14, z], rot: [0.12, 0, 0] }, 0);
          return;
        }
        const [a, b] = ([['#ff7f8f', '#ffffff'], ['#ffd447', '#ff9f43'], ['#8fdc8a', '#ffffff'], ['#b79bff', '#ffe066']] as const)[i % 4]!;
        cord(s, x, z, y, h + 0.3, '#ffffff', 0.008);
        s.ball(0.26, 0.28, 0.26, a, { at: [x, h, z] }, 18);
        around(5, (q) => s.ball(0.05, 0.268, 0.05, b, { at: [x + cos(q) * 0.222, h, z + sin(q) * 0.222] }, 9));
        for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) s.tube(0.006, 0.006, 0.2, '#8a5a38', { at: [x + dx * 0.05, h - 0.42, z + dz * 0.05] }, 4);
        s.box(0.14, 0.1, 0.14, '#d9a866', { at: [x, h - 0.5, z] }, 0.02);
        glow.ball(0.04, 0.06, 0.04, '#ffffff', { at: [x, h - 0.3, z] }, 8);
      }, 1.4);
    });
  },

  // 玻璃溫室：白色的拱肋、斜斜的反光、吊著的花籃、藤蔓和蝴蝶
  garden(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#bfe8f2');
    const ribs = Math.round(width / 1.9);
    for (let i = 0; i <= ribs; i++) {
      const x = (i * width) / ribs;
      s.box(0.09, 0.12, depth, '#f7f7f2', { at: [x, y - 0.1, depth / 2] }, 0.02);
      for (const [z, side] of [[0.45, -1], [depth - 0.45, 1]] as const) s.box(0.08, 0.09, 1.1, '#f7f7f2', { at: [x, y - 0.42, z], rot: [side * 0.62, 0, 0] }, 0.02);
      if (i < ribs) for (const z of [depth * 0.35, depth * 0.72]) s.box(width / ribs - 0.7, 0.012, 1.1, '#e4f8ff', { at: [x + width / ribs / 2, y - 0.015, z], rot: [0, 0.35, 0] }, 0);
    }
    for (const z of [depth * 0.2, depth * 0.5, depth * 0.8]) s.box(width, 0.07, 0.08, '#f7f7f2', { at: [width / 2, y - 0.07, z] }, 0.02);
    const leaf = ['#55b85c', '#74cc6a', '#3f9f50'];
    const petals = ['#ff7fa8', '#ffd447', '#ffffff', '#b58cff', '#ff9a5c'];
    // 沿著樑爬的藤蔓
    for (const z of [depth * 0.5, depth * 0.8]) for (let i = 0; i * 0.2 < width; i++) {
      s.ball(0.09, 0.05, 0.07, leaf[i % 3]!, { at: [i * 0.2, y - 0.1 - Math.abs(sin(i * 0.5)) * 0.07, z + (i % 2 ? 0.05 : -0.05)], rot: [0, i, 0.4] }, 7);
      if (i % 6 === 0) around(5, (a) => s.ball(0.035, 0.02, 0.035, petals[(i / 6) % 5]!, { at: [i * 0.2 + cos(a) * 0.045, y - 0.2, z + sin(a) * 0.045] }, 6));
    }
    grid(r, 2.8, 2, (x, z, i) => {
      const h = 2.42 + noise(i) * 0.12;
      if (i % 3 === 1) {
        // 鳥籠燈
        cord(s, x, z, y, h + 0.3, '#f7f7f2');
        around(8, (a) => s.tube(0.008, 0.008, 0.34, '#f7f7f2', { at: [x + cos(a) * 0.16, h - 0.1, z + sin(a) * 0.16] }, 4));
        s.ring(0.16, 0.012, '#f7f7f2', { at: [x, h - 0.1, z], rot: [PI / 2, 0, 0] }).ring(0.16, 0.012, '#f7f7f2', { at: [x, h + 0.24, z], rot: [PI / 2, 0, 0] }).tube(0.02, 0.165, 0.1, '#f7f7f2', { at: [x, h + 0.24, z] }, 12);
        glow.ball(0.09, 0.11, 0.09, '#ffffff', { at: [x, h + 0.05, z] }, 12);
        return;
      }
      dangle(s, [x, y, z], () => {
        around(3, (a) => s.tube(0.007, 0.007, y - h, '#c09060', { at: [x + cos(a) * 0.12, h, z + sin(a) * 0.12] }, 4));
        s.ball(0.24, 0.17, 0.24, '#c09060', { at: [x, h - 0.03, z] }, 14);
        around(9, (a, k) => {
          const far = 0.17 + (k % 2) * 0.07;
          s.ball(0.1, 0.07, 0.1, leaf[k % 3]!, { at: [x + cos(a) * far, h + 0.07, z + sin(a) * far] }, 8);
          s.ball(0.05, 0.045, 0.05, petals[(k + i) % 5]!, { at: [x + cos(a + 0.3) * (far + 0.03), h + 0.13, z + sin(a + 0.3) * (far + 0.03)] }, 8);
          if (k % 3 === 0) for (let n = 0; n < 4; n++) s.ball(0.045, 0.03, 0.03, leaf[(k + n) % 3]!, { at: [x + cos(a) * 0.27, h - 0.02 - n * 0.09, z + sin(a) * 0.27] }, 6);
        });
      }, 1.2);
    });
    // 蝴蝶
    for (let i = 0; i < 7; i++) {
      const [x, z, h] = [1.4 + noise(i + 3) * (width - 2.8), 4.2 + noise(i + 13) * (depth - 5), 2.45 + noise(i) * 0.3];
      for (const side of [-1, 1]) s.stir({ act: 'swing', at: [x, h, z], axis: [0, 0, side * 0.55], rate: 5 + noise(i) * 2 }, () => s.ball(0.09, 0.01, 0.075, petals[i % 5]!, { at: [x + side * 0.085, h, z - 0.03] }, 9).ball(0.06, 0.01, 0.055, petals[(i + 1) % 5]!, { at: [x + side * 0.065, h, z + 0.07] }, 8));
      s.ball(0.014, 0.014, 0.07, '#4a2a3a', { at: [x, h, z] }, 7);
    }
  },

  // 滑雪小屋：木架和斜撐、樑上的積雪、雪花、松枝吊燈和冰柱燈
  winter(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#c98f58');
    for (let i = 0; i * 0.34 < depth; i++) s.box(width, 0.05, 0.32, i % 2 ? '#d9a066' : '#c98f58', { at: [width / 2, y - 0.04, i * 0.34 + 0.17] }, 0.01).as('grain');
    const frames = Math.round(width / 3.2);
    for (let i = 0; i <= frames; i++) {
      const x = (i * width) / frames;
      s.box(0.22, 0.24, depth, '#7a4a2c', { at: [x, y - 0.27, depth / 2] }, 0.03).as('grain');
      for (let k = 0; k * 0.5 < depth; k++) s.ball(0.16, 0.05 + noise(k + i * 9) * 0.05, 0.3, '#f7fbff', { at: [x, y - 0.03, k * 0.5 + 0.2] }, 8);
      if (i < frames) for (const side of [0, 1]) s.box(1.15, 0.13, 0.13, '#8f5a36', { at: [x + (side ? width / frames - 0.42 : 0.42), y - 0.46, depth * 0.6], rot: [0, 0, side ? -0.75 : 0.75] }, 0.02);
    }
    // 松枝吊燈
    const lamps = Math.round(width / 6.4);
    const pine = ['#2f7a4a', '#3f945a', '#276a3f'];
    for (let i = 0; i < lamps; i++) {
      const [x, z] = [((i + 0.5) * width) / lamps, depth * 0.63];
      around(3, (a) => s.tube(0.012, 0.012, 0.86, '#5e3a24', { at: [x + cos(a) * 0.58, 2.44, z + sin(a) * 0.58], rot: [-sin(a) * 0.74, 0, cos(a) * 0.74] }, 5));
      s.ring(0.6, 0.07, '#5e3a24', { at: [x, 2.44, z], rot: [PI / 2, 0, 0] });
      around(18, (a, k) => s.tube(0.01, 0.075, 0.24, pine[k % 3]!, { at: [x + cos(a) * 0.6, 2.4, z + sin(a) * 0.6], rot: [sin(a) * 1.2, 0, -cos(a) * 1.2] }, 6));
      around(6, (a, k) => {
        s.tube(0.05, 0.05, 0.05, '#ffd76a', { at: [x + cos(a) * 0.6, 2.47, z + sin(a) * 0.6] }, 10).tube(0.032, 0.034, 0.16, '#fff8ee', { at: [x + cos(a) * 0.6, 2.52, z + sin(a) * 0.6] }, 10);
        s.ball(0.045, 0.045, 0.045, '#d9383f', { at: [x + cos(a + 0.5) * 0.64, 2.38 + (k % 2) * 0.05, z + sin(a + 0.5) * 0.64] }, 8);
        glow.ball(0.03, 0.06, 0.03, '#ffffff', { at: [x + cos(a) * 0.6, 2.73, z + sin(a) * 0.6] }, 8);
      });
      s.tube(0.002, 0.09, 0.16, '#d9383f', { at: [x, 2.3, z] }, 8).ball(0.06, 0.06, 0.06, '#ffd76a', { at: [x, 2.27, z] }, 9);
    }
    // 雪花和冰柱燈
    grid(r, 2.5, 2, (x, z, i) => {
      if (i % 2 === 0) {
        for (let k = 0; k < 5; k++) {
          const long = 0.22 + noise(i * 5 + k) * 0.26;
          glow.tube(0.035, 0.004, long, '#eaf7ff', { at: [x - 0.3 + k * 0.15, y - 0.04 - long, z] }, 7);
        }
        return;
      }
      dangle(s, [x, y, z], () => {
        const h = 2.52 + noise(i) * 0.12;
        cord(s, x, z, y, h + 0.2, '#ffffff', 0.007);
        for (let k = 0; k < 3; k++) s.box(0.46, 0.035, 0.025, '#f2f9ff', { at: [x, h, z], rot: [0, 0, (k * PI) / 3] }, 0.005);
        around(6, (a) => {
          for (const side of [-1, 1]) s.box(0.1, 0.022, 0.02, '#cfeaff', { at: [x + cos(a) * 0.17 + cos(a + side * 0.9) * 0.04, h + sin(a) * 0.17 + sin(a + side * 0.9) * 0.04, z], rot: [0, 0, a + side * 0.9] }, 0);
        });
      }, 2);
    });
  },

  // 城堡：交叉的尖拱、鐵環吊燈、飄著的蠟燭、會飛的書和長翅膀的鑰匙
  magic(r) {
    const { s, glow, width, depth, y } = r;
    slab(r, '#6f6a86');
    const bays = Math.round(width / 4);
    const wide = width / bays;
    for (let i = 0; i < bays; i++) {
      const [x, z] = [(i + 0.5) * wide, depth / 2];
      for (const side of [-1, 1]) s.box(hypot(wide, depth), 0.16, 0.2, '#a5a0b8', { at: [x, y - 0.13, z], rot: [0, side * atan2(depth, wide), 0] }, 0.03).as('stone');
      s.put(star(0.42, 0.14, '#ffd34d'), { at: [x, y - 0.16, z], rot: [PI / 2, 0, 0] }).ball(0.12, 0.09, 0.12, '#7a4fc9', { at: [x, y - 0.24, z] }, 12);
    }
    for (let i = 0; i <= bays; i++) {
      for (const z of [0.5, depth - 0.4]) s.tube(0.24, 0.08, 0.55, '#a5a0b8', { at: [i * wide, y - 0.55, z] }, 8).as('stone');
      s.box(0.22, 0.18, depth, '#8f8aa2', { at: [i * wide, y - 0.16, depth / 2] }, 0.03).as('stone');
    }
    // 飄著的蠟燭
    for (let i = 0; i < width * 1.4; i++) {
      const [x, z, h] = [0.8 + noise(i + 5) * (width - 1.6), 3.9 + noise(i + 25) * (depth - 4.4), 2.3 + noise(i + 45) * 0.42];
      const tall = 0.14 + noise(i + 65) * 0.12;
      const drift = { act: 'bob', at: [x, h, z] as Vec, axis: [0, 0.04, 0] as Vec, rate: 0.8 + noise(i) * 0.5 } as const;
      s.stir(drift, () => s.tube(0.032, 0.034, tall, '#fff3da', { at: [x, h, z] }, 9).ball(0.02, 0.035, 0.02, '#fff3da', { at: [x + 0.03, h + tall - 0.03, z] }, 6));
      glow.stir(drift, () => glow.ball(0.024, 0.05, 0.024, '#ffffff', { at: [x, h + tall + 0.05, z] }, 8));
    }
    // 鐵環吊燈
    for (const [x, z] of [[width * 0.24, depth * 0.6], [width * 0.76, depth * 0.6]] as const) {
      around(4, (a) => s.tube(0.01, 0.01, 0.84, '#2a2236', { at: [x + cos(a) * 0.54, 2.46, z + sin(a) * 0.54], rot: [-sin(a) * 0.7, 0, cos(a) * 0.7] }, 5));
      s.ring(0.55, 0.035, '#2a2236', { at: [x, 2.46, z], rot: [PI / 2, 0, 0] });
      around(8, (a) => {
        const [px, pz] = [x + cos(a) * 0.55, z + sin(a) * 0.55];
        s.tube(0.07, 0.04, 0.04, '#2a2236', { at: [px, 2.48, pz] }, 8).tube(0.026, 0.028, 0.13, '#fff3da', { at: [px, 2.52, pz] }, 8).tube(0.028, 0.002, 0.14, '#2a2236', { at: [px, 2.32, pz] }, 6);
        glow.ball(0.024, 0.05, 0.024, '#ffffff', { at: [px, 2.7, pz] }, 8);
      });
    }
    // 會飛的書和鑰匙
    for (let i = 0; i < 6; i++) {
      const [x, z, h] = [1.6 + ((i + noise(i)) * (width - 3)) / 6, 4.4 + noise(i + 90) * (depth - 5.4), 2.5 + noise(i + 7) * 0.2];
      const c = ['#c23a5a', '#3f7fc9', '#3f9a6a', '#7a4fc9'][i % 4]!;
      if (i % 2 === 0) {
        for (const side of [-1, 1]) s.stir({ act: 'swing', at: [x, h, z], axis: [0, 0, side * 0.32], rate: 2.4 }, () => s.box(0.24, 0.02, 0.32, c, { at: [x + side * 0.12, h - 0.015, z], rot: [0, 0, side * 0.3] }, 0.005).box(0.21, 0.035, 0.28, '#fffaf0', { at: [x + side * 0.115, h + 0.005, z], rot: [0, 0, side * 0.3] }, 0.005));
        s.box(0.035, 0.03, 0.32, '#ffd34d', { at: [x, h - 0.02, z] }, 0.005);
      } else {
        s.stir({ act: 'bob', at: [x, h, z], axis: [0, 0.06, 0], rate: 1.3 }, () => {
          s.ring(0.07, 0.018, '#ffd34d', { at: [x, h + 0.1, z] }).tube(0.016, 0.016, 0.24, '#ffd34d', { at: [x, h - 0.2, z] }, 7).box(0.07, 0.03, 0.02, '#ffd34d', { at: [x + 0.04, h - 0.19, z] }, 0.004).box(0.05, 0.03, 0.02, '#ffd34d', { at: [x + 0.03, h - 0.13, z] }, 0.004);
          for (const side of [-1, 1]) for (let k = 0; k < 3; k++) s.ball(0.1 - k * 0.02, 0.02, 0.012, '#eaf3ff', { at: [x + side * (0.1 + k * 0.015), h + 0.08 - k * 0.035, z], rot: [0, 0, side * (0.5 - k * 0.3)] }, 8);
        });
      }
    }
  },
};
