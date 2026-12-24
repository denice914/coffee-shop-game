// 店外露台：每個場景的露台叫什麼、有什麼特色，以及天氣好時客人的反應。外形在 scene/terrace.ts。
import { dayInfo } from './calendar.ts';
import type { DecorId } from './decors.ts';

export const TERRACE_INFO: Record<DecorId, { name: string; about: string }> = {
  city: { name: '巴黎街邊座', about: '扇形石磚、藤編椅和紅白陽傘' },
  seaside: { name: '衝浪木棧台', about: '漂流木地板、帆布椅和茅草傘' },
  sweets: { name: '鬆餅甜點台', about: '鬆餅地板、餅乾桌和杯子蛋糕傘' },
  stars: { name: '觀星甲板', about: '星座甲板、月亮搖椅和飛碟傘' },
  forest: { name: '苔蘚小林地', about: '圓木踏板、葉子長椅和大香菇傘' },
  tea: { name: '庭園緣側', about: '枯山水、紅毯床几和野點傘' },
  sky: { name: '雲上浮台', about: '彩虹走道、雲朵沙發和熱氣球傘' },
  garden: { name: '玫瑰磚院', about: '紅磚地、藤蔓鐵椅和大雛菊傘' },
  winter: { name: '雪地營火區', about: '雪地木棧道、雪橇椅和毛線帽傘' },
  magic: { name: '魔法陣石台', about: '魔法陣、高背王座和巫師帽傘' },
};

/** 天氣好時，幾成客人想坐外面 */
export const TERRACE_WISH = 0.4;
/** 坐到想要的露台座位：小費多一點、也比較不急。露台是半自助：自己點餐、餐點飛過來、吃完自己收（見 sim.ts） */
export const TERRACE_TIP = 1.15;
export const TERRACE_PATIENCE = 1.1;

/** 今天適不適合坐外面（下雨和下雪不適合，露台的座位最後才會有人坐） */
export const niceOutside = (day: number): boolean => !['rain', 'snow'].includes(dayInfo(day).weather);
