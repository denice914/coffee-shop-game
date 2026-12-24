// 現場演奏的八位樂手：衣服、頭上戴的、手上的樂器，還有店外的小舞台。
// 抱在身上的樂器跟著身體動；豎琴、手碟、木琴太大，立在舞台上。
import type { PerformerId } from '../shows.ts';
import { DOME, FLAT, INK, O, hood, strap, type Costume } from './locals-a.ts';
import { Shape, type Vec } from './shape.ts';
import { GOLD, SIDES, SKIN, WHITE, Z, around, bow, flower, lathe, plate, star, wrap } from './tailor.ts';

const HALF = Math.PI / 2;
const WOOD = '#c98a4a';
const DARK = '#7a4a2a';

export const PERFORMER_COSTUMES: Record<PerformerId, Costume> = {
  // 菱形的羊毛斗篷、破洞靴褲、毛線帽，斜抱木吉他
  guitar: {
    body(c) {
      c.torso('#fff3df').sleeves('#fff3df', { width: 0.05 }).legs('#4a6a9a', '#4a6a9a', '#8a5632', { boot: 0.16, sole: INK });
      const s = c.on('spine');
      const tent: [number, number][] = [[0.3, 0.5], [0.24, 0.62], [0.17, 0.76], [0.09, 0.86]];
      lathe(s, tent, '#c8503a', 0.8);
      for (const [y, r, color] of [[0.545, 0.284, '#ffd23f'], [0.62, 0.242, '#2f9c95'], [0.7, 0.204, WHITE]] as const) lathe(s, [[r, y], [r - 0.012, y + 0.028]], color, 0.8);
      around(20, (a) => s.box(0.01, 0.05, 0.006, '#ffd23f', { at: [Math.sin(a) * 0.295, 0.455, Z + Math.cos(a) * 0.236], rot: [0, a, 0] }, 0));
      s.ring(0.085, 0.026, '#e8a04c', { at: [0, 0.85, Z], rot: FLAT });
      const guitar = new Shape().ball(0.105, 0.1, 0.036, WOOD, {}, 18).ball(0.078, 0.076, 0.036, WOOD, { at: [0, 0.125, 0] }, 16).tube(0.034, 0.034, 0.008, INK, { at: [0, 0.035, 0.032], rot: FLAT }, 16).ring(0.036, 0.006, '#ffe2ac', { at: [0, 0.035, 0.037] });
      guitar.box(0.062, 0.016, 0.016, DARK, { at: [0, -0.052, 0.032] }, 0.004).box(0.03, 0.3, 0.02, DARK, { at: [0, 0.17, 0.012] }, 0.004).box(0.05, 0.075, 0.018, WOOD, { at: [0, 0.465, 0.008], rot: [-0.15, 0, 0] }, 0.006);
      for (let i = 0; i < 6; i++) guitar.box(0.03, 0.004, 0.004, GOLD, { at: [0, 0.2 + i * 0.044, 0.024] }, 0);
      for (const x of [-0.009, 0, 0.009]) guitar.box(0.0022, 0.5, 0.002, WHITE, { at: [x, -0.045, 0.036] }, 0);
      for (const side of SIDES) for (const y of [0.48, 0.515]) guitar.ball(0.01, 0.008, 0.01, WHITE, { at: [side[1] * 0.034, y, 0.004] }, 6);
      s.put(guitar, { at: [-0.075, 0.6, Z + 0.255], rot: [-0.08, 0, -1.15] });
      strap(s, DARK, 0.75, 0.009);
    },
    head(s) {
      // 垂垂的毛線帽，頂上一顆毛球
      lathe(s, DOME, '#2f9c95', 1, [0, 0.01, -0.01]);
      s.ring(0.272, 0.036, '#ffd23f', { at: [0, -0.115, -0.01], rot: FLAT });
      around(16, (a) => s.box(0.012, 0.07, 0.02, '#e8b52e', { at: [Math.sin(a) * 0.296, -0.15, Math.cos(a) * 0.296 - 0.01], rot: [0, a, 0] }, 0.004));
      s.ball(0.15, 0.11, 0.13, '#2f9c95', { at: [0.08, 0.12, -0.09], rot: [0, 0, -0.5] }, 14).ball(0.065, 0.065, 0.065, WHITE, { at: [0.2, 0.13, -0.12] }, 11);
    },
  },

  // 天鵝長禮服：羽毛領、魚尾裙襬，小提琴架在肩上
  violin: {
    body(c) {
      const silk = '#f4f7ff';
      c.torso(silk, 0.98).sleeves(SKIN, { width: 0.04 }).legs(silk, SKIN, '#c8d6ff', {});
      const hips = c.on('hips');
      lathe(hips, [[0.25, 0.03], [0.2, 0.1], [0.118, 0.24], [0.13, 0.42], [0.132, 0.53], [0.108, 0.63]], silk);
      around(14, (a, i) => hips.ball(0.045, 0.012, 0.075, i % 2 ? '#dfe8ff' : WHITE, { at: [Math.sin(a) * 0.235, 0.045, Z + Math.cos(a) * 0.22], rot: [0.5, a, 0] }, 8));
      const s = c.on('spine');
      around(16, (a, i) => s.ball(0.03, 0.062, 0.014, i % 2 ? WHITE : '#e4ecff', { at: [Math.sin(a) * 0.125, 0.845, Z + Math.cos(a) * 0.115], rot: [Math.cos(a) * 0.7, a, -Math.sin(a) * 0.7] }, 8));
      s.ball(0.02, 0.026, 0.012, '#7fc8ff', { at: [0, 0.79, Z + 0.112] }, 9);
      lathe(s, [[0.112, 0.6], [0.112, 0.625]], '#9fb8ff');
      const violin = new Shape().ball(0.052, 0.056, 0.022, '#b5562a', {}, 14).ball(0.044, 0.046, 0.022, '#b5562a', { at: [0, 0.075, 0] }, 14).box(0.016, 0.16, 0.012, INK, { at: [0, 0.07, 0.016] }, 0.003).ball(0.013, 0.013, 0.013, '#8a3f1c', { at: [0, 0.236, 0.016] }, 8).box(0.03, 0.008, 0.012, '#ffe2ac', { at: [0, 0.018, 0.02] }, 0);
      for (const side of [-1, 1]) violin.box(0.004, 0.032, 0.003, INK, { at: [side * 0.024, 0.02, 0.02] }, 0);
      s.put(violin, { at: [-0.005, 0.755, Z + 0.215], rot: [-0.5, 0.25, -1.12], scale: [1.25, 1.25, 1.25] });
      // 弓握在右手
      c.on('rightLowerArm').box(0.007, 0.36, 0.007, DARK, { at: [-0.19, 0.47, 0.06], rot: [1.25, 0, -0.3] }, 0).box(0.004, 0.34, 0.004, WHITE, { at: [-0.19, 0.462, 0.075], rot: [1.25, 0, -0.3] }, 0);
    },
    head(s) {
      // 兩片白翅膀髮飾和小皇冠
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++) s.ball(0.034, 0.13 - i * 0.018, 0.016, i % 2 ? '#e4ecff' : WHITE, { at: [side * (0.262 + i * 0.012), -0.1 - i * 0.045, 0.02 - i * 0.03], rot: [0.5 + i * 0.28, 0, side * -0.35] }, 9);
      s.ring(0.15, 0.014, GOLD, { at: [0, -0.012, 0.05], rot: [HALF - 0.2, 0, 0] });
      for (let i = -2; i <= 2; i++) s.tube(0.001, 0.02, 0.075 - Math.abs(i) * 0.014, GOLD, { at: [Math.sin(i * 0.42) * 0.15, -0.03 - Math.abs(i) * 0.006, 0.05 + Math.cos(i * 0.42) * 0.14] }, 6).ball(0.012, 0.012, 0.012, '#7fc8ff', { at: [Math.sin(i * 0.42) * 0.15, 0.055 - Math.abs(i) * 0.02, 0.05 + Math.cos(i * 0.42) * 0.14] }, 7);
    },
  },

  // 圓肚子、吊帶、條紋衫，抱著會一開一合的手風琴
  accordion: {
    body(c) {
      c.torso(WHITE, 1.42).sleeves(WHITE, { width: 0.06, cuff: '#e8344e' }).legs('#5a4636', '#5a4636', INK, { wide: 1.3 });
      const s = c.on('spine');
      for (let i = 0; i < 6; i++) lathe(s, [[[0.182, 0.18, 0.178, 0.182, 0.18, 0.158][i]!, 0.6 + i * 0.042], [[0.182, 0.18, 0.18, 0.182, 0.176, 0.152][i]!, 0.618 + i * 0.042]], '#e8344e');
      for (const side of [-1, 1]) s.box(0.026, 0.3, 0.012, DARK, { at: [side * 0.085, 0.57, Z + 0.155], rot: [-0.12, 0, side * 0.08] }, 0.004).ball(0.017, 0.017, 0.01, GOLD, { at: [side * 0.085, 0.59, Z + 0.168] }, 8);
      c.belt(DARK, GOLD, 0.57, 1.5);
      const box = new Shape();
      for (const side of [-1, 1]) box.box(0.07, 0.26, 0.13, '#c8283e', { at: [side * 0.135, -0.13, 0] }, 0.018).box(0.074, 0.02, 0.134, GOLD, { at: [side * 0.135, -0.105, 0] }, 0.004).box(0.074, 0.02, 0.134, GOLD, { at: [side * 0.135, 0.085, 0] }, 0.004);
      for (let i = 0; i < 7; i++) box.box(0.022, i % 2 ? 0.2 : 0.235, i % 2 ? 0.09 : 0.116, i % 2 ? '#ffd9a8' : INK, { at: [(i - 3) * 0.029, i % 2 ? -0.1 : -0.1175, 0] }, 0.003);
      for (let i = 0; i < 7; i++) box.box(0.008, 0.026, 0.034, WHITE, { at: [-0.174, -0.1 + i * 0.03, 0.02] }, 0);
      for (let i = 0; i < 9; i++) box.ball(0.007, 0.007, 0.007, WHITE, { at: [0.173, -0.06 + (i % 3) * 0.05, -0.03 + Math.floor(i / 3) * 0.03] }, 6);
      s.put(box, { at: [0, 0.68, Z + 0.255], rot: [-0.1, 0, 0] });
    },
    head(s) {
      // 扁帽和翹翹的大鬍子
      s.ball(0.32, 0.1, 0.3, '#7a6a58', { at: [0.02, -0.03, 0.02], rot: [0.12, 0, -0.1] }, 20).ball(0.17, 0.02, 0.1, '#5a4636', { at: [0, -0.085, 0.24], rot: [0.3, 0, 0] }, 14).ball(0.022, 0.014, 0.022, '#5a4636', { at: [0.02, 0.055, 0.02] }, 8);
      for (const side of [-1, 1]) for (let i = 0; i < 5; i++) s.ball(0.036 - i * 0.004, 0.028 - i * 0.003, 0.024, WHITE, { at: [side * (0.028 + i * 0.03), -0.482 + (i > 2 ? (i - 2) * 0.024 : -i * 0.004), 0.29 - i * 0.018] }, 8);
    },
  },

  // 行進樂隊：立領制服、金穗肩章、白手套，羽毛高帽
  trumpet: {
    body(c) {
      const red = '#d8283c';
      c.torso(red, 1.1).sleeves(red, { width: 0.055, cuff: GOLD }).legs(WHITE, WHITE, INK, { boot: 0.2, wide: 1.02 });
      wrap(c.on('hips'), [[0.17, 0.5], [0.128, 0.63]], 0.5, red);
      c.belt(WHITE, GOLD, 0.6, 1.12);
      const s = c.on('spine');
      s.tube(0.07, 0.078, 0.05, GOLD, { at: [0, 0.845, Z] }, 16);
      for (let i = 0; i < 4; i++) for (const side of [-1, 1]) s.ball(0.044, 0.007, 0.01, GOLD, { at: [side * 0.042, 0.66 + i * 0.045, Z + 0.128 - (i === 3 ? 0.012 : 0)], rot: [0, side * 0.35, 0] }, 7).ball(0.012, 0.012, 0.008, WHITE, { at: [side * 0.082, 0.66 + i * 0.045, Z + 0.112] }, 7);
      for (const [bone, side] of SIDES) {
        const arm = c.on(`${bone}UpperArm`);
        arm.ball(0.075, 0.024, 0.066, GOLD, { at: [side * 0.125, 0.862, 0], rot: [0, 0, side * -0.35] }, 12);
        around(9, (a) => arm.box(0.009, 0.05, 0.009, '#ffe07a', { at: [side * 0.14 + Math.sin(a) * 0.058, 0.79 - side * Math.sin(a) * 0.016, Math.cos(a) * 0.055] }, 0));
      }
    },
    head(s) {
      const red = '#d8283c';
      s.tube(0.255, 0.225, 0.27, red, { at: [0, -0.09, -0.01] }, 24).tube(0.266, 0.266, 0.024, GOLD, { at: [0, 0.17, -0.01] }, 24).tube(0.236, 0.236, 0.036, INK, { at: [0, -0.1, -0.01] }, 24);
      s.ball(0.17, 0.014, 0.1, INK, { at: [0, -0.1, 0.22], rot: [0.35, 0, 0] }, 16).ring(0.05, 0.013, GOLD, { at: [0, 0.04, 0.232], rot: [-0.1, 0, 0] });
      star(s, [0, 0.04, 0.236], 0.036, GOLD, [-0.1, 0, 0]);
      for (let i = 0; i < 6; i++) s.ball(0.046 - i * 0.004, 0.06, 0.046 - i * 0.004, i % 2 ? '#ffe9ec' : WHITE, { at: [0.01 * i, 0.21 + i * 0.056, 0.03 - i * i * 0.003] }, 9);
      s.ring(0.2, 0.008, GOLD, { at: [0, -0.07, 0.03], rot: [0.15, 0, Math.PI] }, Math.PI);
      // 小號貼在嘴上
      const horn = new Shape().tube(0.012, 0.012, 0.3, GOLD, {}, 9).tube(0.075, 0.016, 0.09, GOLD, { at: [0, 0.29, 0] }, 18).tube(0.06, 0.06, 0.004, '#a8701c', { at: [0, 0.378, 0] }, 16).tube(0.02, 0.012, 0.02, '#ffe07a', { at: [0, -0.02, 0] }, 9);
      for (let i = 0; i < 3; i++) horn.tube(0.012, 0.012, 0.075, '#ffe07a', { at: [0, 0.1 + i * 0.034, -0.035], rot: FLAT }, 8).ball(0.013, 0.013, 0.007, WHITE, { at: [0, 0.1 + i * 0.034, -0.042] }, 7);
      horn.ring(0.04, 0.009, GOLD, { at: [0, 0.14, 0.045], rot: [0, HALF, 0], scale: [1.9, 1, 1] });
      s.put(horn, { at: [0, -0.45, 0.24], rot: [HALF - 0.12, 0, 0] });
    },
  },

  // 葉子翅膀、垂到地上的薄紗袍，頭上小鹿角花冠
  harp: {
    body(c) {
      const leaf = '#8fd49a';
      c.torso('#d9f5dc', 0.98).sleeves('#d9f5dc', { width: 0.05, lower: '#eefbef', flare: 1.75 }).legs('#d9f5dc', SKIN, '#c98d54');
      const hips = c.on('hips');
      const robe = c.skirt('#d9f5dc', 0.23, 0.05, 0.25);
      c.frill(robe, 0.07, '#b8ebc0', 18, 0.03);
      around(7, (a, i) => plate(hips, [[-0.035, 0], [0, -0.17], [0.035, 0], [0, 0.03]], 0.008, i % 2 ? leaf : '#6fc282', [Math.sin(a) * 0.125, 0.585, Z + Math.cos(a) * 0.115], [Math.cos(a) * -0.28, a, 0]));
      const s = c.on('spine');
      for (const side of [-1, 1]) {
        for (const [y, tilt, size] of [[0.8, 0.75, 1.15], [0.66, 1.75, 0.85]] as const) {
          const wing = new Shape();
          plate(wing, [[0, 0], [0.07, 0.12], [0.055, 0.26], [0, 0.36], [-0.055, 0.26], [-0.07, 0.12]], 0.01, y > 0.7 ? '#7fd08c' : '#a8e6b0', O);
          wing.box(0.008, 0.33, 0.014, '#e4fbe0', { at: [0, 0.01, -0.001] }, 0);
          for (let i = 1; i < 5; i++) for (const lr of [-1, 1]) wing.box(0.005, 0.06, 0.013, '#e4fbe0', { at: [lr * 0.02, i * 0.062, 0], rot: [0, 0, lr * -0.9] }, 0);
          s.put(wing, { at: [side * 0.03, y, Z - 0.12], rot: [-0.15, side * 0.35, side * -tilt], scale: [size, size, 1] });
        }
      }
      flower(s, [0.05, 0.82, Z + 0.105], 0.034, '#ffd0e0');
    },
    head(s) {
      for (const side of [-1, 1]) {
        s.tube(0.013, 0.02, 0.17, '#c98d54', { at: [side * 0.13, -0.02, 0.02], rot: [0, 0, side * -0.35] }, 8).tube(0.008, 0.013, 0.1, '#c98d54', { at: [side * 0.17, 0.08, 0.02], rot: [0.3, 0, side * -1.1] }, 7).tube(0.006, 0.012, 0.09, '#c98d54', { at: [side * 0.185, 0.13, 0.02], rot: [0, 0, side * 0.1] }, 7);
        s.ball(0.03, 0.01, 0.018, '#6fc282', { at: [side * 0.19, 0.22, 0.02], rot: [0, 0, side * 0.6] }, 7);
        s.tube(0.002, 0.045, 0.17, SKIN, { at: [side * 0.22, -0.4, 0], rot: [0, 0, side * -1.25], scale: [1, 1, 0.45] }, 8);
      }
      around(11, (a, i) => { const at: Vec = [Math.sin(a) * 0.255, -0.095, Math.cos(a) * 0.25]; if (i % 2) s.ball(0.045, 0.012, 0.026, '#6fc282', { at, rot: [0, a, 0.5] }, 7); else flower(s, at, 0.042, ['#ffb3cf', WHITE, '#fff0a6'][(i / 2) % 3]!, [0, a, 0]); });
    },
  },

  // 纏頭巾、短背心、燈籠褲和尖頭鞋
  handpan: {
    body(c) {
      c.torso('#fff6e6', 1.02).sleeves('#fff6e6', { width: 0.058, lower: '#fff6e6', cuff: GOLD, flare: 1.25 }).legs('#7a5cc8', '#7a5cc8', GOLD, {});
      const s = c.on('spine');
      wrap(s, [[0.135, 0.6], [0.142, 0.72], [0.122, 0.83], [0.075, 0.862]], 0.55, '#d8663a');
      for (const side of [-1, 1]) s.box(0.012, 0.23, 0.01, GOLD, { at: [side * 0.076, 0.61, Z + 0.112], rot: [0.02, side * 0.55, side * -0.03] }, 0);
      const hips = c.on('hips');
      hips.ball(0.17, 0.12, 0.15, '#7a5cc8', { at: [0, 0.47, 0.005] }, 16);
      s.ring(0.12, 0.036, '#2f9c95', { at: [0, 0.6, Z], rot: FLAT, scale: [1, 0.92, 1] }).box(0.05, 0.2, 0.014, '#2f9c95', { at: [0.1, 0.4, Z + 0.13], rot: [-0.2, 0.3, 0.1] }, 0.006);
      for (const [bone, side] of SIDES) {
        c.on(`${bone}UpperLeg`).ball(0.115, 0.14, 0.115, '#7a5cc8', { at: [side * 0.08, 0.36, 0] }, 13);
        const leg = c.on(`${bone}LowerLeg`);
        leg.ball(0.105, 0.115, 0.1, '#7a5cc8', { at: [side * 0.065, 0.225, -0.012] }, 13).ring(0.052, 0.014, GOLD, { at: [side * 0.047, 0.115, -0.02], rot: FLAT }).tube(0.002, 0.03, 0.07, GOLD, { at: [side * 0.048, 0.05, 0.11], rot: [0.7, 0, 0] }, 8);
      }
    },
    head(s) {
      // 一圈一圈的頭巾、寶石和垂到背後的尾巴
      for (const [y, r, tilt] of [[-0.085, 0.255, 0.16], [-0.015, 0.24, -0.14], [0.05, 0.2, 0.12], [0.1, 0.14, -0.08]] as const) s.ring(r, 0.052, y > 0 ? '#ffe9c2' : '#fff6e6', { at: [0, y, -0.005], rot: [HALF, tilt, 0] });
      s.ball(0.24, 0.16, 0.24, '#fff0d4', { at: [0, -0.02, -0.01] }, 18).ball(0.032, 0.044, 0.018, '#e8344e', { at: [0, -0.02, 0.292] }, 10).ring(0.038, 0.009, GOLD, { at: [0, -0.02, 0.29], scale: [1, 1.3, 1] });
      s.ball(0.02, 0.11, 0.012, '#2f9c95', { at: [0, 0.12, 0.265], rot: [-0.25, 0, 0] }, 8);
      for (let i = 0; i < 4; i++) s.box(0.13 - i * 0.012, 0.14, 0.018, i % 2 ? '#fff6e6' : '#ffe9c2', { at: [0.12, -0.27 - i * 0.12, -0.23 - i * 0.012], rot: [0.1, -0.4, 0] }, 0.008);
    },
  },

  // 整隻小羊的連帽衣，嘴邊橫著一支長笛
  flute: {
    body(c) {
      const wool = '#fff8ec';
      c.torso(wool, 1.25).sleeves(wool, { width: 0.06, cuff: '#4a3f48' }).legs(wool, '#4a3f48', '#33262c', { wide: 1.15 });
      const s = c.on('spine');
      for (let ring = 0; ring < 4; ring++) around(11, (a) => s.ball(0.043, 0.04, 0.036, ring % 2 ? wool : WHITE, { at: [Math.sin(a + ring * 0.3) * (0.155 - (ring === 3 ? 0.03 : 0)), 0.6 + ring * 0.068, Z + Math.cos(a + ring * 0.3) * (0.145 - (ring === 3 ? 0.03 : 0))] }, 8));
      const hips = c.on('hips');
      around(12, (a) => hips.ball(0.046, 0.05, 0.04, WHITE, { at: [Math.sin(a) * 0.15, 0.53, Z + Math.cos(a) * 0.14] }, 8));
      hips.ball(0.05, 0.05, 0.05, WHITE, { at: [0, 0.55, -0.17] }, 10);
      // 紅領結和大鈴鐺
      s.ring(0.09, 0.018, '#e8344e', { at: [0, 0.862, Z], rot: FLAT }).ball(0.038, 0.038, 0.036, GOLD, { at: [0, 0.82, Z + 0.15] }, 11).box(0.05, 0.008, 0.008, INK, { at: [0, 0.808, Z + 0.182] }, 0);
    },
    head(s) {
      const wool = '#fff8ec';
      hood(s, wool, 0.29, 1.0, -0.56);
      around(13, (a, i) => s.ball(0.075, 0.066, 0.07, i % 2 ? WHITE : wool, { at: [Math.sin(a) * 0.23, 0.02 + (i % 2) * 0.03, Math.cos(a) * 0.22 - 0.02] }, 9));
      s.ball(0.17, 0.09, 0.17, WHITE, { at: [0, 0.1, -0.02] }, 14);
      for (const side of [-1, 1]) {
        s.ball(0.1, 0.034, 0.055, '#4a3f48', { at: [side * 0.34, -0.1, 0.0], rot: [0, 0, side * -0.4] }, 11).ball(0.07, 0.02, 0.03, '#ffb8c8', { at: [side * 0.345, -0.108, 0.022], rot: [0, 0, side * -0.4] }, 9);
        // 捲捲的羊角
        for (let i = 0; i < 9; i++) { const a = i * 0.55; const r = 0.085 - i * 0.006; s.ball(0.036 - i * 0.0026, 0.036 - i * 0.0026, 0.036 - i * 0.0026, i % 2 ? '#d9b27a' : '#c89a5c', { at: [side * (0.255 + i * 0.012), 0.02 + Math.cos(a) * r - 0.05, 0.05 - Math.sin(a) * r] }, 8); }
      }
      // 長笛橫著吹
      const flute = new Shape().tube(0.013, 0.013, 0.44, '#d5dce8', {}, 10);
      for (const y of [0, 0.1, 0.43]) flute.tube(0.018, 0.018, 0.02, GOLD, { at: [0, y, 0] }, 10);
      for (let i = 0; i < 6; i++) flute.ball(0.011, 0.011, 0.007, WHITE, { at: [0, 0.17 + i * 0.038, 0.013] }, 7);
      s.put(flute, { at: [0.07, -0.465, 0.262], rot: [0, 0, HALF + 0.08] });
    },
  },

  // 圓滾滾的小熊：大耳朵、大領結、背心
  xylophone: {
    body(c) {
      const fur = '#c98a52';
      c.torso(fur, 1.45).sleeves(fur, { width: 0.068 }).legs(fur, fur, '#a86c3a', { wide: 1.4 });
      const s = c.on('spine');
      s.ball(0.12, 0.13, 0.05, '#ffe2b8', { at: [0, 0.68, Z + 0.135] }, 15);
      wrap(s, [[0.188, 0.6], [0.19, 0.72], [0.158, 0.82], [0.1, 0.862]], 0.72, '#3f5fc8');
      bow(s, [0, 0.845, Z + 0.15], 0.066, '#ffd23f');
      c.on('hips').ball(0.052, 0.052, 0.052, '#a86c3a', { at: [0, 0.5, -0.17] }, 10);
      for (const [bone, side] of SIDES) {
        const arm = c.on(`${bone}LowerArm`);
        arm.ball(0.062, 0.058, 0.062, '#a86c3a', { at: [side * 0.19, 0.5, 0.012] }, 11);
        // 兩根琴槌
        arm.tube(0.008, 0.008, 0.2, '#ffe2ac', { at: [side * 0.185, 0.49, 0.03], rot: [1.75, 0, side * -0.12] }, 6).ball(0.03, 0.03, 0.03, side > 0 ? '#ff5d73' : '#4fc3f7', { at: [side * 0.17, 0.455, 0.23] }, 10);
      }
    },
    head(s) {
      const fur = '#c98a52';
      hood(s, fur, 0.3, 1.02, -0.58);
      for (const side of [-1, 1]) s.ball(0.11, 0.11, 0.05, fur, { at: [side * 0.22, 0.09, 0] }, 15).ball(0.068, 0.068, 0.03, '#ffb8a0', { at: [side * 0.22, 0.09, 0.034] }, 12);
      s.ball(0.085, 0.056, 0.05, '#ffe2b8', { at: [0, -0.06, 0.29] }, 13).ball(0.032, 0.024, 0.02, INK, { at: [0, -0.036, 0.335] }, 10);
      for (const side of [-1, 1]) s.ball(0.021, 0.026, 0.012, INK, { at: [side * 0.115, -0.015, 0.292] }, 9);
      // 小圓帽和鬆緊帶
      s.tube(0.085, 0.09, 0.09, '#e8344e', { at: [0, 0.14, 0.01], rot: [0, 0, -0.16] }, 16).ball(0.02, 0.02, 0.02, GOLD, { at: [0.018, 0.24, 0.01] }, 8).ring(0.092, 0.01, GOLD, { at: [0, 0.15, 0.01], rot: [HALF, 0.16, 0] });
    },
  },
};

/** 立在舞台上的大樂器；原點是樂手腳下，正面朝 +z */
const STANDING: Partial<Record<PerformerId, (s: Shape) => void>> = {
  harp(s) {
    const frame = new Shape();
    // 彎彎的琴頸、圓柱和斜斜的共鳴箱
    frame.tube(0.026, 0.032, 1.28, GOLD, { at: [0.3, 0.06, 0] }, 12).ball(0.05, 0.05, 0.05, '#ffe07a', { at: [0.3, 1.36, 0] }, 12);
    for (let i = 0; i < 9; i++) { const t = i / 8; frame.ball(0.042 - t * 0.006, 0.042, 0.036, '#c98d54', { at: [0.3 - t * 0.5, 1.33 - Math.sin(t * Math.PI) * 0.09 - t * 0.12, 0] }, 9); }
    frame.box(0.09, 1.14, 0.13, '#c98d54', { at: [-0.02, 0.05, 0], rot: [0, 0, 0.185] }, 0.03).box(0.5, 0.07, 0.22, '#a86f3b', { at: [0.14, 0, 0] }, 0.025);
    for (let i = 0; i < 9; i++) { const t = i / 8; const top = 1.29 - Math.sin(t * Math.PI) * 0.09 - t * 0.12; const x = 0.25 - t * 0.38; const low = Math.max(0.1, 0.12 + (x < 0 ? -x * 5.2 : 0) + t * 0.12); frame.box(0.005, top - low, 0.005, i % 3 ? WHITE : '#ff8fb6', { at: [x, low, 0] }, 0); }
    for (let i = 0; i < 5; i++) flower(frame, [0.3 + Math.sin(i * 1.7) * 0.03, 0.3 + i * 0.2, 0.04], 0.04, ['#ffb3cf', WHITE, '#fff0a6'][i % 3]!);
    s.put(frame, { at: [0.2, 0, 0.3], rot: [0, 0.95, 0], scale: [0.86, 0.86, 0.86] });
  },
  handpan(s) {
    for (let i = 0; i < 3; i++) s.tube(0.016, 0.016, 0.62, DARK, { at: [Math.sin(i * 2.09) * 0.19, 0, 0.38 + Math.cos(i * 2.09) * 0.19], rot: [Math.cos(i * 2.09) * -0.28, 0, Math.sin(i * 2.09) * 0.28] }, 8);
    s.ball(0.27, 0.085, 0.27, '#5d6f8a', { at: [0, 0.66, 0.38] }, 24).ring(0.272, 0.013, '#c9d6e8', { at: [0, 0.66, 0.38], rot: FLAT }).ball(0.06, 0.03, 0.06, '#8fa6c8', { at: [0, 0.74, 0.38] }, 12);
    around(7, (a) => s.ball(0.042, 0.012, 0.042, '#8fa6c8', { at: [Math.sin(a) * 0.165, 0.718, 0.38 + Math.cos(a) * 0.165], rot: [Math.cos(a) * 0.32, 0, -Math.sin(a) * 0.32] }, 9));
  },
  xylophone(s) {
    const bars = ['#ff5d73', '#ff9f43', '#ffd23f', '#8be36a', '#4fd1c5', '#4fa8f7', '#8f7bff', '#ff8fd0'];
    for (const [i, color] of bars.entries()) s.box(0.1, 0.03, 0.42 - i * 0.03, color, { at: [(i - 3.5) * 0.118, 0.56, 0.4] }, 0.01).ball(0.009, 0.006, 0.009, WHITE, { at: [(i - 3.5) * 0.118, 0.592, 0.52 - i * 0.012] }, 6).tube(0.034, 0.034, 0.26 - i * 0.022, '#e8d3a8', { at: [(i - 3.5) * 0.118, 0.29 + i * 0.022, 0.4] }, 10);
    for (const z of [0.27, 0.53]) s.box(1.0, 0.045, 0.04, DARK, { at: [0, 0.52, z], rot: [0, z > 0.4 ? 0.06 : -0.06, 0] }, 0.012);
    for (const x of [-0.46, 0.46]) for (const z of [0.26, 0.54]) s.tube(0.02, 0.02, 0.53, DARK, { at: [x, 0, z] }, 8);
  },
};

/** 圓形小舞台：兩階、一圈燈泡、背後的拱門布幕和打賞箱；上面是 y 0.2 */
export const STAGE_TOP = 0.2;
export function bandStage(id: PerformerId): { solid: Shape; lit: Shape } {
  const [solid, lit] = [new Shape(), new Shape()];
  solid.tube(0.84, 0.88, 0.1, '#e8605f', {}, 32).tube(0.78, 0.8, 0.1, '#c98d54', { at: [0, 0.1, 0] }, 32).tube(0.7, 0.7, 0.004, '#e0a868', { at: [0, 0.2, 0] }, 32);
  around(16, (a) => lit.ball(0.028, 0.028, 0.028, '#ffe98a', { at: [Math.sin(a) * 0.85, 0.12, Math.cos(a) * 0.85] }, 8));
  // 半圓拱門，紅布幕往兩邊拉開
  for (const side of [-1, 1]) {
    solid.tube(0.03, 0.036, 1.5, WHITE, { at: [side * 0.68, 0.18, -0.36] }, 10);
    for (let i = 0; i < 4; i++) solid.tube(0.05, 0.062, 1.42, i % 2 ? '#c8283e' : '#e8505f', { at: [side * (0.6 - i * 0.075), 0.2, -0.4 - i * 0.015] }, 9);
    solid.ring(0.075, 0.018, GOLD, { at: [side * 0.49, 0.85, -0.41], rot: [HALF, 0, 0], scale: [2.1, 1, 1] });
  }
  solid.ring(0.68, 0.045, WHITE, { at: [0, 1.62, -0.36] }, Math.PI).box(1.3, 0.11, 0.05, '#c8283e', { at: [0, 1.56, -0.37] }, 0.01);
  for (let i = 0; i < 6; i++) solid.ball(0.11, 0.08, 0.03, i % 2 ? '#e8505f' : '#c8283e', { at: [-0.55 + i * 0.22, 1.55, -0.34] }, 11);
  for (let i = 0; i <= 8; i++) lit.ball(0.034, 0.034, 0.034, i % 2 ? '#fff3b0' : '#ffc0d4', { at: [Math.cos((i / 8) * Math.PI) * 0.68, 1.62 + Math.sin((i / 8) * Math.PI) * 0.68, -0.31] }, 9);
  star(solid, [0, 2.0, -0.38], 0.16, GOLD);
  // 打賞箱：打開的樂器盒，裡面有金幣
  solid.box(0.34, 0.07, 0.2, '#5a3a2a', { at: [0.42, 0.2, 0.5], rot: [0, -0.5, 0] }, 0.02).box(0.3, 0.012, 0.16, '#e8505f', { at: [0.42, 0.262, 0.5], rot: [0, -0.5, 0] }, 0);
  for (let i = 0; i < 7; i++) solid.tube(0.022, 0.022, 0.01, GOLD, { at: [0.42 + Math.sin(i * 2.4) * 0.09, 0.272 + (i % 2) * 0.008, 0.5 + Math.cos(i * 2.4) * 0.045] }, 9);
  const big = new Shape();
  STANDING[id]?.(big);
  if (!big.empty) solid.put(big, { at: [0, STAGE_TOP, -0.12] });
  return { solid, lit };
}
