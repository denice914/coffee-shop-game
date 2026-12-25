// 突發小事件的畫面：飛走的氣球、迷路的小鳥、天花板滴水、滿地菜單、閃爍的壁燈、鴨子一家、電視台記者、包裹和彩虹。
// 位置跟著規則裡的 incident 走；停電、打翻和野貓的畫面在 view.ts 和 crew.ts。
import * as THREE from 'three';
import type { Incident, IncidentId } from '../incidents.ts';
import { DOOR, type Point } from '../layout.ts';
import { Person } from './people.ts';
import { Pet } from './pets.ts';
import { SHARED, Shape } from './shape.ts';
import { bow, flower, plate } from './tailor.ts';

/** 店裡地板的高度 */
const SHOP_FLOOR = 0.02;
type SceneIncident = Exclude<IncidentId, 'blackout' | 'spill' | 'stray' | 'crowd'>;
const HALF = Math.PI / 2;
const SIDES = [-1, 1] as const;
const INK = '#33262c';
const WHITE = '#ffffff';

const RAINBOW = ['#ff5a6e', '#ff9b3f', '#ffd83f', '#5fd07a', '#4fb6ff', '#6b7cff', '#b06bff'];

/** 一件事的畫面。done：null 是還在，true 處理好了，false 自己過去；age 是結束後過了幾秒。回傳 false 就收掉 */
interface Show {
  object: THREE.Object3D;
  update(inc: Incident, dt: number, time: number, done: boolean | null, age: number): boolean;
  dispose?(): void;
}

const turnTo = (object: THREE.Object3D, angle: number, dt: number) => {
  const turn = Math.atan2(Math.sin(angle - object.rotation.y), Math.cos(angle - object.rotation.y));
  object.rotation.y += turn * Math.min(1, dt * 9);
};

/** 往目標走一段；回傳有沒有在走 */
function follow(object: THREE.Object3D, to: Point, speed: number, dt: number): boolean {
  const [dx, dz] = [to.x - object.position.x, to.y - object.position.z];
  const far = Math.hypot(dx, dz);
  if (far < 0.04) return false;
  const move = Math.min(far, speed * dt);
  object.position.x += (dx / far) * move;
  object.position.z += (dz / far) * move;
  turnTo(object, Math.atan2(dx, dz), dt);
  return true;
}

// ---------- 氣球 ----------

function balloon(inc: Incident): Show {
  const s = new Shape().ball(0.26, 0.31, 0.26, '#ff5a7a', { at: [0, 0.36, 0] }, 18).tube(0.03, 0.06, 0.06, '#e03f60', { at: [0, 0.02, 0] }, 8);
  s.ball(0.06, 0.1, 0.03, '#ffd0da', { at: [-0.11, 0.48, 0.2], rot: [0, -0.4, 0.4] }, 8);
  // 貓咪臉的氣球：耳朵、眼睛和嘴
  for (const x of SIDES) {
    s.tube(0, 0.09, 0.14, '#ff5a7a', { at: [x * 0.15, 0.58, 0], rot: [0, 0, -x * 0.35] }, 4).ball(0.022, 0.03, 0.01, INK, { at: [x * 0.09, 0.4, 0.245] }, 8);
    s.ball(0.03, 0.018, 0.01, '#ff9db5', { at: [x * 0.14, 0.33, 0.225] }, 7);
  }
  s.ring(0.03, 0.007, INK, { at: [0, 0.345, 0.25], rot: [0, 0, Math.PI] }, Math.PI);
  for (let i = 0; i < 9; i++) s.tube(0.006, 0.006, 0.12, WHITE, { at: [Math.sin(i * 0.9) * 0.03, -0.1 - i * 0.11, 0], rot: [0, 0, Math.cos(i * 0.9) * 0.25] }, 4);
  const object = s.mesh();
  object.position.set(inc.x, 2.1, inc.y);
  return {
    object,
    update(_, dt, time, done, age) {
      object.rotation.set(0, Math.sin(time * 0.8) * 0.4, Math.sin(time * 1.4) * 0.12);
      if (done === null) object.position.set(inc.x + Math.sin(time * 0.9) * 0.16, 2.05 + Math.sin(time * 1.7) * 0.14, inc.y);
      // 抓到了就降到桌邊給小朋友牽著，沒抓到就飛走
      else object.position.y += done ? (1.3 - object.position.y) * Math.min(1, dt * 3) : dt * (0.6 + age * 1.6);
      return done === null || age < (done ? 9 : 3);
    },
  };
}

// ---------- 小鳥 ----------

function bird(inc: Incident): Show {
  const object = new THREE.Group();
  const s = new Shape().ball(0.14, 0.13, 0.19, '#4fb6ff', {}, 14).ball(0.11, 0.09, 0.13, '#fff4dc', { at: [0, -0.04, 0.05] }, 12).ball(0.115, 0.11, 0.11, '#4fb6ff', { at: [0, 0.12, 0.15] }, 14);
  s.tube(0, 0.03, 0.08, '#ffab2e', { at: [0, 0.11, 0.25], rot: [HALF, 0, 0] }, 6);
  for (const x of SIDES) s.ball(0.018, 0.022, 0.014, INK, { at: [x * 0.055, 0.145, 0.24] }, 8).ball(0.006, 0.007, 0.005, WHITE, { at: [x * 0.052, 0.154, 0.252] }, 5).ball(0.022, 0.013, 0.01, '#ff9db5', { at: [x * 0.085, 0.105, 0.215] }, 6);
  for (const [x, l] of [[-0.03, 0.17], [0.03, 0.2]] as const) s.box(0.04, 0.012, l, '#2f8ed8', { at: [x, 0.0, -0.24], rot: [0.25, x * 3, 0] }, 0.005);
  for (let i = 0; i < 3; i++) s.tube(0.004, 0.012, 0.07, '#2f8ed8', { at: [(i - 1) * 0.02, 0.21, 0.13], rot: [-0.5, 0, (1 - i) * 0.4] }, 5);
  object.add(s.mesh());
  const wings = SIDES.map((side) => {
    const w = new Shape();
    for (let i = 0; i < 3; i++) w.ball(0.12 - i * 0.02, 0.016, 0.075, i % 2 ? '#8fd4ff' : '#2f8ed8', { at: [side * (0.11 + i * 0.055), 0, -i * 0.045] }, 9);
    const wing = w.mesh();
    wing.position.set(side * 0.1, 0.05, 0);
    object.add(wing);
    return { wing, side };
  });
  object.position.set(inc.x, 1.5, inc.y);
  return {
    object,
    update(now, dt, time, done, age) {
      const target = done === null ? { x: now.x, y: now.y } : { x: DOOR.x - 5, y: DOOR.y };
      follow(object, target, done === null ? 2.6 : 3.4, dt);
      const height = done === null ? 1.35 + Math.sin(time * 2.2) * 0.2 : 1.6 + age * 0.9;
      object.position.y += (height - object.position.y) * Math.min(1, dt * 4);
      for (const { wing, side } of wings) wing.rotation.z = side * (0.15 + Math.sin(time * 19) * 0.75);
      return done === null || age < 2.6;
    },
  };
}

// ---------- 天花板滴水 ----------

function leak(inc: Incident): Show {
  const object = new THREE.Group();
  object.position.set(inc.x, 0, inc.y);
  const water = new THREE.MeshStandardMaterial({ color: '#7fc8ff', transparent: true, opacity: 0.8, roughness: 0.05 });
  const pool = new Shape().tube(0.3, 0.3, 0.01, '#7fc8ff', { at: [0, 0.01, 0] }, 20).tube(0.17, 0.17, 0.01, '#7fc8ff', { at: [0.28, 0.01, 0.1] }, 16).tube(0.12, 0.12, 0.01, '#7fc8ff', { at: [-0.27, 0.01, 0.12] }, 14).mesh(water);
  const drop = new Shape().ball(0.045, 0.06, 0.045, '#7fc8ff', {}, 9).tube(0, 0.03, 0.08, '#7fc8ff', { at: [0, 0.035, 0] }, 8);
  const drops = [0, 1].map(() => drop.mesh(water));
  // 藍色鐵皮水桶，桶身貼一顆星星
  const b = new Shape().tube(0.25, 0.18, 0.34, '#4f9be0', {}, 20).ring(0.25, 0.018, '#dfeaf4', { at: [0, 0.34, 0], rot: [HALF, 0, 0] }).tube(0.225, 0.225, 0.01, '#9fdcff', { at: [0, 0.25, 0] }, 18);
  for (const y of [0.08, 0.26]) b.ring(y > 0.2 ? 0.234 : 0.198, 0.01, '#dfeaf4', { at: [0, y, 0], rot: [HALF, 0, 0] });
  b.ring(0.23, 0.012, '#dfeaf4', { at: [0, 0.33, 0], rot: [-0.5, 0, 0] }, Math.PI);
  const bucket = b.mesh();
  bucket.visible = false;
  object.add(pool, bucket, ...drops);
  let born = 0;
  return {
    object,
    update(_, dt, time, done, age) {
      born += dt;
      const floor = done ? 0.27 : 0.04;
      pool.scale.setScalar(done === null ? Math.min(1, 0.3 + born * 0.08) : Math.max(0.01, pool.scale.x - dt * (done ? 1.2 : 0.4)));
      bucket.visible = done === true;
      if (done) bucket.scale.setScalar(Math.min(1, 0.4 + age * 3));
      drops.forEach((d, i) => {
        const t = (time * 0.75 + i * 0.5) % 1;
        d.position.y = Math.max(floor, 2.7 - t * t * 4.2);
        d.visible = d.position.y > floor;
      });
      return done === null || age < (done ? 12 : 2);
    },
    dispose: () => water.dispose(),
  };
}

// ---------- 滿地菜單 ----------

function menus(inc: Incident): Show {
  const object = new THREE.Group();
  object.position.set(inc.x, 0, inc.y);
  const colors = ['#ffe9b8', '#ffd0dc', '#cfeedd', '#d6e4ff'];
  const pages = Array.from({ length: 9 }, (_, i) => {
    const s = new Shape().box(0.27, 0.008, 0.36, colors[i % 4]!, {}, 0.003).box(0.22, 0.01, 0.045, '#d9447a', { at: [0, 0, -0.12] }, 0.002);
    for (let k = 0; k < 4; k++) s.box(k === 3 ? 0.12 : 0.2, 0.01, 0.014, '#9a7a6a', { at: [k === 3 ? -0.04 : 0, 0, -0.05 + k * 0.05] }, 0);
    const mesh = s.mesh();
    const a = i * 2.4;
    const r = 0.15 + Math.sqrt(i) * 0.34;
    object.add(mesh);
    return { mesh, x: Math.sin(a) * r * 1.5, z: Math.cos(a) * r * 0.75, turn: i * 1.3 };
  });
  let born = 0;
  return {
    object,
    update(_, dt, time, done, age) {
      born += dt;
      // 一開始從空中飄下來，落地後偶爾被風掀一下
      pages.forEach(({ mesh, x, z, turn }, i) => {
        const fall = Math.max(0, 1.9 - born * 0.9 - i * 0.05);
        const flap = fall > 0 ? Math.sin(time * 5 + i) * 0.5 : Math.max(0, Math.sin(time * 1.6 + i * 1.9) - 0.75) * 0.7;
        const gather = done === null ? 0 : Math.min(1, age * 1.6);
        mesh.position.set(x * (1 - gather), 0.03 + i * 0.012 + fall + gather * 0.6 * (done ? 1 : 0), z * (1 - gather));
        mesh.rotation.set(flap * (1 - gather), turn * (1 - gather), flap * 0.5 * (1 - gather));
        mesh.scale.setScalar(done !== null && age > 0.9 ? Math.max(0.01, 1 - (age - 0.9) * 3) : 1);
      });
      return done === null || age < 1.3;
    },
  };
}

// ---------- 閃爍的壁燈 ----------

function bulb(inc: Incident): Show {
  const object = new THREE.Group();
  object.position.set(0.32, 2.1, inc.y);
  const light = new THREE.MeshBasicMaterial({ color: '#fff0a8' });
  const glass = new Shape().ball(0.13, 0.13, 0.13, WHITE, { at: [0, 0.16, 0] }, 14).tube(0.06, 0.05, 0.08, WHITE, {}, 10).mesh(light);
  const s = new Shape().tube(0.062, 0.05, 0.08, '#b9c2cc', { at: [0, -0.07, 0] }, 10);
  for (const y of [-0.05, -0.02]) s.ring(0.058, 0.008, '#8b96a3', { at: [0, y, 0], rot: [HALF, 0, 0] });
  const rays = new Shape();
  for (let i = 0; i < 7; i++) rays.box(0.022, 0.09, 0.022, '#ffd84a', { at: [Math.sin((i - 3) * 0.55) * 0.26, 0.16 + Math.cos((i - 3) * 0.55) * 0.26, 0], rot: [0, 0, -(i - 3) * 0.55] }, 0.008);
  const beams = rays.mesh(new THREE.MeshBasicMaterial({ color: '#ffd84a' }));
  object.add(glass, s.mesh(), beams);
  object.rotation.y = 0.7;
  return {
    object,
    update(_, __, time, done, age) {
      const on = done === null ? Math.sin(time * 9) + Math.sin(time * 23) * 0.8 > 0.1 : true;
      light.color!.set(on ? '#fff0a8' : '#6a6458');
      beams.visible = on;
      object.scale.setScalar(done === null ? 1 : 1 + Math.sin(Math.min(1, age * 2) * Math.PI) * 0.4);
      return done === null || age < 2.2;
    },
    dispose: () => {
      light.dispose();
      beams.material.dispose();
    },
  };
}

// ---------- 鴨子一家 ----------

function ducks(inc: Incident): Show {
  const object = new THREE.Group();
  const mother = new Pet('duck');
  mother.scale.setScalar(1.05);
  mother.position.set(inc.x, SHOP_FLOOR, inc.y);
  object.add(mother);
  const s = new Shape().ball(0.1, 0.085, 0.12, '#ffd94a', { at: [0, 0.12, 0] }, 12).ball(0.078, 0.075, 0.075, '#ffe06a', { at: [0, 0.235, 0.065] }, 12).ball(0.034, 0.013, 0.036, '#ff9b2e', { at: [0, 0.225, 0.145] }, 8);
  for (const x of SIDES) {
    s.ball(0.012, 0.015, 0.01, INK, { at: [x * 0.036, 0.258, 0.126] }, 6).ball(0.026, 0.05, 0.075, '#ffcf2e', { at: [x * 0.095, 0.13, -0.01] }, 8);
    s.ball(0.03, 0.008, 0.042, '#ff9b2e', { at: [x * 0.042, 0.01, 0.03] }, 7).tube(0.01, 0.01, 0.05, '#ff9b2e', { at: [x * 0.042, 0.01, 0] }, 5);
  }
  s.tube(0, 0.03, 0.06, '#ffcf2e', { at: [0, 0.15, -0.11], rot: [-1, 0, 0] }, 6);
  const kids = Array.from({ length: 4 }, () => s.mesh());
  object.add(...kids);
  /** 媽媽走過的路，小鴨隔一段跟著 */
  const trail: Point[] = Array.from({ length: 70 }, (_, i) => ({ x: inc.x - i * 0.03, y: inc.y }));
  const wheat = new Shape();
  for (let i = 0; i < 14; i++) wheat.ball(0.02, 0.012, 0.028, '#e8b04a', { at: [Math.sin(i * 2.4) * 0.06 * Math.sqrt(i), 0.02, 0.4 + Math.cos(i * 2.4) * 0.05 * Math.sqrt(i)], rot: [0, i, 0] }, 5);
  const food = wheat.mesh();
  food.visible = false;
  mother.add(food);
  return {
    object,
    update(now, dt, time, done, age) {
      // 餵好了先吃一下，再排隊走出去
      const eating = done === true && age < 2.6;
      const target = done === null ? { x: now.x, y: now.y } : eating ? { x: now.x + 0.6, y: now.y + 0.35 } : DOOR;
      const walking = follow(mother, target, done === null ? 1.4 : 1.7, dt);
      food.visible = eating;
      // 每走一小步記一個點，小鴨的間隔才不會跟著畫面快慢變
      if (Math.hypot(mother.position.x - trail[0]!.x, mother.position.z - trail[0]!.y) > 0.03) {
        trail.unshift({ x: mother.position.x, y: mother.position.z });
        trail.length = 70;
      }
      mother.animate(time, walking ? 'walk' : done ? 'happy' : 'stand');
      kids.forEach((kid, i) => {
        const at = trail[Math.min(69, 6 + (i + 1) * 11)]!;
        const moving = follow(kid, at, 2, dt);
        kid.position.y = SHOP_FLOOR + (moving ? Math.abs(Math.sin(time * 13 + i)) * 0.035 : eating ? Math.abs(Math.sin(time * 9 + i)) * 0.03 : 0);
        kid.rotation.z = moving ? Math.sin(time * 13 + i) * 0.12 : 0;
      });
      return done === null || eating || walking || age < 0.2;
    },
  };
}

// ---------- 電視台記者 ----------

function camera(inc: Incident, make: () => Person): Show {
  const person = make();
  person.position.set(inc.x, SHOP_FLOOR, inc.y);
  // 肩上扛的攝影機：鏡頭、遮光罩、麥克風和一閃一閃的紅燈
  const s = new Shape().box(0.17, 0.2, 0.34, '#3a3f52', {}, 0.03).tube(0.075, 0.075, 0.15, '#20232f', { at: [0, 0.1, 0.17], rot: [HALF, 0, 0] }, 14).tube(0.1, 0.078, 0.05, '#20232f', { at: [0, 0.1, 0.31], rot: [HALF, 0, 0] }, 14);
  s.tube(0.065, 0.065, 0.01, '#8fd0ff', { at: [0, 0.1, 0.35], rot: [HALF, 0, 0] }, 12).box(0.1, 0.07, 0.16, '#ff5a3c', { at: [0, 0.2, -0.05] }, 0.015).box(0.03, 0.05, 0.03, '#20232f', { at: [0, 0.2, 0.1] }, 0.005);
  s.ball(0.045, 0.045, 0.08, '#8a93a8', { at: [0, 0.28, 0.13] }, 9).box(0.012, 0.12, 0.16, WHITE, { at: [-0.09, 0.05, -0.02] }, 0.004).box(0.014, 0.05, 0.1, '#ff5a3c', { at: [-0.092, 0.085, -0.02] }, 0.002);
  const gear = s.mesh();
  gear.position.set(-0.25, 0.62, 0.06);
  const red = new Shape().ball(0.022, 0.022, 0.022, '#ff2f3f', { at: [0.05, 0.21, 0.16] }, 7).mesh(new THREE.MeshBasicMaterial({ color: '#ff2f3f' }));
  gear.add(red);
  person.add(gear);
  return {
    object: person,
    update(now, dt, time, done, age) {
      const talking = done === true && age < 2.4;
      const target = done === null ? { x: now.x, y: now.y } : talking ? { x: now.x + 0.85, y: now.y + 0.1 } : DOOR;
      const walking = follow(person, target, done === null ? 1.5 : 1.8, dt);
      if (!walking) turnTo(person, talking ? -0.9 : 0.3, dt);
      red.visible = Math.sin(time * 6) > -0.2;
      person.animate(time, { walking, act: walking ? undefined : talking ? 'wave' : 'work', mood: talking ? 'happy' : 'smile' });
      return done === null || talking || walking || age < 0.2;
    },
    dispose: () => {
      red.material.dispose();
      person.dispose();
    },
  };
}

// ---------- 包裹 ----------

function parcel(inc: Incident): Show {
  const object = new THREE.Group();
  object.position.set(inc.x, SHOP_FLOOR, inc.y);
  object.rotation.y = 0.5;
  const box = new Shape().box(0.62, 0.42, 0.5, '#d9a066', {}, 0.02).box(0.63, 0.06, 0.51, '#c48a50', { at: [0, 0.36, 0] }, 0.01);
  for (const [w, d] of [[0.1, 0.52], [0.64, 0.09]] as const) box.box(w, 0.43, d, '#ff6f7f', {}, 0.004);
  box.box(0.18, 0.1, 0.01, WHITE, { at: [-0.17, 0.2, 0.256] }, 0.002);
  plate(box, [[0, 0.05], [0.045, -0.03], [-0.045, -0.03]], 0.01, '#4fae5a', [-0.17, 0.245, 0.258]);
  const lid = bow(new Shape().box(0.64, 0.05, 0.52, '#d9a066', {}, 0.01).box(0.1, 0.055, 0.525, '#ff6f7f', {}, 0.002).box(0.645, 0.055, 0.09, '#ff6f7f', {}, 0.002), [0, 0.1, 0], 0.22, '#ff6f7f').mesh();
  lid.position.y = 0.42;
  // 打開後跳出來的食材
  const inside = new Shape().ball(0.09, 0.09, 0.09, '#ff5a4a', { at: [-0.16, 0, 0.05] }, 12).tube(0.055, 0.075, 0.2, '#fff6e8', { at: [0.02, -0.08, -0.06] }, 12).tube(0.058, 0.058, 0.03, '#4fb6ff', { at: [0.02, 0.12, -0.06] }, 12);
  inside.ball(0.07, 0.085, 0.07, '#f6d7a8', { at: [0.17, 0, 0.04] }, 12).ball(0.05, 0.012, 0.03, '#4fae5a', { at: [-0.13, 0.1, 0.05], rot: [0, 0, 0.5] }, 7);
  flower(inside, [0.1, 0.1, 0.12], 0.06, '#ffd23f');
  const goods = inside.mesh();
  goods.visible = false;
  object.add(box.mesh(), lid, goods);
  let born = 0;
  return {
    object,
    update(_, dt, time, done, age) {
      born += dt;
      const drop = Math.max(0, 0.6 - born) / 0.6;
      object.position.y = SHOP_FLOOR + drop * drop * 1.6;
      if (done === null) lid.rotation.z = Math.max(0, Math.sin(time * 3) - 0.8) * 0.5;
      if (done) {
        const open = Math.min(1, age * 2.5);
        lid.position.set(open * 0.5, 0.42 + Math.sin(open * Math.PI) * 0.35 - open * 0.36, 0);
        lid.rotation.z = -open * 1.25;
        goods.visible = true;
        goods.position.y = 0.3 + Math.sin(Math.min(1, age * 1.6) * Math.PI * 0.5) * 0.35 + Math.abs(Math.sin(age * 5)) * 0.05;
      }
      const end = done ? 3.6 : 0.6;
      if (done !== null && age > end - 0.4) object.scale.setScalar(Math.max(0.01, (end - age) / 0.4));
      return done === null || age < end;
    },
  };
}

// ---------- 彩虹 ----------

/** 天上一道彩虹，光也灑在店裡的地板上 */
function rainbow(width: number, depth: number): Show {
  const object = new THREE.Group();
  const paints = [0.75, 0.36].map((opacity) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false }));
  const bow3d = new Shape();
  const light = new Shape();
  RAINBOW.forEach((color, i) => {
    bow3d.ring(7.4 - i * 0.28, 0.14, color, {}, Math.PI);
    light.ring(5.4 - i * 0.3, 0.15, color, { scale: [1, 1, 0.02] }, Math.PI);
  });
  const [sky, floor] = [bow3d.mesh(paints[0]!), light.mesh(paints[1]!)];
  for (const mesh of [sky, floor]) mesh.castShadow = mesh.receiveShadow = false;
  sky.position.set(width / 2, -1.6, -3.2);
  sky.scale.set(1.5, 1, 1);
  floor.position.set(width * 0.55, 0.03, depth + 0.4);
  floor.rotation.x = -HALF;
  floor.scale.set(1.35, 1, 1);
  object.add(sky, floor);
  let shown = 0;
  return {
    object,
    update(_, dt, time, done, age) {
      shown = Math.min(1, shown + dt * 0.6);
      const strength = shown * (done === null ? 1 : Math.max(0, 1 - age / 2));
      paints[0]!.opacity = 0.75 * strength;
      paints[1]!.opacity = (0.3 + Math.sin(time * 1.2) * 0.06) * strength;
      return done === null || age < 2;
    },
    dispose: () => paints.forEach((p) => p.dispose()),
  };
}

const isScene = (id: IncidentId): id is SceneIncident => !['blackout', 'spill', 'stray', 'crowd'].includes(id);

export class Happenings {
  readonly root = new THREE.Group();
  private now: { key: string; show: Show; inc: Incident; done: boolean | null; age: number } | null = null;
  private last = '';
  private readonly reporter: () => Person;

  constructor(reporter: () => Person) {
    this.reporter = reporter;
  }

  /** inc 是今天的事件；打烊、布置或換一天就收起來 */
  update(inc: Incident | null, day: number, room: { width: number; depth: number }, dt: number, time: number): void {
    const key = inc && inc.started && isScene(inc.id) ? `${day}|${inc.id}` : '';
    if (this.now && this.now.key !== key) this.clear();
    if (!key || !inc) return;
    if (!this.now) {
      // 已經演完的不再出現
      if (this.last === key || inc.over) return;
      const show = this.build(inc, room);
      this.root.add(show.object);
      this.now = { key, show, inc, done: null, age: 0 };
    }
    const { now } = this;
    if (inc.over && now.done === null) now.done = inc.solved;
    if (now.done !== null) now.age += dt;
    if (now.show.update(inc, dt, time, now.done, now.age)) return;
    this.last = key;
    this.clear();
  }

  clear(): void {
    const { now } = this;
    if (!now) return;
    this.now = null;
    this.root.remove(now.show.object);
    now.show.object.traverse((o) => {
      if (o instanceof THREE.Mesh && !(now.show.object instanceof Person && !SHARED.has(o.material))) o.geometry.dispose();
    });
    now.show.dispose?.();
  }

  private build(inc: Incident, { width, depth }: { width: number; depth: number }): Show {
    switch (inc.id as SceneIncident) {
      case 'balloon': return balloon(inc);
      case 'bird': return bird(inc);
      case 'leak': return leak(inc);
      case 'menus': return menus(inc);
      case 'bulb': return bulb(inc);
      case 'ducks': return ducks(inc);
      case 'camera': return camera(inc, this.reporter);
      case 'parcel': return parcel(inc);
      case 'rainbow': return rainbow(width, depth);
    }
  }
}
