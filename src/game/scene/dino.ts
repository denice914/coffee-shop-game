// 第二十一套家具：恐龍樂園。劍龍背板、化石骨架、石器、暴龍、火山、琥珀和長頸龍，每件外形都不同。
import type { DinoKind } from '../furniture.ts';
import { WHITE, disc, ring, type Build } from './parts.ts';
import { diningSet, seatSet, type DiningLook, type SeatLook } from './seats.ts';
import { Shape } from './shape.ts';

const LIME = '#8ad86b';
const DINO = '#5aae6a';
const TEAL = '#3a9a9a';
const BONE = '#f3ead2';
const STONE = '#9a9088';
const DARKSTONE = '#6b625c';
const LAVA = '#ff6a2a';
const AMBER = '#f5a623';
const EARTH = '#a0703a';
const FERN = '#3f9a4a';
const INK = '#2a2a33';

/** 一片蕨葉：中間一根梗，兩邊一對對小葉，越往上越小 */
function fernLeaf(length: number, color = FERN): Shape {
  const f = new Shape().tube(0.012, 0.016, length, '#3a7a3a', {}, 5);
  for (let k = 1; k < 8; k++) for (const side of [-1, 1]) f.ball(0.07 - k * 0.006, 0.018, 0.012, color, { at: [side * (0.06 - k * 0.004), (k / 8) * length, 0], rot: [0, 0, side * 0.5] }, 6);
  return f;
}

/** 一根骨頭：兩頭各兩顆圓球 */
function bone(s: Shape, length: number, r: number, at: [number, number, number], rot: [number, number, number]): void {
  const b = new Shape().tube(r, r, length, BONE, {}, 8);
  for (const y of [0, length]) for (const side of [-1, 1]) b.ball(r * 1.5, r * 1.5, r * 1.5, BONE, { at: [side * r * 1.1, y, 0] }, 8);
  s.put(b, { at, rot });
}

// ---------- 座位 ----------

const STEGO_SEAT: SeatLook = {
  forms: { rug: 'leaf', table: 'stump', stool: 'stump', arm: 'balls' },
  rug: [LIME, DINO], frame: DINO, cushion: LIME, arm: DINO, top: EARTH, edge: '#7a5028', leg: EARTH, stool: DINO,
  back(s) {
    // 綠色劍龍背當靠背：一排橘色背板從低到高再到低，尾巴尖尖往後
    s.ball(0.25, 0.55, 0.95, DINO, { at: [-0.45, 0.4, 0] }, 18);
    for (let i = 0; i < 6; i++) {
      const z = -0.7 + i * 0.28;
      const h = 0.25 + Math.sin(((i + 0.5) / 6) * Math.PI) * 0.25;
      s.tube(0.001, 0.16, h, i % 2 ? AMBER : LAVA, { at: [-0.45, 0.85 + Math.sin(((i + 0.5) / 6) * Math.PI) * 0.1, z], scale: [0.35, 1, 1] }, 4);
    }
    for (let k = 0; k < 4; k++) s.ball(0.05 + k * 0.01, 0.025, 0.025, BONE, { at: [-0.45, 0.8 - k * 0.05, -1.0 - k * 0.04], rot: [0, 0, 0.6] }, 6);
    for (let i = 0; i < 5; i++) s.ball(0.06, 0.04, 0.06, LIME, { at: [-0.25, 0.5 + (i % 2) * 0.2, -0.6 + i * 0.3] }, 8);
  },
  center: () => new Shape().ball(0.05, 0.065, 0.05, BONE, { at: [0, 0.06, 0] }, 10).ball(0.012, 0.012, 0.012, DINO, { at: [0.02, 0.09, 0.04] }, 5).ball(0.015, 0.012, 0.015, DINO, { at: [-0.02, 0.05, 0.04] }, 5),
};

const FOSSIL_SEAT: SeatLook = {
  forms: { rug: 'square', table: 'drum', stool: 'round', arm: 'log' },
  rug: [EARTH, BONE], frame: EARTH, cushion: AMBER, arm: STONE, top: STONE, edge: DARKSTONE, leg: DARKSTONE, stool: STONE,
  back(s) {
    // 一副白色恐龍骨架：長長的脊椎、一根根彎彎的肋骨、一端是骨頭頭骨
    s.box(0.2, 0.55, 1.6, EARTH, { at: [-0.45, 0.25, 0] }, 0.06);
    for (let i = 0; i < 12; i++) s.ball(0.06, 0.06, 0.05, BONE, { at: [-0.45, 1.3 + Math.sin(i * 0.25) * 0.05, -0.8 + i * 0.14] }, 8);
    for (let i = 0; i < 6; i++) s.ring(0.38, 0.025, BONE, { at: [-0.45, 1.25, -0.5 + i * 0.18], rot: [0, Math.PI / 2, Math.PI], scale: [1, 1 - Math.abs(i - 2.5) * 0.08, 1] }, Math.PI);
    const skull = new Shape().ball(0.13, 0.12, 0.2, BONE, {}, 12).box(0.18, 0.08, 0.22, BONE, { at: [0, -0.1, 0.1] }, 0.03);
    skull.ball(0.04, 0.04, 0.03, INK, { at: [0.08, 0.03, 0.05] }, 6).ball(0.04, 0.04, 0.03, INK, { at: [-0.08, 0.03, 0.05] }, 6);
    for (let k = 0; k < 4; k++) skull.tube(0.012, 0.001, 0.04, WHITE, { at: [-0.06 + k * 0.04, -0.1, 0.2], rot: [Math.PI, 0, 0] }, 4);
    s.put(skull, { at: [-0.45, 1.35, 1.0] });
  },
  center: () => new Shape().tube(0.05, 0.06, 0.03, STONE, {}, 8).ball(0.035, 0.02, 0.035, AMBER, { at: [0, 0.04, 0] }, 8),
};

const STONE_DINING: DiningLook = {
  forms: { rug: 'round', table: 'stump' },
  rug: [STONE, LIME], top: STONE, edge: DARKSTONE, leg: DARKSTONE,
  chair(s) {
    // 石頭椅：圓扁的石墩，後面立一塊斜斜的大石板，綁著豹紋墊子
    s.tube(0.27, 0.3, 0.38, STONE, {}, 9).ball(0.27, 0.06, 0.27, '#aaa098', { at: [0, 0.38, 0] }, 10);
    s.ball(0.24, 0.04, 0.24, AMBER, { at: [0, 0.43, 0] }, 12);
    for (const [x, z] of [[0.05, 0.1], [-0.1, -0.08], [0.12, -0.12]] as const) s.ball(0.03, 0.01, 0.03, '#7a4a1a', { at: [x, 0.465, z] }, 6);
    s.box(0.14, 0.75, 0.55, DARKSTONE, { at: [-0.23, 0.3, 0], rot: [0, 0, 0.12] }, 0.08);
    s.ball(0.03, 0.03, 0.03, LIME, { at: [-0.12, 0.85, 0.15] }, 5).ball(0.05, 0.025, 0.04, LIME, { at: [-0.13, 0.92, -0.1] }, 6);
  },
  center: () => new Shape().ball(0.06, 0.04, 0.05, DARKSTONE, {}, 7).tube(0.012, 0.012, 0.12, '#a07040', { at: [0.02, 0.02, 0], rot: [0, 0, -0.9] }, 5),
};

const REX_DINING: DiningLook = {
  forms: { rug: 'leaf', table: 'drum' },
  rug: [TEAL, LIME], top: EARTH, edge: TEAL, leg: TEAL,
  chair(s) {
    // 暴龍頭椅背：大嘴巴張開露出白牙，兩隻小眼睛，坐墊是綠色鱗片
    s.tube(0.25, 0.27, 0.42, TEAL, {}, 14).tube(0.26, 0.26, 0.06, LIME, { at: [0, 0.42, 0] }, 14);
    const head = new Shape();
    head.ball(0.2, 0.3, 0.3, TEAL, { at: [0, 0.25, 0] }, 14);
    head.box(0.25, 0.14, 0.5, TEAL, { at: [0.08, 0.08, 0] }, 0.06);
    head.box(0.24, 0.08, 0.44, '#d84a5a', { at: [0.1, 0.18, 0] }, 0.03);
    for (let k = 0; k < 6; k++) head.tube(0.02, 0.001, 0.05, WHITE, { at: [0.2, 0.22, -0.2 + k * 0.08], rot: [Math.PI, 0, 0] }, 4);
    for (let k = 0; k < 6; k++) head.tube(0.02, 0.001, 0.05, WHITE, { at: [0.2, 0.18, -0.2 + k * 0.08] }, 4);
    for (const z of [-0.15, 0.15]) head.ball(0.04, 0.05, 0.04, WHITE, { at: [0.1, 0.48, z] }, 8).ball(0.02, 0.025, 0.02, INK, { at: [0.13, 0.48, z] }, 6);
    for (let i = 0; i < 4; i++) head.tube(0.001, 0.05, 0.08, LIME, { at: [-0.12, 0.45 + i * 0.05, -0.12 + i * 0.08], rot: [0, 0, 0.8] }, 4);
    s.put(head, { at: [-0.22, 0.45, 0] });
  },
  center: () => {
    const c = new Shape();
    for (let i = 0; i < 3; i++) c.ball(0.03, 0.04, 0.03, i % 2 ? BONE : '#c8e0b0', { at: [-0.03 + i * 0.03, 0.04, (i % 2) * 0.02] }, 8);
    return c.tube(0.06, 0.05, 0.02, FERN, {}, 10);
  },
};

// ---------- 全部 20 件 ----------

export const DINO_MODELS: Record<DinoKind, Build> = {
  stegoSeat: (s) => seatSet(s, STEGO_SEAT),
  fossilSeat: (s) => seatSet(s, FOSSIL_SEAT),
  stoneDining: (s) => diningSet(s, STONE_DINING),
  rexDining: (s) => diningSet(s, REX_DINING),

  footprintRug(s) {
    // 沙色毯子上一串三趾大腳印，一左一右往前走
    s.box(2.3, 0.02, 1.6, '#e8cf9a', {}, 0.03);
    for (let i = 0; i < 4; i++) {
      const x = -0.85 + i * 0.55;
      const z = i % 2 ? 0.3 : -0.3;
      disc(s, 0.16, 0.12, DINO, x, z, 0.03);
      for (const a of [-0.5, 0, 0.5]) s.tube(0.04, 0.001, 0.2, DINO, { at: [x + 0.12 + Math.cos(a) * 0.05, 0.015, z + Math.sin(a) * 0.12], rot: [0, -a, -Math.PI / 2] }, 6);
    }
  },
  lavaRug(s) {
    // 一塊塊深色石板拼成圓形，縫裡流著發亮的熔岩
    disc(s, 1.08, 1.08, LAVA, 0, 0, 0.02);
    ring(7, (a) => s.tube(0.34, 0.34, 0.035, DARKSTONE, { at: [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], rot: [0, a, 0] }, 6));
    s.tube(0.36, 0.36, 0.035, STONE, {}, 6);
    for (const [x, z] of [[0.3, 0.75], [-0.5, -0.4], [0.7, -0.3]] as const) disc(s, 0.06, 0.06, AMBER, x, z, 0.03);
  },

  giantFern(s) {
    // 石盆裡長著一大叢蕨類，葉子往四面八方垂下來
    s.tube(0.32, 0.26, 0.3, STONE, {}, 9).tube(0.33, 0.33, 0.04, DARKSTONE, { at: [0, 0.28, 0] }, 9);
    ring(10, (a, i) => s.put(fernLeaf(0.9 + (i % 3) * 0.2), { at: [Math.cos(a) * 0.08, 0.3, Math.sin(a) * 0.08], rot: [Math.sin(a) * (0.6 + (i % 2) * 0.4), 0, -Math.cos(a) * (0.6 + (i % 2) * 0.4)] }));
    for (let i = 0; i < 3; i++) s.ring(0.05, 0.015, LIME, { at: [Math.cos(i * 2) * 0.05, 0.4 + i * 0.05, Math.sin(i * 2) * 0.05] }, Math.PI * 1.5);
  },
  cycad(s) {
    // 菱格紋的粗短樹幹，頂上一圈硬硬的羽狀葉，中間一顆毬果
    s.tube(0.28, 0.24, 0.2, EARTH, {}, 12);
    for (let k = 0; k < 5; k++) s.tube(0.15 - k * 0.006, 0.16 - k * 0.006, 0.14, k % 2 ? '#8a6a3a' : '#7a5a2a', { at: [0, 0.2 + k * 0.13, 0], rot: [0, k * 0.4, 0] }, 7);
    ring(9, (a) => s.put(fernLeaf(0.7, '#4a8a3a'), { at: [0, 0.85, 0], rot: [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1] }));
    s.ball(0.08, 0.12, 0.08, AMBER, { at: [0, 0.92, 0] }, 10);
  },

  volcanoLamp(s, glow) {
    // 小火山：灰色山坡往上收，山頂冒著發光的熔岩，旁邊流下一條
    s.tube(0.15, 0.4, 0.85, DARKSTONE, {}, 10);
    s.tube(0.17, 0.17, 0.08, STONE, { at: [0, 0.85, 0] }, 10);
    glow.ball(0.14, 0.1, 0.14, LAVA, { at: [0, 0.92, 0] }, 12);
    for (const [y, r] of [[1.08, 0.1], [1.2, 0.07]] as const) glow.ball(r, r, r, AMBER, { at: [0.03, y, 0] }, 8);
    for (let k = 0; k < 5; k++) glow.ball(0.05, 0.04, 0.04, LAVA, { at: [0.12 + k * 0.045, 0.75 - k * 0.15, 0.1 + k * 0.01] }, 6);
  },
  amberLamp(s, glow) {
    // 樹枝立燈，頂上是一大顆琥珀，裡面封著一隻小蚊子
    s.tube(0.2, 0.24, 0.06, EARTH, {}, 10);
    const branch = new Shape().tube(0.04, 0.06, 0.8, '#7a5028', {}, 8);
    branch.tube(0.03, 0.04, 0.6, '#7a5028', { at: [0, 0.75, 0], rot: [0, 0, 0.2] }, 8).tube(0.02, 0.025, 0.25, '#7a5028', { at: [0, 0.55, 0], rot: [0, 0, -0.8] }, 6);
    s.put(branch, { at: [0, 0.06, 0] });
    glow.ball(0.17, 0.22, 0.15, AMBER, { at: [-0.08, 1.55, 0] }, 12);
    s.ball(0.025, 0.015, 0.015, INK, { at: [-0.08, 1.55, 0.13] }, 6);
    for (const side of [-1, 1]) s.box(0.04, 0.003, 0.015, '#666666', { at: [-0.08 + side * 0.025, 1.56, 0.13], rot: [0, 0, side * 0.4] }, 0);
  },

  boneShelf(s, _glow, deco) {
    // 兩根大骨頭當柱子，中間架著三塊石板
    for (const x of [-0.55, 0.55]) bone(s, 1.6, 0.06, [x, 0.12, 0], [0, 0, 0]);
    s.box(1.3, 0.1, 0.55, DARKSTONE, {}, 0.04);
    for (const y of [0.65, 1.2]) s.box(1.25, 0.06, 0.52, STONE, { at: [0, y - 0.06, 0] }, 0.03);
    s.box(1.35, 0.08, 0.56, STONE, { at: [0, 1.75, 0] }, 0.03);
    s.box(1.1, 1.7, 0.04, '#e8cf9a', { at: [0, 0.05, -0.25] }, 0.01);
    for (const [x, y] of [[-0.3, 0.35], [0.25, 1.4]] as const) s.ball(0.08, 0.04, 0.005, '#d8bf8a', { at: [x, y, -0.225] }, 8);
    deco.ball(0.09, 0.12, 0.09, BONE, { at: [0, 0.2, 0] }, 10).ball(0.06, 0.05, 0.06, AMBER, { at: [0.15, 0.68, 0] }, 8).ball(0.08, 0.05, 0.08, DINO, { at: [-0.1, 1.24, 0] }, 8);
  },
  rockStall(s, _glow, deco) {
    // 大石塊疊成的攤子，頂上一塊平平的石板，旁邊長著小蕨葉
    for (const [x, z, r, h] of [[-0.35, 0, 0.32, 0.8], [0.35, 0, 0.32, 0.75], [0, 0.1, 0.3, 0.9]] as const) s.tube(r, r + 0.05, h, x === 0 ? STONE : DARKSTONE, { at: [x, 0, z] }, 7);
    s.box(1.3, 0.12, 0.66, STONE, { at: [0, 0.92, 0] }, 0.05);
    s.put(fernLeaf(0.5), { at: [0.55, 0, 0.25], rot: [0.3, 0, -0.4] });
    s.put(fernLeaf(0.4), { at: [-0.55, 0, 0.25], rot: [0.2, 0, 0.5] });
    deco.ball(0.1, 0.08, 0.1, LIME, { at: [0, 1.08, 0] }, 10);
  },

  babyDino(s) {
    // 剛從蛋殼裡爬出來的恐龍寶寶：大頭、小手，頭上還頂著半片蛋殼
    s.tube(0.22, 0.17, 0.16, BONE, {}, 12);
    for (let i = 0; i < 8; i++) s.tube(0.001, 0.04, 0.07, BONE, { at: [Math.cos(i * 0.8) * 0.2, 0.16, Math.sin(i * 0.8) * 0.2] }, 4);
    s.ball(0.16, 0.17, 0.15, LIME, { at: [0, 0.3, 0] }, 14);
    s.ball(0.17, 0.15, 0.15, LIME, { at: [0.05, 0.55, 0] }, 14);
    s.ball(0.08, 0.07, 0.1, '#c8f0b0', { at: [0.17, 0.5, 0] }, 10);
    for (const z of [-0.07, 0.07]) {
      s.ball(0.035, 0.04, 0.03, WHITE, { at: [0.17, 0.6, z] }, 8).ball(0.02, 0.025, 0.02, INK, { at: [0.2, 0.6, z] }, 6);
      s.ball(0.03, 0.06, 0.03, LIME, { at: [0.13, 0.32, z * 1.8], rot: [z * 6, 0, -0.6] }, 6);
    }
    s.ball(0.12, 0.06, 0.12, BONE, { at: [0.02, 0.7, 0], rot: [0, 0, 0.3] }, 10);
    s.tube(0.04, 0.02, 0.2, LIME, { at: [-0.14, 0.24, 0], rot: [0, 0, 1.4] }, 8);
  },
  longNeck(s) {
    // 長頸龍：圓滾滾的身體朝前，長脖子高高往上，四隻粗腳，小尾巴往後
    s.ball(0.32, 0.3, 0.5, TEAL, { at: [0, 0.65, -0.1] }, 18);
    s.ball(0.24, 0.18, 0.4, '#7ad0c8', { at: [0, 0.55, -0.1] }, 14);
    for (const [x, z] of [[-0.18, -0.4], [0.18, -0.4], [-0.18, 0.2], [0.18, 0.2]] as const) s.tube(0.09, 0.1, 0.5, TEAL, { at: [x, 0, z] }, 10);
    for (let k = 0; k < 7; k++) s.ball(0.12 - k * 0.008, 0.12 - k * 0.008, 0.12 - k * 0.008, TEAL, { at: [0, 0.85 + k * 0.17, 0.3 + Math.sin(k * 0.3) * 0.2] }, 10);
    s.ball(0.12, 0.1, 0.17, TEAL, { at: [0, 1.95, 0.6] }, 12);
    for (const x of [-0.07, 0.07]) s.ball(0.025, 0.03, 0.025, INK, { at: [x, 1.99, 0.7] }, 6);
    s.ring(0.04, 0.008, INK, { at: [0, 1.92, 0.76], rot: [0, 0, Math.PI] }, Math.PI);
    for (let k = 0; k < 6; k++) s.ball(0.09 - k * 0.012, 0.09 - k * 0.012, 0.09 - k * 0.012, TEAL, { at: [0, 0.6 - k * 0.07, -0.6 - k * 0.12] }, 8);
    for (let k = 0; k < 4; k++) s.ball(0.04, 0.04, 0.04, LIME, { at: [0, 0.95, -0.4 + k * 0.18] }, 6);
  },

  fossilFrame(s) {
    // 木框裡嵌著一塊石板，上面印著小魚骨和菊石化石
    s.box(1.1, 0.7, 0.06, EARTH, {}, 0.03).box(1.0, 0.6, 0.03, '#d8c8a8', { at: [0, 0.05, 0.04] }, 0.02);
    s.ring(0.12, 0.025, '#b8a888', { at: [-0.25, 0.35, 0.07] }, Math.PI * 1.8).ring(0.06, 0.02, '#b8a888', { at: [-0.24, 0.34, 0.07] }, Math.PI * 1.8);
    s.box(0.35, 0.015, 0.01, '#b8a888', { at: [0.25, 0.35, 0.065] }, 0);
    for (let i = 0; i < 5; i++) s.box(0.012, 0.14 - Math.abs(i - 2) * 0.025, 0.01, '#b8a888', { at: [0.13 + i * 0.06, 0.29 + Math.abs(i - 2) * 0.01, 0.065] }, 0);
    s.tube(0.001, 0.05, 0.08, '#b8a888', { at: [0.43, 0.35, 0.065], rot: [0, 0, -Math.PI / 2], scale: [1, 1, 0.1] }, 3);
  },
  dinoHead(s) {
    // 可愛的三角龍頭從圓盾牌裡探出來：大頸盾、三支角、笑笑的嘴
    s.tube(0.38, 0.38, 0.05, EARTH, { at: [0, 0.4, 0], rot: [Math.PI / 2, 0, 0] }, 24);
    s.ball(0.33, 0.33, 0.06, '#e88a3a', { at: [0, 0.48, 0.06] }, 18);
    ring(9, (a) => { if (Math.sin(a) > -0.3) s.tube(0.001, 0.05, 0.08, AMBER, { at: [Math.cos(a) * 0.33, 0.48 + Math.sin(a) * 0.33, 0.06], rot: [0, 0, a - Math.PI / 2] }, 4); });
    s.ball(0.2, 0.18, 0.18, DINO, { at: [0, 0.35, 0.16] }, 14);
    s.ball(0.1, 0.08, 0.12, LIME, { at: [0, 0.25, 0.28] }, 10);
    for (const x of [-0.1, 0.1]) {
      s.ball(0.035, 0.04, 0.03, WHITE, { at: [x, 0.42, 0.31] }, 8).ball(0.02, 0.025, 0.02, INK, { at: [x, 0.42, 0.335] }, 6);
      s.tube(0.03, 0.001, 0.2, BONE, { at: [x, 0.5, 0.25], rot: [-0.6, 0, -x * 2] }, 6);
    }
    s.tube(0.03, 0.001, 0.1, BONE, { at: [0, 0.28, 0.37], rot: [-0.4, 0, 0] }, 6);
  },
  leafBanner(s) {
    // 藤條上掛一排蕨葉和兩顆小恐龍蛋
    s.tube(0.02, 0.02, 1.2, '#7a5028', { at: [-0.6, 0.62, 0.03], rot: [0, 0, -Math.PI / 2] }, 6);
    for (let i = 0; i < 7; i++) s.put(fernLeaf(0.45 + (i % 2) * 0.12), { at: [-0.5 + i * 0.17, 0.62, 0.05], rot: [0, 0, Math.PI + (i - 3) * 0.08] });
    for (const x of [-0.25, 0.3]) s.ball(0.06, 0.08, 0.05, x < 0 ? BONE : '#c8e0b0', { at: [x, 0.25, 0.08] }, 10);
  },

  dinoEgg(s) {
    // 一顆有斑點的大恐龍蛋，坐在草窩裡
    for (let i = 0; i < 10; i++) s.box(0.12, 0.015, 0.015, '#c8a05a', { at: [Math.cos(i * 0.63) * 0.08, 0.02, Math.sin(i * 0.63) * 0.08], rot: [0, i * 0.63, 0.1] }, 0);
    s.ball(0.09, 0.13, 0.09, '#c8e0b0', { at: [0, 0.14, 0] }, 14);
    for (const [y, a] of [[0.1, 0.5], [0.18, 2.2], [0.2, 4.1], [0.08, 3.5]] as const) s.ball(0.02, 0.025, 0.01, DINO, { at: [Math.cos(a) * 0.085, y, Math.sin(a) * 0.085], rot: [0, -a, 0] }, 6);
  },
  amberStone(s) {
    // 石頭底座上放著一塊琥珀原石，裡面有一片小葉子
    s.box(0.22, 0.05, 0.16, DARKSTONE, {}, 0.02);
    s.tube(0.07, 0.09, 0.12, AMBER, { at: [0, 0.05, 0], rot: [0, 0.4, 0] }, 6).tube(0.001, 0.07, 0.04, AMBER, { at: [0, 0.17, 0], rot: [0, 0.4, 0] }, 6);
    s.ball(0.03, 0.01, 0.015, FERN, { at: [0, 0.12, 0.06] }, 6);
  },
  dinoCookies(s) {
    // 玻璃餅乾罐裡裝著恐龍形狀的餅乾，蓋子上有一顆綠恐龍頭
    s.tube(0.09, 0.09, 0.015, '#e6f4ff', {}, 16);
    for (const y of [0.06, 0.12]) s.ring(0.09, 0.006, '#e6f4ff', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 5; i++) s.box(0.07, 0.05, 0.015, '#d8a05a', { at: [Math.cos(i) * 0.03, 0.02 + i * 0.03, Math.sin(i) * 0.03], rot: [0.3 * i, i, 0] }, 0.01);
    s.tube(0.095, 0.095, 0.03, LIME, { at: [0, 0.18, 0] }, 16);
    s.ball(0.04, 0.035, 0.035, DINO, { at: [0, 0.24, 0] }, 8);
  },
};
