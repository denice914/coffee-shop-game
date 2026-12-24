// 旅行商人：每週第三天來店外擺攤，打烊後可以買。賣的是平常家具商店沒有的家具和配件。
// 沒買到的會照順序再輪回來，買過的就換別的。外形在 scene/merchant.ts、scene/trader-goods.ts、scene/trader-wear.ts。
import { SEASON_DAYS } from './calendar.ts';
import { TRADER_KINDS, type TraderKind } from './furniture.ts';
import { TRADER_WEAR_IDS, type AccessoryId } from './outfits.ts';

const FIRST = 3;
/** 一次帶幾件家具、幾件配件 */
const BRING = { kinds: 4, wear: 2 };

export const isTraderDay = (day: number): boolean => day >= FIRST && day % SEASON_DAYS === FIRST;

/** 這一趟帶來的東西；day 是來擺攤的那一天 */
export interface Stall {
  day: number;
  kinds: TraderKind[];
  wear: AccessoryId[];
}

/** 出場順序：每一趟都有大有小、有貴有便宜 */
const KIND_ORDER: readonly TraderKind[] = [
  'luckyCat', 'mosaicLamps', 'elephantSeat', 'clogPlanter',
  'matryoshka', 'peacockRug', 'carnivalMasks', 'pyramidBed',
  'travelBalloon', 'baobab', 'snowGlobe', 'parasolDining',
  'moai', 'cuckooClock', 'genieLamp', 'yurtBed',
  'sphinxCat', 'puppetTheatre',
];
const WEAR_ORDER: readonly AccessoryId[] = ['fez', 'featherMask', 'bedroll', 'lanternHat', 'snorkel', 'featherHat', 'paperUmbrella', 'zongziHat', 'countdownHat', 'pomeloHat'];

/** 從第 from 個開始繞一圈，拿前 count 個還沒有的 */
function rotate<T>(list: readonly T[], from: number, count: number, owned: (id: T) => boolean): T[] {
  return list.map((_, i) => list[(from + i) % list.length]!).filter((id) => !owned(id)).slice(0, count);
}

export function stallOn(day: number, hasKind: (kind: TraderKind) => boolean, hasWear: (id: AccessoryId) => boolean): Stall {
  const visit = Math.floor((day - FIRST) / SEASON_DAYS);
  return {
    day,
    kinds: rotate(KIND_ORDER, visit * BRING.kinds, BRING.kinds, hasKind),
    wear: rotate(WEAR_ORDER, visit * BRING.wear, BRING.wear, hasWear),
  };
}

export function checkStall(saved: unknown): Stall | null {
  const stall = saved as Partial<Stall> | null | undefined;
  if (!stall || !Number.isInteger(stall.day) || !isTraderDay(stall.day!) || !Array.isArray(stall.kinds) || !Array.isArray(stall.wear)) return null;
  return { day: stall.day!, kinds: TRADER_KINDS.filter((id) => stall.kinds!.includes(id)), wear: TRADER_WEAR_IDS.filter((id) => stall.wear!.includes(id)) };
}

/** 商人看到人會說的話 */
export const GREETINGS = ['哈囉！剛從沙漠那頭回來，帶了好東西', '這些寶貝，別的地方可買不到喔', '慢慢看，沒帶走的下次還會再來', '一路走了好遠，聞到咖啡香就停下來了'];
