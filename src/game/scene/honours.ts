// 店升星以後多出來的東西：招牌上的星星、花藤燈串、長地毯、長旗和花圃、黃金咖啡杯和噴水池、皇冠和飄著的星星。
// 都放在牆頭、地上和店外，不佔擺家具的位子，也不影響走路。
import * as THREE from 'three';
import { COUNTER_HEIGHT, COUNTER_Y, DOOR, KITCHEN, WALL, type Layout } from '../layout.ts';
import { heart, star } from './parts.ts';
import { Shape, type Vec } from './shape.ts';
import { around, bow, flower, plate } from './tailor.ts';

const GOLD = '#ffc53d';
const DEEP_GOLD = '#e09a1c';
const WHITE = '#ffffff';
const CREAM = '#fff4dc';
const LEAF = ['#4fae5a', '#3c9650', '#77c868'];
const PETALS = ['#ff8fb8', '#ffffff', '#ffd23f', '#b98cff', '#ff7a5c'];
const HALF = Math.PI / 2;
const PAVED = -0.3;

export interface Honours {
  root: THREE.Group;
  /** 最新一顆星帶來的東西，慶祝時從小變大 */
  newest: THREE.Object3D[];
  update(time: number): void;
}

/** 兩點之間拉一條線 */
function rope(s: Shape, a: Vec, b: Vec, r: number, color: string): void {
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()));
  s.tube(r, r, v.length(), color, { at: a, rot: [turn.x, turn.y, turn.z] }, 5);
}

/** 招牌上方的一彎星星：rank 顆，鐵架撐著 */
function signStars(rank: number, glow: Shape, s: Shape): void {
  const spread = 0.23;
  const at = (i: number) => (i - (rank - 1) / 2) * spread;
  const radius = 2.4;
  for (let i = 0; i < rank; i++) {
    const a = at(i) / 0.95;
    const [x, y] = [Math.sin(a) * 0.95, 1.36 + (Math.cos(a) - 1) * 0.95 * (0.95 / radius) * 2.2];
    glow.put(star(0.15, 0.07, GOLD), { at: [x, y, 0.02], rot: [0, 0, -a * 0.5] });
    s.tube(0.012, 0.012, Math.max(0.1, y - 0.95), '#8a6a3a', { at: [x * 0.8, 0.92, -0.04], rot: [0, 0, -a * 0.35] }, 5);
  }
}

/** 門口的圓形迎賓墊：一圈一圈的邊，中間一杯咖啡 */
function welcomeMat(s: Shape, color: string): void {
  const disc = (r: number, y: number, c: string) => s.tube(r, r, 0.012, c, { at: [0, y, 0] }, 32);
  disc(0.74, 0, color);
  disc(0.64, 0.004, WHITE);
  disc(0.58, 0.008, color);
  around(16, (a) => s.ball(0.045, 0.008, 0.045, GOLD, { at: [Math.sin(a) * 0.69, 0.016, Math.cos(a) * 0.69] }, 7));
  // 朝鏡頭看是正的：杯身、把手、碟子和愛心熱氣
  plate(s, [[-0.24, 0.12], [0.24, 0.12], [0.16, -0.16], [-0.16, -0.16]], 0.012, WHITE, [0, 0.02, 0.12], [-HALF, 0, 0]).ring(0.09, 0.028, WHITE, { at: [0.27, 0.026, 0.09], rot: [HALF, 0, 0] });
  s.box(0.54, 0.014, 0.055, WHITE, { at: [0, 0.02, 0.33] }, 0.005);
  for (const [x, k] of [[-0.12, 0.8], [0.02, 1], [0.15, 0.8]] as const) s.put(heart(0.17 * k, 0.012, GOLD), { at: [x, 0.026, -0.14 - k * 0.05], rot: [-HALF, 0, 0] });
}

/** 牆頭的花藤和燈泡：沿著 length 長的牆，本地座標往 +x 走 */
function vine(s: Shape, glow: Shape, length: number): void {
  const y = (x: number) => 0.05 + Math.sin(x * 2.1) * 0.045;
  const step = 0.42;
  for (let x = 0; x < length - 0.01; x += step) {
    const end = Math.min(length, x + step);
    rope(s, [x, y(x), 0.02], [end, y(end), 0.02], 0.028, '#5b8a3c');
  }
  let i = 0;
  for (let x = 0.12; x < length; x += 0.2, i++) {
    const side = i % 2 ? 1 : -1;
    s.ball(0.085, 0.022, 0.05, LEAF[i % 3]!, { at: [x, y(x) + 0.05, side * 0.07], rot: [side * 0.6, side * 0.7, 0.35] }, 7);
    if (i % 4 === 1) flower(s, [x, y(x) + 0.09, 0.1], 0.1, PETALS[(i >> 2) % PETALS.length]!, [-0.5, 0, i]);
    // 燈泡垂在牆的內側
    if (i % 3 === 0) {
      rope(s, [x, y(x), 0.12], [x, y(x) - 0.16, 0.14], 0.007, '#4a5a3a');
      glow.ball(0.045, 0.055, 0.045, '#fff0b0', { at: [x, y(x) - 0.21, 0.14] }, 8);
    }
  }
}

/** 門邊的壁燈：彎彎的鐵架吊著一盞玻璃燈 */
function doorLamp(s: Shape, glow: Shape): void {
  s.tube(0.09, 0.09, 0.03, '#4a4038', { rot: [0, 0, -HALF] }, 14).ring(0.16, 0.018, '#4a4038', { at: [0.17, 0.02, 0], rot: [0, 0, 0] }, Math.PI);
  s.tube(0.02, 0.13, 0.09, '#4a4038', { at: [0.33, -0.06, 0] }, 10).ball(0.02, 0.03, 0.02, GOLD, { at: [0.33, 0.05, 0] }, 7);
  glow.ball(0.095, 0.12, 0.095, '#ffe9a0', { at: [0.33, -0.15, 0] }, 12);
  s.tube(0.05, 0.03, 0.03, GOLD, { at: [0.33, -0.29, 0] }, 10);
}

/** 從門口到吧台的長地毯：金邊、流蘇，中間一排小菱形 */
function carpet(s: Shape, color: string): void {
  const [x0, x1] = [0.5, 1.7];
  const [from, to] = [COUNTER_Y + 0.95, DOOR.y + 0.6];
  const strip = (w: number, d: number, x: number, z: number, c: string, y: number) => s.box(w, 0.01, d, c, { at: [x, y, z] }, 0.002);
  strip(x1 - x0, to - from, (x0 + x1) / 2, (from + to) / 2, DEEP_GOLD, 0.002);
  strip(x0 + 0.1, 1.2, (x0 + 0.1) / 2, DOOR.y, DEEP_GOLD, 0.002);
  strip(x1 - x0 - 0.14, to - from - 0.14, (x0 + x1) / 2, (from + to) / 2, color, 0.006);
  strip(x0 + 0.24, 1.06, (x0 + 0.24) / 2, DOOR.y, color, 0.0065);
  strip(x1 - x0 - 0.34, to - from - 0.34, (x0 + x1) / 2, (from + to) / 2, GOLD, 0.0075);
  strip(x1 - x0 - 0.38, to - from - 0.38, (x0 + x1) / 2, (from + to) / 2, color, 0.009);
  for (let z = from + 0.5; z < DOOR.y - 0.9; z += 0.72) s.put(star(0.12, 0.006, GOLD), { at: [(x0 + x1) / 2, 0.022, z], rot: [-HALF, 0, 0] });
  for (let x = x0 + 0.05; x < x1; x += 0.1) s.tube(0.012, 0.02, 0.1, GOLD, { at: [x, 0.012, from], rot: [-HALF, 0, 0] }, 5);
}

/** 吧台前面繫的緞帶：一彎一彎的布，兩端和中間打蝴蝶結 */
function counterRibbon(s: Shape, left: number, right: number, color: string): void {
  const [y, z] = [COUNTER_HEIGHT - 0.1, COUNTER_Y + 0.62];
  const count = Math.max(2, Math.round((right - left) / 1.35));
  const width = (right - left - 0.2) / count;
  for (let i = 0; i < count; i++) {
    const x = left + 0.1 + (i + 0.5) * width;
    for (const [r, c, dz] of [[1, color, 0], [0.72, WHITE, 0.012]] as const) s.ring((width / 2) * r, 0.034, c, { at: [x, y, z + dz], rot: [0, 0, Math.PI], scale: [1, 0.55, 0.6] }, Math.PI);
  }
  for (let i = 0; i <= count; i++) bow(s, [left + 0.1 + i * width, y, z + 0.05], i === 0 || i === count ? 0.17 : 0.13, i % 2 ? GOLD : color);
}

/** 立在牆頭的長旗：旗桿、燕尾旗面和徽章 */
function banner(s: Shape, color: string, badge: 'star' | 'heart'): void {
  s.tube(0.028, 0.034, 1.32, '#7a5a34', {}, 9).ball(0.06, 0.06, 0.06, GOLD, { at: [0, 1.36, 0] }, 10);
  s.tube(0.018, 0.018, 0.56, GOLD, { at: [-0.02, 1.24, 0], rot: [0, 0, -HALF] }, 7).ball(0.03, 0.03, 0.03, GOLD, { at: [0.55, 1.24, 0] }, 8);
  plate(s, [[0, 0], [0.46, 0], [0.46, -0.98], [0.23, -0.78], [0, -0.98]], 0.02, color, [0.06, 1.23, -0.01]);
  plate(s, [[0, 0], [0.46, 0], [0.46, -0.07], [0, -0.07]], 0.03, GOLD, [0.06, 1.13, -0.015]);
  if (badge === 'star') s.put(star(0.13, 0.03, WHITE), { at: [0.29, 0.78, 0.02] });
  else s.put(heart(0.24, 0.03, WHITE), { at: [0.29, 0.66, 0.02] });
}

/** 店外前緣的花圃：木邊、泥土和一叢叢不同的花，中間穿插路燈 */
function flowerBed(s: Shape, glow: Shape, from: number, to: number, z: number): void {
  const length = to - from;
  const middle = (from + to) / 2;
  s.box(length, 0.2, 0.42, '#c98a56', { at: [middle, 0, z] }, 0.03).box(length - 0.1, 0.05, 0.32, '#6b4630', { at: [middle, 0.17, z] }, 0.01);
  let i = 0;
  for (let x = from + 0.22; x < to - 0.1; x += 0.34, i++) {
    const color = PETALS[i % PETALS.length]!;
    if (i % 3 === 0) {
      // 圓圓的灌木，開著小花
      s.ball(0.19, 0.17, 0.17, LEAF[i % 2]!, { at: [x, 0.32, z] }, 10);
      around(5, (a, k) => flower(s, [x + Math.sin(a) * 0.13, 0.36 + (k % 2) * 0.08, z + 0.08 + Math.cos(a) * 0.09], 0.05, color, [-0.5, 0, a]));
    } else if (i % 3 === 1) {
      // 三支鬱金香
      for (const [dx, h] of [[-0.08, 0.2], [0.02, 0.28], [0.1, 0.18]] as const) {
        s.tube(0.011, 0.011, h, LEAF[0]!, { at: [x + dx, 0.2, z] }, 5).ball(0.045, 0.06, 0.045, color, { at: [x + dx, 0.24 + h, z] }, 8);
      }
      s.ball(0.1, 0.05, 0.05, LEAF[2]!, { at: [x, 0.24, z + 0.05] }, 7);
    } else {
      // 一枝高高的薰衣草
      for (const dx of [-0.07, 0, 0.07]) {
        s.tube(0.009, 0.009, 0.2, LEAF[1]!, { at: [x + dx, 0.2, z], rot: [0, 0, -dx * 2] }, 5);
        for (let k = 0; k < 4; k++) s.ball(0.03 - k * 0.004, 0.026, 0.03 - k * 0.004, '#a77bff', { at: [x + dx * (1.4 + k * 0.15), 0.38 + k * 0.045, z] }, 6);
      }
    }
  }
  for (const x of [from, middle, to]) {
    s.tube(0.1, 0.13, 0.1, '#4a4a58', { at: [x, 0, z] }, 12).tube(0.032, 0.04, 1.25, '#4a4a58', { at: [x, 0.1, z] }, 9);
    for (const side of [-1, 1]) {
      s.ring(0.13, 0.016, '#4a4a58', { at: [x + side * 0.13, 1.3, z] }, Math.PI);
      glow.ball(0.1, 0.1, 0.1, '#fff0b8', { at: [x + side * 0.26, 1.2, z] }, 12);
      s.tube(0.04, 0.11, 0.05, '#4a4a58', { at: [x + side * 0.26, 1.27, z] }, 10);
    }
  }
}

/** 會轉的黃金咖啡杯，有盤子、把手和一對小翅膀 */
function goldenCup(s: Shape): void {
  s.tube(0.42, 0.3, 0.05, GOLD, { at: [0, 0.18, 0] }, 28).tube(0.3, 0.3, 0.02, DEEP_GOLD, { at: [0, 0.225, 0] }, 24);
  s.tube(0.3, 0.17, 0.38, GOLD, { at: [0, 0.24, 0] }, 28).ring(0.3, 0.022, '#fff0b0', { at: [0, 0.62, 0], rot: [HALF, 0, 0] });
  s.tube(0.27, 0.27, 0.01, '#8a4b2a', { at: [0, 0.6, 0] }, 24).ball(0.1, 0.012, 0.1, CREAM, { at: [0, 0.612, 0] }, 12);
  s.ring(0.12, 0.034, GOLD, { at: [0.33, 0.44, 0], scale: [1, 1.1, 1] });
  s.put(star(0.12, 0.05, WHITE), { at: [0, 0.44, 0.25], rot: [-0.3, 0, 0] });
  for (const z of [-1, 1]) for (let i = 0; i < 3; i++) s.ball(0.16 - i * 0.03, 0.05, 0.02, i % 2 ? CREAM : WHITE, { at: [-0.3 - i * 0.05, 0.56 - i * 0.09, z * 0.14], rot: [0, z * 0.5, 0.5 - i * 0.22] }, 8);
  // 兩縷熱氣
  for (const x of [-0.08, 0.09]) for (let i = 0; i < 5; i++) s.ball(0.03 - i * 0.004, 0.04, 0.03 - i * 0.004, WHITE, { at: [x + Math.sin(i * 1.5) * 0.035, 0.7 + i * 0.065, 0] }, 7);
}

/** 三層的噴水池，水花另外動 */
function fountain(s: Shape): void {
  s.tube(0.86, 0.92, 0.26, '#e8dcd0', {}, 36).tube(0.74, 0.74, 0.02, '#6fc8f0', { at: [0, 0.245, 0] }, 32).ring(0.8, 0.055, '#fff6ea', { at: [0, 0.27, 0], rot: [HALF, 0, 0] });
  s.tube(0.09, 0.14, 0.5, '#fff6ea', { at: [0, 0.2, 0] }, 14).tube(0.42, 0.12, 0.13, '#e8dcd0', { at: [0, 0.62, 0] }, 26).tube(0.36, 0.36, 0.015, '#8fd8f8', { at: [0, 0.74, 0] }, 24);
  s.tube(0.05, 0.08, 0.28, '#fff6ea', { at: [0, 0.72, 0] }, 12).tube(0.2, 0.06, 0.08, '#e8dcd0', { at: [0, 0.97, 0] }, 18);
  s.put(heart(0.2, 0.08, GOLD), { at: [0, 1.06, 0] });
  around(8, (a, i) => flower(s, [Math.sin(a) * 0.97, 0.06, Math.cos(a) * 0.97], 0.1, PETALS[i % PETALS.length]!, [-0.9, a, 0]));
}

/** 招牌頂上的皇冠 */
function crown(s: Shape, glow: Shape): void {
  s.tube(0.36, 0.33, 0.12, GOLD, {}, 20).ring(0.35, 0.025, '#fff0b0', { at: [0, 0.01, 0], rot: [HALF, 0, 0] });
  around(6, (a, i) => {
    s.tube(0, 0.1, 0.27, GOLD, { at: [Math.sin(a) * 0.31, 0.1, Math.cos(a) * 0.31], rot: [Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22] }, 4);
    glow.ball(0.045, 0.045, 0.045, WHITE, { at: [Math.sin(a) * 0.38, 0.39, Math.cos(a) * 0.38] }, 8);
    s.ball(0.045, 0.045, 0.03, ['#ff4f6e', '#3fc3ff', '#5fe08a'][i % 3]!, { at: [Math.sin(a) * 0.36, 0.06, Math.cos(a) * 0.36], rot: [0, a, 0] }, 8);
  });
  s.ball(0.27, 0.18, 0.27, '#d6336c', { at: [0, 0.12, 0] }, 14);
}

/** rank 顆星的店多了哪些東西；sign 是招牌，星星和皇冠裝在上面 */
export function buildHonours(layout: Layout, rank: number, color: string, sign: THREE.Object3D, bulbs: THREE.Material): Honours {
  const root = new THREE.Group();
  const groups = new Map<number, THREE.Object3D[]>();
  const moving: ((time: number) => void)[] = [];
  const keep = (level: number, object: THREE.Object3D, parent: THREE.Object3D = root) => {
    parent.add(object);
    groups.set(level, [...(groups.get(level) ?? []), object]);
    return object;
  };
  /** 一組東西：一般的和會發光的各一個網格 */
  const make = (level: number, draw: (s: Shape, glow: Shape) => void, at: Vec = [0, 0, 0], parent: THREE.Object3D = root) => {
    const [s, glow] = [new Shape(), new Shape()];
    draw(s, glow);
    const group = new THREE.Group();
    if (!s.empty) group.add(s.mesh());
    if (!glow.empty) group.add(glow.mesh(bulbs));
    group.position.set(...at);
    return keep(level, group, parent);
  };
  const { width, depth, outer, stations } = layout;

  if (rank >= 1) {
    make(1, (s, glow) => signStars(rank, glow, s), [0, rank >= 6 ? 0.02 : 0, 0], sign);
    const mat = make(1, (s) => welcomeMat(s, color), [1.1, 0.055, DOOR.y]);
    mat.rotation.y = 0.25;
  }
  if (rank >= 2) {
    // 後牆和左牆的牆頭；門口上面有招牌，跳過那一段
    make(2, (s, glow) => {
      const [back, backGlow] = [new Shape(), new Shape()];
      vine(back, backGlow, width - 0.5);
      s.put(back, { at: [0.25, WALL, 0.05] });
      glow.put(backGlow, { at: [0.25, WALL, 0.05] });
      for (const [from, to] of [[0.3, DOOR.y - 1.75], [DOOR.y + 1.75, depth - 0.2]] as const) {
        if (to - from < 0.8) continue;
        const [side, sideGlow] = [new Shape(), new Shape()];
        vine(side, sideGlow, to - from);
        const place = { at: [0.05, WALL, to] as Vec, rot: [0, HALF, 0] as Vec };
        s.put(side, place);
        glow.put(sideGlow, place);
      }
    });
    for (const z of [DOOR.y - 1.1, DOOR.y + 1.1]) make(2, doorLamp, [0.05, 2.05, z]);
  }
  if (rank >= 3) {
    make(3, (s) => carpet(s, color));
    make(3, (s) => Object.values(stations).forEach(({ left, right }) => counterRibbon(s, left, right, color)));
  }
  if (rank >= 4) {
    [1.3, 3.1, 4.9, DOOR.y + 2.5, DOOR.y + 4].forEach((z, i) => {
      if (z > depth - 0.4) return;
      const flag = make(4, (s) => banner(s, [color, WHITE, GOLD][i % 3] === WHITE ? '#6b7cff' : [color, WHITE, GOLD][i % 3]!, i % 2 ? 'heart' : 'star'), [0.02, WALL, z]);
      flag.rotation.y = 0.75;
      moving.push((time) => (flag.rotation.y = 0.75 + Math.sin(time * 1.3 + i) * 0.09));
    });
    make(4, (s, glow) => flowerBed(s, glow, 3.6, outer - 0.4, depth + 0.62), [0, PAVED, 0]);
  }
  if (rank >= 5) {
    const cup = make(5, (s) => {
      s.tube(0.2, 0.26, 0.18, '#7a4a2a', {}, 16).ring(0.22, 0.02, GOLD, { at: [0, 0.16, 0], rot: [HALF, 0, 0] });
      goldenCup(s);
    }, [0.02, WALL, KITCHEN + 3.55]);
    cup.scale.setScalar(1.5);
    moving.push((time) => (cup.rotation.y = time * 0.7));
    const pool = make(5, (s) => fountain(s), [outer + 1.15, PAVED, depth + 0.95]);
    // 往上噴、往外落的水珠，自己繞圈圈
    const drop = new Shape().ball(0.035, 0.05, 0.035, '#bfeaff', {}, 6).geometry();
    const water = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.85, roughness: 0.05 });
    const drops = new THREE.InstancedMesh(drop, water, 40);
    drops.frustumCulled = false;
    pool.add(drops);
    const matrix = new THREE.Matrix4();
    moving.push((time) => {
      for (let i = 0; i < 40; i++) {
        const t = (time * 0.9 + i * 0.31) % 1;
        const [a, high] = [i * 2.4, i % 2 === 0];
        const r = high ? 0.05 + t * 0.32 : 0.34 + t * 0.36;
        const y = high ? 1.16 + t * 0.5 - t * t * 0.95 : 0.78 + t * 0.12 - t * t * 0.62;
        drops.setMatrixAt(i, matrix.makeTranslation(Math.sin(a) * r, y, Math.cos(a) * r));
      }
      drops.instanceMatrix.needsUpdate = true;
    });
  }
  if (rank >= 6) {
    const top = make(6, crown, [0, 1.55, 0], sign);
    top.scale.setScalar(0.95);
    // 牆頭上方飄著的星星
    const one = star(0.17, 0.07, '#ffe27a').geometry();
    const count = 15;
    const stars = new THREE.InstancedMesh(one, bulbs, count);
    stars.frustumCulled = false;
    keep(6, stars);
    const [matrix, turn, unit] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)];
    const spots = Array.from({ length: count }, (_, i): Vec => (i < 9 ? [1.2 + (i * (width - 2)) / 8, WALL + 0.75 + (i % 3) * 0.28, 0.1] : [0.05, WALL + 0.8 + (i % 2) * 0.35, 0.9 + (i - 9) * ((DOOR.y - 2.4) / 5)]));
    moving.push((time) => {
      spots.forEach(([x, y, z], i) => {
        const size = 0.85 + Math.sin(time * 2.2 + i * 1.7) * 0.25;
        turn.setFromEuler(new THREE.Euler(0, 0.6 + Math.sin(time * 0.9 + i) * 0.7, Math.sin(time * 0.7 + i) * 0.25));
        stars.setMatrixAt(i, matrix.compose(new THREE.Vector3(x, y + Math.sin(time * 1.1 + i * 0.9) * 0.12, z), turn, unit.clone().multiplyScalar(size)));
      });
      stars.instanceMatrix.needsUpdate = true;
    });
  }
  for (const move of moving) move(0);
  return { root, newest: groups.get(rank) ?? [], update: (time) => moving.forEach((move) => move(time)) };
}

