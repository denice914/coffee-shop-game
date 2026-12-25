// 機器運轉時裡面的東西：爐火、越烤越深的豆子、越來越少的豆子、流下來的茶和咖啡、慢慢升高的水位、
// 越打越濃的麵糊、在烤箱裡膨起來的麵包、油鍋的泡泡、蒸籠邊噴出來的蒸氣。全部只看機器做到幾成來畫。
// 所有機器共用三個網格（圓的、長的、火焰），沒有機器在動的時候完全不畫。
import * as THREE from 'three';
import type { GearId } from '../gear.ts';
import type { MachineId } from '../kitchen.ts';
import type { ItemId } from '../menu.ts';
import { Shape, many } from './shape.ts';

const { sin, cos, PI, max, min, floor, abs, sqrt } = Math;
type P = readonly [x: number, y: number, z: number];
/** 圓形的範圍：中心和半徑 */
type Disc = readonly [x: number, y: number, z: number, r: number];

/** 每種機器哪裡有火、哪裡看得到裡面的東西（機器自己的座標，還沒放大） */
interface Rig {
  /** 一圈火或一排火：中心、半徑、幾朵、多大；depth 是前後壓扁幾成（0 就是一排） */
  fire?: { at: P; r: number; n: number; size: number; depth?: number };
  /** 烤盤：豆子在上面跳、慢慢變深 */
  tray?: Disc;
  /** 噴火烤豆子：從嘴巴到盤子 */
  breath?: { from: P; to: P };
  /** 透明漏斗：底、頂的高度和半徑，豆子一層一層變少 */
  hopper?: { x: number; z: number; low: number; high: number; r0: number; r1: number };
  /** 一小堆豆子，越磨越少 */
  heap?: Disc;
  /** 流出來的東西：從哪裡、流到哪個杯子（半徑、裝滿多高）、拱多高 */
  pour?: { from: P; to: Disc; full: number; arc?: number };
  /** 鍋子的水面：煮的東西是什麼顏色 */
  pool?: { at: Disc; raw: string; done: string; foam: string; depth?: number };
  /** 攪拌盆 */
  bowl?: { at: Disc; rise: number; upright?: true };
  /** 烤箱的窗：底邊中間、多寬 */
  windows?: readonly (readonly [x: number, y: number, z: number, wide: number])[];
  /** 蒸氣從哪一圈縫隙噴出來 */
  vents?: readonly Disc[];
  /** 油鍋：中心、半寬、半深；floats 是浮在上面的甜甜圈 */
  oil?: { at: P; w: number; d: number; floats?: readonly (readonly [number, number, number])[] };
}

const STOVE = { at: [0, 0.65, -0.02], r: 0.2, n: 9, size: 0.075 } as const;
const TEA_GLASS = 0.15;

const RIGS: Record<MachineId | GearId, Rig> = {
  roaster: { fire: { at: [-0.14, 0.58, 0.1], r: 0.15, n: 4, size: 0.12, depth: 0 }, tray: [0.12, 0.625, 0.22, 0.2] },
  train: { fire: { at: [-0.32, 1.08, 0], r: 0.05, n: 3, size: 0.11 }, tray: [0.3, 1.045, 0, 0.12] },
  ferris: { fire: { at: [0.2, 0.19, 0.4], r: 0.13, n: 4, size: 0.07, depth: 0 }, tray: [0.2, 0.265, 0.2, 0.16] },
  dragon: { breath: { from: [0, 0.8, 0.3], to: [0, 0.58, 0.3] }, tray: [0, 0.53, 0.24, 0.18] },
  grinder: { hopper: { x: -0.12, z: -0.05, low: 1.12, high: 1.4, r0: 0.1, r1: 0.196 }, pour: { from: [-0.12, 1.02, 0.23], to: [-0.12, 0.885, 0.2, 0.05], full: 0.05 } },
  windmill: { pour: { from: [0.1, 0.47, 0.25], to: [0.2, 0.18, 0.3, 0.09], full: 0.09, arc: 0.05 } },
  squirrel: { heap: [-0.03, 0.81, 0.2, 0.09], pour: { from: [-0.03, 0.42, 0.24], to: [-0.03, 0.362, 0.29, 0.075], full: 0.06 } },
  gramophone: { heap: [-0.06, 1.34, 0.14, 0.12], pour: { from: [0, 0.6, 0.29], to: [0, 0.525, 0.33, 0.06], full: 0.05 } },
  kettle: { fire: { ...STOVE, at: [-0.05, 0.65, -0.02] }, pour: { from: [0.44, 0.99, -0.02], to: [0.4, 0.645, 0.06, 0.046], full: TEA_GLASS, arc: 0.03 } },
  whale: { fire: STOVE, pour: { from: [-0.04, 1.27, 0], to: [-0.36, 0.645, 0.27, 0.046], full: TEA_GLASS, arc: 0.12 } },
  elephant: { fire: { ...STOVE, at: [0.08, 0.65, -0.04] }, pour: { from: [-0.42, 1.18, 0.11], to: [-0.36, 0.645, 0.28, 0.046], full: TEA_GLASS, arc: 0.1 } },
  samovar: { fire: { at: [0, 0.56, 0], r: 0.15, n: 7, size: 0.06 }, pour: { from: [0, 0.65, 0.33], to: [0, 0.569, 0.31, 0.04], full: 0.012 } },
  pot: { fire: { ...STOVE, r: 0.27, size: 0.09 }, pool: { at: [0, 0.985, -0.02, 0.27], raw: '#e9d6b8', done: '#7a4524', foam: '#f6e6cc' } },
  cauldron: { fire: { at: [0, 0.17, 0], r: 0.2, n: 9, size: 0.16 }, pool: { at: [0, 0.805, 0, 0.29], raw: '#b9a0ee', done: '#6f45bd', foam: '#dcc8ff' } },
  hotspring: { pool: { at: [0, 0.613, 0, 0.32], raw: '#a8ece8', done: '#5fc4c0', foam: '#eafffd', depth: 0.92 } },
  volcano: { fire: { at: [0, 0.76, 0], r: 0.12, n: 6, size: 0.14 }, pool: { at: [0, 0.768, 0, 0.18], raw: '#ffb04a', done: '#ff5a1e', foam: '#ffe08a', depth: 0.92 } },
  mixer: { bowl: { at: [-0.15, 1.085, 0.04, 0.138], rise: 0.05 } },
  octopus: { bowl: { at: [0, 0.8, 0.1, 0.2], rise: 0.045 } },
  helicopter: { bowl: { at: [-0.135, 0.9, 0.215, 0.12], rise: 0.05, upright: true } },
  bearChef: { bowl: { at: [0, 0.685, 0.22, 0.165], rise: 0.035 } },
  oven: { windows: [[-0.08, 0.335, 0.462, 0.46], [-0.08, 0.795, 0.462, 0.46]] },
  pumpkin: { windows: [[0, 0.385, 0.447, 0.28]] },
  kiln: { windows: [[0, 0.508, 0.375, 0.32]] },
  gingerHouse: { windows: [[0, 0.19, 0.33, 0.22], [0, 0.32, 0.33, 0.22]] },
  steamer: { fire: { ...STOVE, r: 0.25 }, vents: [[-0.03, 0.8, -0.02, 0.28], [-0.03, 0.95, -0.02, 0.28], [-0.03, 1.1, -0.02, 0.27]] },
  pagoda: { fire: { ...STOVE, r: 0.25 }, vents: [[0, 0.8, 0, 0.36], [0, 1.0, 0, 0.32], [0, 1.18, 0, 0.28]] },
  tortoise: { fire: { at: [0.02, 0.13, 0], r: 0.13, n: 7, size: 0.14 }, vents: [[0.04, 0.58, 0, 0.34], [0.04, 0.74, 0, 0.34]] },
  bunFace: { fire: { ...STOVE, r: 0.31 }, vents: [[0, 0.83, 0, 0.32], [0, 1.24, 0, 0.05]] },
  fryer: { oil: { at: [0, 0.888, -0.02], w: 0.36, d: 0.22, floats: [[-0.22, 0.95, -0.12], [-0.22, 0.95, 0.03], [0.22, 0.95, -0.12], [0.22, 0.95, 0.03]] } },
  pirateShip: { fire: { at: [0, 0.13, 0.3], r: 0.18, n: 4, size: 0.1, depth: 0 }, oil: { at: [-0.04, 0.638, 0], w: 0.27, d: 0.18 } },
  crocodile: { oil: { at: [0, 0.59, 0.07], w: 0.29, d: 0.18 } },
  bathtub: { fire: { at: [0, 0.05, 0], r: 0.14, n: 7, size: 0.13 }, oil: { at: [0, 0.668, 0], w: 0.4, d: 0.29 } },
};

const between = (from: number, to: number, x: number): number => max(0, min(1, (x - from) / (to - from)));
const frac = (x: number): number => x - floor(x);
/** 每個編號固定的亂數 */
const roll = (i: number): number => frac(sin(i * 127.1 + 11.7) * 43758.5453);

const BALLS = 360;
const RODS = 48;
const FLAMES = 72;

/** 做到幾成、在不在動、焦了沒 */
export interface Progress {
  done: number;
  running: boolean;
  burnt: boolean;
  /** 做出來的是什麼 */
  makes: string;
}

export class Workings {
  readonly root = new THREE.Group();
  private readonly balls: THREE.InstancedMesh;
  private readonly rods: THREE.InstancedMesh;
  private readonly flames: THREE.InstancedMesh;
  private readonly used = new Map<THREE.InstancedMesh, number>();
  /** 現在畫的這台機器在哪裡 */
  private home = new THREE.Matrix4();
  private readonly work = { at: new THREE.Vector3(), turn: new THREE.Quaternion(), euler: new THREE.Euler(), size: new THREE.Vector3(), all: new THREE.Matrix4(), color: new THREE.Color(), other: new THREE.Color() };

  constructor() {
    const make = (geometry: THREE.BufferGeometry, material: THREE.Material, most: number): THREE.InstancedMesh => {
      const mesh = new THREE.InstancedMesh(geometry, material, most);
      mesh.setColorAt(0, this.work.color);
      mesh.count = 0;
      mesh.visible = false;
      mesh.frustumCulled = false;
      this.used.set(mesh, 0);
      this.root.add(mesh);
      return mesh;
    };
    this.balls = make(new Shape().ball(1, 1, 1, '#ffffff', {}, 9).geometry(), many, BALLS);
    this.rods = make(new Shape().tube(1, 1, 1, '#ffffff', {}, 14).geometry(), many, RODS);
    // 火焰：下面圓、上面尖
    const flame = new THREE.LatheGeometry([[0.001, 0], [0.34, 0.12], [0.46, 0.34], [0.36, 0.6], [0.16, 0.85], [0.001, 1.1]].map(([x, y]) => new THREE.Vector2(x!, y!)), 8);
    this.flames = make(flame, new THREE.MeshBasicMaterial({ color: '#ffffff' }), FLAMES);
  }

  begin(): void {
    for (const mesh of this.used.keys()) this.used.set(mesh, 0);
  }
  end(): void {
    for (const [mesh, count] of this.used) {
      mesh.visible = count > 0;
      if (count === 0) continue;
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    }
  }

  private add(mesh: THREE.InstancedMesh, most: number, color: THREE.Color): void {
    const i = this.used.get(mesh)!;
    if (i >= most) return;
    const { at, turn, size, all } = this.work;
    mesh.setMatrixAt(i, all.compose(at, turn, size).premultiply(this.home));
    mesh.setColorAt(i, color);
    this.used.set(mesh, i + 1);
  }
  private mix(from: string, to: string, t: number): THREE.Color {
    const { color, other } = this.work;
    return color.set(from).lerp(other.set(to), max(0, min(1, t)));
  }
  private ball(x: number, y: number, z: number, w: number, h: number, d: number, color: THREE.Color | string, rx = 0, ry = 0, rz = 0): void {
    const { at, turn, euler, size } = this.work;
    at.set(x, y, z);
    turn.setFromEuler(euler.set(rx, ry, rz));
    size.set(w, h, d);
    this.add(this.balls, BALLS, typeof color === 'string' ? this.work.color.set(color) : color);
  }
  /** 從 y 往上長的圓柱 */
  private rod(x: number, y: number, z: number, r: number, h: number, color: THREE.Color | string, rx = 0, rz = 0): void {
    const { at, turn, euler, size } = this.work;
    at.set(x, y, z);
    turn.setFromEuler(euler.set(rx, 0, rz));
    size.set(r, h, r);
    this.add(this.rods, RODS, typeof color === 'string' ? this.work.color.set(color) : color);
  }
  private flame(x: number, y: number, z: number, size: number, seed: number, time: number, tilt = 0): void {
    const { work } = this;
    const beat = 0.75 + sin(time * 11 + seed * 2.7) * 0.18 + sin(time * 17 + seed) * 0.12;
    const lean = sin(time * 6 + seed * 1.9) * 0.16;
    for (const [k, color] of [[1, seed % 2 ? '#ff6a1f' : '#ff8a2a'], [0.55, '#ffd84a']] as const) {
      work.at.set(x, y, z + (1 - k) * size * 0.45);
      work.turn.setFromEuler(work.euler.set(tilt, 0, lean));
      work.size.set(size * k, size * 1.5 * k * beat, size * k);
      this.add(this.flames, FLAMES, work.color.set(color));
    }
  }

  /** 一台機器裡面現在的樣子 */
  machine(id: MachineId, gear: GearId | undefined, home: THREE.Matrix4, { done, running, burnt, makes }: Progress, time: number): void {
    const rig = RIGS[gear ?? id];
    this.home.copy(home);
    const t = running ? time : 0;
    if (running && rig.fire) {
      const { at, r, n, size, depth = 1 } = rig.fire;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2 + 0.3;
        const x = depth === 0 ? (i / (n - 1) - 0.5) * 2 * r : sin(a) * r;
        this.flame(at[0] + x, at[1], at[2] + cos(a) * r * depth, size * (0.85 + roll(i) * 0.35), i, time);
      }
    }
    if (running && rig.breath) {
      const { from, to } = rig.breath;
      for (let i = 0; i < 6; i++) {
        const k = frac(time * 1.9 + i / 6);
        this.flame(from[0] + (to[0] - from[0]) * k + sin(i * 2.4) * 0.09 * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k, 0.05 + k * 0.07, i, time, PI - 0.5);
      }
    }
    if (rig.tray) this.beans(rig.tray, done, running, burnt, time);
    if (rig.hopper) this.hopper(rig.hopper, done, running, time);
    if (rig.heap && done < 1) this.heap(rig.heap, 1 - done, running, time);
    if (rig.pour) this.pour(rig.pour, id, done, running, time);
    if (rig.pool) this.boil(rig.pool, done, running, burnt, time);
    if (rig.bowl) this.stir(rig.bowl, makes, done, t);
    if (rig.windows) this.bake(rig.windows, makes, done, running, burnt, time);
    if (running && rig.vents) this.steam(rig.vents, done, time);
    if (rig.oil) this.fry(rig.oil, done, running, burnt, time);
  }

  /** 豆子倒進盤子裡，一邊跳一邊從青綠色烤成深褐色 */
  private beans([x, y, z, r]: Disc, done: number, running: boolean, burnt: boolean, time: number): void {
    const n = 26;
    const pour = between(0, 0.14, done);
    for (let i = 0; i < n; i++) {
      const fall = max(0, min(1, pour * 1.6 - (i / n) * 0.6));
      if (fall <= 0) continue;
      const top = i >= 18;
      const [a, d] = [i * 2.4, sqrt(((top ? i - 17 : i) + 0.5) / (top ? 11 : 18)) * r * (top ? 0.6 : 0.95)];
      const hop = running && fall >= 1 ? max(0, sin(time * (7 + roll(i) * 4) + i * 1.7)) ** 3 * 0.055 : 0;
      const shade = done + (roll(i + 40) - 0.5) * 0.18;
      const color = burnt ? '#2a201d' : shade < 0.45 ? this.mix('#a9c07a', '#d9a35a', shade / 0.45) : this.mix('#d9a35a', '#5a3018', (shade - 0.45) / 0.5);
      this.ball(x + cos(a) * d, y + (top ? 0.03 : 0.012) + hop + (1 - fall) * 0.35, z + sin(a) * d, 0.03, 0.02, 0.022, color, hop * 12, a, hop * 9);
    }
  }

  /** 漏斗裡的豆子貼著玻璃，一層一層往下降 */
  private hopper({ x, z, low, high, r0, r1 }: NonNullable<Rig['hopper']>, done: number, running: boolean, time: number): void {
    const level = (1 - between(0, 0.92, done)) * 6;
    for (let row = 0; row < 6; row++) {
      if (row >= level) continue;
      const k = (row + 0.3) / 6;
      const r = r0 + (r1 - r0) * k;
      for (let i = 0; i < 7; i++) {
        const a = -1.35 + ((i + (row % 2) * 0.5) / 7) * 2.7;
        const shake = running ? sin(time * 31 + i * 2 + row) * 0.004 : 0;
        this.ball(x + sin(a) * r + shake, low + (high - low) * k, z + cos(a) * r, 0.027, 0.021, 0.02, roll(i + row * 9) > 0.5 ? '#6b3a1e' : '#84502c', 0, a, roll(i * 3 + row) - 0.5);
      }
    }
  }

  private heap([x, y, z, r]: Disc, left: number, running: boolean, time: number): void {
    const n = Math.ceil(left * 14);
    for (let i = 0; i < n; i++) {
      const [a, d] = [i * 2.4, sqrt(i / 14) * r];
      this.ball(x + cos(a) * d, y + (1 - d / r) * 0.03 + (running ? abs(sin(time * 14 + i)) * 0.01 : 0), z + sin(a) * d, 0.03, 0.021, 0.023, i % 2 ? '#6b3a1e' : '#84502c', 0, a, 0);
    }
  }

  /** 從壺嘴流進杯子：一條彎彎的水柱，杯子裡越來越滿 */
  private pour({ from, to: [x, y, z, r], full, arc = 0 }: NonNullable<Rig['pour']>, id: MachineId, done: number, running: boolean, time: number): void {
    const powder = id === 'grinder';
    // 磨粉一開始就有；茶要先煮開再倒
    const part = powder ? done : between(0.5, 0.97, done);
    const color = powder ? '#8a5a38' : '#c4682e';
    const level = part * full;
    if (part > 0) {
      if (powder) this.ball(x, y, z, r * (0.55 + part * 0.45), 0.012 + level, r * (0.55 + part * 0.45), color);
      else this.rod(x, y, z, r, 0.004 + level, color);
    }
    if (!running || part <= 0 || part >= 1) return;
    const top = y + level;
    if (powder && arc === 0) {
      // 咖啡粉細細地灑下來
      for (let i = 0; i < 9; i++) {
        const k = frac(time * 2.6 + i / 9);
        this.ball(from[0] + (x - from[0]) * k + sin(i * 5) * 0.011, from[1] + (top - from[1]) * k * k, from[2] + (z - from[2]) * k + cos(i * 3) * 0.011, 0.011, 0.012, 0.011, i % 3 ? color : '#6b3a1e');
      }
      return;
    }
    const steps = 9;
    const at = (k: number): P => [from[0] + (x - from[0]) * k, from[1] + (top - from[1]) * k * k + sin(k * PI) * arc, from[2] + (z - from[2]) * k];
    for (let i = 0; i < steps; i++) {
      const [a, b] = [at(i / steps), at((i + 1) / steps)];
      const long = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      const wide = (powder ? 0.012 : 0.014) * (1 - (i / steps) * 0.25) + sin(time * 24 - i * 1.6) * 0.0018;
      const up = a[1] < b[1] ? -1 : 1;
      this.ball((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, wide, long * 0.72, wide, color, Math.atan2((a[2] - b[2]) * up, abs(a[1] - b[1])), 0, -Math.asin(((a[0] - b[0]) * up) / long));
    }
    // 濺起來的小水滴
    for (let i = 0; i < 3; i++) {
      const k = frac(time * 2.3 + i / 3);
      this.ball(x + cos(i * 2.1 + floor(time * 2.3)) * r * k * 0.8, top + sin(k * PI) * 0.03, z + sin(i * 2.1 + floor(time * 2.3)) * r * k * 0.8, 0.007, 0.007, 0.007, color);
    }
  }

  /** 鍋子滾起來：顏色越煮越深，泡泡冒上來、破掉 */
  private boil({ at: [x, y, z, r], raw, done: cooked, foam, depth = 1 }: NonNullable<Rig['pool']>, done: number, running: boolean, burnt: boolean, time: number): void {
    this.ball(x, y - 0.004, z, r, 0.009, r * depth, burnt ? '#2a201d' : this.mix(raw, cooked, done));
    if (!running) return;
    const n = 6 + floor(done * 12);
    for (let i = 0; i < n; i++) {
      const life = time * (0.9 + roll(i) * 0.7) + roll(i + 9);
      const [k, turn] = [frac(life), floor(life)];
      const [a, d] = [roll(i * 7 + turn) * PI * 2, sqrt(roll(i * 3 + turn * 5)) * r * 0.86];
      // 鼓起來，到最大就破
      const size = (0.014 + roll(i + turn) * 0.024) * (k < 0.8 ? sqrt(k / 0.8) : max(0, 1 - (k - 0.8) * 9));
      if (size > 0.002) this.ball(x + cos(a) * d, y + size * 0.35, z + sin(a) * d * depth, size, size * 0.8, size, foam);
    }
    // 珍珠被滾水頂上來
    for (let i = 0; i < 5; i++) {
      const k = frac(time * 0.75 + i / 5);
      const a = i * 2.4 + floor(time * 0.75 + i / 5) * 1.3;
      this.ball(x + cos(a) * r * 0.55, y + sin(k * PI) * 0.075 - 0.01, z + sin(a) * r * 0.55 * depth, 0.032, 0.03, 0.032, this.mix('#8a5a38', '#2d1710', done), k * 5, a, 0);
    }
  }

  /** 攪拌：一開始是麵粉、蛋黃和奶油塊，越打越滑、越來越滿，最後拉出小尖角 */
  private stir({ at: [x, y, z, r], rise, upright }: NonNullable<Rig['bowl']>, makes: string, done: number, time: number): void {
    const dough = makes === 'dough';
    const smooth = between(0.15, 0.7, done);
    const [flat, high] = [dough ? 0.8 : 1, (0.35 + done * 0.65) * rise];
    const put = (dx: number, dy: number, dz: number, w: number, h: number, d: number, color: THREE.Color | string, turn = 0): void => {
      // 直的窗戶：整盆立起來看
      if (upright) this.ball(x + dx, y - dz, z + dy, w, d, h, color, 0, 0, -turn);
      else this.ball(x + dx, y + dy, z + dz, w, h, d, color, 0, turn, 0);
    };
    const body = dough ? this.mix('#fffaf0', '#f0cf94', smooth) : this.mix('#fffaf0', '#ffe9a8', smooth);
    put(0, 0, 0, r * (1 - (1 - flat) * done), max(0.008, high * (dough ? 1.5 : 1)), r * (1 - (1 - flat) * done), body);
    const spin = time * 7;
    // 沒打勻的料：蛋黃、奶油塊、糖，慢慢化掉
    const lumps = (1 - smooth) * 0.032;
    if (lumps > 0.003) for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + spin * 0.6;
      const d = r * (0.35 + roll(i) * 0.45);
      put(cos(a) * d, high * 0.8, sin(a) * d, lumps * (1 + roll(i + 3)), lumps * 0.7, lumps, i % 3 === 0 ? '#ffb52e' : i % 3 === 1 ? '#ffe08a' : '#ffffff', a);
    }
    // 打出來的紋路：一圈一圈跟著轉
    const ridge = between(0.3, 0.9, done) * (dough ? 0.014 : 0.02);
    if (ridge > 0.002) for (let i = 0; i < 14; i++) {
      const k = i / 13;
      const a = spin + k * 7.5;
      put(cos(a) * r * (0.12 + k * 0.62), high * (1.05 - k * k * 0.45), sin(a) * r * (0.12 + k * 0.62), 0.03, ridge, 0.018, dough ? '#ffe3b4' : '#fff6d8', -a + PI / 2);
    }
    // 打好了，中間拉出一個尖角
    const peak = between(0.75, 1, done);
    if (peak > 0) put(0, high + rise * 0.35 * peak, 0, 0.026, rise * 0.75 * peak, 0.026, dough ? '#f6d9a2' : '#fff2c4');
  }

  /** 烤箱窗戶裡：一排點心慢慢膨起來、變成金黃色，底下有小小的火 */
  private bake(windows: NonNullable<Rig['windows']>, makes: string, done: number, running: boolean, burnt: boolean, time: number): void {
    const puff = between(0.05, 0.75, done);
    const brown = between(0.3, 1, done);
    // 膨到一半會抖一下
    const wobble = running ? sin(time * 5) * 0.03 * puff : 0;
    const crust = (raw: string, baked: string): THREE.Color | string => (burnt ? '#2b1c16' : this.mix(raw, baked, brown));
    windows.forEach(([x, y, z, wide], row) => {
      const n = wide > 0.4 ? 3 : 2;
      const w = (wide / n) * 0.42;
      if (running) for (let i = 0; i <= n; i++) this.flame(x + (i / n - 0.5) * wide * 0.94, y - 0.008, z - 0.012, 0.035 + roll(i + row) * 0.014, i + row * 5, time);
      for (let i = 0; i < n; i++) {
        const cx = x + ((i + 0.5) / n - 0.5) * wide;
        const grow = puff * (1 + wobble * (i % 2 ? 1 : -1));
        if (makes === 'cookies') {
          this.ball(cx, y + 0.024, z, w * (0.62 + grow * 0.4), 0.02 + (1 - puff) * 0.018, 0.02, crust('#ffeccb', '#d9964a'));
          for (const k of [-1, 0.2, 1]) this.ball(cx + k * w * 0.45, y + 0.034 + (k === 0.2 ? 0.008 : 0), z + 0.016, 0.009, 0.007, 0.006, '#4a2412');
        } else if (makes === 'croissants') {
          for (let k = -2; k <= 2; k++) this.ball(cx + k * w * 0.36, y + 0.022 + (2 - abs(k)) * 0.005 * grow, z + 0.002 * k, w * 0.34, 0.022 + (2 - abs(k)) * 0.013 * (0.4 + grow * 0.8), 0.022, crust('#fff0cf', k % 2 ? '#d68a36' : '#e8a24a'), 0, 0, k * -0.28);
        } else if (makes === 'pies') {
          this.ball(cx, y + 0.022, z, w * 0.95, 0.024, 0.02, crust('#ffeccb', '#cf8a40'));
          this.ball(cx, y + 0.034, z + 0.004, w * 0.78, 0.016 + grow * 0.026, 0.02, crust('#fff3dc', '#e8ac5a'));
          for (const k of [-0.4, 0.4]) this.ball(cx + k * w, y + 0.05 + grow * 0.014, z + 0.02, 0.006, 0.013, 0.004, '#8a4a1e', 0, 0, k);
        } else {
          // 蛋糕：從杯子裡慢慢鼓出來
          this.ball(cx, y + 0.022, z, w * 0.72, 0.028, 0.02, row ? '#7fd3e8' : '#ff9fc4');
          this.ball(cx, y + 0.038 + grow * 0.014, z + 0.002, w * (0.66 + grow * 0.22), 0.014 + grow * 0.05, 0.022, crust('#fff3c4', '#e2a24c'));
        }
      }
    });
  }

  /** 蒸籠的縫隙一口一口噴出白色的蒸氣 */
  private steam(vents: readonly Disc[], done: number, time: number): void {
    vents.forEach(([x, y, z, r], row) => {
      for (let i = 0; i < 6; i++) {
        const life = time * 0.85 + roll(i + row * 6);
        const [k, turn] = [frac(life), floor(life)];
        const a = -1.5 + roll(i * 5 + turn + row) * 3;
        const out = r + k * 0.13;
        const size = (0.018 + between(0, 0.5, done) * 0.02) * sin(min(1, k * 1.15) * PI);
        if (size > 0.003) this.ball(x + sin(a) * out, y + k * k * 0.12, z + cos(a) * out, size * 1.2, size, size, '#ffffff');
      }
    });
  }

  /** 油鍋：密密麻麻的小泡泡，甜甜圈從白的炸成金黃色，中途翻一次面 */
  private fry({ at: [x, y, z], w, d, floats }: NonNullable<Rig['oil']>, done: number, running: boolean, burnt: boolean, time: number): void {
    if (running) for (let i = 0; i < 26; i++) {
      const life = time * (1.6 + roll(i) * 1.2) + roll(i + 5);
      const [k, turn] = [frac(life), floor(life)];
      const size = (0.008 + roll(i + turn * 3) * 0.014) * sin(k * PI);
      this.ball(x + (roll(i * 3 + turn) - 0.5) * 2 * w, y + size * 0.4 + (i % 9 === 0 ? sin(k * PI) * 0.06 : 0), z + (roll(i * 5 + turn * 7) - 0.5) * 2 * d, size, size * 0.8, size, i % 3 ? '#fff0b0' : '#ffd24d');
    }
    const flip = between(0.48, 0.56, done);
    floats?.forEach(([fx, fy, fz], n) => {
      const color = burnt ? '#2b1c16' : this.mix('#fff3d6', '#dc9438', between(0, 0.9, done));
      const lift = sin(flip * PI) * 0.1 + (running ? sin(time * 6 + n * 1.7) * 0.005 : 0);
      const roll = flip * PI;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * PI * 2;
        const [px, pz] = [cos(a) * 0.045, sin(a) * 0.045];
        this.ball(fx + px * cos(roll), fy + lift + px * sin(roll), fz + pz, 0.03, 0.026, 0.03, color);
      }
    });
  }

  /** 吧台正在做飲料：從龍頭流下來，杯子裡越來越滿；先咖啡或茶，再加牛奶或配料 */
  brew(item: ItemId, x: number, floorY: number, z: number, nozzle: number, done: number, time: number): void {
    const colors = POURS[item];
    if (!colors || done >= 0.96) return;
    this.home.copy(ORIGIN);
    const second = done > 0.55 && colors.length > 1;
    const color = colors[second ? 1 : 0]!;
    // 換料的時候停一下
    if (colors.length > 1 && done > 0.49 && done < 0.55) return;
    const bottom = floorY + 0.05 + done * 0.17;
    const wide = 0.017 + sin(time * 22) * 0.0015;
    this.rod(x, bottom, z, wide, nozzle - bottom, color);
    this.ball(x, nozzle, z, wide * 1.5, wide * 1.2, wide * 1.5, color);
    for (let i = 0; i < 4; i++) {
      const k = frac(time * 2.6 + i / 4);
      const a = i * 1.6 + floor(time * 2.6) * 0.7;
      this.ball(x + cos(a) * k * 0.07, bottom + sin(k * PI) * 0.05, z + sin(a) * k * 0.07, 0.01, 0.01, 0.01, color);
    }
  }

  /** 吧台正在組合甜點：配料一點一點撒下來 */
  dress(item: ItemId, x: number, y: number, z: number, done: number, time: number): void {
    const colors = TOPPINGS[item];
    if (!colors || done < 0.12 || done > 0.94) return;
    this.home.copy(ORIGIN);
    for (let i = 0; i < 7; i++) {
      const life = time * 1.35 + i / 7;
      const [k, turn] = [frac(life), floor(life)];
      const [a, r] = [roll(i + turn * 3) * PI * 2, roll(i * 5 + turn) * 0.12];
      const size = 0.013 + roll(i * 2 + turn) * 0.009;
      this.ball(x + cos(a) * r, y + 0.16 + (1 - k * k) * 0.34, z + sin(a) * r, size, size * 0.8, size, colors[i % colors.length]!, k * 6, a, 0);
    }
  }

  dispose(): void {
    for (const mesh of this.used.keys()) mesh.geometry.dispose();
  }
}

const ORIGIN = new THREE.Matrix4();

const COFFEE = '#5f3218';
const MILK = '#fff4e2';
/** 每種飲料先倒什麼、再倒什麼 */
const POURS: Partial<Record<ItemId, readonly string[]>> = {
  americano: [COFFEE],
  latte: [COFFEE, MILK],
  cappuccino: [COFFEE, '#fffdf8'],
  mocha: ['#4a2413', MILK],
  macchiato: [MILK, '#c98a3a'],
  matcha: ['#8fbf4f', MILK],
  fruitTea: ['#d9702e', '#ff9f43'],
  bubbleTea: ['#a8603a', MILK],
  lemonade: ['#ffe66a', '#e6f8ff'],
  berryShake: ['#ff8fb0', MILK],
};
/** 每種甜點組合的時候撒什麼 */
const TOPPINGS: Partial<Record<ItemId, readonly string[]>> = {
  cookie: ['#5a3018', '#d99a4e'],
  pudding: ['#8a4a18', '#e8a43c'],
  cake: ['#ffffff', '#ff4f6b', '#ffd1dc'],
  donut: ['#ff7fae', '#7fd3e8', '#ffe45e', '#a0e07a'],
  croissant: ['#ffffff', '#ffe9c4'],
  cupcake: ['#ff7fae', '#c9a5ff', '#ffe45e'],
  iceCream: ['#ff4f6b', '#7a4a2c', '#ffd9e4'],
  pie: ['#ffffff', '#e0a03c'],
  waffle: ['#b5651d', '#fff0a0', '#ff4f6b'],
  pancake: ['#d68a26', '#fff0a0'],
  tiramisu: ['#5a321c', '#7a4a2c'],
  macaron: ['#ff9fc4', '#a0dcb0', '#c9b0ff', '#ffd98a'],
  fruitTart: ['#ff4f6b', '#4a6fd0', '#8fd14f'],
  scone: ['#c8324a', '#fff8e0'],
  dorayaki: ['#5a2a24', '#fff6e0'],
  canele: ['#a8601c', '#f0cf80'],
  starMousse: ['#ffe066', '#8a6fd8'],
  puffTower: ['#e8a43c', '#fff0c0'],
};
