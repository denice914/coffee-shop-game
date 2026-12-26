// 送貨車：打烊後進的貨，隔天早上小貨車載到門口卸下來。外送員在 courier.ts。
// 只影響畫面：原料早就算好了。
import * as THREE from 'three';
import { SHOP_SCALE } from '../furniture.ts';
import { ownShape, type OwnId } from './belongings.ts';
import { Person, type Pose } from './people.ts';
import type { Place, Ride } from './place.ts';
import { Shape, solid } from './shape.ts';
import { moving } from './still.ts';
import { vehicle, type Vehicle } from './traffic.ts';

const HALF = Math.PI / 2;
interface Spot {
  x: number;
  z: number;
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

const CRATES = ['crateMilk', 'sackFlour', 'crateFruit'] as const satisfies readonly OwnId[];
/** 箱子在門口放多久才收進去 */
const KEEP = 26;

interface Walker {
  person: Person;
  at: Spot;
  h: number;
  path: Spot[];
  heading: number;
}

interface Job {
  ride: Ride;
  who: Walker | null;
  step: 'coming' | 'out' | 'take' | 'back' | 'aboard';
  t: number;
  left: number;
}

export class Deliveries {
  private readonly truck = van();
  private readonly crates: { mesh: THREE.Mesh; since: number }[];
  /** 下車以後的人站在這裡，由 view.ts 放進場景 */
  readonly people = new THREE.Group();
  private job: Job | null = null;
  private stock = 0;

  constructor(private readonly place: Place) {
    this.truck.root.visible = false;
    place.root.add(this.truck.root);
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

  /** 昨天晚上進的貨：幾箱 */
  bring(boxes: number): void {
    this.stock = Math.min(CRATES.length, boxes);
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

  private person(): Person {
    const person = new Person({ face: 'boy', hair: 'boy', body: 'vivi', costume: 'trucker', skin: 'wheat' }, 'shop').walkLike('swagger');
    person.scale.setScalar(SHOP_SCALE);
    return person;
  }

  /** 有車要來或停在路邊 */
  get busy(): boolean {
    return this.job !== null || this.stock > 0;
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
      if (this.stock === 0) return;
      this.job = { ride: place.call(this.truck, 'truck'), who: null, step: 'coming', t: 0, left: this.stock };
      this.stock = 0;
    }
    this.step(this.job, time, dt);
  }

  private step(job: Job, time: number, dt: number): void {
    const { ride, who } = job;
    const { walks } = this.place;
    const { boxes, truck } = walks.delivery;
    job.t += dt;
    const go = (step: Job['step']): void => void ([job.step, job.t] = [step, 0]);
    const way = [{ x: boxes.x + 0.52, z: boxes.z }];
    switch (job.step) {
      case 'coming':
        if (!ride.parked || job.t < 0.4) return;
        job.who = { person: this.person(), at: truck, h: 0, path: [...way], heading: -HALF };
        this.stand(job.who, truck);
        this.load(job);
        return go('out');
      case 'out':
        if (this.walk(who!, time, dt, { act: 'carry', mood: 'smile' })) return;
        return go('take');
      case 'take':
        // 把箱子放到地上
        who!.person.turn(Math.atan2(boxes.x - who!.at.x, 0.001), dt);
        if (who!.person.bringing && job.t > 0.25) {
          const crate = this.crates[job.left - 1]!;
          who!.person.bring(null);
          job.left--;
          crate.mesh.visible = true;
          crate.since = time;
          crate.mesh.position.y = walks.floor(crate.mesh.position.x, crate.mesh.position.z) + 0.19;
        }
        who!.person.animate(time, { mood: 'smile', act: 'work' });
        if (job.t < 0.8) return;
        who!.path = [truck];
        return go('back');
      case 'back':
        if (this.walk(who!, time, dt, { mood: 'smile' })) return;
        if (job.left === 0) return go('aboard');
        this.load(job);
        who!.path = [...way];
        return go('out');
      case 'aboard':
        // 揮揮手再上車
        if (who) {
          who.person.turn(-HALF, dt);
          who.person.animate(time, { act: 'wave', mood: 'happy' });
          if (job.t < 1.3) return;
          this.away(who);
          job.who = null;
          ride.leave();
        }
        if (ride.gone) this.job = null;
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
