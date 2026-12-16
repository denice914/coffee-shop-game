// 貨架商品的小模型，和架上擺出來的樣子。
import * as THREE from 'three';
import type { Rack } from '../furniture.ts';
import type { GoodsId, Stock } from '../goods.ts';
import { foodShape } from './food.ts';
import { heart, ring } from './parts.ts';
import { Shape } from './shape.ts';

const WHITE = '#ffffff';
const CREAM = '#fff6dc';

/** 底面在原點，寬度不超過 0.2、高度不超過 0.3。 */
const MODELS: Record<GoodsId, () => Shape> = {
  candy: () => {
    const s = new Shape().tube(0.085, 0.085, 0.17, '#e6f7ff', {}, 14).tube(0.07, 0.07, 0.05, '#ff5f8f', { at: [0, 0.17, 0] }, 14);
    ring(9, (a, i) => s.ball(0.03, 0.03, 0.03, ['#ff3f5e', '#ffd23f', '#35c9b5', '#8f7bff'][i % 4]!, { at: [Math.cos(a) * 0.07, 0.04 + (i % 3) * 0.045, Math.sin(a) * 0.07] }, 7));
    return s;
  },
  teaBag: () =>
    new Shape()
      .box(0.17, 0.2, 0.1, '#5fbf6a', {}, 0.015)
      .box(0.175, 0.07, 0.105, CREAM, { at: [0, 0.06, 0] }, 0.01)
      .ball(0.035, 0.022, 0.01, '#3a9a4a', { at: [0, 0.096, 0.054], rot: [0, 0, 0.5] }, 8)
      .box(0.12, 0.03, 0.06, '#48a356', { at: [0, 0.195, 0] }, 0.01),
  jam: () =>
    new Shape()
      .tube(0.085, 0.08, 0.15, '#ff2f55', {}, 14)
      .tube(0.092, 0.095, 0.05, WHITE, { at: [0, 0.15, 0] }, 14)
      .box(0.1, 0.08, 0.02, CREAM, { at: [0, 0.035, 0.076] }, 0.005)
      .put(heart(0.055, 0.008, '#ff2f55', 0), { at: [0, 0.048, 0.09] }),
  cookieTin: () =>
    new Shape()
      .tube(0.1, 0.1, 0.14, '#3f7de0', {}, 18)
      .tube(0.105, 0.105, 0.04, '#ffd23f', { at: [0, 0.14, 0] }, 18)
      .ball(0.05, 0.05, 0.015, '#e8a04c', { at: [0, 0.07, 0.097] }, 10),
  honey: () =>
    new Shape()
      .ball(0.092, 0.095, 0.092, '#ffb01f', { at: [0, 0.095, 0] }, 14)
      .tube(0.06, 0.065, 0.05, '#8a5230', { at: [0, 0.17, 0] }, 12)
      .box(0.09, 0.05, 0.02, WHITE, { at: [0, 0.07, 0.08] }, 0.005),
  choco: () => {
    const s = new Shape().box(0.15, 0.23, 0.045, '#7a4126', {}, 0.01).box(0.16, 0.13, 0.055, '#ff5f8f', {}, 0.01).box(0.162, 0.025, 0.057, '#ffd23f', { at: [0, 0.1, 0] }, 0.005);
    for (const x of [-0.035, 0.035]) for (const y of [0.15, 0.19]) s.box(0.055, 0.03, 0.01, '#92532f', { at: [x, y, 0.024] }, 0.004);
    return s;
  },
  beans: () =>
    new Shape()
      .box(0.16, 0.24, 0.1, '#a5673c', {}, 0.025)
      .box(0.165, 0.09, 0.105, CREAM, { at: [0, 0.06, 0] }, 0.01)
      .box(0.15, 0.03, 0.04, '#6b3a22', { at: [0, 0.235, 0] }, 0.01)
      .ball(0.03, 0.04, 0.012, '#6b3a22', { at: [0, 0.105, 0.054], rot: [0, 0, 0.4] }, 8),
  cakeBox: () => {
    const s = new Shape()
      .box(0.2, 0.03, 0.2, '#ff8fb3', {}, 0.008)
      .put(foodShape('cake'), { at: [0, 0.02, 0], scale: [0.5, 0.75, 0.5] })
      .box(0.2, 0.03, 0.2, '#ff8fb3', { at: [0, 0.22, 0] }, 0.008);
    for (const side of [-1, 1]) {
      s.box(0.025, 0.22, 0.025, '#ffd3e0', { at: [side * 0.085, 0.02, -0.085] }, 0.005);
      s.ball(0.05, 0.025, 0.025, '#ff3f5e', { at: [side * 0.04, 0.265, 0], rot: [0, 0, side * -0.4] }, 8);
    }
    return s;
  },
  mug: () =>
    new Shape()
      .tube(0.08, 0.07, 0.16, '#35c9b5', {}, 16)
      .tube(0.068, 0.068, 0.006, '#1d8f80', { at: [0, 0.158, 0] }, 16)
      .ring(0.045, 0.014, '#35c9b5', { at: [0.095, 0.085, 0] })
      .put(heart(0.07, 0.012, WHITE, 0), { at: [-0.01, 0.05, 0.076] }),
  charm: () => {
    const fur = '#dc9550';
    const s = new Shape()
      .ball(0.065, 0.07, 0.055, fur, { at: [0, 0.07, 0] }, 10)
      .ball(0.065, 0.06, 0.058, fur, { at: [0, 0.175, 0] }, 12)
      .ball(0.028, 0.02, 0.02, '#ffe3bd', { at: [0, 0.162, 0.05] }, 8)
      .ring(0.025, 0.007, '#ffc53d', { at: [0, 0.255, 0] })
      .ball(0.03, 0.018, 0.015, '#ff3f5e', { at: [0, 0.125, 0.052] }, 8);
    for (const side of [-1, 1]) {
      s.ball(0.024, 0.024, 0.015, fur, { at: [side * 0.048, 0.225, 0] }, 8)
        .ball(0.008, 0.01, 0.006, '#3a1d12', { at: [side * 0.024, 0.187, 0.053] }, 6)
        .ball(0.025, 0.025, 0.035, fur, { at: [side * 0.045, 0.025, 0.035] }, 8);
    }
    return s;
  },
};

const shapes = new Map<GoodsId, Shape>();

export function goodsShape(id: GoodsId): Shape {
  let shape = shapes.get(id);
  if (!shape) shapes.set(id, (shape = MODELS[id]()));
  return shape;
}

/** 一座貨架上的商品；數量變了才重做，整座合成一個網格。 */
export class ShelfGoods extends THREE.Group {
  private key = '';
  private mesh: THREE.Mesh | null = null;

  show(racks: Rack[], stocks: Stock[]): void {
    const shown = racks.map((rack, i) => ({ rack, id: stocks[i]?.id, count: Math.min(rack.count, stocks[i]?.count ?? 0) }));
    const key = shown.map(({ id, count }) => `${id}${count}`).join();
    if (key === this.key) return;
    this.key = key;
    if (this.mesh) {
      this.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh = null;
    }
    const all = new Shape();
    for (const { rack, id, count } of shown) {
      for (let i = 0; id && i < count; i++) {
        all.put(goodsShape(id), { at: [-rack.half + (i * rack.half * 2) / (rack.count - 1), rack.y, 0.06] });
      }
    }
    if (all.empty) return;
    this.mesh = all.mesh();
    this.add(this.mesh);
  }
}
