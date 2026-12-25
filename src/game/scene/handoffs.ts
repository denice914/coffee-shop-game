// 東西經過手的那一小段路：盤子從托盤滑到桌上、零錢放到桌上、商品放回貨架、髒盤子送進廚房。
// 只影響畫面；規則早就算好了，這裡只是讓它看起來是有人拿著、放下去的。
import * as THREE from 'three';
import type { Thing } from './chores.ts';
import { heldMesh } from './toolbelt.ts';

type Spot = readonly [x: number, y: number, z: number];

interface Hop {
  object: THREE.Object3D;
  from: THREE.Vector3;
  to: THREE.Vector3;
  start: number;
  seconds: number;
  arc: number;
  spin: number;
  size: number;
  /** 到了之後：原本就在場景裡的留著，臨時做的拿掉 */
  keep: boolean;
  then: (() => void) | undefined;
}

export class Handoffs extends THREE.Group {
  private hops: Hop[] = [];
  private time = 0;

  /** 場景裡本來就有的東西（桌上的盤子），從手邊滑到它該在的地方 */
  land(object: THREE.Object3D, from: Spot, seconds = 0.42, arc = 0.13, wait = 0, then?: () => void): void {
    const now = this.hops.find((h) => h.object === object);
    const to = now ? now.to : object.position.clone();
    if (now) this.hops.splice(this.hops.indexOf(now), 1);
    this.hops.push({ object, from: new THREE.Vector3(...from), to, start: this.time + wait, seconds, arc, spin: 0, size: object.scale.x, keep: true, then });
    object.position.set(...from);
  }

  /** 臨時做一個小東西丟過去，到了就收掉 */
  toss(id: Thing['id'], from: Spot, to: Spot, { seconds = 0.45, arc = 0.35, spin = 0, size = 1, wait = 0, then }: { seconds?: number; arc?: number; spin?: number; size?: number; wait?: number; then?: () => void } = {}): void {
    const object = heldMesh(id);
    object.scale.setScalar(size);
    object.visible = wait <= 0;
    this.add(object);
    this.hops.push({ object, from: new THREE.Vector3(...from), to: new THREE.Vector3(...to), start: this.time + wait, seconds, arc, spin, size, keep: false, then });
  }

  update(time: number): void {
    this.time = time;
    if (this.hops.length === 0) return;
    const done: Hop[] = [];
    for (const hop of this.hops) {
      const { object, from, to, start, seconds, arc, spin, size, keep } = hop;
      const k = Math.min(1, Math.max(0, (time - start) / seconds));
      if (time >= start) object.visible = true;
      const e = k * k * (3 - 2 * k);
      object.position.lerpVectors(from, to, e);
      object.position.y += Math.sin(k * Math.PI) * arc;
      if (spin) object.rotation.y = e * spin;
      // 放下去的時候輕輕壓一下
      if (keep) {
        const land = k > 0.8 ? Math.sin(((k - 0.8) / 0.2) * Math.PI) * 0.08 : 0;
        object.scale.set(size * (1 + land), size * (1 - land * 1.6), size * (1 + land));
      }
      if (k >= 1) done.push(hop);
    }
    if (done.length === 0) return;
    this.hops = this.hops.filter((h) => !done.includes(h));
    for (const { object, size, keep, then } of done) {
      if (keep) object.scale.setScalar(size);
      else this.remove(object);
      then?.();
    }
  }

  /** 換店面：桌子都重做了，飛到一半的不要了 */
  drop(): void {
    for (const { object, keep } of this.hops) if (!keep) this.remove(object);
    this.hops = [];
  }
}
