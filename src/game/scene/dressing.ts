// 試衣間：換造型時顯示的小舞台，人物站在畫面左邊，可以左右拖著轉。
import * as THREE from 'three';
import type { Look } from '../outfits.ts';
import { Person, type Act, type Mood } from './people.ts';
import { Shape, solid } from './shape.ts';

/** 人物中心在畫面寬度的哪裡 */
const CENTER = 0.18;
const FOV = 24;
/** 換上新造型後擺個姿勢 */
const POSES: { act: Act; mood: Mood }[] = [
  { act: 'wave', mood: 'happy' },
  { act: 'cheer', mood: 'happy' },
  { act: 'think', mood: 'wink' },
  { act: 'dance', mood: 'smile' },
];

export class DressingRoom {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 2, 0.5, 40);
  private person: Person | null = null;
  private angle = 0.25;
  private poses = 0;
  private poseUntil = 0;

  constructor(environment: THREE.Texture | null) {
    this.scene.background = new THREE.Color('#ffdfe8');
    this.scene.environment = environment;
    this.scene.environmentIntensity = 0.3;
    const sun = new THREE.DirectionalLight('#fff0d8', 2.3);
    sun.position.set(3, 6, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1.5, near: 1, far: 16 });

    const s = new Shape()
      .tube(1.05, 1.12, 0.12, '#ffffff', { at: [0, -0.15, 0] }, 40)
      .tube(0.98, 1.0, 0.04, '#ffb3cb', { at: [0, -0.04, 0] }, 40)
      .box(16, 0.1, 10, '#f7b9cb', { at: [2, -0.25, 1] }, 0)
      .box(16, 6, 0.1, '#ffe9f0', { at: [2, -0.2, -2.6] }, 0);
    for (let i = -8; i <= 18; i++) if (i % 2) s.box(0.34, 6, 0.02, '#ffd6e2', { at: [i * 0.36, -0.2, -2.53] }, 0);
    // 舞台邊的一圈小燈和後面的布簾
    for (let i = 0; i < 18; i++) s.ball(0.035, 0.035, 0.035, '#ffd86b', { at: [Math.cos((i / 18) * Math.PI * 2) * 1.09, -0.07, Math.sin((i / 18) * Math.PI * 2) * 1.09] }, 8);
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) s.tube(0.13, 0.17, 4, i % 2 ? '#ff8fb0' : '#ff7ba1', { at: [side * (1.15 + i * 0.2), -0.2, -2.1] }, 12);
    const set = s.mesh(solid);
    this.scene.add(sun, sun.target, new THREE.HemisphereLight('#fff6ff', '#ffb9a0', 1), set);
  }

  /** 換上新造型；舊的等新的組好才拿掉，畫面不會閃。 */
  wear(look: Look, time: number): void {
    const person = new Person(look);
    const old = this.person;
    this.person = person;
    void person.ready.then(() => {
      if (old) {
        this.scene.remove(old);
        old.dispose();
      }
      if (this.person === person) this.scene.add(person);
    });
    this.poses++;
    this.poseUntil = time + 1.8;
  }

  turn(dx: number): void {
    this.angle += dx * 0.012;
  }

  close(): void {
    if (!this.person) return;
    this.scene.remove(this.person);
    this.person.dispose();
    this.person = null;
  }

  render(renderer: THREE.WebGLRenderer, width: number, height: number, time: number): void {
    const { camera, person } = this;
    camera.aspect = width / height;
    camera.position.set(0, 1.3, 6.2);
    camera.lookAt(new THREE.Vector3(0, 0.88, 0));
    // 把整個畫面往左推，右邊留給衣櫃。
    camera.setViewOffset(width, height, width * (0.5 - CENTER), 0, width, height);
    camera.updateProjectionMatrix();
    if (person) {
      person.rotation.y = this.angle;
      const pose = time < this.poseUntil ? POSES[this.poses % POSES.length]! : null;
      person.animate(time, pose ? { act: pose.act, mood: pose.mood } : { mood: 'calm' });
    }
    renderer.render(this.scene, camera);
  }
}
