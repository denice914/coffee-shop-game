// 營業中的突發小事件：一天最多一件，處理得好有獎勵；沒處理也會自己過去，不會扣錢。

interface IncidentInfo {
  icon: string;
  name: string;
  /** 開始、處理好、自己過去時說的話 */
  start: string[];
  fixed: string[];
  gone: string;
  /** 浮在旁邊的標籤，和標籤離地多高 */
  marker: string;
  height: number;
  /** spot 停在一個地方、walk 在店裡走來走去（後面是速度）、auto 不用處理 */
  kind: 'spot' | 'walk' | 'auto';
  speed?: number;
  /** 持續幾秒、處理要幾秒、處理好的獎勵 */
  seconds: number;
  fix: number;
  reward: number;
  /** 還在的時候，等餐客人的耐心乘上多少 */
  patience: number;
}

export const INCIDENTS = {
  blackout: {
    icon: '⚡', name: '停電', marker: '⚡修電箱', height: 2.2, kind: 'spot', seconds: 25, fix: 1.2, reward: 70, patience: 1,
    start: ['⚡ 停電了！機器停下來，快去後面修電箱'], fixed: ['💡 電來了！'], gone: '💡 電自己恢復了',
  },
  spill: {
    icon: '💦', name: '客人打翻飲料', marker: '🧽擦地', height: 0.2, kind: 'spot', seconds: 45, fix: 1.4, reward: 50, patience: 0.8,
    start: ['💦 有人打翻飲料了！地板濕濕的', '💦 匡啷！杯子倒了，地板濕了一片'], fixed: ['🧽 擦乾淨了！客人謝謝你', '🧽 地板亮晶晶！'], gone: '地板自己乾了',
  },
  stray: {
    icon: '🐈', name: '野貓溜進來', marker: '🐾摸摸', height: 1, kind: 'walk', speed: 0.9, seconds: 40, fix: 1.2, reward: 95, patience: 1.25,
    start: ['🐈 有隻小野貓溜進店裡了！'], fixed: ['🍀 小野貓被摸得好開心，帶來了好運'], gone: '🐈 小野貓自己走掉了',
  },
  balloon: {
    icon: '🎈', name: '氣球飛走了', marker: '🎈抓住氣球', height: 2.5, kind: 'spot', seconds: 40, fix: 0.9, reward: 60, patience: 1,
    start: ['🎈 小朋友的氣球飛走了！幫忙抓一下', '🎈 啊！氣球鬆手了，卡在上面'], fixed: ['🎈 抓到了！小朋友笑得好開心', '🎈 氣球還給小朋友了'], gone: '🎈 氣球飛到天上去了',
  },
  bird: {
    icon: '🐦', name: '小鳥飛進來', marker: '🐦帶牠出去', height: 1.75, kind: 'walk', speed: 1.5, seconds: 40, fix: 1, reward: 75, patience: 1.2,
    start: ['🐦 一隻小鳥飛進店裡，好像迷路了', '🐦 啾啾！有小鳥來參觀了'], fixed: ['🐦 小鳥唱了一首歌，飛出去了', '🐦 小鳥停在你手上，然後飛走了'], gone: '🐦 小鳥自己找到門口了',
  },
  leak: {
    icon: '💧', name: '天花板滴水', marker: '🪣放水桶', height: 0.25, kind: 'spot', seconds: 45, fix: 1.1, reward: 60, patience: 1,
    start: ['💧 滴答滴答……天花板在滴水', '💧 咦，水是從哪裡滴下來的？'], fixed: ['🪣 水桶放好了，滴答聲還滿好聽的', '🪣 接住了！地板沒有濕'], gone: '💧 水自己不滴了',
  },
  menus: {
    icon: '🍃', name: '菜單被風吹散', marker: '📄撿起來', height: 0.25, kind: 'spot', seconds: 45, fix: 1.2, reward: 55, patience: 1,
    start: ['🍃 一陣風把菜單吹得滿地都是！', '🍃 呼——菜單飛起來了'], fixed: ['📄 菜單都撿回來了', '📄 一張都沒少！'], gone: '📄 客人幫忙撿起來了',
  },
  bulb: {
    icon: '💡', name: '壁燈一閃一閃', marker: '💡換燈泡', height: 2.35, kind: 'spot', seconds: 45, fix: 1.3, reward: 60, patience: 1,
    start: ['💡 牆上的燈一閃一閃的，該換燈泡了'], fixed: ['💡 換好了，比以前還亮！'], gone: '💡 燈泡自己好了',
  },
  ducks: {
    icon: '🦆', name: '鴨子一家路過', marker: '🌾餵一餵', height: 0.85, kind: 'walk', speed: 0.7, seconds: 45, fix: 1.1, reward: 85, patience: 1.25,
    start: ['🦆 呱呱！鴨媽媽帶著小鴨走進來了', '🦆 有一家子鴨子來逛咖啡店'], fixed: ['🦆 小鴨吃得好飽，排隊跟你說謝謝', '🍀 鴨媽媽留下一根幸運羽毛'], gone: '🦆 鴨子一家逛完回家了',
  },
  camera: {
    icon: '🎥', name: '電視台來採訪', marker: '🎤接受採訪', height: 1.75, kind: 'walk', speed: 0.8, seconds: 50, fix: 1.6, reward: 80, patience: 1.1,
    start: ['🎥 電視台來拍美食節目了！', '🎥 記者走進來：「請問老闆在嗎？」'], fixed: ['🎤 採訪完成！明天會有更多人認識這家店', '🎤 「這家店，五顆星推薦！」'], gone: '🎥 電視台拍完畫面就走了',
  },
  parcel: {
    icon: '📦', name: '試用品送到了', marker: '📦拆開看看', height: 1, kind: 'spot', seconds: 60, fix: 1.1, reward: 30, patience: 1,
    start: ['📦 食材行送來一箱試用品！', '📦 叮咚！有一個大包裹'], fixed: ['📦 哇，是一箱新鮮食材！'], gone: '📦 送貨員先把包裹帶回去了',
  },
  rainbow: {
    icon: '🌈', name: '彩虹出現了', marker: '', height: 0, kind: 'auto', seconds: 60, fix: 0, reward: 0, patience: 1.4,
    start: ['🌈 外面出現彩虹了！大家都看得好開心', '🌈 快看外面！是一道好大的彩虹'], fixed: [], gone: '',
  },
  crowd: { icon: '🌂', name: '一群人進來', marker: '', height: 0, kind: 'auto', seconds: 0, fix: 0, reward: 0, patience: 1, start: [], fixed: [], gone: '' },
} satisfies Record<string, IncidentInfo>;

export type IncidentId = keyof typeof INCIDENTS;
export const INCIDENT_IDS = Object.keys(INCIDENTS) as IncidentId[];
export const incidentInfo = (id: IncidentId): IncidentInfo => INCIDENTS[id];

export interface Incident {
  id: IncidentId;
  /** 剩幾秒時開始 */
  at: number;
  started: boolean;
  /** 開始後還會持續幾秒 */
  left: number;
  /** 發生的位置（會走動的會變） */
  x: number;
  y: number;
  /** 會走動的要走去的地方 */
  goal: { x: number; y: number } | null;
  solved: boolean;
  over: boolean;
  /** 處理好拿到的金幣 */
  reward: number;
}

/** 第幾天開始有事件、每天發生的機會 */
export const INCIDENT_FROM = 3;
export const INCIDENT_CHANCE = 0.7;

/** 這一天輪到哪一件：13 天裡每一種都會輪到一次，不會老是同一件 */
export function incidentOn(day: number, weather: string): IncidentId {
  const count = INCIDENT_IDS.length;
  const id = INCIDENT_IDS[(day * 5 + Math.floor(day / count) * 3) % count]!;
  // 下雪天看不到彩虹
  return id === 'rainbow' && weather === 'snow' ? 'ducks' : id;
}

/** 修電箱很快（幾秒內）才有獎金 */
export const QUICK_FIX = 8;
/** 電視台採訪完，多幾個追蹤 */
export const CAMERA_FANS = 40;
/** 試用品是哪幾種原料、每種幾份 */
export const PARCEL_KINDS = 3;
export const PARCEL_COUNT = 4;
/** 一群人進來：幾位、每位隔幾秒 */
export const CROWD_SIZE = 4;
export const CROWD_GAP = 1.3;
export const crowdText = (rain: boolean): string => (rain ? '🌧️ 突然下大雨，一群人進來躲雨！' : '🚌 一團觀光客到了！');
