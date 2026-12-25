// 用基本形狀拼出模型。同一個 Shape 的零件會合併成一個網格，顏色存在頂點上，手機畫起來才快。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { solidMaterial } from './finish.ts';
import type { Made } from './stuff.ts';
import type { Surface } from './surfaces.ts';
import { addStirs, moveStir, type Stir } from './stirring.ts';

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

export class Shape {
  protected readonly parts: THREE.BufferGeometry[] = [];

  add(geometry: THREE.BufferGeometry, color: string, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] }: Place = {}, form: Made['form'] = 'other', size: Made['size'] = [1, 1, 1], soft = 0): this {
    const part = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    this.sew(part, geometry);
    part.deleteAttribute('uv');
    part.applyMatrix4(matrix(at, rot, scale));
    const paint = new THREE.Color(color);
    const { r, g, b } = paint;
    const count = part.attributes.position!.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
    part.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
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
    const g = r <= (fine ? 0.008 : 0.02) ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, r < 0.06 ? 1 : 2, r);
    return this.add(g.translate(0, h / 2, 0), color, place, 'box', [w, h, d], radius);
  }

  /** 橢圓球；at 是中心。 */
  ball(rx: number, ry: number, rz: number, color: string, place: Place = {}, detail = 14): this {
    return this.add(new THREE.SphereGeometry(1, cuts(detail, 5), Math.ceil(cuts(detail) * 0.65)), color, { ...place, scale: [rx, ry, rz] }, 'ball', [rx * 2, ry * 2, rz * 2]);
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
      copy.userData = { ...part.userData };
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
    const merged = mergeGeometries(this.parts);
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
    new THREE.MeshStandardMaterial({ map, roughness: 0.8, ...(cutout && { alphaTest: 0.5 }) }),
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
/** 餐點和寵物的眼睛；寵物的毛 */
export const glaze = solidMaterial('glaze');
export const fur = solidMaterial('fur');
/** 家具上看得透的玻璃 */
export const glass = solidMaterial('glass');
/** 大家共用的材質，丟掉模型時不能一起丟 */
export const SHARED: ReadonlySet<unknown> = new Set([solid, glaze, fur, glass]);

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
