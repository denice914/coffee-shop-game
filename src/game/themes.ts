// 變裝日：打烊後挑好主題，隔天客人、店員和玩家都照主題打扮，店裡也掛上主題吊飾。不用花錢，辦完休息兩天。
// 臉和髮型都留著，才認得出誰是誰；熟客和特別客人只換頭上或背後的東西。
import { isBoy } from './passersby.ts';
import { isOutfit, isWig, type AccessoryId, type ColorId, type Look, type OutfitId } from './outfits.ts';

/** 店裡的人各穿一套：我、咖啡師、甜點師、店員、雙人的朋友 */
type Crew = readonly [Partial<Look>, Partial<Look>, Partial<Look>, Partial<Look>, Partial<Look>];

export interface Theme {
  name: string;
  icon: string;
  text: string;
  hats: AccessoryId[];
  glasses: AccessoryId[];
  backs: AccessoryId[];
  bodies: OutfitId[];
  /** 只有女生造型會穿的 */
  dresses?: OutfitId[];
  /** 衣服可以換的顏色；沒寫就是原色 */
  colors?: ColorId[];
  crew: Crew;
  /** 第一次辦完送的 */
  gift: AccessoryId;
  reviews: string[];
  diary: string[];
}

export const THEMES = {
  cat: {
    name: '貓耳日',
    icon: '🐱',
    text: '每個人都長出耳朵和尾巴',
    hats: ['catEars', 'catHood', 'lionMane'],
    glasses: ['catNose'],
    backs: ['catTail', 'foxTail'],
    bodies: ['kitty'],
    colors: ['orange', 'white', 'black', 'silver', 'brown'],
    crew: [
      { hat: 'catEars', glasses: 'catNose', back: 'catTail' },
      { body: 'kitty', hat: 'catHood', back: 'catTail' },
      { hat: 'lionMane', glasses: 'catNose', back: 'foxTail' },
      { body: 'kitty', bodyColor: 'silver', hat: 'catEars', glasses: 'catNose', back: 'catTail' },
      { body: 'kitty', bodyColor: 'black', hat: 'lionMane', back: 'catTail' },
    ],
    gift: 'lionMane',
    reviews: ['整間店都是貓耳朵，我快被可愛暈了', '店長的尾巴會晃耶！今天捨不得走', '點餐的時候忍不住喵了一聲', '我家的貓看到照片吃醋了'],
    diary: ['今天每個人都戴著貓耳朵，店裡的寵物一直盯著大家的尾巴看。', '貓耳日！連最正經的客人，走的時候也「喵」了一聲。'],
  },
  pajama: {
    name: '睡衣日',
    icon: '🌙',
    text: '穿著睡衣和毛拖鞋來喝咖啡',
    hats: ['nightcap', 'curlers', 'dinoHat'],
    glasses: ['sleepMask'],
    backs: ['pillow', 'backpack'],
    bodies: ['pajama', 'pajama', 'dino'],
    colors: ['blue', 'pink', 'mint', 'purple', 'gold'],
    crew: [
      { body: 'pajama', hat: 'nightcap', back: 'pillow' },
      { body: 'dino', hat: 'dinoHat' },
      { body: 'pajama', bodyColor: 'pink', hat: 'curlers', glasses: 'sleepMask' },
      { body: 'pajama', bodyColor: 'mint', hat: undefined, glasses: 'sleepMask', back: 'pillow' },
      { body: 'pajama', bodyColor: 'purple', hat: 'nightcap', back: 'backpack' },
    ],
    gift: 'sleepMask',
    reviews: ['第一次穿睡衣出門，超放鬆的', '抱著枕頭喝熱可可，差點在沙發上睡著', '全世界的店都應該有睡衣日', '隔壁桌真的打呼了，大家都小小聲'],
    diary: ['睡衣日。有人抱著枕頭進來，喝完一杯又打了個小盹。', '大家都穿著毛拖鞋，走起路來沙沙沙的，好像在家裡一樣。'],
  },
  pirate: {
    name: '海盜日',
    icon: '🏴‍☠️',
    text: '船長、水手和鸚鵡都上岸了',
    hats: ['bandana', 'pirateHat', 'parrot', 'sailorHat'],
    glasses: ['eyePatch'],
    backs: ['anchor'],
    bodies: ['deckhand', 'deckhand', 'pirate'],
    colors: ['red', 'blue', 'black', 'green'],
    crew: [
      { body: 'pirate', hat: 'pirateHat', glasses: 'eyePatch' },
      { body: 'deckhand', hat: 'bandana', back: 'anchor' },
      { body: 'deckhand', bodyColor: 'blue', hat: 'parrot', glasses: 'eyePatch' },
      { body: 'sailor', hat: 'sailorHat', back: 'anchor' },
      { body: 'pirate', bodyColor: 'blue', hat: 'parrot' },
    ],
    gift: 'parrot',
    reviews: ['寶藏原來是這裡的咖啡！啊哈！', '鸚鵡站在頭上點餐，笑到肚子痛', '船長，我要加入你的船隊！', '戴著眼罩看菜單，差點點錯'],
    diary: ['今天店裡來了一船海盜，結帳的時候卻一個比一個有禮貌。', '海盜日。有位船長說，他找到的寶藏就是我們家的甜點。'],
  },
  space: {
    name: '太空日',
    icon: '🛸',
    text: '太空人和外星人坐在一起',
    hats: ['alienHat', 'ufo', 'antenna'],
    glasses: ['goggles', 'starGlasses'],
    backs: ['rocketPack'],
    bodies: ['alien', 'astronaut'],
    colors: ['green', 'purple', 'blue', 'pink'],
    crew: [
      { body: 'astronaut', hat: 'antenna', back: 'rocketPack' },
      { body: 'alien', hat: 'alienHat' },
      { body: 'alien', bodyColor: 'purple', hat: 'ufo', glasses: 'starGlasses' },
      { body: 'astronaut', bodyColor: 'silver', hat: 'ufo', glasses: 'goggles' },
      { body: 'alien', bodyColor: 'blue', hat: 'antenna', back: 'rocketPack' },
    ],
    gift: 'ufo',
    reviews: ['在別的星球找不到這麼好喝的', '隔壁桌是外星人，還教我怎麼打招呼', '杯子裡好像裝了一整片銀河', '回地球的車票可以晚一點再買'],
    diary: ['太空日！有位外星人說，牠們星球也該開一間這樣的店。', '今天的客人頭上都停著小飛碟，擦桌子的時候要小心低頭。'],
  },
  magic: {
    name: '魔法日',
    icon: '🔮',
    text: '騎著掃帚來，喝一杯魔藥',
    hats: ['witchHat', 'moonBand', 'crown', 'bellflower'],
    glasses: ['monocle', 'roundGlasses'],
    backs: ['broom', 'butterfly'],
    bodies: ['wizard'],
    dresses: ['fairy', 'princess', 'bat'],
    colors: ['purple', 'blue', 'red', 'green', 'black'],
    crew: [
      { body: 'wizard', hat: 'witchHat', back: 'broom' },
      { body: 'wizard', bodyColor: 'green', hat: 'moonBand', glasses: 'monocle' },
      { body: 'fairy', hat: 'bellflower', back: 'butterfly' },
      { body: 'wizard', bodyColor: 'red', hat: 'crown', back: 'broom' },
      { body: 'wizard', bodyColor: 'blue', hat: 'moonBand', back: 'broom' },
    ],
    gift: 'broom',
    reviews: ['喝完真的有魔法，心情變好了！', '門口停了一排掃帚，好有氣氛', '跟店員學了一句咒語，不能說出來', '帽子太高，進門的時候卡住了'],
    diary: ['魔法日。有人問拿鐵裡加了什麼咒語，我說是牛奶。', '門邊靠著一整排掃帚，打烊時還多了一把，不知道是誰忘了騎走。'],
  },
  fruit: {
    name: '水果日',
    icon: '🍍',
    text: '鳳梨、草莓、西瓜都走進來了',
    hats: ['pineappleHat', 'melonHat', 'berryHat', 'sprout'],
    glasses: ['orangeGlasses'],
    backs: ['grapes'],
    bodies: ['pineapple'],
    dresses: ['berry'],
    crew: [
      { body: 'pineapple', hat: 'pineappleHat', glasses: 'orangeGlasses' },
      { hat: 'melonHat', back: 'grapes' },
      { body: 'berry', hat: 'berryHat' },
      { body: 'farmer', hat: 'melonHat', glasses: 'orangeGlasses' },
      { body: 'farmer', bodyColor: 'green', hat: 'pineappleHat', back: 'grapes' },
    ],
    gift: 'melonHat',
    reviews: ['被一顆鳳梨端咖啡，人生第一次', '整間店看起來好新鮮，心情也變甜了', '草莓跟香蕉坐同一桌，太可愛', '今天被一整籃水果包圍了'],
    diary: ['水果日！一顆草莓和一顆鳳梨在窗邊聊了一整個下午。', '今天的客人看起來都好新鮮，差點想拿去榨汁。'],
  },
} satisfies Record<string, Theme>;

export type ThemeId = keyof typeof THEMES;
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
export const theme = (id: ThemeId): Theme => THEMES[id];

/** 辦完要休息幾天，才能辦下一次 */
export const THEME_REST = 2;
/** 變裝日大家心情好，比較有耐心 */
export const THEME_PATIENCE = 1.1;

export interface ThemeSave {
  id: ThemeId;
  /** 哪一天辦 */
  day: number;
}

/** day 這天最早能不能辦；已經排好的可以改 */
export const themeFree = (last: ThemeSave | null, day: number): boolean => !last || last.day === day || day > last.day + THEME_REST;
export const themeOn = (last: ThemeSave | null, day: number): ThemeId | null => (last?.day === day ? last.id : null);

/** 變裝日要先做好的衣服 */
export function themeStyles(id: ThemeId): { body: OutfitId; color?: ColorId }[] {
  const { bodies, dresses = [], colors = [] } = theme(id);
  return [...new Set([...bodies, ...dresses])].flatMap((body) => [{ body }, ...(KEEP_COLOR.includes(body) ? [] : colors.map((color) => ({ body, color })))]);
}

/** 顏色就是特色的衣服，不換色 */
const KEEP_COLOR: readonly OutfitId[] = ['pineapple', 'berry', 'pirate', 'princess', 'bat', 'astronaut', 'fairy'];

/** 客人的變裝。all 從頭到腳；hat 只換頭上和臉上；back 只加背後的（整套造型的客人） */
export function themeLook(id: ThemeId, look: Look, roll: (salt: number) => number, how: 'all' | 'hat' | 'back'): Look {
  const { hats, glasses, backs, bodies, dresses = [], colors = [] } = theme(id);
  const pick = <T>(list: readonly T[], salt: number): T => list[Math.floor(roll(salt) * list.length) % list.length]!;
  const back = roll(1) < 0.45 ? pick(backs, 2) : undefined;
  if (how === 'back') return { ...look, back: pick(backs, 2) };
  const face = roll(3) < 0.45 ? pick(glasses, 4) : undefined;
  if (how === 'hat') return { ...look, hat: pick(hats, 5), glasses: face ?? look.glasses, back: back ?? look.back };
  const body = pick(isBoy(look.face) ? bodies : [...bodies, ...dresses], 6);
  // 一部分的人穿平常的衣服，只戴主題的帽子
  if (roll(7) < 0.35) return { ...look, body: !isOutfit(look.body) ? look.body : isWig(look.hair) ? (isBoy(look.face) ? 'boy' : 'vivi') : look.hair, bodyColor: undefined, hat: pick(hats, 5), glasses: face, back };
  const color = KEEP_COLOR.includes(body) || colors.length === 0 ? undefined : pick(colors, 8);
  return { ...look, body, bodyColor: color, hat: pick(hats, 5), glasses: face, back };
}

/** 店裡的人的變裝；臉、髮型和髮色都是自己的 */
export function crewLook(id: ThemeId, look: Look, who: number): Look {
  return wearing(look, theme(id).crew[who % 5]!);
}

/** 換上整套打扮，臉和頭髮不動；沒寫的配件先拿下來 */
export function wearing(look: Look, wear: Partial<Look>): Look {
  return { ...look, hat: undefined, glasses: undefined, back: undefined, ...(wear.body && { bodyColor: undefined }), ...wear };
}
