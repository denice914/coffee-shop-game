// 店員的工作：打烊後在手帳的「店員」裡指派。每個選擇都只是「先做什麼」，手邊沒事時還是會幫忙別的，不會選錯。
// 外場的規則在 sim.ts 的 planHelper；咖啡師和甜點師在 autoCook 和 counterPrep。
import { MACHINES, MACHINE_IDS, RAWS, have, machinesOn, recipesOn, type MachineId, type Pantry, type PrepId, type Recipe, type StuffId } from './kitchen.ts';
import type { StationId } from './menu.ts';
import type { CrewRole } from './staff.ts';

export const HELPER_DUTIES = {
  auto: { name: '看著辦', icon: '👀', about: '先幫客人點單，有空再收桌' },
  clean: { name: '先收桌', icon: '🧽', about: '客人一走就把桌子擦乾淨，再去點單' },
  serve: { name: '先端餐', icon: '🍽️', about: '把吧台做好的餐點端給客人，有空再點單和收桌' },
  prep: { name: '先備料', icon: '🥣', about: '去後面廚房用機器備料，快用完的先做；有空再點單和收桌' },
} as const;

export const COUNTER_DUTIES = {
  cook: { name: '照單製作', icon: '☕', about: '看訂單自動做餐點' },
  prep: { name: '幫忙備料', icon: '🥣', about: '顧好自己那邊的機器，不讓東西焦掉；餐點留給你親手做' },
} as const;

export type HelperDuty = keyof typeof HELPER_DUTIES;
export type CounterDuty = keyof typeof COUNTER_DUTIES;
export interface Duties {
  helper: HelperDuty;
  drink: CounterDuty;
  dessert: CounterDuty;
}
export const PLAIN_DUTIES: Duties = { helper: 'auto', drink: 'cook', dessert: 'cook' };

export interface DutyInfo {
  name: string;
  icon: string;
  about: string;
}
export const dutiesOf = (role: CrewRole): [string, DutyInfo][] => Object.entries(role === 'helper' ? HELPER_DUTIES : COUNTER_DUTIES);

/** 存檔裡的指派；看不懂的用原本的 */
export function checkDuties(saved: unknown): Duties {
  const s = (saved ?? {}) as Partial<Record<CrewRole, unknown>>;
  const counter = (v: unknown): CounterDuty => (typeof v === 'string' && Object.hasOwn(COUNTER_DUTIES, v) ? (v as CounterDuty) : 'cook');
  return {
    helper: typeof s.helper === 'string' && Object.hasOwn(HELPER_DUTIES, s.helper) ? (s.helper as HelperDuty) : 'auto',
    drink: counter(s.drink),
    dessert: counter(s.dessert),
  };
}

/** 咖啡師和甜點師各自顧哪些機器 */
export const TOOLS: Record<StationId, readonly MachineId[]> = { drink: ['roaster', 'grinder', 'kettle', 'pot'], dessert: ['mixer', 'oven', 'steamer', 'fryer'] };

/** 備料到幾份就先停：中間材料少留一點，直接能用的多備一些 */
const ENOUGH: Partial<Record<PrepId, number>> = { roasted: 2, dough: 4, batter: 4 };
const PLENTY = 8;
/** 原料留幾份給現做的餐點，不要全拿去備料 */
const SPARE = 3;

/** 這幾台機器裡，接下來最該做哪一批；都夠了、機器都在忙或原料不夠就是 null */
export function nextPrep(pantry: Pantry, day: number, busy: (id: MachineId) => boolean, mine: readonly MachineId[] = MACHINE_IDS): { machine: MachineId; recipe: number } | null {
  const on = machinesOn(day);
  const jobs = mine.filter((id) => on.includes(id) && !busy(id)).flatMap((machine) => recipesOn(machine, day).map((recipe) => ({ machine, recipe, info: (MACHINES[machine].recipes as Recipe[])[recipe]! })));
  const ready = jobs.filter(({ info }) => {
    if (have(pantry, info.makes) >= (ENOUGH[info.makes] ?? PLENTY)) return false;
    return (Object.entries(info.needs) as [StuffId, number][]).every(([id, n]) => have(pantry, id) >= n + (id in RAWS && id !== 'beans' && id !== 'tea' && id !== 'tapioca' ? SPARE : 0));
  });
  const left = ({ info }: (typeof ready)[number]) => have(pantry, info.makes) / (ENOUGH[info.makes] ?? PLENTY);
  const best = ready.sort((a, b) => left(a) - left(b))[0];
  return best ? { machine: best.machine, recipe: best.recipe } : null;
}
