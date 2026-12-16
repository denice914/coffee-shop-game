// 服裝的模型，用基本形狀拼。照 vivi 的身體尺寸做（腳底 y = 0、眼睛 1.02）。
// 每個零件跟著一根骨頭動，會蓋住整個身體，只露出手。配件在 accessories.ts。
import * as THREE from 'three';
import type { OutfitId } from '../outfits.ts';
import { Shape, type Vec } from './shape.ts';

export type BoneName = 'hips' | 'spine' | 'head' | `${'left' | 'right'}${'UpperArm' | 'LowerArm' | 'UpperLeg' | 'LowerLeg'}`;
export type Parts = Partial<Record<BoneName, Shape>>;

const SIDES = [['left', 1], ['right', -1]] as const;
/** 身體中心線稍微往前 */
const Z = 0.022;
const DEEP = 0.92;
const WHITE = '#ffffff';
const GOLD = '#ffc53d';
const SKIN = '#fbdcc4';

type Profile = [radius: number, y: number][];

/** 轉一圈的形狀，適合裙子、衣身和帽子；deep 小於 1 時前後比左右薄。 */
export function lathe(s: Shape, profile: Profile, color: string, deep = DEEP, at: Vec = [0, 0, Z]): Shape {
  return s.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 24), color, { at, scale: [1, 1, deep] });
}

const TORSO: Profile = [[0.1, 0.55], [0.108, 0.6], [0.112, 0.66], [0.128, 0.73], [0.126, 0.78], [0.1, 0.835], [0.06, 0.865], [0.001, 0.87]];

function radiusAt(profile: Profile, y: number): number {
  for (let i = 1; i < profile.length; i++) {
    const [r0, y0] = profile[i - 1]!;
    const [r1, y1] = profile[i]!;
    if (y <= y1) return r0 + ((r1 - r0) * Math.max(0, y - y0)) / (y1 - y0);
  }
  return 0;
}

/** 衣身或裙子表面上的點；angle 0 是正前方。 */
function surface(profile: Profile, y: number, angle = 0, out = 0): Vec {
  const r = radiusAt(profile, y) + out;
  return [Math.sin(angle) * r, y, Z + Math.cos(angle) * r * DEEP];
}

/** 貼在裙子前面的一片布，例如圍裙；half 是左右各轉多少。 */
function panel(s: Shape, profile: Profile, half: number, from: number, to: number, color: string, out = 0.008): Shape {
  const points = Array.from({ length: 9 }, (_, i) => {
    const y = from + ((to - from) * i) / 8;
    return new THREE.Vector2(radiusAt(profile, y) + out, y);
  });
  return s.add(new THREE.LatheGeometry(points, 16, -half, half * 2), color, { at: [0, 0, Z], scale: [1, 1, DEEP] });
}

class Clothes {
  readonly parts: Parts = {};

  on(bone: BoneName): Shape {
    return (this.parts[bone] ??= new Shape());
  }

  /** 衣身；wide 大於 1 就比較寬鬆 */
  torso(color: string, wide = 1): this {
    lathe(this.on('spine'), TORSO.map(([r, y]) => [r * wide, y]), color);
    return this;
  }

  /** 裙子：從腰到裙襬；回傳輪廓，給裙上的花樣用。 */
  skirt(color: string, hem: number, bottom: number, puff = 0.5): Profile {
    const top = 0.62;
    const profile: Profile = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      profile.push([0.108 + (hem - 0.108) * (1 - t) ** (1 - puff * 0.55), bottom + (top - bottom) * t]);
    }
    lathe(this.on('hips'), profile, color);
    return profile;
  }

  /** 裙襬的一圈蕾絲 */
  frill(profile: Profile, y: number, color: string, count = 22, size = 0.028): this {
    for (let i = 0; i < count; i++) this.on('hips').ball(size, size * 0.8, size * 0.8, color, { at: surface(profile, y, (i / count) * Math.PI * 2) }, 7);
    return this;
  }

  sleeves(color: string, { width = 0.052, lower = color, cuff = '', puff = 0, flare = 1 } = {}): this {
    for (const [side, sign] of SIDES) {
      const upper = this.on(`${side}UpperArm`);
      const rot: Vec = [0, 0, sign * 0.32];
      upper.tube(width, width * 0.95, 0.135, color, { at: [sign * 0.142, 0.685, 0], rot }, 12).ball(width * 1.12, width * 1.05, width * 1.1, color, { at: [sign * 0.1, 0.812, 0] }, 12);
      if (puff) upper.ball(puff, puff * 0.9, puff, color, { at: [sign * 0.118, 0.79, 0] }, 14);
      const arm = this.on(`${side}LowerArm`);
      arm.tube(width * 0.95, width * 0.92 * flare, 0.125, lower, { at: [sign * 0.168, 0.57, 0.005], rot: [0, 0, sign * 0.2] }, 12).ball(width * 0.95, width * 0.95, width * 0.95, lower, { at: [sign * 0.142, 0.69, 0] }, 10);
      if (cuff) arm.tube(width * flare * 1.12, width * flare * 1.12, 0.032, cuff, { at: [sign * 0.17, 0.562, 0.005], rot: [0, 0, sign * 0.2] }, 12);
    }
    return this;
  }

  /** 腿和鞋；boot 是靴筒高度，0 就是平底鞋 */
  legs(thigh: string, shin: string, shoe: string, { wide = 1, boot = 0, sole = '' } = {}): this {
    this.on('hips').ball(0.128 * wide, 0.085, 0.108 * wide, thigh, { at: [0, 0.525, 0.005] }, 14);
    for (const [side, sign] of SIDES) {
      this.on(`${side}UpperLeg`).tube(0.074 * wide, 0.058 * wide, 0.2, thigh, { at: [sign * 0.056, 0.31, -0.005], rot: [0, 0, sign * -0.08] }, 12);
      const leg = this.on(`${side}LowerLeg`);
      leg.tube(0.059 * wide, 0.045 * wide, 0.27, shin, { at: [sign * 0.046, 0.06, -0.025] }, 12).ball(0.059 * wide, 0.05, 0.059 * wide, shin, { at: [sign * 0.048, 0.325, -0.012] }, 10);
      leg.ball(0.058, 0.05, 0.1, shoe, { at: [sign * 0.048, 0.045, 0.028] }, 12).box(0.1, 0.022, 0.2, sole || shoe, { at: [sign * 0.048, 0, 0.028] }, 0.01);
      if (boot) leg.tube(0.064 * wide, 0.058, boot, shoe, { at: [sign * 0.047, 0.05, -0.022] }, 12);
    }
    return this;
  }

  buttons(ys: number[], color: string, angle = 0, wide = 1): this {
    const profile = TORSO.map(([r, y]): [number, number] => [r * wide, y]);
    for (const y of ys) this.on('spine').ball(0.012, 0.012, 0.008, color, { at: surface(profile, y, angle, 0.003) }, 8);
    return this;
  }

  belt(color: string, buckle: string, y = 0.6, wide = 1): this {
    const r = 0.118 * wide;
    lathe(this.on('spine'), [[r, y], [r, y + 0.034]], color);
    this.on('spine').box(0.045, 0.042, 0.014, buckle, { at: [0, y - 0.004, Z + r * DEEP] }, 0.005);
    return this;
  }
}

export function bow(s: Shape, at: Vec, size: number, color: string, rot: Vec = [0, 0, 0]): Shape {
  const b = new Shape();
  for (const side of [-1, 1]) {
    b.ball(size * 0.62, size * 0.42, size * 0.24, color, { at: [side * size * 0.62, 0, 0], rot: [0, 0, side * 0.35] }, 10);
    b.ball(size * 0.2, size * 0.5, size * 0.1, color, { at: [side * size * 0.3, -size * 0.5, 0], rot: [0, 0, side * 0.4] }, 8);
  }
  b.ball(size * 0.22, size * 0.24, size * 0.26, color, { at: [0, 0, size * 0.06] }, 8);
  return s.put(b, { at, rot });
}

export function star(s: Shape, at: Vec, size: number, color: string, rot: Vec = [0, 0, 0]): Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i <= 10; i++) {
    const r = i % 2 ? size * 0.48 : size;
    const a = (i / 10) * Math.PI * 2;
    if (i === 0) shape.moveTo(0, r);
    else shape.lineTo(Math.sin(a) * r, Math.cos(a) * r);
  }
  return s.add(new THREE.ExtrudeGeometry(shape, { depth: size * 0.25, bevelEnabled: false }), color, { at, rot });
}

export function flower(s: Shape, at: Vec, size: number, color: string, rot: Vec = [0, 0, 0]): Shape {
  const f = new Shape();
  for (let i = 0; i < 5; i++) f.ball(size * 0.5, size * 0.5, size * 0.16, color, { at: [Math.cos(i * 1.257) * size * 0.52, Math.sin(i * 1.257) * size * 0.52, 0] }, 8);
  f.ball(size * 0.27, size * 0.27, size * 0.2, '#ffd84d', { at: [0, 0, size * 0.08] }, 8);
  return s.put(f, { at, rot });
}

const around = (count: number, run: (angle: number, i: number) => void): void => {
  for (let i = 0; i < count; i++) run((i / count) * Math.PI * 2, i);
};

const MODELS: Record<OutfitId, (c: Clothes, main: string) => void> = {
  lop(c, main) {
    const cream = '#fff6e0';
    const cocoa = '#8a5a3c';
    c.torso(cream).sleeves(cream, { width: 0.056, cuff: main }).legs(main, cream, cocoa, { wide: 1.1, boot: 0.07 });
    // 蓬蓬的南瓜褲和圓尾巴
    const hips = c.on('hips');
    lathe(hips, [[0.1, 0.4], [0.16, 0.43], [0.175, 0.5], [0.15, 0.58], [0.112, 0.625]], main);
    hips.ball(0.065, 0.065, 0.06, cream, { at: [0, 0.5, Z - 0.185] }, 12);
    // 斗篷下緣掛一圈毛球
    const s = c.on('spine');
    const cape: Profile = [[0.2, 0.665], [0.185, 0.73], [0.135, 0.82], [0.072, 0.868]];
    lathe(s, cape, main);
    lathe(s, [[0.203, 0.66], [0.197, 0.69]], cream);
    around(14, (a) => s.ball(0.02, 0.02, 0.02, cream, { at: surface(cape, 0.668, a, 0.004) }, 8));
    s.ring(0.07, 0.022, cream, { at: [0, 0.85, Z], rot: [Math.PI / 2, 0, 0] });
    // 四葉草別針
    for (let i = 0; i < 4; i++) s.ball(0.019, 0.019, 0.009, '#5cb85a', { at: [Math.cos(i * 1.571 + 0.785) * 0.021, 0.775 + Math.sin(i * 1.571 + 0.785) * 0.021, Z + 0.162], rot: [-0.5, 0, 0] }, 8);
    s.ball(0.009, 0.009, 0.009, GOLD, { at: [0, 0.775, Z + 0.172] }, 6);
  },
  bat(c, main) {
    const lemon = '#ffe25a';
    const teal = '#3fa7a0';
    c.torso(main).sleeves(main, { width: 0.05, cuff: lemon }).legs(main, main, '#1d2438', { boot: 0.1, sole: lemon });
    for (const [side, sign] of SIDES) for (const y of [0.2, 0.26]) c.on(`${side}LowerLeg`).tube(0.063, 0.062, 0.022, lemon, { at: [sign * 0.046, y, -0.025] }, 12);
    // 裙襬是一圈尖角
    const hips = c.on('hips');
    const skirt = c.skirt(main, 0.215, 0.42, 0.7);
    around(12, (a) => hips.tube(0.052, 0.002, 0.075, main, { at: surface(skirt, 0.425, a, -0.008).map((v, k) => (k === 1 ? 0.352 : v)) as Vec, rot: [0, a, 0], scale: [1, 1, 0.3] }, 8));
    lathe(hips, [[0.219, 0.418], [0.213, 0.432]], teal);
    c.belt(teal, lemon, 0.6);
    // 翅膀形的披風
    const s = c.on('spine');
    for (const side of [-1, 1]) {
      const wing = new THREE.Shape();
      wing.moveTo(0, 0);
      for (const [x, y] of [[0.2, 0.05], [0.33, -0.02], [0.35, -0.2], [0.27, -0.14], [0.22, -0.28], [0.14, -0.19], [0.07, -0.31], [0, -0.22]] as const) wing.lineTo(side * x, y);
      s.add(new THREE.ExtrudeGeometry(wing, { depth: 0.012, bevelEnabled: false }), teal, { at: [0, 0.82, Z - 0.145], rot: [0.12, side * 0.4, 0] });
    }
    for (const side of [-1, 1]) s.box(0.085, 0.075, 0.014, main, { at: [side * 0.06, 0.835, Z + 0.07], rot: [-0.3, side * 0.5, side * -0.35] }, 0.006);
    c.buttons([0.67, 0.72], lemon);
    star(s, [0, 0.79, Z + 0.112], 0.024, lemon, [-0.3, 0, 0]);
  },
  maid(c, main) {
    c.torso(main).sleeves(main, { cuff: WHITE, puff: 0.078 }).legs(WHITE, WHITE, '#2c2638');
    c.frill(c.skirt(WHITE, 0.25, 0.295, 0.9), 0.3, WHITE, 26);
    const skirt = c.skirt(main, 0.262, 0.33, 0.9);
    // 圍裙：貼著裙子前面的一片
    panel(c.on('hips'), skirt, 0.74, 0.36, 0.62, WHITE);
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.17;
      c.on('hips').ball(0.027, 0.022, 0.018, WHITE, { at: surface(skirt, 0.36, a, 0.012) }, 8);
    }
    const s = c.on('spine');
    panel(s, TORSO, 0.5, 0.62, 0.82, WHITE, 0.005);
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) s.ball(0.026, 0.02, 0.026, WHITE, { at: [side * (0.075 + i * 0.008), 0.7 + i * 0.035, Z + 0.115 - i * 0.02] }, 8);
    lathe(s, [[0.119, 0.605], [0.121, 0.64]], WHITE);
    bow(s, [0, 0.63, Z - 0.13], 0.1, WHITE, [0, Math.PI, 0]);
    bow(s, [0, 0.825, Z + 0.1], 0.042, '#e2384d');
  },
  chef(c, main) {
    const red = '#e2384d';
    c.torso(main, 1.06).sleeves(main, { cuff: red, width: 0.056 }).legs('#4b4f63', '#4b4f63', '#2b2a33', { wide: 1.12 });
    const apron = c.skirt(main, 0.16, 0.45, 0.6);
    panel(c.on('hips'), [[0.172, 0.39], ...apron], 0.95, 0.4, 0.62, red);
    c.belt(red, '#b92538', 0.6, 1.06);
    for (const side of [-1, 1]) c.buttons([0.66, 0.71, 0.76], '#3a3a48', side * 0.36, 1.06);
    const s = c.on('spine');
    s.ring(0.066, 0.02, red, { at: [0, 0.845, Z], rot: [Math.PI / 2, 0, 0] }).ball(0.026, 0.026, 0.02, red, { at: [0, 0.826, Z + 0.08] }, 8);
    for (const side of [-1, 1]) s.ball(0.015, 0.035, 0.01, red, { at: [side * 0.022, 0.795, Z + 0.105], rot: [0, 0, side * 0.45] }, 8);
  },
  sailor(c, main) {
    c.torso(WHITE).sleeves(WHITE, { cuff: main }).legs(SKIN, WHITE, '#5b3a2c');
    const skirt = c.skirt(main, 0.235, 0.36, 0.5);
    around(18, (a) => c.on('hips').box(0.016, 0.21, 0.02, main, { at: surface(skirt, 0.375, a, -0.012), rot: [-0.42 * Math.cos(a), 0, 0.42 * Math.sin(a)] }, 0.004));
    lathe(c.on('hips'), [[0.236, 0.372], [0.229, 0.386]], WHITE);
    // 水手領：後面一大片，前面兩條
    const s = c.on('spine');
    s.box(0.2, 0.13, 0.016, main, { at: [0, 0.725, Z - 0.118], rot: [-0.12, 0, 0] }, 0.006).box(0.17, 0.008, 0.02, WHITE, { at: [0, 0.742, Z - 0.12], rot: [-0.12, 0, 0] }, 0);
    for (const side of [-1, 1]) {
      s.box(0.06, 0.13, 0.016, main, { at: [side * 0.055, 0.74, Z + 0.103], rot: [-0.18, 0, side * 0.42] }, 0.006);
      s.ball(0.06, 0.016, 0.08, main, { at: [side * 0.075, 0.84, Z], rot: [0, 0, side * -0.45] }, 10);
    }
    bow(s, [0, 0.755, Z + 0.128], 0.06, '#e2384d');
  },
  berry(c, main) {
    const leaf = '#3fae4c';
    c.torso(main).sleeves(WHITE, { puff: 0.075, lower: SKIN, width: 0.044 }).legs(SKIN, WHITE, '#e2384d');
    c.frill(c.skirt(WHITE, 0.258, 0.315, 1), 0.322, WHITE, 26);
    const skirt = c.skirt(main, 0.265, 0.35, 1);
    for (let row = 0; row < 4; row++) around(12, (a) => c.on('hips').ball(0.008, 0.013, 0.006, '#ffe27a', { at: surface(skirt, 0.385 + row * 0.055, a + (row % 2) * 0.26, 0.002) }, 6));
    // 葉子腰帶和領子
    const s = c.on('spine');
    around(9, (a) => {
      s.ball(0.034, 0.06, 0.012, leaf, { at: surface(TORSO, 0.59, a, 0.024), rot: [-0.5 * Math.cos(a), a, 0.5 * Math.sin(a)] }, 8);
      s.ball(0.03, 0.045, 0.012, leaf, { at: surface(TORSO, 0.815, a, 0.012), rot: [-0.9 * Math.cos(a), a, 0.9 * Math.sin(a)] }, 8);
    });
    c.buttons([0.67, 0.72, 0.77], WHITE);
  },
  duck(c, main) {
    const shade = '#f29a2e';
    c.torso(main, 1.12).sleeves(main, { width: 0.062, cuff: shade }).legs('#5a7bd0', '#5a7bd0', shade, { boot: 0.15, sole: '#d97f1c' });
    const coat = c.skirt(main, 0.225, 0.37, 0.4);
    lathe(c.on('hips'), [[0.228, 0.365], [0.223, 0.39]], shade);
    c.buttons([0.645, 0.705, 0.765], WHITE, 0, 1.18);
    c.on('spine').box(0.014, 0.22, 0.01, shade, { at: [0.03, 0.6, Z + 0.126], rot: [0.02, 0, 0] }, 0.003);
    for (const side of [-1, 1]) {
      const rot: Vec = [-0.35, side * 0.65, 0];
      c.on('hips').box(0.075, 0.07, 0.016, main, { at: surface(coat, 0.45, side * 0.65, 0.005), rot }, 0.01).box(0.08, 0.018, 0.02, shade, { at: surface(coat, 0.515, side * 0.65, 0.004), rot }, 0.006);
    }
    // 小尾巴
    c.on('hips').ball(0.06, 0.045, 0.075, main, { at: [0, 0.47, -0.21], rot: [0.7, 0, 0] }, 10);
    lathe(c.on('spine'), [[0.12, 0.8], [0.1, 0.86], [0.085, 0.87]], shade);
  },
  kimono(c, main) {
    const deep = '#c0396b';
    const sash = '#7a3f9e';
    c.torso(main, 1.04).sleeves(main, { width: 0.056 }).legs(main, WHITE, '#c0392f', { sole: '#7a4a2a' });
    const skirt: Profile = [[0.15, 0.11], [0.146, 0.25], [0.138, 0.42], [0.122, 0.56], [0.112, 0.62]];
    const hips = c.on('hips');
    lathe(hips, skirt, main);
    lathe(hips, [[0.152, 0.11], [0.151, 0.145]], deep);
    // 交疊的前襟
    hips.box(0.018, 0.46, 0.012, '#fff1d6', { at: [0.035, 0.12, Z + 0.13], rot: [-0.06, 0, 0.03] }, 0.004);
    const s = c.on('spine');
    for (const [w, color, z] of [[0.028, WHITE, 0.098], [0.02, deep, 0.106]] as const) {
      for (const side of [-1, 1]) s.box(w, 0.17, 0.014, color, { at: [side * 0.045, 0.7, Z + z], rot: [-0.14, 0, side * 0.48] }, 0.005);
    }
    // 腰帶
    lathe(s, [[0.124, 0.59], [0.128, 0.64], [0.128, 0.69]], sash);
    lathe(s, [[0.131, 0.63], [0.131, 0.65]], GOLD);
    flower(s, [0, 0.64, Z + 0.124], 0.026, WHITE);
    bow(s, [0, 0.67, Z - 0.145], 0.13, sash, [0, Math.PI, 0]);
    // 寬大的袖子垂下來
    for (const [side, sign] of SIDES) {
      const rot: Vec = [0, 0, sign * 0.16];
      c.on(`${side}LowerArm`).box(0.07, 0.2, 0.17, main, { at: [sign * 0.175, 0.5, -0.015], rot }, 0.03).box(0.074, 0.02, 0.172, deep, { at: [sign * 0.178, 0.5, -0.015], rot }, 0.008);
    }
    for (const [y, a] of [[0.2, 0.75], [0.3, -0.6], [0.4, 0.95], [0.24, -1.2], [0.36, 2.2], [0.2, 3.1], [0.42, -2.4]] as const) flower(hips, surface(skirt, y, a, 0.003), 0.026, WHITE, [0, a, 0]);
    flower(s, [0.075, 0.75, Z + 0.1], 0.02, WHITE, [0, 0.5, 0]);
  },
  detective(c, main) {
    const dark = '#7d5730';
    c.torso(main, 1.1).sleeves(main, { width: 0.058, cuff: dark }).legs('#4a3b38', '#4a3b38', '#5b3524', { boot: 0.06 });
    const coat = c.skirt(main, 0.215, 0.26, 0.2);
    c.on('hips').box(0.016, 0.36, 0.012, dark, { at: [0.012, 0.265, Z + 0.2], rot: [-0.27, 0, 0] }, 0.003);
    const s = c.on('spine');
    for (const side of [-1, 1]) {
      c.buttons([0.67, 0.73], '#4b3020', side * 0.42, 1.12);
      // 大翻領和肩章
      s.box(0.062, 0.13, 0.018, main, { at: [side * 0.058, 0.735, Z + 0.112], rot: [-0.25, 0, side * 0.4] }, 0.006);
      s.ball(0.075, 0.02, 0.055, dark, { at: [side * 0.055, 0.845, Z + 0.045], rot: [0.5, side * 0.3, side * -0.35] }, 10);
      s.box(0.06, 0.012, 0.04, dark, { at: [side * 0.092, 0.846, 0.005], rot: [0, 0, side * -0.5] }, 0.005);
      c.on('hips').box(0.07, 0.03, 0.016, dark, { at: surface(coat, 0.48, side * 0.75, 0.004), rot: [-0.25, side * 0.75, 0] }, 0.008);
    }
    s.ball(0.04, 0.05, 0.03, '#d8473e', { at: [0, 0.8, Z + 0.088] }, 10).box(0.035, 0.12, 0.012, '#d8473e', { at: [0, 0.69, Z + 0.126] }, 0.005);
    c.belt(dark, GOLD, 0.6, 1.1);
  },
  santa(c, main) {
    c.torso(main, 1.06).sleeves(main, { width: 0.058 }).legs(main, WHITE, '#3b2a28', { boot: 0.13 });
    for (const [side, sign] of SIDES) {
      around(9, (a) => {
        c.on(`${side}LowerArm`).ball(0.026, 0.024, 0.026, WHITE, { at: [sign * 0.17 + Math.cos(a) * 0.05, 0.578, Math.sin(a) * 0.05] }, 7);
        c.on(`${side}LowerLeg`).ball(0.024, 0.022, 0.024, WHITE, { at: [sign * 0.047 + Math.cos(a) * 0.056, 0.185, -0.02 + Math.sin(a) * 0.056] }, 7);
      });
    }
    const skirt = c.skirt(main, 0.24, 0.35, 0.7);
    around(20, (a) => c.on('hips').ball(0.036, 0.036, 0.036, WHITE, { at: surface(skirt, 0.36, a) }, 8));
    const s = c.on('spine');
    for (const y of [0.66, 0.71, 0.76]) s.ball(0.019, 0.019, 0.016, WHITE, { at: [0, y, Z + radiusAt(TORSO, y) * 1.06 * DEEP] }, 9);
    around(14, (a) => s.ball(0.034, 0.028, 0.034, WHITE, { at: [Math.cos(a) * 0.078, 0.842, Z + Math.sin(a) * 0.078] }, 8));
    c.belt('#2f2630', GOLD, 0.6, 1.08);
    bow(s, [0, 0.815, Z + 0.108], 0.045, '#2f8f4e');
  },
  dino(c, main) {
    const belly = '#fff0b8';
    const spike = '#ff9a3d';
    c.torso(main, 1.22).sleeves(main, { width: 0.066 }).legs(main, main, main, { wide: 1.3, sole: belly });
    const hips = c.on('hips');
    lathe(hips, [[0.1, 0.42], [0.15, 0.46], [0.162, 0.53], [0.148, 0.62]], main);
    hips.ball(0.11, 0.09, 0.05, belly, { at: [0, 0.54, Z + 0.112] }, 14);
    c.on('spine').ball(0.1, 0.13, 0.04, belly, { at: [0, 0.69, Z + 0.112] }, 14);
    for (const [side, sign] of SIDES) for (const x of [-0.03, 0, 0.03]) c.on(`${side}LowerLeg`).ball(0.014, 0.014, 0.016, WHITE, { at: [sign * 0.048 + x, 0.028, 0.122] }, 7);
    // 尾巴和背上的刺
    for (let i = 0; i < 7; i++) {
      const size = 0.085 - i * 0.011;
      const [y, z] = [0.45 - i * 0.034 + i * i * 0.0045, -0.11 - i * 0.062];
      hips.ball(size, size, size * 1.1, main, { at: [0, y, z] }, 10);
      if (i % 2 === 0) hips.tube(0.002, 0.032, 0.06, spike, { at: [0, y + size * 0.8, z], scale: [0.5, 1, 1] }, 8);
    }
    for (const y of [0.64, 0.73, 0.82]) c.on('spine').tube(0.002, 0.045, 0.075, spike, { at: [0, y, Z - radiusAt(TORSO, y) * 1.12], rot: [-1.2, 0, 0], scale: [0.45, 1, 1] }, 8);
    c.on('spine').ring(0.085, 0.03, main, { at: [0, 0.85, Z], rot: [Math.PI / 2, 0, 0] });
  },
  wizard(c, main) {
    const inner = '#2f2466';
    c.torso(main, 1.06).sleeves(main, { width: 0.056, flare: 1.75, cuff: GOLD }).legs(inner, inner, '#6b3f8f');
    const robe = c.skirt(main, 0.24, 0.1, 0.25);
    const hips = c.on('hips');
    lathe(hips, [[0.242, 0.098], [0.236, 0.125]], GOLD);
    for (let y = 0.12; y < 0.6; y += 0.04) hips.box(0.02, 0.05, 0.012, GOLD, { at: surface(robe, y, 0, 0.002), rot: [-0.25, 0, 0] }, 0.003);
    for (const [y, a, size] of [[0.2, 0.6, 0.03], [0.3, -0.7, 0.026], [0.4, 0.85, 0.022], [0.22, -1.4, 0.024], [0.34, 1.7, 0.028], [0.2, 2.5, 0.03], [0.36, -2.5, 0.026], [0.46, -0.5, 0.018]] as const) star(hips, surface(robe, y, a, 0.002), size, '#ffe27a', [-0.2, a, 0]);
    // 披肩
    const s = c.on('spine');
    lathe(s, [[0.185, 0.71], [0.17, 0.76], [0.125, 0.83], [0.07, 0.868]], inner);
    lathe(s, [[0.188, 0.706], [0.184, 0.722]], GOLD);
    star(s, [0, 0.8, Z + 0.135], 0.036, GOLD, [-0.5, 0, 0]);
    c.belt(GOLD, '#8fe3ff', 0.6, 1.06);
  },
  astronaut(c, main) {
    const trim = '#ff7a3d';
    const gray = '#aeb7cc';
    c.torso(main, 1.2).sleeves(main, { width: 0.068, cuff: trim }).legs(main, main, gray, { wide: 1.25, boot: 0.1, sole: '#6d7690' });
    lathe(c.on('hips'), [[0.11, 0.43], [0.148, 0.48], [0.148, 0.62]], main);
    const s = c.on('spine');
    lathe(s, [[0.138, 0.6], [0.138, 0.63]], gray);
    for (const [side, sign] of SIDES) {
      c.on(`${side}UpperArm`).tube(0.073, 0.073, 0.022, trim, { at: [sign * 0.135, 0.715, 0], rot: [0, 0, sign * 0.32] }, 12);
      c.on(`${side}UpperLeg`).tube(0.088, 0.086, 0.022, trim, { at: [sign * 0.055, 0.385, -0.005] }, 12);
    }
    // 胸前的控制盒、領環、背包
    s.box(0.12, 0.075, 0.035, gray, { at: [0, 0.67, Z + 0.118] }, 0.012);
    ['#ff5c74', '#ffd23f', '#4cc46a'].forEach((color, i) => s.ball(0.013, 0.013, 0.008, color, { at: [-0.034 + i * 0.034, 0.724, Z + 0.153] }, 8));
    s.box(0.08, 0.018, 0.006, '#39c0f0', { at: [0, 0.685, Z + 0.152] }, 0.002);
    s.ring(0.095, 0.026, gray, { at: [0, 0.85, Z], rot: [Math.PI / 2, 0, 0] });
    s.box(0.2, 0.2, 0.09, WHITE, { at: [0, 0.63, Z - 0.165] }, 0.03).box(0.14, 0.02, 0.094, trim, { at: [0, 0.72, Z - 0.167] }, 0.005);
    star(s, [0.085, 0.765, Z + 0.115], 0.022, trim, [-0.2, 0.4, 0]);
  },
  princess(c, main) {
    const pink = '#ff9ec4';
    c.torso(main).sleeves(main, { puff: 0.082, lower: WHITE, width: 0.044 }).legs(WHITE, WHITE, '#ffb3d1');
    const skirt = c.skirt(main, 0.33, 0.1, 0.95);
    c.frill(skirt, 0.11, WHITE, 34, 0.03);
    // 裙上一圈垂墜的蕾絲，接點綁蝴蝶結
    around(10, (a) => {
      for (let k = -2; k <= 2; k++) c.on('hips').ball(0.022, 0.016, 0.014, WHITE, { at: surface(skirt, 0.3 - 0.035 * (1 - (k / 2) ** 2), a + k * 0.126, 0.004) }, 7);
      bow(c.on('hips'), surface(skirt, 0.32, a + 0.314, 0.012), 0.03, pink, [-0.35, a + 0.314, 0]);
    });
    const s = c.on('spine');
    lathe(s, [[0.114, 0.6], [0.116, 0.625]], GOLD);
    around(12, (a) => s.ball(0.011, 0.011, 0.011, WHITE, { at: [Math.cos(a) * 0.072, 0.85, Z + Math.sin(a) * 0.072] }, 7));
    s.ball(0.022, 0.026, 0.014, '#ff5c9a', { at: [0, 0.8, Z + 0.112] }, 10);
    bow(s, [0, 0.62, Z - 0.135], 0.12, pink, [0, Math.PI, 0]);
  },
};

export function outfitParts(id: OutfitId, color: string): Parts {
  const clothes = new Clothes();
  MODELS[id](clothes, color);
  return clothes.parts;
}
