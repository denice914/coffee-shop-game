// 家具上會自己動的小零件：時鐘的指針、魚缸裡的魚、噴泉、唱片、燭火、會搖的葉子……
// 每個零件記一種動法，寫進頂點裡，由顯示卡自己算；不用多畫一次，手機也不會變慢。
import * as THREE from 'three';
import type { Category } from '../furniture.ts';
import type { Shape, Vec } from './shape.ts';

/** 動法的編號，要和下面的著色器對得上；沒寫的頂點，顯示卡會當成 1 */
const ACTS = { still: 1, spin: 2, swing: 3, sway: 4, hang: 5, flame: 6, swim: 7, stream: 8, ripple: 9, bob: 10 } as const;
export interface Stir {
  act: keyof typeof ACTS;
  /** 繞著哪裡動 */
  at: Vec;
  /** 轉的軸或移動的方向；長度就是動多大 */
  axis: Vec;
  rate: number;
}

/** 一直轉；從正面看順時針 */
export const spin = (at: Vec, rate: number, axis: Vec = [0, 0, -1]): Stir => ({ act: 'spin', at, axis, rate });
/** 平放的東西一直轉 */
export const turntable = (at: Vec, rate: number): Stir => spin(at, rate, [0, -1, 0]);
/** 來回擺 */
export const swing = (at: Vec, amount: number, rate: number, [x, y, z]: Vec = [0, 0, 1]): Stir => ({ act: 'swing', at, axis: [x * amount, y * amount, z * amount], rate });
/** 時鐘的長針和短針（長針半分鐘一圈，看得出來在走） */
export const longHand = (at: Vec, axis?: Vec): Stir => spin(at, 0.21, axis);
export const shortHand = (at: Vec, axis?: Vec): Stir => spin(at, 0.0175, axis);
/** 繞著小圈圈游，頭會跟著轉；模型要面向 +x */
export const swim = (at: Vec, axis: Vec, rate: number): Stir => ({ act: 'swim', at, axis, rate });
/** 沿著一個方向不停流過去，像水滴和泡泡 */
export const stream = (at: Vec, axis: Vec, rate: number): Stir => ({ act: 'stream', at, axis, rate });
/** 一圈圈的水波；size 是水面的半徑 */
export const ripple = (at: Vec, size: number): Stir => ({ act: 'ripple', at, axis: [size, 0, 0], rate: 1 });
export const bob = (at: Vec, axis: Vec, rate: number): Stir => ({ act: 'bob', at, axis, rate });
/** at 是火焰的底部 */
export const flame = (at: Vec): Stir => ({ act: 'flame', at, axis: [0, 1, 0], rate: 1 });

/** 整組零件搬到別的地方時，轉軸要跟著搬 */
export function moveStir({ at, axis, ...rest }: Stir, m: THREE.Matrix4): Stir {
  const length = Math.hypot(...axis);
  const to = new THREE.Vector3(...axis).transformDirection(m);
  return { ...rest, at: new THREE.Vector3(...at).applyMatrix4(m).toArray(), axis: [to.x * length, to.y * length, to.z * length] };
}

/** 把每個零件的動法寫進合併好的模型 */
export function addStirs(geometry: THREE.BufferGeometry, parts: readonly THREE.BufferGeometry[]): void {
  if (!parts.some(({ userData }) => userData.stir)) return;
  const total = geometry.attributes.position!.count;
  const [at, by] = [new Float32Array(total * 4), new Float32Array(total * 4)];
  let i = 0;
  for (const { userData, attributes } of parts) {
    const stir = userData.stir as Stir | undefined;
    const [where, how] = stir ? [[...stir.at, ACTS[stir.act]], [...stir.axis, stir.rate]] : [[0, 0, 0, ACTS.still], [0, 1, 0, 0]];
    for (const end = i + attributes.position!.count; i < end; i++) {
      at.set(where, i * 4);
      by.set(how, i * 4);
    }
  }
  geometry.setAttribute('stirAt', new THREE.Float32BufferAttribute(at, 4));
  geometry.setAttribute('stirBy', new THREE.Float32BufferAttribute(by, 4));
}

// ---------- 不用一件一件標的 ----------

const names = (list: string): ReadonlySet<string> => new Set(list.split(' '));
/** 硬邦邦的盆栽，不會搖 */
const STIFF = /水晶|冰晶|原子|玻璃|溫室|積木|南瓜|果嶺|培養艙|六角|像素|霓虹|倒木|苔球|仙人掌|風車|石|魔法玫瑰/;
/** 掛著的，風一吹下面會晃 */
const HANGING = names('pennantWall noteGarland leafBanner leiWall lilyBanner batGarland norenWall mittenWall beeGarland lemonGarland badgeBanner pandaScroll scroll dreamBunting camelTapestry knotCharm satellite vineGarland macrame pitcherPlant hangingBasket beeLamp starLantern hangBat punchBag');
/** 飄著的、有彈性的，上面輕輕晃 */
const FLOATING = names('balloons balloon balloonPlant plane skyIsland flyingCarpet broom pegasusBalloon genieLamp jackBox scarecrow balloonBasket kiteWall planeWall');
/** 會搖的木馬、不倒翁：整個前後搖 */
const ROCKING = names('deer ladybug penguin rockingHorse rockingChair daruma moonCradle beeRider sealBounce bobberRock unicornRocker windupDuck lionDance');
const FIRES = /燭|火把|聖火|營火/;
/** 發亮的零件各自怎麼動；at 是零件的中心 */
const LIGHTS: Record<string, (at: Vec, i: number) => Stir> = {
  fireflyLamp: (at, i) => swim(at, [0.05, 0.05, 0.05], 0.7 + (i % 3) * 0.2),
  fireflyJar: (at, i) => swim(at, [0.05, 0.05, 0.05], 0.7 + (i % 3) * 0.2),
  snowGlobe: (at) => stream(at, [0.02, -0.09, 0], 0.16),
  aquarium: (at) => stream(at, [0.02, 0.24, 0], 0.4),
  lavaLamp: (at, i) => bob(at, [0, 0.1, 0], 0.5 + i * 0.13),
  spaceLava: (at, i) => bob(at, [0, 0.05, 0], 0.6 + i * 0.13),
  bubbleLamp: (at, i) => bob(at, [0.01, 0.025, 0], 0.9 + i * 0.1),
  dreamWhale: (at) => stream(at, [0, 0.16, 0], 0.35),
  volcanoLamp: (at, i) => (i === 1 || i === 2 ? stream(at, [0.02, 0.2, 0], 0.5) : bob(at, [0, 0, 0], 1)),
};

const boxOf = (part: THREE.BufferGeometry): readonly [Vec, Vec] => {
  part.computeBoundingBox();
  const { min, max } = part.boundingBox!;
  return [min.toArray(), max.toArray()];
};
const flameOf = ([[x0, y0, z0], [x1, , z1]]: readonly [Vec, Vec]): Stir => flame([(x0 + x1) / 2, y0, (z0 + z1) / 2]);

/** 照名字和種類讓整件家具動起來；自己標過的零件不改 */
export function stirUp(kind: string, { name, sale }: { name: string; sale?: { category: Category } | undefined }, solid: Shape, glow: Shape): void {
  const all = [...solid.pieces, ...glow.pieces];
  const set = (parts: readonly THREE.BufferGeometry[], stir: Stir): void => {
    for (const { userData } of parts) userData.stir ??= stir;
  };
  const lights = LIGHTS[kind];
  if (lights) glow.pieces.forEach((part, i) => {
    const [a, b] = boxOf(part);
    set([part], lights([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], i));
  });
  if (FIRES.test(name)) for (const part of glow.pieces) {
    const box = boxOf(part);
    if (box[1][1] - box[0][1] > (box[1][0] - box[0][0]) * 1.25) set([part], flameOf(box));
  }
  if (all.length === 0) return;
  const boxes = all.map(boxOf);
  const low = Math.min(...boxes.map(([a]) => a[1]));
  const top = Math.max(...boxes.map(([, b]) => b[1]));
  const tall = top - low;
  const plant = sale?.category === 'plant' || kind === 'plant' || kind === 'planter';
  if (HANGING.has(kind)) set(all, { act: 'hang', at: [0, top, 0], axis: [0.07, 0, 0.024], rate: 1.5 });
  else if (ROCKING.has(kind)) {
    const wide = (axis: 0 | 2) => Math.max(...boxes.map(([, b]) => b[axis])) - Math.min(...boxes.map(([a]) => a[axis]));
    set(all, swing([0, low, 0], 0.045, 1.9, wide(0) >= wide(2) ? [0, 0, 1] : [1, 0, 0]));
  } else if (FLOATING.has(kind) || (plant && !STIFF.test(name))) {
    // 盆子和樹幹底下不動，越上面晃得越多
    const base = low + tall * (plant ? 0.32 : 0.12);
    const most = Math.min(0.1, tall * (plant ? 0.065 : 0.08)) / (top - base) ** 2;
    set(all, { act: 'sway', at: [0, base, 0], axis: [most * 0.85, 0, most * 0.5], rate: plant ? 1.25 : 0.95 });
  }
}

// ---------- 著色器 ----------

const TIME = { value: 0 };
/** 併成一塊畫的東西，每一件的位置和動法（batch.ts）：一行七格，前四格是位置，中間兩格是動法，最後一格是被人碰到的樣子。單獨畫的 row 是 0，不查表 */
export const ROWS: { value: THREE.DataTexture } = { value: new THREE.DataTexture(new Float32Array(28), 7, 1, THREE.RGBAFormat, THREE.FloatType) };
/** 被人碰到的家具：feel 是（沙發凹下去多少、對面的椅子凹多少、對面的椅子拉開多少、葉子晃多大）。
    座位和椅子在模型裡的位置每一種都一樣（seats.ts）；椅子拉開是負的代表整張餐椅，不是圓凳。
    自己坐的餐椅也會拉開：第一個數字的整數部分是拉開幾公釐 */
export const FELT = `vec3 felt(vec3 p, vec4 feel) {
      if (feel == vec4(0.0)) return p;
      vec3 q = p;
      float soft = smoothstep(0.27, 0.42, p.y) * (1.0 - smoothstep(0.54, 0.62, p.y));
      float drawn = floor(feel.x) * 0.001;
      if (drawn > 0.0 && p.x < -0.53 && p.y > 0.05) q.x -= drawn;
      q.y -= fract(feel.x) * soft * (1.0 - smoothstep(0.35, 1.0, length((p.xz - vec2(-0.97, 0.0)) / vec2(0.42, 0.4))));
      q.y -= feel.y * soft * (1.0 - smoothstep(0.35, 1.0, length((p.xz - vec2(0.73, 0.14)) / vec2(0.3, 0.3))));
      if (feel.z != 0.0 && p.y > 0.05) {
        bool chair = feel.z < 0.0 ? p.x > 0.365 && (p.y < 0.56 || p.x > 0.55) : p.x > 0.472 && p.y < 0.56;
        if (chair) q.x += abs(feel.z);
      }
      return q;
    }`;
/** 每一格畫面更新一次 */
export const stirTime = (time: number): void => void (TIME.value = time);

const VERTEX = `attribute vec4 stirAt, stirBy;
    attribute float row;
    uniform highp sampler2D uRows;
    uniform float uTime;
    varying vec3 vRipple;
    mat4 home;
    vec4 pivot, turn, feel;
    ${FELT}
    vec3 turnBy(vec3 v, vec3 axis, float a) {
      float c = cos(a), s = sin(a);
      return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
    }
    // 同一種家具擺兩個，動作要錯開
    float stirPhase() { return fract(dot(pivot.xyz, vec3(7.13, 3.71, 5.39)) + dot((modelMatrix * home[3]).xz, vec2(0.37, 0.61))) * 6.2832; }
    vec3 stirTurn(vec3 v) {
      float act = pivot.w, t = uTime * turn.w;
      vec3 axis = act < 3.5 ? normalize(turn.xyz) : vec3(0.0, 1.0, 0.0);
      float angle = 0.0;
      if (act < 2.5) angle = t;
      else if (act < 3.5) angle = sin(t + stirPhase()) * length(turn.xyz);
      else if (act > 6.5 && act < 7.5) angle = atan(sin(t + stirPhase()) * turn.z, cos(t + stirPhase()) * turn.x);
      return turnBy(v, axis, angle);
    }
    vec3 stirred(vec3 p) {
      float act = pivot.w, t = uTime * turn.w;
      if (act < 1.5) return p;
      vec3 at = pivot.xyz, by = turn.xyz, v = p - at;
      float phase = stirPhase();
      if (act < 3.5) return at + stirTurn(v);
      if (act < 4.5) {
        float k = max(0.0, v.y);
        // 有人擦過去：葉子跟著晃好幾下
        float brush = feel.w * sin(uTime * 13.0 + p.x * 4.0 + p.y * 2.0);
        return p + by * k * k * (sin(t + phase + v.y * 0.8) + 0.35 * sin(t * 2.3 + phase * 1.7 + p.x * 3.0) + brush);
      }
      if (act < 5.5) {
        float k = max(0.0, -v.y);
        return p + by * k * (1.0 + k) * (sin(t + phase + k * 1.5 + p.x * 2.0) + 0.3 * sin(t * 2.1 + phase));
      }
      if (act < 6.5) {
        float beat = sin(uTime * 11.0 + phase) * 0.5 + sin(uTime * 17.3 + phase * 2.1) * 0.3 + sin(uTime * 29.0 + phase * 3.0) * 0.2;
        v *= vec3(1.0 - 0.14 * beat, 1.0 + 0.26 * beat, 1.0 - 0.14 * beat);
        v.x += max(0.0, v.y) * 0.3 * sin(uTime * 6.1 + phase);
        return at + v;
      }
      if (act < 7.5) {
        float a = t + phase;
        v.z += sin(uTime * 9.0 + phase) * min(0.0, v.x) * 0.4;
        return at + stirTurn(v) + vec3(sin(a) * by.x, sin(a * 2.3) * by.y, cos(a) * by.z);
      }
      if (act < 8.5) {
        float f = fract(t + phase * 0.16);
        return at + v * smoothstep(0.0, 0.15, f) * (1.0 - smoothstep(0.75, 1.0, f)) + by * f;
      }
      if (act < 9.5) return p;
      return p + by * sin(t + phase);
    }
    void main() {
      int line = int(row + 0.5);
      if (line == 0) {
        home = mat4(1.0);
        feel = vec4(0.0);
        pivot = stirAt;
        turn = stirBy;
      } else {
        home = mat4(texelFetch(uRows, ivec2(0, line), 0), texelFetch(uRows, ivec2(1, line), 0), texelFetch(uRows, ivec2(2, line), 0), texelFetch(uRows, ivec2(3, line), 0));
        pivot = texelFetch(uRows, ivec2(4, line), 0);
        turn = texelFetch(uRows, ivec2(5, line), 0);
        feel = texelFetch(uRows, ivec2(6, line), 0);
      }
      vRipple = pivot.w > 8.5 && pivot.w < 9.5 ? vec3(position.xz - pivot.xz, turn.x) : vec3(0.0);`;

type Shader = Parameters<THREE.Material['onBeforeCompile']>[0];
const swap = (source: string, at: string, text: string): string => {
  if (!source.includes(at)) throw new Error(`著色器裡找不到 ${at}`);
  return source.replace(at, () => text);
};
/** 讓一種材質看得懂零件的動法 */
export function stirShader(shader: Shader): void {
  shader.uniforms.uTime = TIME;
  shader.uniforms.uRows = ROWS;
  shader.vertexShader = swap(shader.vertexShader, 'void main() {', VERTEX);
  shader.vertexShader = swap(shader.vertexShader, '#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif (pivot.w > 1.5) objectNormal = stirTurn(objectNormal);\nobjectNormal = mat3(home) * objectNormal;');
  shader.vertexShader = swap(shader.vertexShader, '#include <begin_vertex>', '#include <begin_vertex>\ntransformed = (home * vec4(stirred(felt(transformed, feel)), 1.0)).xyz;');
  shader.fragmentShader = swap(shader.fragmentShader, 'void main() {', 'uniform float uTime;\nvarying vec3 vRipple;\nvoid main() {');
  shader.fragmentShader = swap(shader.fragmentShader, '#include <opaque_fragment>', `
      if (vRipple.z > 0.0) {
        // 兩個地方盪開的水波疊在一起，波峰閃一點白光
        float r1 = length(vRipple.xy) / vRipple.z, r2 = length(vRipple.xy / vRipple.z - vec2(0.45, 0.3));
        float wave = sin(r1 * 15.0 - uTime * 3.4) * 0.6 + sin(r2 * 19.0 - uTime * 2.6) * 0.4;
        outgoingLight *= 1.0 + wave * 0.13;
        outgoingLight += vec3(0.8, 0.95, 1.0) * smoothstep(0.62, 0.95, wave) * 0.3;
      }
      #include <opaque_fragment>`);
}
/** 沒有別的效果、只要會動的材質（發亮的燈和火） */
export function stirring<T extends THREE.Material>(material: T): T {
  material.onBeforeCompile = stirShader;
  material.customProgramCacheKey = () => 'stirring';
  return material;
}
