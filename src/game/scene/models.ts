// 做過的家具、機器模型留著：搬家具、買東西、換餐具時，同一款直接再擺一份，不用重新組裝。
import * as THREE from 'three';
import type { ItemObject } from './room.ts';
import { SHARED } from './shape.ts';

interface Kept {
  model: ItemObject;
  geometries: THREE.BufferGeometry[];
  /** 最後一次用到是第幾次布置 */
  round: number;
}

/** 夜裡會亮的零件：模型留著的時候先記成這個，擺出來再換成現在房間的燈光 */
const LIT = new THREE.MeshBasicMaterial();

const meshesOf = (root: THREE.Object3D): THREE.Mesh[] => {
  const list: THREE.Mesh[] = [];
  root.traverse((o) => void (o instanceof THREE.Mesh && list.push(o)));
  return list;
};

/** 再擺一份：零件的形狀共用，位置各自獨立 */
function copyOf(from: THREE.Object3D, glow: THREE.Material, twins: Map<THREE.Object3D, THREE.Object3D>): THREE.Object3D {
  const to = from instanceof THREE.Mesh ? new THREE.Mesh(from.geometry, from.material === LIT ? glow : from.material) : new THREE.Group();
  to.position.copy(from.position);
  to.quaternion.copy(from.quaternion);
  to.scale.copy(from.scale);
  to.visible = from.visible;
  to.castShadow = from.castShadow;
  to.receiveShadow = from.receiveShadow;
  to.renderOrder = from.renderOrder;
  twins.set(from, to);
  for (const child of from.children) to.add(copyOf(child, glow, twins));
  return to;
}

export class ModelStore {
  private readonly kept = new Map<string, Kept>();
  private readonly geometries = new Set<unknown>();
  private round = 0;

  /** key 一樣的就是同一個樣子；make 只在第一次叫 */
  take(key: string, glow: THREE.Material, make: () => ItemObject): ItemObject {
    let kept = this.kept.get(key);
    if (!kept) {
      const model = make();
      const meshes = meshesOf(model.root);
      for (const mesh of meshes) if (mesh.material === glow) mesh.material = LIT;
      kept = { model, geometries: meshes.map((m) => m.geometry), round: this.round };
      for (const g of kept.geometries) this.geometries.add(g);
      this.kept.set(key, kept);
    }
    kept.round = this.round;
    const { root, deco, moving } = kept.model;
    const twins = new Map<THREE.Object3D, THREE.Object3D>();
    const twin = copyOf(root, glow, twins);
    return { root: twin, deco: deco && twins.get(deco)!, ...(moving && { moving: twins.get(moving)! }) };
  }

  /** 留著的模型用的形狀，拆店面時不能丟 */
  holds(geometry: THREE.BufferGeometry): boolean {
    return this.geometries.has(geometry);
  }

  /** 重新布置一次就算一輪；連續兩輪都沒用到的才丟掉，剛收起來又拿出來就不用重做 */
  tidy(): void {
    for (const [key, { round }] of this.kept) if (round < this.round - 1) this.drop(key);
    this.round++;
  }

  /** 樣子變了（展示架多了小模型），下次重做 */
  forget(match: (key: string) => boolean): void {
    for (const key of [...this.kept.keys()]) if (match(key)) this.drop(key);
  }

  private drop(key: string): void {
    const { model, geometries } = this.kept.get(key)!;
    this.kept.delete(key);
    for (const g of geometries) {
      this.geometries.delete(g);
      g.dispose();
    }
    for (const { material } of meshesOf(model.root)) {
      if (material === LIT || SHARED.has(material)) continue;
      material.map?.dispose();
      material.dispose();
    }
  }
}
