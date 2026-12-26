// 遊戲規則。不碰畫面、時鐘和網路：
//   act()  收下玩家的操作
//   step() 讓時間前進
// state 是純資料，可以直接轉成 JSON。P2 由店長的手機執行這個檔案，店員只送 Action。

import { LESSONS, lovedBy } from './recipes.ts';
import { MENU, isTaught, menuOf, type ItemId, type StationId } from './menu.ts';
import { MACHINES, MACHINE_IDS, NEEDS, RAWS, canSupply, give, lacking, machineAt, machinesOn, makeWhole, rawsOn, recipeOf, recipesOn, stuffInfo, take, type MachineId, type Pantry, type PrepId, type StuffId } from './kitchen.ts';
import { GOODS, buyChance, shelfRoom, shelved, visitChance, type GoodsId, type Stock } from './goods.ts';
import { KINDS, type PlayKind } from './furniture.ts';
import { COUNTER_Y, DOOR, KITCHEN, QUEUE, START, atCounter, atMachine, boxOf, isOutside, pathOut, pathToCounter, pathTo, pathToNear, pathToQueue, pathToSeat, pathToShelf, pathToTable, type Layout, type Point } from './layout.ts';
import { LEVELS, comfortStars, decorOf, layoutOf, newShop, patienceOf, spendingOf, type Shop } from './shop.ts';
import { LIKE_CHANCE, dayInfo } from './calendar.ts';
import { TERRACE_PATIENCE, TERRACE_TIP, TERRACE_WISH, niceOutside } from './terraces.ts';
import { ALONE_TWO_ITEMS, PAIR_CHANCE, PAIR_DAY, PAIR_IDS, PAIR_PATIENCE, type PairId } from './pairs.ts';
import { LOCALS, LOCAL_CHANCE, LOCAL_DAY, LOCAL_GIFT, LOCAL_PATIENCE, LOCAL_TIP, localLike, localsOf, type LocalId } from './locals.ts';
import { MOST_REGULARS, MOST_SPECIALS, REGULARS, REGULAR_CHANCE, REGULAR_PATIENCE, SPECIALS, SPECIAL_CHANCE, favouriteOf, regularsOn, specialsOn, type GuestId, type SpecialId } from './guests.ts';
import { ordersOf, type DeliveryOrder } from './orders.ts';
import { GUEST_PET_CHANCE, VISITING_PET_IDS, PET_LURE, PET_PLAYDATE_PATIENCE, type GuestPetId } from './pets.ts';
import { BEANS, BEAN_IDS, FAN_CHANCE, FAN_MISS_REVIEW, FAN_TIP, beanEffect, isCoffee, type BeanEffect, type BeanId } from './beans.ts';
import { CHAPTERS, PARTNER_CHANCE, STORIES, partnerOf, type Finale, type StoryId } from './stories.ts';
import { INFLUENCER_GAIN } from './social.ts';
import { CREW_ROLES, PLAIN, type CrewRole, type Traits } from './staff.ts';
import { REVIEW_CHANCE, type ReviewNote, type ReviewReason } from './reviews.ts';
import { REQUEST_CHANCE, REQUEST_SONGS, REQUEST_TIP, effectOf, type MusicEffect } from './tracks.ts';
import { SHOWCASE_CHANCE, showcaseArrival, showcaseScore } from './showcase.ts';
import { SHOW_PATIENCE, type PerformerId } from './shows.ts';
import { THEME_PATIENCE, type ThemeId } from './themes.ts';
import { DREAM_PATIENCE, DREAM_SECONDS, type DreamId } from './dreams.ts';
import { PARTY_PATIENCE, PARTY_SPENDING, type PartyOffer } from './party.ts';
import { STUDENT_SWEET, arrivalAt, rushAt } from './clock.ts';
import { COZY_PATIENCE, COZY_TIP, TASTES, TASTE_CHANCE, TASTE_IDS, nooksOf, type NookId } from './nooks.ts';
import { RANK_TIP } from './ranks.ts';
import { PACES, type Pace } from './pace.ts';
import { PLAIN_DUTIES, TOOLS, nextPrep, type Duties } from './duties.ts';
import type { Fresh } from './scene/admire.ts';
import { NOTHING, type Helped } from './teamwork.ts';
import { EASY_WISHES, WISHES, WISH_WORK, WISH_CHANCE, WISH_DELAY, WISH_IDS, WISH_PATIENCE, WISH_SECONDS, WISH_TIP, type Wish, type WishId } from './wishes.ts';
import { CAMERA_FANS, CROWD_GAP, CROWD_SIZE, INCIDENTS, INCIDENT_CHANCE, INCIDENT_FROM, PARCEL_COUNT, PARCEL_KINDS, QUICK_FIX, crowdText, incidentInfo, incidentOn, type Incident, type IncidentId } from './incidents.ts';
import { isSweet } from './contest.ts';
import { TIER_PRICE, type Tiers } from './tiers.ts';
import { cakePay, cakeThanks, type Cake, type CakeOrder } from './cakes.ts';

export const DAY_SECONDS = 240;
/** 打烊前這段時間不再有新客人 */
export const LAST_ENTRY_SECONDS = 15;
export const LOOKS = 9;
/** 店員在 players 裡的編號；店員由規則自動指揮，不收玩家的操作 */
export const HELPER = 'helper';

const PLAYER_SPEED = 6.4;
const HELPER_SPEED = 4.6;
const CUSTOMER_SPEED = 3.2;
const MAX_TASKS = 6;
const EAT_SECONDS = 6;
/** 站在貨架前看多久 */
export const LOOK_SECONDS = 2.2;
const PLAY_SECONDS = 1.6;
/** 玩家具讓等待中的客人恢復多少耐心，幾秒後才能再一次 */
const CHEER = 0.12;
const CHEER_SECONDS = 25;
const TWO_ITEMS_CHANCE = 0.35;
/** 加熱的機器做好後，過了 SAFE 秒開始冒煙，到 BURN 秒就焦了 */
export const SAFE_SECONDS = 12;
export const BURN_SECONDS = 22;
/** 打烊後備料比較快，做好會自己收進庫存，也不會焦 */
const EVENING_SPEED = 3;
/** 店員整份從頭做，比只做最後組合慢一點 */
const WHOLE_SLOWER = 1.3;

export type Action =
  | { kind: 'table'; seat: number }
  | { kind: 'make'; item: ItemId }
  | { kind: 'pickup'; station: StationId; slot: number }
  | { kind: 'trash' }
  /** 走到店裡的某個地方 */
  | { kind: 'walk'; x: number; y: number }
  /** 走過去玩第幾件家具 */
  | { kind: 'play'; item: number }
  /** 用廚房的機器照第幾個配方備料 */
  | { kind: 'start'; machine: MachineId; recipe: number }
  /** 把機器做好的東西收進庫存（焦掉的就丟掉） */
  | { kind: 'collect'; machine: MachineId }
  /** 把手上外送單要的餐點交給外送員，派對的放進箱子 */
  | { kind: 'ship' }
  /** 處理突發小事件：修電箱、擦地、摸野貓 */
  | { kind: 'fix' };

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
  /** 哪位玩家幫忙點的單 */
  host?: string;
  /** 這個階段剩下的耐心，1 到 0 */
  patience: number;
  /** 各階段結束時的耐心，用來算小費 */
  scores: number[];
  order: { item: ItemId; served: boolean }[];
  eating: number;
  /** 正在逛哪一座貨架（layout.shelves 的編號）、站哪裡、看上哪種商品、還要看幾秒 */
  looking: { shelf: number; spot: number; id: GoodsId; left: number } | null;
  angry: boolean;
  /** 熟客或特別客人 */
  guest?: GuestId;
  special?: SpecialId;
  /** 只有這個場景才會來的客人 */
  local?: LocalId;
  /** 兩個人一起來：同伴是哪一種 */
  mate?: PairId;
  /** 天氣好，想坐露台 */
  outside?: true;
  /** 牽來的寵物 */
  pet?: GuestPetId;
  /** 咖啡控指定要喝的豆子 */
  bean?: BeanId;
  /** 等餐時的小願望 */
  wish?: Wish;
  /** 喜歡哪一種位子；真的坐到了 */
  taste?: NookId;
  cozy?: true;
}

export interface Slot {
  item: ItemId;
  left: number;
}

/** 機器正在做的一批 */
export interface Job {
  recipe: number;
  /** 還要幾秒、全部要幾秒 */
  left: number;
  total: number;
  /** 做好之後放了幾秒 */
  over: number;
  /** 咖啡師或甜點師開的：做好會自己收 */
  by?: StationId;
}

export interface DayStats {
  sales: number;
  tips: number;
  served: number;
  lost: number;
  /** 貨架商品的收入和賣出幾件 */
  goods: number;
  sold: number;
  /** 玩家親手做的餐點、收進庫存的備料批數、拉花擺盤完美的次數 */
  made: number;
  prepped: number;
  arts: number;
  /** 外送單的報酬、完成幾張；評論家的獎金；開心離開的熟客 */
  orders: number;
  shipped: number;
  bonus: number;
  regulars: number;
  /** 包場派對的報酬；客人點歌給的小費 */
  party: number;
  requests: number;
  /** 熟客故事大日子的報酬；網紅帶來的新追蹤；今天煮了幾杯咖啡；咖啡控喝到想要的豆子 */
  story: number;
  followers: number;
  coffee: number;
  fans: number;
  /** 滿足客人小願望的次數；突發事件處理好拿到的金幣 */
  wishes: number;
  /** 處理好幾件突發事件 */
  fixed: number;
  /** 坐到喜歡的位子的客人 */
  cozy: number;
  incident: number;
  /** 訂製蛋糕的報酬 */
  cake: number;
}

/** 今天的包場派對：每樣餐點放進箱子幾份了 */
export interface PartyDay {
  name: string;
  lines: { item: ItemId; count: number; done: number }[];
  reward: number;
  finished: boolean;
}

/** 熟客或特別客人來過一次 */
export interface Visit {
  guest?: GuestId;
  special?: SpecialId;
  local?: LocalId;
  happy: boolean;
  /** 吃到最愛的餐點 */
  favourite: boolean;
}

/** 今天有人來拿訂製蛋糕：站在哪裡、走到哪個階段、這個階段還要幾秒 */
export interface CakeVisit extends Point {
  order: CakeOrder;
  design: Cake;
  stage: 'soon' | 'coming' | 'looking' | 'going' | 'gone';
  left: number;
  path: Point[];
  paid: boolean;
}
const CAKE_ARRIVES = 14;
const CAKE_LOOK = 3.2;
const CAKE_SPEED = 2.6;

/** 飛往露台的餐點：從哪裡起飛、送到哪一桌、還要幾秒 */
export interface Flight {
  item: ItemId;
  seat: number;
  x: number;
  left: number;
}
export const FLIGHT_SECONDS = 2.2;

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
  /** 營業的步調；換了馬上有用 */
  pace: Pace;
  /** 每位店員先做什麼 */
  duties: Duties;
  fresh: Fresh;
  /** 雙人模式：每位玩家今天幫了什麼、兩人接力了幾次 */
  helped: Record<string, Helped>;
  relays: number;
  /** 剛剛有玩家做了表情動作（下一步就清掉） */
  waved?: boolean;
  stats: DayStats;
  /** 菜單和機器看哪一天：營業時是今天，打烊後是明天 */
  menuDay: number;
  /** 原料和備料 */
  pantry: Pantry;
  machines: Record<MachineId, Job | null>;
  /** 外送員正在等的那一張：done 是已經拿到幾份，eta 是還有幾秒騎到店外 */
  order: (DeliveryOrder & { done: number; eta: number }) | null;
  /** 今天還沒來的外送單 */
  orders: DeliveryOrder[];
  /** 外場、咖啡師、甜點師的個性 */
  crew: Record<CrewRole, Traits>;
  /** 有幾隻開心的寵物在招客 */
  lure: number;
  /** 今天來過的熟客，和熟客、特別客人的結果 */
  visited: GuestId[];
  visits: Visit[];
  /** 今天送出去的餐點，給圖鑑用 */
  dishes: Partial<Record<ItemId, number>>;
  /** 跟熟客學會的拿手點心，也在菜單上 */
  learned: ItemId[];
  /** 升過級的餐點：外形更豪華，也賣得貴一點 */
  tiers: Tiers;
  /** 背景音樂的效果、口碑對來客的倍數、櫥窗裡的甜點 */
  music: MusicEffect;
  musicOn: boolean;
  fame: number;
  showcase: ItemId[];
  /** 今天的包場派對 */
  party: PartyDay | null;
  /** 今天是哪個變裝日 */
  theme: ThemeId | null;
  /** 今天誰來店外的小舞台演奏 */
  show: PerformerId | null;
  /** 正在做哪個夢；夢裡只有一般客人，沒有外送、事件和熟客 */
  dream: DreamId | null;
  /** 店裡有沒有點唱機 */
  jukebox: boolean;
  /** 客人今天留的評論 */
  reviews: ReviewNote[];
  /** 今天用的咖啡豆、買過的豆子（咖啡控會從這些和全部裡挑） */
  bean: BeanId;
  beans: BeanId[];
  /** 社群追蹤對來客的倍數；網紅會不會來 */
  buzz: number;
  influencer: boolean;
  /** 故事在等兩人同一天來的熟客 */
  pairs: GuestId[];
  /** 每個熟客故事走到哪裡；大日子之後兩人會一起來，樣子也不同 */
  stories: Partial<Record<StoryId, number>>;
  /** 熟客故事的大日子：兩人誰已經開心吃完了 */
  finale: (Finale & { pair: [GuestId, GuestId]; done: GuestId[]; finished: boolean }) | null;
  /** 今天的突發事件；一群人進來時還有幾位要進門 */
  incident: Incident | null;
  crowd: number;
  /** 訂製蛋糕今天有人來拿 */
  cake: CakeVisit | null;
  /** 正用氣球托盤飛往露台的餐點 */
  flights: Flight[];
  /** 現在是不是午餐或放學時段 */
  rush: string | null;
}

/** 開店前從存檔帶進來的：店員的個性、開心的寵物有幾隻 */
export interface DayExtras {
  crew?: Partial<Record<CrewRole, Traits>>;
  lure?: number;
  /** 背景音樂（null 是關掉）；口碑對來客間隔的倍數 */
  music?: MusicEffect | null;
  fame?: number;
  /** 櫥窗裡擺的甜點（材料已經扣過） */
  showcase?: ItemId[];
  /** 今天的包場派對；布置達標時報酬已經算進去 */
  party?: PartyOffer | null;
  pace?: Pace | undefined;
  duties?: Duties | undefined;
  /** 昨晚新買的東西，客人今天會特別注意 */
  fresh?: Fresh | undefined;
  theme?: ThemeId | null;
  show?: PerformerId | null;
  dream?: DreamId | null;
  bean?: BeanId;
  beans?: BeanId[];
  buzz?: number;
  influencer?: boolean;
  /** 故事在等兩人同一天來的熟客 */
  pairs?: GuestId[];
  stories?: Partial<Record<StoryId, number>>;
  finale?: Finale | null;
  tiers?: Tiers;
  learned?: ItemId[];
  /** 做好了、今天要交給客人的訂製蛋糕 */
  cake?: { order: CakeOrder; design: Cake } | null;
}

export type GameEvent =
  | { kind: 'paid'; amount: number; tip: number; x: number; y: number }
  | { kind: 'sold'; id: GoodsId; amount: number; x: number; y: number }
  | { kind: 'tooDear'; x: number; y: number }
  | { kind: 'angry'; x: number; y: number }
  /** 開始玩家具；cheered 代表客人的耐心有恢復 */
  | { kind: 'play'; item: number; cheered: boolean; x: number; y: number }
  | { kind: 'blocked'; text: string; x: number; y: number }
  /** 備料收進庫存 */
  | { kind: 'prepped'; stuff: PrepId; count: number; x: number; y: number }
  | { kind: 'burnt'; machine: MachineId; x: number; y: number }
  /** 玩家親手開始做一份餐點，可以玩拉花或擺盤 */
  | { kind: 'made'; item: ItemId; player: string; x: number; y: number }
  /** 拉花或擺盤的額外小費 */
  | { kind: 'flair'; amount: number; perfect: boolean; x: number; y: number }
  /** 熟客或特別客人進門、好感增加、評論家寫好評 */
  | { kind: 'guest'; text: string; x: number; y: number }
  /** 外送單湊齊了 */
  | { kind: 'shipped'; amount: number; x: number; y: number }
  /** 派對餐點湊齊了 */
  | { kind: 'party'; amount: number; x: number; y: number }
  | { kind: 'cake'; amount: number; x: number; y: number }
  /** 客人留了評論 */
  | { kind: 'review'; stars: number; x: number; y: number }
  /** 客人用點唱機點歌 */
  | { kind: 'request'; song: string; amount: number; x: number; y: number }
  /** 熟客故事的大日子成功了 */
  | { kind: 'story'; text: string; amount: number; x: number; y: number }
  /** 客人的小願望冒出來、做到了 */
  | { kind: 'cozy'; nook: NookId; x: number; y: number }
  /** 兩位玩家接力：一個點單、一個送餐 */
  | { kind: 'relay'; x: number; y: number }
  | { kind: 'wish'; wish: WishId; done: boolean; x: number; y: number }
  /** 突發事件開始、處理好、自己結束 */
  | { kind: 'incident'; incident: IncidentId; text: string; phase: 'start' | 'fixed' | 'gone'; amount: number; x: number; y: number }
  /** 午餐、放學時段開始 */
  | { kind: 'rush'; text: string }
  | { kind: 'courier'; text: string }
  /** 店員手滑要重做 */
  | { kind: 'oops'; x: number; y: number }
  | { kind: 'closed' };

/** 今天的菜單：跟著天數解鎖的，加上跟熟客學會的 */
const menuFor = (state: GameState): ItemId[] => menuOf(state.day, state.learned);

/** 熟客點自己教的那一道的機會，其他時候點本來最愛的 */
const OWN_DISH = 0.5;
/** 點了拿手點心的客人比較願意等：這些點心用料多，做起來久一點 */
const TAUGHT_PATIENCE = 1.2;

/** 隨便點一樣。學會再多點心，飲料和甜點的比例也不變，備料才不會突然不夠 */
function pickDish(state: GameState, choices: ItemId[]): ItemId {
  const plain = choices.filter((id) => !isTaught(id));
  if (plain.length === choices.length || plain.length === 0) return pick(state, choices);
  const first = pick(state, plain);
  return MENU[first].station === 'drink' ? first : pick(state, choices.filter((id) => MENU[id].station === 'dessert'));
}

export function createDay(day: number, seed: number, shop: Shop = newShop(), playerIds: string[] = ['solo'], goods: Stock[] = [], pantry: Pantry = {}, extras: DayExtras = {}): GameState {
  const layout = layoutOf(shop);
  const { tables, stations } = layout;
  const staff = LEVELS[shop.level]!.helper.length > 0 ? [...playerIds, HELPER] : playerIds;
  const state: GameState = {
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
    stats: { sales: 0, tips: 0, served: 0, lost: 0, goods: 0, sold: 0, made: 0, prepped: 0, arts: 0, orders: 0, shipped: 0, bonus: 0, regulars: 0, party: 0, requests: 0, story: 0, followers: 0, coffee: 0, fans: 0, wishes: 0, cozy: 0, fixed: 0, incident: 0, cake: 0 },
    pace: extras.pace ?? 'normal',
    duties: { ...PLAIN_DUTIES, ...extras.duties },
    fresh: extras.fresh ?? { kinds: [], decor: false },
    helped: Object.fromEntries(playerIds.map((id) => [id, { ...NOTHING }])),
    relays: 0,
    menuDay: day,
    pantry: { ...pantry },
    machines: Object.fromEntries(MACHINE_IDS.map((id) => [id, null])) as Record<MachineId, Job | null>,
    order: null,
    orders: ordersOf(day),
    crew: Object.fromEntries(CREW_ROLES.map((role) => [role, { ...PLAIN, ...extras.crew?.[role] }])) as Record<CrewRole, Traits>,
    lure: extras.lure ?? 0,
    visited: [],
    visits: [],
    dishes: {},
    learned: [...(extras.learned ?? [])],
    tiers: { ...extras.tiers },
    music: effectOf(null),
    musicOn: false,
    fame: extras.fame ?? 1,
    showcase: [...(extras.showcase ?? [])],
    theme: extras.theme ?? null,
    show: extras.show ?? null,
    dream: extras.dream ?? null,
    party: extras.party ? { name: `${extras.party.icon} ${extras.party.host}的${extras.party.event}`, lines: extras.party.lines.map((l) => ({ ...l, done: 0 })), reward: extras.party.reward, finished: false } : null,
    jukebox: layout.items.some((item) => !item.away && KINDS[item.kind].play === 'jukebox'),
    reviews: [],
    bean: extras.bean ?? 'brazil',
    beans: [...(extras.beans ?? [extras.bean ?? 'brazil'])],
    buzz: extras.buzz ?? 1,
    influencer: extras.influencer ?? false,
    pairs: [...(extras.pairs ?? [])],
    stories: { ...extras.stories },
    finale: extras.finale ? { ...extras.finale, pair: [...STORIES[extras.finale.story].pair], done: [], finished: false } : null,
    incident: null,
    crowd: 0,
    cake: extras.cake ? { ...extras.cake, ...DOOR, stage: 'soon', left: CAKE_ARRIVES, path: [], paid: false } : null,
    flights: [],
    rush: null,
    ...(extras.music && { music: extras.music, musicOn: true }),
  };
  if (state.dream) Object.assign(state, { timeLeft: DREAM_SECONDS, orders: [] });
  else state.incident = planIncident(state);
  return state;
}

/** 今天會不會有突發事件、哪一件、幾點發生 */
function planIncident(state: GameState): Incident | null {
  if (state.day < INCIDENT_FROM || random(state) >= INCIDENT_CHANCE) return null;
  const id = incidentOn(state.day, dayInfo(state.day).weather);
  return { id, at: DAY_SECONDS - 30 - random(state) * (DAY_SECONDS - 80), started: false, left: INCIDENTS[id].seconds, x: 0, y: 0, goal: null, solved: false, over: false, reward: 0 };
}

/** 停電中：機器和吧台都停下來 */
export const isBlackout = (state: GameState): boolean => state.incident?.id === 'blackout' && state.incident.started && !state.incident.over;
/** 突發事件正在等人處理 */
export const needsFix = (state: GameState): boolean => {
  const inc = state.incident;
  return !!inc && inc.started && !inc.over && INCIDENTS[inc.id].kind !== 'auto';
};
/** 突發事件還在的時候，等餐的客人耐心差多少 */
const incidentPatience = ({ incident: inc }: GameState): number => (inc && inc.started && !inc.over ? INCIDENTS[inc.id].patience : 1);

/** 今天的豆子的加成 */
const beanOf = (state: GameState): BeanEffect => beanEffect(state.bean);

/** 派對還缺的餐點 */
export const partyNeeds = (party: PartyDay | null): ItemId[] => (party && !party.finished ? party.lines.filter((l) => l.done < l.count).map((l) => l.item) : []);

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
    case 'start':
      return Object.hasOwn(MACHINES, action.machine) && Number.isInteger(action.recipe) && recipeOf(action.machine, action.recipe) !== undefined;
    case 'collect':
      return Object.hasOwn(MACHINES, action.machine);
    case 'ship':
    case 'fix':
      return true;
    default:
      return false;
  }
}

const isPlayable = (item: Layout['items'][number] | undefined): boolean => item !== undefined && !item.away && KINDS[item.kind].play !== undefined;

/** 走動和玩家具是閒事：打烊後也能做，有正事時就讓開。 */
const isIdle = (action: Action | undefined): boolean => action?.kind === 'walk' || action?.kind === 'play';
/** 廚房的事打烊後也能做 */
const isKitchen = (action: Action | undefined): boolean => action?.kind === 'start' || action?.kind === 'collect';

/** 排進待辦。回傳 false 代表沒有收下。 */
export function act(state: GameState, playerId: string, action: Action): boolean {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || playerId === HELPER || !isValidAction(layoutOf(state.shop), action)) return false;
  if (state.phase !== 'open' && !isIdle(action) && !isKitchen(action)) return false;
  if (action.kind === 'make' && !menuFor(state).includes(action.item)) return false;
  if (isKitchen(action) && !machinesOn(state.menuDay).includes((action as { machine: MachineId }).machine)) return false;
  if (action.kind === 'start' && !recipesOn(action.machine, state.menuDay).includes(action.recipe)) return false;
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
  const { tables, stations, trash, hand } = layout;
  switch (action.kind) {
    case 'table':
      return pathToTable(layout, from, tables[action.seat]!);
    case 'make':
      return pathTo(layout, from, atCounter(stations[MENU[action.item].station].center));
    case 'pickup':
      return pathTo(layout, from, atCounter(stations[action.station].slots[action.slot]!));
    case 'trash':
      return pathTo(layout, from, atCounter(trash.x));
    case 'ship':
      return pathTo(layout, from, hand);
    case 'walk':
      return pathToNear(layout, from, action);
    case 'play':
      return pathToNear(layout, from, playSpot(layout.items[action.item]!));
    case 'start':
    case 'collect':
      return pathTo(layout, from, atMachine(machineAt(layout, action.machine)));
    case 'fix':
      return [];
  }
}

/** 突發事件發生的地方：停電是後面的電箱、打翻是那攤水、野貓是牠現在在的地方 */
function incidentSpot(state: GameState): Point {
  const inc = state.incident!;
  return { x: inc.x, y: inc.y };
}

// ---------- 時間前進 ----------

export function step(state: GameState, dt: number): GameEvent[] {
  const events: GameEvent[] = [];
  if (state.phase !== 'open') {
    // 打烊後玩家還是可以在店裡走動、玩家具，也可以慢慢備料。
    for (const player of state.players) if (isIdle(player.tasks[0]) || isKitchen(player.tasks[0])) stepPlayer(state, player, dt, events);
    stepMachines(state, dt, events);
    return events;
  }
  state.cheer = Math.max(0, state.cheer - dt);
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  stepRush(state, events);
  stepOrders(state, dt, events);
  stepIncident(state, dt, events);

  // 停電時吧台和機器都停下來。
  const power = isBlackout(state) ? 0 : 1;
  for (const slots of Object.values(state.stations)) {
    for (const slot of slots) if (slot) slot.left = Math.max(0, slot.left - dt * power);
  }
  stepMachines(state, dt * power, events);
  autoCook(state, events);
  counterPrep(state, events);
  for (const player of state.players) {
    if (player.id === HELPER) planHelper(state, player);
    stepPlayer(state, player, dt, events);
  }
  stepFlights(state, dt, events);
  stepCake(state, dt, events);
  for (const customer of state.customers) stepCustomer(state, customer, dt, events);
  state.waved = false;
  state.customers = state.customers.filter((c) => c.state !== 'leaving' || c.path.length > 0);
  seatQueue(state);
  arrivals(state, dt, events);

  if (state.timeLeft === 0) closeShop(state, events);
  return events;
}

/** 外送員從接單到騎到店外最多幾秒（畫面上停好就算到了，見 main.ts）；走了以後隔多久才有下一張；剩不到這麼多時間就不再接單 */
const ORDER_ETA = 20;
const ORDER_GAP = 16;
const ORDER_LAST = 45;

/** 外送單一張一張來。外送員在店外等，等多久都沒關係，沒做完也不扣錢 */
function stepOrders(state: GameState, dt: number, events: GameEvent[]): void {
  const { order } = state;
  if (order) {
    order.eta = Math.max(0, order.eta - dt);
    return;
  }
  const [next] = state.orders;
  if (!next || DAY_SECONDS - state.timeLeft < next.at || state.timeLeft < ORDER_LAST) return;
  state.order = { ...next, done: 0, eta: ORDER_ETA };
  state.orders = state.orders.slice(1);
  events.push({ kind: 'courier', text: `🛵 ${next.from}叫了外送：${MENU[next.item].icon}${MENU[next.item].name}×${next.count}` });
}

/** 擴建後，咖啡師和甜點師會自己照訂單做，先做等最久的客人的。 */
function autoCook(state: GameState, events: GameEvent[]): void {
  const layout = layoutOf(state.shop);
  for (const id of LEVELS[state.shop.level]!.auto) {
    if (state.duties[id] === 'prep') continue;
    const slots = state.stations[id];
    const missing = missingItems(state);
    const waiting = state.customers.filter((c) => c.state === 'waiting').sort((a, b) => a.patience - b.patience);
    const lines = waiting.flatMap((c) => c.order).filter((l) => !l.served && MENU[l.item].station === id && (missing.get(l.item) ?? 0) > 0);
    // 檯面滿了就換掉一份沒人要的（點餐的客人已經走了）。
    const spare = slots.findIndex((slot) => slot && (missing.get(slot.item) ?? 0) < 0);
    const free = slots.includes(null) ? slots.indexOf(null) : spare;
    if (free < 0) continue;
    // 店員從原料整份做起；材料不夠的就跳過，換下一份。
    const line = lines.find((l) => makeWhole(state.pantry, NEEDS[l.item]));
    if (!line) continue;
    // 店員的個性：手快的做得快、手滑的要重做，手巧的做得漂亮，客人多給小費。
    const { cook, oops, art } = state.crew[id];
    const at = { x: layout.stations[id].slots[free]!, y: COUNTER_Y + 0.6 };
    const redo = random(state) < oops;
    slots[free] = { item: line.item, left: cookSeconds(state.shop, line.item) * WHOLE_SLOWER * cook * (redo ? 1.8 : 1) };
    if (redo) events.push({ kind: 'oops', ...at });
    if (art > 0 && !redo) {
      const amount = Math.max(1, Math.round(MENU[line.item].price * art));
      state.stats.tips += amount;
      events.push({ kind: 'flair', amount, perfect: false, ...at });
    }
  }
}

/** 被派去備料的咖啡師和甜點師：一次顧一台，做好就收；玩家放著快冒煙的也順手收起來 */
function counterPrep(state: GameState, events: GameEvent[]): void {
  if (isBlackout(state)) return;
  const layout = layoutOf(state.shop);
  for (const id of LEVELS[state.shop.level]!.auto) {
    if (state.duties[id] !== 'prep') continue;
    const mine = TOOLS[id];
    for (const machine of mine) {
      const job = state.machines[machine];
      if (!job || job.left > 0 || isBurnt(machine, job)) continue;
      if (job.by === id || job.over > SAFE_SECONDS - 3) collectJob(state, machine, { x: machineAt(layout, machine), y: 1.3 }, events);
    }
    if (mine.some((machine) => state.machines[machine]?.by === id)) continue;
    const next = nextPrep(state.pantry, state.menuDay, (machine) => state.machines[machine] !== null, mine);
    if (next) startJob(state, next.machine, next.recipe, id);
  }
}

function startJob(state: GameState, machine: MachineId, recipe: number, by?: StationId): void {
  const { needs, time } = recipeOf(machine, recipe)!;
  // 店員走過去要一點時間，所以慢一點
  const total = time * LEVELS[state.shop.level]!.cooking * (by ? WHOLE_SLOWER * state.crew[by].cook : 1);
  take(state.pantry, needs);
  state.machines[machine] = { recipe, left: total, total, over: 0, ...(by && { by }) };
}

/** 機器的時間前進。營業中加熱的機器放太久會焦；打烊後做好就直接收進庫存。 */
function stepMachines(state: GameState, dt: number, events: GameEvent[]): void {
  const open = state.phase === 'open';
  const layout = layoutOf(state.shop);
  for (const id of MACHINE_IDS) {
    const job = state.machines[id];
    if (!job) continue;
    if (job.left > 0) {
      job.left = Math.max(0, job.left - dt * (open ? 1 : EVENING_SPEED));
      continue;
    }
    if (!open) collectJob(state, id, { x: machineAt(layout, id), y: 1.3 }, events);
    else if (MACHINES[id].heat) job.over += dt;
  }
}

export const isBurnt = (machine: MachineId, job: Job): boolean => MACHINES[machine].heat && job.over >= BURN_SECONDS;
export const isSmoking = (machine: MachineId, job: Job): boolean => MACHINES[machine].heat && job.left <= 0 && job.over >= SAFE_SECONDS && job.over < BURN_SECONDS;

function collectJob(state: GameState, id: MachineId, at: Point, events: GameEvent[]): void {
  const job = state.machines[id]!;
  state.machines[id] = null;
  if (isBurnt(id, job)) {
    events.push({ kind: 'burnt', machine: id, ...at });
    return;
  }
  const { makes, count } = recipeOf(id, job.recipe)!;
  give(state.pantry, makes, count);
  state.stats.prepped++;
  events.push({ kind: 'prepped', stuff: makes, count, ...at });
}

const namesOf = (ids: StuffId[]) => ids.map((id) => stuffInfo(id).name).join('、');

/** 有人正要去的機器 */
const claimed = (state: GameState, machine: MachineId): boolean => state.players.some((p) => p.tasks.some((t) => (t.kind === 'start' || t.kind === 'collect') && t.machine === machine));

/** 店員去廚房備料：做好的先收，再做快用完的 */
function planPrep(state: GameState): Action | null {
  if (isBlackout(state)) return null;
  const done = machinesOn(state.menuDay).filter((id) => state.machines[id] && !state.machines[id]!.by && state.machines[id]!.left <= 0 && !claimed(state, id)).sort((a, b) => state.machines[b]!.over - state.machines[a]!.over)[0];
  if (done) return { kind: 'collect', machine: done };
  const next = nextPrep(state.pantry, state.menuDay, (id) => state.machines[id] !== null || claimed(state, id) || LEVELS[state.shop.level]!.auto.some((who) => state.duties[who] === 'prep' && TOOLS[who].includes(id)));
  return next && { kind: 'start', ...next };
}

/** 店員端餐：手上有就送去，沒有就去拿等最久的那位要的 */
function planServe(state: GameState, helper: Player): Action | null {
  const layout = layoutOf(state.shop);
  const others = state.players.filter((p) => p.id !== HELPER);
  const waiting = state.customers.filter((c) => c.state === 'waiting' && !atPatio(state, c)).sort((a, b) => a.patience - b.patience);
  const goal = waiting.find((c) => deliverable(helper, c).length > 0);
  if (goal) return { kind: 'table', seat: goal.seat! };
  const room = helper.hands.length < LEVELS[state.shop.level]!.hands;
  if (room) {
    // 其他人手上已經端著的，就不用再拿一份
    const held = others.flatMap((p) => p.hands);
    for (const { item, served } of waiting.flatMap((c) => c.order)) {
      if (served) continue;
      const had = held.indexOf(item);
      if (had >= 0) {
        held.splice(had, 1);
        continue;
      }
      const { station } = MENU[item];
      const slot = state.stations[station].findIndex((s, i) => s?.item === item && s.left <= 0 && layout.stations[station].slots[i] !== undefined && !others.some((p) => p.tasks.some((t) => t.kind === 'pickup' && t.station === station && t.slot === i)));
      if (slot >= 0) return { kind: 'pickup', station, slot };
    }
  }
  // 客人走了、沒人要的那份：外送單要就拿去給外送員，拿滿了才丟掉
  const { order } = state;
  if (helper.hands.some((item) => (order && order.eta === 0 && order.item === item) || partyNeeds(state.party).includes(item))) return { kind: 'ship' };
  return room ? null : { kind: 'trash' };
}

/** 店員閒著時自己找事做：先做指派的，再幫等最久的客人點單、收桌。玩家已經要處理的桌子不搶。 */
function planHelper(state: GameState, helper: Player): void {
  if (helper.tasks.length > 0) return;
  const duty = state.duties.helper;
  const first = duty === 'serve' ? planServe(state, helper) : duty === 'prep' ? planPrep(state) : null;
  if (first) return void helper.tasks.push(first);
  const jobs = LEVELS[state.shop.level]!.helper;
  const free = (seat: number) => !state.players.some((p) => p.tasks.some((t) => t.kind === 'table' && t.seat === seat));
  const ready = state.customers.filter((c) => c.state === 'ready' && free(c.seat!)).sort((a, b) => a.patience - b.patience)[0];
  const dirty = state.dirty.findIndex((d, seat) => d && free(seat));
  const wipe = dirty >= 0 && jobs.includes('clean');
  if (ready && jobs.includes('order') && !(wipe && duty === 'clean')) helper.tasks.push({ kind: 'table', seat: ready.seat! });
  else if (wipe) helper.tasks.push({ kind: 'table', seat: dirty });
}

function stepPlayer(state: GameState, player: Player, dt: number, events: GameEvent[]): void {
  const task = player.tasks[0];
  if (!task) return;
  if (player.busy > 0) {
    player.busy -= dt;
    if (player.busy > 0) return;
    player.busy = 0;
    finishTask(state, player, task, events);
    player.tasks.shift();
    player.path = null;
    return;
  }
  player.path ??= task.kind === 'fix' ? (needsFix(state) ? pathToNear(layoutOf(state.shop), player, incidentSpot(state)) : []) : pathToTask(layoutOf(state.shop), player, task);
  const next = player.path[0];
  if (next) {
    if (walk(player, next, (player.id === HELPER ? HELPER_SPEED * state.crew.helper.speed : PLAYER_SPEED) * dt)) player.path.shift();
    if (player.path.length > 0) return;
  }
  const check = checkTask(state, player, task);
  if (typeof check === 'number') {
    player.busy = check;
    if (task.kind === 'play') {
      events.push({ kind: 'play', item: task.item, cheered: cheerUp(state), x: player.x, y: player.y });
      const { play } = KINDS[layoutOf(state.shop).items[task.item]!.kind];
      for (const c of state.customers) if (isWishing(c, 'play') || (isMusical(play) && isWishing(c, 'music'))) grantWish(state, c, events);
    }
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
        if (deliverable(player, customer).length > 0) return 0.3;
        return isWishing(customer, 'table') ? WISH_WORK : '手上沒有這桌要的餐點';
      }
      return state.dirty[task.seat] ? 0.9 : '這桌現在不用處理';
    }
    case 'make': {
      if (!state.stations[MENU[task.item].station].includes(null)) return '檯面滿了，先拿走做好的';
      const short = lacking(state.pantry, NEEDS[task.item]);
      return short.length === 0 ? 0.3 : `缺${namesOf(short)}，先到後面廚房備料`;
    }
    case 'pickup': {
      const slot = state.stations[task.station][task.slot];
      if (!slot) return '這裡沒有餐點';
      if (slot.left > 0) return '還沒做好';
      return player.hands.length < LEVELS[state.shop.level]!.hands ? 0.15 : '拿不下了';
    }
    case 'trash':
      return player.hands.length > 0 ? 0.3 : '手上沒有東西';
    case 'ship': {
      const { order } = state;
      const party = partyNeeds(state.party);
      if (!order && party.length === 0) return state.party ? '派對的餐點都齊了' : '現在沒有外送單';
      if (order && order.eta === 0 && player.hands.includes(order.item)) return 0.3;
      if (party.some((item) => player.hands.includes(item))) return 0.3;
      if (order && player.hands.includes(order.item)) return '外送員快到了，等一下';
      const wanted = [...(order ? [order.item] : []), ...party].map((item) => MENU[item].name);
      return `${order ? '外送' : '派對'}要的是${[...new Set(wanted)].join('、')}`;
    }
    case 'walk':
      return 0.05;
    case 'play':
      return PLAY_SECONDS;
    case 'start': {
      const job = state.machines[task.machine];
      if (job) return job.left > 0 ? '機器還在做' : '先把做好的拿出來';
      const short = lacking(state.pantry, recipeOf(task.machine, task.recipe)!.needs);
      return short.length === 0 ? 0.4 : `缺${namesOf(short)}`;
    }
    case 'collect': {
      const job = state.machines[task.machine];
      if (!job) return '這台沒有東西';
      return job.left > 0 ? '還沒做好' : 0.3;
    }
    case 'fix': {
      if (!needsFix(state)) return '已經沒事了';
      const spot = incidentSpot(state);
      return Math.hypot(player.x - spot.x, player.y - spot.y) <= 1.8 ? INCIDENTS[state.incident!.id].fix : '再靠近一點';
    }
  }
}

/** 客人來拿蛋糕：走過來、看蛋糕付錢、捧著蛋糕離開。全部自動，不必招呼 */
function stepCake(state: GameState, dt: number, events: GameEvent[]): void {
  const { cake } = state;
  if (!cake || cake.stage === 'gone') return;
  const layout = layoutOf(state.shop);
  cake.left -= dt;
  const next = cake.path[0];
  if (next && walk(cake, next, CAKE_SPEED * dt)) cake.path.shift();
  const there = cake.path.length === 0;
  if (cake.stage === 'soon' && cake.left <= 0) {
    cake.stage = 'coming';
    cake.path = pathToCounter(layout, cake, layout.stations.dessert.center);
  } else if (cake.stage === 'coming' && there) {
    cake.stage = 'looking';
    cake.left = CAKE_LOOK;
    events.push({ kind: 'guest', text: `${cake.order.icon} ${cakeThanks(cake.order, cake.design)}`, x: cake.x, y: cake.y + 1.5 });
  } else if (cake.stage === 'looking' && cake.left <= 0) {
    cake.stage = 'going';
    cake.path = pathOut(layout, cake, null);
    payCake(state, cake, events);
  } else if (cake.stage === 'going' && there) cake.stage = 'gone';
}

function payCake(state: GameState, cake: CakeVisit, events: GameEvent[]): void {
  if (cake.paid) return;
  cake.paid = true;
  const amount = cakePay(cake.order, cake.design);
  state.stats.cake += amount;
  events.push({ kind: 'cake', amount, x: cake.x, y: cake.y });
}

/** 這位客人一共要吃幾秒 */
export const eatingTime = ({ special }: Customer): number => EAT_SECONDS * (special ? SPECIALS[special].eat : 1);

/** 餐點都到齊了就開動 */
function startEating(state: GameState, customer: Customer, events: GameEvent[]): void {
  if (!customer.order.every((line) => line.served)) return;
  if (isWishing(customer, 'order')) grantWish(state, customer, events);
  nextStage(customer, 'eating');
  customer.eating = eatingTime(customer);
  requestSong(state, customer, events);
}

/** 露台離吧台遠，做好的餐點由氣球托盤自己飛過去，不必多跑一趟 */
function stepFlights(state: GameState, dt: number, events: GameEvent[]): void {
  if (!state.shop.terrace) return;
  for (const flight of state.flights) flight.left -= dt;
  for (const { item, seat } of state.flights.filter((f) => f.left <= 0)) {
    const customer = customerAt(state, seat);
    const line = customer?.state === 'waiting' ? customer.order.find((l) => !l.served && l.item === item) : undefined;
    if (!customer || !line) continue;
    line.served = true;
    startEating(state, customer, events);
  }
  state.flights = state.flights.filter((f) => f.left > 0);

  const waiting = state.customers.filter((c) => c.state === 'waiting').sort((a, b) => a.patience - b.patience);
  const wants = (c: Customer, item: ItemId) => c.order.filter((l) => !l.served && l.item === item).length - state.flights.filter((f) => f.seat === c.seat && f.item === item).length;
  for (const [station, slots] of Object.entries(state.stations) as [StationId, (Slot | null)[]][]) {
    slots.forEach((slot, i) => {
      if (!slot || slot.left > 0) return;
      // 玩家正要去拿的，或手上已經端著夠多份的，就不飛
      if (state.players.some((p) => p.tasks.some((t) => t.kind === 'pickup' && t.station === station && t.slot === i))) return;
      const held = state.players.reduce((sum, p) => sum + p.hands.filter((item) => item === slot.item).length, 0);
      const line = waiting.flatMap((c) => Array.from({ length: Math.max(0, wants(c, slot.item)) }, () => c));
      // 等最久的先拿：輪到店裡的客人時，留在檯面上讓人端過去
      const customer = line[held];
      if (!customer || !atPatio(state, customer)) return;
      state.flights.push({ item: slot.item, seat: customer.seat!, x: layoutOf(state.shop).stations[station].slots[i]!, left: FLIGHT_SECONDS });
      slots[i] = null;
    });
  }
}

/** 點好餐，開始等餐點 */
function takeOrder(state: GameState, customer: Customer, events: GameEvent[]): void {
  nextStage(customer, 'waiting');
  rollWish(state, customer);
  if (customer.bean) events.push({ kind: 'guest', text: `🫘 想喝${BEANS[customer.bean].name}的豆子`, x: customer.x, y: customer.y });
}

/** 記下這位玩家幫了什麼 */
function credit(state: GameState, player: Player, key: keyof Helped, count = 1): void {
  const mine = state.helped[player.id];
  if (mine) mine[key] += count;
}

function finishTask(state: GameState, player: Player, task: Action, events: GameEvent[]): void {
  // 做事的途中情況可能改變（客人走了、另一位玩家先做了），所以重新檢查。
  if (typeof checkTask(state, player, task) !== 'number') return;
  switch (task.kind) {
    case 'table': {
      const customer = customerAt(state, task.seat);
      if (customer?.state === 'ready') {
        takeOrder(state, customer, events);
        customer.host = player.id;
        credit(state, player, 'asked');
        // 親切的店員招呼過，客人心情比較好。
        const { charm } = state.crew.helper;
        if (player.id === HELPER && charm > 0) customer.scores[customer.scores.length - 1] = Math.min(1, customer.scores.at(-1)! + charm);
      } else if (customer?.state === 'waiting') {
        if (isWishing(customer, 'table')) {
          grantWish(state, customer, events);
          credit(state, player, 'cared');
        }
        const lines = deliverable(player, customer);
        for (const line of lines) {
          line.served = true;
          player.hands.splice(player.hands.indexOf(line.item), 1);
        }
        credit(state, player, 'served', lines.length);
        // 朋友點的單、我來送：接力成功
        if (lines.length > 0 && customer.host && customer.host !== player.id && state.helped[customer.host] && state.helped[player.id]) {
          state.relays++;
          customer.host = player.id;
          events.push({ kind: 'relay', x: player.x, y: player.y });
        }
        startEating(state, customer, events);
      } else {
        state.dirty[task.seat] = false;
        credit(state, player, 'cleaned');
      }
      break;
    }
    case 'make': {
      const slots = state.stations[MENU[task.item].station];
      take(state.pantry, NEEDS[task.item]);
      slots[slots.indexOf(null)] = { item: task.item, left: cookSeconds(state.shop, task.item) };
      if (player.id !== HELPER) {
        state.stats.made++;
        credit(state, player, 'made');
        events.push({ kind: 'made', item: task.item, player: player.id, x: player.x, y: player.y });
      }
      break;
    }
    case 'start': {
      startJob(state, task.machine, task.recipe);
      break;
    }
    case 'collect':
      if (!isBurnt(task.machine, state.machines[task.machine]!)) credit(state, player, 'prepped');
      collectJob(state, task.machine, player, events);
      break;
    case 'fix':
      solveIncident(state, events);
      credit(state, player, 'cared');
      break;
    case 'pickup': {
      const slots = state.stations[task.station];
      player.hands.push(slots[task.slot]!.item);
      slots[task.slot] = null;
      break;
    }
    case 'trash':
      player.hands = [];
      break;
    case 'ship': {
      const { order, party } = state;
      if (order && order.eta === 0) {
        while (order.done < order.count && player.hands.includes(order.item)) {
          player.hands.splice(player.hands.indexOf(order.item), 1);
          order.done++;
          credit(state, player, 'shipped');
        }
        if (order.done >= order.count) {
          state.stats.orders += order.reward;
          state.stats.shipped++;
          events.push({ kind: 'shipped', amount: order.reward, x: player.x, y: player.y });
          // 拿齊就騎走，下一張等這位走遠了再來
          state.order = null;
          const [next] = state.orders;
          if (next) next.at = Math.max(next.at, DAY_SECONDS - state.timeLeft + ORDER_GAP);
        }
      }
      if (!party || party.finished) break;
      for (const line of party.lines) {
        while (line.done < line.count && player.hands.includes(line.item)) {
          player.hands.splice(player.hands.indexOf(line.item), 1);
          line.done++;
          credit(state, player, 'shipped');
        }
      }
      if (party.lines.some((l) => l.done < l.count)) break;
      party.finished = true;
      state.stats.party += party.reward;
      state.reviews.push({ stars: 5, reason: 'party', look: 0 });
      events.push({ kind: 'party', amount: party.reward, x: player.x, y: player.y });
      break;
    }
  }
}

/** 拉花或擺盤的成績：完美多給兩成小費、不錯多給 8%，失手沒關係。營業中才算。 */
export const FLAIR = { perfect: 0.2, good: 0.08 } as const;

export function flair(state: GameState, playerId: string, item: ItemId, grade: 'perfect' | 'good' | 'miss'): GameEvent[] {
  const player = state.players.find((p) => p.id === playerId);
  if (state.phase !== 'open' || !player || grade === 'miss') return [];
  const amount = Math.max(1, Math.round(MENU[item].price * FLAIR[grade]));
  state.stats.tips += amount;
  if (grade === 'perfect') state.stats.arts++;
  return [{ kind: 'flair', amount, perfect: grade === 'perfect', x: player.x, y: player.y }];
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
  if (isWishing(customer, 'table')) return true;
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
    if (customer.path.length === 0 && customer.state === 'entering') {
      nextStage(customer, 'ready');
      if (customer.cozy) events.push({ kind: 'cozy', nook: customer.taste!, x: customer.x, y: customer.y });
      // 露台離吧台遠，所以是半自助：桌上有點餐鈴，吃完也會自己收
      if (atPatio(state, customer)) takeOrder(state, customer, events);
    }
  }

  if (customer.state === 'eating') {
    customer.eating -= dt;
    if (customer.eating <= 0) {
      pay(state, customer, events);
      if (!atPatio(state, customer)) state.dirty[customer.seat!] = true;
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
  if (customer.state === 'waiting') stepWish(state, customer, dt, events);
  customer.patience -= dt / (patienceSeconds(customer) * patienceOf(state.shop) * PACES[state.pace].patience * guestPatience(customer) * moodPatience(state, customer) * (onTerrace(state, customer) ? TERRACE_PATIENCE : 1));
  if (customer.patience <= 0) {
    customer.patience = 0;
    customer.angry = true;
    state.stats.lost++;
    if (random(state) < REVIEW_CHANCE * 1.5) writeReview(state, customer, customer.state === 'waiting' ? 2 : 1, customer.state === 'waiting' ? 'forgot' : 'angry', events);
    if (customer.guest || customer.special || customer.local) state.visits.push({ guest: customer.guest, special: customer.special, local: customer.local, happy: false, favourite: false });
    if (customer.mate === 'story') state.visits.push({ guest: partnerOf(customer.guest!)!.partner, special: undefined, local: undefined, happy: false, favourite: false });
    events.push({ kind: 'angry', x: customer.x, y: customer.y });
    leave(state, customer);
  }
}

/** 小費看各階段平均剩下多少耐心。 */
export function tipRate(scores: number[]): number {
  const average = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  return average >= 0.7 ? 0.2 : average >= 0.45 ? 0.1 : 0;
}

const guestPatience = ({ guest, special, local, mate }: Customer): number => (guest ? REGULAR_PATIENCE : special ? SPECIALS[special].patience : local ? LOCAL_PATIENCE : mate ? PAIR_PATIENCE : 1);
/** 音樂和派對氣氛讓大家比較有耐心；點咖啡的看今天的豆子；帶寵物來的看店裡有沒有毛孩陪牠玩 */
function moodPatience(state: GameState, customer: Customer): number {
  const coffee = customer.order.some((l) => isCoffee(l.item)) ? beanOf(state).patience : 1;
  const playdate = customer.pet && (state.shop.pets ?? []).length > 0 ? PET_PLAYDATE_PATIENCE : 1;
  // 地板濕濕的大家有點煩；野貓、小鳥在店裡大家看得好開心；坐到喜歡的位子就不急。
  const event = incidentPatience(state) * (customer.cozy ? COZY_PATIENCE : 1);
  const special = customer.order.some(({ item }) => isTaught(item)) ? TAUGHT_PATIENCE : 1;
  return state.music.patience * special * (state.party ? PARTY_PATIENCE : 1) * (state.theme ? THEME_PATIENCE : 1) * (state.show ? SHOW_PATIENCE : 1) * (state.dream ? DREAM_PATIENCE : 1) * coffee * playdate * event;
}

// ---------- 客人的小願望 ----------

type WishWay = (typeof WISHES)[WishId]['by'];
const isWishing = (c: Customer, by: WishWay): boolean => !!c.wish && WISHES[c.wish.id].by === by && c.wish.shown && !c.wish.done && c.state === 'waiting';
const isMusical = (play: PlayKind | undefined): boolean => play === 'piano' || play === 'jukebox' || play === 'musicBox';

/** 玩家做了表情動作：想看表演的客人就滿足了 */
export function waveBack(state: GameState): void {
  state.waved = true;
}

/** 坐下點完餐後，有些客人過幾秒會許個小願望 */
function rollWish(state: GameState, customer: Customer): void {
  if (random(state) >= WISH_CHANCE) return;
  const [a, b] = WISH_DELAY;
  customer.wish = { id: pick(state, WISH_IDS), delay: a + random(state) * (b - a), left: WISH_SECONDS, shown: false, done: false };
}

function stepWish(state: GameState, customer: Customer, dt: number, events: GameEvent[]): void {
  const wish = customer.wish;
  if (!wish || wish.done) return;
  if (!wish.shown) {
    wish.delay -= dt;
    if (wish.delay > 0) return;
    // 做不到的願望換成點一下就好的：店裡沒有會動的家具、沒有髒桌子、餐點做不出來。
    const { items } = layoutOf(state.shop);
    const { by } = WISHES[wish.id];
    const extra = by === 'order' ? extraDish(state, customer, wish.id === 'sweet' ? 'dessert' : 'drink') : null;
    const able = by === 'play' ? items.some(isPlayable) : by === 'music' ? items.some((i) => isPlayable(i) && isMusical(KINDS[i.kind].play)) : by === 'clean' ? state.dirty.some(Boolean) : by === 'order' ? extra !== null : true;
    if (!able) wish.id = pick(state, EASY_WISHES);
    else if (extra) customer.order.push({ item: extra, served: false });
    wish.shown = true;
    events.push({ kind: 'wish', wish: wish.id, done: false, x: customer.x, y: customer.y });
    events.push({ kind: 'guest', text: `💭 ${pick(state, WISHES[wish.id].say)}`, x: customer.x, y: customer.y });
    return;
  }
  const { by } = WISHES[wish.id];
  if ((by === 'clean' && !state.dirty.some(Boolean)) || (by === 'cheer' && state.waved)) {
    grantWish(state, customer, events);
    return;
  }
  // 追加的餐點送到才算，不會過期。
  if (by === 'order') return;
  wish.left -= dt;
  if (wish.left <= 0) customer.wish = undefined;
}

/** 追加哪一份：還沒點過、材料也夠的 */
function extraDish(state: GameState, customer: Customer, station: StationId): ItemId | null {
  const owed = owedItems(state);
  const able = menuFor(state).filter((id) => MENU[id].station === station && !customer.order.some((l) => l.item === id) && canSupply(state.pantry, owed, id));
  return able.length > 0 ? pick(state, able) : null;
}

function grantWish(state: GameState, customer: Customer, events: GameEvent[]): void {
  const wish = customer.wish!;
  wish.done = true;
  customer.patience = Math.min(1, customer.patience + WISH_PATIENCE);
  state.stats.wishes++;
  events.push({ kind: 'wish', wish: wish.id, done: true, x: customer.x, y: customer.y });
}

// ---------- 時段和突發事件 ----------

/** 進入午餐、放學時段時說一聲 */
function stepRush(state: GameState, events: GameEvent[]): void {
  if (state.dream) return;
  const rush = rushAt(1 - state.timeLeft / DAY_SECONDS);
  const id = rush?.id ?? null;
  if (id === state.rush) return;
  state.rush = id;
  if (rush) events.push({ kind: 'rush', text: rush.text });
}

function stepIncident(state: GameState, dt: number, events: GameEvent[]): void {
  const inc = state.incident;
  if (!inc || inc.over) return;
  const layout = layoutOf(state.shop);
  if (!inc.started) {
    if (state.timeLeft > inc.at) return;
    inc.started = true;
    const tell = (text: string, at: Point) => events.push({ kind: 'incident', incident: inc.id, text, phase: 'start', amount: 0, ...at });
    switch (inc.id) {
      case 'blackout': {
        // 電箱在廚房最右邊的牆上。
        Object.assign(inc, atMachine(layout.width - 0.7));
        break;
      }
      case 'spill': {
        // 有客人的桌子旁邊；沒有就在店中間。
        const seated = state.customers.filter((c) => c.seat !== null && c.state !== 'leaving');
        const table = seated.length > 0 ? layout.tables[pick(state, seated).seat!] : undefined;
        Object.assign(inc, table ? { x: table.x + 0.2, y: table.y + 0.95 } : { x: layout.width / 2, y: COUNTER_Y + 2 });
        break;
      }
      case 'stray':
      case 'bird':
      case 'ducks':
      case 'camera':
        Object.assign(inc, DOOR, { x: DOOR.x + 0.6 });
        break;
      case 'balloon': {
        // 飄在有客人的桌子旁邊
        const seated = state.customers.filter((c) => c.seat !== null && c.state !== 'leaving');
        const table = seated.length > 0 ? layout.tables[pick(state, seated).seat!] : undefined;
        Object.assign(inc, table ? { x: table.x + 0.9, y: table.y + 0.4 } : { x: layout.width / 2, y: COUNTER_Y + 2 });
        break;
      }
      case 'leak':
        Object.assign(inc, { x: 3.4 + random(state) * (layout.width - 7), y: COUNTER_Y + 1.4 });
        break;
      case 'menus':
        Object.assign(inc, { x: layout.axis, y: COUNTER_Y + 1.7 });
        break;
      case 'bulb':
        Object.assign(inc, { x: 0.25, y: KITCHEN + 4.6 });
        break;
      case 'parcel':
        Object.assign(inc, { x: 0.75, y: DOOR.y - 1.05 });
        break;
      case 'rainbow':
        for (const c of state.customers) if (Number.isFinite(patienceSeconds(c))) c.patience = Math.min(1, c.patience + 0.3);
        break;
      case 'crowd': {
        const rain = ['rain', 'snow'].includes(dayInfo(state.day).weather);
        state.crowd = CROWD_SIZE;
        state.nextArrival = 0;
        inc.over = true;
        events.push({ kind: 'rush', text: crowdText(rain) });
        return;
      }
    }
    tell(pick(state, INCIDENTS[inc.id].start as string[]), inc);
    return;
  }
  inc.left -= dt;
  if (INCIDENTS[inc.id].kind === 'walk') stepStray(state, inc, layout, dt);
  if (inc.left <= 0) {
    inc.over = true;
    if (INCIDENTS[inc.id].kind === 'auto') return;
    events.push({ kind: 'incident', incident: inc.id, text: INCIDENTS[inc.id].gone, phase: 'gone', amount: 0, x: inc.x, y: inc.y });
  }
}

/** 野貓、小鳥、鴨子和記者在客人走的地方晃來晃去；有人要過來時就乖乖停下來 */
function stepStray(state: GameState, inc: Incident, layout: Layout, dt: number): void {
  if (state.players.some((p) => p.tasks[0]?.kind === 'fix')) return;
  if (!inc.goal) {
    const spots = [...layout.tables.map((t) => ({ x: t.x + 0.3, y: t.y + 0.9 })), { x: layout.width / 2, y: COUNTER_Y + 1.6 }];
    inc.goal = pick(state, spots);
  }
  if (walk(inc, inc.goal, (incidentInfo(inc.id).speed ?? 1) * dt)) inc.goal = random(state) < 0.5 ? null : inc.goal;
}

function solveIncident(state: GameState, events: GameEvent[]): void {
  const inc = state.incident!;
  const info = INCIDENTS[inc.id];
  const quick = info.seconds - inc.left <= QUICK_FIX;
  inc.solved = true;
  inc.over = true;
  inc.reward = inc.id === 'blackout' && !quick ? 0 : info.reward;
  state.stats.incident += inc.reward;
  state.stats.fixed++;
  let extra = '';
  if (inc.id === 'camera') {
    state.stats.followers += CAMERA_FANS;
    extra = `，追蹤 +${CAMERA_FANS}`;
  } else if (inc.id === 'parcel') {
    // 試用品：挑現在用得到的原料，直接放進庫存
    const useful = rawsOn(state.menuDay).sort((a, b) => (state.pantry[a] ?? 0) - (state.pantry[b] ?? 0)).slice(0, PARCEL_KINDS);
    for (const id of useful) state.pantry[id] = (state.pantry[id] ?? 0) + PARCEL_COUNT;
    extra = ` ${useful.map((id) => RAWS[id].icon).join('')} 各 +${PARCEL_COUNT}`;
  }
  // 處理好了，大家鬆一口氣。
  for (const c of state.customers) if (Number.isFinite(patienceSeconds(c))) c.patience = Math.min(1, c.patience + 0.15);
  const text = inc.id === 'blackout' && quick ? '💡 電來了！手腳真快' : pick(state, info.fixed as string[]) + extra;
  events.push({ kind: 'incident', incident: inc.id, text, phase: 'fixed', amount: inc.reward, x: inc.x, y: inc.y });
}

/** 客人留一則評論 */
function writeReview(state: GameState, customer: Customer, stars: number, reason: ReviewReason, events: GameEvent[]): void {
  state.reviews.push({ stars, reason, look: customer.look, item: customer.order[0]!.item, ...(reason === 'cozy' && customer.taste && { nook: customer.taste }), ...(reason === 'event' && state.incident && { incident: state.incident.id }), ...(customer.guest && { guest: customer.guest }), ...(customer.special && { special: customer.special }), ...(reason === 'theme' && state.theme && { theme: state.theme }), ...(customer.local && { local: customer.local }), ...(customer.mate && { mate: customer.mate }) });
  events.push({ kind: 'review', stars, x: customer.x, y: customer.y });
}

/** 吃得開心的客人為什麼給五顆星 */
function happyReason(state: GameState, favourite: boolean, customer: Customer): ReviewReason {
  const reasons: ReviewReason[] = ['fast'];
  if (favourite) reasons.push('favourite', 'favourite');
  if (customer.pet && (state.shop.pets ?? []).length > 0) reasons.push('pet', 'pet');
  if (customer.special === 'influencer') return 'influencer';
  if (customer.mate) reasons.push('pair', 'pair', 'pair');
  if (customer.local) reasons.push('local', 'local', 'local');
  if (onTerrace(state, customer)) reasons.push('terrace', 'terrace');
  if (comfortStars(state.shop) >= 3) reasons.push('comfy');
  if (customer.cozy) reasons.push('cozy', 'cozy', 'cozy');
  if (customer.wish?.done) reasons.push('wish', 'wish');
  if (state.incident?.solved) reasons.push('event');
  if ((state.shop.rank ?? 0) > 0) reasons.push('rank');
  reasons.push('dish');
  if (state.musicOn) reasons.push('music');
  if (state.showcase.length > 0) reasons.push('window');
  if (state.theme) reasons.push('theme', 'theme', 'theme');
  if (state.show) reasons.push('live', 'live', 'live');
  return pick(state, reasons);
}

/** 店裡有點唱機，開始吃的客人偶爾會點歌，多給一點小費 */
function requestSong(state: GameState, customer: Customer, events: GameEvent[]): void {
  if (!state.jukebox || random(state) >= REQUEST_CHANCE) return;
  state.stats.tips += REQUEST_TIP;
  state.stats.requests++;
  events.push({ kind: 'request', song: pick(state, REQUEST_SONGS), amount: REQUEST_TIP, x: customer.x, y: customer.y });
}

/** 坐在露台的座位上 */
function atPatio(state: GameState, { seat }: Customer): boolean {
  if (seat === null || !state.shop.terrace) return false;
  const layout = layoutOf(state.shop);
  return isOutside(layout, layout.tables[seat]!);
}

/** 想坐外面，也真的坐到了：小費多一點、比較不急 */
const onTerrace = (state: GameState, customer: Customer): boolean => customer.outside === true && atPatio(state, customer);

function pay(state: GameState, customer: Customer, events: GameEvent[]): void {
  const { guest, special, local, x, y } = customer;
  // 咖啡飲品的售價和小費看今天的豆子。
  const bean = beanOf(state);
  const coffees = customer.order.filter((line) => isCoffee(line.item)).length;
  const total = customer.order.reduce((sum, line) => sum + MENU[line.item].price * TIER_PRICE[state.tiers[line.item] ?? 1] * (isCoffee(line.item) ? bean.price : 1), 0);
  const price = Math.round(total * spendingOf(state.shop) * dayInfo(state.day).spending * (special ? SPECIALS[special].price : 1) * (state.party ? PARTY_SPENDING : 1));
  const rate = tipRate(customer.scores);
  // 咖啡控喝到想要的豆子，多給一筆小費。
  const fan = customer.bean !== undefined && customer.bean === state.bean;
  const wished = customer.wish?.done ? WISH_TIP : 0;
  const tip = Math.round(price * (rate * (special ? SPECIALS[special].tip : local ? LOCAL_TIP : 1) * (onTerrace(state, customer) ? TERRACE_TIP : 1) * state.music.tip * (coffees > 0 ? bean.tip : 1) + (fan ? FAN_TIP : 0) + wished + (customer.cozy ? COZY_TIP : 0) + PACES[state.pace].tip) * (1 + (state.shop.rank ?? 0) * RANK_TIP));
  state.stats.sales += price;
  state.stats.tips += tip;
  state.stats.served++;
  if (customer.cozy) state.stats.cozy++;
  state.stats.coffee += coffees;
  for (const { item } of customer.order) state.dishes[item] = (state.dishes[item] ?? 0) + 1;
  events.push({ kind: 'paid', amount: price + tip, tip, x, y });
  const favourite = guest !== undefined && customer.order.some((line) => lovedBy(guest, line.item, menuFor(state)));
  if (customer.bean) {
    if (fan) {
      state.stats.fans++;
      events.push({ kind: 'guest', text: '☕ 就是這個味道！', x, y });
      writeReview(state, customer, 5, 'bean', events);
    } else if (random(state) < FAN_MISS_REVIEW) writeReview(state, customer, 3, 'beanMiss', events);
  } else if (random(state) < REVIEW_CHANCE * bean.review) writeReview(state, customer, rate >= 0.2 ? 5 : rate > 0 ? 4 : 3, rate >= 0.2 ? happyReason(state, favourite, customer) : rate > 0 ? 'ok' : 'slow', events);
  if (!guest && !special && !local) return;
  const happy = rate > 0;
  state.visits.push({ guest, special, local, happy, favourite });
  if (customer.mate === 'story') {
    const { partner } = partnerOf(guest!)!;
    state.visits.push({ guest: partner, special: undefined, local: undefined, happy, favourite: customer.order.some((line) => lovedBy(partner, line.item, menuFor(state))) });
  }
  // 場景專屬的客人開心的話，會留一點謝禮。
  if (local && happy) {
    state.stats.bonus += LOCAL_GIFT;
    events.push({ kind: 'guest', text: `${LOCALS[local].icon} 留下謝禮 +${LOCAL_GIFT}`, x, y });
  }
  // 網紅滿意就發文，追蹤的人一下子變多。
  if (special === 'influencer' && happy) {
    const gained = INFLUENCER_GAIN + Math.round(random(state) * INFLUENCER_GAIN);
    state.stats.followers += gained;
    events.push({ kind: 'guest', text: `🤳 網紅發文了！追蹤 +${gained}`, x, y });
  }
  if (guest && happy) finaleStep(state, guest, events, x, y);
  if (guest && happy) {
    state.stats.regulars++;
    events.push({ kind: 'guest', text: `${REGULARS[guest].name} 💗${favourite ? '💗' : ''}`, x, y });
  }
  // 評論家要很滿意才寫好評。
  const bonus = special ? SPECIALS[special].bonus : 0;
  if (bonus > 0 && rate >= 0.2) {
    state.stats.bonus += bonus;
    events.push({ kind: 'guest', text: `${SPECIALS[special!].icon} 好評！+${bonus}`, x, y });
  }
}

/** 熟客故事的大日子：兩人都開心吃完，就完成了 */
function finaleStep(state: GameState, guest: GuestId, events: GameEvent[], x: number, y: number): void {
  const finale = state.finale;
  if (!finale || finale.finished || !finale.pair.includes(guest) || finale.done.includes(guest)) return;
  finale.done.push(guest);
  if (finale.done.length < 2) return;
  finale.finished = true;
  state.stats.story += finale.reward;
  const { finale: info } = STORIES[finale.story];
  for (const who of finale.pair) state.reviews.push({ stars: 5, reason: 'story', guest: who, look: 0 });
  events.push({ kind: 'story', text: `${info.icon} ${info.name}成功了！`, amount: finale.reward, x, y });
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
  const free = layout.seating.filter((seat) => !state.dirty[seat] && !customerAt(state, seat));
  const nooks = nooksOf(layout);
  for (const customer of [...queue]) {
    // 想坐露台的先看露台，坐滿了才進店裡；其他人只坐店裡
    const open = free.filter((seat) => customer.outside || !isOutside(layout, layout.tables[seat]!));
    const { taste } = customer;
    const outdoors = customer.outside ? open.find((id) => isOutside(layout, layout.tables[id]!)) : undefined;
    const seat = outdoors ?? (taste ? open.find((id) => nooks[id]!.includes(taste)) : undefined) ?? open[0];
    if (seat === undefined) continue;
    free.splice(free.indexOf(seat), 1);
    queue.splice(queue.indexOf(customer), 1);
    nextStage(customer, 'entering');
    customer.seat = seat;
    if (taste && nooks[seat]!.includes(taste)) customer.cozy = true;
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

/** 大日子的兩位主角：營業開始一下子後就會來，一位來了另一位接著到 */
function finaleGuest(state: GameState): GuestId | undefined {
  const finale = state.finale;
  if (!finale || finale.finished || state.timeLeft > DAY_SECONDS - 12) return undefined;
  return finale.pair.find((id) => !state.visited.includes(id));
}

/** 熟客故事在等兩人同一天來：一位來過了，另一位比較容易接著來 */
function partnerGuest(state: GameState, regulars: GuestId[]): GuestId | undefined {
  for (const id of state.visited) {
    const link = partnerOf(id);
    if (link && state.pairs.includes(link.partner) && regulars.includes(link.partner) && random(state) < PARTNER_CHANCE) return link.partner;
  }
  return undefined;
}

function arrivals(state: GameState, dt: number, events: GameEvent[]): void {
  if (state.timeLeft <= LAST_ENTRY_SECONDS) return;
  state.nextArrival -= dt;
  if (state.nextArrival > 0) return;
  const today = dayInfo(state.day);
  const progress = 1 - state.timeLeft / DAY_SECONDS;
  const draw = state.fame * state.buzz * state.music.arrival * showcaseArrival(showcaseScore(state.showcase, today.likes));
  state.nextArrival = arrivalInterval(state.day) * LEVELS[state.shop.level]!.arrival * PACES[state.pace].arrival * today.arrival * (1 - state.lure * PET_LURE) * draw * arrivalAt(progress) * (0.7 + random(state) * 0.6);
  // 躲雨或觀光團：一群人接連進來。
  const crowd = state.crowd > 0;
  if (crowd) {
    state.crowd--;
    state.nextArrival = CROWD_GAP;
  }
  // 門口排滿了，這位客人就不進來，也不算流失。
  if (state.customers.filter((c) => c.state === 'queue').length >= QUEUE.length) return;

  // 只點還做得出來的；材料全用完就沒有客人上門。
  const owed = owedItems(state);
  const menu = menuFor(state).filter((id) => canSupply(state.pantry, owed, id));
  if (menu.length === 0) return;
  // 熟客偶爾會來（一天最多幾位、每位一次），再來是特別客人，其他是一般客人。
  const awake = !state.dream;
  const regulars = awake && state.visited.length < MOST_REGULARS ? regularsOn(state.day).filter((id) => !state.visited.includes(id)) : [];
  const came = [...state.visits.map((v) => v.special), ...state.customers.map((c) => c.special)].filter((id): id is SpecialId => !!id);
  const specials = awake && came.length < MOST_SPECIALS ? [...specialsOn(state.day), ...(state.influencer ? (['influencer'] as SpecialId[]) : [])].filter((id) => !came.includes(id)) : [];
  // 大日子的主角一定會來；故事的搭檔容易接著來；其他熟客照機會。
  const guest = crowd ? undefined : (finaleGuest(state) ?? partnerGuest(state, regulars) ?? (regulars.length > 0 && random(state) < REGULAR_CHANCE * state.music.regular * beanOf(state).regular ? pick(state, regulars) : undefined));
  const special = !crowd && !guest && specials.length > 0 && random(state) < SPECIAL_CHANCE * state.music.special ? pick(state, specials) : undefined;
  // 場景專屬的客人：每位一天只來一次。
  const locals = awake && state.day >= LOCAL_DAY && !crowd && !guest && !special ? localsOf(decorOf(state.shop)).filter((id) => !state.visits.some((v) => v.local === id) && !state.customers.some((c) => c.local === id)) : [];
  const local = locals.length > 0 && random(state) < LOCAL_CHANCE ? pick(state, locals) : undefined;
  // 有時是兩個人一起來；放學時段多半是同學。
  const school = rushAt(progress)?.id === 'school';
  const plain = !guest && !special && !local;
  // 故事走完的兩位熟客，以後都一起來。
  const duo = guest && partnerOf(guest);
  const partner = duo && (state.stories[duo.story] ?? 0) >= CHAPTERS && !state.visited.includes(duo.partner) && regularsOn(state.day).includes(duo.partner) ? duo.partner : undefined;
  const mate = partner ? 'story' : awake && plain && state.day >= PAIR_DAY && random(state) < PAIR_CHANCE ? (school && random(state) < 0.6 ? 'school' : pick(state, PAIR_IDS)) : undefined;
  // 天氣和節日推薦的餐點比較多人點；熟客點自己最愛的；也有人是被櫥窗吸引來的。
  const liked = menu.filter((id) => today.likes.includes(id));
  const favourite = guest ? (menu.includes(LESSONS[guest].item) && random(state) < OWN_DISH ? LESSONS[guest].item : favouriteOf(guest, menu)) : local && localLike(local, menu);
  const shown = menu.filter((id) => state.showcase.includes(id));
  // 放學時段的學生愛點甜的。
  const sweets = school && plain ? menu.filter(isSweet) : [];
  const first =
    favourite ??
    (sweets.length > 0 && random(state) < STUDENT_SWEET ? pick(state, sweets) : shown.length > 0 && random(state) < SHOWCASE_CHANCE ? pick(state, shown) : liked.length > 0 && random(state) < LIKE_CHANCE ? pick(state, liked) : pickDish(state, menu));
  const order = [{ item: first, served: false }];
  const most = special ? SPECIALS[special].items : mate ? 2 : random(state) < (plain && state.day >= PAIR_DAY ? ALONE_TWO_ITEMS : TWO_ITEMS_CHANCE) ? 2 : 1;
  while (order.length < most) {
    const taken = order.map((l) => l.item);
    // 先點另一個吧台的，再點同一個吧台的別樣。
    const fresh = menu.filter((id) => !taken.includes(id) && canSupply(state.pantry, [...owed, ...taken], id));
    const other = fresh.filter((id) => order.every((l) => MENU[l.item].station !== MENU[id].station));
    // 一起來的老朋友，第二份是另一位最愛的
    const theirs = partner && favouriteOf(partner, fresh);
    const choices = theirs ? [theirs] : other.length > 0 ? other : fresh;
    if (choices.length === 0) break;
    order.push({ item: pickDish(state, choices), served: false });
  }
  if (guest) state.visited.push(guest);
  if (partner) state.visited.push(partner);
  const who = guest ? REGULARS[guest] : special ? SPECIALS[special] : local ? LOCALS[local] : null;
  if (partner) events.push({ kind: 'guest', text: `💞 ${who!.name}和${REGULARS[partner].name}一起來了！`, ...DOOR });
  else if (who) events.push({ kind: 'guest', text: `${who.icon} ${who.name}來了！`, ...DOOR });
  // 故事的搭檔剛好也在店裡
  const link = guest && partnerOf(guest);
  if (link && state.customers.some((c) => c.guest === link.partner && c.state !== 'leaving')) events.push({ kind: 'guest', text: `💞 ${REGULARS[guest!].name}看到${REGULARS[link.partner].name}了`, x: DOOR.x + 1.5, y: DOOR.y - 0.6 });
  // 一般客人有時牽著寵物；點咖啡的一般客人有些是會指定豆子的咖啡控。
  // 小貓天狼長大後，跟著小鈴他們一起來。
  const pet = partner && duo!.story === 'stars' ? ('sirius' as const) : awake && plain && !mate && random(state) < GUEST_PET_CHANCE ? pick(state, VISITING_PET_IDS) : undefined;
  const fan = awake && plain && order.some((l) => isCoffee(l.item)) && random(state) < FAN_CHANCE ? pick(state, random(state) < 0.5 ? state.beans : BEAN_IDS) : undefined;
  // 有露台、天氣又好，有些人想坐外面。
  const outside = state.shop.terrace && niceOutside(state.day) && random(state) < TERRACE_WISH;
  // 熟客永遠喜歡同一種位子；一般客人有些會挑，想坐露台的就不挑別的。
  const known = guest ?? special ?? local;
  const taste = outside ? undefined : known ? TASTES[known] : random(state) < TASTE_CHANCE ? pick(state, TASTE_IDS) : undefined;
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
    ...(guest && { guest }),
    ...(special && { special }),
    ...(local && { local }),
    ...(mate && { mate }),
    ...(outside && { outside: true as const }),
    ...(taste && { taste }),
    ...(pet && { pet }),
    ...(fan && { bean: fan }),
  });
}

/** 還有幾樣餐點做得出來；一樣都沒有的話，客人就不會上門 */
export const dishesLeft = (state: GameState): number => {
  const owed = owedItems(state);
  return menuFor(state).filter((id) => canSupply(state.pantry, owed, id)).length;
};

/** 已經答應客人、但還沒做出來的餐點（做好放在檯面或拿在手上的不算，材料已經扣了） */
function owedItems(state: GameState): ItemId[] {
  const done = [...Object.values(state.stations).flat().flatMap((slot) => (slot ? [slot.item] : [])), ...state.players.flatMap((p) => p.hands)];
  const owed: ItemId[] = [];
  for (const c of state.customers) {
    if (c.state === 'leaving' || c.state === 'eating' || c.state === 'shopping') continue;
    for (const line of c.order) {
      if (line.served) continue;
      const at = done.indexOf(line.item);
      if (at >= 0) done.splice(at, 1);
      else owed.push(line.item);
    }
  }
  return owed;
}

/** 打烊時機器裡的東西：沒焦的直接收進庫存，還在做的當作做完。 */
function settleMachines(state: GameState, events: GameEvent[]): void {
  for (const id of MACHINE_IDS) {
    const job = state.machines[id];
    if (!job) continue;
    job.left = 0;
    collectJob(state, id, { x: 0, y: 0 }, events);
  }
}

/** 打烊後的店要換掉之前（例如買了家具），先把機器裡的東西收好。 */
export function settleKitchen(state: GameState): void {
  settleMachines(state, []);
}

/** 時間到就打烊：正在吃的客人會付錢，還沒拿到餐的客人直接離開，不算流失。 */
function closeShop(state: GameState, events: GameEvent[]): void {
  for (const customer of state.customers) if (customer.state === 'eating') pay(state, customer, events);
  if (state.cake) {
    payCake(state, state.cake, events);
    state.cake.stage = 'gone';
  }
  if (state.party && !state.party.finished) state.reviews.push({ stars: 2, reason: 'partyMiss', look: 0 });
  settleMachines(state, events);
  state.customers = [];
  state.dirty.fill(false);
  for (const slots of Object.values(state.stations)) slots.fill(null);
  state.flights = [];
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
  // 外送單和派對還缺的也算。
  if (state.order) add(state.order.item, state.order.count - state.order.done);
  if (state.party && !state.party.finished) for (const l of state.party.lines) add(l.item, l.count - l.done);
  for (const slots of Object.values(state.stations)) for (const slot of slots) if (slot) add(slot.item, -1);
  for (const { item } of state.flights) add(item, -1);
  for (const p of state.players) {
    for (const item of p.hands) add(item, -1);
    for (const task of p.tasks) if (task.kind === 'make') add(task.item, -1);
  }
  return missing;
}
