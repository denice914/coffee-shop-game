// 第二十六套家具：運動場。看台、大足球、籃框、獎盃、跑道、探照燈、沙包和彈跳床，每件外形都不同。
import type { SportsKind } from '../furniture.ts';
import { GOLD, WHITE, disc, ring, star, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';
import { spin } from './stirring.ts';

const TURF = '#4cb85a';
const DARKTURF = '#3a9a4a';
const TRACK = '#d8583a';
const TEAM = '#2a6ad8';
const TEAM2 = '#ff4a4a';
const ORANGE = '#ff8a2a';
const STEEL = '#b8c0cc';
const INK = '#26282e';
const YELLOW = '#ffd23f';

/** 一顆足球：白色球體上點綴黑色五角形 */
function soccer(s: Shape, r: number, at: [number, number, number]): void {
  s.ball(r, r, r, WHITE, { at }, 18);
  const spots: [number, number][] = [[0, 0], [1.2, 0.5], [2.4, 0.5], [3.6, 0.5], [4.8, 0.5], [0.6, -0.6], [1.8, -0.6], [3.0, -0.6], [4.2, -0.6], [5.4, -0.6], [0, 1.4]];
  for (const [lon, lat] of spots) {
    const [x, y, z] = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
    s.ball(r * 0.26, r * 0.26, r * 0.26, INK, { at: [at[0] + x * r * 0.84, at[1] + y * r * 0.84, at[2] + z * r * 0.84] }, 8);
  }
}

/** 一個獎盃：雙耳杯身、短腳和方底座 */
function trophy(s: Shape, size: number, at: [number, number, number]): void {
  const t = new Shape().box(size * 0.6, size * 0.2, size * 0.45, INK, {}, 0.02).tube(size * 0.12, size * 0.2, size * 0.3, GOLD, { at: [0, size * 0.2, 0] }, 12);
  t.tube(size * 0.45, size * 0.12, size * 0.55, GOLD, { at: [0, size * 0.5, 0] }, 16);
  for (const side of [-1, 1]) t.ring(size * 0.15, size * 0.04, GOLD, { at: [side * size * 0.45, size * 0.82, 0] }, Math.PI * 1.3);
  t.put(star(size * 0.12, size * 0.04, YELLOW), { at: [0, size * 0.75, size * 0.3] });
  s.put(t, { at });
}

// ---------- 座位 ----------

const BLEACHER_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'four', stool: 'cube', arm: 'rail' },
  rug: [TEAM, WHITE], frame: STEEL, cushion: TEAM, arm: STEEL, top: WHITE, edge: TEAM, leg: STEEL, stool: TEAM2,
  back(s) {
    // 三排階梯看台，一排排藍紅色的塑膠椅，最上面插著加油旗
    for (let row = 0; row < 3; row++) {
      s.box(0.3, 0.06, 1.7, STEEL, { at: [-0.45 - row * 0.12, 0.45 + row * 0.35, 0] }, 0.01);
      for (let i = 0; i < 5; i++) {
        const z = -0.68 + i * 0.34;
        const c = (i + row) % 2 ? TEAM : TEAM2;
        s.box(0.22, 0.06, 0.28, c, { at: [-0.45 - row * 0.12, 0.51 + row * 0.35, z] }, 0.02).box(0.05, 0.25, 0.28, c, { at: [-0.55 - row * 0.12, 0.51 + row * 0.35, z] }, 0.02);
      }
    }
    for (const z of [-0.8, 0.8]) s.box(0.06, 1.5, 0.06, STEEL, { at: [-0.65, 0, z] }, 0.01);
    for (const [z, c] of [[-0.8, TEAM2], [0.8, TEAM]] as const) s.tube(0.001, 0.15, 0.02, c, { at: [-0.65, 1.42, z + 0.0], rot: [Math.PI / 2, 0, 0], scale: [1, 2.2, 1] }, 3);
  },
  center: () => new Shape().tube(0.035, 0.03, 0.12, TEAM2, {}, 10).tube(0.006, 0.006, 0.1, WHITE, { at: [0.01, 0.1, 0], rot: [0, 0, -0.2] }, 4),
};

const SOCCER_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'drum', stool: 'round', arm: 'balls' },
  rug: [TURF, WHITE], frame: INK, cushion: WHITE, arm: INK, top: TURF, edge: WHITE, leg: INK, stool: WHITE,
  back(s) {
    // 半顆巨大的足球埋在後面當靠背，旁邊一個小球門
    soccer(s, 0.7, [-0.6, 0.5, 0]);
    const goal = new Shape();
    for (const z of [-0.3, 0.3]) goal.tube(0.02, 0.02, 0.5, WHITE, { at: [0, 0, z] }, 6);
    goal.tube(0.02, 0.02, 0.6, WHITE, { at: [0, 0.5, -0.3], rot: [Math.PI / 2, 0, 0] }, 6);
    for (let i = 0; i < 5; i++) goal.box(0.005, 0.5, 0.005, '#dddddd', { at: [-0.1, 0, -0.24 + i * 0.12] }, 0);
    s.put(goal, { at: [-0.4, 0.15, 0.78], rot: [0, 0, 0] });
  },
  center: () => {
    const c = new Shape();
    soccer(c, 0.05, [0, 0.05, 0]);
    return c;
  },
};

const HOOP_COURT: DiningLook = {
  forms: { rug: 'square', table: 'four' },
  rug: [ORANGE, WHITE], top: '#e8b070', edge: INK, leg: INK,
  chair(s) {
    // 更衣室長凳改成的椅子，椅背是一面籃板和橘色籃框、白色球網
    for (const z of [-0.22, 0.22]) s.box(0.45, 0.4, 0.05, STEEL, { at: [0, 0, z] }, 0.01);
    s.box(0.5, 0.06, 0.56, '#e8b070', { at: [0, 0.4, 0] }, 0.02);
    s.tube(0.03, 0.03, 0.7, INK, { at: [-0.24, 0.42, 0] }, 8);
    s.box(0.04, 0.38, 0.55, WHITE, { at: [-0.24, 0.98, 0] }, 0.02);
    s.box(0.045, 0.15, 0.2, TEAM2, { at: [-0.235, 1.03, 0] }, 0);
    s.box(0.046, 0.12, 0.16, WHITE, { at: [-0.232, 1.045, 0] }, 0);
    s.ring(0.1, 0.015, ORANGE, { at: [-0.1, 1.0, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; s.box(0.005, 0.14, 0.005, WHITE, { at: [-0.1 + Math.cos(a) * 0.08, 0.86, Math.sin(a) * 0.08], rot: [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2] }, 0); }
  },
  center: () => {
    const c = new Shape().ball(0.06, 0.06, 0.06, ORANGE, { at: [0, 0.06, 0] }, 12);
    c.ring(0.061, 0.004, INK, { at: [0, 0.06, 0] }).ring(0.061, 0.004, INK, { at: [0, 0.06, 0], rot: [0, Math.PI / 2, 0] });
    return c;
  },
};

const TROPHY_DINING: DiningLook = {
  forms: { rug: 'round', table: 'pedestal' },
  rug: [TEAM, GOLD], top: WHITE, edge: GOLD, leg: TEAM,
  chair(s) {
    // 冠軍椅：藍色椅身，椅背後面立著一座比人還高的大獎盃
    s.tube(0.26, 0.24, 0.42, TEAM, {}, 16).tube(0.27, 0.27, 0.06, WHITE, { at: [0, 0.42, 0] }, 16);
    s.box(0.08, 0.35, 0.45, TEAM, { at: [-0.22, 0.45, 0] }, 0.04);
    trophy(s, 0.7, [-0.3, 0.45, 0]);
  },
  center: () => {
    const c = new Shape();
    trophy(c, 0.12, [0, 0, 0]);
    return c;
  },
};

// ---------- 全部 20 件 ----------

export const SPORTS_MODELS: Record<SportsKind, Build> = {
  bleacherSeat: (s) => seatSet(s, BLEACHER_SEAT),
  soccerSeat: (s) => seatSet(s, SOCCER_SEAT),
  hoopDiningCourt: (s) => diningSet(s, HOOP_COURT),
  trophyDining: (s) => diningSet(s, TROPHY_DINING),

  fieldRug(s) {
    // 深淺綠條紋的草皮，白線畫出中線、中圈和兩邊的禁區
    for (let i = 0; i < 8; i++) s.box(0.3, 0.02, 1.6, i % 2 ? TURF : DARKTURF, { at: [-1.05 + i * 0.3, 0, 0] }, 0.005);
    const line = (w: number, d: number, x: number, z: number) => s.box(w, 0.026, d, WHITE, { at: [x, 0, z] }, 0);
    line(2.3, 0.03, 0, -0.76); line(2.3, 0.03, 0, 0.76); line(0.03, 1.55, -1.15, 0); line(0.03, 1.55, 1.15, 0); line(0.03, 1.55, 0, 0);
    s.ring(0.3, 0.015, WHITE, { at: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0] });
    for (const side of [-1, 1]) { line(0.03, 0.7, side * 0.85, 0); line(0.3, 0.03, side * 1.0, -0.35); line(0.3, 0.03, side * 1.0, 0.35); }
  },
  trackRug(s) {
    // 紅色橢圓跑道，白線分出四個水道，中間是一片綠草
    s.ball(1.15, 0.012, 0.85, TRACK, { at: [0, 0.01, 0] }, 24);
    for (const k of [0.25, 0.5, 0.75]) s.ring(1, 0.006, WHITE, { at: [0, 0.024, 0], rot: [Math.PI / 2, 0, 0], scale: [1.15 - k * 0.32, 0.85 - k * 0.32, 1] });
    s.ball(0.83, 0.014, 0.53, TURF, { at: [0, 0.012, 0] }, 20);
    s.box(0.03, 0.03, 0.32, WHITE, { at: [0.3, 0, 0.68] }, 0);
  },

  golfGreen(s) {
    // 圓圓的小果嶺：草坡上一個洞、插著紅旗，旁邊停著一顆小白球
    disc(s, 0.4, 0.4, '#e8d8a0', 0, 0, 0.05);
    s.ball(0.36, 0.12, 0.36, TURF, { at: [0, 0.05, 0] }, 18);
    s.tube(0.04, 0.04, 0.02, INK, { at: [0.08, 0.16, 0.05] }, 10);
    s.tube(0.012, 0.012, 1.1, WHITE, { at: [0.08, 0.16, 0.05] }, 5);
    s.tube(0.001, 0.12, 0.02, TEAM2, { at: [0.08, 1.12, 0.05], rot: [Math.PI / 2, 0, -Math.PI / 2], scale: [1, 1.6, 1] }, 3);
    s.ball(0.035, 0.035, 0.035, WHITE, { at: [-0.15, 0.2, 0.15] }, 10);
  },
  laurel(s) {
    // 白色獎台上的盆栽，修剪成一圈月桂冠的樣子
    s.box(0.45, 0.35, 0.45, WHITE, {}, 0.03);
    s.put(star(0.08, 0.02, GOLD), { at: [0, 0.18, 0.23] });
    s.tube(0.15, 0.13, 0.2, TEAM, { at: [0, 0.35, 0] }, 14);
    s.tube(0.02, 0.025, 0.4, '#7a5028', { at: [0, 0.55, 0] }, 6);
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI * 0.85 + (i / 13) * Math.PI * 1.7;
      s.ball(0.06, 0.03, 0.025, '#4a9a4a', { at: [Math.sin(a) * 0.28, 1.15 + Math.cos(a) * 0.28, 0], rot: [0, 0, -a + (i % 2 ? 0.5 : -0.5)] }, 8);
    }
    s.ring(0.28, 0.015, '#3a7a3a', { at: [0, 1.15, 0], rot: [0, 0, Math.PI / 2 + Math.PI * 0.15] }, Math.PI * 1.7);
  },

  floodLamp(s, glow) {
    // 高高的鐵柱頂上一大片格子燈，一顆顆燈泡排成三排
    s.box(0.5, 0.06, 0.5, INK, {}, 0.02).tube(0.05, 0.06, 1.55, STEEL, { at: [0, 0.06, 0] }, 8);
    for (let i = 0; i < 6; i++) s.box(0.14, 0.02, 0.02, STEEL, { at: [0.08, 0.3 + i * 0.22, 0] }, 0);
    s.box(0.6, 0.42, 0.1, INK, { at: [0, 1.55, 0], rot: [-0.2, 0, 0] }, 0.02);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) glow.ball(0.055, 0.055, 0.03, '#fffbe0', { at: [-0.21 + col * 0.14, 1.62 + row * 0.13, 0.07 - row * 0.025] }, 8);
  },
  torchLampCup(s, glow) {
    // 聖火台：白色圓柱上一個金色火盆，火焰會在晚上亮起來
    s.tube(0.22, 0.26, 0.1, WHITE, {}, 16);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; s.box(0.04, 1.0, 0.04, '#e8e8f0', { at: [Math.cos(a) * 0.12, 0.1, Math.sin(a) * 0.12] }, 0.01); }
    s.tube(0.15, 0.15, 1.0, WHITE, { at: [0, 0.1, 0] }, 16);
    s.tube(0.3, 0.12, 0.22, GOLD, { at: [0, 1.1, 0] }, 18);
    glow.tube(0.001, 0.22, 0.35, ORANGE, { at: [0, 1.32, 0] }, 12);
    glow.tube(0.001, 0.14, 0.25, YELLOW, { at: [0, 1.32, 0] }, 12);
  },

  lockers(s, _glow, deco) {
    // 兩扇藍色置物櫃門關著，中間開了一格放商品，門上有通風口和號碼
    s.box(1.3, 0.08, 0.55, STEEL, {}, 0.01);
    for (const x of [-0.45, 0.45]) {
      s.box(0.38, 1.85, 0.5, TEAM, { at: [x, 0.05, 0] }, 0.02);
      for (let k = 0; k < 4; k++) s.box(0.22, 0.015, 0.01, '#1a4aa8', { at: [x, 1.55 + k * 0.05, 0.255] }, 0);
      s.box(0.04, 0.12, 0.02, STEEL, { at: [x + 0.12, 1.0, 0.26] }, 0.005);
      s.box(0.1, 0.07, 0.005, WHITE, { at: [x, 1.4, 0.255] }, 0);
    }
    s.box(0.5, 1.85, 0.03, '#1a4aa8', { at: [0, 0.05, -0.24] }, 0.01);
    for (const y of [0.4, 1.0]) s.box(0.52, 0.03, 0.5, STEEL, { at: [0, y - 0.03, 0] }, 0.005);
    s.box(1.3, 0.06, 0.55, STEEL, { at: [0, 1.9, 0] }, 0.01);
    deco.ball(0.1, 0.1, 0.1, ORANGE, { at: [0, 0.52, 0] }, 12).box(0.2, 0.15, 0.15, TEAM2, { at: [0, 1.0, 0] }, 0.03);
    for (const [x, c] of [[-0.12, WHITE], [0.12, TEAM2]] as const) s.ball(0.07, 0.07, 0.07, c, { at: [x, 0.15, 0.12] }, 10);
  },
  ballRack(s, _glow, deco) {
    // 金屬球架：下層躺著籃球、足球和排球，頂上一塊平板放商品
    for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]] as const) s.tube(0.025, 0.025, 1.0, STEEL, { at: [x, 0, z] }, 6);
    s.box(1.25, 0.03, 0.55, STEEL, { at: [0, 0.12, 0] }, 0.005);
    s.box(1.3, 0.06, 0.6, '#e8b070', { at: [0, 1.0, 0] }, 0.02);
    for (const z of [-0.27, 0.27]) s.box(1.2, 0.02, 0.02, STEEL, { at: [0, 0.55, z] }, 0);
    s.ball(0.15, 0.15, 0.15, ORANGE, { at: [-0.4, 0.3, 0] }, 14);
    soccer(s, 0.15, [0, 0.3, 0]);
    s.ball(0.14, 0.14, 0.14, YELLOW, { at: [0.4, 0.29, 0] }, 14);
    s.ring(0.141, 0.01, TEAM, { at: [0.4, 0.29, 0], rot: [0, 0.6, 0] });
    s.ball(0.1, 0.1, 0.1, TEAM2, { at: [-0.25, 0.71, 0.05] }, 10).ball(0.06, 0.06, 0.06, '#c8f04a', { at: [0.25, 0.68, 0.05] }, 10);
    deco.box(0.25, 0.1, 0.15, WHITE, { at: [0, 1.06, 0] }, 0.02);
  },

  punchBag(s) {
    // 鐵架上吊著一個紅色拳擊沙包，旁邊掛著一副拳擊手套
    s.box(0.55, 0.06, 0.55, INK, {}, 0.02).tube(0.03, 0.03, 1.85, STEEL, { at: [-0.22, 0.06, 0] }, 8);
    s.tube(0.025, 0.025, 0.4, STEEL, { at: [-0.22, 1.85, 0], rot: [0, 0, -Math.PI / 2] }, 6);
    s.tube(0.005, 0.005, 0.2, '#888888', { at: [0.12, 1.65, 0] }, 4);
    s.tube(0.17, 0.17, 0.9, TEAM2, { at: [0.12, 0.75, 0] }, 16).ball(0.17, 0.06, 0.17, TEAM2, { at: [0.12, 1.65, 0] }, 12).ball(0.17, 0.06, 0.17, TEAM2, { at: [0.12, 0.75, 0] }, 12);
    s.box(0.36, 0.08, 0.36, INK, { at: [0.12, 1.2, 0] }, 0.04);
    for (const z of [-0.08, 0.08]) s.ball(0.07, 0.09, 0.06, TEAM2, { at: [-0.22, 1.0, z + 0.05] }, 10);
  },
  trampoline(s) {
    // 圓形彈跳床：藍色外圈軟墊、黑色跳面，一圈彈簧和短腳
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; s.tube(0.03, 0.03, 0.4, STEEL, { at: [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6] }, 6); }
    s.ring(0.62, 0.06, TEAM, { at: [0, 0.42, 0], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.5, 0.5, 0.02, INK, { at: [0, 0.4, 0] }, 28);
    ring(16, (a) => s.box(0.1, 0.015, 0.015, STEEL, { at: [Math.cos(a) * 0.55, 0.41, Math.sin(a) * 0.55], rot: [0, -a, 0] }, 0));
    s.put(star(0.15, 0.01, YELLOW), { at: [0, 0.425, 0], rot: [-Math.PI / 2, 0, 0] });
    s.ball(0.12, 0.12, 0.12, ORANGE, { at: [0.1, 0.7, 0.1] }, 12);
  },

  jerseyFrame(s) {
    // 木框裡一件藍色球衣，胸前印著大大的 10 號
    s.box(0.8, 0.9, 0.05, INK, {}, 0.02).box(0.72, 0.82, 0.02, WHITE, { at: [0, 0.04, 0.03] }, 0.01);
    s.box(0.36, 0.48, 0.03, TEAM, { at: [0, 0.14, 0.045] }, 0.04);
    for (const side of [-1, 1]) s.box(0.14, 0.14, 0.03, TEAM, { at: [side * 0.22, 0.5, 0.045], rot: [0, 0, side * -0.6] }, 0.03);
    s.ring(0.05, 0.01, WHITE, { at: [0, 0.58, 0.062] }, Math.PI);
    s.box(0.025, 0.14, 0.01, WHITE, { at: [-0.06, 0.28, 0.065] }, 0);
    s.ring(0.045, 0.015, WHITE, { at: [0.04, 0.35, 0.065], scale: [0.8, 1.4, 1] });
    s.box(0.36, 0.03, 0.035, TEAM2, { at: [0, 0.14, 0.046] }, 0);
  },
  dartboard(s) {
    // 圓形飛鏢靶：紅綠黑白的環，中間紅心插著兩支飛鏢
    const rings: [number, string][] = [[0.33, INK], [0.3, TEAM2], [0.26, WHITE], [0.2, '#2a9a4a'], [0.14, INK], [0.08, '#2a9a4a'], [0.04, TEAM2]];
    rings.forEach(([r, c], i) => s.tube(r, r, 0.03 + i * 0.004, c, { at: [0, 0.35, 0.01], rot: [Math.PI / 2, 0, 0] }, 24));
    for (const [x, y, r] of [[0.02, 0.37, 0.3], [-0.08, 0.3, -0.2]] as const) {
      s.tube(0.006, 0.006, 0.15, STEEL, { at: [x, y, 0.06], rot: [Math.PI / 2 + r, 0, 0] }, 4);
      s.tube(0.001, 0.025, 0.04, YELLOW, { at: [x, y + Math.sin(r) * 0.12, 0.17], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.3] }, 3);
    }
  },
  scoreboard(s) {
    // 黑色記分板：主隊、客隊的分數和中間的時間，數字是黃色亮燈
    s.box(1.2, 0.7, 0.06, INK, {}, 0.03);
    s.box(0.5, 0.06, 0.01, TEAM, { at: [-0.3, 0.58, 0.035] }, 0).box(0.5, 0.06, 0.01, TEAM2, { at: [0.3, 0.58, 0.035] }, 0);
    const digit = (x: number, y: number, segs: number[]) => {
      const parts: [number, number, number, number][] = [[0, 0.12, 0.08, 0.02], [0.04, 0.06, 0.02, 0.1], [0.04, -0.06, 0.02, 0.1], [0, -0.12, 0.08, 0.02], [-0.04, -0.06, 0.02, 0.1], [-0.04, 0.06, 0.02, 0.1], [0, 0, 0.08, 0.02]];
      for (const i of segs) { const [dx, dy, w, h] = parts[i]!; s.box(w, h, 0.012, YELLOW, { at: [x + dx, y + dy - h / 2, 0.035] }, 0); }
    };
    digit(-0.42, 0.33, [0, 1, 2, 3, 4, 5]);
    digit(-0.28, 0.33, [0, 1, 6, 4, 3]);
    digit(0.28, 0.33, [1, 2]);
    digit(0.42, 0.33, [0, 1, 6, 2, 3]);
    s.box(0.04, 0.04, 0.012, YELLOW, { at: [0, 0.38, 0.035] }, 0).box(0.04, 0.04, 0.012, YELLOW, { at: [0, 0.26, 0.035] }, 0);
    for (let i = 0; i < 6; i++) s.ball(0.015, 0.015, 0.01, i < 4 ? TEAM2 : '#555555', { at: [-0.2 + i * 0.08, 0.08, 0.035] }, 6);
  },

  whistle(s) {
    // 銀色哨子綁著藍色掛繩
    s.tube(0.04, 0.04, 0.06, STEEL, { at: [0, 0.04, -0.03], rot: [Math.PI / 2, 0, 0] }, 14).box(0.04, 0.03, 0.08, STEEL, { at: [0.04, 0.05, 0] }, 0.01);
    s.ring(0.06, 0.008, TEAM, { at: [-0.06, 0.012, 0], rot: [Math.PI / 2, 0, 0] });
  },
  medalStand(s) {
    // 小木台上掛著金、銀、銅三面獎牌
    s.box(0.3, 0.03, 0.12, '#8a5a3a', {}, 0.01).tube(0.01, 0.01, 0.26, '#8a5a3a', { at: [-0.12, 0.03, 0] }, 5).tube(0.01, 0.01, 0.26, '#8a5a3a', { at: [0.12, 0.03, 0] }, 5);
    s.box(0.28, 0.02, 0.02, '#8a5a3a', { at: [0, 0.28, 0] }, 0);
    [[-0.08, GOLD, TEAM2], [0, '#d8dde6', TEAM], [0.08, '#d08a4a', '#3aa85a']].forEach(([x, metal, ribbon]) => {
      s.box(0.03, 0.1, 0.005, ribbon as string, { at: [x as number, 0.18, 0.012] }, 0);
      s.tube(0.03, 0.03, 0.01, metal as string, { at: [x as number, 0.15, 0.012], rot: [Math.PI / 2, 0, 0] }, 14);
    });
  },
  stopwatch(s) {
    // 圓圓的碼錶，頂上一顆按鈕和吊環
    s.tube(0.065, 0.065, 0.03, STEEL, { at: [0, 0.075, -0.015], rot: [Math.PI / 2, 0, 0] }, 18).tube(0.055, 0.055, 0.032, WHITE, { at: [0, 0.075, -0.015], rot: [Math.PI / 2, 0, 0] }, 18);
    s.box(0.006, 0.045, 0.004, TEAM2, { at: [0, 0.075, 0.018], rot: [0, 0, -0.6] }, 0).stir(spin([0, 0.075, 0.018], 0.9));
    s.tube(0.012, 0.012, 0.03, STEEL, { at: [0, 0.14, 0] }, 8).ring(0.02, 0.005, STEEL, { at: [0, 0.18, 0] });
    s.box(0.1, 0.01, 0.06, INK, { at: [0, 0, 0] }, 0.005);
  },
};
