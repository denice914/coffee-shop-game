// 做衣服用的工具：衣身、裙子、袖子、褲子、蝴蝶結……服裝在 clothes.ts 和 clothes-more.ts。
// 照 vivi 的身體尺寸做（腳底 y = 0、腰 0.6、肩膀 0.84、眼睛 1.02），每個零件跟著一根骨頭動。
import * as THREE from 'three';
import { Shape, cuts, type Vec } from './shape.ts';

export type BoneName = 'hips' | 'spine' | 'head' | `${'left' | 'right'}${'UpperArm' | 'LowerArm' | 'UpperLeg' | 'LowerLeg'}`;
export type Parts = Partial<Record<BoneName, Shape>>;

export const SIDES = [['left', 1], ['right', -1]] as const;
/** 身體中心線稍微往前 */
export const Z = 0.022;
export const DEEP = 0.92;
export const WHITE = '#ffffff';
export const GOLD = '#ffc53d';
export const SKIN = '#fbdcc4';

export type Profile = [radius: number, y: number][];

/** 轉一圈的形狀，適合裙子、衣身和帽子；deep 小於 1 時前後比左右薄。 */
export function lathe(s: Shape, profile: Profile, color: string, deep = DEEP, at: Vec = [0, 0, Z]): Shape {
  return s.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), cuts(24, 8)), color, { at, scale: [1, 1, deep] });
}

export const TORSO: Profile = [[0.1, 0.55], [0.108, 0.6], [0.112, 0.66], [0.128, 0.73], [0.126, 0.78], [0.1, 0.835], [0.06, 0.865], [0.001, 0.87]];

export function radiusAt(profile: Profile, y: number): number {
  for (let i = 1; i < profile.length; i++) {
    const [r0, y0] = profile[i - 1]!;
    const [r1, y1] = profile[i]!;
    if (y <= y1) return r0 + ((r1 - r0) * Math.max(0, y - y0)) / (y1 - y0);
  }
  return 0;
}

/** 衣身或裙子表面上的點；angle 0 是正前方。 */
export function surface(profile: Profile, y: number, angle = 0, out = 0): Vec {
  const r = radiusAt(profile, y) + out;
  return [Math.sin(angle) * r, y, Z + Math.cos(angle) * r * DEEP];
}

/** 貼在裙子前面的一片布，例如圍裙；half 是左右各轉多少。 */
export function panel(s: Shape, profile: Profile, half: number, from: number, to: number, color: string, out = 0.008): Shape {
  const points = Array.from({ length: 9 }, (_, i) => {
    const y = from + ((to - from) * i) / 8;
    return new THREE.Vector2(radiusAt(profile, y) + out, y);
  });
  return s.add(new THREE.LatheGeometry(points, 16, -half, half * 2), color, { at: [0, 0, Z], scale: [1, 1, DEEP] });
}

export class Clothes {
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

export const around = (count: number, run: (angle: number, i: number) => void): void => {
  for (let i = 0; i < count; i++) run((i / count) * Math.PI * 2, i);
};

/** 朝 angle 方向站好，再往後仰 tilt（負的是上面往內收）；繞一圈的花瓣、鱗片用 */
export function lean(angle: number, tilt: number): Vec {
  return [Math.atan2(Math.sin(tilt), Math.cos(angle) * Math.cos(tilt)), Math.asin(Math.sin(angle) * Math.cos(tilt)), Math.atan2(-Math.sin(angle) * Math.sin(tilt), Math.cos(angle))];
}

/** 繞著身體、前面開一道口的布（外套下襬、披風）；open 是開口兩邊各多少 */
export function wrap(s: Shape, profile: Profile, open: number, color: string, center = 0): Shape {
  const points = profile.map(([r, y]) => new THREE.Vector2(r, y));
  return s.add(new THREE.LatheGeometry(points, 24, center + open, Math.PI * 2 - open * 2), color, { at: [0, 0, Z], scale: [1, 1, DEEP] });
}

/** 把一串點連成厚薄一致的平片，例如旗子、翅膀、鰭 */
export function plate(s: Shape, points: readonly (readonly [number, number])[], depth: number, color: string, at: Vec, rot: Vec = [0, 0, 0]): Shape {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  return s.add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), color, { at, rot });
}
