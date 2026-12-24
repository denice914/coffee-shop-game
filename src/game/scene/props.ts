// 故事演出用的道具：打翻的咖啡、終點拱門、戒指盒、簽書桌、望遠鏡、小舞台……每一樣外形都不同。
// 原點在底部中間；拿在手上的道具（held）以手的位置為原點。
import * as THREE from 'three';
import type { PropId } from '../scenes.ts';
import { stroller } from './folks.ts';
import { drawRich } from '../icons.ts';
import { HAND, Shape, picture, type Draw } from './shape.ts';

const WOOD = '#c98a52';
const DARK = '#7a4a2a';
const GOLD = '#ffc42e';
const CREAM = '#fff6e6';
const SIDES = [-1, 1] as const;
const HALF = Math.PI / 2;

const group = (...parts: THREE.Object3D[]): THREE.Group => {
  const all = new THREE.Group();
  for (const part of parts) all.add(part);
  return all;
};
/** 自己會發光的零件，晚上也看得清楚 */
const glow = (shape: Shape, color: string, strength = 0.9) => {
  const mesh = shape.mesh(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: strength, roughness: 0.5 }));
  mesh.castShadow = false;
  return mesh;
};

function flower(s: Shape, x: number, y: number, z: number, size: number, petal: string, middle: string): void {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    s.ball(size * 0.55, size * 0.3, size * 0.55, petal, { at: [x + Math.cos(a) * size * 0.6, y, z + Math.sin(a) * size * 0.6] }, 7);
  }
  s.ball(size * 0.4, size * 0.34, size * 0.4, middle, { at: [x, y + size * 0.14, z] }, 7);
}

const text = (ctx: CanvasRenderingContext2D, words: string, x: number, y: number, size: number, color: string) => {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px ${HAND}`;
  ctx.textBaseline = 'middle';
  drawRich(ctx, words, x, y, size);
  ctx.textAlign = 'center';
};

/** 橫幅：緞帶底、兩端剪成燕尾 */
const ribbon = (words: string, color: string): Draw => (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(4, 8);
  ctx.lineTo(w - 4, 8);
  ctx.lineTo(w - h * 0.35, h / 2);
  ctx.lineTo(w - 4, h - 8);
  ctx.lineTo(4, h - 8);
  ctx.lineTo(h * 0.35, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 9]);
  ctx.strokeRect(h * 0.45, 20, w - h * 0.9, h - 40);
  text(ctx, words, w / 2, h / 2 + 3, h * 0.46, '#fff');
};

/** 素描：一個冒著熱氣的咖啡杯 */
const sketch: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#fffdf6';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#5b5560';
  ctx.lineWidth = w * 0.02;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.25, h * 0.5);
  ctx.quadraticCurveTo(w * 0.28, h * 0.78, w * 0.5, h * 0.78);
  ctx.quadraticCurveTo(w * 0.7, h * 0.78, w * 0.72, h * 0.5);
  ctx.closePath();
  ctx.moveTo(w * 0.72, h * 0.55);
  ctx.quadraticCurveTo(w * 0.88, h * 0.56, w * 0.68, h * 0.7);
  ctx.moveTo(w * 0.2, h * 0.84);
  ctx.lineTo(w * 0.78, h * 0.84);
  for (const x of [0.4, 0.55]) {
    ctx.moveTo(w * x, h * 0.42);
    ctx.quadraticCurveTo(w * (x + 0.07), h * 0.34, w * x, h * 0.27);
    ctx.quadraticCurveTo(w * (x - 0.07), h * 0.2, w * x, h * 0.13);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 140, 150, .5)';
  ctx.beginPath();
  ctx.arc(w * 0.48, h * 0.64, w * 0.07, 0, Math.PI * 2);
  ctx.fill();
};

/** 新書封面：夕陽下的窗邊座位 */
const bookCover: Draw = (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#5a4a9c');
  sky.addColorStop(0.5, '#ff8f7a');
  sky.addColorStop(1, '#ffd28a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(w * 0.66, h * 0.52, w * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f4f';
  for (const [x, top, wide] of [[0.05, 0.5, 0.16], [0.23, 0.58, 0.12], [0.8, 0.46, 0.15]] as const) ctx.fillRect(w * x, h * top, w * wide, h * (0.7 - top));
  ctx.strokeStyle = '#6b3f2a';
  ctx.lineWidth = w * 0.045;
  ctx.strokeRect(w * 0.03, h * 0.02, w * 0.94, h * 0.7);
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h * 0.7);
  ctx.stroke();
  ctx.fillStyle = '#8a4f33';
  ctx.fillRect(0, h * 0.7, w, h * 0.3);
  ctx.fillStyle = '#fff';
  for (const x of [0.36, 0.62]) {
    ctx.beginPath();
    ctx.roundRect(w * x - w * 0.05, h * 0.63, w * 0.1, h * 0.08, 4);
    ctx.fill();
  }
  text(ctx, '窗邊的座位', w / 2, h * 0.86, w * 0.14, '#ffe9b8');
};

const bannerPoles = (s: Shape, half: number, top: number, color: string) => {
  for (const side of SIDES) s.tube(0.028, 0.034, top, color, { at: [side * half, 0, 0] }, 10).ball(0.055, 0.055, 0.055, GOLD, { at: [side * half, top + 0.03, 0] }, 10).tube(0.13, 0.17, 0.05, DARK, { at: [side * half, 0, 0] }, 16);
};

/** 坐在籃子裡的小貓；每隻毛色和耳朵都不同 */
export function kittenIn(s: Shape, at: [number, number, number], fur: string, patch: string, turn: number, size = 1): void {
  const k = new Shape().ball(0.1, 0.09, 0.1, fur, { at: [0, 0.05, 0] }, 11).ball(0.088, 0.078, 0.08, fur, { at: [0, 0.155, 0.045] }, 12).ball(0.04, 0.028, 0.024, '#fffaf2', { at: [0, 0.135, 0.115] }, 8).ball(0.011, 0.008, 0.007, '#ff8fa3', { at: [0, 0.15, 0.137] }, 5);
  for (const side of SIDES) {
    k.tube(0.004, 0.032, 0.06, side > 0 ? patch : fur, { at: [side * 0.052, 0.21, 0.035], rot: [0, 0, side * -0.28] }, 5).ball(0.013, 0.017, 0.008, '#33262c', { at: [side * 0.034, 0.168, 0.118] }, 7).ball(0.026, 0.02, 0.03, '#fffaf2', { at: [side * 0.045, 0.012, 0.105] }, 7);
  }
  k.ball(0.045, 0.035, 0.045, patch, { at: [0.035, 0.205, 0.03] }, 8).tube(0.012, 0.018, 0.11, patch, { at: [-0.06, 0.04, -0.09], rot: [0.5, 0, 0.7] }, 6);
  s.put(k, { at, rot: [0, turn, 0], scale: [size, size, size] });
}

/** 一位歌手的剪影：蓬蓬裙、雙馬尾、舉起的手 */
const singer: Draw = (ctx, w, h) => {
  const back = ctx.createLinearGradient(0, 0, w, h);
  back.addColorStop(0, '#ff7fc0');
  back.addColorStop(0.55, '#a56bf0');
  back.addColorStop(1, '#4fb8f0');
  ctx.fillStyle = back;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.22)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5, -h * 0.1);
    ctx.lineTo(w * (i * 0.28 - 0.2), h);
    ctx.lineTo(w * (i * 0.28 - 0.06), h);
    ctx.fill();
  }
  const blob = (x: number, y: number, rx: number, ry: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(w * x, h * y, w * rx, h * ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  blob(0.3, 0.4, 0.08, 0.13, '#5a2f6a');
  blob(0.7, 0.4, 0.08, 0.13, '#5a2f6a');
  blob(0.5, 0.33, 0.17, 0.13, '#5a2f6a');
  blob(0.5, 0.36, 0.125, 0.1, '#ffe3d2');
  blob(0.5, 0.27, 0.15, 0.06, '#5a2f6a');
  ctx.fillStyle = '#fff6fb';
  ctx.beginPath();
  ctx.moveTo(w * 0.43, h * 0.47);
  ctx.lineTo(w * 0.57, h * 0.47);
  ctx.lineTo(w * 0.76, h * 0.74);
  ctx.lineTo(w * 0.24, h * 0.74);
  ctx.fill();
  ctx.strokeStyle = '#ffe3d2';
  ctx.lineWidth = w * 0.055;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.56, h * 0.51);
  ctx.lineTo(w * 0.8, h * 0.28);
  ctx.moveTo(w * 0.44, h * 0.51);
  ctx.lineTo(w * 0.36, h * 0.6);
  ctx.stroke();
  for (const [x, y] of [[0.45, 0.37], [0.55, 0.37]] as const) blob(x, y, 0.016, 0.018, '#33262c');
  for (const [x, y, r] of [[0.12, 0.14, 0.04], [0.88, 0.12, 0.05], [0.9, 0.55, 0.035], [0.1, 0.62, 0.045]] as const) text(ctx, '★', w * x, h * y, w * r * 3, '#fff3a8');
  text(ctx, '小葵', w / 2, h * 0.86, w * 0.17, '#ffffff');
};

const MODELS: Record<PropId, () => THREE.Object3D> = {
  // 打開的喜帖：愛心封蠟和一杯咖啡
  // 一張寫滿字的食譜卡，夾著一根小打蛋器
  recipe: () => {
    const s = new Shape().box(0.34, 0.26, 0.012, '#fff3d6', { at: [0, -0.06, 0], rot: [-0.25, 0, 0.05] }, 0.004).box(0.34, 0.05, 0.016, '#ff9db5', { at: [-0.007, 0.13, -0.045], rot: [-0.25, 0, 0.05] }, 0.004);
    for (let i = 0; i < 4; i++) s.box(i === 3 ? 0.1 : 0.17, 0.01, 0.006, '#c9a27a', { at: [0.05, 0.095 - i * 0.036, -0.026 + i * 0.009], rot: [-0.25, 0, 0.05] }, 0);
    s.ball(0.045, 0.012, 0.045, '#e8a04c', { at: [-0.1, 0.04, -0.006], rot: [HALF - 0.25, 0, 0] }, 12).ball(0.03, 0.016, 0.03, '#fff6e6', { at: [-0.1, 0.05, 0.002], rot: [HALF - 0.25, 0, 0] }, 10);
    s.tube(0.01, 0.012, 0.14, WOOD, { at: [0.2, -0.02, 0.03], rot: [0, 0, -0.35] }, 8);
    for (const turn of [0, HALF]) s.ring(0.04, 0.006, '#b9c4d0', { at: [0.262, 0.145, 0.03], rot: [0, turn, -0.35], scale: [0.8, 1.35, 1] });
    return group(s.mesh());
  },
  // 小料理台：大碗裡的麵糊、蛋、麵粉袋和擀麵棍
  mixing: () => {
    const s = new Shape().box(0.92, 0.05, 0.46, WOOD, { at: [0, 0.56, 0] }, 0.015).box(0.84, 0.44, 0.38, '#fff1dc', { at: [0, 0.1, 0] }, 0.02).box(0.88, 0.1, 0.42, DARK, {}, 0.02);
    for (const x of [-0.2, 0.2]) s.box(0.34, 0.3, 0.02, '#ffd9a8', { at: [x, 0.18, 0.19] }, 0.01).ball(0.018, 0.018, 0.018, GOLD, { at: [x * 0.4, 0.34, 0.21] }, 8);
    s.tube(0.19, 0.1, 0.15, '#7fc8e8', { at: [0, 0.61, 0] }, 20).ring(0.19, 0.012, '#ffffff', { at: [0, 0.76, 0], rot: [HALF, 0, 0] }).ball(0.165, 0.05, 0.165, '#fff0c2', { at: [0, 0.745, 0] }, 16);
    s.tube(0.014, 0.014, 0.3, WOOD, { at: [0.05, 0.76, 0.02], rot: [0, 0, -0.5] }, 8);
    s.box(0.17, 0.24, 0.12, '#ffffff', { at: [-0.33, 0.61, -0.06], rot: [0, 0.2, 0] }, 0.03).box(0.11, 0.08, 0.01, '#ff8fb0', { at: [-0.322, 0.68, 0.004], rot: [0, 0.2, 0] }, 0);
    for (const [x, z, color] of [[0.3, 0.02, '#ffe3c4'], [0.38, -0.04, '#fff6e6'], [0.35, 0.09, '#ffd6ac']] as const) s.ball(0.036, 0.046, 0.036, color, { at: [x, 0.65, z] }, 10);
    s.tube(0.028, 0.028, 0.24, '#e8b47a', { at: [-0.38, 0.64, 0.16], rot: [0, 0, -HALF] }, 10);
    for (const x of [-0.42, -0.1]) s.ball(0.018, 0.018, 0.018, DARK, { at: [x, 0.64, 0.16] }, 7);
    return group(s.mesh());
  },
  invitation: () => {
    const s = new Shape().box(0.24, 0.32, 0.014, '#fff6ef', { at: [-0.12, -0.05, 0], rot: [-0.2, 0.35, 0] }, 0.004).box(0.24, 0.32, 0.014, '#ffdfe6', { at: [0.12, -0.05, 0], rot: [-0.2, -0.35, 0] }, 0.004);
    s.tube(0.045, 0.034, 0.06, '#ffffff', { at: [0.12, 0.05, 0.035], rot: [-0.2, -0.35, 0] }, 12).tube(0.04, 0.04, 0.008, '#7a4a2a', { at: [0.12, 0.107, 0.024], rot: [-0.2, -0.35, 0] }, 12);
    for (const side of SIDES) s.ball(0.03, 0.03, 0.012, '#e8344e', { at: [-0.12 + side * 0.02, 0.12, 0.02], rot: [0, 0.35, 0] }, 9);
    s.ball(0.026, 0.03, 0.012, '#e8344e', { at: [-0.12, 0.095, 0.022], rot: [0, 0.35, 0.78] }, 8);
    for (let i = 0; i < 3; i++) s.box(0.14, 0.008, 0.006, '#e8a0ae', { at: [-0.12, 0.045 - i * 0.035, 0.02], rot: [-0.2, 0.35, 0] }, 0);
    return group(s.mesh());
  },
  stroller: () => {
    const g = group(stroller().mesh());
    g.rotation.y = 0.35;
    return g;
  },
  // 抱在懷裡的一大疊新書
  bookstack: () => {
    const s = new Shape();
    ['#e8737f', '#7f9be8', '#ffc66b', '#e8737f', '#7fcf9b', '#7f9be8', '#e8737f'].forEach((color, i) => s.box(0.36, 0.062, 0.27, color, { at: [Math.sin(i * 2.1) * 0.02, i * 0.066, Math.cos(i * 1.7) * 0.014], rot: [0, Math.sin(i * 1.9) * 0.14, 0] }, 0.01).box(0.33, 0.044, 0.02, '#fffaf0', { at: [Math.sin(i * 2.1) * 0.02, i * 0.066 + 0.009, 0.128 + Math.cos(i * 1.7) * 0.014], rot: [0, Math.sin(i * 1.9) * 0.14, 0] }, 0));
    return group(s.mesh());
  },
  // 金框的大幅原稿，靠著木頭畫架
  original: () => {
    const s = new Shape();
    for (const side of SIDES) s.tube(0.026, 0.03, 1.6, DARK, { at: [side * 0.42, 0, 0.1], rot: [-0.1, 0, side * 0.12] }, 8);
    s.tube(0.026, 0.03, 1.55, DARK, { at: [0, 0, -0.4], rot: [0.26, 0, 0] }, 8).box(1.1, 0.06, 0.12, DARK, { at: [0, 0.4, 0.08] }, 0.012);
    s.box(1.0, 1.2, 0.06, GOLD, { at: [0, 0.45, 0.04], rot: [-0.1, 0, 0] }, 0.02);
    for (const x of SIDES) for (const y of [0.47, 1.6]) s.ball(0.07, 0.07, 0.045, '#ffe08a', { at: [x * 0.48, y, y > 1 ? -0.05 : 0.07] }, 10);
    return group(s.mesh(), picture(0.84, 1.04, [0, 0.53, 0.068], 336, 416, bookCover, [-0.1, 0, 0]));
  },
  // 鋪著毯子的籃子，擠著三隻小貓
  kittens: () => {
    const s = new Shape().tube(0.33, 0.26, 0.2, '#d9a35e', {}, 18).ring(0.33, 0.026, '#b87f3c', { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0] }).tube(0.29, 0.29, 0.02, '#8fd0ea', { at: [0, 0.16, 0] }, 18).ring(0.31, 0.018, '#b87f3c', { at: [0, 0.2, 0] }, Math.PI);
    for (let i = 0; i < 3; i++) s.ring(0.29 + i * 0.012, 0.008, '#b87f3c', { at: [0, 0.05 + i * 0.05, 0], rot: [Math.PI / 2, 0, 0] });
    kittenIn(s, [-0.14, 0.17, 0.06], '#9aa3b4', '#6f788c', 0.35);
    kittenIn(s, [0.14, 0.17, 0.07], '#ffd9a0', '#e89a4a', -0.35);
    kittenIn(s, [0, 0.18, -0.11], '#fff6ea', '#4a4350', 0.05, 1.05);
    return group(s.mesh());
  },
  // 大大的黑膠唱片套，唱片露出一半
  album: () => {
    const s = new Shape().tube(0.2, 0.2, 0.012, '#2b2436', { at: [0.13, 0.12, -0.012], rot: [Math.PI / 2 - 0.2, 0, 0] }, 26).tube(0.065, 0.065, 0.016, GOLD, { at: [0.13, 0.12, -0.012], rot: [Math.PI / 2 - 0.2, 0, 0] }, 16).box(0.44, 0.44, 0.016, '#ffffff', { at: [-0.02, -0.1, 0.01], rot: [-0.2, 0, 0] }, 0.004);
    return group(s.mesh(), picture(0.42, 0.42, [-0.02, -0.09, 0.027], 300, 300, singer, [-0.2, 0, 0]));
  },
  // 兩支發光的應援棒
  lightStick: () => {
    const s = new Shape();
    const light = new Shape();
    for (const side of SIDES) {
      s.tube(0.018, 0.02, 0.14, '#ffffff', { at: [side * 0.1, -0.04, 0], rot: [0, 0, side * -0.3] }, 8);
      light.ball(0.06, 0.06, 0.035, '#ffffff', { at: [side * 0.155, 0.17, 0] }, 10).ball(0.035, 0.05, 0.03, '#ffffff', { at: [side * 0.145, 0.12, 0] }, 8);
    }
    return group(s.mesh(), glow(light, '#ff8fd0', 1.4));
  },
  // 一攤咖啡、滾出去的杯子和飛掉的杯蓋
  spill: () => {
    const s = new Shape();
    for (const [x, z, r] of [[0, 0, 0.24], [0.2, 0.06, 0.16], [-0.2, 0.05, 0.13], [0.07, -0.13, 0.13], [0.36, -0.04, 0.07], [-0.34, -0.04, 0.05]] as const) s.tube(r, r, 0.012, '#7a4526', { at: [x, 0.005, z] }, 18);
    s.tube(0.075, 0.06, 0.18, '#ffffff', { at: [-0.32, 0.08, 0.14], rot: [0, 0.5, Math.PI / 2] }, 16).tube(0.079, 0.07, 0.08, '#ff8fa8', { at: [-0.37, 0.08, 0.17], rot: [0, 0.5, Math.PI / 2] }, 16);
    s.tube(0.085, 0.085, 0.02, '#f4ede2', { at: [0.42, 0.01, 0.18] }, 16);
    return group(s.mesh());
  },
  // 終點拱門：黑白格橫幅和一排小旗子
  finish: () => {
    const s = new Shape();
    bannerPoles(s, 0.95, 1.95, '#e8434f');
    for (let i = 0; i < 9; i++) s.tube(0, 0.07, 0.14, ['#ffcf3f', '#4fb6ff', '#ff7a9a', '#6fce7a'][i % 4]!, { at: [-0.8 + i * 0.2, 1.52, 0.02], rot: [Math.PI, 0, 0], scale: [1, 1, 0.2] }, 4);
    const sign = picture(1.86, 0.4, [0, 1.55, 0], 372, 80, (ctx, w, h) => {
      for (let y = 0; y < 4; y++) for (let x = 0; x < 19; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#ffffff' : '#2b1c22';
        ctx.fillRect(x * 20, y * 20, 20, 20);
      }
      ctx.fillStyle = '#e8434f';
      ctx.beginPath();
      ctx.roundRect(w / 2 - 88, 8, 176, h - 16, 16);
      ctx.fill();
      text(ctx, '🏁 終點', w / 2, h / 2 + 3, 40, '#fff');
    });
    return group(s.mesh(), sign);
  },
  // 打開的絨布盒和一顆大鑽石
  ring: () => {
    const s = new Shape().box(0.2, 0.09, 0.17, '#c8324e', { at: [0, -0.05, 0] }, 0.025).box(0.2, 0.17, 0.05, '#c8324e', { at: [0, 0.03, -0.09], rot: [-0.25, 0, 0] }, 0.02).box(0.15, 0.02, 0.12, CREAM, { at: [0, 0.035, 0.005] }, 0.008).ring(0.05, 0.011, GOLD, { at: [0, 0.09, 0.01] });
    const gem = new Shape().tube(0.045, 0, 0.05, '#ffffff', { at: [0, 0.135, 0.01] }, 6).tube(0.028, 0.045, 0.02, '#ffffff', { at: [0, 0.185, 0.01] }, 6);
    return group(s.mesh(), glow(gem, '#bfeaff', 0.7));
  },
  // 花束：一圈包裝紙、七朵大小不一的花和緞帶
  flowers: () => {
    const s = new Shape().tube(0.17, 0.035, 0.3, '#fff0f4', { at: [0, -0.16, 0] }, 10).tube(0.18, 0.12, 0.09, '#ffc3d4', { at: [0, 0.05, 0] }, 10);
    const colors: [string, string][] = [['#ff6f91', '#ffe08a'], ['#ffffff', '#ffc42e'], ['#ffb3c7', '#ff6f91'], ['#ff9b6a', '#fff2c4'], ['#fff3a0', '#e8894a'], ['#d49bff', '#fff'], ['#ff8fb0', '#ffe08a']];
    colors.forEach(([petal, middle], i) => {
      const a = (i / 6) * Math.PI * 2;
      if (i === 6) flower(s, 0, 0.24, 0, 0.085, petal, middle);
      else flower(s, Math.cos(a) * 0.12, 0.18 + (i % 2) * 0.02, Math.sin(a) * 0.12, 0.07, petal, middle);
    });
    for (let i = 0; i < 5; i++) s.ball(0.05, 0.014, 0.03, '#5fb86a', { at: [Math.cos(i * 1.3 + 0.5) * 0.18, 0.13, Math.sin(i * 1.3 + 0.5) * 0.18], rot: [0, -i * 1.3, 0.4] }, 7);
    for (const side of SIDES) s.ball(0.05, 0.03, 0.02, '#ff4f7a', { at: [side * 0.05, -0.05, 0.08], rot: [0, 0, side * 0.5] }, 8);
    return group(s.mesh());
  },
  // 畫架和畫到一半的素描
  easel: () => {
    const s = new Shape();
    for (const side of SIDES) s.box(0.035, 1.25, 0.035, WOOD, { at: [side * 0.2, 0, 0.08], rot: [-0.14, 0, side * 0.1] }, 0.008);
    s.box(0.035, 1.15, 0.035, WOOD, { at: [0, 0, -0.32], rot: [0.24, 0, 0] }, 0.008).box(0.56, 0.035, 0.09, DARK, { at: [0, 0.52, 0.05] }, 0.01);
    s.box(0.5, 0.6, 0.02, '#f4ede2', { at: [0, 0.56, 0.02], rot: [-0.14, 0, 0] }, 0.006);
    const g = group(s.mesh(), picture(0.46, 0.55, [0, 0.585, 0.035], 230, 276, sketch, [-0.14, 0, 0]));
    g.rotation.y = -0.75;
    return g;
  },
  // 撕下來的那張畫
  drawing: () => group(new Shape().box(0.34, 0.42, 0.012, '#fffdf6', { at: [0, -0.08, 0], rot: [-0.25, 0, 0] }, 0.004).mesh(), picture(0.32, 0.4, [0, -0.07, 0.012], 200, 250, sketch, [-0.25, 0, 0])),
  // 散在地上的草稿和鉛筆
  papers: () => {
    const g = group();
    const s = new Shape();
    for (const [x, z, turn] of [[-0.55, 0.05, 0.4], [-0.2, 0.2, -0.3], [0.62, 0.02, -0.6], [0.3, 0.22, 0.25], [0.02, -0.05, 0.1]] as const) s.box(0.3, 0.008, 0.38, '#fffdf6', { at: [x, 0.004, z], rot: [0, turn, 0] }, 0.003);
    s.tube(0.014, 0.014, 0.2, '#ffcf3f', { at: [-0.35, 0.026, 0.34], rot: [0, 0.6, Math.PI / 2] }, 6).tube(0, 0.014, 0.04, '#4a3a3a', { at: [-0.55, 0.026, 0.34], rot: [0, 0.6, Math.PI / 2] }, 6).tube(0.014, 0.014, 0.2, '#4fb6ff', { at: [0.72, 0.026, 0.3], rot: [0, -0.4, Math.PI / 2] }, 6);
    g.add(s.mesh());
    [[-0.55, 0.05, 0.4], [-0.2, 0.2, -0.3], [0.3, 0.22, 0.25], [0.62, 0.02, -0.6]].forEach(([x, z, turn]) => {
      const page = picture(0.27, 0.34, [0, 0, 0], 108, 136, sketch);
      page.geometry.translate(0, -0.17, 0);
      const flat = group(page);
      page.rotation.x = -Math.PI / 2;
      flat.position.set(x!, 0.014, z!);
      flat.rotation.y = turn!;
      g.add(flat);
    });
    return g;
  },
  // 用緞帶綁起來的一大疊書稿
  manuscript: () => {
    const s = new Shape();
    for (let i = 0; i < 6; i++) s.box(0.3, 0.025, 0.38, i % 2 ? '#fffdf6' : '#f1e7d4', { at: [Math.sin(i * 2.3) * 0.012, -0.06 + i * 0.025, Math.cos(i * 3.1) * 0.012], rot: [0, Math.sin(i * 1.7) * 0.06, 0] }, 0.004);
    s.box(0.05, 0.165, 0.4, '#e8434f', { at: [0, -0.063, 0] }, 0.004).box(0.32, 0.165, 0.05, '#e8434f', { at: [0, -0.063, 0] }, 0.004);
    for (const side of SIDES) s.ball(0.065, 0.02, 0.035, '#ff6f7f', { at: [side * 0.055, 0.115, 0], rot: [0, side * 0.4, side * 0.35] }, 8);
    return group(s.mesh());
  },
  // 立起來的封面畫板
  cover: () => {
    const s = new Shape().box(0.92, 1.2, 0.05, WOOD, { at: [0, 0.32, 0], rot: [-0.12, 0, 0] }, 0.015).box(1.02, 0.05, 0.14, DARK, { at: [0, 0.28, 0.06] }, 0.012);
    for (const side of SIDES) s.box(0.045, 1.0, 0.045, DARK, { at: [side * 0.3, 0, 0.1], rot: [-0.12, 0, 0] }, 0.01);
    s.box(0.045, 1.15, 0.045, DARK, { at: [0, 0, -0.4], rot: [0.28, 0, 0] }, 0.01);
    const g = group(s.mesh(), picture(0.82, 1.1, [0, 0.37, 0.03], 328, 440, bookCover, [-0.12, 0, 0]));
    g.rotation.y = 0.3;
    return g;
  },
  // 簽書桌：蕾絲桌巾、三疊書、立牌，後面是橫幅
  signing: () => {
    const s = new Shape().box(1.7, 0.6, 0.42, '#fff4f0', {}, 0.03).box(1.74, 0.05, 0.46, '#ffffff', { at: [0, 0.59, 0] }, 0.02);
    for (let i = 0; i < 12; i++) s.ball(0.075, 0.075, 0.02, '#ff9db5', { at: [-0.78 + i * 0.142, 0.55, 0.215] }, 10);
    const books = ['#e8737f', '#7f9be8', '#ffc66b', '#7fcf9b'];
    for (const [x, n] of [[-0.66, 5], [0.64, 6], [0.38, 3]] as const) for (let i = 0; i < n; i++) s.box(0.2, 0.045, 0.26, books[(i + n) % 4]!, { at: [x + Math.sin(i * 2) * 0.012, 0.64 + i * 0.046, 0.02], rot: [0, Math.sin(i * 1.4) * 0.16, 0] }, 0.008);
    for (const x of [-0.24, 0.12]) s.box(0.24, 0.02, 0.17, '#fffdf6', { at: [x, 0.64, 0.05], rot: [0, x, 0] }, 0.004);
    s.box(0.2, 0.26, 0.02, DARK, { at: [-0.42, 0.64, 0.1], rot: [-0.2, 0, 0] }, 0.006);
    const back = new Shape();
    bannerPoles(back, 1.15, 2.0, WOOD);
    for (const side of SIDES) for (let i = 0; i < 4; i++) back.ball(0.1, 0.12, 0.1, ['#ff9db5', '#ffe08a', '#a8dcff', '#c9f0c4'][i]!, { at: [side * (1.13 + (i % 2) * 0.12 - 0.05), 1.55 + i * 0.12, 0.05] }, 12);
    const backMesh = back.mesh();
    const banner = picture(2.2, 0.44, [0, 1.62, -0.72], 550, 110, ribbon('📚 新書發表會', '#e8737f'), [0, 0, 0], true);
    backMesh.position.set(0, 0, -0.75);
    return group(s.mesh(), backMesh, banner, picture(0.17, 0.23, [-0.42, 0.655, 0.115], 102, 138, bookCover, [-0.2, 0, 0]));
  },
  // 紙箱：四片打開的蓋子，裡面鋪著格子圍巾
  crate: () => {
    const CARD = '#d9a86e';
    const s = new Shape().box(0.56, 0.05, 0.44, '#b9834a', {}, 0.01);
    for (const side of SIDES) {
      s.box(0.56, 0.27, 0.03, CARD, { at: [0, 0, side * 0.21] }, 0.008).box(0.03, 0.27, 0.44, CARD, { at: [side * 0.27, 0, 0] }, 0.008);
      s.box(0.03, 0.17, 0.42, '#e6bd88', { at: [side * 0.27, 0.26, 0], rot: [0, 0, -side * 1.0] }, 0.006).box(0.54, 0.15, 0.03, '#e6bd88', { at: [0, 0.26, side * 0.21], rot: [side * 1.15, 0, 0] }, 0.006);
    }
    s.box(0.48, 0.07, 0.36, '#e8434f', { at: [0, 0.05, 0] }, 0.03);
    for (let i = 0; i < 4; i++) s.box(0.04, 0.075, 0.365, '#ffe08a', { at: [-0.18 + i * 0.12, 0.05, 0] }, 0.01);
    return group(s.mesh(), picture(0.2, 0.16, [0, 0.06, 0.228], 100, 80, (ctx, w, h) => {
      ctx.fillStyle = CARD;
      ctx.fillRect(0, 0, w, h);
      text(ctx, '🐾', w / 2, h / 2 + 4, 50, '#7a4a2a');
    }));
  },
  // 三腳架望遠鏡
  telescope: () => {
    const s = new Shape();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      s.tube(0.018, 0.022, 0.86, WOOD, { at: [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], rot: [-Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35] }, 8);
    }
    s.ball(0.07, 0.07, 0.07, GOLD, { at: [0, 0.84, 0] }, 12);
    const tube = new Shape().tube(0.1, 0.085, 0.55, '#5a6fd6', { at: [0, 0, 0] }, 18).tube(0.115, 0.115, 0.06, GOLD, { at: [0, 0.52, 0] }, 18).tube(0.095, 0.095, 0.012, '#bfe6ff', { at: [0, 0.575, 0] }, 18);
    tube.tube(0.07, 0.06, 0.3, '#8a9bf0', { at: [0, -0.28, 0] }, 16).tube(0.045, 0.05, 0.1, '#2b2436', { at: [0, -0.37, 0] }, 12).ring(0.098, 0.012, GOLD, { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] });
    s.put(tube, { at: [0.02, 0.93, 0], rot: [0.25, 0, -0.85] });
    return group(s.mesh());
  },
  // 圓球星空投影機
  projector: () => {
    const s = new Shape().tube(0.2, 0.24, 0.07, '#3b3566', {}, 20).tube(0.05, 0.07, 0.12, '#5a5296', { at: [0, 0.07, 0] }, 12).ring(0.17, 0.018, GOLD, { at: [0, 0.32, 0], rot: [0.4, 0, 0] });
    s.ball(0.15, 0.15, 0.15, '#2e2954', { at: [0, 0.32, 0] }, 18);
    const holes = new Shape();
    for (let i = 0; i < 26; i++) {
      const y = 1 - (i / 25) * 1.6;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const a = i * 2.4;
      holes.ball(0.014, 0.014, 0.014, '#fff', { at: [Math.cos(a) * r * 0.15, 0.32 + y * 0.15, Math.sin(a) * r * 0.15] }, 5);
    }
    return group(s.mesh(), glow(holes, '#fff2b0', 2));
  },
  // 小圓桌上的筆電和一塊布丁
  laptop: () => {
    const s = new Shape().tube(0.36, 0.34, 0.04, CREAM, { at: [0, 0.6, 0] }, 24).tube(0.04, 0.05, 0.6, WOOD, {}, 10).tube(0.2, 0.24, 0.04, WOOD, {}, 18);
    s.box(0.36, 0.02, 0.25, '#ffb3c7', { at: [-0.02, 0.64, 0.02], rot: [0, -0.35, 0] }, 0.008);
    const lid = new Shape().box(0.36, 0.24, 0.018, '#ffb3c7', {}, 0.008).ball(0.03, 0.03, 0.006, '#fff', { at: [0, 0.12, 0.012] }, 10);
    s.put(lid, { at: [0.03, 0.65, 0.13], rot: [0.3, -0.35, 0] });
    s.tube(0.06, 0.08, 0.07, '#ffd873', { at: [0.24, 0.64, -0.12] }, 14).tube(0.045, 0.06, 0.02, '#a0572a', { at: [0.24, 0.71, -0.12] }, 14);
    return group(s.mesh());
  },
  // 比臉還高的鬆餅塔
  pancakes: () => {
    const s = new Shape().tube(0.42, 0.4, 0.04, '#ffd9e2', { at: [0, 0.56, 0] }, 26).tube(0.045, 0.06, 0.56, '#ffffff', {}, 10).tube(0.22, 0.26, 0.04, '#ffffff', {}, 18).tube(0.27, 0.2, 0.025, '#ffffff', { at: [0, 0.6, 0] }, 24);
    for (let i = 0; i < 6; i++) s.tube(0.195 - i * 0.006, 0.2 - i * 0.006, 0.055, '#f0b76a', { at: [Math.sin(i * 2.1) * 0.014, 0.625 + i * 0.062, Math.cos(i * 1.7) * 0.012] }, 22).tube(0.185 - i * 0.006, 0.19 - i * 0.006, 0.012, '#c97a35', { at: [Math.sin(i * 2.1) * 0.014, 0.678 + i * 0.062, Math.cos(i * 1.7) * 0.012] }, 22);
    s.box(0.1, 0.045, 0.1, '#fff3a0', { at: [0, 1.0, 0], rot: [0, 0.5, 0] }, 0.015);
    for (let i = 0; i < 5; i++) s.ball(0.03, 0.07 + (i % 2) * 0.05, 0.02, '#b8621f', { at: [Math.cos(i * 1.26 + 0.6) * 0.185, 0.93 - (i % 2) * 0.04, Math.sin(i * 1.26 + 0.6) * 0.185] }, 8);
    for (const [x, z] of [[-0.29, 0.1], [0.27, 0.14], [0.3, -0.05]] as const) s.ball(0.045, 0.05, 0.045, '#ff2d4f', { at: [x, 0.64, z] }, 9).ball(0.03, 0.012, 0.03, '#3fbf4f', { at: [x, 0.69, z] }, 7);
    for (const side of SIDES) s.box(0.02, 0.012, 0.2, '#d5dde8', { at: [side * 0.33, 0.6, 0.02], rot: [0, side * 0.3, 0] }, 0.004);
    return group(s.mesh());
  },
  // 圓形小舞台、一圈燈泡、愛心燈牌和兩道聚光燈
  podium: () => {
    const s = new Shape().tube(0.95, 1.0, 0.1, '#ff86ab', {}, 34).tube(0.9, 0.9, 0.025, '#fff0f6', { at: [0, 0.1, 0] }, 34);
    const back = new Shape();
    bannerPoles(back, 1.0, 1.95, '#b06ae0');
    const backMesh = back.mesh();
    backMesh.position.set(0, 0, -0.5);
    const bulbs = new Shape();
    for (let i = 0; i < 16; i++) bulbs.ball(0.035, 0.035, 0.035, '#fff', { at: [Math.cos((i / 16) * Math.PI * 2) * 0.98, 0.06, Math.sin((i / 16) * Math.PI * 2) * 0.98] }, 8);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      bulbs.ball(0.035, 0.035, 0.025, '#fff', { at: [0.52 * Math.sin(a) ** 3, 1.12 + 0.032 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)), -0.5] }, 8);
    }
    const beams = SIDES.map((side) => {
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.62, 2.9, 20, 1, true).translate(0, -1.45, 0),
        new THREE.MeshBasicMaterial({ color: side < 0 ? '#ff7ac0' : '#7ac8ff', transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
      );
      cone.position.set(side * 1.25, 2.85, -0.1);
      cone.rotation.z = -side * 0.42;
      return cone;
    });
    return group(s.mesh(), backMesh, glow(bulbs, '#ffe58a', 1.6), picture(1.9, 0.38, [0, 1.68, -0.47], 475, 95, ribbon('🎤 小葵粉絲見面會', '#b06ae0'), [0, 0, 0], true), ...beams);
  },
  micStand: () => group(new Shape().tube(0.13, 0.16, 0.03, '#3a3344', {}, 18).tube(0.013, 0.013, 0.98, '#c9d0dd', { at: [0, 0.03, 0] }, 8).tube(0.02, 0.026, 0.12, '#3a3344', { at: [0, 0.98, 0], rot: [-0.5, 0, 0] }, 10).ball(0.045, 0.045, 0.045, '#e8edf5', { at: [0, 1.12, -0.07] }, 12).ring(0.03, 0.008, GOLD, { at: [0, 1.07, -0.045], rot: [1.07, 0, 0] }).mesh()),
  // 單眼相機：大鏡頭、閃光燈和背帶
  camera: () => {
    const s = new Shape().box(0.24, 0.16, 0.1, '#3a3344', { at: [0, -0.02, 0] }, 0.025).box(0.1, 0.05, 0.08, '#3a3344', { at: [0, 0.13, 0] }, 0.015).box(0.245, 0.05, 0.105, '#d98a5a', { at: [0, 0.03, 0] }, 0.02);
    s.tube(0.06, 0.065, 0.13, '#22202a', { at: [0, 0.05, 0.04], rot: [Math.PI / 2, 0, 0] }, 18).tube(0.05, 0.05, 0.01, '#9fd8ff', { at: [0, 0.05, 0.165], rot: [Math.PI / 2, 0, 0] }, 18).ball(0.02, 0.012, 0.02, '#ff4f5f', { at: [0.08, 0.145, 0] }, 8);
    s.ring(0.17, 0.012, '#ff9db5', { at: [0, 0.06, -0.08], rot: [-0.5, 0, 0] }, Math.PI);
    return group(s.mesh());
  },
};

/** 拿在手上時離手多高、往前多少 */
const HELD: Partial<Record<PropId, { up: number; out: number; size: number }>> = {
  ring: { up: 0.06, out: 0.06, size: 1.25 },
  flowers: { up: 0.1, out: 0, size: 1.15 },
  drawing: { up: -0.06, out: 0.02, size: 1 },
  manuscript: { up: 0.06, out: 0.02, size: 0.95 },
  crate: { up: -0.26, out: 0.04, size: 0.78 },
  camera: { up: 0.3, out: -0.06, size: 0.95 },
  bookstack: { up: -0.12, out: 0.02, size: 0.9 },
  kittens: { up: -0.16, out: 0.06, size: 0.8 },
  album: { up: 0.02, out: 0.04, size: 1.05 },
};

export function prop(id: PropId, held: boolean): THREE.Object3D {
  const object = MODELS[id]();
  if (!held) return object;
  const { up, out, size } = HELD[id] ?? { up: 0, out: 0, size: 1 };
  object.position.set(0, up, out);
  object.scale.setScalar(size);
  return new THREE.Group().add(object);
}
