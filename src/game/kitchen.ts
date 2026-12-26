// 廚房：原料、備料、機器和配方。純資料和計算，不碰畫面。
// 原料晚上進貨；機器把原料做成備料（一批好幾份），客人點餐時在吧台用備料組合成餐點。
import { machineX, type Room } from './layout.ts';
import { MENU, menuOf, type ItemId } from './menu.ts';
import { pictureOf } from './pictures.ts';

export const RAWS = {
  beans: { name: '咖啡生豆', icon: pictureOf('raw-beans'), cost: 30 },
  milk: { name: '牛奶', icon: pictureOf('raw-milk'), cost: 6 },
  tea: { name: '茶葉', icon: '🍃', cost: 12 },
  matcha: { name: '抹茶粉', icon: pictureOf('raw-matcha'), cost: 12 },
  fruit: { name: '水果', icon: '🍊', cost: 8 },
  lemon: { name: '檸檬', icon: '🍋', cost: 6 },
  tapioca: { name: '生粉圓', icon: pictureOf('raw-tapioca'), cost: 12 },
  berry: { name: '草莓', icon: '🍓', cost: 8 },
  choco: { name: '巧克力', icon: '🍫', cost: 8 },
  caramel: { name: '焦糖醬', icon: pictureOf('raw-caramel'), cost: 8 },
  flour: { name: '麵粉', icon: pictureOf('raw-flour'), cost: 8 },
  egg: { name: '雞蛋', icon: '🥚', cost: 4 },
  butter: { name: '奶油', icon: '🧈', cost: 8 },
  sugar: { name: '砂糖', icon: pictureOf('raw-sugar'), cost: 3 },
  cream: { name: '鮮奶油', icon: pictureOf('raw-cream'), cost: 8 },
  apple: { name: '蘋果', icon: '🍎', cost: 8 },
  iceCream: { name: '冰淇淋', icon: pictureOf('iceCream'), cost: 12 },
} as const;

export type RawId = keyof typeof RAWS;
export const RAW_IDS = Object.keys(RAWS) as RawId[];

/** 機器做出來的東西；烤好的甜點放進玻璃櫃，點餐時直接裝盤 */
export const PREPS = {
  roasted: { name: '熟豆', icon: pictureOf('roasted') },
  ground: { name: '咖啡粉', icon: pictureOf('ground') },
  blackTea: { name: '紅茶', icon: '🫖' },
  pearls: { name: '珍珠', icon: pictureOf('pearls') },
  dough: { name: '麵團', icon: pictureOf('dough') },
  batter: { name: '麵糊', icon: pictureOf('batter') },
  sponge: { name: '蛋糕體', icon: pictureOf('sponge') },
  cookies: { name: '餅乾', icon: pictureOf('cookie') },
  puddings: { name: '布丁', icon: pictureOf('pudding') },
  donuts: { name: '甜甜圈', icon: pictureOf('donut') },
  croissants: { name: '可頌', icon: pictureOf('croissant') },
  pies: { name: '蘋果派', icon: pictureOf('pie') },
} as const;

export type PrepId = keyof typeof PREPS;
export const PREP_IDS = Object.keys(PREPS) as PrepId[];

export type StuffId = RawId | PrepId;
export type Amounts = Partial<Record<StuffId, number>>;
/** 原料和備料的庫存 */
export type Pantry = Partial<Record<StuffId, number>>;

export const stuffInfo = (id: StuffId): { name: string; icon: string } => (id in RAWS ? RAWS[id as RawId] : PREPS[id as PrepId]);

/** 同一種最多存幾份 */
export const MOST_PANTRY = 99;

export interface Recipe {
  needs: Amounts;
  makes: PrepId;
  count: number;
  /** 秒數 */
  time: number;
}

export interface Machine {
  name: string;
  icon: string;
  /** 會加熱的機器做好後要拿走，放太久會焦 */
  heat: boolean;
  recipes: Recipe[];
}

/** 機器在後牆的順序：左邊是飲品用的，右邊是甜點用的 */
export const MACHINES = {
  roaster: { name: '烘豆機', icon: '🔥', heat: true, recipes: [{ needs: { beans: 1 }, makes: 'roasted', count: 1, time: 8 }] },
  grinder: { name: '磨豆機', icon: '⚙️', heat: false, recipes: [{ needs: { roasted: 1 }, makes: 'ground', count: 6, time: 4 }] },
  kettle: { name: '煮茶壺', icon: '🫖', heat: true, recipes: [{ needs: { tea: 1 }, makes: 'blackTea', count: 4, time: 6 }] },
  pot: { name: '珍珠鍋', icon: '🍲', heat: true, recipes: [{ needs: { tapioca: 1 }, makes: 'pearls', count: 4, time: 8 }] },
  mixer: {
    name: '攪拌機',
    icon: '🥣',
    heat: false,
    recipes: [
      { needs: { flour: 1, egg: 1, butter: 1 }, makes: 'dough', count: 3, time: 5 },
      { needs: { flour: 1, egg: 1, sugar: 1 }, makes: 'batter', count: 3, time: 5 },
    ],
  },
  oven: {
    name: '烤箱',
    icon: '♨️',
    heat: true,
    recipes: [
      { needs: { dough: 1 }, makes: 'cookies', count: 4, time: 8 },
      { needs: { batter: 1 }, makes: 'sponge', count: 4, time: 10 },
      { needs: { dough: 1, butter: 1 }, makes: 'croissants', count: 3, time: 10 },
      { needs: { dough: 1, apple: 1 }, makes: 'pies', count: 3, time: 12 },
    ],
  },
  steamer: { name: '蒸爐', icon: '💨', heat: true, recipes: [{ needs: { milk: 1, egg: 1, sugar: 1 }, makes: 'puddings', count: 4, time: 8 }] },
  fryer: { name: '油炸鍋', icon: '🍳', heat: true, recipes: [{ needs: { dough: 1 }, makes: 'donuts', count: 4, time: 6 }] },
} satisfies Record<string, Machine>;

export type MachineId = keyof typeof MACHINES;
export const MACHINE_IDS = Object.keys(MACHINES) as MachineId[];

export const recipeOf = (machine: MachineId, index: number): Recipe | undefined => (MACHINES[machine].recipes as Recipe[])[index];

/** 每道餐點在吧台組合時要用的東西 */
export const NEEDS: Record<ItemId, Amounts> = {
  americano: { ground: 1 },
  matcha: { matcha: 1, milk: 1 },
  fruitTea: { blackTea: 1, fruit: 1 },
  latte: { ground: 1, milk: 1 },
  bubbleTea: { blackTea: 1, milk: 1, pearls: 1 },
  lemonade: { lemon: 1, sugar: 1 },
  cappuccino: { ground: 1, milk: 1 },
  berryShake: { berry: 1, milk: 1 },
  mocha: { ground: 1, milk: 1, choco: 1 },
  macchiato: { ground: 1, milk: 1, caramel: 1 },
  cookie: { cookies: 1 },
  pudding: { puddings: 1 },
  cake: { sponge: 1, cream: 1, berry: 1 },
  donut: { donuts: 1 },
  croissant: { croissants: 1 },
  cupcake: { sponge: 1, cream: 1 },
  iceCream: { iceCream: 1, berry: 1 },
  pie: { pies: 1 },
  waffle: { batter: 1, butter: 1 },
  pancake: { batter: 1, egg: 1 },
  tiramisu: { ground: 1, sponge: 1, cream: 1 },
  macaron: { egg: 1, sugar: 1, cream: 1 },
  fruitTart: { cookies: 1, cream: 1, fruit: 1 },
  scone: { dough: 1, butter: 1, berry: 1 },
  dorayaki: { batter: 1, cream: 1 },
  canele: { batter: 1, egg: 1, caramel: 1 },
  starMousse: { cream: 1, choco: 1 },
  puffTower: { dough: 1, cream: 1, caramel: 1 },
};

const amountsOf = (needs: Amounts) => Object.entries(needs) as [StuffId, number][];

/** 做這樣東西的配方 */
function recipeFor(stuff: StuffId): { machine: MachineId; recipe: Recipe } | null {
  for (const machine of MACHINE_IDS) for (const recipe of MACHINES[machine].recipes as Recipe[]) if (recipe.makes === stuff) return { machine, recipe };
  return null;
}

/** 這些東西一路往回追，會用到哪些原料、備料和機器 */
function chainOf(needs: Amounts, stuff = new Set<StuffId>(), machines = new Set<MachineId>()): { stuff: Set<StuffId>; machines: Set<MachineId> } {
  for (const [id] of amountsOf(needs)) {
    if (stuff.has(id)) continue;
    stuff.add(id);
    const source = recipeFor(id);
    if (!source) continue;
    machines.add(source.machine);
    chainOf(source.recipe.needs, stuff, machines);
  }
  return { stuff, machines };
}

/** 這一天的菜單會用到的東西（只跟天數有關，算過就記住） */
const usedCache = new Map<number, { stuff: Set<StuffId>; machines: Set<MachineId> }>();
const onCache = new Map<number, { machines: MachineId[]; raws: RawId[] }>();
function usedOn(day: number): { stuff: Set<StuffId>; machines: Set<MachineId> } {
  const known = usedCache.get(day);
  if (known) return known;
  const all = { stuff: new Set<StuffId>(), machines: new Set<MachineId>() };
  for (const item of menuOf(day)) chainOf(NEEDS[item], all.stuff, all.machines);
  usedCache.set(day, all);
  return all;
}

/** 這道點心要用的原料、備料和機器，這一天是不是都有了 */
export function canCook(item: ItemId, day: number): boolean {
  const used = usedOn(day);
  const { stuff, machines } = chainOf(NEEDS[item]);
  return [...stuff].every((id) => used.stuff.has(id)) && [...machines].every((id) => used.machines.has(id));
}

/** 做這道餐點一路上會用到的機器 */
export const machinesFor = (item: ItemId): MachineId[] => [...chainOf(NEEDS[item]).machines];

/** 跟著菜單出現的機器 */
function onDay(day: number): { machines: MachineId[]; raws: RawId[] } {
  let known = onCache.get(day);
  if (!known) {
    const used = usedOn(day);
    known = { machines: MACHINE_IDS.filter((id) => used.machines.has(id)), raws: RAW_IDS.filter((id) => used.stuff.has(id)) };
    onCache.set(day, known);
  }
  return known;
}

export const machinesOn = (day: number): MachineId[] => [...onDay(day).machines];

/** 這台機器現在用得到的配方編號 */
export function recipesOn(machine: MachineId, day: number): number[] {
  const { stuff } = usedOn(day);
  return (MACHINES[machine].recipes as Recipe[]).flatMap((r, i) => (stuff.has(r.makes) ? [i] : []));
}

/** 這一天要進貨的原料 */
export const rawsOn = (day: number): RawId[] => [...onDay(day).raws];

export const have = (pantry: Pantry, id: StuffId): number => pantry[id] ?? 0;

/** 缺哪些東西；都有就是空陣列 */
export const lacking = (pantry: Pantry, needs: Amounts): StuffId[] => amountsOf(needs).filter(([id, n]) => have(pantry, id) < n).map(([id]) => id);

export function take(pantry: Pantry, needs: Amounts): void {
  for (const [id, n] of amountsOf(needs)) pantry[id] = have(pantry, id) - n;
}

export function give(pantry: Pantry, id: StuffId, count: number): void {
  pantry[id] = Math.min(MOST_PANTRY, have(pantry, id) + count);
}

/**
 * 店員整份自動做：缺的備料就從原料一路做上來（直接扣原料、補備料），再扣掉這份要用的。
 * 做不出來就什麼都不動，回傳 false。
 */
export function makeWhole(pantry: Pantry, needs: Amounts): boolean {
  const trial = { ...pantry };
  if (!supply(trial, needs, 0)) return false;
  take(trial, needs);
  Object.assign(pantry, trial);
  return true;
}

function supply(pantry: Pantry, needs: Amounts, depth: number): boolean {
  if (depth > 6) return false;
  for (const [id, n] of amountsOf(needs)) {
    while (have(pantry, id) < n) {
      const source = recipeFor(id);
      if (!source || !supply(pantry, source.recipe.needs, depth + 1)) return false;
      take(pantry, source.recipe.needs);
      pantry[id] = have(pantry, id) + source.recipe.count;
    }
  }
  return true;
}

/** 照現在的庫存，輪流做菜單上的餐點，大概還做得出幾份；數到 most 就不再數 */
export function servingsLeft(pantry: Pantry, menu: ItemId[], most: number): number {
  const trial = { ...pantry };
  let count = 0;
  for (let before = -1; count > before && count < most; ) {
    before = count;
    for (const id of menu) if (count < most && makeWhole(trial, NEEDS[id])) count++;
  }
  return count;
}

/** 照現在的庫存，扣掉已經答應客人的份量後，還做不做得出這道（可以從原料做起） */
export function canSupply(pantry: Pantry, owed: ItemId[], item: ItemId): boolean {
  const trial = { ...pantry };
  for (const id of owed) makeWhole(trial, NEEDS[id]);
  return makeWhole(trial, NEEDS[item]);
}

/** 開店第一天送的原料和備料 */
export const STARTER: Pantry = {
  ground: 8, blackTea: 6, cookies: 6, puddings: 6, sponge: 6,
  beans: 4, milk: 16, matcha: 6, tea: 3, fruit: 8, cream: 7, berry: 8, flour: 4, egg: 8, butter: 4, sugar: 6,
};

/** 進貨畫面建議補到幾份 */
export const WANT: Record<RawId, number> = {
  beans: 6, milk: 22, tea: 4, matcha: 8, fruit: 8, lemon: 8, tapioca: 4, berry: 11, choco: 7, caramel: 7,
  flour: 7, egg: 11, butter: 7, sugar: 8, cream: 8, apple: 4, iceCream: 7,
};

/** 一次進幾份 */
export const PACK = 5;

/** 這道餐點用到的原料成本大約多少（給畫面參考） */
export function costOf(item: ItemId): number {
  let total = 0;
  const add = (needs: Amounts, share: number) => {
    for (const [id, n] of amountsOf(needs)) {
      if (id in RAWS) total += RAWS[id as RawId].cost * n * share;
      else {
        const source = recipeFor(id);
        if (source) add(source.recipe.needs, (n * share) / source.recipe.count);
      }
    }
  };
  add(NEEDS[item], 1);
  return Math.round(total);
}

export const menuName = (item: ItemId): string => `${MENU[item].icon} ${MENU[item].name}`;

/** 機器在後牆的位置（中心 x） */
export const machineAt = (room: Pick<Room, 'width'>, id: MachineId): number => machineX(room, MACHINE_IDS.indexOf(id), MACHINE_IDS.length);

/**
 * 缺這樣東西時，下一步該用哪台機器做什麼：一路往回找，找到現在就能開工的那一步。
 * busy 的機器跳過；都做不了回傳 null。
 */
export function nextStep(pantry: Pantry, stuff: StuffId, day: number, busy: (machine: MachineId) => boolean): { machine: MachineId; recipe: number } | null {
  let want: StuffId | undefined = stuff;
  for (let depth = 0; depth < 5 && want; depth++) {
    const source = recipeFor(want);
    if (!source || !machinesOn(day).includes(source.machine) || busy(source.machine)) return null;
    const recipe = (MACHINES[source.machine].recipes as Recipe[]).indexOf(source.recipe);
    const short = lacking(pantry, source.recipe.needs);
    if (short.length === 0) return { machine: source.machine, recipe };
    want = short[0];
  }
  return null;
}
