// 找路：把店面切成小格子，家具擋住的格子不能走，用 A* 找最短路，再把彎彎曲曲的路拉直。
import type { Point } from './layout.ts';

/** [左, 後, 右, 前] */
export type Box = [number, number, number, number];

export interface Nav {
  width: number;
  depth: number;
  cols: number;
  rows: number;
  /** 已經加上人的寬度 */
  solids: Box[];
  blocked: Uint8Array;
}

const CELL = 0.2;
/** 人的半徑；走路時離家具至少這麼遠 */
const BODY = 0.2;

export function buildNav(width: number, depth: number, boxes: Box[]): Nav {
  const cols = Math.floor(width / CELL);
  const rows = Math.floor(depth / CELL);
  const solids = boxes.map(([x0, y0, x1, y1]): Box => [x0 - BODY, y0 - BODY, x1 + BODY, y1 + BODY]);
  const nav: Nav = { width, depth, cols, rows, solids, blocked: new Uint8Array(cols * rows) };
  // 只標記家具蓋到的格子，比每一格都檢查所有家具快得多；擺放家具時會重算很多次。
  const edge = BODY / 2;
  for (const [x0, y0, x1, y1] of [...solids, [-9, -9, edge, depth + 9], [-9, -9, width + 9, edge], [width - edge, -9, width + 9, depth + 9], [-9, depth - edge, width + 9, depth + 9]] as Box[]) {
    for (let j = Math.max(0, Math.floor(y0 / CELL - 0.5)); j < rows && (j + 0.5) * CELL < y1; j++) {
      if ((j + 0.5) * CELL <= y0) continue;
      for (let i = Math.max(0, Math.floor(x0 / CELL - 0.5)); i < cols && (i + 0.5) * CELL < x1; i++) {
        if ((i + 0.5) * CELL > x0) nav.blocked[j * cols + i] = 1;
      }
    }
  }
  return nav;
}

const center = ({ cols }: Nav, i: number): Point => ({ x: ((i % cols) + 0.5) * CELL, y: (Math.floor(i / cols) + 0.5) * CELL });

/** 人的中心可不可以在這個點 */
export const isFree = (nav: Nav, { x, y }: Point): boolean => open(nav, x, y);

/** 找一條路會問好幾千次，所以寫成最省的樣子 */
function open({ width, depth, solids }: Nav, x: number, y: number): boolean {
  if (x < BODY / 2 || y < BODY / 2 || x > width - BODY / 2 || y > depth - BODY / 2) return false;
  for (let i = 0; i < solids.length; i++) {
    const s = solids[i]!;
    if (x > s[0] && x < s[2] && y > s[1] && y < s[3]) return false;
  }
  return true;
}

/** 離這個點最近、中間沒有東西擋住的格子；附近都不能走就回傳 -1。 */
function cellNear(nav: Nav, point: Point): number {
  const { x, y } = point;
  const { cols, rows, blocked } = nav;
  const cx = Math.floor(x / CELL);
  const cy = Math.floor(y / CELL);
  let best = -1;
  let bestDistance = Infinity;
  for (let j = Math.max(0, cy - 2); j <= Math.min(rows - 1, cy + 2); j++) {
    for (let i = Math.max(0, cx - 2); i <= Math.min(cols - 1, cx + 2); i++) {
      const cell = j * cols + i;
      if (blocked[cell]) continue;
      const distance = Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - y);
      if (distance < bestDistance && clearLine(nav, center(nav, cell), point)) [best, bestDistance] = [cell, distance];
    }
  }
  return best;
}

function anyCellNear(nav: Nav, { x, y }: Point): number {
  let best = -1;
  let bestDistance = 0.8;
  for (let cell = 0; cell < nav.blocked.length; cell++) {
    const at = center(nav, cell);
    const distance = Math.hypot(at.x - x, at.y - y);
    if (!nav.blocked[cell] && distance < bestDistance) [best, bestDistance] = [cell, distance];
  }
  return best;
}

/** 相鄰的格子和距離。斜走時兩邊都要是空的，才不會切過家具的角。 */
function eachNeighbour({ cols, rows, blocked }: Nav, cell: number, visit: (next: number, distance: number) => void): void {
  const x = cell % cols;
  const y = Math.floor(cell / cols);
  for (let dy = -1; dy <= 1; dy++) {
    const j = y + dy;
    if (j < 0 || j >= rows) continue;
    for (let dx = -1; dx <= 1; dx++) {
      const i = x + dx;
      if ((!dx && !dy) || i < 0 || i >= cols || blocked[j * cols + i]) continue;
      if (dx && dy && (blocked[y * cols + i] || blocked[j * cols + x])) continue;
      visit(j * cols + i, dx && dy ? Math.SQRT2 : 1);
    }
  }
}

/** 從 start 出發走得到的格子都標成 1 */
function flood(nav: Nav, start: Point): Uint8Array {
  const seen = new Uint8Array(nav.blocked.length);
  const first = cellNear(nav, start);
  const stack = first < 0 ? [] : [first];
  if (first >= 0) seen[first] = 1;
  while (stack.length > 0) {
    eachNeighbour(nav, stack.pop()!, (next) => {
      if (seen[next]) return;
      seen[next] = 1;
      stack.push(next);
    });
  }
  return seen;
}

/** 從 start 走得到的每一格的中心點 */
export function reachableCells(nav: Nav, start: Point): Point[] {
  return Array.from(flood(nav, start)).flatMap((seen, i) => (seen ? [center(nav, i)] : []));
}

/** 走得到的地方裡，離 to 最近的一點 */
export function nearestReachable(nav: Nav, start: Point, to: Point): Point {
  if (isReachable(nav, start)(to)) return to;
  let best = start;
  let bestDistance = Infinity;
  for (const cell of reachableCells(nav, start)) {
    const distance = Math.hypot(cell.x - to.x, cell.y - to.y);
    if (distance < bestDistance) [best, bestDistance] = [cell, distance];
  }
  return best;
}

/** 從 start 出發，回傳「這個點走不走得到」的函式。 */
export function isReachable(nav: Nav, start: Point): (point: Point) => boolean {
  const seen = flood(nav, start);
  return (point) => {
    if (!isFree(nav, point)) return false;
    const cell = cellNear(nav, point);
    return cell >= 0 && seen[cell] === 1;
  };
}

/** 走到 targets 裡最近的一個；結果不含起點，最後一點就是目標。走不到時直接走過去，遊戲才不會卡住。 */
export function findPath(nav: Nav, from: Point, targets: Point[]): Point[] {
  const goals = new Map<number, Point>();
  for (const target of targets) {
    const cell = isFree(nav, target) ? cellNear(nav, target) : -1;
    if (cell >= 0) goals.set(cell, target);
  }
  // 剛好貼著家具時（例如剛從座位起身）可能沒有直通的格子，就從最近的空格開始。
  let start = cellNear(nav, from);
  if (start < 0) start = anyCellNear(nav, from);
  if (start < 0 || goals.size === 0) return [targets[0]!];

  const ends = [...goals.keys()].map((cell) => [cell % nav.cols, Math.floor(cell / nav.cols)] as const);
  const guess = (cell: number) => {
    const x = cell % nav.cols;
    const y = Math.floor(cell / nav.cols);
    let least = Infinity;
    for (const end of ends) least = Math.min(least, Math.hypot(end[0] - x, end[1] - y));
    return least;
  };
  const cost = new Float32Array(nav.blocked.length).fill(Infinity);
  const parent = new Int32Array(nav.blocked.length).fill(-1);
  const heap = new Heap();
  cost[start] = 0;
  heap.push(start, guess(start));
  while (heap.size > 0) {
    const cell = heap.pop();
    const goal = goals.get(cell);
    if (goal) {
      const path: Point[] = [goal];
      for (let c = parent[cell]!; c >= 0; c = parent[c]!) path.push(center(nav, c));
      return straighten(nav, from, path.reverse());
    }
    eachNeighbour(nav, cell, (next, distance) => {
      const total = cost[cell]! + distance;
      if (total >= cost[next]! - 1e-4) return;
      cost[next] = total;
      parent[next] = cell;
      heap.push(next, total + guess(next));
    });
  }
  return [targets[0]!];
}

/** 能直接走到更後面的點，就跳過中間的。 */
function straighten(nav: Nav, from: Point, path: Point[]): Point[] {
  const result: Point[] = [];
  let at = from;
  for (let i = 0; i < path.length; ) {
    let far = path.length - 1;
    while (far > i && !clearLine(nav, at, path[far]!)) far--;
    at = path[far]!;
    result.push(at);
    i = far + 1;
  }
  return result;
}

function clearLine(nav: Nav, a: Point, b: Point): boolean {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.08);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (!open(nav, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
  }
  return true;
}

/** 依分數由小到大取出的佇列 */
class Heap {
  private readonly cells: number[] = [];
  private readonly scores: number[] = [];

  get size(): number {
    return this.cells.length;
  }

  push(cell: number, score: number): void {
    let i = this.cells.length;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (this.scores[up]! <= score) break;
      this.cells[i] = this.cells[up]!;
      this.scores[i] = this.scores[up]!;
      i = up;
    }
    this.cells[i] = cell;
    this.scores[i] = score;
  }

  pop(): number {
    const top = this.cells[0]!;
    const cell = this.cells.pop()!;
    const score = this.scores.pop()!;
    const n = this.cells.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        let child = i * 2 + 1;
        if (child >= n) break;
        if (child + 1 < n && this.scores[child + 1]! < this.scores[child]!) child++;
        if (this.scores[child]! >= score) break;
        this.cells[i] = this.cells[child]!;
        this.scores[i] = this.scores[child]!;
        i = child;
      }
      this.cells[i] = cell;
      this.scores[i] = score;
    }
    return top;
  }
}
