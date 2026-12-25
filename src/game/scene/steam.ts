// 第十八套家具：蒸氣龐克。齒輪、鍋爐、銅管、螺旋槳、電光球和小飛船，每件外形都不同。
import type { SteamKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { longHand, shortHand, spin } from './stirring.ts';

const BRASS = '#d9a640';
const COPPER = '#c8693a';
const IRON = '#4a4f5a';
const LEATHER = '#7a4a2a';
const DARK = '#3a2a22';
const TEAL = '#3a8a8a';
const GLASS = '#cfeef0';
const PAPER = '#f3e6c4';

/** 一個齒輪：圓盤加一圈齒、中間挖空，朝 +z */
function gear(s: Shape, radius: number, depth: number, color: string, at: [number, number, number], teeth = 10, turn: [number, number, number] = [0, 0, 0]): void {
  const g = new Shape();
  g.ring(radius * 0.78, radius * 0.22, color, {});
  for (let i = 0; i < teeth; i++) { const a = (i * Math.PI * 2) / teeth; g.box(radius * 0.3, radius * 0.3, depth, color, { at: [Math.cos(a) * radius, Math.sin(a) * radius - radius * 0.15, 0], rot: [0, 0, a] }, 0.01); }
  for (let i = 0; i < 4; i++) g.box(radius * 1.2, radius * 0.12, depth * 0.8, color, { at: [0, -radius * 0.06, 0], rot: [0, 0, (i * Math.PI) / 4] }, 0.01);
  g.tube(radius * 0.18, radius * 0.18, depth * 1.2, color, { at: [0, 0, -depth * 0.6], rot: [Math.PI / 2, 0, 0] }, 12);
  s.put(g, { at, rot: turn });
}

/** 一根彎管：兩段直管接一個 90 度轉角 */
function elbow(s: Shape, r: number, color: string, at: [number, number, number], up: number, side: number, turn = 0): void {
  const p = new Shape().tube(r, r, up, color, {}, 10).ring(0.1, r, color, { at: [0.1, up, 0], rot: [0, 0, Math.PI / 2] }, Math.PI / 2);
  p.tube(r, r, side, color, { at: [0.1, up + 0.1, 0], rot: [0, 0, -Math.PI / 2] }, 10);
  p.tube(r * 1.35, r * 1.35, 0.04, BRASS, { at: [0, up - 0.06, 0] }, 10);
  s.put(p, { at, rot: [0, turn, 0] });
}

/** 圓錶盤：白底、黑指針，外圈銅框，朝 +z */
function gauge(s: Shape, r: number, at: [number, number, number], turn: [number, number, number] = [0, 0, 0]): void {
  const g = new Shape().tube(r, r, 0.03, BRASS, { rot: [Math.PI / 2, 0, 0] }, 18).tube(r * 0.8, r * 0.8, 0.032, PAPER, { rot: [Math.PI / 2, 0, 0] }, 18);
  g.box(r * 0.08, r * 0.7, 0.005, '#c83a3a', { at: [0, 0, 0.033], rot: [0, 0, -0.8] }, 0);
  s.put(g, { at, rot: turn });
}

// ---------- 座位 ----------

const GEAR_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'pedestal', stool: 'pedestal', arm: 'rail' },
  rug: [DARK, BRASS], frame: DARK, cushion: LEATHER, arm: LEATHER, top: DARK, edge: BRASS, leg: IRON, stool: COPPER,
  back(s) {
    // 一大一小兩個齒輪咬在一起當靠背，中間鉚著皮革靠墊
    gear(s, 0.62, 0.1, BRASS, [-0.48, 0.95, -0.15], 12, [0, Math.PI / 2, 0]);
    gear(s, 0.36, 0.1, COPPER, [-0.46, 0.8, 0.7], 9, [0, Math.PI / 2, 0.2]);
    s.box(0.14, 0.6, 0.9, LEATHER, { at: [-0.4, 0.55, -0.15] }, 0.07);
    for (let i = 0; i < 6; i++) s.ball(0.025, 0.025, 0.025, BRASS, { at: [-0.32, 0.62 + (i % 2) * 0.35, -0.5 + Math.floor(i / 2) * 0.35] }, 6);
  },
  center: () => {
    const c = new Shape().tube(0.05, 0.06, 0.03, BRASS, {}, 12);
    gear(c, 0.05, 0.015, COPPER, [0, 0.09, 0], 8);
    return c;
  },
};

const BOILER_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'drum', stool: 'cube', arm: 'slab' },
  rug: [IRON, COPPER], frame: IRON, cushion: TEAL, arm: COPPER, top: BRASS, edge: DARK, leg: IRON, stool: BRASS,
  back(s) {
    // 躺著的銅鍋爐：一圈圈鉚釘、側面一個錶，頂上煙囪冒著白煙
    s.tube(0.4, 0.4, 1.7, COPPER, { at: [-0.5, 0.75, -0.85], rot: [Math.PI / 2, 0, 0] }, 22);
    for (const z of [-0.85, -0.3, 0.3, 0.85]) {
      s.ring(0.41, 0.03, BRASS, { at: [-0.5, 0.75, z] });
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; s.ball(0.02, 0.02, 0.02, DARK, { at: [-0.5 + Math.cos(a) * 0.42, 0.75 + Math.sin(a) * 0.42, z + 0.04] }, 5); }
    }
    s.tube(0.08, 0.1, 0.55, IRON, { at: [-0.55, 1.1, 0.5] }, 12).tube(0.14, 0.1, 0.1, IRON, { at: [-0.55, 1.65, 0.5] }, 12);
    for (const [y, r, z] of [[1.85, 0.1, 0.5], [2.0, 0.13, 0.42], [2.16, 0.1, 0.35]] as const) s.ball(r, r * 0.8, r, WHITE, { at: [-0.55, y, z] }, 10);
    gauge(s, 0.14, [-0.18, 1.0, -0.35], [0, Math.PI / 2, 0]);
    elbow(s, 0.04, BRASS, [-0.55, 1.1, -0.65], 0.25, 0.25, Math.PI / 2);
  },
  center: () => new Shape().tube(0.04, 0.05, 0.1, COPPER, {}, 10).ball(0.04, 0.03, 0.04, BRASS, { at: [0, 0.11, 0] }, 8),
};

const PIPE_DINING: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [COPPER, DARK], top: DARK, edge: BRASS, leg: IRON,
  chair(s) {
    // 用銅管彎成的椅架，坐墊和椅背是鉚釘皮革
    for (const z of [-0.22, 0.22]) {
      s.tube(0.03, 0.03, 0.42, COPPER, { at: [0.2, 0, z] }, 8).tube(0.03, 0.03, 0.95, COPPER, { at: [-0.22, 0, z] }, 8);
      s.ring(0.05, 0.03, COPPER, { at: [-0.17, 0.95, z] }, Math.PI / 2);
      s.tube(0.045, 0.045, 0.04, BRASS, { at: [-0.22, 0.42, z] }, 8);
    }
    s.box(0.5, 0.08, 0.55, LEATHER, { at: [0, 0.4, 0] }, 0.03);
    s.box(0.06, 0.35, 0.5, LEATHER, { at: [-0.22, 0.58, 0] }, 0.03);
    for (let i = 0; i < 5; i++) s.ball(0.018, 0.018, 0.018, BRASS, { at: [-0.185, 0.6 + (i % 2) * 0.2, -0.2 + i * 0.1] }, 5);
  },
  center: () => {
    const c = new Shape();
    gauge(c, 0.06, [0, 0.07, 0]);
    c.box(0.06, 0.02, 0.04, BRASS, {}, 0.005);
    return c;
  },
};

const PROP_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [TEAL, BRASS], top: BRASS, edge: COPPER, leg: IRON,
  chair(s) {
    // 飛行員的座椅：圓桶椅身，背後裝著一具三葉螺旋槳
    s.tube(0.26, 0.24, 0.42, TEAL, {}, 18).tube(0.27, 0.27, 0.06, LEATHER, { at: [0, 0.42, 0] }, 18);
    for (const y of [0.08, 0.32]) s.ring(0.25, 0.02, BRASS, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.box(0.08, 0.45, 0.4, LEATHER, { at: [-0.22, 0.45, 0] }, 0.04);
    s.tube(0.04, 0.04, 0.2, IRON, { at: [-0.25, 0.9, 0], rot: [0, 0, Math.PI / 2] }, 8);
    s.ball(0.07, 0.07, 0.07, BRASS, { at: [-0.32, 0.9, 0] }, 10);
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3 + 0.3; s.box(0.03, 0.4, 0.09, '#a07040', { at: [-0.34, 0.9 + Math.sin(a) * 0.2 - 0.2 * Math.cos(0), Math.cos(a) * 0.2], rot: [-a + Math.PI / 2, 0, 0] }, 0.02); }
  },
  center: () => {
    const c = new Shape().tube(0.006, 0.006, 0.06, IRON, {}, 4);
    c.ball(0.09, 0.04, 0.04, '#c84a3a', { at: [0, 0.1, 0] }, 12).box(0.05, 0.02, 0.025, BRASS, { at: [0, 0.055, 0] }, 0.005);
    for (const z of [-0.03, 0.03]) c.box(0.03, 0.03, 0.005, '#c84a3a', { at: [-0.08, 0.09, z] }, 0);
    return c;
  },
};

// ---------- 全部 20 件 ----------

export const STEAM_MODELS: Record<SteamKind, Build> = {
  gearSeat: (s) => seatSet(s, GEAR_SEAT),
  boilerSeat: (s) => seatSet(s, BOILER_SEAT),
  pipeDining: (s) => diningSet(s, PIPE_DINING),
  propDining: (s) => diningSet(s, PROP_DINING),

  cogRug(s) {
    // 一個平放的大齒輪地毯，中間銅色、外圈深色齒
    disc(s, 0.88, 0.88, DARK, 0, 0, 0.02);
    ring(14, (a) => s.box(0.22, 0.02, 0.2, DARK, { at: [Math.cos(a) * 0.92, 0, Math.sin(a) * 0.92], rot: [0, -a, 0] }, 0.02));
    disc(s, 0.7, 0.7, COPPER, 0, 0, 0.026);
    disc(s, 0.25, 0.25, BRASS, 0, 0, 0.03);
    ring(6, (a) => disc(s, 0.12, 0.12, DARK, Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0.03));
  },
  rivetRug(s) {
    // 四塊鐵板拼起來，接縫和邊上排滿銅鉚釘
    for (let i = 0; i < 4; i++) s.box(1.12, 0.02, 0.78, i % 3 ? '#5a606b' : '#6b717c', { at: [i % 2 ? 0.57 : -0.57, 0, i < 2 ? -0.4 : 0.4] }, 0.01);
    for (let i = 0; i < 12; i++) for (const z of [-0.76, 0, 0.76]) s.ball(0.025, 0.015, 0.025, BRASS, { at: [-1.08 + i * 0.196, 0.02, z] }, 6);
    for (let i = 0; i < 6; i++) for (const x of [-1.12, 0, 1.12]) s.ball(0.025, 0.015, 0.025, BRASS, { at: [x, 0.02, -0.63 + i * 0.25] }, 6);
  },

  terrarium(s) {
    // 銅座上一個大玻璃罐，罐子裡長著小植物，頂上有齒輪蓋子
    s.tube(0.24, 0.27, 0.3, COPPER, {}, 16);
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; s.tube(0.03, 0.03, 0.15, BRASS, { at: [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22] }, 6); }
    s.tube(0.2, 0.2, 0.08, '#6b4a2a', { at: [0, 0.3, 0] }, 16);
    for (const [x, z, h] of [[0, 0, 0.45], [-0.08, 0.06, 0.3], [0.09, -0.05, 0.35]] as const) s.tube(0.01, 0.01, h, '#3f8a4a', { at: [x, 0.38, z] }, 4).ball(0.07, 0.05, 0.04, '#4fae5a', { at: [x, 0.38 + h, z] }, 8);
    s.ring(0.21, 0.015, BRASS, { at: [0, 0.38, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; s.tube(0.008, 0.008, 0.6, BRASS, { at: [Math.cos(a) * 0.21, 0.38, Math.sin(a) * 0.21] }, 4); }
    s.tube(0.21, 0.21, 0.04, BRASS, { at: [0, 0.98, 0] }, 16);
    gear(s, 0.12, 0.04, COPPER, [0, 1.08, 0], 8, [Math.PI / 2, 0, 0]);
    s.tube(0.03, 0.03, 0.16, BRASS, { at: [0, 1.02, 0] }, 8);
  },
  pipePlanter(s) {
    // 銅管彎成的花架，三個管口各種一盆小植物
    s.box(0.8, 0.06, 0.4, IRON, {}, 0.02);
    for (const [x, h, turn] of [[-0.25, 0.6, 0], [0.05, 1.0, Math.PI], [0.28, 0.4, 0]] as const) {
      s.tube(0.04, 0.04, h, COPPER, { at: [x, 0.06, 0] }, 10).tube(0.055, 0.055, 0.04, BRASS, { at: [x, 0.3, 0] }, 10);
      s.tube(0.1, 0.07, 0.14, BRASS, { at: [x, 0.06 + h, 0] }, 12);
      s.ball(0.12, 0.1, 0.12, turn ? '#6bc65a' : '#3f9a4a', { at: [x, 0.25 + h, 0] }, 10);
    }
    elbow(s, 0.03, COPPER, [-0.1, 0.06, 0.12], 0.3, 0.2, 0);
    gauge(s, 0.07, [-0.25, 0.4, 0.05]);
  },

  edisonLamp(s, glow) {
    // 黑鐵水管做的立燈：管子往上分成三枝，每枝吊一顆長燈泡
    s.box(0.45, 0.06, 0.45, IRON, {}, 0.02).tube(0.035, 0.035, 1.55, IRON, { at: [0, 0.06, 0] }, 10);
    for (const y of [0.4, 1.0]) s.tube(0.05, 0.05, 0.05, BRASS, { at: [0, y, 0] }, 10);
    for (const [x, z] of [[-0.22, 0], [0.22, 0], [0, 0.2]] as const) {
      const len = Math.hypot(x, z);
      s.tube(0.025, 0.025, len, IRON, { at: [0, 1.6, 0], rot: [z ? Math.PI / 2 : 0, 0, x ? -Math.sign(x) * Math.PI / 2 : 0] }, 8);
      s.tube(0.03, 0.03, 0.08, BRASS, { at: [x, 1.52, z] }, 8);
      s.tube(0.003, 0.003, 0.1, DARK, { at: [x, 1.45, z] }, 4);
      glow.ball(0.055, 0.09, 0.055, '#ffcf6a', { at: [x, 1.36, z] }, 10);
    }
  },
  teslaLamp(s, glow) {
    // 一圈圈銅線圈上頂著一顆會發亮的電光球，旁邊兩根小電極
    s.tube(0.22, 0.25, 0.1, DARK, {}, 18).tube(0.12, 0.16, 0.12, BRASS, { at: [0, 0.1, 0] }, 16);
    s.tube(0.08, 0.08, 0.8, '#e8e0c8', { at: [0, 0.22, 0] }, 14);
    for (let k = 0; k < 14; k++) s.ring(0.085, 0.012, COPPER, { at: [0, 0.27 + k * 0.05, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.18, 0.12, 0.06, BRASS, { at: [0, 1.02, 0] }, 16);
    glow.ball(0.22, 0.22, 0.22, '#c8a8ff', { at: [0, 1.3, 0] }, 16);
    s.ring(0.23, 0.012, BRASS, { at: [0, 1.3, 0], rot: [0, 0, 0.3] });
    for (const x of [-0.2, 0.2]) s.tube(0.01, 0.01, 0.6, BRASS, { at: [x, 0.1, 0] }, 4).ball(0.03, 0.03, 0.03, COPPER, { at: [x, 0.72, 0] }, 6);
  },

  gaugeCabinet(s, _glow, deco) {
    // 深色木櫃，側板上排滿錶盤和管子，中間三層放商品
    s.box(1.3, 0.1, 0.6, DARK, {}, 0.02).box(1.3, 0.1, 0.6, DARK, { at: [0, 1.72, 0] }, 0.02);
    for (const x of [-0.6, 0.6]) s.box(0.1, 1.82, 0.6, DARK, { at: [x, 0, 0] }, 0.01);
    s.box(1.3, 1.8, 0.04, '#2a1e18', { at: [0, 0, -0.28] }, 0.01);
    for (const y of [0.65, 1.15]) s.box(1.12, 0.04, 0.55, COPPER, { at: [0, y - 0.04, 0] }, 0.01);
    for (const y of [0.4, 0.95, 1.5]) gauge(s, 0.07, [-0.6, y, 0.3]);
    s.tube(0.025, 0.025, 1.7, BRASS, { at: [0.6, 0.05, 0.3] }, 8);
    for (const y of [0.3, 0.9, 1.5]) s.tube(0.04, 0.04, 0.04, COPPER, { at: [0.6, y, 0.3] }, 8);
    gear(s, 0.13, 0.04, BRASS, [0, 1.95, 0], 9);
    deco.box(0.3, 0.2, 0.25, COPPER, { at: [0, 0.1, 0] }, 0.03).tube(0.08, 0.08, 0.2, BRASS, { at: [0.1, 0.65, 0] }, 12).ball(0.1, 0.1, 0.1, TEAL, { at: [-0.1, 1.24, 0] }, 10);
  },
  trunkStack(s, _glow, deco) {
    // 三只疊起來的皮箱，箱角包銅，頂上那只放商品
    for (const [w, h, d, y, turn, c] of [[1.3, 0.45, 0.68, 0, 0, LEATHER], [1.15, 0.4, 0.6, 0.45, 0.08, TEAL], [1.0, 0.35, 0.55, 0.85, -0.05, '#9a5a3a']] as const) {
      s.box(w, h, d, c, { at: [0, y, 0], rot: [0, turn, 0] }, 0.04);
      for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) s.box(0.1, h + 0.01, d + 0.01, BRASS, { at: [x * Math.cos(turn), y, -x * Math.sin(turn)], rot: [0, turn, 0] }, 0.02);
      s.box(0.08, 0.1, 0.02, BRASS, { at: [Math.sin(turn) * d * 0.5, y + h * 0.6, d / 2 * Math.cos(turn)], rot: [0, turn, 0] }, 0.01);
    }
    s.ring(0.08, 0.015, DARK, { at: [0, 1.22, 0], rot: [0, -0.05, 0] }, Math.PI);
    deco.box(0.2, 0.1, 0.15, PAPER, { at: [-0.25, 1.2, 0] }, 0.01);
  },

  clockBird(s) {
    // 站在銅棒上的發條鳥：圓肚子、齒輪翅膀、背上一把鑰匙
    s.tube(0.2, 0.22, 0.06, DARK, {}, 16).tube(0.02, 0.02, 0.55, BRASS, { at: [0, 0.06, 0] }, 6);
    s.tube(0.015, 0.015, 0.4, BRASS, { at: [-0.2, 0.6, 0], rot: [0, 0, -Math.PI / 2] }, 6);
    s.ball(0.15, 0.14, 0.12, COPPER, { at: [0, 0.76, 0] }, 14).ball(0.1, 0.1, 0.1, COPPER, { at: [0.14, 0.92, 0] }, 12);
    s.tube(0.001, 0.035, 0.1, BRASS, { at: [0.24, 0.92, 0], rot: [0, 0, -Math.PI / 2] }, 8);
    for (const z of [-0.07, 0.07]) {
      s.ball(0.03, 0.03, 0.015, PAPER, { at: [0.18, 0.95, z] }, 8).ball(0.015, 0.015, 0.01, DARK, { at: [0.19, 0.95, z * 1.12] }, 6);
      gear(s, 0.08, 0.02, BRASS, [-0.02, 0.78, z * 1.7], 8, [0, z > 0 ? 0 : Math.PI, 0]);
    }
    for (let i = 0; i < 3; i++) s.box(0.16, 0.03, 0.05, BRASS, { at: [-0.18, 0.8 + i * 0.03, (i - 1) * 0.04], rot: [0, (i - 1) * 0.3, 0.4] }, 0.01);
    s.tube(0.012, 0.012, 0.12, IRON, { at: [0, 0.88, 0] }, 6);
    for (const x of [-0.04, 0.04]) s.ball(0.04, 0.025, 0.01, IRON, { at: [x, 1.0, 0] }, 8);
  },
  miniAirship(s) {
    // 繫在銅柱上的小飛船：大氣囊、底下吊著木頭船艙，尾巴有螺旋槳
    s.tube(0.3, 0.35, 0.08, DARK, {}, 16).tube(0.03, 0.03, 1.1, BRASS, { at: [0, 0.08, 0] }, 8);
    s.ball(0.7, 0.32, 0.32, '#c84a3a', { at: [0, 1.6, 0] }, 20);
    for (const x of [-0.4, 0, 0.4]) s.ring(0.32 * Math.sqrt(1 - (x / 0.7) ** 2), 0.015, BRASS, { at: [x, 1.6, 0], rot: [0, Math.PI / 2, 0] });
    for (const [y, z] of [[1.6, 0.3], [1.9, 0], [1.6, -0.3]] as const) s.box(0.25, 0.2, 0.02, '#c84a3a', { at: [-0.75, y - 0.1, z], rot: [z ? Math.PI / 2 : 0, 0, 0] }, 0.01);
    s.box(0.5, 0.15, 0.22, '#a07040', { at: [0.05, 1.12, 0] }, 0.04);
    for (const x of [-0.15, 0.25]) for (const z of [-0.1, 0.1]) s.tube(0.006, 0.006, 0.22, DARK, { at: [x, 1.25, z] }, 4);
    for (let i = 0; i < 3; i++) s.tube(0.03, 0.03, 0.02, GLASS, { at: [-0.1 + i * 0.15, 1.18, 0.11], rot: [Math.PI / 2, 0, 0] }, 10);
    s.tube(0.02, 0.02, 0.12, IRON, { at: [-0.7, 1.6, 0], rot: [0, 0, Math.PI / 2] }, 6);
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; s.box(0.02, 0.2, 0.06, '#a07040', { at: [-0.84, 1.6 + Math.sin(a) * 0.1 - 0.1, Math.cos(a) * 0.1], rot: [-a + Math.PI / 2, 0, 0] }, 0.01).stir(spin([-0.84, 1.6, 0], 5, [1, 0, 0])); }
  },

  gearClock(s) {
    // 沒有外殼的掛鐘：看得到後面的齒輪在轉
    // 齒數越少轉得越快，相鄰的反著轉
    s.stir(spin([0, 0.45, 0.02], 0.35), () => gear(s, 0.4, 0.04, BRASS, [0, 0.45, 0.02], 14));
    s.stir(spin([0.32, 0.18, 0.05], -0.35 * (14 / 9)), () => gear(s, 0.2, 0.04, COPPER, [0.32, 0.18, 0.05], 9));
    s.stir(spin([-0.3, 0.72, 0.05], -0.35 * (14 / 8)), () => gear(s, 0.15, 0.04, IRON, [-0.3, 0.72, 0.05], 8));
    s.tube(0.24, 0.24, 0.02, PAPER, { at: [0, 0.45, 0.06], rot: [Math.PI / 2, 0, 0] }, 24).ring(0.24, 0.02, DARK, { at: [0, 0.45, 0.085] });
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; s.box(0.015, 0.04, 0.005, DARK, { at: [Math.sin(a) * 0.19, 0.43 + Math.cos(a) * 0.19, 0.085], rot: [0, 0, -a] }, 0); }
    s.box(0.018, 0.13, 0.005, DARK, { at: [0, 0.45, 0.09], rot: [0, 0, 0.9] }, 0).stir(shortHand([0, 0.45, 0.09])).box(0.014, 0.17, 0.005, DARK, { at: [0, 0.45, 0.093], rot: [0, 0, -2.6] }, 0).stir(longHand([0, 0.45, 0.093]));
  },
  pipeWall(s) {
    // 牆上的銅管線：彎來彎去，中間一個大錶和一個紅色閥門輪
    s.tube(0.035, 0.035, 1.3, COPPER, { at: [-0.65, 0.15, 0.06], rot: [0, 0, -Math.PI / 2] }, 10);
    s.tube(0.035, 0.035, 0.6, COPPER, { at: [-0.4, 0.15, 0.06] }, 10).tube(0.035, 0.035, 0.6, COPPER, { at: [-0.4, 0.75, 0.06], rot: [0, 0, -Math.PI / 2] }, 10);
    s.tube(0.035, 0.035, 0.45, COPPER, { at: [0.5, 0.15, 0.06] }, 10);
    for (const [x, y] of [[-0.4, 0.15], [-0.4, 0.75], [0.5, 0.15], [0.2, 0.75]] as const) s.ball(0.055, 0.055, 0.055, BRASS, { at: [x, y, 0.06] }, 10);
    gauge(s, 0.15, [0.05, 0.42, 0.06]);
    s.ring(0.1, 0.02, '#c83a3a', { at: [0.5, 0.62, 0.1] });
    for (let i = 0; i < 2; i++) s.box(0.2, 0.02, 0.02, '#c83a3a', { at: [0.5, 0.62 - 0.01, 0.1], rot: [0, 0, (i * Math.PI) / 2] }, 0);
    for (const x of [-0.55, 0.0, 0.5]) s.box(0.06, 0.08, 0.05, IRON, { at: [x, 0.11, 0.02] }, 0.01);
  },
  blueprint(s) {
    // 圖釘釘著的藍圖：白線畫的齒輪、飛船和尺寸線
    s.box(1.1, 0.8, 0.02, '#2a5a9a', {}, 0.01);
    for (const [x, y] of [[-0.5, 0.75], [0.5, 0.75], [-0.5, 0.05], [0.5, 0.05]] as const) s.ball(0.025, 0.025, 0.02, '#c83a3a', { at: [x, y, 0.02] }, 6);
    s.ring(0.14, 0.008, WHITE, { at: [-0.25, 0.45, 0.015] });
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; s.box(0.04, 0.04, 0.003, WHITE, { at: [-0.25 + Math.cos(a) * 0.16, 0.43 + Math.sin(a) * 0.16, 0.015], rot: [0, 0, a] }, 0); }
    s.ring(0.25, 0.008, WHITE, { at: [0.22, 0.5, 0.015], scale: [1, 0.4, 1] });
    s.box(0.14, 0.06, 0.003, WHITE, { at: [0.22, 0.33, 0.015] }, 0);
    for (let i = 0; i < 2; i++) s.box(0.8, 0.006, 0.003, WHITE, { at: [0, 0.14 + i * 0.05, 0.015] }, 0);
    for (const x of [-0.4, 0.4]) s.box(0.006, 0.08, 0.003, WHITE, { at: [x, 0.12, 0.015] }, 0);
  },

  brassScope(s) {
    // 小三腳架上的黃銅望遠鏡，斜斜指向天花板
    for (const a of [0.5, 2.6, 4.7]) s.tube(0.006, 0.008, 0.16, DARK, { at: [Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06], rot: [-Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35] }, 4);
    const scope = new Shape().tube(0.035, 0.03, 0.16, BRASS, {}, 12).tube(0.028, 0.035, 0.12, BRASS, { at: [0, 0.16, 0] }, 12).tube(0.04, 0.04, 0.03, COPPER, { at: [0, 0.27, 0] }, 12);
    for (const y of [0.04, 0.15]) scope.ring(0.036, 0.006, COPPER, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    s.put(scope, { at: [-0.08, 0.15, 0], rot: [0, 0, -1.0] });
  },
  goggles(s) {
    // 皮帶連著兩個圓鏡片的飛行護目鏡
    for (const x of [-0.07, 0.07]) {
      s.tube(0.055, 0.055, 0.05, BRASS, { at: [x, 0.06, -0.025], rot: [Math.PI / 2, 0, 0] }, 16);
      s.tube(0.045, 0.045, 0.052, '#5ad8c8', { at: [x, 0.06, -0.026], rot: [Math.PI / 2, 0, 0] }, 16);
    }
    s.box(0.04, 0.02, 0.03, BRASS, { at: [0, 0.06, 0] }, 0.005);
    s.ring(0.14, 0.012, LEATHER, { at: [0, 0.012, -0.06], rot: [Math.PI / 2, 0, 0], scale: [1, 0.6, 1] }, Math.PI);
  },
  copperKettle(s) {
    // 圓胖的銅水壺，彎把手、短壺嘴，壺嘴冒一點白煙
    s.ball(0.12, 0.1, 0.12, COPPER, { at: [0, 0.1, 0] }, 16).tube(0.1, 0.1, 0.02, BRASS, {}, 14);
    s.tube(0.05, 0.07, 0.04, COPPER, { at: [0, 0.18, 0] }, 12).ball(0.02, 0.02, 0.02, BRASS, { at: [0, 0.24, 0] }, 6);
    s.ring(0.09, 0.012, DARK, { at: [0, 0.19, 0], rot: [0, Math.PI / 2, 0] }, Math.PI);
    s.tube(0.015, 0.028, 0.12, COPPER, { at: [0.1, 0.08, 0], rot: [0, 0, -1.0] }, 8);
    for (const [y, r] of [[0.22, 0.025], [0.27, 0.03]] as const) s.ball(r, r, r, WHITE, { at: [0.22 + (y - 0.22), y, 0] }, 8);
  },
};
