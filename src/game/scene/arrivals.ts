// 客人搭車來：計程車、雙層公車（海邊是嘟嘟車）靠邊停，客人下車走過來；也有人騎腳踏車來，停好才進門，離開時再騎走。
// 規則裡的客人還是照原本的時間到門口：搭車來的人走到店門外，由下一位客人接手（見 view.ts）；太久沒輪到就走了。
// 什麼時候來、長什麼樣子照日期和時間算，雙人模式兩邊看到的一樣。只影響畫面。
import * as THREE from 'three';
import type { GaitId } from '../gaits.ts';
import { SHOP_SCALE } from '../furniture.ts';
import type { Kit } from './belongings.ts';
import { Person, type Pose } from './people.ts';
import { dayRandom } from '../calendar.ts';
import type { Place, Ride, Step } from './place.ts';
import { Shape, solid } from './shape.ts';
import { moving } from './still.ts';
import type { Street } from './street.ts';
import type { Grip } from './toolbelt.ts';
import { taxi, vehicle, type Vehicle } from './traffic.ts';

const HALF = Math.PI / 2;
const { sin, cos, max, min, atan2 } = Math;
const smooth = (x: number): number => x * x * (3 - 2 * x);
interface Spot {
  x: number;
  z: number;
}

// ---------- 腳踏車：三台外形不同，車頭朝 +x ----------

type BikeId = 'basket' | 'folding' | 'cruiser';
interface BikeModel {
  /** 前後輪在哪裡、輪子半徑、胎多粗 */
  wheels: readonly [number, number];
  radius: number;
  tyre: number;
  rim: string;
  frame: (s: Shape) => Shape;
  grip: Grip;
  /** 坐在哪裡 */
  seat: number;
}
/** 從一點到另一點的管子 */
const pipe = (s: Shape, a: readonly [number, number], b: readonly [number, number], r: number, color: string, z = 0): Shape => {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return s.tube(r, r, long, color, { at: [a[0], a[1], z], rot: [0, 0, -atan2(b[0] - a[0], b[1] - a[1])] }, 8);
};
const crossbar = (s: Shape, x: number, y: number, wide: number, color: string): Shape => {
  s.tube(0.016, 0.016, wide, '#c9d3dd', { at: [x, y, -wide / 2], rot: [HALF, 0, 0] }, 8);
  for (const side of [-1, 1]) s.tube(0.026, 0.026, 0.1, color, { at: [x, y, side * (wide / 2 - 0.03) - 0.05], rot: [HALF, 0, 0] }, 9);
  return s;
};
const BIKES: Record<BikeId, BikeModel> = {
  /** 淑女車：前面一個藤籃插著花 */
  basket: {
    wheels: [-0.46, 0.46], radius: 0.27, tyre: 0.026, rim: '#e9eef6', seat: -0.2,
    grip: { id: 'bike-basket', left: [0.19, 0.64, 0.3], right: [-0.19, 0.64, 0.3] },
    frame(s) {
      const c = '#58bfae';
      pipe(pipe(pipe(s, [-0.46, 0.27], [-0.05, 0.24], 0.022, c), [-0.05, 0.24], [0.34, 0.68], 0.026, c), [-0.05, 0.24], [-0.2, 0.52], 0.022, c);
      pipe(pipe(s, [0.46, 0.27], [0.3, 0.84], 0.02, c), [-0.46, 0.27], [-0.17, 0.46], 0.016, c);
      crossbar(s, 0.26, 0.86, 0.46, '#8a5230').ball(0.13, 0.045, 0.09, '#8a5230', { at: [-0.22, 0.54, 0] }, 12);
      for (const x of [-0.46, 0.46]) s.ring(0.3, 0.02, c, { at: [x, 0.27, 0], rot: [0, 0, 0.35] }, 2.4);
      s.tube(0.15, 0.11, 0.18, '#dca862', { at: [0.53, 0.62, 0] }, 14).ring(0.15, 0.014, '#b9803c', { at: [0.53, 0.8, 0], rot: [HALF, 0, 0] }).ring(0.133, 0.01, '#b9803c', { at: [0.53, 0.71, 0], rot: [HALF, 0, 0] });
      for (const [x, z, col] of [[0.5, 0.05, '#ff7fa6'], [0.58, -0.03, '#ffd84d'], [0.5, -0.07, '#ffffff']] as const) {
        s.tube(0.006, 0.006, 0.12, '#4f9a4a', { at: [x, 0.76, z] }, 5);
        for (let k = 0; k < 5; k++) s.ball(0.02, 0.014, 0.02, col, { at: [x + sin(k * 1.257) * 0.026, 0.885, z + cos(k * 1.257) * 0.026] }, 6);
        s.ball(0.016, 0.016, 0.016, '#ffb52e', { at: [x, 0.892, z] }, 6);
      }
      return s;
    },
  },
  /** 折疊小徑車：輪子小小的、座管長長的，後面綁著一個牛奶箱 */
  folding: {
    wheels: [-0.4, 0.42], radius: 0.18, tyre: 0.03, rim: '#ffd84d', seat: -0.2,
    grip: { id: 'bike-folding', left: [0.18, 0.64, 0.3], right: [-0.18, 0.64, 0.3] },
    frame(s) {
      const c = '#ff8a3d';
      pipe(pipe(pipe(s, [-0.4, 0.18], [-0.12, 0.3], 0.026, c), [-0.14, 0.3], [0.36, 0.36], 0.036, c), [-0.12, 0.26], [-0.2, 0.52], 0.02, '#c9d3dd');
      pipe(pipe(s, [0.42, 0.18], [0.34, 0.4], 0.022, c), [0.35, 0.38], [0.27, 0.86], 0.02, '#c9d3dd');
      s.box(0.05, 0.1, 0.09, '#3a3340', { at: [0.1, 0.28, 0] }, 0.01);
      crossbar(s, 0.26, 0.86, 0.42, '#3a3340').box(0.24, 0.05, 0.13, '#3a3340', { at: [-0.22, 0.51, 0] }, 0.025);
      pipe(s, [-0.46, 0.4], [-0.16, 0.4], 0.012, '#c9d3dd');
      s.box(0.28, 0.2, 0.26, '#5aa9e6', { at: [-0.5, 0.41, 0] }, 0.015).box(0.24, 0.02, 0.22, '#2f6f9f', { at: [-0.5, 0.6, 0] }, 0);
      for (const z of [-0.05, 0.05]) s.tube(0.035, 0.035, 0.12, '#ffffff', { at: [-0.48, 0.58, z] }, 9).tube(0.02, 0.034, 0.04, '#ff7fa6', { at: [-0.48, 0.7, z] }, 9);
      return s.ball(0.03, 0.045, 0.045, '#fff6c9', { at: [0.4, 0.5, 0] }, 8);
    },
  },
  /** 高把手的巡航車：胎很粗、椅墊長長的、尾巴有根小旗子 */
  cruiser: {
    wheels: [-0.44, 0.52], radius: 0.24, tyre: 0.048, rim: '#ffe9b8', seat: -0.24,
    grip: { id: 'bike-cruiser', left: [0.23, 0.74, 0.24], right: [-0.23, 0.74, 0.24] },
    frame(s) {
      const c = '#8d6be0';
      pipe(pipe(pipe(s, [-0.44, 0.24], [0.02, 0.22], 0.026, c), [0.02, 0.22], [0.36, 0.6], 0.03, c), [-0.24, 0.44], [0.34, 0.56], 0.034, c);
      pipe(pipe(s, [0.52, 0.24], [0.36, 0.66], 0.022, '#c9d3dd'), [-0.44, 0.24], [-0.26, 0.46], 0.02, c);
      s.ball(0.17, 0.065, 0.07, '#ffd84d', { at: [0.1, 0.56, 0], rot: [0, 0, 0.2] }, 12);
      for (const side of [-1, 1]) s.put(pipe(new Shape(), [0, 0], [-0.14, 0.32], 0.015, '#c9d3dd'), { at: [0.36, 0.64, side * 0.03], rot: [side * 0.62, 0, 0] });
      for (const side of [-1, 1]) s.tube(0.026, 0.026, 0.13, '#ff5c74', { at: [0.17, 0.91, side * 0.23], rot: [0, 0, HALF] }, 9);
      s.box(0.42, 0.06, 0.15, '#ff5c74', { at: [-0.3, 0.48, 0], rot: [0, 0, -0.12] }, 0.03);
      pipe(s, [-0.5, 0.36], [-0.56, 1.12], 0.008, '#e9eef6');
      return s.box(0.17, 0.1, 0.008, '#ffb52e', { at: [-0.64, 1.0, 0] }, 0).box(0.17, 0.035, 0.01, '#ffffff', { at: [-0.64, 1.035, 0] }, 0);
    },
  },
};

function wheel(r: number, tyre: number, rim: string): Shape {
  const s = new Shape().ring(r - tyre, tyre, '#3a3f55').ring(r - tyre * 2, 0.01, rim).tube(0.03, 0.03, 0.06, '#c9d3dd', { at: [0, 0, -0.03], rot: [HALF, 0, 0] }, 9);
  for (let i = 0; i < 5; i++) s.box(0.008, (r - tyre) * 2, 0.008, rim, { at: [sin((i * Math.PI) / 5) * (r - tyre), -cos((i * Math.PI) / 5) * (r - tyre), 0], rot: [0, 0, (i * Math.PI) / 5] }, 0);
  return s;
}
interface Bike extends Vehicle {
  id: BikeId;
  /** 踏板跟著腳轉 */
  crank: THREE.Object3D;
  /** 停好的時候整台併成一塊，少畫幾次 */
  still: THREE.Object3D;
}
function bicycle(id: BikeId): Bike {
  const { wheels, radius, tyre, rim, frame } = BIKES[id];
  const root = moving(new THREE.Group());
  const mesh = (s: Shape): THREE.Mesh => {
    const m = new THREE.Mesh(s.geometry(), solid);
    m.castShadow = true;
    root.add(m);
    return m;
  };
  const body = frame(new Shape());
  const all = new Shape().put(body);
  mesh(body);
  const round = wheel(radius, tyre, rim).geometry();
  const axles = wheels.map((x) => {
    const m = new THREE.Mesh(round, solid);
    m.position.set(x, radius, 0);
    root.add(m);
    all.put(wheel(radius, tyre, rim), { at: [x, radius, 0] });
    return m;
  });
  const pedals = new Shape();
  for (const side of [-1, 1]) pedals.box(0.02, 0.1, 0.014, '#8a93a6', { at: [0, side > 0 ? 0 : -0.1, side * 0.05] }, 0).box(0.09, 0.02, 0.07, '#3a3340', { at: [0, side * 0.1 - 0.01, side * 0.09] }, 0.005);
  pedals.ring(0.045, 0.01, '#8a93a6', { at: [0, 0, 0.04] });
  all.put(pedals, { at: [-0.03, 0.24, 0] });
  const crank = new THREE.Mesh(pedals.geometry(), solid);
  crank.position.set(-0.03, 0.24, 0);
  root.add(crank);
  const still = mesh(all);
  still.visible = root.visible = false;
  return { id, root, axles, radius, half: 0.62, crank, still };
}

// ---------- 載客人來的車 ----------

/** 會開的車門：開多少從 0 到 1 */
interface Cab {
  car: Vehicle;
  /** 門在車身的哪裡（車頭朝 +x，人行道在 +z 那邊） */
  door: { x: number; z: number; open(k: number): void };
  /** 車子沒有頂蓋的，看得到司機和後座的客人 */
  seats?: { driver: number; guest: number };
  driver?: Person | null;
}
const CAB_KINDS = { taxi: cabTaxi, bus: cabBus, tuktuk: cabTuk } as const;
export type CabId = keyof typeof CAB_KINDS;

function leaf(car: Vehicle, s: Shape, x: number, y: number, z: number): THREE.Mesh {
  const mesh = moving(new THREE.Mesh(s.geometry(), solid));
  mesh.position.set(x, y, z);
  car.root.add(mesh);
  return mesh;
}
/** 計程車：後門往外掀開 */
function cabTaxi(): Cab {
  const car = taxi();
  const door = leaf(car, new Shape().box(0.5, 0.32, 0.035, '#ffcf33', { at: [-0.25, 0, 0] }, 0.015).box(0.42, 0.24, 0.03, '#5d89ad', { at: [-0.25, 0.34, -0.03] }, 0.01).box(0.09, 0.025, 0.02, '#ffffff', { at: [-0.4, 0.22, 0.025] }, 0.005), 0.1, 0.24, 0.49);
  return { car, door: { x: -0.12, z: 0.55, open: (k) => (door.rotation.y = k * 1.15) } };
}
/** 雙層觀光公車：上層露天有座位和欄杆；車門往旁邊滑開，露出裡面的扶手 */
function cabBus(): Cab {
  const s = new Shape()
    .box(3, 0.95, 1, '#4aa8e0', { at: [0, 0.2, 0] }, 0.18)
    .box(3.02, 0.12, 1.02, '#fffaf0', { at: [0, 0.4, 0] }, 0.05)
    .box(3.03, 0.32, 0.8, '#78a9cc', { at: [0, 0.68, 0] }, 0.06)
    .box(2.96, 0.06, 1.04, '#fffaf0', { at: [0, 1.13, 0] }, 0.02)
    // 上層前半段有頂棚
    .box(1.0, 0.05, 1.0, '#ffd23f', { at: [0.98, 1.92, 0] }, 0.03)
    .box(0.05, 0.42, 0.92, '#78a9cc', { at: [1.46, 1.46, 0] }, 0.02);
  for (const side of [-1, 1]) {
    s.box(2.94, 0.26, 0.05, '#4aa8e0', { at: [0, 1.18, side * 0.49] }, 0.02).box(2.96, 0.035, 0.07, '#ffd23f', { at: [0, 1.44, side * 0.49] }, 0.01);
    for (const x of [0.52, 1.42]) s.tube(0.022, 0.022, 0.5, '#fffaf0', { at: [x, 1.44, side * 0.46] }, 7);
    for (let i = 0; i < 5; i++) if (side < 0 || i < 4) s.box(0.42, 0.32, 0.03, '#5d89ad', { at: [-1.12 + i * 0.53, 0.68, side * 0.495] }, 0.01);
    for (let i = 0; i < 9; i++) s.ball(0.06, 0.06, 0.02, i % 2 ? '#ffd23f' : '#ff7fa6', { at: [-1.4 + i * 0.22, 1.36, side * 0.52] }, 7);
    s.ball(0.05, 0.08, 0.1, '#fff6c9', { at: [1.5, 0.36, side * 0.36] }, 10).ball(0.04, 0.07, 0.1, '#ff3b4e', { at: [-1.5, 0.36, side * 0.36] }, 10);
  }
  s.box(0.05, 0.26, 0.94, '#4aa8e0', { at: [-1.47, 1.18, 0] }, 0.02);
  for (const x of [-1.05, -0.55, -0.05, 0.75, 1.15]) for (const side of [-0.24, 0.24]) s.box(0.24, 0.12, 0.34, '#ff8a5c', { at: [x, 1.19, side] }, 0.03).box(0.06, 0.26, 0.34, '#ff8a5c', { at: [x - 0.12, 1.28, side] }, 0.03);
  const car = vehicle(s, [-0.95, 0.95], { half: 1.52, out: 0.45, radius: 0.23 });
  const inside = new Shape().box(0.44, 0.6, 0.02, '#3a4a5e', { at: [0, 0, 0] }, 0.01).tube(0.014, 0.014, 0.55, '#ffd84d', { at: [0.12, 0.03, 0.012] }, 7).box(0.44, 0.05, 0.05, '#ffd84d', { at: [0, 0, 0.012] }, 0.005);
  const hole = leaf(car, inside, 1.0, 0.31, 0.507);
  hole.visible = false;
  const doors = [-1, 1].map((side) => leaf(car, new Shape().box(0.22, 0.58, 0.025, '#fffaf0', {}, 0.01).box(0.15, 0.36, 0.03, '#78a9cc', { at: [0, 0.16, 0] }, 0.01), 1.0 + side * 0.115, 0.32, 0.53));
  return {
    car,
    door: {
      x: 1.0,
      z: 0.6,
      open(k) {
        hole.visible = k > 0.02;
        doors.forEach((d, i) => (d.position.x = 1.0 + (i ? 1 : -1) * (0.115 + k * 0.22)));
      },
    },
  };
}
/** 海邊的嘟嘟車：三個輪子、花布車篷、車頂綁著衝浪板 */
function cabTuk(): Cab {
  const s = new Shape()
    .box(1.5, 0.12, 0.86, '#ff7f6b', { at: [-0.15, 0.2, 0] }, 0.05)
    .ball(0.3, 0.3, 0.34, '#ff7f6b', { at: [0.66, 0.46, 0] }, 16)
    .ball(0.05, 0.09, 0.09, '#fff6c9', { at: [0.95, 0.5, 0] }, 12)
    .box(0.4, 0.14, 0.7, '#ffe0a8', { at: [-0.62, 0.42, 0] }, 0.05)
    .box(0.1, 0.42, 0.74, '#ffe0a8', { at: [-0.86, 0.42, 0] }, 0.05)
    .box(0.3, 0.12, 0.4, '#ffe0a8', { at: [0.2, 0.42, 0] }, 0.04)
    .box(1.44, 0.06, 0.94, '#fffaf0', { at: [-0.2, 1.56, 0] }, 0.03);
  for (let i = 0; i < 9; i++) for (const side of [-1, 1]) s.ball(0.085, 0.07, 0.02, i % 2 ? '#ffffff' : '#38b6c9', { at: [-0.86 + i * 0.165, 1.56, side * 0.47] }, 8);
  for (const [x, z] of [[-0.86, 0.4], [-0.86, -0.4], [0.44, 0.38], [0.44, -0.38]] as const) s.tube(0.018, 0.018, 1.28, '#fffaf0', { at: [x, 0.3, z] }, 7);
  s.ball(0.78, 0.035, 0.17, '#ffd84d', { at: [-0.2, 1.68, 0.16] }, 18).ball(0.76, 0.037, 0.03, '#ff7fa6', { at: [-0.2, 1.68, 0.16] }, 12).ball(0.6, 0.035, 0.14, '#7fd3e8', { at: [-0.25, 1.68, -0.2] }, 16);
  const car = vehicle(s, [-0.6, 0.7], { half: 1.0, out: 0.34, wide: 0.46, radius: 0.19 });
  const chain = leaf(car, new Shape().box(0.62, 0.03, 0.03, '#ffd84d', { at: [-0.31, 0, 0] }, 0.01).ball(0.035, 0.035, 0.035, '#ff5c74', { at: [-0.62, 0.015, 0] }, 7), 0.36, 0.62, -0.42);
  return { car, door: { x: -0.1, z: -0.5, open: (k) => (chain.rotation.y = -k * 1.7) }, seats: { driver: 0.16, guest: -0.6 } };
}

// ---------- 一趟一趟來 ----------

/** 正在路上的客人是誰、帶什麼 */
export interface Fare {
  person: Person;
  gait: GaitId;
  kit: Kit | null;
}
interface Walking {
  person: Person;
  at: Spot;
  h: number;
  path: Spot[];
  heading: number;
  pace: number;
}
type Stage = 'coming' | 'open' | 'alight' | 'thanks' | 'push' | 'park' | 'fetch' | 'wheel' | 'mount' | 'gone';
interface Trip {
  ride: Ride | null;
  cab: Cab | null;
  bike: Bike | null;
  who: Walking | null;
  fare: Fare | null;
  stage: Stage;
  t: number;
  /** 公車上一起下車的路人 */
  extra: Person | null;
  rack: number;
  /** 剛騎上去的時候車子還沒對準車道，差多少 */
  slip: { x: number; z: number; turn: number } | null;
}
interface Parked {
  bike: Bike;
  rack: number;
  /** 哪一位客人的；還沒進門的記那個人 */
  owner: string | Person;
}

export interface Around {
  /** 可不可以再來一趟 */
  open: boolean;
  rain: boolean;
  strain: 0 | 1 | 2;
  day: number;
  /** 今天開店幾秒了 */
  clock: number;
  /** 坐車來的人；seed 不一樣就是不同的人 */
  fare(seed: number): Fare;
  passer(seed: number): Person;
}

const LEAN = 0.09;
/** 開店後第一位搭車來的、之後隔多久一位（再加一點變化）；錯過這麼久就算了 */
const FIRST = 7;
const EVERY = 36;
const VARY = 13;
const LATE = 9;
const roll = (day: number, n: number, salt: number): number => dayRandom(day * 100 + n, 1600 + salt);
const calls = (day: number, n: number): number => FIRST + n * EVERY + roll(day, n, 1) * VARY;
const TUK_GRIP: Grip = { id: 'tuk', left: [0.16, 0.66, 0.3], right: [-0.16, 0.66, 0.3] };

export class Arrivals {
  /** 正在停車、下車的人，由 view.ts 放進場景 */
  readonly people = new THREE.Group();
  private readonly cabs = new Map<CabId, Cab>();
  private readonly bikes = new Map<BikeId, Bike>();
  private trips: Trip[] = [];
  private parked: Parked[] = [];
  /** 今天第幾趟 */
  private next = 0;
  private day = -1;
  /** 外送的車正停在路邊 */
  private blocked = false;

  constructor(private readonly place: Place) {}

  /** 還有車子停在路邊：外送先等一下 */
  get busy(): boolean {
    return this.trips.some(({ ride }) => ride !== null && !ride.gone);
  }
  /** 路上多了幾個人 */
  get count(): number {
    return this.trips.length;
  }
  *spots(): Generator<Spot> {
    for (const { who } of this.trips) if (who) yield who.at;
  }

  clear(): void {
    for (const { who, fare, cab, bike, extra } of this.trips) {
      for (const person of new Set([who?.person, fare?.person, extra])) {
        person?.removeFromParent();
        person?.dispose();
      }
      if (cab) cab.car.root.visible = false;
      if (bike) bike.root.visible = false;
    }
    for (const cab of this.cabs.values()) {
      cab.driver?.removeFromParent();
      cab.driver?.dispose();
      cab.driver = null;
    }
    this.tidy(() => true);
    this.trips = [];
    this.people.removeFromParent();
  }
  /** 收掉沒有人會來牽的腳踏車 */
  private tidy(gone: (owner: string | Person) => boolean): void {
    for (const { bike, owner } of this.parked) if (gone(owner)) bike.root.visible = false;
    this.parked = this.parked.filter(({ owner }) => !gone(owner));
  }

  /** 這位客人是騎車來的嗎 */
  owns(key: string): boolean {
    return this.parked.some(({ owner }) => owner === key);
  }
  /** 走進店裡的人被哪一位客人接手了：車子記在他名下 */
  hand(person: Person, key: string): void {
    const mine = this.parked.find(({ owner }) => owner === person);
    if (mine) mine.owner = key;
  }
  /** 走回腳踏車要走的路（從門口開始） */
  back(): Step[] {
    return [...this.place.walks.arrive.ride].reverse().map(({ x, z }) => ({ x, z }));
  }
  /** 走到車子旁邊了：牽車、騎走 */
  collect(key: string, person: Person): boolean {
    const i = this.parked.findIndex(({ owner }) => owner === key || owner === person);
    if (i < 0) return false;
    const { bike, rack } = this.parked.splice(i, 1)[0]!;
    const { x, z } = person.position;
    this.people.add(person);
    this.trips.push({ ride: null, cab: null, bike, fare: null, extra: null, slip: null, rack, stage: 'fetch', t: 0, who: { person, at: { x, z }, h: person.position.y, path: [this.beside(rack)], heading: person.rotation.y, pace: 1.4 } });
    return true;
  }
  private beside(rack: number): Spot {
    const { x, z } = this.place.walks.arrive.bikes.racks[rack]!;
    return { x: x + 0.12, z: z + 0.35 };
  }

  private cab(id: CabId): Cab {
    let cab = this.cabs.get(id);
    if (!cab) {
      this.cabs.set(id, (cab = CAB_KINDS[id]()));
      this.place.root.add(cab.car.root);
    }
    return cab;
  }
  private bike(id: BikeId): Bike {
    let bike = this.bikes.get(id);
    if (!bike) {
      this.bikes.set(id, (bike = bicycle(id)));
      this.place.root.add(bike.root);
    }
    return bike;
  }

  update(time: number, dt: number, street: Street, around: Around, blocked: boolean): void {
    if (dt <= 0) return;
    const { day, clock, open } = around;
    this.blocked = blocked;
    if (day !== this.day) {
      [this.day, this.next] = [day, 0];
      this.tidy(() => true);
    }
    while (open && calls(day, this.next) < clock - LATE) this.next++;
    // 一次只有一位在路上；門口還有人在等的時候也先不來
    if (open && calls(day, this.next) <= clock && around.strain === 0 && !blocked && this.trips.length === 0 && !street.expecting) this.start(around, this.next++);
    for (const trip of [...this.trips]) this.step(trip, time, dt, street);
    for (const { bike, rack } of this.parked) this.stand(bike, rack, 1);
    for (const bike of this.bikes.values()) {
      const rests = this.parked.some((p) => p.bike === bike);
      if (rests !== bike.still.visible) for (const part of bike.root.children) if (!(part instanceof Person)) part.visible = (part === bike.still) === rests;
    }
  }

  private start({ day, rain, fare: make, passer }: Around, n: number): void {
    const { arrive } = this.place.walks;
    const free = arrive.bikes.racks.findIndex((_, i) => !this.parked.some(({ rack }) => rack === i));
    const taken = this.parked.map(({ bike }) => bike.id);
    const kinds = (['basket', 'folding', 'cruiser'] as const).filter((id) => !taken.includes(id));
    const turn = day + n;
    const byBike = free >= 0 && !rain && turn % 2 === 0;
    const fare = make(9000 + n * 7);
    fare.person.scale.setScalar(SHOP_SCALE);
    const trip: Trip = { ride: null, cab: null, bike: null, who: null, fare, stage: 'coming', t: 0, extra: null, rack: free, slip: null };
    if (byBike) {
      // 提著包包不好騎車
      if (fare.kit) fare.kit = { ...fare.kit, bag: null };
      const bike = this.bike(kinds[Math.floor(roll(day, n, 2) * kinds.length)]!);
      this.seat(fare.person, bike);
      Object.assign(trip, { bike, ride: this.place.call(bike, 'bike') });
    } else {
      const cab = this.cab(arrive.cabs[Math.floor(turn / 2) % arrive.cabs.length]!);
      cab.door.open(0);
      Object.assign(trip, { cab, ride: this.place.call(cab.car, 'drop', { door: cab.door.x }) });
      if (cab.seats) {
        cab.driver ??= new Person({ face: 'boy', hair: 'boy', body: 'vivi', costume: 'trucker', skin: 'wheat' }, 'shop');
        cab.driver.scale.setScalar(SHOP_SCALE);
        for (const [person, x] of [[cab.driver, cab.seats.driver], [fare.person, cab.seats.guest]] as const) this.aboard(person, cab.car, x);
      } else if (arrive.off.length > 0 && cab === this.cabs.get('bus')) trip.extra = passer(9003 + n * 7);
    }
    this.trips.push(trip);
  }

  private aboard(person: Person, car: Vehicle, x: number): void {
    person.position.set(x, -0.02, 0);
    person.rotation.set(0, HALF, 0);
    car.root.add(person);
  }

  /** 坐上車：人面向 +z，車頭是 +x */
  private seat(person: Person, bike: Bike): void {
    this.aboard(person, bike, BIKES[bike.id].seat);
  }
  /** 騎車的樣子：腳跟著踏板轉 */
  private pedal({ bike }: Trip, person: Person, time: number, dt: number, going: boolean): void {
    if (going) bike!.crank.rotation.z -= dt * 5.5;
    person.animate(time, { sitting: true, posture: going ? 'pedal' : 'neat', turned: -bike!.crank.rotation.z, grip: BIKES[bike!.id].grip, mood: 'happy' });
  }

  private step(trip: Trip, time: number, dt: number, street: Street): void {
    const { ride, cab, bike } = trip;
    const { arrive } = this.place.walks;
    const go = (stage: Stage): void => void ([trip.stage, trip.t] = [stage, 0]);
    trip.t += dt;
    const { t, who } = trip;
    if (cab?.driver && ride && !ride.gone) cab.driver.animate(time, { sitting: true, grip: trip.stage === 'thanks' ? null : TUK_GRIP, gesture: null, mood: 'happy' });
    switch (trip.stage) {
      case 'coming': {
        if (bike) this.pedal(trip, trip.fare!.person, time, dt, !ride!.parked);
        else if (cab!.seats) trip.fare!.person.animate(time, { sitting: true, mood: 'happy' });
        if (!ride!.parked || t < 0.5) return;
        return go(bike ? 'push' : 'open');
      }
      // ---------- 計程車、公車 ----------
      case 'open':
        cab!.door.open(smooth(min(1, t / 0.4)));
        if (t < 0.45) return;
        this.alight(trip, trip.fare!.person);
        return go('alight');
      case 'alight':
        if (this.walk(who!, time, dt, { mood: 'happy' })) return;
        return go('thanks');
      case 'thanks': {
        // 回頭跟司機揮揮手，車門關上、開走
        const { root } = cab!.car;
        const { person, at } = who!;
        person.turn(atan2(root.position.x - at.x, root.position.z - at.z), dt);
        person.animate(time, { act: 'wave', mood: 'happy' });
        if (trip.extra && t > 0.5) {
          const { extra } = trip;
          trip.extra = null;
          this.alight(trip, extra);
          const other = trip.who!;
          trip.who = who;
          street.stroll(extra, [other.path[0]!, ...arrive.off]);
        }
        cab!.door.open(1 - smooth(max(0, min(1, (t - 1.1) / 0.4))));
        if (t < 1.6) return;
        ride!.leave();
        this.enter(trip, street);
        return go('gone');
      }
      // ---------- 腳踏車：下來牽著，停進車架 ----------
      case 'push': {
        const { person } = trip.fare!;
        if (!who) {
          const { x, z } = bike!.root.position;
          trip.who = { person, at: { x: x - 0.3, z: z - 0.1 }, h: bike!.root.position.y, path: [arrive.bikes.curb, ...arrive.bikes.way, this.beside(trip.rack)], heading: bike!.root.rotation.y + HALF, pace: 1.35 };
          person.position.set(trip.who.at.x, trip.who.h, trip.who.at.z);
          person.rotation.y = trip.who.heading;
          this.people.add(person);
          ride!.release();
          return;
        }
        if (this.wheel(trip, time, dt)) return;
        return go('park');
      }
      case 'park':
        // 踢下腳架、拍拍椅墊
        this.stand(bike!, trip.rack, smooth(min(1, t / 0.5)));
        who!.person.turn(atan2(bike!.root.position.x - who!.at.x, bike!.root.position.z - who!.at.z), dt);
        who!.person.animate(time, { act: t < 0.7 ? 'work' : 'nod', mood: 'smile' });
        if (t < 1) return;
        this.parked.push({ bike: bike!, rack: trip.rack, owner: who!.person });
        this.enter(trip, street);
        return go('gone');
      // ---------- 回去：牽車、騎走 ----------
      case 'fetch':
        this.stand(bike!, trip.rack, 1);
        if (this.walk(who!, time, dt, { mood: 'happy' })) return;
        who!.path = [...[...arrive.bikes.way].reverse(), arrive.bikes.curb, arrive.bikes.off];
        return go('wheel');
      case 'wheel': {
        if (this.wheel(trip, time, dt)) return;
        if (this.busyBeside()) {
          who!.person.animate(time, { grip: BIKES[bike!.id].grip, mood: 'smile' });
          return;
        }
        const { position, rotation } = bike!.root;
        const from = { x: position.x, z: position.z, turn: rotation.y };
        trip.ride = this.place.call(bike!, 'bike', { away: true });
        trip.slip = from;
        this.seat(who!.person, bike!);
        return go('mount');
      }
      case 'mount':
        this.settle(trip);
        this.pedal(trip, who!.person, time, dt, t > 0.3);
        if (!ride!.gone) return;
        who!.person.removeFromParent();
        who!.person.dispose();
        trip.who = null;
        bike!.root.visible = false;
        return go('gone');
      case 'gone':
        if (trip.ride && !trip.ride.gone) return;
        this.trips.splice(this.trips.indexOf(trip), 1);
    }
  }

  /** 路邊正停著別的車，先等它開走 */
  private busyBeside(): boolean {
    return this.blocked || this.busy;
  }

  /** 騎上去以後慢慢對準車道 */
  private settle({ slip, bike, t }: Trip): void {
    if (!slip || t >= 0.7) return;
    const { position, rotation } = bike!.root;
    const k = 1 - smooth(t / 0.7);
    position.x += (slip.x - position.x) * k;
    position.z += (slip.z - position.z) * k;
    rotation.y += atan2(sin(slip.turn - rotation.y), cos(slip.turn - rotation.y)) * k;
  }

  /** 從車門走到人行道上 */
  private alight(trip: Trip, person: Person): void {
    const { root } = trip.cab!.car;
    const { x, z } = trip.cab!.door;
    const [s, c] = [sin(root.rotation.y), cos(root.rotation.y)];
    // 車子的方向轉成店裡的座標；車子已經轉向的話跟著轉
    const out = (depth: number): Spot => ({ x: root.position.x + x * c + depth * s, z: root.position.z - x * s + depth * c });
    const side = Math.sign(z);
    const from = out(z - side * 0.25);
    person.scale.setScalar(SHOP_SCALE);
    trip.who = { person, at: from, h: root.position.y + 0.12, path: [out(z + side * 0.6)], heading: atan2(out(side).x - out(0).x, out(side).z - out(0).z), pace: 1.1 };
    person.position.set(from.x, trip.who.h, from.z);
    person.rotation.y = trip.who.heading;
    this.people.add(person);
  }

  /** 交給街上：沿著人行道走到門口，等下一位客人接手 */
  private enter(trip: Trip, street: Street): void {
    const { person, gait, kit } = trip.fare!;
    const { arrive } = this.place.walks;
    if (trip.bike) street.welcome(person, arrive.ride, this.back(), { gait, kit, done: (p) => this.collect('', p) });
    else street.welcome(person, arrive.walk, null, { gait, kit });
    trip.who = trip.fare = null;
  }

  /** 牽著車走：人在左邊、車在右邊 */
  private wheel(trip: Trip, time: number, dt: number): boolean {
    const { who, bike } = trip;
    const { root } = bike!;
    const going = this.walk(who!, time, dt, { grip: BIKES[bike!.id].grip, mood: 'smile' });
    const { heading, at, h } = who!;
    const [s, c] = [sin(heading), cos(heading)];
    const k = min(1, dt * 9);
    root.position.x += (at.x - c * 0.34 + s * 0.12 - root.position.x) * k;
    root.position.z += (at.z + s * 0.34 + c * 0.12 - root.position.z) * k;
    root.position.y += (h - root.position.y) * k;
    const aim = heading - HALF;
    root.rotation.y += atan2(sin(aim - root.rotation.y), cos(aim - root.rotation.y)) * k;
    root.rotation.x = 0;
    if (going) for (const a of bike!.axles) a.rotation.z -= (who!.pace * dt) / bike!.radius;
    return going;
  }

  private stand({ root }: Bike, rack: number, k: number): void {
    const { x, z, turn } = this.place.walks.arrive.bikes.racks[rack]!;
    const h = this.place.walks.floor(x, z);
    root.visible = true;
    root.position.x += (x - root.position.x) * k;
    root.position.y += (h - root.position.y) * k;
    root.position.z += (z - root.position.z) * k;
    root.rotation.y += atan2(sin(turn - root.rotation.y), cos(turn - root.rotation.y)) * k;
    // 靠著腳架，微微斜一邊
    root.rotation.x = LEAN * k;
  }

  private walk(who: Walking, time: number, dt: number, pose: Pose): boolean {
    const goal = who.path[0];
    if (!goal) return false;
    const { person, at } = who;
    const [dx, dz] = [goal.x - at.x, goal.z - at.z];
    const far = Math.hypot(dx, dz);
    const move = min(far, who.pace * dt);
    if (far < 0.03) who.path.shift();
    else {
      at.x += (dx / far) * move;
      at.z += (dz / far) * move;
      who.heading = atan2(dx, dz);
    }
    who.h += (this.place.walks.floor(at.x, at.z) - who.h) * min(1, dt * 10);
    person.position.set(at.x, who.h, at.z);
    person.turn(who.heading, dt);
    person.animate(time, { ...pose, walking: true });
    return who.path.length > 0;
  }
}
