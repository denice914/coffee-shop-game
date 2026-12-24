// @ts-nocheck 只在做圖示時跑，不會放進遊戲
// 用遊戲自己的模型拍餐點和材料的小圖，拼成一張圖集。由 food.mjs 用 Chrome 打開。
import * as THREE from 'three';
import { ITEM_IDS } from '../../src/game/menu.ts';
import { PICTURES } from '../../src/game/pictures.ts';
import { foodShape } from '../../src/game/scene/food.ts';
import { Shape } from '../../src/game/scene/shape.ts';
import { around } from '../../src/game/scene/tailor.ts';

const [COLS, CELL, DRAWN, BIG] = [8, 96, 90, 384];

/** 碗：外面的顏色、裡面裝的顏色 */
const bowl = (out: string, fill: string, top = 0.1) => new Shape().tube(0.07, 0.05, 0.02, out).tube(0.17, 0.08, 0.1, out, { at: [0, 0.015, 0] }, 28).ring(0.166, 0.012, '#ffffff', { at: [0, 0.114, 0], rot: [Math.PI / 2, 0, 0] }).tube(0.158, 0.158, 0.01, fill, { at: [0, top, 0] }, 28);
/** 一堆粉 */
const heap = (s: Shape, color: string, dark: string, y = 0.1) => {
  s.ball(0.14, 0.07, 0.14, color, { at: [0, y, 0] }, 20);
  for (let i = 0; i < 26; i++) s.ball(0.008, 0.006, 0.008, dark, { at: [Math.cos(i * 2.4) * 0.018 * Math.sqrt(i) * 1.35, y + 0.066 - i * 0.0021, Math.sin(i * 2.4) * 0.018 * Math.sqrt(i) * 1.35] }, 6);
  return s;
};
const jar = (glass: string, lid: string) => new Shape().tube(0.115, 0.11, 0.2, glass, {}, 28).ball(0.115, 0.03, 0.115, glass, { at: [0, 0.2, 0] }, 20).tube(0.1, 0.1, 0.05, lid, { at: [0, 0.215, 0] }, 28);
const bean = (s: Shape, at, color: string, line: string, turn = 0) => {
  s.ball(0.062, 0.042, 0.042, color, { at, rot: [0, turn, 0] }, 16);
  s.ball(0.055, 0.008, 0.007, line, { at: [at[0], at[1] + 0.037, at[2]], rot: [0, turn, 0] }, 10);
};
const beans = (color: string, line: string) => {
  const s = new Shape();
  for (const [x, y, z, a] of [[-0.075, 0.04, 0.03, 0.3], [0.07, 0.04, 0.04, -0.5], [0, 0.04, -0.06, 0.1], [-0.005, 0.1, 0.01, 0.9], [0.115, 0.04, -0.05, 1.2], [-0.12, 0.04, -0.05, -0.9]]) bean(s, [x, y, z], color, line, a);
  return s;
};

/** 材料 */
const STUFF: Record<string, () => Shape> = {
  'raw-beans': () => beans('#a9b878', '#6f7d45'),
  roasted: () => beans('#6b3a1e', '#331708'),
  ground: () => heap(bowl('#ffffff', '#5a3018'), '#6b3d20', '#3a1c0c'),
  'raw-milk': () => new Shape().box(0.17, 0.24, 0.17, '#ffffff', {}, 0.012).box(0.174, 0.09, 0.174, '#58b8f0', { at: [0, 0.05, 0] }, 0.012).box(0.17, 0.1, 0.02, '#ffffff', { at: [0, 0.235, 0.045], rot: [-0.72, 0, 0] }, 0.004).box(0.17, 0.1, 0.02, '#e9f4fb', { at: [0, 0.235, -0.045], rot: [0.72, 0, 0] }, 0.004).box(0.17, 0.05, 0.022, '#58b8f0', { at: [0, 0.3, 0] }, 0.004).ball(0.022, 0.03, 0.006, '#ffffff', { at: [0, 0.09, 0.09] }, 12),
  'raw-matcha': () => heap(bowl('#3f4a5a', '#7cc04a'), '#8fd053', '#5f9c34'),
  'raw-tapioca': () => {
    const s = bowl('#ffffff', '#d9b98a');
    for (let i = 0; i < 19; i++) s.ball(0.03, 0.03, 0.03, i % 3 ? '#e3c79c' : '#d2ae7c', { at: [Math.cos(i * 2.4) * 0.03 * Math.sqrt(i), 0.13 - i * 0.0012, Math.sin(i * 2.4) * 0.03 * Math.sqrt(i)] }, 12);
    return s;
  },
  pearls: () => {
    const s = bowl('#ffffff', '#3a1f14');
    for (let i = 0; i < 19; i++) s.ball(0.03, 0.03, 0.03, i % 3 ? '#2f1710' : '#4a281a', { at: [Math.cos(i * 2.4) * 0.03 * Math.sqrt(i), 0.13 - i * 0.0012, Math.sin(i * 2.4) * 0.03 * Math.sqrt(i)] }, 12).ball(0.008, 0.006, 0.006, '#b98a74', { at: [Math.cos(i * 2.4) * 0.03 * Math.sqrt(i) - 0.009, 0.155 - i * 0.0012, Math.sin(i * 2.4) * 0.03 * Math.sqrt(i) + 0.012] }, 6);
    return s;
  },
  'raw-caramel': () => jar('#e58a24', '#fff2d8').ball(0.05, 0.05, 0.012, '#fff2d8', { at: [0, 0.1, 0.108] }, 14).ball(0.022, 0.028, 0.008, '#c2620e', { at: [0, 0.098, 0.118] }, 12),
  'raw-flour': () => {
    const s = new Shape().box(0.24, 0.23, 0.15, '#f6e7cb', {}, 0.05).box(0.2, 0.05, 0.11, '#ecd7b0', { at: [0, 0.215, 0] }, 0.02).tube(0.07, 0.07, 0.008, '#ffffff', { at: [0, 0.12, 0.076], rot: [Math.PI / 2, 0, 0] }, 24);
    for (const [y, side] of [[0.095, -1], [0.095, 1], [0.12, -1], [0.12, 1], [0.145, -1], [0.145, 1]]) s.ball(0.02, 0.009, 0.006, '#e0a43a', { at: [side * 0.016, y, 0.087], rot: [0, 0, side * 0.7] }, 8);
    return s.box(0.006, 0.08, 0.006, '#c98a28', { at: [0, 0.075, 0.086] }, 0);
  },
  'raw-sugar': () => new Shape().box(0.1, 0.1, 0.1, '#ffffff', { at: [-0.06, 0, 0.02], rot: [0, 0.3, 0] }, 0.014).box(0.1, 0.1, 0.1, '#eef5ff', { at: [0.065, 0, 0], rot: [0, -0.2, 0] }, 0.014).box(0.1, 0.1, 0.1, '#fbfdff', { at: [0, 0.1, 0.01], rot: [0, 0.6, 0] }, 0.014),
  'raw-cream': () => {
    const s = bowl('#ff9ebb', '#fffaf0');
    for (const [r, y] of [[0.135, 0.12], [0.1, 0.165], [0.064, 0.205]]) around(9, (a) => s.ball(r * 0.36, 0.034, r * 0.36, '#fffdf6', { at: [Math.sin(a) * r * 0.72, y, Math.cos(a) * r * 0.72] }, 12));
    return s.ball(0.03, 0.045, 0.03, '#fffdf6', { at: [0, 0.24, 0] }, 12);
  },
  dough: () => new Shape().ball(0.17, 0.11, 0.16, '#f7dca6', { at: [0, 0.1, 0] }, 26).ball(0.09, 0.012, 0.02, '#e3bd7c', { at: [-0.02, 0.2, 0.03], rot: [0, 0.4, 0] }, 12).ball(0.07, 0.012, 0.018, '#e3bd7c', { at: [0.03, 0.198, -0.03], rot: [0, 0.4, 0] }, 12),
  batter: () => bowl('#7cc6e8', '#ffe39a', 0.112).tube(0.012, 0.012, 0.26, '#c98d54', { at: [0.02, 0.1, 0], rot: [0, 0, -0.6] }, 10).ring(0.07, 0.008, '#ffeebf', { at: [-0.02, 0.114, 0.01], rot: [Math.PI / 2, 0, 0] }),
  sponge: () => new Shape().tube(0.17, 0.17, 0.11, '#ffd978', {}, 32).tube(0.172, 0.172, 0.022, '#c98436', { at: [0, 0.1, 0] }, 32).tube(0.172, 0.168, 0.012, '#e0a850', {}, 32),
};

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(BIG, BIG, false);
const scene = new THREE.Scene();
const sun = new THREE.DirectionalLight('#fff4e2', 2.7);
sun.position.set(2.5, 5, 4);
scene.add(sun, new THREE.HemisphereLight('#ffffff', '#ffd2bd', 2));
const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 20);

/** 拍一張，裁掉四周的空白 */
function shoot(shape: Shape): HTMLCanvasElement {
  // 底下的盤子不拍，餐點才夠大
  const tall = shape.parts.filter((part) => (part.computeBoundingBox(), part.boundingBox.max.y > 0.042));
  if (tall.length > 0) shape.parts.splice(0, shape.parts.length, ...tall);
  const [min, max] = shape.bounds();
  const center = min.map((v, i) => (v + max[i]) / 2);
  const radius = Math.hypot(...min.map((v, i) => max[i] - v)) / 2;
  const [turn, up] = [0.35, 0.42];
  const d = (radius / Math.sin(Math.PI / 18)) * 1.05;
  camera.position.set(center[0] + Math.sin(turn) * Math.cos(up) * d, center[1] + Math.sin(up) * d, center[2] + Math.cos(turn) * Math.cos(up) * d);
  camera.lookAt(new THREE.Vector3(...center));
  const mesh = shape.mesh();
  scene.add(mesh);
  renderer.render(scene, camera);
  scene.remove(mesh);
  const c = document.createElement('canvas');
  c.width = c.height = BIG;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(renderer.domElement, 0, 0);
  const { data } = ctx.getImageData(0, 0, BIG, BIG);
  let [x0, y0, x1, y1] = [BIG, BIG, 0, 0];
  for (let i = 3; i < data.length; i += 4) if (data[i] > 20) {
    const [x, y] = [((i - 3) / 4) % BIG, Math.floor((i - 3) / 4 / BIG)];
    [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
  }
  const size = Math.max(x1 - x0, y1 - y0) + 1;
  const out = document.createElement('canvas');
  out.width = out.height = DRAWN * 2;
  const o = out.getContext('2d')!;
  o.imageSmoothingQuality = 'high';
  o.drawImage(c, (x0 + x1) / 2 - size / 2, (y0 + y1) / 2 - size / 2, size, size, 0, 0, DRAWN * 2, DRAWN * 2);
  return out;
}

window.bake = () => {
  const shots = PICTURES.map((id) => shoot(ITEM_IDS.includes(id) ? foodShape(id, 1) : STUFF[id]()));
  const sheet = document.createElement('canvas');
  sheet.width = COLS * CELL;
  sheet.height = Math.ceil(shots.length / COLS) * CELL;
  const ctx = sheet.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  shots.forEach((shot, i) => ctx.drawImage(shot, (i % COLS) * CELL + (CELL - DRAWN) / 2, Math.floor(i / COLS) * CELL + (CELL - DRAWN) / 2, DRAWN, DRAWN));
  return { cols: COLS, rows: Math.ceil(shots.length / COLS), count: shots.length, url: sheet.toDataURL('image/webp', 0.86) };
};
