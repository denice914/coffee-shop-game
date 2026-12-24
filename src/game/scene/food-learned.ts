// 熟客教的八道拿手點心，每道三級，擺盤和外形都不同：
// 提拉米蘇、調色盤馬卡龍、水果塔、司康、貓掌銅鑼燒、可麗露、星空慕斯、泡芙塔。
import type { ItemId, MENU } from '../menu.ts';
import { BROWN, GOLD, LEAF, WHITE, WOOD, berry, mint, petals, stand, swirl, tray, turn, type Dish } from './food-parts.ts';
import { Shape, type Vec } from './shape.ts';
import { around, bow, flower, plate as flat, star } from './tailor.ts';
import { warePlate } from './ware.ts';

type TaughtId = { [K in ItemId]: (typeof MENU)[K] extends { taught: true } ? K : never }[ItemId];

const HALF = Math.PI / 2;
const FLAT: Vec = [HALF, 0, 0];
const SIDES = [-1, 1] as const;
const CREAM = '#fff3dc';
const COCOA = '#6b3a22';
const CARAMEL = '#d9781c';
const INK = '#2f2622';
const RAINBOW = ['#ff7f9f', '#ffd24a', '#8fd672', '#7cc4ff', '#c79bff', '#ff9f5a'];

/** 手指餅乾 */
const finger = (s: Shape, at: Vec, h: number, rot: Vec = [0, 0, 0]): Shape => s.put(new Shape().ball(0.021, h / 2, 0.015, '#e9b468', { at: [0, h / 2, 0] }, 9).ball(0.017, h / 2 - 0.006, 0.006, '#f7d596', { at: [0, h / 2, 0.012] }, 8), { at, rot });
const coffeeBean = (s: Shape, at: Vec, turnBy = 0): Shape => s.ball(0.016, 0.01, 0.011, '#3d1c0e', { at, rot: [0, turnBy, 0] }, 8).box(0.026, 0.003, 0.003, '#8a5a3a', { at: [at[0], at[1] + 0.008, at[2]], rot: [0, turnBy, 0] }, 0);

/** 一顆馬卡龍：上下兩片殼、蕾絲裙邊和夾心 */
function macaron(color: string, size = 1, plain = false): Shape {
  const cut = plain ? 9 : 14;
  const s = new Shape().ball(0.05, 0.026, 0.05, color, { at: [0, 0.018, 0] }, cut).ball(0.05, 0.028, 0.05, color, { at: [0, 0.052, 0] }, cut).tube(0.043, 0.043, 0.018, '#fffaf0', { at: [0, 0.026, 0] }, cut);
  // 疊成塔的時候數量多，裙邊簡單一點，手機才跑得動
  if (plain) for (const y of [0.016, 0.044]) s.tube(0.053, 0.053, 0.01, color, { at: [0, y, 0] }, 10);
  else around(12, (a) => {
    for (const y of [0.021, 0.049]) s.ball(0.009, 0.006, 0.009, color, { at: [Math.sin(a) * 0.046, y, Math.cos(a) * 0.046] }, 5);
  });
  return new Shape().put(s, { scale: [size, size, size] });
}

/** 有波浪邊的塔皮 */
function crust(r: number, h: number): Shape {
  const s = new Shape().tube(r, r * 0.84, h, '#e0a050', {}, 20).tube(r * 0.9, r * 0.9, 0.012, CREAM, { at: [0, h - 0.006, 0] }, 20);
  around(18, (a) => s.ball(r * 0.13, h * 0.42, r * 0.1, '#efb865', { at: [Math.sin(a) * r * 0.97, h * 0.62, Math.cos(a) * r * 0.97], rot: [0, a, 0] }, 7));
  return s;
}
function kiwi(s: Shape, at: Vec, rot: Vec = [0, 0, 0], r = 0.04): Shape {
  const one = new Shape().tube(r, r, 0.014, '#7a5a30', {}, 14).tube(r * 0.94, r * 0.94, 0.017, '#8fd14f', {}, 14).tube(r * 0.32, r * 0.32, 0.019, '#f4ffe0', {}, 10);
  around(8, (a) => one.box(r * 0.1, 0.003, r * 0.22, INK, { at: [Math.sin(a) * r * 0.52, 0.0165, Math.cos(a) * r * 0.52], rot: [0, a, 0] }, 0));
  return s.put(one, { at, rot });
}
/** 一片橘子 */
const orange = (s: Shape, at: Vec, rot: Vec): Shape => s.put(new Shape().tube(0.045, 0.045, 0.018, '#ff9326', {}, 14).tube(0.037, 0.037, 0.021, '#ffc266', {}, 14).box(0.07, 0.022, 0.004, '#ff9326', {}, 0).box(0.004, 0.022, 0.07, '#ff9326', {}, 0), { at, rot });

/** 一塊司康：腰上裂開一圈 */
const scone = (r = 0.07, h = 0.075): Shape => {
  const s = new Shape().tube(r, r * 0.96, h * 0.5, '#e6b066', {}, 16).tube(r * 0.95, r * 1.02, h * 0.42, '#d99a4c', { at: [0.004, h * 0.54, 0] }, 16).ball(r * 0.96, h * 0.2, r * 0.96, '#c47f35', { at: [0.004, h * 0.96, 0] }, 14);
  around(9, (a, i) => s.ball(r * 0.17, h * 0.1, r * 0.1, i % 2 ? '#fbe2b0' : '#f2cd8d', { at: [Math.sin(a) * r * 0.93, h * 0.52, Math.cos(a) * r * 0.93], rot: [0, a, 0] }, 6));
  return s;
};
/** 切開的司康，抹上奶油和果醬 */
const filled = (): Shape => {
  const s = new Shape().tube(0.075, 0.072, 0.032, '#e6b066', {}, 16).ball(0.074, 0.02, 0.074, '#fff9ea', { at: [0, 0.042, 0] }, 14).ball(0.064, 0.016, 0.064, '#f0284a', { at: [0.004, 0.056, 0.004] }, 12);
  around(6, (a) => s.ball(0.014, 0.012, 0.014, '#ff5f78', { at: [Math.sin(a) * 0.058, 0.055, Math.cos(a) * 0.058] }, 6));
  return s.put(new Shape().tube(0.07, 0.075, 0.03, '#e6b066', {}, 16).ball(0.07, 0.014, 0.07, '#c47f35', { at: [0, 0.03, 0] }, 14), { at: [-0.012, 0.068, -0.018], rot: [-0.32, 0, 0.12] });
};

/** 銅鑼燒：兩片鬆餅皮夾著鮮奶油 */
const dora = (r = 0.12): Shape =>
  new Shape().ball(r, 0.034, r, '#f0c078', { at: [0, 0.03, 0] }, 20).ball(r * 0.97, 0.03, r * 0.97, '#c0762c', { at: [0, 0.026, 0] }, 20).ball(r * 0.95, 0.026, r * 0.95, WHITE, { at: [0, 0.056, 0] }, 18).ball(r, 0.034, r, '#f0c078', { at: [0, 0.08, 0] }, 20).ball(r * 0.96, 0.034, r * 0.96, '#c0762c', { at: [0, 0.085, 0] }, 20);
/** 肉球印章 */
function paw(s: Shape, at: Vec, size: number, color: string, rot: Vec = [0, 0, 0]): Shape {
  const one = new Shape().ball(0.034, 0.008, 0.028, color, { at: [0, 0, 0.016] }, 12);
  for (const [x, z] of [[-0.036, -0.008], [-0.014, -0.028], [0.014, -0.028], [0.036, -0.008]] as const) one.ball(0.0125, 0.008, 0.015, color, { at: [x, 0, z] }, 9);
  return s.put(one, { at, rot, scale: [size, size, size] });
}

/** 可麗露：一圈凹槽的小鐘，頂上有個凹洞 */
function canele(size = 1, top = BROWN): Shape {
  const s = new Shape().tube(0.043, 0.056, 0.1, '#6a2f12', {}, 16).ring(0.034, 0.011, '#8a4319', { at: [0, 0.1, 0], rot: FLAT }).tube(0.027, 0.027, 0.004, top, { at: [0, 0.099, 0] }, 12);
  around(11, (a) => s.tube(0.0095, 0.0125, 0.103, '#8a4319', { at: [Math.sin(a) * 0.054, 0, Math.cos(a) * 0.054], rot: [-0.12 * Math.cos(a), 0, 0.12 * Math.sin(a)] }, 7));
  return new Shape().put(s, { scale: [size, size, size] });
}

/** 泡芙：裂紋的外皮 */
function puff(r = 0.05): Shape {
  const s = new Shape().ball(r, r * 0.82, r, '#e9ac55', { at: [0, r * 0.75, 0] }, 12);
  for (let i = 0; i < 5; i++) s.ball(r * 0.34, r * 0.2, r * 0.34, '#d08c37', { at: [Math.sin(i * 2.4) * r * 0.5, r * 1.36, Math.cos(i * 2.4) * r * 0.5] }, 7);
  return s;
}
/** 泡芙做的天鵝 */
function swan(size: number): Shape {
  const s = new Shape().ball(0.085, 0.046, 0.062, '#e9ac55', { at: [0, 0.042, 0] }, 14).ball(0.07, 0.04, 0.05, WHITE, { at: [-0.004, 0.078, 0] }, 12);
  for (const side of SIDES) for (let i = 0; i < 3; i++) s.ball(0.056 - i * 0.008, 0.024, 0.01, i % 2 ? '#d99a43' : '#efb865', { at: [-0.018 - i * 0.016, 0.092 + i * 0.012, side * (0.046 - i * 0.004)], rot: [side * 0.35, 0, -0.4] }, 9);
  // 彎彎的脖子：一節一節疊上去
  for (let i = 0; i <= 9; i++) {
    const t = i / 9;
    s.ball(0.013, 0.013, 0.013, '#d99a43', { at: [0.07 + Math.sin(t * Math.PI * 1.15) * 0.026, 0.055 + t * 0.112, 0] }, 7);
  }
  s.ball(0.021, 0.018, 0.017, '#e9ac55', { at: [0.07, 0.176, 0] }, 9).tube(0.001, 0.009, 0.028, '#ff8a2a', { at: [0.086, 0.174, 0], rot: [0, 0, -HALF - 0.2] }, 6);
  for (const side of SIDES) s.ball(0.0045, 0.0045, 0.004, INK, { at: [0.078, 0.181, side * 0.015] }, 5);
  return new Shape().put(s, { scale: [size, size, size] });
}

/** 星星點點的糖珠 */
function specks(s: Shape, center: Vec, r: Vec, count: number, colors = [WHITE, '#ffe27a', '#ff9fd0']): Shape {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4;
    const up = 0.12 + (i / count) * 0.82;
    const out = Math.sqrt(1 - up * up);
    const size = 0.005 + (i % 3) * 0.002;
    s.ball(size, size, size, colors[i % colors.length]!, { at: [center[0] + Math.sin(a) * out * r[0], center[1] + up * r[1], center[2] + Math.cos(a) * out * r[2]] }, 5);
  }
  return s;
}

/** 還沒升級的樣子 */
export const LEARNED: Record<TaughtId, () => Shape> = {
  // 切成方塊的提拉米蘇，看得到一層層
  tiramisu: () => {
    const s = warePlate();
    const cut = new Shape();
    for (let i = 0; i < 2; i++) cut.box(0.19, 0.042, 0.17, '#b9783c', { at: [0, i * 0.076, 0] }, 0.006).box(0.194, 0.036, 0.174, CREAM, { at: [0, 0.041 + i * 0.076, 0] }, 0.012);
    cut.box(0.186, 0.008, 0.166, COCOA, { at: [0, 0.15, 0] }, 0);
    for (let i = 0; i < 14; i++) cut.ball(0.008, 0.004, 0.008, i % 3 ? '#8a5433' : '#4a2412', { at: [Math.cos(i * 2.4) * 0.08 * ((i % 4) / 4 + 0.2), 0.159, Math.sin(i * 2.4) * 0.07 * ((i % 4) / 4 + 0.2)] }, 5);
    s.put(cut, { at: [0, 0.024, 0], rot: [0, 0.5, 0] });
    swirl(s, 0.18, 0.026, 0.05, WHITE, [0.02, -0.02]);
    for (const [x, z, t] of [[0.15, 0.09, 0.4], [0.17, 0.05, 1.5], [-0.15, 0.1, 2]] as const) coffeeBean(s, [x, 0.036, z], t);
    return s;
  },
  // 五個顏色圍成一圈，中間立一顆
  macaron: () => {
    const s = warePlate();
    around(5, (a, i) => s.put(macaron(RAINBOW[i]!, 1.1), { at: [Math.sin(a) * 0.098, 0.024, Math.cos(a) * 0.098] }));
    return s.put(macaron('#ff9f5a', 1.1), { at: [0, 0.155, -0.02], rot: [HALF - 0.35, 0, 0] });
  },
  // 圓圓的塔，水果排成同心圓
  fruitTart: () => {
    const s = warePlate().put(crust(0.15, 0.06), { at: [0, 0.024, 0] });
    around(5, (a) => kiwi(s, [Math.sin(a) * 0.095, 0.092, Math.cos(a) * 0.095], [0.3 * Math.cos(a), 0, -0.3 * Math.sin(a)]));
    around(5, (a) => berry(s, Math.sin(a + 0.63) * 0.098, 0.115, Math.cos(a + 0.63) * 0.098, 0.6));
    return orange(s, [0, 0.092, 0], [0, 0.3, 0]).ball(0.022, 0.022, 0.022, '#5a6fe0', { at: [0, 0.128, 0] }, 9);
  },
  // 兩塊司康、一小罐草莓醬、一球奶油
  scone: () => {
    const s = warePlate().put(scone(0.075, 0.08), { at: [-0.055, 0.024, -0.035] }).put(scone(0.068, 0.072), { at: [0.03, 0.06, 0.06], rot: [0.85, 0.3, 0] });
    s.tube(0.036, 0.032, 0.05, '#e8f6ff', { at: [0.105, 0.024, -0.05] }, 12).tube(0.031, 0.029, 0.012, '#f0284a', { at: [0.105, 0.066, -0.05] }, 12).tube(0.006, 0.006, 0.09, GOLD, { at: [0.11, 0.07, -0.05], rot: [0, 0, -0.5] }, 6);
    return s.ball(0.032, 0.026, 0.032, '#fff9ea', { at: [-0.105, 0.045, 0.075] }, 10);
  },
  // 一片斜靠著另一片，上面有肉球印
  dorayaki: () => {
    const s = warePlate().put(dora(0.115), { at: [0.02, 0.022, 0.02] });
    paw(s, [0.02, 0.139, 0.025], 1.35, '#7a4018');
    return s.put(paw(dora(0.1), [0, 0.118, 0], 1.15, '#7a4018'), { at: [-0.03, 0.075, -0.115], rot: [HALF * 0.78, 0, 0] });
  },
  // 三顆小鐘站在一起
  canele: () => {
    const s = warePlate();
    for (const [x, z] of [[-0.07, 0.035], [0.07, 0.04], [0, -0.065]] as const) s.put(canele(1.12, CARAMEL), { at: [x, 0.024, z] });
    return flower(s, [0.12, 0.036, -0.08], 0.022, '#fff3a8', [-HALF, 0, 0]);
  },
  // 半圓的星球慕斯，繞著一圈巧克力環
  starMousse: () => {
    const s = warePlate().tube(0.12, 0.12, 0.022, '#d99a4c', { at: [0, 0.02, 0] }, 20).ball(0.108, 0.115, 0.108, '#33307a', { at: [0, 0.04, 0] }, 20).ball(0.109, 0.05, 0.109, '#6a4fc0', { at: [0, 0.075, 0] }, 20);
    specks(s, [0, 0.04, 0], [0.109, 0.116, 0.109], 26);
    s.ring(0.155, 0.012, '#ffd76a', { at: [0, 0.098, 0], rot: [HALF - 0.32, 0.12, 0] });
    return star(s, [0, 0.176, 0.01], 0.034, GOLD, [-0.3, 0, 0]);
  },
  // 疊成小山，淋上焦糖
  puffTower: () => {
    const s = warePlate();
    for (const [x, y, z] of [[-0.062, 0.022, 0.045], [0.062, 0.022, 0.045], [0, 0.022, -0.06], [0, 0.098, 0.008]] as const) s.put(puff(0.062), { at: [x, y, z] });
    s.ball(0.048, 0.018, 0.048, CARAMEL, { at: [0, 0.192, 0.008] }, 11);
    around(7, (a, i) => s.ball(0.011, 0.02 + (i % 3) * 0.012, 0.009, CARAMEL, { at: [Math.sin(a) * 0.055, 0.17 - (i % 3) * 0.012, 0.008 + Math.cos(a) * 0.055] }, 6));
    return swirl(s, 0.2, 0.02, 0.045, WHITE, [0, 0.008]);
  },
};

/** 精緻款、招牌款 */
export const LEARNED_FANCY: Record<TaughtId, [Dish, Dish]> = {
  // 高腳玻璃杯，插兩根手指餅乾／手指餅乾圍成的城堡，綁緞帶
  tiramisu: [
    {
      make: () => {
        const s = turn(new Shape(), [[0.085, 0], [0.08, 0.012], [0.018, 0.028], [0.016, 0.07], [0.05, 0.085]], '#d6f2ff');
        s.ware();
        const layers: [string, number][] = [['#b9783c', 0.036], [CREAM, 0.034], ['#7a4524', 0.03], [CREAM, 0.034], [COCOA, 0.012]];
        let y = 0.082;
        layers.forEach(([color, h], i) => {
          s.tube(0.082 + i * 0.008, 0.074 + i * 0.008, h, color, { at: [0, y, 0] }, 20);
          y += h;
        });
        s.ring(0.117, 0.006, '#e9faff', { at: [0, y + 0.004, 0], rot: FLAT });
        finger(s, [-0.05, y - 0.03, -0.03], 0.16, [-0.15, 0.3, 0.25]);
        finger(s, [0.02, y - 0.03, -0.06], 0.18, [-0.2, 0, -0.1]);
        swirl(s, y, 0.045, 0.07, WHITE, [0.035, 0.025]);
        coffeeBean(s, [0.035, y + 0.085, 0.025]);
        for (const side of SIDES) s.ball(0.014, 0.004, 0.018, WHITE, { at: [-0.045 + side * 0.01, y + 0.003, 0.05], rot: [0, side * -0.6, 0] }, 8);
        return s;
      },
    },
    {
      make: () => {
        const s = stand('#fff6e6', '#e6b98a', 0.085, 0.2);
        s.tube(0.115, 0.115, 0.11, CREAM, { at: [0, 0.085, 0] }, 20);
        around(18, (a, i) => finger(s, [Math.sin(a) * 0.128, 0.085, Math.cos(a) * 0.128], 0.125 + (i % 2) * 0.012, [0, a, 0]));
        s.tube(0.112, 0.112, 0.01, COCOA, { at: [0, 0.195, 0] }, 20).ring(0.147, 0.013, '#ff7f9f', { at: [0, 0.14, 0], rot: FLAT, scale: [1, 1, 1.5] });
        bow(s, [0, 0.145, 0.16], 0.05, '#ff7f9f');
        around(6, (a) => swirl(s, 0.203, 0.02, 0.036, WHITE, [Math.sin(a) * 0.078, Math.cos(a) * 0.078]));
        around(6, (a) => coffeeBean(s, [Math.sin(a + 0.52) * 0.078, 0.212, Math.cos(a + 0.52) * 0.078], a));
        // 正中間一只巧克力小咖啡杯
        s.tube(0.036, 0.026, 0.042, '#4a2412', { at: [0, 0.205, 0] }, 12).ring(0.014, 0.005, '#4a2412', { at: [0.042, 0.228, 0] }).tube(0.031, 0.031, 0.004, '#e9c39c', { at: [0, 0.245, 0] }, 12);
        for (const side of SIDES) s.ring(0.012, 0.003, WHITE, { at: [side * 0.011, 0.272, 0], rot: [0, 0, side > 0 ? -0.6 : 2.4] }, Math.PI);
        return s;
      },
    },
  ],
  // 木頭調色盤上六個顏色和一支畫筆／馬卡龍疊成彩虹高塔
  macaron: [
    {
      make: () => {
        const s = new Shape().tube(0.2, 0.2, 0.018, WOOD, { scale: [1.15, 1, 0.9] }, 26).tube(0.196, 0.196, 0.006, '#e3b27c', { at: [0, 0.016, 0], scale: [1.15, 1, 0.9] }, 26);
        s.ware();
        s.tube(0.035, 0.035, 0.004, '#7a4a2a', { at: [0.13, 0.021, 0.075] }, 14);
        RAINBOW.forEach((color, i) => {
          const a = 1.75 + i * 0.86;
          s.put(macaron(color, 1.05), { at: [Math.sin(a) * 0.152, 0.021, Math.cos(a) * 0.112], rot: i % 3 === 1 ? [0.35, a, 0] : [0, a, 0] });
        });
        const brush = new Shape().tube(0.008, 0.011, 0.2, '#ff5c85', {}, 8).tube(0.012, 0.01, 0.03, GOLD, { at: [0, 0.2, 0] }, 8).ball(0.013, 0.03, 0.013, '#6b4a2a', { at: [0, 0.248, 0] }, 8).ball(0.01, 0.014, 0.01, '#7cc4ff', { at: [0, 0.268, 0] }, 7);
        s.put(brush, { at: [0.17, 0.04, 0.1], rot: [0, 0.35, HALF - 0.12] });
        for (const [x, z, color] of [[0.02, 0.03, '#ff7f9f'], [0.05, -0.01, '#7cc4ff'], [-0.02, -0.02, '#ffd24a']] as const) s.ball(0.02, 0.005, 0.016, color, { at: [x, 0.023, z] }, 9);
        return s;
      },
    },
    {
      make: () => {
        const s = stand('#fff0f6', '#ffb3cf', 0.075, 0.19);
        s.tube(0.03, 0.115, 0.27, '#fff6fb', { at: [0, 0.075, 0] }, 18);
        const rows = [[0.09, 0.118, 9], [0.156, 0.093, 7], [0.22, 0.068, 5], [0.28, 0.044, 3]] as const;
        rows.forEach(([y, r, count], row) => {
          // 每顆都斜斜貼在塔上，露出側面的蕾絲
          around(count, (a, i) => s.put(new Shape().put(macaron(RAINBOW[(i + row) % 6]!, 0.74, true), { rot: [0.95, 0, 0] }), { at: [Math.sin(a + row * 0.4) * r, y, Math.cos(a + row * 0.4) * r], rot: [0, a + row * 0.4, 0] }));
        });
        s.put(macaron('#ff7f9f', 0.8), { at: [0, 0.375, -0.026], rot: FLAT });
        bow(s, [0, 0.338, 0.03], 0.034, '#ff5c85');
        for (const side of SIDES) flower(s, [side * 0.155, 0.095, 0.075], 0.024, side > 0 ? '#ffd24a' : '#c79bff', [-0.6, 0, 0]);
        return s;
      },
    },
  ],
  // 長條的塔，水果排成彩虹／堆滿水果的冠軍獎盃
  fruitTart: [
    {
      make: () => {
        const s = tray(0.44, 0.22).box(0.38, 0.05, 0.15, '#e0a050', { at: [0, 0.02, 0] }, 0.012).box(0.35, 0.012, 0.12, CREAM, { at: [0, 0.062, 0] }, 0);
        for (let i = 0; i < 11; i++) for (const side of SIDES) s.ball(0.019, 0.022, 0.012, '#efb865', { at: [-0.175 + i * 0.035, 0.06, side * 0.074] }, 6);
        for (const z of [-0.032, 0.032]) {
          berry(s, -0.145, 0.098, z, 0.62);
          orange(s, [-0.082, 0.075, z], [0.35, 0, 0.25]);
          s.ball(0.03, 0.026, 0.026, '#ffd84a', { at: [-0.018, 0.09, z] }, 9);
          kiwi(s, [0.044, 0.078, z], [0.3, 0, 0.25], 0.034);
          for (const [dx, dz] of [[-0.014, -0.012], [0.014, -0.01], [0, 0.014]] as const) s.ball(0.017, 0.017, 0.017, '#5a6fe0', { at: [0.1 + dx, 0.088, z + dz] }, 8);
          s.ball(0.022, 0.024, 0.022, '#a855d8', { at: [0.152, 0.092, z] }, 9);
        }
        return mint(s, -0.05, 0.125, 0);
      },
    },
    {
      make: () => {
        // 金獎盃的底座，兩邊有把手
        const s = turn(new Shape(), [[0.095, 0], [0.095, 0.03], [0.055, 0.042], [0.024, 0.06], [0.024, 0.1], [0.075, 0.125], [0.12, 0.17]], GOLD);
        for (const side of SIDES) s.ring(0.042, 0.01, GOLD, { at: [side * 0.115, 0.13, 0], rot: [0, 0, side > 0 ? -HALF * 1.1 : HALF * 0.9] }, Math.PI * 1.15);
        star(s, [0, 0.128, 0.098], 0.03, '#fff3b0', [-0.6, 0, 0]);
        s.ware();
        s.put(crust(0.15, 0.055), { at: [0, 0.165, 0] });
        around(7, (a, i) => {
          const at: Vec = [Math.sin(a) * 0.105, 0.231, Math.cos(a) * 0.105];
          const rot: Vec = [0.5 * Math.cos(a), 0, -0.5 * Math.sin(a)];
          if (i % 2) kiwi(s, at, rot);
          else orange(s, at, rot);
        });
        around(5, (a) => berry(s, Math.sin(a + 0.3) * 0.058, 0.272, Math.cos(a + 0.3) * 0.058, 0.72));
        around(4, (a) => s.ball(0.02, 0.02, 0.02, '#5a6fe0', { at: [Math.sin(a) * 0.03, 0.305, Math.cos(a) * 0.03] }, 8));
        berry(s, 0, 0.35, 0, 0.8);
        // 完賽的彩帶
        for (const side of SIDES) s.box(0.026, 0.09, 0.006, side > 0 ? '#4fb6ff' : '#ff5c85', { at: [side * 0.03, 0.0, 0.1], rot: [0, 0, side * 0.35] }, 0);
        return mint(s, 0.02, 0.345, 0.03);
      },
    },
  ],
  // 攤開的書本木盤，兩個夾心司康／三層英式下午茶架
  scone: [
    {
      make: () => {
        const s = new Shape().box(0.44, 0.018, 0.29, '#8a4b3a', {}, 0.008);
        for (const side of SIDES) s.box(0.2, 0.02, 0.26, '#fff6e0', { at: [side * 0.102, 0.014, 0], rot: [0, 0, side * -0.06] }, 0.008).box(0.19, 0.012, 0.25, '#fffdf4', { at: [side * 0.1, 0.03, 0], rot: [0, 0, side * -0.06] }, 0.004);
        for (let i = 0; i < 4; i++) s.box(0.1, 0.003, 0.006, '#c9b8a6', { at: [0.125, 0.041, 0.07 + i * 0.014], rot: [0, 0, -0.06] }, 0);
        s.ware();
        s.put(filled(), { at: [-0.1, 0.045, 0.01], rot: [0, 0.5, 0] }).put(filled(), { at: [0.09, 0.042, -0.03], rot: [0, -0.4, 0] });
        s.box(0.022, 0.004, 0.16, '#ff5c85', { at: [0, 0.046, 0.1] }, 0).tube(0.001, 0.012, 0.13, '#eef4ff', { at: [-0.17, 0.05, 0.1], rot: [0, 0.4, -HALF + 0.1] }, 6);
        return berry(s, 0.0, 0.085, -0.08, 0.7);
      },
    },
    {
      make: () => {
        const s = new Shape().tube(0.008, 0.008, 0.36, GOLD, {}, 8).ring(0.028, 0.007, GOLD, { at: [0, 0.385, 0] });
        for (const [y, r] of [[0.02, 0.185], [0.155, 0.142], [0.272, 0.1]] as const) {
          s.tube(r, r * 0.8, 0.014, '#fff6fb', { at: [0, y, 0] }, 22);
          around(14, (a) => s.ball(r * 0.13, 0.008, r * 0.13, '#ffc1d6', { at: [Math.sin(a) * r * 0.98, y + 0.013, Math.cos(a) * r * 0.98] }, 6));
        }
        s.ware();
        around(4, (a) => s.put(scone(0.05, 0.056), { at: [Math.sin(a + 0.4) * 0.108, 0.036, Math.cos(a + 0.4) * 0.108] }));
        around(4, (a, i) => {
          const [x, z] = [Math.sin(a) * 0.08, Math.cos(a) * 0.08];
          if (i % 2) s.put(filled(), { at: [x, 0.17, z], scale: [0.6, 0.6, 0.6] });
          else swirl(s.tube(0.03, 0.024, 0.026, '#8fd0ff', { at: [x, 0.168, z] }, 10), 0.19, 0.022, 0.04, '#ffc1d6', [x, z]);
        });
        around(5, (a) => berry(s, Math.sin(a) * 0.055, 0.31, Math.cos(a) * 0.055, 0.55));
        s.tube(0.014, 0.05, 0.02, GOLD, {}, 14);
        return flower(s, [0, 0.36, 0.022], 0.024, '#ffd2dc', [0, 0, 0]);
      },
    },
  ],
  // 有耳朵有鬍鬚的貓臉／三片疊高，棉花糖小貓睡在上面
  dorayaki: [
    {
      make: () => {
        const s = petals('#eef8ff', '#a8d8ff', 0.21, 12);
        const face = dora(0.135);
        for (const side of SIDES) flat(face, [[-0.045, 0], [0.045, 0], [0, 0.075]], 0.03, '#c0762c', [side * 0.085, 0.08, -0.1], [-HALF, 0, side * -0.55]);
        for (const side of SIDES) face.ball(0.015, 0.006, 0.02, INK, { at: [side * 0.05, 0.116, -0.012] }, 9).ball(0.02, 0.005, 0.012, '#ff8f9f', { at: [side * 0.082, 0.111, 0.028] }, 8);
        face.ball(0.011, 0.006, 0.008, '#ff8f9f', { at: [0, 0.12, 0.022] }, 7);
        for (const side of SIDES) {
          face.ring(0.013, 0.004, INK, { at: [side * 0.013, 0.119, 0.032], rot: [HALF, 0, 0] }, Math.PI);
          for (const t of [-0.25, 0.05]) face.box(0.05, 0.004, 0.004, INK, { at: [side * 0.1, 0.108, 0.012 + (t + 0.25) * 0.07], rot: [0, side * t, side * -0.35] }, 0);
        }
        s.put(face, { at: [0, 0.03, 0], rot: [0.34, 0, 0] }).ball(0.12, 0.034, 0.05, '#dff1ff', { at: [0, 0.03, -0.12] }, 10);
        return s.ball(0.02, 0.02, 0.02, GOLD, { at: [0, 0.05, 0.162] }, 9).box(0.02, 0.004, 0.024, INK, { at: [0, 0.046, 0.172] }, 0);
      },
    },
    {
      make: () => {
        const s = tray(0.42, 0.34, '#c98d54');
        s.box(0.3, 0.008, 0.3, '#ff9db5', { at: [0, 0.018, 0], rot: [0, 0.78, 0] }, 0);
        [0.13, 0.12, 0.11].forEach((r, i) => s.put(dora(r), { at: [(i % 2) * 0.012 - 0.006, 0.024 + i * 0.098, 0], rot: [0, i, 0] }));
        around(8, (a, i) => s.ball(0.014, 0.022 + (i % 2) * 0.012, 0.01, CARAMEL, { at: [Math.sin(a) * 0.104, 0.302 - (i % 2) * 0.01, Math.cos(a) * 0.104] }, 6));
        // 捲成一團睡著的棉花糖小貓
        s.ball(0.066, 0.036, 0.052, WHITE, { at: [0, 0.348, 0] }, 14).ball(0.034, 0.03, 0.032, WHITE, { at: [0.042, 0.366, 0.026] }, 12).ring(0.05, 0.011, '#ffe3ec', { at: [-0.012, 0.332, 0.012], rot: FLAT }, Math.PI * 1.3);
        for (const side of SIDES) {
          s.tube(0.001, 0.011, 0.022, '#ffc1d6', { at: [0.042 + side * 0.018, 0.388, 0.02], rot: [0, 0, side * -0.3] }, 5);
          s.ring(0.007, 0.0022, INK, { at: [0.042 + side * 0.013, 0.368, 0.057], rot: [0, 0, Math.PI] }, Math.PI);
        }
        s.ball(0.005, 0.004, 0.004, '#ff8f9f', { at: [0.042, 0.361, 0.058] }, 5);
        paw(s, [-0.155, 0.026, 0.115], 0.9, '#7a4018', [0, 0.4, 0]);
        return paw(s, [0.155, 0.026, 0.1], 0.9, '#7a4018', [0, -0.4, 0]);
      },
    },
  ],
  // 打開的禮盒裝四顆／可麗露疊成鐘塔，焦糖往下流
  canele: [
    {
      make: () => {
        const s = new Shape().box(0.31, 0.06, 0.31, '#ffd0de', {}, 0.01).box(0.28, 0.01, 0.28, '#fff6fb', { at: [0, 0.056, 0] }, 0);
        s.put(new Shape().box(0.32, 0.022, 0.3, '#ff9db5', {}, 0.01), { at: [0, 0.055, -0.17], rot: [-1.15, 0, 0] });
        s.ware();
        const tops: ((x: number, z: number) => void)[] = [
          (x, z) => void swirl(s, 0.168, 0.028, 0.05, WHITE, [x, z]),
          (x, z) => void berry(s, x, 0.19, z, 0.6),
          (x, z) => void s.ball(0.032, 0.014, 0.032, CARAMEL, { at: [x, 0.17, z] }, 10).ball(0.012, 0.03, 0.01, CARAMEL, { at: [x + 0.02, 0.15, z + 0.046] }, 6),
          (x, z) => void flower(s, [x, 0.18, z], 0.024, '#fff3a8', [-1, 0, 0]),
        ];
        tops.forEach((top, i) => {
          const [x, z] = [i % 2 ? 0.068 : -0.068, i > 1 ? 0.068 : -0.062];
          s.tube(0.066, 0.05, 0.016, '#fff3cf', { at: [x, 0.062, z] }, 12).put(canele(1, i === 2 ? CARAMEL : BROWN), { at: [x, 0.066, z] });
          top(x, z);
        });
        bow(s, [0, 0.036, 0.162], 0.05, '#ff5c85');
        return s;
      },
    },
    {
      make: () => {
        const s = stand('#fff3cf', GOLD, 0.075, 0.195);
        around(6, (a) => s.put(canele(0.92), { at: [Math.sin(a) * 0.12, 0.075, Math.cos(a) * 0.12] }));
        s.put(canele(2.05, CARAMEL), { at: [0, 0.075, 0] });
        s.ball(0.082, 0.026, 0.082, CARAMEL, { at: [0, 0.288, 0] }, 16);
        around(9, (a, i) => s.ball(0.016, 0.03 + (i % 3) * 0.018, 0.013, CARAMEL, { at: [Math.sin(a) * 0.094, 0.265 - (i % 3) * 0.016, Math.cos(a) * 0.094] }, 7));
        // 頂上一口金色小鐘
        s.put(turn(new Shape(), [[0.04, 0], [0.034, 0.012], [0.024, 0.04], [0.001, 0.056]], GOLD), { at: [0, 0.308, 0] }).ring(0.012, 0.004, GOLD, { at: [0, 0.372, 0] }).ball(0.011, 0.011, 0.011, '#b9780e', { at: [0, 0.306, 0] }, 7);
        around(6, (a) => s.ball(0.014, 0.014, 0.014, WHITE, { at: [Math.sin(a + 0.52) * 0.16, 0.088, Math.cos(a + 0.52) * 0.16] }, 7));
        bow(s, [0, 0.36, 0.014], 0.026, '#ff5c85');
        return s;
      },
    },
  ],
  // 彎月慕斯坐在雲上／切開看得到夾心的小宇宙
  starMousse: [
    {
      make: () => {
        const s = petals('#2f3a78', '#5a6fd6', 0.2, 12);
        for (const [x, y, z, r] of [[-0.09, 0.05, 0.03, 0.055], [0, 0.055, 0.05, 0.065], [0.09, 0.05, 0.03, 0.055], [-0.04, 0.05, -0.05, 0.055], [0.06, 0.05, -0.04, 0.05]] as const) s.ball(r, r * 0.72, r, WHITE, { at: [x, y, z] }, 11);
        // 月亮：一段一段變細的弧
        for (let i = 0; i <= 18; i++) {
          const a = -2.1 + (i / 18) * 4.2;
          const r = 0.014 + Math.sin((i / 18) * Math.PI) * 0.034;
          s.ball(r, r, r * 0.95, '#ffd95a', { at: [-0.03 - Math.cos(a) * 0.092, 0.21 + Math.sin(a) * 0.098, 0] }, 9);
        }
        for (const side of SIDES) s.ring(0.009, 0.003, INK, { at: [-0.115 + side * 0.018, 0.215, 0.046], rot: [0, 0, Math.PI] }, Math.PI);
        star(s, [0.035, 0.225, 0.01], 0.05, '#ff9fd0', [0, 0, 0.2]);
        star(s, [0.12, 0.14, 0.04], 0.032, '#8fd0ff', [0, -0.2, -0.2]);
        return star(s, [0.09, 0.3, -0.01], 0.024, WHITE, [0, 0, 0.4]);
      },
    },
    {
      make: () => {
        const s = turn(new Shape(), [[0.17, 0], [0.185, 0.012], [0.185, 0.04], [0.165, 0.052], [0.001, 0.052]], '#2b2a5e');
        around(12, (a) => s.ball(0.012, 0.012, 0.012, GOLD, { at: [Math.sin(a) * 0.185, 0.026, Math.cos(a) * 0.185] }, 6));
        s.ware();
        s.ball(0.095, 0.095, 0.095, '#4a3fb0', { at: [0, 0.17, 0] }, 20).ball(0.096, 0.03, 0.096, '#ff7fbf', { at: [0, 0.155, 0] }, 20).ball(0.09, 0.018, 0.09, '#6fd8ff', { at: [0, 0.208, 0] }, 20);
        s.tube(0.03, 0.06, 0.03, '#d99a4c', { at: [0, 0.052, 0] }, 14);
        specks(s, [0, 0.17, 0], [0.097, 0.097, 0.097], 18);
        s.ring(0.148, 0.011, '#ffd76a', { at: [0, 0.17, 0], rot: [HALF - 0.38, 0.2, 0] }).ring(0.128, 0.006, '#fff3b0', { at: [0, 0.17, 0], rot: [HALF - 0.38, 0.2, 0] });
        for (const [x, y, z, r, color] of [[-0.12, 0.085, 0.07, 0.032, '#ff9f5a'], [0.125, 0.08, 0.06, 0.026, '#7ee0c0'], [0.02, 0.072, 0.135, 0.02, '#fff3cf'], [-0.09, 0.265, -0.02, 0.024, '#ff7f9f']] as const) s.ball(r, r, r, color, { at: [x, y, z] }, 11);
        s.ring(0.038, 0.004, '#fff3b0', { at: [-0.12, 0.085, 0.07], rot: [HALF - 0.4, 0, 0] }).tube(0.003, 0.003, 0.06, GOLD, { at: [-0.08, 0.2, -0.015] }, 5);
        // 小火箭正要起飛
        s.put(new Shape().ball(0.018, 0.04, 0.018, WHITE, { at: [0, 0.04, 0] }, 9).tube(0.001, 0.013, 0.02, '#ff5c85', { at: [0, 0.068, 0] }, 8).tube(0.004, 0.012, 0.022, '#ff9f2a', { at: [0, -0.012, 0] }, 7).box(0.05, 0.016, 0.005, '#ff5c85', { at: [0, 0.01, 0] }, 0), { at: [0.07, 0.275, 0.02], rot: [0, 0, -0.5] });
        return star(s, [0, 0.29, 0], 0.036, GOLD, [0, 0, 0]);
      },
    },
  ],
  // 一對天鵝泡芙游在糖水湖上／焦糖拉絲的泡芙高塔
  puffTower: [
    {
      make: () => {
        const s = new Shape().tube(0.215, 0.19, 0.018, '#eaf6ff', {}, 26).tube(0.19, 0.19, 0.005, '#8fdcf0', { at: [0, 0.016, 0] }, 24).ring(0.12, 0.004, '#d6f6ff', { at: [0, 0.021, 0], rot: FLAT });
        s.ware();
        s.put(swan(1.15), { at: [-0.035, 0.012, -0.045], rot: [0, 0.35, 0] }).put(swan(0.85), { at: [0.03, 0.012, 0.09], rot: [0, 2.8, 0] });
        for (const [x, z] of [[0.15, -0.02], [-0.14, 0.09]] as const) {
          s.tube(0.03, 0.03, 0.004, LEAF, { at: [x, 0.021, z] }, 12);
          flower(s, [x, 0.036, z], 0.02, '#ffc1d6', [-HALF, 0, 0]);
        }
        return s;
      },
    },
    {
      make: () => {
        const s = stand('#fff6e0', '#ffcf6a', 0.07, 0.19);
        const rows = [[0.07, 0.1, 8], [0.128, 0.078, 6], [0.184, 0.056, 5], [0.236, 0.034, 3]] as const;
        rows.forEach(([y, r, count], row) => around(count, (a) => s.put(puff(0.041), { at: [Math.sin(a + row * 0.5) * r, y, Math.cos(a + row * 0.5) * r] })));
        s.tube(0.02, 0.075, 0.22, CARAMEL, { at: [0, 0.07, 0] }, 12).put(puff(0.042), { at: [0, 0.284, 0] });
        // 繞著塔的焦糖絲
        for (let i = 0; i < 3; i++) s.ring(0.128 - i * 0.03, 0.004, '#ffb648', { at: [0, 0.13 + i * 0.066, 0], rot: [HALF + 0.3 - i * 0.28, i * 0.5, 0] });
        around(9, (a, i) => s.ball(0.01, 0.01, 0.01, i % 2 ? WHITE : '#ff9db5', { at: [Math.sin(a) * (0.118 - (i % 3) * 0.024), 0.14 + (i % 3) * 0.056, Math.cos(a) * (0.118 - (i % 3) * 0.024)] }, 6));
        // 舞台的星星和兩支螢光棒
        star(s, [0, 0.395, 0], 0.048, GOLD);
        for (const side of SIDES) s.tube(0.006, 0.006, 0.03, WHITE, { at: [side * 0.15, 0.07, 0.06], rot: [0, 0, side * -0.25] }, 6).tube(0.008, 0.008, 0.085, side > 0 ? '#7ee8ff' : '#ff7fd0', { at: [side * 0.158, 0.1, 0.06], rot: [0, 0, side * -0.25] }, 7);
        bow(s, [0, 0.1, 0.15], 0.036, '#ff5c85');
        return s;
      },
    },
  ],
};
