import * as THREE from 'three';
import type { ItemId } from '../menu.ts';
import { Shape } from './shape.ts';

const plate = () => new Shape().tube(0.19, 0.12, 0.03, '#ffffff').tube(0.15, 0.15, 0.032, '#ffd9e2');

function cup(color: string, drink: string): Shape {
  return new Shape()
    .tube(0.2, 0.13, 0.025, '#ffffff')
    .tube(0.125, 0.085, 0.17, color, { at: [0, 0.025, 0] })
    .tube(0.11, 0.11, 0.006, drink, { at: [0, 0.192, 0] })
    .ring(0.05, 0.016, color, { at: [0.14, 0.11, 0] });
}

function strawberry(shape: Shape, x: number, y: number, z: number, size = 1): Shape {
  return shape
    .ball(0.045 * size, 0.055 * size, 0.045 * size, '#ff2d4f', { at: [x, y, z] }, 10)
    .ball(0.03 * size, 0.012 * size, 0.03 * size, '#3fbf4f', { at: [x, y + 0.05 * size, z] }, 8);
}

const MODELS: Record<ItemId, () => Shape> = {
  americano: () => cup('#ff5d73', '#5a2a14'),
  matcha: () =>
    cup('#fff6e0', '#8fd14f').ball(0.045, 0.008, 0.035, '#f6ffe6', { at: [0, 0.2, 0] }),
  fruitTea: () => {
    const s = new Shape()
      .tube(0.115, 0.08, 0.14, '#ff5a36')
      .tube(0.125, 0.115, 0.12, '#ffb52e', { at: [0, 0.14, 0] })
      .tube(0.135, 0.135, 0.02, '#ffffff', { at: [0, 0.26, 0] })
      .tube(0.014, 0.014, 0.2, '#29b6f6', { at: [0.03, 0.26, 0], rot: [0, 0, -0.2] }, 8)
      .tube(0.07, 0.07, 0.02, '#ff9800', { at: [-0.11, 0.25, 0.03], rot: [Math.PI / 2, 0, 0.3] });
    return s;
  },
  cookie: () => {
    const s = plate();
    for (const [x, y, z] of [[-0.06, 0.03, 0.03], [0.07, 0.035, 0.02], [0, 0.07, -0.02]] as const) {
      s.tube(0.085, 0.09, 0.035, '#e8a04c', { at: [x, y, z] });
      for (const a of [0.4, 1.9, 3.3, 4.9]) {
        s.ball(0.016, 0.01, 0.016, '#5a2a14', { at: [x + Math.cos(a) * 0.05, y + 0.036, z + Math.sin(a) * 0.05] }, 6);
      }
    }
    return s;
  },
  pudding: () =>
    strawberry(
      plate()
        .tube(0.09, 0.125, 0.13, '#ffd24a', { at: [0, 0.03, 0] })
        .tube(0.092, 0.1, 0.03, '#a8480f', { at: [0, 0.142, 0] })
        .ball(0.045, 0.035, 0.045, '#ffffff', { at: [0, 0.19, 0] }, 10),
      0, 0.24, 0, 0.7,
    ),
  cake: () => {
    const s = plate()
      .box(0.17, 0.06, 0.22, '#ffe08a', { at: [0, 0.03, 0] }, 0.015)
      .box(0.175, 0.025, 0.225, '#ff6f91', { at: [0, 0.09, 0] }, 0.01)
      .box(0.17, 0.05, 0.22, '#ffe08a', { at: [0, 0.115, 0] }, 0.015)
      .box(0.185, 0.035, 0.235, '#ffffff', { at: [0, 0.162, 0] }, 0.017);
    return strawberry(s, 0, 0.235, 0.03, 1.2);
  },
};

const cache = new Map<ItemId, THREE.BufferGeometry>();

/** 一個可以放餐點的位置；內容改變時只換網格。 */
export class FoodSpot extends THREE.Group {
  private item: ItemId | null = null;
  private mesh: THREE.Mesh | null = null;

  show(item: ItemId | null): void {
    if (item === this.item) return;
    this.item = item;
    if (this.mesh) this.remove(this.mesh);
    this.mesh = null;
    if (!item) return;
    let geometry = cache.get(item);
    if (!geometry) cache.set(item, (geometry = MODELS[item]().geometry()));
    this.mesh = new Shape().ball(0.01, 0.01, 0.01, '#fff').mesh();
    this.mesh.geometry = geometry;
    this.add(this.mesh);
  }
}

export function foodShape(item: ItemId): Shape {
  return MODELS[item]();
}

export function dirtyDishes(): Shape {
  return new Shape()
    .tube(0.2, 0.13, 0.03, '#ffffff', { at: [0.05, 0, 0.1] })
    .ball(0.1, 0.012, 0.07, '#b5703a', { at: [0.05, 0.035, 0.1] }, 8)
    .tube(0.16, 0.1, 0.03, '#ffe1ea', { at: [-0.02, 0.0, -0.25] })
    .tube(0.09, 0.07, 0.13, '#ffffff', { at: [-0.02, 0.03, -0.25], rot: [0, 0, 0.1] })
    .box(0.02, 0.012, 0.24, '#c9d3dd', { at: [0.26, 0.005, 0.12], rot: [0, 0.4, 0] }, 0.005)
    .ball(0.1, 0.035, 0.08, '#fff3c4', { at: [-0.18, 0.02, 0.12] }, 7);
}
