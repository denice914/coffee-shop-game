// 家具、櫃台和機器底下的柔和陰影：從上面往下看，把離地近的部分畫成一張模糊的影子。
// 整間店共用一張小貼圖，只多畫一次；家具搬動時才重算。
import * as THREE from 'three';

/** 一格多大（公尺）；離地多高以內算「貼近地面」 */
const CELL = 0.07;
const NEAR = 0.5;
/** 地毯、踏墊這種薄薄的不算 */
const FLAT = 0.06;
const COLOR = [74, 30, 44] as const;
const STRENGTH = 0.7;

/** 一組點：x、z、多濃 */
type Prints = Float32Array;

/** 同一個模型只算一次，用它的第一個零件認 */
const done = new WeakMap<THREE.BufferGeometry, Prints>();

/** 模型貼近地面的部分，轉成一格一格的點；座標是 root 裡面的 */
function printsOf(root: THREE.Object3D): Prints {
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => void (o instanceof THREE.Mesh && !(o instanceof THREE.SkinnedMesh) && o.geometry.attributes.position && meshes.push(o)));
  const key = meshes[0]?.geometry;
  const known = key && done.get(key);
  if (known) return known;
  root.updateMatrixWorld(true);
  const cells = new Map<number, number>();
  const list: number[] = [];
  const home = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const place = new THREE.Matrix4();
  const step = CELL * 0.8;
  const mark = (x: number, y: number, z: number): void => {
    if (y < FLAT || y > NEAR) return;
    const cell = (Math.round(x / step) + 4096) * 8192 + Math.round(z / step) + 4096;
    const dark = 1 - (y / NEAR) * 0.75;
    const old = cells.get(cell);
    if (old === undefined) {
      cells.set(cell, list.length);
      list.push(x, z, dark);
    } else if (list[old + 2]! < dark) {
      list[old] = x;
      list[old + 1] = z;
      list[old + 2] = dark;
    }
  };
  for (const { geometry, matrixWorld } of meshes) {
    const { array, count } = geometry.attributes.position!;
    const m = place.multiplyMatrices(home, matrixWorld).elements;
    const at = new Float32Array(count * 3);
    for (let i = 0; i < at.length; i += 3) {
      const [x, y, z] = [array[i]!, array[i + 1]!, array[i + 2]!];
      at[i] = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!;
      at[i + 1] = m[1]! * x + m[5]! * y + m[9]! * z + m[13]!;
      at[i + 2] = m[2]! * x + m[6]! * y + m[10]! * z + m[14]!;
      mark(at[i]!, at[i + 1]!, at[i + 2]!);
    }
    // 小三角形有三個角就夠了，大塊的面要鋪滿
    const index = geometry.index?.array;
    const total = index ? index.length : count;
    for (let i = 0; i < total; i += 3) {
      const a = (index ? index[i]! : i) * 3;
      const b = (index ? index[i + 1]! : i + 1) * 3;
      const c = (index ? index[i + 2]! : i + 2) * 3;
      const [ax, ay, az] = [at[a]!, at[a + 1]!, at[a + 2]!];
      const [bx, by, bz] = [at[b]!, at[b + 1]!, at[b + 2]!];
      const [cx, cy, cz] = [at[c]!, at[c + 1]!, at[c + 2]!];
      if ((ay > NEAR && by > NEAR && cy > NEAR) || (ay < FLAT && by < FLAT && cy < FLAT)) continue;
      const long = Math.sqrt(Math.max((ax - bx) ** 2 + (az - bz) ** 2, (bx - cx) ** 2 + (bz - cz) ** 2, (cx - ax) ** 2 + (cz - az) ** 2));
      const n = Math.min(80, Math.ceil(long / step));
      if (n < 2) continue;
      for (let u = 0; u <= n; u++) {
        for (let v = 0; v <= n - u; v++) {
          const p = u / n;
          const q = v / n;
          const r = 1 - p - q;
          mark(ax * p + bx * q + cx * r, ay * p + by * q + cy * r, az * p + bz * q + cz * r);
        }
      }
    }
  }
  const prints = Float32Array.from(list);
  if (key) done.set(key, prints);
  return prints;
}

export class Grounding {
  readonly mesh: THREE.Mesh;
  private readonly fixed: Float32Array;
  private readonly prints: Prints[];
  private readonly canvas = document.createElement('canvas');
  private readonly map: THREE.CanvasTexture;
  private readonly image: ImageData;
  private drawn = false;
  /** 上次每件家具在哪裡：x、z、有沒有左右翻、轉多少、有沒有擺出來 */
  private readonly seen: Float32Array;

  /** box 是地板的範圍；fixed 是不會搬的（牆、櫃台）；movable 是家具和機器，還沒解鎖、看不到的就沒有影子 */
  constructor(private readonly box: readonly [number, number, number, number], fixed: readonly THREE.Object3D[], private readonly movable: readonly THREE.Object3D[]) {
    const [x0, z0, x1, z1] = box;
    const [w, h] = [Math.ceil((x1 - x0) / CELL), Math.ceil((z1 - z0) / CELL)];
    this.canvas.width = w;
    this.canvas.height = h;
    this.image = this.canvas.getContext('2d')!.createImageData(w, h);
    for (let i = 0; i < w * h; i++) this.image.data.set(COLOR, i * 4);
    this.fixed = new Float32Array(w * h);
    for (const object of fixed) this.stamp(this.fixed, printsOf(object), object);
    this.prints = movable.map(printsOf);
    this.seen = new Float32Array(movable.length * 5).fill(NaN);
    this.map = new THREE.CanvasTexture(this.canvas);
    this.map.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(x1 - x0, z1 - z0),
      new THREE.MeshBasicMaterial({ map: this.map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    );
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.set((x0 + x1) / 2, 0.045, (z0 + z1) / 2);
    this.mesh.renderOrder = -1;
    this.update();
  }

  private stamp(grid: Float32Array, prints: Prints, object: THREE.Object3D): void {
    // 掛在牆上、放在吧台上的，地上沒有影子
    if (object.position.y > 0.3) return;
    object.updateMatrixWorld(true);
    const [x0, z0] = this.box;
    const { width: w, height: h } = this.canvas;
    const at = new THREE.Vector3();
    for (let i = 0; i < prints.length; i += 3) {
      at.set(prints[i]!, 0, prints[i + 1]!).applyMatrix4(object.matrixWorld);
      const [x, z] = [Math.floor((at.x - x0) / CELL), Math.floor((at.z - z0) / CELL)];
      if (x < 0 || z < 0 || x >= w || z >= h) continue;
      grid[z * w + x] = Math.max(grid[z * w + x]!, prints[i + 2]!);
    }
  }

  /** 家具的位置或收起來的樣子變了才重算 */
  update(): void {
    const { seen } = this;
    let moved = false;
    this.movable.forEach(({ visible, position, scale, rotation }, i) => {
      const now = visible ? [position.x, position.z, Math.sign(scale.x), rotation.y, 1] : [0, 0, 0, 0, 0];
      for (let k = 0; k < 5; k++) {
        if (Math.abs(seen[i * 5 + k]! - now[k]!) < 0.005) continue;
        seen[i * 5 + k] = now[k]!;
        moved = true;
      }
    });
    if (!moved && this.drawn) return;
    this.drawn = true;
    const { width: w, height: h } = this.canvas;
    let grid: Float32Array = this.fixed.slice();
    this.movable.forEach((object, i) => object.visible && this.stamp(grid, this.prints[i]!, object));
    // 糊開：左右、上下各抹兩次
    for (let pass = 0; pass < 2; pass++) grid = smear(smear(grid, w, h, 1, 3), w, h, w, 3);
    const { data } = this.image;
    for (let i = 0; i < grid.length; i++) data[i * 4 + 3] = 255 * STRENGTH * Math.min(1, grid[i]! * 1.9);
    this.canvas.getContext('2d')!.putImageData(this.image, 0, 0);
    this.map.needsUpdate = true;
  }
}

/** 往一個方向抹開：每一格換成前後 r 格的平均。邊走邊加新的、減舊的，不用每格重加 */
function smear(from: Float32Array, w: number, h: number, step: number, r: number): Float32Array {
  const to = new Float32Array(from.length);
  const across = step === 1;
  const [lines, long, jump] = across ? [h, w, w] : [w, h, 1];
  for (let line = 0; line < lines; line++) {
    const start = line * jump;
    let sum = 0;
    for (let i = 0; i < Math.min(r, long); i++) sum += from[start + i * step]!;
    for (let i = 0; i < long; i++) {
      if (i + r < long) sum += from[start + (i + r) * step]!;
      to[start + i * step] = sum / (r * 2 + 1);
      if (i >= r) sum -= from[start + (i - r) * step]!;
    }
  }
  return to;
}
