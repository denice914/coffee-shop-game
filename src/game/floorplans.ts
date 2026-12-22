// 每個場景自己的布局：吧台怎麼排、座位和擺飾預設放哪裡。新增裝潢時要在這裡補一套。
// 座位用整組（沙發＋桌子＋凳子）的中心點來寫；其他擺飾寫它自己的位置。
import type { DecorId } from './decors.ts';

/** 座位：[中心 x, 中心 y, 左右翻轉（沙發在右邊）] */
export type SeatSpot = [number, number, boolean?];
export type Spot = [number, number, boolean?];

export interface PlanRoom {
  width: number;
  depth: number;
  /** 擴建等級 0 到 3 */
  level: number;
  /** 兩座吧台中間的 x；左右對稱的布局以這裡為準 */
  axis: number;
  /** 最後一排和最前一排座位的中心 y，以及正中間 */
  back: number;
  middle: number;
  front: number;
}

export interface PlanSpots {
  seats: SeatSpot[];
  planters: Spot[];
  plants: Spot[];
  piano: Spot;
  easel: Spot;
  mascot: Spot;
}

export interface Floorplan {
  /** 布局的名字，寫在裝潢卡片和自動擺設的提示裡 */
  name: string;
  about: string;
  /** 甜點吧台在左邊 */
  swap?: true;
  /** 吧台多出來的空間有多少留在兩座中間、多少留在左邊（加起來最多 1） */
  middle: number;
  left: number;
  spots(room: PlanRoom): PlanSpots;
}

/** 左右各一份：右邊的翻轉，面向中間 */
const mirrored = (axis: number, list: [number, number][]): SeatSpot[] => [...list.map(([dx, y]): SeatSpot => [axis - dx, y]), ...list.map(([dx, y]): SeatSpot => [axis + dx, y, true])];
/** 兩張桌子靠在一起，面對面坐 */
const facing = (x: number, y: number): SeatSpot[] => [[x - 1.28, y], [x + 1.28, y, true]];
/** 沙發背對背 */
const backs = (x: number, y: number): SeatSpot[] => [[x - 1.25, y, true], [x + 1.25, y]];
/** 靠左牆、不擋到門和排隊的地方 */
const LEFT: Spot[] = [[0.4, 6.15], [0.4, 8.6]];

export const PLANS: Record<DecorId, Floorplan> = {
  city: {
    name: '整齊並排', about: '一排一排朝同一邊，走道筆直', middle: 0, left: 0,
    spots: ({ width, depth, level }) => {
      const rows = [[3.42, 6.42, 9.42, 12.17], [3.42, 6.42, 9.42, 12.42, 15.42], [3.42, 6.92, 10.42, 13.92], [3.42, 6.67, 9.92, 13.17, 16.42]][level]!;
      return {
        seats: (level > 1 ? [8.2, 12.3] : [8.2]).flatMap((y) => rows.map((x): SeatSpot => [x, y])),
        planters: [[5, depth - 0.3], [9.4, depth - 0.3], [13.8, depth - 0.3]],
        plants: [...LEFT, [0.5, 12.2]],
        piano: [width - 0.5, 6.7],
        easel: [level > 1 ? 1.2 : 1.95, depth - 0.32],
        mascot: [width - 0.7, 8.4],
      };
    },
  },

  seaside: {
    name: '海浪之字', about: '座位一高一低，像一波一波的海浪', middle: 0.4, left: 0.6,
    spots: ({ width, depth, level, back, front }) => {
      const wave = (xs: number[], high: number, low: number, flip = false): SeatSpot[] => xs.map((x, i) => [x, i % 2 ? low : high, (i % 2 === 1) !== flip]);
      return {
        seats: [
          () => wave([3.1, 6.3, 9.5, 12.5], back, front),
          () => wave([3.1, 6.3, 9.5, 12.7, 15.7], back, front),
          () => [...wave([3.2, 7.1, 11, 14.9], 7.15, 8.8), ...wave([3.2, 7.1, 11, 14.9], 11.3, front)],
          () => [...wave([3.1, 6.7, 10.3, 13.9, 17.3], 7.15, 8.75), ...wave([3.1, 6.7, 10.3, 13.9, 17.3], 11.4, front)],
        ][level]!(),
        planters: level > 1 ? [[4.4, depth - 0.3], [11, depth - 0.3], [level === 2 ? 9.05 : 8.15, 10.4]] : [[3.9, depth - 0.3], [9.4, depth - 0.3], [15.2, depth - 0.3]],
        plants: [...LEFT, [0.5, 12.2]],
        piano: [width - 0.5, 6.7],
        easel: [level > 1 ? 1.2 : 1.95, depth - 0.32],
        mascot: [width - 0.7, level > 1 ? 10.6 : 8.6],
      };
    },
  },

  sweets: {
    name: '甜蜜對坐', about: '兩張沙發面對面，地上一顆大愛心', swap: true, middle: 0.4, left: 0.2,
    spots: ({ width, depth, level, front }) => ({
      seats: [
        () => [...facing(4.5, 8.4), ...facing(10.6, 8.4)],
        () => [...facing(4.5, 8.4), ...facing(14, 8.4), [9.25, front, false] as SeatSpot],
        () => [...facing(4.5, 8.2), ...facing(11.7, 8.2), ...facing(6.9, 12.7), ...facing(14.1, 12.7)],
        () => [...facing(4.6, 8.1), ...facing(15.4, 8.1), ...facing(10, 10.6), ...facing(4.6, 13.1), ...facing(15.4, 13.1)],
      ][level]!(),
      planters: [[level === 3 ? 8.8 : level === 2 ? 3.4 : 7.55, level > 1 ? depth - 0.3 : 6.4], ...(level > 1 ? ([[level === 3 ? 11.2 : 10.5, depth - 0.3], [level === 3 ? 19 : 17, depth - 0.3]] as Spot[]) : ([[6.4, depth - 0.3], [12.4, depth - 0.3]] as Spot[]))],
      plants: [...LEFT, [0.5, 12.2]],
      piano: [width - 0.5, 6.7],
      easel: [level > 1 ? 1.2 : 1.95, depth - 0.32],
      mascot: [width - 0.7, level > 1 ? 10.3 : 10],
    }),
  },

  stars: {
    name: '星環舞台', about: '座位繞成一圈，中間是鋼琴舞台', middle: 0.5, left: 0.25,
    spots: ({ width, depth, level, axis, back, middle, front }) => ({
      seats: [
        () => mirrored(axis, [[4.4, front], [2.1, back]]),
        () => [...mirrored(axis, [[6.3, front], [3.7, 7.4]]), [axis, back] as SeatSpot],
        () => mirrored(axis, [[5.9, 8.4], [5.9, 11.6], [2.2, back], [2.2, front]]),
        () => [...mirrored(axis, [[6.7, 8.4], [6.7, 11.6], [3.3, back], [3.3, front]]), [axis, back], [axis, front]] as SeatSpot[],
      ][level]!(),
      planters: ([[-1.5, 2.3, 0], [-2, 2, 4.1], [-4.4, 4.4, 0.05], [-5.6, 5.6, 7.7]][level]!).map((dx): Spot => [axis + dx, depth - 0.3]),
      plants: [...LEFT, [0.5, 12.2]],
      piano: [axis + 0.9, level > 1 ? middle : 9.7],
      easel: [level > 1 ? 1.2 : 4.95, depth - 0.32],
      mascot: level > 1 ? [axis - 1.2, middle] : [width - 0.7, 8],
    }),
  },

  forest: {
    name: '林間小徑', about: '座位沿著一條斜斜的小路散開', middle: 0.4, left: 0.6,
    spots: ({ width, depth, level, back, front }) => {
      const trail = (x: number, step: number, ys: number[], flip = false): SeatSpot[] => ys.map((y, i) => [x + i * step, y, flip]);
      return {
        seats: [
          () => trail(3.1, 3.05, [front, 9, 7.8, back]),
          () => trail(3.1, 3.05, [front, 9.3, 8.4, 7.5, back]),
          () => [...trail(3, 3.1, [10.6, 9.2, 7.9, back]), ...trail(6.6, 3.1, [front, 12.3, 11.2, 10], true)],
          () => [...trail(3, 3.05, [10.6, 9.5, 8.5, 7.5, back]), ...trail(5.7, 3.1, [front, 12.8, 11.9, 11, 10], true)],
        ][level]!(),
        planters: level > 1 ? [[2.9, depth - 0.3], [11.5, depth - 0.3], [14.6, depth - 0.3]] : [[6.4, depth - 0.3], [9.4, depth - 0.3], [14.2, depth - 0.3]],
        plants: [[4.6, 7.3], [level > 1 ? 13.2 : 11.6, level > 1 ? 13.6 : 9.6], [0.5, 12.2]],
        piano: [width - 0.5, 6.7],
        easel: [level > 1 ? 1.2 : 5.1, depth - 0.32],
        mascot: [width - 0.7, level > 1 ? 12.6 : 9.4],
      };
    },
  },

  tea: {
    name: '庭院包廂', about: '左邊是枯山水庭院，右邊是一間間包廂', middle: 0.45, left: 0.55,
    spots: ({ width, depth, level, back, middle, front }) => ({
      // 大店面靠門的那一組排第一個，客人先坐近的
      seats: [
        () => [[8.7, back], [8.7, front], [12.3, back, true], [12.3, front, true]] as SeatSpot[],
        () => [[8.9, back], [8.9, front], [12.4, back], [12.4, front], [15.9, front, true]] as SeatSpot[],
        () => [[4.6, front], [8.6, back], [12.1, back], [15.6, back, true], [12.1, middle], [15.6, middle, true], [8.9, front], [13.2, front, true]] as SeatSpot[],
        () => [[4.6, front], [8.9, back], [12.8, back], [16.7, back, true], [8.9, middle], [12.8, middle], [16.7, middle, true], [8.9, front], [12.8, front], [16.7, front, true]] as SeatSpot[],
      ][level]!(),
      planters: level > 1 ? [[10.35, 8.4], [10.35, 11.7], [14.3, 11.7]] : [[3.2, depth - 0.3], [5.4, depth - 0.3], [15.7, 6.4]],
      plants: [[2.6, 6.6], [6, 6.6], [level === 3 ? 6.3 : 2.9, level > 1 ? 11.6 : 10]],
      piano: [width - 0.5, level === 0 ? 8.5 : level === 1 ? 7.8 : 8.4],
      easel: [level > 1 ? 1.2 : 1.95, depth - 0.32],
      mascot: [4.4, level > 1 ? 9.2 : 8.4],
    }),
  },

  sky: {
    name: '雲朵小島', about: '沙發背靠背，一朵雲就是一座小島', middle: 0.3, left: 0.4,
    spots: ({ width, depth, level, back, front }) => ({
      seats: [
        () => [...backs(4.3, back), ...backs(10.7, front)],
        () => [...backs(4.3, back), ...backs(9.8, front), [14.6, 7.2, true] as SeatSpot],
        () => [...backs(4.3, back), ...backs(12.1, 7.8), ...backs(6.5, 12), ...backs(14.2, front)],
        () => [...backs(4.3, back), ...backs(10.8, 7.8), ...backs(17.2, 8.7), ...backs(7, 12.2), ...backs(14.6, front)],
      ][level]!(),
      planters: level > 1 ? [[3.2, depth - 0.3], [9.8, depth - 0.3], [9.4, 10.4]] : [[4.4, depth - 0.3], [14, depth - 0.3], [6.6, depth - 0.3]],
      plants: [...LEFT, [0.5, 12.2]],
      piano: [width - 0.5, 6.7],
      easel: [level > 1 ? 1.2 : 1.95, depth - 0.32],
      mascot: level === 0 ? [8.6, 7.6] : [width - 0.7, level === 1 ? 9.8 : 11],
    }),
  },

  garden: {
    name: '十字花徑', about: '石板路在中間交叉，四個角落各一塊花圃', middle: 1, left: 0,
    spots: ({ width, depth, level, axis, back, middle, front }) => ({
      seats: [
        () => mirrored(axis, [[3.7, back], [3.7, front]]),
        () => [...mirrored(axis, [[5.7, back], [5.7, front]]), [axis, middle] as SeatSpot],
        () => mirrored(axis, [[6.2, back], [3, back], [6.2, front], [3, front]]),
        () => mirrored(axis, [[6.8, back], [3.6, back], [6.8, middle], [6.8, front], [3.6, front]]),
      ][level]!(),
      planters: [[axis - 1.25, depth - 0.3], [axis + 1.25, depth - 0.3], [axis + (level > 1 ? 1.1 : 3), level > 1 ? 7 : depth - 0.3]],
      plants: [[0.4, 6.15], ...(level > 1 ? ([[axis - 1.1, 7], [axis - 1.1, 12.4]] as Spot[]) : ([[0.4, 8.6]] as Spot[]))],
      piano: [width - 0.5, level > 1 ? (level === 3 ? 8.4 : middle) : 8.5],
      easel: [level > 1 ? 1.2 : 1.95, depth - 0.32],
      mascot: level === 1 ? [width - 0.7, 6.8] : [axis, level > 1 ? middle : 8.6],
    }),
  },

  winter: {
    name: '圍爐團聚', about: '大家圍著一張大圓毯坐成一圈', middle: 0.45, left: 0.55,
    spots: ({ width, depth, level, axis, back, middle, front }) => {
      const ring = (x: number, reach: number): SeatSpot[] => [[x - reach, middle], [x, back], [x + reach, middle, true], [x, front, true]];
      return {
        seats: [
          () => ring(axis, 3.4),
          () => [[axis - 1.7, back], [axis + 1.7, back, true], [axis - 4.4, 9], [axis + 4.4, 9, true], [axis, front]] as SeatSpot[],
          () => [...ring(5.6, 2.7), ...ring(13.8, 2.7)],
          () => [6, 15].flatMap((x): SeatSpot[] => [[x - 1.5, back], [x + 1.5, back, true], [x - 3, middle], [x + 3, middle, true], [x, front]]),
        ][level]!(),
        planters: [[level > 1 ? 9.7 : axis - 3.4, depth - 0.3], [level > 1 ? 2.9 : axis + 3.4, depth - 0.3], [level > 1 ? 17.2 : axis + 5.4, depth - 0.3]],
        plants: [...LEFT, [0.5, 12.2]],
        piano: level > 1 ? [level === 2 ? 14.2 : 15.3, middle] : [width - 0.5, 6.7],
        easel: [level > 1 ? 1.2 : 1.95, depth - 0.32],
        mascot: level > 1 ? [level === 2 ? 5.6 : 6, middle] : [width - 0.7, 8.9],
      };
    },
  },

  magic: {
    name: '王座大廳', about: '紅毯從吧台鋪到底，兩邊排成盾牌形', middle: 1, left: 0,
    spots: ({ width, depth, level, axis, back, middle, front }) => ({
      seats: [
        () => mirrored(axis, [[4.7, back], [2.2, front]]),
        () => [...mirrored(axis, [[5.9, back], [3.1, 8.4]]), [axis, front] as SeatSpot],
        () => mirrored(axis, [[6.4, back], [2.9, 8.5], [6.4, 11.3], [2.9, front]]),
        () => mirrored(axis, [[7.1, back], [3.2, 8.4], [7.1, middle], [3.2, 11.7], [7.1, front]]),
      ][level]!(),
      planters: ([[-4.3, 4.3, 0], [-5.2, 5.2, 3.4], [-5.1, 5.1, 7.6], [-1.5, 1.5, 4.8]][level]!).map((dx): Spot => [axis + dx, depth - 0.3]),
      plants: [...LEFT, [0.5, 12.2]],
      piano: [width - 0.5, level > 1 ? 8.5 : 8.6],
      easel: [level > 1 ? 1.2 : 1.95, depth - 0.32],
      mascot: level > 1 ? [axis, depth - 1.1] : [level === 0 ? axis : width - 0.7, level === 0 ? 7.6 : 10.1],
    }),
  },
};
