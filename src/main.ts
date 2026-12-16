import './style.css';
import { MENU, daysToNewItem, itemsFor, newItems, type StationId } from './game/menu.ts';
import {
  MACHINES,
  NEEDS,
  PACK,
  PREP_IDS,
  RAWS,
  WANT,
  MOST_PANTRY,
  have,
  lacking,
  nextStep,
  rawsOn,
  recipeOf,
  recipesOn,
  stuffInfo,
  type MachineId,
  type Pantry,
  type RawId,
  type StuffId,
} from './game/kitchen.ts';
import { GOODS, GOODS_IDS, MOST_STOCK, PRICE_STEP, buyChance, highestPrice, shelfRoom, type GoodsId, type Stock } from './game/goods.ts';
import { loadSave, newSave, writeSave, type Owned, type Save } from './game/save.ts';
import { DECOR_IDS, DECOR_INFO, ownsDecor, type DecorId, type StyleDecorId } from './game/decors.ts';
import { LEVELS, PLACES, PLACE_IDS, comfortStars, decorOf, expanded, layoutOf, petComfort } from './game/shop.ts';
import {
  CATEGORIES,
  COMFORT_REPEAT,
  KINDS,
  SALE_KINDS,
  STARS,
  STYLES,
  STAR_PATIENCE,
  STAR_SPENDING,
  comfortOf,
  mostOf,
  starsOf,
  type Category,
  type Goal,
  type SaleKind,
  type StyleId,
} from './game/furniture.ts';
import { ROOMS, findSpot, flipped, isShelfBlocked, problem, resetItems, seatLimit, type Item } from './game/layout.ts';
import {
  DAY_SECONDS,
  LAST_ENTRY_SECONDS,
  HELPER,
  act,
  createDay,
  flair,
  isSmoking,
  missingItems,
  settleKitchen,
  step,
  type Action,
  type GameEvent,
  type GameState,
} from './game/sim.ts';
import { PETS, PET_COMFORT, PET_IDS, petLimit, type PetId } from './game/pets.ts';
import { loadAvatars } from './game/scene/people.ts';
import { View } from './game/view.ts';
import { Wardrobe } from './wardrobe.ts';
import { ArtGame } from './artgame.ts';
import { TROPHIES, TROPHY_IDS, TROPHY_TEXT, isDone, measureOf, setGiftCount, type TrophyId } from './game/trophies.ts';
import { GIFTS } from './game/outfits.ts';
import { isSoundOn, playEffect, playSong, setSound, unlockSound } from './sound.ts';

const STEP = 1 / 30;
const ME = 'solo';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const portrait = matchMedia('(orientation: portrait) and (pointer: coarse)');

type Screen = 'title' | 'playing' | 'paused' | 'result' | 'evening' | 'manage' | 'store' | 'goods' | 'pantry' | 'arrange' | 'wardrobe' | 'trophies';

let save: Save = loadSave() ?? newSave();
const view = createView();
let state: GameState = newDay();
let screen: Screen = 'title';
let picking: StationId | MachineId | null = null;
let ready = false;

function newDay(): GameState {
  return createDay(save.day, crypto.getRandomValues(new Uint32Array(1))[0]!, save.shop, [ME], shelfStock(), save.pantry);
}

/** 上架中的商品，照目錄順序；貨架放不下的，開店時會略過。 */
function shelfStock(): Stock[] {
  return GOODS_IDS.flatMap((id) => {
    const owned = save.goods[id];
    return owned?.out ? [{ id, count: owned.count, price: owned.price }] : [];
  });
}

/** 打烊後的店：沒有客人，照目前的店型和地點顯示。機器和菜單看明天的。 */
function closedShop(): GameState {
  keepPantry();
  return { ...createDay(Math.max(1, save.day - 1), 0, save.shop, [ME], shelfStock(), save.pantry), phase: 'closed', timeLeft: 0, menuDay: save.day };
}

/** 打烊後備的料：機器裡的先收好，再存進存檔。換掉打烊後的店之前一定要先做。 */
function keepPantry(): void {
  if (state?.phase !== 'closed') return;
  settleKitchen(state);
  if (JSON.stringify(state.pantry) === JSON.stringify(save.pantry)) return;
  save = { ...save, pantry: { ...state.pantry } };
  writeSave(save);
}

function createView(): View {
  try {
    return new View($<HTMLCanvasElement>('shop'), $<HTMLCanvasElement>('overlay'), save.shop, save.looks);
  } catch (error) {
    $('title-info').textContent = '這個瀏覽器不能顯示 3D 畫面，請更新瀏覽器或換一支手機';
    $('play').hidden = true;
    throw error;
  }
}

// ---------- 畫面切換 ----------

function go(next: Screen): void {
  screen = next;
  for (const name of ['title', 'paused', 'result', 'evening', 'manage', 'store', 'goods', 'pantry', 'arrange', 'wardrobe', 'trophies'] as const) $(name).hidden = name !== next;
  $('hud').hidden = next === 'title' || next === 'arrange' || next === 'wardrobe';
  // 商店的說明會用到左上角的位置。
  $('day').hidden = $('clock').hidden = next === 'store' || next === 'goods' || next === 'pantry' || next === 'trophies';
  $('trophy').hidden = next !== 'evening';
  if (next !== 'playing') art.cancel();
  $('pause').hidden = next !== 'playing';
  $('sound').hidden = next !== 'playing' && next !== 'evening';
  $('dock').hidden = next !== 'playing';
  closePicker();
  if (next === 'title') showTitle();
}

function showTitle(): void {
  const started = save.day > 1;
  $('title-info').textContent = started
    ? `單人的店｜${PLACES[save.shop.place].name} ${LEVELS[save.shop.level]!.name}｜第 ${save.day} 天｜🪙 ${save.coins}`
    : '單人模式：接單、製作、送餐、收桌，開店一天 3 分鐘';
  $('play').textContent = started ? '繼續經營' : '開店';
  $('reset').hidden = !started;
  $('title-wardrobe').hidden = !ready;
}

function startDay(): void {
  keepPantry();
  state = newDay();
  go('playing');
}

function finishDay(): void {
  const { sales, tips, served, lost, goods: goodsSales, sold, made, prepped, arts } = state.stats;
  const r = save.record;
  const record = { made: r.made + made, prepped: r.prepped + prepped, arts: r.arts + arts, perfect: r.perfect + (lost === 0 && served >= 8 ? 1 : 0), tips: r.tips + tips, best: Math.max(r.best, sales + tips + goodsSales) };
  const goods = { ...save.goods };
  for (const { id, count } of state.goods) goods[id] = { ...goods[id]!, count };
  save = { ...save, day: save.day + 1, coins: save.coins + sales + tips + goodsSales, served: save.served + served, goods, sold: save.sold + sold, pantry: { ...state.pantry }, record };
  const saved = writeSave(save);

  $('result-title').textContent = `第 ${state.day} 天打烊`;
  const rows: [string, string][] = [
    ['餐點收入', `🪙 ${sales}`],
    ['小費', `🪙 ${tips}`],
    ...(state.goods.length > 0 ? ([[`貨架商品（賣出 ${sold} 件）`, `🪙 ${goodsSales}`]] as [string, string][]) : []),
    ['今天營收', `🪙 ${sales + tips + goodsSales}`],
    ['服務客人', `${served} 位`],
    ['等太久離開', `${lost} 位`],
  ];
  $('result-table').replaceChildren(
    ...rows.map((cells) => {
      const row = document.createElement('tr');
      row.append(...cells.map((text) => Object.assign(document.createElement('td'), { textContent: text })));
      return row;
    }),
  );
  const fresh = newItems(save.day).map((id) => `${MENU[id].icon} ${MENU[id].name}`);
  const wait = daysToNewItem(save.day);
  const menuNote = fresh.length > 0 ? `🎉 明天的新菜單：${fresh.join('、')}` : wait === null ? '' : `再營業 ${wait} 天就有新菜單`;
  $('result-note').textContent = saved ? menuNote : '⚠️ 這支手機不能存檔（可能是無痕模式），關掉後進度會消失';
  go('result');
}

function showEvening(): void {
  state = closedShop();
  $('next-day').textContent = `開始第 ${save.day} 天`;
  $('open-store').textContent = SALE_KINDS.some(canClaim) ? '家具商店 🎁' : '家具商店';
  // 上架的商品賣完了，提醒去補貨。
  $('open-goods').textContent = state.goods.some((s) => s.count === 0) ? '貨架商品 ❗' : '貨架商品';
  showTrophyButton();
  $('open-pantry').textContent = rawsOn(save.day).some((id) => have(save.pantry, id) === 0) ? '食材進貨 ❗' : '食材進貨';
  go('evening');
}

// ---------- 人物造型 ----------

const wardrobe = new Wardrobe({
  view,
  coins: () => save.coins,
  looks: () => save.looks,
  owned: () => save.owned,
  hasHelper: () => LEVELS[save.shop.level]!.helper.length > 0,
  save: (price, change) => pay(price, change),
});

/** 在試衣間拖曳，讓人物轉身 */
let turning: number | null = null;

// ---------- 擴建和搬家 ----------

/** 付錢並存檔；存不進去就還原，免得扣了錢卻沒留下。 */
function pay(price: number, change: Partial<Save>): boolean {
  const before = save;
  save = { ...save, ...change, coins: save.coins - price };
  if (!writeSave(save)) {
    save = before;
    alert('這支手機不能存檔（可能是無痕模式），所以沒有扣款');
    return false;
  }
  return true;
}

function buy(price: number, change: Partial<Save>): void {
  pay(price, change);
  state = closedShop();
  showManage();
}

const MANAGE_TABS = { decor: '🎨 換裝潢', room: '🔨 擴建搬家' };
let managing: keyof typeof MANAGE_TABS = 'decor';

function showManage(): void {
  const { shop, places } = save;
  const next = LEVELS[shop.level + 1];
  const expand = next
    ? card(`🔨 擴建：${next.name}`, next.perks, {
        label: '擴建',
        price: next.price,
        run: () => {
          if (!confirm(`要花 ${next.price} 金幣擴建成「${next.name}」嗎？`)) return;
          const bigger = expanded(shop);
          buy(next.price, { shop: bigger });
          const stored = (items?: Item[]) => items?.filter((i) => i.away).length ?? 0;
          if (save.shop === bigger && stored(bigger.items) > stored(shop.items)) alert('有些家具在新店面擺不下，先收進倉庫了，可以到「布置店面」再擺出來');
        },
      })
    : card(`🏆 ${LEVELS[shop.level]!.name}`, ['已經是最大的店面了']);

  const moves = PLACE_IDS.map((id) => {
    const { name, icon, about, price } = PLACES[id];
    const title = `${icon} ${name}`;
    if (shop.place === id) return card(title, [about, '目前開在這裡']);
    if (places.includes(id)) {
      return card(title, [about, '已經買下，隨時可以搬'], { label: '搬過去', price: 0, run: () => buy(0, { shop: { ...shop, place: id } }) });
    }
    return card(title, [about, '買下後來回搬都免費，擴建等級會保留'], {
      label: '買下並搬家',
      price,
      run: () => {
        if (confirm(`要花 ${price} 金幣買下「${name}」並搬過去嗎？`)) buy(price, { shop: { ...shop, place: id }, places: [...places, id] });
      },
    });
  });
  setText('manage-coins', `🪙 ${save.coins}`);
  $('manage-tabs').replaceChildren(
    ...(Object.keys(MANAGE_TABS) as (keyof typeof MANAGE_TABS)[]).map((id) => {
      const button = Object.assign(document.createElement('button'), { textContent: MANAGE_TABS[id], className: id === managing ? 'on' : '' });
      button.addEventListener('click', () => {
        managing = id;
        showManage();
        $('manage-cards').scrollLeft = 0;
      });
      return button;
    }),
  );
  $('manage-cards').replaceChildren(...(managing === 'decor' ? DECOR_IDS.map(decorCard) : [expand, ...moves]));
  go('manage');
}

/** 換裝潢；地點原本的樣子不記下來，搬家時才會跟著換。 */
function withDecor(id: DecorId): Save['shop'] {
  const { decor: _, ...shop } = save.shop;
  return id === shop.place ? shop : { ...shop, decor: id };
}

function decorCard(id: DecorId): HTMLElement {
  const { name, icon, about, price } = DECOR_INFO[id];
  const title = `${icon} ${name}`;
  const now = decorOf(save.shop) === id;
  const use = () => buy(0, { shop: withDecor(id) });
  const box = now
    ? card(title, [about, '目前的裝潢'])
    : ownsDecor(save, id)
      ? card(title, [about], { label: '換上', price: 0, run: use })
      : price === 0
        ? card(title, [about, `買下「${PLACES[id as keyof typeof PLACES].name}」這個地點就送`])
        : card(title, [about], {
            label: '買下',
            price,
            run: () => {
              if (confirm(`要花 ${price} 金幣把店面換成「${name}」嗎？買下後隨時可以換回來`)) buy(price, { shop: withDecor(id), decors: [...save.decors, id as StyleDecorId] });
            },
          });
  box.prepend(Object.assign(document.createElement('img'), { src: view.decorPhoto(id), alt: '' }));
  if (now) box.className = 'on';
  return box;
}

function card(title: string, lines: string[], action?: { label: string; price: number; blocked?: boolean; run: () => void }): HTMLElement {
  const box = document.createElement('section');
  const list = document.createElement('ul');
  list.append(...lines.map((text) => Object.assign(document.createElement('li'), { textContent: text })));
  box.append(Object.assign(document.createElement('h3'), { textContent: title }), list);
  if (action) {
    const { label, price, blocked = false, run } = action;
    const short = price - save.coins;
    const button = Object.assign(document.createElement('button'), {
      className: 'buy',
      disabled: blocked || short > 0,
      textContent: short > 0 ? `🪙 ${price}（還差 ${short}）` : price > 0 ? `${label} 🪙 ${price}` : label,
    });
    button.addEventListener('click', run);
    box.append(button);
  }
  return box;
}

// ---------- 家具商店 ----------

let style: StyleId = 'sweets';
let category: Category | 'pet' = 'seat';
/** 剛買到的家具，按「去擺放」就直接擺出來 */
let bought: SaleKind | null = null;

const ownedOf = (kind: SaleKind) => layoutOf(save.shop).items.filter((i) => i.kind === kind);

function progressOf({ kind }: Goal): number {
  switch (kind) {
    case 'served':
      return save.served;
    case 'days':
      return save.day - 1;
    case 'level':
      return save.shop.level;
    case 'stars':
      return comfortStars(save.shop);
    case 'sold':
      return save.sold;
  }
}

const GOAL_TEXT: Record<Goal['kind'], (count: number) => string> = {
  served: (n) => `累計服務 ${n} 位客人`,
  days: (n) => `營業滿 ${n} 天`,
  level: (n) => `擴建成「${LEVELS[n]!.name}」`,
  stars: (n) => `舒適度達到 ${n} 顆星`,
  sold: (n) => `累計賣出 ${n} 件貨架商品`,
};

function canClaim(kind: SaleKind): boolean {
  const { goal } = KINDS[kind].sale!;
  return goal !== undefined && ownedOf(kind).length === 0 && progressOf(goal) >= goal.count;
}

function comfortText(comfort: number): string {
  const stars = starsOf(comfort);
  return `舒適度 ${comfort} ${'★'.repeat(stars)}${'☆'.repeat(STARS.length - stars)}`;
}

function showStore(message?: string): void {
  const { comfort } = layoutOf(save.shop);
  const pets = save.shop.pets?.length ?? 0;
  const inPets = category === 'pet';
  const stars = starsOf(comfort);
  const percent = (per: number) => Math.round(stars * per * 100);
  const bonus = stars > 0 ? `客人耐心 +${percent(STAR_PATIENCE)}%、消費 +${percent(STAR_SPENDING)}%` : `滿 ${STARS[0]} 有第一顆星，客人會更有耐心`;
  const petText = `寵物 ${pets}/${petLimit(save.shop.level)} 隻｜${save.shop.level < LEVELS.length - 1 ? '每擴建一次可以多養 1 隻' : '已經是最多的了'}｜每隻舒適度 +${PET_COMFORT}`;
  $('store-info').textContent = message ?? (inPets ? petText : `${comfortText(comfort)}｜${bonus}`);
  $('store-style').hidden = inPets;
  $('store-place').hidden = bought === null;
  $('store-style').replaceChildren(
    ...(Object.keys(STYLES) as StyleId[]).map((id) => {
      const { name, kinds } = STYLES[id];
      return Object.assign(document.createElement('option'), { value: id, textContent: name + (kinds.some(canClaim) ? ' 🎁' : ''), selected: id === style });
    }),
  );
  const kinds = STYLES[style].kinds;
  $('store-tabs').replaceChildren(
    ...([...Object.keys(CATEGORIES), 'pet'] as (Category | 'pet')[]).map((id) => {
      const gift = kinds.some((kind) => KINDS[kind].sale!.category === id && canClaim(kind));
      const button = Object.assign(document.createElement('button'), { textContent: (id === 'pet' ? '🐾 寵物' : CATEGORIES[id]) + (gift ? ' 🎁' : ''), className: id === category ? 'on' : '' });
      button.addEventListener('click', () => {
        category = id;
        showStore();
        $('store-cards').scrollLeft = 0;
      });
      return button;
    }),
  );
  $('store-cards').replaceChildren(...(inPets ? PET_IDS.map(petCard) : kinds.filter((kind) => KINDS[kind].sale!.category === category).map(furnitureCard)));
  go('store');
}

function petCard(id: PetId): HTMLElement {
  const { name, about, price } = PETS[id];
  const { shop } = save;
  const pets = shop.pets ?? [];
  const full = pets.length >= petLimit(shop.level);
  const box = pets.includes(id)
    ? card(name, [about, '已經是店裡的一份子了'])
    : card(name, full ? [about, '養滿了，擴建後才能再養'] : [about], {
        label: '帶回家',
        price,
        blocked: full,
        run: () => {
          if (!confirm(`要花 ${price} 金幣帶「${name}」回家嗎？`)) return;
          if (!pay(price, { shop: { ...shop, pets: [...pets, id] } })) return showStore();
          state = closedShop();
          bought = null;
          playEffect(PETS[id].kind);
          showStore(`${name}來店裡了！點牠，牠就會跑過來撒嬌`);
        },
      });
  box.prepend(Object.assign(document.createElement('img'), { src: view.petPhoto(id), alt: '' }));
  return box;
}

function furnitureCard(kind: SaleKind): HTMLElement {
  const { name, comfort, sale, racks, play } = KINDS[kind];
  const { price, goal } = sale!;
  const owned = ownedOf(kind).length;
  const notes = [`舒適度 +${comfort}${owned > 0 ? `｜已有 ${owned} 件` : ''}`];
  if (play) notes.push('✨ 點了會動的互動家具');
  if (racks) notes.push(`可以賣 ${racks.length} 種商品`);
  let box: HTMLElement;
  if (owned >= mostOf(kind)) {
    box = card(name, [...notes, goal ? '已經領到了' : `同一款最多 ${mostOf(kind)} 件`]);
  } else if (goal) {
    notes.push(`${GOAL_TEXT[goal.kind](goal.count)}（${Math.min(progressOf(goal), goal.count)}/${goal.count}）`);
    box = card(name, notes, { label: canClaim(kind) ? '🎁 免費領取' : '🔒 還沒達成', price: 0, blocked: !canClaim(kind), run: () => takeHome(kind, 0) });
  } else {
    if (owned >= COMFORT_REPEAT) notes.push('再買不會加更多舒適度');
    box = card(name, notes, {
      label: '購買',
      price,
      run: () => {
        if (confirm(`要花 ${price} 金幣買「${name}」嗎？`)) takeHome(kind, price);
      },
    });
  }
  box.prepend(Object.assign(document.createElement('img'), { src: view.photo(kind), alt: '' }));
  return box;
}

/** 買到或領到的家具先進倉庫，再到布置畫面擺出來。 */
function takeHome(kind: SaleKind, price: number): void {
  const { width, depth } = ROOMS[save.shop.level]!;
  const item: Item = { kind, x: Math.round(width / 2), y: depth - 1.5, flip: false, away: true };
  const items = [...layoutOf(save.shop).items, item];
  const { scrollLeft } = $('store-cards');
  if (!pay(price, { shop: { ...save.shop, items } })) return showStore();
  bought = kind;
  showStore(`「${KINDS[kind].name}」放進倉庫了，擺出來才會加舒適度`);
  $('store-cards').scrollLeft = scrollLeft;
}

// ---------- 貨架商品 ----------

/** 一次進幾個；「全部補貨」補到幾個 */
const BATCH = 5;
const REFILL = 10;

const ownedGoods = (id: GoodsId): Owned => save.goods[id] ?? { count: 0, price: GOODS[id].fair, out: false };

function changeGoods(changes: Partial<Record<GoodsId, Owned>>, cost = 0): void {
  pay(cost, { goods: { ...save.goods, ...changes } });
  state = closedShop();
  showGoods();
}

function showGoods(): void {
  const layout = layoutOf(save.shop);
  const room = shelfRoom(layout);
  const out = shelfStock();
  const blocked = layout.blockedShelves > 0 ? `｜⚠️ 有 ${layout.blockedShelves} 座貨架客人走不到` : '';
  $('goods-info').textContent =
    (room > 0 ? `貨架用了 ${Math.min(out.length, room)}/${room} 格｜客人吃完會自己去逛｜累計賣出 ${save.sold} 件` : '要先有貨架：到家具商店的「櫃架」買一座，擺出來就能賣商品') + blocked;

  const refill = $<HTMLButtonElement>('goods-refill');
  const low = out.slice(0, room).filter((s) => s.count < REFILL);
  const cost = low.reduce((sum, { id, count }) => sum + (REFILL - count) * GOODS[id].cost, 0);
  refill.hidden = low.length === 0;
  refill.disabled = cost > save.coins;
  refill.textContent = `上架的都補到 ${REFILL} 個 🪙 ${cost}`;
  refill.onclick = () => changeGoods(Object.fromEntries(low.map(({ id }) => [id, { ...ownedGoods(id), count: REFILL }])), cost);

  const cards = $('goods-cards');
  const { scrollLeft } = cards;
  cards.replaceChildren(...GOODS_IDS.map((id) => goodsCard(id, out.findIndex((s) => s.id === id), out.length, room)));
  go('goods');
  cards.scrollLeft = scrollLeft;
}

/** at 是上架中的第幾種，-1 代表沒上架 */
function goodsCard(id: GoodsId, at: number, shown: number, room: number): HTMLElement {
  const { name, cost, fair } = GOODS[id];
  const owned = ownedGoods(id);
  const { count, price, out } = owned;
  const box = document.createElement('section');
  const make = (tag: string, text: string, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
  const button = (text: string, className: string, disabled: boolean, run: () => void) => {
    const b = make('button', text, className) as HTMLButtonElement;
    b.disabled = disabled;
    b.addEventListener('click', run);
    return b;
  };
  const line = (className: string, ...parts: HTMLElement[]) => {
    const row = make('div', '', className);
    row.append(...parts);
    return row;
  };

  const about = make('div', '');
  about.append(make('h3', name), make('p', `進價 ${cost}｜行情 ${fair}`), make('p', `庫存 ${count} 個`, count === 0 && out ? 'bad' : ''));
  const photo = Object.assign(document.createElement('img'), { src: view.goodsPhoto(id), alt: '' });

  const setPrice = (value: number) => changeGoods({ [id]: { ...owned, price: value } });
  const minus = button('−', 'step', price <= cost, () => setPrice(Math.max(cost, price - PRICE_STEP)));
  const plus = button('＋', 'step', price >= highestPrice(id), () => setPrice(Math.min(highestPrice(id), price + PRICE_STEP)));
  minus.ariaLabel = '降價';
  plus.ariaLabel = '漲價';

  const share = Math.round(buyChance(id, price, comfortStars(save.shop)) * 10);
  const missing = out && at >= room;
  const mood = missing ? '⚠️ 貨架不夠，擺不出來' : share === 0 ? '太貴了，沒有人會買' : `看到的客人約 ${share} 成會買`;

  const batch = Math.min(BATCH, MOST_STOCK - count);
  const total = batch * cost;
  const stock = button(batch > 0 ? `進 ${batch} 個 🪙${total}` : '庫存滿了', 'buy', batch === 0 || total > save.coins, () =>
    // 第一次進貨就順便上架。
    changeGoods({ [id]: { ...owned, count: count + batch, out: out || (count === 0 && shown < room) } }, total),
  );
  const full = !out && shown >= room;
  const shelve = button(out ? '下架' : full ? '沒空格' : '上架', out ? 'buy off' : 'buy on', full || (!out && count === 0), () => changeGoods({ [id]: { ...owned, out: !out } }));

  if (out && !missing) box.className = 'out';
  box.append(line('about', photo, about), line('price', minus, make('b', `賣 🪙 ${price}`), plus), make('p', mood, missing || share === 0 ? 'bad' : ''), line('act', stock, shelve));
  return box;
}

// ---------- 食材進貨 ----------

const rawCost = (id: RawId, count: number) => RAWS[id].cost * count;

/** 進貨；打烊後的店直接跟著改，不用重做。 */
function buyRaws(counts: Partial<Record<RawId, number>>): void {
  keepPantry();
  const pantry: Pantry = { ...save.pantry };
  let cost = 0;
  for (const [id, n] of Object.entries(counts) as [RawId, number][]) {
    pantry[id] = have(pantry, id) + n;
    cost += rawCost(id, n);
  }
  if (cost > save.coins || !pay(cost, { pantry })) return showPantry();
  state.pantry = { ...pantry };
  showPantry();
}

/** 補到建議量要進多少 */
function refillCounts(): Partial<Record<RawId, number>> {
  return Object.fromEntries(rawsOn(save.day).flatMap((id) => (have(save.pantry, id) < WANT[id] ? [[id, WANT[id] - have(save.pantry, id)]] : [])));
}

function showPantry(): void {
  const raws = rawsOn(save.day);
  const prepped = PREP_IDS.filter((id) => have(save.pantry, id) > 0).map((id) => `${stuffInfo(id).icon}${stuffInfo(id).name} ${have(save.pantry, id)}`);
  setText('pantry-coins', `🪙 ${save.coins}`);
  $('pantry-info').textContent = `備好的料：${prepped.length > 0 ? prepped.join('、') : '還沒有'}｜原料用完就做不出那道餐點`;
  const refill = refillCounts();
  const cost = (Object.entries(refill) as [RawId, number][]).reduce((sum, [id, n]) => sum + rawCost(id, n), 0);
  const all = $<HTMLButtonElement>('pantry-refill');
  all.hidden = cost === 0;
  all.disabled = cost > save.coins;
  all.textContent = `全部補到建議量 🪙 ${cost}`;
  all.onclick = () => buyRaws(refill);
  const cards = $('pantry-cards');
  const { scrollLeft } = cards;
  cards.replaceChildren(
    ...raws.map((id) => {
      const { name, icon, cost: each } = RAWS[id];
      const count = have(save.pantry, id);
      const box = document.createElement('section');
      const batch = Math.min(PACK, MOST_PANTRY - count);
      const button = Object.assign(document.createElement('button'), {
        className: 'buy',
        disabled: batch === 0 || rawCost(id, batch) > save.coins,
        textContent: batch === 0 ? '放滿了' : `進 ${batch} 份 🪙${rawCost(id, batch)}`,
      });
      button.addEventListener('click', () => buyRaws({ [id]: batch }));
      box.append(
        Object.assign(document.createElement('i'), { textContent: icon }),
        Object.assign(document.createElement('h3'), { textContent: name }),
        Object.assign(document.createElement('p'), { textContent: `庫存 ${count}｜每份 ${each}`, className: count === 0 ? 'bad' : count < WANT[id] / 2 ? 'low' : '' }),
        button,
      );
      return box;
    }),
  );
  go('pantry');
  cards.scrollLeft = scrollLeft;
}

// ---------- 成就 ----------

setGiftCount(GIFTS.length);

const canTake = (id: TrophyId) => !save.trophies.includes(id) && isDone(save, id);

function showTrophyButton(): void {
  const ready = TROPHY_IDS.filter(canTake).length;
  $('trophy').textContent = ready > 0 ? `🏆 ${ready}` : '🏆';
  $('trophy').classList.toggle('ready', ready > 0);
}

function takeTrophies(ids: TrophyId[]): void {
  const reward = ids.reduce((sum, id) => sum + TROPHIES[id].reward, 0);
  if (ids.length > 0 && pay(-reward, { trophies: [...save.trophies, ...ids] })) playEffect('sparkle');
  showTrophies();
}

function showTrophies(): void {
  const ready = TROPHY_IDS.filter(canTake);
  setText('trophies-coins', `🪙 ${save.coins}`);
  $('trophies-info').textContent = `已完成 ${save.trophies.length} / ${TROPHY_IDS.length}｜達成目標就能領金幣`;
  const all = $<HTMLButtonElement>('trophies-all');
  all.hidden = ready.length < 2;
  all.textContent = `全部領取 🪙 ${ready.reduce((sum, id) => sum + TROPHIES[id].reward, 0)}`;
  all.onclick = () => takeTrophies(ready);
  /** 能領的排前面，領過的排最後 */
  const order = (id: TrophyId) => (canTake(id) ? 0 : save.trophies.includes(id) ? 2 : 1);
  const ids = [...TROPHY_IDS].sort((a, b) => order(a) - order(b));
  const cards = $('trophies-cards');
  const { scrollLeft } = cards;
  cards.replaceChildren(
    ...ids.map((id) => {
      const { icon, name, measure, count, reward } = TROPHIES[id];
      const have = Math.min(count, measureOf(save, measure));
      const box = document.createElement('section');
      box.className = ['ready', '', 'got'][order(id)]!;
      const meter = Object.assign(document.createElement('div'), { className: 'meter' });
      const bar = document.createElement('b');
      bar.style.width = `${(have / count) * 100}%`;
      meter.append(bar);
      const button = Object.assign(document.createElement('button'), {
        className: 'buy',
        disabled: order(id) !== 0,
        textContent: order(id) === 2 ? '已領取 ✓' : `領取 🪙${reward}`,
      });
      button.addEventListener('click', () => takeTrophies([id]));
      box.append(
        Object.assign(document.createElement('i'), { textContent: icon }),
        Object.assign(document.createElement('h3'), { textContent: name }),
        Object.assign(document.createElement('p'), { textContent: `${TROPHY_TEXT[measure](count)}（${have}/${count}）` }),
        meter,
        button,
      );
      return box;
    }),
  );
  go('trophies');
  showTrophyButton();
  cards.scrollLeft = scrollLeft;
}

// ---------- 拉花和擺盤 ----------

const art = new ArtGame($('art'), (item, grade) => {
  if (screen === 'playing') showEvents(flair(state, ME, item, grade));
});

// ---------- 布置店面 ----------

/** 還沒存的擺法 */
let draft: Item[] = [];
let selected: number | null = null;
/** 拖曳中：手指和家具中心的距離、拖曳前的位置 */
let drag: { pointer: number; dx: number; dy: number; from: Item } | null = null;

function startArrange(): void {
  state = closedShop();
  draft = layoutOf(save.shop).items.map((item) => ({ ...item }));
  selected = null;
  drag = null;
  go('arrange');
  view.startArranging(true, save.shop);
  showArrange('按住家具拖曳；紅色的地方是走道，要留空');
}

function showArrange(message?: string): void {
  const item = selected === null ? null : draft[selected]!;
  const trouble = item && !item.away ? problem(ROOMS[save.shop.level]!, draft) : null;
  view.showItems(draft, selected, trouble === null);
  if (message !== undefined) $('arrange-info').textContent = message;
  $('arrange-info').classList.toggle('bad', drag !== null && trouble !== null);
  if (drag) $('arrange-info').textContent = trouble ?? '放開就會擺在這裡';
  $('arrange-flip').hidden = !item;
  $('arrange-store').hidden = !item;
  $('arrange-comfort').textContent = comfortText(comfortOf(draft) + petComfort(save.shop));
  if (drag) return;
  // 倉庫裡同款的放在同一顆按鈕。
  const stored = draft.filter((i) => i.away);
  $('arrange-away').replaceChildren(
    ...[...new Set(stored.map((i) => i.kind))].map((kind) => {
      const { icon, name } = KINDS[kind];
      const count = stored.filter((i) => i.kind === kind).length;
      const button = Object.assign(document.createElement('button'), { textContent: `${icon} 擺出${name}${count > 1 ? ` ×${count}` : ''}` });
      button.addEventListener('click', () => bringOut(draft.findIndex((i) => i.kind === kind && i.away)));
      return button;
    }),
  );
}

/** 擺好之後的提示；貨架擺在客人走不到的地方要提醒。 */
const placedText = (text: string) =>
  selected !== null && isShelfBlocked(ROOMS[save.shop.level]!, draft, selected) ? '⚠️ 客人走不到這座貨架，商品會賣不掉；旁邊留一點空位' : text;

/** 改一件家具；不能這樣放就還原。 */
function tryItem(index: number, change: Partial<Item>, done: string): void {
  const before = draft[index]!;
  draft[index] = { ...before, ...change };
  const trouble = problem(ROOMS[save.shop.level]!, draft);
  if (trouble) draft[index] = before;
  showArrange(trouble ?? placedText(done));
}

function bringOut(index: number): void {
  const base = ROOMS[save.shop.level]!;
  const isSeat = KINDS[draft[index]!.kind].seat;
  if (isSeat && draft.filter((i) => KINDS[i.kind].seat && !i.away).length >= seatLimit(base)) {
    return showArrange(`這個店面最多擺 ${seatLimit(base)} 組座位，先點一組舊的「收起來」`);
  }
  const others = draft.filter((_, i) => i !== index);
  const spot = findSpot(base, others, draft[index]!);
  if (!spot) return showArrange('店裡沒有空位了，先挪開一些家具');
  draft[index] = spot;
  selected = index;
  showArrange(placedText('擺出來了，可以拖到喜歡的地方'));
}

function endArrange(keep: boolean): void {
  if (keep) {
    const before = save;
    save = { ...save, shop: { ...save.shop, items: draft } };
    if (!writeSave(save)) {
      save = before;
      alert('這支手機不能存檔（可能是無痕模式），這次的擺法沒有存下來');
    }
  }
  // 取消時把家具放回存檔裡的位置。
  view.showItems(layoutOf(save.shop).items, null, true);
  view.startArranging(false, save.shop);
  showEvening();
}

function dragStart(event: PointerEvent): void {
  if (drag) return;
  selected = view.itemAt(draft, event.clientX, event.clientY);
  if (selected === null) return showArrange('按住家具拖曳；紅色的地方是走道，要留空');
  const at = view.floorAt(event.clientX, event.clientY);
  const from = draft[selected]!;
  drag = { pointer: event.pointerId, dx: from.x - at.x, dy: from.y - at.y, from };
  $('shop').setPointerCapture(event.pointerId);
  showArrange();
}

function dragMove(event: PointerEvent): void {
  if (drag?.pointer !== event.pointerId || selected === null) return;
  const at = view.floorAt(event.clientX, event.clientY);
  const { width, depth } = ROOMS[save.shop.level]!;
  const snap = (value: number, max: number) => Math.round(Math.max(0, Math.min(max, value)) * 10) / 10;
  draft[selected] = { ...drag.from, x: snap(at.x + drag.dx, width), y: snap(at.y + drag.dy, depth) };
  showArrange();
}

function dragEnd(event: PointerEvent): void {
  if (drag?.pointer !== event.pointerId || selected === null) return;
  const { from } = drag;
  // 系統中斷觸控（例如來電）就當作沒拖。
  const trouble = event.type === 'pointercancel' ? '已取消這次移動' : problem(ROOMS[save.shop.level]!, draft);
  if (trouble) draft[selected] = from;
  drag = null;
  showArrange(trouble ? `${trouble}，已放回原位` : placedText('擺好了；可以翻轉，或繼續搬別的'));
}

// ---------- 操作 ----------

function doAction(action: Action): void {
  act(state, ME, action);
}

const me = () => state.players.find((p) => p.id === ME)!;
const tell = (text: string) => view.addEvents([{ kind: 'blocked', text, x: me().x, y: me().y }]);
const namesOf = (ids: StuffId[]) => ids.map((id) => stuffInfo(id).name).join('、');
const amountText = (needs: Partial<Record<StuffId, number>>) =>
  (Object.entries(needs) as [StuffId, number][]).map(([id, n]) => `${stuffInfo(id).icon}${n > 1 ? `×${n}` : ''}`).join('＋');

/** 點機器：做好了就拿出來，正在做就等，閒著就選要做什麼。 */
function useMachine(machine: MachineId): void {
  const job = state.machines[machine];
  if (job && job.left <= 0) return doAction({ kind: 'collect', machine });
  if (job) return tell(`${MACHINES[machine].name}還在做`);
  openMachine(machine);
}

function openMachine(machine: MachineId): void {
  if (picking === machine) return closePicker();
  picking = machine;
  const picker = $('picker');
  const recipes = recipesOn(machine, state.menuDay);
  picker.style.gridTemplateColumns = `repeat(${recipes.length}, auto)`;
  picker.classList.remove('many');
  picker.classList.add('kitchen');
  picker.replaceChildren(
    ...recipes.map((index) => {
      const { needs, makes, count, time } = recipeOf(machine, index)!;
      const short = lacking(state.pantry, needs);
      const button = document.createElement('button');
      const info = stuffInfo(makes);
      button.append(
        Object.assign(document.createElement('span'), { className: 'icon', textContent: info.icon }),
        `${info.name} ×${count}`,
        Object.assign(document.createElement('small'), { textContent: short.length > 0 ? `缺${namesOf(short)}` : `${amountText(needs)}｜${time} 秒` }),
        Object.assign(document.createElement('span'), { className: 'count stock', textContent: String(have(state.pantry, makes)) }),
      );
      if (short.length > 0) button.className = 'short';
      button.addEventListener('click', () => {
        closePicker();
        if (short.length > 0) return tell(`缺${namesOf(short)}${short.some((id) => id in RAWS) ? '，晚上可以進貨' : ''}`);
        doAction({ kind: 'start', machine, recipe: index });
      });
      return button;
    }),
  );
  picker.hidden = false;
  placePicker();
}

/** 放在下方按鈕的上面，不管從按鈕或店裡打開，位置都固定。 */
function placePicker(): void {
  const bar = screen === 'evening' ? $('evening') : $('dock');
  $('picker').style.bottom = `${innerHeight - bar.getBoundingClientRect().top + 8}px`;
}

function openPicker(station: StationId): void {
  if (picking === station) return closePicker();
  picking = station;
  const missing = missingItems(state);
  const picker = $('picker');
  picker.classList.remove('kitchen');
  const count = itemsFor(station, state.day).length;
  // 種類多的時候排成兩排，每排一樣多。
  picker.style.gridTemplateColumns = `repeat(${count > 5 ? Math.ceil(count / 2) : count}, auto)`;
  picker.classList.toggle('many', count > 5);
  picker.replaceChildren(
    ...itemsFor(station, state.day).map((id) => {
      const button = document.createElement('button');
      const icon = Object.assign(document.createElement('span'), { className: 'icon', textContent: MENU[id].icon });
      button.append(icon, MENU[id].name);
      const count = missing.get(id) ?? 0;
      const short = lacking(state.pantry, NEEDS[id]);
      if (count > 0) {
        button.className = 'wanted';
        button.append(Object.assign(document.createElement('span'), { className: 'count', textContent: `×${count}` }));
      }
      if (short.length > 0) {
        button.classList.add('short');
        button.append(Object.assign(document.createElement('small'), { textContent: `缺${namesOf(short)}` }));
      }
      button.addEventListener('click', () => {
        closePicker();
        if (short.length > 0) return tell(`缺${namesOf(short)}，先到後面廚房備料`);
        doAction({ kind: 'make', item: id });
      });
      return button;
    }),
  );
  picker.hidden = false;
  placePicker();
}

/** 店裡發生的事：畫面上的反應，加上互動家具的聲音。 */
function showEvents(events: GameEvent[]): void {
  view.addEvents(events);
  // 打烊後備好的料馬上存起來。
  const batches = events.filter((e) => e.kind === 'prepped').length;
  if (state.phase === 'closed' && batches > 0) {
    save = { ...save, record: { ...save.record, prepped: save.record.prepped + batches } };
    keepPantry();
    writeSave(save);
  }
  for (const e of events) {
    if (e.kind === 'prepped') playEffect('sparkle');
    if (e.kind === 'made' && e.player === ME && screen === 'playing' && picking === null) art.start(e.item);
    if (e.kind === 'flair' && e.perfect) playEffect('sparkle');
    if (e.kind !== 'play') continue;
    const play = KINDS[layoutOf(state.shop).items[e.item]!.kind].play;
    if (play === 'piano' || play === 'jukebox' || play === 'musicBox') playSong(play);
    else if (play === 'spin') playSong('musicBox');
    else if (play === 'hop') playEffect('boing');
    else if (play === 'launch') playEffect('launch');
    else if (play === 'float') playEffect('hover');
    else if (play === 'rock') playEffect('boing');
    else playEffect('sparkle');
  }
}

function showSound(): void {
  $('sound').textContent = isSoundOn() ? '🔊' : '🔇';
  $('sound').ariaLabel = isSoundOn() ? '關掉聲音' : '打開聲音';
}

function closePicker(): void {
  picking = null;
  $('picker').hidden = true;
}

$('shop').addEventListener('pointerdown', (event) => {
  if (screen === 'arrange') return dragStart(event);
  if (screen !== 'playing' && screen !== 'evening') return;
  const hit = view.hitTest(state, ME, event.clientX, event.clientY);
  if (hit?.kind === 'menu') {
    openPicker(hit.station);
    return;
  }
  if (hit?.kind === 'machine') {
    useMachine(hit.machine);
    return;
  }
  closePicker();
  if (hit?.kind === 'pet') {
    const pet = view.callPet(hit.pet, state.players.find((p) => p.id !== HELPER)!);
    if (pet) playEffect(PETS[pet].kind);
  } else if (hit?.kind === 'staff') {
    view.greet(hit.staff);
    playEffect('hello');
  } else if (hit) doAction(hit);
});
// 手機只准在點擊的當下打開聲音。
for (const type of ['pointerdown', 'pointerup'] as const) document.addEventListener(type, unlockSound, true);
$('sound').addEventListener('click', () => {
  setSound(!isSoundOn());
  showSound();
});
showSound();

for (const button of document.querySelectorAll<HTMLButtonElement>('#dock button')) {
  button.addEventListener('click', () => openPicker(button.dataset.station as StationId));
}
// 有進度時先回到打烊後的店，可以先擴建再開始下一天。
$('play').addEventListener('click', () => {
  if (!ready) location.reload();
  else if (save.day > 1) showEvening();
  else startDay();
});
/** 從哪個畫面打開試衣間，關掉就回到那裡 */
let fromTitle = false;
for (const id of ['open-wardrobe', 'title-wardrobe']) {
  $(id).addEventListener('click', () => {
    fromTitle = screen === 'title';
    go('wardrobe');
    wardrobe.open();
  });
}
$('close-wardrobe').addEventListener('click', () => {
  wardrobe.close();
  if (fromTitle) go('title');
  else showEvening();
});
$('shop').addEventListener('pointerdown', (event) => {
  if (screen === 'wardrobe') turning = event.clientX;
});
addEventListener('pointermove', (event) => {
  if (screen !== 'wardrobe' || turning === null) return;
  view.turnModel(event.clientX - turning);
  turning = event.clientX;
});
for (const type of ['pointerup', 'pointercancel'] as const) addEventListener(type, () => (turning = null));
$('shop').addEventListener('pointermove', dragMove);
$('shop').addEventListener('pointerup', dragEnd);
$('shop').addEventListener('pointercancel', dragEnd);
$('open-arrange').addEventListener('click', startArrange);
$('arrange-done').addEventListener('click', () => endArrange(true));
$('arrange-cancel').addEventListener('click', () => endArrange(false));
$('arrange-flip').addEventListener('click', () => {
  if (selected !== null) tryItem(selected, flipped(draft[selected]!), '翻轉好了');
});
$('arrange-store').addEventListener('click', () => {
  if (selected === null) return;
  const index = selected;
  selected = null;
  tryItem(index, { away: true }, '收起來了，想用時再擺出來');
});
$('arrange-reset').addEventListener('click', () => {
  selected = null;
  draft = resetItems(ROOMS[save.shop.level]!, draft);
  showArrange('已改回預設擺法，買來的家具先收進倉庫；按「完成」才會存');
});
$('open-manage').addEventListener('click', showManage);
$('open-store').addEventListener('click', () => {
  bought = null;
  showStore();
});
$('close-store').addEventListener('click', showEvening);
$('store-style').addEventListener('change', () => {
  style = $<HTMLSelectElement>('store-style').value as StyleId;
  showStore();
  $('store-cards').scrollLeft = 0;
});
$('open-goods').addEventListener('click', showGoods);
$('open-pantry').addEventListener('click', showPantry);
$('trophy').addEventListener('click', showTrophies);
$('close-trophies').addEventListener('click', showEvening);
$('close-pantry').addEventListener('click', showEvening);
$('close-goods').addEventListener('click', showEvening);
$('store-place').addEventListener('click', () => {
  const kind = bought;
  startArrange();
  const index = draft.findIndex((i) => i.kind === kind && i.away);
  if (index >= 0) bringOut(index);
});
$('close-manage').addEventListener('click', showEvening);
$('next-day').addEventListener('click', startDay);
$('to-evening').addEventListener('click', showEvening);
$('pause').addEventListener('click', () => go('paused'));
$('resume').addEventListener('click', () => go('playing'));
$('quit').addEventListener('click', () => {
  state = newDay();
  go('title');
});
$('reset').addEventListener('click', () => {
  if (!confirm('要從第 1 天重新開店嗎？目前的金幣和進度會清掉。')) return;
  save = newSave();
  writeSave(save);
  state = newDay();
  showTitle();
});

// 切到背景或鎖螢幕就暫停，回來再自己按繼續。
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'playing') go('paused');
});

// ---------- 上方資訊和提示 ----------

function setText(id: string, text: string): void {
  const element = $(id);
  if (element.textContent !== text) element.textContent = text;
}

function updateHud(): void {
  const open = state.phase === 'open';
  setText('day', `第 ${state.day} 天`);
  setText('coins', `🪙 ${open ? save.coins + state.stats.sales + state.stats.tips + state.stats.goods : save.coins}`);
  const left = Math.ceil(state.timeLeft);
  const last = open && left <= LAST_ENTRY_SECONDS;
  setText('clock-text', !open ? '已打烊' : `${last ? '快打烊 ' : ''}${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
  $('clock').classList.toggle('last', last);
  $('clock-fill').style.transform = `scaleX(${state.timeLeft / DAY_SECONDS})`;

  const hint = screen === 'evening' ? eveningText() : screen !== 'playing' ? '' : state.day === 1 ? hintText() : state.timeLeft > DAY_SECONDS - NEWS_SECONDS ? newsText() : '';
  $('hint').hidden = !hint;
  setText('hint', hint);
}

/** 打烊後的提示：前幾天教怎麼備料 */
function eveningText(): string {
  if (state.players[0]!.tasks.length > 0 || save.day > 4) return '';
  if (rawsOn(save.day).some((id) => have(state.pantry, id) === 0)) return '有原料用完了，到「食材進貨」補貨';
  return '打烊後可以點後面廚房的機器慢慢備料，明天就不用急';
}

/** 開店後，新菜單的消息顯示幾秒 */
const NEWS_SECONDS = 8;

function newsText(): string {
  const fresh = newItems(state.day).map((id) => `${MENU[id].icon} ${MENU[id].name}`);
  return fresh.length > 0 ? `🎉 今天開始賣 ${fresh.join('、')}` : '';
}

/** 新手教學要指的機器：做好的先拿，再來是缺料的下一步。 */
function guideMachine(): MachineId | null {
  const ids = Object.keys(state.machines) as MachineId[];
  const ready = ids.find((id) => state.machines[id] && state.machines[id]!.left <= 0);
  if (ready) return ready;
  const busy = (id: MachineId) => state.machines[id] !== null;
  for (const [item, count] of missingItems(state)) {
    if (count <= 0) continue;
    for (const stuff of lacking(state.pantry, NEEDS[item])) {
      const step = nextStep(state.pantry, stuff, state.menuDay, busy);
      if (step) return step.machine;
    }
  }
  return null;
}

/** 第一天的操作提示：看目前最該做什麼。 */
function hintText(): string {
  const { hands, tasks } = state.players[0]!;
  if (tasks.length > 0) return '';
  const smoking = (Object.keys(state.machines) as MachineId[]).find((id) => state.machines[id] && isSmoking(id, state.machines[id]!));
  if (smoking) return `${MACHINES[smoking].name}冒煙了！快點它把東西拿出來`;
  const waiting = state.customers.filter((c) => c.state === 'waiting');
  const wanted = waiting.flatMap((c) => c.order.filter((line) => !line.served).map((line) => line.item));
  if (hands.some((item) => wanted.includes(item))) return '點要這份餐點的客人，送過去';
  const most = LEVELS[state.shop.level]!.hands;
  if (hands.length === most) return '沒有客人要手上的餐點，可以點垃圾桶丟掉';
  const slots = Object.values(state.stations).flat();
  if (slots.some((slot) => slot && slot.left <= 0)) return `點做好的餐點，拿到手上（最多 ${most} 份）`;
  if (state.customers.some((c) => c.state === 'ready')) return '點舉手的客人，幫他點單';
  const done = (Object.keys(state.machines) as MachineId[]).find((id) => state.machines[id] && state.machines[id]!.left <= 0);
  if (done) return `點後面廚房的${MACHINES[done].name}，把做好的東西拿出來`;
  const missing = [...missingItems(state)].find(([, count]) => count > 0);
  if (missing) {
    const short = lacking(state.pantry, NEEDS[missing[0]]);
    const next = guideMachine();
    if (short.length > 0 && next) return `${MENU[missing[0]].name}缺${namesOf(short)}：點後面廚房的${MACHINES[next].name}`;
    if (short.length > 0) return `${MENU[missing[0]].name}缺${namesOf(short)}，機器正在做，等一下`;
    return `點「${MENU[missing[0]].station === 'drink' ? '飲品製作' : '甜點製作'}」，做 ${MENU[missing[0]].icon} ${MENU[missing[0]].name}`;
  }
  if (state.dirty.includes(true)) return '點有髒盤子的桌子，收乾淨才能坐下一位';
  return '';
}

// ---------- 主迴圈 ----------

let last = performance.now();
let pending = 0;
let dockFor = '';
let dockShop: GameState['shop'] | null = null;

function frame(now: number): void {
  // 剛開始的那一格，瀏覽器給的時間可能比 last 還早。
  const dt = Math.min(Math.max(0, now - last) / 1000, 0.1);
  last = now;
  if (screen === 'playing' && !portrait.matches) {
    pending += dt;
    while (pending >= STEP && state.phase === 'open') {
      pending -= STEP;
      showEvents(step(state, STEP));
    }
    if (state.phase === 'closed') {
      pending = 0;
      finishDay();
    }
  } else if (screen === 'evening' && !portrait.matches) {
    // 打烊後玩家可以在店裡走走、玩家具。
    for (pending += dt; pending >= STEP; pending -= STEP) showEvents(step(state, STEP));
  }
  art.update(screen === 'playing' && !portrait.matches ? dt : 0);
  updateHud();
  // 前兩天，玩家閒著時指出該點的機器。
  view.guide(screen === 'playing' && state.day <= 2 && state.players[0]!.tasks.length === 0 ? guideMachine() : null);
  view.draw(state, dt, screen !== 'paused');
  // 按鈕要不要讓位，和螢幕大小、桌子位置有關；有變才重算。
  const bar = screen === 'playing' ? 'dock' : screen === 'evening' ? 'evening' : '';
  const size = bar && `${bar} ${innerWidth}x${innerHeight}`;
  if (bar && (dockFor !== size || dockShop !== state.shop)) {
    dockShop = state.shop;
    view.clearOf($(bar).getBoundingClientRect());
  }
  dockFor = size;
  requestAnimationFrame(frame);
}

/** 人物下載完才能開店；失敗時按鈕變成重試。 */
async function prepare(): Promise<void> {
  const play = $<HTMLButtonElement>('play');
  play.disabled = true;
  play.textContent = '準備中…';
  let failed = false;
  try {
    await loadAvatars((ratio) => {
      if (!failed) play.textContent = `準備中 ${Math.round(ratio * 100)}%`;
    });
    ready = true;
    showTitle();
  } catch {
    failed = true;
    $('title-info').textContent = '人物下載失敗，請確認網路後再試一次';
    play.textContent = '重試';
  }
  play.disabled = false;
}

go('title');
void prepare();
requestAnimationFrame(frame);

// 只有 `vite build --mode test` 會留下，正式版會整段移除。
if (import.meta.env.MODE === 'test') Object.assign(window, { game: { view, state: () => state, act: (a: Action) => act(state, ME, a), kitchen: { NEEDS, lacking, recipesOn, recipeOf, machines: MACHINES }, missing: missingItems, layout: () => layoutOf(state.shop), draft: () => draft, save: () => save, art } });
