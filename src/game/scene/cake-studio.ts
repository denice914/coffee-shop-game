// 做蛋糕的小舞台：蛋糕放在轉盤上，站在畫面左邊，可以左右拖著轉；加東西時會彈一下。
import * as THREE from 'three';
import type { Cake } from '../cakes.ts';
import { cakeShape } from './cake.ts';
import { ring } from './parts.ts';
import { Shape, glaze, solid } from './shape.ts';

/** 蛋糕中心在畫面寬度的哪裡 */
const CENTER = 0.18;
const FOV = 24;
/** 新做好的蛋糕彈跳幾秒 */
const POP = 0.45;

export class CakeStudio {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 2, 0.5, 40);
  private readonly table = new THREE.Group();
  private readonly flame = new THREE.MeshStandardMaterial({ color: '#fff0b8', emissive: '#ffb02e', emissiveIntensity: 1.6 });
  private meshes: THREE.Mesh[] = [];
  private angle = 0.3;
  private popAt = -9;
  private height = 0.5;

  constructor(environment: THREE.Texture | null) {
    this.scene.background = new THREE.Color('#e9b9a6');
    this.scene.environment = environment;
    this.scene.environmentIntensity = 0.16;
    const sun = new THREE.DirectionalLight('#fff0d8', 1.45);
    sun.position.set(2, 4, 3.4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.01;
    Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.4, bottom: -0.8, near: 1, far: 10 });

    // 木桌、磁磚牆和掛著的工具
    const s = new Shape().box(12, 0.12, 2.6, '#d99a5b', { at: [2, -0.2, 0.2] }, 0.02).box(12, 5, 0.1, '#d99a86', { at: [2, -0.4, -1.2] }, 0);
    for (let i = 0; i < 9; i++) s.box(12, 0.012, 0.012, '#c2834a', { at: [2, -0.08, -0.9 + i * 0.26] }, 0);
    for (let x = -4; x < 9; x++) for (let y = 0; y < 5; y++) s.box(0.46, 0.46, 0.03, (x + y) % 2 ? '#f0c9b8' : '#e8a9b4', { at: [x * 0.5, y * 0.5 - 0.1, -1.14] }, 0.03);
    s.tube(0.018, 0.018, 1.7, '#b9763a', { at: [0.85, 1.55, -1], rot: [0, 0, Math.PI / 2] }, 8);
    s.tube(0.055, 0.055, 0.42, '#e8b87a', { at: [-0.5, 1.02, -1] }, 12).tube(0.02, 0.02, 0.6, '#c2834a', { at: [-0.5, 0.93, -1] }, 8);
    s.ball(0.075, 0.13, 0.05, '#cfd6e2', { at: [0.45, 1.12, -1] }, 10).tube(0.018, 0.018, 0.28, '#ff8fb0', { at: [0.45, 1.24, -1] }, 8);
    // 轉盤
    const wheel = new Shape().tube(0.62, 0.66, 0.05, '#ffffff', { at: [0, -0.05, 0] }, 40).tube(0.2, 0.3, 0.05, '#ffb3cb', { at: [0, -0.09, 0] }, 24);
    ring(16, (a) => wheel.ball(0.02, 0.014, 0.02, '#ffb3cb', { at: [Math.cos(a) * 0.6, 0.002, Math.sin(a) * 0.6] }, 7));
    this.table.add(wheel.mesh(solid));
    this.scene.add(sun, sun.target, new THREE.HemisphereLight('#fff6ff', '#ffb9a0', 0.62), s.mesh(solid), this.table);
  }

  show(cake: Cake, time: number): void {
    this.close();
    const { s, glow, height } = cakeShape(cake);
    this.meshes = [s.mesh(glaze)];
    if (!glow.empty) this.meshes.push(new THREE.Mesh(glow.geometry(), this.flame));
    this.table.add(...this.meshes);
    this.height = height;
    this.popAt = time;
  }

  turn(dx: number): void {
    this.angle += dx * 0.012;
  }

  close(): void {
    for (const mesh of this.meshes) {
      this.table.remove(mesh);
      mesh.geometry.dispose();
    }
    this.meshes = [];
  }

  render(renderer: THREE.WebGLRenderer, width: number, height: number, time: number): void {
    const { camera, table } = this;
    camera.aspect = width / height;
    camera.position.set(0, 1.62, 4.1);
    camera.lookAt(new THREE.Vector3(0, 0.4 + this.height * 0.08, 0));
    // 把整個畫面往左推，右邊留給選單
    camera.setViewOffset(width, height, width * (0.5 - CENTER), 0, width, height);
    camera.updateProjectionMatrix();
    table.rotation.y = this.angle + Math.sin(time * 0.5) * 0.12;
    const k = Math.min(1, (time - this.popAt) / POP);
    const jump = Math.sin(k * Math.PI) * 0.07 * (1 - k * 0.4);
    for (const mesh of this.meshes) mesh.scale.set(1 - jump * 0.5, 1 + jump, 1 - jump * 0.5);
    this.flame.emissiveIntensity = 1.4 + Math.sin(time * 11) * 0.25;
    renderer.render(this.scene, camera);
  }
}
