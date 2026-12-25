// 客人欣賞店裡的布置：轉頭看、指給別人看、拿手機拍照，剛買的東西最吸引人。只影響畫面。
import { KINDS, isBase } from '../furniture.ts';
import { boxOf, type Item, type Layout, type Point } from '../layout.ts';

/** 今天第一次亮相的東西：昨晚買的家具，和有沒有換場景 */
export interface Fresh {
  kinds: Item['kind'][];
  decor: boolean;
}

export type Way = 'look' | 'point' | 'snap';

/** 吸引人的東西 */
interface Charm extends Point {
  /** 看哪個高度 */
  height: number;
  top: number;
  icon: string;
  name: string;
  fresh: boolean;
  /** 多吸引人 */
  pull: number;
}

export interface Admire {
  at: Charm;
  way: Way;
  from: number;
  until: number;
}

const PULL: Partial<Record<string, number>> = { big: 3, toy: 1.6, wall: 1.3, lamp: 1, petcare: 1.2, plant: 0.7, shelf: 0.8, seat: 0, dining: 0 };
/** 多近才看得清楚；大型擺設和剛買的遠一點也會注意到 */
const [CLOSE, FAR] = [3.4, 5.2];

const known = new WeakMap<object, { key: string; list: Charm[] }>();
/** 店裡有哪些值得看的；坐的和鋪在地上的，只有剛買的時候才會特別看 */
function charmsOf(layout: Layout, fresh: Fresh): Charm[] {
  const key = fresh.kinds.join();
  const before = known.get(layout.items);
  if (before?.key === key) return before.list;
  const list = layout.items.flatMap((item): Charm[] => {
    if (item.away) return [];
    const { sale, height, lift = 0, name, icon, flat } = KINDS[item.kind];
    const isNew = fresh.kinds.includes(item.kind);
    const pull = isNew ? 9 : isBase(item.kind) ? 0.5 : flat ? 0 : (PULL[sale?.category ?? ''] ?? 0.6);
    if (pull === 0) return [];
    const [x1, y1, x2, y2] = boxOf(item);
    return [{ x: (x1 + x2) / 2, y: (y1 + y2) / 2, height: lift + height * 0.6, top: lift + height, icon, name, fresh: isNew, pull }];
  });
  known.set(layout.items, { key, list });
  return list;
}

/** 從 from 這裡、面向 angle 的人，挑一件來欣賞；身後的看不到 */
export function pickCharm(layout: Layout, fresh: Fresh, from: Point, angle: number): Charm | null {
  const seen = charmsOf(layout, fresh).flatMap((charm) => {
    const far = Math.hypot(charm.x - from.x, charm.y - from.y);
    if (far < 0.7 || far > (charm.pull >= 3 ? FAR : CLOSE) || Math.abs(turnTo(from, angle, charm)) > 1.95) return [];
    return [{ charm, weight: charm.pull / (1 + far * 0.35) }];
  });
  let roll = Math.random() * seen.reduce((sum, { weight }) => sum + weight, 0);
  for (const { charm, weight } of seen) if ((roll -= weight) <= 0) return charm;
  return null;
}

/** 要轉多少才會面向 at：正的是往自己的左邊 */
export function turnTo(from: Point, angle: number, at: Point): number {
  const turn = Math.atan2(at.x - from.x, at.y - from.y) - angle;
  return Math.atan2(Math.sin(turn), Math.cos(turn));
}

export function pickWay({ fresh, pull }: Charm): Way {
  const roll = Math.random();
  if (fresh || pull >= 3) return roll < 0.45 ? 'snap' : roll < 0.85 ? 'point' : 'look';
  return roll < 0.16 ? 'snap' : roll < 0.45 ? 'point' : 'look';
}
/** 看、指、拍各要幾秒 */
export const WAY_SECONDS: Record<Way, number> = { look: 2.6, point: 2.4, snap: 3 };

/** 看到新東西時說的話 */
const LINES = ['這是新的吧？好可愛！', '換了新的耶！', '這個在哪裡買的呀？', '好會挑！', '看到這個就想拍照', '店長眼光真好'];
export const freshLine = ({ name }: Charm): string => (Math.random() < 0.4 ? `哇，新的「${name}」！` : LINES[Math.floor(Math.random() * LINES.length)]!);
const DECOR_LINES = ['哇，整間店都不一樣了！', '像走進另一個世界！', '換裝潢了！好漂亮', '我是不是走錯店了？好美！'];
export const decorLine = (id: number): string => DECOR_LINES[id % DECOR_LINES.length]!;
