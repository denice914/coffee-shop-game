// 用基本形狀拼出模型。同一個 Shape 的零件會合併成一個網格，顏色存在頂點上，手機畫起來才快。
import * as THREE from 'three';
import { CUTOUT, solidMaterial } from './finish.ts';
import type { Made } from './stuff.ts';
import type { Surface } from './surfaces.ts';
import { addStirs, moveStir, type Stir } from './stirring.ts';
import { settleTies } from './ties.ts';

export type Vec = [number, number, number];

export interface Place {
  at?: Vec;
  rot?: Vec;
  scale?: Vec;
}

/** 很小的模型（展示架上的扭蛋）不用那麼多面，做的時候改用粗一點的形狀 */
let rough = false;
export function roughly<T>(make: () => T): T {
  const before = rough;
  rough = true;
  try {
    return make();
  } finally {
    rough = before;
  }
}
/** 餐點常常湊近看：圓盤和杯子切細一點，小方塊的邊也磨圓 */
let fine = false;
export function finely<T>(make: () => T): T {
  const before = fine;
  fine = true;
  try {
    return make();
  } finally {
    fine = before;
  }
}
/** 一圈要切幾段 */
export const cuts = (count: number, least = 6): number => (rough ? Math.min(count, least) : count);

const blocks = new Map<number, THREE.BufferGeometry>();
/** 圓角方塊：樣子和 three.js 的 RoundedBoxGeometry 一樣，但共用頂點，點數只有三分之一 */
function roundedBox(w: number, h: number, d: number, cut: number, radius: number): THREE.BufferGeometry {
  const n = cut * 2 + 1;
  let block = blocks.get(n);
  if (!block) {
    // 先記下每個點在哪個角、朝哪邊；不同大小的方塊只差在這兩個數怎麼乘
    block = new THREE.BoxGeometry(1, 1, 1, n, n, n);
    const [at, out] = [block.attributes.position!.array as Float32Array, block.attributes.normal!.array as Float32Array];
    for (let i = 0; i < at.length; i += 3) {
      const [x, y, z] = [0, 1, 2].map((k) => at[i + k]! - (Math.sign(at[i + k]!) * 0.5) / n) as Vec;
      const long = Math.hypot(x, y, z);
      out.set([x / long, y / long, z / long], i);
      at.set([Math.sign(at[i]!), Math.sign(at[i + 1]!), Math.sign(at[i + 2]!)], i);
    }
    blocks.set(n, block);
  }
  const r = Math.min(w / 2, h / 2, d / 2, radius);
  const half = [w / 2 - r, h / 2 - r, d / 2 - r];
  const [corner, normal] = [block.attributes.position!.array, block.attributes.normal!.array as Float32Array];
  const at = new Float32Array(corner.length);
  for (let i = 0; i < at.length; i++) at[i] = corner[i]! * half[i % 3]! + normal[i]! * r;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(at, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  g.setIndex(block.index as THREE.BufferAttribute);
  return g;
}

const globes = new Map<string, THREE.BufferGeometry>();
/** 半徑 1 的球；大小用縮放調，同樣細緻度的只算一次 */
function globe(around: number, down: number): THREE.BufferGeometry {
  const key = `${around},${down}`;
  let g = globes.get(key);
  if (!g) globes.set(key, (g = new THREE.SphereGeometry(1, around, down)));
  return g;
}

const countOf = (part: THREE.BufferGeometry): number => part.attributes.position!.count;
/** 頂點編號：大模型才用 32 位元 */
export const indexArray = (length: number, count: number): Uint16Array | Uint32Array => (count > 65535 ? new Uint32Array(length) : new Uint16Array(length));

export class Shape {
  protected readonly parts: THREE.BufferGeometry[] = [];

  add(geometry: THREE.BufferGeometry, color: string, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] }: Place = {}, form: Made['form'] = 'other', size: Made['size'] = [1, 1, 1], soft = 0): this {
    // 傳進來的模型可能是大家共用的，抄一份再改
    const part = new THREE.BufferGeometry();
    for (const key of ['position', 'normal'] as const) part.setAttribute(key, new THREE.BufferAttribute(Float32Array.from(geometry.attributes[key]!.array), 3));
    // 沒有共用頂點的（擠出來的形狀）就照順序編號
    part.setIndex((geometry.index as THREE.BufferAttribute | null) ?? new THREE.BufferAttribute(indexArray(countOf(part), countOf(part)).map((_, i) => i), 1));
    this.sew(part, geometry);
    part.applyMatrix4(matrix(at, rot, scale));
    const paint = new THREE.Color(color);
    const { r, g, b } = paint;
    const count = part.attributes.position!.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = r;
      colors[i + 1] = g;
      colors[i + 2] = b;
    }
    part.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    // 球和圓環沒有平的地方，找重疊的面時不用看
    if (/Sphere|Torus/.test(geometry.type)) part.userData.round = true;
    part.userData.made = { form, color: `#${paint.getHexString()}`, size, soft } satisfies Made;
    this.parts.push(part);
    return this;
  }

  /** 到目前為止的零件都是餐具，吃不掉（food.ts 的吃東西效果用） */
  ware(): this {
    for (const { userData } of this.parts) userData.food ??= 0;
    return this;
  }

  /** 最後加的 count 個零件是什麼：0 餐具、1 食物、2 裝在杯子裡的飲料、3 飲料的表面 */
  mark(kind: 0 | 1 | 2 | 3, count = 1): this {
    for (const { userData } of this.parts.slice(-count)) userData.food = kind;
    return this;
  }

  /** 每個頂點屬於哪一種（mark 記下的），順序和 geometry() 一樣；沒記的當作 rest */
  marks(rest: number): THREE.BufferAttribute {
    const total = this.parts.reduce((sum, part) => sum + part.attributes.position!.count, 0);
    const marks = new Float32Array(total);
    let at = 0;
    for (const { userData, attributes } of this.parts) {
      const { count } = attributes.position!;
      marks.fill((userData.food as number | undefined) ?? rest, at, (at += count));
    }
    return new THREE.Float32BufferAttribute(marks, 1);
  }

  /** 衣服用的 Cloth 在這裡記下布邊在哪裡 */
  protected sew(_part: THREE.BufferGeometry, _from: THREE.BufferGeometry): void {}

  /** 圓角方塊；at 是底面中心。 */
  box(w: number, h: number, d: number, color: string, place: Place = {}, radius = 0.04): this {
    const r = rough ? 0 : Math.min(radius, Math.min(w, h, d) * 0.49);
    const g = r <= (fine ? 0.008 : 0.02) ? new THREE.BoxGeometry(w, h, d) : roundedBox(w, h, d, r < 0.06 ? 1 : 2, r);
    return this.add(g.translate(0, h / 2, 0), color, place, 'box', [w, h, d], radius);
  }

  /** 橢圓球；at 是中心。 */
  ball(rx: number, ry: number, rz: number, color: string, place: Place = {}, detail = 14): this {
    return this.add(globe(cuts(detail, 5), Math.ceil(cuts(detail) * 0.65)), color, { ...place, scale: [rx, ry, rz] }, 'ball', [rx * 2, ry * 2, rz * 2]);
  }

  /** 圓柱或圓台；at 是底面中心。 */
  tube(top: number, bottom: number, h: number, color: string, place: Place = {}, segments = 16): this {
    return this.add(new THREE.CylinderGeometry(top, bottom, h, cuts(fine && segments === 16 && !rough ? 28 : segments)).translate(0, h / 2, 0), color, place, 'tube', [Math.max(top, bottom) * 2, h, Math.max(top, bottom) * 2]);
  }

  ring(radius: number, thickness: number, color: string, place: Place = {}, arc = Math.PI * 2): this {
    return this.add(new THREE.TorusGeometry(radius, thickness, cuts(8, 4), cuts(24, 12), arc), color, place, 'ring', [radius * 2, radius * 2, thickness * 2]);
  }

  /** 把另一個 Shape 整組放進來，保留原本顏色。 */
  put(other: Shape, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] }: Place = {}): this {
    const m = matrix(at, rot, scale);
    for (const part of other.parts) {
      const copy = part.clone().applyMatrix4(m);
      // clone 只抄位址，不拆開的話同一組零件放兩次會互相影響
      copy.userData = { ...part.userData, settled: false };
      if (copy.userData.stir) copy.userData.stir = moveStir(copy.userData.stir as Stir, m);
      this.parts.push(copy);
    }
    return this;
  }

  /** 最後加的 count 個零件會自己動；也可以給一段程式，裡面加的零件全部一起動 */
  stir(stir: Stir, what: number | (() => unknown) = 1): this {
    const from = typeof what === 'number' ? this.parts.length - what : this.parts.length;
    if (typeof what !== 'number') what();
    for (const { userData } of this.parts.slice(from)) userData.stir = stir;
    return this;
  }

  /** 把組好的整個模型（寵物……）現在的姿勢收進來，藏起來的零件不算 */
  bake(object: THREE.Object3D): this {
    object.updateMatrixWorld(true);
    const walk = (o: THREE.Object3D): void => {
      if (!o.visible) return;
      const { geometry } = o as THREE.Mesh;
      if (geometry?.attributes.color) this.parts.push(geometry.clone().deleteAttribute('fur').applyMatrix4(o.matrixWorld));
      for (const child of o.children) walk(child);
    };
    walk(object);
    return this;
  }

  /** 最後加的 count 個零件是牆面、檯面這類的哪一種（surfaces.ts） */
  as(surface: Surface, count = 1): this {
    for (const { userData } of this.parts.slice(-count)) userData.surface = surface;
    return this;
  }

  /** 目前全部的零件一起動 */
  stirAll(stir: Stir): this {
    return this.stir(stir, this.parts.length);
  }

  /** 整個模型的範圍：[最小, 最大] */
  bounds(): [Vec, Vec] {
    const min: Vec = [Infinity, Infinity, Infinity];
    const max: Vec = [-Infinity, -Infinity, -Infinity];
    for (const part of this.parts) {
      const { array } = part.attributes.position!;
      for (let i = 0; i < array.length; i++) {
        const axis = i % 3;
        min[axis] = Math.min(min[axis]!, array[i]!);
        max[axis] = Math.max(max[axis]!, array[i]!);
      }
    }
    return [min, max];
  }

  get pieces(): readonly THREE.BufferGeometry[] {
    return this.parts;
  }

  /** 直接收下別的 Shape 的一個零件 */
  take(part: THREE.BufferGeometry): void {
    this.parts.push(part);
  }

  get empty(): boolean {
    return this.parts.length === 0;
  }

  geometry(): THREE.BufferGeometry {
    // 衣服和一般零件混在一起時（扭蛋的小公仔），布邊用不到了；欄位不一樣就不能合併
    if (this.parts.some((p) => !p.attributes.seam)) for (const part of this.parts) part.deleteAttribute('seam');
    settleTies(this.parts);
    const merged = new THREE.BufferGeometry();
    const [first, ...rest] = this.parts;
    if (!first) return merged;
    const total = this.parts.reduce((sum, part) => sum + countOf(part), 0);
    for (const [key, { itemSize }] of Object.entries(first.attributes)) {
      if (rest.some((part) => !part.attributes[key])) continue;
      const all = new Float32Array(total * itemSize);
      let at = 0;
      for (const part of this.parts) {
        const { array } = part.attributes[key]!;
        all.set(array, at);
        at += array.length;
      }
      merged.setAttribute(key, new THREE.BufferAttribute(all, itemSize));
    }
    const index = indexArray(this.parts.reduce((sum, part) => sum + part.index!.array.length, 0), total);
    let [to, from] = [0, 0];
    for (const part of this.parts) {
      const { array } = part.index!;
      for (let i = 0; i < array.length; i++) index[to++] = array[i]! + from;
      from += countOf(part);
    }
    merged.setIndex(new THREE.BufferAttribute(index, 1));
    addStirs(merged, this.parts);
    return merged;
  }

  mesh(material: THREE.Material = solid): THREE.Mesh {
    const mesh = new THREE.Mesh(this.geometry(), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/** 一張貼圖畫成的平面，at 是底邊中心；cutout 讓沒畫到的地方透空。 */
export function picture(w: number, h: number, at: Vec, pw: number, ph: number, draw: Draw, rot: Vec = [0, 0, 0], cutout = false): THREE.Mesh {
  const map = paint(pw, ph, (ctx) => draw(ctx, pw, ph));
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0),
    new THREE.MeshStandardMaterial({ map, roughness: 0.8, ...(cutout && CUTOUT) }),
  );
  mesh.position.set(...at);
  mesh.rotation.set(...rot);
  return mesh;
}

export const HAND = '"Cafe Sign", "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif';

function matrix(at: Vec, rot: Vec, scale: Vec): THREE.Matrix4 {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    new THREE.Vector3(...scale),
  );
}

export const solid = solidMaterial();
/** 一次畫很多個一樣的東西用的；和 solid 分開，兩種畫法輪流用同一份的話，顯示卡每一格都要重新準備 */
export const many = solidMaterial();
/** 餐點和寵物的眼睛；寵物的毛 */
export const glaze = solidMaterial('glaze');
export const fur = solidMaterial('fur');
/** 家具上看得透的玻璃 */
export const glass = solidMaterial('glass');
/** 大家共用的材質，丟掉模型時不能一起丟 */
export const SHARED: ReadonlySet<unknown> = new Set([solid, many, glaze, fur, glass]);

export function paint(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
