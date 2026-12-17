// 座位的零件和原本就有的 8 種座位。每一種的沙發、桌子、凳子和地毯外形都不同。
// 所有座位同樣大小，客人坐的位置才對得上：坐墊頂端約 0.48，桌面約 0.69。
import * as THREE from 'three';
import { SOFA_OFFSET } from '../layout.ts';
import { GOLD, WHITE, disc, ring } from './parts.ts';
import { Shape } from './shape.ts';

const WOOD = '#a65a2e';
const DARK = '#6b3420';
const LIGHT = '#e0984f';
const RATTAN = '#dba560';

export type RugForm = 'square' | 'round' | 'fringe' | 'scallop' | 'stripe' | 'leaf';
export type TableForm = 'four' | 'pedestal' | 'oval' | 'trestle' | 'drum' | 'stump';
export type StoolForm = 'round' | 'pedestal' | 'cube' | 'mushroom' | 'basket' | 'stump';

const CENTER = -0.4;

export function rug(s: Shape, form: RugForm, edge: string, main: string): void {
  switch (form) {
    case 'square':
      s.box(2.15, 0.025, 1.95, edge, { at: [CENTER, 0, 0] }, 0.01).box(2, 0.03, 1.8, main, { at: [CENTER, 0, 0] }, 0.01);
      break;
    case 'round':
      disc(s, 1.07, 0.97, edge, CENTER, 0, 0.024);
      disc(s, 0.98, 0.88, main, CENTER, 0, 0.028);
      disc(s, 0.8, 0.7, edge, CENTER, 0, 0.031);
      disc(s, 0.74, 0.64, main, CENTER, 0, 0.034);
      break;
    case 'fringe':
      s.box(2.1, 0.026, 1.7, main, { at: [CENTER, 0, 0] }, 0.01);
      for (const z of [-0.68, 0.68]) s.box(2.1, 0.03, 0.14, edge, { at: [CENTER, 0, z] }, 0.01);
      for (let i = 0; i < 20; i++) for (const z of [-0.91, 0.91]) s.box(0.035, 0.02, 0.13, edge, { at: [CENTER - 1 + i * 0.1052, 0, z] }, 0);
      break;
    case 'scallop':
      for (let i = 0; i < 8; i++) for (const z of [-0.84, 0.84]) disc(s, 0.135, 0.13, edge, CENTER - 0.94 + i * 0.268, z, 0.024);
      for (let i = 0; i < 6; i++) for (const x of [-0.94, 0.94]) disc(s, 0.13, 0.15, edge, CENTER + x, -0.68 + i * 0.272, 0.024);
      s.box(1.9, 0.03, 1.7, main, { at: [CENTER, 0, 0] }, 0.01);
      break;
    case 'stripe':
      for (let i = 0; i < 9; i++) s.box(0.235, 0.028, 1.9 - (i % 2) * 0.12, i % 2 ? main : edge, { at: [CENTER - 0.94 + i * 0.235, 0, 0] }, 0.01);
      break;
    case 'leaf':
      for (const [grow, color, top] of [[0.05, edge, 0.02], [0, main, 0.026]] as const) {
        for (const [x, z, rx, rz] of [[0, 0, 0.8, 0.52], [-0.45, -0.45, 0.5, 0.42], [-0.45, 0.45, 0.5, 0.42], [0.4, -0.5, 0.52, 0.4], [0.4, 0.5, 0.52, 0.4], [-0.72, 0, 0.35, 0.3], [0.75, 0, 0.35, 0.28]] as const) disc(s, rx + grow, rz + grow, color, CENTER + x, z, top);
      }
      s.box(1.9, 0.03, 0.04, edge, { at: [CENTER, 0, 0] }, 0.01);
      for (const x of [-0.6, -0.1, 0.4]) for (const side of [-1, 1]) s.box(0.62, 0.029, 0.03, edge, { at: [CENTER + x + 0.16, 0, side * 0.28], rot: [0, side * -1, 0] }, 0.01);
      break;
  }
}

export function table(s: Shape, form: TableForm, top: string, edge: string, leg: string): void {
  switch (form) {
    case 'four':
      s.box(0.84, 0.08, 1.3, edge, { at: [0, 0.6, 0] }, 0.04).box(0.7, 0.085, 1.16, top, { at: [0, 0.6, 0] }, 0.03);
      for (const dx of [-0.3, 0.3]) for (const dz of [-0.5, 0.5]) s.tube(0.045, 0.035, 0.6, leg, { at: [dx, 0, dz] }, 10);
      break;
    case 'pedestal':
      s.box(0.86, 0.06, 1.32, edge, { at: [0, 0.6, 0] }, 0.03).box(0.8, 0.085, 1.24, top, { at: [0, 0.6, 0] }, 0.04);
      s.tube(0.08, 0.1, 0.6, leg, {}, 14).tube(0.1, 0.32, 0.08, leg, {}, 18);
      break;
    case 'oval':
      s.tube(1, 1, 0.06, edge, { at: [0, 0.605, 0], scale: [0.47, 1, 0.7] }, 32).tube(1, 1, 0.08, top, { at: [0, 0.605, 0], scale: [0.42, 1, 0.64] }, 32);
      for (const z of [-0.28, 0.28]) s.tube(0.05, 0.09, 0.58, leg, { at: [0, 0.03, z] }, 12).tube(0.1, 0.2, 0.05, leg, { at: [0, 0, z] }, 16);
      break;
    case 'trestle':
      for (let i = 0; i < 5; i++) s.box(0.155, 0.08, 1.34, i % 2 ? edge : top, { at: [-0.33 + i * 0.165, 0.605, 0] }, 0.012);
      for (const z of [-0.45, 0.45]) for (const side of [-1, 1]) s.box(0.06, 0.78, 0.07, leg, { at: [side * 0.26, 0, z], rot: [0, 0, side * 0.72] }, 0.015);
      s.box(0.05, 0.05, 0.95, leg, { at: [0, 0.3, 0] }, 0.015);
      break;
    case 'drum':
      s.box(0.52, 0.56, 0.96, leg, { at: [0, 0.03, 0] }, 0.1);
      for (let i = 0; i < 5; i++) s.box(0.54, 0.44, 0.05, edge, { at: [0, 0.09, -0.36 + i * 0.18] }, 0.01);
      s.box(0.82, 0.09, 1.28, top, { at: [0, 0.595, 0] }, 0.045);
      break;
    case 'stump':
      for (const z of [-0.3, 0.3]) {
        s.tube(0.24, 0.28, 0.6, leg, { at: [0, 0, z] }, 12);
        ring(6, (a) => s.tube(0.03, 0.06, 0.56, '#9a6842', { at: [Math.cos(a) * 0.24, 0, z + Math.sin(a) * 0.24] }, 6));
      }
      // 一整片木頭的桌面，邊緣留著樹皮
      for (const [k, color, top2] of [[1, leg, 0.08], [0.93, top, 0.088]] as const) for (const [z, rx, rz] of [[-0.32, 0.41, 0.36], [0.04, 0.44, 0.4], [0.34, 0.4, 0.34]] as const) s.tube(1, 1, top2, color, { at: [0, 0.6, z], scale: [rx * k, 1, rz * k] }, 20);
      for (const r of [0.14, 0.24]) s.ring(r, 0.006, '#dba868', { at: [0.02, 0.686, 0.06], rot: [Math.PI / 2, 0, 0], scale: [1, 1.5, 1] });
      break;
  }
}

/** 桌子對面的小凳 */
export function stool(s: Shape, form: StoolForm, seat: string, leg: string): void {
  const [x, z] = [0.72, 0.15];
  switch (form) {
    case 'round':
      s.tube(0.23, 0.23, 0.1, seat, { at: [x, 0.36, z] }).tube(0.2, 0.2, 0.05, leg, { at: [x, 0.32, z] });
      for (let i = 0; i < 3; i++) s.tube(0.03, 0.025, 0.33, leg, { at: [x + Math.cos(i * 2.1) * 0.14, 0, z + Math.sin(i * 2.1) * 0.14] }, 8);
      break;
    case 'pedestal':
      s.tube(0.23, 0.2, 0.12, seat, { at: [x, 0.34, z] }).tube(0.05, 0.06, 0.32, leg, { at: [x, 0.04, z] }, 10).tube(0.1, 0.17, 0.06, leg, { at: [x, 0, z] });
      break;
    case 'cube':
      s.box(0.4, 0.4, 0.4, seat, { at: [x, 0.04, z] }, 0.09).box(0.42, 0.05, 0.42, leg, { at: [x, 0.2, z] }, 0.02).ball(0.035, 0.02, 0.035, leg, { at: [x, 0.445, z] }, 8);
      break;
    case 'mushroom':
      s.tube(0.1, 0.14, 0.3, leg, { at: [x, 0, z] }, 14).ball(0.24, 0.15, 0.24, seat, { at: [x, 0.33, z] }, 16);
      for (const [a, r] of [[0.4, 0.14], [2.3, 0.15], [4.2, 0.13]] as const) s.ball(0.04, 0.02, 0.04, WHITE, { at: [x + Math.cos(a) * r, 0.445, z + Math.sin(a) * r] }, 8);
      break;
    case 'basket':
      for (let i = 0; i < 4; i++) s.ring(0.17 + Math.sin((i + 0.5) * 0.8) * 0.045, 0.04, leg, { at: [x, 0.05 + i * 0.08, z], rot: [Math.PI / 2, 0, 0] });
      s.ball(0.22, 0.09, 0.22, seat, { at: [x, 0.37, z] }, 16);
      break;
    case 'stump':
      s.tube(0.21, 0.25, 0.43, leg, { at: [x, 0, z] }, 12);
      ring(6, (a) => s.tube(0.025, 0.05, 0.4, '#9a6842', { at: [x + Math.cos(a) * 0.21, 0, z + Math.sin(a) * 0.21] }, 6));
      for (const [r, color, top] of [[0.2, seat, 0.012], [0.13, '#dba868', 0.016], [0.1, seat, 0.02]] as const) s.tube(r, r, top, color, { at: [x, 0.43, z] }, 16);
      break;
  }
}

// ---------- 原本就有的沙發；原點是沙發中心，正面朝 +x ----------

interface SofaColors {
  cushion: string;
  pillow: string;
}

const pillowAt = (s: Shape, color: string, z = -0.52) => s.box(0.12, 0.32, 0.34, color, { at: [-0.08, 0.48, z], rot: [0.12, 0.3, 0.3] }, 0.06);
const lathe = (points: [number, number][], from = 0, length = Math.PI * 2) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 30, from, length);

const SOFAS = {
  /** 木框雙人沙發 */
  classic(s: Shape, { cushion, pillow }: SofaColors) {
    s.box(0.88, 0.2, 1.62, DARK, { at: [0, 0.1, 0] }, 0.04).box(0.14, 0.78, 1.62, DARK, { at: [-0.46, 0.14, 0] }, 0.05);
    for (const dx of [-0.36, 0.36]) for (const dz of [-0.7, 0.7]) s.tube(0.04, 0.03, 0.12, GOLD, { at: [dx, 0, dz] }, 10);
    for (const dz of [-0.36, 0.36]) s.box(0.72, 0.2, 0.7, cushion, { at: [0.08, 0.28, dz] }, 0.08).box(0.24, 0.56, 0.7, cushion, { at: [-0.3, 0.42, dz], rot: [0, 0, 0.12] }, 0.1);
    for (const dz of [-0.83, 0.83]) s.box(0.86, 0.5, 0.16, cushion, { at: [0, 0.16, dz] }, 0.07).box(0.9, 0.07, 0.2, DARK, { at: [0, 0.64, dz] }, 0.03);
    pillowAt(s, pillow);
  },
  /** 圓弧包覆的沙發 */
  tub(s: Shape, { cushion, pillow }: SofaColors) {
    const open = 0.95;
    s.add(lathe([[0.72, 0.1], [0.83, 0.3], [0.87, 0.66], [0.83, 0.78], [0.74, 0.76], [0.7, 0.4], [0.66, 0.22]], Math.PI / 2 + open, Math.PI * 2 - open * 2), cushion, { at: [0.02, 0, 0], scale: [0.56, 1, 1.05] });
    // 開口兩端包成圓柱
    for (const side of [-1, 1]) s.tube(0.085, 0.08, 0.6, cushion, { at: [0.28, 0.12, side * 0.5] }, 14).ball(0.086, 0.06, 0.086, cushion, { at: [0.28, 0.72, side * 0.5] }, 12);
    s.tube(1, 0.94, 0.16, DARK, { at: [0.05, 0.1, 0], scale: [0.4, 1, 0.72] }, 28).tube(1, 1, 0.22, cushion, { at: [0.08, 0.26, 0], scale: [0.4, 1, 0.68] }, 28);
    for (const dx of [-0.24, 0.3]) for (const dz of [-0.45, 0.45]) s.tube(0.035, 0.02, 0.13, GOLD, { at: [dx, 0, dz] }, 8);
    for (const z of [-0.3, 0.3]) s.ball(0.07, 0.17, 0.17, pillow, { at: [-0.2, 0.64, z], rot: [0, 0, 0.3] }, 14);
  },
  /** 直條靠背的木長椅 */
  bench(s: Shape, { cushion, pillow }: SofaColors) {
    s.box(0.84, 0.07, 1.7, LIGHT, { at: [0, 0.3, 0] }, 0.02).box(0.08, 0.1, 1.72, WOOD, { at: [-0.38, 1.04, 0] }, 0.03);
    for (const dz of [-0.8, 0.8]) {
      for (const dx of [-0.38, 0.38]) s.box(0.08, dx < 0 ? 1.12 : 0.62, 0.08, WOOD, { at: [dx, 0, dz] }, 0.02);
      s.box(0.86, 0.06, 0.1, WOOD, { at: [0, 0.6, dz] }, 0.02);
    }
    for (let i = 0; i < 9; i++) s.box(0.04, 0.68, 0.09, LIGHT, { at: [-0.38, 0.37, -0.64 + i * 0.16] }, 0.015);
    for (const dz of [-0.38, 0.38]) s.box(0.74, 0.12, 0.72, cushion, { at: [0.04, 0.37, dz] }, 0.05);
    s.tube(0.11, 0.11, 1.3, pillow, { at: [-0.26, 0.58, -0.65], rot: [Math.PI / 2, 0, 0] }, 16);
    for (const z of [-0.5, 0, 0.5]) s.tube(0.116, 0.116, 0.05, cushion, { at: [-0.26, 0.58, z], rot: [Math.PI / 2, 0, 0] }, 16);
  },
  /** 高背拉釦沙發，兩側有耳朵 */
  tufted(s: Shape, { cushion, pillow }: SofaColors) {
    s.box(0.86, 0.22, 1.56, cushion, { at: [0.02, 0.1, 0] }, 0.06).box(0.76, 0.18, 1.4, cushion, { at: [0.08, 0.3, 0] }, 0.08).box(0.18, 1.02, 1.56, cushion, { at: [-0.36, 0.12, 0] }, 0.08);
    for (const z of [-0.52, 0, 0.52]) s.ball(0.11, 0.17, 0.3, cushion, { at: [-0.36, 1.14, z] }, 14);
    for (const side of [-1, 1]) {
      s.box(0.42, 0.62, 0.14, cushion, { at: [-0.2, 0.5, side * 0.77], rot: [0, side * -0.18, 0] }, 0.07);
      s.tube(0.11, 0.11, 0.72, cushion, { at: [-0.28, 0.5, side * 0.8], rot: [0, 0, -Math.PI / 2] }, 14).ball(0.04, 0.11, 0.11, GOLD, { at: [0.44, 0.5, side * 0.8] }, 12);
    }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - (row % 2); i++) s.ball(0.02, 0.032, 0.032, pillow, { at: [-0.265, 0.6 + row * 0.2, -0.45 + i * 0.3 + (row % 2) * 0.15] }, 8);
    for (const dx of [-0.32, 0.36]) for (const dz of [-0.66, 0.66]) s.ball(0.055, 0.06, 0.055, GOLD, { at: [dx, 0.05, dz] }, 10);
    pillowAt(s, pillow, 0.45);
  },
  /** 藤編孔雀椅，兩個大圓背 */
  peacock(s: Shape, { cushion, pillow }: SofaColors) {
    for (const z of [-0.42, 0.42]) {
      for (const r of [0.46, 0.34, 0.2]) s.ring(r, r > 0.4 ? 0.045 : 0.026, RATTAN, { at: [-0.36, 0.82, z], rot: [0, Math.PI / 2, 0] });
      for (let i = 0; i < 12; i++) s.box(0.025, 0.46, 0.025, RATTAN, { at: [-0.36, 0.82, z], rot: [(i / 12) * Math.PI * 2, 0, 0] }, 0);
      for (let i = 0; i < 3; i++) s.ring(0.36 - i * 0.045, 0.045, RATTAN, { at: [0.02, 0.26 - i * 0.1, z], rot: [Math.PI / 2, 0, 0] });
      s.tube(0.36, 0.3, 0.2, RATTAN, { at: [0.02, 0.1, z] }, 20).ball(0.36, 0.13, 0.36, cushion, { at: [0.06, 0.37, z] }, 18);
      s.ball(0.07, 0.17, 0.17, pillow, { at: [-0.25, 0.66, z], rot: [0, 0, 0.25] }, 14);
    }
  },
  /** 帆布躺椅 */
  deck(s: Shape, { cushion, pillow }: SofaColors) {
    for (let i = 0; i < 8; i++) {
      const color = i % 2 ? WHITE : cushion;
      const z = -0.7 + i * 0.2;
      s.box(0.78, 0.07, 0.2, color, { at: [0.06, 0.41, z] }, 0.01).box(0.06, 0.86, 0.2, color, { at: [-0.3, 0.4, z], rot: [0, 0, 0.28] }, 0.01);
    }
    for (const z of [-0.84, 0.84]) {
      s.box(0.06, 1.35, 0.06, LIGHT, { at: [0.12, 0, z], rot: [0, 0, 0.5] }, 0.015).box(0.06, 0.78, 0.06, LIGHT, { at: [-0.3, 0, z], rot: [0, 0, -0.95] }, 0.015);
      s.box(0.8, 0.05, 0.1, WOOD, { at: [0.02, 0.62, z] }, 0.02);
    }
    for (const [x, y] of [[-0.53, 1.2], [0.44, 0.43]] as const) s.tube(0.035, 0.035, 1.76, LIGHT, { at: [x, y, -0.88], rot: [Math.PI / 2, 0, 0] }, 10);
    for (const z of [-0.4, 0.4]) s.box(0.14, 0.2, 0.42, pillow, { at: [-0.4, 0.88, z], rot: [0, 0, 0.28] }, 0.07);
  },
  /** 扇貝沙發：一片片展開的靠背 */
  shell(s: Shape, { cushion, pillow }: SofaColors) {
    s.tube(1, 0.86, 0.26, cushion, { at: [0.02, 0.06, 0], scale: [0.45, 1, 0.82] }, 28).tube(1, 1, 0.18, WHITE, { at: [0.06, 0.3, 0], scale: [0.42, 1, 0.74] }, 28);
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.5;
      s.ball(0.1, 0.42, 0.135, i % 2 ? WHITE : cushion, { at: [-0.32, 0.5 + Math.cos(a) * 0.36, Math.sin(a) * 0.6], rot: [a * 0.82, 0, 0] }, 14);
    }
    s.ball(0.12, 0.14, 0.2, cushion, { at: [-0.28, 0.46, 0] }, 12);
    for (const [z, r] of [[-0.46, 0.13], [0.48, 0.11]] as const) s.ball(r, r, r, pillow, { at: [-0.06, 0.48 + r * 0.8, z] }, 16);
  },
  /** 小船座椅 */
  boat(s: Shape, { cushion, pillow }: SofaColors) {
    s.add(lathe([[0.3, 0.03], [0.62, 0.12], [0.8, 0.3], [0.88, 0.56], [0.8, 0.56], [0.7, 0.34]]), cushion, { scale: [0.53, 1, 1.02] }).tube(1, 1, 0.14, LIGHT, { at: [0, 0.2, 0], scale: [0.4, 1, 0.78] }, 28);
    s.put(new Shape().ring(0.85, 0.035, WHITE, { rot: [Math.PI / 2, 0, 0] }), { at: [0, 0.56, 0], scale: [0.53, 1, 1.02] });
    s.box(0.6, 0.14, 1.1, WHITE, { at: [0.04, 0.34, 0] }, 0.06).box(0.07, 0.62, 1.1, LIGHT, { at: [-0.36, 0.42, 0], rot: [0, 0, 0.1] }, 0.03);
    for (const z of [-0.36, 0, 0.36]) s.box(0.05, 0.5, 0.3, pillow, { at: [-0.31, 0.48, z], rot: [0, 0, 0.1] }, 0.02);
    // 背後插著兩支槳
    for (const side of [-1, 1]) s.tube(0.022, 0.022, 1, WOOD, { at: [-0.46, 0.32, side * 0.3], rot: [side * 0.42, 0, 0] }, 8).ball(0.03, 0.17, 0.085, cushion, { at: [-0.46, 1.3, side * 0.74], rot: [side * 0.42, 0, 0] }, 10);
  },
} satisfies Record<string, (s: Shape, colors: SofaColors) => void>;

export type SofaForm = keyof typeof SOFAS;

const SETS: Record<SofaForm, { rug: RugForm; table: TableForm; stool: StoolForm }> = {
  classic: { rug: 'square', table: 'four', stool: 'round' },
  tub: { rug: 'round', table: 'oval', stool: 'pedestal' },
  bench: { rug: 'fringe', table: 'trestle', stool: 'cube' },
  tufted: { rug: 'scallop', table: 'drum', stool: 'mushroom' },
  peacock: { rug: 'round', table: 'oval', stool: 'basket' },
  deck: { rug: 'stripe', table: 'trestle', stool: 'round' },
  shell: { rug: 'scallop', table: 'pedestal', stool: 'mushroom' },
  boat: { rug: 'fringe', table: 'drum', stool: 'cube' },
};

/** 桌上的小擺設，每種座位不同 */
function centerpiece(form: SofaForm, color: string): Shape {
  const v = new Shape();
  const stem = (x: number, h: number, lean = 0) => v.tube(0.01, 0.01, h, '#3fae5a', { at: [x * 0.3, 0.1, 0], rot: [0, 0, -lean] }, 6);
  if (form === 'classic' || form === 'peacock') {
    v.tube(0.05, 0.065, 0.14, WHITE, {}, 12);
    stem(0, 0.18);
    ring(5, (a) => v.ball(0.035, 0.035, 0.025, color, { at: [Math.cos(a) * 0.045, 0.28 + Math.sin(a) * 0.045, 0] }, 8));
    v.ball(0.025, 0.025, 0.025, WHITE, { at: [0, 0.28, 0.03] }, 8);
  } else if (form === 'tub' || form === 'shell') {
    v.ball(0.07, 0.06, 0.07, color, { at: [0, 0.055, 0] }, 12).tube(0.035, 0.045, 0.04, color, { at: [0, 0.1, 0] }, 10);
    for (const [x, h] of [[-0.05, 0.16], [0, 0.22], [0.05, 0.14]] as const) {
      stem(x, h, x * 4);
      v.ball(0.032, 0.045, 0.032, '#ff7fa5', { at: [x * 1.6, 0.11 + h, 0] }, 8);
    }
  } else if (form === 'bench' || form === 'deck') {
    v.box(0.11, 0.11, 0.11, WHITE, {}, 0.02);
    ring(6, (a) => v.ball(0.022, 0.075, 0.012, '#4fbf6a', { at: [Math.cos(a) * 0.035, 0.16, Math.sin(a) * 0.035], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] }, 7));
  } else {
    v.tube(0.055, 0.045, 0.06, GOLD, {}, 12).tube(0.016, 0.016, 0.15, WHITE, { at: [0, 0.05, 0] }, 8).ball(0.018, 0.035, 0.018, '#ffb52e', { at: [0, 0.225, 0] }, 8);
  }
  return v;
}

export interface BaseSeat extends SofaColors {
  form: SofaForm;
}

export function baseSeat(s: Shape, seat: BaseSeat, rugColor: string): void {
  const { form, cushion, pillow } = seat;
  const set = SETS[form];
  rug(s, set.rug, WHITE, rugColor);
  const sofa = new Shape();
  SOFAS[form](sofa, seat);
  s.put(sofa, { at: [SOFA_OFFSET, 0, 0] });
  table(s, set.table, '#f2b26b', LIGHT, WOOD);
  stool(s, set.stool, cushion, { basket: RATTAN, cube: pillow, mushroom: '#fff3dc', round: WOOD, pedestal: WOOD, stump: WOOD }[set.stool]);
  s.put(centerpiece(form, pillow), { at: [0.12, 0.685, -0.48] });
}

// ---------- 家具商店賣的座位 ----------

export type ArmForm = 'roll' | 'balls' | 'slab' | 'rail' | 'log';

export interface SeatLook {
  /** 地毯、桌子、凳子和扶手的外形 */
  forms: { rug: RugForm; table: TableForm; stool: StoolForm; arm: ArmForm };
  rug: [string, string];
  frame: string;
  cushion: string;
  arm: string;
  top: string;
  edge: string;
  leg: string;
  stool: string;
  /** 靠背和裝飾；原點是沙發中心 */
  back(s: Shape): void;
  /** 桌上的小擺設 */
  center(): Shape;
}

function arms(s: Shape, form: ArmForm, color: string, trim: string): void {
  for (const z of [-0.83, 0.83]) {
    switch (form) {
      case 'roll':
        s.box(0.84, 0.42, 0.17, color, { at: [0, 0.16, z] }, 0.08).tube(0.12, 0.12, 0.86, color, { at: [-0.43, 0.6, z], rot: [0, 0, -Math.PI / 2] }, 14);
        break;
      case 'balls':
        for (const [x, r] of [[-0.28, 0.19], [0, 0.17], [0.27, 0.15]] as const) s.ball(r, r, 0.14, color, { at: [x, 0.5, z] }, 14);
        s.box(0.8, 0.34, 0.2, color, { at: [0, 0.14, z] }, 0.09);
        break;
      case 'slab':
        s.box(0.84, 0.56, 0.13, color, { at: [0, 0.12, z] }, 0.05).ball(0.16, 0.16, 0.07, trim, { at: [0.18, 0.46, z] }, 14);
        break;
      case 'rail':
        for (const x of [-0.3, 0, 0.3]) s.tube(0.028, 0.028, 0.36, trim, { at: [x, 0.28, z] }, 8);
        s.box(0.88, 0.07, 0.14, color, { at: [0, 0.62, z] }, 0.03);
        break;
      case 'log':
        for (const [y, r] of [[0.26, 0.13], [0.5, 0.12]] as const) s.tube(r, r, 0.86, color, { at: [-0.43, y, z], rot: [0, 0, -Math.PI / 2] }, 14).tube(r * 0.78, r * 0.78, 0.01, trim, { at: [0.43, y, z], rot: [0, 0, -Math.PI / 2] }, 14);
        break;
    }
  }
}

export function seatSet(s: Shape, look: SeatLook): void {
  const { forms } = look;
  rug(s, forms.rug, look.rug[0], look.rug[1]);
  const sofa = new Shape().box(0.88, 0.2, 1.62, look.frame, { at: [0, 0.1, 0] }, 0.06);
  for (const dx of [-0.34, 0.34]) for (const dz of [-0.68, 0.68]) sofa.ball(0.07, 0.07, 0.07, GOLD, { at: [dx, 0.06, dz] }, 10);
  for (const dz of [-0.36, 0.36]) sofa.box(0.72, 0.2, 0.7, look.cushion, { at: [0.08, 0.28, dz] }, 0.09);
  arms(sofa, forms.arm, look.arm, look.edge);
  look.back(sofa);
  s.put(sofa, { at: [SOFA_OFFSET, 0, 0] });
  table(s, forms.table, look.top, look.edge, look.leg);
  s.put(look.center(), { at: [0.12, 0.685, -0.46] });
  stool(s, forms.stool, look.stool, look.leg);
}

// ---------- 家具商店賣的桌椅組 ----------

export interface DiningLook {
  /** 地毯和桌子的外形 */
  forms: { rug: RugForm; table: TableForm };
  rug: [string, string];
  top: string;
  edge: string;
  leg: string;
  /** 一張椅子，原點是椅子中心、正面朝 +x；坐墊頂端約 0.48，左右寬不超過 0.9 */
  chair(s: Shape): void;
  /** 桌子；沒寫就用 forms.table */
  table?(s: Shape): void;
  /** 桌上的小擺設 */
  center(): Shape;
}

/** 客人坐左邊的椅子，對面再擺一張小一點的同款椅子 */
export function diningSet(s: Shape, look: DiningLook): void {
  rug(s, look.forms.rug, look.rug[0], look.rug[1]);
  const chair = new Shape();
  look.chair(chair);
  s.put(chair, { at: [SOFA_OFFSET + 0.05, 0, 0] });
  s.put(chair, { at: [0.74, 0, 0.12], rot: [0, Math.PI, 0], scale: [0.8, 0.9, 0.8] });
  if (look.table) look.table(s);
  else table(s, look.forms.table, look.top, look.edge, look.leg);
  s.put(look.center(), { at: [0.12, 0.685, -0.46] });
}
