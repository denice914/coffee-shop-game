// 做訂製蛋糕的畫面：左邊是轉盤上的蛋糕，右邊照順序選蛋糕體、奶油、水果和插牌。沒有時間限制，隨時能改。
import {
  CAKE_BASES,
  CAKE_BASE_IDS,
  CREAMS,
  CREAM_IDS,
  MOST_TIERS,
  MOST_TOPPINGS,
  TOPPERS,
  TOPPER_IDS,
  TOPPINGS,
  TOPPING_IDS,
  cakePay,
  cakeTitle,
  newCake,
  wishMet,
  wishText,
  type Cake,
  type CakeJob,
} from './game/cakes.ts';
import type { CakePart } from './game/scene/thumbs.ts';
import type { View } from './game/view.ts';

type Step = CakePart['kind'];
const STEPS: Record<Step, string> = { base: '① 蛋糕體', cream: '② 奶油', topping: '③ 水果', topper: '④ 插牌' };
const LAYERS = ['最下層', '第二層', '第三層'];

export interface CakeBenchHost {
  view: View;
  job(): CakeJob | null;
  /** 做好了：存檔；存不進去回傳 false */
  save(design: Cake): boolean;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;

export class CakeBench {
  private readonly host: CakeBenchHost;
  private step: Step = 'base';
  private layer = 0;
  private cake: Cake = newCake();

  constructor(host: CakeBenchHost) {
    this.host = host;
    $('cake-random').addEventListener('click', () => this.surprise());
  }

  open(): void {
    this.cake = this.host.job()?.design ?? newCake();
    this.step = 'base';
    this.layer = 0;
    this.change(this.cake);
  }

  /** 存起來；存不進去就留在原地 */
  done(): boolean {
    return this.host.save(this.cake);
  }

  /** 隨便配一個，給沒靈感的時候用 */
  private surprise(): void {
    const tiers = Array.from({ length: 1 + Math.floor(Math.random() * MOST_TIERS) }, () => pick(CAKE_BASE_IDS));
    const toppings = [...new Set([pick(TOPPING_IDS), pick(TOPPING_IDS)])];
    this.layer = 0;
    this.change({ tiers, cream: pick(CREAM_IDS), toppings, topper: pick(TOPPER_IDS) });
  }

  private change(cake: Cake): void {
    this.cake = cake;
    this.host.view.bake(cake);
    this.show();
  }

  private show(): void {
    const job = this.host.job();
    if (!job) return;
    const { order } = job;
    const { cake, step } = this;
    $('cake-title').textContent = `${order.icon} ${cakeTitle(order)}`;
    $('cake-pay').textContent = `🪙 ${cakePay(order, cake)}`;
    $('cake-wishes').replaceChildren(
      Object.assign(document.createElement('b'), { textContent: '想要' }),
      ...order.wishes.map((wish) => {
        const met = wishMet(wish, cake);
        return Object.assign(document.createElement('span'), { textContent: `${wishText(wish)}${met ? ' ✓' : ''}`, className: met ? 'on' : '' });
      }),
    );
    $('cake-tabs').replaceChildren(
      ...(Object.keys(STEPS) as Step[]).map((id) => this.chip(STEPS[id], id === step, () => {
        this.step = id;
        this.show();
        $('cake-cards').scrollTop = 0;
      })),
    );
    this.showLayers();
    $('cake-cards').replaceChildren(...this.cards());
  }

  private chip(text: string, on: boolean, run: () => void): HTMLButtonElement {
    const button = Object.assign(document.createElement('button'), { textContent: text, className: on ? 'on' : '' });
    button.addEventListener('click', run);
    return button;
  }

  /** 蛋糕體要選哪一層、加一層或拿掉一層；其他步驟放一行說明 */
  private showLayers(): void {
    const { cake, step } = this;
    const box = $('cake-layers');
    if (step !== 'base') {
      const hint = { cream: '整個蛋糕用同一種奶油', topping: `最多選 ${MOST_TOPPINGS} 種，會輪流排一圈`, topper: '插在最上面，再點一次就拿掉' }[step];
      box.replaceChildren(Object.assign(document.createElement('span'), { textContent: hint }));
      return;
    }
    box.replaceChildren(
      ...cake.tiers.map((_, i) => this.chip(LAYERS[i]!, i === this.layer, () => {
        this.layer = i;
        this.show();
      })),
      ...(cake.tiers.length < MOST_TIERS
        ? [this.chip('＋ 疊一層', false, () => {
            this.layer = cake.tiers.length;
            this.change({ ...cake, tiers: [...cake.tiers, cake.tiers.at(-1)!] });
          })]
        : []),
      ...(cake.tiers.length > 1
        ? [this.chip('－ 拿掉一層', false, () => {
            this.layer = Math.min(this.layer, cake.tiers.length - 2);
            this.change({ ...cake, tiers: cake.tiers.slice(0, -1) });
          })]
        : []),
    );
  }

  private cards(): HTMLElement[] {
    const { cake } = this;
    switch (this.step) {
      case 'base':
        return CAKE_BASE_IDS.map((id) => this.card({ kind: 'base', id }, CAKE_BASES[id].name, cake.tiers[this.layer] === id, { ...cake, tiers: cake.tiers.map((old, i) => (i === this.layer ? id : old)) }));
      case 'cream':
        return CREAM_IDS.map((id) => this.card({ kind: 'cream', id }, CREAMS[id].name, cake.cream === id, { ...cake, cream: id }));
      case 'topping':
        return TOPPING_IDS.map((id) => {
          const on = cake.toppings.includes(id);
          return this.card({ kind: 'topping', id }, TOPPINGS[id].name, on, { ...cake, toppings: on ? cake.toppings.filter((t) => t !== id) : [...cake.toppings, id].slice(-MOST_TOPPINGS) });
        });
      case 'topper':
        return TOPPER_IDS.map((id) => this.card({ kind: 'topper', id }, TOPPERS[id].name, cake.topper === id, { ...cake, topper: cake.topper === id ? null : id }));
    }
  }

  private card(part: CakePart, name: string, on: boolean, next: Cake): HTMLElement {
    const button = Object.assign(document.createElement('button'), { className: on ? 'on' : '' });
    button.append(Object.assign(document.createElement('img'), { src: this.host.view.cakePartPhoto(part), alt: '' }), Object.assign(document.createElement('b'), { textContent: name }));
    button.addEventListener('click', () => this.change(next));
    return button;
  }
}
