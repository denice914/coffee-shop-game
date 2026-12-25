// 第二輪家具（二）：花園溫室、冬日小屋、魔法城堡、海洋世界、復古懷舊各補 9 件，每件外形都不同。
// 大型擺設會動的部分畫在 move 裡，原點是 furniture.ts 寫的 motion.at。
import type { GardenPlusKind, MagicPlusKind, OceanPlusKind, RetroPlusKind, WinterPlusKind } from '../furniture.ts';
import { GOLD, WHITE, glassJar, heart, ring, star, type Build } from './parts.ts';
import { diningSet, type DiningLook } from './seats.ts';
import { Shape } from './shape.ts';
import { swim } from './stirring.ts';

const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];
const FACE_X: [number, number, number] = [0, HALF, 0];

/** 一朵小花：五片花瓣加花心，正面朝 +z */
function flower(s: Shape, at: [number, number, number], r: number, petal: string, middle = '#ffd23f'): void {
  ring(5, (a) => s.ball(r, r * 0.6, r * 0.3, petal, { at: [at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r, at[2]], rot: [0, 0, a] }, 8));
  s.ball(r * 0.6, r * 0.6, r * 0.4, middle, { at: [at[0], at[1], at[2] + r * 0.2] }, 8);
}

// ---------- 花園溫室 ----------

const IRON = '#2f4a3a';
const IRON_LIGHT = '#4f7a5a';
const ROSE = '#ff6f91';
const PETAL = '#ffb3c7';
const LEAF = '#4fbf5a';
const TERRA = '#d9774a';
const WICKER = '#d8a35f';
const WICKER_DARK = '#a8743a';
const SOIL = '#6b4a30';

const IRON_DINING: DiningLook = {
  forms: { rug: 'leaf', table: 'pedestal' },
  rug: [LEAF, '#bfeaa0'], top: WHITE, edge: IRON, leg: IRON,
  chair(s) {
    // 深綠鐵藝椅：細細的彎腳，椅背是捲曲的鐵線和一朵玫瑰
    for (const [x, z] of [[-0.18, -0.2], [0.18, -0.2], [-0.18, 0.2], [0.18, 0.2]] as const) s.tube(0.018, 0.025, 0.42, IRON, { at: [x, 0, z], rot: [z * 0.3, 0, -x * 0.3] }, 6);
    s.tube(0.26, 0.26, 0.04, IRON, { at: [0, 0.4, 0] }, 18).tube(0.23, 0.23, 0.06, PETAL, { at: [0, 0.44, 0] }, 18);
    for (const z of [-0.2, 0.2]) s.tube(0.016, 0.016, 0.62, IRON, { at: [-0.22, 0.42, z] }, 6);
    s.ring(0.22, 0.016, IRON, { at: [-0.22, 1.02, 0], rot: FACE_X }, Math.PI);
    for (const [y, z, r] of [[0.65, -0.08, 0.08], [0.65, 0.08, 0.08], [0.82, 0, 0.07]] as const) s.ring(r, 0.012, IRON_LIGHT, { at: [-0.22, y, z], rot: FACE_X });
    flower(s, [0, 0, 0], 0.05, ROSE);
    s.put(new Shape().ball(0.07, 0.07, 0.07, ROSE, {}, 10).ball(0.05, 0.03, 0.06, LEAF, { at: [0, -0.07, 0.05] }, 8), { at: [-0.22, 1.15, 0] });
  },
  center: () => new Shape().tube(0.03, 0.035, 0.08, '#cfeaff', {}, 10).ball(0.035, 0.035, 0.035, ROSE, { at: [0, 0.12, 0] }, 8).ball(0.03, 0.03, 0.03, PETAL, { at: [0.03, 0.1, 0.02] }, 8),
};

const WICKER_DINING: DiningLook = {
  forms: { rug: 'fringe', table: 'drum' },
  rug: [WICKER_DARK, '#fff0d0'], top: WICKER, edge: WICKER_DARK, leg: WICKER_DARK,
  chair(s) {
    // 孔雀藤椅：圓桶底座，背後展開一大片扇形的編織靠背
    s.tube(0.26, 0.3, 0.38, WICKER, {}, 18);
    for (let i = 0; i < 4; i++) s.ring(0.27 + i * 0.01, 0.012, WICKER_DARK, { at: [0, 0.05 + i * 0.1, 0], rot: FLAT });
    s.tube(0.27, 0.27, 0.1, '#fff0d0', { at: [0, 0.38, 0] }, 18);
    for (let i = 0; i < 11; i++) {
      const a = -1.3 + i * 0.26;
      s.box(0.05, 0.8, 0.1, i % 2 ? WICKER : WICKER_DARK, { at: [-0.25, 0.42, Math.sin(a) * 0.05], rot: [a * 0.75, 0, 0.12] }, 0.02);
    }
    s.ring(0.62, 0.03, WICKER_DARK, { at: [-0.3, 0.42, 0], rot: FACE_X }, Math.PI);
  },
  center: () => new Shape().tube(0.05, 0.04, 0.04, WICKER, {}, 10).ball(0.02, 0.02, 0.02, '#ff5a3a', { at: [0, 0.05, 0] }, 6).ball(0.02, 0.02, 0.02, '#ffd23f', { at: [0.02, 0.05, 0.02] }, 6),
};

export const GARDEN_PLUS_MODELS: Record<GardenPlusKind, Build> = {
  ironDining: (s) => diningSet(s, IRON_DINING),
  wickerDining: (s) => diningSet(s, WICKER_DINING),

  pressedFrame(s) {
    // 白色木框裡夾著壓乾的花和葉子，排成三排
    s.box(0.9, 0.7, 0.04, WHITE, {}, 0.02).box(0.78, 0.58, 0.02, '#fff8e8', { at: [0, 0.06, 0.03] }, 0.01);
    const colors = [ROSE, '#a86fe8', '#ffd23f', '#5fb6e8'];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) {
      const [x, y] = [-0.24 + i * 0.24, 0.48 - row * 0.28];
      flower(s, [x, y, 0.05], 0.035, colors[(row + i) % 4]!);
      s.box(0.008, 0.12, 0.008, LEAF, { at: [x, y - 0.14, 0.05] }, 0);
      s.ball(0.03, 0.012, 0.004, LEAF, { at: [x + 0.03, y - 0.08, 0.05], rot: [0, 0, -0.6] }, 6);
    }
  },
  birdcageWall(s) {
    // 掛勾上吊著圓頂鳥籠，裡面有一隻小黃鳥站在鞦韆上，籠子外纏著花藤
    s.box(0.04, 0.04, 0.2, IRON, { at: [0, 0.95, 0.1] }, 0.01).tube(0.006, 0.006, 0.1, IRON, { at: [0, 0.85, 0.2] }, 4);
    s.ring(0.03, 0.006, GOLD, { at: [0, 0.83, 0.2] });
    s.tube(0.22, 0.22, 0.03, GOLD, { at: [0, 0.05, 0.2] }, 18);
    ring(12, (a) => s.tube(0.005, 0.005, 0.55, GOLD, { at: [Math.cos(a) * 0.21, 0.08, 0.2 + Math.sin(a) * 0.21] }, 4));
    s.ball(0.22, 0.2, 0.22, GOLD, { at: [0, 0.6, 0.2], scale: [0.22, 0.2, 0.22] }, 12);
    s.box(0.2, 0.01, 0.01, GOLD, { at: [0, 0.3, 0.2] }, 0).ball(0.05, 0.05, 0.04, '#ffd23f', { at: [0, 0.36, 0.2] }, 8).ball(0.03, 0.03, 0.03, '#ffd23f', { at: [0.04, 0.42, 0.2] }, 6);
    for (let i = 0; i < 7; i++) s.ball(0.04, 0.025, 0.015, LEAF, { at: [Math.cos(i) * 0.23, 0.1 + i * 0.08, 0.2 + Math.sin(i) * 0.23] }, 6);
    flower(s, [0.15, 0.2, 0.4], 0.03, ROSE);
  },
  wateringCan(s) {
    // 圓肚澆水壺，長長的壺嘴前端是蓮蓬頭
    s.tube(0.11, 0.12, 0.2, '#5fb6e8', {}, 16).ball(0.11, 0.04, 0.11, '#5fb6e8', { at: [0, 0.2, 0] }, 14);
    s.tube(0.018, 0.025, 0.28, '#5fb6e8', { at: [0.08, 0.06, 0], rot: [0, 0, -0.85] }, 8).tube(0.045, 0.02, 0.04, '#4a9ad0', { at: [0.29, 0.23, 0], rot: [0, 0, -0.85] }, 10);
    s.ring(0.09, 0.015, '#4a9ad0', { at: [-0.06, 0.2, 0] }, Math.PI);
    flower(s, [0, 0.1, 0.12], 0.03, WHITE);
  },
  seedBox(s) {
    // 打開的木盒，分成格子裝種子包，有一包冒出小芽
    s.box(0.4, 0.08, 0.28, WICKER, {}, 0.01).box(0.4, 0.22, 0.02, WICKER_DARK, { at: [0, 0.08, -0.15], rot: [-0.35, 0, 0] }, 0.01);
    for (let i = 0; i < 4; i++) {
      const x = -0.15 + i * 0.1;
      s.box(0.08, 0.13, 0.015, ['#ffe08a', '#ffc0cb', '#c0e8ff', '#d0f0c0'][i]!, { at: [x, 0.04, 0], rot: [-0.15, 0, 0] }, 0.003);
      flower(s, [x, 0.12, 0.02], 0.018, [ROSE, '#a86fe8', '#ff9a3d', '#5fb6e8'][i]!);
    }
    s.box(0.004, 0.08, 0.004, LEAF, { at: [0.15, 0.12, 0.08] }, 0).ball(0.025, 0.01, 0.015, LEAF, { at: [0.17, 0.2, 0.08], rot: [0, 0, -0.5] }, 6);
  },

  potBed(s) {
    // 側躺的大陶盆，裡面鋪滿花瓣軟墊，盆緣探出幾朵花
    s.tube(0.42, 0.34, 0.5, TERRA, {}, 20).tube(0.45, 0.45, 0.08, '#e8875a', { at: [0, 0.48, 0] }, 20);
    s.tube(0.38, 0.38, 0.22, PETAL, { at: [0, 0.1, 0] }, 20).ball(0.36, 0.06, 0.36, '#ffd0dc', { at: [0, 0.32, 0] }, 14);
    for (const [x, z, c] of [[-0.35, -0.2, ROSE], [0.3, -0.28, '#ffd23f'], [0.05, -0.4, '#a86fe8']] as const) {
      s.box(0.012, 0.3, 0.012, LEAF, { at: [x, 0.5, z] }, 0);
      flower(s, [x, 0.82, z], 0.05, c);
    }
    for (let i = 0; i < 6; i++) s.ball(0.05, 0.02, 0.03, PETAL, { at: [Math.cos(i) * 0.55, 0.02, Math.sin(i) * 0.5] }, 6);
  },
  gardenKennel(s) {
    // 白色木板狗屋，屋頂長滿草和花，門上掛一塊骨頭名牌
    s.box(0.85, 0.7, 0.8, WHITE, {}, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.86, 0.015, 0.81, '#e8e0d0', { at: [0, 0.1 + i * 0.13, 0] }, 0);
    s.box(0.4, 0.48, 0.02, SOIL, { at: [0, 0, 0.4] }, 0.15);
    for (const side of [-1, 1]) s.box(0.65, 0.08, 0.95, LEAF, { at: [side * 0.25, 0.92, 0], rot: [0, 0, side * -0.6] }, 0.03);
    for (let i = 0; i < 8; i++) flower(s, [-0.4 + i * 0.11, 0.95 - Math.abs(-0.4 + i * 0.11) * 0.68 + 0.08, 0.3 - (i % 3) * 0.25], 0.035, [ROSE, '#ffd23f', WHITE][i % 3]!);
    const bone = new Shape().box(0.2, 0.05, 0.02, WHITE, {}, 0.01);
    for (const x of [-0.11, 0.11]) for (const y of [-0.015, 0.035]) bone.ball(0.03, 0.03, 0.015, WHITE, { at: [x, y, 0] }, 6);
    s.put(bone, { at: [0, 0.55, 0.42] });
  },
  swingArbor(s, _glow, _deco, move) {
    // 拱形花架上爬滿玫瑰，中間吊一座有坐墊的木鞦韆前後輕輕盪
    for (const side of [-1, 1]) {
      s.box(0.1, 2.2, 0.1, WHITE, { at: [side * 0.9, 0, -0.5] }, 0.02).box(0.1, 2.2, 0.1, WHITE, { at: [side * 0.9, 0, 0.5] }, 0.02);
      for (let i = 0; i < 5; i++) s.box(0.04, 0.04, 1.0, WHITE, { at: [side * 0.9, 0.3 + i * 0.4, 0] }, 0.01);
    }
    s.ring(0.95, 0.06, WHITE, { at: [0, 2.2, 0], rot: [0, 0, 0] }, Math.PI).box(1.9, 0.06, 0.06, WHITE, { at: [0, 2.3, 0] }, 0.02);
    for (let i = 0; i < 22; i++) {
      const a = (i / 21) * Math.PI;
      s.ball(0.12, 0.08, 0.1, LEAF, { at: [Math.cos(a) * 0.95, 2.2 + Math.sin(a) * 0.95, (i % 3) * 0.15 - 0.15] }, 8);
      if (i % 2) s.ball(0.06, 0.06, 0.06, [ROSE, PETAL, WHITE][i % 3]!, { at: [Math.cos(a) * 0.95, 2.2 + Math.sin(a) * 0.95, 0.12] }, 8);
    }
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) s.ball(0.08, 0.06, 0.06, i % 2 ? LEAF : ROSE, { at: [side * 0.92, 0.2 + i * 0.35, 0.55] }, 8);
    for (const x of [-0.5, 0.5]) move.tube(0.012, 0.012, 1.7, '#c9b07a', { at: [x, -1.7, 0] }, 4);
    move.box(1.15, 0.06, 0.45, WICKER, { at: [0, -1.75, 0] }, 0.02).box(1.0, 0.08, 0.38, PETAL, { at: [0, -1.69, 0] }, 0.04);
    for (let i = 0; i < 6; i++) move.ball(0.05, 0.05, 0.04, [ROSE, '#ffd23f'][i % 2]!, { at: [-0.5 + (i % 2) * 1.0, -1.5 + Math.floor(i / 2) * 0.35, 0] }, 6);
  },
};

// ---------- 冬日小屋 ----------

const SNOW = '#f4faff';
const ICE = '#bfe8ff';
const BERRY = '#d8344a';
const PINE = '#2f8a5a';
const KNIT_RED = '#e8505a';
const KNIT_CREAM = '#fff0dc';
const COCOA = '#7a4a2a';

const SKI_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'four' },
  rug: [ICE, SNOW], top: SNOW, edge: '#3f6fd8', leg: '#3f6fd8',
  chair(s) {
    // 兩片彎頭滑雪板當椅腳和扶手，椅背是交叉的兩支雪杖
    for (const z of [-0.2, 0.2]) {
      s.box(0.8, 0.04, 0.12, z < 0 ? '#ff5a5a' : '#3f6fd8', { at: [0, 0, z] }, 0.02).box(0.14, 0.04, 0.12, z < 0 ? '#ff5a5a' : '#3f6fd8', { at: [0.42, 0.02, z], rot: [0, 0, 0.6] }, 0.02);
      s.box(0.06, 0.38, 0.06, '#c0c8d8', { at: [0, 0.04, z] }, 0.02);
    }
    s.box(0.55, 0.1, 0.55, SNOW, { at: [0, 0.38, 0] }, 0.05);
    for (const side of [-1, 1]) s.tube(0.016, 0.016, 0.9, '#5a5a6a', { at: [-0.25, 0.4, side * 0.22], rot: [side * -0.45, 0, 0] }, 6).ring(0.06, 0.012, '#5a5a6a', { at: [-0.25, 0.42, side * 0.12], rot: FLAT });
    s.box(0.06, 0.3, 0.5, KNIT_RED, { at: [-0.25, 0.75, 0] }, 0.04);
  },
  center: () => new Shape().ball(0.05, 0.05, 0.05, SNOW, { at: [0, 0.05, 0] }, 8).ball(0.035, 0.035, 0.035, SNOW, { at: [0, 0.12, 0] }, 8).tube(0.001, 0.008, 0.03, '#ff9a3d', { at: [0, 0.12, 0.03], rot: FLAT }, 4),
};

const KNIT_DINING: DiningLook = {
  forms: { rug: 'round', table: 'oval' },
  rug: [KNIT_RED, KNIT_CREAM], top: KNIT_CREAM, edge: KNIT_RED, leg: '#9a6a4a',
  chair(s) {
    // 穿了毛線套的圓凳，靠背是一顆大毛球，插著兩根棒針
    s.tube(0.27, 0.28, 0.45, KNIT_RED, {}, 18);
    for (let i = 0; i < 5; i++) s.ring(0.28, 0.03, i % 2 ? KNIT_CREAM : KNIT_RED, { at: [0, 0.05 + i * 0.09, 0], rot: FLAT });
    s.ball(0.27, 0.06, 0.27, KNIT_CREAM, { at: [0, 0.46, 0] }, 14);
    s.ball(0.32, 0.32, 0.3, '#5fb6e8', { at: [-0.3, 0.92, 0] }, 14);
    for (let i = 0; i < 6; i++) s.ring(0.3, 0.012, '#4a9ad0', { at: [-0.3, 0.92, 0], rot: [i * 0.5, i * 0.6, 0] });
    for (const side of [-1, 1]) s.tube(0.012, 0.012, 0.7, '#c9935a', { at: [-0.2, 0.75, side * 0.1], rot: [side * 0.4, 0, 0.5] }, 5).ball(0.03, 0.03, 0.03, '#ffd23f', { at: [-0.5, 1.33, side * 0.36] }, 6);
  },
  center: () => new Shape().ball(0.05, 0.05, 0.05, KNIT_RED, { at: [0, 0.05, 0] }, 10).tube(0.004, 0.004, 0.1, '#c9935a', { at: [0, 0.05, 0], rot: [0.5, 0, 0.5] }, 4),
};

export const WINTER_PLUS_MODELS: Record<WinterPlusKind, Build> = {
  skiDining: (s) => diningSet(s, SKI_DINING),
  knitDining: (s) => diningSet(s, KNIT_DINING),

  flakeWall(s) {
    // 一大片六角雪花，每支分岔都有小枝，正中間一顆藍寶石
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const arm = new Shape().box(0.05, 0.42, 0.03, SNOW, {}, 0.01);
      for (const y of [0.18, 0.3]) for (const side of [-1, 1]) arm.box(0.03, 0.14 - y * 0.15, 0.03, ICE, { at: [0, y, 0], rot: [0, 0, side * 0.8] }, 0.01);
      arm.ball(0.035, 0.035, 0.02, ICE, { at: [0, 0.43, 0] }, 6);
      s.put(arm, { at: [0, 0.45, 0.03], rot: [0, 0, a] });
    }
    s.ball(0.07, 0.07, 0.04, '#4fa8e8', { at: [0, 0.45, 0.06] }, 10);
  },
  mittenWall(s) {
    // 一條繩子掛著四隻不同花色的手套，用木夾子夾住
    s.tube(0.006, 0.006, 1.3, '#c9a07a', { at: [-0.65, 0.5, 0.03], rot: [0, 0, -HALF] }, 4);
    [KNIT_RED, '#5fb6e8', '#3fbf7a', '#ffd23f'].forEach((c, i) => {
      const x = -0.48 + i * 0.32;
      const mit = new Shape().box(0.2, 0.26, 0.05, c, {}, 0.08).box(0.08, 0.12, 0.05, c, { at: [0.12, 0.05, 0], rot: [0, 0, -0.5] }, 0.04);
      mit.box(0.22, 0.06, 0.06, KNIT_CREAM, { at: [0, 0.24, 0] }, 0.02);
      if (i % 2) mit.put(heart(0.06, 0.01, KNIT_CREAM), { at: [0, 0.1, 0.03] });
      else for (let k = 0; k < 3; k++) mit.box(0.18, 0.015, 0.052, KNIT_CREAM, { at: [0, 0.05 + k * 0.06, 0] }, 0);
      s.put(mit, { at: [x, 0.16, 0.04], rot: [0, 0, (i % 2 ? 1 : -1) * 0.1] });
      s.box(0.03, 0.08, 0.04, '#b98652', { at: [x, 0.44, 0.05] }, 0.01);
    });
  },
  snowLantern(s, glow) {
    // 雪堆成的燈座上一盞鐵框提燈，燈罩頂蓋著一層雪
    s.ball(0.15, 0.06, 0.12, SNOW, { at: [0, 0.02, 0] }, 12);
    s.box(0.16, 0.03, 0.16, '#3a3a44', { at: [0, 0.05, 0] }, 0.01);
    for (const [x, z] of [[-0.07, -0.07], [0.07, -0.07], [-0.07, 0.07], [0.07, 0.07]] as const) s.box(0.015, 0.22, 0.015, '#3a3a44', { at: [x, 0.08, z] }, 0);
    glow.tube(0.03, 0.03, 0.1, '#ffcf6a', { at: [0, 0.1, 0] }, 10).ball(0.02, 0.04, 0.02, '#ffe08a', { at: [0, 0.23, 0] }, 6);
    s.tube(0.02, 0.12, 0.08, '#3a3a44', { at: [0, 0.3, 0] }, 4).ball(0.1, 0.035, 0.1, SNOW, { at: [0, 0.35, 0] }, 10);
    s.ring(0.03, 0.008, '#3a3a44', { at: [0, 0.42, 0] });
  },
  cocoaMugs(s) {
    // 兩只馬克杯，可可上浮著棉花糖，一只杯上套著毛線杯套
    for (const [x, c, z] of [[-0.09, KNIT_RED, 0], [0.1, '#5fb6e8', 0.03]] as const) {
      s.tube(0.07, 0.065, 0.14, c, { at: [x, 0, z] }, 14).tube(0.062, 0.062, 0.01, COCOA, { at: [x, 0.13, z] }, 14);
      s.ring(0.04, 0.012, c, { at: [x + 0.08, 0.07, z] });
      for (let i = 0; i < 3; i++) s.box(0.03, 0.025, 0.03, i % 2 ? '#ffd0dc' : WHITE, { at: [x - 0.02 + i * 0.02, 0.14, z + (i - 1) * 0.02], rot: [0, i, 0] }, 0.008);
    }
    for (let i = 0; i < 3; i++) s.ring(0.071, 0.01, KNIT_CREAM, { at: [-0.09, 0.03 + i * 0.035, 0], rot: FLAT });
  },

  iglooBed(s) {
    // 雪磚堆成的冰屋，前面有一個小拱門可以鑽進去
    s.ball(0.48, 0.48, 0.48, SNOW, {}, 18);
    for (let i = 1; i < 5; i++) s.ring(0.48 * Math.cos((i * 0.35)), 0.012, ICE, { at: [0, 0.48 * Math.sin(i * 0.35), 0], rot: FLAT });
    for (let i = 0; i < 10; i++) s.box(0.012, 0.1, 0.012, ICE, { at: [Math.cos(i * 0.63) * 0.47, 0.02, Math.sin(i * 0.63) * 0.47] }, 0);
    s.ring(0.22, 0.08, SNOW, { at: [0, 0, 0.42] }, Math.PI).tube(0.19, 0.19, 0.03, '#4a6a8a', { at: [0, 0.02, 0.45], rot: FLAT }, 16);
    s.tube(0.52, 0.55, 0.03, SNOW, {}, 24);
    s.tube(0.25, 0.25, 0.04, '#7fc8ff', { at: [0, 0.03, 0.15] }, 14);
  },
  knitBed(s) {
    // 毛線織的圓籃狗窩，邊緣是粗粗的麻花辮，旁邊滾著一顆毛線球
    s.tube(0.46, 0.42, 0.18, KNIT_RED, {}, 20).tube(0.38, 0.38, 0.1, KNIT_CREAM, { at: [0, 0.08, 0] }, 20);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      s.ball(0.1, 0.09, 0.08, i % 2 ? KNIT_RED : '#c83a44', { at: [Math.cos(a) * 0.44, 0.24, Math.sin(a) * 0.44], rot: [0, -a, i % 2 ? 0.5 : -0.5] }, 8);
    }
    s.ball(0.11, 0.11, 0.11, '#5fb6e8', { at: [0.5, 0.11, 0.42] }, 12);
    for (let i = 0; i < 4; i++) s.ring(0.11, 0.008, '#4a9ad0', { at: [0.5, 0.11, 0.42], rot: [i, i * 0.7, 0] });
    s.tube(0.006, 0.006, 0.3, '#5fb6e8', { at: [0.5, 0.02, 0.42], rot: [HALF, 0, -0.6] }, 4);
  },
  skateRink(s, _glow, _deco, move) {
    // 圓形冰面旋轉台，雪人、小企鵝和小鹿在上面繞圈溜冰，旁邊插著雪松
    s.tube(1.0, 1.0, 0.12, '#8a5a35', {}, 32);
    for (let i = 0; i < 6; i++) s.put(new Shape().tube(0.001, 0.18, 0.5, PINE, { at: [0, 0.15, 0] }, 8).tube(0.001, 0.13, 0.35, PINE, { at: [0, 0.45, 0] }, 8).ball(0.05, 0.02, 0.05, SNOW, { at: [0, 0.78, 0] }, 6), { at: [Math.cos(i * 1.05 + 0.5) * 0.92, 0.12, Math.sin(i * 1.05 + 0.5) * 0.92] });
    move.tube(0.85, 0.85, 0.03, ICE, {}, 32).ring(0.85, 0.03, SNOW, { rot: FLAT, at: [0, 0.03, 0] });
    // 雪人
    move.ball(0.2, 0.2, 0.2, SNOW, { at: [0.55, 0.2, 0] }, 12).ball(0.14, 0.14, 0.14, SNOW, { at: [0.55, 0.5, 0] }, 12);
    move.tube(0.001, 0.025, 0.12, '#ff9a3d', { at: [0.55, 0.5, 0.13], rot: FLAT }, 6).tube(0.1, 0.1, 0.12, '#2a2a33', { at: [0.55, 0.6, 0] }, 12).tube(0.15, 0.15, 0.02, '#2a2a33', { at: [0.55, 0.6, 0] }, 12);
    move.ring(0.13, 0.035, KNIT_RED, { at: [0.55, 0.38, 0], rot: FLAT });
    // 企鵝
    move.ball(0.11, 0.16, 0.1, '#2a2a33', { at: [-0.3, 0.18, 0.45] }, 12).ball(0.08, 0.12, 0.06, WHITE, { at: [-0.3, 0.17, 0.5] }, 10).tube(0.001, 0.025, 0.06, '#ff9a3d', { at: [-0.3, 0.27, 0.56], rot: FLAT }, 4);
    // 小鹿
    move.ball(0.2, 0.12, 0.1, '#c98a52', { at: [-0.3, 0.32, -0.45] }, 12).ball(0.08, 0.09, 0.07, '#c98a52', { at: [-0.12, 0.46, -0.45] }, 10);
    for (const dx of [-0.42, -0.18]) move.tube(0.02, 0.02, 0.22, '#c98a52', { at: [dx, 0.04, -0.45] }, 5);
    for (const side of [-1, 1]) move.tube(0.008, 0.008, 0.12, '#7a4a2a', { at: [-0.12, 0.53, -0.45 + side * 0.04], rot: [side * 0.4, 0, 0.3] }, 4);
    move.ball(0.025, 0.025, 0.025, BERRY, { at: [-0.05, 0.45, -0.45] }, 6);
  },
};

// ---------- 魔法城堡 ----------

const STONE = '#b8b0c8';
const STONE_DARK = '#8a82a0';
const ROYAL = '#7a3fc8';
const ROYAL_LIGHT = '#b98aff';
const CRIMSON = '#d8344a';
const PARCH = '#f6e8c8';

const THRONE_DINING: DiningLook = {
  forms: { rug: 'fringe', table: 'oval' },
  rug: [CRIMSON, GOLD], top: PARCH, edge: GOLD, leg: GOLD,
  chair(s) {
    // 小王座：紅絨布坐墊、金色獅腳，高高的椅背頂著一頂皇冠
    for (const [x, z] of [[-0.2, -0.22], [0.2, -0.22], [-0.2, 0.22], [0.2, 0.22]] as const) s.tube(0.04, 0.06, 0.36, GOLD, { at: [x, 0, z] }, 8).ball(0.06, 0.04, 0.06, GOLD, { at: [x, 0.02, z] }, 8);
    s.box(0.56, 0.12, 0.58, CRIMSON, { at: [0, 0.36, 0] }, 0.05);
    s.box(0.1, 0.9, 0.6, GOLD, { at: [-0.26, 0.4, 0] }, 0.04).box(0.04, 0.78, 0.48, CRIMSON, { at: [-0.2, 0.46, 0] }, 0.03);
    const crown = new Shape().tube(0.14, 0.12, 0.1, GOLD, {}, 12);
    ring(5, (a) => crown.tube(0.001, 0.03, 0.1, GOLD, { at: [Math.cos(a) * 0.13, 0.1, Math.sin(a) * 0.13] }, 5).ball(0.02, 0.02, 0.02, CRIMSON, { at: [Math.cos(a) * 0.13, 0.2, Math.sin(a) * 0.13] }, 5));
    s.put(crown, { at: [-0.26, 1.3, 0] });
    for (const side of [-1, 1]) s.box(0.5, 0.06, 0.08, GOLD, { at: [0.02, 0.58, side * 0.28] }, 0.03).ball(0.05, 0.05, 0.05, GOLD, { at: [0.25, 0.64, side * 0.28] }, 8);
  },
  center: () => new Shape().tube(0.04, 0.05, 0.03, GOLD, {}, 10).ball(0.04, 0.04, 0.04, ROYAL_LIGHT, { at: [0, 0.07, 0] }, 8),
};

const SPELL_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [ROYAL, ROYAL_LIGHT], top: PARCH, edge: ROYAL, leg: STONE_DARK,
  chair(s) {
    // 一疊厚厚的魔法書當座位，背後立著一本攤開的大書，書頁飄著星星
    [[0.14, ROYAL], [0.12, CRIMSON], [0.13, '#3f8a5a']].forEach(([h, c], i) => {
      const y = i * 0.14;
      s.box(0.58 - i * 0.04, h as number, 0.5 - i * 0.03, c as string, { at: [0, y, 0], rot: [0, i * 0.12, 0] }, 0.02);
      s.box(0.56 - i * 0.04, (h as number) - 0.03, 0.02, PARCH, { at: [0, y + 0.015, 0.25 - i * 0.015], rot: [0, i * 0.12, 0] }, 0);
    });
    s.box(0.5, 0.06, 0.46, ROYAL_LIGHT, { at: [0, 0.42, 0] }, 0.03);
    for (const side of [-1, 1]) {
      s.box(0.06, 0.7, 0.36, ROYAL, { at: [-0.28, 0.46, side * 0.18], rot: [side * 0.25, 0, 0] }, 0.02);
      s.box(0.03, 0.64, 0.32, PARCH, { at: [-0.24, 0.49, side * 0.17], rot: [side * 0.25, 0, 0] }, 0);
    }
    for (let i = 0; i < 4; i++) s.put(star(0.05, 0.02, GOLD), { at: [-0.2, 1.05 + i * 0.07, -0.2 + i * 0.13], rot: FACE_X });
  },
  center: () => new Shape().box(0.12, 0.03, 0.09, ROYAL, {}, 0.01).tube(0.004, 0.004, 0.1, '#8a5a35', { at: [0, 0.03, 0], rot: [0, 0, 0.4] }, 4).ball(0.012, 0.012, 0.012, GOLD, { at: [-0.04, 0.12, 0] }, 5),
};

export const MAGIC_PLUS_MODELS: Record<MagicPlusKind, Build> = {
  throneDining: (s) => diningSet(s, THRONE_DINING),
  spellDining: (s) => diningSet(s, SPELL_DINING),

  shieldWall(s) {
    // 尖底盾牌分成四格，紫金相間，中間一隻獨角獸頭的紋章，背後交叉兩把劍
    for (const side of [-1, 1]) s.box(0.04, 0.95, 0.02, '#d8dde6', { at: [0, -0.05, 0], rot: [0, 0, side * 0.7] }, 0.01);
    const shield = new Shape().box(0.6, 0.5, 0.05, GOLD, { at: [0, 0.35, 0] }, 0.03).tube(0.001, 0.3, 0.3, GOLD, { at: [0, 0.35, 0], rot: [0, 0, Math.PI], scale: [1, 1, 0.08] }, 4);
    shield.box(0.25, 0.22, 0.02, ROYAL, { at: [-0.14, 0.6, 0.03] }, 0).box(0.25, 0.22, 0.02, CRIMSON, { at: [0.14, 0.6, 0.03] }, 0);
    shield.box(0.25, 0.2, 0.02, CRIMSON, { at: [-0.14, 0.38, 0.03] }, 0).box(0.25, 0.2, 0.02, ROYAL, { at: [0.14, 0.38, 0.03] }, 0);
    shield.ball(0.1, 0.12, 0.04, WHITE, { at: [0, 0.55, 0.06] }, 10).tube(0.001, 0.02, 0.12, GOLD, { at: [0, 0.65, 0.08], rot: [0, 0, 0.3] }, 5);
    s.put(shield, { at: [0, 0.05, 0.03] });
  },
  wandRack(s, glow) {
    // 一塊雕花木架橫掛著四支形狀不同的魔杖，杖頭會發光
    s.box(0.95, 0.1, 0.06, '#6a3f2a', { at: [0, 0.4, 0] }, 0.03);
    for (const x of [-0.42, 0.42]) s.ball(0.06, 0.06, 0.04, GOLD, { at: [x, 0.45, 0.04] }, 8);
    const tips = [() => star(0.05, 0.02, GOLD), () => heart(0.06, 0.02, '#ff8fb3'), () => new Shape().ball(0.04, 0.04, 0.04, '#7fe0ff', {}, 8), () => new Shape().ball(0.03, 0.05, 0.03, ROYAL_LIGHT, {}, 6)];
    tips.forEach((tip, i) => {
      const x = -0.3 + i * 0.2;
      s.tube(0.012, 0.018, 0.5, ['#3a2a1a', WHITE, '#8a5a35', '#2a2a44'][i]!, { at: [x, -0.05, 0.06], rot: [0, 0, (i - 1.5) * 0.05] }, 6);
      s.box(0.05, 0.03, 0.04, '#6a3f2a', { at: [x, 0.36, 0.06] }, 0.01);
      glow.put(tip(), { at: [x, 0.5, 0.06] });
    });
  },
  spellCandles(s, glow) {
    // 一本攤開的書，三根長短不一的蠟燭浮在書上方
    for (const side of [-1, 1]) s.box(0.16, 0.025, 0.22, ROYAL, { at: [side * 0.08, 0, 0], rot: [0, 0, side * -0.1] }, 0.01).box(0.15, 0.02, 0.2, PARCH, { at: [side * 0.08, 0.02, 0], rot: [0, 0, side * -0.1] }, 0);
    for (const [x, y, h, z] of [[-0.1, 0.18, 0.12, -0.04], [0.02, 0.26, 0.18, 0.03], [0.12, 0.16, 0.09, -0.02]] as const) {
      s.tube(0.025, 0.025, h, PARCH, { at: [x, y, z] }, 10);
      s.ball(0.028, 0.012, 0.028, '#f0dca8', { at: [x, y + h, z] }, 8);
      glow.ball(0.016, 0.035, 0.016, '#ffb02e', { at: [x, y + h + 0.04, z] }, 6);
    }
    for (let i = 0; i < 5; i++) glow.ball(0.008, 0.008, 0.008, '#ffe08a', { at: [-0.12 + i * 0.06, 0.08 + (i % 2) * 0.04, 0.06] }, 4);
  },
  potionRack(s) {
    // 小木架上排著四瓶形狀不同的藥水：圓瓶、方瓶、細長瓶和愛心瓶
    s.box(0.45, 0.03, 0.18, '#6a3f2a', {}, 0.01).box(0.45, 0.03, 0.18, '#6a3f2a', { at: [0, 0.2, 0] }, 0.01);
    for (const x of [-0.21, 0.21]) s.box(0.03, 0.4, 0.18, '#6a3f2a', { at: [x, 0, 0] }, 0.01);
    s.ball(0.06, 0.06, 0.06, '#5fd66a', { at: [-0.12, 0.09, 0] }, 10).tube(0.015, 0.015, 0.05, '#e6f6ff', { at: [-0.12, 0.14, 0] }, 6);
    s.box(0.08, 0.1, 0.06, '#ff5a7a', { at: [0.05, 0.03, 0] }, 0.02).tube(0.015, 0.015, 0.04, '#e6f6ff', { at: [0.05, 0.13, 0] }, 6);
    s.tube(0.03, 0.04, 0.14, '#5fb6e8', { at: [0.15, 0.23, 0] }, 8).ball(0.02, 0.02, 0.02, '#8a5a35', { at: [0.15, 0.38, 0] }, 5);
    s.put(heart(0.09, 0.05, ROYAL_LIGHT), { at: [-0.08, 0.24, -0.02] }).tube(0.012, 0.012, 0.04, '#e6f6ff', { at: [-0.08, 0.33, 0] }, 6);
  },

  castleTower(s) {
    // 石頭城堡塔：兩層圓台，頂樓有城垛和尖頂旗子，塔身開了個拱門洞
    s.tube(0.48, 0.5, 0.6, STONE, {}, 20);
    for (let i = 0; i < 4; i++) s.ring(0.49, 0.012, STONE_DARK, { at: [0, 0.12 + i * 0.14, 0], rot: FLAT });
    s.tube(0.5, 0.5, 0.05, ROYAL, { at: [0, 0.58, 0] }, 20);
    s.ring(0.14, 0.04, STONE_DARK, { at: [0, 0.12, 0.48] }, Math.PI).box(0.28, 0.14, 0.02, '#3a2a4a', { at: [0, 0, 0.49] }, 0);
    s.tube(0.24, 0.26, 0.62, STONE, { at: [0, 0.62, -0.05] }, 16).tube(0.28, 0.28, 0.04, ROYAL_LIGHT, { at: [0, 1.22, -0.05] }, 16);
    ring(8, (a) => s.box(0.08, 0.1, 0.08, STONE, { at: [Math.cos(a) * 0.26, 1.26, -0.05 + Math.sin(a) * 0.26] }, 0.01));
    s.tube(0.001, 0.2, 0.3, ROYAL, { at: [0.3, 1.26, 0.3] }, 12);
    s.tube(0.008, 0.008, 0.25, GOLD, { at: [0.3, 1.55, 0.3] }, 4).box(0.14, 0.08, 0.01, CRIMSON, { at: [0.37, 1.7, 0.3] }, 0);
  },
  royalPillow(s) {
    // 金色流蘇大方枕，四角垂著穗子，枕頭上一頂小皇冠
    s.box(0.95, 0.2, 0.95, CRIMSON, {}, 0.1).box(0.85, 0.05, 0.85, '#e8506a', { at: [0, 0.18, 0] }, 0.05);
    for (const [x, z] of [[-0.46, -0.46], [0.46, -0.46], [-0.46, 0.46], [0.46, 0.46]] as const) s.ball(0.05, 0.05, 0.05, GOLD, { at: [x, 0.12, z] }, 8).tube(0.04, 0.02, 0.12, GOLD, { at: [x, 0, z] }, 8);
    s.ring(0.47, 0.015, GOLD, { at: [0, 0.2, 0], rot: FLAT, scale: [1, 1, 1] });
    const crown = new Shape().tube(0.08, 0.07, 0.06, GOLD, {}, 10);
    ring(5, (a) => crown.tube(0.001, 0.018, 0.06, GOLD, { at: [Math.cos(a) * 0.075, 0.06, Math.sin(a) * 0.075] }, 4));
    s.put(crown, { at: [0.3, 0.22, -0.3], rot: [0.2, 0, -0.3] });
  },
  floatCrystal(s, glow, _deco, move) {
    // 符文石台上，一顆大紫水晶和三顆小水晶飄在半空中上下浮動
    s.tube(0.7, 0.8, 0.25, STONE, {}, 8).tube(0.55, 0.65, 0.15, STONE_DARK, { at: [0, 0.25, 0] }, 8);
    ring(8, (a) => glow.box(0.08, 0.05, 0.01, ROYAL_LIGHT, { at: [Math.cos(a + 0.4) * 0.72, 0.1, Math.sin(a + 0.4) * 0.72], rot: [0, -a - 0.4 + HALF, 0] }, 0));
    for (const side of [-1, 1]) s.tube(0.06, 0.08, 1.1, STONE, { at: [side * 0.55, 0.4, 0] }, 8).ball(0.1, 0.1, 0.1, ROYAL_LIGHT, { at: [side * 0.55, 1.55, 0] }, 10);
    move.tube(0.001, 0.3, 0.6, ROYAL, { at: [0, 0, 0] }, 6).tube(0.3, 0.001, 0.5, ROYAL, { at: [0, -0.5, 0] }, 6);
    move.tube(0.001, 0.22, 0.45, ROYAL_LIGHT, { at: [0.02, 0.02, 0.05] }, 6);
    ring(3, (a, i) => {
      const [x, y, z] = [Math.cos(a) * 0.6, 0.2 + i * 0.15, Math.sin(a) * 0.6];
      move.tube(0.001, 0.08, 0.16, ['#7fe0ff', '#ff8fb3', GOLD][i]!, { at: [x, y, z] }, 5).tube(0.08, 0.001, 0.12, ['#7fe0ff', '#ff8fb3', GOLD][i]!, { at: [x, y - 0.12, z] }, 5);
    });
  },
};

// ---------- 海洋世界 ----------

const SEA = '#3fa8e8';
const DEEP = '#1f5fa8';
const SAND = '#f2d8a0';
const CORAL = '#ff7a6a';
const SHELL = '#ffe0d0';
const ROPE = '#d8b07a';
const NAVY = '#24345a';

const SHELL_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'pedestal' },
  rug: [SAND, '#fff4dc'], top: SHELL, edge: CORAL, leg: CORAL,
  chair(s) {
    // 珊瑚枝當椅腳，座位和靠背都是一片扇貝殼
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1;
      s.tube(0.03, 0.05, 0.42, CORAL, { at: [Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15] }, 6).tube(0.02, 0.025, 0.12, CORAL, { at: [Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15], rot: [0.5, a, 0] }, 5);
    }
    s.ball(0.3, 0.06, 0.3, SHELL, { at: [0, 0.44, 0] }, 14);
    for (let i = 0; i < 9; i++) {
      const a = -1.2 + i * 0.3;
      s.box(0.05, 0.68, 0.11, i % 2 ? SHELL : '#ffc8b0', { at: [-0.25, 0.45, Math.sin(a) * 0.04], rot: [a * 0.85, 0, 0.1] }, 0.03);
    }
    s.ball(0.06, 0.06, 0.06, WHITE, { at: [-0.2, 0.5, 0] }, 10);
  },
  center: () => new Shape().ball(0.04, 0.04, 0.04, WHITE, { at: [0, 0.04, 0] }, 10).ball(0.06, 0.02, 0.05, SHELL, { at: [0, 0.01, 0] }, 8),
};

const ANCHOR_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'trestle' },
  rug: [NAVY, WHITE], top: '#c98a52', edge: NAVY, leg: '#8a5a35',
  chair(s) {
    // 酒桶做的座椅，靠背是一支大船錨，錨上繞著麻繩
    s.tube(0.25, 0.22, 0.45, '#b9773f', {}, 16);
    for (const y of [0.06, 0.38]) s.ring(0.245, 0.015, '#5a5a6a', { at: [0, y, 0], rot: FLAT });
    s.tube(0.24, 0.24, 0.04, '#8a5a35', { at: [0, 0.45, 0] }, 16);
    s.box(0.07, 0.85, 0.07, '#5a6a7a', { at: [-0.3, 0.35, 0] }, 0.02).box(0.07, 0.07, 0.4, '#5a6a7a', { at: [-0.3, 1.0, 0] }, 0.02);
    s.ring(0.07, 0.02, '#5a6a7a', { at: [-0.3, 1.25, 0], rot: FACE_X }).ring(0.3, 0.035, '#5a6a7a', { at: [-0.3, 0.62, 0], rot: [0, HALF, Math.PI] }, Math.PI);
    for (const side of [-1, 1]) s.tube(0.001, 0.06, 0.12, '#5a6a7a', { at: [-0.3, 0.6, side * 0.3], rot: [side * -0.6, 0, 0] }, 4);
    for (let i = 0; i < 6; i++) s.ring(0.05, 0.014, ROPE, { at: [-0.3, 0.55 + i * 0.07, 0], rot: [HALF, 0, i * 0.4] });
  },
  center: () => new Shape().tube(0.035, 0.035, 0.08, '#cfeaff', {}, 10).box(0.04, 0.015, 0.01, '#c98a52', { at: [0, 0.03, 0] }, 0),
};

export const OCEAN_PLUS_MODELS: Record<OceanPlusKind, Build> = {
  shellDining: (s) => diningSet(s, SHELL_DINING),
  anchorDining: (s) => diningSet(s, ANCHOR_DINING),

  lifeRing(s) {
    // 紅白相間的救生圈，用麻繩綁著掛在木板上
    s.box(0.7, 0.75, 0.03, '#c98a52', { at: [0, 0.02, 0] }, 0.02);
    for (let i = 0; i < 3; i++) s.box(0.7, 0.01, 0.035, '#8a5a35', { at: [0, 0.25 + i * 0.25, 0] }, 0);
    for (let i = 0; i < 8; i++) s.ring(0.27, 0.08, i % 2 ? WHITE : '#ff4a4a', { at: [0, 0.4, 0.08], rot: [0, 0, (i * Math.PI) / 4] }, Math.PI / 4);
    for (let i = 0; i < 4; i++) s.ring(0.09, 0.012, ROPE, { at: [Math.cos(i * HALF + 0.4) * 0.27, 0.4 + Math.sin(i * HALF + 0.4) * 0.27, 0.08], rot: [0, HALF, i * HALF + 0.4] });
    s.box(0.3, 0.06, 0.01, NAVY, { at: [0, 0.1, 0.03] }, 0);
  },
  fishWall(s) {
    // 三條形狀不同的熱帶魚：扁扁的神仙魚、圓滾滾的河豚和長條的小丑魚
    const angel = new Shape().ball(0.16, 0.16, 0.03, '#ffd23f', {}, 12);
    for (const side of [-1, 1]) angel.tube(0.001, 0.08, 0.2, '#ffd23f', { at: [0.02, side * 0.12, 0], rot: [0, 0, side * -0.3], scale: [1, 1, 0.2] }, 4);
    angel.box(0.02, 0.28, 0.035, NAVY, { at: [-0.04, -0.14, 0] }, 0).tube(0.001, 0.08, 0.1, '#ffd23f', { at: [-0.2, 0, 0], rot: [0, 0, HALF], scale: [1, 1, 0.2] }, 4);
    s.put(angel, { at: [-0.4, 0.35, 0.05] });
    const puffer = new Shape().ball(0.14, 0.13, 0.1, '#ffb05a', {}, 12);
    ring(10, (a) => puffer.tube(0.001, 0.012, 0.06, '#d88a3a', { at: [Math.cos(a) * 0.13, Math.sin(a) * 0.12, 0], rot: [0, 0, a - HALF] }, 4));
    puffer.ball(0.03, 0.03, 0.02, WHITE, { at: [0.08, 0.04, 0.09] }, 6).ball(0.015, 0.015, 0.01, NAVY, { at: [0.09, 0.04, 0.1] }, 5);
    s.put(puffer, { at: [0.05, 0.22, 0.06] });
    const clown = new Shape().ball(0.18, 0.08, 0.05, '#ff7a2a', {}, 12);
    for (const x of [-0.06, 0.06]) clown.box(0.035, 0.17, 0.11, WHITE, { at: [x, -0.085, 0] }, 0.01);
    clown.tube(0.001, 0.06, 0.08, '#ff7a2a', { at: [-0.2, 0, 0], rot: [0, 0, HALF], scale: [1, 1, 0.3] }, 4);
    s.put(clown, { at: [0.42, 0.42, 0.05] });
    for (let i = 0; i < 5; i++) s.ring(0.02 + i * 0.004, 0.005, '#bfe8ff', { at: [-0.15 + i * 0.1, 0.5 + (i % 2) * 0.06, 0.05] });
  },
  fishBowl(s) {
    // 圓魚缸裡有水草、一顆小石頭和兩條金魚
    glassJar(s, 0.16, 0.3, '#bfe6ff');
    s.tube(0.15, 0.15, 0.2, '#d8f0ff', { at: [0, 0.02, -0.02], scale: [1, 1, 0.1] }, 14);
    s.tube(0.14, 0.12, 0.05, SAND, { at: [0, 0.02, 0] }, 14);
    for (const x of [-0.06, 0.06]) s.box(0.015, 0.14, 0.01, '#3fbf5a', { at: [x, 0.06, -0.05], rot: [0, 0, x * 2] }, 0);
    s.ball(0.035, 0.025, 0.03, '#8a8a9a', { at: [0.05, 0.07, 0.03] }, 6);
    for (const [x, y] of [[-0.03, 0.18], [0.05, 0.13]] as const) s.ball(0.035, 0.025, 0.02, '#ff7a2a', { at: [x, y, 0.06] }, 8).tube(0.001, 0.025, 0.03, '#ff7a2a', { at: [x - 0.04, y, 0.06], rot: [0, 0, HALF] }, 4).stir(swim([x * 0.4, y, 0.045], [0.045, 0.015, 0.022], x < 0 ? 1.1 : -0.9), 2);
  },
  shipBottle(s) {
    // 橫放在木架上的玻璃瓶，裡面是一艘帆船
    for (const x of [-0.12, 0.12]) s.box(0.05, 0.06, 0.12, '#8a5a35', { at: [x, 0, 0] }, 0.01);
    glassJar(s, 0.08, 0.32, '#cfeeff', [-0.18, 0.12, 0], [0, 0, -HALF]);
    s.tube(0.03, 0.08, 0.08, '#cfeeff', { at: [0.14, 0.12, 0], rot: [0, 0, -HALF] }, 12).tube(0.032, 0.032, 0.04, '#c9935a', { at: [0.22, 0.12, 0], rot: [0, 0, -HALF] }, 8);
    s.box(0.16, 0.03, 0.05, '#8a5a35', { at: [-0.04, 0.06, 0] }, 0.01).box(0.006, 0.1, 0.006, '#8a5a35', { at: [-0.04, 0.08, 0] }, 0);
    s.tube(0.001, 0.05, 0.08, WHITE, { at: [-0.02, 0.1, 0], scale: [1, 1, 0.15] }, 3);
  },

  shellBed(s) {
    // 打開的大扇貝：下殼是床，上殼像屋頂一樣翹起來，中間躺著一顆珍珠枕頭
    for (let i = 0; i < 11; i++) {
      const a = -1.3 + i * 0.26;
      s.box(0.13, 0.12, 0.85, i % 2 ? SHELL : '#ffc8b0', { at: [Math.sin(a) * 0.38, 0, Math.cos(a) * 0.38 - 0.3], rot: [0, a, 0] }, 0.05);
      s.box(0.1, 0.62, 0.06, i % 2 ? SHELL : '#ffc8b0', { at: [Math.sin(a) * 0.4, 0.15, -0.38 + Math.abs(Math.sin(a)) * 0.15], rot: [-0.35, a, 0] }, 0.03);
    }
    s.ball(0.38, 0.06, 0.32, '#fff0f4', { at: [0, 0.1, 0.05] }, 12);
    s.ball(0.12, 0.12, 0.12, WHITE, { at: [-0.18, 0.22, 0.2] }, 12);
  },
  boatBed(s) {
    // 兩頭尖尖的小木船，船身有條紋，船尾立著一面小旗
    for (let i = 0; i < 9; i++) {
      const t = (i - 4) / 4;
      const w = 0.38 * (1 - t * t * 0.75);
      s.box(0.14, 0.38, w * 2, i % 2 ? '#c98a52' : '#b9773f', { at: [t * 0.6, 0.06, 0] }, 0.04);
    }
    s.box(1.1, 0.06, 0.06, WHITE, { at: [0, 0.38, 0.36] }, 0.02).box(1.1, 0.06, 0.06, WHITE, { at: [0, 0.38, -0.36] }, 0.02);
    s.box(1.0, 0.1, 0.6, '#5fb6e8', { at: [0, 0.18, 0] }, 0.05);
    s.tube(0.012, 0.012, 0.6, '#8a5a35', { at: [-0.55, 0.3, 0] }, 5).box(0.2, 0.12, 0.01, '#ff5a5a', { at: [-0.45, 0.78, 0] }, 0);
    for (const x of [-0.7, 0.7]) s.ball(0.06, 0.06, 0.06, '#8a5a35', { at: [x, 0.3, 0] }, 6);
  },
  bigWhale(s, glow, _deco, move) {
    // 藍色浪花台上浮著一隻胖鯨魚，背上噴出水柱，隨著浪上下起伏
    for (let i = 0; i < 9; i++) s.ball(0.32, 0.22, 0.3, i % 2 ? SEA : '#7fc8ff', { at: [-0.9 + i * 0.22, 0.12, (i % 3) * 0.25 - 0.25] }, 10);
    s.box(2.1, 0.12, 1.2, DEEP, {}, 0.05);
    for (let i = 0; i < 7; i++) s.ball(0.07, 0.05, 0.05, WHITE, { at: [-0.85 + i * 0.28, 0.32, 0.4] }, 6);
    move.ball(0.75, 0.5, 0.5, '#4f7fe8', {}, 18).ball(0.62, 0.32, 0.42, '#d8ecff', { at: [0.1, -0.18, 0.06] }, 16);
    for (let i = 0; i < 6; i++) move.box(0.6, 0.015, 0.02, '#a8c8f0', { at: [0.15, -0.22 - i * 0.04, 0.44 - i * 0.02] }, 0);
    move.box(0.45, 0.05, 0.25, '#4f7fe8', { at: [-0.85, 0.18, 0], rot: [0, 0, 0.5] }, 0.03);
    for (const side of [-1, 1]) move.box(0.35, 0.05, 0.2, '#4f7fe8', { at: [-1.0, 0.32, side * 0.15], rot: [side * 0.5, 0, 0.4] }, 0.03).box(0.3, 0.04, 0.15, '#4f7fe8', { at: [0.2, -0.3, side * 0.5], rot: [side * 0.6, 0, 0] }, 0.02);
    for (const side of [-1, 1]) move.ball(0.06, 0.07, 0.03, WHITE, { at: [0.48, 0.1, side * 0.36] }, 8).ball(0.035, 0.04, 0.02, NAVY, { at: [0.5, 0.1, side * 0.38] }, 6);
    move.ball(0.06, 0.04, 0.02, '#ff9ab8', { at: [0.55, -0.02, 0.38] }, 6);
    move.tube(0.04, 0.06, 0.4, '#bfe8ff', { at: [0.1, 0.45, 0] }, 8);
    ring(6, (a) => glow.ball(0.05, 0.03, 0.05, '#e8f8ff', { at: [0.1 + Math.cos(a) * 0.16, 1.85, Math.sin(a) * 0.16] }, 6));
  },
};

// ---------- 復古懷舊 ----------

const CHROME = '#d8dde6';
const VINYL = '#e8394a';
const MINT = '#7fe0c8';
const CHECK = '#2a2a33';
const BROWN = '#8a5a35';
const MUSTARD = '#e8b03a';

const DINER_DINING: DiningLook = {
  forms: { rug: 'square', table: 'pedestal' },
  rug: [CHECK, WHITE], top: MINT, edge: CHROME, leg: CHROME,
  chair(s) {
    // 美式餐車的高腳凳：鍍鉻圓柱、紅色皮面，背後一片半圓的紅色靠背
    s.tube(0.22, 0.26, 0.04, CHROME, {}, 18).tube(0.05, 0.05, 0.32, CHROME, { at: [0, 0.04, 0] }, 10);
    s.ring(0.17, 0.015, CHROME, { at: [0, 0.18, 0], rot: FLAT });
    s.tube(0.27, 0.27, 0.12, VINYL, { at: [0, 0.36, 0] }, 20).ring(0.27, 0.02, CHROME, { at: [0, 0.42, 0], rot: FLAT });
    s.box(0.09, 0.36, 0.62, VINYL, { at: [-0.25, 0.5, 0] }, 0.08).box(0.1, 0.04, 0.64, CHROME, { at: [-0.25, 0.86, 0] }, 0.02);
    for (let i = 0; i < 4; i++) s.box(0.02, 0.28, 0.02, CHROME, { at: [-0.25, 0.48, -0.2 + i * 0.13] }, 0);
  },
  center: () => new Shape().tube(0.04, 0.03, 0.1, WHITE, {}, 10).tube(0.035, 0.035, 0.02, VINYL, { at: [0, 0.1, 0] }, 10).tube(0.004, 0.004, 0.12, '#ff5a7a', { at: [0.01, 0.1, 0], rot: [0, 0, 0.2] }, 4),
};

const SCHOOL_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'four' },
  rug: ['#3f8a5a', '#f6efe0'], top: '#d8a35f', edge: '#5a7a8a', leg: '#5a7a8a',
  chair(s) {
    // 老教室的木頭椅：綠色鐵管椅腳、木板座面，靠背兩片橫木板
    for (const z of [-0.22, 0.22]) {
      s.box(0.5, 0.04, 0.04, '#5a7a8a', { at: [0, 0.03, z] }, 0.015);
      for (const x of [-0.22, 0.22]) s.box(0.04, 0.4, 0.04, '#5a7a8a', { at: [x, 0.03, z] }, 0.015);
      s.box(0.04, 0.55, 0.04, '#5a7a8a', { at: [-0.24, 0.42, z], rot: [0, 0, 0.08] }, 0.015);
    }
    s.box(0.52, 0.05, 0.52, '#d8a35f', { at: [0, 0.42, 0] }, 0.02);
    for (const y of [0.68, 0.86]) s.box(0.04, 0.12, 0.5, '#d8a35f', { at: [-0.26, y, 0], rot: [0, 0, 0.08] }, 0.02);
    s.box(0.01, 0.05, 0.12, '#ff5a5a', { at: [-0.23, 0.9, 0.1] }, 0);
  },
  center: () => new Shape().box(0.12, 0.02, 0.08, '#5fb6e8', {}, 0.005).box(0.01, 0.01, 0.12, MUSTARD, { at: [0.02, 0.02, 0], rot: [0, 0.4, 0] }, 0).box(0.015, 0.015, 0.02, '#ff8fb3', { at: [0.06, 0.02, 0.05] }, 0),
};

export const RETRO_PLUS_MODELS: Record<RetroPlusKind, Build> = {
  dinerDining: (s) => diningSet(s, DINER_DINING),
  schoolDining: (s) => diningSet(s, SCHOOL_DINING),

  neonWall(s, glow) {
    // 黑底招牌上一只發光的咖啡杯霓虹，杯口冒三條波浪熱氣
    s.box(1.2, 0.6, 0.05, CHECK, {}, 0.04);
    glow.tube(0.13, 0.13, 0.02, '#ff5ab8', { at: [-0.12, 0.25, 0.04], rot: FLAT, scale: [1.3, 1, 1] }, 18);
    s.tube(0.11, 0.11, 0.025, CHECK, { at: [-0.12, 0.27, 0.04], rot: FLAT, scale: [1.3, 1, 1] }, 18);
    glow.ring(0.06, 0.012, '#ff5ab8', { at: [0.07, 0.27, 0.05] });
    glow.box(0.42, 0.015, 0.02, '#ff5ab8', { at: [-0.12, 0.08, 0.05] }, 0);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) glow.box(0.012, 0.05, 0.02, '#5ae0ff', { at: [-0.22 + i * 0.1 + (k % 2) * 0.02, 0.4 + k * 0.04, 0.05], rot: [0, 0, (k % 2 ? -1 : 1) * 0.5] }, 0);
    for (let i = 0; i < 4; i++) glow.box(0.08, 0.1, 0.02, ['#ffe05a', '#5ae0ff', '#ff5ab8', '#7fff7a'][i]!, { at: [0.25 + (i % 2) * 0.13, 0.32 - Math.floor(i / 2) * 0.16, 0.05] }, 0.01);
  },
  tinSigns(s) {
    // 三塊不同形狀的鐵皮招牌：圓的汽水招牌、長方形加油站招牌和箭頭
    s.tube(0.2, 0.2, 0.03, VINYL, { at: [-0.42, 0.45, 0], rot: FLAT }, 22).tube(0.15, 0.15, 0.035, WHITE, { at: [-0.42, 0.45, 0], rot: FLAT }, 22);
    s.box(0.2, 0.05, 0.04, VINYL, { at: [-0.42, 0.43, 0.02] }, 0.01);
    s.box(0.45, 0.32, 0.03, MUSTARD, { at: [0.12, 0.42, 0] }, 0.02).box(0.4, 0.06, 0.035, CHECK, { at: [0.12, 0.6, 0] }, 0);
    s.ball(0.07, 0.07, 0.02, VINYL, { at: [0.12, 0.5, 0.02] }, 10);
    const arrow = new Shape().box(0.5, 0.14, 0.03, MINT, {}, 0.02).tube(0.001, 0.14, 0.15, MINT, { at: [0.32, 0.07, 0], rot: [0, 0, -HALF], scale: [1, 1, 0.2] }, 3);
    for (let i = 0; i < 4; i++) arrow.ball(0.02, 0.02, 0.01, '#ffe05a', { at: [-0.18 + i * 0.12, 0.07, 0.02] }, 5);
    s.put(arrow, { at: [-0.15, 0.06, 0.02] });
  },
  oldRadio(s) {
    // 圓頂木殼的真空管收音機，前面是格子喇叭布和兩顆旋鈕
    s.box(0.42, 0.2, 0.22, BROWN, {}, 0.03).ball(0.21, 0.12, 0.11, BROWN, { at: [0, 0.2, 0], scale: [0.21, 0.12, 0.11] }, 14);
    s.box(0.3, 0.16, 0.01, '#e8c98a', { at: [0, 0.06, 0.11] }, 0.005);
    for (let i = 0; i < 5; i++) s.box(0.004, 0.16, 0.012, BROWN, { at: [-0.12 + i * 0.06, 0.06, 0.115] }, 0);
    s.box(0.18, 0.04, 0.01, MUSTARD, { at: [0, 0.25, 0.1] }, 0.005);
    for (const x of [-0.15, 0.15]) s.tube(0.025, 0.025, 0.02, '#3a2a1a', { at: [x, 0.03, 0.12], rot: FLAT }, 10);
  },
  dialPhone(s) {
    // 薄荷綠轉盤電話：聽筒擱在上面，一條捲捲的電話線
    s.box(0.28, 0.1, 0.24, MINT, {}, 0.05).box(0.22, 0.06, 0.2, MINT, { at: [0, 0.1, -0.01], rot: [-0.2, 0, 0] }, 0.03);
    s.tube(0.07, 0.07, 0.015, WHITE, { at: [0, 0.14, 0.05], rot: [-0.4, 0, 0] }, 16);
    ring(10, (a) => s.tube(0.01, 0.01, 0.018, CHECK, { at: [Math.cos(a) * 0.05, 0.145 + Math.sin(a) * 0.02, 0.05 + Math.sin(a) * 0.04], rot: [-0.4, 0, 0] }, 6));
    s.box(0.32, 0.04, 0.05, MINT, { at: [0, 0.2, -0.05] }, 0.02);
    for (const x of [-0.15, 0.15]) s.ball(0.05, 0.04, 0.05, MINT, { at: [x, 0.2, -0.05] }, 8);
    for (let i = 0; i < 6; i++) s.ring(0.015, 0.004, CHECK, { at: [0.16 + i * 0.012, 0.04, -0.06], rot: FACE_X });
  },

  hornBed(s) {
    // 留聲機的大喇叭倒在地上，喇叭口裡墊著毛毯，旁邊是唱盤底座
    s.box(0.42, 0.22, 0.42, BROWN, { at: [-0.32, 0, -0.2] }, 0.03).tube(0.16, 0.16, 0.02, CHECK, { at: [-0.32, 0.22, -0.2] }, 18).ball(0.02, 0.02, 0.02, VINYL, { at: [-0.32, 0.25, -0.2] }, 5);
    s.tube(0.02, 0.02, 0.2, GOLD, { at: [-0.2, 0.22, -0.2], rot: [0, 0, -0.5] }, 6);
    s.tube(0.42, 0.06, 0.75, GOLD, { at: [-0.1, 0.42, 0.05], rot: [0, 0, -HALF] }, 18);
    for (let i = 0; i < 8; i++) s.tube(0.43, 0.06, 0.75, i % 2 ? GOLD : '#e8a92a', { at: [-0.1, 0.42, 0.05], rot: [(i * Math.PI) / 8, 0, -HALF], scale: [0.2, 1, 1] }, 4);
    s.ball(0.36, 0.36, 0.06, VINYL, { at: [0.64, 0.42, 0.05], rot: [0, HALF, 0] }, 14);
    s.box(0.65, 0.06, 0.6, '#ffcfd8', { at: [0.25, 0.06, 0.05] }, 0.03);
  },
  suitcaseBed(s) {
    // 打開的老皮箱：上蓋立起、貼滿旅行貼紙，箱裡墊格子毯
    s.box(1.15, 0.28, 0.75, BROWN, {}, 0.05).box(1.05, 0.06, 0.65, '#e8505a', { at: [0, 0.2, 0] }, 0.03);
    for (let i = 0; i < 4; i++) s.box(1.05, 0.065, 0.04, '#ffe08a', { at: [0, 0.2, -0.24 + i * 0.16] }, 0);
    s.box(1.15, 0.7, 0.08, BROWN, { at: [0, 0.28, -0.4], rot: [-0.15, 0, 0] }, 0.05);
    for (const x of [-0.45, 0.45]) s.box(0.06, 0.72, 0.09, '#5a3a22', { at: [x, 0.27, -0.4], rot: [-0.15, 0, 0] }, 0.02);
    s.tube(0.08, 0.08, 0.01, MUSTARD, { at: [-0.2, 0.6, -0.33], rot: [HALF - 0.15, 0, 0] }, 14).box(0.16, 0.1, 0.01, MINT, { at: [0.15, 0.62, -0.33], rot: [-0.15, 0, 0.2] }, 0.01);
    s.put(star(0.06, 0.01, VINYL), { at: [0.05, 0.42, -0.34], rot: [-0.15, 0, 0] });
    s.ring(0.06, 0.015, '#3a2a1a', { at: [0, 0.03, 0.39], rot: [0, 0, 0] }, Math.PI);
  },
  discoBall(s, glow, _deco, move) {
    // 舞池地板一格格會發光，鍍鉻吊架掛著一顆旋轉的鏡面球
    for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) glow.box(0.36, 0.04, 0.36, ['#ff5ab8', '#5ae0ff', '#ffe05a', '#7fff7a'][(x + z * 2) % 4]!, { at: [-0.57 + x * 0.38, 0, -0.57 + z * 0.38] }, 0.01);
    s.box(1.6, 0.03, 1.6, CHECK, {}, 0.01);
    s.tube(0.04, 0.05, 2.5, CHROME, { at: [-0.7, 0.04, -0.7] }, 8).box(0.04, 0.04, 1.0, CHROME, { at: [-0.7, 2.52, -0.2], rot: [0, -Math.PI / 4, 0] }, 0.01);
    s.tube(0.008, 0.008, 0.25, CHROME, { at: [0, 2.3, 0] }, 4);
    move.ball(0.32, 0.32, 0.32, '#c8d0e0', {}, 12);
    for (let row = -3; row <= 3; row++) {
      const r = Math.cos(row * 0.4) * 0.325;
      const n = Math.max(4, Math.round(r * 30));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        move.box(0.06, 0.06, 0.012, (i + row) % 3 ? WHITE : '#a8b8d8', { at: [Math.cos(a) * r, Math.sin(row * 0.4) * 0.325, Math.sin(a) * r], rot: [-row * 0.4, -a + HALF, 0] }, 0);
      }
    }
  },
};
