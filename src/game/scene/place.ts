// 「地點」要提供的東西：店外的景色、窗外的圖和店內的配色擺設。
// 新增地點：照 Place 寫一個檔案，加進 PLACE_BUILDERS，再到 shop.ts 填名稱和價格。
import type * as THREE from 'three';
import type { Layout } from '../layout.ts';
import type { PlaceId } from '../shop.ts';
import { buildCity } from './city.ts';
import { buildSeaside } from './seaside.ts';
import type { Draw, Shape } from './shape.ts';

export interface Theme {
  /** 後牆、側牆、牆腰板 */
  wall: string;
  side: string;
  panel: string;
  /** 牆頂和門框 */
  trim: string;
  /** 飲品吧台後面的造型牆：底色和條紋 */
  backdrop: [string, string];
  /** 吧台：底色和抽屜 */
  drinkBar: [string, string];
  dessertBar: [string, string];
  /** 地板兩種格子，各是色相、飽和度、亮度 */
  floor: [[number, number, number], [number, number, number]];
  rugs: [string, string];
  sofas: { cushion: string; pillow: string }[];
  /** 左後方角落要不要放磚窯 */
  oven: boolean;
  /** 這個地點獨有、不能搬的擺設 */
  decorate(s: Shape): void;
  /** 可以搬的大擺飾，中心在原點 */
  mascot(s: Shape): void;
}

export interface Place {
  root: THREE.Group;
  /** 背景色 */
  day: string;
  night: string;
  theme: Theme;
  /** 店內窗戶看出去的景色 */
  window(night: boolean): Draw;
  update(time: number, night: boolean): void;
}

export const PLACE_BUILDERS: Record<PlaceId, (layout: Layout) => Place> = { city: buildCity, seaside: buildSeaside };
