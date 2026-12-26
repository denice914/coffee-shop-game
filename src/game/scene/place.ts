// 「地點」要提供的東西：店外的景色、窗外的圖和原本就有的家具款式。
// 新增地點：照 Place 寫一個檔案，加進 PLACE_BUILDERS，再到 shop.ts 填名稱和價格。
import type * as THREE from 'three';
import type { Layout } from '../layout.ts';
import type { PlaceId } from '../shop.ts';
import { buildCity } from './city.ts';
import { buildSeaside } from './seaside.ts';
import type { BaseSeat } from './seats.ts';
import type { Draw, Shape } from './shape.ts';
import type { Crossing, Vehicle } from './traffic.ts';
import type { CabId } from './arrivals.ts';

export interface Theme {
  /** 店裡原本就有的座位，輪流用；每一種外形都不同 */
  sofas: BaseSeat[];
  rugs: [string, string];
  /** 可以搬的大擺飾，中心在原點 */
  mascot(s: Shape): void;
}

/** 叫來的車（外送機車、送貨車）：停好了沒、開走了沒 */
export interface Ride {
  root: THREE.Object3D;
  parked: boolean;
  gone: boolean;
  leave(): void;
  /** 人下來牽著走了：不用再開這台 */
  release(): void;
}
/** 叫車來做什麼：外送機車、送貨車、載客人來的車、客人騎的腳踏車 */
export type Errand = 'scooter' | 'truck' | 'drop' | 'bike';
export interface Call {
  /** 車門在車身的哪裡（往車頭多遠），停的時候對準下車的地方 */
  door?: number;
  /** 從車子現在的位置出發，直接離開 */
  away?: boolean;
}

/** 走路經過的一個點 */
export interface Step {
  x: number;
  z: number;
  /** 走到這裡要過哪一條馬路（斑馬線） */
  cross?: Crossing;
  /** 走到這裡會停下來做什麼 */
  stop?: StopId;
}
/** window 看看店裡、cart 買冰淇淋、sniff 狗狗聞一聞、rest 看看風景 */
export type StopId = 'window' | 'cart' | 'sniff' | 'rest';

/** 店外哪裡可以走 */
export interface Walks {
  /** 腳踩的地方多高 */
  floor(x: number, z: number): number;
  /** 路人走的路，倒著走也可以；loop 是繞一圈又回到起點的（遛狗） */
  routes: Step[][];
  loop: Step[];
  /** 走出店門以後往哪裡去；第一條最看得到 */
  out: Step[][];
  /** 要進來的客人從哪裡走過來，最後一個點是門口 */
  into: Step[][];
  mayCross(where: Crossing, seconds: number): boolean;
  /** 一直待在那裡玩的人 */
  play: { id: 'ball' | 'paddle'; at: [number, number][] }[];
  /** 小鳥和螃蟹待的地方；h 是多高 */
  perches: { kind: 'pigeon' | 'sparrow' | 'gull' | 'crab'; x: number; z: number; h: number }[];
  /** 外送機車離開時從 curb 騎下人行道，到 lane 上路；送貨車停 truck，箱子放 boxes */
  delivery: { curb: Step; lane: Step & { turn: number }; truck: Step; boxes: Step };
  /** 搭車來的客人 */
  arrive: {
    cabs: readonly CabId[];
    /** 從下車的地方、從停腳踏車的地方走到店門外 */
    walk: Step[];
    ride: Step[];
    /** 一起下車的路人往哪裡去 */
    off: Step[];
    /** 腳踏車騎到 curb 下來，沿著 way 牽到車架；離開時牽回 off 再騎 */
    bikes: { curb: Step; way: Step[]; off: Step; racks: { x: number; z: number; turn: number }[] };
  };
}

export interface Place {
  root: THREE.Group;
  /** 背景色 */
  day: string;
  night: string;
  theme: Theme;
  /** 店內窗戶看出去的景色 */
  window(night: boolean): Draw;
  /** dark 是天有多黑：0 白天、1 全黑 */
  update(time: number, dark: number): void;
  walks: Walks;
  /** 店旁邊的車道現在有沒有空，可以騎出去 */
  clear(): boolean;
  /** 叫一台車過來，停在店旁邊 */
  call(vehicle: Vehicle, errand: Errand, how?: Call): Ride;
}

export const PLACE_BUILDERS: Record<PlaceId, (layout: Layout) => Place> = { city: buildCity, seaside: buildSeaside };
