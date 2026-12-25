// Q 版人物。模型來自 VRoid 的 CC0 範例，用 tools/avatars 轉成 public/avatars 裡的精簡格式。
import * as THREE from 'three';
import {
  AVATARS, COLORS, OUTFITS, SCARLET, SKINS, WIGS, isNewFace, isOutfit, isWig, plainLook,
  type AccessoryId, type AvatarName, type BuildId, type ColorId, type FaceId, type FaceNewId, type HairId, type Look, type OutfitId, type WigStyle,
} from '../outfits.ts';
import { accessoryShape } from './accessories.ts';
import CELLS from './avatar-cells.json';
import { outfitParts } from './clothes.ts';
import { FOLKS, isFolk, type Folk, type FolkId } from '../folks.ts';
import type { LocalId } from '../locals.ts';
import { LOCALS_A } from './locals-a.ts';
import { LOCALS_B } from './locals-b.ts';
import { DREAMERS, isDreamer, type Dreamer, type DreamerId } from '../dreams.ts';
import { DREAMER_COSTUMES } from './dreamers.ts';
import type { PerformerId, Play } from '../shows.ts';
import { PERFORMER_COSTUMES } from './performers.ts';
import { TRADER_COSTUME } from './trader-wear.ts';
import { DELIVERER_COSTUMES } from './deliverers.ts';
import { FOLK_COSTUMES, baby, babySeat, cane, stroller } from './folks.ts';
import { Clothes, SKIN, type BoneName, type Parts } from './tailor.ts';
import { builder } from './builds.ts';
import { FACE_RECIPES, IRIS_CELL, reshape, repaint } from './faces.ts';
import { WIG_STYLES, hairMap, wigGeometry } from './wigs.ts';
import { CROWN, Flow, LOOSE, hairLoose, hemLoose, loosen } from './flow.ts';
import { GAITS, type Gait, type GaitId, type Hold } from '../gaits.ts';
import { FoodSpot } from './food.ts';
import { smooth, type Bite } from './meal.ts';
import { castShade, dropShade, shadeGeometry, shadeMaterial } from './shades.ts';
import type { Wisps } from './wisps.ts';
import type { Savour } from './savour.ts';
import type { ChoreId, Frame, Thing } from './chores.ts';
import { Toolbelt, heldMesh, type Grip } from './toolbelt.ts';
import type { BagId } from './belongings.ts';
import { postureArms, postureLegs, type PostureId } from './postures.ts';
import type { ItemId } from '../menu.ts';
import { fabricOf } from './fabrics.ts';
import { CUTOUT, personMaterial, type Fabric, type Finish } from './finish.ts';
import { SharedSkeleton } from './bones.ts';
import { Shape, indexArray, paint, solid } from './shape.ts';

export type Mood = 'calm' | 'smile' | 'happy' | 'wow' | 'wink' | 'worried' | 'sad' | 'angry' | 'love' | 'shy' | 'sleepy' | 'cry' | 'laugh' | 'smug' | 'pout' | 'sour';
/** 手上的動作；bow 以下是互動用的表情動作 */
export type Act =
  | 'wave' | 'work' | 'carry' | 'cheer' | 'think' | 'pat' | 'dance'
  | 'bow' | 'clap' | 'heart' | 'peace' | 'jump' | 'spin' | 'shrug' | 'cry' | 'stomp' | 'shy' | 'stretch' | 'gasp' | 'nod' | 'proud' | 'kneel' | Play;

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
  love: { joy: 1 },
  shy: { fun: 0.55, sorrow: 0.35 },
  sleepy: { blink: 0.72, sorrow: 0.25 },
  cry: { sorrow: 1, blink: 0.5 },
  laugh: { joy: 1 },
  smug: { fun: 0.75, angry: 0.4 },
  pout: { angry: 0.55, sorrow: 0.5 },
  sour: { blink: 1, sorrow: 0.75 },
};
/** 臉紅、掉眼淚的表情 */
const BLUSH: Partial<Record<Mood, number>> = { love: 1, shy: 1, laugh: 0.5, happy: 0.35, smug: 0.3 };
const TEARS: Partial<Record<Mood, boolean>> = { cry: true };
/** 嘴巴一直張合的表情 */
const CHATTY: Partial<Record<Mood, number>> = { laugh: 0.85 };
/** 眼睛本來就閉著或瞇著，不用眨眼 */
const NO_BLINK: Mood[] = ['happy', 'wink', 'wow', 'love', 'sleepy', 'cry', 'laugh', 'sour'];
/** 坐著不能跳、不能轉圈：換成坐著也做得到的動作 */
const SEATED: Partial<Record<Act, Act>> = { jump: 'cheer', spin: 'clap', stomp: 'shrug', bow: 'nod' };
/** 換動作時要順順接過去的關節 */
const between = new THREE.Quaternion();
const LIMBS = ['spine', 'head', 'leftUpperArm', 'leftLowerArm', 'rightUpperArm', 'rightLowerArm', 'leftUpperLeg', 'leftLowerLeg', 'rightUpperLeg', 'rightLowerLeg'];
/** 沒事的時候偶爾換一下表情 */
const IDLE_FACES: Mood[] = ['smile', 'calm', 'wink', 'calm', 'smile', 'wow', 'calm'];

const ALL = AVATARS;
/** 自製服裝照這個人的身體尺寸做 */
const MODEL: AvatarName = 'vivi';

/** 嘴巴離頭的關節多高、多前面 */
const MOUTH: [number, number, number] = [0, 0.08, 0.2];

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
  parts: Record<Part, THREE.BufferGeometry>;
  /** 三角形少一半的版本，店裡的人用；背景算好之前是 null */
  lod: Record<Part, THREE.BufferGeometry> | null;
  map: THREE.Texture;
  /** 包住整個人的球（留了動作的空間）；給畫面判斷人在不在鏡頭裡，不用每次從骨頭去算 */
  sphere: THREE.Sphere;
  bones: Header['bones'];
  /** 頭髮、衣服、眼珠在貼圖的哪幾格 */
  cells: { hair: Cell[]; cloth: Cell[]; eyes: Cell[] };
  /** 眼睛放大之前的臉；自製的臉要從這裡開始改 */
  small: { positions: Float32Array; morphs: Float32Array[] } | null;
  /** 頭頂高度、臉的前緣，都從脖子的關節算起 */
  headTop: number;
  faceFront: number;
  /** 頭殼的半寬；換髮型時頭髮照這個縮放 */
  skull: number;
}

const cache = new Map<AvatarName, Promise<Avatar>>();

function loadAvatar(name: AvatarName): Promise<Avatar> {
  let loading = cache.get(name);
  if (!loading) {
    loading = fetchAvatar(name);
    cache.set(name, loading);
    loading.then(() => loaded.add(name), () => {});
    loading.catch(() => cache.delete(name));
  }
  return loading;
}

const loaded = new Set<AvatarName>();

/** 臉和髮型用到的人物檔下載好了沒 */
export const isLoaded = (name: FaceId | HairId): boolean => loaded.has(isNewFace(name) ? baseOfFace(name) : isWig(name) ? MODEL : name);

/** 自製的臉是拿哪張現成的臉改的 */
const baseOfFace = (id: FaceId): AvatarName => (isNewFace(id) ? FACE_RECIPES[id].base : id);
/** 這個髮型是不是自製的 */
const wigOf = (id: HairId): WigStyle | null => (isWig(id) ? id : id === 'darkness' ? 'scarlet' : null);

/** 這些造型用到哪些人物檔 */
export function avatarsOf(looks: Look[]): AvatarName[] {
  return [...new Set(looks.flatMap((look) => [baseOfFace(look.face), wigOf(look.hair) ? MODEL : (look.hair as AvatarName), isOutfit(look.body) ? MODEL : look.body]))];
}

/** 先下載現在就要用的人物（onProgress 回報完成的比例），其他的開始玩之後在背景慢慢下載；客人只用已經下載好的長相。 */
export async function loadAvatars(needed: AvatarName[], onProgress: (ratio: number) => void): Promise<void> {
  const first = [...new Set([...needed, MODEL])];
  let done = 0;
  await Promise.all(first.map((name) => loadAvatar(name).then(() => onProgress(++done / first.length))));
  for (const name of ALL) if (!first.includes(name)) loadAvatar(name).catch(() => {});
}

/** 舊的 Safari 在背景解的圖顏色會錯，照原本的方法 */
const OLD_SAFARI = Number(/(?:iPhone |CPU )OS (\d+)_/.exec(navigator.userAgent)?.[1] ?? /Version\/(\d+)[\d.]* Safari/.exec(navigator.userAgent)?.[1] ?? 99) < 17;
/** 貼圖在背景先解好，客人第一次進門時才不會頓一下 */
async function loadMap(url: string): Promise<THREE.Texture> {
  if (OLD_SAFARI || !('createImageBitmap' in window)) return new THREE.TextureLoader().loadAsync(url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`貼圖下載失敗（${response.status}）`);
  const map = new THREE.Texture(await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }));
  map.needsUpdate = true;
  return map;
}

async function fetchAvatar(name: AvatarName): Promise<Avatar> {
  const base = `${import.meta.env.BASE_URL}avatars/${name}`;
  const [response, map] = await Promise.all([fetch(`${base}.bin`), loadMap(`${base}.webp`)]);
  if (!response.ok) throw new Error(`人物 ${name} 下載失敗（${response.status}）`);
  const buffer = await response.arrayBuffer();
  map.flipY = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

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

  roundFace(name, geometry);
  const small = name === 'vivi' || name === 'boy' ? { positions: positions.slice(), morphs: geometry.morphAttributes.position.map((m) => (m.array as Float32Array).slice()) } : null;
  bigEyes(name, geometry);
  geometry.morphAttributes.position.push(...gazeMorphs(positions, geometry.attributes.uv!.array, CELLS[name].eyes));
  const parts = split(name, geometry);
  const bones = freeEnds(name, geometry, parts, header.bones);
  geometry.computeBoundingSphere();
  const sphere = geometry.boundingSphere!.clone();
  sphere.radius *= 1.35;
  const avatar: Avatar = { name, parts, lod: null, map, small, sphere, bones, cells: CELLS[name], ...measure(parts, header.bones[HEAD]!.at) };
  requestLod(avatar, geometry);
  return avatar;
}

/** 頭髮和裙襬另外接兩根骨頭，才能跟著動作晃 */
const [HAIR, HEM] = LOOSE.map((_, i) => 11 + i) as [number, number];
/** 自製髮型：0 是頭，1 是會晃的那根骨頭 */
function looseWig(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const at = geometry.attributes.position!.array;
  const n = at.length / 3;
  const joints = new Uint8Array(n * 4);
  const weights = new Uint8Array(n * 4);
  for (let v = 0; v < n; v++) {
    weights[v * 4] = 255;
    loosen(joints, weights, v, 1, hairLoose(at[v * 3]!, at[v * 3 + 1]!, at[v * 3 + 2]!));
  }
  geometry.setAttribute('skinIndex', new THREE.BufferAttribute(joints, 4));
  geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4, true));
  return geometry;
}
/** 裙子最多有幾成跟著晃；其他的還是跟著腿，腿才不會戳出來 */
const SWING = 0.6;
function freeEnds(name: AvatarName, geometry: THREE.BufferGeometry, parts: Avatar['parts'], bones: Header['bones']): Header['bones'] {
  const at = geometry.attributes.position!.array;
  const joints = geometry.attributes.skinIndex!.array as Uint8Array;
  const weights = geometry.attributes.skinWeight!.array as Uint8Array;
  const [head, hips] = [bones[HEAD]!.at, bones[0]!.at];
  const each = (g: THREE.BufferGeometry) => new Set(Array.from((g.index as THREE.BufferAttribute).array));
  for (const v of each(parts.hair)) loosen(joints, weights, v, HAIR, hairLoose(at[v * 3]! - head[0], at[v * 3 + 1]! - head[1], at[v * 3 + 2]! - head[2]));
  if (SKIRTS.includes(name)) for (const v of skirtOf(parts.body, CELLS[name].cloth)) loosen(joints, weights, v, HEM, hemLoose(hips[1] - at[v * 3 + 1]!, SWING));
  return [...bones, { name: 'hair', parent: HEAD, at: crownOf(head) }, { name: 'hem', parent: 0, at: hips }];
}
const crownOf = ([x, y, z]: readonly number[]): [number, number, number] => [x! + CROWN[0], y! + CROWN[1], z! + CROWN[2]];

// ---------- 簡化模型 ----------

/** 店裡的人在畫面上很小，三角形留下這個比例就看不出差別 */
const LOD_RATIO = 0.45;
let worker: Worker | null | undefined;
const lodJobs = new Map<number, (index: Uint32Array) => void>();
let lodId = 0;

function requestLod(avatar: Avatar, geometry: THREE.BufferGeometry): void {
  if (worker === undefined) {
    try {
      worker = new Worker(new URL('./simplify-worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }: MessageEvent<{ id: number; index: Uint32Array }>) => {
        lodJobs.get(data.id)?.(data.index);
        lodJobs.delete(data.id);
      };
    } catch {
      worker = null;
    }
  }
  if (!worker) return;
  const n = geometry.attributes.position!.count;
  const index = Uint32Array.from((geometry.index as THREE.BufferAttribute).array);
  // 每個點主要跟著哪根骨頭；表情會動到的點不能動
  const joints = geometry.attributes.skinIndex!.array;
  const weights = geometry.attributes.skinWeight!.array;
  const bones = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let best = 0;
    for (let k = 1; k < 4; k++) if (weights[i * 4 + k]! > weights[i * 4 + best]!) best = k;
    bones[i] = joints[i * 4 + best]!;
  }
  const fixed = new Uint8Array(n);
  for (const morph of geometry.morphAttributes.position ?? []) {
    const d = morph.array;
    for (let i = 0; i < n; i++) if (d[i * 3] || d[i * 3 + 1] || d[i * 3 + 2]) fixed[i] = 1;
  }
  const positions = Float32Array.from(geometry.attributes.position!.array);
  const id = ++lodId;
  lodJobs.set(id, (simple) => {
    const lod = new THREE.BufferGeometry();
    for (const [key, attribute] of Object.entries(geometry.attributes)) lod.setAttribute(key, attribute);
    lod.setIndex(new THREE.BufferAttribute(n > 65535 ? simple : Uint16Array.from(simple), 1));
    lod.morphTargetsRelative = true;
    lod.morphAttributes.position = geometry.morphAttributes.position!;
    avatar.lod = split(avatar.name, lod);
  });
  const target = Math.round((index.length / 3) * LOD_RATIO);
  worker.postMessage({ id, positions, index, bones, fixed, target }, [positions.buffer, index.buffer, bones.buffer, fixed.buffer]);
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

/** 眼睛放大一點、往下一點，連眼皮和表情一起推 */
function bigEyes(name: AvatarName, { attributes, morphAttributes }: THREE.BufferGeometry): void {
  const at = attributes.position!.array as Float32Array;
  const uv = attributes.uv!.array;
  const joint = attributes.skinIndex!.array;
  const { hair, eyes }: { hair: Cell[]; eyes: Cell[] } = CELLS[name];
  const near: number[] = [];
  let [ex, ey, count] = [0, 0, 0];
  for (let i = 0; i < at.length / 3; i++) {
    const inside = inCell((uv[i * 2]! / 65535) * ATLAS, (uv[i * 2 + 1]! / 65535) * ATLAS);
    if (joint[i * 4] !== HEAD || inside(BODY_CELL) || hair.some(inside)) continue;
    if (at[i * 3 + 2]! > 0.02) near.push(i);
    if (eyes.some(inside)) [ex, ey, count] = [ex + Math.abs(at[i * 3]!), ey + at[i * 3 + 1]!, count + 1];
  }
  [ex, ey] = [ex / count, ey / count];
  const push = (x0: number, y0: number): [number, number] => {
    const x = Math.abs(x0);
    const t = Math.min(1, Math.max(0, (Math.hypot((x - ex) / 0.112, (y0 - ey) / 0.105) - 0.62) / 0.6));
    const f = 1 - t * t * (3 - 2 * t);
    return [Math.sign(x0) * (x + ((x - ex) * 0.24 - 0.004) * f), y0 + ((y0 - ey) * 0.36 - 0.012) * f];
  };
  // 臉是圓的：往旁邊推的時候也要往後退
  const depth = (x: number) => Math.sqrt(Math.max(0.01, 0.0784 - x * x));
  const old = at.slice();
  for (const i of near) {
    const [x, y] = push(old[i * 3]!, old[i * 3 + 1]!);
    at.set([x, y, old[i * 3 + 2]! + depth(x) - depth(old[i * 3]!)], i * 3);
  }
  for (const { array } of morphAttributes.position!) {
    const d = array as Float32Array;
    for (const i of near) {
      if (!(d[i * 3] || d[i * 3 + 1])) continue;
      const [x, y] = push(old[i * 3]! + d[i * 3]!, old[i * 3 + 1]! + d[i * 3 + 1]!);
      d[i * 3] = x - at[i * 3]!;
      d[i * 3 + 1] = y - at[i * 3 + 1]!;
    }
  }
}

/** 眼珠往左、往上轉的兩個「表情」：只推眼珠那一小塊，負的就是往右、往下 */
function gazeMorphs(at: ArrayLike<number>, uv: ArrayLike<number>, cells: Cell[]): THREE.BufferAttribute[] {
  const [across, up] = [new Float32Array(at.length), new Float32Array(at.length)];
  const depth = (x: number) => Math.sqrt(Math.max(0.01, 0.0784 - x * x));
  for (let i = 0; i < at.length / 3; i++) {
    if (!cells.some(inCell((uv[i * 2]! / 65535) * ATLAS, (uv[i * 2 + 1]! / 65535) * ATLAS))) continue;
    const x = at[i * 3]!;
    across.set([GAZE_X, 0, depth(x + GAZE_X) - depth(x)], i * 3);
    up[i * 3 + 1] = GAZE_Y;
  }
  return [new THREE.BufferAttribute(across, 3), new THREE.BufferAttribute(up, 3)];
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
/** 眼珠最多轉多遠 */
const GAZE_X = 0.013;
const GAZE_Y = 0.009;
/** 這些動作自己會轉頭，就不去看別人 */
const ABSORBED: readonly Act[] = ['bow', 'cry', 'think', 'stretch', 'kneel', 'spin', 'shy'];

/** 換過色的貼圖，同一種顏色大家共用 */
const tinted = new Map<string, { map: THREE.Texture; users: number }>();

function tint(avatar: Avatar, part: 'hair' | 'cloth' | 'eyes', color: ColorId): { key: string; map: THREE.Texture } {
  const key = `${avatar.name}-${part}-${color}`;
  let entry = tinted.get(key);
  if (!entry) {
    const cells = avatar.cells[part];
    // 頭髮都在貼圖的下半張，只留下半張比較省記憶體。
    const skip = part === 'hair' ? ATLAS / 2 : 0;
    const map = paint(ATLAS, ATLAS - skip, (ctx) => {
      ctx.drawImage(avatar.map.image, 0, -skip);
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
    entry = { map, users: 0 };
    tinted.set(key, entry);
  }
  entry.users++;
  return { key, map: entry.map };
}

function release(key: string): void {
  const entry = tinted.get(key);
  if (!entry || --entry.users > 0) return;
  entry.map.dispose();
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

// ---------- 自製的臉 ----------

interface NewFace {
  avatar: Avatar;
  users: number;
}
const newFaces = new Map<FaceNewId, NewFace>();
/** 沒人用的臉先留幾張，免得同一位客人進進出出一直重做 */
const KEEP_FACES = 5;

/** 只留臉用到的點，再推五官、重畫貼圖 */
function makeFace(id: FaceNewId, base: Avatar): Avatar {
  const recipe = FACE_RECIPES[id];
  const { attributes, index } = base.parts.face;
  const list = (index as THREE.BufferAttribute).array;
  const order = new Map<number, number>();
  for (const v of Array.from(list)) if (!order.has(v)) order.set(v, order.size);
  const pick = <T extends Float32Array | Uint8Array | Uint16Array>(from: ArrayLike<number>, size: number, into: T): T => {
    for (const [old, now] of order) for (let k = 0; k < size; k++) into[now * size + k] = from[old * size + k]!;
    return into;
  };
  const n = order.size;
  const positions = pick(base.small!.positions, 3, new Float32Array(n * 3));
  const uv = pick(attributes.uv!.array, 2, new Uint16Array(n * 2));
  const morphs = base.small!.morphs.map((morph) => pick(morph, 3, new Float32Array(n * 3)));
  reshape({ positions, uv, morphs }, recipe, EYES, MORPHS);

  const shared = {
    position: new THREE.BufferAttribute(positions, 3),
    normal: new THREE.BufferAttribute(pick(attributes.normal!.array, 3, new Float32Array(n * 3)), 3),
    uv: new THREE.BufferAttribute(uv, 2, true),
    skinIndex: new THREE.BufferAttribute(pick(attributes.skinIndex!.array, 4, new Uint8Array(n * 4)), 4),
    skinWeight: new THREE.BufferAttribute(pick(attributes.skinWeight!.array, 4, new Uint8Array(n * 4)), 4, true),
  };
  const moves = [...morphs.map((m) => new THREE.BufferAttribute(m, 3)), ...gazeMorphs(positions, uv, [IRIS_CELL])];
  const cut = (from: ArrayLike<number>): THREE.BufferGeometry => {
    const g = new THREE.BufferGeometry();
    for (const [key, attribute] of Object.entries(shared)) g.setAttribute(key, attribute);
    g.setIndex(new THREE.BufferAttribute(Uint16Array.from(from, (v) => order.get(v)!), 1));
    g.morphTargetsRelative = true;
    g.morphAttributes.position = moves;
    return g;
  };
  const map = paint(ATLAS, ATLAS, (ctx) => {
    ctx.drawImage(base.map.image, 0, 0);
    repaint(ctx, recipe);
  });
  map.flipY = false;
  const parts = { ...base.parts, face: cut(list) };
  let small: Avatar['lod'] = null;
  return {
    ...base,
    name: id as unknown as AvatarName,
    parts,
    // 簡化版要等背景算好底下那張臉才有
    get lod() {
      if (!small && base.lod) small = { ...base.lod, face: cut((base.lod.face.index as THREE.BufferAttribute).array) };
      return small;
    },
    map,
    cells: { ...base.cells, eyes: [IRIS_CELL] },
  };
}

function takeFace(id: FaceNewId, base: Avatar): Avatar {
  const entry = newFaces.get(id) ?? { avatar: makeFace(id, base), users: 0 };
  newFaces.delete(id);
  newFaces.set(id, entry);
  entry.users++;
  return entry.avatar;
}

function dropFace(id: FaceNewId): void {
  const entry = newFaces.get(id);
  if (entry) entry.users--;
  const idle = [...newFaces].filter(([, e]) => e.users <= 0);
  for (const [old, { avatar }] of idle.slice(0, Math.max(0, idle.length - KEEP_FACES))) {
    avatar.parts.face.dispose();
    avatar.lod?.face.dispose();
    avatar.map.dispose();
    newFaces.delete(old);
  }
}

// ---------- 材質 ----------

/** 同一種材質大家共用。貼圖是換過色的，沒人用就丟掉；其他的留著，重做一次畫面會頓一下 */
const paints = new Map<string, { material: THREE.Material; users: number }>();
function borrow(key: string, make: () => THREE.Material): THREE.Material {
  const entry = paints.get(key) ?? { material: make(), users: 0 };
  paints.set(key, entry);
  entry.users++;
  return entry.material;
}
function giveBack(key: string, keep: boolean): void {
  const entry = paints.get(key);
  if (!entry || --entry.users > 0 || keep) return;
  entry.material.dispose();
  paints.delete(key);
}
/** 額頭露出來的髮型，額頭上不畫瀏海的影子 */
const OPEN_FOREHEAD: readonly HairId[] = ['pompadour', 'topknot', 'mohawk'];

/** 大家共用的模型：同一套衣服只做一次。沒人穿的先留著，超過 keep 個才丟掉最久沒用的。 */
class Shared {
  private readonly all = new Map<string, { geometry: THREE.BufferGeometry; users: number }>();

  constructor(private readonly keep: number) {}

  take(key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry {
    const entry = this.all.get(key) ?? { geometry: build(), users: 0 };
    // 重新放進去，最近用過的排在後面
    this.all.delete(key);
    this.all.set(key, entry);
    entry.users++;
    return entry.geometry;
  }

  drop(key: string): void {
    const entry = this.all.get(key);
    if (entry) entry.users--;
    const idle = [...this.all].filter(([, e]) => e.users <= 0);
    for (const [old, { geometry }] of idle.slice(0, Math.max(0, idle.length - this.keep))) {
      geometry.dispose();
      this.all.delete(old);
    }
  }
}

/** 原本的衣服裡，有裙子的 */
const SKIRTS: readonly AvatarName[] = ['vivi', 'victoria', 'darkness', 'neko', 'shibu', 'shino'];
const outfits = new Shared(20);
const trinkets = new Shared(24);
const wigs = new Shared(14);
/** 照身材推過的衣服、身體和手 */
const fitted = new Shared(34);
const outfitKey = (body: string, color: ColorId | undefined) => `${body}-${color ?? ''}`;

/** 先把衣服做好放著，客人進門那一下才不會卡 */
export async function prepareOutfit(body: keyof typeof OUTFITS, color?: ColorId, build?: BuildId): Promise<void> {
  const { bones } = await loadAvatar(MODEL);
  const key = outfitKey(body, color);
  const geometry = outfits.take(key, () => outfitGeometry(outfitParts(body, color ? COLORS[color] : OUTFITS[body].color), bones));
  if (build) {
    const name = `${build}|${key}`;
    fitted.take(name, () => refit(geometry, builder(build, bones).move));
    fitted.drop(name);
  }
  outfits.drop(key);
}

/** 今天會遇到的臉和髮型也先做好 */
export async function prepareFace(id: FaceNewId): Promise<void> {
  takeFace(id, await loadAvatar(baseOfFace(id)));
  dropFace(id);
}

/** 原本的衣服照今天的身材推好，裙子坐下的樣子也先做好 */
export async function prepareBody(name: AvatarName, build?: BuildId): Promise<void> {
  if (!loaded.has(name)) return;
  const { lod, bones: joints, cells } = await loadAvatar(name);
  if (!lod) return;
  const fit = build ? builder(build, joints) : null;
  const bones = fit ? joints.map((b, i) => ({ ...b, at: fit.move(b.at, i) })) : joints;
  const key = `${name}-body-lod`;
  const [stand, sit] = [`${build}|${key}`, `sit|${build ?? ''}|${key}`];
  const geometry = fit ? fitted.take(stand, () => refit(lod.body, fit.move)) : lod.body;
  if (SKIRTS.includes(name)) {
    fitted.take(sit, () => seated(geometry, cells.cloth, bones, fit?.leg ?? 1));
    fitted.drop(sit);
  }
  if (fit) fitted.drop(stand);
}

export async function prepareWig(id: WigStyle): Promise<void> {
  const { bones } = await loadAvatar(MODEL);
  const key = `${id}-lod`;
  wigs.take(key, () => wigGeometry(id, false, false, bones[HEAD]!.at));
  wigs.drop(key);
}

/** 照身材把一塊身體或衣服推成新的形狀；每個點看它跟著哪幾根骨頭 */
function refit(source: THREE.BufferGeometry, move: ReturnType<typeof builder>['move']): THREE.BufferGeometry {
  const { position, skinIndex, skinWeight } = source.attributes;
  const from = position!.array;
  const to = Float32Array.from(from);
  // 身體和臉、頭髮共用一大串頂點，只推用得到的
  const used = source.index ? new Set(Array.from((source.index as THREE.BufferAttribute).array)) : Array.from({ length: from.length / 3 }, (_, i) => i);
  for (const i of used) {
    const p = [from[i * 3]!, from[i * 3 + 1]!, from[i * 3 + 2]!] as const;
    let [x, y, z, sum] = [0, 0, 0, 0];
    for (let k = 0; k < 4; k++) {
      const w = skinWeight!.array[i * 4 + k]!;
      if (w <= 0) continue;
      const q = move(p, skinIndex!.array[i * 4 + k]!);
      [x, y, z, sum] = [x + q[0] * w, y + q[1] * w, z + q[2] * w, sum + w];
    }
    if (sum > 0) to.set([x / sum, y / sum, z / sum], i * 3);
  }
  const g = new THREE.BufferGeometry();
  for (const [key, attribute] of Object.entries(source.attributes)) g.setAttribute(key, attribute);
  g.setAttribute('position', new THREE.BufferAttribute(to, 3));
  if (source.index) g.setIndex(source.index as THREE.BufferAttribute);
  return g;
}

/** 裙子的頂點：衣服裡左右連成一片的那幾塊；襪子左右分開、鞋子碰到地，都不算 */
function skirtOf(source: THREE.BufferGeometry, cloth: Cell[]): number[] {
  const at = source.attributes.position!.array;
  const uv = source.attributes.uv!.array;
  const index = (source.index as THREE.BufferAttribute).array;
  const isCloth = (v: number) => cloth.some(inCell((uv[v * 2]! / 65535) * ATLAS, (uv[v * 2 + 1]! / 65535) * ATLAS));
  // 貼圖接縫兩邊的點位置一樣，先併成同一點，才看得出哪些是連在一起的
  const same = new Map<string, number>();
  const parent = new Map<number, number>();
  const root = (v: number): number => {
    let r = v;
    while (parent.get(r) !== r) r = parent.get(r)!;
    while (parent.get(v) !== r) [v] = [parent.get(v)!, parent.set(v, r)];
    return r;
  };
  for (const v of new Set(Array.from(index))) {
    if (!isCloth(v)) continue;
    const key = [0, 1, 2].map((k) => Math.round(at[v * 3 + k]! * 2000)).join();
    parent.set(v, v);
    if (same.has(key)) parent.set(v, root(same.get(key)!));
    else same.set(key, v);
  }
  for (let i = 0; i < index.length; i += 3) {
    const [p, q, r] = [index[i]!, index[i + 1]!, index[i + 2]!];
    if (!parent.has(p) || !parent.has(q) || !parent.has(r)) continue;
    parent.set(root(q), root(p));
    parent.set(root(r), root(p));
  }
  const spans = new Map<number, [number, number, number]>();
  for (const v of parent.keys()) {
    const span = spans.get(root(v)) ?? [9, -9, 9];
    const x = at[v * 3]!;
    spans.set(root(v), [Math.min(span[0], x), Math.max(span[1], x), Math.min(span[2], at[v * 3 + 1]!)]);
  }
  return [...parent.keys()].filter((v) => {
    const [low, high, floor] = spans.get(root(v))!;
    return low < -0.05 && high > 0.05 && floor > 0.12;
  });
}

/** 坐下時的裙子：前面收平、貼著大腿，蓋過膝蓋再垂下來，不會整片往上翻；thick 是腿變粗幾倍 */
function seated(source: THREE.BufferGeometry, cloth: Cell[], bones: Header['bones'], thick: number): THREE.BufferGeometry {
  const { position, skinIndex, skinWeight } = source.attributes;
  const from = position!.array;
  const to = Float32Array.from(from);
  const joints = Uint8Array.from(skinIndex!.array);
  const weights = Uint8Array.from(skinWeight!.array);
  const bone = (name: string) => bones.findIndex((b) => b.name === name);
  const [hip, knee] = [bones[bone('leftUpperLeg')]!.at, bones[bone('leftLowerLeg')]!.at];
  const legs = [bone('leftUpperLeg'), bone('rightUpperLeg')];
  const front = hip[2] + 0.072 * thick;
  const side = Math.abs(hip[0]) + 0.09 * thick;
  const top = hip[1] + 0.02;
  const list = skirtOf(source, cloth).filter((i) => from[i * 3 + 1]! < top);
  // 正前方的裙襬到哪裡；後面常常比較長，不算
  const hem = Math.max(0.05, ...list.filter((i) => Math.abs(from[i * 3]!) < 0.05 && from[i * 3 + 2]! > hip[2] + 0.05).map((i) => top - from[i * 3 + 1]!));
  // 大腿多長；裙子要拉多長才能從膝蓋前面垂下來
  const thigh = top - knee[1] + 0.045;
  const pull = Math.max(1, (thigh + 0.12) / hem);
  for (const i of list) {
    const [x, y, z] = [from[i * 3]!, from[i * 3 + 1]!, from[i * 3 + 2]!];
    const down = Math.min(1, (top - y) / 0.05);
    const over = Math.min(1, Math.max(0, (z - hip[2] - 0.01) / 0.05));
    const far = (top - y) * pull;
    const drop = Math.max(0, far - thigh);
    // 前面的點排成一片：先沿著大腿走，到膝蓋再轉下去
    to[i * 3 + 2] = z + (front - drop + Math.max(0, z - front) * 0.06 - z) * down * over;
    to[i * 3 + 1] = y + (top - Math.min(far, thigh + drop * 0.12) - y) * down * over;
    if (Math.abs(x) > side) to[i * 3] = x + (Math.sign(x) * (side + (Math.abs(x) - side) * 0.3) - x) * down;
    // 跟著大腿一起動，兩腿中間各跟一半
    if (down * over > 0.5) {
      const left = Math.round(255 * Math.min(1, Math.max(0, 0.5 + x / 0.08)));
      joints.set([legs[0]!, legs[1]!, 0, 0], i * 4);
      weights.set([left, 255 - left, 0, 0], i * 4);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [key, attribute] of Object.entries(source.attributes)) g.setAttribute(key, attribute);
  g.setAttribute('position', new THREE.BufferAttribute(to, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(joints, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4, true));
  g.setIndex(source.index as THREE.BufferAttribute);
  g.morphTargetsRelative = true;
  if (source.morphAttributes.position) g.morphAttributes.position = source.morphAttributes.position;
  return g;
}

export type CostumeId = LocalId | FolkId | DreamerId | PerformerId | 'trader' | 'courier' | 'trucker';
const COSTUMES = { ...LOCALS_A, ...LOCALS_B, ...FOLK_COSTUMES, ...DREAMER_COSTUMES, ...PERFORMER_COSTUMES, ...TRADER_COSTUME, ...DELIVERER_COSTUMES };
const costumeKey = (id: CostumeId) => `local-${id}`;
function costumeParts(id: CostumeId): Parts {
  const clothes = new Clothes();
  COSTUMES[id].body(clothes);
  return clothes.parts;
}
const costumeHead = (id: CostumeId): Shape => {
  const s = new Shape();
  COSTUMES[id].head(s);
  return s;
};

/** 場景專屬客人和各種體型客人的造型也先做好 */
export async function prepareCostume(id: CostumeId): Promise<void> {
  const { bones } = await loadAvatar(MODEL);
  const key = costumeKey(id);
  outfits.take(key, () => outfitGeometry(costumeParts(id), bones));
  outfits.drop(key);
  trinkets.take(key, () => costumeHead(id).geometry());
  trinkets.drop(key);
}

/** 把每根骨頭上的零件合成一個會跟著骨架動的模型。 */
function outfitGeometry(parts: Parts, bones: Header['bones']): THREE.BufferGeometry {
  const list = Object.entries(parts).map(([bone, shape]) => ({ bone: bones.findIndex((b) => b.name === (bone as BoneName)), g: shape.geometry() }));
  const total = list.reduce((sum, { g }) => sum + g.attributes.position!.count, 0);
  const merged = new THREE.BufferGeometry();
  for (const [key, size] of [['position', 3], ['normal', 3], ['color', 3], ['seam', 2]] as const) {
    const all = new Float32Array(total * size);
    let offset = 0;
    for (const { g } of list) {
      all.set(g.attributes[key]!.array, offset);
      offset += g.attributes[key]!.array.length;
    }
    merged.setAttribute(key, new THREE.BufferAttribute(all, size));
  }
  const joints = new Uint8Array(total * 4);
  const weights = new Uint8Array(total * 4);
  const faces = indexArray(list.reduce((sum, { g }) => sum + g.index!.array.length, 0), total);
  let [at, face] = [0, 0];
  // 腰和上半身的零件垂到腰下面的（裙子、大衣下襬）會跟著晃
  const hips = bones[0]!.at;
  for (const { bone, g } of list) {
    const height = g.attributes.position!.array;
    const hangs = bone === 0 || bones[bone]!.name === 'spine';
    for (const i of g.index!.array) faces[face++] = i + at / 4;
    for (let i = 0; i < g.attributes.position!.count; i++, at += 4) {
      joints[at] = bone;
      weights[at] = 255;
      if (hangs) loosen(joints, weights, at / 4, HEM, hemLoose(hips[1] - height[i * 3 + 1]!, 0.85));
    }
    g.dispose();
  }
  merged.setIndex(new THREE.BufferAttribute(faces, 1));
  merged.setAttribute('skinIndex', new THREE.BufferAttribute(joints, 4));
  merged.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4, true));
  return merged;
}

// ---------- 人物 ----------

/** 兩邊的紅暈併成一片，一次畫完 */
const blushGeometry = (() => {
  const s = new Shape();
  for (const side of [-1, 1]) s.add(new THREE.CircleGeometry(0.03, 16), '#ffffff', { at: [side * 0.078, -0.042, -0.018], rot: [0, side * 0.45, 0], scale: [1.45, 0.85, 1] });
  return s.geometry();
})();
const tearGeometry = new THREE.SphereGeometry(0.011, 8, 6);

/** 0→1 平滑過去 */
const ease = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

export interface Sight {
  x: number;
  y: number;
  z: number;
}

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
  /** 動作開始了幾秒；鞠躬、轉圈這種有頭有尾的動作要用 */
  since?: number;
  /** 正在吃的這一口 */
  meal?: Bite | null;
  /** 吃了第一口，正在回味哪一道 */
  savour?: Savour | null | undefined;
  /** 正在看的地方（店裡的座標，y 是高度）；頭和眼珠會轉過去 */
  look?: Sight | null;
  /** 正在做的事（磨豆、打蛋、端烤盤……）和做了幾秒 */
  chore?: { id: ChoreId; t: number } | null;
  /** 拍照或指給別人看：做了幾秒、總共幾秒、往哪邊（正的是自己的左邊）；坐著也可以 */
  gesture?: { kind: 'snap' | 'point'; t: number; seconds: number; aim: number } | null;
  /** 和同伴一起做的事（乾杯、餵一口……）：手和手上的東西在哪裡 */
  mime?: { id: string; frame: Frame } | null;
  /** 坐下到一半、站起來到一半：0 是站著，1 是坐好了；要和 sitting 一起用 */
  sit?: number;
  /** 走路時手上拿著、扶著的東西（撐傘、滑手機、牽小孩），身體照常動 */
  grip?: Grip | null;
  /** 坐著的時候怎麼坐（翹腳、托腮、晃腳……） */
  posture?: PostureId | null;
  /** 坐姿左右反過來 */
  flip?: boolean;
  /** 騎車的時候踏板轉到哪裡 */
  turned?: number;
  /** 走路絆了一下：手和身體怎麼晃 */
  trip?: Frame | null;
}

/** 叉子和叉起來的那一口；大家共用模型 */
let forkModel: THREE.BufferGeometry | null = null;
let biteModel: THREE.BufferGeometry | null = null;
function fork(): { group: THREE.Group; bite: THREE.Mesh } {
  forkModel ??= new Shape()
    .box(0.03, 0.02, 0.11, '#ff7f9f', { at: [0, 0, 0.07] }, 0.009)
    .box(0.018, 0.014, 0.07, '#ffd45e', { at: [0, 0, -0.015] }, 0.004)
    .box(0.056, 0.014, 0.03, '#ffd45e', { at: [0, 0, -0.065] }, 0.004)
    .box(0.013, 0.012, 0.05, '#ffd45e', { at: [-0.021, 0, -0.1] }, 0)
    .box(0.013, 0.012, 0.05, '#ffd45e', { at: [0, 0, -0.1] }, 0)
    .box(0.013, 0.012, 0.05, '#ffd45e', { at: [0.021, 0, -0.1] }, 0)
    .geometry();
  biteModel ??= new Shape().box(0.075, 0.05, 0.065, '#ffd88a', { at: [0, 0.005, -0.1] }, 0.018).ball(0.032, 0.02, 0.03, '#fff6ea', { at: [0, 0.06, -0.1] }, 8).geometry();
  const group = new THREE.Group();
  const bite = new THREE.Mesh(biteModel, solid);
  group.add(new THREE.Mesh(forkModel, solid), bite);
  group.scale.setScalar(1.25);
  return { group, bite };
}

/** 手怎麼放：上臂和前臂的角度，左右對稱；s 是腳步帶著手擺多少 */
const HOLDS: Record<Hold, (s: number, t: number) => readonly [number, number, number, number, number, number]> = {
  hang: (_, t) => [0, 0, 0.06 + Math.sin(t * 2) * 0.015, -0.08, 0, 0],
  swing: (s) => [-s * 0.8, 0, 0.07, -0.35, 0, 0],
  high: (s) => [-s * 1.55, 0, 0.12, -0.45 - Math.max(0, s) * 0.5, 0, 0],
  jog: (s) => [-s * 1.1 + 0.12, 0, 0.16, -1.65, 0, 0],
  wings: (s, t) => [0, 0, 1.28 + Math.sin(t * 3) * 0.06 + s * 0.2, 0, 0, 0.18],
  pocket: (s) => [0.14 - s * 0.12, 0, 0.26, -0.42, 0, -0.72],
  strap: (s) => [-0.22 - s * 0.1, 0, 0.14, -1.98, 0, -0.2],
  behind: () => [0.62, 0, 0.16, -0.12, 0, -0.85],
  waist: () => [0.12, 0, 0.62, 0, 0, -1.55],
  lumbar: () => [0.66, 0, 0.42, 0, 0, -1.2],
  clasp: (s) => [-0.3 - s * 0.08, 0, -0.02, -0.8, 0, -0.86],
  bag: (s) => [-0.12 - s * 0.15, 0, 0.2, -1.5, 0, -0.25],
};
/** 站著等的時候身體怎麼動 */
interface Lounge {
  roll: number;
  twist: number;
  lift: number;
}
const STILL: Lounge = { roll: 0, twist: 0, lift: 0 };
const LOUNGE: Record<Gait['rest']['move'], (t: number) => Lounge> = {
  still: () => STILL,
  /** 重心左右換 */
  rock: (t) => ({ roll: Math.sin(t * 1.5) * 0.05, twist: 0, lift: 0 }),
  /** 站三七步，過幾秒換邊 */
  hip: (t) => ({ roll: Math.max(-1, Math.min(1, Math.sin(t * 0.55) * 4)) * 0.05, twist: 0, lift: 0 }),
  /** 踮腳點一點 */
  tap: (t) => ({ roll: 0, twist: 0, lift: t % 3.6 < 1.3 ? Math.abs(Math.sin(t * 7)) * 0.02 : 0 }),
  /** 扭來扭去 */
  twist: (t) => ({ roll: 0, twist: Math.sin(t * 2.1) * 0.22, lift: 0 }),
};

const HUSH = { open: 0, brow: 0 };
/** 說話的嘴型：一個字一個字開合大小不同，說幾個字停一下，講到重點眉毛抬起來 */
function speech(t: number): { open: number; brow: number } {
  const word = Math.floor(t * 5.6);
  const loud = Math.abs(Math.sin(word * 78.233) * 43758.5453) % 1;
  const rest = Math.abs(Math.sin(Math.floor(t / 2.3) * 12.9898) * 43758.5453) % 1;
  if ((t % 2.3) / 2.3 > 0.72 + rest * 0.2) return HUSH;
  const k = Math.sin(((t * 5.6) % 1) * Math.PI);
  return { open: k * (0.3 + loud * 0.6), brow: loud > 0.72 ? k * 0.24 : 0 };
}

export class Person extends THREE.Group {
  readonly hands = Array.from({ length: 4 }, () => new FoodSpot());
  /** 端東西時手上的托盤 */
  private readonly tray = new FoodSpot();
  /** 抱在胸前的東西（花束、小貓、戒指盒……） */
  readonly lap = new THREE.Group();
  heading = 0;
  movedAt = -1;
  private readonly body = new THREE.Group();
  private readonly phase = Math.random() * 10;
  private mesh: THREE.SkinnedMesh | null = null;
  private bones: Record<string, THREE.Bone> = {};
  private hipHeight = 0.5;
  /** 坐下、站起來時換裙子的樣子 */
  private sitDown: ((down: boolean) => void) | null = null;
  private wasSitting = false;
  private last = 0;
  private readonly face = MORPHS.map(() => 0);
  private readonly tints: string[] = [];
  /** 離開時要還回去的共用模型 */
  private readonly borrowed: (() => void)[] = [];
  private gone = false;
  private readonly blushMaterial = new THREE.MeshBasicMaterial({ color: '#ff6f9a', transparent: true, opacity: 0, depthWrite: false });
  private readonly tearMaterial = new THREE.MeshBasicMaterial({ color: '#8fd8ff', transparent: true, opacity: 0, depthWrite: false });
  /** 特別的身材；一般人是 null */
  private readonly figure: Folk | Dreamer | null = null;
  /** 夢裡的客人：整顆頭都是另外做的，不畫臉和頭髮 */
  private readonly masked: boolean = false;
  private readonly folk: FolkId | null = null;
  /** 站著、走路時才有的東西（拐杖、嬰兒車），和坐下來才有的（對面椅子上的寶寶） */
  private standing: THREE.Object3D | null = null;
  across: THREE.Object3D | null = null;
  private resting: THREE.Object3D | null = null;
  private pushing = false;
  private belt: Toolbelt | null = null;
  /** 走路和站著的樣子 */
  private manner: Gait = GAITS.steady;
  /** 背上的東西（背包、翅膀），走路時輕輕晃 */
  private cape: THREE.Mesh | null = null;
  private readonly flow = new Flow();
  /** 上一格的方向和高度，算轉多快、跳多快 */
  private before = { yaw: 0, height: 0 };
  /** 頭轉了多少（弧度）、眼珠轉了多少（-1 到 1） */
  private readonly eyes = { yaw: 0, pitch: 0, x: 0, y: 0 };
  private joints: Header['bones'] = [];
  private cheeks: THREE.Group | null = null;
  private blush: THREE.Mesh | null = null;
  private readonly tears: THREE.Mesh[] = [];
  /** 人物檔案下載好、組裝完成 */
  readonly ready: Promise<void>;

  /** shop：店裡的人用簡化模型（還沒算好就用原本的）；試衣間和縮圖要看清楚，用 full */
  private readonly detail: 'full' | 'shop';

  constructor(look: Look | AvatarName, detail: 'full' | 'shop' = 'full') {
    super();
    this.detail = detail;
    // 店裡和街上的人，影子全部一起畫（shades.ts）
    if (detail === 'shop') castShade(this, this.body);
    else {
      const shadow = new THREE.Mesh(shadeGeometry, shadeMaterial);
      shadow.castShadow = true;
      this.body.add(shadow);
    }
    this.hands.forEach((spot, i) => {
      spot.position.set(i % 2 ? 0.19 : -0.19, 0.62, i < 2 ? 0.42 : 0.72);
      spot.scale.setScalar(1.3);
    });
    const who = typeof look === 'string' ? undefined : look.costume;
    if (who && isFolk(who)) this.figure = FOLKS[(this.folk = who)];
    else if (who && isDreamer(who)) [this.figure, this.masked] = [DREAMERS[who], true];
    const { wide = 1, tall = 1 } = this.figure ?? {};
    this.body.scale.set(SIZE * wide, SIZE * tall, SIZE * wide);
    this.lap.position.set(0, 0.7, 0.4);
    this.body.add(...this.hands, this.tray, this.lap);
    this.add(this.body);
    const wear = typeof look === 'string' ? plainLook(look) : look;
    this.ready = Promise.all([baseOfFace(wear.face), wigOf(wear.hair) ? MODEL : (wear.hair as AvatarName), wear.costume || isOutfit(wear.body) ? MODEL : wear.body].map(loadAvatar)).then(
      ([face, hair, body]) => this.build(wear, face!, hair!, body!),
      () => {}, // 開店前的 loadAvatars 會顯示錯誤
    );
  }

  /** 換造型時丟掉舊的人物；共用的模型和貼圖留著。 */
  dispose(): void {
    this.gone = true;
    dropShade(this.body);
    this.tints.splice(0).forEach(release);
    this.borrowed.splice(0).forEach((giveBack) => giveBack());
    this.blushMaterial.dispose();
    this.tearMaterial.dispose();
    // 把骨架在大表裡佔的那一行空出來
    this.body.traverse((o) => {
      if (o instanceof THREE.SkinnedMesh) o.skeleton.dispose();
    });
  }

  private build(look: Look, faceBase: Avatar, hair: Avatar, body: Avatar): void {
    if (this.gone) return;
    const newFace = isNewFace(look.face) ? look.face : null;
    const made = newFace && takeFace(newFace, faceBase);
    const face = made ?? faceBase;
    if (newFace) this.borrowed.push(() => dropFace(newFace));
    const wig = wigOf(look.hair);
    const { skin } = look;
    // 特殊體型和專屬客人的衣服是照固定身材做的，不再推
    const build = look.costume ? undefined : look.build;
    const fit3 = build ? builder(build, body.bones) : null;
    const bones = fit3 ? body.bones.map((b, i) => ({ ...b, at: fit3.move(b.at, i) })) : body.bones;
    // 頭不跟著身材變，頭頂的位置照原來的算
    if (fit3) bones[HAIR] = { ...bones[HAIR]!, at: crownOf(bones[HEAD]!.at) };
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
    this.joints = bones;
    const skeletons: { from: unknown; size: number; skeleton: SharedSkeleton }[] = [];
    // 每一塊都用自己原本的關節位置綁到同一副骨架上，不同人的頭和身體才接得起來。
    const bind = (geometry: THREE.BufferGeometry, material: THREE.Material, from: Pick<Avatar, 'bones' | 'sphere'>, size = 1): THREE.SkinnedMesh => {
      // size 以頭的關節為中心縮放
      const middle = from.bones[HEAD]!.at.map((v) => v * (1 - size)) as [number, number, number];
      const inverse = ({ at }: Header['bones'][number]) =>
        new THREE.Matrix4().makeTranslation(middle[0] - at[0], middle[1] - at[1], middle[2] - at[2]).scale(new THREE.Vector3(size, size, size));
      const mesh = new THREE.SkinnedMesh(geometry, material);
      mesh.boundingSphere = from.sphere;
      // 同一個模型拆出來的幾塊（衣服和手掌）關節位置一樣，用同一副
      const known = skeletons.find((s) => s.from === from && s.size === size)?.skeleton;
      const skeleton = known ?? new SharedSkeleton(list, from.bones.map(inverse));
      if (!known) skeletons.push({ from, size, skeleton });
      skeleton.attach(mesh);
      this.body.add(mesh);
      return mesh;
    };
    const lend = (key: string, options: Record<string, unknown>, finish: Finish, keep = true): THREE.Material => {
      this.borrowed.push(() => giveBack(key, keep));
      return borrow(key, () => personMaterial(options, finish));
    };
    const tone = skin && SKINS[skin].tone;
    const bangs = !OPEN_FOREHEAD.includes(look.hair);
    /** 有貼圖的部位；選了顏色就用換過色的貼圖 */
    const paintOf = (avatar: Avatar, part: 'face' | 'hair' | 'body', color: ColorId | undefined): THREE.Material => {
      let { name: key, map }: { name: string; map: THREE.Texture } = avatar;
      if (color) {
        ({ key, map } = tint(avatar, ({ face: 'eyes', hair: 'hair', body: 'cloth' } as const)[part], color));
        this.tints.push(key);
      }
      const about = part === 'hair' ? '' : `${skin ?? ''}|${part === 'face' && bangs}`;
      return lend(`${part}|${key}|${about}`, { map, ...CUTOUT }, { part, tone, bangs }, !color && avatar !== made);
    };
    /** 自製衣服：照布料分，顏色在頂點上 */
    const sewn = (fabric: Fabric) => lend(`made|${fabric}|${skin ?? ''}`, { vertexColors: true }, { part: 'made', fabric, tone, bare: SKIN });
    /** 照身材推過的版本 */
    const shaped = (key: string, geometry: THREE.BufferGeometry): THREE.BufferGeometry => {
      if (!fit3) return geometry;
      const name = `${build}|${key}`;
      this.borrowed.push(() => fitted.drop(name));
      return fitted.take(name, () => refit(geometry, fit3.move));
    };
    const torso = { bones, sphere: body.sphere };
    this.body.add(list[0]!);
    const fit = face.skull / hair.skull;
    const lod = this.detail === 'shop' ? 'lod' : 'full';
    const shape = (avatar: Avatar) => (this.detail === 'shop' && avatar.lod) || avatar.parts;
    /** 坐著和站著換不同的裙子 */
    const skirted = (mesh: THREE.SkinnedMesh, key: string) => {
      if (!SKIRTS.includes(body.name)) return;
      const stand = mesh.geometry;
      const name = `sit|${build ?? ''}|${key}`;
      let sit: THREE.BufferGeometry | null = null;
      this.sitDown = (down) => {
        if (down && !sit) {
          sit = fitted.take(name, () => seated(stand, body.cells.cloth, bones, fit3?.leg ?? 1));
          this.borrowed.push(() => fitted.drop(name));
        }
        mesh.geometry = down ? sit! : stand;
      };
    };
    this.mesh = bind(shape(face).face, paintOf(face, 'face', look.eyeColor), face);
    if (this.masked) this.mesh.visible = false;
    else if (wig) {
      const hat = Boolean(WIG_STYLES[wig].tall && (look.hat || look.costume));
      const key = `${wig}-${lod}${hat ? '-hat' : ''}`;
      const color = look.hairColor ? COLORS[look.hairColor] : wig === 'scarlet' ? SCARLET : WIGS[wig].color;
      const mesh = new THREE.SkinnedMesh(wigs.take(key, () => looseWig(wigGeometry(wig, lod === 'full', hat, hair.bones[HEAD]!.at))), lend(`wig|${color}`, { map: hairMap, vertexColors: true }, { part: 'wig', dye: color }));
      this.borrowed.push(() => wigs.drop(key));
      // 髮型的位置從頭的關節算起：一半跟著頭，一半跟著會晃的那根骨頭
      const size = new THREE.Vector3(fit, fit, fit);
      const [hx, hy, hz] = CROWN;
      mesh.boundingSphere = hair.sphere;
      new SharedSkeleton([this.bones.head!, this.bones.hair!], [new THREE.Matrix4().scale(size), new THREE.Matrix4().makeTranslation(-hx, -hy, -hz).scale(size)]).attach(mesh);
      this.body.add(mesh);
    } else bind(shape(hair).hair, paintOf(hair, 'hair', look.hairColor), hair, fit);
    const { body: outfit, bodyColor, costume } = look;
    if (costume || isOutfit(outfit)) {
      const key = costume ? costumeKey(costume) : outfitKey(outfit, bodyColor);
      const geometry = outfits.take(key, () => outfitGeometry(costume ? costumeParts(costume) : outfitParts(outfit as OutfitId, bodyColor ? COLORS[bodyColor] : OUTFITS[outfit as OutfitId].color), bones));
      this.borrowed.push(() => outfits.drop(key));
      bind(shaped(key, geometry), sewn(fabricOf(isOutfit(outfit) ? outfit : null, costume)), torso);
      // 夢裡的客人有自己的手掌
      if (!this.masked) bind(shaped(`${body.name}-hands-${lod}`, shape(body).hands), paintOf(body, 'body', undefined), torso);
    } else skirted(bind(shaped(`${body.name}-body-${lod}`, shape(body).body), paintOf(body, 'body', look.bodyColor), torso), `${body.name}-body-${lod}`);

    const attach = (id: string | undefined, bone: BoneName, at: [number, number, number], shape = () => accessoryShape(id as AccessoryId), size = 1): THREE.Mesh | null => {
      if (!id) return null;
      const mesh = new THREE.Mesh(trinkets.take(id, () => shape().geometry()), solid);
      mesh.castShadow = mesh.receiveShadow = true;
      this.borrowed.push(() => trinkets.drop(id));
      mesh.position.set(...at);
      mesh.scale.setScalar(size);
      this.bones[bone]!.add(mesh);
      return mesh;
    };
    const { costume: whoIs } = look;
    // 專屬客人的頭套對著臉做，跟髮型多高沒關係
    if (whoIs) attach(costumeKey(whoIs), 'head', [0, EYES - face.bones[HEAD]!.at[1] + 0.4 * (face.skull / 0.244), 0], () => costumeHead(whoIs), face.skull / 0.244);
    else attach(look.hat, 'head', [0, (wig ? WIG_STYLES[wig].top : hair.headTop) * fit, 0]);
    attach(look.glasses, 'head', [0, EYES - face.bones[HEAD]!.at[1], face.faceFront]);
    this.cape = attach(look.back, 'spine', [0, 0.15, -0.13 - (fit3?.back ?? 0)]);
    // 長高變矮、肚子變大，手上和抱著的東西跟著移
    if (fit3) for (const held of [...this.hands, this.tray, this.lap]) held.position.set(held.position.x, held.position.y + fit3.rise * 0.8, held.position.z + fit3.back);

    // 身材只拉身體，頭維持原來的比例
    if (this.figure) {
      const { wide, tall, head: size } = this.figure;
      this.bones.head!.scale.set(size / wide, size / tall, size / wide);
    }
    this.pushing = this.folk === 'mom' || look.prop === 'stroller';
    if (this.pushing) {
      this.standing = this.prop('stroller', stroller);
      this.standing.position.set(0, 0, 0.78);
      // 自己來的，寶寶坐對面椅子；有伴的，寶寶坐在腿上
      const lap = this.folk !== 'mom';
      const seated = lap ? this.prop('baby', () => baby()) : this.prop('babySeat', babySeat);
      seated.position.set(0, 0.5, 0.3);
      seated.visible = false;
      if (lap) this.resting = seated;
      else this.across = seated;
      this.add(this.standing, seated);
    } else if (this.folk === 'grandpa') {
      this.standing = this.prop('cane', cane);
      const { at } = bones.find((b) => b.name === 'rightLowerArm')!;
      this.standing.position.set(-0.185 - at[0], 0.52 - at[1], 0.03 - at[2]);
      this.bones.rightLowerArm!.add(this.standing);
    }

    if (look.ring) {
      const band = this.prop('ring', () => new Shape().ring(0.036, 0.011, '#ffc42e', { rot: [Math.PI / 2, 0, 0] }).ball(0.021, 0.021, 0.021, '#aee9ff', { at: [0, 0, 0.046] }, 8).ball(0.009, 0.009, 0.009, '#ffffff', { at: [0.008, 0.012, 0.062] }, 6));
      const { at } = bones.find((b) => b.name === 'leftLowerArm')!;
      band.position.set(0.185 - at[0], 0.53 - at[1], 0.03 - at[2]);
      this.bones.leftLowerArm!.add(band);
    }

    // 臉頰的紅暈和眼淚，跟著頭動；平常看不見。
    const cheeks = new THREE.Group();
    cheeks.position.set(0, EYES - face.bones[HEAD]!.at[1], face.faceFront);
    this.blush = new THREE.Mesh(blushGeometry, this.blushMaterial);
    cheeks.add(this.blush);
    for (const side of [-1, 1]) {
      const tear = new THREE.Mesh(tearGeometry, this.tearMaterial);
      tear.position.set(side * 0.06, -0.02, 0.004);
      tear.scale.set(1, 1.5, 1);
      this.tears.push(tear);
      tear.visible = false;
      cheeks.add(tear);
    }
    cheeks.visible = false;
    this.cheeks = cheeks;
    this.bones.head!.add(cheeks);
  }

  /** 同一種隨身物品大家共用模型 */
  private prop(name: string, make: () => Shape): THREE.Mesh {
    const key = `prop-${name}`;
    const mesh = new THREE.Mesh(trinkets.take(key, () => make().geometry()), solid);
    mesh.castShadow = mesh.receiveShadow = true;
    this.borrowed.push(() => trinkets.drop(key));
    return mesh;
  }

  /** 慢慢轉向 */
  turn(goal: number, dt: number): void {
    const turn = Math.atan2(Math.sin(goal - this.rotation.y), Math.cos(goal - this.rotation.y));
    // 轉大彎時有個最快的速度，不會一格就轉到背後
    const most = dt * 11;
    this.rotation.y += Math.max(-most, Math.min(most, turn * Math.min(1, dt * 12)));
  }

  /** 兩手捧著走的東西：疊起來的髒盤子、買好的紙袋；null 就是放下了 */
  bring(what: string | null, things: readonly Thing[] = []): void {
    if (what === this.bundle.what) return;
    const { bundle } = this;
    bundle.what = what;
    bundle.group.clear();
    if (!what) return void this.body.remove(bundle.group);
    for (const { id, at, rot = [0, 0, 0], scale = 1 } of things) {
      const mesh = heldMesh(id);
      mesh.position.set(at[0], at[1], at[2]);
      mesh.rotation.set(rot[0], rot[1], rot[2]);
      mesh.scale.setScalar(scale as number);
      bundle.group.add(mesh);
    }
    this.body.add(bundle.group);
  }
  private readonly bundle: { what: string | null; group: THREE.Group } = { what: null, group: new THREE.Group() };
  get bringing(): string | null {
    return this.bundle.what;
  }

  /** 提在右手的包包，走路時跟著手前後擺；null 是沒提東西 */
  sling(bag: BagId | null): void {
    if (bag === this.slung.bag || !this.mesh) return;
    this.slung.mesh?.removeFromParent();
    this.slung = { bag, mesh: null };
    if (!bag) return;
    const mesh = heldMesh(`own:${bag}`);
    mesh.castShadow = false;
    const { at } = this.joints.find((b) => b.name === 'rightLowerArm')!;
    mesh.position.set(-0.19 - at[0], 0.5 - at[1], 0.03 - at[2]);
    this.bones.rightLowerArm!.add(mesh);
    this.slung.mesh = mesh;
  }
  private slung: { bag: BagId | null; mesh: THREE.Mesh | null } = { bag: null, mesh: null };

  /** 手在店裡的哪裡 */
  palm(): [number, number, number] {
    const { x, y, z } = this.localToWorld(new THREE.Vector3(0, 0.62 * this.body.scale.y, 0.42 * this.body.scale.z));
    return [x, y, z];
  }

  /** 剛拿到手的東西：從吧台滑到托盤上 */
  private readonly picked = Array.from({ length: 4 }, () => ({ item: null as ItemId | null, from: -9, at: null as THREE.Vector3 | null }));
  private settleHands(items: readonly ItemId[]): void {
    if (!this.mesh) return;
    this.picked.forEach((slot, i) => {
      const hand = this.hands[i]!;
      const item = items[i] ?? null;
      if (item !== slot.item) {
        // 送出一份之後後面的往前遞補，不是新拿的
        if (item && !this.picked.some((other, k) => k > i && other.item === item)) [slot.from, slot.at] = [this.last, slot.at ?? hand.position.clone()];
        slot.item = item;
      }
      if (!slot.at) return;
      const k = ease((this.last - slot.from) / 0.3);
      if (k >= 1 && hand.position.y === slot.at.y) return;
      hand.position.copy(slot.at);
      hand.position.z += (1 - k) * 0.34;
      hand.position.y += (1 - k) * 0.2 + Math.sin(k * Math.PI) * 0.12;
    });
  }

  /** 手上端著的餐點，下面有托盤 */
  carry(items: readonly ItemId[]): void {
    this.hands.forEach((hand, i) => hand.show(items[i] ?? null));
    this.settleHands(items);
    this.tray.showTray(items.length > 0);
    const two = items.length > 2;
    this.tray.position.set(0, 0.59, two ? 0.57 : 0.42);
    this.tray.scale.set(1.12, 1.12, two ? 1.75 : 1.12);
  }

  private fork: ReturnType<typeof fork> | null = null;
  /** 正在端杯子喝；喝完要把手上的杯子收掉 */
  private drinking = false;

  /** 吃一口：手從盤子到嘴邊再放下。叉子和杯子跟著手走 */
  private dine(meal: Bite | null): void {
    const using = meal?.how === 'eat';
    if (this.fork) this.fork.group.visible = using;
    if (this.drinking && meal?.how !== 'lift') {
      this.hands[0]!.show(null);
      this.drinking = false;
    }
    if (!meal) return;
    const { bones } = this;
    const { how, p } = meal;
    // 0 是手在盤子邊，1 是到嘴邊
    const up = how === 'sip' ? smooth(0.12, 0.34, p) * (1 - smooth(0.72, 0.94, p)) : smooth(0.26, 0.5, p) * (1 - smooth(0.7, 0.93, p));
    for (const [side, sign] of [['left', 1], ['right', -1]] as const) {
      const arm = bones[`${side}UpperArm`]!;
      const elbow = bones[`${side}LowerArm`]!;
      if (how === 'sip') {
        arm.rotation.set(-0.72 - up * 0.12, 0, -sign * 0.16);
        elbow.rotation.set(-0.62, 0, 0);
      } else if (how === 'lift' || sign === -1) {
        arm.rotation.set(-0.62 - up * 0.38, 0, -sign * (0.1 + up * 0.16));
        elbow.rotation.set(-0.72 - up * 1.12, 0, 0);
      } else {
        arm.rotation.set(-0.6, 0, -0.06);
        elbow.rotation.set(-0.55, 0, 0);
      }
    }
    const spine = bones.spine!.rotation;
    const head = bones.head!.rotation;
    if (how === 'sip') {
      spine.x += up * 0.2;
      head.x += up * 0.16;
    } else if (how === 'lift') head.x -= smooth(0.45, 0.6, p) * (1 - smooth(0.7, 0.85, p)) * 0.2;
    else {
      spine.x += (1 - up) * 0.07;
      head.x += (1 - up) * 0.12;
    }
    if (how === 'sip') return;
    // 嘴巴的位置：跟著頭走
    const mouth = this.body.worldToLocal(bones.head!.getWorldPosition(new THREE.Vector3()));
    const at = new THREE.Vector3(how === 'lift' ? 0 : -0.1, 0.6, 0.44).lerp(new THREE.Vector3(0, mouth.y + MOUTH[1], mouth.z + MOUTH[2] + (how === 'lift' ? 0.13 : 0.1)), up);
    if (how === 'lift') {
      const cup = this.hands[0]!;
      cup.show(up > 0.02 ? meal.item : null);
      cup.position.copy(at);
      cup.position.y -= 0.1;
      cup.rotation.x = -up * 0.35;
      cup.scale.setScalar(0.95);
      this.drinking = true;
      return;
    }
    if (!this.fork) this.body.add((this.fork = fork()).group);
    const { group, bite } = this.fork;
    group.visible = true;
    group.position.copy(at);
    // 叉子頭先朝盤子，舉起來後朝嘴巴
    group.rotation.set(0.5 + up * 0.35, Math.PI * (1 - up), 0);
    bite.visible = p > 0.24 && p < 0.58;
  }

  /** 手上的工具和臉上的小東西；第一次要用才做 */
  private get kit(): Toolbelt {
    return (this.belt ??= new Toolbelt(this.bones, this.joints, this.cheeks ? [0, this.cheeks.position.y, this.cheeks.position.z] : [0, 0.15, 0.2]));
  }

  animate(time: number, pose: Pose): void {
    const dt = Math.min(0.1, Math.max(0, time - this.last));
    const { x, z } = this.stood;
    this.stride(dt);
    this.pose(time, pose);
    if (!this.mesh) return;
    const { gesture, savour } = pose;
    this.dine(savour || pose.mime ? null : (pose.meal ?? null));
    if (gesture && !pose.walking) this.kit[gesture.kind](gesture.t, gesture.seconds, gesture.aim);
    else if (pose.mime && !pose.walking) this.kit.together(pose.mime.frame);
    else if (savour && !pose.walking) this.body.position.y += this.kit.savour(savour);
    else if (pose.chore && !pose.walking && !pose.sitting) this.kit.work(pose.chore.id, pose.chore.t);
    else {
      this.belt?.hide();
      if (this.bundle.what && !gesture) this.kit.embrace(this.bundle.what === 'bag' ? 0.075 : 0.125, 0.6, 0.29);
      else if (pose.trip && pose.walking) this.kit.trip(pose.trip);
      else if (pose.posture && pose.sitting && (pose.sit ?? 1) >= 1 && !pose.act && !pose.meal && !gesture) this.kit.repose(postureArms(pose.posture, time + this.phase, pose.flip));
    }
    if (pose.grip && !gesture && !pose.mime && !savour && !(pose.chore && !pose.walking)) this.kit.grip(pose.grip);
    this.settle(time, pose);
    this.hang();
    this.jostle(dt);
    this.waft(dt, this.stood.x - x, this.stood.z - z, pose);
  }

  /** 店裡的一點換成這個人的身體座標（腳底是 0、站直的樣子） */
  toBody(world: THREE.Vector3): THREE.Vector3 {
    this.updateMatrixWorld();
    return this.body.worldToLocal(world);
  }

  /** 手怎麼擺，包包都垂直往下掛，走路時輕輕晃 */
  private hang(): void {
    const { mesh } = this.slung;
    if (!mesh) return;
    mesh.visible = this.bundle.what === null && this.tray.children.length === 0;
    const { rightUpperArm: upper, rightLowerArm: lower } = this.bones;
    mesh.rotation.set(-(upper!.rotation.x + lower!.rotation.x) * 0.92 + Math.sin(this.gait - 0.6) * Math.min(0.2, this.pace * 0.06), 0, -(upper!.rotation.z + lower!.rotation.z) * 0.9);
  }

  /** 端著的飲料會晃、點心會抖：跟著腳步，起步和停下來的時候晃最多 */
  private jostle(dt: number): void {
    if (dt <= 0) return;
    const { pace, gait } = this;
    const jolt = Math.max(-1.6, Math.min(1.6, ((this.paced - pace) / dt) * 0.07));
    this.paced = pace;
    const bounce = pace > 0.25 ? Math.min(1, pace / 2.6) : 0;
    for (const hand of this.hands) hand.live(dt, Math.sin(gait) * bounce * 0.8, jolt + Math.cos(gait * 2) * bounce * 0.5);
  }
  private paced = 0;

  /** 手上會冒煙的東西 */
  steaming(wisps: Wisps): void {
    if (this.tray.visible) for (const hand of this.hands) wisps.add(hand);
  }

  /** 換一種走路方式 */
  walkLike(id: GaitId): this {
    this.manner = GAITS[id];
    return this;
  }

  /** 頭髮、裙襬和背上的東西跟著剛才的動作晃 */
  private waft(dt: number, dx: number, dz: number, { walking, sitting }: Pose): void {
    const { hair, hem, spine, head } = this.bones;
    const yaw = this.rotation.y + this.body.rotation.y;
    const height = this.body.position.y;
    const { before } = this;
    const turned = Math.atan2(Math.sin(yaw - before.yaw), Math.cos(yaw - before.yaw));
    const rise = height - before.height;
    this.before = { yaw, height };
    // 剛出現、一下子換很遠就不算
    if (dt <= 0 || Math.hypot(dx, dz) > 1 || !hair || !hem) return;
    const [s, c] = [Math.sin(this.rotation.y), Math.cos(this.rotation.y)];
    this.flow.step(dt, {
      ahead: Math.max(-6, Math.min(6, (dx * s + dz * c) / dt)),
      side: Math.max(-4, Math.min(4, (dx * c - dz * s) / dt)),
      turn: Math.max(-11, Math.min(11, turned / dt)),
      rise: Math.max(-3, Math.min(3, rise / dt)),
      nod: spine!.rotation.x + head!.rotation.x,
      roll: spine!.rotation.z + head!.rotation.z + this.body.rotation.z,
      step: walking ? Math.sin(this.gait) : 0,
      sitting: sitting === true,
    }, hair, hem);
    if (this.cape) this.cape.rotation.set(hair.rotation.x * 0.45, hair.rotation.y * 0.35, hair.rotation.z * 0.5);
  }

  /** 腳步跟著真的走了多遠，走得慢步子就小，不會在地上滑 */
  private stride(dt: number): void {
    const { x, z } = this.position;
    const moved = Math.hypot(x - this.stood.x, z - this.stood.z);
    this.stood = { x, z };
    if (dt <= 0 || moved > 1.5) return;
    this.pace += (moved / dt - this.pace) * Math.min(1, dt * 14);
    this.gait += dt * (4.5 + Math.min(8, this.pace) * 1.55) * this.manner.cadence;
  }
  private stood = { x: 0, z: 0 };
  private pace = 0;
  private gait = Math.random() * 6;

  /** 換動作的時候，從剛才的姿勢順順地變過去：起步、停下、坐下、站起來都不會一下子跳掉 */
  private settle(time: number, { walking, sitting, act, chore, gesture, savour, meal, mime, grip, posture }: Pose): void {
    const parts = (this.limbs ??= LIMBS.flatMap((name) => this.bones[name] ?? []));
    const key = `${walking === true}|${sitting === true}|${act}|${chore?.id}|${gesture?.kind}|${mime?.id}|${savour?.item}${savour?.blow}|${meal?.how}|${grip?.id}|${sitting ? posture : ''}`;
    if (key !== this.stance.key) {
      const seated = sitting === true;
      this.stance = { key, from: time, seconds: seated !== this.stance.seated ? 0.32 : seated && !act && !mime && !meal && !savour ? 0.45 : 0.18, seated, was: this.shown, height: this.level };
    }
    const { from, seconds, was, height } = this.stance;
    const k = ease((time - from) / seconds);
    if (was.length > 0 && k < 1) {
      parts.forEach((bone, i) => bone.quaternion.copy(between.copy(was[i]!).slerp(bone.quaternion, k)));
      this.body.position.y = height + (this.body.position.y - height) * k;
    }
    this.shown = parts.map((bone, i) => (this.shown[i] && this.shown !== was ? this.shown[i]! : new THREE.Quaternion()).copy(bone.quaternion));
    this.level = this.body.position.y;
  }
  private limbs: THREE.Bone[] | null = null;
  private stance: { key: string; from: number; seconds: number; seated: boolean; was: THREE.Quaternion[]; height: number } = { key: '', from: -9, seconds: 0.18, seated: false, was: [], height: 0 };
  /** 上一格畫出來的姿勢 */
  private shown: THREE.Quaternion[] = [];
  private level = 0;

  private pose(time: number, pose: Pose): void {
    const { mesh, bones } = this;
    if (!mesh) return;
    const t = time + this.phase;
    const sitting = pose.sitting === true;
    // 坐下到一半的時候：膝蓋慢慢彎、身體往前傾、手扶著桌子
    const down = sitting ? (pose.sit ?? 1) : 0;
    const brace = sitting && down < 1 ? Math.sin(down * Math.PI) : 0;
    const seated = down > 0.45;
    if (seated !== this.wasSitting && this.sitDown) {
      this.wasSitting = seated;
      this.sitDown(seated);
    }
    // 剛坐到底，軟軟地彈兩下
    if (sitting && down >= 1) this.landed ??= t;
    else this.landed = null;
    const sunk = this.landed === null ? 9 : t - this.landed;
    const spring = pose.sit !== undefined && sunk < 0.8 ? Math.exp(-sunk * 5.5) * Math.sin(sunk * 15) * 0.05 : 0;
    const act = sitting && pose.act && SEATED[pose.act] ? SEATED[pose.act] : pose.act;
    const since = pose.since ?? t;
    const step = Math.sin(this.gait);
    // 走得快步子大一點
    const { manner } = this;
    const swing = pose.walking ? step * Math.min(0.78, (0.34 + this.pace * 0.075) * manner.stride) : 0;
    const beat = Math.sin(t * 7);
    // 跳：每 0.62 秒一下，先蹲再跳起來
    const cycle = (since % 0.62) / 0.62;
    const up = act === 'jump' && cycle < 0.72 ? Math.sin((cycle / 0.72) * Math.PI) : 0;
    const crouch = act === 'jump' && cycle >= 0.72 ? Math.sin(((cycle - 0.72) / 0.28) * Math.PI) : 0;
    // 鞠躬：彎下去、停一下、再起來
    const bow = act === 'bow' ? ease(since / 0.35) * (1 - ease((since - 1.5) / 0.4)) : 0;
    // 單膝跪下
    const kneel = act === 'kneel' ? ease(since / 0.6) : 0;
    const startle = act === 'gasp' && since < 0.35 ? Math.sin((since / 0.35) * Math.PI) : 0;
    const hop =
      act === 'cheer' ? Math.abs(Math.sin(t * 7)) * 0.12
      : act === 'dance' ? Math.abs(beat) * 0.05
      : act === 'jump' ? up * 0.32 - crouch * 0.05
      : act === 'stomp' ? Math.abs(Math.sin(t * 9)) * 0.03
      : act === 'kneel' ? -0.4 * this.hipHeight * this.body.scale.y * kneel
      : startle * 0.13;
    this.body.position.y = sitting ? (SEAT_HEIGHT + 0.05 - this.hipHeight * this.body.scale.y) * down - spring - brace * 0.03 : pose.walking ? Math.abs(step) * manner.bob - (manner.limp && step > 0 ? step * 0.025 : 0) : hop;
    // 轉圈：一秒半轉兩圈，最後正好轉回原來的方向
    this.body.rotation.y = act === 'spin' && !pose.walking ? ease(since / 1.5) * Math.PI * 4 : 0;

    const legs = postureLegs(pose.posture ?? 'neat', pose.turned ?? t, pose.flip);
    for (const [side, sign] of [['left', 1], ['right', -1]] as const) {
      const leg = bones[`${side}UpperLeg`]!;
      const knee = bones[`${side}LowerLeg`]!;
      const arm = bones[`${side}UpperArm`]!;
      const elbow = bones[`${side}LowerArm`]!;
      if (sitting) {
        const [ax, ay, az] = legs[sign === 1 ? 0 : 2] as readonly [number, number, number];
        leg.rotation.set(ax * down, ay * down, az * down);
      } else leg.rotation.set(swing * sign * (manner.limp && sign < 0 ? 0.6 : 1), sign * manner.toe, 0);
      knee.rotation.x = sitting ? (legs[sign === 1 ? 1 : 3] as number) * down + brace * 0.25 : pose.walking ? Math.max(0, -step * sign) * manner.knee : 0;
      // 抬腿走的，大腿也跟著抬
      if (pose.walking && manner.knee > 1) leg.rotation.x -= Math.max(0, -step * sign) * (manner.knee - 1) * 0.45;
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
        // 樂手：左手按弦、右手撥弦或拉弓；吹的兩手舉到嘴邊；敲的兩手輪流
        case 'strum':
          if (sign === 1) {
            arm.rotation.set(-0.75, 0, 0.5);
            elbow.rotation.set(-1.35, 0, 0.25);
          } else {
            arm.rotation.set(-0.35, 0, -0.12);
            elbow.rotation.set(-1.25 + Math.sin(t * 9) * 0.28, 0.35, 0);
          }
          break;
        case 'fiddle':
          if (sign === 1) {
            arm.rotation.set(-1.05, 0, 0.35);
            elbow.rotation.set(-1.45, 0, 0);
          } else {
            const pull = Math.sin(t * 3.6);
            arm.rotation.set(-0.95 + pull * 0.14, 0, -0.35 - pull * 0.28);
            elbow.rotation.set(-0.85 - pull * 0.3, 0, 0);
          }
          break;
        case 'squeeze':
          arm.rotation.set(-0.7, 0, sign * (0.24 + Math.sin(t * 3) * 0.16));
          elbow.rotation.set(-1.2, sign * -0.25, 0);
          break;
        case 'blow':
          arm.rotation.set(-1.2, 0, -sign * 0.06);
          elbow.rotation.set(-1.25 + Math.sin(t * 9 + sign) * 0.05, 0, 0);
          break;
        case 'pluck':
          arm.rotation.set(-1.05 + Math.sin(t * 5 + sign) * 0.2, 0, -sign * 0.08);
          elbow.rotation.set(-0.45, 0, 0);
          break;
        case 'drum':
          arm.rotation.set(-0.72 + Math.sin(t * 11 + sign * 1.57) * 0.24, 0, sign * 0.08);
          elbow.rotation.set(-0.7, 0, 0);
          break;
        case 'cheer':
          // 頭和頭髮很大，手舉太高會被擋住，所以張開成 V 字
          arm.rotation.set(0, 0, sign * (1.6 + Math.sin(t * 14) * 0.12));
          elbow.rotation.set(0, 0, sign * 0.5);
          break;
        case 'dance':
          arm.rotation.set(-0.5 + beat * sign * 0.45, 0, sign * 0.35);
          elbow.rotation.x = -1.2;
          break;
        case 'bow':
          arm.rotation.set(-0.3 * bow, 0, -sign * 0.1 * bow + sign * 0.06);
          elbow.rotation.set(-0.6 * bow, 0, 0);
          break;
        case 'clap': {
          const open = 0.5 + 0.5 * Math.sin(t * 16);
          arm.rotation.set(-1.0, 0, -sign * (0.08 + 0.3 * (1 - open)));
          elbow.rotation.set(-0.65, 0, 0);
          break;
        }
        case 'heart':
          // 兩手在胸前合成愛心
          arm.rotation.set(-1.0 + Math.sin(t * 5) * 0.06, 0, -sign * 0.3);
          elbow.rotation.set(-1.2, 0, 0);
          break;
        case 'peace':
          if (sign === 1) {
            arm.rotation.set(-0.6, 0, 1.0);
            elbow.rotation.set(0, 0, 1.6 + Math.sin(t * 6) * 0.08);
          } else {
            arm.rotation.set(0.1, 0, -0.62);
            elbow.rotation.set(0, 0, 1.5);
          }
          break;
        case 'jump':
          arm.rotation.set(0, 0, sign * (0.4 + 1.25 * up));
          elbow.rotation.set(0, 0, sign * 0.5 * up);
          leg.rotation.x = -0.55 * crouch - 0.35 * up;
          knee.rotation.x = 0.95 * crouch + 0.6 * up;
          break;
        case 'spin':
          arm.rotation.set(0, 0, sign * 1.35);
          elbow.rotation.set(0, 0, sign * 0.25);
          break;
        case 'shrug':
          arm.rotation.set(-0.05, 0, sign * (0.34 + Math.sin(t * 3) * 0.03));
          elbow.rotation.set(-1.4, sign * 0.5, 0);
          break;
        case 'cry':
          arm.rotation.set(-1.05 + Math.sin(t * 18 + sign) * 0.05, 0, -sign * 0.28);
          elbow.rotation.set(-1.75, 0, 0);
          break;
        case 'stomp': {
          const k = Math.max(0, Math.sin(t * 9 + (sign > 0 ? 0 : Math.PI)));
          arm.rotation.set(0.3, 0, sign * 0.3);
          elbow.rotation.set(-0.3, 0, 0);
          if (!sitting) {
            leg.rotation.x = -0.6 * k;
            knee.rotation.x = 0.85 * k;
          }
          break;
        }
        case 'shy':
          arm.rotation.set(-0.3, 0, -sign * 0.26);
          elbow.rotation.set(-0.95 + Math.sin(t * 5) * 0.06, 0, 0);
          if (sign === -1 && !sitting) {
            leg.rotation.set(-0.12, 0, -0.06);
            knee.rotation.x = 0.35 + Math.sin(t * 4) * 0.12;
          }
          break;
        case 'stretch':
          arm.rotation.set(0.3, 0, sign * 1.8);
          elbow.rotation.set(0, 0, sign * 0.35);
          break;
        case 'gasp':
          arm.rotation.set(-0.75, 0, sign * 0.32);
          elbow.rotation.set(-1.85, 0, 0);
          break;
        case 'kneel':
          // 左腳踩在前面，右膝著地，兩手把東西捧到對方面前
          leg.rotation.x = (sign === 1 ? -1.18 : 0.12) * kneel;
          knee.rotation.x = (sign === 1 ? 1.12 : 1.5) * kneel;
          arm.rotation.set(-1.0 * kneel, 0, -sign * 0.2);
          elbow.rotation.set(-0.6, 0, 0);
          break;
        case 'proud':
          arm.rotation.set(0.12, 0, sign * 0.65);
          elbow.rotation.set(0, 0, -sign * 1.55);
          break;
      }
    }
    if (act === 'wave') {
      // 手在臉旁邊揮，不會被頭髮擋住
      bones.leftUpperArm!.rotation.set(-0.55, 0, 0.75);
      bones.leftLowerArm!.rotation.set(0, 0, 1.7 + Math.sin(t * 9) * 0.35);
    } else if (act === 'think') {
      bones.rightUpperArm!.rotation.set(-0.75, 0, 0.25);
      bones.rightLowerArm!.rotation.set(-2, 0, 0);
    } else if (act === 'pat') {
      bones.rightUpperArm!.rotation.set(-0.9 + Math.sin(t * 8) * 0.12, 0, 0);
      bones.rightLowerArm!.rotation.set(-0.15, 0, 0);
    }
    // 沒在做別的事：照這個人的習慣走路和站著
    const own = !act && !sitting && !pose.chore && !pose.gesture && !pose.mime;
    if (own) this.saunter(pose.walking === true, step, t);
    const lounge = own && !pose.walking ? LOUNGE[manner.rest.move](t) : STILL;
    this.body.rotation.z = pose.walking && !sitting ? step * manner.roll * (act ? 0.4 : 1) : lounge.roll;
    if (own && !pose.walking) this.body.position.y += lounge.lift;
    if (this.standing) this.standing.visible = !sitting;
    if (this.across) this.across.visible = sitting;
    if (this.resting) this.resting.visible = sitting;
    // 推嬰兒車：兩手扶著把手；拄拐杖：右手往前撐
    if (!sitting && !act && this.pushing) {
      for (const [side, sign] of [['left', 1], ['right', -1]] as const) {
        bones[`${side}UpperArm`]!.rotation.set(-0.62, 0, sign * -0.02);
        bones[`${side}LowerArm`]!.rotation.set(-0.5, 0, 0);
      }
    } else if (!sitting && this.folk === 'grandpa' && act !== 'think' && act !== 'pat') {
      const reach = pose.walking ? -0.3 + step * 0.22 : -0.3;
      bones.rightUpperArm!.rotation.set(reach, 0, -0.16);
      bones.rightLowerArm!.rotation.set(0.06 - reach * 0.4, 0, 0.1);
    }
    const leanBy: Partial<Record<Act, number>> = {
      pat: 0.4, work: 0.1, bow: 0.75 * bow, cry: 0.14, shy: 0.06, stretch: -0.16, gasp: -0.14 * (since < 0.6 ? 1 : 0.6), proud: -0.1, stomp: 0.1, jump: -0.06 * up + 0.12 * crouch,
    };
    const lean = pose.walking ? Math.min(0.14, this.pace * 0.02) + (own ? manner.lean : 0) + ((act && leanBy[act]) ?? 0) : ((act && leanBy[act]) ?? Math.sin(t * 2) * 0.012);
    const tilt =
      pose.walking ? step * (own ? manner.roll * -0.55 : 0.03)
      : act === 'dance' ? beat * 0.09
      : act === 'shy' ? Math.sin(t * 3) * 0.06
      : act === 'stomp' ? Math.sin(t * 9) * 0.05
      : act === 'cry' ? Math.sin(t * 18) * 0.015
      : act === 'stretch' ? Math.sin(t * 2.5) * 0.06
      : 0;
    if (brace > 0) for (const [side, sign] of [['left', 1], ['right', -1]] as const) {
      bones[`${side}UpperArm`]!.rotation.set(-0.95 * brace, 0, sign * 0.12);
      bones[`${side}LowerArm`]!.rotation.set(-0.3 * brace, 0, 0);
    }
    const stoop = (this.figure?.stoop ?? 0) * (sitting ? 0.45 : 1) + brace * 0.42;
    bones.spine!.rotation.set(lean + stoop + (own && !pose.walking ? (manner.rest.lean ?? 0) : 0), (pose.walking && !act ? step * manner.twist : 0) + lounge.twist, tilt - lounge.roll * 1.5);

    // 呼吸：胸口和肩膀跟著起伏；剛走很快停下來喘得明顯一點
    this.puffed += (Math.min(1, this.pace / 4) - this.puffed) * Math.min(1, (time - this.last) * (this.pace > 1 ? 1.5 : 0.35));
    const breath = Math.sin(t * (1.75 + this.puffed * 1.6)) * (0.55 + this.puffed * 0.75) + 0.18 * Math.sin(t * 0.61);
    bones.spine!.scale.set(1 + breath * 0.009, 1 + breath * 0.011, 1 + breath * 0.02);

    // 沒事做時，每隔幾秒換個表情、看看旁邊。
    const turnNo = Math.floor(t / 3.4);
    const idle = (pose.mood ?? 'calm') === 'calm' && !act && t % 3.4 < 1.7;
    const glance = idle && !pose.walking ? Math.sin(turnNo * 12.9) * 0.4 : 0;
    this.watch(pose, act, glance, Math.min(0.1, Math.max(0, time - this.last)));
    const nodBy: Partial<Record<Act, number>> = {
      kneel: -0.22, think: 0.12, bow: 0.3 * bow, cry: 0.3, shy: 0.22, nod: 0.26 * Math.max(0, Math.sin(t * 8)), stretch: -0.28, gasp: -0.12, proud: -0.14, stomp: 0.12, heart: 0.04,
    };
    const nod = (act && nodBy[act]) ?? (sitting ? 0.02 : pose.walking ? Math.abs(step) * manner.nod - (own ? manner.lean * 0.6 : 0) : 0);
    const rollBy: Partial<Record<Act, number>> = {
      dance: beat * 0.14, think: 0.15, shrug: 0.22 + Math.sin(t * 3) * 0.05, shy: 0.2, peace: 0.2, heart: Math.sin(t * 4) * 0.12, cry: Math.sin(t * 18) * 0.03, proud: 0.08,
    };
    const roll = pose.sway ? beat * 0.14 : ((act && rollBy[act]) ?? Math.sin(t * 1.3) * 0.04);
    const shake = act === 'stomp' ? Math.sin(t * 14) * 0.12 : act === 'shrug' ? Math.sin(t * 2.4) * 0.12 : 0;
    bones.head!.rotation.set(nod - stoop * 0.85 + this.eyes.pitch, this.eyes.yaw + shake, roll);
    // 伸懶腰時打個大呵欠
    const mouth = act === 'stretch' ? ease((since - 0.2) / 0.4) * (1 - ease((since - 1.5) / 0.4)) * 0.95 : undefined;
    this.setFace(mesh, idle ? IDLE_FACES[turnNo % IDLE_FACES.length]! : (pose.mood ?? 'calm'), pose.talk === true, t, Math.min(0.1, Math.max(0, time - this.last)), mouth);
    this.last = time;
  }

  /** 手照這個人的習慣放 */
  private saunter(walking: boolean, step: number, t: number): void {
    const { manner, bones } = this;
    const [left, right] = walking ? manner.walk : manner.rest.arms;
    const most = walking ? Math.min(0.78, (0.34 + this.pace * 0.075) * manner.stride) : 0;
    for (const [side, sign, how] of [['left', 1, left], ['right', -1, right]] as const) {
      const [ax, ay, az, ex, ey, ez] = HOLDS[how](step * most * sign, t);
      bones[`${side}UpperArm`]!.rotation.set(ax, ay * sign, az * sign);
      bones[`${side}LowerArm`]!.rotation.set(ex, ey * sign, ez * sign);
    }
  }

  /** 看過去：眼珠先轉，頭再慢慢跟上；背後的東西不回頭看 */
  private watch(pose: Pose, act: Act | undefined, glance: number, dt: number): void {
    const { eyes } = this;
    const limit = (v: number, most: number) => Math.max(-most, Math.min(most, v));
    let [yaw, pitch, x, y] = [(pose.headTurn ?? 0) + glance, 0, glance * 2.2, 0];
    // 吃的時候看著盤子，嚼的時候才看別人
    const busy = pose.meal ? pose.meal.p < 0.72 : act !== undefined && ABSORBED.includes(act);
    const at = busy ? null : pose.look;
    if (pose.chore && !at) [yaw, x, y] = [0, 0, -0.9];
    else if (pose.meal) y = -0.6;
    if (at) {
      const [dx, dz] = [at.x - this.position.x, at.z - this.position.z];
      const from = this.rotation.y;
      const turn = Math.atan2(Math.sin(Math.atan2(dx, dz) - from), Math.cos(Math.atan2(dx, dz) - from));
      if (Math.abs(turn) < 2.1) {
        const height = this.position.y + this.body.position.y + EYES * this.scale.y;
        const rise = Math.atan2(at.y - height, Math.max(0.4, Math.hypot(dx, dz)));
        yaw = limit(turn * 0.8, 0.95);
        pitch = limit(rise * -0.6, 0.32);
        x = limit((turn - eyes.yaw) * 1.8, 1);
        y = limit((rise + eyes.pitch) * 2, 1);
      }
    }
    const [slow, quick] = [Math.min(1, dt * 5), Math.min(1, dt * 15)];
    eyes.yaw += (yaw - eyes.yaw) * slow;
    eyes.pitch += (pitch - eyes.pitch) * slow;
    eyes.x += (x - eyes.x) * quick;
    eyes.y += (y - eyes.y) * quick;
  }

  /** 眨眼有時快有時慢，偶爾連眨兩下；每個人的時間都不一樣 */
  private blink(t: number): number {
    const { lid } = this;
    if (t > lid.at + 1 || lid.at > t + 9) Object.assign(lid, { at: t + Math.random() * 2 });
    const p = (t - lid.at) / lid.seconds;
    if (p < 0) return 0;
    if (p < 1) return p < 0.35 ? p / 0.35 : p < 0.5 ? 1 : 1 - (p - 0.5) / 0.5;
    const again = !lid.twice && Math.random() < 0.24;
    this.lid = again ? { at: t + 0.09, seconds: 0.15, twice: true } : { at: t + 1.3 + Math.random() ** 1.4 * 5, seconds: Math.random() < 0.16 ? 0.38 : 0.17 + Math.random() * 0.07, twice: false };
    return 0;
  }
  private lid = { at: 0, seconds: 0.18, twice: false };
  /** 坐到底是什麼時候；走得多喘 */
  private landed: number | null = null;
  private puffed = 0;

  /** 表情慢慢變過去，不會一下子跳掉。 */
  private setFace(mesh: THREE.SkinnedMesh, mood: Mood, talk: boolean, t: number, dt: number, mouth?: number): void {
    const target = FACES[mood];
    const k = Math.min(1, dt * 11);
    const face = mesh.morphTargetInfluences!;
    const chatty = CHATTY[mood];
    const said = talk ? speech(t) : HUSH;
    MORPHS.forEach((name, i) => {
      let goal = target[name] ?? 0;
      if (name === 'talk') {
        if (mouth !== undefined) goal = mouth;
        else if (chatty) goal = (0.35 + 0.65 * Math.max(0, Math.sin(t * 16))) * chatty;
        else if (talk) goal = said.open;
      } else if (talk && name === 'surprised') goal = Math.max(goal, said.brow);
      this.face[i]! += (goal - this.face[i]!) * (name === 'talk' ? Math.min(1, dt * 25) : k);
      face[i] = this.face[i]!;
    });
    face[MORPHS.length] = this.eyes.x;
    face[MORPHS.length + 1] = this.eyes.y;
    // 眼睛本來就瞇著的表情不用眨眼。
    if (!NO_BLINK.includes(mood)) face[MORPHS.indexOf('blink')] = Math.max(face[MORPHS.indexOf('blink')]!, this.blink(t));

    // 臉紅和眼淚
    const blush = (BLUSH[mood] ?? 0) * 0.6;
    const crying = TEARS[mood] === true;
    this.blushMaterial.opacity += (blush - this.blushMaterial.opacity) * k;
    this.tearMaterial.opacity += ((crying ? 0.9 : 0) - this.tearMaterial.opacity) * k;
    const [red, wet] = [this.blushMaterial.opacity > 0.02, this.tearMaterial.opacity > 0.02];
    if (this.cheeks) this.cheeks.visible = red || wet;
    if (this.blush) this.blush.visible = red;
    for (const tear of this.tears) tear.visible = wet;
    if (crying) {
      this.tears.forEach((tear, i) => {
        const fall = (t * 1.4 + i * 0.47) % 1;
        tear.position.y = -0.02 - fall * 0.11;
        tear.scale.set(1 - fall * 0.5, 1.5 - fall * 0.7, 1 - fall * 0.5);
      });
    }
  }
}
