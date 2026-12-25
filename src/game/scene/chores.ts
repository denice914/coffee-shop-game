// 做事的動作：每台機器、每種餐點都有自己的手勢和工具（倒豆子、搖磨豆機、打蛋、端烤盤、倒奶、擠奶油……）。
// 這裡只說「手在哪裡、工具在哪裡」，手臂怎麼彎由 people.ts 算。只影響畫面，不影響做餐點的時間。
import { MACHINES, NEEDS, type MachineId } from '../kitchen.ts';
import type { GoodsId } from '../goods.ts';
import { MENU, type ItemId } from '../menu.ts';
import { smooth } from './meal.ts';
import type { OwnId } from './belongings.ts';
import type { MenuId } from './menus.ts';
import type { TidbitId } from './savour.ts';
import { Shape } from './shape.ts';

/** 位置都用站直時的身體座標：腳底是 0，x 正的是人物的左邊，z 正的是前面。肩膀高 0.8、手最多伸到前面 0.3 */
type V = readonly [number, number, number];

export interface Thing {
  /** goods: 開頭是貨架上的商品，food: 開頭是餐點，own: 開頭是客人自己帶的東西，menu: 開頭是菜單 */
  id: ToolId | TidbitId | `goods:${GoodsId}` | `food:${ItemId}` | `own:${OwnId}` | MenuId;
  at: V;
  rot?: V;
  scale?: number | V;
}

export interface Frame {
  left: V;
  right: V;
  lean?: number;
  nod?: number;
  /** 頭往旁邊歪、上半身往旁邊倒 */
  roll?: number;
  tilt?: number;
  things: Thing[];
  /** 貼在臉上的（奶油），從兩眼中間算起 */
  face?: Thing[];
}

const { sin, cos, max, abs, PI } = Math;

const STEEL = '#dfe7ee';
const STEEL_DARK = '#9aa8b6';
const WOOD = '#c98a52';
const WOOD_DARK = '#a66b3a';
const BLACK = '#3a3340';
const CREAM = '#fff6e6';
const GOLD = '#e9a94b';

const tray = (): Shape => new Shape().box(0.44, 0.016, 0.3, STEEL_DARK, {}, 0.006).box(0.44, 0.03, 0.02, STEEL_DARK, { at: [0, 0, 0.14] }, 0.006).box(0.44, 0.03, 0.02, STEEL_DARK, { at: [0, 0, -0.14] }, 0.006).box(0.4, 0.008, 0.25, CREAM, { at: [0, 0.015, 0] }, 0);
const grid = (each: (s: Shape, x: number, z: number) => void): Shape => {
  const s = tray();
  for (const x of [-0.13, 0, 0.13]) for (const z of [-0.06, 0.06]) each(s, x, z);
  return s;
};

/** 收走的髒盤子，從大疊到小；上面橫著叉子和一個杯子 */
const pile = (count: number): Shape => {
  const s = new Shape();
  for (let i = 0; i < count; i++) {
    const r = 0.125 - i * 0.008;
    s.tube(r, r * 0.62, 0.02, i % 2 ? '#ffffff' : '#f2ece6', { at: [(i % 2) * 0.008, i * 0.021, 0] }, 20).ring(r, 0.004, '#e6c9b0', { at: [(i % 2) * 0.008, i * 0.021 + 0.019, 0], rot: [PI / 2, 0, 0] });
  }
  const y = count * 0.021 + 0.004;
  return s
    .ball(0.05, 0.008, 0.035, '#c98a52', { at: [-0.03, y, 0.03] }, 8)
    .box(0.012, 0.01, 0.17, STEEL_DARK, { at: [-0.05, y, -0.01], rot: [0, 0.5, 0] }, 0)
    .tube(0.042, 0.03, 0.06, '#ffffff', { at: [0.05, y, -0.02] }, 16)
    .tube(0.034, 0.034, 0.004, '#8a5230', { at: [0.05, y + 0.052, -0.02] }, 14)
    .ring(0.018, 0.006, '#ffffff', { at: [0.096, y + 0.03, -0.02] });
};

const TOOLS = {
  fork: () => new Shape().tube(0.008, 0.01, 0.12, '#ff7f9f', { rot: [PI / 2, 0, 0], at: [0, 0, -0.05] }, 8).box(0.034, 0.008, 0.03, STEEL, { at: [0, -0.004, 0.085] }, 0.003).box(0.007, 0.007, 0.035, STEEL, { at: [-0.013, -0.004, 0.115] }, 0).box(0.007, 0.007, 0.035, STEEL, { at: [0, -0.004, 0.115] }, 0).box(0.007, 0.007, 0.035, STEEL, { at: [0.013, -0.004, 0.115] }, 0),
  bite: () => new Shape().box(0.05, 0.03, 0.045, '#ffd98f', {}, 0.01).box(0.052, 0.012, 0.047, '#fff6ea', { at: [0, 0.028, 0] }, 0.005).ball(0.014, 0.014, 0.014, '#ff4f6d', { at: [0, 0.046, 0] }, 8),
  napkin: () => new Shape().box(0.09, 0.008, 0.09, '#ffffff', { rot: [1.2, 0.5, 0] }, 0.003).box(0.075, 0.008, 0.075, '#ffe3ea', { at: [0.01, 0.008, 0.012], rot: [1.35, -0.3, 0.2] }, 0.003),
  plate: () => pile(1),
  pile1: () => pile(2),
  pile2: () => pile(4),
  pile3: () => pile(7),
  coins: () => {
    const s = new Shape().box(0.11, 0.006, 0.06, '#9fd8a4', { at: [-0.03, 0, 0.01], rot: [0, 0.4, 0] }, 0);
    for (const [x, z, n] of [[0.045, 0.02, 3], [0.02, -0.045, 1], [0.075, -0.03, 2]] as const) for (let i = 0; i < n; i++) s.tube(0.026, 0.026, 0.009, i % 2 ? '#ffb82e' : '#ffd23f', { at: [x + i * 0.002, i * 0.0095, z] }, 14);
    return s;
  },
  paperBag: () => {
    const s = new Shape().box(0.17, 0.19, 0.1, '#e8c193', {}, 0.008).box(0.172, 0.055, 0.102, '#fff6e6', { at: [0, 0.06, 0] }, 0.006).ball(0.022, 0.02, 0.006, '#ff7f9f', { at: [0, 0.087, 0.052] }, 8);
    for (const z of [-0.035, 0.035]) s.ring(0.034, 0.005, '#c98a52', { at: [0, 0.19, z] }, PI);
    return s;
  },
  sack: () =>
    new Shape()
      .ball(0.13, 0.15, 0.11, '#e0c08e', { at: [0, -0.03, 0] })
      .tube(0.095, 0.085, 0.07, '#cda870', { at: [0, 0.09, 0] }, 14)
      .tube(0.075, 0.075, 0.012, '#5a3018', { at: [0, 0.155, 0] }, 14)
      .ball(0.045, 0.06, 0.02, '#8a5230', { at: [0, -0.02, -0.1] })
      .ball(0.045, 0.06, 0.02, '#8a5230', { at: [0, -0.02, 0.1] }),
  bean: () => new Shape().ball(0.019, 0.013, 0.013, '#6b3a1e', {}, 7),
  mill: () =>
    new Shape()
      .box(0.17, 0.025, 0.17, WOOD_DARK, {}, 0.01)
      .box(0.15, 0.12, 0.15, WOOD, { at: [0, 0.025, 0] }, 0.02)
      .box(0.08, 0.05, 0.012, WOOD_DARK, { at: [0, 0.045, 0.076] }, 0.005)
      .ball(0.012, 0.012, 0.012, '#ffd45e', { at: [0, 0.07, 0.09] }, 8)
      .ball(0.066, 0.055, 0.066, '#2fb7a5', { at: [0, 0.145, 0] }),
  crank: () => new Shape().tube(0.012, 0.012, 0.03, STEEL_DARK, {}, 8).box(0.02, 0.014, 0.1, STEEL, { at: [0, 0.025, 0.045] }, 0.004).tube(0.011, 0.011, 0.03, STEEL, { at: [0, 0.03, 0.09] }, 8).ball(0.026, 0.022, 0.026, '#ff5c5c', { at: [0, 0.07, 0.09] }, 10),
  tin: () => new Shape().tube(0.062, 0.062, 0.13, '#3f9b6b', { at: [0, -0.06, 0] }).tube(0.064, 0.064, 0.04, '#ffe08a', { at: [0, -0.02, 0] }).tube(0.052, 0.052, 0.008, '#5a4a28', { at: [0, 0.066, 0] }),
  spoon: () => new Shape().tube(0.009, 0.009, 0.12, WOOD, { at: [0, 0, 0], rot: [Math.PI / 2, 0, 0] }, 8).ball(0.034, 0.018, 0.042, WOOD_DARK, { at: [0, 0, 0.145] }, 10).ball(0.025, 0.016, 0.032, '#5d7a34', { at: [0, 0.01, 0.145] }, 8),
  leaf: () => new Shape().ball(0.017, 0.007, 0.011, '#6f8f3a', {}, 6),
  ladle: () => new Shape().tube(0.013, 0.013, 0.24, WOOD, { at: [0, -0.19, 0] }, 8).ball(0.045, 0.025, 0.045, WOOD_DARK, { at: [0, -0.19, 0.01] }, 10),
  pan2: () => {
    const s = new Shape().tube(0.13, 0.115, 0.12, '#ff7f6e', { at: [0, -0.06, 0] }, 20).ring(0.13, 0.01, '#ffd9d2', { at: [0, 0.06, 0], rot: [Math.PI / 2, 0, 0] }).tube(0.118, 0.118, 0.004, '#8a5230', { at: [0, 0.035, 0] }, 18);
    for (const x of [-0.145, 0.145]) s.box(0.05, 0.022, 0.05, BLACK, { at: [x, 0.02, 0] }, 0.01);
    for (let i = 0; i < 9; i++) s.ball(0.02, 0.016, 0.02, '#2d1710', { at: [cos(i * 2.4) * 0.03 * Math.sqrt(i), 0.042, sin(i * 2.4) * 0.03 * Math.sqrt(i)] }, 7);
    return s;
  },
  bowl: () => new Shape().tube(0.135, 0.07, 0.11, '#ff9ab5', { at: [0, -0.06, 0] }, 20).tube(0.142, 0.142, 0.016, CREAM, { at: [0, 0.045, 0] }, 20).tube(0.122, 0.122, 0.004, '#ffe08a', { at: [0, 0.06, 0] }, 18),
  egg: () => new Shape().ball(0.04, 0.052, 0.04, '#ffe3c4', {}, 12),
  yolk: () => new Shape().ball(0.028, 0.03, 0.028, '#ffb52e', {}, 10),
  whisk: () => {
    const s = new Shape().tube(0.013, 0.016, 0.1, '#ff5c5c', { at: [0, -0.02, 0] }, 10).tube(0.009, 0.009, 0.04, STEEL_DARK, { at: [0, -0.06, 0] }, 8);
    for (let i = 0; i < 3; i++) s.ring(0.036, 0.004, STEEL, { at: [0, -0.11, 0], rot: [0, (i * Math.PI) / 3, 0], scale: [1, 1.5, 1] });
    return s;
  },
  mitt: () => new Shape().ball(0.05, 0.058, 0.055, '#ff5c5c', {}, 12).ball(0.02, 0.03, 0.022, '#ff5c5c', { at: [0, 0.035, 0.035] }, 8).tube(0.048, 0.05, 0.03, CREAM, { at: [0, -0.02, -0.06], rot: [Math.PI / 2, 0, 0] }, 12),
  trayDough: () => grid((s, x, z) => s.ball(0.042, 0.022, 0.036, '#fff0cf', { at: [x, 0.03, z] }, 10)),
  trayCookies: () => grid((s, x, z) => s.tube(0.044, 0.048, 0.018, '#d99a4e', { at: [x, 0.022, z] }, 14).ball(0.009, 0.007, 0.009, '#5a3018', { at: [x + 0.014, 0.042, z] }, 6).ball(0.009, 0.007, 0.009, '#5a3018', { at: [x - 0.016, 0.042, z + 0.012] }, 6)),
  traySponge: () => tray().tube(0.13, 0.13, 0.075, '#ffd27a', { at: [0, 0.022, 0] }, 24).tube(0.131, 0.131, 0.014, '#c9803a', { at: [0, 0.092, 0] }, 24),
  trayCroissants: () => grid((s, x, z) => s.ball(0.026, 0.03, 0.026, GOLD, { at: [x, 0.036, z] }, 8).ball(0.02, 0.022, 0.02, '#d98f38', { at: [x - 0.032, 0.03, z + 0.012] }, 8).ball(0.02, 0.022, 0.02, '#d98f38', { at: [x + 0.032, 0.03, z + 0.012] }, 8)),
  trayPies: () => {
    const s = tray().tube(0.13, 0.11, 0.045, '#d98f38', { at: [0, 0.022, 0] }, 20).tube(0.112, 0.112, 0.008, '#ff9a52', { at: [0, 0.064, 0] }, 20);
    for (const at of [-0.06, 0, 0.06]) s.box(0.02, 0.01, 0.21, '#ffd27a', { at: [at, 0.07, 0] }, 0).box(0.21, 0.01, 0.02, '#ffd27a', { at: [0, 0.074, at] }, 0);
    return s;
  },
  basket: () => new Shape().tube(0.16, 0.15, 0.08, '#e8c27a', {}, 20).ring(0.158, 0.012, '#b88a46', { at: [0, 0.012, 0], rot: [Math.PI / 2, 0, 0] }).ring(0.162, 0.012, '#b88a46', { at: [0, 0.075, 0], rot: [Math.PI / 2, 0, 0] }).ball(0.15, 0.05, 0.15, '#f3d899', { at: [0, 0.08, 0] }, 16).ball(0.025, 0.02, 0.025, '#b88a46', { at: [0, 0.135, 0] }, 8),
  steam: () => new Shape().ball(0.045, 0.04, 0.045, '#ffffff', {}, 9),
  puddings: () => tray().put(new Shape().tube(0.04, 0.05, 0.06, '#ffd45e', {}, 14).tube(0.041, 0.041, 0.012, '#a85a24', { at: [0, 0.056, 0] }, 14), { at: [-0.12, 0.02, 0] }).put(new Shape().tube(0.04, 0.05, 0.06, '#ffd45e', {}, 14).tube(0.041, 0.041, 0.012, '#a85a24', { at: [0, 0.056, 0] }, 14), { at: [0, 0.02, 0] }).put(new Shape().tube(0.04, 0.05, 0.06, '#ffd45e', {}, 14).tube(0.041, 0.041, 0.012, '#a85a24', { at: [0, 0.056, 0] }, 14), { at: [0.12, 0.02, 0] }),
  fryer: () => {
    const s = new Shape().box(0.24, 0.012, 0.18, STEEL_DARK, {}, 0.004).tube(0.013, 0.013, 0.16, BLACK, { at: [0, 0.07, -0.22], rot: [Math.PI / 2, 0, 0] }, 8);
    for (const z of [-0.09, 0.09]) s.box(0.24, 0.09, 0.01, STEEL, { at: [0, 0, z] }, 0);
    for (const x of [-0.12, 0.12]) s.box(0.01, 0.09, 0.18, STEEL, { at: [x, 0, 0] }, 0);
    return s;
  },
  donut: () => new Shape().ring(0.036, 0.021, GOLD, { rot: [Math.PI / 2, 0, 0] }),
  cup: () => new Shape().tube(0.072, 0.05, 0.1, '#ffffff', { at: [0, -0.05, 0] }, 18).ring(0.032, 0.01, '#ffffff', { at: [0.08, 0, 0] }).tube(0.06, 0.06, 0.004, '#8a5230', { at: [0, 0.048, 0] }, 16),
  pitcher: () => new Shape().tube(0.05, 0.066, 0.13, STEEL, { at: [0, -0.06, 0] }, 16).tube(0.02, 0.012, 0.05, STEEL, { at: [0.05, 0.055, 0], rot: [0, 0, -0.75] }, 8).ring(0.038, 0.01, STEEL_DARK, { at: [-0.07, 0.005, 0] }).tube(0.044, 0.044, 0.004, '#ffffff', { at: [0, 0.07, 0] }, 14),
  milk: () => new Shape().tube(0.011, 0.008, 1, '#ffffff', { at: [0, -1, 0] }, 8),
  water: () => new Shape().tube(0.008, 0.006, 1, '#bfe9ff', { at: [0, -1, 0] }, 8),
  foam: () => new Shape().ball(0.036, 0.01, 0.036, '#fff6ea', {}, 10),
  kettle: () => {
    const s = new Shape().tube(0.05, 0.075, 0.1, '#ff8a5c', { at: [0, -0.05, 0] }, 18).tube(0.03, 0.05, 0.02, '#ff8a5c', { at: [0, 0.05, 0] }, 14).ball(0.016, 0.016, 0.016, BLACK, { at: [0, 0.08, 0] }, 8).ring(0.045, 0.011, BLACK, { at: [-0.085, 0, 0] });
    return s.tube(0.01, 0.014, 0.11, STEEL_DARK, { at: [0.06, -0.03, 0], rot: [0, 0, -0.55] }, 8).tube(0.008, 0.01, 0.06, STEEL_DARK, { at: [0.115, 0.06, 0], rot: [0, 0, -1.35] }, 8);
  },
  dripper: () => new Shape().tube(0.05, 0.06, 0.08, '#cfe9f5', { at: [0, -0.1, 0] }, 16).tube(0.052, 0.056, 0.035, '#7a4424', { at: [0, -0.095, 0] }, 16).tube(0.09, 0.03, 0.08, '#ffffff', { at: [0, -0.015, 0] }, 18).tube(0.08, 0.08, 0.004, '#6b3a1e', { at: [0, 0.055, 0] }, 16),
  shaker: () => new Shape().tube(0.062, 0.045, 0.14, STEEL, { at: [0, -0.1, 0] }, 16).tube(0.035, 0.063, 0.05, STEEL_DARK, { at: [0, 0.045, 0] }, 16).tube(0.03, 0.035, 0.035, STEEL, { at: [0, 0.095, 0] }, 12).tube(0.06, 0.056, 0.035, '#ff7f9f', { at: [0, -0.03, 0] }, 16),
  chawan: () => new Shape().tube(0.098, 0.06, 0.08, '#6b7f8f', { at: [0, -0.05, 0] }, 20).tube(0.1, 0.1, 0.014, '#e0c9a8', { at: [0, 0.024, 0] }, 20).tube(0.088, 0.088, 0.004, '#8fc45a', { at: [0, 0.036, 0] }, 18),
  chasen: () => new Shape().tube(0.017, 0.017, 0.09, '#e8c27a', {}, 10).tube(0.018, 0.038, 0.075, '#f3d899', { at: [0, -0.07, 0] }, 12).tube(0.02, 0.02, 0.01, BLACK, { at: [0, 0, 0] }, 10),
  bag: () => new Shape().tube(0.058, 0.018, 0.17, '#ffd9e6', { at: [0, 0, 0] }, 14).tube(0.018, 0.009, 0.04, STEEL_DARK, { at: [0, -0.04, 0] }, 10).ball(0.05, 0.035, 0.05, '#ff9ab5', { at: [0, 0.18, 0] }, 10),
  stand: () => new Shape().tube(0.05, 0.06, 0.012, '#ffffff', { at: [0, -0.1, 0] }, 14).tube(0.014, 0.014, 0.06, '#ffffff', { at: [0, -0.1, 0] }, 10).tube(0.12, 0.12, 0.012, '#ffffff', { at: [0, -0.045, 0] }, 22).tube(0.092, 0.092, 0.07, '#ffd27a', { at: [0, -0.033, 0] }, 22).tube(0.094, 0.094, 0.018, '#ff9ab5', { at: [0, -0.008, 0] }, 22),
  dollop: () => new Shape().ball(0.024, 0.018, 0.024, '#ffffff', {}, 10).ball(0.013, 0.016, 0.013, '#ffffff', { at: [0, 0.018, 0] }, 8),
  sieve: () => new Shape().ring(0.07, 0.01, STEEL_DARK, { rot: [Math.PI / 2, 0, 0] }).ball(0.066, 0.035, 0.066, '#f5f7fa', { at: [0, -0.012, 0] }, 14).tube(0.01, 0.01, 0.1, '#ff5c5c', { at: [-0.075, 0, 0], rot: [0, 0, Math.PI / 2] }, 8),
  sugar: () => new Shape().ball(0.009, 0.009, 0.009, '#ffffff', {}, 6),
  bun: () => new Shape().tube(0.12, 0.09, 0.016, '#ffffff', { at: [0, -0.03, 0] }, 20).ball(0.05, 0.035, 0.05, GOLD, { at: [-0.045, 0.005, 0] }, 12).ball(0.05, 0.035, 0.05, '#d98f38', { at: [0.045, 0.005, 0.02] }, 12).ball(0.03, 0.012, 0.03, '#ffffff', { at: [-0.045, 0.034, 0] }, 10).ball(0.03, 0.012, 0.03, '#ffffff', { at: [0.045, 0.034, 0.02] }, 10),
  pan: () => new Shape().tube(0.125, 0.1, 0.035, BLACK, {}, 22).tube(0.105, 0.105, 0.004, '#5a5260', { at: [0, 0.033, 0] }, 20).tube(0.014, 0.014, 0.17, WOOD, { at: [0, 0.03, -0.11], rot: [-Math.PI / 2 + 0.12, 0, 0] }, 8),
  pancake: () => new Shape().tube(0.082, 0.082, 0.022, '#e9a94b', {}, 20).tube(0.07, 0.07, 0.006, '#c9803a', { at: [0, 0.021, 0] }, 18),
  scoop: () => new Shape().tube(0.013, 0.013, 0.11, '#ff7f9f', { at: [0, 0, 0] }, 8).ball(0.045, 0.036, 0.045, STEEL, { at: [0, -0.03, 0] }, 12),
  cone: () => new Shape().tube(0.05, 0.008, 0.13, GOLD, { at: [0, -0.09, 0] }, 14).ring(0.048, 0.008, '#d98f38', { at: [0, 0.036, 0], rot: [Math.PI / 2, 0, 0] }),
  scoopPink: () => new Shape().ball(0.056, 0.052, 0.056, '#ff9ab5', {}, 14),
  scoopCream: () => new Shape().ball(0.05, 0.046, 0.05, '#fff1c9', {}, 14),
  mug: () => new Shape().tube(0.056, 0.042, 0.1, '#fff4ee', { at: [0, -0.05, 0] }, 18).tube(0.0565, 0.055, 0.016, '#7fc7a4', { at: [0, 0.018, 0] }, 18).tube(0.046, 0.046, 0.003, '#e6d6cc', { at: [0, 0.048, 0] }, 14).ring(0.027, 0.009, '#fff4ee', { at: [0.066, 0, 0] }),
  cake: () => new Shape().tube(0.056, 0.06, 0.012, '#ffffff', { at: [0, -0.034, 0] }, 16).box(0.075, 0.05, 0.075, '#ffd9a0', { at: [0, -0.022, 0] }, 0.012).box(0.078, 0.016, 0.078, '#fff6ea', { at: [0, 0.026, 0] }, 0.007).ball(0.018, 0.02, 0.018, '#ff4f5e', { at: [0, 0.052, 0] }, 9),
  cloth: () => new Shape().box(0.15, 0.026, 0.11, '#7fd3e8', { rot: [0, 0.2, 0] }, 0.012).box(0.1, 0.022, 0.08, '#ffffff', { at: [0.01, 0.02, 0.005], rot: [0, -0.25, 0] }, 0.01),
  mop: () => {
    const s = new Shape().tube(0.014, 0.014, 0.61, WOOD, { at: [0, -0.5, 0] }, 8).box(0.13, 0.05, 0.05, '#ff7f9f', { at: [0, -0.54, 0] }, 0.015);
    for (let i = 0; i < 7; i++) s.ball(0.026, 0.05, 0.035, '#fff6ea', { at: [(i - 3) * 0.027, -0.57, Math.sin(i * 2.3) * 0.02] }, 8);
    return s;
  },
  wrench: () => new Shape().box(0.03, 0.15, 0.016, STEEL_DARK, { at: [0, -0.02, 0] }, 0.006).ring(0.03, 0.013, STEEL_DARK, { at: [0, 0.155, 0], rot: [0, 0, Math.PI * 0.75] }, Math.PI * 1.5),
  spark: () => new Shape().ball(0.014, 0.04, 0.01, '#ffe45e', {}, 6).ball(0.04, 0.014, 0.01, '#ffe45e', {}, 6),
  duster: () => {
    const s = new Shape().tube(0.011, 0.011, 0.16, WOOD, { at: [0, -0.04, 0] }, 8);
    for (let i = 0; i < 8; i++) s.ball(0.032, 0.05, 0.032, i % 2 ? '#ffd45e' : '#ff9ab5', { at: [Math.cos(i * 2.4) * 0.032, 0.14 + i * 0.012, Math.sin(i * 2.4) * 0.032] }, 8);
    return s;
  },
  phone: () => new Shape().box(0.085, 0.15, 0.016, '#ff8fb5', { at: [0, -0.075, 0] }, 0.012).box(0.072, 0.13, 0.006, '#3a3340', { at: [0, -0.065, -0.009] }, 0.004).ball(0.011, 0.011, 0.006, '#3a3340', { at: [0.024, 0.052, 0.009] }, 8).ball(0.011, 0.011, 0.006, '#3a3340', { at: [0.024, 0.026, 0.009] }, 8),
  glint: () => new Shape().ball(0.05, 0.05, 0.02, '#ffffff', {}, 8).box(0.2, 0.014, 0.01, '#ffffff', { at: [0, -0.007, 0] }, 0).box(0.014, 0.2, 0.01, '#ffffff', { at: [0, -0.1, 0] }, 0),
  pad: () => new Shape().box(0.12, 0.15, 0.014, '#7a4a2c', {}, 0.006).box(0.1, 0.12, 0.006, '#fffdf4', { at: [0, 0.01, -0.01] }, 0).box(0.05, 0.022, 0.012, '#ffd45e', { at: [0, 0.135, -0.008] }, 0.004),
  pen: () => new Shape().tube(0.009, 0.009, 0.1, '#ff5c5c', {}, 8).tube(0.009, 0.001, 0.024, CREAM, { at: [0, -0.024, 0] }, 8),
} satisfies Record<string, () => Shape>;

export type ToolId = keyof typeof TOOLS;
export const toolShape = (id: ToolId): Shape => TOOLS[id]();

/** 一直往下掉的小東西（豆子、茶葉、糖粉） */
const falling = (id: ToolId, count: number, [x, y, z]: V, drop: number, t: number, spread = 0.03): Thing[] =>
  Array.from({ length: count }, (_, i) => {
    const k = (t * 1.9 + i / count) % 1;
    return { id, at: [x + Math.sin(i * 2.4) * spread, y - k * k * drop, z + Math.cos(i * 3.1) * spread], rot: [i, i * 2, t * 3 + i] };
  });

/** 往上飄、慢慢變小的白煙 */
const steam = (count: number, [x, y, z]: V, t: number): Thing[] =>
  Array.from({ length: count }, (_, i) => {
    const k = (t * 0.8 + i / count) % 1;
    return { id: 'steam', at: [x + Math.sin(i * 2.4 + t) * 0.05, y + k * 0.2, z + Math.cos(i * 2) * 0.03], scale: Math.sin(k * Math.PI) * 0.8 + 0.01 };
  });

/** 做到這一輪的哪裡（0 到 1） */
const loop = (t: number, seconds: number) => (t % seconds) / seconds;

/** 端烤盤：out 是從烤箱拿出來，不然是送進去 */
const oven = (id: ToolId, out: boolean) => (t: number): Frame => {
  const k = smooth(0.1, 0.75, t);
  const z = out ? 0.3 - k * 0.07 : 0.2 + k * 0.1;
  const y = 0.68 + (out ? k * 0.03 : -k * 0.02) + sin(t * 5) * 0.006;
  return {
    left: [0.19, y, z - 0.04],
    right: [-0.19, y, z - 0.04],
    lean: out ? 0.14 * (1 - k) : 0.16 * k,
    nod: 0.1,
    things: [{ id, at: [0, y, z + 0.12] }, { id: 'mitt', at: [0.215, y + 0.005, z + 0.02] }, { id: 'mitt', at: [-0.215, y + 0.005, z + 0.02] }, ...(out ? steam(4, [0, y + 0.08, z + 0.14], t) : [])],
  };
};

const CHORES = {
  /** 抱起一袋生豆往漏斗裡倒 */
  beans: (t) => {
    const p = loop(t, 2);
    const tip = smooth(0.1, 0.3, p) * (1 - smooth(0.82, 1, p));
    const y = 0.68 + tip * 0.12;
    return {
      left: [0.15, y, 0.21],
      right: [-0.15, y, 0.21],
      lean: 0.06 + tip * 0.06,
      things: [{ id: 'sack', at: [0, y + 0.02, 0.27 + tip * 0.03], rot: [tip * 1.95, 0, sin(t * 9) * 0.05 * tip] }, ...(tip > 0.8 ? falling('bean', 9, [0, y - 0.02, 0.47], 0.34, t) : [])],
    };
  },
  /** 一手扶著磨豆機，一手搖把手 */
  crank: (t) => {
    const a = t * 8;
    const at: V = [-0.02, 0.76, 0.25];
    return {
      left: [0.1, 0.65, 0.2],
      right: [at[0] + sin(a) * 0.09, at[1] + 0.05, at[2] - 0.02 + cos(a) * 0.07],
      lean: 0.08 + sin(a) * 0.025,
      nod: 0.1,
      things: [{ id: 'mill', at: [at[0], at[1] - 0.2, at[2]] }, { id: 'crank', at, rot: [0, a, 0] }],
    };
  },
  /** 從茶罐舀茶葉放進壺裡 */
  tea: (t) => {
    const p = loop(t, 1.5);
    const over = smooth(0.25, 0.5, p) * (1 - smooth(0.8, 1, p));
    const pour = smooth(0.48, 0.58, p) * (1 - smooth(0.76, 0.84, p));
    const x = 0.02 - over * 0.12;
    const y = 0.74 - sin(max(0, 1 - p * 5) * PI) * 0.04 + over * 0.03;
    return {
      left: [0.13, 0.66, 0.22],
      right: [x, y, 0.2],
      nod: 0.08,
      things: [{ id: 'tin', at: [0.11, 0.68, 0.29] }, { id: 'spoon', at: [x, y, 0.21], rot: [0, 0.5 - over * 0.5, pour * 1.7] }, ...(pour > 0.5 ? falling('leaf', 6, [x, y - 0.02, 0.36], 0.24, t, 0.02) : [])],
    };
  },
  /** 扶著鍋子，用木勺慢慢攪珍珠 */
  stir: (t) => {
    const [x, z] = [sin(t * 4) * 0.05, cos(t * 4) * 0.035];
    return {
      left: [0.15, 0.62, 0.22],
      right: [-0.03 + x, 0.78, 0.24 + z],
      lean: 0.06 + z * 0.6,
      nod: 0.12,
      things: [{ id: 'pan2', at: [0, 0.6, 0.31] }, { id: 'ladle', at: [-0.01 + x, 0.79, 0.29 + z], rot: [z * 2, 0, 0.12 - x * 2] }, ...steam(4, [0.05, 0.68, 0.33], t)],
    };
  },
  /** 先在碗邊敲一顆蛋，再拿打蛋器快快打 */
  whisk: (t) => {
    const bowl: Thing = { id: 'bowl', at: [0.045, 0.66, 0.29], rot: [0.18, 0, 0.16] };
    if (t < 0.9) {
      const tap = max(0, sin(t * 18)) * (t < 0.5 ? 0.04 : 0);
      const open = smooth(0.5, 0.62, t);
      const y = 0.79 - tap + open * 0.03;
      return {
        left: [0.17, 0.64, 0.2],
        right: [-0.06, y, 0.25],
        nod: 0.14,
        things: [bowl, { id: 'egg', at: [-0.035 - open * 0.03, y + 0.01, 0.3], rot: [0, 0, open * 0.9] }, ...(open > 0 && t < 0.86 ? [{ id: 'yolk', at: [0.03, y - 0.01 - (t - 0.5) ** 2 * 0.9, 0.3] } as Thing] : [])],
      };
    }
    const a = t * 17;
    const at: V = [0.02 + cos(a) * 0.045, 0.82, 0.27 + sin(a) * 0.035];
    return { left: [0.17, 0.64, 0.2], right: [at[0] - 0.02, at[1] - 0.01, at[2] - 0.03], lean: 0.05 + sin(a) * 0.012, nod: 0.14, things: [bowl, { id: 'whisk', at, rot: [cos(a) * 0.2, 0, 0.25 + sin(a) * 0.2] }] };
  },
  ovenIn: oven('trayDough', false),
  cookies: oven('trayCookies', true),
  sponge: oven('traySponge', true),
  croissants: oven('trayCroissants', true),
  pies: oven('trayPies', true),
  /** 捧著竹蒸籠疊上去，白煙冒出來 */
  steamer: (t) => {
    const up = smooth(0.1, 0.5, loop(t, 1.8)) * (1 - smooth(0.7, 1, loop(t, 1.8)));
    const y = 0.64 + up * 0.1;
    return { left: [0.17, y + 0.02, 0.2], right: [-0.17, y + 0.02, 0.2], lean: up * -0.04 + 0.05, things: [{ id: 'basket', at: [0, y, 0.28 + up * 0.04] }, ...steam(5, [0, y + 0.14, 0.32], t)] };
  },
  puddings: oven('puddings', true),
  /** 提著炸籃上下抖，甜甜圈跟著跳 */
  fry: (t) => {
    const shake = abs(sin(t * 7));
    const y = 0.66 + shake * 0.045;
    return {
      left: [0.04, y + 0.06, 0.2],
      right: [-0.05, y + 0.07, 0.16],
      lean: 0.06,
      things: [{ id: 'fryer', at: [0, y, 0.42] }, ...[0, 1, 2].map((i): Thing => ({ id: 'donut', at: [(i - 1) * 0.075, y + 0.03 + max(0, sin(t * 7 + 0.5 + i * 0.4)) * 0.09, 0.42 + (i % 2 ? 0.035 : -0.03)], rot: [sin(t * 7 + i) * 0.4, 0, 0] }))],
    };
  },
  /** 機器自己在跑：湊近看看好了沒 */
  peek: (t) => ({ left: [0.13, 0.56, 0.12], right: [-0.13, 0.56, 0.12], lean: 0.26 + sin(t * 1.6) * 0.04, nod: -0.08, things: [] }),

  /** 拉花：奶壺從高處倒下來，奶泡慢慢散開 */
  milk: (t) => {
    const p = loop(t, 2.2);
    const pour = smooth(0.1, 0.25, p) * (1 - smooth(0.82, 0.95, p));
    const y = 0.83 - smooth(0.3, 0.7, p) * 0.04;
    const x = -0.1 + sin(t * 8) * 0.012 * pour;
    const spout = 0.09 - pour * 0.005;
    return {
      left: [0.13, 0.63, 0.22],
      right: [x - 0.03, y, 0.22],
      nod: 0.16,
      things: [
        { id: 'cup', at: [0.045, 0.65, 0.29], rot: [0, 0, pour * 0.2] },
        { id: 'pitcher', at: [x, y, 0.29], rot: [0, 0, -pour * 1.05] },
        ...(pour > 0.9 ? [{ id: 'milk', at: [x + spout, y - 0.035, 0.29], scale: [1, max(0.02, y - 0.035 - 0.7), 1] } as Thing] : []),
        ...(p > 0.3 ? [{ id: 'foam', at: [0.045, 0.702, 0.29], scale: smooth(0.3, 0.8, p) * 1.3 + 0.05 } as Thing] : []),
      ],
    };
  },
  /** 手沖：細口壺在濾杯上面畫圈 */
  drip: (t) => {
    const [x, z] = [cos(t * 4) * 0.022, sin(t * 4) * 0.022];
    return {
      left: [0.15, 0.62, 0.2],
      right: [-0.14 + x, 0.84, 0.23 + z],
      nod: 0.16,
      things: [
        { id: 'dripper', at: [0.06, 0.66, 0.3] },
        { id: 'kettle', at: [-0.085 + x, 0.86, 0.3 + z], rot: [0, 0, -0.3] },
        { id: 'water', at: [0.06 + x, 0.865, 0.3 + z], scale: [1, 0.15, 1] },
        ...steam(3, [0.06, 0.74, 0.3], t),
      ],
    };
  },
  /** 雪克杯：舉到肩膀旁邊用力搖 */
  shake: (t) => {
    const s = sin(t * 19);
    const at: V = [-0.13 + s * 0.02, 0.8 + s * 0.045, 0.27];
    return { left: [at[0] + 0.05, at[1] - 0.05, at[2] - 0.05], right: [at[0] - 0.03, at[1] + 0.05, at[2] - 0.05], lean: -0.03, things: [{ id: 'shaker', at, rot: [0.3, 0, 0.45 + s * 0.12] }] };
  },
  /** 抹茶：茶筅在碗裡前後刷 */
  matcha: (t) => {
    const at: V = [-0.01 + sin(t * 3) * 0.012, 0.8, 0.27 + sin(t * 21) * 0.032];
    return { left: [0.14, 0.64, 0.21], right: [at[0] - 0.02, at[1] + 0.02, at[2] - 0.03], lean: 0.07, nod: 0.16, things: [{ id: 'chawan', at: [0.02, 0.67, 0.29] }, { id: 'chasen', at }] };
  },
  /** 擠奶油：沿著蛋糕邊繞一圈，一朵一朵擠上去 */
  pipe: (t) => {
    const done = loop(t, 3.6) * 9;
    const n = Math.min(8, Math.floor(done));
    const spot = (i: number): V => [Math.sin((i / 8) * PI * 2) * 0.062, 0.7, 0.3 + Math.cos((i / 8) * PI * 2) * 0.062];
    const [x, , z] = spot(done);
    const squeeze = abs(sin(done * PI)) * 0.02;
    return {
      left: [x + 0.035, 0.79 - squeeze, z - 0.05],
      right: [x - 0.03, 0.87 - squeeze, z - 0.06],
      lean: 0.06,
      nod: 0.16,
      things: [{ id: 'stand', at: [0, 0.65, 0.3] }, { id: 'bag', at: [x, 0.77 - squeeze, z], rot: [-0.25, 0, -x * 2] }, ...Array.from({ length: n }, (_, i): Thing => ({ id: 'dollop', at: spot(i) }))],
    };
  },
  /** 篩糖粉：拍一拍篩網，糖粉像下雪 */
  dust: (t) => {
    const tap = abs(sin(t * 9)) * 0.016;
    const x = sin(t * 2.4) * 0.03;
    return {
      left: [0.075 + tap + x, 0.84, 0.25],
      right: [-0.17 + x, 0.84, 0.22],
      nod: 0.14,
      things: [{ id: 'bun', at: [0, 0.64, 0.3] }, { id: 'sieve', at: [x - tap * 0.6, 0.85, 0.3] }, ...falling('sugar', 14, [x, 0.82, 0.3], 0.16, t, 0.05)],
    };
  },
  /** 拋鍋：鬆餅飛起來翻一圈再接住 */
  flip: (t) => {
    const p = loop(t, 1.5);
    const air = max(0, sin(((p - 0.35) / 0.5) * PI)) * (p > 0.35 && p < 0.85 ? 1 : 0);
    const toss = max(0, sin(((p - 0.2) / 0.25) * PI)) * (p > 0.2 && p < 0.45 ? 1 : 0);
    const y = 0.66 + toss * 0.07;
    return {
      left: [0.12, 0.6, 0.12],
      right: [-0.06, y + 0.05, 0.2],
      lean: 0.02 - toss * 0.05,
      nod: air * -0.15 + 0.06,
      things: [{ id: 'pan', at: [-0.02, y, 0.42], rot: [toss * -0.25, 0, 0] }, { id: 'pancake', at: [-0.02, y + 0.038 + air * 0.24, 0.42], rot: [smooth(0.35, 0.85, p) * PI * 2, 0, 0] }],
    };
  },
  /** 挖冰淇淋：一球一球疊到甜筒上 */
  scoop: (t) => {
    const p = loop(t, 2.6);
    const at = (from: number) => smooth(from, from + 0.12, p) * (1 - smooth(from + 0.2, from + 0.32, p));
    const near = max(at(0.15), at(0.55));
    const x = -0.16 + near * 0.19;
    const y = 0.72 + near * 0.14 + (p > 0.5 ? near * 0.05 : 0);
    return {
      left: [0.1, 0.65, 0.23],
      right: [x - 0.02, y + 0.04, 0.24],
      nod: 0.1,
      things: [{ id: 'cone', at: [0.05, 0.7, 0.29] }, { id: 'scoop', at: [x, y, 0.29], rot: [0, 0, -near * 0.7] }, ...(p > 0.28 ? [{ id: 'scoopPink', at: [0.05, 0.765, 0.29] } as Thing] : []), ...(p > 0.68 ? [{ id: 'scoopCream', at: [0.05, 0.84, 0.29] } as Thing] : [])],
    };
  },
  /** 把端來的東西放到桌上：兩手往前伸、輕輕放下 */
  place: (t) => {
    const out = smooth(0, 0.22, t) * (1 - smooth(0.42, 0.7, t));
    return { left: [0.12, 0.6 + out * 0.06, 0.16 + out * 0.17], right: [-0.12, 0.6 + out * 0.06, 0.16 + out * 0.17], lean: 0.05 + out * 0.36, nod: 0.02 - out * 0.1, things: [] };
  },
  /** 收桌子：先把盤子疊起來，再一手抱著、一手擦桌子 */
  clear: (t) => {
    const n = Math.min(3, 1 + Math.floor(t / 0.22));
    if (t < 0.6) {
      const k = loop(t, 0.22);
      const at: V = [-0.13 + k * 0.2, 0.68 + sin(k * PI) * 0.1, 0.32];
      return { left: [0.16, 0.6, 0.24], right: [at[0] - 0.03, at[1] + 0.01, at[2] - 0.06], lean: 0.2, nod: 0.06, things: [{ id: n < 3 ? 'pile1' : 'pile2', at: [0.12, 0.62, 0.32] }, { id: 'plate', at, scale: 0.9 }] };
    }
    const [x, z] = [cos(t * 11) * 0.075, sin(t * 11) * 0.045];
    return { left: [0.2, 0.62, 0.16], right: [-0.08 + x, 0.62, 0.27 + z], lean: 0.24, nod: 0.04, things: [{ id: 'pile2', at: [0.17, 0.64, 0.25] }, { id: 'cloth', at: [-0.08 + x, 0.59, 0.32 + z] }, ...(t > 0.8 ? [{ id: 'glint', at: [-0.12, 0.6, 0.4], rot: [0, 0, t * 2], scale: abs(sin(t * 6)) * 0.5 + 0.01 } as Thing] : [])] };
  },
  /** 擦桌子：抹布畫圈 */
  wipe: (t) => {
    const [x, z] = [cos(t * 9) * 0.08, sin(t * 9) * 0.045];
    return { left: [0.13, 0.58, 0.18], right: [-0.02 + x, 0.62, 0.26 + z], lean: 0.24, nod: 0.02, things: [{ id: 'cloth', at: [-0.02 + x, 0.59, 0.31 + z] }] };
  },
  /** 拖地：打翻飲料時用 */
  mop: (t) => {
    const push = sin(t * 8);
    return { left: [0.05, 0.6, 0.23 + push * 0.04], right: [-0.04, 0.73, 0.18 + push * 0.03], lean: 0.12 + push * 0.04, nod: 0.08, things: [{ id: 'mop', at: [0, 0.68, 0.21 + push * 0.035], rot: [-0.48 - push * 0.12, sin(t * 4) * 0.2, 0] }] };
  },
  /** 修電箱：扳手轉一轉，冒小火花 */
  fix: (t) => {
    const turn = sin(t * 8);
    return { left: [0.12, 0.74, 0.22], right: [-0.04, 0.78, 0.24], lean: 0.08, things: [{ id: 'wrench', at: [-0.04, 0.8, 0.29], rot: [0.5, 0, turn * 0.6] }, { id: 'spark', at: [0.02 + sin(t * 23) * 0.06, 1.0 + cos(t * 17) * 0.04, 0.42], scale: max(0.02, sin(t * 15)) }] };
  },
  /** 整理貨架：羽毛撢子刷刷刷 */
  tidy: (t) => {
    const s = sin(t * 10);
    return { left: [0.13, 0.56, 0.1], right: [-0.08 + s * 0.07, 0.82, 0.22], lean: 0.04, things: [{ id: 'duster', at: [-0.08 + s * 0.07, 0.84, 0.25], rot: [0.75, 0, -s * 0.5] }] };
  },
  /** 擦亮杯子：布在杯子裡轉幾圈，再舉起來對著光看一看 */
  polish: (t) => {
    const p = t % 3.6;
    const up = smooth(2.1, 2.5, p) * (1 - smooth(3.1, 3.5, p));
    const rub = (1 - up) * 0.022;
    const [x, z] = [cos(t * 8) * rub, sin(t * 8) * rub];
    const cup: V = [0.05, 0.7 + up * 0.2, 0.26];
    return {
      left: [0.09, 0.67 + up * 0.2, 0.23],
      right: [-0.03 + x - up * 0.08, 0.74 - up * 0.08, 0.25 + z],
      nod: 0.12 - up * 0.3,
      roll: up * 0.08,
      things: [{ id: 'mug', at: cup, rot: [0, 0, up * 0.35] }, { id: 'cloth', at: [cup[0] + x - up * 0.1, 0.775 - up * 0.13, 0.27 + z], rot: [x * 4, t * 2, z * 4], scale: 0.62 }, ...(up > 0.9 ? [{ id: 'spark', at: [0.1, 1.0, 0.29], scale: 0.6 + sin(t * 16) * 0.3 } as Thing] : [])],
    };
  },
  /** 把玻璃櫃裡的蛋糕一塊一塊排整齊，退後看一眼 */
  arrange: (t) => {
    const p = t % 1.8;
    const side = Math.floor(t / 1.8) % 2 ? 1 : -1;
    const reach = smooth(0.1, 0.55, p) * (1 - smooth(1.1, 1.5, p));
    const nudge = p > 0.55 && p < 1.1 ? sin((p - 0.55) * 22) * 0.012 : 0;
    const at: V = [side * (0.05 + reach * 0.05) + nudge, 0.66 + sin(reach * PI) * 0.05, 0.2 + reach * 0.1];
    const other: V = [side * -0.12, 0.62, 0.17];
    return { left: side > 0 ? at : other, right: side > 0 ? other : at, lean: reach * 0.16, nod: 0.12, roll: (1 - reach) * side * 0.09, things: [{ id: 'cake', at: [at[0], at[1] + 0.02, at[2] + 0.05], scale: max(0.02, 1 - smooth(1.0, 1.15, p)) * smooth(0, 0.12, p) }] };
  },
  /** 兩手撐著檯面，靠著聊天 */
  lounge: (t) => ({ left: [0.15, 0.6, 0.24], right: [-0.13, 0.6, 0.25], lean: 0.2 + sin(t * 1.1) * 0.02, tilt: sin(t * 0.7) * 0.05, roll: 0.06, things: [] }),
  /** 站起來拍拍衣服，把裙襬和衣角拉好 */
  dustOff: (t) => {
    const pat = abs(sin(max(0, t) * 11));
    const down = smooth(0.25, 0.55, t) * 0.12;
    return { left: [0.12, 0.62 - down - pat * 0.03, 0.12 + pat * 0.05], right: [-0.12, 0.62 - down - (1 - pat) * 0.03, 0.12 + (1 - pat) * 0.05], lean: 0.16, nod: 0.3 * (1 - smooth(0.5, 0.75, t)), things: [] };
  },
  /** 記下客人點的餐 */
  note: (t) => ({
    left: [0.1, 0.68, 0.21],
    right: [-0.02 + sin(t * 13) * 0.022, 0.75, 0.22],
    nod: 0.14 - smooth(0.5, 0.8, t) * 0.14,
    things: [{ id: 'pad', at: [0.06, 0.66, 0.27], rot: [0.75, 0, 0.08] }, { id: 'pen', at: [-0.005 + sin(t * 13) * 0.022, 0.76, 0.26], rot: [0.35, 0, -0.45] }],
  }),
} satisfies Record<string, (t: number) => Frame>;

export type ChoreId = keyof typeof CHORES;
export const CHORE_IDS = Object.keys(CHORES) as ChoreId[];
/** 這個動作做到第 t 秒時，手和工具在哪裡 */
export const choreFrame = (id: ChoreId, t: number): Frame => CHORES[id](t);

/** 客人在貨架前面：伸手拿下來、轉過來看一看、再抱到胸前。總共約 2.2 秒 */
export function browseFrame(t: number, goods: GoodsId): Frame {
  const id = `goods:${goods}` as const;
  const grab = smooth(0.1, 0.42, t);
  const back = smooth(0.5, 0.85, t);
  const hug = smooth(1.75, 2.05, t);
  const at: V = [-0.06 + back * 0.05, 0.66 + grab * 0.16 - back * 0.1 - hug * 0.03, 0.26 + grab * 0.12 - back * 0.07 - hug * 0.02];
  const turn = back * (1 - hug) * sin((t - 0.85) * 3.4) * 1.3;
  return {
    left: back > 0.02 ? [0.08, at[1] - 0.06 * (1 - hug), at[2] - 0.03] : [0.13, 0.55, 0.1],
    right: [at[0] - 0.07 * back, at[1] + 0.02, at[2] - 0.05],
    lean: grab * (1 - back) * 0.16,
    nod: back * (1 - hug) * 0.2,
    roll: back * (1 - hug) * sin((t - 0.85) * 2.2) * 0.16,
    things: t > 0.4 ? [{ id, at: [at[0], at[1] - 0.08, at[2] + 0.04], rot: [0, turn, 0], scale: 0.95 }] : [],
  };
}

/** 客人拿手機拍照：舉起來、對一下、閃兩次，再放下；坐著也可以做 */
export const SNAP_FLASHES = [1.1, 2] as const;
export function snapFrame(t: number, seconds: number): Frame {
  const up = smooth(0, 0.35, t) * (1 - smooth(seconds - 0.35, seconds, t));
  const y = 0.6 + up * 0.14;
  const things: Thing[] = [{ id: 'phone', at: [0, y + 0.04, 0.35], rot: [-0.3 * up, 0, sin(t * 2.2) * 0.05], scale: 1.35 }];
  for (const at of SNAP_FLASHES) {
    const k = (t - at) / 0.22;
    if (k > 0 && k < 1) things.push({ id: 'glint', at: [0.03, y + 0.1, 0.4], rot: [0, 0, 0.5], scale: Math.sin(k * PI) * 1.3 + 0.01 });
  }
  return { left: [0.075, y, 0.32], right: [-0.075, y, 0.32], things };
}

/** 開始用機器的動作 */
const START: Record<MachineId, ChoreId> = { roaster: 'beans', grinder: 'crank', kettle: 'tea', pot: 'stir', mixer: 'whisk', oven: 'ovenIn', steamer: 'steamer', fryer: 'fry' };
/** 機器在跑、人還站在前面時：手動的繼續做，自動的湊近看 */
const DURING: Record<MachineId, ChoreId> = { roaster: 'peek', grinder: 'crank', kettle: 'peek', pot: 'stir', mixer: 'whisk', oven: 'peek', steamer: 'peek', fryer: 'fry' };
export const startChore = (machine: MachineId): ChoreId => START[machine];
/** 在機器和吧台旁邊做事時側著身子（0 是面向鏡頭），才看得到手上在忙什麼 */
export const SIDE_ANGLE = 1.3;
/** 站在機器左邊一點 */
export const SIDE_STEP = -0.55;
export const watchChore = (machine: MachineId): ChoreId => DURING[machine];

/** 把做好的拿出來：烤箱端出烤盤、蒸爐端出布丁，其他的收進罐子裡 */
export function collectChore(machine: MachineId, recipe: number): ChoreId {
  const { makes } = MACHINES[machine].recipes[recipe]!;
  return makes === 'cookies' || makes === 'sponge' || makes === 'croissants' || makes === 'pies' || makes === 'puddings' ? makes : START[machine];
}

const PIPED: readonly ItemId[] = ['cake', 'cupcake', 'tiramisu', 'macaron', 'fruitTart', 'starMousse', 'puffTower'];
/** 在吧台做這道餐點的動作 */
export function counterChore(item: ItemId): ChoreId {
  const needs = NEEDS[item];
  if (MENU[item].station === 'drink') return needs.matcha ? 'matcha' : needs.ground ? (needs.milk ? 'milk' : 'drip') : 'shake';
  if (needs.iceCream) return 'scoop';
  if (PIPED.includes(item)) return 'pipe';
  return needs.batter ? 'flip' : 'dust';
}
