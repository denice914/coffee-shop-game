// 座位的特色：旁邊擺了什麼、在店裡的哪個角落。
// 客人各有喜歡的位子，剛好空著就會去坐：比較有耐心、多給一點小費。沒有也不會不高興。
import { KINDS, isBase } from './furniture.ts';
import type { GuestId, SpecialId } from './guests.ts';
import { COUNTER_Y, DOOR, boxOf, isOutside, type Item, type Layout } from './layout.ts';
import type { LocalId } from './locals.ts';
import type { Box } from './nav.ts';

interface Nook {
  icon: string;
  name: string;
  /** 怎麼布置才會有 */
  how: string;
}

export const NOOKS = {
  music: { icon: '🎵', name: '音樂旁', how: '旁邊擺鋼琴、點唱機或音樂盒' },
  green: { icon: '🌿', name: '花草邊', how: '旁邊擺兩盆植物' },
  lamp: { icon: '💡', name: '暖燈下', how: '旁邊擺一盞燈' },
  pet: { icon: '🐾', name: '毛孩旁', how: '旁邊擺寵物用品' },
  toy: { icon: '🧸', name: '擺飾旁', how: '旁邊擺可愛的擺飾' },
  shelf: { icon: '🧁', name: '櫃架旁', how: '旁邊擺櫃架' },
  art: { icon: '🖼️', name: '掛畫旁', how: '靠左邊的牆，牆上掛東西' },
  big: { icon: '🎡', name: '大擺設前', how: '旁邊擺大型擺設' },
  rug: { icon: '🧶', name: '地毯上', how: '座位底下鋪地毯' },
  bar: { icon: '☕', name: '吧台前', how: '離吧台近一點' },
  street: { icon: '🏙️', name: '街景位', how: '靠店裡的最右邊' },
  quiet: { icon: '🤫', name: '安靜角落', how: '離門口和別桌遠一點' },
  terrace: { icon: '⛱️', name: '露台', how: '蓋一座露台' },
} satisfies Record<string, Nook>;

export type NookId = keyof typeof NOOKS;
export const NOOK_IDS = Object.keys(NOOKS) as NookId[];
/** 客人會挑的特色；想坐露台的另外算（看天氣） */
export const TASTE_IDS = NOOK_IDS.filter((id) => id !== 'terrace');

/** 熟客、特別客人和場景專屬的客人，永遠喜歡同一種位子 */
export const TASTES: Record<GuestId | SpecialId | LocalId, NookId> = {
  office: 'bar', artist: 'art', runner: 'street', writer: 'quiet', catLover: 'pet', blogger: 'shelf', astronomer: 'lamp', idol: 'music',
  critic: 'quiet', rush: 'bar', bigEater: 'shelf', tourist: 'street', influencer: 'big',
  jazz: 'music', postman: 'bar', diver: 'toy', surfer: 'street', gingerbread: 'shelf', cottonCandy: 'rug', alien: 'lamp', moonRabbit: 'rug',
  treeSpirit: 'green', gnome: 'green', samurai: 'art', fox: 'lamp', roseKnight: 'art', dragonling: 'big', snowman: 'street', reindeer: 'lamp',
  sunflower: 'green', snail: 'quiet', balloonist: 'big', thunder: 'music',
};

/** 一般客人有多少會挑位子 */
export const TASTE_CHANCE = 0.55;
/** 坐到喜歡的位子：耐心乘上多少、多給售價的幾成小費 */
export const COZY_PATIENCE = 1.15;
export const COZY_TIP = 0.1;

/** 兩塊範圍隔多遠 */
const apart = (a: Box, b: Box): number => Math.hypot(Math.max(0, a[0] - b[2], b[0] - a[2]), Math.max(0, a[1] - b[3], b[1] - a[3]));
const NEAR = 1.7;

/** 這件家具算哪一種特色 */
function giftOf({ kind }: Item): NookId | null {
  const { play, sale, flat, seat } = KINDS[kind];
  if (seat) return null;
  if (play === 'piano' || play === 'jukebox' || play === 'musicBox') return 'music';
  if (flat) return 'rug';
  if (isBase(kind)) return kind === 'plant' || kind === 'planter' ? 'green' : 'toy';
  switch (sale?.category) {
    case 'plant': return 'green';
    case 'lamp': return 'lamp';
    case 'petcare': return 'pet';
    case 'toy': return 'toy';
    case 'shelf': return 'shelf';
    case 'wall': return 'art';
    case 'big': return 'big';
    default: return null;
  }
}

/** 只看家具和房間大小；布置到一半的草稿也能算 */
export type Plot = Pick<Layout, 'tables' | 'items' | 'width' | 'terrace'>;
const cache = new WeakMap<object, NookId[][]>();

/** 每一張桌子的特色，順序和 layout.tables 一樣 */
export function nooksOf(layout: Plot): NookId[][] {
  const known = cache.get(layout);
  if (known) return known;
  const { tables, items, width } = layout;
  const things = items.filter((i) => !i.away).flatMap((item) => {
    const gift = giftOf(item);
    return gift ? [{ gift, box: boxOf(item) }] : [];
  });
  const boxes = tables.map((t) => boxOf(t));
  const result = tables.map((table, seat): NookId[] => {
    if (isOutside(layout, table)) return ['terrace'];
    const box = boxes[seat]!;
    const found = new Set<NookId>();
    let plants = 0;
    for (const { gift, box: other } of things) {
      const far = apart(box, other);
      if (gift === 'rug') {
        // 地毯真的在座位底下才算
        const [w, d] = [Math.min(box[2], other[2]) - Math.max(box[0], other[0]), Math.min(box[3], other[3]) - Math.max(box[1], other[1])];
        if (w > 0.8 && d > 0.6) found.add('rug');
      } else if (gift === 'green') {
        if (far <= 2.4) plants++;
      } else if (far <= (gift === 'big' || gift === 'art' ? 2.2 : NEAR)) found.add(gift);
    }
    if (plants >= 2) found.add('green');
    if (box[1] < COUNTER_Y + 3) found.add('bar');
    if (box[2] > width - 3.1) found.add('street');
    const alone = boxes.every((other, i) => i === seat || apart(box, other) > 1.35);
    if (alone && Math.hypot(table.x - DOOR.x, table.y - DOOR.y) > 6) found.add('quiet');
    return NOOK_IDS.filter((id) => found.has(id));
  });
  cache.set(layout, result);
  return result;
}

/** 整間店湊出了哪幾種特色 */
export function nookKinds(layout: Plot): NookId[] {
  const all = new Set(nooksOf(layout).flat());
  return NOOK_IDS.filter((id) => all.has(id));
}
