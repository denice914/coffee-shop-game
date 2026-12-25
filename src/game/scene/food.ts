import * as THREE from 'three';
import type { CupId } from '../brand.ts';
import { MENU, type ItemId } from '../menu.ts';
import type { Tier, Tiers } from '../tiers.ts';
import type { WareId } from '../ware.ts';
import { cupBadge } from './brand.ts';
import { FANCY, type Badge } from './food-fancy.ts';
import { LEARNED } from './food-learned.ts';
import { solidMaterial, type Eaten } from './finish.ts';
import { Shape, finely, glaze } from './shape.ts';
import type { Steaming } from './wisps.ts';
import { CUP_TOP, badgeSpot, currentWare, onMat, setWare, wareCup, warePlate, wareTray, wareDirty } from './ware.ts';

const plate = (): Shape => warePlate();
const cup = (color: string, drink: string): Shape => wareCup(color, drink);
/** 用餐具組的杯子來裝；白瓷組每種飲料有自己的杯子 */
const isClassic = (): boolean => currentWare() === 'classic';

function strawberry(shape: Shape, x: number, y: number, z: number, size = 1): Shape {
  // 上寬下尖，一粒一粒的籽，頂著星星形的葉子
  const s = new Shape().ball(0.045, 0.04, 0.045, '#ff2d4f', { at: [0, 0.012, 0] }, 16).tube(0.0435, 0.012, 0.05, '#ff2d4f', { at: [0, -0.05, 0] }, 16).ball(0.0128, 0.012, 0.0128, '#ff2d4f', { at: [0, -0.049, 0] }, 9);
  for (let i = 0; i < 14; i++) {
    const [a, k] = [i * 2.4, i / 13];
    const r = 0.0455 - k * 0.021;
    s.ball(0.0032, 0.005, 0.002, '#ffd98a', { at: [Math.sin(a) * r, 0.017 - k * 0.047, Math.cos(a) * r], rot: [0.25, a, 0] }, 5);
  }
  for (let i = 0; i < 6; i++) s.ball(0.009, 0.004, 0.021, '#3fae4a', { at: [Math.sin(i * 1.047) * 0.02, 0.05, Math.cos(i * 1.047) * 0.02], rot: [0.35, i * 1.047, 0] }, 7);
  s.tube(0.003, 0.004, 0.018, '#6fae4a', { at: [0, 0.05, 0], rot: [0, 0, 0.3] }, 6);
  return shape.put(s, { at: [x, y, z], scale: [size, size, size] });
}

/** 透明杯裝飲料：杯身顏色由下往上，各層一樣高 */
function glass(layers: string[], straw: string): Shape {
  const s = new Shape();
  const h = 0.25 / layers.length;
  const radius = (y: number) => 0.085 + (y / 0.25) * 0.035;
  layers.forEach((color, i) => s.tube(radius((i + 1) * h), radius(i * h), h, color, { at: [0, i * h, 0] }).mark(2));
  return s.tube(0.128, 0.128, 0.018, '#ffffff', { at: [0, 0.25, 0] }).tube(0.014, 0.014, 0.2, straw, { at: [0.03, 0.25, 0], rot: [0, 0, -0.2] }, 8).mark(0, 2);
}

/** 水果切片，立在杯緣 */
const slice = (s: Shape, skin: string, inside: string, x = -0.11, y = 0.27): Shape =>
  s
    .tube(0.072, 0.072, 0.022, skin, { at: [x, y, 0.02], rot: [Math.PI / 2, 0, 0.3] })
    .tube(0.056, 0.056, 0.026, inside, { at: [x, y, 0.018], rot: [Math.PI / 2, 0, 0.3] })
    .mark(0, 2);

/** 拉花愛心 */
const heart = (s: Shape, y: number): Shape =>
  s.ball(0.028, 0.006, 0.03, '#fffaf0', { at: [-0.018, y, -0.01], rot: [0, 0.6, 0] }, 14).ball(0.028, 0.006, 0.03, '#fffaf0', { at: [0.018, y, -0.01], rot: [0, -0.6, 0] }, 14).tube(0.001, 0.03, 0.008, '#fffaf0', { at: [0, y - 0.003, 0.022], rot: [Math.PI, 0, 0] }, 3);
/** 掉在盤子上的碎屑 */
function crumbs(s: Shape, count: number, r: number, color: string): Shape {
  for (let i = 0; i < count; i++) s.ball(0.006 + (i % 3) * 0.002, 0.005, 0.006, color, { at: [Math.cos(i * 2.4 + 0.7) * (r - (i % 3) * 0.012), 0.029, Math.sin(i * 2.4 + 0.7) * (r - (i % 3) * 0.012)], rot: [0, i, 0] }, 5);
  return s;
}

/** 從上緣流下來、長短不一的醬；r 是上面和下面的半徑 */
function drips(s: Shape, y: number, [top, bottom]: readonly [number, number], color: string, count: number, longest: number): Shape {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.2;
    const long = longest * [1, 0.45, 0.75, 0.3, 0.9, 0.55][i % 6]!;
    const r = top + (bottom - top) * 0.4;
    s.ball(0.017, long * 0.5 + 0.008, 0.011, color, { at: [Math.sin(a) * r, y - long * 0.42, Math.cos(a) * r], rot: [-0.24 * Math.cos(a), 0, 0.24 * Math.sin(a)] }, 9);
  }
  return s;
}

/** 用星形花嘴擠的一朵鮮奶油 */
function rosette(s: Shape, x: number, y: number, z: number, size: number, color = '#ffffff'): Shape {
  for (let layer = 0; layer < 3; layer++) {
    const [r, h] = [size * (1 - layer * 0.3), size * 0.42];
    s.ball(r * 0.86, h * 0.62, r * 0.86, color, { at: [x, y + h * (0.45 + layer * 0.85), z] }, 10);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + layer * 0.45;
      s.ball(r * 0.36, h * 0.6, r * 0.36, color, { at: [x + Math.cos(a) * r * 0.68, y + h * (0.45 + layer * 0.85), z + Math.sin(a) * r * 0.68] }, 6);
    }
  }
  return s.tube(0.001, size * 0.24, size * 0.4, color, { at: [x, y + size * 1.2, z] }, 7);
}

/** 沒升級時，用熱飲杯子裝的飲料；其他飲料有自己的玻璃杯 */
const HOT: readonly ItemId[] = ['americano', 'matcha', 'latte', 'cappuccino', 'mocha'];

/** 剛出爐，前半分鐘還熱熱的 */
const WARM: readonly ItemId[] = ['pancake', 'waffle', 'pie', 'croissant'];
/** 有多軟：碰一下會抖多少 */
const SOFT: Partial<Record<ItemId, number>> = { pudding: 1, starMousse: 0.75, pancake: 0.7, tiramisu: 0.45, cake: 0.42, cupcake: 0.38, iceCream: 0.35, puffTower: 0.3, waffle: 0.22, fruitTart: 0.15 };

const MODELS: Record<ItemId, () => Shape> = {
  ...LEARNED,
  // 紅杯子，咖啡表面一圈金黃色的油脂，浮著幾顆小泡泡
  americano: () => {
    const s = cup('#ff5d73', '#4a2210');
    const y = isClassic() ? 0.198 : CUP_TOP - 0.001;
    s.ring(0.092, 0.0085, '#c98242', { at: [0, y - 0.003, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.45] });
    for (const [a, r, size] of [[0.5, 0.07, 0.009], [0.9, 0.055, 0.006], [2.6, 0.074, 0.007], [3.9, 0.06, 0.009], [4.3, 0.077, 0.006]] as const) s.ball(size, size * 0.5, size, '#e0a868', { at: [Math.cos(a) * r, y, Math.sin(a) * r] }, 7);
    return s;
  },
  // 抹茶拿鐵：奶泡拉出一片葉子
  matcha: () => {
    const s = cup('#fff6e0', '#8fd14f');
    const y = isClassic() ? 0.198 : CUP_TOP + 0.001;
    for (let i = 0; i < 4; i++) for (const side of [-1, 1]) s.ball(0.034 - i * 0.005, 0.005, 0.0105, '#f8ffe9', { at: [side * (0.024 - i * 0.003), y, 0.045 - i * 0.028], rot: [0, side * 0.65, 0] }, 9);
    return s.box(0.007, 0.007, 0.13, '#f8ffe9', { at: [0, y - 0.002, 0] }, 0).ball(0.016, 0.005, 0.02, '#f8ffe9', { at: [0, y, -0.068] }, 9);
  },
  fruitTea: () => {
    const s = new Shape()
      .tube(0.115, 0.08, 0.14, '#ff5a36')
      .tube(0.125, 0.115, 0.12, '#ffb52e', { at: [0, 0.14, 0] })
      .mark(2, 2)
      .tube(0.135, 0.135, 0.02, '#ffffff', { at: [0, 0.26, 0] })
      .tube(0.014, 0.014, 0.2, '#29b6f6', { at: [0.03, 0.26, 0], rot: [0, 0, -0.2] }, 8)
      .tube(0.07, 0.07, 0.02, '#ff9800', { at: [-0.11, 0.25, 0.03], rot: [Math.PI / 2, 0, 0.3] })
      .mark(0, 3);
    return s;
  },
  // 三片手工餅乾：邊緣烤得比較深、一塊塊凸出來的巧克力，盤子上掉了碎屑
  cookie: () => {
    const s = plate();
    for (const [n, [x, y, z]] of ([[-0.06, 0.028, 0.035], [0.072, 0.032, 0.02], [0, 0.066, -0.02]] as const).entries()) {
      const one = new Shape().tube(0.08, 0.088, 0.026, '#d98a3a').ball(0.08, 0.018, 0.08, '#eeb05c', { at: [0, 0.026, 0] }, 16);
      for (let i = 0; i < 7; i++) {
        const [a, r] = [i * 2.4 + n, 0.018 + (i / 7) * 0.05];
        one.box(0.021, 0.014, 0.019, i % 3 ? '#4a2412' : '#6b3a1e', { at: [Math.cos(a) * r, 0.036 - r * 0.12, Math.sin(a) * r], rot: [0.15, a * 1.7, 0.1] }, 0);
      }
      s.put(one, { at: [x, y, z], rot: [n === 2 ? 0.07 : 0, n * 2, n === 1 ? -0.05 : 0.04] });
    }
    return crumbs(s, 9, 0.15, '#d98a3a');
  },
  // 焦糖布丁：焦糖從上面流下來，擠一朵鮮奶油
  pudding: () => {
    const s = plate().tube(0.09, 0.125, 0.125, '#ffcf45', { at: [0, 0.03, 0] }).tube(0.081, 0.093, 0.016, '#a8480f', { at: [0, 0.152, 0] }).ball(0.093, 0.014, 0.093, '#a8480f', { at: [0, 0.155, 0] });
    drips(s, 0.15, [0.09, 0.105], '#a8480f', 9, 0.075);
    s.ring(0.136, 0.012, '#b9561a', { at: [0, 0.028, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.5] });
    rosette(s, 0, 0.165, 0, 0.05);
    return strawberry(s, 0, 0.238, 0, 0.7);
  },
  // 草莓蛋糕：蛋糕、鮮奶油和切片草莓一層一層疊，上面擠奶油花
  cake: () => {
    const s = plate();
    for (const y of [0.028, 0.111]) s.box(0.17, 0.052, 0.22, '#f7c765', { at: [0, y, 0] }, 0.012).box(0.172, 0.006, 0.222, '#e0a044', { at: [0, y + 0.046, 0] }, 0);
    s.box(0.174, 0.03, 0.224, '#ffffff', { at: [0, 0.081, 0] }, 0.012);
    for (const z of [-0.075, -0.025, 0.025, 0.075]) for (const side of [-1, 1]) s.ball(0.006, 0.014, 0.02, '#ff3f5e', { at: [side * 0.086, 0.096, z] }, 9).ball(0.003, 0.007, 0.009, '#ffc2cc', { at: [side * 0.091, 0.095, z] }, 7);
    for (const x of [-0.05, 0, 0.05]) s.ball(0.02, 0.014, 0.006, '#ff3f5e', { at: [x, 0.096, 0.111] }, 9).ball(0.009, 0.007, 0.003, '#ffc2cc', { at: [x, 0.095, 0.1165] }, 7);
    s.box(0.186, 0.034, 0.236, '#ffffff', { at: [0, 0.163, 0] }, 0.016);
    for (const [x, z] of [[-0.058, -0.085], [0, -0.085], [0.058, -0.085]] as const) rosette(s, x, 0.195, z, 0.027);
    for (const [x, z, a] of [[-0.05, 0.08, 0.4], [0.055, 0.07, 1.9], [-0.055, 0.0, 2.6]] as const) s.box(0.016, 0.004, 0.007, '#ff8fb0', { at: [x, 0.196, z], rot: [0, a, 0] }, 0);
    return strawberry(s, 0, 0.237, 0.03, 1.2);
  },
  latte: () => {
    // 高的玻璃杯，咖啡和牛奶分層，上面一顆拉花愛心
    if (!isClassic()) return heart(cup('', '#e8c9a0'), CUP_TOP + 0.003);
    const s = new Shape()
      .tube(0.1, 0.09, 0.11, '#f3e3cc')
      .tube(0.105, 0.1, 0.06, '#c99a6e', { at: [0, 0.11, 0] })
      .tube(0.108, 0.105, 0.06, '#7a4a2a', { at: [0, 0.17, 0] })
      .mark(2, 3)
      .tube(0.11, 0.11, 0.012, '#fff6e8', { at: [0, 0.23, 0] })
      .ring(0.055, 0.016, '#dff3ff', { at: [0.12, 0.13, 0] })
      .mark(0);
    return s.ball(0.028, 0.006, 0.03, '#c98a52', { at: [-0.018, 0.243, -0.01], rot: [0, 0.6, 0] }, 14).ball(0.028, 0.006, 0.03, '#c98a52', { at: [0.018, 0.243, -0.01], rot: [0, -0.6, 0] }, 14).tube(0.001, 0.03, 0.008, '#c98a52', { at: [0, 0.239, 0.022], rot: [Math.PI, 0, 0] }, 3);
  },
  cappuccino: () => {
    // 矮胖的杯子配碟子，奶泡堆成圓頂，撒可可粉
    const s = isClassic()
      ? new Shape()
          .tube(0.21, 0.16, 0.022, '#7fd3c8')
          .tube(0.15, 0.09, 0.12, '#7fd3c8', { at: [0, 0.022, 0] })
          .ring(0.045, 0.016, '#7fd3c8', { at: [0.16, 0.09, 0] })
          .ware()
          .tube(0.132, 0.132, 0.004, '#8a5633', { at: [0, 0.139, 0] })
          .mark(3)
          .ball(0.14, 0.07, 0.14, '#fffaf0', { at: [0, 0.14, 0] })
      : cup('', '#fffaf0').ball(0.105, 0.07, 0.105, '#fffaf0', { at: [0, CUP_TOP - 0.005, 0] });
    const top = isClassic() ? 0.205 : 0.252;
    for (let i = 0; i < 9; i++) s.ball(0.012, 0.006, 0.012, '#7a4024', { at: [Math.cos(i * 2.3) * 0.06 * (i % 3 ? 1 : 0.4), top - (i % 3) * 0.004, Math.sin(i * 2.3) * 0.06 * (i % 3 ? 1 : 0.4)] }, 6);
    return s;
  },
  mocha: () => {
    // 粗馬克杯，鮮奶油擠成三層，淋巧克力醬、插一片巧克力
    const s = (isClassic() ? new Shape().tube(0.12, 0.11, 0.2, '#8a4b2a').ring(0.06, 0.022, '#8a4b2a', { at: [0.13, 0.1, 0] }).ware().tube(0.105, 0.105, 0.006, '#4a2412', { at: [0, 0.2, 0] }).mark(3) : cup('', '#4a2412'))
      .ball(0.1, 0.045, 0.1, '#ffffff', { at: [0, 0.225, 0] }, 12)
      .ball(0.07, 0.04, 0.07, '#ffffff', { at: [0, 0.27, 0] }, 12)
      .ball(0.035, 0.035, 0.035, '#ffffff', { at: [0, 0.31, 0] }, 10)
      .ring(0.075, 0.01, '#5a2a14', { at: [0, 0.255, 0], rot: [Math.PI / 2, 0, 0] })
      .box(0.06, 0.08, 0.012, '#4a2412', { at: [0.03, 0.27, 0.02], rot: [0.2, 0.4, -0.3] }, 0.005);
    return s;
  },
  macchiato: () => {
    // 透明高杯，下面牛奶上面咖啡，頂端焦糖格紋
    const s = glass(['#f8f0e2', '#eedcc0', '#a8683a'], '#ff9f2d');
    for (const d of [-0.05, 0, 0.05]) s.box(0.012, 0.01, 0.2, '#e8902a', { at: [d, 0.255, 0] }, 0).box(0.2, 0.01, 0.012, '#f0a23a', { at: [0, 0.262, d] }, 0);
    return s;
  },
  bubbleTea: () => {
    const s = glass(['#b87a4b', '#d9a577', '#e9c39c'], '#ff6f91');
    for (let i = 0; i < 12; i++) s.ball(0.02, 0.02, 0.02, '#2d1710', { at: [Math.cos(i * 2.4) * 0.083, 0.025 + (i % 3) * 0.028, Math.sin(i * 2.4) * 0.083] }, 7).mark(2);
    return s;
  },
  lemonade: () => {
    const s = slice(glass(['#fff27a', '#fff8b8', '#e4fbff'], '#3fbf8f'), '#ffd91f', '#fff6a0');
    for (const [x, y, z] of [[0.05, 0.1, 0.085], [-0.04, 0.16, 0.1], [0.01, 0.05, 0.088]] as const) s.ball(0.013, 0.013, 0.013, '#ffffff', { at: [x, y, z] }, 6).mark(2);
    return s;
  },
  berryShake: () => {
    const s = glass(['#ff5c85', '#ff8fae', '#ffc4d4'], '#ffffff').ball(0.1, 0.06, 0.1, '#ffffff', { at: [0, 0.28, 0] }, 10);
    return strawberry(s, -0.02, 0.35, 0.02, 0.95);
  },
  // 甜甜圈：糖霜往下流成波浪邊，彩色糖粒
  donut: () => {
    const s = plate().ring(0.085, 0.05, '#e2a45a', { at: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0] }).ring(0.085, 0.0475, '#ff7fa8', { at: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      s.ball(0.02, 0.016 + (i % 3) * 0.005, 0.014, '#ff7fa8', { at: [Math.sin(a) * 0.128, 0.072 - (i % 3) * 0.004, Math.cos(a) * 0.128], rot: [0, a, 0] }, 9);
    }
    for (let i = 0; i < 18; i++) {
      const [a, r] = [i * 2.4, 0.085 + Math.sin(i * 4.1) * 0.024];
      s.tube(0.0045, 0.0045, 0.022, ['#ffffff', '#ffe14d', '#5fd3ff', '#8be36a', '#b98cff'][i % 5]!, { at: [Math.cos(a) * r, 0.126 - Math.abs(r - 0.085) * 0.35, Math.sin(a) * r], rot: [Math.PI / 2, 0, i * 1.3] }, 6);
    }
    return s;
  },
  // 可頌：一圈一圈捲起來的彎月，邊緣烤得焦香，撒一點杏仁片
  croissant: () => {
    const s = plate();
    for (let i = -4; i <= 4; i++) {
      const k = Math.abs(i) / 4;
      const size = 0.071 - k ** 1.3 * 0.044;
      const at: [number, number, number] = [i * 0.034, 0.028 + size * 0.9, k ** 1.7 * 0.085 - 0.035];
      s.ball(0.03, size * 0.94, size, i % 2 ? '#e59d45' : '#f0b058', { at, rot: [0, -i * 0.21, 0] }, 14);
      if (i > -4) s.ring(size * 0.885, 0.0075, '#c47a2a', { at: [at[0] - 0.017, at[1], at[2] - Math.sign(i - 0.5) * 0.004], rot: [0, Math.PI / 2 - (i - 0.5) * 0.21, 0] });
    }
    for (const [x, z, a] of [[-0.03, -0.02, 0.4], [0.02, 0.0, 1.7], [0.055, -0.01, 2.5], [-0.075, 0.01, 1.1]] as const) s.ball(0.013, 0.003, 0.008, '#fff0cf', { at: [x, 0.158 - Math.abs(x) * 0.33, z], rot: [0.2, a, -x * 3] }, 8);
    return crumbs(s, 8, 0.15, '#c97a2a');
  },
  // 杯子蛋糕：摺邊的紙杯，奶油擠成螺旋往上，撒糖珠
  cupcake: () => {
    const s = new Shape().tube(0.118, 0.084, 0.11, '#57c7e8');
    for (let i = 0; i < 20; i++) s.box(0.012, 0.112, 0.01, i % 2 ? '#ffffff' : '#8fdcf2', { at: [Math.cos(i * 0.314) * 0.103, 0, Math.sin(i * 0.314) * 0.103], rot: [0, -i * 0.314, 0] }, 0);
    s.ware().ball(0.125, 0.045, 0.125, '#e9a552', { at: [0, 0.112, 0] });
    // 螺旋：一球一球往上收
    const turns = 34;
    for (let i = 0; i < turns; i++) {
      const [k, a] = [i / turns, i * 0.62];
      const [r, size] = [0.098 * (1 - k) ** 0.8, 0.042 - k * 0.019];
      s.ball(size, size * 0.86, size, i % 2 ? '#ffb3cf' : '#ffc4da', { at: [Math.cos(a) * r, 0.142 + k * 0.128, Math.sin(a) * r] }, 9);
    }
    for (let i = 0; i < 12; i++) s.ball(0.0065, 0.0065, 0.0065, ['#ffffff', '#ffe14d', '#7fd3ff'][i % 3]!, { at: [Math.cos(i * 2.1) * (0.115 - (i % 4) * 0.022), 0.172 + (i % 4) * 0.03, Math.sin(i * 2.1) * (0.115 - (i % 4) * 0.022)] }, 6);
    return s.ball(0.03, 0.03, 0.03, '#e8213f', { at: [0, 0.292, 0] }, 12).tube(0.003, 0.004, 0.045, '#4f9b3a', { at: [0, 0.315, 0], rot: [0, 0, -0.35] }, 6);
  },
  // 冰淇淋聖代：三球冰淇淋下緣有一圈融化的裙邊，淋巧克力醬，插一片餅乾
  iceCream: () => {
    const s = new Shape().tube(0.1, 0.07, 0.02, '#bfe9ff').tube(0.022, 0.03, 0.06, '#bfe9ff', { at: [0, 0.02, 0] }, 10).tube(0.15, 0.06, 0.08, '#d6f2ff', { at: [0, 0.08, 0] }).ring(0.15, 0.007, '#ffffff', { at: [0, 0.16, 0], rot: [Math.PI / 2, 0, 0] }).ware();
    for (const [x, y, z, color] of [[-0.065, 0.19, 0.02, '#ff9fc0'], [0.065, 0.19, 0.02, '#fff3cf'], [0, 0.255, -0.01, '#8a5233']] as const) {
      s.ball(0.072, 0.07, 0.072, color, { at: [x, y, z] }, 16);
      for (let i = 0; i < 9; i++) s.ball(0.02, 0.013, 0.02, color, { at: [x + Math.cos(i * 0.7) * 0.063, y - 0.036 + (i % 2) * 0.007, z + Math.sin(i * 0.7) * 0.063] }, 7);
    }
    s.ball(0.05, 0.022, 0.05, '#3f1d0e', { at: [0, 0.309, -0.01] }, 12);
    for (let i = 0; i < 6; i++) s.ball(0.012, 0.024 + (i % 2) * 0.012, 0.009, '#3f1d0e', { at: [Math.sin(i * 1.05) * 0.058, 0.288 - (i % 2) * 0.008, Math.cos(i * 1.05) * 0.058 - 0.01], rot: [0, i * 1.05, 0] }, 8);
    s.box(0.018, 0.15, 0.04, '#e8a04c', { at: [0.075, 0.22, -0.05], rot: [0, 0, -0.35] }, 0.004);
    for (let i = 0; i < 4; i++) s.box(0.021, 0.006, 0.042, '#c47a2c', { at: [0.087 + i * 0.0125, 0.252 + i * 0.034, -0.05], rot: [0, 0, -0.35] }, 0);
    return s.ball(0.028, 0.028, 0.028, '#ff2d4f', { at: [0, 0.345, -0.005] }, 12).tube(0.003, 0.004, 0.045, '#4f9b3a', { at: [0, 0.368, -0.005], rot: [0, 0, 0.4] }, 6);
  },
  // 蘋果派：捏成一折一折的派皮邊，格子下面看得到果醬
  pie: () => {
    const s = plate().tube(0.15, 0.12, 0.06, '#d98f45', { at: [0, 0.03, 0] }).tube(0.137, 0.137, 0.01, '#c8480f', { at: [0, 0.084, 0] });
    for (let i = 0; i < 7; i++) s.ball(0.024, 0.012, 0.017, '#ffb23d', { at: [Math.cos(i * 2.4) * (0.03 + i * 0.012), 0.094, Math.sin(i * 2.4) * (0.03 + i * 0.012)], rot: [0, i, 0] }, 8);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      s.ball(0.021, 0.0165, 0.0135, i % 2 ? '#f0b062' : '#e09c48', { at: [Math.cos(a) * 0.143, 0.094, Math.sin(a) * 0.143], rot: [0, -a + 0.55, 0] }, 8);
    }
    for (const d of [-0.084, -0.028, 0.028, 0.084]) {
      const long = 2 * Math.sqrt(0.139 ** 2 - d * d);
      s.box(0.03, 0.012, long, '#f0b565', { at: [d, 0.099, 0] }, 0.005).box(long, 0.012, 0.03, '#e8a552', { at: [0, 0.106, d] }, 0.005);
    }
    for (let i = 0; i < 9; i++) s.ball(0.004, 0.003, 0.004, '#fff6df', { at: [Math.cos(i * 2.4) * (0.02 + i * 0.012), 0.12, Math.sin(i * 2.4) * (0.02 + i * 0.012)] }, 5);
    return s;
  },
  // 格子鬆餅：兩片疊著，蜂蜜流進格子裡，奶油、藍莓和草莓
  waffle: () => {
    const s = plate();
    for (const [n, y] of [0.028, 0.074].entries()) {
      const one = new Shape().box(0.24, 0.026, 0.24, '#d08433', {}, 0.012);
      for (const d of [-0.105, -0.063, -0.021, 0.021, 0.063, 0.105]) one.box(0.014, 0.022, 0.24, '#f0b35a', { at: [d, 0.02, 0] }, 0.005).box(0.24, 0.022, 0.014, '#e9a84c', { at: [0, 0.02, d] }, 0.005);
      s.put(one, { at: [n * 0.012, y, 0], rot: [0, n * 0.22, 0] });
    }
    s.ball(0.062, 0.006, 0.07, '#c96a14', { at: [-0.03, 0.115, 0.045] }, 12).ball(0.016, 0.034, 0.008, '#c96a14', { at: [-0.04, 0.09, 0.13] }, 8);
    s.ball(0.066, 0.034, 0.066, '#ffffff', { at: [0.02, 0.126, -0.025] }, 14);
    rosette(s, 0.02, 0.146, -0.025, 0.045);
    for (const [x, z] of [[-0.075, 0.055], [-0.095, 0.01], [-0.055, 0.09]] as const) s.ball(0.021, 0.02, 0.021, '#3f56d9', { at: [x, 0.13, z] }, 11).ball(0.009, 0.004, 0.009, '#27358f', { at: [x, 0.149, z] }, 6);
    return strawberry(s, 0.02, 0.216, -0.025, 0.8);
  },
  // 舒芙蕾鬆餅：三片胖胖的，側邊鬆軟、表面烤成金黃，糖漿往下流，奶油正在融化
  pancake: () => {
    const s = plate();
    for (let i = 0; i < 3; i++) {
      const [x, y] = [i % 2 ? 0.014 : -0.01, 0.028 + i * 0.056];
      s.ball(0.131, 0.029, 0.131, '#ffe3a3', { at: [x, y + 0.026, 0] }, 20).tube(0.115, 0.126, 0.013, '#d9923f', { at: [x, y + 0.042, 0] }).ball(0.115, 0.009, 0.115, '#e0a04c', { at: [x, y + 0.054, 0] }, 18);
    }
    s.ball(0.088, 0.01, 0.08, '#a9500f', { at: [0.005, 0.205, 0.008] }, 14);
    for (const [a, long] of [[0.35, 0.052], [1.05, 0.034], [-0.5, 0.04], [2.6, 0.03]] as const) s.ball(0.019, long, 0.013, '#a9500f', { at: [Math.sin(a) * 0.116 + 0.004, 0.196 - long * 0.72, Math.cos(a) * 0.116], rot: [0.1, a, 0] }, 9).ball(0.05, 0.008, 0.022, '#a9500f', { at: [Math.sin(a) * 0.084, 0.201, Math.cos(a) * 0.084], rot: [0, a + Math.PI / 2, 0] }, 9);
    return s.ball(0.045, 0.007, 0.04, '#ffe98c', { at: [0, 0.214, 0] }, 12).box(0.05, 0.026, 0.05, '#fff2ae', { at: [0, 0.213, 0], rot: [0, 0.5, 0] }, 0.009);
  },
};

/** 杯子上貼圖案的位置：離地多高、那裡的杯身半徑、圖案大小 */
const BADGES: Partial<Record<ItemId, Badge>> = {
  americano: { y: 0.11, r: 0.108, size: 0.048 },
  matcha: { y: 0.11, r: 0.108, size: 0.048 },
  fruitTea: { y: 0.19, r: 0.123, size: 0.045 },
  latte: { y: 0.15, r: 0.106, size: 0.042 },
  cappuccino: { y: 0.08, r: 0.121, size: 0.035 },
  mocha: { y: 0.1, r: 0.118, size: 0.05 },
  macchiato: { y: 0.13, r: 0.106, size: 0.045 },
  bubbleTea: { y: 0.15, r: 0.108, size: 0.045 },
  lemonade: { y: 0.13, r: 0.106, size: 0.045 },
  berryShake: { y: 0.13, r: 0.106, size: 0.045 },
};
/** 貼在杯子偏向鏡頭的那一面 */
const BADGE_TURN = 0.45;

let cupStyle: { cup: CupId; color: string } = { cup: 'plain', color: '#ff4f86' };

/** 換杯子圖案：做好的餐點模型要重做 */
export function setCupStyle(cup: CupId, color: string): void {
  if (cupStyle.cup === cup && cupStyle.color === color) return;
  cupStyle = { cup, color };
  cache.clear();
}

/** 現在這道飲料是用有把手的杯子裝的，可以端起來喝；其他的用吸管 */
/** 會燙的，喝之前先吹一吹 */
export const isHot = (item: ItemId): boolean => HOT.includes(item);
export const isMug = (item: ItemId): boolean => HOT.includes(item) && (tiers[item] ?? 1) === 1;

/** 換餐具組 */
export function useWare(ware: WareId): void {
  if (setWare(ware)) cache.clear();
}

/** 每道餐點現在是第幾級；每一格畫面開始前設定 */
let tiers: Tiers = {};
export function setFoodTiers(next: Tiers): void {
  tiers = next;
}

/** 餐點模型；飲品加上杯子的圖案。升級過的換成更豪華的那一款 */
function modelOf(item: ItemId, tier: Tier = 1): Shape {
  const fancy = tier > 1 ? FANCY[item][tier - 2]! : null;
  const s = finely(() => (fancy ? fancy.make() : MODELS[item]()));
  const own = !fancy && HOT.includes(item) ? badgeSpot() : null;
  const at = own ?? (fancy ? fancy.badge : BADGES[item]);
  const badge = at && cupBadge(cupStyle.cup, cupStyle.color, at.size);
  const turn = own?.turn ?? BADGE_TURN;
  if (at && badge) s.put(badge, { at: [Math.sin(turn) * at.r, at.y, Math.cos(turn) * at.r], rot: [0, turn, 0] });
  // 有自己杯盤的（玻璃杯、升級過的餐點）：下面墊一塊這組的杯墊
  return fancy || (MENU[item].station === 'drink' && !HOT.includes(item)) ? onMat(s) : s;
}

interface Food {
  geometry: THREE.BufferGeometry;
  /** 吃得掉的部分：離中心最遠多遠、最高和最低 */
  reach: number;
  top: number;
  low: number;
}
const cache = new Map<string, Food>();

/** 合併成一個模型，順便記下哪些是吃得掉的；rest 是沒特別註明的零件當作什麼 */
function bake(shape: Shape, rest: number): Food {
  const geometry = shape.geometry();
  const marks = shape.marks(rest);
  geometry.setAttribute('food', marks);
  const { array } = geometry.attributes.position!;
  let [reach, top, low] = [0.05, 0, 1];
  for (let i = 0; i < marks.count; i++) {
    if (marks.array[i] === 0) continue;
    const [x, y, z] = [array[i * 3]!, array[i * 3 + 1]!, array[i * 3 + 2]!];
    reach = Math.max(reach, Math.hypot(x, z));
    top = Math.max(top, y);
    low = Math.min(low, y);
  }
  return { geometry, reach, top, low };
}

const bitten = () => {
  const parts: Eaten = { how: { value: new THREE.Vector4() }, from: { value: new THREE.Vector3(0, 0, 1) }, sway: { value: new THREE.Vector4() }, soft: { value: new THREE.Vector4() } };
  return { ...parts, material: solidMaterial('glaze', parts) };
};
/** 咬過的餐點用的材質，開店前先準備一份 */
export const eatenSample = (): THREE.Material => bitten().material;

const between = (from: number, to: number, x: number): number => Math.max(0, Math.min(1, (x - from) / (to - from)));

const tierOf = (item: ItemId): Tier => tiers[item] || 1;
const keyOf = (item: ItemId): string => `${item}-${tierOf(item)}-${currentWare()}`;
/** 精緻款的飲料沒有分開標記，整杯都當作裝著的飲料 */
const makeFood = (item: ItemId): Food => bake(modelOf(item, tierOf(item)), MENU[item].station === 'drink' && tierOf(item) > 1 ? 2 : 1);

/** 一個可以放餐點的位置；內容改變時只換網格。 */
export class FoodSpot extends THREE.Group implements Steaming {
  private shown = '';
  private mesh: THREE.Mesh | null = null;
  private food: Food | null = null;
  private drink = false;
  private plain = true;
  /** 正在吃的材質，每個位置一份；沒人在吃就用大家共用的 */
  private eaten: (Eaten & { material: THREE.Material }) | null = null;

  /** 現在放的是哪一道、放多久了 */
  private item: ItemId | null = null;
  private age = 0;
  /** 吃掉幾成 */
  private gone = 0;
  /** 歪向哪裡、多快：左右、前後 */
  private readonly lean = [0, 0];
  private readonly speed = [0, 0];

  /** 先把今天菜單上的餐點做好，一次一道；回傳還有沒有沒做的 */
  static warm(menu: readonly ItemId[]): boolean {
    const cold = menu.find((item) => !cache.has(keyOf(item)));
    if (cold) cache.set(keyOf(cold), makeFood(cold));
    return cold !== undefined;
  }

  show(item: ItemId | null): void {
    if (item !== this.item) {
      [this.item, this.age, this.gone] = [item, 0, 0];
      this.lean.fill(0);
      this.speed.fill(0);
    }
    const tier = (item && tiers[item]) || 1;
    this.drink = item !== null && MENU[item].station === 'drink';
    this.plain = tier === 1;
    this.swap(item && keyOf(item), () => makeFood(item!));
  }

  /** 杯子被端起來喝，桌上的先藏起來 */
  lift(up: boolean): void {
    if (!this.mesh || this.mesh.visible === !up) return;
    this.mesh.visible = !up;
    if (!up) this.bump(0.8, 1.6);
  }

  /** 吃掉幾成（0 到 1）；side 是客人坐在哪一邊：-1 左、1 右 */
  eat(amount: number, side = -1): void {
    const { food } = this;
    // 叉子碰到，點心抖一下
    if (amount > this.gone + 0.03 && !this.drink) this.bump(-side * 2.2, 0.6);
    this.gone = amount;
    if (amount <= 0 || !food) return;
    const { how, from } = (this.eaten ??= bitten());
    // 吃完的空盤不用再算影子
    if (this.mesh) this.mesh.castShadow = amount < 1;
    // 精緻款的杯子有很多裝飾，褪色淡一點，不然整個變白
    how.value.set(amount, !this.drink ? 0 : this.plain ? 0.8 : 0.5, food.top, food.low);
    // 從客人那邊、稍微偏向鏡頭的方向咬進去，畫面上才看得出來
    from.value.set(side * 0.62, 0.78, food.reach);
  }

  /** 輕輕碰一下：軟的點心會抖，飲料的水面會晃 */
  bump(x: number, z: number): void {
    this.speed[0]! += x;
    this.speed[1]! += z;
  }

  /** 每一格叫一次：抖完慢慢停、冰淇淋越放越軟；pushX、pushZ 是端著走的時候往哪邊甩 */
  live(dt: number, pushX = 0, pushZ = 0): void {
    const { mesh, food, item, lean, speed } = this;
    if (!mesh || !food || !item) return;
    this.age += dt;
    const melt = item === 'iceCream' ? 0.3 * between(5, 40, this.age) : 0;
    const loose = this.drink ? 1 : (SOFT[item] ?? 0);
    const step = Math.min(dt, 0.04);
    let busy = false;
    if (loose > 0) [pushX, pushZ].forEach((push, i) => {
      // 點心彈得快、停得快；飲料晃得慢、晃得久
      speed[i]! += (push * (this.drink ? 15 : 42) - lean[i]! * (this.drink ? 150 : 420) - speed[i]! * (this.drink ? 3.4 : 7.5)) * step;
      lean[i]! += speed[i]! * step;
      if (Math.abs(lean[i]!) + Math.abs(speed[i]!) * 0.05 > 0.004) busy = true;
    });
    // 沒在動也沒人吃，就用大家共用的材質
    const own = busy || melt > 0 || this.gone > 0;
    if (!own) {
      if (mesh.material !== glaze) mesh.material = glaze;
      return;
    }
    const { how, sway, soft, material } = (this.eaten ??= bitten());
    if (this.gone <= 0) how.value.set(0, 0, 0, 0);
    const [x, z] = [Math.max(-0.4, Math.min(0.4, lean[0]!)) * loose, Math.max(-0.4, Math.min(0.4, lean[1]!)) * loose];
    if (this.drink) sway.value.set(0, 0, x, z);
    else sway.value.set(x, z, 0, 0);
    soft.value.set(melt, food.low, food.top, this.drink ? 1 : 0);
    mesh.material = material;
  }

  /** 現在冒多少煙 */
  get steam(): number {
    const { item, mesh, age } = this;
    if (!item || !mesh?.visible || !this.visible || this.gone > 0.9) return 0;
    if (HOT.includes(item)) return (1 - this.gone * 0.7) * (1 - 0.45 * between(15, 60, age));
    return WARM.includes(item) ? 0.7 * (1 - between(12, 30, age)) * (1 - this.gone) : 0;
  }

  /** 煙從哪裡冒出來 */
  get mouth(): [number, number, number] {
    const { elements: m } = this.matrixWorld;
    return [m[12]!, m[13]! + m[5]! * Math.min(0.2, this.food?.top ?? 0.2), m[14]!];
  }

  /** 端東西的托盤 */
  showTray(on: boolean): void {
    this.swap(on && `tray-${currentWare()}`, () => bake(wareTray(), 0));
  }

  private swap(next: string | false | null, make: () => Food): void {
    const key = next || '';
    if (key === this.shown) return;
    this.shown = key;
    if (this.mesh) this.remove(this.mesh);
    this.mesh = null;
    if (!key) return;
    this.food = cache.get(key) ?? make();
    cache.set(key, this.food);
    this.mesh = new THREE.Mesh(this.food.geometry, glaze);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.add(this.mesh);
  }
}

/** 暫時用某一組餐具做模型 */
function withWare<T>(ware: WareId, make: () => T): T {
  const now = currentWare();
  setWare(ware);
  try {
    return make();
  } finally {
    setWare(now);
  }
}

/** 家具和圖鑑裡的餐點：一律用白瓷餐具 */
export const foodShape = (item: ItemId, tier: Tier = 1): Shape => withWare('classic', () => modelOf(item, tier));

/** 餐具組的預覽：一塊蛋糕、一杯拿鐵 */
export function warePreview(ware: WareId): Shape {
  return withWare(ware, () => new Shape().put(modelOf('cake'), { at: [-0.25, 0, 0.02] }).put(modelOf('latte'), { at: [0.25, 0, 0.04] }));
}

export function dirtyDishes(): Shape {
  return wareDirty()
    .box(0.02, 0.012, 0.24, '#c9d3dd', { at: [0.26, 0.005, 0.12], rot: [0, 0.4, 0] }, 0.005)
    .ball(0.1, 0.035, 0.08, '#fff3c4', { at: [-0.18, 0.02, 0.12] }, 7);
}

/** 杯子圖案的預覽：一杯美式加上這款圖案 */
export function cupPreview(cup: CupId, color: string): Shape {
  const s = withWare('classic', MODELS.americano);
  const at = BADGES.americano!;
  const badge = cupBadge(cup, color, at.size);
  if (badge) s.put(badge, { at: [Math.sin(BADGE_TURN) * at.r, at.y, Math.cos(BADGE_TURN) * at.r], rot: [0, BADGE_TURN, 0] });
  return s;
}
