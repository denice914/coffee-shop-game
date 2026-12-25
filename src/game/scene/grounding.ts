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

/** 模型貼近地面的部分，轉成一格一格的點；座標是 root 裡面的 */
function printsOf(root: THREE.Object3D): Prints {
  root.updateMatrixWorld(true);
  const cells = new Map<string, [number, number, number]>();
  const home = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const step = CELL * 0.8;
  const mark = (x: number, y: number, z: number): void => {
    if (y < FLAT || y > NEAR) return;
    const key = `${Math.round(x / step)},${Math.round(z / step)}`;
    const dark = 1 - (y / NEAR) * 0.75;
    const old = cells.get(key);
    if (!old || old[2] < dark) cells.set(key, [x, z, dark]);
  };
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object instanceof THREE.SkinnedMesh) return;
    const { position } = object.geometry.attributes;
    if (!position) return;
    const { array } = position;
    const index = (object.geometry.index as THREE.BufferAttribute | null)?.array;
    const place = new THREE.Matrix4().multiplyMatrices(home, object.matrixWorld);
    const count = index ? index.length : position.count;
    for (let i = 0; i < count; i += 3) {
      [a, b, c].forEach((v, k) => {
        const at = (index ? index[i + k]! : i + k) * 3;
        v.set(array[at]!, array[at + 1]!, array[at + 2]!).applyMatrix4(place);
      });
      if (Math.min(a.y, b.y, c.y) > NEAR || Math.max(a.y, b.y, c.y) < FLAT) continue;
      // 小三角形點三個角就夠，大塊的面要鋪滿
      const long = Math.max(Math.hypot(a.x - b.x, a.z - b.z), Math.hypot(b.x - c.x, b.z - c.z), Math.hypot(c.x - a.x, c.z - a.z), 0.001);
      const n = Math.min(80, Math.ceil(long / step));
      for (let u = 0; u <= n; u++) {
        for (let v = 0; v <= n - u; v++) {
          const [p, q] = [u / n, v / n];
          const r = 1 - p - q;
          mark(a.x * p + b.x * q + c.x * r, a.y * p + b.y * q + c.y * r, a.z * p + b.z * q + c.z * r);
        }
      }
    }
  });
  return Float32Array.from([...cells.values()].flat());
}

export class Grounding {
  readonly mesh: THREE.Mesh;
  private readonly fixed: Float32Array;
  private readonly prints: Prints[];
  private readonly canvas = document.createElement('canvas');
  private readonly map: THREE.CanvasTexture;
  private readonly image: ImageData;
  private seen = '';

  /** box 是地板的範圍；fixed 是不會搬的（牆、櫃台、機器），movable 是家具 */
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
    const now = this.movable.map(({ visible, position, scale, rotation }) => (visible ? `${position.x.toFixed(2)},${position.z.toFixed(2)},${scale.x > 0},${rotation.y.toFixed(1)}` : '')).join('|');
    if (now === this.seen) return;
    this.seen = now;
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

/** 往一個方向抹開：每一格換成前後 r 格的平均 */
function smear(from: Float32Array, w: number, h: number, step: number, r: number): Float32Array {
  const to = new Float32Array(from.length);
  const across = step === 1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) {
        const [i, j] = across ? [x + k, y] : [x, y + k];
        if (i >= 0 && j >= 0 && i < w && j < h) sum += from[j * w + i]!;
      }
      to[y * w + x] = sum / (r * 2 + 1);
    }
  }
  return to;
}
