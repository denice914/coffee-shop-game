// Q 版人物。模型來自 VRoid 的 CC0 範例，用 tools/avatars 轉成 public/avatars 裡的精簡格式。
import * as THREE from 'three';
import { FoodSpot } from './food.ts';
import { Shape, paint } from './shape.ts';

type Mood = 'calm' | 'happy' | 'angry';

/** 請了店員以後，最後一位改當店員，不再當客人 */
export const CUSTOMER_LOOKS = ['darkness', 'shino', 'neko', 'vita', 'shibu', 'boy'] as const;
export const HELPER_LOOK = 'boy';
export const STAFF_LOOK = 'vivi';
export const BARISTA_LOOK = 'fumiriya';
export const BAKER_LOOK = 'victoria';
export type AvatarName = (typeof CUSTOMER_LOOKS)[number] | typeof STAFF_LOOK | typeof BARISTA_LOOK | typeof BAKER_LOOK;
const ALL: AvatarName[] = [STAFF_LOOK, BARISTA_LOOK, BAKER_LOOK, ...CUSTOMER_LOOKS];

/** 沙發坐墊的高度 */
const SEAT_HEIGHT = 0.5;
/** 比真實比例大一點，手機上才看得清楚 */
const SIZE = 1.15;

// ---------- 讀取 ----------

interface Header {
  range: number;
  vertices: number;
  indices: number;
  bones: { name: string; parent: number; at: [number, number, number] }[];
  morphs: { name: string; count: number }[];
}

interface Avatar {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  bones: Header['bones'];
}

const gradient = paint(3, 1, (ctx) => {
  ['#c4acc9', '#f3e6f0', '#ffffff'].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(i, 0, 1, 1);
  });
});
gradient.minFilter = gradient.magFilter = THREE.NearestFilter;

const cache = new Map<AvatarName, Promise<Avatar>>();

function loadAvatar(name: AvatarName): Promise<Avatar> {
  let loading = cache.get(name);
  if (!loading) {
    loading = fetchAvatar(name);
    cache.set(name, loading);
    loading.catch(() => cache.delete(name));
  }
  return loading;
}

/** 開店前把所有人物先下載好；onProgress 回報完成的比例。 */
export async function loadAvatars(onProgress: (ratio: number) => void): Promise<void> {
  let done = 0;
  await Promise.all(ALL.map((name) => loadAvatar(name).then(() => onProgress(++done / ALL.length))));
}

async function fetchAvatar(name: AvatarName): Promise<Avatar> {
  const base = `${import.meta.env.BASE_URL}avatars/${name}`;
  const [response, map] = await Promise.all([fetch(`${base}.bin`), new THREE.TextureLoader().loadAsync(`${base}.webp`)]);
  if (!response.ok) throw new Error(`人物 ${name} 下載失敗（${response.status}）`);
  const buffer = await response.arrayBuffer();
  map.flipY = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const headerLength = new Uint32Array(buffer, 0, 1)[0]!;
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerLength))) as Header;
  let offset = 4 + headerLength;
  // 每一段都從 4 的倍數開始，和 tools/avatars/convert.html 的寫法對應。
  const take = <T>(Type: { new (b: ArrayBuffer, o: number, n: number): T; BYTES_PER_ELEMENT: number }, count: number): T => {
    const array = new Type(buffer, offset, count);
    offset += Math.ceil((count * Type.BYTES_PER_ELEMENT) / 4) * 4;
    return array;
  };
  const n = header.vertices;
  const scale = header.range / 32767;
  const positions = Float32Array.from(take(Int16Array, n * 3), (v) => v * scale);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const normals = take(Int8Array, n * 3);
  geometry.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(normals, (v) => v / 127), 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(take(Uint16Array, n * 2), 2, true));
  geometry.setAttribute('skinIndex', new THREE.BufferAttribute(take(Uint8Array, n * 4), 4));
  geometry.setAttribute('skinWeight', new THREE.BufferAttribute(take(Uint8Array, n * 4), 4, true));
  geometry.setIndex(new THREE.BufferAttribute(n > 65535 ? take(Uint32Array, header.indices) : take(Uint16Array, header.indices), 1));
  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = header.morphs.map(({ count }) => {
    const which = take(Uint32Array, count);
    const moves = take(Int16Array, count * 3);
    const delta = new Float32Array(n * 3);
    which.forEach((vertex, i) => {
      for (let axis = 0; axis < 3; axis++) delta[vertex * 3 + axis] = moves[i * 3 + axis]! * scale;
    });
    return new THREE.BufferAttribute(delta, 3);
  });

  const material = new THREE.MeshToonMaterial({ map, gradientMap: gradient, alphaTest: 0.45, side: THREE.DoubleSide });
  return { geometry, material, bones: header.bones };
}

// ---------- 人物 ----------

/** 影子用簡單的替身來投，比用完整模型省很多。 */
const shadowGeometry = new Shape()
  .ball(0.3, 0.3, 0.27, '#000000', { at: [0, 1.2, 0] }, 10)
  .tube(0.13, 0.27, 0.6, '#000000', { at: [0, 0.4, 0] }, 10)
  .tube(0.11, 0.1, 0.42, '#000000', { at: [0, 0, 0] }, 8)
  .geometry();
const shadowMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

export interface Pose {
  walking?: boolean;
  sitting?: boolean;
  working?: boolean;
  carrying?: boolean;
  waving?: boolean;
  mood?: Mood;
  headTurn?: number;
}

export class Person extends THREE.Group {
  readonly hands = Array.from({ length: 4 }, () => new FoodSpot());
  heading = 0;
  movedAt = -1;
  private readonly body = new THREE.Group();
  private readonly phase = Math.random() * 10;
  private mesh: THREE.SkinnedMesh | null = null;
  private bones: Record<string, THREE.Bone> = {};
  private hipHeight = 0.5;

  constructor(name: AvatarName) {
    super();
    const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
    shadow.castShadow = true;
    this.hands.forEach((spot, i) => {
      spot.position.set(i % 2 ? 0.19 : -0.19, 0.62, i < 2 ? 0.42 : 0.72);
      spot.scale.setScalar(1.3);
    });
    this.body.scale.setScalar(SIZE);
    this.body.add(shadow, ...this.hands);
    this.add(this.body);
    loadAvatar(name).then(
      (avatar) => this.build(avatar),
      () => {}, // 開店前的 loadAvatars 會顯示錯誤
    );
  }

  private build({ geometry, material, bones }: Avatar): void {
    const list = bones.map(({ at, parent }) => {
      const bone = new THREE.Bone();
      const from = parent >= 0 ? bones[parent]!.at : [0, 0, 0];
      bone.position.set(at[0] - from[0]!, at[1] - from[1]!, at[2] - from[2]!);
      return bone;
    });
    bones.forEach(({ name, parent }, i) => {
      this.bones[name] = list[i]!;
      if (parent >= 0) list[parent]!.add(list[i]!);
    });
    this.hipHeight = bones[0]!.at[1];
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.add(list[0]!);
    mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(list));
    this.mesh = mesh;
    this.body.add(mesh);
  }

  animate(time: number, pose: Pose): void {
    const { mesh, bones } = this;
    if (!mesh) return;
    const t = time + this.phase;
    const step = Math.sin(t * 10);
    const swing = pose.walking ? step * 0.6 : 0;
    this.body.position.y = pose.sitting ? SEAT_HEIGHT + 0.05 - this.hipHeight * SIZE : pose.walking ? Math.abs(step) * 0.05 : 0;

    for (const [side, sign] of [['left', 1], ['right', -1]] as const) {
      const leg = bones[`${side}UpperLeg`]!;
      const knee = bones[`${side}LowerLeg`]!;
      const arm = bones[`${side}UpperArm`]!;
      const elbow = bones[`${side}LowerArm`]!;
      leg.rotation.x = pose.sitting ? -1.4 : swing * sign;
      knee.rotation.x = pose.sitting ? 1.15 + Math.sin(t * 1.7 + sign) * 0.08 : pose.walking ? Math.max(0, -step * sign) * 0.7 : 0;
      arm.rotation.set(-swing * sign * 0.8, 0, sign * (0.06 + Math.sin(t * 2) * 0.015));
      elbow.rotation.set(pose.walking ? -0.35 : -0.08, 0, 0);
      if (pose.carrying) {
        arm.rotation.x = -0.5;
        elbow.rotation.x = -1.1;
      } else if (pose.working) {
        arm.rotation.x = -0.75 + Math.sin(t * 12 + sign) * 0.22;
        elbow.rotation.x = -0.8;
      }
    }
    if (pose.waving) {
      bones.leftUpperArm!.rotation.set(0, 0, 2.5);
      bones.leftLowerArm!.rotation.set(0, 0, Math.sin(t * 9) * 0.35);
    }
    bones.spine!.rotation.set(pose.working ? 0.1 : Math.sin(t * 2) * 0.012, 0, pose.walking ? step * 0.03 : 0);
    bones.head!.rotation.set(pose.sitting ? 0.02 : 0, pose.headTurn ?? 0, Math.sin(t * 1.3) * 0.04);

    const face = mesh.morphTargetInfluences!;
    face[0] = pose.mood === 'happy' ? 1 : 0;
    face[1] = pose.mood === 'angry' ? 1 : 0;
    face[2] = pose.mood !== 'happy' && t % 3.7 < 0.13 ? 1 : 0;
  }
}
