// 配件的模型。帽子的原點在頭頂，眼鏡的原點在兩眼中間的臉前，背飾的原點在背後。
// 頭連頭髮的半徑大約 0.27。
import * as THREE from 'three';
import type { AccessoryId } from '../outfits.ts';
import { MORE } from './accessories-more.ts';
import { THEME_HATS } from './theme-wear.ts';
import { TRADER_WEAR } from './trader-wear.ts';
import { bow, flower, lathe, star } from './tailor.ts';
import { Shape, type Vec } from './shape.ts';

const WHITE = '#ffffff';
const GOLD = '#ffc53d';
const INK = '#33262c';
const CENTER: Vec = [0, 0, 0];

/** 貼著頭頂的髮箍 */
const band = (color: string): Shape => new Shape().ring(0.262, 0.014, color, { at: [0, -0.255, 0] }, Math.PI);

const MODELS: Record<AccessoryId, () => Shape> = {
  ...MORE,
  ...THEME_HATS,
  ...TRADER_WEAR,
  catEars: () => {
    const s = band('#3a3142');
    for (const side of [-1, 1]) {
      const rot: Vec = [0, 0, side * -0.38];
      s.tube(0.006, 0.085, 0.17, '#3a3142', { at: [side * 0.16, -0.035, 0], rot, scale: [1, 1, 0.5] }, 12);
      s.tube(0.004, 0.052, 0.11, '#ff9ebc', { at: [side * 0.163, -0.025, 0.025], rot, scale: [1, 1, 0.4] }, 10);
    }
    return s;
  },
  bunnyEars: () => {
    const s = band(WHITE);
    for (const side of [-1, 1]) {
      const rot: Vec = [0, 0, side * -0.2];
      s.ball(0.055, 0.17, 0.03, WHITE, { at: [side * 0.11, 0.14, 0], rot }, 14).ball(0.03, 0.125, 0.015, '#ffb0c8', { at: [side * 0.11, 0.14, 0.022], rot }, 12);
    }
    return s;
  },
  ribbon: () => bow(new Shape(), [0.06, 0.055, 0.02], 0.17, '#ff4f7d', [0, 0, -0.12]),
  flowers: () => {
    const s = new Shape().ring(0.25, 0.018, '#4fae5c', { at: [0, -0.085, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      flower(s, [Math.sin(a) * 0.265, -0.075, Math.cos(a) * 0.265], i % 2 ? 0.045 : 0.058, ['#ff8fb8', '#fff6fa', '#ffcf5c', '#c9a0ff'][i % 4]!, [-0.35 * Math.cos(a), a, 0]);
      s.ball(0.03, 0.012, 0.02, '#4fae5c', { at: [Math.sin(a + 0.26) * 0.27, -0.09, Math.cos(a + 0.26) * 0.27] }, 7);
    }
    return s;
  },
  headphones: () => {
    const s = new Shape().ring(0.315, 0.024, '#ff6f91', { at: [0, -0.3, 0] }, Math.PI);
    for (const side of [-1, 1]) {
      s.ball(0.04, 0.095, 0.095, '#fff4f7', { at: [side * 0.315, -0.32, 0] }, 16).ball(0.03, 0.065, 0.065, '#ff6f91', { at: [side * 0.335, -0.32, 0] }, 14);
    }
    return s;
  },
  halo: () => new Shape().ring(0.17, 0.02, '#ffe27a', { at: [0, 0.16, 0], rot: [Math.PI / 2 - 0.15, 0, 0] }),
  maidBand: () => {
    const s = band(WHITE);
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.16;
      s.ball(0.034, 0.046, 0.024, WHITE, { at: [Math.sin(a) * 0.26, Math.cos(a) * 0.26 - 0.235, 0.01], rot: [0, 0, -a] }, 9);
    }
    for (const side of [-1, 1]) bow(s, [side * 0.235, -0.13, 0.02], 0.05, '#3b3350', [0, 0, side * -0.9]);
    return s;
  },
  sakura: () => {
    const s = new Shape();
    flower(s, [0.2, -0.04, 0.12], 0.085, '#ff9dbd', [-0.2, 0.6, -0.4]);
    flower(s, [0.12, 0.015, 0.1], 0.055, WHITE, [-0.4, 0.3, 0]);
    flower(s, [0.25, -0.13, 0.12], 0.055, '#ffd0de', [0, 0.7, 0]);
    for (let i = 0; i < 4; i++) s.ball(0.017, 0.017, 0.017, i % 2 ? GOLD : '#ff9dbd', { at: [0.29, -0.18 - i * 0.04, 0.13] }, 8);
    return s;
  },
  berryHat: () => {
    const s = new Shape();
    lathe(s, [[0.26, -0.1], [0.265, -0.04], [0.22, 0.07], [0.12, 0.17], [0.001, 0.21]], '#ff4767', 1, CENTER);
    s.ring(0.258, 0.022, '#ffd9e2', { at: [0, -0.1, 0], rot: [Math.PI / 2, 0, 0] });
    for (const [row, [r, y, count]] of ([[0.268, -0.04, 9], [0.238, 0.045, 7], [0.17, 0.125, 5]] as const).entries()) {
      for (let i = 0; i < count; i++) {
        const a = ((i + row / 2) / count) * Math.PI * 2;
        s.ball(0.01, 0.016, 0.01, '#ffe27a', { at: [Math.sin(a) * r, y, Math.cos(a) * r] }, 6);
      }
    }
    for (let i = 0; i < 6; i++) s.ball(0.035, 0.014, 0.08, '#3fae4c', { at: [Math.sin(i * 1.047) * 0.07, 0.205, Math.cos(i * 1.047) * 0.07], rot: [0.35, i * 1.047, 0] }, 8);
    return s.tube(0.014, 0.02, 0.07, '#3fae4c', { at: [0, 0.2, 0], rot: [0, 0, -0.2] }, 8);
  },
  lopHat: () => {
    const honey = '#f6c873';
    const cream = '#fff6e0';
    const s = new Shape();
    lathe(s, [[0.262, -0.1], [0.262, -0.02], [0.215, 0.07], [0.12, 0.125], [0.001, 0.14]], honey, 1, CENTER);
    lathe(s, [[0.272, -0.108], [0.278, -0.08], [0.268, -0.052]], cream, 1, CENTER);
    // 從頭頂兩側垂下來的長耳朵
    for (const side of [-1, 1]) {
      s.ball(0.1, 0.055, 0.06, honey, { at: [side * 0.22, 0.08, 0.02], rot: [0, 0, side * -0.4] }, 12);
      s.ball(0.07, 0.21, 0.045, honey, { at: [side * 0.345, -0.11, 0.04], rot: [0, 0, side * 0.2] }, 14);
      s.ball(0.043, 0.16, 0.02, '#ffe3c2', { at: [side * 0.35, -0.125, 0.072], rot: [0, 0, side * 0.2] }, 12);
    }
    for (let i = 0; i < 4; i++) s.ball(0.026, 0.026, 0.012, '#5cb85a', { at: [0.13 + Math.cos(i * 1.571 + 0.785) * 0.029, 0.03 + Math.sin(i * 1.571 + 0.785) * 0.029, 0.212], rot: [-0.3, 0.5, 0] }, 8);
    return s;
  },
  batHat: () => {
    const navy = '#2c3f73';
    const lemon = '#ffe25a';
    const s = new Shape();
    lathe(s, [[0.262, -0.1], [0.258, -0.02], [0.2, 0.07], [0.11, 0.115], [0.001, 0.125]], navy, 1, CENTER);
    lathe(s, [[0.268, -0.104], [0.266, -0.078]], '#3fa7a0', 1, CENTER);
    // 又寬又短的蝙蝠耳朵
    for (const side of [-1, 1]) {
      s.tube(0.004, 0.095, 0.19, navy, { at: [side * 0.15, 0.04, 0], rot: [0, 0, side * -0.42], scale: [1, 1, 0.45] }, 14);
      s.tube(0.003, 0.06, 0.13, '#3fa7a0', { at: [side * 0.16, 0.06, 0.028], rot: [0, 0, side * -0.42], scale: [1, 1, 0.35] }, 12);
    }
    // 彎彎的月亮
    const moon = new THREE.Shape();
    for (let i = 0; i <= 32; i++) {
      // 先沿外圈走，再沿往右偏的內圈走回來
      const a = 0.75 + ((i <= 16 ? i : 32 - i) / 16) * (Math.PI * 2 - 1.5);
      const [x, y] = i <= 16 ? [Math.cos(a) * 0.06, Math.sin(a) * 0.06] : [0.0439 + Math.cos(Math.PI + (a - Math.PI) * 0.62) * 0.047, Math.sin(Math.PI + (a - Math.PI) * 0.62) * 0.0425];
      if (i === 0) moon.moveTo(x, y);
      else moon.lineTo(x, y);
    }
    return s.add(new THREE.ExtrudeGeometry(moon, { depth: 0.02, bevelEnabled: false }), lemon, { at: [0, 0, 0.236], rot: [-0.3, 0, 0] });
  },
  witchHat: () => {
    const s = new Shape();
    lathe(s, [[0.4, -0.1], [0.36, -0.088], [0.235, -0.07], [0.19, 0.06], [0.11, 0.22], [0.05, 0.32]], '#5a43b0', 1, CENTER);
    lathe(s, [[0.238, -0.068], [0.224, -0.02]], GOLD, 1, CENTER);
    s.tube(0.012, 0.052, 0.12, '#5a43b0', { at: [0, 0.31, 0], rot: [0, 0, -0.75] }, 12);
    star(s, [0, 0.07, 0.19], 0.055, '#ffe27a', [-0.35, 0, 0]);
    star(s, [0.13, 0.15, 0.1], 0.03, '#ffe27a', [-0.3, 0.9, 0]);
    return star(s, [-0.17, 0.02, 0.135], 0.032, '#ffe27a', [-0.2, -0.9, 0]);
  },
  santaHat: () => {
    const red = '#e0303c';
    const s = new Shape();
    lathe(s, [[0.255, -0.08], [0.24, 0.02], [0.17, 0.13], [0.09, 0.2], [0.001, 0.23]], red, 1, CENTER);
    s.tube(0.03, 0.1, 0.17, red, { at: [0.02, 0.15, 0], rot: [0, 0, -1.15] }, 12).tube(0.015, 0.034, 0.12, red, { at: [0.165, 0.215, 0], rot: [0, 0, -2.3] }, 10);
    s.ball(0.055, 0.055, 0.055, WHITE, { at: [0.265, 0.12, 0] }, 12);
    for (let i = 0; i < 18; i++) s.ball(0.045, 0.04, 0.045, WHITE, { at: [Math.cos(i * 0.349) * 0.255, -0.085, Math.sin(i * 0.349) * 0.255] }, 8);
    return s;
  },
  chefHat: () => {
    const s = new Shape().tube(0.2, 0.2, 0.15, WHITE, { at: [0, -0.07, 0] }, 24);
    for (let i = 0; i < 7; i++) s.ball(0.11, 0.1, 0.11, WHITE, { at: [Math.cos(i * 0.898) * 0.14, 0.14, Math.sin(i * 0.898) * 0.14] }, 12);
    return s.ball(0.16, 0.11, 0.16, WHITE, { at: [0, 0.17, 0] }).tube(0.204, 0.204, 0.03, '#e2384d', { at: [0, -0.07, 0] }, 24);
  },
  beret: () =>
    new Shape()
      .ball(0.29, 0.09, 0.28, '#a9713d', { at: [0.03, 0.005, 0], rot: [0, 0, -0.14] }, 20)
      .tube(0.2, 0.21, 0.05, '#7d5730', { at: [0, -0.08, 0] }, 20)
      .tube(0.01, 0.016, 0.05, '#7d5730', { at: [0.04, 0.08, 0] }, 8),
  dinoHat: () => {
    const s = new Shape();
    const green = '#5ec46a';
    lathe(s, [[0.3, -0.15], [0.315, -0.06], [0.28, 0.04], [0.18, 0.12], [0.001, 0.15]], green, 1.02, [0, 0, -0.015]);
    s.ball(0.16, 0.065, 0.12, green, { at: [0, -0.04, 0.25] }, 14);
    for (const side of [-1, 1]) {
      s.ball(0.052, 0.06, 0.05, green, { at: [side * 0.13, 0.1, 0.15] }, 12).ball(0.036, 0.044, 0.022, WHITE, { at: [side * 0.135, 0.108, 0.185] }, 10);
      s.ball(0.018, 0.026, 0.012, INK, { at: [side * 0.13, 0.108, 0.205] }, 8).ball(0.012, 0.008, 0.01, '#2f7d3b', { at: [side * 0.04, 0, 0.358] }, 6);
    }
    for (let i = -3; i <= 3; i++) s.tube(0.002, 0.02, 0.035, WHITE, { at: [i * 0.042, -0.085, 0.345 - Math.abs(i) * 0.017], rot: [Math.PI, 0, 0] }, 6);
    for (const [y, z, tilt] of [[0.13, 0.05, 0.1], [0.11, -0.11, -0.5], [0.03, -0.23, -1]] as const) s.tube(0.002, 0.055, 0.1, '#ff9a3d', { at: [0, y, z], rot: [tilt, 0, 0], scale: [0.4, 1, 1] }, 8);
    return s;
  },
  sailorHat: () =>
    new Shape()
      .tube(0.2, 0.18, 0.09, WHITE, { at: [0, -0.03, 0] }, 22)
      .tube(0.25, 0.22, 0.07, WHITE, { at: [0, -0.085, 0] }, 22)
      .tube(0.226, 0.222, 0.02, '#3a63c8', { at: [0, -0.087, 0] }, 22)
      .ball(0.03, 0.03, 0.012, GOLD, { at: [0, -0.05, 0.236] }, 10),
  crown: () => {
    const s = new Shape();
    lathe(s, [[0.14, -0.05], [0.15, 0.02]], GOLD, 1, CENTER);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const [x, z] = [Math.sin(a) * 0.15, Math.cos(a) * 0.15];
      s.tube(0.003, 0.045, 0.11, GOLD, { at: [x, 0.005, z], rot: [0.1 * Math.cos(a), 0, -0.1 * Math.sin(a)] }, 8).ball(0.018, 0.018, 0.018, i % 2 ? '#ff5c9a' : '#7cc7f5', { at: [x * 1.08, 0.125, z * 1.08] }, 8);
    }
    return s.ring(0.145, 0.014, '#ffe08a', { at: [0, -0.045, 0], rot: [Math.PI / 2, 0, 0] }).ball(0.026, 0.026, 0.014, '#ff5c9a', { at: [0, -0.01, 0.152] }, 10);
  },
  antenna: () => {
    const s = band('#aeb7cc');
    for (const side of [-1, 1]) s.tube(0.008, 0.01, 0.15, '#aeb7cc', { at: [side * 0.1, 0.005, 0], rot: [0, 0, side * -0.3] }, 8).ball(0.042, 0.042, 0.042, side > 0 ? '#ff7a3d' : '#39c0f0', { at: [side * 0.148, 0.17, 0] }, 12);
    return s;
  },
  duckHat: () => {
    const s = new Shape();
    lathe(s, [[0.36, -0.15], [0.29, -0.09], [0.27, 0], [0.18, 0.1], [0.001, 0.14]], '#ffd23a', 1, CENTER);
    s.ball(0.085, 0.022, 0.085, '#f29a2e', { at: [0, 0, 0.29], rot: [0.12, 0, 0] }, 12).ball(0.07, 0.018, 0.06, '#e5861c', { at: [0, -0.025, 0.28], rot: [0.25, 0, 0] }, 10);
    for (const side of [-1, 1]) s.ball(0.024, 0.03, 0.014, INK, { at: [side * 0.105, 0.045, 0.222], rot: [-0.5, side * 0.4, 0] }, 9).ball(0.008, 0.01, 0.006, WHITE, { at: [side * 0.105 + 0.008, 0.058, 0.233] }, 6);
    for (let i = -1; i <= 1; i++) s.ball(0.012, 0.045, 0.012, '#ffd23a', { at: [i * 0.018, 0.165, 0], rot: [0, 0, i * -0.5] }, 7);
    return s;
  },
  roundGlasses: () => {
    const s = new Shape().box(0.07, 0.01, 0.01, '#7a4a2a', { at: [0, 0.012, 0.01] }, 0.003);
    for (const side of [-1, 1]) s.ring(0.072, 0.009, '#7a4a2a', { at: [side * 0.105, 0, 0], rot: [0, side * 0.2, 0] }).box(0.01, 0.01, 0.16, '#7a4a2a', { at: [side * 0.19, 0.01, -0.08], rot: [0, side * -0.12, 0] }, 0.003);
    return s;
  },
  sunglasses: () => {
    const black = '#26222c';
    const s = new Shape().box(0.12, 0.016, 0.014, black, { at: [0, 0.03, 0.006] }, 0.004);
    for (const side of [-1, 1]) {
      s.box(0.15, 0.095, 0.018, black, { at: [side * 0.105, -0.048, 0], rot: [0, side * 0.2, 0] }, 0.03);
      s.box(0.03, 0.012, 0.006, '#8fa6d8', { at: [side * 0.105 - 0.03, 0.012, 0.016], rot: [0, side * 0.2, 0.5] }, 0.002);
      s.box(0.012, 0.014, 0.16, black, { at: [side * 0.185, 0.02, -0.08], rot: [0, side * -0.12, 0] }, 0.003);
    }
    return s;
  },
  heartGlasses: () => {
    const pink = '#ff5c8d';
    const heart = new Shape().ball(0.032, 0.036, 0.01, pink, { at: [0, -0.01, 0] }, 10).ball(0.014, 0.01, 0.004, WHITE, { at: [-0.035, 0.035, 0.011] }, 7);
    for (const lobe of [-1, 1]) heart.ball(0.046, 0.04, 0.01, pink, { at: [lobe * 0.03, 0.022, 0] }, 12).ball(0.026, 0.066, 0.009, pink, { at: [lobe * 0.026, -0.018, 0], rot: [0, 0, lobe * -0.75] }, 10);
    const s = new Shape().box(0.06, 0.012, 0.012, '#ff3f76', { at: [0, 0.015, 0.008] }, 0.004);
    for (const side of [-1, 1]) s.put(heart, { at: [side * 0.107, 0, 0], rot: [0, side * 0.2, 0], scale: [1.1, 1.1, 1] }).box(0.01, 0.012, 0.16, '#ff3f76', { at: [side * 0.19, 0.015, -0.08], rot: [0, side * -0.12, 0] }, 0.003);
    return s;
  },
  angelWings: () => {
    const s = new Shape();
    for (const side of [-1, 1]) {
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 5 - row; i++) {
          const reach = 0.08 + i * 0.062;
          s.ball(0.045, 0.12 - i * 0.012 - row * 0.015, 0.016, row === 0 ? '#f2f5ff' : WHITE, { at: [side * (0.04 + reach), i * 0.045 + row * 0.05, -0.02 - reach * 0.25 + row * 0.016], rot: [0, side * 0.3, side * (0.25 + i * 0.2)] }, 9);
        }
      }
    }
    return s;
  },
  devilWings: () => {
    const wing = new THREE.Shape();
    wing.moveTo(0, 0);
    for (const [x, y] of [[0.1, 0.16], [0.32, 0.25], [0.3, 0.13], [0.36, 0.02], [0.24, 0.04], [0.2, -0.08], [0.11, 0]] as const) wing.lineTo(x, y);
    const s = new Shape();
    for (const side of [-1, 1]) {
      s.add(new THREE.ExtrudeGeometry(wing, { depth: 0.018, bevelEnabled: false }), '#5b2a78', { at: [side * 0.03, 0, -0.02], rot: [0, side > 0 ? 0.35 : Math.PI - 0.35, 0] });
      s.tube(0.01, 0.018, 0.19, '#8c46b0', { at: [side * 0.03, 0, -0.015], rot: [0, 0, side * -0.56] }, 8);
    }
    return s;
  },
  butterfly: () => {
    const s = new Shape();
    for (const side of [-1, 1]) {
      const up: Vec = [0, side * 0.35, side * -0.6];
      const down: Vec = [0, side * 0.35, side * 0.6];
      s.ball(0.15, 0.17, 0.012, '#5c8cff', { at: [side * 0.17, 0.12, -0.06], rot: up }, 14).ball(0.1, 0.12, 0.014, '#9fd0ff', { at: [side * 0.18, 0.125, -0.06], rot: up }, 12);
      s.ball(0.1, 0.12, 0.012, '#b77bff', { at: [side * 0.13, -0.09, -0.045], rot: down }, 12).ball(0.06, 0.075, 0.014, '#e6c6ff', { at: [side * 0.135, -0.095, -0.045], rot: down }, 10);
      for (const [x, y] of [[0.25, 0.21], [0.28, 0.13]] as const) s.ball(0.02, 0.02, 0.016, '#fff3b0', { at: [side * x, y, -0.085] }, 7);
    }
    return s;
  },
  backpack: () => {
    const fur = '#c98a52';
    const s = new Shape().box(0.22, 0.22, 0.11, fur, { at: [0, -0.13, -0.06] }, 0.05).ball(0.07, 0.05, 0.03, '#fff0d6', { at: [0, -0.04, -0.115] }, 12).ball(0.022, 0.016, 0.014, INK, { at: [0, -0.025, -0.143] }, 8);
    for (const side of [-1, 1]) {
      s.ball(0.045, 0.045, 0.03, fur, { at: [side * 0.085, 0.1, -0.06] }, 10).ball(0.013, 0.016, 0.01, INK, { at: [side * 0.05, 0.025, -0.118] }, 7);
      s.box(0.03, 0.2, 0.014, '#8a5830', { at: [side * 0.08, -0.1, 0.26], rot: [-0.06, 0, 0] }, 0.006);
    }
    return s;
  },
};

export function accessoryShape(id: AccessoryId): Shape {
  return MODELS[id]();
}
