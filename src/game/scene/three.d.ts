// three.js 沒有附型別，這裡只宣告用到的部分。
declare module 'three' {
  export class Vector3 {
    constructor(x?: number, y?: number, z?: number);
    x: number; y: number; z: number;
    set(x: number, y: number, z: number): this;
    copy(v: Vector3): this;
    applyQuaternion(q: Quaternion): this;
    clone(): Vector3;
    lerpVectors(a: Vector3, b: Vector3, t: number): this;
    lerp(v: Vector3, t: number): this;
    applyMatrix4(m: Matrix4): this;
    distanceTo(v: Vector3): number;
    add(v: Vector3): this;
    addScaledVector(v: Vector3, s: number): this;
    setScalar(s: number): this;
    multiplyScalar(s: number): this;
    normalize(): this;
    sub(v: Vector3): this;
    length(): number;
    applyAxisAngle(axis: Vector3, angle: number): this;
    transformDirection(m: Matrix4): this;
    toArray(): [number, number, number];
    crossVectors(a: Vector3, b: Vector3): this;
    project(camera: Camera): this;
  }
  export class Vector2 { constructor(x?: number, y?: number); x: number; y: number; set(x: number, y: number): this }
  export class Euler { constructor(x?: number, y?: number, z?: number); order: string; setFromQuaternion(q: Quaternion): this; x: number; y: number; z: number; set(x: number, y: number, z: number): this }
  export class Quaternion { invert(): this; copy(q: Quaternion): this; slerp(q: Quaternion, t: number): this; setFromEuler(e: Euler): this; setFromAxisAngle(axis: Vector3, angle: number): this; setFromUnitVectors(from: Vector3, to: Vector3): this; premultiply(q: Quaternion): this }
  export class Matrix4 { elements: number[]; copy(m: Matrix4): this; invert(): this; multiplyMatrices(a: Matrix4, b: Matrix4): this; premultiply(m: Matrix4): this; makeTranslation(x: number, y: number, z: number): this; compose(p: Vector3, q: Quaternion, s: Vector3): this; scale(s: Vector3): this }
  export class Color { getHexString(): string; constructor(c?: string | number); r: number; g: number; b: number; set(c: string | number): this; lerp(c: Color, t: number): this; getHex(): number }
  export class Box3 { constructor(min?: Vector3, max?: Vector3); min: Vector3; max: Vector3 }
  export class Ray { intersectBox(box: Box3, target: Vector3): Vector3 | null; origin: Vector3; direction: Vector3 }
  export class Raycaster { ray: Ray; setFromCamera(p: Vector2, camera: Camera): void }

  export class BufferAttribute { constructor(a: ArrayLike<number>, size: number, normalized?: boolean); count: number; itemSize: number; array: ArrayLike<number> & Iterable<number>; needsUpdate: boolean; getY(i: number): number }
  export class Float32BufferAttribute extends BufferAttribute { constructor(a: ArrayLike<number>, size: number) }
  export class Vector4 { constructor(x?: number, y?: number, z?: number, w?: number); x: number; y: number; z: number; w: number; set(x: number, y: number, z: number, w: number): this }
  export class BufferGeometry {
    type: string;
    userData: Record<string, unknown>;
    index: BufferAttribute | null;
    parameters?: unknown;
    groups?: { start: number; count: number }[];
    attributes: Record<string, BufferAttribute>;
    toNonIndexed(): BufferGeometry;
    clone(): BufferGeometry;
    deleteAttribute(name: string): this;
    setAttribute(name: string, a: BufferAttribute): this;
    setIndex(a: BufferAttribute | number[]): this;
    computeVertexNormals(): void;
    morphAttributes: Record<string, BufferAttribute[]>;
    morphTargetsRelative: boolean;
    applyMatrix4(m: Matrix4): this;
    dispose(): void;
    translate(x: number, y: number, z: number): this;
    rotateZ(a: number): this;
    boundingSphere: Sphere | null;
    computeBoundingSphere(): void;
    boundingBox: Box3 | null;
    computeBoundingBox(): void;
  }
  export class Sphere { constructor(center?: Vector3, radius?: number); center: Vector3; radius: number; clone(): Sphere }
  export class BoxGeometry extends BufferGeometry { constructor(w: number, h: number, d: number, wide?: number, high?: number, deep?: number) }
  export class PlaneGeometry extends BufferGeometry { constructor(w: number, h: number) }
  export class CircleGeometry extends BufferGeometry { constructor(r: number, seg?: number) }
  export class SphereGeometry extends BufferGeometry {
    constructor(r?: number, w?: number, h?: number, phiStart?: number, phiLength?: number, thetaStart?: number, thetaLength?: number);
  }
  export class CylinderGeometry extends BufferGeometry { constructor(top: number, bottom: number, h: number, seg?: number, heightSeg?: number, open?: boolean, thetaStart?: number, thetaLength?: number) }
  export class CapsuleGeometry extends BufferGeometry { constructor(r: number, length: number, capSeg?: number, seg?: number) }
  export class ConeGeometry extends BufferGeometry { constructor(r: number, h: number, seg?: number, hSeg?: number, open?: boolean) }
  export class TorusGeometry extends BufferGeometry { constructor(r: number, tube: number, a?: number, b?: number, arc?: number) }
  export class CatmullRomCurve3 { constructor(points: Vector3[], closed?: boolean, type?: string); getPoint(t: number): Vector3; getTangent(t: number): Vector3 }
  export class TubeGeometry extends BufferGeometry { constructor(path: CatmullRomCurve3, segments?: number, radius?: number, radial?: number) }

  export class LatheGeometry extends BufferGeometry { constructor(points: Vector2[], seg?: number, phiStart?: number, phiLength?: number) }

  export class Shape {
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    bezierCurveTo(ax: number, ay: number, bx: number, by: number, x: number, y: number): this;
    quadraticCurveTo(ax: number, ay: number, x: number, y: number): this;
    holes: Path[];
  }
  export class Path {
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    bezierCurveTo(ax: number, ay: number, bx: number, by: number, x: number, y: number): this;
    quadraticCurveTo(ax: number, ay: number, x: number, y: number): this;
  }
  export class ExtrudeGeometry extends BufferGeometry { constructor(shape: Shape, options: Params) }

  export class DataTexture extends Texture { constructor(data: ArrayLike<number>, w: number, h: number, format: unknown, type: unknown) }
  export class Texture { constructor(image?: CanvasImageSource); wrapS: number; wrapT: number; colorSpace: string; anisotropy: number; minFilter: number; magFilter: number; needsUpdate: boolean; flipY: boolean; image: CanvasImageSource; repeat: Vector2; offset: Vector2; dispose(): void }
  export class TextureLoader { loadAsync(url: string): Promise<Texture> }
  export class CanvasTexture extends Texture { constructor(c: HTMLCanvasElement) }
  export class Material { alphaToCoverage: boolean; onBeforeCompile: (shader: { vertexShader: string; fragmentShader: string; uniforms: Record<string, { value: unknown }> }) => void; customProgramCacheKey: () => string; opacity: number; emissiveIntensity: number; map?: Texture | null; emissiveMap?: Texture | null; emissive?: Color; color?: Color; dispose(): void }
  type Params = Record<string, unknown>;
  export class MeshBasicMaterial extends Material { constructor(p?: Params) }
  export class MeshStandardMaterial extends Material { constructor(p?: Params) }
  export class MeshToonMaterial extends Material { constructor(p?: Params) }
  export class PointsMaterial extends Material { constructor(p?: Params); size: number }
  export class LineBasicMaterial extends Material { constructor(p?: Params) }

  export class Object3D { readonly id: number;
    parent: Object3D | null;
    matrixAutoUpdate: boolean; matrixWorldNeedsUpdate: boolean; updateMatrix(): void; layers: { mask: number };
    removeFromParent(): this;
    clear(): this;
    clone(recursive?: boolean): this;
    position: Vector3; rotation: Euler; quaternion: Quaternion; scale: Vector3; visible: boolean; matrix: Matrix4; matrixWorld: Matrix4; children: Object3D[];
    castShadow: boolean; receiveShadow: boolean; frustumCulled: boolean; renderOrder: number;
    add(...o: Object3D[]): this;
    remove(...o: Object3D[]): this;
    updateMatrixWorld(force?: boolean): void;
    addEventListener(type: 'added' | 'removed', run: () => void): void;
    worldToLocal(v: Vector3): Vector3;
    localToWorld(v: Vector3): Vector3;
    getWorldPosition(v: Vector3): Vector3;
    traverse(f: (o: Object3D) => void): void;
    lookAt(v: Vector3): void;
  }
  export class Group extends Object3D {}
  export class Points extends Object3D { constructor(g: BufferGeometry, m: Material); geometry: BufferGeometry; material: Material }
  export class LineSegments extends Object3D { constructor(g: BufferGeometry, m: Material); geometry: BufferGeometry; material: Material }
  export class Mesh extends Object3D { constructor(g: BufferGeometry, m: Material); geometry: BufferGeometry; material: Material; customDepthMaterial?: Material }
  export class MeshDepthMaterial extends Material { constructor() }
  export const RGBAFormat: unique symbol;
  export const FloatType: unique symbol;
  export class InstancedMesh extends Mesh { constructor(g: BufferGeometry, m: Material, count: number); count: number; instanceMatrix: BufferAttribute; instanceColor: BufferAttribute | null; setMatrixAt(i: number, m: Matrix4): void; setColorAt(i: number, c: Color): void; dispose(): void }
  export class Bone extends Object3D {}
  export class Skeleton { constructor(bones: Bone[], inverses?: Matrix4[]); bones: Bone[]; boneMatrices: Float32Array; dispose(): void }
  export class SkinnedMesh extends Mesh { skeleton: Skeleton; morphTargetInfluences?: number[]; boundingSphere: Sphere | null; bind(s: Skeleton, m?: Matrix4): void }
  export class Scene extends Object3D { matrixWorldAutoUpdate: boolean; background: Color | Texture | null; environment: Texture | null; environmentIntensity: number; onBeforeRender: () => void }
  export class Camera extends Object3D {}
  export class PerspectiveCamera extends Camera {
    constructor(fov: number, aspect: number, near: number, far: number);
    near: number;
    aspect: number;
    fov: number;
    far: number;
    setViewOffset(fullWidth: number, fullHeight: number, x: number, y: number, w: number, h: number): void;
    updateProjectionMatrix(): void;
  }
  export class Light extends Object3D { intensity: number; color: Color }
  export class HemisphereLight extends Light { constructor(sky: string, ground: string, i: number) }
  export class PointLight extends Light { constructor(c: string, i: number, distance?: number, decay?: number) }
  export class DirectionalLight extends Light {
    constructor(c: string, i: number);
    target: Object3D;
    shadow: {
      mapSize: { set(w: number, h: number): void }; bias: number; normalBias: number; radius: number;
      camera: { left: number; right: number; top: number; bottom: number; near: number; far: number; updateProjectionMatrix(): void };
    };
  }
  export interface RenderItem { id: number; material: Material & { id: number }; materialVariant: number; groupOrder: number; renderOrder: number; z: number }
  export class WebGLRenderer {
    constructor(p: Params);
    domElement: HTMLCanvasElement;
    shadowMap: { enabled: boolean; type: number; autoUpdate: boolean; needsUpdate: boolean };
    toneMapping: number;
    toneMappingExposure: number;
    info: { render: { calls: number; triangles: number } };
    debug: { checkShaderErrors: boolean };
    setPixelRatio(r: number): void;
    setSize(w: number, h: number, style?: boolean): void;
    render(s: Scene, c: Camera): void;
    setOpaqueSort(order: (a: RenderItem, b: RenderItem) => number): void;
    properties: { get(m: Material): { currentProgram?: { id: number } } };
    compileAsync(s: Object3D, c: Camera, target?: Scene): Promise<unknown>;
  }
  export class PMREMGenerator { constructor(r: WebGLRenderer); fromScene(s: Scene, sigma?: number): { texture: Texture }; dispose(): void }
  export const SRGBColorSpace: string;
  export const NearestFilter: number;
  export const RepeatWrapping: number;
  export const BackSide: number;
  export const DoubleSide: number;
  export const AdditiveBlending: number;
  export const NormalBlending: number;
  export const CustomBlending: number;
  export const OneFactor: number;
  export const ZeroFactor: number;
  export const PCFSoftShadowMap: number;
  export const PCFShadowMap: number;
  export const CustomToneMapping: number;
  export const ShaderChunk: Record<string, string>;
}
declare module 'three/addons/geometries/RoundedBoxGeometry.js' {
  import { BufferGeometry } from 'three';
  export class RoundedBoxGeometry extends BufferGeometry { constructor(w: number, h: number, d: number, seg: number, r: number) }
}
declare module 'three/addons/utils/BufferGeometryUtils.js' {
  import { BufferGeometry } from 'three';
  export function mergeGeometries(g: BufferGeometry[]): BufferGeometry;
}
declare module 'three/addons/environments/RoomEnvironment.js' {
  import { Scene } from 'three';
  export class RoomEnvironment extends Scene {}
}
