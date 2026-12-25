// 第三十一套家具：蜂蜜蜂巢。六角格子、蜂蜜罐、蜂蜜棒和小蜜蜂，每件外形都不同。
import type { HoneyKind } from '../furniture.ts';
import { WHITE, disc, glassJar, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { longHand, shortHand } from './stirring.ts';

const HONEY = '#ffb627';
const AMBER = '#e8860f';
const CREAM = '#fff3cf';
const WOOD = '#a8672f';
const DARK = '#3a2a22';
const LEAF = '#4fb35a';
const PINK = '#ff8fb8';
const LILAC = '#b78cf0';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 一隻小蜜蜂：黃黑條紋身體、兩片翅膀，頭朝 +x */
function bee(size = 1): Shape {
  const b = new Shape().ball(0.1 * size, 0.075 * size, 0.075 * size, HONEY, {}, 12);
  for (const x of [-0.03, 0.03]) b.ball(0.018 * size, 0.078 * size, 0.078 * size, DARK, { at: [x * size, 0, 0] }, 10);
  b.ball(0.05 * size, 0.05 * size, 0.05 * size, DARK, { at: [0.1 * size, 0.01 * size, 0] }, 10);
  for (const z of [-1, 1]) b.ball(0.05 * size, 0.02 * size, 0.035 * size, '#e8f6ff', { at: [0, 0.08 * size, z * 0.05 * size], rot: [z * 0.5, 0, 0] }, 8);
  b.tube(0.001, 0.015 * size, 0.04 * size, DARK, { at: [-0.12 * size, 0, 0], rot: [0, 0, HALF] }, 6);
  return b;
}

/** 一朵五瓣小花，平躺 */
function flower(s: Shape, r: number, color: string, at: [number, number, number]): void {
  ring(5, (a) => s.ball(r, r * 0.35, r * 0.6, color, { at: [at[0] + Math.cos(a) * r, at[1], at[2] + Math.sin(a) * r], rot: [0, -a, 0] }, 8));
  s.ball(r * 0.6, r * 0.45, r * 0.6, HONEY, { at: [at[0], at[1] + r * 0.15, at[2]] }, 8);
}

/** 一根蜂蜜棒：細柄加上一圈圈的溝槽頭 */
function dipper(len: number): Shape {
  const d = new Shape().tube(0.012, 0.012, len, WOOD, {}, 6);
  for (let i = 0; i < 4; i++) d.tube(0.035 - Math.abs(i - 1.5) * 0.006, 0.035 - Math.abs(i - 1.5) * 0.006, 0.02, WOOD, { at: [0, i * 0.028, 0] }, 10);
  d.ball(0.03, 0.04, 0.03, AMBER, { at: [0, -0.02, 0] }, 8);
  return d;
}

// ---------- 座位 ----------

const COMB_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'drum', stool: 'round', arm: 'balls' },
  rug: [HONEY, CREAM], frame: AMBER, cushion: HONEY, arm: AMBER, top: CREAM, edge: AMBER, leg: WOOD, stool: HONEY,
  back(s) {
    // 一整面六角蜂巢格當靠背，上緣滴下兩條蜂蜜
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5 - (row % 2); col++) {
        const z = -0.68 + col * 0.34 + (row % 2) * 0.17;
        const y = 0.35 + row * 0.27;
        s.tube(0.18, 0.18, 0.14, [HONEY, AMBER, '#ffcf5c'][(row + col) % 3]!, { at: [-0.52, y, z], rot: [0, 0, HALF] }, 6);
        s.tube(0.12, 0.12, 0.15, '#c9700a', { at: [-0.515, y, z], rot: [0, 0, HALF] }, 6);
      }
    }
    for (const z of [-0.3, 0.38]) s.tube(0.04, 0.03, 0.25, AMBER, { at: [-0.45, 1.25, z] }, 8).ball(0.05, 0.065, 0.05, AMBER, { at: [-0.45, 1.24, z] }, 8);
  },
  center: () => new Shape().tube(0.05, 0.05, 0.1, HONEY, {}, 6).tube(0.035, 0.035, 0.11, AMBER, {}, 6),
};

const SKEP_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'stump', stool: 'basket', arm: 'roll' },
  rug: [CREAM, LEAF], frame: WOOD, cushion: CREAM, arm: '#d9a55a', top: '#d9a55a', edge: WOOD, leg: WOOD, stool: '#d9a55a',
  back(s) {
    // 背後一個好大的草編蜂籃：一圈圈越往上越小，前面開一個小門，兩隻蜜蜂在旁邊飛
    for (let i = 0; i < 8; i++) {
      const r = 0.75 * Math.cos((i / 8) * 1.35);
      s.ring(r, 0.09, i % 2 ? '#d9a55a' : '#c98f45', { at: [-0.5, 0.3 + i * 0.15, 0], rot: FLAT });
    }
    s.ball(0.12, 0.08, 0.12, '#c98f45', { at: [-0.5, 1.48, 0] }, 10);
    s.ball(0.03, 0.12, 0.12, DARK, { at: [-0.3, 0.45, 0] }, 12);
    s.put(bee(1.2), { at: [-0.3, 1.5, -0.55], rot: [0, 0.6, 0.2] }).put(bee(1), { at: [-0.25, 1.25, 0.65], rot: [0, -0.5, -0.1] });
  },
  center: () => {
    const c = new Shape();
    flower(c, 0.035, PINK, [0, 0.02, 0]);
    return c;
  },
};

const JAR_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [AMBER, CREAM], top: CREAM, edge: HONEY, leg: WOOD,
  chair(s) {
    // 胖胖的蜂蜜罐當椅子，罐口綁格子布，背後插一根大蜂蜜棒當椅背
    s.tube(0.27, 0.24, 0.42, HONEY, {}, 20).ball(0.27, 0.08, 0.27, HONEY, { at: [0, 0.4, 0] }, 16);
    s.tube(0.275, 0.275, 0.1, CREAM, { at: [0, 0.15, 0] }, 20);
    s.tube(0.3, 0.3, 0.06, '#ff6f6f', { at: [0, 0.44, 0] }, 20);
    for (let i = 0; i < 6; i++) s.box(0.05, 0.065, 0.05, WHITE, { at: [Math.cos(i) * 0.3, 0.44, Math.sin(i) * 0.3] }, 0.01);
    s.put(dipper(0.6), { at: [-0.24, 0.45, 0], rot: [0, 0, 0.12] });
    s.put(new Shape().ball(0.18, 0.22, 0.08, AMBER, {}, 14).ball(0.13, 0.16, 0.085, HONEY, {}, 12), { at: [-0.32, 1.15, 0], rot: [0, HALF, 0] });
  },
  center: () => {
    const c = new Shape().tube(0.05, 0.045, 0.1, HONEY, {}, 12).tube(0.055, 0.055, 0.02, CREAM, { at: [0, 0.1, 0] }, 12);
    c.put(dipper(0.16), { at: [0.01, 0.08, 0], rot: [0, 0, -0.3] });
    return c;
  },
};

const FLOWER_DINING: DiningLook = {
  forms: { rug: 'leaf', table: 'four' },
  rug: [LEAF, '#9be28f'], top: WHITE, edge: PINK, leg: LEAF,
  chair(s) {
    // 一朵大花當椅子：花瓣圍成座墊，綠莖撐著，背後是一片立起來的大花朵
    s.tube(0.06, 0.08, 0.4, LEAF, {}, 8);
    ring(7, (a) => s.ball(0.15, 0.06, 0.1, PINK, { at: [Math.cos(a) * 0.17, 0.42, Math.sin(a) * 0.17], rot: [0, -a, 0] }, 10));
    s.tube(0.14, 0.14, 0.07, HONEY, { at: [0, 0.42, 0] }, 16);
    s.tube(0.03, 0.03, 0.6, LEAF, { at: [-0.25, 0.4, 0] }, 6);
    ring(8, (a) => s.ball(0.04, 0.16, 0.1, '#ffd0e4', { at: [-0.27, 1.1 + Math.sin(a) * 0.2, Math.cos(a) * 0.2], rot: [-a + HALF, 0, 0] }, 10));
    s.ball(0.06, 0.12, 0.12, HONEY, { at: [-0.25, 1.1, 0] }, 12);
    s.ball(0.03, 0.08, 0.16, LEAF, { at: [-0.22, 0.75, 0.16], rot: [0.6, 0, 0] }, 8);
  },
  center: () => {
    const c = new Shape().tube(0.04, 0.03, 0.08, '#cfeeff', {}, 10);
    c.tube(0.005, 0.005, 0.12, LEAF, { at: [0, 0.05, 0] }, 4);
    flower(c, 0.03, LILAC, [0, 0.18, 0]);
    return c;
  },
};

// ---------- 全部 23 件 ----------

export const HONEY_MODELS: Record<HoneyKind, Build> = {
  combSeat: (s) => seatSet(s, COMB_SEAT),
  skepSeat: (s) => seatSet(s, SKEP_SEAT),
  jarDining: (s) => diningSet(s, JAR_DINING),
  flowerDining: (s) => diningSet(s, FLOWER_DINING),

  combRug(s) {
    // 一片片平放的六角格，像攤開的蜂巢
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 7 - (row % 2); col++) {
        const x = -0.96 + col * 0.32 + (row % 2) * 0.16;
        const z = -0.72 + row * 0.36;
        s.tube(0.18, 0.18, 0.02, [HONEY, '#ffcf5c', AMBER][(row * 2 + col) % 3]!, { at: [x, 0, z], rot: [0, HALF / 3, 0] }, 6);
      }
    }
  },
  meadowRug(s) {
    // 圓圓的綠草地毯，上面開滿小花，中間一隻蜜蜂
    disc(s, 1, 1, LEAF, 0, 0, 0.02);
    disc(s, 0.9, 0.9, '#7fd37a', 0, 0, 0.024);
    const colors = [PINK, WHITE, LILAC, HONEY];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4;
      const r = 0.3 + (i % 4) * 0.15;
      flower(s, 0.05, colors[i % 4]!, [Math.cos(a) * r, 0.03, Math.sin(a) * r]);
    }
    s.put(bee(1.4), { at: [0, 0.08, 0] });
  },

  cloverPot(s) {
    // 圓陶盆裡長出好幾根細莖，頂上是大大的四片心形葉
    s.tube(0.26, 0.2, 0.35, '#e07a4a', {}, 16).tube(0.28, 0.28, 0.05, '#c9643a', { at: [0, 0.33, 0] }, 16);
    const stems: [number, number, number, number][] = [[0, 1.2, 0, 0], [-0.15, 0.95, 0.08, -0.25], [0.15, 1.0, -0.05, 0.25], [0.04, 0.8, 0.15, 0.1]];
    for (const [x, h, z, tilt] of stems) {
      s.tube(0.012, 0.015, h - 0.3, LEAF, { at: [x * 0.3, 0.35, z * 0.3], rot: [z, 0, -tilt] }, 5);
      const top: [number, number, number] = [x + Math.sin(tilt) * 0.3, h + 0.05, z];
      ring(4, (a) => s.ball(0.11, 0.025, 0.08, [LEAF, '#5fc76a'][Math.round(a) % 2]!, { at: [top[0] + Math.cos(a) * 0.1, top[1], top[2] + Math.sin(a) * 0.1], rot: [0, -a, 0] }, 10));
    }
  },
  hexPlanter(s) {
    // 三個高高低低的六角花盆疊在一起，每盆開不同的花
    const pots: [number, number, number, string][] = [[-0.18, 0, 0.55, HONEY], [0.2, 0, 0.35, AMBER], [0.02, 0.55, 0.35, '#ffcf5c']];
    pots.forEach(([x, y, h, c], i) => {
      const z = i === 2 ? -0.05 : 0.05;
      s.tube(0.2, 0.17, h, c, { at: [x, y, z] }, 6).tube(0.17, 0.17, 0.03, '#6b4a2a', { at: [x, y + h, z] }, 6);
      for (let k = 0; k < 4; k++) {
        const [dx, dz] = [Math.cos(k * 1.6) * 0.08, Math.sin(k * 1.6) * 0.08];
        s.tube(0.008, 0.008, 0.25, LEAF, { at: [x + dx, y + h, z + dz] }, 4);
        flower(s, 0.04, [PINK, LILAC, WHITE][i]!, [x + dx, y + h + 0.26, z + dz]);
      }
    });
  },

  beeLamp(s, glow) {
    // 彎彎的細燈桿，尾端吊著一隻會發光的大蜜蜂
    s.tube(0.22, 0.25, 0.06, DARK, {}, 16).tube(0.025, 0.025, 1.5, DARK, { at: [0, 0.06, 0] }, 8);
    s.ring(0.22, 0.025, DARK, { at: [0.22, 1.56, 0] }, Math.PI);
    s.tube(0.006, 0.006, 0.18, DARK, { at: [0.44, 1.38, 0] }, 4);
    glow.ball(0.22, 0.17, 0.17, '#ffd96b', { at: [0.44, 1.2, 0] }, 14);
    for (const x of [-0.08, 0.08]) s.ball(0.04, 0.175, 0.175, DARK, { at: [0.44 + x, 1.2, 0] }, 12);
    s.put(new Shape().ball(0.12, 0.05, 0.08, '#e8f6ff', {}, 8), { at: [0.44, 1.38, -0.14], rot: [0.5, 0, 0] });
    s.put(new Shape().ball(0.12, 0.05, 0.08, '#e8f6ff', {}, 8), { at: [0.44, 1.38, 0.14], rot: [-0.5, 0, 0] });
    s.ball(0.1, 0.1, 0.1, DARK, { at: [0.68, 1.22, 0] }, 10);
  },
  dripLamp(s, glow) {
    // 一把巨大的蜂蜜棒倒插在罐子裡，棒頭滴下一顆發光的蜂蜜
    s.tube(0.24, 0.2, 0.4, CREAM, {}, 18).tube(0.25, 0.25, 0.06, AMBER, { at: [0, 0.38, 0] }, 18);
    s.tube(0.03, 0.03, 1.2, WOOD, { at: [0, 0.4, 0], rot: [0, 0, 0.15] }, 8);
    const head = new Shape();
    for (let i = 0; i < 5; i++) head.tube(0.1 - Math.abs(i - 2) * 0.015, 0.1 - Math.abs(i - 2) * 0.015, 0.05, WOOD, { at: [0, i * 0.065, 0] }, 14);
    s.put(head, { at: [-0.18, 1.55, 0], rot: [0, 0, 0.15] });
    glow.ball(0.13, 0.16, 0.13, '#ffc23d', { at: [-0.14, 1.36, 0] }, 14).tube(0.001, 0.08, 0.15, '#ffc23d', { at: [-0.16, 1.42, 0] }, 12);
    glow.ball(0.07, 0.09, 0.07, '#ffc23d', { at: [-0.12, 1.05, 0] }, 10);
  },

  combShelf(s, _glow, deco) {
    // 一面六角格子背板，三層木板，背板上一格格是蜂巢
    s.box(1.3, 1.8, 0.12, AMBER, { at: [0, 0, -0.24] }, 0.04);
    for (let row = 0; row < 6; row++) for (let col = 0; col < 5; col++) {
      s.tube(0.12, 0.12, 0.03, row % 2 ? HONEY : '#ffcf5c', { at: [-0.48 + col * 0.24 + (row % 2) * 0.12 - 0.06, 0.15 + row * 0.28, -0.17], rot: FLAT }, 6);
    }
    for (const y of [0.2, 0.7, 1.2]) s.box(1.3, 0.05, 0.5, WOOD, { at: [0, y, 0] }, 0.02);
    for (const x of [-0.63, 0.63]) s.box(0.05, 1.8, 0.5, WOOD, { at: [x, 0, 0] }, 0.02);
    s.tube(0.001, 0.75, 0.25, HONEY, { at: [0, 1.8, -0.05], scale: [1, 1, 0.4] }, 6);
    for (const x of [-0.4, 0, 0.4]) deco.put(new Shape().tube(0.07, 0.07, 0.14, AMBER, {}, 6).tube(0.075, 0.075, 0.03, CREAM, { at: [0, 0.14, 0] }, 6), { at: [x, 1.25, 0.05] });
  },
  honeyCart(s, _glow, deco) {
    // 小木推車，條紋遮陽篷，下面兩個大輪子
    for (const z of [-0.32, 0.32]) s.tube(0.22, 0.22, 0.05, WOOD, { at: [0.35, 0.22, z], rot: FLAT }, 16).ball(0.05, 0.05, 0.06, HONEY, { at: [0.35, 0.22, z] }, 8);
    s.box(1.2, 0.35, 0.6, HONEY, { at: [0, 0.25, 0] }, 0.04).box(1.25, 0.05, 0.65, WOOD, { at: [0, 0.6, 0] }, 0.02);
    for (let i = 0; i < 4; i++) s.tube(0.08, 0.08, 0.02, i % 2 ? AMBER : CREAM, { at: [-0.4 + i * 0.27, 0.4, 0.31], rot: FLAT }, 6);
    for (const x of [-0.55, 0.55]) s.tube(0.02, 0.02, 0.85, WOOD, { at: [x, 0.62, -0.25] }, 6);
    for (let i = 0; i < 6; i++) s.box(0.2, 0.04, 0.6, i % 2 ? WHITE : HONEY, { at: [-0.5 + i * 0.2, 1.47, 0], rot: [0.25, 0, 0] }, 0.01);
    s.tube(0.03, 0.03, 0.45, WOOD, { at: [-0.62, 0.45, 0], rot: [0, 0, 1.2] }, 6);
    for (let i = 0; i < 3; i++) deco.tube(0.07, 0.06, 0.15, i % 2 ? AMBER : HONEY, { at: [-0.3 + i * 0.3, 0.65, 0.05] }, 12).ball(0.075, 0.03, 0.075, '#ff6f6f', { at: [-0.3 + i * 0.3, 0.8, 0.05] }, 10);
  },

  beeRider(s) {
    // 可以騎的大蜜蜂，底下是兩條彎彎的搖搖木
    for (const z of [-0.28, 0.28]) s.ring(1.4, 0.045, WOOD, { at: [0, 1.45, z], rot: [0, 0, -HALF - 0.55] }, 1.1);
    for (const x of [-0.3, 0.3]) s.box(0.06, 0.4, 0.62, WOOD, { at: [x, 0.05, 0] }, 0.02);
    s.put(bee(4.5), { at: [0, 0.6, 0] });
    s.box(0.3, 0.06, 0.28, '#ff6f6f', { at: [-0.05, 0.92, 0] }, 0.03);
    s.tube(0.015, 0.015, 0.25, DARK, { at: [0.35, 0.7, 0], rot: [0, 0, -0.3] }, 5);
    for (const z of [-0.1, 0.1]) s.ball(0.03, 0.03, 0.03, PINK, { at: [0.43, 0.95, z] }, 6);
  },
  potSlide(s) {
    // 一個大蜂蜜罐變成溜滑梯：後面有梯子爬上去，前面一條蜂蜜色的滑道流下來
    s.tube(0.5, 0.42, 1.1, HONEY, { at: [-0.25, 0, 0] }, 22).ball(0.5, 0.15, 0.5, HONEY, { at: [-0.25, 1.08, 0] }, 18);
    s.tube(0.52, 0.52, 0.18, CREAM, { at: [-0.25, 0.4, 0] }, 22);
    s.tube(0.4, 0.4, 0.08, AMBER, { at: [-0.25, 1.2, 0] }, 20);
    s.box(1.45, 0.05, 0.5, AMBER, { at: [0.62, 0.6, 0], rot: [0, 0, -0.98] }, 0.02);
    for (const z of [-0.26, 0.26]) s.box(1.45, 0.12, 0.04, '#ffcf5c', { at: [0.62, 0.6, z], rot: [0, 0, -0.98] }, 0.02);
    s.box(0.35, 0.04, 0.5, AMBER, { at: [1.1, 0, 0] }, 0.02);
    for (const z of [-0.25, 0.25]) s.tube(0.025, 0.025, 1.3, WOOD, { at: [-0.85, 0, z], rot: [0, 0, 0.12] }, 6);
    for (let i = 0; i < 5; i++) s.tube(0.018, 0.018, 0.5, WOOD, { at: [-0.83 + i * 0.03, 0.2 + i * 0.24, -0.25], rot: FLAT }, 5);
    s.put(bee(1.6), { at: [-0.25, 1.6, 0] });
  },

  combClock(s) {
    // 六角形時鐘，數字是小圓點，頂上停一隻蜜蜂
    s.tube(0.4, 0.4, 0.06, AMBER, { rot: FLAT, at: [0, 0.45, 0.03] }, 6).tube(0.34, 0.34, 0.07, CREAM, { rot: FLAT, at: [0, 0.45, 0.04] }, 6);
    ring(12, (a, i) => s.ball(i % 3 ? 0.015 : 0.028, i % 3 ? 0.015 : 0.028, 0.01, DARK, { at: [Math.cos(a) * 0.26, 0.45 + Math.sin(a) * 0.26, 0.11] }, 6));
    s.box(0.025, 0.18, 0.01, DARK, { at: [0, 0.45, 0.12], rot: [0, 0, 0.4] }, 0.005).stir(shortHand([0, 0.45, 0.12])).box(0.02, 0.24, 0.01, DARK, { at: [0, 0.45, 0.12], rot: [0, 0, -1.9] }, 0.005).stir(longHand([0, 0.45, 0.12]));
    s.ball(0.025, 0.025, 0.02, HONEY, { at: [0, 0.45, 0.12] }, 6);
    s.put(bee(1.3), { at: [0.1, 0.85, 0.05] });
  },
  dipperRack(s) {
    // 木頭橫桿上用小勾掛著四根大小不同的蜂蜜棒
    s.box(0.9, 0.08, 0.06, WOOD, { at: [0, 0.6, 0] }, 0.02);
    for (const x of [-0.42, 0.42]) s.ball(0.04, 0.04, 0.05, HONEY, { at: [x, 0.64, 0.04] }, 6);
    [0.45, 0.35, 0.5, 0.3].forEach((len, i) => {
      const x = -0.3 + i * 0.2;
      s.ring(0.03, 0.006, '#777777', { at: [x, 0.57, 0.08] });
      s.put(dipper(len), { at: [x, 0.55 - len - 0.1, 0.08] });
      s.ball(0.02, 0.03, 0.02, AMBER, { at: [x, 0.55 - len - 0.18, 0.08] }, 6);
    });
  },
  beeGarland(s) {
    // 兩邊釘著的細繩彎下來，掛著小蜜蜂和小花輪流排
    for (const x of [-0.78, 0.78]) s.ball(0.035, 0.035, 0.035, WOOD, { at: [x, 0.5, 0.03] }, 6);
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      s.ball(0.008, 0.008, 0.008, '#8a6a4a', { at: [-0.78 + t * 1.56, 0.5 - Math.sin(t * Math.PI) * 0.2, 0.05] }, 4);
    }
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const [x, y] = [-0.78 + t * 1.56, 0.5 - Math.sin(t * Math.PI) * 0.2 - 0.08];
      if (i % 2) s.put(bee(0.9), { at: [x, y, 0.08] });
      else {
        const f = new Shape();
        flower(f, 0.04, [PINK, LILAC, WHITE][(i / 2) % 3]!, [0, 0, 0]);
        s.put(f, { at: [x, y, 0.08], rot: FLAT });
      }
    }
  },

  honeyJar(s) {
    // 玻璃罐裡裝滿金黃蜂蜜和一塊蜂巢，罐口蓋格子布綁緞帶
    s.tube(0.12, 0.12, 0.2, AMBER, { at: [0, 0.01, 0] }, 18);
    s.tube(0.05, 0.05, 0.12, '#ffcf5c', { at: [0.02, 0.06, 0.04], rot: FLAT }, 6);
    glassJar(s, 0.13, 0.28);
    s.ball(0.15, 0.04, 0.15, '#ff6f6f', { at: [0, 0.29, 0] }, 14);
    ring(8, (a) => s.box(0.03, 0.06, 0.02, WHITE, { at: [Math.cos(a) * 0.14, 0.24, Math.sin(a) * 0.14], rot: [0, -a, 0] }, 0.005));
    s.ring(0.135, 0.012, HONEY, { at: [0, 0.255, 0], rot: FLAT });
  },
  dipperCup(s) {
    // 胖胖的陶杯插著三根蜂蜜棒，杯身畫一隻蜜蜂
    s.tube(0.1, 0.085, 0.16, CREAM, {}, 16).ring(0.1, 0.012, HONEY, { at: [0, 0.16, 0], rot: FLAT });
    s.put(bee(0.6), { at: [0, 0.08, 0.1] });
    for (const [x, rot] of [[-0.03, 0.25], [0.02, -0.15], [0.04, 0.05]] as const) s.put(dipper(0.22), { at: [x, 0.33, 0], rot: [rot * 0.5, 0, rot + Math.PI] });
  },
  combPlate(s) {
    // 白瓷盤上放一大片切開的蜂巢，旁邊配一小壺蜂蜜
    s.tube(0.2, 0.17, 0.03, WHITE, {}, 20);
    for (let i = 0; i < 7; i++) {
      const [x, z] = i === 0 ? [0, 0] : [Math.cos(i) * 0.08, Math.sin(i) * 0.08];
      s.tube(0.045, 0.045, 0.06, i % 2 ? HONEY : '#ffcf5c', { at: [x - 0.04, 0.03, z] }, 6);
      s.tube(0.03, 0.03, 0.065, AMBER, { at: [x - 0.04, 0.03, z] }, 6);
    }
    s.tube(0.04, 0.05, 0.1, '#ffd96b', { at: [0.12, 0.03, 0.05] }, 12).tube(0.001, 0.02, 0.03, '#ffd96b', { at: [0.17, 0.11, 0.05], rot: [0, 0, -1.2] }, 6);
  },

  skepBed(s) {
    // 半個草編蜂籃，前面開大圓門讓貓鑽進去，頂上是平平的坐墊
    for (let i = 0; i < 6; i++) {
      const r = 0.42 * Math.cos((i / 6) * 1.1);
      s.ring(r, 0.07, i % 2 ? '#d9a55a' : '#c98f45', { at: [0, 0.07 + i * 0.11, 0], rot: FLAT });
    }
    s.tube(0.27, 0.27, 0.04, '#c98f45', { at: [0, 0.66, 0] }, 18).ball(0.26, 0.06, 0.26, HONEY, { at: [0, 0.7, 0] }, 14);
    s.ball(0.04, 0.24, 0.22, DARK, { at: [0.36, 0.3, 0] }, 12);
    s.put(bee(1.2), { at: [0.25, 0.85, -0.25] });
  },
  flowerCushion(s) {
    // 一朵大花形狀的狗墊：粉紅花瓣圍一圈，中間黃色軟墊
    ring(8, (a) => s.ball(0.24, 0.08, 0.17, PINK, { at: [Math.cos(a) * 0.38, 0.08, Math.sin(a) * 0.38], rot: [0, -a, 0] }, 12));
    s.tube(0.38, 0.4, 0.12, '#ffd0e4', {}, 20).ball(0.36, 0.08, 0.36, HONEY, { at: [0, 0.12, 0] }, 18);
    for (const a of [0.4, 2.5, 4.4]) s.ball(0.12, 0.03, 0.05, LEAF, { at: [Math.cos(a) * 0.62, 0.03, Math.sin(a) * 0.62], rot: [0, -a, 0] }, 8);
  },

  hiveTree(s, glow, _deco, move) {
    // 一棵大樹，枝上吊著蜂巢，一群小蜜蜂繞著樹一直轉
    s.tube(0.2, 0.32, 1.5, WOOD, {}, 12);
    for (const [a, tilt] of [[0.4, 0.7], [2.6, 0.8], [4.6, 0.6]] as const) s.tube(0.06, 0.1, 0.7, WOOD, { at: [Math.cos(a) * 0.1, 1.2, Math.sin(a) * 0.1], rot: [Math.sin(a) * tilt, 0, -Math.cos(a) * tilt] }, 8);
    for (const [x, y, z, r] of [[0, 2.1, 0, 0.65], [-0.45, 1.9, 0.2, 0.42], [0.45, 1.85, -0.15, 0.45], [0.1, 1.8, 0.45, 0.4], [-0.1, 1.85, -0.45, 0.4]] as const) s.ball(r, r * 0.8, r, [LEAF, '#5fc76a'][Math.round(x * 10) % 2 ? 1 : 0]!, { at: [x, y, z] }, 14);
    s.tube(0.01, 0.01, 0.25, DARK, { at: [0.55, 1.35, 0.2] }, 4);
    for (let i = 0; i < 4; i++) s.ball(0.18 - i * 0.03, 0.06, 0.18 - i * 0.03, i % 2 ? HONEY : '#d99a2e', { at: [0.55, 1.2 - i * 0.08, 0.2] }, 12);
    glow.ball(0.04, 0.05, 0.02, DARK, { at: [0.6, 1.08, 0.38] }, 8);
    s.tube(0.5, 0.6, 0.1, '#7a5030', {}, 18);
    ring(5, (a, i) => move.put(bee(1.6), { at: [Math.cos(a) * 0.95, 0.9 + (i % 3) * 0.35, Math.sin(a) * 0.95], rot: [0, -a - HALF, 0] }));
    ring(8, (a) => s.put(new Shape().ball(0.04, 0.03, 0.04, PINK, {}, 6), { at: [Math.cos(a) * 0.75, 0.05, Math.sin(a) * 0.75] }));
  },
};
