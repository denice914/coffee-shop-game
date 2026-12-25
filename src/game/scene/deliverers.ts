// 外送員和送貨司機的衣服：body 是跟著骨架動的衣服，head 是頭上戴的（原點在頭頂）。
import type { Costume } from './locals-a.ts';
import { DOME, INK, strap } from './locals-a.ts';
import { GOLD, SIDES, WHITE, Z, lathe, type Profile } from './tailor.ts';

const HELMET: Profile = [[0.302, -0.2], [0.316, -0.1], [0.306, 0.0], [0.246, 0.108], [0.14, 0.17], [0.001, 0.19]];

export const DELIVERER_COSTUMES: Record<'courier' | 'trucker', Costume> = {
  // 外送員：反光背心外套、護膝、圓圓的安全帽
  courier: {
    body(c) {
      c.torso('#ff7a2e', 1.12).sleeves('#ff7a2e', { width: 0.06, lower: '#3d4a7a', cuff: WHITE }).legs('#3d4a7a', '#3d4a7a', '#f4f6fb', { wide: 1.02, sole: '#ff7a2e' });
      const s = c.on('spine');
      lathe(s, [[0.13, 0.62], [0.134, 0.655]], WHITE);
      lathe(s, [[0.146, 0.735], [0.145, 0.765]], '#ffe066');
      s.box(0.016, 0.24, 0.01, WHITE, { at: [0, 0.6, Z + 0.128] }, 0.004).ball(0.03, 0.03, 0.01, '#fff6ea', { at: [0.068, 0.79, Z + 0.112] }, 10).ring(0.085, 0.03, '#e0620d', { at: [0, 0.862, Z], rot: [Math.PI / 2, 0, 0] });
      for (const [side, sign] of SIDES) c.on(`${side}LowerLeg`).ball(0.052, 0.055, 0.03, '#ffe066', { at: [sign * 0.048, 0.315, 0.05] }, 10);
    },
    head(s) {
      lathe(s, HELMET, '#ff7a2e', 1, [0, 0.01, -0.012]);
      lathe(s, [[0.318, -0.2], [0.323, -0.165]], WHITE, 1, [0, 0.01, -0.012]);
      // 往上掀開的透明面罩、中間一條白線、帽帶
      s.ball(0.25, 0.09, 0.1, '#bfe6ff', { at: [0, -0.005, 0.235], rot: [-0.45, 0, 0] }, 16).box(0.075, 0.02, 0.34, WHITE, { at: [0, 0.19, -0.03] }, 0.01);
      for (const [, side] of SIDES) s.ball(0.022, 0.05, 0.05, '#e0620d', { at: [side * 0.312, -0.13, 0] }, 9).box(0.014, 0.34, 0.03, INK, { at: [side * 0.272, -0.5, 0.0], rot: [0, 0, side * 0.12] }, 0.005);
      s.box(0.3, 0.018, 0.035, INK, { at: [0, -0.585, 0.03] }, 0.006);
    },
  },
  // 送貨司機：吊帶工作褲、捲起袖子、報童帽，耳朵上夾一枝鉛筆
  trucker: {
    body(c) {
      c.torso('#fff1d6', 1.08).sleeves('#fff1d6', { width: 0.06, lower: '#fbdcc4', cuff: '#fff1d6' }).legs('#3f8f6a', '#3f8f6a', '#8a5632', { wide: 1.14, boot: 0.1, sole: INK });
      const s = c.on('spine');
      s.box(0.17, 0.17, 0.026, '#3f8f6a', { at: [0, 0.58, Z + 0.112] }, 0.012).box(0.09, 0.07, 0.014, '#347858', { at: [0, 0.625, Z + 0.13] }, 0.008);
      lathe(s, [[0.128, 0.545], [0.13, 0.63]], '#3f8f6a');
      for (const [, sign] of SIDES) s.box(0.028, 0.15, 0.014, '#347858', { at: [sign * 0.064, 0.72, Z + 0.116], rot: [-0.2, 0, sign * 0.06] }, 0.005).ball(0.014, 0.014, 0.01, GOLD, { at: [sign * 0.064, 0.735, Z + 0.132] }, 8);
      strap(s, '#347858');
      // 口袋裡的手套
      c.on('hips').ball(0.05, 0.05, 0.03, '#ffcf4a', { at: [0.13, 0.5, 0.03], rot: [0, 0, 0.4] }, 9).ball(0.018, 0.04, 0.016, '#ffcf4a', { at: [0.155, 0.545, 0.03], rot: [0, 0, -0.4] }, 7);
    },
    head(s) {
      lathe(s, DOME.map(([r, y]) => [r * 1.05, y * 0.86] as const), '#a8744a', 1, [0, 0, -0.012]);
      s.ball(0.29, 0.075, 0.27, '#a8744a', { at: [0, 0.055, 0.0], rot: [0.1, 0, 0] }, 20).ball(0.03, 0.018, 0.03, '#8a5632', { at: [0, 0.132, -0.01] }, 9);
      s.ball(0.17, 0.02, 0.12, '#8a5632', { at: [0, -0.06, 0.275], rot: [0.22, 0, 0] }, 16);
      s.tube(0.011, 0.011, 0.2, '#ffcf4a', { at: [0.272, -0.27, -0.06], rot: [1.35, 0, 0] }, 7);
    },
  },
};
