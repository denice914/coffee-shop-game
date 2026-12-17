// 拉花和擺盤的小遊戲：做餐點時跳出來，玩得好客人多給小費。不玩也沒關係，幾秒後自己收起來。
import type { ItemId } from './game/menu.ts';
import { MENU } from './game/menu.ts';

export type Grade = 'perfect' | 'good' | 'miss';

/** 奶泡飲品玩拉花（按住倒奶），甜點玩擺盤（點一下放上去） */
const POUR: readonly ItemId[] = ['latte', 'cappuccino', 'mocha', 'macchiato', 'matcha'];
export const hasArt = (item: ItemId): boolean => POUR.includes(item) || MENU[item].station === 'dessert';

/** 沒動作幾秒後收起來 */
const WAIT_SECONDS = 4;
/** 倒奶每秒滿多少，擺盤的指針每秒走多少 */
const POUR_SPEED = 0.48;
const SWING_SPEED = 0.85;
/** 目標區的半寬：完美、不錯 */
const PERFECT = 0.06;
const GOOD = 0.16;

const ART: Record<'pour' | 'plate', Record<Grade, string>> = {
  pour: { perfect: '完美的愛心拉花 ❤️', good: '不錯的拉花 🤍', miss: '奶泡有點歪了 💧' },
  plate: { perfect: '完美擺盤 ✨', good: '擺得不錯 👍', miss: '有點歪掉了 😅' },
};

export class ArtGame {
  private readonly box: HTMLElement;
  private readonly title: HTMLElement;
  private readonly fill: HTMLElement;
  private readonly needle: HTMLElement;
  private readonly zone: HTMLElement;
  private readonly sweet: HTMLElement;
  private mode: 'pour' | 'plate' = 'pour';
  private item: ItemId | null = null;
  /** 目前的位置（0～1）、目標中心、等待時間、倒奶中、結果顯示到 */
  private at = 0;
  private target = 0.7;
  private age = 0;
  private pouring = false;
  private swing = 1;
  private showing = 0;
  /** 比賽用：每道都能玩、不會自己收起來 */
  private contest = false;
  private readonly done: (item: ItemId, grade: Grade) => void;

  constructor(box: HTMLElement, done: (item: ItemId, grade: Grade) => void) {
    this.box = box;
    this.done = done;
    const make = (tag: string, className: string, parent: HTMLElement) => parent.appendChild(Object.assign(document.createElement(tag), { className }));
    this.title = make('p', 'title', box);
    const bar = make('div', 'bar', box);
    this.zone = make('i', 'zone', bar);
    this.sweet = make('i', 'sweet', bar);
    this.fill = make('i', 'fill', bar);
    this.needle = make('i', 'needle', bar);
    box.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.press();
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) box.addEventListener(type, () => this.release());
    box.hidden = true;
  }

  get active(): boolean {
    return this.item !== null;
  }

  start(item: ItemId, contest = false): void {
    if (this.item !== null || (!contest && !hasArt(item))) return;
    this.item = item;
    this.contest = contest;
    this.mode = POUR.includes(item) ? 'pour' : 'plate';
    this.at = 0;
    this.age = 0;
    this.pouring = false;
    this.swing = 1;
    this.showing = 0;
    this.target = this.mode === 'pour' ? 0.58 + Math.random() * 0.22 : 0.25 + Math.random() * 0.5;
    const { icon, name } = MENU[item];
    const plate = MENU[item].station === 'dessert' ? '擺盤' : '裝飾';
    this.title.textContent = this.mode === 'pour' ? `${icon} ${name}拉花：按住倒奶，到粉紅區放開` : `${icon} ${name}${plate}：指針到粉紅區時點一下`;
    this.box.className = this.mode;
    this.place(this.zone, this.target, GOOD);
    this.place(this.sweet, this.target, PERFECT);
    this.draw();
    this.box.hidden = false;
  }

  /** 換畫面時直接收起來，不算成績 */
  cancel(): void {
    this.item = null;
    this.showing = 0;
    this.box.hidden = true;
  }

  update(dt: number): void {
    if (this.showing > 0) {
      this.showing -= dt;
      if (this.showing <= 0) this.box.hidden = true;
      return;
    }
    if (this.item === null) return;
    this.age += dt;
    if (this.mode === 'pour') {
      if (this.pouring) {
        this.at += dt * POUR_SPEED * (1 + this.at * 0.6);
        if (this.at >= 1) {
          this.at = 1;
          this.finish('miss');
          return;
        }
      } else if (this.age > WAIT_SECONDS && !this.contest) return this.quiet();
    } else {
      this.at += dt * SWING_SPEED * this.swing;
      if (this.at >= 1 || this.at <= 0) {
        this.at = Math.min(1, Math.max(0, this.at));
        this.swing = -this.swing;
      }
      if (this.age > WAIT_SECONDS && !this.contest) return this.quiet();
    }
    this.draw();
  }

  private press(): void {
    if (this.item === null) return;
    if (this.mode === 'pour') this.pouring = true;
    else this.finish(this.grade());
  }

  private release(): void {
    if (this.item === null || this.mode !== 'pour' || !this.pouring) return;
    this.finish(this.grade());
  }

  private grade(): Grade {
    const off = Math.abs(this.at - this.target);
    return off <= PERFECT ? 'perfect' : off <= GOOD ? 'good' : 'miss';
  }

  private finish(grade: Grade): void {
    const item = this.item!;
    this.item = null;
    this.pouring = false;
    this.draw();
    this.title.textContent = ART[this.mode][grade];
    this.box.className = `${this.mode} ${grade}`;
    this.showing = 1.1;
    this.done(item, grade);
  }

  /** 沒玩就悄悄收起來 */
  private quiet(): void {
    this.item = null;
    this.box.hidden = true;
  }

  private place(el: HTMLElement, center: number, half: number): void {
    el.style.left = `${(center - half) * 100}%`;
    el.style.width = `${half * 200}%`;
  }

  private draw(): void {
    this.fill.style.transform = `scaleX(${this.mode === 'pour' ? this.at : 0})`;
    this.needle.style.left = `${this.at * 100}%`;
  }
}
