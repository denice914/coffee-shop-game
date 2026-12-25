// 客人的小願望：坐著等餐時頭上冒出想法泡泡，照著做客人會很開心、多給小費。沒做到也不會生氣。

interface WishInfo {
  icon: string;
  /** 客人怎麼開口，輪流說 */
  say: string[];
  how: string;
  /** 怎麼完成：點那一桌、追加的餐點送到、玩家具、放音樂、做表情動作、收髒桌子 */
  by: 'table' | 'order' | 'play' | 'music' | 'cheer' | 'clean';
}

const TAP = '點一下那桌，就會拿過去';

export const WISHES = {
  water: { icon: '💧', say: ['可以給我一杯水嗎？', '有點口渴，想先喝口水'], how: TAP, by: 'table' },
  blanket: { icon: '🧣', say: ['有點涼，有毯子可以借嗎？', '冷氣好強，想蓋一下腳'], how: TAP, by: 'table' },
  book: { icon: '📖', say: ['有沒有書可以翻一下？', '想邊等邊看故事書'], how: TAP, by: 'table' },
  crayon: { icon: '🖍️', say: ['可以借蠟筆畫畫嗎？', '我想把你的店畫下來！'], how: TAP, by: 'table' },
  napkin: { icon: '🧻', say: ['可以給我幾張紙巾嗎？', '啊，沾到手了，有紙巾嗎？'], how: TAP, by: 'table' },
  photo: { icon: '📸', say: ['可以幫我拍張照嗎？', '這個角落好美，幫我拍一張！'], how: TAP, by: 'table' },
  wifi: { icon: '📶', say: ['請問無線網路的密碼是什麼？', '可以連你們的網路嗎？'], how: TAP, by: 'table' },
  advice: { icon: '📜', say: ['你最推薦哪一道？', '下次來該點什麼好呢？'], how: TAP, by: 'table' },
  candle: { icon: '🕯️', say: ['可以點一根小蠟燭嗎？', '想要多一點浪漫的氣氛'], how: TAP, by: 'table' },
  charger: { icon: '🔌', say: ['手機快沒電了，可以借充電嗎？', '有沒有充電線可以借？'], how: TAP, by: 'table' },
  sugar: { icon: '🍬', say: ['可以多給我一點糖嗎？', '我想要再甜一點點'], how: TAP, by: 'table' },
  flower: { icon: '🌼', say: ['桌上如果有朵花就好了', '可以幫我插一朵小花嗎？'], how: TAP, by: 'table' },
  sweet: { icon: '🍰', say: ['好想再吃點甜的…', '隔壁桌的甜點看起來好好吃'], how: '客人追加了一份甜點，送過去就好', by: 'order' },
  drink: { icon: '🥤', say: ['可以再來一杯嗎？', '好像還想喝點什麼'], how: '客人追加了一杯飲料，送過去就好', by: 'order' },
  play: { icon: '🎈', say: ['那個會動的家具好有趣，動給我看！', '店員可以表演一下嗎？'], how: '去玩一下店裡會動的家具', by: 'play' },
  music: { icon: '🎵', say: ['好想聽一首歌喔', '那台會放音樂嗎？'], how: '去玩一下鋼琴、點唱機或音樂盒', by: 'music' },
  cheer: { icon: '👋', say: ['店員看這邊！揮揮手～', '好想看店員跳支舞'], how: '按一個表情動作給客人看', by: 'cheer' },
  clean: { icon: '🧹', say: ['旁邊的桌子好亂喔', '隔壁桌可以收一下嗎？'], how: '把髒桌子都收乾淨', by: 'clean' },
} satisfies Record<string, WishInfo>;

export type WishId = keyof typeof WISHES;
export const WISH_IDS = Object.keys(WISHES) as WishId[];
/** 點一下那桌就能完成的，隨時都做得到 */
export const EASY_WISHES = WISH_IDS.filter((id) => WISHES[id].by === 'table');

export interface Wish {
  id: WishId;
  /** 還要幾秒才冒出來；冒出來後還能等幾秒 */
  delay: number;
  left: number;
  /** 冒出來了沒、做到了沒 */
  shown: boolean;
  done: boolean;
}

/** 等餐的客人有多少會許願、冒出來前等幾秒、願望會掛多久 */
export const WISH_CHANCE = 0.35;
export const WISH_DELAY = [3, 9] as const;
export const WISH_SECONDS = 20;
/** 做到了：多給售價的幾成小費、耐心恢復多少 */
export const WISH_TIP = 0.25;
export const WISH_PATIENCE = 0.3;
/** 送過去要幾秒 */
export const WISH_WORK = 0.4;
