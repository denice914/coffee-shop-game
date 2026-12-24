// 夢裡的客人：貓咪國的貓、海底的居民、巨人桌上的玩具。整顆頭都換掉（不畫原本的臉和頭髮），身材在 ../dreams.ts。
// 座標和 locals-*.ts 一樣：衣服照 vivi 的身體；頭的原點在頭頂，頭的中心大約 y -0.3，脖子在 y -0.58。
import type { DreamerId } from '../dreams.ts';
import { FLAT, INK, O, type Costume } from './locals-a.ts';
import { Shape, type Vec } from './shape.ts';
import { DEEP, GOLD, SIDES, TORSO, WHITE, Z, around, bow, lathe, lean, plate, star, surface, type Clothes, type Profile } from './tailor.ts';

const PINK = '#ff8fab';
const BLUSH = '#ffa3a8';
const HALF = Math.PI / 2;

/** 一對眼睛：黑眼珠加亮點 */
function eyes(s: Shape, x: number, y: number, z: number, size = 0.034, color = INK): void {
  for (const side of [-1, 1]) {
    s.ball(size, size * 1.25, size * 0.5, color, { at: [side * x, y, z], rot: [0, side * x * 2.2, 0] }, 11);
    s.ball(size * 0.36, size * 0.4, size * 0.2, WHITE, { at: [side * x + size * 0.3, y + size * 0.5, z + size * 0.42] }, 7);
  }
}
/** 笑瞇瞇的眼睛 */
function smileEyes(s: Shape, x: number, y: number, z: number, r = 0.036): void {
  for (const side of [-1, 1]) s.ring(r, 0.009, INK, { at: [side * x, y, z], rot: [0, side * x * 2.2, 0] }, Math.PI);
}
function blush(s: Shape, x: number, y: number, z: number): void {
  for (const side of [-1, 1]) s.ball(0.04, 0.024, 0.012, BLUSH, { at: [side * x, y, z], rot: [0, side * 0.75, 0] }, 9);
}
const mouth = (s: Shape, y: number, z: number, r = 0.026): Shape => s.ring(r, 0.007, INK, { at: [0, y, z], rot: [0, 0, Math.PI] }, Math.PI);
/** 貓嘴：兩個小弧 */
function catMouth(s: Shape, y: number, z: number, nose = PINK): void {
  s.ball(0.02, 0.014, 0.014, nose, { at: [0, y + 0.028, z + 0.012] }, 9);
  for (const side of [-1, 1]) s.ring(0.02, 0.006, INK, { at: [side * 0.02, y, z], rot: [0, 0, Math.PI] }, Math.PI);
}
function whiskers(s: Shape, y: number, z: number, color = INK): void {
  for (const side of [-1, 1]) for (const k of [-1, 0, 1]) s.box(0.12, 0.007, 0.007, color, { at: [side * 0.27, y - k * 0.028, z], rot: [0, side * 0.5, side * k * 0.18] }, 0);
}
/** 尖尖的貓耳朵 */
function ears(s: Shape, x: number, y: number, tall: number, wide: number, color: string, tilt = 0.4, inner = '#ffb3c4'): void {
  for (const side of [-1, 1]) {
    s.tube(0.006, wide, tall, color, { at: [side * x, y, 0], rot: [0, 0, side * -tilt], scale: [1, 1, 0.55] }, 12);
    s.tube(0.004, wide * 0.6, tall * 0.68, inner, { at: [side * (x + 0.004), y + 0.012, wide * 0.32], rot: [0, 0, side * -tilt], scale: [1, 1, 0.4] }, 10);
  }
}
/** 毛茸茸的身體：衣身、手腳、肚皮和掌心 */
function fur(c: Clothes, main: string, belly: string, paw = belly, wide = 1.12): void {
  c.torso(main, wide).sleeves(main, { width: 0.056 }).legs(main, main, paw, { wide });
  c.on('hips').ball(0.11 * wide, 0.12, 0.05, belly, { at: [0, 0.53, Z + 0.1 * wide] }, 13);
  for (const [side, sign] of SIDES) c.on(`${side}LowerArm`).ball(0.06, 0.056, 0.06, paw, { at: [sign * 0.184, 0.525, 0.008] }, 11);
}
function paws(c: Clothes, color: string, r = 0.044): void {
  for (const [side, sign] of SIDES) c.on(`${side}LowerArm`).ball(r, r, r, color, { at: [sign * 0.184, 0.528, 0.008] }, 10);
}
/** 尾巴：一串球排成的曲線 */
function tail(c: Clothes, size: (k: number) => number, at: (k: number) => Vec, color: (k: number) => string, count = 14): void {
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1);
    const r = size(k);
    c.on('hips').ball(r, r, r, color(k), { at: at(k) }, 9);
  }
}
const skull = (s: Shape, rx: number, ry: number, rz: number, color: string, y = -0.3): Shape => s.ball(rx, ry, rz, color, { at: [0, y, 0] }, 22);

export const DREAMER_COSTUMES: Record<DreamerId, Costume> = {
  // ---------- 貓咪國 ----------
  // 虎斑貓：額頭三條紋、綠領巾、翹起來的環紋尾巴
  tabby: {
    body(c) {
      const main = '#f4a24a';
      fur(c, main, '#fff0d8');
      tail(c, (k) => 0.044 - k * 0.008, (k) => [Math.sin(k * 3.6) * 0.1, 0.42 + k * 0.42, -0.13 - Math.sin(k * 2.6) * 0.16], (k) => (Math.floor(k * 13) % 3 === 2 ? '#c96f22' : main));
      const s = c.on('spine');
      s.ring(0.1, 0.03, '#3fb58a', { at: [0, 0.835, Z], rot: FLAT, scale: [1, DEEP, 1] });
      plate(s, [[-0.09, 0], [0, -0.13], [0.09, 0]], 0.014, '#3fb58a', [0, 0.82, Z + 0.112], [-0.2, 0, 0]);
      star(s, [0, 0.775, Z + 0.135], 0.024, WHITE, [-0.2, 0, 0]);
    },
    head(s) {
      const main = '#f4a24a';
      skull(s, 0.31, 0.275, 0.28, main);
      ears(s, 0.18, -0.13, 0.2, 0.11, main);
      for (const x of [-0.06, 0, 0.06]) s.box(0.024, 0.1 - Math.abs(x) * 0.5, 0.02, '#c96f22', { at: [x, -0.19, 0.243 - Math.abs(x) * 0.12], rot: [-0.42, 0, 0] }, 0.008);
      for (const side of [-1, 1]) for (const y of [-0.3, -0.36]) s.box(0.09, 0.02, 0.02, '#c96f22', { at: [side * 0.272, y, 0.1], rot: [0, side * 1.1, 0] }, 0.008);
      s.ball(0.12, 0.08, 0.06, '#fff0d8', { at: [0, -0.4, 0.235] }, 14);
      eyes(s, 0.115, -0.3, 0.255);
      catMouth(s, -0.4, 0.296);
      whiskers(s, -0.37, 0.2);
    },
  },
  // 波斯貓：蓬蓬的大圓臉、扁鼻子、皺眉頭，一身長毛和緞帶
  persian: {
    body(c) {
      const main = '#f3f0fa';
      const shade = '#d9d2ec';
      c.torso(main, 1.2).sleeves(main, { width: 0.06, puff: 0.075 }).legs(main, main, shade, { wide: 1.2 });
      const hips = c.on('hips');
      // 長毛裙一層一層
      for (const [y, r, n] of [[0.36, 0.2, 13], [0.46, 0.185, 12], [0.56, 0.16, 11]] as const) around(n, (a, i) => hips.ball(0.045, 0.085, 0.04, i % 2 ? main : shade, { at: [Math.sin(a) * r, y, Z + Math.cos(a) * r * DEEP], rot: lean(a, -0.25) }, 8));
      around(12, (a, i) => c.on('spine').ball(0.045, 0.06, 0.04, i % 2 ? main : shade, { at: [Math.sin(a) * 0.14, 0.79, Z + Math.cos(a) * 0.13], rot: lean(a, -0.5) }, 8));
      tail(c, (k) => 0.05 + Math.sin(k * 2.6) * 0.07, (k) => [k * 0.24, 0.4 + k * k * 0.34, -0.16 - Math.sin(k * 2.4) * 0.14], (k) => (Math.floor(k * 9) % 2 ? main : shade), 10);
      bow(c.on('spine'), [0, 0.79, Z + 0.17], 0.075, '#c08cff');
    },
    head(s) {
      const main = '#f3f0fa';
      skull(s, 0.34, 0.27, 0.27, main);
      for (const side of [-1, 1]) {
        for (const [x, y, r] of [[0.3, -0.4, 0.09], [0.34, -0.3, 0.085], [0.23, -0.49, 0.085]] as const) s.ball(r, r * 1.1, r, y < -0.45 ? '#d9d2ec' : main, { at: [side * x, y, 0.04] }, 10);
        s.box(0.09, 0.018, 0.016, '#8d82ad', { at: [side * 0.12, -0.212, 0.246], rot: [-0.2, side * 0.3, side * -0.32] }, 0.006);
      }
      ears(s, 0.2, -0.11, 0.12, 0.085, main, 0.5);
      s.ball(0.075, 0.05, 0.04, WHITE, { at: [-0.05, -0.39, 0.25] }, 11).ball(0.075, 0.05, 0.04, WHITE, { at: [0.05, -0.39, 0.25] }, 11);
      eyes(s, 0.125, -0.3, 0.24, 0.042, '#e08a1c');
      for (const side of [-1, 1]) s.ball(0.016, 0.034, 0.01, INK, { at: [side * 0.125, -0.3, 0.262] }, 8);
      s.ball(0.024, 0.016, 0.014, PINK, { at: [0, -0.345, 0.28] }, 9);
      mouth(s, -0.43, 0.27, 0.022).ring(0.02, 0.001, INK, { at: [0, -0.4, 0.2] });
      bow(s, [0.2, -0.07, 0.14], 0.06, '#c08cff', [0, 0.3, -0.4]);
    },
  },
  // 暹羅貓：瘦高、大耳朵、深色面罩和藍眼睛，圍長圍巾
  siamese: {
    body(c) {
      const main = '#f2e2c8';
      const dark = '#6b4a3c';
      c.torso(main, 0.98).sleeves(main, { width: 0.044, lower: dark }).legs(main, dark, dark, { wide: 0.9 });
      tail(c, (k) => 0.026 - k * 0.004, (k) => [Math.sin(k * 5.4) * 0.09 + k * 0.08, 0.44 + k * 0.52, -0.12 - Math.sin(k * 2.8) * 0.12], (k) => (k < 0.3 ? '#b08f74' : dark), 20);
      for (const [side, sign] of SIDES) c.on(`${side}LowerArm`).ball(0.046, 0.05, 0.046, dark, { at: [sign * 0.184, 0.525, 0.008] }, 10);
      const s = c.on('spine');
      s.ring(0.088, 0.034, '#4a86d8', { at: [0, 0.845, Z], rot: FLAT });
      for (const [x, y, tilt] of [[0.08, 0.64, 0.1], [0.045, 0.6, -0.08]] as const) s.box(0.06, 0.2, 0.022, '#4a86d8', { at: [x, y, Z + 0.118], rot: [-0.08, 0, tilt] }, 0.008).box(0.062, 0.02, 0.026, WHITE, { at: [x, y + 0.03, Z + 0.118], rot: [-0.08, 0, tilt] }, 0.004);
    },
    head(s) {
      const main = '#f2e2c8';
      const dark = '#6b4a3c';
      skull(s, 0.265, 0.285, 0.26, main);
      ears(s, 0.19, -0.17, 0.3, 0.13, dark, 0.52, '#a87c68');
      s.ball(0.165, 0.15, 0.09, dark, { at: [0, -0.355, 0.19] }, 16).ball(0.075, 0.06, 0.06, dark, { at: [0, -0.41, 0.255] }, 12);
      for (const side of [-1, 1]) s.ball(0.05, 0.034, 0.02, '#5ec4ff', { at: [side * 0.1, -0.3, 0.262], rot: [0, side * 0.3, side * 0.45] }, 12).ball(0.012, 0.03, 0.01, INK, { at: [side * 0.1, -0.3, 0.28] }, 8).ball(0.009, 0.009, 0.005, WHITE, { at: [side * 0.1 + 0.012, -0.286, 0.288] }, 6);
      catMouth(s, -0.425, 0.312, '#3a2620');
      whiskers(s, -0.4, 0.2, WHITE);
    },
  },
  // 摺耳貓：耳朵往前摺、圓滾滾，穿著麻花毛衣
  fold: {
    body(c) {
      const main = '#9fa8bd';
      const knit = '#ffd98a';
      c.torso(knit, 1.18).sleeves(knit, { width: 0.062, cuff: '#e8b84a' }).legs(main, main, '#e9ecf4', { wide: 1.24 });
      const hips = c.on('hips');
      lathe(hips, [[0.16, 0.44], [0.19, 0.5], [0.17, 0.62]], knit);
      hips.ring(0.17, 0.02, '#e8b84a', { at: [0, 0.445, Z], rot: FLAT, scale: [1, DEEP, 1] });
      const wide = TORSO.map(([r, y]): [number, number] => [r * 1.18, y]);
      for (const a of [-0.45, 0, 0.45]) for (let i = 0; i < 6; i++) c.on('spine').ball(0.016, 0.02, 0.01, '#e8b84a', { at: surface(wide, 0.61 + i * 0.036, a + (i % 2 ? 0.05 : -0.05), 0.002), rot: [0, a, (i % 2 ? 1 : -1) * 0.6] }, 7);
      c.on('spine').ring(0.1, 0.034, '#e8b84a', { at: [0, 0.84, Z], rot: FLAT, scale: [1, DEEP, 1] });
      for (const [side, sign] of SIDES) c.on(`${side}LowerArm`).ball(0.06, 0.05, 0.06, '#e9ecf4', { at: [sign * 0.186, 0.515, 0.01] }, 11);
      tail(c, (k) => 0.05 - k * 0.006, (k) => [k * 0.2, 0.42 - Math.sin(k * 2.2) * 0.05 + k * 0.1, -0.15 - k * 0.12], () => main, 8);
    },
    head(s) {
      const main = '#9fa8bd';
      skull(s, 0.33, 0.29, 0.29, main);
      // 往前蓋下來的小耳朵
      for (const side of [-1, 1]) s.ball(0.1, 0.035, 0.085, '#8791a8', { at: [side * 0.17, -0.085, 0.12], rot: [0.85, side * 0.4, side * -0.5] }, 13);
      s.ball(0.13, 0.085, 0.06, '#e9ecf4', { at: [0, -0.4, 0.245] }, 14);
      for (const side of [-1, 1]) s.ball(0.062, 0.062, 0.022, '#ffd23f', { at: [side * 0.12, -0.29, 0.262], rot: [0, side * 0.35, 0] }, 14).ball(0.04, 0.044, 0.016, INK, { at: [side * 0.12, -0.29, 0.278], rot: [0, side * 0.35, 0] }, 12).ball(0.014, 0.014, 0.008, WHITE, { at: [side * 0.12 + 0.014, -0.272, 0.294] }, 7);
      catMouth(s, -0.4, 0.3);
      blush(s, 0.22, -0.38, 0.2);
    },
  },
  // 燕尾服貓：高禮帽、單片眼鏡、領結和燕子尾巴
  tuxCat: {
    body(c) {
      const black = '#34303e';
      c.torso(black, 1.06).sleeves(black, { width: 0.052, cuff: WHITE }).legs(black, black, WHITE, { wide: 1.05 });
      const s = c.on('spine');
      s.ball(0.075, 0.14, 0.03, WHITE, { at: [0, 0.71, Z + 0.105] }, 14);
      bow(s, [0, 0.815, Z + 0.125], 0.052, '#e8304a');
      for (const y of [0.68, 0.74]) s.ball(0.011, 0.011, 0.008, GOLD, { at: [0, y, Z + 0.137] }, 7);
      // 左右兩片燕尾
      for (const side of [-1, 1]) plate(c.on('hips'), [[-0.07, 0], [-0.045, -0.3], [0.02, -0.36], [0.07, 0]], 0.016, black, [side * 0.075, 0.6, Z - 0.13], [0.16, 0, side * 0.1]);
      tail(c, (k) => 0.034 - k * 0.004, (k) => [0.05 + Math.sin(k * 4.4) * 0.12, 0.46 + k * 0.4, -0.17 - Math.sin(k * 2.6) * 0.1], (k) => (k > 0.8 ? WHITE : black), 16);
      for (const [side, sign] of SIDES) c.on(`${side}LowerArm`).ball(0.054, 0.05, 0.054, WHITE, { at: [sign * 0.186, 0.52, 0.008] }, 10);
    },
    head(s) {
      const black = '#34303e';
      skull(s, 0.295, 0.275, 0.27, black);
      ears(s, 0.19, -0.14, 0.17, 0.095, black, 0.55);
      s.ball(0.11, 0.12, 0.05, WHITE, { at: [0, -0.4, 0.232] }, 14).tube(0.004, 0.05, 0.17, WHITE, { at: [0, -0.33, 0.25], rot: [-0.35, 0, 0], scale: [1, 1, 0.4] }, 8);
      for (const side of [-1, 1]) s.ball(0.05, 0.044, 0.018, '#9be86a', { at: [side * 0.12, -0.3, 0.25], rot: [0, side * 0.35, 0] }, 12).ball(0.014, 0.036, 0.012, INK, { at: [side * 0.12, -0.3, 0.266] }, 8).ball(0.009, 0.01, 0.006, WHITE, { at: [side * 0.12 + 0.012, -0.284, 0.276] }, 6);
      s.ring(0.066, 0.01, GOLD, { at: [0.12, -0.3, 0.268], rot: [0, 0.35, 0] });
      for (let i = 0; i < 8; i++) s.ball(0.007, 0.007, 0.007, GOLD, { at: [0.186 + Math.sin(i * 0.4) * 0.016, -0.32 - i * 0.02, 0.236 - i * 0.004] }, 6);
      catMouth(s, -0.405, 0.282);
      s.tube(0.115, 0.1, 0.17, '#2a2633', { at: [0.02, -0.04, 0], rot: [0, 0, -0.1] }, 18).tube(0.17, 0.17, 0.018, '#2a2633', { at: [0.018, -0.045, 0], rot: [0, 0, -0.1] }, 20).tube(0.108, 0.106, 0.04, '#e8304a', { at: [0.021, -0.028, 0], rot: [0, 0, -0.1] }, 18);
    },
  },
  // 三花招財貓：紅項圈大鈴鐺、金幣肚兜、短短的麒麟尾
  calico: {
    body(c) {
      fur(c, '#fffaf0', '#ffe9d0', '#fffaf0', 1.16);
      const hips = c.on('hips');
      hips.ball(0.07, 0.09, 0.05, '#e88a3a', { at: [0.1, 0.57, Z + 0.06], rot: [0, 0.8, 0] }, 11).ball(0.08, 0.07, 0.05, '#4a3f4c', { at: [-0.09, 0.5, Z - 0.09] }, 11);
      // 肚兜和金幣
      const s = c.on('spine');
      lathe(s, [[0.123, 0.62], [0.132, 0.7], [0.142, 0.76]], '#e8304a');
      plate(hips, [[-0.115, 0.13], [-0.09, 0], [0, -0.04], [0.09, 0], [0.115, 0.13]], 0.016, '#e8304a', [0, 0.49, Z + 0.15], [-0.06, 0, 0]);
      hips.ball(0.055, 0.075, 0.016, GOLD, { at: [0, 0.56, Z + 0.17] }, 14).box(0.016, 0.07, 0.01, '#b87a18', { at: [0, 0.525, Z + 0.18] }, 0);
      s.ring(0.1, 0.024, '#e8304a', { at: [0, 0.84, Z], rot: FLAT, scale: [1, DEEP, 1] }).ball(0.042, 0.042, 0.04, GOLD, { at: [0, 0.8, Z + 0.125] }, 11);
      for (const [x, y, z, color] of [[0, 0.45, -0.15, '#fffaf0'], [0.03, 0.49, -0.19, '#e88a3a'], [-0.01, 0.53, -0.19, '#4a3f4c']] as const) hips.ball(0.055, 0.05, 0.055, color, { at: [x, y, z] }, 9);
    },
    head(s) {
      skull(s, 0.315, 0.28, 0.28, '#fffaf0');
      s.tube(0.006, 0.1, 0.18, '#e88a3a', { at: [0.18, -0.12, 0], rot: [0, 0, -0.42], scale: [1, 1, 0.55] }, 12).tube(0.006, 0.1, 0.18, '#4a3f4c', { at: [-0.18, -0.12, 0], rot: [0, 0, 0.42], scale: [1, 1, 0.55] }, 12);
      s.ball(0.15, 0.12, 0.1, '#e88a3a', { at: [0.14, -0.155, 0.135], rot: [-0.4, 0.4, 0] }, 14).ball(0.13, 0.13, 0.1, '#4a3f4c', { at: [-0.17, -0.18, 0.09], rot: [-0.3, -0.5, 0] }, 14);
      smileEyes(s, 0.12, -0.31, 0.264, 0.04);
      catMouth(s, -0.4, 0.268);
      whiskers(s, -0.375, 0.2);
      blush(s, 0.21, -0.38, 0.2);
    },
  },

  // ---------- 海底 ----------
  // 章魚：圓圓高高的大頭、嘟嘴、八隻腳當裙子
  octopus: {
    body(c) {
      const main = '#ff7a6a';
      c.torso(main, 1.04).sleeves(main, { width: 0.046 }).legs(main, main, main);
      paws(c, '#ff9a86');
      const hips = c.on('hips');
      lathe(hips, [[0.2, 0.36], [0.19, 0.44], [0.13, 0.6]], main);
      around(8, (a) => {
        for (let i = 0; i < 8; i++) {
          const k = i / 7;
          const r = 0.18 + k * 0.17;
          const size = 0.052 - k * 0.026;
          hips.ball(size, size, size, main, { at: [Math.sin(a + k * 0.35) * r, 0.36 - Math.sin(k * 2.2) * 0.2, Z + Math.cos(a + k * 0.35) * r] }, 9);
          if (i % 2) hips.ball(size * 0.45, size * 0.2, size * 0.45, '#ffd5c9', { at: [Math.sin(a + k * 0.35) * r, 0.36 - Math.sin(k * 2.2) * 0.2 + size * 0.9, Z + Math.cos(a + k * 0.35) * r] }, 7);
        }
      });
    },
    head(s) {
      const main = '#ff7a6a';
      s.ball(0.3, 0.34, 0.29, main, { at: [0, -0.2, -0.02] }, 22).ball(0.25, 0.14, 0.24, main, { at: [0, -0.44, 0.02] }, 18);
      for (const [a, y] of [[-0.9, 0], [0.8, 0.04], [2.4, -0.05], [-2.5, 0.02]] as const) s.ball(0.04, 0.045, 0.014, '#ff9a86', { at: [Math.sin(a) * 0.25, y - 0.02, Math.cos(a) * 0.24], rot: [0, a, 0] }, 9);
      eyes(s, 0.105, -0.35, 0.262, 0.038);
      // 嘟起來的嘴
      s.tube(0.04, 0.05, 0.06, '#ff5a52', { at: [0, -0.445, 0.24], rot: [HALF, 0, 0] }, 14).tube(0.024, 0.024, 0.01, '#8a2a30', { at: [0, -0.445, 0.297], rot: [HALF, 0, 0] }, 10);
      blush(s, 0.2, -0.42, 0.19);
    },
  },
  // 河豚：整個人像一顆刺刺球
  puffer: {
    body(c) {
      const main = '#ffd45e';
      c.torso(main).sleeves(main, { width: 0.044 }).legs(main, main, '#f0a83a');
      paws(c, '#f0a83a');
      const hips = c.on('hips');
      hips.ball(0.26, 0.24, 0.24, main, { at: [0, 0.54, Z] }, 20).ball(0.2, 0.17, 0.08, '#fff8e4', { at: [0, 0.5, Z + 0.18] }, 16);
      for (let row = 0; row < 4; row++) {
        const y = 0.38 + row * 0.1;
        const r = Math.sqrt(Math.max(0, 1 - ((y - 0.54) / 0.24) ** 2)) * 0.255;
        around(9, (a) => {
          if (row < 3 && Math.cos(a) > 0.7) return;
          hips.tube(0.002, 0.018, 0.075, '#f0a83a', { at: [Math.sin(a + row * 0.35) * r, y, Z + Math.cos(a + row * 0.35) * r * 0.93], rot: lean(a + row * 0.35, HALF - (row - 1.5) * 0.45) }, 6);
        });
      }
      plate(hips, [[-0.03, 0], [-0.12, 0.1], [-0.05, 0.06], [0, 0.13], [0.05, 0.06], [0.12, 0.1], [0.03, 0]], 0.02, '#f0a83a', [0, 0.5, Z - 0.3], [-0.8, 0, 0]);
    },
    head(s) {
      const main = '#ffd45e';
      skull(s, 0.31, 0.28, 0.28, main);
      s.ball(0.23, 0.14, 0.1, '#fff8e4', { at: [0, -0.42, 0.19] }, 16);
      for (const [a, up] of [[0, 1.2], [1.1, 0.9], [-1.1, 0.9], [2.1, 0.8], [-2.1, 0.8], [3.14, 0.9], [1.6, 0.25], [-1.6, 0.25], [2.6, 0.2], [-2.6, 0.2], [0.55, 0.75], [-0.55, 0.75]] as const) s.tube(0.002, 0.02, 0.08, '#f0a83a', { at: [Math.sin(a) * Math.cos(up) * 0.3, -0.3 + Math.sin(up) * 0.27, Math.cos(a) * Math.cos(up) * 0.27], rot: lean(a, HALF - up) }, 6);
      for (const side of [-1, 1]) {
        s.ball(0.07, 0.07, 0.03, WHITE, { at: [side * 0.15, -0.27, 0.23], rot: [0, side * 0.5, 0] }, 13).ball(0.036, 0.04, 0.02, INK, { at: [side * 0.145, -0.27, 0.256] }, 10).ball(0.012, 0.012, 0.008, WHITE, { at: [side * 0.145 + 0.012, -0.254, 0.274] }, 6);
        s.ball(0.03, 0.08, 0.07, '#f0a83a', { at: [side * 0.33, -0.33, 0], rot: [0, 0, side * 0.6] }, 9);
      }
      s.ball(0.04, 0.024, 0.024, '#ff9a86', { at: [0, -0.385, 0.29] }, 10).ball(0.022, 0.01, 0.01, '#a84a4a', { at: [0, -0.385, 0.312] }, 8);
      blush(s, 0.225, -0.37, 0.2);
    },
  },
  // 鯊魚：長長的鼻子、一排牙齒、背鰭和彎彎的尾鰭
  shark: {
    body(c) {
      const main = '#6f8fc0';
      fur(c, main, '#eef4ff', main, 1.1);
      const s = c.on('spine');
      s.ball(0.085, 0.12, 0.04, '#eef4ff', { at: [0, 0.69, Z + 0.1] }, 13);
      plate(s, [[0, 0], [0.02, 0.2], [0.16, 0.02], [0.13, -0.04]], 0.03, main, [0.015, 0.68, Z - 0.11], [0, HALF, 0]);
      const hips = c.on('hips');
      tail(c, (k) => 0.085 - k * 0.055, (k) => [0, 0.44 - k * 0.05, -0.13 - k * 0.24], () => main, 8);
      plate(hips, [[0, 0], [0.12, 0.2], [0.17, 0.2], [0.08, -0.02], [0.13, -0.13], [0.05, -0.1]], 0.026, main, [0.013, 0.39, Z - 0.36], [0, HALF, 0]);
      for (const [side, sign] of SIDES) for (const x of [-0.02, 0.012]) c.on(`${side}UpperArm`).box(0.008, 0.05, 0.02, '#4a689c', { at: [sign * (0.12 + x), 0.76, 0.05], rot: [0, 0, sign * 0.3] }, 0);
    },
    head(s) {
      const main = '#6f8fc0';
      skull(s, 0.28, 0.27, 0.28, main);
      s.tube(0.03, 0.2, 0.32, main, { at: [0, -0.24, 0.12], rot: [HALF - 0.12, 0, 0], scale: [1.15, 1, 0.72] }, 18).ball(0.036, 0.028, 0.03, main, { at: [0, -0.202, 0.435] }, 10);
      s.ball(0.2, 0.1, 0.16, '#eef4ff', { at: [0, -0.45, 0.12] }, 16);
      s.ball(0.15, 0.045, 0.1, '#a83a4a', { at: [0, -0.375, 0.2] }, 16);
      for (let i = 0; i < 9; i++) {
        const b = -1 + (i / 8) * 2;
        s.tube(0.001, 0.018, 0.045, WHITE, { at: [Math.sin(b) * 0.155, -0.345, 0.2 + Math.cos(b) * 0.09], rot: [Math.PI, 0, 0] }, 4).tube(0.001, 0.016, 0.036, WHITE, { at: [Math.sin(b) * 0.14, -0.41, 0.19 + Math.cos(b) * 0.09] }, 4);
      }
      for (const side of [-1, 1]) {
        s.ball(0.034, 0.04, 0.02, INK, { at: [side * 0.19, -0.22, 0.2], rot: [0, side * 0.85, 0] }, 10).ball(0.012, 0.012, 0.008, WHITE, { at: [side * 0.196, -0.205, 0.216] }, 6);
        for (const z of [-0.02, 0.03, 0.08]) s.box(0.012, 0.09, 0.012, '#4a689c', { at: [side * 0.268, -0.4, z], rot: [0.15, 0, side * -0.1] }, 0);
      }
      plate(s, [[0, 0], [-0.03, 0.17], [0.15, 0]], 0.03, main, [0.015, -0.06, 0.03], [0, HALF, 0]);
    },
  },
  // 小丑魚：扁扁的臉、白條紋、大嘴唇、兩邊的胸鰭當手
  clownfish: {
    body(c) {
      const main = '#ff8432';
      c.torso(main, 1.08).sleeves(main, { width: 0.048 }).legs(main, main, '#3a3040', { wide: 1.02 });
      const hips = c.on('hips');
      const belly: Profile = [[0.06, 0.38], [0.15, 0.43], [0.165, 0.52], [0.13, 0.63]];
      lathe(hips, belly, main);
      for (const [y0, y1, color] of [[0.44, 0.52, WHITE], [0.43, 0.442, '#3a3040'], [0.52, 0.532, '#3a3040']] as const) lathe(hips, [[surface(belly, y0, HALF, 0.005)[0], y0], [surface(belly, y1, HALF, 0.005)[0], y1]], color);
      for (const [, sign] of SIDES) for (const i of [-1, 0, 1]) c.on(sign > 0 ? 'leftLowerArm' : 'rightLowerArm').ball(0.026, 0.08, 0.014, i ? '#ffb066' : main, { at: [sign * (0.2 + i * 0.026), 0.5, 0.01], rot: [0, 0, sign * (0.25 + i * 0.35)] }, 9);
      for (const i of [-1, 0, 1]) hips.ball(0.016, 0.05, 0.12, i ? '#ffb066' : main, { at: [0, 0.46 + i * 0.07, Z - 0.23], rot: [i * -0.45, 0, 0] }, 9);
    },
    head(s) {
      const main = '#ff8432';
      skull(s, 0.24, 0.29, 0.3, main);
      for (const [z, r] of [[0.075, 0.262], [-0.14, 0.235]] as const) s.tube(r, r, 0.07, WHITE, { at: [0, -0.3, z], rot: [HALF, 0, 0], scale: [0.95, 1, 1.12] }, 24).tube(r - 0.002, r - 0.002, 0.088, '#3a3040', { at: [0, -0.3, z - 0.009], rot: [HALF, 0, 0], scale: [0.95, 1, 1.12] }, 24);
      for (const [y, z, r] of [[0.0, 0.02, 0.1], [0.0, -0.1, 0.08]] as const) s.ball(0.018, r, r * 0.8, '#ffb066', { at: [0, y, z] }, 10);
      eyes(s, 0.135, -0.27, 0.22, 0.042);
      s.ball(0.075, 0.026, 0.034, '#ffb9a0', { at: [0, -0.385, 0.275] }, 12).ball(0.066, 0.024, 0.032, '#ffb9a0', { at: [0, -0.425, 0.262] }, 12).box(0.09, 0.006, 0.01, '#a84a4a', { at: [0, -0.408, 0.302] }, 0);
    },
  },
  // 海龜：小小的頭、大大的龜殼、鰭狀的手
  turtle: {
    body(c) {
      const main = '#8ecf8a';
      c.torso(main, 1.02).sleeves(main, { width: 0.05 }).legs(main, main, '#6fb56e', { wide: 1.12 });
      const s = c.on('spine');
      s.ball(0.24, 0.29, 0.14, '#3f8a5a', { at: [0, 0.6, Z - 0.12] }, 20).ring(0.245, 0.034, '#e8d08a', { at: [0, 0.6, Z - 0.09], scale: [1, 1.2, 1] });
      for (const [x, y] of [[0, 0.6], [0, 0.76], [0, 0.44], [0.13, 0.68], [-0.13, 0.68], [0.13, 0.52], [-0.13, 0.52]] as const) s.tube(0.045, 0.062, 0.02, '#66b87c', { at: [x, y, Z - 0.262 + (x * x + (y - 0.6) ** 2) * 1.75], rot: [-HALF - (y - 0.6) * 1.1, 0, x * -1.6] }, 6);
      s.ball(0.12, 0.17, 0.05, '#f4e6b4', { at: [0, 0.65, Z + 0.08] }, 14);
      for (const y of [0.58, 0.66, 0.74]) s.box(0.17, 0.008, 0.01, '#d8c282', { at: [0, y, Z + 0.127] }, 0);
      for (const [side, sign] of SIDES) c.on(`${side}LowerArm`).ball(0.03, 0.115, 0.07, '#6fb56e', { at: [sign * 0.2, 0.52, 0.01], rot: [0, 0, sign * 0.3] }, 12);
    },
    head(s) {
      const main = '#8ecf8a';
      s.ball(0.23, 0.215, 0.24, main, { at: [0, -0.34, 0.02] }, 20).ball(0.16, 0.09, 0.09, main, { at: [0, -0.41, 0.19] }, 14);
      for (const [x, y, z] of [[0, -0.15, 0.07], [0.1, -0.17, 0], [-0.1, -0.17, 0], [0.04, -0.14, -0.06]] as const) s.ball(0.042, 0.02, 0.042, '#6fb56e', { at: [x, y, z] }, 6);
      for (const side of [-1, 1]) s.ball(0.055, 0.06, 0.03, WHITE, { at: [side * 0.115, -0.31, 0.215], rot: [0, side * 0.4, 0] }, 12).ball(0.03, 0.036, 0.018, INK, { at: [side * 0.11, -0.315, 0.24] }, 10).ball(0.01, 0.01, 0.006, WHITE, { at: [side * 0.11 + 0.01, -0.3, 0.256] }, 6).ball(0.058, 0.026, 0.034, main, { at: [side * 0.115, -0.268, 0.212], rot: [0, side * 0.4, side * -0.15] }, 11);
      s.ring(0.07, 0.007, INK, { at: [0, -0.385, 0.27], rot: [0.1, 0, Math.PI + 0.45] }, Math.PI - 0.9);
      blush(s, 0.175, -0.4, 0.19);
    },
  },
  // 水母：透亮的鐘形帽、荷葉邊、一條條長長的觸手
  jelly: {
    body(c) {
      const main = '#d9b8ff';
      const light = '#f4e8ff';
      c.torso(light, 0.98).sleeves(light, { width: 0.042 }).legs(light, light, main, { wide: 0.92 });
      paws(c, main, 0.038);
      const skirt = c.skirt(main, 0.19, 0.42, 1);
      c.frill(skirt, 0.425, light, 16, 0.036);
      const hips = c.on('hips');
      around(10, (a, n) => {
        for (let i = 0; i < 9; i++) hips.ball(0.017 - i * 0.001, 0.024, 0.017 - i * 0.001, n % 2 ? '#ff9ed8' : '#9ad8ff', { at: [Math.sin(a) * 0.16 + Math.sin(i * 0.9 + n) * 0.018, 0.41 - i * 0.036, Z + Math.cos(a) * 0.15 + Math.cos(i * 0.9 + n) * 0.018] }, 6);
      });
    },
    head(s) {
      const main = '#d9b8ff';
      const light = '#f4e8ff';
      s.ball(0.21, 0.2, 0.2, light, { at: [0, -0.38, 0.01] }, 18);
      lathe(s, [[0.35, -0.3], [0.37, -0.2], [0.33, -0.05], [0.22, 0.06], [0.001, 0.11]], main, 1, O);
      lathe(s, [[0.2, -0.24], [0.35, -0.3]], '#b892f0', 1, O);
      around(14, (a, i) => s.ball(0.05, 0.034, 0.04, i % 2 ? light : '#ff9ed8', { at: [Math.sin(a) * 0.345, -0.305, Math.cos(a) * 0.345] }, 8));
      for (const [a, y, r] of [[0.3, -0.05, 0.045], [-0.7, -0.09, 0.035], [2, -0.04, 0.05], [-2.4, -0.06, 0.04]] as const) s.ball(r, r, 0.012, light, { at: [Math.sin(a) * (0.33 - (y + 0.1) * 0.6), y, Math.cos(a) * (0.33 - (y + 0.1) * 0.6)], rot: lean(a, 0.5) }, 9);
      eyes(s, 0.085, -0.41, 0.19, 0.028);
      mouth(s, -0.46, 0.203, 0.02);
      blush(s, 0.14, -0.455, 0.155);
    },
  },

  // ---------- 巨人的桌上 ----------
  // 泰迪熊：圓耳朵、縫線肚子、補丁
  teddy: {
    body(c) {
      const main = '#c98a52';
      fur(c, main, '#f2d3a4', '#f2d3a4', 1.24);
      const hips = c.on('hips');
      hips.ball(0.17, 0.16, 0.15, main, { at: [0, 0.53, Z - 0.01] }, 16);
      for (let i = 0; i < 6; i++) hips.box(0.028, 0.007, 0.01, '#8a5a30', { at: [0, 0.45 + i * 0.034, Z + 0.16 - Math.abs(i - 2.5) * 0.006] }, 0);
      hips.box(0.07, 0.07, 0.014, '#7aa8e8', { at: [0.1, 0.5, Z + 0.115], rot: [0, 0.7, 0.2] }, 0.004).ball(0.04, 0.04, 0.036, main, { at: [0, 0.48, Z - 0.17] }, 9);
      bow(c.on('spine'), [0, 0.815, Z + 0.14], 0.07, '#e8304a');
    },
    head(s) {
      const main = '#c98a52';
      skull(s, 0.3, 0.27, 0.27, main);
      for (const side of [-1, 1]) s.ball(0.1, 0.1, 0.05, main, { at: [side * 0.22, -0.09, 0] }, 14).ball(0.062, 0.062, 0.03, '#f2d3a4', { at: [side * 0.22, -0.09, 0.034] }, 12);
      s.ball(0.12, 0.09, 0.08, '#f2d3a4', { at: [0, -0.39, 0.235] }, 14).ball(0.036, 0.026, 0.022, '#4a2f22', { at: [0, -0.35, 0.31] }, 10);
      s.box(0.007, 0.05, 0.01, '#8a5a30', { at: [0, -0.425, 0.31], rot: [0.2, 0, 0] }, 0);
      for (const side of [-1, 1]) s.ring(0.022, 0.006, '#8a5a30', { at: [side * 0.022, -0.42, 0.304], rot: [0, 0, Math.PI] }, Math.PI).ball(0.036, 0.036, 0.018, INK, { at: [side * 0.11, -0.28, 0.255] }, 11).ball(0.012, 0.012, 0.008, WHITE, { at: [side * 0.11 + 0.012, -0.265, 0.272] }, 6);
    },
  },
  // 鐵皮機器人：方方的頭、儀表板肚子、夾子手
  robot: {
    body(c) {
      const main = '#7fb8c8';
      const dark = '#4f7f90';
      c.sleeves('#c8d4dc', { width: 0.04 }).legs('#c8d4dc', '#c8d4dc', dark, { wide: 0.95 });
      const s = c.on('spine');
      s.box(0.27, 0.24, 0.21, main, { at: [0, 0.61, Z] }, 0.03).tube(0.05, 0.05, 0.06, '#c8d4dc', { at: [0, 0.84, Z] }, 12);
      s.box(0.19, 0.13, 0.014, '#eef6fa', { at: [0, 0.675, Z + 0.105] }, 0.01);
      s.ring(0.034, 0.007, dark, { at: [-0.045, 0.745, Z + 0.114] }).box(0.007, 0.03, 0.008, '#e8304a', { at: [-0.045, 0.745, Z + 0.116], rot: [0, 0, -0.6] }, 0);
      for (const [i, color] of ['#e8304a', '#ffd23f', '#5ed07a'].entries()) s.ball(0.016, 0.016, 0.01, color, { at: [0.012 + i * 0.034, 0.77, Z + 0.114] }, 8).box(0.022, 0.012 + i * 0.014, 0.01, dark, { at: [0.012 + i * 0.034, 0.69, Z + 0.112] }, 0);
      c.on('hips').box(0.24, 0.12, 0.19, dark, { at: [0, 0.48, Z] }, 0.03);
      for (const [side, sign] of SIDES) {
        const arm = c.on(`${side}LowerArm`);
        for (const y of [0.58, 0.62, 0.66]) arm.ring(0.044, 0.01, dark, { at: [sign * 0.168, y, 0.004], rot: FLAT });
        for (const k of [-1, 1]) arm.ring(0.044, 0.014, '#e8304a', { at: [sign * 0.188 + k * 0.016, 0.505, 0.01], rot: [0, 0, k > 0 ? -1.2 : 1.3] }, Math.PI * 0.9);
        c.on(`${side}LowerLeg`).box(0.12, 0.075, 0.18, dark, { at: [sign * 0.052, 0, 0.03] }, 0.02);
      }
    },
    head(s) {
      const main = '#7fb8c8';
      s.box(0.5, 0.4, 0.42, main, { at: [0, -0.52, 0] }, 0.05).box(0.42, 0.23, 0.02, '#eef6fa', { at: [0, -0.41, 0.206] }, 0.02);
      for (const side of [-1, 1]) {
        s.tube(0.07, 0.07, 0.03, '#ffd23f', { at: [side * 0.1, -0.28, 0.215], rot: [HALF, 0, 0] }, 16).tube(0.036, 0.036, 0.034, INK, { at: [side * 0.1, -0.28, 0.217], rot: [HALF, 0, 0] }, 12);
        s.tube(0.055, 0.055, 0.05, '#4f7f90', { at: [side * 0.25, -0.32, 0], rot: [0, 0, side * -HALF] }, 12).ball(0.03, 0.03, 0.03, '#e8304a', { at: [side * 0.31, -0.32, 0] }, 9);
        for (const y of [-0.16, -0.48]) s.ball(0.016, 0.016, 0.01, '#4f7f90', { at: [side * 0.215, y, 0.21] }, 7);
      }
      s.box(0.18, 0.045, 0.03, '#4f7f90', { at: [0, -0.47, 0.21] }, 0.01);
      for (let i = -2; i <= 2; i++) s.box(0.01, 0.045, 0.034, '#eef6fa', { at: [i * 0.034, -0.47, 0.212] }, 0);
      s.tube(0.012, 0.012, 0.12, '#4f7f90', { at: [0, -0.12, 0] }, 8).ball(0.04, 0.04, 0.04, '#ff5a5f', { at: [0, 0.02, 0] }, 11).ring(0.03, 0.007, '#c8d4dc', { at: [0, -0.07, 0], rot: FLAT });
    },
  },
  // 木頭士兵：高高的毛帽、八字鬍、金色肩章
  soldier: {
    body(c) {
      const red = '#d8303f';
      c.torso(red, 1.06).sleeves(red, { width: 0.05, cuff: GOLD }).legs(WHITE, WHITE, '#2c2733', { boot: 0.16 }).belt(WHITE, GOLD, 0.6, 1.06);
      const s = c.on('spine');
      const wide = TORSO.map(([r, y]): [number, number] => [r * 1.06, y]);
      for (const y of [0.67, 0.72, 0.77]) for (const side of [-1, 1]) s.ball(0.013, 0.013, 0.009, GOLD, { at: surface(wide, y, side * 0.42, 0.003) }, 7).box(0.045, 0.008, 0.008, GOLD, { at: surface(wide, y, side * 0.2, 0.004), rot: [0, side * 0.2, 0] }, 0);
      for (const [side, sign] of SIDES) {
        const arm = c.on(`${side}UpperArm`);
        arm.ball(0.062, 0.02, 0.062, GOLD, { at: [sign * 0.118, 0.855, 0] }, 12);
        around(9, (a) => arm.box(0.01, 0.034, 0.01, GOLD, { at: [sign * 0.118 + Math.sin(a) * 0.054, 0.82, Math.cos(a) * 0.054] }, 0));
        c.on(`${side}LowerArm`).ball(0.042, 0.042, 0.042, WHITE, { at: [sign * 0.182, 0.525, 0.008] }, 10);
      }
      lathe(c.on('hips'), [[0.185, 0.47], [0.15, 0.55], [0.12, 0.63]], red).ring(0.185, 0.011, GOLD, { at: [0, 0.472, Z], rot: FLAT, scale: [1, DEEP, 1] });
    },
    head(s) {
      const wood = '#ffd9b4';
      s.tube(0.21, 0.2, 0.34, wood, { at: [0, -0.56, 0] }, 24);
      s.tube(0.235, 0.215, 0.42, '#2c2733', { at: [0, -0.24, -0.01] }, 24).ball(0.235, 0.09, 0.235, '#2c2733', { at: [0, 0.18, -0.01] }, 20);
      s.tube(0.222, 0.222, 0.035, GOLD, { at: [0, -0.235, -0.01] }, 24).ball(0.13, 0.014, 0.1, '#1f1b26', { at: [0, -0.235, 0.21], rot: [0.25, 0, 0] }, 14);
      star(s, [0, -0.06, 0.216], 0.06, GOLD);
      for (let i = 0; i < 7; i++) s.ball(0.03 - i * 0.002, 0.04, 0.026, '#e8304a', { at: [0.2, 0.02 + i * 0.045, 0.02 - i * 0.012] }, 8);
      eyes(s, 0.085, -0.34, 0.195, 0.028);
      for (const side of [-1, 1]) {
        s.box(0.06, 0.014, 0.012, '#5a3a28', { at: [side * 0.085, -0.285, 0.2], rot: [0, side * 0.35, side * -0.15] }, 0.004);
        for (let i = 0; i < 5; i++) s.ball(0.024 - i * 0.003, 0.018 - i * 0.002, 0.016, '#5a3a28', { at: [side * (0.018 + i * 0.026), -0.432 + (i > 2 ? (i - 2) * 0.02 : 0), 0.212 - i * 0.008] }, 8);
        s.ball(0.034, 0.03, 0.012, BLUSH, { at: [side * 0.145, -0.405, 0.16], rot: [0, side * 0.75, 0] }, 9);
      }
      s.ball(0.024, 0.03, 0.026, '#ffc49a', { at: [0, -0.385, 0.215] }, 9).box(0.075, 0.05, 0.02, WHITE, { at: [0, -0.505, 0.195] }, 0.004);
      for (const x of [-0.018, 0, 0.018]) s.box(0.004, 0.05, 0.022, '#c9a888', { at: [x, -0.505, 0.196] }, 0);
    },
  },
  // 橡皮小鴨：扁嘴、呆毛、身上套著游泳圈
  duckToy: {
    body(c) {
      const main = '#ffd93f';
      c.torso(main, 1.12).sleeves(main, { width: 0.05 }).legs(main, '#ff9a2e', '#ff9a2e', { wide: 1.02 });
      const hips = c.on('hips');
      hips.ball(0.19, 0.15, 0.18, main, { at: [0, 0.54, Z - 0.02] }, 16);
      hips.ring(0.21, 0.07, WHITE, { at: [0, 0.5, Z], rot: FLAT });
      around(6, (a) => hips.ball(0.052, 0.078, 0.082, '#ff5a6a', { at: [Math.sin(a) * 0.21, 0.5, Z + Math.cos(a) * 0.21], rot: [0, a, 0] }, 11));
      hips.tube(0.004, 0.06, 0.14, main, { at: [0, 0.6, Z - 0.17], rot: [-0.9, 0, 0], scale: [1.4, 1, 0.6] }, 9);
      for (const [side, sign] of SIDES) {
        for (const i of [-1, 0, 1]) c.on(`${side}LowerArm`).ball(0.022, 0.07, 0.03, '#ffc41f', { at: [sign * 0.186, 0.52 + i * 0.012, i * 0.034], rot: [i * 0.35, 0, sign * 0.2] }, 8);
        for (const x of [-0.04, 0, 0.04]) c.on(`${side}LowerLeg`).ball(0.026, 0.018, 0.05, '#ff9a2e', { at: [sign * 0.05 + x, 0.02, 0.12], rot: [0, x * 6, 0] }, 8);
      }
    },
    head(s) {
      const main = '#ffd93f';
      s.ball(0.29, 0.275, 0.27, main, { at: [0, -0.29, 0] }, 22);
      s.ball(0.125, 0.034, 0.1, '#ff8a1f', { at: [0, -0.355, 0.3], rot: [-0.12, 0, 0] }, 15).ball(0.105, 0.028, 0.08, '#e86f10', { at: [0, -0.405, 0.285], rot: [0.12, 0, 0] }, 14);
      eyes(s, 0.13, -0.25, 0.232, 0.04);
      for (const [x, tilt] of [[-0.03, 0.55], [0, 0.05], [0.03, -0.5]] as const) s.ball(0.018, 0.075, 0.02, main, { at: [x, 0.02, -0.03], rot: [-0.25, 0, tilt] }, 8);
      blush(s, 0.215, -0.36, 0.175);
    },
  },
  // 俄羅斯娃娃：上下一樣圓的木頭身體、花頭巾、胸前一大朵花
  matryoshka: {
    body(c) {
      const red = '#e2405a';
      c.sleeves(red, { width: 0.036 }).legs(red, red, '#8a2a44', { wide: 0.9 });
      const hips = c.on('hips');
      const shell: Profile = [[0.14, 0.16], [0.21, 0.24], [0.235, 0.4], [0.215, 0.56], [0.16, 0.7], [0.09, 0.82], [0.001, 0.84]];
      lathe(hips, shell, red);
      lathe(hips, [[0.142, 0.155], [0.212, 0.238], [0.216, 0.26]], GOLD);
      hips.ball(0.15, 0.2, 0.06, '#fff3d6', { at: [0, 0.44, Z + 0.17] }, 18);
      for (let i = 0; i < 6; i++) hips.ball(0.05, 0.05, 0.016, i % 2 ? '#ff8fab' : '#ff5a7a', { at: [Math.sin(i * 1.047) * 0.058, 0.48 + Math.cos(i * 1.047) * 0.058, Z + 0.225] }, 9);
      hips.ball(0.034, 0.034, 0.02, GOLD, { at: [0, 0.48, Z + 0.24] }, 10);
      for (const side of [-1, 1]) hips.ball(0.05, 0.022, 0.012, '#4fae5c', { at: [side * 0.065, 0.35, Z + 0.215], rot: [0, 0, side * 0.6] }, 8).ball(0.014, 0.014, 0.01, '#4a78d8', { at: [side * 0.09, 0.42, Z + 0.215] }, 7);
    },
    head(s) {
      const red = '#e2405a';
      s.ball(0.29, 0.29, 0.28, red, { at: [0, -0.29, -0.01] }, 22).ball(0.21, 0.205, 0.07, '#ffe0c4', { at: [0, -0.32, 0.215] }, 20);
      s.ring(0.212, 0.018, GOLD, { at: [0, -0.32, 0.215] });
      for (const side of [-1, 1]) {
        s.ball(0.1, 0.05, 0.022, '#6b3a24', { at: [side * 0.075, -0.18, 0.262], rot: [-0.3, side * 0.2, side * -0.5] }, 12);
        s.ball(0.042, 0.036, 0.01, '#ff8a8a', { at: [side * 0.115, -0.385, 0.27] }, 10);
      }
      eyes(s, 0.078, -0.31, 0.278, 0.024);
      s.ball(0.024, 0.014, 0.01, '#d8304a', { at: [0, -0.41, 0.286] }, 9);
      for (const [a, y] of [[1.7, -0.2], [-1.7, -0.2], [2.4, -0.35], [-2.4, -0.35], [3.14, -0.18]] as const) s.ball(0.034, 0.034, 0.014, GOLD, { at: [Math.sin(a) * 0.275, y, Math.cos(a) * 0.265 - 0.01], rot: [0, a, 0] }, 8);
      bow(s, [0, -0.56, 0.15], 0.07, GOLD);
    },
  },
  // 發條兔子：一長一折的耳朵、大門牙、背上一支發條，胸前掛著小鼓
  windup: {
    body(c) {
      const main = '#f7d3dd';
      c.torso('#5a8ad8', 1.06).sleeves(main, { width: 0.046, cuff: GOLD }).legs('#5a8ad8', main, WHITE, { wide: 1.04 });
      paws(c, WHITE, 0.048);
      const s = c.on('spine');
      // 發條
      s.tube(0.018, 0.018, 0.13, GOLD, { at: [0, 0.68, Z - 0.1], rot: [-HALF, 0, 0] }, 9);
      for (const side of [-1, 1]) s.ring(0.05, 0.017, GOLD, { at: [side * 0.062, 0.68, Z - 0.235] });
      // 小鼓
      const hips = c.on('hips');
      hips.tube(0.115, 0.115, 0.12, '#e8304a', { at: [0, 0.46, Z + 0.2] }, 18).tube(0.118, 0.118, 0.018, WHITE, { at: [0, 0.578, Z + 0.2] }, 18).tube(0.122, 0.122, 0.016, GOLD, { at: [0, 0.456, Z + 0.2] }, 18);
      around(10, (a, i) => hips.box(0.007, 0.115, 0.007, GOLD, { at: [Math.sin(a) * 0.117, 0.465, Z + 0.2 + Math.cos(a) * 0.117], rot: [0, a, i % 2 ? 0.45 : -0.45] }, 0));
      hips.ball(0.05, 0.05, 0.05, WHITE, { at: [0, 0.5, Z - 0.15] }, 10);
      for (const side of [-1, 1]) s.box(0.02, 0.24, 0.012, GOLD, { at: [side * 0.06, 0.6, Z + 0.118], rot: [-0.08, 0, side * 0.12] }, 0.004);
    },
    head(s) {
      const main = '#f7d3dd';
      skull(s, 0.27, 0.265, 0.255, main);
      s.ball(0.06, 0.2, 0.038, main, { at: [0.11, 0.1, -0.02], rot: [0, 0, -0.14] }, 14).ball(0.034, 0.15, 0.02, '#ff9ebc', { at: [0.112, 0.1, 0.008], rot: [0, 0, -0.14] }, 12);
      // 另一隻耳朵折下來
      s.ball(0.06, 0.12, 0.038, main, { at: [-0.12, 0.04, -0.02], rot: [0, 0, 0.3] }, 13).ball(0.055, 0.11, 0.036, main, { at: [-0.225, 0.045, 0.01], rot: [0, 0, 2.3] }, 13).ball(0.03, 0.08, 0.02, '#ff9ebc', { at: [-0.225, 0.045, 0.034], rot: [0, 0, 2.3] }, 10);
      eyes(s, 0.105, -0.3, 0.236, 0.036, '#c03a5a');
      s.ball(0.07, 0.05, 0.04, WHITE, { at: [-0.045, -0.4, 0.23] }, 11).ball(0.07, 0.05, 0.04, WHITE, { at: [0.045, -0.4, 0.23] }, 11).ball(0.02, 0.015, 0.014, '#ff5a7a', { at: [0, -0.36, 0.268] }, 8);
      for (const side of [-1, 1]) s.box(0.026, 0.05, 0.014, WHITE, { at: [side * 0.015, -0.475, 0.25] }, 0.005);
      blush(s, 0.19, -0.385, 0.18);
    },
  },
};
