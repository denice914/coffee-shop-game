// 餐具組的模型。每組有三樣：盤子（甜點放在 y 0.03）、杯子（飲料面在 y 0.17、半徑大約 0.1）、杯墊（上面是 y 0.022）。
// 原點都在桌面中心，盤子和杯墊的半徑大約 0.2～0.25。
import type { WareId } from '../ware.ts';
import { Shape, type Vec } from './shape.ts';
import { around, lathe, plate as sheet, star } from './tailor.ts';

const HALF = Math.PI / 2;
const TAU = Math.PI * 2;
const FLAT: Vec = [HALF, 0, 0];
const WHITE = '#ffffff';
const GOLD = '#f2b632';
const O: Vec = [0, 0, 0];

interface Kit {
  plate(s: Shape): void;
  /** 沒有飲料的空杯子，杯底在 y 0 */
  mug(s: Shape): void;
  mat(s: Shape): void;
}

/** 平放的一片，外形用「角度 → 半徑」畫 */
function slab(s: Shape, radius: (a: number) => number, thick: number, color: string, y = 0, points = 40, [x, z]: [number, number] = [0, 0]): void {
  const outline = Array.from({ length: points }, (_, i): [number, number] => {
    const a = (i / points) * TAU;
    return [Math.sin(a) * radius(a), Math.cos(a) * radius(a)];
  });
  sheet(s, outline, thick, color, [x, y, z], [-HALF, 0, 0]);
}
const petals = (n: number, r: number, wave: number) => (a: number) => r - wave + wave * Math.abs(Math.cos((a * n) / 2)) * 1.6;
/** 杯身：外側到杯口再往內一點 */
const bowl = (s: Shape, profile: [number, number][], color: string, at: Vec = O): Shape => lathe(s, profile, color, 1, at);

const SETS: Record<Exclude<WareId, 'classic'>, Kit> = {
  wood: {
    plate(s) {
      const edge = (a: number): number => 0.205 + Math.sin(a * 3) * 0.008 + Math.sin(a * 7 + 1) * 0.006;
      slab(s, edge, 0.026, '#7a4a2a');
      slab(s, (a) => edge(a) - 0.016, 0.03, '#e8bf88');
      for (const r of [0.15, 0.115, 0.08]) s.ring(r, 0.003, '#c08a50', { at: [0.012, 0.03, 0.01], rot: FLAT });
      s.ball(0.03, 0.006, 0.02, '#6fb85a', { at: [0.17, 0.03, 0.09], rot: [0, 0.6, 0.2] }, 7);
    },
    mug(s) {
      s.tube(0.115, 0.108, 0.17, '#8a5632', {}, 9).tube(0.102, 0.102, 0.172, '#e8bf88', {}, 14);
      for (let i = 0; i < 7; i++) s.box(0.014, 0.13, 0.012, '#6b3f24', { at: [Math.sin(i * 0.95) * 0.107, 0.016, Math.cos(i * 0.95) * 0.107], rot: [0, i * 0.95, 0] }, 0.003);
      // 樹枝把手，冒一片葉子
      s.tube(0.014, 0.018, 0.09, '#7a4a2a', { at: [0.1, 0.05, 0], rot: [0, 0, -1.1] }, 7).tube(0.012, 0.015, 0.1, '#7a4a2a', { at: [0.175, 0.085, 0], rot: [0, 0, 0.75] }, 7).ball(0.03, 0.007, 0.018, '#6fc25a', { at: [0.2, 0.105, 0], rot: [0, 0, 0.5] }, 7);
    },
    mat(s) {
      // 一圈小木塊串成的杯墊
      around(12, (a, i) => s.tube(0.036, 0.036, 0.02, i % 2 ? '#e8bf88' : '#c98d54', { at: [Math.sin(a) * 0.175, 0, Math.cos(a) * 0.175] }, 10));
      s.tube(0.15, 0.15, 0.018, '#b87c46', {}, 16);
    },
  },
  petal: {
    plate(s) {
      around(8, (a, i) => s.ball(0.068, 0.013, 0.1, i % 2 ? '#ffc4d8' : '#ffb0cb', { at: [Math.sin(a) * 0.14, 0.018, Math.cos(a) * 0.14], rot: [-0.12, a, 0] }, 10));
      s.tube(0.12, 0.1, 0.028, '#fff3c9', {}, 20);
    },
    mug(s) {
      bowl(s, [[0.05, 0], [0.045, 0.012], [0.09, 0.05], [0.112, 0.1], [0.104, 0.172], [0.096, 0.172], [0.1, 0.1]], '#ff8fb6');
      around(6, (a) => s.ball(0.05, 0.075, 0.016, '#ff7aa8', { at: [Math.sin(a) * 0.1, 0.125, Math.cos(a) * 0.1], rot: [0, a, 0] }, 9));
      s.ring(0.045, 0.011, '#5fbf62', { at: [0.13, 0.09, 0] }).ball(0.032, 0.008, 0.016, '#5fbf62', { at: [0.18, 0.12, 0], rot: [0, 0, 0.7] }, 7);
    },
    mat(s) {
      // 缺一角的荷葉
      sheet(s, [[0, 0.02], ...Array.from({ length: 30 }, (_, i): [number, number] => { const a = 0.22 + (i / 29) * (TAU - 0.44); return [Math.sin(a) * 0.235, Math.cos(a) * 0.235]; })], 0.02, '#5cc27a', O, [-HALF, 0, 0]);
      for (let i = 1; i < 9; i++) s.box(0.006, 0.004, 0.19, '#8fe0a0', { at: [Math.sin((i * TAU) / 9 + Math.PI) * 0.11, 0.019, Math.cos((i * TAU) / 9 + Math.PI) * -0.11], rot: [0, (i * TAU) / 9, 0] }, 0);
    },
  },
  cat: {
    plate(s) {
      s.tube(0.19, 0.13, 0.026, '#fff3df', {}, 24).tube(0.15, 0.15, 0.03, '#ffe1b8', {}, 22);
      for (const side of [-1, 1]) sheet(s, [[-0.06, 0], [0, 0.1], [0.06, 0]], 0.02, '#f4a65a', [side * 0.115, 0.004, -0.125], [-HALF, 0, side * -0.5]);
      for (const side of [-1, 1]) for (const k of [-1, 1]) s.box(0.07, 0.006, 0.007, '#8a5a3b', { at: [side * 0.185, 0.026, 0.03 + k * 0.018], rot: [0, side * k * -0.2, 0] }, 0);
    },
    mug(s) {
      s.tube(0.115, 0.095, 0.172, '#f4a65a', {}, 20).tube(0.103, 0.103, 0.174, '#fff3df', {}, 18);
      for (const side of [-1, 1]) {
        s.tube(0.003, 0.034, 0.06, '#f4a65a', { at: [side * 0.07, 0.165, 0.082], rot: [0, 0, side * -0.2], scale: [1, 1, 0.5] }, 8);
        s.ball(0.012, 0.016, 0.006, '#33262c', { at: [side * 0.04, 0.1, 0.103] }, 7);
      }
      s.ball(0.01, 0.007, 0.006, '#ff7a9c', { at: [0, 0.082, 0.107] }, 6);
      // 尾巴彎成把手
      for (let i = 0; i < 11; i++) s.ball(0.017, 0.017, 0.017, i % 4 === 3 || i > 8 ? '#c96f22' : '#f4a65a', { at: [0.105 + Math.sin((i / 10) * Math.PI) * 0.075 + i * 0.004, 0.035 + i * 0.015, 0] }, 7);
    },
    mat(s) {
      s.ball(0.15, 0.02, 0.12, '#ff9ab5', { at: [0, 0.004, 0.05] }, 18);
      for (const [x, z] of [[-0.15, -0.06], [-0.055, -0.14], [0.055, -0.14], [0.15, -0.06]] as const) s.ball(0.05, 0.019, 0.06, '#ff9ab5', { at: [x, 0.004, z] }, 11);
      s.tube(0.12, 0.12, 0.021, '#ffc2d2', { at: [0, 0, 0.03] }, 18);
    },
  },
  leaf: {
    plate(s) {
      const outline = Array.from({ length: 28 }, (_, i): [number, number] => {
        const a = (i / 28) * TAU;
        const x = Math.sin(a);
        return [x * 0.25, Math.cos(a) * 0.17 * (1 - Math.abs(x) ** 3 * 0.55)];
      });
      sheet(s, outline, 0.024, '#58b85c', O, [-HALF, 0, 0.35]);
      s.box(0.5, 0.006, 0.012, '#a8e08c', { at: [0, 0.023, 0], rot: [0, 0.35, 0] }, 0);
      for (let i = -3; i <= 3; i++) for (const side of [-1, 1]) s.box(0.006, 0.004, 0.11, '#8fd47c', { at: [Math.cos(0.35) * i * 0.058 + side * 0.026, 0.024, -Math.sin(0.35) * i * 0.058 + side * 0.055], rot: [0, 0.35 + side * 0.5, 0] }, 0);
    },
    mug(s) {
      s.tube(0.103, 0.103, 0.172, '#9ed06a', {}, 16).tube(0.09, 0.09, 0.17, '#eaf5c4', {}, 14);
      for (const y of [0.004, 0.085, 0.16]) s.ring(0.103, 0.008, '#6fa83e', { at: [0, y, 0], rot: FLAT });
      s.tube(0.012, 0.012, 0.13, '#7fb84a', { at: [0.15, 0.02, 0] }, 8);
      for (const y of [0.035, 0.13]) s.tube(0.009, 0.009, 0.06, '#7fb84a', { at: [0.1, y, 0], rot: [0, 0, -HALF] }, 7);
      s.ball(0.045, 0.006, 0.014, '#58b85c', { at: [0.18, 0.155, 0.01], rot: [0, 0.3, 0.6] }, 7);
    },
    mat(s) {
      // 竹編：直的橫的交錯
      for (let i = -3; i <= 3; i++) s.box(0.05, 0.016, 0.42, i % 2 ? '#d9b56a' : '#e8cc88', { at: [i * 0.058, 0, 0] }, 0.004).box(0.42, 0.02, 0.022, i % 2 ? '#c89a4c' : '#b98a3e', { at: [0, 0, i * 0.058] }, 0.004);
    },
  },
  camp: {
    plate(s) {
      s.box(0.42, 0.024, 0.32, '#eef4f2', {}, 0.011).box(0.44, 0.012, 0.34, '#3a74c0', { at: [0, 0.008, 0] }, 0.006);
      s.box(0.26, 0.004, 0.27, '#d5e2e6', { at: [-0.055, 0.026, 0] }, 0.002);
      for (const z of [-0.072, 0.072]) s.box(0.1, 0.004, 0.125, '#d5e2e6', { at: [0.14, 0.024, z] }, 0.002);
      s.box(0.012, 0.012, 0.29, '#ffffff', { at: [0.083, 0.022, 0] }, 0).ball(0.026, 0.012, 0.026, '#ff6b4a', { at: [0.135, 0.032, -0.07] }, 8).ball(0.022, 0.012, 0.022, '#7cc45a', { at: [0.15, 0.032, 0.06] }, 8);
    },
    mug(s) {
      s.tube(0.105, 0.105, 0.168, '#4f8fd8', {}, 22).ring(0.105, 0.007, '#26497c', { at: [0, 0.17, 0], rot: FLAT }).tube(0.098, 0.098, 0.172, WHITE, {}, 18);
      for (const [a, y] of [[0.3, 0.06], [1.4, 0.12], [-0.8, 0.11], [2.6, 0.05], [-2, 0.1], [0.9, 0.03]] as const) s.ball(0.009, 0.007, 0.004, WHITE, { at: [Math.sin(a) * 0.105, y, Math.cos(a) * 0.105], rot: [0, a, 0] }, 6);
      s.box(0.06, 0.013, 0.022, '#26497c', { at: [0.13, 0.13, 0] }, 0.004).box(0.013, 0.09, 0.022, '#26497c', { at: [0.158, 0.045, 0] }, 0.004).box(0.05, 0.013, 0.022, '#26497c', { at: [0.135, 0.04, 0] }, 0.004);
    },
    mat(s) {
      const cloth: Vec = [0, Math.PI / 4, 0];
      s.box(0.36, 0.018, 0.36, '#fff6ee', { rot: cloth }, 0.004);
      const turn = Math.SQRT1_2;
      for (const d of [-0.12, 0, 0.12]) s.box(0.06, 0.021, 0.365, '#f0575f', { at: [d * turn, 0, -d * turn], rot: cloth }, 0.002).box(0.365, 0.021, 0.06, '#f58a90', { at: [d * turn, -0.0005, d * turn], rot: cloth }, 0.002);
    },
  },
  brick: {
    plate(s) {
      s.box(0.38, 0.024, 0.38, '#ffd23f', {}, 0.004);
      for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.max(Math.abs(x), Math.abs(z)) === 2) s.tube(0.025, 0.025, 0.016, '#ffde6b', { at: [x * 0.077, 0.024, z * 0.077] }, 10);
      s.box(0.225, 0.006, 0.225, '#fff0b0', { at: [0, 0.024, 0] }, 0.002);
    },
    mug(s) {
      s.box(0.2, 0.168, 0.2, '#e8473f', {}, 0.008).box(0.176, 0.172, 0.176, '#ffd6cf', {}, 0.004);
      for (const x of [-0.06, 0, 0.06]) s.tube(0.02, 0.02, 0.014, '#ff6a60', { at: [x, 0.03, 0.1], rot: FLAT }, 10);
      for (const y of [0.03, 0.115]) s.box(0.06, 0.026, 0.04, '#3f8fe8', { at: [0.128, y, 0] }, 0.004);
      s.box(0.026, 0.111, 0.04, '#3f8fe8', { at: [0.168, 0.03, 0] }, 0.004);
    },
    mat(s) {
      s.box(0.34, 0.02, 0.34, '#4fbf7f', {}, 0.004);
      s.tube(0.042, 0.042, 0.02, '#4fbf7f', { at: [0.2, 0, 0] }, 14).tube(0.042, 0.042, 0.02, '#4fbf7f', { at: [0, 0, 0.2] }, 14);
      s.tube(0.042, 0.042, 0.022, '#2f8f5a', { at: [-0.14, 0, 0] }, 14).tube(0.042, 0.042, 0.022, '#2f8f5a', { at: [0, 0, -0.14] }, 14);
    },
  },
  shell: {
    plate(s) {
      // 扇形的貝殼，一條一條的稜
      const outline = Array.from({ length: 27 }, (_, i): [number, number] => { const a = -1.75 + (i / 26) * 3.5; const r = 0.3 + (i % 2 ? 0.012 : 0); return [Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.86 - 0.075]; });
      sheet(s, [...outline, [0.05, -0.19], [-0.05, -0.19]], 0.022, '#ffd0da', [0, 0, 0], [-HALF, 0, 0]);
      for (let i = -4; i <= 4; i++) s.box(0.012, 0.007, 0.31, '#ffb3c4', { at: [Math.sin(i * 0.33) * 0.15 * 0.82, 0.021, 0.08 - Math.cos(i * 0.33) * 0.15 * 0.86], rot: [0, -i * 0.33, 0] }, 0);
      s.ball(0.02, 0.02, 0.02, '#fff6fb', { at: [0.13, 0.035, 0.14] }, 10);
    },
    mug(s) {
      // 海螺：一圈一圈往下收
      for (const [y, r, color] of [[0, 0.07, '#ffc48a'], [0.035, 0.09, '#ffd9ae'], [0.075, 0.103, '#ffc48a'], [0.12, 0.108, '#ffe6c8']] as const) s.ball(r, 0.034, r, color, { at: [0, y + 0.024, 0] }, 16);
      s.tube(0.112, 0.105, 0.03, '#ffe6c8', { at: [0, 0.142, 0] }, 20).tube(0.1, 0.1, 0.002, '#ffb98a', { at: [0, 0.171, 0] }, 18);
      for (let i = 0; i < 4; i++) s.tube(0.002, 0.016, 0.045, '#ff9f6a', { at: [Math.sin(1.9 + i * 0.95) * 0.1, 0.13, Math.cos(1.9 + i * 0.95) * 0.1], rot: [Math.cos(1.9 + i * 0.95) * 1.1, 0, -Math.sin(1.9 + i * 0.95) * 1.1] }, 6);
      s.ring(0.04, 0.013, '#ff9f6a', { at: [0.13, 0.085, 0] });
    },
    mat(s) {
      slab(s, (a) => 0.125 + 0.125 * Math.max(0, Math.cos(a * 5)) ** 1.2, 0.02, '#ff9a5a', 0, 60);
      around(5, (a) => { for (const r of [0.15, 0.19, 0.225]) s.ball(0.012, 0.008, 0.012, '#ffd0a4', { at: [Math.sin(a) * r, 0.02, -Math.cos(a) * r] }, 6); });
    },
  },
  star: {
    plate(s) {
      star(s, [0, 0.013, 0], 0.265, '#5f6fd8', [-HALF, 0, 0]);
      s.tube(0.145, 0.12, 0.028, '#8f9cf0', {}, 20);
      around(5, (a) => s.ball(0.014, 0.01, 0.014, '#ffe27a', { at: [Math.sin(a) * 0.2, 0.026, -Math.cos(a) * 0.2] }, 7));
    },
    mug(s) {
      s.tube(0.112, 0.08, 0.17, '#3f4aa8', {}, 5).tube(0.1, 0.1, 0.172, '#c4ccff', { at: [0, 0, 0] }, 5);
      for (const [a, y] of [[0.63, 0.045], [-0.63, 0.09], [1.9, 0.09]] as const) star(s, [Math.sin(a) * 0.088, y, Math.cos(a) * 0.088], 0.03, '#ffe27a', [-0.15, a, 0]);
      // 彎月把手
      sheet(s, Array.from({ length: 22 }, (_, i): [number, number] => (i < 12 ? [Math.sin(-0.5 + (i / 11) * 4.1) * 0.075, Math.cos(-0.5 + (i / 11) * 4.1) * 0.075] : [Math.sin(3.45 - ((i - 12) / 9) * 3.8) * 0.05 - 0.02, Math.cos(3.45 - ((i - 12) / 9) * 3.8) * 0.058])), 0.026, '#ffd84a', [0.13, 0.09, -0.013]);
    },
    mat(s) {
      s.tube(0.215, 0.2, 0.02, '#ffeaa0', {}, 28);
      for (const [x, z, r] of [[0.15, 0.06, 0.03], [-0.13, 0.12, 0.038], [-0.17, -0.05, 0.022], [0.05, -0.17, 0.03], [0.02, 0.18, 0.018]] as const) s.ring(r, 0.007, '#e0bf62', { at: [x, 0.02, z], rot: FLAT }).tube(r, r, 0.001, '#f0d27c', { at: [x, 0.02, z] }, 12);
    },
  },
  cloud: {
    plate(s) {
      for (const [x, z, r] of [[-0.13, 0.03, 0.095], [0.13, 0.03, 0.095], [-0.05, -0.09, 0.11], [0.08, -0.08, 0.1], [0, 0.07, 0.12]] as const) s.ball(r, 0.024, r, WHITE, { at: [x, 0.008, z] }, 16);
      s.tube(0.14, 0.13, 0.029, '#dff1ff', {}, 20);
    },
    mug(s) {
      s.tube(0.1, 0.09, 0.17, '#eaf6ff', {}, 20).tube(0.096, 0.096, 0.173, '#bfe3ff', {}, 18);
      around(7, (a, i) => s.ball(0.05, 0.045, 0.036, WHITE, { at: [Math.sin(a) * 0.092, 0.045 + (i % 2) * 0.018, Math.cos(a) * 0.092] }, 9));
      for (const [i, color] of ['#ff6b7a', '#ffc53d', '#5ed07a', '#5aa8ff'].entries()) s.ring(0.076 - i * 0.014, 0.0075, color, { at: [0.095, 0.095, 0], rot: [0, 0, -HALF] }, Math.PI);
    },
    mat(s) {
      s.tube(0.165, 0.165, 0.021, '#ffd23f', {}, 26);
      around(12, (a, i) => sheet(s, [[-0.03, 0], [0, i % 2 ? 0.07 : 0.095], [0.03, 0]], 0.018, i % 2 ? '#ffb02e' : '#ff9a1f', [Math.sin(a) * 0.155, 0, -Math.cos(a) * 0.155], [-HALF, 0, -a]));
    },
  },
  pumpkin: {
    plate(s) {
      around(8, (a, i) => s.ball(0.072, 0.022, 0.1, i % 2 ? '#ff9436' : '#ffa850', { at: [Math.sin(a) * 0.12, 0.008, Math.cos(a) * 0.12], rot: [0, a, 0] }, 10));
      s.tube(0.125, 0.11, 0.03, '#ffd49a', {}, 20).tube(0.014, 0.022, 0.05, '#5f9a3c', { at: [0, 0.012, -0.2], rot: [-1.2, 0, 0] }, 7).ball(0.04, 0.007, 0.028, '#6fb64a', { at: [0.05, 0.025, -0.2], rot: [0, 0.6, 0] }, 8);
    },
    mug(s) {
      around(8, (a, i) => s.ball(0.05, 0.085, 0.05, i % 2 ? '#ff8a2a' : '#ff9d44', { at: [Math.sin(a) * 0.075, 0.084, Math.cos(a) * 0.075] }, 10));
      s.tube(0.1, 0.09, 0.05, '#ffb566', { at: [0, 0.122, 0] }, 18);
      for (const side of [-1, 1]) sheet(s, [[-0.02, 0], [0, 0.03], [0.02, 0]], 0.008, '#4a2412', [side * 0.038, 0.095, 0.118]);
      sheet(s, [[-0.05, 0.02], [-0.025, 0.006], [0, 0.016], [0.025, 0.006], [0.05, 0.02], [0.03, -0.014], [-0.03, -0.014]], 0.008, '#4a2412', [0, 0.058, 0.119]);
      for (let i = 0; i < 12; i++) s.ball(0.011, 0.011, 0.011, '#5f9a3c', { at: [0.115 + Math.sin((i / 11) * Math.PI) * 0.06, 0.035 + i * 0.0105, Math.sin(i * 1.1) * 0.012] }, 6);
      s.ball(0.032, 0.006, 0.022, '#6fb64a', { at: [0.17, 0.15, 0.01], rot: [0, 0, 0.5] }, 7);
    },
    mat(s) {
      // 楓葉
      const tips: [number, number][] = [[0, -0.06], [0.03, -0.1], [0.16, -0.15], [0.12, -0.06], [0.24, 0.01], [0.13, 0.05], [0.17, 0.15], [0.07, 0.11], [0, 0.25], [-0.07, 0.11], [-0.17, 0.15], [-0.13, 0.05], [-0.24, 0.01], [-0.12, -0.06], [-0.16, -0.15], [-0.03, -0.1]];
      sheet(s, tips, 0.018, '#e0522e', O, [-HALF, 0, 0]);
      s.tube(0.115, 0.115, 0.02, '#f0743e', {}, 18).box(0.012, 0.014, 0.1, '#a83a1e', { at: [0, 0, 0.12] }, 0.003);
    },
  },
  snow: {
    plate(s) {
      around(6, (a) => {
        const out = (r: number): Vec => [Math.sin(a) * r, 0, Math.cos(a) * r];
        s.box(0.03, 0.022, 0.25, '#a8dcff', { at: out(0.125), rot: [0, a, 0] }, 0.005);
        for (const side of [-1, 1]) s.box(0.02, 0.02, 0.08, '#c8eaff', { at: [out(0.18)[0] + Math.cos(a) * side * 0.025, 0, out(0.18)[2] - Math.sin(a) * side * 0.025], rot: [0, a + side * 0.8, 0] }, 0.004);
        s.ball(0.02, 0.014, 0.02, WHITE, { at: [out(0.245)[0], 0.012, out(0.245)[2]] }, 8);
      });
      s.tube(0.135, 0.12, 0.029, '#eef9ff', {}, 6);
    },
    mug(s) {
      // 冰磚砌的小冰屋，門口當把手
      s.tube(0.112, 0.112, 0.17, '#dff3ff', {}, 20).tube(0.1, 0.1, 0.173, '#b8e2ff', {}, 18);
      for (let row = 0; row < 4; row++) around(8, (a) => s.box(0.076, 0.036, 0.01, row % 2 ? '#f4fbff' : '#cdeaff', { at: [Math.sin(a + row * 0.39) * 0.11, 0.004 + row * 0.042, Math.cos(a + row * 0.39) * 0.11], rot: [0, a + row * 0.39, 0] }, 0.004));
      s.ring(0.05, 0.02, '#f4fbff', { at: [0.115, 0.07, 0] }).ring(0.112, 0.012, WHITE, { at: [0, 0.168, 0], rot: FLAT });
      for (const a of [0.2, 1.5, -1.2]) s.tube(0.012, 0.001, 0.05, '#a8dcff', { at: [Math.sin(a) * 0.118, 0.112, Math.cos(a) * 0.118] }, 6);
    },
    mat(s) {
      // 毛線手套
      const red = '#e8505f';
      s.ball(0.13, 0.02, 0.17, red, { at: [0, 0.003, -0.03] }, 18).ball(0.05, 0.019, 0.085, red, { at: [0.15, 0.003, 0.02], rot: [0, -0.6, 0] }, 11);
      s.box(0.21, 0.026, 0.07, '#fff6ee', { at: [0, 0, 0.17] }, 0.011);
      for (let i = -3; i <= 3; i++) s.box(0.01, 0.028, 0.068, '#e6d8cc', { at: [i * 0.03, 0, 0.17] }, 0);
      s.tube(0.115, 0.115, 0.021, '#f27a86', { at: [0, 0, -0.01] }, 18);
    },
  },
  royal: {
    plate(s) {
      // 有小腳的波浪金邊盤
      s.tube(0.08, 0.1, 0.012, GOLD, {}, 18);
      slab(s, petals(12, 0.215, 0.014), 0.014, GOLD, 0.008, 72);
      slab(s, petals(12, 0.2, 0.014), 0.018, '#fff9f0', 0.008, 72);
      s.ring(0.135, 0.004, GOLD, { at: [0, 0.027, 0], rot: FLAT });
      around(12, (a) => s.ball(0.011, 0.011, 0.011, '#fff6fb', { at: [Math.sin(a) * 0.212, 0.025, Math.cos(a) * 0.212] }, 7));
    },
    mug(s) {
      bowl(s, [[0.075, 0], [0.07, 0.01], [0.022, 0.024], [0.022, 0.045], [0.07, 0.065], [0.098, 0.1], [0.104, 0.14], [0.124, 0.176], [0.114, 0.176], [0.094, 0.14]], '#fff9f0');
      s.ring(0.12, 0.005, GOLD, { at: [0, 0.177, 0], rot: FLAT }).ring(0.074, 0.005, GOLD, { at: [0, 0.006, 0], rot: FLAT }).tube(0.026, 0.026, 0.008, GOLD, { at: [0, 0.032, 0] }, 12);
      around(6, (a) => s.ball(0.017, 0.026, 0.006, '#7a5cd0', { at: [Math.sin(a) * 0.098, 0.108, Math.cos(a) * 0.098], rot: [-0.25, a, 0] }, 8));
      // 上面大圈、下面小圈的把手
      s.ring(0.034, 0.008, GOLD, { at: [0.138, 0.132, 0] }).ring(0.02, 0.007, GOLD, { at: [0.122, 0.082, 0] });
    },
    mat(s) {
      // 蕾絲墊：一圈一圈的小洞
      s.tube(0.16, 0.16, 0.016, '#fffaf2', {}, 24);
      around(16, (a) => s.ring(0.03, 0.008, '#fffaf2', { at: [Math.sin(a) * 0.185, 0.008, Math.cos(a) * 0.185], rot: FLAT }));
      around(8, (a) => s.ring(0.017, 0.005, '#ffd9e6', { at: [Math.sin(a) * 0.135, 0.016, Math.cos(a) * 0.135], rot: FLAT }));
    },
  },
};

/** 杯墊的高度，上面的東西要墊高多少 */
const MAT_TOP = 0.02;
/** 杯口離桌面多高；鮮奶油、奶泡從這裡往上堆 */
export const CUP_TOP = 0.192;

/** 店裡的圖案貼在杯子的哪裡：離桌面多高、離中心多遠、偏幾度 */
export function badgeSpot(id: WareId = ware): { y: number; r: number; turn: number; size: number } | null {
  if (id === 'classic') return null;
  const spot = { y: 0.115, r: 0.114, turn: 0.45, size: 0.044 };
  return { ...spot, ...BADGE_SPOTS[id] };
}
const BADGE_SPOTS: Partial<Record<WareId, Partial<{ y: number; r: number; turn: number; size: number }>>> = {
  wood: { r: 0.117 },
  petal: { r: 0.122, y: 0.12 },
  cat: { r: 0.109, turn: -0.75, size: 0.038 },
  camp: { r: 0.109 },
  brick: { r: 0.104, turn: 0, y: 0.13 },
  shell: { r: 0.113, y: 0.13, size: 0.036 },
  star: { r: 0.085, turn: 0.63, y: 0.14, size: 0.036 },
  cloud: { r: 0.105, y: 0.15, size: 0.036 },
  pumpkin: { r: 0.126, turn: -0.75, y: 0.1, size: 0.038 },
  snow: { r: 0.119 },
  royal: { r: 0.112, y: 0.15, size: 0.03 },
};
/** 有臉的杯子轉一點，臉和圖案才不會疊在一起 */
const FACES: Partial<Record<WareId, number>> = { cat: 0.35, pumpkin: 0.35 };

let ware: WareId = 'classic';
export const currentWare = (): WareId => ware;
/** 換餐具；有換回傳 true */
export function setWare(next: WareId): boolean {
  if (next === ware) return false;
  ware = next;
  return true;
}

export function classicPlate(): Shape {
  return new Shape().tube(0.19, 0.12, 0.03, WHITE).tube(0.15, 0.15, 0.032, '#ffd9e2').ware();
}

/** 甜點的盤子 */
export function warePlate(id: WareId = ware): Shape {
  if (id === 'classic') return classicPlate();
  const s = new Shape();
  SETS[id].plate(s);
  return s.ware();
}

/** 一杯熱飲：杯墊、杯子和裡面的飲料；color 是白瓷組的杯子顏色 */
export function wareCup(color: string, drink: string, id: WareId = ware): Shape {
  if (id === 'classic') return new Shape().tube(0.2, 0.13, 0.025, WHITE).tube(0.125, 0.085, 0.17, color, { at: [0, 0.025, 0] }).ware().tube(0.11, 0.11, 0.006, drink, { at: [0, 0.192, 0] }).mark(3).ring(0.05, 0.016, color, { at: [0.14, 0.11, 0] }).mark(0);
  const s = new Shape();
  SETS[id].mat(s);
  s.ware();
  const mug = new Shape();
  SETS[id].mug(mug);
  mug.ware();
  if (id === 'brick') mug.box(0.168, 0.004, 0.168, drink, { at: [0, 0.17, 0] }, 0);
  else mug.tube(0.094, 0.094, 0.004, drink, { at: [0, 0.171, 0] }, id === 'star' ? 5 : 20);
  mug.mark(3);
  return s.put(mug, { at: [0, MAT_TOP, 0], rot: [0, FACES[id] ?? 0, 0] });
}

/** 有自己杯盤的餐點（玻璃杯、升級的餐點）：下面墊一塊這組的杯墊 */
export function onMat(dish: Shape, id: WareId = ware): Shape {
  if (id === 'classic') return dish;
  const s = new Shape();
  SETS[id].mat(s);
  s.ware();
  return s.put(dish, { at: [0, MAT_TOP, 0] });
}

/** 端東西用的托盤：和盤子同一個樣子，放大拉長 */
export function wareTray(id: WareId = ware): Shape {
  const s = new Shape();
  if (id !== 'classic') return s.put(warePlate(id), { scale: [2.5, 1.2, 1.5] });
  s.tube(0.5, 0.46, 0.024, '#c98d54', { scale: [1, 1, 0.58] }, 28).ring(0.49, 0.014, '#a86f3b', { at: [0, 0.026, 0], rot: FLAT, scale: [1, 0.58, 1] });
  return s;
}

/** 吃完的一疊：盤子和歪著的杯子 */
export function wareDirty(id: WareId = ware): Shape {
  const s = new Shape().put(warePlate(id), { at: [0.05, 0, 0.1] }).ball(0.1, 0.012, 0.07, '#b5703a', { at: [0.05, 0.035, 0.1] }, 8);
  if (id === 'classic') return s.tube(0.16, 0.1, 0.03, '#ffe1ea', { at: [-0.02, 0, -0.25] }).tube(0.09, 0.07, 0.13, WHITE, { at: [-0.02, 0.03, -0.25], rot: [0, 0, 0.1] });
  const [mat, mug] = [new Shape(), new Shape()];
  SETS[id].mat(mat);
  SETS[id].mug(mug);
  return s.put(mat, { at: [-0.02, 0, -0.25], scale: [0.8, 1, 0.8] }).put(mug, { at: [-0.02, 0.02, -0.25], rot: [0, 0.4, 0.1], scale: [0.8, 0.8, 0.8] });
}
