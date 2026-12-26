// 裝潢：草莓甜點屋。餅乾牆、奶油霜屋頂、愛心窗、蛋糕吧台和薑餅屋烤爐。
import { COUNTER_Y, COUNTER_HEIGHT, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, FRONT, along, boardFrame, coin, counterBody, cups, shell, sideRuns, type Decor } from './decor.ts';
import { WHITE, heart, ring } from './parts.ts';
import { Shape, type Vec } from './shape.ts';

const CREAM = '#fff8ee';
const PINK = '#ff9dbb';
const RED = '#ff4767';
const COOKIE = '#eeb26a';
const COOKIE_DARK = '#c9834a';
const CHOCO = '#7a4630';
const LEAF = '#46b85c';
const CANDY = ['#ff5f7e', '#ffd23f', '#5ccfc0', '#9a7bff', '#ff9a4d'];

/** 草莓，底部尖端朝下 */
export function berry(size: number): Shape {
  const s = new Shape().ball(size, size * 1.1, size, RED, {}, size > 0.15 ? 14 : 9);
  ring(7, (a, i) => s.ball(size * 0.09, size * 0.12, size * 0.06, '#ffe08a', { at: [Math.sin(a) * size * 0.92, (i % 2 ? 0.2 : -0.25) * size, Math.cos(a) * size * 0.92], rot: [0, a, 0] }, 6));
  ring(5, (a) => s.ball(size * 0.42, size * 0.1, size * 0.18, LEAF, { at: [Math.cos(a) * size * 0.4, size * 1.02, Math.sin(a) * size * 0.4], rot: [0, -a, -0.25] }, 8));
  return s;
}

/** 沿著一條線往下滴的奶油；rot 是 π/2 時貼在左牆 */
function drips(s: Shape, length: number, at: Vec, turn: number, color: string, size = 0.2): void {
  const strip = new Shape().box(length, size * 0.9, 0.11, color, { at: [length / 2, -size * 0.35, 0] }, 0.04);
  // 長短不一、底部圓圓的奶油滴，中間用小弧相連
  along(0, length, size * 1.15, (x, i) => {
    const drop = size * (0.35 + ((i * 7) % 5) * 0.24);
    strip.tube(size * 0.46, size * 0.4, drop, color, { at: [x, -size * 0.3 - drop, 0], scale: [1, 1, 0.3 / (size + 0.12)] }, 8).ball(size * 0.42, size * 0.42, 0.07, color, { at: [x, -size * 0.3 - drop, 0] }, 9);
  });
  s.put(strip, { at, rot: [0, turn, 0] });
}

/** 拐杖糖柱子 */
function cane(s: Shape, x: number, z: number, height: number, r: number): void {
  const step = 0.17;
  for (let i = 0; i * step < height; i++) s.tube(r, r, Math.min(step, height - i * step), i % 2 ? WHITE : RED, { at: [x, i * step, z] }, 12);
}

const lollipop = (s: Shape, x: number, z: number, h: number, r: number, color: string) => {
  s.tube(0.03, 0.035, h, WHITE, { at: [x, 0, z] }, 8);
  for (const [k, c] of [[1, color], [0.74, WHITE], [0.5, color], [0.24, WHITE]] as const) coin(s, r * k, 0.08 + (1 - k) * 0.04, c, [x, h + r * 0.8, z - 0.04 - (1 - k) * 0.02], 24);
};

export const SWEETS_DECOR: Decor = {
  window: 'heart',

  ground: { gloss: 0.7, bump: 0.9 },

  floor(ctx, width, depth) {
    // 斜放的格紋，交角有小愛心
    ctx.fillStyle = '#fff3df';
    ctx.fillRect(0, 0, width, depth);
    const size = 1;
    for (let j = -1; j * size * 0.5 < depth + size; j++) {
      for (let i = -1; i * size < width + size; i++) {
        const [x, y] = [i * size + (j % 2 ? size / 2 : 0), j * size * 0.5];
        ctx.fillStyle = j % 2 ? '#ffc4d3' : '#ffdbe4';
        ctx.beginPath();
        ctx.moveTo(x, y - size * 0.47);
        ctx.lineTo(x + size * 0.47, y);
        ctx.lineTo(x, y + size * 0.47);
        ctx.lineTo(x - size * 0.47, y);
        if (j % 2 === 0) ctx.fill();
        else {
          const k = size * 0.11;
          ctx.fillStyle = '#ff8fab';
          ctx.beginPath();
          ctx.moveTo(x, y + k);
          ctx.bezierCurveTo(x - k * 2.2, y - k * 0.4, x - k, y - k * 1.8, x, y - k * 0.6);
          ctx.bezierCurveTo(x + k, y - k * 1.8, x + k * 2.2, y - k * 0.4, x, y + k);
          ctx.fill();
        }
      }
    }
  },

  walls(s, _glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, '#ffe6ea', '#ffd6df');
    // 威化餅直條
    along(0, width, 0.9, (x) => s.box(0.34, 2.1, 0.05, CREAM, { at: [x, 0.9, 0.02] }, 0.02).as('waffle'));
    // 牆腳一片片餅乾
    s.box(width, 0.9, 0.06, COOKIE_DARK, { at: [width / 2, 0, 0.03] }, 0.02);
    along(0, width, 0.66, (x) => {
      s.box(0.56, 0.68, 0.07, COOKIE, { at: [x, 0.08, 0.07] }, 0.05).as('stone');
      for (const dx of [-0.15, 0.15]) for (const y of [0.26, 0.56]) s.ball(0.03, 0.03, 0.02, CHOCO, { at: [x + dx, y, 0.11] }, 7);
    });
    drips(s, width, [0, 0.9, 0.1], 0, CREAM, 0.17);
    for (const [z0, z1] of sideRuns(layout)) {
      s.box(0.06, 0.9, z1 - z0, COOKIE_DARK, { at: [0.03, 0, (z0 + z1) / 2] }, 0.02);
      along(z0, z1, 0.66, (z) => s.box(0.07, 0.68, 0.54, COOKIE, { at: [0.07, 0.08, z] }, 0.05).as('stone'));
      drips(s, z1 - z0, [0.1, 0.9, z1], Math.PI / 2, CREAM, 0.17);
    }
    // 牆頂的奶油霜和草莓
    s.box(width + 0.5, 0.2, 0.46, CREAM, { at: [width / 2, WALL, -0.1] }, 0.09).box(0.46, 0.2, depth + 0.3, CREAM, { at: [-0.1, WALL, depth / 2] }, 0.09);
    drips(s, width, [0, WALL, 0.07], 0, CREAM, 0.24);
    drips(s, depth, [0.07, WALL, depth], Math.PI / 2, CREAM, 0.24);
    along(0, width, 1.75, (x, i) => (i % 2 ? s.ball(0.22, 0.17, 0.22, PINK, { at: [x, WALL + 0.26, -0.1] }, 12).ball(0.12, 0.1, 0.12, WHITE, { at: [x, WALL + 0.42, -0.1] }, 10) : s.put(berry(0.2), { at: [x, WALL + 0.38, -0.1] })));
    along(0.6, depth, 1.75, (z, i) => (i % 2 ? s.put(berry(0.2), { at: [-0.1, WALL + 0.38, z] }) : s.ball(0.22, 0.17, 0.22, PINK, { at: [-0.1, WALL + 0.26, z] }, 12).ball(0.12, 0.1, 0.12, WHITE, { at: [-0.1, WALL + 0.42, z] }, 10)));
    // 拐杖糖門框，上面一顆愛心
    for (const z of [DOOR_FROM, DOOR_TO]) cane(s, 0.02, z, 2.4, 0.12);
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI;
      s.ball(0.13, 0.13, 0.13, i % 2 ? WHITE : RED, { at: [0.02, 2.36 + Math.sin(a) * 0.3, DOOR.y + Math.cos(a) * 0.75] }, 10);
    }
    s.put(heart(0.42, 0.1, RED), { at: [0.12, 2.5, DOOR.y], rot: [0, Math.PI / 2, 0] });
    s.put(heart(1.15, 0.02, PINK), { at: [0.95, 0.02, DOOR.y + 0.05], rot: [-Math.PI / 2, 0, Math.PI / 2] }).put(heart(0.8, 0.02, '#ffd0dc'), { at: [0.86, 0.03, DOOR.y + 0.05], rot: [-Math.PI / 2, 0, Math.PI / 2] });
    // 左牆的棒棒糖架
    s.box(0.2, 0.16, 1.3, CHOCO, { at: [0.2, 1.3, NOOK] }, 0.04);
    for (let i = 0; i < 4; i++) {
      const [z, y] = [NOOK - 0.47 + i * 0.31, 1.95 + (i % 2) * 0.22];
      s.tube(0.018, 0.018, y - 1.4, WHITE, { at: [0.2, 1.42, z] }, 6);
      for (const [k, c] of [[0.17, CANDY[i]!], [0.11, WHITE], [0.06, CANDY[i]!]] as const) s.tube(k, k, 0.06 + (0.17 - k) * 0.3, c, { at: [0.17, y, z], rot: [0, 0, -Math.PI / 2] }, 20);
    }
  },

  frame(s, _glow, x) {
    s.put(heart(1.86, 0.06, WHITE, 0.04), { at: [x, 1.02, 0.02] }).put(heart(1.7, 0.05, PINK, 0.03), { at: [x, 1.1, 0.07] });
    s.box(1.2, 0.1, 0.24, COOKIE, { at: [x, 0.98, 0.14] }, 0.03);
    for (let i = 0; i < 5; i++) s.ball(0.1, 0.08, 0.09, i % 2 ? PINK : CREAM, { at: [x - 0.44 + i * 0.22, 1.12, 0.17] }, 10);
  },

  backdrop(s, _glow, { left, right }) {
    // 一整塊切開的草莓蛋糕
    const [w, x] = [right - left + 0.1, (left + right) / 2];
    for (const [y, h, color] of [[0, 0.95, '#ffd98f'], [0.95, 0.16, CREAM], [1.11, 0.14, RED], [1.25, 0.16, CREAM], [1.41, 0.75, '#ffd98f'], [2.16, 0.14, RED], [2.3, 0.4, CREAM]] as const) s.box(w, h, 0.12, color, { at: [x, y, 0.06] }, 0.02);
    for (let i = 0; i < 26; i++) s.ball(0.035, 0.025, 0.02, '#eebd6a', { at: [left + 0.2 + ((i * 1.37) % (w - 0.4)), i % 2 ? 1.5 + ((i * 0.31) % 0.6) : 0.2 + ((i * 0.23) % 0.65), 0.125] }, 6);
    drips(s, w, [left - 0.05, 2.74, 0.14], 0, WHITE, 0.17);
    along(left, right, 0.72, (at, i) => (i % 2 ? s.ball(0.2, 0.15, 0.13, WHITE, { at: [at, 2.82, 0.12] }, 12) : s.put(berry(0.17), { at: [at, 2.9, 0.12] })));
    boardFrame(s, CHOCO, 0.07);
    cups(s, CREAM, [PINK, WHITE, '#5ccfc0', '#ffd23f', RED]);
  },

  drinkBar(s, _glow, station) {
    // 海綿蛋糕、奶油、草莓一層層疊起來，檯面的奶油往下滴
    const { left, right } = station;
    counterBody(s, station, '#ffd98f', COOKIE_DARK, WHITE);
    const [w, x] = [right - left + 0.03, (left + right) / 2];
    for (const [y, h, color] of [[0.24, 0.09, CREAM], [0.33, 0.1, RED], [0.43, 0.09, CREAM]] as const) s.box(w, h, 0.9, color, { at: [x, y, FRONT - 0.43] }, 0.03);
    along(left, right, 0.5, (at) => s.put(berry(0.075), { at: [at, 0.38, FRONT + 0.03] }));
    drips(s, right - left, [left, COUNTER_HEIGHT - 0.12, FRONT + 0.03], 0, WHITE, 0.17);
    along(left, right, 0.34, (at, i) => s.ball(0.03, 0.02, 0.03, CANDY[i % 5]!, { at: [at, COUNTER_HEIGHT, FRONT + 0.04] }, 6));
  },

  dessertBar(s, _glow, station) {
    // 一排立起來的馬卡龍
    const { left, right } = station;
    counterBody(s, station, '#ffc9d8', CHOCO, CREAM);
    along(left, right, 0.58, (at, i) => {
      const color = ['#ff8fab', '#8fdccb', '#ffd977', '#b9a3ff'][i % 4]!;
      coin(s, 0.27, 0.08, color, [at, 0.43, FRONT - 0.04], 24);
      coin(s, 0.24, 0.1, color, [at, 0.43, FRONT - 0.03], 24);
      ring(10, (a) => s.ball(0.04, 0.04, 0.03, CREAM, { at: [at + Math.cos(a) * 0.265, 0.43 + Math.sin(a) * 0.265, FRONT] }, 7));
      s.put(heart(0.17, 0.03, WHITE, 0.01), { at: [at, 0.35, FRONT + 0.08] });
    });
    drips(s, right - left, [left, COUNTER_HEIGHT - 0.1, FRONT + 0.03], 0, CHOCO, 0.13);
  },

  lamp(s, glow) {
    // 霜淇淋壁燈
    s.box(0.16, 0.16, 0.06, CHOCO, { at: [0, 1.6, 0.03] }, 0.03).tube(0.13, 0.015, 0.34, COOKIE, { at: [0, 1.6, 0.22] }, 12);
    for (const y of [1.7, 1.8, 1.9]) s.ring(0.05 + (y - 1.66) * 0.3, 0.012, COOKIE_DARK, { at: [0, y, 0.22], rot: [Math.PI / 2, 0, 0] });
    glow.ball(0.16, 0.12, 0.16, WHITE, { at: [0, 2, 0.22] }, 14).ball(0.11, 0.1, 0.11, WHITE, { at: [0, 2.12, 0.22] }, 12);
    s.ball(0.045, 0.045, 0.045, RED, { at: [0, 2.24, 0.22] }, 10);
  },

  corner(s, glow, ember) {
    // 薑餅屋烤爐
    const house = new Shape().box(1.36, 1.15, 1.3, COOKIE_DARK, {}, 0.04);
    const lights = new Shape();
    for (const side of [-1, 1]) {
      house.box(1.12, 0.12, 1.56, COOKIE, { at: [side * 0.4, 1.36, 0], rot: [0, 0, side * -0.82] }, 0.04).box(1.08, 0.08, 1.6, WHITE, { at: [side * 0.42, 1.47, 0], rot: [0, 0, side * -0.82] }, 0.03);
      cane(house, side * 0.7, 0.68, 1.1, 0.07);
      for (let i = 0; i < 3; i++) for (const z of [-0.45, 0.05, 0.55]) house.ball(0.08, 0.05, 0.08, CANDY[(i * 2 + (z > 0 ? 1 : 0) + (side > 0 ? 2 : 0)) % 5]!, { at: [side * (0.2 + i * 0.24), 1.86 - i * 0.255, z] }, 9);
      lights.put(heart(0.3, 0.04, WHITE, 0.01), { at: [side * 0.45, 0.62, 0.66] });
      house.put(heart(0.38, 0.03, WHITE, 0.01), { at: [side * 0.45, 0.585, 0.645] });
    }
    for (let i = 0; i < 6; i++) house.box(1.28 - i * 0.22, 0.14, 1.28, COOKIE_DARK, { at: [0, 1.12 + i * 0.115, 0] }, 0.02);
    drips(house, 1.1, [-0.55, 1.16, 0.68], 0, WHITE, 0.12);
    house.box(0.46, 0.58, 0.08, CHOCO, { at: [0, 0.1, 0.64] }, 0.04).tube(0.23, 0.23, 0.08, CHOCO, { at: [0, 0.66, 0.6], rot: [Math.PI / 2, 0, 0] }, 20);
    house.box(0.28, 0.75, 0.28, PINK, { at: [0.38, 1.55, -0.3] }, 0.04).ball(0.2, 0.1, 0.2, WHITE, { at: [0.38, 2.32, -0.3] }, 12).put(berry(0.13), { at: [0.38, 2.5, -0.3] });
    house.put(heart(0.3, 0.06, RED), { at: [0, 1.28, 0.68] }).box(1.5, 0.07, 1.6, CREAM, {}, 0.03);
    s.put(house, { at: [0.82, 0, 0.85] });
    glow.put(lights, { at: [0.82, 0, 0.85] });
    ember.ball(0.15, 0.22, 0.04, WHITE, { at: [0.82, 0.42, 1.54] }, 12);
  },

  extras(s, glow, { width, depth, stations, trash }) {
    // 棒棒糖樹
    for (const [x, k, c, z] of [[width - 0.5, 1, RED, 0.5], [stations.drink.right + 0.3, 0.72, '#5ccfc0', COUNTER_Y]] as const) {
      s.tube(0.26 * k, 0.2 * k, 0.34, CHOCO, { at: [x, 0, z] }, 16).ball(0.25 * k, 0.08, 0.25 * k, WHITE, { at: [x, 0.34, z] }, 14);
      lollipop(s, x, z, 1 * k + 0.15, 0.36 * k, c);
      lollipop(s, x + 0.2 * k, z + 0.1, 0.62 * k + 0.1, 0.2 * k, '#ffd23f');
    }
    // 杯子蛋糕垃圾桶
    s.tube(0.28, 0.2, 0.5, '#5ccfc0', { at: [trash.x, 0, trash.y] }, 20);
    ring(12, (a) => s.box(0.03, 0.5, 0.03, WHITE, { at: [trash.x + Math.cos(a) * 0.235, 0, trash.y + Math.sin(a) * 0.235], rot: [Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16] }, 0));
    for (const [r, y] of [[0.3, 0.55], [0.23, 0.68], [0.14, 0.8]] as const) s.ball(r, 0.1, r, PINK, { at: [trash.x, y, trash.y] }, 16);
    s.ball(0.06, 0.06, 0.06, RED, { at: [trash.x, 0.92, trash.y] }, 10);
    // 一串糖果
    const [from, to] = [stations.dessert.left + 0.3, stations.dessert.right + 0.9];
    along(from, to, 0.45, (x, i) => {
      const y = 2.78 - Math.sin(((x - from) / (to - from)) * Math.PI) * 0.16;
      s.ball(0.09, 0.09, 0.07, CANDY[i % 5]!, { at: [x, y, 0.34] }, 10);
      for (const side of [-1, 1]) s.tube(0.07, 0.01, 0.09, CANDY[i % 5]!, { at: [x + side * 0.07, y, 0.34], rot: [0, 0, side * -Math.PI / 2], scale: [1, 1, 0.5] }, 8);
    });
    // 招牌：大草莓蛋糕
    const cake = new Shape().tube(0.62, 0.62, 0.22, '#ffd98f', {}, 28).tube(0.63, 0.63, 0.1, RED, { at: [0, 0.2, 0] }, 28).tube(0.62, 0.62, 0.22, '#ffd98f', { at: [0, 0.3, 0] }, 28).tube(0.66, 0.66, 0.14, WHITE, { at: [0, 0.5, 0] }, 28);
    ring(12, (a, i) => cake.ball(0.11, 0.1 + (i % 3) * 0.05, 0.07, WHITE, { at: [Math.cos(a) * 0.63, 0.5, Math.sin(a) * 0.63], rot: [0, -a + Math.PI / 2, 0] }, 9));
    cake.put(berry(0.34), { at: [0, 0.94, 0] });
    s.put(cake, { at: [width * 0.74, WALL + 0.12, -0.1] });
    ring(6, (a) => glow.ball(0.05, 0.1, 0.05, WHITE, { at: [width * 0.74 + Math.cos(a + 0.5) * 0.5, WALL + 0.86, -0.1 + Math.sin(a + 0.5) * 0.5] }, 8));
    frontEdge(s, width, depth);
  },
};

/** 店面前緣：奶油擠花和草莓 */
function frontEdge(s: Shape, width: number, depth: number): void {
  s.box(width + 0.3, 0.1, 0.24, COOKIE, { at: [width / 2, -0.04, depth + 0.1] }, 0.03);
  along(0, width, 0.42, (x, i) => (i % 4 === 2 ? s.put(berry(0.1), { at: [x, 0.16, depth + 0.1] }) : s.ball(0.17, 0.11, 0.13, i % 2 ? PINK : CREAM, { at: [x, 0.08, depth + 0.1] }, 10)));
}
