// 變裝日的衣服和配件：貓咪、睡衣、海盜、太空、魔法、水果。
// 衣服的座標和 clothes.ts 一樣；帽子、眼鏡、背飾的原點和 accessories.ts 一樣。
import type { AccessoryId, OutfitId } from '../outfits.ts';
import { Shape, type Vec } from './shape.ts';
import { Clothes, DEEP, GOLD, SIDES, TORSO, WHITE, Z, around, bow, lathe, lean, plate, star, surface, type Profile } from './tailor.ts';

type ThemeOutfit = Extract<OutfitId, 'kitty' | 'pajama' | 'deckhand' | 'alien' | 'pineapple'>;
type ThemeAccessory = Extract<
  AccessoryId,
  | 'catHood' | 'lionMane' | 'nightcap' | 'curlers' | 'bandana' | 'alienHat' | 'ufo' | 'moonBand' | 'pineappleHat' | 'melonHat'
  | 'catNose' | 'sleepMask' | 'eyePatch' | 'orangeGlasses'
  | 'catTail' | 'pillow' | 'parrot' | 'anchor' | 'broom' | 'grapes'
>;

const INK = '#33262c';
const O: Vec = [0, 0, 0];
const FLAT: Vec = [Math.PI / 2, 0, 0];
const band = (color: string): Shape => new Shape().ring(0.262, 0.014, color, { at: [0, -0.255, 0] }, Math.PI);

export const THEME_CLOTHES: Record<ThemeOutfit, (c: Clothes, main: string) => void> = {
  // 圓滾滾的連身貓咪裝：大肚皮、肉球手套、胸前一顆大鈴鐺
  kitty(c, main) {
    const cream = '#fff3df';
    const pink = '#ff9ebc';
    c.torso(main, 1.2).sleeves(main, { width: 0.062 }).legs(main, main, cream, { wide: 1.28 });
    const hips = c.on('hips');
    lathe(hips, [[0.09, 0.36], [0.168, 0.42], [0.178, 0.51], [0.15, 0.63]], main);
    hips.ball(0.125, 0.13, 0.05, cream, { at: [0, 0.52, Z + 0.135] }, 16);
    c.on('spine').ball(0.095, 0.1, 0.04, cream, { at: [0, 0.69, Z + 0.112] }, 14);
    for (const [side, sign] of SIDES) {
      const arm = c.on(`${side}LowerArm`);
      arm.ball(0.072, 0.066, 0.07, cream, { at: [sign * 0.186, 0.515, 0.01] }, 12).ball(0.024, 0.02, 0.012, pink, { at: [sign * 0.186, 0.503, 0.077] }, 8);
      for (const x of [-0.03, 0, 0.03]) arm.ball(0.012, 0.012, 0.01, pink, { at: [sign * 0.186 + x, 0.535 - Math.abs(x) * 0.2, 0.075] }, 7);
      for (const x of [-0.028, 0, 0.028]) c.on(`${side}LowerLeg`).ball(0.024, 0.026, 0.02, cream, { at: [sign * 0.048 + x, 0.038, 0.115] }, 8);
    }
    const s = c.on('spine');
    s.ring(0.098, 0.018, '#ff5470', { at: [0, 0.842, Z], rot: FLAT, scale: [1, DEEP, 1] });
    s.ball(0.042, 0.042, 0.036, GOLD, { at: [0, 0.795, Z + 0.128] }, 12).box(0.05, 0.007, 0.01, '#a8741c', { at: [0, 0.782, Z + 0.158] }, 0).ball(0.009, 0.009, 0.008, '#a8741c', { at: [0, 0.79, Z + 0.164] }, 6);
    // 背上兩條虎斑
    for (const y of [0.66, 0.74]) s.box(0.12, 0.022, 0.02, '#8a5a3c', { at: [0, y, Z - 0.148] }, 0.008);
  },

  // 寬鬆睡衣：大翻領、扣子、口袋裡的小兔子、毛茸茸拖鞋
  pajama(c, main) {
    const dot = WHITE;
    c.torso(main, 1.14).sleeves(main, { width: 0.06, cuff: dot, flare: 1.18 }).legs(main, main, '#fff0f5', { wide: 1.26, sole: '#ffb3cb' });
    const hips = c.on('hips');
    const hem: Profile = [[0.176, 0.43], [0.168, 0.5], [0.145, 0.63]];
    lathe(hips, hem, main).ring(0.176, 0.01, dot, { at: [0, 0.434, Z], rot: FLAT, scale: [1, DEEP, 1] });
    const wide = TORSO.map(([r, y]): [number, number] => [r * 1.14, y]);
    const s = c.on('spine');
    // 滿身的圓點
    around(7, (a, i) => {
      if (Math.abs(Math.sin(a)) > 0.12) s.ball(0.017, 0.017, 0.006, dot, { at: surface(wide, 0.67 + (i % 2) * 0.075, a, 0.001), rot: [0, a, 0] }, 8);
      hips.ball(0.018, 0.018, 0.006, dot, { at: surface(hem, 0.5 + (i % 2) * 0.055, a + 0.4, 0.001), rot: [0, a + 0.4, 0] }, 8);
    });
    for (const side of [-1, 1]) s.ball(0.05, 0.026, 0.014, dot, { at: [side * 0.042, 0.8, Z + 0.118], rot: [-0.3, side * 0.35, side * 0.75] }, 10);
    for (const y of [0.63, 0.7]) s.ball(0.015, 0.015, 0.009, '#ffd23f', { at: surface(wide, y, 0, 0.004) }, 9);
    // 口袋和探頭的小兔子
    s.box(0.07, 0.055, 0.014, dot, { at: [0.068, 0.655, Z + 0.114], rot: [0, 0.5, 0] }, 0.006).ball(0.024, 0.022, 0.018, '#ffd9e6', { at: [0.068, 0.72, Z + 0.113] }, 10);
    for (const x of [-0.011, 0.013]) s.ball(0.007, 0.024, 0.006, '#ffd9e6', { at: [0.068 + x, 0.752, Z + 0.108] }, 7);
    for (const [side, sign] of SIDES) {
      const leg = c.on(`${side}LowerLeg`);
      around(9, (a) => leg.ball(0.022, 0.02, 0.022, '#fff0f5', { at: [sign * 0.048 + Math.sin(a) * 0.052, 0.075, 0.028 + Math.cos(a) * 0.07] }, 7));
      for (const x of [-0.022, 0.022]) leg.ball(0.012, 0.042, 0.01, '#fff0f5', { at: [sign * 0.048 + x, 0.115, 0.085], rot: [-0.4, 0, x * -8] }, 8);
    }
  },

  // 橫條紋上衣、破破的短褲、大皮帶、腰巾和彎刀
  deckhand(c, main) {
    const stripe = '#fff6ea';
    const denim = '#4a5a80';
    const boot = '#5a3322';
    c.torso(stripe, 1.05).sleeves(stripe, { width: 0.054, cuff: main }).legs(denim, '#fbdcc4', boot, { wide: 1.14 });
    const wide = TORSO.map(([r, y]): [number, number] => [r * 1.05, y]);
    const s = c.on('spine');
    for (const y of [0.64, 0.695, 0.75, 0.8]) {
      const at = (h: number) => surface(wide, h, Math.PI / 2, 0.003)[0];
      lathe(s, [[at(y), y], [at(y + 0.024), y + 0.024]], main);
    }
    for (const [side, sign] of SIDES) {
      for (let i = 0; i < 2; i++) c.on(`${side}UpperArm`).tube(0.057, 0.057, 0.026, main, { at: [sign * (0.147 - i * 0.02), 0.7 + i * 0.055, 0], rot: [0, 0, sign * 0.32] }, 12);
      // 破破的褲腳
      around(7, (a, i) => c.on(`${side}UpperLeg`).tube(0.03, 0.002, 0.05 + (i % 2) * 0.03, denim, { at: [sign * 0.05 + Math.sin(a) * 0.052, 0.265 - (i % 2) * 0.025, Math.cos(a) * 0.052 - 0.006], scale: [1, 1, 0.5], rot: [0, a, 0] }, 5));
      c.on(`${side}LowerLeg`).tube(0.072, 0.064, 0.075, boot, { at: [sign * 0.047, 0.07, -0.022] }, 12);
    }
    const hips = c.on('hips');
    lathe(hips, [[0.142, 0.555], [0.136, 0.61]], '#6b3f26');
    hips.box(0.085, 0.07, 0.02, GOLD, { at: [0, 0.547, Z + 0.128] }, 0.008).box(0.045, 0.036, 0.024, '#6b3f26', { at: [0, 0.564, Z + 0.13] }, 0.004);
    // 打結的腰巾和彎刀
    for (const [x, tilt] of [[-0.115, -0.25], [-0.145, -0.5]] as const) hips.box(0.045, 0.16, 0.014, GOLD, { at: [x, 0.41, Z + 0.08], rot: [0, -0.7, tilt] }, 0.005);
    for (let i = 0; i < 7; i++) hips.box(0.016, 0.05 - i * 0.004, 0.05, '#dfe5f2', { at: [0.17 + i * 0.006, 0.475 - i * 0.026 + i * i * 0.0012, Z - 0.03 - i * 0.036], rot: [-0.62 + i * 0.09, 0, 0] }, 0);
    hips.ball(0.018, 0.04, 0.03, GOLD, { at: [0.168, 0.505, Z + 0.0] }, 10).tube(0.013, 0.013, 0.075, boot, { at: [0.168, 0.505, Z + 0.005], rot: [0.75, 0, 0] }, 8);
    s.ring(0.078, 0.022, GOLD, { at: [0, 0.85, Z], rot: FLAT });
    plate(s, [[-0.06, 0], [0, -0.085], [0.06, 0]], 0.012, GOLD, [0, 0.835, Z + 0.095], [-0.28, 0, 0]);
  },

  // 外星人：一圈圈的領子、章魚腳裙襬、胸口一顆大眼睛
  alien(c, main) {
    const glow = '#d8ffe0';
    const violet = '#7a4fd0';
    c.torso(main, 1.1).sleeves(main, { width: 0.05, cuff: glow }).legs(violet, violet, main);
    const skirt = c.skirt(main, 0.2, 0.33, 1);
    const hips = c.on('hips');
    // 八條捲捲的觸手
    around(8, (a) => {
      for (let i = 0; i < 6; i++) {
        const r = 0.185 + Math.sin(i * 0.55) * 0.05;
        const size = 0.042 - i * 0.0045;
        hips.ball(size, size, size, main, { at: [Math.sin(a) * r, 0.34 - i * 0.033 + (i > 3 ? (i - 3) * 0.018 : 0), Z + Math.cos(a) * r * DEEP] }, 8);
      }
      hips.ball(0.013, 0.013, 0.006, glow, { at: surface(skirt, 0.42, a, 0.004), rot: [0, a, 0] }, 7);
    });
    const s = c.on('spine');
    for (const [y, r] of [[0.835, 0.125], [0.862, 0.105]] as const) s.ring(r, 0.02, violet, { at: [0, y, Z], rot: FLAT, scale: [1, DEEP, 1] });
    s.ball(0.06, 0.06, 0.03, WHITE, { at: [0, 0.71, Z + 0.118] }, 14).ball(0.034, 0.036, 0.016, violet, { at: [0, 0.71, Z + 0.142] }, 12);
    s.ball(0.018, 0.02, 0.01, INK, { at: [0, 0.71, Z + 0.154] }, 9).ball(0.009, 0.009, 0.006, WHITE, { at: [0.012, 0.724, Z + 0.161] }, 6);
  },

  // 鳳梨裝：一格一格突起的果皮、綠葉領子
  pineapple(c, main) {
    const leaf = '#3fa655';
    const light = '#62c46f';
    c.torso(leaf, 1.02).sleeves('#fff6d8', { width: 0.05, puff: 0.066, cuff: leaf }).legs('#fff6d8', WHITE, leaf);
    const hips = c.on('hips');
    const fruit: Profile = [[0.05, 0.25], [0.15, 0.275], [0.2, 0.35], [0.21, 0.45], [0.19, 0.55], [0.15, 0.645]];
    lathe(hips, fruit, main);
    // 果皮的刺：上下排錯開
    for (let row = 0; row < 5; row++) {
      const y = 0.31 + row * 0.068;
      around(11, (step) => {
        const a = step + (row % 2) * 0.286;
        hips.tube(0.004, 0.033, 0.03, row % 2 ? '#f0a326' : '#e08e1c', { at: surface(fruit, y, a, -0.006), rot: lean(a, Math.PI / 2) }, 4);
      });
    }
    const s = c.on('spine');
    around(10, (a, i) => s.ball(0.034, 0.016, i % 2 ? 0.1 : 0.075, i % 2 ? leaf : light, { at: [Math.sin(a) * 0.13, 0.745 + (i % 2) * 0.02, Z + Math.cos(a) * 0.12], rot: [0.5, a, 0] }, 9));
    around(8, (a) => s.ball(0.024, 0.06, 0.012, light, { at: surface(TORSO, 0.67, a, 0.022), rot: lean(a, -0.35) }, 8));
  },
};

export const THEME_HATS: Record<ThemeAccessory, () => Shape> = {
  // ---------- 帽子 ----------
  // 包住整顆頭的貓咪帽兜，額頭有虎斑和一對閉著的眼睛
  catHood: () => {
    const fur = '#f6a552';
    const s = lathe(new Shape(), [[0.296, -0.2], [0.304, -0.08], [0.272, 0.04], [0.165, 0.118], [0.001, 0.142]], fur, 1.02, [0, 0, -0.014]);
    for (const side of [-1, 1]) {
      const rot: Vec = [0, 0, side * -0.42];
      s.tube(0.006, 0.1, 0.17, fur, { at: [side * 0.175, 0.03, -0.01], rot, scale: [1, 1, 0.55] }, 12).tube(0.004, 0.06, 0.11, '#ff9ebc', { at: [side * 0.18, 0.043, 0.028], rot, scale: [1, 1, 0.4] }, 10);
      s.ring(0.03, 0.007, INK, { at: [side * 0.1, -0.02, 0.27], rot: [-0.35, side * 0.35, 0] }, Math.PI);
      s.ball(0.05, 0.09, 0.05, fur, { at: [side * 0.272, -0.27, 0.06] }, 11);
    }
    s.ball(0.05, 0.03, 0.03, WHITE, { at: [0, -0.055, 0.292] }, 11).ball(0.014, 0.01, 0.01, '#ff7a9c', { at: [0, -0.04, 0.32] }, 8);
    for (const x of [-0.04, 0, 0.04]) s.box(0.017, 0.07 - Math.abs(x) * 0.6, 0.016, '#a8622a', { at: [x, 0.045, 0.245], rot: [-0.95, 0, 0] }, 0.006);
    return s;
  },
  // 一整圈的獅子鬃毛，中間一對圓耳朵
  lionMane: () => {
    const s = new Shape();
    for (const [count, r, size, color, z, off] of [[17, 0.42, 0.088, '#c9702a', -0.1, 0], [16, 0.375, 0.078, '#f0a03c', -0.03, 0.2]] as const) {
      around(count, (step) => {
        const a = step + off;
        s.ball(size * 0.62, size * 1.35, size * 0.6, color, { at: [Math.sin(a) * r, -0.31 + Math.cos(a) * r * 0.9, z], rot: [0, 0, -a] }, 9);
      });
    }
    for (const side of [-1, 1]) s.ball(0.066, 0.066, 0.034, '#f6bf62', { at: [side * 0.18, 0.055, 0.06] }, 13).ball(0.038, 0.038, 0.02, '#ffd9b0', { at: [side * 0.18, 0.05, 0.088] }, 11);
    return s;
  },
  // 長長垂到肩膀的睡帽，尾巴一顆毛球
  nightcap: () => {
    const blue = '#7ea6ef';
    const s = lathe(new Shape(), [[0.272, -0.1], [0.262, 0.0], [0.205, 0.09], [0.13, 0.15], [0.001, 0.17]], blue, 1.02, O);
    s.ring(0.276, 0.034, WHITE, { at: [0, -0.1, 0], rot: FLAT });
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      const r = 0.135 - k * 0.095;
      s.ball(r, r * 0.9, r, i % 2 ? '#fff2b0' : blue, { at: [0.03 + Math.sin(k * 1.9) * 0.36, 0.13 + Math.sin(k * 2.6) * 0.1 - k * k * 0.3, -0.03 - k * 0.03] }, 12);
    }
    s.ball(0.058, 0.058, 0.058, WHITE, { at: [0.375, -0.135, -0.06] }, 12);
    star(s, [-0.13, -0.02, 0.232], 0.034, '#fff2b0', [-0.25, -0.5, 0.2]);
    return star(s, [0.06, 0.03, 0.235], 0.026, '#fff2b0', [-0.45, 0.25, -0.2]);
  },
  // 還沒拆下來的髮捲，頭頂一排、兩邊各兩顆
  curlers: () => {
    const s = new Shape();
    const curl = (at: Vec, rot: Vec, w: number, color: string): void => {
      const c = new Shape().tube(0.046, 0.046, w, color, { at: [0, -w / 2, 0] }, 12);
      for (const y of [-w / 2, w / 2]) c.ring(0.046, 0.011, WHITE, { at: [0, y, 0], rot: FLAT });
      around(6, (a) => c.box(0.008, w * 0.8, 0.008, WHITE, { at: [Math.sin(a) * 0.047, -w * 0.4, Math.cos(a) * 0.047] }, 0));
      s.put(c, { at, rot });
    };
    for (const [y, z, color] of [[-0.045, 0.21, '#ff8fb8'], [0.028, 0.115, '#8fd8ff'], [0.045, 0.0, '#ffd23f'], [0.01, -0.115, '#ff8fb8']] as const) curl([0, y, z], [0, 0, Math.PI / 2], 0.2, color);
    for (const side of [-1, 1]) for (const [y, x, color] of [[-0.06, 0.2, '#8fd8ff'], [-0.18, 0.272, '#ffd23f']] as const) curl([side * x, y, 0.06], [Math.PI / 2, 0, 0], 0.14, color);
    return s;
  },
  // 綁在腦後的海盜頭巾，前面一個骷髏頭
  bandana: () => {
    const red = '#d8324a';
    const s = lathe(new Shape(), [[0.276, -0.12], [0.278, -0.04], [0.226, 0.06], [0.13, 0.112], [0.001, 0.128]], red, 1.02, O);
    lathe(s, [[0.282, -0.125], [0.284, -0.075]], '#a81f36', 1.02, O);
    for (const [a, y] of [[-0.95, -0.01], [0.95, -0.01], [2.2, 0.0], [-2.2, 0.0], [3.14, 0.02]] as const) s.ball(0.022, 0.022, 0.012, WHITE, { at: [Math.sin(a) * 0.266, y, Math.cos(a) * 0.27], rot: [0, a, 0] }, 8);
    s.ball(0.046, 0.042, 0.02, WHITE, { at: [0, 0.01, 0.266], rot: [-0.35, 0, 0] }, 12).box(0.044, 0.026, 0.02, WHITE, { at: [0, -0.044, 0.278] }, 0.006);
    for (const side of [-1, 1]) s.ball(0.012, 0.014, 0.008, INK, { at: [side * 0.018, 0.008, 0.286] }, 7);
    // 腦後的結和兩條尾巴
    s.ball(0.045, 0.036, 0.034, red, { at: [0.12, -0.12, -0.262] }, 10);
    for (const [x, tilt, len] of [[0.17, 0.75, 0.19], [0.13, 0.25, 0.22]] as const) plate(s, [[-0.018, 0], [-0.042, -len], [0, -len * 0.82], [0.05, -len], [0.018, 0]], 0.01, red, [x, -0.13, -0.27], [0.12, 0, tilt]);
    return s;
  },
  // 三顆眼睛各看各的
  alienHat: () => {
    const green = '#6fd66b';
    const s = lathe(new Shape(), [[0.286, -0.13], [0.294, -0.05], [0.25, 0.05], [0.14, 0.115], [0.001, 0.132]], green, 1.02, O);
    for (const [x, tall, tilt, look] of [[-0.15, 0.12, 0.5, -0.012], [0, 0.19, 0, 0.006], [0.15, 0.12, -0.5, 0.014]] as const) {
      const eye = new Shape().tube(0.018, 0.028, tall, green, {}, 9).ball(0.062, 0.062, 0.06, WHITE, { at: [0, tall + 0.045, 0] }, 14);
      eye.ball(0.03, 0.034, 0.014, INK, { at: [look, tall + 0.047, 0.052] }, 10).ball(0.01, 0.01, 0.006, WHITE, { at: [look + 0.012, tall + 0.062, 0.064] }, 6);
      eye.ball(0.066, 0.034, 0.064, green, { at: [0, tall + 0.078, -0.012], rot: [-0.35, 0, 0] }, 12);
      s.put(eye, { at: [x, 0.08 - Math.abs(x) * 0.35, 0.03], rot: [0.1, 0, tilt] });
    }
    for (const [a, y, r] of [[-1.3, -0.04, 0.03], [1.5, -0.02, 0.024], [2.5, 0, 0.034], [-2.5, -0.05, 0.026]] as const) s.ball(r, r, 0.012, '#4fb552', { at: [Math.sin(a) * 0.286, y, Math.cos(a) * 0.29], rot: [0, a, 0] }, 9);
    return s;
  },
  // 頭頂停了一架小飛碟，還有外星人在駕駛
  ufo: () => {
    const y = 0.13;
    const s = new Shape().tube(0.09, 0.17, 0.1, '#fff3a0', { at: [0, 0.02, 0] }, 18);
    lathe(s, [[0.001, y - 0.045], [0.12, y - 0.035], [0.235, y + 0.012], [0.12, y + 0.055], [0.001, y + 0.06]], '#c3cbe0', 1, O);
    s.ring(0.232, 0.014, '#8f9ac0', { at: [0, y + 0.012, 0], rot: FLAT });
    around(9, (a, i) => s.ball(0.02, 0.02, 0.02, ['#ff5f7a', '#ffd23f', '#5ecbff'][i % 3]!, { at: [Math.sin(a) * 0.18, y + 0.036, Math.cos(a) * 0.18] }, 8));
    lathe(s, [[0.105, y + 0.05], [0.108, y + 0.075], [0.1, y + 0.078]], '#8fe0ff', 1, O);
    s.ball(0.062, 0.066, 0.06, '#7ddf76', { at: [0, y + 0.115, 0] }, 14);
    for (const side of [-1, 1]) s.ball(0.02, 0.028, 0.012, INK, { at: [side * 0.026, y + 0.122, 0.052], rot: [0, side * 0.3, side * 0.35] }, 9);
    return s.tube(0.004, 0.004, 0.05, '#7ddf76', { at: [0, y + 0.175, 0] }, 5).ball(0.014, 0.014, 0.014, '#ff5f7a', { at: [0, y + 0.232, 0] }, 8);
  },
  // 立在頭上的彎月，掛著星星
  moonBand: () => {
    const s = band('#5a43b0');
    const moon = new Shape();
    for (let i = 0; i < 15; i++) {
      const a = -2.2 + (i / 14) * 4.4;
      const r = 0.012 + Math.sin((i / 14) * Math.PI) * 0.04;
      moon.ball(r, r, r * 0.7, '#ffe27a', { at: [-Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0] }, 10);
    }
    s.put(moon, { at: [0, 0.15, 0], rot: [0, 0, 0.35] }).tube(0.003, 0.003, 0.08, WHITE, { at: [0.035, 0.125, 0] }, 4);
    star(s, [0.035, 0.115, -0.006], 0.04, '#9fe0ff');
    for (const side of [-1, 1]) star(s, [side * 0.215, -0.085, 0], 0.045, side > 0 ? '#ff9ed0' : '#9fe0ff', [0, 0, side * -0.6]);
    return s;
  },
  // 頭頂長出一叢鳳梨葉
  pineappleHat: () => {
    const cap: Profile = [[0.27, -0.12], [0.282, -0.05], [0.24, 0.045], [0.14, 0.1], [0.001, 0.115]];
    const s = lathe(new Shape(), cap, '#ffc22e', 1.02, O);
    for (const [row, r, y] of [[0, 0.276, -0.085], [1, 0.272, -0.02], [2, 0.23, 0.045]] as const) {
      around(12, (step) => {
        const a = step + (row % 2) * 0.262;
        s.tube(0.003, 0.03, 0.022, '#e08e1c', { at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: lean(a, 1.4 - row * 0.35) }, 4);
      });
    }
    for (const [count, tilt, tall, color] of [[7, 0.95, 0.15, '#2f8f48'], [6, 0.6, 0.2, '#3fa655'], [5, 0.25, 0.25, '#62c46f']] as const) {
      around(count, (step) => {
        const a = step + tilt;
        const r = 0.03 + Math.sin(tilt) * tall * 0.5;
        s.ball(0.032, tall * 0.55, 0.012, color, { at: [Math.sin(a) * r, 0.1 + Math.cos(tilt) * tall * 0.5, Math.cos(a) * r], rot: lean(a, tilt) }, 9);
      });
    }
    return s;
  },
  // 半顆西瓜皮當帽子，帽沿看得到紅紅的果肉
  melonHat: () => {
    const s = lathe(new Shape(), [[0.3, -0.1], [0.302, -0.02], [0.262, 0.09], [0.16, 0.165], [0.001, 0.19]], '#58b84e', 1, O);
    around(9, (a) => {
      ([[0.304, -0.06], [0.298, 0.015], [0.258, 0.095], [0.188, 0.15], [0.1, 0.18]] as const).forEach(([r, y], i) => {
        const b = a + (i % 2) * 0.07;
        s.ball(0.026 - i * 0.003, 0.046, 0.012, '#2c7a3c', { at: [Math.sin(b) * r, y, Math.cos(b) * r], rot: lean(a, i * -0.32) }, 7);
      });
    });
    lathe(s, [[0.302, -0.1], [0.318, -0.112], [0.3, -0.125]], '#f4ffe2', 1, O);
    lathe(s, [[0.3, -0.125], [0.285, -0.15], [0.25, -0.148]], '#ff4f5e', 1, O);
    around(14, (a) => s.ball(0.008, 0.012, 0.006, INK, { at: [Math.sin(a) * 0.294, -0.139, Math.cos(a) * 0.294] }, 6));
    return s.tube(0.012, 0.018, 0.05, '#6a8a3a', { at: [0, 0.185, 0], rot: [0, 0, -0.4] }, 7).ring(0.026, 0.007, '#6a8a3a', { at: [0.04, 0.236, 0] }, Math.PI * 1.5);
  },

  // ---------- 臉上 ----------
  // 粉紅鼻頭和六根鬍鬚
  catNose: () => {
    const s = new Shape().ball(0.026, 0.019, 0.018, '#ff7a9c', { at: [0, -0.066, 0.012] }, 12).ball(0.008, 0.005, 0.005, WHITE, { at: [-0.009, -0.058, 0.027] }, 6);
    for (const side of [-1, 1]) for (const [y, tilt] of [[-0.062, 0.16], [-0.085, 0], [-0.108, -0.16]] as const) s.box(0.1, 0.007, 0.006, INK, { at: [side * 0.165, y, -0.022], rot: [0, side * 0.42, side * tilt] }, 0);
    return s;
  },
  // 推到額頭上的睡眠眼罩，睫毛長長的
  sleepMask: () => {
    const s = new Shape();
    const y = 0.125;
    for (const side of [-1, 1]) {
      s.ball(0.105, 0.066, 0.024, '#b79bff', { at: [side * 0.082, y, 0.012], rot: [-0.18, side * 0.3, side * -0.1] }, 16);
      s.ring(0.036, 0.007, INK, { at: [side * 0.088, y + 0.012, 0.036], rot: [-0.18, side * 0.3, Math.PI] }, Math.PI);
      for (const i of [-1, 0, 1]) s.box(0.006, 0.02, 0.006, INK, { at: [side * 0.088 + i * 0.024, y - 0.045 + Math.abs(i) * 0.008, 0.037], rot: [-0.18, side * 0.3, i * 0.45] }, 0);
    }
    return bow(s, [0, y + 0.062, 0.03], 0.04, '#ff9ed0');
  },
  // 單邊的黑眼罩和斜斜的綁帶
  eyePatch: () => {
    const s = new Shape();
    plate(s, [[-0.07, 0.045], [-0.066, -0.02], [-0.03, -0.066], [0.03, -0.066], [0.066, -0.02], [0.07, 0.045]], 0.012, '#2c2733', [-0.098, 0.004, 0.006], [0, -0.22, 0]);
    s.ball(0.024, 0.022, 0.006, WHITE, { at: [-0.1, 0.004, 0.022], rot: [0, -0.22, 0] }, 9);
    for (const side of [-1, 1]) s.ball(0.0065, 0.008, 0.005, '#2c2733', { at: [-0.1 + side * 0.009, 0.005, 0.029] }, 6);
    return s.box(0.3, 0.014, 0.008, '#2c2733', { at: [0.075, 0.082, -0.012], rot: [0, 0.18, 0.22] }, 0).box(0.09, 0.014, 0.008, '#2c2733', { at: [-0.2, 0.03, -0.045], rot: [0, -0.7, 0.2] }, 0);
  },
  // 兩片橘子切片，瓣和瓣中間是空的
  orangeGlasses: () => {
    const leaf = '#3fa655';
    const s = new Shape().box(0.05, 0.012, 0.012, leaf, { at: [0, 0.004, 0.004] }, 0.004);
    for (const side of [-1, 1]) {
      const cut = new Shape().ring(0.084, 0.014, '#ff8a1f', { at: O }).ring(0.069, 0.006, '#fff3d6', { at: [0, 0, 0.004] });
      around(8, (a) => cut.box(0.005, 0.07, 0.006, '#fff3d6', { at: O, rot: [0, 0, a] }, 0));
      s.put(cut, { at: [side * 0.105, 0, 0], rot: [0, side * 0.2, 0] });
      s.box(0.01, 0.012, 0.16, leaf, { at: [side * 0.196, 0.006, -0.08], rot: [0, side * -0.12, 0] }, 0.003);
      s.ball(0.03, 0.013, 0.008, leaf, { at: [side * 0.145, 0.092, 0], rot: [0, 0, side * 0.6] }, 8);
    }
    return s;
  },

  // ---------- 背後 ----------
  // 往上翹、尾尖彎一個勾的長尾巴
  catTail: () => {
    const s = new Shape();
    for (let i = 0; i < 30; i++) {
      const k = i / 29;
      const r = 0.038 - k * 0.006;
      s.ball(r, r, r, i > 24 ? WHITE : i % 7 > 4 ? '#c9702a' : '#f6a552', { at: [Math.sin(k * 4.2) * 0.15 + k * 0.1, -0.26 - Math.sin(k * Math.PI) * 0.05 + k * k * 0.5, -0.05 - Math.sin(k * 2.4) * 0.14] }, 9);
    }
    return bow(s, [0.03, -0.24, -0.1], 0.055, '#ff5470', [0, Math.PI, 0]);
  },
  // 背在背上的星星抱枕，會笑
  pillow: () => {
    const p = new Shape();
    around(5, (a) => p.ball(0.085, 0.14, 0.066, '#ffd84d', { at: [Math.sin(a) * 0.11, Math.cos(a) * 0.11, 0], rot: [0, 0, -a] }, 12));
    p.ball(0.125, 0.125, 0.082, '#ffd84d', { at: O }, 16);
    for (const side of [-1, 1]) p.ring(0.022, 0.006, INK, { at: [side * 0.05, 0.008, -0.08], rot: [0, 0, Math.PI] }, Math.PI).ball(0.018, 0.01, 0.006, '#ff9e7a', { at: [side * 0.088, -0.026, -0.072] }, 7);
    p.ring(0.016, 0.005, INK, { at: [0, -0.022, -0.082], rot: [0, 0, Math.PI] }, Math.PI);
    const s = new Shape().put(p, { at: [0, -0.06, -0.09] });
    for (const side of [-1, 1]) s.box(0.024, 0.22, 0.012, '#7ea6ef', { at: [side * 0.08, -0.1, 0.262], rot: [-0.06, 0, 0] }, 0.005);
    return s;
  },
  // 站在頭頂上的鸚鵡（背後的位置會被頭髮擋住）
  parrot: () => {
    const red = '#ff4b4b';
    const p = new Shape().ball(0.06, 0.09, 0.062, red, { at: [0, 0.07, 0], rot: [0.2, 0, 0] }, 14).ball(0.055, 0.052, 0.054, red, { at: [0, 0.18, 0.015] }, 13);
    for (const side of [-1, 1]) {
      p.ball(0.018, 0.078, 0.045, '#ffd23f', { at: [side * 0.056, 0.07, -0.012], rot: [0.35, 0, side * 0.12] }, 10).ball(0.02, 0.052, 0.036, '#3f8ef0', { at: [side * 0.06, 0.035, -0.03], rot: [0.5, 0, side * 0.12] }, 9);
      p.ball(0.022, 0.024, 0.01, WHITE, { at: [side * 0.032, 0.192, 0.056], rot: [0, side * 0.5, 0] }, 9).ball(0.009, 0.011, 0.007, INK, { at: [side * 0.034, 0.192, 0.066] }, 7);
      p.box(0.012, 0.03, 0.012, '#4a3a2c', { at: [side * 0.02, -0.03, 0.02] }, 0);
    }
    p.tube(0.024, 0.004, 0.05, '#ffb02e', { at: [0, 0.135, 0.085], rot: [-0.5, 0, 0] }, 9);
    for (const [x, color] of [[-0.022, '#3f8ef0'], [0, red], [0.022, '#ffd23f']] as const) p.ball(0.014, 0.1, 0.009, color, { at: [x, -0.055, -0.07], rot: [0.55, 0, x * 5] }, 8);
    for (const i of [-1, 0, 1]) p.ball(0.009, 0.034, 0.009, '#ffd23f', { at: [i * 0.012, 0.245, -0.005 - Math.abs(i) * 0.01], rot: [-0.4, 0, i * -0.5] }, 7);
    return new Shape().put(p, { at: [0.03, 0.045, 0.02], rot: [0, 0.2, -0.05], scale: [1.35, 1.35, 1.35] });
  },
  // 背著一支大船錨，繩子繞在肩上
  anchor: () => {
    const steel = '#7f8cab';
    const a = new Shape().tube(0.022, 0.026, 0.36, steel, { at: [0, -0.2, 0] }, 10).ring(0.045, 0.014, steel, { at: [0, 0.2, 0] }).box(0.2, 0.034, 0.03, '#8a5a3a', { at: [0, 0.09, 0] }, 0.01);
    a.ring(0.15, 0.024, steel, { at: [0, -0.07, 0], rot: [0, 0, Math.PI] }, Math.PI);
    for (const side of [-1, 1]) a.tube(0.002, 0.044, 0.075, steel, { at: [side * 0.15, -0.075, 0], rot: [0, 0, side * -0.25], scale: [1, 1, 0.5] }, 4);
    const s = new Shape().put(a, { at: [0, -0.08, -0.06], rot: [0, 0, -0.42] });
    for (let i = 0; i < 9; i++) s.ball(0.017, 0.017, 0.017, i % 2 ? '#e8cf9a' : '#c9a86a', { at: [0.02 + i * 0.012, 0.13 + Math.sin(i * 0.8) * 0.02, -0.06 + i * 0.03] }, 7);
    return s;
  },
  // 斜背的飛天掃帚
  broom: () => {
    const b = new Shape().tube(0.016, 0.018, 0.52, '#8a5a3a', { at: [0, -0.12, 0] }, 8).ball(0.024, 0.024, 0.024, GOLD, { at: [0, 0.41, 0] }, 9);
    around(9, (a, i) => b.tube(0.02, 0.03, 0.2, i % 2 ? '#e8b74a' : '#d09a34', { at: [Math.sin(a) * 0.055, -0.32, Math.cos(a) * 0.055], rot: [Math.cos(a) * -0.18, 0, Math.sin(a) * 0.18] }, 6));
    b.ball(0.055, 0.045, 0.055, '#e8b74a', { at: [0, -0.125, 0] }, 11).ring(0.05, 0.013, '#7a4fd0', { at: [0, -0.115, 0], rot: FLAT });
    bow(b, [0, -0.11, -0.065], 0.055, '#ff7ab8', [0, Math.PI, 0]);
    return new Shape().put(b, { at: [0, -0.05, -0.06], rot: [0, 0, 0.72] });
  },
  // 一大串葡萄背包
  grapes: () => {
    const s = new Shape();
    ([[4, 0.06], [4, 0], [3, -0.06], [2, -0.12], [1, -0.175]] as const).forEach(([n, y], row) => {
      for (let i = 0; i < n; i++) for (const back of [0, 1]) s.ball(0.046, 0.046, 0.046, (i + row + back) % 3 ? '#8a4fd8' : '#a978ec', { at: [(i - (n - 1) / 2) * 0.076, y, -0.045 - back * 0.055] }, 10);
    });
    s.tube(0.012, 0.016, 0.08, '#6a8a3a', { at: [0, 0.09, -0.07], rot: [0, 0, 0.3] }, 7);
    plate(s, [[0, 0], [0.03, -0.05], [0.08, -0.06], [0.14, -0.04], [0.1, 0], [0.11, 0.045], [0.05, 0.05]], 0.012, '#4fae5c', [0.01, 0.12, -0.09], [0.2, 0.2, 0.15]);
    for (const side of [-1, 1]) s.box(0.024, 0.2, 0.012, '#4fae5c', { at: [side * 0.08, -0.1, 0.262], rot: [-0.06, 0, 0] }, 0.005);
    return s;
  },
};
