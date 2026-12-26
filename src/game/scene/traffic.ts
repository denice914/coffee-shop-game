// 馬路上的車：照紅綠燈開、行人過馬路會停下來等、不會撞到前面的車，輪子跟著轉，晚上開車燈。
// 外送機車和送貨車也走這裡：叫一聲就開過來，靠邊停好，辦完事再開走。
import * as THREE from 'three';
import type { Ride } from './place.ts';
import { Shape, many, solid } from './shape.ts';
import { moving } from './still.ts';

const HALF = Math.PI / 2;
const TYRE = '#2d3148';

// ---------- 車子的樣子（車頭朝 +x，輪子貼地） ----------

export interface Vehicle {
  root: THREE.Group;
  /** 前後輪軸，開的時候會轉 */
  axles: THREE.Object3D[];
  radius: number;
  /** 車身的一半長 */
  half: number;
}

/** 一根輪軸和兩個輪子；鋼圈有輻條，轉的時候才看得出來 */
function axle(radius: number, out: number, hub: string): Shape {
  const s = new Shape();
  for (const side of [-1, 1]) {
    s.tube(radius, radius, 0.12, TYRE, { at: [0, 0, side * out - 0.06], rot: [HALF, 0, 0] }, 16);
    s.tube(radius * 0.62, radius * 0.62, 0.02, '#f1f4f8', { at: [0, 0, side * (out + 0.06) - 0.01], rot: [HALF, 0, 0] }, 14);
    for (let i = 0; i < 3; i++) s.put(new Shape().box(radius * 1.14, radius * 0.2, 0.012, hub, { at: [0, -radius * 0.1, 0] }, 0), { at: [0, 0, side * (out + 0.072)], rot: [0, 0, (i * Math.PI) / 3] });
    s.ball(radius * 0.18, radius * 0.18, 0.02, '#ffd76a', { at: [0, 0, side * (out + 0.08)] }, 8);
  }
  return s;
}

export function vehicle(body: Shape, at: readonly number[], { radius = 0.21, out = 0.44, half = 1.05, hub = '#9aa8b6', wide = 0.5 } = {}): Vehicle {
  // 車子底下的影子
  body.put(new Shape().ball(half * 1.02, 0.006, wide * 1.12, '#4d5170', { at: [0, 0.008, 0] }, 20));
  const root = moving(new THREE.Group());
  root.add(new THREE.Mesh(body.geometry(), solid));
  const wheels = axle(radius, out, hub).geometry();
  const axles = at.map((x) => {
    const mesh = new THREE.Mesh(wheels, solid);
    mesh.position.set(x, radius, 0);
    root.add(mesh);
    return mesh;
  });
  return { root, axles, radius, half };
}

/** 車燈的燈泡：前面兩顆白的、後面兩顆紅的 */
const bulbs = (s: Shape, front: number, back: number, y: number, z = 0.33): Shape => {
  for (const side of [-z, z]) s.ball(0.05, 0.08, 0.1, '#fff6c9', { at: [front, y, side] }, 10).ball(0.04, 0.07, 0.1, '#ff3b4e', { at: [back, y, side] }, 10);
  return s;
};
const GLASS = '#78a9cc';
const GLASS_DARK = '#5d89ad';

/** 計程車：方方的，車頂有燈箱、車身一排格子 */
export function taxi(): Vehicle {
  const s = bulbs(new Shape(), 1.04, -1.04, 0.42)
    .box(2.1, 0.42, 0.98, '#ffcf33', { at: [0, 0.18, 0] }, 0.14)
    .box(1.2, 0.42, 0.86, '#ffcf33', { at: [-0.1, 0.54, 0] }, 0.14)
    .box(1.08, 0.27, 0.88, GLASS_DARK, { at: [-0.1, 0.58, 0] }, 0.05)
    .box(1.23, 0.25, 0.7, GLASS, { at: [-0.1, 0.59, 0] }, 0.05)
    .box(0.4, 0.15, 0.24, '#ffffff', { at: [-0.1, 0.95, 0] }, 0.05)
    .box(0.2, 0.07, 0.25, '#3a3340', { at: [-0.1, 0.99, 0] }, 0.01);
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) s.box(0.09, 0.06, 0.012, i % 2 ? '#ffffff' : '#3a3340', { at: [-0.4 + i * 0.09, 0.42, side * 0.492] }, 0);
  return vehicle(s, [-0.62, 0.66]);
}

/** 圓滾滾的小車：拱起來的車頂和四片輪拱 */
function beetle(color: string): Vehicle {
  const s = bulbs(new Shape(), 0.9, -0.92, 0.4, 0.3)
    .ball(0.98, 0.3, 0.42, color, { at: [0, 0.4, 0] }, 20)
    .ball(0.62, 0.44, 0.39, color, { at: [-0.1, 0.55, 0] }, 20)
    .ball(0.54, 0.34, 0.405, GLASS, { at: [-0.1, 0.62, 0] }, 18)
    .box(0.07, 0.42, 0.83, color, { at: [-0.12, 0.56, 0] }, 0.03)
    .ball(0.42, 0.09, 0.3, color, { at: [-0.1, 0.95, 0] }, 16)
    .tube(0.02, 0.02, 0.82, '#e9eef4', { at: [0.96, 0.24, -0.41], rot: [HALF, 0, 0] }, 8)
    .tube(0.02, 0.02, 0.82, '#e9eef4', { at: [-0.98, 0.24, -0.41], rot: [HALF, 0, 0] }, 8);
  for (const x of [-0.58, 0.6]) for (const side of [-1, 1]) s.ball(0.3, 0.27, 0.13, color, { at: [x, 0.27, side * 0.38] }, 14);
  return vehicle(s, [-0.58, 0.6], { half: 1, out: 0.42, wide: 0.46 });
}

/** 載著一車花盆的小貨卡 */
function flowerTruck(): Vehicle {
  const s = bulbs(new Shape(), 1.1, -1.12, 0.4)
    .box(2.24, 0.22, 0.96, '#e9eef6', { at: [0, 0.2, 0] }, 0.08)
    .box(0.86, 0.72, 0.92, '#ffffff', { at: [0.55, 0.3, 0] }, 0.16)
    .box(0.6, 0.28, 0.94, GLASS_DARK, { at: [0.52, 0.64, 0] }, 0.05)
    .box(0.88, 0.26, 0.74, GLASS, { at: [0.55, 0.65, 0] }, 0.05)
    .box(1.2, 0.05, 0.9, '#c98a52', { at: [-0.5, 0.4, 0] }, 0.01);
  for (const side of [-1, 1]) s.box(1.2, 0.2, 0.05, '#7fc7a4', { at: [-0.5, 0.42, side * 0.45] }, 0.02);
  s.box(0.05, 0.2, 0.9, '#7fc7a4', { at: [-1.08, 0.42, 0] }, 0.02);
  const petals = ['#ff5c8a', '#ffd23f', '#ffffff', '#b78bff', '#ff8a5c', '#ff9ab5'];
  for (let i = 0; i < 6; i++) {
    const [x, z] = [-0.88 + (i % 3) * 0.36, i < 3 ? -0.2 : 0.2];
    s.tube(0.1, 0.075, 0.14, '#c9653f', { at: [x, 0.45, z] }, 10).ball(0.13, 0.1, 0.13, '#3fae58', { at: [x, 0.64, z] }, 9);
    for (let k = 0; k < 5; k++) s.ball(0.045, 0.045, 0.045, petals[(i + k) % 6]!, { at: [x + Math.sin(k * 1.26) * 0.08, 0.72 + (k % 2) * 0.04, z + Math.cos(k * 1.26) * 0.08] }, 7);
  }
  return vehicle(s, [-0.66, 0.64], { half: 1.14 });
}

/** 長長的小巴士，一排窗戶 */
function bus(): Vehicle {
  const s = bulbs(new Shape(), 1.5, -1.5, 0.42, 0.36)
    .box(3, 0.95, 1, '#7bd88f', { at: [0, 0.2, 0] }, 0.18)
    .box(3.02, 0.2, 1.02, '#fffaf0', { at: [0, 0.44, 0] }, 0.08)
    .box(2.7, 0.09, 0.86, '#fffaf0', { at: [0, 1.13, 0] }, 0.04)
    .box(3.03, 0.3, 0.78, GLASS, { at: [0, 0.72, 0] }, 0.06);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) s.box(0.42, 0.3, 0.03, GLASS_DARK, { at: [-1.12 + i * 0.53, 0.72, side * 0.495] }, 0.01);
  s.box(0.5, 0.62, 0.03, '#fffaf0', { at: [1.0, 0.3, 0.5] }, 0.02).box(0.36, 0.5, 0.034, GLASS, { at: [1.0, 0.36, 0.502] }, 0.02);
  for (const x of [-0.9, 0.9]) s.box(0.7, 0.05, 0.5, '#ffb52e', { at: [x, 1.2, 0] }, 0.02);
  return vehicle(s, [-0.95, 0.95], { half: 1.52, out: 0.45, radius: 0.23 });
}

/** 車頂綁著行李的旅行車 */
function wagon(color: string): Vehicle {
  const s = bulbs(new Shape(), 1.05, -1.07, 0.4)
    .box(2.14, 0.4, 0.96, color, { at: [0, 0.18, 0] }, 0.13)
    .box(1.5, 0.42, 0.88, '#fffaf0', { at: [-0.28, 0.52, 0] }, 0.12)
    .box(1.36, 0.26, 0.9, GLASS_DARK, { at: [-0.28, 0.57, 0] }, 0.04)
    .box(1.52, 0.26, 0.72, GLASS, { at: [-0.28, 0.57, 0] }, 0.04)
    .box(0.52, 0.2, 0.62, '#c98a52', { at: [-0.52, 0.97, 0] }, 0.04)
    .box(0.4, 0.16, 0.5, '#ff8a5c', { at: [0.02, 0.97, 0.03] }, 0.04)
    .tube(0.09, 0.09, 0.56, '#7fd3e8', { at: [-0.4, 1.24, -0.28], rot: [HALF, 0, 0] }, 12);
  for (const x of [-0.62, -0.4]) s.box(0.03, 0.22, 0.64, '#6b3420', { at: [x, 0.96, 0] }, 0.005);
  for (const side of [-1, 1]) s.box(1.3, 0.03, 0.03, '#6b7280', { at: [-0.28, 0.95, side * 0.36] }, 0.01);
  return vehicle(s, [-0.64, 0.66]);
}

// ---------- 紅綠燈 ----------

type Phase = 'x' | 'clearX' | 'z' | 'clearZ';
const LAST: Record<Phase, number> = { x: 7.5, clearX: 3.2, z: 7, clearZ: 3.2 };
const NEXT: Record<Phase, Phase> = { x: 'clearX', clearX: 'z', z: 'clearZ', clearZ: 'x' };
/** 有人在等，最多再等這麼久 */
const HURRY = 2;

/** 斑馬線的名字：right 過右邊的馬路，back 過後面的馬路，left 過左邊的馬路（那裡沒有紅綠燈，車子要自己讓） */
export type Crossing = 'right' | 'back' | 'left';

function signals(dx: number, ground: number): { pole: Shape; lit: Record<'go' | 'wait' | 'stop', THREE.Mesh> } {
  const pole = new Shape();
  const lights = { go: new Shape(), wait: new Shape(), stop: new Shape() };
  // 車子看的，三個燈；行人看的，一個小人
  const car = [16.35 + dx, -1.72] as const;
  const people = [21.25 + dx, -1.65] as const;
  for (const [x, z] of [car, people]) pole.tube(0.07, 0.1, 0.16, '#34405e', { at: [x, ground, z] }, 10).tube(0.035, 0.045, 2.1, '#34405e', { at: [x, ground, z] }, 8);
  const [cx, cz] = car;
  const y = ground + 1.72;
  pole.box(0.26, 0.66, 0.16, '#34405e', { at: [cx, y, cz + 0.06] }, 0.05);
  for (const [i, dim] of ['#7a3440', '#7a6434', '#2f6a4c'].entries()) pole.tube(0.075, 0.075, 0.02, dim, { at: [cx, y + 0.53 - i * 0.2, cz + 0.13], rot: [HALF, 0, 0] }, 14).ring(0.08, 0.014, '#27304a', { at: [cx, y + 0.53 - i * 0.2, cz + 0.155] }, Math.PI);
  const bulb = (s: Shape, color: string, i: number) => s.ball(0.078, 0.078, 0.03, color, { at: [cx, y + 0.53 - i * 0.2, cz + 0.152] }, 14);
  const [px, pz] = people;
  pole.box(0.26, 0.3, 0.14, '#34405e', { at: [px, y + 0.2, pz + 0.05] }, 0.04);
  const man = (s: Shape, color: string, walks: boolean): void => {
    const [mx, my, mz] = [px, y + 0.27, pz + 0.125];
    s.ball(0.03, 0.03, 0.012, color, { at: [mx, my + 0.155, mz] }, 10).box(0.045, 0.085, 0.012, color, { at: [mx, my + 0.05, mz] }, 0.004);
    for (const side of [-1, 1]) s.box(0.02, 0.075, 0.012, color, { at: [mx + side * (walks ? 0.026 : 0.012), my - 0.012, mz], rot: [0, 0, walks ? side * 0.4 : 0] }, 0);
    if (walks) s.box(0.1, 0.018, 0.012, color, { at: [mx, my + 0.09, mz], rot: [0, 0, 0.35] }, 0);
  };
  bulb(lights.go, '#5dffa0', 2);
  man(lights.go, '#ff5a5a', false);
  bulb(lights.wait, '#ffd84a', 1);
  man(lights.wait, '#ff5a5a', false);
  bulb(lights.stop, '#ff5a5a', 0);
  man(lights.stop, '#6dffaa', true);
  const bright = new THREE.MeshBasicMaterial({ vertexColors: true });
  const lit = Object.fromEntries(Object.entries(lights).map(([id, s]) => [id, new THREE.Mesh(s.geometry(), bright)])) as Record<'go' | 'wait' | 'stop', THREE.Mesh>;
  return { pole, lit };
}

// ---------- 開車 ----------

interface Lane {
  axis: 'x' | 'z';
  /** 車道中心在哪裡，往哪邊開，從哪裡到哪裡 */
  side: number;
  dir: 1 | -1;
  from: number;
  to: number;
  /** 停止線（車子中心停在這裡）和能不能過 */
  stops: { at: number; open: () => boolean }[];
}

interface Car {
  body: Vehicle;
  lane: Lane;
  /** 開了多遠、現在多快、平常多快 */
  s: number;
  speed: number;
  cruise: number;
  /** 往路邊靠多少 */
  aside: number;
  /** 腳踏車一路靠邊騎，其他車子從旁邊過去 */
  slim: boolean;
  ride: Trip | null;
}

/** 叫來的車：開到 goal 停好，leave() 之後開走 */
class Trip implements Ride {
  parked = false;
  gone = false;
  /** 停好以後可以下車 */
  leaving = false;
  constructor(readonly root: THREE.Object3D, readonly goal: number) {}
  leave(): void {
    this.leaving = true;
  }
  release(): void {
    this.gone = true;
  }
}

const STARTS = 1.7;
const BRAKES = 4.2;
/** 停在路邊的時候靠過去多少；經過的車子讓開多少 */
const PULL_IN = 0.72;
const SWERVE = 0.82;
const WHEEL = 0.21;
/** 腳踏車靠邊騎，離車道中心多遠 */
const HUG = 0.92;

/** 車燈照在地上的光，和前面兩顆亮亮的燈泡；晚上才有 */
function beams(count: number): THREE.InstancedMesh {
  const g = new THREE.BufferGeometry();
  const at: number[] = [];
  const color: number[] = [];
  const corner = (x: number, y: number, z: number, k: number) => {
    at.push(x, y, z);
    color.push(k, k * 0.86, k * 0.56);
  };
  // 往前越來越寬、越來越淡
  const steps = 6;
  for (const side of [-0.33, 0.33]) for (let i = 0; i < steps; i++) {
    const [a, b] = [i / steps, (i + 1) / steps];
    const [xa, xb] = [1.05 + a * 3.2, 1.05 + b * 3.2];
    const [wa, wb] = [0.14 + a * 0.5, 0.14 + b * 0.5];
    const [ka, kb] = [0.3 * (1 - a) ** 1.4, 0.3 * (1 - b) ** 1.4];
    const y = 0.035;
    // 中間亮、兩邊暗
    for (const half of [-1, 1]) {
      const [pa, pb, qa, qb] = [[xa, side, ka], [xb, side, kb], [xa, side + half * wa, 0], [xb, side + half * wb, 0]] as const;
      const order = half > 0 ? [pa, qa, pb, pb, qa, qb] : [pa, pb, qa, pb, qb, qa];
      for (const [x, z, k] of order) corner(x, y, z, k);
    }
  }
  for (const side of [-0.33, 0.33]) for (const r of [0.07, 0.16]) for (let i = 0; i < 10; i++) {
    const [a, b] = [(i / 10) * Math.PI * 2, ((i + 1) / 10) * Math.PI * 2];
    const k = r < 0.1 ? 0.9 : 0.22;
    corner(1.12, 0.42, side, k);
    for (const t of [b, a]) corner(1.12, 0.42 + Math.sin(t) * r, side + Math.cos(t) * r, r < 0.1 ? k : 0);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(at), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from(color), 3));
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }), count);
  mesh.frustumCulled = false;
  mesh.visible = false;
  return moving(mesh);
}

export class Traffic {
  private readonly cars: Car[] = [];
  private readonly lit: Record<'go' | 'wait' | 'stop', THREE.Mesh>;
  private readonly glow: THREE.InstancedMesh;
  private readonly near: Lane;
  /** 一直在路上開的車，輪子一次畫完 */
  private readonly wheels: THREE.InstancedMesh;
  private readonly rolling: { car: Car; axle: THREE.Object3D; size: number }[] = [];
  private readonly spare = { car: new THREE.Matrix4(), one: new THREE.Vector3(1, 1, 1) };
  private phase: Phase = 'x';
  private left = LAST.x;
  /** 正在過右邊那條馬路的人什麼時候走完 */
  private walked = 0;
  /** 左邊的斑馬線有人要過，還是有人在上面；到什麼時候 */
  private claimed = 0;
  private time = 0;

  /** dx 是店變寬以後右邊的馬路往外移多少 */
  constructor(private readonly root: THREE.Group, solids: Shape, dx: number, private readonly ground: number) {
    const { pole, lit } = signals(dx, ground);
    solids.put(pole);
    this.lit = lit;
    root.add(...Object.values(lit).map((mesh) => moving(mesh)));
    const [goX, goZ] = [() => this.phase === 'x', () => this.phase === 'z'];
    const outer = 14 + dx;
    const far = 42 + dx;
    const lanes = {
      east: { axis: 'x', side: -3.2, dir: 1, from: -26, to: far, stops: [{ at: outer - 1.1, open: goX }] },
      west: { axis: 'x', side: -4.9, dir: -1, from: far, to: -26, stops: [{ at: outer + 8.3, open: goX }] },
      south: { axis: 'z', side: 17.9 + dx, dir: 1, from: -26, to: 28, stops: [{ at: -7.6, open: goZ }] },
      north: { axis: 'z', side: 19.8 + dx, dir: -1, from: 28, to: -26, stops: [{ at: 1.7, open: goZ }] },
      // 左邊那條路：也等紅綠燈，斑馬線有人就讓
      down: { axis: 'z', side: -5.65, dir: 1, from: -26, to: 28, stops: [{ at: -7.6, open: goZ }, { at: 6.0, open: () => this.time > this.claimed }] },
    } satisfies Record<string, Lane>;
    this.near = lanes.south;
    const put = (body: Vehicle, lane: Lane, cruise: number, s: number) => {
      root.add(body.root);
      const car: Car = { body, lane, s, speed: cruise, cruise, aside: 0, slim: false, ride: null };
      this.cars.push(car);
      for (const axle of body.axles) {
        axle.removeFromParent();
        this.rolling.push({ car, axle, size: body.radius / WHEEL });
      }
    };
    put(taxi(), lanes.east, 3.6, 10);
    put(beetle('#ff5c74'), lanes.west, 3.1, 30);
    put(wagon('#4fc3f7'), lanes.west, 3.3, 4);
    put(flowerTruck(), lanes.south, 3.3, 22);
    put(bus(), lanes.north, 2.9, 8);
    put(beetle('#b79bf0'), lanes.down, 3.0, 30);
    this.glow = beams(this.cars.length + 2);
    this.wheels = moving(new THREE.InstancedMesh(axle(WHEEL, 0.44, '#9aa8b6').geometry(), many, this.rolling.length));
    this.wheels.frustumCulled = false;
    // 和機器裡的小東西用同一種畫法，顏色都是白的
    for (let i = 0; i < this.rolling.length; i++) this.wheels.setColorAt(i, new THREE.Color('#ffffff'));
    root.add(this.glow, this.wheels);
    this.roll();
  }

  /** 走 seconds 秒才能過完馬路：現在可以走嗎？不行就先按鈕等 */
  mayCross(where: Crossing, seconds: number): boolean {
    if (where === 'left') {
      this.claimed = Math.max(this.claimed, this.time + 0.4);
      const lane = this.cars.find((c) => c.lane.side === -5.65)!;
      const at = lane.lane.from + lane.s;
      // 車子還很遠、已經過去，或是已經停下來等
      const clear = at > 9.6 || at < 0.5 || lane.speed < 0.15;
      if (clear) this.claimed = this.time + seconds + 0.3;
      return clear;
    }
    const [now, then]: [Phase, Phase] = where === 'right' ? ['x', 'clearX'] : ['z', 'clearZ'];
    if (this.phase === now && this.left + LAST[then] > seconds + 0.2) {
      if (now === 'x') this.walked = Math.max(this.walked, this.time + seconds);
      return true;
    }
    if (this.phase !== now && this.phase !== then) this.left = Math.min(this.left, HURRY);
    return false;
  }

  /** 店旁邊那條車道的這一段有沒有車正要過來 */
  isClear(from: number, to: number): boolean {
    return this.cars.every(({ lane, s, body }) => lane !== this.near || lane.from + s + body.half < from - 3 || lane.from + s - body.half > to);
  }

  /** 叫一台車沿著店旁邊的車道開過來，停在 goal；away 是從現在的位置直接離開 */
  call(body: Vehicle, goal: number, { slim = false, away = false } = {}): Ride {
    const ride = new Trip(body.root, goal);
    if (away) ride.leave();
    body.root.visible = true;
    this.root.add(body.root);
    const cruise = slim ? 2.9 : 3.8;
    this.cars.push({ body, lane: this.near, s: away ? body.root.position.z - this.near.from : 4, speed: away ? 0 : cruise, cruise, aside: slim ? HUG : 0, slim, ride });
    return ride;
  }

  update(dt: number, night: boolean): void {
    this.time += dt;
    this.left -= dt;
    // 叫來的車還沒過路口：紅燈早一點換，但是先讓走到一半的人過完
    if (this.phase === 'x' && this.cars.some(({ ride, lane, s }) => ride && !ride.leaving && lane.from + s < lane.stops[0]!.at)) this.left = Math.min(this.left, Math.max(0.3, this.walked - this.time - LAST.clearX));
    if (this.left <= 0) {
      this.phase = NEXT[this.phase];
      this.left = LAST[this.phase];
    }
    this.lit.go.visible = this.phase === 'z';
    this.lit.wait.visible = this.phase === 'clearZ';
    this.lit.stop.visible = this.phase === 'x' || this.phase === 'clearX';
    if (dt > 0) {
      for (const car of this.cars) this.drive(car, dt);
      this.roll();
    }
    for (let i = this.cars.length - 1; i >= 0; i--) {
      const { ride, s, lane, body } = this.cars[i]!;
      if (!ride || (!ride.gone && s < Math.abs(lane.to - lane.from))) continue;
      // 牽下來走的車子還看得到
      if (!ride.gone) body.root.visible = false;
      ride.gone = true;
      this.cars.splice(i, 1);
    }
    this.glow.visible = night;
    if (!night) return;
    const none = new THREE.Matrix4().scale(new THREE.Vector3(0, 0, 0));
    for (let i = 0; i < this.glow.count; i++) {
      const car = this.cars[i];
      const parked = car?.ride?.parked && !car.ride.leaving;
      if (car && !parked && !car.slim) {
        car.body.root.updateMatrix();
        this.glow.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(car.body.root.matrix, new THREE.Matrix4().makeTranslation(car.body.half - 1.05, 0, 0)));
      } else this.glow.setMatrixAt(i, none);
    }
    this.glow.instanceMatrix.needsUpdate = true;
  }

  private roll(): void {
    const { car: at, one } = this.spare;
    this.rolling.forEach(({ car, axle, size }, i) => {
      const { root } = car.body;
      axle.scale.set(size, size, 1);
      axle.updateMatrix();
      this.wheels.setMatrixAt(i, axle.matrix.premultiply(at.compose(root.position, root.quaternion, one)));
    });
    this.wheels.instanceMatrix.needsUpdate = true;
  }

  private drive(car: Car, dt: number): void {
    const { lane, body, ride } = car;
    const { dir, from, to } = lane;
    const long = Math.abs(to - from);
    const at = from + dir * car.s;
    // 前面多遠要停下來
    let room = Infinity;
    const heed = (gap: number) => {
      // 已經煞不住的就直接過去，不急停
      if (gap > -0.3 && (gap > car.speed ** 2 / (2 * BRAKES * 1.6) || car.speed < 0.4)) room = Math.min(room, Math.max(0, gap));
    };
    const longer = body.half - 1.05;
    for (const stop of lane.stops) if (!stop.open()) heed((stop.at - at) * dir - longer);
    for (const other of this.cars) {
      if (other === car || other.lane !== lane || other.slim || (other.ride?.parked && other.aside > 0.4)) continue;
      let gap = other.s - car.s;
      if (gap < 0 && !car.ride && !other.ride) gap += long;
      if (gap > 0) room = Math.min(room, Math.max(0, gap - body.half - other.body.half - 0.55));
    }
    if (ride && !ride.leaving) {
      const gap = (ride.goal - at) * dir;
      room = Math.min(room, Math.max(0, gap));
      if (gap < 0.04) ride.parked = true;
    }
    const want = Math.min(car.cruise, Math.sqrt(2 * BRAKES * 0.55 * room));
    car.speed += Math.max(-BRAKES * 1.5 * dt, Math.min(STARTS * dt, want - car.speed));
    if (room < 0.02) car.speed = 0;
    const move = Math.min(car.speed * dt, room);
    car.s += move;
    if (!ride && car.s >= long) car.s -= long;
    // 靠邊停、讓開停在路邊的車；正的是往人行道那邊
    let lean = 0;
    if (car.slim) lean = HUG;
    else if (ride) lean = !ride.leaving && (ride.goal - at) * dir < 5.5 ? PULL_IN : 0;
    else for (const { ride: other, aside, lane: same, s } of this.cars) if (other && same === lane && aside > 0.2 && Math.abs(s - car.s) < 4.2) lean = -SWERVE;
    const before = car.aside;
    car.aside += (lean - car.aside) * Math.min(1, dt * Math.min(2.2, car.speed * 1.1));
    const { root, axles, radius } = body;
    const now = from + dir * car.s;
    // 右駕道路：人行道在右手邊
    const steer = move > 0.0001 ? Math.atan2(car.aside - before, move) : 0;
    if (lane.axis === 'x') {
      root.position.set(now, this.ground, lane.side + dir * car.aside);
      root.rotation.y = (dir > 0 ? 0 : Math.PI) - steer;
    } else {
      root.position.set(lane.side - dir * car.aside, this.ground, now);
      root.rotation.y = (dir > 0 ? -HALF : HALF) - steer;
    }
    // 起步和煞車的時候車身輕輕點一下頭
    for (const wheel of axles) wheel.rotation.z -= move / radius;
  }
}
