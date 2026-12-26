// 平常從上面往下看，前面和右邊沒有牆、也沒有天花板；坐下來用客人的眼睛看店時才補上，和這間店的裝潢同一款。
// 打烊後趁空檔一點一點做好、留著用；鏡頭進到店裡時牆從地上升起來、天花板蓋下來。
import * as THREE from 'three';
import type { DecorId } from '../decors.ts';
import { WALL, type Layout } from '../layout.ts';
import { CEILINGS, around } from './ceilings.ts';
import { DRAPES } from './drapes.ts';
import { ORNAMENTS } from './ornaments.ts';
import { DECORS, type Room } from './room.ts';
import { Shape } from './shape.ts';
import { built } from './stuff.ts';

const { PI } = Math;
/** 牆離地板邊緣多遠，靠邊的家具才不會插進牆裡 */
const GAP = 0.12;
/** 比地板邊緣突出超過這麼多的，就不是後牆的零件 */
const THIN = 0.62;
/** 兩扇窗的中心大約隔多遠 */
const APART = 3.4;
const RISE = 0.55;
/** 前牆背著光、天花板只有燈從下面照：顏色調亮一點，才看得清楚樣子 */
const WALL_LIGHT = 1.4;
const ROOF_LIGHT = 2;

/** 露台那一側是敞開的：每一款的柱子都不一樣 */
const POSTS: Record<DecorId, (s: Shape, z: number) => void> = {
  city: (s, z) => void s.box(0.2, WALL, 0.2, '#8a4a28', { at: [0, 0, z] }, 0.03).box(0.3, 0.3, 0.3, '#6b3420', { at: [0, 0, z] }, 0.03).box(0.28, 0.12, 0.28, '#6b3420', { at: [0, 2.6, z] }, 0.02),
  seaside(s, z) {
    for (let i = 0; i < 8; i++) s.tube(0.11, 0.11, WALL / 8, i % 2 ? '#2f8fd0' : '#ffffff', { at: [0, (i * WALL) / 8, z] }, 14);
    s.ring(0.12, 0.03, '#dcb878', { at: [0, 0.9, z], rot: [PI / 2, 0, 0] });
  },
  sweets(s, z) {
    for (let i = 0; i < 14; i++) s.tube(0.1, 0.1, WALL / 14 + 0.02, i % 2 ? '#ffffff' : '#ff4767', { at: [0, (i * WALL) / 14, z], rot: [0.12, 0, 0] }, 12);
    s.ball(0.2, 0.16, 0.2, '#fff8ee', { at: [0, 0.08, z] }, 12);
  },
  stars: (s, z) => void s.tube(0.09, 0.12, WALL, '#ffc94a', { at: [0, 0, z] }, 14).ball(0.17, 0.17, 0.17, '#c9b8ff', { at: [0, 1.5, z] }, 14).tube(0.12, 0.2, 0.2, '#2f3691', { at: [0, 0, z] }, 14),
  forest(s, z) {
    s.tube(0.12, 0.19, WALL, '#8a5a38', { at: [0, 0, z] }, 9).tube(0.03, 0.06, 0.6, '#6a4128', { at: [0, 1.9, z], rot: [0.8, 0, 0] }, 7);
    for (let i = 0; i < 6; i++) s.ball(0.26, 0.17, 0.26, ['#4cb85a', '#63d06a', '#3aa14e'][i % 3]!, { at: [Math.cos(i) * 0.12, WALL - 0.2 + (i % 2) * 0.12, z + Math.sin(i * 2) * 0.25] }, 9);
  },
  tea(s, z) {
    for (const [dx, dz] of [[-0.05, -0.05], [0.06, 0.02], [-0.02, 0.07]] as const) s.tube(0.045, 0.045, WALL, '#8fbf5a', { at: [dx, 0, z + dz] }, 9);
    for (const y of [0.6, 1.4, 2.2]) s.ring(0.115, 0.018, '#4e3426', { at: [0, y, z], rot: [PI / 2, 0, 0] });
  },
  sky(s, z) {
    s.tube(0.1, 0.1, WALL, '#ffffff', { at: [0, 0, z] }, 14);
    for (const y of [0.1, WALL - 0.1]) around(6, (a, i) => s.ball(0.17, 0.13, 0.17, '#f2f8ff', { at: [Math.cos(a) * 0.14, y + (i % 2) * 0.05, z + Math.sin(a) * 0.14] }, 10));
  },
  garden(s, z) {
    s.box(0.12, WALL, 0.12, '#f7f7f2', { at: [0, 0, z] }, 0.02);
    for (let i = 0; i < 22; i++) s.ball(0.075, 0.045, 0.05, ['#55b85c', '#74cc6a', '#3f9f50'][i % 3]!, { at: [Math.cos(i * 0.9) * 0.1, i * 0.135, z + Math.sin(i * 0.9) * 0.1], rot: [0, i, 0.4] }, 7);
    for (let i = 0; i < 6; i++) s.ball(0.05, 0.05, 0.05, ['#ff7fa8', '#ffd447', '#ffffff'][i % 3]!, { at: [Math.cos(i * 2.2) * 0.12, 0.4 + i * 0.42, z + Math.sin(i * 2.2) * 0.12] }, 8);
  },
  winter: (s, z) => void s.box(0.22, WALL, 0.22, '#7a4a2c', { at: [0, 0, z] }, 0.03).as('grain').ball(0.26, 0.16, 0.26, '#f7fbff', { at: [0, 0.06, z] }, 12).box(0.12, 0.8, 0.12, '#8f5a36', { at: [0, 2.25, z + 0.26], rot: [0.75, 0, 0] }, 0.02),
  magic: (s, z) => void s.tube(0.13, 0.13, WALL, '#a5a0b8', { at: [0, 0, z] }, 8).as('stone').tube(0.15, 0.22, 0.24, '#8f8aa2', { at: [0, 0, z] }, 8).as('stone').tube(0.24, 0.14, 0.24, '#8f8aa2', { at: [0, WALL - 0.3, z] }, 8).as('stone'),
};
const BEAMS: Record<DecorId, string> = { city: '#6b3420', seaside: '#2f8fd0', sweets: '#fff8ee', stars: '#2f3691', forest: '#8a5a38', tea: '#4e3426', sky: '#ffffff', garden: '#f7f7f2', winter: '#7a4a2c', magic: '#8f8aa2' };

export class Indoors {
  readonly root = new THREE.Group();
  private readonly walls = new THREE.Group();
  private readonly roof = new THREE.Group();
  private readonly night: THREE.Object3D[] = [];
  private readonly day: THREE.Object3D[] = [];
  /** 還沒做好的部分，一次做一件 */
  private readonly todo: (() => void)[];
  private k = 0;

  constructor(private readonly layout: Layout, private readonly decorId: DecorId, private readonly room: Room) {
    const { width, depth, terrace } = layout;
    this.root.visible = false;
    this.root.add(this.walls, this.roof);
    const front = this.side([width, 0, depth + GAP], PI);
    const right = this.side([width + GAP, 0, 0], -PI / 2);
    this.todo = [
      () => this.panel(front, width),
      ...this.dress(front, 0, width, 0),
      () => this.panel(right, terrace ? terrace[1] : depth),
      // 廚房那一段靠著機器和盆栽，不開窗
      ...(terrace ? [() => this.open(terrace[1])] : this.dress(right, 4.3, depth, 1)),
      () => this.ceiling(),
    ];
  }

  /** 一面牆：裡面的座標和後牆一樣，x 沿著牆走，正面朝 +z */
  private side(at: [number, number, number], turn: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(...at);
    group.rotation.y = turn;
    this.walls.add(group);
    return group;
  }

  /** bright：照不到太陽和月亮的地方，顏色調亮多少 */
  private add(group: THREE.Object3D, s: Shape, glow: Shape, bright: number): void {
    if (!s.empty) {
      const mesh = built(s);
      mesh.traverse((o) => {
        o.castShadow = false;
        const color = o instanceof THREE.Mesh ? (o.geometry.attributes.color?.array as Float32Array | undefined) : undefined;
        if (color) for (let i = 0; i < color.length; i++) color[i]! *= bright;
      });
      group.add(mesh);
    }
    if (!glow.empty) group.add(new THREE.Mesh(glow.geometry(), this.room.glow));
  }

  /** 牆身：照這款裝潢的後牆再做一面，只留貼在牆上的零件 */
  private panel(group: THREE.Group, long: number): void {
    const { stations } = this.layout;
    const none = { ...stations.dessert, left: 0, right: 0 };
    const [s, glow] = [new Shape(), new Shape()];
    DECORS[this.decorId].walls(s, glow, { ...this.layout, width: long, stations: { drink: none, dessert: none } });
    const flat = (from: Shape): Shape => {
      const to = new Shape();
      for (const part of from.pieces) {
        part.computeBoundingBox();
        if (part.boundingBox!.max.z < THIN) to.take(part);
      }
      return to;
    };
    this.add(group, flat(s), flat(glow), WALL_LIGHT);
  }

  /** 窗戶、窗簾，中間輪流掛燈和掛飾；兩扇窗一批，一批一批做才不會卡 */
  private dress(group: THREE.Group, from: number, to: number, first: number): (() => void)[] {
    const count = Math.max(1, Math.round((to - from) / APART));
    return Array.from({ length: Math.ceil(count / 2) }, (_, k) => () => this.windows(group, from, (to - from) / count, k * 2, Math.min(count, k * 2 + 2), first));
  }

  private windows(group: THREE.Group, from: number, step: number, start: number, end: number, first: number): void {
    const decor = DECORS[this.decorId];
    const { views } = this.room;
    const [s, glow] = [new Shape(), new Shape()];
    for (let i = start; i < end; i++) {
      const x = from + (i + 0.5) * step;
      decor.frame(s, glow, x);
      DRAPES[this.decorId](s, x);
      for (const [list, panes] of [[this.day, views.day], [this.night, views.night]] as const) {
        const pane = panes.children[(i + first) % panes.children.length]!.clone();
        pane.matrixAutoUpdate = true;
        pane.position.x = x;
        group.add(pane);
        list.push(pane);
      }
    }
    for (let i = Math.max(start, first ? 0 : 1); i < end; i++) {
      const x = from + i * step;
      const n = i + first;
      if (n % 3 === 2) {
        const [lamp, bulb] = [new Shape(), new Shape()];
        decor.lamp(lamp, bulb);
        s.put(lamp, { at: [x, 0, 0.04] });
        if (!bulb.empty) glow.put(bulb, { at: [x, 0, 0.04] });
        continue;
      }
      const [thing, light] = [new Shape(), new Shape()];
      ORNAMENTS[this.decorId][n % 3 ? 1 : 0](thing, light);
      s.put(thing, { at: [x, 0, 0] });
      if (!light.empty) glow.put(light, { at: [x, 0, 0] });
    }
    this.add(group, s, glow, WALL_LIGHT);
  }

  /** 有露台的店：右邊敞開，只有柱子和橫樑 */
  private open(from: number): void {
    const { width, depth } = this.layout;
    const s = new Shape();
    const count = Math.max(2, Math.round((depth - from) / 3));
    for (let i = 0; i <= count; i++) POSTS[this.decorId](s, from + (i * (depth - from)) / count);
    s.box(0.26, 0.34, depth - from + 0.3, BEAMS[this.decorId], { at: [0, WALL - 0.34, (from + depth) / 2] }, 0.04);
    const group = new THREE.Group();
    group.position.x = width + GAP;
    this.walls.add(group);
    this.add(group, s, new Shape(), WALL_LIGHT);
  }

  private ceiling(): void {
    const { width, depth } = this.layout;
    const [s, glow] = [new Shape(), new Shape()];
    CEILINGS[this.decorId]({ s, glow, width, depth, y: WALL });
    this.add(this.roof, s, glow, ROOF_LIGHT);
  }

  /** 做下一件；都好了回傳 true */
  prepare(): boolean {
    this.todo.shift()?.();
    return this.todo.length === 0;
  }

  /** 站起來了：先收著，下次坐下馬上能用 */
  hide(): void {
    this.root.visible = false;
    this.k = 0;
  }

  /** inside：鏡頭已經在屋簷底下了 */
  update(dt: number, inside: boolean): void {
    if (this.todo.length > 0) return void this.prepare();
    this.root.visible = inside;
    this.k = inside ? Math.min(1, this.k + dt / RISE) : 0;
    const ease = 1 - (1 - this.k) ** 3;
    this.walls.scale.y = Math.max(0.01, ease);
    this.roof.position.y = (1 - ease) * 1.6;
    for (const pane of this.day) pane.visible = this.room.views.day.visible;
    for (const pane of this.night) pane.visible = this.room.views.night.visible;
  }

  /** 四面都是牆，外面的街道看不到了 */
  get closed(): boolean {
    return this.k === 1 && this.layout.terrace === null;
  }

  dispose(): void {
    this.root.removeFromParent();
    const panes = new Set([...this.day, ...this.night]);
    // 材質都是大家共用的；窗景是跟後牆的窗戶借的，也不能丟
    this.root.traverse((o) => o instanceof THREE.Mesh && !panes.has(o) && o.geometry.dispose());
  }
}
