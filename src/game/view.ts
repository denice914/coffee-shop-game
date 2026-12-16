// 3D 店面：鏡頭、燈光、人物和餐點。只讀 state，不改遊戲內容。
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { COUNTER_HEIGHT, COUNTER_Y, ROOM, STATIONS, TABLES, TRASH, type Point } from './layout.ts';
import { MENU, type StationId } from './menu.ts';
import { FoodSpot, dirtyDishes } from './scene/food.ts';
import { Overlay, bubbleAt } from './scene/overlay.ts';
import { BAKER_LOOK, BARISTA_LOOK, CUSTOMER_LOOKS, Person, STAFF_LOOK } from './scene/people.ts';
import { buildCity, type Place } from './scene/city.ts';
import { buildRoom, type Room } from './scene/room.ts';
import { customerAt, type Action, type GameEvent, type GameState } from './sim.ts';

export type Hit = { kind: 'menu'; station: StationId } | Action;

interface Actor {
  person: Person;
  x: number;
  y: number;
  seen: boolean;
}

const YAW = 0.42;
const PITCH = 0.52;
const FOV = 24;
/** 坐下時面向桌子，身體略轉向鏡頭才看得到臉 */
const SIT_ANGLE = 1.25;
const STATION_IDS = Object.keys(STATIONS) as StationId[];

export class View {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 2, 1, 120);
  private readonly background = new THREE.Color();
  private readonly sun = new THREE.DirectionalLight('#ffe9c4', 2.35);
  private readonly sky = new THREE.HemisphereLight('#f4ecff', '#ff9f7a', 0.8);
  private readonly lamps: THREE.PointLight[];
  private readonly place: Place;
  private readonly room: Room;
  private readonly overlay: Overlay;
  private readonly people = new Map<string, Actor>();
  private readonly helpers: Record<StationId, Person>;
  private readonly slots: Record<StationId, FoodSpot[]>;
  private readonly served: FoodSpot[][];
  private readonly dishes: THREE.Mesh[];
  private readonly ray = new THREE.Raycaster();
  private readonly canvas: HTMLCanvasElement;
  private time = 0;
  private width = 0;
  private height = 0;
  private ratio = Math.min(window.devicePixelRatio || 1, 2);
  private slow = 0;

  constructor(canvas: HTMLCanvasElement, overlay: HTMLCanvasElement) {
    this.canvas = canvas;
    this.overlay = new Overlay(overlay, (point, height) => this.toScreen(point, height));
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.background = this.background;

    this.sun.position.set(13, 13, 11);
    this.sun.target.position.set(7, 0, 3);
    this.sun.castShadow = true;
    const { shadow } = this.sun;
    shadow.mapSize.set(2048, 2048);
    shadow.bias = -0.0004;
    shadow.normalBias = 0.03;
    shadow.radius = 4;
    Object.assign(shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 2, far: 34 });
    this.lamps = [[3.5, 2.4], [9, 2.4], [6.3, 5], [11.5, 5]].map(([x, z]) => {
      const lamp = new THREE.PointLight('#ffb55a', 0, 9, 1.6);
      lamp.position.set(x!, 2.6, z!);
      return lamp;
    });
    this.place = buildCity();
    this.room = buildRoom(this.place.window);
    this.scene.add(this.sun, this.sun.target, this.sky, ...this.lamps, this.place.root, this.room.root);

    this.helpers = { drink: new Person(BARISTA_LOOK), dessert: new Person(BAKER_LOOK) };
    this.helpers.drink.position.set(4.35, 0.12, 0.52);
    this.helpers.dessert.position.set(9.45, 0.12, 0.52);
    this.scene.add(this.helpers.drink, this.helpers.dessert);

    const spot = (x: number, height: number, y: number, size: number): FoodSpot => {
      const s = new FoodSpot();
      s.position.set(x, height, y);
      s.scale.setScalar(size);
      this.scene.add(s);
      return s;
    };
    const counterSpots = (id: StationId) => STATIONS[id].slots.map((x) => spot(x, COUNTER_HEIGHT + 0.04, COUNTER_Y + 0.1, 1));
    this.slots = { drink: counterSpots('drink'), dessert: counterSpots('dessert') };
    this.served = TABLES.map((t) => [0.3, -0.12].map((dz) => spot(t.x - 0.12, 0.69, t.y + dz, 1.15)));
    const dirty = dirtyDishes();
    this.dishes = TABLES.map((t) => {
      const mesh = dirty.mesh();
      mesh.position.set(t.x, 0.69, t.y + 0.1);
      this.scene.add(mesh);
      return mesh;
    });
  }

  addEvents(events: GameEvent[]): void {
    this.overlay.addEvents(events);
  }

  /** 店內座標加高度，換成螢幕座標（CSS 像素）。 */
  toScreen({ x, y }: Point, height = 0): Point {
    const v = new THREE.Vector3(x, height, y).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.width, y: ((1 - v.y) / 2) * this.height };
  }

  draw(state: GameState, dt: number): void {
    this.time += dt;
    this.adapt(dt);
    this.resize();
    this.lighting(state.phase === 'closed');
    this.updatePeople(state, dt);
    this.updateThings(state);
    this.renderer.render(this.scene, this.camera);
    this.overlay.draw(state, dt);
  }

  // ---------- 鏡頭與效能 ----------

  private resize(): void {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if ((w === this.width && h === this.height) || !w || !h) return;
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.overlay.resize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.frameRoom();
  }

  /** 手機跑不動時，自動降低 3D 的解析度（文字和泡泡不受影響）。 */
  private adapt(dt: number): void {
    this.slow = dt > 1 / 34 && dt < 0.1 ? this.slow + dt : Math.max(0, this.slow - dt * 0.5);
    if (this.slow < 2 || this.ratio <= 1) return;
    this.slow = 0;
    this.ratio = Math.max(1, this.ratio - 0.35);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.width, this.height, false);
  }

  /** 調整鏡頭距離和位置，讓能互動的東西都留在畫面內。 */
  private frameRoom(): void {
    const away = new THREE.Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH));
    const right = new THREE.Vector3(Math.cos(YAW), 0, -Math.sin(YAW));
    const up = new THREE.Vector3().crossVectors(away, right);
    const mustSee = [
      [0.2, 1.9, 1.4], [0.2, 0, 6.8], [2.4, 3.6, 0], [12.6, 3.4, 0], [13.1, 0.7, 1.3], [12.3, 0, 5.6], [9, 0, 6.9],
    ] as const;
    const target = new THREE.Vector3(ROOM.width / 2, 0.5, ROOM.depth / 2);
    let distance = 26;
    for (let i = 0; i < 24; i++) {
      this.camera.position.copy(target).addScaledVector(away, distance);
      this.camera.lookAt(target);
      this.camera.updateMatrixWorld(true);
      const points = mustSee.map((p) => new THREE.Vector3(...p).project(this.camera));
      const xs = points.map((p) => p.x);
      const ys = points.map((p) => p.y);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const halfHeight = Math.tan((FOV * Math.PI) / 360) * distance;
      target.addScaledVector(right, ((x0 + x1) / 2) * halfHeight * this.camera.aspect);
      target.addScaledVector(up, ((y0 + y1) / 2 + 0.02) * halfHeight);
      distance *= Math.max((x1 - x0) / 1.94, (y1 - y0) / 1.86) * 0.5 + 0.5;
    }
  }

  private lighting(night: boolean): void {
    this.background.set(night ? this.place.night : this.place.day);
    this.place.update(this.time, night);
    this.room.views.day.visible = !night;
    this.room.views.night.visible = night;
    this.sun.color.set(night ? '#8a90ff' : '#ffe9c4');
    this.sun.intensity = night ? 0.85 : 2.35;
    this.sky.intensity = night ? 0.45 : 0.8;
    this.scene.environmentIntensity = night ? 0.12 : 0.28;
    for (const lamp of this.lamps) lamp.intensity = night ? 8 : 0;
    this.room.glow.emissiveIntensity = night ? 2.2 : 0.6;
    this.room.ember.emissiveIntensity = 1.3 + Math.sin(this.time * 7) * 0.25;
  }

  // ---------- 人物與餐點 ----------

  private actor(key: string, create: () => Person, at: Point): Actor {
    let actor = this.people.get(key);
    if (!actor) {
      actor = { person: create(), x: at.x, y: at.y, seen: true };
      this.scene.add(actor.person);
      this.people.set(key, actor);
    }
    actor.seen = true;
    return actor;
  }

  private updatePeople(state: GameState, dt: number): void {
    for (const actor of this.people.values()) actor.seen = false;

    for (const c of state.customers) {
      // 每天的客人編號會重來，所以連同日期一起當名字。
      const look = CUSTOMER_LOOKS[c.look % CUSTOMER_LOOKS.length]!;
      const actor = this.actor(`c${state.day}-${c.id}`, () => new Person(look), c);
      const sitting = c.seat !== null && c.path.length === 0 && c.state !== 'leaving';
      const walking = this.moveActor(actor, c, sitting ? SIT_ANGLE : 0.5, dt);
      actor.person.animate(this.time, {
        walking,
        sitting,
        headTurn: sitting ? YAW - SIT_ANGLE + 0.25 : 0,
        waving: c.state === 'ready',
        working: c.state === 'eating',
        mood: c.angry || c.patience < 0.25 ? 'angry' : c.state === 'eating' ? 'happy' : 'calm',
      });
    }

    for (const p of state.players) {
      const actor = this.actor(`p-${p.id}`, () => new Person(STAFF_LOOK), p);
      const task = p.tasks[0];
      const facing = p.busy > 0 && task ? (task.kind === 'table' ? 0 : Math.PI) : 0.3;
      const walking = this.moveActor(actor, p, facing, dt);
      const carrying = p.hands.length > 0;
      actor.person.hands.forEach((hand, i) => hand.show(p.hands[i] ?? null));
      actor.person.animate(this.time, { walking, carrying, working: p.busy > 0, mood: carrying ? 'happy' : 'calm' });
    }

    for (const [key, actor] of this.people) {
      if (actor.seen) continue;
      this.scene.remove(actor.person);
      this.people.delete(key);
    }
    for (const id of STATION_IDS) {
      const working = state.stations[id].some((slot) => slot && slot.left > 0);
      this.helpers[id].animate(this.time, { working, mood: working ? 'happy' : 'calm' });
    }
  }

  /** 移到新位置並慢慢轉向；回傳是否正在走路。 */
  private moveActor(actor: Actor, at: Point, restAngle: number, dt: number): boolean {
    const dx = at.x - actor.x;
    const dy = at.y - actor.y;
    // 遊戲每秒算 30 次、畫面可能更快，沒有新位置的那幾格沿用上次的走路狀態。
    const moved = Math.hypot(dx, dy) > 0.001;
    const { person } = actor;
    if (moved) person.movedAt = this.time;
    const walking = this.time - person.movedAt < 0.07;
    if (moved) person.heading = Math.atan2(dx, dy);
    const goal = walking ? person.heading : restAngle;
    const turn = Math.atan2(Math.sin(goal - person.rotation.y), Math.cos(goal - person.rotation.y));
    person.rotation.y += turn * Math.min(1, dt * 12);
    person.position.set(at.x, 0.03, at.y);
    actor.x = at.x;
    actor.y = at.y;
    return walking;
  }

  private updateThings(state: GameState): void {
    for (const id of STATION_IDS) {
      this.slots[id].forEach((spot, i) => {
        const slot = state.stations[id][i];
        spot.show(slot?.item ?? null);
        if (!slot) return;
        const done = 1 - slot.left / MENU[slot.item].time;
        const ready = slot.left <= 0;
        spot.scale.setScalar(ready ? 1.45 : 0.45 + done * 0.6);
        spot.position.y = COUNTER_HEIGHT + 0.04 + (ready ? Math.abs(Math.sin(this.time * 4)) * 0.1 : 0);
        spot.rotation.y = ready ? this.time * 1.5 : 0;
      });
    }
    TABLES.forEach((_, seat) => {
      const served = customerAt(state, seat)?.order.filter((line) => line.served) ?? [];
      this.served[seat]!.forEach((spot, i) => spot.show(served[i]?.item ?? null));
      this.dishes[seat]!.visible = state.dirty[seat]!;
    });
  }

  // ---------- 點擊 ----------

  /** 點到什麼。用看不見的方塊判定，範圍比模型大，手指才好點。 */
  hitTest(state: GameState, clientX: number, clientY: number): Hit | null {
    const box = this.canvas.getBoundingClientRect();
    const at = { x: clientX - box.left, y: clientY - box.top };
    const bubble = bubbleAt((p, h) => this.toScreen(p, h), state, at);
    if (bubble) {
      // 小螢幕上泡泡會碰到吧台的餐點，這時算給比較近的那個。
      const gap = (p: Point) => Math.hypot(p.x - at.x, p.y - at.y);
      for (const id of STATION_IDS) {
        for (const [slot, x] of STATIONS[id].slots.entries()) {
          const dish = gap(this.toScreen({ x, y: COUNTER_Y }, COUNTER_HEIGHT + 0.1));
          if (state.stations[id][slot] && dish < 18 && dish < gap(bubble.center)) return { kind: 'pickup', station: id, slot };
        }
      }
      return { kind: 'table', seat: bubble.seat };
    }
    this.ray.setFromCamera(
      new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2),
      this.camera,
    );
    const { ray } = this.ray;
    const found: { hit: Hit; distance: number }[] = [];
    /** 方塊從地板開始，以 (x, y) 為中心附近。 */
    const test = (hit: Hit, x0: number, x1: number, y0: number, y1: number, top: number) => {
      const bounds = new THREE.Box3(new THREE.Vector3(x0, 0, y0), new THREE.Vector3(x1, top, y1));
      const at = ray.intersectBox(bounds, new THREE.Vector3());
      if (at) found.push({ hit, distance: Math.hypot(at.x - ray.origin.x, at.y - ray.origin.y, at.z - ray.origin.z) });
    };
    TABLES.forEach((t, seat) => {
      test({ kind: 'table', seat }, t.x - 1.6, t.x + 0.95, t.y - 0.95, t.y + 1, 0.9);
      if (customerAt(state, seat)) test({ kind: 'table', seat }, t.x - 1.5, t.x - 0.45, t.y - 0.4, t.y + 0.45, 1.75);
    });
    for (const id of STATION_IDS) {
      const { left, right, slots } = STATIONS[id];
      test({ kind: 'menu', station: id }, left, right, COUNTER_Y - 0.5, COUNTER_Y + 0.5, 1.9);
      slots.forEach((x, slot) => {
        if (state.stations[id][slot]) test({ kind: 'pickup', station: id, slot }, x - 0.5, x + 0.5, COUNTER_Y - 0.5, COUNTER_Y + 0.55, 1.95);
      });
    }
    test({ kind: 'trash' }, TRASH.x - 0.45, TRASH.x + 0.5, TRASH.y - 0.45, TRASH.y + 0.5, 1.1);
    found.sort((a, b) => a.distance - b.distance);
    return found[0]?.hit ?? null;
  }
}
