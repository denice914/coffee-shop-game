// 外送員：接到外送單就騎車過來，停在店外右邊的人行道，站在旁邊等餐點；都拿到了就裝進保溫箱騎走。
// 只影響畫面：什麼時候來、要什麼、拿到幾份都由 sim.ts 決定。等多久都不會生氣。
import * as THREE from 'three';
import { SHOP_SCALE } from '../furniture.ts';
import type { Layout } from '../layout.ts';
import { Person, type Pose } from './people.ts';
import type { Place, Ride } from './place.ts';
import { Shape } from './shape.ts';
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

const BARS: Grip = { id: 'bars', left: [0.2, 0.62, 0.27], right: [-0.2, 0.62, 0.27] };
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (k: number): number => k * k * (3 - 2 * k);

/** 機車騎的一小段路：從現在的方向順順地彎到另一個方向；turn 是車子轉的角度，車頭是 +x */
class Bend {
  private readonly points: Spot[] = [];
  readonly length: number;
  constructor(from: Spot, fromTurn: number, to: Spot, toTurn: number) {
    const far = Math.hypot(to.x - from.x, to.z - from.z);
    const reach = far * 0.42;
    const [a, b] = [{ x: from.x + Math.cos(fromTurn) * reach, z: from.z - Math.sin(fromTurn) * reach }, { x: to.x - Math.cos(toTurn) * reach, z: to.z + Math.sin(toTurn) * reach }];
    let length = 0;
    for (let i = 0; i <= 24; i++) {
      const [k, r] = [i / 24, 1 - i / 24];
      const mix = (key: 'x' | 'z') => r ** 3 * from[key] + 3 * r * r * k * a[key] + 3 * r * k * k * b[key] + k ** 3 * to[key];
      const spot = { x: mix('x'), z: mix('z') };
      const last = this.points.at(-1);
      if (last) length += Math.hypot(spot.x - last.x, spot.z - last.z);
      this.points.push(spot);
    }
    this.length = length;
  }
  /** 走到幾成的位置和方向 */
  at(k: number): Spot & { turn: number } {
    const f = Math.min(23.999, Math.max(0, k) * 24);
    const i = Math.floor(f);
    const [p, q] = [this.points[i]!, this.points[i + 1]!];
    return { x: p.x + (q.x - p.x) * (f - i), z: p.z + (q.z - p.z) * (f - i), turn: Math.atan2(-(q.z - p.z), q.x - p.x) };
  }
}

/** none 沒有單、road 還在路上、in 騎上人行道、off 下車、wait 站著等、pack 裝進保溫箱、bye 揮手、mount 上車、turn 掉頭、out 騎到路邊、join 騎上馬路、gone 騎走 */
type Stage = 'none' | 'road' | 'in' | 'off' | 'wait' | 'pack' | 'bye' | 'mount' | 'turn' | 'out' | 'join' | 'gone';
/** 等的時候做的小動作，一個接一個 */
const IDLE: readonly Pose[] = [{ mood: 'smile', sway: true }, { mood: 'smile', act: 'stretch' }, { mood: 'happy', sway: true }, { mood: 'smile', act: 'think' }, { mood: 'happy', act: 'wave' }];
/** 騎在人行道上多快 */
const PACE = 2;

export class Courier {
  private readonly bike = scooter();
  /** 下車以後的人站在這裡，由 view.ts 放進場景 */
  readonly people = new THREE.Group();
  private person: Person | null = null;
  private ride: Ride | null = null;
  private stage: Stage = 'none';
  private t = 0;
  private bend: Bend | null = null;
  private went = 0;
  private slip: (Spot & { turn: number }) | null = null;
  private readonly at: Spot = { x: 0, z: 0 };
  private h = 0;
  private path: Spot[] = [];
  /** 現在這一張單；null 是沒有單，可以走了 */
  private order: string | null = null;
  /** 這一趟是為了哪一張單、拿齊了沒 */
  private serving: string | null = null;
  private full = false;
  private cheered = -9;

  constructor(private readonly place: Place, private readonly layout: Layout) {
    this.bike.root.visible = false;
    moving(this.bike.root);
    place.root.add(this.bike.root);
  }

  /** 車子正在路上來去，其他車先等一下 */
  get busy(): boolean {
    return this.stage === 'road' || this.stage === 'in' || this.stage === 'join' || this.stage === 'gone' || (this.stage === 'none' && this.order !== null);
  }
  /** 站在店外等餐點 */
  get waiting(): boolean {
    return this.stage === 'wait' || this.stage === 'off';
  }
  spots(): Spot[] {
    return this.person?.parent === this.people ? [this.at] : [];
  }

  /** 現在有哪一張單；full 是上一張拿齊了，不是打烊了 */
  want(order: string | null, full: boolean): void {
    if (order === this.order) return;
    if (order === null) this.full = full;
    this.order = order;
  }

  /** 餐點交到手上：手在哪裡 */
  take(time: number): [number, number, number] | null {
    this.cheered = time;
    return this.person?.parent === this.people ? this.person.palm() : null;
  }

  clear(): void {
    this.dismiss();
    this.ride = null;
    this.stage = 'none';
    this.bike.root.visible = false;
    this.people.removeFromParent();
  }

  private dismiss(): void {
    this.person?.removeFromParent();
    this.person?.dispose();
    this.person = null;
  }

  /** 坐在車上：人物面向 +z，車頭是 +x */
  private seat(): void {
    this.person!.position.set(-0.22, -0.02, 0);
    this.person!.rotation.set(0, HALF, 0);
    this.bike.root.add(this.person!);
  }

  private go(stage: Stage): void {
    this.stage = stage;
    this.t = 0;
  }

  private drive(to: Spot, turn: number): void {
    const { position, rotation } = this.bike.root;
    this.bend = new Bend(position, rotation.y, to, turn);
    this.went = 0;
  }

  /** 沿著 bend 騎一段；last 是最後要不要慢慢停下來 */
  private roll(dt: number, stop: boolean): boolean {
    const { bend, bike } = this;
    const left = bend!.length - this.went;
    const speed = Math.min(PACE, 0.5 + this.went * 2.2, stop ? 0.12 + left * 1.8 : PACE);
    this.went = Math.min(bend!.length, this.went + speed * dt);
    const { x, z, turn } = bend!.at(this.went / bend!.length);
    const { root } = bike;
    root.position.x = x;
    root.position.z = z;
    root.position.y += (this.place.walks.floor(x, z) - 0.02 - root.position.y) * Math.min(1, dt * 9);
    const lean = wrap(turn - root.rotation.y);
    root.rotation.y += lean * Math.min(1, dt * 12);
    root.rotation.x = Math.max(-0.16, Math.min(0.16, -lean * 0.5));
    for (const wheel of bike.axles) wheel.rotation.z -= (speed * dt) / bike.radius;
    return this.went < bend!.length - 0.005;
  }

  /** hold：路邊正停著別的車，晚一點再來、再走 */
  update(time: number, dt: number, hold: boolean): void {
    if (dt <= 0) return;
    const { bike, layout, place } = this;
    const { delivery } = place.walks;
    const park = { x: layout.ship.x, z: layout.ship.y };
    /** 站著等的地方：車頭前面、靠店這邊 */
    const post = { x: layout.width + 0.62, z: layout.hand.y + 0.03 };
    const side = { x: park.x + 0.1, z: park.z + 0.52 };
    this.t += dt;
    const { t, person } = this;
    const riding = (): void => person!.animate(time, { sitting: true, grip: BARS, mood: 'smile' });
    switch (this.stage) {
      case 'none':
        if (!this.order || hold) return;
        this.serving = this.order;
        this.full = false;
        this.person = new Person({ face: 'boy', hair: 'boy', body: 'vivi', costume: 'courier', skin: 'peach' }, 'shop').walkLike('brisk');
        this.person.scale.setScalar(SHOP_SCALE);
        bike.root.rotation.set(0, 0, 0);
        this.ride = place.call(bike, 'scooter');
        this.seat();
        return this.go('road');
      case 'road':
        riding();
        if (!this.ride!.parked) return;
        // 從馬路騎上人行道，不擋到後面的車
        this.ride!.release();
        this.drive(park, Math.PI);
        return this.go('in');
      case 'in':
        riding();
        if (this.roll(dt, true)) return;
        bike.root.rotation.x = 0;
        return this.go('off');
      case 'off':
        if (person!.parent !== this.people) {
          riding();
          if (t < 0.35) return;
          Object.assign(this.at, side);
          this.h = place.walks.floor(side.x, side.z);
          person!.position.set(side.x, this.h, side.z);
          person!.rotation.y = 0;
          this.people.add(person!);
          this.path = [{ x: post.x + 0.1, z: side.z + 0.05 }, post];
        }
        if (this.walk(time, dt, { mood: 'happy' })) return;
        return this.go('wait');
      case 'wait': {
        person!.turn(-HALF, dt);
        const glad = time - this.cheered;
        const idle = IDLE[Math.floor(t / 3.4) % IDLE.length]!;
        person!.animate(time, glad < 1.1 ? { mood: 'happy', act: 'nod' } : t < 1.6 ? { mood: 'happy', act: 'wave' } : idle);
        if (this.order === this.serving || glad < 1.1) return;
        if (this.full) person!.bring('hotbag', [{ id: 'own:hotbag', at: [0, 0.68, 0.36] }]);
        this.path = [{ x: post.x + 0.1, z: side.z + 0.05 }, { x: park.x + 0.62, z: side.z + 0.05 }];
        return this.go('pack');
      }
      case 'pack':
        // 走到車尾，把保溫袋放進箱子
        if (this.path.length > 0) {
          this.walk(time, dt, this.full ? { act: 'carry', mood: 'happy' } : { mood: 'smile' });
          this.t = 0;
          return;
        }
        person!.turn(Math.PI, dt);
        person!.animate(time, { act: 'work', mood: 'smile' });
        if (t < 0.7) return;
        person!.bring(null);
        return this.go('bye');
      case 'bye':
        person!.turn(-HALF * 0.8, dt);
        person!.animate(time, { act: this.full ? 'wave' : 'bow', mood: 'happy' });
        if (t < 1.4) return;
        this.path = [side];
        return this.go('mount');
      case 'mount':
        if (this.walk(time, dt, { mood: 'happy' })) return;
        this.seat();
        return this.go('turn');
      case 'turn': {
        // 坐著把車頭轉向馬路
        riding();
        const k = smooth(Math.min(1, t / 1.1));
        bike.root.rotation.y = Math.PI * (1 - k);
        for (const wheel of bike.axles) wheel.rotation.z -= (dt * 0.5) / bike.radius;
        if (k < 1) return;
        this.drive(delivery.curb, 0);
        return this.go('out');
      }
      case 'out':
        riding();
        if (this.roll(dt, true)) return;
        // 等馬路上沒有車再騎出去
        if (hold || !place.clear()) return;
        this.drive(delivery.lane, delivery.lane.turn);
        return this.go('join');
      case 'join': {
        riding();
        if (this.roll(dt, false)) return;
        const { position, rotation } = bike.root;
        this.slip = { x: position.x, z: position.z, turn: rotation.y };
        rotation.x = 0;
        this.ride = place.call(bike, 'scooter', { away: true });
        return this.go('gone');
      }
      case 'gone': {
        riding();
        const { position, rotation } = bike.root;
        if (this.slip && t < 0.8) {
          const k = 1 - smooth(t / 0.8);
          position.x += (this.slip.x - position.x) * k;
          rotation.y += wrap(this.slip.turn - rotation.y) * k;
        }
        if (!this.ride!.gone) return;
        bike.root.visible = false;
        this.dismiss();
        this.ride = null;
        return this.go('none');
      }
    }
  }

  private walk(time: number, dt: number, pose: Pose): boolean {
    const goal = this.path[0];
    if (!goal) return false;
    const { at } = this;
    const person = this.person!;
    const [dx, dz] = [goal.x - at.x, goal.z - at.z];
    const far = Math.hypot(dx, dz);
    if (far < 0.02) this.path.shift();
    else {
      const move = Math.min(far, 1.7 * dt);
      at.x += (dx / far) * move;
      at.z += (dz / far) * move;
      person.turn(Math.atan2(dx, dz), dt);
    }
    this.h += (this.place.walks.floor(at.x, at.z) - this.h) * Math.min(1, dt * 10);
    person.position.set(at.x, this.h, at.z);
    person.animate(time, { ...pose, walking: true });
    return true;
  }
}
