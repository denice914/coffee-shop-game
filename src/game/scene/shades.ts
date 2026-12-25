// 店裡和街上每個人投在地上的影子：大家用同一個簡單的替身，一次畫完，不用一個人畫一次。
import * as THREE from 'three';
import { Shape } from './shape.ts';

/** 影子用簡單的替身來投，比用完整模型省很多 */
export const shadeGeometry = new Shape()
  .ball(0.3, 0.3, 0.27, '#000000', { at: [0, 1.2, 0] }, 10)
  .tube(0.13, 0.27, 0.6, '#000000', { at: [0, 0.4, 0] }, 10)
  .tube(0.11, 0.1, 0.42, '#000000', { at: [0, 0, 0] }, 8)
  .geometry();
export const shadeMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

const MOST = 64;
/** 現在站在某個場景裡的人；拿掉的時候自己登記離開 */
const standing = new Set<THREE.Object3D>();

/** 人物收掉了 */
export const dropShade = (body: THREE.Object3D): void => void standing.delete(body);

/** body 是人物的身體（影子跟著它的位置）；person 放進場景才算數 */
export function castShade(person: THREE.Object3D, body: THREE.Object3D): void {
  person.addEventListener('added', () => void standing.add(body));
  person.addEventListener('removed', () => void standing.delete(body));
}

export class Shades {
  readonly mesh = new THREE.InstancedMesh(shadeGeometry, shadeMaterial, MOST);

  constructor(private readonly scene: THREE.Object3D) {
    this.mesh.castShadow = true;
    // 自己一份影子畫法；跟別的東西共用的話每次都要換來換去
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial();
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
  }

  /** 大家的位置都算好之後、畫之前叫一次 */
  update(): void {
    const { mesh, scene } = this;
    let n = 0;
    for (const body of standing) {
      let shown = true;
      let top = body;
      while (top.parent) {
        shown &&= top.visible;
        top = top.parent;
      }
      // 站的那一組可能暫時不在場上（演故事、作夢的時候）
      if (top === scene && shown && n < MOST) mesh.setMatrixAt(n++, body.matrixWorld);
    }
    mesh.count = n;
    mesh.visible = n > 0;
    mesh.instanceMatrix.needsUpdate = true;
  }
}
