// 店裡的背景音樂：每種曲風吸引的客人不同。聲音在 sound.ts 合成，這裡只有資料和規則。
import { PERFORMERS, fullName, type PerformerId } from './shows.ts';

export interface MusicEffect {
  /** 來客間隔的倍數，小於 1 代表客人比較多 */
  arrival: number;
  /** 耐心的倍數 */
  patience: number;
  /** 小費的倍數 */
  tip: number;
  /** 熟客、特別客人出現機會的倍數 */
  regular: number;
  special: number;
}

export interface Track {
  name: string;
  icon: string;
  about: string;
  price: number;
  effect: Partial<MusicEffect>;
  /** 現場演奏送的唱片，不能買 */
  live?: PerformerId;
}

/** 樂手的唱片：聽過現場演奏就有 */
const record = (id: PerformerId): Track => ({ name: `〈${PERFORMERS[id].song.name}〉`, icon: PERFORMERS[id].icon, about: `${fullName(id)}的${PERFORMERS[id].instrument}錄音（耐心 +8%、小費 +5%）`, price: 0, effect: { patience: 1.08, tip: 1.05 }, live: id });

export const TRACKS = {
  pop: { name: '輕快流行', icon: '🎶', about: '節奏輕快，路過的人比較想進來（客人 +6%）', price: 0, effect: { arrival: 0.94 } },
  piano: { name: '雨天鋼琴', icon: '🎹', about: '安靜的鋼琴，客人比較有耐心（耐心 +12%）', price: 0, effect: { patience: 1.12 } },
  jazz: { name: '爵士咖啡館', icon: '🎷', about: '大人的氣氛，客人比較大方（小費 +20%）', price: 800, effect: { tip: 1.2 } },
  bossa: { name: '巴薩諾瓦', icon: '🎸', about: '慵懶的南國風，熟客更常來（熟客 ×1.6）', price: 1200, effect: { regular: 1.6 } },
  chiptune: { name: '電玩小調', icon: '👾', about: '懷舊的電子音，特別客人更常來（特別客人 ×1.8）', price: 1000, effect: { special: 1.8 } },
  guitar: record('guitar'),
  violin: record('violin'),
  accordion: record('accordion'),
  trumpet: record('trumpet'),
  harp: record('harp'),
  handpan: record('handpan'),
  flute: record('flute'),
  xylophone: record('xylophone'),
} satisfies Record<string, Track>;

export type TrackId = keyof typeof TRACKS;
export const TRACK_IDS = Object.keys(TRACKS) as TrackId[];
export const FREE_TRACKS: TrackId[] = TRACK_IDS.filter((id) => TRACKS[id].price === 0 && !('live' in TRACKS[id]));

const PLAIN: MusicEffect = { arrival: 1, patience: 1, tip: 1, regular: 1, special: 1 };
export const effectOf = (track: TrackId | null): MusicEffect => ({ ...PLAIN, ...(track ? TRACKS[track].effect : {}) });

/** 有點唱機時，客人吃東西時點歌的機會，和點一首給多少 */
export const REQUEST_CHANCE = 0.22;
export const REQUEST_TIP = 15;
export const REQUEST_SONGS = ['小星星', '歡樂頌', '卡農', '給愛麗絲', '搖籃曲', '生日快樂'];
