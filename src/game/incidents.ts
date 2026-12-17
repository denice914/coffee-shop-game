// 營業中的突發小事件：一天最多一件，處理得好有獎勵；沒處理也會自己過去。

export const INCIDENTS = {
  blackout: { icon: '⚡', name: '停電', start: '⚡ 停電了！機器停下來，快去後面修電箱', fixed: '💡 電來了！', gone: '💡 電自己恢復了', marker: '⚡修電箱' },
  spill: { icon: '💦', name: '客人打翻飲料', start: '💦 有人打翻飲料了！地板濕濕的', fixed: '🧽 擦乾淨了！客人謝謝你', gone: '地板自己乾了', marker: '🧽擦地' },
  stray: { icon: '🐈', name: '野貓溜進來', start: '🐈 有隻小野貓溜進店裡了！', fixed: '🍀 小野貓被摸得好開心，帶來了好運', gone: '🐈 小野貓自己走掉了', marker: '🐾摸摸' },
  crowd: { icon: '🌂', name: '一群人進來', start: '', fixed: '', gone: '', marker: '' },
} as const;

export type IncidentId = keyof typeof INCIDENTS;

export interface Incident {
  id: IncidentId;
  /** 剩幾秒時開始 */
  at: number;
  started: boolean;
  /** 開始後還會持續幾秒 */
  left: number;
  /** 發生的位置（野貓會走來走去） */
  x: number;
  y: number;
  /** 野貓要走去的地方 */
  goal: { x: number; y: number } | null;
  solved: boolean;
  over: boolean;
  /** 處理好拿到的金幣 */
  reward: number;
}

/** 第幾天開始有事件、每天發生的機會 */
export const INCIDENT_FROM = 3;
export const INCIDENT_CHANCE = 0.6;
/** 各事件持續幾秒；處理要幾秒 */
export const INCIDENT_SECONDS: Record<IncidentId, number> = { blackout: 25, spill: 45, stray: 40, crowd: 0 };
export const FIX_SECONDS: Record<IncidentId, number> = { blackout: 1.2, spill: 1.4, stray: 1.2, crowd: 0 };
/** 修電箱很快（幾秒內）多給、擦地的謝禮、摸野貓的好運 */
export const QUICK_FIX = 8;
export const REWARDS: Record<IncidentId, number> = { blackout: 60, spill: 40, stray: 80, crowd: 0 };
/** 地板濕的時候等餐的客人比較沒耐心；野貓在的時候比較有耐心 */
export const SPILL_PATIENCE = 0.8;
export const STRAY_PATIENCE = 1.25;
/** 一群人進來：幾位、每位隔幾秒 */
export const CROWD_SIZE = 4;
export const CROWD_GAP = 1.3;
export const crowdText = (rain: boolean): string => (rain ? '🌧️ 突然下大雨，一群人進來躲雨！' : '🚌 一團觀光客到了！');
/** 野貓走路的速度 */
export const STRAY_SPEED = 0.9;
