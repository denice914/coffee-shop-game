import * as THREE from 'three';
import type { CupId } from '../brand.ts';
import { MENU, type ItemId } from '../menu.ts';
import type { Tier, Tiers } from '../tiers.ts';
import type { WareId } from '../ware.ts';
import { cupBadge } from './brand.ts';
import { FANCY, type Badge } from './food-fancy.ts';
import { LEARNED } from './food-learned.ts';
import { solidMaterial, type Eaten } from './finish.ts';
import { Shape, solid } from './shape.ts';
import { CUP_TOP, badgeSpot, currentWare, onMat, setWare, wareCup, warePlate, wareTray, wareDirty } from './ware.ts';

const plate = (): Shape => warePlate();
const cup = (color: string, drink: string): Shape => wareCup(color, drink);
/** 用餐具組的杯子來裝；白瓷組每種飲料有自己的杯子 */
const isClassic = (): boolean => currentWare() === 'classic';

function strawberry(shape: Shape, x: number, y: number, z: number, size = 1): Shape {
  return shape
    .ball(0.045 * size, 0.055 * size, 0.045 * size, '#ff2d4f', { at: [x, y, z] }, 10)
    .ball(0.03 * size, 0.012 * size, 0.03 * size, '#3fbf4f', { at: [x, y + 0.05 * size, z] }, 8);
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
  s.ball(0.028, 0.008, 0.03, '#fffaf0', { at: [-0.018, y, -0.01], rot: [0, 0.6, 0] }, 8).ball(0.028, 0.008, 0.03, '#fffaf0', { at: [0.018, y, -0.01], rot: [0, -0.6, 0] }, 8).tube(0.001, 0.03, 0.008, '#fffaf0', { at: [0, y - 0.003, 0.022], rot: [Math.PI, 0, 0] }, 3);
/** 沒升級時，用熱飲杯子裝的飲料；其他飲料有自己的玻璃杯 */
const HOT: readonly ItemId[] = ['americano', 'matcha', 'latte', 'cappuccino', 'mocha'];

const MODELS: Record<ItemId, () => Shape> = {
  ...LEARNED,
  americano: () => cup('#ff5d73', '#5a2a14'),
  matcha: () =>
    cup('#fff6e0', '#8fd14f').ball(0.045, 0.008, 0.035, '#f6ffe6', { at: [0, 0.2, 0] }),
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
  cookie: () => {
    const s = plate();
    for (const [x, y, z] of [[-0.06, 0.03, 0.03], [0.07, 0.035, 0.02], [0, 0.07, -0.02]] as const) {
      s.tube(0.085, 0.09, 0.035, '#e8a04c', { at: [x, y, z] });
      for (const a of [0.4, 1.9, 3.3, 4.9]) {
        s.ball(0.016, 0.01, 0.016, '#5a2a14', { at: [x + Math.cos(a) * 0.05, y + 0.036, z + Math.sin(a) * 0.05] }, 6);
      }
    }
    return s;
  },
  pudding: () =>
    strawberry(
      plate()
        .tube(0.09, 0.125, 0.13, '#ffd24a', { at: [0, 0.03, 0] })
        .tube(0.092, 0.1, 0.03, '#a8480f', { at: [0, 0.142, 0] })
        .ball(0.045, 0.035, 0.045, '#ffffff', { at: [0, 0.19, 0] }, 10),
      0, 0.24, 0, 0.7,
    ),
  cake: () => {
    const s = plate()
      .box(0.17, 0.06, 0.22, '#ffe08a', { at: [0, 0.03, 0] }, 0.015)
      .box(0.175, 0.025, 0.225, '#ff6f91', { at: [0, 0.09, 0] }, 0.01)
      .box(0.17, 0.05, 0.22, '#ffe08a', { at: [0, 0.115, 0] }, 0.015)
      .box(0.185, 0.035, 0.235, '#ffffff', { at: [0, 0.162, 0] }, 0.017);
    return strawberry(s, 0, 0.235, 0.03, 1.2);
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
    return s.ball(0.028, 0.008, 0.03, '#c98a52', { at: [-0.018, 0.243, -0.01], rot: [0, 0.6, 0] }, 8).ball(0.028, 0.008, 0.03, '#c98a52', { at: [0.018, 0.243, -0.01], rot: [0, -0.6, 0] }, 8).tube(0.001, 0.03, 0.008, '#c98a52', { at: [0, 0.239, 0.022], rot: [Math.PI, 0, 0] }, 3);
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
  donut: () => {
    const s = plate().ring(0.085, 0.05, '#e2a45a', { at: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0] }).ring(0.085, 0.046, '#ff7fa8', { at: [0, 0.083, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 10; i++) {
      const a = i * 0.63;
      s.box(0.03, 0.01, 0.01, ['#ffffff', '#ffe14d', '#5fd3ff', '#8be36a'][i % 4]!, { at: [Math.cos(a) * 0.085, 0.126, Math.sin(a) * 0.085], rot: [0, i * 1.3, 0] }, 0);
    }
    return s;
  },
  croissant: () => {
    const s = plate();
    for (let i = -3; i <= 3; i++) {
      const size = 0.062 - Math.abs(i) * 0.011;
      s.ball(0.034, size, size, i % 2 ? '#d98a35' : '#efab55', { at: [i * 0.042, 0.03 + size, Math.abs(i) ** 1.6 * 0.014 - 0.03], rot: [0, -i * 0.25, 0] }, 9);
    }
    return s;
  },
  cupcake: () => {
    const s = new Shape().tube(0.12, 0.085, 0.11, '#57c7e8');
    for (let i = 0; i < 10; i++) s.box(0.014, 0.11, 0.012, '#ffffff', { at: [Math.cos(i * 0.63) * 0.105, 0, Math.sin(i * 0.63) * 0.105], rot: [0, -i * 0.63, 0] }, 0);
    s.ware();
    s.ball(0.135, 0.06, 0.135, '#ffb3cf', { at: [0, 0.13, 0] }).ball(0.1, 0.055, 0.1, '#ffc9dd', { at: [0, 0.185, 0] }).ball(0.06, 0.045, 0.06, '#ffe0eb', { at: [0, 0.23, 0] }, 10);
    return s.ball(0.032, 0.032, 0.032, '#ff2d4f', { at: [0, 0.285, 0] }, 8);
  },
  iceCream: () =>
    new Shape()
      .tube(0.1, 0.07, 0.02, '#bfe9ff')
      .tube(0.022, 0.03, 0.06, '#bfe9ff', { at: [0, 0.02, 0] }, 10)
      .tube(0.15, 0.06, 0.08, '#d6f2ff', { at: [0, 0.08, 0] })
      .ware()
      .ball(0.075, 0.07, 0.075, '#ff9fc0', { at: [-0.065, 0.19, 0.02] }, 10)
      .ball(0.075, 0.07, 0.075, '#fff3cf', { at: [0.065, 0.19, 0.02] }, 10)
      .ball(0.075, 0.07, 0.075, '#8a5233', { at: [0, 0.255, -0.01] }, 10)
      .box(0.02, 0.15, 0.035, '#e8a04c', { at: [0.07, 0.22, -0.05], rot: [0, 0, -0.35] }, 0.005)
      .ball(0.028, 0.028, 0.028, '#ff2d4f', { at: [0, 0.335, 0] }, 8),
  pie: () => {
    const s = plate().tube(0.15, 0.12, 0.06, '#d98f45', { at: [0, 0.03, 0] }).tube(0.135, 0.135, 0.012, '#ffb84d', { at: [0, 0.085, 0] }).ring(0.142, 0.02, '#efb062', { at: [0, 0.09, 0], rot: [Math.PI / 2, 0, 0] });
    for (const d of [-0.07, 0, 0.07]) {
      const long = d === 0 ? 0.27 : 0.23;
      s.box(0.028, 0.014, long, '#efb062', { at: [d, 0.097, 0] }, 0).box(long, 0.014, 0.028, '#e6a052', { at: [0, 0.103, d] }, 0);
    }
    return s;
  },
  waffle: () => {
    const s = plate().box(0.25, 0.05, 0.25, '#d98f3d', { at: [0, 0.03, 0] }, 0.02);
    for (const d of [-0.09, -0.03, 0.03, 0.09]) s.box(0.018, 0.025, 0.25, '#f2b660', { at: [d, 0.07, 0] }, 0).box(0.25, 0.025, 0.018, '#f2b660', { at: [0, 0.07, d] }, 0);
    s.ball(0.07, 0.05, 0.07, '#ffffff', { at: [0.02, 0.12, -0.02] }, 10).ball(0.024, 0.024, 0.024, '#4c6bff', { at: [-0.06, 0.11, 0.06] }, 8).ball(0.024, 0.024, 0.024, '#4c6bff', { at: [-0.09, 0.11, 0.02] }, 8);
    return strawberry(s, 0.02, 0.19, -0.02, 0.8);
  },
  pancake: () => {
    const s = plate();
    for (let i = 0; i < 3; i++) s.tube(0.125, 0.125, 0.045, '#ffe2a0', { at: [i % 2 ? 0.012 : -0.008, 0.03 + i * 0.055, 0] }).tube(0.127, 0.127, 0.012, '#d9923f', { at: [i % 2 ? 0.012 : -0.008, 0.073 + i * 0.055, 0] });
    return s.ball(0.09, 0.012, 0.08, '#b5611c', { at: [0, 0.198, 0.01] }, 10).ball(0.03, 0.07, 0.02, '#b5611c', { at: [0.06, 0.15, 0.105] }, 8).box(0.06, 0.03, 0.06, '#fff0a6', { at: [0, 0.2, 0], rot: [0, 0.5, 0] }, 0.01);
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
  const s = fancy ? fancy.make() : MODELS[item]();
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

/** 一個可以放餐點的位置；內容改變時只換網格。 */
export class FoodSpot extends THREE.Group {
  private shown = '';
  private mesh: THREE.Mesh | null = null;
  private food: Food | null = null;
  private drink = false;
  private plain = true;
  /** 正在吃的材質，每個位置一份；沒人在吃就用大家共用的 */
  private eaten: (Eaten & { material: THREE.Material }) | null = null;

  show(item: ItemId | null): void {
    const tier = (item && tiers[item]) || 1;
    this.drink = item !== null && MENU[item].station === 'drink';
    this.plain = tier === 1;
    // 精緻款的飲料沒有分開標記，整杯都當作裝著的飲料
    this.swap(item && `${item}-${tier}-${currentWare()}`, () => bake(modelOf(item!, tier), this.drink && tier > 1 ? 2 : 1));
  }

  /** 杯子被端起來喝，桌上的先藏起來 */
  lift(up: boolean): void {
    if (this.mesh) this.mesh.visible = !up;
  }

  /** 吃掉幾成（0 到 1）；side 是客人坐在哪一邊：-1 左、1 右 */
  eat(amount: number, side = -1): void {
    const { mesh, food } = this;
    if (!mesh || !food) return;
    if (amount <= 0) {
      if (mesh.material !== solid) mesh.material = solid;
      return;
    }
    if (!this.eaten) {
      const parts: Eaten = { how: { value: new THREE.Vector4() }, from: { value: new THREE.Vector3() } };
      this.eaten = { ...parts, material: solidMaterial(parts) };
    }
    const { how, from, material } = this.eaten;
    // 精緻款的杯子有很多裝飾，褪色淡一點，不然整個變白
    how.value.set(amount, !this.drink ? 0 : this.plain ? 0.8 : 0.5, food.top, food.low);
    // 從客人那邊、稍微偏向鏡頭的方向咬進去，畫面上才看得出來
    from.value.set(side * 0.62, 0.78, food.reach);
    mesh.material = material;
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
    this.mesh = new THREE.Mesh(this.food.geometry, solid);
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
