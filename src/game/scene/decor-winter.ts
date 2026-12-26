// 裝潢：冬日小屋。紅格子地毯地板、紅木板牆、積雪屋簷和冰柱、菱形窗、大石頭壁爐和聖誕燈串。
import { COUNTER_HEIGHT, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, FRONT, along, boardFrame, counterBody, cups, noise, shell, sideRuns, type Decor } from './decor.ts';
import { GOLD, WHITE, ring, star } from './parts.ts';
import { Shape } from './shape.ts';
import { windowFrame } from './windows.ts';
import { woodGrain } from './ground.ts';

const BOARD = '#a8323a';
const BATTEN = '#7e2229';
const SNOW = '#f7fbff';
const ICE = '#cfeaff';
const WOOD = '#a8703f';
const DARK = '#5e3a24';
const STONE = ['#a9a39a', '#bdb7ad', '#948e86'];
const PINE = ['#2f7d4f', '#3d9660', '#256b42'];
const BULBS = ['#ff6b6b', '#ffd447', '#69db7c', '#4dabf7', '#ff9ad5'];

/** 屋簷上的積雪和垂下來的冰柱，沿 x 或沿 z */
function snowEdge(s: Shape, from: number, to: number, y: number, at: number, side = false): void {
  along(from, to, 0.34, (p, i) => {
    const r = 0.2 + noise(i + 3) * 0.08;
    s.ball(r, 0.12, 0.22, SNOW, { at: side ? [at, y, p] : [p, y, at] }, 10);
    const h = 0.12 + noise(i + 50) * 0.2;
    s.tube(0.035, 0.001, h, ICE, { at: side ? [at + 0.2, y - h, p] : [p, y - h, at + 0.2] }, 5);
  });
}

export const WINTER_DECOR: Decor = {
  window: 'diamond',

  ground: { gloss: 0.5, bump: 1.5, tile: [99, 0.52] },

  floor(ctx, width, depth) {
    // 寬寬的暖色木地板，釘子和木紋都看得到
    const w = 0.52;
    for (let row = 0; row * w < depth; row++) {
      const shift = noise(row + 4) * 3;
      for (let x = -shift, i = 0; x < width; x += 3, i++) {
        ctx.fillStyle = ['#c98f56', '#bd8149', '#d49d64', '#b87a43'][Math.floor(noise(row * 9 + i * 5) * 4)]!;
        ctx.fillRect(x, row * w, 3, w);
        woodGrain(ctx, x, row * w, 3, w, row * 9 + i * 5, 'rgba(100, 52, 20, .28)');
        ctx.fillStyle = 'rgba(80, 42, 18, .5)';
        ctx.fillRect(x, row * w, 0.025, w);
        ctx.fillRect(x, (row + 1) * w - 0.025, 3, 0.025);
        for (const dx of [0.1, 2.86]) for (const dy of [0.12, 0.36]) ctx.fillRect(x + dx, row * w + dy, 0.035, 0.035);
      }
    }
  },

  walls(s, _glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, BOARD, '#9a2c33', 'board');
    // 直條紅木板，牆腳一圈積雪
    along(0, width, 0.3, (x) => s.box(0.06, WALL, 0.05, BATTEN, { at: [x - 0.15, 0, 0.03] }, 0.01));
    for (const [z0, z1] of sideRuns(layout)) along(z0, z1, 0.3, (z) => s.box(0.05, WALL, 0.06, BATTEN, { at: [0.03, 0, z - 0.15] }, 0.01));
    s.box(width, 0.3, 0.06, '#f2e6d0', { at: [width / 2, 0, 0.04] }, 0.02);
    // 積雪屋簷和冰柱
    s.box(width + 0.5, 0.12, 0.6, DARK, { at: [width / 2, WALL - 0.05, 0] }, 0.02).box(0.6, 0.12, depth + 0.3, DARK, { at: [0, WALL - 0.05, depth / 2] }, 0.02);
    snowEdge(s, -0.25, width + 0.25, WALL + 0.1, 0.1);
    snowEdge(s, 0, depth + 0.1, WALL + 0.1, 0.1, true);
    // 門口：花圈和兩棵小雪松
    s.put(new Shape().ring(0.22, 0.07, PINE[0]!), { at: [0.1, 2.35, DOOR.y], rot: [0, Math.PI / 2, 0] });
    ring(8, (a) => s.ball(0.035, 0.035, 0.035, '#d9383f', { at: [0.18, 2.35 + Math.sin(a) * 0.22, DOOR.y + Math.cos(a) * 0.22] }, 6));
    for (const z of [DOOR_FROM - 0.3, DOOR_TO + 0.3]) {
      s.tube(0.18, 0.16, 0.24, WOOD, { at: [0.3, 0, z] }, 10);
      for (let i = 0; i < 3; i++) s.tube(0.03, 0.26 - i * 0.07, 0.3, PINE[i]!, { at: [0.3, 0.24 + i * 0.2, z] }, 9).tube(0.02, 0.18 - i * 0.05, 0.08, SNOW, { at: [0.3, 0.46 + i * 0.2, z] }, 9);
    }
    // 左牆掛著交叉的滑雪板和雪鞋
    for (const side of [-1, 1]) s.box(0.03, 1.4, 0.1, side < 0 ? '#4dabf7' : '#ffd447', { at: [0.08, 0.9, NOOK - 0.2], rot: [side * 0.3, 0, 0] }, 0.02);
    s.ball(0.03, 0.22, 0.12, DARK, { at: [0.08, 1.5, NOOK + 0.35] }, 10).ball(0.03, 0.22, 0.12, DARK, { at: [0.08, 1.5, NOOK + 0.6] }, 10);
  },

  frame(s, _glow, x) {
    s.put(windowFrame('diamond', WHITE, 0.14, 0.09), { at: [x, 1.2, 0.06] });
    // 菱形窗裡的十字格，窗台積雪
    s.box(1.5, 0.035, 0.03, WHITE, { at: [x, 2.0, 0.1] }, 0).box(0.035, 1.5, 0.03, WHITE, { at: [x, 1.25, 0.1] }, 0);
    s.box(0.9, 0.08, 0.22, WHITE, { at: [x, 1.12, 0.16] }, 0.02).ball(0.45, 0.06, 0.12, SNOW, { at: [x, 1.22, 0.18] }, 10);
    s.put(new Shape().ring(0.14, 0.04, PINE[1]!), { at: [x, 2.85, 0.16] });
    s.ball(0.04, 0.04, 0.04, '#d9383f', { at: [x, 2.7, 0.2] }, 6);
  },

  backdrop(s, _glow, { left, right }) {
    // 原木牆架，上面掛一圈長襪
    const [w, x] = [right - left + 0.1, (left + right) / 2];
    s.box(w, 2.6, 0.06, '#c09060', { at: [x, 0, 0.08] }, 0.02);
    along(left, right, 0.34, (bx, i) => s.box(0.32, 2.6, 0.065, i % 2 ? '#b5824f' : '#c99a68', { at: [bx, 0, 0.085] }, 0.01));
    s.box(w, 0.08, 0.2, DARK, { at: [x, 2.45, 0.16] }, 0.02);
    along(left + 0.2, right - 0.2, 0.42, (bx, i) => {
      if (bx > 2.6 && bx < 4.9) return;
      const c = ['#d9383f', '#2f7d4f', '#f2e6d0'][i % 3]!;
      s.box(0.14, 0.3, 0.06, c, { at: [bx, 2.13, 0.22] }, 0.03).box(0.2, 0.08, 0.06, c, { at: [bx + 0.04, 2.08, 0.22] }, 0.03).box(0.16, 0.07, 0.07, WHITE, { at: [bx, 2.38, 0.22] }, 0.02);
    });
    boardFrame(s, DARK, 0.03);
    cups(s, '#c99a68', ['#d9383f', WHITE, '#2f7d4f', '#ffd447', '#4dabf7']);
  },

  drinkBar(s, _glow, station) {
    // 毛線針織吧台：米色底，一條條麻花紋和紅色滾邊
    const { left, right } = station;
    counterBody(s, station, '#f3e2c0', DARK, '#d9b07a');
    along(left, right, 0.24, (x) => {
      for (let k = 0; k < 6; k++) s.ball(0.05, 0.07, 0.04, '#e8d0a8', { at: [x + (k % 2 ? 0.03 : -0.03), 0.18 + k * 0.11, FRONT + 0.02], rot: [0, 0, k % 2 ? 0.6 : -0.6] }, 7);
    });
    for (const y of [0.08, 0.82]) s.box(right - left, 0.07, 0.05, '#d9383f', { at: [(left + right) / 2, y, FRONT + 0.02] }, 0.02);
  },

  dessertBar(s, glow, station) {
    // 一塊塊冰磚砌的吧台，裡面透出光
    const { left, right } = station;
    counterBody(s, station, ICE, '#9fd0ee', '#f7fbff');
    for (let row = 0; row < 3; row++) along(left + (row % 2) * 0.15, right, 0.3, (x, i) => {
      s.box(0.28, 0.22, 0.06, row % 2 ? '#dff2ff' : '#c4e6fb', { at: [x, 0.1 + row * 0.24, FRONT + 0.01] }, 0.03).as('polish');
      if ((row + i) % 4 === 1) glow.ball(0.04, 0.04, 0.01, WHITE, { at: [x, 0.21 + row * 0.24, FRONT + 0.05] }, 6);
    });
    s.box(right - left + 0.12, 0.1, 1.08, SNOW, { at: [(left + right) / 2, COUNTER_HEIGHT - 0.04, FRONT - 0.43] }, 0.05);
  },

  lamp(s, glow) {
    // 黑鐵手提燈掛在鉤子上
    s.box(0.04, 0.04, 0.3, '#2e2622', { at: [0, 2.12, 0.15] }, 0.01).ring(0.05, 0.01, '#2e2622', { at: [0, 2.04, 0.3] }, Math.PI * 1.5);
    s.tube(0.08, 0.1, 0.04, '#2e2622', { at: [0, 1.66, 0.3] }, 10).tube(0.02, 0.1, 0.08, '#2e2622', { at: [0, 1.92, 0.3] }, 10);
    glow.tube(0.07, 0.07, 0.22, WHITE, { at: [0, 1.7, 0.3] }, 10);
    for (let i = 0; i < 4; i++) s.box(0.015, 0.24, 0.015, '#2e2622', { at: [Math.cos(i * 1.57) * 0.08, 1.68, 0.3 + Math.sin(i * 1.57) * 0.08] }, 0);
  },

  corner(s, glow, ember) {
    // 大石頭壁爐：煙囪直通屋頂，爐火、柴堆和長襪
    const [x, z] = [0.85, 0.85];
    for (let row = 0; row < 12; row++) for (let i = 0; i < 4; i++) {
      const y = row * 0.25;
      const bx = x - 0.6 + i * 0.4 + (row % 2) * 0.2;
      if (row < 5 && bx > x - 0.35 && bx < x + 0.35) continue;
      if (row >= 6 && (bx < x - 0.45 || bx > x + 0.45)) continue;
      s.box(0.38, 0.23, row >= 6 ? 0.7 : 0.9, STONE[(row + i) % 3]!, { at: [bx, y, z - (row >= 6 ? 0.2 : 0)] }, 0.06);
    }
    s.box(0.8, 1.2, 0.5, '#2e2622', { at: [x, 0, z - 0.25] }, 0.02);
    s.box(1.5, 0.12, 0.6, DARK, { at: [x, 1.22, z + 0.05] }, 0.03);
    for (const dx of [-0.18, 0.18]) s.tube(0.05, 0.05, 0.5, WOOD, { at: [x + dx * 0.6 - 0.15, 0.1, z + 0.05], rot: [0, 0, -Math.PI / 2] }, 8);
    ember.ball(0.18, 0.22, 0.12, WHITE, { at: [x, 0.3, z + 0.05] }, 10).ball(0.1, 0.15, 0.08, WHITE, { at: [x + 0.12, 0.25, z + 0.1] }, 8).ball(0.1, 0.13, 0.08, WHITE, { at: [x - 0.12, 0.24, z + 0.1] }, 8);
    for (const [dx, c] of [[-0.45, '#d9383f'], [0, '#2f7d4f'], [0.45, '#d9383f']] as const) s.box(0.14, 0.28, 0.05, c, { at: [x + dx, 0.92, z + 0.36] }, 0.03).box(0.2, 0.08, 0.05, c, { at: [x + dx + 0.04, 0.88, z + 0.36] }, 0.03).box(0.16, 0.07, 0.06, WHITE, { at: [x + dx, 1.16, z + 0.36] }, 0.02);
    // 壁爐上的蠟燭和旁邊的柴堆
    for (const dx of [-0.5, 0.5]) {
      s.tube(0.04, 0.04, 0.18, '#fff3dc', { at: [x + dx, 1.34, z + 0.1] }, 8);
      glow.ball(0.025, 0.05, 0.025, WHITE, { at: [x + dx, 1.56, z + 0.1] }, 6);
    }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - row; i++) s.tube(0.08, 0.08, 0.45, WOOD, { at: [1.55, 0.08 + row * 0.15, 1.6 + (i - (2 - row) / 2) * 0.17], rot: [0, 0, -Math.PI / 2] }, 9);
    s.put(star(0.12, 0.04, GOLD), { at: [x, 2.0, z + 0.16] });
  },

  extras(s, glow, { width, depth, stations, trash }) {
    // 吧台上方一串彩色聖誕燈
    const [from, to] = [stations.dessert.left + 0.3, stations.dessert.right + 0.9];
    along(from, to, 0.18, (x, i) => {
      const y = 2.75 - Math.sin(((x - from) / (to - from)) * Math.PI) * 0.25;
      s.tube(0.006, 0.006, 0.2, '#2f5a3a', { at: [x - 0.1, y, 0.36], rot: [0, 0, -Math.PI / 2] }, 3);
      (i % 2 ? glow : s).ball(0.04, 0.06, 0.04, i % 2 ? WHITE : BULBS[i % 5]!, { at: [x, y - 0.06, 0.36] }, 8);
    });
    // 紅色垃圾桶，蓋子上積雪
    s.tube(0.26, 0.24, 0.52, '#d9383f', { at: [trash.x, 0, trash.y] }, 14).tube(0.28, 0.28, 0.05, DARK, { at: [trash.x, 0.52, trash.y] }, 14).ball(0.24, 0.07, 0.24, SNOW, { at: [trash.x, 0.58, trash.y] }, 10);
    // 屋頂的木招牌，頂上積雪，旁邊插松枝
    const sx = width * 0.72;
    s.box(1.5, 0.55, 0.1, WOOD, { at: [sx, WALL + 0.2, 0.12] }, 0.04).box(1.4, 0.45, 0.11, '#c99a68', { at: [sx, WALL + 0.25, 0.12] }, 0.03);
    s.ball(0.75, 0.1, 0.12, SNOW, { at: [sx, WALL + 0.78, 0.12] }, 12);
    for (const side of [-1, 1]) for (let k = 0; k < 4; k++) s.ball(0.06, 0.18, 0.03, PINE[k % 3]!, { at: [sx + side * (0.75 + k * 0.03), WALL + 0.3 + k * 0.08, 0.16], rot: [0, 0, side * (0.6 + k * 0.25)] }, 6);
    s.put(new Shape().tube(0.08, 0.06, 0.12, '#d9383f', {}, 10).tube(0.075, 0.075, 0.02, '#6b3a22', { at: [0, 0.11, 0] }, 10), { at: [sx, WALL + 0.18, 0.2], rot: [Math.PI / 2, 0, 0] });
    for (const dx of [-0.35, 0.35]) s.put(star(0.1, 0.03, GOLD), { at: [sx + dx, WALL + 0.27, 0.2] });
    // 前緣：雪堆和小雪松
    along(0, width, 0.5, (x, i) => {
      s.ball(0.32, 0.12, 0.2, SNOW, { at: [x, 0.02, depth + 0.15] }, 10);
      if (i % 4 === 2) for (let k = 0; k < 3; k++) s.tube(0.02, 0.18 - k * 0.05, 0.22, PINE[k]!, { at: [x, 0.08 + k * 0.15, depth + 0.18] }, 8);
    });
  },
};
