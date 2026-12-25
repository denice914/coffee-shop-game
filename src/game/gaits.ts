// 走路和站著的樣子：每個年紀都有好幾種。只影響畫面，走多快由規則決定，大家都一樣。
import type { FolkId } from './folks.ts';
import type { GuestId, SpecialId } from './guests.ts';
import type { LocalId } from './locals.ts';
import type { PairId } from './pairs.ts';

/** 手怎麼放 */
export type Hold = 'swing' | 'high' | 'jog' | 'wings' | 'pocket' | 'strap' | 'behind' | 'waist' | 'lumbar' | 'clasp' | 'bag' | 'hang';

export interface Gait {
  name: string;
  /** 腳步多快、跨多大（1 是平常） */
  cadence: number;
  stride: number;
  /** 上下彈多高；左右搖多少；肩膀扭多少 */
  bob: number;
  roll: number;
  twist: number;
  /** 往前傾多少；頭跟著點多少 */
  lean: number;
  nod: number;
  /** 膝蓋抬多高 */
  knee: number;
  /** 腳尖往外（正）或往內（負） */
  toe: number;
  /** 蹦跳著走：每一步都跳起來 */
  skip?: boolean;
  /** 一拐一拐：右腳跨得小 */
  limp?: boolean;
  walk: readonly [left: Hold, right: Hold];
  /** 站著等的時候：手怎麼放、身體怎麼動 */
  rest: { arms: readonly [left: Hold, right: Hold]; move: 'still' | 'rock' | 'hip' | 'tap' | 'twist'; lean?: number };
}

const plain = { cadence: 1, stride: 1, bob: 0.05, roll: 0.03, twist: 0, lean: 0, nod: 0, knee: 0.7, toe: 0 };

export const GAITS = {
  // 小孩
  skip: { ...plain, name: '蹦蹦跳跳', cadence: 0.92, stride: 1.05, bob: 0.17, roll: 0.05, twist: 0.12, nod: 0.05, knee: 1.25, skip: true, walk: ['high', 'high'], rest: { arms: ['behind', 'behind'], move: 'twist' } },
  plane: { ...plain, name: '張開手臂當飛機', cadence: 1.2, stride: 0.72, bob: 0.03, roll: 0.17, lean: 0.12, knee: 0.8, walk: ['wings', 'wings'], rest: { arms: ['hang', 'hang'], move: 'rock' } },
  march: { ...plain, name: '抬高膝蓋踏步', cadence: 0.86, stride: 1.12, bob: 0.07, roll: 0.02, lean: -0.05, nod: 0.03, knee: 1.75, walk: ['high', 'high'], rest: { arms: ['waist', 'waist'], move: 'tap' } },
  // 年輕人
  bounce: { ...plain, name: '抓著背包帶輕快地走', cadence: 1.08, stride: 0.95, bob: 0.1, roll: 0.045, twist: 0.06, nod: 0.07, knee: 0.9, walk: ['strap', 'strap'], rest: { arms: ['strap', 'strap'], move: 'rock' } },
  slouch: { ...plain, name: '手插口袋慢慢晃', cadence: 0.84, stride: 0.86, bob: 0.025, roll: 0.075, twist: 0.05, lean: 0.1, knee: 0.45, toe: 0.12, walk: ['pocket', 'pocket'], rest: { arms: ['pocket', 'pocket'], move: 'hip', lean: 0.06 } },
  jog: { ...plain, name: '小跑步', cadence: 1.22, stride: 0.98, bob: 0.12, roll: 0.03, twist: 0.1, lean: 0.12, knee: 1.3, walk: ['jog', 'jog'], rest: { arms: ['hang', 'waist'], move: 'tap' } },
  // 大人
  steady: { ...plain, name: '自然擺手', walk: ['swing', 'swing'], rest: { arms: ['hang', 'hang'], move: 'still' } },
  grace: { ...plain, name: '優雅小步', cadence: 1.16, stride: 0.66, bob: 0.02, roll: 0.05, twist: 0.09, lean: -0.05, knee: 0.42, toe: -0.12, walk: ['bag', 'swing'], rest: { arms: ['clasp', 'clasp'], move: 'hip' } },
  brisk: { ...plain, name: '邁大步趕路', cadence: 0.94, stride: 1.28, bob: 0.065, roll: 0.025, twist: 0.13, lean: 0.14, knee: 0.85, walk: ['high', 'high'], rest: { arms: ['hang', 'waist'], move: 'tap' } },
  swagger: { ...plain, name: '挺著肚子外八走', cadence: 0.84, stride: 0.9, bob: 0.035, roll: 0.11, twist: 0.08, lean: -0.11, knee: 0.55, toe: 0.38, walk: ['swing', 'swing'], rest: { arms: ['waist', 'waist'], move: 'hip', lean: -0.06 } },
  // 長輩
  shuffle: { ...plain, name: '小碎步', cadence: 1.42, stride: 0.36, bob: 0.012, roll: 0.035, lean: 0.07, nod: 0.03, knee: 0.3, walk: ['clasp', 'clasp'], rest: { arms: ['clasp', 'clasp'], move: 'still', lean: 0.04 } },
  stroll: { ...plain, name: '雙手揹後面踱步', cadence: 0.74, stride: 0.76, bob: 0.02, roll: 0.085, lean: 0.06, nod: 0.05, knee: 0.4, toe: 0.24, walk: ['behind', 'behind'], rest: { arms: ['behind', 'behind'], move: 'rock' } },
  limp: { ...plain, name: '扶著腰一步一步走', cadence: 0.82, stride: 0.74, bob: 0.03, roll: 0.1, lean: 0.1, nod: 0.06, knee: 0.45, limp: true, walk: ['lumbar', 'swing'], rest: { arms: ['lumbar', 'hang'], move: 'still', lean: 0.05 } },
} satisfies Record<string, Gait>;

export type GaitId = keyof typeof GAITS;
export type Age = 'child' | 'teen' | 'adult' | 'elder';
export const AGES: Record<Age, readonly GaitId[]> = {
  child: ['skip', 'plane', 'march'],
  teen: ['bounce', 'slouch', 'jog'],
  adult: ['steady', 'grace', 'brisk'],
  elder: ['shuffle', 'stroll', 'limp'],
};

/** 有名字的人固定一種走法，看多了一眼就認得出來 */
const GUESTS: Partial<Record<GuestId | SpecialId | LocalId, GaitId>> = {
  office: 'brisk', artist: 'bounce', runner: 'jog', writer: 'grace', catLover: 'skip', blogger: 'bounce', astronomer: 'stroll', idol: 'grace',
  critic: 'stroll', rush: 'brisk', bigEater: 'swagger', tourist: 'bounce', influencer: 'grace',
  jazz: 'slouch', postman: 'brisk', diver: 'march', surfer: 'slouch', gingerbread: 'skip', cottonCandy: 'grace', alien: 'plane', moonRabbit: 'skip',
  treeSpirit: 'stroll', gnome: 'march', samurai: 'swagger', fox: 'grace', roseKnight: 'brisk', dragonling: 'plane', snowman: 'plane', reindeer: 'bounce', sunflower: 'grace', snail: 'shuffle', balloonist: 'steady', thunder: 'skip',
};
const FOLKS: Record<FolkId, readonly GaitId[]> = {
  grandpa: ['shuffle', 'stroll', 'limp'],
  grandma: ['shuffle', 'stroll', 'limp'],
  pupil: ['skip', 'plane', 'march'],
  lanky: ['bounce', 'slouch'],
  uncle: ['swagger'],
  mom: ['steady', 'grace'],
  coach: ['swagger', 'brisk'],
  dad: ['steady', 'brisk'],
};

const choose = (list: readonly GaitId[], seed: number): GaitId => list[Math.abs(Math.floor(seed)) % list.length]!;

interface Who {
  id: number;
  guest?: GuestId | undefined;
  special?: SpecialId | undefined;
  local?: LocalId | undefined;
  mate?: PairId | undefined;
}

/** 這位客人（和同伴）怎麼走路；seed 每天不一樣，folk 是特別的體型 */
export function gaitsOf({ id, guest, special, local, mate }: Who, seed: number, folk: string | undefined): { lead: GaitId; mate: GaitId } {
  const roll = seed * 7 + id;
  const named = guest ?? special ?? local;
  const type = folk && Object.hasOwn(FOLKS, folk) ? FOLKS[folk as FolkId] : null;
  // 一般客人年輕人和大人各半
  const own = type ? choose(type, roll) : ((named && GUESTS[named]) ?? choose(roll % 2 ? AGES.adult : AGES.teen, roll / 2));
  switch (mate) {
    case 'family':
      return { lead: type ? own : choose(AGES.adult, roll), mate: choose(AGES.child, roll) };
    case 'school':
      return { lead: choose(AGES.teen, roll), mate: choose(AGES.teen, roll + 1) };
    case 'twins': {
      // 雙胞胎連走路都一樣
      const both = choose([...AGES.teen, 'skip', 'march'], roll);
      return { lead: both, mate: both };
    }
    case 'couple':
      return { lead: own, mate: choose([...AGES.adult, ...AGES.teen], roll + 3) };
    default:
      return { lead: own, mate: 'steady' };
  }
}
