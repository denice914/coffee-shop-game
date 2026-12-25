// 位置定下來就不再變的東西不用每一格重算；自己會動的（車子、船、小鳥）要先說一聲。
import type * as THREE from 'three';

const MOVERS = new WeakSet<THREE.Object3D>();

/** 這個東西（和裡面的零件）會自己動 */
export function moving<T extends THREE.Object3D>(object: T): T {
  MOVERS.add(object);
  return object;
}

/** 整組固定不動，會自己動的除外 */
export function keepStill(root: THREE.Object3D): void {
  if (MOVERS.has(root)) return;
  root.updateMatrix();
  root.matrixAutoUpdate = false;
  for (const child of root.children) keepStill(child);
}
