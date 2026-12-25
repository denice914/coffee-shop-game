// 寵物自己找事做：洗臉、抓癢、追尾巴、伸懶腰、撲蝴蝶、翻肚皮……每種動物有自己的習慣。
// 不用教、不用照顧，也不影響任何數字；只是讓牠們更像活的。
import * as THREE from 'three';
import { Shape, solid } from './shape.ts';

const { sin, cos, abs, min, max, PI } = Math;
const ramp = (from: number, to: number, x: number): number => {
  const k = max(0, min(1, (x - from) / (to - from)));
  return k * k * (3 - 2 * k);
};
/** 前 rise 秒變成 1，最後 fall 秒變回 0 */
const during = (t: number, seconds: number, rise = 0.3, fall = 0.3): number => ramp(0, rise, t) * (1 - ramp(seconds - fall, seconds, t));

/** 寵物身上會動的部分；腳的順序：右前、左前、右後、左後（兩隻腳的只有前兩個） */
export interface Rig {
  body: THREE.Object3D;
  head: THREE.Object3D;
  tail: THREE.Object3D;
  legs: readonly THREE.Object3D[];
  /** 腿多長 */
  tall: number;
  two: boolean;
  /** 蝴蝶停在哪裡；null 就是沒有 */
  bug: (at: readonly [number, number, number] | null, flap: number) => void;
}

interface Antic {
  seconds: number;
  /** 從坐著還是站著開始 */
  from: 'sit' | 'stand';
  /** 這段時間閉著眼睛 */
  shut?: readonly [number, number];
  play(rig: Rig, t: number, on: number): void;
}

const ANTICS = {
  /** 舔舔手掌再抹臉，一下左邊一下右邊 */
  wash: {
    seconds: 3.6,
    from: 'sit',
    shut: [0.5, 3.2],
    play({ head, legs }, t, on) {
      const side = t < 1.8 ? 0 : 1;
      const sign = side ? 1 : -1;
      const wipe = sin(t * 9);
      legs[side]!.rotation.set(-1.85 * on + wipe * 0.3 * on, 0, sign * -0.4 * on);
      head.rotation.x += on * (0.2 + wipe * 0.12);
      head.rotation.z += on * sign * -0.24;
      head.rotation.y = on * sign * 0.2;
    },
  },
  /** 後腳抬起來抓耳朵後面，抓得好快 */
  scratch: {
    seconds: 2.8,
    from: 'sit',
    shut: [0.4, 2.5],
    play({ body, head, legs }, t, on) {
      const kick = sin(t * 30) * on;
      const leg = legs[3] ?? legs[1]!;
      leg.rotation.set(-1.9 * on + kick * 0.35, 0, 0.75 * on);
      body.rotation.z += -0.16 * on + kick * 0.02;
      head.rotation.z += 0.5 * on + kick * 0.05;
      head.rotation.x += 0.1 * on;
    },
  },
  /** 追自己的尾巴，追完頭暈暈的 */
  chase: {
    seconds: 3.4,
    from: 'stand',
    play({ body, head, tail, legs }, t, on) {
      const spin = ramp(0, 2.3, t);
      const run = t < 2.3 ? on : 0;
      body.rotation.y = spin * PI * 6;
      body.rotation.z = 0.18 * run;
      head.rotation.y = 0.95 * run;
      tail.rotation.y = -0.6 * run;
      legs.forEach((leg, i) => (leg.rotation.x = run * sin(t * 24 + (i === 0 || i === 3 ? 0 : PI)) * 0.8));
      const dizzy = t > 2.3 ? 1 - ramp(2.9, 3.4, t) : 0;
      body.rotation.z += sin(t * 7) * 0.12 * dizzy;
      head.rotation.z += sin(t * 7 + 1) * 0.35 * dizzy;
    },
  },
  /** 伸懶腰：前腳往前趴、屁股翹高，再打個呵欠 */
  stretch: {
    seconds: 3,
    from: 'stand',
    shut: [0.5, 2.6],
    play({ body, head, tail, legs, tall, two }, t, on) {
      const low = on * (1 + sin(t * 3) * 0.05);
      if (two) {
        // 兩隻腳的往上伸
        body.scale.set(1 - 0.07 * low, 1 + 0.16 * low, 1 - 0.07 * low);
        head.rotation.x -= 0.5 * low;
        return;
      }
      body.rotation.x += 0.42 * low;
      body.position.y -= tall * 0.22 * low;
      legs[0]!.rotation.x = legs[1]!.rotation.x = -1.45 * low;
      legs[2]!.rotation.x = legs[3]!.rotation.x = -0.42 * low;
      head.rotation.x -= 0.62 * low;
      tail.rotation.x -= 0.5 * low;
    },
  },
  /** 甩甩毛 */
  shake: {
    seconds: 1.7,
    from: 'stand',
    shut: [0.15, 1.5],
    play({ body, head, tail }, t, on) {
      const s = sin(t * 38) * on;
      body.rotation.z += s * 0.13;
      head.rotation.z += -s * 0.34;
      tail.rotation.z += s * 0.7;
      const puff = 1 + abs(s) * 0.05;
      body.scale.set(puff, 1, puff);
    },
  },
  /** 撲蝴蝶：壓低身體、扭扭屁股、撲過去，蝴蝶飛走了 */
  pounce: {
    seconds: 4,
    from: 'stand',
    play({ body, head, tail, legs, tall, two, bug }, t, on) {
      const crouch = ramp(0.7, 1.1, t) * (1 - ramp(1.9, 2.05, t));
      const wiggle = t > 1.2 && t < 1.95 ? sin(t * 22) : 0;
      const air = t > 2 && t < 2.6 ? sin(((t - 2) / 0.6) * PI) : 0;
      const gone = ramp(2.2, 3.6, t);
      const near: [number, number, number] = [sin(t * 2.6) * 0.12, 0.6 + sin(t * 4.2) * 0.07, 0.6 + cos(t * 2.1) * 0.05];
      bug(t < 3.7 ? [near[0] + gone * 0.5, near[1] + gone * 0.85, near[2] - gone * 0.2] : null, t);
      body.position.y += air * 0.22 - crouch * tall * 0.34;
      body.position.z = air * 0.16 + ramp(2, 2.6, t) * 0.1 * (1 - ramp(3.4, 4, t));
      body.rotation.x += crouch * 0.16 - air * 0.4;
      body.rotation.z += wiggle * 0.09;
      tail.rotation.z += wiggle * 0.5;
      tail.rotation.x -= crouch * 0.4;
      if (!two) {
        for (const i of [0, 1]) legs[i]!.rotation.x = -crouch * 0.85 - air * 1.5;
        for (const i of [2, 3]) legs[i]!.rotation.x = crouch * 0.45 + air * 0.9;
      }
      // 眼睛一直跟著蝴蝶
      head.rotation.y = near[0] * 1.6 * on + gone * 0.5 * (1 - ramp(3.7, 4, t));
      head.rotation.x = -0.1 - gone * 0.6 * (1 - ramp(3.7, 4, t)) + crouch * 0.1;
    },
  },
  /** 翻過來露出肚皮，四隻腳在空中踢 */
  roll: {
    seconds: 3.6,
    from: 'stand',
    shut: [0.6, 3],
    play({ body, head, tail, legs, tall }, t) {
      const over = ramp(0.1, 0.7, t) * (1 - ramp(2.9, 3.5, t));
      const rock = sin(t * 5) * 0.2 * over;
      body.rotation.z = PI * over + rock;
      body.position.y = over * (tall * 0.2 + 0.36) + sin(over * PI) * 0.06;
      legs.forEach((leg, i) => (leg.rotation.x = over * (sin(t * 9 + i * 1.7) * 0.5 + (i > 1 ? 0.3 : -0.3))));
      head.rotation.x = -0.2 * over;
      tail.rotation.z = sin(t * 12) * 0.5 * over;
    },
  },
  /** 低頭東聞聞西聞聞 */
  sniff: {
    seconds: 3,
    from: 'stand',
    play({ body, head, tail, tall, two }, t, on) {
      body.rotation.x += on * (two ? 0.35 : 0.14);
      body.position.y -= on * tall * 0.08;
      head.rotation.x += on * (0.42 + sin(t * 14) * 0.05);
      head.rotation.y = sin(t * 2.4) * 0.5 * on;
      tail.rotation.z = sin(t * 9) * 0.4 * on;
    },
  },
  /** 踩奶：前腳輪流按按按 */
  knead: {
    seconds: 3.6,
    from: 'stand',
    shut: [0.4, 3.3],
    play({ body, head, legs, tall }, t, on) {
      for (const i of [0, 1]) {
        const press = max(0, sin(t * 6 + i * PI)) * on;
        legs[i]!.rotation.x = -0.5 * on + press * 0.35;
        legs[i]!.position.y += press * 0.05;
      }
      body.rotation.x += 0.1 * on;
      body.rotation.z += sin(t * 6) * 0.05 * on;
      body.position.y -= tall * 0.06 * on;
      head.rotation.x += 0.16 * on;
      head.rotation.z += sin(t * 3) * 0.08 * on;
    },
  },
  /** 前腳一直挖，屁股翹高高 */
  dig: {
    seconds: 2.8,
    from: 'stand',
    play({ body, head, tail, legs, tall }, t, on) {
      body.rotation.x += 0.3 * on;
      body.position.y -= tall * 0.16 * on;
      legs[0]!.rotation.x = (-0.7 + sin(t * 20) * 0.6) * on;
      legs[1]!.rotation.x = (-0.7 - sin(t * 20) * 0.6) * on;
      if (legs[2]) legs[2].rotation.x = legs[3]!.rotation.x = -0.3 * on;
      head.rotation.x += 0.12 * on + sin(t * 20) * 0.03 * on;
      tail.rotation.z = sin(t * 17) * 0.6 * on;
    },
  },
  /** 轉頭整理背上的毛 */
  preen: {
    seconds: 3,
    from: 'stand',
    shut: [0.5, 2.6],
    play({ body, head, tail }, t, on) {
      const side = t < 1.5 ? 1 : -1;
      const turn = on * min(1, abs(t - 1.5) * 4) * side;
      head.rotation.y = turn * 1.35;
      head.rotation.x += on * 0.24 + sin(t * 16) * 0.07 * on;
      body.rotation.z += turn * 0.08;
      tail.rotation.z = sin(t * 14) * 0.35 * on;
    },
  },
  /** 開心地原地蹦兩下 */
  bounce: {
    seconds: 1.9,
    from: 'stand',
    play({ body, head, tail }, t, on) {
      const hop = abs(sin(t * 6.6)) * on;
      body.position.y += hop * 0.15;
      body.scale.set(1 + (1 - hop) * 0.04 * on, 1 - (1 - hop) * 0.07 * on, 1 + (1 - hop) * 0.04 * on);
      body.rotation.y = sin(t * 3.3) * 0.35 * on;
      head.rotation.x -= hop * 0.2;
      tail.rotation.z = sin(t * 18) * 0.6 * on;
    },
  },
} satisfies Record<string, Antic>;

export type AnticId = keyof typeof ANTICS;
export const ANTIC_IDS = Object.keys(ANTICS) as AnticId[];
export const antic = (id: AnticId): Antic => ANTICS[id];
export const playAntic = (id: AnticId, rig: Rig, t: number): void => ANTICS[id].play(rig, t, during(t, ANTICS[id].seconds));

/** 貓、狗、四隻腳的小動物、兩隻腳的各有各的習慣；越前面的越常做 */
const HABITS = {
  cat: ['wash', 'stretch', 'pounce', 'knead', 'wash', 'roll', 'scratch', 'shake'],
  dog: ['scratch', 'chase', 'shake', 'dig', 'roll', 'pounce', 'sniff', 'stretch'],
  critter: ['sniff', 'preen', 'shake', 'bounce', 'stretch', 'roll', 'dig'],
  two: ['preen', 'bounce', 'shake', 'sniff', 'stretch', 'pounce'],
} as const satisfies Record<string, readonly AnticId[]>;
/** 趴在軟墊上時只做不會掉下來的 */
const COSY: readonly AnticId[] = ['wash', 'stretch', 'knead', 'preen', 'scratch'];
export function pickAntic(kind: keyof typeof HABITS, cosy: boolean, last: AnticId | null): AnticId {
  const list = (HABITS[kind] as readonly AnticId[]).filter((id) => id !== last && (!cosy || COSY.includes(id)));
  const from = list.length > 0 ? list : HABITS[kind];
  // 平方以後比較常抽到前面的
  return from[Math.floor(Math.random() ** 1.5 * from.length)]!;
}

/** 蝴蝶：兩片翅膀各自拍 */
export class Butterfly extends THREE.Group {
  private readonly wings: THREE.Mesh[];
  constructor() {
    super();
    const wing = (side: number) => new Shape().ball(0.05, 0.004, 0.045, '#ff9ed2', { at: [side * 0.05, 0, 0.02] }, 10).ball(0.034, 0.005, 0.034, '#ffd23f', { at: [side * 0.04, 0, -0.034] }, 9).ball(0.02, 0.006, 0.018, '#ffffff', { at: [side * 0.054, 0, 0.022] }, 7);
    this.wings = [-1, 1].map((side) => new THREE.Mesh(wing(side).geometry(), solid));
    const body = new THREE.Mesh(new Shape().ball(0.009, 0.009, 0.045, '#5a3a4a', {}, 7).ball(0.012, 0.012, 0.012, '#5a3a4a', { at: [0, 0.002, 0.048] }, 7).geometry(), solid);
    this.add(body, ...this.wings);
    this.scale.setScalar(1.35);
  }
  flap(t: number): void {
    const open = 0.2 + sin(t * 21) * 0.7;
    this.wings[0]!.rotation.z = -open;
    this.wings[1]!.rotation.z = open;
    this.rotation.set(-0.95, sin(t * 1.9) * 0.6, sin(t * 2.7) * 0.25);
  }
}
