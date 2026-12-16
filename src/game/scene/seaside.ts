// 地點：海邊。店開在沙灘的木棧板上，後面是海。
import * as THREE from 'three';
import type { Layout } from '../layout.ts';
import type { Place, Theme } from './place.ts';
import { Shape, solid, type Draw } from './shape.ts';

const GROUND = -0.36;
/** 海岸線的位置，往後都是海 */
const SHORE = -6.4;
const PLANK = ['#e9c08a', '#dfb177', '#f0cb9a'];
const BRIGHT = ['#ff6b6b', '#ffd23f', '#2bb7c9', '#ffffff'];

const THEME: Theme = {
  wall: '#fff3d6',
  side: '#8fe0f2',
  panel: '#d5f1f7',
  trim: '#2f6f9f',
  backdrop: ['#39b7cf', '#6fd0e0'],
  drinkBar: ['#2f9fd0', '#a5def2'],
  dessertBar: ['#ff8a6b', '#ffd0bf'],
  floor: [[44, 70, 90], [190, 42, 68]],
  rugs: ['#cdeff5', '#ffe9b8'],
  sofas: [
    { cushion: '#ff7d6b', pillow: '#ffffff' },
    { cushion: '#2f8fd0', pillow: '#ffd23f' },
    { cushion: '#ffc23d', pillow: '#2bb7c9' },
    { cushion: '#2dbfae', pillow: '#ff8a8a' },
  ],
  oven: false,
  decorate(s, { width }) {
    surfCorner(s);
    beachChair(s, width - 0.8, 4.85);
  },
};

export function buildSeaside(layout: Layout): Place {
  const root = new THREE.Group();
  const s = new Shape();
  const lamps = new Shape();
  ground(s, layout);
  beach(s, lamps, layout);
  const still = s.mesh();
  still.castShadow = false;

  const lampMaterial = new THREE.MeshStandardMaterial({ color: '#fff3cf', emissive: '#ffd27a', emissiveIntensity: 0.2 });
  const foam = new THREE.Mesh(foamLine().geometry(), solid);
  root.add(still, foam, new THREE.Mesh(lamps.geometry(), lampMaterial));

  const boats = [
    { x: 2, z: -13, color: '#ff6b6b', speed: 0.25 },
    { x: 13, z: -17, color: '#ffd23f', speed: -0.2 },
    { x: 24, z: -12, color: '#2f8fd0', speed: 0.18 },
  ].map(({ color, ...route }) => {
    const mesh = new THREE.Mesh(boat(color).geometry(), solid);
    root.add(mesh);
    return { mesh, ...route };
  });
  const gullGeometry = gull().geometry();
  const gulls = [0, 2.1, 4.2].map((phase) => {
    const mesh = new THREE.Mesh(gullGeometry, solid);
    root.add(mesh);
    return { mesh, phase };
  });

  return {
    root,
    day: '#8fe0ff',
    night: '#1d2a55',
    theme: THEME,
    window: seaWindow,
    update(time, night) {
      lampMaterial.emissiveIntensity = night ? 2.4 : 0.2;
      foam.position.z = Math.sin(time * 0.7) * 0.28;
      boats.forEach(({ mesh, x, z, speed }, i) => {
        mesh.position.set(x + Math.sin(time * speed * 0.4) * 5, GROUND - 0.1 + Math.sin(time * 1.3 + i) * 0.06, z);
        mesh.rotation.set(0, 0.3, Math.sin(time * 1.1 + i * 2) * 0.05);
      });
      for (const { mesh, phase } of gulls) {
        const a = time * 0.35 + phase;
        mesh.position.set(8 + Math.cos(a) * 9, 2.6 + Math.sin(time + phase) * 0.3, -10 + Math.sin(a) * 2.5);
        mesh.rotation.set(0, -a, Math.sin(time * 5 + phase) * 0.18);
        mesh.visible = !night;
      }
    },
  };
}

// ---------- 沙灘、海和木棧板 ----------

function ground(s: Shape, { width, depth }: Layout): void {
  s.box(110, 0.1, 60, '#f7dfa6', { at: [10, GROUND - 0.16, SHORE + 30] }, 0);
  // 海分三層，越遠越深
  s.box(110, 0.06, 2.2, '#8eeae0', { at: [10, GROUND - 0.15, SHORE - 0.9] }, 0);
  s.box(110, 0.06, 5, '#4fd0e2', { at: [10, GROUND - 0.15, SHORE - 4.5] }, 0);
  s.box(110, 0.06, 40, '#2ba6dc', { at: [10, GROUND - 0.15, SHORE - 27] }, 0);
  for (let i = 0; i < 46; i++) {
    const x = -24 + ((i * 17.3) % 66);
    const z = SHORE - 3 - ((i * 5.7) % 18);
    s.ball(0.9 + (i % 3) * 0.3, 0.02, 0.07, '#c9f5fb', { at: [x, GROUND - 0.08, z] }, 8);
  }
  // 濕沙和沙紋
  s.box(110, 0.03, 1.1, '#e6c88c', { at: [10, GROUND - 0.07, SHORE + 0.5] }, 0);
  for (let i = 0; i < 60; i++) {
    const x = -14 + ((i * 11.9) % 48);
    const z = SHORE + 1.6 + ((i * 7.3) % 20);
    s.ball(0.5 + (i % 4) * 0.15, 0.025, 0.12, i % 2 ? '#fdeabc' : '#eed093', { at: [x, GROUND - 0.05, z], rot: [0, (i % 5) * 0.2, 0] }, 7);
  }
  // 店四周的木棧板
  const [x0, x1, z0, z1] = [-2, width + 1.8, -1.2, depth + 2];
  s.box(x1 - x0, 0.1, z1 - z0, '#b98552', { at: [(x0 + x1) / 2, GROUND - 0.1, (z0 + z1) / 2] }, 0);
  for (let i = 0, z = z0 + 0.22; z < z1; z += 0.44, i++) {
    for (const [a, b] of z > 0 && z < depth ? [[x0, 0], [width, x1]] : [[x0, x1]]) {
      s.box(b! - a!, 0.05, 0.39, PLANK[i % 3]!, { at: [(a! + b!) / 2, GROUND - 0.02, z] }, 0);
    }
  }
  s.box(width + 0.5, 0.34, depth + 0.4, '#f4f9fb', { at: [width / 2, GROUND, depth / 2] }, 0.05);
}

function foamLine(): Shape {
  const s = new Shape();
  for (let i = 0; i < 50; i++) {
    s.ball(0.85, 0.035, 0.24 + (i % 3) * 0.06, '#ffffff', { at: [-24 + i * 1.3, GROUND - 0.06, SHORE + Math.sin(i * 0.9) * 0.22] }, 8);
  }
  return s;
}

// ---------- 沙灘上的東西 ----------

function beach(s: Shape, lamps: Shape, { width, depth }: Layout): void {
  const palms = [
    [-3.4, 0.6, 1], [-4.6, 5.4, 0.9], [width + 3, 0.2, 1], [width + 3.6, 6, 0.95], [1.2, -3.6, 1],
    [12.6, -4, 1.05], [width + 7, -3, 1.1], [-8, -2.5, 1.1], [3.2, depth + 2.6, 0.5],
  ] as const;
  for (const [x, z, k] of palms) palm(s, x, z, k);
  parasol(s, 4.4, -4, '#ff6b6b');
  parasol(s, 8.8, -4.3, '#2f9fd0');
  parasol(s, 16.2, -4.2, '#ffc23d');
  parasol(s, width + 4.2, 3, '#ff8a6b');
  parasol(s, -6.6, 2.6, '#2dbfae');
  hut(s, -8.6, 7.4, '#ff8a6b', Math.PI / 2);
  hut(s, -8.8, 3.4, '#ffd23f', Math.PI / 2);
  hut(s, -9, -0.4, '#39b7cf', Math.PI / 2);
  hut(s, width + 8.2, -0.6, '#ff8fa8', 0);
  hut(s, width + 11.2, -0.8, '#39b7cf', 0);
  lighthouse(s, lamps, width + 9, -12);

  // 冰淇淋攤車
  const cart = new Shape()
    .box(1.5, 0.75, 0.8, '#ffffff', { at: [0, 0.3, 0] }, 0.06)
    .box(1.52, 0.2, 0.82, '#ff8fa8', { at: [0, 0.6, 0] }, 0.04)
    .box(1.6, 0.07, 0.9, '#ffd23f', { at: [0, 1.05, 0] }, 0.03);
  for (const x of [-0.45, 0.45]) cart.tube(0.24, 0.24, 0.08, '#2f6f9f', { at: [x, 0.24, 0.42], rot: [Math.PI / 2, 0, 0] }, 14);
  for (const x of [-0.7, 0.7]) cart.tube(0.025, 0.025, 1, '#2f6f9f', { at: [x, 1.1, 0] }, 6);
  for (let i = 0; i < 6; i++) cart.box(0.29, 0.06, 1.15, i % 2 ? '#ffffff' : '#ff6b6b', { at: [-0.72 + i * 0.29, 2.08, 0] }, 0.02);
  for (const [x, color] of [[-0.35, '#ffb8d0'], [0, '#fff3c9'], [0.35, '#a8ecd6']] as const) {
    cart.tube(0.1, 0.02, 0.24, '#e0984f', { at: [x, 1.12, 0.1] }, 10).ball(0.13, 0.13, 0.13, color, { at: [x, 1.42, 0.1] }, 10);
  }
  s.put(cart, { at: [width + 2.6, GROUND, 3.2], rot: [0, -0.5, 0] });

  // 沙堡、海灘球、海星
  for (const [x, z] of [[6.6, -3.2], [-3.8, 8.6]] as const) {
    s.box(0.8, 0.3, 0.8, '#eac27c', { at: [x, GROUND - 0.06, z] }, 0.04);
    for (const dx of [-0.35, 0.35]) {
      for (const dz of [-0.35, 0.35]) {
        s.tube(0.13, 0.16, 0.5, '#f0cd8a', { at: [x + dx, GROUND - 0.06, z + dz] }, 10);
        s.tube(0, 0.17, 0.2, '#ff6b6b', { at: [x + dx, GROUND + 0.44, z + dz] }, 10);
      }
    }
  }
  ball(s, 10.8, GROUND + 0.2, -3.2, 0.28);
  for (const [x, z] of [[-3, 3.2], [width + 2.4, 5], [14.6, -3.4]] as const) {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      s.ball(0.16, 0.04, 0.06, '#ff8a5c', { at: [x + Math.cos(a) * 0.13, GROUND - 0.02, z + Math.sin(a) * 0.13], rot: [0, -a, 0] }, 7);
    }
  }

  // 棧板邊的燈
  const right = width + 1.6;
  const posts = [[-1.8, 2.4], [-1.8, depth + 1.8], [right, -1], [right, 2.6], [right, depth + 1.8], [8, depth + 1.8], [3.6, -1.6], [9.2, -1.6], [14.4, -1.6]] as const;
  for (const [x, z] of posts) {
    s.tube(0.07, 0.09, 1.15, '#8a5a3b', { at: [x, GROUND, z] }, 8).tube(0.1, 0.12, 0.08, '#2f6f9f', { at: [x, GROUND + 1.12, z] }, 8);
    lamps.ball(0.13, 0.15, 0.13, '#ffffff', { at: [x, GROUND + 1.32, z] }, 10);
  }
  // 店前的露天座位
  for (const [x, color] of [[0.2, '#2f9fd0'], [6.9, '#ff8a6b']] as const) {
    const z = depth + 1.2;
    s.tube(0.42, 0.42, 0.05, '#ffffff', { at: [x, GROUND + 0.62, z] });
    for (const dx of [-0.75, 0.75]) {
      s.tube(0.2, 0.2, 0.06, color, { at: [x + dx, GROUND + 0.38, z] }, 12).tube(0.03, 0.1, 0.38, '#ffffff', { at: [x + dx, GROUND, z] }, 8);
    }
    canopy(s, x, z, color);
  }
}

function palm(s: Shape, x: number, z: number, k: number): void {
  const lean = Math.sin(x * 3.1) * 0.5;
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    s.tube((0.13 - t * 0.04) * k, (0.17 - t * 0.04) * k, 0.46 * k, i % 2 ? '#b07a48' : '#c08a56', {
      at: [x + lean * t * t * k, GROUND + i * 0.42 * k, z],
      rot: [0, 0, -lean * t * 0.35],
    }, 9);
  }
  const [tx, ty] = [x + lean * k, GROUND + 2.95 * k];
  for (let i = 0; i < 8; i++) {
    const color = i % 2 ? '#2fb560' : '#4fd07a';
    const leaf = new Shape()
      .ball(0.62, 0.05, 0.2, color, { at: [0.5, 0.06, 0], rot: [0, 0, -0.15] }, 9)
      .ball(0.42, 0.045, 0.15, color, { at: [1.15, -0.2, 0], rot: [0, 0, -0.7] }, 9);
    s.put(leaf, { at: [tx, ty, z], rot: [0, (i / 8) * Math.PI * 2 + x, 0], scale: [k, k, k] });
  }
  for (let i = 0; i < 3; i++) {
    s.ball(0.13 * k, 0.14 * k, 0.13 * k, '#8a5a3b', { at: [tx + Math.cos(i * 2.1) * 0.16 * k, ty - 0.1, z + Math.sin(i * 2.1) * 0.16 * k] }, 8);
  }
}

function canopy(s: Shape, x: number, z: number, color: string): void {
  s.tube(0.04, 0.04, 1.75, '#f2e3c6', { at: [x, GROUND, z] }, 8);
  for (let i = 0; i < 8; i++) {
    const slice = new THREE.SphereGeometry(1.02, 6, 5, (i / 8) * Math.PI * 2, Math.PI / 4, 0, 1.15);
    s.add(slice, i % 2 ? '#ffffff' : color, { at: [x, GROUND + 1.32, z], scale: [1, 0.55, 1] });
  }
}

/** 沙灘傘和躺椅 */
function parasol(s: Shape, x: number, z: number, color: string): void {
  canopy(s, x, z, color);
  for (const dx of [-0.75, 0.75]) {
    s.box(0.6, 0.06, 1.3, '#ffffff', { at: [x + dx, GROUND + 0.22, z + 0.35] }, 0.02);
    s.box(0.56, 0.07, 1.1, color, { at: [x + dx, GROUND + 0.24, z + 0.42] }, 0.02);
    s.box(0.6, 0.07, 0.7, color, { at: [x + dx, GROUND + 0.3, z - 0.45], rot: [0.7, 0, 0] }, 0.02);
    for (const dz of [-0.2, 0.85]) s.box(0.5, 0.24, 0.06, '#d9a066', { at: [x + dx, GROUND, z + dz] }, 0.01);
  }
}

function hut(s: Shape, x: number, z: number, color: string, turn: number): void {
  const h = new Shape().box(2.6, 0.2, 2.4, '#b98552', {}, 0.02);
  for (let i = 0; i < 7; i++) h.box(0.35, 2, 2, i % 2 ? '#ffffff' : color, { at: [-1.05 + i * 0.35, 0.2, 0] }, 0);
  for (const side of [-1, 1]) h.box(1.75, 0.12, 2.5, '#2f6f9f', { at: [side * 0.68, 2.45, 0], rot: [0, 0, -side * 0.65] }, 0.02);
  h.box(0.8, 1.5, 0.08, '#2f6f9f', { at: [0, 0.2, 1.02] }, 0.02).ball(0.05, 0.05, 0.05, '#ffd23f', { at: [0.28, 0.95, 1.08] }, 8);
  h.ring(0.26, 0.08, '#ff6b6b', { at: [0, 2.05, 1.1] });
  s.put(h, { at: [x, GROUND, z], rot: [0, turn, 0] });
}

function lighthouse(s: Shape, lamps: Shape, x: number, z: number): void {
  s.ball(3, 0.7, 2.2, '#b9a58c', { at: [x, GROUND, z] }, 12).ball(1.6, 0.6, 1.4, '#a08d76', { at: [x - 2, GROUND, z + 0.8] }, 10);
  for (let i = 0; i < 5; i++) {
    s.tube(0.95 - i * 0.1, 1.05 - i * 0.1, 1.05, i % 2 ? '#ffffff' : '#ff5c5c', { at: [x, GROUND + 0.5 + i * 1.05, z] }, 18);
  }
  s.tube(0.85, 0.85, 0.14, '#2f6f9f', { at: [x, GROUND + 5.75, z] }, 18).tube(0.05, 0.75, 0.6, '#ff5c5c', { at: [x, GROUND + 6.6, z] }, 18);
  lamps.tube(0.45, 0.45, 0.72, '#ffffff', { at: [x, GROUND + 5.89, z] }, 14);
}

function boat(color: string): Shape {
  return new Shape()
    .ball(1.2, 0.42, 0.45, color, { at: [0, 0.1, 0] }, 12)
    .box(1.9, 0.08, 0.7, '#fff3dc', { at: [0, 0.3, 0] }, 0.03)
    .tube(0.04, 0.05, 2.3, '#8a5a3b', { at: [0, 0.3, 0] }, 7)
    .tube(0, 1, 1.9, '#ffffff', { at: [0.1, 0.6, 0], scale: [0.85, 1, 0.06] }, 4)
    .box(0.4, 0.2, 0.03, '#ffd23f', { at: [0.2, 2.45, 0] }, 0.01);
}

function gull(): Shape {
  return new Shape()
    .ball(0.1, 0.09, 0.24, '#ffffff', {}, 8)
    .ball(0.42, 0.02, 0.1, '#ffffff', { at: [0.38, 0.1, 0], rot: [0, 0, 0.35] }, 8)
    .ball(0.42, 0.02, 0.1, '#ffffff', { at: [-0.38, 0.1, 0], rot: [0, 0, -0.35] }, 8)
    .tube(0, 0.03, 0.1, '#ffb52e', { at: [0, 0, 0.22], rot: [Math.PI / 2, 0, 0] }, 6);
}

/** 彩色海灘球 */
function ball(s: Shape, x: number, y: number, z: number, r: number): void {
  for (let i = 0; i < 6; i++) {
    s.add(new THREE.SphereGeometry(r, 5, 10, (i / 6) * Math.PI * 2, Math.PI / 3), BRIGHT[i % 4]!, { at: [x, y, z], rot: [0.5, 0, 0.4] });
  }
}

// ---------- 店內擺設 ----------

/** 左後方角落：衝浪板架和冰桶 */
function surfCorner(s: Shape): void {
  s.box(1.5, 0.08, 1.3, '#e9c08a', { at: [0.85, 0, 1.3] }, 0.03);
  [['#ff7d6b', '#ffffff'], ['#ffd23f', '#2f8fd0'], ['#2dbfae', '#ffffff']].forEach(([color, stripe], i) => {
    const board = new Shape()
      .ball(0.23, 1.15, 0.06, color!, { at: [0, 1.15, 0] }, 16)
      .ball(0.06, 1.0, 0.065, stripe!, { at: [0, 1.15, 0.01] }, 10);
    s.put(board, { at: [0.38 + i * 0.46, 0.06, 0.75 + i * 0.12], rot: [-0.12, 0.12, 0] });
  });
  s.box(0.75, 0.42, 0.5, '#2f8fd0', { at: [0.7, 0.08, 1.75] }, 0.06).box(0.8, 0.13, 0.55, '#ffffff', { at: [0.7, 0.48, 1.75] }, 0.05);
  ball(s, 1.35, 0.3, 1.85, 0.24);
  // 側牆上的救生圈
  for (let i = 0; i < 8; i++) {
    s.ring(0.34, 0.1, i % 2 ? '#ffffff' : '#ff5c5c', { at: [0.1, 2.2, 1.7], rot: [0, Math.PI / 2, (i / 8) * Math.PI * 2] }, Math.PI / 4);
  }
}

function beachChair(s: Shape, x: number, z: number): void {
  const c = new Shape();
  for (let i = 0; i < 5; i++) {
    const color = i % 2 ? '#ffffff' : '#ff8a6b';
    c.box(0.17, 0.05, 0.75, color, { at: [-0.34 + i * 0.17, 0.32, 0.1], rot: [-0.1, 0, 0] }, 0.015);
    c.box(0.17, 0.05, 0.95, color, { at: [-0.34 + i * 0.17, 0.68, -0.48], rot: [1.05, 0, 0] }, 0.015);
  }
  for (const dx of [-0.45, 0.45]) {
    c.box(0.06, 0.06, 1.2, '#b98552', { at: [dx, 0.5, 0] }, 0.02);
    for (const dz of [0.45, -0.4]) c.box(0.06, 0.5, 0.06, '#b98552', { at: [dx, 0, dz] }, 0.02);
  }
  s.put(c, { at: [x, 0, z], rot: [0, -0.35, 0] });
  ball(s, x - 0.1, 0.22, z + 1.1, 0.22);
}

// ---------- 窗景 ----------

const seaWindow = (night: boolean): Draw => (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
  sky.addColorStop(0, night ? '#161c4a' : '#4fc0ff');
  sky.addColorStop(1, night ? '#4a4f94' : '#e6f9ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const disc = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  disc(w * 0.76, 52, 24, night ? '#fff6cf' : '#fff2a8');
  if (night) for (let i = 0; i < 26; i++) disc((i * 83) % w, (i * 37) % 120, 1.3, '#fff3c4');
  else for (const [x, y, r] of [[60, 60, 18], [84, 52, 24], [110, 62, 17], [200, 96, 13], [218, 91, 17]] as const) disc(x, y, r, '#ffffff');
  const sea = ctx.createLinearGradient(0, h * 0.55, 0, h);
  sea.addColorStop(0, night ? '#23386f' : '#2ba6dc');
  sea.addColorStop(1, night ? '#2f5a80' : '#8eeae0');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.55, w, h);
  ctx.fillStyle = night ? 'rgba(255, 246, 207, .5)' : 'rgba(255, 255, 255, .75)';
  for (let i = 0; i < 18; i++) ctx.fillRect((i * 71) % w, h * 0.6 + ((i * 29) % 70), 26, 2.5);
  ctx.fillStyle = night ? '#c9c4dd' : '#ffffff';
  ctx.beginPath();
  ctx.moveTo(120, h * 0.6);
  ctx.lineTo(120, h * 0.34);
  ctx.lineTo(160, h * 0.6);
  ctx.fill();
  ctx.fillStyle = night ? '#7a3a52' : '#ff6b6b';
  ctx.fillRect(104, h * 0.61, 62, 9);
  ctx.fillStyle = night ? '#6f6788' : '#f7dfa6';
  ctx.beginPath();
  ctx.ellipse(w / 2, h + 22, w * 0.7, 50, 0, 0, Math.PI * 2);
  ctx.fill();
};
