// 地板上配合布局的大圖案：紅毯、星環、花徑、小路……照每個場景的預設座位來畫，只是畫在地上，不擋路。
import type { DecorId } from '../decors.ts';
import { KINDS } from '../furniture.ts';
import { CLOSER, DOOR, KITCHEN, boxOf, roomOf, type Room } from '../layout.ts';
import { dot, noise } from './decor.ts';

type Ctx = CanvasRenderingContext2D;
type XY = readonly [number, number];
/** 用餐區從哪裡開始（吧台前面） */
const TOP = KITCHEN + 1.95;

interface Seat {
  x: number;
  y: number;
  flip: boolean;
}

const seatsOf = (room: Room): Seat[] =>
  room.items.filter((i) => KINDS[i.kind].seat).map((i) => {
    const [x0, y0, x1, y1] = boxOf(i);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, flip: i.flip };
  });
const average = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** 通過每個點的平滑曲線 */
function curve(ctx: Ctx, points: XY[]): void {
  ctx.beginPath();
  ctx.moveTo(...points[0]!);
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)]!, points[i]!, points[i + 1]!, points[Math.min(points.length - 1, i + 2)]!];
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 5, p1[1] + (p2[1] - p0[1]) / 5, p2[0] - (p3[0] - p1[0]) / 5, p2[1] - (p3[1] - p1[1]) / 5, p2[0], p2[1]);
  }
}

function strokes(ctx: Ctx, draw: () => void, lines: [string, number][]): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [color, width] of lines) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    draw();
    ctx.stroke();
  }
}

function heart(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.5);
  ctx.bezierCurveTo(x - w * 0.72, y + h * 0.02, x - w * 0.5, y - h * 0.72, x, y - h * 0.26);
  ctx.bezierCurveTo(x + w * 0.5, y - h * 0.72, x + w * 0.72, y + h * 0.02, x, y + h * 0.5);
}

function starAt(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const [a, k] = [-Math.PI / 2 + (i * Math.PI) / 5, i % 2 ? r * 0.45 : r];
    ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  ctx.closePath();
}

const oval = (ctx: Ctx, x: number, y: number, rx: number, ry: number) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
};

/** 一叢小花 */
function flowers(ctx: Ctx, x: number, y: number, seed: number, colors: string[]): void {
  for (let k = 0; k < 5; k++) dot(ctx, x + (noise(seed + k) - 0.5) * 0.36, y + (noise(seed + k + 40) - 0.5) * 0.3, 0.08, k % 2 ? '#6fb04e' : '#8bc765');
  for (let k = 0; k < 3; k++) {
    const [fx, fy] = [x + (noise(seed + k + 70) - 0.5) * 0.34, y + (noise(seed + k + 90) - 0.5) * 0.28];
    for (let p = 0; p < 5; p++) dot(ctx, fx + Math.cos(p * 1.257) * 0.05, fy + Math.sin(p * 1.257) * 0.05, 0.035, colors[(seed + k) % colors.length]!);
    dot(ctx, fx, fy, 0.028, '#ffe27a');
  }
}

const MARKS: Record<DecorId, (ctx: Ctx, room: Room, seats: Seat[]) => void> = {
  // 每一排座位底下一條筆直的長地帶
  city(ctx, room, seats) {
    for (const y of new Set(seats.map((s) => s.y))) {
      const row = seats.filter((s) => s.y === y);
      const [x0, x1] = [Math.min(...row.map((s) => s.x)) - 1.45, Math.max(...row.map((s) => s.x)) + 1.45];
      roundRect(ctx, x0, y - 1.08, x1 - x0, 2.16, 0.18);
      ctx.fillStyle = '#2f9c92';
      ctx.fill();
      roundRect(ctx, x0 + 0.1, y - 0.98, x1 - x0 - 0.2, 1.96, 0.12);
      ctx.fillStyle = '#fff3da';
      ctx.fill();
      roundRect(ctx, x0 + 0.16, y - 0.92, x1 - x0 - 0.32, 1.84, 0.1);
      ctx.save();
      ctx.clip();
      for (let x = x0, i = 0; x < x1; x += 0.36, i++) {
        ctx.fillStyle = i % 2 ? '#49b8ac' : '#3dab9f';
        ctx.fillRect(x, y - 1, 0.36, 2);
      }
      ctx.restore();
    }
    void room;
  },

  // 一波一波的海浪，跟著一高一低的座位走
  seaside(ctx, { width }, seats) {
    const rows = seats.length > 5 ? [seats.slice(0, seats.length / 2), seats.slice(seats.length / 2)] : [seats];
    for (const row of rows) {
      const points: XY[] = [[-1.5, row[1]!.y], ...row.map((s): XY => [s.x, s.y]), [width + 1.5, row.length % 2 ? row[1]!.y : row[0]!.y]];
      strokes(ctx, () => curve(ctx, points), [['#ffffff', 2.36], ['#8fdcea', 2.2], ['#5cc6de', 1.84]]);
      for (const [dy, color, w] of [[-0.55, 'rgba(255, 255, 255, .75)', 0.06], [-0.1, 'rgba(190, 240, 250, .9)', 0.05], [0.42, 'rgba(255, 255, 255, .6)', 0.06]] as const) {
        strokes(ctx, () => curve(ctx, points.map(([x, y]): XY => [x, y + dy])), [[color, w]]);
      }
    }
    for (let i = 0; i < width * 1.2; i++) {
      const [x, y, r] = [noise(i + 5) * width, TOP + 0.6 + noise(i + 65) * 8, 0.09];
      ctx.fillStyle = ['#ff8f7a', '#ffd166', '#ffffff'][i % 3]!;
      if (i % 3) starAt(ctx, x, y, r * 1.3);
      else oval(ctx, x, y, r, r * 0.8);
      ctx.fill();
    }
  },

  // 每一對座位底下一顆大愛心
  sweets(ctx, room, seats) {
    const hearts: { x: number; y: number; w: number }[] = [];
    for (let i = 0; i < seats.length; i += 2) {
      const [a, b] = [seats[i]!, seats[i + 1]];
      hearts.push(b ? { x: (a.x + b.x) / 2, y: a.y, w: 6 } : { x: a.x, y: a.y, w: 3.4 });
    }
    for (const { x, y, w } of hearts) {
      const at = Math.min(y, room.depth - 1.4);
      const h = w === 6 ? 3.7 : 2.7;
      heart(ctx, x, at + 0.06, w * 1.07, h * 1.09);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      heart(ctx, x, at, w, h);
      ctx.fillStyle = '#ff7f9f';
      ctx.fill();
      heart(ctx, x, at - 0.02, w * 0.9, h * 0.88);
      ctx.setLineDash([0.14, 0.12]);
      strokes(ctx, () => heart(ctx, x, at - 0.02, w * 0.9, h * 0.88), [['#ffffff', 0.05]]);
      ctx.setLineDash([]);
    }
  },

  // 星球繞著中間的舞台轉
  stars(ctx, { axis, depth, level }, seats) {
    const big = level > 1;
    const cy = big ? average(seats.map((s) => s.y)) : 9.7 - CLOSER;
    const rx = Math.max(...seats.map((s) => Math.abs(s.x - axis)));
    const ry = big ? (Math.max(...seats.map((s) => s.y)) - Math.min(...seats.map((s) => s.y))) / 2 : cy - Math.min(...seats.map((s) => s.y));
    ctx.fillStyle = 'rgba(58, 60, 150, .5)';
    oval(ctx, axis, cy, rx + 1.5, ry + 1.15);
    ctx.fill();
    for (const [k, color, w] of [[1.12, '#ffe08a', 0.09], [0.86, '#ffffff', 0.05], [0.62, '#ffb8dc', 0.07]] as const) {
      if (k < 0.8) ctx.setLineDash([0.3, 0.18]);
      strokes(ctx, () => oval(ctx, axis, cy, rx * k + 0.3, ry * k + 0.25), [[color, w]]);
      ctx.setLineDash([]);
    }
    for (let i = 0; i < 9; i++) {
      const [a, k] = [i * 2.4 + 0.5, [1.12, 0.86, 0.62][i % 3]!];
      const [x, y] = [axis + Math.cos(a) * (rx * k + 0.3), cy + Math.sin(a) * (ry * k + 0.25)];
      if (y > depth - 0.1) continue;
      dot(ctx, x, y, 0.2 - (i % 3) * 0.03, ['#ffd166', '#9fe8ff', '#ff9ecb'][i % 3]!);
      dot(ctx, x - 0.05, y - 0.05, 0.06, 'rgba(255, 255, 255, .8)');
    }
    // 舞台
    const [sx, sy] = big ? [2.5, 1.35] : [1.75, 1.25];
    for (const [color, grow] of [['#ffd94a', 0.14], ['#4b46a8', 0], ['#5d57c4', -0.18]] as const) {
      oval(ctx, axis, cy, sx + grow, sy + grow);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.fillStyle = '#ffe58a';
    starAt(ctx, axis, cy + 0.05, big ? 1 : 0.8);
    ctx.fill();
  },

  // 一條斜斜的泥土小路，踏石沿路排開
  forest(ctx, { width, depth, level }, seats) {
    const upper = level > 1 ? seats.slice(0, seats.length / 2) : seats;
    const lower = level > 1 ? seats.slice(seats.length / 2) : null;
    const [a, b] = [upper[0]!, upper.at(-1)!];
    const slope = (b.y - a.y) / (b.x - a.x);
    // 兩排座位的中間；小店面只有一排，小路就在它前面
    const middle = lower ? (average(upper.map((s) => s.y - slope * s.x)) + average(lower.map((s) => s.y - slope * s.x))) / 2 : a.y - slope * a.x + 1.75;
    const at = (x: number): XY => [x, slope * x + middle + Math.sin(x * 1.1) * 0.12];
    const from = lower ? 0 : (depth - 0.2 - middle) / slope;
    const points: XY[] = [];
    if (lower) points.push([-0.6, DOOR.y]);
    for (let x = Math.max(lower ? 1.4 : 0, from); x <= width + 1; x += 1.5) points.push(at(x));
    strokes(ctx, () => curve(ctx, points), [['rgba(92, 158, 70, .85)', 1.75], ['#8bc765', 1.55], ['#a8794a', 1.25], ['#c99a66', 1.08]]);
    for (let i = 0; i < points.length * 3; i++) {
      const t = (i / (points.length * 3)) * (points.length - 1);
      const [p, q] = [points[Math.floor(t)]!, points[Math.min(points.length - 1, Math.floor(t) + 1)]!];
      const [x, y] = [p[0] + (q[0] - p[0]) * (t % 1), p[1] + (q[1] - p[1]) * (t % 1) + (i % 2 ? 0.17 : -0.17)];
      oval(ctx, x, y + 0.03, 0.27, 0.19);
      ctx.fillStyle = '#8d6b48';
      ctx.fill();
      oval(ctx, x, y, 0.26, 0.18);
      ctx.fillStyle = ['#e9dcc6', '#d9cbb4', '#f1e6d2'][i % 3]!;
      ctx.fill();
    }
    points.forEach(([x, y], i) => {
      flowers(ctx, x + 0.35, y - 0.78, i * 7, ['#ffffff', '#ffb3cf', '#ffd166']);
      flowers(ctx, x - 0.3, y + 0.78, i * 11 + 3, ['#ffd166', '#c9b5ff', '#ffffff']);
    });
  },

  // 左邊是耙出波紋的白砂庭院，右邊每一組座位都有自己的包廂
  tea(ctx, { depth }, seats) {
    const wall = Math.min(...seats.filter((s) => s.x > 7).map((s) => s.x)) - 1.62;
    const [x0, y0, w] = [1.75, TOP + 0.75, wall - 1.95];
    const h = (seats.some((s) => s.x < 7) ? depth - 2.1 : depth - 0.25) - y0;
    roundRect(ctx, x0, y0, w, h, 0.25);
    ctx.fillStyle = '#6d6a62';
    ctx.fill();
    roundRect(ctx, x0 + 0.1, y0 + 0.1, w - 0.2, h - 0.2, 0.2);
    ctx.fillStyle = '#f3efe4';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(150, 142, 122, .55)';
    ctx.lineWidth = 0.035;
    for (let y = y0; y < y0 + h; y += 0.17) {
      ctx.beginPath();
      for (let x = x0; x <= x0 + w; x += 0.2) ctx.lineTo(x, y + Math.sin(x * 1.7) * 0.06);
      ctx.stroke();
    }
    // 石頭和苔蘚，外面一圈圈波紋
    for (const [kx, ky, r] of [[0.52, 0.42, 0.95], [0.18, 0.78, 0.5], [0.85, 0.82, 0.62]] as const) {
      const [x, y] = [x0 + w * kx, y0 + h * ky];
      oval(ctx, x, y, r + 0.36, (r + 0.36) * 0.72);
      ctx.fillStyle = '#f3efe4';
      ctx.fill();
      for (let k = 0; k < 4; k++) {
        oval(ctx, x, y, r + k * 0.12, (r + k * 0.12) * 0.72);
        ctx.stroke();
      }
      oval(ctx, x, y, r * 0.86, r * 0.6);
      ctx.fillStyle = '#86a860';
      ctx.fill();
      oval(ctx, x - r * 0.2, y, r * 0.42, r * 0.3);
      ctx.fillStyle = '#8c8a84';
      ctx.fill();
    }
    ctx.restore();
    // 從門口走進來的踏石
    for (let i = 0; i < 6; i++) {
      const [x, y] = [0.4 + i * (wall - 0.6) / 5.4, DOOR.y + 0.45 + (i % 2 ? 0.16 : -0.12)];
      oval(ctx, x, y + 0.03, 0.36, 0.24);
      ctx.fillStyle = '#77736a';
      ctx.fill();
      oval(ctx, x, y, 0.34, 0.22);
      ctx.fillStyle = i % 2 ? '#c4bfb2' : '#b3aea1';
      ctx.fill();
    }
    for (const { x, y } of seats) {
      const [left, top] = [x - 1.5, Math.max(TOP + 0.5, y - 1.02)];
      const high = Math.min(depth - 0.06, y + 1.02) - top;
      ctx.fillStyle = '#5c3b24';
      ctx.fillRect(left, top, 3, high);
      ctx.fillStyle = '#c9d48e';
      ctx.fillRect(left + 0.09, top + 0.09, 2.82, high - 0.18);
      ctx.fillStyle = 'rgba(120, 130, 70, .28)';
      for (let k = top + 0.14; k < top + high - 0.12; k += 0.07) ctx.fillRect(left + 0.09, k, 2.82, 0.012);
      ctx.fillStyle = '#2f4f3f';
      for (const k of [left + 1, left + 1.94]) ctx.fillRect(k, top + 0.09, 0.07, high - 0.18);
    }
  },

  // 一對座位就是一朵雲，雲和雲之間有彩虹橋
  sky(ctx, _room, seats) {
    const islands: { x: number; y: number; w: number }[] = [];
    for (let i = 0; i < seats.length; i += 2) {
      const [a, b] = [seats[i]!, seats[i + 1]];
      islands.push(b ? { x: (a.x + b.x) / 2, y: a.y, w: 2.75 } : { x: a.x, y: a.y, w: 1.5 });
    }
    ctx.fillStyle = 'rgba(120, 190, 245, .35)';
    ctx.fillRect(0, TOP, 40, 20);
    const bridge = [...islands].sort((p, q) => p.x - q.x);
    for (const [i, from] of bridge.slice(0, -1).entries()) {
      const to = bridge[i + 1]!;
      ['#ff9fb2', '#ffd58a', '#fff3a6', '#a8ecc4', '#9fd4ff', '#d0bcff'].forEach((color, k) => {
        const dy = (k - 2.5) * 0.13;
        ctx.lineCap = 'butt';
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.14;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y + dy);
        ctx.bezierCurveTo((from.x + to.x) / 2, from.y + dy, (from.x + to.x) / 2, to.y + dy, to.x, to.y + dy);
        ctx.stroke();
      });
    }
    for (const [grow, dy, color] of [[0.1, 0.16, '#8fc4ee'], [0, 0, '#ffffff']] as const) {
      ctx.fillStyle = color;
      for (const { x, y, w } of islands) {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          oval(ctx, x + Math.cos(a) * w * 0.86, y + dy + Math.sin(a) * 0.82, 0.55 + noise(i + w) * 0.22 + grow, 0.42 + noise(i + 9) * 0.16 + grow);
          ctx.fill();
        }
        oval(ctx, x, y + dy, w + grow, 1.05 + grow);
        ctx.fill();
      }
    }
  },

  // 十字形的石板路，四個角落是草地和花圃
  garden(ctx, { width, depth, axis }, seats) {
    const middle = (TOP + 0.65 + depth) / 2;
    const half = 0.95;
    const beds: [number, number, number, number][] = [
      [1.75, TOP + 0.55, axis - half, middle - half * 0.8], [axis + half, TOP + 0.55, width - 0.15, middle - half * 0.8],
      [1.75, middle + half * 0.8, axis - half, depth - 0.12], [axis + half, middle + half * 0.8, width - 0.15, depth - 0.12],
    ];
    for (const [i, [x0, y0, x1, y1]] of beds.entries()) {
      roundRect(ctx, x0, y0, x1 - x0, y1 - y0, 0.4);
      ctx.fillStyle = '#f4ead2';
      ctx.fill();
      roundRect(ctx, x0 + 0.1, y0 + 0.1, x1 - x0 - 0.2, y1 - y0 - 0.2, 0.32);
      ctx.fillStyle = '#8ccc68';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(126, 190, 92, .8)';
      for (let x = x0; x < x1; x += 1) ctx.fillRect(x, y0, 0.5, y1 - y0);
      ctx.restore();
      const count = Math.floor((x1 - x0) / 0.55);
      for (let k = 0; k <= count; k++) {
        const x = x0 + 0.3 + (k * (x1 - x0 - 0.6)) / count;
        flowers(ctx, x, i < 2 ? y1 - 0.28 : y0 + 0.28, k * 5 + i * 31, ['#ff8fb1', '#ffffff', '#ffd94a', '#c79bff']);
      }
    }
    const slab = (x: number, y: number, w: number, h: number, i: number) => {
      roundRect(ctx, x + 0.03, y + 0.03, w - 0.06, h - 0.06, 0.08);
      ctx.fillStyle = ['#f3e8d4', '#e8dac2', '#dccdb4', '#efe2cb'][Math.floor(noise(i) * 4)]!;
      ctx.fill();
    };
    ctx.fillStyle = '#a99c82';
    ctx.fillRect(axis - half + 0.12, TOP, half * 2 - 0.24, depth - TOP);
    ctx.fillRect(0, middle - half * 0.68, width, half * 1.36);
    for (let y = TOP, i = 0; y < depth; y += 0.42, i++) for (let k = 0; k < 3; k++) slab(axis - 0.83 + k * 0.553 + (i % 2 ? 0 : 0), y, 0.553, 0.42, i * 3 + k);
    for (let x = 0, i = 0; x < width; x += 0.55, i++) for (let k = 0; k < 3; k++) slab(x, middle - 0.645 + k * 0.43, 0.55, 0.43, i * 5 + k + 200);
    for (const [r, color] of [[1.55, '#a99c82'], [1.45, '#f3e8d4'], [1.1, '#e2a06e'], [0.95, '#f7eedb']] as const) dot(ctx, axis, middle, r, color);
    for (let i = 0; i < 12; i++) dot(ctx, axis + Math.cos((i * Math.PI) / 6) * 1.27, middle + Math.sin((i * Math.PI) / 6) * 1.27, 0.09, i % 2 ? '#ff8fb1' : '#8ccc68');
    void seats;
  },

  // 每一圈座位中間一張編織的大圓毯
  winter(ctx, { level, depth }, seats) {
    const rings = level > 1 ? [seats.slice(0, seats.length / 2), seats.slice(seats.length / 2)] : [seats];
    for (const ring of rings) {
      const [xs, ys] = [ring.map((s) => s.x), ring.map((s) => s.y)];
      const [x, y] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      const [rx, ry] = [(Math.max(...xs) - Math.min(...xs)) / 2 + 0.7, (Math.max(...ys) - Math.min(...ys)) / 2 + 0.55];
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, TOP, 40, depth - TOP);
      ctx.clip();
      for (const [i, color] of ['#fff6e2', '#c8323c', '#fff6e2', '#2f7d4f', '#fff6e2', '#c8323c', '#f3d9a4', '#c8323c'].entries()) {
        const k = 1 - i * 0.115;
        oval(ctx, x, y, rx * k, ry * k);
        ctx.fillStyle = color;
        ctx.fill();
      }
      // 雪花
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.07;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const p = (r: number, off = 0): XY => [x + Math.cos(a + off) * r * rx * 0.2, y + Math.sin(a + off) * r * ry * 0.2];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(...p(1));
        ctx.moveTo(...p(0.9, 0.35));
        ctx.lineTo(...p(0.6));
        ctx.lineTo(...p(0.9, -0.35));
        ctx.stroke();
      }
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        dot(ctx, x + Math.cos(a) * rx * 0.94, y + Math.sin(a) * ry * 0.94, 0.07, i % 2 ? '#c8323c' : '#2f7d4f');
      }
      ctx.restore();
    }
  },

  // 從門口進來，轉上中間直通吧台的紅毯
  magic(ctx, { axis, depth }) {
    const runner = (x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = '#7a1631';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#ffd35a';
      ctx.fillRect(x + 0.1, y + 0.1, w - 0.2, h - 0.2);
      ctx.fillStyle = '#c62a4e';
      ctx.fillRect(x + 0.18, y + 0.18, w - 0.36, h - 0.36);
    };
    runner(-0.3, DOOR.y - 0.55, axis + 0.3, 1.1);
    runner(axis - 1.05, TOP, 2.1, depth - TOP + 0.4);
    ctx.fillStyle = '#c62a4e';
    ctx.fillRect(axis - 1.1, DOOR.y - 0.37, 0.5, 0.74);
    ctx.fillStyle = '#ffd35a';
    const gem = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r * 0.7, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r * 0.7, y);
      ctx.fill();
    };
    for (let y = TOP + 0.7; y < depth; y += 1.15) {
      gem(axis, y, 0.34);
      for (const side of [-0.6, 0.6]) gem(axis + side, y + 0.57, 0.14);
    }
    for (let x = 0.5; x < axis - 1.2; x += 0.9) gem(x, DOOR.y, 0.17);
  },
};

/** 畫在裝潢地板上面、廚房地板下面 */
export function floorMarks(ctx: Ctx, { level, style }: Room): void {
  const room = roomOf(level, style);
  ctx.save();
  MARKS[style](ctx, room, seatsOf(room));
  ctx.restore();
}
