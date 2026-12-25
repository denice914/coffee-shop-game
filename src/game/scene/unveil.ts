// 店面亮相：換裝潢或搬家拉開布幕、擴建剪綵、蓋好露台就掀開大布。只是畫面，不擋操作。
import * as THREE from 'three';
import { KITCHEN, type Layout } from '../layout.ts';
import { Shape, solid } from './shape.ts';
import { bow } from './tailor.ts';

export type Reveal = 'curtain' | 'ribbon' | 'cloth';

const ROSE = '#f2587f';
const DEEP = '#c9385f';
const CREAM = '#fff3dc';
const GOLD = '#ffc53d';
const TEAL = '#2fb7a5';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
/** 衝過頭一點再彈回來 */
const back = (v: number) => (v >= 1 ? 1 : 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2);

/** 一塊布：每個點自己決定位置和顏色 */
function sheet(columns: number, rows: number, at: (u: number, v: number) => { at: readonly [number, number, number]; color: string; shade: number }): THREE.BufferGeometry {
  const [points, colors, faces]: [number[], number[], number[]] = [[], [], []];
  const paint = new THREE.Color();
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= columns; c++) {
      const { at: p, color, shade } = at(c / columns, r / rows);
      points.push(...p);
      paint.set(color);
      colors.push(paint.r * shade, paint.g * shade, paint.b * shade);
      if (r === rows || c === columns) continue;
      const a = r * (columns + 1) + c;
      faces.push(a, a + columns + 1, a + 1, a + 1, a + columns + 1, a + columns + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

/** 不打光的東西：用面的方向自己上明暗 */
function shaded(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const [normal, color] = [geometry.attributes.normal!.array, geometry.attributes.color!.array as Float32Array];
  for (let i = 0; i < normal.length; i += 3) {
    const shade = 0.72 + Math.max(0, normal[i + 1]! * 0.5 + normal[i + 2]! * 0.35) * 0.55;
    for (let k = 0; k < 3; k++) color[i + k]! *= shade;
  }
  return geometry;
}

abstract class Show {
  readonly root = new THREE.Group();
  /** 整場多久、什麼時候揭開（那一刻噴彩紙） */
  abstract readonly seconds: number;
  abstract readonly open: number;
  /** 布幕蓋住整個畫面時，店裡的字和泡泡先不畫 */
  covers = false;
  abstract update(t: number, camera: THREE.PerspectiveCamera): void;

  dispose(): void {
    this.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      if (object.material !== solid) object.material.dispose();
    });
  }
}

/** 貼在鏡頭前面的東西 */
const flat = () => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, toneMapped: false });

/** 舞台布幕：落下來，蝴蝶結一鬆就往兩邊收 */
class Curtain extends Show {
  readonly seconds = 2.9;
  readonly open = 1.15;
  private readonly halves: THREE.Mesh[];
  private readonly top: THREE.Mesh;
  private readonly bow: THREE.Mesh;

  constructor() {
    super();
    // 每半邊從外側（0）到中間（1）；直條紋跟著皺褶，下緣金邊
    const half = sheet(72, 14, (u, v) => {
      const fold = Math.cos(u * Math.PI * 14);
      const hem = v > 0.93;
      return { at: [u, -v * (1 + fold * 0.012), 0], color: hem ? GOLD : Math.floor(u * 7) % 2 ? CREAM : ROSE, shade: 0.8 + fold * 0.2 - v * 0.06 };
    });
    this.halves = [1, -1].map((side) => {
      const mesh = new THREE.Mesh(side === 1 ? half : half.clone(), flat());
      mesh.renderOrder = 50;
      return mesh;
    });
    // 上面一排扇貝形的短幔
    this.top = new THREE.Mesh(
      sheet(120, 6, (u, v) => {
        const wave = Math.abs(Math.sin(u * Math.PI * 10));
        return { at: [u - 0.5, -v * (0.1 + wave * 0.09), 0], color: v > 0.8 ? GOLD : DEEP, shade: 0.74 + wave * 0.26 };
      }),
      flat(),
    );
    this.top.renderOrder = 52;
    this.bow = new THREE.Mesh(shaded(bow(new Shape(), [0, 0, 0], 0.2, GOLD).geometry()), new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false, transparent: true, toneMapped: false }));
    this.bow.renderOrder = 53;
    this.root.add(...this.halves, this.top, this.bow);
    this.root.traverse((o) => (o.frustumCulled = false));
  }

  update(t: number, camera: THREE.PerspectiveCamera): void {
    const far = 2;
    const height = 2 * far * Math.tan((camera.fov * Math.PI) / 360) * 1.04;
    const width = height * camera.aspect;
    this.root.position.copy(camera.position);
    this.root.quaternion.copy(camera.quaternion);
    const fall = back(clamp(t / 0.5));
    const part = ease((t - this.open) / 0.95);
    const gone = ease((t - 2.1) / 0.7);
    this.covers = t > 0.3 && t < this.open + 0.3;
    this.halves.forEach((mesh, i) => {
      const side = i === 0 ? -1 : 1;
      const open = 1 - part * 0.86;
      mesh.position.set((side * width) / 2 + side * gone * width * 0.12, height / 2 + (1 - fall) * height * 1.05, -far);
      mesh.scale.set(-side * (width / 2 + 0.01) * open, height * (1.03 - part * 0.05), 1);
      mesh.rotation.z = side * Math.sin(part * Math.PI) * 0.09;
    });
    this.top.position.set(0, height / 2 + (1 - fall + gone) * height * 0.3, -far);
    this.top.scale.set(width * 1.04, height, 1);
    // 蝴蝶結：等布落好才出現，抖兩下就掉下去
    const show = back(clamp((t - 0.42) / 0.3)) * (t > 0.42 ? 1 : 0);
    const drop = clamp((t - this.open) / 0.6);
    this.bow.visible = show > 0.01 && drop < 1;
    this.bow.position.set(0, -drop * drop * height * 0.9 + height * 0.02, -far + 0.05);
    this.bow.scale.setScalar(height * 0.62 * Math.max(0.01, show));
    this.bow.rotation.z = Math.sin(t * 22) * 0.12 * (t > 0.75 ? 1 : 0) + drop * 1.4;
  }
}

/** 剪綵：緞帶拉過整間店，剪刀一剪，兩邊飄下來 */
class Ribbon extends Show {
  readonly seconds = 3;
  readonly open = 1.2;
  private readonly sides: THREE.Mesh[];
  private readonly bow: THREE.Mesh;
  private readonly blades: THREE.Mesh[];
  private readonly posts: THREE.Mesh;
  private readonly height = 1.7;

  constructor(private readonly layout: Layout) {
    super();
    const { width, depth } = layout;
    const half = width / 2 - 0.35;
    const strip = sheet(48, 6, (u, v) => ({ at: [u * half, -Math.sin((u * Math.PI) / 2) * 0.22 - v * 0.42, Math.sin(u * 15) * 0.04 + v * 0.16], color: v > 0.3 && v < 0.7 ? CREAM : ROSE, shade: 0.93 + Math.sin(u * 15) * 0.07 }));
    this.sides = [1, -1].map((side) => {
      const mesh = new THREE.Mesh(side === 1 ? strip : strip.clone(), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.45 }));
      mesh.castShadow = true;
      return mesh;
    });
    const posts = new Shape();
    for (const x of [0.35, width - 0.35]) {
      posts.tube(0.2, 0.24, 0.08, GOLD, { at: [x, 0, 0] }).tube(0.05, 0.05, this.height, GOLD, { at: [x, 0.06, 0] }, 10).ball(0.12, 0.12, 0.12, ROSE, { at: [x, this.height + 0.12, 0] });
    }
    this.posts = posts.mesh();
    this.bow = bow(new Shape(), [0, 0, 0], 0.62, ROSE).mesh();
    // 大剪刀：兩片對稱的刀，上下開合
    this.blades = [1, -1].map((side) =>
      new Shape()
        .box(1.05, 0.1, 0.035, '#e4ebf2', { at: [-0.52, side * 0.05, side * 0.02], rot: [0, 0, side * -0.05] }, 0.012)
        .box(0.5, 0.09, 0.05, TEAL, { at: [0.25, side * -0.1, side * 0.02], rot: [0, 0, side * -0.38] }, 0.02)
        .ring(0.17, 0.05, TEAL, { at: [0.62, side * -0.26, side * 0.02] })
        .mesh(),
    );
    this.root.add(...this.sides, this.posts, this.bow, ...this.blades);
    this.root.position.set(0, 0, Math.max(KITCHEN + 1.4, depth * 0.6));
  }

  update(t: number): void {
    const { width } = this.layout;
    const [up, out] = [back(clamp(t / 0.45)), ease((t - 2.5) / 0.5)];
    const cut = clamp((t - this.open) / 0.9);
    this.posts.scale.set(1, Math.max(0.001, up * (1 - out)), 1);
    this.sides.forEach((mesh, i) => {
      const side = i === 0 ? 1 : -1;
      const stretch = clamp((t - 0.25) / 0.4);
      mesh.visible = stretch > 0 && cut < 1;
      mesh.position.set(side === 1 ? 0.35 : width - 0.35, this.height * up, 0);
      // 剪開以後繞著柱子盪下去
      mesh.rotation.z = -side * ease(cut) * 1.35;
      mesh.scale.set(side * Math.max(0.001, ease(stretch) * (1 - cut * 0.3)), 1 - cut * 0.5, 1);
    });
    const tie = back(clamp((t - 0.6) / 0.3)) * (t > 0.6 ? 1 : 0);
    this.bow.visible = tie > 0.01 && cut < 1;
    this.bow.scale.setScalar(Math.max(0.01, tie));
    this.bow.position.set(width / 2, this.height - 0.3 + cut * 0.9 - cut * cut * 2.6, 0.12);
    this.bow.rotation.z = cut * 2.4;
    const near = ease((t - 0.7) / 0.35) - ease((t - this.open - 0.25) / 0.4);
    const bite = t < this.open - 0.12 ? 0.42 : t < this.open + 0.02 ? 0.42 * (1 - (t - this.open + 0.12) / 0.14) : 0.02;
    this.blades.forEach((mesh, i) => {
      mesh.visible = near > 0.01;
      mesh.position.set(width / 2 + 1.2 + (1 - near) * 1.6, this.height - 0.42, 0.22);
      mesh.rotation.z = (i === 0 ? 1 : -1) * -bite;
      mesh.scale.setScalar(Math.max(0.01, near) * 1.15);
    });
  }
}

/** 大布：蓋著露台，掀起來飛走 */
class Cloth extends Show {
  readonly seconds = 2.6;
  readonly open = 1;
  private readonly sheet: THREE.Mesh;

  constructor([x0, y0, x1, y1]: readonly [number, number, number, number]) {
    super();
    const [w, d] = [(x1 - x0) / 2, (y1 - y0) / 2];
    const tall = 1.9;
    const geometry = sheet(96, 18, (u, v) => {
      const a = u * Math.PI * 2;
      // 圓角方形；中間平、邊緣垂到地上，越下面皺褶越深
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const square = 1 / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** 0.2;
      const hang = clamp((v - 0.6) / 0.4);
      const fold = Math.sin(a * 22) * hang;
      const r = square * (Math.min(1, v / 0.72) * 0.95 + hang * 0.05 + fold * 0.02);
      const lump = Math.sin(c * v * 5) * Math.cos(s * v * 4) * 0.14 * (1 - hang);
      const stripe = Math.floor((c * r * w + 40) / 0.55) % 2 === 0;
      return { at: [c * r * w, tall * (1 - hang ** 1.6) + lump + 0.02, s * r * d], color: v > 0.965 ? GOLD : stripe ? TEAL : CREAM, shade: 0.9 + fold * 0.1 };
    });
    this.sheet = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.75 }));
    this.sheet.castShadow = true;
    const knot = bow(new Shape(), [0, 0, 0], 0.55, ROSE).mesh();
    knot.position.set(0, tall + 0.35, 0.1);
    this.sheet.add(knot);
    this.root.add(this.sheet);
    this.root.position.set((x0 + x1) / 2, 0, (y0 + y1) / 2);
  }

  update(t: number): void {
    const [land, fly] = [back(clamp(t / 0.45)), clamp((t - this.open) / 1.1)];
    const wiggle = t > 0.6 && t < this.open ? Math.sin(t * 34) * 0.018 : 0;
    this.sheet.visible = fly < 1;
    this.sheet.position.set(fly * fly * 2.5, (1 - land) * 5 + fly * fly * 8.5, -fly * 1.5);
    this.sheet.rotation.set(-fly * 0.5, fly * 0.5, wiggle - fly * 0.7);
    this.sheet.scale.set(1 + wiggle - fly * 0.55, 1 + ease(fly) * 0.8, 1 - wiggle - fly * 0.55);
  }
}

export function buildReveal(kind: Reveal, layout: Layout): Show | null {
  if (kind === 'cloth') return layout.terrace && new Cloth(layout.terrace);
  return kind === 'ribbon' ? new Ribbon(layout) : new Curtain();
}
export type RevealShow = Show;
