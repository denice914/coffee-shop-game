// 裝潢：花園溫室。陶磚地、白鐵框玻璃牆、花朵窗、植物牆、木箱吧台、磚砌花台和工具小屋。
import { COUNTER_HEIGHT, DOOR, WALL } from '../layout.ts';
import { DOOR_FROM, DOOR_TO, FRONT, along, boardFrame, counterBody, cups, dot, noise, shell, sideRuns, type Decor } from './decor.ts';
import { GOLD, WHITE, ring } from './parts.ts';
import { Shape } from './shape.ts';
import { windowFrame } from './windows.ts';

const FRAME = '#f7f7f2';
const GLASS = '#d4efe2';
const TERRA = '#d8794a';
const BRICK = ['#c8643c', '#d4734a', '#b9582f'];
const WOOD = '#c09060';
const DARK = '#6e4a32';
const LEAF = ['#4fae55', '#6cc766', '#3d9650', '#8bd873'];
const FLOWERS = ['#ff5c7a', '#ffa8c0', '#ffd94a', '#b79bff', '#ffffff', '#ff9a3c'];

function bloom(s: Shape, x: number, y: number, z: number, r: number, color: string, side = false): void {
  ring(5, (a) => s.ball(r * 0.55, r * 0.55, r * 0.3, color, { at: side ? [x, y + Math.sin(a) * r * 0.6, z + Math.cos(a) * r * 0.6] : [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, z], rot: side ? [0, Math.PI / 2, 0] : [0, 0, 0] }, 7));
  s.ball(r * 0.32, r * 0.32, r * 0.32, '#ffd94a', { at: side ? [x + r * 0.15, y, z] : [x, y, z + r * 0.15] }, 7);
}

/** 掛在牆上的吊盆，垂下藤蔓和小花 */
function basket(s: Shape, x: number, y: number, z: number, i: number): void {
  s.tube(0.003, 0.003, 0.35, DARK, { at: [x, y, z] }, 3);
  s.ball(0.17, 0.1, 0.17, WOOD, { at: [x, y - 0.05, z] }, 10).ball(0.18, 0.08, 0.18, LEAF[i % 4]!, { at: [x, y + 0.02, z] }, 10);
  for (let k = 0; k < 5; k++) s.ball(0.04, 0.1 + (k % 2) * 0.05, 0.03, LEAF[(i + k) % 4]!, { at: [x + Math.cos(k * 1.3) * 0.15, y - 0.15 - (k % 2) * 0.06, z + Math.sin(k * 1.3) * 0.15] }, 6);
  for (let k = 0; k < 3; k++) s.ball(0.035, 0.035, 0.035, FLOWERS[(i + k) % 6]!, { at: [x + Math.cos(k * 2.1) * 0.12, y + 0.06, z + Math.sin(k * 2.1) * 0.12] }, 6);
}

export const GARDEN_DECOR: Decor = {
  window: 'flower',

  ground: { gloss: 0.08, bump: 1.6 },

  floor(ctx, width, depth) {
    // 陶磚鋪成人字形，縫裡長青苔
    ctx.fillStyle = '#9c5a3a';
    ctx.fillRect(0, 0, width, depth);
    const [l, w] = [0.5, 0.25];
    for (let row = 0; row * w < depth + l; row++) {
      for (let col = -1; col * l < width + l; col++) {
        const x = col * l + (row % 2) * w;
        ctx.fillStyle = ['#d97f52', '#e08c5c', '#cc7446', '#e59a6a'][Math.floor(noise(row * 31 + col * 7) * 4)]!;
        if ((row + col) % 2) ctx.fillRect(x + 0.012, row * w + 0.012, l - 0.024, w - 0.024);
        else {
          ctx.fillRect(x + 0.012, row * w + 0.012, w - 0.024, w - 0.024);
          ctx.fillRect(x + w + 0.012, row * w + 0.012, w - 0.024, w - 0.024);
        }
      }
    }
    for (let i = 0; i < width * depth * 0.5; i++) dot(ctx, noise(i + 11) * width, 2 + noise(i + 77) * (depth - 2), 0.03 + noise(i + 5) * 0.04, ['rgba(110, 170, 80, .75)', 'rgba(90, 150, 70, .7)'][i % 2]!);
  },

  walls(s, _glow, layout) {
    const { width, depth } = layout;
    shell(s, layout, GLASS, '#cbe9da', 'pane');
    // 下半截是磚牆，上半截是白框的玻璃格子
    s.box(width, 0.55, 0.06, BRICK[0]!, { at: [width / 2, 0, 0.03] }, 0.01);
    along(0, width, 0.26, (x, i) => s.box(0.24, 0.1, 0.07, BRICK[i % 3]!, { at: [x, 0.1 + (i % 2) * 0.2, 0.035] }, 0.01).as('stone'));
    along(0, width, 0.75, (x) => s.box(0.06, WALL - 0.55, 0.07, FRAME, { at: [x - 0.375, 0.55, 0.04] }, 0.01));
    for (const y of [0.58, 1.5, 2.4]) s.box(width, 0.05, 0.07, FRAME, { at: [width / 2, y, 0.04] }, 0.01);
    for (const [z0, z1] of sideRuns(layout)) {
      s.box(0.06, 0.55, z1 - z0, BRICK[0]!, { at: [0.03, 0, (z0 + z1) / 2] }, 0.01);
      along(z0, z1, 0.75, (z) => s.box(0.07, WALL - 0.55, 0.06, FRAME, { at: [0.04, 0.55, z - 0.375] }, 0.01));
      for (const y of [0.58, 1.5, 2.4]) s.box(0.07, 0.05, z1 - z0, FRAME, { at: [0.04, y, (z0 + z1) / 2] }, 0.01);
    }
    // 溫室的斜玻璃屋頂邊
    s.box(width + 0.4, 0.1, 0.5, FRAME, { at: [width / 2, WALL, -0.05] }, 0.02).box(0.5, 0.1, depth + 0.3, FRAME, { at: [-0.05, WALL, depth / 2] }, 0.02);
    along(-0.1, width + 0.1, 0.5, (x, i) => {
      s.box(0.04, 0.5, 0.04, FRAME, { at: [x, WALL + 0.08, -0.15], rot: [-0.6, 0, 0] }, 0);
      if (i % 2) basket(s, x, WALL - 0.2, 0.32, i);
    });
    // 門口兩旁的花架和地上的花盆
    for (const z of [DOOR_FROM - 0.25, DOOR_TO + 0.25]) {
      s.tube(0.16, 0.12, 0.26, TERRA, { at: [0.3, 0, z] }, 12);
      for (let k = 0; k < 3; k++) bloom(s, 0.3 + (k - 1) * 0.08, 0.34 + (k % 2) * 0.08, z + (k - 1) * 0.06, 0.06, FLOWERS[k]!);
      s.ball(0.15, 0.08, 0.15, LEAF[1]!, { at: [0.3, 0.27, z] }, 9);
    }
    // 門頂一圈花
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI;
      s.ball(0.1, 0.08, 0.06, LEAF[i % 4]!, { at: [0.12, 2.3 + Math.sin(a) * 0.35, DOOR.y + Math.cos(a) * 0.75] }, 8);
      if (i % 2) bloom(s, 0.16, 2.32 + Math.sin(a) * 0.35, DOOR.y + Math.cos(a) * 0.75, 0.07, FLOWERS[i % 6]!, true);
    }
  },

  frame(s, _glow, x) {
    s.put(windowFrame('flower', FRAME, 0.12, 0.08), { at: [x, 1.2, 0.06] });
    // 窗下的長花台
    s.box(1.5, 0.2, 0.3, WOOD, { at: [x, 1.0, 0.2] }, 0.03);
    for (let i = 0; i < 7; i++) bloom(s, x - 0.6 + i * 0.2, 1.3 + (i % 2) * 0.06, 0.3, 0.07, FLOWERS[i % 6]!);
    along(x - 0.7, x + 0.7, 0.16, (bx, i) => s.ball(0.1, 0.07, 0.08, LEAF[i % 4]!, { at: [bx, 1.2, 0.24] }, 8));
  },

  backdrop(s, _glow, { left, right }) {
    // 整面植物牆，一格一格長滿葉子和花
    const [w, x] = [right - left + 0.1, (left + right) / 2];
    s.box(w, 2.6, 0.08, DARK, { at: [x, 0, 0.08] }, 0.02);
    for (let row = 0; row < 9; row++) {
      along(left, right, 0.26, (bx, i) => {
        const y = 0.25 + row * 0.28;
        if (y > 0.95 && y < 2.4 && bx > 2.55 && bx < 4.95) return;
        s.ball(0.16, 0.15, 0.1, LEAF[(row + i) % 4]!, { at: [bx, y, 0.16] }, 9);
        if ((row * 3 + i) % 5 === 0) bloom(s, bx, y, 0.26, 0.06, FLOWERS[(row + i) % 6]!);
      });
    }
    boardFrame(s, WOOD, 0.03);
    cups(s, FRAME, [TERRA, '#bfe6ff', WHITE, '#ffa8c0', '#8bd873']);
  },

  drinkBar(s, _glow, station) {
    // 一個個水果木箱疊成的吧台
    const { left, right } = station;
    counterBody(s, station, '#a8784c', DARK, '#e8d2a8');
    along(left, right, 0.5, (x, i) => {
      s.box(0.46, 0.34, 0.06, WOOD, { at: [x, 0.08, FRONT], rot: [0, 0, 0] }, 0.01).box(0.46, 0.34, 0.06, i % 2 ? '#c89a6a' : WOOD, { at: [x, 0.44, FRONT] }, 0.01);
      for (const y of [0.17, 0.53]) s.box(0.42, 0.06, 0.065, '#9a6a40', { at: [x, y, FRONT] }, 0.005);
      s.ball(0.07, 0.07, 0.04, ['#ff6b4a', '#ffd94a', '#8bd873'][i % 3]!, { at: [x, 0.33, FRONT + 0.04] }, 8);
    });
  },

  dessertBar(s, _glow, station) {
    // 紅磚砌的花台吧台，前面種了一排小花
    const { left, right } = station;
    counterBody(s, station, BRICK[0]!, '#8a4a2c', '#f2e6d0');
    for (let row = 0; row < 7; row++) along(left + (row % 2) * 0.12, right, 0.24, (x, i) => s.box(0.22, 0.09, 0.04, BRICK[(row + i) % 3]!, { at: [x, 0.1 + row * 0.1, FRONT + 0.01] }, 0.005).as('stone'));
    s.box(right - left + 0.06, 0.14, 0.2, '#6b4b33', { at: [(left + right) / 2, 0.06, FRONT + 0.12] }, 0.02);
    along(left, right, 0.18, (x, i) => {
      s.ball(0.08, 0.06, 0.06, LEAF[i % 4]!, { at: [x, 0.22, FRONT + 0.14] }, 7);
      if (i % 2) bloom(s, x, 0.3, FRONT + 0.2, 0.05, FLOWERS[i % 6]!);
    });
    s.box(right - left, 0.05, 0.05, WHITE, { at: [(left + right) / 2, COUNTER_HEIGHT - 0.16, FRONT + 0.03] }, 0.01);
  },

  lamp(s, glow) {
    // 白鐵吊架掛著一盞玻璃小燈
    s.box(0.04, 0.04, 0.38, FRAME, { at: [0, 2.12, 0.19] }, 0.01).ring(0.08, 0.012, FRAME, { at: [0, 2.06, 0.1], rot: [0, Math.PI / 2, 0] }, Math.PI);
    s.tube(0.004, 0.004, 0.1, '#888', { at: [0, 2.02, 0.36] }, 3);
    s.tube(0.04, 0.12, 0.08, '#3e5a4a', { at: [0, 1.94, 0.36] }, 10);
    glow.ball(0.09, 0.11, 0.09, WHITE, { at: [0, 1.84, 0.36] }, 12);
  },

  corner(s, _glow, ember) {
    // 工具小屋：木板小屋、斜屋頂、大澆水壺和向日葵
    const [x, z] = [0.85, 0.9];
    s.box(1.3, 1.6, 1.1, '#9ccbb0', { at: [x, 0, z] }, 0.03);
    along(x - 0.65, x + 0.65, 0.16, (bx) => s.box(0.02, 1.6, 0.012, '#86b89c', { at: [bx, 0, z + 0.56] }, 0));
    for (const side of [-1, 1]) s.box(0.8, 0.06, 1.3, '#a8784c', { at: [x + side * 0.34, 1.78, z], rot: [0, 0, side * -0.5] }, 0.02);
    s.box(0.5, 0.95, 0.04, '#7a5236', { at: [x + 0.2, 0, z + 0.56] }, 0.02).ball(0.03, 0.03, 0.03, GOLD, { at: [x + 0.38, 0.5, z + 0.6] }, 8);
    s.box(0.36, 0.3, 0.04, '#cfefff', { at: [x - 0.32, 0.9, z + 0.56] }, 0.02).box(0.4, 0.04, 0.08, WHITE, { at: [x - 0.32, 0.88, z + 0.58] }, 0.01);
    ember.box(0.3, 0.24, 0.01, WHITE, { at: [x - 0.32, 0.93, z + 0.575] }, 0.01);
    // 窗下的花箱
    s.box(0.44, 0.12, 0.14, WOOD, { at: [x - 0.32, 0.74, z + 0.62] }, 0.01);
    for (let i = 0; i < 4; i++) bloom(s, x - 0.46 + i * 0.09, 0.9, z + 0.66, 0.045, FLOWERS[i]!);
    // 大澆水壺
    const [wx, wz] = [1.55, 1.75];
    s.tube(0.17, 0.2, 0.32, '#7fb8d8', { at: [wx, 0, wz] }, 14).ring(0.13, 0.025, '#5a8fae', { at: [wx, 0.42, wz], rot: [0, Math.PI / 2, 0] }, Math.PI);
    s.tube(0.025, 0.035, 0.42, '#7fb8d8', { at: [wx + 0.15, 0.12, wz], rot: [0, 0, -0.9] }, 8).tube(0.06, 0.035, 0.06, '#5a8fae', { at: [wx + 0.48, 0.36, wz], rot: [0, 0, -0.9] }, 10);
    // 向日葵
    for (const [fx, fz, h] of [[0.2, 1.75, 1.5], [0.42, 1.88, 1.2]] as const) {
      s.tube(0.02, 0.025, h, LEAF[1]!, { at: [fx, 0, fz] }, 6);
      ring(12, (a) => s.ball(0.05, 0.12, 0.02, '#ffd94a', { at: [fx + Math.cos(a) * 0.14, h + Math.sin(a) * 0.14, fz + 0.03], rot: [0, 0, a - Math.PI / 2] }, 7));
      s.tube(0.1, 0.1, 0.05, '#7a4a28', { at: [fx, h, fz], rot: [Math.PI / 2, 0, 0] }, 12);
    }
  },

  extras(s, glow, { width, depth, stations, trash }) {
    // 吧台上方一串花圈和小燈
    const [from, to] = [stations.dessert.left + 0.3, stations.dessert.right + 0.9];
    along(from, to, 0.2, (x, i) => {
      const y = 2.75 - Math.sin(((x - from) / (to - from)) * Math.PI) * 0.25;
      s.ball(0.09, 0.06, 0.05, LEAF[i % 4]!, { at: [x, y, 0.36] }, 7);
      if (i % 3 === 1) bloom(s, x, y - 0.04, 0.42, 0.07, FLOWERS[i % 6]!);
      if (i % 3 === 0) glow.ball(0.035, 0.035, 0.035, WHITE, { at: [x, y - 0.1, 0.4] }, 8);
    });
    // 鍍鋅鐵桶垃圾桶
    s.tube(0.27, 0.23, 0.55, '#b4bcc4', { at: [trash.x, 0, trash.y] }, 16);
    for (const y of [0.12, 0.42]) s.ring(0.26, 0.015, '#8a929a', { at: [trash.x, y, trash.y], rot: [Math.PI / 2, 0, 0] });
    s.ring(0.12, 0.012, '#8a929a', { at: [trash.x, 0.62, trash.y] }, Math.PI);
    // 屋頂上的鐵拱招牌，掛滿花
    const sx = width * 0.72;
    s.ring(0.75, 0.04, '#3e5a4a', { at: [sx, WALL + 0.05, 0.1] }, Math.PI);
    for (let i = 0; i < 11; i++) {
      const a = (i / 10) * Math.PI;
      s.ball(0.09, 0.07, 0.06, LEAF[i % 4]!, { at: [sx + Math.cos(a) * 0.75, WALL + 0.05 + Math.sin(a) * 0.75, 0.14] }, 7);
      if (i % 2) bloom(s, sx + Math.cos(a) * 0.75, WALL + 0.05 + Math.sin(a) * 0.75, 0.2, 0.08, FLOWERS[i % 6]!);
    }
    s.box(0.7, 0.3, 0.05, FRAME, { at: [sx, WALL + 0.25, 0.1] }, 0.03);
    for (let k = 0; k < 3; k++) s.ball(0.045, 0.06, 0.02, ['#ff5c7a', '#4fae55', '#ffd94a'][k]!, { at: [sx - 0.18 + k * 0.18, WALL + 0.4, 0.14] }, 8);
    // 前緣：白色木柵欄和花
    along(0, width, 0.22, (x, i) => {
      s.box(0.08, 0.36, 0.04, WHITE, { at: [x, 0, depth + 0.14] }, 0.01).tube(0.001, 0.057, 0.06, WHITE, { at: [x, 0.36, depth + 0.14], rot: [0, Math.PI / 4, 0] }, 4);
      if (i % 3 === 1) bloom(s, x + 0.11, 0.2, depth + 0.24, 0.06, FLOWERS[i % 6]!);
    });
    for (const y of [0.1, 0.27]) s.box(width, 0.04, 0.03, WHITE, { at: [width / 2, y, depth + 0.12] }, 0.01);
  },
};
