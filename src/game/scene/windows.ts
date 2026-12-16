// 後來加的窗戶形狀：吊鐘、雲朵、花朵、菱形、尖拱。同一個外形畫窗景，也做成窗框。
// 單位是公尺：x 從窗戶中心算，y 從窗戶底部算，整扇窗高 1.62、寬 1.85 以內。
import * as THREE from 'three';
import { Shape } from './shape.ts';

export type ExtraWindow = 'bell' | 'cloud' | 'flower' | 'diamond' | 'gothic';

interface Pen {
  moveTo(x: number, y: number): unknown;
  lineTo(x: number, y: number): unknown;
  bezierCurveTo(ax: number, ay: number, bx: number, by: number, x: number, y: number): unknown;
  quadraticCurveTo(ax: number, ay: number, x: number, y: number): unknown;
}

/** 窗戶中心的高度；窗框是從這裡往外放大 */
const MIDDLE = 0.8;

/** 換算座標後再畫 */
function pen(target: Pen, map: (x: number, y: number) => [number, number]): Pen {
  return {
    moveTo: (x, y) => target.moveTo(...map(x, y)),
    lineTo: (x, y) => target.lineTo(...map(x, y)),
    bezierCurveTo: (ax, ay, bx, by, x, y) => target.bezierCurveTo(...map(ax, ay), ...map(bx, by), ...map(x, y)),
    quadraticCurveTo: (ax, ay, x, y) => target.quadraticCurveTo(...map(ax, ay), ...map(x, y)),
  };
}

/** 繞著中心一圈取點，r 是每個角度的半徑 */
function around(p: Pen, count: number, r: (a: number) => [number, number]): void {
  for (let i = 0; i <= count; i++) {
    const a = (i / count) * Math.PI * 2;
    const [rx, ry] = r(a);
    const [x, y] = [Math.sin(a) * rx, MIDDLE + Math.cos(a) * ry];
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
}

export const OUTLINES: Record<ExtraWindow, (p: Pen) => void> = {
  /** 寺廟常見的吊鐘形花頭窗 */
  bell(p) {
    // 左半邊從底部中間往上走到頂端
    const half = (k: number) => {
      p.lineTo(0.66 * k, 0.12);
      p.lineTo(0.72 * k, 0.02);
      p.lineTo(0.8 * k, 0.02);
      p.bezierCurveTo(0.7 * k, 0.3, 0.68 * k, 0.6, 0.72 * k, 0.86);
      p.bezierCurveTo(0.76 * k, 1.16, 0.5 * k, 1.22, 0.32 * k, 1.3);
      p.bezierCurveTo(0.14 * k, 1.38, 0.06 * k, 1.42, 0, 1.58);
    };
    p.moveTo(0, 0.12);
    half(-1);
    // 右半邊倒著走回底部
    p.bezierCurveTo(0.06, 1.42, 0.14, 1.38, 0.32, 1.3);
    p.bezierCurveTo(0.5, 1.22, 0.76, 1.16, 0.72, 0.86);
    p.bezierCurveTo(0.68, 0.6, 0.7, 0.3, 0.8, 0.02);
    p.lineTo(0.72, 0.02);
    p.lineTo(0.66, 0.12);
    p.lineTo(0, 0.12);
  },
  /** 一圈鼓起來的雲朵 */
  cloud(p) {
    const count = 9;
    const at = (i: number): [number, number] => {
      const a = (i / count) * Math.PI * 2;
      return [Math.sin(a) * 0.68, MIDDLE + Math.cos(a) * 0.5];
    };
    p.moveTo(...at(0));
    for (let i = 0; i < count; i++) {
      const a = ((i + 0.5) / count) * Math.PI * 2;
      p.quadraticCurveTo(Math.sin(a) * 1.08, MIDDLE + Math.cos(a) * 0.86, ...at(i + 1));
    }
  },
  /** 六片花瓣 */
  flower(p) {
    around(p, 96, (a) => {
      const r = 0.6 + 0.2 * Math.abs(Math.cos(a * 3));
      return [r, r];
    });
  },
  /** 菱形，四個角稍微切平 */
  diamond(p) {
    const [w, h] = [0.8, 0.78];
    p.moveTo(-0.06, MIDDLE + h - 0.06);
    p.lineTo(-w + 0.06, MIDDLE + 0.06);
    p.lineTo(-w + 0.06, MIDDLE - 0.06);
    p.lineTo(-0.06, MIDDLE - h + 0.06);
    p.lineTo(0.06, MIDDLE - h + 0.06);
    p.lineTo(w - 0.06, MIDDLE - 0.06);
    p.lineTo(w - 0.06, MIDDLE + 0.06);
    p.lineTo(0.06, MIDDLE + h - 0.06);
    p.lineTo(-0.06, MIDDLE + h - 0.06);
  },
  /** 教堂一樣的尖拱 */
  gothic(p) {
    p.moveTo(-0.7, 0);
    p.lineTo(-0.7, 0.72);
    p.bezierCurveTo(-0.7, 1.16, -0.34, 1.44, 0, 1.6);
    p.bezierCurveTo(0.34, 1.44, 0.7, 1.16, 0.7, 0.72);
    p.lineTo(0.7, 0);
    p.lineTo(-0.7, 0);
  },
};

/** 畫在寬 w、高 h 的窗景圖上（w 是 1.85 公尺） */
export function drawOutline(ctx: CanvasRenderingContext2D, form: ExtraWindow, w: number, h: number): void {
  const m = w / 1.85;
  OUTLINES[form](pen(ctx, (x, y) => [w / 2 + x * m, h - y * m]));
}

/** 窗框：外形放大一圈，挖掉窗戶本身；原點是窗戶底部中心，正面朝 +z */
export function windowFrame(form: ExtraWindow, color: string, border = 0.13, depth = 0.08): Shape {
  const outer = new THREE.Shape();
  const k = 1 + border;
  OUTLINES[form](pen(outer, (x, y) => [x * k, MIDDLE + (y - MIDDLE) * k]));
  const hole = new THREE.Path();
  OUTLINES[form](pen(hole, (x, y) => [x, y]));
  outer.holes.push(hole);
  return new Shape().add(new THREE.ExtrudeGeometry(outer, { depth, steps: 1, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }), color);
}
