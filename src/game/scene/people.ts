// Q 版人物。模型來自 VRoid 的 CC0 範例，用 tools/avatars 轉成 public/avatars 裡的精簡格式。
import * as THREE from 'three';
import { AVATARS, COLORS, OUTFITS, isOutfit, plainLook, type AvatarName, type ColorId, type Look } from '../outfits.ts';
import { accessoryShape } from './accessories.ts';
import CELLS from './avatar-cells.json';
import { outfitParts, type BoneName } from './clothes.ts';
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

const ALL = AVATARS;
/** 自製服裝照這個人的身體尺寸做 */
const MODEL: AvatarName = 'vivi';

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

/** 人物拆成三塊才能混搭；hands 是穿自製服裝時露出來的手 */
type Part = 'face' | 'hair' | 'body' | 'hands';

interface Avatar {
  name: AvatarName;
  geometry: THREE.BufferGeometry;
  parts: Record<Part, THREE.BufferGeometry>;
  material: THREE.Material;
  bones: Header['bones'];
  /** 頭頂高度、臉的前緣，都從脖子的關節算起 */
  headTop: number;
  faceFront: number;
  /** 頭殼的半寬；換髮型時頭髮照這個縮放 */
  skull: number;
}

const gradient: THREE.Texture = paint(3, 1, (ctx) => {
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
  roundFace(name, geometry);
  const parts = split(name, geometry);
  return { name, geometry, parts, material, bones: header.bones, ...measure(parts, header.bones[HEAD]!.at) };
}

// ---------- 拆開和換色 ----------

const ATLAS = 1024;
const HEAD = 2;
const HANDS = [4, 6];
/** 皮膚的身體貼圖固定在右上角 */
const BODY_CELL = [512, 0, 512];
type Cell = readonly number[];
const inCell = (x: number, y: number) => ([cx, cy, size]: Cell) => x >= cx! && x < cx! + size! && y >= cy! && y < cy! + size!;

/** 原本的下巴很尖：把臉的下半部修短一點、往兩側撐開，變成圓臉。 */
function roundFace(name: AvatarName, { attributes }: THREE.BufferGeometry): void {
  const at = attributes.position!.array as Float32Array;
  const uv = attributes.uv!.array;
  const joint = attributes.skinIndex!.array;
  const hair: Cell[] = CELLS[name].hair;
  const inFace: number[] = [];
  let chin = EYES;
  for (let i = 0; i < at.length / 3; i++) {
    const [u, v] = [(uv[i * 2]! / 65535) * ATLAS, (uv[i * 2 + 1]! / 65535) * ATLAS];
    const inside = inCell(u, v);
    if (joint[i * 4] !== HEAD || inside(BODY_CELL) || hair.some(inside)) continue;
    inFace.push(i);
    if (u < 512 && v < 512 && Math.hypot(u - 256, v - 256) < 250) chin = Math.min(chin, at[i * 3 + 1]!);
  }
  const cheek = chin + (EYES - chin) * 0.78;
  for (const i of inFace) {
    const t = Math.min(1, (cheek - at[i * 3 + 1]!) / (cheek - chin));
    if (t <= 0) continue;
    const low = Math.min(1, Math.max(0, (t - 0.25) / 0.7));
    at[i * 3]! *= 1 + 0.05 * Math.sin(Math.min(1, t * 1.6) * Math.PI) + 0.3 * low * low * (3 - 2 * low);
    at[i * 3 + 1] = cheek - (cheek - at[i * 3 + 1]!) * (1 - 0.14 * t * t);
  }
}

/** 依貼圖位置和骨頭，把三角形分成臉、頭髮、身體；頂點資料共用，只是索引不同。 */
function split(name: AvatarName, whole: THREE.BufferGeometry): Avatar['parts'] {
  const uv = whole.attributes.uv!.array;
  const joint = whole.attributes.skinIndex!.array;
  const index = (whole.index as THREE.BufferAttribute).array;
  const lists: Record<Part, number[]> = { face: [], hair: [], body: [], hands: [] };
  const cells: { hair: Cell[]; cloth: Cell[] } = CELLS[name];
  for (let i = 0; i < index.length; i += 3) {
    const v = index[i]!;
    const inside = inCell((uv[v * 2]! / 65535) * ATLAS, (uv[v * 2 + 1]! / 65535) * ATLAS);
    const bone = joint[v * 4]!;
    const skin = inside(BODY_CELL);
    const part = cells.hair.some(inside) ? 'hair' : (skin && bone !== HEAD) || cells.cloth.some(inside) ? 'body' : 'face';
    const triangle = [v, index[i + 1]!, index[i + 2]!];
    lists[part].push(...triangle);
    if (skin && HANDS.includes(bone)) lists.hands.push(...triangle);
  }
  const Type = whole.attributes.position!.count > 65535 ? Uint32Array : Uint16Array;
  return Object.fromEntries(
    Object.entries(lists).map(([part, list]) => {
      const g = new THREE.BufferGeometry();
      for (const [key, attribute] of Object.entries(whole.attributes)) g.setAttribute(key, attribute);
      g.setIndex(new THREE.BufferAttribute(new Type(list), 1));
      if (part === 'face') {
        g.morphTargetsRelative = true;
        g.morphAttributes.position = whole.morphAttributes.position!;
      }
      return [part, g];
    }),
  ) as Avatar['parts'];
}

function measure({ face, hair }: Avatar['parts'], [, neck, middle]: [number, number, number]): Pick<Avatar, 'headTop' | 'faceFront' | 'skull'> {
  const vertices = (g: THREE.BufferGeometry) => {
    const p = g.attributes.position!.array;
    return [...new Set(Array.from((g.index as THREE.BufferAttribute).array))].map((i) => [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!] as const);
  };
  // 呆毛不算，所以取排在前面一點的那個。
  const tops = vertices(hair).filter(([x, , z]) => Math.abs(x) < 0.1 && Math.abs(z) < 0.12).map(([, y]) => y).sort((a, b) => b - a);
  const front = Math.max(...vertices(face).filter(([x, y]) => Math.abs(x) < 0.17 && Math.abs(y - EYES) < 0.05).map(([, , z]) => z));
  // 臉的貼圖在左上角，四個角落是耳朵，不算。
  const uv = face.attributes.uv!.array;
  const at = face.attributes.position!.array;
  let skull = 0;
  for (const i of Array.from((face.index as THREE.BufferAttribute).array)) {
    const [u, v] = [(uv[i * 2]! / 65535) * ATLAS, (uv[i * 2 + 1]! / 65535) * ATLAS];
    if (u < 512 && v < 512 && Math.hypot(u - 256, v - 256) < 250) skull = Math.max(skull, Math.abs(at[i * 3]!));
  }
  return { skull, headTop: (tops[Math.floor(tops.length * 0.12)] ?? 1.35) - neck, faceFront: front - middle };
}

/** 所有人物的眼睛都在這個高度 */
const EYES = 1.02;

interface Tinted {
  material: THREE.Material;
  users: number;
}
/** 換過色的材質，同一種顏色大家共用 */
const tinted = new Map<string, Tinted>();

function tint(avatar: Avatar, part: 'hair' | 'cloth' | 'eyes', color: ColorId): { key: string; material: THREE.Material } {
  const key = `${avatar.name}-${part}-${color}`;
  let entry = tinted.get(key);
  if (!entry) {
    const cells: Cell[] = CELLS[avatar.name][part];
    // 頭髮都在貼圖的下半張，只留下半張比較省記憶體。
    const skip = part === 'hair' ? ATLAS / 2 : 0;
    const map = paint(ATLAS, ATLAS - skip, (ctx) => {
      ctx.drawImage(avatar.material.map!.image, 0, -skip);
      for (const [x, y, size] of cells) {
        const image = ctx.getImageData(x!, y! - skip, size!, size!);
        recolor(image.data, new THREE.Color(COLORS[color]).getHex(), part === 'cloth');
        ctx.putImageData(image, x!, y! - skip);
      }
    });
    map.flipY = false;
    if (skip) {
      map.repeat.set(1, 2);
      map.offset.set(0, -1);
    }
    entry = { material: toon({ map, alphaTest: 0.45 }), users: 0 };
    tinted.set(key, entry);
  }
  entry.users++;
  return { key, material: entry.material };
}

function release(key: string): void {
  const entry = tinted.get(key);
  if (!entry || --entry.users > 0) return;
  entry.material.map?.dispose();
  entry.material.dispose();
  tinted.delete(key);
}

/** 保留明暗，換成新的顏色；衣服只換主要的那個色系，白領子、花邊不動。 */
function recolor(data: Uint8ClampedArray, hex: number, mainOnly: boolean): void {
  const to = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  const light = (i: number) => (data[i]! * 0.3 + data[i + 1]! * 0.59 + data[i + 2]! * 0.11) / 255;
  const spread = (i: number) => Math.max(data[i]!, data[i + 1]!, data[i + 2]!) - Math.min(data[i]!, data[i + 1]!, data[i + 2]!);
  const hue = (i: number): number => {
    const [r, g, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
    const d = spread(i) || 1;
    const top = Math.max(r, g, b);
    return (top === r ? (g - b) / d + 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6;
  };
  let weight = (_: number): number => 1;
  if (mainOnly) {
    const bins = new Array<number>(24).fill(0);
    let colored = 0;
    let solid = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3]! < 128) continue;
      solid++;
      if (spread(i) < 50) continue;
      colored++;
      bins[Math.floor(hue(i) * 4) % 24]!++;
    }
    if (colored > solid * 0.25) {
      const main = (bins.indexOf(Math.max(...bins)) + 0.5) / 4;
      weight = (i) => {
        const away = Math.abs(((hue(i) - main + 9) % 6) - 3);
        return Math.min(1, Math.max(0, (spread(i) - 18) / 30)) * Math.min(1, Math.max(0, (1.1 - away) / 0.35));
      };
    } else weight = (i) => Math.min(1, Math.max(0, (0.78 - light(i)) / 0.15)) * Math.min(1, Math.max(0, (110 - spread(i)) / 40));
  }
  let sum = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const w = data[i + 3]! > 128 ? weight(i) : 0;
    sum += light(i) * w;
    total += w;
  }
  const mean = total > 0 ? sum / total : 0.5;
  for (let i = 0; i < data.length; i += 4) {
    const w = weight(i);
    if (w <= 0) continue;
    const shade = 1 + (light(i) - mean) * 1.5;
    for (let k = 0; k < 3; k++) {
      const fresh = shade <= 1 ? to[k]! * Math.max(0.25, shade) : to[k]! + (255 - to[k]!) * Math.min(1, (shade - 1) * 0.8);
      data[i + k] = data[i + k]! * (1 - w) + fresh * w;
    }
  }
}

const toon = (options: Record<string, unknown>) => new THREE.MeshToonMaterial({ gradientMap: gradient, side: THREE.DoubleSide, ...options });
const clothMaterial = toon({ vertexColors: true });

/** 把每根骨頭上的零件合成一個會跟著骨架動的模型。 */
function outfitGeometry(body: keyof typeof OUTFITS, color: ColorId | undefined, bones: Header['bones']): THREE.BufferGeometry {
  const parts = outfitParts(body, color ? COLORS[color] : OUTFITS[body].color);
  const list = Object.entries(parts).map(([bone, shape]) => ({ bone: bones.findIndex((b) => b.name === (bone as BoneName)), g: shape.geometry() }));
  const total = list.reduce((sum, { g }) => sum + g.attributes.position!.count, 0);
  const merged = new THREE.BufferGeometry();
  for (const key of ['position', 'normal', 'color']) {
    const all = new Float32Array(total * 3);
    let offset = 0;
    for (const { g } of list) {
      all.set(g.attributes[key]!.array, offset);
      offset += g.attributes[key]!.array.length;
    }
    merged.setAttribute(key, new THREE.BufferAttribute(all, 3));
  }
  const joints = new Uint8Array(total * 4);
  const weights = new Float32Array(total * 4);
  let at = 0;
  for (const { bone, g } of list) {
    for (let i = 0; i < g.attributes.position!.count; i++, at += 4) {
      joints[at] = bone;
      weights[at] = 1;
    }
    g.dispose();
  }
  merged.setAttribute('skinIndex', new THREE.BufferAttribute(joints, 4));
  merged.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4));
  return merged;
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
  private readonly tints: string[] = [];
  private readonly own: THREE.BufferGeometry[] = [];
  private gone = false;
  /** 人物檔案下載好、組裝完成 */
  readonly ready: Promise<void>;

  constructor(look: Look | AvatarName) {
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
    const wear = typeof look === 'string' ? plainLook(look) : look;
    this.ready = Promise.all([wear.face, wear.hair, isOutfit(wear.body) ? MODEL : wear.body].map(loadAvatar)).then(
      ([face, hair, body]) => this.build(wear, face!, hair!, body!),
      () => {}, // 開店前的 loadAvatars 會顯示錯誤
    );
  }

  /** 換造型時丟掉舊的人物；共用的模型和貼圖留著。 */
  dispose(): void {
    this.gone = true;
    this.tints.splice(0).forEach(release);
    this.own.splice(0).forEach((g) => g.dispose());
  }

  private build(look: Look, face: Avatar, hair: Avatar, body: Avatar): void {
    if (this.gone) return;
    const { bones } = body;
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
    // 每一塊都用自己原本的關節位置綁到同一副骨架上，不同人的頭和身體才接得起來。
    const bind = (geometry: THREE.BufferGeometry, material: THREE.Material, from: Avatar, size = 1): THREE.SkinnedMesh => {
      // size 以頭的關節為中心縮放
      const middle = from.bones[HEAD]!.at.map((v) => v * (1 - size)) as [number, number, number];
      const inverse = ({ at }: Header['bones'][number]) =>
        new THREE.Matrix4().makeTranslation(middle[0] - at[0], middle[1] - at[1], middle[2] - at[2]).scale(new THREE.Vector3(size, size, size));
      const mesh = new THREE.SkinnedMesh(geometry, material);
      mesh.frustumCulled = false;
      mesh.bind(new THREE.Skeleton(list, from.bones.map(inverse)), new THREE.Matrix4());
      this.body.add(mesh);
      return mesh;
    };
    const paintOf = (avatar: Avatar, part: 'hair' | 'cloth' | 'eyes', color: ColorId | undefined): THREE.Material => {
      if (!color) return avatar.material;
      const { key, material } = tint(avatar, part, color);
      this.tints.push(key);
      return material;
    };
    this.body.add(list[0]!);
    const fit = face.skull / hair.skull;
    const whole = face === hair && hair === body && !isOutfit(look.body) && !look.eyeColor && !look.hairColor && !look.bodyColor;
    if (whole) this.mesh = bind(body.geometry, body.material, body);
    else {
      this.mesh = bind(face.parts.face, paintOf(face, 'eyes', look.eyeColor), face);
      bind(hair.parts.hair, paintOf(hair, 'hair', look.hairColor), hair, fit);
      if (isOutfit(look.body)) {
        const geometry = outfitGeometry(look.body, look.bodyColor, bones);
        this.own.push(geometry);
        bind(geometry, clothMaterial, body);
        bind(body.parts.hands, body.material, body);
      } else bind(body.parts.body, paintOf(body, 'cloth', look.bodyColor), body);
    }

    const attach = (id: Look['hat'], bone: BoneName, at: [number, number, number]) => {
      if (!id) return;
      const mesh = accessoryShape(id).mesh();
      this.own.push(mesh.geometry);
      mesh.position.set(...at);
      this.bones[bone]!.add(mesh);
    };
    attach(look.hat, 'head', [0, hair.headTop * fit, 0]);
    attach(look.glasses, 'head', [0, EYES - face.bones[HEAD]!.at[1], face.faceFront]);
    attach(look.back, 'spine', [0, 0.15, -0.13]);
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
