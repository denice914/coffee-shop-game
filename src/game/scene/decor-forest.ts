// 裝潢：森林樹屋。圓木牆、樹葉屋頂、拱窗、樹皮吧台和大樹洞。
import { COUNTER_Y, COUNTER_HEIGHT, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, FRONT, along, boardFrame, coin, counterBody, cups, dot, noise, shell, sideRuns, type Decor } from './decor.ts';
import { WHITE, ring } from './parts.ts';
import { Shape } from './shape.ts';
import { woodGrain } from './ground.ts';

const BARK = '#8a5a38';
const BARK_DARK = '#6a4128';
const LOG = ['#c98e58', '#bd8049', '#d39a66'];
const RING = '#f2cf9a';
const GREENS = ['#4fae55', '#6cc766', '#3d9650', '#8bd873'];
const RED = '#ef5350';
const FLOWERS = ['#ff8fb3', '#ffd94a', '#ffffff', '#b79bff'];

/** 蘑菇，底部在原點 */
export function mushroom(h: number, r: number, cap: string): Shape {
  const s = new Shape().tube(r * 0.3, r * 0.42, h, '#fff1dc', {}, 14).tube(r * 0.85, r * 0.4, r * 0.16, '#ffe3c2', { at: [0, h - r * 0.08, 0] }, 18).ball(r, r * 0.68, r, cap, { at: [0, h + r * 0.12, 0] }, 18);
  for (const [a, k, y] of [[0.3, 0.55, 0.56], [1.9, 0.6, 0.52], [3.4, 0.5, 0.6], [4.9, 0.62, 0.5], [0, 0, 0.74]] as const) s.ball(r * 0.16, r * 0.1, r * 0.16, WHITE, { at: [Math.cos(a) * r * k, h + r * (0.12 + y * 0.86), Math.sin(a) * r * k] }, 8);
  return s;
}

/** 一段鋸開的木頭斷面，朝 +z */
function slice(s: Shape, r: number, x: number, y: number, z: number, depth = 0.08): void {
  coin(s, r, depth, BARK, [x, y, z], 16);
  coin(s, r * 0.86, depth + 0.012, RING, [x, y, z], 16);
  coin(s, r * 0.58, depth + 0.02, '#dba868', [x, y, z], 14);
  coin(s, r * 0.46, depth + 0.028, RING, [x, y, z], 14);
  coin(s, r * 0.16, depth + 0.035, '#c98e58', [x, y, z], 10);
}

function bush(s: Shape, x: number, y: number, z: number, r: number, i: number): void {
  for (let k = 0; k < 3; k++) s.ball(r * (0.75 + noise(i + k) * 0.3), r * 0.7, r * 0.7, GREENS[(i + k) % 4]!, { at: [x + (k - 1) * r * 0.65, y + (k === 1 ? r * 0.3 : 0), z] }, 10);
}

const flower = (s: Shape, x: number, y: number, z: number, r: number, color: string): void => {
  ring(5, (a) => s.ball(r * 0.55, r * 0.55, r * 0.3, color, { at: [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, z] }, 7));
  s.ball(r * 0.35, r * 0.35, r * 0.35, color === '#ffd94a' ? WHITE : '#ffd94a', { at: [x, y, z + r * 0.2] }, 7);
};

export const FOREST_DECOR: Decor = {
  window: 'arch',

  ground: { gloss: 0.4, bump: 1.4 },

  floor(ctx, width, depth) {
    // 人字拼木地板，縫裡長出苔蘚和小花
    ctx.fillStyle = '#a8794a';
    ctx.fillRect(0, 0, width, depth);
    const [l, w] = [1.2, 0.3];
    const colors = ['#e3b57c', '#d9a76c', '#ecc28c', '#cf9b60'];
    ctx.save();
    ctx.rotate(Math.PI / 4);
    const reach = (width + depth) * 0.75;
    for (let row = -Math.ceil(reach / w); row * w < reach; row++) {
      for (let col = -1; col * l * 2 < reach * 2; col++) {
        const x = row * w + col * l * 2;
        const y = row * w;
        ctx.fillStyle = colors[Math.floor(noise(row * 13 + col * 7) * 4)]!;
        ctx.fillRect(x + 0.012, y + 0.012, l - 0.024, w - 0.024);
        woodGrain(ctx, x + 0.012, y + 0.012, l - 0.024, w - 0.024, row * 13 + col * 7);
        ctx.fillStyle = colors[Math.floor(noise(row * 5 + col * 17 + 3) * 4)]!;
        ctx.fillRect(x + l + 0.012, y + 0.012 + w - l, w - 0.024, l - 0.024);
        woodGrain(ctx, x + l + 0.012, y + 0.012 + w - l, w - 0.024, l - 0.024, row * 5 + col * 17 + 3);
      }
    }
    ctx.restore();
    for (let i = 0; i < width * 1.1; i++) {
      const [x, y] = [noise(i + 3) * width, 2 + noise(i + 60) * (depth - 2)];
      for (let k = 0; k < 7; k++) dot(ctx, x + (noise(i * 9 + k) - 0.5) * 0.5, y + (noise(i * 11 + k) - 0.5) * 0.36, 0.05 + noise(i + k * 3) * 0.08, ['rgba(124, 190, 92, .8)', 'rgba(95, 168, 78, .8)'][k % 2]!);
      dot(ctx, x, y, 0.045, '#ffffff');
      dot(ctx, x, y, 0.02, '#ffd94a');
    }
  },

  walls(s, glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, '#b87d48', '#ab7240');
    // 一根根橫放的圓木
    for (let i = 0; i < 9; i++) {
      const y = 0.17 + i * 0.335;
      s.tube(0.17, 0.17, width + 0.1, LOG[i % 3]!, { at: [-0.05, y, -0.04], rot: [0, 0, -Math.PI / 2] }, 12);
      for (const [z0, z1] of sideRuns(layout)) s.tube(0.17, 0.17, z1 - z0, LOG[(i + 1) % 3]!, { at: [-0.04, y, z0], rot: [Math.PI / 2, 0, 0] }, 12);
      if (y > 2.4) s.tube(0.17, 0.17, 1.5, LOG[(i + 1) % 3]!, { at: [-0.04, y, DOOR_FROM], rot: [Math.PI / 2, 0, 0] }, 12);
    }
    // 牆腳的草叢、小蘑菇和花
    along(0, width, 0.62, (x, i) => {
      if (x > 2.2 && x < layout.stations.dessert.right) return;
      bush(s, x, 0.12, 0.16, 0.2, i);
      if (i % 2) s.put(mushroom(0.2, 0.14, i % 4 === 1 ? RED : '#ffb347'), { at: [x + 0.2, 0.05, 0.34] });
    });
    for (const [z0, z1] of sideRuns(layout)) {
      along(Math.max(z0, 2.2), z1, 0.75, (z, i) => {
        ring(5, (a, k) => s.ball(0.035, 0.24, 0.02, GREENS[(i + k) % 4]!, { at: [0.2 + Math.cos(a) * 0.06, 0.2, z + Math.sin(a) * 0.13], rot: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.4] }, 8));
        if (i % 2) flower(s, 0.2, 0.45, z, 0.07, FLOWERS[i % 4]!);
      });
    }
    // 樹冠一樣的屋頂
    s.tube(0.16, 0.16, width + 0.6, BARK, { at: [-0.3, WALL + 0.06, -0.1], rot: [0, 0, -Math.PI / 2] }, 12).tube(0.16, 0.16, depth + 0.3, BARK, { at: [-0.1, WALL + 0.06, -0.1], rot: [Math.PI / 2, 0, 0] }, 12);
    along(-0.2, width + 0.2, 0.5, (x, i) => {
      s.ball(0.4 + noise(i) * 0.12, 0.27 + noise(i + 9) * 0.16, 0.36, GREENS[i % 4]!, { at: [x, WALL + 0.24, -0.1 + (i % 2) * 0.12] }, 11);
      if (i % 3 === 1) flower(s, x, WALL + 0.28 + noise(i) * 0.2, 0.3, 0.1, FLOWERS[i % 4]!);
    });
    along(0.3, depth, 0.5, (z, i) => {
      s.ball(0.36, 0.27 + noise(i + 19) * 0.16, 0.4 + noise(i + 4) * 0.1, GREENS[(i + 2) % 4]!, { at: [-0.1 + (i % 2) * 0.12, WALL + 0.24, z] }, 11);
      if (i % 3 === 0) s.ball(0.08, 0.08, 0.08, RED, { at: [0.24, WALL + 0.2, z] }, 10);
    });
    // 兩棵樹彎成門框
    for (const [z, lean] of [[DOOR_FROM, 1], [DOOR_TO, -1]] as const) {
      s.tube(0.12, 0.19, 2.2, BARK_DARK, { at: [0, 0, z] }, 10).tube(0.05, 0.11, 0.85, BARK_DARK, { at: [0, 2.12, z], rot: [lean * 1.05, 0, 0] }, 9);
      s.ball(0.3, 0.24, 0.3, GREENS[1]!, { at: [0.06, 2.35, z - lean * 0.1] }, 10).ball(0.22, 0.18, 0.22, GREENS[0]!, { at: [0.12, 2.55, z + lean * 0.22] }, 10);
      ring(4, (a) => s.ball(0.12, 0.06, 0.07, BARK_DARK, { at: [Math.cos(a) * 0.18, 0.05, z + Math.sin(a) * 0.18], rot: [0, -a, 0] }, 8));
    }
    // 門口踏石
    for (const [x, z, r] of [[0.4, -0.35, 0.26], [0.75, 0.1, 0.3], [0.35, 0.4, 0.22], [1.05, -0.4, 0.2]] as const) s.tube(r * 0.92, r, 0.04, '#c9c3b6', { at: [x, 0, DOOR.y + z] }, 9);
    // 左牆的鳥屋和松果架
    s.box(0.34, 0.06, 1.3, BARK_DARK, { at: [0.26, 1.35, NOOK] }, 0.02);
    for (const [z, c] of [[NOOK - 0.4, RED], [NOOK + 0.05, '#5cb8c9'], [NOOK + 0.47, '#ffb347']] as const) {
      s.box(0.24, 0.26, 0.26, RING, { at: [0.26, 1.41, z] }, 0.02).tube(0.04, 0.24, 0.2, c, { at: [0.26, 1.66, z], rot: [0, Math.PI / 4, 0] }, 4);
      s.tube(0.055, 0.055, 0.01, '#4a2c1a', { at: [0.385, 1.57, z], rot: [0, 0, -Math.PI / 2] }, 12).tube(0.012, 0.012, 0.07, BARK, { at: [0.38, 1.49, z], rot: [0, 0, -Math.PI / 2] }, 6);
    }
    glow.ball(0.03, 0.03, 0.03, WHITE, { at: [0.5, 2.2, NOOK - 0.25] }, 8).ball(0.025, 0.025, 0.025, WHITE, { at: [0.6, 1.95, NOOK + 0.35] }, 8).ball(0.03, 0.03, 0.03, WHITE, { at: [0.45, 2.4, NOOK + 0.85] }, 8);
  },

  frame(s, _glow, x) {
    for (const dx of [-0.82, 0.82]) s.tube(0.085, 0.1, 0.95, BARK_DARK, { at: [x + dx, 1.05, 0.14] }, 10);
    s.put(new Shape().ring(0.82, 0.09, BARK_DARK, {}, Math.PI), { at: [x, 1.95, 0.14] });
    s.box(0.05, 1.6, 0.06, BARK, { at: [x, 1.1, 0.16] }, 0.015).box(1.6, 0.05, 0.06, BARK, { at: [x, 1.88, 0.16] }, 0.015);
    s.tube(0.1, 0.1, 1.95, LOG[2]!, { at: [x - 0.975, 1.06, 0.22], rot: [0, 0, -Math.PI / 2] }, 12);
    for (let i = 0; i < 6; i++) {
      s.ball(0.13, 0.1, 0.1, GREENS[i % 4]!, { at: [x - 0.65 + i * 0.26, 1.2, 0.24] }, 9);
      if (i % 2) flower(s, x - 0.65 + i * 0.26, 1.3, 0.32, 0.06, FLOWERS[i % 4]!);
    }
    // 窗頂的藤蔓
    for (let i = 0; i < 7; i++) {
      const a = 0.35 + i * 0.4;
      s.ball(0.11, 0.07, 0.05, GREENS[i % 4]!, { at: [x + Math.cos(a) * 0.86, 1.95 + Math.sin(a) * 0.86, 0.24], rot: [0, 0, a] }, 8);
    }
  },

  backdrop(s, _glow, { left, right }) {
    // 一棵大樹，枝葉展開蓋住整面牆
    const [w, x] = [right - left + 0.1, (left + right) / 2];
    along(left - 0.05, right + 0.05, 0.36, (at, i) => s.box(0.34, 2.5 + noise(i) * 0.3, 0.12, [BARK, '#9a6842', '#7d4f30'][i % 3]!, { at: [at, 0, 0.1] }, 0.05));
    along(left, right, 0.42, (at, i) => {
      s.ball(0.36, 0.3 + noise(i) * 0.14, 0.16, GREENS[i % 4]!, { at: [at, 2.74, 0.18] }, 12);
      if (i % 2) s.ball(0.26, 0.18, 0.12, GREENS[(i + 1) % 4]!, { at: [at, 2.5, 0.24] }, 10);
      if (i % 3 === 0) s.ball(0.08, 0.08, 0.08, RED, { at: [at + 0.1, 2.52, 0.36] }, 10);
    });
    s.box(w, 0.1, 0.16, BARK_DARK, { at: [x, 0.95, 0.12] }, 0.03);
    boardFrame(s, LOG[2]!, 0.03);
    for (const y of [1.2, 2.4]) s.tube(0.07, 0.07, 2.5, BARK_DARK, { at: [2.5, y, 0.18], rot: [0, 0, -Math.PI / 2] }, 10);
    cups(s, LOG[2]!, ['#8bd873', '#ffb347', WHITE, RED, '#ffd94a']);
  },

  drinkBar(s, _glow, station) {
    // 一根根直立的樹幹，爬著藤蔓
    const { left, right } = station;
    counterBody(s, station, BARK_DARK, '#4f301c', '#ecc28c');
    along(left, right, 0.3, (x, i) => {
      const h = 0.68 + noise(i + 2) * 0.12;
      s.tube(0.15, 0.155, h, LOG[i % 3]!, { at: [x, 0.04, FRONT - 0.02] }, 12);
      if (i % 4 === 1) coin(s, 0.05, 0.03, BARK_DARK, [x, 0.45, FRONT + 0.115], 12);
    });
    along(left, right, 0.24, (x, i) => {
      const y = 0.52 + Math.sin(x * 2.2) * 0.16;
      s.ball(0.085, 0.055, 0.03, GREENS[i % 4]!, { at: [x, y, FRONT + 0.14], rot: [0, 0, i % 2 ? 0.7 : -0.7] }, 8);
      if (i % 5 === 2) flower(s, x, y + 0.08, FRONT + 0.17, 0.055, FLOWERS[i % 4]!);
    });
    s.tube(0.09, 0.09, right - left + 0.16, LOG[2]!, { at: [left - 0.08, COUNTER_HEIGHT - 0.09, FRONT + 0.08], rot: [0, 0, -Math.PI / 2] }, 12);
  },

  dessertBar(s, _glow, station) {
    // 疊起來的柴堆，看得到年輪
    const { left, right } = station;
    counterBody(s, station, '#4f8a4a', BARK_DARK, '#f3d3a2');
    along(left, right, 0.42, (x, i) => {
      slice(s, 0.2, x, 0.25, FRONT - 0.02);
      slice(s, 0.17 + noise(i) * 0.03, x + 0.2, 0.58, FRONT - 0.02);
      if (i % 3 === 1) s.put(mushroom(0.09, 0.08, RED), { at: [x, 0.43, FRONT + 0.06] });
    });
    along(left, right, 0.3, (x, i) => s.ball(0.17, 0.07, 0.07, GREENS[i % 4]!, { at: [x, COUNTER_HEIGHT - 0.12, FRONT + 0.06] }, 9));
  },

  lamp(s, glow) {
    // 樹枝上掛著一罐螢火蟲
    s.tube(0.025, 0.045, 0.4, BARK_DARK, { at: [0, 2.1, 0.02], rot: [1.25, 0, 0] }, 8).ball(0.1, 0.05, 0.07, GREENS[1]!, { at: [0.05, 2.24, 0.25] }, 8).tube(0.008, 0.008, 0.14, BARK, { at: [0, 2.08, 0.36] }, 5);
    s.tube(0.09, 0.09, 0.05, BARK_DARK, { at: [0, 2.05, 0.36] }, 12).tube(0.11, 0.11, 0.035, BARK_DARK, { at: [0, 1.76, 0.36] }, 12);
    for (const a of [0.4, 1.97, 3.54, 5.11]) s.tube(0.01, 0.01, 0.28, BARK_DARK, { at: [Math.cos(a) * 0.1, 1.78, 0.36 + Math.sin(a) * 0.1] }, 5);
    glow.tube(0.07, 0.08, 0.24, WHITE, { at: [0, 1.8, 0.36] }, 12);
  },

  corner(s, glow, ember) {
    // 大樹洞：粗樹幹、紅蘑菇屋頂、亮著燈的門窗
    const [x, z] = [0.82, 0.92];
    s.tube(0.62, 0.76, 1.75, '#a8703f', { at: [x, 0, z] }, 18);
    ring(9, (a, i) => s.tube(0.05, 0.13, 1.7, i % 2 ? BARK : '#b87f4c', { at: [x + Math.cos(a) * 0.62, 0, z + Math.sin(a) * 0.62] }, 8));
    ring(7, (a) => s.ball(0.3, 0.1, 0.13, BARK, { at: [x + Math.cos(a + 0.3) * 0.72, 0.06, z + Math.sin(a + 0.3) * 0.72], rot: [0, -a - 0.3, 0] }, 9));
    s.tube(0.98, 0.66, 0.16, '#ffe9cf', { at: [x, 1.68, z] }, 28).ball(1, 0.72, 1, RED, { at: [x, 1.84, z] }, 26);
    for (const [a, k, y, r] of [[0.5, 0.7, 0.52, 0.17], [1.5, 0.78, 0.43, 0.13], [2.6, 0.6, 0.56, 0.15], [-0.4, 0.74, 0.46, 0.12], [0.1, 0.2, 0.7, 0.2], [1, 0.45, 0.63, 0.11]] as const) s.ball(r, r * 0.45, r, WHITE, { at: [x + Math.sin(a) * k, 1.84 + y, z + Math.cos(a) * k], rot: [Math.cos(a) * k * 0.8, 0, -Math.sin(a) * k * 0.8] }, 12);
    const [c, d] = [Math.sin(0.3), Math.cos(0.3)];
    const door = new Shape().box(0.5, 0.62, 0.1, BARK_DARK, {}, 0.02).tube(0.25, 0.25, 0.1, BARK_DARK, { at: [0, 0.62, -0.05], rot: [Math.PI / 2, 0, 0] }, 20).box(0.38, 0.58, 0.12, '#e0984f', {}, 0.02).tube(0.19, 0.19, 0.12, '#e0984f', { at: [0, 0.6, -0.06], rot: [Math.PI / 2, 0, 0] }, 20).ball(0.03, 0.03, 0.03, '#ffd94a', { at: [0.12, 0.4, 0.08] }, 8);
    s.put(door, { at: [x + c * 0.72, 0.02, z + d * 0.72], rot: [0, 0.3, 0] });
    for (const a of [-0.55, 1.2]) {
      glow.put(coin(new Shape(), 0.15, 0.05, WHITE, [0, 0, 0], 18), { at: [x + Math.sin(a) * 0.68, 1.16, z + Math.cos(a) * 0.68], rot: [0, a, 0] });
      s.put(new Shape().ring(0.16, 0.035, BARK_DARK).box(0.3, 0.025, 0.03, BARK_DARK, { at: [0, -0.012, 0.03] }, 0).box(0.025, 0.3, 0.03, BARK_DARK, { at: [0, -0.15, 0.03] }, 0), { at: [x + Math.sin(a) * 0.72, 1.16, z + Math.cos(a) * 0.72], rot: [0, a, 0] });
    }
    // 小煙囪和旁邊的營火
    s.tube(0.1, 0.12, 0.42, '#c9c3b6', { at: [x - 0.35, 2.32, z - 0.1] }, 10).tube(0.14, 0.14, 0.06, '#a8a294', { at: [x - 0.35, 2.72, z - 0.1] }, 10);
    for (const r of [0.7, -0.7]) s.tube(0.035, 0.035, 0.36, BARK_DARK, { at: [1.45 - Math.sign(r) * 0.12, 0.06, 1.78], rot: [0, 0, -r * 1.9] }, 8);
    ring(7, (a) => s.ball(0.06, 0.05, 0.06, '#b5afa2', { at: [1.45 + Math.cos(a) * 0.2, 0.03, 1.78 + Math.sin(a) * 0.15] }, 7));
    ember.ball(0.07, 0.14, 0.06, WHITE, { at: [1.45, 0.2, 1.78] }, 10).ball(0.045, 0.09, 0.04, WHITE, { at: [1.53, 0.15, 1.8] }, 8);
  },

  extras(s, glow, { width, depth, stations, trash }) {
    // 小松樹
    for (const [x, k, z] of [[width - 0.5, 1, 0.5], [stations.drink.right + 0.3, 0.7, COUNTER_Y]] as const) {
      s.tube(0.24 * k, 0.2 * k, 0.28, BARK, { at: [x, 0, z] }, 12).tube(0.22 * k, 0.22 * k, 0.02, '#5b3a22', { at: [x, 0.27, z] }, 12).tube(0.05, 0.06, 0.3, BARK_DARK, { at: [x, 0.26, z] }, 8);
      for (let i = 0; i < 4; i++) s.tube(0.06 * k, (0.46 - i * 0.085) * k, 0.46 * k, GREENS[i % 2 ? 1 : 2]!, { at: [x, 0.45 + i * 0.28 * k, z] }, 12);
      for (let i = 0; i < 6; i++) (i % 2 ? glow : s).ball(0.045 * k, 0.045 * k, 0.045 * k, i % 4 ? WHITE : RED, { at: [x + Math.cos(i * 2.2) * (0.36 - i * 0.04) * k, 0.55 + i * 0.16 * k, z + Math.sin(i * 2.2) * (0.36 - i * 0.04) * k] }, 8);
    }
    // 樹樁垃圾桶
    s.tube(0.26, 0.3, 0.56, BARK, { at: [trash.x, 0, trash.y] }, 12).tube(0.23, 0.23, 0.02, '#4a2c1a', { at: [trash.x, 0.55, trash.y] }, 16);
    s.ring(0.24, 0.035, RING, { at: [trash.x, 0.56, trash.y], rot: [Math.PI / 2, 0, 0] });
    s.put(mushroom(0.1, 0.1, '#ffb347'), { at: [trash.x + 0.26, 0.1, trash.y + 0.15] }).ball(0.14, 0.08, 0.06, GREENS[1]!, { at: [trash.x - 0.1, 0.52, trash.y + 0.26] }, 8);
    // 藤蔓掛飾
    const [from, to] = [stations.dessert.left + 0.3, stations.dessert.right + 0.9];
    along(from, to, 0.2, (x, i) => {
      const y = 2.8 - Math.sin(((x - from) / (to - from)) * Math.PI) * 0.22;
      s.ball(0.1, 0.055, 0.03, GREENS[i % 4]!, { at: [x, y - (i % 2) * 0.05, 0.34], rot: [0, 0, i % 2 ? -0.9 : 0.6] }, 8);
      if (i % 4 === 2) flower(s, x, y - 0.06, 0.38, 0.08, FLOWERS[(i >> 2) % 4]!);
      if (i % 4 === 0) glow.ball(0.035, 0.035, 0.035, WHITE, { at: [x, y - 0.12, 0.36] }, 8);
    });
    // 招牌：一大一小兩朵蘑菇
    s.put(mushroom(0.55, 0.62, RED), { at: [width * 0.74, WALL + 0.15, -0.1] }).put(mushroom(0.3, 0.34, '#ffb347'), { at: [width * 0.74 + 0.8, WALL + 0.15, 0] });
    for (const side of [-1, 1]) s.ball(0.035, 0.05, 0.02, '#3a241a', { at: [width * 0.74 + side * 0.09, WALL + 0.46, 0.1] }, 8);
    // 前緣：矮木樁、草和蘑菇
    along(0, width, 0.36, (x, i) => {
      const h = 0.12 + noise(i + 31) * 0.1;
      s.tube(0.1, 0.11, h, LOG[i % 3]!, { at: [x, 0, depth + 0.12] }, 10).tube(0.08, 0.08, 0.01, RING, { at: [x, h, depth + 0.12] }, 10);
      if (i % 4 === 1) s.put(mushroom(0.14, 0.12, i % 8 === 1 ? RED : '#ffb347'), { at: [x + 0.17, 0, depth + 0.24] });
      else if (i % 4 === 3) s.ball(0.15, 0.1, 0.1, GREENS[i % 3]!, { at: [x, 0.04, depth + 0.26] }, 9);
    });
  },
};
