// 第二十五套家具：萬聖南瓜。南瓜燈、小幽靈、蝙蝠、鬼屋、蜘蛛網、糖果和南瓜馬車，可愛不嚇人，每件外形都不同。
import type { SpookyKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const PUMPKIN = '#ff8a1f';
const DEEP = '#e8641a';
const NIGHT = '#3a2a5a';
const GRAPE = '#7a4ab8';
const SLIME = '#8ae04a';
const INK = '#26222e';
const CANDY = '#ff6ab0';
const CORN = '#ffd23f';
const STEM = '#5a7a3a';
const GHOST = '#f6f4ff';

/** 一顆南瓜：幾瓣扁圓球圍成一圈，頂上一根短梗 */
function pumpkin(s: Shape, r: number, at: [number, number, number], color = PUMPKIN): void {
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; s.ball(r * 0.6, r * 0.85, r * 0.6, i % 2 ? color : DEEP, { at: [at[0] + Math.cos(a) * r * 0.4, at[1] + r * 0.85, at[2] + Math.sin(a) * r * 0.4] }, 12); }
  s.tube(r * 0.08, r * 0.12, r * 0.35, STEM, { at: [at[0], at[1] + r * 1.6, at[2]], rot: [0, 0, 0.3] }, 6);
}

/** 南瓜燈的臉：三角眼睛和鋸齒笑嘴，朝 +x */
function jackFace(s: Shape, r: number, at: [number, number, number], dark = INK): void {
  for (const side of [-1, 1]) s.tube(0.001, r * 0.22, 0.04, dark, { at: [at[0] + r, at[1] + r * 0.25, at[2] + side * r * 0.35], rot: [0, 0, -Math.PI / 2], scale: [1, 1, 1] }, 3);
  s.ring(r * 0.42, r * 0.08, dark, { at: [at[0] + r * 0.98, at[1] - r * 0.05, at[2]], rot: [0, Math.PI / 2, Math.PI] }, Math.PI);
  for (const z of [-0.18, 0.18]) s.box(0.04, r * 0.12, r * 0.12, PUMPKIN, { at: [at[0] + r * 1.02, at[1] - r * 0.47, at[2] + z * r] }, 0);
}

/** 小幽靈：圓頭、往下散開的波浪裙襬、兩顆黑眼睛 */
function ghost(s: Shape, size: number, at: [number, number, number], face: 'x' | 'z' = 'z'): void {
  s.ball(size * 0.5, size * 0.55, size * 0.5, GHOST, { at: [at[0], at[1] + size * 0.75, at[2]] }, 14);
  s.tube(size * 0.5, size * 0.62, size * 0.6, GHOST, { at: [at[0], at[1] + size * 0.15, at[2]] }, 16);
  ring(8, (a) => s.ball(size * 0.16, size * 0.12, size * 0.16, GHOST, { at: [at[0] + Math.cos(a) * size * 0.55, at[1] + size * 0.12, at[2] + Math.sin(a) * size * 0.55] }, 8));
  for (const side of [-1, 1]) {
    const eye: [number, number, number] = face === 'z' ? [at[0] + side * size * 0.17, at[1] + size * 0.85, at[2] + size * 0.46] : [at[0] + size * 0.46, at[1] + size * 0.85, at[2] + side * size * 0.17];
    s.ball(size * 0.07, size * 0.1, size * 0.07, INK, { at: eye }, 8);
  }
  const mouth: [number, number, number] = face === 'z' ? [at[0], at[1] + size * 0.62, at[2] + size * 0.5] : [at[0] + size * 0.5, at[1] + size * 0.62, at[2]];
  s.ball(size * 0.06, size * 0.08, size * 0.06, INK, { at: mouth }, 8);
}

/** 蝙蝠：圓身體、兩片鋸齒翅膀、尖耳朵；朝 +z */
function bat(s: Shape, size: number, at: [number, number, number], turn: [number, number, number] = [0, 0, 0]): void {
  const b = new Shape().ball(size * 0.2, size * 0.22, size * 0.16, INK, {}, 10);
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) b.ball(size * 0.16, size * 0.12, size * 0.02, NIGHT, { at: [side * (size * 0.25 + k * size * 0.17), size * 0.02 - k * size * 0.03, 0], rot: [0, 0, side * (0.2 + k * 0.15)] }, 8);
    b.tube(0.001, size * 0.06, size * 0.12, INK, { at: [side * size * 0.09, size * 0.18, 0] }, 4);
    b.ball(size * 0.04, size * 0.045, size * 0.02, '#ffe04a', { at: [side * size * 0.07, size * 0.04, size * 0.14] }, 6);
  }
  s.put(b, { at, rot: turn });
}

// ---------- 座位 ----------

const PUMPKIN_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'stump', stool: 'mushroom', arm: 'balls' },
  rug: [NIGHT, PUMPKIN], frame: DEEP, cushion: PUMPKIN, arm: PUMPKIN, top: '#8a5a3a', edge: INK, leg: INK, stool: PUMPKIN,
  back(s) {
    // 一顆超大南瓜燈當靠背：笑笑的三角眼和鋸齒嘴，頂上捲捲的藤
    pumpkin(s, 0.62, [-0.55, 0.15, 0]);
    jackFace(s, 0.55, [-0.6, 0.8, 0]);
    s.ring(0.12, 0.02, STEM, { at: [-0.45, 1.25, 0.25], rot: [0, Math.PI / 2, 0] }, Math.PI * 1.5);
    s.ball(0.1, 0.03, 0.06, SLIME, { at: [-0.45, 1.22, -0.25], rot: [0.3, 0, 0] }, 8);
  },
  center: () => {
    const c = new Shape();
    pumpkin(c, 0.05, [0, 0, 0]);
    return c;
  },
};

const GHOST_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'drum', stool: 'round', arm: 'roll' },
  rug: [GRAPE, GHOST], frame: GRAPE, cushion: GHOST, arm: GRAPE, top: NIGHT, edge: SLIME, leg: INK, stool: SLIME,
  back(s) {
    // 兩隻胖胖的小幽靈靠在一起當椅背，一隻手上拿著棒棒糖
    s.box(0.2, 0.6, 1.6, GRAPE, { at: [-0.45, 0.2, 0] }, 0.08);
    ghost(s, 0.9, [-0.5, 0.35, -0.42], 'x');
    ghost(s, 0.75, [-0.5, 0.35, 0.48], 'x');
    s.tube(0.01, 0.01, 0.3, WHITE, { at: [-0.2, 0.75, 0.85] }, 4);
    s.tube(0.08, 0.08, 0.03, CANDY, { at: [-0.2, 1.1, 0.85], rot: [0, 0, Math.PI / 2] }, 14).ring(0.05, 0.012, WHITE, { at: [-0.18, 1.1, 0.85], rot: [0, Math.PI / 2, 0] }, Math.PI * 1.5);
  },
  center: () => {
    const c = new Shape();
    ghost(c, 0.09, [0, 0, 0], 'x');
    return c;
  },
};

const BAT_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [NIGHT, GRAPE], top: INK, edge: GRAPE, leg: INK,
  chair(s) {
    // 黑色椅子，椅背是一隻張開翅膀的大蝙蝠
    for (const [x, z] of [[-0.2, -0.22], [-0.2, 0.22], [0.2, -0.22], [0.2, 0.22]] as const) s.tube(0.03, 0.03, 0.42, INK, { at: [x, 0, z] }, 8);
    s.box(0.5, 0.07, 0.55, GRAPE, { at: [0, 0.4, 0] }, 0.03);
    s.box(0.06, 0.3, 0.3, INK, { at: [-0.23, 0.45, 0] }, 0.02);
    bat(s, 1.2, [-0.22, 0.88, 0], [0, Math.PI / 2, 0]);
  },
  center: () => new Shape().tube(0.04, 0.05, 0.08, INK, {}, 10).ball(0.03, 0.03, 0.03, '#ffcc66', { at: [0, 0.11, 0] }, 8),
};

const HAUNT_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'drum' },
  rug: [GRAPE, NIGHT], top: NIGHT, edge: SLIME, leg: GRAPE,
  chair(s) {
    // 椅背是一棟歪歪的小鬼屋：尖屋頂、亮黃色窗戶、窗邊探出一隻小幽靈
    s.box(0.5, 0.42, 0.52, GRAPE, {}, 0.04).box(0.52, 0.06, 0.54, NIGHT, { at: [0, 0.4, 0] }, 0.02);
    const house = new Shape().box(0.12, 0.55, 0.5, NIGHT, {}, 0.02);
    house.tube(0.001, 0.4, 0.3, INK, { at: [0, 0.55, 0], rot: [0, Math.PI / 4, 0], scale: [0.35, 1, 0.9] }, 4);
    for (const [y, z] of [[0.15, -0.12], [0.15, 0.12], [0.38, 0]] as const) house.box(0.13, 0.12, 0.1, CORN, { at: [0, y, z] }, 0.01);
    house.box(0.13, 0.02, 0.1, INK, { at: [0, 0.21, -0.12] }, 0).box(0.13, 0.12, 0.012, INK, { at: [0, 0.15, -0.12] }, 0);
    ghost(house, 0.18, [0.08, 0.4, 0.25], 'x');
    s.put(house, { at: [-0.22, 0.46, 0], rot: [0.08, 0, 0] });
  },
  center: () => {
    const c = new Shape();
    for (let i = 0; i < 4; i++) c.tube(0.02, 0.02, 0.04, [CANDY, SLIME, CORN, GRAPE][i]!, { at: [Math.cos(i * 1.6) * 0.03, i * 0.01, Math.sin(i * 1.6) * 0.03], rot: [0, 0, Math.PI / 2] }, 8);
    return c;
  },
};

// ---------- 全部 20 件 ----------

export const SPOOKY_MODELS: Record<SpookyKind, Build> = {
  pumpkinSeat: (s) => seatSet(s, PUMPKIN_SEAT),
  ghostSeat: (s) => seatSet(s, GHOST_SEAT),
  batDining: (s) => diningSet(s, BAT_DINING),
  hauntDining: (s) => diningSet(s, HAUNT_DINING),

  webRug(s) {
    // 紫色圓毯上一張白色蜘蛛網，角落一隻笑臉小蜘蛛
    disc(s, 1.05, 1.05, GRAPE, 0, 0, 0.02);
    ring(8, (a) => s.box(1.0, 0.026, 0.02, GHOST, { at: [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], rot: [0, -a, 0] }, 0));
    for (const r of [0.3, 0.55, 0.8]) ring(8, (a) => s.box(r * 0.77, 0.026, 0.02, GHOST, { at: [Math.cos(a + Math.PI / 8) * r * 0.92, 0, Math.sin(a + Math.PI / 8) * r * 0.92], rot: [0, -a - Math.PI / 8 + Math.PI / 2, 0] }, 0));
    s.ball(0.09, 0.07, 0.09, INK, { at: [0.45, 0.06, 0.3] }, 10);
    for (const side of [-1, 1]) for (let k = 0; k < 3; k++) s.tube(0.01, 0.01, 0.16, INK, { at: [0.45 + (k - 1) * 0.05, 0.05, 0.3 + side * 0.06], rot: [side * 1.2, 0, 0] }, 4);
    for (const x of [0.42, 0.48]) s.ball(0.02, 0.02, 0.02, WHITE, { at: [x, 0.11, 0.37] }, 6);
  },
  candyRug(s) {
    // 糖果玉米的三色條紋：黃、橘、白一道道
    const bands = [CORN, PUMPKIN, GHOST];
    for (let i = 0; i < 9; i++) s.box(0.26, 0.025, 1.5, bands[i % 3]!, { at: [-1.04 + i * 0.26, 0, 0] }, 0.02);
    for (const x of [-1.1, 1.1]) for (let k = 0; k < 7; k++) s.ball(0.04, 0.03, 0.04, [CANDY, SLIME, GRAPE][k % 3]!, { at: [x, 0.03, -0.66 + k * 0.22] }, 6);
  },

  crookedTree(s) {
    // 黑色彎彎的枯樹，樹枝上掛著三盞小南瓜燈
    s.tube(0.25, 0.28, 0.2, NIGHT, {}, 10);
    const trunk = new Shape().tube(0.06, 0.1, 0.9, '#4a3a4a', {}, 8);
    trunk.tube(0.04, 0.06, 0.6, '#4a3a4a', { at: [0, 0.85, 0], rot: [0, 0, 0.5] }, 8).tube(0.03, 0.045, 0.6, '#4a3a4a', { at: [0, 0.7, 0], rot: [0, 0, -0.7] }, 8);
    trunk.tube(0.02, 0.03, 0.35, '#4a3a4a', { at: [-0.25, 1.3, 0], rot: [0.5, 0, 0.3] }, 6);
    s.put(trunk, { at: [0, 0.2, 0] });
    for (const [x, y, z] of [[-0.48, 1.25, 0], [0.42, 1.1, 0], [-0.1, 1.55, 0.25]] as const) {
      s.tube(0.004, 0.004, 0.15, '#888888', { at: [x, y, z] }, 3);
      pumpkin(s, 0.08, [x, y - 0.12, z]);
    }
  },
  pumpkinPatch(s) {
    // 長方木箱裡三顆大小不同的南瓜，綠藤和捲鬚爬出箱外
    s.box(0.75, 0.25, 0.5, '#8a5a3a', {}, 0.02);
    pumpkin(s, 0.18, [-0.2, 0.2, 0]);
    pumpkin(s, 0.13, [0.15, 0.2, 0.08], '#ffb04a');
    pumpkin(s, 0.1, [0.25, 0.2, -0.12], '#f0f0e0');
    for (let i = 0; i < 6; i++) s.ball(0.07, 0.02, 0.05, '#4a9a4a', { at: [-0.35 + i * 0.14, 0.27, 0.22], rot: [0, i, 0.3] }, 6);
    s.ring(0.06, 0.01, STEM, { at: [0.4, 0.15, 0.25] }, Math.PI * 1.5);
  },

  jackLamp(s, glow) {
    // 木柱頂上掛一盞會發光的南瓜燈籠
    s.tube(0.18, 0.22, 0.05, INK, {}, 12).tube(0.03, 0.03, 1.55, INK, { at: [0, 0.05, 0] }, 8);
    s.ring(0.15, 0.025, INK, { at: [0.15, 1.6, 0] }, Math.PI);
    s.tube(0.005, 0.005, 0.1, '#888888', { at: [0.3, 1.5, 0] }, 4);
    glow.ball(0.17, 0.14, 0.17, PUMPKIN, { at: [0.3, 1.33, 0] }, 14);
    s.tube(0.02, 0.03, 0.06, STEM, { at: [0.3, 1.45, 0] }, 6);
    for (const side of [-1, 1]) s.tube(0.001, 0.035, 0.02, INK, { at: [0.3 + side * 0.06, 1.37, 0.16], rot: [Math.PI / 2, 0, 0] }, 3);
    s.ring(0.06, 0.012, INK, { at: [0.3, 1.32, 0.165], rot: [0, 0, Math.PI] }, Math.PI);
  },
  ghostLamp(s, glow) {
    // 一隻飄在細柱上的會發光小幽靈，下面垂著一串小蝙蝠
    s.tube(0.2, 0.22, 0.05, GRAPE, {}, 14).tube(0.015, 0.015, 0.9, INK, { at: [0, 0.05, 0] }, 6);
    const g = new Shape();
    ghost(g, 0.5, [0, 0, 0]);
    glow.put(g, { at: [0, 0.9, 0] });
    for (let k = 0; k < 3; k++) bat(s, 0.25, [0.22, 0.55 + k * 0.2, 0.05], [0, 0, 0.2 * k]);
  },

  candyJars(s, _glow, deco) {
    // 紫色櫃子，上層一排大糖果罐，中間兩層放商品
    s.box(1.3, 0.1, 0.55, GRAPE, {}, 0.02);
    for (const x of [-0.62, 0.62]) s.box(0.06, 1.55, 0.55, GRAPE, { at: [x, 0, 0] }, 0.01);
    s.box(1.3, 1.55, 0.03, NIGHT, { at: [0, 0, -0.26] }, 0.01);
    for (const y of [0.6, 1.15]) s.box(1.2, 0.04, 0.52, GRAPE, { at: [0, y - 0.04, 0] }, 0.01);
    s.box(1.36, 0.06, 0.6, INK, { at: [0, 1.55, 0] }, 0.02);
    [CANDY, SLIME, CORN].forEach((c, i) => {
      const x = -0.4 + i * 0.4;
      s.tube(0.13, 0.13, 0.02, '#e6f4ff', { at: [x, 1.61, 0] }, 14).tube(0.132, 0.132, 0.16, c, { at: [x, 1.62, 0] }, 14).ring(0.13, 0.01, '#e6f4ff', { at: [x, 1.84, 0], rot: [Math.PI / 2, 0, 0] }).tube(0.14, 0.14, 0.04, INK, { at: [x, 1.86, 0] }, 14);
    });
    for (let k = 0; k < 4; k++) s.ball(0.02, 0.02, 0.02, '#ffcc66', { at: [-0.5 + k * 0.33, 1.5, 0.28] }, 6);
    deco.box(0.25, 0.15, 0.2, PUMPKIN, { at: [0, 0.1, 0] }, 0.03).tube(0.06, 0.06, 0.1, SLIME, { at: [0.2, 0.6, 0] }, 10);
  },
  trickCart(s, _glow, deco) {
    // 橘色手推車：輪子是南瓜，車上掛著「不給糖就搗蛋」的小布旗
    for (const z of [-0.36, 0.36]) {
      const w = new Shape();
      pumpkin(w, 0.15, [0, -0.15, 0]);
      s.put(w, { at: [0.35, 0.18, z], rot: [Math.PI / 2, 0, 0] });
    }
    s.box(1.2, 0.35, 0.6, PUMPKIN, { at: [0, 0.45, 0] }, 0.04).box(1.24, 0.05, 0.64, INK, { at: [0, 0.8, 0] }, 0.01);
    s.tube(0.03, 0.03, 0.5, INK, { at: [-0.62, 0.45, 0], rot: [0, 0, 1.2] }, 6);
    for (const x of [-0.55, 0.55]) s.tube(0.015, 0.015, 0.6, INK, { at: [x, 0.8, -0.28] }, 4);
    for (let i = 0; i < 7; i++) s.tube(0.001, 0.07, 0.02, [CANDY, SLIME, CORN, GRAPE][i % 4]!, { at: [-0.48 + i * 0.16, 1.32, -0.28], rot: [Math.PI / 2, 0, 0], scale: [1, 1.5, 1] }, 3);
    s.box(1.1, 0.01, 0.01, INK, { at: [0, 1.39, -0.28] }, 0);
    deco.ball(0.06, 0.04, 0.06, CANDY, { at: [-0.3, 0.86, 0] }, 8).ball(0.06, 0.04, 0.06, SLIME, { at: [0.3, 0.86, 0] }, 8);
  },

  hangBat(s) {
    // 一隻胖蝙蝠倒掛在枯枝架上，翅膀包著身體，眼睛圓圓的
    s.box(0.5, 0.06, 0.3, INK, {}, 0.02).tube(0.03, 0.03, 1.35, '#4a3a4a', { at: [-0.2, 0.06, 0] }, 6);
    s.tube(0.025, 0.025, 0.45, '#4a3a4a', { at: [-0.2, 1.38, 0], rot: [0, 0, -Math.PI / 2] }, 6);
    for (const z of [-0.03, 0.03]) s.tube(0.006, 0.006, 0.08, INK, { at: [0.08, 1.3, z] }, 4);
    s.ball(0.15, 0.2, 0.14, NIGHT, { at: [0.08, 1.1, 0] }, 14);
    for (const side of [-1, 1]) s.ball(0.06, 0.18, 0.12, INK, { at: [0.08, 1.1, side * 0.1] }, 10);
    s.ball(0.1, 0.09, 0.1, NIGHT, { at: [0.08, 0.88, 0] }, 12);
    for (const side of [-1, 1]) {
      s.tube(0.035, 0.001, 0.08, NIGHT, { at: [0.08, 0.82, side * 0.05], rot: [Math.PI, 0, 0] }, 4);
      s.ball(0.025, 0.03, 0.02, '#ffe04a', { at: [0.16, 0.9, side * 0.035] }, 6);
    }
  },
  pumpkinCoach(s) {
    // 南瓜馬車：一顆大南瓜當車廂、有窗戶和捲捲的金藤，四個綠藤輪子；朝前
    pumpkin(s, 0.5, [0, 0.25, 0]);
    for (const side of [-1, 1]) {
      s.tube(0.16, 0.16, 0.02, CORN, { at: [side * 0.42, 0.8, 0], rot: [0, 0, side * -Math.PI / 2] }, 16);
      s.tube(0.13, 0.13, 0.025, '#6a8ad8', { at: [side * 0.42, 0.8, 0], rot: [0, 0, side * -Math.PI / 2] }, 16);
      for (const z of [-0.45, 0.45]) {
        s.ring(0.2, 0.035, STEM, { at: [side * 0.42, 0.22, z], rot: [0, Math.PI / 2, 0] });
        ring(6, (a) => s.box(0.02, 0.36, 0.02, '#6a9a4a', { at: [side * 0.42, 0.22 - 0.18, z], rot: [a, 0, 0] }, 0));
      }
    }
    s.ring(0.1, 0.015, CORN, { at: [0, 1.15, 0.2] }, Math.PI * 1.5);
    s.ring(0.08, 0.015, CORN, { at: [0, 1.1, -0.25] }, Math.PI * 1.5);
    s.box(0.3, 0.03, 0.3, CORN, { at: [0, 0.6, 0.62], rot: [0.3, 0, 0] }, 0.01);
  },

  batGarland(s) {
    // 一條橘色繩子上掛著四隻小蝙蝠和兩顆小南瓜
    for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12; s.box(0.12, 0.012, 0.012, PUMPKIN, { at: [-0.7 + t * 1.4, 0.55 - Math.sin(t * Math.PI) * 0.15, 0.03], rot: [0, 0, Math.cos(t * Math.PI) * 0.4] }, 0); }
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      const [x, y] = [-0.7 + t * 1.4, 0.55 - Math.sin(t * Math.PI) * 0.15 - 0.12];
      if (i % 3 === 1) pumpkin(s, 0.06, [x, y - 0.05, 0.06]);
      else bat(s, 0.35, [x, y, 0.06]);
    }
  },
  webCorner(s) {
    // 牆角一張扇形的蜘蛛網，網上垂著一隻小蜘蛛
    const [cx, cy] = [-0.4, 0.8];
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 10; s.box(0.85, 0.012, 0.01, GHOST, { at: [cx + Math.cos(a) * 0.42, cy + Math.sin(a) * 0.42, 0.03], rot: [0, 0, a] }, 0); }
    for (const r of [0.25, 0.5, 0.75]) s.ring(r, 0.007, GHOST, { at: [cx, cy, 0.03], rot: [0, 0, -Math.PI / 2] }, Math.PI / 2);
    s.box(0.005, 0.3, 0.005, GHOST, { at: [0.05, 0.25, 0.04] }, 0);
    s.ball(0.06, 0.05, 0.05, INK, { at: [0.05, 0.22, 0.05] }, 10);
    for (const side of [-1, 1]) for (let k = 0; k < 3; k++) s.tube(0.006, 0.006, 0.1, INK, { at: [0.05 + side * 0.04, 0.22, 0.05], rot: [0, 0, side * (1.0 + (k - 1) * 0.4)] }, 4);
    for (const x of [0.03, 0.07]) s.ball(0.012, 0.012, 0.012, WHITE, { at: [x, 0.24, 0.1] }, 6);
  },
  candyWreath(s) {
    // 一圈包裝糖果和棒棒糖排成的花圈，中間一個紫色蝴蝶結
    ring(14, (a, i) => {
      const [x, y] = [Math.cos(a) * 0.3, 0.4 + Math.sin(a) * 0.3];
      const c = [CANDY, SLIME, CORN, GRAPE, PUMPKIN][i % 5]!;
      if (i % 2) s.tube(0.05, 0.05, 0.03, c, { at: [x, y, 0.04], rot: [Math.PI / 2, 0, 0] }, 12).ring(0.03, 0.008, WHITE, { at: [x, y, 0.075] }, Math.PI * 1.4);
      else { s.ball(0.05, 0.035, 0.035, c, { at: [x, y, 0.06], rot: [0, 0, a] }, 8); for (const side of [-1, 1]) s.tube(0.001, 0.03, 0.04, c, { at: [x + Math.cos(a + Math.PI / 2) * side * 0.05, y + Math.sin(a + Math.PI / 2) * side * 0.05, 0.06], rot: [0, 0, a + (side > 0 ? 0 : Math.PI)] }, 4); }
    });
    for (const side of [-1, 1]) s.tube(0.001, 0.08, 0.12, GRAPE, { at: [0, 0.1, 0.08], rot: [0, 0, side * Math.PI / 2], scale: [1, 1, 0.3] }, 4);
    s.ball(0.035, 0.035, 0.03, GRAPE, { at: [0, 0.1, 0.09] }, 8);
  },

  candyBowl(s) {
    // 南瓜形的碗裡裝滿彩色糖果
    pumpkin(s, 0.1, [0, -0.05, 0]);
    s.tube(0.1, 0.1, 0.02, INK, { at: [0, 0.12, 0] }, 14);
    for (let i = 0; i < 8; i++) s.ball(0.025, 0.02, 0.025, [CANDY, SLIME, CORN, GRAPE][i % 4]!, { at: [Math.cos(i * 0.8) * 0.06, 0.14 + (i % 3) * 0.01, Math.sin(i * 0.8) * 0.06] }, 6);
  },
  gummyJar(s) {
    // 玻璃罐裡裝著眼珠形狀的軟糖，蓋子上綁著綠緞帶
    s.tube(0.08, 0.08, 0.015, '#e6f4ff', {}, 14);
    for (const y of [0.06, 0.12]) s.ring(0.08, 0.006, '#e6f4ff', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) { const [x, z, y] = [Math.cos(i * 1.1) * 0.04, Math.sin(i * 1.1) * 0.04, 0.03 + i * 0.022]; s.ball(0.03, 0.03, 0.03, WHITE, { at: [x, y, z] }, 8).ball(0.015, 0.015, 0.01, i % 2 ? '#3a8ad8' : SLIME, { at: [x, y, z + 0.025] }, 6); }
    s.tube(0.085, 0.085, 0.03, GRAPE, { at: [0, 0.18, 0] }, 14).ring(0.08, 0.008, SLIME, { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0] });
  },
  miniPumpkins(s) {
    // 三顆小南瓜：橘的、白的、綠的
    pumpkin(s, 0.07, [-0.1, 0, 0]);
    pumpkin(s, 0.055, [0.02, 0, 0.03], '#f4f0e0');
    pumpkin(s, 0.05, [0.12, 0, -0.02], '#8ac06a');
  },
};
