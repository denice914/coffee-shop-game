// 天慢慢黑：0 是白天、1 是全黑。燈和窗戶不是一起亮，每一盞在不同的時候亮起來，全部在顯示卡上算，不會多畫東西。
import * as THREE from 'three';

type Shader = Parameters<THREE.Material['onBeforeCompile']>[0];

/** 現在多黑 */
export const DARK = { value: 0 };

const { min, max, sin, floor } = Math;
export const ease = (from: number, to: number, x: number): number => {
  const t = max(0, min(1, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** 做一張白天的照片：先當作天亮，拍完再改回來 */
export function inDaylight(run: () => void): void {
  const now = DARK.value;
  DARK.value = 0;
  run();
  DARK.value = now;
}

const swap = (source: string, at: string, text: string): string => {
  if (!source.includes(at)) throw new Error(`著色器裡找不到 ${at}`);
  return source.replace(at, () => text);
};

/** 會隨著天黑亮起來的材質：發亮強度寫晚上的，day 是白天剩幾成。own 是每一片自己記著什麼時候亮，不然照位置錯開 */
export function dusky<T extends THREE.Material>(material: T, day: number, own = false): T {
  const { onBeforeCompile, customProgramCacheKey } = material;
  const key = customProgramCacheKey.call(material);
  material.onBeforeCompile = (shader: Shader) => {
    onBeforeCompile.call(material, shader);
    shader.uniforms.uDark = DARK;
    shader.uniforms.uDay = { value: day };
    shader.vertexShader = swap(shader.vertexShader, 'void main() {', `varying float vLit;\n${own ? 'attribute float lit;\n' : ''}void main() {`);
    shader.vertexShader = swap(
      shader.vertexShader,
      '#include <begin_vertex>',
      `#include <begin_vertex>
      ${own ? 'vLit = lit;' : 'vec4 lampAt = modelMatrix * vec4(position, 1.0);\nvLit = 0.12 + 0.36 * (0.5 + 0.5 * sin(lampAt.x * 0.83 + lampAt.z * 1.37));'}`,
    );
    shader.fragmentShader = swap(shader.fragmentShader, 'void main() {', 'uniform float uDark;\nuniform float uDay;\nvarying float vLit;\nvoid main() {');
    shader.fragmentShader = swap(shader.fragmentShader, '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= mix(uDay, 1.0, smoothstep(vLit, vLit + 0.05, uDark));');
  };
  material.customProgramCacheKey = () => `${key}|dusk${own ? '1' : '0'}`;
  return material;
}

/** 每扇窗什麼時候亮：同一扇窗的兩片玻璃一起，少數幾扇整晚不亮 */
export function lightTimes(parts: readonly THREE.BufferGeometry[], geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const times = new Float32Array(geometry.attributes.position!.count);
  let [at, seed, when] = [0, 0, 0];
  let last = [Infinity, 0, 0];
  for (const part of parts) {
    const { array, count } = part.attributes.position!;
    const here = [array[0]!, array[1]!, array[2]!];
    if (Math.hypot(here[0]! - last[0]!, here[1]! - last[1]!, here[2]! - last[2]!) > 0.6) {
      seed++;
      const roll = sin(seed * 91.7) * 43758.5453;
      const chance = roll - floor(roll);
      when = chance > 0.88 ? 2 : 0.16 + (chance / 0.88) * 0.72;
    }
    last = here;
    times.fill(when, at, at + count);
    at += count;
  }
  geometry.setAttribute('lit', new THREE.BufferAttribute(times, 1));
  return geometry;
}
