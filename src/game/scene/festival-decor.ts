// 第二年的四個節日：元宵燈會、端午節、中秋節、跨年夜。
// 每個節日有自己的吊飾、門邊的小擺設和人行道上兩座大擺設；飄在天上的東西（天燈、大月亮）由 weather.ts 來動。
import type { FestivalId } from '../calendar.ts';
import { Shape, type Vec } from './shape.ts';
import { around, bow, flower, lathe, lean, plate, star, type Profile } from './tailor.ts';

export type NewFestival = Extract<FestivalId, 'lantern' | 'dragonboat' | 'moon' | 'newyear'>;
type Hang = (s: Shape, glow: Shape, x: number, i: number) => void;
/** 擺在 [x, z]，index 是第幾個位置 */
type Stand = (s: Shape, glow: Shape, x: number, z: number, index: number) => void;

const HALF = Math.PI / 2;
const FLAT: Vec = [HALF, 0, 0];
const SIDES = [-1, 1] as const;
const WHITE = '#ffffff';
const INK = '#33262c';
const GOLD = '#ffc53d';
const RED = '#e8323f';
const WOOD = '#c98a4a';
const DARK = '#7a4a2a';
const LEAF = '#4f9a4a';

const turn = (s: Shape, profile: Profile, color: string, at: Vec = [0, 0, 0]): Shape => lathe(s, profile, color, 1, at);
const string = (s: Shape, h: number, color: string): Shape => s.tube(0.006, 0.006, h, color, { at: [0, -h, 0] }, 3);

/** 流蘇：一顆珠子下面一撮線 */
const tassel = (s: Shape, x: number, y: number, z: number, color: string, h = 0.12): Shape => s.ball(0.018, 0.018, 0.018, GOLD, { at: [x, y, z] }, 7).tube(0.008, 0.024, h, color, { at: [x, y - h - 0.012, z] }, 8);

/** 圓圓胖胖的燈籠，底部中心在 y */
function roundLantern(s: Shape, glow: Shape, x: number, y: number, z: number, r: number, color: string, rib = GOLD): void {
  glow.ball(r, r * 0.86, r, color, { at: [x, y + r * 0.86, z] }, 16);
  for (const at of [-0.02, r * 1.66]) s.tube(r * 0.48, r * 0.48, r * 0.14, GOLD, { at: [x, y + at, z] }, 12);
  for (let i = 0; i < 4; i++) s.ring(r * 0.95, r * 0.022, rib, { at: [x, y + r * 0.86, z], rot: [0, (i * Math.PI) / 4, 0], scale: [1, 0.9, 1] });
  tassel(s, x, y - r * 0.16, z, RED, r * 0.7);
}

/** 粽子：三角錐，綁著繩子 */
function zongzi(size: number, face = false): Shape {
  const s = new Shape();
  s.tube(0.002, 0.13, 0.2, '#6fa84a', { at: [0, 0, 0], rot: [0, Math.PI / 6, 0] }, 3).tube(0.012, 0.1, 0.135, '#8fc264', { at: [0.004, 0.036, 0.022], rot: [0, Math.PI / 6, 0] }, 3);
  s.ring(0.066, 0.008, '#f2dfae', { at: [0, 0.085, 0], rot: FLAT }).ball(0.02, 0.014, 0.014, '#f2dfae', { at: [0, 0.09, 0.07] }, 7);
  if (face) {
    for (const side of SIDES) s.ball(0.009, 0.012, 0.006, INK, { at: [side * 0.026, 0.05, 0.086] }, 6).ball(0.012, 0.007, 0.005, '#ff9db0', { at: [side * 0.046, 0.036, 0.083] }, 6);
    s.ring(0.01, 0.003, INK, { at: [0, 0.042, 0.09], rot: [0, 0, Math.PI] }, Math.PI);
  }
  return new Shape().put(s, { scale: [size, size, size] });
}

/** 一隻白兔，坐著，臉朝前 */
function rabbit(size: number, color = WHITE): Shape {
  const s = new Shape().ball(0.13, 0.15, 0.12, color, { at: [0, 0.15, 0] }, 14).ball(0.11, 0.1, 0.1, color, { at: [0, 0.35, 0.02] }, 14).ball(0.045, 0.045, 0.045, color, { at: [0, 0.12, -0.13] }, 8);
  for (const side of SIDES) {
    s.ball(0.03, 0.12, 0.02, color, { at: [side * 0.05, 0.52, 0], rot: [0, 0, side * -0.18] }, 9).ball(0.016, 0.08, 0.012, '#ffc1d6', { at: [side * 0.05, 0.52, 0.014], rot: [0, 0, side * -0.18] }, 8);
    s.ball(0.014, 0.018, 0.01, '#d8324a', { at: [side * 0.042, 0.365, 0.108] }, 7).ball(0.02, 0.012, 0.008, '#ffb3c6', { at: [side * 0.07, 0.33, 0.098] }, 7);
    s.ball(0.045, 0.03, 0.065, color, { at: [side * 0.07, 0.03, 0.09] }, 9);
  }
  s.ball(0.011, 0.008, 0.008, '#ff8fa8', { at: [0, 0.338, 0.118] }, 6);
  return new Shape().put(s, { scale: [size, size, size] });
}

/** 一串烤肉 */
function skewer(s: Shape, x: number, y: number, z: number, rot: Vec, colors: string[]): void {
  const one = new Shape().tube(0.006, 0.006, 0.42, '#e8c48a', { at: [0, -0.06, 0] }, 5);
  colors.forEach((color, i) => (i % 2 ? one.ball(0.036, 0.03, 0.036, color, { at: [0, 0.06 + i * 0.06, 0] }, 8) : one.box(0.066, 0.05, 0.05, color, { at: [0, 0.035 + i * 0.06, 0] }, 0.014)));
  s.put(one, { at: [x, y, z], rot });
}

export const FESTIVAL_STRINGS: Record<NewFestival, { hang: Hang; rope: string }> = {
  // 圓燈籠、小兔燈、蓮花燈，下面垂著燈謎紙條
  lantern: {
    rope: '#b5402f',
    hang(s, g, _x, i) {
      string(s, 0.1, '#b5402f');
      if (i % 3 === 0) roundLantern(s, g, 0, -0.36, 0, 0.13, ['#ff4a4a', '#ffb52e', '#ff7fa8'][(i / 3) % 3]!);
      else if (i % 3 === 1) {
        g.ball(0.12, 0.09, 0.075, '#fff6ea', { at: [0, -0.2, 0] }, 13).ball(0.075, 0.066, 0.06, '#fff6ea', { at: [0.1, -0.14, 0.01] }, 11);
        for (const z of SIDES) g.ball(0.014, 0.052, 0.018, '#ffd2dc', { at: [0.1 + z * 0.018, -0.05, z * 0.022], rot: [0, 0, z * -0.12] }, 7);
        s.ball(0.009, 0.011, 0.007, INK, { at: [0.125, -0.13, 0.064] }, 6).ball(0.012, 0.008, 0.006, '#ff8fa8', { at: [0.1, -0.155, 0.068] }, 6);
        for (const x of [-0.07, 0.07]) s.tube(0.026, 0.026, 0.014, RED, { at: [x, -0.29, 0.05], rot: FLAT }, 9);
      } else {
        around(7, (a) => g.ball(0.036, 0.074, 0.02, '#ff9fc4', { at: [Math.sin(a) * 0.075, -0.21, Math.cos(a) * 0.05], rot: [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.6] }, 8));
        g.ball(0.05, 0.05, 0.04, '#ffe27a', { at: [0, -0.19, 0] }, 9);
        s.ball(0.12, 0.018, 0.08, LEAF, { at: [0, -0.275, 0] }, 11);
      }
      if (i % 2) s.box(0.05, 0.16, 0.004, ['#ffd23f', '#ff9ec4', '#8fe0c0'][i % 3]!, { at: [0, -0.52, 0.02], rot: [0, 0.2, 0.05] }, 0).box(0.006, 0.11, 0.005, INK, { at: [0, -0.495, 0.023], rot: [0, 0.2, 0.05] }, 0);
    },
  },
  // 一串粽子、香包、一把艾草
  dragonboat: {
    rope: '#5f8a3a',
    hang(s, _g, _x, i) {
      string(s, 0.1, '#5f8a3a');
      if (i % 3 === 0) for (const [x, y] of [[-0.075, -0.31], [0.075, -0.32], [0, -0.46]] as const) s.put(zongzi(0.86, y < -0.4), { at: [x, y, 0] });
      else if (i % 3 === 1) {
        // 心形、葫蘆形的香包
        const color = ['#ff5c7c', '#4fa8ff', '#a86fe0'][i % 9 === 1 ? 0 : i % 9 === 4 ? 1 : 2]!;
        for (const side of SIDES) s.ball(0.07, 0.075, 0.045, color, { at: [side * 0.045, -0.18, 0] }, 11);
        s.tube(0.098, 0.004, 0.12, color, { at: [0, -0.32, 0], scale: [1, 1, 0.45] }, 12);
        flower(s, [0, -0.2, 0.046], 0.026, '#fff3b0', [0, 0, 0]);
        for (const x of [-0.04, 0, 0.04]) tassel(s, x, -0.33, 0, ['#ffd23f', color, '#8fe07a'][Math.round((x + 0.04) / 0.04)]!, 0.09);
      } else {
        for (let k = -3; k <= 3; k++) s.ball(0.02, 0.15, 0.008, k % 2 ? '#7fb85a' : '#4f9a4a', { at: [k * 0.03, -0.25 + Math.abs(k) * 0.012, 0], rot: [0, 0, k * 0.17] }, 7);
        s.box(0.1, 0.03, 0.05, RED, { at: [0, -0.16, 0] }, 0.01);
      }
    },
  },
  // 圓月、玉兔、月餅
  moon: {
    rope: '#c9a24a',
    hang(s, g, _x, i) {
      string(s, 0.1, '#c9a24a');
      if (i % 3 === 0) {
        g.ball(0.14, 0.14, 0.05, '#ffe58a', { at: [0, -0.24, 0] }, 16);
        for (const [x, y, r] of [[-0.04, 0.03, 0.026], [0.05, -0.03, 0.034], [0.02, 0.07, 0.018]] as const) s.ball(r, r, 0.008, '#f2c95a', { at: [x, -0.24 + y, 0.047] }, 8);
      } else if (i % 3 === 1) s.put(rabbit(0.52), { at: [0, -0.4, 0], rot: [0, 0.2, 0] });
      else {
        // 花邊的月餅，正面印著花
        s.tube(0.115, 0.115, 0.06, '#d9923f', { at: [0, -0.24, -0.03], rot: FLAT }, 18);
        around(12, (a) => s.ball(0.024, 0.024, 0.034, '#e8a850', { at: [Math.sin(a) * 0.113, -0.24 + Math.cos(a) * 0.113, 0] }, 6));
        flower(s, [0, -0.24, 0.036], 0.05, '#f6c878', [0, 0, 0]);
        tassel(s, 0, -0.38, 0, '#ff7a4a', 0.1);
      }
    },
  },
  // 迪斯可球、大星星、派對帽
  newyear: {
    rope: '#8a93b8',
    hang(s, g, _x, i) {
      string(s, 0.1, '#8a93b8');
      if (i % 3 === 0) {
        s.ball(0.12, 0.12, 0.12, '#b9c6e8', { at: [0, -0.23, 0] }, 9).tube(0.03, 0.03, 0.03, GOLD, { at: [0, -0.12, 0] }, 8);
        for (let k = 0; k < 14; k++) {
          const a = k * 2.4;
          const y = -0.9 + (k / 13) * 1.8;
          const r = Math.sqrt(Math.max(0, 1 - y * y));
          g.ball(0.018, 0.018, 0.018, ['#ff7fd0', '#7ee8ff', '#ffe27a', WHITE][k % 4]!, { at: [Math.sin(a) * r * 0.115, -0.23 + y * 0.115, Math.cos(a) * r * 0.115] }, 5);
        }
      } else if (i % 3 === 1) star(g, [0, -0.25, -0.01], 0.13, i % 2 ? '#ffe04a' : '#ff8fd0', [0, 0, 0.15]);
      else {
        s.tube(0.004, 0.09, 0.22, i % 2 ? '#4fb6ff' : '#ff5c85', { at: [0, -0.36, 0] }, 14).ball(0.03, 0.03, 0.03, WHITE, { at: [0, -0.13, 0] }, 8);
        for (const [y, r] of [[-0.34, 0.09], [-0.27, 0.064], [-0.21, 0.04]] as const) s.ring(r, 0.009, GOLD, { at: [0, y, 0], rot: [HALF + 0.25, 0, 0] });
      }
      // 垂下來的彩帶
      for (const side of SIDES) s.box(0.016, 0.24, 0.004, side > 0 ? '#ff8fd0' : '#7ee8ff', { at: [side * 0.2, -0.26, 0], rot: [0, 0, side * 0.12] }, 0);
    },
  },
};

/** 門邊靠牆的兩個小擺設 */
export const FESTIVAL_DOORS: Record<NewFestival, Stand> = {
  lantern(s, g, x, z, index) {
    if (index === 0) {
      // 猜燈謎的木架，貼滿彩色紙條
      for (const side of SIDES) s.box(0.06, 1.5, 0.06, DARK, { at: [x, 0, z + side * 0.42] }, 0.015).box(0.4, 0.06, 0.08, DARK, { at: [x, 0, z + side * 0.42] }, 0.015);
      for (const y of [0.55, 1.0, 1.42]) s.box(0.05, 0.05, 0.92, WOOD, { at: [x, y, z] }, 0.012);
      for (let i = 0; i < 10; i++) {
        const [row, col] = [Math.floor(i / 5), i % 5];
        s.box(0.012, 0.34, 0.11, ['#ffd23f', '#ff9ec4', '#8fe0c0', '#9fd0ff', '#ffb27a'][(i * 2) % 5]!, { at: [x + 0.035, 0.66 + row * 0.42, z - 0.32 + col * 0.16], rot: [0, 0, 0.06] }, 0);
        s.box(0.014, 0.2, 0.014, INK, { at: [x + 0.043, 0.74 + row * 0.42, z - 0.32 + col * 0.16], rot: [0, 0, 0.06] }, 0);
      }
      roundLantern(s, g, x, 1.52, z - 0.42, 0.14, '#ff4a4a');
      roundLantern(s, g, x, 1.52, z + 0.42, 0.14, '#ffb52e');
    } else {
      // 冒著煙的一大碗湯圓
      s.tube(0.3, 0.34, 0.42, '#b5402f', { at: [x, 0, z] }, 16).tube(0.33, 0.33, 0.05, DARK, { at: [x, 0.42, z] }, 16);
      turn(s, [[0.14, 0], [0.16, 0.04], [0.34, 0.2], [0.36, 0.3], [0.33, 0.3], [0.001, 0.24]], WHITE, [x, 0.47, z]);
      s.ring(0.35, 0.016, '#4f8fd6', { at: [x, 0.755, z], rot: FLAT }).tube(0.32, 0.32, 0.01, '#ffe9c4', { at: [x, 0.725, z] }, 20);
      around(8, (a, i) => s.ball(0.075, 0.066, 0.075, i % 2 ? '#ffb3c9' : WHITE, { at: [x + Math.sin(a) * 0.2, 0.755, z + Math.cos(a) * 0.2] }, 11));
      s.ball(0.08, 0.075, 0.08, WHITE, { at: [x, 0.77, z] }, 12).tube(0.018, 0.018, 0.5, WOOD, { at: [x + 0.12, 0.75, z - 0.12], rot: [-0.45, 0, -0.45] }, 8);
      for (let i = 0; i < 4; i++) s.ball(0.05 + i * 0.016, 0.034 + i * 0.01, 0.045, WHITE, { at: [x + Math.sin(i * 1.7) * 0.05, 0.98 + i * 0.13, z] }, 9);
    }
  },
  dragonboat(s, _g, x, z, index) {
    if (index === 0) {
      // 立蛋的小桌：三顆蛋站得好好的，一顆倒了
      s.tube(0.42, 0.42, 0.05, WOOD, { at: [x, 0.52, z] }, 20).tube(0.05, 0.07, 0.52, DARK, { at: [x, 0, z] }, 10).tube(0.24, 0.26, 0.04, DARK, { at: [x, 0, z] }, 14).tube(0.36, 0.36, 0.006, '#ffe6ea', { at: [x, 0.57, z] }, 20);
      for (const [dx, dz, color, happy] of [[-0.05, -0.17, '#ffe3c4', true], [0.12, 0.02, '#fff6e6', true], [-0.12, 0.1, '#ffd2a8', true]] as const) {
        s.ball(0.075, 0.1, 0.075, color, { at: [x + dx, 0.67, z + dz] }, 13);
        if (happy) for (const side of SIDES) s.ball(0.006, 0.011, 0.009, INK, { at: [x + dx + 0.07, 0.69, z + dz + side * 0.024] }, 6).ball(0.006, 0.008, 0.012, '#ff9db0', { at: [x + dx + 0.067, 0.665, z + dz + side * 0.044] }, 6);
        s.tube(0.001, 0.034, 0.05, RED, { at: [x + dx, 0.76, z + dz] }, 8);
      }
      s.ball(0.095, 0.07, 0.07, '#fff0dc', { at: [x + 0.12, 0.64, z + 0.24], rot: [0, 0.6, 0] }, 12);
    } else {
      // 冒煙的蒸籠，粽子從最上面探出頭
      s.tube(0.3, 0.32, 0.36, '#5a6270', { at: [x, 0, z] }, 16).box(0.02, 0.16, 0.2, '#ff8a2a', { at: [x + 0.31, 0.08, z] }, 0.005);
      for (let i = 0; i < 3; i++) s.tube(0.34, 0.34, 0.18, i % 2 ? '#e0ad66' : '#d49a50', { at: [x, 0.37 + i * 0.19, z] }, 20).ring(0.342, 0.014, '#a86f3b', { at: [x, 0.42 + i * 0.19, z], rot: FLAT });
      around(5, (a, i) => s.put(zongzi(1.3, i === 1), { at: [x + Math.sin(a) * 0.17, 0.93, z + Math.cos(a) * 0.17], rot: [0, HALF, 0] }));
      s.put(zongzi(1.4, true), { at: [x + 0.02, 1.06, z], rot: [0, HALF, 0] });
      for (let i = 0; i < 4; i++) s.ball(0.055 + i * 0.016, 0.036 + i * 0.01, 0.05, WHITE, { at: [x - 0.1 + Math.sin(i * 1.7) * 0.06, 1.42 + i * 0.13, z] }, 9);
    }
  },
  moon(s, g, x, z, index) {
    if (index === 0) {
      // 烤肉架：炭火、肉串、玉米和香菇
      s.tube(0.36, 0.26, 0.24, '#3a3f4a', { at: [x, 0.4, z] }, 18).ring(0.36, 0.024, '#6a7280', { at: [x, 0.64, z], rot: FLAT });
      around(3, (a) => s.tube(0.02, 0.026, 0.46, '#6a7280', { at: [x + Math.sin(a) * 0.26, 0, z + Math.cos(a) * 0.26], rot: [Math.cos(a) * -0.18, 0, Math.sin(a) * 0.18] }, 7));
      for (let i = 0; i < 11; i++) (i % 2 ? g : s).ball(0.055, 0.035, 0.05, i % 2 ? '#ff7a2a' : '#4a3a3a', { at: [x + Math.sin(i * 2.4) * 0.22 * ((i % 4) / 4 + 0.3), 0.61, z + Math.cos(i * 2.4) * 0.22 * ((i % 4) / 4 + 0.3)] }, 7);
      for (let i = -3; i <= 3; i++) s.box(0.012, 0.01, Math.sqrt(0.13 - (i * 0.095) ** 2) * 2, '#b9c4d0', { at: [x + i * 0.095, 0.655, z] }, 0);
      const meat = ['#b5562a', '#7fcf5a', '#c8683a', '#ffd24a', '#b5562a'];
      skewer(s, x - 0.14, 0.7, z + 0.2, [-HALF, 0, 0.15], meat);
      skewer(s, x + 0.02, 0.7, z + 0.22, [-HALF, 0, 0], [...meat].reverse());
      s.ball(0.05, 0.045, 0.14, '#ffd24a', { at: [x + 0.18, 0.71, z + 0.02], rot: [0, 0.3, 0] }, 11).ball(0.03, 0.03, 0.06, '#7fb85a', { at: [x + 0.22, 0.71, z + 0.15], rot: [0, 0.3, 0] }, 8);
      for (let i = 0; i < 4; i++) s.ball(0.05 + i * 0.018, 0.034 + i * 0.01, 0.045, '#eef2f6', { at: [x + Math.sin(i * 1.9) * 0.07, 0.92 + i * 0.15, z - 0.05] }, 9);
    } else {
      // 堆成小山的柚子，和一盒月餅
      for (const [dx, y, dz, r] of [[-0.12, 0, -0.14, 0.2], [0.16, 0, -0.06, 0.19], [-0.06, 0, 0.2, 0.18], [0.02, 0.27, 0, 0.19]] as const) {
        s.ball(r, r * 0.96, r, '#c8dc5a', { at: [x + dx, y + r * 0.95, z + dz] }, 14).tube(r * 0.2, r * 0.62, r * 0.62, '#d6e673', { at: [x + dx, y + r * 1.42, z + dz] }, 12);
        s.tube(0.012, 0.016, 0.05, DARK, { at: [x + dx, y + r * 2.02, z + dz] }, 6).ball(0.05, 0.012, 0.026, LEAF, { at: [x + dx + 0.045, y + r * 2.1, z + dz], rot: [0, 0.4, 0.3] }, 7);
      }
      for (const side of SIDES) s.ball(0.007, 0.014, 0.01, INK, { at: [x + 0.208, 0.47, z + side * 0.05] }, 6);
      s.box(0.36, 0.1, 0.36, RED, { at: [x + 0.14, 0, z + 0.5] }, 0.02).box(0.31, 0.012, 0.31, '#fff3cf', { at: [x + 0.14, 0.095, z + 0.5] }, 0);
      for (const dx of SIDES) for (const dz of SIDES) {
        s.tube(0.066, 0.066, 0.05, '#d9923f', { at: [x + 0.14 + dx * 0.077, 0.1, z + 0.5 + dz * 0.077] }, 14);
        flower(s, [x + 0.14 + dx * 0.077, 0.153, z + 0.5 + dz * 0.077], 0.028, '#f6c878', [-HALF, 0, 0]);
      }
    }
  },
  newyear(s, g, x, z, index) {
    if (index === 0) {
      // 疊成塔的氣泡飲
      s.tube(0.4, 0.4, 0.04, WHITE, { at: [x, 0.56, z] }, 20).tube(0.36, 0.42, 0.56, '#5a6fd6', { at: [x, 0, z] }, 18);
      around(9, (a) => s.ball(0.05, 0.07, 0.03, '#ffd23f', { at: [x + Math.sin(a) * 0.405, 0.5, z + Math.cos(a) * 0.405], rot: [0, a, 0] }, 7));
      const cup = (dx: number, y: number, dz: number, color: string) => {
        turn(s, [[0.045, 0], [0.012, 0.012], [0.01, 0.05], [0.05, 0.085], [0.06, 0.13]], '#e4f6ff', [x + dx, y, z + dz]);
        g.tube(0.056, 0.046, 0.035, color, { at: [x + dx, y + 0.088, z + dz] }, 10);
      };
      around(7, (a, i) => cup(Math.sin(a) * 0.21, 0.6, Math.cos(a) * 0.21, i % 2 ? '#ffe27a' : '#ffb0c8'));
      around(4, (a, i) => cup(Math.sin(a + 0.4) * 0.11, 0.735, Math.cos(a + 0.4) * 0.11, i % 2 ? '#ffb0c8' : '#ffe27a'));
      cup(0, 0.87, 0, '#ffe27a');
      star(g, [x, 1.1, z], 0.09, '#ffe04a', [0, HALF, 0]);
    } else {
      // 拉炮、禮物和一把氣球
      s.box(0.42, 0.34, 0.42, '#a86fe0', { at: [x, 0, z] }, 0.03).box(0.44, 0.08, 0.44, '#c79bff', { at: [x, 0.32, z] }, 0.02).box(0.43, 0.41, 0.07, '#ffe27a', { at: [x, 0, z] }, 0).box(0.07, 0.41, 0.43, '#ffe27a', { at: [x, 0, z] }, 0);
      bow(s, [x, 0.46, z], 0.09, '#ffe27a');
      for (const [i, [dx, y, dz, color]] of ([[-0.1, 1.35, -0.24, '#ff5c85'], [0.1, 1.55, 0.02, '#ffd23f'], [-0.08, 1.3, 0.26, '#4fb6ff'], [-0.16, 1.68, -0.1, '#8fe07a']] as const).entries()) {
        s.ball(0.17, 0.2, 0.17, color, { at: [x + dx, y, z + dz] }, 14).ball(0.03, 0.05, 0.02, WHITE, { at: [x + dx + 0.13, y + 0.08, z + dz + 0.06] }, 7).tube(0.004, 0.004, y - 0.6, '#c9d2e6', { at: [x + dx * 0.4, 0.42, z + dz * 0.4], rot: [dz * 0.75, 0, dx * -0.75] }, 4);
        if (i === 1) for (const side of SIDES) s.ball(0.008, 0.02, 0.016, INK, { at: [x + dx + 0.165, y + 0.02, z + dz + side * 0.05] }, 6);
      }
      s.tube(0.11, 0.03, 0.26, '#ff8a2a', { at: [x + 0.18, 0.05, z + 0.42], rot: [0.5, 0, -0.5] }, 12);
      for (let i = 0; i < 9; i++) s.box(0.03, 0.03, 0.008, ['#ff5c85', '#4fb6ff', '#ffd23f', '#8fe07a'][i % 4]!, { at: [x + 0.32 + Math.sin(i * 2.1) * 0.12, 0.42 + (i % 4) * 0.07, z + 0.58 + Math.cos(i * 2.1) * 0.12], rot: [i, i * 0.7, 0] }, 0);
    }
  },
};

/** 右邊人行道上的兩座大擺設 */
export const FESTIVAL_STANDS: Record<NewFestival, Stand> = {
  lantern(s, g, x, z, index) {
    if (index === 0) {
      // 傳統的大兔子燈籠，坐在有輪子的木板車上
      s.box(1.25, 0.08, 0.95, WOOD, { at: [x, 0.16, z] }, 0.02).box(1.29, 0.05, 0.05, RED, { at: [x, 0.2, z + 0.47] }, 0.01);
      for (const dx of [-0.45, 0.45]) for (const dz of [-0.42, 0.42]) s.tube(0.13, 0.13, 0.08, DARK, { at: [x + dx, 0.13, z + dz - 0.04], rot: FLAT }, 14).tube(0.05, 0.05, 0.1, GOLD, { at: [x + dx, 0.13, z + dz - 0.05], rot: FLAT }, 10);
      g.ball(0.52, 0.42, 0.42, '#fff4e4', { at: [x - 0.08, 0.66, z] }, 20).ball(0.3, 0.28, 0.27, '#fff4e4', { at: [x + 0.34, 1.05, z + 0.12] }, 18);
      for (const side of SIDES) {
        g.ball(0.07, 0.3, 0.05, '#fff4e4', { at: [x + 0.32 + side * 0.13, 1.5, z + 0.06], rot: [0, 0, side * -0.16] }, 11);
        g.ball(0.035, 0.2, 0.03, '#ffb3c9', { at: [x + 0.32 + side * 0.13, 1.5, z + 0.095], rot: [0, 0, side * -0.16] }, 9);
        s.ball(0.036, 0.046, 0.024, INK, { at: [x + 0.35 + side * 0.11, 1.09, z + 0.37], rot: [0, side * 0.3, 0] }, 9).ball(0.012, 0.014, 0.01, WHITE, { at: [x + 0.36 + side * 0.11, 1.105, z + 0.392] }, 6);
        s.ball(0.05, 0.03, 0.02, '#ff8fa8', { at: [x + 0.35 + side * 0.18, 1.0, z + 0.345], rot: [0, side * 0.45, 0] }, 8);
      }
      s.ball(0.024, 0.018, 0.016, '#ff5c7c', { at: [x + 0.35, 1.02, z + 0.395] }, 7).ring(0.03, 0.008, INK, { at: [x + 0.35, 0.99, z + 0.385], rot: [0, 0, Math.PI] }, Math.PI);
      // 竹骨和花邊
      for (const dx of [-0.38, -0.08, 0.2]) s.ring(Math.sqrt(1 - ((dx + 0.08) / 0.52) ** 2) * 0.42, 0.014, RED, { at: [x + dx, 0.66, z], rot: [0, HALF, 0] });
      s.ring(0.27, 0.03, GOLD, { at: [x + 0.24, 0.87, z + 0.08], rot: [HALF - 0.4, 0.5, 0] }).ball(0.06, 0.06, 0.06, GOLD, { at: [x + 0.4, 0.75, z + 0.3] }, 10);
      g.ball(0.11, 0.11, 0.11, '#ffd2dc', { at: [x - 0.6, 0.72, z] }, 11);
      flower(s, [x + 0.15, 1.3, z + 0.16], 0.09, '#ff5c85', [-0.3, 0, 0]);
      s.tube(0.012, 0.012, 0.75, RED, { at: [x + 0.62, 0.2, z + 0.1], rot: [0, 0, -0.95] }, 6);
    } else {
      // 燈籠樹：竹竿搭成三層，越往上越小
      s.tube(0.05, 0.07, 2.35, '#7fae4a', { at: [x, 0, z] }, 10).tube(0.34, 0.42, 0.14, '#b5402f', { at: [x, 0, z] }, 18);
      for (const y of [0.55, 1.1, 1.65]) s.ring(0.062, 0.012, '#5f8a3a', { at: [x, y, z], rot: FLAT });
      const colors = ['#ff4a4a', '#ffb52e', '#ff7fa8', '#7fd6c0', '#ffd84a', '#b58cff'];
      ([[0.95, 0.56, 6, 0.17], [1.55, 0.4, 4, 0.15], [2.05, 0.24, 3, 0.12]] as const).forEach(([y, r, count, size], row) => {
        around(count, (a, i) => {
          const angle = a + row * 0.5;
          const [dx, dz] = [Math.sin(angle) * r, Math.cos(angle) * r];
          s.tube(0.016, 0.018, r, '#8fbf5a', { at: [x, y, z], rot: [HALF * Math.cos(angle), 0, -HALF * Math.sin(angle)] }, 6);
          roundLantern(s, g, x + dx, y - size * 2.1, z + dz, size, colors[(i + row * 2) % 6]!);
        });
      });
      star(g, [x, 2.46, z], 0.17, '#ffe04a');
    }
  },
  dragonboat(s, g, x, z, index) {
    if (index === 0) {
      // 停在門口的龍舟：龍頭抬高、尾巴翹起來，船上有鼓和槳
      const boat = new Shape();
      const hull: [number, number, number, number][] = [[-1.05, 0.34, 0.14, 0.12], [-0.8, 0.24, 0.24, 0.16], [-0.45, 0.2, 0.31, 0.19], [0, 0.19, 0.34, 0.2], [0.45, 0.2, 0.31, 0.19], [0.8, 0.25, 0.24, 0.16], [1.02, 0.36, 0.15, 0.13]];
      hull.forEach(([at, y, w, h], i) => boat.ball(w, h, 0.32, i % 2 ? '#e8323f' : '#d42a38', { at: [0, y, at] }, 14));
      boat.box(0.4, 0.05, 1.75, '#f2c56a', { at: [0, 0.32, 0] }, 0.02);
      for (const side of SIDES) boat.box(0.035, 0.09, 1.7, GOLD, { at: [side * 0.24, 0.31, 0] }, 0.012);
      // 魚鱗
      for (const side of SIDES) for (let i = 0; i < 9; i++) boat.ball(0.02, 0.055, 0.07, i % 2 ? '#ffb52e' : '#ff6a3a', { at: [side * (0.335 - Math.abs(i - 4) * 0.012), 0.21, -0.72 + i * 0.18] }, 8);
      // 龍頭
      for (let i = 0; i < 5; i++) boat.ball(0.15 - i * 0.006, 0.13, 0.13, i % 2 ? '#2f9c6a' : '#3fb57a', { at: [0, 0.44 + i * 0.13, 1.08 + Math.sin(i * 0.7) * 0.1] }, 12);
      boat.ball(0.2, 0.17, 0.22, '#3fb57a', { at: [0, 1.1, 1.2] }, 16).ball(0.13, 0.08, 0.17, '#5fd08f', { at: [0, 1.06, 1.38] }, 13).ball(0.11, 0.04, 0.14, '#ff8fa0', { at: [0, 0.985, 1.36] }, 10).ball(0.12, 0.05, 0.14, '#3fb57a', { at: [0, 0.95, 1.33] }, 11);
      for (const side of SIDES) {
        boat.ball(0.062, 0.07, 0.05, WHITE, { at: [side * 0.1, 1.23, 1.33] }, 11).ball(0.032, 0.038, 0.02, INK, { at: [side * 0.1, 1.235, 1.375] }, 9);
        boat.ball(0.024, 0.02, 0.02, '#2f7a55', { at: [side * 0.05, 1.11, 1.54] }, 7);
        boat.tube(0.008, 0.035, 0.24, GOLD, { at: [side * 0.09, 1.24, 1.14], rot: [-0.55, 0, side * -0.35] }, 8).tube(0.006, 0.02, 0.11, GOLD, { at: [side * 0.145, 1.36, 1.04], rot: [0.5, 0, side * -0.9] }, 7);
        for (const y of [1.02, 1.12, 1.22]) boat.ball(0.03, 0.05, 0.12, '#ff8a2a', { at: [side * 0.19, y, 1.06 - (y - 1.02) * 0.3], rot: [0.3, side * 0.5, 0] }, 8);
        for (let i = 0; i < 6; i++) boat.ball(0.011, 0.011, 0.011, GOLD, { at: [side * (0.13 + i * 0.03), 1.04 - Math.sin(i * 0.7) * 0.035, 1.5 + i * 0.014] }, 6);
        for (let i = 0; i < 2; i++) boat.tube(0.001, 0.016, 0.045, WHITE, { at: [side * 0.05, 0.98, 1.42 - i * 0.08], rot: [Math.PI, 0, 0] }, 5);
      }
      boat.ball(0.05, 0.05, 0.05, '#ffe04a', { at: [0, 1.3, 1.42] }, 10);
      // 尾巴
      for (let i = 0; i < 6; i++) boat.ball(0.1 - i * 0.012, 0.09, 0.09, i % 2 ? '#2f9c6a' : '#3fb57a', { at: [0, 0.42 + i * 0.1, -1.1 - Math.sin(i * 0.55) * 0.12] }, 10);
      for (const side of [-1, 0, 1]) boat.ball(0.03, 0.13, 0.03, '#ff8a2a', { at: [side * 0.07, 1.04, -1.12], rot: [0, 0, side * -0.5] }, 8);
      // 大鼓、鼓手的旗子、兩排槳
      boat.tube(0.17, 0.17, 0.24, RED, { at: [0, 0.37, 0.56] }, 16).tube(0.172, 0.172, 0.02, '#fff3dc', { at: [0, 0.605, 0.56] }, 16);
      around(10, (a) => boat.ball(0.014, 0.014, 0.014, GOLD, { at: [Math.sin(a) * 0.17, 0.57, 0.56 + Math.cos(a) * 0.17] }, 5));
      for (const side of SIDES) for (const at of [-0.55, -0.2, 0.15]) boat.put(new Shape().tube(0.018, 0.018, 0.62, WOOD, {}, 7).ball(0.07, 0.13, 0.014, '#4fb6ff', { at: [0, -0.06, 0] }, 9), { at: [side * 0.52, 0.12, at], rot: [0, 0, side * 0.62] });
      boat.tube(0.014, 0.014, 0.95, DARK, { at: [0, 0.35, -0.72] }, 7);
      plate(boat, [[0, 0], [0.42, -0.13], [0, -0.28]], 0.012, '#ffe04a', [0.012, 1.28, -0.72]);
      // 撐船的架子和水花
      for (const at of [-0.5, 0.5]) for (const side of SIDES) boat.box(0.07, 0.24, 0.07, DARK, { at: [side * 0.2, 0, at], rot: [0, 0, side * 0.25] }, 0.015);
      for (let i = 0; i < 12; i++) boat.ball(0.1 + (i % 3) * 0.03, 0.045, 0.1, i % 2 ? '#8fdcff' : '#d6f4ff', { at: [Math.sin(i * 2.4) * 0.5, 0.03, -1.1 + i * 0.2] }, 8);
      s.put(boat, { at: [x - 0.05, 0, z - 0.2], rot: [0, -0.32, 0], scale: [1.02, 1.02, 1.02] });
    } else {
      // 大鼓架和插在兩旁的艾草旗
      for (const side of SIDES) s.box(0.1, 1.05, 0.1, RED, { at: [x + side * 0.55, 0, z] }, 0.02).box(0.16, 0.08, 0.62, RED, { at: [x + side * 0.55, 0, z] }, 0.02).ball(0.08, 0.08, 0.08, GOLD, { at: [x + side * 0.55, 1.1, z] }, 10);
      s.box(1.05, 0.08, 0.08, RED, { at: [x, 0.28, z] }, 0.02);
      s.put(new Shape().tube(0.42, 0.42, 0.42, '#d42a38', { at: [0, -0.21, 0] }, 22).tube(0.36, 0.36, 0.45, '#fff3dc', { at: [0, -0.225, 0] }, 22).ring(0.4, 0.034, GOLD, { at: [0, 0.2, 0], rot: FLAT }), { at: [x, 0.82, z], rot: [HALF, 0, 0] });
      s.tube(0.14, 0.14, 0.012, RED, { at: [x, 0.82, z + 0.226], rot: FLAT }, 18).tube(0.09, 0.09, 0.016, '#fff3dc', { at: [x, 0.82, z + 0.226], rot: FLAT }, 16);
      for (const side of SIDES) s.put(new Shape().tube(0.02, 0.02, 0.5, WOOD, {}, 7).ball(0.05, 0.06, 0.05, RED, { at: [0, 0.52, 0] }, 9), { at: [x + side * 0.42, 0.72, z + 0.36], rot: [-0.2, 0, side * 0.75] });
      for (const side of SIDES) {
        s.tube(0.018, 0.022, 1.9, WOOD, { at: [x + side * 0.78, 0, z - 0.12] }, 7);
        plate(s, [[0, 0], [side * 0.4, -0.16], [0, -0.34]], 0.012, side > 0 ? '#4fb6ff' : '#ffe04a', [x + side * 0.78, 1.86, z - 0.12]);
        for (let k = -2; k <= 2; k++) s.ball(0.028, 0.24, 0.012, k % 2 ? '#7fb85a' : LEAF, { at: [x + side * 0.78 + k * 0.045, 0.98 + Math.abs(k) * -0.02, z - 0.07], rot: [0, 0, k * -0.2] }, 8);
        s.box(0.16, 0.05, 0.06, RED, { at: [x + side * 0.78, 0.8, z - 0.07] }, 0.01);
      }
      g.ball(0.02, 0.02, 0.02, '#ffe04a', { at: [x, 1.32, z] }, 6);
    }
  },
  moon(s, g, x, z, index) {
    if (index === 0) {
      // 比人還高的大月亮，坐在雲上，玉兔正在搗麻糬
      g.ball(0.86, 0.86, 0.2, '#ffeb9a', { at: [x, 1.3, z - 0.12] }, 30);
      for (const [dx, dy, r] of [[-0.42, 0.3, 0.13], [0.36, 0.42, 0.17], [0.52, -0.02, 0.1], [-0.12, 0.6, 0.08], [-0.55, -0.12, 0.09]] as const) g.ball(r, r, 0.03, '#f8d465', { at: [x + dx, 1.3 + dy, z + 0.05 - (dx * dx + dy * dy) * 0.12] }, 12);
      for (const [dx, y, dz, r] of [[-0.66, 0.24, 0.05, 0.26], [-0.26, 0.2, 0.16, 0.3], [0.2, 0.22, 0.12, 0.32], [0.62, 0.24, 0.04, 0.27], [0, 0.3, -0.15, 0.3]] as const) s.ball(r, r * 0.74, r * 0.85, WHITE, { at: [x + dx, y, z + dz] }, 13);
      s.put(rabbit(1.35), { at: [x - 0.3, 0.4, z + 0.28], rot: [0, 0.5, 0] });
      // 石臼、麻糬和木槌
      s.tube(0.19, 0.13, 0.24, '#b98a5a', { at: [x + 0.24, 0.38, z + 0.32] }, 14).ball(0.16, 0.08, 0.16, WHITE, { at: [x + 0.24, 0.63, z + 0.32] }, 12).ring(0.19, 0.016, DARK, { at: [x + 0.24, 0.61, z + 0.32], rot: FLAT });
      s.put(new Shape().tube(0.022, 0.022, 0.62, WOOD, { at: [0, -0.28, 0] }, 7).tube(0.075, 0.075, 0.26, '#a86f3b', { at: [-0.13, 0.32, 0], rot: [0, 0, -HALF] }, 12), { at: [x + 0.02, 0.92, z + 0.38], rot: [0, 0, -0.5] });
      star(g, [x + 0.78, 1.95, z], 0.12, '#fff3b0', [0, 0, 0.2]);
      star(g, [x - 0.8, 1.75, z], 0.09, '#fff3b0', [0, 0, -0.2]);
    } else {
      // 開滿花的桂花樹，樹下有野餐墊、茶壺和兩個坐墊
      s.box(1.35, 0.02, 1.0, '#ff9d6a', { at: [x, 0, z + 0.2] }, 0);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) if ((i + k) % 2) s.box(0.335, 0.024, 0.33, '#fff3dc', { at: [x - 0.505 + i * 0.337, 0, z - 0.13 + k * 0.33] }, 0);
      s.tube(0.06, 0.11, 1.0, DARK, { at: [x - 0.35, 0, z - 0.4], rot: [0, 0, 0.06] }, 9);
      for (const [dx, y, dz, r] of [[-0.4, 1.45, -0.4, 0.42], [-0.72, 1.2, -0.3, 0.27], [-0.05, 1.22, -0.34, 0.3], [-0.36, 1.2, -0.12, 0.26]] as const) {
        s.ball(r, r * 0.82, r, r > 0.4 ? '#4f9a4a' : '#5fae54', { at: [x + dx, y, z + dz] }, 13);
        for (let i = 0; i < 7; i++) g.ball(0.036, 0.036, 0.036, i % 2 ? '#ffc83a' : '#ffdf7a', { at: [x + dx + Math.sin(i * 2.4) * r * 0.8, y + Math.cos(i * 1.7) * r * 0.55, z + dz + r * 0.72] }, 6);
      }
      s.tube(0.2, 0.22, 0.09, '#7f6fd0', { at: [x - 0.32, 0.02, z + 0.42] }, 14).tube(0.2, 0.22, 0.09, '#d06f8f', { at: [x + 0.42, 0.02, z + 0.42] }, 14);
      s.tube(0.24, 0.24, 0.03, WOOD, { at: [x + 0.06, 0.12, z + 0.18] }, 16).tube(0.05, 0.06, 0.12, DARK, { at: [x + 0.06, 0, z + 0.18] }, 8);
      s.ball(0.085, 0.075, 0.085, '#3f7fb5', { at: [x + 0.0, 0.22, z + 0.14] }, 12).tube(0.012, 0.02, 0.1, '#3f7fb5', { at: [x + 0.07, 0.2, z + 0.14], rot: [0, 0, -0.9] }, 7).ring(0.05, 0.01, '#3f7fb5', { at: [x - 0.09, 0.22, z + 0.14] }).ball(0.02, 0.02, 0.02, GOLD, { at: [x, 0.305, z + 0.14] }, 7);
      for (const [dx, dz] of [[0.18, 0.1], [0.14, 0.28]] as const) s.tube(0.036, 0.028, 0.045, WHITE, { at: [x + dx, 0.15, z + dz] }, 10);
      s.tube(0.055, 0.055, 0.04, '#d9923f', { at: [x + 0.0, 0.15, z + 0.3] }, 12);
      s.put(rabbit(0.75, '#f0e2d2'), { at: [x + 0.55, 0.02, z + 0.02], rot: [0, -0.5, 0] });
    }
  },
  newyear(s, g, x, z, index) {
    if (index === 0) {
      // 倒數鐘塔：指針快要指到十二點
      s.box(0.95, 0.3, 0.75, '#4a4f8a', { at: [x, 0, z] }, 0.04).box(0.72, 1.0, 0.58, '#5f66b0', { at: [x, 0.3, z] }, 0.03).box(0.9, 0.1, 0.72, GOLD, { at: [x, 1.24, z] }, 0.02).box(0.84, 0.72, 0.66, '#5f66b0', { at: [x, 1.32, z] }, 0.03);
      s.tube(0.02, 0.66, 0.5, '#e8508f', { at: [x, 2.04, z], rot: [0, Math.PI / 4, 0] }, 4).ball(0.06, 0.06, 0.06, GOLD, { at: [x, 2.56, z] }, 9);
      g.tube(0.3, 0.3, 0.03, '#fffbe6', { at: [x, 1.68, z + 0.33], rot: FLAT }, 26);
      s.ring(0.31, 0.03, GOLD, { at: [x, 1.68, z + 0.355] });
      around(12, (a, i) => s.box(i % 3 ? 0.014 : 0.026, i % 3 ? 0.035 : 0.055, 0.012, '#4a4f8a', { at: [x + Math.sin(a) * 0.235, 1.68 + Math.cos(a) * 0.235 - 0.02, z + 0.362] }, 0));
      s.box(0.03, 0.16, 0.014, '#e8323f', { at: [x, 1.68, z + 0.37], rot: [0, 0, 0.06] }, 0.004).box(0.022, 0.21, 0.014, INK, { at: [x, 1.68, z + 0.376], rot: [0, 0, 0.32] }, 0.004).ball(0.026, 0.026, 0.014, GOLD, { at: [x, 1.68, z + 0.38] }, 8);
      // 鐘擺、小窗和門口的紅毯
      g.box(0.34, 0.6, 0.02, '#ffe9a0', { at: [x, 0.5, z + 0.29] }, 0.01);
      s.box(0.02, 0.36, 0.014, GOLD, { at: [x + 0.03, 0.68, z + 0.31], rot: [0, 0, 0.14] }, 0).ball(0.07, 0.07, 0.02, GOLD, { at: [x + 0.055, 0.66, z + 0.315] }, 12).ring(0.24, 0.02, GOLD, { at: [x, 1.05, z + 0.3], scale: [0.72, 0.5, 1] }, Math.PI);
      for (const side of SIDES) {
        s.tube(0.04, 0.05, 0.5, WHITE, { at: [x + side * 0.4, 0.3, z + 0.34] }, 9).ball(0.06, 0.06, 0.06, GOLD, { at: [x + side * 0.4, 0.83, z + 0.34] }, 9);
        star(g, [x + side * 0.4, 0.99, z + 0.34], 0.09, side > 0 ? '#ff8fd0' : '#7ee8ff');
      }
      bow(s, [x, 1.28, z + 0.38], 0.13, '#ff5c85');
    } else {
      // 氣球拱門，中間吊著一顆會發光的倒數星球
      const colors = ['#ff5c85', '#ffd23f', '#4fb6ff', '#b58cff', '#8fe07a'];
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * Math.PI;
        const r = 0.13 + (i % 3) * 0.018;
        s.ball(r, r * 1.06, r, colors[i % 5]!, { at: [x + Math.cos(a) * 0.78, 0.4 + Math.sin(a) * 1.5, z + (i % 2) * 0.06] }, 11);
        if (i % 2) s.ball(0.07, 0.07, 0.07, WHITE, { at: [x + Math.cos(a) * 0.68, 0.4 + Math.sin(a) * 1.38, z + 0.13] }, 8);
      }
      for (const side of SIDES) {
        s.tube(0.17, 0.2, 0.3, '#4a4f8a', { at: [x + side * 0.78, 0, z] }, 14).ring(0.18, 0.02, GOLD, { at: [x + side * 0.78, 0.28, z], rot: FLAT });
        s.box(0.03, 0.32, 0.01, side > 0 ? '#ff8fd0' : '#7ee8ff', { at: [x + side * 0.56, 0.75, z + 0.1], rot: [0, 0, side * 0.14] }, 0);
      }
      s.tube(0.006, 0.006, 0.42, '#c9d2e6', { at: [x, 1.42, z] }, 4);
      g.ball(0.24, 0.24, 0.24, '#ffe9a0', { at: [x, 1.2, z] }, 14);
      for (let k = 0; k < 16; k++) {
        const a = k * 2.4;
        const y = -0.88 + (k / 15) * 1.76;
        const r = Math.sqrt(1 - y * y);
        s.ball(0.034, 0.034, 0.034, ['#ff7fd0', '#7ee8ff', WHITE, '#ffb52e'][k % 4]!, { at: [x + Math.sin(a) * r * 0.225, 1.2 + y * 0.225, z + Math.cos(a) * r * 0.225] }, 6);
      }
      star(g, [x, 2.12, z + 0.08], 0.2, '#ffe04a');
      // 地上的彩紙
      for (let i = 0; i < 18; i++) s.box(0.05, 0.008, 0.03, colors[i % 5]!, { at: [x + Math.sin(i * 2.4) * 0.62, 0.004, z + 0.2 + Math.cos(i * 2.4) * 0.42], rot: [0, i, 0] }, 0);
    }
  },
};

/** 一盞往上飄的天燈 */
export function skyLantern(s: Shape, color: string): Shape {
  // 底下被火光照亮，越往上越深；從上面看下去有一根根竹條和頂端的小花
  turn(s, [[0.17, 0], [0.205, 0.08], [0.232, 0.16]], '#ffdf8a');
  turn(s, [[0.232, 0.16], [0.255, 0.27], [0.25, 0.36]], color);
  turn(s, [[0.25, 0.36], [0.2, 0.46], [0.001, 0.5]], '#c8402e');
  around(6, (a) => {
    s.box(0.012, 0.36, 0.012, '#8a3a1e', { at: [Math.sin(a) * 0.217, 0, Math.cos(a) * 0.217], rot: lean(a, 0.2) }, 0);
    s.box(0.012, 0.012, 0.25, '#ffd06a', { at: [Math.sin(a) * 0.125, 0.47, Math.cos(a) * 0.125], rot: lean(a, 0.4) }, 0);
  });
  s.ball(0.05, 0.02, 0.05, '#ffe9a0', { at: [0, 0.5, 0] }, 8).ring(0.258, 0.013, '#ffd06a', { at: [0, 0.35, 0], rot: FLAT });
  return s.ball(0.07, 0.05, 0.07, '#fff3b0', { at: [0, 0.03, 0] }, 8).ring(0.172, 0.014, '#8a3a1e', { at: [0, 0, 0], rot: FLAT });
}
