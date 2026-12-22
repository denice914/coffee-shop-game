// 比賽的獎盃和突發事件的小道具。每種獎外形都不同：冠軍是雙耳大獎盃、亞軍是高腳杯、季軍是掛在架上的獎牌、參加獎是緞帶花。

import * as THREE from 'three';
import { Shape } from './shape.ts';
import type { Place } from '../contest.ts';

const GOLD = '#ffc42e';
const SILVER = '#d5dde8';
const BRONZE = '#d9864a';
const WOOD = '#8a5a3a';
const SIDES = [-1, 1] as const;

/** 一座獎，原點在底部中間，大約 0.3～0.45 高 */
export function awardShape(place: Place): Shape {
  const s = new Shape();
  switch (place) {
    case 'gold':
      // 方形木底座、粗杯腳、大杯身、兩個大耳朵，頂上一顆星星
      s.box(0.2, 0.06, 0.2, WOOD, {}, 0.015).tube(0.035, 0.06, 0.08, GOLD, { at: [0, 0.06, 0] });
      s.tube(0.11, 0.05, 0.14, GOLD, { at: [0, 0.14, 0] }, 18).ball(0.11, 0.03, 0.11, GOLD, { at: [0, 0.28, 0] }, 16);
      for (const side of SIDES) s.ring(0.045, 0.014, GOLD, { at: [side * 0.12, 0.22, 0], rot: [0, Math.PI / 2, 0] });
      s.ball(0.035, 0.035, 0.02, '#fff3a0', { at: [0, 0.34, 0.02] }, 5).box(0.07, 0.012, 0.004, '#fff', { at: [0, 0.025, 0.101] }, 0.002);
      break;
    case 'silver':
      // 圓底座、細長的杯腳、窄窄的高腳杯
      s.tube(0.08, 0.09, 0.04, '#5c6b80', {}, 18).tube(0.015, 0.02, 0.18, SILVER, { at: [0, 0.04, 0] }, 10);
      s.ball(0.04, 0.02, 0.04, SILVER, { at: [0, 0.22, 0] }, 10).tube(0.075, 0.03, 0.14, SILVER, { at: [0, 0.22, 0] }, 16);
      s.ring(0.075, 0.01, '#ffffff', { at: [0, 0.36, 0], rot: [Math.PI / 2, 0, 0] });
      break;
    case 'bronze':
      // 小木架上掛一面圓獎牌，紅藍緞帶
      s.box(0.18, 0.03, 0.08, WOOD, {}, 0.01);
      for (const side of SIDES) s.box(0.02, 0.26, 0.02, WOOD, { at: [side * 0.08, 0.03, 0] }, 0.005);
      s.box(0.18, 0.02, 0.02, WOOD, { at: [0, 0.28, 0] }, 0.005);
      s.box(0.035, 0.09, 0.006, '#e8434f', { at: [-0.02, 0.19, 0.01], rot: [0, 0, 0.3] }, 0.002).box(0.035, 0.09, 0.006, '#3f7bd9', { at: [0.02, 0.19, 0.01], rot: [0, 0, -0.3] }, 0.002);
      s.tube(0.055, 0.055, 0.015, BRONZE, { at: [0, 0.14, 0.01], rot: [Math.PI / 2, 0, 0] }, 20).ball(0.025, 0.025, 0.006, '#ffd9a8', { at: [0, 0.14, 0.02] }, 5);
      break;
    case 'ribbon':
      // 立起來的緞帶花：一圈花瓣、兩條垂下來的尾巴，插在小木座上
      s.box(0.1, 0.03, 0.06, WOOD, {}, 0.01).box(0.012, 0.12, 0.012, WOOD, { at: [0, 0.03, 0] }, 0.003);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        s.ball(0.035, 0.022, 0.01, i % 2 ? '#7fd3ff' : '#4fb6ff', { at: [Math.cos(a) * 0.05, 0.2 + Math.sin(a) * 0.05, 0], rot: [0, 0, a] }, 8);
      }
      s.tube(0.035, 0.035, 0.012, '#fff', { at: [0, 0.2, 0.004], rot: [Math.PI / 2, 0, 0] }, 14);
      for (const side of SIDES) s.box(0.025, 0.09, 0.005, '#4fb6ff', { at: [side * 0.02, 0.1, 0.006], rot: [0, 0, side * 0.25] }, 0.002);
      break;
  }
  return s;
}

/** 擺這麼多座獎盃的木板多寬 */
export const shelfWidth = (count: number): number => Math.max(0.8, count * 0.32 + 0.16);

/** 牆上的獎盃架：一塊木板，上面依序擺最多 6 座 */
export function awardShelf(places: Place[]): THREE.Group {
  const group = new THREE.Group();
  if (places.length === 0) return group;
  const width = shelfWidth(places.length);
  const shelf = new Shape().box(width, 0.05, 0.26, WOOD, {}, 0.015);
  for (const side of SIDES) shelf.box(0.04, 0.16, 0.04, '#6b4128', { at: [side * (width / 2 - 0.1), -0.16, -0.08] }, 0.01);
  group.add(shelf.mesh());
  places.forEach((place, i) => {
    const mesh = awardShape(place).mesh();
    mesh.position.set((i - (places.length - 1) / 2) * 0.32, 0.05, 0);
    mesh.scale.setScalar(1.2);
    group.add(mesh);
  });
  return group;
}

/** 打翻的一攤水：幾個扁扁的圓疊成不規則的形狀，旁邊倒著一個杯子 */
export function puddle(): THREE.Group {
  const group = new THREE.Group();
  const water = new THREE.MeshStandardMaterial({ color: '#7fc8ff', transparent: true, opacity: 0.75, roughness: 0.05, metalness: 0.1 });
  const s = new Shape();
  for (const [x, z, r] of [[0, 0, 0.32], [0.28, 0.1, 0.2], [-0.25, 0.12, 0.18], [0.08, -0.22, 0.17], [0.42, -0.1, 0.1]] as const) s.tube(r, r, 0.012, '#7fc8ff', { at: [x, 0, z] }, 20);
  group.add(s.mesh(water));
  const cup = new Shape().tube(0.07, 0.055, 0.16, '#fff', { rot: [0, 0, Math.PI / 2] }, 14).tube(0.06, 0.06, 0.005, '#8a5a3a', { at: [0.16, 0.0, 0], rot: [0, 0, Math.PI / 2] }, 12);
  const cupMesh = cup.mesh();
  cupMesh.position.set(-0.35, 0.07, -0.18);
  cupMesh.rotation.y = 0.6;
  group.add(cupMesh);
  return group;
}

/** 牆上的電箱：灰色箱子、黃色閃電標誌 */
export function breakerBox(): THREE.Group {
  const group = new THREE.Group();
  const s = new Shape().box(0.4, 0.5, 0.12, '#8d99ab', {}, 0.02).box(0.34, 0.44, 0.02, '#a9b4c4', { at: [0, 0.03, 0.06] }, 0.01);
  s.box(0.06, 0.16, 0.02, '#ffd23f', { at: [0.02, 0.22, 0.075], rot: [0, 0, 0.4] }, 0.004).box(0.06, 0.16, 0.02, '#ffd23f', { at: [-0.02, 0.12, 0.075], rot: [0, 0, 0.4] }, 0.004);
  group.add(s.mesh());
  return group;
}
