// 各套風格共用的零件：愛心、星星、月亮、地毯圖案和座位的骨架。
import * as THREE from 'three';
import { Shape } from './shape.ts';

export const WHITE = '#ffffff';
export const GOLD = '#ffc53d';

/** 一件家具的模型：glow 放晚上會亮的零件；deco 放貨架上的裝飾，擺了商品就換成商品。 */
/** move 放大型擺設會一直動的部分，原點是轉軸（家具的 motion.at） */
export type Build = (s: Shape, glow: Shape, deco: Shape, move: Shape) => void;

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

/**
 * 玻璃罐：只畫後半圈的罐壁、上下兩圈罐緣和前面兩道反光，從前面看得到裡面裝的東西。
 * 原點是罐底中心，罐子沿 +y 長高。
 */
export function glassJar(s: Shape, r: number, h: number, tint = '#cfeeff', at: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0]): void {
  const jar = new Shape().tube(r, r, 0.015, tint, {}, 20);
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + ((i + 0.5) / n) * Math.PI;
    jar.box((Math.PI * r) / n + 0.004, h, 0.012, tint, { at: [Math.cos(a) * r, 0, Math.sin(a) * r], rot: [0, -a - Math.PI / 2, 0] }, 0);
  }
  for (const y of [0.01, h]) jar.ring(r, Math.max(0.008, r * 0.06), tint, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
  for (const a of [0.45, 0.75]) jar.box(0.012, h * 0.7, 0.006, '#ffffff', { at: [Math.cos(a) * r, h * 0.15, Math.sin(a) * r], rot: [0, -a - Math.PI / 2, 0] }, 0);
  s.put(jar, { at, rot });
}
