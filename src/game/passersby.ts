// 路過的客人穿什麼：看第幾天和客人編號決定，雙人時兩支手機會看到一樣的打扮。
// 每天挑幾套衣服、幾張臉、幾款髮型當「今天街上流行的」，客人從裡面搭，模型才能先做好、開店時不會卡。
// 熟客和特別客人有自己固定的造型（guests.ts），這裡不用他們的招牌服裝，才不會認錯。
import { dayInfo, dayRandom, type FestivalId, type Season } from './calendar.ts';
import type { PairId } from './pairs.ts';
import {
  AVATARS, COLOR_IDS, NEW_FACES, NEW_FACE_IDS, OUTFITS, OUTFIT_IDS, WIGS, WIG_IDS, isNewFace, isWig,
  type AccessoryId, type AvatarName, type BuildId, type ColorId, type FaceId, type HairId, type Look, type OutfitId, type SkinId, type WigId,
} from './outfits.ts';

/** 一天準備幾套；越多越花時間和記憶體 */
export const DAY_STYLES = 10;

export interface Style {
  body: OutfitId;
  /** 沒寫就是原色 */
  color?: ColorId;
}

const BOYS: readonly string[] = ['boy', 'fumiriya', ...WIG_IDS.filter((id) => 'boy' in WIGS[id]), ...NEW_FACE_IDS.filter((id) => 'boy' in NEW_FACES[id])];
export const isBoy = (name: FaceId | HairId): boolean => BOYS.includes(name);

/** 誰都能穿的，和裙裝；寫越多次越常出現 */
const ANYONE: OutfitId[] = ['farmer', 'farmer', 'baseball', 'baseball', 'deckhand', 'deckhand', 'ninja', 'pirate', 'bee', 'penguin', 'knight', 'pajama', 'kitty', 'pineapple', 'alien'];
const DRESSES: OutfitId[] = ['maid', 'qipao', 'qipao', 'hanbok', 'hanbok', 'ballet', 'fairy', 'mermaid', 'bat'];
/** 當季的衣服；冬天滿街都是羽絨衣 */
const IN_SEASON: Record<Season, OutfitId[]> = { spring: ['fairy', 'farmer'], summer: ['baseball', 'mermaid'], autumn: ['pumpkin', 'puffer'], winter: ['puffer', 'puffer', 'santa'] };
/** 節日大家會特別打扮 */
const PARTY: Record<FestivalId, OutfitId[]> = {
  sakura: ['hanbok', 'qipao', 'fairy', 'ballet', 'bee', 'farmer', 'ninja', 'penguin', 'kitty', 'deckhand'],
  fireworks: ['qipao', 'hanbok', 'mermaid', 'pirate', 'baseball', 'ninja', 'farmer', 'bee', 'deckhand', 'pineapple'],
  halloween: ['pumpkin', 'bat', 'ninja', 'pirate', 'knight', 'penguin', 'fairy', 'bee', 'alien', 'kitty'],
  christmas: ['santa', 'puffer', 'santa', 'penguin', 'ballet', 'knight', 'puffer', 'maid', 'pajama', 'kitty'],
  lantern: ['qipao', 'hanbok', 'ninja', 'fairy', 'kitty', 'qipao', 'bee', 'ballet', 'farmer', 'pumpkin'],
  dragonboat: ['deckhand', 'pineapple', 'baseball', 'farmer', 'mermaid', 'deckhand', 'qipao', 'ninja', 'pirate', 'penguin'],
  moon: ['hanbok', 'qipao', 'kitty', 'farmer', 'pajama', 'fairy', 'puffer', 'ninja', 'bat', 'maid'],
  newyear: ['puffer', 'ballet', 'bat', 'alien', 'puffer', 'maid', 'knight', 'penguin', 'qipao', 'pirate'],
};
/** 這幾個節日還會戴應景的帽子 */
const PARTY_HAT: Partial<Record<FestivalId, AccessoryId>> = { lantern: 'lanternHat', dragonboat: 'zongziHat', moon: 'pomeloHat', newyear: 'countdownHat' };
/** 顏色就是特色的衣服，不換色 */
const KEEP_COLOR: readonly OutfitId[] = ['bee', 'penguin', 'pumpkin', 'santa', 'knight', 'pineapple', 'alien'];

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
  { id: 'flowers', season: ['spring', 'summer'] },
  { id: 'melonHat', season: ['summer'] },
  { id: 'parrot', season: ['summer'] },
  { id: 'shellCrown', season: ['summer'] },
  { id: 'lionMane', season: ['autumn'] },
  { id: 'nightcap', season: ['winter'] },
  { id: 'bandana' },
  { id: 'bunnyEars' },
  { id: 'moonBand' },
  { id: 'curlers' },
  { id: 'ufo' },
];
const GLASSES: AccessoryId[] = ['roundGlasses', 'roundGlasses', 'sunglasses', 'starGlasses', 'heartGlasses', 'orangeGlasses', 'monocle', 'goggles', 'eyePatch'];
const BACKS: AccessoryId[] = ['backpack', 'backpack', 'balloons', 'foxTail', 'turtleShell', 'rocketPack', 'catTail', 'butterfly', 'grapes', 'pillow', 'broom'];

/** 髮色：大多是自然的顏色，偶爾有人染得很亮；沒抽到就是那款髮型原本的顏色 */
const NATURAL: readonly ColorId[] = ['black', 'black', 'brown', 'brown', 'gold', 'silver', 'red'];
const BRIGHT: readonly ColorId[] = ['pink', 'purple', 'blue', 'mint', 'green', 'orange', 'white'];
/** 膚色；undefined 是原本的 */
const TONES: readonly (SkinId | undefined)[] = [undefined, undefined, undefined, 'snow', 'peach', 'peach', 'wheat', 'wheat', 'caramel', 'cocoa'];
const SHAPES: readonly (BuildId | undefined)[] = [undefined, undefined, 'tall', 'tall', 'petite', 'petite', 'round', 'round', 'strong'];

/** 照當天的籤排順序，拿前面幾個 */
const draw = <T>(list: readonly T[], day: number, salt: number, count: number): T[] =>
  list.map((id, i) => ({ id, at: dayRandom(day, salt + i) })).sort((a, b) => a.at - b.at).slice(0, count).map(({ id }) => id);

/** 今天會遇到的臉：自製的和現成的各一些；taken 是店裡的人在用的 */
export function facesOf(day: number, taken: readonly FaceId[]): FaceId[] {
  const free = <T extends FaceId>(list: readonly T[]) => list.filter((id) => !taken.includes(id));
  const [fresh, old] = [draw(free(NEW_FACE_IDS), day, 1200, 5), draw(free(AVATARS), day, 1230, 4)];
  return draw([...fresh, ...old], day, 1260, 9);
}

/** 今天會遇到的自製髮型：女生四款，男生三款 */
export function wigsOf(day: number, boy: boolean): WigId[] {
  return boy ? draw(WIG_IDS.filter((id) => 'boy' in WIGS[id] || 'any' in WIGS[id]), day, 1300, 3) : draw(WIG_IDS.filter((id) => !('boy' in WIGS[id])), day, 1320, 4);
}

/** 穿這件衣服的人今天是什麼身材：同一件衣服同一天只做一種，每天不一樣 */
export function buildOf(day: number, body: Look['body']): BuildId | undefined {
  const at = [...AVATARS, ...OUTFIT_IDS].indexOf(body as never);
  return SHAPES[Math.floor(dayRandom(day, 1400 + at) * SHAPES.length)];
}

/** 把身材換成今天穿這件衣服的樣子 */
export function shaped(look: Look, day: number): Look {
  const { build: _, ...rest } = look;
  const build = look.costume ? undefined : buildOf(day, look.body);
  return build ? { ...rest, build } : rest;
}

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
    const body = festival ? PARTY[festival][i]! : pick(i < 2 ? IN_SEASON[season] : i % 2 ? DRESSES : ANYONE, i, styles);
    const recolor = !KEEP_COLOR.includes(body) && roll(40 + i) < 0.6;
    styles.push({ body, ...(recolor && { color: COLOR_IDS[Math.floor(roll(60 + i) * COLOR_IDS.length)]! }) });
  }
  return styles;
}

/** face 是今天的其中一張臉；models 是已經下載好的人物（頭髮和平常的衣服從裡面挑）。 */
export function passerby(day: number, id: number, face: FaceId, models: readonly AvatarName[]): Look {
  const { season, festival, weather } = dayInfo(day);
  const roll = (salt: number) => dayRandom(day * 1000 + id, 700 + salt);
  const pick = <T>(list: readonly T[], salt: number): T => list[Math.floor(roll(salt) * list.length)]!;
  const boy = isBoy(face);
  const own: AvatarName = isNewFace(face) ? (boy ? 'boy' : 'vivi') : face;
  const alike = models.filter((name) => isBoy(name) === boy);
  // 六成留自製的髮型，有些還染了頭髮
  const hair: HairId = roll(13) < 0.6 ? pick(wigsOf(day, boy), 14) : pick(alike.length > 0 ? alike : [own], 1);
  const dye = isWig(hair) && roll(15) < 0.6 ? pick(roll(16) < 0.75 ? NATURAL : BRIGHT, 17) : undefined;
  const skin = pick(TONES, 18);
  const head = { face, hair, ...(dye && { hairColor: dye }), ...(skin && { skin }) };
  const hats = HATS.filter((h) => !h.season || h.season.includes(season));
  const extras = (look: Look, glasses: number, back: number): Look => {
    if (roll(8) < glasses) look.glasses = weather === 'hot' && roll(9) < 0.7 ? 'sunglasses' : pick(GLASSES, 10);
    if (roll(11) < back) look.back = pick(BACKS, 12);
    const special = festival && PARTY_HAT[festival];
    if (special && roll(20) < 0.38) look.hat = special;
    return shaped(look, day);
  };

  const styles = stylesOf(day).filter(({ body }) => !boy || !DRESSES.includes(body));
  if (styles.length > 0 && roll(2) < (festival ? 0.78 : boy ? 0.68 : 0.55)) {
    const { body, color } = pick(styles, 3);
    // 多半戴套裝的帽子；有人混搭別的，有人不戴、露出髮型
    const hat = roll(4) < 0.5 ? OUTFITS[body].hat : roll(4) < 0.68 ? pick(hats, 7).id : undefined;
    return extras({ ...head, body, ...(color && { bodyColor: color }), ...(hat && { hat }) }, weather === 'hot' ? 0.3 : 0.16, 0.12);
  }

  const look: Look = { ...head, body: pick(alike.length > 0 ? alike : [own], 5) };
  if (roll(6) < 0.42) look.hat = pick(hats, 7).id;
  return extras(look, weather === 'hot' ? 0.4 : 0.24, 0.2);
}

// ---------- 結伴來的 ----------

/** 同學都穿同一款制服，每天一個顏色 */
export const schoolStyle = (day: number): Style => ({ body: 'sailor', color: COLOR_IDS[Math.floor(dayRandom(day, 480) * COLOR_IDS.length)]! });
/** 情侶戴一樣的帽子；小孩戴可愛動物帽；雙胞胎綁一樣的蝴蝶結 */
const COUPLE_HATS: AccessoryId[] = ['catEars', 'bunnyEars', 'topHat', 'cloudHat', 'antlers', 'flowers'];
const KID_HATS: AccessoryId[] = ['duckHat', 'beeHat', 'dinoHat', 'sprout', 'pumpkinHat', 'penguinHat', 'partyHat'];
const KID_SIZE = 0.7;

/** 兩個人的打扮：first 是本來那位的樣子，face 是同伴的臉 */
export function pairLooks(kind: PairId, day: number, id: number, first: Look, face: FaceId, models: readonly AvatarName[]): { lead: Look; mate: Look; size: number } {
  const roll = (salt: number) => dayRandom(day * 1000 + id, 860 + salt);
  const pick = <T>(list: readonly T[], salt: number): T => list[Math.floor(roll(salt) * list.length)]!;
  const other = passerby(day, id + 7000, face, models);
  switch (kind) {
    case 'couple': {
      const hat = pick(COUPLE_HATS, 1);
      return { lead: { ...first, hat }, mate: { ...other, hat }, size: 1 };
    }
    case 'family':
      // 一家人膚色一樣
      return { lead: first, mate: { ...other, skin: first.skin, hat: pick(KID_HATS, 2), glasses: undefined, back: undefined }, size: KID_SIZE };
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
