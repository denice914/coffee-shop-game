// 裝潢：海邊小屋（海邊原本的樣子）。橫條木板牆、條紋遮陽窗、浪花造型牆、衝浪板吧台。
import * as THREE from 'three';
import { COUNTER_Y, COUNTER_HEIGHT, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, FRONT, along, boardFrame, coin, counterBody, cups, noise, shell, sideRuns, type Decor } from './decor.ts';
import { GOLD, WHITE, ring, star } from './parts.ts';
import { Shape } from './shape.ts';
import { woodGrain } from './ground.ts';

const BLUE = '#2f8fd0';
const NAVY = '#2f5f9f';
const AQUA = '#7fdcec';
const SAND = '#f3dcae';
const ROPE = '#dcb878';
const CORAL = '#ff7d6b';
const YELLOW = '#ffd23f';
const WOOD = '#c99862';
const BRIGHT = ['#ff6b6b', '#ffd23f', '#2bb7c9', '#ffffff'];

/** 彩色海灘球 */
export function beachBall(s: Shape, x: number, y: number, z: number, r: number): void {
  for (let i = 0; i < 6; i++) s.add(new THREE.SphereGeometry(r, 5, 10, (i / 6) * Math.PI * 2, Math.PI / 3), BRIGHT[i % 4]!, { at: [x, y, z], rot: [0.5, 0, 0.4] });
}

/** 救生圈，正面朝 +z */
function lifeRing(r: number): Shape {
  const s = new Shape();
  for (let i = 0; i < 8; i++) s.ring(r, r * 0.3, i % 2 ? WHITE : '#ff5c5c', { rot: [0, 0, (i / 8) * Math.PI * 2] }, Math.PI / 4);
  return s;
}

export const SEASIDE_DECOR: Decor = {
  window: 'square',

  ground: { gloss: 0.3, bump: 1.5, tile: [99, 0.36] },

  floor(ctx, width, depth) {
    // 長條木棧板，接縫錯開
    const colors = ['#f7e7c4', '#efdab0', '#fbeed2', '#bfe6ee'];
    const w = 0.36;
    for (let row = 0; row * w < depth; row++) {
      const shift = noise(row) * 2.6;
      for (let x = -shift, i = 0; x < width; x += 2.6, i++) {
        ctx.fillStyle = colors[row % 5 === 2 ? 3 : Math.floor(noise(row * 7 + i) * 3)]!;
        ctx.fillRect(x, row * w, 2.6, w);
        woodGrain(ctx, x, row * w, 2.6, w, row * 13 + i, 'rgba(150, 105, 55, .22)');
        ctx.fillStyle = 'rgba(140, 100, 60, .35)';
        ctx.fillRect(x, row * w, 0.02, w);
        ctx.fillRect(x, (row + 1) * w - 0.02, 2.6, 0.02);
        for (const dx of [0.1, 2.5]) ctx.fillRect(x + dx, row * w + w / 2 - 0.02, 0.04, 0.04);
      }
    }
  },

  walls(s, _glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, '#fff3d6', '#a9e6f3');
    // 橫條木板，一片壓一片
    for (let i = 0; i < 7; i++) {
      const y = 0.95 + i * 0.29;
      s.box(width, 0.28, 0.06, i % 2 ? '#fffaf0' : '#fdeecb', { at: [width / 2, y, 0.01], rot: [0.12, 0, 0] }, 0.015).as('grain');
      for (const [z0, z1] of sideRuns(layout)) s.box(0.06, 0.28, z1 - z0, i % 2 ? '#c3eef7' : '#a9e6f3', { at: [0.01, y, (z0 + z1) / 2], rot: [0, 0, -0.12] }, 0.015).as('grain');
    }
    // 牆腳：尖頭小柵欄
    s.box(width, 0.9, 0.05, '#d5f1f7', { at: [width / 2, 0, 0.02] }, 0.01);
    const picket = (at: number, side: boolean) => {
      s.box(side ? 0.05 : 0.24, 0.72, side ? 0.24 : 0.05, WHITE, { at: side ? [0.08, 0, at] : [at, 0, 0.08] }, 0.015);
      s.tube(0.002, 0.17, 0.14, WHITE, { at: side ? [0.08, 0.72, at] : [at, 0.72, 0.08], rot: [0, side ? 0 : Math.PI / 2, 0], scale: [0.2, 1, 1] }, 4);
    };
    along(0, width, 0.32, (x) => picket(x, false));
    s.box(width, 0.07, 0.04, AQUA, { at: [width / 2, 0.5, 0.12] }, 0.01);
    for (const [z0, z1] of sideRuns(layout)) {
      along(z0, z1, 0.32, (z) => picket(z, true));
      s.box(0.04, 0.07, z1 - z0, AQUA, { at: [0.12, 0.5, (z0 + z1) / 2] }, 0.01);
    }
    // 牆頂：纜繩木樁
    s.box(width + 0.5, 0.12, 0.4, NAVY, { at: [width / 2, WALL, -0.1] }, 0.03).box(0.4, 0.12, depth + 0.3, NAVY, { at: [-0.1, WALL, depth / 2] }, 0.03);
    along(-0.2, width + 0.2, 1.8, (x, i) => {
      s.tube(0.1, 0.11, 0.36, WHITE, { at: [x, WALL + 0.1, -0.1] }, 12).tube(0.12, 0.12, 0.07, i % 2 ? CORAL : BLUE, { at: [x, WALL + 0.28, -0.1] }, 12);
    });
    for (let i = 0; i < width * 4; i++) {
      const t = ((i / 4) % 1.8) / 1.8;
      s.ball(0.15, 0.035, 0.035, ROPE, { at: [i / 4 + 0.1, WALL + 0.36 - Math.sin(t * Math.PI) * 0.14, -0.1] }, 7);
    }
    along(0.3, depth, 1.5, (z, i) => s.tube(0.1, 0.11, 0.36, WHITE, { at: [-0.1, WALL + 0.1, z] }, 12).tube(0.12, 0.12, 0.07, i % 2 ? CORAL : BLUE, { at: [-0.1, WALL + 0.28, z] }, 12));
    // 門框是兩根纏著繩子的木樁，上面掛船舵
    for (const z of [DOOR_FROM, DOOR_TO]) {
      s.tube(0.12, 0.13, 2.4, WOOD, { at: [0, 0, z] }, 12).ball(0.15, 0.12, 0.15, WHITE, { at: [0, 2.42, z] }, 12);
      for (const y of [0.5, 0.56, 0.62, 1.7, 1.76, 1.82]) s.ring(0.135, 0.03, ROPE, { at: [0, y, z], rot: [Math.PI / 2, 0, 0] });
    }
    const wheel = new Shape().ring(0.26, 0.04, WOOD).ball(0.07, 0.07, 0.05, GOLD, {}, 10);
    for (let i = 0; i < 4; i++) wheel.box(0.04, 0.82, 0.04, WOOD, { at: [Math.sin((i * Math.PI) / 4) * 0.41, -Math.cos((i * Math.PI) / 4) * 0.41, 0], rot: [0, 0, (i * Math.PI) / 4] }, 0.01);
    s.put(wheel, { at: [0.16, 2.62, DOOR.y], rot: [0, Math.PI / 2, 0] });
    for (let i = 0; i < 5; i++) s.box(0.17, 0.03, 1.15, i % 2 ? WHITE : CORAL, { at: [0.24 + i * 0.17, 0, DOOR.y] }, 0.005);
    // 左牆：漁網和貝殼
    for (let i = 0; i < 6; i++) {
      s.box(0.015, 1.15, 0.012, ROPE, { at: [0.12, 1.35, NOOK - 0.55 + i * 0.22], rot: [0.28, 0, 0] }, 0).box(0.015, 1.15, 0.012, ROPE, { at: [0.12, 1.35, NOOK - 0.55 + i * 0.22], rot: [-0.28, 0, 0] }, 0);
    }
    s.box(0.07, 0.07, 1.36, WOOD, { at: [0.1, 2.44, NOOK] }, 0.02);
    for (const [z, y, c] of [[-0.4, 1.7, CORAL], [0.05, 2.02, YELLOW], [0.4, 1.6, '#ff9fb5']] as const) s.put(star(0.15, 0.05, c), { at: [0.16, y, NOOK + z], rot: [0, Math.PI / 2, 0.2] });
  },

  frame(s, _glow, x) {
    for (const y of [1.1, 2.53]) s.box(2, 0.1, 0.16, WHITE, { at: [x, y, 0.1] }, 0.03);
    for (const dx of [-0.94, 0.94]) s.box(0.1, 1.45, 0.16, WHITE, { at: [x + dx, 1.14, 0.1] }, 0.02);
    s.box(0.05, 1.4, 0.08, WHITE, { at: [x, 1.15, 0.12] }, 0.01);
    // 條紋遮陽棚
    for (let i = 0; i < 8; i++) {
      const color = i % 2 ? WHITE : CORAL;
      s.box(0.26, 0.05, 0.55, color, { at: [x - 0.91 + i * 0.26, 2.58, 0.34], rot: [0.55, 0, 0] }, 0).tube(0.13, 0.13, 0.03, color, { at: [x - 0.91 + i * 0.26, 2.42, 0.55], rot: [Math.PI / 2, 0, 0] }, 14);
    }
    // 窗台上的小沙灘
    s.box(1.8, 0.1, 0.26, SAND, { at: [x, 1.06, 0.22] }, 0.03);
    s.put(star(0.1, 0.04, CORAL), { at: [x - 0.55, 1.26, 0.26], rot: [-0.3, 0, 0.2] }).ball(0.1, 0.07, 0.07, '#ffc9d6', { at: [x + 0.1, 1.21, 0.26] }, 10).ball(0.06, 0.05, 0.05, WHITE, { at: [x + 0.28, 1.19, 0.28] }, 8);
    s.tube(0.07, 0.05, 0.14, YELLOW, { at: [x + 0.62, 1.15, 0.26] }, 12);
  },

  backdrop(s, _glow, { left, right }) {
    // 一層層的海浪
    const [w, x] = [right - left + 0.1, (left + right) / 2];
    s.box(w, 2.75, 0.08, '#c9f1f8', { at: [x, 0, 0.05] }, 0.03);
    [[2.25, '#8fe0ee'], [1.85, '#5fcbe0'], [1.35, '#39b2d2'], [0.8, '#2796c2']].forEach(([y, color], row) => {
      s.box(w, y as number, 0.03, color as string, { at: [x, 0, 0.09 + row * 0.02] }, 0);
      along(left, right, 0.62, (at, i) => {
        s.ball(0.33, 0.2, 0.03, color as string, { at: [at + (row % 2) * 0.2 - 0.1, y as number, 0.11 + row * 0.02] }, 14);
        if (i % 2 === row % 2) s.ball(0.2, 0.045, 0.03, WHITE, { at: [at + (row % 2) * 0.2 - 0.1, (y as number) + 0.16, 0.13 + row * 0.02] }, 10);
      });
    });
    boardFrame(s, WOOD, 0.02);
    for (const y of [1.14, 2.36]) s.tube(0.05, 0.05, 2.5, ROPE, { at: [2.5, y, 0.2], rot: [0, 0, -Math.PI / 2] }, 8);
    s.put(lifeRing(0.2), { at: [left + 0.3, 2.62, 0.22] });
    cups(s, WHITE, [CORAL, AQUA, YELLOW, BLUE, WHITE]);
  },

  drinkBar(s, _glow, station) {
    // 船身：橫板、圓舷窗和一條纜繩
    const { left, right } = station;
    counterBody(s, station, BLUE, NAVY, '#fdf3dc');
    const [w, x] = [right - left, (left + right) / 2];
    for (const [i, y] of [0.12, 0.34, 0.56].entries()) s.box(w, 0.2, 0.08, i === 1 ? WHITE : BLUE, { at: [x, y, FRONT - 0.02], rot: [-0.08, 0, 0] }, 0.02).as('grain');
    along(left, right, 1.05, (at) => {
      coin(s, 0.19, 0.06, '#bdeaf6', [at, 0.46, FRONT], 24);
      s.put(new Shape().ring(0.19, 0.045, GOLD), { at: [at, 0.46, FRONT + 0.06] });
    });
    along(left, right, 0.14, (at) => s.ball(0.085, 0.035, 0.035, ROPE, { at: [at, COUNTER_HEIGHT - 0.17 - Math.abs(Math.sin((at - left) * 3)) * 0.07, FRONT + 0.05] }, 7));
  },

  dessertBar(s, _glow, station) {
    // 一排立著的衝浪板
    const { left, right } = station;
    counterBody(s, station, SAND, WOOD, WHITE);
    along(left, right, 0.36, (x, i) => {
      const color = [CORAL, '#2dbfae', YELLOW, BLUE][i % 4]!;
      s.ball(0.155, 0.4, 0.05, color, { at: [x, 0.46, FRONT + 0.02] }, 16).ball(i % 2 ? 0.035 : 0.1, i % 2 ? 0.36 : 0.06, 0.055, WHITE, { at: [x, i % 2 ? 0.46 : 0.56, FRONT + 0.025] }, 12);
    });
  },

  lamp(s, glow) {
    // 船用提燈
    s.box(0.14, 0.2, 0.05, WOOD, { at: [0, 1.95, 0.05] }, 0.02).tube(0.02, 0.02, 0.26, NAVY, { at: [0, 2.06, 0.06], rot: [1.45, 0, 0] }, 8);
    s.tube(0.05, 0.13, 0.1, NAVY, { at: [0, 1.92, 0.3] }, 12).tube(0.13, 0.13, 0.04, NAVY, { at: [0, 1.6, 0.3] }, 12).ring(0.045, 0.012, NAVY, { at: [0, 2.05, 0.3] });
    for (const y of [1.7, 1.82]) s.ring(0.115, 0.012, NAVY, { at: [0, y, 0.3], rot: [Math.PI / 2, 0, 0] });
    glow.tube(0.1, 0.1, 0.28, WHITE, { at: [0, 1.64, 0.3] }, 14);
  },

  corner(s) {
    // 衝浪板架、冰桶和救生圈
    s.box(1.5, 0.08, 1.3, WOOD, { at: [0.85, 0, 1.3] }, 0.03);
    [[CORAL, WHITE], [YELLOW, BLUE], ['#2dbfae', WHITE]].forEach(([color, stripe], i) => {
      s.put(new Shape().ball(0.23, 1.15, 0.06, color!, { at: [0, 1.15, 0] }, 16).ball(0.06, 1, 0.065, stripe!, { at: [0, 1.15, 0.01] }, 10), { at: [0.38 + i * 0.46, 0.06, 0.75 + i * 0.12], rot: [-0.12, 0.12, 0] });
    });
    s.box(0.75, 0.42, 0.5, BLUE, { at: [0.7, 0.08, 1.75] }, 0.06).box(0.8, 0.13, 0.55, WHITE, { at: [0.7, 0.48, 1.75] }, 0.05);
    beachBall(s, 1.35, 0.3, 1.85, 0.24);
    s.put(lifeRing(0.34), { at: [0.14, 2.2, 1.7], rot: [0, Math.PI / 2, 0] });
  },

  extras(s, _glow, { width, depth, stations, trash }) {
    // 盆栽椰子樹
    for (const [x, k, z] of [[width - 0.5, 1, 0.5], [stations.drink.right + 0.3, 0.7, COUNTER_Y]] as const) {
      s.tube(0.27 * k, 0.2 * k, 0.32, SAND, { at: [x, 0, z] }, 14).ring(0.26 * k, 0.03, ROPE, { at: [x, 0.28, z], rot: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 6; i++) s.tube(0.05 * k, 0.07 * k, 0.21 * k, i % 2 ? '#b07a48' : '#c08a55', { at: [x + i * i * 0.006 * k, 0.28 + i * 0.19 * k, z] }, 9);
      ring(7, (a, i) => s.ball(0.34 * k, 0.03, 0.09 * k, i % 2 ? '#3fb56a' : '#63cf7c', { at: [x + 0.18 * k + Math.cos(a) * 0.3 * k, 1.38 * k + 0.08, z + Math.sin(a) * 0.3 * k], rot: [0, -a, -0.35] }, 10));
      for (const a of [0.5, 2.4]) s.ball(0.07 * k, 0.08 * k, 0.07 * k, '#8a5a38', { at: [x + 0.18 * k + Math.cos(a) * 0.09, 1.3 * k + 0.06, z + Math.sin(a) * 0.09] }, 9);
    }
    // 浮筒垃圾桶
    for (const [i, c] of [CORAL, WHITE, CORAL].entries()) s.tube(0.25 - i * 0.02, 0.27 - i * 0.02, 0.2, c, { at: [trash.x, i * 0.2, trash.y] }, 18);
    s.tube(0.07, 0.2, 0.16, NAVY, { at: [trash.x, 0.6, trash.y] }, 16).ring(0.07, 0.018, GOLD, { at: [trash.x, 0.82, trash.y] });
    // 海星、浮球和貝殼串
    const [from, to] = [stations.dessert.left + 0.3, stations.dessert.right + 0.9];
    along(from, to, 0.36, (x, i) => {
      const y = 2.86 - Math.sin(((x - from) / (to - from)) * Math.PI) * 0.16;
      s.ball(0.2, 0.014, 0.014, ROPE, { at: [x, y + 0.06, 0.36] }, 6);
      if (i % 3 === 0) s.put(star(0.11, 0.04, CORAL), { at: [x, y - 0.05, 0.36] });
      else if (i % 3 === 1) s.ball(0.08, 0.08, 0.08, i % 2 ? AQUA : YELLOW, { at: [x, y - 0.04, 0.36] }, 12);
      else for (let k = -2; k <= 2; k++) s.ball(0.026, 0.07, 0.02, k % 2 ? WHITE : '#ffc9d6', { at: [x + k * 0.03, y - 0.05, 0.36], rot: [0, 0, k * -0.28] }, 7);
    });
    // 招牌：一條躍起的鯨魚
    const whale = new Shape().ball(0.75, 0.42, 0.34, BLUE, { at: [0, 0.4, 0] }, 20).ball(0.6, 0.26, 0.3, WHITE, { at: [-0.1, 0.26, 0.06] }, 16).ball(0.04, 0.05, 0.03, '#23324f', { at: [-0.45, 0.44, 0.28] }, 8);
    whale.tube(0.06, 0.2, 0.5, BLUE, { at: [0.55, 0.5, 0], rot: [0, 0, -0.7] }, 12);
    for (const side of [-1, 1]) whale.ball(0.24, 0.08, 0.1, BLUE, { at: [0.92 + side * 0.16, 0.98, 0], rot: [0, 0, side * 0.5 + 0.1] }, 10).ball(0.05, 0.16, 0.05, AQUA, { at: [-0.15 + side * 0.09, 0.98, 0], rot: [0, 0, side * -0.6] }, 8);
    s.put(whale, { at: [width * 0.74, WALL + 0.12, -0.1], scale: [0.95, 0.95, 0.95] });
    // 前緣：繩索矮柱
    s.box(width + 0.3, 0.08, 0.22, WOOD, { at: [width / 2, -0.04, depth + 0.1] }, 0.02);
    along(0, width, 1.4, (x) => s.tube(0.06, 0.075, 0.28, WHITE, { at: [x, 0, depth + 0.1] }, 10).tube(0.08, 0.08, 0.05, NAVY, { at: [x, 0.26, depth + 0.1] }, 10));
    for (let i = 0; i < width * 5; i++) {
      const x = 0.1 + i / 5;
      s.ball(0.12, 0.022, 0.022, ROPE, { at: [x, 0.2 - Math.abs(Math.sin(((x - 0.7) / 1.4) * Math.PI)) * 0.09, depth + 0.1] }, 6);
    }
  },
};
