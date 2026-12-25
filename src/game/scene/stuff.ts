// 家具的每個零件是什麼做的：布、地毯、金屬、玻璃，其他維持原樣（木頭由 finish.ts 看顏色認）。
// 一千多件家具不用一件一件標，從顏色、形狀和家具種類就分得出來；看錯了頂多是質感不同，外形和顏色不變。
import * as THREE from 'three';
import type { Category, Furniture } from '../furniture.ts';
import { Shape, glass, solid } from './shape.ts';
import { SURFACES, type Surface } from './surfaces.ts';
import { settleTies } from './ties.ts';

/** 零件是用什麼形狀做的；size 是寬高深，soft 是邊角磨圓多少 */
export interface Made {
  form: 'box' | 'ball' | 'tube' | 'ring' | 'other';
  color: string;
  size: readonly [number, number, number];
  soft: number;
}

/** 寫進頂點裡的編號，要和 finish.ts 對得上 */
export const STUFF = { plain: 0, cloth: 1, metal: 2, pile: 3, glass: 4 } as const;
type Stuff = keyof typeof STUFF;

/** 各套家具裡叫做鋼、鐵、銀、金、銅的顏色 */
const METALS = new Set(
  ('#ffc53d #ffc42e #f2b632 #ffcf3f #e09a1c #d9a640 #e0b040 #d4a845 #d0a040 #c8693a #e0a24a #d0844a #c8743a #d9864a ' +
    '#9aa8b6 #b8c0cc #d9e2ea #c0c6d0 #8a94a8 #dfe7ee #a8b0bc #9aa6bd #9aa3b0 #d5dde8 #d5dbe6 #d8dde6 #c8ced8 #c8d0dc #c9d0dd ' +
    '#3a3a40 #4a4f5a #4a4f58 #4a4a54 #3a3f4a #4f7a5a #3e5a4a #2f4a3a').split(' '),
);
/** 名字聽起來就是布做的 */
const SOFT = /玩偶|(?<!瀑)布(?!丁)|旗|帳|傘|簾|掛毯|毛線|枕|襪/;
/** 叫做毯，其實是硬的 */
const HARD = /鐵|地板|石|電路|地磚|琴鍵|道路|溪|鏡/;
/** 金色是布和毛，不是金屬 */
const FURRY = /獅|虎|熊|雞|鴨|蜂|蜜|檸檬|向日葵|香蕉|起司|星星|月/;
/** 淡藍色的零件，在這些東西上才是玻璃、水或寶石；其他（雲、翅膀、地圖）還是實心的 */
const CLEAR = /玻璃|水晶(?!球)|罐|瓶|缸|噴泉|汁|藥水|飛碟|電話亭|老爺車|汽車|餐車|露營車|火車|機$|寶石|泡泡|珠珠|櫃|溫室|樂園|便當|蕨|潛水|獎|亭/;
const MIRROR = /鏡$|鏡子/;
/** 坐的、躺的：有墊子 */
const PADDED: readonly (Category | undefined)[] = ['seat', 'dining', 'petcare'];

const channels = (color: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255) as [number, number, number];
const isWood = ([r, g, b]: readonly number[]): boolean => g! / r! > 0.5 && g! / r! < 0.84 && b! / g! < 0.82 && r! < 0.94 && r! > 0.2;
const isSteel = ([r, g, b]: readonly [number, number, number]): boolean => {
  const [most, least] = [Math.max(r, g, b), Math.min(r, g, b)];
  return most - least < 0.13 && b >= r && most > 0.5 && most < 0.93;
};
const isClear = ([r, g, b]: readonly [number, number, number]): boolean => b >= 0.86 && g > r + 0.03 && g > 0.8 && r > 0.55 && b - r > 0.1;

/** 圓鼓鼓的，像坐墊、靠枕 */
function plump({ form, size: [w, h, d], soft }: Made): boolean {
  if (form === 'box') return soft >= 0.065 || (soft >= 0.055 && Math.max(w, h, d) < 0.5);
  return form === 'ball' && h < Math.max(w, d) * 0.55 && Math.max(w, d) > 0.3;
}

const topOf = (part: THREE.BufferGeometry): number => {
  const { array } = part.attributes.position!;
  let top = -Infinity;
  for (let i = 1; i < array.length; i += 3) top = Math.max(top, array[i]!);
  return top;
};

function sortOut(parts: readonly THREE.BufferGeometry[], { name, sale }: Pick<Furniture, 'name' | 'sale'>): Stuff[] {
  const category = sale?.category;
  const padded = PADDED.includes(category) || category === undefined;
  const cushions = new Set<string>();
  const list = parts.map((part) => part.userData.made as Made | undefined);
  if (padded) for (const made of list) if (made && plump(made) && !isWood(channels(made.color))) cushions.add(made.color);
  return list.map((made, i) => {
    if (!made) return 'plain';
    const { form, color, size, soft } = made;
    const rgb = channels(color);
    const metal = METALS.has(color) && !(FURRY.test(name) && form === 'ball' && Math.min(...size) > 0.2);
    if (category === 'rug') return HARD.test(name) || metal ? 'plain' : 'pile';
    if (padded && category !== 'petcare' && topOf(parts[i]!) < 0.06) return 'pile';
    const slab = form === 'box' && soft < 0.05 && Math.min(...size) < 0.1;
    if (cushions.has(color) && form !== 'ring' && !slab && Math.max(...size) > 0.1 && (plump(made) || !metal)) return 'cloth';
    if (metal) return 'metal';
    if (isWood(rgb)) return 'plain';
    if (SOFT.test(name)) return 'cloth';
    const slim = form === 'ring' || (form === 'tube' && Math.min(size[0], size[2]) < 0.14);
    if (isSteel(rgb) && (slim || category === 'lamp')) return 'metal';
    if (isClear(rgb) && form !== 'other' && topOf(parts[i]!) > 0.06) return MIRROR.test(name) ? 'metal' : CLEAR.test(name) ? 'glass' : 'plain';
    return 'plain';
  });
}

/** 小東西的織紋要細一點，不然只看得到幾個大格子 */
const FINE = 0.3;

/** 把一件家具做出來：看得出布紋、金屬會亮，玻璃另外畫一層透明的 */
export function furnish(shape: Shape, item: Pick<Furniture, 'name' | 'sale' | 'height'>): THREE.Object3D {
  settleTies(shape.pieces);
  const kinds = sortOut(shape.pieces, item);
  const cloth = STUFF.cloth + (item.height < 0.75 ? FINE : 0);
  const [body, clear] = [new Shape(), new Shape()];
  const marks: number[] = [];
  shape.pieces.forEach((part, i) => {
    const kind = kinds[i]!;
    const surface = part.userData.surface as Surface | undefined;
    if (kind === 'glass' && !surface) clear.take(part);
    else {
      body.take(part);
      for (let n = part.attributes.position!.count; n > 0; n--) marks.push(surface ? SURFACES[surface] : kind === 'cloth' ? cloth : STUFF[kind]);
    }
  });
  const group = new THREE.Group();
  if (!body.empty) {
    const mesh = body.mesh(solid);
    mesh.geometry.setAttribute('stuff', new THREE.Float32BufferAttribute(marks, 1));
    group.add(mesh);
  }
  if (!clear.empty) {
    const mesh = clear.mesh(glass);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);
  }
  return group;
}

/** 店面的牆、吧台和掛飾：金屬會亮，標過的零件有磚紋、木板縫…… */
export const built = (shape: Shape): THREE.Object3D => furnish(shape, { name: '店面', height: 3, sale: { category: 'counter', price: 0 } });

/** 廚房機器：鋼和銅的零件會亮，計時窗這類的玻璃看得透 */
export const machined = (shape: Shape): THREE.Object3D => furnish(shape, { name: '機器', height: 1, sale: { category: 'counter', price: 0 } });
