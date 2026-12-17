// 店的品牌模型：門口上方的招牌（六款外形各不同），和杯子上的圖案貼紙。
import * as THREE from 'three';
import { BRAND_COLORS, type Brand, type CupId } from '../brand.ts';
import { HAND, Shape, picture, type Draw, type Vec } from './shape.ts';

const WHITE = '#ffffff';
const GOLD = '#ffcf3f';
const INK = '#3a2418';

/** 招牌的寬度（沿著牆） */
const WIDTH = 2.5;

/** 把店名寫進畫布：字太長就縮小，也可以分兩行 */
function nameText(name: string, color: string, options: { outline?: string; glow?: string; lines?: boolean; font?: number } = {}): Draw {
  return (ctx, w, h) => {
    const chars = [...name];
    const rows = options.lines && chars.length > 4 ? [chars.slice(0, Math.ceil(chars.length / 2)).join(''), chars.slice(Math.ceil(chars.length / 2)).join('')] : [name];
    let size = options.font ?? h * 0.62;
    ctx.font = `900 ${size}px ${HAND}`;
    const widest = Math.max(...rows.map((r) => ctx.measureText(r).width));
    size = Math.min(size, (size * (w * 0.86)) / widest, (h * 0.8) / rows.length);
    ctx.font = `900 ${size}px ${HAND}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rows.forEach((row, i) => {
      const y = h / 2 + (i - (rows.length - 1) / 2) * size * 1.08 + size * 0.04;
      if (options.glow) {
        ctx.shadowColor = options.glow;
        ctx.shadowBlur = size * 0.35;
      }
      if (options.outline) {
        ctx.lineWidth = size * 0.16;
        ctx.strokeStyle = options.outline;
        ctx.lineJoin = 'round';
        ctx.strokeText(row, w / 2, y);
      }
      ctx.fillStyle = color;
      ctx.fillText(row, w / 2, y);
      ctx.shadowBlur = 0;
    });
  };
}

/** 一塊寫著店名的透明底貼圖（只有字），貼在招牌前面 */
const label = (w: number, h: number, at: Vec, draw: Draw) => picture(w, h, at, Math.round(w * 200), Math.round(h * 200), draw, [0, 0, 0], true);

/** 招牌模型：本地座標正面朝 +z、底邊中心在原點。回傳的 glow 是晚上要變亮的材質 */
export function brandSign(brand: Brand): { group: THREE.Group; glow: THREE.MeshStandardMaterial | null } {
  const color = BRAND_COLORS[brand.color]!;
  const group = new THREE.Group();
  const s = new Shape();
  let glow: THREE.MeshStandardMaterial | null = null;
  switch (brand.sign) {
    case 'wood': {
      // 兩根柱子撐著一塊厚木匾，木匾有一圈品牌色的邊
      for (const x of [-WIDTH * 0.38, WIDTH * 0.38]) s.box(0.1, 0.32, 0.1, '#7a4a26', { at: [x, 0, 0] }, 0.02);
      s.box(WIDTH, 0.62, 0.12, '#b9783f', { at: [0, 0.3, 0] }, 0.05).box(WIDTH - 0.12, 0.5, 0.13, color, { at: [0, 0.36, 0] }, 0.04).box(WIDTH - 0.24, 0.4, 0.14, '#d99a5c', { at: [0, 0.41, 0] }, 0.03);
      group.add(label(WIDTH - 0.3, 0.38, [0, 0.42, 0.075], nameText(brand.name, INK, { outline: '#ffe8c8' })));
      break;
    }
    case 'round': {
      // 牆頭一根鐵架伸出來，兩條鍊子吊著一面圓牌
      s.box(0.08, 1.32, 0.08, '#4a4a58', { at: [-0.8, 0, -0.06] }, 0.02).box(1.7, 0.06, 0.06, '#4a4a58', { at: [0, 1.26, -0.06] }, 0.02);
      s.box(0.5, 0.05, 0.05, '#4a4a58', { at: [-0.6, 1.0, -0.06], rot: [0, 0, 0.75] }, 0.01).ball(0.06, 0.06, 0.06, GOLD, { at: [0.85, 1.29, -0.06] }, 8);
      for (const x of [-0.32, 0.32]) s.tube(0.012, 0.012, 0.22, '#8a8a99', { at: [x, 1.05, -0.02] }, 6);
      // 圓柱轉 90 度變成圓牌，中心在 y = 0.62
      s.tube(0.55, 0.55, 0.08, WHITE, { at: [0, 0.62, -0.04], rot: [Math.PI / 2, 0, 0] }, 36);
      s.ring(0.55, 0.045, color, { at: [0, 0.62, 0.04] });
      group.add(label(0.9, 0.62, [0, 0.31, 0.05], nameText(brand.name, color, { lines: true })));
      break;
    }
    case 'cloud': {
      // 一朵蓬蓬的雲，字寫在雲上
      const puffs: [number, number, number][] = [[-0.95, 0.35, 0.32], [-0.5, 0.52, 0.42], [0, 0.6, 0.48], [0.5, 0.52, 0.42], [0.95, 0.35, 0.32], [-0.6, 0.22, 0.3], [0, 0.22, 0.34], [0.6, 0.22, 0.3]];
      for (const [x, y, r] of puffs) s.ball(r, r * 0.85, 0.16, WHITE, { at: [x, y, 0] }, 14);
      for (const x of [-0.45, 0.45]) s.ball(0.06, 0.06, 0.02, '#ffc4d4', { at: [x, 0.3, 0.16] }, 8);
      group.add(label(WIDTH * 0.8, 0.5, [0, 0.2, 0.18], nameText(brand.name, color, { outline: WHITE })));
      break;
    }
    case 'ribbon': {
      // 兩根旗竿掛著一條長緞帶，兩端摺起來分岔
      for (const x of [-WIDTH * 0.5, WIDTH * 0.5]) s.tube(0.03, 0.03, 1.05, '#6e4630', { at: [x, 0, -0.05] }, 8).ball(0.06, 0.06, 0.06, GOLD, { at: [x, 1.08, -0.05] }, 10);
      s.box(WIDTH - 0.3, 0.5, 0.04, color, { at: [0, 0.38, 0] }, 0.01);
      for (const side of [-1, 1]) {
        s.box(0.4, 0.44, 0.04, color, { at: [side * (WIDTH * 0.5 - 0.05), 0.31, -0.06], rot: [0, side * 0.35, 0] }, 0.01);
        for (const dy of [0.31, 0.53]) s.box(0.22, 0.04, 0.05, '#ffffff', { at: [side * (WIDTH * 0.5 + 0.12), dy, -0.1], rot: [0, 0, side * (dy > 0.4 ? -0.6 : 0.6)] }, 0.005);
      }
      for (const dy of [0.4, 0.86]) s.box(WIDTH - 0.32, 0.025, 0.05, '#ffffff', { at: [0, dy, 0.01] }, 0.005);
      group.add(label(WIDTH - 0.5, 0.42, [0, 0.42, 0.03], nameText(brand.name, WHITE)));
      break;
    }
    case 'neon': {
      // 深色底板，外圈一顆顆燈泡，字是會發光的燈管
      s.box(WIDTH, 0.8, 0.1, '#25213a', { at: [0, 0.12, -0.02] }, 0.04);
      for (const x of [-WIDTH * 0.35, WIDTH * 0.35]) s.box(0.06, 0.14, 0.06, '#5a5470', { at: [x, 0, -0.04] }, 0.01);
      const bulbs = new Shape();
      for (let i = 0; i < 14; i++) for (const y of [0.18, 0.86]) bulbs.ball(0.035, 0.035, 0.035, '#fff2a8', { at: [-WIDTH * 0.46 + (i * WIDTH * 0.92) / 13, y, 0.05] }, 6);
      for (const x of [-WIDTH * 0.47, WIDTH * 0.47]) for (let i = 1; i < 4; i++) bulbs.ball(0.035, 0.035, 0.035, '#fff2a8', { at: [x, 0.18 + i * 0.17, 0.05] }, 6);
      glow = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#ffd860', emissiveIntensity: 0.6 });
      group.add(bulbs.mesh(glow));
      const sign = label(WIDTH - 0.4, 0.5, [0, 0.27, 0.04], nameText(brand.name, '#ffffff', { glow: color, outline: color }));
      const material = sign.material as THREE.MeshStandardMaterial;
      material.emissive = new THREE.Color('#ffffff');
      material.emissiveMap = material.map;
      material.emissiveIntensity = 0.55;
      group.add(sign);
      break;
    }
    case 'crown': {
      // 金邊的華麗招牌，頂上一頂皇冠和三顆寶石
      s.box(WIDTH, 0.6, 0.12, GOLD, { at: [0, 0.05, 0] }, 0.05).box(WIDTH - 0.14, 0.48, 0.13, color, { at: [0, 0.11, 0] }, 0.04);
      for (const side of [-1, 1]) s.ball(0.12, 0.2, 0.08, GOLD, { at: [side * (WIDTH * 0.5 + 0.02), 0.35, 0] }, 10);
      s.box(0.8, 0.12, 0.12, GOLD, { at: [0, 0.65, 0] }, 0.03);
      for (const x of [-0.32, -0.16, 0, 0.16, 0.32]) s.tube(0, 0.07, Math.abs(x) < 0.01 ? 0.34 : Math.abs(x) < 0.2 ? 0.24 : 0.28, GOLD, { at: [x, 0.76, 0] }, 8);
      for (const [x, c] of [[-0.22, '#ff3f6e'], [0, '#3fc3ff'], [0.22, '#5fe08a']] as const) s.ball(0.055, 0.055, 0.04, c, { at: [x, 0.71, 0.07] }, 10);
      for (const x of [-0.32, 0, 0.32]) s.ball(0.035, 0.035, 0.035, WHITE, { at: [x, Math.abs(x) < 0.01 ? 1.11 : 1.05, 0] }, 8);
      group.add(label(WIDTH - 0.3, 0.42, [0, 0.14, 0.075], nameText(brand.name, '#fff6d0', { outline: INK })));
      break;
    }
  }
  group.add(s.mesh());
  return { group, glow };
}

/** 招牌放在左牆的門口上方，轉一個角度朝鏡頭，字才看得清楚 */
export const SIGN_TURN = 0.8;
export const SIGN_SIZE = 1.35;

/** 杯子上的圖案貼紙：白色圓底，上面是品牌色的圖案。本地座標正面朝 +z，中心在原點 */
export function cupBadge(cup: CupId, color: string, size: number): Shape | null {
  if (cup === 'plain') return null;
  const s = new Shape().ball(size, size, 0.006, WHITE, {}, 14);
  const z = 0.008;
  const flat = (rx: number, ry: number, at: [number, number], rot = 0, c = color) => s.ball(rx, ry, 0.006, c, { at: [at[0], at[1], z], rot: [0, 0, rot] }, 10);
  const k = size * 0.75;
  switch (cup) {
    case 'heart':
      flat(k * 0.36, k * 0.36, [-k * 0.3, k * 0.18]).ball(k * 0.36, k * 0.36, 0.006, color, { at: [k * 0.3, k * 0.18, z] }, 10);
      s.box(k * 0.62, k * 0.62, 0.012, color, { at: [0, -k * 0.62, z - 0.006], rot: [0, 0, Math.PI / 4] }, 0);
      break;
    case 'star':
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        s.tube(0, k * 0.3, k * 0.62, color, { at: [0, 0, z], rot: [0, 0, -a], scale: [1, 1, 0.04] }, 8);
      }
      flat(k * 0.3, k * 0.3, [0, 0]);
      break;
    case 'paw':
      flat(k * 0.42, k * 0.34, [0, -k * 0.25]);
      for (const [x, y] of [[-0.48, 0.12], [-0.17, 0.42], [0.17, 0.42], [0.48, 0.12]] as const) flat(k * 0.15, k * 0.19, [x * k, y * k]);
      break;
    case 'leaf':
      flat(k * 0.36, k * 0.75, [0.05 * k, 0.05 * k], -0.5);
      s.box(k * 0.06, k * 1.1, 0.012, '#ffffff', { at: [-0.2 * k, -0.55 * k, z + 0.002], rot: [0, 0, -0.5] }, 0);
      break;
    case 'flower':
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        flat(k * 0.28, k * 0.28, [Math.sin(a) * k * 0.45, Math.cos(a) * k * 0.45]);
      }
      flat(k * 0.24, k * 0.24, [0, 0], 0, '#ffd23f');
      break;
    case 'bean':
      flat(k * 0.42, k * 0.62, [0, 0], 0.35);
      s.box(k * 0.07, k * 0.9, 0.012, WHITE, { at: [0.08 * k, -0.43 * k, z + 0.002], rot: [0, 0, 0.35 + 0.15] }, 0);
      break;
  }
  return s;
}
