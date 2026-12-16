// 「地點」要提供的東西：店外的景色、窗外的圖和原本就有的家具款式。
// 新增地點：照 Place 寫一個檔案，加進 PLACE_BUILDERS，再到 shop.ts 填名稱和價格。
import type * as THREE from 'three';
import type { Layout } from '../layout.ts';
import type { PlaceId } from '../shop.ts';
import { buildCity } from './city.ts';
import { buildSeaside } from './seaside.ts';
import type { BaseSeat } from './seats.ts';
import type { Draw, Shape } from './shape.ts';

export interface Theme {
  /** 店裡原本就有的座位，輪流用；每一種外形都不同 */
  sofas: BaseSeat[];
  rugs: [string, string];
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
