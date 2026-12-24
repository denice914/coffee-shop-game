// 露台的造型（下）：茶屋、天空、花園、冬日、魔法。介面和說明在 terrace-a.ts。
import type { DecorId } from '../decors.ts';
import { noise } from './decor.ts';
import { turn } from './food-parts.ts';
import { GOLD, WHITE, ring, star } from './parts.ts';
import { Shape } from './shape.ts';
import type { TerraceLook } from './terrace-a.ts';

const RAINBOW = ['#ff7a7a', '#ffb45c', '#ffe27a', '#8fe08a', '#7cc8ff', '#b79bf0'];

/** 一團雲 */
function puff(s: Shape, x: number, y: number, z: number, k: number, color = WHITE): void {
  for (const [dx, dy, r] of [[0, 0, 0.2], [-0.2, -0.04, 0.14], [0.2, -0.05, 0.15], [0.07, 0.1, 0.14]] as const) s.ball(r * k, r * k * 0.8, r * k * 0.8, color, { at: [x + dx * k, y + dy * k, z] }, 10);
}

export const TERRACES_B: Record<Extract<DecorId, 'tea' | 'sky' | 'garden' | 'winter' | 'magic'>, TerraceLook> = {
  // ---------- 茶屋：緣側和紅紙傘 ----------
  tea: {
    floor(ctx, w, d) {
      // 右邊是枯山水的白砂，左邊是木頭緣側
      ctx.fillStyle = '#efe8d8';
      ctx.fillRect(0, 0, w, d);
      ctx.strokeStyle = '#d2c8b2';
      ctx.lineWidth = 0.035;
      for (let y = 0.08; y < d; y += 0.15) {
        ctx.beginPath();
        for (let x = 1; x <= w + 0.1; x += 0.2) ctx.lineTo(x, y + Math.sin(x * 2.2 + y * 0.4) * 0.07);
        ctx.stroke();
      }
      for (const [x, y] of [[w - 0.5, d * 0.36], [1.5, d * 0.68]] as const) {
        for (let k = 5; k >= 1; k--) {
          ctx.fillStyle = k % 2 ? '#efe8d8' : '#d2c8b2';
          ctx.beginPath();
          ctx.ellipse(x, y, 0.13 * k, 0.1 * k, 0, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = '#8fae5d';
        ctx.beginPath();
        ctx.ellipse(x, y, 0.14, 0.11, 0, 0, 7);
        ctx.fill();
      }
      for (let i = 0; i * 0.21 < 0.95; i++) {
        ctx.fillStyle = i % 2 ? '#b98552' : '#c8955f';
        ctx.fillRect(i * 0.21, 0, 0.2, d);
        ctx.fillStyle = 'rgba(90, 55, 30, .5)';
        ctx.fillRect(i * 0.21 + 0.2, 0, 0.012, d);
      }
      ctx.fillStyle = '#6b4428';
      ctx.fillRect(1.04, 0, 0.07, d);
    },
    fence(s, _glow, i) {
      // 四目垣：竹子綁成的矮籬
      const bamboo = ['#a9c76a', '#c7d98a'];
      for (let k = 0; k < 4; k++) {
        const h = k % 2 ? 0.4 : 0.52;
        s.tube(0.03, 0.03, h, bamboo[k % 2]!, { at: [-0.5 + k * 0.25, 0, 0] }, 8).tube(0.034, 0.034, 0.02, '#8aa84e', { at: [-0.5 + k * 0.25, h * 0.55, 0] }, 8).tube(0.026, 0.026, 0.012, '#f1efc8', { at: [-0.5 + k * 0.25, h, 0] }, 8);
      }
      for (const y of [0.16, 0.34]) {
        s.tube(0.024, 0.024, 1, '#b7cf78', { at: [0.5, y, 0.03], rot: [0, 0, Math.PI / 2] }, 7);
        for (const x of [-0.5, 0]) s.box(0.05, 0.08, 0.1, '#3a2c26', { at: [x, y - 0.04, 0.02], rot: [0, 0, 0.5] }, 0.01);
      }
      if (i % 3 === 0) s.ball(0.13, 0.09, 0.12, '#8d9096', { at: [0.2, 0.05, 0.16] }, 9).ball(0.12, 0.05, 0.1, '#7fa24a', { at: [0.2, 0.12, 0.16] }, 9);
    },
    gate(s, glow) {
      // 瓦片屋頂的小門，掛著暖簾
      const wood = '#7a4a30';
      for (const side of [-1, 1]) {
        s.box(0.13, 1.85, 0.13, wood, { at: [side * 1.05, 0, 0] }, 0.02).box(0.2, 0.12, 0.2, '#8d9096', { at: [side * 1.05, 0, 0] }, 0.02);
        s.box(0.5, 0.75, 0.06, '#f3ead2', { at: [side * 1.38, 0.1, 0] }, 0.01);
        for (let k = 0; k < 5; k++) s.tube(0.022, 0.022, 0.85, '#a9c76a', { at: [side * 1.38 - 0.2 + k * 0.1, 0.08, 0.04] }, 6);
        s.box(0.56, 0.06, 0.1, wood, { at: [side * 1.38, 0.85, 0] }, 0.01);
      }
      s.box(2.45, 0.12, 0.14, wood, { at: [0, 1.62, 0] }, 0.02);
      for (const [z, rot] of [[-0.42, 1.15], [0.42, -1.15]] as const) for (let k = 0; k < 13; k++) s.tube(0.07, 0.07, 0.5, k % 2 ? '#4a5262' : '#566072', { at: [-1.38 + k * 0.23, 1.82, z], rot: [rot, 0, 0] }, 7);
      s.box(3, 0.13, 0.16, '#3d4454', { at: [0, 2.0, 0.01] }, 0.04);
      for (const side of [-1, 1]) s.ball(0.12, 0.14, 0.14, '#3d4454', { at: [side * 1.5, 2.1, 0.01] }, 10);
      // 暖簾四片，中間寫圓圈
      for (let k = 0; k < 4; k++) s.box(0.46, 0.56, 0.025, '#2f4f86', { at: [-0.72 + k * 0.48, 1.06, 0.06], rot: [(k % 2 ? 1 : -1) * 0.05, 0, 0] }, 0.01);
      s.ring(0.17, 0.02, WHITE, { at: [0, 1.36, 0.085] });
      for (let k = 0; k < 3; k++) s.ball(0.055, 0.03, 0.012, WHITE, { at: [Math.cos(k * 2.09 + 0.5) * 0.07, 1.36 + Math.sin(k * 2.09 + 0.5) * 0.07, 0.09] }, 7);
      // 石燈籠
      s.box(0.34, 0.1, 0.34, '#a3a6a8', { at: [0.62, 0, 0.35] }, 0.03).tube(0.07, 0.1, 0.36, '#a3a6a8', { at: [0.62, 0.1, 0.35] }, 8).box(0.3, 0.07, 0.3, '#a3a6a8', { at: [0.62, 0.45, 0.35] }, 0.02).tube(0.05, 0.28, 0.17, '#8d9096', { at: [0.62, 0.72, 0.35], rot: [0, 0.78, 0] }, 4).ball(0.05, 0.06, 0.05, '#8d9096', { at: [0.62, 0.92, 0.35] }, 8);
      glow.box(0.2, 0.2, 0.2, WHITE, { at: [0.62, 0.52, 0.35] }, 0.03);
    },
    parasol(s) {
      // 野點傘：平平的大紅紙傘，露出傘骨
      s.tube(0.04, 0.045, 2.3, '#3a2c26', {}, 9).box(0.36, 0.14, 0.36, '#7a4a30', {}, 0.02);
      turn(s, [[1.05, 0], [1.05, 0.03], [0.55, 0.23], [0, 0.42]], '#e8392f', [0, 1.95, 0]);
      turn(s, [[0.86, 0.1], [0.72, 0.17]], '#fff3dc', [0, 1.965, 0]);
      ring(16, (a) => s.box(0.98, 0.018, 0.022, '#c98d54', { at: [Math.cos(a) * 0.5, 2.09, -Math.sin(a) * 0.5], rot: [0, a, -0.39] }, 0));
      s.tube(0.09, 0.09, 0.1, '#2f2622', { at: [0, 2.32, 0] }, 10).ball(0.05, 0.05, 0.05, GOLD, { at: [0, 2.45, 0] }, 8);
      ring(8, (a) => s.box(0.02, 0.18, 0.02, '#ffd23f', { at: [Math.cos(a) * 1.02, 1.78, -Math.sin(a) * 1.02] }, 0));
    },
    seat(s) {
      // 鋪紅毯的床几
      const wood = '#8a5636';
      s.box(0.72, 0.07, 1.7, wood, { at: [-0.98, 0.32, 0] }, 0.02).box(0.74, 0.08, 1.3, '#d8322c', { at: [-0.98, 0.37, 0] }, 0.02);
      for (const x of [-1.33, -0.63]) s.box(0.03, 0.2, 1.3, '#d8322c', { at: [x, 0.23, 0] }, 0.01);
      for (const z of [-0.72, 0.72]) for (const x of [-1.25, -0.72]) s.box(0.08, 0.34, 0.08, wood, { at: [x, 0, z] }, 0.01);
      s.box(0.05, 0.42, 1.6, '#a9c76a', { at: [-1.38, 0.62, 0] }, 0.01);
      for (let k = 0; k < 9; k++) s.tube(0.03, 0.03, 0.72, k % 2 ? '#c7d98a' : '#a9c76a', { at: [-1.4, 0.36, -0.74 + k * 0.185] }, 7);
      for (const z of [-0.38, 0.38]) s.box(0.46, 0.07, 0.46, '#3f6fb0', { at: [-0.96, 0.44, z] }, 0.035);
      // 朱漆小桌，桌腳往外彎
      s.box(0.92, 0.055, 0.96, '#c22a26', { at: [0, 0.625, 0] }, 0.02).box(0.8, 0.062, 0.84, '#2f2622', { at: [0, 0.625, 0] }, 0.01);
      for (const x of [-1, 1]) for (const z of [-1, 1]) s.ball(0.07, 0.16, 0.07, '#c22a26', { at: [x * 0.36, 0.5, z * 0.38] }, 9).tube(0.045, 0.03, 0.42, '#c22a26', { at: [x * 0.36, 0.02, z * 0.38], rot: [z * -0.1, 0, x * 0.1] }, 7);
      // 圓蒲團疊兩層
      const [x, z] = [0.73, 0.14];
      s.tube(0.2, 0.2, 0.2, '#b98552', { at: [x, 0, z] }, 14).ball(0.25, 0.08, 0.25, '#8fae5d', { at: [x, 0.26, z] }, 16).ball(0.24, 0.08, 0.24, '#f3ead2', { at: [x, 0.37, z] }, 16).ball(0.03, 0.02, 0.03, '#d8322c', { at: [x, 0.45, z] }, 7);
    },
  },

  // ---------- 天空：雲朵浮台和熱氣球傘 ----------
  sky: {
    floor(ctx, w, d) {
      const g = ctx.createLinearGradient(0, 0, 0, d);
      g.addColorStop(0, '#9ad8ff');
      g.addColorStop(1, '#cdeeff');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, d);
      // 彩虹走道
      RAINBOW.forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(0.06 + i * 0.13, 0, 0.13, d);
      });
      ctx.fillStyle = '#ffffff';
      for (let y = 0.9; y < d; y += 1.45) for (const [dx, dy, r] of [[0, 0, 0.62], [0.62, 0.12, 0.48], [-0.5, 0.14, 0.4], [1.02, 0.2, 0.3], [0.3, -0.3, 0.42]] as const) {
        ctx.beginPath();
        ctx.arc(1.95 + dx + Math.sin(y * 3) * 0.12, y + dy, r, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 210, 90, .9)';
      for (let i = 0; i < d * 1.6; i++) {
        ctx.beginPath();
        const [x, y] = [1 + noise(i + 3) * (w - 1.1), noise(i + 200) * d];
        for (let k = 0; k < 10; k++) ctx.lineTo(x + Math.sin((k * Math.PI) / 5) * (k % 2 ? 0.035 : 0.085), y - Math.cos((k * Math.PI) / 5) * (k % 2 ? 0.035 : 0.085));
        ctx.fill();
      }
    },
    fence(s, _glow, i) {
      // 小彩虹一座接一座，腳是雲
      RAINBOW.slice(0, 5).forEach((color, k) => s.ring(0.36 - k * 0.045, 0.026, color, { at: [0, 0.12, 0] }, Math.PI));
      puff(s, -0.42, 0.13, 0.02, 0.72);
      puff(s, 0.42, 0.13, 0.02, 0.72);
      if (i % 2) s.put(star(0.09, 0.05, GOLD), { at: [0, 0.2, 0.02] });
      else s.ball(0.07, 0.09, 0.07, '#ff9ebd', { at: [0, 0.22, 0] }, 9);
    },
    gate(s, glow, w) {
      // 大彩虹，旁邊有風車和紙飛機
      const r = w / 2 - 0.35;
      RAINBOW.forEach((color, k) => s.ring(r - k * 0.1, 0.055, color, { at: [0, 0.3, 0], scale: [1, 1.18, 1] }, Math.PI));
      for (const side of [-1, 1]) for (const [dx, dy, k] of [[0, 0.2, 1.7], [side * 0.18, 0.12, 1.3], [-side * 0.42, 0.14, 1.2]] as const) puff(s, side * (r - 0.25) + dx, dy, 0.1, k);
      s.tube(0.03, 0.04, 1, WHITE, { at: [0, 0, 0.1] }, 8);
      for (let k = 0; k < 6; k++) s.ball(0.17, 0.07, 0.03, RAINBOW[k]!, { at: [Math.cos((k * Math.PI) / 3) * 0.18, 1.02 + Math.sin((k * Math.PI) / 3) * 0.18, 0.12], rot: [0, 0.4, (k * Math.PI) / 3 + 0.5] }, 9);
      s.ball(0.06, 0.06, 0.05, WHITE, { at: [0, 1.02, 0.15] }, 9);
      glow.ball(0.05, 0.05, 0.05, WHITE, { at: [0, 2.05, 0.1] }, 8);
    },
    parasol(s) {
      // 熱氣球：球皮是傘，下面吊著小籃子當花盆
      s.box(0.42, 0.3, 0.42, '#d9a05a', {}, 0.05);
      for (let k = 0; k < 3; k++) s.box(0.44, 0.025, 0.44, '#b9763a', { at: [0, 0.05 + k * 0.1, 0] }, 0);
      for (let k = 0; k < 5; k++) s.ball(0.09, 0.08, 0.09, k % 2 ? '#ff9ebd' : '#8fe08a', { at: [Math.cos(k * 1.26) * 0.12, 0.34, Math.sin(k * 1.26) * 0.12] }, 8);
      ring(4, (a) => s.tube(0.014, 0.014, 1.75, '#fff3dc', { at: [Math.cos(a + 0.78) * 0.25, 0.28, Math.sin(a + 0.78) * 0.25], rot: [Math.sin(a + 0.78) * 0.12, 0, -Math.cos(a + 0.78) * 0.12] }, 5));
      turn(s, [[0.3, -0.12], [0.42, -0.12], [0.9, 0.24], [0.98, 0.52], [0.82, 0.86], [0.42, 1.1], [0, 1.16]], '#7cc8ff', [0, 1.95, 0]);
      ring(12, (a, i) => {
        if (i % 2) return;
        for (const [r, y, tilt, len] of [[0.94, 0.32, 0.15, 0.4], [0.93, 0.66, -0.42, 0.36], [0.66, 0.95, -1, 0.36]] as const) s.ball(0.03, len * 0.6, r * 0.25, i % 4 ? '#ffe27a' : '#ff9ebd', { at: [Math.cos(a) * r, 1.95 + y, -Math.sin(a) * r], rot: [0, a, -tilt] }, 9);
      });
      s.ring(0.4, 0.035, '#ffe27a', { at: [0, 1.84, 0], rot: [Math.PI / 2, 0, 0] });
    },
    seat(s) {
      // 雲朵沙發，兩邊扶手是小彩虹
      for (const z of [-0.78, 0.78]) RAINBOW.slice(0, 4).forEach((color, k) => s.ring(0.3 - k * 0.055, 0.032, color, { at: [-0.98, 0.3, z] }, Math.PI));
      for (const [z, r] of [[-0.55, 0.22], [-0.2, 0.27], [0.2, 0.27], [0.55, 0.22]] as const) s.ball(0.33, r * 0.7, r, '#f4fbff', { at: [-0.98, 0.3, z] }, 13).ball(0.15, r * 1.15, r, WHITE, { at: [-1.28, 0.66, z] }, 12);
      s.box(0.5, 0.06, 1.2, '#bfe6ff', { at: [-0.94, 0.42, 0] }, 0.03);
      for (const z of [-0.35, 0.35]) s.put(star(0.13, 0.08, '#ffe27a'), { at: [-1.13, 0.72, z], rot: [0, Math.PI / 2, 0] });
      // 太陽桌
      s.tube(0.4, 0.4, 0.07, '#ffd23f', { at: [0, 0.62, 0] }, 24);
      ring(12, (a) => s.ball(0.11, 0.032, 0.06, '#ffb52e', { at: [Math.cos(a) * 0.45, 0.655, -Math.sin(a) * 0.45], rot: [0, a, 0] }, 8));
      s.tube(0.05, 0.05, 0.6, WHITE, {}, 9);
      puff(s, 0, 0.1, 0, 0.95);
      puff(s, 0, 0.1, 0.14, 0.8);
      // 氣球凳
      const [x, z] = [0.73, 0.14];
      s.ball(0.23, 0.2, 0.23, '#ff9ebd', { at: [x, 0.25, z] }, 16).ball(0.07, 0.03, 0.05, WHITE, { at: [x - 0.1, 0.36, z + 0.12] }, 7).ring(0.15, 0.035, WHITE, { at: [x, 0.04, z], rot: [Math.PI / 2, 0, 0] }).tube(0.17, 0.17, 0.03, WHITE, { at: [x, 0.42, z] }, 16);
    },
  },

  // ---------- 花園：磚路、玫瑰拱門、花朵傘 ----------
  garden: {
    floor(ctx, w, d) {
      // 人字形紅磚
      ctx.fillStyle = '#e8d9c4';
      ctx.fillRect(0, 0, w, d);
      const [a, b] = [0.4, 0.2];
      for (let i = -8; i * b < w + d; i++) for (let j = -2; j * a * 2 < w + d + 2; j++) {
        const [x, y] = [i * b + j * a - d / 2, i * b - j * a + d / 2 - 1];
        if (x < -a || x > w + a || y < -a || y > d + a) continue;
        ctx.fillStyle = ['#d9775a', '#c9654c', '#e58c6c', '#cf7a5e'][Math.floor(noise(i * 7 + j * 13) * 4)]!;
        ctx.fillRect(x + 0.012, y + 0.012, a - 0.024, b - 0.024);
        ctx.fillRect(x + 0.012, y + b + 0.012, b - 0.024, a - 0.024);
      }
      // 右邊一條草皮
      ctx.fillStyle = '#7cc25a';
      ctx.beginPath();
      ctx.moveTo(w, 0);
      for (let y = 0; y <= d; y += 0.2) ctx.lineTo(w - 0.34 - Math.sin(y * 2.1) * 0.08, y);
      ctx.lineTo(w, d);
      ctx.fill();
      for (let i = 0; i < d * 6; i++) {
        ctx.fillStyle = ['#ff7aa2', '#ffffff', '#ffe27a', '#b79bf0'][i % 4]!;
        ctx.beginPath();
        ctx.arc(w - noise(i) * 0.3, noise(i + 100) * d, 0.035, 0, 7);
        ctx.fill();
      }
    },
    fence(s, _glow, i) {
      // 白木籬笆和鬱金香
      for (const y of [0.13, 0.33]) s.box(1, 0.045, 0.025, WHITE, { at: [0, y, 0] }, 0);
      for (let k = 0; k < 5; k++) s.box(0.1, 0.42, 0.035, WHITE, { at: [-0.4 + k * 0.2, 0, 0.02] }, 0.01).tube(0, 0.07, 0.09, WHITE, { at: [-0.4 + k * 0.2, 0.42, 0.02], rot: [0, 0.78, 0], scale: [1, 1, 0.5] }, 4);
      for (let k = 0; k < 4; k++) {
        const x = -0.38 + k * 0.25;
        const h = 0.24 + ((k + i) % 3) * 0.05;
        const color = ['#ff5c8a', '#ffd23f', '#b06be0', '#ff8a5c'][(k + i) % 4]!;
        s.tube(0.012, 0.012, h, '#3fae5a', { at: [x, 0, 0.16] }, 5).ball(0.05, 0.065, 0.05, color, { at: [x, h + 0.04, 0.16] }, 8);
        ring(3, (a) => s.tube(0, 0.03, 0.05, color, { at: [x + Math.cos(a) * 0.025, h + 0.07, 0.16 + Math.sin(a) * 0.025] }, 5));
        s.ball(0.02, 0.11, 0.05, '#63c74d', { at: [x + 0.04, 0.1, 0.16], rot: [0, 0, -0.35] }, 6);
      }
    },
    gate(s, _glow, w) {
      // 爬滿玫瑰的格子拱門
      for (const side of [-1, 1]) for (const z of [-0.18, 0.18]) s.box(0.06, 1.5, 0.06, WHITE, { at: [side * 0.85, 0, z] }, 0.01);
      for (const side of [-1, 1]) for (let k = 0; k < 5; k++) s.box(0.04, 0.035, 0.4, WHITE, { at: [side * 0.85, 0.2 + k * 0.3, 0] }, 0);
      for (const z of [-0.18, 0.18]) s.ring(0.85, 0.032, WHITE, { at: [0, 1.5, z] }, Math.PI);
      for (let k = 0; k < 22; k++) {
        const t = k / 21;
        const a = Math.PI * t;
        const low = t < 0.22 || t > 0.78;
        const [x, y] = low ? [Math.sign(0.5 - t) * 0.86, (t < 0.5 ? t : 1 - t) * 6.8] : [Math.cos((a - 0.22 * Math.PI) / 0.56) * 0.88, 1.5 + Math.sin((a - 0.22 * Math.PI) / 0.56) * 0.88];
        s.ball(0.15, 0.13, 0.22, k % 2 ? '#3f9e3a' : '#58b84a', { at: [x, y, 0] }, 9);
        if (k % 2) continue;
        const color = ['#ff5c8a', '#ffffff', '#ff9ebd'][(k / 2) % 3]!;
        s.ball(0.09, 0.09, 0.07, color, { at: [x, y + 0.03, 0.2] }, 10).ring(0.04, 0.016, '#e0447a', { at: [x, y + 0.03, 0.26] }, 4);
      }
      // 兩邊的圓球樹
      for (const side of [-1, 1]) {
        const x = side * (w / 2 - 0.38);
        s.tube(0.24, 0.18, 0.32, '#d9775a', { at: [x, 0, 0] }, 14).tube(0.26, 0.26, 0.06, '#c9654c', { at: [x, 0.29, 0] }, 14).tube(0.03, 0.03, 0.9, '#8a5a34', { at: [x, 0.32, 0] }, 7);
        s.ball(0.3, 0.29, 0.3, '#4fb544', { at: [x, 0.72, 0] }, 14).ball(0.21, 0.2, 0.21, '#63c74d', { at: [x, 1.18, 0] }, 12);
        for (let k = 0; k < 5; k++) s.ball(0.04, 0.04, 0.04, '#ff5c8a', { at: [x + Math.cos(k * 1.7) * 0.25, 0.75 + Math.sin(k * 2.3) * 0.14, 0.2] }, 6);
      }
      // 兔子小雕像
      s.ball(0.15, 0.17, 0.13, '#efe8dc', { at: [0, 0.16, 0.25] }, 11).ball(0.1, 0.1, 0.1, '#efe8dc', { at: [0, 0.38, 0.28] }, 10);
      for (const side of [-1, 1]) s.ball(0.03, 0.11, 0.03, '#efe8dc', { at: [side * 0.045, 0.54, 0.26], rot: [0, 0, side * -0.15] }, 8);
    },
    parasol(s) {
      // 一朵大雛菊
      s.tube(0.045, 0.05, 2.05, '#58b84a', {}, 9);
      for (const [y, side] of [[0.5, 1], [0.85, -1]] as const) s.ball(0.28, 0.03, 0.12, '#63c74d', { at: [side * 0.24, y + 0.08, 0], rot: [0, 0, side * 0.45] }, 9);
      for (const [r, y, count, color] of [[0.62, 2.0, 12, '#ffffff'], [0.45, 2.1, 10, '#fff0f5']] as const) ring(count, (a, i) => s.ball(r * 0.68, 0.045, 0.2 * (r + 0.35), color, { at: [Math.cos(a + (r < 0.6 ? 0.3 : 0)) * r * 0.85, y - (i % 2) * 0.03, -Math.sin(a + (r < 0.6 ? 0.3 : 0)) * r * 0.85], rot: [0, a + (r < 0.6 ? 0.3 : 0), -0.22] }, 11));
      s.ball(0.27, 0.17, 0.27, '#ffc53d', { at: [0, 2.17, 0] }, 16);
      ring(10, (a, i) => s.ball(0.03, 0.02, 0.03, '#e59a1f', { at: [Math.cos(a) * (i % 2 ? 0.18 : 0.1), 2.31 - (i % 2) * 0.04, Math.sin(a) * (i % 2 ? 0.18 : 0.1)] }, 6));
      s.ball(0.07, 0.06, 0.06, '#ff5a4f', { at: [0.42, 2.14, 0.4] }, 9).ball(0.03, 0.03, 0.03, '#2f2622', { at: [0.47, 2.14, 0.45] }, 7);
    },
    seat(s) {
      // 爬滿藤蔓的白色鐵椅
      const white = '#ffffff';
      s.box(0.6, 0.06, 1.44, white, { at: [-0.98, 0.35, 0] }, 0.02).box(0.56, 0.07, 1.36, '#ffb8cf', { at: [-0.98, 0.4, 0] }, 0.035);
      for (let k = 0; k < 7; k++) s.box(0.035, 0.44, 0.07, white, { at: [-1.3, 0.46, -0.6 + k * 0.2], rot: [0, 0, 0.12] }, 0.01);
      s.ring(0.7, 0.035, white, { at: [-1.34, 0.72, 0], rot: [0, Math.PI / 2, 0], scale: [1, 0.42, 1] }, Math.PI);
      // 椅背爬滿藤蔓，扶手捲成圈
      for (let k = 0; k < 11; k++) {
        const a = (k / 10) * Math.PI;
        const at: [number, number, number] = [-1.35, 0.74 + Math.sin(a) * 0.3, Math.cos(a) * 0.7];
        s.ball(0.06, 0.06, 0.1, k % 2 ? '#4fb544' : '#63c74d', { at }, 8);
        if (k % 2) s.ball(0.05, 0.05, 0.05, k % 4 === 1 ? '#ff7aa2' : WHITE, { at: [at[0] + 0.06, at[1] + 0.04, at[2]] }, 7);
      }
      for (const z of [-0.72, 0.72]) {
        s.ring(0.13, 0.026, white, { at: [-0.76, 0.56, z] }).box(0.5, 0.045, 0.045, white, { at: [-1.08, 0.62, z] }, 0.01);
        for (const x of [-1.22, -0.74]) s.box(0.045, 0.36, 0.045, white, { at: [x, 0, z] }, 0.01);
      }
      // 馬賽克圓桌
      s.tube(0.5, 0.5, 0.06, white, { at: [0, 0.62, 0] }, 26);
      s.tube(0.09, 0.09, 0.069, '#ffc53d', { at: [0, 0.62, 0] }, 14);
      ring(8, (a) => s.ball(0.12, 0.006, 0.065, '#ff7aa2', { at: [Math.cos(a) * 0.2, 0.686, -Math.sin(a) * 0.2], rot: [0, a, 0] }, 8));
      ring(16, (a, i) => s.box(0.1, 0.008, 0.12, i % 2 ? '#7cc8ff' : '#8fe08a', { at: [Math.cos(a) * 0.4, 0.68, -Math.sin(a) * 0.4], rot: [0, a, 0] }, 0));
      for (let k = 0; k < 3; k++) s.ring(0.22, 0.025, white, { at: [Math.cos(k * 2.09) * 0.16, 0.24, Math.sin(k * 2.09) * 0.16], rot: [0, -k * 2.09, 0], scale: [1, 1.1, 1] }, Math.PI * 2);
      s.tube(0.04, 0.04, 0.62, white, {}, 8);
      // 倒扣的花盆凳
      const [x, z] = [0.73, 0.14];
      s.tube(0.19, 0.24, 0.34, '#d9775a', { at: [x, 0.05, z] }, 16).tube(0.265, 0.265, 0.09, '#c9654c', { at: [x, 0, z] }, 16).ball(0.2, 0.07, 0.2, '#63c74d', { at: [x, 0.4, z] }, 14);
    },
  },

  // ---------- 冬日：雪地、營火、毛帽傘 ----------
  winter: {
    floor(ctx, w, d) {
      ctx.fillStyle = '#eef6ff';
      ctx.fillRect(0, 0, w, d);
      // 鏟出來的木棧道
      for (let y = 0; y < d; y += 0.26) {
        ctx.fillStyle = ['#c08a56', '#b27c4a', '#cc9a68'][Math.round(y / 0.26) % 3]!;
        ctx.fillRect(0, y, 0.94 + Math.sin(y * 9) * 0.04, 0.24);
      }
      ctx.fillStyle = '#dcebfb';
      for (let i = 0; i < d * 5; i++) {
        ctx.beginPath();
        ctx.ellipse(1.2 + noise(i) * (w - 1.3), noise(i + 60) * d, 0.2 + noise(i + 9) * 0.2, 0.07, 0, 0, 7);
        ctx.fill();
      }
      // 雪花圖案和小腳印
      ctx.strokeStyle = '#a9cdf0';
      ctx.lineWidth = 0.03;
      ctx.lineCap = 'round';
      for (let n = 0; n < Math.round(d / 1.5); n++) {
        const [cx, cy, r] = [1.5 + noise(n + 31) * (w - 2), (n + 0.5) * 1.5, 0.24 + noise(n) * 0.1];
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const at = (q: number, turnBy: number) => [cx + Math.cos(a + turnBy) * r * q, cy + Math.sin(a + turnBy) * r * q] as const;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(...at(1, 0));
          ctx.moveTo(...at(0.55, 0));
          ctx.lineTo(...at(0.85, 0.32));
          ctx.moveTo(...at(0.55, 0));
          ctx.lineTo(...at(0.85, -0.32));
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#c3daf0';
      for (let k = 0; k < d * 2.4; k++) {
        ctx.beginPath();
        ctx.ellipse(1.18 + (k % 2) * 0.16, 0.2 + k * 0.42, 0.045, 0.075, 0, 0, 7);
        ctx.fill();
      }
    },
    fence(s, glow, i) {
      // 圓木樁上積著雪，掛一圈彩色小燈
      for (let k = 0; k < 4; k++) {
        const h = 0.36 + noise(i * 4 + k) * 0.12;
        const x = -0.375 + k * 0.25;
        s.tube(0.1, 0.105, h, k % 2 ? '#a06a40' : '#8f5c36', { at: [x, 0, 0] }, 9).ball(0.12, 0.07, 0.12, WHITE, { at: [x, h + 0.01, 0] }, 9);
      }
      s.box(1, 0.06, 0.05, '#7d4f2e', { at: [0, 0.2, 0.09] }, 0.01);
      for (let k = 0; k < 4; k++) glow.ball(0.035, 0.05, 0.035, WHITE, { at: [-0.375 + k * 0.25, 0.32 - (k % 2) * 0.04, 0.13] }, 7);
      if (i % 3 === 1) {
        // 蝴蝶結和冬青
        for (const side of [-1, 1]) s.ball(0.1, 0.06, 0.035, '#e0333f', { at: [side * 0.09, 0.26, 0.15], rot: [0, 0, side * 0.4] }, 8);
        s.ball(0.04, 0.04, 0.04, GOLD, { at: [0, 0.26, 0.17] }, 7);
      }
    },
    gate(s, glow, w) {
      // 雪松、柴堆和營火鍋
      for (const [x, k] of [[-w / 2 + 0.5, 1], [-w / 2 + 1.15, 0.72], [w / 2 - 0.45, 0.85]] as const) {
        s.tube(0.07 * k, 0.09 * k, 0.35 * k, '#7d4f2e', { at: [x, 0, 0] }, 8);
        for (const [r, y] of [[0.55, 0.28], [0.44, 0.72], [0.31, 1.14]] as const) {
          s.tube(0.04, r * k, 0.6 * k, '#2f8a5a', { at: [x, y * k, 0] }, 12).tube(0.03, r * k * 0.72, 0.4 * k, WHITE, { at: [x, (y + 0.215) * k, 0] }, 12);
        }
        glow.put(star(0.12 * k, 0.05, WHITE), { at: [x, 1.86 * k, 0] });
      }
      for (const [x, y] of [[0.35, 0.1], [0.55, 0.1], [0.75, 0.1], [0.45, 0.27], [0.65, 0.27], [0.55, 0.44]] as const) s.tube(0.095, 0.095, 0.55, '#a06a40', { at: [x, y, -0.25], rot: [Math.PI / 2, 0, 0] }, 9).tube(0.075, 0.075, 0.56, '#f0d0a0', { at: [x, y, -0.25], rot: [Math.PI / 2, 0, 0] }, 9);
      s.ball(0.3, 0.07, 0.3, WHITE, { at: [0.55, 0.56, 0] }, 10);
      const fx = -0.25;
      ring(8, (a) => s.ball(0.09, 0.07, 0.08, '#9aa6b8', { at: [fx + Math.cos(a) * 0.3, 0.05, 0.35 + Math.sin(a) * 0.3] }, 8));
      for (const a of [0.4, 1.5, 2.6]) s.tube(0.04, 0.04, 0.42, '#7d4f2e', { at: [fx - Math.cos(a) * 0.2, 0.06, 0.35 - Math.sin(a) * 0.2], rot: [Math.sin(a) * 1.35, 0, -Math.cos(a) * 1.35] }, 7);
      for (const [dx, h] of [[0, 0.34], [-0.1, 0.22], [0.1, 0.24]] as const) glow.ball(0.08, h / 2, 0.07, WHITE, { at: [fx + dx, 0.08 + h / 2, 0.36] }, 9);
    },
    parasol(s) {
      // 大毛線帽
      s.tube(0.055, 0.06, 1.95, '#a06a40', {}, 9).ball(0.42, 0.13, 0.42, WHITE, { at: [0, 0.03, 0] }, 14);
      turn(s, [[0.86, 0], [0.9, 0.12], [0.86, 0.4], [0.66, 0.68], [0.3, 0.86], [0, 0.9]], '#e0333f', [0, 1.95, 0]);
      ring(24, (a, i) => s.ball(0.12, 0.15, 0.09, i % 2 ? WHITE : '#f3e6e6', { at: [Math.cos(a) * 0.88, 1.98, -Math.sin(a) * 0.88], rot: [0, a + Math.PI / 2, 0] }, 7));
      ring(12, (a, i) => s.box(0.12, 0.12, 0.03, i % 2 ? WHITE : '#2f8a5a', { at: [Math.cos(a) * 0.885, 2.24, -Math.sin(a) * 0.885], rot: [0, a + Math.PI / 2, 0.785] }, 0.01));
      s.ball(0.2, 0.19, 0.2, WHITE, { at: [0, 2.96, 0] }, 14);
      ring(10, (a, i) => s.tube(0.03, 0.004, 0.14 + (i % 3) * 0.07, '#cfe8ff', { at: [Math.cos(a) * 0.8, 1.86 - (0.14 + (i % 3) * 0.07), Math.sin(a) * 0.8] }, 6));
    },
    seat(s) {
      // 雪橇椅鋪毛毯
      for (const z of [-0.62, 0.62]) {
        s.box(1, 0.05, 0.06, '#c0332f', { at: [-0.95, 0.03, z] }, 0.02).ring(0.17, 0.03, '#c0332f', { at: [-0.45, 0.22, z], rot: [0, 0, -Math.PI / 2] }, Math.PI);
        for (const x of [-1.25, -0.75]) s.box(0.05, 0.32, 0.05, GOLD, { at: [x, 0.06, z] }, 0.01);
      }
      s.box(0.72, 0.08, 1.5, '#c0332f', { at: [-0.98, 0.33, 0] }, 0.03).box(0.09, 0.62, 1.5, '#c0332f', { at: [-1.34, 0.36, 0], rot: [0, 0, 0.2] }, 0.04);
      s.ring(0.12, 0.045, '#c0332f', { at: [-1.5, 0.98, 0], rot: [0, 0, 0] }).tube(0.05, 0.05, 1.5, GOLD, { at: [-1.46, 0.95, -0.75], rot: [Math.PI / 2, 0, 0] }, 9);
      for (let k = 0; k < 6; k++) for (const [x, y] of [[-0.75, 0.42], [-1.05, 0.42], [-1.28, 0.64]] as const) s.ball(0.17, 0.06, 0.14, k % 2 ? '#fff8ee' : '#f1e2cc', { at: [x, y, -0.6 + k * 0.24], rot: [0, 0, y > 0.5 ? 1.7 : 0] }, 8);
      // 冰塊桌
      s.box(0.62, 0.5, 0.82, '#bfe2fb', { at: [0, 0.03, 0] }, 0.07).box(0.42, 0.52, 0.86, '#d8effd', { at: [0.02, 0.02, 0] }, 0.05);
      s.box(0.9, 0.09, 1.08, '#e6f5ff', { at: [0, 0.59, 0] }, 0.04).box(0.5, 0.004, 0.03, WHITE, { at: [-0.1, 0.68, -0.3], rot: [0, 0.5, 0] }, 0).box(0.3, 0.004, 0.025, WHITE, { at: [0.12, 0.68, 0.34], rot: [0, 0.5, 0] }, 0);
      // 鼓鼓的雪球凳，頂上一塊格子布
      const [x, z] = [0.73, 0.14];
      s.ball(0.25, 0.22, 0.25, WHITE, { at: [x, 0.2, z] }, 16).box(0.32, 0.05, 0.32, '#e0333f', { at: [x, 0.39, z] }, 0.02).box(0.33, 0.053, 0.07, WHITE, { at: [x, 0.39, z] }, 0.01).box(0.07, 0.054, 0.33, WHITE, { at: [x, 0.39, z] }, 0.01);
    },
  },

  // ---------- 魔法：石板魔法陣、水晶、巫師帽傘 ----------
  magic: {
    floor(ctx, w, d) {
      ctx.fillStyle = '#6d6390';
      ctx.fillRect(0, 0, w, d);
      for (let row = 0; row * 0.5 < d; row++) for (let x = -(row % 2) * 0.35; x < w; x += 0.72) {
        ctx.fillStyle = ['#9d93bd', '#8f85b2', '#aaa1c8', '#857ba8'][Math.floor(noise(row * 9 + Math.round(x * 5) + 20) * 4)]!;
        ctx.fillRect(x + 0.025, row * 0.5 + 0.025, 0.67, 0.45);
      }
      // 發光的魔法陣
      for (let n = 0; n < Math.max(1, Math.round(d / 3)); n++) {
        const [cx, cy, r] = [w * 0.6, ((n + 0.5) * d) / Math.max(1, Math.round(d / 3)), 1.05];
        ctx.strokeStyle = '#ffe58a';
        ctx.lineWidth = 0.05;
        for (const k of [1, 0.86, 0.42]) {
          ctx.beginPath();
          ctx.arc(cx, cy, r * k, 0, 7);
          ctx.stroke();
        }
        ctx.lineWidth = 0.035;
        for (const from of [0, Math.PI]) {
          ctx.beginPath();
          for (let k = 0; k <= 3; k++) ctx.lineTo(cx + Math.sin(from + (k * Math.PI * 2) / 3) * r * 0.86, cy - Math.cos(from + (k * Math.PI * 2) / 3) * r * 0.86);
          ctx.stroke();
        }
        ctx.fillStyle = '#c9f0ff';
        for (let k = 0; k < 12; k++) {
          ctx.beginPath();
          ctx.arc(cx + Math.cos((k * Math.PI) / 6) * r * 0.93, cy + Math.sin((k * Math.PI) / 6) * r * 0.93, 0.03, 0, 7);
          ctx.fill();
        }
      }
    },
    fence(s, glow, i) {
      // 石頭欄杆，柱子上是水晶
      s.box(1, 0.09, 0.16, '#8f85b2', {}, 0.02).box(1, 0.07, 0.17, '#b5adcf', { at: [0, 0.38, 0] }, 0.02);
      for (let k = 0; k < 3; k++) turn(s, [[0.05, 0], [0.075, 0.07], [0.035, 0.16], [0.06, 0.26], [0.05, 0.3]], '#cfc8e2', [-0.18 + k * 0.23, 0.09, 0]);
      s.box(0.2, 0.46, 0.2, '#a79ec4', { at: [-0.5, 0, 0] }, 0.02);
      const color = ['#b06be0', '#5ad0e8', '#ff7ac0'][i % 3]!;
      for (const [dx, h, lean] of [[0, 0.24, 0], [-0.05, 0.16, 0.4], [0.05, 0.15, -0.4]] as const) s.tube(0, 0.045, h, color, { at: [-0.5 + dx, 0.46, 0], rot: [0, 0, lean] }, 5);
      if (i % 2) glow.ball(0.04, 0.04, 0.04, WHITE, { at: [0, 0.49, 0] }, 8);
    },
    gate(s, glow, w) {
      // 尖拱石門，中間飄著水晶球
      const stone = ['#a79ec4', '#968cb8', '#b9b1d2'];
      for (const side of [-1, 1]) {
        for (let k = 0; k < 6; k++) s.box(0.36 - (k % 2) * 0.05, 0.25, 0.32, stone[k % 3]!, { at: [side * 0.98, k * 0.25, 0] }, 0.03);
        for (let k = 0; k < 5; k++) s.box(0.3, 0.27, 0.3, stone[(k + 1) % 3]!, { at: [side * (0.94 - k * 0.2), 1.46 + k * 0.17, 0], rot: [0, 0, side * (0.35 + k * 0.11)] }, 0.03);
        // 兩邊的小尖塔
        const x = side * (w / 2 - 0.3);
        s.tube(0.2, 0.23, 1.1, stone[1]!, { at: [x, 0, 0] }, 12).tube(0.25, 0.22, 0.12, stone[2]!, { at: [x, 1.08, 0] }, 12).tube(0, 0.28, 0.6, '#6a3fb0', { at: [x, 1.2, 0] }, 12).ball(0.045, 0.045, 0.045, GOLD, { at: [x, 1.82, 0] }, 8);
        glow.box(0.09, 0.2, 0.03, WHITE, { at: [x, 0.6, 0.21] }, 0.02);
        s.box(0.02, 0.32, 0.2, '#ff5c8a', { at: [x + side * 0.06, 1.75, 0.02] }, 0.005);
      }
      s.put(star(0.2, 0.1, GOLD), { at: [0, 2.4, 0.05] });
      s.tube(0.16, 0.24, 0.5, stone[0]!, { at: [0, 0, 0.15] }, 8).ring(0.15, 0.035, GOLD, { at: [0, 0.52, 0.15], rot: [Math.PI / 2, 0, 0] });
      s.ball(0.2, 0.2, 0.2, '#8fd8ff', { at: [0, 0.72, 0.15] }, 16).ball(0.1, 0.06, 0.05, '#e6f8ff', { at: [-0.07, 0.8, 0.3] }, 8);
      for (const [x, y] of [[-0.35, 1.15], [0.32, 1.3], [-0.15, 1.55], [0.4, 0.85]] as const) glow.ball(0.035, 0.035, 0.035, WHITE, { at: [x, y, 0.15] }, 7);
    },
    parasol(s, glow) {
      // 歪尖頂的巫師帽
      turn(s, [[0.05, 0], [0.08, 0.3], [0.05, 0.6], [0.075, 0.9], [0.05, 1.3], [0.06, 1.95]], '#8a5a3b', [0, 0, 0]);
      turn(s, [[0, 0.06], [0.5, 0.05], [1.02, -0.08], [1.04, -0.03], [0.6, 0.13], [0, 0.16]], '#5a3a9e', [0, 1.95, 0]);
      for (const [x, y, r, h, lean] of [[0, 2.05, 0.52, 0.34, 0], [0.02, 2.33, 0.41, 0.3, -0.12], [0.07, 2.58, 0.3, 0.28, -0.35], [0.18, 2.8, 0.19, 0.28, -0.8]] as const) s.tube(r * 0.74, r, h, '#6b48b8', { at: [x, y, 0], rot: [0, 0, lean] }, 18);
      s.tube(0, 0.14, 0.26, '#6b48b8', { at: [0.37, 2.98, 0], rot: [0, 0, -1.35] }, 14);
      s.ring(0.5, 0.055, '#ffd23f', { at: [0, 2.13, 0], rot: [Math.PI / 2, 0, 0] }).box(0.22, 0.17, 0.05, '#ffd23f', { at: [0, 2.05, 0.52] }, 0.02).box(0.12, 0.08, 0.06, '#5a3a9e', { at: [0, 2.095, 0.525] }, 0.01);
      for (const [a, y, r] of [[0.9, 2.38, 0.38], [2.4, 2.46, 0.36], [4.6, 2.34, 0.4]] as const) s.put(star(0.09, 0.04, '#ffe58a'), { at: [Math.cos(a) * r, y, Math.sin(a) * r], rot: [0, Math.PI / 2 - a, 0] });
      ring(6, (a) => glow.ball(0.045, 0.06, 0.045, WHITE, { at: [Math.cos(a) * 0.92, 1.74, Math.sin(a) * 0.92] }, 8));
      ring(6, (a) => s.tube(0.006, 0.006, 0.12, '#ffd23f', { at: [Math.cos(a) * 0.92, 1.78, Math.sin(a) * 0.92] }, 4));
    },
    seat(s) {
      // 高背王座雙人椅
      s.box(0.7, 0.1, 1.56, '#7a4fc0', { at: [-0.98, 0.38, 0] }, 0.05).box(0.74, 0.34, 1.62, '#8a5a3b', { at: [-0.98, 0.04, 0] }, 0.05);
      for (const z of [-0.4, 0.4]) {
        s.box(0.1, 0.6, 0.74, '#8a5a3b', { at: [-1.36, 0.4, z] }, 0.03).tube(0.02, 0.37, 0.34, '#8a5a3b', { at: [-1.36, 1.0, z], scale: [0.14, 1, 1] }, 4);
        s.box(0.08, 0.52, 0.54, '#7a4fc0', { at: [-1.31, 0.44, z] }, 0.04).tube(0.02, 0.26, 0.24, '#7a4fc0', { at: [-1.31, 0.96, z], scale: [0.14, 1, 1] }, 4);
        s.put(star(0.12, 0.05, GOLD), { at: [-1.26, 0.8, z], rot: [0, Math.PI / 2, 0] });
      }
      for (const z of [-0.8, 0, 0.8]) s.tube(0.045, 0.055, 1.05, GOLD, { at: [-1.36, 0, z] }, 8).ball(0.065, 0.065, 0.065, '#5ad0e8', { at: [-1.36, 1.1, z] }, 9);
      // 攤開的魔法書當桌面
      for (const side of [-1, 1]) {
        s.box(0.5, 0.05, 1.02, '#7a3b2a', { at: [side * 0.24, 0.6, 0], rot: [0, 0, side * 0.05] }, 0.015).box(0.45, 0.05, 0.94, '#fff6df', { at: [side * 0.235, 0.638, 0], rot: [0, 0, side * 0.03] }, 0.015);
        for (let k = 0; k < 4; k++) s.box(0.3, 0.004, 0.02, '#b59a78', { at: [side * 0.24, 0.692, -0.3 + k * 0.2], rot: [0, 0, side * 0.03] }, 0);
      }
      s.box(0.05, 0.004, 0.5, '#ff5c8a', { at: [0, 0.692, 0.32] }, 0);
      turn(s, [[0.24, 0], [0.26, 0.06], [0.07, 0.16], [0.06, 0.42], [0.2, 0.58]], '#8f85b2', [0, 0, 0]);
      // 大釜凳
      const [x, z] = [0.73, 0.14];
      turn(s, [[0, 0.05], [0.16, 0.06], [0.24, 0.18], [0.22, 0.32], [0.25, 0.36], [0.2, 0.38], [0, 0.38]], '#3f3a55', [x, 0, z]);
      ring(3, (a) => s.tube(0.03, 0.02, 0.1, '#3f3a55', { at: [x + Math.cos(a) * 0.15, 0, z + Math.sin(a) * 0.15] }, 6));
      s.ball(0.2, 0.075, 0.2, '#8fe08a', { at: [x, 0.38, z] }, 14).ball(0.05, 0.04, 0.05, '#c9f5b8', { at: [x + 0.08, 0.44, z + 0.05] }, 7).ball(0.035, 0.03, 0.035, '#c9f5b8', { at: [x - 0.07, 0.44, z - 0.04] }, 7);
    },
  },
};
