// 路過的客人穿什麼：看第幾天和客人編號決定，雙人時兩支手機會看到一樣的打扮。
// 每天挑幾套衣服當「今天街上流行的」，客人從裡面穿，衣服模型才能先做好、開店時不會卡。
// 熟客和特別客人有自己固定的造型（guests.ts），這裡不用他們的招牌服裝，才不會認錯。
import { dayInfo, dayRandom, type Season } from './calendar.ts';
import type { PairId } from './pairs.ts';
import { COLOR_IDS, OUTFITS, type AccessoryId, type AvatarName, type ColorId, type Look, type OutfitId } from './outfits.ts';

/** 一天準備幾套；越多越花時間和記憶體 */
export const DAY_STYLES = 8;

export interface Style {
  body: OutfitId;
  /** 沒寫就是原色 */
  color?: ColorId;
}

const BOYS: readonly AvatarName[] = ['boy', 'fumiriya'];
export const isBoy = (name: AvatarName): boolean => BOYS.includes(name);

/** 誰都能穿的，和裙裝；寫越多次越常出現 */
const ANYONE: OutfitId[] = ['farmer', 'farmer', 'baseball', 'baseball', 'ninja', 'pirate', 'bee', 'penguin', 'knight'];
const DRESSES: OutfitId[] = ['maid', 'qipao', 'qipao', 'hanbok', 'hanbok', 'ballet', 'fairy', 'mermaid', 'bat'];
/** 當季的衣服；冬天滿街都是羽絨衣 */
const IN_SEASON: Record<Season, OutfitId[]> = { spring: ['fairy', 'farmer'], summer: ['baseball', 'mermaid'], autumn: ['pumpkin', 'puffer'], winter: ['puffer', 'puffer', 'santa'] };
/** 節日大家會特別打扮 */
const PARTY: Record<string, OutfitId[]> = {
  sakura: ['hanbok', 'qipao', 'fairy', 'ballet', 'bee', 'farmer', 'ninja', 'penguin'],
  fireworks: ['qipao', 'hanbok', 'mermaid', 'pirate', 'baseball', 'ninja', 'farmer', 'bee'],
  halloween: ['pumpkin', 'bat', 'ninja', 'pirate', 'knight', 'penguin', 'fairy', 'bee'],
  christmas: ['santa', 'puffer', 'santa', 'penguin', 'ballet', 'knight', 'puffer', 'maid'],
};
/** 顏色就是特色的衣服，不換色 */
const KEEP_COLOR: readonly OutfitId[] = ['bee', 'penguin', 'pumpkin', 'santa', 'knight'];

/** 平常衣服搭的小東西：天氣合適才戴 */
const HATS: { id: AccessoryId; season?: Season[] }[] = [
  { id: 'strawHat', season: ['spring', 'summer'] },
  { id: 'ballCap' },
  { id: 'beanie', season: ['autumn', 'winter'] },
  { id: 'beret' },
  { id: 'sprout' },
  { id: 'topHat' },
  { id: 'mushroomHat' },
  { id: 'cloudHat', season: ['spring', 'summer'] },
  { id: 'antlers', season: ['winter'] },
  { id: 'partyHat' },
];
const GLASSES: AccessoryId[] = ['roundGlasses', 'roundGlasses', 'sunglasses', 'starGlasses', 'monocle', 'goggles'];
const BACKS: AccessoryId[] = ['backpack', 'backpack', 'balloons', 'foxTail', 'turtleShell', 'rocketPack'];

/** 今天街上流行的衣服：一半誰都能穿、一半裙裝，加上當季的 */
export function stylesOf(day: number): Style[] {
  const { season, festival } = dayInfo(day);
  const roll = (salt: number) => dayRandom(day, 500 + salt);
  const pick = (list: readonly OutfitId[], salt: number, taken: Style[]): OutfitId => {
    const fresh = list.filter((id) => !taken.some((s) => s.body === id));
    const from = fresh.length > 0 ? fresh : list;
    return from[Math.floor(roll(salt) * from.length)]!;
  };
  const styles: Style[] = [];
  for (let i = 0; i < DAY_STYLES; i++) {
    const body = festival ? PARTY[festival]![i]! : pick(i < 2 ? IN_SEASON[season] : i % 2 ? DRESSES : ANYONE, i, styles);
    const recolor = !KEEP_COLOR.includes(body) && roll(40 + i) < 0.6;
    styles.push({ body, ...(recolor && { color: COLOR_IDS[Math.floor(roll(60 + i) * COLOR_IDS.length)]! }) });
  }
  return styles;
}

/** faces 是店裡的人沒用到的臉；models 是已經下載好的人物（頭髮和平常的衣服從裡面挑）。 */
export function passerby(day: number, id: number, face: AvatarName, models: readonly AvatarName[]): Look {
  const { season, festival, weather } = dayInfo(day);
  const roll = (salt: number) => dayRandom(day * 1000 + id, 700 + salt);
  const pick = <T>(list: readonly T[], salt: number): T => list[Math.floor(roll(salt) * list.length)]!;
  const boy = isBoy(face);
  const alike = models.filter((name) => isBoy(name) === boy);
  const hair = pick(alike.length > 0 ? alike : [face], 1);

  const styles = stylesOf(day).filter(({ body }) => !boy || !DRESSES.includes(body));
  if (styles.length > 0 && roll(2) < (festival ? 0.75 : 0.45)) {
    const { body, color } = pick(styles, 3);
    // 戴套裝的帽子；有時不戴，露出髮型
    return { face, hair, body, ...(color && { bodyColor: color }), ...(roll(4) < 0.7 && { hat: OUTFITS[body].hat }) };
  }

  const look: Look = { face, hair, body: pick(alike.length > 0 ? alike : [face], 5) };
  const hats = HATS.filter((h) => !h.season || h.season.includes(season));
  if (roll(6) < 0.45) look.hat = pick(hats, 7).id;
  if (roll(8) < (weather === 'hot' ? 0.4 : 0.22)) look.glasses = weather === 'hot' && roll(9) < 0.7 ? 'sunglasses' : pick(GLASSES, 10);
  if (roll(11) < 0.16) look.back = pick(BACKS, 12);
  return look;
}

// ---------- 結伴來的 ----------

/** 同學都穿同一款制服，每天一個顏色 */
export const schoolStyle = (day: number): Style => ({ body: 'sailor', color: COLOR_IDS[Math.floor(dayRandom(day, 480) * COLOR_IDS.length)]! });
/** 情侶戴一樣的帽子；小孩戴可愛動物帽；雙胞胎綁一樣的蝴蝶結 */
const COUPLE_HATS: AccessoryId[] = ['catEars', 'bunnyEars', 'topHat', 'cloudHat', 'antlers', 'flowers'];
const KID_HATS: AccessoryId[] = ['duckHat', 'beeHat', 'dinoHat', 'sprout', 'pumpkinHat', 'penguinHat', 'partyHat'];
const KID_SIZE = 0.7;

/** 兩個人的打扮：first 是本來那位的樣子，face 是同伴的臉 */
export function pairLooks(kind: PairId, day: number, id: number, first: Look, face: AvatarName, models: readonly AvatarName[]): { lead: Look; mate: Look; size: number } {
  const roll = (salt: number) => dayRandom(day * 1000 + id, 860 + salt);
  const pick = <T>(list: readonly T[], salt: number): T => list[Math.floor(roll(salt) * list.length)]!;
  const other = passerby(day, id + 7000, face, models);
  switch (kind) {
    case 'couple': {
      const hat = pick(COUPLE_HATS, 1);
      return { lead: { ...first, hat }, mate: { ...other, hat }, size: 1 };
    }
    case 'family':
      return { lead: first, mate: { ...other, hat: pick(KID_HATS, 2), glasses: undefined, back: undefined }, size: KID_SIZE };
    case 'school': {
      const { body, color } = schoolStyle(day);
      const uniform = { body, bodyColor: color, hat: undefined, back: 'backpack' } as const;
      return { lead: { ...first, ...uniform }, mate: { ...other, ...uniform, glasses: roll(3) < 0.5 ? 'roundGlasses' : undefined }, size: 0.94 };
    }
    case 'story':
      return { lead: first, mate: other, size: 1 };
    case 'twins': {
      const same: Look = { ...first, hat: first.hat ?? 'ribbon' };
      return { lead: same, mate: same, size: 1 };
    }
  }
}
