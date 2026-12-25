// 所有人的骨架資料放在同一張表：每格畫面只傳一次給顯示卡，不用一塊一塊傳（滿座時有七十幾塊）。
import * as THREE from 'three';

/** 一行放一副骨架，最多 16 根骨頭 */
const BONES = 16;
const LINE = BONES * 16;

let data = new Float32Array(LINE * 64);
const makeMap = () => new THREE.DataTexture(data, BONES * 4, data.length / LINE, THREE.RGBAFormat, THREE.FloatType);
let map = makeMap();
const users: (SharedSkeleton | undefined)[] = [];

// 第幾行記在 bindMatrix 裡（模型本來就對好了，那個矩陣用不到）
const patch = (chunk: string, from: string, to: string): void => {
  const source = THREE.ShaderChunk[chunk]!;
  if (!source.includes(from)) throw new Error(`著色器裡找不到 ${from}`);
  THREE.ShaderChunk[chunk] = source.replace(from, to);
};
patch('skinning_pars_vertex', 'int j = int( i ) * 4;', 'int j = int( i ) * 4 + int( bindMatrix[ 3 ].x + 0.5 ) * size;');
patch('skinning_vertex', 'bindMatrix * vec4( transformed, 1.0 )', 'vec4( transformed, 1.0 )');
patch('skinnormal_vertex', 'skinMatrix * bindMatrix;', 'skinMatrix;');

export class SharedSkeleton extends THREE.Skeleton {
  private readonly line: number;

  constructor(bones: THREE.Bone[], inverses: THREE.Matrix4[]) {
    super(bones, inverses);
    if (bones.length > BONES) throw new Error(`骨頭太多：${bones.length}`);
    const free = users.indexOf(undefined);
    this.line = free < 0 ? users.length : free;
    users[this.line] = this;
    if ((this.line + 1) * LINE > data.length) grow();
    this.settle();
  }

  // three.js 自己會問這張圖、改了就標記要重傳；大家回答同一張
  get boneTexture(): THREE.DataTexture {
    return map;
  }
  set boneTexture(_: unknown) {}

  /** 算好的骨頭直接寫進大表 */
  settle(): void {
    this.boneMatrices = data.subarray(this.line * LINE, this.line * LINE + this.bones.length * 16);
  }

  attach(mesh: THREE.SkinnedMesh): void {
    const where = new THREE.Matrix4();
    where.elements[12] = this.line;
    mesh.bind(this, where);
  }

  override dispose(): void {
    if (users[this.line] === this) users[this.line] = undefined;
  }
}

/** 人太多放不下了，換一張兩倍大的 */
function grow(): void {
  const bigger = new Float32Array(data.length * 2);
  bigger.set(data);
  data = bigger;
  map.dispose();
  map = makeMap();
  for (const user of users) user?.settle();
}
