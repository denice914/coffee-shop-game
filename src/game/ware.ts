// 餐具組：盤子、杯子、杯墊一整組換。只換外形，價格和速度不變。模型在 scene/ware.ts。
export interface Ware {
  name: string;
  icon: string;
  about: string;
  price: number;
}

export const WARES = {
  classic: { name: '白瓷圓盤', icon: '🍽️', about: '開店時就有的圓盤子和圓杯子', price: 0 },
  wood: { name: '樹幹木器', icon: '🪵', about: '連樹皮一起切的木片盤，樹枝當杯子把手', price: 500 },
  petal: { name: '花朵餐具', icon: '🌸', about: '八片花瓣的盤子、鬱金香杯，墊著一片荷葉', price: 700 },
  cat: { name: '貓咪餐具', icon: '🐱', about: '貓臉盤、尾巴把手的耳朵杯和肉球杯墊', price: 900 },
  leaf: { name: '竹林餐具', icon: '🎋', about: '芭蕉葉盤、竹筒杯和竹編方墊', price: 700 },
  camp: { name: '露營餐具', icon: '🏕️', about: '有分格的方餐盤、鋼杯和格子野餐布', price: 800 },
  brick: { name: '積木餐具', icon: '🧱', about: '凸點積木盤、方方的杯子和拼圖杯墊', price: 800 },
  shell: { name: '貝殼餐具', icon: '🐚', about: '扇貝盤、海螺杯，杯墊是一隻海星', price: 1000 },
  star: { name: '星月餐具', icon: '🌙', about: '星星盤、彎月把手的杯子和月球杯墊', price: 1100 },
  cloud: { name: '雲朵餐具', icon: '🌈', about: '雲朵盤、彩虹把手的杯子和太陽杯墊', price: 1100 },
  pumpkin: { name: '南瓜餐具', icon: '🎃', about: '南瓜盤、藤蔓把手的南瓜杯和楓葉杯墊', price: 1000 },
  snow: { name: '雪花餐具', icon: '❄️', about: '六角雪花盤、冰屋杯和一隻毛線手套', price: 1200 },
  royal: { name: '皇家金邊', icon: '👑', about: '高腳波浪金盤、有底座的茶杯和蕾絲墊', price: 1800 },
} satisfies Record<string, Ware>;

export type WareId = keyof typeof WARES;
export const WARE_IDS = Object.keys(WARES) as WareId[];
export const FREE_WARES: WareId[] = WARE_IDS.filter((id) => WARES[id].price === 0);
