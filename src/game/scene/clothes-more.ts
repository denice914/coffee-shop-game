// 第二批服裝：每一套的外形都和其他套不同（圓肚子、魚尾、鎧甲、澎澎裙……），不是只換顏色。
import type { OutfitId } from '../outfits.ts';
import type { Vec } from './shape.ts';
import { Clothes, DEEP, GOLD, SIDES, SKIN, TORSO, WHITE, Z, around, bow, flower, lace, lathe, lean, panel, plate, star, strip, surface, tassel, wrap, type Profile } from './tailor.ts';

type MoreId = Extract<OutfitId, 'bee' | 'penguin' | 'pirate' | 'farmer' | 'qipao' | 'ballet' | 'knight' | 'baseball' | 'hanbok' | 'mermaid' | 'pumpkin' | 'ninja' | 'fairy' | 'puffer'>;

const INK = '#33262c';

export const MORE: Record<MoreId, (c: Clothes, main: string) => void> = {
  // 圓滾滾的條紋肚子、尾刺和四片小翅膀
  bee(c, main) {
    const dark = '#4a3226';
    c.torso(dark).sleeves(main, { width: 0.052, cuff: dark }).legs(dark, dark, main, { sole: dark });
    const hips = c.on('hips');
    const belly: Profile = [[0.02, 0.325], [0.1, 0.335], [0.175, 0.385], [0.2, 0.455], [0.185, 0.54], [0.115, 0.645]];
    lathe(hips, belly, main);
    for (const [y0, y1] of [[0.375, 0.415], [0.468, 0.508], [0.56, 0.592]] as const) {
      const at = (y: number) => surface(belly, y, Math.PI / 2, 0.004)[0];
      lathe(hips, [[at(y0), y0], [at((y0 + y1) / 2), (y0 + y1) / 2], [at(y1), y1]], dark);
    }
    hips.tube(0.002, 0.034, 0.1, dark, { at: [0, 0.4, Z - 0.17], rot: [-1.9, 0, 0] }, 10);
    const s = c.on('spine');
    for (const side of [-1, 1]) {
      s.ball(0.085, 0.15, 0.01, '#e4f5ff', { at: [side * 0.13, 0.86, Z - 0.17], rot: [0.15, side * 0.3, side * -0.75] }, 14);
      s.ball(0.06, 0.1, 0.01, '#c8eaff', { at: [side * 0.12, 0.73, Z - 0.165], rot: [0.15, side * 0.3, side * -1.75] }, 12);
    }
    around(13, (a) => s.ball(0.03, 0.028, 0.03, '#fff3cf', { at: [Math.sin(a) * 0.085, 0.845, Z + Math.cos(a) * 0.085] }, 8));
    for (const y of [0.7, 0.76]) s.ball(0.016, 0.016, 0.012, main, { at: surface(TORSO, y, 0, 0.004) }, 8);
  },

  // 蛋形身體、白肚子、扁扁的鰭和大腳掌
  penguin(c, main) {
    const orange = '#ff9a2e';
    c.torso(main, 1.3).sleeves(main, { width: 0.05 }).legs(main, main, orange, { wide: 1.15 });
    const hips = c.on('hips');
    lathe(hips, [[0.06, 0.15], [0.15, 0.17], [0.205, 0.25], [0.218, 0.38], [0.2, 0.52], [0.165, 0.645]], main);
    hips.ball(0.165, 0.22, 0.07, WHITE, { at: [0, 0.39, Z + 0.155] }, 18);
    hips.tube(0.01, 0.06, 0.11, main, { at: [0, 0.22, Z - 0.17], rot: [-2.0, 0, 0], scale: [1, 1, 0.5] }, 10);
    const s = c.on('spine');
    s.ball(0.115, 0.15, 0.05, WHITE, { at: [0, 0.67, Z + 0.118] }, 16);
    for (const [side, sign] of SIDES) {
      c.on(`${side}LowerArm`).ball(0.028, 0.15, 0.075, main, { at: [sign * 0.182, 0.585, 0], rot: [0, 0, sign * 0.2] }, 14);
      for (const x of [-0.045, 0, 0.045]) c.on(`${side}LowerLeg`).ball(0.03, 0.022, 0.05, orange, { at: [sign * 0.052 + x, 0.024, 0.125], rot: [0, x * 5, 0] }, 9);
    }
    // 紅圍巾
    s.ring(0.1, 0.034, '#ff5a5f', { at: [0, 0.85, Z], rot: [Math.PI / 2, 0, 0] });
    s.box(0.06, 0.16, 0.024, '#ff5a5f', { at: [0.075, 0.68, Z + 0.158], rot: [-0.1, 0.2, 0.16] }, 0.01).box(0.062, 0.024, 0.027, WHITE, { at: [0.082, 0.7, Z + 0.158], rot: [-0.1, 0.2, 0.16] }, 0.005);
  },

  // 前面敞開的長外套、領巾、金肩章和翻邊長靴
  pirate(c, main) {
    const cream = '#fff6ea';
    const boot = '#5a3322';
    c.torso(cream).sleeves(main, { width: 0.058, cuff: GOLD, flare: 1.35 }).legs('#3a3350', '#3a3350', boot, { boot: 0.17, wide: 1.08 });
    for (const [side, sign] of SIDES) c.on(`${side}LowerLeg`).tube(0.088, 0.07, 0.05, '#7a4a30', { at: [sign * 0.047, 0.2, -0.022] }, 14);
    const coat: Profile = [[0.235, 0.2], [0.21, 0.32], [0.17, 0.48], [0.127, 0.62]];
    const hips = c.on('hips');
    wrap(hips, coat, 0.55, main);
    wrap(hips, [[0.239, 0.198], [0.233, 0.222]], 0.55, GOLD);
    const s = c.on('spine');
    wrap(s, [[0.13, 0.6], [0.132, 0.67], [0.142, 0.74], [0.138, 0.79], [0.108, 0.85]], 0.5, main);
    for (const side of [-1, 1]) {
      strip(hips, coat, side * 0.6, 0.05, GOLD);
      strip(hips, coat, side * 0.6, 0.05, GOLD, -0.003);
      for (let i = 0; i < 5; i++) hips.ball(0.012, 0.012, 0.007, '#ffdf7a', { at: surface(coat, 0.29 + i * 0.065, side * 0.78, 0.004) }, 8);
      s.box(0.055, 0.15, 0.02, main, { at: [side * 0.082, 0.685, Z + 0.105], rot: [-0.12, side * 0.4, side * 0.16] }, 0.008);
      // 肩章和流蘇
      s.ball(0.058, 0.022, 0.05, GOLD, { at: [side * 0.118, 0.856, 0.005], rot: [0, 0, side * -0.35] }, 12);
      for (let i = -2; i <= 2; i++) s.tube(0.007, 0.007, 0.034, '#ffdf7a', { at: [side * 0.158, 0.805, 0.005 + i * 0.018] }, 5);
    }
    for (let i = 0; i < 4; i++) s.ball(0.04 - i * 0.004, 0.022, 0.026, WHITE, { at: [0, 0.825 - i * 0.036, Z + 0.09 + i * 0.012] }, 9);
    lathe(s, [[0.124, 0.585], [0.126, 0.645]], '#2f2630');
    s.box(0.07, 0.06, 0.016, GOLD, { at: [0, 0.585, Z + 0.114] }, 0.008).box(0.036, 0.028, 0.02, '#2f2630', { at: [0, 0.601, Z + 0.114] }, 0.004);
  },

  // 吊帶工作褲：胸前一片、背帶、捲起來的褲腳，口袋插著紅蘿蔔
  farmer(c, main) {
    const shirt = '#ef6a55';
    const pale = '#a9c6e8';
    c.torso(shirt, 1.03).sleeves(shirt, { width: 0.054, lower: SKIN }).legs(main, main, '#7a4a2a', { wide: 1.2, sole: '#4a2c1c' });
    const hips = c.on('hips');
    lathe(hips, [[0.1, 0.42], [0.15, 0.45], [0.152, 0.54], [0.124, 0.625]], main);
    const s = c.on('spine');
    // 襯衫的格紋
    for (const y of [0.66, 0.72, 0.78]) wrap(s, [[0.134, y], [0.136, y + 0.012]], 0.68, '#ffd2c4');
    for (const [side, sign] of SIDES) {
      c.on(`${side}UpperArm`).tube(0.062, 0.062, 0.03, '#ffd2c4', { at: [sign * 0.158, 0.655, 0], rot: [0, 0, sign * 0.32] }, 12);
      c.on(`${side}LowerLeg`).tube(0.074, 0.076, 0.045, pale, { at: [sign * 0.047, 0.085, -0.022] }, 14);
    }
    panel(s, TORSO, 0.66, 0.6, 0.775, main, 0.012);
    lathe(s, [[0.121, 0.595], [0.123, 0.628]], '#365f96');
    for (const side of [-1, 1]) {
      s.box(0.03, 0.12, 0.014, main, { at: [side * 0.066, 0.762, Z + 0.112], rot: [-0.42, 0, side * 0.1] }, 0.005).ball(0.017, 0.017, 0.01, GOLD, { at: [side * 0.064, 0.768, Z + 0.124] }, 9);
      s.box(0.03, 0.27, 0.014, main, { at: [side * 0.03, 0.6, Z - 0.122], rot: [0.02, 0, side * 0.36] }, 0.005);
    }
    s.box(0.1, 0.066, 0.016, pale, { at: [0, 0.665, Z + 0.116] }, 0.012);
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) hips.box(0.012, 0.003, 0.004, '#ffd2a0', { at: [side * (0.05 + i * 0.013), 0.585 - i * i * 0.0028, Z + 0.129 - i * 0.004], rot: [0, side * 0.5, side * -0.15 * (i + 1)] }, 0);
    s.tube(0.022, 0.004, 0.085, '#ff8a2a', { at: [0.018, 0.675, Z + 0.13], rot: [0, 0, -0.12] }, 9);
    for (let i = -1; i <= 1; i++) s.ball(0.008, 0.032, 0.008, '#4fae5c', { at: [0.03 + i * 0.012, 0.782, Z + 0.13], rot: [0, 0, i * -0.4] }, 7);
    c.on('rightLowerLeg').box(0.055, 0.055, 0.012, '#ffd45c', { at: [-0.05, 0.225, 0.04], rot: [0, 0, 0.2] }, 0.004);
  },

  // 修身長旗袍：兩側開衩、立領、斜襟盤扣
  qipao(c, main) {
    c.torso(main).sleeves(main, { width: 0.05, lower: SKIN }).legs(SKIN, SKIN, main, { sole: GOLD });
    const skirt: Profile = [[0.136, 0.12], [0.13, 0.25], [0.155, 0.42], [0.152, 0.5], [0.138, 0.56], [0.112, 0.625]];
    const hips = c.on('hips');
    // 前後兩片，兩邊從大腿開始分開
    lathe(hips, [[0.141, 0.36], [0.155, 0.42], [0.152, 0.5], [0.138, 0.56], [0.113, 0.625]], main);
    for (const middle of [0, Math.PI]) {
      const piece: Profile = [[0.137, 0.12], [0.131, 0.25], [0.142, 0.37]];
      wrap(hips, piece, Math.PI - 1.22, main, middle + Math.PI);
      wrap(hips, [[0.141, 0.118], [0.139, 0.14]], Math.PI - 1.24, GOLD, middle + Math.PI);
      for (const side of [-1, 1]) strip(hips, piece, middle + side * 1.18, 0.05, GOLD);
    }
    for (const [y, a, size] of [[0.2, 0.35, 0.034], [0.27, 0.1, 0.026], [0.33, -0.3, 0.032], [0.43, -0.55, 0.026], [0.22, Math.PI + 0.3, 0.034], [0.32, Math.PI - 0.35, 0.03], [0.5, 0.5, 0.022]] as const) flower(hips, surface(skirt, y, a, 0.004), size, '#ffd9e4', [0, a, 0]);
    const s = c.on('spine');
    s.tube(0.062, 0.07, 0.05, main, { at: [0, 0.842, Z] }, 20).ring(0.063, 0.006, GOLD, { at: [0, 0.892, Z], rot: [Math.PI / 2, 0, 0] });
    // 斜襟從領口繞到腋下
    for (let i = 0; i < 9; i++) {
      const a = 0.05 + i * 0.145;
      s.ball(0.014, 0.009, 0.007, GOLD, { at: surface(TORSO, 0.822 - i * i * 0.0014 - i * 0.004, a, 0.004) }, 7);
    }
    tassel(s, surface(TORSO, 0.79, 0.62, 0.02), 0.04, '#ffdf7a');
    for (const [y, a] of [[0.79, 0.62], [0.705, 1.2], [0.64, 1.25]] as const) s.ball(0.011, 0.011, 0.011, WHITE, { at: surface(TORSO, y, a, 0.009) }, 7).ball(0.024, 0.006, 0.006, GOLD, { at: surface(TORSO, y, a, 0.006), rot: [0, a, 0.4] }, 7);
    for (const [side, sign] of SIDES) c.on(`${side}UpperArm`).tube(0.056, 0.056, 0.016, GOLD, { at: [sign * 0.162, 0.665, 0], rot: [0, 0, sign * 0.32] }, 12);
  },

  // 芭蕾舞衣：又平又寬的紗裙、羽毛肩、綁帶舞鞋
  ballet(c, main) {
    c.torso(main).sleeves(SKIN, { width: 0.043 }).legs('#fff2f7', '#fff2f7', main);
    const hips = c.on('hips');
    for (const [r, y, color] of [[0.29, 0.505, '#ffe3ee'], [0.335, 0.54, WHITE], [0.355, 0.572, main]] as const) {
      lathe(hips, [[r, y], [r * 0.75, y + 0.016], [0.1, y + 0.035]], color);
      around(26, (a, i) => hips.ball(0.036, 0.014, 0.03, color, { at: [Math.sin(a) * r, y + (i % 2 ? 0.006 : -0.006), Z + Math.cos(a) * r * DEEP] }, 7));
    }
    around(12, (a, i) => hips.ball(0.011, 0.007, 0.011, i % 2 ? GOLD : WHITE, { at: [Math.sin(a) * 0.23, 0.598, Z + Math.cos(a) * 0.23 * DEEP] }, 6));
    const s = c.on('spine');
    lathe(s, [[0.119, 0.605], [0.121, 0.63]], GOLD);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) s.ball(0.022, 0.045, 0.012, WHITE, { at: [side * (0.055 + i * 0.024), 0.822 - Math.abs(i - 1.5) * 0.008, Z + 0.088 - i * 0.026], rot: [-0.5, side * i * 0.32, side * -0.5] }, 8);
    }
    for (const [side, sign] of SIDES) {
      c.on(`${side}UpperArm`).ball(0.062, 0.03, 0.06, WHITE, { at: [sign * 0.14, 0.755, 0], rot: [0, 0, sign * 0.32] }, 12);
      for (const [y, tilt] of [[0.12, 0.35], [0.165, -0.35], [0.21, 0.35]] as const) c.on(`${side}LowerLeg`).ring(0.055, 0.006, main, { at: [sign * 0.047, y, -0.022], rot: [Math.PI / 2 + tilt, 0, 0] });
    }
    s.ball(0.02, 0.026, 0.012, '#8fe3ff', { at: [0, 0.79, Z + 0.112] }, 9);
    for (let i = 0; i < 4; i++) for (const tilt of [-0.6, 0.6]) s.box(0.05, 0.004, 0.004, WHITE, { at: [0, 0.655 + i * 0.03, Z + 0.106 + i * 0.004], rot: [0, 0, tilt] }, 0);
    around(18, (a, i) => hips.ball(0.007, 0.005, 0.007, '#fff6c8', { at: [Math.sin(a) * (0.27 + (i % 3) * 0.025), 0.592 - (i % 3) * 0.004, Z + Math.cos(a) * (0.27 + (i % 3) * 0.025) * DEEP] }, 5));
  },

  // 小騎士：胸甲、層層疊的肩甲、裙甲和紅披風
  knight(c, main) {
    const dark = '#71809c';
    const red = '#d8344a';
    c.torso(main, 1.1).sleeves(dark, { width: 0.052, lower: main }).legs(dark, main, main, { wide: 1.12, boot: 0.13, sole: dark });
    const s = c.on('spine');
    s.ball(0.135, 0.12, 0.075, main, { at: [0, 0.735, Z + 0.075] }, 18).box(0.012, 0.17, 0.014, GOLD, { at: [0, 0.65, Z + 0.146], rot: [-0.02, 0, 0] }, 0.004);
    lathe(s, [[0.132, 0.6], [0.138, 0.632]], dark);
    s.ring(0.082, 0.022, main, { at: [0, 0.852, Z], rot: [Math.PI / 2, 0, 0] });
    for (const [side, sign] of SIDES) {
      const arm = c.on(`${side}UpperArm`);
      for (let i = 0; i < 3; i++) arm.ball(0.088 - i * 0.012, 0.045, 0.085 - i * 0.012, i === 1 ? dark : main, { at: [sign * (0.118 + i * 0.016), 0.835 - i * 0.042, 0], rot: [0, 0, sign * -0.35] }, 14);
      c.on(`${side}LowerArm`).ball(0.05, 0.046, 0.055, dark, { at: [sign * 0.146, 0.69, -0.01] }, 12).tube(0.056, 0.078, 0.07, main, { at: [sign * 0.168, 0.555, 0.005], rot: [0, 0, sign * 0.2] }, 14).tube(0.079, 0.079, 0.012, GOLD, { at: [sign * 0.17, 0.553, 0.005], rot: [0, 0, sign * 0.2] }, 14);
      c.on(`${side}LowerLeg`).ball(0.052, 0.055, 0.036, main, { at: [sign * 0.05, 0.325, 0.035] }, 12).ball(0.012, 0.012, 0.01, GOLD, { at: [sign * 0.05, 0.325, 0.07] }, 7);
      c.on(`${side}LowerLeg`).tube(0.002, 0.04, 0.07, main, { at: [sign * 0.048, 0.03, 0.11], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.8] }, 9);
    }
    // 一圈裙甲
    const hips = c.on('hips');
    around(8, (a) => {
      const at: Vec = [Math.sin(a) * 0.152, 0.425, Z + Math.cos(a) * 0.145];
      hips.box(0.11, 0.18, 0.018, main, { at, rot: lean(a, -0.25) }, 0.012);
    });
    around(8, (a) => hips.ball(0.012, 0.012, 0.012, GOLD, { at: [Math.sin(a) * 0.142, 0.585, Z + Math.cos(a) * 0.137] }, 7));
    // 披風：只有背後
    const cape: Profile = [[0.27, 0.17], [0.235, 0.4], [0.175, 0.65], [0.125, 0.84]];
    wrap(s, cape, 1.75, red);
    wrap(s, [[0.274, 0.168], [0.268, 0.2]], 1.75, GOLD);
    star(s, [0, 0.735, Z + 0.15], 0.034, GOLD);
  },

  // 條紋球衣、燈籠褲、長襪，左手戴著手套
  baseball(c, main) {
    c.torso(WHITE, 1.08).sleeves(main, { width: 0.058, lower: SKIN }).legs(WHITE, main, '#2f2c3a', { wide: 1.18, sole: WHITE });
    lathe(c.on('hips'), [[0.1, 0.42], [0.146, 0.45], [0.148, 0.55], [0.13, 0.625]], WHITE);
    const s = c.on('spine');
    const shirt: Profile = TORSO.map(([r, y]) => [r * 1.08, y]);
    around(14, (a, i) => {
      if (i === 0) return;
      for (let k = 0; k < 4; k++) s.box(0.006, 0.05, 0.004, main, { at: surface(shirt, 0.62 + k * 0.047, a, 0.001), rot: [0, a, 0] }, 0);
    });
    for (const [side, sign] of SIDES) {
      c.on(`${side}LowerLeg`).ball(0.08, 0.045, 0.08, WHITE, { at: [sign * 0.05, 0.27, -0.015] }, 13);
      for (const y of [0.17, 0.2]) c.on(`${side}LowerLeg`).tube(0.056, 0.055, 0.012, WHITE, { at: [sign * 0.046, y, -0.025] }, 12);
      c.on(`${side}UpperArm`).tube(0.064, 0.064, 0.014, WHITE, { at: [sign * 0.158, 0.655, 0], rot: [0, 0, sign * 0.32] }, 12);
    }
    c.belt('#2f2c3a', GOLD, 0.6, 1.1);
    s.box(0.014, 0.21, 0.008, main, { at: [0, 0.632, Z + 0.126], rot: [-0.02, 0, 0] }, 0.002);
    star(s, [-0.06, 0.735, Z + 0.114], 0.036, main, [0, -0.45, 0]);
    s.ring(0.068, 0.012, main, { at: [0, 0.85, Z], rot: [Math.PI / 2, 0, 0] });
    // 棒球手套
    const glove = c.on('leftLowerArm');
    glove.ball(0.075, 0.08, 0.045, '#a0602e', { at: [0.2, 0.485, 0.02], rot: [0, 0, 0.2] }, 13);
    for (let i = 0; i < 4; i++) glove.ball(0.02, 0.05, 0.024, '#a0602e', { at: [0.165 + i * 0.03, 0.42 + Math.abs(i - 1.5) * 0.008, 0.02], rot: [0, 0, (i - 1.5) * 0.16] }, 8);
    glove.ball(0.03, 0.03, 0.028, WHITE, { at: [0.198, 0.475, 0.058] }, 10);
  },

  // 高腰的澎澎長裙、短上衣、彩色條紋袖和長長的飄帶
  hanbok(c, main) {
    const top = '#fff0b8';
    const knot = '#e2406a';
    c.torso(top, 1.02).sleeves(top, { width: 0.056 }).legs(WHITE, WHITE, WHITE);
    const skirt: Profile = [[0.2, 0.03], [0.285, 0.055], [0.318, 0.15], [0.3, 0.31], [0.24, 0.48], [0.165, 0.62], [0.133, 0.735]];
    const hips = c.on('hips');
    lathe(hips, skirt, main);
    lathe(hips, [[0.292, 0.056], [0.312, 0.1]], GOLD);
    lace(hips, skirt, 0.135, '#ffe27a', 0.018);
    around(20, (a) => hips.box(0.012, 0.3, 0.012, main, { at: surface(skirt, 0.38, a, -0.022), rot: [-0.38 * Math.cos(a), 0, 0.38 * Math.sin(a)] }, 0.003));
    for (const [y, a] of [[0.2, 0.5], [0.24, -0.6], [0.2, 1.5], [0.24, 2.6], [0.2, -1.7], [0.24, -2.7]] as const) flower(hips, surface(skirt, y, a, 0.003), 0.036, '#fff6fa', [-0.1, a, 0]);
    const s = c.on('spine');
    lathe(s, [[0.137, 0.732], [0.136, 0.75]], knot);
    for (const [w, color, z] of [[0.03, WHITE, 0.1], [0.02, knot, 0.108]] as const) for (const side of [-1, 1]) s.box(w, 0.1, 0.012, color, { at: [side * 0.032, 0.765, Z + z], rot: [-0.3, 0, side * 0.5] }, 0.004);
    // 袖子：一圈一圈的彩色條紋，中間鼓起來
    for (const [side, sign] of SIDES) {
      const arm = c.on(`${side}LowerArm`);
      ['#ff7f9c', '#ffd45c', '#6fcf97', '#6aa9f0', WHITE].forEach((color, i) => {
        const y = 0.665 - i * 0.028;
        const r = [0.064, 0.078, 0.084, 0.078, 0.062][i]!;
        arm.tube(r, r, 0.028, color, { at: [sign * (0.15 + i * 0.006), y, 0], rot: [0, 0, sign * 0.2] }, 14);
      });
    }
    // 飄帶
    for (const [x, len, tilt] of [[0.012, 0.4, 0.05], [-0.022, 0.32, -0.04]] as const) hips.box(0.034, len, 0.01, knot, { at: [x, 0.76 - len, Z + 0.225], rot: [-0.3, 0, tilt] }, 0.003);
    hips.ball(0.016, 0.016, 0.008, '#6fcf97', { at: [-0.075, 0.66, Z + 0.158] }, 9);
    tassel(hips, [-0.075, 0.638, Z + 0.17], 0.07, '#4f9be8');
    s.ball(0.045, 0.028, 0.02, knot, { at: [0.045, 0.775, Z + 0.13], rot: [0, 0, 0.3] }, 10).ball(0.02, 0.022, 0.02, knot, { at: [0.006, 0.768, Z + 0.135] }, 8);
  },

  // 美人魚：窄窄的鱗片魚尾、散開的尾鰭、貝殼上衣
  mermaid(c, main) {
    const pale = '#c9f5ee';
    const shell = '#ff9ec4';
    c.torso(pale).sleeves(pale, { width: 0.046, flare: 1.8 }).legs(main, main, '#8feadd');
    const hips = c.on('hips');
    const tail: Profile = [[0.115, 0.06], [0.108, 0.16], [0.112, 0.28], [0.146, 0.42], [0.142, 0.52], [0.114, 0.63]];
    lathe(hips, tail, main);
    // 一排排鱗片
    for (let row = 0; row < 8; row++) {
      const y = 0.17 + row * 0.052;
      around(10, (a) => hips.ball(0.034, 0.03, 0.01, row % 2 ? '#7fe0d4' : '#2aa9a0', { at: surface(tail, y, a + (row % 2) * 0.314, 0.001), rot: [-0.1, a + (row % 2) * 0.314, 0] }, 8));
    }
    // 尾鰭往兩邊散開
    for (const side of [-1, 1]) {
      // 一根一根的鰭條，越外面越翹
      for (let i = 0; i < 5; i++) hips.ball(0.036, 0.135 - Math.abs(i - 2) * 0.012, 0.016, i % 2 ? '#8feadd' : main, { at: [side * (0.075 + i * 0.012), 0.055 + i * 0.022, Z + 0.1 - i * 0.004], rot: [0, 0, side * (-2.05 + i * 0.32)] }, 10);
      hips.ball(0.09, 0.05, 0.014, '#8feadd', { at: [side * 0.15, 0.53, Z - 0.02], rot: [0, 0, side * -0.7] }, 10);
    }
    const s = c.on('spine');
    // 兩片扇形貝殼
    for (const side of [-1, 1]) {
      for (let i = -2; i <= 2; i++) s.ball(0.014, 0.044, 0.014, i % 2 ? '#ffc6dc' : shell, { at: [side * 0.052 + Math.sin(i * 0.36) * 0.032, 0.742 + Math.cos(i * 0.36) * 0.022, Z + 0.115], rot: [-0.05, side * 0.35, i * -0.36] }, 8);
      s.ball(0.014, 0.012, 0.012, WHITE, { at: [side * 0.052, 0.715, Z + 0.124] }, 7);
    }
    around(16, (a) => hips.ball(0.013, 0.013, 0.013, WHITE, { at: [Math.sin(a) * 0.126, 0.618, Z + Math.cos(a) * 0.118] }, 7));
    around(12, (a) => s.ball(0.011, 0.011, 0.011, WHITE, { at: [Math.sin(a) * 0.074, 0.848, Z + Math.cos(a) * 0.074] }, 6));
  },

  // 大南瓜：一瓣一瓣的圓身體、笑臉、葉子領和條紋襪
  pumpkin(c, main) {
    const purple = '#6a4aa8';
    c.torso(purple).sleeves(purple, { width: 0.05, puff: 0.07, cuff: main }).legs(purple, WHITE, '#3a2b45');
    for (const [side, sign] of SIDES) for (const y of [0.1, 0.17, 0.24, 0.31]) c.on(`${side}LowerLeg`).tube(0.062, 0.059, 0.035, purple, { at: [sign * 0.046, y, -0.024] }, 12);
    const hips = c.on('hips');
    around(11, (a) => hips.ball(0.095, 0.185, 0.08, main, { at: [Math.sin(a) * 0.135, 0.515, Z + Math.cos(a) * 0.13], rot: [0, a, 0] }, 13));
    // 南瓜笑臉
    const ink = '#4a2a1c';
    for (const side of [-1, 1]) plate(hips, [[-0.034, 0], [0.034, 0], [0, 0.055]], 0.012, ink, [side * 0.07, 0.545, Z + 0.196], [-0.05, side * 0.3, 0]);
    plate(hips, [[-0.095, 0.03], [-0.06, 0], [-0.045, 0.018], [-0.02, -0.012], [0, 0.01], [0.02, -0.012], [0.045, 0.018], [0.06, 0], [0.095, 0.03], [0.05, 0.03], [0.03, 0.022], [0, 0.034], [-0.03, 0.022], [-0.05, 0.03]], 0.014, ink, [0, 0.46, Z + 0.202], [0.08, 0, 0]);
    const s = c.on('spine');
    around(8, (a) => s.ball(0.042, 0.014, 0.075, '#4fae5c', { at: [Math.sin(a) * 0.1, 0.72, Z + Math.cos(a) * 0.096], rot: [0.45, a, 0] }, 9));
    around(8, (a) => s.ball(0.03, 0.05, 0.012, '#6cc474', { at: surface(TORSO, 0.815, a, 0.014), rot: lean(a, -0.9) }, 8));
  },

  // 忍者：交叉領、腰帶、飄起來的長圍巾，背上一把刀
  ninja(c, main) {
    const red = '#e0394a';
    const cloth = '#c9cede';
    c.torso(main, 1.06).sleeves(main, { width: 0.055, lower: cloth }).legs(main, cloth, '#262b40', { wide: 1.2, sole: '#8b93ab' });
    lathe(c.on('hips'), [[0.16, 0.45], [0.148, 0.54], [0.122, 0.625]], main);
    for (const [side, sign] of SIDES) {
      for (let i = 0; i < 4; i++) {
        c.on(`${side}LowerLeg`).ring(0.056, 0.006, '#8b93ab', { at: [sign * 0.046, 0.12 + i * 0.045, -0.024], rot: [Math.PI / 2 + (i % 2 ? 0.25 : -0.25), 0, 0] });
        c.on(`${side}LowerArm`).ring(0.051, 0.005, '#8b93ab', { at: [sign * (0.166 - i * 0.005), 0.585 + i * 0.03, 0.003], rot: [Math.PI / 2 + (i % 2 ? 0.25 : -0.25), 0, sign * 0.2] });
      }
      c.on(`${side}LowerLeg`).ball(0.076, 0.05, 0.078, main, { at: [sign * 0.05, 0.315, -0.012] }, 12);
    }
    const s = c.on('spine');
    for (const side of [-1, 1]) s.box(0.03, 0.2, 0.014, side > 0 ? '#5a648c' : '#4b5478', { at: [side * 0.05, 0.655, Z + 0.124 + (side > 0 ? 0.007 : 0)], rot: [-0.12, 0, side * 0.42] }, 0.005);
    lathe(s, [[0.13, 0.585], [0.132, 0.65]], red);
    for (const [x, tilt] of [[0.1, 0.2], [0.13, 0.5]] as const) c.on('hips').box(0.034, 0.17, 0.012, red, { at: [x, 0.43, Z + 0.125 - x * 0.25], rot: [-0.15, 0.6, tilt] }, 0.004);
    // 圍巾：脖子一圈，後面兩條往旁邊飄
    s.ring(0.085, 0.034, red, { at: [0, 0.848, Z], rot: [Math.PI / 2, 0, 0] });
    for (const [lift, len] of [[0, 7], [-0.055, 5]] as const) {
      for (let i = 0; i < len; i++) s.box(0.07, 0.055 - i * 0.003, 0.014, i % 2 ? '#c92c40' : red, { at: [-0.07 - i * 0.058, 0.815 + lift + Math.sin(i * 0.9) * 0.02, Z - 0.13 - i * 0.012], rot: [0, 0.2, Math.cos(i * 0.9) * -0.3] }, 0.005);
    }
    // 背上的刀
    s.tube(0.017, 0.013, 0.42, '#262b40', { at: [-0.13, 0.53, Z - 0.15], rot: [0, 0, -0.62] }, 9);
    s.tube(0.036, 0.036, 0.012, GOLD, { at: [0.112, 0.868, Z - 0.15], rot: [0, 0, -0.62] }, 12).tube(0.015, 0.015, 0.1, red, { at: [0.118, 0.878, Z - 0.15], rot: [0, 0, -0.62] }, 8);
    star(s, [-0.05, 0.617, Z + 0.118], 0.026, '#dfe5f2');
  },

  // 花仙子：大片花瓣疊成的裙子、葉子上衣和花苞袖
  fairy(c, main) {
    const leaf = '#6cc46a';
    const pale = '#ecd6ff';
    c.torso(leaf).sleeves(SKIN, { width: 0.043 }).legs(SKIN, SKIN, leaf);
    const hips = c.on('hips');
    lathe(hips, [[0.14, 0.4], [0.135, 0.5], [0.112, 0.625]], pale);
    around(8, (a) => hips.ball(0.082, 0.15, 0.016, pale, { at: [Math.sin(a + 0.39) * 0.2, 0.435, Z + Math.cos(a + 0.39) * 0.185], rot: lean(a + 0.39, -0.62) }, 12));
    around(8, (a) => {
      hips.ball(0.08, 0.125, 0.018, main, { at: [Math.sin(a) * 0.195, 0.505, Z + Math.cos(a) * 0.18], rot: lean(a, -0.85) }, 12);
      hips.ball(0.013, 0.013, 0.013, '#e8fbff', { at: [Math.sin(a) * 0.245, 0.475, Z + Math.cos(a) * 0.228] }, 7);
    });
    const s = c.on('spine');
    around(7, (a) => s.ball(0.046, 0.105, 0.014, '#8ad97f', { at: surface(TORSO, 0.695, a, 0.006), rot: [0, a, 0] }, 10));
    around(9, (a) => s.ball(0.026, 0.018, 0.026, main, { at: [Math.sin(a) * 0.076, 0.845, Z + Math.cos(a) * 0.076] }, 8));
    flower(s, [0, 0.785, Z + 0.122], 0.036, '#fff6fa', [-0.2, 0, 0]);
    for (const [side, sign] of SIDES) {
      const arm = c.on(`${side}UpperArm`);
      // 倒掛的花苞
      for (let i = 0; i < 6; i++) arm.ball(0.034, 0.06, 0.012, i % 2 ? pale : main, { at: [sign * 0.13 + Math.sin(i * 1.047) * 0.054, 0.775, Math.cos(i * 1.047) * 0.054], rot: [-0.35 * Math.cos(i * 1.047), i * 1.047, sign * 0.3 + 0.35 * Math.sin(i * 1.047)] }, 9);
      c.on(`${side}LowerLeg`).tube(0.002, 0.03, 0.09, leaf, { at: [sign * 0.048, 0.04, 0.11], rot: [1.0, 0, 0] }, 8).ball(0.022, 0.022, 0.022, main, { at: [sign * 0.048, 0.092, 0.178] }, 8);
      for (let i = 0; i < 3; i++) c.on(`${side}LowerLeg`).ball(0.013, 0.05, 0.03, '#8ad97f', { at: [sign * 0.047 + (i - 1) * 0.045, 0.105, -0.01 + (i === 1 ? 0.045 : 0)], rot: [0, 0, (i - 1) * -0.35] }, 8);
    }
  },

  // 一節一節的羽絨外套、毛毛帽領、厚手套和雪靴
  puffer(c, main) {
    const fur = '#fff1dc';
    const jeans = '#5b6f9c';
    c.torso(main, 1.2).sleeves(main, { width: 0.056 }).legs(jeans, jeans, '#8a5a3c', { wide: 1.1, boot: 0.13, sole: '#5a3a28' });
    const s = c.on('spine');
    const hips = c.on('hips');
    for (const [y, r] of [[0.81, 0.09], [0.74, 0.118], [0.665, 0.125]] as const) s.ring(r, 0.05, main, { at: [0, y, Z], rot: [Math.PI / 2, 0, 0], scale: [1, DEEP, 1] });
    for (const [y, r] of [[0.59, 0.13], [0.515, 0.138], [0.445, 0.14]] as const) hips.ring(r, 0.05, main, { at: [0, y, Z], rot: [Math.PI / 2, 0, 0], scale: [1, DEEP, 1] });
    lathe(hips, [[0.135, 0.43], [0.14, 0.5], [0.13, 0.62]], main);
    for (const [side, sign] of SIDES) {
      for (let i = 0; i < 2; i++) c.on(`${side}UpperArm`).ball(0.074, 0.045, 0.074, main, { at: [sign * (0.118 + i * 0.022), 0.795 - i * 0.068, 0], rot: [0, 0, sign * 0.32] }, 13);
      const arm = c.on(`${side}LowerArm`);
      for (let i = 0; i < 2; i++) arm.ball(0.07, 0.043, 0.07, main, { at: [sign * (0.153 + i * 0.013), 0.665 - i * 0.065, 0], rot: [0, 0, sign * 0.2] }, 13);
      arm.ball(0.05, 0.026, 0.05, fur, { at: [sign * 0.174, 0.55, 0.004] }, 10);
      const leg = c.on(`${side}LowerLeg`);
      around(8, (a) => leg.ball(0.028, 0.026, 0.028, fur, { at: [sign * 0.047 + Math.sin(a) * 0.06, 0.185, -0.02 + Math.cos(a) * 0.06] }, 7));
      hips.box(0.012, 0.075, 0.014, WHITE, { at: [sign * 0.115, 0.485, Z + 0.135], rot: [0, sign * 0.75, sign * 0.25] }, 0.004);
    }
    hips.box(0.014, 0.2, 0.014, WHITE, { at: [0, 0.415, Z + 0.17] }, 0.004);
    s.box(0.014, 0.18, 0.014, WHITE, { at: [0, 0.625, Z + 0.158], rot: [-0.1, 0, 0] }, 0.004);
    around(15, (a) => s.ball(0.046, 0.04, 0.046, fur, { at: [Math.sin(a) * 0.115, 0.865, Z - 0.01 + Math.cos(a) * 0.105] }, 9));
    s.ball(0.12, 0.1, 0.06, main, { at: [0, 0.82, Z - 0.13], rot: [0.3, 0, 0] }, 14);
    bow(s, [0, 0.815, Z + 0.15], 0.028, INK);
  },
};
