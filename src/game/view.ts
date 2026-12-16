// 3D 店面：鏡頭、燈光、人物和餐點。只讀 state，不改遊戲內容。
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { COUNTER_HEIGHT, COUNTER_Y, type Layout, type Point } from './layout.ts';
import type { StationId } from './menu.ts';
import { FoodSpot, dirtyDishes } from './scene/food.ts';
import { Overlay, bubbleAt } from './scene/overlay.ts';
import { BAKER_LOOK, BARISTA_LOOK, CUSTOMER_LOOKS, HELPER_LOOK, Person, STAFF_LOOK } from './scene/people.ts';
import { PLACE_BUILDERS, type Place } from './scene/place.ts';
import { buildRoom, type Room } from './scene/room.ts';
import { solid } from './scene/shape.ts';
import { layoutOf, type Shop } from './shop.ts';
import { HELPER, cookSeconds, customerAt, type Action, type GameEvent, type GameState } from './sim.ts';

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
const STATION_IDS: StationId[] = ['drink', 'dessert'];

/** 跟著店型和地點走的東西；擴建或搬家時整組重做。 */
interface Stage {
  shop: Shop;
  layout: Layout;
  root: THREE.Group;
  place: Place;
  room: Room;
  slots: Record<StationId, FoodSpot[]>;
  served: FoodSpot[][];
  dishes: THREE.Object3D[];
}

export class View {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 2, 1, 120);
  private readonly background = new THREE.Color();
  private readonly sun = new THREE.DirectionalLight('#ffe9c4', 2.35);
  private readonly sky = new THREE.HemisphereLight('#f4ecff', '#ff9f7a', 0.8);
  private readonly lamps: THREE.PointLight[];
  private stage: Stage;
  private readonly overlay: Overlay;
  private readonly people = new Map<string, Actor>();
  private readonly helpers: Record<StationId, Person>;
  private readonly ray = new THREE.Raycaster();
  private readonly canvas: HTMLCanvasElement;
  private time = 0;
  private width = 0;
  private height = 0;
  private ratio = Math.min(window.devicePixelRatio || 1, 2);
  private slow = 0;

  constructor(canvas: HTMLCanvasElement, overlay: HTMLCanvasElement, shop: Shop) {
    this.canvas = canvas;
    this.overlay = new Overlay(overlay, (point, height) => this.toScreen(point, height));
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.background = this.background;

    this.sun.castShadow = true;
    const { shadow } = this.sun;
    shadow.mapSize.set(2048, 2048);
    shadow.bias = -0.0004;
    shadow.normalBias = 0.03;
    shadow.radius = 4;
    this.lamps = Array.from({ length: 4 }, () => new THREE.PointLight('#ffb55a', 0, 9, 1.6));
    this.helpers = { drink: new Person(BARISTA_LOOK), dessert: new Person(BAKER_LOOK) };
    this.scene.add(this.sun, this.sun.target, this.sky, ...this.lamps, this.helpers.drink, this.helpers.dessert);
    this.stage = this.buildStage(shop);
  }

  // ---------- 店型和地點 ----------

  /** 擴建或搬家：拆掉舊的店面，照新的店型和地點重做。 */
  private setShop(shop: Shop): void {
    const { root } = this.stage;
    this.scene.remove(root);
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const { material } = object;
      if (material === solid) return;
      material.map?.dispose();
      material.dispose();
    });
    this.stage = this.buildStage(shop);
    this.frameRoom();
  }

  private buildStage(shop: Shop): Stage {
    const layout = layoutOf(shop);
    const { width, depth, stations, tables } = layout;
    const root = new THREE.Group();
    const place = PLACE_BUILDERS[shop.place](layout);
    const room = buildRoom(layout, place.theme, place.window);
    root.add(place.root, room.root);

    const spot = (x: number, height: number, y: number, size: number): FoodSpot => {
      const s = new FoodSpot();
      s.position.set(x, height, y);
      s.scale.setScalar(size);
      root.add(s);
      return s;
    };
    const counterSpots = (id: StationId) => stations[id].slots.map((x) => spot(x, COUNTER_HEIGHT + 0.04, COUNTER_Y + 0.1, 1));
    const dirty = dirtyDishes();
    const dishes = tables.map((t) => {
      const mesh = dirty.mesh();
      mesh.position.set(t.x, 0.69, t.y + 0.1);
      root.add(mesh);
      return mesh;
    });
    this.scene.add(root);

    // 太陽、吊燈和吧台人員跟著店面大小移動。
    this.sun.position.set(width / 2 + 6, 13, depth / 2 + 7.25);
    this.sun.target.position.set(width / 2, 0, depth / 2 - 0.75);
    const { camera } = this.sun.shadow;
    Object.assign(camera, { left: -width / 2 - 4, right: width / 2 + 4, top: depth / 2 + 4.25, bottom: -depth / 2 - 4.25, near: 2, far: 38 });
    camera.updateProjectionMatrix();
    const spots = [[0.25 * width, 2.4], [0.64 * width, 2.4], [0.45 * width, 0.67 * depth], [0.82 * width, 0.67 * depth]];
    spots.forEach(([x, z], i) => this.lamps[i]!.position.set(x!, 2.6, z!));
    this.helpers.drink.position.set(stations.drink.left + 1.95, 0.12, 0.52);
    this.helpers.dessert.position.set(stations.dessert.left + 2.15, 0.12, 0.52);

    return {
      shop: { ...shop },
      layout,
      root,
      place,
      room,
      slots: { drink: counterSpots('drink'), dessert: counterSpots('dessert') },
      served: tables.map((t) => [0.3, -0.12].map((dz) => spot(t.x - 0.12, 0.69, t.y + dz, 1.15))),
      dishes,
    };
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
    const { shop } = this.stage;
    if (shop.level !== state.shop.level || shop.place !== state.shop.place) this.setShop(state.shop);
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
    const { width, depth, tables } = this.stage.layout;
    const last = tables.at(-1)!;
    const mustSee = [
      [0.2, 1.9, 1.4], [0.2, 0, depth - 0.7], [2.4, 3.6, 0], [width - 1.4, 3.4, 0], [width - 0.9, 0.7, 1.3],
      [last.x + 0.8, 0, last.y + 0.85], [width - 5, 0, depth - 0.6],
    ] as const;
    const target = new THREE.Vector3(width / 2, 0.5, depth / 2);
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
    const { place, room } = this.stage;
    this.background.set(night ? place.night : place.day);
    place.update(this.time, night);
    room.views.day.visible = !night;
    room.views.night.visible = night;
    this.sun.color.set(night ? '#8a90ff' : '#ffe9c4');
    this.sun.intensity = night ? 0.85 : 2.35;
    this.sky.intensity = night ? 0.45 : 0.8;
    this.scene.environmentIntensity = night ? 0.12 : 0.28;
    for (const lamp of this.lamps) lamp.intensity = night ? 8 : 0;
    room.glow.emissiveIntensity = night ? 2.2 : 0.6;
    room.ember.emissiveIntensity = 1.3 + Math.sin(this.time * 7) * 0.25;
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
      const actor = this.actor(`p-${p.id}`, () => new Person(p.id === HELPER ? HELPER_LOOK : STAFF_LOOK), p);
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
    const { slots, served: plates, dishes, layout } = this.stage;
    for (const id of STATION_IDS) {
      slots[id].forEach((spot, i) => {
        const slot = state.stations[id][i];
        spot.show(slot?.item ?? null);
        if (!slot) return;
        const done = 1 - slot.left / cookSeconds(state.shop, slot.item);
        const ready = slot.left <= 0;
        spot.scale.setScalar(ready ? 1.45 : 0.45 + done * 0.6);
        spot.position.y = COUNTER_HEIGHT + 0.04 + (ready ? Math.abs(Math.sin(this.time * 4)) * 0.1 : 0);
        spot.rotation.y = ready ? this.time * 1.5 : 0;
      });
    }
    layout.tables.forEach((_, seat) => {
      const served = customerAt(state, seat)?.order.filter((line) => line.served) ?? [];
      plates[seat]!.forEach((spot, i) => spot.show(served[i]?.item ?? null));
      dishes[seat]!.visible = state.dirty[seat]!;
    });
  }

  // ---------- 點擊 ----------

  /** 點到什麼。用看不見的方塊判定，範圍比模型大，手指才好點。 */
  hitTest(state: GameState, clientX: number, clientY: number): Hit | null {
    const { tables, stations, trash } = this.stage.layout;
    const box = this.canvas.getBoundingClientRect();
    const at = { x: clientX - box.left, y: clientY - box.top };
    const bubble = bubbleAt((p, h) => this.toScreen(p, h), state, at);
    if (bubble) {
      // 小螢幕上泡泡會碰到吧台的餐點，這時算給比較近的那個。
      const gap = (p: Point) => Math.hypot(p.x - at.x, p.y - at.y);
      for (const id of STATION_IDS) {
        for (const [slot, x] of stations[id].slots.entries()) {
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
    tables.forEach((t, seat) => {
      test({ kind: 'table', seat }, t.x - 1.6, t.x + 0.95, t.y - 0.95, t.y + 1, 0.9);
      if (customerAt(state, seat)) test({ kind: 'table', seat }, t.x - 1.5, t.x - 0.45, t.y - 0.4, t.y + 0.45, 1.75);
    });
    for (const id of STATION_IDS) {
      const { left, right, slots } = stations[id];
      test({ kind: 'menu', station: id }, left, right, COUNTER_Y - 0.5, COUNTER_Y + 0.5, 1.9);
      slots.forEach((x, slot) => {
        if (state.stations[id][slot]) test({ kind: 'pickup', station: id, slot }, x - 0.5, x + 0.5, COUNTER_Y - 0.5, COUNTER_Y + 0.55, 1.95);
      });
    }
    test({ kind: 'trash' }, trash.x - 0.45, trash.x + 0.5, trash.y - 0.45, trash.y + 0.5, 1.1);
    found.sort((a, b) => a.distance - b.distance);
    return found[0]?.hit ?? null;
  }
}
