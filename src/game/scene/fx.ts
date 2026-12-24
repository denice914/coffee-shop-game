// 演出用的特效：彩紙、愛心、星星亮片，還有投影在牆上的星空和流星。
import * as THREE from 'three';

type Paper = 'confetti' | 'hearts' | 'sparkle';

const COLORS: Record<Paper, string[]> = {
  confetti: ['#ff5d8f', '#ffcf3f', '#4fb6ff', '#6fce7a', '#b98cff', '#ff9b4a'],
  hearts: ['#ff4f7a', '#ff8fb0', '#ffb3c7', '#ff6f91'],
  sparkle: ['#ffd84a', '#fff3a0', '#ffc42e', '#ffffff'],
};
const COUNT: Record<Paper, number> = { confetti: 170, hearts: 46, sparkle: 70 };

function heartShape(size: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -size);
  s.bezierCurveTo(-size * 1.5, -size * 0.1, -size * 0.9, size * 1.1, 0, size * 0.35);
  s.bezierCurveTo(size * 0.9, size * 1.1, size * 1.5, -size * 0.1, 0, -size);
  return s;
}

function starShape(size: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? size * 0.45 : size;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
}

const extrude = (shape: THREE.Shape, depth: number) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 });
const GEOMETRY: Record<Paper, () => THREE.BufferGeometry> = {
  confetti: () => new THREE.PlaneGeometry(0.075, 0.12),
  hearts: () => extrude(heartShape(0.085), 0.03),
  sparkle: () => extrude(starShape(0.06), 0.015),
};

interface Piece {
  at: THREE.Vector3;
  v: THREE.Vector3;
  turn: THREE.Euler;
  spin: THREE.Vector3;
  size: number;
  sway: number;
}

const random = (from: number, to: number) => from + Math.random() * (to - from);

/** 從舞台兩側往上噴，慢慢飄下來，落在地上就停住 */
export class Burst {
  readonly mesh: THREE.InstancedMesh;
  private readonly pieces: Piece[];
  private readonly kind: Paper;

  constructor(kind: Paper) {
    this.kind = kind;
    const n = COUNT[kind];
    this.mesh = new THREE.InstancedMesh(GEOMETRY[kind](), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6, ...(kind === 'sparkle' && { emissive: '#ffb52e', emissiveIntensity: 0.5 }) }), n);
    this.mesh.frustumCulled = false;
    this.pieces = Array.from({ length: n }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      this.mesh.setColorAt(i, new THREE.Color(COLORS[kind][i % COLORS[kind].length]!));
      const at = kind === 'confetti' ? new THREE.Vector3(side * random(2.6, 3.4), random(0.2, 0.7), random(-0.3, 0.6)) : new THREE.Vector3(random(-0.9, 0.9), random(0.5, 1.2), random(-0.4, 0.3));
      const v = kind === 'confetti' ? new THREE.Vector3(-side * random(0.6, 5.2), random(4.2, 7.6), random(-0.9, 0.9)) : new THREE.Vector3(random(-1.7, 1.7), random(1.6, 3.4), random(-0.5, 0.7));
      return { at, v, turn: new THREE.Euler(random(0, 6), random(0, 6), random(0, 6)), spin: new THREE.Vector3(random(-7, 7), random(-5, 5), random(-7, 7)), size: random(0.75, 1.3), sway: random(0, 6) };
    });
    this.update(0, 0);
  }

  update(dt: number, time: number): void {
    const { kind } = this;
    // 愛心和星星比較輕，往上飄得久
    const [gravity, slow, floor] = kind === 'confetti' ? [7, 1.6, 0.035] : [1.5, 1.5, 0.06];
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    this.pieces.forEach((p, i) => {
      if (p.at.y > floor || p.v.y > 0) {
        const drag = Math.exp(-slow * dt);
        p.v.set(p.v.x * drag, p.v.y * drag - gravity * dt, p.v.z * drag);
        // 飄下來的速度有上限，才像紙片
        p.v.y = Math.max(kind === 'confetti' ? -1.15 : -0.55, p.v.y);
        p.at.set(p.at.x + (p.v.x + Math.sin(time * 3 + p.sway) * 0.35) * dt, Math.max(floor, p.at.y + p.v.y * dt), p.at.z + p.v.z * dt);
        p.turn.set(p.turn.x + p.spin.x * dt, kind === 'confetti' ? p.turn.y + p.spin.y * dt : Math.sin(time * 2 + p.sway) * 0.7, kind === 'confetti' ? p.turn.z + p.spin.z * dt : Math.sin(time * 1.6 + p.sway) * 0.4);
        if (kind !== 'confetti') p.turn.x = 0;
        // 落地後平躺
        if (p.at.y <= floor) p.turn.set(-Math.PI / 2, 0, p.sway);
      }
      this.mesh.setMatrixAt(i, matrix.compose(p.at, turn.setFromEuler(p.turn), new THREE.Vector3(p.size, p.size, p.size)));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }
}

/** 一條發亮的漸層：右邊亮、左邊淡，當流星的尾巴 */
function tailTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, 'rgba(120,170,255,0)');
  g.addColorStop(0.75, 'rgba(190,220,255,.65)');
  g.addColorStop(1, 'rgba(255,255,255,1)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(100, 5, 121, 1);
  ctx.arc(121, 8, 7, -Math.PI / 2, Math.PI / 2);
  ctx.quadraticCurveTo(100, 11, 0, 8);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

export function dotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(canvas);
}

/** 星空布景：紫藍色的夜空和一條銀河，下緣慢慢變透明 */
function skyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#0d1140');
  sky.addColorStop(0.55, '#2c2272');
  sky.addColorStop(1, '#6a3a94');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 256);
  // 銀河：沿著斜線疊很多朵淡淡的雲
  for (let i = 0; i < 90; i++) {
    const k = i / 90;
    const x = k * 560 - 24 + random(-20, 20);
    const y = 210 - k * 170 + random(-26, 26);
    const r = random(18, 46);
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, r);
    cloud.addColorStop(0, i % 3 ? 'rgba(150, 170, 255, .13)' : 'rgba(255, 170, 230, .14)');
    cloud.addColorStop(1, 'rgba(120, 120, 255, 0)');
    ctx.fillStyle = cloud;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalCompositeOperation = 'destination-in';
  const edge = ctx.createLinearGradient(0, 0, 0, 256);
  edge.addColorStop(0.72, 'rgba(0,0,0,1)');
  edge.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 512, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const LAYERS = [
  { count: 130, size: 0.06, color: '#dfe8ff' },
  { count: 60, size: 0.11, color: '#ffffff' },
  { count: 22, size: 0.21, color: '#ffe9a8' },
];

/** 演員後面的一整面星空，星星分三層輪流閃；開流星時每隔一下劃過一顆 */
export class Starfield {
  readonly root = new THREE.Group();
  /** 有沒有流星 */
  meteors = false;
  private readonly layers: THREE.Points[];
  private readonly streaks: { mesh: THREE.Mesh; age: number; life: number; from: THREE.Vector3 }[] = [];
  private readonly tail = tailTexture();
  private readonly dot = dotTexture();
  private readonly sky = new THREE.Mesh(new THREE.PlaneGeometry(13, 4.4), new THREE.MeshBasicMaterial({ map: skyTexture(), transparent: true, opacity: 0, depthWrite: false }));
  private age = 0;
  private next = 0.1;

  constructor() {
    this.sky.position.set(0, 2.15, -0.47);
    this.root.add(this.sky);
    this.layers = LAYERS.map(({ count, size, color }) => {
      const data = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) data.set([random(-4.6, 4.6), random(0.75, 2.9), random(-0.45, -0.38)], i * 3);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(data, 3));
      const points = new THREE.Points(geometry, new THREE.PointsMaterial({ size, color, map: this.dot, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      points.frustumCulled = false;
      points.renderOrder = 1;
      this.root.add(points);
      return points;
    });
  }

  update(dt: number, time: number): void {
    this.age += dt;
    const shown = Math.min(1, this.age / 1.4);
    this.sky.material.opacity = shown * 0.93;
    this.layers.forEach((layer, i) => (layer.material.opacity = shown * (0.72 + 0.28 * Math.sin(time * (1.7 + i * 0.8) + i * 2))));
    this.next -= dt;
    if (this.meteors && this.next <= 0) {
      this.next = random(0.12, 0.42);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.07), new THREE.MeshBasicMaterial({ map: this.tail, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      mesh.rotation.z = -0.42;
      mesh.renderOrder = 2;
      this.root.add(mesh);
      this.streaks.push({ mesh, age: 0, life: random(0.6, 1.1), from: new THREE.Vector3(random(-5.2, 1.6), random(2.2, 3.1), -0.4) });
    }
    for (const s of [...this.streaks]) {
      s.age += dt;
      const k = s.age / s.life;
      s.mesh.position.set(s.from.x + k * 4.2, s.from.y - k * 1.88, s.from.z);
      s.mesh.material.opacity = Math.sin(Math.min(1, k) * Math.PI);
      if (k < 1) continue;
      this.root.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      this.streaks.splice(this.streaks.indexOf(s), 1);
    }
  }

  dispose(): void {
    for (const { geometry, material } of [this.sky, ...this.layers, ...this.streaks.map((s) => s.mesh)]) {
      geometry.dispose();
      if (geometry === this.sky.geometry) material.map?.dispose();
      material.dispose();
    }
    this.tail.dispose();
    this.dot.dispose();
  }
}
