// 店面本身的質感：灰泥牆、磚牆、磁磚、木板、鬆餅格、亮亮的檯面。
// 零件用 Shape.as() 標是哪一種；紋路都在著色器裡算，不用多做模型，也不用多載圖片。

/** 寫進頂點裡的編號，接在 stuff.ts 的 STUFF 後面 */
export const SURFACES = {
  /** 手抹的灰泥，摸起來粗粗的 */
  plaster: 5,
  brick: 6,
  /** 亮面小方磚 */
  tile: 7,
  /** 一片片直的木板 */
  board: 8,
  /** 只有木紋、沒有接縫，橫的 */
  grain: 9,
  waffle: 10,
  /** 磨亮的檯面 */
  polish: 11,
  /** 大片玻璃 */
  pane: 12,
  /** 粗石頭，有小坑洞 */
  stone: 13,
} as const;
export type Surface = keyof typeof SURFACES;

/** 從上面照下來的一格格天窗；光滑的地板和檯面會映出來，鏡頭一動就跟著滑過去 */
export const SKYLIGHT = `
      float skylight(vec3 p, vec3 r) {
        vec2 at = p.xz + r.xz * (7.0 - p.y) / max(r.y, 0.2);
        vec2 cell = abs(fract(at * vec2(0.19, 0.24) + 0.3) - 0.5);
        vec2 k = smoothstep(vec2(0.40), vec2(0.27), cell);
        // 窗框的十字
        k *= 0.65 + 0.35 * smoothstep(vec2(0.0), vec2(0.045), cell);
        return k.x * k.y;
      }
      float speck(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float cloudy(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(speck(i), speck(i + vec2(1, 0)), f.x), mix(speck(i + vec2(0, 1)), speck(i + vec2(1, 1)), f.x), f.y);
      }`;

/** 接在家具材質後面：vStuff 大於 4.5 的零件。wide 是一格畫面在牆上有多寬，太遠就讓細線淡掉，不會閃 */
export const WALLS = `
      if (vStuff > 4.5) {
        bool flatOn = facet.y > 0.62;
        vec2 at = flatOn ? vWorld.xz : vec2(facet.x > facet.z ? vWorld.z : vWorld.x, vWorld.y);
        float wide = max(fwidth(at.x), fwidth(at.y));
        float near = 1.0 - smoothstep(0.008, 0.035, wide);
        vec3 look = normalize(vWorld - cameraPosition);
        #if NUM_DIR_LIGHTS > 0
          float day = clamp(dot(directionalLights[0].color, vec3(0.13)), 0.0, 1.0);
        #else
          float day = 0.5;
        #endif
        if (vStuff < 5.5) {
          // 灰泥：大片的濃淡，加一點抹刀的痕跡
          float patchy = cloudy(at * 1.7) * 0.6 + cloudy(at * vec2(5.0, 9.0) + 7.0) * 0.4;
          outgoingLight *= 0.95 + patchy * 0.10 + (cloudy(at * 46.0) - 0.5) * 0.07 * near;
        } else if (vStuff < 7.5) {
          bool glazed = vStuff > 6.5;
          vec2 size = glazed ? vec2(0.2) : vec2(0.34, 0.135);
          vec2 g = at / size;
          if (!glazed) g.x += 0.5 * mod(floor(g.y), 2.0);
          vec2 id = floor(g), f = fract(g);
          vec2 rim = min(f, 1.0 - f) * size;
          float gap = max(0.006, wide * 0.7);
          float whole = smoothstep(gap, gap + 0.008 + wide * 0.5, min(rim.x, rim.y));
          float tone = speck(id) - 0.5;
          // 上緣亮、下緣暗，看起來才會一塊一塊凸出來
          float lip = smoothstep(0.03, 0.0, (1.0 - f.y) * size.y) - smoothstep(0.03, 0.0, f.y * size.y);
          float body = glazed ? 1.0 + tone * 0.07 : 1.0 + tone * 0.15 + (cloudy(at * 60.0) - 0.5) * 0.16 * near;
          vec3 mortar = glazed ? outgoingLight * 0.86 : mix(outgoingLight * 0.8, vec3(dot(outgoingLight, vec3(0.33))) * vec3(1.04, 0.99, 0.95), 0.35);
          outgoingLight = mix(mortar, outgoingLight * (body + lip * 0.10 * near), whole);
          if (glazed) {
            float streak = smoothstep(0.18, 0.0, abs(f.x + f.y * 0.6 - 0.62 - tone * 0.3)) * step(0.45, f.y);
            outgoingLight += vec3(1.0, 0.98, 0.95) * whole * day * (streak * 0.16 + 0.04);
          }
        } else if (vStuff < 9.5) {
          bool planks = vStuff < 8.5;
          float size = 0.3;
          float id = floor(at.x / size), f = fract(at.x / size);
          vec2 way = planks ? vec2(at.y * 0.21 + speck(vec2(id, 3.0)), at.x * 1.5) : vec2(at.x * 0.21 + floor(at.y * 3.4) * 0.37, at.y * 1.5);
          float line = texture2D(uDetail, way).g - 0.5;
          outgoingLight *= 1.0 + line * 0.34;
          if (planks) {
            float rim = min(f, 1.0 - f) * size;
            float gap = max(0.004, wide * 0.6);
            outgoingLight *= (1.0 + (speck(vec2(id, 9.0)) - 0.5) * 0.12) * mix(0.66, 1.0, smoothstep(gap, gap + 0.008 + wide * 0.5, rim));
            outgoingLight *= 1.0 + 0.10 * smoothstep(0.025, 0.008, f * size) * near;
          }
        } else if (vStuff < 10.5) {
          vec2 f = fract(at / 0.115);
          vec2 rim = min(f, 1.0 - f);
          float pit = smoothstep(0.14, 0.24, min(rim.x, rim.y));
          float slope = (smoothstep(0.16, 0.30, f.y) - smoothstep(0.70, 0.84, f.y));
          outgoingLight *= mix(vec3(1.04), vec3(0.93, 0.87, 0.80), pit) * (1.0 + (f.y - 0.5) * -0.12 * slope * near);
        } else if (vStuff < 11.5) {
          // 檯面：朝上的那面映出天窗，邊邊有一條亮線
          if (worldNormal.y > 0.9) {
            vec3 r = vec3(look.x, abs(look.y), look.z);
            float seen = 0.3 + 0.7 * pow(1.0 - saturate(-look.y), 3.0);
            outgoingLight *= 1.0 + (cloudy(at * vec2(3.0, 26.0)) - 0.5) * 0.05;
            outgoingLight += vec3(1.0, 0.97, 0.92) * day * skylight(vWorld, r) * seen * 0.42 * (1.0 - 0.7 * smoothstep(0.35, 0.95, dot(outgoingLight, vec3(0.33))));
          } else outgoingLight += outgoingLight * 0.16 * smoothstep(0.35, 0.9, worldNormal.y) + outgoingLight * 0.08;
        } else if (vStuff < 12.5) {
          // 玻璃：斜斜的兩道反光，隨鏡頭移動
          float d = at.x + at.y * 0.55 - look.x * 2.2 + cameraPosition.x * 0.12;
          float s = fract(d * 0.42);
          float streak = smoothstep(0.10, 0.16, s) * smoothstep(0.34, 0.28, s) + 0.6 * smoothstep(0.40, 0.42, s) * smoothstep(0.48, 0.45, s);
          outgoingLight += vec3(0.95, 1.0, 1.0) * day * streak * 0.13;
        } else {
          float pits = smoothstep(0.24, 0.05, cloudy(at * 21.0)) * near;
          outgoingLight *= 0.93 + cloudy(at * 6.0) * 0.14 + (cloudy(at * 55.0) - 0.5) * 0.12 * near - pits * 0.22;
        }
      }`;
