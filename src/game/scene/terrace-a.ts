// 露台的造型（上）：城市、海邊、甜點屋、星空、森林。下半在 terrace-b.ts，組起來在 terrace.ts。
// 每個場景的地板、圍欄、後面的大門、陽傘和座位都是自己的外形。
import * as THREE from 'three';
import type { DecorId } from '../decors.ts';
import { noise } from './decor.ts';
import { turn } from './food-parts.ts';
import { GOLD, WHITE, crescent, disc, heart, ring, star } from './parts.ts';
import { Shape } from './shape.ts';

type Ctx = CanvasRenderingContext2D;

export interface TerraceLook {
  /** 畫地板；左上角是 (0, 0)，單位和店內一樣 */
  floor(ctx: Ctx, w: number, d: number): void;
  /** 一公尺長的圍欄，沿著 x 排，中心在原點，最高大約 0.55 */
  fence(s: Shape, glow: Shape, i: number): void;
  /** 露台最後面的大裝飾，中心在原點，總寬 w */
  gate(s: Shape, glow: Shape, w: number): void;
  /** 陽傘，插在原點 */
  parasol(s: Shape, glow: Shape): void;
  /** 一組戶外座位：椅子中心在 x -1.05、桌面高 0.69、對面的小凳在 (0.72, 0.15) */
  seat(s: Shape): void;
}

/** 圓頂的傘面：count 片，一片一種顏色 */
function canopy(s: Shape, r: number, y: number, h: number, colors: readonly string[], count = 8): void {
  const step = (Math.PI * 2) / count;
  for (let i = 0; i < count; i++) s.add(new THREE.SphereGeometry(r, 6, 7, i * step, step, 0, 1.45), colors[i % colors.length]!, { at: [0, y - r * 0.05, 0], scale: [1, h / r, 1] });
}

const pole = (s: Shape, color: string, h: number, r = 0.045) => s.tube(r, r, h, color, {}, 10);

/** 圓桌：桌面和一根桌腳 */
function roundTable(s: Shape, top: string, edge: string, leg: string): void {
  s.tube(0.5, 0.5, 0.05, edge, { at: [0, 0.62, 0] }, 26).tube(0.46, 0.46, 0.065, top, { at: [0, 0.625, 0] }, 26);
  s.tube(0.045, 0.06, 0.6, leg, {}, 10).tube(0.08, 0.27, 0.06, leg, {}, 16);
}

export const TERRACES_A: Record<Extract<DecorId, 'city' | 'seaside' | 'sweets' | 'stars' | 'forest'>, TerraceLook> = {
  // ---------- 城市：巴黎街邊咖啡座 ----------
  city: {
    floor(ctx, w, d) {
      // 扇形的小石磚
      ctx.fillStyle = '#b98f86';
      ctx.fillRect(0, 0, w, d);
      const r = 0.5;
      for (let row = -1; row * r * 0.5 < d + r; row++) {
        for (let col = -1; col * r * 2 < w + r * 2; col++) {
          const [cx, cy] = [col * r * 2 + (row % 2 ? r : 0), row * r * 0.5];
          for (let k = 4; k >= 1; k--) {
            ctx.fillStyle = ['#efd9cb', '#dfbfb0', '#f6e6da', '#d3ada0'][(k + row + 8) % 4]!;
            ctx.beginPath();
            ctx.arc(cx, cy, (r * k) / 4, 0, Math.PI);
            ctx.fill();
            ctx.strokeStyle = '#b98f86';
            ctx.lineWidth = 0.018;
            ctx.stroke();
            for (let j = 1; j < k * 2 + 1; j++) {
              const a = (j / (k * 2 + 1)) * Math.PI;
              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(a) * ((r * (k - 1)) / 4), cy + Math.sin(a) * ((r * (k - 1)) / 4));
              ctx.lineTo(cx + Math.cos(a) * ((r * k) / 4), cy + Math.sin(a) * ((r * k) / 4));
              ctx.stroke();
            }
          }
        }
      }
    },
    fence(s, glow, i) {
      const iron = '#2f3a52';
      for (const y of [0.1, 0.44]) s.box(1, 0.03, 0.03, iron, { at: [0, y, 0] }, 0);
      for (const x of [-0.5, 0.5]) s.tube(0.03, 0.035, 0.52, iron, { at: [x, 0, 0] }, 8).ball(0.045, 0.045, 0.045, GOLD, { at: [x, 0.55, 0] }, 8);
      // 捲捲的鐵花
      for (const x of [-0.25, 0.25]) {
        s.ring(0.1, 0.014, iron, { at: [x - 0.07, 0.32, 0] }, Math.PI * 1.5);
        s.ring(0.1, 0.014, iron, { at: [x + 0.07, 0.22, 0], rot: [0, 0, Math.PI] }, Math.PI * 1.5);
      }
      if (i % 2) return;
      // 掛在欄杆上的花箱
      s.box(0.72, 0.13, 0.15, '#8a4b2a', { at: [0, 0.38, 0.06] }, 0.03);
      for (let k = 0; k < 6; k++) s.ball(0.075, 0.065, 0.07, ['#ff5c74', '#ffffff', '#ff8fb0'][k % 3]!, { at: [-0.29 + k * 0.116, 0.56 + (k % 2) * 0.025, 0.06] }, 8);
      for (let k = 0; k < 5; k++) s.ball(0.05, 0.08, 0.05, '#3fae5a', { at: [-0.28 + k * 0.14, 0.42, 0.14] }, 7);
      glow.ball(0.001, 0.001, 0.001, WHITE, {}, 4);
    },
    gate(s, glow, w) {
      const iron = '#2f3a52';
      const half = w / 2 - 0.15;
      for (const side of [-1, 1]) {
        s.box(0.42, 0.34, 0.42, '#efe3d2', { at: [side * half, 0, 0] }, 0.04).tube(0.045, 0.06, 1.75, iron, { at: [side * half, 0.34, 0] }, 10);
        s.ball(0.3, 0.26, 0.26, '#43b05c', { at: [side * half, 0.52, 0] }, 12);
        for (let k = 0; k < 5; k++) s.ball(0.06, 0.06, 0.06, k % 2 ? '#ff5c74' : WHITE, { at: [side * half + Math.cos(k * 1.3) * 0.24, 0.56 + (k % 3) * 0.06, 0.18] }, 7);
        s.box(0.24, 0.05, 0.24, iron, { at: [side * half, 2.42, 0] }, 0.01).tube(0.02, 0.15, 0.12, iron, { at: [side * half, 2.46, 0] }, 6);
        glow.box(0.17, 0.26, 0.17, WHITE, { at: [side * half, 2.12, 0] }, 0.03);
      }
      // 垂下來的燈串
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        const y = 2.1 - Math.sin(t * Math.PI) * 0.42;
        const x = -half + t * half * 2;
        s.box((half * 2) / 10, 0.014, 0.014, iron, { at: [x, y + 0.07, 0], rot: [0, 0, -Math.cos(t * Math.PI) * 0.36] }, 0);
        if (k > 0 && k < 10) glow.ball(0.06, 0.075, 0.06, WHITE, { at: [x, y, 0] }, 9);
      }
      // 小黑板
      s.box(0.62, 0.84, 0.05, '#8a5a3b', { at: [0, 0, 0.05], rot: [-0.16, 0, 0] }, 0.03).box(0.5, 0.66, 0.055, '#2e4a42', { at: [0, 0.1, 0.055], rot: [-0.16, 0, 0] }, 0.01);
      s.tube(0.1, 0.075, 0.14, WHITE, { at: [-0.02, 0.38, 0.03], rot: [-0.16, 0, 0] }, 12).ring(0.05, 0.014, WHITE, { at: [0.1, 0.45, 0.02] });
      for (const y of [0.2, 0.27]) s.box(0.34, 0.025, 0.06, '#ffe3a8', { at: [0, y, 0.055 - y * 0.16], rot: [-0.16, 0, 0] }, 0);
    },
    parasol(s) {
      pole(s, '#8a5a3b', 2.3);
      s.box(0.5, 0.1, 0.5, '#efe3d2', {}, 0.04);
      canopy(s, 1, 1.95, 0.5, ['#ff5c74', WHITE]);
      // 波浪邊，顏色跟著傘面
      ring(16, (a, i) => {
        const b = a + Math.PI / 16;
        s.ball(0.17, 0.12, 0.03, Math.floor(i / 2) % 2 ? WHITE : '#ff5c74', { at: [-Math.cos(b) * 0.98, 1.98, Math.sin(b) * 0.98], rot: [0, b + Math.PI / 2, 0] }, 8);
      });
      s.ball(0.06, 0.09, 0.06, GOLD, { at: [0, 2.48, 0] }, 10);
    },
    seat(s) {
      const cane = '#d99a4e';
      // 藤編雙人椅：彎彎的椅背
      s.box(0.62, 0.09, 1.5, '#fff0d8', { at: [-0.98, 0.39, 0] }, 0.04).box(0.66, 0.05, 1.56, cane, { at: [-0.98, 0.35, 0] }, 0.02);
      for (const z of [-0.39, 0.39]) {
        s.ring(0.36, 0.035, cane, { at: [-1.3, 0.55, z], rot: [0, Math.PI / 2, 0], scale: [1, 1.25, 1] }, Math.PI);
        s.ring(0.2, 0.022, '#b9763a', { at: [-1.3, 0.55, z], rot: [0, Math.PI / 2, 0], scale: [1, 1.4, 1] }, Math.PI);
        for (let k = 0; k < 6; k++) s.box(0.03, 0.52, 0.022, k % 2 ? '#ff5c74' : '#fff0d8', { at: [-1.3, 0.42, z - 0.24 + k * 0.096] }, 0);
      }
      for (const x of [-1.24, -0.72]) for (const z of [-0.7, 0.7]) s.tube(0.03, 0.025, 0.36, cane, { at: [x, 0, z] }, 8);
      // 大理石小圓桌
      roundTable(s, '#fbf7f4', '#b98f5a', '#2f3a52');
      for (const [x, z, a] of [[-0.15, 0.1, 0.5], [0.12, -0.15, 1.2], [0.1, 0.22, 0.2]] as const) s.box(0.34, 0.004, 0.012, '#d9d0cd', { at: [x, 0.69, z], rot: [0, a, 0] }, 0);
      // 圓背小椅
      const [x, z] = [0.74, 0.14];
      s.tube(0.23, 0.23, 0.07, '#ff5c74', { at: [x, 0.39, z] }, 18).tube(0.24, 0.24, 0.03, cane, { at: [x, 0.36, z] }, 18);
      s.ring(0.22, 0.026, cane, { at: [x + 0.2, 0.46, z], rot: [0, Math.PI / 2, 0], scale: [1, 1.35, 1] }, Math.PI);
      ring(4, (a) => s.tube(0.022, 0.02, 0.37, cane, { at: [x + Math.cos(a + 0.78) * 0.18, 0, z + Math.sin(a + 0.78) * 0.18] }, 7));
    },
  },

  // ---------- 海邊：漂流木和救生圈 ----------
  seaside: {
    floor(ctx, w, d) {
      // 斜斜的漂流木板，邊緣露出沙子
      ctx.fillStyle = '#f7dfa6';
      ctx.fillRect(0, 0, w, d);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0.18, w - 0.22, d - 0.36);
      ctx.clip();
      ctx.translate(0, 0);
      ctx.rotate(-0.5);
      for (let i = -14; i * 0.34 < d + 6; i++) {
        ctx.fillStyle = ['#d8b98c', '#c9a878', '#e3c9a0', '#bf9c6d'][(i + 28) % 4]!;
        ctx.fillRect(-8, i * 0.34, 20, 0.32);
        ctx.fillStyle = 'rgba(120, 85, 50, .35)';
        for (let k = 0; k < 8; k++) ctx.fillRect(-7 + k * 2.1 + (i % 3) * 0.7, i * 0.34 + 0.13, 0.7, 0.02);
      }
      ctx.restore();
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = i % 3 ? '#ffffff' : '#ff9e7a';
        ctx.beginPath();
        ctx.ellipse(w - 0.05 - noise(i) * 0.14, noise(i + 40) * d, 0.03, 0.022, noise(i + 9) * 3, 0, 7);
        ctx.fill();
      }
    },
    fence(s, _glow, i) {
      // 木樁和垂下來的麻繩
      for (const x of [-0.5, 0]) {
        s.tube(0.055, 0.07, 0.5 + noise(i * 2 + (x ? 1 : 0)) * 0.08, '#b98552', { at: [x, 0, 0] }, 9).tube(0.075, 0.075, 0.05, WHITE, { at: [x, 0.36, 0] }, 10);
      }
      for (const from of [-0.5, 0]) for (const [y, drop] of [[0.42, 0.12], [0.22, 0.08]] as const) for (let k = 0; k < 4; k++) {
        const t = (k + 0.5) / 4;
        s.tube(0.018, 0.018, 0.135, '#f3e2bd', { at: [from + (k / 4) * 0.5, y - Math.sin((k / 4) * Math.PI) * drop, 0], rot: [0, 0, -Math.PI / 2 - Math.cos(t * Math.PI) * drop * 5] }, 6);
      }
      if (i % 3 !== 1) return;
      s.ring(0.19, 0.06, WHITE, { at: [-0.25, 0.27, 0.07] });
      for (let k = 0; k < 4; k++) s.ring(0.19, 0.064, '#ff5a4f', { at: [-0.25, 0.27, 0.07], rot: [0, 0, k * 1.571 + 0.5] }, 0.6);
    },
    gate(s, _glow, w) {
      // 一排衝浪板靠在架子上
      const boards = [['#ff6b6b', '#ffe27a', 1.9], ['#2f9fd0', '#ffffff', 2.15], ['#ffd23f', '#ff8a5c', 1.75], ['#2dbfae', '#fff3c9', 2.05]] as const;
      s.box(w - 0.7, 0.08, 0.1, '#b98552', { at: [0, 0.95, -0.02] }, 0.02);
      for (const side of [-1, 1]) s.tube(0.06, 0.08, 1.35, '#b98552', { at: [side * (w / 2 - 0.35), 0, -0.02] }, 9);
      boards.forEach(([color, stripe, h], i) => {
        const x = (i - 1.5) * 0.62 - 0.1;
        const lean = (i - 1.5) * -0.04;
        s.ball(0.24, h / 2, 0.045, color, { at: [x, h / 2, 0.08], rot: [-0.08, 0, lean] }, 18);
        s.ball(0.07, h / 2 - 0.12, 0.052, stripe, { at: [x, h / 2, 0.083], rot: [-0.08, 0, lean] }, 14);
        s.ball(0.12, 0.08, 0.055, WHITE, { at: [x, h * 0.68, 0.085], rot: [-0.08, 0, lean] }, 10);
      });
      // 船舵
      const [x, y] = [w / 2 - 0.42, 1.45];
      s.ring(0.27, 0.035, '#8a5a3b', { at: [x, y, 0.05] });
      s.ball(0.07, 0.07, 0.06, GOLD, { at: [x, y, 0.06] }, 10);
      ring(8, (a) => s.tube(0.018, 0.026, 0.4, '#8a5a3b', { at: [x, y, 0.05], rot: [0, 0, a] }, 6));
      // 大貝殼
      ring(5, (_, i) => s.ball(0.09, 0.3 - Math.abs(i - 2) * 0.03, 0.06, i % 2 ? '#ffc9b8' : '#ffe2d6', { at: [-w / 2 + 0.35 + (i - 2) * 0.09, 0.24, 0.35], rot: [-0.2, 0, (i - 2) * -0.3] }, 9));
    },
    parasol(s) {
      // 茅草傘：三層亂亂的草
      const trunk = ['#b07a48', '#c08a56'];
      for (let i = 0; i < 6; i++) s.tube(0.06, 0.08, 0.36, trunk[i % 2]!, { at: [0, i * 0.35, 0] }, 9);
      for (const [r, y, count, color] of [[0.98, 1.86, 20, '#d8ab5c'], [0.7, 2.06, 16, '#e8c27a'], [0.42, 2.26, 12, '#f3d694']] as const) {
        ring(count, (a, i) => s.ball(r * 0.5, 0.035, 0.12, i % 3 ? color : '#c4944a', { at: [Math.cos(a) * r * 0.55, y + (i % 2) * 0.03, -Math.sin(a) * r * 0.55], rot: [0, a, -0.55 - noise(i) * 0.16] }, 7));
      }
      s.tube(0.03, 0.14, 0.26, '#c4944a', { at: [0, 2.34, 0] }, 9);
      s.ring(0.09, 0.025, '#ff6b6b', { at: [0, 2.42, 0], rot: [Math.PI / 2, 0, 0] });
    },
    seat(s) {
      // 沙灘帆布椅
      const wood = '#e3c9a0';
      for (const z of [-0.45, 0.45]) {
        for (let k = 0; k < 5; k++) s.box(0.2, 0.03, 0.72, k % 2 ? WHITE : '#2f9fd0', { at: [-0.74 - k * 0.12, 0.42 - Math.sin(k * 0.8) * 0.02, z], rot: [0, 0, -0.06] }, 0.01);
        for (let k = 0; k < 4; k++) s.box(0.03, 0.19, 0.72, k % 2 ? WHITE : '#2f9fd0', { at: [-1.3 - k * 0.055, 0.42 + k * 0.17, z], rot: [0, 0, 0.32] }, 0.01);
        for (const dz of [-0.38, 0.38]) {
          s.box(0.045, 0.98, 0.045, wood, { at: [-1.16, 0.08, z + dz], rot: [0, 0, 0.32] }, 0.01).box(0.7, 0.045, 0.045, wood, { at: [-0.98, 0.36, z + dz] }, 0.01).box(0.045, 0.52, 0.045, wood, { at: [-0.86, 0, z + dz], rot: [0, 0, -0.25] }, 0.01);
        }
        s.ball(0.07, 0.11, 0.24, '#ffd23f', { at: [-1.38, 0.95, z], rot: [0, 0, 0.32] }, 10);
      }
      // 木桶桌
      turn(s, [[0, 0], [0.3, 0], [0.38, 0.3], [0.31, 0.6], [0, 0.6]], '#c08a56', [0, 0, 0]);
      for (const y of [0.13, 0.46]) s.ring(0.35, 0.022, '#7d8aa0', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
      s.tube(0.5, 0.5, 0.06, '#e3c9a0', { at: [0, 0.625, 0] }, 24).ring(0.49, 0.025, '#f3e2bd', { at: [0, 0.655, 0], rot: [Math.PI / 2, 0, 0] });
      // 海星坐墊的小木凳
      const [x, z] = [0.73, 0.14];
      s.tube(0.2, 0.17, 0.36, '#c9a878', { at: [x, 0, z] }, 10);
      s.put(star(0.27, 0.09, '#ff8a5c', 0.04), { at: [x, 0.41, z], rot: [Math.PI / 2, 0, 0] });
    },
  },

  // ---------- 甜點屋：鬆餅地板和杯子蛋糕 ----------
  sweets: {
    floor(ctx, w, d) {
      // 鬆餅格子，糖漿流過去
      ctx.fillStyle = '#e8a24f';
      ctx.fillRect(0, 0, w, d);
      const t = 0.58;
      for (let y = 0.06; y < d; y += t) for (let x = 0.06; x < w; x += t) {
        ctx.fillStyle = '#c97d33';
        ctx.fillRect(x, y, t - 0.12, t - 0.12);
        ctx.fillStyle = '#f7c57a';
        ctx.fillRect(x + 0.05, y + 0.07, t - 0.2, t - 0.21);
      }
      ctx.fillStyle = '#ffd9e6';
      for (const [cx, cy, r] of [[w * 0.62, d * 0.1, 0.62], [w * 0.9, d * 0.45, 0.5], [w * 0.55, d * 0.6, 0.45], [w * 0.75, d * 0.92, 0.6]] as const) {
        ctx.beginPath();
        for (let k = 0; k <= 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          const rr = r * (0.82 + noise(k % 16 + cx * 7) * 0.4);
          ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        ctx.fill();
      }
      for (let i = 0; i < w * d * 3; i++) {
        ctx.save();
        ctx.translate(noise(i) * w, noise(i + 300) * d);
        ctx.rotate(noise(i + 80) * 3);
        ctx.fillStyle = ['#ff5c8a', '#7fd6c2', '#ffffff', '#b79bf0'][i % 4]!;
        ctx.fillRect(-0.05, -0.013, 0.1, 0.026);
        ctx.restore();
      }
    },
    fence(s, _glow, i) {
      // 拐杖糖、棉花糖和餅乾條
      s.box(1, 0.08, 0.06, '#c97d33', { at: [0, 0.2, 0] }, 0.02);
      const x = -0.25;
      for (let k = 0; k < 6; k++) s.tube(0.04, 0.04, 0.075, k % 2 ? '#ff4d6d' : WHITE, { at: [x, k * 0.075, 0] }, 9);
      s.ring(0.08, 0.04, WHITE, { at: [x + 0.08, 0.45, 0] }, Math.PI).ring(0.08, 0.042, '#ff4d6d', { at: [x + 0.08, 0.45, 0], rot: [0, 0, 1] }, 0.6);
      const color = ['#ffd0e0', '#d6f2ff', '#fff3c9'][i % 3]!;
      for (const y of [0, 0.17]) s.tube(0.12, 0.12, 0.16, y ? WHITE : color, { at: [0.25, y, 0] }, 14);
      s.ball(0.09, 0.08, 0.09, '#ff4d6d', { at: [0.25, 0.4, 0] }, 10).tube(0.008, 0.008, 0.09, '#3fae5a', { at: [0.25, 0.46, 0], rot: [0, 0, -0.3] }, 5);
    },
    gate(s, _glow, w) {
      // 兩支大棒棒糖和一排甜甜圈
      for (const side of [-1, 1]) {
        const x = side * (w / 2 - 0.35);
        s.tube(0.05, 0.05, 1.4, WHITE, { at: [x, 0, 0] }, 9);
        const [a, b] = side < 0 ? ['#ff6f9c', '#fff0f5'] : ['#7fd6c2', '#fffbe8'];
        s.tube(0.5, 0.5, 0.1, a!, { at: [x, 1.8, -0.05], rot: [Math.PI / 2, 0, 0] }, 28);
        for (const [r, t] of [[0.42, 0.035], [0.28, 0.035], [0.13, 0.04]] as const) s.ring(r, t, b!, { at: [x + (r - 0.28) * 0.12, 1.8, 0.05] }, Math.PI * 1.75);
        s.put(heart(0.2, 0.08, '#ff4d6d'), { at: [x, 1.16, 0.06] });
        for (const dir of [-1, 1]) s.ball(0.16, 0.08, 0.05, '#ff4d6d', { at: [x + dir * 0.17, 1.24, 0.04], rot: [0, 0, dir * 0.4] }, 9);
      }
      // 中間是一塊大蛋糕捲
      s.tube(0.42, 0.42, 0.55, '#ffd0a0', { at: [0, 0.42, -0.2], rot: [Math.PI / 2, 0, 0] }, 24);
      for (const r of [0.36, 0.24, 0.12]) s.ring(r, 0.03, r === 0.24 ? '#ff6f9c' : WHITE, { at: [0, 0.42, 0.36] }, Math.PI * 1.8);
      for (let k = 0; k < 3; k++) s.ball(0.1, 0.09, 0.1, WHITE, { at: [0, 0.87, -0.1 + k * 0.18] }, 10).ball(0.05, 0.05, 0.05, '#ff3b5c', { at: [0, 0.97, -0.1 + k * 0.18] }, 8);
      for (const x of [-0.72, 0.72]) s.ring(0.17, 0.09, '#e8a24f', { at: [x, 0.13, 0.1], rot: [Math.PI / 2, 0, 0] }).ring(0.17, 0.075, x < 0 ? '#ff8fb0' : '#8a4b2a', { at: [x, 0.17, 0.1], rot: [Math.PI / 2, 0, 0] });
    },
    parasol(s) {
      // 倒過來看像杯子蛋糕：餅乾棒、奶油花、櫻桃
      for (let k = 0; k < 8; k++) s.tube(0.05, 0.05, 0.25, k % 2 ? '#c97d33' : '#f7c57a', { at: [0, k * 0.24, 0] }, 9);
      ring(18, (a, i) => s.ball(0.15, 0.17, 0.1, i % 2 ? '#fff0f5' : '#ff9ebd', { at: [Math.cos(a) * 0.86, 1.95, -Math.sin(a) * 0.86], rot: [0, a + Math.PI / 2, 0] }, 8));
      for (const [r, y, color] of [[0.88, 2.06, '#ffd0e0'], [0.68, 2.2, WHITE], [0.48, 2.34, '#ffd0e0'], [0.28, 2.47, WHITE]] as const) turn(s, [[0, 0.16], [r * 0.7, 0.14], [r, 0.05], [r * 0.9, -0.03], [0, 0]], color, [0, y, 0]);
      s.ball(0.12, 0.12, 0.12, '#ff2d4f', { at: [0, 2.68, 0] }, 12).tube(0.012, 0.012, 0.2, '#3fae5a', { at: [0, 2.76, 0], rot: [0, 0, -0.35] }, 5);
      for (let k = 0; k < 14; k++) s.box(0.09, 0.025, 0.025, ['#7fd6c2', '#ffd23f', '#b79bf0'][k % 3]!, { at: [Math.cos(k * 2.4) * (0.35 + (k % 3) * 0.17), 2.4 - (k % 3) * 0.11, Math.sin(k * 2.4) * (0.35 + (k % 3) * 0.17)], rot: [0, k, 0.3] }, 0.01);
    },
    seat(s) {
      // 威化餅長椅
      s.box(0.66, 0.1, 1.6, '#ffd0e0', { at: [-0.98, 0.38, 0] }, 0.05).box(0.7, 0.07, 1.64, '#e8a24f', { at: [-0.98, 0.31, 0] }, 0.02);
      s.box(0.1, 0.62, 1.6, '#e8a24f', { at: [-1.32, 0.38, 0], rot: [0, 0, 0.14] }, 0.03);
      for (let k = 0; k < 6; k++) for (const y of [0.5, 0.74]) s.box(0.12, 0.18, 0.2, '#c97d33', { at: [-1.3 - (y - 0.5) * 0.14, y, -0.66 + k * 0.265], rot: [0, 0, 0.14] }, 0.02);
      for (const z of [-0.62, 0.62]) for (const x of [-1.2, -0.75]) for (let k = 0; k < 3; k++) s.tube(0.055, 0.055, 0.105, k % 2 ? '#ff4d6d' : WHITE, { at: [x, k * 0.105, z] }, 9);
      for (let k = 0; k < 7; k++) s.ball(0.075, 0.075, 0.13, k % 2 ? WHITE : '#ff9ebd', { at: [-1.42, 1.0, -0.72 + k * 0.24] }, 9);
      // 大餅乾桌
      s.tube(0.05, 0.07, 0.6, WHITE, {}, 10).tube(0.1, 0.28, 0.07, '#ff9ebd', {}, 16);
      turn(s, [[0, 0], [0.46, 0], [0.52, 0.035], [0.47, 0.075], [0, 0.085]], '#e0a05a', [0, 0.6, 0]);
      for (const [x, z] of [[0.2, 0.3], [-0.3, 0.2], [0.33, -0.12], [-0.15, -0.33], [-0.02, 0.05]] as const) s.ball(0.05, 0.025, 0.05, '#5a2a14', { at: [x, 0.682, z] }, 8);
      // 馬卡龍小凳
      const [x, z] = [0.73, 0.14];
      s.tube(0.05, 0.05, 0.25, WHITE, { at: [x, 0, z] }, 9).tube(0.08, 0.18, 0.05, '#7fd6c2', { at: [x, 0, z] }, 14);
      s.ball(0.24, 0.09, 0.24, '#7fd6c2', { at: [x, 0.29, z] }, 16).tube(0.22, 0.22, 0.05, WHITE, { at: [x, 0.33, z] }, 18).ball(0.24, 0.09, 0.24, '#7fd6c2', { at: [x, 0.4, z] }, 16);
    },
  },

  // ---------- 星空：星座甲板和飛碟傘 ----------
  stars: {
    floor(ctx, w, d) {
      const g = ctx.createLinearGradient(0, 0, w, d);
      g.addColorStop(0, '#3b3f96');
      g.addColorStop(1, '#5d4fb0');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, d);
      // 六角甲板
      ctx.strokeStyle = 'rgba(170, 185, 255, .35)';
      ctx.lineWidth = 0.03;
      const r = 0.42;
      for (let row = 0; row * r * 1.5 < d + r; row++) for (let col = 0; col * r * 1.732 < w + r; col++) {
        const [cx, cy] = [col * r * 1.732 + (row % 2) * r * 0.866, row * r * 1.5];
        ctx.beginPath();
        for (let k = 0; k <= 6; k++) ctx.lineTo(cx + Math.sin((k * Math.PI) / 3) * r, cy + Math.cos((k * Math.PI) / 3) * r);
        ctx.stroke();
      }
      // 連起來的星座
      for (let n = 0; n < Math.round(d / 2); n++) {
        const at = Array.from({ length: 5 }, (_, k) => [0.9 + ((k * 0.62 + noise(n * 9 + k) * 0.5) % (w - 1.2)), n * 2 + 0.4 + noise(n * 5 + k + 50) * 1.3] as const);
        ctx.strokeStyle = 'rgba(255, 236, 160, .8)';
        ctx.lineWidth = 0.025;
        ctx.beginPath();
        for (const [x, y] of at) ctx.lineTo(x, y);
        ctx.stroke();
        for (const [x, y] of at) {
          ctx.fillStyle = '#fff3b8';
          ctx.beginPath();
          for (let k = 0; k < 10; k++) ctx.lineTo(x + Math.sin((k * Math.PI) / 5) * (k % 2 ? 0.05 : 0.12), y - Math.cos((k * Math.PI) / 5) * (k % 2 ? 0.05 : 0.12));
          ctx.fill();
        }
      }
    },
    fence(s, glow, i) {
      const silver = '#c7cdf2';
      s.box(1, 0.05, 0.05, '#6f78d6', { at: [0, 0.08, 0] }, 0.01);
      for (const x of [-0.5, 0]) s.tube(0.022, 0.022, 0.4, silver, { at: [x, 0.08, 0] }, 7);
      if (i % 2) s.put(crescent(0.17, 0.06, GOLD), { at: [-0.5, 0.52, 0] });
      else s.put(star(0.14, 0.06, GOLD), { at: [-0.5, 0.54, 0] });
      // 有光環的小行星
      const color = ['#ff9fc8', '#8fd8ff', '#b9f0a8'][i % 3]!;
      s.ball(0.11, 0.11, 0.11, color, { at: [0, 0.5, 0] }, 12).ring(0.17, 0.016, '#fff3b8', { at: [0, 0.5, 0], rot: [1.2, 0.3, 0] });
      for (const x of [-0.25, 0.25]) glow.ball(0.045, 0.045, 0.045, WHITE, { at: [x, 0.3, 0] }, 8), s.tube(0.01, 0.01, 0.16, silver, { at: [x, 0.13, 0] }, 5);
    },
    gate(s, glow, w) {
      // 大月亮鞦韆和望遠鏡
      s.put(crescent(0.95, 0.24, '#ffe27a'), { at: [-w / 2 + 1.05, 1.25, 0], rot: [0, 0, 0.2] });
      s.tube(0.2, 0.3, 0.3, '#6f78d6', { at: [-w / 2 + 0.95, 0, 0] }, 14);
      for (const [x, y, k] of [[-0.1, 1.9, 0.14], [-0.35, 1.45, 0.1], [0.2, 1.55, 0.1]] as const) glow.put(star(k, 0.05, WHITE), { at: [x, y, 0.05] });
      const x = w / 2 - 0.75;
      ring(3, (a) => s.tube(0.03, 0.035, 1.05, '#c7cdf2', { at: [x + Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28], rot: [-Math.sin(a) * 0.27, 0, Math.cos(a) * 0.27] }, 7));
      const tube = new Shape().tube(0.16, 0.14, 0.62, '#5b63d0', { at: [0, 0.1, 0] }, 16).tube(0.11, 0.11, 0.4, '#8f97f2', { at: [0, -0.28, 0] }, 14).tube(0.19, 0.19, 0.1, GOLD, { at: [0, 0.68, 0] }, 16).ring(0.115, 0.02, GOLD, { at: [0, -0.02, 0], rot: [Math.PI / 2, 0, 0] });
      s.put(tube, { at: [x, 1.08, 0], rot: [0.25, 0, -0.7] });
      for (const [bx, r] of [[0.1, 0.22], [0.38, 0.17], [-0.12, 0.15]] as const) s.ball(r, r * 0.65, r * 0.8, '#eef0ff', { at: [bx, r * 0.5, 0.15] }, 12);
    },
    parasol(s, glow) {
      // 飛碟
      s.tube(0.05, 0.05, 1.9, '#c7cdf2', {}, 9).tube(0.1, 0.34, 0.1, '#6f78d6', {}, 16);
      turn(s, [[0, 0], [0.55, 0.02], [0.98, 0.16], [0.95, 0.2], [0.5, 0.36], [0, 0.4]], '#8f97f2', [0, 1.86, 0]);
      s.ring(0.96, 0.045, GOLD, { at: [0, 2.04, 0], rot: [Math.PI / 2, 0, 0] });
      s.ball(0.42, 0.36, 0.42, '#bfe9ff', { at: [0, 2.24, 0] }, 18).ball(0.14, 0.16, 0.14, '#9fe88a', { at: [0, 2.44, 0.22] }, 10);
      for (const side of [-1, 1]) s.ball(0.03, 0.045, 0.02, '#1f2233', { at: [side * 0.05, 2.47, 0.35] }, 7);
      ring(10, (a) => glow.ball(0.06, 0.05, 0.06, WHITE, { at: [Math.cos(a) * 0.78, 2.13, Math.sin(a) * 0.78] }, 8));
      ring(5, (a) => s.tube(0.006, 0.006, 0.26, '#e9ebff', { at: [Math.cos(a) * 0.8, 1.68, Math.sin(a) * 0.8] }, 4).put(star(0.09, 0.03, GOLD), { at: [Math.cos(a) * 0.8, 1.64, Math.sin(a) * 0.8] }));
    },
    seat(s) {
      // 彎月搖椅
      for (const z of [-0.55, 0.55]) s.put(crescent(0.55, 0.1, '#ffe27a'), { at: [-1.0, 0.56, z], rot: [0, 0, 2.2] });
      s.box(0.62, 0.1, 1.28, '#6f78d6', { at: [-0.96, 0.38, 0] }, 0.05).box(0.1, 0.5, 1.28, '#6f78d6', { at: [-1.32, 0.44, 0], rot: [0, 0, 0.3] }, 0.05);
      for (const z of [-0.3, 0.3]) s.put(star(0.17, 0.08, '#fff3b8'), { at: [-1.3, 0.72, z], rot: [0, Math.PI / 2, 0] });
      // 星星桌
      s.tube(0.05, 0.05, 0.6, '#c7cdf2', {}, 9).tube(0.08, 0.28, 0.06, '#5b63d0', {}, 16);
      s.put(star(0.62, 0.05, GOLD, 0.02), { at: [0, 0.65, 0], rot: [-Math.PI / 2, 0, 0.31] }).put(star(0.52, 0.06, '#5b63d0', 0.02), { at: [0, 0.655, 0], rot: [-Math.PI / 2, 0, 0.31] });
      s.tube(0.33, 0.33, 0.07, '#5b63d0', { at: [0, 0.62, 0] }, 24);
      // 小雲凳
      const [x, z] = [0.73, 0.14];
      for (const [dx, dz, r] of [[0, 0, 0.2], [-0.13, 0.08, 0.14], [0.13, 0.07, 0.14], [0, -0.13, 0.14]] as const) s.ball(r, r * 0.8, r, '#eef0ff', { at: [x + dx, 0.31, z + dz] }, 11);
      s.tube(0.17, 0.14, 0.2, '#aab4ff', { at: [x, 0, z] }, 12);
    },
  },

  // ---------- 森林：苔蘚地和大香菇 ----------
  forest: {
    floor(ctx, w, d) {
      ctx.fillStyle = '#7cc25a';
      ctx.fillRect(0, 0, w, d);
      for (let i = 0; i < w * d * 6; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(80, 160, 60, .5)' : 'rgba(170, 225, 110, .5)';
        ctx.beginPath();
        ctx.ellipse(noise(i) * w, noise(i + 400) * d, 0.1, 0.04, noise(i + 90) * 3, 0, 7);
        ctx.fill();
      }
      // 一片一片的圓木踏板
      const at: [number, number, number][] = [];
      for (let y = 0.45; y < d; y += 0.92) at.push([0.42 + noise(y) * 0.1, y, 0.36]);
      for (let k = 0; k < d * 2.2; k++) at.push([1.2 + noise(k + 20) * (w - 1.5), noise(k + 70) * d, 0.2 + noise(k) * 0.14]);
      for (const [x, y, r] of at) {
        for (const [k, color] of [[1, '#8a5a34'], [0.88, '#e8bd84'], [0.62, '#cf9c60'], [0.55, '#e8bd84'], [0.3, '#cf9c60'], [0.22, '#e8bd84']] as const) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, r * k, 0, 7);
          ctx.fill();
        }
      }
      for (let i = 0; i < d * 5; i++) {
        const [x, y] = [0.9 + noise(i + 5) * (w - 1), noise(i + 600) * d];
        for (let k = 0; k < 5; k++) {
          ctx.fillStyle = ['#ffffff', '#ffd23f', '#ff9ebd'][i % 3]!;
          ctx.beginPath();
          ctx.arc(x + Math.cos(k * 1.257) * 0.045, y + Math.sin(k * 1.257) * 0.045, 0.034, 0, 7);
          ctx.fill();
        }
      }
    },
    fence(s, _glow, i) {
      // 交叉的樹枝和小香菇
      const bark = ['#9a6842', '#7d5232'];
      for (const x of [-0.5, 0]) s.tube(0.045, 0.06, 0.52, bark[0]!, { at: [x, 0, 0] }, 7);
      for (const [x, lean] of [[-0.42, -0.72], [-0.08, 0.72], [0.08, -0.72], [0.42, 0.72]] as const) s.tube(0.025, 0.032, 0.56, bark[1]!, { at: [x, 0.04, 0.02 * Math.sign(lean)], rot: [0, 0, lean] }, 6);
      s.tube(0.028, 0.028, 1, bark[0]!, { at: [0.5, 0.45, 0], rot: [0, 0, Math.PI / 2] }, 6);
      const cap = ['#ff5a4f', '#ffb52e', '#c98d54'][i % 3]!;
      s.tube(0.035, 0.05, 0.16, '#fff3dc', { at: [0.27, 0, 0.12] }, 8).ball(0.11, 0.08, 0.11, cap, { at: [0.27, 0.17, 0.12] }, 10);
      s.ball(0.022, 0.012, 0.022, WHITE, { at: [0.24, 0.24, 0.14] }, 6).ball(0.018, 0.012, 0.018, WHITE, { at: [0.31, 0.23, 0.16] }, 6);
      for (let k = 0; k < 3; k++) s.ball(0.07, 0.045, 0.02, k % 2 ? '#63c74d' : '#3f9e3a', { at: [-0.32 + k * 0.27, 0.49, 0.02], rot: [0, 0, k - 1] }, 7);
    },
    gate(s, glow, w) {
      // 兩棵小樹長成的拱門
      const bark = '#9a6842';
      for (const side of [-1, 1]) {
        const x0 = side * (w / 2 - 0.35);
        for (let k = 0; k < 7; k++) {
          const t = k / 6;
          s.tube(0.09 - t * 0.035, 0.11 - t * 0.035, 0.42, k % 2 ? '#8a5a34' : bark, { at: [x0 - side * t * t * 1.05, Math.sin(t * 1.35) * 1.85, 0], rot: [0, 0, side * t * 1.15] }, 8);
        }
        for (const [dx, dy, r] of [[0, 0.2, 0.3], [side * 0.22, 0.35, 0.22], [-side * 0.16, 0.12, 0.2]] as const) s.ball(r, r * 0.8, r * 0.8, '#3f9e3a', { at: [x0 + dx, dy, 0.05] }, 10);
      }
      for (let k = 0; k < 11; k++) {
        const t = k / 10;
        const a = Math.PI * (0.12 + t * 0.76);
        s.ball(0.24 + (k % 3) * 0.04, 0.2, 0.2, ['#3f9e3a', '#63c74d', '#4fb544'][k % 3]!, { at: [Math.cos(a) * (w / 2 - 0.5), 0.75 + Math.sin(a) * 1.3, (k % 2) * 0.08] }, 10);
        if (k % 3 === 1) glow.ball(0.055, 0.07, 0.055, WHITE, { at: [Math.cos(a) * (w / 2 - 0.5), 0.45 + Math.sin(a) * 1.3, 0.14] }, 8);
      }
      // 掛著的鳥屋
      s.tube(0.008, 0.008, 0.35, '#7d5232', { at: [0, 1.62, 0.1] }, 4).box(0.3, 0.3, 0.26, '#ffd98a', { at: [0, 1.28, 0.1] }, 0.03);
      for (const side of [-1, 1]) s.box(0.26, 0.04, 0.34, '#ff6b5a', { at: [side * 0.1, 1.6, 0.1], rot: [0, 0, side * -0.7] }, 0.01);
      s.tube(0.055, 0.055, 0.02, '#5a3a24', { at: [0, 1.43, 0.235], rot: [Math.PI / 2, 0, 0] }, 12).ball(0.07, 0.065, 0.08, '#5ab4ff', { at: [0.03, 1.33, 0.3] }, 9).tube(0, 0.02, 0.05, '#ffb52e', { at: [0.03, 1.33, 0.37], rot: [Math.PI / 2, 0, 0] }, 6);
    },
    parasol(s) {
      // 大香菇
      turn(s, [[0, 0], [0.2, 0], [0.12, 0.35], [0.09, 1.1], [0.15, 1.95], [0, 1.95]], '#fff3dc', [0, 0, 0]);
      turn(s, [[0, 0.05], [0.35, 0.02], [0.98, -0.08], [1, 0], [0.86, 0.26], [0.55, 0.45], [0, 0.54]], '#ff5a4f', [0, 1.92, 0]);
      disc(s, 0.9, 0.9, '#ffe9c7', 0, 0, 0.001);
      s.ring(0.17, 0.045, '#ffe9c7', { at: [0, 1.45, 0], rot: [Math.PI / 2, 0, 0] });
      for (const [a, r, k] of [[0.4, 0.55, 0.15], [1.7, 0.7, 0.12], [2.9, 0.5, 0.16], [4.1, 0.72, 0.13], [5.3, 0.55, 0.12], [0, 0, 0.17]] as const) s.ball(k, 0.05, k, WHITE, { at: [Math.cos(a) * r, 2.45 - r * r * 0.48, Math.sin(a) * r], rot: [Math.sin(a) * r * 0.75, 0, -Math.cos(a) * r * 0.75] }, 10);
    },
    seat(s) {
      // 剖半的原木長椅，靠背是大葉子
      s.tube(0.33, 0.33, 1.62, '#9a6842', { at: [-0.98, 0.17, -0.81], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.7] }, 16).box(0.6, 0.07, 1.6, '#f0c78e', { at: [-0.98, 0.39, 0] }, 0.02);
      for (const z of [-0.812, 0.812]) for (const r of [0.2, 0.12]) s.ring(r, 0.012, '#e8bd84', { at: [-0.98, 0.17, z], scale: [1, 0.7, 1] });
      for (const [z, k] of [[-0.48, '#4fb544'], [0, '#63c74d'], [0.48, '#4fb544']] as const) {
        s.ball(0.05, 0.42, 0.32, k, { at: [-1.34, 0.78, z], rot: [0, 0, 0.18] }, 14);
        s.box(0.03, 0.66, 0.025, '#d2f0a8', { at: [-1.23, 0.46, z], rot: [0, 0, 0.18] }, 0);
        for (const side of [-1, 1]) for (const y of [0.66, 0.86]) s.box(0.025, 0.02, 0.2, '#d2f0a8', { at: [-1.27 - (y - 0.66) * 0.2, y, z + side * 0.09], rot: [side * -0.6, 0, 0] }, 0);
      }
      // 三根樹枝撐著的木片桌
      ring(3, (a) => s.tube(0.035, 0.05, 0.64, '#7d5232', { at: [Math.cos(a) * 0.27, 0, Math.sin(a) * 0.27], rot: [-Math.sin(a) * -0.28, 0, -Math.cos(a) * -0.28] }, 7));
      s.tube(0.52, 0.5, 0.07, '#8a5a34', { at: [0, 0.605, 0], scale: [0.94, 1, 1.06] }, 22).tube(0.46, 0.46, 0.082, '#f0c78e', { at: [0, 0.605, 0], scale: [0.94, 1, 1.06] }, 22);
      for (const r of [0.32, 0.2, 0.09]) s.ring(r, 0.008, '#cf9c60', { at: [0.03, 0.688, 0.02], rot: [Math.PI / 2, 0, 0] });
      // 橡實小凳
      const [x, z] = [0.73, 0.14];
      turn(s, [[0, 0], [0.09, 0.02], [0.2, 0.16], [0.21, 0.3], [0, 0.3]], '#d99a4e', [x, 0, z]);
      turn(s, [[0.21, 0], [0.25, 0.04], [0.23, 0.12], [0.12, 0.17], [0, 0.18]], '#8a5a34', [x, 0.28, z]);
    },
  },
};
