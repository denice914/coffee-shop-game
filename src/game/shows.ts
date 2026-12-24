// 週末現場演奏：每隔幾天有一位樂手來店外的小舞台表演，不用做任何事。第一次聽完會送那首曲子的唱片。
// 曲子都是民謠或早就沒有版權的古典樂。樂手的造型在 scene/performers.ts，聲音在 sound.ts。
import type { AvatarName, ColorId } from './outfits.ts';

/** 「音名八度:拍數」，沒寫拍數就是一拍；- 是休止 */
export interface Song {
  name: string;
  notes: string;
  /** 一拍幾秒 */
  beat: number;
}

export type Play = 'strum' | 'fiddle' | 'squeeze' | 'blow' | 'pluck' | 'drum';

export interface Performer {
  /** 介紹：流浪吉他手 */
  title: string;
  name: string;
  icon: string;
  instrument: string;
  about: string;
  /** 手怎麼動 */
  play: Play;
  face: AvatarName;
  hair: AvatarName;
  hairColor?: ColorId;
  song: Song;
}

export const PERFORMERS = {
  guitar: {
    title: '流浪吉他手', name: '阿遠', icon: '🎸', instrument: '木吉他', about: '披著斗篷到處旅行，走到哪就唱到哪', play: 'strum', face: 'boy', hair: 'shibu', hairColor: 'brown',
    song: { name: '綠袖子', beat: 0.27, notes: 'A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:2 A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4 A4:3 A4:3 G5:3 G5:1.5 F#5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:3 G5:3 G5:1.5 F#5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4 A4:6' },
  },
  violin: {
    title: '小提琴家', name: '白石', icon: '🎻', instrument: '小提琴', about: '羽毛領子像天鵝，一拉弓全場就安靜下來', play: 'fiddle', face: 'victoria', hair: 'vivi', hairColor: 'silver',
    song: { name: '小步舞曲', beat: 0.4, notes: 'D5 G4:.5 A4:.5 B4:.5 C5:.5 D5 G4 G4 E5 C5:.5 D5:.5 E5:.5 F#5:.5 G5 G4 G4 C5 D5:.5 C5:.5 B4:.5 A4:.5 B4 C5:.5 B4:.5 A4:.5 G4:.5 F#4 G4:.5 A4:.5 B4:.5 G4:.5 A4:3 D5 G4:.5 A4:.5 B4:.5 C5:.5 D5 G4 G4 E5 C5:.5 D5:.5 E5:.5 F#5:.5 G5 G4 G4 C5 D5:.5 C5:.5 B4:.5 A4:.5 B4 C5:.5 B4:.5 A4:.5 G4:.5 A4 B4:.5 A4:.5 G4:.5 F#4:.5 G4:3' },
  },
  accordion: {
    title: '手風琴爺爺', name: '老貝', icon: '🪗', instrument: '手風琴', about: '圓圓的肚子抱著手風琴，翹鬍子跟著拍子抖', play: 'squeeze', face: 'fumiriya', hair: 'fumiriya', hairColor: 'white',
    song: { name: '藍色多瑙河', beat: 0.36, notes: 'C4 C4 E4 G4 G4:2 G5 G5 - E5 E5 - C4 C4 E4 G4 G4:2 G5 G5 - F5 F5 - B3 B3 D4 A4 A4:2 A5 A5 - F5 F5 - B3 B3 D4 A4 A4:2 A5 A5 - E5 E5 - C4 C4 E4 G4 C5:2 C6 C6 - G5 G5 - C4 C4 E4 G4 C5:2 C6 C6 - A5 A5 - D4 D4 F4 A4 A4:3 - F#4 G4 E5:3 - C5 E4 E4:2 D4 A4:2 G4 C4:3' },
  },
  trumpet: {
    title: '遊行隊長', name: '小哨', icon: '🎺', instrument: '小號', about: '戴著高高的羽毛帽，肩章閃亮亮', play: 'blow', face: 'shibu', hair: 'boy',
    song: { name: '聖者進行曲', beat: 0.3, notes: 'C4 E4 F4 G4:4 - C4 E4 F4 G4:4 - C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4 - E4 E4 D4 C4:3 C4 E4:2 G4 G4 F4:4 - E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4 C4 E4 F4 G4:4 - C4 E4 F4 G4:4 - C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4 - E4 E4 D4 C4:3 C4 E4:2 G4 G4 F4:4 - E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4' },
  },
  harp: {
    title: '豎琴精靈', name: '葉歌', icon: '🍃', instrument: '大豎琴', about: '葉子做的翅膀，琴上還開著小花', play: 'pluck', face: 'neko', hair: 'victoria', hairColor: 'mint',
    song: { name: '天鵝湖', beat: 0.5, notes: 'E5:2 A4:.5 B4:.5 C5:.5 D5:.5 E5:1.5 C5:.5 E5:1.5 C5:.5 E5:1.5 A4:.5 C5:.5 A4:.5 F4:.5 C5:.5 A4:2.5 D5:.5 C5:.5 B4:.5 E5:2 A4:.5 B4:.5 C5:.5 D5:.5 E5:1.5 C5:.5 E5:1.5 C5:.5 E5:1.5 A4:.5 C5:.5 A4:.5 F4:.5 C5:.5 A4:4' },
  },
  handpan: {
    title: '沙漠旅人', name: '薩米', icon: '🥁', instrument: '手碟', about: '繞著頭巾、穿燈籠褲，敲著像飛碟一樣的手碟', play: 'drum', face: 'boy', hair: 'boy',
    song: { name: '茉莉花', beat: 0.42, notes: 'E5 E5:.5 G5:.5 A5:.5 C6:.5 C6:.5 A5:.5 G5 G5:.5 A5:.5 G5:2 E5 E5:.5 G5:.5 A5:.5 C6:.5 C6:.5 A5:.5 G5 G5:.5 A5:.5 G5:2 G5 G5 G5 E5:.5 G5:.5 A5 A5 G5:2 E5 D5:.5 E5:.5 G5 E5:.5 D5:.5 C5 C5:.5 D5:.5 C5:2 E5:.5 D5:.5 C5:.5 E5:.5 D5:1.5 E5:.5 G5 A5:.5 C6:.5 G5:2 D5 E5:.5 G5:.5 D5:.5 E5:.5 C5:.5 A4:.5 G4:2 A4 C5 D5:1.5 E5:.5 C5:.5 D5:.5 C5:.5 A4:.5 G4:4' },
  },
  flute: {
    title: '牧羊少年', name: '朵朵', icon: '🪈', instrument: '長笛', about: '連帽衣是一整隻小羊，羊聽了都會跟著走', play: 'blow', face: 'shibu', hair: 'shibu',
    song: { name: '晨歌', beat: 0.32, notes: 'G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5:.5 E5:.5 D5:.5 E5:.5 G5 E5 G5 A5 E5 A5 G5 E5 D5 C5:3 B5 G#5 F#5 E5 F#5 G#5 B5 G#5 F#5 E5 F#5:.5 G#5:.5 F#5:.5 G#5:.5 B5 G#5 B5 C#6 G#5 C#6 B5 G#5 F#5 E5:3 G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5:.5 E5:.5 D5:.5 E5:.5 G5 E5 G5 A5 E5 A5 G5 E5 D5 C5:4' },
  },
  xylophone: {
    title: '木琴小熊', name: '咚咚', icon: '🐻', instrument: '彩虹木琴', about: '脖子上打著大領結，敲得又快又準', play: 'drum', face: 'vivi', hair: 'vivi',
    song: { name: '康康舞曲', beat: 0.27, notes: 'C5:2 D5:.5 F5:.5 E5:.5 D5:.5 G5 G5 G5:.5 A5:.5 E5:.5 F5:.5 D5 D5 D5:.5 F5:.5 E5:.5 D5:.5 C5:.5 C6:.5 B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 C5:2 D5:.5 F5:.5 E5:.5 D5:.5 G5 G5 G5:.5 A5:.5 E5:.5 F5:.5 D5 D5 D5:.5 F5:.5 E5:.5 D5:.5 C5:.5 G5:.5 D5:.5 E5:.5 C5:2 C5:2 D5:.5 F5:.5 E5:.5 D5:.5 G5 G5 G5:.5 A5:.5 E5:.5 F5:.5 D5 D5 D5:.5 F5:.5 E5:.5 D5:.5 C5:.5 C6:.5 B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 C5:2 D5:.5 F5:.5 E5:.5 D5:.5 G5 G5 G5:.5 A5:.5 E5:.5 F5:.5 D5 D5 D5:.5 F5:.5 E5:.5 D5:.5 C5:.5 G5:.5 D5:.5 E5:.5 C5:2' },
  },
} satisfies Record<string, Performer>;

export type PerformerId = keyof typeof PERFORMERS;
export const PERFORMER_IDS = Object.keys(PERFORMERS) as PerformerId[];
export const performer = (id: PerformerId): Performer => PERFORMERS[id];
export const isPerformer = (id: string): id is PerformerId => Object.hasOwn(PERFORMERS, id);
/** 「流浪吉他手阿遠」 */
export const fullName = (id: PerformerId): string => PERFORMERS[id].title + PERFORMERS[id].name;

/** 第 5 天開始，每 4 天一場 */
export const SHOW_FROM = 5;
export const SHOW_EVERY = 4;
/** 有演奏的那天，客人耐心多一點 */
export const SHOW_PATIENCE = 1.1;
/** 又來表演：打賞箱分一半給店裡 */
export const SHOW_THANKS = 60;

export const isShowDay = (day: number): boolean => day >= SHOW_FROM && (day - SHOW_FROM) % SHOW_EVERY === 0;
/** 這一天誰來：還沒來過的先來，都來過就照順序輪流 */
export function showOn(day: number, seen: readonly PerformerId[]): PerformerId | null {
  if (!isShowDay(day)) return null;
  return PERFORMER_IDS.find((id) => !seen.includes(id)) ?? PERFORMER_IDS[((day - SHOW_FROM) / SHOW_EVERY) % PERFORMER_IDS.length]!;
}

const beatsOf = (notes: string): number => notes.split(' ').reduce((sum, part) => sum + Number(part.split(':')[1] ?? '1'), 0);
export const songSeconds = ({ notes, beat }: Song): number => beatsOf(notes) * beat;

/** 開店幾秒後開始第一首；一首和下一首中間休息幾秒 */
const FIRST = 7;
const REST = 14;
export interface Now {
  /** 第幾首；-1 是還沒開始 */
  round: number;
  playing: boolean;
  /** 這一首（或這次休息）開始幾秒了 */
  at: number;
}
/** 開店 elapsed 秒後，台上在做什麼；兩支手機各自算，結果一樣 */
export function showNow(id: PerformerId, elapsed: number): Now {
  if (elapsed < FIRST) return { round: -1, playing: false, at: elapsed };
  const length = songSeconds(PERFORMERS[id].song);
  const since = elapsed - FIRST;
  const round = Math.floor(since / (length + REST));
  const at = since - round * (length + REST);
  return at < length ? { round, playing: true, at } : { round, playing: false, at: at - length };
}
