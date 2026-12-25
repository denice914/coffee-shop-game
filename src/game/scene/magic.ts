// 第八套家具：魔法城堡。寶座、魔法書、小龍、魔法陣、飛天魔毯、水晶、燭台、魔杖、大鍋和巫師塔，每件外形都不同。
import type { MagicKind } from '../furniture.ts';
import { GOLD, WHITE, crescent, disc, heart, ring, star, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { flame, ripple, stream, turntable } from './stirring.ts';

const PURPLE = '#7a4fc9';
const VIOLET = '#a77bff';
const PLUM = '#4a2f7a';
const VELVET = '#c23a5a';
const STONE = ['#a9a4b8', '#9690a8', '#bab5c8'] as const;
const WOOD = '#8a5a3a';
const DARK = '#4e3426';
const CRYSTAL = '#9fe8ff';
const MINT = '#7fe0b8';
const PINK = '#ff9ad5';
const INK = '#2a2236';

/** 尖尖的水晶柱，底部在原點 */
function crystal(r: number, h: number, color: string): Shape {
  return new Shape().tube(r, r * 0.8, h * 0.75, color, {}, 6).tube(0.001, r, h * 0.25, color, { at: [0, h * 0.75, 0] }, 6);
}

/** 圓錐尖頂，像巫師的帽子 */
const spire = (s: Shape, x: number, y: number, z: number, r: number, h: number, color: string) => s.tube(0.001, r, h, color, { at: [x, y, z] }, 14).ball(0.03, 0.03, 0.03, GOLD, { at: [x, y + h, z] }, 6);

// ---------- 座位 ----------

const THRONE_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'drum', stool: 'pedestal', arm: 'slab' },
  rug: [GOLD, VELVET], frame: GOLD, cushion: VELVET, arm: GOLD, top: '#f3e0b0', edge: GOLD, leg: GOLD, stool: VELVET,
  back(s) {
    // 高高的紅絲絨靠背、金框和皇冠
    s.box(0.14, 1.15, 1.5, GOLD, { at: [-0.4, 0.2, 0] }, 0.05).box(0.12, 1.0, 1.32, VELVET, { at: [-0.35, 0.28, 0] }, 0.06);
    for (let i = 0; i < 9; i++) s.ball(0.025, 0.025, 0.025, GOLD, { at: [-0.29, 0.5 + (i % 3) * 0.3, -0.4 + Math.floor(i / 3) * 0.4] }, 6);
    for (const z of [-0.75, 0.75]) s.ball(0.08, 0.08, 0.08, GOLD, { at: [-0.4, 1.38, z] }, 10);
    const crown = new Shape().tube(0.2, 0.2, 0.14, GOLD, {}, 16);
    ring(5, (a) => crown.tube(0.001, 0.05, 0.14, GOLD, { at: [Math.cos(a) * 0.18, 0.12, Math.sin(a) * 0.18] }, 6).ball(0.025, 0.025, 0.025, VELVET, { at: [Math.cos(a) * 0.18, 0.28, Math.sin(a) * 0.18] }, 6));
    s.put(crown, { at: [-0.4, 1.36, 0] });
  },
  center: () => {
    const s = new Shape().tube(0.05, 0.03, 0.04, GOLD, {}, 10).tube(0.01, 0.01, 0.1, GOLD, { at: [0, 0.04, 0] }, 6).tube(0.06, 0.02, 0.07, GOLD, { at: [0, 0.14, 0] }, 12);
    return s.tube(0.05, 0.05, 0.01, VELVET, { at: [0, 0.2, 0] }, 12);
  },
};

const BOOK_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'oval', stool: 'cube', arm: 'rail' },
  rug: [PURPLE, '#e8dcff'], frame: PLUM, cushion: '#f3e8d0', arm: PLUM, top: '#e8d5b0', edge: GOLD, leg: PLUM, stool: '#f3e8d0',
  back(s) {
    // 一本打開立著的大魔法書，書頁上飄著星星
    for (const side of [-1, 1]) {
      s.box(0.1, 1.0, 0.8, PURPLE, { at: [-0.4, 0.2, side * 0.4], rot: [side * 0.12, 0, 0] }, 0.03);
      s.box(0.1, 0.92, 0.72, '#fff6e0', { at: [-0.34, 0.25, side * 0.39], rot: [side * 0.12, 0, 0] }, 0.02);
      for (let k = 0; k < 5; k++) s.box(0.105, 0.02, 0.5, '#c8b89a', { at: [-0.33, 0.45 + k * 0.12, side * 0.4], rot: [side * 0.12, 0, 0] }, 0);
    }
    s.tube(0.05, 0.05, 1.0, GOLD, { at: [-0.4, 0.2, 0] }, 8);
    for (const [y, z, c] of [[1.4, -0.3, GOLD], [1.55, 0.1, VIOLET], [1.35, 0.4, PINK]] as const) s.put(star(0.08, 0.03, c), { at: [-0.3, y, z], rot: [0, Math.PI / 2, 0] });
  },
  center: () => {
    const s = new Shape().box(0.16, 0.04, 0.12, PURPLE, {}, 0.01).box(0.15, 0.03, 0.11, '#fff6e0', { at: [0, 0.04, 0] }, 0.005);
    return s.tube(0.006, 0.01, 0.16, DARK, { at: [0.05, 0.07, 0], rot: [0, 0, 0.5] }, 4).ball(0.02, 0.02, 0.02, GOLD, { at: [-0.02, 0.2, 0] }, 6);
  },
};

const DRAGON_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'stump', stool: 'mushroom', arm: 'balls' },
  rug: [MINT, '#e2fff2'], frame: '#4fbf8f', cushion: '#fff3c4', arm: '#4fbf8f', top: '#f3e0b0', edge: '#2e8a64', leg: '#2e8a64', stool: '#ffd27a',
  back(s) {
    // 趴在後面的小綠龍：頭、背上的刺和兩片小翅膀
    s.box(0.26, 0.6, 1.6, '#4fbf8f', { at: [-0.38, 0.2, 0] }, 0.12);
    for (let i = 0; i < 6; i++) s.tube(0.001, 0.07, 0.14, '#ffd27a', { at: [-0.38, 0.78, -0.62 + i * 0.25] }, 6);
    s.ball(0.24, 0.22, 0.26, '#4fbf8f', { at: [-0.34, 0.98, 0.62] }, 14).ball(0.14, 0.1, 0.14, '#7fe0b8', { at: [-0.2, 0.92, 0.78] }, 12);
    for (const side of [-1, 1]) {
      s.ball(0.04, 0.05, 0.03, INK, { at: [-0.16, 1.04, 0.62 + side * 0.11] }, 6);
      s.tube(0.001, 0.04, 0.14, '#ffd27a', { at: [-0.4, 1.16, 0.62 + side * 0.1], rot: [side * -0.3, 0, 0.3] }, 6);
    }
    for (const z of [-0.25, 0.2]) s.put(heart(0.36, 0.03, '#7fe0b8'), { at: [-0.45, 0.9, z], rot: [0.2, Math.PI / 2, z * 1.5] });
    s.ball(0.08, 0.06, 0.24, '#4fbf8f', { at: [-0.36, 0.4, -0.9] }, 10).tube(0.001, 0.08, 0.12, '#ffd27a', { at: [-0.36, 0.4, -1.12], rot: [-Math.PI / 2, 0, 0] }, 6);
  },
  center: () => new Shape().ball(0.06, 0.08, 0.06, '#fff3dc', { at: [0, 0.08, 0] }, 12).ball(0.015, 0.015, 0.015, MINT, { at: [0.03, 0.12, 0.05] }, 6),
};

// ---------- 全部 20 件 ----------

export const MAGIC_MODELS: Record<MagicKind, Build> = {
  throneSeat: (s) => seatSet(s, THRONE_SEAT),
  bookSeat: (s) => seatSet(s, BOOK_SEAT),
  dragonSeat: (s) => seatSet(s, DRAGON_SEAT),

  runeRug(s) {
    // 魔法陣：兩圈金線、六芒星和一圈符文點
    disc(s, 1.0, 1.0, PLUM, 0, 0, 0.018);
    for (const r of [0.95, 0.78]) s.ring(r, 0.018, GOLD, { at: [0, 0.022, 0], rot: [Math.PI / 2, 0, 0] });
    for (const flip of [0, Math.PI]) {
      for (let i = 0; i < 3; i++) {
        const [a, b] = [flip + (i * Math.PI * 2) / 3, flip + ((i + 1) * Math.PI * 2) / 3];
        const [x0, z0, x1, z1] = [Math.sin(a) * 0.78, Math.cos(a) * 0.78, Math.sin(b) * 0.78, Math.cos(b) * 0.78];
        s.box(Math.hypot(x1 - x0, z1 - z0), 0.024, 0.03, VIOLET, { at: [(x0 + x1) / 2, 0.01, (z0 + z1) / 2], rot: [0, -Math.atan2(z1 - z0, x1 - x0), 0] }, 0);
      }
    }
    ring(16, (a, i) => disc(s, 0.03, 0.03, i % 2 ? GOLD : CRYSTAL, Math.cos(a) * 0.865, Math.sin(a) * 0.865, 0.026));
    disc(s, 0.14, 0.14, VIOLET, 0, 0, 0.026);
    disc(s, 0.07, 0.07, CRYSTAL, 0, 0, 0.03);
  },
  flyingRug(s) {
    // 飛天魔毯：微微翹起的邊、波斯花紋和四角流蘇
    s.box(2.1, 0.03, 1.3, VELVET, { at: [0, 0.03, 0] }, 0.01).box(1.9, 0.035, 1.1, '#f0b84a', { at: [0, 0.03, 0] }, 0.01).box(1.7, 0.04, 0.9, PURPLE, { at: [0, 0.03, 0] }, 0.01);
    for (const x of [-1.07, 1.07]) s.box(0.12, 0.03, 1.3, VELVET, { at: [x, 0.08, 0], rot: [0, 0, x > 0 ? 0.6 : -0.6] }, 0.01);
    disc(s, 0.3, 0.22, '#f0b84a', 0, 0, 0.045);
    disc(s, 0.18, 0.12, VELVET, 0, 0, 0.05);
    for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]] as const) disc(s, 0.1, 0.1, '#f0b84a', x, z, 0.045);
    for (const [x, z] of [[-1.12, -0.62], [1.12, -0.62], [-1.12, 0.62], [1.12, 0.62]] as const) s.ball(0.05, 0.05, 0.05, GOLD, { at: [x, 0.1, z] }, 8).tube(0.001, 0.04, 0.1, GOLD, { at: [x, 0.0, z] }, 6);
  },
  shieldRug(s) {
    // 盾牌形的紋章：上方兩個角、下方尖尖的
    const shield = (grow: number, color: string, top: number) => {
      s.box(1.5 + grow, top, 1.0 + grow, color, { at: [0, 0, -0.45] }, 0.01);
      s.tube(1, 1, top, color, { at: [0, 0, 0.05], scale: [0.75 + grow / 2, 1, 0.95 + grow / 2] }, 3);
    };
    shield(0.1, GOLD, 0.02);
    shield(0, PURPLE, 0.026);
    s.box(0.12, 0.03, 1.8, GOLD, { at: [0, 0, -0.1] }, 0).box(1.5, 0.03, 0.12, GOLD, { at: [0, 0, -0.5] }, 0);
    s.put(crescent(0.2, 0.01, GOLD), { at: [-0.4, 0.03, -0.75], rot: [-Math.PI / 2, 0, 0] });
    s.put(star(0.2, 0.01, GOLD), { at: [0.4, 0.03, -0.75], rot: [-Math.PI / 2, 0, 0] });
    s.put(heart(0.3, 0.01, VELVET), { at: [0, 0.035, 0.1], rot: [-Math.PI / 2, 0, 0] });
  },

  crystalFern(s) {
    // 石盆裡長出一叢紫色和藍色的水晶
    s.tube(0.3, 0.24, 0.28, STONE[0], {}, 8).tube(0.32, 0.32, 0.05, STONE[2], { at: [0, 0.26, 0] }, 8);
    for (const [x, z, h, r, lean, c] of [[0, 0, 0.9, 0.09, 0, VIOLET], [-0.14, 0.05, 0.6, 0.07, 0.35, CRYSTAL], [0.14, -0.04, 0.7, 0.07, -0.3, PINK], [0.05, 0.14, 0.45, 0.06, -0.2, CRYSTAL], [-0.06, -0.14, 0.5, 0.06, 0.25, VIOLET]] as const) s.put(crystal(r, h, c), { at: [x, 0.3, z], rot: [lean * 0.6, 0, lean] });
    for (let i = 0; i < 6; i++) s.ball(0.06, 0.03, 0.04, MINT, { at: [Math.cos(i) * 0.2, 0.33, Math.sin(i) * 0.2] }, 6);
  },
  roseDome(s, glow) {
    // 金色底座上一朵魔法玫瑰，飄著發光的花瓣
    s.tube(0.22, 0.26, 0.1, GOLD, {}, 14).tube(0.06, 0.08, 0.5, WOOD, { at: [0, 0.1, 0] }, 10).tube(0.2, 0.12, 0.06, GOLD, { at: [0, 0.58, 0] }, 14);
    s.tube(0.01, 0.012, 0.32, '#3d9650', { at: [0, 0.62, 0] }, 5).ball(0.06, 0.02, 0.03, '#3d9650', { at: [0.05, 0.75, 0], rot: [0, 0, -0.5] }, 6);
    s.ball(0.09, 0.08, 0.09, VELVET, { at: [0, 0.98, 0] }, 12).ring(0.05, 0.02, '#8a1e3a', { at: [0, 1.04, 0], rot: [Math.PI / 2, 0, 0] });
    for (const a of [0, Math.PI / 2]) s.ring(0.22, 0.008, '#e8f6ff', { at: [0, 0.85, 0], rot: [0, a, 0], scale: [1, 1.5, 1] }, Math.PI);
    for (const [x, y, z] of [[0.12, 0.8, 0.1], [-0.1, 0.72, 0.08]] as const) glow.ball(0.025, 0.01, 0.02, WHITE, { at: [x, y, z] }, 6);
  },
  orbTree(s, glow) {
    // 彎彎的紫色樹幹，枝頭掛著發光的球
    s.tube(0.34, 0.3, 0.2, STONE[1], {}, 8);
    s.tube(0.08, 0.14, 1.0, PLUM, { at: [0, 0.2, 0], rot: [0, 0, 0.1] }, 9);
    for (const [a, l] of [[0.5, 0.6], [2.3, 0.55], [4.0, 0.62], [5.4, 0.45]] as const) s.tube(0.03, 0.06, l, PLUM, { at: [-0.08, 1.15, 0], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] }, 7);
    for (const [x, y, z, r] of [[0, 1.75, 0, 0.36], [-0.35, 1.55, 0.1, 0.26], [0.35, 1.6, 0.0, 0.28], [0, 1.5, 0.32, 0.25], [0, 1.55, -0.3, 0.24]] as const) s.ball(r, r * 0.8, r, VIOLET, { at: [x, y, z] }, 12);
    for (const [x, y, z] of [[0.45, 1.35, 0.25], [-0.45, 1.3, 0.2], [0.15, 1.3, 0.48], [-0.2, 2.0, 0.2], [0.3, 1.95, -0.2]] as const) {
      s.tube(0.003, 0.003, 0.12, GOLD, { at: [x, y, z] }, 3);
      glow.ball(0.07, 0.07, 0.07, WHITE, { at: [x, y - 0.06, z] }, 10);
    }
  },

  candelabra(s, glow) {
    // 五支蠟燭的金燭台，兩邊彎成S形
    s.tube(0.2, 0.26, 0.08, GOLD, {}, 14).tube(0.03, 0.05, 1.3, GOLD, { at: [0, 0.08, 0] }, 10);
    for (const side of [-1, 1]) {
      s.ring(0.14, 0.022, GOLD, { at: [side * 0.14, 1.36, 0], rot: [0, 0, side > 0 ? Math.PI : 0] }, Math.PI);
      s.ring(0.12, 0.02, GOLD, { at: [side * 0.38, 1.36, 0], rot: [0, 0, side > 0 ? Math.PI : 0] }, Math.PI);
    }
    for (const x of [-0.5, -0.26, 0, 0.26, 0.5]) {
      s.tube(0.05, 0.03, 0.04, GOLD, { at: [x, x === 0 ? 1.38 : 1.36, 0] }, 10).tube(0.03, 0.03, 0.2, WHITE, { at: [x, x === 0 ? 1.42 : 1.4, 0] }, 8);
      glow.ball(0.025, 0.05, 0.025, WHITE, { at: [x, x === 0 ? 1.68 : 1.66, 0] }, 6);
    }
  },
  wandLamp(s, glow) {
    // 一根巨大的魔杖插在石座上，頂端的星星會發光
    s.tube(0.22, 0.26, 0.2, STONE[0], {}, 8).tube(0.2, 0.2, 0.04, STONE[2], { at: [0, 0.2, 0] }, 8);
    s.tube(0.035, 0.05, 1.4, DARK, { at: [0, 0.22, 0] }, 9);
    for (const y of [0.5, 0.9, 1.3]) s.ring(0.05, 0.012, GOLD, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    glow.put(star(0.2, 0.08, WHITE), { at: [0, 1.78, 0] });
    ring(6, (a) => s.ball(0.025, 0.025, 0.025, GOLD, { at: [Math.cos(a) * 0.3, 1.78 + Math.sin(a) * 0.3, 0] }, 6));
  },

  potionShelf(s, _glow, deco) {
    // 尖拱頂的木櫃，擺滿各色藥水瓶
    for (const x of [-0.62, 0.62]) s.box(0.06, 1.55, 0.46, WOOD, { at: [x, 0, 0] }, 0.02);
    s.box(1.3, 0.04, 0.46, DARK, { at: [0, 0.1, 0] }, 0.01).box(1.3, 0.04, 0.46, DARK, { at: [0, 0.6, 0] }, 0.01).box(1.3, 0.04, 0.46, DARK, { at: [0, 1.1, 0] }, 0.01);
    s.box(1.3, 1.55, 0.03, '#6b4a6e', { at: [0, 0, -0.21] }, 0.01);
    for (const side of [-1, 1]) s.box(0.75, 0.06, 0.48, WOOD, { at: [side * 0.3, 1.66, 0], rot: [0, 0, side * -0.55] }, 0.02);
    s.ball(0.06, 0.08, 0.06, GOLD, { at: [0, 1.94, 0] }, 8);
    const bottle = (x: number, y: number, c: string, k: number) => deco.ball(0.08, 0.08, 0.08, c, { at: [x, y + 0.08, 0] }, 10).tube(0.025, 0.03, 0.1 * k, '#e8f6ff', { at: [x, y + 0.14, 0] }, 8).tube(0.03, 0.03, 0.03, WOOD, { at: [x, y + 0.14 + 0.1 * k, 0] }, 8);
    [1.12, 0.62, 0.12].forEach((y, row) => [-0.42, -0.14, 0.14, 0.42].forEach((x, i) => bottle(x, y, [VIOLET, MINT, PINK, CRYSTAL, '#ffd27a'][(row + i) % 5]!, 1 + ((row + i) % 2) * 0.6)));
  },
  bookTower(s, _glow, deco) {
    // 圓圓的書塔：書一本本疊上去，頂上是尖屋頂
    s.tube(0.48, 0.5, 0.1, STONE[1], {}, 16);
    for (let i = 0; i < 9; i++) {
      const y = 0.1 + i * 0.12 + (i > 4 ? 0.1 : 0);
      if (i === 4) continue;
      s.tube(0.46 - (i % 2) * 0.03, 0.46 - (i % 2) * 0.03, 0.11, [VELVET, PURPLE, '#2e8a64', '#f0b84a', PLUM][i % 5]!, { at: [0, y, -0.05], rot: [0, i * 0.4, 0] }, 14);
    }
    s.tube(0.48, 0.48, 0.04, DARK, { at: [0, 0.61, 0] }, 16).tube(0.48, 0.48, 0.04, DARK, { at: [0, 1.16, 0] }, 16);
    for (const y of [0.65, 1.2]) s.box(0.7, 0.4, 0.3, '#3a2a4a', { at: [0, y, 0.2] }, 0.03);
    s.tube(0.4, 0.4, 0.5, PURPLE, { at: [0, 1.2, -0.08] }, 14);
    spire(s, 0, 1.68, -0.05, 0.55, 0.55, PLUM);
    s.put(crescent(0.08, 0.03, GOLD), { at: [0, 2.3, -0.05] });
    for (const [y, xs] of [[1.2, [-0.18, 0, 0.18]], [0.65, [-0.18, 0, 0.18]]] as const) for (const x of xs) deco.box(0.06, 0.26, 0.18, [VELVET, '#2e8a64', '#f0b84a'][Math.round(x * 5.5) + 1]!, { at: [x, y, 0.22] }, 0.01);
  },
  treasure(s, glow, deco) {
    // 打開的寶箱，蓋子往後掀，裡面堆滿金幣
    s.box(1.0, 0.48, 0.62, WOOD, {}, 0.04);
    for (const x of [-0.42, 0, 0.42]) s.box(0.08, 0.5, 0.64, GOLD, { at: [x, 0, 0] }, 0.015);
    s.box(0.14, 0.16, 0.04, GOLD, { at: [0, 0.26, 0.32] }, 0.02).ball(0.03, 0.03, 0.02, INK, { at: [0, 0.32, 0.34] }, 6);
    s.box(1.0, 0.08, 0.62, WOOD, { at: [0, 0.48, -0.31], rot: [-1.25, 0, 0] }, 0.03).box(1.02, 0.1, 0.1, GOLD, { at: [0, 0.48, -0.34], rot: [-1.25, 0, 0] }, 0.02);
    for (let i = 0; i < 12; i++) s.tube(0.05, 0.05, 0.015, GOLD, { at: [-0.38 + (i % 6) * 0.15, 0.48, -0.15 + Math.floor(i / 6) * 0.2], rot: [(i % 3) * 0.3, 0, (i % 2) * 0.4] }, 10);
    glow.ball(0.04, 0.04, 0.04, WHITE, { at: [0.35, 0.56, 0.05] }, 6);
    for (const x of [-0.25, 0, 0.25]) deco.ball(0.07, 0.07, 0.07, [VELVET, CRYSTAL, MINT][Math.round(x * 4) + 1]!, { at: [x, 0.58, 0.05] }, 8);
  },

  cauldron(s, glow) {
    // 三腳黑鐵大鍋，綠色的藥水冒泡泡，底下有火
    for (let i = 0; i < 3; i++) s.tube(0.03, 0.03, 0.3, INK, { at: [Math.cos(i * 2.1) * 0.28, 0, Math.sin(i * 2.1) * 0.28], rot: [Math.sin(i * 2.1) * 0.3, 0, -Math.cos(i * 2.1) * 0.3] }, 6);
    s.ball(0.42, 0.36, 0.42, '#3a3446', { at: [0, 0.52, 0] }, 18).ring(0.36, 0.05, '#2a2436', { at: [0, 0.8, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.34, 0.34, 0.02, MINT, { at: [0, 0.78, 0] }, 18).stir(ripple([0, 0.78, 0], 0.34));
    for (const [x, z, r] of [[0.1, 0.05, 0.08], [-0.12, -0.08, 0.06], [0.0, -0.15, 0.05], [-0.06, 0.14, 0.04]] as const) s.ball(r, r, r, '#a8f0d0', { at: [x, 0.8, z] }, 8).stir(stream([x, 0.8, z], [x * 0.3, 0.3, z * 0.3], 0.45));
    for (const side of [-1, 1]) s.ring(0.08, 0.02, '#2a2436', { at: [side * 0.42, 0.72, 0], rot: [0, Math.PI / 2, 0] });
    glow.ball(0.14, 0.08, 0.14, WHITE, { at: [0, 0.1, 0] }, 10).stir(flame([0, 0.02, 0]));
    s.tube(0.015, 0.02, 0.5, WOOD, { at: [0.1, 0.75, 0], rot: [0, 0, -0.4] }, 5).stir(turntable([0, 0, 0], 1.2));
  },
  broom(s) {
    // 飄在半空的飛天掃帚，插在小支架上，尾巴綁著蝴蝶結
    s.tube(0.24, 0.28, 0.05, STONE[1], {}, 10).tube(0.02, 0.02, 0.6, DARK, { at: [0, 0.05, 0] }, 6);
    const broom = new Shape().tube(0.03, 0.035, 1.0, WOOD, { rot: [0, 0, -Math.PI / 2] }, 8);
    broom.tube(0.06, 0.18, 0.4, '#e8c06a', { at: [-0.05, 0, 0], rot: [0, 0, Math.PI / 2] }, 12);
    for (let i = 0; i < 8; i++) broom.tube(0.005, 0.008, 0.42, '#c89a4a', { at: [-0.05, Math.cos(i) * 0.1, Math.sin(i) * 0.1], rot: [0, 0, Math.PI / 2] }, 3);
    broom.ring(0.07, 0.02, VELVET, { at: [-0.06, 0, 0], rot: [0, Math.PI / 2, 0] });
    for (const side of [-1, 1]) broom.ball(0.08, 0.05, 0.03, VELVET, { at: [-0.04, 0.06, side * 0.08], rot: [side * 0.6, 0, 0] }, 8);
    s.put(broom, { at: [0, 0.7, 0], rot: [0, 0.3, 0.15] });
    for (const [x, y] of [[-0.55, 0.55], [-0.6, 0.85]] as const) s.put(star(0.05, 0.02, GOLD), { at: [x, y, 0.1] });
  },
  magicOwl(s) {
    // 戴小眼鏡的貓頭鷹，站在書堆上
    for (let i = 0; i < 3; i++) s.box(0.5 - i * 0.04, 0.12, 0.36, [VELVET, PURPLE, '#2e8a64'][i]!, { at: [0, i * 0.12, 0], rot: [0, i * 0.15, 0] }, 0.02);
    s.ball(0.24, 0.3, 0.22, '#a8784c', { at: [0, 0.66, 0] }, 16).ball(0.16, 0.22, 0.1, '#f3e0b0', { at: [0, 0.62, 0.14] }, 14);
    s.ball(0.22, 0.18, 0.2, '#a8784c', { at: [0, 1.02, 0] }, 16);
    for (const side of [-1, 1]) {
      s.ball(0.08, 0.08, 0.04, '#fff6e0', { at: [side * 0.09, 1.04, 0.17] }, 10).ball(0.04, 0.04, 0.02, INK, { at: [side * 0.09, 1.04, 0.2] }, 8);
      s.ring(0.085, 0.01, GOLD, { at: [side * 0.09, 1.04, 0.2] });
      s.tube(0.001, 0.05, 0.12, '#a8784c', { at: [side * 0.14, 1.16, 0], rot: [0, 0, side * -0.4] }, 6);
      s.ball(0.06, 0.2, 0.12, '#8a5a3a', { at: [side * 0.23, 0.64, 0], rot: [0, 0, side * 0.2] }, 10);
    }
    s.tube(0.001, 0.03, 0.06, '#ffb02e', { at: [0, 0.96, 0.22], rot: [Math.PI / 2 + 0.4, 0, 0] }, 6);
    s.ball(0.12, 0.03, 0.12, PLUM, { at: [0, 1.2, 0] }, 12).tube(0.001, 0.1, 0.22, PLUM, { at: [0, 1.2, 0], rot: [-0.2, 0, 0] }, 12);
  },
  armor(s) {
    // 站著的騎士盔甲，拿著盾牌和長槍
    s.box(0.5, 0.08, 0.4, STONE[1], {}, 0.02);
    for (const side of [-1, 1]) s.tube(0.07, 0.08, 0.7, '#c8ccd8', { at: [side * 0.1, 0.08, 0] }, 10).box(0.12, 0.06, 0.18, '#a8acb8', { at: [side * 0.1, 0.08, 0.03] }, 0.02);
    s.box(0.42, 0.55, 0.26, '#c8ccd8', { at: [0, 0.76, 0] }, 0.1).box(0.44, 0.08, 0.28, GOLD, { at: [0, 0.78, 0] }, 0.02);
    for (const side of [-1, 1]) s.ball(0.12, 0.1, 0.12, '#a8acb8', { at: [side * 0.25, 1.28, 0] }, 10).tube(0.06, 0.05, 0.42, '#c8ccd8', { at: [side * 0.27, 0.85, 0] }, 8);
    s.ball(0.17, 0.2, 0.17, '#c8ccd8', { at: [0, 1.5, 0] }, 14).box(0.2, 0.03, 0.05, INK, { at: [0, 1.52, 0.15] }, 0.01);
    s.tube(0.03, 0.06, 0.25, VELVET, { at: [0, 1.66, -0.02], rot: [-0.4, 0, 0] }, 8);
    s.put(heart(0.45, 0.05, PURPLE), { at: [-0.34, 0.65, 0.18], rot: [Math.PI, 0, 0] });
    s.tube(0.02, 0.02, 1.7, WOOD, { at: [0.33, 0.1, 0.1] }, 6).tube(0.001, 0.05, 0.2, '#c8ccd8', { at: [0.33, 1.8, 0.1] }, 6);
  },
  dragonEgg(s, glow) {
    // 稻草窩裡的花紋龍蛋，旁邊一顆已經破殼
    s.tube(0.5, 0.42, 0.24, '#e8c06a', {}, 18).tube(0.4, 0.4, 0.02, '#c89a4a', { at: [0, 0.23, 0] }, 18);
    for (let i = 0; i < 14; i++) s.tube(0.01, 0.01, 0.4, '#d8a858', { at: [Math.cos(i) * 0.45, 0.18, Math.sin(i) * 0.45], rot: [0, i, 1.3] }, 3);
    s.ball(0.24, 0.34, 0.24, MINT, { at: [-0.1, 0.52, 0] }, 16);
    for (const [y, c] of [[0.4, VIOLET], [0.6, GOLD]] as const) s.ring(0.235, 0.025, c, { at: [-0.1, y, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1] });
    s.ball(0.17, 0.24, 0.17, PINK, { at: [0.24, 0.42, 0.1] }, 14);
    glow.ball(0.06, 0.06, 0.06, WHITE, { at: [-0.1, 0.9, 0.05] }, 8);
    for (const [x, z] of [[0.38, 0.32], [0.3, 0.38]] as const) s.box(0.08, 0.02, 0.06, '#ffd6ee', { at: [x, 0.28, z], rot: [0.4, x * 5, 0.3] }, 0.005);
  },
  wizardTower(s, glow) {
    // 石頭巫師塔：螺旋窗、陽台、紫色尖頂和月亮旗
    s.tube(0.55, 0.62, 0.2, STONE[1], {}, 16);
    for (let i = 0; i < 9; i++) s.tube(0.48 - i * 0.012, 0.5 - i * 0.012, 0.2, STONE[i % 3], { at: [0, 0.2 + i * 0.2, 0], rot: [0, i * 0.3, 0] }, 14);
    s.box(0.3, 0.5, 0.05, DARK, { at: [0, 0.2, 0.47] }, 0.03).ball(0.15, 0.15, 0.03, DARK, { at: [0, 0.7, 0.47] }, 10);
    for (const [a, y] of [[0.6, 0.9], [2.2, 1.3], [-0.8, 1.6]] as const) glow.box(0.1, 0.16, 0.03, WHITE, { at: [Math.sin(a) * 0.45, y, Math.cos(a) * 0.45], rot: [0, a, 0] }, 0.02);
    s.tube(0.58, 0.58, 0.06, STONE[2], { at: [0, 2.0, 0] }, 16);
    ring(10, (a) => s.box(0.1, 0.12, 0.1, STONE[2], { at: [Math.cos(a) * 0.52, 2.06, Math.sin(a) * 0.52] }, 0.01));
    spire(s, 0, 2.06, 0, 0.5, 0.75, PURPLE);
    s.tube(0.008, 0.008, 0.3, GOLD, { at: [0, 2.8, 0] }, 4).box(0.18, 0.12, 0.01, VIOLET, { at: [0.09, 2.98, 0] }, 0.005);
    s.put(crescent(0.07, 0.02, GOLD), { at: [0.09, 3.04, 0.01] });
  },
};
