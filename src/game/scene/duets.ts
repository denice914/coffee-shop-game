// 一起來的兩個人在桌上的小互動：乾杯、餵一口、擦嘴、說悄悄話、猜拳、笑到拍桌……
// 只算「手在哪裡、手上拿什麼」，兩個人各算一份，時間對得起來。只影響畫面。
import { MENU, type ItemId } from '../menu.ts';
import type { PairId } from '../pairs.ts';
import { eatingTime, type Customer } from '../sim.ts';
import type { Frame, Thing } from './chores.ts';
import { smooth } from './meal.ts';
import type { Mood } from './people.ts';

const { sin, abs, max, PI } = Math;

/** a 是帶路的那位（坐沙發），b 是對面的同伴 */
export type Role = 'a' | 'b';
export interface Part extends Frame {
  mood: Mood;
  talk?: boolean;
  /** 整個人往桌子靠近多少（公尺） */
  slide?: number;
}
export interface Duet {
  id: DuetId;
  /** 開始和結束的時間 */
  from: number;
  until: number;
  /** 猜拳誰贏、誰餵誰：0 或 1 */
  coin: 0 | 1;
  /** 乾杯時兩個人的飲料 */
  cups?: readonly [ItemId, ItemId];
}
interface Cue {
  t: number;
  seconds: number;
  role: Role;
  coin: 0 | 1;
  cups?: readonly [ItemId, ItemId] | undefined;
}

type V = readonly [number, number, number];
/** 手放在桌上 */
const LEFT = [0.13, 0.6, 0.24] as const;
const RIGHT = [-0.13, 0.6, 0.24] as const;
/** 從 0 到 1 再回到 0 */
const inOut = (t: number, rise: number, hold: number, fall: number): number => smooth(0, rise, t) * (1 - smooth(rise + hold, rise + hold + fall, t));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** 對方嘴巴的方向：手伸到最前面 */
const REACH = [-0.02, 0.9, 0.42] as const;
/** 上半身往前傾的時候手也跟著往下掉：把「站直時想要的位置」換成傾斜以後的位置 */
const SPINE = 0.56;
export const tipped = (x: number, y: number, z: number, lean: number): V => {
  const [s, c, h] = [sin(lean), Math.cos(lean), y - SPINE];
  return [x, SPINE + h * c + z * s, z * c - h * s];
};

/** 餵一口；swoop 是餵小孩時像飛機一樣繞一圈再飛進去 */
const feeding = (swoop: boolean) => ({ t, role, coin }: Cue): Part => {
  const giver = swoop ? role === 'a' : (role === 'a') === (coin === 0);
  const go = smooth(0.15, swoop ? 1.25 : 0.75, t) * (1 - smooth(1.65, 2.1, t));
  const eaten = t > 1.5;
  if (!giver) {
    const lean = inOut(t - 0.35, 0.5, 0.75, 0.4);
    const chew = eaten ? abs(sin(t * 8)) * 0.02 : 0;
    // 張嘴等，吃到之後捧著臉
    const cheeks = smooth(1.75, 2.05, t) * (1 - smooth(2.75, 3, t));
    return {
      left: [mix(LEFT[0], 0.1, cheeks), mix(LEFT[1], 0.9, cheeks), mix(LEFT[2], 0.2, cheeks)],
      right: [mix(RIGHT[0], -0.1, cheeks), mix(RIGHT[1], 0.9, cheeks), mix(RIGHT[2], 0.2, cheeks)],
      lean: lean * 0.56 + chew,
      nod: -0.42 * lean + chew,
      roll: cheeks * sin(t * 5) * 0.12,
      slide: 0.16 * lean,
      mood: t > 0.4 && !eaten ? 'wow' : eaten ? (swoop ? 'happy' : 'love') : 'smile',
      talk: eaten && t < 2.4,
      things: [],
    };
  }
  const wave = swoop ? sin(smooth(0.15, 1.25, t) * PI * 3) * (1 - smooth(1.05, 1.3, t)) : 0;
  const lean = 0.5 * go;
  const [x, y, z] = [mix(-0.12, REACH[0], go) + wave * 0.13, mix(0.6, REACH[1] - (swoop ? 0.1 : 0), go) + abs(wave) * 0.12, mix(0.24, REACH[2], go)];
  return {
    left: tipped(0.12, 0.6, 0.26, lean),
    right: tipped(x, y, z, lean),
    lean,
    nod: -0.3 * go,
    tilt: wave * 0.08,
    slide: 0.3 * go,
    mood: eaten ? 'laugh' : swoop ? 'wow' : 'smile',
    talk: !eaten,
    things: [{ id: 'fork', at: tipped(x, y + 0.01, z + 0.05, lean), rot: [-0.1 - lean, wave * 0.5, wave * 0.6], scale: 1.6 }, ...(t > 0.25 && !eaten ? [{ id: 'bite', at: tipped(x + wave * 0.04, y + 0.035, z + 0.21, lean), rot: [-lean, 0, 0], scale: 1.7 } as Thing] : [])],
  };
};

const DUETS = {
  /** 乾杯：兩個杯子在桌子中間碰兩下 */
  toast: {
    seconds: 1.6,
    play({ t, role, cups }) {
      const up = inOut(t, 0.35, 0.65, 0.4);
      const clink = max(0, sin((t - 0.35) * 9.5)) * (t > 0.35 && t < 1.02 ? 1 : 0);
      const [x, y, z] = [-0.02, mix(0.6, 0.9, up), mix(0.24, 0.38, up)];
      const hit = role === 'a' && clink > 0.86;
      const lean = up * (0.34 + clink * 0.08);
      return {
        left: tipped(...LEFT, lean),
        right: tipped(x - 0.03, y, z, lean),
        lean,
        nod: -0.24 * up,
        slide: up * (role === 'a' ? 0.27 : 0.13) + clink * 0.03,
        mood: t > 0.35 && t < 1.2 ? 'laugh' : 'happy',
        talk: t > 0.3 && t < 1,
        things: [{ id: `food:${cups?.[role === 'a' ? 0 : 1] ?? 'latte'}`, at: tipped(x, y - 0.06, z + 0.09, lean), rot: [clink * 0.2 - lean * 0.7, 0, 0], scale: 0.95 }, ...(hit ? [{ id: 'glint', at: tipped(x, y + 0.14, z + 0.2, lean), rot: [0, PI / 2, 0.4], scale: 1.3 } as Thing] : [])],
      };
    },
  },
  /** 互相餵一口 */
  feed: { seconds: 3, play: feeding(false) },
  /** 飛機來囉：餵小孩 */
  swoop: { seconds: 3, play: feeding(true) },
  /** 嘴角沾到奶油，拿紙巾幫忙擦 */
  dab: {
    seconds: 2.5,
    play({ t, role }) {
      const go = inOut(t - 0.3, 0.45, 0.9, 0.4);
      const rub = go > 0.9 ? sin(t * 13) : 0;
      if (role === 'b') {
        const messy = t < 1.2;
        return {
          left: tipped(...LEFT, 0.36 * go), right: tipped(...RIGHT, 0.36 * go), lean: 0.36 * go, nod: -0.32 * go, roll: rub * 0.05, slide: 0.16 * go,
          mood: go > 0.5 ? 'shy' : t < 0.5 ? 'happy' : 'love',
          things: [],
          face: messy ? [{ id: 'cream', at: [0.045, -0.1, 0.0], scale: 1.1 }] : [],
        };
      }
      const lean = 0.52 * go;
      const [x, y, z] = [mix(-0.12, -0.03, go) + rub * 0.03, mix(0.6, 0.9, go), mix(0.24, 0.42, go)];
      return { left: tipped(...LEFT, lean), right: tipped(x, y, z, lean), lean, nod: -0.3 * go, slide: 0.27 * go, mood: t < 0.4 ? 'wow' : 'smile', talk: t < 1, things: [{ id: 'napkin', at: tipped(x, y + 0.03, z + 0.08, lean), rot: [0.2 - lean, 0, rub * 0.3], scale: 1.25 }] };
    },
  },
  /** 笑到拍桌：一個拍桌子，一個抱著肚子 */
  laugh: {
    seconds: 2.6,
    play({ t, role, coin }) {
      const on = inOut(t, 0.3, 1.8, 0.4);
      const shake = sin(t * 17) * 0.03 * on;
      const slaps = (role === 'a') === (coin === 0);
      const slap = abs(sin(t * 7)) * on;
      return slaps
        ? { left: [0.06, 0.62, 0.16], right: [-0.12, 0.6 + slap * 0.17, 0.27], lean: 0.13 * on + shake, nod: -0.06 * on + slap * 0.1, roll: sin(t * 3.4) * 0.1 * on, tilt: shake, mood: 'laugh', things: [] }
        : { left: [0.05, 0.62, 0.14], right: [-0.05, 0.6, 0.15], lean: mix(-0.02, -0.2, on) + shake * 1.6, nod: -0.2 * on, roll: sin(t * 5) * 0.08 * on, mood: 'laugh', things: [] };
    },
  },
  /** 猜拳：搖三下，一起出 */
  janken: {
    seconds: 3,
    play({ t, role, coin }) {
      const wins = (role === 'a') === (coin === 0);
      const pump = t < 1.2 ? abs(sin((t / 1.2) * PI * 3)) : 0;
      const shown = smooth(1.15, 1.3, t) * (1 - smooth(1.9, 2.1, t));
      const after = smooth(1.95, 2.2, t) * (1 - smooth(2.75, 3, t));
      const y = 0.66 + pump * 0.15 + shown * 0.1;
      if (after > 0.05) {
        return wins
          ? { left: [0.2, 0.7 + after * 0.28, 0.14], right: [-0.2, 0.7 + after * 0.28 + abs(sin(t * 12)) * 0.03, 0.14], lean: -0.08, nod: -0.1, mood: 'laugh', things: [] }
          : { left: [0.09, mix(0.6, 0.92, after), 0.19], right: [-0.09, mix(0.6, 0.92, after), 0.19], lean: 0.18, nod: 0.28, roll: sin(t * 6) * 0.08, mood: 'pout', things: [] };
      }
      return { left: LEFT, right: [-0.04, y, 0.3 + shown * 0.05], lean: 0.08 + shown * 0.12, nod: -0.02 - pump * 0.08, slide: 0.08, mood: shown > 0.5 ? 'wow' : 'happy', talk: t < 1.2, things: [] };
    },
  },
  /** 牽手：兩個人的手在桌子中間碰在一起 */
  hands: {
    seconds: 3.4,
    play({ t, role }) {
      const on = inOut(t, 0.6, 2.2, 0.5);
      const swing = sin(t * 2.6) * 0.03 * on;
      const z = mix(0.24, 0.4, on);
      const lean = 0.4 * on;
      return { left: tipped(mix(0.13, 0.06, on) + swing, mix(0.6, 0.72, on), z, lean), right: tipped(mix(-0.13, -0.06, on) + swing, mix(0.6, 0.72, on), z, lean), lean, nod: -0.3 * on, roll: sin(t * 1.7 + (role === 'a' ? 0 : PI)) * 0.14 * on, slide: (role === 'a' ? 0.28 : 0.17) * on, mood: t < 0.6 ? 'shy' : 'love', things: [] };
    },
  },
  /** 給你看手機：一個舉著，一個湊過去指 */
  phone: {
    seconds: 3,
    play({ t, role, coin }) {
      const shows = (role === 'a') === (coin === 0);
      const on = inOut(t, 0.4, 2, 0.5);
      if (shows) {
        const y = mix(0.62, 0.84, on);
        const z = mix(0.24, 0.36, on);
        return { left: tipped(0.05, y, z, 0.26 * on), right: tipped(-0.05, y - 0.02, z, 0.26 * on), lean: 0.26 * on, nod: -0.16 * on, slide: 0.18 * on, mood: t < 1 ? 'smug' : 'laugh', talk: t < 1.6, things: [{ id: 'phone', at: tipped(0, y + 0.05, z + 0.05, 0.26 * on), rot: [-0.26 * on, PI * on, 0], scale: 1.6 }] };
      }
      const poke = max(0, sin(t * 6)) * 0.05 * on;
      return { left: tipped(...LEFT, 0.42 * on), right: tipped(mix(-0.13, -0.04, on), mix(0.6, 0.84, on), mix(0.24, 0.36, on) + poke, 0.42 * on), lean: 0.42 * on, nod: -0.26 * on, slide: 0.12 * on, mood: t < 0.7 ? 'smile' : t < 1.5 ? 'wow' : 'laugh', things: [] };
    },
  },
  /** 說悄悄話：手遮著嘴湊過去，聽完一起偷笑 */
  whisper: {
    seconds: 3.2,
    play({ t, role, coin }) {
      const tells = (role === 'a') === (coin === 0);
      const on = inOut(t, 0.45, 1.25, 0.35);
      const giggle = smooth(2, 2.2, t) * (1 - smooth(2.9, 3.2, t));
      const shake = sin(t * 19) * 0.03 * giggle;
      if (giggle > 0.05) return { left: [0.06, mix(0.6, 0.86, giggle), 0.24], right: [-0.06, mix(0.6, 0.86, giggle), 0.24], lean: 0.1 * giggle + shake, nod: 0.12 * giggle, tilt: shake, mood: tells ? 'smug' : 'laugh', things: [] };
      return tells
        ? { left: [mix(0.13, 0.11, on), mix(0.6, 0.9, on), mix(0.24, 0.27, on)], right: tipped(...RIGHT, 0.5 * on), lean: 0.5 * on, nod: -0.24 * on, slide: 0.24 * on, mood: 'smug', talk: on > 0.6, things: [] }
        : { left: [mix(0.13, 0.17, on), mix(0.6, 0.94, on), mix(0.24, 0.12, on)], right: tipped(...RIGHT, 0.42 * on), lean: 0.42 * on, nod: -0.2 * on, roll: 0.3 * on, slide: 0.12 * on, mood: t > 1.2 ? 'wow' : 'calm', things: [] };
    },
  },
  /** 摸摸頭 */
  pat: {
    seconds: 2.6,
    play({ t, role }) {
      const on = inOut(t, 0.5, 1.5, 0.4);
      const rub = sin(t * 9) * on;
      if (role === 'b') return { left: tipped(...LEFT, 0.3 * on), right: tipped(...RIGHT, 0.3 * on), lean: 0.42 * on, nod: 0.02, roll: rub * 0.08, slide: 0.18 * on, mood: on > 0.4 ? 'happy' : 'smile', things: [] };
      return { left: tipped(...LEFT, 0.55 * on), right: tipped(mix(-0.13, -0.02, on) + rub * 0.05, mix(0.6, 1.06, on), mix(0.24, 0.42, on), 0.55 * on), lean: 0.55 * on, nod: -0.3 * on, slide: 0.27 * on, mood: 'smile', talk: on > 0.5, things: [] };
    },
  },
} satisfies Record<string, { seconds: number; play(cue: Cue): Part }>;

export type DuetId = keyof typeof DUETS;
export const DUET_IDS = Object.keys(DUETS) as DuetId[];
/** 手會碰到對方的要面對面；各笑各的就照平常坐著，臉才看得到 */
export const isFacing = ({ id }: Duet): boolean => id !== 'laugh' && id !== 'janken';
export const duetPart = ({ id, from, coin, cups }: Duet, role: Role, time: number): Part => (DUETS[id].play as (cue: Cue) => Part)({ t: time - from, seconds: DUETS[id].seconds, role, coin, cups });

/** 等餐的時候、吃到一半的時候，每種關係會做什麼 */
const WAITING: Record<PairId, readonly DuetId[]> = {
  couple: ['hands', 'whisper', 'laugh', 'phone'],
  family: ['pat', 'janken', 'laugh', 'phone'],
  school: ['phone', 'janken', 'laugh', 'whisper'],
  story: ['hands', 'laugh', 'whisper', 'phone'],
  twins: ['janken', 'whisper', 'laugh', 'phone'],
};
const EATING: Record<PairId, readonly DuetId[]> = {
  couple: ['feed', 'dab', 'feed'],
  family: ['swoop', 'dab', 'swoop'],
  school: ['laugh', 'feed', 'phone'],
  story: ['feed', 'laugh', 'dab'],
  twins: ['feed', 'laugh', 'feed'],
};

/** 杯子剛碰完才開始喝 */
const TOAST_AT = 0.05;
/** 這一刻該不該開始一個互動；round 是第幾次（等餐時一直換） */
export function cueOf(c: Customer, time: number, round: number): Duet | null {
  const kind = c.mate;
  if (!kind) return null;
  const coin = ((c.id + round) % 2) as 0 | 1;
  const start = (id: DuetId, cups?: readonly [ItemId, ItemId]): Duet => ({ id, from: time, until: time + DUETS[id].seconds, coin, ...(cups && { cups }) });
  if (c.state !== 'eating') return start(WAITING[kind][(c.id + round) % WAITING[kind].length]!);
  const total = eatingTime(c);
  const passed = total - c.eating;
  const drinks = c.order.map(({ item }) => item).filter((item) => MENU[item].station === 'drink');
  if (drinks.length > 1 && passed >= TOAST_AT && passed < TOAST_AT + 0.4) return start('toast', [drinks[0]!, drinks[1]!]);
  const id = EATING[kind][c.id % EATING[kind].length]!;
  // 有點心才能餵；都是飲料就聊天
  const sweet = c.order.length > drinks.length;
  const act = !sweet && (id === 'feed' || id === 'swoop' || id === 'dab') ? 'laugh' : id;
  const at = total - DUETS[act].seconds - 0.25;
  return passed >= at && passed < at + 0.4 ? start(act) : null;
}

/** 猜拳出什麼：贏的和輸的 */
export const JANKEN: readonly (readonly [win: string, lose: string])[] = [['✊', '✌️'], ['✌️', '✋'], ['✋', '✊']];
