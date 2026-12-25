// 自製髮型：頭皮一層底，外面一束一束由粗到尖的髮絲。照薇薇的頭做，換到別張臉時由 people.ts 縮放。
// 座標和人物一樣：腳底是 0、眼睛高 1.02、臉朝 +z。顏色分兩種：髮絲跟著選的髮色變，髮圈、蝴蝶結維持原色（看 uv 的 u 分辨）。
import * as THREE from 'three';
import type { WigStyle } from '../outfits.ts';
import { Shape, paint, type Vec } from './shape.ts';

/** 頭的中心 */
const C: Vec = [0, 1.1, -0.02];
const RAD = Math.PI / 180;

/** 從頭的中心往各個方向，頭皮有多遠：一列一個仰角，一欄一個方位（0 是正前方，180 是後腦） */
const ELEVATIONS = [90, 60, 45, 30, 15, 0, -15, -30, -45];
const AZIMUTHS = [0, 30, 60, 90, 120, 150, 180];
const SCALP = [
  [0.284, 0.284, 0.284, 0.284, 0.284, 0.284, 0.284],
  [0.299, 0.298, 0.29, 0.287, 0.292, 0.292, 0.294],
  [0.303, 0.299, 0.289, 0.284, 0.291, 0.291, 0.294],
  [0.306, 0.296, 0.282, 0.271, 0.278, 0.282, 0.288],
  [0.298, 0.288, 0.273, 0.254, 0.257, 0.265, 0.277],
  [0.282, 0.277, 0.261, 0.244, 0.242, 0.249, 0.267],
  [0.275, 0.268, 0.261, 0.244, 0.235, 0.239, 0.257],
  [0.275, 0.268, 0.255, 0.244, 0.236, 0.236, 0.251],
  [0.275, 0.268, 0.25, 0.244, 0.239, 0.237, 0.249],
];

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

function reach(az: number, el: number): number {
  const a = Math.abs(((((az + 180) % 360) + 360) % 360) - 180);
  const col = Math.min(AZIMUTHS.length - 2, Math.floor(a / 30));
  const x = (a - AZIMUTHS[col]!) / 30;
  let row = 0;
  while (row < ELEVATIONS.length - 2 && el < ELEVATIONS[row + 1]!) row++;
  const y = Math.min(1, Math.max(0, (ELEVATIONS[row]! - el) / (ELEVATIONS[row]! - ELEVATIONS[row + 1]!)));
  return mix(mix(SCALP[row]![col]!, SCALP[row]![col + 1]!, x), mix(SCALP[row + 1]![col]!, SCALP[row + 1]![col + 1]!, x), y);
}

/** 頭皮上的一點：az 是方位（正的是角色的左邊），el 是仰角，lift 是離頭皮多高 */
export function on(az: number, el: number, lift = 0.012): Vec {
  const r = reach(az, el) + lift + 0.005;
  return [C[0] + Math.sin(az * RAD) * Math.cos(el * RAD) * r, C[1] + Math.sin(el * RAD) * r, C[2] + Math.cos(az * RAD) * Math.cos(el * RAD) * r];
}

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const vec = ({ x, y, z }: { x: number; y: number; z: number }): Vec => [x, y, z];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec): Vec => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mirror = ([x, y, z]: Vec): Vec => [-x, y, z];

/** 沿著頭皮從一點走到另一點 */
function over(from: Vec, to: Vec, lift: number, steps = 4): Vec[] {
  const [a, b] = [unit(sub(from, C)), unit(sub(to, C))];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const d = unit([mix(a[0], b[0], i / steps), mix(a[1], b[1], i / steps), mix(a[2], b[2], i / steps)]);
    return on(Math.atan2(d[0], d[2]) / RAD, Math.asin(d[1]) / RAD, lift);
  });
}

interface Lock {
  /** 最寬處的半寬和厚度 */
  w: number;
  t?: number;
  /** 根部、髮尾剩下多寬（0～1） */
  root?: number;
  tip?: number;
  /** 最寬的地方在哪裡（0～1） */
  belly?: number;
  /** 正面朝哪裡；沒寫就是從頭中心往外 */
  out?: (p: Vec, s: number) => Vec;
  /** 明暗，1 是原本的髮色 */
  shade?: number;
  steps?: number;
}

/** 貼圖左邊這一條是純白，給髮圈這些不跟著變色的零件用 */
const PLAIN_U = 0.04;

export class Wig {
  private readonly at: number[] = [];
  private readonly normals: number[] = [];
  private readonly uv: number[] = [];
  private readonly colors: number[] = [];
  private readonly index: number[] = [];
  private readonly extras: Shape;
  private seed = 1;

  /** fine：試衣間看得很近；店裡的人用粗一點的 */
  constructor(readonly fine: boolean, /** 戴了帽子：高高的髮型要壓低一點，帽子才戴得下 */ readonly hat = false) {
    this.extras = new Shape();
  }

  private random(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  /** 一束髮絲：順著 path 走，中間寬、髮尾尖 */
  lock(path: readonly Vec[], { w, t = w * 0.42, root = 0.45, tip = 0, belly = 0.42, out, shade = 1, steps }: Lock): this {
    const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const rows = Math.max(3, Math.round((steps ?? path.length * 2.4) * (this.fine ? 1 : 0.62)));
    const sides = this.fine ? 8 : 6;
    const start = this.at.length / 3;
    const u0 = 0.08 + this.random() * 0.5;
    const tone = shade * (0.94 + this.random() * 0.12);
    for (let i = 0; i <= rows; i++) {
      const s = i / rows;
      const p = vec(curve.getPoint(s));
      const along = vec(curve.getTangent(s));
      const facing = out ? out(p, s) : sub(p, [C[0], Math.min(C[1] + 0.02, Math.max(p[1], C[1] - 0.02)), C[2]]);
      const side = unit(cross(along, facing));
      const up = unit(cross(side, along));
      const wide = s < belly ? mix(root, 1, Math.sin((s / belly) * (Math.PI / 2))) : mix(tip, 1, Math.cos(((s - belly) / (1 - belly)) * (Math.PI / 2)) ** 0.75);
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2;
        const [x, y] = [Math.cos(a), Math.sin(a)];
        // 外側圓、內側平
        const high = y > 0 ? t : t * 0.35;
        const thick = 0.35 + 0.65 * wide;
        this.at.push(...add(add(p, side, x * w * wide), up, y * high * thick));
        const normal = unit(add([side[0] * x * high, side[1] * x * high, side[2] * x * high], up, y * w * 0.8 + 0.25 * high));
        this.normals.push(...normal);
        this.uv.push(u0 + (k <= sides / 2 ? k / (sides / 2) : 2 - k / (sides / 2)) * 0.36, s);
        this.colors.push(tone, tone, tone);
        if (i < rows && k < sides) {
          const v = start + i * (sides + 1) + k;
          this.index.push(v, v + sides + 1, v + 1, v + 1, v + sides + 1, v + sides + 2);
        }
      }
    }
    return this;
  }

  /** 左右各一束 */
  both(path: readonly Vec[], options: Lock): this {
    const { out } = options;
    return this.lock(path, options).lock(path.map(mirror), { ...options, ...(out && { out: (p: Vec, s: number) => mirror(out(mirror(p), s)) }) });
  }

  /** 頭皮上的一層底；edge 是每個方位的髮際線仰角（方位 0～180，左右一樣） */
  cap(edge: (az: number) => number, lift = 0.012, shade = 0.86): this {
    const [around, rows] = this.fine ? [32, 9] : [22, 6];
    const start = this.at.length / 3;
    for (let i = 0; i <= rows; i++) {
      for (let k = 0; k <= around; k++) {
        const az = (k / around) * 360 - 180;
        const el = mix(90, edge(Math.abs(az)), i / rows);
        const p = on(az, el, lift);
        this.at.push(...p);
        this.normals.push(...unit(sub(p, C)));
        this.uv.push(0.1 + (k / around) * 0.85, 0.1 + (i / rows) * 0.8);
        this.colors.push(shade, shade, shade);
        if (i < rows && k < around) {
          const v = start + i * (around + 1) + k;
          this.index.push(v, v + around + 1, v + 1, v + 1, v + around + 1, v + around + 2);
        }
      }
    }
    return this;
  }

  /** 一團捲髮 */
  puff(at: Vec, [rx, ry, rz]: Vec, shade = 1): this {
    const g = new THREE.SphereGeometry(1, this.fine ? 12 : 8, this.fine ? 8 : 5);
    const start = this.at.length / 3;
    const [p, n, uv] = [g.attributes.position!.array, g.attributes.normal!.array, g.attributes.uv!.array];
    const turn = this.random() * 0.4;
    const tone = shade * (0.93 + this.random() * 0.12);
    for (let i = 0; i < p.length / 3; i++) {
      this.at.push(at[0] + p[i * 3]! * rx, at[1] + p[i * 3 + 1]! * ry, at[2] + p[i * 3 + 2]! * rz);
      this.normals.push(n[i * 3]!, n[i * 3 + 1]!, n[i * 3 + 2]!);
      this.uv.push(0.08 + turn + uv[i * 2]! * 0.5, 1 - uv[i * 2 + 1]!);
      this.colors.push(tone, tone, tone);
    }
    for (const i of Array.from((g.index as THREE.BufferAttribute).array)) this.index.push(start + i);
    g.dispose();
    return this;
  }

  /** 三股辮：三束粗髮繞著同一條線走 */
  braid(path: readonly Vec[], { w, turns, out }: { w: number; turns: number; out: Vec }): this {
    const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const count = Math.round(turns * 6);
    for (let strand = 0; strand < 3; strand++) {
      const points = Array.from({ length: count + 1 }, (_, i): Vec => {
        const s = i / count;
        const p = vec(curve.getPoint(s));
        const side = unit(cross(vec(curve.getTangent(s)), out));
        const a = s * turns * Math.PI * 2 + (strand * Math.PI * 2) / 3;
        const wide = w * mix(1, 0.62, s);
        return add(add(p, side, Math.sin(a) * wide * 0.62), out, Math.sin(a * 2) * wide * 0.36);
      });
      this.lock(points, { w: w * 0.62, t: w * 0.52, root: 0.95, tip: 0.6, belly: 0.3, out: () => out, steps: count * 2.2, shade: 0.94 + strand * 0.05 });
    }
    return this;
  }

  /** 髮圈、蝴蝶結、髮夾：顏色不跟著髮色變 */
  deco(make: (s: Shape) => void): this {
    make(this.extras);
    return this;
  }

  /** 以頭的關節為原點的模型，直接掛在頭的骨頭上 */
  geometry(neck: readonly [number, number, number]): THREE.BufferGeometry {
    if (!this.extras.empty) {
      const g = this.extras.geometry();
      const start = this.at.length / 3;
      const count = g.attributes.position!.count;
      const push = (into: number[], from: ArrayLike<number>) => {
        for (let i = 0; i < from.length; i++) into.push(from[i]!);
      };
      push(this.at, g.attributes.position!.array);
      push(this.normals, g.attributes.normal!.array);
      push(this.colors, g.attributes.color!.array);
      for (let i = 0; i < count; i++) this.uv.push(PLAIN_U / 2, 0.5);
      for (const i of (g.index as THREE.BufferAttribute).array) this.index.push(start + i);
      g.dispose();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(this.index), 1));
    geometry.translate(-neck[0], -neck[1], -neck[2]);
    return geometry;
  }
}

/** 髮絲的貼圖：直的細紋、頭頂一圈光澤，髮根和髮尾深一點 */
export const hairMap: THREE.Texture = paint(256, 256, (ctx) => {
  const [w, h] = [256, 256];
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < h; y++) {
    const s = y / h;
    const base = 0.72 + 0.1 * Math.min(1, s / 0.2) + 0.13 * Math.exp(-(((s - 0.33) / 0.09) ** 2)) - 0.16 * Math.max(0, (s - 0.6) / 0.4);
    const v = Math.round(base * 255);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.ceil(PLAIN_U * w), y, w, 1);
  }
  for (let i = 0; i < 90; i++) {
    const x = PLAIN_U * w + 2 + random() * w;
    const dark = random() < 0.62;
    const line = ctx.createLinearGradient(0, 0, 0, h);
    const color = dark ? '40,20,40' : '255,250,240';
    const [from, to, strong] = [random() * 0.4, 0.55 + random() * 0.45, dark ? 0.2 : 0.16];
    line.addColorStop(0, `rgba(${color},0)`);
    line.addColorStop(from, `rgba(${color},${strong * 0.6})`);
    line.addColorStop((from + to) / 2, `rgba(${color},${strong})`);
    line.addColorStop(to, `rgba(${color},0)`);
    ctx.fillStyle = line;
    ctx.fillRect(x, 0, 1 + random() * 3, h);
  }
});
hairMap.flipY = false;

/** 髮際線：額頭高、耳朵前面往下、後腦到脖子；front 是額頭的仰角 */
const hairline = (front: number, ear = -8, nape = -50) => (az: number): number => (az < 50 ? mix(front, front - 8, az / 50) : az < 78 ? mix(front - 8, ear, (az - 50) / 28) : az < 104 ? mix(ear, nape, (az - 78) / 26) : nape);

/** 額前的一排瀏海：每一束是 [根部方位, 髮尾方位, 髮尾仰角, 半寬] */
function bangs(wig: Wig, list: readonly (readonly [number, number, number, number])[], crown = 66, lift = 0.026): void {
  list.forEach(([from, to, end, w], i) => {
    wig.lock([on(from * 1.6, crown, lift * 0.7), on(mix(from, to, 0.4), mix(crown, end, 0.36), lift), on(mix(from, to, 0.75), mix(crown, end, 0.72), lift + 0.004), on(to, end, lift * 0.55)], { w, t: w * 0.36, root: 0.6, belly: 0.5, shade: i % 2 ? 1 : 0.95 });
  });
}

interface Style {
  /** 帽子戴在多高（從脖子的關節算） */
  top: number;
  /** 頭頂很高，戴帽子時要換成壓低的樣子（wig.hat） */
  tall?: true;
  make(wig: Wig): void;
}

/** 從頭旁邊垂下來的一點：方位、高度、離中線多遠 */
const hang = (az: number, y: number, r: number): Vec => [Math.sin(az * RAD) * r, y, C[2] + Math.cos(az * RAD) * r];

export const WIG_STYLES: Record<WigStyle, Style> = {
  // 高高的雙馬尾：從旁邊鼓出來再垂到腰，髮尾往外捲
  twintails: {
    top: 0.52,
    make(wig) {
      wig.cap(hairline(34, -6, -46));
      const base: Vec = [0.235, 1.3, -0.07];
      // 頭髮都往髮圈梳
      for (const [az, el] of [[4, 86], [12, 52], [30, 38], [48, 26], [66, 8], [84, -4], [102, -18], [118, -34], [136, -44], [154, -48], [170, -44], [174, -20], [175, 8], [175, 36], [172, 64]] as const) {
        const path = over(on(az, el), base, 0.014, 4);
        wig.both(path, { w: 0.062, t: 0.02, root: 0.72, tip: 0.35, belly: 0.45 });
      }
      wig.lock([on(180, 78, 0.006), on(180, 40, 0.006), on(180, 0, 0.006), on(180, -40, 0.004)], { w: 0.05, t: 0.012, root: 0.8, tip: 0.5, shade: 0.9 });
      bangs(wig, [[-30, -46, -2, 0.05], [30, 46, -2, 0.05], [-16, -26, 4, 0.052], [16, 26, 4, 0.052], [-5, -11, 1, 0.046], [7, 9, 6, 0.046]]);
      wig.both([on(52, 46, 0.02), on(62, 22, 0.026), [0.268, 1.06, 0.12], [0.262, 0.94, 0.12], [0.245, 0.86, 0.135]], { w: 0.036, root: 0.5, belly: 0.4 });
      const tail = (dx: number, dz: number, long: number, curl: number, w: number, shade = 1) =>
        wig.both([base, [base[0] + 0.1 + dx * 0.4, 1.35, base[2] + dz * 0.4], [base[0] + 0.19 + dx, 1.2, base[2] + dz], [base[0] + 0.2 + dx * 1.1, 0.98, base[2] + dz * 1.2], [base[0] + 0.15 + dx, 0.98 - long * 0.62, base[2] + dz * 1.1], [base[0] + 0.15 + dx + curl, 0.98 - long, base[2] + dz * 0.8 + 0.02]], {
          w, t: w * 0.62, root: 0.4, belly: 0.45, shade, steps: 13,
          out: (p) => sub(p, [base[0] + 0.12, p[1], base[2]]),
        });
      tail(0, 0, 0.36, 0.05, 0.075, 0.92);
      tail(0.05, 0.03, 0.33, 0.08, 0.062);
      tail(-0.05, 0.06, 0.38, 0.02, 0.058, 0.97);
      tail(-0.03, -0.065, 0.36, 0.06, 0.06, 0.95);
      tail(0.03, -0.05, 0.28, 0.1, 0.054, 1.03);
      tail(-0.07, 0.01, 0.42, -0.02, 0.05, 1.02);
      wig.deco((s) => {
        for (const side of [-1, 1]) {
          s.ring(0.038, 0.024, '#ff5f8f', { at: [side * 0.255, 1.312, -0.07], rot: [0, side * Math.PI * 0.42, 0] });
          for (const lr of [-1, 1]) s.ball(0.052, 0.036, 0.02, '#ff7fa8', { at: [side * 0.262 + lr * 0.05, 1.35, -0.035], rot: [0, side * 0.6, lr * 0.45] }, 10);
          s.ball(0.02, 0.02, 0.018, '#fff2a8', { at: [side * 0.268, 1.342, -0.02] }, 8);
        }
      });
    },
  },

  // 中分兩條麻花辮，垂在胸前
  braids: {
    top: 0.5,
    make(wig) {
      wig.cap(hairline(36, -8, -50));
      const base: Vec = [0.232, 0.985, 0.03];
      // 從中間的分線往兩邊梳到耳後
      for (const [az, el, lift] of [[2, 44, 0.02], [3, 56, 0.022], [5, 68, 0.02], [8, 80, 0.018], [172, 84, 0.016], [174, 70, 0.016], [175, 54, 0.015], [175, 38, 0.014], [175, 22, 0.014], [175, 6, 0.014], [175, -10, 0.013], [174, -26, 0.012], [170, -40, 0.011], [150, -50, 0.01], [128, -46, 0.01]] as const) {
        wig.both(over(on(az, el), base, lift, 5), { w: 0.056, t: 0.02, root: 0.7, tip: 0.4, belly: 0.5 });
      }
      wig.lock([on(180, 80, 0.004), on(180, 40, 0.004), on(180, 0, 0.004), on(180, -44, 0.002)], { w: 0.04, t: 0.012, root: 0.8, tip: 0.5, shade: 0.84 });
      // 額前兩片往旁邊彎的瀏海
      for (const [az, el, end, w] of [[4, 58, 40, 0.05], [6, 66, 58, 0.046], [3, 50, 24, 0.04]] as const) wig.both([on(az, el, 0.024), on(az + end * 0.42, el - 16, 0.034), on(end, 14, 0.03), on(end + 12, -6, 0.018)], { w, t: 0.016, root: 0.45, belly: 0.45 });
      // 幾根碎髮
      wig.both([on(30, 40, 0.02), on(38, 14, 0.03), on(44, -10, 0.03)], { w: 0.014, root: 0.4 });
      const down: Vec[] = [base, [0.268, 0.9, 0.09], [0.252, 0.8, 0.165], [0.222, 0.68, 0.205], [0.205, 0.585, 0.205]];
      wig.braid(down, { w: 0.054, turns: 3.4, out: unit([0.35, 0, 1]) }).braid(down.map(mirror), { w: 0.054, turns: 3.4, out: unit([-0.35, 0, 1]) });
      for (const [dx, dz, w] of [[0, 0.014, 0.028], [0.022, 0, 0.024], [-0.022, 0, 0.024], [0, -0.014, 0.026]] as const) {
        wig.both([[0.203, 0.585, 0.205], [0.202 + dx * 1.5, 0.545, 0.207 + dz * 1.4], [0.2 + dx, 0.48, 0.2 + dz]], { w, root: 0.55, belly: 0.35, out: () => [dx * 20, 0, 1] });
      }
      wig.deco((s) => {
        for (const side of [-1, 1]) {
          s.ring(0.026, 0.013, '#3fa7e0', { at: [side * 0.204, 0.588, 0.205], rot: [Math.PI / 2, 0, 0] });
          for (const lr of [-1, 1]) s.ball(0.04, 0.026, 0.012, '#5ec0f2', { at: [side * 0.204 + lr * 0.036, 0.6, 0.238], rot: [0, 0, lr * 0.4] }, 10).ball(0.014, 0.034, 0.008, '#3fa7e0', { at: [side * 0.204 + lr * 0.016, 0.562, 0.238], rot: [0, 0, lr * 0.35] }, 8);
          s.ball(0.014, 0.014, 0.012, '#ffffff', { at: [side * 0.204, 0.6, 0.246] }, 8);
        }
      });
    },
  },

  // 飛機頭：兩側往後梳得服貼，前面高高捲起一大團
  pompadour: {
    top: 0.52,
    tall: true,
    make(wig) {
      wig.cap(hairline(33, -4, -48), 0.012, 0.8);
      // 兩側和後面往後梳
      for (const [az, el, az2, el2] of [[36, 32, 140, 34], [50, 22, 148, 18], [62, 10, 152, 2], [72, 0, 156, -14], [84, -10, 162, -26], [30, 46, 134, 52]] as const) wig.both([on(az, el, 0.012), on(mix(az, az2, 0.35), mix(el, el2, 0.35) + 3, 0.022), on(mix(az, az2, 0.7), mix(el, el2, 0.7), 0.02), on(az2, el2, 0.008)], { w: 0.05, t: 0.018, root: 0.55, tip: 0.1, belly: 0.45 });
      for (const az of [-24, -8, 8, 24]) wig.lock([on(180 + az * 0.4, 66, 0.014), on(180 + az, 34, 0.022), on(180 + az, -4, 0.02), on(180 + az * 0.9, -50, 0.006)], { w: 0.058, t: 0.02, root: 0.7, tip: 0.1 });
      // 前面那一大團：從額頭往前鼓、往上捲，再往後收
      // 裡面先墊一團，側面看才是實心的
      const [low, near] = wig.hat ? [0.2, 0.8] : [1, 1];
      wig.puff([0, 1.3 + 0.085 * low, 0.13], [0.165, 0.085 * low, 0.165 * near], 0.82).puff([0, 1.34 + 0.045 * low, -0.02], [0.15, 0.05 * low, 0.16], 0.82);
      for (const [x, w, high, far, shade] of [[-0.15, 0.05, -0.035, -0.03, 0.92], [0.15, 0.05, -0.035, -0.03, 0.92], [-0.1, 0.056, 0, 0, 0.96], [0.1, 0.056, 0, 0, 0.96], [-0.048, 0.058, 0.018, 0.016, 1], [0.048, 0.058, 0.018, 0.016, 1.02], [0, 0.05, 0.026, 0.022, 1.04]] as const) {
        wig.lock([[x * 1.02, 1.29, 0.215], [x * 1.05, 1.325, 0.285 + far], [x * 1.04, 1.4 + high * 0.6, 0.315 + far], [x, 1.465 + high, 0.25 + far * 0.6], [x * 0.98, 1.475 + high, 0.13], [x * 0.95, 1.44 + high * 0.6, 0.0], [x * 0.9, 1.39, -0.12], [x * 0.8, 1.31, -0.23]].map(([px, py, pz]): Vec => [px!, py! > 1.3 ? 1.3 + (py! - 1.3) * low : py!, pz! > 0 ? pz! * near : pz!]), {
          w, t: 0.045, root: 0.8, tip: 0.3, belly: 0.4, shade, steps: 18,
          out: (p) => sub(p, [p[0] * 0.4, 1.3, 0.08]),
        });
      }
      // 鬢角
      wig.both([on(70, 12, 0.014), on(74, -8, 0.016), on(74, -26, 0.012)], { w: 0.022, t: 0.01, root: 0.8 });
    },
  },

  // 大波浪：旁分，一路彎彎地垂到腰
  waves: {
    top: 0.51,
    make(wig) {
      wig.cap(hairline(36, -8, -50));
      const part = 16;
      // 裡面一層把脖子後面填滿
      for (const az of [100, 126, 152, 180, 208, 234, 260]) wig.lock([on(az, 40, 0.012), on(az, 0, 0.02), hang(az, 0.98, 0.262), hang(az, 0.82, 0.25), hang(az, 0.68, 0.23)], { w: 0.075, t: 0.03, root: 0.8, tip: 0.55, shade: 0.82 });
      const wave = (az: number, from: number, long: number, r: number, w: number, shade: number, phase: number) => {
        const path: Vec[] = [on(mix(part, az, 0.12), 82, 0.02), on(mix(from, az, 0.6), 52, 0.03), on(az, 22, 0.034), on(az, -4, 0.038)];
        const count = 7;
        for (let i = 1; i <= count; i++) {
          const s = i / count;
          const bend = Math.sin(phase + s * Math.PI * 3.1);
          path.push(hang(az + bend * 9, 1.06 - long * s, r + bend * 0.022 - s * 0.02));
        }
        wig.lock(path, { w, t: w * 0.5, root: 0.4, belly: 0.55, shade, steps: 26 });
      };
      for (const [i, az] of [66, 88, 112, 138, 163, 188, 213, 238, 262, 286, 306].entries()) wave(az, az, 0.5 + (i % 3) * 0.035, 0.298, 0.062, i % 2 ? 1 : 0.94, i * 1.1);
      for (const [i, az] of [78, 126, 176, 226, 278].entries()) wave(az, az, 0.4, 0.318, 0.05, 1.05, i * 2.1 + 0.8);
      // 旁分的長瀏海往兩邊帶過去
      wig.lock([on(part, 62, 0.024), on(-8, 42, 0.036), on(-34, 22, 0.036), on(-56, 0, 0.03), hang(-66, 0.95, 0.298)], { w: 0.066, t: 0.022, root: 0.45, belly: 0.4 });
      wig.lock([on(part, 72, 0.026), on(-16, 52, 0.036), on(-44, 34, 0.036), on(-64, 12, 0.032), on(-72, -14, 0.028)], { w: 0.064, t: 0.022, root: 0.45, belly: 0.45, shade: 0.96 });
      wig.lock([on(part, 62, 0.024), on(32, 44, 0.034), on(50, 22, 0.034), on(62, -2, 0.03), hang(66, 0.95, 0.298)], { w: 0.054, t: 0.022, root: 0.45, belly: 0.4, shade: 1.03 });
      wig.lock([on(part, 50, 0.022), on(4, 34, 0.03), on(-18, 16, 0.03), on(-36, 2, 0.022)], { w: 0.034, t: 0.014, root: 0.4, belly: 0.4, shade: 1.04 });
    },
  },

  // 蘑菇頭：一圈又厚又整齊，剪到眉毛和耳朵
  mushroom: {
    top: 0.55,
    make(wig) {
      wig.cap(hairline(30, -10, -44));
      const level = (az: number): number => (Math.abs(az) < 60 ? 10 : Math.abs(az) < 100 ? mix(10, -14, (Math.abs(az) - 60) / 40) : -18);
      // 裡面短的一層，邊緣看起來才厚
      for (let az = -165; az <= 180; az += 23) wig.lock([on(az, 40, 0.02), on(az, 16, 0.042), on(az, level(az) - 5, 0.016)], { w: 0.066, t: 0.03, root: 0.9, tip: 0.8, shade: 0.78 });
      for (let i = 0; i < 22; i++) {
        const az = -180 + (i * 360) / 22;
        const end = level(az) + (i % 2 ? 0 : -1.5);
        wig.lock([on(az, 84, 0.03), on(az, 62, 0.062), on(az, 38, 0.082), on(az, mix(end, 38, 0.35), 0.078), on(az, end, 0.05)], { w: 0.054, t: 0.024, root: 0.3, tip: 0.86, belly: 0.72, shade: i % 2 ? 1 : 0.95, steps: 13 });
      }
      // 後頸推短
      for (const az of [140, 160, 180, 200, 220]) wig.lock([on(az, -10, 0.014), on(az, -34, 0.014), on(az, -52, 0.004)], { w: 0.05, t: 0.012, root: 0.9, tip: 0.3, shade: 0.86 });
    },
  },

  // 爆炸頭：一大團捲捲的毛球
  afro: {
    top: 0.55,
    tall: true,
    make(wig) {
      wig.cap(hairline(28, 0, -46), 0.016, 0.78);
      // 戴帽子時頭頂壓扁，兩邊更蓬
      const [middle, high, out] = wig.hat ? [1.16, 0.23, 0.35] : [1.235, 0.31, 0.35];
      wig.puff([0, middle, -0.075], [out + 0.01, high - 0.01, 0.33], 0.8);
      const count = wig.fine ? 120 : 84;
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 1.42;
        const flat = Math.sqrt(Math.max(0, 1 - y * y));
        const a = i * 2.39996;
        const [x, z] = [Math.sin(a) * flat, Math.cos(a) * flat];
        // 臉的前面不要擋到
        if (z > 0.42 && y < 0.36) continue;
        if (z > 0.1 && y < -0.05) continue;
        const size = (wig.fine ? 0.068 : 0.08) + (i % 5) * 0.005;
        wig.puff([x * out, middle + y * high * (wig.hat && y < 0 ? 1.1 : 1), -0.075 + z * 0.325], [size, size * 0.94, size], 0.93 + (i % 3) * 0.06);
      }
      // 額頭上緣一排小捲
      for (let az = -56; az <= 56; az += 14) wig.puff(on(az, 32 - Math.abs(az) * 0.08 + (az % 28 ? 3 : 0), 0.05), [0.05, 0.046, 0.046], 0.98);
      wig.both([on(70, 14, 0.02), on(74, -4, 0.022), on(74, -18, 0.012)], { w: 0.026, t: 0.014, root: 0.8, shade: 0.9 });
    },
  },

  // 高馬尾：全部往上梳，一大把從頭頂後面甩下來
  ponytail: {
    top: 0.52,
    make(wig) {
      wig.cap(hairline(36, -4, -50));
      const base: Vec = [0, 1.385, -0.2];
      for (const [az, el] of [[8, 44], [22, 42], [38, 34], [54, 22], [68, 8], [82, -6], [98, -18], [114, -34], [132, -46], [150, -50], [168, -50]] as const) wig.both(over(on(az, el), base, 0.015, 5), { w: 0.056, t: 0.02, root: 0.75, tip: 0.3, belly: 0.4 });
      wig.lock(over(on(180, -50), base, 0.014, 5), { w: 0.056, t: 0.02, root: 0.75, tip: 0.3 });
      // 斜瀏海和兩邊的鬢髮
      wig.lock([on(18, 56, 0.022), on(2, 38, 0.036), on(-20, 18, 0.034), on(-40, 0, 0.022)], { w: 0.062, t: 0.02, root: 0.5, belly: 0.42 });
      wig.lock([on(18, 60, 0.024), on(-12, 44, 0.036), on(-38, 24, 0.034), on(-56, 2, 0.024)], { w: 0.054, t: 0.02, root: 0.5, belly: 0.45, shade: 0.95 });
      wig.lock([on(20, 54, 0.022), on(32, 34, 0.034), on(46, 14, 0.03), on(54, -4, 0.02)], { w: 0.046, t: 0.018, root: 0.5, belly: 0.42, shade: 1.02 });
      wig.both([on(60, 32, 0.02), on(66, 8, 0.028), [0.262, 1.02, 0.1], [0.248, 0.9, 0.12]], { w: 0.026, root: 0.5 });
      const tail = (x: number, z: number, long: number, swing: number, w: number, shade = 1) =>
        wig.lock([base, [x * 0.5, 1.47 + z * 0.3, -0.29], [x, 1.42, -0.4 - z], [x * 1.25, 1.22, -0.43 - z], [x * 1.2 + swing * 0.5, 1.0, -0.38 - z], [x + swing, 1.0 - long * 0.6, -0.34 - z * 0.8], [x * 0.6 + swing * 1.6, 1.0 - long, -0.37 - z * 0.4]], { w, t: w * 0.7, root: 0.45, belly: 0.45, shade, steps: 16, out: (p) => sub(p, [0, p[1] - 0.02, -0.3]) });
      tail(0, 0.01, 0.4, 0.03, 0.085, 0.92);
      tail(-0.06, 0, 0.34, 0.01, 0.066);
      tail(0.06, 0, 0.36, 0.05, 0.066, 0.97);
      tail(-0.03, 0.045, 0.42, 0.05, 0.058, 1.03);
      tail(0.035, 0.05, 0.3, 0.02, 0.056);
      tail(0.0, -0.05, 0.36, -0.02, 0.06, 0.9);
      wig.deco((s) => {
        s.ring(0.052, 0.03, '#3fb08f', { at: [0, 1.405, -0.222], rot: [0.95, 0, 0] });
        for (let i = 0; i < 9; i++) s.ball(0.03, 0.03, 0.03, i % 2 ? '#57c9a6' : '#3fb08f', { at: [Math.sin((i / 9) * Math.PI * 2) * 0.06, 1.405 + Math.cos((i / 9) * Math.PI * 2) * 0.036, -0.222 - Math.cos((i / 9) * Math.PI * 2) * 0.05] }, 8);
      });
    },
  },

  // 武士髻：兩側貼著頭往上梳，頭頂紮一個小髻
  topknot: {
    top: 0.49,
    tall: true,
    make(wig) {
      wig.cap(hairline(40, -2, -48), 0.012, 0.84);
      // 戴帽子時，髻改紮在後腦
      const base: Vec = wig.hat ? [0, 1.19, -0.315] : [0, 1.405, -0.09];
      for (const [az, el] of [[0, 46], [14, 46], [28, 43], [42, 36], [55, 24], [68, 10], [82, -2], [98, -18], [116, -36], [136, -46], [158, -48]] as const) wig.both(over(on(az, el), base, 0.013, 4), { w: 0.056, t: 0.019, root: 0.75, tip: 0.35, belly: 0.4, shade: az % 28 ? 1 : 0.94 });
      wig.lock(over(on(180, -48), base, 0.013, 4), { w: 0.058, t: 0.019, root: 0.75, tip: 0.35 });
      // 髻：往上豎起來，頂端散開一點
      const turn = wig.hat ? -1.35 : 0;
      const place = ([x, y, z]: Vec): Vec => [x, base[1] + (y - 1.405) * Math.cos(turn) - (z + 0.09) * Math.sin(turn), base[2] + (y - 1.405) * Math.sin(turn) + (z + 0.09) * Math.cos(turn)];
      wig.puff(place([0, 1.475, -0.1]), [0.074, 0.066, 0.074], 0.95);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const [x, z] = [Math.sin(a), Math.cos(a)];
        wig.lock(([[x * 0.03, 1.43, -0.1 + z * 0.03], [x * 0.078, 1.475, -0.1 + z * 0.078], [x * 0.05, 1.525, -0.1 + z * 0.05], [x * 0.012, 1.535, -0.1 + z * 0.012]] as Vec[]).map(place), { w: 0.04, t: 0.02, root: 0.6, tip: 0.3, out: (p) => sub(p, place([0, 1.44, -0.1])) });
      }
      for (const [x, z, h] of [[0.03, -0.03, 0.09], [-0.035, -0.02, 0.075], [0, 0.03, 0.06]] as const) wig.lock(([[0, 1.51, -0.1], [x * 0.7, 1.55, -0.1 + z], [x * 2, 1.53 + h * 0.6, -0.1 + z * 2.6]] as Vec[]).map(place), { w: 0.018, root: 0.7 });
      // 額前落下的兩根
      wig.lock([on(10, 46, 0.018), on(20, 34, 0.04), on(28, 12, 0.04), on(30, -10, 0.026)], { w: 0.018, root: 0.5 });
      wig.lock([on(-6, 46, 0.018), on(-18, 36, 0.04), on(-30, 16, 0.038), on(-38, 2, 0.026)], { w: 0.016, root: 0.5 });
      wig.both([on(70, 12, 0.014), on(75, -10, 0.018), on(74, -34, 0.014)], { w: 0.02, t: 0.01, root: 0.8 });
      wig.deco((s) => s.ring(0.046, 0.016, '#d9473f', { at: place([0, 1.428, -0.095]), rot: [Math.PI / 2 + turn, 0, 0] }));
    },
  },

  // 公主捲：兩邊各垂三條螺旋捲，頭上一個大緞帶
  drills: {
    top: 0.51,
    make(wig) {
      wig.cap(hairline(34, -6, -50));
      for (let i = 0; i < 16; i++) {
        const az = 72 + (i * 216) / 15;
        wig.lock([on(az, 80, 0.016), on(az, 48, 0.026), on(az, 14, 0.028), on(az, -20, 0.024), on(az, -48, 0.008)], { w: 0.056, t: 0.02, root: 0.45, tip: 0.35, belly: 0.55, shade: i % 2 ? 1 : 0.95 });
      }
      bangs(wig, [[-26, -40, 2, 0.05], [26, 40, 2, 0.05], [-12, -20, 8, 0.048], [12, 20, 8, 0.048], [0, 0, 5, 0.046]]);
      wig.both([on(50, 48, 0.02), on(60, 24, 0.03), on(68, 0, 0.028), on(72, -20, 0.02)], { w: 0.04, t: 0.018, root: 0.5 });
      /** 一條螺旋捲：越往下越細 */
      const drill = (x: number, y: number, z: number, long: number, r: number, turns: number, shade: number, flip: number) => {
        const n = Math.round(turns * 7);
        const path = Array.from({ length: n + 1 }, (_, i): Vec => {
          const s = i / n;
          const a = flip * s * turns * Math.PI * 2;
          const size = r * (s < 0.12 ? mix(0.3, 1, s / 0.12) : mix(1, 0.24, (s - 0.12) / 0.88));
          return [x + Math.sin(a) * size, y - long * s, z + Math.cos(a) * size];
        });
        wig.lock(path, { w: (long / turns) * 0.62, t: r * 0.42, root: 0.7, tip: 0.3, belly: 0.3, shade, steps: n * 1.5, out: (p) => sub(p, [x, p[1] + 0.012, z]) });
      };
      for (const side of [-1, 1]) {
        drill(side * 0.272, 1.09, 0.03, 0.46, 0.066, 4.6, 1, side);
        drill(side * 0.262, 1.06, -0.095, 0.44, 0.064, 4.4, 0.95, side);
        drill(side * 0.18, 1.0, -0.2, 0.36, 0.06, 3.8, 0.97, side);
      }
      drill(0.06, 0.98, -0.255, 0.3, 0.056, 3.2, 0.92, 1);
      drill(-0.06, 0.98, -0.255, 0.3, 0.056, 3.2, 0.95, -1);
      wig.deco((s) => {
        for (const lr of [-1, 1]) {
          s.ball(0.088, 0.056, 0.024, '#4f7fe0', { at: [lr * 0.078, 1.4, -0.105], rot: [0.1, lr * 0.25, lr * 0.32] }, 12);
          s.ball(0.03, 0.078, 0.014, '#3c67c4', { at: [lr * 0.05, 1.345, -0.16], rot: [0.75, 0, lr * 0.5] }, 10);
        }
        s.ball(0.03, 0.032, 0.03, '#7ea6f7', { at: [0, 1.4, -0.1] }, 10);
      });
    },
  },

  // 雞冠頭：兩側剃短，中間一排高高豎起來
  mohawk: {
    top: 0.5,
    tall: true,
    make(wig) {
      wig.cap(hairline(30, -4, -46), 0.013, 0.5);
      const rows = 9;
      for (let i = 0; i <= rows; i++) {
        const k = i / rows;
        // 從額頭一路排到後頸
        const around = mix(-50, 128, k);
        const root = (lift: number, x: number): Vec => {
          const a = around * RAD;
          const p = on(a > 0 ? 180 : 0, 90 - Math.abs(around), 0);
          const d = unit(sub(p, C));
          return add([x, p[1], p[2]], d, lift);
        };
        const tall = (0.13 + 0.12 * Math.sin(Math.min(1, k * 1.35 + 0.12) * Math.PI * 0.8)) * (wig.hat && around < 62 ? 0.12 : 1);
        for (const [x, w, h, shade] of [[-0.036, 0.05, 0.8, 0.88], [0.036, 0.05, 0.8, 0.9], [0, 0.056, 1, 1.03]] as const) {
          const tip = root(tall * h, x * 0.3);
          wig.lock([root(-0.005, x), root(tall * h * 0.5, x * 1.15), [tip[0], tip[1] + 0.01, tip[2] - 0.05 * (1 - k)]], { w, t: 0.045, root: 0.85, belly: 0.3, shade, out: () => [x < 0 ? -1 : 1, 0, 0.12] });
        }
      }
      wig.lock([on(4, 44, 0.02), on(0, 34, 0.05), on(-8, 18, 0.05), on(-12, 6, 0.036)], { w: 0.036, t: 0.018, root: 0.6, shade: 1.02 });
      // 耳朵上面剃的兩道線
      wig.both([on(64, 16, 0.014), on(96, 18, 0.014), on(128, 8, 0.013)], { w: 0.006, t: 0.004, root: 1, tip: 1, shade: 1.3 });
      wig.both([on(66, 7, 0.014), on(98, 9, 0.014), on(130, -2, 0.013)], { w: 0.006, t: 0.004, root: 1, tip: 1, shade: 1.3 });
    },
  },

  // 小捲毛：短短的，整頭都是一圈一圈的小捲
  curly: {
    top: 0.53,
    make(wig) {
      wig.cap(hairline(34, -6, -48), 0.016, 0.78);
      /** 一個小髮圈：貼著頭轉一圈半，尾巴翹出來 */
      const curl = (az: number, el: number, r: number, flip: number, shade: number) => {
        const d = unit(sub(on(az, el), C));
        const side = unit(cross([0, 1, 0.001], d));
        const up = unit(cross(d, side));
        const mid = on(az, el, 0.018);
        const path = Array.from({ length: 11 }, (_, i): Vec => {
          const s = i / 10;
          const a = 0.6 + flip * s * Math.PI * 2 * 1.35;
          const size = r * mix(1.05, 0.5, s);
          return add(add(add(mid, side, Math.sin(a) * size), up, Math.cos(a) * size), d, 0.012 + 0.04 * s);
        });
        wig.lock(path, { w: 0.024, t: 0.022, root: 0.6, tip: 0.35, belly: 0.4, shade, steps: 18, out: () => d });
      };
      let n = 0;
      for (const [el, count, from] of [[82, 3, 0], [62, 8, 20], [42, 12, 0], [22, 11, 48], [2, 9, 66], [-18, 7, 98], [-38, 6, 112]] as const) {
        for (let i = 0; i < count; i++) {
          const span = from >= 48 ? 360 - from * 2 : 360;
          const az = from >= 48 ? from + (i * span) / (count - 1) : from + (i * 360) / count;
          curl(az, el, 0.046, n % 2 ? 1 : -1, 0.92 + (n % 4) * 0.045);
          n++;
        }
      }
      for (const [az, el] of [[-42, 22], [-26, 26], [-9, 22], [9, 27], [26, 21], [42, 24]] as const) curl(az, el, 0.04, az > 0 ? 1 : -1, 1.02);
    },
  },

  // 緋紅中長髮：中分羽毛剪，到肩膀往外翹
  scarlet: {
    top: 0.51,
    make(wig) {
      wig.cap(hairline(36, -8, -50));
      for (const az of [104, 130, 156, 180, 204, 230, 256]) wig.lock([on(az, 44, 0.012), on(az, 4, 0.02), on(az, -34, 0.02), hang(az, 0.84, 0.2)], { w: 0.075, t: 0.026, root: 0.8, tip: 0.5, shade: 0.82 });
      const flick = (az: number, el: number, drop: number, w: number, kick: number, shade: number) =>
        wig.lock([on(az * 0.96, 80, 0.018), on(az, 50, 0.034), on(az, 16, 0.042), on(az, -12, 0.036), hang(az, 0.96 - drop * 0.4, 0.262), hang(az + 2, 0.9 - drop, 0.29 + kick * 0.5), hang(az + 5, 0.915 - drop + kick * 0.3, 0.33 + kick)], { w, t: w * 0.42, root: el, belly: 0.5, shade, steps: 18 });
      for (const [i, az] of [70, 92, 116, 140, 163, 186, 209, 232, 256, 280, 292].entries()) flick(az, 0.4, 0.06 + (i % 2) * 0.03, 0.06, 0.03 + (i % 3) * 0.012, i % 2 ? 1 : 0.94);
      // 上面短一層，也往外翹
      for (const [i, az] of [80, 104, 130, 156, 180, 204, 230, 256, 280].entries()) wig.lock([on(az, 74, 0.026), on(az, 44, 0.046), on(az, 14, 0.05), on(az, -8, 0.05), on(az + 4, -20, 0.086)], { w: 0.05, t: 0.02, root: 0.4, belly: 0.5, shade: i % 2 ? 1.05 : 1 });
      // 中分的瀏海，像兩片窗簾
      wig.both([on(3, 60, 0.024), on(16, 42, 0.044), on(36, 20, 0.042), on(54, 0, 0.034), on(66, -14, 0.06)], { w: 0.056, t: 0.02, root: 0.4, belly: 0.45, shade: 1.02 });
      wig.both([on(3, 52, 0.02), on(12, 36, 0.034), on(28, 16, 0.034), on(42, 0, 0.034)], { w: 0.036, t: 0.016, root: 0.4, belly: 0.4 });
      wig.both([on(3, 70, 0.026), on(24, 56, 0.042), on(50, 36, 0.044), on(68, 12, 0.042), on(78, -8, 0.05)], { w: 0.056, t: 0.02, root: 0.4, belly: 0.5, shade: 0.96 });
    },
  },
};

/** 做一頂；fine 是試衣間用的細緻版 */
export function wigGeometry(id: WigStyle, fine: boolean, hat: boolean, neck: readonly [number, number, number]): THREE.BufferGeometry {
  const wig = new Wig(fine, hat);
  WIG_STYLES[id].make(wig);
  return wig.geometry(neck);
}
