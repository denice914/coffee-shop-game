// 裝潢：星空月夜。星星牆、雲朵牆腳、圓形舷窗、銀河吧台和觀星台。
import * as THREE from 'three';
import { COUNTER_HEIGHT, COUNTER_Y, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, NOOK, FRONT, along, boardFrame, coin, counterBody, cups, dot, hex, noise, shell, sideRuns, type Decor } from './decor.ts';
import { GOLD, WHITE, crescent, ring, star } from './parts.ts';
import { Shape, type Vec } from './shape.ts';

const DEEP = '#2f3691';
const NIGHT = '#4a58c9';
const LILAC = '#c9b8ff';
const VIOLET = '#8b6cff';
const PALE = '#e8eeff';
const YELLOW = '#ffd94a';
const ROSE = '#ff9fd0';
const SKY = '#8fd0ff';

/** 一排蓬鬆的雲；沿著 x 從 0 到 length */
function clouds(length: number, size: number): Shape {
  const s = new Shape();
  along(0, length, size * 1.25, (x, i) => {
    const k = 0.8 + noise(i) * 0.55;
    const r = Math.min(size * 0.85 * k, x + 0.05, length - x + 0.05);
    s.ball(r, size * 0.8 * k, 0.11, i % 3 ? WHITE : PALE, { at: [x, size * 0.35, 0] }, 14);
  });
  return s.box(length, size * 0.5, 0.1, WHITE, { at: [length / 2, 0, 0] }, 0.02);
}

const planet = (r: number, color: string, loop: string): Shape =>
  new Shape().ball(r, r, r, color, {}, 18).ball(r * 1.01, r * 0.18, r * 1.01, WHITE, { at: [0, r * 0.15, 0], rot: [0, 0, 0.3] }, 16).put(new Shape().ring(r * 1.5, r * 0.12, loop), { rot: [Math.PI / 2 - 0.3, 0.3, 0], scale: [1, 1, 0.45] });

export const STARS_DECOR: Decor = {
  window: 'round',

  ground: { gloss: 0.8, bump: 1.2 },

  floor(ctx, width, depth) {
    // 六角磚，撒上星星和星座連線
    ctx.fillStyle = '#6f7de0';
    ctx.fillRect(0, 0, width, depth);
    const r = 0.5;
    for (let i = 0; i * r * 1.5 < width + 1; i++) {
      for (let j = 0; j * r * 1.732 < depth + 1; j++) {
        const [x, y] = [i * r * 1.5, j * r * 1.732 + (i % 2 ? r * 0.866 : 0)];
        hex(ctx, x, y, r * 0.96);
        ctx.fillStyle = ['#a9b4ff', '#b9c1ff', '#9aa6fa', '#c3b8ff'][(i * 2 + j * 3 + ((i * j) % 3)) % 4]!;
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, .75)';
    ctx.lineWidth = 0.025;
    for (let n = 0; n * 3.1 < width; n++) {
      const points = Array.from({ length: 5 }, (_, i) => [n * 3.1 + 0.5 + i * 0.55, 3 + ((n * 2.3) % Math.max(1, depth - 4.5)) + noise(n * 9 + i) * 1.1] as const);
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.stroke();
      for (const [x, y] of points) dot(ctx, x, y, 0.06, '#fff3b8');
    }
    for (let i = 0; i < width * depth * 1.2; i++) dot(ctx, noise(i) * width, noise(i + 500) * depth, 0.012 + noise(i + 900) * 0.018, '#ffffff');
  },

  walls(s, glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, NIGHT, '#5a68d8');
    // 高低起伏的夜空，三層顏色
    along(0, width, 1.3, (x, i) => s.ball(Math.min(1, x, width - x), 0.6 + noise(i) * 0.5, 0.04, '#5f6fe0', { at: [x, 1, 0.01] }, 18));
    for (let i = 0; i < width * 2.2; i++) {
      const at: Vec = [noise(i) * width, 1.45 + noise(i + 40) * 1.4, 0.03];
      (i % 3 ? s : glow).put(star(0.045 + noise(i + 80) * 0.06, 0.02, i % 2 ? YELLOW : WHITE, 0), { at });
    }
    for (let i = 0; i < depth * 1.6; i++) s.put(star(0.05 + noise(i + 7) * 0.05, 0.02, i % 2 ? YELLOW : WHITE, 0), { at: [0.03, 1.5 + noise(i + 70) * 1.3, noise(i + 30) * 4.6], rot: [0, Math.PI / 2, 0] });
    s.put(clouds(width, 0.62), { at: [0, 0, 0.06] });
    for (const [z0, z1] of sideRuns(layout)) s.put(clouds(z1 - z0, 0.62), { at: [0.06, 0, z1], rot: [0, Math.PI / 2, 0] });
    // 牆頂像城堡的垛口，每一格站一顆星
    s.box(width + 0.5, 0.12, 0.44, DEEP, { at: [width / 2, WALL, -0.1] }, 0.03).box(0.44, 0.12, depth + 0.3, DEEP, { at: [-0.1, WALL, depth / 2] }, 0.03);
    along(-0.2, width + 0.2, 1, (x, i) => {
      s.box(0.5, 0.22, 0.36, DEEP, { at: [x, WALL + 0.1, -0.1] }, 0.05);
      if (i % 2) glow.put(star(0.15, 0.07, WHITE), { at: [x, WALL + 0.46, -0.1], rot: [0, 0.3, 0] });
      else s.ball(0.09, 0.09, 0.09, LILAC, { at: [x, WALL + 0.38, -0.1] }, 12);
    });
    along(0.5, depth, 1, (z, i) => {
      s.box(0.36, 0.22, 0.5, DEEP, { at: [-0.1, WALL + 0.1, z] }, 0.05);
      if (i % 2 === 0) glow.put(star(0.15, 0.07, WHITE), { at: [-0.1, WALL + 0.46, z], rot: [0, 0.6, 0] });
      else s.ball(0.09, 0.09, 0.09, LILAC, { at: [-0.1, WALL + 0.38, z] }, 12);
    });
    // 圓圓的月門
    for (const z of [DOOR_FROM, DOOR_TO]) s.tube(0.11, 0.14, 1.6, GOLD, { at: [0, 0, z] }, 14);
    s.ring(0.75, 0.11, GOLD, { at: [0, 1.58, DOOR.y], rot: [0, Math.PI / 2, 0] }, Math.PI);
    glow.put(crescent(0.2, 0.08, WHITE), { at: [0.12, 2.5, DOOR.y], rot: [0, Math.PI / 2, 0.3] });
    s.put(star(0.62, 0.02, YELLOW, 0), { at: [0.62, 0.02, DOOR.y], rot: [-Math.PI / 2, 0, Math.PI / 2] }).put(star(0.48, 0.02, DEEP, 0), { at: [0.62, 0.03, DOOR.y], rot: [-Math.PI / 2, 0, Math.PI / 2] });
    // 左牆掛著一排行星
    s.box(0.05, 0.05, 1.4, GOLD, { at: [0.22, 2.5, NOOK] }, 0.01);
    for (const [z, y, r, c, l] of [[-0.55, 1.9, 0.13, ROSE, YELLOW], [-0.18, 1.5, 0.16, '#ffb45c', WHITE], [0.2, 2, 0.12, SKY, ROSE], [0.53, 1.62, 0.15, VIOLET, YELLOW]] as const) {
      s.tube(0.006, 0.006, 2.5 - y, WHITE, { at: [0.24, y, NOOK + z] }, 5).put(planet(r, c, l), { at: [0.26, y, NOOK + z] });
    }
  },

  frame(s, glow, x) {
    s.put(new Shape().ring(0.8, 0.11, GOLD, {}, Math.PI * 2), { at: [x, 1.86, 0.07] });
    ring(8, (a) => s.ball(0.05, 0.05, 0.05, WHITE, { at: [x + Math.cos(a) * 0.8, 1.86 + Math.sin(a) * 0.8, 0.18] }, 8));
    s.put(new Shape().ring(1.02, 0.025, LILAC), { at: [x, 1.86, 0.1], rot: [1.25, 0.25, 0] });
    s.ball(0.11, 0.11, 0.11, ROSE, { at: [x + 0.93, 2.08, 0.2] }, 12);
    glow.put(star(0.12, 0.04, WHITE), { at: [x - 0.72, 2.5, 0.16] });
  },

  backdrop(s, glow, { left, right }) {
    // 有弧頂的大夜空，底下是雲海
    const [w, x] = [right - left + 0.1, (left + right) / 2];
    s.box(w, 2.5, 0.1, DEEP, { at: [x, 0, 0.06] }, 0.04).tube(1, 1, 0.1, DEEP, { at: [x, 2.45, 0.01], rot: [Math.PI / 2, 0, 0], scale: [w * 0.5, 1, 0.62] }, 40);
    s.put(new Shape().ring(1, 0.03, GOLD, {}, Math.PI), { at: [x, 2.45, 0.12], scale: [w * 0.5, 0.62, 1] });
    glow.put(crescent(0.3, 0.07, WHITE), { at: [left + 0.5, 2.62, 0.16], rot: [0, 0, 0.3] });
    s.put(planet(0.2, '#ffb45c', ROSE), { at: [right - 0.75, 2.7, 0.22] });
    for (let i = 0; i < 16; i++) (i % 2 ? glow : s).put(star(0.05 + noise(i + 3) * 0.05, 0.02, YELLOW, 0), { at: [left + 0.15 + noise(i + 11) * (w - 0.4), 1.05 + noise(i + 21) * 1.75, 0.13] });
    s.put(clouds(w, 0.5), { at: [left - 0.05, 0.75, 0.13] });
    boardFrame(s, GOLD, 0.08);
    cups(s, LILAC, [YELLOW, ROSE, SKY, VIOLET, WHITE]);
  },

  drinkBar(s, glow, station) {
    // 深藍檯身，正面是一個個月相圓盤
    const { left, right } = station;
    counterBody(s, station, DEEP, '#1f2468', LILAC);
    along(left, right, 0.72, (x, i) => {
      coin(s, 0.28, 0.05, NIGHT, [x, 0.45, FRONT - 0.02], 28);
      s.put(new Shape().ring(0.28, 0.025, GOLD), { at: [x, 0.45, FRONT + 0.03] });
      if (i % 3 === 0) glow.put(crescent(0.19, 0.04, WHITE), { at: [x + 0.02, 0.45, FRONT + 0.06], rot: [0, 0, 0.3] });
      else if (i % 3 === 1) s.put(star(0.19, 0.04, YELLOW), { at: [x, 0.44, FRONT + 0.06] });
      else s.put(planet(0.12, ROSE, WHITE), { at: [x, 0.45, FRONT + 0.06], scale: [1, 1, 0.5] });
    });
    glow.box(right - left - 0.04, 0.03, 0.03, WHITE, { at: [(left + right) / 2, COUNTER_HEIGHT - 0.14, FRONT + 0.03] }, 0.01);
    s.box(right - left, 0.04, 0.9, GOLD, { at: [(left + right) / 2, 0.1, COUNTER_Y] }, 0.015);
  },

  dessertBar(s, glow, station) {
    // 從地上冒出來的雲，上面停著彩虹
    const { left, right } = station;
    counterBody(s, station, '#9fb0ff', VIOLET, WHITE);
    along(left, right, 1.5, (x) => {
      [ROSE, YELLOW, '#8fe3c8', SKY].forEach((color, i) => s.put(new Shape().ring(0.52 - i * 0.085, 0.043, color, {}, Math.PI), { at: [x, 0.24, FRONT + 0.01] }));
    });
    s.put(clouds(right - left, 0.36), { at: [left, 0.05, FRONT + 0.05] });
    along(left + 0.3, right - 0.3, 0.8, (x, i) => (i % 2 ? glow : s).put(star(0.07, 0.03, YELLOW), { at: [x, 0.76, FRONT + 0.03] }));
  },

  lamp(s, glow) {
    s.box(0.1, 0.34, 0.06, GOLD, { at: [0, 1.55, 0.03] }, 0.02).ring(0.13, 0.018, GOLD, { at: [0, 1.82, 0.16], rot: [0, Math.PI / 2, 0] }, Math.PI);
    glow.put(star(0.17, 0.08, WHITE), { at: [0, 2.03, 0.24] });
    for (const [x, y] of [[-0.12, 1.72], [0.12, 1.66]] as const) s.tube(0.004, 0.004, 1.86 - y, GOLD, { at: [x, y, 0.2] }, 4).ball(0.03, 0.04, 0.03, SKY, { at: [x, y, 0.2] }, 8);
  },

  corner(s, glow) {
    // 觀星台：圓塔、打開的圓頂和伸出來的望遠鏡
    const [x, z] = [0.82, 0.95];
    s.tube(0.78, 0.84, 0.12, DEEP, { at: [x, 0, z] }, 32).tube(0.7, 0.74, 1.3, PALE, { at: [x, 0.1, z] }, 32).tube(0.8, 0.76, 0.14, GOLD, { at: [x, 1.38, z] }, 32);
    for (let i = 0; i < 11; i++) {
      const a = i * 0.42 - 2.1;
      if (Math.abs(a - 0.4) < 0.2) continue;
      s.put(new Shape().add(new THREE.SphereGeometry(0.72, 4, 10, 0, 0.44, 0, Math.PI / 2), i % 2 ? NIGHT : VIOLET), { at: [x, 1.5, z], rot: [0, a + Math.PI * 0.62, 0] });
    }
    for (let i = 11; i < 15; i++) s.put(new Shape().add(new THREE.SphereGeometry(0.72, 4, 10, 0, 0.44, 0, Math.PI / 2), i % 2 ? NIGHT : VIOLET), { at: [x, 1.5, z], rot: [0, i * 0.42 - 2.1 + Math.PI * 0.62, 0] });
    const scope = new Shape().tube(0.14, 0.11, 0.7, WHITE, {}, 18).tube(0.18, 0.16, 0.2, GOLD, { at: [0, 0.62, 0] }, 18).tube(0.15, 0.15, 0.01, SKY, { at: [0, 0.82, 0] }, 18).tube(0.15, 0.15, 0.06, GOLD, { at: [0, 0.2, 0] }, 18);
    s.put(scope, { at: [x + 0.1, 1.78, z + 0.18], rot: [0.75, 0, -0.5] });
    // 發亮的門和窗
    const front = (a: number, y: number, r = 0.74): Vec => [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
    s.put(new Shape().box(0.46, 0.5, 0.06, DEEP, {}, 0.02).tube(0.23, 0.23, 0.06, DEEP, { at: [0, 0.5, -0.03], rot: [Math.PI / 2, 0, 0] }, 20), { at: front(0.25, 0.12), rot: [0, 0.25, 0] });
    glow.put(star(0.13, 0.03, WHITE), { at: front(0.25, 0.62, 0.79), rot: [0, 0.25, 0] });
    for (const a of [-0.65, 1.15]) {
      s.put(new Shape().ring(0.15, 0.03, GOLD), { at: front(a, 0.92), rot: [0, a, 0] });
      glow.put(coin(new Shape(), 0.13, 0.03, WHITE, [0, 0, 0]), { at: front(a, 0.92, 0.72), rot: [0, a, 0] });
    }
  },

  extras(s, glow, { width, depth, stations, trash }) {
    // 發光的星星樹
    for (const [x, k, z] of [[width - 0.5, 1, 0.5], [stations.drink.right + 0.3, 0.72, COUNTER_Y]] as const) {
      s.tube(0.27 * k, 0.17 * k, 0.3, VIOLET, { at: [x, 0, z] }, 6).tube(0.035, 0.05, 1.25 * k, WHITE, { at: [x, 0.25, z] }, 8);
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4;
        const [l, y] = [(0.42 - i * 0.04) * k, (0.75 + i * 0.13) * k];
        s.tube(0.012, 0.02, l, WHITE, { at: [x, y, z], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] }, 6);
        (i % 2 ? glow : s).put(star(0.1 * k, 0.04, i % 2 ? WHITE : [ROSE, SKY, YELLOW][i / 2]!), { at: [x + Math.cos(a) * l * 0.8, y + l * 0.65, z + Math.sin(a) * l * 0.8], rot: [0, 0.3, 0] });
      }
      glow.put(star(0.17 * k, 0.06, WHITE), { at: [x, 1.6 * k, z], rot: [0, 0.3, 0] });
    }
    // 小火箭垃圾桶
    s.tube(0.24, 0.2, 0.52, PALE, { at: [trash.x, 0.1, trash.y] }, 20).tube(0.245, 0.24, 0.08, ROSE, { at: [trash.x, 0.45, trash.y] }, 20).tube(0.03, 0.25, 0.3, ROSE, { at: [trash.x, 0.62, trash.y] }, 20);
    ring(4, (a) => s.box(0.04, 0.3, 0.16, NIGHT, { at: [trash.x + Math.sin(a + 0.6) * 0.27, 0, trash.y + Math.cos(a + 0.6) * 0.27], rot: [0.15, a + 0.6, 0] }, 0.015));
    coin(s, 0.09, 0.03, SKY, [trash.x, 0.36, trash.y + 0.22], 16);
    // 長短不一的星星吊飾
    along(stations.dessert.left + 0.2, stations.dessert.right + 0.9, 0.4, (x, i) => {
      const l = 0.2 + noise(i + 5) * 0.35;
      s.tube(0.005, 0.005, l, WHITE, { at: [x, 2.95 - l, 0.36] }, 4);
      if (i % 3 === 1) s.put(crescent(0.1, 0.03, YELLOW), { at: [x, 2.9 - l, 0.36] });
      else (i % 3 ? s : glow).put(star(0.09, 0.03, [WHITE, YELLOW, ROSE][i % 3]!), { at: [x, 2.9 - l, 0.36] });
    });
    // 招牌：坐在雲上的大彎月
    const at: Vec = [width * 0.74, WALL + 0.8, -0.1];
    glow.put(crescent(0.62, 0.16, WHITE), { at, rot: [0, 0.25, 0.35] });
    s.put(star(0.2, 0.08, YELLOW), { at: [at[0] + 0.34, at[1] + 0.2, 0], rot: [0, 0.25, 0] }).put(star(0.12, 0.06, ROSE), { at: [at[0] + 0.62, at[1] - 0.12, 0], rot: [0, 0.25, 0] });
    for (const [dx, r] of [[-0.55, 0.28], [-0.1, 0.36], [0.4, 0.3], [0.78, 0.2]] as const) s.ball(r, r * 0.7, 0.2, WHITE, { at: [at[0] + dx, WALL + 0.22, -0.1] }, 14);
    // 前緣：欄杆上一顆顆小燈
    s.box(width + 0.3, 0.1, 0.22, DEEP, { at: [width / 2, -0.04, depth + 0.1] }, 0.03);
    along(0, width, 0.7, (x, i) => {
      s.tube(0.035, 0.05, 0.14, GOLD, { at: [x, 0.04, depth + 0.1] }, 8);
      if (i % 2) glow.ball(0.08, 0.08, 0.08, WHITE, { at: [x, 0.24, depth + 0.1] }, 12);
      else s.put(star(0.11, 0.05, YELLOW), { at: [x, 0.25, depth + 0.1] });
    });
  },
};
