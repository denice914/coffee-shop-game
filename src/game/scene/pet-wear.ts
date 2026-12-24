// 寵物服裝的外形。每隻寵物的頭、脖子、背大小不同，所以做的時候都照 Fit 的尺寸放大縮小。
import * as THREE from 'three';
import type { PetWearId } from '../petwear.ts';
import { INK, SIDES, WHITE, type Fit } from './pet-parts.ts';
import { Shape } from './shape.ts';
import { around, bow, flower, lathe, plate, star, type Profile } from './tailor.ts';

const GOLD = '#ffc53d';
const FLAT: [number, number, number] = [Math.PI / 2, 0, 0];
const turn = (s: Shape, profile: Profile, color: string, at: [number, number, number] = [0, 0, 0]) => lathe(s, profile, color, 1, at);

/** 披在背上的布：從背脊往兩邊垂下去，arc 是包住多少（弧度），flare 是後面張開多少 */
function drape(s: Shape, { w, h, len }: Fit['back'], color: string, arc: number, { out = 0.02, from = 0.5, long = 1, flare = 1.12 } = {}): Shape {
  const g = new THREE.CylinderGeometry(1, flare, 1, 18, 1, true, Math.PI - arc / 2, arc);
  const depth = len * 2 * long;
  return s.add(g, color, { at: [0, 0, len * from * 2 - depth / 2], rot: FLAT, scale: [w + out, depth, h + out] });
}

/** 繞身體一圈的帶子 */
const girth = (s: Shape, { w, h }: Fit['back'], z: number, color: string, size = 0.075): Shape => s.add(new THREE.TorusGeometry(1, size, 7, 24), color, { at: [0, 0, z], scale: [w + 0.006, h + 0.006, 0.26] });

/** 背上某個角度的位置：0 是背脊，正負往兩邊 */
const onBack = ({ w, h }: Fit['back'], angle: number, z: number, out = 0.02): [number, number, number] => [Math.sin(angle) * (w + out), Math.cos(angle) * (h + out), z];

/** 帽子：原點在頭頂，頭的半寬當作 0.2 */
const HATS: Partial<Record<PetWearId, (s: Shape) => void>> = {
  // 反折的帽沿、直直的羅紋、一顆大毛球
  knitCap(s) {
    turn(s, [[0.118, -0.045], [0.124, 0], [0.108, 0.06], [0.06, 0.105], [0.001, 0.115]], '#5fb7e8');
    around(12, (a) => s.ball(0.013, 0.05, 0.013, '#8fd2f6', { at: [Math.sin(a) * 0.108, 0.035, Math.cos(a) * 0.108], rot: [Math.cos(a) * -0.3, 0, Math.sin(a) * 0.3] }, 6));
    s.ring(0.12, 0.024, WHITE, { at: [0, -0.032, 0], rot: FLAT });
    s.ball(0.042, 0.042, 0.042, WHITE, { at: [0, 0.145, 0] }, 9);
    around(6, (a) => s.ball(0.02, 0.02, 0.02, '#eef6ff', { at: [Math.sin(a) * 0.032, 0.145 + Math.cos(a * 2) * 0.02, Math.cos(a) * 0.032] }, 6));
  },
  // 五個尖角的皇冠，尖端有珠子，裡面紅絨布
  petCrown(s) {
    turn(s, [[0.082, -0.03], [0.086, 0.03], [0.079, 0.03], [0.001, 0.03]], GOLD);
    s.ball(0.07, 0.045, 0.07, '#e8344e', { at: [0, 0.03, 0] }, 11).ring(0.084, 0.013, '#ffdf7a', { at: [0, -0.024, 0], rot: FLAT });
    around(5, (a, i) => {
      const spike = new Shape().tube(0.004, 0.03, 0.07, GOLD, {}, 4).ball(0.014, 0.014, 0.014, i % 2 ? '#5fd3ff' : '#ff6fa8', { at: [0, 0.078, 0] }, 7);
      s.put(spike, { at: [Math.sin(a) * 0.083, 0.022, Math.cos(a) * 0.083], rot: [0, a, 0] });
      s.ball(0.013, 0.016, 0.008, i % 2 ? '#ff6fa8' : '#5fd3ff', { at: [Math.sin(a) * 0.089, 0.0, Math.cos(a) * 0.089], rot: [0, a, 0] }, 7);
    });
  },
  // 寬帽簷、彎掉的尖頂、星星和釦帶
  witchCap(s) {
    turn(s, [[0.165, -0.026], [0.17, -0.016], [0.09, -0.006], [0.001, 0]], '#5a3fa0');
    for (let i = 0; i < 7; i++) s.tube(0.078 - i * 0.0115, 0.088 - i * 0.0115, 0.036, '#5a3fa0', { at: [Math.max(0, i - 2) ** 1.7 * 0.008, -0.01 + i * 0.03, 0], rot: [0, 0, Math.max(0, i - 2) * -0.16] }, 12);
    s.ring(0.088, 0.013, '#ffb52e', { at: [0, 0.006, 0], rot: FLAT }).box(0.04, 0.036, 0.012, GOLD, { at: [0, -0.012, 0.09] }, 0.004).box(0.02, 0.018, 0.014, '#5a3fa0', { at: [0, -0.003, 0.091] }, 0);
    star(s, [0.128, 0.165, -0.006], 0.026, '#ffe27a');
    for (const [x, y, z] of [[-0.05, 0.05, 0.055], [0.035, 0.085, 0.045]] as const) star(s, [x, y, z], 0.014, '#ffe27a', [-0.3, x * 6, 0]);
  },
  // 編織草帽，旁邊一朵向日葵
  sunHat(s) {
    turn(s, [[0.175, -0.03], [0.178, -0.018], [0.095, -0.004], [0.09, 0.045], [0.06, 0.07], [0.001, 0.075]], '#f0cf7e');
    for (const r of [0.115, 0.14, 0.165]) s.ring(r, 0.005, '#d8ae52', { at: [0, -0.008 - (r - 0.09) * 0.18, 0], rot: FLAT });
    s.ring(0.094, 0.012, '#ff6b5e', { at: [0, 0.008, 0], rot: FLAT });
    const sun = new Shape();
    around(10, (a) => sun.ball(0.011, 0.024, 0.006, '#ffc21f', { at: [Math.sin(a) * 0.032, Math.cos(a) * 0.032, 0], rot: [0, 0, -a] }, 6));
    s.put(sun.ball(0.021, 0.021, 0.012, '#7a4a24', { at: [0, 0, 0.004] }, 8), { at: [0.072, 0.03, 0.07], rot: [-0.3, 0.75, 0] });
    for (const side of SIDES) s.ball(0.022, 0.006, 0.012, '#5fbf5c', { at: [0.072 + side * 0.026, 0.002, 0.082 - side * 0.018], rot: [0.3, 0.7, 0] }, 6);
  },
  // 圓頂帽上兩顆凸凸的大眼睛和一張笑嘴
  frogCap(s) {
    turn(s, [[0.13, -0.05], [0.134, 0], [0.108, 0.062], [0.05, 0.092], [0.001, 0.097]], '#6cc24a');
    for (const side of SIDES) {
      s.ball(0.043, 0.045, 0.04, '#6cc24a', { at: [side * 0.068, 0.092, 0.03] }, 11).ball(0.029, 0.032, 0.018, WHITE, { at: [side * 0.068, 0.096, 0.058] }, 9).ball(0.014, 0.018, 0.008, INK, { at: [side * 0.066, 0.096, 0.074] }, 7);
      s.ball(0.02, 0.012, 0.008, '#ff9db5', { at: [side * 0.085, 0.022, 0.1], rot: [-0.2, side * 0.7, 0] }, 7);
    }
    s.ring(0.05, 0.007, '#3d8a2c', { at: [0, 0.045, 0.112], rot: [-0.25, 0, Math.PI] }, Math.PI);
  },
  // 高高蓬蓬的廚師帽
  petChef(s) {
    s.tube(0.09, 0.086, 0.075, WHITE, { at: [0, -0.035, 0] }, 18);
    around(9, (a) => s.box(0.006, 0.066, 0.004, '#d9e2ea', { at: [Math.sin(a) * 0.09, -0.03, Math.cos(a) * 0.09], rot: [0, a, 0] }, 0));
    around(7, (a) => s.ball(0.05, 0.045, 0.05, WHITE, { at: [Math.sin(a) * 0.066, 0.078, Math.cos(a) * 0.066] }, 9));
    s.ball(0.066, 0.05, 0.066, '#f7fbff', { at: [0, 0.105, 0] }, 11);
    s.ball(0.016, 0.014, 0.008, '#ff6b5e', { at: [-0.012, 0.0, 0.09] }, 7).ball(0.016, 0.014, 0.008, '#ff6b5e', { at: [0.012, 0.0, 0.09] }, 7);
  },
  // 花編成的一圈，後面垂兩條緞帶
  flowerRing(s) {
    s.ring(0.12, 0.013, '#6fbf5a', { at: [0, -0.03, 0], rot: FLAT });
    around(9, (a, i) => {
      flower(s, [Math.sin(a) * 0.124, -0.018, Math.cos(a) * 0.124], i % 3 ? 0.026 : 0.034, ['#ff8fb8', WHITE, '#ffd45c'][i % 3]!, [-0.5 * Math.cos(a), a, 0]);
      s.ball(0.02, 0.006, 0.011, '#8fd070', { at: [Math.sin(a + 0.35) * 0.128, -0.026, Math.cos(a + 0.35) * 0.128], rot: [0, a, 0.4] }, 6);
    });
    for (const side of SIDES) s.box(0.02, 0.11, 0.006, '#ffb3cf', { at: [side * 0.022, -0.135, -0.135], rot: [0.12, 0, side * 0.18] }, 0.002);
  },
};

/** 脖子：s 是繞脖子的一圈（r 是粗細），f 是掛在胸前的，原點在胸口最前面 */
const NECKS: Partial<Record<PetWearId, (s: Shape, f: Shape, r: number) => void>> = {
  // 繞兩圈的粗毛線，一端垂到胸前，有流蘇
  longScarf(s, f, r) {
    s.ring(r + 0.01, 0.032, '#ff6b5e', { at: [0, -0.012, 0], rot: FLAT }).ring(r + 0.004, 0.028, '#ff8a7a', { at: [0, 0.03, 0], rot: [Math.PI / 2 + 0.12, 0, 0] });
    f.ball(0.04, 0.036, 0.03, '#ff6b5e', { at: [0.05, 0, 0.02] }, 9);
    for (let i = 0; i < 5; i++) f.box(0.064 - i * 0.002, 0.034, 0.022, i % 2 ? WHITE : '#ff6b5e', { at: [0.062 + i * 0.004, -0.05 - i * 0.032, 0.034 - i * 0.004], rot: [0.06, 0.1, 0.12] }, 0.007);
    for (let i = -2; i <= 2; i++) f.tube(0.005, 0.005, 0.03, '#ff8a7a', { at: [0.082 + i * 0.012, -0.2, 0.014] }, 5);
  },
  // 比臉還大的蝴蝶結
  bigBow(s, f, r) {
    s.ring(r, 0.014, '#ff5c9a', { rot: FLAT });
    bow(f, [0, -0.012, 0.028], 0.085, '#ff5c9a');
    for (const side of SIDES) f.ball(0.012, 0.012, 0.006, WHITE, { at: [side * 0.062, -0.006, 0.05] }, 6).ball(0.01, 0.01, 0.006, WHITE, { at: [side * 0.036, 0.012, 0.048] }, 6);
  },
  // 皮項圈、鉚釘，胸前一顆大鈴鐺
  goldBell(s, f, r) {
    turn(s, [[r + 0.012, -0.016], [r + 0.016, 0], [r + 0.012, 0.016]], '#c93a4a');
    around(10, (a) => (Math.cos(a) > 0.9 ? s : s.ball(0.009, 0.009, 0.006, '#ffe9a8', { at: [Math.sin(a) * (r + 0.017), 0, Math.cos(a) * (r + 0.017)], rot: [0, a, 0] }, 6)));
    f.ball(0.05, 0.05, 0.046, GOLD, { at: [0, -0.052, 0.026] }, 13).ring(0.049, 0.007, '#e09a1c', { at: [0, -0.052, 0.026], rot: FLAT }).ball(0.01, 0.01, 0.006, INK, { at: [0, -0.072, 0.066] }, 6).box(0.007, 0.024, 0.006, INK, { at: [0, -0.098, 0.058] }, 0);
    f.ring(0.014, 0.006, GOLD, { at: [0, 0.002, 0.026] });
  },
  // 兩層波浪荷葉邊，中間一顆寶石
  ruffle(s, f, r) {
    around(16, (a, i) => {
      s.ball(0.034, 0.013, 0.05, i % 2 ? WHITE : '#d9efff', { at: [Math.sin(a) * (r + 0.03), -0.018, Math.cos(a) * (r + 0.03)], rot: [i % 2 ? 0.35 : 0.15, a, 0] }, 7);
      s.ball(0.024, 0.011, 0.034, '#a9d8ff', { at: [Math.sin(a + 0.2) * (r + 0.016), 0.012, Math.cos(a + 0.2) * (r + 0.016)], rot: [0.1, a, 0] }, 6);
    });
    s.ring(r + 0.002, 0.012, '#5f9fe0', { at: [0, 0.018, 0], rot: FLAT });
    f.ball(0.024, 0.028, 0.016, '#ff6fa8', { at: [0, 0, 0.05] }, 9).ball(0.03, 0.034, 0.01, GOLD, { at: [0, 0, 0.044] }, 9);
  },
  // 白襯衫領子加條紋領帶
  necktie(s, f, r) {
    s.ring(r, 0.016, WHITE, { rot: FLAT });
    for (const side of SIDES) plate(f, [[0, 0.02], [side * 0.075, 0.012], [side * 0.052, -0.042]], 0.01, WHITE, [side * 0.006, 0, 0.012], [0, side * 0.35, 0]);
    f.ball(0.02, 0.022, 0.014, '#2f5fb8', { at: [0, -0.014, 0.028] }, 8);
    plate(f, [[-0.014, 0], [0.014, 0], [0.036, -0.135], [0, -0.17], [-0.036, -0.135]], 0.012, '#3f7bd9', [0, -0.03, 0.018], [0.05, 0, 0]);
    for (let i = 0; i < 3; i++) f.box(0.042 + i * 0.011, 0.01, 0.014, '#ffd45c', { at: [0, -0.085 - i * 0.034, 0.026], rot: [0, 0, 0.4] }, 0);
  },
};

/** 背上：原點在身體中心軸，y = h 是背脊，+z 朝頭 */
const BACKS: Partial<Record<PetWearId, (s: Shape, fit: Fit['back']) => void>> = {
  // 從脖子披到尾巴，往後張開，背上一顆大星星
  heroCape(s, f) {
    drape(s, f, '#e8344e', 3.5, { out: 0.022, from: 0.42, long: 0.98, flare: 1.2 });
    const back = f.len * (0.84 - 1.96);
    for (let i = -4; i <= 4; i++) s.ball(0.034, 0.02, 0.02, GOLD, { at: [Math.sin(i * 0.4) * (f.w + 0.022) * 1.2, Math.cos(i * 0.4) * (f.h + 0.022) * 1.2, back] }, 7);
    s.add(new THREE.TorusGeometry(1, 0.085, 7, 24, 3.5).rotateZ(Math.PI / 2 - 1.75), GOLD, { at: [0, 0, f.len * 0.84], scale: [f.w + 0.022, f.h + 0.022, 0.24] });
    star(s, [0, f.h * 1.13 + 0.03, -f.len * 0.25], Math.min(0.075, f.w * 0.42), '#ffe27a', [-Math.PI / 2, 0, Math.PI]);
  },
  // 圓角書包：前袋、掀蓋、兩條背帶、掛著小熊吊飾
  dayPack(s, f) {
    const k = Math.min(1, Math.max(0.62, f.w / 0.19));
    girth(s, f, f.len * 0.28, '#ffcf5a');
    girth(s, f, -f.len * 0.3, '#ffcf5a');
    const pack = new Shape().box(0.21, 0.15, 0.19, '#ff8a3d', {}, 0.045).box(0.215, 0.05, 0.196, '#ffb04d', { at: [0, 0.11, 0] }, 0.024).box(0.14, 0.075, 0.05, '#ffb04d', { at: [0, 0.012, -0.105] }, 0.02);
    pack.box(0.035, 0.04, 0.02, '#fff3cf', { at: [0, 0.085, -0.1] }, 0.005).ring(0.026, 0.007, '#c9602a', { at: [0, 0.165, 0], rot: [0, 0, 0] }, Math.PI);
    for (const side of SIDES) pack.box(0.03, 0.09, 0.1, '#e8742a', { at: [side * 0.108, 0.012, 0] }, 0.012);
    pack.ball(0.024, 0.024, 0.02, '#c98d54', { at: [0.13, 0.05, -0.05] }, 8).ball(0.01, 0.01, 0.008, '#c98d54', { at: [0.124, 0.074, -0.05] }, 6).ball(0.01, 0.01, 0.008, '#c98d54', { at: [0.14, 0.074, -0.05] }, 6);
    s.put(pack, { at: [0, f.h - 0.012, 0], scale: [k, k, k] });
  },
  // 三層羽毛的翅膀往上展開，加一圈小光環帶子
  angelWings(s, f) {
    girth(s, f, f.len * 0.25, '#ffe9a8');
    const k = Math.max(0.7, Math.min(1.1, f.w / 0.18));
    for (const side of SIDES) {
      const wing = new Shape();
      ([[5, 0.13, 0.03, WHITE], [4, 0.1, 0.0, '#f1f6ff'], [3, 0.07, -0.02, '#dfeaff']] as const).forEach(([n, long, y, color], row) => {
        for (let i = 0; i < n; i++) wing.ball(0.024, long * (1 - i * 0.09), 0.012, color, { at: [side * (0.045 + i * 0.036), y + long * 0.8 - i * 0.022, -0.012 * row - i * 0.012], rot: [-0.25, 0, side * -(0.18 + i * 0.3)] }, 8);
      });
      s.put(wing.ball(0.035, 0.03, 0.03, WHITE, { at: [side * 0.03, 0.01, 0] }, 8), { at: [side * f.w * 0.3, f.h, f.len * 0.12], scale: [k, k, k] });
    }
  },
  // 綠色背心加一排由大到小的三角背板
  dinoSpikes(s, f) {
    drape(s, f, '#5bbf6a', 3.3, { out: 0.018, from: 0.4, long: 0.86, flare: 1.02 });
    for (let i = 0; i < 6; i++) {
      const size = [0.05, 0.075, 0.09, 0.082, 0.062, 0.042][i]!;
      const z = f.len * (0.66 - i * 0.27);
      s.add(new THREE.CylinderGeometry(0.002, size * 0.62, size * 1.35, 4).translate(0, size * 0.67, 0), i % 2 ? '#ff9a3d' : '#ffb84d', { at: [0, f.h + 0.012, z], scale: [0.34, 1, 1], rot: [-0.25, 0, 0] });
    }
    for (const side of SIDES) for (const [a, z] of [[0.7, 0.35], [1.05, -0.1], [0.7, -0.5]] as const) s.ball(0.028, 0.012, 0.028, '#a6e08a', { at: onBack(f, side * a, z * f.len, 0.02), rot: [0, 0, side * -a] }, 8);
  },
  // 兩邊各一條胖胖的麵包，中間擠上黃芥末
  hotdogBun(s, f) {
    for (const side of SIDES) {
      s.ball(0.075, f.h * 0.78, f.len * 1.12, '#e8a95a', { at: [side * (f.w + 0.028), 0, -f.len * 0.08] }, 14);
      s.ball(0.05, f.h * 0.6, f.len * 0.98, '#fff0cc', { at: [side * (f.w - 0.004), f.h * 0.16, -f.len * 0.08] }, 12);
      for (let i = 0; i < 6; i++) s.ball(0.008, 0.012, 0.006, '#fff6df', { at: [side * (f.w + 0.098 - Math.abs(i - 2.5) * 0.006), f.h * (0.12 + (i % 2) * 0.24), f.len * (0.6 - i * 0.26)], rot: [0.5, 0, 0] }, 5);
    }
    for (let i = 0; i < 13; i++) s.ball(0.024, 0.016, 0.028, '#ffcf2e', { at: [Math.sin(i * 1.25) * f.w * 0.42, f.h + 0.008, f.len * (0.66 - i * 0.115)] }, 7);
  },
  // 花邊毯子、小馬鞍、兩側的皮袋
  saddleBags(s, f) {
    drape(s, f, '#3f8fc9', 2.7, { out: 0.014, from: 0.33, long: 0.62, flare: 1 });
    drape(s, f, '#ffd45c', 2.76, { out: 0.018, from: 0.33, long: 0.07, flare: 1 });
    drape(s, f, '#ffd45c', 2.76, { out: 0.018, from: -0.22, long: 0.07, flare: 1 });
    girth(s, f, f.len * 0.05, '#7a4a2a');
    const y = f.h + 0.012;
    s.ball(f.w * 0.5, 0.034, 0.1, '#a8602c', { at: [0, y + 0.008, 0] }, 12).ball(f.w * 0.44, 0.045, 0.024, '#8a4b22', { at: [0, y + 0.035, -0.085] }, 9).tube(0.012, 0.016, 0.045, '#8a4b22', { at: [0, y + 0.02, 0.075] }, 8).ball(0.02, 0.013, 0.02, '#c98242', { at: [0, y + 0.068, 0.075] }, 8);
    for (const side of SIDES) {
      const [x, by] = onBack(f, side * 1.38, 0, 0.034);
      s.box(0.05, 0.11, 0.13, '#c98242', { at: [x, by - 0.085, -f.len * 0.08], rot: [0, 0, side * -0.12] }, 0.018).box(0.056, 0.05, 0.136, '#a8602c', { at: [x, by - 0.018, -f.len * 0.08], rot: [0, 0, side * -0.12] }, 0.014).ball(0.012, 0.014, 0.012, GOLD, { at: [x + side * 0.028, by - 0.03, -f.len * 0.08] }, 7);
    }
  },
};

export const hatShape = (id: PetWearId): Shape => {
  const s = new Shape();
  HATS[id]!(s);
  return s;
};
export const neckShape = (id: PetWearId, { r, tilt, size }: Fit['neck']): Shape => {
  const s = new Shape();
  const front = new Shape();
  NECKS[id]!(s, front, r / size);
  // 項圈最前面剛好碰到胸口
  return new Shape().put(s, { at: [0, r * Math.sin(tilt), -r * Math.cos(tilt)], rot: [tilt, 0, 0], scale: [size, size, size] }).put(front, { rot: [-0.12, 0, 0], scale: [size, size, size] });
};
export const backShape = (id: PetWearId, fit: Fit['back']): Shape => {
  const s = new Shape();
  BACKS[id]!(s, fit);
  return s;
};
