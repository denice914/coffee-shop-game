// 遊戲規則。不碰畫面、時鐘和網路：
//   act()  收下玩家的操作
//   step() 讓時間前進
// state 是純資料，可以直接轉成 JSON。P2 由店長的手機執行這個檔案，店員只送 Action。

import { ITEM_IDS, MENU, type ItemId, type StationId } from './menu.ts';
import { DOOR, QUEUE, START, STATIONS, TABLES, TRASH, atCounter, atTable, pathOut, pathToSeat, type Point } from './layout.ts';

export const DAY_SECONDS = 180;
/** 打烊前這段時間不再有新客人 */
export const LAST_ENTRY_SECONDS = 15;
export const MAX_HANDS = 2;
export const LOOKS = 6;

const PLAYER_SPEED = 5.5;
const CUSTOMER_SPEED = 2.8;
const MAX_TASKS = 6;
const EAT_SECONDS = 6;
const TWO_ITEMS_CHANCE = 0.35;

export type Action =
  | { kind: 'table'; seat: number }
  | { kind: 'make'; item: ItemId }
  | { kind: 'pickup'; station: StationId; slot: number }
  | { kind: 'trash' };

export interface Player extends Point {
  id: string;
  hands: ItemId[];
  tasks: Action[];
  /** 正在做目前這件事的剩餘秒數；0 代表還在走路或閒著 */
  busy: number;
}

export type CustomerState = 'queue' | 'entering' | 'ready' | 'waiting' | 'eating' | 'leaving';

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
}

export interface GameState {
  day: number;
  phase: 'open' | 'closed';
  timeLeft: number;
  rng: number;
  nextId: number;
  nextArrival: number;
  players: Player[];
  customers: Customer[];
  dirty: boolean[];
  stations: Record<StationId, (Slot | null)[]>;
  stats: DayStats;
}

export type GameEvent =
  | { kind: 'paid'; amount: number; tip: number; x: number; y: number }
  | { kind: 'angry'; x: number; y: number }
  | { kind: 'blocked'; text: string; x: number; y: number }
  | { kind: 'closed' };

export function createDay(day: number, seed: number, playerIds: string[] = ['solo']): GameState {
  return {
    day,
    phase: 'open',
    timeLeft: DAY_SECONDS,
    rng: seed >>> 0,
    nextId: 1,
    nextArrival: 1,
    players: playerIds.map((id, i) => ({ id, x: START.x + i, y: START.y, hands: [], tasks: [], busy: 0 })),
    customers: [],
    dirty: TABLES.map(() => false),
    stations: {
      drink: STATIONS.drink.slots.map(() => null),
      dessert: STATIONS.dessert.slots.map(() => null),
    },
    stats: { sales: 0, tips: 0, served: 0, lost: 0 },
  };
}

// ---------- 操作 ----------

export function isValidAction(action: Action): boolean {
  switch (action.kind) {
    case 'table':
      return Number.isInteger(action.seat) && action.seat >= 0 && action.seat < TABLES.length;
    case 'make':
      return Object.hasOwn(MENU, action.item);
    case 'pickup':
      return Object.hasOwn(STATIONS, action.station) && STATIONS[action.station].slots[action.slot] !== undefined;
    case 'trash':
      return true;
    default:
      return false;
  }
}

/** 排進待辦。回傳 false 代表沒有收下。 */
export function act(state: GameState, playerId: string, action: Action): boolean {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || state.phase !== 'open' || !isValidAction(action)) return false;
  if (player.tasks.length >= MAX_TASKS) return false;
  // 連點同一張桌子或同一個餐點只算一次；連點製作則是真的要做兩份。
  const last = player.tasks.at(-1);
  if (last && action.kind !== 'make' && JSON.stringify(last) === JSON.stringify(action)) return false;
  player.tasks.push(action);
  return true;
}

export function standPoint(action: Action): Point {
  switch (action.kind) {
    case 'table':
      return atTable(action.seat);
    case 'make':
      return atCounter(STATIONS[MENU[action.item].station].center);
    case 'pickup':
      return atCounter(STATIONS[action.station].slots[action.slot]!);
    case 'trash':
      return atCounter(TRASH.x);
  }
}

// ---------- 時間前進 ----------

export function step(state: GameState, dt: number): GameEvent[] {
  if (state.phase !== 'open') return [];
  const events: GameEvent[] = [];
  state.timeLeft = Math.max(0, state.timeLeft - dt);

  for (const slots of Object.values(state.stations)) {
    for (const slot of slots) if (slot) slot.left = Math.max(0, slot.left - dt);
  }
  for (const player of state.players) stepPlayer(state, player, dt, events);
  for (const customer of state.customers) stepCustomer(state, customer, dt, events);
  state.customers = state.customers.filter((c) => c.state !== 'leaving' || c.path.length > 0);
  seatQueue(state);
  arrivals(state, dt);

  if (state.timeLeft === 0) closeShop(state, events);
  return events;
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
    return;
  }
  if (!walk(player, standPoint(task), PLAYER_SPEED * dt)) return;
  const check = checkTask(state, player, task);
  if (typeof check === 'number') {
    player.busy = check;
  } else {
    events.push({ kind: 'blocked', text: check, x: player.x, y: player.y });
    player.tasks.shift();
  }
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
      return player.hands.length < MAX_HANDS ? 0.15 : '兩手都滿了';
    }
    case 'trash':
      return player.hands.length > 0 ? 0.3 : '手上沒有東西';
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
      slots[slots.indexOf(null)] = { item: task.item, left: MENU[task.item].time };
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

export function customerAt(state: GameState, seat: number): Customer | undefined {
  return state.customers.find((c) => c.seat === seat && c.state !== 'leaving');
}

function deliverable(player: Player, customer: Customer): Customer['order'] {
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
      leave(customer);
    }
    return;
  }

  if (customer.state === 'leaving') return;
  customer.patience -= dt / patienceSeconds(customer);
  if (customer.patience <= 0) {
    customer.patience = 0;
    customer.angry = true;
    state.stats.lost++;
    events.push({ kind: 'angry', x: customer.x, y: customer.y });
    leave(customer);
  }
}

/** 小費看各階段平均剩下多少耐心。 */
export function tipRate(scores: number[]): number {
  const average = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  return average >= 0.7 ? 0.2 : average >= 0.45 ? 0.1 : 0;
}

function pay(state: GameState, customer: Customer, events: GameEvent[]): void {
  const price = customer.order.reduce((sum, line) => sum + MENU[line.item].price, 0);
  const tip = Math.round(price * tipRate(customer.scores));
  state.stats.sales += price;
  state.stats.tips += tip;
  state.stats.served++;
  events.push({ kind: 'paid', amount: price + tip, tip, x: customer.x, y: customer.y });
}

function leave(customer: Customer): void {
  customer.path = pathOut(customer, customer.state === 'ready' || customer.state === 'waiting' || customer.state === 'eating');
  customer.state = 'leaving';
}

function seatQueue(state: GameState): void {
  const queue = state.customers.filter((c) => c.state === 'queue');
  for (let seat = 0; seat < TABLES.length && queue.length > 0; seat++) {
    if (state.dirty[seat] || customerAt(state, seat)) continue;
    const customer = queue.shift()!;
    nextStage(customer, 'entering');
    customer.seat = seat;
    customer.path = pathToSeat(customer, seat);
  }
  queue.forEach((customer, i) => {
    const spot = QUEUE[i]!;
    customer.path = customer.x === spot.x && customer.y === spot.y ? [] : [spot];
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
  state.nextArrival = arrivalInterval(state.day) * (0.7 + random(state) * 0.6);
  // 門口排滿了，這位客人就不進來，也不算流失。
  if (state.customers.filter((c) => c.state === 'queue').length >= QUEUE.length) return;

  const order = [{ item: pick(state, ITEM_IDS), served: false }];
  if (random(state) < TWO_ITEMS_CHANCE) {
    const other = ITEM_IDS.filter((id) => MENU[id].station !== MENU[order[0]!.item].station);
    order.push({ item: pick(state, other), served: false });
  }
  // 同時在店裡的客人盡量長得不一樣。
  const used = new Set(state.customers.map((c) => c.look));
  const looks = Array.from({ length: LOOKS }, (_, i) => i);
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
