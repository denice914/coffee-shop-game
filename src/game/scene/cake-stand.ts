// 甜點櫃上等人來拿的訂製蛋糕，和飛往露台的氣球托盤。
import * as THREE from 'three';
import type { Cake } from '../cakes.ts';
import { SHOP_SCALE } from '../furniture.ts';
import { COUNTER_HEIGHT, COUNTER_Y, type Layout } from '../layout.ts';
import { FLIGHT_SECONDS, type Flight } from '../sim.ts';
import { cakeShape } from './cake.ts';
import { FoodSpot } from './food.ts';
import { heart, ring } from './parts.ts';
import { Shape } from './shape.ts';

const TABLE_TOP = 0.69 * SHOP_SCALE;
const flame = new THREE.MeshStandardMaterial({ color: '#fff0b8', emissive: '#ffb02e', emissiveIntensity: 1.6 });

/** 一個蛋糕：換了設計才重做模型 */
export class CakeModel extends THREE.Group {
  private key = '';

  show(cake: Cake | null, plate = true): void {
    const key = cake ? JSON.stringify([cake, plate]) : '';
    this.visible = cake !== null;
    if (key === this.key) return;
    this.key = key;
    for (const mesh of this.children as THREE.Mesh[]) mesh.geometry.dispose();
    this.clear();
    if (!cake) return;
    const { s, glow } = cakeShape(cake, plate);
    this.add(s.mesh());
    if (!glow.empty) this.add(new THREE.Mesh(glow.geometry(), flame));
  }
}

/** 甜點櫃上的蛋糕：墊著蕾絲紙，旁邊綁一束氣球和愛心 */
export class CakeStand extends THREE.Group {
  readonly cake = new CakeModel();

  constructor() {
    super();
    const s = new Shape().tube(0.4, 0.4, 0.014, '#ffd3e0', {}, 30);
    ring(18, (a) => s.ball(0.055, 0.012, 0.055, '#ffffff', { at: [Math.cos(a) * 0.39, 0.004, Math.sin(a) * 0.3] }, 8));
    // 櫃子左邊的一束氣球
    ([['#ff8fb0', -0.62, 0.72], ['#7cc8ff', -0.86, 0.58], ['#ffd23f', -0.76, 0.92]] as const).forEach(([color, x, y]) => {
      s.ball(0.13, 0.155, 0.13, color, { at: [x, y, -0.1] }, 12).tube(0.012, 0.028, 0.03, color, { at: [x, y - 0.18, -0.1] }, 6);
      const [dx, dy] = [x + 0.72, y - 0.17];
      s.tube(0.006, 0.006, Math.hypot(dx, dy), '#fff4e6', { at: [-0.72, 0, -0.1], rot: [0, 0, -Math.atan2(dx, dy)] }, 4);
    });
    s.put(heart(0.075, 0.03, '#ff3b5c'), { at: [-0.72, 0.05, -0.06] });
    this.add(s.mesh(), this.cake);
    this.cake.position.y = 0.012;
    this.cake.scale.setScalar(0.86);
    this.visible = false;
  }
}

/** 兩顆氣球吊著的小托盤 */
function balloonTray(): { group: THREE.Group; food: FoodSpot } {
  const s = new Shape().tube(0.26, 0.22, 0.03, '#ffd98a', { at: [0, -0.03, 0] }, 20);
  for (const [side, color] of [[-1, '#ff8fb0'], [1, '#7cc8ff']] as const) {
    s.ball(0.16, 0.19, 0.16, color, { at: [side * 0.17, 0.92, 0] }, 12).tube(0.012, 0.03, 0.035, color, { at: [side * 0.17, 0.7, 0] }, 6);
    for (const z of [-0.14, 0.14]) {
      const long = Math.hypot(0.71, z, 0.05);
      s.tube(0.006, 0.006, long, '#fff4e6', { at: [side * 0.22, 0, z], rot: [-Math.asin(z / long), 0, side * 0.07] }, 4);
    }
  }
  const food = new FoodSpot();
  food.scale.setScalar(1.25);
  return { group: new THREE.Group().add(s.mesh(), food), food };
}

export class Flights extends THREE.Group {
  private readonly trays: { group: THREE.Group; food: FoodSpot }[] = [];

  update(flights: readonly Flight[], layout: Layout, time: number): void {
    while (this.trays.length < flights.length) {
      const tray = balloonTray();
      this.trays.push(tray);
      this.add(tray.group);
    }
    this.trays.forEach(({ group, food }, i) => {
      const flight = flights[i];
      const table = flight && layout.tables[flight.seat];
      group.visible = !!table;
      if (!flight || !table) return;
      food.show(flight.item);
      const k = Math.min(1, Math.max(0, 1 - flight.left / FLIGHT_SECONDS));
      const e = k * k * (3 - 2 * k);
      const [from, to] = [COUNTER_HEIGHT + 0.1, TABLE_TOP + 0.08];
      group.position.set(flight.x + (table.x - flight.x) * e, from + (to - from) * k + Math.sin(k * Math.PI) * 1.5, COUNTER_Y + (table.y - COUNTER_Y) * e);
      group.rotation.set(0, time * 0.6 + i, Math.sin(time * 4 + i) * 0.07);
    });
  }
}
