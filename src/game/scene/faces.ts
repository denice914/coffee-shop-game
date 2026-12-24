// 自製的臉：拿現成的臉當底，把五官推到新的位置和形狀，再重畫眼珠、睫毛、眉毛和臉上的小特徵。
// 眨眼、張嘴、開心、生氣這些表情跟著一起推，所以照樣能動。
import type { AvatarName, FaceNewId } from '../outfits.ts';

type Ctx = CanvasRenderingContext2D;

/** 五官各在貼圖的哪一格（左上角 x、y，每格 128） */
const CELLS_OF = {
  vivi: { lash: [640, 640], iris: [896, 512], brow: [896, 640], shine: [768, 640], line: [768, 512], white: [512, 768] },
  boy: { lash: [640, 512], iris: [640, 640], brow: [896, 512], shine: [768, 512], line: [512, 640], white: [768, 640] },
} as const satisfies Partial<Record<AvatarName, Record<string, readonly [number, number]>>>;
type Feature = keyof (typeof CELLS_OF)['vivi'];
export type BaseFace = keyof typeof CELLS_OF;

/** 重畫的四格搬到貼圖左下角（臉用不到那裡），放大一倍，畫起來才清楚 */
const MOVED: Partial<Record<Feature, readonly [number, number]>> = { lash: [0, 512], iris: [256, 512], brow: [0, 768], shine: [256, 768] };
export const IRIS_CELL = [...MOVED.iris!, 256] as const;

interface Eyes {
  /** 往外、往上移多少 */
  x?: number;
  y?: number;
  /** 變寬、變高幾倍；tilt 是眼尾往上幾度 */
  sx?: number;
  sy?: number;
  tilt?: number;
  /** 眼珠大小 */
  iris?: number;
}

export interface FaceRecipe {
  base: BaseFace;
  eyes?: Eyes;
  brows?: Omit<Eyes, 'iris'>;
  mouth?: { sx?: number; y?: number };
  /** 臉頰、下巴變寬幾倍；chin 是下巴拉長幾倍 */
  cheek?: number;
  jaw?: number;
  chin?: number;
  /** 平常嘴角就往上揚多少（0～1） */
  grin?: number;
  /** 平常就笑瞇瞇，嚇一跳才睜開 */
  shut?: boolean;
  draw(brush: Brush): void;
}

/** 每一格用自己的座標畫，左右對稱的只要畫一邊 */
export class Brush {
  constructor(private readonly ctx: Ctx) {}

  private cell(feature: Feature, paint: (ctx: Ctx) => void): void {
    const { ctx } = this;
    const [x, y] = MOVED[feature]!;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, 256, 256);
    ctx.clip();
    ctx.clearRect(x, y, 256, 256);
    ctx.translate(x, y);
    ctx.scale(256, 256);
    paint(ctx);
    ctx.restore();
  }

  private twice(paint: (ctx: Ctx) => void) {
    return (ctx: Ctx) => {
      paint(ctx);
      ctx.translate(1, 0);
      ctx.scale(-1, 1);
      paint(ctx);
    };
  }

  /** 眼珠：圓心是 (0,0)，1 是眼珠的半徑；兩眼畫一樣的，不左右相反 */
  iris(paint: (ctx: Ctx, side: number) => void, feature: 'iris' | 'shine' = 'iris'): this {
    this.cell(feature, (ctx) => {
      for (const [side, x] of [[-1, 0.251], [1, 0.749]] as const) {
        ctx.save();
        ctx.translate(x, 0.488);
        ctx.scale(0.115, 0.25);
        paint(ctx, side);
        ctx.restore();
      }
    });
    return this;
  }

  /** 眼珠前面的反光 */
  shine(paint: (ctx: Ctx, side: number) => void): this {
    return this.iris(paint, 'shine');
  }

  /** 睫毛：一格寬 1。上眼皮的邊在 y 0.435（往上畫），下眼皮的邊在 y 0.483（往下畫）；眼尾在 x 0.13、眼頭在 0.47 */
  lash(paint: (ctx: Ctx) => void): this {
    this.cell('lash', this.twice(paint));
    return this;
  }

  /** 眉毛：眉尾在 x 0.08、眉頭在 0.4，y 0.5 左右；一格高只有寬的 1/4.6，所以粗細要畫誇張一點 */
  brow(paint: (ctx: Ctx) => void): this {
    this.cell('brow', this.twice(paint));
    return this;
  }

  /** 臉皮：一格寬 512。眼睛在 (178,283) 和 (334,283)，鼻子 (256,345)，嘴巴 (256,386) */
  skin(paint: (ctx: Ctx) => void): this {
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(0, 0, 512, 512);
    this.ctx.clip();
    paint(this.ctx);
    this.ctx.restore();
    return this;
  }
}

/** 封閉的曲線，照順序平滑通過每一點 */
function shape(ctx: Ctx, points: readonly (readonly [number, number])[], color: string | CanvasGradient): void {
  const n = points.length;
  const middle = (i: number) => [(points[i % n]![0] + points[(i + 1) % n]![0]) / 2, (points[i % n]![1] + points[(i + 1) % n]![1]) / 2] as const;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...middle(n - 1));
  for (let i = 0; i < n; i++) ctx.quadraticCurveTo(...points[i]!, ...middle(i));
  ctx.fill();
}

const dot = (ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string | CanvasGradient, turn = 0): void => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  ctx.fill();
};

function starShape(ctx: Ctx, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const size = i % 2 ? r * 0.46 : r;
    ctx.lineTo(x + Math.cos(a) * size, y + Math.sin(a) * size);
  }
  ctx.closePath();
  ctx.fill();
}

/** 一般的眼珠：外圈深、下半亮 */
function plainIris(ctx: Ctx, dark: string, main: string, light: string, pupil = 0.42): void {
  dot(ctx, 0, 0, 1, 1, dark);
  const glow = ctx.createLinearGradient(0, -0.9, 0, 0.95);
  glow.addColorStop(0, dark);
  glow.addColorStop(0.45, main);
  glow.addColorStop(1, light);
  dot(ctx, 0, 0.04, 0.84, 0.86, glow);
  if (pupil > 0) dot(ctx, 0, -0.02, pupil, pupil * 1.15, dark);
}

/** 軟軟的一團顏色 */
function haze(ctx: Ctx, x: number, y: number, r: number, color: string, strong: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color},${strong})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export const FACE_RECIPES: Record<FaceNewId, FaceRecipe> = {
  // 豆豆眼：兩顆小黑豆、短短的粗眉，臉圓滾滾
  bean: {
    base: 'vivi',
    eyes: { sx: 0.6, sy: 0.74, x: 0.012, y: -0.012, iris: 0.92 },
    brows: { y: -0.018, sx: 0.62, x: 0.004 },
    mouth: { sx: 0.8, y: 0.012 },
    cheek: 1.06,
    jaw: 1.1,
    chin: 0.94,
    draw(b) {
      b.iris((ctx) => dot(ctx, 0, 0, 1.25, 1.25, '#33262c'));
      b.shine((ctx) => {
        dot(ctx, -0.32, -0.42, 0.24, 0.24, '#ffffff');
        dot(ctx, 0.3, 0.4, 0.1, 0.1, '#ffffff');
      });
      b.lash((ctx) => {
        ctx.fillStyle = '#4a3038';
        ctx.fillRect(0.11, 0.35, 0.38, 0.1);
      });
      b.brow((ctx) => shape(ctx, [[0.13, 0.5], [0.2, 0.36], [0.3, 0.34], [0.37, 0.46], [0.36, 0.62], [0.26, 0.6], [0.16, 0.64]], '#5a3d38'));
      b.skin((ctx) => {
        for (const x of [146, 366]) haze(ctx, x, 334, 40, '255,120,120', 0.5);
      });
    },
  },

  // 貓眼：眼尾往上挑、直直的瞳孔、小虎牙
  cat: {
    base: 'vivi',
    eyes: { sx: 1.12, sy: 0.92, tilt: 15, x: 0.004, iris: 0.96 },
    brows: { tilt: 16, y: 0.006 },
    mouth: { sx: 1.25 },
    grin: 0.6,
    cheek: 0.98,
    jaw: 0.92,
    draw(b) {
      b.iris((ctx) => {
        plainIris(ctx, '#5a3a10', '#f0a81e', '#ffe27a', 0);
        dot(ctx, 0, 0, 0.17, 0.78, '#2a1a14');
      });
      b.shine((ctx) => {
        dot(ctx, -0.36, -0.46, 0.22, 0.26, '#ffffff');
        dot(ctx, 0.36, 0.42, 0.1, 0.12, '#fff6d0');
      });
      b.lash((ctx) => {
        // 粗眼線，眼尾拉出一條往上翹的尾巴
        shape(ctx, [[0.48, 0.45], [0.4, 0.31], [0.28, 0.24], [0.16, 0.23], [0.075, 0.1], [0.03, 0.06], [0.06, 0.26], [0.115, 0.44], [0.125, 0.56], [0.14, 0.46], [0.3, 0.45]], '#2e1c22');
        ctx.fillStyle = '#2e1c22';
        ctx.fillRect(0.12, 0.4, 0.36, 0.05);
        shape(ctx, [[0.13, 0.48], [0.2, 0.52], [0.26, 0.485], [0.2, 0.478]], '#7a4a44');
      });
      b.brow((ctx) => shape(ctx, [[0.05, 0.38], [0.16, 0.36], [0.3, 0.44], [0.41, 0.6], [0.4, 0.68], [0.28, 0.6], [0.16, 0.5]], '#4a2e28'));
      b.skin((ctx) => {
        // 小虎牙
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#a85a50';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(270, 388);
        ctx.lineTo(275.5, 401);
        ctx.lineTo(281, 387);
        ctx.fill();
        ctx.stroke();
      });
    },
  },

  // 瞇瞇眼：平常就笑成兩條彎彎的線，嚇一跳才睜開
  smiley: {
    base: 'boy',
    eyes: { sx: 1.18, x: 0.004, y: -0.006 },
    brows: { y: 0.012, tilt: -10, sx: 1.05 },
    mouth: { sx: 1.35 },
    cheek: 1.05,
    jaw: 1.06,
    grin: 0.9,
    shut: true,
    draw(b) {
      b.iris((ctx) => plainIris(ctx, '#3a2a24', '#7a5236', '#c89a62'));
      b.shine((ctx) => dot(ctx, -0.34, -0.4, 0.22, 0.24, '#ffffff'));
      b.lash((ctx) => {
        ctx.fillStyle = '#3a2830';
        ctx.fillRect(0.12, 0.31, 0.37, 0.14);
      });
      b.brow((ctx) => shape(ctx, [[0.07, 0.62], [0.13, 0.46], [0.25, 0.38], [0.38, 0.46], [0.4, 0.6], [0.26, 0.54], [0.14, 0.62]], '#4a3530'));
      b.skin((ctx) => {
        for (const x of [140, 372]) haze(ctx, x, 326, 34, '255,130,110', 0.45);
      });
    },
  },

  // 圓圓眼：又大又圓的眼睛、小小的嘴，臉也是圓的
  round: {
    base: 'vivi',
    eyes: { sx: 1.14, sy: 1.26, y: -0.008, x: 0.004, iris: 1.24 },
    brows: { y: 0.022, sx: 0.7, tilt: -6 },
    mouth: { sx: 0.62, y: 0.008 },
    cheek: 1.09,
    jaw: 1.06,
    chin: 0.92,
    grin: 0.5,
    draw(b) {
      b.iris((ctx) => plainIris(ctx, '#5a2e22', '#b5663c', '#f6b878', 0.5));
      b.shine((ctx) => {
        dot(ctx, -0.32, -0.42, 0.3, 0.32, '#ffffff');
        dot(ctx, 0.34, 0.36, 0.17, 0.18, '#ffffff');
        dot(ctx, -0.3, 0.5, 0.08, 0.08, '#fff0dd');
      });
      b.lash((ctx) => {
        // 一條細細的圓弧，眼尾兩根短睫毛
        shape(ctx, [[0.49, 0.45], [0.42, 0.37], [0.3, 0.33], [0.18, 0.35], [0.11, 0.43], [0.115, 0.5], [0.16, 0.45], [0.3, 0.45]], '#5a3028');
        shape(ctx, [[0.15, 0.4], [0.1, 0.3], [0.075, 0.31], [0.11, 0.44]], '#5a3028');
        shape(ctx, [[0.12, 0.46], [0.065, 0.42], [0.05, 0.45], [0.11, 0.52]], '#5a3028');
        ctx.fillStyle = '#5a3028';
        ctx.fillRect(0.12, 0.4, 0.37, 0.05);
      });
      b.brow((ctx) => shape(ctx, [[0.14, 0.56], [0.22, 0.42], [0.32, 0.42], [0.36, 0.54], [0.28, 0.54], [0.2, 0.6]], '#8a5544'));
      b.skin((ctx) => {
        for (const x of [150, 362]) haze(ctx, x, 340, 46, '255,120,130', 0.55);
      });
    },
  },

  // 下垂眼：眼尾往下，左眼下面一顆淚痣，看起來很溫柔
  mole: {
    base: 'vivi',
    eyes: { sx: 1.08, sy: 0.88, tilt: -15, x: 0.002, y: 0.002 },
    brows: { tilt: -17, y: 0.004, sx: 0.95 },
    mouth: { sx: 0.86 },
    cheek: 0.99,
    jaw: 0.95,
    chin: 1.05,
    grin: 0.7,
    draw(b) {
      b.iris((ctx) => plainIris(ctx, '#3f2c5e', '#8565bd', '#d9c0f5', 0.4));
      b.shine((ctx) => {
        dot(ctx, -0.3, -0.46, 0.26, 0.2, '#ffffff', -0.3);
        dot(ctx, 0.28, 0.44, 0.2, 0.09, '#efe4ff', -0.3);
      });
      b.lash((ctx) => {
        // 上眼皮壓到眼尾，往下垂出去
        shape(ctx, [[0.48, 0.45], [0.4, 0.35], [0.27, 0.32], [0.15, 0.36], [0.07, 0.48], [0.045, 0.6], [0.09, 0.56], [0.13, 0.49], [0.2, 0.45], [0.34, 0.45]], '#43304a');
        shape(ctx, [[0.1, 0.5], [0.055, 0.66], [0.08, 0.67], [0.13, 0.54]], '#43304a');
        ctx.fillStyle = '#43304a';
        ctx.fillRect(0.12, 0.39, 0.36, 0.06);
        shape(ctx, [[0.14, 0.49], [0.2, 0.525], [0.3, 0.49], [0.2, 0.48]], '#9a6f80');
      });
      b.brow((ctx) => shape(ctx, [[0.07, 0.6], [0.18, 0.46], [0.3, 0.42], [0.4, 0.46], [0.39, 0.56], [0.28, 0.52], [0.17, 0.58]], '#5d4660'));
      b.skin((ctx) => {
        dot(ctx, 366, 323, 4.2, 4.2, '#5a3532');
        for (const x of [150, 362]) haze(ctx, x, 336, 36, '245,120,150', 0.35);
      });
    },
  },

  // 雀斑：鼻子兩邊一整片雀斑，粗粗的自然眉，笑起來有兩顆兔寶寶牙
  freckle: {
    base: 'vivi',
    eyes: { sx: 0.96, sy: 0.9, x: 0.006 },
    brows: { y: -0.004, sx: 0.92 },
    mouth: { sx: 1.45, y: 0.004 },
    cheek: 1.04,
    jaw: 1.02,
    grin: 1,
    draw(b) {
      b.iris((ctx) => plainIris(ctx, '#23462f', '#4f9a55', '#bfe48a', 0.38));
      b.shine((ctx) => {
        dot(ctx, -0.34, -0.42, 0.24, 0.24, '#ffffff');
        dot(ctx, 0.32, 0.4, 0.1, 0.1, '#ffffff');
      });
      b.lash((ctx) => {
        shape(ctx, [[0.48, 0.45], [0.4, 0.37], [0.28, 0.34], [0.16, 0.37], [0.1, 0.46], [0.13, 0.5], [0.2, 0.45], [0.34, 0.45]], '#6a3d28');
        ctx.fillStyle = '#6a3d28';
        ctx.fillRect(0.13, 0.4, 0.35, 0.05);
      });
      b.brow((ctx) => shape(ctx, [[0.07, 0.54], [0.16, 0.36], [0.28, 0.3], [0.4, 0.4], [0.41, 0.6], [0.3, 0.6], [0.18, 0.6], [0.1, 0.66]], '#a3603a'));
      b.skin((ctx) => {
        for (const x of [156, 356]) haze(ctx, x, 338, 44, '255,120,90', 0.5);
        const spots = [[4, 334, 3], [14, 326, 3.4], [22, 338, 3], [32, 328, 3.6], [42, 341, 3.2], [52, 330, 3.8], [60, 344, 3], [70, 334, 3.6], [82, 345, 3.2], [92, 335, 3.4], [36, 352, 2.8], [56, 357, 3], [78, 358, 2.8], [100, 349, 2.8]] as const;
        for (const [dx, y, r] of spots) for (const side of [-1, 1]) dot(ctx, 256 + side * (dx + (side > 0 ? 3 : 0)), y + (side > 0 ? 2 : 0), r, r * 0.9, 'rgba(190,104,62,.78)');
        // 兩顆門牙
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#a85a50';
        ctx.lineWidth = 1.4;
        for (const x of [247.5, 256.5]) {
          ctx.beginPath();
          ctx.roundRect(x, 386, 8.4, 11, [0, 0, 3, 3]);
          ctx.fill();
          ctx.stroke();
        }
      });
    },
  },

  // 星星眼：眼珠裡有星星，上下都是長長的睫毛
  star: {
    base: 'vivi',
    eyes: { sx: 1.1, sy: 1.12, tilt: 5, iris: 1.12 },
    brows: { y: 0.012, tilt: 5, sx: 0.9 },
    mouth: { sx: 0.92 },
    jaw: 0.94,
    chin: 1.02,
    grin: 0.8,
    draw(b) {
      b.iris((ctx) => {
        plainIris(ctx, '#7a1f5c', '#e8559a', '#ffc4dc', 0);
        starShape(ctx, 0, 0.02, 0.66, '#fff3a8');
      });
      b.shine((ctx) => {
        dot(ctx, -0.42, -0.5, 0.2, 0.2, '#ffffff');
        dot(ctx, 0.46, 0.46, 0.1, 0.1, '#ffffff');
      });
      b.lash((ctx) => {
        const ink = '#4a1f3c';
        shape(ctx, [[0.49, 0.45], [0.4, 0.31], [0.28, 0.26], [0.16, 0.31], [0.1, 0.43], [0.12, 0.52], [0.18, 0.45], [0.34, 0.45]], ink);
        ctx.fillStyle = ink;
        ctx.fillRect(0.12, 0.38, 0.37, 0.07);
        // 三根長睫毛，下面兩根
        for (const [x, y, tx, ty] of [[0.25, 0.3, 0.17, 0.09], [0.18, 0.33, 0.075, 0.17], [0.13, 0.4, 0.02, 0.3]] as const) shape(ctx, [[x + 0.035, y], [tx + 0.012, ty], [tx, ty + 0.01], [x - 0.035, y + 0.05]], ink);
        for (const [x, tx] of [[0.17, 0.1], [0.23, 0.19]] as const) shape(ctx, [[x - 0.02, 0.48], [tx, 0.62], [tx + 0.012, 0.625], [x + 0.02, 0.485]], ink);
      });
      b.brow((ctx) => shape(ctx, [[0.08, 0.5], [0.18, 0.4], [0.3, 0.44], [0.4, 0.56], [0.28, 0.54], [0.18, 0.5]], '#6a3450'));
      b.skin((ctx) => {
        for (const x of [150, 362]) haze(ctx, x, 338, 40, '255,100,150', 0.5);
      });
    },
  },

  // 濃眉方臉：兩道大粗眉，下巴方方的
  bold: {
    base: 'boy',
    eyes: { sx: 0.94, sy: 0.96, x: 0.004 },
    brows: { y: 0.008, sx: 1.16, x: -0.004, sy: 1.15 },
    mouth: { sx: 1.4, y: 0.004 },
    cheek: 1.09,
    jaw: 1.24,
    chin: 1.04,
    grin: 0.4,
    draw(b) {
      b.iris((ctx) => plainIris(ctx, '#2c1d18', '#5f3d2a', '#a87848', 0.5));
      b.shine((ctx) => dot(ctx, -0.34, -0.4, 0.22, 0.24, '#ffffff'));
      b.lash((ctx) => {
        ctx.fillStyle = '#2d2024';
        ctx.fillRect(0.12, 0.35, 0.37, 0.1);
        shape(ctx, [[0.14, 0.4], [0.09, 0.4], [0.08, 0.48], [0.13, 0.5]], '#2d2024');
      });
      b.brow((ctx) => shape(ctx, [[0.04, 0.62], [0.07, 0.3], [0.2, 0.14], [0.36, 0.2], [0.43, 0.34], [0.43, 0.72], [0.32, 0.7], [0.2, 0.62], [0.1, 0.72]], '#33242a'));
      b.skin((ctx) => {
        for (const x of [146, 366]) haze(ctx, x, 336, 30, '240,120,90', 0.35);
        // 下巴中間的小凹痕
        ctx.strokeStyle = 'rgba(190,110,80,.55)';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(256, 420);
        ctx.lineTo(256, 429);
        ctx.stroke();
      });
    },
  },

  // 半睡眼：眼皮蓋住一半，眼睛下面淡淡的黑眼圈
  sleepy: {
    base: 'boy',
    eyes: { sx: 1.12, sy: 0.7, y: -0.01, tilt: -4, iris: 1.06 },
    brows: { y: 0.016, tilt: -9, sx: 0.9 },
    mouth: { sx: 0.74 },
    cheek: 1,
    jaw: 0.94,
    chin: 1.05,
    draw(b) {
      b.iris((ctx) => plainIris(ctx, '#2b4250', '#5d8a9c', '#b5dbe0', 0.4));
      b.shine((ctx) => dot(ctx, -0.3, 0.02, 0.18, 0.16, '#ffffff'));
      b.lash((ctx) => {
        const ink = '#33303c';
        ctx.fillStyle = ink;
        ctx.fillRect(0.1, 0.29, 0.39, 0.16);
        shape(ctx, [[0.14, 0.34], [0.07, 0.4], [0.05, 0.56], [0.1, 0.55], [0.13, 0.48]], ink);
      });
      b.brow((ctx) => shape(ctx, [[0.08, 0.6], [0.18, 0.46], [0.3, 0.42], [0.39, 0.48], [0.38, 0.6], [0.26, 0.56], [0.16, 0.64]], '#46414e'));
      b.skin((ctx) => {
        for (const side of [-1, 1]) {
          haze(ctx, 256 + side * 80, 316, 30, '176,104,112', 0.42);
          // 眼皮上的摺痕
          ctx.strokeStyle = 'rgba(150,95,90,.6)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(256 + side * 80, 274, 34, 13, 0, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        }
      });
    },
  },
};

interface Raw {
  /** 每個點的位置、貼圖座標（0～65535）和表情位移 */
  positions: Float32Array;
  uv: Uint16Array;
  morphs: Float32Array[];
}

const smooth = (k: number): number => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

/** 把五官推到新的位置，表情也跟著改；直接改傳進來的陣列。order 是表情的順序 */
export function reshape({ positions, uv, morphs }: Raw, recipe: FaceRecipe, eyeLevel: number, order: readonly string[]): void {
  const [joy, startled, fun] = [order.indexOf('joy'), order.indexOf('surprised'), order.indexOf('fun')];
  const { base, eyes = {}, brows = {}, mouth = {}, cheek = 1, jaw = 1, chin = 1, grin = 0, shut = false } = recipe;
  const cells = Object.entries(CELLS_OF[base]) as [Feature, readonly [number, number]][];
  const n = positions.length / 3;
  const kinds: (Feature | 'mouth' | 'skin')[] = [];
  let [left, right, low, high] = [9, 0, 9, 0];
  for (let i = 0; i < n; i++) {
    const [u, v] = [uv[i * 2]! / 64, uv[i * 2 + 1]! / 64];
    const found = v < 512 ? undefined : cells.find(([, [x, y]]) => u >= x && u < x + 128 && v >= y && v < y + 128);
    const kind = found?.[0] ?? (v < 512 ? 'skin' : 'mouth');
    kinds.push(kind);
    if (kind === 'iris') {
      const [x, y] = [Math.abs(positions[i * 3]!), positions[i * 3 + 1]!];
      [left, right, low, high] = [Math.min(left, x), Math.max(right, x), Math.min(low, y), Math.max(high, y)];
    }
    const to = found && MOVED[found[0]];
    if (found && to) {
      uv[i * 2] = Math.round((to[0] + (u - found[1][0]) * 2) * 64);
      uv[i * 2 + 1] = Math.round((to[1] + (v - found[1][1]) * 2) * 64);
    }
  }
  const [ex, ey] = [(left + right) / 2, (low + high) / 2];
  const lipY = eyeLevel - 0.137;

  /** 以 (cx, cy) 為中心縮放、旋轉、平移 */
  const turn = (x: number, y: number, cx: number, cy: number, { x: dx = 0, y: dy = 0, sx = 1, sy = 1, tilt = 0 }: Omit<Eyes, 'iris'>, f: number): [number, number] => {
    const a = tilt * (Math.PI / 180);
    const [px, py] = [(x - cx) * sx, (y - cy) * sy];
    return [x + (cx + dx + px * Math.cos(a) - py * Math.sin(a) - x) * f, y + (cy + dy + px * Math.sin(a) + py * Math.cos(a) - y) * f];
  };
  // 臉是圓的：往外移的時候也要往後退
  const depth = (x: number) => Math.sqrt(Math.max(0.01, 0.0784 - x * x));

  const push = (kind: (typeof kinds)[number], x0: number, y0: number, z0: number): [number, number, number] => {
    const side = Math.sign(x0) || 1;
    let [x, y] = [Math.abs(x0), y0];
    if (kind === 'iris' || kind === 'shine') {
      const { iris = 1, x: dx = 0, y: dy = 0 } = eyes;
      [x, y] = [ex + dx + (x - ex) * iris, ey + dy + (y - ey) * iris];
    } else if (kind === 'brow') {
      [x, y] = turn(x, y, ex, ey + 0.09, brows, 1);
    } else if (kind !== 'mouth') {
      const far = Math.hypot((x - ex) / 0.115, (y - ey) / 0.095);
      const f = kind === 'skin' ? 1 - smooth((far - 0.72) / 0.6) : 1;
      [x, y] = turn(x, y, ex, ey, eyes, f);
    }
    // 嘴巴
    const lip = kind === 'mouth' ? 1 : kind === 'skin' && z0 > 0.1 ? 1 - smooth((Math.hypot(x0 / 0.07, (y0 - lipY) / 0.05) - 0.6) / 0.8) : 0;
    if (lip > 0) {
      x *= 1 + ((mouth.sx ?? 1) - 1) * lip;
      y += (mouth.y ?? 0) * lip;
    }
    let z = z0 + (kind === 'mouth' ? 0 : depth(x) - depth(Math.abs(x0)));
    // 臉型：只動耳朵以下、前半邊的皮膚
    if (kind === 'skin' && z0 > -0.06) {
      const down = smooth((ey - 0.01 - y0) / 0.12);
      const lower = smooth((ey - 0.1 - y0) / 0.1);
      const wide = 1 + (cheek - 1) * down * (1 - lower) + (jaw - 1) * lower;
      x *= wide;
      y = ey - (ey - y) * (1 + (chin - 1) * lower);
      z += (wide - 1) * 0.04;
    }
    return [x * side, y, z];
  };

  const shutter = morphs[joy]!;
  const smile = morphs[fun]!.map((d) => d * grin);
  const isEye = (i: number) => kinds[i] === 'lash' || kinds[i] === 'line' || kinds[i] === 'white' || (kinds[i] === 'skin' && positions[i * 3 + 1]! > ey - 0.085 && positions[i * 3 + 2]! > 0);
  const fresh = new Float32Array(positions.length);
  const moved = morphs.map(() => new Float32Array(positions.length));
  for (let i = 0; i < n; i++) {
    const kind = kinds[i]!;
    const at = [positions[i * 3]!, positions[i * 3 + 1]!, positions[i * 3 + 2]!] as const;
    const closed = shut && isEye(i);
    const shift = (from: Float32Array) => push(kind, at[0] + from[i * 3]!, at[1] + from[i * 3 + 1]!, at[2] + from[i * 3 + 2]!);
    const smiling = grin > 0 && kind !== 'brow' && at[1] < ey - 0.085;
    const rest = closed ? shift(shutter) : smiling ? shift(smile) : push(kind, ...at);
    fresh.set(rest, i * 3);
    morphs.forEach((morph, m) => {
      if (closed && m !== startled) return;
      if (!closed && !morph[i * 3] && !morph[i * 3 + 1] && !morph[i * 3 + 2]) return;
      const goal = shift(morph);
      for (let k = 0; k < 3; k++) moved[m]![i * 3 + k] = goal[k]! - rest[k]!;
    });
  }
  positions.set(fresh);
  morphs.forEach((morph, m) => morph.set(moved[m]!));
}

/** 重畫貼圖：先拿掉原本的眼珠、睫毛和眉毛，再照配方畫 */
export function repaint(ctx: Ctx, recipe: FaceRecipe): void {
  ctx.clearRect(0, 512, 512, 512);
  const [x, y] = CELLS_OF[recipe.base].line;
  ctx.clearRect(x, y, 128, 128);
  ctx.imageSmoothingQuality = 'high';
  recipe.draw(new Brush(ctx));
}
