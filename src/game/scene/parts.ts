// 各套風格共用的零件：愛心、星星、月亮、地毯圖案和座位的骨架。
import * as THREE from 'three';
import { SOFA_OFFSET } from '../layout.ts';
import { Shape } from './shape.ts';

export const WHITE = '#ffffff';
export const GOLD = '#ffc53d';

/** 一件家具的模型：glow 放晚上會亮的零件；deco 放貨架上的裝飾，擺了商品就換成商品。 */
export type Build = (s: Shape, glow: Shape, deco: Shape) => void;

export const ring = (count: number, place: (angle: number, i: number) => void) => {
  for (let i = 0; i < count; i++) place((i * Math.PI * 2) / count, i);
};

/** 把外框壓成有厚度的板子，正面朝 +z；round 是邊緣的圓角。 */
function plate(outline: THREE.Shape, depth: number, round: number, curveSegments = 8): THREE.BufferGeometry {
  return new THREE.ExtrudeGeometry(outline, { depth, steps: 1, curveSegments, bevelEnabled: round > 0, bevelThickness: round, bevelSize: round, bevelSegments: 3 });
}

/** 愛心的板子，底端在原點、正面朝 +z；round 是邊緣的圓角。 */
export function heart(size: number, depth: number, color: string, round = Math.min(depth, size * 0.12)): Shape {
  const k = size - round * 2;
  const outline = new THREE.Shape();
  outline.moveTo(0, 0);
  outline.bezierCurveTo(-0.14 * k, 0.16 * k, -0.52 * k, 0.4 * k, -0.52 * k, 0.69 * k);
  outline.bezierCurveTo(-0.52 * k, 1.04 * k, -0.1 * k, 1.08 * k, 0, 0.78 * k);
  outline.bezierCurveTo(0.1 * k, 1.08 * k, 0.52 * k, 1.04 * k, 0.52 * k, 0.69 * k);
  outline.bezierCurveTo(0.52 * k, 0.4 * k, 0.14 * k, 0.16 * k, 0, 0);
  return new Shape().add(plate(outline, depth, round), color, { at: [0, round, -depth / 2] });
}

/** 五角星，中心在原點；size 是外圈半徑。 */
export function star(size: number, depth: number, color: string, round = Math.min(depth, size * 0.14)): Shape {
  const outline = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = (i % 2 ? 0.52 : 1) * (size - round);
    if (i === 0) outline.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else outline.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new Shape().add(plate(outline, depth, round), color, { at: [0, 0, -depth / 2] });
}

/** 彎月，開口朝右，中心在原點；size 是外圈半徑。 */
export function crescent(size: number, depth: number, color: string, round = Math.min(depth, size * 0.1)): Shape {
  const k = size - round;
  const outline = new THREE.Shape();
  const steps = 18;
  const [tip, inner] = [0.94, 1.4];
  outline.moveTo(Math.cos(tip) * k, Math.sin(tip) * k);
  for (let i = 1; i <= steps; i++) {
    const a = tip + ((Math.PI * 2 - tip * 2) * i) / steps;
    outline.lineTo(Math.cos(a) * k, Math.sin(a) * k);
  }
  for (let i = 1; i < steps; i++) {
    const a = -inner - ((Math.PI * 2 - inner * 2) * i) / steps;
    outline.lineTo((0.45 + Math.cos(a) * 0.82) * k, Math.sin(a) * 0.82 * k);
  }
  return new Shape().add(plate(outline, depth, round), color, { at: [0, 0, -depth / 2] });
}

// ---------- 地毯 ----------

/** 平面圖案：由下往上疊幾層薄片。 */
export const disc = (s: Shape, rx: number, rz: number, color: string, x: number, z: number, top: number, rot = 0) => s.tube(1, 1, top, color, { at: [x, 0, z], rot: [0, rot, 0], scale: [rx, 1, rz] }, 28);

// ---------- 座位 ----------

export interface SeatLook {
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

/** 和原本的座位同樣大小，客人坐的位置才對得上。 */
export function seatSet(s: Shape, look: SeatLook): void {
  s.box(2.15, 0.025, 1.95, look.rug[0], { at: [-0.4, 0, 0] }, 0.01);
  s.box(2.0, 0.03, 1.8, look.rug[1], { at: [-0.4, 0, 0] }, 0.01);

  const sofa = new Shape().box(0.88, 0.2, 1.62, look.frame, { at: [0, 0.1, 0] }, 0.06);
  for (const dx of [-0.34, 0.34]) for (const dz of [-0.68, 0.68]) sofa.ball(0.07, 0.07, 0.07, GOLD, { at: [dx, 0.06, dz] }, 10);
  for (const dz of [-0.36, 0.36]) sofa.box(0.72, 0.2, 0.7, look.cushion, { at: [0.08, 0.28, dz] }, 0.09);
  for (const dz of [-0.83, 0.83]) {
    sofa.box(0.84, 0.42, 0.17, look.arm, { at: [0, 0.16, dz] }, 0.08);
    sofa.tube(0.12, 0.12, 0.86, look.arm, { at: [-0.43, 0.6, dz], rot: [0, 0, -Math.PI / 2] }, 14);
  }
  look.back(sofa);
  s.put(sofa, { at: [SOFA_OFFSET, 0, 0] });

  s.box(0.86, 0.06, 1.32, look.edge, { at: [0, 0.6, 0] }, 0.03);
  s.box(0.8, 0.085, 1.24, look.top, { at: [0, 0.6, 0] }, 0.04);
  s.tube(0.08, 0.1, 0.6, look.leg, {}, 14).tube(0.1, 0.32, 0.08, look.leg, {}, 18);
  s.put(look.center(), { at: [0.12, 0.685, -0.46] });

  const [ox, oz] = [0.72, 0.15];
  s.tube(0.23, 0.2, 0.12, look.stool, { at: [ox, 0.34, oz] }).tube(0.05, 0.06, 0.32, look.leg, { at: [ox, 0.04, oz] }, 10).tube(0.1, 0.17, 0.06, look.leg, { at: [ox, 0, oz] });
}
