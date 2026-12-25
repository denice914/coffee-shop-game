// 街上的小動物：啄地的鴿子、停在路燈和遮陽棚上的麻雀、站在柱子上的海鷗、橫著走的螃蟹。
// 有人走近就飛走（螃蟹是鑽進沙裡），過一陣子再回來。只影響畫面。
import * as THREE from 'three';
import type { Walks } from './place.ts';
import { Shape, solid } from './shape.ts';
import { moving } from './still.ts';

type Kind = Walks['perches'][number]['kind'];
const HALF = Math.PI / 2;
const between = (a: number, b: number): number => a + Math.random() * (b - a);

interface Parts {
  body: Shape;
  /** 右邊的翅膀（或螯），原點是跟身體接的地方；左邊的翻過來用 */
  wing: Shape;
  /** 收起來的翅膀，停著的時候才看得到 */
  folded: Shape | null;
  at: [number, number, number];
}

/** 頭朝 +z，腳底是 0 */
const LOOKS: Record<Kind, (n: number) => Parts> = {
  // 胖胖的鴿子：綠紫色的脖子、紅腳；有一隻是白的
  pigeon(n) {
    const [coat, neck, bar] = n % 5 === 3 ? ['#ffffff', '#ffe3ec', '#d9d3e6'] : n % 5 === 1 ? ['#b9a08c', '#8a6f9a', '#7a6050'] : ['#9aa6bd', '#4fa08c', '#5a6580'];
    const body = new Shape()
      .ball(0.085, 0.08, 0.125, coat!, { at: [0, 0.135, 0], rot: [-0.25, 0, 0] }, 12)
      .ball(0.052, 0.07, 0.05, neck!, { at: [0, 0.2, 0.085], rot: [0.3, 0, 0] }, 10)
      .ball(0.046, 0.044, 0.048, coat!, { at: [0, 0.262, 0.11] }, 10)
      .tube(0.001, 0.014, 0.04, '#f2a65a', { at: [0, 0.255, 0.15], rot: [HALF, 0, 0] }, 6)
      .box(0.07, 0.014, 0.11, bar!, { at: [0, 0.135, -0.17], rot: [0.2, 0, 0] }, 0.005);
    for (const side of [-1, 1]) body.ball(0.009, 0.011, 0.007, '#33262c', { at: [side * 0.037, 0.272, 0.132] }, 6).tube(0.007, 0.007, 0.07, '#ff7a6b', { at: [side * 0.03, 0, 0.005] }, 5).box(0.024, 0.006, 0.05, '#ff7a6b', { at: [side * 0.03, 0, 0.02] }, 0);
    const wing = new Shape().ball(0.13, 0.012, 0.075, coat!, { at: [0.12, 0, 0] }, 9).ball(0.09, 0.01, 0.05, bar!, { at: [0.24, 0, -0.025], rot: [0, 0.3, 0] }, 8);
    const folded = new Shape();
    for (const side of [-1, 1]) folded.ball(0.026, 0.055, 0.115, coat!, { at: [side * 0.072, 0.145, -0.015], rot: [-0.2, 0, 0] }, 9).box(0.012, 0.018, 0.09, bar!, { at: [side * 0.094, 0.125, -0.04], rot: [-0.2, 0, 0] }, 0.004);
    return { body, wing, folded, at: [0.05, 0.17, 0.02] };
  },
  // 小麻雀：圓圓一顆、臉頰有黑點
  sparrow(n) {
    const cap = n % 2 ? '#a8623a' : '#8a5632';
    const body = new Shape()
      .ball(0.062, 0.062, 0.07, '#f4e3cc', { at: [0, 0.075, 0] }, 11)
      .ball(0.052, 0.05, 0.052, '#fff4e4', { at: [0, 0.145, 0.03] }, 11)
      .ball(0.054, 0.034, 0.053, cap, { at: [0, 0.168, 0.02] }, 11)
      .tube(0.001, 0.012, 0.028, '#4a3a34', { at: [0, 0.14, 0.076], rot: [HALF, 0, 0] }, 5)
      .box(0.034, 0.01, 0.08, cap, { at: [0, 0.08, -0.105], rot: [0.5, 0, 0] }, 0.003);
    for (const side of [-1, 1]) body.ball(0.008, 0.01, 0.006, '#33262c', { at: [side * 0.026, 0.152, 0.074] }, 6).ball(0.012, 0.01, 0.006, '#4a3a34', { at: [side * 0.04, 0.13, 0.062] }, 6).tube(0.004, 0.004, 0.03, '#e89a5a', { at: [side * 0.018, 0, 0.01] }, 4);
    const wing = new Shape().ball(0.075, 0.009, 0.045, cap, { at: [0.07, 0, 0] }, 8);
    const folded = new Shape();
    for (const side of [-1, 1]) folded.ball(0.018, 0.036, 0.062, cap, { at: [side * 0.054, 0.082, -0.015], rot: [-0.3, 0, 0] }, 8);
    return { body, wing, folded, at: [0.035, 0.1, 0] };
  },
  // 站著的海鷗：白身體、灰翅膀、黃嘴巴
  gull(n) {
    const grey = n % 2 ? '#aab8c8' : '#c4ced9';
    const body = new Shape()
      .ball(0.095, 0.09, 0.16, '#ffffff', { at: [0, 0.2, 0], rot: [-0.22, 0, 0] }, 13)
      .ball(0.062, 0.075, 0.06, '#ffffff', { at: [0, 0.285, 0.105] }, 11)
      .ball(0.06, 0.056, 0.064, '#ffffff', { at: [0, 0.35, 0.125] }, 12)
      .tube(0.004, 0.02, 0.075, '#ffb52e', { at: [0, 0.34, 0.175], rot: [HALF + 0.12, 0, 0] }, 6)
      .ball(0.009, 0.009, 0.009, '#ff5c5c', { at: [0, 0.327, 0.232] }, 6)
      .ball(0.04, 0.014, 0.08, '#4a4f5a', { at: [0, 0.19, -0.19] }, 8);
    for (const side of [-1, 1]) body.ball(0.01, 0.012, 0.007, '#33262c', { at: [side * 0.044, 0.362, 0.165] }, 6).tube(0.008, 0.008, 0.12, '#ffb52e', { at: [side * 0.035, 0, 0.01] }, 5).box(0.05, 0.008, 0.06, '#ffb52e', { at: [side * 0.035, 0, 0.03] }, 0.003);
    const wing = new Shape().ball(0.17, 0.014, 0.08, grey, { at: [0.16, 0, 0] }, 9).ball(0.13, 0.011, 0.05, '#ffffff', { at: [0.36, 0, -0.03], rot: [0, 0.3, 0] }, 8).ball(0.05, 0.01, 0.025, '#4a4f5a', { at: [0.47, 0, -0.065], rot: [0, 0.4, 0] }, 7);
    const folded = new Shape();
    for (const side of [-1, 1]) folded.ball(0.026, 0.06, 0.15, grey, { at: [side * 0.082, 0.215, -0.03], rot: [-0.15, 0, 0] }, 9);
    return { body, wing, folded, at: [0.06, 0.235, 0.02] };
  },
  // 螃蟹：扁扁的殼、站起來的眼睛、兩隻大螯
  crab(n) {
    const shell = ['#ff6b57', '#ff8f4a', '#e8557a'][n % 3]!;
    const body = new Shape().ball(0.12, 0.055, 0.085, shell, { at: [0, 0.085, 0] }, 14).ball(0.075, 0.02, 0.045, '#ffd8c4', { at: [0, 0.075, 0.05] }, 9);
    for (const side of [-1, 1]) {
      body.tube(0.008, 0.008, 0.06, shell, { at: [side * 0.038, 0.12, 0.045] }, 5).ball(0.022, 0.022, 0.02, '#ffffff', { at: [side * 0.038, 0.19, 0.048] }, 8).ball(0.012, 0.014, 0.01, '#33262c', { at: [side * 0.038, 0.19, 0.064] }, 7);
      for (let i = 0; i < 3; i++) body.tube(0.008, 0.012, 0.09, shell, { at: [side * (0.165 + i * 0.004), 0, -0.05 + i * 0.045], rot: [0, 0, side * 0.75] }, 5);
    }
    const wing = new Shape().tube(0.014, 0.014, 0.07, shell, { at: [0, 0, 0], rot: [0.9, 0, -0.6] }, 6).ball(0.045, 0.034, 0.04, shell, { at: [0.045, 0.06, 0.07] }, 10).ball(0.028, 0.014, 0.034, shell, { at: [0.028, 0.092, 0.1], rot: [-0.5, 0, 0] }, 8).ball(0.026, 0.012, 0.032, '#ffd8c4', { at: [0.05, 0.05, 0.112], rot: [0.3, 0, 0] }, 7);
    return { body, wing, folded: null, at: [0.1, 0.09, 0.05] };
  },
};

interface Creature {
  kind: Kind;
  root: THREE.Object3D;
  wings: [THREE.Mesh, THREE.Mesh];
  folded: THREE.Mesh | null;
  home: { x: number; z: number; h: number };
  x: number;
  z: number;
  y: number;
  yaw: number;
  /** 正在做什麼、做了幾秒、什麼時候換下一件 */
  doing: 'rest' | 'peck' | 'walk' | 'fly' | 'away' | 'back' | 'hide';
  t: number;
  until: number;
  from: { x: number; y: number; z: number };
  to: { x: number; y: number; z: number };
  seed: number;
}

const SHY: Record<Kind, number> = { pigeon: 1.05, sparrow: 0.55, gull: 0.95, crab: 0.95 };
const SIZE: Record<Kind, number> = { pigeon: 1.05, sparrow: 1.15, gull: 1.15, crab: 1.15 };

export class Wildlife {
  private readonly all: Creature[];

  constructor(home: THREE.Object3D, perches: Walks['perches']) {
    const counts: Partial<Record<Kind, number>> = {};
    this.all = perches.map(({ kind, x, z, h }, i) => {
      const n = (counts[kind] = (counts[kind] ?? -1) + 1);
      const { body, wing, folded, at } = LOOKS[kind](n);
      const root = moving(new THREE.Group());
      root.add(new THREE.Mesh(body.geometry(), solid));
      const shape = wing.geometry();
      const wings = [1, -1].map((side) => {
        const mesh = new THREE.Mesh(shape, solid);
        mesh.position.set(side * at[0], at[1], at[2]);
        mesh.scale.x = side;
        root.add(mesh);
        return mesh;
      }) as [THREE.Mesh, THREE.Mesh];
      const rest = folded ? new THREE.Mesh(folded.geometry(), solid) : null;
      if (rest) root.add(rest);
      root.scale.setScalar(SIZE[kind]);
      home.add(root);
      return { kind, root, wings, folded: rest, home: { x, z, h }, x, z, y: h, yaw: between(0, 6), doing: 'rest' as const, t: 0, until: between(0.5, 3), from: { x, y: h, z }, to: { x, y: h, z }, seed: i * 1.7 };
    });
  }

  /** people：附近有誰在走；tucked：晚上和下雨鳥兒都回家了 */
  update(dt: number, people: Iterable<{ x: number; z: number }>, tucked: boolean): void {
    if (dt <= 0) return;
    const list = [...people];
    for (const c of this.all) this.step(c, dt, list, tucked);
  }

  private begin(c: Creature, doing: Creature['doing'], seconds: number, to?: Creature['to']): void {
    c.doing = doing;
    c.t = 0;
    c.until = seconds;
    c.from = { x: c.x, y: c.y, z: c.z };
    if (to) {
      c.to = to;
      if (Math.hypot(to.x - c.x, to.z - c.z) > 0.05) c.yaw = Math.atan2(to.x - c.x, to.z - c.z);
    }
  }

  private step(c: Creature, dt: number, people: readonly { x: number; z: number }[], tucked: boolean): void {
    c.t += dt;
    const { kind, root } = c;
    const crab = kind === 'crab';
    const grounded = c.doing === 'rest' || c.doing === 'peck' || c.doing === 'walk';
    const gone = tucked && !crab;
    if (grounded) {
      const near = people.find((p) => Math.hypot(p.x - c.x, p.z - c.z) < SHY[kind]);
      // 站在高處的麻雀不怕底下的人
      if ((near && (crab || kind !== 'sparrow')) || gone) {
        if (crab) this.begin(c, 'hide', between(3, 6));
        else {
          const away = near ? Math.atan2(c.x - near.x, c.z - near.z) + between(-0.7, 0.7) : between(0, 6);
          this.begin(c, 'fly', between(1.7, 2.3), { x: c.x + Math.sin(away) * 7, y: c.y + 5.5, z: c.z + Math.cos(away) * 7 - 2 });
        }
      }
    }
    if (c.t >= c.until) this.next(c, people, gone);
    const k = Math.min(1, c.t / c.until);
    let tilt = 0;
    let bob = 0;
    if (c.doing === 'walk') {
      c.x = c.from.x + (c.to.x - c.from.x) * k;
      c.z = c.from.z + (c.to.z - c.from.z) * k;
      // 鴿子走路頭一點一點；麻雀和海鷗用跳的
      if (crab) bob = Math.abs(Math.sin(c.t * 26)) * 0.012;
      else if (kind === 'pigeon') tilt = Math.sin(c.t * 17) * 0.13;
      else bob = Math.abs(Math.sin(k * Math.PI * 2)) * 0.05;
    } else if (c.doing === 'peck') tilt = Math.max(0, Math.sin(c.t * 9)) ** 2 * (kind === 'pigeon' ? 1.05 : 0.7);
    else if (c.doing === 'fly' || c.doing === 'back') {
      // 飛走是先衝高，回來是慢慢降下來
      const e = c.doing === 'fly' ? k * k * 0.6 + k * 0.4 : 1 - (1 - k) ** 2;
      c.x = c.from.x + (c.to.x - c.from.x) * e;
      c.z = c.from.z + (c.to.z - c.from.z) * e;
      c.y = c.from.y + (c.to.y - c.from.y) * (c.doing === 'fly' ? k ** 0.8 : 1 - (1 - k) ** 1.6);
      tilt = c.doing === 'fly' ? -0.35 * (1 - k) : 0.25 * (1 - k) - Math.max(0, k - 0.75) * 1.6;
    }
    const flying = c.doing === 'fly' || c.doing === 'back';
    root.visible = c.doing !== 'away';
    if (!root.visible) return;
    if (c.folded) c.folded.visible = !flying;
    const sunk = crab && c.doing === 'hide' ? Math.min(1, c.t * 3.5) * Math.min(1, Math.max(0, (c.until - c.t) * 2.5)) : 0;
    root.position.set(c.x, c.y + bob - sunk * 0.2, c.z);
    const turn = Math.atan2(Math.sin(c.yaw - root.rotation.y), Math.cos(c.yaw - root.rotation.y));
    // 螃蟹橫著走，身體不轉
    if (!crab) root.rotation.y += turn * Math.min(1, dt * 10);
    else root.rotation.y = 0.5 + Math.sin(c.seed) * 0.4;
    root.rotation.x = tilt;
    root.rotation.z = !flying && !crab ? Math.sin(c.t * 1.3 + c.seed) * 0.04 : 0;
    c.wings.forEach((wing, i) => {
      const side = i ? -1 : 1;
      wing.visible = flying || crab;
      // 螃蟹偶爾舉起螯揮一揮
      wing.rotation.z = crab ? (c.doing === 'peck' ? side * Math.max(0, Math.sin(c.t * 9 + i * 1.2)) * 0.7 : 0) : side * Math.sin(c.t * (kind === 'gull' ? 13 : 26)) * 0.95;
    });
  }

  private next(c: Creature, people: readonly { x: number; z: number }[], gone: boolean): void {
    const { kind, home } = c;
    if (c.doing === 'fly') return this.begin(c, 'away', between(7, 18));
    if (c.doing === 'away') {
      // 底下還有人就再等一下
      if (gone || people.some((p) => Math.hypot(p.x - home.x, p.z - home.z) < SHY[kind] + 0.7)) return this.begin(c, 'away', between(2, 5));
      const a = between(0, 6.28);
      [c.x, c.y, c.z] = [home.x + Math.sin(a) * 6, home.h + 4.5, home.z + Math.cos(a) * 6 - 2];
      return this.begin(c, 'back', between(1.8, 2.4), { x: home.x, y: home.h, z: home.z });
    }
    if (c.doing === 'back' || c.doing === 'hide') return this.begin(c, 'rest', between(0.6, 1.6));
    const roll = Math.random();
    const reach = kind === 'crab' ? 0.8 : kind === 'pigeon' ? 0.5 : 0.1;
    if (kind === 'sparrow' || kind === 'gull') {
      // 停在高處的：左右看看、整理一下，偶爾飛走換地方
      if (roll < 0.07) return this.begin(c, 'fly', 2.2, { x: home.x + between(-7, 7), y: home.h + 5, z: home.z - 6 });
      c.yaw += between(-1.4, 1.4);
      return this.begin(c, roll < 0.35 ? 'peck' : 'rest', between(0.5, 2.6));
    }
    if (roll < 0.45) {
      const goal = { x: home.x + between(-reach, reach), y: home.h, z: home.z + between(-reach, reach) * (kind === 'crab' ? 0.15 : 1) };
      return this.begin(c, 'walk', Math.max(0.25, Math.hypot(goal.x - c.x, goal.z - c.z) / (kind === 'crab' ? 1.1 : 0.42)), goal);
    }
    if (roll < 0.85) return this.begin(c, 'peck', between(1, 2.4));
    if (kind === 'pigeon') c.yaw += between(-1.5, 1.5);
    this.begin(c, 'rest', between(0.5, 1.8));
  }
}
