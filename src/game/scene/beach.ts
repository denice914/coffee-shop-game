// 海邊玩水的人：兩個人丟沙灘球，兩個人在淺水裡互相潑水。只影響畫面，下雨、晚上、手機跑不動的時候就不出現。
import * as THREE from 'three';
import { EYE_HEIGHT, SHOP_SCALE } from '../furniture.ts';
import { ownShape } from './belongings.ts';
import { smooth } from './meal.ts';
import { Person, type Mood } from './people.ts';
import type { Walks } from './place.ts';
import { Shape } from './shape.ts';
import type { Cast, Weathered } from './street.ts';
import type { Grip } from './toolbelt.ts';

type Hand = [number, number, number];
const mix = (a: Hand, b: Hand, k: number): Hand => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const both = (id: string, [x, y, z]: Hand): Grip => ({ id, left: [x, y, z], right: [-x, y, z] });

/** 丟一次球：舉起來、飛過去、接住，再換對方丟 */
const THROW = 2.5;
const CHEST: Hand = [0.13, 0.72, 0.3];
const OVER: Hand = [0.13, 1.18, 0.12];
const AWAY: Hand = [0.12, 1.02, 0.36];
/** 潑一次水 */
const SPLASH = 1.9;
const LOW: Hand = [0.1, 0.46, 0.26];
const UP: Hand = [0.14, 1.0, 0.4];
const GUARD: Hand = [0.07, 0.98, 0.26];

interface Pair {
  id: Walks['play'][number]['id'];
  people: [Person, Person];
  at: [THREE.Vector3, THREE.Vector3];
  toy: THREE.Mesh;
  start: number;
  /** 上一次看到的是第幾輪，換人的時候換表情 */
  round: number;
  mood: [Mood, Mood];
}

function drops(): THREE.Mesh {
  const s = new Shape();
  for (let i = 0; i < 14; i++) {
    const [a, r] = [i * 2.4, 0.05 + (i % 5) * 0.05];
    const size = 0.022 + (i % 3) * 0.01;
    s.ball(size, size * 1.35, size, i % 3 ? '#d9f6ff' : '#ffffff', { at: [Math.cos(a) * r, Math.sin(a) * r * 0.8 + (i % 4) * 0.03, ((i * 0.37) % 1) * 0.3 - 0.15] }, 7);
  }
  return s.mesh();
}

export class Beach {
  readonly root = new THREE.Group();
  private pairs: Pair[] = [];
  private place = '';
  private spots: Walks['play'] = [];
  private fresh = 3;
  private turn = 0;
  private made = 0;

  constructor(private readonly cast: Cast) {}

  setWalks({ play }: Walks, place: string): void {
    if (place === this.place) return;
    [this.place, this.spots] = [place, play];
    this.clear();
  }

  clear(): void {
    for (const pair of this.pairs) this.drop(pair);
    this.pairs = [];
    this.fresh = 3;
  }

  /** 看得到幾個人 */
  get count(): number {
    return this.pairs.filter(({ people }) => people[0].visible).length * 2;
  }

  private drop({ people, toy }: Pair): void {
    for (const person of people) {
      person.removeFromParent();
      person.dispose();
    }
    toy.removeFromParent();
    toy.geometry.dispose();
  }

  update(walks: Walks, how: Weathered, time: number, dt: number, seen: (at: { x: number; z: number }) => boolean): void {
    if (this.spots.length === 0) return;
    this.fresh -= dt;
    const fits = !how.rain && !how.night;
    for (const spot of this.spots) {
      const pair = this.pairs.find((p) => p.id === spot.id);
      const shown = spot.at.some(([x, z]) => seen({ x, z }));
      // 看不到的時候才來、才走，不會在眼前突然出現
      if (pair && ((!fits && !shown) || how.strain === 2 || (how.strain === 1 && !shown))) {
        this.drop(pair);
        this.pairs.splice(this.pairs.indexOf(pair), 1);
      } else if (!pair && fits && how.strain === 0 && (this.fresh > 0 || (!shown && this.cast.ready()))) this.pairs.push(this.make(spot, walks, time));
    }
    this.turn = 1 - this.turn;
    this.pairs.forEach((pair, i) => {
      const shown = pair.at.some(seen);
      for (const person of pair.people) person.visible = shown;
      pair.toy.visible = shown;
      if (shown) this.play(pair, time, i % 2 === this.turn);
    });
  }

  private make({ id, at }: Walks['play'][number], walks: Walks, time: number): Pair {
    const looks = this.cast.look(7000 + this.made++ * 37, Math.random() < 0.5 ? 'couple' : 'school');
    const spots = at.map(([x, z]) => new THREE.Vector3(x, walks.floor(x, z), z)) as [THREE.Vector3, THREE.Vector3];
    const people = [looks.lead, looks.mate].map((look, i) => {
      const person = new Person(look, 'shop');
      person.position.copy(spots[i]!);
      const to = spots[1 - i]!;
      person.rotation.y = Math.atan2(to.x - spots[i]!.x, to.z - spots[i]!.z);
      person.scale.setScalar(SHOP_SCALE);
      this.root.add(person);
      return person;
    }) as [Person, Person];
    const toy = id === 'ball' ? ownShape('ball').mesh() : drops();
    this.root.add(toy);
    return { id, people, at: spots, toy, start: time, round: 0, mood: ['happy', 'smile'] };
  }

  private play(pair: Pair, time: number, moves: boolean): void {
    const { id, people, at, toy, start } = pair;
    const beat = id === 'ball' ? THROW : SPLASH;
    const round = Math.floor((time - start) / beat);
    const t = time - start - round * beat;
    const from = round % 2;
    if (round !== pair.round) {
      pair.round = round;
      pair.mood = Math.random() < 0.3 ? ['wow', 'happy'] : Math.random() < 0.5 ? ['happy', 'happy'] : ['smile', 'happy'];
    }
    const grips: [Grip, Grip] = id === 'ball' ? this.toss(pair, from, t) : this.splash(pair, from, t);
    if (!moves) return;
    people.forEach((person, i) => {
      const other = at[1 - i]!;
      const target = id === 'ball' ? toy.position : { x: other.x, y: other.y + EYE_HEIGHT, z: other.z };
      person.animate(time, { mood: pair.mood[i === from ? 1 : 0], grip: grips[i]!, look: { x: target.x, y: target.y, z: target.z }, talk: i !== from && Math.sin(time * 2.1) > 0.2 });
    });
  }

  private readonly palm = new THREE.Vector3();
  /** 兩手中間在哪裡 */
  private hold(person: Person, [, y, z]: Hand): THREE.Vector3 {
    person.updateMatrixWorld();
    return person.localToWorld(this.palm.set(0, y, z + 0.06)).clone();
  }

  private toss({ people, toy, at }: Pair, from: number, t: number): [Grip, Grip] {
    const [thrower, catcher] = [people[from]!, people[1 - from]!];
    // 0–0.7 拿著往上舉，0.7–0.85 推出去，1.65 接到，之後收回胸前
    const lift = smooth(0.35, 0.72, t);
    const push = smooth(0.72, 0.86, t);
    const mine = mix(mix(CHEST, OVER, lift), AWAY, push);
    const relax = smooth(1.1, 1.5, t);
    const reach = mix(CHEST, AWAY, smooth(0.95, 1.3, t));
    const pull = smooth(1.62, 2.0, t);
    const theirs = mix(reach, CHEST, pull);
    const flight = Math.max(0, Math.min(1, (t - 0.84) / 0.8));
    if (flight <= 0) toy.position.copy(this.hold(thrower, mine));
    else if (flight >= 1) toy.position.copy(this.hold(catcher, theirs));
    else {
      toy.position.lerpVectors(this.hold(thrower, AWAY), this.hold(catcher, AWAY), flight);
      toy.position.y += Math.sin(flight * Math.PI) * 0.75;
    }
    toy.rotation.set(flight * 5, at[0].x, flight * 3);
    const rest: Hand = [0.2, 0.52, 0.12];
    const grips = [both(`toss${from}`, mix(mine, rest, relax)), both(`toss${from}`, mix(rest, theirs, smooth(0.7, 1.1, t)))] as const;
    return from === 0 ? [grips[0], grips[1]] : [grips[1], grips[0]];
  }

  private splash({ people, toy }: Pair, from: number, t: number): [Grip, Grip] {
    const [one, other] = [people[from]!, people[1 - from]!];
    const swing = smooth(0.45, 0.68, t) * (1 - smooth(1.0, 1.4, t));
    const guard = smooth(0.6, 0.78, t) * (1 - smooth(1.2, 1.55, t));
    const k = Math.max(0, Math.min(1, (t - 0.56) / 0.62));
    toy.visible = k > 0 && k < 1;
    if (toy.visible) {
      toy.position.lerpVectors(this.hold(one, LOW), this.hold(other, UP), k * 0.86);
      toy.position.y += Math.sin(k * Math.PI) * 0.35;
      toy.rotation.set(0, one.rotation.y, 0);
      // 越飛越散開，最後變小掉下去
      toy.scale.set(0.5 + k * 1.3, (0.5 + k) * (1 - smooth(0.75, 1, k)), 0.6 + k);
    }
    const grips = [both('splash', mix(LOW, UP, swing)), both('splash', mix([0.16, 0.6, 0.2], GUARD, guard))] as const;
    return from === 0 ? [grips[0], grips[1]] : [grips[1], grips[0]];
  }
}
