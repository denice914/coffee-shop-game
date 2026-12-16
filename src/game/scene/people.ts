// Q 版人物：大頭、動漫眼睛、卡通光影加描邊。全部原創造型。
import * as THREE from 'three';
import { FoodSpot } from './food.ts';
import { Shape, paint } from './shape.ts';

type HairStyle = 'twin' | 'pony' | 'bob' | 'short' | 'bun' | 'long';
type Mood = 'calm' | 'happy' | 'angry';

export interface Look {
  hair: string;
  style: HairStyle;
  eyes: string;
  top: string;
  bottom: string;
  accent: string;
  skirt: boolean;
  apron?: string;
  hat?: 'frill' | 'chef' | 'ears' | 'ribbon' | 'beret';
}

export const CUSTOMER_LOOKS: Look[] = [
  { hair: '#e8452c', style: 'twin', eyes: '#1fa87a', top: '#ffffff', bottom: '#d92b4b', accent: '#ffc928', skirt: true, hat: 'ribbon' },
  { hair: '#3d4fc4', style: 'long', eyes: '#3b6cff', top: '#fff3d6', bottom: '#3b55d9', accent: '#ff6fa3', skirt: true },
  { hair: '#8b4a22', style: 'short', eyes: '#b5651d', top: '#2fb39a', bottom: '#3b4a63', accent: '#ffd23f', skirt: false },
  { hair: '#ffc93c', style: 'bob', eyes: '#2f8fe8', top: '#ff8fb8', bottom: '#ffffff', accent: '#7a5cff', skirt: true, hat: 'beret' },
  { hair: '#9a5cd6', style: 'bun', eyes: '#8a3fd1', top: '#fff', bottom: '#7b4bd1', accent: '#5ee0c0', skirt: true },
  { hair: '#ff8fbf', style: 'pony', eyes: '#e0417f', top: '#4fc3f7', bottom: '#fffdf5', accent: '#ff5252', skirt: true, hat: 'ears' },
];
export const STAFF_LOOK: Look = {
  hair: '#5b2f1c', style: 'twin', eyes: '#e07a1f', top: '#2b3a67', bottom: '#2b3a67', accent: '#ff4d6d', skirt: true, apron: '#ffffff', hat: 'frill',
};
export const BARISTA_LOOK: Look = {
  hair: '#ff9a3c', style: 'bob', eyes: '#2e9e6b', top: '#ffffff', bottom: '#5b3a26', accent: '#1fa87a', skirt: false, apron: '#2fa37c', hat: 'beret',
};
export const BAKER_LOOK: Look = {
  hair: '#4a3fa8', style: 'bun', eyes: '#5a4be0', top: '#ffffff', bottom: '#ff86a8', accent: '#ff5c8a', skirt: true, apron: '#ffb3c8', hat: 'chef',
};

const SKIN = '#ffdcc2';
const HEAD_R = 0.31;
const HEAD_Y = 1.03;
const HIP_Y = 0.36;
/** 坐在沙發上時身體抬高多少 */
const SIT_LIFT = 0.16;

const gradient = paint(4, 1, (ctx) => {
  ['#b4a2c4', '#dccfe0', '#ffffff', '#ffffff'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(i, 0, 1, 1);
  });
});
gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradient, side: THREE.DoubleSide });

const outline = new THREE.MeshBasicMaterial({ color: '#5a2d35', side: THREE.BackSide });
outline.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    'vec3 transformed = position + normalize(normal) * 0.011;',
  );
};

function part(shape: Shape): THREE.Group {
  const group = new THREE.Group();
  const mesh = shape.mesh(toon);
  mesh.receiveShadow = false;
  group.add(mesh, new THREE.Mesh(mesh.geometry, outline));
  return group;
}

const faces = new Map<string, THREE.Material>();

function face(eyes: string, mood: Mood): THREE.Material {
  const key = `${eyes}${mood}`;
  const cached = faces.get(key);
  if (cached) return cached;
  const map = paint(256, 256, (ctx) => {
    const ink = '#3a1c22';
    for (const side of [-1, 1]) {
      const x = 128 + side * 57;
      const y = 112;
      ctx.save();
      ctx.translate(x, y);
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink;
      if (mood === 'happy') {
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(0, 16, 26, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 4, 25, 38, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.clip();
        const iris = ctx.createLinearGradient(0, -34, 0, 42);
        iris.addColorStop(0, ink);
        iris.addColorStop(0.45, eyes);
        iris.addColorStop(1, '#ffffff');
        ctx.fillStyle = iris;
        ctx.beginPath();
        ctx.ellipse(-side * 2, 6, 21, 35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(-side * 2, 3, 9, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(-8, -12, 8, 11, 0, 0, Math.PI * 2);
        ctx.ellipse(9, 20, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = ink;
        ctx.lineCap = 'round';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.ellipse(0, 6, 28, 42, 0, Math.PI * 1.14, Math.PI * 1.86);
        ctx.stroke();
      }
      ctx.lineWidth = 6;
      ctx.beginPath();
      const inner = mood === 'angry' ? 14 : -4;
      ctx.moveTo(-side * 18, -54 + inner);
      ctx.quadraticCurveTo(0, mood === 'angry' ? -56 : -66, side * 18, mood === 'angry' ? -66 : -52);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 90, 110, .42)';
      ctx.beginPath();
      ctx.ellipse(side * 20, 58, 21, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#a8323e';
    ctx.fillStyle = '#f0566a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'happy') {
      ctx.arc(128, 166, 17, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
    } else if (mood === 'angry') ctx.arc(128, 190, 14, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(128, 166, 12, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  });
  const material = new THREE.MeshBasicMaterial({ map, transparent: true });
  faces.set(key, material);
  return material;
}

const FACE_GEOMETRY = new THREE.SphereGeometry(HEAD_R * 1.008, 24, 18, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.72, 1.6);

function headShape({ hair, style, accent, hat }: Look): Shape {
  const r = HEAD_R;
  const s = new Shape().ball(r, r * 0.97, r, SKIN, {}, 24);
  const dark = hair;
  // 頭髮：頭頂半圓加後腦
  s.add(new THREE.SphereGeometry(r * 1.09, 24, 10, 0, Math.PI * 2, 0, 0.98), dark, { rot: [-0.26, 0, 0] });
  s.add(new THREE.SphereGeometry(r * 1.09, 20, 12, Math.PI * 0.95, Math.PI * 1.1, 0.5, style === 'short' ? 1.4 : 1.65), dark);
  // 瀏海
  for (const [a, w, len] of [[-1.15, 0.075, 0.15], [-0.72, 0.08, 0.1], [-0.28, 0.085, 0.075], [0.2, 0.085, 0.085], [0.68, 0.08, 0.1], [1.12, 0.075, 0.15]] as const) {
    s.ball(w, len, 0.04, dark, {
      at: [Math.sin(a) * r * 0.93, r * 0.68 - (len - 0.08) * 0.5, Math.cos(a) * r * 0.86],
      rot: [-0.62 * Math.cos(a), a, a * 0.16],
    }, 10);
  }
  const sides = (len: number, y: number) => {
    for (const side of [-1, 1]) s.ball(0.05, len, 0.085, dark, { at: [side * r * 1.0, y, 0.07], rot: [0, 0, side * 0.08] }, 10);
  };
  switch (style) {
    case 'twin':
      sides(0.16, -0.05);
      for (const side of [-1, 1]) {
        s.ball(0.095, 0.29, 0.095, dark, { at: [side * 0.43, -0.12, -0.1], rot: [0.1, 0, side * 0.26] });
        s.ball(0.06, 0.06, 0.06, accent, { at: [side * 0.34, 0.14, -0.08] }, 10);
      }
      break;
    case 'pony':
      sides(0.14, -0.04);
      s.ball(0.15, 0.34, 0.14, dark, { at: [0, -0.04, -0.42], rot: [0.4, 0, 0] });
      s.ball(0.08, 0.08, 0.08, accent, { at: [0, 0.24, -0.34] }, 10);
      break;
    case 'bob':
      sides(0.24, -0.1);
      s.ball(0.3, 0.22, 0.17, dark, { at: [0, -0.13, -0.18] });
      break;
    case 'bun':
      sides(0.17, -0.06);
      for (const side of [-1, 1]) s.ball(0.115, 0.115, 0.115, dark, { at: [side * 0.22, 0.3, -0.08] });
      break;
    case 'long':
      sides(0.3, -0.16);
      s.ball(0.3, 0.46, 0.14, dark, { at: [0, -0.28, -0.22] });
      break;
    case 'short':
      sides(0.11, 0.02);
      break;
  }
  switch (hat) {
    case 'frill':
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.3;
        s.ball(0.065, 0.07, 0.035, '#ffffff', { at: [Math.sin(a) * r * 1.12, Math.cos(a) * r * 1.12, 0.1], rot: [0, 0, -a] }, 10);
      }
      break;
    case 'chef':
      s.tube(0.2, 0.19, 0.13, '#ffffff', { at: [0, 0.25, -0.04] });
      s.ball(0.25, 0.13, 0.25, '#ffffff', { at: [0, 0.41, -0.04] });
      break;
    case 'ears':
      for (const side of [-1, 1]) {
        s.tube(0, 0.1, 0.2, dark, { at: [side * 0.2, 0.29, 0], rot: [0, 0, -side * 0.3] }, 12);
        s.tube(0, 0.06, 0.13, '#ffd1de', { at: [side * 0.2, 0.31, 0.04], rot: [0.05, 0, -side * 0.3] }, 10);
      }
      break;
    case 'ribbon':
      for (const side of [-1, 1]) s.ball(0.11, 0.07, 0.05, accent, { at: [side * 0.1, 0.4, 0.04], rot: [0, 0, side * 0.4] }, 10);
      s.ball(0.04, 0.04, 0.04, '#ffffff', { at: [0, 0.4, 0.07] }, 8);
      break;
    case 'beret':
      s.ball(0.3, 0.1, 0.29, accent, { at: [0.05, 0.28, -0.07], rot: [-0.2, 0, -0.2] });
      s.tube(0.02, 0.02, 0.06, accent, { at: [0.08, 0.36, -0.08] }, 8);
      break;
  }
  return s;
}

function bodyShape({ top, bottom, accent, skirt, apron }: Look): Shape {
  const s = new Shape()
    .tube(0.07, 0.07, 0.1, SKIN, { at: [0, 0.3, 0] })
    .tube(0.125, 0.17, 0.3, top, { at: [0, 0.04, 0] })
    .ball(0.13, 0.05, 0.12, top, { at: [0, 0.34, 0] });
  if (skirt) {
    s.tube(0.165, 0.28, 0.22, bottom, { at: [0, -0.1, 0] }, 24);
    s.ring(0.275, 0.018, '#ffffff', { at: [0, -0.095, 0], rot: [Math.PI / 2, 0, 0] });
  } else {
    s.tube(0.17, 0.18, 0.13, bottom, { at: [0, -0.04, 0] });
  }
  if (apron) {
    s.box(0.2, 0.17, 0.02, apron, { at: [0, 0.13, 0.15], rot: [-0.12, 0, 0] }, 0.01);
    s.box(0.28, 0.2, 0.025, apron, { at: [0, -0.09, 0.255], rot: [-0.42, 0, 0] }, 0.012);
    for (const side of [-1, 1]) s.ball(0.1, 0.06, 0.04, apron, { at: [side * 0.08, 0.1, -0.19], rot: [0, 0, side * 0.4] }, 10);
  }
  // 領結
  for (const side of [-1, 1]) s.ball(0.055, 0.035, 0.025, accent, { at: [side * 0.05, 0.3, 0.135], rot: [0, 0, side * 0.3] }, 8);
  return s;
}

export class Person extends THREE.Group {
  readonly hands = [new FoodSpot(), new FoodSpot()];
  heading = 0;
  movedAt = -1;
  private readonly body = new THREE.Group();
  private readonly head: THREE.Group;
  private readonly arms: THREE.Group[];
  private readonly legs: THREE.Group[];
  private readonly faceMesh: THREE.Mesh;
  private readonly look: Look;
  private readonly phase = Math.random() * 10;

  constructor(look: Look) {
    super();
    this.look = look;
    const sleeve = new Shape()
      .add(new THREE.CapsuleGeometry(0.05, 0.17, 4, 10), SKIN, { at: [0, -0.14, 0] })
      .ball(0.08, 0.085, 0.08, look.top, { at: [0, -0.03, 0] }, 12)
      .ball(0.055, 0.055, 0.055, SKIN, { at: [0, -0.27, 0] }, 10);
    const leg = new Shape()
      .tube(0.065, 0.06, 0.22, look.skirt ? '#ffffff' : look.bottom, { at: [0, -0.25, 0] }, 12)
      .ball(0.08, 0.06, 0.115, look.skirt ? look.accent : '#5b3322', { at: [0, -0.29, 0.03] }, 12);

    this.head = part(headShape(look));
    this.faceMesh = new THREE.Mesh(FACE_GEOMETRY, face(look.eyes, 'calm'));
    this.head.add(this.faceMesh);
    this.head.position.y = HEAD_Y - HIP_Y;
    this.arms = [-1, 1].map((side) => {
      const arm = part(sleeve);
      arm.position.set(side * 0.16, 0.31, 0);
      return arm;
    });
    this.legs = [-1, 1].map((side) => {
      const l = part(leg);
      l.position.set(side * 0.085, 0, 0);
      return l;
    });
    this.hands.forEach((spot, i) => {
      spot.position.set(i ? 0.2 : -0.2, 0.12, 0.44);
      spot.scale.setScalar(1.15);
      this.body.add(spot);
    });
    this.body.add(part(bodyShape(look)), this.head, ...this.arms, ...this.legs);
    this.body.position.y = HIP_Y;
    this.add(this.body);
    this.scale.setScalar(1.18);
  }

  animate(time: number, pose: { walking?: boolean; sitting?: boolean; working?: boolean; carrying?: boolean; waving?: boolean; mood?: Mood; headTurn?: number }): void {
    const t = time + this.phase;
    const swing = pose.walking ? Math.sin(t * 11) * 0.65 : 0;
    const lift = pose.walking ? Math.abs(Math.sin(t * 11)) * 0.05 : Math.sin(t * 2.2) * 0.008;
    this.body.position.y = HIP_Y + lift + (pose.sitting ? SIT_LIFT : 0);
    this.legs.forEach((leg, i) => (leg.rotation.x = pose.sitting ? -1.35 : i ? -swing : swing));
    this.arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      arm.rotation.x = pose.carrying ? -1.25 : pose.working ? -1.1 + Math.sin(t * 14 + i * 2) * 0.35 : i ? swing : -swing;
      arm.rotation.z = pose.carrying ? 0 : side * 0.22;
      if (pose.waving && i) {
        arm.rotation.x = 0;
        arm.rotation.z = 2.6 + Math.sin(t * 8) * 0.25;
      }
    });
    this.head.rotation.y = pose.headTurn ?? 0;
    this.head.rotation.z = Math.sin(t * 1.3) * 0.04;
    this.faceMesh.material = face(this.look.eyes, pose.mood ?? 'calm');
  }
}
