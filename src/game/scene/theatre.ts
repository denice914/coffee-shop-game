// 故事演出的舞台：在吧台前面的走道上，讓熟客照劇本走位、做動作、拿道具，旁邊的人一起鼓掌。
// 只負責 3D 的部分；字幕和翻頁在 src/stageplay.ts。
import * as THREE from 'three';
import { EMOTES } from '../emotes.ts';
import { KINDS } from '../furniture.ts';
import { COUNTER_Y, boxOf, type Item, type Layout, type Point } from '../layout.ts';
import type { Look } from '../outfits.ts';
import type { PetId } from '../pets.ts';
import type { PetOutfits } from '../petwear.ts';
import type { Beat, Cue, PropId, Scene, Spot } from '../scenes.ts';
import { Burst, Starfield } from './fx.ts';
import { Person } from './people.ts';
import { Pet, type PetMood } from './pets.ts';
import { prop } from './props.ts';
import { SHARED } from './shape.ts';

/** 舞台中心離吧台多遠；這條走道一定是空的 */
const STAGE_Y = COUNTER_Y + 1.02;
/** 舞台左右各多寬 */
export const STAGE_HALF = 3.8;
/** 鏡頭往下看的角度 */
export const SCENE_PITCH = 0.4;
/** 遠景和近景左右各看得到多寬 */
const WIDE = 3.55;
const CLOSE = 2.95;
const WALK = 1.9;
const RUN = 4.4;
/** 圍觀的人站的位置：玩家先站，再來是熟客 */
const CROWD: Spot[] = [[-2.15, 0.22], [2.15, 0.22], [-2.8, -0.05], [2.8, -0.05], [-3.4, 0.26], [3.4, 0.26]];

export interface Cast {
  /** 兩位主角 */
  pair: [Look, Look] | null;
  /** 圍觀的人；大合照時是全部的人 */
  crowd: Look[];
  /** 大合照坐在前排的寵物 */
  pets: PetId[];
  petWear?: PetOutfits | undefined;
}

interface Player {
  person: Person;
  x: number;
  y: number;
  goal: Spot;
  run: boolean;
  cue: Cue;
  /** 站定後面向哪裡 */
  angle: number;
  /** 這個動作做了多久；還沒走到就先不開始 */
  since: number;
  held: PropId | null;
}

/** 舞台的中心：前面擋住的家具最少的地方；一樣少就挑最靠中間的 */
export function stageCenter({ width, items }: Layout): Point {
  let best = { x: width / 2, cost: Infinity };
  for (let x = STAGE_HALF + 0.3; x <= width - STAGE_HALF - 0.3 + 0.001; x += 0.5) {
    const cost = items.filter((item) => blocks(item, x)).length + Math.abs(x - width / 2) * 0.02;
    if (cost < best.cost) best = { x, cost };
  }
  return { x: best.x, y: STAGE_Y };
}

/** 鏡頭拍得到的範圍：這裡前面的座位先收起來，椅背才不會擋住大家 */
const MIDDLE = 3.4;

/** 這件家具會不會擋在鏡頭和舞台中間。更旁邊的座位留著 */
export function blocks(item: Item, center: number): boolean {
  const { height, lift = 0, flat, seat, mount } = KINDS[item.kind];
  if (item.away || flat || mount) return false;
  const [x0, , x1, y1] = boxOf(item);
  if (seat) return x1 > center - MIDDLE && x0 < center + MIDDLE && y1 < STAGE_Y + 4.5;
  if (x1 < center - STAGE_HALF || x0 > center + STAGE_HALF) return false;
  // 鏡頭從上往下看，離舞台越遠的家具可以越高
  return lift + height > 0.12 + Math.max(0, y1 - STAGE_Y) * Math.tan(SCENE_PITCH);
}

export class Theatre {
  readonly root = new THREE.Group();
  readonly center: Point;
  /** 大家的模型都組好了 */
  readonly ready: Promise<unknown>;
  readonly light: Scene['light'];
  private readonly pair: [Player, Player] | null;
  private readonly crowd: Player[];
  private readonly pets: { pet: Pet; mood: PetMood }[];
  private readonly props = new Map<PropId, THREE.Object3D>();
  private readonly bursts: Burst[] = [];
  private readonly emote: (at: Point, height: number, icon: string) => void;
  private stars: Starfield | null = null;
  private kitten: { pet: Pet; mood: PetMood } | null = null;
  private podium = false;
  /** 天狼已經長大了 */
  private readonly grown: boolean;
  /** 鏡頭左右看得到多寬；慢慢變過去 */
  private span = WIDE + 0.5;
  private goalSpan = WIDE;
  private iconAt = 0;

  constructor(scene: Scene, cast: Cast, layout: Layout, emote: (at: Point, height: number, icon: string) => void) {
    this.center = stageCenter(layout);
    this.light = scene.light;
    this.grown = scene.later === true;
    this.emote = emote;
    this.root.position.set(this.center.x, 0, this.center.y);
    const add = (look: Look, [x, y]: Spot, angle: number): Player => {
      const person = new Person(look, 'shop');
      person.rotation.y = angle;
      this.root.add(person);
      return { person, x, y, goal: [x, y], run: false, cue: {}, angle, since: 0, held: null };
    };
    this.pair = cast.pair && [add(cast.pair[0], [-0.55, 0], 1), add(cast.pair[1], [0.55, 0], -1)];
    if (cast.pair) this.crowd = cast.crowd.slice(0, CROWD.length).map((look, i) => add(look, CROWD[i]!, CROWD[i]![0] < 0 ? 0.95 : -0.95));
    else {
      // 大合照：從中間往兩邊站，前後稍微錯開
      const n = Math.min(cast.crowd.length, 11);
      const gap = Math.min(0.72, 6 / Math.max(1, n - 1));
      this.crowd = cast.crowd.slice(0, n).map((look, i) => {
        const x = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * gap + (n % 2 ? 0 : -gap / 2);
        return add(look, [x, Math.ceil(i / 2) % 2 ? -0.2 : 0.08], -x * 0.08);
      });
    }
    this.pets = cast.pets.slice(0, 7).map((id, i, all) => {
      const pet = new Pet(id, cast.petWear?.[id]);
      pet.position.set((i - (all.length - 1) / 2) * 0.8, 0.02, 0.72);
      pet.scale.setScalar(0.92);
      this.root.add(pet);
      return { pet, mood: 'sit' };
    });
    this.ready = Promise.all([...(this.pair ?? []), ...this.crowd].map((p) => p.person.ready));
  }

  /** 換下一拍；at 是現在的時間 */
  cue(beat: Beat, time: number): void {
    const { pair } = this;
    pair?.forEach((p, i) => {
      const cue = i === 0 ? beat.a : beat.b;
      // 這一拍沒寫的人，維持上一拍的姿勢
      if (!cue) return;
      p.cue = cue;
      p.since = 0;
      if (cue.from) [p.x, p.y] = cue.from;
      if (cue.to) p.goal = cue.to;
      p.run = cue.run === true;
    });
    if (pair) {
      const [a, b] = pair;
      for (const [me, other] of [[a, b], [b, a]] as const) {
        const side = other.goal[0] >= me.goal[0] ? 1 : -1;
        const turn = me.cue.face === 'front' ? 0.12 : me.cue.face === 'away' ? -0.8 : me.cue.act === 'kneel' ? 1.05 : 0.8;
        me.angle = side * turn;
        me.person.hands.forEach((hand, i) => hand.show(i === 0 ? (me.cue.hold ?? null) : null));
        // 端一份餐點時放在正中間；近看不用像上菜時那麼大
        me.person.hands[0]!.position.set(0, 0.66, 0.36);
        me.person.hands[0]!.scale.setScalar(0.85);
      }
    }
    for (const p of this.crowd) {
      p.cue = beat.crowd ? { act: EMOTES[beat.crowd].act, mood: EMOTES[beat.crowd].mood } : { mood: 'smile' };
      // 每個人慢半拍，才不會像機器人
      p.since = -Math.random() * 0.5;
    }
    for (const p of this.pets) p.mood = beat.photo ? 'happy' : 'sit';
    for (const [id, spot] of Object.entries(beat.props ?? {}) as [PropId, Spot | 'a' | 'b' | null][]) this.place(id, spot);
    if (beat.kitten) this.placeKitten(beat.kitten);
    if (beat.fx === 'confetti' || beat.fx === 'hearts' || beat.fx === 'sparkle') this.burst(beat.fx);
    if (beat.fx === 'stars' || beat.fx === 'meteors') {
      if (!this.stars) {
        this.stars = new Starfield();
        this.root.add(this.stars.root);
      }
      this.stars.meteors = beat.fx === 'meteors';
    }
    this.goalSpan = beat.close ? CLOSE : WIDE;
    this.iconAt = time + 0.35;
  }

  private place(id: PropId, spot: Spot | 'a' | 'b' | null): void {
    const old = this.props.get(id);
    if (old) {
      for (const p of this.pair ?? []) {
        p.person.lap.remove(old);
        if (p.held === id) p.held = null;
      }
      this.root.remove(old);
      drop(old);
      this.props.delete(id);
    }
    if (id === 'podium') this.podium = spot !== null;
    if (!spot) return;
    const object = prop(id, typeof spot === 'string');
    this.props.set(id, object);
    if (typeof spot === 'string') {
      const p = this.pair![spot === 'a' ? 0 : 1];
      p.person.lap.add(object);
      p.held = id;
    } else {
      object.position.x += spot[0];
      object.position.z += spot[1];
      this.root.add(object);
    }
  }

  private placeKitten({ at, mood }: NonNullable<Beat['kitten']>): void {
    const pet = this.kitten?.pet ?? new Pet(this.grown ? 'sirius' : 'stray');
    for (const p of this.pair!) p.person.lap.remove(pet);
    this.root.remove(pet);
    pet.scale.setScalar(this.grown ? 0.85 : 0.62);
    pet.rotation.y = 0.25;
    this.kitten = { pet, mood };
    if (at === 'a' || at === 'b') {
      pet.position.set(0, -0.1, 0.02);
      pet.rotation.y = 0.9;
      pet.scale.setScalar(0.52);
      this.pair![at === 'a' ? 0 : 1].person.lap.add(pet);
    } else {
      if (at === 'crate') {
        const crate = this.props.get('crate')!.position;
        pet.position.set(crate.x, 0.12, crate.z);
      } else pet.position.set(at[0], 0.02, at[1]);
      this.root.add(pet);
    }
  }

  private burst(kind: 'confetti' | 'hearts' | 'sparkle'): void {
    const burst = new Burst(kind);
    this.bursts.push(burst);
    this.root.add(burst.mesh);
  }

  /** 主角都走到定位了 */
  get settled(): boolean {
    return !this.pair?.some((p) => Math.hypot(p.goal[0] - p.x, p.goal[1] - p.y) > 0.03);
  }

  /** 直接站到定位（跳過時要先拍照） */
  settle(): void {
    for (const p of this.pair ?? []) {
      [p.x, p.y] = p.goal;
      p.since = Math.max(p.since, 1);
      p.person.rotation.y = p.angle;
    }
    for (const p of this.crowd) p.since = Math.max(p.since, 1);
    this.span = this.goalSpan;
  }

  update(dt: number, time: number): void {
    for (const p of [...(this.pair ?? []), ...this.crowd]) {
      const dx = p.goal[0] - p.x;
      const dy = p.goal[1] - p.y;
      const left = Math.hypot(dx, dy);
      const walking = left > 0.03;
      if (walking) {
        const move = Math.min(left, (p.run ? RUN : WALK) * dt);
        p.x += (dx / left) * move;
        p.y += (dy / left) * move;
      } else p.since += dt;
      const { cue } = p;
      const holding = p.held !== null || cue.hold !== undefined || (this.kitten?.pet !== undefined && p.person.lap.children.includes(this.kitten.pet));
      const act = walking ? (holding ? 'carry' : undefined) : p.since < 0 ? undefined : cue.act;
      p.person.turn(walking ? Math.atan2(dx, dy) : p.angle, dt);
      // 站上小舞台
      const up = this.podium && Math.hypot(p.x - 0.25, p.y + 0.2) < 0.85 ? 0.125 : 0.03;
      p.person.position.set(p.x, p.person.position.y + (up - p.person.position.y) * Math.min(1, dt * 12), p.y);
      p.person.animate(time, { walking, act, mood: p.since < 0 ? 'smile' : (cue.mood ?? 'smile'), talk: cue.talk === true && !walking, since: Math.max(0, p.since) });
    }
    for (const { pet, mood } of [...this.pets, ...(this.kitten ? [this.kitten] : [])]) pet.animate(time, mood);
    for (const burst of this.bursts) burst.update(Math.min(dt, 0.05), time);
    this.stars?.update(dt, time);
    this.span += (this.goalSpan - this.span) * Math.min(1, dt * 1.8);
    if (this.iconAt && time >= this.iconAt && this.settled) {
      this.iconAt = 0;
      for (const p of this.pair ?? []) if (p.cue.icon) this.emote({ x: this.center.x + p.x, y: this.center.y + p.y }, p.cue.act === 'kneel' ? 1.4 : 1.72, p.cue.icon);
    }
  }

  /** 鏡頭：看著哪裡、離多遠。aspect 是畫面寬高比，half 是視野一半的正切 */
  shot(aspect: number, half: number): { x: number; y: number; z: number; distance: number } {
    // 很寬的手機也要留一點頭上的空間
    const tall = Math.max(this.span / aspect, 1.3 * (this.span / WIDE) + 0.2);
    // 下面有字幕黑邊，腳要剛好在字幕上面一點
    return { x: this.center.x, y: (0.58 * tall) / Math.cos(SCENE_PITCH) - 0.2, z: this.center.y, distance: tall / half };
  }

  /** 這個位置在舞台上，或擋在鏡頭前面（走動的客人、店員和寵物要先藏起來） */
  covers({ x, y }: Point): boolean {
    return Math.abs(x - this.center.x) < STAGE_HALF + 0.6 && y > COUNTER_Y + 0.2;
  }

  dispose(): void {
    for (const p of [...(this.pair ?? []), ...this.crowd]) p.person.dispose();
    for (const object of this.props.values()) drop(object);
    for (const { pet } of [...this.pets, ...(this.kitten ? [this.kitten] : [])]) pet.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const burst of this.bursts) burst.dispose();
    this.stars?.dispose();
  }
}

/** 丟掉道具的模型和貼圖；共用的材質留著 */
function drop(object: THREE.Object3D): void {
  object.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    if (SHARED.has(o.material)) return;
    o.material.map?.dispose();
    o.material.dispose();
  });
}
