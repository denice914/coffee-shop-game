// 店面場景：房間、吧台、家具、窗外庭院。目前是固定擺設，P3 改成玩家自己擺。
import * as THREE from 'three';
import { COUNTER_HEIGHT, COUNTER_Y, DOOR, ROOM, SOFA_OFFSET, STATIONS, TABLES, TRASH } from '../layout.ts';
import { foodShape } from './food.ts';
import { Shape, paint, type Vec } from './shape.ts';

const WOOD = '#a65a2e';
const WOOD_DARK = '#6b3420';
const WOOD_LIGHT = '#e0984f';
const GOLD = '#ffc53d';
const PINK = '#ff7fa5';
const PINK_LIGHT = '#ffb8cd';
const LAMPS = [1.95, 7.1, 12.4];
const WINDOWS = [8.75, 10.95];

export interface Room {
  root: THREE.Group;
  /** 晚上會亮起來的燈泡 */
  glow: THREE.Material;
  ember: THREE.Material;
}

export function buildRoom(): Room {
  const root = new THREE.Group();
  const glow = new THREE.MeshStandardMaterial({ color: '#fff0b8', emissive: '#ffc45c', emissiveIntensity: 0.5 });
  const ember = new THREE.MeshStandardMaterial({ color: '#ff7a1a', emissive: '#ff5a0a', emissiveIntensity: 1.4 });

  const fixed = new Shape();
  walls(fixed);
  pinkBackdrop(fixed);
  drinkBar(fixed);
  dessertBar(fixed);
  oven(fixed);
  TABLES.forEach((t, i) => seatSet(fixed, t.x, t.y, i));
  extras(fixed);

  const bulbs = new Shape().ball(0.11, 0.13, 0.11, '#ffffff', { at: [0.3, 2.0, 4.6] });
  for (const x of LAMPS) bulbs.ball(0.13, 0.15, 0.13, '#ffffff', { at: [x, 2.02, 0.32] });
  const fire = new Shape()
    .ball(0.3, 0.1, 0.1, '#ffffff', { at: [0.8, 0.56, 2.24] })
    .ball(0.13, 0.22, 0.06, '#ffffff', { at: [0.72, 0.66, 2.24] })
    .ball(0.09, 0.16, 0.06, '#ffffff', { at: [0.95, 0.63, 2.25] });

  root.add(
    floor(),
    garden(),
    fixed.mesh(),
    picture(2.1, 1.05, [3.75, 1.28, 0.2], 420, 210, chalkboard),
    ...WINDOWS.map((x) => picture(1.85, 1.35, [x, 1.2, 0.06], 350, 270, windowView)),
    picture(0.62, 0.8, [2.0, 0.42, 7.18], 186, 240, easelMenu, [-0.2, 0.25, 0]),
    glassCase(),
    new THREE.Mesh(bulbs.geometry(), glow),
    new THREE.Mesh(fire.geometry(), ember),
  );
  return { root, glow, ember };
}

// ---------- 地板與外面 ----------

function floor(): THREE.Mesh {
  const px = 128;
  const texture = paint(ROOM.width * px, Math.round(ROOM.depth * px), (ctx) => {
    const tile = 0.72 * px;
    for (let j = 0; j * tile < ROOM.depth * px; j++) {
      for (let i = 0; i * tile < ROOM.width * px; i++) {
        const shift = ((i * 7 + j * 13) % 5) - 2;
        ctx.fillStyle = (i + j) % 2 === 0 ? `hsl(36, 92%, ${86 + shift * 0.7}%)` : `hsl(12, 30%, ${54 + shift}%)`;
        ctx.fillRect(i * tile, j * tile, tile, tile);
        ctx.fillStyle = 'rgba(255, 255, 255, .28)';
        ctx.fillRect(i * tile, j * tile, tile, 2);
        ctx.fillStyle = 'rgba(90, 40, 30, .22)';
        ctx.fillRect(i * tile, (j + 1) * tile - 2, tile, 2);
        ctx.fillRect((i + 1) * tile - 2, j * tile, 2, tile);
      }
    }
    // 家具底下和牆邊的柔和陰影，先畫在地板上，比即時計算省很多。
    const shade = (x: number, z: number, w: number, d: number, blur = 0.3, alpha = 0.55) => {
      ctx.save();
      ctx.shadowColor = `rgba(70, 25, 35, ${alpha})`;
      ctx.shadowBlur = blur * px;
      ctx.shadowOffsetX = 10000;
      ctx.fillRect((x - w / 2) * px - 10000, (z - d / 2) * px, w * px, d * px);
      ctx.restore();
    };
    shade(ROOM.width / 2, 0, ROOM.width, 0.25, 0.5);
    shade(0, ROOM.depth / 2, 0.25, ROOM.depth, 0.5);
    for (const { left, right } of Object.values(STATIONS)) shade((left + right) / 2, COUNTER_Y, right - left, 0.9);
    shade(0.8, 1.6, 1.5, 1.8);
    for (const t of TABLES) {
      shade(t.x + SOFA_OFFSET, t.y, 0.85, 1.6);
      shade(t.x, t.y, 0.7, 1, 0.3, 0.35);
    }
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.width, ROOM.depth),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.45 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(ROOM.width / 2, 0, ROOM.depth / 2);
  mesh.receiveShadow = true;
  return mesh;
}

function garden(): THREE.Mesh {
  const s = new Shape();
  s.box(60, 0.1, 50, '#4fb95c', { at: [7, -0.42, 4] }, 0);
  // 店門前和右側的石板路
  for (let i = 0; i < 22; i++) {
    s.box(1.1, 0.06, 0.85, i % 2 ? '#ffe9c7' : '#ffdcae', { at: [-5 + i * 1.18, -0.33, 8.3 + (i % 3) * 0.06] }, 0.05);
    s.box(0.85, 0.06, 1.1, i % 2 ? '#ffdcae' : '#ffe9c7', { at: [15.1 + (i % 3) * 0.06, -0.33, -5 + i * 1.18] }, 0.05);
  }
  // 地基
  s.box(ROOM.width + 0.5, 0.3, ROOM.depth + 0.4, '#d98a5b', { at: [ROOM.width / 2, -0.33, ROOM.depth / 2] }, 0.05);
  const bush = (x: number, z: number, k: number, color: string, flower: string) => {
    s.ball(0.6 * k, 0.5 * k, 0.55 * k, color, { at: [x, 0, z] });
    s.ball(0.42 * k, 0.4 * k, 0.42 * k, color, { at: [x + 0.45 * k, -0.05, z + 0.15] });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.1 + x;
      s.ball(0.07, 0.07, 0.07, flower, { at: [x + Math.cos(a) * 0.42 * k, 0.28 * k, z + Math.sin(a) * 0.4 * k] }, 8);
    }
  };
  for (let i = 0; i < 9; i++) {
    const green = i % 2 ? '#2fb457' : '#48c95f';
    bush(16.6 + (i % 2) * 0.5, -2.5 + i * 1.45, 1.1, green, ['#ff6b9a', '#ffd23f', '#ffffff'][i % 3]!);
    bush(-2 - (i % 2) * 0.4, 8.9 - i * 1.3, 0.9, green, ['#ffffff', '#ff6b9a', '#b98cff'][i % 3]!);
  }
  // 後院：樹籬、花叢、白色柵欄
  for (let i = 0; i < 17; i++) {
    const x = -3 + i * 1.35;
    bush(x, -1.7 - (i % 2) * 0.35, 1.25, i % 2 ? '#1f9c4a' : '#2fb457', ['#ff6b9a', '#ffd23f', '#ffffff'][i % 3]!);
    s.box(0.14, 1.5, 0.1, '#fff6e6', { at: [x, -0.4, -3.4] }, 0.02).box(0.14, 1.5, 0.1, '#fff6e6', { at: [x + 0.67, -0.4, -3.4] }, 0.02);
  }
  for (const y of [0.1, 0.7]) s.box(24, 0.12, 0.06, '#fff6e6', { at: [8, y, -3.35] }, 0.01);
  s.box(60, 0.06, 2.4, '#e9c08a', { at: [7, -0.34, -5.2] }, 0.01);
  for (const [x, z] of [[18.5, -1], [19, 4.2], [-4, 3], [-4.5, 7], [1.5, -7.6], [5.5, -7.2], [9.8, -7.7], [14, -7.1], [18, -6.4], [22, -5]] as const) {
    s.tube(0.16, 0.24, 1.5, '#8a4b2a', { at: [x, -0.4, z] });
    s.ball(1.1, 1.1, 1.1, '#37bd5c', { at: [x, 1.8, z] }).ball(0.8, 0.75, 0.8, '#5ad66e', { at: [x + 0.35, 2.5, z + 0.3] });
  }
  const mesh = s.mesh();
  mesh.castShadow = false;
  return mesh;
}

// ---------- 牆 ----------

function walls(s: Shape): void {
  const { width, depth, wall } = ROOM;
  // 後牆
  s.box(width + 0.5, wall, 0.25, '#ffe2b0', { at: [width / 2, 0, -0.125] }, 0.02);
  s.box(width, 0.95, 0.08, '#ffffff', { at: [width / 2, 0, 0.03] }, 0.02);
  for (let x = 0.35; x < width; x += 0.7) s.box(0.5, 0.62, 0.04, '#ffeef2', { at: [x, 0.16, 0.07] }, 0.02);
  s.box(width, 0.09, 0.14, WOOD, { at: [width / 2, 0.95, 0.05] }, 0.02);
  s.box(width + 0.5, 0.16, 0.4, WOOD_DARK, { at: [width / 2, wall, -0.1] }, 0.04);

  // 左牆，門口留空
  const doorFrom = DOOR.y - 0.75;
  const doorTo = DOOR.y + 0.75;
  s.box(0.25, wall, doorFrom, '#ffd394', { at: [-0.125, 0, doorFrom / 2] }, 0.02);
  s.box(0.25, wall, depth - doorTo, '#ffd394', { at: [-0.125, 0, (doorTo + depth) / 2] }, 0.02);
  s.box(0.25, 0.7, 1.5, '#ffd394', { at: [-0.125, wall - 0.7, DOOR.y] }, 0.02);
  s.box(0.08, 0.95, doorFrom, '#ffffff', { at: [0.03, 0, doorFrom / 2] }, 0.02);
  s.box(0.14, 0.09, doorFrom, WOOD, { at: [0.05, 0.95, doorFrom / 2] }, 0.02);
  s.box(0.4, 0.16, depth + 0.3, WOOD_DARK, { at: [-0.1, wall, depth / 2] }, 0.04);
  for (const z of [doorFrom, doorTo]) s.box(0.36, 2.3, 0.14, WOOD_DARK, { at: [-0.1, 0, z] }, 0.03);
  s.box(0.36, 0.16, 1.64, WOOD_DARK, { at: [-0.1, 2.26, DOOR.y] }, 0.03);
  s.box(1.1, 0.03, 1.2, '#ff5c74', { at: [0.5, 0, DOOR.y] }, 0.02);
  s.box(0.9, 0.035, 1, '#ff8fa0', { at: [0.5, 0, DOOR.y] }, 0.02);

  // 窗框（窗景是貼圖）和窗台小花
  for (const x of WINDOWS) {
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
  for (const x of LAMPS) {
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

/** 飲品吧台後面的粉紅色造型牆。 */
function pinkBackdrop(s: Shape): void {
  const { left, right } = STATIONS.drink;
  s.box(right - left + 0.1, 2.75, 0.1, PINK, { at: [(left + right) / 2, 0, 0.07] }, 0.04);
  for (let x = left + 0.2; x < right; x += 0.4) s.box(0.2, 2.6, 0.03, '#ff93b3', { at: [x, 0.05, 0.125] }, 0.01);
  for (let i = 0; i < 7; i++) {
    const x = left + 0.3 + i * 0.62;
    s.ball(0.36, 0.22, 0.07, '#ffffff', { at: [x, 2.72, 0.2] }, 14);
    s.ball(0.36, 0.22, 0.07, PINK_LIGHT, { at: [x, 2.56, 0.17] }, 14);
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

function drinkBar(s: Shape): void {
  const { left, right, slots } = STATIONS.drink;
  const y = COUNTER_HEIGHT;
  counter(s, left, right, PINK, PINK_LIGHT);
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

function dessertBar(s: Shape): void {
  const { left, right, slots } = STATIONS.dessert;
  const y = COUNTER_HEIGHT;
  counter(s, left, right, '#25c0b0', '#8eeadd');
  s.box(1.75, 0.06, 0.7, WOOD_LIGHT, { at: [8.4, y, COUNTER_Y] }, 0.02);
  s.box(1.6, 0.03, 0.4, '#ffffff', { at: [8.4, y + 0.36, COUNTER_Y - 0.1] }, 0.01);
  const lower = ['cake', 'pudding', 'cookie', 'cake'] as const;
  const upper = ['cookie', 'cake', 'pudding', 'cookie'] as const;
  for (let i = 0; i < 4; i++) {
    const x = 7.8 + i * 0.4;
    s.put(foodShape(lower[i]!), { at: [x, y + 0.06, COUNTER_Y + 0.12], scale: [0.9, 0.9, 0.9] });
    s.put(foodShape(upper[i]!), { at: [x, y + 0.39, COUNTER_Y - 0.1], scale: [0.75, 0.75, 0.75] });
  }
  for (const x of slots) slotTray(s, x, '#ff86a8');
}

function slotTray(s: Shape, x: number, color: string): void {
  s.box(0.66, 0.035, 0.56, color, { at: [x, COUNTER_HEIGHT, COUNTER_Y + 0.1] }, 0.015);
  s.box(0.56, 0.04, 0.46, '#ffffff', { at: [x, COUNTER_HEIGHT, COUNTER_Y + 0.1] }, 0.015);
}

function glassCase(): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.72, 0.66),
    new THREE.MeshStandardMaterial({ color: '#dff8ff', transparent: true, opacity: 0.22, roughness: 0.05 }),
  );
  mesh.position.set(8.4, COUNTER_HEIGHT + 0.42, COUNTER_Y);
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

const SOFAS = [
  { cushion: '#ff5c74', pillow: '#ffd23f' },
  { cushion: '#22b8a7', pillow: '#ff8a5c' },
  { cushion: '#ffb52e', pillow: '#ff5c8a' },
  { cushion: '#6b7cff', pillow: '#ffe27a' },
];

function seatSet(s: Shape, x: number, z: number, index: number): void {
  const { cushion, pillow } = SOFAS[index % SOFAS.length]!;
  // 地毯
  s.box(2.15, 0.025, 1.95, '#ffffff', { at: [x - 0.4, 0, z] }, 0.01);
  s.box(2.0, 0.03, 1.8, index % 2 ? '#ffe3a8' : '#ffd0dc', { at: [x - 0.4, 0, z] }, 0.01);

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

function extras(s: Shape): void {
  pot(s, 0.45, 2.75, 0.95, '#ffffff');
  pot(s, 13.5, 0.55, 1.5, '#ff8a3d');
  pot(s, 7.0, 0.55, 1.1, '#ffd23f');
  pot(s, 0.42, 5.45, 0.8, '#ff5c74');
  planter(s, 5.1, 7.2);
  planter(s, 9.2, 7.2);

  // 立牌菜單（畫面是貼圖）
  s.box(0.06, 1.2, 0.06, WOOD, { at: [1.9, 0, 6.75], rot: [0.12, 0.25, 0] }, 0.015);
  s.box(0.72, 1.28, 0.05, WOOD, { at: [1.99, 0, 7.14], rot: [-0.2, 0.25, 0] }, 0.03);

  // 垃圾桶
  s.tube(0.27, 0.22, 0.62, '#5b7cff', { at: [TRASH.x, 0, TRASH.y] });
  s.tube(0.29, 0.29, 0.07, '#3f59d6', { at: [TRASH.x, 0.6, TRASH.y] }).ball(0.26, 0.12, 0.26, '#7d97ff', { at: [TRASH.x, 0.66, TRASH.y] });
  s.ball(0.05, 0.05, 0.05, GOLD, { at: [TRASH.x, 0.8, TRASH.y] }, 10);

  // 鋼琴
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
  s.put(piano, { at: [13.5, 0, 2.9], rot: [0, -Math.PI / 2, 0] });

  // 大熊玩偶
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
  s.put(bear, { at: [13.35, 0, 4.75], rot: [0, -0.1, 0] });

  // 掛旗
  const flags = ['#ff5c74', '#ffd23f', '#22b8a7', '#6b7cff', '#ff8a3d'];
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    s.tube(0.11, 0, 0.24, flags[i % 5]!, { at: [7.6 + t * 4.9, 2.6 - Math.sin(t * Math.PI) * 0.2, 0.34], scale: [1, 1, 0.15] }, 3);
  }
}

// ---------- 貼圖 ----------

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

function picture(w: number, h: number, at: Vec, pw: number, ph: number, draw: Draw, rot: Vec = [0, 0, 0]): THREE.Mesh {
  const map = paint(pw, ph, (ctx) => draw(ctx, pw, ph));
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0),
    new THREE.MeshStandardMaterial({ map, roughness: 0.8 }),
  );
  mesh.position.set(...at);
  mesh.rotation.set(...rot);
  return mesh;
}

const HAND = '"PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif';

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

const windowView: Draw = (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#4fc0ff');
  sky.addColorStop(0.7, '#d4f4ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const ball = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const [x, y, r] of [[70, 70, 24], [100, 62, 30], [132, 74, 22], [250, 100, 20], [275, 92, 26], [300, 103, 18]] as const) {
    ball(x, y, r, '#ffffff');
  }
  for (let i = 0; i < 8; i++) ball(i * 52, h - 20, 52, i % 2 ? '#3cc463' : '#62dc76');
  ctx.fillStyle = 'rgba(255, 255, 255, .28)';
  ctx.beginPath();
  ctx.moveTo(30, h);
  ctx.lineTo(120, 0);
  ctx.lineTo(170, 0);
  ctx.lineTo(80, h);
  ctx.fill();
};
