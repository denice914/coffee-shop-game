// 熟客和特別客人。熟客有名字、固定的樣子和最愛的餐點，常來就會變熟，送禮物、說出自己的小故事。
// 特別客人偶爾才來：評論家、趕時間的上班族、大胃王和觀光客，各有不同的規則。
import type { ItemId } from './menu.ts';
import type { Look } from './outfits.ts';

export interface Regular {
  name: string;
  icon: string;
  /** 一句話介紹 */
  about: string;
  look: Look;
  /** 最愛的餐點，照順序找今天菜單上有的 */
  likes: ItemId[];
  /** 第幾天開始會來 */
  from: number;
  /** 好感到 1、3、5 顆心時說的話 */
  story: [string, string, string];
}

export const REGULARS = {
  office: {
    name: '林小姐',
    icon: '💼',
    about: '每天上班前來買一杯，咖啡一定要快',
    look: { face: 'shino', hair: 'shibu', hairColor: 'red', body: 'darkness', glasses: 'roundGlasses' },
    likes: ['americano', 'latte'],
    from: 2,
    story: ['「這裡的美式剛好提神，不會太苦。」', '「今天被老闆稱讚了！一定是你的咖啡帶來好運。」', '「我把這家店推薦給整個部門了，以後大家一起來。」'],
  },
  artist: {
    name: '小光',
    icon: '🎨',
    about: '美術系學生，總是邊喝邊畫素描',
    look: { face: 'shibu', hair: 'boy', body: 'boy', hat: 'headphones', back: 'backpack' },
    likes: ['bubbleTea', 'cookie'],
    from: 3,
    story: ['「你家的珍奶顏色好漂亮，我想畫下來。」', '「我的畢業作品要畫這家店，可以嗎？」', '「畫展得獎了！第一個想告訴的就是你。」'],
  },
  runner: {
    name: '阿凱',
    icon: '🏃',
    about: '晨跑完一定來補充水分',
    look: { face: 'fumiriya', hair: 'shibu', body: 'sailor', glasses: 'sunglasses' },
    likes: ['lemonade', 'fruitTea', 'croissant'],
    from: 4,
    story: ['「跑完來一杯，整個人都醒了！」', '「下個月要跑全馬，幫我加油喔。」', '「完賽了！獎牌借你掛在店裡一天。」'],
  },
  writer: {
    name: '雪莉',
    icon: '✒️',
    about: '坐在窗邊寫小說，一坐就是一下午',
    look: { face: 'darkness', hair: 'shino', body: 'kimono', hat: 'ribbon' },
    likes: ['latte', 'cappuccino', 'pudding'],
    from: 5,
    story: ['「這裡很安靜，靈感一直冒出來。」', '「小說裡的咖啡店，就是照這裡寫的。」', '「新書出版了，後記裡有寫到你喔。」'],
  },
  catLover: {
    name: '小鈴',
    icon: '🐱',
    about: '超愛貓狗，每次來都先找寵物',
    look: { face: 'neko', hair: 'neko', body: 'duck', hat: 'catEars' },
    likes: ['pudding', 'matcha', 'cupcake'],
    from: 6,
    story: ['「店裡有毛孩嗎？我好想摸摸。」', '「我家的貓也最喜歡窩在暖暖的地方。」', '「這裡是我心中全世界最療癒的地方。」'],
  },
  blogger: {
    name: '布丁',
    icon: '📸',
    about: '甜點部落客，每道都要先拍照',
    look: { face: 'victoria', hair: 'victoria', body: 'berry', glasses: 'heartGlasses' },
    likes: ['cake', 'berryShake', 'cupcake'],
    from: 8,
    story: ['「這個擺盤太可愛了，先拍再吃！」', '「我寫的介紹文被好多人分享了。」', '「讀者都說是看了我的文章才來的，謝謝你！」'],
  },
  astronomer: {
    name: '星博士',
    icon: '🔭',
    about: '天文學家，觀星前來喝杯熱摩卡',
    look: { face: 'vita', hair: 'vita', body: 'wizard', hat: 'witchHat' },
    likes: ['mocha', 'macchiato', 'pie'],
    from: 10,
    story: ['「今晚有流星雨，先來一杯暖暖身。」', '「我發現了一顆小行星，想用這家店的名字命名。」', '「宇宙這麼大，還是這裡的摩卡最好喝。」'],
  },
  idol: {
    name: '小葵',
    icon: '🎤',
    about: '偶像練習生，練完舞來吃點甜的',
    look: { face: 'vivi', hair: 'victoria', body: 'princess', back: 'angelWings' },
    likes: ['berryShake', 'waffle', 'pancake'],
    from: 12,
    story: ['「噓，不要說我偷吃甜點喔！」', '「下週就要出道了，好緊張……」', '「演唱會的應援餐想跟你們訂，可以嗎？」'],
  },
} satisfies Record<string, Regular>;

export type GuestId = keyof typeof REGULARS;
export const GUEST_IDS = Object.keys(REGULARS) as GuestId[];

/** 好感累積到這些分數時多一顆心（最多 5 顆） */
export const HEART_POINTS = [3, 8, 15, 25, 40];
export const heartsOf = (points: number): number => HEART_POINTS.filter((need) => points >= need).length;
/** 每多一顆心，熟客送的禮物（金幣） */
export const heartGift = (heart: number): number => heart * 100;
/** 開心離開加幾分；吃到最愛再多加 */
export const VISIT_POINTS = 1;
export const FAVOURITE_POINTS = 1;
/** 熟客比較有耐心 */
export const REGULAR_PATIENCE = 1.3;
/** 每位客人是熟客的機會；一天最多來幾位熟客 */
export const REGULAR_CHANCE = 0.16;
export const MOST_REGULARS = 3;

export const regularsOn = (day: number): GuestId[] => GUEST_IDS.filter((id) => REGULARS[id].from <= day);

export function favouriteOf(id: GuestId, menu: readonly ItemId[]): ItemId | undefined {
  return REGULARS[id].likes.find((item) => menu.includes(item));
}

// ---------- 特別客人 ----------

export interface Special {
  name: string;
  icon: string;
  about: string;
  /** 耐心、售價和小費的倍數 */
  patience: number;
  price: number;
  tip: number;
  /** 點幾份 */
  items: number;
  /** 吃多久的倍數 */
  eat: number;
  /** 開心離開時多給的獎金 */
  bonus: number;
  /** 頭上戴的、身上穿的，一眼就認得出來 */
  look: Pick<Look, 'body' | 'hat' | 'glasses' | 'back'>;
  from: number;
}

export const SPECIALS = {
  critic: { name: '美食評論家', icon: '📝', about: '很挑剔，但滿意的話會寫好評，送一筆獎金', patience: 0.8, price: 1, tip: 1, items: 2, eat: 1.2, bonus: 240, look: { body: 'detective', hat: 'beret', glasses: 'roundGlasses' }, from: 4 },
  rush: { name: '趕時間的上班族', icon: '⏱️', about: '很沒耐心，但動作快的話小費加倍', patience: 0.55, price: 1, tip: 2, items: 1, eat: 0.5, bonus: 0, look: { body: 'chef', glasses: 'sunglasses' }, from: 3 },
  bigEater: { name: '大胃王', icon: '🍽️', about: '一次點三份，吃比較久', patience: 1.1, price: 1, tip: 1, items: 3, eat: 1.6, bonus: 0, look: { body: 'dino', hat: 'dinoHat' }, from: 5 },
  tourist: { name: '觀光客', icon: '📷', about: '出手大方，付的錢多三成', patience: 1, price: 1.3, tip: 1, items: 2, eat: 1, bonus: 0, look: { body: 'astronaut', hat: 'flowers', back: 'butterfly' }, from: 6 },
  // 網紅要等社群追蹤夠多才會來（from 用不到，由追蹤人數決定）
  influencer: { name: '網紅', icon: '🤳', about: '滿意的話會發文介紹，追蹤的人一口氣變多', patience: 0.9, price: 1, tip: 1.3, items: 2, eat: 1.3, bonus: 0, look: { body: 'lop', hat: 'bunnyEars', back: 'devilWings' }, from: Infinity },
} satisfies Record<string, Special>;

export type SpecialId = keyof typeof SPECIALS;
export const SPECIAL_IDS = Object.keys(SPECIALS) as SpecialId[];
/** 每位客人是特別客人的機會 */
export const SPECIAL_CHANCE = 0.1;
/** 一天最多來幾位特別客人；同一種一天只來一次 */
export const MOST_SPECIALS = 3;
export const specialsOn = (day: number): SpecialId[] => SPECIAL_IDS.filter((id) => SPECIALS[id].from <= day);
