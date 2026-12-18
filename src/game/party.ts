// 包場和派對預約：偶爾有人想借店裡辦派對，要準備指定的餐點，還要擺出指定風格的家具。
// 打烊後在手帳裡接下預約，隔天營業時把派對餐點放進垃圾桶旁的箱子，湊齊就有一大筆收入。
import { MENU, menuOf, type ItemId } from './menu.ts';
import { STYLES, STYLE_IDS, type StyleId } from './furniture.ts';

export interface PartyLine {
  item: ItemId;
  count: number;
}

export interface PartyOffer {
  /** 哪一天辦 */
  day: number;
  host: string;
  icon: string;
  event: string;
  /** 要擺出幾種這套風格的家具 */
  style: StyleId;
  need: number;
  lines: PartyLine[];
  reward: number;
}

const EVENTS: [string, string][] = [
  ['🎂', '生日派對'],
  ['💼', '公司聚餐'],
  ['📚', '讀書會'],
  ['💍', '求婚驚喜'],
  ['🎓', '同學會'],
  ['🐾', '寵物派對'],
  ['🎤', '粉絲見面會'],
  ['🎄', '交換禮物會'],
];
const HOSTS = ['陳先生', '小美', '王老師', '阿哲', '莉莉', '張太太', '小雨', '大熊'];

/** 第幾天起有人來預約，之後每幾天一次 */
export const PARTY_FROM = 6;
export const PARTY_EVERY = 3;
/** 布置達標多給幾成、沒達標只拿幾成 */
export const DECOR_BONUS = 1.3;
export const DECOR_SHORT = 0.6;
/** 派對當天客人的耐心和消費倍數 */
export const PARTY_PATIENCE = 1.2;
export const PARTY_SPENDING = 1.15;

/** 同一個數字永遠得到同樣的亂數 */
function hash(n: number): number {
  let t = (n * 0x9e3779b1) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * 這一天有沒有人想包場。風格從玩家擁有的家具裡挑（ownedStyles 是有收過的風格），
 * 一樣的輸入永遠得到一樣的預約。
 */
export function partyOn(day: number, ownedStyles: StyleId[]): PartyOffer | null {
  if (day < PARTY_FROM || (day - PARTY_FROM) % PARTY_EVERY !== 0) return null;
  const r = (k: number) => hash(day * 31 + k);
  const [icon, event] = EVENTS[Math.floor(r(1) * EVENTS.length)]!;
  const host = HOSTS[Math.floor(r(2) * HOSTS.length)]!;
  const styles = ownedStyles.length > 0 ? ownedStyles : STYLE_IDS.slice(0, 3);
  const style = styles[Math.floor(r(3) * styles.length)]!;
  const need = Math.min(STYLES[style].kinds.length, 2 + Math.floor(day / 15));
  const menu = menuOf(day);
  const drinks = menu.filter((id) => MENU[id].station === 'drink');
  const desserts = menu.filter((id) => MENU[id].station === 'dessert');
  const lines: PartyLine[] = [
    { item: drinks[Math.floor(r(4) * drinks.length)]!, count: 2 + Math.floor(r(5) * 2) + Math.floor(day / 20) },
    { item: desserts[Math.floor(r(6) * desserts.length)]!, count: 2 + Math.floor(r(7) * 2) + Math.floor(day / 20) },
  ];
  const food = lines.reduce((sum, l) => sum + MENU[l.item].price * l.count, 0);
  return { day, host, icon, event, style, need, lines, reward: Math.round((food * 1.6 + 150) / 10) * 10 };
}

export const partyName = (offer: PartyOffer): string => `${offer.icon} ${offer.host}的${offer.event}`;
export const linesText = (lines: PartyLine[]): string => lines.map((l) => `${MENU[l.item].icon}${MENU[l.item].name}×${l.count}`).join('、');
