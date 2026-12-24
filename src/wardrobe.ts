// 人物造型畫面：左邊是試衣間，右邊是衣櫃。沒買的也能先試穿，沒買就離開會換回原本的。
import {
  ACCESSORY_IDS,
  AVATARS,
  AVATAR_NAMES,
  BUILDS,
  BUILD_IDS,
  COLORS,
  COLOR_IDS,
  NEW_FACES,
  NEW_FACE_IDS,
  OUTFITS,
  OUTFIT_IDS,
  ROLES,
  ROLE_IDS,
  SKINS,
  SKIN_IDS,
  WIGS,
  WIG_IDS,
  accessory,
  isOutfit,
  type Look,
  type Looks,
  type OwnedId,
  type Role,
  type Slot,
} from './game/outfits.ts';
import type { View } from './game/view.ts';
import { ask } from './dialog.ts';

type Tab = 'body' | 'hair' | 'face' | 'build' | Slot;
const TABS: Record<Tab, string> = { body: '👗 服裝', hair: '💇 髮型', face: '😊 臉', build: '🧍 身材膚色', hat: '🎀 頭飾', glasses: '👓 眼鏡', back: '🪽 背飾' };
const COLOR_OF = { body: 'bodyColor', hair: 'hairColor', face: 'eyeColor', build: 'skin' } as const;
const COLOR_TEXT = { body: '衣服顏色', hair: '髮色', face: '眼睛顏色', build: '膚色' } as const;

export interface WardrobeHost {
  view: View;
  coins(): number;
  looks(): Looks;
  /** 離開試衣間後店裡要穿的；沒給就用 looks() */
  shown?(): Looks;
  owned(): readonly OwnedId[];
  hasHelper(): boolean;
  /** 付錢並存檔；存不進去回傳 false。 */
  save(price: number, change: { looks: Looks; owned: OwnedId[] }): boolean;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export class Wardrobe {
  private readonly host: WardrobeHost;
  private role: Role = 'me';
  private tab: Tab = 'body';
  private look: Look;

  constructor(host: WardrobeHost) {
    this.host = host;
    this.look = host.looks().me;
    $('wardrobe-buy').addEventListener('click', () => void this.buy());
  }

  open(): void {
    if (this.role === 'helper' && !this.host.hasHelper()) this.role = 'me';
    this.look = this.host.looks()[this.role];
    this.host.view.dress(this.look);
    this.show();
  }

  close(): void {
    this.host.view.dress(null);
    this.host.view.wear(this.host.shown?.() ?? this.host.looks());
  }

  /** 身上還沒買的東西；套裝附贈的帽子算在那套服裝裡。 */
  private unpaid(): OwnedId[] {
    const { body, hat, glasses, back } = this.look;
    const owned = this.host.owned();
    const list: OwnedId[] = isOutfit(body) ? [body] : [];
    for (const id of [hat, glasses, back]) {
      if (!id || owned.includes(id)) continue;
      const set = accessory(id).set;
      list.push(set && isOutfit(set) ? set : id);
    }
    return [...new Set(list)].filter((id) => !owned.includes(id));
  }

  private cost(): number {
    return this.unpaid().reduce((sum, id) => sum + priceOf(id), 0);
  }

  private change(change: Partial<Look>): void {
    this.look = { ...this.look, ...change };
    this.host.view.dress(this.look);
    // 身上的都買過了就直接存，不用再按一次。
    if (this.unpaid().length === 0) this.keep(0, []);
    this.show();
  }

  private keep(price: number, bought: OwnedId[]): boolean {
    const extra = bought.flatMap((id) => (isOutfit(id) ? [id, OUTFITS[id].hat] : [id]));
    const owned = [...new Set([...this.host.owned(), ...extra])];
    return this.host.save(price, { looks: { ...this.host.looks(), [this.role]: this.look }, owned });
  }

  private async buy(): Promise<void> {
    const items = this.unpaid();
    const price = this.cost();
    if (items.length === 0 || price > this.host.coins()) return;
    const sure = await ask(`買「${items.map(nameOf).join('、')}」嗎？`, { icon: '👗', yes: `🪙 ${price} 買下`, note: `買過一次，店裡每個人都能穿｜買完還剩 🪙 ${this.host.coins() - price}` });
    if (!sure || price > this.host.coins()) return;
    this.keep(price, items);
    this.show();
  }

  private show(): void {
    $('wardrobe-coins').textContent = `🪙 ${this.host.coins()}`;
    const roles = ROLE_IDS.filter((id) => id !== 'helper' || this.host.hasHelper());
    $('wardrobe-roles').replaceChildren(
      ...roles.map((id) =>
        button(ROLES[id], id === this.role, () => {
          this.role = id;
          this.look = this.host.looks()[id];
          this.host.view.dress(this.look);
          this.show();
        }),
      ),
    );
    $('wardrobe-tabs').replaceChildren(
      ...(Object.keys(TABS) as Tab[]).map((id) =>
        button(TABS[id], id === this.tab, () => {
          this.tab = id;
          this.show();
          $('wardrobe-cards').scrollTop = 0;
        }),
      ),
    );
    this.showColors();
    const cards = $('wardrobe-cards');
    const { scrollTop } = cards;
    cards.replaceChildren(...this.cards());
    cards.scrollTop = scrollTop;

    const price = this.cost();
    const short = price - this.host.coins();
    const buy = $<HTMLButtonElement>('wardrobe-buy');
    buy.hidden = this.unpaid().length === 0;
    buy.disabled = short > 0;
    buy.textContent = short > 0 ? `試穿中｜還差 🪙 ${short}` : `買下身上的 🪙 ${price}`;
  }

  private showColors(): void {
    const row = $('wardrobe-colors');
    const { tab } = this;
    row.hidden = !(tab in COLOR_OF);
    if (row.hidden) return;
    const part = tab as keyof typeof COLOR_OF;
    const key = COLOR_OF[part];
    const dot = (id: string | undefined, color = '', name = '原本的顏色') => {
      const b = button(id ? '' : '原色', this.look[key] === id, () => this.change({ [key]: id }));
      if (id) b.style.background = color;
      b.ariaLabel = name;
      return b;
    };
    const dots = part === 'build' ? SKIN_IDS.map((id) => dot(id, SKINS[id].dot, SKINS[id].name)) : COLOR_IDS.map((id) => dot(id, COLORS[id], id));
    row.replaceChildren(Object.assign(document.createElement('span'), { textContent: COLOR_TEXT[part] }), dot(undefined), ...dots);
  }

  private cards(): HTMLElement[] {
    const { tab, look } = this;
    const { view } = this.host;
    const owned = this.host.owned();
    if (tab === 'hair') {
      const made = WIG_IDS.map((id) => {
        const who = 'boy' in WIGS[id] ? 'boy' : 'vivi';
        return photoCard(WIGS[id].name, '', look.hair === id, () => view.lookPhoto({ face: who, hair: id, body: who }, tab), () => this.change({ hair: id }));
      });
      return [...made, ...AVATARS.map((id) => photoCard(AVATAR_NAMES[id].hair, '', look.hair === id, () => view.lookPhoto({ face: id, hair: id, body: id }, tab), () => this.change({ hair: id })))];
    }
    if (tab === 'face') {
      const made = NEW_FACE_IDS.map((id) => {
        const who = 'boy' in NEW_FACES[id] ? 'boy' : 'vivi';
        return photoCard(NEW_FACES[id].name, '', look.face === id, () => view.lookPhoto({ face: id, hair: who, body: who }, tab), () => this.change({ face: id }));
      });
      return [...made, ...AVATARS.map((id) => photoCard(AVATAR_NAMES[id].face, '', look.face === id, () => view.lookPhoto({ face: id, hair: id, body: id }, tab), () => this.change({ face: id })))];
    }
    if (tab === 'build') {
      return [undefined, ...BUILD_IDS].map((id) =>
        photoCard(id ? BUILDS[id].name : '標準', id ? BUILDS[id].about : '原本的樣子', look.build === id, () => view.lookPhoto({ face: 'vivi', hair: 'topknot', body: 'farmer', build: id }, tab), () => this.change({ build: id })),
      );
    }
    if (tab === 'body') {
      // 換衣服時，套裝的帽子跟著換；自己搭的帽子留著。
      const worn = isOutfit(look.body) ? OUTFITS[look.body].hat : undefined;
      const others = look.hat === worn ? undefined : look.hat;
      const sets = BY_PRICE.map((id) => {
        const { name, hat, price } = OUTFITS[id];
        return photoCard(name, price === 0 ? '🎁 開店禮物' : owned.includes(id) ? '已擁有' : `🪙 ${price}`, look.body === id, () => view.lookPhoto({ face: 'vivi', hair: 'vivi', body: id, hat }, 'body'), () => this.change({ body: id, hat, bodyColor: undefined }));
      });
      const plain = AVATARS.map((id) => photoCard(AVATAR_NAMES[id].body, '免費', look.body === id, () => view.lookPhoto({ face: id, hair: id, body: id }, 'body'), () => this.change({ body: id, hat: others, bodyColor: undefined })));
      return [...sets, ...plain];
    }
    // 單買的先列，套裝附贈的帽子跟著服裝的順序排在後面。
    // 旅行商人的配件買到了才會列出來。
    const list = ACCESSORY_IDS.filter((id) => accessory(id).slot === tab && (!accessory(id).set || (accessory(id).set === 'trader' && owned.includes(id)))).sort((a, b) => accessory(a).price - accessory(b).price);
    if (tab === 'hat') list.push(...BY_PRICE.map((id) => OUTFITS[id].hat));
    return list.map((id) => {
      const { name, price, set } = accessory(id);
      const note = owned.includes(id) ? '已擁有' : set && isOutfit(set) ? `買${OUTFITS[set].name}就送` : `🪙 ${price}`;
      const on = look[tab] === id;
      return photoCard(name, on ? '再點一下拿掉' : note, on, () => Promise.resolve(view.accessoryPhoto(id)), () => this.change({ [tab]: on ? undefined : id }));
    });
  }
}

/** 送的在最前面，再來從便宜排到貴 */
const BY_PRICE = [...OUTFIT_IDS].sort((a, b) => OUTFITS[a].price - OUTFITS[b].price);
const priceOf = (id: OwnedId): number => (isOutfit(id) ? OUTFITS[id].price : accessory(id).price);
const nameOf = (id: OwnedId): string => (isOutfit(id) ? OUTFITS[id].name : accessory(id).name);

function button(text: string, on: boolean, run: () => void): HTMLButtonElement {
  const b = Object.assign(document.createElement('button'), { textContent: text, className: on ? 'on' : '' });
  b.addEventListener('click', run);
  return b;
}

/** 照片一張一張拍，拍的時候畫面才不會卡住。 */
let queue: Promise<unknown> = Promise.resolve();

function photoCard(name: string, note: string, on: boolean, photo: () => Promise<string>, run: () => void): HTMLElement {
  const b = button('', on, run);
  const img = Object.assign(document.createElement('img'), { alt: '' });
  queue = queue.then(async () => {
    if (!b.isConnected) return;
    img.src = await photo();
  });
  b.append(img, Object.assign(document.createElement('b'), { textContent: name }));
  if (note) b.append(Object.assign(document.createElement('small'), { textContent: note }));
  return b;
}
