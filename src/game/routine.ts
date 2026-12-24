// 打烊後的例行事一次做完：收菜園、種回一樣的、澆水、食材補到建議量、貨架補滿。
// 錢不夠時照這個順序做到哪算到哪；這裡只算要做什麼、花多少，付錢和存檔在 main.ts。
import { CROPS, harvestOf, isRipe, type Plot } from './garden.ts';
import { GOODS, type GoodsId } from './goods.ts';
import { MOST_PANTRY, RAWS, WANT, have, type Pantry, type RawId } from './kitchen.ts';

export interface Routine {
  cost: number;
  garden: (Plot | null)[];
  pantry: Pantry;
  /** 每種商品補到幾個 */
  goods: Partial<Record<GoodsId, number>>;
  /** 給玩家看的清單 */
  lines: string[];
  /** 錢不夠，有些沒補滿 */
  short: boolean;
}

interface Shop {
  coins: number;
  garden: (Plot | null)[];
  pantry: Pantry;
  /** 今天的菜單用得到的原料 */
  raws: RawId[];
  /** 上架中的商品，和要補到幾個 */
  shelf: { id: GoodsId; count: number }[];
  refill: number;
}

/** 沒有事要做就回傳 null */
export function planRoutine({ coins, garden, pantry: stock, raws, shelf, refill }: Shop): Routine | null {
  const pantry: Pantry = { ...stock };
  const lines: string[] = [];
  let left = coins;
  let short = false;

  // 菜園：熟的收下來、種回一樣的，再全部澆水
  const got = new Map<RawId, number>();
  let planted = 0;
  let wet = 0;
  const plots = garden.map((plot): Plot | null => {
    let now = plot;
    if (now && isRipe(now)) {
      const { gives, seed } = CROPS[now.crop];
      const before = have(pantry, gives);
      pantry[gives] = Math.min(MOST_PANTRY, before + harvestOf(now));
      got.set(gives, (got.get(gives) ?? 0) + pantry[gives]! - before);
      if (seed > left) {
        short = true;
        return null;
      }
      left -= seed;
      planted++;
      now = { crop: now.crop, age: 0, water: 0, watered: false };
    }
    if (!now || now.watered) return now;
    wet++;
    return { ...now, watered: true };
  });
  if (got.size > 0) lines.push(`🧺 收成 ${[...got].map(([id, n]) => `${RAWS[id].name}×${n}`).join('、')}${planted > 0 ? '，種回一樣的' : ''}`);
  if (wet > 0) lines.push(`💧 菜園澆水 ${wet} 格`);

  // 食材補到建議量
  let bought = 0;
  let paid = left;
  for (const id of raws) {
    const lack = Math.max(0, WANT[id] - have(pantry, id));
    const n = Math.min(lack, Math.floor(left / RAWS[id].cost));
    if (n < lack) short = true;
    if (n === 0) continue;
    pantry[id] = have(pantry, id) + n;
    left -= n * RAWS[id].cost;
    bought += n;
  }
  if (bought > 0) lines.push(`🥛 食材進貨 ${bought} 份（🪙 ${paid - left}）`);

  // 貨架上架中的商品補滿
  const goods: Routine['goods'] = {};
  let filled = 0;
  paid = left;
  for (const { id, count } of shelf) {
    const lack = Math.max(0, refill - count);
    const n = Math.min(lack, Math.floor(left / GOODS[id].cost));
    if (n < lack) short = true;
    if (n === 0) continue;
    goods[id] = count + n;
    left -= n * GOODS[id].cost;
    filled += n;
  }
  if (filled > 0) lines.push(`🎁 貨架補貨 ${filled} 個（🪙 ${paid - left}）`);
  return lines.length > 0 ? { cost: coins - left, garden: plots, pantry, goods, lines, short } : null;
}
