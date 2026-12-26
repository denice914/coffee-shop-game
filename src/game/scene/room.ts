// 店面場景：把裝潢、吧台上的設備和家具組成一間店。店外的景色在各個地點的檔案（例如 city.ts），裝潢在 decor-*.ts。
import * as THREE from 'three';
import { dusky } from './dusk.ts';
import { CORNER, COUNTER_HEIGHT, COUNTER_Y, GRID, KITCHEN, type Item, type Layout, type Station } from '../layout.ts';
import type { DecorId } from '../decors.ts';
import { KINDS, isBase, type SaleKind } from '../furniture.ts';
import { CITY_DECOR } from './decor-city.ts';
import { FOREST_DECOR } from './decor-forest.ts';
import { SEASIDE_DECOR } from './decor-seaside.ts';
import { STARS_DECOR } from './decor-stars.ts';
import { SWEETS_DECOR } from './decor-sweets.ts';
import { TEA_DECOR } from './decor-tea.ts';
import { MAGIC_DECOR } from './decor-magic.ts';
import { WINTER_DECOR } from './decor-winter.ts';
import { GARDEN_DECOR } from './decor-garden.ts';
import { SKY_DECOR } from './decor-sky.ts';
import { FRONT, type Decor, type WindowForm } from './decor.ts';
import { drawOutline, type ExtraWindow } from './windows.ts';

const EXTRA_WINDOWS: ExtraWindow[] = ['bell', 'cloud', 'flower', 'diamond', 'gothic'];
import { basePlant, basePlanter } from './greens.ts';
import { FOREST_MODELS } from './forest.ts';
import type { Build } from './parts.ts';
import type { Theme } from './place.ts';
import { baseSeat } from './seats.ts';
import { STAR_MODELS } from './stars.ts';
import { SWEET_MODELS } from './sweets.ts';
import { RETRO_MODELS } from './retro.ts';
import { OCEAN_MODELS } from './ocean.ts';
import { MAGIC_MODELS } from './magic.ts';
import { WINTER_MODELS } from './winter.ts';
import { GARDEN_MODELS } from './garden.ts';
import { SKY_MODELS } from './sky.ts';
import { TEA_MODELS } from './tea.ts';
import { FOREST_PLUS_MODELS, SKY_PLUS_MODELS, STAR_PLUS_MODELS, SWEET_PLUS_MODELS, TEA_PLUS_MODELS } from './plus-a.ts';
import { GARDEN_PLUS_MODELS, MAGIC_PLUS_MODELS, OCEAN_PLUS_MODELS, RETRO_PLUS_MODELS, WINTER_PLUS_MODELS } from './plus-b.ts';
import { CIRCUS_PLUS_MODELS, SPACE_PLUS_MODELS, CHINESE_PLUS_MODELS, JUNGLE_PLUS_MODELS, TOYBOX_PLUS_MODELS } from './plus-c.ts';
import { LIBRARY_PLUS_MODELS, DESERT_PLUS_MODELS, STEAM_PLUS_MODELS, FARM_PLUS_MODELS, MUSIC_PLUS_MODELS } from './plus-d.ts';
import { DINO_PLUS_MODELS, TIKI_PLUS_MODELS, PALACE_PLUS_MODELS, NORDIC_PLUS_MODELS, SPOOKY_PLUS_MODELS } from './plus-e.ts';
import { SPORTS_PLUS_MODELS, ART_PLUS_MODELS, BAKERY_PLUS_MODELS, ROBOT_PLUS_MODELS, WEST_PLUS_MODELS } from './plus-f.ts';
import { CIRCUS_MODELS } from './circus.ts';
import { FISHING_MODELS } from './fishing.ts';
import { KEEPSAKE_MODELS } from './keepsakes.ts';
import { TRADER_MODELS } from './trader-goods.ts';
import { UNICORN_MODELS } from './unicorn.ts';
import { CHOCOLATE_MODELS } from './chocolate.ts';
import { PANDA_MODELS } from './panda.ts';
import { CAMPING_MODELS } from './camping.ts';
import { ARCADE_MODELS } from './arcade.ts';
import { TRAIN_MODELS } from './train.ts';
import { FRUIT_MODELS } from './fruit.ts';
import { POLAR_MODELS } from './polar.ts';
import { HONEY_MODELS } from './honey.ts';
import { SPACE_MODELS } from './space.ts';
import { CHINESE_MODELS } from './chinese.ts';
import { JUNGLE_MODELS } from './jungle.ts';
import { TOYBOX_MODELS } from './toybox.ts';
import { LIBRARY_MODELS } from './library.ts';
import { DESERT_MODELS } from './desert.ts';
import { STEAM_MODELS } from './steam.ts';
import { FARM_MODELS } from './farm.ts';
import { MUSIC_MODELS } from './music.ts';
import { DINO_MODELS } from './dino.ts';
import { TIKI_MODELS } from './tiki.ts';
import { PALACE_MODELS } from './palace.ts';
import { NORDIC_MODELS } from './nordic.ts';
import { SPOOKY_MODELS } from './spooky.ts';
import { SPORTS_MODELS } from './sports.ts';
import { ART_MODELS } from './art.ts';
import { BAKERY_MODELS } from './bakery.ts';
import { ROBOT_MODELS } from './robot.ts';
import { WEST_MODELS } from './west.ts';
import { MENU } from '../menu.ts';
import { drawRich } from '../icons.ts';
import { floorMarks } from './floor-marks.ts';
import { TERRACES } from './terrace.ts';
import { HAND, Shape, paint, picture, type Draw, type Vec } from './shape.ts';
import { built, furnish } from './stuff.ts';
import { groundMaterial } from './ground.ts';
import { DRAPES } from './drapes.ts';
import { stirUp, stirring } from './stirring.ts';
import { settleTies } from './ties.ts';

const WOOD = '#a65a2e';
const WOOD_LIGHT = '#e0984f';
const GOLD = '#ffc53d';

export const DECORS: Record<DecorId, Decor> = { city: CITY_DECOR, seaside: SEASIDE_DECOR, sweets: SWEETS_DECOR, stars: STARS_DECOR, forest: FOREST_DECOR, tea: TEA_DECOR, sky: SKY_DECOR , garden: GARDEN_DECOR , winter: WINTER_DECOR , magic: MAGIC_DECOR };

/** 飲料吧台排在最左邊時的左緣 */
const BAR_LEFT = 2.4;

const lampsOf = ({ stations: { drink, dessert } }: Layout) => [drink.left - 0.45, drink.right + 0.4, dessert.right + 0.8];
/** 窗戶開在甜點吧台後面，吧台越長窗戶越多。 */
const windowsOf = ({ stations: { dessert } }: Layout) =>
  Array.from({ length: Math.floor((dessert.right - dessert.left) / 2) }, (_, i) => dessert.left + 1.45 + i * 2.2);

/** 後牆右邊空著的那一段從哪裡開始：窗戶和飲料吧台的造型牆都到這裡為止 */
export const wallEnd = (layout: Layout): number => Math.max(...windowsOf(layout).map((x) => x + 0.95), layout.stations.drink.right + 0.1);

export interface Room {
  root: THREE.Group;
  /** 晚上會亮起來的燈泡 */
  glow: THREE.Material;
  ember: THREE.Material;
  /** 窗外的景色，白天和晚上各一組 */
  views: { day: THREE.Group; night: THREE.Group };
}

/** view 是從店內窗戶看出去的景色，跟著地點換；裝潢另外選。 */
export function buildRoom(layout: Layout, decorId: DecorId, view: (night: boolean) => Draw): Room {
  const root = new THREE.Group();
  const glow = dusky(stirring(new THREE.MeshStandardMaterial({ color: '#fff0b8', emissive: '#ffc45c', emissiveIntensity: 2.2 })), 0.27);
  const ember = new THREE.MeshStandardMaterial({ color: '#ff7a1a', emissive: '#ff5a0a', emissiveIntensity: 1.4 });
  const decor = DECORS[decorId];
  const { drink, dessert } = layout.stations;

  const [fixed, bulbs, fire] = [new Shape(), new Shape(), new Shape()];
  decor.walls(fixed, bulbs, layout);
  for (const x of windowsOf(layout)) {
    decor.frame(fixed, bulbs, x);
    DRAPES[decorId](fixed, x);
  }
  // 飲料吧台後面的造型牆、黑板和杯架是照最左邊的位置做的，整組跟著吧台移動
  const shift = drink.left - BAR_LEFT;
  const [wall, wallBulbs] = [new Shape(), new Shape()];
  decor.backdrop(wall, wallBulbs, { ...drink, left: BAR_LEFT, right: drink.right - shift });
  fixed.put(wall, { at: [shift, 0, 0] });
  if (!wallBulbs.empty) bulbs.put(wallBulbs, { at: [shift, 0, 0] });
  const bars = ([['drinkBar', drink], ['dessertBar', dessert]] as const).map(([bar, station]) => {
    const s = new Shape();
    decor[bar](s, bulbs, station);
    fixed.put(s);
    return { left: station.left, right: station.right, color: frontColor(s) };
  });
  drinkTools(fixed, drink);
  dessertTools(fixed, dessert);
  // 左後角的大擺設照原本的大小做好，再縮小放進去
  const nook = [new Shape(), new Shape(), new Shape()] as const;
  decor.corner(...nook);
  [fixed, bulbs, fire].forEach((whole, i) => nook[i]!.empty || whole.put(nook[i]!, { scale: [CORNER, CORNER, CORNER] }));
  decor.extras(fixed, bulbs, layout);
  const [lamp, bulb] = [new Shape(), new Shape()];
  decor.lamp(lamp, bulb);
  for (const place of [...lampsOf(layout).map((x) => ({ at: [x, 0, 0.04] as Vec })), { at: [0.04, 0, KITCHEN + 4.6] as Vec, rot: [0, Math.PI / 2, 0] as Vec }]) {
    fixed.put(lamp, place);
    bulbs.put(bulb, place);
  }

  settleTies([...fixed.pieces, ...bulbs.pieces, ...fire.pieces]);
  const windows = (night: boolean) => new THREE.Group().add(...windowsOf(layout).map((x) => windowView(x, decor.window, view(night))));
  const views = { day: windows(false), night: windows(true) };
  // 夜景疊在白天的窗景上慢慢浮出來
  views.night.traverse((o) => {
    if (o instanceof THREE.Mesh) Object.assign(o.material, { transparent: true, depthWrite: false });
  });
  root.add(
    views.day,
    views.night,
    floor(layout, decor, bars),
    built(fixed),
    picture(2.1, 1.05, [3.75 + shift, 1.28, 0.22], 420, 210, chalkboard),
    glassCase(dessert.center),
    new THREE.Mesh(bulbs.geometry(), glow),
  );
  if (!fire.empty) root.add(new THREE.Mesh(fire.geometry(), ember));
  return { root, glow, ember, views };
}

/** 窗景的外框形狀，畫在寬 w、高 h 的圖上；w 是 1.85 公尺。 */
const WINDOW_PATHS: Record<Exclude<WindowForm, 'square'>, (ctx: CanvasRenderingContext2D, w: number, h: number) => void> = {
  round: (ctx, w, h) => ctx.arc(w / 2, h - (0.66 / 1.85) * w, (0.8 / 1.85) * w, 0, Math.PI * 2),
  arch(ctx, w, h) {
    const m = w / 1.85;
    ctx.moveTo(w / 2 - 0.82 * m, h);
    ctx.lineTo(w / 2 - 0.82 * m, h - 0.85 * m);
    ctx.arc(w / 2, h - 0.85 * m, 0.82 * m, Math.PI, 0);
    ctx.lineTo(w / 2 + 0.82 * m, h);
  },
  /** 曲線和 parts.ts 的 heart 一樣 */
  heart(ctx, w, h) {
    const k = (1.5 / 1.85) * w;
    const curve = (a: number, b: number, c: number, d: number, x: number, y: number) => ctx.bezierCurveTo(w / 2 + a * k, h - b * k, w / 2 + c * k, h - d * k, w / 2 + x * k, h - y * k);
    ctx.moveTo(w / 2, h);
    curve(-0.14, 0.16, -0.52, 0.4, -0.52, 0.69);
    curve(-0.52, 1.04, -0.1, 1.08, 0, 0.78);
    curve(0.1, 1.08, 0.52, 1.04, 0.52, 0.69);
    curve(0.52, 0.4, 0.14, 0.16, 0, 0);
  },
  ...(Object.fromEntries(EXTRA_WINDOWS.map((form) => [form, (ctx: CanvasRenderingContext2D, w: number, h: number) => drawOutline(ctx, form, w, h)])) as Record<ExtraWindow, (ctx: CanvasRenderingContext2D, w: number, h: number) => void>),
};

function windowView(x: number, form: WindowForm, draw: Draw): THREE.Mesh {
  if (form === 'square') return picture(1.85, 1.35, [x, 1.2, 0.1], 350, 270, draw);
  const height = form === 'arch' ? 1.72 : 1.62;
  // 圓形的中心要落在 y = 1.86；愛心比窗框小一圈，放在框的前面。
  const y = form === 'round' ? 1.2 : form === 'arch' ? 1.1 : 1.2;
  // 圓木牆會凸出來，拱窗要再往前一點，木頭才不會從窗景裡冒出來
  return picture(1.85, height, [x, y, form === 'heart' ? 0.14 : form === 'arch' ? 0.134 : 0.08], 350, Math.round((350 * height) / 1.85), (ctx, w, h) => {
    ctx.beginPath();
    WINDOW_PATHS[form](ctx, w, h);
    ctx.clip();
    ctx.save();
    // 原本的景色是 350 × 270，放大到蓋滿整扇窗。
    const k = h / 270;
    ctx.translate((w - 350 * k) / 2, 0);
    ctx.scale(k, k);
    draw(ctx, 350, 270);
    ctx.restore();
  }, [0, 0, 0], true);
}

// ---------- 地板 ----------

/** 廚房的地板：白色和淡藍色的小方磚，和用餐區分開 */
function kitchenFloor(ctx: CanvasRenderingContext2D, width: number): void {
  const tile = 0.4;
  const depth = COUNTER_Y - 0.4;
  for (let j = 0; j * tile < depth; j++) {
    for (let i = 0; i * tile < width; i++) {
      ctx.fillStyle = (i + j) % 2 ? '#e8f2f9' : '#cde2ef';
      ctx.fillRect(i * tile, j * tile, tile, Math.min(tile, depth - j * tile));
    }
  }
  ctx.fillStyle = 'rgba(80, 110, 140, .38)';
  for (let i = 1; i * tile < width; i++) ctx.fillRect(i * tile - 0.006, 0, 0.012, depth);
  for (let j = 1; j * tile < depth; j++) ctx.fillRect(0, j * tile - 0.006, width, 0.012);
  ctx.fillStyle = '#b8c9d6';
  ctx.fillRect(0, depth - 0.05, width, 0.1);
}

/** 吧台正面大概是什麼顏色，給地板的倒影用 */
function frontColor(s: Shape): THREE.Color {
  const sum = new THREE.Color('#000000');
  let count = 0;
  for (const { attributes: { position, color } } of s.pieces) {
    for (let i = 0; i < position!.count; i++) {
      const [y, z] = [position!.array[i * 3 + 1]!, position!.array[i * 3 + 2]!];
      if (z < FRONT - 0.05 || y < 0.1 || y > COUNTER_HEIGHT - 0.12) continue;
      sum.r += color!.array[i * 3]!;
      sum.g += color!.array[i * 3 + 1]!;
      sum.b += color!.array[i * 3 + 2]!;
      count++;
    }
  }
  for (const channel of ['r', 'g', 'b'] as const) sum[channel] /= Math.max(1, count);
  return sum;
}

function floor(layout: Layout, decor: Decor, bars: { left: number; right: number; color: THREE.Color }[]): THREE.Mesh {
  const { width, depth, stations } = layout;
  // 大店面用稍低的解析度，貼圖才不會超過手機的上限。
  const px = width > 16 ? 104 : 128;
  const texture = paint(width * px, Math.round(depth * px), (ctx) => {
    ctx.save();
    ctx.scale(px, px);
    decor.floor(ctx, width, depth);
    floorMarks(ctx, layout);
    kitchenFloor(ctx, width);
    ctx.restore();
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
    shade(0.82 * CORNER, CORNER, 1.5 * CORNER, 1.8 * CORNER);
  });
  // 哪裡鋪了地毯、草皮：只要看得出輪廓，小小一張就夠
  const rugs = paint(Math.round(width * 32), Math.round(depth * 32), (ctx) => {
    ctx.scale(32, 32);
    floorMarks(ctx, layout);
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    groundMaterial(texture, rugs, { ...decor.ground, size: [width, depth], kitchen: COUNTER_Y - 0.4, front: FRONT, height: COUNTER_HEIGHT, bars }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(width / 2, 0, depth / 2);
  mesh.receiveShadow = true;
  return mesh;
}

/** 布置時地上的格子：一格半公尺，每兩格一條粗線；從左牆和店面前緣開始算，和家具對齊的位置一樣 */
export function floorGrid({ outer: width, depth }: Pick<Layout, 'outer' | 'depth'>): THREE.Mesh {
  const px = 64;
  const top = KITCHEN + 1.85;
  const texture = paint(Math.round(width * px), Math.round((depth - top) * px), (ctx) => {
    ctx.scale(px, px);
    const lines = (color: string, thin: number, thick: number) => {
      ctx.fillStyle = color;
      for (let i = 0; i * GRID <= width; i++) {
        const w = i % 2 ? thin : thick;
        ctx.fillRect(i * GRID - w / 2, 0, w, depth);
      }
      for (let i = 0; depth - i * GRID >= top; i++) {
        const w = i % 2 ? thin : thick;
        ctx.fillRect(0, depth - top - i * GRID - w / 2, width, w);
      }
    };
    // 深色襯底，淺色地板上也看得清楚
    lines('rgba(50, 30, 60, .38)', 0.06, 0.085);
    lines('rgba(255, 255, 255, .92)', 0.024, 0.048);
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth - top), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(width / 2, 0.03, (top + depth) / 2);
  return mesh;
}

// ---------- 吧台上的設備 ----------

function drinkTools(s: Shape, { slots, left }: Station): void {
  const y = COUNTER_HEIGHT;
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
  s.put(machine, { at: [left + 0.75, y, COUNTER_Y - 0.08] });
  s.put(grinder, { at: [left + 1.55, y, COUNTER_Y - 0.15] });
  s.put(teapot, { at: [left + 2.02, y, COUNTER_Y + 0.1] });
  for (const x of slots) {
    slotTray(s, x, '#ffd23f');
    drinkTap(s, x);
  }
}

function dessertTools(s: Shape, { slots, center }: Station): void {
  const y = COUNTER_HEIGHT;
  s.box(1.75, 0.06, 0.7, WOOD_LIGHT, { at: [center, y, COUNTER_Y] }, 0.02);
  s.box(1.6, 0.03, 0.4, '#ffffff', { at: [center, y + 0.36, COUNTER_Y - 0.1] }, 0.01);
  for (const x of slots) slotTray(s, x, '#ff86a8');
}

/** 飲料格子後面的龍頭：做的時候咖啡、茶和牛奶從這裡流下來 */
export const TAP_HEIGHT = 0.7;
function drinkTap(s: Shape, x: number): void {
  const [y, z] = [COUNTER_HEIGHT, COUNTER_Y - 0.24];
  s.tube(0.07, 0.085, 0.04, '#394056', { at: [x, y, z] }, 14)
    .tube(0.026, 0.03, TAP_HEIGHT + 0.06, '#dfe6ee', { at: [x, y + 0.03, z] }, 12)
    .ball(0.045, 0.045, 0.045, '#ff3f5e', { at: [x, y + TAP_HEIGHT + 0.12, z] }, 12)
    .tube(0.022, 0.022, 0.34, '#dfe6ee', { at: [x, y + TAP_HEIGHT + 0.06, z], rot: [Math.PI / 2, 0, 0] }, 10)
    .ball(0.034, 0.034, 0.034, '#dfe6ee', { at: [x, y + TAP_HEIGHT + 0.06, z + 0.34] }, 12)
    .tube(0.026, 0.036, 0.06, '#394056', { at: [x, y + TAP_HEIGHT, z + 0.34] }, 12);
}

function slotTray(s: Shape, x: number, color: string): void {
  s.box(0.66, 0.035, 0.56, color, { at: [x, COUNTER_HEIGHT, COUNTER_Y + 0.1] }, 0.015);
  s.box(0.56, 0.04, 0.46, '#ffffff', { at: [x, COUNTER_HEIGHT, COUNTER_Y + 0.1] }, 0.015);
}

/** 玻璃櫃裡放甜點的位置：下層 4 個、上層 4 個 */
export function caseSpots(center: number): { at: Vec; size: number }[] {
  const y = COUNTER_HEIGHT;
  return [0, 1].flatMap((row) =>
    Array.from({ length: 4 }, (_, i) => ({ at: [center - 0.6 + i * 0.4, row ? y + 0.39 : y + 0.06, row ? COUNTER_Y - 0.1 : COUNTER_Y + 0.12] as Vec, size: row ? 0.75 : 0.9 })),
  );
}

function glassCase(x: number): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.72, 0.66),
    new THREE.MeshStandardMaterial({ color: '#dff8ff', transparent: true, opacity: 0.22, roughness: 0.05 }),
  );
  mesh.position.set(x, COUNTER_HEIGHT + 0.42, COUNTER_Y);
  return mesh;
}

// ---------- 可以搬動的家具 ----------

const MODELS: Record<SaleKind, Build> = { ...SWEET_MODELS, ...STAR_MODELS, ...FOREST_MODELS , ...TEA_MODELS , ...SKY_MODELS , ...GARDEN_MODELS , ...WINTER_MODELS , ...MAGIC_MODELS , ...OCEAN_MODELS , ...RETRO_MODELS, ...CIRCUS_MODELS, ...SPACE_MODELS, ...CHINESE_MODELS, ...JUNGLE_MODELS, ...TOYBOX_MODELS, ...LIBRARY_MODELS, ...DESERT_MODELS, ...STEAM_MODELS, ...FARM_MODELS, ...MUSIC_MODELS, ...DINO_MODELS, ...TIKI_MODELS, ...PALACE_MODELS, ...NORDIC_MODELS, ...SPOOKY_MODELS, ...SPORTS_MODELS, ...ART_MODELS, ...BAKERY_MODELS, ...ROBOT_MODELS, ...WEST_MODELS, ...SWEET_PLUS_MODELS, ...STAR_PLUS_MODELS, ...FOREST_PLUS_MODELS, ...TEA_PLUS_MODELS, ...SKY_PLUS_MODELS, ...GARDEN_PLUS_MODELS, ...WINTER_PLUS_MODELS, ...MAGIC_PLUS_MODELS, ...OCEAN_PLUS_MODELS, ...RETRO_PLUS_MODELS, ...CIRCUS_PLUS_MODELS, ...SPACE_PLUS_MODELS, ...CHINESE_PLUS_MODELS, ...JUNGLE_PLUS_MODELS, ...TOYBOX_PLUS_MODELS, ...LIBRARY_PLUS_MODELS, ...DESERT_PLUS_MODELS, ...STEAM_PLUS_MODELS, ...FARM_PLUS_MODELS, ...MUSIC_PLUS_MODELS, ...DINO_PLUS_MODELS, ...TIKI_PLUS_MODELS, ...PALACE_PLUS_MODELS, ...NORDIC_PLUS_MODELS, ...SPOOKY_PLUS_MODELS, ...SPORTS_PLUS_MODELS, ...ART_PLUS_MODELS, ...BAKERY_PLUS_MODELS, ...ROBOT_PLUS_MODELS, ...WEST_PLUS_MODELS, ...HONEY_MODELS, ...POLAR_MODELS, ...FRUIT_MODELS, ...TRAIN_MODELS, ...ARCADE_MODELS, ...CAMPING_MODELS, ...PANDA_MODELS, ...CHOCOLATE_MODELS, ...UNICORN_MODELS, ...FISHING_MODELS, ...KEEPSAKE_MODELS, ...TRADER_MODELS };

export interface ItemObject {
  root: THREE.Group;
  /** 貨架上的裝飾；擺了商品就藏起來 */
  deco: THREE.Object3D | null;
  /** 大型擺設會一直動的部分 */
  moving?: THREE.Object3D;
}

/** 一件家具的模型，中心在原點；index 是同類裡的第幾件，用來換款式；glow 是晚上會亮的材質。 */
export function itemObject({ kind }: Pick<Item, 'kind'>, index: number, theme: Theme, glow: THREE.Material, decor: DecorId = 'city'): ItemObject {
  const s = new Shape();
  const group = new THREE.Group();
  if (!isBase(kind)) {
    const light = new Shape();
    const extra = new Shape();
    const move = new Shape();
    MODELS[kind](s, light, extra, move);
    // 發亮的、玻璃的和一般的零件分開畫，重疊的面要一起找
    settleTies([...s.pieces, ...light.pieces, ...extra.pieces]);
    stirUp(kind, KINDS[kind], s, light);
    if (!light.empty) group.add(new THREE.Mesh(light.geometry(), glow));
    const deco = extra.empty ? null : furnish(extra, KINDS[kind]);
    if (deco) group.add(deco);
    group.add(furnish(s, KINDS[kind]));
    const motion = KINDS[kind].motion;
    if (move.empty || !motion) return { root: group, deco };
    const moving = new THREE.Group().add(furnish(move, KINDS[kind]));
    moving.position.set(...motion.at);
    group.add(moving);
    return { root: group, deco, moving };
  }
  if (kind === 'table') baseSeat(s, theme.sofas[index % theme.sofas.length]!, theme.rugs[index % 2]!);
  else if (kind === 'patio') TERRACES[decor].seat(s);
  else if (kind === 'planter') basePlanter(s, index);
  else if (kind === 'plant') s.put(basePlant(index));
  else if (kind === 'piano') pianoShape(s);
  else if (kind === 'mascot') theme.mascot(s);
  else {
    s.box(0.06, 1.2, 0.06, WOOD, { at: [-0.1, 0, -0.43], rot: [0.12, 0.25, 0] }, 0.015);
    s.box(0.72, 1.28, 0.05, WOOD, { at: [-0.01, 0, -0.04], rot: [-0.2, 0.25, 0] }, 0.03);
    group.add(picture(0.62, 0.8, [0, 0.42, 0], 186, 240, easelMenu, [-0.2, 0.25, 0]));
  }
  stirUp(kind, KINDS[kind], s, new Shape());
  group.add(furnish(s, KINDS[kind]));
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
  (['americano', 'cake', 'matcha'] as const).forEach((id, i) => {
    drawRich(ctx, MENU[id].icon, 90 + i * 120, 116, 56);
    ctx.fillStyle = ['#ffd23f', '#ff9ebb', '#8ff0c0'][i]!;
    ctx.font = `bold 28px ${HAND}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(MENU[id].price), 90 + i * 120, 180);
  });
};

const easelMenu: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#fff8e8';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4d6d';
  ctx.font = `bold 38px ${HAND}`;
  ctx.fillText('營業中', w / 2, 56);
  drawRich(ctx, MENU.americano.icon, w / 2, 132, 88);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#22a595';
  ctx.font = `bold 28px ${HAND}`;
  ctx.fillText('歡迎光臨', w / 2, 220);
};

