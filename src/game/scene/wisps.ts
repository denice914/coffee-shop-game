// 熱飲和剛出爐的點心冒出來的白煙：每一份兩縷，全部一次畫完，飄的樣子由顯示卡自己算。
import * as THREE from 'three';
import { moving } from './still.ts';

const MOST = 48;
const STEPS = 7;
const TALL = 0.44;

/** 一縷一縷的細帶子：x 是左右（-1 到 1）、y 是多高（0 到 1）、z 是第幾縷 */
function ribbons(): THREE.BufferGeometry {
  const at: number[] = [];
  const index: number[] = [];
  for (const strand of [0, 1]) for (let i = 0; i <= STEPS; i++) {
    const row = at.length / 3;
    for (const x of [-1, 0, 1]) at.push(x, i / STEPS, strand);
    if (i < STEPS) for (const k of [0, 1]) index.push(row + k, row + k + 1, row + k + 4, row + k, row + k + 4, row + k + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(at), 3));
  g.setIndex(new THREE.BufferAttribute(Uint16Array.from(index), 1));
  return g;
}

/** 會冒煙的東西；steam 是現在多濃（0 到 1） */
export interface Steaming {
  readonly steam: number;
  readonly mouth: readonly [number, number, number];
}

export class Wisps {
  readonly mesh: THREE.InstancedMesh;
  private readonly clock = { value: 0 };
  private readonly live = new Map<Steaming, { now: number; want: number; at: readonly [number, number, number]; seed: number }>();

  constructor() {
    const material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uClock = this.clock;
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'uniform float uClock;\nvarying vec3 vWisp;\nvoid main() {')
        .replace(
          '#include <project_vertex>',
          `float seed = instanceMatrix[0][1];
          float up = position.y;
          float side = position.z * 2.0 - 1.0;
          float bend = sin(up * 5.2 - uClock * 2.1 + seed + side * 1.3) * 0.036 * up + sin(up * 2.3 - uClock * 0.9 + seed * 1.7) * 0.03 * up;
          float wide = mix(0.024, 0.066, up);
          vec4 mvPosition = viewMatrix * vec4(instanceMatrix[3].xyz + vec3(0.0, up * ${TALL.toFixed(2)}, 0.0), 1.0);
          mvPosition.x += side * 0.034 + bend + position.x * wide;
          vWisp = vec3(position.x, up, instanceMatrix[0][0] * (0.72 + 0.28 * sin(uClock * 1.3 + seed * 2.0 + side * 1.6)));
          gl_Position = projectionMatrix * mvPosition;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'varying vec3 vWisp;\nvoid main() {')
        .replace('#include <opaque_fragment>', 'float edge = 1.0 - vWisp.x * vWisp.x;\n diffuseColor.a = vWisp.z * edge * edge * smoothstep(0.0, 0.22, vWisp.y) * (1.0 - smoothstep(0.45, 1.0, vWisp.y)) * 0.95;\n#include <opaque_fragment>');
    };
    material.customProgramCacheKey = () => 'wisps';
    this.mesh = moving(new THREE.InstancedMesh(ribbons(), material, MOST));
    this.mesh.count = 0;
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
  }

  /** 這一格它還在冒煙 */
  add(from: Steaming): void {
    const want = from.steam;
    if (want <= 0) return;
    const old = this.live.get(from);
    if (old) [old.want, old.at] = [want, from.mouth];
    else if (this.live.size < MOST) this.live.set(from, { now: 0, want, at: from.mouth, seed: Math.random() * 6 });
  }

  /** 沒再叫 add 的就慢慢散掉 */
  update(time: number, dt: number): void {
    this.clock.value = time;
    const to = this.mesh.instanceMatrix.array as Float32Array;
    let n = 0;
    for (const [key, wisp] of this.live) {
      wisp.now += Math.sign(wisp.want - wisp.now) * Math.min(Math.abs(wisp.want - wisp.now), dt * 1.6);
      if (wisp.want === 0 && wisp.now < 0.01) {
        this.live.delete(key);
        continue;
      }
      wisp.want = 0;
      const i = n++ * 16;
      to[i] = wisp.now;
      to[i + 1] = wisp.seed;
      to.set(wisp.at, i + 12);
    }
    this.mesh.count = n;
    this.mesh.visible = n > 0;
    if (n > 0) this.mesh.instanceMatrix.needsUpdate = true;
  }

  clear(): void {
    this.live.clear();
  }
}
