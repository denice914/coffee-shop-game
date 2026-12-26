// 裝潢：天空雲朵。藍天白雲地板、雲朵窗、彩虹門、熱氣球角落和雲朵屋頂。
import { COUNTER_HEIGHT, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, FRONT, along, boardFrame, counterBody, cups, dot, noise, shell, sideRuns, type Decor } from './decor.ts';
import { WHITE, ring } from './parts.ts';
import { Shape } from './shape.ts';
import { windowFrame } from './windows.ts';

const SKY = '#8fd3ff';
const PALE = '#cfeaff';
const CLOUD = '#f2f8ff';
const SUN = '#ffd447';
const PINK = '#ffb3d0';
const WICKER = '#d9a866';
const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffd447', '#69db7c', '#4dabf7', '#b197fc'] as const;

/** 一排雲朵；沿 x（side = false）或沿 z（side = true） */
function cloudRow(s: Shape, from: number, to: number, y: number, at: number, r: number, side = false): void {
  along(from, to, r * 1.3, (p, i) => {
    const k = 0.8 + noise(i + 7) * 0.4;
    s.ball(r * k, r * k * 0.8, r * k * 0.8, i % 3 ? CLOUD : WHITE, { at: side ? [at, y + (i % 2) * r * 0.25, p] : [p, y + (i % 2) * r * 0.25, at] }, 12);
  });
}

export const SKY_DECOR: Decor = {
  window: 'cloud',

  ground: { gloss: 0.75, bump: 0.6 },

  floor(ctx, width, depth) {
    // 淡藍色的天空，飄著幾朵白雲和小鳥
    ctx.fillStyle = '#dcefff';
    ctx.fillRect(0, 0, width, depth);
    ctx.fillStyle = '#d0e8ff';
    for (let y = 0; y < depth; y += 0.8) ctx.fillRect(0, y, width, 0.4);
    for (let i = 0; i < width * depth * 0.09; i++) {
      const [x, y, r] = [noise(i + 1) * width, noise(i + 40) * depth, 0.18 + noise(i + 90) * 0.18];
      for (const [dx, dy, k] of [[0, 0, 1], [-0.9, 0.2, 0.75], [0.9, 0.2, 0.8], [0.4, -0.4, 0.7], [-0.4, -0.35, 0.7]] as const) dot(ctx, x + dx * r, y + dy * r, r * k, 'rgba(255, 255, 255, .9)');
    }
    ctx.strokeStyle = 'rgba(80, 110, 160, .5)';
    ctx.lineWidth = 0.025;
    for (let i = 0; i < width * depth * 0.05; i++) {
      const [x, y] = [noise(i + 300) * width, noise(i + 500) * depth];
      ctx.beginPath();
      ctx.moveTo(x - 0.1, y - 0.04);
      ctx.quadraticCurveTo(x - 0.05, y - 0.08, x, y);
      ctx.quadraticCurveTo(x + 0.05, y - 0.08, x + 0.1, y - 0.04);
      ctx.stroke();
    }
    for (let i = 0; i < width * depth * 0.04; i++) dot(ctx, noise(i + 700) * width, noise(i + 800) * depth, 0.04, SUN);
  },

  walls(s, _glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, '#bfe3ff', '#b3dcff');
    // 牆腳和牆頂都是一排雲
    cloudRow(s, 0, width, 0.12, 0.1, 0.2);
    cloudRow(s, -0.2, width + 0.2, WALL + 0.05, -0.05, 0.3);
    for (const [z0, z1] of sideRuns(layout)) cloudRow(s, z0, z1, 0.12, 0.1, 0.2, true);
    cloudRow(s, -0.1, depth + 0.1, WALL + 0.05, -0.08, 0.3, true);
    // 牆上的小飛鳥
    for (const [x, y] of [[1.3, 2.4], [7.2, 2.55], [9.5, 2.3]] as const) {
      if (x > width - 0.5) continue;
      for (const side of [-1, 1]) s.box(0.16, 0.025, 0.02, '#5a6a8a', { at: [x + side * 0.07, y, 0.04], rot: [0, 0, side * 0.35] }, 0);
    }
    // 門口的彩虹拱門
    RAINBOW.forEach((c, i) => s.ring(0.95 - i * 0.06, 0.035, c, { at: [0.08, 2.05, DOOR.y], rot: [0, Math.PI / 2, 0] }, Math.PI));
    for (const z of [DOOR_FROM - 0.1, DOOR_TO + 0.1]) for (const [dy, r] of [[0.1, 0.22], [0.4, 0.18], [0.7, 0.14]] as const) s.ball(r, r * 0.8, r, WHITE, { at: [0.15, dy, z] }, 12);
    // 左牆的紙飛機
    for (const [z, y, a] of [[NOOK - 0.4, 1.6, 0.3], [NOOK + 0.35, 1.95, -0.2]] as const) {
      if (z > DOOR_FROM - 0.3) continue;
      s.box(0.02, 0.1, 0.36, WHITE, { at: [0.08, y, z], rot: [a, 0, 0] }, 0.005).box(0.02, 0.18, 0.3, '#e8f2ff', { at: [0.07, y - 0.06, z], rot: [a, 0, 0] }, 0.005);
    }
  },

  frame(s, _glow, x) {
    s.put(windowFrame('cloud', WHITE, 0.14, 0.1), { at: [x, 1.2, 0.06] });
    // 窗角躲著的小太陽
    s.ball(0.15, 0.15, 0.06, SUN, { at: [x + 0.72, 2.35, 0.16] }, 14);
    ring(8, (a) => s.box(0.05, 0.1, 0.03, '#ffa94d', { at: [x + 0.72 + Math.cos(a) * 0.21, 2.35 + Math.sin(a) * 0.21, 0.16], rot: [0, 0, a - Math.PI / 2] }, 0.01));
    s.box(1.7, 0.06, 0.26, WHITE, { at: [x, 1.18, 0.16] }, 0.03);
  },

  backdrop(s, _glow, { left, right }) {
    // 一大片藍天壁畫：彩虹和雲朵
    const [w, x] = [right - left + 0.1, (left + right) / 2];
    s.box(w, 2.6, 0.06, SKY, { at: [x, 0, 0.08] }, 0.03);
    RAINBOW.forEach((c, i) => s.ring(1.25 - i * 0.09, 0.045, c, { at: [left + 0.9, 0.95, 0.13] }, Math.PI));
    for (const [cx, cy, r] of [[left + 0.3, 1.0, 0.22], [left + 1.5, 1.0, 0.2], [right - 0.6, 2.3, 0.25], [x, 2.45, 0.2]] as const) {
      if (cx > right) continue;
      for (const [dx, dy, k] of [[0, 0.1, 1], [-0.7, 0, 0.75], [0.7, 0, 0.75]] as const) s.ball(r * k, r * k * 0.8, 0.06, WHITE, { at: [cx + dx * r, cy + dy * r, 0.14] }, 12);
    }
    boardFrame(s, WHITE, 0.05);
    cups(s, WHITE, [PINK, SKY, SUN, '#9fe6c6', '#c9b5ff']);
  },

  drinkBar(s, _glow, station) {
    // 白色吧台，下面一排雲朵，中間一條彩虹
    const { left, right } = station;
    counterBody(s, station, WHITE, PALE, '#fff6d8');
    RAINBOW.forEach((c, i) => s.box(right - left, 0.05, 0.03, c, { at: [(left + right) / 2, 0.66 - i * 0.05, FRONT + 0.01] }, 0.01));
    along(left, right, 0.24, (x, i) => s.ball(0.17, 0.14, 0.1, i % 2 ? WHITE : CLOUD, { at: [x, 0.15, FRONT + 0.02] }, 12));
  },

  dessertBar(s, _glow, station) {
    // 熱氣球吊籃一樣的籐編吧台
    const { left, right } = station;
    counterBody(s, station, WICKER, '#a8703f', '#fff6d8');
    for (let i = 0; i < 7; i++) s.box(right - left, 0.025, 0.03, '#c08a4a', { at: [(left + right) / 2, 0.14 + i * 0.1, FRONT + 0.01] }, 0);
    along(left, right, 0.12, (x) => s.box(0.03, 0.7, 0.035, '#e8bf80', { at: [x, 0.12, FRONT + 0.015] }, 0));
    s.tube(0.06, 0.06, right - left + 0.1, '#a8703f', { at: [left - 0.05, COUNTER_HEIGHT - 0.12, FRONT + 0.04], rot: [0, 0, -Math.PI / 2] }, 10);
  },

  lamp(s, glow) {
    // 牆上掛著一朵發光的小雲
    s.box(0.04, 0.04, 0.3, '#9aa6c0', { at: [0, 2.1, 0.15] }, 0.01).tube(0.004, 0.004, 0.16, '#9aa6c0', { at: [0, 1.95, 0.3] }, 4);
    for (const [dx, dy, r] of [[0, 0.06, 0.13], [-0.13, 0, 0.1], [0.13, 0, 0.1]] as const) glow.ball(r, r * 0.85, r * 0.85, WHITE, { at: [dx, 1.86 + dy, 0.3] }, 12);
  },

  corner(s, _glow, ember) {
    // 停在角落的熱氣球：大吊籃、梯子、火爐和條紋氣囊
    const [x, z] = [0.9, 0.95];
    s.box(0.95, 0.75, 0.95, WICKER, { at: [x, 0, z] }, 0.06);
    for (let i = 0; i < 6; i++) s.box(0.97, 0.03, 0.97, '#c08a4a', { at: [x, 0.08 + i * 0.12, z] }, 0);
    s.box(1.02, 0.1, 1.02, '#a8703f', { at: [x, 0.72, z] }, 0.04);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) s.tube(0.012, 0.012, 1.05, '#8a7050', { at: [x + dx * 0.42, 0.8, z + dz * 0.42], rot: [dz * 0.28, 0, -dx * 0.28] }, 4);
    s.tube(0.12, 0.1, 0.18, '#6a6a7a', { at: [x, 1.75, z] }, 10);
    ember.ball(0.08, 0.14, 0.08, WHITE, { at: [x, 1.66, z] }, 10);
    s.ball(0.95, 0.75, 0.95, RAINBOW[0], { at: [x, 2.65, z] }, 22);
    for (let i = 0; i < 6; i++) s.ring(0.96, 0.07, RAINBOW[(i + 1) % 6]!, { at: [x, 2.65, z], rot: [0, (i * Math.PI) / 6, 0], scale: [1, 0.8, 1] });
    s.tube(0.4, 0.2, 0.32, RAINBOW[2], { at: [x, 1.86, z] }, 16);
    // 掛在吊籃外的梯子和旗子
    for (const dx of [-0.16, 0.16]) s.box(0.03, 0.75, 0.03, '#a8703f', { at: [x + dx, 0, z + 0.52], rot: [-0.18, 0, 0] }, 0);
    for (let i = 0; i < 4; i++) s.box(0.34, 0.025, 0.03, '#a8703f', { at: [x, 0.12 + i * 0.17, z + 0.52 + 0.04 - i * 0.03] }, 0);
    s.box(0.25, 0.16, 0.01, PINK, { at: [x - 0.3, 0.85, z + 0.5] }, 0.005);
  },

  extras(s, glow, { width, depth, stations, trash }) {
    // 吧台上方飄著一串氣球
    const [from, to] = [stations.dessert.left + 0.3, stations.dessert.right + 0.9];
    along(from, to, 0.45, (x, i) => {
      const c = [PINK, SKY, SUN, '#9fe6c6', '#c9b5ff'][i % 5]!;
      s.ball(0.13, 0.16, 0.13, c, { at: [x, 2.55 + (i % 2) * 0.12, 0.4] }, 12).tube(0.003, 0.003, 0.4, '#9aa6c0', { at: [x, 2.15 + (i % 2) * 0.12, 0.4] }, 3);
      if (i % 2) glow.ball(0.03, 0.03, 0.03, WHITE, { at: [x + 0.22, 2.4, 0.42] }, 8);
    });
    // 雲朵垃圾桶
    s.tube(0.25, 0.22, 0.5, SKY, { at: [trash.x, 0, trash.y] }, 14);
    for (const [dx, dz, r] of [[0, 0, 0.2], [-0.15, 0.05, 0.14], [0.15, -0.04, 0.14]] as const) s.ball(r, r * 0.7, r, WHITE, { at: [trash.x + dx, 0.55, trash.y + dz] }, 10);
    // 屋頂的太陽招牌
    const [sx, sy] = [width * 0.72, WALL + 0.55];
    s.tube(0.42, 0.42, 0.1, SUN, { at: [sx, sy, 0.05], rot: [Math.PI / 2, 0, 0] }, 24);
    ring(12, (a, i) => s.box(0.1, 0.2, 0.06, i % 2 ? '#ffa94d' : SUN, { at: [sx + Math.cos(a) * 0.52, sy + Math.sin(a) * 0.52, 0.05], rot: [0, 0, a - Math.PI / 2] }, 0.02));
    for (const side of [-1, 1]) s.ball(0.04, 0.06, 0.02, '#2e3550', { at: [sx + side * 0.12, sy + 0.08, 0.12] }, 8).ball(0.06, 0.035, 0.01, PINK, { at: [sx + side * 0.24, sy - 0.04, 0.115] }, 8);
    s.ring(0.09, 0.02, '#2e3550', { at: [sx, sy - 0.02, 0.12], rot: [0, 0, Math.PI] }, Math.PI);
    for (const [dx, dy, r] of [[0.5, -0.3, 0.22], [0.25, -0.38, 0.17], [0.75, -0.36, 0.16]] as const) s.ball(r, r * 0.8, r * 0.7, WHITE, { at: [sx + dx, sy + dy, 0.15] }, 12);
    // 前緣：一排矮雲朵
    cloudRow(s, 0, width, 0.08, depth + 0.15, 0.16);
  },
};
