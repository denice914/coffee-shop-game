// 地點：城市街角。店外的馬路、商店、路樹和車子都在這裡；之後每個新地點各寫一個這樣的檔案。
import * as THREE from 'three';
import { dusky, lightTimes } from './dusk.ts';
import { DOOR, type Layout } from '../layout.ts';
import type { Place, Theme, Walks } from './place.ts';
import { HAND, Shape, picture, type Draw, type Vec } from './shape.ts';
import type { Stir } from './stirring.ts';
import { Traffic } from './traffic.ts';

const GROUND = -0.36;
const ROAD = '#6c7190';
const CURB = '#e8dccb';

const THEME: Theme = {
  rugs: ['#ffd0dc', '#ffe3a8'],
  sofas: [
    { form: 'classic', cushion: '#ff5c74', pillow: '#ffd23f' },
    { form: 'tub', cushion: '#22b8a7', pillow: '#ff8a5c' },
    { form: 'bench', cushion: '#ffb52e', pillow: '#ff5c8a' },
    { form: 'tufted', cushion: '#6b7cff', pillow: '#ffe27a' },
  ],
  mascot: teddy,
};

/** 街景照最小的店（14 × 7.5）設計，店變大時右邊和前面的街區整塊往外移。 */
export function buildCity(layout: Layout): Place {
  const dx = layout.outer - 14;
  const dz = layout.depth - 7.5;
  const buildings = BUILDINGS.filter((b) => !b.from || dx >= b.from).map((b) => (b.x > 20 ? { ...b, x: b.x + dx } : b));
  const root = new THREE.Group();
  const s = new Shape();
  /** 玻璃和燈另外做成一個網格，晚上才能一起亮 */
  const glass = new Shape();
  const lamps = new Shape();

  streets(s, layout, dx, dz);
  for (const b of buildings) building(s, glass, b);
  street(s, lamps, dx, dz, layout.terrace !== null);
  const traffic = new Traffic(root, s, dx, GROUND - 0.055);
  // 咖啡店和露台的地基
  if (layout.terrace) {
    const [x0, z0, x1, z1] = layout.terrace;
    s.box(x1 - x0 + 0.3, 0.33, z1 - z0 + 0.35, '#c98a6a', { at: [(x0 + x1) / 2 + 0.1, GROUND, (z0 + z1) / 2 + 0.03] }, 0.05);
  }
  s.box(layout.width + 0.5, 0.34, layout.depth + 0.4, '#d98a5b', { at: [layout.width / 2, GROUND, layout.depth / 2] }, 0.05);

  const ground = s.mesh();
  ground.castShadow = false;
  const glassMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, emissive: '#ffc766', emissiveIntensity: 0.85 });
  dusky(glassMaterial, 0, true);
  const lampMaterial = dusky(new THREE.MeshStandardMaterial({ color: '#fff3cf', emissive: '#ffd27a', emissiveIntensity: 2.4 }), 0.083);
  root.add(ground, new THREE.Mesh(lightTimes(glass.pieces, glass.geometry()), glassMaterial), new THREE.Mesh(lamps.geometry(), lampMaterial));
  for (const b of buildings) {
    if (!b.sign) continue;
    const [text, color] = b.sign;
    root.add(
      b.side
        ? picture(1.9, 0.42, [b.x + b.w / 2 + 0.16, GROUND + 1.98, b.z], 304, 68, sign(text, color), [0, Math.PI / 2, 0])
        : picture(2.1, 0.46, [b.x, GROUND + 1.98, b.z + b.d / 2 + 0.16], 304, 68, sign(text, color)),
    );
  }

  let last = 0;
  return {
    root,
    day: '#9fdcff',
    night: '#232655',
    theme: THEME,
    window: cityWindow,
    update(time, dark) {
      traffic.update(Math.min(0.1, Math.max(0, time - last)), dark > 0.3);
      last = time;
    },
    walks: walksOf(layout, buildings, traffic),
    clear: () => traffic.isClear(-0.5, 6),
    call: (vehicle, errand, { door = 0, away = false } = {}) => traffic.call(vehicle, errand === 'truck' ? 2.2 : errand === 'drop' ? 2.75 - door : errand === 'bike' ? 0.4 : curbOf(layout) - 1.25, { slim: errand === 'bike', away }),
  };
}

const bikeRacks = (outer: number) => [0.62, -0.14].map((z) => ({ x: outer + 0.72, z, turn: Math.PI - 0.22 }));

/** 外送機車從哪裡騎上人行道：有露台的話要從樹和腳踏車架的前面繞過去 */
const curbOf = ({ ship, terrace }: Layout): number => (terrace ? 1.95 : ship.y);

/** 行人走的路。店的四周繞得到一圈：右邊、前面、左邊的人行道和後面的巷子 */
function walksOf(layout: Layout, buildings: Building[], traffic: Traffic): Walks {
  const { width, outer, depth, terrace } = layout;
  const curb = curbOf(layout);
  const [right, front, left, back] = [outer + 2.3, depth + 1.95, -2.25, -0.7];
  /** 對街的人行道 */
  const over = outer + 7.35;
  // 後面那條街，離斑馬線最近的那家店的門口
  const doors = buildings.filter((b) => !b.side && b.z < -8).map((b) => b.x + b.w * 0.28);
  const door = doors.reduce((a, b) => (Math.abs(b - outer - 1.2) < Math.abs(a - outer - 1.2) ? b : a));
  const toyShop = [{ x: left - 0.25, z: 8.3, cross: 'left' }, { x: -6.95, z: 8.3 }, { x: -6.95, z: 5.2 }, { x: -7.35, z: 5.2 }] as const;
  const overHere = [{ x: over, z: depth + 9 }, { x: over, z: back, cross: 'right' }, { x: outer + 2.45, z: back }, { x: right, z: back + 0.5 }] as const;
  const window = { x: outer + 0.55, z: 9.5, stop: 'window' } as const;
  const toDoor = [{ x: right, z: front }, { x: 1.6, z: front }, { x: -1.3, z: front - 0.25 }, { x: -1.85, z: DOOR.y + 0.9 }];
  return {
    floor(x, z) {
      if (x > -0.3 && x < width + 0.25 && z > -0.2 && z < depth + 0.2) return 0.03;
      const road = (x > outer + 2.6 && x < outer + 7) || x < -2.6 && x > -6.8 || (z < -1.9 && z > -6.2);
      return GROUND + (road ? -0.035 : 0.025);
    },
    routes: [
      [...overHere, { x: right, z: front }, { x: left, z: front }, ...toyShop],
      [{ x: door, z: -7.35 }, { x: door, z: -6.45 }, { x: outer + 1.2, z: -6.45, cross: 'back' }, { x: outer + 1.2, z: -1.75 }, { x: outer + 0.7, z: -1.6 }, { x: outer + 0.7, z: back }, { x: right, z: back + 0.4 }, { x: right, z: 8.8 }, window, { x: right, z: 10.2 }, { x: right, z: front }, { x: left, z: front }, { x: left, z: back }, { x: 6, z: back }],
      [...overHere, { x: right, z: 8.8 }, window, { x: right, z: 10.2 }, { x: right, z: front }, { x: left, z: front }, { x: left, z: back }, { x: 6, z: back }],
    ],
    loop: [{ x: right, z: back + 0.1 }, { x: right, z: 5.35, stop: 'sniff' }, { x: right, z: front }, { x: left, z: front }, { x: left, z: 2.1, stop: 'sniff' }, { x: left, z: back }],
    out: [
      [{ x: -1.45, z: DOOR.y }, { x: left + 0.3, z: front }, { x: right, z: front }, { x: right, z: back + 0.5 }, { x: outer + 2.45, z: back, cross: 'right' }, { x: over, z: back }, { x: over, z: depth + 9 }],
      [{ x: -1.6, z: 9.6 }, ...toyShop],
      [{ x: -1.5, z: 9.4 }, { x: left, z: 8 }, { x: left, z: back }, { x: 6, z: back }],
    ],
    into: [
      [{ x: 1.6, z: front }, { x: -1.3, z: front - 0.2 }, { x: -1.4, z: DOOR.y + 0.1 }, { x: -0.7, z: DOOR.y }],
      [{ x: left, z: 4 }, { x: left + 0.3, z: DOOR.y - 0.8 }, { x: -1.3, z: DOOR.y }, { x: -0.7, z: DOOR.y }],
    ],
    mayCross: (where, seconds) => traffic.mayCross(where, seconds),
    play: [],
    perches: [
      ...[[0.9, 2.6], [1.3, 3.0], [0.6, 3.2], [1.1, 3.5], [1.5, 2.5]].map(([x, z]) => ({ kind: 'pigeon' as const, x: outer + x!, z: z!, h: GROUND + 0.02 })),
      ...[[1.62, 8.5], [2.18, 8.5], [1.55, -1.2]].map(([x, z]) => ({ kind: 'sparrow' as const, x: outer + x!, z: z!, h: GROUND + 2.4 })),
      ...[[4.1, 1.7], [8.3, 1.7], [12.1, 1.7]].map(([x, h]) => ({ kind: 'sparrow' as const, x: x!, z: -6.82, h: GROUND + h! })),
    ],
    delivery: {
      curb: { x: outer + 2.05, z: curb },
      lane: { x: outer + 3.6, z: curb + 1.15, turn: -Math.PI / 2 },
      truck: { x: outer + 2.35, z: 1.05 },
      boxes: { x: width + 0.62, z: terrace ? 0.3 : 1.22 },
    },
    arrive: {
      cabs: ['taxi', 'bus'],
      walk: [{ x: right, z: 3.6 }, ...toDoor],
      ride: [{ x: right, z: 0.35 }, ...toDoor],
      off: [{ x: right, z: back + 0.5 }, { x: outer + 2.45, z: back, cross: 'right' }, { x: over, z: back }, { x: over, z: depth + 9 }],
      bikes: { curb: { x: outer + 2.3, z: 0.3 }, way: [], off: { x: outer + 2.45, z: 0.75 }, racks: bikeRacks(outer) },
    },
  };
}

// ---------- 馬路和人行道 ----------

function streets(s: Shape, shop: Layout, dx: number, dz: number): void {
  s.box(96, 0.06, 84, ROAD, { at: [10, GROUND - 0.12, 2] }, 0);
  // 店所在的街區（人行道）
  block(s, -2.6, 16.6 + dx, -1.9, 9.7 + dz, shop);
  // 後面和左邊、右邊的街區
  block(s, -2.6, 16.6 + dx, -22, -6.2);
  block(s, 21 + dx, 46 + dx, -22, -6.2);
  block(s, 21 + dx, 46 + dx, -1.9, 32);
  block(s, -30, -6.8, -22, -6.2);
  block(s, -30, -6.8, -1.9, 32);
  // 馬路中線
  for (let i = 0; i < 26; i++) {
    s.box(0.9, 0.02, 0.12, '#ffffff', { at: [-18 + i * 2, GROUND - 0.06, -4.05] }, 0);
    s.box(0.12, 0.02, 0.9, '#ffffff', { at: [18.8 + dx, GROUND - 0.06, -18 + i * 2] }, 0);
    s.box(0.12, 0.02, 0.9, '#ffffff', { at: [-4.7, GROUND - 0.06, -18 + i * 2] }, 0);
    s.box(0.9, 0.02, 0.12, '#ffffff', { at: [-18 + i * 2, GROUND - 0.06, 12 + dz] }, 0);
  }
  // 斑馬線
  for (let i = 0; i < 7; i++) {
    s.box(0.34, 0.025, 1.7, '#ffffff', { at: [17.1 + dx + i * 0.56, GROUND - 0.055, -0.7] }, 0);
    s.box(1.7, 0.025, 0.34, '#ffffff', { at: [15.2 + dx, GROUND - 0.055, -5.8 + i * 0.56] }, 0);
    s.box(0.34, 0.025, 1.7, '#ffffff', { at: [-6.4 + i * 0.56, GROUND - 0.055, 8.3] }, 0);
    s.box(1.7, 0.025, 0.34, '#ffffff', { at: [-1.4, GROUND - 0.055, 10.1 + dz + i * 0.56] }, 0);
  }
}

function block(s: Shape, x0: number, x1: number, z0: number, z1: number, shop?: Layout): void {
  const [w, d, x, z] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2];
  s.box(w, 0.1, d, CURB, { at: [x, GROUND - 0.1, z] }, 0);
  // 路緣以內只有一片：做成薄板的話，側面細得不到一個畫素，遠看會變成一排黑點
  s.add(new THREE.PlaneGeometry(w - 0.3, d - 0.3), '#d9b6a0', { at: [x, GROUND + 0.01, z], rot: [-Math.PI / 2, 0, 0] });
  // 磚的大小微調到剛好鋪滿，不會凸出路邊；只畫看得到的範圍
  const [columns, rows] = [Math.round((w - 0.6) / 0.8), Math.round((d - 0.6) / 0.8)];
  const [tw, td] = [(w - 0.6) / columns, (d - 0.6) / rows];
  for (let i = 0; i < columns; i++) {
    const a = x0 + 0.3 + i * tw;
    if (a < -15 || a > 36) continue;
    for (let k = 0; k < rows; k++) {
      const b = z0 + 0.3 + k * td;
      if (b < -9 || b > 24) continue;
      if (shop && a > 0 && b > (a > shop.width ? shop.terrace?.[1] ?? 99 : 0) && a < shop.outer - tw && b < shop.depth - td) continue;
      // 只看得到上面，畫一片就好
      s.add(new THREE.PlaneGeometry(tw - 0.06, td - 0.06), ['#f4dcc4', '#ecd0b6', '#f7e4cf', '#eac7b2'][(i * 3 + k * 5) % 4]!, { at: [a + tw / 2, GROUND + 0.017, b + td / 2], rot: [-Math.PI / 2, 0, 0] });
    }
  }
}

// ---------- 建築 ----------

interface Building {
  x: number;
  z: number;
  w: number;
  d: number;
  floors: number;
  wall: string;
  trim: string;
  awning: string;
  sign?: [string, string];
  /** 正面朝右（+x），預設朝前（+z） */
  side?: boolean;
  /** 店面加寬這麼多之後才出現，補滿對街的空位 */
  from?: number;
}

const BUILDINGS: Building[] = [
  // 後面那條街，由左到右
  { x: -0.6, z: -9.2, w: 3.8, d: 4, floors: 3, wall: '#ff9f7a', trim: '#fff3e0', awning: '#3fb8a8', sign: ['BAKERY 麵包', '#b5532e'] },
  { x: 3.4, z: -9.4, w: 4, d: 4, floors: 4, wall: '#8fb8ff', trim: '#ffffff', awning: '#ff5c74', sign: ['BOOKS 書店', '#3654b8'] },
  { x: 7.5, z: -9.2, w: 4, d: 4, floors: 3, wall: '#ffd166', trim: '#fff8e6', awning: '#6b7cff', sign: ['FLOWER 花店', '#d6447a'] },
  { x: 11.5, z: -9.4, w: 3.8, d: 4, floors: 4, wall: '#f58fb0', trim: '#ffffff', awning: '#ffb52e', sign: ['MUSIC 唱片', '#7a3fb8'] },
  { x: 15, z: -9.2, w: 2.9, d: 4, floors: 5, wall: '#7fd1b9', trim: '#f4fff9', awning: '#ff8a3d' },
  { x: 17.6, z: -9.3, w: 2.2, d: 4, floors: 3, wall: '#ff9f7a', trim: '#fff3e0', awning: '#6b7cff', from: 2 },
  { x: 19.9, z: -9.4, w: 2.3, d: 4, floors: 4, wall: '#ffd166', trim: '#fff8e6', awning: '#22b8a7', from: 5 },
  { x: 23.4, z: -9.2, w: 4.4, d: 4, floors: 5, wall: '#b79bf0', trim: '#ffffff', awning: '#ff5c74', sign: ['CINEMA 電影院', '#3b2a78'] },
  { x: 28, z: -9.4, w: 4.2, d: 4, floors: 4, wall: '#ffb38a', trim: '#fff3e0', awning: '#22b8a7' },
  // 右邊街區
  { x: 24.2, z: 1.2, w: 5, d: 5, floors: 4, wall: '#86c5f4', trim: '#ffffff', awning: '#ffd23f', sign: ['MARKET 超市', '#1f7a5c'] },
  { x: 24.2, z: 6.6, w: 5, d: 5, floors: 3, wall: '#ffc27a', trim: '#fff6e6', awning: '#ff5c74' },
  // 左邊街區，正面朝向咖啡店
  { x: -9.6, z: 1.2, w: 4.4, d: 5, floors: 4, wall: '#ffb6c9', trim: '#ffffff', awning: '#22b8a7', sign: ['SWEETS 甜品', '#c23b6b'], side: true },
  { x: -9.6, z: 6.6, w: 4.4, d: 5, floors: 3, wall: '#a5d98c', trim: '#fbfff4', awning: '#ff8a3d', sign: ['TOY 玩具', '#2c7a3f'], side: true },
  { x: -9.6, z: -9.2, w: 4.4, d: 4, floors: 5, wall: '#9fb0ff', trim: '#ffffff', awning: '#ffd23f', sign: ['HOTEL 旅館', '#31408f'] },
];

const FLOOR_HEIGHT = 2.1;

function building(s: Shape, glass: Shape, b: Building): void {
  const { w, d, floors, wall, trim, awning } = b;
  const h = 2.5 + (floors - 1) * FLOOR_HEIGHT;
  const body = new Shape();
  const panes = new Shape();
  // 轉向的建築，先在自己的座標裡做好再整組旋轉
  const [bw, bd] = b.side ? [d, w] : [w, d];
  const front = bd / 2;
  body.box(bw - 0.08, h, bd, wall, {}, 0.02);
  body.box(bw, 0.35, bd + 0.06, trim, {}, 0.02);
  body.box(bw, 0.16, bd + 0.3, trim, { at: [0, 2.5, 0.02] }, 0.03);
  body.box(bw + 0.1, 0.3, bd + 0.4, trim, { at: [0, h - 0.06, 0] }, 0.04);
  body.box(bw - 0.3, 0.03, bd - 0.2, '#c9a79a', { at: [0, h + 0.2, 0] }, 0);

  // 一樓店面：櫥窗、門、招牌底板、條紋遮陽棚
  const door = bw * 0.28;
  body.box(bw * 0.56, 1.22, 0.1, trim, { at: [-bw * 0.17, 0.32, front + 0.02] }, 0.03);
  panes.box(bw * 0.5, 1.05, 0.06, '#8fd8f2', { at: [-bw * 0.17, 0.4, front + 0.06] }, 0);
  body.box(0.86, 1.6, 0.1, awning, { at: [door, 0.05, front + 0.02] }, 0.03);
  panes.box(0.56, 0.85, 0.06, '#9fe0f5', { at: [door, 0.62, front + 0.06] }, 0);
  body.ball(0.045, 0.045, 0.045, '#ffc53d', { at: [door - 0.32, 0.75, front + 0.1] }, 8);
  body.box(bw * 0.7, 0.54, 0.1, trim, { at: [0, 1.94, front + 0.06] }, 0.03);
  const stripes = Math.round(bw / 0.36);
  // 遮陽棚靠牆那邊不動，外緣被風吹得一波一波
  const flap: Stir = { act: 'hang', at: [0, 1.86, front], axis: [0, 0.035, 0.05], rate: 1.7 };
  for (let i = 0; i < stripes; i++) body.stir(flap, () => {
    const x = -bw / 2 + 0.1 + ((i + 0.5) * (bw - 0.2)) / stripes;
    const color = i % 2 ? '#ffffff' : awning;
    body.box((bw - 0.2) / stripes, 0.06, 0.95, color, { at: [x, 1.62, front + 0.42], rot: [0.5, 0, 0] }, 0);
    body.ball((bw - 0.2) / stripes / 2, 0.1, 0.03, color, { at: [x, 1.42, front + 0.83] }, 8);
  });
  // 兩側的牆也開窗，坐在店裡往旁邊看才不會是一整片空牆
  for (const side of [-1, 1]) {
    for (let floor = 1; floor < floors; floor++) {
      const count = Math.max(1, Math.floor(bd / 1.7));
      for (let i = 0; i < count; i++) {
        const z = ((i + 0.5) / count - 0.5) * (bd - 0.4);
        const y = 2.5 + (floor - 1) * FLOOR_HEIGHT + FLOOR_HEIGHT * 0.3;
        body.box(0.06, 0.86, 0.72, '#fff6e6', { at: [side * (bw / 2 - 0.03), y, z] }, 0.02).box(0.12, 0.07, 0.84, trim, { at: [side * (bw / 2), y - 0.05, z] }, 0.01);
        panes.box(0.05, 0.7, 0.56, '#8fd8f2', { at: [side * (bw / 2), y + 0.08, z] }, 0);
      }
    }
  }
  // 櫥窗裡和門口的擺設
  for (let i = 0; i < 4; i++) {
    body.ball(0.14, 0.14, 0.1, ['#ff6b8a', '#ffd23f', '#ffffff', '#6bd08a'][i]!, { at: [-bw * 0.36 + i * bw * 0.125, 0.56, front + 0.08] }, 8);
  }
  for (const x of [-bw / 2 + 0.3, bw / 2 - 0.3]) {
    body.tube(0.17, 0.13, 0.28, '#c9653f', { at: [x, 0, front + 0.35] }, 10).ball(0.25, 0.28, 0.25, '#35b558', { at: [x, 0.5, front + 0.35] }, 9);
  }

  // 樓上的窗：正面和右側面
  const windows = (count: number, width: number, place: (u: number, y: number) => { at: Vec; rot: Vec }) => {
    for (let floor = 1; floor < floors; floor++) {
      for (let i = 0; i < count; i++) {
        const u = ((i + 0.5) / count - 0.5) * width;
        const y = 2.5 + (floor - 1) * FLOOR_HEIGHT + 0.6;
        const { at, rot } = place(u, y);
        const frame = new Shape().box(0.86, 1.16, 0.08, trim, {}, 0.02).box(1.0, 0.1, 0.24, trim, { at: [0, -0.06, 0.07] }, 0.02);
        if ((floor + i) % 2) {
          frame.box(0.8, 0.15, 0.2, '#c9653f', { at: [0, 0.03, 0.12] }, 0.02);
          for (let f = 0; f < 4; f++) frame.ball(0.11, 0.11, 0.1, f % 2 ? '#ff5c8a' : '#3fbf5e', { at: [-0.28 + f * 0.19, 0.22, 0.13] }, 7);
        }
        body.put(frame, { at, rot });
        panes.put(new Shape().box(0.32, 0.98, 0.05, '#86cdee', { at: [-0.19, 0.09, 0.03] }, 0).box(0.32, 0.98, 0.05, '#a7e0f7', { at: [0.19, 0.09, 0.03] }, 0), { at, rot });
      }
    }
  };
  windows(Math.max(2, Math.floor(bw / 1.35)), bw - 0.3, (u, y) => ({ at: [u, y, front + 0.01], rot: [0, 0, 0] }));
  windows(Math.max(2, Math.floor(bd / 1.5)), bd - 0.4, (u, y) => ({ at: [bw / 2 - 0.03, y, -u], rot: [0, Math.PI / 2, 0] }));

  // 屋頂：冷氣、水塔
  body.box(0.8, 0.5, 0.6, '#dfe5ee', { at: [-bw * 0.2, h + 0.2, 0] }, 0.04);
  body.tube(0.42, 0.42, 0.8, '#b5703a', { at: [bw * 0.22, h + 0.45, -bd * 0.15] }, 12).tube(0.02, 0.5, 0.35, '#8a4b2a', { at: [bw * 0.22, h + 1.25, -bd * 0.15] }, 12);

  const at: Vec = [b.x, GROUND, b.z];
  const rot: Vec = [0, b.side ? Math.PI / 2 : 0, 0];
  s.put(body, { at, rot });
  glass.put(panes, { at, rot });
}

// ---------- 街上的東西 ----------

function street(s: Shape, lamps: Shape, dx: number, dz: number, terrace: boolean): void {
  const tree = (x: number, z: number, k = 1) => {
    s.box(0.95, 0.06, 0.95, '#8a5a3b', { at: [x, GROUND, z] }, 0.02);
    // 風吹過來，樹梢輕輕晃
    s.stir({ act: 'sway', at: [x, GROUND + 0.5, z], axis: [0.017 / k, 0, 0.009 / k], rate: 1.05 }, () => leaves(x, z, k));
  };
  const leaves = (x: number, z: number, k: number) => {
    s.tube(0.09, 0.13, 1.5 * k, '#8a4b2a', { at: [x, GROUND, z] }, 10);
    s.ball(0.75 * k, 0.7 * k, 0.75 * k, '#37b85a', { at: [x, GROUND + 1.95 * k, z] }, 12);
    s.ball(0.52 * k, 0.5 * k, 0.52 * k, '#63d774', { at: [x + 0.25, GROUND + 2.4 * k, z + 0.2] }, 12);
    s.ball(0.45 * k, 0.42 * k, 0.45 * k, '#4cc967', { at: [x - 0.45, GROUND + 1.85 * k, z + 0.3] }, 10);
  };
  const lamp = (x: number, z: number) => {
    s.tube(0.1, 0.15, 0.25, '#34405e', { at: [x, GROUND, z] }, 10).tube(0.045, 0.06, 2.5, '#34405e', { at: [x, GROUND, z] }, 8);
    s.box(0.7, 0.05, 0.05, '#34405e', { at: [x, GROUND + 2.35, z] }, 0.01);
    for (const dx of [-0.32, 0.32]) {
      s.tube(0.03, 0.13, 0.1, '#34405e', { at: [x + dx, GROUND + 2.28, z] }, 10);
      lamps.ball(0.12, 0.14, 0.12, '#ffffff', { at: [x + dx, GROUND + 2.2, z] }, 10);
    }
  };
  tree(15.6 + dx, 1.4);
  // 露台旁邊要插陽傘，樹就不種了
  if (!terrace) tree(15.7 + dx, 6.2, 0.95);
  for (const x of [1.4, 5.6, 9.6, 13.4, 17.4]) if (x < 15 + dx) tree(x, -6.75, 0.8);
  tree(-1.8, 1.5, 0.95);
  tree(3.6, 9.0 + dz, 0.6);
  for (const [x, z] of [[15.9 + dx, 8.5], [15.7 + dx, -1.2], [-1.9, 9.1 + dz], [3.5, -6.6], [7.6, -6.6], [11.5, -6.6]] as const) lamp(x, z);

  // 消防栓、垃圾桶、郵筒
  s.tube(0.13, 0.15, 0.5, '#ff3b4e', { at: [15.9 + dx, GROUND, 5.0] }, 12).ball(0.14, 0.1, 0.14, '#ff3b4e', { at: [15.9 + dx, GROUND + 0.52, 5.0] }, 10);
  s.box(0.4, 0.06, 0.12, '#ffd23f', { at: [15.9 + dx, GROUND + 0.3, 5.0] }, 0.02);
  s.box(0.5, 0.95, 0.45, '#2f6fe0', { at: [15.2 + dx, GROUND, -1.3] }, 0.1).box(0.36, 0.06, 0.04, '#ffffff', { at: [15.2 + dx, GROUND + 0.68, -1.06] }, 0.01);

  // 店門前的露天座位
  for (const [x, color] of [[0.2, '#ff5c74'], [6.9, '#22b8a7']] as const) {
    const z = 8.75 + dz;
    s.tube(0.42, 0.42, 0.05, '#ffffff', { at: [x, GROUND + 0.62, z] }).tube(0.04, 0.04, 1.75, '#8a5a3b', { at: [x, GROUND, z] }, 8);
    s.stir({ act: 'sway', at: [x, GROUND + 0.7, z], axis: [0.03, 0.006, 0.018], rate: 1.5 }, () => {
      for (let i = 0; i < 8; i++) s.add(new THREE.SphereGeometry(1.02, 6, 5, (i / 8) * Math.PI * 2, Math.PI / 4, 0, 1.15), i % 2 ? '#ffffff' : color, { at: [x, GROUND + 1.32, z], scale: [1, 0.55, 1] });
    });
    for (const dx of [-0.75, 0.75]) {
      s.tube(0.2, 0.2, 0.06, color, { at: [x + dx, GROUND + 0.38, z] }, 12).tube(0.03, 0.1, 0.38, '#ffffff', { at: [x + dx, GROUND, z] }, 8);
    }
  }
  // 停腳踏車的架子：客人騎來的停在這裡
  for (const { x, z } of bikeRacks(14 + dx)) for (const side of [-0.09, 0.09]) {
    s.ring(0.17, 0.018, '#8fa3b8', { at: [x - 0.42, GROUND + 0.24, z + side] }, Math.PI);
    for (const end of [-0.17, 0.17]) s.tube(0.018, 0.018, 0.24, '#8fa3b8', { at: [x - 0.42 + end, GROUND, z + side] }, 7);
  }
  // 腳踏車
  const bike = new Shape();
  for (const x of [-0.42, 0.42]) bike.ring(0.27, 0.025, '#34405e', { at: [x, 0.29, 0] });
  bike.box(0.6, 0.04, 0.04, '#ff5c74', { at: [0.02, 0.48, 0], rot: [0, 0, 0.1] }, 0.01).box(0.04, 0.42, 0.04, '#ff5c74', { at: [-0.16, 0.28, 0], rot: [0, 0, 0.2] }, 0.01);
  bike.box(0.04, 0.5, 0.04, '#ff5c74', { at: [0.42, 0.29, 0], rot: [0, 0, 0.2] }, 0.01).box(0.2, 0.06, 0.12, '#5b3322', { at: [-0.25, 0.7, 0] }, 0.02);
  bike.box(0.05, 0.04, 0.4, '#34405e', { at: [0.32, 0.78, 0] }, 0.01).box(0.24, 0.18, 0.28, '#e0984f', { at: [0.5, 0.58, 0] }, 0.02);
  s.put(bike, { at: terrace ? [13 + dx, GROUND, -0.62] : [15.1 + dx, GROUND, 7.6], rot: [0, terrace ? 0.25 : 1.2, 0] });
}

// ---------- 貼圖 ----------

const sign =
  (text: string, color: string): Draw =>
  (ctx, w, h) => {
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.font = `bold 36px ${HAND}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2, w - 20);
  };

const cityWindow = (night: boolean): Draw => (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, night ? '#1d2054' : '#59c2ff');
  sky.addColorStop(0.8, night ? '#5a4d94' : '#dff5ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const towers = [['#b9c6f2', 0, 120, 60], ['#c9d4f7', 64, 160, 50], ['#b9c6f2', 118, 100, 66], ['#c9d4f7', 190, 178, 56], ['#b9c6f2', 250, 130, 100]] as const;
  for (const [color, x, height, width] of towers) {
    ctx.fillStyle = color;
    ctx.fillRect(x, h - height - 30, width, height + 30);
  }
  if (night) {
    ctx.fillStyle = 'rgba(24, 22, 74, .55)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff3c4';
    for (let i = 0; i < 24; i++) ctx.fillRect((i * 83) % w, (i * 37) % 90, 2, 2);
  }
  const houses = [['#ff9f7a', 0, 92, 84], ['#ffd166', 84, 118, 76], ['#7fd1b9', 160, 84, 88], ['#f58fb0', 248, 110, 110]] as const;
  for (const [color, x, height, width] of houses) {
    ctx.fillStyle = color;
    ctx.fillRect(x, h - height, width, height);
    if (night) {
      ctx.fillStyle = 'rgba(30, 26, 84, .6)';
      ctx.fillRect(x, h - height, width, height);
    }
    ctx.fillStyle = night ? '#ffd56b' : '#fff6df';
    for (let a = x + 10; a < x + width - 14; a += 24) for (let b = h - height + 12; b < h - 24; b += 28) ctx.fillRect(a, b, 13, 17);
  }
  ctx.fillStyle = night ? '#1f5a4c' : '#37b85a';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(i * 46, h, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = night ? 'rgba(255, 255, 255, .07)' : 'rgba(255, 255, 255, .25)';
  ctx.beginPath();
  ctx.moveTo(30, h);
  ctx.lineTo(120, 0);
  ctx.lineTo(170, 0);
  ctx.lineTo(80, h);
  ctx.fill();
};

/** 大熊玩偶 */
function teddy(s: Shape): void {
  const fur = '#e8a35c';
  const bear = new Shape()
    .ball(0.4, 0.42, 0.36, fur, { at: [0, 0.4, 0] })
    .ball(0.26, 0.28, 0.1, '#ffe0b8', { at: [0, 0.4, 0.3] })
    .ball(0.36, 0.33, 0.33, fur, { at: [0, 1.02, 0.02] })
    .ball(0.15, 0.11, 0.1, '#ffe0b8', { at: [0, 0.95, 0.31] })
    .ball(0.045, 0.035, 0.03, '#4a2418', { at: [0, 0.99, 0.4] }, 8);
  for (const side of [-1, 1]) {
    bear
      .ball(0.035, 0.045, 0.02, '#4a2418', { at: [side * 0.14, 1.08, 0.31] }, 8)
      .ball(0.12, 0.12, 0.07, fur, { at: [side * 0.27, 1.3, 0] })
      .ball(0.13, 0.13, 0.25, fur, { at: [side * 0.28, 0.14, 0.36] })
      .ball(0.11, 0.24, 0.12, fur, { at: [side * 0.42, 0.52, 0.12], rot: [0, 0, side * 0.5] })
      .ball(0.13, 0.08, 0.05, '#ff3f5e', { at: [side * 0.1, 0.74, 0.33], rot: [0, 0, -side * 0.3] }, 10);
  }
  s.put(bear, { rot: [0, -0.1, 0] });
}
