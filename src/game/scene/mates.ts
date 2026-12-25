// 結伴來的同伴：只在畫面上出現，不影響規則。跟著一起來的人走，坐在桌子對面的椅子，聊天、分著吃。
// 雙胞胎的動作一模一樣；小孩個子小、手上抱著小熊；情侶牽著愛心氣球。
import * as THREE from 'three';
import { EYE_HEIGHT, SHOP_SCALE } from '../furniture.ts';
import { facingOf, spotOn, type Item, type Layout, type Point } from '../layout.ts';
import { PAIRS, type PairId } from '../pairs.ts';
import type { Look } from '../outfits.ts';
import type { Customer } from '../sim.ts';
import { Person, type Act, type Mood, type Pose } from './people.ts';
import { chewing, mealOf } from './meal.ts';
import { duetPart, isFacing, type Duet } from './duets.ts';
import type { GaitId } from '../gaits.ts';
import { savourChews, savourMood } from './savour.ts';
import type { DecorId } from '../decors.ts';
import { READ_SECONDS, menuFrame } from './menus.ts';
import { postureOf, postureSlide } from './postures.ts';
import { Shape } from './shape.ts';

/** 對面那張椅子（seats.ts 的 stool 和 diningSet） */
const STOOL = { x: 0.73 * SHOP_SCALE, y: 0.14 * SHOP_SCALE };
/** 跟在後面多遠 */
const BEHIND = 0.72;
const SPEED = 2.5;
const DOORWAY = { x: -1.1, y: 0 };
/** 坐著的大人屁股在多高；小孩要墊高一點才搆得到桌子 */
const HIP = 0.5;

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
const far = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** 聊天時偶爾做的動作 */
const ACTS: Record<PairId, Act[]> = {
  couple: ['heart', 'shy', 'peace', 'nod'],
  family: ['cheer', 'clap', 'peace', 'stretch'],
  school: ['clap', 'peace', 'think', 'nod'],
  story: ['heart', 'nod', 'clap', 'peace'],
  twins: ['peace', 'clap'],
};
const MOODS: Record<PairId, Mood[]> = { couple: ['love', 'shy', 'smile'], family: ['happy', 'wow', 'laugh'], school: ['laugh', 'smile', 'smug'], story: ['love', 'happy', 'laugh'], twins: ['happy', 'wink'] };

// ---------- 手上拿的 ----------

const PROPS: Partial<Record<PairId, () => Shape>> = {
  couple: () => {
    const s = new Shape();
    const at = [-0.3, 0.86, -0.42] as const;
    const heart = new Shape();
    for (const side of [-1, 1]) heart.ball(0.1, 0.1, 0.066, '#ff4f7d', { at: [side * 0.068, 0.045, 0] }, 12);
    heart.add(new THREE.ConeGeometry(0.155, 0.21, 14), '#ff4f7d', { at: [0, -0.078, 0], rot: [Math.PI, 0, 0], scale: [1, 1, 0.42] }).ball(0.026, 0.038, 0.012, '#ffd0dc', { at: [-0.1, 0.075, 0.056], rot: [0, 0, 0.6] }, 7);
    const [x, y, z] = at;
    const from = [-0.19, -0.12, -0.32] as const;
    const [dx, dy, dz] = [x - from[0], y - 0.17 - from[1], z - from[2]];
    const long = Math.hypot(dx, dy, dz);
    return s.put(heart, { at: [x, y, z] }).tube(0.005, 0.005, long, '#fff4e6', { at: [...from], rot: [Math.asin(dz / long), 0, -Math.atan2(dx, dy)] }, 5);
  },
  family: () => {
    const fur = '#c98d54';
    const s = new Shape().ball(0.085, 0.09, 0.07, fur, { at: [0, -0.16, -0.13] }, 11).ball(0.075, 0.07, 0.066, fur, { at: [0, -0.04, -0.12] }, 11).ball(0.034, 0.026, 0.026, '#fff0d8', { at: [0, -0.056, -0.066] }, 8).ball(0.05, 0.05, 0.02, '#fff0d8', { at: [0, -0.16, -0.07] }, 9);
    for (const side of [-1, 1]) s.ball(0.028, 0.028, 0.018, fur, { at: [side * 0.055, 0.022, -0.12] }, 8).ball(0.009, 0.011, 0.007, '#33262c', { at: [side * 0.028, -0.026, -0.056] }, 6).ball(0.03, 0.055, 0.03, fur, { at: [side * 0.085, -0.14, -0.1], rot: [0, 0, side * 0.5] }, 8).ball(0.034, 0.05, 0.034, fur, { at: [side * 0.045, -0.25, -0.1] }, 8);
    return s.ball(0.013, 0.01, 0.01, '#33262c', { at: [0, -0.05, -0.042] }, 6);
  },
  school: () => {
    const s = new Shape();
    ([['#4aa6e0', 0], ['#ff8a5c', 0.034], ['#7bc96a', 0.066]] as const).forEach(([color, z], i) => s.box(0.2 - i * 0.016, 0.24 - i * 0.02, 0.03, color, { at: [0.05, -0.22, -0.17 + z], rot: [0, 0, 0.12 - i * 0.05] }, 0.006).box(0.012, 0.2 - i * 0.02, 0.022, '#fffaf0', { at: [0.146 - i * 0.01, -0.19, -0.167 + z], rot: [0, 0, 0.12 - i * 0.05] }, 0));
    return s;
  },
};
const props = new Map<PairId, THREE.Mesh>();
/** 同一種手上拿的只做一次，大家共用模型 */
function propOf(kind: PairId): THREE.Object3D | null {
  const make = PROPS[kind];
  if (!make) return null;
  if (!props.has(kind)) props.set(kind, make().mesh());
  const first = props.get(kind)!;
  const mesh = new THREE.Mesh(first.geometry, first.material);
  mesh.castShadow = true;
  return mesh;
}

// ---------- 同伴 ----------

interface Mate extends Point {
  person: Person;
  gait: GaitId;
  kind: PairId;
  size: number;
  prop: THREE.Object3D | null;
  /** 帶路的人走過的地方 */
  trail: Point[];
  /** 要先走到的地方（繞過桌子） */
  route: Point[];
  seated: boolean;
  /** 坐在對面的椅子上了 */
  sitting: boolean;
  /** 坐下到一半：0 站著、1 坐好了；站起來之後還會停一下 */
  sit: number;
  rise: number;
  /** 腳踩的地方多高 */
  h: number;
  /** 正在離開店門 */
  gone: number;
  seen: boolean;
  movedAt: number;
  heading: number;
  next: number;
  icon: number;
  flash: { act: Act; mood: Mood; until: number } | null;
  /** 往桌子靠近多少 */
  slide: number;
}

export interface MateLook {
  look: Look;
  /** 個子：1 是大人 */
  size: number;
  gait: GaitId;
}

export class Mates {
  private readonly all = new Map<string, Mate>();

  constructor(
    private readonly scene: THREE.Object3D,
    private readonly emote: (at: Point, height: number, icon: string) => void,
  ) {}

  get(key: string): Person | undefined {
    return this.all.get(key)?.person;
  }

  /** 已經坐好了，可以一起互動 */
  isSeated(key: string): boolean {
    const m = this.all.get(key);
    return m?.sitting === true && m.sit >= 1;
  }

  /** 對面的椅子現在怎麼樣：有沒有人坐、坐下多少 */
  sitOf(key: string): number {
    return this.all.get(key)?.sit ?? 0;
  }

  /** 正在走路的同伴在哪裡、往哪邊走（門要看有沒有人要過） */
  get afoot(): { x: number; y: number; heading: number }[] {
    return [...this.all.values()].filter((m) => !m.sitting && m.rise === 0).map(({ x, y, heading }) => ({ x, y, heading }));
  }

  /** 走出店門了，交給街上（scene/street.ts）接手 */
  release(key: string): Person | undefined {
    const m = this.all.get(key);
    if (!m) return undefined;
    this.all.delete(key);
    if (m.prop) m.prop.visible = true;
    return m.person;
  }

  get count(): number {
    return this.all.size;
  }

  begin(): void {
    for (const m of this.all.values()) m.seen = false;
  }

  /** 每格更新一位；lead 是帶路的人在畫面上的位置（讓路時會側開一點），pose 是他現在的樣子 */
  step(key: string, c: Customer, lead: Point, create: () => MateLook, pose: Pose, layout: Layout, time: number, dt: number, duet: Duet | null, floor: (x: number, z: number) => number, late: boolean, reading: { id: DecorId; t: number } | null): void {
    const kind = c.mate!;
    let m = this.all.get(key);
    if (!m) {
      const { look, size, gait } = create();
      const person = new Person(look, 'shop').walkLike(gait);
      person.scale.setScalar(SHOP_SCALE * size);
      const prop = propOf(kind);
      if (prop) person.lap.add(prop);
      this.scene.add(person);
      m = { person, gait, kind, size, prop, x: lead.x - 0.5, y: lead.y + 0.05, trail: [{ x: lead.x - 0.8, y: lead.y }], sit: 0, rise: 0, h: floor(lead.x - 0.5, lead.y), route: [], seated: false, sitting: false, gone: 0, seen: true, movedAt: -1, heading: 0.5, next: time + 2 + Math.random() * 3, icon: time + 1.5 + Math.random() * 4, flash: null, slide: 0 };
      this.all.set(key, m);
    }
    m.seen = true;
    m.person.visible = true;
    if (far(m.trail[m.trail.length - 1]!, lead) > 0.08) m.trail.push({ x: lead.x, y: lead.y });
    if (m.trail.length > 40) m.trail.splice(0, m.trail.length - 40);

    const table = c.seat !== null && c.path.length === 0 && c.state !== 'leaving' && c.state !== 'shopping' ? layout.tables[c.seat] : undefined;
    if (table && !m.seated && !late) {
      m.seated = true;
      m.route = [besideStool(table, m)];
    } else if (!table && m.seated) {
      m.seated = false;
      const from = c.seat !== null ? layout.tables[c.seat] : undefined;
      m.rise = m.sit > 0 ? 0.001 : 0;
      m.route = from ? [besideStool(from, c)] : [];
    }
    m.sitting = false;
    // 站起來要一點時間，站好了才走
    if (m.rise > 0) {
      m.rise += dt;
      m.sit = Math.max(0, 1 - m.rise / 0.55);
      if (m.rise > (c.angry ? 0.6 : 1.05)) m.rise = 0;
    } else if (!m.seated) m.sit = 0;
    const goal = m.route[0] ?? (table && m.seated ? stoolOf(table) : c.path.length === 0 && !late ? { x: c.x - 0.56, y: c.y + 0.1 } : this.behind(m, lead));
    const left = far(m, goal);
    const arrive = m.route.length > 0 ? 0.12 : 0.03;
    if (m.rise > 0) m.sitting = m.sit > 0;
    else if (left > arrive) this.walk(m, goal, left, time, dt);
    else if (m.route.length > 0) m.route.shift();
    else if (table && m.seated) {
      m.sitting = true;
      m.sit = Math.min(1, m.sit + dt / 0.85);
    }

    const walking = time - m.movedAt < 0.08;
    const at = m.rise > 0 && c.seat !== null ? layout.tables[c.seat] : table;
    const down = m.sit * m.sit * (3 - 2 * m.sit);
    const together = duet && m.sitting && m.sit >= 1 ? duetPart(duet, 'b', time) : null;
    const posture = postureOf(m.gait, c.id * 3 + 2, time);
    const calm = m.sitting && m.sit >= 1 && c.state !== 'eating' && !(m.flash && m.flash.until > time);
    m.slide += ((together?.slide ?? (reading ? 0.14 : calm && !together ? postureSlide(posture) : 0)) - m.slide) * Math.min(1, dt * (together ? 14 : 5));
    const rest = together && isFacing(duet!) ? Math.atan2(lead.x - m.x, lead.y - m.y) : at && (m.sitting || m.rise > 0) ? STOOL_ANGLES[facingOf(at)]! : 0.35;
    m.person.turn(walking ? m.heading : rest, dt);
    const { y: turned } = m.person.rotation;
    m.h += (floor(m.x, m.y) - m.h) * Math.min(1, dt * 10);
    // 還沒坐下時站在椅子外面一點，椅子拉開、坐下再靠近桌子
    const out = at ? spotOn(at, STOOL.x + 0.2 * (1 - down), STOOL.y) : null;
    const seat = at ? stoolOf(at) : null;
    const [ox, oy] = out && seat && (m.sitting || m.rise > 0) ? [out.x - seat.x, out.y - seat.y] : [0, 0];
    m.person.position.set(m.x + ox + Math.sin(turned) * m.slide, m.sitting ? (HIP * (1 - m.size) + 0.015) * down + 0.03 * (1 - down) : m.h, m.y + oy + Math.cos(turned) * m.slide);
    if (m.prop) m.prop.visible = !m.sitting || kind === 'couple';
    m.person.animate(time, { ...(together ? { mood: together.mood, talk: together.talk === true, mime: { id: duet!.id, frame: together } } : m.sit > 0 && m.sit < 1 ? { mood: 'smile' as const } : this.pose(m, c, pose, walking, time)), walking, sitting: m.sitting, ...(m.sitting && { sit: down, posture, flip: at !== undefined && facingOf(at) === 0 }), ...(reading && m.sit >= 1 && { act: undefined, mood: 'smile' as const, mime: { id: 'menu', frame: menuFrame(reading.id, 'read', Math.min(READ_SECONDS, reading.t)) } }), headTurn: together ? 0 : m.sitting && at ? [0.35, 0.3, -0.35, 0][facingOf(at)]! : 0, look: walking ? null : (pose.look ?? { x: c.x, y: EYE_HEIGHT, z: c.y }) });
    if (!walking && time > m.icon && !c.angry) {
      m.icon = time + 6 + Math.random() * 6;
      this.emote(m, (m.sitting ? 1.5 : 1.75) * m.size + 0.35, pick(PAIRS[kind].chat));
    }
  }

  /** 已經走掉的：跟著走出門口才消失 */
  end(time: number, dt: number, door: Point): void {
    for (const [key, m] of [...this.all]) {
      if (m.seen) continue;
      m.gone += dt;
      const goal = { x: door.x + DOORWAY.x, y: door.y };
      const left = far(m, goal);
      if (m.gone < 1.6 && left > 0.1 && far(m, door) < 2.5) {
        this.walk(m, goal, left, time, dt);
        m.person.turn(m.heading, dt);
        m.person.position.set(m.x, m.h, m.y);
        m.person.animate(time, { walking: true, mood: 'smile' });
        continue;
      }
      this.remove(key);
    }
  }

  clear(): void {
    for (const key of [...this.all.keys()]) this.remove(key);
  }

  private remove(key: string): void {
    const m = this.all.get(key)!;
    this.scene.remove(m.person);
    m.person.dispose();
    this.all.delete(key);
  }

  private walk(m: Mate, goal: Point, left: number, time: number, dt: number): void {
    const move = Math.min(left, Math.max(SPEED, left * 2.6) * dt);
    if (left > 5) Object.assign(m, { x: goal.x, y: goal.y });
    else {
      m.heading = Math.atan2(goal.x - m.x, goal.y - m.y);
      m.x += ((goal.x - m.x) / left) * move;
      m.y += ((goal.y - m.y) / left) * move;
    }
    m.movedAt = time;
  }

  /** 沿著剛剛走過的路往回算一小段，才不會穿過桌子 */
  private behind(m: Mate, c: Point): Point {
    let need = BEHIND;
    let from: Point = c;
    for (let i = m.trail.length - 1; i >= 0; i--) {
      const at = m.trail[i]!;
      const d = far(from, at);
      if (d >= need) return { x: from.x + ((at.x - from.x) / d) * need, y: from.y + ((at.y - from.y) / d) * need };
      need -= d;
      from = at;
    }
    return from;
  }

  private pose(m: Mate, c: Customer, lead: Pose, walking: boolean, time: number): Pose {
    const { kind } = m;
    if (c.angry) return { mood: kind === 'family' ? 'cry' : 'pout', act: walking ? undefined : kind === 'family' ? 'cry' : 'shrug' };
    // 雙胞胎：做一樣的事
    if (kind === 'twins') return { mood: lead.mood ?? 'smile', act: walking ? undefined : lead.act, talk: lead.talk ?? false, sway: lead.sway ?? false, meal: lead.meal ?? null, savour: lead.savour ?? null };
    const waiting = c.state === 'queue' || c.state === 'ready' || c.state === 'waiting';
    if (waiting && c.patience < 0.25) return { mood: kind === 'family' ? 'sad' : 'worried' };
    if (walking) return { mood: 'smile' };
    if (m.flash && m.flash.until > time) return { mood: m.flash.mood, act: m.flash.act, talk: false };
    if (time > m.next) {
      m.next = time + 5 + Math.random() * 5;
      m.flash = { act: pick(ACTS[kind]), mood: pick(MOODS[kind]), until: time + 1.7 };
    }
    // 輪流說話
    const talk = Math.sin(time * 1.1 + c.id) <= 0;
    if (c.state === 'eating') {
      const { mate: meal, theirs: savour } = mealOf(c);
      if (savour) return { mood: savourMood(savour), talk: savourChews(savour), savour };
      return { mood: 'happy', talk: meal === null ? talk : chewing(meal), meal };
    }
    return { mood: 'smile', talk: m.sitting && talk };
  }
}

/** 對面那張椅子的椅面多高 */
export const STOOL_HEIGHT = 0.5 * SHOP_SCALE;
export const stoolOf = (table: Item): Point => spotOn(table, STOOL.x, STOOL.y);
/** 對面那張椅子面向哪裡：和沙發相對 */
export const STOOL_ANGLES = [-1.05, 2.7, 1.05, 0.05];
/** 椅子旁邊的走道：從靠近的那一頭進出 */
const besideStool = (table: Item, from: Point): Point => {
  const [a, b] = [-1.05, 1.05].map((dy) => spotOn(table, STOOL.x, dy)) as [Point, Point];
  return far(from, a) < far(from, b) ? a : b;
};
