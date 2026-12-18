// 整體色調：畫面輸出前統一調色（彩度、對比、整體偏色、暗部和亮部各自偏色、褪色感）。
// 只改一個著色器片段，手機不會變慢。

type RGB = [number, number, number];

export interface Grade {
  name: string;
  /** 一句話說明給玩家看 */
  about: string;
  /** 亮度 */
  exposure: number;
  /** 彩度：1 是原本 */
  saturation: number;
  /** 對比：1 是原本，小於 1 比較柔 */
  contrast: number;
  /** 整體偏色（乘上去） */
  gain: RGB;
  /** 暗部偏色 */
  shadow: RGB;
  /** 亮部偏色 */
  light: RGB;
  /** 褪色：把最暗的地方往上抬，像底片或粉彩 */
  lift: RGB;
}

const NONE: RGB = [1, 1, 1];
const ZERO: RGB = [0, 0, 0];

export const GRADES = {
  now: { name: '目前的色調', about: '彩度拉高、偏暖', exposure: 1.04, saturation: 1.32, contrast: 1, gain: NONE, shadow: NONE, light: NONE, lift: ZERO },
  pastel: { name: '粉彩馬卡龍', about: '淡淡的粉色和薄荷色，柔和不刺眼', exposure: 1.1, saturation: 0.8, contrast: 0.78, gain: [1.02, 0.98, 1.02], shadow: [1.05, 0.92, 1.08], light: [1.02, 1.0, 0.98], lift: [0.07, 0.055, 0.07] },
  golden: { name: '暖陽午後', about: '金黃色的陽光，溫暖懷舊', exposure: 1.06, saturation: 1.12, contrast: 1.06, gain: [1.12, 1.0, 0.78], shadow: [1.0, 0.85, 0.75], light: [1.05, 1.0, 0.85], lift: [0.012, 0.006, 0] },
  golden1: { name: '暖陽午後・冷一點', about: '暖陽再冷一點，彩度對比拉高', exposure: 1.05, saturation: 1.25, contrast: 1.14, gain: [1.08, 1.0, 0.88], shadow: [0.97, 0.9, 0.88], light: [1.04, 1.0, 0.9], lift: [0.008, 0.005, 0.002] },
  golden2: { name: '暖陽午後・更冷', about: '只剩亮部偏暖，暗部轉中性', exposure: 1.05, saturation: 1.3, contrast: 1.18, gain: [1.04, 1.0, 0.94], shadow: [0.94, 0.94, 1.0], light: [1.04, 1.0, 0.92], lift: ZERO },
  golden3: { name: '暖陽午後・最冷', about: '亮部微暖、暗部偏藍，對比最強', exposure: 1.05, saturation: 1.35, contrast: 1.22, gain: [1.0, 1.0, 1.0], shadow: [0.9, 0.96, 1.08], light: [1.05, 1.0, 0.93], lift: ZERO },
  nordic: { name: '清爽北歐', about: '偏白偏冷、乾淨明亮，像北歐雜誌', exposure: 1.14, saturation: 0.7, contrast: 0.92, gain: [0.95, 1.0, 1.06], shadow: [0.92, 0.98, 1.08], light: [1.0, 1.0, 1.02], lift: [0.03, 0.035, 0.045] },
  film: { name: '復古底片', about: '暗部偏藍綠、亮部偏橘，有褪色的底片感', exposure: 1.02, saturation: 0.85, contrast: 1.12, gain: [1.0, 0.98, 0.92], shadow: [0.78, 1.0, 1.08], light: [1.08, 0.98, 0.84], lift: [0.03, 0.035, 0.03] },
  candy: { name: '繽紛糖果', about: '超高彩度、對比強，像糖果包裝', exposure: 1.04, saturation: 1.7, contrast: 1.18, gain: [1.04, 0.96, 1.04], shadow: [1.0, 0.9, 1.1], light: NONE, lift: ZERO },
  lavender: { name: '夢幻紫霧', about: '整體偏薰衣草紫，像在做夢', exposure: 1.08, saturation: 0.9, contrast: 0.85, gain: [0.98, 0.88, 1.12], shadow: [0.95, 0.8, 1.15], light: [1.04, 0.98, 1.04], lift: [0.04, 0.025, 0.06] },
  matcha: { name: '森林抹茶', about: '偏綠的自然色，安靜放鬆', exposure: 1.02, saturation: 0.85, contrast: 1.0, gain: [0.92, 1.06, 0.86], shadow: [0.88, 1.02, 0.9], light: [1.02, 1.04, 0.92], lift: [0.01, 0.02, 0.01] },
  neon: { name: '黃昏霓虹', about: '暗一點，桃紅和青藍的強烈對比', exposure: 0.88, saturation: 1.35, contrast: 1.25, gain: [1.0, 0.85, 1.05], shadow: [0.7, 0.8, 1.35], light: [1.25, 0.9, 1.0], lift: ZERO },
  latte: { name: '咖啡拿鐵', about: '低彩度的奶咖啡色，像老照片', exposure: 1.05, saturation: 0.4, contrast: 0.95, gain: [1.08, 0.97, 0.8], shadow: [1.0, 0.9, 0.78], light: [1.05, 1.0, 0.9], lift: [0.035, 0.025, 0.012] },
  ocean: { name: '海邊汽水', about: '偏藍綠的清涼感，像夏天的海邊', exposure: 1.08, saturation: 1.15, contrast: 1.02, gain: [0.86, 1.02, 1.12], shadow: [0.85, 1.0, 1.12], light: [0.98, 1.04, 1.06], lift: [0, 0.01, 0.02] },
  true: { name: '自然原色', about: '不偏色、不加彩度，最接近原本模型的顏色', exposure: 1.0, saturation: 1.0, contrast: 1.0, gain: NONE, shadow: NONE, light: NONE, lift: ZERO },
} satisfies Record<string, Grade>;

export type GradeId = keyof typeof GRADES;
export const GRADE_IDS = Object.keys(GRADES) as GradeId[];

const KEY = 'coffee-grade';

/** 遊戲預設的色調（使用者選了 2B：暖陽午後・更冷） */
export const DEFAULT_GRADE = 'golden2';

/** 存在手機上的色調；沒選過用預設 */
export function savedGrade(): GradeId {
  try {
    const id = localStorage.getItem(KEY);
    return id && id in GRADES ? (id as GradeId) : DEFAULT_GRADE;
  } catch {
    return DEFAULT_GRADE;
  }
}

const vec = ([r, g, b]: RGB) => `vec3( ${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)} )`;

/** 著色器裡的調色函式（three.js 的 CustomToneMapping） */
export function gradeShader(grade: Grade): string {
  return `vec3 CustomToneMapping( vec3 color ) {
    const vec3 LUMA = vec3( 0.2126, 0.7152, 0.0722 );
    color *= toneMappingExposure * ${vec(grade.gain)};
    color = max( mix( vec3( dot( color, LUMA ) ), color, ${grade.saturation.toFixed(3)} ), 0.0 );
    color = pow( color / 0.18, vec3( ${grade.contrast.toFixed(3)} ) ) * 0.18;
    float level = clamp( dot( color, LUMA ), 0.0, 1.0 );
    color *= mix( ${vec(grade.shadow)}, ${vec(grade.light)}, smoothstep( 0.02, 0.5, level ) );
    color += ${vec(grade.lift)} * ( 1.0 - clamp( color, 0.0, 1.0 ) );
    return max( color, 0.0 );
  }`;
}

/** 背景色不經過著色器，在這裡照同樣的方式調（簡化版，只調偏色、彩度和褪色） */
export function gradeColor(grade: Grade, rgb: RGB): RGB {
  const [r, g, b] = rgb.map((v, i) => v * grade.gain[i]! * grade.light[i]!) as RGB;
  const grey = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return [r, g, b].map((v, i) => Math.max(0, grey + (v - grey) * grade.saturation) + grade.lift[i]! * (1 - Math.min(1, v))) as RGB;
}
