// 裝潢：和風茶屋。榻榻米地板、白牆黑木柱、瓦片屋簷、吊鐘窗、海鼠壁吧台和小庭院。
import { COUNTER_HEIGHT, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, FRONT, along, boardFrame, counterBody, cups, shell, sideRuns, type Decor } from './decor.ts';
import { GOLD, WHITE, disc, ring, star } from './parts.ts';
import { Shape } from './shape.ts';
import { windowFrame } from './windows.ts';

const PLASTER = '#f4ead4';
const TIMBER = '#4e3426';
const WOOD = '#b98656';
const TILE = '#4b5566';
const TATAMI = ['#ddd391', '#d3c985'];
const BORDER = '#355a33';
const RED = '#e04a3a';
const INDIGO = '#34508e';
const STONE = '#b3aea3';
const LEAF = ['#5e9e48', '#7cba5a', '#4a8a3e'];

/** 一排瓦片屋簷，沿著 x 方向 */
function eave(s: Shape, from: number, to: number, y: number, z: number): void {
  s.box(to - from, 0.08, 0.7, TIMBER, { at: [(from + to) / 2, y - 0.08, z] }, 0.02);
  along(from, to, 0.2, (x) => s.tube(0.1, 0.1, 0.72, TILE, { at: [x, y + 0.02, z - 0.36], rot: [Math.PI / 2 - 0.25, 0, 0] }, 8));
  s.tube(0.07, 0.07, to - from, '#3a4250', { at: [from, y + 0.2, z - 0.32], rot: [0, 0, -Math.PI / 2] }, 8);
}

/** 紅白小燈籠，掛在 y 的高度 */
function lantern(s: Shape, glow: Shape, x: number, y: number, z: number, color: string): void {
  glow.ball(0.11, 0.14, 0.11, color === RED ? '#ffb38a' : WHITE, { at: [x, y, z] }, 12);
  s.tube(0.06, 0.06, 0.03, TIMBER, { at: [x, y + 0.12, z] }, 10).tube(0.06, 0.06, 0.03, TIMBER, { at: [x, y - 0.15, z] }, 10);
  if (color === RED) for (const dy of [-0.06, 0.02, 0.09]) s.ring(0.1, 0.012, RED, { at: [x, y + dy, z], rot: [Math.PI / 2, 0, 0] });
}

export const TEA_DECOR: Decor = {
  window: 'bell',

  ground: { gloss: 0, bump: 1.6 },

  floor(ctx, width, depth) {
    // 榻榻米：一直一橫交錯鋪，深綠色布邊
    ctx.fillStyle = BORDER;
    ctx.fillRect(0, 0, width, depth);
    const [long, short] = [1.8, 0.9];
    for (let row = 0; row * long < depth + long; row++) {
      for (let col = 0; col * long < width + long; col++) {
        const [x, y] = [col * long - (row % 2) * short, row * long];
        const mats: [number, number, number, number][] = (row + col) % 2 ? [[x, y, long, short], [x, y + short, long, short]] : [[x, y, short, long], [x + short, y, short, long]];
        for (const [mx, my, w, h] of mats) {
          ctx.fillStyle = TATAMI[(row + col) % 2]!;
          ctx.fillRect(mx + 0.035, my + 0.035, w - 0.07, h - 0.07);
          ctx.fillStyle = 'rgba(150, 140, 80, .25)';
          const across = w > h;
          for (let k = 0.06; k < (across ? h : w) - 0.04; k += 0.06) {
            if (across) ctx.fillRect(mx + 0.04, my + k, w - 0.08, 0.008);
            else ctx.fillRect(mx + k, my + 0.04, 0.008, h - 0.08);
          }
        }
      }
    }
  },

  walls(s, _glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, PLASTER, '#efe2c8');
    // 黑木柱、橫樑、下半截的木板牆；比窗景低一公分，才不會從窗裡透出來
    s.box(width, 0.7, 0.04, '#7a5236', { at: [width / 2, 0, 0.02] }, 0.01).as('board').box(width, 0.12, 0.08, TIMBER, { at: [width / 2, 2.25, 0.03] }, 0.01);
    along(0, width, 1.6, (x) => s.box(0.14, WALL, 0.08, TIMBER, { at: [x - 0.8, 0, 0.03] }, 0.01));
    for (const [z0, z1] of sideRuns(layout)) {
      s.box(0.04, 0.7, z1 - z0, '#7a5236', { at: [0.02, 0, (z0 + z1) / 2] }, 0.01).as('board').box(0.08, 0.12, z1 - z0, TIMBER, { at: [0.04, 2.25, (z0 + z1) / 2] }, 0.01);
      along(z0, z1, 1.6, (z) => s.box(0.08, WALL, 0.14, TIMBER, { at: [0.04, 0, z] }, 0.01));
    }
    // 瓦片屋簷
    eave(s, -0.3, width + 0.3, WALL, -0.05);
    s.box(0.7, 0.08, depth + 0.3, TIMBER, { at: [-0.05, WALL - 0.08, depth / 2] }, 0.02);
    along(-0.1, depth + 0.1, 0.2, (z) => s.tube(0.1, 0.1, 0.72, TILE, { at: [-0.41, WALL + 0.02, z], rot: [0, 0, -(Math.PI / 2 - 0.25)] }, 8));
    // 門口的藍色布簾和兩旁的竹子
    for (let i = 0; i < 3; i++) s.stir({ act: 'hang', at: [0.16, 2.3, DOOR_FROM + 0.05 + i * 0.48], axis: [0.07, 0, 0.02], rate: 1.3 }, () => s.box(0.03, 0.62, 0.46, INDIGO, { at: [0.16, 1.68, DOOR_FROM + 0.27 + i * 0.48] }, 0.01).box(0.035, 0.1, 0.1, WHITE, { at: [0.16, 1.95, DOOR_FROM + 0.27 + i * 0.48] }, 0.03));
    s.tube(0.025, 0.025, 1.55, TIMBER, { at: [0.16, 2.3, DOOR_FROM - 0.03], rot: [Math.PI / 2, 0, 0] }, 6);
    for (const z of [DOOR_FROM - 0.2, DOOR_TO + 0.2]) {
      s.tube(0.04, 0.04, 2.4, '#7fb24e', { at: [0.25, 0, z] }, 8);
      for (let k = 0; k < 3; k++) s.ball(0.03, 0.14, 0.012, LEAF[k]!, { at: [0.25, 2.3 - k * 0.15, z + 0.06], rot: [0.4, 0, (k - 1) * 0.9] }, 8);
    }
    // 門口的踏腳石
    for (const [x, z, r] of [[0.35, -0.3, 0.24], [0.7, 0.15, 0.28], [1.05, -0.2, 0.22]] as const) s.tube(r, r * 1.05, 0.05, STONE, { at: [x, 0, DOOR.y + z] }, 7);
    // 左牆掛的書法卷軸和小花瓶
    s.box(0.03, 1.0, 0.5, '#f8f2e4', { at: [0.06, 1.2, NOOK] }, 0.005).box(0.04, 0.04, 0.58, TIMBER, { at: [0.07, 2.2, NOOK] }, 0.01).box(0.04, 0.04, 0.58, TIMBER, { at: [0.07, 1.18, NOOK] }, 0.01);
    for (let k = 0; k < 4; k++) s.box(0.035, 0.12 - k * 0.02, 0.06, '#2e2622', { at: [0.075, 1.85 - k * 0.17, NOOK + (k % 2) * 0.05] }, 0.01);
    s.ball(0.05, 0.05, 0.035, RED, { at: [0.08, 1.4, NOOK + 0.15] }, 10);
  },

  frame(s, _glow, x) {
    s.put(windowFrame('bell', TIMBER, 0.12, 0.09), { at: [x, 1.2, 0.06] });
    // 窗裡面的直格子和窗台上的小盆栽
    for (const dx of [-0.36, 0, 0.36]) s.box(0.03, 1.3, 0.03, TIMBER, { at: [x + dx, 1.3, 0.1] }, 0);
    s.box(1.8, 0.06, 0.3, WOOD, { at: [x, 1.18, 0.18] }, 0.02);
    s.box(0.24, 0.08, 0.12, '#2e2622', { at: [x + 0.5, 1.24, 0.2] }, 0.02).ball(0.12, 0.06, 0.08, LEAF[0]!, { at: [x + 0.5, 1.36, 0.2] }, 9);
  },

  backdrop(s, _glow, { left, right }) {
    // 竹簾牆：一根根直立的竹子，上面有小屋簷
    along(left - 0.05, right + 0.05, 0.11, (x, i) => {
      s.tube(0.05, 0.05, 2.5, i % 3 === 1 ? '#a8c26a' : '#c6d58a', { at: [x, 0, 0.1] }, 8);
      for (const y of [0.5, 1.1, 1.75, 2.35]) s.tube(0.056, 0.056, 0.02, '#8aa652', { at: [x, y + (i % 2) * 0.08, 0.1] }, 8);
    });
    for (const y of [0.9, 2.0]) s.box(right - left + 0.2, 0.05, 0.06, TIMBER, { at: [(left + right) / 2, y, 0.18] }, 0.01);
    eave(s, left - 0.2, right + 0.2, 2.55, 0.25);
    boardFrame(s, TIMBER, 0.02);
    cups(s, WOOD, [WHITE, '#9cc25e', INDIGO, RED, '#2e2622']);
  },

  drinkBar(s, _glow, station) {
    // 木格子吧台：一根根細木條，上面一條粗橫木
    const { left, right } = station;
    counterBody(s, station, '#7a5236', TIMBER, '#d9b07a');
    along(left, right, 0.09, (x) => s.box(0.045, 0.72, 0.05, TIMBER, { at: [x, 0.08, FRONT + 0.02] }, 0.005));
    s.box(right - left, 0.08, 0.08, TIMBER, { at: [(left + right) / 2, 0.82, FRONT + 0.03] }, 0.01).box(right - left, 0.06, 0.08, TIMBER, { at: [(left + right) / 2, 0.06, FRONT + 0.03] }, 0.01);
  },

  dessertBar(s, _glow, station) {
    // 海鼠壁：深灰方磚，白色的斜格子
    const { left, right } = station;
    counterBody(s, station, '#5a6270', TIMBER, '#e8d6b4');
    s.box(right - left - 0.1, 0.68, 0.03, '#4a5160', { at: [(left + right) / 2, 0.12, FRONT + 0.01] }, 0.01);
    along(left + 0.1, right - 0.1, 0.34, (x) => {
      for (const y of [0.29, 0.63]) s.box(0.3, 0.035, 0.05, WHITE, { at: [x, y - 0.02, FRONT + 0.02], rot: [0, 0, Math.PI / 4] }, 0.01).box(0.3, 0.035, 0.05, WHITE, { at: [x, y - 0.02, FRONT + 0.02], rot: [0, 0, -Math.PI / 4] }, 0.01);
    });
    s.box(right - left + 0.1, 0.06, 0.1, WHITE, { at: [(left + right) / 2, COUNTER_HEIGHT - 0.16, FRONT + 0.02] }, 0.02);
  },

  lamp(s, glow) {
    // 方形紙燈，木架從牆上伸出來
    s.box(0.06, 0.06, 0.4, TIMBER, { at: [0, 2.1, 0.2] }, 0.01).box(0.04, 0.12, 0.04, TIMBER, { at: [0, 1.98, 0.38] }, 0);
    glow.box(0.2, 0.28, 0.2, WHITE, { at: [0, 1.66, 0.38] }, 0.01);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) s.box(0.025, 0.32, 0.025, TIMBER, { at: [dx * 0.105, 1.64, 0.38 + dz * 0.105] }, 0);
    s.box(0.26, 0.03, 0.26, TIMBER, { at: [0, 1.96, 0.38] }, 0.01).box(0.26, 0.03, 0.26, TIMBER, { at: [0, 1.63, 0.38] }, 0.01);
  },

  corner(s, _glow, ember) {
    // 小庭院：池塘、紅色拱橋、石燈籠、竹籬笆和紅葉
    const [x, z] = [0.85, 0.95];
    disc(s, 0.8, 0.85, STONE, x, z, 0.04);
    disc(s, 0.68, 0.74, '#5bb7d6', x, z, 0.05);
    ring(12, (a, i) => s.ball(0.1, 0.05, 0.09, i % 2 ? '#9e998e' : '#c4bfb4', { at: [x + Math.cos(a) * 0.75, 0.04, z + Math.sin(a) * 0.8] }, 8));
    // 拱橋
    const bridge = new Shape().ring(0.5, 0.06, RED, {}, Math.PI);
    for (const dz of [-0.2, 0.2]) s.put(bridge, { at: [x, 0.02, z + dz], rot: [0, 0, 0] });
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI;
      s.box(0.1, 0.03, 0.46, WOOD, { at: [x + Math.cos(a) * 0.5, 0.02 + Math.sin(a) * 0.5, z], rot: [0, 0, a - Math.PI / 2] }, 0.01);
    }
    // 石燈籠，火是暖紅色
    const [lx, lz] = [1.45, 0.35];
    s.tube(0.16, 0.18, 0.08, STONE, { at: [lx, 0, lz] }, 6).tube(0.05, 0.06, 0.5, '#c4bfb4', { at: [lx, 0.08, lz] }, 8).tube(0.16, 0.12, 0.07, STONE, { at: [lx, 0.58, lz] }, 6);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) s.box(0.04, 0.2, 0.04, STONE, { at: [lx + dx * 0.08, 0.65, lz + dz * 0.08] }, 0);
    ember.ball(0.06, 0.08, 0.06, WHITE, { at: [lx, 0.75, lz] }, 8);
    s.tube(0.04, 0.26, 0.14, '#9e998e', { at: [lx, 0.85, lz] }, 6).ball(0.04, 0.05, 0.04, STONE, { at: [lx, 1.0, lz] }, 8);
    // 竹籬笆
    along(0.15, 1.75, 0.12, (fx) => s.tube(0.03, 0.03, 0.9, '#c6d58a', { at: [fx, 0, 0.12] }, 7));
    for (const y of [0.3, 0.7]) s.tube(0.025, 0.025, 1.7, '#8aa652', { at: [0.1, y, 0.18], rot: [0, 0, -Math.PI / 2] }, 6);
    along(0.12, 1.9, 0.12, (fz) => s.tube(0.03, 0.03, 0.9, '#c6d58a', { at: [0.12, 0, fz] }, 7));
    // 小楓樹
    s.tube(0.04, 0.07, 1.2, '#6b4530', { at: [0.35, 0, 1.75] }, 8);
    for (const [dx, dy, dz, r, c] of [[0, 1.4, 0, 0.36, '#e8402e'], [-0.2, 1.2, 0.1, 0.26, '#ff6a3a'], [0.2, 1.22, -0.06, 0.26, '#f0902e']] as const) s.ball(r, r * 0.75, r, c, { at: [0.35 + dx, dy, 1.75 + dz] }, 12);
    for (const [fx, fz, a] of [[0.7, 1.6, 0.4], [1.2, 1.7, 1.3], [0.9, 0.3, 2.1]] as const) s.put(star(0.06, 0.01, '#ff6a3a'), { at: [fx, 0.06, fz], rot: [-Math.PI / 2, 0, a] });
  },

  extras(s, glow, { width, depth, stations, trash }) {
    // 吧台上方掛一排紅白燈籠
    const [from, to] = [stations.dessert.left + 0.3, stations.dessert.right + 0.9];
    s.tube(0.01, 0.01, to - from, TIMBER, { at: [from, 2.62, 0.4], rot: [0, 0, -Math.PI / 2] }, 4);
    along(from, to, 0.6, (x, i) => lantern(s, glow, x, 2.4, 0.4, i % 2 ? WHITE : RED));
    // 木桶垃圾桶
    s.tube(0.27, 0.24, 0.55, WOOD, { at: [trash.x, 0, trash.y] }, 14);
    for (const y of [0.1, 0.44]) s.ring(0.26, 0.018, TIMBER, { at: [trash.x, y, trash.y], rot: [Math.PI / 2, 0, 0] });
    s.tube(0.28, 0.28, 0.04, TIMBER, { at: [trash.x, 0.55, trash.y] }, 14);
    // 屋簷上的木招牌，中間一個紅色大圓
    s.box(1.5, 0.5, 0.08, WOOD, { at: [width * 0.72, WALL + 0.25, 0.1] }, 0.03).box(1.6, 0.06, 0.12, TIMBER, { at: [width * 0.72, WALL + 0.74, 0.1] }, 0.02);
    s.tube(0.17, 0.17, 0.03, RED, { at: [width * 0.72, WALL + 0.5, 0.15], rot: [Math.PI / 2, 0, 0] }, 20);
    s.tube(0.07, 0.05, 0.08, WHITE, { at: [width * 0.72, WALL + 0.45, 0.18] }, 12).ring(0.04, 0.01, WHITE, { at: [width * 0.72 + 0.08, WALL + 0.5, 0.18] }, Math.PI);
    for (const side of [-0.5, 0.5]) s.tube(0.03, 0.03, 0.4, TIMBER, { at: [width * 0.72 + side, WALL, 0.08] }, 6);
    // 前緣：矮竹籬，一段一段的弧形
    along(0, width, 0.5, (x, i) => {
      s.tube(0.025, 0.025, 0.36, '#c6d58a', { at: [x, 0, depth + 0.12] }, 6);
      s.put(new Shape().ring(0.25, 0.018, '#8aa652', {}, Math.PI), { at: [x + 0.25, 0.08, depth + 0.12] });
      if (i % 3 === 1) s.ball(0.14, 0.08, 0.1, LEAF[i % 3]!, { at: [x + 0.25, 0.04, depth + 0.26] }, 9);
      if (i % 4 === 2) s.tube(0.09, 0.1, 0.04, STONE, { at: [x, 0, depth + 0.3] }, 7);
    });
    s.ball(0.04, 0.04, 0.04, GOLD, { at: [width * 0.72, WALL + 0.66, 0.16] }, 8);
  },
};
