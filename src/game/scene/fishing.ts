// 第四十套家具：釣魚碼頭。木棧板、浮球、漁網、釣竿、龍蝦籠和海鷗，每件外形都不同。
import type { FishingKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const PLANK = '#b88a5a';
const PLANK2 = '#a0764a';
const POST = '#7a5a3a';
const ROPE = '#e0c890';
const SEA = '#3a8ad8';
const SEA2 = '#6fb8f0';
const RED = '#e8463a';
const YELLOW = '#ffc93c';
const NAVY = '#24406a';
const NET = '#4a7a6a';
const STEEL = '#a8b0bc';
const FISH = '#ff9a5a';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];

/** 一條魚，頭朝 +x */
function fish(size: number, color = FISH): Shape {
  return new Shape()
    .ball(0.15 * size, 0.08 * size, 0.045 * size, color, {}, 12)
    .tube(0.001, 0.08 * size, 0.08 * size, color, { at: [-0.18 * size, 0, 0], rot: [0, 0, HALF], scale: [1, 1, 0.35] }, 4)
    .tube(0.001, 0.05 * size, 0.06 * size, color, { at: [0, 0.07 * size, 0], scale: [1.4, 1, 0.3] }, 4)
    .ball(0.015 * size, 0.015 * size, 0.01 * size, '#222222', { at: [0.09 * size, 0.02 * size, 0.04 * size] }, 6);
}

/** 紅白釣魚浮標，沿 y */
function bobber(s: Shape, r: number, at: [number, number, number]): void {
  s.ball(r, r, r, RED, { at }, 12).ball(r * 1.01, r * 0.5, r * 1.01, WHITE, { at: [at[0], at[1] - r * 0.5, at[2]] }, 12);
  s.tube(r * 0.12, r * 0.12, r * 0.8, WHITE, { at: [at[0], at[1] + r * 0.8, at[2]] }, 6);
}

/** 一捆繩子圈 */
function coil(s: Shape, r: number, at: [number, number, number]): void {
  for (let i = 0; i < 4; i++) s.ring(r - i * 0.02, 0.025, ROPE, { at: [at[0], at[1] + 0.02 + i * 0.03, at[2]], rot: FLAT });
}

/** 漁網格子，在 x-y 平面 */
function net(s: Shape, w: number, h: number, at: [number, number, number], cell = 0.1): void {
  for (let i = 0; i <= Math.round(w / cell); i++) s.box(0.012, h, 0.012, NET, { at: [at[0] - w / 2 + i * cell, at[1], at[2]] }, 0);
  for (let j = 0; j <= Math.round(h / cell); j++) s.box(w, 0.012, 0.012, NET, { at: [at[0], at[1] + j * cell, at[2]] }, 0);
}

// ---------- 座位 ----------

const DOCK_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'trestle', stool: 'stump', arm: 'log' },
  rug: [PLANK, PLANK2], frame: POST, cushion: NAVY, arm: POST, top: PLANK, edge: POST, leg: POST, stool: PLANK,
  back(s) {
    // 碼頭上三根粗木樁，中間用粗麻繩一段一段連起來，樁頂停著一隻海鷗
    for (const z of [-0.8, 0, 0.8]) s.tube(0.12, 0.13, 1.3 + Math.abs(z) * 0.1, POST, { at: [-0.5, 0.1, z] }, 12).tube(0.125, 0.125, 0.04, PLANK2, { at: [-0.5, 1.4 + Math.abs(z) * 0.1, z] }, 12);
    for (const [z0, z1] of [[-0.8, 0], [0, 0.8]] as const) for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      s.ball(0.04, 0.04, 0.04, ROPE, { at: [-0.5, 1.15 - Math.sin(t * Math.PI) * 0.18, z0 + (z1 - z0) * t] }, 6);
    }
    s.ball(0.1, 0.08, 0.07, WHITE, { at: [-0.5, 1.58, 0] }, 10).ball(0.05, 0.05, 0.05, WHITE, { at: [-0.42, 1.66, 0] }, 8).tube(0.001, 0.02, 0.06, YELLOW, { at: [-0.36, 1.66, 0], rot: [0, 0, -HALF] }, 6);
    s.ball(0.12, 0.03, 0.05, '#c0c8d4', { at: [-0.53, 1.6, 0], rot: [0, 0, 0.3] }, 8);
  },
  center: () => {
    const c = new Shape();
    coil(c, 0.05, [0, 0, 0]);
    return c;
  },
};

const FLOAT_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'drum', stool: 'round', arm: 'roll' },
  rug: [SEA2, WHITE], frame: NAVY, cushion: SEA2, arm: NAVY, top: WHITE, edge: NAVY, leg: NAVY, stool: YELLOW,
  back(s) {
    // 一張掛起來的漁網當靠背，網上綁著一顆顆彩色浮球
    for (const z of [-0.85, 0.85]) s.tube(0.04, 0.04, 1.4, POST, { at: [-0.5, 0.15, z] }, 8);
    s.tube(0.03, 0.03, 1.75, POST, { at: [-0.5, 1.5, -0.875], rot: FLAT }, 8);
    const n = new Shape();
    net(n, 1.6, 1.1, [0, 0, 0], 0.13);
    s.put(n, { at: [-0.5, 0.4, 0], rot: [0, HALF, 0] });
    for (let i = 0; i < 6; i++) s.ball(0.12, 0.12, 0.12, [RED, YELLOW, WHITE, '#ff8a3a', SEA2, RED][i]!, { at: [-0.48, 0.65 + (i % 2) * 0.35, -0.65 + i * 0.26] }, 12);
  },
  center: () => {
    const c = new Shape();
    bobber(c, 0.035, [0, 0.035, 0]);
    return c;
  },
};

const NET_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [NAVY, SEA2], top: PLANK, edge: NAVY, leg: POST,
  chair(s) {
    // 倒扣的木魚桶當座位，椅背是一張綁在兩根竹竿上的小漁網
    s.tube(0.25, 0.27, 0.42, PLANK, {}, 14);
    for (const y of [0.08, 0.34]) s.ring(0.265, 0.02, STEEL, { at: [0, y, 0], rot: FLAT });
    s.tube(0.255, 0.255, 0.04, NAVY, { at: [0, 0.42, 0] }, 14);
    for (const z of [-0.22, 0.22]) s.tube(0.02, 0.02, 0.95, '#c8a060', { at: [-0.22, 0.4, z] }, 6);
    const n = new Shape();
    net(n, 0.44, 0.5, [0, 0, 0], 0.08);
    s.put(n, { at: [-0.22, 0.75, 0], rot: [0, HALF, 0] });
    s.put(fish(0.8, '#9fd8ff'), { at: [-0.19, 0.95, 0], rot: [0, -HALF, 0.3] });
  },
  center: () => new Shape().put(fish(0.4), { at: [0, 0.03, 0] }),
};

const TRAP_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'oval' },
  rug: [RED, WHITE], top: WHITE, edge: RED, leg: NAVY,
  chair(s) {
    // 木條龍蝦籠做的椅子：圓拱形的籠身，椅背上趴著一隻紅龍蝦
    s.box(0.5, 0.08, 0.5, PLANK2, {}, 0.02).box(0.5, 0.06, 0.5, NAVY, { at: [0, 0.38, 0] }, 0.02);
    for (let i = 0; i < 5; i++) s.box(0.04, 0.38, 0.04, PLANK, { at: [-0.22 + i * 0.11, 0.02, 0.23] }, 0.01).box(0.04, 0.38, 0.04, PLANK, { at: [-0.22 + i * 0.11, 0.02, -0.23] }, 0.01);
    for (let i = 0; i < 4; i++) s.ring(0.25, 0.025, PLANK, { at: [-0.22, 0.42, -0.21 + i * 0.14], rot: [0, 0, HALF] }, Math.PI);
    for (const y of [0.55, 0.65]) s.box(0.02, 0.02, 0.5, ROPE, { at: [-0.22, y, 0] }, 0);
    const lob = new Shape().ball(0.06, 0.06, 0.18, RED, {}, 10).ball(0.05, 0.04, 0.05, RED, { at: [0, 0, 0.2] }, 8);
    for (const x of [-1, 1]) lob.ball(0.05, 0.03, 0.07, RED, { at: [x * 0.1, 0, -0.22], rot: [0, x * 0.4, 0] }, 8).tube(0.012, 0.012, 0.12, RED, { at: [x * 0.04, 0, -0.15], rot: [HALF, 0, x * 0.6] }, 4);
    s.put(lob, { at: [-0.15, 0.85, 0], rot: [0, 0, HALF] });
  },
  center: () => new Shape().tube(0.04, 0.04, 0.06, '#e6f2ff', {}, 10).ball(0.02, 0.02, 0.02, YELLOW, { at: [0, 0.06, 0] }, 6),
};

// ---------- 全部 23 件 ----------

export const FISHING_MODELS: Record<FishingKind, Build> = {
  dockSeat: (s) => seatSet(s, DOCK_SEAT),
  floatSeat: (s) => seatSet(s, FLOAT_SEAT),
  netDining: (s) => diningSet(s, NET_DINING),
  trapDining: (s) => diningSet(s, TRAP_DINING),

  boardwalkRug(s) {
    // 一塊碼頭木棧板地毯：一條條木板，邊上釘著小鐵釘，一角放著繩圈
    for (let i = 0; i < 8; i++) s.box(0.27, 0.03, 1.6, i % 2 ? PLANK : PLANK2, { at: [-0.95 + i * 0.27, 0, 0] }, 0.01);
    for (let i = 0; i < 8; i++) for (const z of [-0.7, 0.7]) s.ball(0.015, 0.008, 0.015, STEEL, { at: [-0.95 + i * 0.27, 0.035, z] }, 4);
    coil(s, 0.15, [0.7, 0.03, 0.45]);
  },
  rippleRug(s) {
    // 藍色水面圓毯，一圈圈漣漪往外擴，中間一個紅白浮標
    disc(s, 1.0, 1.0, SEA, 0, 0, 0.02);
    for (let i = 1; i < 5; i++) s.ring(i * 0.2, 0.015, SEA2, { at: [0, 0.025, 0], rot: FLAT });
    bobber(s, 0.08, [0, 0.08, 0]);
    s.put(fish(1.2), { at: [0.55, 0.03, -0.35], rot: [-HALF, 0, 0.5] });
  },

  reedPot(s) {
    // 長方木箱裡種著高高的蘆葦，頂上是咖啡色的蒲棒
    s.box(0.7, 0.3, 0.35, PLANK2, {}, 0.02);
    for (let i = 0; i < 9; i++) {
      const [x, z, h] = [-0.28 + i * 0.07, (i % 3) * 0.08 - 0.08, 0.9 + (i % 4) * 0.15];
      s.tube(0.008, 0.012, h, '#6fae4a', { at: [x, 0.3, z], rot: [0, 0, (i - 4) * 0.03] }, 4);
      if (i % 2 === 0) s.tube(0.03, 0.03, 0.15, '#7a4a2a', { at: [x - (i - 4) * 0.03 * h, 0.3 + h - 0.05, z] }, 8);
      else s.ball(0.12, 0.012, 0.025, '#7fc05a', { at: [x + 0.05, 0.3 + h * 0.6, z], rot: [0, 0, 0.8] }, 5);
    }
  },
  lilyBarrel(s) {
    // 半個木桶裝滿水，水面浮著睡蓮葉和一朵粉紅睡蓮
    s.tube(0.4, 0.35, 0.45, PLANK, {}, 16);
    for (const y of [0.08, 0.38]) s.ring(0.4 - y * 0.08, 0.025, STEEL, { at: [0, y, 0], rot: FLAT });
    s.tube(0.37, 0.37, 0.02, SEA2, { at: [0, 0.42, 0] }, 16);
    for (const [x, z, r] of [[-0.12, 0.1, 0.14], [0.15, -0.08, 0.12], [0.05, 0.2, 0.09]] as const) s.tube(r, r, 0.015, '#4fae5a', { at: [x, 0.44, z] }, 12);
    for (let i = 0; i < 6; i++) s.ball(0.05, 0.03, 0.025, '#ffb3c4', { at: [-0.1 + Math.cos(i) * 0.04, 0.48, -0.1 + Math.sin(i) * 0.04], rot: [0, -i, 0.6] }, 6);
    s.ball(0.025, 0.025, 0.025, YELLOW, { at: [-0.1, 0.5, -0.1] }, 6);
  },

  rodLamp(s, glow) {
    // 一根彎彎的釣竿插在木桶裡，釣線尾端吊著一顆浮標形狀的燈
    s.tube(0.2, 0.18, 0.35, PLANK, {}, 14).ring(0.2, 0.02, STEEL, { at: [0, 0.3, 0], rot: FLAT });
    const pts: [number, number][] = [[0, 0.3], [0.08, 1.0], [0.3, 1.55], [0.6, 1.85], [0.9, 1.92]];
    for (let i = 0; i < 4; i++) {
      const [[px, py], [qx, qy]] = [pts[i]!, pts[i + 1]!];
      s.tube(0.028 - i * 0.005, 0.028 - i * 0.005, Math.hypot(qx - px, qy - py), i === 0 ? '#3a3a40' : '#c8a060', { at: [px, py, 0], rot: [0, 0, Math.atan2(-(qx - px), qy - py)] }, 6);
    }
    s.tube(0.05, 0.05, 0.06, STEEL, { at: [0.05, 0.6, 0.03], rot: FLAT }, 10);
    s.tube(0.003, 0.003, 0.5, '#888888', { at: [0.9, 1.42, 0] }, 3);
    glow.ball(0.1, 0.1, 0.1, WHITE, { at: [0.9, 1.3, 0] }, 12);
    s.ball(0.105, 0.05, 0.105, RED, { at: [0.9, 1.38, 0] }, 12).tube(0.012, 0.012, 0.1, RED, { at: [0.9, 1.4, 0] }, 6);
  },
  buoyLamp(s, glow) {
    // 海上的航標浮筒：黃色圓浮體，上面四根鐵架撐起一個燈籠，掛著號碼牌
    s.tube(0.45, 0.35, 0.3, YELLOW, {}, 20).ball(0.45, 0.12, 0.45, YELLOW, { at: [0, 0.3, 0] }, 20);
    s.ring(0.42, 0.04, '#3a3a40', { at: [0, 0.12, 0], rot: FLAT });
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      s.tube(0.025, 0.025, 1.0, '#3a3a40', { at: [Math.cos(a) * 0.3, 0.35, Math.sin(a) * 0.3], rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] }, 6);
    }
    for (const y of [0.75, 1.1]) s.ring(0.22 - (y - 0.75) * 0.3, 0.015, '#3a3a40', { at: [0, y, 0], rot: FLAT });
    s.box(0.35, 0.25, 0.02, WHITE, { at: [0, 0.6, 0.25] }, 0.02).box(0.12, 0.12, 0.005, NAVY, { at: [0, 0.66, 0.265] }, 0.01);
    s.tube(0.12, 0.12, 0.04, '#3a3a40', { at: [0, 1.3, 0] }, 12);
    glow.ball(0.1, 0.13, 0.1, WHITE, { at: [0, 1.45, 0] }, 12);
    s.tube(0.001, 0.13, 0.12, RED, { at: [0, 1.58, 0] }, 12);
  },

  tackleShelf(s, _glow, deco) {
    // 釣具櫃：下面一格格小抽屜，上面兩層開放架，側邊靠著釣竿、掛著抄網
    s.box(1.2, 0.5, 0.5, NAVY, {}, 0.04);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) s.box(0.25, 0.17, 0.02, PLANK, { at: [-0.42 + c * 0.28, 0.06 + r * 0.21, 0.25] }, 0.02).ball(0.02, 0.02, 0.02, STEEL, { at: [-0.42 + c * 0.28, 0.15 + r * 0.21, 0.27] }, 4);
    s.box(1.2, 1.2, 0.06, '#1a3050', { at: [0, 0.5, -0.22] }, 0.02);
    for (const x of [-0.58, 0.58]) s.box(0.06, 1.2, 0.5, NAVY, { at: [x, 0.5, 0] }, 0.02);
    for (const y of [0.5, 1.05]) s.box(1.12, 0.05, 0.45, PLANK, { at: [0, y, 0] }, 0.01);
    s.box(1.28, 0.1, 0.55, PLANK2, { at: [0, 1.7, 0] }, 0.02);
    for (let i = 0; i < 2; i++) s.tube(0.012, 0.012, 1.6, '#c8a060', { at: [0.66 + i * 0.04, 0, -0.1 + i * 0.12], rot: [0, 0, -0.05] }, 5);
    s.ring(0.15, 0.015, STEEL, { at: [-0.68, 1.1, 0], rot: [0, HALF, 0] }).tube(0.012, 0.012, 0.5, '#c8a060', { at: [-0.68, 0.45, 0] }, 5);
    deco.put(new Shape().box(0.25, 0.1, 0.18, '#4fae5a', {}, 0.02), { at: [-0.25, 1.1, 0.05] }).put(new Shape().tube(0.07, 0.07, 0.12, RED, {}, 10), { at: [0.25, 1.1, 0.05] });
  },
  iceCounter(s, _glow, deco) {
    // 魚市場的冰台：斜斜的不鏽鋼台面鋪滿碎冰，擺著幾條魚，前面掛著價格牌
    s.box(1.4, 0.7, 0.7, STEEL, {}, 0.03);
    s.box(1.4, 0.06, 0.7, '#d8e0ea', { at: [0, 0.7, 0], rot: [0.15, 0, 0] }, 0.02);
    for (let i = 0; i < 40; i++) s.box(0.06, 0.04, 0.06, ['#e8f6ff', '#d0ecff', WHITE][i % 3]!, { at: [-0.62 + (i % 10) * 0.14, 0.76 + Math.floor(i / 10) * 0.02, -0.25 + Math.floor(i / 10) * 0.15], rot: [0.15, i, 0] }, 0.01);
    for (let i = 0; i < 3; i++) s.box(0.2, 0.12, 0.01, WHITE, { at: [-0.45 + i * 0.45, 0.45, 0.36] }, 0.02).box(0.1, 0.03, 0.005, RED, { at: [-0.45 + i * 0.45, 0.5, 0.366] }, 0);
    s.tube(0.05, 0.05, 1.1, STEEL, { at: [-0.65, 0.7, -0.33] }, 6).tube(0.05, 0.05, 1.1, STEEL, { at: [0.65, 0.7, -0.33] }, 6);
    for (let i = 0; i < 6; i++) s.box(0.23, 0.04, 0.6, i % 2 ? WHITE : SEA, { at: [-0.58 + i * 0.23, 1.8, -0.05], rot: [-0.2, 0, 0] }, 0.01);
    for (let i = 0; i < 3; i++) deco.put(fish(1.3, [FISH, '#9fd8ff', '#c0c8d4'][i]!), { at: [-0.35 + i * 0.35, 0.84, 0.05], rot: [-HALF + 0.15, 0, 0.3] });
  },

  bobberRock(s) {
    // 一顆超大的紅白浮標躺在弧形底座上，可以前後搖
    s.ball(0.45, 0.45, 0.45, RED, { at: [0, 0.5, 0] }, 20).ball(0.455, 0.22, 0.455, WHITE, { at: [0, 0.32, 0] }, 20);
    s.ring(0.455, 0.03, NAVY, { at: [0, 0.45, 0], rot: FLAT });
    s.tube(0.04, 0.04, 0.35, WHITE, { at: [0, 0.9, 0] }, 8).ball(0.06, 0.06, 0.06, YELLOW, { at: [0, 1.25, 0] }, 8);
    s.box(0.4, 0.06, 0.4, '#ffe6b0', { at: [0, 0.9, 0] }, 0.03);
    for (const z of [-0.3, 0.3]) s.ring(0.9, 0.04, POST, { at: [0, 0.9, z], rot: [0, 0, -HALF - 0.45] }, 0.9);
  },
  bigCatch(s) {
    // 一條跳出水面的大魚雕像，旁邊插著釣竿，水花濺起來
    disc(s, 0.7, 0.45, SEA, 0, 0, 0.12);
    for (let i = 0; i < 8; i++) s.ball(0.08, 0.12, 0.08, SEA2, { at: [Math.cos(i * 0.8) * 0.35, 0.18 + (i % 3) * 0.05, Math.sin(i * 0.8) * 0.22] }, 8);
    s.put(fish(5.5, '#4fbfe8'), { at: [0.05, 1.1, 0], rot: [0, 0, 0.7] });
    s.ring(0.14, 0.04, '#ffb36b', { at: [0.05, 1.1, 0.25] }, Math.PI);
    s.tube(0.025, 0.025, 1.8, '#c8a060', { at: [-0.6, 0.1, -0.2], rot: [0, 0, -0.4] }, 6);
    s.tube(0.003, 0.003, 0.7, '#888888', { at: [0.1, 1.25, -0.2], rot: [0, 0, 1.1] }, 3);
  },

  rodRack(s) {
    // 牆上的木頭釣竿架，橫放兩支釣竿，下面勾著一個抄網
    for (const x of [-0.45, 0.45]) s.box(0.08, 0.5, 0.15, PLANK2, { at: [x, 0.2, 0.07] }, 0.02);
    for (const [y, c] of [[0.6, '#c8a060'], [0.4, NAVY]] as const) {
      s.tube(0.018, 0.012, 1.3, c, { at: [-0.65, y, 0.15], rot: [0, 0, -HALF] }, 6);
      s.tube(0.04, 0.04, 0.05, STEEL, { at: [-0.4, y, 0.18], rot: FLAT }, 10);
    }
    s.ring(0.13, 0.012, STEEL, { at: [0.15, 0.08, 0.1] });
    s.ball(0.12, 0.12, 0.05, NET, { at: [0.15, 0.03, 0.12] }, 8);
  },
  netWall(s) {
    // 一張漁網掛在牆上，網上卡著海星、貝殼和一顆浮球
    const n = new Shape();
    net(n, 1.2, 0.8, [0, 0, 0], 0.12);
    s.put(n, { at: [0, 0.05, 0.05] });
    for (let i = 0; i < 6; i++) s.ball(0.05, 0.05, 0.05, POST, { at: [-0.6 + i * 0.24, 0.85 - Math.sin((i / 5) * Math.PI) * 0.06, 0.05] }, 6);
    const st = new Shape();
    ring(5, (a) => st.ball(0.06, 0.02, 0.02, '#ff8a6a', { at: [Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0], rot: [0, 0, a] }, 6));
    s.put(st, { at: [-0.3, 0.5, 0.08] });
    s.ball(0.06, 0.05, 0.02, '#ffe6d0', { at: [0.25, 0.3, 0.08] }, 8).ball(0.1, 0.1, 0.1, YELLOW, { at: [0.35, 0.62, 0.1] }, 10);
  },
  trophyFish(s) {
    // 木盾牌上釘著一條大魚標本，下面一塊小金牌
    s.tube(0.4, 0.4, 0.04, PLANK2, { at: [0, 0.45, 0], rot: FLAT, scale: [1.4, 1, 1] }, 6);
    s.put(fish(3.2, '#5fa8d8'), { at: [0, 0.48, 0.08], rot: [0, 0, 0.15] });
    s.box(0.25, 0.06, 0.01, YELLOW, { at: [0, 0.15, 0.05] }, 0.01);
  },

  baitTin(s) {
    // 圓鐵罐魚餌盒，蓋子打開，裡面一格格彩色假餌
    s.tube(0.12, 0.12, 0.08, SEA, {}, 16).tube(0.115, 0.115, 0.005, '#d8e0ea', { at: [0, 0.075, 0] }, 16);
    for (let i = 0; i < 6; i++) s.ball(0.025, 0.012, 0.04, [RED, YELLOW, '#4fae5a', '#ff8fb8', '#9fd8ff', WHITE][i]!, { at: [Math.cos(i) * 0.06, 0.085, Math.sin(i) * 0.06], rot: [0, -i, 0] }, 6);
    s.tube(0.12, 0.12, 0.02, SEA, { at: [0, 0.12, -0.14], rot: [-1.2, 0, 0] }, 16);
  },
  reelStand(s) {
    // 木座上立著一個大大的捲線器，線捲著，旁邊垂下一個鉤子
    s.box(0.25, 0.04, 0.18, PLANK2, {}, 0.01).box(0.04, 0.15, 0.04, STEEL, { at: [0, 0.04, 0] }, 0.01);
    s.tube(0.1, 0.1, 0.06, STEEL, { at: [0, 0.27, -0.03], rot: FLAT }, 16).tube(0.07, 0.07, 0.065, '#4fae5a', { at: [0, 0.27, -0.03], rot: FLAT }, 16);
    s.box(0.12, 0.02, 0.02, '#3a3a40', { at: [0.05, 0.27, 0.06], rot: [0, 0, 0.4] }, 0.005).ball(0.02, 0.02, 0.02, RED, { at: [0.1, 0.31, 0.06] }, 6);
    s.ring(0.02, 0.004, STEEL, { at: [-0.1, 0.12, 0] }, Math.PI * 1.4);
  },
  taiyakiPlate(s) {
    // 長盤上擺著三個魚形鯛魚燒，烤得金黃
    s.box(0.4, 0.02, 0.18, WHITE, {}, 0.02).box(0.42, 0.01, 0.2, NAVY, {}, 0.02);
    for (let i = 0; i < 3; i++) s.put(fish(0.55, '#d99a4a'), { at: [-0.12 + i * 0.12, 0.04, 0], rot: [-HALF, 0, 0.3] });
  },

  creelBed(s) {
    // 編織魚簍當貓窩：圓圓的籃身，蓋子掀開，裡面鋪條紋軟墊，籃邊掛一條布魚
    s.tube(0.42, 0.38, 0.35, '#c8a060', {}, 18);
    for (let i = 0; i < 5; i++) s.ring(0.41 - i * 0.008, 0.012, '#a07a40', { at: [0, 0.04 + i * 0.07, 0], rot: FLAT });
    s.ball(0.36, 0.06, 0.36, '#ffe6b0', { at: [0, 0.32, 0] }, 14);
    for (let i = 0; i < 3; i++) s.box(0.5, 0.065, 0.06, i % 2 ? WHITE : SEA2, { at: [0, 0.32, -0.15 + i * 0.15] }, 0.02);
    s.tube(0.42, 0.42, 0.04, '#c8a060', { at: [-0.3, 0.45, 0], rot: [0, 0, 1.2] }, 18);
    s.put(fish(1.1, '#9fd8ff'), { at: [0.35, 0.2, 0.28], rot: [0, -0.6, -1.2] });
  },
  dockHut(s) {
    // 碼頭邊的小木屋狗窩：藍色木板牆、斜屋頂，前面一小段棧板陽台和繩圈
    s.box(0.75, 0.7, 0.8, NAVY, { at: [-0.25, 0, 0] }, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.76, 0.02, 0.81, '#1a3050', { at: [-0.25, 0.12 + i * 0.13, 0] }, 0);
    s.box(0.02, 0.45, 0.35, '#1a2030', { at: [0.13, 0.02, 0] }, 0.1);
    s.box(1.0, 0.06, 0.95, RED, { at: [-0.25, 0.75, 0], rot: [0, 0, 0.15] }, 0.02);
    for (let i = 0; i < 5; i++) s.box(0.12, 0.05, 0.85, i % 2 ? PLANK : PLANK2, { at: [0.22 + i * 0.13, 0, 0] }, 0.01);
    for (const z of [-0.4, 0.4]) s.tube(0.04, 0.04, 0.4, POST, { at: [0.82, 0, z] }, 8);
    coil(s, 0.1, [0.7, 0.05, 0.3]);
  },

  gullPost(s, _glow, _deco, move) {
    // 碼頭邊的大木樁上掛著救生圈，三隻海鷗繞著樁頂一直飛
    s.box(1.6, 0.15, 1.6, PLANK, {}, 0.02);
    for (let i = 0; i < 6; i++) s.box(0.27, 0.16, 1.6, i % 2 ? PLANK : PLANK2, { at: [-0.67 + i * 0.27, 0, 0] }, 0.01);
    s.tube(0.2, 0.22, 2.1, POST, { at: [0, 0.15, 0] }, 14).tube(0.21, 0.21, 0.05, PLANK2, { at: [0, 2.25, 0] }, 14);
    for (const y of [0.6, 1.5]) s.ring(0.22, 0.03, ROPE, { at: [0, y, 0], rot: FLAT });
    s.ring(0.25, 0.07, WHITE, { at: [0, 1.05, 0.25] });
    for (let i = 0; i < 4; i++) s.box(0.1, 0.12, 0.1, RED, { at: [Math.cos((i * Math.PI) / 2 + Math.PI / 4) * 0.25, 0.99 + Math.sin((i * Math.PI) / 2 + Math.PI / 4) * 0.25, 0.25] }, 0.02);
    coil(s, 0.2, [0.5, 0.15, 0.4]);
    ring(3, (a, i) => {
      const g = new Shape().ball(0.12, 0.08, 0.07, WHITE, {}, 10).ball(0.06, 0.06, 0.06, WHITE, { at: [0.1, 0.06, 0] }, 8).tube(0.001, 0.025, 0.07, YELLOW, { at: [0.17, 0.06, 0], rot: [0, 0, -HALF] }, 6);
      for (const z of [-1, 1]) g.ball(0.18, 0.02, 0.06, '#c0c8d4', { at: [-0.02, 0.06, z * 0.14], rot: [z * 0.4, 0, 0] }, 8);
      move.put(g, { at: [Math.cos(a) * 0.8, 2.3 + i * 0.15, Math.sin(a) * 0.8], rot: [0, -a - HALF, 0] });
    });
  },
};
