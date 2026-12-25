// 頭髮、裙襬、披風跟著動作晃：走路時往後飄、轉身慢半拍、停下來再晃兩下。
// 做法：每個人多兩根骨頭（頭髮、裙襬），離頭越遠的髮尾、離腰越遠的裙襬跟得越多，骨頭像掛著彈簧。
import type * as THREE from 'three';

/** 接在原本的骨頭後面 */
export const LOOSE = ['hair', 'hem'] as const;
/** 頭髮從頭頂晃，離頭的關節多遠 */
export const CROWN = [0, 0.36, -0.03] as const;

const clamp = (v: number, low: number, high: number): number => Math.max(low, Math.min(high, v));
const ramp = (from: number, to: number, v: number): number => {
  const k = clamp((v - from) / (to - from), 0, 1);
  return k * k * (3 - 2 * k);
};

/** 頭髮這一點跟著晃多少。位置從頭的關節算起；貼著頭皮的不動，垂下來的、紮起來離頭遠的才動 */
export function hairLoose(x: number, y: number, z: number): number {
  const away = ramp(0.3, 0.52, Math.hypot(x, y - 0.17, z * 1.05));
  // 臉旁邊的鬢角稍微動，瀏海不動
  const front = z > 0.1 ? 0.45 : 1;
  const hang = ramp(0.08, -0.26, y) * front;
  return Math.max(away * (y > 0.3 ? 0.55 : 1), hang);
}

/** 裙子這一點跟著晃多少；drop 是比腰低多少 */
export const hemLoose = (drop: number, most: number): number => ramp(0.01, 0.27, drop) * most;

/** 把第 v 個頂點的一部分改成跟著 bone；原本的比例一起縮小 */
export function loosen(joints: Uint8Array, weights: Uint8Array, v: number, bone: number, share: number): void {
  const w = Math.round(clamp(share, 0, 1) * 255);
  if (w === 0) return;
  let least = 0;
  let total = 0;
  for (let k = 0; k < 4; k++) {
    if (weights[v * 4 + k]! < weights[v * 4 + least]!) least = k;
  }
  weights[v * 4 + least] = 0;
  for (let k = 0; k < 4; k++) total += weights[v * 4 + k]!;
  let rest = 255 - w;
  let first = -1;
  for (let k = 0; k < 4; k++) {
    if (k === least) continue;
    const own = total > 0 ? Math.floor((weights[v * 4 + k]! / total) * (255 - w)) : 0;
    weights[v * 4 + k] = own;
    rest -= own;
    if (first < 0 || own > weights[v * 4 + first]!) first = k;
  }
  weights[v * 4 + first]! += rest;
  joints[v * 4 + least] = bone;
  weights[v * 4 + least] = w;
}

/** 掛著的東西：會衝過頭再晃回來 */
class Spring {
  at = 0;
  private speed = 0;
  constructor(
    private readonly stiff: number,
    private readonly drag: number,
  ) {}
  step(goal: number, dt: number): void {
    this.speed += ((goal - this.at) * this.stiff - this.speed * this.drag) * dt;
    this.at += this.speed * dt;
  }
  still(): void {
    this.at = this.speed = 0;
  }
}

/** 這一刻身體怎麼動 */
export interface Motion {
  /** 往前走多快、往左邊走多快（身體的方向） */
  ahead: number;
  side: number;
  /** 一秒轉多少（弧度） */
  turn: number;
  /** 往上多快 */
  rise: number;
  /** 上半身和頭一共往前低多少、往旁邊歪多少 */
  nod: number;
  roll: number;
  /** 腳步走到哪裡（-1 到 1），沒在走是 0 */
  step: number;
  sitting: boolean;
}

export class Flow {
  private readonly hair = [new Spring(105, 6.2), new Spring(80, 6.4), new Spring(95, 6)] as const;
  private readonly hem = [new Spring(130, 8), new Spring(95, 6.6), new Spring(130, 8)] as const;
  private readonly flare = new Spring(75, 7.5);
  private busy = 0;

  /** dt 太大（剛出現、切回畫面）就直接停好 */
  step(dt: number, m: Motion, hair: THREE.Bone, hem: THREE.Bone): void {
    if (dt <= 0) return;
    const active = Math.abs(m.ahead) + Math.abs(m.side) + Math.abs(m.turn) + Math.abs(m.rise) + Math.abs(m.nod) + Math.abs(m.roll);
    // 站著不動、也晃完了就不用算
    this.busy = active > 0.12 ? 2.5 : Math.max(0, this.busy - dt);
    if (this.busy <= 0) return;
    const goals = [
      clamp(m.ahead * 0.072 - m.nod * 0.55 - m.rise * 0.1 + Math.abs(m.step) * 0.11 - (m.step ? 0.055 : 0), -0.2, 0.46),
      clamp(m.turn * -0.055, -0.5, 0.5),
      clamp(m.roll * -0.7 - m.side * 0.05 + m.step * 0.05, -0.3, 0.3),
    ];
    const loose = m.sitting ? 0 : 1;
    const skirt = [clamp(m.ahead * 0.028 - m.rise * 0.03 + m.step * m.step * 0.04, -0.12, 0.2) * loose, clamp(m.turn * -0.05, -0.42, 0.42) * loose, clamp(m.step * 0.055 - m.side * 0.03, -0.14, 0.14) * loose];
    const open = clamp(Math.abs(m.turn) * 0.03 + Math.max(0, -m.rise) * 0.12, 0, 0.3) * loose;
    for (let left = Math.min(dt, 0.1); left > 1e-6; ) {
      const slice = Math.min(left, 1 / 75);
      left -= slice;
      goals.forEach((goal, i) => this.hair[i]!.step(goal, slice));
      skirt.forEach((goal, i) => this.hem[i]!.step(goal, slice));
      this.flare.step(open, slice);
    }
    hair.rotation.set(clamp(this.hair[0].at, -0.24, 0.55), clamp(this.hair[1].at, -0.6, 0.6), clamp(this.hair[2].at, -0.4, 0.4));
    if (m.sitting) for (const s of [...this.hem, this.flare]) s.still();
    hem.rotation.set(this.hem[0].at, this.hem[1].at, this.hem[2].at);
    const wide = 1 + clamp(this.flare.at, -0.05, 0.34);
    hem.scale.set(wide, 1 - (wide - 1) * 0.35, wide);
  }
}
