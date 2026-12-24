// 店的品牌：店名、屋頂上的招牌、杯子上的圖案和品牌色。招牌和杯子的模型在 scene/brand.ts。
// 每款招牌和杯子圖案的外形都不一樣，不是只換顏色。
import { FREE_WARES, type WareId } from './ware.ts';

export const SIGNS = {
  wood: { name: '木頭長匾', icon: '🪵', about: '兩根柱子撐起的長木板，老店的感覺', price: 0 },
  round: { name: '圓形掛牌', icon: '🍩', about: '鐵架上吊著一面圓牌，會輕輕晃', price: 600 },
  cloud: { name: '雲朵招牌', icon: '☁️', about: '蓬蓬的白雲，字寫在雲上', price: 900 },
  ribbon: { name: '緞帶旗', icon: '🎀', about: '兩端摺起來的長緞帶，掛在兩根旗竿上', price: 1200 },
  neon: { name: '霓虹燈', icon: '💡', about: '晚上會發光的燈管字，外框是一圈燈泡', price: 1500 },
  crown: { name: '皇冠招牌', icon: '👑', about: '頂上有皇冠和三顆寶石的華麗招牌', price: 2000 },
} as const;

export type SignId = keyof typeof SIGNS;
export const SIGN_IDS = Object.keys(SIGNS) as SignId[];

export const CUPS = {
  plain: { name: '素面', icon: '⚪', price: 0 },
  heart: { name: '愛心', icon: '💗', price: 0 },
  star: { name: '星星', icon: '⭐', price: 300 },
  paw: { name: '貓掌', icon: '🐾', price: 400 },
  leaf: { name: '葉子', icon: '🍃', price: 300 },
  flower: { name: '小花', icon: '🌼', price: 400 },
  bean: { name: '咖啡豆', icon: '🫘', price: 500 },
} as const;

export type CupId = keyof typeof CUPS;
export const CUP_IDS = Object.keys(CUPS) as CupId[];

/** 品牌色：招牌的底色和杯子上的圖案 */
export const BRAND_COLORS = ['#ff4f86', '#ff7a2f', '#ffbf1f', '#22b573', '#2f9cf0', '#7b5cff', '#7a4a2a'] as const;
export const BRAND_COLOR_NAMES = ['莓果粉', '橘子橙', '向日葵', '薄荷綠', '天空藍', '葡萄紫', '咖啡棕'] as const;

export interface Brand {
  name: string;
  sign: SignId;
  cup: CupId;
  /** BRAND_COLORS 的編號 */
  color: number;
  /** 餐具組；沒寫就是白瓷圓盤 */
  ware?: WareId;
}

export const NAME_LENGTH = 8;
export const DEFAULT_BRAND: Brand = { name: '小小咖啡館', sign: 'wood', cup: 'plain', color: 0 };
export const FREE_SIGNS: SignId[] = SIGN_IDS.filter((id) => SIGNS[id].price === 0);
export const FREE_CUPS: CupId[] = CUP_IDS.filter((id) => CUPS[id].price === 0);

/** 整理店名：去掉頭尾空白，最多幾個字；空的就用預設 */
export function cleanName(name: unknown): string {
  const text = typeof name === 'string' ? [...name.trim().replace(/\s+/g, ' ')].slice(0, NAME_LENGTH).join('') : '';
  return text || DEFAULT_BRAND.name;
}

export function checkBrand(saved: unknown, signs: readonly SignId[], cups: readonly CupId[], wares: readonly WareId[] = FREE_WARES): Brand {
  const brand = saved as Partial<Brand> | null | undefined;
  return {
    name: cleanName(brand?.name),
    sign: brand?.sign && signs.includes(brand.sign) ? brand.sign : DEFAULT_BRAND.sign,
    cup: brand?.cup && cups.includes(brand.cup) ? brand.cup : DEFAULT_BRAND.cup,
    color: Number.isInteger(brand?.color) && brand!.color! >= 0 && brand!.color! < BRAND_COLORS.length ? brand!.color! : DEFAULT_BRAND.color,
    ...(brand?.ware && wares.includes(brand.ware) && { ware: brand.ware }),
  };
}

/** 跟預設不一樣，代表玩家有用心經營品牌（拍照發文加分） */
export const isCustom = (brand: Brand): boolean => brand.name !== DEFAULT_BRAND.name || brand.sign !== DEFAULT_BRAND.sign || brand.cup !== DEFAULT_BRAND.cup;
