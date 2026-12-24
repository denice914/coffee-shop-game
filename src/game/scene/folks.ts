// 各種年紀和體型的客人：衣服、頭上戴的，和隨身物品（拐杖、嬰兒車）。身材比例在 ../folks.ts。
// 座標和 locals-*.ts 一樣：衣服照 vivi 的身體；頭的原點在頭頂，眼睛 y -0.4、下巴 -0.57，臉寬大約 ±0.24。
import type { FolkId } from '../folks.ts';
import { DOME, FLAT, INK, O, strap, type Costume } from './locals-a.ts';
import { Shape } from './shape.ts';
import { GOLD, SIDES, SKIN, TORSO, WHITE, Z, around, bow, lathe, panel, plate, radiusAt, surface, wrap, type Profile } from './tailor.ts';

const SILVER = '#e9ebf2';

/** 圓框眼鏡 */
function glasses(s: Shape, color: string, r = 0.072): void {
  for (const side of [-1, 1]) s.ring(r, 0.009, color, { at: [side * 0.092, -0.405, 0.268], rot: [0, side * 0.24, 0] }).tube(0.006, 0.006, 0.2, color, { at: [side * 0.165, -0.392, 0.25], rot: [-Math.PI / 2, 0, side * -0.32] }, 5);
  s.box(0.04, 0.01, 0.01, color, { at: [0, -0.4, 0.284] }, 0);
}

export const FOLK_COSTUMES: Record<FolkId, Costume> = {
  // 格子毛線背心、領結、鴨舌帽、白鬍子和白眉毛
  grandpa: {
    body(c) {
      const knit = '#7a8f4a';
      c.torso(knit, 1.12).sleeves('#fff4e0', { width: 0.054, cuff: '#e8d6b4' }).legs('#8a6b52', '#8a6b52', '#5a3a28', { wide: 1.12 });
      lathe(c.on('hips'), [[0.152, 0.5], [0.146, 0.62]], '#6a7d3e');
      const s = c.on('spine');
      plate(s, [[-0.05, 0.16], [0, 0], [0.05, 0.16]], 0.01, '#fff4e0', [0, 0.69, Z + 0.118], [-0.14, 0, 0]);
      bow(s, [0, 0.838, Z + 0.112], 0.036, '#c0392f');
      const wide = TORSO.map(([r, y]): [number, number] => [r * 1.12, y]);
      for (const y of [0.62, 0.67, 0.72]) around(12, (a, i) => s.box(0.024, 0.024, 0.006, i % 2 ? '#e8c65a' : '#c0563a', { at: surface(wide, y, a, 0.002), rot: [0, a, Math.PI / 4] }, 0));
      // 懷錶鏈
      s.ring(0.045, 0.005, GOLD, { at: [0.07, 0.63, Z + 0.13], rot: [0, 0.4, Math.PI] }, Math.PI);
    },
    head(s) {
      const tweed = '#8a6f56';
      const cap = lathe(new Shape(), [[0.274, -0.1], [0.292, -0.045], [0.27, 0.03], [0.17, 0.085], [0.001, 0.1]], tweed, 1.06, O);
      cap.ball(0.2, 0.03, 0.15, '#73593f', { at: [0, -0.085, 0.24], rot: [0.16, 0, 0] }, 16).ball(0.026, 0.014, 0.026, '#73593f', { at: [0, 0.102, 0] }, 8);
      for (let i = -2; i <= 2; i++) cap.box(0.008, 0.006, 0.42, '#a88d70', { at: [i * 0.09, 0.075 - Math.abs(i) * 0.03, 0], rot: [0, 0, i * -0.2] }, 0);
      s.put(cap);
      glasses(s, '#7a5a3a');
      for (const side of [-1, 1]) {
        s.ball(0.056, 0.02, 0.02, WHITE, { at: [side * 0.096, -0.312, 0.266], rot: [0, side * 0.3, side * -0.18] }, 9);
        s.ball(0.07, 0.03, 0.03, WHITE, { at: [side * 0.056, -0.512, 0.264], rot: [0, side * 0.3, side * -0.3] }, 10);
      }
      s.ball(0.05, 0.062, 0.036, WHITE, { at: [0, -0.592, 0.226] }, 10);
    },
  },

  // 盤起來的髮髻、花圍裙長裙、披肩和裝滿毛線球的籃子
  grandma: {
    body(c) {
      const dress = '#9a6bb0';
      c.torso(dress, 1.14).sleeves(dress, { width: 0.056, cuff: WHITE }).legs('#f4dfd0', WHITE, '#6e4a7c');
      const skirt = c.skirt(dress, 0.24, 0.16, 0.7);
      panel(c.on('hips'), skirt, 0.75, 0.2, 0.6, '#fff4e6');
      for (const [a, y] of [[-0.4, 0.28], [0.1, 0.34], [0.45, 0.25], [-0.15, 0.45], [0.3, 0.48]] as const) c.on('hips').ball(0.018, 0.018, 0.008, '#ff8fb0', { at: surface(skirt, y, a, 0.012), rot: [0, a, 0] }, 7);
      const s = c.on('spine');
      // 三角披肩，前面用別針扣住
      const shawl: Profile = [[0.205, 0.685], [0.185, 0.76], [0.125, 0.835], [0.07, 0.875]];
      lathe(s, shawl, '#f2a65a');
      around(20, (a) => s.tube(0.006, 0.004, 0.04, '#ffd9a0', { at: [Math.sin(a) * 0.205, 0.65, Z + Math.cos(a) * 0.19] }, 5));
      s.ball(0.022, 0.022, 0.014, '#e8455f', { at: surface(shawl, 0.79, 0, 0.012) }, 10);
      const arm = c.on('leftLowerArm');
      const basket = new Shape().tube(0.09, 0.066, 0.085, '#c98a4a', {}, 14).ring(0.09, 0.011, '#a86c32', { at: [0, 0.085, 0], rot: FLAT }).ring(0.082, 0.008, '#a86c32', { at: [0, 0.09, 0] }, Math.PI);
      for (const [x, z, color] of [[-0.035, 0.02, '#ff7f9f'], [0.036, 0.024, '#6cc3e0'], [0.002, -0.036, '#ffd45e']] as const) basket.ball(0.04, 0.04, 0.04, color, { at: [x, 0.092, z] }, 10);
      for (const tilt of [-0.45, 0.4]) basket.tube(0.004, 0.004, 0.13, '#f5e3c0', { at: [tilt * -0.05, 0.09, 0.01], rot: [0.2, 0, tilt] }, 5);
      arm.put(basket, { at: [0.205, 0.44, 0.03] });
    },
    head(s) {
      // 蓬蓬的銀髮和頭頂的髮髻
      lathe(s, [[0.292, -0.2], [0.302, -0.1], [0.262, 0.03], [0.15, 0.105], [0.001, 0.125]], SILVER, 1, [0, 0, -0.03]);
      around(13, (a, i) => Math.cos(a) < 0.62 && s.ball(0.075, 0.085, 0.07, i % 2 ? SILVER : '#dde0ea', { at: [Math.sin(a) * 0.27, -0.26 - (i % 2) * 0.05, Math.cos(a) * 0.27 - 0.03] }, 9));
      for (const x of [-0.17, -0.09, 0, 0.09, 0.17]) s.ball(0.062, 0.048, 0.05, SILVER, { at: [x, -0.15 - Math.abs(x) * 0.35, 0.25 - Math.abs(x) * 0.35] }, 9);
      s.ball(0.115, 0.1, 0.115, '#dde0ea', { at: [0, 0.19, -0.05] }, 14).ring(0.088, 0.02, SILVER, { at: [0, 0.13, -0.05], rot: FLAT });
      s.tube(0.007, 0.007, 0.34, '#c9553d', { at: [-0.17, 0.12, -0.05], rot: [0, 0, -1.15] }, 6).ball(0.026, 0.026, 0.026, '#ffcf5a', { at: [0.155, 0.262, -0.05] }, 9);
      glasses(s, '#c98a3a', 0.066);
      for (const side of [-1, 1]) s.ball(0.02, 0.024, 0.02, '#ffe9ef', { at: [side * 0.262, -0.49, 0.03] }, 8);
    },
  },

  // 背心球衣、長短褲、護膝和高筒球鞋，頭上綁髮帶
  lanky: {
    body(c) {
      const jersey = '#f2662b';
      c.torso(jersey, 1.06).sleeves(SKIN, { width: 0.042 }).legs('#2f3f7a', SKIN, WHITE, { wide: 1.02, boot: 0.09, sole: '#e23b45' });
      lathe(c.on('hips'), [[0.16, 0.33], [0.148, 0.46], [0.122, 0.62]], '#2f3f7a');
      const s = c.on('spine');
      const wide = TORSO.map(([r, y]): [number, number] => [r * 1.06, y]);
      for (const side of [-1, 1]) for (let i = 0; i < 5; i++) s.box(0.014, 0.05, 0.008, WHITE, { at: surface(wide, 0.56 + i * 0.05, side * 1.45, 0.002), rot: [0, side * 1.45, 0] }, 0);
      // 胸前的背號 7
      s.box(0.075, 0.018, 0.01, WHITE, { at: [0, 0.775, Z + 0.122], rot: [-0.08, 0, 0] }, 0).box(0.02, 0.09, 0.01, WHITE, { at: [0.004, 0.688, Z + 0.122], rot: [-0.08, 0, -0.35] }, 0);
      for (const [side, sign] of SIDES) {
        c.on(`${side}LowerLeg`).ball(0.062, 0.05, 0.062, '#2f3f7a', { at: [sign * 0.048, 0.32, -0.008] }, 10);
        c.on(`${side}LowerArm`).tube(0.05, 0.05, 0.04, jersey, { at: [sign * 0.176, 0.555, 0.005], rot: [0, 0, sign * 0.2] }, 12);
      }
      // 夾在左手的籃球
      const ball = new Shape().ball(0.115, 0.115, 0.115, '#e8813a', {}, 18).ring(0.116, 0.005, INK, {}).ring(0.116, 0.005, INK, { rot: FLAT }).ring(0.116, 0.005, INK, { rot: [0, Math.PI / 2, 0] });
      c.on('leftLowerArm').put(ball, { at: [0.27, 0.56, 0.02], rot: [0.4, 0.3, 0.2] });
    },
    head(s) {
      s.tube(0.312, 0.318, 0.06, '#e23b45', { at: [0, -0.235, -0.012], rot: [0.12, 0, 0] }, 24).tube(0.315, 0.32, 0.016, WHITE, { at: [0, -0.213, -0.011], rot: [0.12, 0, 0] }, 24);
    },
  },

  // 大肚子、吊帶褲、小圓帽和翹鬍子
  uncle: {
    body(c) {
      const shirt = '#ffe08a';
      const pants = '#3f6f8f';
      c.torso(shirt, 1.12).sleeves(shirt, { width: 0.05, cuff: '#f2c65a' }).legs(pants, pants, '#5a3a28', { wide: 1.05 });
      const hips = c.on('hips');
      const belly: Profile = [[0.12, 0.44], [0.176, 0.5], [0.196, 0.58], [0.18, 0.67], [0.14, 0.75]];
      lathe(c.on('spine'), belly, shirt, 1.06, [0, 0, Z + 0.028]);
      lathe(hips, [[0.11, 0.42], [0.18, 0.485], [0.202, 0.56], [0.2, 0.6]], pants, 1.06, [0, 0, Z + 0.026]);
      const s = c.on('spine');
      for (const side of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          const y = 0.6 + i * 0.046;
          const r = (y < 0.75 ? radiusAt(belly, y) : 0.13) + 0.008;
          s.box(0.026, 0.054, 0.012, '#c0392f', { at: [side * 0.082, y - 0.01, Z + 0.028 + Math.sqrt(Math.max(0, r * r - 0.0067)) * 1.06], rot: [y < 0.68 ? 0 : -0.5, side * 0.4, 0] }, 0);
        }
        hips.ball(0.016, 0.016, 0.01, GOLD, { at: [side * 0.082, 0.585, Z + 0.225] }, 8);
      }
      bow(s, [0, 0.832, Z + 0.118], 0.044, '#c0392f');
    },
    head(s) {
      const felt = '#5a4038';
      const hat = lathe(new Shape(), [[0.33, -0.075], [0.345, -0.05], [0.33, -0.036], [0.225, -0.036], [0.222, 0.06], [0.16, 0.145], [0.001, 0.17]], felt, 1, O);
      hat.ring(0.226, 0.017, '#c0392f', { at: [0, -0.012, 0], rot: FLAT });
      s.put(hat, { at: [0, 0.01, 0.01], rot: [-0.08, 0, -0.1] });
      // 兩邊翹起來的鬍子
      for (const side of [-1, 1]) {
        s.ball(0.062, 0.03, 0.03, '#6a4430', { at: [side * 0.05, -0.51, 0.27], rot: [0, side * 0.3, side * -0.1] }, 10);
        s.ball(0.034, 0.02, 0.02, '#6a4430', { at: [side * 0.112, -0.492, 0.25], rot: [0, side * 0.4, side * 0.6] }, 8).ball(0.016, 0.016, 0.016, '#6a4430', { at: [side * 0.132, -0.466, 0.24] }, 8);
      }
    },
  },

  // 條紋上衣、寬褲裙，頭上綁大圓點頭巾
  mom: {
    body(c) {
      const top = '#fff8ee';
      c.torso(top, 1.08).sleeves(top, { width: 0.052, lower: SKIN }).legs('#4f9a94', SKIN, '#e8a13c');
      const hem = c.skirt('#4f9a94', 0.215, 0.24, 0.35);
      around(9, (a) => c.on('hips').box(0.008, 0.3, 0.008, '#3f827c', { at: surface(hem, 0.27, a, -0.012), rot: [-0.24 * Math.cos(a), a, 0] }, 0));
      const s = c.on('spine');
      const wide = TORSO.map(([r, y]): [number, number] => [r * 1.09, y]);
      for (const y of [0.62, 0.665, 0.71, 0.755, 0.8]) lathe(s, [[radiusAt(wide, y), y], [radiusAt(wide, y + 0.018), y + 0.018]], '#e8566d');
      c.belt('#e8a13c', GOLD, 0.595, 1.14);
      // 斜背的媽媽包，露出奶瓶
      strap(s, '#b9764a', -0.7);
      const bag = new Shape().box(0.18, 0.13, 0.08, '#e2a06a', {}, 0.03).box(0.19, 0.05, 0.088, '#b9764a', { at: [0, 0.085, 0] }, 0.02).tube(0.024, 0.024, 0.07, WHITE, { at: [0.045, 0.12, 0] }, 10).ball(0.016, 0.022, 0.016, '#ffb3a0', { at: [0.045, 0.2, 0] }, 8);
      c.on('hips').put(bag, { at: [-0.225, 0.4, Z], rot: [0, -1.3, 0] });
    },
    head(s) {
      lathe(s, [[0.292, -0.19], [0.3, -0.12], [0.255, -0.02], [0.262, -0.022]], '#e8566d', 1, [0, 0, -0.01]);
      around(14, (a, i) => s.ball(0.018, 0.018, 0.008, WHITE, { at: [Math.sin(a) * 0.297, -0.13 + (i % 2) * 0.05, Math.cos(a) * 0.297 - 0.01], rot: [0, a, 0] }, 7));
      for (const side of [-1, 1]) s.ball(0.1, 0.062, 0.034, '#e8566d', { at: [side * 0.085, 0.045, 0.2], rot: [0.2, side * 0.2, side * 0.62] }, 11);
      s.ball(0.036, 0.034, 0.034, '#c8435a', { at: [0, 0.0, 0.225] }, 9);
    },
  },

  // 小黃帽、紅書包、短褲長襪和吊在書包旁的直笛袋
  pupil: {
    body(c) {
      const shorts = '#3a4a78';
      c.torso(WHITE, 1.08).sleeves(WHITE, { width: 0.052, lower: SKIN }).legs(shorts, WHITE, '#d9483b', { wide: 1.12 });
      lathe(c.on('hips'), [[0.165, 0.4], [0.15, 0.5], [0.128, 0.62]], shorts);
      const s = c.on('spine');
      s.box(0.05, 0.15, 0.012, '#d9483b', { at: [0, 0.665, Z + 0.126], rot: [-0.08, 0, 0] }, 0.004).ball(0.03, 0.026, 0.02, '#d9483b', { at: [0, 0.825, Z + 0.118] }, 8);
      const pack = new Shape().box(0.29, 0.3, 0.15, '#e23b45', {}, 0.05).box(0.3, 0.2, 0.03, '#c42c38', { at: [0, 0.11, -0.07] }, 0.03).box(0.05, 0.04, 0.02, GOLD, { at: [0, 0.095, -0.088] }, 0.006);
      pack.tube(0.022, 0.022, 0.26, '#5aa9d6', { at: [0.17, 0.06, 0], rot: [0, 0, 0.06] }, 9).ball(0.03, 0.034, 0.02, '#fff0b0', { at: [-0.17, 0.05, -0.02] }, 8).ball(0.012, 0.012, 0.01, INK, { at: [-0.186, 0.058, -0.03] }, 6);
      s.put(pack, { at: [0, 0.57, -0.19] });
      for (const side of [-1, 1]) s.ring(0.115, 0.013, '#c42c38', { at: [side * 0.082, 0.73, Z - 0.005], rot: [0, Math.PI / 2, 0], scale: [1.1, 1.05, 1] });
      // 胸前的名牌
      s.box(0.055, 0.034, 0.008, '#ffe58a', { at: [0.07, 0.76, Z + 0.112], rot: [-0.08, 0.5, 0] }, 0.004);
    },
    head(s) {
      const yellow = '#ffd23f';
      lathe(s, DOME, yellow, 1, [0, 0, -0.012]);
      lathe(s, [[0.276, -0.12], [0.385, -0.175], [0.38, -0.162], [0.27, -0.09]], yellow, 1, [0, 0, -0.012]);
      s.ring(0.28, 0.012, '#3a4a78', { at: [0, -0.1, -0.012], rot: FLAT }).ball(0.022, 0.014, 0.022, yellow, { at: [0, 0.148, -0.012] }, 8);
      for (const side of [-1, 1]) s.tube(0.005, 0.005, 0.4, '#3a4a78', { at: [side * 0.262, -0.55, 0.03], rot: [0, 0, side * -0.02] }, 5);
    },
  },

  // 倒三角的上身、粗手臂、緊身背心、哨子和護腕
  coach: {
    body(c) {
      const top = '#2b2f3a';
      c.torso(top, 1.0).sleeves(SKIN, { width: 0.056 }).legs('#5b6270', '#5b6270', '#3fd0b0', { wide: 1.08, sole: WHITE });
      lathe(c.on('spine'), [[0.112, 0.57], [0.122, 0.63], [0.168, 0.72], [0.186, 0.785], [0.16, 0.835], [0.07, 0.868]], top);
      lathe(c.on('hips'), [[0.142, 0.48], [0.13, 0.62]], '#5b6270');
      const s = c.on('spine');
      // 胸肌和背心的大領口
      for (const side of [-1, 1]) s.ball(0.082, 0.062, 0.05, top, { at: [side * 0.072, 0.745, Z + 0.135] }, 12);
      plate(s, [[-0.06, 0.12], [-0.04, 0.03], [0, 0], [0.04, 0.03], [0.06, 0.12]], 0.012, SKIN, [0, 0.76, Z + 0.166], [-0.42, 0, 0]);
      s.ring(0.085, 0.006, '#ff5c5c', { at: [0, 0.8, Z + 0.085], rot: [-0.95, 0, 0], scale: [1, 1.15, 1] }).ball(0.026, 0.02, 0.02, '#ffd23f', { at: [0, 0.725, Z + 0.196] }, 10).box(0.03, 0.014, 0.016, '#ffd23f', { at: [0.03, 0.725, Z + 0.196] }, 0.004);
      s.box(0.012, 0.13, 0.008, '#3fd0b0', { at: [-0.118, 0.6, Z + 0.062], rot: [0.25, -0.9, 0.3] }, 0).box(0.012, 0.13, 0.008, '#3fd0b0', { at: [0.118, 0.6, Z + 0.062], rot: [0.25, 0.9, -0.3] }, 0);
      for (const [side, sign] of SIDES) {
        const upper = c.on(`${side}UpperArm`);
        upper.ball(0.08, 0.074, 0.076, SKIN, { at: [sign * 0.132, 0.8, 0] }, 14).ball(0.07, 0.078, 0.07, SKIN, { at: [sign * 0.168, 0.735, 0.012], rot: [0, 0, sign * 0.3] }, 13);
        c.on(`${side}LowerArm`).ball(0.06, 0.07, 0.06, SKIN, { at: [sign * 0.16, 0.64, 0.005] }, 12).tube(0.058, 0.058, 0.045, '#ff5c5c', { at: [sign * 0.176, 0.552, 0.005], rot: [0, 0, sign * 0.2] }, 12);
      }
    },
    head(s) {
      // 往後戴的棒球帽和耳機
      lathe(s, DOME.map(([r, y]) => [r * 1.13, y + 0.055]), '#3fd0b0', 1, [0, 0, -0.012]);
      s.ball(0.17, 0.02, 0.13, '#2fae92', { at: [0, -0.11, -0.31], rot: [-0.14, 0, 0] }, 14).ball(0.02, 0.012, 0.02, '#2fae92', { at: [0, 0.202, -0.012] }, 8).box(0.13, 0.05, 0.012, WHITE, { at: [0, -0.03, 0.3], rot: [-0.1, 0, 0] }, 0.01);
      s.ring(0.3, 0.018, '#2b2f3a', { at: [0, -0.33, -0.02] }, Math.PI);
      for (const side of [-1, 1]) s.tube(0.07, 0.07, 0.05, '#ff5c5c', { at: [side * 0.27 + (side > 0 ? 0 : -0.05), -0.36, -0.02], rot: [0, 0, -Math.PI / 2] }, 14);
    },
  },

  // 襯衫捲袖子，胸前的揹巾裡有一個寶寶
  dad: {
    body(c) {
      const shirt = '#8ec5e8';
      c.torso(shirt, 1.1).sleeves(shirt, { width: 0.055, lower: SKIN }).legs('#c9a26a', '#c9a26a', '#7a4526', { wide: 1.08 });
      wrap(c.on('hips'), [[0.158, 0.49], [0.146, 0.62]], 0.25, shirt);
      for (const [side, sign] of SIDES) c.on(`${side}LowerArm`).tube(0.062, 0.062, 0.03, '#6faed6', { at: [sign * 0.148, 0.665, 0.004], rot: [0, 0, sign * 0.25] }, 12);
      const s = c.on('spine');
      for (const side of [-1, 1]) s.ring(0.128, 0.018, '#5a6b8c', { at: [side * 0.07, 0.725, Z + 0.012], rot: [0, Math.PI / 2, 0], scale: [1.12, 1.05, 1] });
      // 揹巾和寶寶：臉朝外，手腳垂在兩邊
      const baby = new Shape().ball(0.105, 0.12, 0.085, '#5a6b8c', { at: [0, 0.0, 0] }, 14).ball(0.092, 0.088, 0.086, SKIN, { at: [0, 0.165, 0.03] }, 16);
      baby.ball(0.096, 0.075, 0.09, '#ffe08a', { at: [0, 0.2, 0.012] }, 14).ball(0.024, 0.024, 0.024, WHITE, { at: [0, 0.28, 0.01] }, 8);
      for (const side of [-1, 1]) {
        baby.ball(0.034, 0.034, 0.024, '#ffe08a', { at: [side * 0.078, 0.255, 0.012] }, 9).ball(0.0105, 0.014, 0.007, INK, { at: [side * 0.034, 0.165, 0.113] }, 7).ball(0.017, 0.01, 0.006, '#ff9fae', { at: [side * 0.055, 0.14, 0.1] }, 7);
        baby.ball(0.03, 0.05, 0.03, '#ffe08a', { at: [side * 0.1, 0.035, 0.05], rot: [0.5, 0, side * 0.7] }, 8).ball(0.018, 0.018, 0.018, SKIN, { at: [side * 0.128, -0.002, 0.075] }, 7);
        baby.ball(0.032, 0.05, 0.034, '#ffe08a', { at: [side * 0.085, -0.115, 0.05], rot: [0.4, 0, side * 0.3] }, 8).ball(0.026, 0.022, 0.034, WHITE, { at: [side * 0.092, -0.16, 0.072] }, 7);
      }
      s.put(baby, { at: [0, 0.665, Z + 0.2], scale: [1.24, 1.16, 1.24] });
    },
    head(s) {
      for (const side of [-1, 1]) s.box(0.12, 0.012, 0.014, INK, { at: [side * 0.094, -0.352, 0.27], rot: [0, side * 0.24, 0] }, 0).box(0.12, 0.012, 0.014, INK, { at: [side * 0.094, -0.462, 0.268], rot: [0, side * 0.24, 0] }, 0).box(0.012, 0.115, 0.014, INK, { at: [side * 0.15, -0.46, 0.256], rot: [0, side * 0.24, 0] }, 0).box(0.012, 0.115, 0.014, INK, { at: [side * 0.036, -0.46, 0.284], rot: [0, side * 0.24, 0] }, 0);
      s.box(0.05, 0.012, 0.012, INK, { at: [0, -0.4, 0.286] }, 0);
    },
  },
};

// ---------- 隨身物品 ----------

/** 握在右手的拐杖：原點在握把，往下垂到地上 */
export function cane(): Shape {
  return new Shape().tube(0.014, 0.011, 0.5, '#8a5430', { at: [0, -0.5, 0] }, 9).ring(0.045, 0.015, '#8a5430', { at: [0, 0, 0.045], rot: [0, Math.PI / 2, 0] }, Math.PI).tube(0.018, 0.018, 0.03, INK, { at: [0, -0.52, 0] }, 9).tube(0.018, 0.018, 0.025, GOLD, { at: [0, -0.05, 0] }, 9);
}

/** 寶寶：圓圓的頭、一撮毛和奶嘴 */
export function baby(): Shape {
  const s = new Shape().ball(0.13, 0.14, 0.11, '#fff2b8', { at: [0, 0.12, 0] }, 14).ball(0.13, 0.125, 0.12, SKIN, { at: [0, 0.33, 0.01] }, 18);
  s.ball(0.02, 0.045, 0.02, '#8a5436', { at: [0.01, 0.468, 0], rot: [0.2, 0, -0.4] }, 7).ball(0.016, 0.035, 0.016, '#8a5436', { at: [-0.018, 0.46, 0], rot: [0.2, 0, 0.4] }, 7);
  for (const side of [-1, 1]) {
    s.ball(0.015, 0.021, 0.01, INK, { at: [side * 0.047, 0.335, 0.124] }, 8).ball(0.026, 0.015, 0.008, '#ff9fae', { at: [side * 0.08, 0.3, 0.108], rot: [0, side * 0.5, 0] }, 8);
    s.ball(0.04, 0.066, 0.04, '#fff2b8', { at: [side * 0.13, 0.17, 0.05], rot: [0.6, 0, side * 0.6] }, 9).ball(0.026, 0.026, 0.026, SKIN, { at: [side * 0.165, 0.13, 0.092] }, 8);
  }
  return s.ball(0.03, 0.024, 0.014, '#6cc3e0', { at: [0, 0.285, 0.132] }, 9).ring(0.017, 0.005, WHITE, { at: [0, 0.278, 0.15] });
}

/** 推著走的嬰兒車：寶寶坐在圓圓的籃子裡，上面有遮陽篷；原點在地上、正面朝 +z */
export function stroller(): Shape {
  const s = new Shape();
  const cream = '#fff4e0';
  const teal = '#5cc0b4';
  s.ball(0.23, 0.17, 0.3, teal, { at: [0, 0.42, 0.02] }, 18).ball(0.205, 0.06, 0.27, cream, { at: [0, 0.53, 0.02] }, 18);
  // 遮陽篷：後面半圈的扇形
  for (let i = 0; i < 5; i++) s.ring(0.225, 0.022, i % 2 ? cream : '#ff8a7a', { at: [0, 0.55, -0.1], rot: [-0.15 - i * 0.3, 0, 0] }, Math.PI);
  s.ball(0.222, 0.225, 0.13, '#ff8a7a', { at: [0, 0.55, -0.2] }, 16);
  for (const side of [-1, 1]) {
    s.tube(0.013, 0.013, 0.62, '#8a93a3', { at: [side * 0.19, 0.1, 0.25], rot: [-0.72, 0, 0] }, 7).tube(0.013, 0.013, 0.62, '#8a93a3', { at: [side * 0.19, 0.1, -0.2], rot: [0.62, 0, 0] }, 7);
    s.tube(0.013, 0.013, 0.42, '#8a93a3', { at: [side * 0.19, 0.5, -0.16], rot: [-0.75, 0, 0] }, 7);
    for (const z of [0.25, -0.22]) s.ring(0.085, 0.022, INK, { at: [side * 0.2, 0.105, z], rot: [0, Math.PI / 2, 0] }).tube(0.03, 0.03, 0.03, '#ffd45e', { at: [side * 0.2 - 0.015, 0.105, z], rot: [0, 0, -Math.PI / 2] }, 9);
  }
  s.tube(0.018, 0.018, 0.42, INK, { at: [-0.21, 0.8, -0.45], rot: [0, 0, -Math.PI / 2] }, 9);
  s.put(baby(), { at: [0, 0.4, 0.0], rot: [-0.12, 0, 0], scale: [0.86, 0.86, 0.86] });
  // 前面垂下來的小星星吊飾
  return s.ball(0.03, 0.03, 0.03, '#ffd45e', { at: [0, 0.6, 0.29] }, 8);
}

/** 坐下來以後，寶寶坐在對面椅子上的兒童座椅裡；原點在椅面 */
export function babySeat(): Shape {
  const s = new Shape().box(0.34, 0.07, 0.3, '#5cc0b4', {}, 0.03).box(0.34, 0.3, 0.06, '#5cc0b4', { at: [0, 0.05, -0.14] }, 0.03).box(0.36, 0.035, 0.12, '#fff4e0', { at: [0, 0.19, 0.18] }, 0.015);
  for (const side of [-1, 1]) s.box(0.045, 0.16, 0.28, '#48a89c', { at: [side * 0.165, 0.05, 0.02] }, 0.02);
  return s.put(baby(), { at: [0, 0.05, 0.02] }).ball(0.034, 0.03, 0.034, '#ff8a7a', { at: [0.1, 0.25, 0.19] }, 8);
}
