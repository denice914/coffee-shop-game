// 第二十二套家具：熱帶海灘。提基木雕、吊床、衝浪板、鳳梨、扶桑花、浮球燈和獨木舟，每件外形都不同。
import type { TikiKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const TIKI = '#9a5a2a';
const DARKTIKI = '#6b3a1a';
const THATCH = '#d9b36a';
const SEA = '#2ab4c8';
const CORAL = '#ff6a5a';
const HIBISCUS = '#ff3a6a';
const SUN = '#ffc93c';
const PALM = '#3fae5a';
const SAND = '#f5dca0';
const INK = '#2a2a33';
const LIME = '#a8e05a';

/** 一朵扶桑花：五片大花瓣、中間一根黃色花蕊；朝 +y */
function hibiscus(size: number, color = HIBISCUS): Shape {
  const f = new Shape();
  for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; f.ball(size * 0.55, size * 0.12, size * 0.38, color, { at: [Math.cos(a) * size * 0.45, 0, Math.sin(a) * size * 0.45], rot: [0, -a, 0.25] }, 8); }
  f.tube(size * 0.05, size * 0.05, size * 0.6, SUN, {}, 5).ball(size * 0.1, size * 0.1, size * 0.1, SUN, { at: [0, size * 0.6, 0] }, 6);
  return f;
}

/** 提基木雕臉：方方的大眼睛、寬寬的嘴，朝 +z */
function tikiFace(s: Shape, w: number, h: number, at: [number, number, number], turn = 0, wood = TIKI): void {
  const t = new Shape().box(w, h, w * 0.8, wood, {}, 0.05);
  t.box(w * 1.05, h * 0.1, w * 0.85, DARKTIKI, { at: [0, h * 0.7, 0] }, 0.02);
  for (const side of [-1, 1]) {
    t.box(w * 0.28, h * 0.16, 0.03, WHITE, { at: [side * w * 0.22, h * 0.48, w * 0.4] }, 0.02);
    t.box(w * 0.12, h * 0.1, 0.035, INK, { at: [side * w * 0.22, h * 0.5, w * 0.4] }, 0.01);
  }
  t.box(w * 0.14, h * 0.2, 0.05, DARKTIKI, { at: [0, h * 0.3, w * 0.4] }, 0.02);
  t.box(w * 0.6, h * 0.14, 0.03, DARKTIKI, { at: [0, h * 0.1, w * 0.4] }, 0.03);
  for (let i = 0; i < 4; i++) t.box(w * 0.08, h * 0.08, 0.035, WHITE, { at: [-w * 0.21 + i * w * 0.14, h * 0.14, w * 0.405] }, 0.005);
  s.put(t, { at, rot: [0, turn, 0] });
}

/** 一片棕櫚葉 */
function palmLeaf(length: number): Shape {
  const f = new Shape().tube(0.012, 0.018, length, '#6b8a3a', {}, 5);
  for (let k = 1; k < 7; k++) for (const side of [-1, 1]) f.box(0.03, 0.2 - k * 0.015, 0.01, PALM, { at: [side * 0.07, (k / 7) * length, 0], rot: [0, 0, side * 1.1] }, 0);
  return f;
}

// ---------- 座位 ----------

const TIKI_SEAT: SeatLook = {
  forms: { rug: 'fringe', table: 'stump', stool: 'stump', arm: 'log' },
  rug: [THATCH, SEA], frame: TIKI, cushion: SEA, arm: TIKI, top: THATCH, edge: DARKTIKI, leg: TIKI, stool: TIKI,
  back(s) {
    // 三根提基木雕柱子當靠背，中間高、兩邊低，頂上插著棕櫚葉
    for (const [z, h] of [[-0.6, 1.0], [0, 1.3], [0.6, 1.0]] as const) tikiFace(s, 0.38, h, [-0.45, 0.2, z], Math.PI / 2, z === 0 ? TIKI : '#b06a3a');
    for (const z of [-0.6, 0, 0.6]) for (const r of [-0.6, 0, 0.6]) s.put(palmLeaf(0.35), { at: [-0.45, z === 0 ? 1.5 : 1.2, z], rot: [r, 0, 0] });
  },
  center: () => {
    const c = new Shape().ball(0.06, 0.055, 0.06, '#8a5a2a', {}, 10).tube(0.004, 0.004, 0.1, CORAL, { at: [0.02, 0.04, 0], rot: [0, 0, -0.3] }, 4);
    c.put(hibiscus(0.06), { at: [-0.03, 0.05, 0.02], rot: [0.4, 0, 0.3] });
    return c;
  },
};

const HAMMOCK_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'drum', stool: 'basket', arm: 'rail' },
  rug: [SEA, WHITE], frame: TIKI, cushion: CORAL, arm: THATCH, top: SAND, edge: SEA, leg: TIKI, stool: THATCH,
  back(s) {
    // 兩根彎彎的椰子樹幹，中間綁著一張彩色條紋吊床
    for (const z of [-0.85, 0.85]) {
      for (let k = 0; k < 7; k++) s.tube(0.07, 0.08, 0.22, k % 2 ? '#a07040' : '#8a5a30', { at: [-0.5 + Math.sin(k * 0.2) * 0.05, k * 0.22, z] }, 8);
      ring(6, (a) => s.put(palmLeaf(0.5), { at: [-0.48, 1.55, z], rot: [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2] }));
      s.ball(0.06, 0.06, 0.06, '#6b4a2a', { at: [-0.42, 1.5, z] }, 8);
    }
    const colors = [CORAL, SUN, SEA, LIME, HIBISCUS, WHITE];
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.5) / 12;
      const z = -0.8 + t * 1.6;
      s.box(0.35, 0.04, 0.14, colors[i % 6]!, { at: [-0.45, 1.05 - Math.sin(t * Math.PI) * 0.35, z], rot: [Math.cos(t * Math.PI) * 0.45, 0, 0.3] }, 0.01);
    }
  },
  center: () => new Shape().tube(0.04, 0.03, 0.12, SUN, {}, 10).tube(0.005, 0.005, 0.12, HIBISCUS, { at: [0.02, 0.08, 0], rot: [0, 0, -0.3] }, 4).box(0.04, 0.004, 0.04, CORAL, { at: [0.02, 0.16, 0], rot: [0, 0.5, 0.2] }, 0),
};

const SURF_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [SAND, SEA], top: SEA, edge: WHITE, leg: TIKI,
  chair(s) {
    // 條紋布海灘椅：木框斜斜的、帆布椅面往下垂
    for (const z of [-0.25, 0.25]) {
      s.box(0.05, 0.05, 0.05, TIKI, { at: [0.22, 0, z] }, 0.01).box(0.04, 0.95, 0.04, TIKI, { at: [-0.02, 0, z], rot: [0, 0, 0.35] }, 0.01);
      s.box(0.04, 0.55, 0.04, TIKI, { at: [0.2, 0, z], rot: [0, 0, -0.4] }, 0.01);
      s.box(0.45, 0.04, 0.04, TIKI, { at: [0.03, 0.45, z] }, 0.01);
    }
    for (let i = 0; i < 5; i++) s.box(0.08, 0.6, 0.5, i % 2 ? WHITE : SEA, { at: [-0.18 + i * 0.025, 0.36 + i * 0.01, 0], rot: [0, 0, 0.35] }, 0.005);
    s.box(0.4, 0.04, 0.5, SEA, { at: [0.05, 0.38, 0] }, 0.01);
  },
  table(s) {
    // 衝浪板當桌面，架在兩根木樁上，板上一條紅色中線
    for (const x of [-0.25, 0.25]) s.tube(0.09, 0.1, 0.62, TIKI, { at: [x, 0, 0] }, 10);
    const board = new Shape().ball(0.9, 0.04, 0.38, WHITE, {}, 20);
    board.ball(0.85, 0.045, 0.06, CORAL, {}, 12).ball(0.2, 0.046, 0.15, SEA, { at: [0.4, 0, 0] }, 12);
    s.put(board, { at: [0, 0.65, 0], rot: [0, 0, 0] });
  },
  center: () => new Shape().put(hibiscus(0.07), { at: [0, 0.01, 0] }),
};

const PINEAPPLE_DINING: DiningLook = {
  forms: { rug: 'round', table: 'drum' },
  rug: [SUN, PALM], top: SUN, edge: PALM, leg: '#c8902a',
  chair(s) {
    // 半顆鳳梨挖空當椅子：黃色菱格外殼，後面一束尖尖的綠葉當椅背
    s.tube(0.27, 0.24, 0.42, SUN, {}, 14);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) {
      const a = i * (Math.PI / 3) + k * 0.5;
      s.box(0.06, 0.06, 0.02, '#c8902a', { at: [Math.cos(a) * 0.265, 0.08 + k * 0.13, Math.sin(a) * 0.265], rot: [0, -a + Math.PI / 2, Math.PI / 4] }, 0);
    }
    s.tube(0.25, 0.25, 0.05, '#fff0a0', { at: [0, 0.42, 0] }, 14);
    for (let i = 0; i < 7; i++) {
      const z = -0.24 + i * 0.08;
      s.tube(0.035, 0.001, 0.55 + Math.sin((i / 6) * Math.PI) * 0.3, i % 2 ? PALM : '#4fc66a', { at: [-0.22, 0.4, z], rot: [(z) * 0.8, 0, 0.15], scale: [1, 1, 0.4] }, 4);
    }
  },
  center: () => {
    const c = new Shape().ball(0.05, 0.07, 0.05, SUN, { at: [0, 0.06, 0] }, 10);
    for (let i = 0; i < 5; i++) c.tube(0.012, 0.001, 0.07, PALM, { at: [0, 0.12, 0], rot: [Math.cos(i * 1.2) * 0.4, 0, Math.sin(i * 1.2) * 0.4] }, 4);
    return c;
  },
};

// ---------- 全部 20 件 ----------

export const TIKI_MODELS: Record<TikiKind, Build> = {
  tikiSeat: (s) => seatSet(s, TIKI_SEAT),
  hammockSeat: (s) => seatSet(s, HAMMOCK_SEAT),
  surfDining: (s) => diningSet(s, SURF_DINING),
  pineappleDining: (s) => diningSet(s, PINEAPPLE_DINING),

  towelRug(s) {
    // 攤在沙上的條紋浴巾，旁邊一副太陽眼鏡和一顆海星
    s.ball(1.2, 0.01, 0.78, SAND, { at: [0, 0.005, 0] }, 18);
    const stripes = [CORAL, WHITE, SUN, WHITE, SEA, WHITE, CORAL];
    stripes.forEach((c, i) => s.box(0.22, 0.025, 1.0, c, { at: [-0.66 + i * 0.22, 0, 0] }, 0.01));
    for (const x of [-0.08, 0.08]) s.tube(0.06, 0.06, 0.02, INK, { at: [0.95 + x, 0.02, -0.4] }, 12);
    s.box(0.04, 0.02, 0.01, INK, { at: [0.95, 0.03, -0.4] }, 0);
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; s.tube(0.04, 0.001, 0.12, CORAL, { at: [-0.95, 0.02, 0.45], rot: [0, -a, -Math.PI / 2] }, 5); }
  },
  hibiscusRug(s) {
    // 一朵超大的扶桑花地毯：五片粉紅花瓣、深紅花心
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5 + 0.3; s.ball(0.6, 0.015, 0.45, HIBISCUS, { at: [Math.cos(a) * 0.5, 0.01, Math.sin(a) * 0.5], rot: [0, -a, 0] }, 14); }
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5 + 0.3; s.ball(0.3, 0.018, 0.2, '#ff8aa8', { at: [Math.cos(a) * 0.45, 0.012, Math.sin(a) * 0.45], rot: [0, -a, 0] }, 10); }
    disc(s, 0.28, 0.28, '#c81a4a', 0, 0, 0.03);
    for (let i = 0; i < 6; i++) disc(s, 0.04, 0.04, SUN, Math.cos(i) * 0.12, Math.sin(i) * 0.12, 0.04);
  },

  hibiscusPot(s) {
    // 編織籃盆裡一叢綠葉，開著三朵紅色扶桑花
    s.tube(0.24, 0.2, 0.32, THATCH, {}, 14);
    for (const y of [0.08, 0.18, 0.28]) s.ring(0.22 + y * 0.1, 0.012, '#b08a4a', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    for (const [x, y, z, r] of [[0, 0.65, 0, 0.26], [-0.15, 0.55, 0.1, 0.18], [0.15, 0.6, -0.08, 0.2], [0.05, 0.85, 0.05, 0.16]] as const) s.ball(r, r * 0.8, r, PALM, { at: [x, y, z] }, 10);
    for (const [x, y, z] of [[0.12, 0.88, 0.18], [-0.2, 0.75, 0.12], [0.18, 0.7, -0.15]] as const) s.put(hibiscus(0.12), { at: [x, y, z], rot: [x * 2, 0, -z * 2 + 0.5] });
  },
  birdParadise(s) {
    // 天堂鳥：寬大的槳狀葉子，頂上開出像鳥頭一樣的橘藍花
    s.tube(0.22, 0.18, 0.3, '#e8e0d0', {}, 14);
    for (const [r, len] of [[-0.35, 1.0], [0.3, 1.1], [0.0, 0.9], [-0.6, 0.8], [0.6, 0.85]] as const) {
      s.tube(0.012, 0.015, len, '#5a8a3a', { at: [0, 0.3, 0], rot: [r * 0.5, 0, r] }, 5);
      s.ball(0.06, 0.22, 0.12, PALM, { at: [Math.sin(-r) * len, 0.3 + Math.cos(r) * len, Math.sin(r * 0.5) * len], rot: [r * 0.5, 0, r] }, 10);
    }
    for (const [x, y] of [[0.05, 1.35], [-0.15, 1.15]] as const) {
      s.tube(0.012, 0.012, y - 0.3, '#5a8a3a', { at: [x, 0.3, 0.05] }, 5);
      s.tube(0.03, 0.001, 0.22, '#3a5a9a', { at: [x, y, 0.05], rot: [0, 0, -Math.PI / 2 + 0.2] }, 6);
      for (let k = 0; k < 3; k++) s.tube(0.02, 0.001, 0.16, '#ff8a2a', { at: [x + 0.06, y + 0.02, 0.05], rot: [(k - 1) * 0.3, 0, -0.4 + k * 0.2] }, 4);
    }
  },

  floatLamp(s, glow) {
    // 漂流木立柱上掛著漁網，網裡包著三顆藍綠色玻璃浮球燈
    s.tube(0.2, 0.24, 0.05, SAND, {}, 12);
    const driftwood = new Shape().tube(0.05, 0.07, 1.6, '#c8b090', {}, 7).tube(0.03, 0.04, 0.4, '#c8b090', { at: [0, 1.3, 0], rot: [0, 0, -0.7] }, 6);
    s.put(driftwood, { at: [-0.1, 0.05, 0] });
    for (const [x, y, z, r] of [[0.18, 1.25, 0, 0.13], [0.05, 0.95, 0.08, 0.11], [0.2, 0.72, -0.06, 0.1]] as const) {
      glow.ball(r, r, r, '#7ae0d8', { at: [x, y, z] }, 12);
      for (let k = 0; k < 3; k++) s.ring(r * 1.02, 0.005, '#8a7a5a', { at: [x, y, z], rot: [0, (k * Math.PI) / 3, 0] });
      s.tube(0.004, 0.004, 0.15, '#8a7a5a', { at: [x, y + r, z] }, 3);
    }
  },
  pineLamp(s, glow) {
    // 一顆會發光的大鳳梨立在木柱上
    s.tube(0.18, 0.22, 0.05, TIKI, {}, 12).tube(0.04, 0.05, 0.9, TIKI, { at: [0, 0.05, 0] }, 8);
    glow.ball(0.18, 0.26, 0.18, SUN, { at: [0, 1.2, 0] }, 14);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const a = i * (Math.PI / 3) + k * 0.5; s.box(0.04, 0.04, 0.01, '#c8902a', { at: [Math.cos(a) * 0.175, 1.03 + k * 0.1, Math.sin(a) * 0.175], rot: [0, -a + Math.PI / 2, Math.PI / 4] }, 0); }
    for (let i = 0; i < 7; i++) s.tube(0.03, 0.001, 0.3, PALM, { at: [0, 1.42, 0], rot: [Math.cos(i * 0.9) * 0.45, 0, Math.sin(i * 0.9) * 0.45], scale: [1, 1, 0.4] }, 4);
  },

  tikiBar(s, _glow, deco) {
    // 竹子小吧台：茅草屋簷、前面一排竹管，正中間一張提基木雕臉
    s.box(1.2, 0.95, 0.6, '#c8a060', {}, 0.03);
    for (let i = 0; i < 12; i++) s.tube(0.045, 0.045, 0.95, i % 2 ? '#d8b878' : '#c8a060', { at: [-0.55 + i * 0.1, 0, 0.3] }, 8);
    s.box(1.3, 0.06, 0.66, TIKI, { at: [0, 0.95, 0] }, 0.02);
    tikiFace(s, 0.22, 0.4, [0, 0.35, 0.35], 0);
    for (const x of [-0.58, 0.58]) s.tube(0.035, 0.035, 0.7, '#c8a060', { at: [x, 1.0, -0.25] }, 8);
    for (let i = 0; i < 14; i++) s.box(0.11, 0.25, 0.4, i % 2 ? THATCH : '#c8a05a', { at: [-0.65 + i * 0.1, 1.48, -0.05], rot: [0.35, 0, 0] }, 0.01);
    deco.tube(0.05, 0.04, 0.14, CORAL, { at: [-0.3, 1.0, 0] }, 10).ball(0.06, 0.06, 0.06, '#8a5a2a', { at: [0.3, 1.06, 0] }, 10);
  },
  surfRack(s, _glow, deco) {
    // 木架上直立著三塊彩色衝浪板當背板，前面兩層放商品
    for (const [x, c] of [[-0.38, CORAL], [0, SEA], [0.38, SUN]] as const) {
      const board = new Shape().ball(0.18, 0.9, 0.04, c, {}, 16).box(0.03, 1.6, 0.085, WHITE, {}, 0);
      s.put(board, { at: [x, 0.95, -0.22] });
    }
    for (const x of [-0.56, 0.56]) s.box(0.06, 1.0, 0.5, TIKI, { at: [x, 0, 0] }, 0.01);
    for (const y of [0.4, 0.9]) s.box(1.18, 0.05, 0.5, TIKI, { at: [0, y - 0.05, 0] }, 0.01);
    s.box(1.18, 0.08, 0.5, DARKTIKI, {}, 0.01);
    deco.put(hibiscus(0.1), { at: [-0.2, 0.42, 0] }).ball(0.08, 0.07, 0.08, '#8a5a2a', { at: [0.2, 0.97, 0] }, 10);
  },

  seaTurtle(s) {
    // 綠色小海龜趴在沙堆上：圓殼上一格格花紋，四隻槳一樣的鰭
    s.ball(0.38, 0.08, 0.28, SAND, { at: [0, 0.04, 0] }, 14);
    s.ball(0.3, 0.17, 0.24, '#3a8a5a', { at: [0, 0.18, 0] }, 16);
    for (const [x, z] of [[0, 0], [-0.14, 0.1], [-0.14, -0.1], [0.13, 0.1], [0.13, -0.1]] as const) s.tube(0.07, 0.07, 0.02, '#5ab07a', { at: [x, 0.28 + (x === 0 ? 0.04 : 0), z], rot: [x * 0.8 > 0 ? -z : z, 0, -x] }, 6);
    s.ball(0.1, 0.08, 0.08, '#7ac08a', { at: [0.35, 0.2, 0] }, 12);
    for (const z of [-0.04, 0.04]) s.ball(0.015, 0.018, 0.015, INK, { at: [0.43, 0.23, z] }, 6);
    for (const [x, z] of [[0.18, 0.22], [0.18, -0.22], [-0.2, 0.18], [-0.2, -0.18]] as const) s.ball(0.12, 0.03, 0.06, '#7ac08a', { at: [x, 0.12, z], rot: [0, Math.sign(z) * (x > 0 ? -0.6 : 0.6), 0] }, 8);
  },
  canoe(s) {
    // 長長的木頭獨木舟，船身彎彎的，旁邊伸出平衡浮木，船上擱著一支槳
    const hull = new Shape().ball(0.22, 0.2, 0.85, TIKI, {}, 18);
    s.put(hull, { at: [0, 0.22, 0], scale: [1, 1, 1] });
    s.ball(0.17, 0.04, 0.75, '#5a3018', { at: [0, 0.36, 0] }, 14);
    for (const z of [-0.85, 0.85]) s.tube(0.001, 0.05, 0.12, TIKI, { at: [0, 0.32, z] }, 6);
    for (const z of [-0.3, 0.3]) s.tube(0.02, 0.02, 0.5, '#c8a060', { at: [0, 0.38, z], rot: [0, 0, -Math.PI / 2] }, 6);
    s.ball(0.06, 0.06, 0.55, '#c8a060', { at: [0.5, 0.25, 0] }, 10);
    for (const z of [-0.3, 0.3]) s.tube(0.015, 0.015, 0.15, '#c8a060', { at: [0.5, 0.25, z] }, 5);
    const paddle = new Shape().tube(0.015, 0.015, 0.9, '#c8a060', {}, 5).ball(0.07, 0.15, 0.015, CORAL, { at: [0, 0.95, 0] }, 10);
    s.put(paddle, { at: [-0.05, 0.4, -0.35], rot: [Math.PI / 2 - 0.15, 0.2, 0] });
    for (let i = 0; i < 3; i++) s.ball(0.18, 0.012, 0.18, i % 2 ? '#7ad0e0' : SEA, { at: [0, 0.005, -0.4 + i * 0.4] }, 10);
  },

  leiWall(s) {
    // 一大圈彩色花朵串成的花圈項鍊，掛在牆上的木釘
    s.ball(0.025, 0.025, 0.03, TIKI, { at: [0, 0.62, 0.02] }, 6);
    const colors = [HIBISCUS, SUN, WHITE, CORAL, '#c87aff'];
    for (let i = 0; i < 20; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 20) * Math.PI * 2;
      s.ball(0.05, 0.05, 0.04, colors[i % 5]!, { at: [Math.cos(a) * 0.42, 0.33 + Math.sin(a) * 0.27, 0.05] }, 8);
      s.ball(0.02, 0.02, 0.02, SUN, { at: [Math.cos(a) * 0.42, 0.33 + Math.sin(a) * 0.27, 0.09] }, 5);
    }
  },
  surfSign(s) {
    // 衝浪板形狀的木招牌，上面畫著一道大浪和一顆太陽
    const board = new Shape().ball(0.6, 0.24, 0.03, '#d8a868', {}, 20);
    s.put(board, { at: [0, 0.25, 0.03] });
    s.ring(0.14, 0.035, SEA, { at: [-0.2, 0.18, 0.06] }, Math.PI * 1.3);
    s.ring(0.08, 0.025, '#7ad0e0', { at: [-0.18, 0.2, 0.065] }, Math.PI * 1.4);
    s.box(0.5, 0.04, 0.01, SEA, { at: [0.05, 0.06, 0.055] }, 0);
    s.ball(0.07, 0.07, 0.01, SUN, { at: [0.3, 0.32, 0.06] }, 12);
    ring(8, (a) => s.box(0.04, 0.012, 0.01, SUN, { at: [0.3 + Math.cos(a) * 0.11, 0.32 + Math.sin(a) * 0.11, 0.06], rot: [0, 0, a] }, 0));
  },
  ukulele(s) {
    // 一把小小的烏克麗麗掛在牆上，琴頸上綁著一朵花
    const u = new Shape();
    u.ball(0.16, 0.17, 0.05, '#d8904a', { at: [0, 0.18, 0] }, 14).ball(0.12, 0.13, 0.05, '#d8904a', { at: [0, 0.42, 0] }, 14);
    u.tube(0.045, 0.045, 0.012, INK, { at: [0, 0.3, 0.05], rot: [Math.PI / 2, 0, 0] }, 12);
    u.box(0.05, 0.38, 0.03, DARKTIKI, { at: [0, 0.45, 0.03] }, 0.01).box(0.08, 0.12, 0.03, DARKTIKI, { at: [0, 0.82, 0.02] }, 0.02);
    u.box(0.08, 0.02, 0.02, DARKTIKI, { at: [0, 0.12, 0.05] }, 0);
    for (let i = 0; i < 4; i++) u.box(0.003, 0.72, 0.003, '#eeeeee', { at: [(i - 1.5) * 0.012, 0.13, 0.06] }, 0);
    s.put(u, { at: [0, 0, 0.05], rot: [0, 0, 0.1] });
    s.put(hibiscus(0.07), { at: [-0.05, 0.7, 0.09], rot: [Math.PI / 2, 0, 0] });
  },

  pineappleCup(s) {
    // 挖空的鳳梨杯，插著吸管和小紙傘
    s.ball(0.08, 0.11, 0.08, SUN, { at: [0, 0.1, 0] }, 12);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const a = i * (Math.PI / 3) + k * 0.5; s.box(0.03, 0.03, 0.008, '#c8902a', { at: [Math.cos(a) * 0.077, 0.05 + k * 0.05, Math.sin(a) * 0.077], rot: [0, -a + Math.PI / 2, Math.PI / 4] }, 0); }
    s.tube(0.06, 0.06, 0.01, '#fff0a0', { at: [0, 0.19, 0] }, 12);
    s.tube(0.006, 0.006, 0.16, CORAL, { at: [0.02, 0.15, 0], rot: [0, 0, -0.3] }, 4);
    s.tube(0.004, 0.004, 0.12, WHITE, { at: [-0.02, 0.17, 0], rot: [0, 0, 0.3] }, 4).tube(0.06, 0.001, 0.03, SEA, { at: [-0.055, 0.29, 0], rot: [0, 0, 0.3] }, 8);
  },
  shellDish(s) {
    // 扇貝形狀的小碟子，裡面放著兩顆小貝殼
    const shell = new Shape();
    for (let i = 0; i < 7; i++) { const a = -0.9 + (i * 1.8) / 6; shell.box(0.04, 0.03, 0.18, i % 2 ? '#ffd8c8' : '#ffc0b0', { at: [Math.sin(a) * 0.08, 0, Math.cos(a) * 0.08 - 0.07], rot: [0, a, 0] }, 0.015); }
    s.put(shell, { at: [0, 0, 0] });
    for (const [x, c] of [[-0.03, WHITE], [0.04, CORAL]] as const) s.ball(0.025, 0.015, 0.02, c, { at: [x, 0.04, 0] }, 8);
  },
  tikiMug(s) {
    // 提基臉造型的陶杯，上面插一片檸檬
    tikiFace(s, 0.12, 0.17, [0, 0, 0], 0, '#3a9a8a');
    s.tube(0.055, 0.055, 0.01, '#5a3018', { at: [0, 0.17, 0] }, 12);
    s.ball(0.035, 0.035, 0.008, LIME, { at: [0.05, 0.2, 0], rot: [0, 0, 0.5] }, 10);
  },
};
