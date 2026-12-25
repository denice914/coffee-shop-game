// 自動擺設：座位照場景的布局排好，再幫每件擺飾找最適合的位置。只算位置，不碰畫面。
import type { DecorId } from './decors.ts';
import { DECOR_IDS } from './decors.ts';
import { COMFORT_REPEAT, KINDS, isBase, placedKinds, styleOf, type ItemKind, type StyleId } from './furniture.ts';
import { GRID, TERRACE_LANE, anyShelfBlocked, boxOf, findSpot, growItems, keepClear, problem, repairItems, resetItems, roomOf, seatLimit, spotOn, wallRuns, counterRuns, COUNTER_BACK, type Item, type Room } from './layout.ts';
import type { Box } from './nav.ts';
import { baseOf, decorOf, type Shop } from './shop.ts';

/** 和場景最搭的家具風格，會優先擺出來 */
const MATCHING: Record<DecorId, StyleId[]> = {
  city: ['retro', 'bakery'], seaside: ['ocean', 'tiki'], sweets: ['sweets'], stars: ['stars', 'space'], forest: ['forest', 'camping'],
  tea: ['tea', 'panda'], sky: ['sky'], garden: ['garden'], winter: ['winter', 'polar'], magic: ['magic', 'palace'],
};

/** 家具最多佔用餐區地板的幾成，再多就太擠 */
const FULLEST = 0.37;
/** 擺飾離座位至少多遠；擺飾之間至少多遠 */
const SEAT_GAP = 0.3;
const ITEM_GAP = 0.12;
/** 每件最多仔細檢查幾個候選位置；不行的位置附近就不再試 */
const TRIES = 14;
const NEARBY = 0.6;
/** 貨架前面留給客人站的深度 */
const BROWSING = 0.65;

const cm = (v: number) => Math.round(v * 100) / 100;
const hit = (a: Box, b: Box) => a[0] < b[2] - 0.005 && b[0] < a[2] - 0.005 && a[1] < b[3] - 0.005 && b[1] < a[3] - 0.005;
const grown = ([x0, y0, x1, y1]: Box, by: number): Box => [x0 - by, y0 - by, x1 + by, y1 + by];
const areaOf = (kind: ItemKind) => (KINDS[kind].box[2] - KINDS[kind].box[0]) * (KINDS[kind].box[3] - KINDS[kind].box[1]);
const middleOf = (item: Item) => {
  const [x0, y0, x1, y1] = boxOf(item);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
};
/** 把一件的整塊範圍的中心放到 (x, y) */
const centered = (item: Item, x: number, y: number): Item => {
  const at = middleOf(item);
  return { ...item, x: cm(item.x + x - at.x), y: cm(item.y + y - at.y) };
};
const out = ({ away: _, ...item }: Item): Item => item;
const isLoose = (kind: ItemKind) => !KINDS[kind].seat && !KINDS[kind].flat && !KINDS[kind].mount;

/** 值得擺出來的程度：舒適度、和場景搭不搭；同款太多就不加分 */
function worth(kind: ItemKind, style: DecorId, already: number): number {
  const own = styleOf(kind);
  return (already >= COMFORT_REPEAT ? 0 : KINDS[kind].comfort) + (own && MATCHING[style].includes(own) ? 4 : 0) - (already >= COMFORT_REPEAT ? 6 : 0);
}

/** 從最值得擺的開始排；同款越多越後面 */
function ranked(indexes: number[], items: Item[], style: DecorId): number[] {
  const seen = new Map<ItemKind, number>();
  return indexes
    .map((i) => ({ i, base: worth(items[i]!.kind, style, 0) }))
    .sort((a, b) => b.base - a.base)
    .map(({ i }) => {
      const { kind } = items[i]!;
      const count = seen.get(kind) ?? 0;
      seen.set(kind, count + 1);
      return { i, score: worth(kind, style, count) };
    })
    .sort((a, b) => b.score - a.score)
    .map(({ i }) => i);
}

/** 自動擺的一律轉回原本的方向 */
const straight = (item: Item): Item => {
  const { turn: _, ...rest } = out(item);
  return rest;
};

/** 座位前後要留給人走的地方；轉過的座位是左右兩邊 */
const accessOf = (seat: Item): Box[] =>
  [-1.1, 1.1].map((dy): Box => {
    const { x, y } = spotOn(seat, 0, dy);
    const [w, h] = (seat.turn ?? 0) % 2 ? [0.3, 0.62] : [0.62, 0.3];
    return [x - w, y - h, x + w, y + h];
  });

/** 一件落地擺飾放哪裡最好；placed 是已經擺好的。找不到就回傳 null。 */
function looseSpot(base: Room, placed: Item[], item: Item): Item | null {
  const { outer: width, depth, terrace } = base;
  const { height, racks, rest, motion } = KINDS[item.kind];
  const solid = placed.filter((i) => !i.away && !KINDS[i.kind].mount && !KINDS[i.kind].flat);
  const seats = solid.filter((i) => KINDS[i.kind].seat);
  const own = styleOf(item.kind);
  const blocked: Box[] = [
    ...keepClear(base),
    // 露台後面不能放，左邊那條走道也要留空
    ...(terrace ? ([[terrace[0], 0, terrace[2], terrace[1]], [terrace[0] - 0.35, 0, terrace[0] + TERRACE_LANE, depth]] as Box[]) : []),
    ...seats.flatMap((s) => [grown(boxOf(s), SEAT_GAP), ...accessOf(s)]),
    ...solid.filter((i) => !KINDS[i.kind].seat).map((i) => grown(boxOf(i), ITEM_GAP)),
    ...solid.filter((i) => KINDS[i.kind].racks).map((i): Box => [boxOf(i)[0], boxOf(i)[3], boxOf(i)[2], boxOf(i)[3] + BROWSING]),
  ];
  const friends = solid.filter((i) => (own && styleOf(i.kind) === own) || (rest && KINDS[i.kind].rest) || (racks && KINDS[i.kind].racks)).map(middleOf);
  const [w, d] = [KINDS[item.kind].box[2] - KINDS[item.kind].box[0], KINDS[item.kind].box[3] - KINDS[item.kind].box[1]];
  const found: { spot: Item; score: number }[] = [];
  const step = GRID / 2;
  const rows = Math.floor((depth - d) / step);
  const cols = Math.floor((width - w) / step);
  for (let j = 0; j <= rows + 1; j++) {
    // 最後一格貼齊前緣和右邊
    const y0 = j > rows ? depth - d : j * step;
    if (y0 < 5.8) continue;
    for (let i = 0; i <= cols + 1; i++) {
      const x0 = i > cols ? width - w : i * step;
      const box: Box = [x0, y0, x0 + w, y0 + d];
      if (blocked.some((b) => hit(box, b))) continue;
      const [cx, cy] = [x0 + w / 2, y0 + d / 2];
      const edge = Math.min(width - box[2], depth - box[3], cy > 10.6 || cy < 8.9 ? x0 : 9);
      // 一般擺飾靠邊放，走道才寬；會動的大擺設放在空曠的地方當主角
      let score = motion ? -Math.abs(cx - base.axis) * 0.08 - edge * 0.25 : -edge * 1.1;
      // 高的東西不要擋住後面的座位
      for (const s of seats) {
        const [sx0, , sx1, sy1] = boxOf(s);
        const across = Math.min(box[2], sx1) - Math.max(x0, sx0);
        const gap = y0 - sy1;
        if (across > 0 && gap > -0.1) score -= Math.max(0, height * 1.3 - gap - 0.35) * across * 1.4;
      }
      // 進門那一帶人最多
      if (x0 < 3.4 && box[3] > 8.7 && y0 < 10.9) score -= 1.5;
      if (racks) score -= Math.hypot(cx - 3, cy - 10) * 0.07;
      const near = friends.filter((f) => Math.hypot(f.x - cx, f.y - cy) < 3).length;
      score += Math.min(near, 2) * 0.55;
      const at = middleOf(item);
      found.push({ spot: { ...item, x: cm(item.x + cx - at.x), y: cm(item.y + cy - at.y) }, score });
    }
  }
  found.sort((a, b) => b.score - a.score);
  const failed: Item[] = [];
  for (const { spot } of found) {
    if (failed.some((f) => Math.hypot(f.x - spot.x, f.y - spot.y) < NEARBY)) continue;
    const all = [...placed, spot];
    if (problem(base, all) === null && !anyShelfBlocked(base, all)) return spot;
    failed.push(spot);
    if (failed.length >= TRIES) break;
  }
  return null;
}

/** 地毯：鋪在座位底下，先找同一套的座位 */
function rugSpot(base: Room, placed: Item[], item: Item): Item | null {
  const own = styleOf(item.kind);
  const seats = placed.filter((i) => !i.away && KINDS[i.kind].seat);
  const order = [...seats].sort((a, b) => Number(styleOf(b.kind) === own) - Number(styleOf(a.kind) === own) || Number(isBase(a.kind)) - Number(isBase(b.kind)));
  for (const seat of order) {
    const { x, y } = middleOf(seat);
    const spot = centered(item, x, y);
    // 太大的往裡面推一點，才不會超出店面
    const [x0, y0, x1, y1] = boxOf(spot);
    spot.x = cm(spot.x + Math.max(0, -x0) - Math.max(0, x1 - base.outer));
    spot.y = cm(spot.y + Math.max(0, 5.1 - y0) - Math.max(0, y1 - base.depth));
    if (problem(base, [...placed, spot]) === null) return spot;
  }
  return null;
}

/** 牆上或吧台上的小物：平均分散在能放的那幾段 */
function mountAll(base: Room, placed: Item[], items: Item[]): Item[] {
  const result: Item[] = [];
  for (const mount of ['wall', 'counter'] as const) {
    const size = (i: Item) => (mount === 'wall' ? KINDS[i.kind].box[3] - KINDS[i.kind].box[1] : KINDS[i.kind].box[2] - KINDS[i.kind].box[0]);
    const runs = (mount === 'wall' ? wallRuns(base) : counterRuns(base)).map(([a, b]) => ({ a, b, list: [] as Item[], used: 0 })).sort((p, q) => q.b - q.a - (p.b - p.a));
    for (const item of items.filter((i) => KINDS[i.kind].mount === mount)) {
      const run = runs.filter((r) => r.used + size(item) + (r.list.length + 1) * 0.08 <= r.b - r.a).sort((p, q) => q.b - q.a - q.used - (p.b - p.a - p.used))[0];
      if (!run) continue;
      run.list.push(item);
      run.used += size(item);
    }
    for (const { a, b, list, used } of runs) {
      const gap = (b - a - used) / (list.length + 1);
      let at = a + gap;
      for (const item of list) {
        const middle = at + size(item) / 2;
        result.push({ ...out(item), ...(mount === 'wall' ? { x: 0, y: cm(middle) } : { x: cm(middle), y: COUNTER_BACK }) });
        at += size(item) + gap;
      }
    }
  }
  // 圖案不在正中間的，擺不下就找最近的空位
  const kept = [...placed];
  return result.flatMap((item) => {
    const spot = problem(base, [...kept, item]) === null ? item : findSpot(base, kept, item);
    if (spot) kept.push(spot);
    return spot ? [spot] : [];
  });
}

/**
 * 整間店重新擺好：座位照 plan 這個場景的布局，擺飾各自找位置，太擠就留在倉庫。
 * onlyOut：倉庫裡的不動，只重排現在擺出來的。順序不變，畫面才對得上。
 */
export function autoArrange(base: Room, items: Item[], plan: DecorId = base.style, onlyOut = false): Item[] {
  const model = roomOf(base.level, plan, base.terrace !== null);
  const result: Item[] = items.map((i) => ({ ...i, away: true }));
  const usable = items.map((_, i) => i).filter((i) => !onlyOut || !items[i]!.away);
  const placed = () => result.filter((i) => !i.away);
  const put = (index: number, spot: Item | null) => {
    if (spot) result[index] = out(spot);
    return spot !== null;
  };

  // 座位：挑最舒適的，同一套的坐在一起
  const slots = model.items.filter((i) => KINDS[i.kind].seat);
  const seats = usable.filter((i) => KINDS[items[i]!.kind].seat);
  // 露台座位留在露台上，其他的先坐滿店裡
  const outside = seats.filter((i) => items[i]!.kind === 'patio');
  const inside = ranked(seats.filter((i) => !outside.includes(i)), items, base.style).slice(0, seatLimit(base) - outside.length);
  inside.sort((a, b) => (styleOf(items[a]!.kind) ?? '~').localeCompare(styleOf(items[b]!.kind) ?? '~') || a - b);
  const patios = slots.filter((s) => s.kind === 'patio');
  const free = [...slots.filter((s) => s.kind !== 'patio'), ...patios.slice(outside.length)];
  const chosen: [number, Item][] = [...outside.map((index, n): [number, Item] => [index, patios[n]!]), ...inside.map((index, n): [number, Item] => [index, free[n]!])];
  chosen.forEach(([index, slot]) => {
    const { x, y, flip } = slot;
    const spot = { ...straight(items[index]!), x, y, flip };
    put(index, problem(base, [...placed(), spot]) === null ? spot : findSpot(base, placed(), spot));
  });

  // 店裡原本就有的擺飾：照這個場景的位置
  const defaults = model.items.filter((i) => isBase(i.kind) && !KINDS[i.kind].seat);
  const rest: number[] = [];
  for (const index of usable) {
    const { kind } = items[index]!;
    if (!isBase(kind) || KINDS[kind].seat) continue;
    const at = defaults.findIndex((d) => d.kind === kind);
    const spot = at >= 0 ? { ...defaults.splice(at, 1)[0]! } : null;
    if (!spot || problem(base, [...placed(), spot]) !== null) rest.push(index);
    else put(index, spot);
  }

  // 買來的落地擺飾：先決定要擺哪些，再從大件開始找位置
  const loose = usable.filter((i) => !isBase(items[i]!.kind) && isLoose(items[i]!.kind));
  let room = (base.outer * (base.depth - 5.85)) * FULLEST - placed().filter((i) => !KINDS[i.kind].flat).reduce((sum, i) => sum + areaOf(i.kind), 0);
  const picked: number[] = [];
  for (const index of [...ranked(loose, items, base.style), ...rest]) {
    const area = areaOf(items[index]!.kind);
    if (area > room) continue;
    room -= area;
    picked.push(index);
  }
  picked.sort((a, b) => areaOf(items[b]!.kind) - areaOf(items[a]!.kind));
  for (const index of picked) put(index, looseSpot(base, placed(), straight(items[index]!)));

  for (const index of ranked(usable.filter((i) => KINDS[items[i]!.kind].flat), items, base.style)) put(index, rugSpot(base, placed(), straight(items[index]!)));

  const mounted = ranked(usable.filter((i) => KINDS[items[i]!.kind].mount), items, base.style);
  const spots = mountAll(base, placed(), mounted.map((i) => out(items[i]!)));
  for (const index of mounted) {
    const at = spots.findIndex((s) => s.kind === items[index]!.kind);
    if (at >= 0) put(index, spots.splice(at, 1)[0]!);
  }
  return problem(base, result) === null ? result : resetItems(base, items);
}

/** 幫一件家具找最好的位置；index 是 items 裡的第幾件。沒有空位回傳 null。 */
export function bestSpot(base: Room, items: Item[], index: number): Item | null {
  const others = items.filter((_, i) => i !== index);
  const item = straight(items[index]!);
  const { seat, flat, mount } = KINDS[item.kind];
  if (mount) return findSpot(base, others, items[index]!);
  if (flat) return rugSpot(base, others, item) ?? findSpot(base, others, items[index]!);
  if (!seat) return looseSpot(base, others, item) ?? findSpot(base, others, items[index]!);
  // 座位：先坐進這個場景的空位，再看其他布局的位置
  for (const plan of [base.style, ...DECOR_IDS]) {
    for (const { kind, x, y, flip } of roomOf(base.level, plan, base.terrace !== null).items) {
      if (!KINDS[kind].seat) continue;
      const spot = { ...item, x, y, flip };
      if (problem(base, [...others, spot]) === null) return spot;
    }
  }
  return findSpot(base, others, items[index]!);
}

/** 別的場景的擺法：離開時記住，回來時還原 */
export type Plans = Partial<Record<DecorId, { level: number; terrace?: true; items: Item[] }>>;

/** 換裝潢或搬家：每個場景各有自己的擺法。第一次去的場景，把現在擺出來的家具照那裡的布局擺好。 */
export function movedTo(shop: Shop, plans: Plans, next: Pick<Shop, 'place' | 'decor'>): { shop: Shop; plans: Plans } {
  const { items, decor: _, ...rest } = shop;
  const target: Shop = { ...rest, place: next.place, ...(next.decor && { decor: next.decor }) };
  const [from, to] = [decorOf(shop), decorOf(target)];
  if (from === to) return { shop: { ...target, ...(items && { items }) }, plans };
  const base = baseOf(target);
  const owned = items ?? baseOf(shop).items;
  const { [to]: kept, ...others } = plans;
  const saved: Plans = { ...others, ...(items && { [from]: { level: shop.level, ...(shop.terrace && { terrace: true }), items } }) };
  if (kept) return { shop: { ...target, items: restore(base, kept, owned) }, plans: saved };
  return { shop: { ...target, ...(items && { items: autoArrange(base, items, to, true) }) }, plans: saved };
}

/** 把記住的擺法拿回來：中間擴建過就跟著長大，後來買的補進去，已經不在的拿掉 */
function restore(base: Room, kept: { level: number; terrace?: true; items: Item[] }, owned: Item[]): Item[] {
  let list = kept.items;
  const open = kept.terrace === true;
  for (let level = kept.level; level < base.level; level++) list = growItems(roomOf(level, base.style, open), roomOf(level + 1, base.style, open), list);
  if (base.terrace && !open) list = growItems(roomOf(base.level, base.style), base, list);
  const spare = owned.filter((i) => !isBase(i.kind));
  list = list.filter((i) => {
    if (isBase(i.kind)) return true;
    const at = spare.findIndex((o) => o.kind === i.kind);
    if (at >= 0) spare.splice(at, 1);
    return at >= 0;
  });
  return repairItems(base, [...list, ...spare.map((i) => ({ ...i, away: true }))]);
}

/** 擺出來幾件、幾組座位、還有幾件在倉庫 */
export function tally(items: Item[]): { seats: number; things: number; stored: number; sets: number } {
  const shown = items.filter((i) => !i.away);
  const seats = shown.filter((i) => KINDS[i.kind].seat).length;
  return { seats, things: shown.length - seats, stored: items.length - shown.length, sets: [...placedKinds(items).values()].filter((n) => n >= 3).length };
}
