// 家具和貨架商品的圖：用同一個 3D 模型拍一張，拍過就留著。
import * as THREE from 'three';
import { inDaylight } from './dusk.ts';
import { KINDS, SHOP_SCALE, type ItemKind } from '../furniture.ts';
import type { GoodsId } from '../goods.ts';
import { goodsShape } from './goods.ts';
import type { PetId } from '../pets.ts';
import type { PetOutfit } from '../petwear.ts';
import type { MachineId } from '../kitchen.ts';
import type { GearId } from '../gear.ts';
import { machineModel } from './gear.ts';
import { FOLKS, isFolk, type Folk, type FolkId } from '../folks.ts';
import { LOCAL_IDS, LONG_HAIR, SHORT_HAIRS, type LocalId } from '../locals.ts';
import { Pet } from './pets.ts';
import type { AccessoryId, HairId, Look } from '../outfits.ts';
import { accessoryShape } from './accessories.ts';
import { hardEdges } from './finish.ts';
import { Person } from './people.ts';
import type { Theme } from './place.ts';
import type { DecorId } from '../decors.ts';
import { layoutOf, newShop } from '../shop.ts';
import { buildRoom, itemObject } from './room.ts';
import { TERRACES, buildTerrace } from './terrace.ts';
import type { Cake, CakeBase, CreamId, TopperId, ToppingId } from '../cakes.ts';
import { baseSample, cakeShape, creamSample, topperShape, toppingShape } from './cake.ts';
import { SHARED, Shape, glaze, type Vec } from './shape.ts';
import { machined } from './stuff.ts';
import { BRAND_COLORS, type Brand, type CupId } from '../brand.ts';
import { brandSign } from './brand.ts';
import type { WareId } from '../ware.ts';
import { CASES, type MiniId } from '../capsules.ts';
import { machine, miniShape } from './minis.ts';
import { cupPreview, foodShape, warePreview } from './food.ts';
import type { ItemId } from '../menu.ts';
import type { Tier } from '../tiers.ts';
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
  const restore = hardEdges(object);
  inDaylight(() => renderer.render(scene, camera));
  restore();
  const photo = renderer.domElement.toDataURL();
  scene.remove(object);
  if (object instanceof Person) {
    object.dispose();
    return photo;
  }
  object.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    part.geometry.dispose();
    if (SHARED.has(part.material) || part.material === glow) return;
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

/** behind：從斜後方拍，看得到背上的東西 */
export function photoOfPet(id: PetId | GuestPetId, outfit: PetOutfit = {}, behind = false): string {
  const key = [id, outfit.hat, outfit.neck, outfit.back, behind].join();
  let photo = photos.get(key);
  if (!photo) {
    const pet = new Pet(id, outfit);
    if (behind) pet.rotation.y = 2.35;
    photo = shoot(pet, [0, outfit.hat ? 0.49 : 0.45, 0], outfit.hat ? 0.61 : 0.55, behind ? 0.42 : 0.25);
    photos.set(key, photo);
  }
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

/** 廚房機器的一款造型；gear 不寫就是原本的樣子 */
export function photoOfMachine(machine: MachineId, gear?: GearId): string {
  const key = `machine-${gear ?? machine}`;
  let photo = photos.get(key);
  if (!photo) {
    const { shape, part, glow, height } = machineModel(machine, gear && { [machine]: gear });
    const group = new THREE.Group().add(machined(shape()));
    const moving = part();
    if (!moving.shape.empty) {
      const mesh = machined(moving.shape);
      mesh.position.set(...moving.pivot);
      group.add(mesh);
    }
    if (glow) group.add(new THREE.Mesh(glow().geometry(), new THREE.MeshStandardMaterial({ color: '#ff7a1a', emissive: '#ff5a0a', emissiveIntensity: 0.9 })));
    group.rotation.y = 0.3;
    photos.set(key, (photo = shoot(group, [0, height / 2, 0], Math.max(0.78, height * 0.6), 0.28)));
  }
  return photo;
}

/** 餐點某一級的樣子 */
export function photoOfFood(item: ItemId, tier: Tier): string {
  const key = `food-${item}-${tier}`;
  let photo = photos.get(key);
  if (!photo) photos.set(key, (photo = shoot(foodShape(item, tier).mesh(glaze), [0, 0.18, 0], 0.26, 0.32)));
  return photo;
}

/** 餐具組：從斜上方拍，盤子的外形才看得清楚 */
export function photoOfWare(ware: WareId): string {
  const key = `ware-${ware}`;
  let photo = photos.get(key);
  if (!photo) photos.set(key, (photo = shoot(warePreview(ware).mesh(glaze), [0, 0.07, 0.02], 0.42, 0.75)));
  return photo;
}

/** 扭蛋小模型的照片 */
export function photoOfMini(id: MiniId): string {
  const key = `mini-${id}`;
  return photos.get(key) ?? shootShape(key, miniShape(id), null, [0, 0.2, 0], 0.25, 0.28);
}
export const photoOfCapsules = (): string => photos.get('capsule-machine') ?? shootShape('capsule-machine', machine(new Shape()), null, [0, 0.66, 0], 0.76, 0.2);
/** 收藏變了，展示架的照片要重拍 */
export const forgetCases = (): void => Object.keys(CASES).forEach((kind) => photos.delete(kind));

export function photoOfCup(cup: CupId, color: number): string {
  const key = `cup-${cup}-${color}`;
  let photo = photos.get(key);
  if (!photo) photos.set(key, (photo = shoot(cupPreview(cup, BRAND_COLORS[color]!).mesh(glaze), [0, 0.12, 0], 0.2, 0.2)));
  return photo;
}

export type LookPart = 'face' | 'hair' | 'body' | 'build';

/** 臉和髮型拍大頭照，衣服和身材拍全身；人物要等組好才能拍。 */
export async function photoOfLook(look: Look, part: LookPart): Promise<string> {
  const key = `${part}-${look[part]}`;
  let photo = photos.get(key);
  if (photo) return photo;
  const person = new Person(look);
  await person.ready;
  person.animate(0.5, { mood: 'smile', act: part === 'body' ? 'wave' : undefined });
  if (part === 'build') photo = shoot(person, [0, 0.86, 0], 0.9, 0.45);
  else photo = part === 'body' ? shoot(person, [0, look.hat ? 0.93 : 0.82, 0], look.hat ? 1.1 : 0.98, 0.12) : shoot(person, [0, 1.24, 0], part === 'face' ? 0.4 : 0.56, 0.08);
  photos.set(key, photo);
  return photo;
}

const photoHair = (id: LocalId): HairId => {
  const long = LONG_HAIR.includes(id);
  const list = LOCAL_IDS.filter((other) => LONG_HAIR.includes(other) === long);
  const hairs: HairId[] = long ? ['fumiriya', 'boy', 'victoria', 'shino', 'neko', 'vita'] : [...SHORT_HAIRS];
  return hairs[list.indexOf(id) % hairs.length]!;
};

/** 訂製蛋糕：整個蛋糕，或是選單裡的一種蛋糕體、奶油、水果、插牌 */
export type CakePart = { kind: 'base'; id: CakeBase } | { kind: 'cream'; id: CreamId } | { kind: 'topping'; id: ToppingId } | { kind: 'topper'; id: TopperId };

function shootShape(key: string, s: Shape, glow: Shape | null, center: Vec, radius: number, angle: number): string {
  let photo = photos.get(key);
  if (photo) return photo;
  studio ??= openStudio();
  const group = new THREE.Group().add(s.mesh());
  if (glow && !glow.empty) group.add(new THREE.Mesh(glow.geometry(), studio.glow));
  // 很小的東西先放大再拍，不然會被鏡頭切掉
  const k = 0.5 / radius;
  group.scale.setScalar(k);
  photo = shoot(group, [center[0] * k, center[1] * k, center[2] * k], 0.5, angle);
  photos.set(key, photo);
  return photo;
}

export function photoOfCake(cake: Cake): string {
  const key = `cake-${JSON.stringify(cake)}`;
  const { s, glow, height } = cakeShape(cake);
  return photos.get(key) ?? shootShape(key, s, glow, [0, height / 2, 0], Math.max(0.56, height * 0.56), 0.36);
}

const TALL: TopperId[] = ['hearts', 'balloons'];
export function photoOfCakePart(part: CakePart): string {
  const key = `cake-${part.kind}-${part.id}`;
  const old = photos.get(key);
  if (old) return old;
  if (part.kind === 'base') return shootShape(key, baseSample(part.id), null, [0, 0.1, 0], 0.46, 0.75);
  if (part.kind === 'cream') return shootShape(key, creamSample(part.id), null, [0, 0.1, 0], 0.36, 0.4);
  if (part.kind === 'topping') return shootShape(key, toppingShape(part.id), null, [0, part.id === 'cherry' ? 0.07 : 0.052, 0], part.id === 'cherry' || part.id === 'grape' ? 0.1 : 0.084, 0.4);
  const { s, glow } = topperShape(part.id);
  return shootShape(key, s, glow, [0, TALL.includes(part.id) ? 0.18 : 0.12, 0], TALL.includes(part.id) ? 0.24 : 0.19, 0.25);
}

/** 露台的一角：地板、圍欄、大門、一組座位和陽傘 */
export function photoOfTerrace(decor: DecorId): string {
  const key = `terrace-${decor}`;
  let photo = photos.get(key);
  if (photo) return photo;
  studio ??= openStudio();
  const root = buildTerrace({ terrace: [0, 0, 3.5, 3.6] }, decor, studio.glow);
  const seat = new Shape();
  TERRACES[decor].seat(seat);
  const set = seat.mesh();
  set.position.set(1.95, 0, 1.9);
  set.scale.setScalar(SHOP_SCALE);
  root.add(set);
  photo = shoot(root, [2.15, 0.5, 1.7], 2.6, 0.62);
  photos.set(key, photo);
  return photo;
}

/** 場景專屬客人的全身照 */
export async function photoOfLocal(id: LocalId | FolkId): Promise<string> {
  const key = `local-${id}`;
  let photo = photos.get(key);
  if (photo) return photo;
  const person = new Person({ face: 'vivi', ...(isFolk(id) ? { hair: FOLKS[id].hair, hairColor: (FOLKS[id] as Folk).hairColor } : { hair: photoHair(id) }), body: 'vivi', costume: id });
  await person.ready;
  person.rotation.y = 0.2;
  person.animate(0.5, { mood: 'smile' });
  const tall = id === 'balloonist';
  photo = shoot(person, [0, tall ? 1.24 : 1.02, 0], tall ? 1.36 : 1.16, 0.12);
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
