// 旅行商人帶來的十件配件，和商人自己的打扮。帽子的原點在頭頂，眼鏡在兩眼中間的臉前，背飾在背後。
import type { AccessoryId } from '../outfits.ts';
import { DOME, FLAT, INK, O, type Costume } from './locals-a.ts';
import { Shape, type Vec } from './shape.ts';
import { GOLD, SIDES, WHITE, Z, around, flower, lathe, lean, plate, star } from './tailor.ts';

export type TraderWearId = Extract<AccessoryId, 'lanternHat' | 'zongziHat' | 'pomeloHat' | 'countdownHat' | 'fez' | 'featherHat' | 'featherMask' | 'snorkel' | 'bedroll' | 'paperUmbrella'>;

const HALF = Math.PI / 2;
const RED = '#e8323f';

/** 一根羽毛 */
const plume = (color: string, tip: string, h: number): Shape => new Shape().ball(0.03, h / 2, 0.008, color, { at: [0, h / 2, 0] }, 9).ball(0.022, h * 0.17, 0.0095, tip, { at: [0, h * 0.82, 0] }, 8).tube(0.0035, 0.0035, h * 0.95, WHITE, { at: [0, 0, 0.006] }, 4);

export const TRADER_WEAR: Record<TraderWearId, () => Shape> = {
  // 頭頂一盞圓燈籠，兩邊垂著小流蘇
  lanternHat: () => {
    const s = lathe(new Shape(), [[0.268, -0.1], [0.262, -0.02], [0.2, 0.06], [0.1, 0.09]], '#c8202f', 1, O);
    s.ring(0.27, 0.018, GOLD, { at: [0, -0.1, 0], rot: FLAT }).tube(0.1, 0.12, 0.03, GOLD, { at: [0, 0.075, 0] }, 16);
    s.ball(0.17, 0.145, 0.17, '#ff5a4a', { at: [0, 0.235, 0] }, 18).tube(0.09, 0.09, 0.03, GOLD, { at: [0, 0.365, 0] }, 14).ring(0.035, 0.008, GOLD, { at: [0, 0.42, 0] });
    for (let i = 0; i < 4; i++) s.ring(0.165, 0.006, '#ffd76a', { at: [0, 0.235, 0], rot: [0, (i * Math.PI) / 4, 0], scale: [1, 0.87, 1] });
    s.ball(0.055, 0.055, 0.012, '#fff3cf', { at: [0, 0.235, 0.165] }, 12).put(new Shape().ball(0.03, 0.03, 0.01, RED, {}, 9), { at: [0, 0.235, 0.174] });
    for (const [, side] of SIDES) {
      s.tube(0.003, 0.003, 0.14, GOLD, { at: [side * 0.275, -0.24, 0.03] }, 4).ball(0.02, 0.02, 0.02, '#4fd6b0', { at: [side * 0.275, -0.24, 0.03] }, 8).tube(0.008, 0.024, 0.1, RED, { at: [side * 0.275, -0.36, 0.03] }, 9);
    }
    return s;
  },
  // 一顆戴在頭上的粽子，米粒從葉子裡露出來
  zongziHat: () => {
    const s = new Shape().tube(0.02, 0.36, 0.4, '#6fa84a', { at: [0, -0.1, -0.01], rot: [0, Math.PI / 6, 0] }, 3);
    s.tube(0.03, 0.3, 0.31, '#8fc264', { at: [0.012, -0.075, 0.05], rot: [0.05, Math.PI / 6, 0] }, 3).tube(0.01, 0.12, 0.15, '#fff6e0', { at: [0, 0.16, 0.03], rot: [0, Math.PI / 6, 0] }, 3);
    s.ring(0.17, 0.016, '#f2dfae', { at: [0, 0.055, 0.0], rot: FLAT }).tube(0.012, 0.012, 0.05, '#f2dfae', { at: [0, 0.03, 0.165] }, 6);
    for (const side of [-1, 1]) s.ball(0.05, 0.026, 0.014, '#f2dfae', { at: [side * 0.05, 0.058, 0.17], rot: [0, 0, side * 0.35] }, 9).ball(0.012, 0.017, 0.008, INK, { at: [side * 0.05, -0.015, 0.215] }, 8).ball(0.02, 0.011, 0.007, '#ff9db0', { at: [side * 0.09, -0.04, 0.205] }, 7);
    s.ring(0.016, 0.005, INK, { at: [0, -0.024, 0.222], rot: [0, 0, Math.PI] }, Math.PI);
    for (let i = 0; i < 5; i++) s.ball(0.013, 0.01, 0.01, i % 2 ? '#ffe9b0' : WHITE, { at: [Math.sin(i * 2.4) * 0.03, 0.26 + (i % 3) * 0.018, 0.06 + Math.cos(i * 2.4) * 0.02] }, 6);
    // 往上抬一點，才不會插進頭髮裡
    return new Shape().put(s, { at: [0, 0.09, 0.03], rot: [-0.08, 0, 0.06] });
  },
  // 剝成花瓣的柚子皮
  pomeloHat: () => {
    const s = new Shape();
    lathe(s, [[0.262, -0.09], [0.258, -0.01], [0.2, 0.08], [0.1, 0.14], [0.03, 0.17]], '#c3d94f', 1, O);
    // 往外翻的六片皮，裡面是白的
    around(6, (a) => {
      const leaf = new Shape().ball(0.105, 0.022, 0.15, '#c3d94f', { at: [0, 0, 0.07] }, 12).ball(0.092, 0.02, 0.134, '#fffbe6', { at: [0, 0.012, 0.068] }, 11);
      s.put(new Shape().put(leaf, { rot: [-0.42, 0, 0] }), { at: [Math.sin(a) * 0.235, -0.105, Math.cos(a) * 0.235], rot: [0, a, 0] });
    });
    for (let i = 0; i < 18; i++) {
      const y = -0.05 + (i / 18) * 0.17;
      const r = y < 0.0 ? 0.262 : 0.262 - (y / 0.14) * 0.14;
      s.ball(0.007, 0.007, 0.007, '#a3bd34', { at: [Math.sin(i * 2.4) * r, y, Math.cos(i * 2.4) * r] }, 5);
    }
    s.tube(0.014, 0.018, 0.05, '#7a5a30', { at: [0, 0.16, 0] }, 7).ball(0.075, 0.012, 0.036, '#4f9a4a', { at: [0.07, 0.2, 0], rot: [0, 0.3, 0.35] }, 9).ball(0.06, 0.011, 0.03, '#6fbf5a', { at: [-0.05, 0.205, 0.02], rot: [0, -0.5, -0.4] }, 9);
    return s;
  },
  // 亮片高帽上有一面快到十二點的鐘，兩顆星星搖來搖去
  countdownHat: () => {
    const hat = new Shape().tube(0.27, 0.27, 0.018, '#5b4fd0', {}, 26).tube(0.19, 0.165, 0.25, '#6a5ee0', { at: [0, 0.012, 0] }, 24).tube(0.171, 0.168, 0.05, GOLD, { at: [0, 0.018, 0] }, 24);
    for (let i = 0; i < 22; i++) hat.ball(0.012, 0.012, 0.006, ['#ff9de0', '#8ff0ff', '#ffe27a'][i % 3]!, { at: [Math.sin(i * 2.4) * 0.183, 0.09 + (i / 22) * 0.16, Math.cos(i * 2.4) * 0.183], rot: [0, i * 2.4, 0] }, 5);
    hat.tube(0.078, 0.078, 0.016, '#fffbe6', { at: [0, 0.155, 0.176], rot: FLAT }, 18).ring(0.078, 0.01, GOLD, { at: [0, 0.155, 0.19] });
    around(8, (a) => hat.ball(0.006, 0.006, 0.004, INK, { at: [Math.sin(a) * 0.06, 0.155 + Math.cos(a) * 0.06, 0.194] }, 5));
    hat.box(0.009, 0.045, 0.005, RED, { at: [0, 0.155, 0.196] }, 0).box(0.007, 0.055, 0.005, INK, { at: [0, 0.155, 0.199], rot: [0, 0, 0.45] }, 0);
    const s = new Shape().put(hat, { at: [0, -0.02, -0.01], rot: [-0.06, 0, 0.1] });
    for (const side of [-1, 1]) {
      s.tube(0.005, 0.005, 0.17, '#c9d2e6', { at: [side * 0.08, 0.22, -0.02], rot: [0, 0, side * -0.5] }, 5);
      star(s, [side * 0.165, 0.4, -0.02], 0.05, side > 0 ? '#ffe04a' : '#ff8fd0', [0, 0, side * 0.2]);
    }
    return s;
  },
  // 紅色圓筒小帽，流蘇甩到一邊
  fez: () => {
    const hat = new Shape().tube(0.125, 0.165, 0.2, '#c8283a', {}, 24).tube(0.127, 0.127, 0.008, '#e04a58', { at: [0, 0.198, 0] }, 22).ring(0.164, 0.013, GOLD, { at: [0, 0.02, 0], rot: FLAT });
    around(9, (a) => hat.ball(0.014, 0.022, 0.006, GOLD, { at: [Math.sin(a) * 0.156, 0.07, Math.cos(a) * 0.156], rot: [0, a, 0] }, 7));
    hat.ball(0.018, 0.012, 0.018, INK, { at: [0, 0.208, 0] }, 8).tube(0.006, 0.006, 0.14, INK, { at: [0, 0.21, 0], rot: [0, 0, -HALF + 0.08] }, 5).tube(0.006, 0.006, 0.1, INK, { at: [0.142, 0.12, 0] }, 5).tube(0.01, 0.026, 0.085, INK, { at: [0.142, 0.04, 0] }, 9).ring(0.014, 0.005, GOLD, { at: [0.142, 0.122, 0], rot: FLAT });
    return new Shape().put(hat, { at: [0.03, -0.01, 0.01], rot: [0.02, 0.5, -0.16] });
  },
  // 寬邊的冒險帽，插著長羽毛、別著小羅盤
  featherHat: () => {
    const tan = '#c9975a';
    const s = lathe(new Shape(), [[0.25, -0.115], [0.37, -0.1], [0.42, -0.06], [0.41, -0.05], [0.262, -0.075], [0.258, 0.0], [0.2, 0.1], [0.12, 0.125], [0.001, 0.105]], tan, 1, O);
    s.ring(0.262, 0.024, '#6b3f22', { at: [0, -0.045, 0], rot: FLAT });
    for (const [x, h, lean, color, tip] of [[0.255, 0.4, -0.55, '#2f9c95', '#ffd24a'], [0.25, 0.32, -0.95, '#ff7a4a', WHITE]] as const) s.put(plume(color, tip, h), { at: [x, -0.05, 0.03], rot: [-0.35, 0, lean] });
    s.tube(0.05, 0.05, 0.014, GOLD, { at: [-0.13, -0.035, 0.232], rot: [HALF, 0, 0.5] }, 14).tube(0.038, 0.038, 0.017, '#fff6e0', { at: [-0.13, -0.035, 0.232], rot: [HALF, 0, 0.5] }, 14);
    s.box(0.007, 0.052, 0.004, RED, { at: [-0.134, -0.06, 0.252], rot: [0, -0.5, 0.5] }, 0);
    return s;
  },
  // 嘉年華的半臉面具，眼角長出彩色羽毛
  featherMask: () => {
    const s = new Shape();
    for (const side of [-1, 1]) {
      s.ball(0.115, 0.072, 0.03, '#7a4fd6', { at: [side * 0.095, 0, 0], rot: [0, side * 0.3, side * 0.16] }, 16);
      s.ball(0.062, 0.05, 0.02, '#fbe3d0', { at: [side * 0.1, -0.004, 0.018], rot: [0, side * 0.3, 0] }, 12).ball(0.036, 0.045, 0.012, INK, { at: [side * 0.1, -0.004, 0.034], rot: [0, side * 0.2, 0] }, 11).ball(0.012, 0.015, 0.005, WHITE, { at: [side * 0.1 - 0.012, 0.015, 0.046] }, 6);
      s.ring(0.058, 0.007, GOLD, { at: [side * 0.1, -0.004, 0.034], rot: [0, side * 0.3, 0], scale: [1.08, 0.88, 1] });
      for (const [i, color] of ['#ff5c9c', '#4fd0c0', '#ffd24a'].entries()) s.put(plume(color, WHITE, 0.2 - i * 0.03), { at: [side * 0.175, 0.03 - i * 0.018, -0.005], rot: [-0.25, 0, side * -(0.45 + i * 0.42)] });
      s.box(0.01, 0.012, 0.16, '#5a3aa8', { at: [side * 0.2, 0.0, -0.08], rot: [0, side * -0.12, 0] }, 0.003);
    }
    s.ball(0.024, 0.03, 0.014, '#ff5c85', { at: [0, 0.04, 0.026] }, 9).ring(0.026, 0.005, GOLD, { at: [0, 0.04, 0.028] });
    return s;
  },
  // 大片面鏡，旁邊一根會冒泡泡的呼吸管
  snorkel: () => {
    const s = new Shape().ball(0.215, 0.105, 0.05, '#2f6fd6', { at: [0, 0, 0] }, 20).ball(0.19, 0.084, 0.046, '#a8e8ff', { at: [0, 0, 0.012] }, 18);
    for (const side of [-1, 1]) s.ball(0.03, 0.036, 0.01, INK, { at: [side * 0.095, -0.004, 0.052] }, 10).ball(0.01, 0.012, 0.005, WHITE, { at: [side * 0.095 - 0.01, 0.012, 0.062] }, 6).box(0.012, 0.045, 0.17, '#ffb52e', { at: [side * 0.212, -0.02, -0.1], rot: [0, side * -0.14, 0] }, 0.004);
    s.ball(0.05, 0.014, 0.006, WHITE, { at: [-0.09, 0.055, 0.045], rot: [0, 0, 0.3] }, 8);
    s.tube(0.022, 0.022, 0.42, '#ffb52e', { at: [0.262, -0.12, -0.04], rot: [0, 0, -0.06] }, 10).tube(0.026, 0.026, 0.06, RED, { at: [0.288, 0.28, -0.04], rot: [0, 0, -0.06] }, 10);
    for (let i = 0; i < 6; i++) s.ball(0.022, 0.022, 0.022, '#ffb52e', { at: [0.262 - Math.sin(i * 0.3) * 0.2, -0.12 - Math.sin(i * 0.55) * 0.05, -0.04 + i * 0.024] }, 8);
    for (const [x, y, r] of [[0.32, 0.39, 0.024], [0.28, 0.45, 0.034], [0.35, 0.5, 0.02]] as const) s.ball(r, r, r, '#d6f4ff', { at: [x, y, -0.04] }, 9);
    return s;
  },
  // 旅人的大背包：捲毯、水壺、平底鍋和一張地圖
  bedroll: () => {
    const s = new Shape().box(0.3, 0.32, 0.15, '#8a6a42', { at: [0, -0.2, -0.09] }, 0.05).box(0.31, 0.12, 0.17, '#a8804e', { at: [0, 0.03, -0.09] }, 0.045).box(0.2, 0.13, 0.05, '#a8804e', { at: [0, -0.18, -0.175] }, 0.02);
    for (const side of [-1, 1]) s.box(0.03, 0.3, 0.012, '#5a3a22', { at: [side * 0.08, -0.17, -0.172] }, 0).box(0.036, 0.03, 0.016, GOLD, { at: [side * 0.08, 0.02, -0.18] }, 0.004).box(0.03, 0.24, 0.016, '#5a3a22', { at: [side * 0.085, -0.12, 0.262], rot: [-0.06, 0, 0] }, 0.006);
    // 上面橫著的捲毯
    const rolled = new Shape().tube(0.075, 0.075, 0.46, '#e0584a', { at: [0, -0.23, 0] }, 16);
    for (const y of [-0.17, -0.06, 0.05, 0.14]) rolled.tube(0.077, 0.077, 0.03, y > 0 ? '#ffd24a' : '#2f9c95', { at: [0, y, 0] }, 16);
    for (const y of [-0.232, 0.226]) rolled.tube(0.052, 0.052, 0.008, '#fff1da', { at: [0, y, 0] }, 14).tube(0.026, 0.026, 0.01, '#e0584a', { at: [0, y, 0] }, 10);
    s.put(rolled, { at: [0, 0.21, -0.09], rot: [0, 0, HALF] });
    s.ball(0.055, 0.065, 0.045, '#4f8f6a', { at: [0.19, -0.13, -0.09] }, 12).tube(0.018, 0.018, 0.03, '#c9d2dc', { at: [0.19, -0.07, -0.09] }, 8);
    s.tube(0.07, 0.07, 0.016, '#4a4f5c', { at: [-0.175, -0.1, -0.09], rot: [0, 0, HALF] }, 16).box(0.012, 0.12, 0.02, '#4a4f5c', { at: [-0.18, -0.03, -0.09] }, 0.004);
    return s.tube(0.024, 0.024, 0.26, '#fff1d0', { at: [0.1, 0.0, -0.13], rot: [0, 0, -0.35] }, 10).ring(0.025, 0.006, RED, { at: [0.145, 0.12, -0.13], rot: [HALF, 0, 0.35] });
  },
  // 斜斜撐在背後的油紙傘，畫著一圈梅花
  paperUmbrella: () => {
    const open = new Shape();
    lathe(open, [[0.4, 0], [0.3, 0.075], [0.16, 0.14], [0.03, 0.175]], '#e8505a', 1, O);
    lathe(open, [[0.31, 0.074], [0.2, 0.13]], '#fff1da', 1, [0, 0.004, 0]);
    // 傘的內側
    lathe(open, [[0.03, 0.17], [0.16, 0.135], [0.3, 0.07], [0.4, -0.002]], '#ffb09a', 1, O);
    around(16, (a) => open.box(0.008, 0.008, 0.4, '#8a4b2a', { at: [Math.sin(a) * 0.215, 0.092, Math.cos(a) * 0.215], rot: lean(a, 0.42) }, 0).ball(0.012, 0.016, 0.012, GOLD, { at: [Math.sin(a) * 0.4, -0.004, Math.cos(a) * 0.4] }, 5));
    around(6, (a) => flower(open, [Math.sin(a) * 0.255, 0.115, Math.cos(a) * 0.255], 0.036, '#ff9dbd', lean(a, -1.15)));
    open.tube(0.022, 0.03, 0.045, '#5a2f1c', { at: [0, 0.165, 0] }, 9).tube(0.011, 0.011, 0.62, '#c9935e', { at: [0, -0.46, 0] }, 7).ring(0.026, 0.008, RED, { at: [0, -0.48, 0] });
    // 傘頂斜斜朝外，像一朵大花開在背後
    return new Shape().put(open, { at: [0.05, 0.16, -0.2], rot: [-1.02, 0, -0.28] });
  },
};

/** 商人自己的打扮：纏頭巾、彩色斗篷、斜背著小包 */
export const TRADER_COSTUME: Record<'trader', Costume> = {
  trader: {
    body(c) {
      c.torso('#fff1da').sleeves('#fff1da', { width: 0.054, cuff: '#2f9c95' }).legs('#7a5a8a', '#7a5a8a', '#a8562a', { wide: 1.12, boot: 0.13, sole: INK });
      const s = c.on('spine');
      // 一圈圈不同花樣的斗篷
      const tent: [number, number][] = [[0.29, 0.5], [0.235, 0.62], [0.17, 0.76], [0.09, 0.86]];
      lathe(s, tent, '#e07a3a', 0.82);
      for (const [y, r, color] of [[0.51, 0.293, '#2f9c95'], [0.58, 0.262, '#ffd24a'], [0.67, 0.219, '#d9447a']] as const) lathe(s, [[r, y], [r - 0.013, y + 0.03]], color, 0.82);
      around(18, (a, i) => plate(s, [[-0.02, 0], [0.02, 0], [0, 0.035]], 0.006, i % 2 ? '#ffd24a' : '#d9447a', [Math.sin(a) * 0.285, 0.545, Z + Math.cos(a) * 0.234], [0, a, 0]));
      around(22, (a) => s.tube(0.006, 0.012, 0.05, '#ffe9c4', { at: [Math.sin(a) * 0.292, 0.452, Z + Math.cos(a) * 0.24] }, 5));
      s.ring(0.09, 0.034, '#2f9c95', { at: [0, 0.85, Z], rot: FLAT }).ball(0.03, 0.03, 0.02, GOLD, { at: [0, 0.8, Z + 0.115] }, 9);
      c.on('hips').box(0.13, 0.11, 0.07, '#8a5632', { at: [0.2, 0.44, 0.09], rot: [0, 0.5, 0] }, 0.02).box(0.135, 0.05, 0.075, '#a86f3b', { at: [0.2, 0.505, 0.09], rot: [0, 0.5, 0] }, 0.02).ball(0.014, 0.014, 0.01, GOLD, { at: [0.222, 0.505, 0.128] }, 7);
    },
    head(s) {
      // 纏了好幾圈的頭巾，前面一顆寶石、一根羽毛
      lathe(s, DOME, '#2f9c95', 1, [0, 0.01, -0.01]);
      for (const [y, r, thick, tilt, color] of [[-0.08, 0.27, 0.052, 0.12, '#ffd24a'], [-0.01, 0.245, 0.056, -0.14, '#fff1da'], [0.065, 0.19, 0.056, 0.1, '#ffd24a'], [0.125, 0.115, 0.05, -0.1, '#fff1da']] as const) s.ring(r, thick, color, { at: [0, y, -0.01], rot: [HALF, tilt, 0] });
      s.ball(0.07, 0.05, 0.07, '#d9447a', { at: [0, 0.17, -0.01] }, 11).ball(0.042, 0.05, 0.024, '#d9447a', { at: [0, -0.02, 0.292] }, 11).ring(0.044, 0.01, GOLD, { at: [0, -0.02, 0.297], scale: [1, 1.18, 1] });
      s.put(plume('#4fd0c0', '#ffd24a', 0.3), { at: [0, 0.03, 0.27], rot: [-0.25, 0, -0.18] });
      const tail: Vec = [0.24, -0.2, -0.1];
      s.ball(0.045, 0.15, 0.02, '#ffd24a', { at: tail, rot: [0.1, 0, 0.12] }, 10).ball(0.018, 0.018, 0.018, GOLD, { at: [0.258, -0.36, -0.11] }, 7);
      for (const [, side] of SIDES) s.ring(0.03, 0.007, GOLD, { at: [side * 0.262, -0.3, 0.05], rot: [0, HALF, 0] });
    },
  },
};
