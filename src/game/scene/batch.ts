// 店裡不太動的東西（家具、機器、牆、露台……）併成一塊，一次畫完，手機才不會一件一件叫顯示卡。
// 每一件的位置記在一張小表：搬動、藏起來、轉動時只改表格，樣子和分開畫的一模一樣。
import * as THREE from 'three';
import { indexArray } from './shape.ts';
import { FELT, ROWS } from './stirring.ts';

/** 每個頂點記的東西：名字、幾個數字、沒有寫的時候當成什麼。動法記在表格裡，頂點只記第幾行 */
const FIELDS = [['position', 3, 0], ['color', 3, 1], ['stuff', 1, 0]] as const;
/** 表格一行幾個數字：位置 16 個，動法 8 個，被人碰到的樣子 4 個 */
const ROW = 28;
const STILL = [0, 0, 0, 1, 0, 0, 0, 1];

interface Part {
  mesh: THREE.Mesh;
  /** 用到表格的哪幾行；同一件裡動法不同的零件各佔一行 */
  rows: [number, number];
  /** 在合併好的模型裡，三角形從哪裡到哪裡 */
  from: number;
  to: number;
  into: THREE.BufferAttribute;
  /** 左右翻過的，三角形的方向要反過來 */
  flipped: boolean;
}

/** 一個模型整理好的樣子；同一個模型只整理一次 */
interface Packed {
  /** 朝向用一半的位數就夠準；湊成四個一組，手機讀得比較快 */
  normals: Int16Array;
  /** 每種動法 8 個數字，和每個頂點用第幾種 */
  stirs: number[][];
  which: Uint16Array;
}
const packs = new WeakMap<THREE.BufferGeometry, Packed>();

function packed(geometry: THREE.BufferGeometry): Packed {
  const old = packs.get(geometry);
  if (old) return old;
  const { position, normal, stirAt, stirBy } = geometry.attributes;
  const { count } = position!;
  const normals = new Int16Array(count * 4);
  for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) normals[i * 4 + k] = Math.round(normal!.array[i * 3 + k]! * 32767);
  const which = new Uint16Array(count);
  const stirs: number[][] = [];
  if (stirAt && stirBy) {
    // 同一個零件的頂點都排在一起，動法一換就是下一種
    const [at, by] = [stirAt.array, stirBy.array];
    let last = STILL;
    for (let i = 0; i < count * 4; i += 4) {
      const same = i > 0 && last[0] === at[i] && last[1] === at[i + 1] && last[2] === at[i + 2] && last[3] === at[i + 3] && last[4] === by[i] && last[5] === by[i + 1] && last[6] === by[i + 2] && last[7] === by[i + 3];
      if (!same) stirs.push((last = [at[i]!, at[i + 1]!, at[i + 2]!, at[i + 3]!, by[i]!, by[i + 1]!, by[i + 2]!, by[i + 3]!]));
      which[i / 4] = stirs.length - 1;
    }
  } else stirs.push(STILL);
  const pack = { normals, stirs, which };
  packs.set(geometry, pack);
  return pack;
}

/** 影子也要照表格擺 */
const shadow = new THREE.MeshDepthMaterial();
shadow.onBeforeCompile = (shader) => {
  shader.uniforms.uRows = ROWS;
  shader.vertexShader = shader.vertexShader
    .replace('void main() {', `attribute float row;\nuniform highp sampler2D uRows;\n${FELT}\nvoid main() {`)
    .replace('#include <begin_vertex>', `int line = int(row + 0.5);
      vec3 transformed = (mat4(texelFetch(uRows, ivec2(0, line), 0), texelFetch(uRows, ivec2(1, line), 0), texelFetch(uRows, ivec2(2, line), 0), texelFetch(uRows, ivec2(3, line), 0)) * vec4(felt(position, texelFetch(uRows, ivec2(6, line), 0)), 1.0)).xyz;`);
};
shadow.customProgramCacheKey = () => 'rows';

const mirrored = ({ elements: m }: THREE.Matrix4): boolean =>
  m[0]! * (m[5]! * m[10]! - m[6]! * m[9]!) - m[4]! * (m[1]! * m[10]! - m[2]! * m[9]!) + m[8]! * (m[1]! * m[6]! - m[2]! * m[5]!) < 0;

export class Batch {
  readonly root = new THREE.Group();
  private readonly parts: Part[] = [];
  private table = new Float32Array(ROW);
  private readonly map: THREE.DataTexture;

  /** 把 home 裡面用這幾種材質的零件都併起來；toward 是鏡頭看出去的方向，近的先畫，被擋住的就不用算 */
  constructor(private readonly home: THREE.Object3D, materials: readonly THREE.Material[], toward: THREE.Vector3) {
    home.updateMatrixWorld(true);
    const groups = materials.map((): THREE.Mesh[] => []);
    home.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.SkinnedMesh || o instanceof THREE.InstancedMesh || o.renderOrder !== 0) return;
      const i = materials.indexOf(o.material);
      if (i >= 0) groups[i]!.push(o);
    });
    const far = ({ matrixWorld: { elements: m } }: THREE.Mesh): number => m[12]! * toward.x + m[13]! * toward.y + m[14]! * toward.z;
    const lines: number[][] = [];
    groups.forEach((list, i) => {
      // 有影子的和沒影子的分開
      for (const casts of [true, false]) this.merge(list.filter((m) => m.castShadow === casts).sort((a, b) => far(a) - far(b)), materials[i]!, casts, lines);
    });
    this.table = new Float32Array((lines.length + 1) * ROW);
    lines.forEach((stir, i) => this.table.set(stir, (i + 1) * ROW + 16));
    this.map = new THREE.DataTexture(this.table, ROW / 4, lines.length + 1, THREE.RGBAFormat, THREE.FloatType);
    ROWS.value = this.map;
    this.sync();
  }

  private merge(list: THREE.Mesh[], material: THREE.Material, casts: boolean, lines: number[][]): void {
    if (list.length === 0) return;
    const count = list.reduce((sum, { geometry }) => sum + geometry.attributes.position!.count, 0);
    const corners = list.reduce((sum, { geometry }) => sum + (geometry.index?.array.length ?? geometry.attributes.position!.count), 0);
    const geometry = new THREE.BufferGeometry();
    for (const [name, size, blank] of FIELDS) {
      if (!list.some((m) => m.geometry.attributes[name])) continue;
      const all = new Float32Array(count * size);
      let at = 0;
      for (const { geometry: g } of list) {
        const from = g.attributes[name];
        const end = at + g.attributes.position!.count * size;
        if (from) all.set(from.array, at);
        else if (blank) all.fill(blank, at, end);
        at = end;
      }
      geometry.setAttribute(name, new THREE.BufferAttribute(all, size));
    }
    const normals = new Int16Array(count * 4);
    const rows = new Float32Array(count);
    const index = indexArray(corners, count);
    const into = new THREE.BufferAttribute(index, 1);
    let [vertex, corner] = [0, 0];
    for (const mesh of list) {
      const { geometry: g } = mesh;
      const n = g.attributes.position!.count;
      const from = corner;
      const faces = g.index?.array;
      const last = corner + (faces?.length ?? n);
      for (let i = 0; corner < last; i++) index[corner++] = vertex + (faces ? faces[i]! : i);
      const pack = packed(g);
      normals.set(pack.normals, vertex * 4);
      const first = lines.length + 1;
      for (let i = 0; i < n; i++) rows[vertex + i] = first + pack.which[i]!;
      lines.push(...pack.stirs);
      this.parts.push({ mesh, rows: [first, lines.length], from, to: corner, into, flipped: false });
      vertex += n;
      // 位置還是照常算，只是不用自己畫
      mesh.layers.mask = 0;
    }
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 4, true));
    geometry.setAttribute('row', new THREE.BufferAttribute(rows, 1));
    geometry.setIndex(into);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = casts;
    mesh.receiveShadow = list[0]!.receiveShadow;
    mesh.customDepthMaterial = shadow;
    mesh.frustumCulled = false;
    this.root.add(mesh);
  }

  /** 這件家具被坐了、椅子拉開了、葉子被碰到了：四個數字的意思在 stirring.ts 的 FELT */
  touch(object: THREE.Object3D, feel: readonly [number, number, number, number]): void {
    let parts = this.touched.get(object);
    if (!parts) {
      parts = this.parts.filter(({ mesh }) => {
        for (let o: THREE.Object3D | null = mesh; o; o = o.parent) if (o === object) return true;
        return false;
      });
      this.touched.set(object, parts);
    }
    for (const { rows: [first, last] } of parts) {
      const at = first * ROW + 24;
      if (feel.every((v, k) => this.table[at + k] === Math.fround(v))) continue;
      for (let line = first; line <= last; line++) this.table.set(feel, line * ROW + 24);
      this.map.needsUpdate = true;
    }
  }
  private readonly touched = new Map<THREE.Object3D, Part[]>();

  /** 畫之前叫一次：哪一件動了、藏起來了，就改那一行 */
  sync(): void {
    const { table } = this;
    let changed = false;
    for (const part of this.parts) {
      const { mesh, rows: [first, last] } = part;
      let shown = true;
      for (let o: THREE.Object3D | null = mesh; o && o !== this.home; o = o.parent) shown &&= o.visible;
      const { elements } = mesh.matrixWorld;
      const at = first * ROW;
      let moved = false;
      for (let k = 0; k < 16; k++) {
        // 藏起來的縮成一個點
        const value = shown ? Math.fround(elements[k]!) : 0;
        if (table[at + k] === value) continue;
        table[at + k] = value;
        moved = true;
      }
      if (!moved) continue;
      changed = true;
      for (let line = first + 1; line <= last; line++) table.copyWithin(line * ROW, at, at + 16);
      if (shown && mirrored(mesh.matrixWorld) !== part.flipped) this.flip(part);
    }
    if (changed) this.map.needsUpdate = true;
  }

  private flip(part: Part): void {
    const index = part.into.array as Uint32Array;
    for (let i = part.from; i < part.to; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2]!, index[i + 1]!];
    part.flipped = !part.flipped;
    part.into.needsUpdate = true;
  }

  /** 留著重複用的零件要能再自己畫；材質是大家的，不丟 */
  dispose(): void {
    this.map.dispose();
    for (const mesh of this.root.children) (mesh as THREE.Mesh).geometry.dispose();
    for (const { mesh } of this.parts) mesh.layers.mask = 1;
  }
}
