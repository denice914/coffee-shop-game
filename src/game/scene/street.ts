// 店外走路的人：散步的、遛狗的、趕上班的、停下來看櫥窗的，還有離開店裡慢慢走遠的客人。
// 只影響畫面。人數有上限，手機跑不動時自動變少；鏡頭外的人不畫也不算動作。
import * as THREE from 'three';
import { dayInfo } from '../calendar.ts';
import { EYE_HEIGHT, SHOP_SCALE } from '../furniture.ts';
import type { GaitId } from '../gaits.ts';
import type { Look } from '../outfits.ts';
import type { PairId } from '../pairs.ts';
import type { AnyPetId } from '../pets.ts';
import type { AnticId } from './antics.ts';
import type { BagId, Kit } from './belongings.ts';
import { Person, type Act, type Mood, type Pose, type Sight } from './people.ts';
import { Pet } from './pets.ts';
import type { Step, Walks } from './place.ts';
import { Shape, solid } from './shape.ts';
import type { Grip } from './toolbelt.ts';

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
const between = (a: number, b: number): number => a + Math.random() * (b - a);
interface Spot {
  x: number;
  z: number;
}
const far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);

/** 倒著走：斑馬線標在「從哪一點開始過」，所以要移到另一頭 */
export function reversed(route: readonly Step[]): Step[] {
  const back: Step[] = route.map(({ x, z, stop }) => ({ x, z, ...(stop && { stop }) })).reverse();
  route.forEach(({ cross }, i) => {
    if (cross) back[route.length - 2 - i]!.cross = cross;
  });
  return back;
}

/** 大家都靠右邊走 */
const RIGHT = 0.2;
export function keepRight(route: readonly Step[], by = RIGHT): Step[] {
  return route.map((step, i) => {
    const [a, b] = [route[i - 1] ?? step, route[i + 1] ?? step];
    const [into, out] = [unit(a, step), unit(step, b)];
    // 轉角的地方兩邊都靠右
    const [nx, nz] = [-(into.z || out.z) - (into.z && out.z ? out.z - into.z : 0) / 2, (into.x || out.x) + (into.x && out.x ? out.x - into.x : 0) / 2];
    return { ...step, x: step.x + nx * by, z: step.z + nz * by };
  });
}
function unit(a: Spot, b: Spot): Spot {
  const d = far(a, b);
  return d < 1e-4 ? { x: 0, z: 0 } : { x: (b.x - a.x) / d, z: (b.z - a.z) / d };
}

/** 沿著路每隔一小段看一次 */
function* along(route: readonly Spot[], gap = 0.8): Generator<{ i: number; at: Spot }> {
  for (let i = 0; i + 1 < route.length; i++) {
    const [a, b] = [route[i]!, route[i + 1]!];
    const n = Math.max(1, Math.round(far(a, b) / gap));
    for (let k = 0; k < n; k++) yield { i, at: { x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n } };
  }
}
/** 接下來的路有沒有哪一段看得到 */
function passes(from: Spot, steps: readonly Spot[], seen: (at: Spot) => boolean): boolean {
  for (const { at } of along([from, ...steps], 1.2)) if (seen(at)) return true;
  return false;
}
/** 看不到的那一大段不用真的走：從快要進畫面的地方開始 */
function nearing(route: Step[], seen: (at: Spot) => boolean): Step[] {
  const before: { i: number; at: Spot }[] = [];
  for (const spot of along(route)) {
    if (seen(spot.at)) {
      const start = before.at(-2) ?? before[0];
      // 正在過馬路的那一段要從頭走
      if (!start || route[start.i]!.cross) return start ? route.slice(start.i) : route;
      return [{ ...start.at }, ...route.slice(start.i + 1)];
    }
    before.push(spot);
  }
  return route;
}

// ---------- 手上拿的 ----------

export const GRIPS = {
  umbrella: { id: 'umbrella', right: [-0.2, 0.74, 0.16], things: [{ id: 'own:umbrella', at: [-0.2, 0.76, 0.16], rot: [0, 0, -0.2], scale: 1.15 }] },
  dome: { id: 'dome', right: [-0.2, 0.74, 0.16], things: [{ id: 'own:dome', at: [-0.2, 0.74, 0.16], rot: [0, 0.4, -0.2], scale: 1.15 }] },
  frog: { id: 'frog', right: [-0.2, 0.74, 0.16], things: [{ id: 'own:frog', at: [-0.2, 0.74, 0.16], rot: [0, 0, -0.2], scale: 1.1 }] },
  phone: { id: 'phone', left: [0.05, 0.7, 0.25], right: [-0.05, 0.7, 0.25], things: [{ id: 'own:phone', at: [0, 0.74, 0.26], rot: [1.0, 0, 0], scale: 1.1 }] },
  togo: { id: 'togo', right: [-0.13, 0.7, 0.22], things: [{ id: 'own:togo', at: [-0.13, 0.73, 0.24], scale: 1.15 }] },
  cone: { id: 'cone', right: [-0.1, 0.74, 0.22], things: [{ id: 'cone', at: [-0.1, 0.76, 0.24] }, { id: 'scoopPink', at: [-0.1, 0.86, 0.24] }] },
  leash: { id: 'leash', right: [-0.14, 0.64, 0.2] },
  leashRain: { id: 'leashRain', left: [0.14, 0.64, 0.2], right: [-0.2, 0.74, 0.16], things: [{ id: 'own:umbrella', at: [-0.2, 0.76, 0.16], rot: [0, 0, -0.2], scale: 1.15 }] },
  /** 牽小孩 */
  hold: { id: 'hold', left: [0.25, 0.56, 0.02] },
  held: { id: 'held', right: [-0.24, 0.86, 0.02] },
} as const satisfies Record<string, Grip>;

// ---------- 牽繩：兩點之間垂下來一點 ----------

let cord: THREE.BufferGeometry | null = null;
class Leash extends THREE.Mesh {
  constructor() {
    // 從 (0,0,0) 到 (0,0,1)，中間往下垂 1；實際的長度和垂多少用縮放調
    if (!cord) {
      const at: number[] = [];
      const index: number[] = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const y = -4 * t * (1 - t);
        // 四個角圍成一條連續的繩子
        for (const [x, up] of [[-1, 0], [0, 1], [1, 0], [0, -1]] as const) at.push(x * 0.014, y + up * 0.055, t);
        if (i < 10) for (let k = 0; k < 4; k++) {
          const [a, b] = [i * 4 + k, i * 4 + ((k + 1) % 4)];
          index.push(a, b, b + 4, a, b + 4, a + 4);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(at), 3));
      g.setIndex(new THREE.BufferAttribute(Uint16Array.from(index), 1));
      g.computeVertexNormals();
      cord = new Shape().add(g, '#e8455f').geometry();
    }
    super(cord, solid);
  }
  span(a: THREE.Vector3, b: THREE.Vector3): void {
    const flat = Math.hypot(b.x - a.x, b.z - a.z) || 0.01;
    this.position.copy(a);
    this.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0);
    // 斜斜往下：直接用切變，比算角度簡單
    this.scale.set(1, Math.max(0.05, 0.42 - flat * 0.3), flat);
    this.updateMatrix();
    this.matrix.elements[9] = b.y - a.y;
    this.matrixWorldNeedsUpdate = true;
  }
}

// ---------- 走在街上的一組人 ----------

/** 跟著帶頭的人走的：同伴、小孩、寵物 */
interface Follower extends Spot {
  person: Person | null;
  pet: Pet | null;
  /** 站在帶頭的人的左邊多遠、後面多遠（負的是走在前面） */
  left: number;
  back: number;
  h: number;
  heading: number;
  movedAt: number;
  size: number;
  grip: Grip | null;
  mood: Mood;
}

const wearOf = ({ costume, body, hat }: Look): string => costume ?? `${body}|${hat}`;

interface Group extends Spot {
  key: string;
  /** 穿什麼：街上不要有兩個人一樣 */
  wear: string;
  person: Person;
  steps: Step[];
  speed: number;
  /** 現在走多快；等紅燈、讓路時會慢下來 */
  pace: number;
  h: number;
  heading: number;
  movedAt: number;
  /** 往旁邊讓開多少 */
  aside: number;
  /** 停下來做什麼、還要多久 */
  pause: { left: number; what: NonNullable<Step['stop']> | 'wait' | 'greet'; look: Sight | null } | null;
  grip: Grip | null;
  bag: BagId | null;
  mood: Mood;
  followers: Follower[];
  leash: Leash | null;
  /** 正在過馬路 */
  crossing: boolean;
  /** 從店裡出來的；離開畫面就可以收掉 */
  guest: boolean;
  hidden: number;
  /** 走到底了，正在縮小消失 */
  fade: number;
  deed: { id: AnticId; from: number } | null;
  /** 搭車來的客人：走到門口等著進去；等太久就走 on 這條路離開 */
  visit: { gait: GaitId; kit: Kit | null; on: Step[]; waited: number } | null;
  /** 走到底了有別的事要做（牽腳踏車）；回傳 false 就是沒有 */
  done: ((person: Person) => boolean) | null;
}

export interface Visit {
  gait: GaitId;
  kit: Kit | null;
  done?: (person: Person) => boolean;
}

/** 誰走在街上由 view.ts 決定長相；seed 不一樣就是不同的人 */
export interface Cast {
  look(seed: number, pair: PairId | null): { lead: Look; mate: Look; size: number; gait: GaitId; mateGait: GaitId };
  /** 新的人可不可以現在做（今天的衣服都準備好了） */
  ready(): boolean;
  /** 店外正在演奏 */
  band(): Spot | null;
  emote(at: { x: number; y: number }, height: number, icon: string): void;
}

export interface Weathered {
  rain: boolean;
  night: boolean;
  /** 0 很順、1 有點吃力、2 跑不動 */
  strain: 0 | 1 | 2;
}

const DOGS: readonly AnyPetId[] = ['corgi', 'dachshund', 'poodle', 'frenchie', 'shiba', 'husky'];
const EYE = EYE_HEIGHT;
/** 一組人裡最多幾組是客人走出來的 */
const MOST_GUESTS = 3;
/** 搭車來的人在門口最多等幾秒；離門口多近才算到了 */
const PATIENCE = 24;
const AT_DOOR = 5.5;

export class Street {
  readonly root = new THREE.Group();
  private groups: Group[] = [];
  private walks: Walks | null = null;
  private place = '';
  private next = 0;
  private made = 0;
  /** 剛換地方、剛開遊戲：街上本來就有人，可以從半路開始走 */
  private fresh = 3;
  private turn = false;
  private readonly spot = new THREE.Vector3();

  constructor(private readonly cast: Cast) {}

  /** 換地點、擴建：路都變了，大家重來 */
  setWalks(walks: Walks, place: string): void {
    this.walks = walks;
    if (place === this.place) return;
    this.place = place;
    this.clear();
  }

  clear(): void {
    for (const g of [...this.groups]) this.drop(g);
    this.fresh = 3;
  }

  private strained = false;
  /** 還接不接得下從店裡走出來的客人 */
  get hasRoom(): boolean {
    return this.walks !== null && this.groups.filter((g) => g.guest).length < (this.strained ? 1 : MOST_GUESTS);
  }

  get count(): number {
    return this.groups.reduce((sum, g) => sum + 1 + g.followers.length, 0);
  }

  /** 街上所有人和狗在哪裡：鴿子要躲開、車子要讓 */
  *spots(): Generator<Spot> {
    for (const g of this.groups) {
      yield g;
      yield* g.followers;
    }
  }

  /** 客人走出店門：接手原本的人物，沿著街走遠（先問 hasRoom） */
  adopt(person: Person, trail: readonly Spot[], { mate, pet, bag, mood, speed, grip = null, back, done = null }: { back?: Step[]; done?: Group['done']; mate?: Person | undefined; pet?: Pet | undefined; bag: BagId | null; mood: Mood; speed: number; grip?: Grip | null }): void {
    const walks = this.walks!;
    const seen = this.groups.some((g) => g.guest && far(g, person.position) < 3 && g.steps.length > 0);
    const route = seen ? pick(walks.out.slice(1)) : Math.random() < 0.6 ? walks.out[0]! : pick(walks.out);
    const at = { x: person.position.x, z: person.position.z };
    const g = this.add(person, { ...at, steps: [...trail.map(({ x, z }) => ({ x, z })), ...(back ?? keepRight(route))], speed, bag, mood, guest: true });
    g.done = done;
    g.h = person.position.y;
    g.grip = grip;
    const follow = (who: Partial<Follower>, from: THREE.Vector3, size: number): void => {
      g.followers.push({ person: null, pet: null, left: 0.46, back: 0.3, x: from.x, z: from.z, h: from.y, heading: g.heading, movedAt: -1, size, grip: null, mood, ...who });
    };
    if (mate) follow({ person: mate }, mate.position, mate.scale.x / SHOP_SCALE);
    if (pet) follow({ pet, left: mate ? -0.2 : 0.4, back: 0.7 }, pet.position, 1);
    for (const o of [mate, pet]) if (o) this.root.add(o);
  }

  // ---------- 搭車來的客人 ----------

  /** 有人搭車來，還沒進門 */
  get expecting(): boolean {
    return this.groups.some((g) => g.visit);
  }
  /** 下車的客人：走 to 這條路到門口；on 是沒進門的話往哪裡走（沒給就往街上） */
  welcome(person: Person, to: readonly Step[], on: Step[] | null, { gait, kit, done }: Visit): void {
    const g = this.stroll(person, to, 1.95);
    g.bag = kit?.bag ?? null;
    g.visit = { gait, kit, on: on ?? [...this.walks!.out[1]!], waited: 0 };
    g.done = done ?? null;
  }
  /** 一般的路人，從人物現在的位置開始走 */
  stroll(person: Person, steps: readonly Step[], speed = 1.5): Group {
    const g = this.add(person, { x: person.position.x, z: person.position.z, steps: steps.map((s) => ({ ...s })), speed, bag: null, mood: 'happy', guest: false });
    g.h = person.position.y;
    return g;
  }
  /** 規則裡來了一位客人：門口有搭車來的就是這個人；steps 是還要走的路 */
  claim(): { person: Person; gait: GaitId; kit: Kit | null; steps: Spot[] } | null {
    const g = this.groups.find(({ visit }) => visit);
    if (!g?.visit || this.root.visible === false) return null;
    const rest = this.walks!.into[0]!.slice(-2);
    let long = 0;
    let at: Spot = g;
    for (const s of [...g.steps, ...rest]) {
      long += far(at, s);
      at = s;
    }
    if (long > AT_DOOR) return null;
    this.groups.splice(this.groups.indexOf(g), 1);
    g.person.visible = true;
    const { gait, kit } = g.visit;
    return { person: g.person, gait, kit, steps: [...g.steps, ...rest].map(({ x, z }) => ({ x, z })) };
  }

  private add(person: Person, { x, z, steps, speed, bag, mood, guest }: { x: number; z: number; steps: Step[]; speed: number; bag: BagId | null; mood: Mood; guest: boolean }): Group {
    const g: Group = { key: `${this.made++}`, wear: '', person, x, z, steps, speed, pace: speed, h: this.walks!.floor(x, z), heading: person.rotation.y, movedAt: -1, aside: 0, pause: null, grip: null, bag, mood, followers: [], leash: null, crossing: false, guest, hidden: 0, fade: 1, deed: null, visit: null, done: null };
    this.root.add(person);
    this.groups.push(g);
    return g;
  }

  private drop(g: Group): void {
    this.groups.splice(this.groups.indexOf(g), 1);
    for (const p of [g, ...g.followers]) {
      p.person?.removeFromParent();
      p.person?.dispose();
      if ('pet' in p) p.pet?.removeFromParent();
    }
    g.leash?.removeFromParent();
  }

  // ---------- 新的路人 ----------

  private spawn(day: number, { rain, strain }: Weathered, seen: (at: Spot) => boolean): boolean {
    const { walks, cast } = this;
    const seed = 5000 + (this.made % 900);
    // 跑不動的時候只來一個人的
    const roll = strain ? pick([0.3, 0.9]) : Math.random();
    const busy = (id: string) => this.groups.some((g) => g.key.startsWith(id));
    const kind = roll < 0.24 && !busy('dog') && !rain ? 'dog' : roll < 0.42 ? 'office' : roll < 0.6 ? 'pair' : roll < 0.72 && !rain && !busy('jog') ? 'jog' : 'stroll';
    const pair: PairId | null = kind === 'pair' ? pick(['couple', 'family', 'family', 'school'] as const) : null;
    const onLoop = kind === 'dog' || kind === 'jog';
    const from = onLoop ? walks!.loop : pick(walks!.routes);
    let steps: Step[] = Math.random() < 0.5 ? [...from] : reversed(from);
    if (onLoop) {
      // 繞一圈：從看不到的角落開始
      const start = steps.findIndex((s) => !seen(s));
      if (start < 0) return false;
      steps = [...steps.slice(start), ...steps.slice(0, start), steps[start]!];
    }
    steps = keepRight(steps);
    if (this.fresh > 0) {
      // 一開場街上就有人：從路上隨便一段開始
      const skip = Math.floor(Math.random() * (steps.length - 1));
      const [a, b] = [steps[skip]!, steps[skip + 1]!];
      const t = a.cross ? 1 : Math.random();
      steps = [{ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }, ...steps.slice(skip + 1)];
    } else if (seen(steps[0]!)) return false;
    else steps = nearing(steps, seen);
    const [start, ...rest] = steps;
    // 開場時不要兩個人疊在一起
    if (this.groups.some((g) => far(g, start!) < 1.4)) return false;
    // 街上不要同時有兩個穿一樣的人
    let cut = cast.look(seed, pair);
    for (let i = 1; i < 8 && this.groups.some((g) => g.wear === wearOf(cut.lead)); i++) cut = cast.look(seed + i * 131, pair);
    const { lead, mate, size, gait, mateGait } = cut;
    const person = new Person(lead, 'shop').walkLike(kind === 'jog' ? 'jog' : kind === 'office' ? 'brisk' : gait);
    person.scale.setScalar(SHOP_SCALE);
    const slow = lead.costume === 'grandpa' || lead.costume === 'grandma' || lead.costume === 'mom';
    const g = this.add(person, { x: start!.x, z: start!.z, steps: rest, speed: kind === 'jog' ? 2.7 : kind === 'office' ? 2.1 : slow ? 0.85 : pair === 'family' ? 1.05 : between(1.15, 1.5), bag: null, mood: pick(['smile', 'calm', 'happy', 'smile'] as const), guest: false });
    g.key = `${kind}${g.key}`;
    g.wear = wearOf(lead);
    if (rest[0]) g.heading = Math.atan2(rest[0].x - g.x, rest[0].z - g.z);
    person.rotation.y = g.heading;
    const cold = dayInfo(day).weather === 'snow';
    const free = lead.costume !== 'mom' && lead.costume !== 'grandpa';
    if (kind === 'office') g.bag = 'briefcase';
    else if (kind === 'stroll' && free && Math.random() < 0.45) g.bag = pick(['tote', 'basket', 'shopping', 'bucket', 'duffel'] as const);
    if (rain && free) [g.grip, g.bag] = [GRIPS[pick(['umbrella', 'dome'] as const)], null];
    else if (!g.bag && free && kind === 'stroll') g.grip = Math.random() < 0.7 ? GRIPS[pick(cold ? (['phone', 'togo'] as const) : (['phone', 'togo', 'cone'] as const))] : null;
    if (pair) {
      const child = pair === 'family';
      const other = new Person(mate, 'shop').walkLike(mateGait);
      other.scale.setScalar(SHOP_SCALE * size);
      this.root.add(other);
      if (child && !rain) g.grip = GRIPS.hold;
      g.followers.push({ person: other, pet: null, left: child ? 0.5 : 0.52, back: child ? 0 : 0.12, x: g.x, z: g.z, h: g.h, heading: g.heading, movedAt: -1, size, grip: rain ? GRIPS[child ? 'frog' : 'dome'] : child ? GRIPS.held : null, mood: 'happy' });
    }
    if (kind === 'dog') {
      const pet = new Pet(pick(DOGS));
      pet.scale.setScalar(0.9 * SHOP_SCALE);
      g.grip = GRIPS.leash;
      g.leash = new Leash();
      g.leash.matrixAutoUpdate = false;
      this.root.add(pet, g.leash);
      g.followers.push({ person: null, pet, left: -0.24, back: -0.85, x: g.x, z: g.z, h: g.h, heading: g.heading, movedAt: -1, size: 1, grip: null, mood: 'happy' });
    }
    return true;
  }

  // ---------- 每一格 ----------

  /** seen：地上這一點現在看得到嗎（鏡頭裡） */
  update(day: number, how: Weathered, playing: number, time: number, dt: number, seen: (at: Spot) => boolean): void {
    if (!this.walks || dt <= 0) return;
    this.fresh -= dt;
    this.next -= dt;
    this.strained = how.strain > 0;
    this.turn = !this.turn;
    // 算的是街上一共幾個人：剛走出店門的客人和玩水的人多，路人就少一點
    const most = how.strain === 2 ? 1 : how.strain === 1 ? 2 : how.night ? 2 : how.rain ? 3 : 5;
    const now = this.groups.reduce((sum, g) => sum + 1 + g.followers.filter((f) => f.person).length, 0) + playing;
    // 一開場就要有人，衣服來不及先做好也沒關係；之後都等今天的衣服準備好
    if (now < most && this.next <= 0 && (this.fresh > 0 || this.cast.ready())) {
      const start = this.fresh > 0;
      this.next = this.spawn(day, how, seen) ? (start ? 0.3 : between(1.6, 4)) : 0.25;
    }
    for (const g of [...this.groups]) this.step(g, how, time, dt, seen);
  }

  private step(g: Group, how: Weathered, time: number, dt: number, seen: (at: Spot) => boolean): void {
    const { cast, walks } = this;
    const visible = seen(g) || g.followers.some(seen);
    g.hidden = visible ? 0 : g.hidden + dt;
    // 離開畫面、之後也不會再經過的就收掉
    if (!g.visit && !g.done && g.hidden > (how.strain ? 0.5 : 2) && (how.strain || !passes(g, g.steps, seen))) return this.drop(g);
    let walking = false;
    const goal = g.steps[0];
    if (g.pause) {
      g.pause.left -= dt;
      if (g.pause.what === 'wait') {
        // 等紅燈
        if (walks!.mayCross(g.steps[0]!.cross ?? 'right', 99)) g.pause = null;
      }
      if (g.pause && g.pause.left <= 0) g.pause = null;
    } else if (!goal && g.visit) {
      // 在門外等著進去：看看店裡
      g.visit.waited += dt;
      if (g.visit.waited > PATIENCE) {
        g.steps = g.visit.on;
        g.visit = null;
      }
    } else if (!goal && g.done) {
      if (g.done(g.person)) return void this.groups.splice(this.groups.indexOf(g), 1);
      g.done = null;
    } else if (!goal) {
      g.fade -= dt * 3;
      if (g.fade <= 0) return this.drop(g);
    } else {
      const left = far(g, goal);
      const pace = this.paceOf(g) * (g.crossing ? 1.2 : 1);
      g.pace += (pace - g.pace) * Math.min(1, dt * 6);
      const move = Math.min(left, g.pace * dt);
      if (left > 1e-4 && move > 0) {
        const { x, z } = unit(g, goal);
        g.x += x * move;
        g.z += z * move;
        g.heading = Math.atan2(x, z);
        if (g.pace > 0.15) g.movedAt = time;
      }
      if (left - move < 0.03) this.arrive(g, goal, how, time);
    }
    walking = time - g.movedAt < 0.08;
    this.pose(g, walking, how, time, dt, visible);
    for (const f of g.followers) this.follow(g, f, walking, time, dt, visible);
    if (g.leash) this.pull(g, visible);
    if (!walking && visible && g.pause?.what === 'window' && Math.random() < dt * 0.35) cast.emote({ x: g.x, y: g.z }, 1.75, pick(['😋', '🍰', '☕', '✨']));
  }

  /** 走到一個點：要不要停下來、過馬路 */
  private arrive(g: Group, step: Step, how: Weathered, time: number): void {
    const band = this.cast.band();
    g.crossing = false;
    if (step.stop && !step.cross && !how.rain && !(g.key.startsWith('jog') || g.key.startsWith('office'))) {
      const look: Sight | null = step.stop === 'window' ? (band && Math.random() < 0.7 ? { x: band.x, y: EYE, z: band.z } : { x: step.x - 3, y: 0.9, z: step.z - 2.4 }) : null;
      if (step.stop !== 'sniff' || g.leash) {
        g.pause = { left: step.stop === 'sniff' ? between(2.6, 4.2) : between(3, 6), what: step.stop, look };
        if (step.stop === 'cart') g.grip = GRIPS.cone;
        if (step.stop === 'sniff') g.deed = { id: 'sniff', from: time };
      }
    }
    if (step.cross) {
      const next = g.steps[1];
      const seconds = next ? far(step, next) / (g.speed * 1.2) : 3;
      if (!this.walks!.mayCross(step.cross, seconds)) {
        g.pause = { left: 0.4, what: 'wait', look: null };
        return;
      }
      g.crossing = true;
    }
    g.steps.shift();
  }

  /** 前面有人就慢一點；對面有人走來，兩邊各讓一點 */
  private paceOf(g: Group): number {
    let pace = g.speed;
    let aside = 0;
    const [sin, cos] = [Math.sin(g.heading), Math.cos(g.heading)];
    for (const o of this.groups) {
      if (o === g) continue;
      const [dx, dz] = [o.x - g.x, o.z - g.z];
      const ahead = dx * sin + dz * cos;
      const side = Math.abs(dx * cos - dz * sin);
      if (ahead < 0 || ahead > 1.6 || side > 0.42) continue;
      const same = Math.sin(o.heading) * sin + Math.cos(o.heading) * cos;
      // 停下來的人要繞過去，走得慢的人跟在後面
      if (o.pause || !o.steps.length || same < 0.3) aside = 0.34;
      else if (o.speed > g.speed * 0.8) pace = Math.min(pace, o.pace * (ahead < 0.9 ? 0.8 : 1));
      else aside = -0.4;
    }
    g.aside += (aside - g.aside) * 0.06;
    return pace;
  }

  private pose(g: Group, walking: boolean, how: Weathered, time: number, dt: number, visible: boolean): void {
    const { person, pause } = g;
    const floor = this.walks!.floor(g.x, g.z);
    g.h += (floor - g.h) * Math.min(1, dt * 10);
    // 往自己的右邊讓開
    const [rx, rz] = [-Math.cos(g.heading), Math.sin(g.heading)];
    person.position.set(g.x + rx * g.aside, g.h, g.z + rz * g.aside);
    const look = pause?.look ?? (g.visit && !g.steps.length ? { x: 0.6, y: EYE, z: 9.7 } : null);
    person.turn(look && !walking ? Math.atan2(look.x - g.x, look.z - g.z) : g.heading, dt);
    person.visible = visible;
    person.scale.setScalar(SHOP_SCALE * Math.max(0.01, g.fade));
    if (!visible) return;
    person.sling(g.bag);
    if (!this.mine(g.key)) return;
    const waiting = pause?.what === 'wait';
    const act: Act | undefined = person.bringing ? 'carry' : pause?.what === 'window' && Math.sin(time * 0.7 + g.speed * 9) > 0.4 ? 'nod' : undefined;
    const pose: Pose = { walking, mood: pause?.what === 'window' ? 'wow' : waiting ? 'calm' : how.rain ? 'calm' : g.mood, act, look: look ?? null, grip: g.grip, headTurn: waiting ? Math.sin(time * 1.3) * 0.75 : 0, talk: !walking && g.followers.some((f) => f.person) && Math.sin(time * 1.1) > 0 };
    person.animate(time, pose);
  }

  /** 街上的人很小，兩格動一次就夠順 */
  private mine(key: string): boolean {
    return (Number(key.replace(/\D/g, '')) % 2 === 0) === this.turn;
  }

  private follow(g: Group, f: Follower, leading: boolean, time: number, dt: number, visible: boolean): void {
    const [sin, cos] = [Math.sin(g.heading), Math.cos(g.heading)];
    // 等紅燈或停下來時，狗狗會走到前面聞一聞
    const back = f.pet && !leading && f.back < 0 ? -0.62 : f.back;
    const goal = { x: g.x + cos * f.left - sin * back, z: g.z - sin * f.left - cos * back };
    const left = far(f, goal);
    if (left > 5) Object.assign(f, goal);
    else if (left > 0.05) {
      const { x, z } = unit(f, goal);
      const move = Math.min(left, ((leading ? g.pace : 0.5) + left * 2.2) * dt);
      f.x += x * move;
      f.z += z * move;
      // 跟得很近的時候看同一個方向，才不會左右亂轉
      f.heading = left > 0.35 || !leading ? Math.atan2(x, z) : g.heading;
      f.movedAt = time;
    }
    const walking = time - f.movedAt < 0.1 && (leading || left > 0.2);
    f.h += (this.walks!.floor(f.x, f.z) - f.h) * Math.min(1, dt * 10);
    const body = f.person ?? f.pet!;
    body.position.set(f.x, f.h, f.z);
    body.visible = visible;
    body.scale.setScalar((f.pet ? 0.9 : f.size) * SHOP_SCALE * Math.max(0.01, g.fade));
    if (!visible) return;
    if (f.person) {
      const look = g.pause?.look ?? null;
      f.person.turn(look && !walking ? Math.atan2(look.x - f.x, look.z - f.z) : f.heading, dt);
      if (this.mine(g.key)) f.person.animate(time, { walking, mood: g.pause?.look ? 'wow' : f.mood, grip: f.grip, look: walking ? null : (look ?? { x: g.x, y: EYE, z: g.z }), talk: Math.sin(time * 1.1) <= 0 });
      return;
    }
    const pet = f.pet!;
    const turn = Math.atan2(Math.sin(f.heading - pet.rotation.y), Math.cos(f.heading - pet.rotation.y));
    pet.rotation.y += turn * Math.min(1, dt * 9);
    const deed = g.deed && g.pause?.what === 'sniff' && !walking ? { id: g.deed.id, t: time - g.deed.from } : null;
    pet.animate(time, walking ? 'walk' : g.pause?.what === 'wait' ? 'sit' : 'stand', deed);
  }

  private pull(g: Group, visible: boolean): void {
    const leash = g.leash!;
    const dog = g.followers.find((f) => f.pet)!;
    leash.visible = visible && dog.pet !== null;
    if (!leash.visible) return;
    const hand = g.person.localToWorld(this.spot.set(-0.14, 0.62, 0.2)).clone();
    const neck = dog.pet!.localToWorld(this.spot.set(0, 0.42, 0.12));
    leash.span(hand, neck);
  }
}
