// 裝潢：魔法城堡。石板地和紅地毯、石磚牆、尖拱窗、掛旗、城垛、圓塔角落和飄浮的蠟燭。
import { COUNTER_HEIGHT, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, FRONT, along, boardFrame, counterBody, cups, dot, noise, shell, sideRuns, type Decor } from './decor.ts';
import { GOLD, WHITE, crescent, ring, star } from './parts.ts';
import { Shape } from './shape.ts';
import { windowFrame } from './windows.ts';

const STONE = ['#a9a4b8', '#9690a8', '#bab5c8', '#8a849c'];
const PURPLE = '#7a4fc9';
const PLUM = '#4a2f7a';
const VELVET = '#c23a5a';
const WOOD = '#6e4a32';
const INK = '#2a2236';

/** 城垛：一排凸起的方塊，沿 x 或沿 z */
function battlements(s: Shape, from: number, to: number, y: number, at: number, side = false): void {
  s.box(side ? 0.4 : to - from, 0.14, side ? to - from : 0.4, STONE[1]!, { at: side ? [at, y, (from + to) / 2] : [(from + to) / 2, y, at] }, 0.02);
  along(from, to, 0.42, (p, i) => {
    if (i % 2) return;
    s.box(0.32, 0.26, 0.38, STONE[i % 4]!, { at: side ? [at, y + 0.14, p] : [p, y + 0.14, at] }, 0.02);
  });
}

/** 一面掛旗：紫底、金邊、尾巴剪成燕尾，中間一個圖案 */
function banner(s: Shape, x: number, y: number, z: number, emblem: 'star' | 'moon', side = false): void {
  const b = new Shape().box(0.5, 0.9, 0.03, PURPLE, { at: [0, -0.9, 0] }, 0.01);
  for (const dx of [-0.13, 0.13]) b.tube(0.001, 0.13, 0.18, PURPLE, { at: [dx, -0.9, 0], rot: [Math.PI, Math.PI / 4, 0] }, 4);
  b.box(0.54, 0.05, 0.05, GOLD, {}, 0.01).box(0.03, 0.9, 0.035, GOLD, { at: [-0.25, -0.9, 0] }, 0).box(0.03, 0.9, 0.035, GOLD, { at: [0.25, -0.9, 0] }, 0);
  b.put(emblem === 'star' ? star(0.14, 0.03, GOLD) : crescent(0.13, 0.03, GOLD), { at: [0, -0.4, 0.02] });
  b.stirAll({ act: 'hang', at: [0, 0, 0], axis: [0.012, 0, 0.032], rate: 1.1 });
  s.put(b, { at: [x, y, z], rot: side ? [0, Math.PI / 2, 0] : [0, 0, 0] });
}

export const MAGIC_DECOR: Decor = {
  window: 'gothic',

  ground: { gloss: 0.3, bump: 1.8, tile: [0.6, 0.6] },

  floor(ctx, width, depth) {
    // 大小不一的石板
    ctx.fillStyle = '#6e6882';
    ctx.fillRect(0, 0, width, depth);
    const size = 0.6;
    for (let row = 0; row * size < depth; row++) {
      for (let col = 0; col * size < width + size; col++) {
        const x = col * size - (row % 2) * size * 0.5;
        ctx.fillStyle = ['#a9a4b8', '#9a95ab', '#b4afc2', '#8f8aa2'][Math.floor(noise(row * 17 + col * 5) * 4)]!;
        ctx.fillRect(x + 0.02, row * size + 0.02, size - 0.04, size - 0.04);
        // 石板的小坑洞和一道裂紋
        const seed = row * 23 + col * 11;
        for (let k = 0; k < 6; k++) dot(ctx, x + 0.06 + noise(seed + k) * (size - 0.12), (row + 0.1 + noise(seed + k + 30) * 0.8) * size, 0.008 + noise(seed + k + 60) * 0.012, k % 3 ? 'rgba(70, 62, 90, .30)' : 'rgba(235, 230, 245, .35)');
        if (noise(seed + 90) < 0.3) {
          ctx.strokeStyle = 'rgba(70, 62, 90, .45)';
          ctx.lineWidth = 0.012;
          ctx.beginPath();
          ctx.moveTo(x + 0.03, (row + noise(seed + 91) * 0.8 + 0.1) * size);
          ctx.lineTo(x + size * 0.3, (row + 0.35 + noise(seed + 92) * 0.3) * size);
          ctx.lineTo(x + size * (0.45 + noise(seed + 93) * 0.2), (row + 0.2 + noise(seed + 94) * 0.6) * size);
          ctx.stroke();
        }
      }
    }
  },

  walls(s, _glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, '#8f8aa2', '#878199');
    // 一層層錯開的石磚
    for (let row = 0; row < 10; row++) {
      along(0, width, 0.5, (x, i) => s.box(0.46, 0.26, 0.06, STONE[(row + i) % 4]!, { at: [x + (row % 2) * 0.25 - 0.12, 0.02 + row * 0.3, 0.03] }, 0.02).as('stone'));
      for (const [z0, z1] of sideRuns(layout)) along(z0, z1, 0.5, (z, i) => s.box(0.06, 0.26, 0.46, STONE[(row + i + 1) % 4]!, { at: [0.03, 0.02 + row * 0.3, Math.min(z1 - 0.23, z + (row % 2) * 0.25 - 0.12)] }, 0.02).as('stone'));
    }
    battlements(s, -0.2, width + 0.2, WALL, -0.05);
    battlements(s, 0, depth + 0.1, WALL, -0.05, true);
    // 尖拱形的門框
    for (const z of [DOOR_FROM, DOOR_TO]) s.box(0.2, 2.3, 0.2, STONE[3]!, { at: [0.05, 0, z] }, 0.03);
    s.ring(0.75, 0.1, STONE[3]!, { at: [0.05, 2.3, DOOR.y], rot: [0, Math.PI / 2, 0], scale: [1, 0.6, 1] }, Math.PI);
    s.ball(0.12, 0.14, 0.06, GOLD, { at: [0.12, 2.75, DOOR.y] }, 10);
    // 左牆的掛旗
    banner(s, 0.08, 2.6, NOOK - 0.1, 'moon', true);
    if (DOOR_TO + 1.2 < depth) banner(s, 0.08, 2.6, DOOR_TO + 0.8, 'star', true);
  },

  frame(s, glow, x) {
    s.put(windowFrame('gothic', STONE[3]!, 0.14, 0.12), { at: [x, 1.2, 0.06] });
    // 彩色玻璃的十字格和窗台
    s.box(0.04, 1.6, 0.04, INK, { at: [x, 1.2, 0.1] }, 0).box(1.4, 0.04, 0.04, INK, { at: [x, 2.0, 0.1] }, 0);
    s.box(1.8, 0.1, 0.32, STONE[2]!, { at: [x, 1.12, 0.18] }, 0.02);
    s.tube(0.04, 0.04, 0.14, WHITE, { at: [x + 0.55, 1.22, 0.24] }, 8);
    glow.ball(0.025, 0.05, 0.025, WHITE, { at: [x + 0.55, 1.42, 0.24] }, 6);
  },

  backdrop(s, _glow, { left, right }) {
    // 掛毯：紫色布面、金色流蘇、中間一個盾牌紋章
    const [w, x] = [right - left + 0.1, (left + right) / 2];
    s.box(w, 2.6, 0.05, PLUM, { at: [x, 0, 0.08] }, 0.02).box(w + 0.1, 0.08, 0.1, GOLD, { at: [x, 2.6, 0.1] }, 0.02);
    along(left, right, 0.08, (bx) => s.box(0.03, 0.12, 0.02, GOLD, { at: [bx, -0.02, 0.11] }, 0));
    for (const [bx, y] of [[left + 0.5, 2.3], [right - 0.5, 2.3], [left + 0.5, 0.6], [right - 0.5, 0.6]] as const) s.put(star(0.12, 0.03, GOLD), { at: [bx, y, 0.12] });
    s.put(crescent(0.22, 0.04, GOLD), { at: [x - 1.5, 1.8, 0.12] });
    boardFrame(s, GOLD, 0.03);
    cups(s, WOOD, [GOLD, PURPLE, VELVET, '#7fe0b8', '#9fe8ff']);
  },

  drinkBar(s, _glow, station) {
    // 石頭吧台，正面是一排小尖拱
    const { left, right } = station;
    counterBody(s, station, STONE[1]!, STONE[3]!, '#e8dcc8', 'stone');
    along(left, right, 0.4, (x) => {
      s.box(0.05, 0.6, 0.06, STONE[3]!, { at: [x - 0.18, 0.1, FRONT + 0.02] }, 0.01);
      s.box(0.28, 0.48, 0.03, PLUM, { at: [x, 0.1, FRONT + 0.005] }, 0.01);
      for (const side of [-1, 1]) s.box(0.04, 0.2, 0.06, STONE[3]!, { at: [x + side * 0.08, 0.55, FRONT + 0.02], rot: [0, 0, side * 0.6] }, 0.01);
    });
    s.box(right - left, 0.08, 0.08, GOLD, { at: [(left + right) / 2, 0.76, FRONT + 0.03] }, 0.02);
  },

  dessertBar(s, _glow, station) {
    // 紫色絲絨吧台，金色滾邊和鈕扣
    const { left, right } = station;
    counterBody(s, station, PURPLE, PLUM, '#f3e0b0');
    along(left + 0.15, right - 0.15, 0.3, (x, i) => s.ball(0.035, 0.035, 0.02, GOLD, { at: [x, 0.3 + (i % 2) * 0.3, FRONT + 0.03] }, 8));
    for (const y of [0.1, COUNTER_HEIGHT - 0.2]) s.box(right - left, 0.06, 0.06, GOLD, { at: [(left + right) / 2, y, FRONT + 0.02] }, 0.02);
    along(left, right, 0.12, (x, i) => s.box(0.1, 0.12, 0.02, i % 2 ? VELVET : '#a82a4a', { at: [x, COUNTER_HEIGHT - 0.32, FRONT + 0.04], rot: [0, 0, Math.PI / 4] }, 0.01));
  },

  lamp(s, glow) {
    // 牆上的火把
    s.box(0.1, 0.16, 0.06, INK, { at: [0, 1.9, 0.03] }, 0.02).tube(0.03, 0.025, 0.34, WOOD, { at: [0, 1.9, 0.16], rot: [0.5, 0, 0] }, 8);
    s.tube(0.07, 0.05, 0.08, INK, { at: [0, 2.17, 0.3] }, 10);
    glow.ball(0.07, 0.12, 0.07, WHITE, { at: [0, 2.3, 0.3] }, 10);
  },

  corner(s, glow, ember) {
    // 圓塔：石牆、尖屋頂、拱門和亮燈的窗，門口兩支火盆
    const [x, z] = [0.85, 0.9];
    for (let row = 0; row < 8; row++) s.tube(0.72, 0.74, 0.3, STONE[row % 4]!, { at: [x, row * 0.3, z], rot: [0, row * 0.4, 0] }, 14);
    s.tube(0.8, 0.8, 0.1, STONE[2]!, { at: [x, 2.4, z] }, 16);
    ring(10, (a, i) => i % 2 || s.box(0.2, 0.24, 0.16, STONE[1]!, { at: [x + Math.cos(a) * 0.72, 2.5, z + Math.sin(a) * 0.72], rot: [0, -a, 0] }, 0.02));
    s.tube(0.001, 0.85, 1.0, PLUM, { at: [x, 2.55, z] }, 16).ball(0.05, 0.05, 0.05, GOLD, { at: [x, 3.58, z] }, 8);
    s.box(0.46, 0.8, 0.1, WOOD, { at: [x + 0.32, 0, z + 0.62], rot: [0, 0.5, 0] }, 0.02).ball(0.23, 0.23, 0.05, WOOD, { at: [x + 0.32, 0.8, z + 0.62] }, 10);
    s.ball(0.03, 0.03, 0.03, GOLD, { at: [x + 0.45, 0.4, z + 0.68] }, 6);
    for (const [a, y] of [[-0.3, 1.5], [1.2, 1.9]] as const) glow.box(0.16, 0.26, 0.04, WHITE, { at: [x + Math.sin(a) * 0.74, y, z + Math.cos(a) * 0.74], rot: [0, a, 0] }, 0.03);
    for (const [fx, fz] of [[1.75, 1.6], [1.5, 0.2]] as const) {
      s.tube(0.04, 0.06, 0.7, INK, { at: [fx, 0, fz] }, 8).tube(0.16, 0.1, 0.12, INK, { at: [fx, 0.7, fz] }, 10);
      ember.ball(0.1, 0.16, 0.1, WHITE, { at: [fx, 0.88, fz] }, 10);
    }
  },

  extras(s, glow, { width, depth, stations, trash }) {
    // 吧台上方飄著一排點亮的蠟燭
    const [from, to] = [stations.dessert.left + 0.3, stations.dessert.right + 0.9];
    along(from, to, 0.42, (x, i) => {
      const y = 2.3 + (i % 3) * 0.15;
      s.tube(0.04, 0.04, 0.2, '#fff6e0', { at: [x, y, 0.4 + (i % 2) * 0.2] }, 8);
      glow.ball(0.025, 0.05, 0.025, WHITE, { at: [x, y + 0.26, 0.4 + (i % 2) * 0.2] }, 6);
    });
    // 石頭甕當垃圾桶
    s.ball(0.28, 0.3, 0.28, STONE[0]!, { at: [trash.x, 0.3, trash.y] }, 12).tube(0.2, 0.24, 0.1, STONE[3]!, { at: [trash.x, 0.52, trash.y] }, 12);
    for (const side of [-1, 1]) s.ring(0.07, 0.02, STONE[3]!, { at: [trash.x + side * 0.28, 0.45, trash.y], rot: [0, Math.PI / 2, 0] });
    // 屋頂的盾牌招牌和皇冠
    const sx = width * 0.72;
    s.box(0.9, 0.7, 0.1, PURPLE, { at: [sx, WALL + 0.35, 0.1] }, 0.04).tube(0.001, 0.62, 0.35, PURPLE, { at: [sx, WALL + 0.35, 0.1], rot: [Math.PI, Math.PI / 4, 0], scale: [1, 1, 0.16] }, 4);
    s.box(0.96, 0.06, 0.12, GOLD, { at: [sx, WALL + 1.05, 0.1] }, 0.02);
    s.put(star(0.2, 0.04, GOLD), { at: [sx, WALL + 0.72, 0.18] });
    const crown = new Shape().tube(0.22, 0.22, 0.12, GOLD, {}, 16);
    ring(5, (a) => crown.tube(0.001, 0.05, 0.14, GOLD, { at: [Math.cos(a) * 0.2, 0.1, Math.sin(a) * 0.2] }, 6));
    s.put(crown, { at: [sx, WALL + 1.1, 0.1] });
    // 掛旗
    for (const bx of [stations.drink.left - 1.1, width - 0.6]) if (bx > 1.8) banner(s, bx, 2.75, 0.08, 'star');
    // 前緣：矮矮的城垛
    battlements(s, 0, width, 0, depth + 0.18);
  },
};
