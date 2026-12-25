// 店裡的地板：磚縫和木板縫凹下去，光滑的地方映出天窗和吧台，地毯有厚度和織紋。
// 地板的圖照舊由各款裝潢畫；這裡只負責光影，多讀一張很小的圖（哪裡鋪了地毯）。
import * as THREE from 'three';
import { DETAIL, insert } from './finish.ts';
import { SKYLIGHT } from './surfaces.ts';

export interface Ground {
  /** 多亮：磁磚大約 0.8、打蠟的木地板 0.5、石頭和榻榻米接近 0 */
  gloss: number;
  /** 縫有多深 */
  bump: number;
  /** 一塊磚或一條木板多大；每塊反光的角度會差一點點，看得出是一塊一塊的 */
  tile?: readonly [number, number];
}

export interface GroundPlan extends Ground {
  size: readonly [number, number];
  /** 廚房的小方磚鋪到哪裡 */
  kitchen: number;
  /** 吧台正面在哪裡、多高，和每一座的左右範圍與顏色 */
  front: number;
  height: number;
  bars: readonly { left: number; right: number; color: THREE.Color }[];
}

export function groundMaterial(map: THREE.Texture, rugs: THREE.Texture, { gloss, bump, tile = [0, 0], size, kitchen, front, height, bars }: GroundPlan): THREE.Material {
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.62 - gloss * 0.2 });
  const [a, b] = bars;
  const tint = ({ r, g, b: blue }: THREE.Color) => ({ value: new THREE.Vector3(r, g, blue) });
  const uniforms = {
    uDetail: DETAIL,
    uRugs: { value: rugs },
    uGround: { value: new THREE.Vector4(gloss, bump, kitchen, height) },
    uTile: { value: new THREE.Vector4(tile[0], tile[1], size[0], size[1]) },
    uBars: { value: new THREE.Vector4(a!.left, a!.right, b!.left, b!.right) },
    uFrontZ: { value: front },
    uBarA: tint(a!.color),
    uBarB: tint(b!.color),
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = insert(shader.vertexShader, 'void main() {', 'varying vec3 vWorld;\nvoid main() {\n vWorld = (modelMatrix * vec4(position, 1.0)).xyz;');
    let out = insert(shader.fragmentShader, 'void main() {', `uniform sampler2D uDetail, uRugs;
      uniform vec4 uGround, uTile, uBars;
      uniform vec3 uBarA, uBarB;
      uniform float uFrontZ;
      varying vec3 vWorld;
      ${SKYLIGHT}
      const vec3 LUMA = vec3(0.3, 0.59, 0.11);
      void main() {
        float rug = 0.0, cook = 0.0, over = 0.0;
        vec2 tilt = vec2(0.0);`);
    out = insert(out, '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        cook = step(vWorld.z, uGround.z);
        vec2 meter = 1.0 / uTile.zw;
        rug = texture2D(uRugs, vMapUv).a * (1.0 - cook);
        // 太陽從後面偏右照過來，地毯的影子往左前方落
        over = texture2D(uRugs, vMapUv + vec2(0.035, 0.045) * meter).a * (1.0 - cook);
        // 深色的縫當成凹下去的溝，兩邊的亮暗就會不一樣
        float here = dot(diffuseColor.rgb, LUMA);
        float right = dot(texture2D(map, vMapUv + vec2(0.013, 0.0) * meter).rgb, LUMA);
        float back = dot(texture2D(map, vMapUv + vec2(0.0, 0.013) * meter).rgb, LUMA);
        tilt = clamp(vec2(here - right, back - here), -0.22, 0.22) * uGround.y * (1.0 - rug * 0.6);
        normal = normalize(normal + (viewMatrix * vec4(tilt.x, 0.0, tilt.y, 0.0)).xyz);`);
    out = insert(out, '#include <opaque_fragment>', `
        vec3 look = normalize(vWorld - cameraPosition);
        #if NUM_DIR_LIGHTS > 0
          float day = clamp(dot(directionalLights[0].color, vec3(0.13)), 0.0, 1.0);
        #else
          float day = 0.5;
        #endif
        // 地毯：粗一點的織紋，靠邊的地方投下一圈淡淡的影子
        outgoingLight *= 1.0 + (texture2D(uDetail, vWorld.xz * 0.62).b - 0.45) * 0.30 * rug;
        outgoingLight *= 1.0 - 0.34 * clamp(over - rug, 0.0, 1.0);
        outgoingLight *= 1.0 + (cloudy(vWorld.xz * 1.1) - 0.5) * 0.07;
        // 每一塊磚的反光角度差一點點
        vec2 brick = cook > 0.5 ? vec2(0.4) : uTile.xy;
        vec2 id = brick.x > 0.0 ? floor(vWorld.xz / brick) : vec2(0.0);
        vec2 wobble = (vec2(speck(id), speck(id + 41.0)) - 0.5) * 0.07 + tilt * 0.8;
        vec3 r = normalize(vec3(look.x + wobble.x, max(0.05, -look.y), look.z + wobble.y));
        float gloss = mix(uGround.x, 0.85, cook) * (1.0 - rug);
        float seen = 0.34 + 0.66 * pow(1.0 - saturate(-look.y), 3.0);
        // 淺色的地板本來就很亮，再加光花紋會被洗掉
        float room = 1.0 - 0.72 * smoothstep(0.35, 0.95, dot(outgoingLight, LUMA));
        outgoingLight += vec3(1.0, 0.97, 0.9) * day * skylight(vWorld, r) * seen * gloss * 0.62 * room;
        // 吧台的倒影：從地板往後反射，打到吧台正面的地方
        float go = (vWorld.z - uFrontZ) / max(0.05, -r.z);
        if (go > 0.0 && r.z < 0.0) {
          vec3 hit = vWorld + r * go;
          float fade = (1.0 - smoothstep(uGround.w * 0.55, uGround.w, hit.y)) * gloss * seen * 1.5;
          vec2 inside = smoothstep(vec2(-0.06), vec2(0.06), min(vec2(hit.x - uBars.x, hit.x - uBars.z), vec2(uBars.y - hit.x, uBars.w - hit.x)));
          float light = dot(outgoingLight, LUMA) / max(0.05, dot(diffuseColor.rgb, LUMA));
          outgoingLight = mix(outgoingLight, uBarA * light * 1.25, inside.x * fade);
          outgoingLight = mix(outgoingLight, uBarB * light * 1.25, inside.y * fade);
        }
        #include <opaque_fragment>`);
    shader.fragmentShader = out;
  };
  material.customProgramCacheKey = () => 'ground';
  return material;
}

/** 在木板上畫木紋；沿著長的那一邊 */
export function woodGrain(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number, color = 'rgba(110, 62, 28, .2)'): void {
  const dice = (i: number): number => {
    const v = Math.sin((seed + i) * 91.7 + 3.1) * 43758.5453;
    return v - Math.floor(v);
  };
  const [long, short] = [Math.max(w, h), Math.min(w, h)];
  const across = w >= h;
  const to = (a: number, b: number): [number, number] => (across ? [x + a, y + b] : [x + b, y + a]);
  ctx.strokeStyle = color;
  for (let k = 0; k < 4; k++) {
    const b = short * (0.14 + k * 0.2 + dice(k) * 0.12);
    const from = long * dice(k + 10) * 0.35;
    const until = long * (0.62 + dice(k + 20) * 0.36);
    const bend = short * (dice(k + 30) - 0.5) * 0.22;
    ctx.lineWidth = 0.006 + dice(k + 40) * 0.01;
    ctx.beginPath();
    ctx.moveTo(...to(from, b));
    ctx.bezierCurveTo(...to(from + (until - from) * 0.35, b + bend), ...to(from + (until - from) * 0.65, b - bend), ...to(until, b));
    ctx.stroke();
  }
  // 偶爾一個木節
  if (dice(50) < 0.3) {
    const [kx, ky] = to(long * (0.25 + dice(51) * 0.5), short * (0.3 + dice(52) * 0.4));
    for (const r of [0.045, 0.026]) {
      ctx.lineWidth = 0.008;
      ctx.beginPath();
      ctx.ellipse(kx, ky, across ? r * 1.7 : r, across ? r : r * 1.7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
