// 店面裝潢的目錄：名稱、價格。外觀在 scene/decor-*.ts。裝潢只換樣子，不影響規則。
import type { PlaceId } from './shop.ts';

/** 可以買的裝潢，和同名的家具風格是一套 */
export type StyleDecorId = 'sweets' | 'stars' | 'forest' | 'tea' | 'sky' | 'garden' | 'winter' | 'magic';
/** 每個地點原本的樣子也是一款裝潢 */
export type DecorId = PlaceId | StyleDecorId;

export interface DecorInfo {
  name: string;
  icon: string;
  about: string;
  price: number;
}

export const DECOR_INFO: Record<DecorId, DecorInfo> = {
  city: { name: '城市咖啡廳', icon: '🏙️', about: '磚窯、棋盤格地板、花台方窗', price: 0 },
  seaside: { name: '海邊小屋', icon: '🏖️', about: '木板牆、遮陽窗、衝浪板吧台', price: 0 },
  sweets: { name: '草莓甜點屋', icon: '🍓', about: '餅乾牆、愛心窗、薑餅屋烤爐', price: 1500 },
  stars: { name: '星空月夜', icon: '🌙', about: '星星牆、圓窗、觀星台', price: 2200 },
  forest: { name: '森林樹屋', icon: '🍄', about: '圓木牆、樹葉屋頂、大樹洞', price: 2800 },
  tea: { name: '和風茶屋', icon: '🏯', about: '榻榻米、瓦片屋簷、吊鐘窗、小庭院', price: 3000 },
  sky: { name: '天空雲朵', icon: '☁️', about: '雲朵窗、彩虹門、熱氣球角落', price: 3200 },
  garden: { name: '花園溫室', icon: '🌷', about: '陶磚地、玻璃溫室牆、花朵窗、植物牆', price: 3400 },
  winter: { name: '冬日小屋', icon: '❄️', about: '紅木板牆、積雪屋簷、菱形窗、石頭壁爐', price: 3600 },
  magic: { name: '魔法城堡', icon: '🏰', about: '石磚牆、城垛、尖拱窗、圓塔角落', price: 4000 },
};

export const DECOR_IDS = Object.keys(DECOR_INFO) as DecorId[];
export const STYLE_DECOR_IDS = DECOR_IDS.filter((id): id is StyleDecorId => DECOR_INFO[id].price > 0);

/** 地點買下後，那裡原本的裝潢也能拿到別的地點用。 */
export const ownsDecor = ({ places, decors }: { places: readonly string[]; decors: readonly string[] }, id: DecorId): boolean => places.includes(id) || decors.includes(id);
