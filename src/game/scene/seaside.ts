// 地點：海邊。店開在沙灘的木棧板上，後面是海。
import * as THREE from 'three';
import { dusky, ease } from './dusk.ts';
import { DOOR, type Layout } from '../layout.ts';
import type { Place, Ride, Theme, Walks } from './place.ts';
import { Shape, solid, type Draw } from './shape.ts';
import { moving } from './still.ts';
import type { Vehicle } from './traffic.ts';

const GROUND = -0.36;
/** 海岸線的位置，往後都是海 */
const SHORE = -6.4;
const PLANK = ['#e9c08a', '#dfb177', '#f0cb9a'];
const BRIGHT = ['#ff6b6b', '#ffd23f', '#2bb7c9', '#ffffff'];

const THEME: Theme = {
  rugs: ['#cdeff5', '#ffe9b8'],
  sofas: [
    { form: 'peacock', cushion: '#ff7d6b', pillow: '#ffffff' },
    { form: 'deck', cushion: '#2f8fd0', pillow: '#ffd23f' },
    { form: 'shell', cushion: '#ffc23d', pillow: '#2bb7c9' },
    { form: 'boat', cushion: '#2dbfae', pillow: '#ff8a8a' },
  ],
  mascot: beachChair,
};

export function buildSeaside(layout: Layout): Place {
  const root = new THREE.Group();
  const s = new Shape();
  const lamps = new Shape();
  ground(s, layout);
  beach(s, lamps, layout);
  const still = s.mesh();
  still.castShadow = false;

  const lampMaterial = dusky(new THREE.MeshStandardMaterial({ color: '#fff3cf', emissive: '#ffd27a', emissiveIntensity: 2.4 }), 0.083);
  const foam = moving(new THREE.Mesh(foamLine().geometry(), solid));
  root.add(still, foam, new THREE.Mesh(lamps.geometry(), lampMaterial));

  const boats = [
    { x: 2, z: -13, color: '#ff6b6b', speed: 0.25 },
    { x: 13, z: -17, color: '#ffd23f', speed: -0.2 },
    { x: 24, z: -12, color: '#2f8fd0', speed: 0.18 },
  ].map(({ color, ...route }) => {
    const mesh = moving(new THREE.Mesh(boat(color).geometry(), solid));
    root.add(mesh);
    return { mesh, ...route };
  });
  const [gullBody, wing] = gull().map((s) => s.geometry());
  const gulls = [0, 2.1, 4.2].map((phase) => {
    const mesh = moving(new THREE.Group());
    const wings = [1, -1].map((side) => {
      const one = new THREE.Mesh(wing!, solid);
      one.scale.x = side;
      return one;
    });
    mesh.add(new THREE.Mesh(gullBody!, solid), ...wings);
    root.add(mesh);
    return { mesh, wings, phase };
  });
  const rides: Shuttle[] = [];
  let last = 0;

  return {
    root,
    day: '#8fe0ff',
    night: '#1d2a55',
    theme: THEME,
    window: seaWindow,
    update(time, dark) {
      foam.position.z = Math.sin(time * 0.7) * 0.28;
      boats.forEach(({ mesh, x, z, speed }, i) => {
        mesh.position.set(x + Math.sin(time * speed * 0.4) * 5, GROUND - 0.1 + Math.sin(time * 1.3 + i) * 0.06, z);
        mesh.rotation.set(0, 0.3, Math.sin(time * 1.1 + i * 2) * 0.05);
      });
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      for (const ride of rides) ride.update(dt);
      for (let i = rides.length - 1; i >= 0; i--) if (rides[i]!.gone) rides.splice(i, 1);
      for (const { mesh, wings, phase } of gulls) {
        const a = time * 0.35 + phase;
        mesh.position.set(8 + Math.cos(a) * 9, 2.6 + Math.sin(time + phase) * 0.3, -10 + Math.sin(a) * 2.5);
        mesh.rotation.set(0, -a, 0.22);
        // 拍幾下翅膀，再張開來滑翔
        const glide = Math.max(0, Math.sin(time * 0.6 + phase * 2));
        const flap = Math.sin(time * 9 + phase) * 0.5 * (1 - glide) + 0.12;
        for (const one of wings) one.rotation.z = flap * one.scale.x;
        // 天黑就飛遠、不見了
        mesh.visible = dark < 1;
        mesh.scale.setScalar(1 - ease(0.7, 1, dark));
      }
    },
    walks: walksOf(layout),
    clear: () => true,
    call(vehicle, errand, { away = false } = {}) {
      const ride = new Shuttle(vehicle, layout.outer + (errand === 'truck' ? 3.4 : errand === 'bike' ? 2.6 : 2.9), layout.outer + 26, away);
      root.add(vehicle.root);
      rides.push(ride);
      return ride;
    },
  };
}

/** 沙灘上沒有馬路：外送機車和送貨車從右邊開過來，辦完事掉頭離開 */
class Shuttle implements Ride {
  readonly root: THREE.Object3D;
  parked = false;
  gone = false;
  private leaving = 0;
  private speed = 0;
  private x: number;
  constructor(private readonly vehicle: Vehicle, private readonly goal: number, private readonly far: number, away: boolean) {
    this.root = vehicle.root;
    this.root.visible = true;
    this.x = away ? vehicle.root.position.x : far;
    // 已經朝著外面，不用再掉頭
    if (away) this.leaving = 1.5;
    this.update(0);
  }
  leave(): void {
    this.leaving = 0.001;
  }
  release(): void {
    this.gone = true;
  }
  update(dt: number): void {
    // 停好以後交給別人開了，這裡就不再管它
    if (this.gone) return;
    const { root, vehicle, goal } = this;
    let turn = 1;
    if (this.leaving) {
      this.leaving += dt;
      // 先原地慢慢轉過去，再開走
      turn = Math.max(0, 1 - this.leaving / 1.5);
      this.speed = turn > 0 ? 0.5 : Math.min(3.6, this.speed + dt * 1.8);
      if (this.x >= this.far) this.gone = true;
      this.x += this.speed * dt;
    } else {
      const room = Math.max(0, this.x - goal);
      this.speed = Math.min(3.8, Math.sqrt(4.4 * room));
      this.x -= Math.min(room, this.speed * dt);
      this.parked = room < 0.04;
    }
    const k = turn * turn * (3 - 2 * turn);
    root.position.set(this.x, GROUND - 0.05, 4.9 + Math.sin(k * Math.PI) * 0.3);
    root.rotation.y = Math.PI * k;
    root.visible = !this.gone;
    for (const wheel of vehicle.axles) wheel.rotation.z -= (this.speed * dt) / vehicle.radius;
  }
}

const bikeRacks = (outer: number) => [0.8, 0].map((z) => ({ x: outer + 0.74, z, turn: Math.PI - 0.2 }));

/** 冰淇淋攤車離店多遠：沒有露台時外送機車停在店旁邊，攤車往外挪一點 */
const cartAt = ({ outer, terrace }: Pick<Layout, 'outer' | 'terrace'>): number => outer + (terrace ? 2.6 : 3.55);
const lampBy = (terrace: Layout['terrace']): number => (terrace ? 2.6 : 1.8);

/** 散步的人走的路：海邊的浪花邊、木棧板和門前的沙灘 */
function walksOf({ width, outer, depth, ship, terrace }: Layout): Walks {
  const front = depth + 2.25;
  const cart = cartAt({ outer, terrace });
  const toDoor = [{ x: outer + 2.3, z: 8.8 }, { x: outer + 2.2, z: front }, { x: 2, z: front }, { x: -1.5, z: front - 0.4 }, { x: -1.9, z: DOOR.y + 0.9 }];
  const hut = [{ x: -1.6, z: 9.2 }, { x: -2.6, z: 7.3 }, { x: -7.5, z: 7.4 }];
  return {
    floor(x, z) {
      if (x > -0.3 && x < width + 0.25 && z > -0.2 && z < depth + 0.2) return 0.03;
      if (x > -2 && x < outer + 1.8 && z > -1.2 && z < depth + 2) return GROUND + 0.04;
      return z < -6.6 ? GROUND - 0.3 : GROUND - 0.045;
    },
    routes: [
      [{ x: outer + 15, z: 1.7 }, { x: cart + 2.1, z: 1.9 }, { x: cart + 1.6, z: 4.4 }, { x: cart - 0.45, z: 4.25, stop: 'cart' }, { x: outer + 2.35, z: 6 }, { x: outer + 2.35, z: 8.8 }, { x: outer + 2.2, z: front }, { x: -2.4, z: front }, ...hut.slice(1)],
      [{ x: -18, z: -5.7 }, { x: -3.4, z: -5.6, stop: 'rest' }, { x: outer + 4.4, z: -5.5, stop: 'rest' }, { x: outer + 20, z: -5.7 }],
      [{ x: outer + 15, z: 1.7 }, { x: cart + 2.1, z: 1.9 }, { x: cart + 1.6, z: 4.9 }, { x: outer + 2.35, z: 6 }, { x: outer + 0.6, z: 9.5, stop: 'window' }, { x: outer + 2.3, z: 10.4 }, { x: outer + 2.2, z: front }, { x: -2.4, z: front }, ...hut.slice(1)],
    ],
    loop: [
      { x: outer + 2.2, z: -1.8 }, { x: outer + 1.2, z: 0.8 }, { x: outer + 1.2, z: 4.6 }, { x: outer + 2.35, z: 6.2, stop: 'sniff' }, { x: outer + 2.35, z: 9 },
      { x: outer + 2.2, z: front }, { x: -2.4, z: front }, { x: -2.7, z: 7.8, stop: 'sniff' }, { x: -2.6, z: 0 }, { x: -2.3, z: -2.3 }, { x: outer + 1, z: -2.3 },
    ],
    out: [
      [{ x: -1.4, z: DOOR.y }, { x: -1.9, z: front }, { x: outer + 2.2, z: front }, { x: outer + 2.35, z: 8.6 }, { x: outer + 2.35, z: 6 }, { x: outer + 4.4, z: 4.8 }, { x: outer + 4.8, z: 1.8 }, { x: outer + 15, z: 1.7 }],
      hut,
      [{ x: -1.5, z: 9.2 }, { x: -2.6, z: 6 }, { x: -2.6, z: -2 }, { x: 0, z: -5.6 }, { x: outer + 20, z: -5.6 }],
    ],
    into: [
      [{ x: 2, z: front }, { x: -1.5, z: front - 0.4 }, { x: -1.4, z: DOOR.y + 0.1 }, { x: -0.7, z: DOOR.y }],
      [{ x: -3, z: 5.4 }, { x: -1.7, z: DOOR.y - 0.6 }, { x: -0.7, z: DOOR.y }],
    ],
    mayCross: () => true,
    play: [
      { id: 'ball', at: [[outer + 3.3, 8.2], [outer + 2.95, 11.5]] },
      { id: 'paddle', at: [[outer + 4.4, -7.1], [outer + 5.7, -7.5]] },
    ],
    perches: [
      ...[[1.6, -1, 1.47], [1.6, lampBy(terrace), 1.47], [3.4, 1.0, -0.04], [2.7, 0.3, -0.04]].map(([x, z, h]) => ({ kind: 'gull' as const, x: outer + x!, z: z!, h: GROUND + h! })),
      ...[[2.5, 5.2], [3.3, 10.6], [2.3, 0.9]].map(([x, z]) => ({ kind: 'crab' as const, x: outer + x!, z: z!, h: GROUND - 0.05 })),
      { kind: 'crab', x: -2.9, z: 2, h: GROUND - 0.05 },
    ],
    delivery: {
      curb: { x: outer + 1.9, z: terrace ? 2.6 : ship.y + 0.65 },
      lane: { x: outer + 3.6, z: 4.9, turn: 0 },
      truck: { x: outer + 2.3, z: 4.6 },
      boxes: { x: width + 0.62, z: terrace ? 0.3 : 1.22 },
    },
    arrive: {
      cabs: ['tuktuk'],
      walk: [{ x: outer + 2.4, z: 7.4 }, ...toDoor],
      ride: [{ x: outer + 1.2, z: 1.7 }, { x: outer + 1.2, z: 4.4 }, { x: outer + 2.3, z: 6.4 }, ...toDoor],
      off: [],
      bikes: { curb: { x: outer + 2.1, z: 4.9 }, way: [{ x: outer + 1.2, z: 4.2 }, { x: outer + 1.2, z: 1.7 }], off: { x: outer + 3, z: 4.95 }, racks: bikeRacks(outer) },
    },
  };
}

// ---------- 沙灘、海和木棧板 ----------

function ground(s: Shape, { width: shop, outer: width, depth, terrace }: Layout): void {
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
    const right = terrace && z > terrace[1] ? width : shop;
    for (const [a, b] of z > 0 && z < depth ? [[x0, 0], [right, x1]] : [[x0, x1]]) {
      s.box(b! - a!, 0.05, 0.39, PLANK[i % 3]!, { at: [(a! + b!) / 2, GROUND - 0.02, z] }, 0);
    }
  }
  s.box(shop + 0.5, 0.34, depth + 0.4, '#f4f9fb', { at: [shop / 2, GROUND, depth / 2] }, 0.05);
  if (terrace) s.box(width - shop + 0.3, 0.33, depth - terrace[1] + 0.35, '#e6d3b0', { at: [(shop + width) / 2 + 0.1, GROUND, (terrace[1] + depth) / 2 + 0.03] }, 0.05);
}

function foamLine(): Shape {
  const s = new Shape();
  for (let i = 0; i < 50; i++) {
    s.ball(0.85, 0.035, 0.24 + (i % 3) * 0.06, '#ffffff', { at: [-24 + i * 1.3, GROUND - 0.06, SHORE + Math.sin(i * 0.9) * 0.22] }, 8);
  }
  return s;
}

// ---------- 沙灘上的東西 ----------

function beach(s: Shape, lamps: Shape, { outer: width, depth, terrace }: Layout): void {
  const cartX = cartAt({ outer: width, terrace });
  const palms = [
    [-3.4, 0.6, 1], [-4.6, 5.4, 0.9], [width + 3, 0.2, 1], [width + 5.1, 7.6, 0.95], [1.2, -3.6, 1],
    [12.6, -4, 1.05], [width + 7, -3, 1.1], [-8, -2.5, 1.1], [3.2, depth + 2.6, 0.5],
  ] as const;
  for (const [x, z, k] of palms) palm(s, x, z, k);
  parasol(s, 4.4, -4, '#ff6b6b');
  parasol(s, 8.8, -4.3, '#2f9fd0');
  parasol(s, 16.2, -4.2, '#ffc23d');
  parasol(s, cartX + (terrace ? 1.6 : 3.6), 3, '#ff8a6b');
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
  s.put(cart, { at: [cartX, GROUND, 3.2], rot: [0, -0.5, 0] });

  // 漂流木做的腳踏車架，兩頭綁著繩子
  const rack = bikeRacks(width);
  const [first, last] = [rack[0]!, rack.at(-1)!];
  s.tube(0.045, 0.055, 1.5, '#c9a477', { at: [first.x - 0.42, GROUND + 0.42, last.z - 0.35], rot: [Math.PI / 2, 0, 0] }, 9);
  for (const z of [last.z - 0.3, first.z + 0.3]) s.tube(0.04, 0.05, 0.5, '#a97f52', { at: [first.x - 0.42, GROUND, z] }, 8).ring(0.055, 0.016, '#fff6e2', { at: [first.x - 0.42, GROUND + 0.42, z] });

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
  const posts = [[-1.8, 2.4], [-1.8, depth + 1.8], [right, -1], [right, lampBy(terrace)], [right, depth + 1.8], [8, depth + 1.8], [3.6, -1.6], [9.2, -1.6], [14.4, -1.6]] as const;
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
  // 海風大，葉子晃得比街上的樹多
  s.stir({ act: 'sway', at: [x, GROUND + 0.4 * k, z], axis: [0.021 / k, 0, 0.012 / k], rate: 1.2 }, () => fronds(s, x, z, k));
}

function fronds(s: Shape, x: number, z: number, k: number): void {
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
  s.stir({ act: 'sway', at: [x, GROUND + 0.7, z], axis: [0.036, 0.008, 0.02], rate: 1.6 }, () => {
    for (let i = 0; i < 8; i++) {
      const slice = new THREE.SphereGeometry(1.02, 6, 5, (i / 8) * Math.PI * 2, Math.PI / 4, 0, 1.15);
      s.add(slice, i % 2 ? '#ffffff' : color, { at: [x, GROUND + 1.32, z], scale: [1, 0.55, 1] });
    }
  });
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
  for (const side of [-1, 1]) h.box(1.75, 0.12, 2.5, '#2f6f9f', { at: [side * 0.68, 2.51, 0], rot: [0, 0, -side * 0.65] }, 0.02);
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

/** 海鷗的身體和一片翅膀（朝左；另一片翻過來用） */
function gull(): [Shape, Shape] {
  const body = new Shape()
    .ball(0.1, 0.09, 0.24, '#ffffff', {}, 10)
    .ball(0.075, 0.072, 0.08, '#ffffff', { at: [0, 0.05, 0.2] }, 10)
    .ball(0.07, 0.015, 0.09, '#c9d3dd', { at: [0, 0.02, -0.25] }, 8)
    .tube(0, 0.025, 0.1, '#ffb52e', { at: [0, 0.04, 0.27], rot: [Math.PI / 2, 0, 0] }, 6);
  const wing = new Shape()
    .ball(0.26, 0.02, 0.11, '#ffffff', { at: [0.28, 0.06, 0], rot: [0, 0, 0.28] }, 10)
    .ball(0.24, 0.016, 0.075, '#d5dde8', { at: [0.66, 0.11, -0.03], rot: [0, 0.2, -0.06] }, 9)
    .ball(0.08, 0.014, 0.035, '#4a4f5a', { at: [0.88, 0.1, -0.07], rot: [0, 0.3, -0.1] }, 7);
  return [body, wing];
}

/** 彩色海灘球 */
function ball(s: Shape, x: number, y: number, z: number, r: number): void {
  for (let i = 0; i < 6; i++) {
    s.add(new THREE.SphereGeometry(r, 5, 10, (i / 6) * Math.PI * 2, Math.PI / 3), BRIGHT[i % 4]!, { at: [x, y, z], rot: [0.5, 0, 0.4] });
  }
}

// ---------- 店內擺設 ----------

function beachChair(s: Shape): void {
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
  s.put(c, { rot: [0, -0.2, 0] });
  ball(s, -0.4, 0.18, 0.75, 0.18);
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
