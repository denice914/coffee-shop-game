// 質感：人物的柔和光影、頭髮光澤、布料紋路和縫線，家具的木紋和底部陰影。
// 都寫在著色器裡，只多讀一張小貼圖，不用另外的後製步驟。
import * as THREE from 'three';
import { stirShader } from './stirring.ts';
import { SKYLIGHT, WALLS } from './surfaces.ts';

/** 自製衣服的布料 */
export type Fabric = 'cotton' | 'silk' | 'denim' | 'knit' | 'plush' | 'metal' | 'rubber';
/** 布紋深淺、布紋粗細、亮面、摺痕、縫線、毛邊 */
const FABRICS: Record<Fabric, readonly [weave: number, size: number, shine: number, folds: number, stitch: number, fuzz: number]> = {
  cotton: [0.1, 7, 0.03, 1, 1, 0.12],
  silk: [0.03, 9, 0.2, 1.15, 0.6, 0.05],
  denim: [0.2, 6, 0.02, 0.6, 1.3, 0.1],
  knit: [0.2, 2.2, 0, 0.5, 0, 0.35],
  plush: [0.12, 2.8, 0, 0.35, 0, 0.6],
  metal: [0, 1, 0.75, 0, 0, 0],
  rubber: [0, 1, 0.32, 0.35, 0.8, 0.05],
};

/** 紅：髮絲，綠：木紋，藍：布紋。上下左右都接得起來；縮小時自己會糊掉，遠看不會閃 */
function detailMap(): THREE.Texture {
  const N = 256;
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /** 一圈 cells 格、頭尾相接的平滑亂數 */
  const wave = (cells: number) => {
    const at = Array.from({ length: cells }, random);
    return (t: number) => {
      const x = (t / N) * cells;
      const [i, f] = [Math.floor(x), x - Math.floor(x)];
      const k = f * f * (3 - 2 * f);
      return at[i % cells]! * (1 - k) + at[(i + 1) % cells]! * k;
    };
  };
  const [thick, thin, fine] = [wave(22), wave(56), wave(120)];
  const rows = Array.from({ length: 5 }, () => wave(5));
  const [plank, grain, line] = [wave(9), wave(34), wave(90)];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const strand = thick(x) * 0.45 + thin(x) * 0.35 + fine(x) * 0.2;
      // 木紋順著 x 走，輕輕上下起伏
      const bend = (y + (rows[0]!(x) - 0.5) * 16 + N) % N;
      const wood = plank(bend) * 0.4 + grain(bend) * 0.38 + line(bend) * 0.22;
      // 一上一下的織法，一條線 8 格
      const over = (Math.floor(x / 8) + Math.floor(y / 8)) % 2;
      const [across, along] = [((over ? x : y) % 8) / 8, ((over ? y : x) % 8) / 8];
      const cloth = Math.sin(across * Math.PI) * (0.55 + 0.45 * Math.sin(along * Math.PI));
      image.data.set([strand * 255, wood * 255, cloth * 255, 255], (y * N + x) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}
export const DETAIL = { value: detailMap() };

/** 店裡的太陽在頭頂後面，人物的臉會太暗：把光往鏡頭方向拉、再補亮。試衣間和縮圖的光本來就在前面，不用補 */
const FILL = { value: new THREE.Vector3(1, 1, 1) };
const FRONT = { value: 0 };
export function fillLight(shop: boolean): void {
  FILL.value.set(...((shop ? [1.34, 1.32, 1.38] : [1, 1, 1]) as [number, number, number]));
  FRONT.value = shop ? 0.95 : 0;
}

type Shader = Parameters<THREE.Material['onBeforeCompile']>[0];
/** 程式裡的插入點；three.js 改版後找不到就直接報錯，不要默默失效 */
export function insert(source: string, at: string, text: string): string {
  if (!source.includes(at)) throw new Error(`著色器裡找不到 ${at}`);
  return source.replace(at, () => text);
}

// 吊燈白天是關的，關著的燈不用算；晚上照舊
THREE.ShaderChunk.lights_fragment_begin = insert(
  insert(THREE.ShaderChunk.lights_fragment_begin!, 'getPointLightInfo( pointLight, geometryPosition, directLight );', 'if ( pointLight.color != vec3( 0.0 ) ) {\n\t\tgetPointLightInfo( pointLight, geometryPosition, directLight );'),
  'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',
  'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t\t}',
);

export type PersonPart = 'face' | 'hair' | 'body' | 'wig' | 'made';
export interface Finish {
  part: PersonPart;
  /** 乘在皮膚上的顏色 */
  tone?: readonly [number, number, number] | undefined;
  /** 自製髮型的髮色 */
  dye?: string;
  fabric?: Fabric;
  /** 自製衣服上算是皮膚的顏色 */
  bare?: string;
  /** 額頭有沒有瀏海的影子 */
  bangs?: boolean;
}

const vec3 = (color: string): THREE.Vector3 => {
  const { r, g, b } = new THREE.Color(color);
  return new THREE.Vector3(r, g, b);
};

/** 邊緣是用貼圖剪出來的（頭髮、蕾絲、有花邊的地毯）：交給顯示卡的反鋸齒，邊才會柔。透明度只拿來算邊，不能讓畫布變透明 */
const SOFT = { alphaToCoverage: true, blending: THREE.CustomBlending };
export const CUTOUT = { ...SOFT, alphaTest: 0.4, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor };
/** 拍去背照片時底是透明的，柔邊會多一圈白，先關掉；回傳的函式會恢復 */
export function hardEdges(root: THREE.Object3D): () => void {
  const list = new Set<THREE.Material>();
  root.traverse((part) => {
    if (part instanceof THREE.Mesh && part.material.alphaToCoverage) list.add(part.material);
  });
  for (const material of list) Object.assign(material, { alphaToCoverage: false, blending: THREE.NormalBlending });
  return () => list.forEach((material) => Object.assign(material, SOFT));
}

/** 人物的材質：part 決定是哪個部位，同一個部位的程式大家共用，差別都放在 uniform */
export function personMaterial(options: Record<string, unknown>, { part, tone = [1, 1, 1], dye = '#ffffff', fabric = 'cotton', bare = '#000000', bangs = true }: Finish): THREE.Material {
  const material = new THREE.MeshToonMaterial({ side: THREE.DoubleSide, ...options });
  const [weave, size, shine, folds, stitch, fuzz] = FABRICS[fabric];
  const uniforms = {
    uDetail: DETAIL,
    uFill: FILL,
    uFront: FRONT,
    uSkin: { value: new THREE.Vector3(...tone) },
    uDye: { value: vec3(dye) },
    uBare: { value: vec3(bare) },
    uBangs: { value: bangs ? 1 : 0 },
    uCloth: { value: new THREE.Vector3(weave, size, shine) },
    uSewn: { value: new THREE.Vector3(folds, stitch, fuzz) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = personVertex(shader.vertexShader, part);
    shader.fragmentShader = personFragment(shader.fragmentShader, part);
  };
  material.customProgramCacheKey = () => `person-${part}`;
  return material;
}

function personVertex(source: string, part: PersonPart): string {
  const sewn = part === 'made';
  const face = part === 'face';
  let out = insert(source, 'void main() {', `varying vec3 vAt;
    ${face ? 'varying vec3 vBall;' : ''}
    ${sewn ? 'attribute vec2 seam; varying vec2 vSeam;' : ''}
    void main() {
      vAt = position;
      ${sewn ? 'vSeam = seam;' : ''}`);
  // 臉當成一顆球來算光影，鼻子和嘴邊才不會有一塊一塊的陰影；頭轉的時候跟著轉
  if (face) out = insert(out, '#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
    vec3 ball = position - vec3(0.0, 0.93, -0.12);
    #ifdef USE_SKINNING
      ball = (skinMatrix * vec4(ball, 0.0)).xyz;
    #endif
    vBall = normalMatrix * ball;`);
  return out;
}

/** 皮膚、頭髮、衣服各佔多少；膚色和髮色也在這裡換 */
const COLORING: Record<PersonPart, string> = {
  face: `
    eyeK = vMapUv.x < 0.5 && vMapUv.y < 0.5 ? 0.0 : 1.0;
    float pale = diffuseColor.b / max(diffuseColor.r, 0.01);
    // 臉那一格除了畫上去的白牙齒都是皮膚；身體那一格（脖子、耳朵）也算
    skinK = vMapUv.y > 0.5 ? 0.0 : vMapUv.x < 0.5
      ? (1.0 - smoothstep(0.95, 0.99, pale) * step(0.9, diffuseColor.r)) * (1.0 - smoothstep(1.1, 1.3, pale))
      : smoothstep(0.3, 0.52, diffuseColor.r) * (1.0 - smoothstep(0.7, 0.83, pale));`,
  hair: '',
  body: `
    float pale = diffuseColor.b / max(diffuseColor.r, 0.01);
    // 要避開白襪子
    skinK = vMapUv.y > 0.5 || vMapUv.x < 0.5 ? 0.0 : smoothstep(0.3, 0.52, diffuseColor.r) * (1.0 - smoothstep(0.7, 0.83, pale));`,
  // 髮圈那些零件（貼圖最左邊）維持原色
  wig: 'if (vMapUv.x > 0.05) diffuseColor.rgb *= uDye * 1.75; else hairK = 0.0;',
  made: 'skinK = 1.0 - step(0.012, distance(vColor.rgb, uBare));',
};

function personFragment(source: string, part: PersonPart): string {
  const [face, made] = [part === 'face', part === 'made'];
  const hair = part === 'hair' || part === 'wig';
  // 光影：亮面偏暖、暗面偏紫紅，交界的地方透一點紅
  let out = insert(source, '#include <gradientmap_pars_fragment>', `
    uniform sampler2D uDetail;
    uniform vec3 uFill, uSkin, uDye, uBare, uCloth, uSewn;
    uniform float uFront, uBangs;
    varying vec3 vAt;
    ${face ? 'varying vec3 vBall;' : ''}
    ${made ? 'varying vec2 vSeam;' : ''}
    float skinK = 0.0, eyeK = 0.0, hairK = 1.0;
    vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection) {
      vec3 n = normal;
      float front = uFront;
      ${face ? 'if (eyeK > 0.5) return vec3(1.0); n = normalize(normalize(vBall) + normal * 0.12); front += 0.75;' : ''}
      float d = dot(n, normalize(lightDirection + vec3(0.0, -0.1 * uFront, front)));
      float k = smoothstep(-0.35, 0.85, d);
      vec3 glow = vec3(0.13, 0.02, 0.0) * smoothstep(-0.3, 0.15, d) * (1.0 - smoothstep(0.15, 0.6, d));
      return mix(vec3(0.38, 0.27, 0.36), vec3(1.1, 1.06, 1.03), k) + glow;
    }`);
  out = insert(out, '#include <color_fragment>', `#include <color_fragment>
    ${COLORING[part]}
    ${hair ? '' : `diffuseColor.rgb = min(diffuseColor.rgb * mix(vec3(1.0), uSkin, skinK * ${made ? '1.12' : '1.0'}), max(diffuseColor.rgb, vec3(1.0, 0.86, 0.78)));`}`);
  if (made) out = insert(out, '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    float cloth = 1.0 - skinK;
    // 裙襬的直摺，和腰帶下面抓出來的細摺
    float turn = atan(vAt.x, vAt.z - 0.022);
    float away = length(vAt.xz - vec2(0.0, 0.022));
    float drape = smoothstep(0.62, 0.25, vAt.y) * smoothstep(0.125, 0.19, away);
    float crease = sin(turn * 13.0 + sin(vAt.y * 11.0) * 0.5) * 0.010 * drape
      + (texture2D(uDetail, vec2(turn * 0.16, 0.5)).r - 0.5) * 0.016 * smoothstep(0.36, 0.56, vAt.y) * (1.0 - smoothstep(0.6, 0.64, vAt.y)) * smoothstep(0.09, 0.12, away);
    crease *= uSewn.x * cloth;
    vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
    vec3 r1 = cross(py, normal), r2 = cross(normal, px);
    float area = dot(px, r1);
    normal = normalize(abs(area) * normal - sign(area) * (dFdx(crease) * r1 + dFdy(crease) * r2));
    // 布紋
    vec3 side = abs(normalize(cross(dFdx(vAt), dFdy(vAt))));
    vec2 flat2 = side.y > 0.7 ? vAt.xz : side.x > side.z ? vAt.zy : vAt.xy;
    float weave = texture2D(uDetail, flat2 * uCloth.y).b - 0.45;
    diffuseColor.rgb *= 1.0 + weave * uCloth.x * cloth * 1.6;
    // 縫線：沿著布邊的一段一段虛線
    float width = fwidth(vSeam.y);
    float thread = 1.0 - smoothstep(0.0012, 0.0012 + max(width, 0.0008), abs(vSeam.y));
    thread *= smoothstep(0.0, 0.12, abs(fract(vSeam.x / 0.017) - 0.5) - 0.17) * (1.0 - smoothstep(0.0025, 0.006, width));
    float bright = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1));
    vec3 yarn = bright > 0.45 ? diffuseColor.rgb * vec3(0.62, 0.55, 0.6) : mix(diffuseColor.rgb, vec3(1.0, 0.94, 0.84), 0.55);
    diffuseColor.rgb = mix(diffuseColor.rgb, yarn, thread * cloth * min(1.0, uSewn.y));
    // 縫線兩邊的布微微凹下去
    diffuseColor.rgb *= 1.0 - 0.1 * uSewn.y * cloth * (1.0 - smoothstep(0.0, 0.007, abs(vSeam.y))) * (1.0 - thread);
    // 越靠近地面越暗一點
    diffuseColor.rgb *= mix(vec3(0.82, 0.75, 0.83), vec3(1.04), smoothstep(0.02, 0.55, vAt.y));`);
  out = insert(out, '#include <opaque_fragment>', `
    outgoingLight *= uFill;
    vec3 view = normalize(vViewPosition);
    vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    #if NUM_DIR_LIGHTS > 0
      vec3 sun = directionalLights[0].direction;
      float power = clamp(dot(directionalLights[0].color, vec3(0.13)), 0.0, 1.0);
    #else
      vec3 sun = up;
      float power = 0.5;
    #endif
    vec3 n = ${face ? 'normalize(normalize(vBall) + normal * 0.1)' : 'normal'};
    float facing = saturate(dot(n, view));
    ${face ? `
    if (eyeK < 0.5) {
      vec2 at = vMapUv * 1024.0;
      // 瀏海在額頭上的影子
      float fringe = 1.0 - smoothstep(0.200, 0.238, vMapUv.y + (texture2D(uDetail, vec2(vMapUv.x * 1.3, 0.3)).r - 0.5) * 0.024);
      outgoingLight *= mix(vec3(1.0), vec3(0.88, 0.71, 0.73), fringe * 0.8 * uBangs);
      // 臉頰和鼻頭
      float cheek = max(1.0 - length((at - vec2(140.0, 335.0)) / vec2(46.0, 26.0)), 1.0 - length((at - vec2(372.0, 335.0)) / vec2(46.0, 26.0)));
      outgoingLight *= mix(vec3(1.0), vec3(1.0, 0.74, 0.72), saturate(cheek) * 0.5);
      outgoingLight += outgoingLight * 0.12 * smoothstep(0.0, 0.7, 1.0 - length((at - vec2(256.0, 339.0)) / vec2(9.0, 7.0)));
    }` : ''}
    ${hair ? '' : `
    // 整體色調會讓皮膚偏黃，先往粉色拉回來
    vec3 rosy = mix(vec3(dot(outgoingLight, vec3(0.3, 0.59, 0.11))), outgoingLight, 0.76) * vec3(1.09, 0.97, 1.07);
    outgoingLight = mix(outgoingLight, rosy, skinK);`}
    ${hair ? `
    // 頭髮：一圈順著髮絲的光澤，髮根亮、髮尾深
    vec3 tangent = normalize(up - n * dot(up, n));
    vec3 halfway = normalize(normalize(sun + up * 0.3 + vec3(0.0, 0.0, uFront)) + view);
    float strand = texture2D(uDetail, vec2(${part === 'wig' ? 'vMapUv.x * 1.2 + atan(vAt.x, vAt.z) * 0.35' : 'vMapUv.x * 5.0'}, 0.5)).r - 0.5;
    float a1 = dot(normalize(tangent + n * (strand * 0.6 + 0.02)), halfway);
    float a2 = dot(normalize(tangent + n * (strand * 0.8 - 0.22)), halfway);
    float ring = pow(max(0.0, 1.0 - a1 * a1), 45.0);
    float soft = pow(max(0.0, 1.0 - a2 * a2), 13.0);
    outgoingLight *= mix(vec3(0.82, 0.76, 0.85), vec3(1.05), smoothstep(0.62, 1.15, vAt.y${part === 'wig' ? ' + 0.9' : ''}));
    vec3 gloss = mix(outgoingLight * 1.9 + 0.03 * power, vec3(1.0, 0.95, 0.88) * power, 0.2);
    outgoingLight = mix(outgoingLight, gloss, ring * 0.6 * hairK * smoothstep(-0.1, 0.4, dot(n, sun) + uFront));
    outgoingLight += outgoingLight * soft * 0.35 * hairK;` : ''}
    // 輪廓邊的一圈柔光，和布料、皮膚的亮面
    float edge = pow(1.0 - facing, 3.2) * (1.0 - eyeK) * power;
    float spot = saturate(dot(n, normalize(normalize(sun + vec3(0.0, 0.0, uFront)) + view)));
    outgoingLight += (diffuseColor.rgb * 0.5 + vec3(0.16, 0.13, 0.16)) * edge * ${made ? 'mix(0.55 + uSewn.z, 0.55, skinK)' : '0.62'};
    ${made ? 'outgoingLight += (diffuseColor.rgb * 0.5 + 0.5) * power * cloth * uCloth.z * (pow(spot, 22.0) + 0.35 * pow(spot, 5.0) * uCloth.z);' : ''}
    ${face || part === 'body' ? 'outgoingLight += vec3(1.0, 0.97, 0.92) * power * pow(spot, 46.0) * 0.08 * skinK * (1.0 - eyeK);' : ''}
    // 太亮的地方收一點，淺色的衣服和頭髮才看得到細節
    outgoingLight -= max(outgoingLight - 0.62, 0.0) * 0.5;
    #include <opaque_fragment>`);
  return out;
}

/** 正在吃的餐點。how：吃了幾成、是飲料的話杯子褪色多少（點心是 0）、上面多高、下面多高；from：從哪一邊開始咬（x、z）、食物的半徑 */
export interface Eaten {
  how: { value: THREE.Vector4 };
  from: { value: THREE.Vector3 };
  /** 抖動：每高一公尺往 x、z 歪多少；飲料的水面往 x、z 斜多少 */
  sway: { value: THREE.Vector4 };
  /** 塌下去幾成、吃得掉的部分最低和最高在哪裡、是不是飲料 */
  soft: { value: THREE.Vector4 };
}

/** 軟軟的點心越上面抖得越多；放久了往下塌、往外攤；飲料只有水面會晃 */
const QUIVER = `
      if (food > 0.5) {
        float tall = max(0.0, position.y - uSoft.y);
        float span = max(0.001, uSoft.z - uSoft.y);
        float part = clamp(tall / span, 0.0, 1.0);
        transformed.y -= tall * uSoft.x;
        transformed.xz *= 1.0 + uSoft.x * 0.55 * (1.0 - part);
        transformed.xz += uSway.xy * tall;
        transformed.y += dot(position.xz, uSway.zw) * uSoft.w * (food > 2.5 || span < 0.07 ? 1.0 : smoothstep(0.5, 0.95, part));
      }`;

/** 一口一口消失：點心照咬痕切掉，看得到裡面；飲料的高度慢慢下降 */
const BITES = `
      float food = floor(vFood + 0.5);
      if (food > 0.5 && uHow.x > 0.001) {
        if (food > 2.5) {
          // 杯子越喝越淺，看得到的那一圈就越小
          float ring = length(vHere.xz) / uFrom.z;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.88, 0.82), smoothstep(-0.03, 0.03, ring - (1.0 - uHow.x * 0.62)));
        } else if (food > 1.5) {
          float level = mix(uHow.z, uHow.w, uHow.x);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.95, 0.98), uHow.y * smoothstep(-0.004, 0.004, vHere.y - level));
        } else if (uHow.y > 0.0) {
          // 飲料上面的奶泡和配料先吃完
          if (vHere.y > mix(uHow.z, uHow.w, min(1.0, uHow.x * 1.5))) discard;
        } else {
          float far = dot(vHere.xz, uFrom.xy) / uFrom.z;
          float across = dot(vHere.xz, vec2(-uFrom.y, uFrom.x)) / uFrom.z;
          float scallop = abs(sin(across * 3.6 + 0.6 + vHere.y * 6.0));
          if (uHow.x > 0.99 || far > 1.12 - uHow.x * 2.1 + scallop * 0.22 - 0.1) discard;
          // 切面：裡面的顏色淡一點
          if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.93, 0.78), 0.45);
        }
      }`;

/** 3D 雜訊，做烤色和碎屑 */
const NOISE = `
      float dice(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float blotch(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(dice(i), dice(i + vec3(1, 0, 0)), f.x), mix(dice(i + vec3(0, 1, 0)), dice(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(dice(i + vec3(0, 0, 1)), dice(i + vec3(1, 0, 1)), f.x), mix(dice(i + vec3(0, 1, 1)), dice(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }`;
/** 陽光的方向和強度；店裡的太陽在頭頂後面，亮點往鏡頭這邊拉，和人物一樣 */
const SUNLIT = `
      vec3 view = normalize(vViewPosition);
      #if NUM_DIR_LIGHTS > 0
        vec3 sun = directionalLights[0].direction;
        float power = clamp(dot(directionalLights[0].color, vec3(0.13)), 0.0, 1.0);
      #else
        vec3 sun = view;
        float power = 0.5;
      #endif
      float facing = saturate(dot(normal, view));
      float spot = saturate(dot(normal, normalize(normalize(sun + vec3(0.0, 0.0, uFront)) + view)));
      vec3 c = diffuseColor.rgb;`;

/** 餐點：烤的有焦色和碎屑感，巧克力、果醬和飲料亮亮的，鮮奶油和瓷盤有柔柔的光 */
const GLAZE = `${SUNLIT}
      vec3 worldNormal = inverseTransformDirection(normal, viewMatrix);
      float low = min(c.r, min(c.g, c.b));
      float ratio = c.g / max(c.r, 0.01);
      float baked = smoothstep(0.26, 0.36, ratio) * (1.0 - smoothstep(0.6, 0.76, ratio)) * (1.0 - smoothstep(0.5, 0.75, c.b / max(c.g, 0.01))) * smoothstep(0.2, 0.42, c.r);
      float pale = smoothstep(0.5, 0.82, low);
      float wet = (1.0 - baked) * (1.0 - pale);
      float toast = blotch(vHere * 30.0), crumb = blotch(vHere * 120.0);
      vec3 oven = mix(vec3(0.80, 0.66, 0.55), vec3(1.07, 1.05, 1.0), smoothstep(-0.35, 0.95, worldNormal.y + (toast - 0.5) * 1.1)) * (0.9 + crumb * 0.2);
      outgoingLight *= mix(vec3(1.0), oven, baked);
      outgoingLight *= mix(vec3(0.80, 0.70, 0.74), vec3(1.0), smoothstep(-0.95, 0.2, worldNormal.y));
      // 光會透進去一點，暗面不會死黑
      outgoingLight += c * (0.05 + 0.13 * uFront) * power * (0.5 + 0.5 * facing);
      float rim = pow(1.0 - facing, 3.0);
      outgoingLight += (c * 0.45 + vec3(0.06, 0.05, 0.045)) * rim * power * (0.5 + 0.5 * wet);
      float shine = wet * (pow(spot, 60.0) * 0.75 + pow(spot, 9.0) * 0.1) + pale * pow(spot, 34.0) * 0.22 + baked * pow(spot, 10.0) * 0.1 * (0.5 + crumb);
      outgoingLight += vec3(1.0, 0.96, 0.9) * power * shine;
      #include <opaque_fragment>`;

/** 寵物：順著身體的毛流、毛茸茸的邊、逆光時一圈柔光；配件和鼻子不算（vFur 是 0），改成亮亮的 */
const FUR = `${SUNLIT}
      vec3 worldNormal = inverseTransformDirection(normal, viewMatrix);
      // 一撮一撮的短毛：身上往下長，背上往後長，稍微有點彎
      vec3 hair = vHere + vec3(sin(vHere.y * 31.0), 0.0, sin(vHere.y * 27.0 + vHere.x * 9.0)) * 0.006;
      float top = smoothstep(0.55, 0.85, abs(normalize(vGrow).y));
      float strand = mix(blotch(hair * vec3(105.0, 17.0, 105.0)), blotch(hair * vec3(105.0, 105.0, 17.0)), top) - 0.5;
      strand = strand * 0.75 + (blotch(vHere * 26.0) - 0.5) * 0.3;
      if (vFur > 0.5 && facing < 0.13 + strand * 0.6) discard;
      outgoingLight *= 1.0 + strand * 0.55 * vFur;
      outgoingLight *= mix(vec3(0.76, 0.66, 0.72), vec3(1.0), smoothstep(-0.9, 0.35, worldNormal.y));
      outgoingLight *= mix(vec3(0.78, 0.72, 0.80), vec3(1.0), smoothstep(-0.02, 0.10, vWorld.y));
      outgoingLight += c * (0.06 + 0.17 * uFront) * power * (0.4 + 0.6 * facing);
      float rim = pow(1.0 - facing, 2.2);
      outgoingLight += (c * 0.42 + vec3(0.075, 0.062, 0.06)) * rim * power * vFur * (1.0 + strand);
      outgoingLight += vec3(1.0, 0.97, 0.92) * power * ((1.0 - vFur) * (pow(spot, 48.0) * 0.6 + pow(spot, 9.0) * 0.06) + vFur * pow(spot, 7.0) * 0.05 * (1.0 + strand * 2.0));
      // 白毛太亮的地方收一點，才看得到毛流
      outgoingLight -= max(outgoingLight - 0.8, 0.0) * 0.45 * vFur;
      #include <opaque_fragment>`;

/** 家具：vStuff 是 stuff.ts 的 STUFF，0 木頭和一般、1 布、2 金屬、3 地毯。貼圖只讀一次，布和木頭看不同的地方 */
const SOLID = `
      vec3 worldNormal = inverseTransformDirection(normal, viewMatrix);
      vec3 c = diffuseColor.rgb;
      // 木頭的顏色：紅比綠多、綠比藍多，又不會太亮太鮮豔
      float ratio = c.g / max(c.r, 0.01);
      float wood = smoothstep(0.28, 0.38, ratio) * (1.0 - smoothstep(0.62, 0.74, ratio)) * (1.0 - smoothstep(0.55, 0.75, c.b / max(c.g, 0.01))) * (1.0 - smoothstep(0.78, 0.98, c.r)) * smoothstep(0.02, 0.06, c.r);
      float isCloth = step(0.5, vStuff) - step(1.5, vStuff);
      float isMetal = step(1.5, vStuff) - step(2.5, vStuff);
      float isPile = step(2.5, vStuff) - step(4.5, vStuff);
      float isWoven = isCloth + isPile;
      vec3 facet = abs(normalize(cross(dFdx(vHere), dFdy(vHere))));
      vec2 lay = facet.y > 0.62 ? vHere.xz : facet.x > facet.z ? vHere.zy : vHere.xy;
      vec2 along = abs(worldNormal.y) > 0.6 ? vWorld.xz : vec2(vWorld.y, vWorld.x + vWorld.z);
      vec4 detail = texture2D(uDetail, isWoven > 0.5 ? lay * (isPile > 0.5 ? 0.62 : vStuff > 1.2 ? 2.7 : 1.05) : along * vec2(0.22, 1.15) + vWorld.y * 0.13);
      outgoingLight *= 1.0 + (detail.g - 0.5) * 0.42 * wood * (1.0 - isMetal) * (1.0 - isWoven);
      // 布：一格一格的織紋，沒有亮點，邊上一圈絨毛的柔光；地毯的織紋粗一點
      outgoingLight *= 1.0 + (detail.b - 0.45) * (0.34 * isCloth + 0.46 * isPile);
      outgoingLight *= mix(vec3(0.70, 0.64, 0.72), vec3(1.0), smoothstep(-0.02, 0.32, vWorld.y + step(0.9, worldNormal.y)));
      outgoingLight *= mix(vec3(0.76, 0.68, 0.76), vec3(1.0), smoothstep(-0.9, 0.1, worldNormal.y));
      float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
      outgoingLight += outgoingLight * rim * (0.4 + isCloth * 0.9) + vec3(0.09, 0.075, 0.08) * rim * isCloth;
      // 金屬：像鏡子一樣映出上面亮、中間一道暗、下面有地板的反光，再加一個亮點
      if (isMetal > 0.5) {
        vec3 view = normalize(vViewPosition);
        #if NUM_DIR_LIGHTS > 0
          vec3 sun = directionalLights[0].direction;
          float power = clamp(dot(directionalLights[0].color, vec3(0.13)), 0.0, 1.0);
        #else
          vec3 sun = view;
          float power = 0.5;
        #endif
        float sky = inverseTransformDirection(reflect(-view, normal), viewMatrix).y;
        // 平的檯面整片朝上，不要整塊變白；加一點拉絲的紋路
        float flatTop = smoothstep(0.93, 0.995, worldNormal.y);
        float mirror = mix(mix(0.62, 1.42, smoothstep(0.05, 0.55, sky)), 0.9 + detail.g * 0.26, flatTop) + 0.4 * (1.0 - smoothstep(0.0, 0.5, abs(sky + 0.55)));
        float spot = saturate(dot(normal, normalize(normalize(sun + vec3(0.0, 0.0, uFront)) + view)));
        outgoingLight = outgoingLight * mirror + mix(c, vec3(1.0), 0.55) * power * (pow(spot, 70.0) * 0.95 + pow(spot, 12.0) * 0.16);
      }
      ${WALLS}
      #include <opaque_fragment>`;

/** 玻璃：正面看得透，邊緣比較實，加一點天光和亮點 */
const GLASS = `${SUNLIT}
      float edge = pow(1.0 - facing, 2.0);
      float sky = inverseTransformDirection(reflect(-view, normal), viewMatrix).y;
      outgoingLight = outgoingLight * 0.9 + vec3(0.95, 0.99, 1.0) * power * (edge * 0.35 + smoothstep(0.45, 0.62, sky) * (1.0 - smoothstep(0.78, 0.9, sky)) * 0.22 + pow(spot, 80.0));
      diffuseColor.a = clamp(0.3 + edge * 0.6 + pow(spot, 80.0), 0.0, 0.95);
      #include <opaque_fragment>`;

export type Look = 'solid' | 'glaze' | 'fur' | 'glass';
/** 家具和店面共用的材質：木頭加木紋，朝下和貼近地面的地方暗一點，輪廓邊柔一點。eaten 是給正在吃的餐點用的 */
export function solidMaterial(look: Look = 'solid', eaten?: Eaten): THREE.Material {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: look === 'fur' ? 0.95 : look === 'glass' ? 0.2 : 0.62, metalness: 0, ...(look === 'glass' && { transparent: true, depthWrite: false }), ...(eaten && { side: THREE.DoubleSide }) });
  material.onBeforeCompile = (shader: Shader) => {
    shader.uniforms.uDetail = DETAIL;
    if (look === 'solid' || look === 'glass') stirShader(shader);
    const rows = look === 'solid' || look === 'glass';
    shader.vertexShader = insert(shader.vertexShader, 'void main() {', 'varying vec3 vWorld;\nvoid main() {');
    shader.vertexShader = insert(shader.vertexShader, '#include <begin_vertex>', `vWorld = (modelMatrix * ${rows ? 'home * ' : ''}vec4(position, 1.0)).xyz;\n#include <begin_vertex>`);
    if (look === 'solid') shader.vertexShader = insert(shader.vertexShader, 'void main() {', 'attribute float stuff;\nvarying float vStuff;\nvarying vec3 vHere;\nvoid main() {\n vHere = position; vStuff = stuff;');
    else shader.vertexShader = insert(shader.vertexShader, 'void main() {', `varying vec3 vHere;${look === 'fur' ? '\nattribute float fur;\nvarying float vFur;\nvarying vec3 vGrow;' : ''}\nvoid main() {\n vHere = position;${look === 'fur' ? '\n vFur = fur; vGrow = normal;' : ''}`);
    let out = insert(shader.fragmentShader, 'void main() {', 'uniform sampler2D uDetail;\nvarying vec3 vWorld;\nvoid main() {');
    shader.uniforms.uFront = FRONT;
    if (look === 'solid') out = insert(out, 'void main() {', `uniform float uFront;\nvarying float vStuff;\nvarying vec3 vHere;${SKYLIGHT}\nvoid main() {`);
    else {
      out = insert(out, 'void main() {', `uniform float uFront;\nvarying vec3 vHere;${look === 'fur' ? '\nvarying float vFur;\nvarying vec3 vGrow;' : ''}${NOISE}\nvoid main() {`);
    }
    if (eaten) {
      Object.assign(shader.uniforms, { uHow: eaten.how, uFrom: eaten.from, uSway: eaten.sway, uSoft: eaten.soft });
      shader.vertexShader = insert(shader.vertexShader, 'void main() {', 'attribute float food;\nuniform vec4 uSway;\nuniform vec4 uSoft;\nvarying float vFood;\nvoid main() {\n vFood = food;');
      shader.vertexShader = insert(shader.vertexShader, '#include <begin_vertex>', `#include <begin_vertex>${QUIVER}`);
      out = insert(out, 'void main() {', 'uniform vec4 uHow;\nuniform vec3 uFrom;\nvarying float vFood;\nvoid main() {');
      out = insert(out, '#include <color_fragment>', `#include <color_fragment>${BITES}`);
    }
    out = insert(out, '#include <opaque_fragment>', { solid: SOLID, glaze: GLAZE, fur: FUR, glass: GLASS }[look]);
    shader.fragmentShader = out;
  };
  material.customProgramCacheKey = () => (eaten ? `${look}-eaten` : look);
  return material;
}
