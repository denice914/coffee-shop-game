// 扭蛋轉出來的小模型、轉蛋機，和三座擺小模型的展示架。
// 每個小模型都站在自己系列的底座上，縮放到一樣大：底座半徑 0.15、連底座大約 0.4 高。
import { CASES, MINIS, type FoodMini, type GuestMini, type HiddenMini, type MiniId, type PetMini } from '../capsules.ts';
import { foodShape } from './food.ts';
import { LOCALS_A, type Costume } from './locals-a.ts';
import { LOCALS_B } from './locals-b.ts';
import { GOLD, WHITE, star as starShape, type Build } from './parts.ts';
import { Pet } from './pets.ts';
import { Shape, roughly, type Vec } from './shape.ts';
import { Clothes, around, bow, flower, lathe, star } from './tailor.ts';

const HALF = Math.PI / 2;
const FLAT: Vec = [HALF, 0, 0];
const O: Vec = [0, 0, 0];
const INK = '#33262c';
const SKIN = '#ffe0cc';
const SIDES = [-1, 1] as const;
const COSTUMES = { ...LOCALS_A, ...LOCALS_B } as Record<GuestMini, Costume>;

/** 縮放到指定的大小，站在原點上 */
function fitted(model: Shape, width: number, height: number): Shape {
  const [min, max] = model.bounds();
  const k = Math.min(height / (max[1] - min[1]), width / Math.max(max[0] - min[0], (max[2] - min[2]) * 0.8));
  return new Shape().put(model, { at: [(-(min[0] + max[0]) / 2) * k, -min[1] * k, (-(min[2] + max[2]) / 2) * k], scale: [k, k, k] });
}

/** 眼睛、腮紅和笑 */
function face(s: Shape, y: number, z: number, gap = 0.034, size = 1): Shape {
  for (const side of SIDES) {
    s.ball(0.012 * size, 0.016 * size, 0.007, INK, { at: [side * gap, y, z] }, 8).ball(0.0042 * size, 0.005 * size, 0.004, WHITE, { at: [side * gap + 0.004, y + 0.006 * size, z + 0.006] }, 5);
    s.ball(0.013 * size, 0.008 * size, 0.004, '#ff8fa3', { at: [side * (gap + 0.024 * size), y - 0.018 * size, z - 0.002] }, 7);
  }
  return s.ring(0.011 * size, 0.0032, INK, { at: [0, y - 0.011 * size, z + 0.003], rot: [0, 0, Math.PI] }, Math.PI);
}

// ---------- 點心小隊 ----------

interface Snack {
  /** 臉在哪個高度、多前面 */
  face: [y: number, z: number, gap?: number, size?: number];
  /** 手從哪裡長出來；舉起來的角度 [左, 右] */
  arms: [x: number, y: number, left: number, right: number];
  shoes: string;
  /** 帽子、圍巾、手上拿的東西 */
  wear(s: Shape): void;
}

const SNACKS: Record<FoodMini, Snack> = {
  pudding: {
    face: [0.088, 0.112],
    arms: [0.115, 0.09, 0.9, 2.4],
    shoes: '#5b6fd8',
    wear(s) {
      // 斜斜的貝雷帽，一手調色盤一手畫筆
      s.ball(0.085, 0.032, 0.08, '#4a5fc8', { at: [-0.02, 0.235, 0], rot: [0, 0, 0.25] }, 14).ball(0.012, 0.016, 0.012, '#4a5fc8', { at: [-0.03, 0.27, 0] }, 7);
      s.tube(0.055, 0.055, 0.01, '#e8c08a', { at: [-0.18, 0.1, 0.06], rot: [HALF - 0.3, 0, 0.2] }, 14);
      for (const [i, c] of ['#ff5d73', '#ffd23f', '#4fc3f7'].entries()) s.ball(0.013, 0.013, 0.01, c, { at: [-0.205 + i * 0.026, 0.11 + (i % 2) * 0.02, 0.078] }, 7);
      s.tube(0.006, 0.006, 0.15, '#c98d54', { at: [0.17, 0.15, 0.03], rot: [0.2, 0, -0.35] }, 6).ball(0.012, 0.022, 0.012, '#ff5d73', { at: [0.226, 0.3, 0.06] }, 7);
    },
  },
  cake: {
    face: [0.055, 0.115],
    arms: [0.09, 0.08, 2.3, 0.8],
    shoes: '#8a3fc8',
    wear(s) {
      // 皇冠、紅披風、權杖
      s.tube(0.07, 0.06, 0.045, GOLD, { at: [0, 0.28, 0.02] }, 14);
      around(6, (a) => s.tube(0.001, 0.02, 0.045, GOLD, { at: [Math.sin(a) * 0.062, 0.32, 0.02 + Math.cos(a) * 0.062] }, 5).ball(0.01, 0.01, 0.01, '#ff4f7a', { at: [Math.sin(a) * 0.062, 0.368, 0.02 + Math.cos(a) * 0.062] }, 6));
      s.box(0.24, 0.2, 0.02, '#d8324a', { at: [0, -0.01, -0.135], rot: [-0.12, 0, 0] }, 0.008).box(0.24, 0.03, 0.03, WHITE, { at: [0, -0.02, -0.14] }, 0.012);
      s.tube(0.007, 0.007, 0.26, GOLD, { at: [-0.175, 0.03, 0.06] }, 7).ball(0.026, 0.026, 0.026, '#7fd8ff', { at: [-0.175, 0.31, 0.06] }, 9);
    },
  },
  bubbleTea: {
    face: [0.16, 0.107],
    arms: [0.1, 0.13, 2.5, 2.5],
    shoes: '#ff6f91',
    wear(s) {
      // 大耳機和跳出來的音符
      s.ring(0.125, 0.014, '#33262c', { at: [0, 0.18, 0] }, Math.PI);
      for (const side of SIDES) s.tube(0.045, 0.045, 0.035, '#ff4f7a', { at: [side * 0.115, 0.18, 0], rot: [0, 0, side * -HALF] }, 14);
      s.ball(0.02, 0.015, 0.008, '#7b5cff', { at: [0.2, 0.3, 0.03], rot: [0, 0, 0.4] }, 8).box(0.006, 0.07, 0.006, '#7b5cff', { at: [0.217, 0.305, 0.03] }, 0).box(0.034, 0.01, 0.006, '#7b5cff', { at: [0.232, 0.37, 0.03], rot: [0, 0, -0.4] }, 0);
    },
  },
  iceCream: {
    face: [0.125, 0.112, 0.036, 0.9],
    arms: [0.13, 0.13, 0.9, 2.4],
    shoes: '#ff9f2d',
    wear(s) {
      // 太陽眼鏡和一條救生圈
      for (const side of SIDES) s.ball(0.03, 0.024, 0.008, INK, { at: [side * 0.036, 0.19, 0.098] }, 10);
      s.box(0.05, 0.007, 0.007, INK, { at: [0, 0.195, 0.1] }, 0);
      s.ring(0.14, 0.032, '#ff5d73', { at: [0, 0.055, 0], rot: FLAT });
      around(6, (a) => s.ball(0.036, 0.034, 0.022, WHITE, { at: [Math.sin(a) * 0.14, 0.055, Math.cos(a) * 0.14], rot: [0, a + HALF, 0] }, 8));
    },
  },
  cupcake: {
    face: [0.07, 0.106],
    arms: [0.115, 0.07, 2.4, 2.4],
    shoes: '#4fbf7f',
    wear(s) {
      // 尖尖的生日帽，兩手一起舉彩旗
      s.tube(0.001, 0.055, 0.12, '#ffd23f', { at: [0, 0.29, 0], rot: [0, 0, -0.12] }, 12).ball(0.022, 0.022, 0.022, '#ff5d73', { at: [0.016, 0.415, 0] }, 8);
      for (const y of [0.31, 0.35]) s.ring(0.052 - (y - 0.3) * 0.45, 0.005, '#ff5d73', { at: [0.004, y, 0], rot: [HALF, 0.12, 0] });
      for (let i = -3; i <= 3; i++) s.tube(0.02, 0.001, 0.035, ['#ff5d73', '#4fc3f7', '#8be36a'][(i + 3) % 3]!, { at: [i * 0.055, 0.165 + i * i * 0.0035, 0.12], scale: [1, 1, 0.3] }, 4);
      s.box(0.36, 0.006, 0.006, WHITE, { at: [0, 0.206, 0.12] }, 0);
    },
  },
  croissant: {
    face: [0.105, 0.034, 0.03],
    arms: [0.12, 0.06, 0.7, 2.3],
    shoes: '#3f8fe8',
    wear(s) {
      // 條紋圍巾
      s.ring(0.066, 0.02, '#e8473f', { at: [0, 0.03, -0.015], rot: [HALF - 0.25, 0, 0], scale: [1.15, 0.9, 1] });
      for (const [i, c] of ['#e8473f', WHITE, '#e8473f', WHITE].entries()) s.box(0.042, 0.024, 0.014, c, { at: [0.045, 0.012 - i * 0.022, 0.052], rot: [-0.15, 0, 0.12] }, 0.003);
      bow(s, [-0.02, 0.165, -0.02], 0.028, '#ffd23f');
    },
  },
  pancake: {
    face: [0.08, 0.13],
    arms: [0.125, 0.09, 2.2, 0.8],
    shoes: INK,
    wear(s) {
      // 高高的廚師帽和鍋鏟
      s.tube(0.062, 0.056, 0.06, WHITE, { at: [0, 0.225, 0] }, 14);
      around(5, (a) => s.ball(0.04, 0.035, 0.04, WHITE, { at: [Math.sin(a) * 0.04, 0.3, Math.cos(a) * 0.04] }, 9));
      s.tube(0.007, 0.007, 0.16, '#7a4a2a', { at: [-0.2, 0.12, 0.05] }, 6).box(0.062, 0.075, 0.008, '#c9d3dd', { at: [-0.2, 0.28, 0.05] }, 0.004);
    },
  },
  waffle: {
    face: [0.06, 0.128, 0.05, 1.05],
    arms: [0.13, 0.06, 0.6, 2.4],
    shoes: INK,
    wear(s) {
      // 高禮帽、大領結、拐杖
      s.tube(0.09, 0.09, 0.01, INK, { at: [-0.055, 0.165, -0.05], rot: [0, 0, 0.15] }, 16).tube(0.06, 0.055, 0.09, INK, { at: [-0.055, 0.17, -0.05], rot: [0, 0, 0.15] }, 14).tube(0.0585, 0.057, 0.02, '#e8473f', { at: [-0.058, 0.18, -0.05], rot: [0, 0, 0.15] }, 14);
      bow(s, [0, 0.022, 0.135], 0.04, '#e8473f');
      s.tube(0.008, 0.008, 0.18, '#7a4a2a', { at: [0.215, 0.02, 0.05] }, 7).ring(0.022, 0.008, '#7a4a2a', { at: [0.193, 0.2, 0.05] }, Math.PI);
    },
  },
  pie: {
    face: [0.056, 0.146, 0.045],
    arms: [0.145, 0.06, 0.8, 0.8],
    shoes: '#8a4b2a',
    wear(s) {
      // 牛仔帽、星星徽章、套索
      s.ball(0.14, 0.014, 0.1, '#a8662f', { at: [0, 0.125, 0], rot: [0, 0, 0] }, 16).ball(0.07, 0.06, 0.055, '#b87638', { at: [0, 0.15, 0] }, 12).ring(0.068, 0.008, '#5a2a14', { at: [0, 0.137, 0], rot: FLAT, scale: [1, 0.8, 1] });
      for (const side of SIDES) s.ball(0.035, 0.012, 0.075, '#a8662f', { at: [side * 0.125, 0.145, 0], rot: [0, 0, side * 0.7] }, 9);
      star(s, [0.07, 0.03, 0.143], 0.026, GOLD);
      s.ring(0.05, 0.007, '#e8c08a', { at: [-0.22, 0.05, 0.04] }).ring(0.04, 0.007, '#d9ac70', { at: [-0.22, 0.05, 0.052] });
    },
  },
  cappuccino: {
    face: [0.085, 0.126],
    arms: [0.13, 0.08, 0.7, 0.7],
    shoes: '#9fb8ff',
    wear(s) {
      // 睡帽和小枕頭
      s.ring(0.09, 0.018, WHITE, { at: [0, 0.19, 0], rot: FLAT }).tube(0.05, 0.088, 0.07, '#6f8fe8', { at: [0, 0.19, 0] }, 14).tube(0.02, 0.05, 0.07, '#6f8fe8', { at: [0, 0.25, 0], rot: [0, 0, -0.7] }, 12).tube(0.004, 0.02, 0.06, '#6f8fe8', { at: [0.045, 0.3, 0], rot: [0, 0, -2] }, 9).ball(0.022, 0.022, 0.022, WHITE, { at: [0.105, 0.272, 0] }, 8);
      s.box(0.12, 0.08, 0.04, '#ffd9e6', { at: [-0.19, 0.02, 0.07], rot: [0, 0, 0.2] }, 0.018);
    },
  },
  berryShake: {
    face: [0.15, 0.107],
    arms: [0.1, 0.12, 2.7, 2.7],
    shoes: '#ff8fb6',
    wear(s) {
      // 蓬蓬裙，兩手舉高
      around(12, (a, i) => s.ball(0.045, 0.012, 0.075, i % 2 ? '#ffb3cf' : '#ffd0e0', { at: [Math.sin(a) * 0.12, 0.06, Math.cos(a) * 0.12], rot: [0.25, a, 0] }, 8));
      bow(s, [0.075, 0.3, 0.075], 0.032, '#ff4f86', [0, 0.5, -0.4]);
      star(s, [0.14, 0.31, 0.03], 0.03, '#ffe27a');
    },
  },
  fruitTea: {
    face: [0.17, 0.122],
    arms: [0.11, 0.15, 0.7, 2.3],
    shoes: '#26497c',
    wear(s) {
      // 船長帽和望遠鏡
      s.tube(0.1, 0.085, 0.045, WHITE, { at: [0.02, 0.285, -0.01] }, 16).tube(0.088, 0.088, 0.024, '#26497c', { at: [0.02, 0.272, -0.01] }, 16).ball(0.075, 0.008, 0.05, INK, { at: [0.02, 0.272, 0.07], rot: [0.25, 0, 0] }, 10).ball(0.018, 0.018, 0.008, GOLD, { at: [0.02, 0.305, 0.088] }, 8);
      s.tube(0.02, 0.016, 0.07, GOLD, { at: [0.185, 0.24, 0.03], rot: [HALF, 0, 0] }, 10).tube(0.026, 0.022, 0.07, '#8a4b2a', { at: [0.185, 0.24, 0.09], rot: [HALF, 0, 0] }, 10);
    },
  },
};

function snack(id: FoodMini): Shape {
  const { face: [y, z, gap, size], arms: [x, ay, left, right], shoes, wear } = SNACKS[id];
  const s = foodShape(id);
  face(s, y, z, gap, size);
  // 手往外伸，手掌是小圓球；0 是垂著，越大舉得越高
  for (const [side, up] of [[-1, left], [1, right]] as const) s.tube(0.011, 0.011, 0.075, SKIN, { at: [side * x, ay, 0.02], rot: [0.25, 0, side * (up - Math.PI)] }, 7).ball(0.019, 0.019, 0.019, SKIN, { at: [side * (x + Math.sin(up) * 0.08), ay - Math.cos(up) * 0.08, 0.035] }, 8);
  wear(s);
  const all = new Shape().put(s, { at: [0, 0.075, 0] });
  for (const side of SIDES) all.tube(0.014, 0.014, 0.08, SKIN, { at: [side * 0.05, 0.02, 0.02] }, 7).ball(0.03, 0.022, 0.042, shoes, { at: [side * 0.054, 0.02, 0.035] }, 9);
  return all;
}

// ---------- 毛孩寫真 ----------

/** 坐著、站著或趴著；一起轉一點，看得到側面 */
const PET_POSES: Record<PetMini, ['stand' | 'sit' | 'sleep' | 'happy', turn: number]> = {
  calico: ['sit', 0.45], shiba: ['stand', 0.7], duck: ['stand', 0.6], hedgehog: ['stand', 0.8], capybara: ['stand', 0.95], redpanda: ['sit', -0.6], corgi: ['stand', -0.8], dachshund: ['stand', 1.05], poodle: ['stand', 0.6], bunny: ['sit', 0.4], alpaca: ['stand', 0.6], tortoise: ['stand', -0.9],
};
function petFigure(id: PetMini): Shape {
  const [pose, turn] = PET_POSES[id];
  const pet = new Pet(id);
  pet.animate(0, pose);
  pet.rotation.y = turn;
  return new Shape().bake(pet);
}

// ---------- 街角的客人 ----------

/** 頭髮的顏色和長短；沒寫的是整顆頭都包住 */
const HAIRS: Partial<Record<GuestMini, [color: string, long: boolean]>> = {
  jazz: ['#3a2a2a', true], diver: ['#6b3f2a', false], surfer: ['#ffcf6a', false], moonRabbit: ['#fff3f6', true], gnome: ['#f4f4f4', false], samurai: ['#2b2430', false], fox: ['#ff9f4a', true], snail: ['#d8d8e0', false],
};
function guestFigure(id: GuestMini): Shape {
  const clothes = new Clothes();
  COSTUMES[id].body(clothes);
  const s = new Shape();
  for (const part of Object.values(clothes.parts)) s.put(part);
  for (const side of SIDES) s.ball(0.04, 0.045, 0.04, SKIN, { at: [side * 0.19, 0.5, 0.03] }, 9);
  // 頭做大一點，看起來才像公仔
  const head = new Shape().ball(0.24, 0.265, 0.225, SKIN, { at: [0, -0.31, 0] }, 18);
  for (const side of SIDES) {
    head.ball(0.032, 0.046, 0.016, INK, { at: [side * 0.088, -0.375, 0.21] }, 10).ball(0.011, 0.014, 0.008, WHITE, { at: [side * 0.088 + 0.012, -0.355, 0.225] }, 6);
    head.ball(0.034, 0.02, 0.01, '#ff9db0', { at: [side * 0.142, -0.44, 0.172], rot: [0, side * 0.6, 0] }, 8);
  }
  head.ring(0.024, 0.0065, '#a8523f', { at: [0, -0.425, 0.219], rot: [0.1, 0, Math.PI] }, Math.PI);
  const hair = HAIRS[id];
  if (hair) {
    const [color, long] = hair;
    head.ball(0.262, 0.23, 0.225, color, { at: [0, -0.23, -0.035] }, 16);
    for (const x of [-0.15, -0.075, 0, 0.075, 0.15]) head.ball(0.052, 0.085, 0.03, color, { at: [x, -0.2 - Math.abs(x) * 0.35, 0.2 - Math.abs(x) * 0.45], rot: [0, x * 3, 0] }, 8);
    if (long) for (const side of SIDES) head.ball(0.05, 0.22, 0.07, color, { at: [side * 0.232, -0.45, -0.02], rot: [0, 0, side * 0.1] }, 9);
  }
  COSTUMES[id].head(head);
  return s.put(head, { at: [0, 0.84 + 0.57 * 1.3, 0.01], scale: [1.3, 1.3, 1.3] });
}

// ---------- 隱藏版 ----------

const HIDDEN: Record<HiddenMini, () => Shape> = {
  tinyShop() {
    // 有遮陽棚和小招牌的咖啡館
    const s = new Shape().box(0.4, 0.26, 0.3, '#fff3df', {}, 0.01).box(0.44, 0.03, 0.34, '#8a4b2a', { at: [0, 0.26, 0] }, 0.01).box(0.14, 0.1, 0.12, '#ff8fa3', { at: [-0.06, 0.29, -0.04] }, 0.01);
    s.box(0.09, 0.17, 0.02, '#7a4a2a', { at: [0.1, 0, 0.15] }, 0.006).ball(0.008, 0.008, 0.008, GOLD, { at: [0.075, 0.085, 0.166] }, 6).box(0.16, 0.11, 0.02, '#9fe0ff', { at: [-0.08, 0.08, 0.15] }, 0.006).box(0.012, 0.11, 0.024, WHITE, { at: [-0.08, 0.08, 0.15] }, 0);
    for (let i = 0; i < 7; i++) s.box(0.058, 0.02, 0.12, i % 2 ? WHITE : '#ff5d73', { at: [-0.174 + i * 0.058, 0.205, 0.19], rot: [0.5, 0, 0] }, 0);
    s.tube(0.055, 0.04, 0.07, WHITE, { at: [-0.06, 0.39, -0.04] }, 14).ring(0.024, 0.008, WHITE, { at: [0.002, 0.425, -0.04] }).tube(0.048, 0.048, 0.004, '#5a2a14', { at: [-0.06, 0.458, -0.04] }, 14);
    for (const side of SIDES) s.tube(0.03, 0.022, 0.045, '#c98d54', { at: [side * 0.17, 0, 0.2] }, 9).ball(0.038, 0.038, 0.038, '#4fbf5f', { at: [side * 0.17, 0.07, 0.2] }, 9);
    return s;
  },
  tinyMachine: () => machine(new Shape(), true),
  cupBalloon() {
    // 倒過來的大咖啡杯當氣球，下面掛著方糖籃子
    const s = lathe(new Shape(), [[0.09, 0.2], [0.17, 0.27], [0.2, 0.36], [0.19, 0.44], [0.12, 0.5], [0.001, 0.52]], '#ff8fa3', 1, O);
    around(8, (a, i) => { if (i % 2) s.ball(0.03, 0.13, 0.03, '#fff3df', { at: [Math.sin(a) * 0.168, 0.36, Math.cos(a) * 0.168] }, 9); });
    s.ring(0.07, 0.02, '#ff8fa3', { at: [0.225, 0.37, 0] }).ring(0.095, 0.014, GOLD, { at: [0, 0.2, 0], rot: FLAT });
    around(4, (a) => s.tube(0.005, 0.005, 0.12, '#c98d54', { at: [Math.sin(a + 0.78) * 0.066, 0.085, Math.cos(a + 0.78) * 0.066] }, 5));
    s.box(0.12, 0.09, 0.12, '#c98d54', {}, 0.01).box(0.135, 0.018, 0.135, '#a86f3b', { at: [0, 0.082, 0] }, 0.006);
    s.ball(0.028, 0.038, 0.024, '#5a2a14', { at: [-0.022, 0.115, 0.01] }, 9).ball(0.028, 0.034, 0.024, '#8fd14f', { at: [0.028, 0.112, 0.01] }, 9);
    for (const x of [-0.022, 0.028]) for (const side of SIDES) s.ball(0.005, 0.007, 0.004, WHITE, { at: [x + side * 0.01, 0.12, 0.033] }, 5);
    return s;
  },
  goldBean() {
    // 立在小獎盃座上的金色大豆子，旁邊兩片月桂葉
    const s = new Shape().box(0.2, 0.05, 0.16, '#5a2a14', {}, 0.01).box(0.15, 0.035, 0.12, '#7a4a2a', { at: [0, 0.05, 0] }, 0.01).box(0.08, 0.02, 0.006, GOLD, { at: [0, 0.058, 0.061] }, 0);
    s.ball(0.12, 0.165, 0.09, GOLD, { at: [0, 0.245, 0], rot: [0, 0, 0.2] }, 18);
    for (let i = 0; i < 9; i++) { const t = (i - 4) / 4; s.ball(0.014, 0.022, 0.014, '#b87a12', { at: [Math.sin(t * 2.6) * 0.018 - t * 0.026, 0.245 + t * 0.135, 0.086 * Math.sqrt(1 - t * t * 0.86) + 0.004] }, 7); }
    for (const side of SIDES) for (let i = 0; i < 6; i++) { const a = 0.35 + i * 0.36; s.ball(0.042, 0.014, 0.02, i % 2 ? '#e8c24a' : '#ffe07a', { at: [side * Math.sin(a) * 0.19, 0.245 - Math.cos(a) * 0.17, 0], rot: [0, 0, side * (a + 0.5)] }, 7); }
    return s.put(starShape(0.045, 0.012, '#fff3b0'), { at: [0.1, 0.4, 0.05], rot: [0, 0, 0.3] });
  },
};

// ---------- 底座 ----------

/** 每個系列一種底座，上面是 y 0.035 */
const STANDS = {
  food(s: Shape) {
    around(12, (a) => s.ball(0.03, 0.013, 0.03, '#ffb3c8', { at: [Math.sin(a) * 0.135, 0.014, Math.cos(a) * 0.135] }, 7));
    s.tube(0.135, 0.135, 0.035, '#fff6ee', {}, 18);
  },
  pet: (s: Shape) => s.tube(0.15, 0.155, 0.02, '#c98d54', {}, 6).tube(0.142, 0.148, 0.035, '#8fd46a', {}, 6),
  guest: (s: Shape) => s.box(0.27, 0.035, 0.27, '#d9ccb8', {}, 0.008).box(0.125, 0.037, 0.125, '#efe6d6', { at: [-0.0665, 0, -0.0665] }, 0).box(0.125, 0.037, 0.125, '#efe6d6', { at: [0.0665, 0, 0.0665] }, 0),
  hidden: (s: Shape) => star(s, [0, 0.017, 0], 0.185, GOLD, [-HALF, 0, 0]).tube(0.115, 0.115, 0.035, '#fff3b0', {}, 18),
};

export function miniShape(id: MiniId): Shape {
  const { series } = MINIS[id];
  const name = id.slice(series.length + 1);
  const s = new Shape();
  STANDS[series](s);
  const [model, w, h] =
    series === 'food' ? [snack(name as FoodMini), 0.37, 0.36] : series === 'pet' ? [petFigure(name as PetMini), 0.36, 0.32] : series === 'guest' ? [guestFigure(name as GuestMini), 0.34, 0.38] : [HIDDEN[name as HiddenMini](), 0.32, 0.38];
  return s.put(fitted(model as Shape, w as number, h as number), { at: [0, 0.034, 0] });
}

// ---------- 轉蛋機 ----------

const SHELLS = ['#ff5d73', '#ffd23f', '#4fc3f7', '#8be36a', '#b388ff', '#ff9f43'];
/** 一顆扭蛋：上半透白、下半有顏色 */
const egg = (s: Shape, at: Vec, r: number, color: string, tilt = 0): Shape => {
  const one = new Shape().ball(r, r, r, color, {}, 10).ball(r * 0.97, r * 0.75, r * 0.97, WHITE, { at: [0, r * 0.32, 0] }, 10).ring(r * 1.01, r * 0.09, color, { rot: FLAT });
  return s.put(one, { at, rot: [tilt, 0, tilt * 0.7] });
};

/** 轉蛋機：小貓耳朵的屋頂、裝滿扭蛋的櫥窗、大轉鈕和出蛋口。高 1.3；tiny 是隱藏版的迷你款 */
export function machine(s: Shape, tiny = false): Shape {
  const body = tiny ? '#7b5cff' : '#ff6f91';
  const trim = tiny ? '#ffd23f' : WHITE;
  s.box(0.66, 0.56, 0.5, body, { at: [0, 0.06, 0] }, 0.05).box(0.72, 0.07, 0.56, trim, {}, 0.03).box(0.72, 0.06, 0.56, trim, { at: [0, 0.6, 0] }, 0.03);
  // 櫥窗：後板、四根柱子和滿滿的扭蛋
  s.box(0.58, 0.46, 0.03, '#ffe9f0', { at: [0, 0.66, -0.2] }, 0.01);
  for (const x of SIDES) for (const z of SIDES) s.tube(0.022, 0.022, 0.46, trim, { at: [x * 0.29, 0.66, z * 0.21] }, 8);
  for (let row = 0; row < 4; row++) for (let i = 0; i < (row % 2 ? 4 : 5); i++) for (let deep = 0; deep < (row < 3 ? 2 : 1); deep++) egg(s, [(i - (row % 2 ? 1.5 : 2)) * 0.125, 0.725 + row * 0.098, 0.12 - deep * 0.15 - (row % 2) * 0.03], 0.062, SHELLS[(i * 2 + row + deep * 3) % 6]!, i * 1.3 + row);
  // 屋頂和耳朵
  s.box(0.74, 0.08, 0.58, trim, { at: [0, 1.11, 0] }, 0.03).ball(0.34, 0.12, 0.26, body, { at: [0, 1.18, 0] }, 18);
  if (tiny) s.put(starShape(0.13, 0.03, trim), { at: [0, 1.35, 0] });
  else for (const side of SIDES) s.tube(0.002, 0.085, 0.15, body, { at: [side * 0.2, 1.23, 0], rot: [0, 0, side * -0.25], scale: [1, 1, 0.6] }, 10).tube(0.002, 0.05, 0.1, '#ffd0dc', { at: [side * 0.2, 1.235, 0.03], rot: [0, 0, side * -0.25], scale: [1, 1, 0.5] }, 10);
  // 轉鈕、投幣孔、出蛋口
  s.tube(0.11, 0.11, 0.03, trim, { at: [-0.12, 0.42, 0.25], rot: FLAT }, 20).box(0.17, 0.045, 0.045, '#ffd23f', { at: [-0.12, 0.3975, 0.295], rot: [0, 0, 0.5] }, 0.015);
  s.box(0.1, 0.13, 0.02, trim, { at: [0.16, 0.36, 0.25] }, 0.008).box(0.012, 0.07, 0.01, INK, { at: [0.16, 0.39, 0.262] }, 0);
  s.box(0.26, 0.17, 0.03, INK, { at: [-0.02, 0.1, 0.245] }, 0.02).box(0.3, 0.03, 0.1, trim, { at: [-0.02, 0.08, 0.28] }, 0.012);
  if (!tiny) egg(s, [-0.02, 0.165, 0.29], 0.055, '#ffd23f', 0.5);
  return s;
}

// ---------- 展示架 ----------

let shown: readonly MiniId[] = [];
/** 換上新的收藏；有變回傳 true */
export function setMinis(got: readonly MiniId[]): boolean {
  if (got.join() === shown.join()) return false;
  shown = [...got];
  return true;
}

/** 這座架子的第 i 格：有小模型就擺上去，還沒轉到的只有一個小圓墊 */
function put(s: Shape, rack: keyof typeof CASES, i: number, at: Vec, size: number, turn = 0): void {
  const [from, to] = CASES[rack];
  const id = from + i < to ? shown[from + i] : undefined;
  if (id) s.put(roughly(() => miniShape(id)), { at, rot: [0, turn, 0], scale: [size, size, size] });
  else s.tube(0.09, 0.09, 0.008, '#e6d3bf', { at }, 12);
}

export const CASE_MODELS: Record<keyof typeof CASES, Build> = {
  miniRack(s, glow) {
    // 站起來的大扭蛋：下半是顏色，中間切開三層架子
    s.tube(0.5, 0.42, 0.09, '#ff6f91', { scale: [1.3, 1, 0.5] }, 24).box(1.2, 0.06, 0.44, WHITE, { at: [0, 0.09, 0] }, 0.02);
    s.box(1.2, 1.3, 0.05, '#fff1e2', { at: [0, 0.12, -0.19] }, 0.02);
    for (const side of SIDES) s.box(0.05, 1.26, 0.42, side < 0 ? '#4fc3f7' : '#ffd23f', { at: [side * 0.6, 0.12, 0] }, 0.02);
    for (const y of [0.55, 0.97]) s.box(1.16, 0.035, 0.4, WHITE, { at: [0, y, 0] }, 0.012);
    s.box(1.26, 0.05, 0.46, WHITE, { at: [0, 1.38, 0] }, 0.02).ball(0.6, 0.12, 0.2, '#ff6f91', { at: [0, 1.52, 0] }, 22);
    egg(s, [0, 1.62, 0.14], 0.1, '#ffd23f', 0.3);
    for (const side of SIDES) egg(s, [side * 0.3, 1.55, 0.16], 0.065, side < 0 ? '#8be36a' : '#b388ff', side);
    for (const y of [0.52, 0.94, 1.35]) for (const x of [-0.36, 0, 0.36]) glow.ball(0.018, 0.014, 0.018, '#fff3b0', { at: [x, y, 0.16] }, 6);
    for (let i = 0; i < 12; i++) put(s, 'miniRack', i, [((i % 4) - 1.5) * 0.285, 0.15 + (2 - Math.floor(i / 4)) * 0.42 + (i < 8 ? 0.017 : 0), 0.03], 0.88, ((i % 4) - 1.5) * -0.08);
  },
  miniHouse(s, glow) {
    // 切開一面的娃娃屋：兩層四間房，每間的壁紙和擺設都不一樣
    s.box(1.62, 0.07, 0.6, '#8fd46a', {}, 0.02).box(1.5, 0.05, 0.5, '#c98d54', { at: [0, 0.07, 0] }, 0.01);
    const papers = ['#ffd9e2', '#d6ecff', '#fff0b8', '#dcf3d0'];
    for (let room = 0; room < 4; room++) {
      const [x, y] = [room % 2 ? 0.37 : -0.37, room < 2 ? 0.72 : 0.12];
      s.box(0.72, 0.56, 0.03, papers[room]!, { at: [x, y, -0.23] }, 0);
      for (let i = 0; i < 5; i++) s.box(0.012, 0.56, 0.034, WHITE, { at: [x - 0.28 + i * 0.14, y, -0.23] }, 0);
      s.box(0.16, 0.17, 0.02, '#9fe0ff', { at: [x, y + 0.34, -0.212] }, 0).ring(0.09, 0.012, WHITE, { at: [x, y + 0.425, -0.205] });
    }
    for (const x of [-0.75, 0, 0.75]) s.box(0.05, 1.2, 0.48, '#fff6ee', { at: [x, 0.12, 0] }, 0.008);
    s.box(1.5, 0.05, 0.48, '#c98d54', { at: [0, 0.69, 0] }, 0.008).box(1.56, 0.05, 0.5, '#c98d54', { at: [0, 1.3, 0] }, 0.008);
    // 兩片屋頂、瓦片、煙囪和小天窗
    for (const side of SIDES) {
      s.box(0.95, 0.06, 0.58, '#e8605f', { at: [side * 0.41, 1.49, 0], rot: [0, 0, side * -0.45] }, 0.012);
      for (let i = 0; i < 4; i++) s.box(0.04, 0.03, 0.6, '#ff8a80', { at: [side * (0.12 + i * 0.2), 1.655 - i * 0.097, 0], rot: [0, 0, side * -0.45] }, 0.008);
    }
    s.box(0.7, 0.2, 0.02, '#fff3df', { at: [0, 1.34, 0.2] }, 0).box(0.36, 0.14, 0.02, '#fff3df', { at: [0, 1.52, 0.2] }, 0);
    glow.ball(0.07, 0.07, 0.02, '#ffe98a', { at: [0, 1.5, 0.215] }, 14);
    s.ring(0.075, 0.014, WHITE, { at: [0, 1.5, 0.22] }).box(0.14, 0.26, 0.14, '#c96f5f', { at: [0.45, 1.55, -0.08] }, 0.01).box(0.18, 0.04, 0.18, WHITE, { at: [0.45, 1.8, -0.08] }, 0.008);
    for (const side of SIDES) for (let i = 0; i < 3; i++) flower(s, [side * (0.62 + i * 0.07), 0.12, 0.26], 0.035, ['#ff8fb6', WHITE, '#ffd23f'][i]!);
    for (const [x, y] of [[-0.37, 1.24], [0.37, 1.24], [-0.37, 0.64], [0.37, 0.64]] as const) glow.ball(0.035, 0.03, 0.035, '#ffe98a', { at: [x, y, 0.05] }, 8);
    for (let i = 0; i < 16; i++) {
      const [room, n] = [Math.floor(i / 4), i % 4];
      put(s, 'miniHouse', i, [(room % 2 ? 0.37 : -0.37) + (n - 1.5) * 0.175, room < 2 ? 0.74 : 0.12, n % 2 ? 0.12 : -0.05], 0.74);
    }
  },
  miniTower(s, glow, _deco, move) {
    // 三層旋轉蛋糕塔，每層的邊都不一樣，頂端一顆發光的大扭蛋
    s.tube(0.5, 0.6, 0.12, '#7b5cff', {}, 28).tube(0.42, 0.46, 0.05, '#ffd23f', { at: [0, 0.12, 0] }, 28);
    around(10, (a) => glow.ball(0.028, 0.028, 0.028, '#fff3b0', { at: [Math.sin(a) * 0.555, 0.065, Math.cos(a) * 0.555] }, 7));
    const levels = [[0.02, 0.66, '#ffb3cf', 6], [0.56, 0.48, '#b8e6ff', 4], [1.06, 0.3, '#fff0a6', 2]] as const;
    let slot = 0;
    for (const [level, [y, r, color, count]] of levels.entries()) {
      move.tube(r, r * 0.94, 0.05, color, { at: [0, y, 0] }, 28).tube(0.05, 0.06, 0.52, WHITE, { at: [0, y, 0] }, 12);
      around(18 - level * 5, (a) => {
        const at: Vec = [Math.sin(a) * r, y + 0.02, Math.cos(a) * r];
        if (level === 0) move.ball(0.06, 0.035, 0.06, WHITE, { at }, 8);
        else if (level === 1) move.box(0.07, 0.07, 0.03, '#4fc3f7', { at: [at[0], y - 0.01, at[2]], rot: [0, a, 0.78] }, 0);
        else move.tube(0.001, 0.03, 0.06, '#ff9f43', { at: [at[0], y + 0.045, at[2]] }, 6);
      });
      around(count, (a) => put(move, 'miniTower', slot++, [Math.sin(a + level) * (r - (count === 2 ? 0.14 : 0.18)), y + 0.05, Math.cos(a + level) * (r - (count === 2 ? 0.14 : 0.18))], count === 2 ? 0.8 : 0.95, a + level));
    }
    egg(move, [0, 1.66, 0], 0.12, '#ff6f91', 0.2);
    around(5, (a) => move.put(starShape(0.045, 0.012, '#ffe07a'), { at: [Math.sin(a) * 0.17, 1.66, Math.cos(a) * 0.17], rot: [0, a, 0] }));
  },
};
