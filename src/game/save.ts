// 單人模式的存檔。多人的店之後會用另一個 key，兩邊分開計算。
import type { Plans } from './arranger.ts';
import { DECOR_IDS, STYLE_DECOR_IDS, ownsDecor, type DecorId, type StyleDecorId } from './decors.ts';
import { KINDS, type SaleKind } from './furniture.ts';
import { GOODS, GOODS_IDS, MOST_STOCK, PRICE_STEP, highestPrice, type GoodsId } from './goods.ts';
import { CLOSER, KITCHEN, repairItems, roomOf, spreadItems, type Item } from './layout.ts';
import { MOST_PANTRY, PREP_IDS, RAW_IDS, STARTER, type Pantry } from './kitchen.ts';
import { DEFAULT_LOOKS, checkLook, checkLooks, checkOwned, GIFTS, type Look, type Looks, type OwnedId } from './outfits.ts';
import { isRank } from './ranks.ts';
import { RECORD_KEYS, TROPHY_IDS, newTally, type Tally, type TrophyId } from './trophies.ts';
import { PET_IDS, petLimit, type PetCare, type PetId } from './pets.ts';
import { PET_WEAR_IDS, checkOutfits, type PetWearId } from './petwear.ts';
import { GUEST_IDS, SPECIAL_IDS, type GuestId, type SpecialId } from './guests.ts';
import { LOCAL_IDS, type LocalId } from './locals.ts';
import { ITEM_IDS, type ItemId } from './menu.ts';
import { checkLearned } from './recipes.ts';
import { checkStall, type Stall } from './merchant.ts';
import { TASK_IDS, WEEK_KEYS, newWeekTally, type TaskId, type WeekTally } from './orders.ts';
import { CREW_ROLES, STAFF_IDS, STARTERS, type CrewRole, type StaffId } from './staff.ts';
import { LEVELS, PLACES, decorOf, newShop, type PlaceId, type Shop } from './shop.ts';
import { CROP_IDS, FIRST_PLOTS, MOST_PLOTS, type Plot } from './garden.ts';
import { KEEP_REVIEWS, type Review } from './reviews.ts';
import { FREE_TRACKS, TRACK_IDS, type TrackId } from './tracks.ts';
import { SHOWCASE_SLOTS } from './showcase.ts';
import { STYLE_IDS } from './furniture.ts';
import type { PartyOffer } from './party.ts';
import { NO_CAPSULES, checkCapsules, type CapsuleSave } from './capsules.ts';
import { DREAM_IDS, type DreamSave } from './dreams.ts';
import { isPace, type Pace } from './pace.ts';
import { checkDuties, type Duties } from './duties.ts';
import type { Fresh } from './scene/admire.ts';
import { THEME_IDS, type ThemeId, type ThemeSave } from './themes.ts';
import { FREE_WARES, WARE_IDS, type WareId } from './ware.ts';
import { GEAR_IDS, checkGears, type GearId } from './gear.ts';
import { checkCakeJob, checkCakePages, type CakeJob, type CakePage } from './cakes.ts';
import { BEAN_IDS, FIRST_BEAN, type BeanId } from './beans.ts';
import { ALL_CHAPTERS, CHAPTERS, STORY_IDS, type StoryId } from './stories.ts';
import { CUP_IDS, FREE_CUPS, FREE_SIGNS, SIGN_IDS, checkBrand, type CupId, type SignId } from './brand.ts';
import { KEEP_PHOTOS, KEEP_POSTS, type Post } from './social.ts';
import { RATING_DAYS, ratingsFrom, type Rating } from './reviews.ts';
import { PLACES as AWARD_PLACES, type Award } from './contest.ts';
import { checkPages, type DiaryPage } from './diary.ts';

/** 單人和雙人（自己當店長）的店分開存 */
let KEY = 'coffee-save-solo';
/** 加入朋友的店時，店在朋友手機上，這支手機不存檔 */
let readOnly = false;

/** 舊版只有一間雙人的店，存在這裡；第一位連上的朋友會接手 */
const OLD_COOP_KEY = 'coffee-save-coop';
const OLD_COOP_PHOTOS = 'coffee-photos-coop';

/** 換成和這位朋友的雙人店（每位朋友各一間）：要在讀存檔之前呼叫 */
export function useCoopSlot(friend: string): void {
  KEY = `coffee-save-coop-${friend}`;
  PHOTO_KEY = `coffee-photos-coop-${friend}`;
  DIARY_KEY = `coffee-diary-coop-${friend}`;
  readOnly = false;
  try {
    const old = localStorage.getItem(OLD_COOP_KEY);
    if (old && !localStorage.getItem(KEY)) {
      localStorage.setItem(KEY, old);
      localStorage.setItem(PHOTO_KEY, localStorage.getItem(OLD_COOP_PHOTOS) ?? '[]');
      localStorage.removeItem(OLD_COOP_KEY);
      localStorage.removeItem(OLD_COOP_PHOTOS);
    }
  } catch {
    // 不能存檔的手機就照常開新店
  }
}

/** 當店員時不存檔，免得蓋掉自己單人的店 */
export function stopSaving(): void {
  readOnly = true;
}

/** 一種商品的庫存、定價，和有沒有上架 */
export interface Owned {
  count: number;
  price: number;
  out: boolean;
}

export interface Save {
  /** 2：加了廚房，店面往前加深；3：店面加大；4：每個場景有自己的布局 */
  version: 5;
  /** 下一個要營業的日子 */
  day: number;
  coins: number;
  served: number;
  shop: Shop;
  /** 其他場景的家具擺法（現在這個場景的在 shop.items） */
  plans: Plans;
  /** 每個場景有自己的布局以前的存檔：還沒問過要不要換成新的布局 */
  newPlan?: true;
  /** 已經付過搬家費的地點 */
  places: PlaceId[];
  /** 買過的裝潢 */
  decors: StyleDecorId[];
  goods: Partial<Record<GoodsId, Owned>>;
  /** 累計賣出幾件貨架商品 */
  sold: number;
  /** 買過的服裝和配件 */
  owned: OwnedId[];
  /** 店裡每個人現在的造型 */
  looks: Looks;
  /** 原料和備料的庫存 */
  pantry: Pantry;
  /** 成就用的累計數字 */
  record: Tally;
  /** 已經領過獎勵的成就 */
  trophies: TrophyId[];
  /** 每位熟客的好感點數 */
  friends: Partial<Record<GuestId, number>>;
  /** 見過的熟客和特別客人 */
  met: (GuestId | SpecialId | LocalId)[];
  /** 每道餐點累計賣出幾份（圖鑑） */
  dishes: Partial<Record<ItemId, number>>;
  /** 跟熟客學會的拿手點心 */
  learned: ItemId[];
  /** 這一週的任務進度 */
  week: WeekSave;
  /** 雇用的店員和排班 */
  staff: StaffSave;
  /** 養了、但現在在家休息的寵物（店裡的在 shop.pets） */
  petHome: PetId[];
  /** 每隻寵物的心情和親密度 */
  petCare: Partial<Record<PetId, PetCare>>;
  /** 買過的寵物服裝（誰穿著什麼在 shop.petWear） */
  petClothes: PetWearId[];
  /** 菜園：每一格種了什麼（null 是空地） */
  garden: (Plot | null)[];
  /** 最近的客人評論，最新的在前面 */
  reviews: Review[];
  /** 買過的背景音樂，和現在放哪一首（null 是關掉） */
  tracks: TrackId[];
  track: TrackId | null;
  /** 櫥窗每一格擺的甜點 */
  showcase: (ItemId | null)[];
  /** 這一天的包場預約：有沒有人想包場、接了沒 */
  party: PartySave | null;
  /** 旅行商人最近一趟帶來的東西 */
  trader: Stall | null;
  /** 營業的步調；沒寫就是一般 */
  pace?: Pace;
  /** 收藏的家具 */
  liked?: SaleKind[];
  /** 指派給店員的工作；沒寫就照原本的 */
  duties?: Duties;
  /** 昨晚新買的家具和換的場景，day 是開店後第一次亮相的那天 */
  fresh?: Fresh & { day: number };
  /** 最近一次（或明天）的變裝日，和辦過哪些主題 */
  theme: ThemeSave | null;
  themes: ThemeId[];
  dream: DreamSave;
  /** 扭蛋：哪天轉過、轉到了哪些 */
  capsules: CapsuleSave;
  /** 訂製蛋糕的訂單（做好的蛋糕也在裡面），和做過的蛋糕，最新的在前面 */
  cake: CakeJob | null;
  cakePages: CakePage[];
  /** 每天全部評論的星數加總（口碑用），最新的在前面 */
  ratings: Rating[];
  /** 買過的咖啡豆、今天用哪一款、每款煮過幾杯 */
  beans: BeanId[];
  bean: BeanId;
  beanCups: Partial<Record<BeanId, number>>;
  /** 熟客故事走到第幾章；大日子排定了的故事 */
  stories: Partial<Record<StoryId, number>>;
  finale: StoryId | null;
  /** 買過的招牌和杯子圖案（現在用的在 shop.brand） */
  signs: SignId[];
  cups: CupId[];
  /** 買過的餐具組（現在用的在 shop.brand.ware） */
  wares: WareId[];
  /** 買過的廚房機器造型（現在用的在 shop.gear） */
  gear: GearId[];
  /** 社群帳號：追蹤人數和發過的文 */
  followers: number;
  posts: Post[];
  /** 比賽拿過的獎；最後一次參加的是第幾天的比賽 */
  awards: Award[];
  contest: number;
  /** 店長日記，新的在前面；照片另外存 */
  diary: DiaryPage[];
}

const checkTheme = (saved: unknown): ThemeSave | null => {
  const t = saved as Partial<ThemeSave> | null | undefined;
  return t && THEME_IDS.includes(t.id!) && isCount(t.day) ? { id: t.id!, day: t.day } : null;
};

export interface PartySave {
  offer: PartyOffer;
  booked: boolean;
  declined?: boolean;
}

export interface WeekSave {
  /** 第幾週（從 0 開始） */
  index: number;
  tally: WeekTally;
  /** 已經領過獎勵的任務 */
  claimed: TaskId[];
  /** 三個任務都完成的大獎領過了沒 */
  bonus: boolean;
}

export interface StaffSave {
  hired: StaffId[];
  roles: Record<CrewRole, StaffId>;
  /** 沒在上班的人換下來的造型；排班時換回去 */
  looks: Partial<Record<StaffId, Look>>;
  /** 每個人的經驗值，和最後一次上課是第幾天 */
  xp: Partial<Record<StaffId, number>>;
  lesson: Partial<Record<StaffId, number>>;
}

export const newWeek = (index: number): WeekSave => ({ index, tally: newWeekTally(), claimed: [], bonus: false });
export const newStaff = (): StaffSave => ({ hired: Object.values(STARTERS), roles: { ...STARTERS }, looks: {}, xp: {}, lesson: {} });

export const newSave = (): Save => ({ version: 5, day: 1, coins: 0, served: 0, shop: newShop(), plans: {}, places: ['city'], decors: [], goods: {}, sold: 0, owned: [...GIFTS], theme: null, themes: [], capsules: NO_CAPSULES, dream: { day: 0, seen: [] }, looks: DEFAULT_LOOKS, pantry: { ...STARTER }, record: newTally(), trophies: [], friends: {}, met: [], dishes: {}, learned: [], week: newWeek(0), staff: newStaff(), petHome: [], petCare: {}, petClothes: [], garden: Array(FIRST_PLOTS).fill(null), reviews: [], tracks: [...FREE_TRACKS], track: 'pop', showcase: Array(SHOWCASE_SLOTS).fill(null), party: null, trader: null, cake: null, cakePages: [], ratings: [], beans: [FIRST_BEAN], bean: FIRST_BEAN, beanCups: {}, stories: {}, finale: null, signs: [...FREE_SIGNS], cups: [...FREE_CUPS], wares: [...FREE_WARES], gear: [], followers: 0, posts: [], awards: [], contest: 0, diary: [] });

const isPlace = (id: unknown): id is PlaceId => typeof id === 'string' && Object.hasOwn(PLACES, id);

/** 看不懂的項目略過，其他的補齊、檢查後再用。沒有自己的擺法就回傳 undefined。 */
function checkItems(level: number, style: DecorId, items: unknown, version: number, terrace: boolean): Item[] | undefined {
  if (!Array.isArray(items)) return undefined;
  const clean: Item[] = [];
  for (const i of items as (Partial<Item> | null)[]) {
    if (!i || typeof i.kind !== 'string' || !Object.hasOwn(KINDS, i.kind) || !Number.isFinite(i.x) || !Number.isFinite(i.y)) continue;
    clean.push({ kind: i.kind, x: i.x!, y: Math.round((i.y! + (version === 1 ? KITCHEN : version < 5 ? -CLOSER : 0)) * 100) / 100, flip: i.flip === true, ...((i.turn === 1 || i.turn === 2 || i.turn === 3) && { turn: i.turn }), ...(i.away === true && { away: true }) });
  }
  const base = roomOf(level, style, terrace);
  return repairItems(base, version < 3 ? spreadItems(level, base, clean) : clean);
}

function checkPlans(plans: unknown, version: number): Plans {
  const clean: Plans = {};
  if (!plans || typeof plans !== 'object') return clean;
  for (const id of DECOR_IDS) {
    const plan = (plans as Plans)[id];
    if (!plan || !Number.isInteger(plan.level) || !LEVELS[plan.level]) continue;
    const terrace = plan.terrace === true;
    const items = checkItems(plan.level, id, plan.items, Math.max(3, version), terrace);
    if (items) clean[id] = { level: plan.level, ...(terrace && { terrace }), items };
  }
  return clean;
}

const isCount = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;

function checkPantry(pantry: unknown): Pantry {
  const clean: Pantry = {};
  for (const id of [...RAW_IDS, ...PREP_IDS]) {
    const n = (pantry as Record<string, unknown> | null | undefined)?.[id];
    if (isCount(n) && n > 0) clean[id] = Math.min(MOST_PANTRY, n);
  }
  return clean;
}

function checkRecord(record: unknown): Tally {
  const clean = newTally();
  for (const key of RECORD_KEYS) {
    const n = (record as Record<string, unknown> | null | undefined)?.[key];
    if (isCount(n)) clean[key] = n;
  }
  return clean;
}

function checkGoods(goods: unknown): Save['goods'] {
  const clean: Save['goods'] = {};
  for (const id of GOODS_IDS) {
    const saved = (goods as Record<string, Partial<Owned> | null> | null | undefined)?.[id];
    if (!saved || !isCount(saved.count)) continue;
    const price = isCount(saved.price) ? Math.round(saved.price / PRICE_STEP) * PRICE_STEP : GOODS[id].fair;
    clean[id] = { count: Math.min(MOST_STOCK, saved.count), price: Math.max(GOODS[id].cost, Math.min(highestPrice(id), price)), out: saved.out === true };
  }
  return clean;
}

/** 每個 key 都是已知 id、值是非負整數的表 */
function checkCounts<K extends string>(ids: readonly K[], saved: unknown): Partial<Record<K, number>> {
  const clean: Partial<Record<K, number>> = {};
  for (const id of ids) {
    const n = (saved as Record<string, unknown> | null | undefined)?.[id];
    if (isCount(n) && n > 0) clean[id] = n;
  }
  return clean;
}

function checkWeek(saved: unknown, day: number): WeekSave {
  const week = saved as Partial<WeekSave> | null | undefined;
  const index = Math.floor((day - 1) / 7);
  if (!week || (week.index !== index && week.index !== Math.floor((day - 2) / 7))) return newWeek(index);
  const tally = newWeekTally();
  for (const key of WEEK_KEYS) {
    const n = (week.tally as Record<string, unknown> | undefined)?.[key];
    if (isCount(n)) tally[key] = n;
  }
  return { index: week.index, tally, claimed: TASK_IDS.filter((id) => Array.isArray(week.claimed) && week.claimed.includes(id)), bonus: week.bonus === true };
}

function checkStaff(saved: unknown, owned: readonly OwnedId[]): StaffSave {
  const staff = saved as Partial<StaffSave> | null | undefined;
  const hired = [...new Set<StaffId>([...Object.values(STARTERS), ...STAFF_IDS.filter((id) => Array.isArray(staff?.hired) && staff.hired.includes(id))])];
  const roles = { ...STARTERS };
  const used = new Set<StaffId>();
  for (const role of CREW_ROLES) {
    const id = staff?.roles?.[role];
    if (id && hired.includes(id) && !used.has(id)) roles[role] = id;
    used.add(roles[role]);
  }
  const looks: StaffSave['looks'] = {};
  for (const id of hired) if (staff?.looks?.[id]) looks[id] = checkLook(staff.looks[id], 'helper', owned);
  const xp = checkCounts(hired, staff?.xp);
  const lesson = checkCounts(hired, staff?.lesson);
  // 重複排班的話，退回開店時的人。
  if (new Set(Object.values(roles)).size < CREW_ROLES.length) return { hired, roles: { ...STARTERS }, looks, xp, lesson };
  return { hired, roles, looks, xp, lesson };
}

function checkGarden(saved: unknown): (Plot | null)[] {
  const plots = Array.isArray(saved) ? saved.slice(0, MOST_PLOTS) : [];
  while (plots.length < FIRST_PLOTS) plots.push(null);
  return plots.map((p: Partial<Plot> | null) =>
    p && CROP_IDS.includes(p.crop as Plot['crop']) && isCount(p.age) && isCount(p.water) ? { crop: p.crop!, age: p.age, water: p.water, watered: p.watered === true } : null,
  );
}

function checkReviews(saved: unknown): Review[] {
  if (!Array.isArray(saved)) return [];
  return saved
    .filter((r: Partial<Review> | null) => r && isCount(r.day) && isCount(r.stars) && r.stars >= 1 && r.stars <= 5 && typeof r.who === 'string' && typeof r.text === 'string')
    .slice(0, KEEP_REVIEWS)
    .map((r: Review) => ({ day: r.day, stars: r.stars, who: r.who.slice(0, 40), text: r.text.slice(0, 80) }));
}

function checkParty(saved: unknown): PartySave | null {
  const party = saved as Partial<PartySave> | null | undefined;
  const offer = party?.offer;
  if (!offer || !isCount(offer.day) || !STYLE_IDS.includes(offer.style) || !isCount(offer.need) || !isCount(offer.reward) || !Array.isArray(offer.lines)) return null;
  const lines = offer.lines.filter((l) => l && ITEM_IDS.includes(l.item) && isCount(l.count) && l.count > 0);
  if (lines.length === 0) return null;
  const text = (t: unknown) => (typeof t === 'string' ? t.slice(0, 20) : '');
  return { offer: { day: offer.day, host: text(offer.host), icon: text(offer.icon), event: text(offer.event), style: offer.style, need: offer.need, lines, reward: offer.reward }, booked: party.booked === true, ...(party.declined === true && { declined: true }) };
}

function checkRatings(saved: unknown, reviews: Review[]): Rating[] {
  if (!Array.isArray(saved)) return ratingsFrom(reviews);
  return saved.filter((r: Partial<Rating> | null) => r && isCount(r.day) && isCount(r.sum) && isCount(r.count) && r.sum <= r.count * 5).slice(0, RATING_DAYS).map((r: Rating) => ({ day: r.day, sum: r.sum, count: r.count }));
}

function checkPosts(saved: unknown): Post[] {
  if (!Array.isArray(saved)) return [];
  return saved
    .filter((p: Partial<Post> | null) => p && isCount(p.day) && isCount(p.likes) && isCount(p.gained) && isCount(p.score) && typeof p.caption === 'string')
    .slice(0, KEEP_POSTS)
    .map((p: Post) => ({ day: p.day, likes: p.likes, gained: p.gained, score: p.score, caption: p.caption.slice(0, 60) }));
}

function checkStories(saved: unknown): Save['stories'] {
  const clean: Save['stories'] = {};
  for (const id of STORY_IDS) {
    const n = (saved as Record<string, unknown> | null | undefined)?.[id];
    if (isCount(n) && n > 0) clean[id] = Math.min(ALL_CHAPTERS, n);
  }
  return clean;
}

function checkCare(saved: unknown): Save['petCare'] {
  const clean: Save['petCare'] = {};
  for (const id of PET_IDS) {
    const care = (saved as Record<string, Partial<PetCare> | null> | null | undefined)?.[id];
    if (!care || !Number.isFinite(care.mood) || !isCount(care.love)) continue;
    clean[id] = { mood: Math.max(0, Math.min(100, Math.round(care.mood!))), love: care.love };
  }
  return clean;
}

function checkAwards(saved: unknown): Award[] {
  if (!Array.isArray(saved)) return [];
  return saved
    .filter((a: Partial<Award> | null) => a && isCount(a.day) && (a.kind === 'drink' || a.kind === 'dessert') && typeof a.place === 'string' && Object.hasOwn(AWARD_PLACES, a.place) && ITEM_IDS.includes(a.item as ItemId))
    .map((a: Award) => ({ day: a.day, kind: a.kind, place: a.place, item: a.item }))
    .slice(0, 200);
}

export function loadSave(): Save | null {
  try {
    return parseSave(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

/** 存檔的文字（也用在匯入備份）。看不懂的項目略過，其他的補齊、檢查後再用；整個看不懂就回傳 null。 */
export function parseSave(text: string): Save | null {
  try {
    const data = JSON.parse(text) as (Omit<Partial<Save>, 'version'> & { version?: number }) | null;
    const ok = [1, 2, 3, 4, 5].includes(data?.version ?? 0) && data && [data.day, data.coins, data.served].every(isCount);
    if (!ok || data.day! < 1) return null;
    // 加入擴建之前的存檔沒有 shop 和 places，用開店時的樣子補上。
    const places = [...new Set<PlaceId>(['city', ...(Array.isArray(data.places) ? data.places.filter(isPlace) : [])])];
    const saved = data.shop ?? newShop();
    const level = Number.isInteger(saved.level) && saved.level >= 0 && saved.level < LEVELS.length ? saved.level : 0;
    // 第 1 版還沒有廚房：家具跟著店面往前移，再送一份開店食材。第 2 版的店面比較小：家具照比例拉開。
    const old = data.version === 1;
    // 店裡住不下的寵物回家休息，不會不見
    const known = (ids: unknown): PetId[] => (Array.isArray(ids) ? ids.filter((id): id is PetId => PET_IDS.includes(id as PetId)) : []);
    const allPets = [...new Set([...known(saved.pets), ...known(data.petHome)])];
    const pets = [...new Set(known(saved.pets))].slice(0, petLimit(level));
    const petHome = allPets.filter((id) => !pets.includes(id));
    const bought: unknown = data.decors;
    const decors = STYLE_DECOR_IDS.filter((id) => Array.isArray(bought) && bought.includes(id));
    const decor: DecorId | undefined = saved.decor && ownsDecor({ places, decors }, saved.decor) ? saved.decor : undefined;
    const terrace = saved.terrace === true;
    const items = checkItems(level, decorOf({ place: places.includes(saved.place) ? saved.place : 'city', level, ...(decor && { decor }) }), saved.items, data.version!, terrace);
    const signs = [...new Set<SignId>([...FREE_SIGNS, ...SIGN_IDS.filter((id) => Array.isArray(data.signs) && data.signs.includes(id))])];
    const cups = [...new Set<CupId>([...FREE_CUPS, ...CUP_IDS.filter((id) => Array.isArray(data.cups) && data.cups.includes(id))])];
    const wares = [...new Set<WareId>([...FREE_WARES, ...WARE_IDS.filter((id) => Array.isArray(data.wares) && data.wares.includes(id))])];
    const petClothes = PET_WEAR_IDS.filter((id) => Array.isArray(data.petClothes) && data.petClothes.includes(id));
    const petWear = checkOutfits(saved.petWear, petClothes);
    const gear = GEAR_IDS.filter((id) => Array.isArray(data.gear) && data.gear.includes(id));
    const gears = checkGears(saved.gear, gear);
    const brand = saved.brand ? checkBrand(saved.brand, signs, cups, wares) : undefined;
    const shop: Shop = { level, place: places.includes(saved.place) ? saved.place : 'city', ...(decor && { decor }), ...(terrace && { terrace }), ...(isRank(saved.rank) && { rank: saved.rank }), ...(items && { items }), ...(pets.length > 0 && { pets }), ...(petWear && { petWear }), ...(brand && { brand }), ...(Object.keys(gears).length > 0 && { gear: gears }) };
    const beans = [...new Set<BeanId>([FIRST_BEAN, ...BEAN_IDS.filter((id) => Array.isArray(data.beans) && data.beans.includes(id))])];
    const stories = checkStories(data.stories);
    const reviews = checkReviews(data.reviews);
    const sold = isCount(data.sold) ? data.sold : 0;
    const wardrobe = checkOwned(data.owned);
    const pantry = old ? { ...STARTER } : checkPantry(data.pantry);
    return { version: 5, day: data.day!, coins: data.coins!, served: data.served!, shop, plans: checkPlans(data.plans, data.version!), ...(((data.version! < 4 && items) || data.newPlan === true) && { newPlan: true as const }), places, decors, goods: checkGoods(data.goods), sold, owned: wardrobe, looks: checkLooks(data.looks, wardrobe), pantry, record: checkRecord(data.record), trophies: TROPHY_IDS.filter((id) => Array.isArray(data.trophies) && data.trophies.includes(id)),
      friends: checkCounts(GUEST_IDS, data.friends),
      met: [...GUEST_IDS, ...SPECIAL_IDS, ...LOCAL_IDS].filter((id) => Array.isArray(data.met) && data.met.includes(id)),
      dishes: checkCounts(ITEM_IDS, data.dishes),
      learned: checkLearned(data.learned),
      week: checkWeek(data.week, data.day!),
      staff: checkStaff(data.staff, wardrobe),
      petHome,
      petCare: checkCare(data.petCare),
      petClothes,
      garden: checkGarden(data.garden),
      reviews,
      tracks: [...new Set<TrackId>([...FREE_TRACKS, ...TRACK_IDS.filter((id) => Array.isArray(data.tracks) && data.tracks.includes(id))])],
      track: data.track === null ? null : TRACK_IDS.includes(data.track as TrackId) && (FREE_TRACKS.includes(data.track!) || (Array.isArray(data.tracks) && data.tracks.includes(data.track!))) ? data.track! : 'pop',
      showcase: Array.from({ length: SHOWCASE_SLOTS }, (_, i) => {
        const id = Array.isArray(data.showcase) ? data.showcase[i] : null;
        return id && ITEM_IDS.includes(id) ? id : null;
      }),
      party: checkParty(data.party),
      trader: checkStall(data.trader),
      ...(isPace(data.pace) && { pace: data.pace }),
      ...(data.duties && { duties: checkDuties(data.duties) }),
      ...(Array.isArray(data.liked) && { liked: [...new Set(data.liked)].filter((kind) => Object.hasOwn(KINDS, kind) && KINDS[kind].sale !== undefined) }),
      ...(isCount(data.fresh?.day) && Array.isArray(data.fresh.kinds) && { fresh: { day: data.fresh.day, kinds: data.fresh.kinds.filter((kind) => Object.hasOwn(KINDS, kind)), decor: data.fresh.decor === true } }),
      theme: checkTheme(data.theme),
      themes: THEME_IDS.filter((id) => Array.isArray(data.themes) && data.themes.includes(id)),
      capsules: checkCapsules(data.capsules),
      dream: { day: isCount(data.dream?.day) ? data.dream.day : 0, seen: DREAM_IDS.filter((id) => Array.isArray(data.dream?.seen) && data.dream.seen.includes(id)) },
      cake: checkCakeJob(data.cake),
      cakePages: checkCakePages(data.cakePages),
      ratings: checkRatings(data.ratings, reviews),
      beans,
      bean: data.bean && beans.includes(data.bean) ? data.bean : FIRST_BEAN,
      beanCups: checkCounts(BEAN_IDS, data.beanCups),
      stories,
      finale: data.finale && STORY_IDS.includes(data.finale) && stories[data.finale] === CHAPTERS - 1 ? data.finale : null,
      signs,
      gear,
      cups,
      wares,
      followers: isCount(data.followers) ? data.followers : 0,
      posts: checkPosts(data.posts),
      awards: checkAwards(data.awards),
      contest: isCount(data.contest) ? data.contest : 0,
      diary: checkPages(data.diary),
    };
  } catch {
    return null;
  }
}

// ---------- 相簿 ----------

/** 發文的照片另外存，存檔才不會變得太大 */
let PHOTO_KEY = 'coffee-photos-solo';

export interface Photo {
  day: number;
  /** 縮小的 JPEG（data URL） */
  src: string;
}

export function loadPhotos(): Photo[] {
  try {
    const data = JSON.parse(localStorage.getItem(PHOTO_KEY) ?? '[]') as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter((p: Partial<Photo> | null) => p && isCount(p.day) && typeof p.src === 'string' && p.src.startsWith('data:image/jpeg')).slice(0, KEEP_PHOTOS) as Photo[];
  } catch {
    return [];
  }
}

/** 存不下就少存幾張；全部存不進去回傳 false */
export function writePhotos(photos: Photo[]): boolean {
  if (readOnly) return true;
  for (let n = Math.min(photos.length, KEEP_PHOTOS); n >= 0; n--) {
    try {
      localStorage.setItem(PHOTO_KEY, JSON.stringify(photos.slice(0, n)));
      return n === Math.min(photos.length, KEEP_PHOTOS);
    } catch {
      // 再少一張試試
    }
  }
  return false;
}

// ---------- 日記的照片 ----------

let DIARY_KEY = 'coffee-diary-solo';

/** 日記的照片：只有重要的日子才有 */
export interface DiaryPhoto extends Photo {
  /** 越大越捨不得丟：第一張 9、故事 5、紀念日 4、派對 3、節日 2 */
  worth: number;
}

/** 最多留幾張 */
export const KEEP_DIARY_PHOTOS = 12;

/** 放進一張新的；太多時丟掉最不重要、最舊的（同一天只留一張比較重要的） */
export function addDiaryPhoto(photos: readonly DiaryPhoto[], photo: DiaryPhoto): DiaryPhoto[] {
  const same = photos.find((p) => p.day === photo.day);
  // 第一張永遠留著；同一天又有故事或合照，就換成那張，一樣永遠留著
  const first = same?.worth === 9 && photo.worth >= 3;
  if (same && same.worth > photo.worth && !first) return [...photos];
  const all = [first ? { ...photo, worth: 9 } : photo, ...photos.filter((p) => p.day !== photo.day)].sort((a, b) => b.day - a.day);
  while (all.length > KEEP_DIARY_PHOTOS) all.splice(leastWorth(all), 1);
  return all;
}

const leastWorth = (photos: readonly DiaryPhoto[]): number => {
  const least = Math.min(...photos.map((p) => p.worth));
  return photos.map((p) => p.worth).lastIndexOf(least);
};

export function loadDiaryPhotos(): DiaryPhoto[] {
  try {
    const data = JSON.parse(localStorage.getItem(DIARY_KEY) ?? '[]') as unknown;
    if (!Array.isArray(data)) return [];
    return data
      .filter((p: Partial<DiaryPhoto> | null) => p && isCount(p.day) && isCount(p.worth) && typeof p.src === 'string' && p.src.startsWith('data:image/jpeg'))
      .slice(0, KEEP_DIARY_PHOTOS) as DiaryPhoto[];
  } catch {
    return [];
  }
}

/** 存不下就先丟最不重要的；回傳真正留下來的 */
export function writeDiaryPhotos(photos: readonly DiaryPhoto[]): DiaryPhoto[] {
  const kept = [...photos];
  if (readOnly) return kept;
  for (;;) {
    try {
      localStorage.setItem(DIARY_KEY, JSON.stringify(kept));
      return kept;
    } catch {
      if (kept.length === 0) return kept;
      kept.splice(leastWorth(kept), 1);
    }
  }
}

export function writeSave(save: Save): boolean {
  if (readOnly) return true;
  const text = JSON.stringify(save);
  for (;;) {
    try {
      localStorage.setItem(KEY, text);
      return true;
    } catch {
      // 手機空間滿了：先丟日記的照片，進度比較重要
      const photos = loadDiaryPhotos();
      if (photos.length === 0) return false;
      photos.splice(leastWorth(photos), 1);
      writeDiaryPhotos(photos);
    }
  }
}
