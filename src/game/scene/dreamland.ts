// 夢裡的店外面：貓咪國、海底、巨人的書桌。做夢時把平常的街景收起來，換成這些；店面和家具都還是自己的。
import * as THREE from 'three';
import type { DreamId } from '../dreams.ts';
import type { Layout } from '../layout.ts';
import { dotTexture } from './fx.ts';
import { INK, O } from './locals-a.ts';
import { Shape, type Vec } from './shape.ts';
import { around, lathe, plate, star } from './tailor.ts';

const HALF = Math.PI / 2;
const FLAT: Vec = [HALF, 0, 0];
const WHITE = '#ffffff';
/** 店的地板下面 */
const GROUND = -0.36;

const noise = (i: number): number => {
  const v = Math.sin(i * 91.7 + 4.3) * 43758.5453;
  return v - Math.floor(v);
};

/** 會動的東西：每一格重新擺位置 */
type Mover = (time: number) => void;

export interface Dreamland {
  root: THREE.Group;
  sky: string;
  /** 太陽和天光的顏色 */
  sun: string;
  light: string;
  /** 太陽和天光多亮 */
  power: readonly [sun: number, sky: number];
  update(time: number): void;
}

const glow = new THREE.MeshBasicMaterial({ vertexColors: true });

/** 店的底座，三個夢各換顏色 */
function base(s: Shape, { outer, depth }: Layout, color: string): void {
  s.box(outer + 0.5, 0.34, depth + 0.4, color, { at: [outer / 2, GROUND, depth / 2] }, 0.05);
}

/** 做好、放進場景，回傳可以移動的群組 */
function piece(root: THREE.Group, build: (s: Shape, lit: Shape) => void, at: Vec = O): THREE.Group {
  const s = new Shape();
  const lit = new Shape();
  build(s, lit);
  const group = new THREE.Group();
  if (!s.empty) group.add(s.mesh());
  if (!lit.empty) group.add(lit.mesh(glow));
  group.position.set(...at);
  root.add(group);
  return group;
}

// ---------- 貓咪國 ----------

/** 比店還大的貓，趴在店旁邊看 */
function giantCat(s: Shape, color: string, patch: string, sleepy: boolean): void {
  s.ball(2.1, 1.75, 1.5, color, { at: [0, 0, 0] }, 26);
  for (const side of [-1, 1]) {
    s.tube(0.04, 0.75, 1.35, side > 0 ? patch : color, { at: [side * 1.2, 1.05, 0], rot: [0, 0, side * -0.4], scale: [1, 1, 0.5] }, 16).tube(0.03, 0.45, 0.9, '#ffb3c4', { at: [side * 1.22, 1.15, 0.24], rot: [0, 0, side * -0.4], scale: [1, 1, 0.4] }, 14);
    if (sleepy) s.ring(0.3, 0.06, INK, { at: [side * 0.8, 0.12, 1.35], rot: [-0.1, side * 0.5, 0] }, Math.PI);
    else s.ball(0.27, 0.34, 0.12, INK, { at: [side * 0.8, 0.2, 1.36], rot: [-0.1, side * 0.5, 0] }, 16).ball(0.1, 0.12, 0.05, WHITE, { at: [side * 0.8 + 0.1, 0.36, 1.47] }, 10);
    s.ball(0.3, 0.16, 0.08, '#ffb0b8', { at: [side * 1.35, -0.22, 1.12], rot: [0, side * 0.8, 0] }, 12);
    for (const k of [-1, 0, 1]) s.box(1.0, 0.04, 0.04, INK, { at: [side * 1.75, -0.18 - k * 0.2, 1.0], rot: [0, side * 0.5, side * k * 0.15] }, 0);
    // 扒在牆頭的兩隻腳掌
    s.ball(0.55, 0.42, 0.5, WHITE, { at: [side * 1.35, -1.25, 1.75] }, 15);
    for (const x of [-0.22, 0, 0.22]) s.ball(0.13, 0.16, 0.1, '#ffb3c4', { at: [side * 1.35 + x, -1.1 + Math.abs(x) * -0.3, 2.2] }, 9);
  }
  s.ball(0.9, 0.7, 0.3, patch, { at: [0.75, 0.95, 0.85], rot: [-0.7, 0.4, 0] }, 16);
  s.ball(0.5, 0.34, 0.3, WHITE, { at: [0, -0.35, 1.35] }, 15).ball(0.15, 0.1, 0.09, '#ff7a9c', { at: [0, -0.16, 1.62] }, 11);
  for (const side of [-1, 1]) s.ring(0.14, 0.035, INK, { at: [side * 0.14, -0.36, 1.64], rot: [0, 0, Math.PI] }, Math.PI);
}

/** 毛線球：球上一圈一圈的線，還拖著一條 */
function yarn(s: Shape, r: number, color: string, thread: string): void {
  s.ball(r, r, r, color, { at: [0, r, 0] }, 22);
  for (let i = 0; i < 9; i++) s.ring(r * 1.005, r * 0.04, i % 2 ? thread : color, { at: [0, r, 0], rot: [noise(i) * 3, noise(i + 9) * 3, 0] });
}

function cats(layout: Layout, movers: Mover[]): THREE.Group {
  const { width, outer, depth } = layout;
  const root = new THREE.Group();
  const land = piece(root, (s) => {
    s.tube(60, 60, 0.3, '#f0a88c', { at: [width / 2, GROUND - 0.32, 6] }, 48);
    base(s, layout, '#f2a65e');
    // 一排排的貓掌印
    for (let i = 0; i < 26; i++) {
      const [x, z] = i < 13 ? [outer + 1.6 + (i % 2) * 0.9 + noise(i) * 0.4, -4 + i * 1.7] : [-1.6 - (i % 2) * 0.9 - noise(i) * 0.4, -4 + (i - 13) * 1.7];
      s.tube(0.3, 0.3, 0.02, '#ffd2ba', { at: [x!, GROUND - 0.02, z!] }, 14);
      for (const k of [-1.5, -0.5, 0.5, 1.5]) s.tube(0.11, 0.11, 0.02, '#ffd2ba', { at: [x! + k * 0.2, GROUND - 0.02, z! - 0.4 + Math.abs(k) * 0.08] }, 10);
    }
    // 右後面：貓跳台
    const [tx, tz] = [outer + 2.2, -1.6];
    for (const [dx, dz, tall] of [[0, 0, 4.4], [1.5, 0.6, 2.4]] as const) {
      for (let y = 0; y < tall; y += 0.28) s.tube(0.27, 0.27, 0.22, (y / 0.28) % 2 < 1 ? '#d9b07c' : '#c89a62', { at: [tx + dx, GROUND + y, tz + dz] }, 14);
      s.tube(0.95, 0.95, 0.16, '#ff9eb8', { at: [tx + dx, GROUND + tall, tz + dz] }, 20).tube(0.98, 0.98, 0.07, WHITE, { at: [tx + dx, GROUND + tall - 0.05, tz + dz] }, 20);
    }
    s.box(1.5, 1.2, 1.3, '#8fd0c8', { at: [tx + 0.2, GROUND, tz + 1.7] }, 0.12).tube(0.42, 0.42, 0.05, '#3a5a60', { at: [tx - 0.56, GROUND + 0.6, tz + 1.7], rot: [0, 0, HALF] }, 18);
    // 逗貓棒、紙箱和貓草
    for (let i = 0; i < 34; i++) {
      const left = i % 2 === 0;
      const [x, z] = [left ? -1.4 - noise(i) * 3.4 : outer + 1.2 + noise(i) * 4, -3 + noise(i + 50) * 18];
      for (const t of [-0.25, 0, 0.25]) s.tube(0.004, 0.05, 0.55 + noise(i + 7) * 0.3, t ? '#7cc46a' : '#94d67e', { at: [x + t * 0.3, GROUND, z], rot: [0, 0, -t * 1.4] }, 5);
    }
    s.box(1.7, 1.1, 1.4, '#d8a46a', { at: [outer + 2.3, GROUND, depth - 3.2], rot: [0, -0.35, 0] }, 0.03).box(1.5, 0.05, 1.2, '#8a5f38', { at: [outer + 2.3, GROUND + 1.08, depth - 3.2], rot: [0, -0.35, 0] }, 0);
    for (const [dx, rot] of [[-0.98, 0.7], [0.98, -0.7]] as const) s.box(0.7, 0.05, 1.35, '#e2b47c', { at: [outer + 2.3 + dx, GROUND + 1.18, depth - 3.2 - dx * -0.36], rot: [0, -0.35, rot] }, 0);
    // 左邊的魚骨樹
    for (const z of [-1.2, 9.4]) {
      s.tube(0.12, 0.16, 3.2, '#fff6e8', { at: [-3, GROUND, z] }, 9);
      for (let k = 0; k < 4; k++) s.box(1.8 - k * 0.32, 0.16, 0.16, '#fff6e8', { at: [-3, GROUND + 0.9 + k * 0.55, z] }, 0.07);
      s.ball(0.55, 0.5, 0.34, '#fff6e8', { at: [-3, GROUND + 3.5, z] }, 14).ball(0.11, 0.11, 0.06, INK, { at: [-2.86, GROUND + 3.55, z + 0.3] }, 8);
    }
  });
  land.children.forEach((c) => (c.castShadow = false));
  const left = piece(root, (s) => giantCat(s, '#fff3df', '#f0a04a', false), [outer + 3.3, 1.2, 3.6]);
  const right = piece(root, (s) => giantCat(s, '#8f98ad', '#6c7488', true), [-3, 1.6, 2.6]);
  left.scale.setScalar(0.92);
  left.rotation.y = -0.45;
  right.scale.setScalar(0.8);
  right.rotation.y = 0.5;
  movers.push((t) => {
    left.position.y = 1.25 + Math.sin(t * 0.8) * 0.14;
    left.rotation.z = Math.sin(t * 0.55) * 0.07;
    right.position.y = 1.6 + Math.sin(t * 0.6 + 2) * 0.1;
    right.rotation.z = Math.sin(t * 0.4 + 1) * 0.06;
  });
  // 房子大的毛線球，慢慢滾來滾去
  const ball = piece(root, (s) => yarn(s, 1.7, '#ff7f9f', '#ffb0c4'), [outer + 3.6, GROUND, 8]);
  const small = piece(root, (s) => yarn(s, 0.85, '#6cc8e0', '#a8e4f0'), [-2.7, GROUND, 6]);
  movers.push((t) => {
    ball.position.z = 8.4 + Math.sin(t * 0.35) * 0.9;
    ball.rotation.y = t * 0.12;
    small.position.z = 5.8 + Math.sin(t * 0.5 + 1) * 0.7;
  });
  return root;
}

// ---------- 海底 ----------

function fish(s: Shape, color: string, fin: string, tall: number): void {
  s.ball(0.34, 0.2 * tall, 0.1, color, {}, 13);
  plate(s, [[-0.28, 0], [-0.55, 0.2], [-0.48, 0], [-0.55, -0.2]], 0.05, fin, [0, 0, -0.025]);
  s.ball(0.1, 0.09, 0.03, fin, { at: [-0.02, 0.19 * tall, 0], rot: [0, 0, 0.5] }, 8);
  for (const side of [-1, 1]) s.ball(0.034, 0.038, 0.02, INK, { at: [0.2, 0.04, side * 0.075] }, 7);
}

function whale(s: Shape): void {
  s.ball(2.6, 1.35, 1.4, '#5f8fd0', {}, 26).ball(2.2, 1.0, 1.2, '#dcebff', { at: [0.25, -0.5, 0] }, 22);
  for (let i = 0; i < 6; i++) s.ball(0.42 - i * 0.045, 0.36 - i * 0.045, 0.42 - i * 0.05, '#5f8fd0', { at: [-2.3 - i * 0.28, 0.1 + i * 0.14, 0] }, 12);
  for (const side of [-1, 1]) {
    s.ball(0.75, 0.13, 0.34, '#5f8fd0', { at: [-4.0, 0.95, side * 0.55], rot: [0, side * 0.75, 0.25] }, 13);
    s.ball(0.85, 0.12, 0.38, '#4c7cbc', { at: [0.55, -0.7, side * 1.35], rot: [side * 0.5, side * 0.6, -0.4] }, 13);
    s.ball(0.12, 0.15, 0.07, INK, { at: [1.75, 0.0, side * 1.02] }, 10).ball(0.045, 0.05, 0.03, WHITE, { at: [1.8, 0.05, side * 1.08] }, 7);
    s.ball(0.24, 0.13, 0.06, '#ffb0b8', { at: [1.55, -0.32, side * 1.1] }, 10);
  }
}

function sea(layout: Layout, movers: Mover[]): THREE.Group {
  const { width, outer, depth } = layout;
  const root = new THREE.Group();
  piece(root, (s, lit) => {
    s.tube(60, 60, 0.3, '#5fa9dc', { at: [width / 2, GROUND - 0.32, 6] }, 48);
    base(s, layout, '#3f7fc0');
    for (let i = 0; i < 22; i++) {
      const x = i % 2 ? outer + 1.4 + noise(i) * 5 : -1.5 - noise(i) * 4;
      s.ball(0.6 + noise(i + 3) * 0.9, 0.16, 0.5 + noise(i + 5) * 0.5, i % 3 ? '#7cc0ea' : '#8fd0f0', { at: [x, GROUND - 0.02, -4 + noise(i + 20) * 20] }, 12);
    }
    // 珊瑚：樹枝狀、腦紋狀、扇子狀三種
    const branch = (x: number, z: number, size: number, color: string): void => {
      for (const [tilt, turn, tall] of [[0, 0, 1.3], [0.6, 0.4, 1], [-0.6, 1.2, 1.1], [0.45, 2.4, 0.85], [-0.4, 2.9, 0.8]] as const) {
        const [a, b] = [Math.sin(tilt) * Math.cos(turn), Math.sin(tilt) * Math.sin(turn)];
        s.tube(0.07 * size, 0.13 * size, tall * size, color, { at: [x, GROUND, z], rot: [b, 0, -a] }, 8).ball(0.1 * size, 0.1 * size, 0.1 * size, color, { at: [x + a * tall * size, GROUND + Math.cos(tilt) * tall * size, z + b * tall * size] }, 9);
      }
    };
    const brain = (x: number, z: number, r: number, color: string, line: string): void => {
      s.ball(r, r * 0.75, r, color, { at: [x, GROUND + r * 0.4, z] }, 18);
      for (let i = 0; i < 5; i++) s.ring(r * 0.99, r * 0.05, line, { at: [x, GROUND + r * 0.4, z], rot: [0, i * 0.63, 0], scale: [1, 0.76, 1] }, Math.PI);
    };
    const fan = (x: number, z: number, size: number, color: string): void => {
      for (let i = -4; i <= 4; i++) s.ball(0.05 * size, 0.62 * size, 0.04 * size, color, { at: [x + Math.sin(i * 0.26) * 0.62 * size, GROUND + Math.cos(i * 0.26) * 0.62 * size, z], rot: [0, 0, i * -0.26] }, 8);
      for (const r of [0.55, 0.85, 1.12]) s.ring(r * size, 0.03 * size, color, { at: [x, GROUND, z], rot: [0, 0, HALF - 1.05] }, 2.1);
    };
    branch(outer + 1.7, 1.2, 1.5, '#ff7f8f');
    branch(-2.2, 9.8, 1.3, '#ff9a5a');
    branch(outer + 3.8, 9.2, 1.7, '#ffb14a');
    branch(width * 0.88, -2.3, 2.9, '#ff7f8f');
    brain(outer + 2.9, 4.4, 0.95, '#b98cf0', '#9468d8');
    brain(-2.7, 4.6, 0.85, '#5ed0b8', '#38a890');
    fan(outer + 2.1, 7.2, 1.5, '#ff6fae');
    fan(-2.5, 1.4, 1.5, '#ffd24a');
    fan(width * 0.12, -2.2, 3.4, '#b06fe8');
    // 打開的大貝殼，裡面一顆珍珠
    const [cx, cz] = [outer + 1.9, depth - 1.6];
    for (const [y, tilt] of [[0.22, 0], [0.62, -0.95]] as const) for (let i = -3; i <= 3; i++) s.ball(0.17, 0.13, 0.72, i % 2 ? '#ffd3e2' : '#ffb7d0', { at: [cx + i * 0.21, GROUND + y, cz - (tilt ? 0.45 : 0)], rot: [tilt, i * 0.16, 0] }, 9);
    lit.ball(0.25, 0.25, 0.25, '#fff6fb', { at: [cx, GROUND + 0.55, cz + 0.08] }, 16);
    // 沉在旁邊的錨和海星
    s.tube(0.09, 0.09, 1.9, '#6f7a96', { at: [-1.9, GROUND, 7.3], rot: [0, 0, 0.45] }, 9).ring(0.6, 0.09, '#6f7a96', { at: [-1.9, GROUND + 0.62, 7.3], rot: [0, 0, Math.PI + 0.45] }, Math.PI).ring(0.2, 0.05, '#6f7a96', { at: [-2.8, GROUND + 1.86, 7.3] });
    for (const [x, z, color] of [[outer + 1.1, 6.1, '#ff8a4a'], [-1.2, 3.2, '#ffcf4a'], [outer + 1.3, 9.6, '#ff6f8f']] as const) star(s, [x, GROUND + 0.06, z], 0.4, color, [-HALF, 0, noise(x) * 2]);
  });
  // 海草：每一叢一起搖
  for (let i = 0; i < 9; i++) {
    const back = i > 5;
    const at: Vec = back ? [width * (0.32 + (i - 6) * 0.19), GROUND, -1.5] : [i % 2 ? outer + 1.1 + noise(i) * 3.4 : -1.3 - noise(i) * 2.6, GROUND, -0.5 + i * 2.1];
    const tall = back ? 4.6 : 1.9 + noise(i + 4) * 1.3;
    const weed = piece(root, (s) => {
      for (const [dx, k, color] of [[-0.3, 0.8, '#3fae6a'], [0, 1, '#62c97a'], [0.3, 0.7, '#2f9560']] as const) {
        const n = Math.ceil(tall * k * 3);
        for (let j = 0; j < n; j++) s.ball(0.13 * (1 - (j / n) * 0.55), 0.24, 0.05, color, { at: [dx + Math.sin(j * 0.8 + dx * 9) * 0.11, 0.2 + j * 0.33, 0], rot: [0, 0.3, Math.cos(j * 0.8 + dx * 9) * -0.3] }, 8);
      }
    }, at);
    movers.push((t) => {
      weed.rotation.z = Math.sin(t * 0.9 + i) * 0.13;
      weed.rotation.x = Math.sin(t * 0.7 + i * 2) * 0.06;
    });
  }
  // 魚群繞著店游，都在店的外圍
  const schools = [['#ffb13a', '#ff8432', 1], ['#5ec4ff', '#3a8fe0', 1.6], ['#ff8fc0', '#e8609a', 0.9], ['#a7e06a', '#74b83a', 1.3]] as const;
  schools.forEach(([color, fin, tall], n) => {
    const members = Array.from({ length: 5 }, () => piece(root, (s) => fish(s, color, fin, tall)));
    movers.push((t) => members.forEach((m, i) => {
      const a = t * (0.13 + n * 0.02) * (n % 2 ? -1 : 1) + n * 1.6 + i * 0.075;
      const [rx, rz] = [outer / 2 + 2.4 + n * 0.7 + (i % 2) * 0.6, depth / 2 + 2.6 + n * 0.5];
      m.position.set(outer / 2 + Math.cos(a) * rx, 1.5 + n * 0.75 + Math.sin(t * 1.4 + i * 1.7) * 0.16 + (i % 3) * 0.3, depth / 2 + Math.sin(a) * rz);
      m.rotation.y = -a - (n % 2 ? -HALF : HALF) + Math.sin(t * 5 + i) * 0.12;
    }));
  });
  // 鯨魚從店的右邊慢慢游過去
  const big = piece(root, whale);
  big.scale.setScalar(0.62);
  big.rotation.y = -HALF - 0.12;
  movers.push((t) => {
    const k = (t * 0.03 + 0.3) % 1;
    big.position.set(outer + 3.6, 2.3 + Math.sin(t * 0.5) * 0.25, -10 + k * (depth + 22));
    big.rotation.z = Math.sin(t * 0.5 + 1) * 0.06;
  });
  // 泡泡
  const count = 130;
  const data = new Float32Array(count * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data, 3));
  const bubbles = new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.24, color: '#e4fbff', map: dotTexture(), transparent: true, opacity: 0.75, depthWrite: false }));
  bubbles.frustumCulled = false;
  root.add(bubbles);
  movers.push((t) => {
    for (let i = 0; i < count; i++) {
      const up = (noise(i) * 7 + t * (0.35 + noise(i + 200) * 0.4)) % 7;
      data.set([-3 + noise(i + 400) * (outer + 6) + Math.sin(t + i) * 0.12, up - 0.2, -2.5 + noise(i + 600) * (depth + 5)], i * 3);
    }
    geometry.attributes.position!.needsUpdate = true;
  });
  return root;
}

// ---------- 巨人的書桌 ----------

/** 躺著或站著的大鉛筆，尖端朝上 */
function pencil(s: Shape, r: number, tall: number, color: string, dark: string): void {
  s.tube(r, r, tall, color, {}, 6);
  for (let i = 0; i < 6; i += 2) s.box(r * 0.95, tall, 0.03, dark, { at: [Math.sin(i * 1.047 + 0.52) * r * 0.87, 0, Math.cos(i * 1.047 + 0.52) * r * 0.87], rot: [0, i * 1.047 + 0.52, 0] }, 0);
  s.tube(0.09, r, r * 2, '#f2d3a4', { at: [0, tall, 0] }, 12).tube(0.004, 0.1, r * 0.42, '#3a3540', { at: [0, tall + r * 1.98, 0] }, 10);
  s.tube(r * 1.06, r * 1.06, r * 0.8, '#c3cbe0', { at: [0, -r * 0.8, 0] }, 16).ball(r * 0.98, r * 0.7, r * 0.98, '#ff8fab', { at: [0, -r * 0.8, 0] }, 14);
}

function desk(layout: Layout, movers: Mover[]): THREE.Group {
  const { width, outer, depth } = layout;
  const root = new THREE.Group();
  piece(root, (s, lit) => {
    // 桌面的木板
    for (let i = -4; i < 9; i++) s.box(5.9, 0.3, 90, i % 2 ? '#8a5638' : '#94603e', { at: [i * 6, GROUND - 0.32, 4] }, 0.02);
    // 店擺在一本筆記本上
    s.box(outer + 1.6, 0.34, depth + 1.4, '#5a8ad8', { at: [outer / 2, GROUND - 0.02, depth / 2] }, 0.06).box(outer + 1.2, 0.2, depth + 1.2, '#fff8ea', { at: [outer / 2 + 0.1, GROUND + 0.12, depth / 2 + 0.05] }, 0.02);
    // 後面一疊比店還高的書
    let y = GROUND;
    for (const [i, [color, h, w]] of ([['#d8483f', 1.3, 11], ['#3f8f7a', 1.1, 10], ['#e8a93a', 1.4, 10.4], ['#6a5acd', 1, 9]] as const).entries()) {
      s.box(w, h, 4, color, { at: [width * 0.3 + (i % 2) * 0.5, y, -4.4], rot: [0, (i % 2 ? 1 : -1) * 0.05, 0] }, 0.12).box(w - 0.3, h - 0.34, 4.1, '#fff6e0', { at: [width * 0.3 + (i % 2) * 0.5 + 0.2, y + 0.17, -4.4], rot: [0, (i % 2 ? 1 : -1) * 0.05, 0] }, 0);
      y += h;
    }
    // 冒煙的大馬克杯
    const [mx, mz] = [outer + 3.4, -1.9];
    lathe(s, [[1.9, 0], [2.05, 0.3], [2.05, 4.4], [1.85, 4.5], [1.8, 3.9]], '#ff9a8a', 1, [mx, GROUND, mz]).tube(1.85, 1.85, 0.05, '#6b3f2a', { at: [mx, GROUND + 3.95, mz] }, 28).ring(1.15, 0.28, '#ff9a8a', { at: [mx + 2.4, GROUND + 2.3, mz] });
    s.ball(0.55, 0.5, 0.05, WHITE, { at: [mx, GROUND + 2.5, mz + 2.03] }, 16);
    // 右邊：橡皮擦、餅乾、釘書針和迴紋針
    s.box(1.9, 0.95, 3.0, '#4a86d8', { at: [outer + 2.7, GROUND, 3], rot: [0, 0.3, 0] }, 0.1).box(1.92, 0.97, 1.2, '#fff6f0', { at: [outer + 3.08, GROUND, 4.1], rot: [0, 0.3, 0] }, 0.12);
    s.tube(1.5, 1.6, 0.5, '#d99a55', { at: [outer + 3.0, GROUND, 8.6] }, 24).ball(1.55, 0.3, 1.55, '#d99a55', { at: [outer + 3.0, GROUND + 0.5, 8.6] }, 22);
    for (let i = 0; i < 9; i++) s.ball(0.2, 0.13, 0.2, '#5a3322', { at: [outer + 3.0 + Math.sin(i * 2.4) * 0.38 * Math.sqrt(i), GROUND + 0.8 - i * 0.022, 8.6 + Math.cos(i * 2.4) * 0.38 * Math.sqrt(i)] }, 10);
    // 左邊：積木、彈珠、圖釘
    for (const [x, z, h, color, rot] of [[-2.3, 2.2, 0, '#ff6b6b', 0.2], [-2.1, 2.4, 1.3, '#ffd23f', -0.3], [-2.6, 4.4, 0, '#5ed07a', 0.5]] as const) {
      s.box(1.3, 1.3, 1.3, color, { at: [x, GROUND + h, z], rot: [0, rot, 0] }, 0.12).box(0.9, 0.9, 1.34, '#fff6e0', { at: [x, GROUND + h + 0.2, z], rot: [0, rot, 0] }, 0.06);
      star(s, [x + Math.sin(rot) * 0.67, GROUND + h + 0.65, z + Math.cos(rot) * 0.67], 0.32, color, [0, rot, 0]);
    }
    for (const [x, z, color] of [[-1.7, 7.2, '#e8304a'], [outer + 1.5, 5.7, '#3fb58a']] as const) s.tube(0.36, 0.5, 0.16, color, { at: [x, GROUND + 0.5, z] }, 16).tube(0.24, 0.24, 0.5, color, { at: [x, GROUND + 0.62, z] }, 14).tube(0.42, 0.3, 0.16, color, { at: [x, GROUND + 1.08, z] }, 16).tube(0.03, 0.004, 0.5, '#c3cbe0', { at: [x, GROUND, z] }, 6);
    lit.ball(0.55, 0.55, 0.55, '#8fd8ff', { at: [-2.4, GROUND + 0.55, 9.4] }, 18);
    // 便利貼
    s.box(2.2, 0.05, 2.2, '#fff27a', { at: [outer + 1.9, GROUND, depth + 1], rot: [0.04, 0.2, 0] }, 0);
    for (const z of [-0.5, 0, 0.5]) s.box(1.4, 0.02, 0.09, '#c9a83a', { at: [outer + 1.9, GROUND + 0.05, depth + 1 + z], rot: [0.04, 0.2, 0] }, 0);
  });
  piece(root, (s) => pencil(s, 0.55, 6.4, '#ffc53d', '#f0a326'), [-3.9, GROUND + 0.4, 0.4]).rotation.set(0.05, 0.3, -0.12);
  piece(root, (s) => pencil(s, 0.42, 5, '#5ac08a', '#3f9e6c'), [outer + 2.4, GROUND + 0.42, 16.4]).rotation.set(-HALF, 0, -0.12);
  // 馬克杯的熱氣
  const steam = Array.from({ length: 5 }, (_, i) => piece(root, (_s, lit) => lit.ball(0.5, 0.42, 0.4, '#f4ecff', {}, 12), [outer + 3.4, 4, -1.9 + i * 0.01]));
  movers.push((t) => steam.forEach((puff, i) => {
    const k = (t * 0.16 + i / 5) % 1;
    puff.position.set(outer + 3.4 + Math.sin(k * 7 + i) * 0.5, 4 + k * 3.2, -1.9);
    puff.scale.setScalar(Math.sin(k * Math.PI) * (0.7 + k * 0.5) + 0.001);
  }));
  // 會自己上發條轉的陀螺
  const top = piece(root, (s) => {
    lathe(s, [[0.001, 0], [0.12, 0.2], [0.75, 0.75], [0.7, 0.92], [0.12, 1.02], [0.09, 1.5], [0.001, 1.52]], '#ff7ab8', 1, O);
    around(8, (a, i) => s.ball(0.15, 0.04, 0.15, i % 2 ? '#ffd23f' : '#5ecbff', { at: [Math.sin(a) * 0.5, 0.94, Math.cos(a) * 0.5] }, 9));
    s.ring(0.75, 0.04, '#ffd23f', { at: [0, 0.76, 0], rot: FLAT });
  }, [outer + 3.5, GROUND, 6]);
  movers.push((t) => {
    top.rotation.set(Math.sin(t * 2) * 0.12, t * 7, Math.cos(t * 2) * 0.12);
    top.position.x = outer + 3.6 + Math.sin(t * 0.5) * 0.35;
  });
  return root;
}

const WORLDS: Record<DreamId, { build(layout: Layout, movers: Mover[]): THREE.Group; sky: string; sun: string; light: string; power: readonly [number, number] }> = {
  cats: { build: cats, sky: '#ffc2cf', sun: '#ffe2c0', light: '#ffd8ea', power: [1.75, 0.7] },
  sea: { build: sea, sky: '#1f8fc4', sun: '#b4e4ff', light: '#7cc4ff', power: [1.75, 1] },
  desk: { build: desk, sky: '#4a3a78', sun: '#ffd08c', light: '#b8a0ff', power: [1.7, 0.75] },
};

export function buildDreamland(id: DreamId, layout: Layout): Dreamland {
  const { build, ...colors } = WORLDS[id];
  const movers: Mover[] = [];
  const root = build(layout, movers);
  return { root, ...colors, update: (time) => movers.forEach((move) => move(time)) };
}
