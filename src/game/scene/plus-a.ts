// 第二輪家具（一）：草莓甜點屋、星空月夜、森林樹屋、和風茶屋、天空雲朵各補 9 件——
// 兩組桌椅、兩件牆面、兩件吧台小物、兩件寵物用品和一件會動的大型擺設，每件外形都不同。
// 大型擺設會動的部分畫在 move 裡，原點是 furniture.ts 寫的 motion.at。
import type { ForestPlusKind, SkyPlusKind, StarPlusKind, SweetPlusKind, TeaPlusKind } from '../furniture.ts';
import { GOLD, WHITE, crescent, glassJar, ring, star, type Build } from './parts.ts';
import { diningSet, type DiningLook } from './seats.ts';
import { Shape } from './shape.ts';
import { longHand, shortHand, swing, turntable } from './stirring.ts';

const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];
const FACE_X: [number, number, number] = [0, HALF, 0];

// ---------- 草莓甜點屋 ----------

const RED = '#ff3355';
const PINK = '#ff8fb3';
const PALE = '#ffd3e0';
const CREAM = '#fff6e6';
const CHOCO = '#6b3420';
const BISCUIT = '#e8a654';
const MINT = '#5fd6c3';
const LEAF = '#3fbf5a';
const SPRINKLES = [RED, '#ffd23f', MINT, '#8f7bff', '#ff9a3d', WHITE];

/** 一顆馬卡龍，底在原點 */
function macaron(s: Shape, r: number, color: string, at: [number, number, number], rot: [number, number, number] = [0, 0, 0]): void {
  const m = new Shape().ball(r, r * 0.3, r, color, { at: [0, r * 0.3, 0] }, 16).tube(r * 0.92, r * 0.92, r * 0.18, CREAM, { at: [0, r * 0.45, 0] }, 18).ball(r, r * 0.3, r, color, { at: [0, r * 0.85, 0] }, 16);
  s.put(m, { at, rot });
}

/** 撒在面上的彩色糖針 */
function sprinkle(s: Shape, count: number, radius: number, y: number, rx = radius): void {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4;
    const d = 0.55 + ((i * 37) % 10) / 22;
    s.box(0.05, 0.015, 0.015, SPRINKLES[i % SPRINKLES.length]!, { at: [Math.cos(a) * rx * d, y, Math.sin(a) * radius * d], rot: [0, a * 1.7, 0] }, 0.005);
  }
}

const MACARON_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'pedestal' },
  rug: [PINK, PALE], top: CREAM, edge: PINK, leg: GOLD,
  chair(s) {
    // 金色短腳上放一顆大馬卡龍當座墊，背後再立一顆薄荷色的當靠背
    s.tube(0.07, 0.1, 0.13, GOLD, {}, 12);
    macaron(s, 0.33, PINK, [0, 0.12, 0]);
    macaron(s, 0.36, MINT, [-0.3, 0.84, 0], [0, 0, HALF]);
    s.tube(0.03, 0.03, 0.35, GOLD, { at: [-0.3, 0.42, 0] }, 8);
  },
  center: () => {
    const c = new Shape();
    macaron(c, 0.06, PINK, [0, 0, 0]);
    macaron(c, 0.05, MINT, [0, 0.06, 0]);
    macaron(c, 0.04, '#c9a7ff', [0, 0.11, 0]);
    return c;
  },
};

const DONUT_DINING: DiningLook = {
  forms: { rug: 'round', table: 'four' },
  rug: [CHOCO, PINK], top: PALE, edge: CHOCO, leg: CREAM,
  chair(s) {
    // 甜甜圈座墊放在四根拐杖糖腳上，靠背是一個直立的巧克力甜甜圈
    for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] as const) {
      s.tube(0.035, 0.035, 0.36, WHITE, { at: [x, 0, z] }, 8);
      for (const y of [0.06, 0.18, 0.3]) s.tube(0.037, 0.037, 0.04, RED, { at: [x, y, z] }, 8);
    }
    s.ring(0.24, 0.1, BISCUIT, { at: [0, 0.4, 0], rot: FLAT }).ring(0.24, 0.085, PINK, { at: [0, 0.44, 0], rot: FLAT, scale: [1, 1, 0.8] });
    s.tube(0.17, 0.17, 0.08, CREAM, { at: [0, 0.38, 0] }, 16);
    sprinkle(s, 14, 0.26, 0.5);
    s.ring(0.3, 0.11, BISCUIT, { at: [-0.3, 0.92, 0], rot: FACE_X }).ring(0.3, 0.095, CHOCO, { at: [-0.27, 0.92, 0], rot: FACE_X, scale: [1, 1, 0.8] });
    for (let i = 0; i < 9; i++) s.box(0.015, 0.05, 0.015, SPRINKLES[i % 6]!, { at: [-0.18, 0.92 + Math.sin(i * 0.7) * 0.3, Math.cos(i * 0.7) * 0.3], rot: [i, 0, 0] }, 0.005);
  },
  center: () => new Shape().ring(0.05, 0.025, BISCUIT, { rot: FLAT, at: [0, 0.03, 0] }).ring(0.05, 0.02, PINK, { rot: FLAT, at: [0, 0.045, 0] }),
};

export const SWEET_PLUS_MODELS: Record<SweetPlusKind, Build> = {
  macaronDining: (s) => diningSet(s, MACARON_DINING),
  donutDining: (s) => diningSet(s, DONUT_DINING),

  cakeClock(s) {
    // 正面看是一顆圓蛋糕：奶油鐘面、粉紅糖霜往下流，頂上插三根蠟燭
    s.tube(0.4, 0.4, 0.08, BISCUIT, { at: [0, 0.4, 0], rot: FLAT }, 28).tube(0.34, 0.34, 0.1, CREAM, { at: [0, 0.4, 0], rot: FLAT }, 28);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 0.15 + (i / 8) * Math.PI * 0.7;
      s.ball(0.07, 0.1, 0.05, PINK, { at: [Math.cos(a) * 0.38, 0.4 + Math.sin(a) * 0.36, 0.07] }, 8);
    }
    for (let i = 0; i < 12; i++) s.box(0.02, i % 3 ? 0.03 : 0.06, 0.01, CHOCO, { at: [Math.sin((i * Math.PI) / 6) * 0.29, 0.4 + Math.cos((i * Math.PI) / 6) * 0.29, 0.1], rot: [0, 0, -(i * Math.PI) / 6] }, 0);
    s.box(0.025, 0.2, 0.015, CHOCO, { at: [0, 0.4, 0.11], rot: [0, 0, -0.6] }, 0.005).stir(longHand([0, 0.4, 0.11])).box(0.025, 0.14, 0.015, RED, { at: [0, 0.4, 0.12], rot: [0, 0, 2] }, 0.005).stir(shortHand([0, 0.4, 0.12]));
    for (const x of [-0.14, 0, 0.14]) s.tube(0.02, 0.02, 0.14, [MINT, PINK, '#ffd23f'][Math.round(x * 7 + 1)]!, { at: [x, 0.76, 0.04] }, 8).ball(0.025, 0.04, 0.025, '#ffb02e', { at: [x, 0.93, 0.04] }, 6);
  },
  berryWreath(s) {
    // 葉子圍成一圈，上面間隔著草莓，底下綁一個粉紅蝴蝶結
    ring(16, (a) => s.ball(0.1, 0.06, 0.04, a % 0.8 < 0.4 ? LEAF : '#6fdc7c', { at: [Math.cos(a) * 0.32, 0.4 + Math.sin(a) * 0.32, 0.03], rot: [0, 0, a + 0.6] }, 8));
    ring(7, (a) => {
      s.ball(0.07, 0.08, 0.06, RED, { at: [Math.cos(a + 0.2) * 0.33, 0.4 + Math.sin(a + 0.2) * 0.33, 0.08] }, 10);
      s.ball(0.04, 0.02, 0.03, LEAF, { at: [Math.cos(a + 0.2) * 0.33, 0.48 + Math.sin(a + 0.2) * 0.33, 0.08] }, 6);
    });
    for (const side of [-1, 1]) s.ball(0.1, 0.06, 0.03, PINK, { at: [side * 0.09, 0.08, 0.1], rot: [0, 0, side * 0.4] }, 10).box(0.04, 0.16, 0.02, PINK, { at: [side * 0.05, -0.08, 0.1], rot: [0, 0, side * 0.3] }, 0.01);
    s.ball(0.04, 0.04, 0.04, RED, { at: [0, 0.08, 0.13] }, 8);
  },
  macaronTower(s) {
    // 金色蛋糕架上，馬卡龍一圈圈堆成尖塔
    s.tube(0.15, 0.15, 0.015, GOLD, {}, 18).tube(0.02, 0.02, 0.06, GOLD, {}, 6);
    for (let layer = 0; layer < 6; layer++) {
      const r = 0.13 - layer * 0.02;
      const n = Math.max(1, 8 - layer);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + layer * 0.4;
        macaron(s, 0.04, [PINK, MINT, '#c9a7ff', '#ffd23f'][(i + layer) % 4]!, [Math.cos(a) * (n > 1 ? r : 0), 0.07 + layer * 0.07, Math.sin(a) * (n > 1 ? r : 0)], [HALF * 0.9, 0, a]);
      }
    }
    s.ball(0.03, 0.03, 0.03, RED, { at: [0, 0.5, 0] }, 8);
  },
  cookieJar(s) {
    // 玻璃罐裡疊著餅乾，蓋子是一顆小熊頭
    glassJar(s, 0.13, 0.27);
    s.tube(0.14, 0.14, 0.03, BISCUIT, { at: [0, 0.27, 0] }, 18);
    for (let i = 0; i < 5; i++) s.tube(0.07, 0.07, 0.025, i % 2 ? CHOCO : BISCUIT, { at: [((i * 3) % 5) * 0.02 - 0.04, 0.02 + i * 0.045, 0.02], rot: [0.3, i, 0] }, 12);
    s.ball(0.1, 0.08, 0.09, BISCUIT, { at: [0, 0.35, 0] }, 12);
    for (const side of [-1, 1]) s.ball(0.035, 0.035, 0.02, BISCUIT, { at: [side * 0.08, 0.42, 0] }, 8);
    s.ball(0.035, 0.025, 0.02, CREAM, { at: [0, 0.33, 0.08] }, 8).ball(0.01, 0.01, 0.01, CHOCO, { at: [0, 0.345, 0.1] }, 6);
  },

  cupcakeBed(s) {
    // 杯子蛋糕的紙杯做成窩，背後一大團奶油當遮篷，頂上一顆櫻桃
    ring(16, (a, i) => s.box(0.1, 0.32, 0.06, i % 2 ? PINK : WHITE, { at: [Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38], rot: [0, -a + HALF, -0.12] }, 0.02));
    s.tube(0.36, 0.34, 0.16, PALE, {}, 20).tube(0.32, 0.32, 0.04, CREAM, { at: [0, 0.14, 0] }, 20);
    for (const [x, y, r] of [[-0.18, 0.42, 0.22], [0.08, 0.5, 0.2], [-0.05, 0.62, 0.15], [0.24, 0.38, 0.14]] as const) s.ball(r, r * 0.8, r * 0.75, CREAM, { at: [x, y, -0.25] }, 12);
    s.ball(0.07, 0.07, 0.07, RED, { at: [-0.05, 0.76, -0.25] }, 10).tube(0.006, 0.006, 0.1, LEAF, { at: [-0.05, 0.8, -0.25], rot: [0, 0, -0.4] }, 4);
    sprinkle(s, 10, 0.2, 0.55, 0.28);
  },
  donutCushion(s) {
    // 平放的大甜甜圈，粉紅糖霜和糖針，中間的洞填了軟墊
    s.ring(0.38, 0.14, BISCUIT, { at: [0, 0.14, 0], rot: FLAT }).ring(0.38, 0.11, PINK, { at: [0, 0.19, 0], rot: FLAT, scale: [1, 1, 0.75] });
    s.tube(0.27, 0.27, 0.13, CREAM, { at: [0, 0.02, 0] }, 20);
    for (let i = 0; i < 6; i++) s.ball(0.06, 0.07, 0.04, PINK, { at: [Math.cos(i * 1.05) * 0.5, 0.12, Math.sin(i * 1.05) * 0.5] }, 8);
    ring(22, (a, i) => s.box(0.06, 0.018, 0.018, SPRINKLES[i % 6]!, { at: [Math.cos(a) * (0.33 + (i % 3) * 0.05), 0.27, Math.sin(a) * (0.33 + (i % 3) * 0.05)], rot: [0, a * 3, 0] }, 0.005));
  },
  cakeWheel(s, _glow, _deco, move) {
    // 草莓台座上兩支 A 字支架，轉輪掛著一個個杯子蛋糕車廂
    s.box(2, 0.22, 1.1, PINK, {}, 0.08).box(1.9, 0.04, 1.0, CREAM, { at: [0, 0.22, 0] }, 0.02);
    for (let i = 0; i < 10; i++) s.ball(0.06, 0.06, 0.05, CREAM, { at: [-0.9 + i * 0.2, 0.18, 0.56] }, 8);
    for (const side of [-1, 1]) {
      s.box(0.08, 1.35, 0.08, WHITE, { at: [side * 0.42, 0.22, -0.15], rot: [0, 0, side * 0.33] }, 0.03);
      s.box(0.08, 1.35, 0.08, WHITE, { at: [side * -0.02, 0.22, -0.15], rot: [0, 0, side * -0.02] }, 0.03);
    }
    s.ball(0.1, 0.1, 0.1, GOLD, { at: [0, 1.4, -0.12] }, 12);
    move.ring(0.95, 0.04, RED).ring(0.6, 0.03, PINK).tube(0.12, 0.12, 0.12, GOLD, { rot: FLAT, at: [0, 0, -0.06] }, 14);
    ring(8, (a) => move.box(0.04, 0.95, 0.04, WHITE, { rot: [0, 0, a] }, 0.01));
    ring(6, (a, i) => {
      const [x, y] = [Math.cos(a) * 0.9, Math.sin(a) * 0.9];
      move.tube(0.13, 0.09, 0.14, [PINK, MINT, '#ffd23f'][i % 3]!, { at: [x, y - 0.18, 0.02] }, 12).ball(0.14, 0.1, 0.14, CREAM, { at: [x, y - 0.02, 0.02] }, 10);
      move.ball(0.04, 0.04, 0.04, RED, { at: [x, y + 0.08, 0.02] }, 6);
    });
    ring(16, (a) => move.ball(0.03, 0.03, 0.03, '#ffd23f', { at: [Math.cos(a + 0.2) * 0.95, Math.sin(a + 0.2) * 0.95, 0.04] }, 6));
  },
};

// ---------- 星空月夜 ----------

const NAVY = '#26306e';
const INDIGO = '#4b3fa8';
const LILAC = '#b9a7ff';
const MOON = '#ffe58a';
const SKYBLUE = '#8fd3ff';
const CLOUD = '#f4f2ff';

const CRESCENT_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [NAVY, INDIGO], top: LILAC, edge: MOON, leg: NAVY,
  chair(s) {
    // 圓凳上立著一彎大月牙當靠背，月牙尖上掛一顆小星星
    s.tube(0.27, 0.2, 0.36, INDIGO, {}, 18).tube(0.29, 0.29, 0.12, LILAC, { at: [0, 0.36, 0] }, 18);
    s.put(crescent(0.85, 0.1, MOON), { at: [-0.32, 0.42, 0.02], rot: [0, HALF, 0] });
    s.tube(0.006, 0.006, 0.2, GOLD, { at: [-0.3, 0.95, 0.34] }, 4);
    s.put(star(0.07, 0.03, GOLD), { at: [-0.3, 0.9, 0.34], rot: FACE_X });
  },
  center: () => new Shape().put(crescent(0.12, 0.03, MOON), { rot: [0, 0, 0] }),
};

const COMET_DINING: DiningLook = {
  forms: { rug: 'stripe', table: 'oval' },
  rug: [INDIGO, SKYBLUE], top: CLOUD, edge: SKYBLUE, leg: LILAC,
  chair(s) {
    // 星星形狀的座墊，椅背拖著三條彗星尾巴往後上方飛
    s.tube(0.05, 0.08, 0.34, LILAC, {}, 10);
    s.put(star(0.34, 0.12, MOON), { at: [0, 0.34, 0], rot: [-HALF, 0, 0] });
    [SKYBLUE, LILAC, CLOUD].forEach((c, i) => s.tube(0.03, 0.12 - i * 0.02, 0.85 - i * 0.12, c, { at: [-0.22, 0.45, -0.18 + i * 0.18], rot: [0, 0, 0.55 + i * 0.05], scale: [1, 1, 0.5] }, 10));
    s.ball(0.12, 0.12, 0.12, MOON, { at: [-0.62, 1.12, 0] }, 12);
  },
  center: () => new Shape().ball(0.04, 0.04, 0.04, MOON, { at: [0, 0.04, 0] }, 8).tube(0.005, 0.03, 0.12, SKYBLUE, { at: [0.02, 0.04, 0], rot: [0, 0, 1.1] }, 6),
};

export const STAR_PLUS_MODELS: Record<StarPlusKind, Build> = {
  crescentDining: (s) => diningSet(s, CRESCENT_DINING),
  cometDining: (s) => diningSet(s, COMET_DINING),

  moonPhases(s, glow) {
    // 一條深藍木條上排著新月到滿月，五個月亮會在晚上亮
    s.box(1.4, 0.06, 0.05, NAVY, { at: [0, 0.42, 0] }, 0.02);
    for (let i = 0; i < 5; i++) {
      const x = -0.56 + i * 0.28;
      s.tube(0.004, 0.004, 0.1, GOLD, { at: [x, 0.32, 0.03] }, 4);
      glow.tube(0.1, 0.1, 0.03, MOON, { at: [x, 0.22, 0.03], rot: FLAT }, 18);
      // 用一塊深色圓片蓋住，越蓋越少就是月亮越來越圓
      if (i < 4) s.tube(0.1, 0.1, 0.035, NAVY, { at: [x + (i === 2 ? 0.2 : 0.06 + i * 0.03) * (i < 2 ? -1 : 1), 0.22, 0.04], rot: FLAT }, 18);
    }
    s.put(star(0.05, 0.02, GOLD), { at: [-0.68, 0.45, 0.03] }).put(star(0.05, 0.02, GOLD), { at: [0.68, 0.45, 0.03] });
  },
  starClock(s) {
    // 五角星形狀的鐘，正中間是深藍鐘面
    s.put(star(0.45, 0.06, MOON), { at: [0, 0.4, 0] });
    s.tube(0.17, 0.17, 0.03, NAVY, { at: [0, 0.4, 0.068], rot: FLAT }, 20);
    for (let i = 0; i < 4; i++) s.ball(0.015, 0.015, 0.01, WHITE, { at: [Math.sin(i * HALF) * 0.13, 0.4 + Math.cos(i * HALF) * 0.13, 0.1] }, 6);
    s.box(0.02, 0.12, 0.01, GOLD, { at: [0, 0.4, 0.1], rot: [0, 0, 0.8] }, 0).stir(longHand([0, 0.4, 0.1])).box(0.02, 0.08, 0.01, GOLD, { at: [0, 0.4, 0.105], rot: [0, 0, -1.9] }, 0).stir(shortHand([0, 0.4, 0.105]));
    s.tube(0.004, 0.004, 0.25, GOLD, { at: [0, 0.03, 0.03] }, 4).put(crescent(0.12, 0.03, LILAC), { at: [0, -0.06, 0.03] });
  },
  starGlobe(s) {
    // 木座上一顆有金色經緯環的深藍星座球
    s.tube(0.1, 0.12, 0.05, '#8a5a3a', {}, 14).tube(0.015, 0.015, 0.12, GOLD, { at: [0, 0.05, 0] }, 6);
    s.ball(0.15, 0.15, 0.15, NAVY, { at: [0, 0.3, 0] }, 16);
    s.ring(0.18, 0.012, GOLD, { at: [0, 0.3, 0], rot: [0, 0, 0.4] }).ring(0.17, 0.01, GOLD, { at: [0, 0.3, 0], rot: [HALF, 0, 0] }).stir(turntable([0, 0.3, 0], 0.6), 2);
    for (let i = 0; i < 7; i++) s.ball(0.012, 0.012, 0.012, MOON, { at: [Math.cos(i * 1.7) * 0.14, 0.3 + Math.sin(i * 2.3) * 0.1, Math.sin(i * 1.7) * 0.06 + 0.06] }, 5);
  },
  wishJar(s, glow) {
    // 軟木塞玻璃瓶裡裝滿會發光的小星星，瓶頸繫著緞帶
    glassJar(s, 0.11, 0.26, '#d8e4ff');
    s.tube(0.06, 0.11, 0.05, '#d8e4ff', { at: [0, 0.26, 0] }, 16).tube(0.05, 0.05, 0.07, '#c9935a', { at: [0, 0.3, 0] }, 10);
    for (let i = 0; i < 10; i++) glow.put(star(0.04, 0.02, [MOON, PALE, SKYBLUE][i % 3]!), { at: [((i * 3) % 5) * 0.04 - 0.08, 0.04 + Math.floor(i / 3) * 0.06, ((i * 7) % 3) * 0.03 - 0.02], rot: [0, i, i] });
    s.ring(0.065, 0.012, LILAC, { at: [0, 0.29, 0], rot: FLAT }).ball(0.03, 0.02, 0.01, LILAC, { at: [0.06, 0.28, 0.05] }, 6);
  },

  moonCradle(s) {
    // 躺著的彎月搖籃，兩端翹起，裡面一顆雲朵枕頭
    const moon = new Shape();
    for (let i = 0; i <= 10; i++) {
      const a = -0.25 + (i / 10) * (Math.PI + 0.5);
      moon.ball(0.13, 0.12, 0.32, MOON, { at: [Math.cos(a) * 0.4, 0.45 - Math.sin(a) * 0.38, 0] }, 10);
    }
    s.put(moon);
    s.ball(0.3, 0.1, 0.24, CLOUD, { at: [0, 0.16, 0] }, 12).ball(0.12, 0.08, 0.12, CLOUD, { at: [-0.2, 0.2, 0.05] }, 10);
    s.put(star(0.08, 0.03, GOLD), { at: [0.48, 0.7, 0], rot: [0, 0, 0.3] });
    for (const x of [-0.3, 0.3]) s.box(0.06, 0.06, 0.5, INDIGO, { at: [x, 0, 0] }, 0.02);
  },
  cloudPad(s) {
    // 一朵扁扁的雲當狗墊，兩邊點綴小星星
    for (const [x, z, r] of [[0, 0, 0.38], [-0.38, 0.05, 0.26], [0.38, 0.02, 0.28], [-0.15, -0.25, 0.25], [0.2, -0.22, 0.24], [0, 0.25, 0.25]] as const) s.ball(r, 0.14, r * 0.9, CLOUD, { at: [x, 0.08, z] }, 12);
    s.ball(0.3, 0.06, 0.24, '#dcd6ff', { at: [0, 0.15, 0.02] }, 12);
    for (const x of [-0.52, 0.5]) s.put(star(0.07, 0.03, MOON), { at: [x, 0.2, 0.2], rot: [-0.6, 0, 0] });
  },
  orrery(s, glow, _deco, move) {
    // 金色太陽系儀：太陽在中間發光，行星在長長的手臂上繞著轉
    s.tube(0.6, 0.7, 0.18, NAVY, {}, 24).tube(0.55, 0.55, 0.02, GOLD, { at: [0, 0.18, 0] }, 24);
    s.tube(0.04, 0.05, 1.2, GOLD, { at: [0, 0.18, 0] }, 10);
    glow.ball(0.24, 0.24, 0.24, '#ffb02e', { at: [0, 1.6, 0] }, 16);
    ring(12, (a) => glow.tube(0.001, 0.05, 0.12, MOON, { at: [Math.cos(a) * 0.25, 1.6 + Math.sin(a) * 0.25, 0], rot: [0, 0, a - HALF] }, 5));
    const planets: [number, number, number, string][] = [[0.45, 0.07, 1.25, '#ff9a6a'], [0.65, 0.1, 1.12, SKYBLUE], [0.85, 0.12, 1.0, '#ff6f91'], [0.95, 0.09, 1.38, LILAC]];
    planets.forEach(([r, size, y, c], i) => {
      const a = i * 1.6;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      move.tube(0.012, 0.012, r, GOLD, { at: [0, y, 0], rot: [0, -a, -HALF] }, 5);
      move.tube(0.012, 0.012, 1.6 - y, GOLD, { at: [0, y, 0] }, 5);
      move.ball(size, size, size, c, { at: [x, y + 0.1, z] }, 12).tube(0.01, 0.01, 0.1, GOLD, { at: [x, y, z] }, 4);
      if (i === 2) move.ring(size * 1.6, 0.012, MOON, { at: [x, y + 0.1, z], rot: [1.2, 0, 0] });
    });
    move.ring(0.7, 0.015, GOLD, { at: [0, 0.95, 0], rot: FLAT });
  },
};

// ---------- 森林樹屋 ----------

const BARK = '#8a5a35';
const BARK_DARK = '#5e3a22';
const WOOD = '#c98a52';
const MOSS = '#5fae4a';
const MOSS_LIGHT = '#8fd468';
const MUSH = '#e84a3c';
const ACORN = '#b0742f';

const STUMP_DINING: DiningLook = {
  forms: { rug: 'leaf', table: 'stump' },
  rug: [MOSS, MOSS_LIGHT], top: WOOD, edge: BARK, leg: BARK_DARK,
  chair(s) {
    // 樹樁椅：一截樹幹加年輪座面，背後是一根分岔的樹枝靠背
    s.tube(0.26, 0.3, 0.44, BARK, {}, 14).tube(0.25, 0.25, 0.03, WOOD, { at: [0, 0.44, 0] }, 14);
    for (const r of [0.08, 0.15, 0.21]) s.ring(r, 0.007, BARK_DARK, { at: [0, 0.475, 0], rot: FLAT });
    for (let i = 0; i < 4; i++) s.box(0.08, 0.1, 0.12, BARK_DARK, { at: [Math.cos(i * 1.6) * 0.28, 0, Math.sin(i * 1.6) * 0.28], rot: [0, -i * 1.6, 0.4] }, 0.03);
    s.tube(0.06, 0.08, 0.75, BARK, { at: [-0.25, 0.4, 0], rot: [0, 0, 0.08] }, 8);
    for (const side of [-1, 1]) s.tube(0.035, 0.05, 0.4, BARK, { at: [-0.28, 0.9, 0], rot: [side * 0.6, 0, 0] }, 6).ball(0.1, 0.07, 0.1, MOSS_LIGHT, { at: [-0.28, 1.22, side * 0.22] }, 8);
  },
  center: () => new Shape().tube(0.03, 0.04, 0.06, '#fff1d6', {}, 8).ball(0.07, 0.04, 0.07, MUSH, { at: [0, 0.07, 0] }, 10),
};

const LEAF_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [MOSS_LIGHT, '#ffe8a8'], top: MOSS_LIGHT, edge: MOSS, leg: BARK,
  chair(s) {
    // 藤蔓捲成的椅腳，座墊和靠背都是一片翹起的大葉子
    for (let i = 0; i < 3; i++) s.tube(0.03, 0.03, 0.42, MOSS, { at: [Math.cos(i * 2.1) * 0.18, 0, Math.sin(i * 2.1) * 0.18], rot: [Math.sin(i * 2.1) * 0.2, 0, -Math.cos(i * 2.1) * 0.2] }, 6);
    s.ball(0.36, 0.05, 0.3, MOSS_LIGHT, { at: [0, 0.44, 0] }, 14).box(0.6, 0.012, 0.02, MOSS, { at: [0, 0.49, 0] }, 0);
    s.ball(0.08, 0.5, 0.34, MOSS_LIGHT, { at: [-0.3, 0.92, 0], rot: [0, 0, -0.2] }, 14).box(0.02, 0.9, 0.012, MOSS, { at: [-0.25, 0.5, 0], rot: [0, 0, -0.2] }, 0);
    for (let i = 0; i < 4; i++) for (const side of [-1, 1]) s.box(0.012, 0.012, 0.2, MOSS, { at: [-0.24 - i * 0.03, 0.65 + i * 0.16, side * 0.1], rot: [side * 0.6, 0, -0.2] }, 0);
  },
  center: () => new Shape().ball(0.05, 0.06, 0.05, ACORN, { at: [0, 0.05, 0] }, 8).ball(0.055, 0.03, 0.055, BARK_DARK, { at: [0, 0.1, 0] }, 8),
};

export const FOREST_PLUS_MODELS: Record<ForestPlusKind, Build> = {
  stumpDining: (s) => diningSet(s, STUMP_DINING),
  leafDining: (s) => diningSet(s, LEAF_DINING),

  birdhouseWall(s) {
    // 尖屋頂的小鳥屋，圓洞前面一根棲木，屋頂上停著一隻藍色小鳥
    s.box(0.42, 0.5, 0.24, WOOD, { at: [0, 0.1, 0] }, 0.03);
    for (const side of [-1, 1]) s.box(0.34, 0.04, 0.3, MUSH, { at: [side * 0.13, 0.6, 0], rot: [0, 0, side * -0.75] }, 0.02);
    s.tube(0.07, 0.07, 0.02, BARK_DARK, { at: [0, 0.4, 0.12], rot: FLAT }, 14).tube(0.012, 0.012, 0.1, BARK, { at: [0, 0.28, 0.12], rot: FLAT }, 5);
    s.ball(0.07, 0.06, 0.05, '#4f9be8', { at: [0.05, 0.82, 0.05] }, 10).ball(0.04, 0.04, 0.04, '#4f9be8', { at: [0.11, 0.86, 0.05] }, 8).tube(0.001, 0.015, 0.04, '#ffb02e', { at: [0.15, 0.86, 0.05], rot: [0, 0, -HALF] }, 4);
    for (let i = 0; i < 4; i++) s.ball(0.06, 0.03, 0.03, MOSS_LIGHT, { at: [-0.2 + i * 0.13, 0.1, 0.12] }, 6);
  },
  coneWreath(s) {
    // 松枝圈上綁著松果和紅色漿果
    ring(18, (a) => s.box(0.16, 0.03, 0.03, a % 0.7 < 0.35 ? MOSS : '#3f8a3a', { at: [Math.cos(a) * 0.31, 0.4 + Math.sin(a) * 0.31, 0.02], rot: [0, 0, a + 0.9] }, 0.01));
    ring(5, (a) => {
      const at: [number, number, number] = [Math.cos(a + 0.3) * 0.31, 0.4 + Math.sin(a + 0.3) * 0.31, 0.07];
      s.ball(0.05, 0.075, 0.05, ACORN, { at, rot: [0, 0, a] }, 8);
      for (let k = 0; k < 3; k++) s.ball(0.055, 0.015, 0.04, BARK_DARK, { at: [at[0], at[1] - 0.04 + k * 0.035, 0.08], rot: [0, 0, a] }, 6);
    });
    ring(7, (a) => s.ball(0.025, 0.025, 0.025, MUSH, { at: [Math.cos(a + 0.8) * 0.33, 0.4 + Math.sin(a + 0.8) * 0.33, 0.08] }, 6));
  },
  acornJar(s) {
    // 橡果形狀的罐子：下半是圓肚，上半是一頂帽子蓋子
    s.ball(0.14, 0.16, 0.14, ACORN, { at: [0, 0.16, 0] }, 14);
    s.ball(0.15, 0.08, 0.15, BARK_DARK, { at: [0, 0.29, 0] }, 14);
    for (let i = 0; i < 12; i++) s.ball(0.02, 0.02, 0.02, BARK, { at: [Math.cos(i * 0.52) * 0.12, 0.31, Math.sin(i * 0.52) * 0.12] }, 4);
    s.tube(0.015, 0.02, 0.08, BARK, { at: [0, 0.35, 0], rot: [0, 0, 0.3] }, 6);
  },
  mossJar(s) {
    // 圓肚玻璃瓶裡鋪著苔蘚，長了兩朵小蘑菇
    glassJar(s, 0.14, 0.3, '#d8f4e6');
    s.ball(0.15, 0.07, 0.15, '#d8f4e6', { at: [0, 0.3, 0] }, 14).tube(0.04, 0.04, 0.05, BARK, { at: [0, 0.35, 0] }, 10);
    s.ball(0.13, 0.05, 0.13, MOSS, { at: [0, 0.03, 0] }, 12).ball(0.05, 0.04, 0.05, MOSS_LIGHT, { at: [-0.06, 0.07, -0.03] }, 8);
    for (const [x, h, c] of [[-0.04, 0.08, MUSH], [0.05, 0.05, '#ffd23f']] as const) s.tube(0.01, 0.012, h, '#fff1d6', { at: [x, 0.08, 0.02] }, 5).ball(0.035, 0.02, 0.035, c, { at: [x, 0.08 + h, 0.02] }, 8);
  },

  logTower(s) {
    // 三截高低不同的樹幹，頂上鋪木板和苔蘚墊，中間一根磨爪的麻繩柱
    s.box(1, 0.08, 0.9, BARK_DARK, {}, 0.03);
    for (const [x, z, h, r] of [[-0.22, 0.1, 0.5, 0.2], [0.2, 0, 1.0, 0.2], [-0.1, -0.05, 1.45, 0.16]] as const) {
      s.tube(r * 0.6, r * 0.7, h, BARK, { at: [x, 0.08, z] }, 10);
      s.tube(r + 0.06, r + 0.06, 0.05, WOOD, { at: [x, 0.08 + h - 0.05, z] }, 14).ball(r, 0.04, r, MOSS_LIGHT, { at: [x, 0.08 + h, z] }, 10);
    }
    s.tube(0.07, 0.07, 0.6, '#e8c98a', { at: [0.3, 0.08, 0.28] }, 10);
    for (let i = 0; i < 8; i++) s.ring(0.072, 0.008, '#c9a55f', { at: [0.3, 0.12 + i * 0.07, 0.28], rot: FLAT });
    s.tube(0.006, 0.006, 0.25, '#e8c98a', { at: [0.2, 0.83, 0.2] }, 4).ball(0.05, 0.05, 0.05, MUSH, { at: [0.2, 0.8, 0.2] }, 8);
  },
  mossBed(s) {
    // 半截空心樹幹橫躺做成床，裡面墊滿苔蘚，旁邊長香菇
    const half = Math.PI;
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * half;
      s.box(0.08, 0.06, 0.95, BARK, { at: [Math.cos(a) * 0.42, 0.42 - Math.sin(a) * 0.36, 0], rot: [0, 0, a + HALF] }, 0.02);
    }
    s.ball(0.38, 0.1, 0.42, MOSS_LIGHT, { at: [0, 0.12, 0] }, 12);
    for (const z of [-0.48, 0.48]) s.ring(0.4, 0.03, BARK_DARK, { at: [0, 0.42, z], rot: [0, 0, Math.PI] }, Math.PI).ring(0.3, 0.01, WOOD, { at: [0, 0.42, z], rot: [0, 0, Math.PI] }, Math.PI);
    for (const [x, z] of [[0.48, 0.3], [0.52, 0.42]] as const) s.tube(0.015, 0.02, 0.1, '#fff1d6', { at: [x, 0, z] }, 5).ball(0.05, 0.03, 0.05, MUSH, { at: [x, 0.1, z] }, 8);
  },
  waterWheel(s, _glow, _deco, move) {
    // 小木屋側邊的大水車：屋頂一條木槽流下水，輪子一直轉
    s.box(0.7, 0.9, 1, WOOD, { at: [-0.62, 0, -0.1] }, 0.04);
    for (const side of [-1, 1]) s.box(0.5, 0.06, 1.1, MUSH, { at: [-0.62 + side * 0.17, 0.98, -0.1], rot: [0, 0, side * -0.65] }, 0.02);
    s.box(0.2, 0.22, 0.02, '#ffe8a8', { at: [-0.62, 0.45, 0.41] }, 0.01);
    s.box(1.1, 0.06, 0.18, BARK, { at: [0.15, 2.4, -0.1], rot: [0, 0, 0.05] }, 0.02).box(0.1, 1.2, 0.1, BARK_DARK, { at: [0.65, 1.2, -0.1] }, 0.02);
    s.box(1.2, 0.1, 1.1, '#5fb6e8', { at: [0.15, 0, 0.1] }, 0.04);
    s.box(0.08, 1.25, 0.08, BARK_DARK, { at: [0.15, 0, -0.25] }, 0.02);
    move.ring(1.0, 0.04, BARK).ring(0.55, 0.035, BARK).tube(0.12, 0.12, 0.3, BARK_DARK, { rot: FLAT, at: [0, 0, -0.15] }, 12);
    ring(12, (a) => {
      move.box(0.04, 1.0, 0.04, WOOD, { rot: [0, 0, a] }, 0.01);
      move.box(0.22, 0.05, 0.32, WOOD, { at: [Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0], rot: [0, 0, a] }, 0.01);
    });
  },
};

// ---------- 和風茶屋 ----------

const TATAMI = '#c9d27a';
const TATAMI_EDGE = '#3f5a3a';
const LACQUER = '#d6372b';
const INK = '#2e2a2a';
const PAPER = '#fff8ea';
const MATCHA = '#7fb04a';
const SAKURA = '#ffb7c9';
const INDIGO_CLOTH = '#2f4f8f';

const TATAMI_DINING: DiningLook = {
  forms: { rug: 'square', table: 'trestle' },
  rug: [TATAMI_EDGE, TATAMI], top: '#b98652', edge: INK, leg: '#8a5a35',
  chair(s) {
    // 疊高的榻榻米方墩，上面一張沒有腳的和室椅，靠背微微後仰
    s.box(0.6, 0.3, 0.6, TATAMI, {}, 0.02);
    for (const z of [-0.29, 0.29]) s.box(0.6, 0.3, 0.03, TATAMI_EDGE, { at: [0, 0, z] }, 0.005);
    s.box(0.56, 0.1, 0.56, '#9a5d32', { at: [0, 0.3, 0] }, 0.03).box(0.48, 0.07, 0.48, INDIGO_CLOTH, { at: [0.02, 0.4, 0] }, 0.03);
    s.box(0.08, 0.62, 0.52, '#9a5d32', { at: [-0.27, 0.4, 0], rot: [0, 0, 0.18] }, 0.03).box(0.03, 0.5, 0.42, INDIGO_CLOTH, { at: [-0.22, 0.45, 0], rot: [0, 0, 0.18] }, 0.02);
    s.tube(0.07, 0.07, 0.01, PAPER, { at: [-0.18, 0.75, 0], rot: [0, 0, HALF + 0.18] }, 12);
  },
  center: () => new Shape().tube(0.05, 0.035, 0.05, MATCHA, {}, 12).tube(0.045, 0.045, 0.01, '#bfe08a', { at: [0, 0.045, 0] }, 12),
};

const LACQUER_DINING: DiningLook = {
  forms: { rug: 'fringe', table: 'four' },
  rug: [LACQUER, PAPER], top: LACQUER, edge: INK, leg: INK,
  chair(s) {
    // 朱紅漆椅：鳥居一樣的兩根柱子加兩道橫樑當椅背
    for (const [x, z] of [[-0.2, -0.22], [0.2, -0.22], [-0.2, 0.22], [0.2, 0.22]] as const) s.box(0.06, 0.4, 0.06, INK, { at: [x, 0, z] }, 0.02);
    s.box(0.52, 0.07, 0.56, LACQUER, { at: [0, 0.38, 0] }, 0.03).box(0.42, 0.04, 0.46, PAPER, { at: [0.02, 0.44, 0] }, 0.02);
    for (const z of [-0.22, 0.22]) s.tube(0.035, 0.04, 0.75, LACQUER, { at: [-0.22, 0.42, z] }, 10);
    s.box(0.08, 0.06, 0.7, INK, { at: [-0.22, 1.15, 0] }, 0.02).box(0.08, 0.05, 0.6, LACQUER, { at: [-0.22, 1.0, 0] }, 0.02);
    for (const side of [-1, 1]) s.box(0.08, 0.05, 0.08, INK, { at: [-0.22, 1.17, side * 0.38], rot: [side * -0.3, 0, 0] }, 0.02);
    s.box(0.03, 0.1, 0.12, GOLD, { at: [-0.18, 1.02, 0] }, 0.01);
  },
  center: () => new Shape().tube(0.03, 0.04, 0.08, WHITE, {}, 10).tube(0.001, 0.004, 0.12, '#3f8a3a', { at: [0.01, 0.08, 0] }, 4).ball(0.025, 0.02, 0.025, SAKURA, { at: [0.01, 0.2, 0] }, 6),
};

export const TEA_PLUS_MODELS: Record<TeaPlusKind, Build> = {
  tatamiDining: (s) => diningSet(s, TATAMI_DINING),
  lacquerDining: (s) => diningSet(s, LACQUER_DINING),

  fanWall(s) {
    // 兩把攤開的扇子交疊，一把畫櫻花、一把畫海浪，中間一條穗子
    for (const [x, tilt, c, d] of [[-0.18, 0.3, PAPER, SAKURA], [0.18, -0.3, '#eaf4ff', INDIGO_CLOTH]] as const) {
      const fan = new Shape();
      for (let i = 0; i < 9; i++) {
        const a = -1.1 + i * 0.275;
        fan.box(0.12, 0.5, 0.012, i % 2 ? c : d, { at: [0, 0, 0], rot: [0, 0, a] }, 0).box(0.015, 0.5, 0.02, '#8a5a35', { at: [0, 0, 0.01], rot: [0, 0, a] }, 0);
      }
      s.put(fan, { at: [x, 0.05, 0.03 + (x > 0 ? 0.02 : 0)], rot: [0, 0, tilt] });
    }
    s.tube(0.006, 0.006, 0.2, LACQUER, { at: [0, -0.15, 0.06] }, 4).ball(0.03, 0.06, 0.03, LACQUER, { at: [0, -0.18, 0.06] }, 8);
  },
  norenWall(s) {
    // 竹竿上垂著三片靛藍布簾，下襬分開，中間印一個白色茶杯
    s.tube(0.025, 0.025, 1.25, '#c9b26a', { at: [-0.62, 0.85, 0.05], rot: [0, 0, -HALF] }, 8);
    for (let i = 0; i < 3; i++) {
      const x = -0.4 + i * 0.4;
      s.box(0.38, 0.78, 0.02, INDIGO_CLOTH, { at: [x, 0.07, 0.04], rot: [0, 0, (i - 1) * -0.04] }, 0.005);
      s.box(0.38, 0.03, 0.025, '#24406f', { at: [x, 0.07, 0.045] }, 0);
    }
    s.tube(0.09, 0.07, 0.12, WHITE, { at: [0, 0.4, 0.06], rot: FLAT, scale: [1, 0.2, 1] }, 12);
    s.ring(0.06, 0.012, WHITE, { at: [0, 0.6, 0.06] }, Math.PI);
  },
  ironKettle(s) {
    // 黑色鐵壺表面一顆顆凸點，旁邊兩只小茶杯放在木托盤上
    s.box(0.4, 0.03, 0.26, '#b98652', {}, 0.01);
    s.ball(0.11, 0.09, 0.11, INK, { at: [-0.08, 0.12, 0] }, 14).tube(0.04, 0.05, 0.04, INK, { at: [-0.08, 0.19, 0] }, 10);
    for (let i = 0; i < 14; i++) s.ball(0.012, 0.012, 0.012, '#4a4444', { at: [-0.08 + Math.cos(i * 0.9) * 0.105, 0.09 + (i % 3) * 0.03, Math.sin(i * 0.9) * 0.105] }, 4);
    s.tube(0.012, 0.02, 0.1, INK, { at: [0.02, 0.1, 0], rot: [0, 0, -1.0] }, 6);
    s.ring(0.09, 0.008, '#8a5a35', { at: [-0.08, 0.22, 0], rot: [0, 0, 0] }, Math.PI);
    for (const z of [-0.06, 0.07]) s.tube(0.035, 0.03, 0.045, MATCHA, { at: [0.12, 0.03, z] }, 10);
  },
  matchaSet(s) {
    // 抹茶碗、立著的竹茶筅和一支長茶杓
    s.tube(0.09, 0.06, 0.07, '#5a4a6a', {}, 14).tube(0.08, 0.08, 0.01, MATCHA, { at: [0, 0.06, 0] }, 14);
    s.tube(0.04, 0.025, 0.08, '#e8d8a0', { at: [0.15, 0, 0] }, 12).tube(0.015, 0.015, 0.06, '#c9b26a', { at: [0.15, 0.08, 0] }, 6);
    for (let i = 0; i < 8; i++) s.box(0.004, 0.08, 0.004, '#e8d8a0', { at: [0.15 + Math.cos(i) * 0.035, 0, Math.sin(i) * 0.035], rot: [Math.sin(i) * 0.25, 0, -Math.cos(i) * 0.25] }, 0);
    s.box(0.22, 0.01, 0.02, '#c9b26a', { at: [-0.02, 0.005, 0.1], rot: [0, 0.3, 0] }, 0);
  },

  kotatsu(s) {
    // 矮桌蓋著格子棉被，桌面上放一顆橘子；貓可以睡桌上或鑽在被子邊
    s.box(1, 0.36, 1, '#e8774a', {}, 0.08);
    for (let i = 0; i < 5; i++) s.box(1.01, 0.36, 0.06, '#ffb26a', { at: [0, 0, -0.4 + i * 0.2] }, 0.02);
    s.box(0.04, 0.3, 0.3, '#ffb26a', { at: [0.5, 0, 0.3], rot: [0, 0, 0.3] }, 0.02);
    s.box(0.9, 0.06, 0.9, '#b98652', { at: [0, 0.36, 0] }, 0.03).box(0.82, 0.04, 0.82, TATAMI, { at: [0, 0.42, 0] }, 0.02);
    s.ball(0.06, 0.055, 0.06, '#ff9a1f', { at: [0.3, 0.5, -0.3] }, 10).box(0.03, 0.01, 0.02, MATCHA, { at: [0.3, 0.55, -0.3] }, 0);
    s.box(0.36, 0.06, 0.3, INDIGO_CLOTH, { at: [0.42, 0, 0.42] }, 0.03);
  },
  shrineHouse(s) {
    // 小神社造型的狗屋：朱紅柱子、翹起的屋頂和門口一條粗繩鈴
    s.box(1.1, 0.06, 1, '#c9c2b0', {}, 0.02);
    s.box(0.9, 0.7, 0.75, PAPER, { at: [0, 0.06, -0.1] }, 0.03);
    s.box(0.5, 0.5, 0.02, '#4a3a30', { at: [0, 0.06, 0.28] }, 0.08);
    for (const x of [-0.45, 0.45]) s.tube(0.05, 0.05, 0.78, LACQUER, { at: [x, 0.06, 0.3] }, 10);
    for (const side of [-1, 1]) s.box(0.7, 0.06, 1.05, INK, { at: [side * 0.3, 0.92, -0.05], rot: [0, 0, side * -0.5] }, 0.02);
    for (const side of [-1, 1]) s.box(0.12, 0.05, 1.05, INK, { at: [side * 0.62, 0.72, -0.05], rot: [0, 0, side * 0.25] }, 0.02);
    s.box(0.08, 0.08, 1.05, GOLD, { at: [0, 1.1, -0.05] }, 0.02);
    s.tube(0.025, 0.025, 0.35, '#f0e0b0', { at: [0, 0.48, 0.36] }, 6).ball(0.07, 0.07, 0.07, GOLD, { at: [0, 0.46, 0.36] }, 10);
  },
  carpPole(s, _glow, _deco, move) {
    // 高高的竹竿頂著風車，三條鯉魚旗一起左右搖擺
    s.tube(0.25, 0.3, 0.2, '#9a9080', {}, 14);
    s.tube(0.04, 0.05, 2.9, '#c9b26a', { at: [0, 0.2, 0] }, 8);
    for (let i = 0; i < 6; i++) s.ring(0.05, 0.008, '#8a7a3a', { at: [0, 0.6 + i * 0.4, 0], rot: FLAT });
    s.ball(0.07, 0.07, 0.07, GOLD, { at: [0, 3.0, 0] }, 10);
    ring(6, (a) => s.box(0.03, 0.18, 0.01, [LACQUER, WHITE][Math.round(a) % 2]!, { at: [0, 2.95, 0.05], rot: [0, 0, a] }, 0));
    const fish: [number, number, string, string][] = [[-0.3, 0.95, INK, '#6a6a7a'], [-0.7, 0.8, LACQUER, '#ff9a8a'], [-1.05, 0.65, '#3f6fd8', '#9fc4ff']];
    fish.forEach(([y, len, c, belly], i) => {
      const carp = new Shape();
      carp.tube(0.17 - i * 0.02, 0.13 - i * 0.02, len, c, { rot: [0, 0, -HALF] }, 14);
      for (let k = 0; k < 4; k++) carp.ring(0.1 - i * 0.02, 0.012, belly, { at: [0.18 + k * len * 0.18, 0, 0], rot: FACE_X, scale: [1, 1, 1] });
      carp.ball(0.05, 0.05, 0.03, WHITE, { at: [0.08, 0.05, 0.14 - i * 0.02] }, 8).ball(0.025, 0.025, 0.02, INK, { at: [0.08, 0.05, 0.165 - i * 0.02] }, 6);
      carp.ring(0.15 - i * 0.02, 0.02, WHITE, { rot: FACE_X });
      for (const side of [-1, 1]) carp.box(0.25, 0.14, 0.02, c, { at: [len + 0.08, side * 0.06, 0], rot: [0, 0, side * 0.5] }, 0.01);
      move.put(carp, { at: [0.06, y, 0] });
    });
  },
};

// ---------- 天空雲朵 ----------

const SKY = '#7fc8ff';
const SUN = '#ffd23f';
const PEACH = '#ffb38a';
const BALLOON = ['#ff5a7a', '#ffd23f', '#5fd6c3', '#8f7bff', '#ff9a3d'];

/** 一朵由幾顆扁球堆成的雲 */
function cloud(s: Shape, at: [number, number, number], size: number, color = WHITE): void {
  for (const [x, y, r] of [[0, 0.05, 1], [-0.7, -0.05, 0.75], [0.7, -0.04, 0.8], [0.3, 0.3, 0.7], [-0.3, 0.25, 0.65]] as const) s.ball(r * size, r * size * 0.8, size * 0.7, color, { at: [at[0] + x * size, at[1] + y * size, at[2]] }, 12);
}

const CLOUD_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'pedestal' },
  rug: [SKY, WHITE], top: WHITE, edge: SKY, leg: '#d8ecff',
  chair(s) {
    // 整張椅子是一團雲：底下兩朵小雲當腳，靠背是一朵立起來的大雲，旁邊一道小彩虹
    cloud(s, [0, 0.12, 0], 0.18);
    cloud(s, [0, 0.34, 0], 0.26);
    s.put(new Shape().ball(0.3, 0.06, 0.3, WHITE, {}, 12), { at: [0, 0.46, 0] });
    cloud(s, [-0.3, 0.85, 0], 0.24);
    const arc = new Shape();
    ['#ff5a7a', SUN, '#5fd6c3'].forEach((c, i) => arc.ring(0.28 - i * 0.05, 0.025, c, {}, Math.PI));
    s.put(arc, { at: [-0.28, 1.0, 0], rot: FACE_X });
  },
  center: () => {
    const c = new Shape();
    cloud(c, [0, 0.03, 0], 0.04);
    return c;
  },
};

const BALLOON_DINING: DiningLook = {
  forms: { rug: 'round', table: 'drum' },
  rug: [PEACH, SUN], top: '#e6b06a', edge: '#a8703a', leg: '#a8703a',
  chair(s) {
    // 藤編吊籃當座位，四根繩子往上拉到一顆條紋熱氣球
    s.tube(0.3, 0.26, 0.42, '#c98a4a', {}, 16);
    for (let i = 0; i < 4; i++) s.ring(0.29 - i * 0.01, 0.015, '#a8703a', { at: [0, 0.06 + i * 0.11, 0], rot: FLAT });
    s.tube(0.26, 0.26, 0.06, '#ff5a7a', { at: [0, 0.42, 0] }, 16);
    for (const [x, z] of [[-0.24, -0.18], [-0.24, 0.18]] as const) s.tube(0.008, 0.008, 0.55, '#7a5a3a', { at: [x, 0.42, z], rot: [-z * 0.4, 0, 0.08] }, 4);
    const balloon = new Shape();
    for (let i = 0; i < 8; i++) balloon.ball(0.32, 0.36, 0.32, BALLOON[i % 5]!, { rot: [0, (i * Math.PI) / 8, 0], scale: [0.32, 0.36, 0.06] }, 14);
    balloon.ball(0.31, 0.35, 0.31, BALLOON[1]!, {}, 14).tube(0.12, 0.08, 0.1, BALLOON[0]!, { at: [0, -0.4, 0] }, 12);
    s.put(balloon, { at: [-0.3, 1.25, 0] });
  },
  center: () => new Shape().tube(0.03, 0.025, 0.04, '#c98a4a', {}, 8).ball(0.05, 0.055, 0.05, BALLOON[0]!, { at: [0, 0.13, 0] }, 10),
};

export const SKY_PLUS_MODELS: Record<SkyPlusKind, Build> = {
  cloudDining: (s) => diningSet(s, CLOUD_DINING),
  balloonDining: (s) => diningSet(s, BALLOON_DINING),

  planeWall(s) {
    // 三架摺紙飛機沿著一條虛線飛，起點有一朵小雲
    cloud(s, [-0.5, 0.15, 0.03], 0.08);
    for (let i = 0; i < 9; i++) s.box(0.05, 0.015, 0.01, '#9ab8d8', { at: [-0.38 + i * 0.09, 0.18 + Math.sin(i * 0.8) * 0.12, 0.02] }, 0);
    [[-0.2, 0.45, '#ff9ab8'], [0.15, 0.25, SKY], [0.45, 0.6, SUN]].forEach(([x, y, c]) => {
      const plane = new Shape();
      for (const side of [-1, 1]) plane.tube(0.001, 0.09, 0.3, c as string, { rot: [side * 0.5, 0, -HALF], scale: [1, 1, 0.12] }, 3);
      plane.box(0.28, 0.04, 0.01, WHITE, { at: [0.14, -0.04, 0] }, 0);
      s.put(plane, { at: [x as number, y as number, 0.06], rot: [0, 0, 0.3] });
    });
  },
  rainbowWall(s) {
    // 七色彩虹拱門，兩腳各站一朵雲
    const colors = ['#ff4d4d', '#ff9a3d', SUN, '#5fd66a', SKY, '#5f6fe8', '#a86fe8'];
    colors.forEach((c, i) => s.ring(0.62 - i * 0.05, 0.028, c, { at: [0, 0.05, 0.03] }, Math.PI));
    for (const x of [-0.5, 0.5]) cloud(s, [x, 0.06, 0.07], 0.1);
    s.ball(0.07, 0.07, 0.04, SUN, { at: [0, 0.5, 0.05] }, 10);
  },
  weatherVane(s) {
    // 屋頂上的那種風向雞：箭頭、東西南北四個字母和一隻公雞
    s.tube(0.08, 0.1, 0.04, '#5a5a6a', {}, 10).tube(0.012, 0.012, 0.42, '#5a5a6a', { at: [0, 0.04, 0] }, 6);
    for (let i = 0; i < 4; i++) s.box(0.16, 0.01, 0.01, '#5a5a6a', { at: [0, 0.22, 0], rot: [0, (i * Math.PI) / 2, 0] }, 0).box(0.025, 0.03, 0.006, SUN, { at: [Math.cos((i * Math.PI) / 2) * 0.16, 0.21, Math.sin((i * Math.PI) / 2) * 0.16] }, 0);
    const still = s.pieces.length;
    s.box(0.3, 0.012, 0.012, '#5a5a6a', { at: [0, 0.45, 0] }, 0).tube(0.001, 0.03, 0.05, '#5a5a6a', { at: [0.17, 0.45, 0], rot: [0, 0, -HALF] }, 4);
    s.ball(0.06, 0.05, 0.02, '#ff5a3a', { at: [-0.02, 0.5, 0] }, 8).ball(0.03, 0.03, 0.02, '#ff5a3a', { at: [0.04, 0.55, 0] }, 6);
    for (let i = 0; i < 3; i++) s.box(0.02, 0.07, 0.01, ['#3fbf7a', SUN, SKY][i]!, { at: [-0.08, 0.5, 0], rot: [0, 0, 0.6 + i * 0.3] }, 0);
    s.stir(swing([0, 0, 0], 0.8, 0.5, [0, 1, 0]), s.pieces.length - still);
  },
  cloudJar(s) {
    // 圓筒玻璃瓶裡飄著一朵棉花雲，瓶蓋是一顆小太陽
    glassJar(s, 0.12, 0.26);
    s.tube(0.13, 0.13, 0.03, SKY, { at: [0, 0.26, 0] }, 16).tube(0.11, 0.11, 0.03, '#bfe6ff', {}, 16);
    cloud(s, [0, 0.14, 0], 0.06);
    s.ball(0.05, 0.05, 0.05, SUN, { at: [0, 0.32, 0] }, 10);
    ring(8, (a) => s.box(0.015, 0.03, 0.015, SUN, { at: [Math.cos(a) * 0.08, 0.3, Math.sin(a) * 0.08] }, 0));
  },

  balloonBasket(s) {
    // 落地的熱氣球吊籃，籃子裡放軟墊；上面的氣球用四根柱子撐住
    s.tube(0.42, 0.36, 0.45, '#c98a4a', {}, 18);
    for (let i = 0; i < 4; i++) s.ring(0.41 - i * 0.015, 0.015, '#a8703a', { at: [0, 0.06 + i * 0.11, 0], rot: FLAT });
    s.ring(0.42, 0.04, '#8a5a35', { at: [0, 0.45, 0], rot: FLAT });
    s.tube(0.36, 0.36, 0.05, '#fff0e0', { at: [0, 0.17, 0] }, 16);
    for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3]] as const) s.tube(0.02, 0.02, 0.85, '#8a5a35', { at: [x, 0.45, z] }, 6);
    for (let i = 0; i < 10; i++) s.ball(0.5, 0.42, 0.5, BALLOON[i % 5]!, { at: [0, 1.4, -0.12], rot: [0, (i * Math.PI) / 10, 0], scale: [0.5, 0.42, 0.08] }, 14);
    s.ball(0.49, 0.41, 0.42, BALLOON[3]!, { at: [0, 1.4, -0.12] }, 14);
    s.tube(0.08, 0.06, 0.06, '#5a5a6a', { at: [0, 1.0, -0.12] }, 8);
  },
  wingPad(s) {
    // 圓墊兩旁長出一對羽毛翅膀，前面掛一個小金環
    // 粉藍圓墊後面立起一對大大的羽毛翅膀，翅膀上方浮著一個金色光環
    s.tube(0.34, 0.36, 0.12, '#bfe6ff', {}, 20).ball(0.32, 0.05, 0.32, '#e8f6ff', { at: [0, 0.12, 0] }, 14);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) s.ball(0.07, 0.24 - i * 0.03, 0.05, i % 2 ? WHITE : '#ffe0ea', { at: [side * (0.16 + i * 0.09), 0.2 + i * 0.07, -0.28], rot: [0, 0, side * (-0.5 - i * 0.12)] }, 10);
      s.ball(0.14, 0.12, 0.06, WHITE, { at: [side * 0.15, 0.16, -0.28] }, 10);
    }
    s.ring(0.13, 0.025, SUN, { at: [0, 0.66, -0.28], rot: [1.2, 0, 0] });
  },
  skyBlimp(s, _glow, _deco, move) {
    // 雲朵台座上的支柱撐著一艘胖胖的飛船，慢慢地上下飄
    cloud(s, [0, 0.18, 0], 0.32);
    s.tube(0.04, 0.05, 1.5, '#d8ecff', { at: [0, 0.3, 0] }, 8);
    move.ball(0.9, 0.42, 0.42, '#ff9ab8', {}, 18);
    for (let i = 0; i < 5; i++) move.ring(0.42 * Math.sqrt(1 - ((i - 2) * 0.35) ** 2), 0.02, WHITE, { at: [(i - 2) * 0.32, 0, 0], rot: FACE_X });
    for (const side of [-1, 1]) move.box(0.3, 0.04, 0.32, SKY, { at: [-0.8, side * 0.2, 0], rot: [0, 0, side * 0.4] }, 0.02);
    move.box(0.3, 0.32, 0.04, SKY, { at: [-0.8, 0.06, 0] }, 0.02);
    move.box(0.5, 0.18, 0.24, SUN, { at: [0, -0.62, 0] }, 0.06);
    for (const x of [-0.12, 0.08]) move.tube(0.05, 0.05, 0.02, SKY, { at: [x, -0.52, 0.12], rot: FLAT }, 10);
    move.tube(0.03, 0.03, 0.12, '#5a5a6a', { at: [0.92, 0, 0], rot: [0, 0, -HALF] }, 6);
    ring(3, (a) => move.box(0.03, 0.2, 0.06, '#5a5a6a', { at: [1.04, 0, 0], rot: [a, 0, 0] }, 0.01));
  },
};

