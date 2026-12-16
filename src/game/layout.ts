// 店內座標，單位約等於公尺；x 往右、y 往鏡頭方向。畫面和規則共用。
// 房間大小和吧台看擴建等級（ROOMS），家具看玩家的擺法（Item[]）。
import type { StationId } from './menu.ts';
import { buildNav, isReachable, findPath, type Box, type Nav } from './nav.ts';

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

export type ItemKind = 'table' | 'planter' | 'plant' | 'piano' | 'easel' | 'mascot';

/** 一件可以搬動的家具 */
export interface Item extends Point {
  kind: ItemKind;
  /** 左右翻轉 */
  flip: boolean;
  /** 收進倉庫，不擺出來 */
  away?: boolean;
}

/** 擴建等級決定的部分，玩家不能搬 */
export interface Room {
  width: number;
  depth: number;
  stations: Record<StationId, Station>;
  trash: Point;
  /** 預設的擺法 */
  items: Item[];
}

export interface Layout extends Room {
  /** 目前擺出來的桌子；順序就是座位編號 */
  tables: Item[];
  nav: Nav;
}

export const WALL = 3;
export const COUNTER_Y = 1.3;
export const COUNTER_HEIGHT = 0.95;
/** 沙發在桌子左邊（翻轉後在右邊） */
export const SOFA_OFFSET = -1.05;
const COUNTER_AISLE_Y = 2.3;

export const DOOR: Point = { x: -0.7, y: 6.6 };
const INSIDE: Point = { x: 0.5, y: 6.6 };
export const QUEUE: Point[] = [
  { x: 1.1, y: 5.4 },
  { x: 1.1, y: 4.4 },
  { x: 1.1, y: 3.4 },
];
export const START: Point = { x: 7, y: COUNTER_AISLE_Y };

/** box 是佔地範圍，solids 是走路時要繞開的部分，都以家具中心為準。[左, 後, 右, 前] */
export const KINDS: Record<ItemKind, { name: string; icon: string; box: Box; solids: Box[]; height: number }> = {
  table: { name: '座位', icon: '🛋️', box: [-1.6, -0.95, 0.97, 0.95], solids: [[-1.55, -0.92, -0.6, 0.92], [-0.42, -0.65, 0.42, 0.65], [0.49, -0.08, 0.95, 0.38]], height: 0.9 },
  planter: { name: '花架', icon: '🌷', box: [-0.55, -0.17, 0.55, 0.17], solids: [[-0.55, -0.17, 0.55, 0.17]], height: 0.9 },
  plant: { name: '盆栽', icon: '🪴', box: [-0.28, -0.28, 0.28, 0.28], solids: [[-0.22, -0.22, 0.22, 0.22]], height: 1 },
  piano: { name: '鋼琴', icon: '🎹', box: [-1, -0.8, 0.45, 0.8], solids: [[-1, -0.25, -0.5, 0.25], [-0.5, -0.8, 0.45, 0.8]], height: 1.3 },
  easel: { name: '立牌', icon: '🪧', box: [-0.4, -0.6, 0.4, 0.2], solids: [[-0.4, -0.5, 0.4, 0.15]], height: 1.3 },
  mascot: { name: '大擺飾', icon: '🧸', box: [-0.65, -0.75, 0.65, 0.95], solids: [[-0.5, -0.6, 0.5, 0.8]], height: 1.4 },
};

// ---------- 各等級的房間和預設擺法 ----------

const FIRST_ROW = 4.75;
const SECOND_ROW = 8.45;

function station(left: number, count: number): Station {
  return { left, right: left + 2.3 + count, center: left + 1.1, slots: Array.from({ length: count }, (_, i) => left + 2.7 + i) };
}

function room(width: number, depth: number, rows: number[][], slots: number): Room {
  const drink = station(2.4, slots);
  const dessert = station(drink.right + 0.6, slots);
  const item = (kind: ItemKind, x: number, y: number): Item => ({ kind, x, y: Math.round(y * 100) / 100, flip: false });
  const front = depth - 0.3;
  return {
    width,
    depth,
    stations: { drink, dessert },
    trash: { x: dessert.right + 0.9, y: COUNTER_Y },
    items: [
      ...rows.flatMap((xs, row) => xs.map((x) => item('table', x, row === 0 ? FIRST_ROW : SECOND_ROW))),
      item('planter', 5.1, front),
      item('planter', 9.2, front),
      ...(width > 15 ? [item('planter', 13.4, front)] : []),
      item('plant', 0.4, 2.95),
      item('plant', 0.4, 5.4),
      ...(rows.length > 1 ? [item('plant', 0.5, 9)] : []),
      item('piano', width - 0.5, 3.5),
      item('easel', rows.length > 1 ? 1.65 : 2, front - 0.02),
      item('mascot', width - 0.7, 5.2),
    ],
  };
}

/** 依擴建等級排列：開店的小店，加上三次擴建。 */
export const ROOMS: Room[] = [
  room(14, 7.5, [[3.7, 6.3, 8.9, 11.5]], 2),
  room(17.6, 7.5, [[3.7, 6.3, 8.9, 11.5, 14.1]], 3),
  room(17.6, 10.2, [[3.7, 6.3, 9.7, 12.3], [3.7, 6.3, 9.7, 12.3]], 3),
  room(19.2, 10.2, [[3.7, 6.3, 8.9, 12.3, 14.9], [3.7, 6.3, 8.9, 12.3, 14.9]], 4),
];

export function buildLayout(base: Room, items: Item[] = base.items): Layout {
  return { ...base, items, tables: items.filter((i) => i.kind === 'table' && !i.away), nav: navFor(base, items) };
}

function navFor({ width, depth, stations, trash }: Room, items: Item[]): Nav {
  return buildNav(width, depth, [
    [0, 0, 1.7, 2],
    ...Object.values(stations).map(({ left, right }): Box => [left, 0, right, COUNTER_Y + 0.5]),
    [trash.x - 0.3, trash.y - 0.3, trash.x + 0.3, trash.y + 0.3],
    ...items.filter((i) => !i.away).flatMap((i) => KINDS[i.kind].solids.map((box) => placed(box, i))),
  ]);
}

/** 家具的範圍換成店內座標，翻轉時左右對調。 */
function placed([x0, y0, x1, y1]: Box, { x, y, flip }: Item): Box {
  return flip ? [x - x1, y + y0, x - x0, y + y1] : [x + x0, y + y0, x + x1, y + y1];
}

export const boxOf = (item: Item): Box => placed(KINDS[item.kind].box, item);

/** 原地左右翻轉：佔地範圍不變，只有方向對調。 */
export function flipped(item: Item): Item {
  const [x0, , x1] = boxOf(item);
  return { ...item, x: Math.round((x0 + x1 - item.x) * 100) / 100, flip: !item.flip };
}

// ---------- 擺放檢查 ----------

/** 一定要留空的地方：吧台前的走道、門口和排隊區。 */
export function keepClear({ width }: Room): Box[] {
  return [
    [0, 0, width, 2.65],
    [0, 5.75, 1.55, 7.45],
    [0.75, 2.65, 1.55, 5.75],
  ];
}

const overlaps = (a: Box, b: Box) => a[0] < b[2] - 0.01 && b[0] < a[2] - 0.01 && a[1] < b[3] - 0.01 && b[1] < a[3] - 0.01;

/** 這樣擺有什麼問題；沒問題回傳 null。 */
export function problem(base: Room, items: Item[]): string | null {
  const out = items.filter((i) => !i.away);
  const boxes = out.map(boxOf);
  const clear = keepClear(base);
  for (const [i, box] of boxes.entries()) {
    if (box[0] < -0.01 || box[1] < -0.01 || box[2] > base.width + 0.01 || box[3] > base.depth + 0.01) return '超出店面了';
    if (clear.some((c) => overlaps(box, c))) return '這裡是走道或門口，要留空';
    if (boxes.some((other, j) => j > i && overlaps(box, other))) return '和其他家具重疊了';
  }
  const nav = navFor(base, items);
  const reach = isReachable(nav, START);
  const stuck = out.some((t) => t.kind === 'table' && !(standsAt(t).some(reach) && seatEntries(t).some(reach)));
  return stuck || !reach(INSIDE) ? '這樣有座位會走不到' : null;
}

/** 幫一件家具找空位，先試它原本的位置，再從前面往後找。找不到回傳 null。 */
export function findSpot(base: Room, items: Item[], item: Item): Item | null {
  const fits = (spot: Item) => problem(base, [...items, spot]) === null;
  const { away: _, ...start } = item;
  if (fits(start)) return start;
  for (let y = base.depth - 0.2; y > 2.6; y -= 0.3) {
    for (let x = 0.3; x < base.width; x += 0.3) {
      const spot = { ...start, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
      if (fits(spot)) return spot;
    }
  }
  return null;
}

/** 擴建時保留玩家的擺法：靠右牆和前緣的東西跟著外移，再補上新增的桌子和擺飾。放不下就回傳 undefined（改用預設）。 */
export function growItems(from: Room, to: Room, items: Item[]): Item[] | undefined {
  const moved = items.map((i) => ({
    ...i,
    x: i.x > from.width - 1.7 && i.kind !== 'table' ? i.x + to.width - from.width : i.x,
    y: i.y > from.depth - 0.9 && i.kind !== 'table' ? i.y + to.depth - from.depth : i.y,
  }));
  const result: Item[] = [...moved];
  for (const kind of Object.keys(KINDS) as ItemKind[]) {
    const wanted = to.items.filter((i) => i.kind === kind);
    for (const extra of wanted.slice(items.filter((i) => i.kind === kind).length)) {
      const spot = findSpot(to, result, extra);
      if (!spot) return undefined;
      result.push(spot);
    }
  }
  return problem(to, result) === null ? result : undefined;
}

// ---------- 走路 ----------

const side = (table: Item, dx: number) => table.x + (table.flip ? -dx : dx);

/** 店員服務一張桌子可以站的位置 */
const standsAt = (table: Item): Point[] => [-1.15, 1.15].map((dy) => ({ x: table.x, y: table.y + dy }));
/** 客人從沙發和桌子之間的縫進出 */
const GAP = -0.52;
const seatEntries = (table: Item): Point[] => [-1.15, 1.15].map((dy) => ({ x: side(table, GAP), y: table.y + dy }));

export const chair = (table: Item): Point => ({ x: side(table, SOFA_OFFSET + 0.08), y: table.y });
export const atCounter = (x: number): Point => ({ x, y: COUNTER_AISLE_Y });

export const pathToTable = ({ nav }: Layout, from: Point, table: Item): Point[] => findPath(nav, from, standsAt(table));
export const pathTo = ({ nav }: Layout, from: Point, to: Point): Point[] => findPath(nav, from, [to]);

/** 還在門外的客人要先走進門，店裡的格子圖才找得到路。 */
const enter = (from: Point): Point[] => (from.x < INSIDE.x ? [INSIDE] : []);

export function pathToSeat({ nav }: Layout, from: Point, table: Item): Point[] {
  const inside = enter(from);
  return [...inside, ...findPath(nav, inside[0] ?? from, seatEntries(table)), { x: side(table, GAP), y: table.y }, chair(table)];
}

export function pathOut({ nav }: Layout, from: Point, table: Item | null): Point[] {
  if (!table) return from.x < INSIDE.x ? [DOOR] : [...findPath(nav, from, [INSIDE]), DOOR];
  // 從門口往座位找路再倒過來走，就會選離門口近的那一側。
  const back = [INSIDE, ...findPath(nav, INSIDE, seatEntries(table))].reverse();
  return [{ x: side(table, GAP), y: table.y }, ...back, DOOR];
}
