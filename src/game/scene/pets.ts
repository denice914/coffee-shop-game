// 寵物的模型和動作。頭、身體、四隻腳、尾巴分開，才能走路、坐下、睡覺。正面朝 +z。
import * as THREE from 'three';
import { PETS, type PetId } from '../pets.ts';
import { Shape } from './shape.ts';

interface Look {
  fur: string;
  /** 肚子、嘴巴周圍和腳尖 */
  light: string;
  ear: string;
  tail: string;
  /** 身上的花紋 */
  marks?: (body: Shape, head: Shape) => void;
}

const INK = '#2b1c22';
const PINK = '#ff9db5';

const LOOKS: Record<PetId, Look> = {
  orange: {
    fur: '#ffa640', light: '#fff3dc', ear: '#ffa640', tail: '#ffa640',
    marks(body, head) {
      for (const z of [-0.16, -0.04, 0.08]) body.ball(0.168, 0.06, 0.028, '#e27a1c', { at: [0, 0.4, z] }, 10);
      for (const x of [-0.06, 0, 0.06]) head.ball(0.018, 0.06, 0.03, '#e27a1c', { at: [x, 0.2, 0.1] }, 7);
    },
  },
  tuxedo: {
    fur: '#33303f', light: '#ffffff', ear: '#33303f', tail: '#33303f',
    marks(body) {
      for (const side of [-1, 1]) body.ball(0.06, 0.045, 0.035, '#ff3f5e', { at: [side * 0.05, 0.37, 0.27], rot: [0, 0, side * -0.3] }, 8);
    },
  },
  calico: {
    fur: '#fffaf2', light: '#ffffff', ear: '#f0923a', tail: '#4b3a3c',
    marks(body, head) {
      body.ball(0.12, 0.1, 0.13, '#f0923a', { at: [0.08, 0.37, -0.12] }, 10).ball(0.11, 0.09, 0.1, '#4b3a3c', { at: [-0.09, 0.37, 0.06] }, 10);
      head.ball(0.13, 0.11, 0.14, '#f0923a', { at: [0.12, 0.14, 0.05] }, 10).ball(0.12, 0.1, 0.13, '#4b3a3c', { at: [-0.13, 0.14, 0.02] }, 10);
    },
  },
  shiba: { fur: '#e8944a', light: '#fff4e2', ear: '#e8944a', tail: '#e8944a' },
  bichon: {
    fur: '#ffffff', light: '#ffffff', ear: '#fbf3ea', tail: '#ffffff',
    marks(body, head) {
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4;
        body.ball(0.1, 0.1, 0.1, i % 2 ? '#ffffff' : '#fdf6ee', { at: [Math.cos(a) * 0.14, 0.3 + Math.sin(a) * 0.1, -0.2 + i * 0.045] }, 8);
        head.ball(0.1, 0.1, 0.1, i % 2 ? '#ffffff' : '#fdf6ee', { at: [Math.cos(a) * 0.17, 0.08 + Math.abs(Math.sin(a)) * 0.15, -0.06 + (i % 3) * 0.03] }, 8);
      }
    },
  },
  husky: {
    fur: '#69788f', light: '#ffffff', ear: '#55637a', tail: '#69788f',
    marks(_body, head) {
      for (const side of [-1, 1]) head.ball(0.06, 0.035, 0.03, '#ffffff', { at: [side * 0.085, 0.135, 0.185], rot: [0, 0, side * 0.3] }, 8);
    },
  },
};

export type PetMood = 'walk' | 'stand' | 'sit' | 'sleep' | 'happy';

export class Pet extends THREE.Group {
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly tail = new THREE.Group();
  private readonly open: THREE.Object3D;
  private readonly closed: THREE.Object3D;
  private readonly phase = Math.random() * 10;
  private readonly cat: boolean;

  constructor(id: PetId) {
    super();
    const look = LOOKS[id];
    this.cat = PETS[id].kind === 'cat';
    const { cat } = this;

    const body = new Shape().ball(0.17, 0.15, 0.27, look.fur, { at: [0, 0.3, 0] }, 14).ball(0.12, 0.11, 0.12, look.light, { at: [0, 0.29, 0.2] }, 12);
    const head = new Shape()
      .ball(0.23, 0.2, 0.2, look.fur, { at: [0, 0.06, 0] }, 18)
      .ball(cat ? 0.1 : 0.11, cat ? 0.065 : 0.085, cat ? 0.06 : 0.11, look.light, { at: [0, -0.02, 0.17] }, 12)
      .ball(cat ? 0.022 : 0.035, cat ? 0.016 : 0.026, 0.02, cat ? PINK : INK, { at: [0, cat ? 0.012 : 0.025, cat ? 0.228 : 0.275] }, 8);
    if (id === 'shiba') for (const side of [-1, 1]) head.ball(0.08, 0.07, 0.06, look.light, { at: [side * 0.12, -0.02, 0.14] }, 10);
    if (id === 'husky') head.ball(0.14, 0.11, 0.07, look.light, { at: [0, 0, 0.145] }, 12);
    for (const side of [-1, 1]) {
      head.ball(0.035, 0.02, 0.015, PINK, { at: [side * 0.15, -0.02, 0.15], rot: [0, side * 0.6, 0] }, 7);
      if (id === 'bichon') head.ball(0.07, 0.13, 0.08, look.ear, { at: [side * 0.22, 0.04, -0.01] }, 10);
      else {
        // 三角形的耳朵
        const wide = cat ? 0.085 : 0.08;
        head.tube(0.008, wide, 0.17, side > 0 && id === 'calico' ? '#f0923a' : id === 'calico' ? '#4b3a3c' : look.ear, { at: [side * 0.135, 0.18, -0.01], rot: [0, 0, side * -0.3], scale: [1, 1, 0.6] }, 10);
        head.tube(0.005, wide * 0.6, 0.11, PINK, { at: [side * 0.137, 0.185, 0.035], rot: [0.12, 0, side * -0.3], scale: [1, 1, 0.4] }, 8);
      }
    }
    if (cat) for (const side of [-1, 1]) for (const dy of [-0.02, 0.015]) head.box(0.14, 0.006, 0.006, '#ffffff', { at: [side * 0.17, -0.02 + dy, 0.17], rot: [0, side * 0.35, side * dy * 8] }, 0.002);
    look.marks?.(body, head);

    const eyes = new Shape();
    const shut = new Shape();
    for (const side of [-1, 1]) {
      eyes.ball(0.034, 0.045, 0.02, INK, { at: [side * 0.085, 0.07, 0.19] }, 10).ball(0.012, 0.015, 0.01, '#ffffff', { at: [side * 0.085 + 0.012, 0.09, 0.207] }, 6);
      shut.ring(0.034, 0.008, INK, { at: [side * 0.085, 0.06, 0.2] }, Math.PI);
    }
    this.open = eyes.mesh();
    this.closed = shut.mesh();
    this.open.castShadow = this.closed.castShadow = false;
    this.head.add(head.mesh(), this.open, this.closed);
    this.head.position.set(0, 0.47, 0.24);

    for (const [x, z] of [[-0.09, 0.15], [0.09, 0.15], [-0.09, -0.16], [0.09, -0.16]] as const) {
      const leg = new THREE.Group();
      leg.add(new Shape().tube(0.05, 0.045, 0.2, look.fur, { at: [0, -0.2, 0] }, 10).ball(0.055, 0.04, 0.065, look.light, { at: [0, -0.18, 0.015] }, 8).mesh());
      leg.position.set(x, 0.22, z);
      this.legs.push(leg);
    }

    const tail = new Shape();
    if (cat) for (let i = 0; i < 6; i++) tail.ball(0.04, 0.05, 0.04, i === 5 && id !== 'orange' ? look.light : look.tail, { at: [0, i * 0.06, -0.05 - Math.sin(i * 0.5) * 0.05] }, 8);
    else if (id === 'bichon') tail.ball(0.1, 0.1, 0.1, look.tail, { at: [0, 0.08, -0.02] }, 10);
    else for (let i = 0; i < 6; i++) tail.ball(0.055, 0.055, 0.055, i > 3 ? look.light : look.tail, { at: [0, 0.03 + Math.sin(i * 0.55) * 0.13, -0.06 + Math.cos(i * 0.75) * 0.06] }, 8);
    this.tail.add(tail.mesh());
    this.tail.position.set(0, 0.36, -0.24);

    this.body.add(body.mesh(), this.head, this.tail, ...this.legs);
    this.add(this.body);
    this.animate(0, 'stand');
  }

  animate(time: number, mood: PetMood): void {
    const t = time + this.phase;
    const { body, head, tail, legs } = this;
    const step = Math.sin(t * 13);
    const shut = mood === 'sleep' || mood === 'happy' || t % 4.1 < 0.12;
    this.open.visible = !shut;
    this.closed.visible = shut;
    body.rotation.set(0, 0, 0);
    body.position.set(0, 0, 0);
    head.rotation.set(0, mood === 'stand' || mood === 'sit' ? Math.sin(t * 0.9) * 0.35 : 0, Math.sin(t * 1.1) * 0.06);
    tail.rotation.set(0, 0, Math.sin(t * (mood === 'happy' ? 16 : this.cat ? 2 : 7)) * (mood === 'sleep' ? 0.05 : 0.45));
    legs.forEach((leg, i) => {
      const back = i > 1;
      const diagonal = i === 0 || i === 3 ? 1 : -1;
      leg.rotation.set(mood === 'walk' ? step * diagonal * 0.65 : mood === 'sit' ? (back ? -1.15 : 0.42) : mood === 'sleep' ? (back ? 1.35 : -1.35) : 0, 0, 0);
    });
    if (mood === 'walk') body.position.y = Math.abs(step) * 0.025;
    else if (mood === 'sit') {
      body.rotation.x = -0.42;
      body.position.set(0, -0.015, 0);
      head.rotation.x = 0.42;
    } else if (mood === 'sleep') {
      body.position.y = -0.14 + Math.sin(t * 1.6) * 0.006;
      head.rotation.set(0.35, 0.5, 0.15);
    } else if (mood === 'happy') {
      body.position.y = Math.abs(Math.sin(t * 8)) * 0.14;
      head.rotation.x = -0.2;
    }
  }
}
