// 兩塊不同顏色的面落在同一個平面，顯示卡分不出誰在前面，畫面就會一閃一閃。
// 組裝模型時先找出來，把比較小的那一塊往外移一公釐：小的通常是貼上去的花樣，該被看見。
import type * as THREE from 'three';

/** 離這麼近算同一個平面；上下兩層至少隔多遠；最多移多少（公尺） */
const SAME = 0.000317;
const GAP = 0.001;
const MOST = 0.014;
/** 太小的三角形看不出來，不管 */
const SMALL = 4e-5;

type Vec = [number, number, number];

/** 一個零件上的一塊平面 */
interface Face {
  order: number;
  part: THREE.BufferGeometry;
  normal: Vec;
  /** 平面離原點多遠；移過以後多遠 */
  at: number;
  now: number;
  area: number;
  corners: Set<number>;
  /** 三角形三個角在頂點資料裡的位置，三個一組 */
  triangles: number[];
  low: Vec;
  high: Vec;
}

function facesOf(part: THREE.BufferGeometry, order: number): Face[] {
  const at = part.attributes.position!.array;
  const index = part.index!.array;
  const faces = new Map<number, Face>();
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i]! * 3, index[i + 1]! * 3, index[i + 2]! * 3];
    const [ax, ay, az] = [at[a]!, at[a + 1]!, at[a + 2]!];
    const [ux, uy, uz] = [at[b]! - ax, at[b + 1]! - ay, at[b + 2]! - az];
    const [vx, vy, vz] = [at[c]! - ax, at[c + 1]! - ay, at[c + 2]! - az];
    let [x, y, z] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const size = Math.sqrt(x * x + y * y + z * z);
    if (size < SMALL) continue;
    x /= size;
    y /= size;
    z /= size;
    const far = x * ax + y * ay + z * az;
    // 朝向和高度一樣的算同一塊
    const key = ((Math.round(x * 311) * 1009 + Math.round(y * 311)) * 1009 + Math.round(z * 311)) * 1000003 + Math.round(far / 0.000217);
    let face = faces.get(key);
    if (!face) {
      face = { order, part, normal: [x, y, z], at: far, now: far, area: 0, corners: new Set(), triangles: [], low: [Infinity, Infinity, Infinity], high: [-Infinity, -Infinity, -Infinity] };
      faces.set(key, face);
    }
    face.area += size / 2;
    face.triangles.push(a, b, c);
    for (const corner of [a, b, c]) {
      if (face.corners.has(corner)) continue;
      face.corners.add(corner);
      for (let k = 0; k < 3; k++) {
        face.low[k] = Math.min(face.low[k]!, at[corner + k]!);
        face.high[k] = Math.max(face.high[k]!, at[corner + k]!);
      }
    }
  }
  return [...faces.values()];
}

/** 兩塊的範圍有沒有碰到：至少兩個方向要重疊超過一公釐（另一個方向是平面本身的厚度） */
function near(a: Face, b: Face): boolean {
  if (a.normal[0] * b.normal[0] + a.normal[1] * b.normal[1] + a.normal[2] * b.normal[2] < 0.9999) return false;
  let wide = 0;
  for (let k = 0; k < 3; k++) {
    const shared = Math.min(a.high[k]!, b.high[k]!) - Math.max(a.low[k]!, b.low[k]!);
    // 有的已經往外移過了，厚度的方向放寬一點
    if (shared < -MOST) return false;
    if (shared > 0.001) wide++;
  }
  return wide >= 2;
}

/** 兩個三角形（各三個角的 x、y）沿著每條邊的垂直方向看，都有疊到才算疊到 */
function cross(p: readonly number[], q: readonly number[]): boolean {
  for (const shape of [p, q]) {
    for (let i = 0; i < 6; i += 2) {
      const k = (i + 2) % 6;
      let [x, y] = [shape[k + 1]! - shape[i + 1]!, shape[i]! - shape[k]!];
      const long = Math.hypot(x, y);
      if (long === 0) return false;
      x /= long;
      y /= long;
      let [low, high, floor, top] = [Infinity, -Infinity, Infinity, -Infinity];
      for (let c = 0; c < 6; c += 2) {
        const a = p[c]! * x + p[c + 1]! * y;
        const b = q[c]! * x + q[c + 1]! * y;
        low = Math.min(low, a);
        high = Math.max(high, a);
        floor = Math.min(floor, b);
        top = Math.max(top, b);
      }
      if (Math.min(high, top) - Math.max(low, floor) < 0.0005) return false;
    }
  }
  return true;
}

function overlap(a: Face, b: Face): boolean {
  if (!near(a, b)) return false;
  // 從最正對的那一面看下去，就變成平面上的事
  const [nx, ny, nz] = a.normal.map(Math.abs) as Vec;
  const [u, v] = nx >= ny && nx >= nz ? [1, 2] : ny >= nz ? [0, 2] : [0, 1];
  const flat = ({ part, triangles }: Face): number[][] => {
    const { array } = part.attributes.position!;
    const list: number[][] = [];
    for (let i = 0; i < triangles.length; i += 3) list.push([0, 1, 2].flatMap((k) => [array[triangles[i + k]! + u]!, array[triangles[i + k]! + v]!]));
    return list;
  };
  const others = flat(b);
  return flat(a).some((p) => others.some((q) => cross(p, q)));
}

const sameColor = (a: THREE.BufferGeometry, b: THREE.BufferGeometry): boolean => {
  const [p, q] = [a.attributes.color!.array, b.attributes.color!.array];
  return Math.abs(p[0]! - q[0]!) + Math.abs(p[1]! - q[1]!) + Math.abs(p[2]! - q[2]!) < 0.01;
};

/** 把同一個模型的零件排好；處理過的不會再處理 */
export function settleTies(parts: readonly THREE.BufferGeometry[]): void {
  if (parts.length < 2 || parts.every(({ userData }) => userData.settled)) return;
  const groups = new Map<number, Face[]>();
  parts.forEach((part, order) => {
    part.userData.settled = true;
    if (part.userData.round) return;
    for (const face of facesOf(part, order)) {
      // 朝同一個方向的才可能疊在一起
      const [x, y, z] = face.normal;
      const key = Math.round((x + 1) * 23.7) * 4096 + Math.round((y + 1) * 23.7) * 64 + Math.round((z + 1) * 23.7);
      const list = groups.get(key);
      if (list) list.push(face);
      else groups.set(key, [face]);
    }
  });
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    // 由低到高一層一層放；同一層的，小的疊在大的上面；差不多大的，後加的在上面
    const layer = ({ at }: Face): number => Math.round(at / SAME);
    list.sort((a, b) => layer(a) - layer(b) || (Math.abs(a.area - b.area) > 0.02 * Math.max(a.area, b.area) ? b.area - a.area : a.order - b.order));
    for (let i = 1; i < list.length; i++) {
      const face = list[i]!;
      for (let k = 0; k < i; k++) {
        const under = list[k]!;
        if (under.part === face.part || under.now + GAP <= face.now + 1e-6 || sameColor(under.part, face.part) || !overlap(under, face)) continue;
        face.now = Math.min(face.at + MOST, under.now + GAP);
      }
      const move = face.now - face.at;
      if (move === 0) continue;
      const at = face.part.attributes.position!.array as Float32Array;
      for (const corner of face.corners) for (let k = 0; k < 3; k++) at[corner + k]! += face.normal[k]! * move;
    }
  }
}
