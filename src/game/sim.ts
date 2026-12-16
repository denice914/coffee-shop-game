// 遊戲規則。不碰畫面、時鐘和網路：
//   act()  收下玩家的操作
//   step() 讓時間前進
// state 是純資料，可以直接轉成 JSON。P2 由店長的手機執行這個檔案，店員只送 Action。

import { MENU, menuOf, type ItemId, type StationId } from './menu.ts';
import { GOODS, buyChance, shelfRoom, shelved, visitChance, type GoodsId, type Stock } from './goods.ts';
import { KINDS } from './furniture.ts';
import { DOOR, QUEUE, START, atCounter, boxOf, pathOut, pathTo, pathToNear, pathToQueue, pathToSeat, pathToShelf, pathToTable, type Layout, type Point } from './layout.ts';
import { LEVELS, comfortStars, layoutOf, newShop, patienceOf, spendingOf, type Shop } from './shop.ts';

export const DAY_SECONDS = 180;
/** 打烊前這段時間不再有新客人 */
export const LAST_ENTRY_SECONDS = 15;
export const LOOKS = 6;
/** 店員在 players 裡的編號；店員由規則自動指揮，不收玩家的操作 */
export const HELPER = 'helper';

const PLAYER_SPEED = 5.5;
const HELPER_SPEED = 4;
const CUSTOMER_SPEED = 2.8;
const MAX_TASKS = 6;
const EAT_SECONDS = 6;
/** 站在貨架前看多久 */
const LOOK_SECONDS = 2.2;
const PLAY_SECONDS = 1.6;
/** 玩家具讓等待中的客人恢復多少耐心，幾秒後才能再一次 */
const CHEER = 0.12;
const CHEER_SECONDS = 25;
const TWO_ITEMS_CHANCE = 0.35;

export type Action =
  | { kind: 'table'; seat: number }
  | { kind: 'make'; item: ItemId }
  | { kind: 'pickup'; station: StationId; slot: number }
  | { kind: 'trash' }
  /** 走到店裡的某個地方 */
  | { kind: 'walk'; x: number; y: number }
  /** 走過去玩第幾件家具 */
  | { kind: 'play'; item: number };

export interface Player extends Point {
  id: string;
  hands: ItemId[];
  tasks: Action[];
  /** 走去做目前這件事的路線；null 代表還沒規劃 */
  path: Point[] | null;
  /** 正在做目前這件事的剩餘秒數；0 代表還在走路或閒著 */
  busy: number;
}

export type CustomerState = 'queue' | 'entering' | 'ready' | 'waiting' | 'eating' | 'shopping' | 'leaving';

export interface Customer extends Point {
  id: number;
  look: number;
  state: CustomerState;
  path: Point[];
  seat: number | null;
  /** 這個階段剩下的耐心，1 到 0 */
  patience: number;
  /** 各階段結束時的耐心，用來算小費 */
  scores: number[];
  order: { item: ItemId; served: boolean }[];
  eating: number;
  /** 正在逛哪一座貨架（layout.shelves 的編號）、站哪裡、看上哪種商品、還要看幾秒 */
  looking: { shelf: number; spot: number; id: GoodsId; left: number } | null;
  angry: boolean;
}

export interface Slot {
  item: ItemId;
  left: number;
}

export interface DayStats {
  sales: number;
  tips: number;
  served: number;
  lost: number;
  /** 貨架商品的收入和賣出幾件 */
  goods: number;
  sold: number;
}

export interface GameState {
  day: number;
  shop: Shop;
  phase: 'open' | 'closed';
  timeLeft: number;
  rng: number;
  nextId: number;
  nextArrival: number;
  players: Player[];
  customers: Customer[];
  dirty: boolean[];
  stations: Record<StationId, (Slot | null)[]>;
  /** 貨架上的商品，賣掉就變少 */
  goods: Stock[];
  /** 還要幾秒，玩家具才能再讓客人開心一次 */
  cheer: number;
  stats: DayStats;
}

export type GameEvent =
  | { kind: 'paid'; amount: number; tip: number; x: number; y: number }
  | { kind: 'sold'; id: GoodsId; amount: number; x: number; y: number }
  | { kind: 'tooDear'; x: number; y: number }
  | { kind: 'angry'; x: number; y: number }
  /** 開始玩家具；cheered 代表客人的耐心有恢復 */
  | { kind: 'play'; item: number; cheered: boolean; x: number; y: number }
  | { kind: 'blocked'; text: string; x: number; y: number }
  | { kind: 'closed' };

export function createDay(day: number, seed: number, shop: Shop = newShop(), playerIds: string[] = ['solo'], goods: Stock[] = []): GameState {
  const layout = layoutOf(shop);
  const { tables, stations } = layout;
  const staff = LEVELS[shop.level]!.helper.length > 0 ? [...playerIds, HELPER] : playerIds;
  return {
    day,
    shop,
    phase: 'open',
    timeLeft: DAY_SECONDS,
    rng: seed >>> 0,
    nextId: 1,
    nextArrival: 1,
    players: staff.map((id, i) => ({ id, x: START.x + i, y: START.y, hands: [], tasks: [], path: null, busy: 0 })),
    customers: [],
    dirty: tables.map(() => false),
    stations: {
      drink: stations.drink.slots.map(() => null),
      dessert: stations.dessert.slots.map(() => null),
    },
    goods: goods.slice(0, shelfRoom(layout)).map((stock) => ({ ...stock })),
    cheer: 0,
    stats: { sales: 0, tips: 0, served: 0, lost: 0, goods: 0, sold: 0 },
  };
}

// ---------- 操作 ----------

export function isValidAction({ tables, stations, items }: Layout, action: Action): boolean {
  switch (action.kind) {
    case 'table':
      return Number.isInteger(action.seat) && action.seat >= 0 && action.seat < tables.length;
    case 'make':
      return Object.hasOwn(MENU, action.item);
    case 'pickup':
      return Object.hasOwn(stations, action.station) && stations[action.station].slots[action.slot] !== undefined;
    case 'trash':
      return true;
    case 'walk':
      return Number.isFinite(action.x) && Number.isFinite(action.y);
    case 'play':
      return isPlayable(items[action.item]);
    default:
      return false;
  }
}

const isPlayable = (item: Layout['items'][number] | undefined): boolean => item !== undefined && !item.away && KINDS[item.kind].play !== undefined;

/** 走動和玩家具是閒事：打烊後也能做，有正事時就讓開。 */
const isIdle = (action: Action | undefined): boolean => action?.kind === 'walk' || action?.kind === 'play';

/** 排進待辦。回傳 false 代表沒有收下。 */
export function act(state: GameState, playerId: string, action: Action): boolean {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || playerId === HELPER || !isValidAction(layoutOf(state.shop), action)) return false;
  if (state.phase !== 'open' && !isIdle(action)) return false;
  if (action.kind === 'make' && !menuOf(state.day).includes(action.item)) return false;
  if (isIdle(player.tasks[0])) {
    player.tasks = [];
    player.path = null;
    player.busy = 0;
  } else if (isIdle(action) && player.tasks.length > 0) return false;
  if (player.tasks.length >= MAX_TASKS) return false;
  // 連點同一張桌子或同一個餐點只算一次；連點製作則是真的要做兩份。
  const last = player.tasks.at(-1);
  if (last && action.kind !== 'make' && JSON.stringify(last) === JSON.stringify(action)) return false;
  player.tasks.push(action);
  return true;
}

/** 玩家具時站在正前方 */
function playSpot(item: Layout['items'][number]): Point {
  const [x0, , x1, y1] = boxOf(item);
  return { x: (x0 + x1) / 2, y: y1 + 0.35 };
}

function pathToTask(layout: Layout, from: Point, action: Action): Point[] {
  const { tables, stations, trash } = layout;
  switch (action.kind) {
    case 'table':
      return pathToTable(layout, from, tables[action.seat]!);
    case 'make':
      return pathTo(layout, from, atCounter(stations[MENU[action.item].station].center));
    case 'pickup':
      return pathTo(layout, from, atCounter(stations[action.station].slots[action.slot]!));
    case 'trash':
      return pathTo(layout, from, atCounter(trash.x));
    case 'walk':
      return pathToNear(layout, from, action);
    case 'play':
      return pathToNear(layout, from, playSpot(layout.items[action.item]!));
  }
}

// ---------- 時間前進 ----------

export function step(state: GameState, dt: number): GameEvent[] {
  const events: GameEvent[] = [];
  if (state.phase !== 'open') {
    // 打烊後玩家還是可以在店裡走動、玩家具。
    for (const player of state.players) if (isIdle(player.tasks[0])) stepPlayer(state, player, dt, events);
    return events;
  }
  state.cheer = Math.max(0, state.cheer - dt);
  state.timeLeft = Math.max(0, state.timeLeft - dt);

  for (const slots of Object.values(state.stations)) {
    for (const slot of slots) if (slot) slot.left = Math.max(0, slot.left - dt);
  }
  autoCook(state);
  for (const player of state.players) {
    if (player.id === HELPER) planHelper(state, player);
    stepPlayer(state, player, dt, events);
  }
  for (const customer of state.customers) stepCustomer(state, customer, dt, events);
  state.customers = state.customers.filter((c) => c.state !== 'leaving' || c.path.length > 0);
  seatQueue(state);
  arrivals(state, dt);

  if (state.timeLeft === 0) closeShop(state, events);
  return events;
}

/** 擴建後，咖啡師和甜點師會自己照訂單做，先做等最久的客人的。 */
function autoCook(state: GameState): void {
  for (const id of LEVELS[state.shop.level]!.auto) {
    const slots = state.stations[id];
    const missing = missingItems(state);
    const waiting = state.customers.filter((c) => c.state === 'waiting').sort((a, b) => a.patience - b.patience);
    const line = waiting.flatMap((c) => c.order).find((l) => !l.served && MENU[l.item].station === id && (missing.get(l.item) ?? 0) > 0);
    if (!line) continue;
    // 檯面滿了就換掉一份沒人要的（點餐的客人已經走了）。
    const spare = slots.findIndex((slot) => slot && (missing.get(slot.item) ?? 0) < 0);
    const free = slots.includes(null) ? slots.indexOf(null) : spare;
    if (free >= 0) slots[free] = { item: line.item, left: cookSeconds(state.shop, line.item) };
  }
}

/** 店員閒著時自己找事做：先幫等最久的客人點單，再收桌。玩家已經要處理的桌子不搶。 */
function planHelper(state: GameState, helper: Player): void {
  if (helper.tasks.length > 0) return;
  const jobs = LEVELS[state.shop.level]!.helper;
  const free = (seat: number) => !state.players.some((p) => p.tasks.some((t) => t.kind === 'table' && t.seat === seat));
  const ready = state.customers.filter((c) => c.state === 'ready' && free(c.seat!)).sort((a, b) => a.patience - b.patience)[0];
  const dirty = state.dirty.findIndex((d, seat) => d && free(seat));
  if (ready && jobs.includes('order')) helper.tasks.push({ kind: 'table', seat: ready.seat! });
  else if (dirty >= 0 && jobs.includes('clean')) helper.tasks.push({ kind: 'table', seat: dirty });
}

function stepPlayer(state: GameState, player: Player, dt: number, events: GameEvent[]): void {
  const task = player.tasks[0];
  if (!task) return;
  if (player.busy > 0) {
    player.busy -= dt;
    if (player.busy > 0) return;
    player.busy = 0;
    finishTask(state, player, task);
    player.tasks.shift();
    player.path = null;
    return;
  }
  player.path ??= pathToTask(layoutOf(state.shop), player, task);
  const next = player.path[0];
  if (next) {
    if (walk(player, next, (player.id === HELPER ? HELPER_SPEED : PLAYER_SPEED) * dt)) player.path.shift();
    if (player.path.length > 0) return;
  }
  const check = checkTask(state, player, task);
  if (typeof check === 'number') {
    player.busy = check;
    if (task.kind === 'play') events.push({ kind: 'play', item: task.item, cheered: cheerUp(state), x: player.x, y: player.y });
  } else {
    if (player.id !== HELPER) events.push({ kind: 'blocked', text: check, x: player.x, y: player.y });
    player.tasks.shift();
    player.path = null;
  }
}

/** 店裡有人玩家具，等待中的客人心情會變好。 */
function cheerUp(state: GameState): boolean {
  const waiting = state.customers.filter((c) => Number.isFinite(patienceSeconds(c)));
  if (state.cheer > 0 || waiting.length === 0) return false;
  state.cheer = CHEER_SECONDS;
  for (const c of waiting) c.patience = Math.min(1, c.patience + CHEER);
  return true;
}

/** 到定點後看能不能做：能做就回傳秒數，不能做就回傳原因。 */
function checkTask(state: GameState, player: Player, task: Action): number | string {
  switch (task.kind) {
    case 'table': {
      const customer = customerAt(state, task.seat);
      if (customer?.state === 'ready') return 0.5;
      if (customer?.state === 'waiting') {
        return deliverable(player, customer).length > 0 ? 0.3 : '手上沒有這桌要的餐點';
      }
      return state.dirty[task.seat] ? 0.9 : '這桌現在不用處理';
    }
    case 'make':
      return state.stations[MENU[task.item].station].includes(null) ? 0.3 : '檯面滿了，先拿走做好的';
    case 'pickup': {
      const slot = state.stations[task.station][task.slot];
      if (!slot) return '這裡沒有餐點';
      if (slot.left > 0) return '還沒做好';
      return player.hands.length < LEVELS[state.shop.level]!.hands ? 0.15 : '拿不下了';
    }
    case 'trash':
      return player.hands.length > 0 ? 0.3 : '手上沒有東西';
    case 'walk':
      return 0.05;
    case 'play':
      return PLAY_SECONDS;
  }
}

function finishTask(state: GameState, player: Player, task: Action): void {
  // 做事的途中情況可能改變（客人走了、另一位玩家先做了），所以重新檢查。
  if (typeof checkTask(state, player, task) !== 'number') return;
  switch (task.kind) {
    case 'table': {
      const customer = customerAt(state, task.seat);
      if (customer?.state === 'ready') {
        nextStage(customer, 'waiting');
      } else if (customer?.state === 'waiting') {
        for (const line of deliverable(player, customer)) {
          line.served = true;
          player.hands.splice(player.hands.indexOf(line.item), 1);
        }
        if (customer.order.every((line) => line.served)) {
          nextStage(customer, 'eating');
          customer.eating = EAT_SECONDS;
        }
      } else {
        state.dirty[task.seat] = false;
      }
      break;
    }
    case 'make': {
      const slots = state.stations[MENU[task.item].station];
      slots[slots.indexOf(null)] = { item: task.item, left: cookSeconds(state.shop, task.item) };
      break;
    }
    case 'pickup': {
      const slots = state.stations[task.station];
      player.hands.push(slots[task.slot]!.item);
      slots[task.slot] = null;
      break;
    }
    case 'trash':
      player.hands = [];
      break;
  }
}

/** 做一份要幾秒；擴建時會一起換更快的設備。 */
export const cookSeconds = (shop: Shop, item: ItemId): number => MENU[item].time * LEVELS[shop.level]!.cooking;

export function customerAt(state: GameState, seat: number): Customer | undefined {
  return state.customers.find((c) => c.seat === seat && c.state !== 'leaving');
}

/** 這位玩家現在去這桌有沒有事做；排好要去拿的餐點也算在手上。 */
export function isUseful(state: GameState, playerId: string, seat: number): boolean {
  const player = state.players.find((p) => p.id === playerId);
  const customer = customerAt(state, seat);
  if (!player || !customer) return state.dirty[seat] === true;
  if (customer.state !== 'waiting') return customer.state === 'ready';
  const coming = player.tasks.flatMap((t) => (t.kind === 'pickup' ? (state.stations[t.station][t.slot]?.item ?? []) : []));
  return deliverable({ hands: [...player.hands, ...coming] }, customer).length > 0;
}

function deliverable(player: Pick<Player, 'hands'>, customer: Customer): Customer['order'] {
  const hands = [...player.hands];
  return customer.order.filter((line) => {
    const index = line.served ? -1 : hands.indexOf(line.item);
    if (index < 0) return false;
    hands.splice(index, 1);
    return true;
  });
}

function nextStage(customer: Customer, state: CustomerState): void {
  customer.scores.push(customer.patience);
  customer.patience = 1;
  customer.state = state;
}

function patienceSeconds(customer: Customer): number {
  switch (customer.state) {
    case 'queue':
      return 40;
    case 'ready':
      return 35;
    case 'waiting':
      return 40 + (customer.order.length - 1) * 12;
    default:
      return Infinity;
  }
}

function stepCustomer(state: GameState, customer: Customer, dt: number, events: GameEvent[]): void {
  const next = customer.path[0];
  if (next && walk(customer, next, CUSTOMER_SPEED * dt)) {
    customer.path.shift();
    if (customer.path.length === 0 && customer.state === 'entering') nextStage(customer, 'ready');
  }

  if (customer.state === 'eating') {
    customer.eating -= dt;
    if (customer.eating <= 0) {
      pay(state, customer, events);
      state.dirty[customer.seat!] = true;
      if (!browse(state, customer)) leave(state, customer);
    }
    return;
  }

  if (customer.state === 'shopping') {
    const { looking } = customer;
    if (customer.path.length > 0 || !looking) return;
    looking.left -= dt;
    if (looking.left > 0) return;
    decide(state, customer, looking.id, events);
    leave(state, customer);
    return;
  }

  if (customer.state === 'leaving') return;
  customer.patience -= dt / (patienceSeconds(customer) * patienceOf(state.shop));
  if (customer.patience <= 0) {
    customer.patience = 0;
    customer.angry = true;
    state.stats.lost++;
    events.push({ kind: 'angry', x: customer.x, y: customer.y });
    leave(state, customer);
  }
}

/** 小費看各階段平均剩下多少耐心。 */
export function tipRate(scores: number[]): number {
  const average = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  return average >= 0.7 ? 0.2 : average >= 0.45 ? 0.1 : 0;
}

function pay(state: GameState, customer: Customer, events: GameEvent[]): void {
  const total = customer.order.reduce((sum, line) => sum + MENU[line.item].price, 0);
  const price = Math.round(total * spendingOf(state.shop));
  const tip = Math.round(price * tipRate(customer.scores));
  state.stats.sales += price;
  state.stats.tips += tip;
  state.stats.served++;
  events.push({ kind: 'paid', amount: price + tip, tip, x: customer.x, y: customer.y });
}

/** 吃完想不想去逛貨架；要逛就起身走過去。架上沒東西或沒地方站就不去。 */
function browse(state: GameState, customer: Customer): boolean {
  const layout = layoutOf(state.shop);
  const choices = shelved(layout, state.goods).flatMap(({ shelf, stocks }, at) => {
    const spot = shelf.spots.findIndex((_, i) => !state.customers.some((c) => c.state === 'shopping' && c.looking?.shelf === at && c.looking.spot === i));
    return spot < 0 ? [] : stocks.filter((s) => s.count > 0).map(({ id }) => ({ shelf: at, spot, id }));
  });
  if (choices.length === 0 || random(state) >= visitChance(choices.length)) return false;
  const choice = pick(state, choices);
  customer.path = pathToShelf(layout, layout.tables[customer.seat!]!, layout.shelves[choice.shelf]!.spots[choice.spot]!);
  customer.looking = { ...choice, left: LOOK_SECONDS };
  customer.state = 'shopping';
  customer.seat = null;
  return true;
}

function decide(state: GameState, { x, y }: Customer, id: GoodsId, events: GameEvent[]): void {
  const stock = state.goods.find((s) => s.id === id);
  // 走過來的路上可能被別人買走了。
  if (!stock || stock.count <= 0) return;
  if (random(state) < buyChance(id, stock.price, comfortStars(state.shop))) {
    stock.count--;
    state.stats.goods += stock.price;
    state.stats.sold++;
    events.push({ kind: 'sold', id, amount: stock.price, x, y });
  } else if (stock.price > GOODS[id].fair * 1.2) {
    events.push({ kind: 'tooDear', x, y });
  }
}

function leave(state: GameState, customer: Customer): void {
  const layout = layoutOf(state.shop);
  const seated = customer.state === 'ready' || customer.state === 'waiting' || customer.state === 'eating';
  customer.path = pathOut(layout, customer, seated ? layout.tables[customer.seat!]! : null);
  customer.looking = null;
  customer.state = 'leaving';
}

function seatQueue(state: GameState): void {
  const layout = layoutOf(state.shop);
  const queue = state.customers.filter((c) => c.state === 'queue');
  for (let seat = 0; seat < layout.tables.length && queue.length > 0; seat++) {
    if (state.dirty[seat] || customerAt(state, seat)) continue;
    const customer = queue.shift()!;
    nextStage(customer, 'entering');
    customer.seat = seat;
    customer.path = pathToSeat(layout, customer, layout.tables[seat]!);
  }
  queue.forEach((customer, i) => {
    customer.path = pathToQueue(customer, QUEUE[i]!);
  });
}

/** 平均幾秒來一位客人；一天比一天忙，最快 5 秒。 */
export function arrivalInterval(day: number): number {
  return Math.max(5, 9 - (day - 1) * 0.35);
}

function arrivals(state: GameState, dt: number): void {
  if (state.timeLeft <= LAST_ENTRY_SECONDS) return;
  state.nextArrival -= dt;
  if (state.nextArrival > 0) return;
  state.nextArrival = arrivalInterval(state.day) * LEVELS[state.shop.level]!.arrival * (0.7 + random(state) * 0.6);
  // 門口排滿了，這位客人就不進來，也不算流失。
  if (state.customers.filter((c) => c.state === 'queue').length >= QUEUE.length) return;

  const menu = menuOf(state.day);
  const order = [{ item: pick(state, menu), served: false }];
  if (random(state) < TWO_ITEMS_CHANCE) {
    const other = menu.filter((id) => MENU[id].station !== MENU[order[0]!.item].station);
    order.push({ item: pick(state, other), served: false });
  }
  // 同時在店裡的客人盡量長得不一樣。
  const used = new Set(state.customers.map((c) => c.look));
  // 最後一種長相是店員在用的。
  const looks = Array.from({ length: LOOKS - state.players.filter((p) => p.id === HELPER).length }, (_, i) => i);
  const fresh = looks.filter((look) => !used.has(look));
  state.customers.push({
    ...DOOR,
    id: state.nextId++,
    look: pick(state, fresh.length > 0 ? fresh : looks),
    state: 'queue',
    path: [],
    seat: null,
    patience: 1,
    scores: [],
    order,
    eating: 0,
    looking: null,
    angry: false,
  });
}

/** 時間到就打烊：正在吃的客人會付錢，還沒拿到餐的客人直接離開，不算流失。 */
function closeShop(state: GameState, events: GameEvent[]): void {
  for (const customer of state.customers) if (customer.state === 'eating') pay(state, customer, events);
  state.customers = [];
  state.dirty.fill(false);
  for (const slots of Object.values(state.stations)) slots.fill(null);
  for (const player of state.players) {
    player.hands = [];
    player.tasks = [];
    player.path = null;
    player.busy = 0;
  }
  state.phase = 'closed';
  events.push({ kind: 'closed' });
}

// ---------- 小工具 ----------

/** 往目標走一步，走到了回傳 true。 */
function walk(body: Point, target: Point, distance: number): boolean {
  const dx = target.x - body.x;
  const dy = target.y - body.y;
  const left = Math.hypot(dx, dy);
  if (left <= distance) {
    body.x = target.x;
    body.y = target.y;
    return true;
  }
  body.x += (dx / left) * distance;
  body.y += (dy / left) * distance;
  return false;
}

/** 亂數種子放在 state 裡，同樣的種子和操作會得到同樣的結果。（mulberry32） */
function random(state: GameState): number {
  state.rng = (state.rng + 0x6d2b79f5) >>> 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function pick<T>(state: GameState, list: T[]): T {
  return list[Math.floor(random(state) * list.length)]!;
}

/** 每種餐點還缺幾份：客人點了、但沒人在做也沒人拿著。 */
export function missingItems(state: GameState): Map<ItemId, number> {
  const missing = new Map<ItemId, number>();
  const add = (item: ItemId, n: number) => missing.set(item, (missing.get(item) ?? 0) + n);
  for (const c of state.customers) {
    if (c.state === 'waiting') for (const line of c.order) if (!line.served) add(line.item, 1);
  }
  for (const slots of Object.values(state.stations)) for (const slot of slots) if (slot) add(slot.item, -1);
  for (const p of state.players) {
    for (const item of p.hands) add(item, -1);
    for (const task of p.tasks) if (task.kind === 'make') add(task.item, -1);
  }
  return missing;
}
