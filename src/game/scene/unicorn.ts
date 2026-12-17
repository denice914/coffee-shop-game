// 第三十九套家具：獨角獸夢幻。獨角獸、寶石、翅膀、星星和粉彩漸層，每件外形都不同。
import type { UnicornKind } from '../furniture.ts';
import { GOLD, WHITE, crescent, heart, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const PINK = '#ffb3d9';
const LILAC = '#c9a8ff';
const MINT = '#a8f0d8';
const SKY = '#a8d8ff';
const LEMON = '#fff0a0';
const PEACH = '#ffc8a8';
const HOT = '#ff6fb8';
const PEARL = '#fff8fc';
const HALF = Math.PI / 2;
const FLAT: [number, number, number] = [HALF, 0, 0];
const PASTEL = [PINK, PEACH, LEMON, MINT, SKY, LILAC];

/** 一支螺旋獨角獸角，沿 y 往上，原點在底部 */
function horn(s: Shape, h: number, r: number, at: [number, number, number], rot: [number, number, number] = [0, 0, 0], color = GOLD): void {
  const hn = new Shape().tube(0.001, r, h, color, {}, 12);
  for (let i = 0; i < 4; i++) hn.ring(r * (1 - (i + 0.5) / 4.5), r * 0.12, '#ffe9a0', { at: [0, h * (i + 0.5) / 4.5, 0], rot: [HALF - 0.3, 0, 0] });
  s.put(hn, { at, rot });
}

/** 獨角獸的頭，面朝 +x，鬃毛是彩虹色的小球 */
function unicornHead(size: number): Shape {
  const u = new Shape().ball(0.22 * size, 0.24 * size, 0.18 * size, PEARL, {}, 14);
  u.ball(0.14 * size, 0.12 * size, 0.13 * size, PEARL, { at: [0.2 * size, -0.08 * size, 0] }, 12);
  u.ball(0.08 * size, 0.06 * size, 0.1 * size, PINK, { at: [0.3 * size, -0.12 * size, 0] }, 10);
  for (const z of [-1, 1]) {
    u.ball(0.035 * size, 0.012 * size, 0.03 * size, '#4a3a5a', { at: [0.13 * size, 0.04 * size, z * 0.12 * size], rot: [0, 0, -0.3] }, 6);
    u.tube(0.001, 0.05 * size, 0.12 * size, PEARL, { at: [-0.05 * size, 0.2 * size, z * 0.1 * size], rot: [z * 0.3, 0, 0.2] }, 6);
    u.ball(0.04 * size, 0.025 * size, 0.02 * size, PINK, { at: [0.15 * size, -0.05 * size, z * 0.15 * size] }, 6);
  }
  horn(u, 0.32 * size, 0.05 * size, [0.06 * size, 0.2 * size, 0], [0, 0, -0.35]);
  for (let i = 0; i < 6; i++) u.ball(0.08 * size, 0.08 * size, 0.07 * size, PASTEL[i]!, { at: [-0.18 * size - Math.sin(i * 0.5) * 0.05 * size, 0.18 * size - i * 0.08 * size, 0] }, 8);
  return u;
}

/** 一片羽毛翅膀，在 x-y 平面張開，從原點往 -x 和 +y 長 */
function wing(s: Shape, size: number, at: [number, number, number], rot: [number, number, number] = [0, 0, 0], color = PEARL): void {
  const w = new Shape();
  for (let i = 0; i < 5; i++) w.ball(0.18 * size - i * 0.02 * size, 0.06 * size, 0.03 * size, i % 2 ? color : '#f0e8ff', { at: [-0.12 * size - i * 0.04 * size, 0.05 * size + i * 0.1 * size, 0], rot: [0, 0, 0.6 - i * 0.12] }, 8);
  w.ball(0.12 * size, 0.2 * size, 0.04 * size, color, { at: [-0.05 * size, 0.2 * size, 0] }, 10);
  s.put(w, { at, rot });
}

/** 一顆切面寶石：上面平、下面尖，沿 y */
function gem(s: Shape, r: number, at: [number, number, number], color: string): void {
  s.tube(r * 0.6, r, r * 0.35, color, { at }, 8).tube(r, 0.001, r * 0.9, color, { at: [at[0], at[1] - r * 0.9, at[2]] }, 8);
  s.tube(r * 0.4, r * 0.4, 0.004, WHITE, { at: [at[0], at[1] + r * 0.35, at[2]] }, 8);
}

// ---------- 座位 ----------

const HEAD_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'pedestal', stool: 'mushroom', arm: 'roll' },
  rug: [LILAC, PINK], frame: PEARL, cushion: PINK, arm: PEARL, top: PEARL, edge: GOLD, leg: GOLD, stool: MINT,
  back(s) {
    // 一顆大大的獨角獸頭當靠背，金色螺旋角、彩虹鬃毛垂到兩邊
    s.box(0.3, 0.8, 1.6, PEARL, { at: [-0.5, 0.25, 0] }, 0.12);
    s.put(unicornHead(2.6), { at: [-0.45, 1.25, 0.1] });
    for (let i = 0; i < 6; i++) s.ball(0.12, 0.12, 0.1, PASTEL[i]!, { at: [-0.55, 0.45 + i * 0.12, -0.75 + (i % 2) * 0.05] }, 8);
  },
  center: () => {
    const c = new Shape();
    horn(c, 0.12, 0.025, [0, 0, 0]);
    return c;
  },
};

const GEM_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'oval', stool: 'pedestal', arm: 'slab' },
  rug: [SKY, LILAC], frame: LILAC, cushion: SKY, arm: LILAC, top: PEARL, edge: SKY, leg: LILAC, stool: PINK,
  back(s) {
    // 一排高矮不同的切面寶石立在後面，顏色是粉彩漸層
    for (let i = 0; i < 6; i++) {
      const h = 0.5 + Math.sin((i / 5) * Math.PI) * 0.6;
      s.tube(0.001, 0.16, 0.25, PASTEL[i]!, { at: [-0.5, 0.25 + h, -0.75 + i * 0.3] }, 6).tube(0.16, 0.13, h, PASTEL[i]!, { at: [-0.5, 0.25, -0.75 + i * 0.3] }, 6);
    }
    s.box(0.2, 0.25, 1.75, PEARL, { at: [-0.5, 0.2, 0] }, 0.05);
  },
  center: () => {
    const c = new Shape();
    gem(c, 0.05, [0, 0.07, 0], LILAC);
    return c;
  },
};

const HORSE_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [MINT, PEARL], top: PEARL, edge: MINT, leg: GOLD,
  chair(s) {
    // 旋轉木馬的小馬椅：金色柱子穿過馬鞍，前面是彎彎的小馬頭
    s.tube(0.25, 0.28, 0.1, GOLD, {}, 16);
    s.tube(0.03, 0.03, 1.3, GOLD, { at: [0, 0.1, 0] }, 8);
    for (let i = 0; i < 4; i++) s.ring(0.035, 0.012, '#ffe9a0', { at: [0, 0.7 + i * 0.15, 0], rot: FLAT });
    s.ball(0.3, 0.13, 0.2, PEARL, { at: [0, 0.38, 0] }, 14).box(0.3, 0.06, 0.36, PINK, { at: [-0.02, 0.46, 0] }, 0.03);
    s.put(unicornHead(0.9), { at: [0.25, 0.68, 0], rot: [0, 0, 0.1] });
    for (const x of [-0.18, 0.18]) for (const z of [-0.1, 0.1]) s.tube(0.03, 0.025, 0.25, PEARL, { at: [x, 0.1, z], rot: [0, 0, x * 1.5] }, 6);
    s.ball(0.06, 0.25, 0.05, LILAC, { at: [-0.3, 0.6, 0], rot: [0, 0, 0.6] }, 8);
  },
  center: () => {
    const c = new Shape();
    c.put(star(0.05, 0.02, LEMON), { at: [0, 0.05, 0] });
    return c;
  },
};

const WING_DINING: DiningLook = {
  forms: { rug: 'scallop', table: 'four' },
  rug: [PINK, PEARL], top: PEARL, edge: PINK, leg: GOLD,
  chair(s) {
    // 白色軟凳，背後張開一對大大的羽毛翅膀，中間別著愛心
    s.tube(0.25, 0.27, 0.42, PEARL, {}, 16).ball(0.26, 0.07, 0.26, PINK, { at: [0, 0.42, 0] }, 14);
    for (const side of [-1, 1]) wing(s, 2.2, [-0.25, 0.55, side * 0.08], [0, HALF + side * 0.2, side > 0 ? 0 : 0], side > 0 ? PEARL : '#f6efff');
    s.box(0.06, 0.5, 0.15, GOLD, { at: [-0.25, 0.42, 0] }, 0.02);
    s.put(heart(0.2, 0.06, HOT), { at: [-0.22, 0.85, 0], rot: [0, HALF, 0] });
  },
  center: () => new Shape().put(heart(0.07, 0.03, HOT), { at: [0, 0.01, 0] }),
};

// ---------- 全部 23 件 ----------

export const UNICORN_MODELS: Record<UnicornKind, Build> = {
  headSeat: (s) => seatSet(s, HEAD_SEAT),
  gemSeat: (s) => seatSet(s, GEM_SEAT),
  horseDining: (s) => diningSet(s, HORSE_DINING),
  wingDining: (s) => diningSet(s, WING_DINING),

  starburstRug(s) {
    // 一圈圈粉彩漸層的圓地毯，中間一顆大星星，外圈點綴小星星
    PASTEL.forEach((c, i) => s.tube(1.0 - i * 0.15, 1.0 - i * 0.15, 0.02 + i * 0.003, c, {}, 32));
    s.put(star(0.2, 0.03, GOLD), { at: [0, 0.04, 0], rot: [-HALF, 0, 0] });
    ring(10, (a) => s.put(star(0.06, 0.01, WHITE), { at: [Math.cos(a) * 0.92, 0.025, Math.sin(a) * 0.92], rot: [-HALF, 0, a] }));
  },
  facetRug(s) {
    // 寶石切面地毯：六角形一片片拼起來，每片顏色深淺不同，像閃閃發亮的切面
    for (let i = 0; i < 7; i++) {
      const [x, z] = i === 0 ? [0, 0] : [Math.cos((i * Math.PI) / 3) * 0.6, Math.sin((i * Math.PI) / 3) * 0.6];
      s.tube(0.34, 0.34, 0.02 + (i % 3) * 0.004, PASTEL[i % 6]!, { at: [x, 0, z] }, 6);
      s.tube(0.2, 0.2, 0.026 + (i % 3) * 0.004, i % 2 ? PEARL : '#f0e8ff', { at: [x, 0, z] }, 6);
    }
  },

  dreamFlowers(s) {
    // 白色鳥籠盆裡開著粉彩鬱金香，莖彎彎的
    s.tube(0.28, 0.24, 0.3, PEARL, {}, 16).ring(0.28, 0.03, GOLD, { at: [0, 0.3, 0], rot: FLAT });
    PASTEL.forEach((c, i) => {
      const [a, h] = [i * 1.05, 0.55 + (i % 3) * 0.15];
      const [x, z] = [Math.cos(a) * 0.12, Math.sin(a) * 0.12];
      s.tube(0.012, 0.012, h, '#6fcf8a', { at: [x, 0.3, z], rot: [z, 0, -x] }, 5);
      const tip: [number, number, number] = [x + x * h, 0.3 + h, z + z * h];
      s.ball(0.07, 0.1, 0.07, c, { at: tip }, 10);
      for (const k of [0, 2.1, 4.2]) s.tube(0.001, 0.035, 0.08, c, { at: [tip[0] + Math.cos(k) * 0.04, tip[1] + 0.04, tip[2] + Math.sin(k) * 0.04] }, 5);
    });
  },
  wisteriaTree(s) {
    // 彎彎的小樹撐開枝條，垂下一串串粉紫色的紫藤花
    s.tube(0.25, 0.22, 0.25, LILAC, {}, 6).tube(0.27, 0.27, 0.04, GOLD, { at: [0, 0.25, 0] }, 6);
    s.tube(0.04, 0.06, 1.1, '#a8806a', { at: [0, 0.28, 0], rot: [0, 0, 0.08] }, 8);
    s.ball(0.42, 0.18, 0.42, '#8fd08a', { at: [-0.05, 1.45, 0] }, 14);
    for (let i = 0; i < 9; i++) {
      const [a, r] = [i * 0.7, 0.25 + (i % 3) * 0.08];
      const [x, z] = [-0.05 + Math.cos(a) * r, Math.sin(a) * r];
      for (let k = 0; k < 4; k++) s.ball(0.06 - k * 0.012, 0.05, 0.06 - k * 0.012, [LILAC, PINK, '#e0c8ff'][i % 3]!, { at: [x, 1.32 - k * 0.09, z] }, 8);
    }
  },
  hornLamp(s, glow) {
    // 一支發光的超大獨角獸角立在雲朵底座上
    for (let i = 0; i < 5; i++) s.ball(0.18, 0.12, 0.18, PEARL, { at: [Math.cos(i * 1.26) * 0.15, 0.1, Math.sin(i * 1.26) * 0.15] }, 10);
    glow.tube(0.001, 0.2, 1.5, WHITE, { at: [0, 0.2, 0] }, 14);
    for (let i = 0; i < 6; i++) s.ring(0.2 * (1 - (i + 0.5) / 6.5) + 0.01, 0.022, GOLD, { at: [0, 0.2 + (1.5 * (i + 0.5)) / 6.5, 0], rot: [HALF - 0.3, 0, 0] });
  },
  bubbleLamp(s, glow) {
    // 細長金桿上冒出一串大大小小的泡泡燈，像彩色肥皂泡
    s.tube(0.22, 0.25, 0.06, GOLD, {}, 16).tube(0.02, 0.02, 1.1, GOLD, { at: [0, 0.06, 0] }, 6);
    const bubbles: [number, number, number, number][] = [[0, 1.3, 0, 0.18], [0.2, 1.55, 0.05, 0.13], [-0.18, 1.5, -0.05, 0.12], [0.05, 1.75, -0.05, 0.1], [-0.08, 1.9, 0.06, 0.07]];
    bubbles.forEach(([x, y, z, r], i) => {
      glow.ball(r * 0.7, r * 0.7, r * 0.7, WHITE, { at: [x, y, z] }, 12);
      s.ring(r, 0.012, PASTEL[i]!, { at: [x, y, z] }).ring(r, 0.012, PASTEL[(i + 3) % 6]!, { at: [x, y, z], rot: [0, HALF, 0] });
    });
  },

  gemShelf(s, _glow, deco) {
    // 一圈圈越往上越小的圓形展示台，像婚禮蛋糕，每層邊緣鑲著寶石
    for (let i = 0; i < 3; i++) {
      const [r, y] = [0.65 - i * 0.12, i * 0.55];
      s.tube(r, r, 0.08, PEARL, { at: [0, y + 0.47, 0], scale: [1, 1, 0.6] }, 24);
      s.tube(0.04, 0.04, 0.48, GOLD, { at: [0, y, 0] }, 8);
      for (let k = 0; k < 6; k++) gem(s, 0.05, [Math.cos(k * 1.05) * r, y + 0.55, Math.sin(k * 1.05) * r * 0.6], PASTEL[k]!);
    }
    s.tube(0.4, 0.45, 0.05, LILAC, {}, 18);
    horn(s, 0.35, 0.06, [0, 1.65, 0]);
    deco.put(new Shape().ball(0.08, 0.08, 0.08, PINK, {}, 10), { at: [-0.25, 1.15, 0.05] }).put(new Shape().ball(0.08, 0.08, 0.08, MINT, {}, 10), { at: [0.25, 1.15, 0.05] });
  },
  rainbowSteps(s, _glow, deco) {
    // 三層粉彩層板，兩邊是一顆顆珠子疊成的柱子，頂上架著一道小彩虹
    [MINT, LEMON, PINK].forEach((c, i) => s.box(1.3, 0.06, 0.5, c, { at: [0, 0.3 + i * 0.5, 0] }, 0.03));
    for (const x of [-0.65, 0.65]) for (let i = 0; i < 12; i++) s.ball(0.06, 0.06, 0.06, PASTEL[i % 6]!, { at: [x, 0.06 + i * 0.12, 0] }, 8);
    PASTEL.forEach((c, i) => s.ring(0.6 - i * 0.05, 0.025, c, { at: [0, 1.4, -0.15] }, Math.PI));
    for (const x of [-0.55, 0.55]) s.ball(0.12, 0.08, 0.1, PEARL, { at: [x, 1.42, -0.15] }, 10);
    deco.put(new Shape().tube(0.07, 0.07, 0.1, PEARL, {}, 12), { at: [-0.3, 0.86, 0.05] }).put(new Shape().tube(0.07, 0.07, 0.1, LILAC, {}, 12), { at: [0.3, 0.86, 0.05] });
  },
  unicornRocker(s) {
    // 白色搖搖獨角獸：彎彎的金色搖板，粉彩鬃毛和尾巴
    for (const z of [-0.25, 0.25]) s.ring(1.4, 0.04, GOLD, { at: [0, 1.45, z], rot: [0, 0, -HALF - 0.5] }, 1.0);
    s.box(0.7, 0.06, 0.55, GOLD, { at: [0, 0.05, 0] }, 0.02);
    for (const x of [-0.25, 0.25]) s.tube(0.04, 0.04, 0.35, PEARL, { at: [x, 0.08, 0] }, 8);
    s.ball(0.4, 0.2, 0.2, PEARL, { at: [0, 0.55, 0] }, 16).box(0.3, 0.06, 0.4, PINK, { at: [-0.05, 0.72, 0] }, 0.03);
    s.put(unicornHead(1.4), { at: [0.42, 0.95, 0] });
    for (let i = 0; i < 5; i++) s.ball(0.08, 0.08, 0.07, PASTEL[i]!, { at: [-0.4 - i * 0.04, 0.6 - i * 0.07, 0] }, 8);
  },
  pegasusBalloon(s) {
    // 拴在小雲朵上的飛馬氣球，會飄起來，翅膀和彩虹尾巴都張開
    for (let i = 0; i < 4; i++) s.ball(0.2, 0.13, 0.2, PEARL, { at: [Math.cos(i * 1.6) * 0.18, 0.12, Math.sin(i * 1.6) * 0.18] }, 10);
    s.tube(0.004, 0.004, 0.9, '#c8c0d8', { at: [0, 0.2, 0] }, 3);
    s.ball(0.32, 0.22, 0.2, PEARL, { at: [0, 1.3, 0] }, 14);
    s.put(unicornHead(1.0), { at: [0.35, 1.55, 0] });
    for (const z of [-1, 1]) wing(s, 1.5, [0, 1.4, z * 0.18], [z * 0.6, 0, 0], z > 0 ? PINK : SKY);
    for (const x of [-0.18, 0.18]) for (const z of [-0.1, 0.1]) s.tube(0.04, 0.03, 0.25, PEARL, { at: [x, 0.95, z], rot: [0, 0, x * 1.5] }, 6);
    for (let i = 0; i < 6; i++) s.ball(0.07, 0.07, 0.06, PASTEL[i]!, { at: [-0.35 - i * 0.06, 1.3 - i * 0.05, 0] }, 8);
  },

  unicornBust(s) {
    // 獨角獸頭的牆飾，從牆上探出來，脖子下面一圈花環
    s.tube(0.28, 0.28, 0.04, LILAC, { at: [0, 0.4, 0], rot: FLAT }, 24).ring(0.28, 0.02, GOLD, { at: [0, 0.4, 0.04] });
    s.put(unicornHead(1.6), { at: [0, 0.5, 0.18], rot: [0, -HALF, 0] });
    ring(10, (a) => s.ball(0.04, 0.04, 0.03, PASTEL[Math.round(a * 2) % 6]!, { at: [Math.cos(a) * 0.15, 0.2 + Math.sin(a) * 0.05, 0.15 + Math.sin(a) * 0.04] }, 6));
  },
  starMirror(s) {
    // 星星形狀的鏡子，金框，旁邊掛一顆小月亮
    s.put(star(0.45, 0.04, GOLD), { at: [0, 0.5, 0] });
    s.put(star(0.37, 0.045, '#e8f4ff'), { at: [0, 0.5, 0.005] });
    s.box(0.1, 0.02, 0.005, WHITE, { at: [-0.1, 0.6, 0.05], rot: [0, 0, 0.6] }, 0);
    s.tube(0.003, 0.003, 0.2, GOLD, { at: [0.38, 0.6, 0.04] }, 3);
    s.put(crescent(0.12, 0.03, LEMON), { at: [0.38, 0.5, 0.05] });
  },
  dreamBunting(s) {
    // 粉彩三角旗串，每面旗子中間印一顆小愛心
    for (const x of [-0.75, 0.75]) s.ball(0.035, 0.035, 0.035, GOLD, { at: [x, 0.55, 0.03] }, 6);
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.5) / 8;
      const [x, y] = [-0.75 + t * 1.5, 0.55 - Math.sin(t * Math.PI) * 0.15];
      s.tube(0.001, 0.09, 0.02, PASTEL[i % 6]!, { at: [x, y, 0.06], rot: [HALF, 0, Math.PI], scale: [1, 1, 1.7] }, 3);
      s.put(heart(0.04, 0.01, WHITE), { at: [x, y - 0.06, 0.075] });
    }
  },

  gemBox(s) {
    // 打開的珠寶盒，粉紅絨布內裡，放著三顆閃亮寶石，蓋子內側有鏡子
    s.box(0.3, 0.1, 0.22, LILAC, {}, 0.03).box(0.26, 0.02, 0.18, PINK, { at: [0, 0.09, 0] }, 0.01);
    gem(s, 0.035, [-0.07, 0.15, 0], SKY);
    gem(s, 0.03, [0.02, 0.14, 0.03], HOT);
    gem(s, 0.028, [0.09, 0.14, -0.02], MINT);
    s.box(0.3, 0.2, 0.03, LILAC, { at: [0, 0.1, -0.12], rot: [-0.3, 0, 0] }, 0.03).box(0.22, 0.14, 0.005, '#e8f4ff', { at: [0, 0.13, -0.1], rot: [-0.3, 0, 0] }, 0.02);
  },
  hornCupcake(s) {
    // 杯子蛋糕上擠滿粉彩奶油，插著一支金角和兩隻小耳朵
    s.tube(0.08, 0.06, 0.08, PINK, {}, 14);
    for (let i = 0; i < 3; i++) s.ball(0.085 - i * 0.02, 0.04, 0.085 - i * 0.02, PASTEL[(i * 2) % 6]!, { at: [0, 0.1 + i * 0.04, 0] }, 12);
    horn(s, 0.12, 0.02, [0, 0.2, 0]);
    for (const x of [-1, 1]) s.tube(0.001, 0.025, 0.05, PEARL, { at: [x * 0.05, 0.17, 0] }, 6);
  },
  potionBottle(s) {
    // 圓肚子的魔法藥水瓶，裝著漸層彩色藥水，瓶塞是一顆星星
    s.ball(0.1, 0.1, 0.1, LILAC, { at: [0, 0.1, 0] }, 14).ball(0.102, 0.04, 0.102, PINK, { at: [0, 0.05, 0] }, 14).ball(0.085, 0.03, 0.085, SKY, { at: [0, 0.165, 0] }, 12);
    s.ball(0.02, 0.03, 0.01, WHITE, { at: [-0.05, 0.13, 0.085] }, 6);
    s.tube(0.03, 0.035, 0.08, '#eaf6ff', { at: [0, 0.19, 0] }, 10).tube(0.025, 0.025, 0.03, '#c8a070', { at: [0, 0.26, 0] }, 8);
    s.put(star(0.04, 0.015, GOLD), { at: [0, 0.32, 0] });
    s.ring(0.06, 0.008, HOT, { at: [0, 0.2, 0], rot: FLAT });
  },

  crownBed(s) {
    // 一頂大皇冠當貓床：金色尖角圍一圈，尖端鑲寶石，裡面是軟綿綿的紫色絨墊
    s.tube(0.45, 0.42, 0.3, GOLD, {}, 24);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      s.tube(0.001, 0.12, 0.25, GOLD, { at: [Math.cos(a) * 0.4, 0.3, Math.sin(a) * 0.4], scale: [1, 1, 0.35], rot: [0, -a + HALF, 0] }, 4);
      gem(s, 0.035, [Math.cos(a) * 0.42, 0.55, Math.sin(a) * 0.42], PASTEL[i % 6]!);
    }
    s.ball(0.4, 0.08, 0.4, LILAC, { at: [0, 0.28, 0] }, 16);
    ring(10, (a) => s.ball(0.025, 0.025, 0.025, PEARL, { at: [Math.cos(a) * 0.45, 0.1, Math.sin(a) * 0.45] }, 6));
  },
  cloudCastle(s) {
    // 粉色小城堡狗屋：圓門，兩座尖塔，立在一朵雲上
    for (let i = 0; i < 6; i++) s.ball(0.3, 0.15, 0.3, PEARL, { at: [-0.45 + i * 0.18, 0.1, (i % 2) * 0.2 - 0.1] }, 10);
    s.box(0.85, 0.65, 0.7, PINK, { at: [0, 0.15, 0] }, 0.05);
    for (let i = 0; i < 5; i++) s.box(0.12, 0.12, 0.7, PINK, { at: [-0.34 + i * 0.17, 0.8, 0] }, 0.02);
    s.box(0.03, 0.42, 0.36, '#7a4a8a', { at: [0.43, 0.15, 0] }, 0.18);
    s.box(0.45, 0.06, 0.6, '#ffe6f2', { at: [0.68, 0.16, 0] }, 0.03);
    for (const z of [-0.4, 0.4]) {
      s.tube(0.15, 0.15, 0.95, LILAC, { at: [-0.3, 0.15, z] }, 14).tube(0.001, 0.2, 0.4, SKY, { at: [-0.3, 1.1, z] }, 14);
      s.tube(0.003, 0.003, 0.15, GOLD, { at: [-0.3, 1.5, z] }, 3).box(0.08, 0.05, 0.003, HOT, { at: [-0.26, 1.6, z] }, 0);
    }
    s.put(heart(0.12, 0.03, HOT), { at: [0.44, 0.65, 0], rot: [0, HALF, 0] });
  },

  starSpinner(s, glow, _deco, move) {
    // 一根彩虹條紋高柱，頂上伸出好幾支彎臂，吊著星星和月亮一直繞圈轉
    s.tube(0.7, 0.8, 0.15, LILAC, {}, 24).tube(0.68, 0.68, 0.02, PINK, { at: [0, 0.15, 0] }, 24);
    for (let i = 0; i < 10; i++) s.tube(0.07, 0.07, 0.2, PASTEL[i % 6]!, { at: [0, 0.17 + i * 0.2, 0] }, 12);
    s.ball(0.1, 0.1, 0.1, GOLD, { at: [0, 2.25, 0] }, 10);
    horn(s, 0.4, 0.07, [0, 2.3, 0]);
    ring(6, (a, i) => {
      const [x, z] = [Math.cos(a) * 0.85, Math.sin(a) * 0.85];
      move.tube(0.015, 0.015, 0.85, GOLD, { at: [0, 2.1, 0], rot: [0, -a, -HALF] }, 5);
      move.tube(0.004, 0.004, 0.4, '#c8c0d8', { at: [x, 1.7, z] }, 3);
      if (i % 2) move.put(crescent(0.15, 0.05, LEMON), { at: [x, 1.6, z], rot: [0, -a, 0] });
      else move.put(star(0.15, 0.05, PASTEL[i]!), { at: [x, 1.6, z], rot: [0, -a, 0] });
    });
    ring(12, (a) => glow.ball(0.03, 0.03, 0.03, WHITE, { at: [Math.cos(a) * 0.72, 0.12, Math.sin(a) * 0.72] }, 6));
  },
};
