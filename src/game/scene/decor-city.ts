// 裝潢：城市咖啡廳（城市原本的樣子）。鑲板牆、棋盤格地板、花台方窗、抽屜吧台和磚窯。
import { COUNTER_HEIGHT, COUNTER_Y, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, along, boardFrame, counterBody, cups, dot, noise, shell, sideRuns, type Decor } from './decor.ts';
import { leafPot } from './greens.ts';
import { GOLD, WHITE } from './parts.ts';
import { Shape } from './shape.ts';

const WOOD = '#a65a2e';
const WOOD_DARK = '#6b3420';
const PANEL = '#ffeef2';

/** 有抽屜和蕾絲邊的吧台 */
function drawers(s: Shape, left: number, right: number, front: string, panel: string): void {
  counterBody(s, { left, right }, front, WOOD_DARK, '#fff6ea');
  const w = right - left;
  const count = Math.round(w / 0.62);
  for (let i = 0; i < count; i++) {
    const x = left + ((i + 0.5) * w) / count;
    s.box(w / count - 0.12, 0.46, 0.05, panel, { at: [x, 0.2, COUNTER_Y + 0.43] }, 0.03).ball(0.05, 0.05, 0.03, GOLD, { at: [x, 0.43, COUNTER_Y + 0.47] }, 10);
  }
  for (let i = 0; i < count * 2; i++) s.ball(w / count / 4, 0.1, 0.06, WHITE, { at: [left + ((i + 0.5) * w) / count / 2, COUNTER_HEIGHT - 0.12, COUNTER_Y + 0.43] }, 12);
}

function oven(s: Shape): void {
  const colors = ['#e2643f', '#d2512f', '#f07c4f', '#c74a2c', '#ea7247'];
  const [cx, cz, w, d] = [0.8, 1.5, 1.4, 1.5];
  const front = cz + d / 2;
  s.box(w - 0.04, 1.75, d - 0.04, '#f3c9a0', { at: [cx, 0, cz] }, 0.02);
  const open = (x: number, y: number) => Math.abs(x - cx) < 0.44 && y > 0.45 && y < 1.05 + 0.25 * Math.cos((x - cx) * 3);
  for (let row = 0; row < 12; row++) {
    const y = row * 0.145 + 0.01;
    for (let i = 0; i < 6; i++) {
      const x = cx - w / 2 + 0.06 + i * 0.28 + (row % 2) * 0.1;
      if (x > cx + w / 2 - 0.05 || open(x, y + 0.07)) continue;
      s.box(0.25, 0.12, 0.07, colors[(i * 3 + row * 2) % 5]!, { at: [x, y, front] }, 0.015);
    }
    for (let i = 0; i < 5; i++) {
      const z = cz - d / 2 + 0.16 + i * 0.28 + (row % 2) * 0.08;
      s.box(0.07, 0.12, 0.25, colors[(i * 2 + row * 3) % 5]!, { at: [cx + w / 2, y, z] }, 0.015);
    }
  }
  // 爐口：黑色內部和石拱
  s.box(0.86, 0.75, 0.06, '#3a1a16', { at: [cx, 0.45, front - 0.02] }, 0.02);
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    s.box(0.2, 0.17, 0.14, i % 2 ? '#ffe0b3' : '#ffd08f', {
      at: [cx + Math.cos(a) * 0.5, 0.88 + Math.sin(a) * 0.4, front + 0.04],
      rot: [0, 0, a - Math.PI / 2],
    }, 0.03);
  }
  s.box(1.5, 0.1, 0.4, '#ffe0b3', { at: [cx, 0.38, front + 0.1] }, 0.03);
  s.box(w + 0.16, 0.13, d + 0.16, '#ffe0b3', { at: [cx, 1.75, cz] }, 0.03);
  s.box(0.75, 1.15, 0.75, '#d9583a', { at: [cx - 0.2, 1.88, cz - 0.2] }, 0.03);
  for (let i = 0; i < 3; i++) s.ball(0.15, 0.09, 0.1, '#f0a04b', { at: [cx - 0.36 + i * 0.36, 0.55, front + 0.2] }, 12);
  s.tube(0.12, 0.1, 0.22, '#ffc629', { at: [cx, 1.88, cz + 0.55] }, 14);
  s.tube(0.12, 0.1, 0.22, '#2fc4b2', { at: [cx + 0.45, 1.88, cz + 0.55] }, 14);
}

export const CITY_DECOR: Decor = {
  window: 'square',

  ground: { gloss: 0.75, bump: 1.4, tile: [0.72, 0.72] },

  floor(ctx, width, depth) {
    const tile = 0.72;
    for (let j = 0; j * tile < depth; j++) {
      for (let i = 0; i * tile < width; i++) {
        const shift = ((i * 7 + j * 13) % 5) - 2;
        ctx.fillStyle = (i + j) % 2 === 0 ? `hsl(36, 92%, ${86 + shift * 0.7}%)` : `hsl(12, 30%, ${54 + shift}%)`;
        ctx.fillRect(i * tile, j * tile, tile, tile);
        // 石頭磁磚：幾條淡淡的紋路和小斑點
        const seed = i * 17 + j * 31;
        ctx.strokeStyle = (i + j) % 2 ? 'rgba(255, 225, 205, .20)' : 'rgba(190, 130, 80, .20)';
        for (let k = 0; k < 2; k++) {
          const [x, y] = [(i + noise(seed + k) * 0.5) * tile, (j + noise(seed + k + 9)) * tile];
          ctx.lineWidth = 0.008 + noise(seed + k + 5) * 0.012;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + tile * 0.22, y + (noise(seed + k + 20) - 0.5) * tile * 0.4 * Math.min(1, (tile * (j + 1) - y) / tile));
          ctx.stroke();
        }
        for (let k = 0; k < 5; k++) dot(ctx, (i + 0.08 + noise(seed + k * 3 + 50) * 0.84) * tile, (j + 0.08 + noise(seed + k * 3 + 70) * 0.84) * tile, 0.006 + noise(seed + k) * 0.008, (i + j) % 2 ? 'rgba(255, 230, 215, .28)' : 'rgba(170, 105, 60, .26)');
        ctx.fillStyle = 'rgba(255, 255, 255, .28)';
        ctx.fillRect(i * tile, j * tile, tile, 0.016);
        ctx.fillStyle = 'rgba(90, 40, 30, .22)';
        ctx.fillRect(i * tile, (j + 1) * tile - 0.016, tile, 0.016);
        ctx.fillRect((i + 1) * tile - 0.016, j * tile, 0.016, tile);
      }
    }
  },

  walls(s, _glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, '#ffe2b0', '#ffd394', 'brick');
    s.box(width, 0.95, 0.08, WHITE, { at: [width / 2, 0, 0.03] }, 0.02).box(width, 0.09, 0.14, WOOD, { at: [width / 2, 0.95, 0.05] }, 0.02);
    along(0, width, 0.7, (x) => s.box(0.5, 0.62, 0.04, PANEL, { at: [x, 0.16, 0.07] }, 0.02));
    for (const [z0, z1] of sideRuns(layout)) {
      s.box(0.08, 0.95, z1 - z0, WHITE, { at: [0.03, 0, (z0 + z1) / 2] }, 0.02).box(0.14, 0.09, z1 - z0, WOOD, { at: [0.05, 0.95, (z0 + z1) / 2] }, 0.02);
      along(z0, z1, 0.7, (z) => s.box(0.04, 0.62, 0.5, PANEL, { at: [0.07, 0.16, z] }, 0.02));
    }
    s.box(width + 0.5, 0.16, 0.4, WOOD_DARK, { at: [width / 2, WALL, -0.1] }, 0.04).box(0.4, 0.16, depth + 0.3, WOOD_DARK, { at: [-0.1, WALL, depth / 2] }, 0.04);
    for (const z of [DOOR_FROM, DOOR_TO]) s.box(0.36, 2.3, 0.14, WOOD_DARK, { at: [-0.1, 0, z] }, 0.03);
    s.box(0.36, 0.16, 1.64, WOOD_DARK, { at: [-0.1, 2.26, DOOR.y] }, 0.03);
    s.box(1.1, 0.03, 1.2, '#ff5c74', { at: [0.5, 0, DOOR.y] }, 0.02).box(0.9, 0.035, 1, '#ff8fa0', { at: [0.5, 0, DOOR.y] }, 0.02);
    // 左牆層架和瓶罐
    const jars = ['#ff5f7e', '#2fc4b2', '#ffc629', '#7a6cff', '#ff8a3d'];
    [1.35, 1.95].forEach((y, row) => {
      s.box(0.34, 0.06, 1.3, WOOD, { at: [0.2, y, NOOK] }, 0.02);
      for (let i = 0; i < 5; i++) {
        const z = NOOK - 0.5 + i * 0.25;
        s.tube(0.085, 0.085, 0.2, jars[(i + row * 2) % 5]!, { at: [0.2, y + 0.06, z] }, 12).tube(0.07, 0.09, 0.05, WHITE, { at: [0.2, y + 0.26, z] }, 12);
      }
    });
  },

  frame(s, _glow, x) {
    for (const y of [1.1, 2.53]) s.box(2, 0.12, 0.2, WHITE, { at: [x, y, 0.08] }, 0.03);
    for (const dx of [-0.94, 0, 0.94]) s.box(dx ? 0.12 : 0.06, 1.45, 0.17, WHITE, { at: [x + dx, 1.14, 0.08] }, 0.02);
    s.box(1.9, 0.05, 0.14, WHITE, { at: [x, 1.85, 0.08] }, 0.02).box(1.5, 0.15, 0.2, '#ff8b3d', { at: [x, 1.2, 0.24] }, 0.04);
    for (let i = 0; i < 7; i++) {
      s.ball(0.1, 0.1, 0.1, '#3fc45e', { at: [x - 0.62 + i * 0.205, 1.4, 0.25] }, 8);
      s.ball(0.055, 0.055, 0.055, ['#ff4d7d', '#ffd93b', WHITE][i % 3]!, { at: [x - 0.62 + i * 0.205, 1.49, 0.29] }, 8);
    }
  },

  backdrop(s, _glow, { left, right }) {
    s.box(right - left + 0.1, 2.75, 0.1, '#ff7fa5', { at: [(left + right) / 2, 0, 0.07] }, 0.04);
    along(left, right, 0.4, (x) => s.box(0.2, 2.6, 0.03, '#ff93b3', { at: [x, 0.05, 0.125] }, 0.01));
    along(left, right, 0.62, (x) => s.ball(0.36, 0.22, 0.07, WHITE, { at: [x, 2.72, 0.2] }, 14).ball(0.36, 0.22, 0.07, '#ff93b3', { at: [x, 2.56, 0.17] }, 14));
    boardFrame(s, WOOD_DARK);
    cups(s, WHITE, ['#ffd23f', WHITE, '#35c9b5', WHITE, '#ff5f7e']);
  },

  drinkBar: (s, _glow, { left, right }) => drawers(s, left, right, '#ff7fa5', '#ffb8cd'),
  dessertBar: (s, _glow, { left, right }) => drawers(s, left, right, '#25c0b0', '#8eeadd'),

  lamp(s, glow) {
    s.box(0.12, 0.3, 0.08, GOLD, { at: [0, 1.62, 0.04] }, 0.02).tube(0.03, 0.03, 0.22, GOLD, { at: [0, 1.8, 0.06], rot: [1.2, 0, 0] }, 8).tube(0.07, 0.1, 0.08, GOLD, { at: [0, 1.84, 0.28] }, 12);
    glow.ball(0.13, 0.15, 0.13, WHITE, { at: [0, 2.02, 0.28] });
  },

  corner(s, _glow, ember) {
    oven(s);
    ember.ball(0.3, 0.1, 0.1, WHITE, { at: [0.8, 0.56, 2.24] }).ball(0.13, 0.22, 0.06, WHITE, { at: [0.72, 0.66, 2.24] }).ball(0.09, 0.16, 0.06, WHITE, { at: [0.95, 0.63, 2.25] });
  },

  extras(s, _glow, { width, stations, trash }) {
    s.put(leafPot(1.5, '#ff8a3d'), { at: [width - 0.5, 0, 0.55] }).put(leafPot(1.1, '#ffd23f'), { at: [stations.drink.right + 0.3, 0, COUNTER_Y] });
    s.tube(0.27, 0.22, 0.62, '#5b7cff', { at: [trash.x, 0, trash.y] }).tube(0.29, 0.29, 0.07, '#3f59d6', { at: [trash.x, 0.6, trash.y] }).ball(0.26, 0.12, 0.26, '#7d97ff', { at: [trash.x, 0.66, trash.y] }).ball(0.05, 0.05, 0.05, GOLD, { at: [trash.x, 0.8, trash.y] }, 10);
    // 掛旗
    const flags = ['#ff5c74', '#ffd23f', '#22b8a7', '#6b7cff', '#ff8a3d'];
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const [x, y] = [stations.dessert.left + 0.3 + t * (stations.dessert.right - stations.dessert.left + 0.6), 2.6 - Math.sin(t * Math.PI) * 0.2];
      s.stir({ act: 'hang', at: [x, y + 0.24, 0.34], axis: [0.05, 0, 0.16], rate: 1.6 }, () => s.tube(0.11, 0, 0.24, flags[i % 5]!, { at: [x, y, 0.34], scale: [1, 1, 0.15] }, 3));
    }
  },
};
