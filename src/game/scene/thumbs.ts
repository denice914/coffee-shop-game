// 家具和貨架商品的圖：用同一個 3D 模型拍一張，拍過就留著。
import * as THREE from 'three';
import { KINDS, SHOP_SCALE, type ItemKind } from '../furniture.ts';
import type { GoodsId } from '../goods.ts';
import { goodsShape } from './goods.ts';
import type { PetId } from '../pets.ts';
import { Pet } from './pets.ts';
import type { AccessoryId, Look } from '../outfits.ts';
import { accessoryShape } from './accessories.ts';
import { Person } from './people.ts';
import type { Theme } from './place.ts';
import type { DecorId } from '../decors.ts';
import { layoutOf, newShop } from '../shop.ts';
import { buildRoom, itemObject } from './room.ts';
import { solid, type Vec } from './shape.ts';
import { BRAND_COLORS, type Brand, type CupId } from '../brand.ts';
import { brandSign } from './brand.ts';
import { cupPreview } from './food.ts';
import type { GuestPetId } from '../pets.ts';

const SIZE = 220;
const photos = new Map<string, string>();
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

/** 把模型放進攝影棚拍一張；angle 越大，鏡頭越高。 */
function shoot(object: THREE.Object3D, [cx, cy, cz]: Vec, radius: number, angle: number, [w, h] = [SIZE, SIZE]): string {
  const { renderer, scene, camera, glow } = (studio ??= openStudio());
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const distance = (radius / Math.sin((10 * Math.PI) / 180)) * 1.02;
  camera.position.set(cx + Math.sin(0.45) * Math.cos(angle) * distance, cy + Math.sin(angle) * distance, cz + Math.cos(0.45) * Math.cos(angle) * distance);
  camera.lookAt(new THREE.Vector3(cx, cy, cz));
  scene.add(object);
  renderer.render(scene, camera);
  const photo = renderer.domElement.toDataURL();
  scene.remove(object);
  if (object instanceof Person) {
    object.dispose();
    return photo;
  }
  object.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    part.geometry.dispose();
    if (part.material === solid || part.material === glow) return;
    part.material.map?.dispose();
    part.material.dispose();
  });
  return photo;
}

export function photoOfGoods(id: GoodsId): string {
  let photo = photos.get(id);
  if (!photo) photos.set(id, (photo = shoot(goodsShape(id).mesh(), [0, 0.13, 0], 0.17, 0.35)));
  return photo;
}

/** 一款裝潢的樣子：從店裡的角度拍最小的店，不含家具。 */
export function photoOfDecor(id: DecorId): string {
  let photo = photos.get(`decor-${id}`);
  if (photo) return photo;
  const { root, views } = buildRoom(layoutOf({ ...newShop(), decor: id }), id, () => (ctx, w, h) => {
    ctx.fillStyle = '#a8e0ff';
    ctx.fillRect(0, 0, w, h);
  });
  views.night.visible = false;
  photos.set(`decor-${id}`, (photo = shoot(root, [6.6, 0.9, 2.6], 4.3, 0.5, [480, 240])));
  return photo;
}

export function photoOfPet(id: PetId | GuestPetId): string {
  let photo = photos.get(id);
  if (!photo) photos.set(id, (photo = shoot(new Pet(id), [0, 0.45, 0], 0.55, 0.25)));
  return photo;
}

/** 招牌的樣子：寫上店名、用品牌色 */
export function photoOfSign(brand: Brand): string {
  const key = `sign-${brand.sign}-${brand.color}-${brand.name}`;
  let photo = photos.get(key);
  if (!photo) {
    const { group } = brandSign(brand);
    group.rotation.y = 0.45;
    photos.set(key, (photo = shoot(group, [0, 0.55, 0], 1.1, 0.12, [360, 220])));
  }
  return photo;
}

export function photoOfCup(cup: CupId, color: number): string {
  const key = `cup-${cup}-${color}`;
  let photo = photos.get(key);
  if (!photo) photos.set(key, (photo = shoot(cupPreview(cup, BRAND_COLORS[color]!).mesh(), [0, 0.12, 0], 0.2, 0.2)));
  return photo;
}

/** 臉和髮型拍大頭照，衣服拍全身；人物要等組好才能拍。 */
export async function photoOfLook(look: Look, part: 'face' | 'hair' | 'body'): Promise<string> {
  const key = `${part}-${look[part]}`;
  let photo = photos.get(key);
  if (photo) return photo;
  const person = new Person(look);
  await person.ready;
  person.animate(0.5, { mood: 'smile', act: part === 'body' ? 'wave' : undefined });
  photo = part === 'body' ? shoot(person, [0, look.hat ? 0.93 : 0.82, 0], look.hat ? 1.1 : 0.98, 0.12) : shoot(person, [0, 1.24, 0], part === 'face' ? 0.4 : 0.56, 0.08);
  photos.set(key, photo);
  return photo;
}

const ACCESSORY_VIEWS = { hat: [0, 0.02, 0, 0.42], glasses: [0, 0, -0.06, 0.24], back: [0, 0.04, 0, 0.42] } as const;

export function photoOfAccessory(id: AccessoryId, slot: keyof typeof ACCESSORY_VIEWS): string {
  let photo = photos.get(id);
  if (photo) return photo;
  const [x, y, z, radius] = id === 'balloons' ? ([0, 0.56, -0.12, 0.62] as const) : id === 'foxTail' ? ([0.17, -0.18, -0.1, 0.36] as const) : ACCESSORY_VIEWS[slot];
  const mesh = accessoryShape(id).mesh();
  // 背包這類的正面朝後，轉過來拍。
  if (id === 'backpack' || id === 'turtleShell' || id === 'rocketPack') mesh.rotation.set(0, Math.PI, 0);
  photos.set(id, (photo = shoot(mesh, [x, y, z], radius, 0.2)));
  return photo;
}

/** 回傳可以放進 <img> 的圖；theme 只影響店裡原本就有的家具。 */
export function photoOf(kind: ItemKind, theme: Theme): string {
  let photo = photos.get(kind);
  if (photo) return photo;
  studio ??= openStudio();
  const { box, height, flat, mount } = KINDS[kind];
  const { root } = itemObject({ kind }, 0, theme, studio.glow);
  // 牆面裝飾的模型沿著 x 排、正面朝 +z，從正前方拍。
  const wall = mount === 'wall';
  if (!mount) root.scale.setScalar(SHOP_SCALE);
  const radius = wall ? Math.hypot(box[3] - box[1], height) / 2 : Math.hypot(box[2] - box[0], box[3] - box[1], height) / 2;
  // 鏡頭角度和店裡差不多；地毯從比較高的地方拍才看得到圖案。
  photo = shoot(root, wall ? [0, height / 2, 0.1] : [(box[0] + box[2]) / 2, height / 2, (box[1] + box[3]) / 2], radius, flat ? 0.95 : wall ? 0.15 : 0.42);
  photos.set(kind, photo);
  return photo;
}
