// Q 版人物。模型來自 VRoid 的 CC0 範例，用 tools/avatars 轉成 public/avatars 裡的精簡格式。
import * as THREE from 'three';
import { FoodSpot } from './food.ts';
import { Shape, paint } from './shape.ts';

export type Mood = 'calm' | 'smile' | 'happy' | 'wow' | 'wink' | 'worried' | 'sad' | 'angry';
/** 手上的動作 */
export type Act = 'wave' | 'work' | 'carry' | 'cheer' | 'think' | 'pat' | 'dance';

/** 人物檔裡的表情，順序和 tools/avatars/convert.html 一樣 */
const MORPHS = ['joy', 'angry', 'blink', 'sorrow', 'fun', 'surprised', 'talk', 'wink'] as const;
type Face = Partial<Record<(typeof MORPHS)[number], number>>;

const FACES: Record<Mood, Face> = {
  calm: {},
  smile: { fun: 0.85 },
  happy: { joy: 1 },
  wow: { surprised: 1 },
  wink: { fun: 0.7, wink: 1 },
  worried: { sorrow: 0.6 },
  sad: { sorrow: 1 },
  angry: { angry: 1 },
};
/** 沒事的時候偶爾換一下表情 */
const IDLE_FACES: Mood[] = ['smile', 'calm', 'wink', 'calm', 'smile', 'wow', 'calm'];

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
  act?: Act | undefined;
  mood?: Mood;
  /** 嘴巴一張一合：說話或吃東西 */
  talk?: boolean;
  /** 跟著音樂搖頭 */
  sway?: boolean;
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
  private last = 0;
  private readonly face = MORPHS.map(() => 0);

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

  /** 慢慢轉向 */
  turn(goal: number, dt: number): void {
    const turn = Math.atan2(Math.sin(goal - this.rotation.y), Math.cos(goal - this.rotation.y));
    this.rotation.y += turn * Math.min(1, dt * 12);
  }

  animate(time: number, pose: Pose): void {
    const { mesh, bones } = this;
    if (!mesh) return;
    const t = time + this.phase;
    const step = Math.sin(t * 10);
    const swing = pose.walking ? step * 0.6 : 0;
    const { act } = pose;
    const beat = Math.sin(t * 7);
    const hop = act === 'cheer' ? Math.abs(Math.sin(t * 7)) * 0.12 : act === 'dance' ? Math.abs(beat) * 0.05 : 0;
    this.body.position.y = pose.sitting ? SEAT_HEIGHT + 0.05 - this.hipHeight * SIZE : pose.walking ? Math.abs(step) * 0.05 : hop;

    for (const [side, sign] of [['left', 1], ['right', -1]] as const) {
      const leg = bones[`${side}UpperLeg`]!;
      const knee = bones[`${side}LowerLeg`]!;
      const arm = bones[`${side}UpperArm`]!;
      const elbow = bones[`${side}LowerArm`]!;
      leg.rotation.x = pose.sitting ? -1.4 : swing * sign;
      knee.rotation.x = pose.sitting ? 1.15 + Math.sin(t * 1.7 + sign) * 0.08 : pose.walking ? Math.max(0, -step * sign) * 0.7 : 0;
      arm.rotation.set(-swing * sign * 0.8, 0, sign * (0.06 + Math.sin(t * 2) * 0.015));
      elbow.rotation.set(pose.walking ? -0.35 : -0.08, 0, 0);
      switch (act) {
        case 'carry':
          arm.rotation.x = -0.5;
          elbow.rotation.x = -1.1;
          break;
        case 'work':
          arm.rotation.x = -0.75 + Math.sin(t * 12 + sign) * 0.22;
          elbow.rotation.x = -0.8;
          break;
        case 'cheer':
          arm.rotation.set(0, 0, sign * (2.45 + Math.sin(t * 14) * 0.15));
          elbow.rotation.set(0, 0, 0);
          break;
        case 'dance':
          arm.rotation.set(-0.5 + beat * sign * 0.45, 0, sign * 0.35);
          elbow.rotation.x = -1.2;
          break;
      }
    }
    if (act === 'wave') {
      bones.leftUpperArm!.rotation.set(0, 0, 2.5);
      bones.leftLowerArm!.rotation.set(0, 0, Math.sin(t * 9) * 0.35);
    } else if (act === 'think') {
      bones.rightUpperArm!.rotation.set(-0.75, 0, 0.25);
      bones.rightLowerArm!.rotation.set(-2, 0, 0);
    } else if (act === 'pat') {
      bones.rightUpperArm!.rotation.set(-0.9 + Math.sin(t * 8) * 0.12, 0, 0);
      bones.rightLowerArm!.rotation.set(-0.15, 0, 0);
    }
    const lean = act === 'pat' ? 0.4 : act === 'work' ? 0.1 : Math.sin(t * 2) * 0.012;
    bones.spine!.rotation.set(lean, 0, pose.walking ? step * 0.03 : act === 'dance' ? beat * 0.09 : 0);

    // 沒事做時，每隔幾秒換個表情、看看旁邊。
    const turnNo = Math.floor(t / 3.4);
    const idle = (pose.mood ?? 'calm') === 'calm' && t % 3.4 < 1.7;
    const glance = idle && !pose.walking ? Math.sin(turnNo * 12.9) * 0.4 : 0;
    const nod = act === 'think' ? 0.12 : pose.sitting ? 0.02 : 0;
    bones.head!.rotation.set(nod, (pose.headTurn ?? 0) + glance, pose.sway || act === 'dance' ? beat * 0.14 : act === 'think' ? 0.15 : Math.sin(t * 1.3) * 0.04);
    this.setFace(mesh, idle ? IDLE_FACES[turnNo % IDLE_FACES.length]! : (pose.mood ?? 'calm'), pose.talk === true, t, Math.min(0.1, Math.max(0, time - this.last)));
    this.last = time;
  }

  /** 表情慢慢變過去，不會一下子跳掉。 */
  private setFace(mesh: THREE.SkinnedMesh, mood: Mood, talk: boolean, t: number, dt: number): void {
    const target = FACES[mood];
    const ease = Math.min(1, dt * 11);
    const face = mesh.morphTargetInfluences!;
    MORPHS.forEach((name, i) => {
      let goal = target[name] ?? 0;
      if (name === 'talk' && talk) goal = Math.max(0, Math.sin(t * 13)) * 0.7;
      this.face[i]! += (goal - this.face[i]!) * (name === 'talk' ? Math.min(1, dt * 25) : ease);
      face[i] = this.face[i]!;
    });
    // 眼睛本來就瞇著的表情不用眨眼。
    const blink = mood !== 'happy' && mood !== 'wink' && mood !== 'wow' && t % 3.7 < 0.13;
    if (blink) face[MORPHS.indexOf('blink')] = 1;
  }
}
