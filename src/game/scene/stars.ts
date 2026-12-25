// 「星空月夜」家具的模型。中心在原點、正面朝 +z；會發光的零件放進 glow。
import type { StarKind } from '../furniture.ts';
import { GOLD, WHITE, crescent, disc, ring, star, type Build } from './parts.ts';
import { seatSet, type SeatLook } from './seats.ts';
import { Shape, type Vec } from './shape.ts';
import { turntable } from './stirring.ts';

const DEEP = '#2a2f86';
const NIGHT = '#4452cf';
const VIOLET = '#8b6cff';
const LILAC = '#c9b8ff';
const SKY = '#7cc8ff';
const PALE = '#e4ecff';
const YELLOW = '#ffd633';
const CREAM = '#fff4d0';
const ROSE = '#ff8fcb';
const TEAL = '#4fd8cf';
const WOOD = '#8a5a78';
const INK = '#2b2350';
const LEAF = '#3fae6a';
const LEAF_LIGHT = '#62cf86';
const JARS = [YELLOW, SKY, ROSE, VIOLET, TEAL];

/** 雲朵：幾顆球疊成一團，w 是寬度的一半。 */
function cloud(w: number, color: string, depth = w * 0.45): Shape {
  return new Shape()
    .ball(w * 0.5, w * 0.42, depth, color, { at: [0, w * 0.45, 0] })
    .ball(w * 0.38, w * 0.32, depth * 0.9, color, { at: [-w * 0.55, w * 0.32, 0] })
    .ball(w * 0.36, w * 0.3, depth * 0.9, color, { at: [w * 0.58, w * 0.3, 0] })
    .ball(w * 0.75, w * 0.22, depth * 0.95, color, { at: [0, w * 0.22, 0] });
}

const hoop = (radius: number, thickness: number, color: string, arc?: number) => new Shape().ring(radius, thickness, color, {}, arc);

/** 有環的行星，中心在原點。 */
function planet(r: number, color: string, band: string, loop: string): Shape {
  return new Shape()
    .ball(r, r, r, color, {}, r > 0.2 ? 20 : 10)
    .ball(r * 1.012, r * 0.16, r * 1.012, band, { at: [0, r * 0.12, 0], rot: [0, 0, 0.3] }, r > 0.2 ? 18 : 10)
    .put(hoop(r * 1.5, r * 0.13, loop), { rot: [Math.PI / 2 - 0.25, 0.3, 0], scale: [1, 1, 0.45] });
}

/** 散在表面上的小星星 */
const dots = (s: Shape, points: readonly Vec[], size: number, color = YELLOW) => points.forEach((at) => s.put(star(size, 0.012, color, 0), { at }));

/** 眼睛和腮紅 */
function face(s: Shape, y: number, z: number, gap: number, k = 1): void {
  for (const side of [-1, 1]) {
    s.ball(0.032 * k, 0.045 * k, 0.02, INK, { at: [side * gap, y, z] }, 8);
    s.ball(0.05 * k, 0.03 * k, 0.02, ROSE, { at: [side * gap * 1.75, y - 0.07 * k, z - 0.03] }, 8);
  }
}

// ---------- 座位 ----------

const SIDE: Vec = [0, Math.PI / 2, 0];

const MOON_SEAT: SeatLook = {
  forms: { rug: 'round', table: 'oval', stool: 'pedestal', arm: 'slab' },
  rug: [YELLOW, '#5a68e0'], frame: DEEP, cushion: NIGHT, arm: '#5f70ee', top: CREAM, edge: YELLOW, leg: GOLD, stool: YELLOW,
  back(s) {
    s.box(0.2, 0.46, 1.5, NIGHT, { at: [-0.36, 0.36, 0] }, 0.09);
    s.put(crescent(0.46, 0.12, YELLOW), { at: [-0.34, 0.92, 0.1], rot: SIDE });
    for (const [z, y, r] of [[-0.58, 1, 0.14], [0.02, 1.06, 0.1], [-0.36, 0.72, 0.09]] as const) s.put(star(r, 0.05, CREAM), { at: [-0.22, y, z], rot: SIDE });
  },
  center: () => new Shape().put(star(0.12, 0.05, YELLOW), { at: [0, 0.13, 0] }).tube(0.08, 0.09, 0.03, DEEP),
};

const CLOUD_SEAT: SeatLook = {
  forms: { rug: 'scallop', table: 'drum', stool: 'basket', arm: 'balls' },
  rug: [WHITE, '#b9dcff'], frame: SKY, cushion: WHITE, arm: '#eef5ff', top: WHITE, edge: SKY, leg: SKY, stool: WHITE,
  back(s) {
    for (const [z, y, r] of [[-0.62, 0.62, 0.26], [-0.24, 0.78, 0.34], [0.2, 0.84, 0.36], [0.6, 0.64, 0.27]] as const) s.ball(0.2, r, r, WHITE, { at: [-0.34, y, z] }, 16);
    s.box(0.18, 0.4, 1.5, WHITE, { at: [-0.34, 0.3, 0] }, 0.08);
    for (const [z, y, c] of [[-0.3, 0.75, YELLOW], [0.22, 0.85, ROSE], [0.56, 0.6, SKY]] as const) s.put(star(0.1, 0.04, c), { at: [-0.12, y, z], rot: SIDE });
  },
  center: () => cloud(0.14, SKY, 0.08).put(star(0.06, 0.03, YELLOW), { at: [0.05, 0.19, 0.04] }),
};

const GALAXY_SEAT: SeatLook = {
  forms: { rug: 'stripe', table: 'trestle', stool: 'cube', arm: 'rail' },
  rug: [LILAC, '#6a4fd8'], frame: INK, cushion: VIOLET, arm: '#a98bff', top: LILAC, edge: VIOLET, leg: GOLD, stool: ROSE,
  back(s) {
    s.put(planet(0.3, ROSE, WHITE, YELLOW), { at: [-0.34, 0.86, -0.4], rot: SIDE, scale: [0.95, 0.95, 0.6] });
    s.put(planet(0.3, SKY, WHITE, YELLOW), { at: [-0.34, 0.86, 0.4], rot: SIDE, scale: [0.95, 0.95, 0.6] });
    s.box(0.2, 0.36, 1.5, VIOLET, { at: [-0.36, 0.32, 0] }, 0.09);
  },
  center: () => planet(0.1, YELLOW, WHITE, ROSE).tube(0.03, 0.08, 0.06, GOLD, { at: [0, -0.1, 0] }),
};

// ---------- 地毯 ----------

const FLAT: Vec = [-Math.PI / 2, 0, 0];
const starFlat = (s: Shape, size: number, color: string, x: number, top: number, z: number) => s.put(star(size, 0.004, color, 0), { at: [x, top, z], rot: FLAT });

// ---------- 全部 30 件 ----------

export const STAR_MODELS: Record<StarKind, Build> = {
  moonSeat: (s) => seatSet(s, MOON_SEAT),
  cloudSeat: (s) => seatSet(s, CLOUD_SEAT),
  galaxySeat: (s) => seatSet(s, GALAXY_SEAT),

  starRug(s) {
    starFlat(s, 1.04, WHITE, 0, 0.012, 0.08);
    starFlat(s, 0.92, YELLOW, 0, 0.016, 0.08);
    starFlat(s, 0.46, CREAM, 0, 0.02, 0.08);
  },
  moonRug(s) {
    disc(s, 0.95, 0.95, WHITE, 0, 0, 0.011);
    disc(s, 0.89, 0.89, NIGHT, 0, 0, 0.015);
    s.put(crescent(0.62, 0.004, YELLOW, 0), { at: [-0.08, 0.018, 0.03], rot: [-Math.PI / 2, 0, 0.35] });
    for (const [x, z, r] of [[0.36, -0.36, 0.13], [0.5, 0.06, 0.09], [0.2, 0.06, 0.1], [0.42, 0.46, 0.07]] as const) starFlat(s, r, CREAM, x, 0.018, z);
  },
  cloudRug(s) {
    for (const [grow, color, top] of [[0.05, SKY, 0.012], [0, WHITE, 0.017]] as const) {
      for (const [x, z, r] of [[-0.64, 0.14, 0.38], [-0.2, -0.2, 0.46], [0.34, -0.12, 0.44], [0.7, 0.2, 0.33], [0, 0.26, 0.42]] as const) disc(s, r + grow, r + grow, color, x, z, top);
    }
    for (const [x, z, c] of [[-0.45, 0.1, '#bfe0ff'], [0.3, 0, '#ffd3ea'], [0, 0.4, '#fff0b0']] as const) starFlat(s, 0.12, c, x, 0.019, z);
  },
  skyRug(s) {
    s.box(2.7, 0.011, 1.8, YELLOW, {}, 0.01).box(2.58, 0.015, 1.68, DEEP, {}, 0.01);
    const points = [[-1.05, 0.3], [-0.65, -0.25], [-0.15, 0.1], [0.3, -0.45], [0.8, -0.1], [1.05, 0.45]] as const;
    points.forEach(([x, z], i) => {
      starFlat(s, i % 2 ? 0.12 : 0.16, i % 2 ? CREAM : YELLOW, x, 0.019, z);
      const next = points[i + 1];
      if (next) s.box(Math.hypot(next[0] - x, next[1] - z), 0.018, 0.02, SKY, { at: [(x + next[0]) / 2, 0, (z + next[1]) / 2], rot: [0, -Math.atan2(next[1] - z, next[0] - x), 0] }, 0.005);
    });
    for (const [x, z] of [[-1, -0.55], [-0.3, 0.6], [0.4, 0.4], [0.9, -0.6], [0, -0.6], [-0.7, 0.62]] as const) disc(s, 0.03, 0.03, WHITE, x, z, 0.018);
  },

  bellPot(s, glow) {
    s.tube(0.26, 0.18, 0.32, NIGHT).tube(0.28, 0.28, 0.06, YELLOW, { at: [0, 0.28, 0] });
    dots(s, [[-0.1, 0.16, 0.225], [0.09, 0.12, 0.22]], 0.05);
    ring(6, (a, i) => s.ball(0.07, 0.24, 0.03, i % 2 ? LEAF : LEAF_LIGHT, { at: [Math.cos(a) * 0.14, 0.5, Math.sin(a) * 0.14], rot: [Math.sin(a) * 0.5, -a, -Math.cos(a) * 0.5] }, 9));
    ring(5, (a, i) => {
      const h = 0.72 + (i % 3) * 0.11;
      const [c, d] = [Math.cos(a), Math.sin(a)];
      s.tube(0.014, 0.02, h - 0.28, LEAF, { at: [c * 0.08, 0.3, d * 0.08] }, 6).ball(0.1, 0.02, 0.02, LEAF, { at: [c * 0.16, h + 0.01, d * 0.16], rot: [0, -a, 0] }, 6);
      glow.ball(0.055, 0.065, 0.055, WHITE, { at: [c * 0.23, h - 0.07, d * 0.23] }, 10).tube(0.05, 0.075, 0.04, WHITE, { at: [c * 0.23, h - 0.13, d * 0.23] }, 10);
    });
  },
  lavender(s) {
    s.box(1.02, 0.3, 0.38, WHITE, {}, 0.05).box(1.06, 0.06, 0.42, VIOLET, { at: [0, 0.27, 0] }, 0.02);
    dots(s, [[-0.3, 0.14, 0.195], [0, 0.14, 0.195], [0.3, 0.14, 0.195]], 0.07);
    for (let i = 0; i < 12; i++) {
      const [x, z, h] = [-0.43 + (i % 6) * 0.172, i < 6 ? -0.08 : 0.08, 0.28 + ((i * 5) % 3) * 0.06] as const;
      s.tube(0.012, 0.016, h, LEAF, { at: [x, 0.32, z] }, 6).ball(0.07, 0.05, 0.07, LEAF_LIGHT, { at: [x, 0.36, z] }, 7);
      for (let j = 0; j < 3; j++) s.ball(0.05 - j * 0.009, 0.05, 0.05 - j * 0.009, j % 2 ? LILAC : VIOLET, { at: [x, 0.32 + h + j * 0.07, z] }, 7);
    }
  },
  moonMush(s, glow) {
    s.ball(0.39, 0.1, 0.37, LEAF_LIGHT, { at: [0, 0.04, 0] });
    for (const [x, z, h, r, color] of [[-0.05, -0.08, 0.62, 0.32, VIOLET], [0.24, 0.16, 0.34, 0.2, SKY], [-0.24, 0.2, 0.26, 0.16, ROSE]] as const) {
      s.tube(r * 0.26, r * 0.36, h, CREAM, { at: [x, 0.05, z] }, 12).ball(r, r * 0.62, r, color, { at: [x, h + 0.08, z] }, 18);
      glow.tube(r * 0.8, r * 0.5, 0.05, WHITE, { at: [x, h - r * 0.5, z] }, 16);
      s.ball(r * 0.17, r * 0.08, r * 0.17, WHITE, { at: [x, h + 0.08 + r * 0.6, z] }, 8);
      ring(5, (a) => s.ball(r * 0.15, r * 0.08, r * 0.15, WHITE, { at: [x + Math.cos(a + 0.4) * r * 0.62, h + 0.08 + r * 0.46, z + Math.sin(a + 0.4) * r * 0.62] }, 8));
    }
  },
  starTree(s, glow) {
    s.tube(0.32, 0.24, 0.3, DEEP, {}, 20).tube(0.34, 0.34, 0.06, GOLD, { at: [0, 0.26, 0] }, 20).tube(0.05, 0.08, 1.42, '#f2f4ff', { at: [0, 0.28, 0] }, 10);
    for (const [i, [y, a, l]] of ([[0.95, 0.2, 0.46], [1.05, 2.4, 0.46], [1.2, 4.3, 0.42], [1.35, 1.3, 0.36], [1.45, 3.4, 0.36], [1.5, 5.3, 0.32]] as const).entries()) {
      const [c, d] = [Math.cos(a), Math.sin(a)];
      const tip: Vec = [c * l * 0.82, y + l * 0.58, d * l * 0.82];
      s.tube(0.018, 0.035, l, '#f2f4ff', { at: [0, y, 0], rot: [d * 0.95, 0, -c * 0.95] }, 7);
      glow.put(star(0.14, 0.05, WHITE), { at: tip, rot: [0, 0.4, 0] });
      s.ball(0.05, 0.05, 0.05, JARS[i % 5]!, { at: [tip[0] * 0.65, y + 0.14, tip[2] * 0.65] }, 8);
    }
    glow.put(star(0.22, 0.07, WHITE), { at: [0, 1.88, 0], rot: [0, 0.4, 0] });
  },

  moonLamp(s, glow) {
    s.tube(0.2, 0.25, 0.07, DEEP).tube(0.028, 0.028, 1.1, GOLD, { at: [0, 0.06, 0] }, 10);
    glow.put(crescent(0.28, 0.09, WHITE), { at: [0, 1.42, 0], rot: [0, 0.35, 0.25] });
    s.put(star(0.09, 0.03, ROSE), { at: [0.13, 1.42, 0.02], rot: [0, 0.35, 0] });
  },
  starLamp(s, glow) {
    s.tube(0.2, 0.25, 0.07, VIOLET).tube(0.03, 0.03, 1.08, WHITE, { at: [0, 0.06, 0] }, 10).tube(0.07, 0.05, 0.05, GOLD, { at: [0, 1.1, 0] }, 12);
    for (let i = 0; i < 4; i++) s.tube(0.034, 0.034, 0.08, VIOLET, { at: [0, 0.2 + i * 0.22, 0] }, 10);
    glow.put(star(0.28, 0.1, WHITE), { at: [0, 1.36, 0], rot: [0, 0.35, 0] });
  },
  planetLamp(s, glow) {
    s.tube(0.2, 0.25, 0.07, NIGHT).tube(0.028, 0.028, 1.05, GOLD, { at: [0, 0.06, 0] }, 10);
    glow.ball(0.23, 0.23, 0.23, WHITE, { at: [0, 1.32, 0] }, 18);
    s.put(hoop(0.32, 0.03, ROSE), { at: [0, 1.32, 0], rot: [Math.PI / 2 - 0.25, 0.3, 0], scale: [1, 1, 0.6] }).ball(0.045, 0.045, 0.045, SKY, { at: [0.36, 1.26, 0.12] }, 10).stir(turntable([0, 1.32, 0], 0.9));
  },

  moonShelf(s, _glow, deco) {
    for (const x of [-0.6, 0.6]) s.box(0.07, 1.55, 0.42, NIGHT, { at: [x, 0, 0] }, 0.03);
    s.box(1.2, 1.46, 0.04, '#6c7cf2', { at: [0, 0.05, -0.19] }, 0.02).box(1.36, 0.08, 0.5, DEEP, { at: [0, 1.53, 0] }, 0.04);
    for (const [row, y] of [0.08, 0.56, 1.04].entries()) {
      s.box(1.18, 0.06, 0.42, YELLOW, { at: [0, y, 0] }, 0.02);
      for (let i = 0; i < 5; i++) deco.ball(0.085, 0.095, 0.085, JARS[(i + row) % 5]!, { at: [-0.44 + i * 0.22, y + 0.15, 0.04] }, 10).tube(0.045, 0.045, 0.05, GOLD, { at: [-0.44 + i * 0.22, y + 0.23, 0.04] }, 8);
    }
    s.put(crescent(0.2, 0.06, YELLOW), { at: [-0.1, 1.8, 0.02], rot: [0, 0, 0.3] });
    for (const [x, r, c] of [[0.2, 0.09, CREAM], [0.42, 0.07, ROSE], [-0.45, 0.08, SKY]] as const) s.put(star(r, 0.04, c), { at: [x, 1.69, 0.04] });
  },
  starCase(s, glow, deco) {
    s.box(1.36, 0.5, 0.66, DEEP, {}, 0.05).box(1.42, 0.09, 0.72, NIGHT, { at: [0, 1.26, 0] }, 0.03);
    dots(s, [[-0.45, 0.3, 0.335], [-0.15, 0.18, 0.335], [0.14, 0.34, 0.335], [0.44, 0.2, 0.335]], 0.075);
    for (const x of [-0.65, 0.65]) for (const z of [-0.3, 0.3]) s.tube(0.025, 0.025, 0.78, GOLD, { at: [x, 0.5, z] }, 8);
    for (const [row, y] of [0.5, 0.88].entries()) {
      s.box(1.32, 0.04, 0.62, PALE, { at: [0, y, 0] }, 0.015);
      for (let i = 0; i < 4; i++) deco.put(planet(0.09, JARS[(i + row * 2) % 5]!, WHITE, YELLOW), { at: [-0.48 + i * 0.32, y + 0.16, 0.06] }).tube(0.04, 0.07, 0.04, WHITE, { at: [-0.48 + i * 0.32, y + 0.04, 0.06] }, 10);
    }
    for (let i = 0; i < 5; i++) (i % 2 ? s : glow).put(star(0.09, 0.03, YELLOW), { at: [-0.56 + i * 0.28, 1.43, 0.2] });
  },
  cometCart(s, glow, deco) {
    for (const y of [0.22, 0.68]) s.box(0.95, 0.05, 0.56, y > 0.5 ? PALE : LILAC, { at: [0, y, 0] }, 0.02).box(1, 0.03, 0.6, NIGHT, { at: [0, y - 0.02, 0] }, 0.01);
    for (const x of [-0.45, 0.45]) {
      for (const z of [-0.25, 0.25]) s.tube(0.02, 0.02, 0.8, GOLD, { at: [x, 0.08, z] }, 8).tube(0.09, 0.09, 0.04, VIOLET, { at: [x, 0.09, z - 0.02], rot: [Math.PI / 2, 0, 0] }, 14);
      s.box(0.03, 0.03, 0.52, GOLD, { at: [x, 0.87, 0] }, 0.01);
    }
    // 車尾的流星
    glow.put(star(0.15, 0.05, WHITE), { at: [0.5, 1.05, 0], rot: [0, 0.3, 0] });
    for (const [i, c] of [YELLOW, ROSE, SKY].entries()) s.tube(0.008, 0.028, 0.5 - i * 0.08, c, { at: [0.42, 1.08 - i * 0.06, 0], rot: [0, 0, 1.4] }, 6);
    for (const [i, x] of [-0.3, 0, 0.28].entries()) {
      deco.tube(0.08, 0.06, 0.1, JARS[i]!, { at: [x, 0.73, 0.08] }, 12).put(star(0.07, 0.03, YELLOW), { at: [x, 0.9, 0.08] });
      deco.box(0.2, 0.14, 0.2, JARS[i + 2]!, { at: [x, 0.27, 0.02] }, 0.03).box(0.205, 0.145, 0.04, WHITE, { at: [x, 0.27, 0.02] }, 0.01);
    }
  },
  wishTable(s, _glow, deco) {
    s.tube(0.42, 0.42, 0.05, DEEP, { at: [0, 0.5, 0] }, 28).tube(0.44, 0.44, 0.025, GOLD, { at: [0, 0.49, 0] }, 28).tube(0.06, 0.08, 0.46, GOLD, { at: [0, 0.04, 0] }, 12).tube(0.12, 0.3, 0.07, GOLD, {}, 20);
    ring(8, (a, i) => s.put(star(0.075, 0.02, i % 2 ? YELLOW : CREAM), { at: [Math.sin(a) * 0.43, 0.4, Math.cos(a) * 0.43], rot: [0, a, 0] }));
    for (const [x, z, c, h] of [[-0.2, 0, SKY, 0.2], [0.08, -0.13, ROSE, 0.26], [0.2, 0.12, YELLOW, 0.17]] as const) {
      deco.tube(0.085, 0.085, h, c, { at: [x, 0.55, z] }, 14).tube(0.05, 0.085, 0.05, c, { at: [x, 0.55 + h, z] }, 14).tube(0.05, 0.045, 0.06, WOOD, { at: [x, 0.59 + h, z] }, 10).put(star(0.05, 0.02, WHITE), { at: [x, 0.55 + h * 0.5, z + 0.085] });
    }
  },
  starBooks(s, _glow, deco) {
    for (const x of [-0.5, 0.5]) s.box(0.07, 1.4, 0.42, DEEP, { at: [x, 0, 0] }, 0.02);
    s.box(1, 1.36, 0.04, '#5a68e0', { at: [0, 0.02, -0.19] }, 0.01).box(1.1, 0.07, 0.48, NIGHT, { at: [0, 1.38, 0] }, 0.03);
    for (const [row, y] of [0.06, 0.5, 0.94].entries()) {
      s.box(1, 0.05, 0.42, LILAC, { at: [0, y, 0] }, 0.02);
      for (let i = 0; i < 7; i++) {
        if (row === 1 && i > 4) continue;
        (row === 0 ? s : deco).box(0.085, 0.27 + ((i * 3 + row) % 3) * 0.035, 0.27, JARS[(i * 2 + row) % 5]!, { at: [-0.38 + i * 0.115, y + 0.05, 0.02], rot: [0, 0, i === 4 ? -0.1 : 0] }, 0.01);
      }
    }
    deco.put(planet(0.09, YELLOW, CREAM, ROSE), { at: [0.3, 0.7, 0.05] });
    for (const [x, r] of [[-0.36, 0.1], [0, 0.13], [0.36, 0.1]] as const) s.put(star(r, 0.04, YELLOW), { at: [x, 1.46 + r * 0.8, 0.1] });
  },

  telescope(s) {
    ring(3, (a) => s.tube(0.03, 0.04, 1.02, WOOD, { at: [Math.cos(a + 0.5) * 0.4, 0, Math.sin(a + 0.5) * 0.4], rot: [-Math.sin(a + 0.5) * 0.4, 0, Math.cos(a + 0.5) * 0.4] }, 8));
    s.tube(0.2, 0.2, 0.03, GOLD, { at: [0, 0.42, 0] }, 18).ball(0.1, 0.1, 0.1, GOLD, { at: [0, 0.98, 0] }, 12);
    const tube = new Shape()
      .tube(0.13, 0.11, 0.75, NIGHT, { at: [0, -0.3, 0] }, 20)
      .tube(0.16, 0.14, 0.2, YELLOW, { at: [0, 0.42, 0] }, 20)
      .tube(0.14, 0.14, 0.01, SKY, { at: [0, 0.62, 0] }, 20)
      .tube(0.07, 0.07, 0.2, YELLOW, { at: [0, -0.48, 0] }, 14)
      .tube(0.135, 0.135, 0.05, YELLOW, { at: [0, 0.05, 0] }, 20);
    dots(tube, [[0, -0.12, 0.125], [0.03, 0.26, 0.135]], 0.06);
    s.put(tube, { at: [0, 1.12, 0], rot: [0.3, 0, -0.85] });
  },
  rocket(s, glow) {
    const front: Vec = [Math.sin(0.4), 0, Math.cos(0.4)];
    s.ball(0.42, 0.12, 0.42, WHITE, { at: [0, 0.06, 0] });
    ring(6, (a) => s.ball(0.16, 0.12, 0.16, '#eef2ff', { at: [Math.cos(a) * 0.3, 0.1, Math.sin(a) * 0.3] }, 10));
    glow.tube(0.14, 0.04, 0.18, WHITE, { at: [0, 0.16, 0] }, 12);
    s.tube(0.2, 0.15, 0.1, INK, { at: [0, 0.32, 0] }, 18)
      .tube(0.27, 0.22, 0.7, WHITE, { at: [0, 0.4, 0] }, 22)
      .tube(0.2, 0.27, 0.22, WHITE, { at: [0, 1.1, 0] }, 22)
      .tube(0.03, 0.2, 0.34, '#ff5f8f', { at: [0, 1.32, 0] }, 22)
      .ball(0.05, 0.05, 0.05, YELLOW, { at: [0, 1.69, 0] }, 10)
      .tube(0.278, 0.274, 0.07, '#ff5f8f', { at: [0, 1.03, 0] }, 22);
    s.put(hoop(0.12, 0.03, GOLD).ball(0.11, 0.11, 0.03, SKY, {}, 14), { at: [front[0] * 0.26, 0.86, front[2] * 0.26], rot: [0, 0.4, 0] });
    s.put(star(0.09, 0.02, YELLOW), { at: [front[0] * 0.25, 0.58, front[2] * 0.25], rot: [0, 0.4, 0] });
    ring(3, (a) => s.box(0.06, 0.4, 0.26, NIGHT, { at: [Math.sin(a + 1.4) * 0.32, 0.22, Math.cos(a + 1.4) * 0.32], rot: [0.15, a + 1.4, 0] }, 0.03));
  },
  globe(s) {
    s.tube(0.26, 0.3, 0.07, WOOD, {}, 20).tube(0.05, 0.08, 0.36, GOLD, { at: [0, 0.06, 0] }, 12).ball(0.32, 0.32, 0.32, SKY, { at: [0, 0.78, 0] }, 22);
    for (const [a, y, w, h] of [[0.2, 0.12, 0.17, 0.11], [1.3, -0.08, 0.14, 0.15], [-0.7, -0.06, 0.15, 0.12], [2.8, 0.08, 0.2, 0.13], [4.2, -0.05, 0.16, 0.14], [0.5, -0.2, 0.1, 0.06]] as const) {
      const r = Math.sqrt(0.32 ** 2 - y ** 2) * 0.9;
      s.ball(w, h, 0.05, y > 0.1 ? '#7fe08a' : '#ffe27a', { at: [Math.sin(a) * r, 0.78 + y, Math.cos(a) * r], rot: [0, a, 0] }, 10).stir(turntable([0, 0.78, 0], -0.5));
    }
    s.put(hoop(0.38, 0.022, GOLD), { at: [0, 0.78, 0], rot: [0, 0.4, 0.35] }).put(star(0.09, 0.03, YELLOW), { at: [0, 1.22, 0], rot: [0, 0.4, 0] });
  },
  sheep(s) {
    const wool = '#fbf7ff';
    for (const x of [-0.2, 0.2]) for (const z of [0.2, -0.22]) s.tube(0.07, 0.07, 0.24, '#6f63b8', { at: [x, 0, z] }, 10);
    s.ball(0.42, 0.34, 0.4, wool, { at: [0, 0.5, -0.04] });
    ring(9, (a, i) => s.ball(0.17, 0.16, 0.17, wool, { at: [Math.cos(a) * 0.35, 0.47 + (i % 2) * 0.16, -0.04 + Math.sin(a) * 0.32] }, 10));
    const head = new Shape().ball(0.22, 0.21, 0.18, '#ffe9dc', {}, 16).ball(0.025, 0.018, 0.02, ROSE, { at: [0, -0.04, 0.185] }, 6);
    for (const [x, y, r] of [[-0.12, 0.17, 0.11], [0.04, 0.21, 0.13], [0.16, 0.14, 0.1]] as const) head.ball(r, r * 0.85, r, wool, { at: [x, y, 0.02] }, 10);
    for (const side of [-1, 1]) head.ball(0.1, 0.05, 0.05, '#6f63b8', { at: [side * 0.26, 0.04, -0.02], rot: [0, 0, side * -0.4] }, 8);
    face(head, 0.02, 0.175, 0.08);
    // 睡帽
    head.tube(0.15, 0.17, 0.05, VIOLET, { at: [0, 0.24, 0], rot: [0, 0, -0.1] }, 14).tube(0.03, 0.14, 0.2, VIOLET, { at: [0, 0.28, 0], rot: [0, 0, -0.35] }, 14).ball(0.05, 0.05, 0.05, YELLOW, { at: [0.08, 0.48, 0] }, 8);
    s.put(head, { at: [0.08, 0.72, 0.36], rot: [0, 0.2, 0] }).put(crescent(0.12, 0.04, YELLOW), { at: [0.06, 0.45, 0.43], rot: [0, 0.2, 0.3] });
  },
  owl(s) {
    const fur = '#8d7bea';
    s.ball(0.32, 0.4, 0.28, fur, { at: [0, 0.42, 0] }, 18).ball(0.23, 0.28, 0.1, CREAM, { at: [0, 0.36, 0.2] });
    for (const [x, y] of [[-0.09, 0.46], [0.09, 0.46], [0, 0.36], [-0.09, 0.27], [0.09, 0.27]] as const) s.ball(0.04, 0.03, 0.02, LILAC, { at: [x, y, 0.295] }, 8);
    for (const side of [-1, 1]) {
      s.ball(0.13, 0.13, 0.05, WHITE, { at: [side * 0.12, 0.68, 0.22] }, 14).ball(0.065, 0.075, 0.03, INK, { at: [side * 0.11, 0.68, 0.265] }, 10).ball(0.02, 0.025, 0.015, WHITE, { at: [side * 0.11 + 0.02, 0.705, 0.292] }, 6);
      s.tube(0.01, 0.1, 0.2, fur, { at: [side * 0.2, 0.76, 0], rot: [0, 0, side * -0.4] }, 10);
      s.ball(0.07, 0.24, 0.18, '#6f5cd6', { at: [side * 0.32, 0.4, 0.02], rot: [0, 0, side * 0.2] }, 12).ball(0.07, 0.04, 0.09, YELLOW, { at: [side * 0.12, 0.03, 0.2] }, 8);
    }
    s.ball(0.045, 0.05, 0.05, YELLOW, { at: [0, 0.62, 0.27] }, 8).put(star(0.1, 0.03, YELLOW), { at: [0, 0.9, 0.16], rot: [-0.3, 0, 0] });
  },
  pillows(s) {
    s.ball(0.44, 0.17, 0.38, VIOLET, { at: [0, 0.16, 0] }, 16).ball(0.36, 0.14, 0.31, SKY, { at: [0.04, 0.4, -0.04] }, 16);
    s.put(star(0.27, 0.12, YELLOW), { at: [-0.08, 0.7, 0.04], rot: [-0.35, 0.3, 0.15] }).put(crescent(0.22, 0.1, CREAM), { at: [0.28, 0.4, 0.3], rot: [-0.25, 0.4, 0.4] });
  },
  musicBox(s, glow) {
    s.tube(0.38, 0.42, 0.3, NIGHT, {}, 28).tube(0.4, 0.4, 0.04, GOLD, { at: [0, 0.29, 0] }, 28).tube(0.43, 0.43, 0.04, GOLD, {}, 28).tube(0.025, 0.025, 0.7, GOLD, { at: [0, 0.3, 0] }, 8);
    ring(10, (a, i) => s.put(star(0.065, 0.015, i % 2 ? CREAM : YELLOW), { at: [Math.sin(a) * 0.4, 0.16, Math.cos(a) * 0.4], rot: [-0.1, a, 0] }));
    glow.put(crescent(0.21, 0.06, WHITE), { at: [0, 1.17, 0], rot: [0, 0.4, 0.2] }).stirAll(turntable([0, 0, 0], 0.7));
    s.stir(turntable([0, 0, 0], 0.7), () => ring(4, (a, i) => {
      const [x, z] = [Math.cos(a + 0.5) * 0.28, Math.sin(a + 0.5) * 0.28];
      s.tube(0.008, 0.008, 0.3 + (i % 2) * 0.12, GOLD, { at: [x, 0.32, z] }, 5).put(i % 2 ? cloud(0.12, WHITE, 0.06) : star(0.1, 0.04, JARS[i]!), { at: [x, 0.66 + (i % 2) * 0.08, z], rot: [0, 0.4, 0] });
    }));
  },
  saturn(s) {
    s.ball(0.5, 0.16, 0.44, WHITE, { at: [0, 0.08, 0] });
    for (const [x, z] of [[-0.42, 0.1], [0.42, 0.08], [-0.16, 0.32], [0.2, 0.32], [0, -0.3]] as const) s.ball(0.2, 0.16, 0.18, '#eef2ff', { at: [x, 0.13, z] }, 10);
    s.ball(0.46, 0.46, 0.46, '#ffb84d', { at: [0, 0.95, 0] }, 24).ball(0.466, 0.05, 0.466, '#ffe09a', { at: [0, 1.15, 0], rot: [0, 0, 0.2], scale: [1, 1, 1] }, 20);
    s.put(hoop(0.62, 0.05, ROSE), { at: [0, 0.86, 0], rot: [Math.PI / 2 - 0.25, 0.25, 0], scale: [1, 1, 0.5] });
    const smile = new Shape().put(hoop(0.06, 0.014, INK, Math.PI), { at: [0, -0.05, 0.455], rot: [0, 0, Math.PI] });
    face(smile, 0, 0.45, 0.13, 1.3);
    s.put(smile, { at: [0, 1.04, 0], rot: [-0.1, 0.4, 0] });
    s.tube(0.006, 0.01, 1.1, WHITE, { at: [-0.5, 0.25, 0.1] }, 5).put(star(0.1, 0.04, YELLOW), { at: [-0.5, 1.42, 0.1], rot: [0, 0.4, 0] });
  },
  ufo(s, glow) {
    glow.tube(0.14, 0.42, 0.6, WHITE, { at: [0, 0.07, 0] }, 24);
    s.tube(0.52, 0.56, 0.06, DEEP, {}, 28).tube(0.5, 0.5, 0.02, SKY, { at: [0, 0.055, 0] }, 28);
    s.ball(0.56, 0.15, 0.56, VIOLET, { at: [0, 0.82, 0] }, 26).ball(0.4, 0.14, 0.4, LILAC, { at: [0, 0.9, 0] }, 22).ball(0.25, 0.26, 0.25, '#b9ecff', { at: [0, 1.04, 0] }, 18);
    ring(10, (a, i) => (i % 2 ? glow : s).ball(0.055, 0.045, 0.055, YELLOW, { at: [Math.cos(a) * 0.51, 0.85, Math.sin(a) * 0.51] }, 8).stir(turntable([0, 0.85, 0], 0.8)));
    s.tube(0.01, 0.01, 0.16, GOLD, { at: [0, 1.28, 0] }, 6).ball(0.05, 0.05, 0.05, ROSE, { at: [0, 1.46, 0] }, 8);
    const pilot = new Shape();
    face(pilot, 0, 0.24, 0.08);
    s.put(pilot, { at: [0, 1.1, 0], rot: [0, 0.4, 0] });
  },
  wishBall(s, glow) {
    s.tube(0.3, 0.38, 0.14, DEEP, {}, 26).tube(0.32, 0.32, 0.05, GOLD, { at: [0, 0.13, 0] }, 26).tube(0.16, 0.24, 0.16, GOLD, { at: [0, 0.17, 0] }, 20);
    s.ball(0.42, 0.42, 0.42, '#9b86ff', { at: [0, 0.72, 0] }, 26);
    glow.put(star(0.2, 0.05, WHITE), { at: [Math.sin(0.4) * 0.41, 0.74, Math.cos(0.4) * 0.41], rot: [0, 0.4, 0] });
    for (const [a, y, r] of [[-0.25, 0.2, 0.06], [1.05, 0.14, 0.07], [0.95, -0.17, 0.05], [-0.2, -0.16, 0.07], [2.2, 0.1, 0.07], [-1.2, 0.02, 0.07]] as const) {
      const flat = Math.sqrt(0.43 ** 2 - y ** 2);
      s.put(star(r, 0.015, CREAM), { at: [Math.sin(a) * flat, 0.72 + y, Math.cos(a) * flat], rot: [0, a, 0] });
    }
    s.put(crescent(0.16, 0.05, YELLOW), { at: [0, 1.28, 0], rot: [0, 0.4, 0.3] });
  },
  castle(s, glow) {
    s.box(1.6, 0.1, 1.4, '#6c7cf2', {}, 0.05).box(1.5, 0.05, 1.3, PALE, { at: [0, 0.08, 0] }, 0.02).box(0.9, 0.75, 0.7, PALE, { at: [0, 0.1, -0.1] }, 0.03);
    for (let i = 0; i < 5; i++) s.box(0.12, 0.12, 0.12, WHITE, { at: [-0.36 + i * 0.18, 0.85, 0.2] }, 0.02);
    for (const [x, z, r, h, roof] of [[-0.6, 0.4, 0.17, 0.75, VIOLET], [0.6, 0.4, 0.17, 0.75, VIOLET], [-0.5, -0.4, 0.18, 1.05, NIGHT], [0.5, -0.4, 0.18, 1.05, NIGHT], [0, -0.15, 0.25, 1.32, DEEP]] as const) {
      s.tube(r, r * 1.08, h, WHITE, { at: [x, 0.1, z] }, 18).tube(r * 1.15, r * 1.02, 0.08, LILAC, { at: [x, h + 0.06, z] }, 18).tube(0.015, r * 1.3, r * 2.2, roof, { at: [x, h + 0.14, z] }, 18);
      s.put(star(r * 0.45, 0.03, YELLOW), { at: [x, h + 0.2 + r * 2.3, z], rot: [0, 0.4, 0] });
      glow.box(r * 0.5, r * 0.9, 0.03, WHITE, { at: [x + Math.sin(0.3) * r, h * 0.72, z + Math.cos(0.3) * r], rot: [0, 0.3, 0] }, 0.012);
    }
    s.box(0.34, 0.3, 0.06, WOOD, { at: [0, 0.1, 0.27] }, 0.01).tube(0.17, 0.17, 0.06, WOOD, { at: [0, 0.4, 0.24], rot: [Math.PI / 2, 0, 0] }, 18);
    s.put(crescent(0.12, 0.03, YELLOW), { at: [0, 0.71, 0.27], rot: [0, 0, 0.3] });
    for (const x of [-0.28, 0.28]) s.put(cloud(0.18, WHITE, 0.1), { at: [x, 0.11, 0.56] });
  },
};
