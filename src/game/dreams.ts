// 夢境營業日：打烊後坐下來打個盹，偶爾會做夢。夢裡開一小段店，客人都不是人；不扣食材、不會賠錢，賺到的帶得回來。
import type { AvatarName, Look } from './outfits.ts';

export interface Dreamer {
  name: string;
  /** 身材：左右前後多寬、多高；頭的大小 */
  wide: number;
  tall: number;
  head: number;
  stoop: number;
  hair: AvatarName;
}

const dreamer = (name: string, wide: number, tall: number, head: number): Dreamer => ({ name, wide, tall, head, stoop: 0, hair: 'vivi' });

export const DREAMERS = {
  tabby: dreamer('虎斑貓', 1.04, 0.94, 1.02),
  persian: dreamer('波斯貓', 1.16, 0.86, 1.04),
  siamese: dreamer('暹羅貓', 0.94, 1.2, 0.98),
  fold: dreamer('摺耳貓', 1.24, 0.82, 1.06),
  tuxCat: dreamer('燕尾服貓', 1, 1.1, 1),
  calico: dreamer('招財三花貓', 1.12, 0.8, 1.04),
  octopus: dreamer('章魚', 1.06, 0.92, 1.06),
  puffer: dreamer('河豚', 1.3, 0.84, 1),
  shark: dreamer('鯊魚', 1.12, 1.18, 1.04),
  clownfish: dreamer('小丑魚', 0.98, 0.84, 1),
  turtle: dreamer('海龜', 1.14, 0.94, 1),
  jelly: dreamer('水母', 0.94, 1.08, 1),
  teddy: dreamer('泰迪熊', 1.2, 0.88, 1.04),
  robot: dreamer('鐵皮機器人', 1.14, 1, 0.92),
  soldier: dreamer('木頭士兵', 1, 1.16, 0.98),
  duckToy: dreamer('橡皮小鴨', 1.14, 0.8, 1.04),
  matryoshka: dreamer('俄羅斯娃娃', 1.12, 0.92, 1),
  windup: dreamer('發條兔子', 1, 0.96, 1),
} satisfies Record<string, Dreamer>;

export type DreamerId = keyof typeof DREAMERS;
export const DREAMER_IDS = Object.keys(DREAMERS) as DreamerId[];
export const isDreamer = (id: string): id is DreamerId => Object.hasOwn(DREAMERS, id);

export interface Dream {
  name: string;
  icon: string;
  guests: DreamerId[];
  /** 夢裡店裡的人穿什麼：我、咖啡師、甜點師、店員、雙人的朋友 */
  crew: readonly [Partial<Look>, Partial<Look>, Partial<Look>, Partial<Look>, Partial<Look>];
  /** 剛進夢裡、過一會兒說的話 */
  news: string[];
  /** 醒來時想到的 */
  wake: string;
  /** 第一次做這個夢，枕頭邊多了什麼 */
  gift: string;
}

export const DREAMS = {
  cats: {
    name: '貓咪國',
    icon: '🐈',
    guests: ['tabby', 'persian', 'siamese', 'fold', 'tuxCat', 'calico'],
    crew: [
      { hat: 'catEars', glasses: 'catNose', back: 'catTail' },
      { body: 'kitty', hat: 'catHood', back: 'catTail' },
      { body: 'maid', hat: 'catEars', glasses: 'catNose', back: 'catTail' },
      { body: 'kitty', bodyColor: 'black', hat: 'catEars', back: 'catTail' },
      { body: 'kitty', bodyColor: 'silver', hat: 'lionMane', back: 'catTail' },
    ],
    news: ['💤 咦，門口排隊的……全都是貓？', '🐈 貓咪國的客人付錢很大方，不用擔心，這只是夢', '🧶 店外面那顆毛線球，比房子還大'],
    wake: '醒來的時候，好像還聽得到一聲「喵」。',
    gift: '夢裡的大毛線球',
  },
  sea: {
    name: '海底咖啡館',
    icon: '🐙',
    guests: ['octopus', 'puffer', 'shark', 'clownfish', 'turtle', 'jelly'],
    crew: [
      { body: 'mermaid', hat: 'shellCrown' },
      { body: 'sailor', hat: 'sailorHat', glasses: 'goggles' },
      { body: 'mermaid', bodyColor: 'pink', hat: 'shellCrown' },
      { body: 'penguin', hat: 'penguinHat' },
      { body: 'astronaut', hat: 'antenna', glasses: 'goggles' },
    ],
    news: ['💤 咕嚕咕嚕……整間店沉到海底了！', '🐙 章魚先生說，他可以一次喝八杯', '🐋 有鯨魚游過去了，牠也想進來坐坐'],
    wake: '醒來摸摸頭髮，還好是乾的。',
    gift: '吹泡泡的小鯨魚',
  },
  desk: {
    name: '巨人的書桌',
    icon: '🧸',
    guests: ['teddy', 'robot', 'soldier', 'duckToy', 'matryoshka', 'windup'],
    crew: [
      { body: 'knight', hat: 'helmet' },
      { hat: 'partyHat', back: 'balloons' },
      { body: 'ballet', hat: 'swanTiara' },
      { body: 'baseball', hat: 'ballCap', back: 'rocketPack' },
      { body: 'princess', hat: 'crown' },
    ],
    news: ['💤 店變得好小好小，擺在巨人的書桌上', '🧸 玩具們趁巨人睡著，溜出來喝咖啡', '✏️ 小心，那支鉛筆比電線桿還高'],
    wake: '醒來看看桌上的鉛筆，還是平常的大小。',
    gift: '巨人的鉛筆燈',
  },
} satisfies Record<string, Dream>;

export type DreamId = keyof typeof DREAMS;
export const DREAM_IDS = Object.keys(DREAMS) as DreamId[];
export const dream = (id: DreamId): Dream => DREAMS[id];

/** 第幾天起會做夢、隔幾天做一次 */
export const DREAM_FROM = 5;
export const DREAM_EVERY = 3;
/** 一場夢多久 */
export const DREAM_SECONDS = 80;
/** 夢裡的客人很悠閒 */
export const DREAM_PATIENCE = 1.8;
/** 夢裡每種食材都有這麼多 */
export const DREAM_STOCK = 30;

export interface DreamSave {
  /** 上一次做夢是第幾天 */
  day: number;
  /** 做過哪些夢 */
  seen: DreamId[];
}

export const canDream = ({ day: last }: DreamSave, day: number): boolean => day >= DREAM_FROM && (last === 0 || day >= last + DREAM_EVERY);
/** 沒做過的夢先來，之後輪流 */
export const nextDream = ({ seen }: DreamSave, day: number): DreamId => DREAM_IDS.find((id) => !seen.includes(id)) ?? DREAM_IDS[Math.floor(day / DREAM_EVERY) % DREAM_IDS.length]!;
