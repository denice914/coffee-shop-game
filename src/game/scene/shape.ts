// 用基本形狀拼出模型。同一個 Shape 的零件會合併成一個網格，顏色存在頂點上，手機畫起來才快。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type Vec = [number, number, number];

export interface Place {
  at?: Vec;
  rot?: Vec;
  scale?: Vec;
}

export class Shape {
  private readonly parts: THREE.BufferGeometry[] = [];

  add(geometry: THREE.BufferGeometry, color: string, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] }: Place = {}): this {
    const part = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    part.deleteAttribute('uv');
    part.applyMatrix4(matrix(at, rot, scale));
    const { r, g, b } = new THREE.Color(color);
    const count = part.attributes.position!.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
    part.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    this.parts.push(part);
    return this;
  }

  /** 圓角方塊；at 是底面中心。 */
  box(w: number, h: number, d: number, color: string, place: Place = {}, radius = 0.04): this {
    const r = Math.min(radius, Math.min(w, h, d) * 0.49);
    const g = r <= 0.02 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, r < 0.06 ? 1 : 2, r);
    return this.add(g.translate(0, h / 2, 0), color, place);
  }

  /** 橢圓球；at 是中心。 */
  ball(rx: number, ry: number, rz: number, color: string, place: Place = {}, detail = 14): this {
    return this.add(new THREE.SphereGeometry(1, detail, Math.ceil(detail * 0.65)), color, { ...place, scale: [rx, ry, rz] });
  }

  /** 圓柱或圓台；at 是底面中心。 */
  tube(top: number, bottom: number, h: number, color: string, place: Place = {}, segments = 16): this {
    return this.add(new THREE.CylinderGeometry(top, bottom, h, segments).translate(0, h / 2, 0), color, place);
  }

  ring(radius: number, thickness: number, color: string, place: Place = {}, arc = Math.PI * 2): this {
    return this.add(new THREE.TorusGeometry(radius, thickness, 8, 24, arc), color, place);
  }

  /** 把另一個 Shape 整組放進來，保留原本顏色。 */
  put(other: Shape, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] }: Place = {}): this {
    const m = matrix(at, rot, scale);
    for (const part of other.parts) this.parts.push(part.clone().applyMatrix4(m));
    return this;
  }

  get empty(): boolean {
    return this.parts.length === 0;
  }

  geometry(): THREE.BufferGeometry {
    return mergeGeometries(this.parts);
  }

  mesh(material: THREE.Material = solid): THREE.Mesh {
    const mesh = new THREE.Mesh(this.geometry(), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/** 一張貼圖畫成的平面，at 是底邊中心；cutout 讓沒畫到的地方透空。 */
export function picture(w: number, h: number, at: Vec, pw: number, ph: number, draw: Draw, rot: Vec = [0, 0, 0], cutout = false): THREE.Mesh {
  const map = paint(pw, ph, (ctx) => draw(ctx, pw, ph));
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0),
    new THREE.MeshStandardMaterial({ map, roughness: 0.8, ...(cutout && { alphaTest: 0.5 }) }),
  );
  mesh.position.set(...at);
  mesh.rotation.set(...rot);
  return mesh;
}

export const HAND = '"PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif';

function matrix(at: Vec, rot: Vec, scale: Vec): THREE.Matrix4 {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    new THREE.Vector3(...scale),
  );
}

export const solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });

export function paint(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
