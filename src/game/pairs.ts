// 結伴來的客人：兩個人坐同一桌、一起點餐聊天。規則上還是一位客人（一個點單泡泡、兩份餐點），
// 同伴只在畫面上出現，跟著走、坐在對面的椅子（見 scene/mates.ts）。
export interface PairType {
  name: string;
  icon: string;
  /** 聊天時頭上冒的小圖示 */
  chat: string[];
  /** 評論上的稱呼 */
  who: string;
  reviews: string[];
}

export const PAIRS = {
  couple: { name: '情侶', icon: '💞', chat: ['💞', '🌹', '😚', '💕'], who: '來約會的情侶', reviews: ['約會選這裡就對了，氣氛好好', '兩個人分著吃，甜度加倍', '第一次約會緊張到手抖，還好有好喝的飲料', '他把最後一口留給我了', '一年後的今天還要再來'] },
  family: { name: '親子', icon: '🧸', chat: ['🎈', '😆', '🍭', '❓'], who: '帶小孩來的家長', reviews: ['小孩坐得好乖，還說明天要再來', '餐點可愛，孩子整份吃光光', '小孩問可不可以在這裡辦生日', '難得可以坐下來好好喝一杯', '店員對小朋友好有耐心'] },
  school: { name: '同學', icon: '🎒', chat: ['😂', '📚', '🤳', '🎮'], who: '下課的同學', reviews: ['和同學聊到忘記寫作業，哈哈', '兩個人剛好一人一份，完美', '考試前來這裡，下次考好了再來', '放學的固定行程，少一天都不行', '說好了，畢業以後也要約在這裡'] },
  /** 故事走完的兩位熟客，以後都一起來 */
  story: { name: '老朋友', icon: '💞', chat: ['💞', '☕', '😊', '✨'], who: '一起來的老朋友', reviews: ['每次約見面，第一個想到的就是這裡', '這個位子對我們兩個人來說很特別', '聊起以前的事，咖啡都涼了', '還好有這家店，讓我們常常見面'] },
  twins: { name: '雙胞胎', icon: '👯', chat: ['✨', '👀', '🎵', '😝'], who: '一對雙胞胎', reviews: ['我們連點的餐都一樣！', '店長居然分得出我們誰是誰', '我們猜拳決定誰吃最後一口，結果一直平手', '兩個人說同一句話，店員笑了好久'] },
} satisfies Record<string, PairType>;

export type PairId = keyof typeof PAIRS;
/** 一般客人會出現的組合 */
export const PAIR_IDS = (Object.keys(PAIRS) as PairId[]).filter((id) => id !== 'story');

/** 從第幾天開始有人結伴來 */
export const PAIR_DAY = 2;
/** 一般客人裡有多少是兩個人一起來；放學時段同學特別多 */
export const PAIR_CHANCE = 0.24;
/** 有伴聊天，等得比較久 */
export const PAIR_PATIENCE = 1.15;
/** 有一對之後，一個人來還點兩份的就少一點，整體的份數和以前差不多 */
export const ALONE_TWO_ITEMS = 0.16;
