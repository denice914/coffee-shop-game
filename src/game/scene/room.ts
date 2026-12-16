// 店面場景：房間、吧台、家具。店外的景色在各個地點的檔案（例如 city.ts）。大小和桌數看 Layout，配色和擺設看 Theme。
import * as THREE from 'three';
import { COUNTER_HEIGHT, COUNTER_Y, DOOR, SOFA_OFFSET, WALL, type Item, type Layout, type Station } from '../layout.ts';
import { isBase, type SaleKind } from '../furniture.ts';
import { foodShape } from './food.ts';
import type { Build } from './parts.ts';
import type { Theme } from './place.ts';
import { STAR_MODELS } from './stars.ts';
import { SWEET_MODELS } from './sweets.ts';
import { HAND, Shape, paint, picture, type Draw } from './shape.ts';

const WOOD = '#a65a2e';
const WOOD_DARK = '#6b3420';
const WOOD_LIGHT = '#e0984f';
const GOLD = '#ffc53d';

const lampsOf = ({ stations: { drink, dessert } }: Layout) => [drink.left - 0.45, drink.right + 0.4, dessert.right + 0.8];
/** 窗戶開在甜點吧台後面，吧台越長窗戶越多。 */
const windowsOf = ({ stations: { dessert } }: Layout) =>
  Array.from({ length: Math.floor((dessert.right - dessert.left) / 2) }, (_, i) => dessert.left + 1.45 + i * 2.2);

export interface Room {
  root: THREE.Group;
  /** 晚上會亮起來的燈泡 */
  glow: THREE.Material;
  ember: THREE.Material;
  /** 窗外的景色，白天和晚上各一組 */
  views: { day: THREE.Group; night: THREE.Group };
}

/** view 是從店內窗戶看出去的景色，跟著地點換。 */
export function buildRoom(layout: Layout, theme: Theme, view: (night: boolean) => Draw): Room {
  const root = new THREE.Group();
  const glow = new THREE.MeshStandardMaterial({ color: '#fff0b8', emissive: '#ffc45c', emissiveIntensity: 0.5 });
  const ember = new THREE.MeshStandardMaterial({ color: '#ff7a1a', emissive: '#ff5a0a', emissiveIntensity: 1.4 });

  const fixed = new Shape();
  walls(fixed, layout, theme);
  backdrop(fixed, layout.stations.drink, theme.backdrop);
  drinkBar(fixed, layout.stations.drink, theme.drinkBar);
  dessertBar(fixed, layout.stations.dessert, theme.dessertBar);
  if (theme.oven) oven(fixed);
  extras(fixed, layout);
  theme.decorate(fixed);

  const bulbs = new Shape().ball(0.11, 0.13, 0.11, '#ffffff', { at: [0.3, 2.0, 4.6] });
  for (const x of lampsOf(layout)) bulbs.ball(0.13, 0.15, 0.13, '#ffffff', { at: [x, 2.02, 0.32] });
  const fire = new Shape()
    .ball(0.3, 0.1, 0.1, '#ffffff', { at: [0.8, 0.56, 2.24] })
    .ball(0.13, 0.22, 0.06, '#ffffff', { at: [0.72, 0.66, 2.24] })
    .ball(0.09, 0.16, 0.06, '#ffffff', { at: [0.95, 0.63, 2.25] });

  const windows = (night: boolean) => new THREE.Group().add(...windowsOf(layout).map((x) => picture(1.85, 1.35, [x, 1.2, 0.06], 350, 270, view(night))));
  const views = { day: windows(false), night: windows(true) };
  root.add(
    views.day,
    views.night,
    floor(layout, theme),
    fixed.mesh(),
    picture(2.1, 1.05, [3.75, 1.28, 0.2], 420, 210, chalkboard),
    glassCase(layout.stations.dessert.center),
    new THREE.Mesh(bulbs.geometry(), glow),
  );
  if (theme.oven) root.add(new THREE.Mesh(fire.geometry(), ember));
  return { root, glow, ember, views };
}

// ---------- 地板 ----------

function floor({ width, depth, stations }: Layout, theme: Theme): THREE.Mesh {
  // 大店面用稍低的解析度，貼圖才不會超過手機的上限。
  const px = width > 16 ? 104 : 128;
  const [light, dark] = theme.floor;
  const texture = paint(width * px, Math.round(depth * px), (ctx) => {
    const tile = 0.72 * px;
    for (let j = 0; j * tile < depth * px; j++) {
      for (let i = 0; i * tile < width * px; i++) {
        const shift = ((i * 7 + j * 13) % 5) - 2;
        ctx.fillStyle = (i + j) % 2 === 0 ? `hsl(${light[0]}, ${light[1]}%, ${light[2] + shift * 0.7}%)` : `hsl(${dark[0]}, ${dark[1]}%, ${dark[2] + shift}%)`;
        ctx.fillRect(i * tile, j * tile, tile, tile);
        ctx.fillStyle = 'rgba(255, 255, 255, .28)';
        ctx.fillRect(i * tile, j * tile, tile, 2);
        ctx.fillStyle = 'rgba(90, 40, 30, .22)';
        ctx.fillRect(i * tile, (j + 1) * tile - 2, tile, 2);
        ctx.fillRect((i + 1) * tile - 2, j * tile, 2, tile);
      }
    }
    // 吧台底下和牆邊的柔和陰影，先畫在地板上，比即時計算省很多。
    const shade = (x: number, z: number, w: number, d: number, blur = 0.3, alpha = 0.55) => {
      ctx.save();
      ctx.shadowColor = `rgba(70, 25, 35, ${alpha})`;
      ctx.shadowBlur = blur * px;
      ctx.shadowOffsetX = 10000;
      ctx.fillRect((x - w / 2) * px - 10000, (z - d / 2) * px, w * px, d * px);
      ctx.restore();
    };
    shade(width / 2, 0, width, 0.25, 0.5);
    shade(0, depth / 2, 0.25, depth, 0.5);
    for (const { left, right } of Object.values(stations)) shade((left + right) / 2, COUNTER_Y, right - left, 0.9);
    if (theme.oven) shade(0.8, 1.6, 1.5, 1.8);
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.45 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(width / 2, 0, depth / 2);
  mesh.receiveShadow = true;
  return mesh;
}

// ---------- 牆 ----------

function walls(s: Shape, layout: Layout, theme: Theme): void {
  const { width, depth } = layout;
  const wall = WALL;
  const TRIM = theme.trim;
  // 後牆
  s.box(width + 0.5, wall, 0.25, theme.wall, { at: [width / 2, 0, -0.125] }, 0.02);
  s.box(width, 0.95, 0.08, '#ffffff', { at: [width / 2, 0, 0.03] }, 0.02);
  for (let x = 0.35; x < width; x += 0.7) s.box(0.5, 0.62, 0.04, theme.panel, { at: [x, 0.16, 0.07] }, 0.02);
  s.box(width, 0.09, 0.14, WOOD, { at: [width / 2, 0.95, 0.05] }, 0.02);
  s.box(width + 0.5, 0.16, 0.4, TRIM, { at: [width / 2, wall, -0.1] }, 0.04);

  // 左牆，門口留空
  const doorFrom = DOOR.y - 0.75;
  const doorTo = DOOR.y + 0.75;
  s.box(0.25, wall, doorFrom, theme.side, { at: [-0.125, 0, doorFrom / 2] }, 0.02);
  s.box(0.25, wall, depth - doorTo, theme.side, { at: [-0.125, 0, (doorTo + depth) / 2] }, 0.02);
  s.box(0.25, 0.7, 1.5, theme.side, { at: [-0.125, wall - 0.7, DOOR.y] }, 0.02);
  s.box(0.08, 0.95, doorFrom, '#ffffff', { at: [0.03, 0, doorFrom / 2] }, 0.02);
  s.box(0.14, 0.09, doorFrom, WOOD, { at: [0.05, 0.95, doorFrom / 2] }, 0.02);
  s.box(0.4, 0.16, depth + 0.3, TRIM, { at: [-0.1, wall, depth / 2] }, 0.04);
  for (const z of [doorFrom, doorTo]) s.box(0.36, 2.3, 0.14, TRIM, { at: [-0.1, 0, z] }, 0.03);
  s.box(0.36, 0.16, 1.64, TRIM, { at: [-0.1, 2.26, DOOR.y] }, 0.03);
  s.box(1.1, 0.03, 1.2, '#ff5c74', { at: [0.5, 0, DOOR.y] }, 0.02);
  s.box(0.9, 0.035, 1, '#ff8fa0', { at: [0.5, 0, DOOR.y] }, 0.02);

  // 窗框（窗景是貼圖）和窗台小花
  for (const x of windowsOf(layout)) {
    for (const y of [1.1, 2.53]) s.box(2.0, 0.12, 0.2, '#ffffff', { at: [x, y, 0.08] }, 0.03);
    for (const dx of [-0.94, 0, 0.94]) s.box(dx ? 0.12 : 0.06, 1.45, 0.17, '#ffffff', { at: [x + dx, 1.14, 0.08] }, 0.02);
    s.box(1.9, 0.05, 0.14, '#ffffff', { at: [x, 1.85, 0.08] }, 0.02);
    s.box(1.5, 0.15, 0.2, '#ff8b3d', { at: [x, 1.2, 0.24] }, 0.04);
    for (let i = 0; i < 7; i++) {
      s.ball(0.1, 0.1, 0.1, '#3fc45e', { at: [x - 0.62 + i * 0.205, 1.4, 0.25] }, 8);
      s.ball(0.055, 0.055, 0.055, ['#ff4d7d', '#ffd93b', '#ffffff'][i % 3]!, { at: [x - 0.62 + i * 0.205, 1.49, 0.29] }, 8);
    }
  }
  // 壁燈
  for (const x of lampsOf(layout)) {
    s.box(0.12, 0.3, 0.08, GOLD, { at: [x, 1.62, 0.08] }, 0.02);
    s.tube(0.03, 0.03, 0.22, GOLD, { at: [x, 1.8, 0.1], rot: [1.2, 0, 0] }, 8);
    s.tube(0.07, 0.1, 0.08, GOLD, { at: [x, 1.84, 0.32] }, 12);
  }
  s.tube(0.07, 0.1, 0.08, GOLD, { at: [0.3, 1.84, 4.6] }, 12).box(0.3, 0.05, 0.06, GOLD, { at: [0.15, 1.82, 4.6] }, 0.02);
  // 左牆層架和瓶罐
  const jars = ['#ff5f7e', '#2fc4b2', '#ffc629', '#7a6cff', '#ff8a3d'];
  [1.35, 1.95].forEach((y, row) => {
    s.box(0.34, 0.06, 1.3, WOOD, { at: [0.2, y, 3.55] }, 0.02);
    for (let i = 0; i < 5; i++) {
      const z = 3.05 + i * 0.25;
      s.tube(0.085, 0.085, 0.2, jars[(i + row * 2) % 5]!, { at: [0.2, y + 0.06, z] }, 12);
      s.tube(0.07, 0.09, 0.05, '#ffffff', { at: [0.2, y + 0.26, z] }, 12);
    }
  });
}

/** 飲品吧台後面的造型牆。 */
function backdrop(s: Shape, { left, right }: Station, [color, stripe]: Theme['backdrop']): void {
  s.box(right - left + 0.1, 2.75, 0.1, color, { at: [(left + right) / 2, 0, 0.07] }, 0.04);
  for (let x = left + 0.2; x < right; x += 0.4) s.box(0.2, 2.6, 0.03, stripe, { at: [x, 0.05, 0.125] }, 0.01);
  const scallops = Math.round((right - left) / 0.62);
  for (let i = 0; i < scallops; i++) {
    const x = left + 0.3 + i * 0.62;
    s.ball(0.36, 0.22, 0.07, '#ffffff', { at: [x, 2.72, 0.2] }, 14);
    s.ball(0.36, 0.22, 0.07, stripe, { at: [x, 2.56, 0.17] }, 14);
  }
  s.box(2.28, 1.22, 0.07, WOOD_DARK, { at: [3.75, 1.2, 0.14] }, 0.04);
  // 右邊掛架與杯子
  for (const y of [1.62, 2.12]) s.box(1.3, 0.06, 0.28, '#ffffff', { at: [5.85, y, 0.27] }, 0.02);
  for (let i = 0; i < 5; i++) {
    const x = 5.35 + i * 0.25;
    s.tube(0.085, 0.06, 0.14, ['#ffd23f', '#ffffff', '#35c9b5', '#ffffff', '#ff5f7e'][i]!, { at: [x, 1.68, 0.28] }, 12);
    s.tube(0.07, 0.07, 0.2, ['#8a4b2a', '#3fae5a', '#ff8a3d', '#7a6cff', '#8a4b2a'][i]!, { at: [x, 2.18, 0.28] }, 12);
  }
}

// ---------- 吧台 ----------

function counter(s: Shape, left: number, right: number, front: string, panel: string): void {
  const w = right - left;
  const x = (left + right) / 2;
  const h = COUNTER_HEIGHT;
  s.box(w, 0.12, 0.8, WOOD_DARK, { at: [x, 0, COUNTER_Y] }, 0.02);
  s.box(w, h - 0.2, 0.86, front, { at: [x, 0.1, COUNTER_Y] }, 0.06);
  const count = Math.round(w / 0.62);
  for (let i = 0; i < count; i++) {
    const px = left + ((i + 0.5) * w) / count;
    s.box(w / count - 0.12, 0.46, 0.05, panel, { at: [px, 0.2, COUNTER_Y + 0.43] }, 0.03);
    s.ball(0.05, 0.05, 0.03, GOLD, { at: [px, 0.43, COUNTER_Y + 0.47] }, 10);
  }
  // 檯面下的蕾絲邊
  for (let i = 0; i < count * 2; i++) {
    s.ball(w / count / 4, 0.1, 0.06, '#ffffff', { at: [left + ((i + 0.5) * w) / count / 2, h - 0.12, COUNTER_Y + 0.43] }, 12);
  }
  s.box(w + 0.16, 0.1, 1.04, '#fff6ea', { at: [x, h - 0.1, COUNTER_Y] }, 0.04);
}

function drinkBar(s: Shape, { left, right, slots }: Station, [front, panel]: Theme['drinkBar']): void {
  const y = COUNTER_HEIGHT;
  counter(s, left, right, front, panel);
  const machine = new Shape()
    .box(0.95, 0.12, 0.6, '#394056', {}, 0.04)
    .box(0.95, 0.5, 0.3, '#ff3f5e', { at: [0, 0.1, -0.15] }, 0.08)
    .box(0.99, 0.2, 0.6, '#ff3f5e', { at: [0, 0.5, 0] }, 0.08)
    .box(0.8, 0.05, 0.4, '#e6ecf2', { at: [0, 0.7, 0] }, 0.02)
    .box(0.8, 0.09, 0.03, '#ffffff', { at: [0, 0.56, 0.3] }, 0.02)
    .tube(0.07, 0.05, 0.1, '#ffffff', { at: [-0.22, 0.12, 0.14] }, 12)
    .tube(0.07, 0.05, 0.1, '#ffd23f', { at: [0.2, 0.75, 0] }, 12)
    .tube(0.07, 0.05, 0.1, '#ffffff', { at: [0, 0.75, 0.05] }, 12)
    .tube(0.07, 0.05, 0.1, '#35c9b5', { at: [-0.2, 0.75, 0] }, 12);
  for (const x of [-0.22, 0.22]) {
    machine.tube(0.065, 0.05, 0.12, '#dfe6ee', { at: [x, 0.4, 0.14] }, 12);
    machine.box(0.05, 0.04, 0.22, '#2b2f3f', { at: [x, 0.42, 0.28] }, 0.015);
  }
  const grinder = new Shape()
    .box(0.26, 0.3, 0.3, '#2fb7a5', {}, 0.05)
    .tube(0.17, 0.08, 0.26, '#8a4b2a', { at: [0, 0.3, 0] })
    .tube(0.18, 0.18, 0.04, '#394056', { at: [0, 0.55, 0] });
  const teapot = new Shape()
    .ball(0.17, 0.15, 0.17, '#ffffff', { at: [0, 0.15, 0] })
    .tube(0.025, 0.04, 0.2, '#ffffff', { at: [0.13, 0.14, 0], rot: [0, 0, -0.9] }, 10)
    .ring(0.1, 0.02, GOLD, { at: [-0.17, 0.16, 0] })
    .ball(0.04, 0.04, 0.04, GOLD, { at: [0, 0.31, 0] }, 10);
  s.put(machine, { at: [3.15, y, COUNTER_Y - 0.08] });
  s.put(grinder, { at: [3.95, y, COUNTER_Y - 0.15] });
  s.put(teapot, { at: [4.42, y, COUNTER_Y + 0.1] });
  for (const x of slots) slotTray(s, x, '#ffd23f');
}

function dessertBar(s: Shape, { left, right, slots, center }: Station, [front, panel]: Theme['dessertBar']): void {
  const y = COUNTER_HEIGHT;
  counter(s, left, right, front, panel);
  s.box(1.75, 0.06, 0.7, WOOD_LIGHT, { at: [center, y, COUNTER_Y] }, 0.02);
  s.box(1.6, 0.03, 0.4, '#ffffff', { at: [center, y + 0.36, COUNTER_Y - 0.1] }, 0.01);
  const lower = ['cake', 'pudding', 'cookie', 'cake'] as const;
  const upper = ['cookie', 'cake', 'pudding', 'cookie'] as const;
  for (let i = 0; i < 4; i++) {
    const x = center - 0.6 + i * 0.4;
    s.put(foodShape(lower[i]!), { at: [x, y + 0.06, COUNTER_Y + 0.12], scale: [0.9, 0.9, 0.9] });
    s.put(foodShape(upper[i]!), { at: [x, y + 0.39, COUNTER_Y - 0.1], scale: [0.75, 0.75, 0.75] });
  }
  for (const x of slots) slotTray(s, x, '#ff86a8');
}

function slotTray(s: Shape, x: number, color: string): void {
  s.box(0.66, 0.035, 0.56, color, { at: [x, COUNTER_HEIGHT, COUNTER_Y + 0.1] }, 0.015);
  s.box(0.56, 0.04, 0.46, '#ffffff', { at: [x, COUNTER_HEIGHT, COUNTER_Y + 0.1] }, 0.015);
}

function glassCase(x: number): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.72, 0.66),
    new THREE.MeshStandardMaterial({ color: '#dff8ff', transparent: true, opacity: 0.22, roughness: 0.05 }),
  );
  mesh.position.set(x, COUNTER_HEIGHT + 0.42, COUNTER_Y);
  return mesh;
}

// ---------- 磚窯 ----------

function oven(s: Shape): void {
  const colors = ['#e2643f', '#d2512f', '#f07c4f', '#c74a2c', '#ea7247'];
  const [cx, cz, w, d] = [0.8, 1.5, 1.4, 1.5];
  const front = cz + d / 2;
  s.box(w - 0.04, 1.75, d - 0.04, '#f3c9a0', { at: [cx, 0, cz] }, 0.02);
  const open = (x: number, y: number) => Math.abs(x - cx) < 0.44 && y > 0.45 && y < 1.05 + 0.25 * Math.cos((x - cx) * 3);
  for (let row = 0; row < 12; row++) {
    const y = row * 0.145 + 0.01;
    for (let i = 0; i < 6; i++) {
      const x = cx - w / 2 + 0.06 + i * 0.28 + (row % 2) * 0.1;
      if (x > cx + w / 2 - 0.05 || open(x, y + 0.07)) continue;
      s.box(0.25, 0.12, 0.07, colors[(i * 3 + row * 2) % 5]!, { at: [x, y, front] }, 0.015);
    }
    for (let i = 0; i < 5; i++) {
      const z = cz - d / 2 + 0.16 + i * 0.28 + (row % 2) * 0.08;
      s.box(0.07, 0.12, 0.25, colors[(i * 2 + row * 3) % 5]!, { at: [cx + w / 2, y, z] }, 0.015);
    }
  }
  // 爐口：黑色內部和石拱
  s.box(0.86, 0.75, 0.06, '#3a1a16', { at: [cx, 0.45, front - 0.02] }, 0.02);
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    s.box(0.2, 0.17, 0.14, i % 2 ? '#ffe0b3' : '#ffd08f', {
      at: [cx + Math.cos(a) * 0.5, 0.88 + Math.sin(a) * 0.4, front + 0.04],
      rot: [0, 0, a - Math.PI / 2],
    }, 0.03);
  }
  s.box(1.5, 0.1, 0.4, '#ffe0b3', { at: [cx, 0.38, front + 0.1] }, 0.03);
  s.box(w + 0.16, 0.13, d + 0.16, '#ffe0b3', { at: [cx, 1.75, cz] }, 0.03);
  s.box(0.75, 1.15, 0.75, '#d9583a', { at: [cx - 0.2, 1.88, cz - 0.2] }, 0.03);
  for (let i = 0; i < 3; i++) s.ball(0.15, 0.09, 0.1, '#f0a04b', { at: [cx - 0.36 + i * 0.36, 0.55, front + 0.2] }, 12);
  s.tube(0.12, 0.1, 0.22, '#ffc629', { at: [cx, 1.88, cz + 0.55] }, 14);
  s.tube(0.12, 0.1, 0.22, '#2fc4b2', { at: [cx + 0.45, 1.88, cz + 0.55] }, 14);
}

// ---------- 座位 ----------

function seatSet(s: Shape, x: number, z: number, index: number, theme: Theme): void {
  const { cushion, pillow } = theme.sofas[index % theme.sofas.length]!;
  // 地毯
  s.box(2.15, 0.025, 1.95, '#ffffff', { at: [x - 0.4, 0, z] }, 0.01);
  s.box(2.0, 0.03, 1.8, theme.rugs[index % 2]!, { at: [x - 0.4, 0, z] }, 0.01);

  // 沙發：木框、坐墊、靠背、扶手、抱枕
  const sx = x + SOFA_OFFSET;
  s.box(0.88, 0.2, 1.62, WOOD_DARK, { at: [sx, 0.1, z] }, 0.04);
  for (const dx of [-0.36, 0.36]) {
    for (const dz of [-0.7, 0.7]) s.tube(0.04, 0.03, 0.12, GOLD, { at: [sx + dx, 0, z + dz] }, 10);
  }
  for (const dz of [-0.36, 0.36]) {
    s.box(0.72, 0.2, 0.7, cushion, { at: [sx + 0.08, 0.28, z + dz] }, 0.08);
    s.box(0.24, 0.56, 0.7, cushion, { at: [sx - 0.3, 0.42, z + dz], rot: [0, 0, 0.12] }, 0.1);
  }
  s.box(0.14, 0.78, 1.62, WOOD_DARK, { at: [sx - 0.46, 0.14, z] }, 0.05);
  for (const dz of [-0.83, 0.83]) {
    s.box(0.86, 0.5, 0.16, cushion, { at: [sx, 0.16, z + dz] }, 0.07);
    s.box(0.9, 0.07, 0.2, WOOD_DARK, { at: [sx, 0.64, z + dz] }, 0.03);
  }
  s.box(0.12, 0.32, 0.34, pillow, { at: [sx - 0.08, 0.48, z - 0.52], rot: [0.12, 0.3, 0.3] }, 0.06);

  // 桌子和小花瓶
  s.box(0.84, 0.08, 1.3, WOOD_LIGHT, { at: [x, 0.6, z] }, 0.04);
  s.box(0.7, 0.085, 1.16, '#f2b26b', { at: [x, 0.6, z] }, 0.03);
  for (const dx of [-0.3, 0.3]) {
    for (const dz of [-0.5, 0.5]) s.tube(0.045, 0.035, 0.6, WOOD, { at: [x + dx, 0, z + dz] }, 10);
  }
  const [vx, vz] = [x + 0.12, z - 0.48];
  s.tube(0.05, 0.065, 0.14, '#ffffff', { at: [vx, 0.68, vz] }, 12);
  s.tube(0.01, 0.01, 0.14, '#3fae5a', { at: [vx, 0.8, vz] }, 6);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    s.ball(0.035, 0.035, 0.025, pillow, { at: [vx + Math.cos(a) * 0.045, 0.96 + Math.sin(a) * 0.045, vz] }, 8);
  }
  s.ball(0.025, 0.025, 0.025, '#ffffff', { at: [vx, 0.96, vz + 0.03] }, 8);

  // 對面的小圓凳
  const [ox, oz] = [x + 0.72, z + 0.15];
  s.tube(0.23, 0.23, 0.1, cushion, { at: [ox, 0.36, oz] }).tube(0.2, 0.2, 0.05, WOOD, { at: [ox, 0.32, oz] });
  for (let i = 0; i < 3; i++) s.tube(0.03, 0.025, 0.33, WOOD, { at: [ox + Math.cos(i * 2.1) * 0.14, 0, oz + Math.sin(i * 2.1) * 0.14] }, 8);
}

// ---------- 可以搬動的家具 ----------

const POTS = ['#ffffff', '#ff5c74', '#ffd23f'];

const MODELS: Record<SaleKind, Build> = { ...SWEET_MODELS, ...STAR_MODELS };

export interface ItemObject {
  root: THREE.Group;
  /** 貨架上的裝飾；擺了商品就藏起來 */
  deco: THREE.Object3D | null;
}

/** 一件家具的模型，中心在原點；index 是同類裡的第幾件，用來換顏色；glow 是晚上會亮的材質。 */
export function itemObject({ kind }: Pick<Item, 'kind'>, index: number, theme: Theme, glow: THREE.Material): ItemObject {
  const s = new Shape();
  const group = new THREE.Group();
  if (!isBase(kind)) {
    const light = new Shape();
    const extra = new Shape();
    MODELS[kind](s, light, extra);
    if (!light.empty) group.add(new THREE.Mesh(light.geometry(), glow));
    const deco = extra.empty ? null : extra.mesh();
    if (deco) group.add(deco);
    group.add(s.mesh());
    return { root: group, deco };
  }
  if (kind === 'table') seatSet(s, 0, 0, index, theme);
  else if (kind === 'planter') planter(s, 0, 0);
  else if (kind === 'plant') pot(s, 0, 0, 0.9, POTS[index % POTS.length]!);
  else if (kind === 'piano') pianoShape(s);
  else if (kind === 'mascot') theme.mascot(s);
  else {
    s.box(0.06, 1.2, 0.06, WOOD, { at: [-0.1, 0, -0.43], rot: [0.12, 0.25, 0] }, 0.015);
    s.box(0.72, 1.28, 0.05, WOOD, { at: [-0.01, 0, -0.04], rot: [-0.2, 0.25, 0] }, 0.03);
    group.add(picture(0.62, 0.8, [0, 0.42, 0], 186, 240, easelMenu, [-0.2, 0.25, 0]));
  }
  group.add(s.mesh());
  return { root: group, deco: null };
}

function pianoShape(s: Shape): void {
  const piano = new Shape()
    .box(1.5, 1.0, 0.5, '#ff6f91', { at: [0, 0.08, -0.2] }, 0.06)
    .box(1.6, 0.08, 0.6, '#ffffff', { at: [0, 1.06, -0.2] }, 0.03)
    .box(1.5, 0.12, 0.45, '#ff6f91', { at: [0, 0.55, 0.2] }, 0.04)
    .box(1.34, 0.04, 0.26, '#ffffff', { at: [0, 0.66, 0.26] }, 0.01)
    .box(0.5, 0.3, 0.03, '#fff8e6', { at: [0, 0.8, 0.08], rot: [-0.2, 0, 0] }, 0.01)
    .tube(0.22, 0.22, 0.1, '#ffd23f', { at: [0, 0.42, 0.85] })
    .tube(0.04, 0.16, 0.42, WOOD, { at: [0, 0, 0.85] })
    .tube(0.07, 0.05, 0.18, '#22b8a7', { at: [0.5, 1.14, -0.2] }, 12)
    .ball(0.13, 0.13, 0.13, '#ff5c8a', { at: [0.5, 1.4, -0.2] }, 10);
  for (let i = 0; i < 12; i++) {
    if (i % 7 !== 2 && i % 7 !== 6) piano.box(0.05, 0.03, 0.15, '#2b2233', { at: [-0.58 + i * 0.106, 0.69, 0.2] }, 0.008);
  }
  for (const dx of [-0.66, 0.66]) piano.box(0.1, 0.55, 0.1, GOLD, { at: [dx, 0, 0.34] }, 0.03);
  s.put(piano, { rot: [0, -Math.PI / 2, 0] });
}

// ---------- 其他擺設 ----------

function pot(s: Shape, x: number, z: number, k: number, color: string): void {
  s.tube(0.24 * k, 0.17 * k, 0.36 * k, color, { at: [x, 0, z] }).tube(0.26 * k, 0.26 * k, 0.06 * k, color, { at: [x, 0.33 * k, z] });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const lean = 0.35 + (i % 3) * 0.28;
    s.ball(0.09 * k, 0.34 * k, 0.035 * k, i % 2 ? '#2fbf5b' : '#57d66b', {
      at: [x + Math.cos(a) * lean * 0.34 * k, (0.72 - lean * 0.14) * k, z + Math.sin(a) * lean * 0.34 * k],
      rot: [Math.sin(a) * lean, -a, -Math.cos(a) * lean],
    }, 10);
  }
}

/** 兩層花架，用來隔開走道。 */
function planter(s: Shape, x: number, z: number): void {
  for (const dx of [-0.5, 0.5]) s.box(0.05, 0.75, 0.3, WOOD_DARK, { at: [x + dx, 0, z] }, 0.015);
  for (const y of [0.2, 0.55]) {
    s.box(1.05, 0.16, 0.3, '#ffffff', { at: [x, y, z] }, 0.03);
    for (let i = 0; i < 6; i++) {
      const px = x - 0.42 + i * 0.168;
      s.ball(0.11, 0.11, 0.13, i % 2 ? '#35c25c' : '#62db70', { at: [px, y + 0.2, z] }, 9);
      if (i % 2) s.ball(0.045, 0.045, 0.045, y > 0.4 ? '#ff5c8a' : '#ffd23f', { at: [px, y + 0.3, z + 0.05] }, 8);
    }
  }
}

/** 每個地點都有、不能搬的擺設 */
function extras(s: Shape, { width, stations, trash }: Layout): void {
  pot(s, width - 0.5, 0.55, 1.5, '#ff8a3d');
  pot(s, stations.drink.right + 0.3, 0.55, 1.1, '#ffd23f');

  // 垃圾桶
  s.tube(0.27, 0.22, 0.62, '#5b7cff', { at: [trash.x, 0, trash.y] });
  s.tube(0.29, 0.29, 0.07, '#3f59d6', { at: [trash.x, 0.6, trash.y] }).ball(0.26, 0.12, 0.26, '#7d97ff', { at: [trash.x, 0.66, trash.y] });
  s.ball(0.05, 0.05, 0.05, GOLD, { at: [trash.x, 0.8, trash.y] }, 10);

  // 掛旗
  const flags = ['#ff5c74', '#ffd23f', '#22b8a7', '#6b7cff', '#ff8a3d'];
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    s.tube(0.11, 0, 0.24, flags[i % 5]!, { at: [stations.dessert.left + 0.3 + t * (stations.dessert.right - stations.dessert.left + 0.6), 2.6 - Math.sin(t * Math.PI) * 0.2, 0.34], scale: [1, 1, 0.15] }, 3);
  }
}

// ---------- 貼圖 ----------


const chalkboard: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#2f5d50';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `bold 44px ${HAND}`;
  ctx.fillText('今日推薦', w / 2, 60);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 9]);
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ['☕', '🍰', '🍵'].forEach((icon, i) => {
    ctx.fillStyle = '#ffffff';
    ctx.font = '58px sans-serif';
    ctx.fillText(icon, 90 + i * 120, 135);
    ctx.fillStyle = ['#ffd23f', '#ff9ebb', '#8ff0c0'][i]!;
    ctx.font = `bold 28px ${HAND}`;
    ctx.fillText(['30', '50', '45'][i]!, 90 + i * 120, 180);
  });
};

const easelMenu: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#fff8e8';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4d6d';
  ctx.font = `bold 38px ${HAND}`;
  ctx.fillText('營業中', w / 2, 56);
  ctx.font = '92px sans-serif';
  ctx.fillText('☕', w / 2, 165);
  ctx.fillStyle = '#22a595';
  ctx.font = `bold 28px ${HAND}`;
  ctx.fillText('歡迎光臨', w / 2, 220);
};

