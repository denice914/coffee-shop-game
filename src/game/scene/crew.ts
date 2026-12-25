// 店裡會自己走動的角色：咖啡師、甜點師（沒訂單時走出吧台）、打烊後的店員，還有寵物。
// 只影響畫面，不影響規則，所以用一般的亂數就好。
import type * as THREE from 'three';
import { EYE_HEIGHT, KINDS, SHOP_SCALE } from '../furniture.ts';
import { COUNTER_Y, DOOR, KITCHEN, SOFA_OFFSET, START, atMachine, boxOf, chair, spotOn, type Item, type Layout, type Point } from '../layout.ts';
import { machineAt, machinesFor, machinesOn, recipesOn, type MachineId } from '../kitchen.ts';
import type { StationId } from '../menu.ts';
import { findPath, reachableCells } from '../nav.ts';
import { PETS, type GuestPetId, type PetId, type PetTreat } from '../pets.ts';
import type { PetOutfits } from '../petwear.ts';
import { LEVELS, layoutOf } from '../shop.ts';
import type { Customer, GameState, Slot } from '../sim.ts';
import { SIDE_ANGLE, SIDE_STEP, collectChore, counterChore, startChore, type ChoreId } from './chores.ts';
import { Person, type Act, type Mood } from './people.ts';
import { EMOTES, REPLY_RANGE, pickReply, type EmoteId } from '../emotes.ts';
import { Pet, type PetMood } from './pets.ts';
import { antic, pickAntic, type AnticId } from './antics.ts';
import { TOOLS } from '../duties.ts';

export type StaffId = StationId | 'helper';

interface Body extends Point {
  path: Point[];
  /** 還要在這裡待幾秒 */
  wait: number;
  angle: number;
}

interface Staff extends Body {
  id: StaffId;
  /** 店員的人物由 View 管，這裡只算位置 */
  person: Person | null;
  /** 在吧台裡的位置；店員沒有 */
  home: Point | null;
  /** 從吧台後面走出來要經過的空隙 */
  gap: number;
  out: boolean;
  act: Act | undefined;
  mood: Mood;
  /** 被點到時打招呼的剩餘秒數 */
  hello: number;
  /** 沒單的時候手上找的小事，和多久以後換 */
  fiddle: ChoreId | null;
  idle: number;
  walking: boolean;
  /** 動作開始了幾秒 */
  since: number;
  /** 正在做的事，和做了幾秒 */
  chore: { id: ChoreId; t: number } | null;
  /** 回應玩家的表情：還要做幾秒、晚多久開始 */
  emote: { id: EmoteId; left: number; delay: number; face: Point } | null;
  /** 自動製作時去廚房的機器備料：去程、做事、回程 */
  trip: { at: Point; chore: ChoreId; work: number; back: boolean } | null;
}

/** 客人摸寵物的方式：摸頭、搔下巴、抱在腿上、揉肚子 */
export type PetWay = 'head' | 'chin' | 'lap' | 'belly';
interface Cuddle {
  /** 哪一位客人 */
  key: string;
  way: PetWay;
  /** 從走得到的格子 from 跳到客人旁邊或腿上的 at，h 是高度 */
  from: Point;
  at: Point;
  h: number;
  angle: number;
  /** 跳過去跳了多少（0 到 1）；什麼時候坐好的（0 是還沒到）；要走了 */
  hop: number;
  since: number;
  over: boolean;
}
/** 太大隻的不上腿 */
const LAPS: ReadonlySet<string> = new Set(['hedgehog', 'duck', 'bunny']);

interface PetBody extends Body {
  /** 正在陪哪位客人 */
  cuddle?: Cuddle | undefined;
  id: PetId;
  pet: Pet;
  /** 身上穿的，換了就重做一隻 */
  worn: string;
  mood: PetMood;
  /** 被叫過來撒嬌的剩餘秒數 */
  love: number;
  icon: number;
  /** 撿到球之後要跑回來的地方 */
  back?: Point;
  /** 要去或已經趴在寵物用品上：from 是旁邊走得到的格子，at 是趴的位置，h 是高度 */
  bed?: { from: Point; at: Point; h: number; on: boolean };
  /** 自己在找事做；bored 是再過多久想做下一件 */
  deed: { id: AnticId; from: number } | null;
  bored: number;
  did: AnticId | null;
}

/** 客人牽來的寵物：跟在主人後面，主人坐下就趴在桌邊 */
interface GuestPet extends Point {
  cuddle?: Cuddle | undefined;
  path: Point[];
  pet: Pet;
  /** 腳踩的地方多高；主人不見了幾秒 */
  h: number;
  lost: number;
  angle: number;
  mood: PetMood;
  seen: boolean;
  icon: number;
  deed: { id: AnticId; from: number } | null;
  bored: number;
  did: AnticId | null;
}

/** 走到定點後做什麼 */
interface Visit {
  at: Point;
  face: Point;
  act: Act | undefined;
  mood: Mood;
  icon: string;
  seconds: number;
  arrive?: () => void;
}

export interface CrewEvents {
  emote(at: Point, height: number, icon: string): void;
  say(at: Point, text: string): void;
  /** 讓一件互動家具動起來（沒有聲音） */
  play(item: number): void;
  isMusicOn(): boolean;
  /** 這位客人在畫面上的位置（剛進門、剛起身時會比規則慢一點） */
  whereIs(c: Customer): Point & { late: boolean; heading: number };
  floor(x: number, z: number): number;
}

const LANE = COUNTER_Y - 0.78;
const FRONT = COUNTER_Y + 1;
/** 背對吧台、面向鏡頭 */
const CAMERA_ANGLE = 0.42;
const STROLL = 2.2;
const HURRY = 6;

/** 坐著的人腿上多高 */
const LAP_HEIGHT = 0.42;

const HELLO: Record<StaffId, string[]> = {
  drink: ['咖啡現煮中！', '今天也加油！', '要來一杯嗎？'],
  dessert: ['蛋糕出爐囉！', '歡迎光臨！', '好想偷吃一口…'],
  helper: ['交給我吧！', '辛苦了！', '明天也要加油！'],
};

const random = (from: number, to: number) => from + Math.random() * (to - from);
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
const toward = (from: Point, to: Point) => Math.atan2(to.x - from.x, to.y - from.y);
const far = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** 沿著路線走；回傳有沒有在走。 */
function advance(body: Pick<Body, 'x' | 'y' | 'path' | 'angle'>, distance: number): boolean {
  const next = body.path[0];
  if (!next) return false;
  const left = far(body, next);
  if (left > 0.001) body.angle = toward(body, next);
  if (left <= distance) {
    body.x = next.x;
    body.y = next.y;
    body.path.shift();
  } else {
    body.x += ((next.x - body.x) / left) * distance;
    body.y += ((next.y - body.y) / left) * distance;
  }
  return true;
}

export class Crew {
  readonly staff: Staff[];
  pets: PetBody[] = [];
  private layout: Layout | null = null;
  /** 有人坐下來看店：坐在哪裡；寵物會跑過來 */
  private sitter: Point | null = null;
  /** 走得到的格子 */
  private cells: Point[] = [];
  private readonly scene: THREE.Scene;
  private readonly events: CrewEvents;
  /** 每位角色走到定點後要做的事 */
  private readonly visits = new Map<Staff, Visit>();
  /** 客人帶來的寵物，用客人的編號找 */
  private readonly guestPets = new Map<string, GuestPet>();
  /** 每個座位旁邊寵物趴的地方 */
  private readonly beside = new Map<number, Point>();

  constructor(scene: THREE.Scene, people: Record<StationId, Person>, events: CrewEvents) {
    this.scene = scene;
    this.events = events;
    const make = (id: StaffId, person: Person | null): Staff => ({
      id, person, x: 0, y: 0, path: [], wait: random(3, 8), angle: CAMERA_ANGLE, home: null, gap: 0, out: false, act: undefined, mood: 'calm', hello: 0, fiddle: null, idle: random(1, 3), walking: false, trip: null, since: 0, chore: null, emote: null,
    });
    this.staff = [make('drink', people.drink), make('dessert', people.dessert), make('helper', null)];
  }

  /** 店面或家具變了：吧台人員回崗位，寵物留在原地；原地被擋住就換個位置。 */
  reset(layout: Layout, pets: readonly PetId[], outfits: PetOutfits = {}): void {
    this.layout = layout;
    this.cells = reachableCells(layout.nav, START);
    const { drink, dessert } = layout.stations;
    const [barista, baker, helper] = this.staff as [Staff, Staff, Staff];
    barista.home = { x: drink.left + 1.95, y: LANE };
    barista.gap = drink.left - 0.45;
    baker.home = { x: dessert.left + 2.15, y: LANE };
    baker.gap = dessert.right + 0.34;
    for (const s of [barista, baker]) Object.assign(s, { ...s.home, path: [], out: false, act: undefined, mood: 'calm', angle: CAMERA_ANGLE, trip: null });
    helper.out = false;
    this.visits.clear();
    this.beside.clear();

    for (const old of this.pets) if (!pets.includes(old.id)) this.scene.remove(old.pet);
    this.pets = pets.map((id) => {
      const old = this.pets.find((p) => p.id === id);
      const at = old ? this.nearest(old) : this.spot();
      const worn = JSON.stringify(outfits[id] ?? {});
      if (old && old.worn !== worn) {
        const { rotation } = old.pet;
        this.scene.remove(old.pet);
        old.pet.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
        old.pet = new Pet(id, outfits[id]);
        old.pet.scale.setScalar(SHOP_SCALE);
        old.pet.rotation.y = rotation.y;
        old.worn = worn;
        this.scene.add(old.pet);
      }
      const body: PetBody = old ?? { id, worn, pet: new Pet(id, outfits[id]), x: 0, y: 0, path: [], wait: 1, angle: CAMERA_ANGLE, mood: 'stand', love: 0, icon: 0, deed: null, bored: random(2, 7), did: null };
      if (!old) {
        body.pet.scale.setScalar(SHOP_SCALE);
        this.scene.add(body.pet);
      }
      return Object.assign(body, { x: at.x, y: at.y, path: [], wait: random(0.5, 3), bed: undefined });
    });
  }

  show(visible: boolean): void {
    for (const { pet } of this.pets) pet.visible = visible;
    for (const { pet } of this.guestPets.values()) pet.visible = visible;
    if (this.stray) this.stray.pet.visible = visible;
  }

  /** 演故事時，站在舞台上的店員和寵物先藏起來；演完傳 () => false 全部放回來 */
  mask(hidden: (at: Point) => boolean): void {
    for (const p of [...this.pets, ...this.guestPets.values(), ...(this.stray ? [this.stray] : [])]) p.pet.visible = !hidden(p);
    for (const s of this.staff) if (s.person) s.person.visible = !hidden(s);
  }

  // ---------- 被點到 ----------

  /** 寵物跑到玩家身邊撒嬌 */
  callPet(index: number, player: Point): PetId | null {
    const body = this.pets[index];
    if (!body || !this.layout) return null;
    this.hopDown(body);
    const side = body.x < player.x ? -0.75 : 0.75;
    const at = this.nearest({ x: player.x + side, y: player.y + 0.35 });
    body.path = far(body, at) > 0.3 ? findPath(this.layout.nav, body, [at]) : [];
    body.love = 4;
    body.icon = 0.5;
    body.mood = 'happy';
    this.events.emote(body, 0.95, '❗');
    return body.id;
  }

  /** 有人坐下來了（null 是站起來）：最近的三隻寵物跑過來，蹲在椅子和桌子旁邊看著他 */
  sitWith(table: Item | null): void {
    const at = table && chair(table);
    this.sitter = at;
    if (!table || !at || !this.layout) return;
    const { nav } = this.layout;
    const spots = [spotOn(table, -0.1, 1.15), spotOn(table, -0.1, -1.15), spotOn(table, 1.45, -0.55)];
    [...this.pets].sort((a, b) => far(a, at) - far(b, at)).slice(0, 3).forEach((body, i) => {
      this.hopDown(body);
      const to = this.nearest(spots[i]!);
      body.path = far(body, to) > 0.3 ? findPath(nav, body, [to]) : [];
      body.back = undefined;
      body.love = 5 + i * 2;
      body.icon = 0.8 + i * 0.5;
      body.mood = 'happy';
    });
  }

  /** 坐著的人摸了摸身邊的寵物 */
  stroke(index: number): PetId | null {
    const body = this.pets[index];
    if (!body) return null;
    body.love = 4;
    body.mood = 'happy';
    this.events.emote(body, 0.95, '💗');
    body.icon = 0.7;
    return body.id;
  }

  /** 靠在坐著的人旁邊的寵物會看著他，不然看鏡頭 */
  private facing(p: PetBody): number {
    return this.sitter && far(p, this.sitter) < 3.2 ? toward(p, this.sitter) : CAMERA_ANGLE;
  }

  /** 摸摸、餵零食或丟球：寵物先跑過來，再做各自的反應 */
  treatPet(index: number, treat: PetTreat, player: Point): void {
    const body = this.pets[index];
    if (!body || !this.layout) return;
    this.hopDown(body);
    if (treat === 'ball') {
      // 球丟到玩家前面一段距離，寵物追過去再叼回來。
      const side = body.x < player.x ? 1 : -1;
      const ball = this.nearest({ x: player.x + side * random(1.6, 2.6), y: player.y + random(0.6, 1.6) });
      const back = this.nearest({ x: player.x - side * 0.7, y: player.y + 0.35 });
      body.path = findPath(this.layout.nav, body, [ball]);
      body.back = back;
      body.love = 3;
      body.mood = 'walk';
      this.events.emote(player, 1.88, '🎾');
      return;
    }
    this.callPet(index, player);
    body.back = undefined;
    body.love = treat === 'snack' ? 5 : 4;
    this.events.emote(body, 0.95, treat === 'snack' ? '🍖' : '💗');
    body.icon = 1.2;
  }

  /** 玩家做了表情：旁邊的店員回一個，寵物跑來或嚇一跳。notify 用來冒小圖示。 */
  react(at: Point, id: EmoteId, notify: (at: Point, reply: EmoteId, delay: number) => void): void {
    this.staff.forEach((s, i) => {
      if (!s.person || s.trip || far(s, at) > REPLY_RANGE) return;
      const reply = pickReply(id);
      const delay = 0.5 + i * 0.25;
      s.emote = { id: reply, left: EMOTES[reply].seconds, delay, face: { x: at.x, y: at.y } };
      notify(s, reply, delay);
    });
    const scary = id === 'stomp' || id === 'gasp';
    for (const p of this.pets) {
      if (far(p, at) > REPLY_RANGE || p.bed?.on) continue;
      if (scary) {
        p.mood = 'sit';
        p.path = [];
        p.wait = 2;
        this.events.emote(p, 0.95, '💦');
      } else {
        p.love = 2.5;
        p.icon = 0.6;
        p.mood = 'happy';
        this.events.emote(p, 0.95, id === 'cry' ? '❔' : '💗');
      }
    }
  }

  greet(id: StaffId): void {
    const staff = this.staff.find((s) => s.id === id)!;
    staff.hello = 2.6;
    this.events.say(staff, pick(HELLO[id]));
  }

  /** 附近有沒有坐著陪伴的寵物 */
  isPetNear(at: Point): boolean {
    return this.pets.some((p) => p.path.length === 0 && far(p, at) < 1.5);
  }

  // ---------- 客人摸寵物 ----------

  /** 客人想摸寵物：自己帶的，或閒著又離得近的那一隻，請牠過去。table 是客人坐的那桌，排隊的是 null。回傳有沒有找到 */
  invite(key: string, guest: Point, table: Item | null): boolean {
    if (!this.layout) return false;
    const own = this.guestPets.get(key.slice(1));
    const body = own ?? this.pets.filter((p) => !p.cuddle && p.love <= 0 && !p.back && far(p, guest) < 4.5).sort((a, b) => far(a, guest) - far(b, guest))[0];
    if (!body || body.cuddle) return false;
    const { pet } = body;
    const cosy = table !== null && (pet.kind === 'cat' || LAPS.has(pet.breed));
    const way: PetWay = cosy && Math.random() < 0.65 ? 'lap' : pet.kind === 'dog' && Math.random() < 0.5 ? 'belly' : pick(['head', 'chin', 'head'] as const);
    let at: Point;
    if (way === 'lap') at = spotOn(table!, SOFA_OFFSET + 0.27, 0);
    else if (table) {
      // 椅子兩邊挑走得到的那邊，靠鏡頭的優先
      const sides = [0.56, -0.56].map((dy) => spotOn(table, SOFA_OFFSET + 0.57, dy)).sort((a, b) => b.y - a.y);
      at = sides.find((s) => far(this.nearest(s), s) < 0.6) ?? sides[0]!;
    } else at = { x: guest.x + 0.5, y: guest.y + 0.2 };
    const from = this.nearest(way === 'lap' ? spotOn(table!, SOFA_OFFSET + 0.52, 0.9) : at);
    if (far(from, at) > (table ? 1.3 : 0.45)) return false;
    const path = own ? [from] : far(body, from) > 0.2 ? findPath(this.layout.nav, body, [from]) : [];
    if (!own) {
      this.hopDown(body as PetBody);
      (body as PetBody).deed = null;
    }
    body.path = path;
    // 趴在腿上的時候側著，臉朝鏡頭；坐在旁邊的看著客人
    const angle = way === 'lap' ? (Math.abs(at.x - guest.x) > Math.abs(at.y - guest.y) ? 0.25 : toward(guest, at) + 1.35) : way === 'belly' ? toward(at, guest) + 1.4 : toward(at, guest);
    body.cuddle = { key, way, from, at, h: way === 'lap' ? LAP_HEIGHT : 0, angle, hop: 0, since: 0, over: false };
    return true;
  }

  /** 正在陪這位客人的寵物；since 是坐好的時間，還沒到就是 0 */
  cuddling(key: string): { pet: Pet; way: PetWay; since: number } | null {
    for (const list of [this.pets, this.guestPets.values()]) for (const { cuddle, pet } of list) if (cuddle?.key === key && !cuddle.over) return { pet, way: cuddle.way, since: cuddle.since };
    return null;
  }

  /** 摸完了：跳下來，走開 */
  part(key: string): void {
    for (const list of [this.pets, this.guestPets.values()]) for (const { cuddle } of list) if (cuddle?.key === key) cuddle.over = true;
  }

  /** 客人走了，陪他的寵物也散場 */
  partGone(here: ReadonlyMap<string, unknown>): void {
    for (const list of [this.pets, this.guestPets.values()]) for (const { cuddle } of list) if (cuddle && !here.has(cuddle.key)) cuddle.over = true;
  }

  get cuddles(): number {
    return [...this.pets, ...this.guestPets.values()].filter((p) => p.cuddle).length;
  }

  /** 陪客人的這一段：走過去、跳上去、被摸、跳下來。回傳是不是正在陪 */
  private stepCuddle(p: Pick<PetBody, 'x' | 'y' | 'angle' | 'path' | 'pet' | 'mood' | 'icon' | 'cuddle'>, dt: number, time: number): boolean {
    const { cuddle: c, pet } = p;
    if (!c) return false;
    let deed: { id: AnticId; t: number } | null = null;
    if (c.over && c.hop <= 0) {
      p.cuddle = undefined;
      p.path = [];
      pet.bliss = 0;
      return false;
    }
    if (!c.over && advance(p, 2.7 * dt)) p.mood = 'walk';
    else {
      c.hop = Math.max(0, Math.min(1, c.hop + (c.over ? -dt : dt) / 0.4));
      const k = c.hop * c.hop * (3 - 2 * c.hop);
      p.x = c.from.x + (c.at.x - c.from.x) * k;
      p.y = c.from.y + (c.at.y - c.from.y) * k;
      if (c.hop >= 1 && !c.since) {
        c.since = time;
        p.icon = 0.3;
      }
      const sat = c.since ? time - c.since : 0;
      p.mood = c.hop < 1 ? 'walk' : c.way === 'lap' && sat > 0.9 ? 'sleep' : 'sit';
      p.angle = c.hop < 1 && !c.over ? toward(c.from, c.at) : c.angle;
      if (c.way === 'belly' && c.hop >= 1) deed = { id: 'roll', t: sat % 4 };
      p.icon -= dt;
      if (c.since && !c.over && p.icon <= 0) {
        p.icon = 1.5;
        this.events.emote(p, 0.75 + c.h, pick(['💗', '💕', '✨']));
      }
    }
    pet.bliss += ((c.since && !c.over && c.way !== 'lap' ? 1 : 0) - pet.bliss) * Math.min(1, dt * 6);
    pet.position.set(p.x, 0.02 + c.h * c.hop + Math.sin(c.hop * Math.PI) * (c.h > 0 ? 0.22 : 0.06), p.y);
    const turn = Math.atan2(Math.sin(p.angle - pet.rotation.y), Math.cos(p.angle - pet.rotation.y));
    pet.rotation.y += turn * Math.min(1, dt * 10);
    pet.watch(null, dt);
    pet.animate(time, p.mood, deed);
    return true;
  }

  // ---------- 每一格 ----------

  update(state: GameState, dt: number, time: number): void {
    this.layout = layoutOf(state.shop);
    for (const s of this.staff) {
      if (s.id === 'helper') {
        const real = state.players.find((p) => p.id === 'helper');
        // 營業時店員由規則指揮，這裡只跟著記位置。
        if (!real || state.phase === 'open') {
          if (real) Object.assign(s, { x: real.x, y: real.y, path: [], out: false, wait: 1 });
          continue;
        }
        if (!s.out) Object.assign(s, { x: real.x, y: real.y, out: true, wait: 1.5 });
      }
      this.stepStaff(s, state, dt);
      this.draw(s, dt, time, state);
    }
    for (const p of this.pets) this.stepPet(p, state, dt, time);
    this.stepGuestPets(state, dt, time);
    this.stepStray(state, dt, time);
  }

  // ---------- 溜進店裡的野貓 ----------

  private stray: { pet: Pet; x: number; y: number; angle: number; icon: number; day: number } | null = null;

  /** 跟著規則裡野貓的位置走；事件結束後自己走出門口 */
  private stepStray(state: GameState, dt: number, time: number): void {
    const inc = state.incident;
    const inside = state.phase === 'open' && inc?.id === 'stray' && inc.started;
    if (!inside) {
      if (this.stray) this.dropStray();
      return;
    }
    if (!this.stray || this.stray.day !== state.day) {
      if (this.stray) this.dropStray();
      const pet = new Pet('stray');
      pet.scale.setScalar(0.85 * SHOP_SCALE);
      this.scene.add(pet);
      this.stray = { pet, x: inc.x, y: inc.y, angle: CAMERA_ANGLE, icon: 2, day: state.day };
    }
    const g = this.stray;
    const target = inc.over ? DOOR : { x: inc.x, y: inc.y };
    const left = far(g, target);
    let mood: PetMood = inc.solved && !inc.over ? 'happy' : 'sit';
    if (left > 0.05) {
      const move = Math.min(left, (inc.over ? 2.2 : 3) * dt);
      g.angle = toward(g, target);
      g.x += ((target.x - g.x) / left) * move;
      g.y += ((target.y - g.y) / left) * move;
      mood = 'walk';
    } else if (inc.over) {
      this.dropStray();
      return;
    } else {
      g.icon -= dt;
      if (g.icon <= 0) {
        g.icon = random(2.5, 4.5);
        this.events.emote(g, 0.8, pick(['🐾', '😺', '❔']));
      }
    }
    g.pet.position.set(g.x, 0.02, g.y);
    const turn = Math.atan2(Math.sin(g.angle - g.pet.rotation.y), Math.cos(g.angle - g.pet.rotation.y));
    g.pet.rotation.y += turn * Math.min(1, dt * 10);
    g.pet.animate(time, mood);
  }

  private dropStray(): void {
    const g = this.stray!;
    this.scene.remove(g.pet);
    g.pet.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    this.stray = null;
  }

  // ---------- 客人的寵物 ----------

  /** 座位旁邊、走得到的地方 */
  private besideSeat(seat: number): Point {
    let at = this.beside.get(seat);
    if (!at) {
      const spot = chair(this.layout!.tables[seat]!);
      at = this.nearest(this.layout!.tables[seat]!.turn ? spotOn(this.layout!.tables[seat]!, -0.4, 1.1) : { x: spot.x + 0.55, y: spot.y + 0.55 });
      this.beside.set(seat, at);
    }
    return at;
  }

  /** 主人走出店門了，寵物也交給街上（scene/street.ts） */
  releasePet(key: string): Pet | undefined {
    const g = this.guestPets.get(key);
    this.guestPets.delete(key);
    return g?.pet;
  }

  private stepGuestPets(state: GameState, dt: number, time: number): void {
    for (const g of this.guestPets.values()) g.seen = false;
    for (const c of state.customers) {
      if (!c.pet) continue;
      const key = `${state.day}-${c.id}`;
      let g = this.guestPets.get(key);
      if (!g) {
        g = { path: [], pet: new Pet(c.pet as GuestPetId), x: this.events.whereIs(c).x - 0.5, y: this.events.whereIs(c).y + 0.3, h: this.events.floor(c.x, c.y), lost: 0, angle: CAMERA_ANGLE, mood: 'walk', seen: true, icon: random(2, 5), deed: null, bored: random(2, 6), did: null };
        g.pet.scale.setScalar(0.9 * SHOP_SCALE);
        this.scene.add(g.pet);
        this.guestPets.set(key, g);
      }
      g.seen = true;
      g.lost = 0;
      if (this.stepCuddle(g, dt, time)) continue;
      const owner = this.events.whereIs(c);
      const sitting = c.seat !== null && c.path.length === 0 && c.state !== 'leaving' && c.state !== 'shopping' && !owner.late;
      // 走路時跟在主人斜後方；主人坐下就去桌邊趴著。
      const next = c.path[0];
      const heading = owner.late ? owner.heading : next ? Math.atan2(next.x - c.x, next.y - c.y) : 0.5;
      const target = sitting ? this.besideSeat(c.seat!) : { x: owner.x - Math.sin(heading) * 0.55 + Math.cos(heading) * 0.22, y: owner.y - Math.cos(heading) * 0.55 - Math.sin(heading) * 0.22 };
      const left = far(g, target);
      if (left > 4) Object.assign(g, target);
      else if (left > 0.06) {
        const move = Math.min(left, Math.max(2.4, left * 3) * dt);
        g.angle = toward(g, target);
        g.x += ((target.x - g.x) / left) * move;
        g.y += ((target.y - g.y) / left) * move;
        g.mood = 'walk';
      } else {
        // 店裡的寵物跑來一起玩就很開心
        const friend = this.pets.some((p) => p.path.length === 0 && far(p, g!) < 1.3);
        g.mood = friend ? 'happy' : c.state === 'eating' ? 'sleep' : 'sit';
        g.angle = friend ? CAMERA_ANGLE : sitting ? CAMERA_ANGLE : g.angle;
        g.icon -= dt;
        if (g.icon <= 0) {
          g.icon = friend ? 1.4 : random(5, 9);
          this.events.emote(g, 0.85, friend ? pick(['💕', '🐾', '✨']) : g.mood === 'sleep' ? '💤' : '🐾');
        }
      }
      g.h += (this.events.floor(g.x, g.y) - 0.01 - g.h) * Math.min(1, dt * 10);
      g.pet.position.set(g.x, g.h, g.y);
      const turn = Math.atan2(Math.sin(g.angle - g.pet.rotation.y), Math.cos(g.angle - g.pet.rotation.y));
      g.pet.rotation.y += turn * Math.min(1, dt * 10);
      g.pet.watch(g.mood === 'sleep' || g.mood === 'walk' ? null : (this.someoneNear(g, state, time, 2.4) ?? c), dt);
      g.pet.animate(time, g.mood, this.potter(g, g.mood === 'sit', false, dt, time));
    }
    for (const [key, g] of [...this.guestPets]) {
      // 主人剛走出門：等一下看街上要不要接手
      if (g.seen || (g.lost += dt) < 0.12) continue;
      this.scene.remove(g.pet);
      this.guestPets.delete(key);
    }
  }

  /** 已經看過的新餐點，同一份只跑一趟廚房 */
  private readonly started = new WeakSet<Slot>();

  /** 被派去備料的人正在顧哪一台 */
  private readonly tending: Partial<Record<StationId, MachineId | undefined>> = {};

  /** 跑去一台機器前做事，做完再回吧台 */
  private headTo(s: Staff, tool: MachineId, chore: ChoreId, work: number): void {
    const { x, y } = atMachine(machineAt(this.layout!, tool));
    const at = { x: x + SIDE_STEP, y };
    s.trip = { at, chore, work, back: false };
    s.path = findPath(this.layout!.nav, s, [at]);
  }

  /** 擴建後店員整份自動做：有新的一份開始做，就先跑去廚房的機器前做一下再回來。回傳 true 代表正在跑這一趟。 */
  private kitchenTrip(s: Staff, state: GameState, dt: number): boolean {
    if (s.id === 'helper' || !s.home || !this.layout || state.phase !== 'open') return false;
    const id = s.id;
    if (!s.trip && !s.out && LEVELS[state.shop.level]!.auto.includes(id)) {
      const fresh = state.stations[id].filter((slot): slot is Slot => slot !== null && slot.left > 0 && !this.started.has(slot));
      for (const slot of fresh) this.started.add(slot);
      const all = TOOLS[id].filter((m) => machinesOn(state.menuDay).includes(m));
      // 被派去備料：剛開的那台就是要去的地方
      const mine = all.find((m) => state.machines[m]?.by === id && state.machines[m]!.left > 0);
      if (mine !== this.tending[id]) {
        this.tending[id] = mine;
        if (mine) this.headTo(s, mine, startChore(mine), random(2, 3));
      } else if (fresh.length > 0 && all.length > 0) {
        // 做這道餐點真的會用到的機器優先
        const right = all.filter((m) => fresh.some((slot) => machinesFor(slot.item).includes(m)));
        const tools = right.length > 0 ? right : all;
        const tool = pick(tools);
        const recipe = pick(recipesOn(tool, state.menuDay));
        this.headTo(s, tool, Math.random() < 0.5 ? startChore(tool) : collectChore(tool, recipe), random(1.6, 2.4));
      }
    }
    const trip = s.trip;
    if (!trip) return false;
    s.walking = advance(s, HURRY * dt);
    if (s.walking) {
      s.act = undefined;
      s.mood = 'smile';
      return true;
    }
    if (!trip.back) {
      s.act = undefined;
      s.angle = SIDE_ANGLE;
      trip.work -= dt;
      if (trip.work <= 0) {
        trip.back = true;
        s.path = [...findPath(this.layout.nav, s, [s.home]), s.home];
      }
      return true;
    }
    s.trip = null;
    s.angle = CAMERA_ANGLE;
    s.act = undefined;
    return false;
  }

  /** 沒單的時候，一位店員走到另一位旁邊，兩個人靠著吧台聊天；有單進來就各自回去 */
  private chat: { from: Staff; to: Staff; left: number } | null = null;

  private isBusy(s: Staff, state: GameState): boolean {
    return state.phase === 'open' && s.id !== 'helper' && state.stations[s.id].some((slot) => slot && slot.left > 0);
  }

  /** 正在聊天就照聊天的站；回傳 true 就不做別的 */
  private gossip(s: Staff, state: GameState, dt: number): boolean {
    const { chat } = this;
    if (!chat || (s !== chat.from && s !== chat.to)) return false;
    const { from, to } = chat;
    chat.left -= dt / 2;
    if (chat.left <= 0 || [from, to].some((one) => this.isBusy(one, state) || one.trip || one.out || one.hello > 0 || one.emote)) {
      this.chat = null;
      from.path = from.out || !from.home ? from.path : [from.home];
      from.fiddle = to.fiddle = null;
      from.wait = to.wait = random(5, 9);
      return false;
    }
    s.act = undefined;
    if (advance(s, STROLL * dt)) s.walking = true;
    else {
      const side = Math.sign((s === from ? to : from).x - s.x);
      s.angle = CAMERA_ANGLE * 0.4 + side * 0.55;
      s.fiddle = from.path.length > 0 ? null : s === from ? 'lounge' : s.id === 'drink' ? 'polish' : 'lounge';
      s.mood = Math.sin(chat.left * 1.7) > 0.5 ? 'laugh' : 'smile';
    }
    return true;
  }

  /** 兩個人都在吧台裡、手上沒事，就聊一下 */
  private meet(s: Staff, state: GameState): boolean {
    const other = this.staff.find((one) => one !== s && one.id !== 'helper' && one.home);
    if (this.chat || !other || !s.home || s.id === 'helper' || other.out || other.path.length > 0 || other.trip || this.isBusy(other, state) || other.emote || other.hello > 0) return false;
    this.chat = { from: s, to: other, left: random(6, 10) };
    s.path = [{ x: other.home!.x + Math.sign(s.x - other.home!.x) * 0.78, y: s.home.y }];
    return true;
  }

  private stepStaff(s: Staff, state: GameState, dt: number): void {
    const open = state.phase === 'open';
    const busy = open && s.id !== 'helper' && state.stations[s.id].some((slot) => slot && slot.left > 0);
    s.walking = false;
    if (this.kitchenTrip(s, state, dt)) return;
    if (this.gossip(s, state, dt)) return;
    if (s.emote) {
      // 回應玩家：停下來面向玩家做動作
      s.angle = toward(s, s.emote.face);
      if (s.emote.delay > 0) s.emote.delay -= dt;
      else s.emote.left -= dt;
      if (s.emote.left <= 0) s.emote = null;
      return;
    }
    if (busy && s.out) this.recall(s);
    else if (s.hello > 0) {
      s.hello -= dt;
      s.angle = CAMERA_ANGLE;
      return;
    }
    if (advance(s, (busy ? HURRY : STROLL) * dt)) {
      s.walking = true;
      s.act = undefined;
      if (s.path.length > 0) return;
      const visit = this.visits.get(s);
      if (!visit) {
        // 回到吧台了
        s.out = s.home === null;
        s.wait = open ? random(5, 11) : random(3, 7);
        s.angle = CAMERA_ANGLE;
        s.mood = 'calm';
        return;
      }
      s.wait = visit.seconds;
      s.act = visit.act;
      s.since = 0;
      s.mood = visit.mood;
      s.angle = toward(s, visit.face);
      this.events.emote(s, 1.88, visit.icon);
      visit.arrive?.();
      return;
    }
    if (!s.out) {
      s.act = busy ? 'work' : undefined;
      s.mood = busy ? 'smile' : 'calm';
      if (busy) s.wait = Math.max(s.wait, 2.5);
      // 手上沒單：擦擦吧台、擦亮杯子、把蛋糕排整齊
      if (busy) s.fiddle = null;
      else if ((s.idle -= dt) <= 0) {
        s.fiddle = s.fiddle ? null : pick(s.id === 'dessert' ? (['arrange', 'arrange', 'wipe'] as const) : (['polish', 'polish', 'wipe'] as const));
        s.idle = s.fiddle === 'polish' ? 7.2 : s.fiddle ? random(3.6, 5.4) : random(1.5, 3.5);
        s.angle = CAMERA_ANGLE;
      }
    } else s.fiddle = null;
    s.wait -= dt;
    if (s.wait > 0) return;
    if (!s.out && s.home && Math.random() < 0.45 && this.meet(s, state)) return;
    if (s.out && s.home && Math.random() < (open ? 0.5 : 0.2)) return this.recall(s);
    this.leave(s, state);
  }

  /** 回吧台；還在通道裡就直接往回走。 */
  private recall(s: Staff): void {
    if (!s.home || !this.layout) return;
    if (this.visits.get(s) === undefined && s.path.length > 0) return; // 已經在回去的路上
    this.visits.delete(s);
    const back = [{ x: s.gap, y: LANE }, s.home];
    s.path = s.y < LANE + 0.1 ? [s.home] : s.y < FRONT - 0.2 ? back : [...findPath(this.layout.nav, s, [{ x: s.gap, y: FRONT }]), ...back];
    s.act = undefined;
  }

  private leave(s: Staff, state: GameState): void {
    const visit = this.choose(s, state);
    if (!visit || !this.layout) return void (s.wait = 2);
    const front = { x: s.gap, y: FRONT };
    s.path = s.out || !s.home ? findPath(this.layout.nav, s, [visit.at]) : [{ x: s.gap, y: LANE }, front, ...findPath(this.layout.nav, front, [visit.at])];
    s.out = true;
    s.mood = 'smile';
    this.visits.set(s, visit);
  }

  /** 接下來要去哪裡做什麼 */
  private choose(s: Staff, state: GameState): Visit | null {
    const layout = this.layout!;
    const { items, tables, shelves } = layout;
    const options: Visit[] = [];
    const guest = state.customers.filter((c) => c.state === 'eating');
    if (guest.length > 0) {
      const table = tables[pick(guest).seat!]!;
      const face = chair(table);
      const visit: Visit = { at: this.nearest(spotOn(table, 0, 1.15)), face, act: 'wave', mood: 'smile', icon: '😊', seconds: 3.5 };
      options.push(visit, visit);
    }
    const pet = this.pets.find((p) => p.path.length === 0 && p.love <= 0);
    if (pet) {
      const at = this.nearest({ x: pet.x + 0.6, y: pet.y + 0.1 });
      const cuddle = () => {
        if (far(pet, at) > 1.2) return;
        pet.path = [];
        pet.love = 3;
        pet.icon = 0.3;
      };
      options.push({ at, face: pet, act: 'pat', mood: 'happy', icon: '💗', seconds: 3.5, arrive: cuddle });
    }
    // 沒有聲音的互動家具才自己玩，不然會突然安靜地彈琴。
    const toys = items.flatMap((item, i) => (!item.away && ['spin', 'hop', 'launch', 'float', 'stargaze', 'rock', 'wish'].includes(KINDS[item.kind].play ?? '') ? [i] : []));
    if (toys.length > 0) {
      const index = pick(toys);
      const [x0, , x1, y1] = boxOf(items[index]!);
      options.push({ at: this.nearest({ x: (x0 + x1) / 2, y: y1 + 0.4 }), face: items[index]!, act: 'cheer', mood: 'happy', icon: '✨', seconds: 3, arrive: () => this.events.play(index) });
    }
    if (shelves.length > 0) {
      const shelf = pick(shelves);
      options.push({ at: pick(shelf.spots), face: items[shelf.index]!, act: 'work', mood: 'smile', icon: '✨', seconds: 4 });
    }
    const spot = this.spot();
    const stretch = pick([
      { act: 'cheer', mood: 'happy', icon: '🙆' },
      { act: 'think', mood: 'calm', icon: '💭' },
      { act: undefined, mood: 'wink', icon: '🎵' },
      { act: 'stretch', mood: 'sleepy', icon: '🥱' },
      { act: 'spin', mood: 'laugh', icon: '💫' },
      { act: 'peace', mood: 'wink', icon: '✌️' },
      { act: 'proud', mood: 'smug', icon: '😎' },
      { act: 'jump', mood: 'happy', icon: '🎶' },
    ] as const);
    options.push({ at: spot, face: { x: spot.x + 0.4, y: spot.y + 1 }, seconds: random(2.5, 4), ...stretch });
    const choice = pick(options);
    return far(choice.at, s) > 0.2 ? choice : null;
  }

  /** 附近的店長；看一陣子就看看別的地方 */
  private someoneNear(at: Point, state: GameState, time: number, range: number): Point | null {
    if ((time * 0.13 + at.x * 0.07) % 1 > 0.7) return null;
    let [found, best]: [Point | null, number] = [null, range];
    for (const p of state.players) if (p.id !== 'helper' && far(p, at) < best) [found, best] = [p, far(p, at)];
    return found;
  }

  /** 手上在忙什麼：廚房的機器、吧台上正在做的餐點、整理貨架 */
  private doing(s: Staff, state: GameState): ChoreId | null {
    if (s.walking) return null;
    if (s.trip) return s.trip.back ? null : s.trip.chore;
    if (s.fiddle) return s.fiddle;
    if (s.act !== 'work') return null;
    if (s.out || s.id === 'helper') return 'tidy';
    const slot = state.stations[s.id].find((one) => one && one.left > 0);
    return slot ? counterChore(slot.item) : null;
  }

  private draw(s: Staff, dt: number, time: number, state: GameState): void {
    const { person } = s;
    if (!person) return;
    // 吧台後面那條走道有墊高；廚房裡站地板上。
    const inside = s.y < COUNTER_Y - 0.3 && s.y > COUNTER_Y - 1.2;
    // 在吧台做餐點時站上小凳子，手才不會被檯面上的東西擋住。
    const step = inside && s.chore ? 0.34 : inside ? 0.12 : 0.03;
    person.position.set(s.x, person.position.y + (step - person.position.y) * Math.min(1, dt * 10), s.y);
    person.turn(s.angle, dt);
    const hello = s.hello > 0;
    s.since += dt;
    const emote = s.emote && s.emote.delay <= 0 ? EMOTES[s.emote.id] : null;
    if (emote) {
      person.animate(time, { act: emote.act, mood: emote.mood, since: emote.seconds - s.emote!.left });
      return;
    }
    const doing = hello ? null : this.doing(s, state);
    s.chore = doing ? { id: doing, t: s.chore?.id === doing ? s.chore.t + dt : 0 } : null;
    const dance = this.events.isMusicOn() && !s.walking && !s.act && !doing;
    const partner = this.chat?.from === s ? this.chat.to : this.chat?.to === s ? this.chat.from : null;
    const near = partner && !s.walking ? partner : s.walking || doing ? null : this.someoneNear(s, state, time, 4.5);
    // 聊天時輪流說話
    const saying = partner !== null && !s.walking && this.chat!.from.path.length === 0 && Math.sin(time * 1.2) > 0 === (this.chat!.from === s);
    person.animate(time, {
      chore: s.chore,
      look: near && { x: near.x, y: EYE_HEIGHT, z: near.y },
      walking: s.walking,
      act: hello ? 'wave' : dance ? 'dance' : s.act,
      talk: hello || s.act === 'wave' || saying,
      mood: hello || dance ? 'smile' : s.walking && state.phase === 'open' && s.mood === 'calm' ? 'smile' : s.mood,
      since: s.since,
    });
  }

  // ---------- 寵物 ----------

  private stepPet(p: PetBody, state: GameState, dt: number, time: number): void {
    if (this.stepCuddle(p, dt, time)) return;
    const loved = p.love > 0;
    if (advance(p, (loved || p.back ? 4.6 : 1.5) * dt)) {
      p.mood = 'walk';
      if (p.path.length === 0 && p.back) {
        // 撿到球了，叼著跑回來。
        this.events.emote(p, 0.95, '🎾');
        p.path = far(p, p.back) > 0.2 ? findPath(this.layout!.nav, p, [p.back]) : [];
        p.back = undefined;
        p.love = 3.5;
      } else if (p.path.length === 0 && p.bed) {
        // 走到寵物用品旁邊，跳上去趴著
        Object.assign(p, p.bed.at);
        p.bed.on = true;
        p.wait = random(9, 18);
        p.mood = Math.random() < 0.6 ? 'sleep' : 'sit';
        p.angle = CAMERA_ANGLE;
        this.events.emote(p, 0.95 + p.bed.h, pick(['💗', '✨', '💤']));
      } else if (p.path.length === 0) {
        p.wait = random(4, 10);
        p.mood = pick(['sit', 'sit', 'stand'] as const);
      }
    } else if (loved) {
      p.love -= dt;
      p.mood = 'happy';
      p.angle = this.facing(p);
      if (p.love <= 0) {
        p.mood = 'sit';
        // 有人坐著陪牠，就多待一下
        p.wait = this.sitter ? random(10, 22) : random(3, 6);
      }
    } else {
      p.wait -= dt;
      if (p.wait <= 0) this.wander(p, state);
    }
    // 頭上偶爾冒出小圖示
    p.icon -= dt;
    if (p.icon <= 0) {
      if (loved && p.path.length === 0) this.events.emote(p, 0.95, pick(['💗', '💕', '✨']));
      else if (p.mood === 'sleep') this.events.emote(p, 0.6, '💤');
      p.icon = loved ? 0.9 : 2.6;
    }
    p.pet.position.set(p.x, 0.02 + (p.bed?.on ? p.bed.h : 0), p.y);
    const turn = Math.atan2(Math.sin(p.angle - p.pet.rotation.y), Math.cos(p.angle - p.pet.rotation.y));
    p.pet.rotation.y += turn * Math.min(1, dt * 10);
    p.pet.watch(p.mood === 'sleep' ? null : this.someoneNear(p, state, time, 3.2), dt);
    const calm = !loved && p.path.length === 0 && p.wait > 0 && p.mood !== 'walk' && p.mood !== 'sleep' && p.mood !== 'happy';
    const deed = this.potter(p, calm, p.bed?.on === true, dt, time);
    // 做到一半不要突然走掉
    if (deed) p.wait = Math.max(p.wait, 0.5);
    p.pet.animate(time, p.mood, deed);
  }

  /** 寵物閒著的時候自己找事做；回傳正在做什麼、做了幾秒 */
  private potter(p: Pick<PetBody, 'pet' | 'deed' | 'bored' | 'did' | 'angle'>, calm: boolean, cosy: boolean, dt: number, time: number): { id: AnticId; t: number } | null {
    if (p.deed) {
      const t = time - p.deed.from;
      if (calm && t < antic(p.deed.id).seconds) return { id: p.deed.id, t };
      p.deed = null;
      p.bored = random(3, 8);
      return null;
    }
    if (!calm || (p.bored -= dt) > 0) return null;
    const id = pickAntic(p.pet.habit, cosy, p.did);
    p.did = id;
    p.deed = { id, from: time };
    // 稍微轉向鏡頭，臉和手的動作才看得到
    if (!cosy) p.angle = CAMERA_ANGLE + random(-0.8, 0.8);
    return { id, t: 0 };
  }

  /** 從寵物用品上跳下來，回到旁邊走得到的格子 */
  private hopDown(p: PetBody): void {
    if (p.cuddle && p.cuddle.hop > 0) Object.assign(p, p.cuddle.from);
    p.cuddle = undefined;
    if (p.bed?.on) Object.assign(p, p.bed.from);
    p.bed = undefined;
  }

  /** 店裡擺了適合這隻寵物、還沒有別隻佔著的寵物用品 */
  private freeBeds(p: PetBody): { from: Point; at: Point; h: number }[] {
    const kind = PETS[p.id].kind;
    return this.layout!.items.flatMap((item) => {
      const rest = KINDS[item.kind].rest;
      if (!rest || item.away || (rest.for !== 'any' && rest.for !== (kind === 'critter' ? 'dog' : kind))) return [];
      return rest.spots.flatMap(([sx, h, sy]) => {
        const at = spotOn(item, sx, sy);
        if (this.pets.some((o) => o !== p && o.bed && far(o.bed.at, at) < 0.2)) return [];
        const from = this.nearest(at);
        return far(from, at) < 1.6 ? [{ from, at, h }] : [];
      });
    });
  }

  private wander(p: PetBody, state: GameState): void {
    const layout = this.layout!;
    this.hopDown(p);
    const beds = this.freeBeds(p);
    if (beds.length > 0 && Math.random() < 0.35) {
      const bed = pick(beds);
      p.path = far(p, bed.from) > 0.2 ? findPath(layout.nav, p, [bed.from]) : [];
      p.bed = { ...bed, on: false };
      if (p.path.length === 0) p.wait = 0.01;
      p.mood = 'walk';
      return;
    }
    const go = (at: Point) => {
      p.path = far(p, at) > 0.2 ? findPath(layout.nav, p, [at]) : [];
      p.wait = random(4, 9);
    };
    const seated = state.customers.filter((c) => c.seat !== null && c.path.length === 0 && c.state !== 'leaving');
    const dice = Math.random();
    // 睡一下：壁爐前只睡得下一隻，其他的原地睡。
    if (dice < 0.2) {
      const hearth = this.nearest({ x: 0.9, y: 2.75 });
      if (!this.pets.some((o) => o !== p && far(o, hearth) < 0.9) && far(p, hearth) > 0.5) return go(hearth);
      p.mood = 'sleep';
      p.wait = random(8, 16);
    } else if (dice < 0.55 && seated.length > 0) {
      // 有客人帶寵物來，就跑去找牠玩
      const withPet = seated.filter((c) => c.pet);
      if (withPet.length > 0 && Math.random() < 0.7) {
        const friend = this.besideSeat(pick(withPet).seat!);
        go(this.nearest({ x: friend.x + random(-0.6, 0.6), y: friend.y + random(0.3, 0.7) }));
        return;
      }
      const seat = chair(layout.tables[pick(seated).seat!]!);
      go(this.nearest({ x: seat.x, y: seat.y + 1.2 }));
    } else if (dice < 0.7) {
      const friend = pick(state.players);
      go(this.nearest({ x: friend.x + random(-0.8, 0.8), y: friend.y + random(0.4, 0.9) }));
    } else go(this.spot());
  }

  // ---------- 位置 ----------

  /** 隨便一個走得到的地方；不擋在門口和排隊的地方。 */
  private spot(): Point {
    const open = this.cells.filter((c) => c.x > 2 && c.y > KITCHEN + 2.6);
    return pick(open.length > 0 ? open : [START]);
  }

  private nearest(to: Point): Point {
    let best: Point = START;
    let least = (START.x - to.x) ** 2 + (START.y - to.y) ** 2;
    for (const cell of this.cells) {
      const d = (cell.x - to.x) ** 2 + (cell.y - to.y) ** 2;
      if (d < least) [best, least] = [cell, d];
    }
    return best;
  }
}
