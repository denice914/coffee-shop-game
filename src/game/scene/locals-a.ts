// 場景專屬客人的造型（一）：城市、海邊、甜點屋、星空、森林。
// body 是跟著骨架動的衣服，head 是頭上戴的（原點在頭頂，眼睛在 y -0.4、下巴在 -0.57，臉的寬度大約 ±0.24）。
import * as THREE from 'three';
import type { LocalId } from '../locals.ts';
import { Shape, type Vec } from './shape.ts';
import { Clothes, DEEP, GOLD, SIDES, SKIN, WHITE, Z, around, bow, flower, lathe, plate, star, surface, wrap, type Profile } from './tailor.ts';

export interface Costume {
  body(c: Clothes): void;
  head(s: Shape): void;
}

export const INK = '#33262c';
export const O: Vec = [0, 0, 0];
export const FLAT: Vec = [Math.PI / 2, 0, 0];
/** 蓋住頭頂的圓帽身 */
export const DOME: Profile = [[0.276, -0.12], [0.276, -0.02], [0.222, 0.075], [0.125, 0.128], [0.001, 0.146]];

/** 包住整顆頭、露出臉的頭套；open 是臉的開口左右各多少，low 是下緣 */
export function hood(s: Shape, color: string, size = 0.3, open = 0.95, low = -0.58): Shape {
  const r = size + 0.016;
  const k = r / 0.276;
  lathe(s, DOME.map(([x, y]) => [x * k, y]), color, 1, [0, 0, -0.012]);
  const points = [[r * 0.72, low], [r * 0.94, low * 0.76], [r * 1.01, low * 0.45], [r, -0.11]].map(([x, y]) => new THREE.Vector2(x!, y!));
  return s.add(new THREE.LatheGeometry(points, 24, open, Math.PI * 2 - open * 2), color, { at: [0, 0, -0.012] });
}

/** 斜背的帶子：b 小於 0 是從左肩到右腰 */
export const strap = (s: Shape, color: string, b = -0.88, size = 0.012): Shape => s.ring(0.13, size, color, { at: [0, 0.71, Z], rot: [-Math.PI / 2, b, 0], scale: [1.42, 1.02, 1] });

/** 一串由粗到細、彎彎的球（尾巴、觸手、角） */
export function chain(s: Shape, count: number, color: (i: number) => string, at: (t: number) => Vec, size: (t: number) => number, detail = 8): Shape {
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const r = size(t);
    s.ball(r, r, r, color(i), { at: at(t) }, detail);
  }
  return s;
}

type A = 'jazz' | 'postman' | 'diver' | 'surfer' | 'gingerbread' | 'cottonCandy' | 'alien' | 'moonRabbit' | 'treeSpirit' | 'gnome';

export const LOCALS_A: Record<Extract<LocalId, A>, Costume> = {
  // 寬邊紳士帽、長下襬西裝，胸前抱著薩克斯風
  jazz: {
    body(c) {
      const suit = '#4a3a78';
      c.torso(suit, 1.08).sleeves(suit, { width: 0.054, cuff: WHITE }).legs('#322850', '#322850', WHITE, { sole: INK });
      wrap(c.on('hips'), [[0.205, 0.27], [0.17, 0.44], [0.124, 0.63]], 0.42, suit);
      const s = c.on('spine');
      s.ball(0.05, 0.1, 0.024, WHITE, { at: [0, 0.775, Z + 0.105], rot: [-0.12, 0, 0] }, 12);
      for (const side of [-1, 1]) plate(s, [[0, 0], [side * 0.075, 0.13], [side * 0.03, 0.16]], 0.012, '#6d58a8', [side * 0.004, 0.68, Z + 0.118], [-0.16, side * 0.3, 0]);
      bow(s, [0, 0.835, Z + 0.11], 0.036, '#e8344e');
      const sax = new Shape().tube(0.02, 0.036, 0.27, GOLD, {}, 12).ring(0.052, 0.036, GOLD, { at: [0.052, 0.005, 0], rot: [0, 0, Math.PI] }, Math.PI);
      sax.tube(0.046, 0.036, 0.1, GOLD, { at: [0.104, 0, 0] }, 14).tube(0.086, 0.046, 0.06, '#ffd970', { at: [0.104, 0.095, 0] }, 16).tube(0.07, 0.07, 0.004, '#a8701c', { at: [0.104, 0.153, 0] }, 14);
      sax.tube(0.013, 0.018, 0.09, GOLD, { at: [0, 0.262, 0], rot: [0, 0, 1.1] }, 8).tube(0.012, 0.012, 0.045, INK, { at: [-0.078, 0.302, 0], rot: [0, 0, 1.4] }, 8);
      for (let i = 0; i < 5; i++) sax.ball(0.013, 0.013, 0.01, WHITE, { at: [0, 0.05 + i * 0.042, 0.034] }, 7);
      s.put(sax, { at: [-0.045, 0.52, Z + 0.215], rot: [-0.08, 0, 0.28] });
      strap(s, '#e8344e', 0.6, 0.008);
    },
    head(s) {
      const felt = '#4a3a78';
      const hat = lathe(new Shape(), [[0.4, -0.098], [0.405, -0.084], [0.262, -0.07], [0.246, 0.04], [0.214, 0.112], [0.11, 0.098], [0.001, 0.078]], felt, 1, O);
      hat.ring(0.258, 0.02, '#ffc53d', { at: [0, -0.045, 0], rot: FLAT });
      hat.ball(0.018, 0.13, 0.008, '#e8344e', { at: [0.255, 0.06, 0.04], rot: [0.25, 0.4, -0.35] }, 8).ball(0.014, 0.1, 0.008, WHITE, { at: [0.268, 0.03, 0.0], rot: [0, 0.4, -0.5] }, 8);
      s.put(hat, { rot: [0.06, 0, 0.13] });
    },
  },

  // 圓筒帽、短褲長襪，側背一個塞滿信的大皮包
  postman: {
    body(c) {
      const green = '#2f8f63';
      const leather = '#a8662f';
      c.torso(green, 1.06).sleeves(green, { width: 0.054, cuff: GOLD }).legs(green, WHITE, '#6a4024', { wide: 1.08 });
      for (const [side, sign] of SIDES) c.on(`${side}LowerLeg`).tube(0.064, 0.064, 0.024, green, { at: [sign * 0.047, 0.27, -0.02] }, 12);
      const hips = c.on('hips');
      wrap(hips, [[0.158, 0.44], [0.12, 0.63]], 0.12, green);
      c.belt(leather, GOLD);
      c.buttons([0.68, 0.73, 0.78], GOLD);
      const s = c.on('spine');
      strap(s, leather);
      for (const side of [-1, 1]) s.box(0.08, 0.016, 0.05, GOLD, { at: [side * 0.1, 0.845, Z], rot: [0, 0, side * -0.4] }, 0.006);
      // 大皮包和信
      const bag = new Shape().box(0.13, 0.17, 0.25, leather, {}, 0.03).box(0.142, 0.08, 0.258, '#c8823f', { at: [0.002, 0.095, 0] }, 0.02).box(0.02, 0.034, 0.04, GOLD, { at: [-0.074, 0.088, 0] }, 0.005);
      for (const [z, tilt, color] of [[-0.075, 0.2, WHITE], [-0.01, -0.12, '#ffe3ea'], [0.06, 0.16, WHITE]] as const) bag.box(0.012, 0.1, 0.1, color, { at: [0, 0.13, z], rot: [tilt, 0, 0] }, 0.003).ball(0.008, 0.014, 0.014, '#e8344e', { at: [-0.008, 0.2, z + tilt * 0.08] }, 7);
      hips.put(bag, { at: [-0.225, 0.37, Z + 0.02], rot: [0, 0, 0.1] });
    },
    head(s) {
      const green = '#2f8f63';
      s.tube(0.25, 0.262, 0.13, green, { at: [0, -0.095, 0] }, 24).tube(0.285, 0.25, 0.03, green, { at: [0, 0.035, 0] }, 24).tube(0.268, 0.27, 0.036, INK, { at: [0, -0.1, 0] }, 24);
      s.ball(0.2, 0.014, 0.12, INK, { at: [0, -0.098, 0.25], rot: [0.28, 0, 0] }, 18);
      // 信封徽章
      s.box(0.12, 0.08, 0.016, WHITE, { at: [0, -0.045, 0.262] }, 0.006);
      plate(s, [[-0.058, 0.036], [0.058, 0.036], [0, -0.014]], 0.008, '#e8344e', [0, 0, 0.27]);
    },
  },

  // 圓圓的銅頭盔、氧氣瓶、鉛鞋
  diver: {
    body(c) {
      const canvas = '#e8b45c';
      const copper = '#c8733a';
      const lead = '#5d6474';
      c.torso(canvas, 1.28).sleeves(canvas, { width: 0.064, cuff: copper }).legs(canvas, canvas, lead, { wide: 1.32, boot: 0.1, sole: copper });
      c.belt(lead, GOLD, 0.58, 1.3);
      const hips = c.on('hips');
      for (let i = -2; i <= 2; i++) if (i) hips.box(0.05, 0.065, 0.03, lead, { at: [Math.sin(i * 0.62) * 0.16, 0.555, Z + Math.cos(i * 0.62) * 0.15], rot: [0, i * 0.62, 0] }, 0.008);
      const s = c.on('spine');
      lathe(s, [[0.2, 0.715], [0.205, 0.75], [0.175, 0.83], [0.13, 0.885]], copper);
      s.ring(0.135, 0.022, GOLD, { at: [0, 0.875, Z], rot: FLAT });
      around(8, (a) => s.ball(0.017, 0.014, 0.017, GOLD, { at: [Math.sin(a) * 0.194, 0.775, Z + Math.cos(a) * 0.18] }, 8));
      for (const side of [-1, 1]) s.tube(0.062, 0.062, 0.26, '#f2c14e', { at: [side * 0.068, 0.6, Z - 0.21] }, 14).ball(0.062, 0.05, 0.062, '#f2c14e', { at: [side * 0.068, 0.86, Z - 0.21] }, 12).tube(0.02, 0.02, 0.05, lead, { at: [side * 0.068, 0.895, Z - 0.21] }, 8);
      s.ball(0.045, 0.045, 0.02, WHITE, { at: [0, 0.68, Z + 0.158] }, 14).box(0.006, 0.03, 0.006, '#e8344e', { at: [0, 0.68, Z + 0.178], rot: [0, 0, 0.7] }, 0);
    },
    head(s) {
      const copper = '#d9854a';
      hood(s, copper, 0.335, 0.9, -0.6);
      s.ring(0.236, 0.03, GOLD, { at: [0, -0.38, 0.262], scale: [1.12, 0.94, 1] });
      around(8, (a) => s.ball(0.017, 0.017, 0.013, '#fff0b8', { at: [Math.sin(a) * 0.264, -0.38 + Math.cos(a) * 0.222, 0.288] }, 7));
      for (const side of [-1, 1]) s.ring(0.07, 0.018, GOLD, { at: [side * 0.338, -0.36, -0.04], rot: [0, Math.PI / 2, 0] }).ball(0.02, 0.062, 0.062, '#a8dff0', { at: [side * 0.33, -0.36, -0.04] }, 12);
      // 頭頂的小窗和往後接的管子
      s.tube(0.06, 0.075, 0.05, GOLD, { at: [0, 0.13, 0] }, 14).ball(0.055, 0.03, 0.055, '#a8dff0', { at: [0, 0.18, 0] }, 12);
      chain(s, 12, (i) => (i % 2 ? '#5d6474' : '#7d8596'), (t) => [0.09 + Math.sin(t * 3) * 0.07, 0.1 - t * 0.52, -0.22 - Math.sin(t * Math.PI) * 0.13], () => 0.026);
    },
  },

  // 鯊魚帽、花圈項鍊，背後一塊比人高的衝浪板
  surfer: {
    body(c) {
      const suit = '#1fa7b8';
      c.torso(suit, 1.02).sleeves(suit, { lower: SKIN }).legs('#ff7a5c', SKIN, SKIN, { wide: 1.02 });
      const hips = c.on('hips');
      const shorts: Profile = [[0.168, 0.36], [0.166, 0.45], [0.124, 0.62]];
      lathe(hips, shorts, '#ff7a5c');
      around(6, (a, i) => flower(hips, surface(shorts, i % 2 ? 0.42 : 0.52, a, 0.006), 0.034, i % 2 ? WHITE : '#ffe066', [0, a, 0]));
      const s = c.on('spine');
      for (const y of [0.66, 0.7]) lathe(s, [[0.126, y], [0.13, y + 0.018]], WHITE);
      around(11, (a, i) => flower(s, [Math.sin(a) * 0.125, 0.845 - Math.cos(a) * 0.045, Z + Math.cos(a) * 0.125], 0.038, ['#ff6f9f', '#ffd45c', WHITE][i % 3]!, [-0.3, a, 0]));
      const board = new Shape().ball(0.17, 0.68, 0.032, '#fff4d8', {}, 22).ball(0.05, 0.62, 0.036, '#ff5d6c', {}, 14).ball(0.018, 0.6, 0.039, '#ffd23a', {}, 12);
      for (const side of [-1, 1]) board.ball(0.022, 0.5, 0.036, '#2fb8c9', { at: [side * 0.098, 0, 0] }, 10);
      plate(board, [[0, 0], [0.012, 0.13], [-0.09, 0.02]], 0.012, '#2fb8c9', [0, -0.52, -0.05], [0, Math.PI / 2, 0]);
      s.put(board, { at: [0.09, 0.79, Z - 0.215], rot: [0, 0, -0.2] });
    },
    head(s) {
      const shark = '#6f93b8';
      hood(s, shark, 0.292, 1.0, -0.52);
      // 臉就在鯊魚嘴裡：上緣一排牙齒
      s.ball(0.2, 0.085, 0.13, shark, { at: [0, -0.03, 0.2] }, 16).ball(0.17, 0.03, 0.1, '#ff8fa0', { at: [0, -0.098, 0.2] }, 14);
      for (let i = -4; i <= 4; i++) s.add(new THREE.CylinderGeometry(0.024, 0.001, 0.056, 4), WHITE, { at: [i * 0.046, -0.115, 0.305 - Math.abs(i) ** 1.6 * 0.012], rot: [0, Math.PI / 4, 0] });
      for (const side of [-1, 1]) s.ball(0.034, 0.04, 0.02, WHITE, { at: [side * 0.17, 0.02, 0.235], rot: [0, side * 0.6, 0] }, 9).ball(0.018, 0.024, 0.012, INK, { at: [side * 0.178, 0.02, 0.25], rot: [0, side * 0.6, 0] }, 8);
      plate(s, [[0.1, 0], [-0.13, 0], [-0.19, 0.24], [-0.06, 0.17]], 0.03, shark, [0.015, 0.11, 0.03], [0, -Math.PI / 2, 0]);
    },
  },

  // 胖胖的薑餅身體，手腕腳踝都是波浪糖霜
  gingerbread: {
    body(c) {
      const dough = '#c9803f';
      const ice = '#fff8ee';
      c.torso(dough, 1.35).sleeves(dough, { width: 0.07 }).legs(dough, dough, dough, { wide: 1.45 });
      const hips = c.on('hips');
      hips.ball(0.195, 0.17, 0.15, dough, { at: [0, 0.52, Z] }, 18);
      for (const [side, sign] of SIDES) {
        const leg = c.on(`${side}LowerLeg`);
        leg.ball(0.088, 0.06, 0.1, dough, { at: [sign * 0.052, 0.055, 0.01] }, 12);
        around(12, (a, i) => leg.ball(0.017, 0.017, 0.017, ice, { at: [sign * 0.048 + Math.sin(a) * 0.08, 0.145 + (i % 2) * 0.026, -0.02 + Math.cos(a) * 0.08] }, 7));
        const arm = c.on(`${side}LowerArm`);
        arm.ball(0.08, 0.075, 0.075, dough, { at: [sign * 0.175, 0.56, 0.005] }, 12);
        around(10, (a, i) => arm.ball(0.015, 0.015, 0.015, ice, { at: [sign * 0.156 + Math.sin(a) * 0.072, 0.632 + (i % 2) * 0.022, 0.005 + Math.cos(a) * 0.072] }, 7));
      }
      const s = c.on('spine');
      for (const [y, color] of [[0.6, '#5fc46a'], [0.69, '#ff5d7a'], [0.775, '#ffc53d']] as const) s.ball(0.03, 0.028, 0.026, color, { at: [0, y, Z + (y < 0.65 ? 0.155 : 0.158)] }, 10);
      bow(s, [0, 0.86, Z + 0.135], 0.075, '#ff5d7a');
      // 肚子兩側的糖霜曲線
      for (const side of [-1, 1]) for (let i = 0; i < 9; i++) s.ball(0.012, 0.012, 0.01, ice, { at: [side * (0.095 + Math.sin(i * 1.3) * 0.018), 0.58 + i * 0.026, Z + 0.128 - Math.abs(i - 4) * 0.002] }, 6);
    },
    head(s) {
      const dough = '#c9803f';
      // 一整片圓餅乾，臉露在中間
      s.ball(0.415, 0.4, 0.15, dough, { at: [0, -0.29, -0.1] }, 26);
      lathe(s, DOME.map(([r, y]) => [r * 1.08, y]), dough, 1, [0, 0, -0.02]);
      s.ring(0.345, 0.06, dough, { at: [0, -0.29, 0.0] });
      around(22, (a, i) => s.ball(0.021, 0.021, 0.018, '#fff8ee', { at: [Math.sin(a) * (0.352 + (i % 2) * 0.03), -0.29 + Math.cos(a) * (0.352 + (i % 2) * 0.03), 0.054] }, 7));
      for (const side of [-1, 1]) s.ball(0.03, 0.034, 0.02, INK, { at: [side * 0.095, 0.02, 0.256], rot: [-0.3, side * 0.3, 0] }, 9);
      s.ring(0.05, 0.011, '#fff8ee', { at: [0, -0.02, 0.29], rot: [-0.15, 0, Math.PI] }, Math.PI);
    },
  },

  // 三層蓬蓬的棉花糖裙，背著螺旋大棒棒糖
  cottonCandy: {
    body(c) {
      const pink = '#ffb3d4';
      const blue = '#b5e3ff';
      c.torso('#ff8fc0').sleeves(WHITE, { puff: 0.088, lower: WHITE, cuff: pink }).legs(WHITE, WHITE, '#ff6fae');
      const hips = c.on('hips');
      ([[0.31, 0.215, 0.085, 13], [0.42, 0.17, 0.078, 11], [0.52, 0.122, 0.066, 9]] as const).forEach(([y, r, size, count], row) => {
        around(count, (a, i) => hips.ball(size * (i % 2 ? 1 : 0.86), size * 0.86, size, row === 1 ? blue : i % 2 ? pink : '#ffc8e0', { at: [Math.sin(a + row) * r, y + (i % 2) * 0.014, Z + Math.cos(a + row) * r * DEEP] }, 9));
      });
      around(12, (a, i) => hips.box(0.012, 0.036, 0.012, ['#ffd23a', '#ff5d8f', '#7a6bff'][i % 3]!, { at: [Math.sin(a) * 0.285, 0.3 + (i % 3) * 0.05, Z + Math.cos(a) * 0.262], rot: [a, a, i] }, 0.004));
      const s = c.on('spine');
      bow(s, [0, 0.79, Z + 0.125], 0.06, WHITE);
      // 棒棒糖：一圈一圈的螺旋
      const pop = new Shape().tube(0.014, 0.014, 0.62, WHITE, { at: [0, -0.62, 0] }, 8).add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), '#ff7fb8', { rot: FLAT });
      for (let i = 0; i < 44; i++) pop.ball(0.021, 0.021, 0.034, i % 8 < 4 ? WHITE : '#7fd4ff', { at: [Math.cos(i * 0.36) * (0.012 + i * 0.0041), Math.sin(i * 0.36) * (0.012 + i * 0.0041), 0] }, 6);
      s.put(bow(pop, [0, -0.215, 0.02], 0.06, '#ffd23a'), { at: [-0.29, 1.12, Z - 0.19], rot: [0, 0, 0.42] });
    },
    head(s) {
      for (let i = 0; i < 26; i++) {
        const t = i / 25;
        const r = 0.225 * (1 - t) ** 0.8;
        const size = 0.115 - t * 0.062;
        s.ball(size, size * 0.82, size, i % 3 === 0 ? '#b5e3ff' : i % 3 === 1 ? '#ffb3d4' : '#ffc8e0', { at: [Math.sin(i * 0.95) * r, -0.015 + t * 0.36, Math.cos(i * 0.95) * r - 0.02] }, 9);
      }
      star(s, [0.03, 0.4, 0], 0.062, '#ffd23a', [0, 0, 0.2]);
    },
  },

  // 三隻眼睛的外星人：腰上一圈行星環，腳邊是捲捲的觸手
  alien: {
    body(c) {
      const skin = '#8be88f';
      const deep = '#4fbf7a';
      c.torso(skin, 1.1).sleeves(skin, { width: 0.05, cuff: deep }).legs(skin, skin, deep);
      const hips = c.on('hips');
      hips.ball(0.165, 0.13, 0.15, skin, { at: [0, 0.52, Z] }, 16);
      around(8, (a, k) =>
        chain(hips, 11, (i) => (i % 3 === 2 ? '#c8ffb8' : k % 2 ? skin : deep), (t) => {
          const r = 0.11 + t * 0.17 + (t > 0.6 ? 0.03 : 0);
          return [Math.sin(a + t * 0.35) * r, 0.47 - Math.sin(Math.min(1, t * 1.25) * 1.45) * 0.3 + Math.max(0, t - 0.8) * 0.42, Z + Math.cos(a + t * 0.35) * r];
        }, (t) => 0.046 - t * 0.026));
      hips.add(new THREE.TorusGeometry(0.29, 0.034, 6, 40), '#b48cff', { at: [0, 0.6, Z], rot: [Math.PI / 2 - 0.2, 0.16, 0], scale: [1, 1, 0.32] });
      hips.add(new THREE.TorusGeometry(0.235, 0.02, 6, 36), '#ffd45c', { at: [0, 0.6, Z], rot: [Math.PI / 2 - 0.2, 0.16, 0], scale: [1, 1, 0.32] });
      const s = c.on('spine');
      for (const [x, y, r] of [[0.05, 0.72, 0.026], [-0.05, 0.76, 0.02], [0.0, 0.66, 0.018]] as const) s.ball(r, r, 0.012, '#c8ffb8', { at: [x, y, Z + 0.128] }, 9);
    },
    head(s) {
      const skin = '#8be88f';
      hood(s, skin, 0.298, 0.98);
      for (const [x, h, tilt, r] of [[0, 0.24, 0, 0.082], [-0.15, 0.13, 0.5, 0.066], [0.15, 0.13, -0.5, 0.066]] as const) {
        s.tube(0.02, 0.028, h, '#4fbf7a', { at: [x, 0.08, 0.02], rot: [0.1, 0, tilt] }, 9);
        const [ex, ey] = [x - Math.sin(tilt) * h * 1.2, 0.08 + Math.cos(tilt) * h * 1.18];
        s.ball(r, r, r, WHITE, { at: [ex, ey, 0.05] }, 14).ball(r * 0.52, r * 0.58, r * 0.3, '#5b3fb0', { at: [ex, ey, 0.05 + r * 0.84] }, 10).ball(r * 0.16, r * 0.18, r * 0.12, WHITE, { at: [ex + r * 0.18, ey + r * 0.22, 0.05 + r * 1.08] }, 6);
      }
      for (const side of [-1, 1]) plate(s, [[0, 0.05], [side * 0.15, 0.09], [side * 0.05, -0.06]], 0.03, '#4fbf7a', [side * 0.28, -0.34, -0.03]);
    },
  },

  // 長長的耳朵、寬袖短袍，背後掛著彎月，腰邊插著木槌
  moonRabbit: {
    body(c) {
      const robe = '#8f8be0';
      c.torso(robe, 1.05).sleeves(robe, { width: 0.056, flare: 1.7, cuff: WHITE }).legs(WHITE, WHITE, '#ffd45c', { wide: 1.1, boot: 0.05 });
      const hips = c.on('hips');
      lathe(hips, [[0.11, 0.36], [0.185, 0.4], [0.195, 0.5], [0.12, 0.62]], WHITE);
      wrap(hips, [[0.2, 0.42], [0.125, 0.64]], 0.5, robe);
      const s = c.on('spine');
      lathe(s, [[0.13, 0.585], [0.134, 0.665]], '#ffb3c8');
      s.ball(0.06, 0.05, 0.03, '#ffd45c', { at: [0, 0.625, Z + 0.13] }, 10);
      for (const side of [-1, 1]) s.box(0.034, 0.2, 0.014, WHITE, { at: [side * 0.036, 0.67, Z + 0.112], rot: [-0.04, 0, side * 0.3] }, 0.004);
      // 彎月：中間胖、兩頭尖
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const a = -0.55 + t * 4.25;
        const r = 0.012 + Math.sin(t * Math.PI) * 0.068;
        s.ball(r, r, 0.03, i % 9 === 4 ? '#fff3b0' : '#ffd84d', { at: [Math.cos(a) * (0.37 - r * 0.5) * -1, 0.88 + Math.sin(a) * (0.37 - r * 0.5) * -1, Z - 0.225] }, 9);
      }
      s.tube(0.003, 0.003, 0.12, WHITE, { at: [0.25, 1.02, Z - 0.225] }, 4);
      star(s, [0.25, 0.99, Z - 0.235], 0.05, '#fff3b0');
      // 木槌
      const mallet = new Shape().tube(0.016, 0.016, 0.36, '#c98a4b', {}, 8).tube(0.062, 0.062, 0.2, '#e0b070', { at: [-0.1, 0.36, 0], rot: [0, 0, -Math.PI / 2] }, 14);
      for (const x of [-0.08, 0.06]) mallet.tube(0.065, 0.065, 0.018, '#a8662f', { at: [x, 0.36, 0], rot: [0, 0, -Math.PI / 2] }, 14);
      hips.put(mallet, { at: [0.2, 0.36, Z + 0.09], rot: [0.12, 0.5, -0.3] });
    },
    head(s) {
      lathe(s, DOME, WHITE, 1, O);
      s.ring(0.272, 0.026, WHITE, { at: [0, -0.115, 0], rot: FLAT });
      // 一隻直直的、一隻折下來
      s.ball(0.062, 0.25, 0.042, WHITE, { at: [-0.115, 0.3, 0], rot: [0, 0, 0.14] }, 14).ball(0.036, 0.19, 0.02, '#ffb3c8', { at: [-0.113, 0.3, 0.033], rot: [0, 0, 0.14] }, 12);
      s.ball(0.062, 0.14, 0.042, WHITE, { at: [0.12, 0.2, 0], rot: [0, 0, -0.16] }, 12).ball(0.036, 0.1, 0.02, '#ffb3c8', { at: [0.118, 0.2, 0.033], rot: [0, 0, -0.16] }, 10);
      s.ball(0.06, 0.13, 0.04, WHITE, { at: [0.205, 0.265, 0.03], rot: [0.2, 0, -2.1] }, 12);
      s.ring(0.05, 0.016, '#ffd84d', { at: [0.02, 0.05, 0.225], rot: [-0.35, 0, 0.9] }, Math.PI * 1.3);
    },
  },

  // 樹幹身體、樹根腳，滿頭的葉子和一窩小鳥
  treeSpirit: {
    body(c) {
      const bark = '#8a5f3c';
      const dark = '#6a452a';
      c.torso(bark, 1.3).sleeves(bark, { width: 0.052 }).legs(dark, dark, dark);
      const hips = c.on('hips');
      const trunk: Profile = [[0.27, 0.075], [0.21, 0.12], [0.18, 0.24], [0.17, 0.45], [0.165, 0.64]];
      lathe(hips, trunk, bark);
      around(9, (a, i) => hips.box(0.02, 0.34 - (i % 3) * 0.07, 0.02, dark, { at: surface(trunk, 0.17 + (i % 3) * 0.05, a, -0.004), rot: [-0.05, a, 0] }, 0.006));
      around(7, (a) => hips.ball(0.05, 0.034, 0.11, bark, { at: [Math.sin(a) * 0.27, 0.07, Z + Math.cos(a) * 0.27], rot: [0.25, a, 0] }, 9));
      // 樹洞和側邊長的小香菇
      hips.ball(0.05, 0.065, 0.02, '#4a2f1c', { at: [0.03, 0.4, Z + 0.166] }, 12).ring(0.056, 0.012, '#a87a4e', { at: [0.03, 0.4, Z + 0.17], scale: [0.95, 1.2, 1] });
      for (const [a, y, r] of [[-0.9, 0.34, 0.05], [-1.15, 0.27, 0.038]] as const) hips.tube(0.014, 0.018, 0.04, '#fff0d8', { at: surface(trunk, y, a, 0.01) }, 8).ball(r, r * 0.6, r, '#ff6b5e', { at: surface(trunk, y + 0.05, a, 0.01) }, 11);
      const s = c.on('spine');
      around(10, (a, i) => s.ball(0.055, 0.04, 0.055, i % 2 ? '#6fbf5a' : '#8fd66e', { at: [Math.sin(a) * 0.14, 0.855, Z + Math.cos(a) * 0.13] }, 8));
      for (const [side, sign] of SIDES) {
        const arm = c.on(`${side}LowerArm`);
        arm.tube(0.006, 0.014, 0.13, dark, { at: [sign * 0.18, 0.64, -0.03], rot: [-0.5, 0, sign * -0.9] }, 6);
        for (const [x, y] of [[0.27, 0.72], [0.3, 0.69], [0.25, 0.755]] as const) arm.ball(0.036, 0.014, 0.022, '#6fbf5a', { at: [sign * x, y, -0.08], rot: [0.3, 0, sign * (y * 8)] }, 8);
      }
    },
    head(s) {
      for (let i = 0; i < 34; i++) {
        const y = -0.1 + (i / 33) * 0.34;
        const r = 0.3 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.0) / 0.3) ** 2));
        const a = i * 2.4;
        const size = 0.1 - (i % 4) * 0.012;
        // 前面不要擋到臉
        if (y < -0.03 && Math.cos(a) > 0.45) continue;
        s.ball(size, size * 0.85, size, ['#5cae4c', '#77c95d', '#93dc72', '#4c9a44'][i % 4]!, { at: [Math.sin(a) * r, y, Math.cos(a) * r - 0.02] }, 9);
      }
      for (const [x, y, z] of [[0.2, 0.06, 0.2], [-0.22, 0.02, 0.16], [0.06, 0.2, 0.18]] as const) s.ball(0.04, 0.038, 0.04, '#ff5a4d', { at: [x, y, z] }, 10).tube(0.004, 0.005, 0.03, '#6a452a', { at: [x, y + 0.03, z] }, 5);
      // 鳥窩和小鳥
      s.ring(0.085, 0.032, '#b98a52', { at: [-0.04, 0.3, 0], rot: FLAT }).tube(0.07, 0.05, 0.03, '#a0703c', { at: [-0.04, 0.27, 0] }, 12);
      s.ball(0.058, 0.055, 0.058, '#6fb8f0', { at: [-0.04, 0.36, 0] }, 12).ball(0.03, 0.026, 0.02, WHITE, { at: [-0.04, 0.35, 0.044] }, 9).tube(0.001, 0.014, 0.035, '#ff9a2e', { at: [-0.04, 0.368, 0.054], rot: [1.57, 0, 0] }, 6);
      for (const side of [-1, 1]) s.ball(0.008, 0.01, 0.006, INK, { at: [-0.04 + side * 0.024, 0.378, 0.05] }, 6);
    },
  },

  // 高高的尖帽、大鬍子、圓肚皮和提燈
  gnome: {
    body(c) {
      const tunic = '#3f86c4';
      c.torso(tunic, 1.32).sleeves(tunic, { width: 0.058, cuff: WHITE }).legs('#8a6a44', '#8a6a44', '#7a4526', { wide: 1.2, boot: 0.12 });
      const hips = c.on('hips');
      lathe(hips, [[0.23, 0.36], [0.215, 0.46], [0.18, 0.62]], tunic);
      hips.ball(0.19, 0.15, 0.16, tunic, { at: [0, 0.55, Z + 0.05] }, 18);
      around(14, (a) => hips.ball(0.026, 0.022, 0.026, WHITE, { at: [Math.sin(a) * 0.228, 0.36, Z + Math.cos(a) * 0.21] }, 8));
      lathe(hips, [[0.205, 0.5], [0.202, 0.545]], '#6a4024');
      hips.box(0.09, 0.07, 0.02, GOLD, { at: [0, 0.488, Z + 0.205] }, 0.008).box(0.05, 0.036, 0.022, '#6a4024', { at: [0, 0.505, Z + 0.206] }, 0.004);
      // 翹翹的鞋尖
      for (const [side, sign] of SIDES) c.on(`${side}LowerLeg`).tube(0.006, 0.036, 0.09, '#7a4526', { at: [sign * 0.048, 0.045, 0.11], rot: [0.75, 0, 0] }, 9).ball(0.018, 0.018, 0.018, GOLD, { at: [sign * 0.048, 0.115, 0.175] }, 8);
      // 提燈掛在腰邊
      hips.ring(0.036, 0.007, '#5d4630', { at: [-0.25, 0.46, Z + 0.05] }).tube(0.05, 0.05, 0.09, '#ffe58a', { at: [-0.25, 0.33, Z + 0.05] }, 8).tube(0.02, 0.06, 0.035, '#5d4630', { at: [-0.25, 0.42, Z + 0.05] }, 8).tube(0.058, 0.058, 0.02, '#5d4630', { at: [-0.25, 0.315, Z + 0.05] }, 8);
      for (let i = 0; i < 4; i++) hips.tube(0.006, 0.006, 0.09, '#5d4630', { at: [-0.25 + Math.sin(i * 1.571 + 0.78) * 0.05, 0.33, Z + 0.05 + Math.cos(i * 1.571 + 0.78) * 0.05] }, 5);
    },
    head(s) {
      const red = '#e23b45';
      for (let i = 0; i < 9; i++) s.tube(Math.max(0.02, 0.255 - i * 0.03), 0.285 - i * 0.03, 0.075, red, { at: [Math.max(0, i - 4) ** 1.7 * 0.012, -0.1 + i * 0.068, -0.01], rot: [0, 0, Math.max(0, i - 4) * -0.13] }, 18);
      s.ball(0.045, 0.045, 0.045, WHITE, { at: [0.155, 0.525, -0.01] }, 10);
      around(14, (a) => s.ball(0.05, 0.042, 0.05, WHITE, { at: [Math.sin(a) * 0.272, -0.1, Math.cos(a) * 0.272 - 0.01] }, 8));
      // 大把的白鬍子
      for (let i = -3; i <= 3; i++) for (let k = 0; k < 4 - Math.floor(Math.abs(i) / 1.5); k++) s.ball(0.05, 0.062, 0.044, (i + k) % 2 ? WHITE : '#eef0f6', { at: [i * 0.064, -0.575 - k * 0.058 + Math.abs(i) * 0.036, 0.215 - Math.abs(i) * 0.022 + k * 0.004], rot: [0.1, 0, i * 0.12] }, 8);
      for (const side of [-1, 1]) s.ball(0.062, 0.022, 0.026, WHITE, { at: [side * 0.054, -0.522, 0.262], rot: [0, side * 0.3, side * -0.28] }, 9);
    },
  },
};

