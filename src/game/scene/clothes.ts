// 服裝的模型，用基本形狀拼，會蓋住整個身體，只露出手。後來加的在 clothes-more.ts，配件在 accessories.ts。
import * as THREE from 'three';
import type { OutfitId } from '../outfits.ts';
import { MORE } from './clothes-more.ts';
import { THEME_CLOTHES } from './theme-wear.ts';
import type { Vec } from './shape.ts';
import { Clothes, DEEP, GOLD, SIDES, SKIN, TORSO, WHITE, Z, around, bow, flower, lace, lathe, panel, radiusAt, star, strip, surface, tassel, type Parts, type Profile } from './tailor.ts';

const MODELS: Record<OutfitId, (c: Clothes, main: string) => void> = {
  ...MORE,
  ...THEME_CLOTHES,
  lop(c, main) {
    const cream = '#fff6e0';
    const cocoa = '#8a5a3c';
    c.torso(cream).sleeves(cream, { width: 0.056, cuff: main }).legs(main, cream, cocoa, { wide: 1.1, boot: 0.07 });
    // 蓬蓬的南瓜褲和圓尾巴
    const hips = c.on('hips');
    lathe(hips, [[0.1, 0.4], [0.16, 0.43], [0.175, 0.5], [0.15, 0.58], [0.112, 0.625]], main);
    hips.ball(0.065, 0.065, 0.06, cream, { at: [0, 0.5, Z - 0.185] }, 12);
    // 斗篷下緣掛一圈毛球
    const s = c.on('spine');
    const cape: Profile = [[0.2, 0.665], [0.185, 0.73], [0.135, 0.82], [0.072, 0.868]];
    lathe(s, cape, main);
    lathe(s, [[0.203, 0.66], [0.197, 0.69]], cream);
    around(14, (a) => s.ball(0.02, 0.02, 0.02, cream, { at: surface(cape, 0.668, a, 0.004) }, 8));
    s.ring(0.07, 0.022, cream, { at: [0, 0.85, Z], rot: [Math.PI / 2, 0, 0] });
    // 四葉草別針
    for (let i = 0; i < 4; i++) s.ball(0.019, 0.019, 0.009, '#5cb85a', { at: [Math.cos(i * 1.571 + 0.785) * 0.021, 0.775 + Math.sin(i * 1.571 + 0.785) * 0.021, Z + 0.162], rot: [-0.5, 0, 0] }, 8);
    s.ball(0.009, 0.009, 0.009, GOLD, { at: [0, 0.775, Z + 0.172] }, 6);
  },
  bat(c, main) {
    const lemon = '#ffe25a';
    const teal = '#3fa7a0';
    c.torso(main).sleeves(main, { width: 0.05, cuff: lemon }).legs(main, main, '#1d2438', { boot: 0.1, sole: lemon });
    for (const [side, sign] of SIDES) for (const y of [0.2, 0.26]) c.on(`${side}LowerLeg`).tube(0.063, 0.062, 0.022, lemon, { at: [sign * 0.046, y, -0.025] }, 12);
    // 裙襬是一圈尖角
    const hips = c.on('hips');
    const skirt = c.skirt(main, 0.215, 0.42, 0.7);
    around(12, (a) => hips.tube(0.052, 0.002, 0.075, main, { at: surface(skirt, 0.425, a, -0.008).map((v, k) => (k === 1 ? 0.352 : v)) as Vec, rot: [0, a, 0], scale: [1, 1, 0.3] }, 8));
    lathe(hips, [[0.219, 0.418], [0.213, 0.432]], teal);
    c.belt(teal, lemon, 0.6);
    // 翅膀形的披風
    const s = c.on('spine');
    for (const side of [-1, 1]) {
      const wing = new THREE.Shape();
      wing.moveTo(0, 0);
      for (const [x, y] of [[0.2, 0.05], [0.33, -0.02], [0.35, -0.2], [0.27, -0.14], [0.22, -0.28], [0.14, -0.19], [0.07, -0.31], [0, -0.22]] as const) wing.lineTo(side * x, y);
      s.add(new THREE.ExtrudeGeometry(wing, { depth: 0.012, bevelEnabled: false }), teal, { at: [0, 0.82, Z - 0.145], rot: [0.12, side * 0.4, 0] });
    }
    for (const side of [-1, 1]) s.box(0.085, 0.075, 0.014, main, { at: [side * 0.06, 0.835, Z + 0.07], rot: [-0.3, side * 0.5, side * -0.35] }, 0.006);
    c.buttons([0.67, 0.72], lemon);
    star(s, [0, 0.79, Z + 0.112], 0.024, lemon, [-0.3, 0, 0]);
  },
  maid(c, main) {
    c.torso(main).sleeves(main, { cuff: WHITE, puff: 0.078 }).legs(WHITE, WHITE, '#2c2638');
    c.frill(c.skirt(WHITE, 0.25, 0.295, 0.9), 0.3, WHITE, 26);
    const skirt = c.skirt(main, 0.262, 0.33, 0.9);
    // 圍裙：貼著裙子前面的一片
    panel(c.on('hips'), skirt, 0.74, 0.36, 0.62, WHITE);
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.17;
      c.on('hips').ball(0.027, 0.022, 0.018, WHITE, { at: surface(skirt, 0.36, a, 0.012) }, 8);
    }
    lace(c.on('hips'), skirt, 0.4, WHITE, 0.016);
    for (const side of [-1, 1]) {
      c.on('hips').box(0.06, 0.055, 0.008, WHITE, { at: surface(skirt, 0.44, side * 0.42, 0.012), rot: [-0.42, side * 0.42, 0] }, 0.004);
      c.on('hips').box(0.064, 0.012, 0.01, '#ffd3de', { at: surface(skirt, 0.49, side * 0.42, 0.012), rot: [-0.42, side * 0.42, 0] }, 0.004);
      c.on('hips').ball(0.009, 0.009, 0.004, '#e2384d', { at: surface(skirt, 0.47, side * 0.42 - 0.035, 0.018) }, 7).ball(0.009, 0.009, 0.004, '#e2384d', { at: surface(skirt, 0.47, side * 0.42 + 0.035, 0.018) }, 7);
      c.on('hips').box(0.012, 0.012, 0.005, '#e2384d', { at: surface(skirt, 0.453, side * 0.42, 0.018), rot: [-0.42, side * 0.42, Math.PI / 4] }, 0.002);
    }
    const s = c.on('spine');
    panel(s, TORSO, 0.5, 0.62, 0.82, WHITE, 0.005);
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) s.ball(0.026, 0.02, 0.026, WHITE, { at: [side * (0.075 + i * 0.008), 0.7 + i * 0.035, Z + 0.115 - i * 0.02] }, 8);
    lathe(s, [[0.119, 0.605], [0.121, 0.64]], WHITE);
    bow(s, [0, 0.63, Z - 0.13], 0.1, WHITE, [0, Math.PI, 0]);
    bow(s, [0, 0.825, Z + 0.1], 0.042, '#e2384d');
  },
  chef(c, main) {
    const red = '#e2384d';
    c.torso(main, 1.06).sleeves(main, { cuff: red, width: 0.056 }).legs('#4b4f63', '#4b4f63', '#2b2a33', { wide: 1.12 });
    const apron = c.skirt(main, 0.16, 0.45, 0.6);
    panel(c.on('hips'), [[0.172, 0.39], ...apron], 0.95, 0.4, 0.62, red);
    c.belt(red, '#b92538', 0.6, 1.06);
    const front: Profile = [[0.172, 0.39], ...apron];
    c.on('hips').box(0.085, 0.065, 0.01, '#c92f43', { at: surface(front, 0.455, 0.5, 0.01), rot: [-0.12, 0.5, 0] }, 0.006);
    c.on('hips').tube(0.005, 0.005, 0.08, '#dfe5f2', { at: surface(front, 0.5, 0.42, 0.014), rot: [-0.1, 0, -0.1] }, 7).ball(0.014, 0.02, 0.006, '#dfe5f2', { at: surface(front, 0.59, 0.4, 0.014) }, 9);
    c.on('hips').box(0.055, 0.13, 0.014, WHITE, { at: surface(front, 0.45, -0.72, 0.01), rot: [-0.06, -0.72, 0] }, 0.005);
    for (const y of [0.47, 0.487]) c.on('hips').box(0.057, 0.007, 0.016, '#6aa9f0', { at: surface(front, y, -0.72, 0.01), rot: [-0.06, -0.72, 0] }, 0.002);
    for (const side of [-1, 1]) c.buttons([0.66, 0.71, 0.76], '#3a3a48', side * 0.36, 1.06);
    const s = c.on('spine');
    s.ring(0.066, 0.02, red, { at: [0, 0.845, Z], rot: [Math.PI / 2, 0, 0] }).ball(0.026, 0.026, 0.02, red, { at: [0, 0.826, Z + 0.08] }, 8);
    for (const side of [-1, 1]) s.ball(0.015, 0.035, 0.01, red, { at: [side * 0.022, 0.795, Z + 0.105], rot: [0, 0, side * 0.45] }, 8);
  },
  sailor(c, main) {
    c.torso(WHITE).sleeves(WHITE, { cuff: main }).legs(SKIN, WHITE, '#5b3a2c');
    const skirt = c.skirt(main, 0.235, 0.36, 0.5);
    around(18, (a) => c.on('hips').box(0.016, 0.21, 0.02, main, { at: surface(skirt, 0.375, a, -0.012), rot: [-0.42 * Math.cos(a), 0, 0.42 * Math.sin(a)] }, 0.004));
    lathe(c.on('hips'), [[0.236, 0.372], [0.229, 0.386]], WHITE);
    // 水手領：後面一大片，前面兩條
    const s = c.on('spine');
    s.box(0.2, 0.13, 0.016, main, { at: [0, 0.725, Z - 0.118], rot: [-0.12, 0, 0] }, 0.006).box(0.17, 0.008, 0.02, WHITE, { at: [0, 0.742, Z - 0.12], rot: [-0.12, 0, 0] }, 0);
    for (const side of [-1, 1]) {
      s.box(0.06, 0.13, 0.016, main, { at: [side * 0.055, 0.74, Z + 0.103], rot: [-0.18, 0, side * 0.42] }, 0.006);
      s.ball(0.06, 0.016, 0.08, main, { at: [side * 0.075, 0.84, Z], rot: [0, 0, side * -0.45] }, 10);
    }
    bow(s, [0, 0.755, Z + 0.128], 0.06, '#e2384d');
    lathe(c.on('hips'), [[0.226, 0.4], [0.222, 0.409]], WHITE);
    for (const side of [-1, 1]) s.box(0.007, 0.12, 0.005, WHITE, { at: [side * 0.068, 0.742, Z + 0.112], rot: [-0.18, 0, side * 0.42] }, 0.002);
    for (const [side, sign] of SIDES) {
      c.on(`${side}LowerArm`).tube(0.06, 0.06, 0.006, WHITE, { at: [sign * 0.17, 0.582, 0.005], rot: [0, 0, sign * 0.2] }, 12);
      for (const y of [0.268, 0.286]) c.on(`${side}LowerLeg`).tube(0.061, 0.06, 0.008, main, { at: [sign * 0.046, y, -0.025] }, 12);
    }
    // 小船錨
    s.box(0.006, 0.034, 0.006, main, { at: [-0.062, 0.665, Z + 0.108] }, 0.002).box(0.022, 0.005, 0.006, main, { at: [-0.062, 0.688, Z + 0.108] }, 0.002);
    s.ring(0.014, 0.003, main, { at: [-0.062, 0.68, Z + 0.11], rot: [0, 0, Math.PI] }, Math.PI).ring(0.005, 0.002, main, { at: [-0.062, 0.704, Z + 0.11] });
  },
  berry(c, main) {
    const leaf = '#3fae4c';
    c.torso(main).sleeves(WHITE, { puff: 0.075, lower: SKIN, width: 0.044 }).legs(SKIN, WHITE, '#e2384d');
    c.frill(c.skirt(WHITE, 0.258, 0.315, 1), 0.322, WHITE, 26);
    const skirt = c.skirt(main, 0.265, 0.35, 1);
    for (let row = 0; row < 4; row++) around(12, (a) => c.on('hips').ball(0.008, 0.013, 0.006, '#ffe27a', { at: surface(skirt, 0.385 + row * 0.055, a + (row % 2) * 0.26, 0.002) }, 6));
    // 葉子腰帶和領子
    const s = c.on('spine');
    around(9, (a) => {
      s.ball(0.034, 0.06, 0.012, leaf, { at: surface(TORSO, 0.59, a, 0.024), rot: [-0.5 * Math.cos(a), a, 0.5 * Math.sin(a)] }, 8);
      s.ball(0.03, 0.045, 0.012, leaf, { at: surface(TORSO, 0.815, a, 0.012), rot: [-0.9 * Math.cos(a), a, 0.9 * Math.sin(a)] }, 8);
    });
    c.buttons([0.67, 0.72, 0.77], WHITE);
    lace(c.on('hips'), skirt, 0.372, WHITE, 0.016);
    for (const [side, sign] of SIDES) bow(c.on(`${side}LowerLeg`), [sign * 0.047, 0.3, 0.036], 0.022, main);
  },
  duck(c, main) {
    const shade = '#f29a2e';
    c.torso(main, 1.12).sleeves(main, { width: 0.062, cuff: shade }).legs('#5a7bd0', '#5a7bd0', shade, { boot: 0.15, sole: '#d97f1c' });
    const coat = c.skirt(main, 0.225, 0.37, 0.4);
    lathe(c.on('hips'), [[0.228, 0.365], [0.223, 0.39]], shade);
    c.buttons([0.645, 0.705, 0.765], WHITE, 0, 1.18);
    c.on('spine').box(0.014, 0.22, 0.01, shade, { at: [0.03, 0.6, Z + 0.126], rot: [0.02, 0, 0] }, 0.003);
    for (const side of [-1, 1]) {
      const rot: Vec = [-0.35, side * 0.65, 0];
      c.on('hips').box(0.075, 0.07, 0.016, main, { at: surface(coat, 0.45, side * 0.65, 0.005), rot }, 0.01).box(0.08, 0.018, 0.02, shade, { at: surface(coat, 0.515, side * 0.65, 0.004), rot }, 0.006);
    }
    for (const [x, y, r] of [[0, 0, 0.014], [0.006, 0.018, 0.009]] as const) c.on('hips').ball(r, r * 0.9, 0.006, WHITE, { at: surface(coat, 0.478 + y, 0.65 + x * 4, 0.024) }, 8);
    c.on('hips').ball(0.006, 0.003, 0.004, shade, { at: surface(coat, 0.496, 0.74, 0.026) }, 6);
    // 小尾巴
    c.on('hips').ball(0.06, 0.045, 0.075, main, { at: [0, 0.47, -0.21], rot: [0.7, 0, 0] }, 10);
    lathe(c.on('spine'), [[0.12, 0.8], [0.1, 0.86], [0.085, 0.87]], shade);
  },
  kimono(c, main) {
    const deep = '#c0396b';
    const sash = '#7a3f9e';
    c.torso(main, 1.04).sleeves(main, { width: 0.056 }).legs(main, WHITE, '#c0392f', { sole: '#7a4a2a' });
    const skirt: Profile = [[0.15, 0.11], [0.146, 0.25], [0.138, 0.42], [0.122, 0.56], [0.112, 0.62]];
    const hips = c.on('hips');
    lathe(hips, skirt, main);
    lathe(hips, [[0.152, 0.11], [0.151, 0.145]], deep);
    // 交疊的前襟
    strip(hips, skirt, 0.32, 0.055, '#fff1d6');
    strip(hips, skirt, 0.23, 0.035, deep, 0.004);
    const s = c.on('spine');
    for (const [w, color, z] of [[0.036, WHITE, 0.112], [0.022, deep, 0.119]] as const) {
      for (const side of [-1, 1]) s.box(w, 0.17, 0.014, color, { at: [side * 0.05, 0.69, Z + z + (side > 0 ? 0.006 : 0)], rot: [-0.12, 0, side * 0.48] }, 0.005);
    }
    // 腰帶
    lathe(s, [[0.124, 0.59], [0.128, 0.64], [0.128, 0.69]], sash);
    lathe(s, [[0.131, 0.63], [0.131, 0.65]], GOLD);
    flower(s, [0, 0.64, Z + 0.124], 0.026, WHITE);
    for (const side of [-1, 1]) tassel(s, [side * 0.03, 0.615, Z + 0.124], 0.032, '#ff9ec4');
    bow(s, [0, 0.67, Z - 0.145], 0.13, sash, [0, Math.PI, 0]);
    // 寬大的袖子垂下來
    for (const [side, sign] of SIDES) {
      const rot: Vec = [0, 0, sign * 0.16];
      c.on(`${side}LowerArm`).box(0.07, 0.2, 0.17, main, { at: [sign * 0.175, 0.5, -0.015], rot }, 0.03).box(0.074, 0.02, 0.172, deep, { at: [sign * 0.178, 0.5, -0.015], rot }, 0.008);
    }
    for (const [y, a] of [[0.2, 0.75], [0.3, -0.6], [0.4, 0.95], [0.24, -1.2], [0.36, 2.2], [0.2, 3.1], [0.42, -2.4]] as const) flower(hips, surface(skirt, y, a, 0.003), 0.026, WHITE, [0, a, 0]);
    flower(s, [0.075, 0.75, Z + 0.1], 0.02, WHITE, [0, 0.5, 0]);
  },
  detective(c, main) {
    const dark = '#7d5730';
    c.torso(main, 1.1).sleeves(main, { width: 0.058, cuff: dark }).legs('#4a3b38', '#4a3b38', '#5b3524', { boot: 0.06 });
    const coat = c.skirt(main, 0.215, 0.26, 0.2);
    c.on('hips').box(0.016, 0.36, 0.012, dark, { at: [0.012, 0.265, Z + 0.2], rot: [-0.27, 0, 0] }, 0.003);
    const s = c.on('spine');
    for (const side of [-1, 1]) {
      c.buttons([0.67, 0.73], '#4b3020', side * 0.42, 1.12);
      // 大翻領和肩章
      s.box(0.062, 0.13, 0.018, main, { at: [side * 0.058, 0.735, Z + 0.112], rot: [-0.25, 0, side * 0.4] }, 0.006);
      s.ball(0.075, 0.02, 0.055, dark, { at: [side * 0.055, 0.845, Z + 0.045], rot: [0.5, side * 0.3, side * -0.35] }, 10);
      s.box(0.06, 0.012, 0.04, dark, { at: [side * 0.092, 0.846, 0.005], rot: [0, 0, side * -0.5] }, 0.005);
      c.on('hips').box(0.07, 0.03, 0.016, dark, { at: surface(coat, 0.48, side * 0.75, 0.004), rot: [-0.25, side * 0.75, 0] }, 0.008);
    }
    s.ball(0.04, 0.05, 0.03, '#d8473e', { at: [0, 0.8, Z + 0.088] }, 10).box(0.035, 0.12, 0.012, '#d8473e', { at: [0, 0.69, Z + 0.126] }, 0.005);
    c.belt(dark, GOLD, 0.6, 1.1);
    for (const [side, sign] of SIDES) c.on(`${side}LowerArm`).ball(0.008, 0.008, 0.008, GOLD, { at: [sign * 0.182, 0.578, 0.062] }, 7);
    // 口袋裡露出來的放大鏡
    c.on('hips').tube(0.006, 0.006, 0.05, dark, { at: surface(coat, 0.49, 0.8, 0.014) }, 7).ring(0.022, 0.005, GOLD, { at: surface(coat, 0.565, 0.8, 0.014), rot: [0, 0.8, 0] }).ball(0.02, 0.02, 0.004, '#cfeeff', { at: surface(coat, 0.565, 0.8, 0.014), rot: [0, 0.8, 0] }, 10);
  },
  santa(c, main) {
    c.torso(main, 1.06).sleeves(main, { width: 0.058 }).legs(main, WHITE, '#3b2a28', { boot: 0.13 });
    for (const [side, sign] of SIDES) {
      around(9, (a) => {
        c.on(`${side}LowerArm`).ball(0.026, 0.024, 0.026, WHITE, { at: [sign * 0.17 + Math.cos(a) * 0.05, 0.578, Math.sin(a) * 0.05] }, 7);
        c.on(`${side}LowerLeg`).ball(0.024, 0.022, 0.024, WHITE, { at: [sign * 0.047 + Math.cos(a) * 0.056, 0.185, -0.02 + Math.sin(a) * 0.056] }, 7);
      });
    }
    const skirt = c.skirt(main, 0.24, 0.35, 0.7);
    around(20, (a) => c.on('hips').ball(0.036, 0.036, 0.036, WHITE, { at: surface(skirt, 0.36, a) }, 8));
    const s = c.on('spine');
    for (const y of [0.66, 0.71, 0.76]) s.ball(0.019, 0.019, 0.016, WHITE, { at: [0, y, Z + radiusAt(TORSO, y) * 1.06 * DEEP] }, 9);
    around(14, (a) => s.ball(0.034, 0.028, 0.034, WHITE, { at: [Math.cos(a) * 0.078, 0.842, Z + Math.sin(a) * 0.078] }, 8));
    c.belt('#2f2630', GOLD, 0.6, 1.08);
    bow(s, [0, 0.815, Z + 0.108], 0.045, '#2f8f4e');
    around(7, (a, i) => {
      const [y, turn] = [i % 2 ? 0.45 : 0.49, a + 0.45];
      for (let k = 0; k < 3; k++) c.on('hips').box(0.005, 0.034, 0.004, WHITE, { at: surface(skirt, y - 0.017 * Math.cos((k * Math.PI) / 3), turn, 0.003).map((v, axis) => (axis === 0 ? v + Math.cos(turn) * 0.017 * Math.sin((k * Math.PI) / 3) : v)) as Vec, rot: [-0.3 * Math.cos(turn), turn, (k * Math.PI) / 3] }, 0.001);
    });
  },
  dino(c, main) {
    const belly = '#fff0b8';
    const spike = '#ff9a3d';
    c.torso(main, 1.22).sleeves(main, { width: 0.066 }).legs(main, main, main, { wide: 1.3, sole: belly });
    const hips = c.on('hips');
    lathe(hips, [[0.1, 0.42], [0.15, 0.46], [0.162, 0.53], [0.148, 0.62]], main);
    hips.ball(0.11, 0.09, 0.05, belly, { at: [0, 0.54, Z + 0.112] }, 14);
    c.on('spine').ball(0.1, 0.13, 0.04, belly, { at: [0, 0.69, Z + 0.112] }, 14);
    for (const [side, sign] of SIDES) for (const x of [-0.03, 0, 0.03]) c.on(`${side}LowerLeg`).ball(0.014, 0.014, 0.016, WHITE, { at: [sign * 0.048 + x, 0.028, 0.122] }, 7);
    // 尾巴和背上的刺
    for (let i = 0; i < 7; i++) {
      const size = 0.085 - i * 0.011;
      const [y, z] = [0.45 - i * 0.034 + i * i * 0.0045, -0.11 - i * 0.062];
      hips.ball(size, size, size * 1.1, main, { at: [0, y, z] }, 10);
      if (i % 2 === 0) hips.tube(0.002, 0.032, 0.06, spike, { at: [0, y + size * 0.8, z], scale: [0.5, 1, 1] }, 8);
    }
    for (const y of [0.64, 0.73, 0.82]) c.on('spine').tube(0.002, 0.045, 0.075, spike, { at: [0, y, Z - radiusAt(TORSO, y) * 1.12], rot: [-1.2, 0, 0], scale: [0.45, 1, 1] }, 8);
    c.on('spine').ring(0.085, 0.03, main, { at: [0, 0.85, Z], rot: [Math.PI / 2, 0, 0] });
  },
  wizard(c, main) {
    const inner = '#2f2466';
    c.torso(main, 1.06).sleeves(main, { width: 0.056, flare: 1.75, cuff: GOLD }).legs(inner, inner, '#6b3f8f');
    const robe = c.skirt(main, 0.24, 0.1, 0.25);
    const hips = c.on('hips');
    lathe(hips, [[0.242, 0.098], [0.236, 0.125]], GOLD);
    strip(hips, robe, 0, 0.055, GOLD);
    for (let y = 0.16; y < 0.58; y += 0.07) hips.ball(0.011, 0.011, 0.007, '#8fe3ff', { at: surface(robe, y, 0, 0.007) }, 8);
    for (const [y, a, size] of [[0.2, 0.6, 0.03], [0.3, -0.7, 0.026], [0.4, 0.85, 0.022], [0.22, -1.4, 0.024], [0.34, 1.7, 0.028], [0.2, 2.5, 0.03], [0.36, -2.5, 0.026], [0.46, -0.5, 0.018]] as const) star(hips, surface(robe, y, a, 0.002), size, '#ffe27a', [-0.2, a, 0]);
    // 披肩
    const s = c.on('spine');
    lathe(s, [[0.185, 0.71], [0.17, 0.76], [0.125, 0.83], [0.07, 0.868]], inner);
    lathe(s, [[0.188, 0.706], [0.184, 0.722]], GOLD);
    star(s, [0, 0.8, Z + 0.135], 0.036, GOLD, [-0.5, 0, 0]);
    c.belt(GOLD, '#8fe3ff', 0.6, 1.06);
  },
  astronaut(c, main) {
    const trim = '#ff7a3d';
    const gray = '#aeb7cc';
    c.torso(main, 1.2).sleeves(main, { width: 0.068, cuff: trim }).legs(main, main, gray, { wide: 1.25, boot: 0.1, sole: '#6d7690' });
    lathe(c.on('hips'), [[0.11, 0.43], [0.148, 0.48], [0.148, 0.62]], main);
    const s = c.on('spine');
    lathe(s, [[0.138, 0.6], [0.138, 0.63]], gray);
    for (const [side, sign] of SIDES) {
      c.on(`${side}UpperArm`).tube(0.073, 0.073, 0.022, trim, { at: [sign * 0.135, 0.715, 0], rot: [0, 0, sign * 0.32] }, 12);
      c.on(`${side}UpperLeg`).tube(0.089, 0.086, 0.022, trim, { at: [sign * 0.061, 0.372, -0.005], rot: [0, 0, sign * -0.08] }, 14);
      c.on(`${side}LowerLeg`).ball(0.05, 0.036, 0.03, gray, { at: [sign * 0.05, 0.3, 0.045] }, 10);
    }
    // 胸前的控制盒、領環、背包
    s.box(0.12, 0.075, 0.035, gray, { at: [0, 0.67, Z + 0.118] }, 0.012);
    ['#ff5c74', '#ffd23f', '#4cc46a'].forEach((color, i) => s.ball(0.013, 0.013, 0.008, color, { at: [-0.034 + i * 0.034, 0.724, Z + 0.153] }, 8));
    s.box(0.08, 0.018, 0.006, '#39c0f0', { at: [0, 0.685, Z + 0.152] }, 0.002);
    s.ring(0.095, 0.026, gray, { at: [0, 0.85, Z], rot: [Math.PI / 2, 0, 0] });
    s.box(0.2, 0.2, 0.09, WHITE, { at: [0, 0.63, Z - 0.165] }, 0.03).box(0.14, 0.02, 0.094, trim, { at: [0, 0.72, Z - 0.167] }, 0.005);
    star(s, [0.085, 0.765, Z + 0.115], 0.022, trim, [-0.2, 0.4, 0]);
  },
  princess(c, main) {
    const pink = '#ff9ec4';
    c.torso(main).sleeves(main, { puff: 0.082, lower: WHITE, width: 0.044 }).legs(WHITE, WHITE, '#ffb3d1');
    const skirt = c.skirt(main, 0.33, 0.1, 0.95);
    c.frill(skirt, 0.11, WHITE, 34, 0.03);
    // 裙上一圈垂墜的蕾絲，接點綁蝴蝶結
    around(10, (a) => {
      for (let k = -2; k <= 2; k++) c.on('hips').ball(0.022, 0.016, 0.014, WHITE, { at: surface(skirt, 0.3 - 0.035 * (1 - (k / 2) ** 2), a + k * 0.126, 0.004) }, 7);
      bow(c.on('hips'), surface(skirt, 0.32, a + 0.314, 0.012), 0.03, pink, [-0.35, a + 0.314, 0]);
    });
    const s = c.on('spine');
    lathe(s, [[0.114, 0.6], [0.116, 0.625]], GOLD);
    around(12, (a) => s.ball(0.011, 0.011, 0.011, WHITE, { at: [Math.cos(a) * 0.072, 0.85, Z + Math.sin(a) * 0.072] }, 7));
    s.ball(0.022, 0.026, 0.014, '#ff5c9a', { at: [0, 0.8, Z + 0.112] }, 10);
    lace(c.on('hips'), skirt, 0.17, WHITE, 0.019);
    lace(s, TORSO, 0.655, WHITE, 0.013);
    around(10, (a) => c.on('hips').ball(0.008, 0.01, 0.008, '#aee9ff', { at: surface(skirt, 0.32, a + 0.314, 0.024) }, 6));
    bow(s, [0, 0.62, Z - 0.135], 0.12, pink, [0, Math.PI, 0]);
  },
};

export function outfitParts(id: OutfitId, color: string): Parts {
  const clothes = new Clothes();
  MODELS[id](clothes, color);
  return clothes.parts;
}
