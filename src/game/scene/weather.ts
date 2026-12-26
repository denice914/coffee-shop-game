// 天氣和節日的畫面：店外的雨和雪、飄落的櫻花瓣、夜空的煙火，以及節日掛在牆上的吊飾和門外的擺設。
// 店裡沒有屋頂，雨和雪只落在店外。
import * as THREE from 'three';
import type { FestivalId, Weather } from '../calendar.ts';
import { COUNTER_HEIGHT, COUNTER_Y, DOOR, WALL, type Layout } from '../layout.ts';
import { GOLD, WHITE, ring, star } from './parts.ts';
import type { ThemeId } from '../themes.ts';
import { Shape, type Place } from './shape.ts';
import { FESTIVAL_DOORS, FESTIVAL_STANDS, FESTIVAL_STRINGS, skyLantern, type NewFestival } from './festival-decor.ts';
import { THEME_STANDS, THEME_STRINGS } from './theme-decor.ts';

/** 圓圓的光點貼圖 */
function dotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.5, 'rgba(255,255,255,.8)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(canvas);
}

/** 雨絲貼圖：正中間一條直線，上淡下濃 */
function streakTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 32);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,1)');
  ctx.fillStyle = g;
  ctx.fillRect(14.5, 0, 3, 32);
  return new THREE.CanvasTexture(canvas);
}

/** 花瓣貼圖：小小的橢圓 */
function petalTexture(outer = '#ffb7d0', inner = '#ffd9e6'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.ellipse(16, 16, 13, 8, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.ellipse(13, 13, 6, 3, 0.6, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

interface Flakes {
  object: THREE.Points;
  data: Float32Array;
  /** 每一片的速度和搖擺相位 */
  speed: Float32Array;
  phase: Float32Array;
  kind: 'rain' | 'snow' | 'petal';
}

interface Burst {
  object: THREE.Points;
  data: Float32Array;
  velocity: Float32Array;
  age: number;
}

const TOP = 8;

export class WeatherView {
  readonly root = new THREE.Group();
  private flakes: Flakes[] = [];
  private bursts: Burst[] = [];
  private props = new THREE.Group();
  private fireworks = false;
  private nextBurst = 0;
  private key = '';
  private area = { width: 14, depth: 10 };
  private readonly dot = dotTexture();
  private readonly petal = petalTexture();
  private readonly osmanthus = petalTexture('#ffc23a', '#ffe38a');
  /** 往上飄的天燈：共用三種顏色的模型，各飄各的 */
  private lanterns: { mesh: THREE.Mesh; phase: number }[] = [];
  private readonly streak = streakTexture();
  private readonly puddle = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.6, roughness: 0.1 });
  /** 會發光的小燈：不受光照影響，保留各自的顏色 */
  private readonly glow = new THREE.MeshBasicMaterial({ vertexColors: true });

  constructor() {
    this.root.add(this.props);
  }

  /** 換天氣或節日（或店面大小變了）才重做 */
  set(weather: Weather, festival: FestivalId | null, layout: Layout, theme: ThemeId | null = null, taken: readonly number[] = []): void {
    const key = `${weather}|${festival}|${theme}|${festival !== null || theme !== null ? taken : ''}|${layout.width}x${layout.depth}`;
    if (key === this.key) return;
    this.key = key;
    this.area = { width: layout.width, depth: layout.depth };
    // 每天都會換，舊的要清掉才不會越積越多
    for (const old of [...this.flakes.map((f) => f.object), ...this.bursts.map((b) => b.object), this.props]) {
      this.root.remove(old);
      old.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) o.geometry.dispose();
      });
    }
    this.flakes = [];
    this.bursts = [];
    if (weather === 'rain') this.flakes.push(this.makePoints('rain', 900, '#d6e6ff', 1.2, this.streak));
    if (weather === 'snow') this.flakes.push(this.makePoints('snow', 800, '#ffffff', 0.6, this.dot));
    if (festival === 'sakura') this.flakes.push(this.makePoints('petal', 200, '#ffffff', 0.5, this.petal));
    if (festival === 'moon') this.flakes.push(this.makePoints('petal', 130, '#ffffff', 0.34, this.osmanthus));
    this.fireworks = festival === 'fireworks' || festival === 'newyear';
    this.props = festival ? festivalProps(festival, layout, this.glow, taken) : theme ? themeProps(theme, layout, this.glow, taken) : new THREE.Group();
    this.lanterns = [];
    if (festival === 'lantern') {
      const colors = ['#ff7a3a', '#ffa52e', '#f0506a'].map((color) => skyLantern(new Shape(), color).geometry());
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(colors[i % 3]!, this.glow);
        // 店的兩側和後面往上飄，不擋住客人
        const side = i % 3;
        mesh.position.set(side === 0 ? -1.6 - (i % 4) * 0.7 : side === 1 ? layout.outer + 1.6 + (i % 4) * 0.6 : 1.5 + (i / 12) * (layout.width - 3), 0, side === 2 ? -2.2 - (i % 2) : 1 + ((i * 2.7) % (layout.depth - 1)));
        this.lanterns.push({ mesh, phase: (i * 0.37) % 1 });
        this.props.add(mesh);
      }
    }
    // 地上的積雪或水窪，一眼就看得出天氣。
    if (weather === 'snow' || weather === 'rain') {
      const ground = new Shape();
      const snow = weather === 'snow';
      for (let i = 0; i < (snow ? 70 : 26); i++) {
        const [x, z] = this.spot(false);
        const r = snow ? 0.4 + Math.random() * 0.7 : 0.3 + Math.random() * 0.5;
        ground.ball(r, 0.03, r * (0.6 + Math.random() * 0.4), snow ? '#ffffff' : '#9ec6ec', { at: [x, 0.02, z] }, 14);
      }
      this.props.add(ground.mesh(snow ? undefined : this.puddle));
    }
    this.root.add(this.props);
  }

  /** 隨便一個店外的位置；花瓣可以飄進店裡 */
  private spot(inside: boolean): [number, number] {
    const { width, depth } = this.area;
    for (;;) {
      const x = -6 + Math.random() * (width + 12);
      const z = -3 + Math.random() * (depth + 9);
      if (inside || x < -0.3 || x > width + 0.3 || z < -0.3 || z > depth + 0.3) return [x, z];
    }
  }

  private makePoints(kind: Flakes['kind'], count: number, color: string, size: number, map: THREE.Texture): Flakes {
    const data = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const [x, z] = this.spot(kind === 'petal');
      data.set([x, Math.random() * TOP, z], i * 3);
      speed[i] = kind === 'rain' ? 11 + Math.random() * 4 : (kind === 'snow' ? 0.7 : 0.5) + Math.random() * 0.5;
      phase[i] = Math.random() * Math.PI * 2;
    }
    const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(data, 3));
    const object = new THREE.Points(geometry, new THREE.PointsMaterial({ color, size, map, transparent: true, depthWrite: false, alphaTest: 0.05 }));
    object.frustumCulled = false;
    this.root.add(object);
    return { object, data, speed, phase, kind };
  }

  update(dt: number, time: number): void {
    for (const f of this.flakes) {
      const { data, speed, phase } = f;
      const step = 3;
      for (let i = 0; i < speed.length; i++) {
        const o = i * step;
        const fall = speed[i]! * dt;
        if (f.kind === 'rain') data[o + 1]! -= fall;
        else {
          data[o + 1]! -= fall;
          data[o]! += Math.sin(time * 1.3 + phase[i]!) * dt * (f.kind === 'petal' ? 0.6 : 0.3);
          data[o + 2]! += Math.cos(time * 1.1 + phase[i]!) * dt * 0.2;
        }
        if (data[o + 1]! < 0) {
          const [x, z] = this.spot(f.kind === 'petal');
          data.set([x, TOP, z], o);
        }
      }
      f.object.geometry.attributes.position!.needsUpdate = true;
    }
    for (const { mesh, phase } of this.lanterns) {
      const t = (time / 26 + phase) % 1;
      mesh.position.y = 0.4 + t * 9.5;
      mesh.rotation.set(Math.sin(time * 0.7 + phase * 20) * 0.08, time * 0.2 + phase * 6, Math.sin(time * 0.9 + phase * 30) * 0.08);
      mesh.scale.setScalar(Math.min(1, t * 9, (1 - t) * 9));
    }
    this.updateFireworks(dt);
  }

  private updateFireworks(dt: number): void {
    if (this.fireworks) {
      this.nextBurst -= dt;
      if (this.nextBurst <= 0) {
        this.nextBurst = 0.9 + Math.random() * 1.2;
        this.burst();
      }
    }
    for (const b of this.bursts) {
      b.age += dt;
      for (let i = 0; i < b.velocity.length / 3; i++) {
        b.velocity[i * 3 + 1]! -= dt * 1.6;
        for (let k = 0; k < 3; k++) b.data[i * 3 + k]! += b.velocity[i * 3 + k]! * dt;
      }
      b.object.geometry.attributes.position!.needsUpdate = true;
      b.object.material.opacity = Math.max(0, 1 - b.age / 1.8);
    }
    for (const b of this.bursts.filter((b) => b.age > 1.8)) {
      this.root.remove(b.object);
      b.object.geometry.dispose();
      b.object.material.dispose();
    }
    this.bursts = this.bursts.filter((b) => b.age <= 1.8);
  }

  private burst(): void {
    const count = 70;
    const { width } = this.area;
    const [cx, cy, cz] = [1 + Math.random() * (width - 2), 7 + Math.random() * 2.5, -3.5 - Math.random() * 2];
    const data = new Float32Array(count * 3);
    const velocity = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(Math.random() * 2 - 1);
      const v = 2.4 + Math.random() * 0.6;
      data.set([cx, cy, cz], i * 3);
      velocity.set([Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v], i * 3);
    }
    const colors = ['#ff5a7a', '#ffd23f', '#5ad1ff', '#9b6bff', '#6bff9b', '#ff9a3c'];
    const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(data, 3));
    const object = new THREE.Points(geometry, new THREE.PointsMaterial({ color: colors[Math.floor(Math.random() * colors.length)], size: 0.9, map: this.dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    object.frustumCulled = false;
    this.root.add(object);
    this.bursts.push({ object, data, velocity, age: 0 });
  }
}

// ---------- 節日擺設 ----------

/** 後牆上方的吊飾：一條繩子，掛著節日的小東西 */
function garland(width: number, hang: Hang, rope: string): [Shape, Shape] {
  const pair: [Shape, Shape] = [new Shape(), new Shape()];
  festoon(pair, hang, rope, { from: 2.2, to: width - 2.2, y: WALL - 0.35, z: 0.18, gap: 0.75, sag: 0.25 });
  return pair;
}

type Hang = (s: Shape, glow: Shape, x: number, i: number) => void;

/** 拉一條繩子，每隔 gap 掛一個小東西 */
function festoon([s, glow]: [Shape, Shape], hang: Hang, rope: string, { from, to, y, z, gap, sag: drop, scale = 1 }: { from: number; to: number; y: number; z: number; gap: number; sag: number; scale?: number }): void {
  // 繩子中間垂一點：分幾段斜斜的
  const sag = (x: number) => y - Math.sin(((x - from) / (to - from)) * Math.PI) * drop;
  const parts = 12;
  for (let i = 0; i < parts; i++) {
    const [x0, x1] = [from + ((to - from) * i) / parts, from + ((to - from) * (i + 1)) / parts];
    const [y0, y1] = [sag(x0), sag(x1)];
    s.tube(0.015, 0.015, Math.hypot(x1 - x0, y1 - y0), rope, { at: [x0, y0, z], rot: [0, 0, -Math.PI / 2 + Math.atan2(y1 - y0, x1 - x0)] }, 5);
  }
  const count = Math.floor((to - from) / gap);
  for (let i = 0; i <= count; i++) {
    const x = from + ((to - from) * i) / count;
    const piece = new Shape();
    const light = new Shape();
    hang(piece, light, x, i);
    const place = { at: [x, sag(x), z + 0.02], scale: [scale, scale, scale] } satisfies Place;
    s.put(piece, place);
    glow.put(light, place);
  }
}

/** 變裝日的吊飾和門外的擺設 */
const themeProps = (id: ThemeId, layout: Layout, glowMaterial: THREE.Material, taken: readonly number[]): THREE.Group => dressUp(THEME_STRINGS[id], THEME_STANDS[id], new Shape(), new Shape(), layout, glowMaterial, taken);

/** 右邊人行道放大擺設的位置（z）：最多兩座，避開 taken（旅行商人和現場演奏用掉的位置） */
const standSpots = (depth: number, taken: readonly number[]): number[] =>
  (depth > 12 ? [7.1, 10.3, 4.9] : [7.1, 4.9]).filter((z) => taken.every((t) => Math.abs(t - z) > 1.9)).slice(0, 2);

/** 後牆和兩個櫃台掛上吊飾，右邊人行道放兩座大擺設；solid 和 lit 是本來就有的零件 */
function dressUp({ hang, rope }: { hang: Hang; rope: string }, stand: (s: Shape, glow: Shape, x: number, z: number, index: number) => void, solid: Shape, lit: Shape, layout: Layout, glowMaterial: THREE.Material, taken: readonly number[]): THREE.Group {
  const { width, depth, outer, stations } = layout;
  festoon([solid, lit], hang, rope, { from: 1.6, to: width - 1.2, y: WALL - 0.3, z: 0.3, gap: 1, sag: 0.3, scale: 1.45 });
  // 左牆也掛一條
  const side: [Shape, Shape] = [new Shape(), new Shape()];
  festoon(side, hang, rope, { from: 1.3 - DOOR.y, to: -1.4, y: WALL - 0.35, z: 0.24, gap: 1, sag: 0.35, scale: 1.45 });
  const turned = { rot: [0, Math.PI / 2, 0] } satisfies Place;
  solid.put(side[0], turned);
  lit.put(side[1], turned);
  // 兩個櫃台前面也各掛一條，從客人那邊最顯眼
  for (const { left, right } of Object.values(stations)) festoon([solid, lit], hang, rope, { from: left + 0.1, to: right - 0.1, y: COUNTER_HEIGHT - 0.06, z: COUNTER_Y + 0.52, gap: 0.6, sag: 0.1, scale: 1.1 });
  // 大擺設放在右邊人行道上，不佔店裡的位子
  const stands: [Shape, Shape] = [new Shape(), new Shape()];
  standSpots(depth, taken).forEach((z, i) => stand(...stands, outer + 0.95, z, i));
  const pavement = { at: [0, -0.3, 0] } satisfies Place;
  solid.put(stands[0], pavement);
  lit.put(stands[1], pavement);
  const group = new THREE.Group();
  group.add(solid.mesh());
  if (!lit.empty) group.add(lit.mesh(glowMaterial));
  return group;
}

/** 門外的擺設和牆上的吊飾 */
function festivalProps(festival: FestivalId, layout: Layout, glowMaterial: THREE.Material, taken: readonly number[]): THREE.Group {
  const { width } = layout;
  const outside = new Shape();
  const lit = new Shape();
  let wall: [Shape, Shape];
  // 門外靠牆的兩個位置
  const spots: [number, number][] = [[-0.8, DOOR.y - 1.55], [-0.8, DOOR.y + 1.4]];
  if (Object.hasOwn(FESTIVAL_STANDS, festival)) {
    const id = festival as NewFestival;
    // 兩個小攤也擺到人行道上，擠在大擺設之間；放在門外會被牆擋住。店後面那一段留給外送機車
    const { outer, depth } = layout;
    const used = [...taken, ...standSpots(depth, taken)];
    const free = (depth > 12 ? [12.3, 8.7, 5.4] : [9]).filter((z) => used.every((u) => Math.abs(u - z) > 1.5));
    const street: [Shape, Shape] = [new Shape(), new Shape()];
    free.slice(0, 2).forEach((z, i) => FESTIVAL_DOORS[id](...street, outer + 0.95, z, i));
    outside.put(street[0], { at: [0, -0.3, 0] });
    lit.put(street[1], { at: [0, -0.3, 0] });
    return dressUp(FESTIVAL_STRINGS[id], FESTIVAL_STANDS[id], outside, lit, layout, glowMaterial, taken);
  }
  switch (festival as Exclude<FestivalId, NewFestival>) {
    case 'sakura': {
      wall = garland(width, (s, _g, _x, i) => {
        // 五瓣小櫻花
        ring(5, (a) => s.ball(0.07, 0.07, 0.025, i % 2 ? '#ffb7d0' : '#ffd9e6', { at: [Math.cos(a) * 0.07, -0.14 + Math.sin(a) * 0.07, 0] }, 8));
        s.ball(0.035, 0.035, 0.03, '#ff7aa8', { at: [0, -0.14, 0.02] }, 6);
        s.tube(0.006, 0.006, 0.08, '#8a5a3a', { at: [0, -0.08, 0] }, 3);
      }, '#8a5a3a');
      for (const [x, z] of spots) {
        // 盆栽櫻花樹
        outside.tube(0.32, 0.26, 0.4, '#c9935e', { at: [x, 0, z] }, 12);
        outside.tube(0.06, 0.09, 1.2, '#6e4630', { at: [x, 0.4, z], rot: [0, 0, 0.08] }, 8);
        for (const [dx, dy, dz, r] of [[0, 1.75, 0, 0.5], [-0.35, 1.55, 0.1, 0.35], [0.35, 1.6, -0.1, 0.38], [0.05, 1.5, 0.35, 0.32]] as const) outside.ball(r, r * 0.8, r, '#ffc2d6', { at: [x + dx, dy, z + dz] }, 12);
      }
      break;
    }
    case 'fireworks': {
      wall = garland(width, (s, g, _x, i) => {
        // 紅色紙燈籠
        s.tube(0.006, 0.006, 0.1, '#5a3a28', { at: [0, -0.1, 0] }, 3);
        s.tube(0.06, 0.06, 0.03, GOLD, { at: [0, -0.15, 0] }, 10).tube(0.06, 0.06, 0.03, GOLD, { at: [0, -0.43, 0] }, 10);
        g.ball(0.13, 0.15, 0.13, i % 3 === 2 ? '#ffd23f' : '#ff4a4a', { at: [0, -0.29, 0] }, 12);
      }, '#5a3a28');
      for (const [x, z] of spots) {
        // 夏日祭的小攤：水球桶和風車
        outside.tube(0.35, 0.3, 0.45, '#3a8ad6', { at: [x, 0, z] }, 14).tube(0.33, 0.33, 0.02, '#8fd0ff', { at: [x, 0.44, z] }, 14);
        for (const [dx, dz, c] of [[0.1, 0.05, '#ff5a7a'], [-0.12, -0.05, '#ffd23f'], [0, -0.15, '#6bff9b']] as const) outside.ball(0.09, 0.09, 0.09, c, { at: [x + dx, 0.5, z + dz] }, 10);
        outside.tube(0.012, 0.012, 1.3, '#6e4630', { at: [x + 0.25, 0, z + 0.25] }, 4);
        ring(6, (a, i) => outside.tube(0.001, 0.12, 0.22, ['#ff5a7a', '#ffd23f', '#5ad1ff'][i % 3]!, { at: [x + 0.25, 1.35, z + 0.3], rot: [Math.PI / 2, 0, a], scale: [1, 1, 0.15] }, 3));
      }
      break;
    }
    case 'halloween': {
      wall = garland(width, (s, g, _x, i) => {
        s.tube(0.006, 0.006, 0.08, '#3a2a3a', { at: [0, -0.08, 0] }, 3);
        if (i % 2) {
          // 小蝙蝠
          s.ball(0.06, 0.06, 0.05, '#3a2a4a', { at: [0, -0.15, 0] }, 8);
          for (const side of [-1, 1]) s.ball(0.12, 0.05, 0.015, '#3a2a4a', { at: [side * 0.13, -0.13, 0], rot: [0, 0, side * 0.3] }, 8);
          for (const side of [-1, 1]) g.ball(0.012, 0.012, 0.01, '#ffd23f', { at: [side * 0.025, -0.13, 0.05] }, 4);
        } else {
          // 小南瓜燈
          s.ball(0.12, 0.1, 0.1, '#ff8a1f', { at: [0, -0.2, 0] }, 10).tube(0.015, 0.02, 0.05, '#3d9650', { at: [0, -0.11, 0] }, 5);
          g.ball(0.03, 0.025, 0.01, WHITE, { at: [-0.04, -0.18, 0.09] }, 4).ball(0.03, 0.025, 0.01, WHITE, { at: [0.04, -0.18, 0.09] }, 4);
        }
      }, '#3a2a3a');
      for (const [k, [x, z]] of spots.entries()) {
        // 一堆南瓜燈，一隻小幽靈
        for (const [dx, dz, r] of [[0, 0, 0.32], [0.35, 0.25, 0.22], [-0.25, 0.35, 0.18]] as const) {
          outside.ball(r, r * 0.8, r, '#ff8a1f', { at: [x + dx, r * 0.8, z + dz] }, 14);
          for (let i = 0; i < 6; i++) outside.ball(r * 0.25, r * 0.78, r * 0.25, '#e8701a', { at: [x + dx + Math.cos(i) * r * 0.78, r * 0.8, z + dz + Math.sin(i) * r * 0.78] }, 6);
          outside.tube(0.03, 0.04, 0.12, '#3d9650', { at: [x + dx, r * 1.55, z + dz] }, 6);
          lit.tube(0.001, r * 0.18, r * 0.2, WHITE, { at: [x + dx - r * 0.35, r * 0.85, z + dz + r * 0.85], rot: [Math.PI / 2, 0, 0] }, 3);
          lit.tube(0.001, r * 0.18, r * 0.2, WHITE, { at: [x + dx + r * 0.35, r * 0.85, z + dz + r * 0.85], rot: [Math.PI / 2, 0, 0] }, 3);
          lit.box(r * 0.7, r * 0.12, 0.02, WHITE, { at: [x + dx, r * 0.5, z + dz + r * 0.92] }, 0.01);
        }
        if (k === 0) {
          outside.ball(0.28, 0.4, 0.26, '#f4f2ff', { at: [x, 1.4, z + 0.1] }, 14).tube(0.32, 0.2, 0.4, '#f4f2ff', { at: [x, 0.85, z + 0.1] }, 14);
          for (const side of [-1, 1]) outside.ball(0.05, 0.07, 0.03, '#2a2236', { at: [x + side * 0.1, 1.48, z + 0.34] }, 6);
        }
      }
      break;
    }
    case 'christmas': {
      wall = garland(width, (s, g, _x, i) => {
        // 紅綠三角旗和小燈泡
        s.tube(0.001, 0.13, 0.26, i % 2 ? '#d63a3a' : '#2e8a4a', { at: [0, -0.3, 0], scale: [1, 1, 0.12] }, 3);
        g.ball(0.035, 0.045, 0.035, ['#ffd23f', '#ff5a7a', '#5ad1ff'][i % 3]!, { at: [0.36, -0.08, 0.02] }, 6);
      }, '#2e6a3a');
      const [x, z] = spots[0]!;
      // 聖誕樹
      outside.tube(0.18, 0.22, 0.3, '#c9935e', { at: [x, 0, z] }, 10).tube(0.06, 0.08, 0.3, '#6e4630', { at: [x, 0.3, z] }, 8);
      for (const [y, r, h] of [[0.5, 0.7, 0.8], [0.95, 0.55, 0.7], [1.35, 0.38, 0.65]] as const) outside.tube(0.001, r, h, '#2e8a4a', { at: [x, y, z] }, 14);
      for (let i = 0; i < 14; i++) {
        const y = 0.6 + (i / 14) * 1.2;
        const r = 0.6 * (1 - (y - 0.5) / 1.6);
        lit.ball(0.045, 0.045, 0.045, ['#ffd23f', '#ff5a7a', '#5ad1ff'][i % 3]!, { at: [x + Math.cos(i * 2.3) * r, y, z + Math.sin(i * 2.3) * r] }, 6);
      }
      lit.put(star(0.22, 0.06, GOLD), { at: [x, 1.98, z] });
      const [gx, gz] = spots[1]!;
      // 一疊禮物
      for (const [dx, dz, w, h, c, rib] of [[0, 0, 0.5, 0.4, '#d63a3a', GOLD], [0.15, 0.05, 0.36, 0.3, '#2e8a4a', '#ff5a7a'], [-0.35, 0.3, 0.32, 0.28, '#3a7ad6', WHITE]] as const) {
        const y = dx === 0.15 ? 0.4 : 0;
        outside.box(w, h, w, c, { at: [gx + dx, y, gz + dz] }, 0.03).box(w + 0.01, h + 0.01, 0.06, rib, { at: [gx + dx, y, gz + dz] }, 0.01).box(0.06, h + 0.01, w + 0.01, rib, { at: [gx + dx, y, gz + dz] }, 0.01);
        outside.ball(0.07, 0.05, 0.05, rib, { at: [gx + dx, y + h + 0.03, gz + dz] }, 6);
      }
      break;
    }
  }
  const group = new THREE.Group();
  group.add(wall[0].mesh(), outside.mesh());
  if (!wall[1].empty) group.add(wall[1].mesh(glowMaterial));
  if (!lit.empty) group.add(lit.mesh(glowMaterial));
  return group;
}
