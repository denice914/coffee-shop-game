// 場景專屬客人的造型（二）：和風茶屋、魔法城堡、冬日小屋、花園、雲端。
import * as THREE from 'three';
import type { LocalId } from '../locals.ts';
import { DOME, FLAT, INK, O, chain, hood, type Costume } from './locals-a.ts';
import { Shape, type Vec } from './shape.ts';
import { DEEP, GOLD, SIDES, WHITE, Z, around, bow, flower, lathe, lean, panel, plate, star, surface, wrap, type Profile } from './tailor.ts';

type B = 'samurai' | 'fox' | 'roseKnight' | 'dragonling' | 'snowman' | 'reindeer' | 'sunflower' | 'snail' | 'balloonist' | 'thunder';

export const LOCALS_B: Record<Extract<LocalId, B>, Costume> = {
  // 弦月頭盔、一片一片的肩甲和裙甲，背後插著旗子
  samurai: {
    body(c) {
      const red = '#b8283c';
      const lace = '#ffc53d';
      const navy = '#2f3558';
      c.torso(navy, 1.12).sleeves(navy, { width: 0.052, lower: red, cuff: GOLD }).legs(navy, red, INK, { wide: 1.18, boot: 0.05 });
      const s = c.on('spine');
      for (let i = 0; i < 4; i++) lathe(s, [[0.146 + (i > 2 ? -0.008 : 0), 0.61 + i * 0.05], [0.15 + (i > 2 ? -0.01 : 0), 0.652 + i * 0.05]], i % 2 ? '#d8445a' : red);
      for (let i = 0; i < 4; i++) around(12, (a) => s.box(0.012, 0.022, 0.008, lace, { at: [Math.sin(a) * 0.151, 0.622 + i * 0.05, Z + Math.cos(a) * 0.14], rot: [0, a, 0] }, 0.002));
      flower(s, [0, 0.75, Z + 0.148], 0.04, '#ffc0d4');
      for (const [side, sign] of SIDES) {
        // 肩甲：四片往外斜的長板
        const arm = c.on(`${side}UpperArm`);
        for (let i = 0; i < 4; i++) arm.box(0.03, 0.05, 0.19 + i * 0.012, i % 2 ? '#d8445a' : red, { at: [sign * (0.168 + i * 0.018), 0.795 - i * 0.045, 0], rot: [0, 0, sign * 0.36] }, 0.008).box(0.034, 0.009, 0.192 + i * 0.012, lace, { at: [sign * (0.17 + i * 0.018), 0.79 - i * 0.045, 0], rot: [0, 0, sign * 0.36] }, 0.003);
        c.on(`${side}LowerLeg`).box(0.09, 0.15, 0.03, red, { at: [sign * 0.048, 0.13, 0.042] }, 0.01).box(0.092, 0.012, 0.034, lace, { at: [sign * 0.048, 0.24, 0.042] }, 0.003);
      }
      const hips = c.on('hips');
      around(7, (a) => {
        for (let i = 0; i < 3; i++) hips.box(0.118, 0.066, 0.02, i % 2 ? '#d8445a' : red, { at: [Math.sin(a) * (0.158 + i * 0.022), 0.53 - i * 0.068, Z + Math.cos(a) * (0.15 + i * 0.022)], rot: lean(a, -0.3) }, 0.007);
      });
      // 腰上的刀
      const sword = new Shape().tube(0.014, 0.016, 0.42, INK, {}, 8).tube(0.032, 0.032, 0.012, GOLD, { at: [0, 0.42, 0] }, 12).tube(0.014, 0.014, 0.13, WHITE, { at: [0, 0.43, 0] }, 8);
      for (let i = 0; i < 4; i++) sword.ring(0.015, 0.004, navy, { at: [0, 0.45 + i * 0.028, 0], rot: FLAT });
      hips.put(sword, { at: [0.215, 0.42, Z - 0.24], rot: [1.05, 0, -0.1] });
      // 背旗
      s.tube(0.01, 0.01, 0.92, '#8a5a34', { at: [-0.1, 0.62, Z - 0.17] }, 7).tube(0.008, 0.008, 0.24, '#8a5a34', { at: [-0.1, 1.52, Z - 0.17], rot: [0, 0, 1.57] }, 6);
      s.box(0.22, 0.52, 0.012, WHITE, { at: [-0.215, 0.99, Z - 0.17] }, 0.004).box(0.222, 0.05, 0.014, red, { at: [-0.215, 1.0, Z - 0.17] }, 0.003);
      flower(s, [-0.215, 1.29, Z - 0.16], 0.075, '#ff8fb0');
    },
    head(s) {
      const dark = '#2f3558';
      lathe(s, [[0.292, -0.11], [0.29, -0.01], [0.23, 0.09], [0.12, 0.15], [0.001, 0.165]], dark, 1, O);
      around(10, (a) => s.box(0.012, 0.2, 0.012, '#5a6290', { at: [Math.sin(a) * 0.272, -0.06, Math.cos(a) * 0.272], rot: lean(a, -0.5) }, 0.004));
      s.ball(0.04, 0.025, 0.04, GOLD, { at: [0, 0.165, 0] }, 10);
      s.ball(0.21, 0.018, 0.11, '#b8283c', { at: [0, -0.105, 0.24], rot: [0.32, 0, 0] }, 18);
      // 往外張開的護頸，前面留開
      for (let i = 0; i < 3; i++) s.add(new THREE.LatheGeometry([new THREE.Vector2(0.335 + i * 0.034, -0.215 - i * 0.07), new THREE.Vector2(0.285 + i * 0.034, -0.12 - i * 0.07)], 24, 0.98, Math.PI * 2 - 1.96), i % 2 ? '#d8445a' : '#b8283c');
      for (const side of [-1, 1]) s.ball(0.065, 0.055, 0.02, '#b8283c', { at: [side * 0.27, -0.12, 0.13], rot: [0, side * 0.9, side * 0.3] }, 10).ball(0.022, 0.022, 0.02, GOLD, { at: [side * 0.285, -0.12, 0.142] }, 8);
      // 大大的弦月
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const a = Math.PI * (1.06 + t * 0.88);
        const r = 0.007 + Math.sin(t * Math.PI) * 0.03;
        s.ball(r, r, 0.014, GOLD, { at: [Math.cos(a) * 0.25, 0.265 + Math.sin(a) * 0.23, 0.275 - Math.abs(t - 0.5) * 0.05] }, 8);
      }
    },
  },

  // 立起來的大耳朵、側戴的狐面、五條白尖尾巴
  fox: {
    body(c) {
      const red = '#e2404f';
      const fur = '#ffb35c';
      c.torso(WHITE, 1.06).sleeves(WHITE, { width: 0.058, flare: 1.9, cuff: red }).legs(WHITE, WHITE, '#8a5a34');
      const hips = c.on('hips');
      const skirt: Profile = [[0.205, 0.2], [0.19, 0.34], [0.16, 0.5], [0.118, 0.64]];
      lathe(hips, skirt, red);
      around(12, (a) => hips.box(0.012, 0.42, 0.012, '#b92a3c', { at: [Math.sin(a) * 0.198, 0.2, Z + Math.cos(a) * 0.182], rot: lean(a, -0.2) }, 0.004));
      bow(hips, [0.04, 0.6, Z + 0.135], 0.07, WHITE);
      const s = c.on('spine');
      for (const side of [-1, 1]) s.box(0.036, 0.22, 0.014, red, { at: [side * 0.038, 0.66, Z + 0.112], rot: [-0.05, 0, side * 0.3] }, 0.004);
      s.ring(0.082, 0.014, red, { at: [0, 0.855, Z], rot: FLAT }).ball(0.032, 0.032, 0.03, GOLD, { at: [0, 0.82, Z + 0.1] }, 11).box(0.026, 0.006, 0.006, INK, { at: [0, 0.808, Z + 0.129] }, 0);
      // 五條尾巴像扇子打開
      for (let k = -2; k <= 2; k++) {
        const a = k * 0.5;
        chain(hips, 11, (i) => (i > 8 ? '#fff8ea' : i % 2 ? '#ffa347' : fur), (t) => {
          const d = 0.08 + t * 0.52;
          return [Math.sin(a) * d * 1.05, 0.5 + Math.cos(a) * d * 0.95 - 0.05, Z - 0.16 - Math.sin(t * 2.4) * 0.1];
        }, (t) => 0.032 + Math.sin(Math.min(1, t * 0.98) * Math.PI * 0.93) * 0.056, 9);
      }
    },
    head(s) {
      const fur = '#ffb35c';
      for (const side of [-1, 1]) {
        s.add(new THREE.ConeGeometry(0.105, 0.27, 4), fur, { at: [side * 0.165, 0.1, 0], rot: [0.05, Math.PI / 4, side * -0.28], scale: [1, 1, 0.5] });
        s.add(new THREE.ConeGeometry(0.066, 0.18, 4), '#fff1dc', { at: [side * 0.162, 0.082, 0.034], rot: [0.05, Math.PI / 4, side * -0.28], scale: [1, 1, 0.3] });
        s.add(new THREE.ConeGeometry(0.044, 0.09, 4), '#7a3f22', { at: [side * 0.198, 0.204, 0.0], rot: [0.05, Math.PI / 4, side * -0.28], scale: [1, 1, 0.55] });
      }
      s.ring(0.27, 0.013, '#e2404f', { at: [0, -0.1, 0], rot: [Math.PI / 2 - 0.12, 0, 0] });
      // 狐狸面具斜斜掛在旁邊
      const mask = new Shape().ball(0.115, 0.125, 0.045, WHITE, {}, 16).ball(0.05, 0.045, 0.06, WHITE, { at: [0, -0.05, 0.03] }, 10).ball(0.016, 0.013, 0.014, INK, { at: [0, -0.04, 0.088] }, 7);
      for (const side of [-1, 1]) {
        mask.add(new THREE.ConeGeometry(0.044, 0.1, 4), WHITE, { at: [side * 0.07, 0.135, 0], rot: [0, 0, side * -0.22], scale: [1, 1, 0.4] }).add(new THREE.ConeGeometry(0.024, 0.06, 4), '#e2404f', { at: [side * 0.07, 0.128, 0.014], rot: [0, 0, side * -0.22], scale: [1, 1, 0.4] });
        mask.ball(0.034, 0.008, 0.01, INK, { at: [side * 0.048, 0.012, 0.043], rot: [0, side * 0.3, side * 0.5] }, 8).ball(0.03, 0.007, 0.01, '#e2404f', { at: [side * 0.07, -0.03, 0.038], rot: [0, side * 0.5, side * -0.3] }, 7);
      }
      mask.ball(0.014, 0.03, 0.01, '#e2404f', { at: [0, 0.07, 0.042] }, 7);
      s.put(mask, { at: [0.225, 0.0, 0.17], rot: [-0.25, 0.85, -0.2] });
      // 臉頰兩撮鬚毛
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) s.add(new THREE.ConeGeometry(0.022, 0.09, 5), fur, { at: [side * (0.265 + i * 0.006), -0.4 - i * 0.045, 0.1], rot: [0, 0, side * (-1.9 - i * 0.25)] });
    },
  },

  // 兩側有翅膀的頭盔、大肩甲、紋章長袍，背著長槍和盾牌
  roseKnight: {
    body(c) {
      const steel = '#dfe6f2';
      const shade = '#9aa8c4';
      const rose = '#e0486a';
      c.torso(steel, 1.14).sleeves(shade, { width: 0.054, lower: steel, cuff: GOLD }).legs(shade, steel, steel, { wide: 1.16, boot: 0.15, sole: shade });
      const hips = c.on('hips');
      const robe: Profile = [[0.205, 0.24], [0.18, 0.42], [0.142, 0.62]];
      panel(hips, robe, 0.62, 0.24, 0.62, WHITE, 0.0);
      panel(hips, robe, 0.62, 0.24, 0.27, rose, 0.006);
      const back = robe.map(([r, y]) => new THREE.Vector2(r, y));
      hips.add(new THREE.LatheGeometry(back, 16, Math.PI - 0.7, 1.4), WHITE, { at: [0, 0, Z], scale: [1, 1, DEEP] });
      for (const side of [-1, 1]) hips.box(0.02, 0.2, 0.15, steel, { at: [side * 0.165, 0.4, Z], rot: [0, 0, side * 0.2] }, 0.01);
      const s = c.on('spine');
      lathe(s, [[0.15, 0.595], [0.152, 0.63]], '#8a5a34');
      s.ball(0.12, 0.13, 0.05, WHITE, { at: [0, 0.735, Z + 0.108] }, 16);
      // 胸口的玫瑰
      const petals = (t: Shape, at: Vec, k: number) => {
        const r = new Shape();
        for (let i = 0; i < 5; i++) r.ball(0.026, 0.026, 0.014, rose, { at: [Math.cos(i * 1.257) * 0.026, Math.sin(i * 1.257) * 0.026, 0] }, 9);
        for (let i = 0; i < 3; i++) r.ball(0.017, 0.017, 0.014, '#ff7f9a', { at: [Math.cos(i * 2.09 + 0.5) * 0.012, Math.sin(i * 2.09 + 0.5) * 0.012, 0.01] }, 8);
        r.ball(0.01, 0.01, 0.012, '#b92a4c', { at: [0, 0, 0.018] }, 7);
        for (const side of [-1, 1]) r.ball(0.028, 0.012, 0.007, '#4fa65a', { at: [side * 0.055, -0.022, -0.004], rot: [0, 0, side * -0.5] }, 8);
        t.put(r, { at, scale: [k, k, k] });
      };
      petals(s, [0, 0.745, Z + 0.158], 1.15);
      for (const [side, sign] of SIDES) {
        const arm = c.on(`${side}UpperArm`);
        arm.ball(0.115, 0.075, 0.105, steel, { at: [sign * 0.138, 0.83, 0], rot: [0, 0, sign * -0.4] }, 16).ball(0.09, 0.05, 0.09, shade, { at: [sign * 0.165, 0.775, 0], rot: [0, 0, sign * -0.4] }, 14);
        arm.tube(0.002, 0.026, 0.075, GOLD, { at: [sign * 0.168, 0.885, 0], rot: [0, 0, sign * -0.45] }, 8);
        c.on(`${side}LowerLeg`).ball(0.056, 0.06, 0.04, steel, { at: [sign * 0.05, 0.32, 0.036] }, 11);
      }
      // 盾牌
      const shield = new Shape();
      plate(shield, [[-0.17, 0.19], [0, 0.225], [0.17, 0.19], [0.165, -0.02], [0.1, -0.16], [0, -0.24], [-0.1, -0.16], [-0.165, -0.02]], 0.03, GOLD, [0, 0, 0]);
      plate(shield, [[-0.145, 0.168], [0, 0.198], [0.145, 0.168], [0.14, -0.015], [0.085, -0.14], [0, -0.21], [-0.085, -0.14], [-0.14, -0.015]], 0.02, rose, [0, 0, 0.022]);
      petals(shield, [0, 0.01, 0.048], 2.1);
      s.put(shield, { at: [0.04, 0.73, Z - 0.17], rot: [0, Math.PI, 0.12] });
      // 長槍和小三角旗
      const lance = new Shape().tube(0.013, 0.013, 1.25, '#b98a52', {}, 8).tube(0.02, 0.06, 0.09, steel, { at: [0, 0.28, 0] }, 12).tube(0.001, 0.034, 0.16, steel, { at: [0, 1.24, 0] }, 10);
      plate(lance, [[0, 0], [0.24, -0.06], [0, -0.14]], 0.008, rose, [0.012, 1.18, 0]);
      s.put(lance, { at: [-0.3, 0.38, Z - 0.13], rot: [0, 0, -0.16] });
    },
    head(s) {
      const steel = '#dfe6f2';
      const shade = '#9aa8c4';
      hood(s, steel, 0.302, 0.92);
      s.box(0.026, 0.27, 0.3, GOLD, { at: [0, -0.07, 0.0] }, 0.01);
      // 尖尖的面罩往上掀
      s.add(new THREE.ConeGeometry(0.2, 0.17, 4), shade, { at: [0, 0.03, 0.27], rot: [0.95, Math.PI / 4, 0], scale: [1, 1, 0.55] });
      for (const side of [-1, 1]) {
        s.ball(0.05, 0.05, 0.025, GOLD, { at: [side * 0.3, -0.12, 0.03], rot: [0, side * 1.57, 0] }, 12);
        for (let i = 0; i < 4; i++) s.ball(0.022, 0.125 - i * 0.016, 0.045, i % 2 ? '#eef4ff' : WHITE, { at: [side * (0.335 + i * 0.026), 0.07 - i * 0.05, -0.02 - i * 0.022], rot: [-0.35, 0, side * (-0.2 - i * 0.28)] }, 10);
      }
      chain(s, 9, (i) => (i % 2 ? '#ff7f9a' : '#e0486a'), (t) => [0, 0.21 + Math.sin(t * 2.6) * 0.1, 0.04 - t * 0.42], (t) => 0.058 - Math.abs(t - 0.35) * 0.03, 10);
    },
  },

  // 捲角、大翅膀、長尾巴、一節一節的肚皮
  dragonling: {
    body(c) {
      const skin = '#8f6be0';
      const belly = '#ffe3a0';
      const deep = '#6a48b8';
      c.torso(skin, 1.24).sleeves(skin, { width: 0.058 }).legs(skin, skin, skin, { wide: 1.3 });
      const hips = c.on('hips');
      hips.ball(0.185, 0.165, 0.17, skin, { at: [0, 0.5, Z] }, 18);
      for (let i = 0; i < 5; i++) {
        const y = 0.4 + i * 0.058;
        (i < 3 ? hips : c.on('spine')).ball(0.115 - Math.abs(i - 1.6) * 0.014, 0.036, 0.05, i % 2 ? '#ffd27a' : belly, { at: [0, y, Z + 0.15 - Math.abs(i - 1.5) * 0.013] }, 14);
      }
      for (const [side, sign] of SIDES) {
        for (const x of [-0.04, 0, 0.04]) c.on(`${side}LowerLeg`).tube(0.002, 0.018, 0.05, WHITE, { at: [sign * 0.048 + x, 0.028, 0.105], rot: [1.45, 0, 0] }, 7);
        c.on(`${side}LowerArm`).tube(0.066, 0.072, 0.04, deep, { at: [sign * 0.17, 0.555, 0.005], rot: [0, 0, sign * 0.2] }, 12);
      }
      // 尾巴往後甩一圈，尾端是愛心形的尖
      chain(hips, 17, (i) => (i % 3 ? skin : deep), (t) => [Math.sin(t * 2.1) * 0.24, 0.4 - Math.sin(t * Math.PI) * 0.16 + t * 0.1, Z - 0.16 - Math.sin(t * 1.75) * 0.33], (t) => 0.095 - t * 0.068, 10);
      plate(hips, [[0, -0.05], [0.09, 0.05], [0.04, 0.05], [0, 0.17], [-0.04, 0.05], [-0.09, 0.05]], 0.026, '#ff9a4d', [0.22, 0.52, Z - 0.49], [0.2, -0.3, -0.4]);
      const s = c.on('spine');
      for (const side of [-1, 1]) {
        plate(s, [[0, 0], [side * 0.09, 0.2], [side * 0.22, 0.4], [side * 0.36, 0.3], [side * 0.48, 0.1], [side * 0.38, 0.06], [side * 0.33, -0.05], [side * 0.23, 0.0], [side * 0.16, -0.13], [side * 0.08, -0.05]], 0.014, '#ff9a4d', [side * 0.04, 0.76, Z - 0.16], [0.1, side * 0.42, 0]);
        // 翅膀的骨頭
        for (const [x, y] of [[0.22, 0.4], [0.36, 0.3], [0.48, 0.1]] as const) {
          const bone = new Shape().tube(0.007, 0.014, Math.hypot(x, y), deep, { rot: [0, 0, -side * Math.atan2(x, y)] }, 7);
          s.put(bone, { at: [side * 0.04, 0.76, Z - 0.148], rot: [0.1, side * 0.42, 0] });
        }
      }
      for (let i = 0; i < 4; i++) s.add(new THREE.ConeGeometry(0.034, 0.075, 4), '#ff9a4d', { at: [0, 0.62 + i * 0.075, Z - 0.17 + (i === 3 ? 0.03 : 0)], rot: [-1.3, 0, 0], scale: [0.4, 1, 1] });
    },
    head(s) {
      const skin = '#8f6be0';
      hood(s, skin, 0.298, 0.97);
      s.ball(0.155, 0.07, 0.12, skin, { at: [0, -0.035, 0.24] }, 15);
      for (const side of [-1, 1]) {
        s.ball(0.016, 0.012, 0.012, '#4c2f90', { at: [side * 0.045, -0.005, 0.348] }, 7);
        s.ball(0.05, 0.056, 0.036, WHITE, { at: [side * 0.12, 0.07, 0.2], rot: [-0.2, side * 0.4, 0] }, 11).ball(0.024, 0.036, 0.02, '#e8542f', { at: [side * 0.122, 0.07, 0.232], rot: [-0.2, side * 0.4, 0] }, 9);
        // 往後捲的角
        chain(s, 13, (i) => (i % 3 === 2 ? '#e8c070' : '#fff0c8'), (t) => [side * (0.17 + Math.sin(t * 3.3) * 0.12), 0.09 + Math.sin(t * 2.7) * 0.18, -0.03 - t * 0.17 + Math.max(0, t - 0.7) * 0.4], (t) => 0.046 - t * 0.032, 8);
        plate(s, [[0, 0.05], [side * 0.13, 0.1], [side * 0.1, 0.01], [side * 0.14, -0.06], [0, -0.05]], 0.016, '#ff9a4d', [side * 0.29, -0.34, -0.04]);
      }
      for (let i = 0; i < 4; i++) s.add(new THREE.ConeGeometry(0.042, 0.1, 4), '#ff9a4d', { at: [0, 0.17 - i * i * 0.018, 0.06 - i * 0.1], rot: [-i * 0.42, 0, 0], scale: [0.4, 1, 1] });
    },
  },

  // 兩顆大雪球、樹枝手、紅圍巾，頭上倒扣一個水桶
  snowman: {
    body(c) {
      const snow = '#f8fcff';
      c.torso(snow, 1.1).sleeves(snow, { width: 0.05, lower: '#7a5234' }).legs(snow, snow, '#5d6a86', { boot: 0.05 });
      const hips = c.on('hips');
      hips.ball(0.275, 0.26, 0.265, snow, { at: [0, 0.34, Z] }, 24);
      around(16, (a, i) => hips.ball(0.05, 0.026, 0.05, i % 2 ? '#e2f1ff' : WHITE, { at: [Math.sin(a) * 0.22, 0.115, Z + Math.cos(a) * 0.21] }, 8));
      const s = c.on('spine');
      s.ball(0.2, 0.17, 0.19, snow, { at: [0, 0.7, Z] }, 20);
      for (const [y, z] of [[0.78, 0.17], [0.7, 0.19], [0.62, 0.175]] as const) s.ball(0.024, 0.024, 0.018, INK, { at: [0, y, Z + z] }, 9);
      for (const y of [0.44, 0.33]) hips.ball(0.026, 0.026, 0.018, INK, { at: [0, y, Z + (y > 0.4 ? 0.248 : 0.268)] }, 9);
      // 圍巾
      s.ring(0.125, 0.045, '#e8344e', { at: [0, 0.855, Z], rot: FLAT });
      for (let i = 0; i < 5; i++) s.box(0.075, 0.042, 0.03, i % 2 ? WHITE : '#e8344e', { at: [0.1 + i * 0.006, 0.79 - i * 0.04, Z + 0.17 + (i > 1 ? 0.02 : i * 0.012)], rot: [-0.1, 0.35, 0.1] }, 0.008);
      for (const [side, sign] of SIDES) {
        const arm = c.on(`${side}LowerArm`);
        arm.tube(0.006, 0.012, 0.1, '#7a5234', { at: [sign * 0.19, 0.58, 0], rot: [0.5, 0, sign * -1.0] }, 6).tube(0.006, 0.012, 0.09, '#7a5234', { at: [sign * 0.18, 0.62, 0], rot: [-0.6, 0, sign * -0.8] }, 6);
      }
    },
    head(s) {
      const snow = '#f8fcff';
      hood(s, snow, 0.305, 0.94);
      for (const side of [-1, 1]) s.ball(0.027, 0.03, 0.016, INK, { at: [side * 0.088, 0.01, 0.272], rot: [-0.25, side * 0.3, 0] }, 9);
      s.tube(0.003, 0.034, 0.17, '#ff8a2e', { at: [0, -0.045, 0.272], rot: [1.42, 0, 0] }, 11);
      // 歪歪的水桶帽，插著冬青
      const bucket = new Shape().tube(0.17, 0.215, 0.24, '#7f9cc8', {}, 22).ring(0.217, 0.014, '#5a78a8', { at: [0, 0.01, 0], rot: FLAT }).ring(0.182, 0.01, '#5a78a8', { at: [0, 0.2, 0], rot: FLAT }).tube(0.158, 0.158, 0.006, '#6a88b8', { at: [0, 0.238, 0] }, 20);
      bucket.ring(0.2, 0.009, '#c9d6ec', { at: [0, 0.02, 0], rot: [-0.75, 0, 0] }, Math.PI);
      for (const side of [-1, 1]) bucket.ball(0.06, 0.02, 0.03, '#3f9a55', { at: [0.08 + side * 0.045, 0.1, 0.188], rot: [0.2, 0.3, side * 0.5] }, 8);
      for (let i = 0; i < 3; i++) bucket.ball(0.018, 0.018, 0.018, '#e8344e', { at: [0.08 + Math.sin(i * 2.1) * 0.018, 0.106 + Math.cos(i * 2.1) * 0.018, 0.215] }, 8);
      s.put(bucket, { at: [0.02, 0.075, -0.02], rot: [-0.06, 0, -0.16] });
    },
  },

  // 掛滿燈泡的大鹿角、紅鼻子，脖子一串大鈴鐺
  reindeer: {
    body(c) {
      const fur = '#b47a48';
      const cream = '#fff0d8';
      c.torso(fur, 1.18).sleeves(fur, { width: 0.056, cuff: '#5a3a26' }).legs(fur, fur, '#5a3a26', { wide: 1.18 });
      const hips = c.on('hips');
      hips.ball(0.165, 0.13, 0.15, fur, { at: [0, 0.5, Z] }, 16).ball(0.04, 0.055, 0.035, cream, { at: [0, 0.54, Z - 0.17], rot: [-0.6, 0, 0] }, 9);
      // 披在背上的花毯子，邊邊有流蘇
      const s = c.on('spine');
      const cape: Profile = [[0.235, 0.42], [0.205, 0.6], [0.16, 0.78], [0.1, 0.86]];
      wrap(s, cape, 0.9, '#d8344a');
      wrap(s, [[0.24, 0.42], [0.233, 0.455]], 0.9, GOLD);
      for (let i = 0; i <= 14; i++) {
        const a = 0.95 + (i / 14) * (Math.PI * 2 - 1.9);
        s.tube(0.008, 0.012, 0.05, GOLD, { at: [Math.sin(a) * 0.236, 0.37, Z + Math.cos(a) * 0.217] }, 6);
      }
      for (const a of [Math.PI - 0.62, Math.PI, Math.PI + 0.62]) star(s, surface(cape, 0.56, a, 0.004), 0.05, WHITE, [0, a, 0]);
      s.ball(0.085, 0.1, 0.05, cream, { at: [0, 0.7, Z + 0.112] }, 14);
      s.ring(0.115, 0.018, '#3f8f5a', { at: [0, 0.845, Z], rot: [Math.PI / 2 + 0.12, 0, 0] });
      for (let i = -2; i <= 2; i++) s.ball(0.034, 0.036, 0.032, GOLD, { at: [Math.sin(i * 0.52) * 0.13, 0.808 - Math.cos(i * 0.52) * 0.012, Z + Math.cos(i * 0.52) * 0.13] }, 10).box(0.026, 0.006, 0.006, INK, { at: [Math.sin(i * 0.52) * 0.158, 0.79, Z + Math.cos(i * 0.52) * 0.158], rot: [0, i * 0.52, 0] }, 0);
    },
    head(s) {
      const fur = '#b47a48';
      hood(s, fur, 0.297, 0.97);
      s.ball(0.12, 0.066, 0.1, '#e0b080', { at: [0, -0.02, 0.255] }, 14).ball(0.052, 0.048, 0.046, '#ff3b4e', { at: [0, 0.012, 0.345] }, 12).ball(0.014, 0.01, 0.01, WHITE, { at: [-0.016, 0.034, 0.382] }, 6);
      const bulbs = ['#ff5d6c', '#ffd45c', '#5fc9f0', '#7be08a'];
      for (const side of [-1, 1]) {
        s.ball(0.03, 0.036, 0.018, INK, { at: [side * 0.1, 0.07, 0.235], rot: [-0.3, side * 0.35, 0] }, 9);
        s.ball(0.11, 0.045, 0.03, fur, { at: [side * 0.335, -0.02, -0.01], rot: [0, 0, side * -0.25] }, 10).ball(0.075, 0.026, 0.018, '#ffc9b0', { at: [side * 0.338, -0.02, 0.014], rot: [0, 0, side * -0.25] }, 9);
        // 分岔的角：主幹往外彎再往上，三根小枝
        const horn = '#8a5f3a';
        const at = (t: number): Vec => [side * (0.11 + Math.sin(t * 1.9) * 0.27), 0.1 + t * 0.46, -0.02 - Math.sin(t * 3) * 0.04];
        chain(s, 17, () => horn, at, (t) => 0.033 - t * 0.016, 8);
        ([[0.32, 0.55, 0.16], [0.6, -0.35, 0.17], [0.8, 0.75, 0.13]] as const).forEach(([t, tilt, long], k) => {
          const [x, y, z] = at(t);
          s.tube(0.009, 0.02, long, horn, { at: [x, y, z], rot: [0.15, 0, side * -tilt] }, 7);
          s.ball(0.024, 0.03, 0.024, bulbs[(k + (side > 0 ? 1 : 0)) % 4]!, { at: [x + side * Math.sin(tilt) * long * 0.7, y + Math.cos(tilt) * long * 0.7 - 0.036, z + 0.03] }, 8);
        });
        for (const [k, t] of [0.18, 0.45, 0.72].entries()) {
          const [x, y, z] = at(t);
          s.ball(0.024, 0.032, 0.024, bulbs[(k + 2) % 4]!, { at: [x, y - 0.055, z + 0.012] }, 8);
        }
      }
    },
  },

  // 臉旁邊一圈大花瓣，葉子做的裙子
  sunflower: {
    body(c) {
      const leaf = '#5fb84f';
      const light = '#93d86a';
      c.torso(leaf).sleeves(leaf, { width: 0.044 }).legs(light, light, '#3f8f3f');
      const hips = c.on('hips');
      around(9, (a, i) => hips.ball(0.082, 0.17, 0.018, i % 2 ? leaf : '#4fa644', { at: [Math.sin(a) * 0.19, 0.4, Z + Math.cos(a) * 0.18], rot: lean(a, -0.55) }, 12));
      around(9, (a, i) => hips.ball(0.066, 0.12, 0.018, i % 2 ? light : '#7fcf5c', { at: [Math.sin(a + 0.35) * 0.152, 0.5, Z + Math.cos(a + 0.35) * 0.145], rot: lean(a + 0.35, -0.6) }, 11));
      const s = c.on('spine');
      around(8, (a) => s.ball(0.05, 0.02, 0.08, light, { at: [Math.sin(a) * 0.12, 0.845, Z + Math.cos(a) * 0.12], rot: [0.35, a, 0] }, 9));
      for (const [side, sign] of SIDES) for (const [y, k] of [[0.63, 1], [0.7, 0.8]] as const) c.on(`${side}LowerArm`).ball(0.1 * k, 0.012, 0.045 * k, y > 0.65 ? light : leaf, { at: [sign * (0.225 + (y - 0.63)), y, 0], rot: [0.1, 0, sign * 0.5] }, 10);
      // 瓢蟲
      s.ball(0.034, 0.034, 0.02, '#e8344e', { at: [0.055, 0.735, Z + 0.112], rot: [-0.1, 0.4, 0] }, 11).ball(0.018, 0.012, 0.014, INK, { at: [0.055, 0.772, Z + 0.112] }, 8).box(0.005, 0.06, 0.008, INK, { at: [0.056, 0.706, Z + 0.13] }, 0);
      for (const [x, y] of [[0.042, 0.745], [0.07, 0.745], [0.043, 0.722], [0.07, 0.722]] as const) s.ball(0.006, 0.006, 0.004, INK, { at: [x, y, Z + 0.13] }, 5);
    },
    head(s) {
      s.ball(0.33, 0.33, 0.12, '#7a4a24', { at: [0, -0.32, -0.12] }, 24);
      around(18, (a, i) => s.ball(0.062, 0.135, 0.02, i % 2 ? '#ffc21f' : '#ffd84d', { at: [Math.sin(a) * 0.385, -0.32 + Math.cos(a) * 0.385, i % 2 ? -0.02 : -0.06], rot: [0, 0, -a] }, 11));
      around(18, (a) => s.ball(0.05, 0.1, 0.018, '#ffad14', { at: [Math.sin(a + 0.17) * 0.35, -0.32 + Math.cos(a + 0.17) * 0.35, 0.02], rot: [0, 0, -a - 0.17] }, 9));
      around(26, (a) => s.ball(0.017, 0.017, 0.014, '#8a5628', { at: [Math.sin(a) * 0.3, -0.32 + Math.cos(a) * 0.3, 0.032] }, 6));
      // 小蜜蜂停在上面
      s.ball(0.04, 0.034, 0.034, '#ffcf2e', { at: [0.2, 0.2, 0.02], rot: [0, 0, 0.3] }, 10).ball(0.012, 0.034, 0.035, INK, { at: [0.2, 0.2, 0.02], rot: [0, 0, 0.3] }, 9).ball(0.014, 0.034, 0.02, '#e4f5ff', { at: [0.19, 0.245, 0.02], rot: [0.4, 0, 0.3] }, 8).ball(0.014, 0.034, 0.02, '#e4f5ff', { at: [0.205, 0.245, -0.005], rot: [-0.4, 0, -0.2] }, 8);
    },
  },

  // 背上一個大螺旋殼，頭上兩根眼睛
  snail: {
    body(c) {
      const skin = '#f2d8a8';
      const deep = '#e0bc80';
      c.torso(skin, 1.18).sleeves(skin, { width: 0.052 }).legs(skin, skin, deep);
      const hips = c.on('hips');
      const foot: Profile = [[0.235, 0.055], [0.225, 0.1], [0.18, 0.2], [0.155, 0.42], [0.14, 0.62]];
      lathe(hips, foot, skin);
      around(20, (a) => hips.ball(0.036, 0.024, 0.036, deep, { at: [Math.sin(a) * 0.232, 0.06, Z + Math.cos(a) * 0.216] }, 7));
      chain(hips, 7, () => skin, (t) => [0, 0.11 - t * 0.05, Z - 0.17 - t * 0.28], (t) => 0.1 - t * 0.062, 10);
      for (let i = 0; i < 5; i++) hips.ball(0.09, 0.012, 0.018, deep, { at: [0, 0.24 + i * 0.075, Z + 0.166 - i * 0.008] }, 10);
      // 殼：外圈粗、往中間越捲越小
      const shell = new Shape().ball(0.3, 0.3, 0.13, '#e8884a', {}, 24);
      for (let i = 0; i < 70; i++) {
        const t = i / 69;
        const a = t * Math.PI * 5.2;
        const r = 0.285 * (1 - t) ** 0.9;
        const size = 0.062 * (1 - t * 0.68);
        for (const side of [-1, 1]) shell.ball(size, size, size * 0.9, i % 6 < 3 ? '#ffb36b' : '#d8703a', { at: [Math.cos(a) * r, Math.sin(a) * r, side * (0.045 + t * 0.09)] }, 7);
      }
      const s = c.on('spine');
      s.put(shell, { at: [0.03, 0.72, Z - 0.29], rot: [0.12, 0.62, 0] });
      s.ring(0.09, 0.024, '#6fa8d8', { at: [0, 0.85, Z], rot: FLAT });
      bow(s, [0, 0.825, Z + 0.115], 0.05, '#6fa8d8');
    },
    head(s) {
      const skin = '#f2d8a8';
      hood(s, skin, 0.292, 0.98);
      for (const side of [-1, 1]) {
        s.tube(0.019, 0.032, 0.26, skin, { at: [side * 0.1, 0.09, 0.06], rot: [0.16, 0, side * -0.26] }, 10).ball(0.056, 0.056, 0.056, WHITE, { at: [side * 0.17, 0.36, 0.105] }, 12).ball(0.03, 0.034, 0.02, '#5a3a26', { at: [side * 0.17, 0.36, 0.152] }, 9).ball(0.009, 0.011, 0.006, WHITE, { at: [side * 0.17 + 0.01, 0.374, 0.17] }, 6);
        s.tube(0.012, 0.02, 0.09, skin, { at: [side * 0.1, 0.04, 0.23], rot: [0.9, 0, side * -0.3] }, 8);
        // 白眉毛
        s.ball(0.05, 0.018, 0.02, WHITE, { at: [side * 0.18, 0.43, 0.115], rot: [0, 0, side * 0.35] }, 8);
      }
    },
  },

  // 穿著藤籃，四條繩子吊著頭上的熱氣球
  balloonist: {
    body(c) {
      const leather = '#a8643a';
      c.torso(leather, 1.12).sleeves(leather, { width: 0.056, cuff: '#fff0d8' }).legs('#e8d3ac', '#e8d3ac', '#7a4526', { wide: 1.1, boot: 0.17 });
      const s = c.on('spine');
      around(12, (a) => s.ball(0.034, 0.03, 0.034, '#fff0d8', { at: [Math.sin(a) * 0.095, 0.85, Z + Math.cos(a) * 0.09] }, 8));
      s.box(0.05, 0.15, 0.02, WHITE, { at: [-0.05, 0.7, Z + 0.122], rot: [-0.08, 0, -0.12] }, 0.008);
      c.buttons([0.67, 0.73], GOLD, 0.35, 1.12);
      const hips = c.on('hips');
      const wicker = '#d0954f';
      lathe(hips, [[0.2, 0.32], [0.262, 0.34], [0.285, 0.56], [0.268, 0.56], [0.25, 0.36]], wicker);
      for (let row = 0; row < 4; row++) around(18, (a, i) => hips.box(0.05, 0.034, 0.014, (i + row) % 2 ? '#b97a38' : '#e8b36c', { at: [Math.sin(a) * (0.264 + row * 0.006), 0.36 + row * 0.047, Z + Math.cos(a) * (0.264 + row * 0.006) * DEEP], rot: [0, a, 0] }, 0.005));
      hips.add(new THREE.TorusGeometry(0.284, 0.022, 7, 28), '#8a5426', { at: [0, 0.565, Z], rot: FLAT, scale: [1, DEEP, 1] });
      for (const side of [-1, 1]) hips.tube(0.03, 0.042, 0.085, '#f2ead8', { at: [side * 0.3, 0.4, Z + 0.06] }, 9).ring(0.014, 0.006, '#8a5426', { at: [side * 0.3, 0.495, Z + 0.06] });
      // 繩子和熱氣球
      for (const [x, z] of [[0.2, 0.18], [-0.2, 0.18], [0.2, -0.18], [-0.2, -0.18]] as const) {
        const top: Vec = [x * 0.62, 1.5, z * 0.62];
        const [dx, dy, dz] = [top[0] - x * 1.3, top[1] - 0.57, top[2] - z * 1.3];
        const long = Math.hypot(dx, dy, dz);
        s.tube(0.006, 0.006, long, '#8a5426', { at: [x * 1.3, 0.57, Z + z * 1.3], rot: [Math.asin(dz / long), 0, -Math.atan2(dx, dy)] }, 5);
      }
      const colors = ['#ff6f6f', '#fff4e0', '#5fb8f0', '#ffd45c'];
      const shape = [[0.12, 1.5], [0.2, 1.58], [0.29, 1.7], [0.325, 1.84], [0.3, 1.98], [0.21, 2.09], [0.08, 2.145], [0.001, 2.15]].map(([r, y]) => new THREE.Vector2(r!, y!));
      for (let i = 0; i < 12; i++) s.add(new THREE.LatheGeometry(shape, 3, (i / 12) * Math.PI * 2, Math.PI / 6 + 0.01), colors[i % 4]!, { at: [0, 0, Z] });
      s.tube(0.125, 0.115, 0.03, '#8a5426', { at: [0, 1.485, Z] }, 16);
      around(8, (a) => s.ball(0.03, 0.04, 0.02, GOLD, { at: [Math.sin(a) * 0.318, 1.76, Z + Math.cos(a) * 0.318], rot: [0, a, 0] }, 7));
    },
    head(s) {
      const leather = '#a8643a';
      hood(s, leather, 0.288, 1.05, -0.5);
      s.box(0.05, 0.02, 0.4, '#7a4526', { at: [0, 0.115, -0.02] }, 0.008);
      for (const side of [-1, 1]) {
        s.ball(0.055, 0.1, 0.05, leather, { at: [side * 0.268, -0.42, 0.05], rot: [0, 0, side * 0.12] }, 11);
        s.ring(0.07, 0.022, GOLD, { at: [side * 0.082, 0.0, 0.258], rot: [-0.3, side * 0.26, 0] }).ball(0.064, 0.064, 0.02, '#8fd8f0', { at: [side * 0.082, 0.0, 0.258], rot: [-0.3, side * 0.26, 0] }, 14);
      }
      s.ring(0.284, 0.016, '#7a4526', { at: [0, -0.01, -0.005], rot: FLAT });
    },
  },

  // 背後一圈小鼓、雲朵裙、爆炸頭和兩隻小角
  thunder: {
    body(c) {
      const gold = '#ffc93a';
      c.torso(gold, 1.04).sleeves(gold, { width: 0.05, lower: '#ffe0b0', cuff: WHITE }).legs('#ffe0b0', '#ffe0b0', WHITE, { wide: 1.08 });
      const s = c.on('spine');
      // 虎紋
      for (const [a, y, tilt] of [[0.5, 0.68, 0.5], [-0.5, 0.72, -0.5], [0.62, 0.77, 0.4], [-0.3, 0.64, -0.4], [2.4, 0.7, 0.5], [-2.4, 0.74, -0.5]] as const) s.ball(0.05, 0.011, 0.014, INK, { at: surface([[0.112, 0.55], [0.134, 0.73], [0.1, 0.84]], y, a, 0.002), rot: [0, a, tilt] }, 8);
      const hips = c.on('hips');
      around(9, (a, i) => hips.ball(0.095, 0.078, 0.09, i % 2 ? WHITE : '#dfe9ff', { at: [Math.sin(a) * 0.17, 0.44 + (i % 2) * 0.02, Z + Math.cos(a) * 0.155] }, 10));
      around(7, (a, i) => hips.ball(0.07, 0.058, 0.066, i % 2 ? '#eef4ff' : WHITE, { at: [Math.sin(a + 0.4) * 0.12, 0.535, Z + Math.cos(a + 0.4) * 0.11] }, 9));
      for (const [side, sign] of SIDES) around(6, (a) => c.on(`${side}LowerLeg`).ball(0.04, 0.032, 0.04, WHITE, { at: [sign * 0.048 + Math.sin(a) * 0.052, 0.12, -0.01 + Math.cos(a) * 0.052] }, 8));
      // 一圈小鼓
      s.add(new THREE.TorusGeometry(0.42, 0.014, 6, 44), '#8a5426', { at: [0, 0.94, Z - 0.21] });
      for (let i = 0; i < 9; i++) {
        const a = -0.42 + (i / 8) * (Math.PI + 0.84);
        const at: Vec = [Math.cos(a) * 0.42, 0.94 + Math.sin(a) * 0.42, Z - 0.25];
        s.tube(0.074, 0.074, 0.08, '#d8344a', { at, rot: FLAT }, 16).tube(0.066, 0.066, 0.006, '#fff4dc', { at: [at[0], at[1], at[2] + 0.08], rot: FLAT }, 16).ring(0.07, 0.009, GOLD, { at: [at[0], at[1], at[2] + 0.082] });
        s.ring(0.026, 0.008, '#3f6fd8', { at: [at[0], at[1], at[2] + 0.09], rot: [0, 0, a] }, Math.PI * 1.4);
      }
      // 腰上的鼓棒
      for (const side of [-1, 1]) hips.tube(0.012, 0.012, 0.24, '#e0b070', { at: [side * 0.19, 0.46, Z + 0.03], rot: [0.3, 0, side * -0.25] }, 7).ball(0.026, 0.026, 0.026, '#d8344a', { at: [side * 0.25, 0.69, Z + 0.1] }, 9);
    },
    head(s) {
      const hair = '#ffd84d';
      lathe(s, DOME, hair, 1, O);
      for (let i = 0; i < 24; i++) {
        const y = -0.08 + (i / 23) * 0.24;
        const a = i * 2.4;
        if (y < 0 && Math.cos(a) > 0.55) continue;
        const out = Math.sqrt(Math.max(0.02, 1 - ((y + 0.06) / 0.27) ** 2));
        s.add(new THREE.ConeGeometry(0.06, 0.18, 5).translate(0, 0.07, 0), i % 3 ? hair : '#ffc21f', { at: [Math.sin(a) * 0.235 * out, y, Math.cos(a) * 0.235 * out], rot: lean(a, 1.25 * out) });
      }
      for (const side of [-1, 1]) s.tube(0.003, 0.04, 0.15, '#fff4dc', { at: [side * 0.12, 0.11, 0.1], rot: [0.12, 0, side * -0.3] }, 9).ring(0.034, 0.008, '#e0a040', { at: [side * 0.13, 0.145, 0.105], rot: [Math.PI / 2 + 0.12, side * 0.3, 0] });
      plate(s, [[0.02, 0.17], [-0.07, 0.02], [-0.012, 0.03], [-0.04, -0.11], [0.075, 0.055], [0.015, 0.05]], 0.022, '#5fb8f0', [0, 0.03, 0.275], [-0.2, 0, 0]);
    },
  },
};
