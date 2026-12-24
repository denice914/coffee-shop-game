// 身材：照骨頭把身體推成不同的形狀（不是整個人放大縮小），衣服、手和關節一起推，所以每套衣服都能穿。
import type { BuildId } from '../outfits.ts';

type P3 = readonly [number, number, number];

interface Build {
  /** 腿、上半身、手臂的長度 */
  leg: number;
  torso: number;
  arm: number;
  /** 手臂往外移多少、手腳多粗 */
  out: number;
  armThick: number;
  legThick: number;
  /** 上半身在這個高度變寬幾倍、變厚幾倍；k 是 0（胯下）到 1（脖子） */
  wide(k: number): number;
  deep(k: number, front: boolean): number;
  /** 背後的東西要往後退多少 */
  back: number;
}

const bump = (k: number, at: number, size: number): number => Math.exp(-(((k - at) / size) ** 2));
const ramp = (k: number, from: number, to: number): number => {
  const c = Math.min(1, Math.max(0, (k - from) / (to - from)));
  return c * c * (3 - 2 * c);
};

const BUILDS_3D: Record<BuildId, Build> = {
  // 高挑：腿長、腰細
  tall: { leg: 1.24, torso: 1.12, arm: 1.16, out: -0.004, armThick: 0.94, legThick: 0.95, wide: (k) => 0.98 - 0.06 * bump(k, 0.45, 0.25), deep: () => 0.95, back: 0 },
  // 嬌小：腿短短的
  petite: { leg: 0.74, torso: 0.86, arm: 0.86, out: -0.006, armThick: 0.96, legThick: 1.04, wide: () => 0.96, deep: () => 0.98, back: 0 },
  // 圓滾滾：肚子最圓，手腳也肉肉的
  round: { leg: 0.94, torso: 1, arm: 0.98, out: 0.045, armThick: 1.3, legThick: 1.3, wide: (k) => 1.14 + 0.5 * bump(k, 0.26, 0.4), deep: (k, front) => 1.12 + (front ? 0.72 : 0.3) * bump(k, 0.3, 0.4), back: 0.045 },
  // 壯壯的：肩膀寬、胸膛厚，腰反而細
  strong: { leg: 1.05, torso: 1.06, arm: 1.04, out: 0.05, armThick: 1.55, legThick: 1.18, wide: (k) => 1 + 0.46 * ramp(k, 0.25, 0.8), deep: (k) => 1 + 0.24 * bump(k, 0.72, 0.35), back: 0.02 },
};

export interface Joint {
  name: string;
  at: P3;
}

/** 做出一個「把點推到新位置」的函式；bone 是這個點主要跟著哪根骨頭 */
export function builder(id: BuildId, bones: readonly Joint[]): { move(p: P3, bone: number): [number, number, number]; back: number; rise: number; leg: number } {
  const b = BUILDS_3D[id];
  const find = (name: string): P3 => bones.find((x) => x.name === name)!.at;
  const [hip, neck] = [find('hips')[1], find('head')[1]];
  const foot = 0.09;
  /** 高度：腳不變，腿和上半身各自拉長 */
  const tall = (y: number): number => (y <= foot ? y : y <= hip ? foot + (y - foot) * b.leg : foot + (hip - foot) * b.leg + (y - hip) * b.torso);
  const body = ([x, y, z]: P3): [number, number, number] => {
    const k = (y - hip) / (neck - hip);
    // 裙襬往下慢慢變回原本的寬度
    const below = k < 0 ? Math.max(0.35, 1 + k * 0.8) : 1;
    const wide = 1 + (b.wide(k) - 1) * below;
    const deep = 1 + (b.deep(k, z > 0) - 1) * below;
    return [x * wide, tall(y), z * deep];
  };
  const limbs = new Map<number, (p: P3) => [number, number, number]>();
  bones.forEach(({ name }, i) => {
    const side = name.startsWith('left') ? 1 : -1;
    if (name.includes('Arm')) {
      const [upper, lower] = [find(`${side > 0 ? 'left' : 'right'}UpperArm`), find(`${side > 0 ? 'left' : 'right'}LowerArm`)];
      const lean = (lower[0] - upper[0]) / (lower[1] - upper[1]);
      limbs.set(i, ([x, y, z]) => {
        // 以手臂的中線為準變粗
        const axis = upper[0] + (y - upper[1]) * lean;
        const near = ramp(upper[1] + 0.05 - y, 0, 0.08);
        return [axis + side * b.out + (x - axis) * (1 + (b.armThick - 1) * near), tall(upper[1]) + (y - upper[1]) * b.arm, upper[2] + (z - upper[2]) * (1 + (b.armThick - 1) * near)];
      });
    } else if (name.includes('Leg')) {
      const [axis, , middle] = find(`${side > 0 ? 'left' : 'right'}LowerLeg`);
      limbs.set(i, ([x, y, z]) => [axis * (1 + (b.legThick - 1) * 0.6) + (x - axis) * b.legThick, tall(y), middle + (z - middle) * b.legThick]);
    }
  });
  return { move: (p, bone) => (limbs.get(bone) ?? body)(p), back: b.back, rise: tall(neck) - neck, leg: b.legThick };
}
