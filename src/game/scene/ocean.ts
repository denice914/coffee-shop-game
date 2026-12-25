// 第九套家具：海洋世界。扇貝、帆船、鯨魚、海星、水母、燈塔、章魚、潛水艇和海盜船，每件外形都不同。
import type { OceanKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, star, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { swim, swing } from './stirring.ts';

const SEA = '#3aa6d9';
const DEEP = '#1f6f9f';
const NAVY = '#2b4a7a';
const SAND = '#f3dca8';
const CORAL = '#ff7a6b';
const PEACH = '#ffc2b0';
const PEARL = '#fff4f0';
const TEAL = '#3fc9b8';
const YELLOW = '#ffd04a';
const WOOD = '#a8714a';
const DARK = '#6e4630';
const ROPE = '#d9b57a';
const RED = '#e8484f';
const ROCK = '#8f9aa6';
const INK = '#26303a';

/** 一條小魚，頭朝 +x */
function fish(len: number, body: string, fin: string): Shape {
  const s = new Shape().ball(len * 0.5, len * 0.32, len * 0.18, body, {}, 12);
  s.tube(len * 0.3, len * 0.3, len * 0.06, fin, { at: [-len * 0.6, 0, -len * 0.03], rot: [Math.PI / 2, 0, -Math.PI / 2], scale: [1, 1, 0.9] }, 3);
  return s.ball(len * 0.06, len * 0.06, len * 0.04, INK, { at: [len * 0.28, len * 0.06, len * 0.14] }, 6);
}

/** 一段波浪的海帶，由下往上一片片疊 */
function kelpStrand(s: Shape, x: number, z: number, h: number, color: string, phase: number) {
  for (let i = 0; i < Math.round(h / 0.16); i++) {
    const y = 0.3 + i * 0.16;
    s.ball(0.08, 0.13, 0.03, color, { at: [x + Math.sin(i * 0.9 + phase) * 0.06, y, z], rot: [0, phase, Math.sin(i * 0.9 + phase) * 0.4] }, 8);
  }
}

// ---------- 座位 ----------

const SHELL_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'pedestal', stool: 'round', arm: 'roll' },
  rug: [PEACH, '#fff0e6'], frame: PEACH, cushion: PEARL, arm: PEACH, top: '#fff7ea', edge: CORAL, leg: SAND, stool: CORAL,
  back(s) {
    // 打開的大扇貝殼：一條條放射的貝殼紋，頂端有一顆珍珠
    for (let i = 0; i < 9; i++) {
      const a = -1.15 + i * (2.3 / 8);
      s.box(0.12, 1.15, 0.32, i % 2 ? PEACH : '#ffd8c8', { at: [-0.4, 0.2, 0], rot: [a, 0, 0] }, 0.06);
    }
    s.ball(0.16, 0.12, 0.3, CORAL, { at: [-0.4, 0.25, 0] }, 12);
    s.ball(0.11, 0.11, 0.11, PEARL, { at: [-0.32, 1.42, 0] }, 14);
  },
  center: () => new Shape().tube(0.001, 0.06, 0.16, PEACH, { rot: [0, 0, 0] }, 10).ring(0.05, 0.012, CORAL, { at: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0] }),
};

const BOAT_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'trestle', stool: 'basket', arm: 'rail' },
  rug: [NAVY, '#e6f4ff'], frame: WOOD, cushion: '#e6f4ff', arm: WOOD, top: '#f0d6a8', edge: DARK, leg: DARK, stool: SEA,
  back(s) {
    // 藍白條紋的船身當靠背，插著桅桿和白帆，還掛著救生圈
    for (let i = 0; i < 4; i++) s.box(0.14, 0.2, 1.7 - i * 0.06, i % 2 ? WHITE : SEA, { at: [-0.4, 0.2 + i * 0.2, 0] }, 0.04);
    s.tube(0.035, 0.04, 1.7, DARK, { at: [-0.46, 0.2, -0.55] }, 8);
    s.tube(0.001, 0.55, 1.05, WHITE, { at: [-0.46, 0.75, -0.2], rot: [0, Math.PI / 2, 0], scale: [0.12, 1, 0.75] }, 3);
    s.box(0.03, 0.18, 0.28, RED, { at: [-0.46, 1.72, -0.42] }, 0.01);
    s.ring(0.16, 0.055, RED, { at: [-0.3, 0.68, 0.48], rot: [0, Math.PI / 2, 0] });
    for (let i = 0; i < 4; i++) s.ring(0.16, 0.058, WHITE, { at: [-0.3, 0.68, 0.48], rot: [0, Math.PI / 2, (i * Math.PI) / 2] }, 0.5);
  },
  center: () => new Shape().tube(0.04, 0.05, 0.08, '#e6f4ff', {}, 10).ball(0.03, 0.05, 0.03, SEA, { at: [0, 0.12, 0] }, 8),
};

const WHALE_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'drum', stool: 'mushroom', arm: 'balls' },
  rug: [SEA, '#dff3ff'], frame: DEEP, cushion: '#dff3ff', arm: SEA, top: '#fff7ea', edge: DEEP, leg: DEEP, stool: '#9fdcff',
  back(s) {
    // 在後面游的大藍鯨：圓圓的身體、白肚子、尾巴和噴水
    s.ball(0.32, 0.55, 1.0, SEA, { at: [-0.42, 0.6, 0.05] }, 18);
    s.ball(0.2, 0.3, 0.8, '#dff3ff', { at: [-0.22, 0.45, 0.1] }, 14);
    s.ball(0.05, 0.05, 0.03, INK, { at: [-0.14, 0.72, 0.72] }, 8);
    s.ball(0.05, 0.03, 0.04, '#ff9ab0', { at: [-0.12, 0.6, 0.8] }, 6);
    s.ball(0.12, 0.08, 0.3, SEA, { at: [-0.42, 0.5, -1.0], rot: [0.5, 0, 0] }, 10);
    for (const side of [-1, 1]) s.ball(0.06, 0.24, 0.12, SEA, { at: [-0.42 + side * 0.12, 0.72, -1.15], rot: [0, 0, side * 0.9] }, 10);
    for (const [y, z, r] of [[1.25, 0.35, 0.06], [1.4, 0.28, 0.07], [1.38, 0.46, 0.06], [1.52, 0.38, 0.05]] as const) s.ball(r, r, r, '#bfe8ff', { at: [-0.42, y, z] }, 8);
    s.tube(0.03, 0.04, 0.18, '#bfe8ff', { at: [-0.42, 1.08, 0.36] }, 8);
  },
  center: () => new Shape().ball(0.07, 0.04, 0.07, SAND, { at: [0, 0.03, 0] }, 10).put(star(0.07, 0.02, CORAL), { at: [0, 0.06, 0], rot: [-Math.PI / 2, 0, 0] }),
};

// ---------- 全部 20 件 ----------

export const OCEAN_MODELS: Record<OceanKind, Build> = {
  shellSeat: (s) => seatSet(s, SHELL_SEAT),
  boatSeat: (s) => seatSet(s, BOAT_SEAT),
  whaleSeat: (s) => seatSet(s, WHALE_SEAT),

  starfishRug(s) {
    // 五隻手臂的大海星，上面有小圓點
    ring(5, (a) => {
      s.ball(0.55, 0.02, 0.24, CORAL, { at: [Math.cos(a) * 0.42, 0.012, Math.sin(a) * 0.42], rot: [0, -a, 0] }, 14);
      for (const k of [0.3, 0.55, 0.78]) disc(s, 0.045, 0.045, '#ffd2a8', Math.cos(a) * k, Math.sin(a) * k, 0.036);
    });
    disc(s, 0.32, 0.32, CORAL, 0, 0, 0.028);
    disc(s, 0.12, 0.12, '#ffd2a8', 0, 0, 0.036);
  },
  fishRug(s) {
    // 一條大魚的形狀：圓身體、三角尾巴、條紋和大眼睛
    disc(s, 0.78, 0.55, YELLOW, 0.2, 0, 0.022);
    s.tube(0.45, 0.45, 0.022, CORAL, { at: [-0.78, 0, 0], rot: [0, Math.PI / 2, 0], scale: [1.1, 1, 0.9] }, 3);
    for (const x of [-0.15, 0.15]) s.box(0.1, 0.026, 0.9 - Math.abs(x) * 0.6, CORAL, { at: [x, 0, 0] }, 0.01);
    disc(s, 0.14, 0.14, WHITE, 0.62, 0.12, 0.03);
    disc(s, 0.07, 0.07, INK, 0.65, 0.14, 0.034);
    s.tube(0.2, 0.2, 0.024, CORAL, { at: [0.2, 0, -0.55], rot: [0, 0, 0], scale: [1, 1, 0.5] }, 3);
  },
  bubbleRug(s) {
    // 一群大大小小的泡泡，每顆都有白色亮點
    for (const [x, z, r, c] of [[0, 0, 0.55, SEA], [-0.6, 0.45, 0.32, TEAL], [0.62, -0.4, 0.34, '#7fcfff'], [0.55, 0.5, 0.26, TEAL], [-0.55, -0.48, 0.28, '#7fcfff'], [0, 0.72, 0.16, SEA], [0.85, 0.08, 0.13, SEA]] as const) {
      disc(s, r, r, c, x, z, 0.022);
      s.ring(r * 0.82, 0.012, '#dff3ff', { at: [x, 0.024, z], rot: [Math.PI / 2, 0, 0] });
      disc(s, r * 0.18, r * 0.14, WHITE, x - r * 0.4, z - r * 0.4, 0.03);
    }
  },

  kelp(s) {
    // 沙色的盆子裡長出幾條彎彎的海帶，旁邊有小石頭
    s.tube(0.3, 0.24, 0.3, SAND, {}, 12).tube(0.31, 0.31, 0.04, '#e3c48a', { at: [0, 0.28, 0] }, 12);
    for (const [x, z, h, c, p] of [[0, 0, 1.2, '#3d9650', 0], [-0.13, 0.08, 0.9, '#5dbb63', 1.5], [0.13, -0.06, 1.0, '#2e8a64', 3], [0.04, 0.14, 0.7, '#5dbb63', 4.5]] as const) kelpStrand(s, x, z, h, c, p);
    for (const [x, z] of [[0.18, 0.16], [-0.2, -0.12]] as const) s.ball(0.06, 0.04, 0.06, ROCK, { at: [x, 0.33, z] }, 8);
  },
  coralPot(s) {
    // 礁石上長著分叉的粉紅珊瑚和一顆腦珊瑚
    s.ball(0.42, 0.22, 0.38, ROCK, { at: [0, 0.12, 0] }, 10);
    const branch = (x: number, z: number, h: number, lean: number, c: string) => {
      s.tube(0.035, 0.05, h, c, { at: [x, 0.25, z], rot: [lean * 0.5, 0, lean] }, 8);
      for (const side of [-1, 1]) s.tube(0.025, 0.035, h * 0.5, c, { at: [x - Math.sin(lean) * h * 0.55, 0.25 + h * 0.5, z], rot: [0, 0, lean + side * 0.6] }, 7);
    };
    branch(-0.12, 0, 0.6, 0.2, '#ff7aa8');
    branch(0.05, 0.08, 0.5, -0.25, CORAL);
    branch(0.1, -0.1, 0.4, -0.5, '#ff7aa8');
    s.ball(0.16, 0.12, 0.16, '#ffb35c', { at: [0.2, 0.32, 0.15] }, 12);
    for (let i = 0; i < 3; i++) s.ring(0.1 - i * 0.03, 0.012, '#e8903a', { at: [0.2, 0.42 - i * 0.01, 0.15], rot: [Math.PI / 2, 0, i] });
    s.put(fish(0.18, YELLOW, CORAL), { at: [-0.25, 0.75, 0.2], rot: [0, 0.4, 0] });
  },
  coralTree(s) {
    // 一大片扇形的珊瑚，枝枝分岔，旁邊游著兩條小魚
    s.ball(0.55, 0.25, 0.4, ROCK, { at: [0, 0.12, 0] }, 10).ball(0.25, 0.15, 0.2, '#a8b2bc', { at: [0.3, 0.25, 0.1] }, 8);
    const grow = (x: number, y: number, a: number, len: number, depth: number) => {
      s.tube(0.025 + depth * 0.014, 0.035 + depth * 0.016, len, depth > 2 ? '#e8507a' : '#ff7aa8', { at: [x, y, 0], rot: [0, 0, a] }, 6);
      const [tx, ty] = [x - Math.sin(a) * len, y + Math.cos(a) * len];
      if (depth === 0) {
        s.ball(0.05, 0.05, 0.05, '#ffb3cc', { at: [tx, ty, 0] }, 6);
        return;
      }
      grow(tx, ty, a - 0.4, len * 0.72, depth - 1);
      grow(tx, ty, a + 0.4, len * 0.72, depth - 1);
    };
    grow(0, 0.3, 0, 0.62, 4);
    s.put(fish(0.22, '#7fcfff', YELLOW), { at: [0.45, 1.2, 0.25], rot: [0, Math.PI, 0] });
    s.put(fish(0.18, YELLOW, '#7fcfff'), { at: [-0.4, 0.9, 0.25] });
    s.put(star(0.12, 0.03, CORAL), { at: [-0.25, 0.28, 0.3], rot: [-1.0, 0, 0] });
  },

  jellyLamp(s, glow) {
    // 一隻發光的水母飄在貝殼底座上，觸手垂下來
    s.tube(0.28, 0.32, 0.08, PEACH, {}, 10).tube(0.02, 0.02, 0.9, '#e0e8f0', { at: [0, 0.08, 0] }, 6);
    s.ball(0.36, 0.3, 0.36, '#ffb3e0', { at: [0, 1.38, 0] }, 18).tube(0.36, 0.36, 0.05, '#ff8fd0', { at: [0, 1.36, 0] }, 18);
    glow.ball(0.26, 0.2, 0.26, WHITE, { at: [0, 1.38, 0] }, 12);
    ring(8, (a, i) => {
      for (let k = 0; k < 4; k++) s.ball(0.025, 0.07, 0.025, i % 2 ? '#ffb3e0' : '#d9a8ff', { at: [Math.cos(a) * (0.24 + Math.sin(k + i) * 0.04), 1.28 - k * 0.12, Math.sin(a) * (0.24 + Math.sin(k + i) * 0.04)] }, 6);
    });
    for (const [x, z] of [[0.15, 0.2], [-0.2, 0.1]] as const) s.ball(0.035, 0.03, 0.035, WHITE, { at: [x, 1.6, z] }, 6);
  },
  lighthouse(s, glow) {
    // 紅白條紋的燈塔，頂端玻璃燈室會亮
    s.tube(0.32, 0.36, 0.12, ROCK, {}, 10);
    for (let i = 0; i < 5; i++) s.tube(0.26 - (i + 1) * 0.025, 0.26 - i * 0.025, 0.28, i % 2 ? WHITE : RED, { at: [0, 0.12 + i * 0.28, 0] }, 14);
    s.tube(0.2, 0.2, 0.04, INK, { at: [0, 1.52, 0] }, 14).ring(0.2, 0.012, INK, { at: [0, 1.62, 0], rot: [Math.PI / 2, 0, 0] });
    glow.tube(0.12, 0.12, 0.2, WHITE, { at: [0, 1.56, 0] }, 12);
    for (let i = 0; i < 6; i++) s.tube(0.01, 0.01, 0.2, INK, { at: [Math.cos(i) * 0.13, 1.56, Math.sin(i) * 0.13] }, 4);
    s.tube(0.001, 0.18, 0.2, RED, { at: [0, 1.76, 0] }, 14).ball(0.03, 0.03, 0.03, GOLD, { at: [0, 1.97, 0] }, 6);
    s.box(0.1, 0.16, 0.02, '#7fcfff', { at: [0, 0.6, 0.2] }, 0.01);
  },

  crateStack(s, _glow, deco) {
    // 三個疊起來的開口木箱，每個都有一點歪，最上面掛著漁網
    for (let k = 0; k < 3; k++) {
      const c = new Shape();
      c.box(1.0, 0.06, 0.5, WOOD, {}, 0.01).box(1.0, 0.5, 0.04, DARK, { at: [0, 0, -0.23] }, 0.01);
      for (const x of [-0.48, 0.48]) c.box(0.04, 0.5, 0.5, WOOD, { at: [x, 0, 0] }, 0.01);
      c.box(1.0, 0.08, 0.04, WOOD, { at: [0, 0.38, 0.23] }, 0.01);
      s.put(c, { at: [(k - 1) * 0.03, k * 0.5, 0], rot: [0, (k - 1) * 0.05, 0] });
    }
    for (let i = 0; i < 5; i++) s.tube(0.006, 0.006, 0.55, ROPE, { at: [-0.5 + i * 0.05, 1.0, 0.26], rot: [0, 0, 0.5] }, 3);
    deco.ring(0.12, 0.03, RED, { at: [0.5, 1.2, 0.2], rot: [0, Math.PI / 2, 0] });
  },
  sailShelf(s) {
    // 一艘小船，甲板當貨架，中間的桅桿上還有一層吊板和小帆
    s.tube(0.75, 0.5, 0.4, WOOD, { scale: [1, 1, 0.4] }, 24).tube(0.77, 0.77, 0.05, DARK, { at: [0, 0.37, 0], scale: [1, 1, 0.4] }, 24);
    s.box(1.3, 0.05, 0.5, '#c9935e', { at: [0, 0.4, 0] }, 0.02);
    for (const x of [-0.5, 0, 0.5]) s.ball(0.06, 0.06, 0.02, PEARL, { at: [x, 0.22, 0.27] }, 8);
    s.tube(0.03, 0.035, 1.5, DARK, { at: [0, 0.48, -0.2] }, 8);
    s.box(0.8, 0.05, 0.32, '#c9935e', { at: [0, 1.1, -0.06] }, 0.02);
    for (const x of [-0.38, 0.38]) s.tube(0.006, 0.006, 0.82, ROPE, { at: [x, 1.12, -0.18], rot: [0, 0, x > 0 ? -0.42 : 0.42] }, 3);
    s.tube(0.001, 0.42, 0.62, WHITE, { at: [0, 1.22, -0.18], scale: [1, 1, 0.1] }, 4);
    s.box(0.18, 0.1, 0.02, RED, { at: [0.08, 1.9, -0.2] }, 0.005);
    
  },
  barrel(s, _glow, deco) {
    // 鼓鼓的木桶，鐵箍、靠著一個小船錨，桶上擺商品
    for (const [y, r] of [[0, 0.36], [0.15, 0.4], [0.3, 0.42], [0.45, 0.42], [0.6, 0.4], [0.75, 0.36]] as const) s.tube(r, r, 0.16, WOOD, { at: [0, y, 0] }, 14);
    for (const y of [0.12, 0.8]) s.tube(0.4, 0.4, 0.05, '#5a5f6a', { at: [0, y, 0] }, 14);
    s.tube(0.35, 0.35, 0.04, '#c9935e', { at: [0, 0.91, 0] }, 14);
    const anchor = new Shape().tube(0.025, 0.025, 0.5, '#5a5f6a', {}, 6).ring(0.05, 0.015, '#5a5f6a', { at: [0, 0.55, 0] });
    anchor.ring(0.18, 0.025, '#5a5f6a', { at: [0, 0.2, 0], rot: [0, 0, Math.PI] }, Math.PI).box(0.25, 0.04, 0.04, '#5a5f6a', { at: [0, 0.38, 0] }, 0.01);
    deco.put(anchor, { at: [0.36, 0.05, 0.25], rot: [0, -0.6, 0.25] });
  },

  octopus(s) {
    // 粉紅色的章魚寶寶，八隻捲捲的腳，戴著水手帽
    s.ball(0.32, 0.36, 0.3, '#ff8fb1', { at: [0, 0.62, 0] }, 18);
    ring(8, (a) => {
      s.ball(0.07, 0.07, 0.2, '#ff8fb1', { at: [Math.cos(a) * 0.25, 0.24, Math.sin(a) * 0.25], rot: [0, -a + Math.PI / 2, 0] }, 8);
      s.ring(0.07, 0.035, '#ff8fb1', { at: [Math.cos(a) * 0.42, 0.1, Math.sin(a) * 0.42], rot: [0, -a, 0] });
    });
    for (const side of [-1, 1]) {
      s.ball(0.07, 0.08, 0.04, WHITE, { at: [side * 0.12, 0.66, 0.27] }, 10).ball(0.035, 0.04, 0.02, INK, { at: [side * 0.12, 0.66, 0.3] }, 8);
      s.ball(0.05, 0.03, 0.02, '#ff5a8a', { at: [side * 0.2, 0.55, 0.24] }, 6);
    }
    s.ring(0.05, 0.012, INK, { at: [0, 0.5, 0.28], rot: [0, 0, Math.PI] }, Math.PI);
    s.tube(0.2, 0.22, 0.1, WHITE, { at: [0, 0.94, 0] }, 14).tube(0.22, 0.22, 0.03, NAVY, { at: [0, 0.93, 0] }, 14);
  },
  turtle(s) {
    // 綠色海龜：圓頂龜殼上有六角花紋、四隻鰭和小腦袋
    s.ball(0.48, 0.3, 0.4, '#4fa86a', { at: [0, 0.3, 0] }, 16).tube(0.46, 0.46, 0.06, '#e8d38a', { at: [0, 0.18, 0], scale: [1, 1, 0.83] }, 16);
    for (const [x, z] of [[0, 0], [-0.24, 0.1], [0.24, 0.1], [-0.2, -0.18], [0.2, -0.18], [0, 0.26], [0, -0.28]] as const) s.tube(0.1, 0.1, 0.03, '#7fcf8a', { at: [x, 0.52 - Math.hypot(x, z) * 0.35, z], rot: [z * 0.9, 0, -x * 0.9] }, 6);
    for (const [x, z, a] of [[0.32, 0.36, 0.5], [-0.32, 0.36, -0.5], [0.34, -0.3, -0.6], [-0.34, -0.3, 0.6]] as const) s.ball(0.2, 0.05, 0.1, '#8fd49a', { at: [x, 0.16, z], rot: [0, a, 0] }, 10);
    s.ball(0.15, 0.14, 0.16, '#8fd49a', { at: [0, 0.32, 0.5] }, 12);
    for (const side of [-1, 1]) s.ball(0.03, 0.035, 0.02, INK, { at: [side * 0.07, 0.38, 0.63] }, 6);
  },
  submarine(s, glow) {
    // 黃色潛水艇：圓窗、潛望鏡和後面的螺旋槳
    s.tube(0.04, 0.05, 0.45, '#9aa4b0', {}, 8).ball(0.12, 0.03, 0.12, '#9aa4b0', {}, 8);
    s.ball(0.62, 0.3, 0.3, YELLOW, { at: [0, 0.75, 0] }, 18);
    s.box(0.38, 0.24, 0.26, YELLOW, { at: [0.05, 0.98, 0] }, 0.1);
    s.tube(0.025, 0.025, 0.3, '#5a5f6a', { at: [0.15, 1.2, 0] }, 6).box(0.12, 0.05, 0.05, '#5a5f6a', { at: [0.2, 1.48, 0] }, 0.02);
    for (const x of [-0.25, 0.05, 0.35]) {
      s.ring(0.07, 0.02, '#5a5f6a', { at: [x, 0.78, 0.29] });
      glow.ball(0.055, 0.055, 0.02, WHITE, { at: [x, 0.78, 0.28] }, 8);
    }
    for (let i = 0; i < 3; i++) s.ball(0.03, 0.12, 0.05, '#5a5f6a', { at: [-0.66, 0.75, 0], rot: [(i * Math.PI * 2) / 3, 0, 0] }, 8);
    s.box(0.18, 0.02, 0.4, '#f0b030', { at: [-0.5, 0.74, 0] }, 0.01);
  },
  shipWheel(s) {
    // 木頭船舵，八根把手，裝在金色底座上
    s.tube(0.28, 0.32, 0.1, NAVY, {}, 10).tube(0.06, 0.08, 0.6, DARK, { at: [0, 0.1, 0] }, 10);
    const w = new Shape().ring(0.4, 0.04, WOOD).ring(0.12, 0.05, WOOD).tube(0.06, 0.06, 0.1, GOLD, { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.05] }, 12);
    ring(8, (a) => {
      w.tube(0.02, 0.02, 0.4, WOOD, { at: [Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0], rot: [0, 0, a - Math.PI / 2] }, 6);
      w.tube(0.03, 0.035, 0.16, DARK, { at: [Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0], rot: [0, 0, a - Math.PI / 2] }, 8);
    });
    s.put(w.stirAll(swing([0, 0, 0], 0.6, 0.6)), { at: [0, 0.9, 0.1] });
  },
  aquarium(s, glow) {
    // 金框的大水族箱：沙底、水草、石頭、小魚和泡泡
    s.box(1.5, 0.35, 0.7, DARK, {}, 0.04).box(1.4, 0.06, 0.6, SAND, { at: [0, 0.35, 0] }, 0.02);
    s.box(1.46, 1.0, 0.04, '#9fdcff', { at: [0, 0.35, -0.3] }, 0.01);
    for (const [x, z] of [[-0.72, -0.32], [0.72, -0.32], [-0.72, 0.32], [0.72, 0.32]] as const) s.box(0.04, 1.06, 0.04, GOLD, { at: [x, 0.35, z] }, 0.01);
    for (const z of [-0.32, 0.32]) s.box(1.48, 0.04, 0.04, GOLD, { at: [0, 1.39, z] }, 0.01);
    for (const x of [-0.72, 0.72]) s.box(0.04, 0.04, 0.68, GOLD, { at: [x, 1.39, 0] }, 0.01);
    s.stir({ act: 'sway', at: [0, 0.4, 0], axis: [0.13, 0, 0.03], rate: 1.6 }, () => {
      kelpStrand(s, -0.5, -0.1, 0.75, '#3d9650', 0);
      kelpStrand(s, -0.38, 0.05, 0.55, '#5dbb63', 2);
    });
    s.ball(0.15, 0.1, 0.12, ROCK, { at: [0.4, 0.42, -0.05] }, 8).ball(0.08, 0.06, 0.07, '#a8b2bc', { at: [0.52, 0.42, 0.12] }, 8);
    // 三條魚各繞各的圈，游到邊邊會轉身
    s.put(fish(0.24, CORAL, YELLOW).stirAll(swim([0, 0, 0], [0.42, 0.06, 0.12], 0.55)), { at: [0.08, 0.95, 0.03] });
    s.put(fish(0.2, YELLOW, SEA).stirAll(swim([0, 0, 0], [-0.36, 0.05, 0.1], 0.75)), { at: [0.02, 0.68, 0.02] });
    s.put(fish(0.18, '#d9a8ff', '#ff8fb1').stirAll(swim([0, 0, 0], [0.3, 0.05, 0.13], 0.9)), { at: [0.2, 1.14, 0.02] });
    for (const [y, r] of [[0.8, 0.03], [1.0, 0.04], [1.22, 0.05]] as const) glow.ball(r, r, r, WHITE, { at: [0.48, y, 0.05] }, 6);
  },
  pirateShip(s) {
    // 小海盜船：木船身、兩根桅桿、白帆、骷髏旗和船頭的小窗
    s.box(1.5, 0.12, 0.7, DARK, { at: [0, 0.05, 0] }, 0.04);
    s.ball(0.85, 0.45, 0.38, WOOD, { at: [0, 0.5, 0] }, 18);
    s.box(1.6, 0.06, 0.66, '#c9935e', { at: [0, 0.5, 0] }, 0.02);
    s.box(0.45, 0.3, 0.6, WOOD, { at: [-0.6, 0.55, 0] }, 0.04);
    for (const z of [0.36]) for (const x of [-0.4, 0, 0.4]) s.ball(0.05, 0.05, 0.03, YELLOW, { at: [x, 0.38, z] }, 8);
    for (const [x, h] of [[-0.25, 1.6], [0.4, 1.3]] as const) {
      s.tube(0.03, 0.04, h, DARK, { at: [x, 0.52, 0] }, 8);
      s.box(0.05, h * 0.32, 0.6, WHITE, { at: [x + 0.04, 0.52 + h * 0.3, 0] }, 0.02);
      s.box(0.05, h * 0.22, 0.46, WHITE, { at: [x + 0.04, 0.52 + h * 0.66, 0] }, 0.02);
    }
    s.box(0.03, 0.2, 0.3, INK, { at: [-0.25, 2.1, 0.15] }, 0.01).ball(0.05, 0.05, 0.02, WHITE, { at: [-0.25, 2.21, 0.24] }, 8);
    s.tube(0.02, 0.03, 0.5, DARK, { at: [0.85, 0.55, 0], rot: [0, 0, -1.1] }, 6);
  },
};
