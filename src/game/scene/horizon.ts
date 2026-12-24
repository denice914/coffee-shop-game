// 坐下來看店時才出現的遠景：滿天星星、月亮，和一圈有燈光的小山丘。平常從上面往下看，看不到這些。
import * as THREE from 'three';
import { dotTexture } from './fx.ts';
import { crescent } from './parts.ts';
import { Shape } from './shape.ts';

const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

export class Horizon {
  readonly root = new THREE.Group();
  private readonly stars: THREE.Points[] = [];

  /** sea：海邊的店，前面是海，只留幾座小島 */
  constructor(sea: boolean) {
    const land = new Shape();
    const light = new Shape();
    const count = sea ? 7 : 26;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + noise(i) * 0.12;
      const far = 40 + noise(i + 40) * 9;
      const [x, z] = [Math.sin(a) * far, Math.cos(a) * far];
      const wide = 6 + noise(i + 80) * 5;
      const tall = (sea ? 1.6 : 3) + noise(i + 120) * (sea ? 1.4 : 3.6);
      land.ball(wide, tall, wide * 0.7, ['#3a3f86', '#44489a', '#353a7a'][i % 3]!, { at: [x, -0.6, z], rot: [0, a, 0] }, 14);
      // 山坡上的小房子和樹
      for (let k = 0; k < 3; k++) {
        const side = (noise(i * 7 + k) - 0.5) * wide * 1.1;
        const [hx, hz] = [x - Math.sin(a) * wide * 0.5 + Math.cos(a) * side, z - Math.cos(a) * wide * 0.5 - Math.sin(a) * side];
        const y = tall * (0.32 + noise(i * 5 + k) * 0.2);
        if (k < 2) {
          land.box(1.1, 1, 1, '#5a5fb0', { at: [hx, y, hz], rot: [0, a, 0] }, 0.05).tube(0.02, 0.95, 0.8, '#7a5fa8', { at: [hx, y + 1, hz], rot: [0, a + Math.PI / 4, 0] }, 4);
          light.box(0.34, 0.36, 1.08, '#ffd98a', { at: [hx, y + 0.35, hz], rot: [0, a, 0] }, 0.02);
        } else land.tube(0.02, 0.6, 1.7, '#2f4a78', { at: [hx, y, hz] }, 7).tube(0.02, 0.48, 1.3, '#38568a', { at: [hx, y + 0.7, hz] }, 7);
      }
    }
    light.put(crescent(4.4, 0.4, '#ffe9a8'), { at: [-19, 19, 37], rot: [0, Math.PI * 0.86, 0.25] });
    const hills = new THREE.Mesh(land.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#20245a', emissiveIntensity: 0.5 }));
    const lights = new THREE.Mesh(light.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true }));
    this.root.add(hills, lights);
    for (const [n, size, color] of [[420, 0.42, '#ffffff'], [150, 0.8, '#fff1c0'], [60, 1.15, '#bfe0ff']] as const) {
      const data = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const a = noise(i + n) * Math.PI * 2;
        const up = 0.09 + noise(i * 3 + n) * 1.15;
        data.set([Math.sin(a) * Math.cos(up) * 56, Math.sin(up) * 56, Math.cos(a) * Math.cos(up) * 56], i * 3);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(data, 3));
      const points = new THREE.Points(geometry, new THREE.PointsMaterial({ size, color, map: dotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      points.frustumCulled = false;
      this.stars.push(points);
      this.root.add(points);
    }
  }

  /** 星星慢慢一閃一閃 */
  update(time: number): void {
    this.stars.forEach((s, i) => ((s.material as THREE.PointsMaterial).opacity = 0.75 + Math.sin(time * (0.7 + i * 0.5) + i * 2) * 0.22));
  }
}
