// 讓人物照 chores.ts 說的位置做事：算出手臂要怎麼彎，手上的工具跟著擺好。
import * as THREE from 'three';
import { choreFrame, snapFrame, toolShape, type ChoreId, type Frame, type Thing } from './chores.ts';
import { isTidbit, savourFrame, tidbitShape, type Savour } from './savour.ts';
import { foodShape } from './food.ts';
import { ownShape, type OwnId } from './belongings.ts';
import { goodsShape } from './goods.ts';
import { menuShape } from './menus.ts';
import type { DecorId } from '../decors.ts';
import type { GoodsId } from '../goods.ts';
import type { ItemId } from '../menu.ts';
import { glaze, solid, type Shape } from './shape.ts';

type Bones = Record<string, THREE.Bone>;

/** 手掌站直時的位置（身體座標） */
const HAND = [0.185, 0.52, 0.03] as const;
const X = new THREE.Vector3(1, 0, 0);
type Held = Thing['id'];
const shapes = new Map<Held, THREE.BufferGeometry>();
const isFood = (id: Held): boolean => id.startsWith('food:');
function heldShape(id: Held): Shape {
  if (id.startsWith('goods:')) return goodsShape(id.slice(6) as GoodsId);
  if (id.startsWith('food:')) return foodShape(id.slice(5) as ItemId);
  if (id.startsWith('own:')) return ownShape(id.slice(4) as OwnId);
  if (id.startsWith('menu:')) return menuShape(id.slice(5) as DecorId | 'page');
  return isTidbit(id) ? tidbitShape(id) : toolShape(id as Parameters<typeof toolShape>[0]);
}
/** 做一個可以拿、可以放的小東西；同一種大家共用模型 */
export function heldMesh(id: Held): THREE.Mesh {
  if (!shapes.has(id)) shapes.set(id, heldShape(id).geometry());
  const mesh = new THREE.Mesh(shapes.get(id)!, isFood(id) ? glaze : solid);
  mesh.castShadow = true;
  return mesh;
}

interface Arm {
  sign: number;
  upper: THREE.Bone;
  lower: THREE.Bone;
  /** 手肘在上臂裡的位置、手掌在前臂裡的位置 */
  elbow: THREE.Vector3;
  hand: THREE.Vector3;
}

/** 沒寫的那隻手照常擺動 */
export interface Grip {
  id: string;
  left?: readonly [number, number, number];
  right?: readonly [number, number, number];
  things?: readonly Thing[];
}

export class Toolbelt {
  private readonly tools = new THREE.Group();
  /** 貼在臉上的小東西；face 是兩眼中間的位置 */
  private readonly mask = new THREE.Group();
  private readonly pool = new Map<Held, THREE.Mesh[]>();
  private readonly worn = new Map<Held, THREE.Mesh[]>();
  private readonly arms: Arm[];
  private readonly origin: THREE.Vector3;
  private shown = false;

  constructor(
    private readonly bones: Bones,
    rest: { name: string; at: readonly number[] }[],
    face: readonly [number, number, number],
  ) {
    const at = (name: string) => rest.find((b) => b.name === name)!.at;
    const spine = at('spine');
    this.origin = new THREE.Vector3(spine[0], spine[1], spine[2]);
    this.arms = (['left', 'right'] as const).map((side) => {
      const sign = side === 'left' ? 1 : -1;
      const lower = at(`${side}LowerArm`);
      return {
        sign,
        upper: bones[`${side}UpperArm`]!,
        lower: bones[`${side}LowerArm`]!,
        elbow: bones[`${side}LowerArm`]!.position,
        hand: new THREE.Vector3(HAND[0] * sign - lower[0]!, HAND[1] - lower[1]!, HAND[2] - lower[2]!),
      };
    });
    bones.spine!.add(this.tools);
    this.mask.position.set(face[0], face[1], face[2]);
    bones.head!.add(this.mask);
  }

  hide(): void {
    if (!this.shown) return;
    this.shown = false;
    this.tools.visible = false;
    this.mask.visible = false;
  }

  /** 做到第 t 秒的樣子 */
  work(id: ChoreId, t: number): void {
    this.together(choreFrame(id, t));
  }

  /** 照著一格一格的樣子擺；和同伴一起做的事也用這個 */
  together({ left, right, lean = 0, nod = 0, roll = 0, tilt = 0, things, face }: Frame): void {
    this.bones.spine!.rotation.set(lean, 0, tilt);
    this.bones.head!.rotation.set(nod - lean * 0.5, this.bones.head!.rotation.y, roll);
    this.reach(this.arms[0]!, left);
    this.reach(this.arms[1]!, right);
    this.hold(things);
    if (!face) return;
    this.mask.visible = true;
    this.lay(face, this.worn, this.mask);
  }

  /** 只管手和手上的東西，身體照原來的樣子走：撐傘、滑手機、牽小孩、扶把手 */
  grip({ left, right, things }: Grip): void {
    if (left) this.reach(this.arms[0]!, left);
    if (right) this.reach(this.arms[1]!, right);
    if (things) this.hold(things);
    else this.hide();
  }

  /** 坐著休息的樣子：只動上半身和手，頭照原來看的方向再加一點 */
  repose({ left, right, lean = 0, nod = 0, roll = 0, tilt = 0 }: Pick<Frame, 'left' | 'right' | 'lean' | 'nod' | 'roll' | 'tilt'>): void {
    const { spine, head } = this.bones;
    spine!.rotation.x += lean;
    spine!.rotation.z += tilt;
    head!.rotation.x += nod - lean * 0.5;
    head!.rotation.z += roll;
    this.reach(this.arms[0]!, left);
    this.reach(this.arms[1]!, right);
  }

  /** 走路絆到：手亂揮、身體往前栽 */
  trip({ left, right, lean = 0, nod = 0, tilt = 0 }: Frame): void {
    const { spine, head } = this.bones;
    spine!.rotation.x += lean;
    spine!.rotation.z += tilt;
    head!.rotation.x += nod;
    if (lean < 0.02) return;
    this.reach(this.arms[0]!, left);
    this.reach(this.arms[1]!, right);
  }

  /** 兩手從兩邊扶著東西走（紙袋、一疊盤子）；wide 是東西的一半寬 */
  embrace(wide: number, y: number, z: number): void {
    this.reach(this.arms[0]!, [wide, y, z]);
    this.reach(this.arms[1]!, [-wide, y, z]);
  }

  /** 吃了第一口的反應；回傳整個人要往上多少 */
  savour(what: Savour): number {
    const { left, right, lean = 0, nod = 0, roll = 0, tilt = 0, lift = 0, things, face = [] } = savourFrame(what);
    this.bones.spine!.rotation.set(lean, 0, tilt);
    this.bones.head!.rotation.set(nod - lean * 0.5, this.bones.head!.rotation.y, roll);
    this.reach(this.arms[0]!, left);
    this.reach(this.arms[1]!, right);
    this.hold(things);
    this.mask.visible = true;
    this.lay(face, this.worn, this.mask);
    return lift;
  }

  /** 拍照：手和手機一起朝 aim 的方向（正的是自己的左邊） */
  snap(t: number, seconds: number, aim: number): void {
    const { left, right, things } = snapFrame(t, seconds);
    const turn = Math.max(-0.95, Math.min(0.95, aim));
    const [s, c] = [Math.sin(turn), Math.cos(turn)];
    const spun = ([x, y, z]: readonly [number, number, number]) => [x * c + z * s, y, z * c - x * s] as const;
    this.reach(this.arms[0]!, spun(left));
    this.reach(this.arms[1]!, spun(right));
    this.hold(things.map((thing) => ({ ...thing, at: spun(thing.at), rot: [thing.rot?.[0] ?? 0, turn, thing.rot?.[2] ?? 0] as const })));
  }

  /** 指過去：用靠近那邊的手，伸直再點兩下 */
  point(t: number, seconds: number, aim: number): void {
    this.hide();
    const out = Math.min(1, t / 0.3) * Math.min(1, Math.max(0, (seconds - t) / 0.3));
    const side = aim >= 0 ? 1 : -1;
    const turn = side * Math.max(0.35, Math.min(1.7, Math.abs(aim)));
    const far = 0.14 + (0.2 + Math.max(0, Math.sin(t * 7)) * 0.04) * out;
    this.reach(this.arms[side === 1 ? 0 : 1]!, [side * 0.12 + Math.sin(turn) * far, 0.6 + out * 0.2, Math.cos(turn) * far + 0.02]);
  }

  /** 把工具拿在手上 */
  private hold(things: readonly Thing[]): void {
    this.shown = true;
    this.tools.visible = true;
    this.mask.visible = false;
    this.lay(things, this.pool, this.tools, this.origin);
  }

  private lay(things: readonly Thing[], pool: Map<Held, THREE.Mesh[]>, group: THREE.Group, origin?: THREE.Vector3): void {
    const used = new Map<Held, number>();
    for (const { id: tool, at, rot, scale = 1 } of things) {
      const list = pool.get(tool) ?? [];
      const n = used.get(tool) ?? 0;
      used.set(tool, n + 1);
      let mesh = list[n];
      if (!mesh) {
        mesh = heldMesh(tool);
        mesh.castShadow = false;
        list.push(mesh);
        pool.set(tool, list);
        group.add(mesh);
      }
      mesh.visible = true;
      mesh.position.set(at[0], at[1], at[2]);
      if (origin) mesh.position.sub(origin);
      mesh.rotation.set(rot?.[0] ?? 0, rot?.[1] ?? 0, rot?.[2] ?? 0);
      if (typeof scale === 'number') mesh.scale.setScalar(scale);
      else mesh.scale.set(scale[0], scale[1], scale[2]);
    }
    for (const [tool, list] of pool) for (let i = used.get(tool) ?? 0; i < list.length; i++) list[i]!.visible = false;
  }

  /** 手伸到 to：手肘先彎到剛好的長度，再把整隻手轉過去；太遠就伸直朝那邊 */
  private reach({ sign, upper, lower, elbow, hand }: Arm, to: readonly [number, number, number]): void {
    const goal = new THREE.Vector3(to[0], to[1], to[2]).sub(this.origin).sub(upper.position);
    const far = goal.length();
    const bent = new THREE.Vector3();
    const span = (bend: number) => bent.copy(hand).applyAxisAngle(X, -bend).add(elbow).length();
    let [from, until] = [0, 2.6];
    for (let i = 0; i < 9; i++) {
      const middle = (from + until) / 2;
      if (span(middle) > far) from = middle;
      else until = middle;
    }
    const bend = (from + until) / 2;
    span(bend);
    lower.rotation.set(-bend, 0, 0);
    const way = goal.normalize();
    // 手肘稍微往外張，才不會夾進身體裡
    upper.quaternion.setFromUnitVectors(bent.normalize(), way).premultiply(new THREE.Quaternion().setFromAxisAngle(way, sign * 0.5));
  }
}
