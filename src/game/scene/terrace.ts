// 店外露台：地板、圍欄、後面的大裝飾和陽傘。造型在 terrace-a.ts、terrace-b.ts，一個場景一種。
import * as THREE from 'three';
import type { DecorId } from '../decors.ts';
import type { Layout } from '../layout.ts';
import { Shape, paint, solid } from './shape.ts';
import { TERRACES_A, type TerraceLook } from './terrace-a.ts';
import { TERRACES_B } from './terrace-b.ts';

export const TERRACES: Record<DecorId, TerraceLook> = { ...TERRACES_A, ...TERRACES_B };

/** 陽傘插在圍欄外面，才不會擋到客人；底下是比較低的人行道 */
const OUTSIDE = 1;
const PARASOL = 0.84;
/** 後面的裝飾縮小、往右一點，不擋到外送機車 */
const GATE = 0.88;
const GROUND = -0.36;

/** glow 是晚上會亮的材質 */
export function buildTerrace(layout: Pick<Layout, 'terrace'>, decor: DecorId, glow: THREE.Material): THREE.Group {
  const root = new THREE.Group();
  if (!layout.terrace) return root;
  const look = TERRACES[decor];
  const [x0, y0, x1, y1] = layout.terrace;
  const [w, d] = [x1 - x0, y1 - y0];

  const px = 110;
  const map = paint(Math.round(w * px), Math.round(d * px), (ctx) => {
    ctx.scale(px, px);
    look.floor(ctx, w, d);
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: 0.75 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set((x0 + x1) / 2, 0.004, (y0 + y1) / 2);
  floor.receiveShadow = true;

  const s = new Shape();
  const light = new Shape();
  /** 一段一段排圍欄，長度湊滿 */
  const run = (length: number, place: (at: number) => { at: [number, number, number]; rot: [number, number, number] }) => {
    const count = Math.max(1, Math.round(length));
    for (let i = 0; i < count; i++) {
      const [part, bulbs] = [new Shape(), new Shape()];
      look.fence(part, bulbs, i);
      const spot = { ...place(((i + 0.5) * length) / count), scale: [length / count, 1, 1] as [number, number, number] };
      s.put(part, spot);
      if (!bulbs.empty) light.put(bulbs, spot);
    }
  };
  run(d, (at) => ({ at: [x1 + 0.08, 0, y1 - at], rot: [0, Math.PI / 2, 0] }));
  run(w, (at) => ({ at: [x0 + at, 0, y1 + 0.1], rot: [0, 0, 0] }));

  const [gate, gateLight] = [new Shape(), new Shape()];
  look.gate(gate, gateLight, w);
  const back = { at: [(x0 + x1) / 2 + 0.24, 0, y0 - 0.1] as [number, number, number], scale: [GATE, GATE, GATE] as [number, number, number] };
  s.put(gate, back);
  if (!gateLight.empty) light.put(gateLight, back);

  // 每張預設的露台桌旁邊一支傘，往裡面歪一點
  const seats = layout.terrace && Math.round(d / 2.9);
  for (let i = 0; i < seats; i++) {
    const [part, bulbs] = [new Shape(), new Shape()];
    look.parasol(part, bulbs);
    const spot = { at: [x1 + OUTSIDE, GROUND, y0 + 0.5 + ((i + 0.5) * (d - 0.7)) / seats] as [number, number, number], rot: [0, 0, 0.05] as [number, number, number], scale: [PARASOL, PARASOL, PARASOL] as [number, number, number] };
    s.put(part, spot);
    if (!bulbs.empty) light.put(bulbs, spot);
  }

  root.add(floor, s.mesh(solid));
  if (!light.empty) root.add(new THREE.Mesh(light.geometry(), glow));
  return root;
}
