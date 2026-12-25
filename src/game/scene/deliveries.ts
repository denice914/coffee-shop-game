// 外送員和送貨車。外送箱湊齊了，外送員騎車來把餐點拿走；打烊後進的貨，隔天早上小貨車載到門口卸下來。
// 只影響畫面：規則裡外送的錢和原料早就算好了。
import * as THREE from 'three';
import { SHOP_SCALE } from '../furniture.ts';
import type { Layout } from '../layout.ts';
import { ownShape, type OwnId } from './belongings.ts';
import { Person, type Pose } from './people.ts';
import type { Place, Ride } from './place.ts';
import { Shape, solid } from './shape.ts';
import { moving } from './still.ts';
import type { Grip } from './toolbelt.ts';
import { vehicle, type Vehicle } from './traffic.ts';

const HALF = Math.PI / 2;
interface Spot {
  x: number;
  z: number;
}

/** 外送機車：圓圓的車頭、踏板、後面一個大保溫箱 */
function scooter(): Vehicle {
  const s = new Shape()
    .box(0.5, 0.05, 0.3, '#3a3340', { at: [0.06, 0.2, 0] }, 0.02)
    .ball(0.3, 0.17, 0.17, '#ff7a2e', { at: [-0.32, 0.34, 0] }, 16)
    .box(0.44, 0.09, 0.26, '#5a4038', { at: [-0.24, 0.47, 0] }, 0.04)
    .box(0.07, 0.5, 0.34, '#ff7a2e', { at: [0.38, 0.22, 0], rot: [0, 0, 0.22] }, 0.03)
    .ball(0.1, 0.12, 0.17, '#ff7a2e', { at: [0.34, 0.76, 0] }, 14)
    .ball(0.03, 0.06, 0.06, '#fff6c9', { at: [0.435, 0.77, 0] }, 10)
    .tube(0.022, 0.022, 0.5, '#8a93a6', { at: [0.53, 0.2, 0], rot: [0, 0, 0.32] }, 8)
    .tube(0.018, 0.018, 0.56, '#3a3340', { at: [0.3, 0.86, -0.28], rot: [HALF, 0, 0] }, 8)
    .ball(0.17, 0.07, 0.075, '#ffffff', { at: [0.52, 0.3, 0] }, 12)
    .ball(0.03, 0.05, 0.05, '#ff3b4e', { at: [-0.6, 0.36, 0] }, 8);
  for (const side of [-1, 1]) s.tube(0.028, 0.028, 0.11, '#3a3340', { at: [0.3, 0.86, side * 0.24 - 0.055], rot: [HALF, 0, 0] }, 9).tube(0.007, 0.007, 0.15, '#8a93a6', { at: [0.3, 0.87, side * 0.17], rot: [0, 0, -0.2] }, 5).ball(0.02, 0.045, 0.035, '#8a93a6', { at: [0.27, 1.04, side * 0.17] }, 9);
  // 保溫箱，側面一杯冒煙的咖啡
  s.box(0.42, 0.4, 0.42, '#ff7a2e', { at: [-0.62, 0.56, 0] }, 0.04).box(0.43, 0.05, 0.43, '#ffffff', { at: [-0.62, 0.83, 0] }, 0.012).box(0.44, 0.03, 0.44, '#e0620d', { at: [-0.62, 0.95, 0] }, 0.012);
  for (const side of [-1, 1]) s.ball(0.12, 0.12, 0.008, '#fff6ea', { at: [-0.62, 0.72, side * 0.212] }, 14).box(0.09, 0.075, 0.008, '#ff7a2e', { at: [-0.63, 0.67, side * 0.22] }, 0.01).ring(0.026, 0.008, '#ff7a2e', { at: [-0.575, 0.71, side * 0.22] });
  return vehicle(s, [-0.42, 0.56], { radius: 0.17, out: 0, half: 0.72, hub: '#c9cfda', wide: 0.24 });
}

/** 送貨的小貨車：方方的貨箱，側面畫著一杯咖啡和三顆豆子 */
function van(): Vehicle {
  const s = new Shape()
    .box(2.3, 0.2, 0.98, '#e9eef6', { at: [0, 0.2, 0] }, 0.07)
    .box(1.46, 1.08, 1.02, '#fff6e6', { at: [-0.44, 0.36, 0] }, 0.07)
    .box(1.48, 0.13, 1.04, '#8a5632', { at: [-0.44, 0.44, 0] }, 0.03)
    .box(1.48, 0.07, 1.04, '#8a5632', { at: [-0.44, 1.4, 0] }, 0.03)
    .box(0.74, 0.74, 0.92, '#3fae8c', { at: [0.76, 0.28, 0] }, 0.16)
    .box(0.62, 0.3, 0.94, '#5d89ad', { at: [0.8, 0.62, 0] }, 0.05)
    .box(0.76, 0.28, 0.74, '#78a9cc', { at: [0.77, 0.63, 0] }, 0.05)
    .box(0.03, 0.8, 0.8, '#d9c7a8', { at: [-1.17, 0.52, 0] }, 0.01);
  for (let i = 0; i < 4; i++) s.box(0.012, 0.02, 0.8, '#b8a482', { at: [-1.188, 0.66 + i * 0.16, 0] }, 0);
  for (const side of [-1, 1]) {
    const z = side * 0.515;
    s.ball(0.05, 0.08, 0.09, '#fff6c9', { at: [1.12, 0.44, side * 0.32] }, 10).ball(0.03, 0.07, 0.07, '#ff3b4e', { at: [-1.16, 0.42, side * 0.42] }, 8);
    s.ball(0.3, 0.3, 0.012, '#ffd98a', { at: [-0.44, 0.96, z] }, 20).tube(0.15, 0.11, 0.2, '#ffffff', { at: [-0.46, 0.84, z], scale: [1, 1, 0.1] }, 16).ring(0.055, 0.02, '#ffffff', { at: [-0.3, 0.95, z + side * 0.004], scale: [1, 1, 0.5] });
    for (const x of [-0.52, -0.4]) s.ball(0.014, 0.05, 0.008, '#ffffff', { at: [x, 1.13, z], rot: [0, 0, 0.3] }, 7);
    for (const [x, y, r] of [[0.02, 1.16, 0.5], [0.12, 1.0, -0.4], [-0.9, 0.78, 0.2]] as const) s.ball(0.07, 0.05, 0.012, '#8a5632', { at: [x, y, z], rot: [0, 0, r] }, 10).box(0.11, 0.01, 0.006, '#5f3c24', { at: [x, y - 0.005, z + side * 0.01], rot: [0, 0, r] }, 0);
  }
  return vehicle(s, [-0.72, 0.72], { half: 1.2, out: 0.46, wide: 0.52 });
}

const BARS: Grip = { id: 'bars', left: [0.2, 0.62, 0.27], right: [-0.2, 0.62, 0.27] };
const CRATES = ['crateMilk', 'sackFlour', 'crateFruit'] as const satisfies readonly OwnId[];
/** 箱子在門口放多久才收進去 */
const KEEP = 26;

interface Walker {
  person: Person;
  at: Spot;
  h: number;
  path: Spot[];
  heading: number;
  movedAt: number;
}

interface Job {
  kind: 'food' | 'stock';
  ride: Ride;
  body: Vehicle;
  who: Walker | null;
  step: 'coming' | 'out' | 'take' | 'back' | 'aboard';
  t: number;
  left: number;
}

export class Deliveries {
  private readonly bike = scooter();
  private readonly truck = van();
  private readonly crates: { mesh: THREE.Mesh; since: number }[];
  /** 下車以後的人站在這裡，由 view.ts 放進場景 */
  readonly people = new THREE.Group();
  private job: Job | null = null;
  private stock = 0;
  private food = false;
  /** 外送箱裡的東西已經被拿走了 */
  taken = false;

  constructor(private readonly place: Place, private readonly layout: Layout) {
    for (const { root } of [this.bike, this.truck]) {
      root.visible = false;
      place.root.add(root);
    }
    const { boxes } = place.walks.delivery;
    this.crates = CRATES.map((id, i) => {
      const mesh = moving(new THREE.Mesh(ownShape(id).geometry(), solid));
      mesh.visible = false;
      mesh.position.set(boxes.x + (i % 2) * 0.02, 0, boxes.z - 0.42 + i * 0.42);
      mesh.rotation.y = HALF + (i - 1) * 0.16;
      place.root.add(mesh);
      return { mesh, since: -1 };
    });
  }

  /** 下車走路的人在哪裡 */
  spots(): Spot[] {
    const { job } = this;
    return job?.who && job.who.person.parent === this.people ? [job.who.at] : [];
  }

  /** 餐點都放進外送箱了 */
  collect(): void {
    this.food = true;
  }
  /** 昨天晚上進的貨：幾箱 */
  bring(boxes: number): void {
    this.stock = Math.min(CRATES.length, boxes);
  }
  /** 新的一天：外送箱又是空的 */
  fresh(): void {
    this.taken = false;
    this.food = false;
  }

  clear(): void {
    if (this.job?.who) this.away(this.job.who);
    this.job = null;
    this.people.removeFromParent();
  }

  private away({ person }: Walker): void {
    person.removeFromParent();
    person.dispose();
  }

  private person(kind: Job['kind']): Person {
    const person = new Person({ face: 'boy', hair: 'boy', body: 'vivi', costume: kind === 'food' ? 'courier' : 'trucker', skin: kind === 'food' ? 'peach' : 'wheat' }, 'shop').walkLike(kind === 'food' ? 'brisk' : 'swagger');
    person.scale.setScalar(SHOP_SCALE);
    return person;
  }

  /** 有車要來或停在路邊 */
  get busy(): boolean {
    return this.job !== null || this.stock > 0 || this.food;
  }

  /** hold：路邊正停著別的車，晚一點再叫 */
  update(time: number, dt: number, hold = false): void {
    if (dt <= 0) return;
    const { place, crates } = this;
    for (const c of crates) {
      if (c.since < 0) continue;
      const age = time - c.since;
      // 過一會兒就搬進去了：縮小不見
      const k = age < 0.25 ? 0.7 + 0.3 * Math.sin((age / 0.25) * HALF) : 1 - Math.min(1, Math.max(0, age - KEEP) / 0.4);
      c.mesh.scale.setScalar(Math.max(0.001, k * 1.25));
      if (k <= 0) [c.since, c.mesh.visible] = [-1, false];
    }
    if (!this.job) {
      if (hold) return;
      const kind = this.stock > 0 ? 'stock' : this.food ? 'food' : null;
      if (!kind) return;
      const body = kind === 'food' ? this.bike : this.truck;
      const ride = place.call(body, kind === 'stock' ? 'truck' : 'scooter');
      this.job = { kind, ride, body, who: null, step: 'coming', t: 0, left: this.stock };
      if (kind === 'food') {
        this.food = false;
        const person = this.person(kind);
        // 人物面向 +z，車頭是 +x
        person.position.set(-0.22, -0.02, 0);
        person.rotation.y = HALF;
        body.root.add(person);
        this.job.who = { person, at: { x: 0, z: 0 }, h: 0, path: [], heading: 0, movedAt: -1 };
      } else this.stock = 0;
    }
    this.step(this.job, time, dt);
  }

  private step(job: Job, time: number, dt: number): void {
    const { ride, kind, body } = job;
    const { walks } = this.place;
    const { delivery } = walks;
    job.t += dt;
    const go = (step: Job['step']): void => void ([job.step, job.t] = [step, 0]);
    const curb = kind === 'food' ? delivery.curb : delivery.truck;
    const way = kind === 'food' ? delivery.to(this.layout.ship as unknown as Spot) : [{ x: delivery.boxes.x + 0.52, z: delivery.boxes.z }];
    const { who } = job;
    switch (job.step) {
      case 'coming':
        who?.person.animate(time, { sitting: true, grip: BARS, mood: 'smile' });
        if (!ride.parked || job.t < 0.4) return;
        if (kind === 'food') this.stand(who!, { x: body.root.position.x + (curb.x - body.root.position.x) * 0.55, z: body.root.position.z + 0.1 });
        else {
          const person = this.person(kind);
          this.stand((job.who = { person, at: curb, h: 0, path: [], heading: -HALF, movedAt: -1 }), curb);
        }
        if (kind === 'stock') this.load(job);
        job.who!.path = kind === 'food' ? [curb, ...way] : [...way];
        return go('out');
      case 'out':
        if (this.walk(who!, time, dt, kind === 'stock' ? { act: 'carry', mood: 'smile' } : { mood: 'happy' })) return;
        return go('take');
      case 'take': {
        // 外送員彎腰把餐點裝進保溫袋；司機把箱子放到地上
        const face = kind === 'food' ? Math.atan2(this.layout.ship.x - who!.at.x, this.layout.ship.y - who!.at.z) : Math.atan2(delivery.boxes.x - who!.at.x, 0.001);
        who!.person.turn(face, dt);
        if (kind === 'stock' && who!.person.bringing && job.t > 0.25) {
          const crate = this.crates[job.left - 1]!;
          who!.person.bring(null);
          job.left--;
          crate.mesh.visible = true;
          crate.since = time;
          crate.mesh.position.y = walks.floor(crate.mesh.position.x, crate.mesh.position.z) + 0.19;
        }
        who!.person.animate(time, { mood: 'smile', act: job.t < 0.9 ? 'work' : 'nod' });
        if (job.t < (kind === 'food' ? 1.5 : 0.8)) return;
        if (kind === 'food') {
          this.taken = true;
          who!.person.bring('hotbag', [{ id: 'own:hotbag', at: [0, 0.68, 0.36] }]);
        }
        who!.path = kind === 'food' ? [...way.slice(0, -1).reverse(), curb, { x: body.root.position.x + (curb.x - body.root.position.x) * 0.55, z: body.root.position.z + 0.1 }] : [curb];
        return go('back');
      }
      case 'back':
        if (this.walk(who!, time, dt, kind === 'food' ? { act: 'carry', mood: 'happy' } : { mood: 'smile' })) return;
        if (kind === 'stock' && job.left > 0) {
          this.load(job);
          who!.path = [...way];
          return go('out');
        }
        return go('aboard');
      case 'aboard':
        // 揮揮手再上車
        if (kind === 'food' && who!.person.bringing) who!.person.bring(null);
        if (job.t < 1.3) {
          who!.person.turn(-HALF, dt);
          who!.person.animate(time, { act: 'wave', mood: 'happy' });
          return;
        }
        if (who && who.person.parent === this.people) {
          if (kind === 'food') {
            who.person.position.set(-0.22, -0.02, 0);
            who.person.rotation.y = HALF;
            body.root.add(who.person);
          } else {
            this.away(who);
            job.who = null;
          }
          ride.leave();
        }
        job.who?.person.animate(time, { sitting: true, grip: BARS, mood: 'smile' });
        if (!ride.gone) return;
        if (job.who) this.away(job.who);
        this.job = null;
    }
  }

  private load(job: Job): void {
    job.who!.person.bring(`crate${job.left}`, [{ id: `own:${CRATES[job.left - 1]!}`, at: [0, 0.68, 0.38], scale: 1.2 }]);
  }

  private stand(who: Walker, at: Spot): void {
    who.at = { x: at.x, z: at.z };
    who.h = this.place.walks.floor(at.x, at.z);
    who.person.position.set(at.x, who.h, at.z);
    who.person.rotation.y = -HALF;
    this.people.add(who.person);
  }

  private walk(who: Walker, time: number, dt: number, pose: Pose): boolean {
    const goal = who.path[0];
    if (!goal) return false;
    const [dx, dz] = [goal.x - who.at.x, goal.z - who.at.z];
    const far = Math.hypot(dx, dz);
    const move = Math.min(far, 2 * dt);
    if (far < 0.02) who.path.shift();
    else {
      who.at.x += (dx / far) * move;
      who.at.z += (dz / far) * move;
      who.heading = Math.atan2(dx, dz);
    }
    const { person, at } = who;
    who.h += (this.place.walks.floor(at.x, at.z) - who.h) * Math.min(1, dt * 10);
    person.position.set(at.x, who.h, at.z);
    person.turn(who.heading, dt);
    person.animate(time, { ...pose, walking: true });
    return true;
  }
}
