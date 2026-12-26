// 店內座標，單位約等於公尺；x 往右、y 往鏡頭方向。畫面和規則共用。
// 房間大小看擴建等級，吧台和預設擺法看場景（roomOf），家具看玩家的擺法（Item[]）。
import { COUNTER_TOP, KINDS, SHOP_SCALE, comfortOf, isBase, type ItemKind } from './furniture.ts';
import type { DecorId } from './decors.ts';
import { PLANS, type SeatSpot, type Spot } from './floorplans.ts';
import type { StationId } from './menu.ts';
import { buildNav, isReachable, findPath, nearestReachable, type Box, type Nav } from './nav.ts';

export interface Point {
  x: number;
  y: number;
}

export interface Station {
  left: number;
  right: number;
  /** 做好的餐點放在哪些位置 */
  slots: number[];
  /** 製作時站的位置 */
  center: number;
}

export type Turn = 1 | 2 | 3;

/** 一件可以搬動的家具 */
export interface Item extends Point {
  kind: ItemKind;
  /** 左右翻轉 */
  flip: boolean;
  /** 再順時針轉幾個 90 度；沒寫就是沒轉 */
  turn?: Turn;
  /** 收進倉庫，不擺出來 */
  away?: boolean;
}

/** 擴建等級決定的部分，玩家不能搬 */
export interface Room {
  /** 哪個場景的布局、第幾級 */
  style: DecorId;
  level: number;
  width: number;
  depth: number;
  /** 加上露台以後的寬度；沒有露台就和 width 一樣 */
  outer: number;
  /** 右邊的露天區 */
  terrace: Box | null;
  /** 兩座吧台中間的 x */
  axis: number;
  stations: Record<StationId, Station>;
  trash: Point;
  /** 外送機車停在哪裡：店外右邊的人行道 */
  ship: Point;
  /** 店裡的人站在哪裡把餐點交給外送員 */
  hand: Point;
  /** 預設的擺法 */
  items: Item[];
}

/** 一座擺出來、客人走得到的貨架 */
export interface Shelf {
  /** 是 items 裡的第幾件 */
  index: number;
  /** 可以擺幾種商品 */
  slots: number;
  /** 客人可以站在哪裡看 */
  spots: Point[];
}

export interface Layout extends Room {
  /** 目前擺出來的桌子；順序就是座位編號 */
  tables: Item[];
  /** 客人先坐哪一桌：離門口近的排前面 */
  seating: number[];
  /** 擺出來的家具加起來的舒適度 */
  comfort: number;
  nav: Nav;
  shelves: Shelf[];
  /** 擺出來了，但客人走不到的貨架有幾座 */
  blockedShelves: number;
}

export const WALL = 3;
/** 廚房縮小以前有多深；舊存檔和 floorplans.ts 裡的座標是照這個寫的 */
const OLD_KITCHEN = 3.2;
/** 吧台後面的廚房有多深；機器靠後牆排一排 */
export const KITCHEN = 1.95;
/** 廚房縮小以後，前面的東西都往後牆靠近這麼多 */
export const CLOSER = OLD_KITCHEN - KITCHEN;
export const COUNTER_Y = KITCHEN + 1.3;
export const COUNTER_HEIGHT = COUNTER_TOP;
/** 沙發在桌子左邊（翻轉後在右邊）；這是模型的尺寸，店裡的還要乘上 SHOP_SCALE */
export const SOFA_OFFSET = -1.05;
const COUNTER_AISLE_Y = COUNTER_Y + 1;

export const DOOR: Point = { x: -0.7, y: KITCHEN + 6.6 };
const INSIDE: Point = { x: 0.5, y: KITCHEN + 6.6 };
export const QUEUE: Point[] = [
  { x: 1.1, y: KITCHEN + 5.4 },
  { x: 1.1, y: KITCHEN + 4.4 },
  { x: 1.1, y: KITCHEN + 3.4 },
];
export const START: Point = { x: 7, y: COUNTER_AISLE_Y };

// ---------- 各等級的房間和預設擺法 ----------

/** 依擴建等級排列：開店的小店，加上三次擴建。深度包含後面的廚房；slots 是每座吧台的取餐位。 */
const SIZES = [
  { width: 15, depth: KITCHEN + 7.9, slots: 2, planters: 2, plants: 2 },
  { width: 18.8, depth: KITCHEN + 7.9, slots: 3, planters: 3, plants: 2 },
  { width: 18.8, depth: KITCHEN + 11, slots: 3, planters: 3, plants: 3 },
  { width: 20.6, depth: KITCHEN + 11, slots: 4, planters: 3, plants: 3 },
];

/** 露台多寬、從哪裡開始（後面留給外送機車），以及左邊留給人走的寬度 */
export const TERRACE_WIDTH = 3.5;
export const TERRACE_FROM = KITCHEN + 2;
export const TERRACE_LANE = 0.8;

/** 布置時地板上的格子多大；拖家具時對齊半格 */
export const GRID = 0.5;
const cm = (v: number) => Math.round(v * 100) / 100;

/** 讓家具的左邊和後面對齊格線，超出店面的推回來。格線從左牆和店面前緣開始算 */
export function snapped({ outer: width, depth }: Pick<Room, 'outer' | 'depth'>, item: Item): Item {
  const step = GRID / 2;
  const [x0, y0, x1, y1] = boxOf(item);
  const x = Math.min(Math.max(0, Math.round(x0 / step) * step), width - (x1 - x0));
  const y = Math.min(depth - Math.round((depth - y0) / step) * step, depth - (y1 - y0));
  return { ...item, x: cm(item.x + x - x0), y: cm(item.y + y - y0) };
}

function station(left: number, count: number): Station {
  return { left, right: left + 2.3 + count, center: left + 1.1, slots: Array.from({ length: count }, (_, i) => left + 2.7 + i) };
}

/** 一個場景在某個擴建等級的房間：大小看等級，吧台和座位怎麼排看場景（floorplans.ts） */
function room(level: number, style: DecorId, open: boolean): Room {
  const { width, depth, slots, planters, plants } = SIZES[level]!;
  const plan = PLANS[style];
  const long = 2.3 + slots;
  // 兩座吧台和垃圾桶排完以後，多出來的寬度
  const spare = width - 0.45 - (2.4 + long * 2 + 0.6 + 1.75);
  const first = station(cm(2.4 + spare * plan.left), slots);
  const second = station(cm(first.right + 0.6 + spare * plan.middle), slots);
  const axis = cm((first.right + second.left) / 2);
  // 離吧台遠一點，客人的泡泡才不會蓋到吧台上的餐點
  const back = KITCHEN + 2.65 + 1.25;
  const front = depth - 0.9;
  const spots = plan.spots({ width, depth: depth + CLOSER, level, axis, back: back + CLOSER, front: front + CLOSER, middle: (back + front) / 2 + CLOSER });
  const item = (kind: ItemKind, [x, y, flip = false]: Spot): Item => ({ kind, x: cm(x), y: cm(y), flip });
  /** 布局表寫的是廚房縮小以前的位置 */
  const planned = ([x, y, flip]: Spot): Spot => [x, y - CLOSER, flip];
  /** 座位寫的是整組的中心，換成桌子的位置 */
  const outer = open ? cm(width + TERRACE_WIDTH) : width;
  const seat = ([x, y, flip = false]: SeatSpot, kind: 'table' | 'patio' = 'table'): Item => {
    const [x0, , x1] = boxOf({ kind, x: 0, y: 0, flip });
    return snapped({ outer, depth }, item(kind, [x - (x0 + x1) / 2, y, flip]));
  };
  // 露台的座位靠右邊排成一直排，左邊留走道
  const [patioFrom, patioTo] = [KITCHEN + 2.75, depth - 0.25];
  const patios = open ? (level < 2 ? 2 : 3) : 0;
  const outside = Array.from({ length: patios }, (_, i): SeatSpot => [width + (TERRACE_LANE + TERRACE_WIDTH) / 2, patioFrom + ((i + 0.5) * (patioTo - patioFrom)) / patios, i % 2 === 1]);
  return {
    style,
    level,
    width,
    depth,
    outer,
    terrace: open ? [width, TERRACE_FROM, outer, depth] : null,
    axis,
    stations: plan.swap ? { drink: second, dessert: first } : { drink: first, dessert: second },
    trash: { x: second.right + 0.9, y: COUNTER_Y },
    ship: { x: width + 1.42, y: shipY(open) },
    hand: { x: width - 0.42, y: open ? 2.2 : 3 },
    items: [
      ...spots.seats.map((s) => seat(planned(s) as SeatSpot)),
      ...outside.map((s) => seat(s, 'patio')),
      ...spots.planters.slice(0, planters).map((s) => item('planter', planned(s))),
      ...spots.plants.slice(0, plants).map((s) => item('plant', planned(s))),
      item('piano', planned(spots.piano)),
      item('easel', planned(spots.easel)),
      item('mascot', planned(spots.mascot)),
    ],
  };
}

const rooms = new Map<string, Room>();

/** 這個等級、這個場景的房間；terrace 是有沒有蓋露台 */
export function roomOf(level: number, style: DecorId, terrace = false): Room {
  const key = `${level}|${style}|${terrace}`;
  let base = rooms.get(key);
  if (!base) rooms.set(key, (base = room(level, style, terrace)));
  return base;
}

/** 店面加大以前各等級的大小；舊存檔的擺法要從這裡換算 */
const SMALLER: Pick<Room, 'width' | 'depth'>[] = [
  { width: 14, depth: KITCHEN + 7.5 },
  { width: 17.6, depth: KITCHEN + 7.5 },
  { width: 17.6, depth: KITCHEN + 10.2 },
  { width: 19.2, depth: KITCHEN + 10.2 },
];

// ---------- 廚房 ----------

/** 機器佔的深度（從後牆算起） */
export const MACHINE_DEPTH = 1.1;
/** 外送機車停在店外右邊的人行道，離後牆多遠；有露台的話停後面一點，才不會被露台的拱門擋住 */
const shipY = (terrace: boolean): number => (terrace ? 0.75 : 2.75);
/** 派對的箱子放在外送機車旁邊：從店的右邊、從機車的位置算 */
export const PARTY_BOX = { x: 0.6, y: -0.7 } as const;
/** 左後角的大擺設縮多小 */
export const CORNER = 0.85;
/** 廚房裡第一台和最後一台機器的範圍：左後角留給大擺設，右邊留一點走道 */
const KITCHEN_FROM = 2.05;
const KITCHEN_RIGHT = 1.1;

/** 第 i 台機器（共 count 台）的中心 x */
export function machineX({ width }: Pick<Room, 'width'>, i: number, count: number): number {
  const step = (width - KITCHEN_RIGHT - KITCHEN_FROM) / count;
  return KITCHEN_FROM + step * (i + 0.5);
}

/** 用機器時站的位置 */
export const atMachine = (x: number): Point => ({ x, y: MACHINE_DEPTH + 0.55 });

const seatsOf = (items: Item[]) => items.filter((i) => KINDS[i.kind].seat && !i.away);
/** 這個房間最多擺幾組座位 */
export const seatLimit = (base: Room): number => seatsOf(base.items).length;

export function buildLayout(base: Room, items: Item[] = base.items): Layout {
  const nav = navFor(base, items);
  const all = shelvesOf(items, nav);
  const shelves = all.filter((s) => s.spots.length > 0);
  const tables = seatsOf(items);
  const far = tables.map((t) => Math.hypot(t.x - DOOR.x, t.y - DOOR.y));
  const seating = tables.map((_, seat) => seat).sort((a, b) => far[a]! - far[b]!);
  return { ...base, items, tables, seating, comfort: comfortOf(items), nav, shelves, blockedShelves: all.length - shelves.length };
}

/** 逛貨架時離貨架多遠 */
const BROWSE = 0.35;

function shelvesOf(items: Item[], nav: Nav): Shelf[] {
  const racked = items.flatMap((item, index) => (KINDS[item.kind].racks && !item.away ? [{ item, index }] : []));
  if (racked.length === 0) return [];
  const reach = isReachable(nav, START);
  return racked.map(({ item, index }) => {
    // 用貨架自己的方向來算，轉過去的正面也跟著轉
    const [x0, y0, x1, y1] = KINDS[item.kind].box;
    const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const at = (x: number, y: number) => spotOn(item, x, y);
    const front = [-0.3, 0.3].map((dx) => at(cx + dx, y1 + BROWSE));
    const around = [at(x0 - BROWSE, cy), at(x1 + BROWSE, cy), at(cx, y0 - BROWSE)];
    // 正面走得到就站正面，不然才從旁邊看。
    const spots = [front, around].map((list) => list.filter(reach)).find((list) => list.length > 0) ?? [];
    return { index, slots: KINDS[item.kind].racks!.length, spots };
  });
}

/** 這張桌子在不在露台上 */
export const isOutside = (base: Pick<Room, 'terrace' | 'width'>, table: Pick<Item, 'x'>): boolean => base.terrace !== null && table.x > base.width;

function navFor({ width, depth, outer, terrace, stations, trash }: Room, items: Item[]): Nav {
  return buildNav(outer, depth, [
    // 露台後面是人行道，不能走
    ...(terrace ? [[width, -9, outer + 9, terrace[1]] as Box] : []),
    [0, 0, 1.7 * CORNER, 2 * CORNER],
    [KITCHEN_FROM, 0, width - KITCHEN_RIGHT, MACHINE_DEPTH],
    ...Object.values(stations).map(({ left, right }): Box => [left, COUNTER_Y - 0.5, right, COUNTER_Y + 0.5]),
    [trash.x - 0.3, trash.y - 0.3, trash.x + 0.3, trash.y + 0.3],
    ...items.filter((i) => !i.away).flatMap((i) => KINDS[i.kind].solids.map((box) => placed(box, i))),
  ]);
}

/** 家具的範圍換成店內座標，翻轉時左右對調；掛牆和放吧台的翻轉只換模型方向。 */
function placed([x0, y0, x1, y1]: Box, item: Item): Box {
  if (KINDS[item.kind].mount) return [item.x + x0, item.y + y0, item.x + x1, item.y + y1];
  const [a, b] = [spotOn(item, x0, y0), spotOn(item, x1, y1)];
  return [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y)];
}

/** 家具自己的方向裡，離中心 (dx, dy) 的地方，在店裡是哪裡；翻轉和轉向都算進去 */
export function spotOn({ x, y, flip, turn }: Pick<Item, 'x' | 'y' | 'flip' | 'turn'>, dx: number, dy: number): Point {
  let [a, b] = [flip ? -dx : dx, dy];
  for (let i = 0; i < (turn ?? 0); i++) [a, b] = [-b, a];
  return { x: x + a, y: y + b };
}

/** 坐在沙發上面向哪一邊：0 右、1 前（鏡頭）、2 左、3 後 */
export const facingOf = ({ flip, turn }: Pick<Item, 'flip' | 'turn'>): number => ((flip ? 2 : 0) + (turn ?? 0)) % 4;

export const boxOf = (item: Item): Box => placed(KINDS[item.kind].box, item);

/** 原地左右翻轉：佔地範圍不變，只有方向對調。 */
export function flipped(item: Item): Item {
  if (KINDS[item.kind].mount) return { ...item, flip: !item.flip };
  const [x0, , x1] = boxOf(item);
  return { ...item, x: Math.round((x0 + x1 - item.x) * 100) / 100, flip: !item.flip };
}

/** 原地順時針轉 90 度，中心不動；掛牆和放吧台的只能左右翻 */
export function turned(base: Pick<Room, 'outer' | 'depth'>, item: Item): Item {
  if (KINDS[item.kind].mount) return flipped(item);
  const { turn, ...rest } = item;
  const next: Item = { ...rest, ...(turn !== 3 && { turn: ((turn ?? 0) + 1) as Turn }) };
  const [a, b] = [boxOf(item), boxOf(next)];
  return snapped(base, { ...next, x: cm(next.x + (a[0] + a[2] - b[0] - b[2]) / 2), y: cm(next.y + (a[1] + a[3] - b[1] - b[3]) / 2) });
}

// ---------- 擺放檢查 ----------

/** 一定要留空的地方：吧台前的走道、門口和排隊區。 */
export function keepClear({ width, outer, terrace }: Room): Box[] {
  return [
    [0, 0, width, KITCHEN + 2.65],
    ...(terrace ? [[width, terrace[1], outer, KITCHEN + 2.65] as Box] : []),
    [0, KITCHEN + 5.75, 1.55, KITCHEN + 7.45],
    [0.75, KITCHEN + 2.65, 1.55, KITCHEN + 5.75],
  ];
}

/** 地毯最後面可以鋪到哪裡 */
const RUG_FROM = KITCHEN + 1.85;

const overlaps = (a: Box, b: Box) => a[0] < b[2] - 0.01 && b[0] < a[2] - 0.01 && a[1] < b[3] - 0.01 && b[1] < a[3] - 0.01;

// ---------- 牆面和吧台 ----------

/** 吧台小物放在檯面後半邊這一條線上 */
export const COUNTER_BACK = Math.round((COUNTER_Y - 0.28) * 100) / 100;
/** 左牆的燈 */
const WALL_LAMP = KITCHEN + 4.6;

/** 左牆可以掛東西的範圍：用餐區那一段，避開門和壁燈 */
export function wallRuns({ depth }: Room): [number, number][] {
  return cut([[KITCHEN + 1.3, depth - 0.25]], [[WALL_LAMP - 0.3, WALL_LAMP + 0.3], [DOOR.y - 1, DOOR.y + 1]]);
}

/** 吧台檯面空著的範圍：避開咖啡機、磨豆機、茶壺和甜點玻璃櫃 */
export function counterRuns({ stations: { drink, dessert } }: Room): [number, number][] {
  return cut([[drink.left + 0.1, drink.right - 0.1], [dessert.left + 0.1, dessert.right - 0.1]], [[drink.left + 0.2, drink.left + 2.3], [dessert.center - 0.92, dessert.center + 0.92]]);
}

/** 從幾段範圍裡挖掉一些範圍 */
function cut(runs: [number, number][], holes: [number, number][]): [number, number][] {
  let left = runs;
  for (const [h0, h1] of holes) left = left.flatMap(([a, b]): [number, number][] => (h1 <= a || h0 >= b ? [[a, b]] : ([[a, h0], [h1, b]] as [number, number][]).filter(([c, d]) => d - c > 0.05)));
  return left;
}

/** 掛牆、放吧台的東西有什麼問題 */
function mountProblem(base: Room, items: Item[]): string | null {
  const mounted = items.filter((i) => !i.away && KINDS[i.kind].mount);
  for (const [i, item] of mounted.entries()) {
    const wall = KINDS[item.kind].mount === 'wall';
    const [x0, y0, x1, y1] = boxOf(item);
    const [from, to] = wall ? [y0, y1] : [x0, x1];
    const runs = wall ? wallRuns(base) : counterRuns(base);
    const onLine = wall ? item.x === 0 : item.y === COUNTER_BACK;
    if (!onLine || !runs.some(([a, b]) => from >= a - 0.01 && to <= b + 0.01)) return wall ? '牆上這裡掛不下（門、燈和廚房那段不能掛）' : '吧台上這裡放不下（機器和玻璃櫃旁邊不能放）';
    if (mounted.some((other, j) => j > i && KINDS[other.kind].mount === KINDS[item.kind].mount && overlaps(boxOf(other), [x0, y0, x1, y1]))) return wall ? '和牆上其他裝飾重疊了' : '和吧台上其他小物重疊了';
  }
  return null;
}

/** 掛牆、放吧台的東西沿著那條線找空位 */
function mountSpot(base: Room, items: Item[], item: Item): Item | null {
  const wall = KINDS[item.kind].mount === 'wall';
  const fits = (spot: Item) => mountProblem(base, [...items, spot]) === null;
  const start = { ...item, away: undefined, ...(wall ? { x: 0 } : { y: COUNTER_BACK }) };
  delete start.away;
  if (fits(start)) return start;
  for (const [a, b] of wall ? wallRuns(base) : counterRuns(base)) {
    for (let v = a; v <= b; v += 0.1) {
      const spot = { ...start, ...(wall ? { y: Math.round(v * 10) / 10 } : { x: Math.round(v * 10) / 10 }) };
      if (fits(spot)) return spot;
    }
  }
  return null;
}

/** 每個場景的吧台位置不同：牆上和吧台上的小物放不住的，沿著線換個位置，真的沒位置才收起來 */
export function remount(base: Room, items: Item[]): Item[] {
  if (mountProblem(base, items) === null) return items;
  const kept: Item[] = [];
  return items.map((item) => {
    if (item.away || !KINDS[item.kind].mount) return item;
    const spot = mountSpot(base, kept, item);
    if (spot) kept.push(spot);
    return spot ?? { ...item, away: true };
  });
}

/** 這樣擺有什麼問題；沒問題回傳 null。 */
export function problem(base: Room, items: Item[]): string | null {
  const mount = mountProblem(base, items);
  if (mount) return mount;
  const out = items.filter((i) => !i.away && !KINDS[i.kind].mount);
  const boxes = out.map(boxOf);
  const clear = keepClear(base);
  for (const [i, box] of boxes.entries()) {
    if (box[0] < -0.01 || box[1] < -0.01 || box[2] > base.outer + 0.01 || box[3] > base.depth + 0.01) return '超出店面了';
    if (base.terrace && box[2] > base.width + 0.01 && box[1] < base.terrace[1] - 0.01) return '超出露台了';
    const flat = KINDS[out[i]!.kind].flat;
    // 地毯只要不壓到別的地毯和吧台就好，走道上、家具底下都可以鋪。
    if (flat ? box[1] < RUG_FROM : clear.some((c) => overlaps(box, c))) return flat ? '地毯不能鋪到吧台底下' : '這裡是走道或門口，要留空';
    if (boxes.some((other, j) => j > i && KINDS[out[j]!.kind].flat === flat && overlaps(box, other))) return flat ? '和其他地毯重疊了' : '和其他家具重疊了';
  }
  const seats = seatsOf(out);
  if (seats.length === 0) return '至少要留一組座位給客人';
  if (seats.length > seatLimit(base)) return `這個店面最多擺 ${seatLimit(base)} 組座位，先收起一組`;
  const nav = navFor(base, items);
  const reach = isReachable(nav, START);
  const stuck = seats.some((t) => !(standsAt(t).some(reach) && seatEntries(t).some(reach)));
  return stuck || !reach(INSIDE) ? '這樣有座位會走不到' : null;
}

/** 這件貨架擺在這裡，客人走不到（不是貨架就一定沒問題） */
export function isShelfBlocked(base: Room, items: Item[], index: number): boolean {
  return shelvesOf(items, navFor(base, items)).some((s) => s.index === index && s.spots.length === 0);
}

/** 擺出來的貨架有沒有哪一座客人走不到 */
export const anyShelfBlocked = (base: Room, items: Item[]): boolean => shelvesOf(items, navFor(base, items)).some((s) => s.spots.length === 0);

/** 找貨架的位置時，最多略過幾個客人走不到的空位 */
const SHELF_TRIES = 40;

/** 幫一件家具找空位，先試它原本的位置，再從前面往後找；貨架盡量找客人走得到的。找不到回傳 null。 */
export function findSpot(base: Room, items: Item[], item: Item): Item | null {
  if (KINDS[item.kind].mount) return mountSpot(base, items, item);
  const fits = (spot: Item) => problem(base, [...items, spot]) === null;
  const blocked = (spot: Item) => isShelfBlocked(base, [...items, spot], items.length);
  const { away: _, ...start } = item;
  // 原本就擺著的不動它；從倉庫拿出來的才挑位置。
  let spare: Item | null = null;
  if (fits(start)) {
    if (!item.away || !blocked(start)) return start;
    spare = start;
  }
  let tries = 0;
  for (let y = base.depth - 0.2; y > KITCHEN + 2.6; y -= 0.3) {
    for (let x = 0.3; x < base.outer; x += 0.3) {
      const spot = { ...start, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
      if (!fits(spot)) continue;
      if (!blocked(spot)) return spot;
      spare ??= spot;
      if (++tries >= SHELF_TRIES) return spare;
    }
  }
  return spare;
}

/** 一件一件擺進去：先試原本的位置，擺不下就找空位，再不行就收進倉庫。座位優先。 */
function settle(base: Room, items: Item[]): Item[] {
  const result: Item[] = [];
  for (const item of [...items].sort((a, b) => Number(KINDS[b.kind].seat ?? 0) - Number(KINDS[a.kind].seat ?? 0))) {
    result.push(item.away ? item : (findSpot(base, result, item) ?? { ...item, away: true }));
  }
  return result;
}

/** 擴建時保留玩家的擺法：靠右牆和前緣的東西跟著外移，再補上新增的座位和擺飾。擺不下的先收進倉庫。
 *  還照著場景布局擺的東西，換到大一級的布局位置。 */
export function growItems(from: Room, to: Room, items: Item[]): Item[] {
  const seated = seatsOf(items);
  /** i 擺在 from 布局裡的哪個位置，就給 to 布局裡同一個位置；露台上的還是在露台 */
  const slotOf = (i: Item): Item | undefined => {
    const { seat } = KINDS[i.kind];
    for (const patio of seat ? [false, true] : [false]) {
      const like = (d: Item) => (seat ? KINDS[d.kind].seat && (d.kind === 'patio') === patio : d.kind === i.kind);
      const at = from.items.filter(like).findIndex((d) => d.x === i.x && d.y === i.y && d.flip === i.flip && !i.turn);
      if (at >= 0) return to.items.filter(like)[at];
    }
    return undefined;
  };
  const byPlan = seated.every((i) => slotOf(i));
  const planned = (i: Item): Item | null => {
    const slot = i.away || (KINDS[i.kind].seat ? !byPlan : !isBase(i.kind)) ? undefined : slotOf(i);
    return slot ? { ...i, x: slot.x, y: slot.y, flip: slot.flip } : null;
  };
  /** 露台上的跟著店面往右移；店裡靠右牆的也是 */
  const shift = (i: Item) => (KINDS[i.kind].mount ? false : i.x > from.width || (i.x > from.width - 1.7 && !KINDS[i.kind].seat));
  const moved = items.map((i) => planned(i) ?? ({
    ...i,
    x: shift(i) ? cm(i.x + to.width - from.width) : i.x,
    y: i.y > from.depth - 0.9 && !KINDS[i.kind].seat ? cm(i.y + to.depth - from.depth) : i.y,
  }));
  return settle(to, remount(to, [...moved, ...missingBase(to, items)]));
}

/** 店面加大以前的擺法：照比例拉開，相對位置不變。拉開後會卡到走道或別的家具時，那一件就少移一點 */
export function spreadItems(level: number, to: Room, items: Item[]): Item[] {
  const from = SMALLER[level]!;
  const result = [...items];
  const placed: Item[] = [];
  const order = items.map((_, i) => i).sort((a, b) => Number(KINDS[items[b]!.kind].seat ?? 0) - Number(KINDS[items[a]!.kind].seat ?? 0));
  for (const i of order) {
    const item = items[i]!;
    if (item.away || KINDS[item.kind].mount) continue;
    const x = cm((item.x * to.width) / from.width);
    const y = cm(KITCHEN + ((item.y - KITCHEN) * (to.depth - KITCHEN)) / (from.depth - KITCHEN));
    const tries = [{ x, y }, { x, y: item.y }, { x: item.x, y }, { x: item.x, y: item.y }].map((at) => ({ ...item, ...at }));
    const spot = tries.find((t) => problem(to, [...placed, t]) === null) ?? findSpot(to, placed, item) ?? { ...item, away: true };
    result[i] = spot;
    if (!spot.away) placed.push(spot);
  }
  return result;
}

/** 這個等級本來該有、但 items 裡少了的家具 */
function missingBase(base: Room, items: Item[]): Item[] {
  const have = items.map((i) => i.kind);
  return base.items.filter(({ kind }) => {
    const at = have.indexOf(kind);
    if (at >= 0) have.splice(at, 1);
    return at < 0;
  });
}

/** 改回預設擺法：原本就有的家具歸位，買來的收進倉庫。順序不變，畫面才對得上。 */
export function resetItems(base: Room, items: Item[]): Item[] {
  const defaults = [...base.items];
  return items.map((item) => {
    const at = defaults.findIndex((d) => d.kind === item.kind);
    return isBase(item.kind) && at >= 0 ? { ...defaults.splice(at, 1)[0]! } : { ...item, away: true };
  });
}

/** 存檔裡的家具少了就補、多了就刪，擺不下就改回預設擺法；買來的家具一件都不會少。 */
export function repairItems(base: Room, items: Item[]): Item[] {
  const spare = base.items.map((i) => i.kind);
  const kept = items.filter(({ kind }) => {
    if (!isBase(kind)) return true;
    const at = spare.indexOf(kind);
    if (at >= 0) spare.splice(at, 1);
    return at >= 0;
  });
  const all = remount(base, [...kept, ...missingBase(base, kept).map((i) => ({ ...i }))]);
  return problem(base, all) === null ? all : resetItems(base, all);
}

// ---------- 走路 ----------

/** 店員服務一張桌子可以站的位置 */
const standsAt = (table: Item): Point[] => [-1.15, 1.15].map((dy) => spotOn(table, 0, dy));
/** 客人從沙發和桌子之間的縫進出 */
const GAP = -0.52 * SHOP_SCALE;
const seatEntries = (table: Item): Point[] => [-1.15, 1.15].map((dy) => spotOn(table, GAP, dy));

export const chair = (table: Item): Point => spotOn(table, (SOFA_OFFSET + 0.08) * SHOP_SCALE, 0);
export const atCounter = (x: number): Point => ({ x, y: COUNTER_AISLE_Y });

export const pathToTable = ({ nav }: Layout, from: Point, table: Item): Point[] => findPath(nav, from, standsAt(table));
export const pathTo = ({ nav }: Layout, from: Point, to: Point): Point[] => findPath(nav, from, [to]);

/** 走到離 to 最近、走得到的地方 */
export const pathToNear = ({ nav }: Layout, from: Point, to: Point): Point[] => findPath(nav, from, [nearestReachable(nav, from, to)]);

/** 還在門外的客人要先走進門，店裡的格子圖才找得到路。 */
const enter = (from: Point): Point[] => (from.x < INSIDE.x ? [INSIDE] : []);

/** 去排隊：先直走進門再轉彎，才不會擦到門邊的家具。 */
export function pathToQueue(from: Point, spot: Point): Point[] {
  if (from.x === spot.x && from.y === spot.y) return [];
  return from.x < spot.x ? [{ x: spot.x, y: DOOR.y }, spot] : [spot];
}

export function pathToSeat({ nav }: Layout, from: Point, table: Item): Point[] {
  const inside = enter(from);
  return [...inside, ...findPath(nav, inside[0] ?? from, seatEntries(table)), spotOn(table, GAP, 0), chair(table)];
}

/** 吃完起身，走去貨架前 */
export const pathToShelf = ({ nav }: Layout, table: Item, spot: Point): Point[] => [
  spotOn(table, GAP, 0),
  ...[spot, ...findPath(nav, spot, seatEntries(table))].reverse(),
];

/** 從門口走到吧台前 */
export function pathToCounter({ nav }: Layout, from: Point, x: number): Point[] {
  const inside = enter(from);
  return [...inside, ...findPath(nav, inside[0] ?? from, [atCounter(x)])];
}
export function pathOut({ nav }: Layout, from: Point, table: Item | null): Point[] {
  if (!table) return from.x < 0 ? [DOOR] : [...findPath(nav, from, [INSIDE]), DOOR];
  // 從門口往座位找路再倒過來走，就會選離門口近的那一側。
  const back = [INSIDE, ...findPath(nav, INSIDE, seatEntries(table))].reverse();
  return [spotOn(table, GAP, 0), ...back, DOOR];
}
