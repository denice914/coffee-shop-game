// 做衣服用的工具：衣身、裙子、袖子、褲子、蝴蝶結……服裝在 clothes.ts 和 clothes-more.ts。
// 照 vivi 的身體尺寸做（腳底 y = 0、腰 0.6、肩膀 0.84、眼睛 1.02），每個零件跟著一根骨頭動。
import * as THREE from 'three';
import { Shape, cuts, type Vec } from './shape.ts';

export type BoneName = 'hips' | 'spine' | 'head' | `${'left' | 'right'}${'UpperArm' | 'LowerArm' | 'UpperLeg' | 'LowerLeg'}`;
export type Parts = Partial<Record<BoneName, Shape>>;

/** 縫線：第一個數是沿著布邊走了多遠，第二個是離縫線多遠；FAR 就是沒有縫線 */
const FAR = 9;
/** 一針連空隙多長（要和 finish.ts 一樣） */
const STITCH = 0.017;

/** 做衣服的 Shape：布邊自動車一圈線，真正的線在著色器裡畫，不多花三角形 */
class Cloth extends Shape {
  /** hem：下緣要不要車線；上臂和大腿的下緣被下一節蓋住，不用 */
  constructor(private readonly hem: boolean) {
    super();
  }

  protected override sew(part: THREE.BufferGeometry, from: THREE.BufferGeometry): void {
    const seam = new Float32Array(part.attributes.position!.count * 2).fill(FAR);
    part.setAttribute('seam', new THREE.BufferAttribute(seam, 2));
    // 圓角方塊沒有布邊，也沒有貼圖座標
    const uv = from.attributes.uv;
    if (!uv) return;
    const { points, phiLength, radiusTop = 0, radiusBottom = 0, height = 0 } = (from.parameters ?? {}) as { points?: THREE.Vector2[]; phiLength?: number; radiusTop?: number; radiusBottom?: number; height?: number };
    let length: number;
    let round: number;
    /** 貼圖的 v 換成離下緣多遠 */
    let up: (v: number) => number;
    if (points) {
      const sums = [0];
      for (let i = 1; i < points.length; i++) sums.push(sums[i - 1]! + Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y));
      length = sums.at(-1)!;
      const climbs = points.at(-1)!.y >= points[0]!.y;
      round = (phiLength ?? Math.PI * 2) * (climbs ? points[0]! : points.at(-1)!).x;
      up = (v) => {
        const s = sums[Math.round(v * (points.length - 1))]!;
        return climbs ? s : length - s;
      };
    } else if (height > 0.026 && Math.min(radiusTop, radiusBottom) > 0.04) {
      length = height;
      round = Math.PI * 2 * radiusBottom;
      up = (v) => v * height;
    } else return;
    // 寬的布車在下緣上面一點，窄的帶子車在正中間
    const line = length > 0.06 ? 0.014 : length / 2;
    if (length < 0.026 || round < 0.2 || (length > 0.06 && !this.hem)) return;
    const stitches = Math.round(round / STITCH) * STITCH;
    // 圓柱的上下兩個蓋子不算
    const side = points ? uv.count : 1 + Math.max(0, ...Array.from(from.index?.array ?? []).slice(0, from.groups?.[0]?.count ?? 0));
    for (let i = 0; i < side; i++) {
      seam[i * 2] = uv.array[i * 2]! * stitches;
      seam[i * 2 + 1] = up(uv.array[i * 2 + 1]!) - line;
    }
  }

  /** 蝴蝶結、小花是一般的 Shape 做的，沒有記布邊，補上 */
  override geometry(): THREE.BufferGeometry {
    for (const part of this.parts) {
      if (!part.attributes.seam) part.setAttribute('seam', new THREE.BufferAttribute(new Float32Array(part.attributes.position!.count * 2).fill(FAR), 2));
    }
    return super.geometry();
  }
}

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

/** 裙子的直摺有幾道（要和 finish.ts 的摺痕對齊） */
const FOLDS = 13;

/** 有摺的裙子：越往裙襬摺得越深，只往裡面收，裙上的花樣才不會被吃掉 */
function gathered(profile: Profile): THREE.BufferGeometry {
  const turns = FOLDS * 5;
  const skirt = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), turns);
  const { position, normal } = skirt.attributes;
  const [at, face] = [position!.array as Float32Array, normal!.array as Float32Array];
  const [low, high] = [profile[0]![1], profile.at(-1)![1]];
  for (let i = 0; i < position!.count; i++) {
    const [x, y, z] = [at[i * 3]!, at[i * 3 + 1]!, at[i * 3 + 2]!];
    const r = Math.hypot(x, z);
    const turn = Math.atan2(x, z);
    const wave = turn * FOLDS + Math.sin(y * 11) * 0.5;
    const deep = 0.055 * Math.min(1, (high - y) / Math.max(0.12, high - low));
    const k = 1 - deep * (0.5 - 0.5 * Math.sin(wave));
    at.set([x * k, y, z * k], i * 3);
    // 摺子的斜面：法線往旁邊轉一點
    const out = (face[i * 3]! * x + face[i * 3 + 2]! * z) / Math.max(r, 0.001);
    const spin = turn - Math.atan(deep * 0.5 * FOLDS * Math.cos(wave));
    face.set([Math.sin(spin) * out, face[i * 3 + 1]!, Math.cos(spin) * out], i * 3);
  }
  return skirt;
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

/** 順著衣服表面的一條布邊；angle 是在哪個方向，half 是左右各寬多少，out 是浮起來多少 */
export function strip(s: Shape, profile: Profile, angle: number, half: number, color: string, out = 0.003): Shape {
  const points = profile.map(([r, y]) => new THREE.Vector2(r + out, y));
  return s.add(new THREE.LatheGeometry(points, 2, angle - half, half * 2), color, { at: [0, 0, Z], scale: [1, 1, DEEP] });
}

/** 一圈鏤空的蕾絲：一個接一個的小半圓，中間各一顆小點 */
export function lace(s: Shape, profile: Profile, y: number, color: string, size = 0.017, out = 0.004): Shape {
  const loop = new THREE.TorusGeometry(size, size * 0.2, 3, 6, Math.PI);
  around(Math.round((Math.PI * radiusAt(profile, y)) / (size * 1.04)), (a) => {
    s.add(loop, color, { at: surface(profile, y, a, out), rot: [Math.PI, -a, 0] });
    s.ball(size * 0.34, size * 0.34, size * 0.2, color, { at: surface(profile, y - size * 0.35, a, out) }, 4);
  });
  return s;
}

/** 流蘇：一顆珠子下面垂幾條線 */
export function tassel(s: Shape, at: Vec, size: number, color: string, bead = GOLD): Shape {
  s.ball(size * 0.32, size * 0.32, size * 0.32, bead, { at }, 8);
  return s.tube(size * 0.16, size * 0.3, size, color, { at: [at[0], at[1] - size * 1.2, at[2]] }, 7);
}

export class Clothes {
  readonly parts: Parts = {};

  on(bone: BoneName): Shape {
    return (this.parts[bone] ??= new Cloth(!bone.includes('Upper')));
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
    this.on('hips').add(gathered(profile), color, { at: [0, 0, Z], scale: [1, 1, DEEP] });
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
