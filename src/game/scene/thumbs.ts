// 家具商店的商品圖：用同一個 3D 模型拍一張，拍過就留著。
import * as THREE from 'three';
import { KINDS, type ItemKind } from '../furniture.ts';
import type { Theme } from './place.ts';
import { itemObject } from './room.ts';
import { solid } from './shape.ts';

const SIZE = 220;
const photos = new Map<ItemKind, string>();
let studio: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; glow: THREE.Material } | null = null;

function openStudio() {
  const renderer = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: true, alpha: true });
  renderer.setSize(SIZE, SIZE, false);
  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight('#fff1d8', 2.6);
  sun.position.set(3, 6, 4);
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#ffc9b0', 1.9));
  const glow = new THREE.MeshStandardMaterial({ color: '#fff0b8', emissive: '#ffc45c', emissiveIntensity: 0.6 });
  return { renderer, scene, camera: new THREE.PerspectiveCamera(20, 1, 0.5, 60), glow };
}

/** 回傳可以放進 <img> 的圖；theme 只影響店裡原本就有的家具。 */
export function photoOf(kind: ItemKind, theme: Theme): string {
  const done = photos.get(kind);
  if (done) return done;
  studio ??= openStudio();
  const { renderer, scene, camera, glow } = studio;
  const { box, height, flat } = KINDS[kind];
  const object = itemObject({ kind }, 0, theme, glow);
  const [cx, cz] = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  // 鏡頭角度和店裡差不多；地毯從比較高的地方拍才看得到圖案。
  const pitch = flat ? 0.95 : 0.42;
  const radius = Math.hypot(box[2] - box[0], box[3] - box[1], height) / 2;
  const distance = (radius / Math.sin((10 * Math.PI) / 180)) * 1.02;
  camera.position.set(cx + Math.sin(0.45) * Math.cos(pitch) * distance, height / 2 + Math.sin(pitch) * distance, cz + Math.cos(0.45) * Math.cos(pitch) * distance);
  camera.lookAt(new THREE.Vector3(cx, height / 2, cz));
  scene.add(object);
  renderer.render(scene, camera);
  const photo = renderer.domElement.toDataURL();
  scene.remove(object);
  object.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    part.geometry.dispose();
    if (part.material !== solid && part.material !== glow) part.material.dispose();
  });
  photos.set(kind, photo);
  return photo;
}
