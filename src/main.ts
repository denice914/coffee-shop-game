import './style.css';
import { BASE_IDS, ITEM_IDS, MENU, TAUGHT_IDS, daysToNewItem, itemsFor, menuOf, newItems, type ItemId, type StationId } from './game/menu.ts';
import { CROPS, CROP_IDS, MOST_PLOTS, MOST_WATER_BONUS, daysLeft, growDay, harvestOf, isRipe, plotPrice, stageIcon, type CropId, type Plot } from './game/garden.ts';
import { planRoutine, type Routine } from './game/routine.ts';
import { KEEP_REVIEWS, RATING_DAYS, fameArrival, fameOfRatings, fameText, isGood, pickReviews, reviewOf, starText } from './game/reviews.ts';
import { BEANS, BEAN_IDS, CUP_GOALS, FAN_TIP, goalsPassed, type BeanId } from './game/beans.ts';
import { ALL_CHAPTERS, CHAPTERS, STORIES, STORY_IDS, chapterText, heartsFor, type StoryId } from './game/stories.ts';
import { WARES, WARE_IDS } from './game/ware.ts';
import { BRAND_COLORS, BRAND_COLOR_NAMES, CUPS, CUP_IDS, DEFAULT_BRAND, NAME_LENGTH, SIGNS, SIGN_IDS, cleanName, isCustom, type Brand } from './game/brand.ts';
import { INFLUENCER_FOLLOWERS, KEEP_PHOTOS, KEEP_POSTS, captionOf, followerArrival, followerText, gainedOf, likesOf, photoScore, type PhotoParts } from './game/social.ts';
import { TRACKS, TRACK_IDS, effectOf, type Track, type TrackId } from './game/tracks.ts';
import { DECOR_BONUS, DECOR_SHORT, PARTY_SPENDING, linesText, partyName, partyOn, type PartyOffer } from './game/party.ts';
import { SHOWCASE_SLOTS, showcaseText } from './game/showcase.ts';
import { seatThoughts } from './game/seat.ts';
import { FESTIVALS, SEASONS, WEATHERS, dayInfo, nextFestival } from './game/calendar.ts';
import { GUEST_IDS, REGULARS, SPECIALS, SPECIAL_IDS, FAVOURITE_POINTS, VISIT_POINTS, favouriteOf, heartGift, heartsOf, type GuestId } from './game/guests.ts';
import { TASKS, WEEK_BONUS, WEEK_KEYS, ordersOf, tasksOf, weekOf, type WeekTally } from './game/orders.ts';
import { CREW_ROLES, CREW_ROLE_NAMES, LESSON_XP, MOST_STAFF_LEVEL, STAFF, STAFF_IDS, STAFF_XP, grownTraits, isWorking, lessonPrice, ratings, staffLevel, workXp, type CrewRole, type StaffId } from './game/staff.ts';
import {
  MACHINES,
  NEEDS,
  PACK,
  PREP_IDS,
  RAW_IDS,
  RAWS,
  STARTER,
  WANT,
  MOST_PANTRY,
  have,
  lacking,
  makeWhole,
  nextStep,
  rawsOn,
  recipeOf,
  recipesOn,
  servingsLeft,
  stuffInfo,
  type MachineId,
  type Pantry,
  type RawId,
  type StuffId,
  MACHINE_IDS,
  machinesOn,
} from './game/kitchen.ts';
import { GEAR, gearsOf, type GearId } from './game/gear.ts';
import { GOODS, GOODS_IDS, MOST_STOCK, PRICE_STEP, buyChance, highestPrice, shelfRoom, type GoodsId, type Stock } from './game/goods.ts';
import { addDiaryPhoto, loadDiaryPhotos, loadPhotos, loadSave, newSave, newWeek, stopSaving, useCoopSlot, writeDiaryPhotos, writePhotos, writeSave, type DiaryPhoto, type Owned, type Photo, type Save } from './game/save.ts';
import { FRIEND_PAGES, addLine, addPage, milestoneOf, writePage, type DayFacts, type DiaryPage } from './game/diary.ts';
import { DiaryBook, dayText } from './diarybook.ts';
import { Stageplay } from './stageplay.ts';
import { type Programme, type Sound } from './game/scenes.ts';
import { HAPPENINGS, happeningOn, nextOf } from './game/almanac.ts';
import { isTraderDay, stallOn } from './game/merchant.ts';
import { LESSONS, LESSON_HEARTS, lessonTitle, lessonToday, teacherOf } from './game/recipes.ts';
import { Coop } from './coop.ts';
import { Help } from './help.ts';
import { dressPage, lookReady } from './game/icons.ts';
import { ask, askText, choose, dismiss, notice } from './dialog.ts';
import { type Note, openNotes, showNotes } from './notes.ts';
import { emptyPurse, flyCoins, rolling } from './purse.ts';
import { lastReceipt, playReceipt, readReceipt, writeReceipt, type Line } from './receipt.ts';
import type { Message } from './net/protocol.ts';
import type { Shop } from './game/shop.ts';
import { LOCALS, LOCAL_FIRST, localsOf } from './game/locals.ts';
import { DECOR_IDS, DECOR_INFO, ownsDecor, type DecorId, type StyleDecorId } from './game/decors.ts';
import { autoArrange, bestSpot, movedTo, tally } from './game/arranger.ts';
import { PLANS } from './game/floorplans.ts';
import { LEVELS, PLACES, PLACE_IDS, TERRACE_PRICE, baseOf, comfortStars, decorOf, expanded, layoutOf, petComfort, withTerrace } from './game/shop.ts';
import { TERRACE_INFO, niceOutside } from './game/terraces.ts';
import {
  CATEGORIES,
  type TraderKind,
  COMFORT_REPEAT,
  KINDS,
  SALE_KINDS,
  STARS,
  STYLES,
  STAR_PATIENCE,
  STAR_SPENDING,
  SET_COMFORT,
  SET_SIZE,
  STYLE_IDS, styleOf,
  comfortOf,
  mostOf,
  ownedKinds,
  placedKinds,
  starsOf,
  type Category,
  type Goal,
  type SaleKind,
  type StyleId,
} from './game/furniture.ts';
import { CLOSER, COUNTER_BACK, isShelfBlocked, problem, resetItems, seatLimit, snapped, turned, type Item } from './game/layout.ts';
import {
  DAY_SECONDS,
  LAST_ENTRY_SECONDS,
  act,
  createDay,
  dishesLeft,
  flair,
  waveBack,
  isSmoking,
  needsFix,
  isBlackout,
  missingItems,
  partyNeeds,
  settleKitchen,
  step,
  type Action,
  type DayExtras,
  type GameEvent,
  type GameState,
} from './game/sim.ts';
import { HAPPY_MOOD, HOME_MOOD, HOME_REST, MOOD_DROP, PETS, PET_COMFORT, PET_HEARTS, PET_IDS, TREATS, TREAT_IDS, careOf, moodText, petHeartsOf, petLimit, type PetId, type PetTreat } from './game/pets.ts';
import { PET_WEAR, PET_WEAR_IDS, WEAR_COMFORT, WEAR_SLOTS, dressed, wearCount, type PetWearId } from './game/petwear.ts';
import { avatarsOf, loadAvatars } from './game/scene/people.ts';
import { View, type ViewSpot } from './game/view.ts';
import { EMOTES, PLAYER_EMOTES, type EmoteId } from './game/emotes.ts';
import { Wardrobe } from './wardrobe.ts';
import { CakeBench } from './cake-bench.ts';
import { CAKE_FROM, CAKE_REST, KEEP_CAKES, cakeOrderOn, cakePay, cakeTitle, wishText, wishesMet } from './game/cakes.ts';
import { ArtGame, type Grade } from './artgame.ts';
import { clockIcon, clockText } from './game/clock.ts';
import { CONTESTS, CONTEST_EVERY, FLAVOURS, PLACES as AWARD_PLACES, awardArrival, contestKind, entriesOf, hasFlavour, isContestDay, judge, shownAwards, themeOf, type Award } from './game/contest.ts';
import { INCIDENTS } from './game/incidents.ts';
import { NOOKS, NOOK_IDS, TASTES, nookKinds, nooksOf, type Plot as FloorPlan } from './game/nooks.ts';
import { PACES, PACE_IDS, isPace } from './game/pace.ts';
import { PLAIN_DUTIES, dutiesOf } from './game/duties.ts';
import { helpedLine, relayText } from './game/teamwork.ts';
import { RANKS, RANK_TIP, canRise, rankOf, stepsTo } from './game/ranks.ts';
import { encodeSave, decodeSave } from './backup.ts';
import { TIER_GOALS, TIER_NAMES, TIER_PRICE, nextTierGoal, tierOf, tiersOf, type Tier } from './game/tiers.ts';
import { TROPHIES, TROPHY_IDS, TROPHY_TEXT, isDone, measureOf, setGiftCount, type TrophyId } from './game/trophies.ts';
import { FULL_COINS, MINIS, MINI_IDS, SERIES, SERIES_IDS, canSpin, minisOf, seriesDone, spin } from './game/capsules.ts';
import { DREAM_SECONDS, DREAM_STOCK, canDream, dream, nextDream, type DreamId } from './game/dreams.ts';
import { THEME_IDS, THEME_REST, theme, themeFree, themeOn, type ThemeId } from './game/themes.ts';
import { ACCESSORY_IDS, GIFTS, OUTFIT_IDS, SLOT_NAMES, accessory, type AccessoryId, type Look, type OwnedId } from './game/outfits.ts';
import { PERFORMERS, PERFORMER_IDS, SHOW_THANKS, fullName, showNow, showOn, type PerformerId } from './game/shows.ts';
import { isSoundOn, playCue, playEffect, playLive, playSong, playWork, stopLive, setMusic, setSound, unlockSound, workEvery } from './sound.ts';

const STEP = 1 / 30;
/** 雙人模式：host 是自己開店（店長），guest 是加入朋友的店（店員）；null 是單人 */
const COOP = sessionStorage.getItem('coop') as 'host' | 'guest' | null;
// 店長：連上朋友、知道是誰之後才打開和那位朋友的店，之前什麼都不存
if (COOP) stopSaving();
/** 店長在規則裡叫 solo，店員叫 friend */
const HOST_ID = 'solo';
const FRIEND = 'friend';
const ME = COOP === 'guest' ? FRIEND : HOST_ID;
const playerIds = (): string[] => (COOP ? [HOST_ID, FRIEND] : [HOST_ID]);

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const portrait = matchMedia('(orientation: portrait) and (pointer: coarse)');

type Screen = 'title' | 'scene' | 'playing' | 'paused' | 'result' | 'evening' | 'sit' | 'manage' | 'store' | 'goods' | 'pantry' | 'arrange' | 'wardrobe' | 'trophies' | 'book' | 'garden' | 'photo' | 'contest' | 'backup' | 'cake' | 'trader';

let save: Save = (COOP === 'host' ? null : loadSave()) ?? newSave();
/** 店員在雙人模式裡換過的造型另外記，不改到自己單人的店 */
const COOP_LOOK_KEY = 'coffee-coop-look';
/** 店員自己的人物造型（之後 save 會換成店長的店） */
let myLook: Look = (COOP === 'guest' && readCoopLook()) || save.looks.me;

function readCoopLook(): Look | null {
  try {
    return JSON.parse(localStorage.getItem(COOP_LOOK_KEY) ?? 'null') as Look | null;
  } catch {
    return null;
  }
}
// 圖示和字型先備好：店裡的黑板和招牌是一開始就畫好的
dressPage();
await lookReady(6000);
$('dock-drink').textContent = MENU.latte.icon;
$('dock-dessert').textContent = MENU.cake.icon;
const help = new Help();
const view = createView();
let state: GameState = newDay();
let screen: Screen = 'title';
let picking: StationId | MachineId | 'pet' | null = null;
let ready = false;

function newDay(): GameState {
  return createDay(save.day, crypto.getRandomValues(new Uint32Array(1))[0]!, save.shop, playerIds(), shelfStock(), save.pantry, dayExtras());
}

/** 排班店員的個性，和今天有幾隻開心的寵物 */
/** 兩位玩家今天各幫了什麼 */
function duoLines(): Line[] {
  if (!COOP) return [];
  const line = (who: string, id: string): Line => {
    const { title, text } = helpedLine(state.helped[id]);
    return ['duo', `${who}｜${title}`, text];
  };
  return [line('👑 店長', HOST_ID), line('💞 朋友', FRIEND), ['duo', `🤝 接力 ${state.relays} 次`, relayText(state.relays)]];
}

/** 選營業的步調；選的時候店裡先停一下 */
let pacing = false;
async function pickPace(): Promise<void> {
  const now = save.pace ?? 'normal';
  pacing = true;
  const id = await choose('今天想要什麼步調？', PACE_IDS.map((pace) => ({ id: pace, icon: PACES[pace].icon, name: PACES[pace].name, about: PACES[pace].about, on: pace === now })), '⏱️', '隨時可以換，換了馬上有用');
  pacing = false;
  if (!isPace(id) || id === now) return;
  const { pace: _, ...rest } = save;
  save = { ...rest, ...(id !== 'normal' && { pace: id }) };
  writeSave(save);
  state.pace = id;
  showPace();
  tell(`${PACES[id].icon} 換成「${PACES[id].name}」了`);
}
const showPace = () => void ($('pace-pill').textContent = `${PACES[save.pace ?? 'normal'].icon} ${PACES[save.pace ?? 'normal'].name}`);

function dayExtras(): DayExtras {
  const crew = Object.fromEntries(CREW_ROLES.map((role) => [role, staffTraits(save.staff.roles[role])]));
  const lure = (save.shop.pets ?? []).filter((id) => careOf(save.petCare, id).mood >= HAPPY_MOOD).length;
  return {
    crew,
    lure,
    pace: save.pace,
    duties: save.duties,
    fresh: save.fresh?.day === save.day ? { kinds: save.fresh.kinds, decor: save.fresh.decor } : undefined,
    music: save.track ? effectOf(save.track) : null,
    fame: fameArrival(fameOfRatings(save.ratings)),
    party: partyToday(),
    theme: themeOn(save.theme, save.day),
    show: showTomorrow(),
    bean: save.bean,
    beans: save.beans,
    buzz: followerArrival(save.followers) * awardArrival(save.awards),
    influencer: save.followers >= INFLUENCER_FOLLOWERS,
    pairs: STORY_IDS.filter(storyWaiting).flatMap((id) => STORIES[id].pair),
    stories: save.stories,
    finale: save.finale ? { story: save.finale, reward: STORIES[save.finale].finale.reward } : null,
    tiers: tiersOf(save.dishes),
    learned: save.learned,
    cake: readyCake(),
  };
}

/** 下一個營業日誰來演奏；故事的大日子先讓給主角 */
function showTomorrow(): PerformerId | null {
  return save.finale ? null : showOn(save.day, PERFORMER_IDS.filter((id) => save.tracks.includes(id)));
}

/** 做好了、等客人來拿的訂製蛋糕 */
function readyCake(): DayExtras['cake'] {
  const { cake } = save;
  return cake?.design ? { order: cake.order, design: cake.design } : null;
}

/** 故事在等兩人同一天開心來店裡（大日子之前的三章，和大日子之後的三段生活） */
function storyWaiting(id: StoryId): boolean {
  const done = save.stories[id] ?? 0;
  const need = heartsFor(done);
  return done !== CHAPTERS - 1 && need !== null && STORIES[id].pair.every((guest) => heartsOf(save.friends[guest] ?? 0) >= need);
}

/** 店員升級後的個性 */
function staffTraits(id: StaffId) {
  return grownTraits(STAFF[id].traits, staffLevel(save.staff.xp[id] ?? 0));
}

/** 派對要的那套家具擺出了幾種 */
function decorPlaced(offer: PartyOffer): number {
  return placedKinds(layoutOf(save.shop).items).get(offer.style) ?? 0;
}

/** 今天要辦的派對；布置達標多給、沒達標少給 */
function partyToday(): PartyOffer | null {
  const party = save.party;
  if (!party?.booked || party.offer.day !== save.day) return null;
  return { ...party.offer, reward: Math.round(party.offer.reward * (decorPlaced(party.offer) >= party.offer.need ? DECOR_BONUS : DECOR_SHORT)) };
}

/** 櫥窗打算擺的甜點（還在菜單上的） */
function plannedShowcase(): ItemId[] {
  return save.showcase.filter((id): id is ItemId => !!id && menuOf(save.day, save.learned).includes(id));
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
  return { ...createDay(Math.max(1, save.day - 1), 0, save.shop, playerIds(), shelfStock(), save.pantry, { showcase: plannedShowcase(), tiers: tiersOf(save.dishes), cake: readyCake(), theme: themeOn(save.theme, save.day) }), phase: 'closed', timeLeft: 0, menuDay: save.day };
}

/** 打烊後備的料：機器裡的先收好，再存進存檔。換掉打烊後的店之前一定要先做。 */
function keepPantry(): void {
  // 夢裡的食材不是真的
  if (state?.phase !== 'closed' || state.dream) return;
  // 店員：店裡的食材以店長送來的為準，只拿來顯示，不另外存
  if (COOP === 'guest') {
    save = { ...save, pantry: { ...state.pantry } };
    return;
  }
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
  if (next !== screen) dismiss();
  screen = next;
  if (next !== 'scene') stageplay.stop();
  if (next !== 'evening' && next !== 'result' && next !== 'book') diaryBook.close();
  for (const name of ['title', 'scene', 'paused', 'result', 'evening', 'sit', 'manage', 'store', 'goods', 'pantry', 'arrange', 'wardrobe', 'trophies', 'book', 'garden', 'photo', 'contest', 'backup', 'cake', 'trader'] as const) $(name).hidden = name !== next;
  if (next !== 'sit' && next !== 'photo') view.standUp();
  $('sit-nap').hidden = COOP === 'guest' || !canDream(save.dream, save.day);
  $('to-diary').hidden = state.dream !== null;
  $('to-evening').textContent = state.dream ? '伸個懶腰' : '打烊收店';
  $('hud').hidden = next === 'title' || next === 'sit' || next === 'scene' || next === 'result' || next === 'arrange' || next === 'wardrobe' || next === 'manage' || next === 'cake' || next === 'backup';
  if (next !== 'cake') view.bake(null);
  if (next !== 'contest') contestArt.cancel();
  view.setAwards(shownAwards(save.awards).map((a) => a.place));
  view.setMinis(save.capsules.got);
  // 商店的說明會用到左上角的位置，只留金幣，換到右上角。
  const shopping = next === 'store' || next === 'trader' || next === 'goods' || next === 'pantry' || next === 'trophies' || next === 'book' || next === 'garden';
  $('day').hidden = $('clock').hidden = shopping;
  $('hud').classList.toggle('shopping', shopping);
  $('bell').hidden = next !== 'playing' && next !== 'evening';
  openNotes(false);
  notesAt = 0;
  // 背景音樂：首頁和暫停時停下來。
  setMusic(next === 'title' || next === 'paused' ? null : save.track);
  $('trophy').hidden = $('book-pill').hidden = next !== 'evening';
  $('photo-pill').hidden = next !== 'evening' && next !== 'playing';
  $('photo-pill').textContent = posted() ? '📷' : '📸';
  if (next !== 'playing') art.cancel();
  $('pause').hidden = next !== 'playing';
  $('sound').hidden = next !== 'playing' && next !== 'evening';
  $('emote-pill').hidden = next !== 'playing' && next !== 'evening';
  $('help-pill').hidden = next !== 'playing' && next !== 'evening';
  // 雙人模式的步調由店長決定
  $('pace-pill').hidden = $('help-pill').hidden || COOP === 'guest';
  showPace();
  showRecenter();
  $('lock-view').hidden = !looking();
  showEmotes(false);
  openMenu(false);
  coopScreen(next);
  $('dock').hidden = next !== 'playing';
  showFold();
  closePicker();
  if (next === 'result') playReceipt();
  if (next === 'title') showTitle();
  else view.welcome(null);
}

// ---------- 左下角：收起或打開下面那一排按鈕 ----------

/** 營業中和打烊後各記各的 */
const foldKey = () => `coffee-fold-${screen}`;
const folded = () => looking() && localStorage.getItem(foldKey()) === '1';

function showFold(): void {
  const off = folded();
  $('fold').hidden = !looking();
  $('fold').classList.toggle('off', off);
  $('fold').setAttribute('aria-label', off ? '打開下面的按鈕' : '收起下面的按鈕');
  $('fold').setAttribute('aria-expanded', String(!off));
  $('dock').classList.toggle('folded', off);
  $('evening').classList.toggle('folded', off);
}

$('fold').addEventListener('click', () => {
  localStorage.setItem(foldKey(), folded() ? '0' : '1');
  closePicker();
  showFold();
});

// ---------- 右上角收起來的按鈕 ----------

/** 展開或收起右上角的按鈕 */
function openMenu(open: boolean): void {
  $('menu-pills').hidden = !open;
  $('menu-pill').classList.toggle('on', open);
  $('menu-pill').setAttribute('aria-expanded', String(open));
  showMenuPill();
}

/** 裡面有按鈕要顯示才出現；有獎勵可以領就亮紅點 */
function showMenuPill(): void {
  const shown = [...$('menu-pills').children].filter((b) => !(b as HTMLElement).hidden && getComputedStyle(b).display !== 'none');
  $('menu-pill').hidden = shown.length === 0;
  $('menu-pill').classList.toggle('ready', $('menu-pills').hidden && shown.some((b) => b.classList.contains('ready')));
}

$('menu-pill').addEventListener('click', () => openMenu($('menu-pills').hidden === true));
// 按了裡面的按鈕就收起來
$('menu-pills').addEventListener('click', () => openMenu(false));

// ---------- 表情動作 ----------

/** 打開或關上表情動作的按鈕 */
function showEmotes(open: boolean): void {
  $('emotes').hidden = !open;
  $('emote-pill').classList.toggle('on', open);
}

for (const id of PLAYER_EMOTES) {
  const { icon, name } = EMOTES[id];
  const button = document.createElement('button');
  button.append(Object.assign(document.createElement('i'), { textContent: icon }), Object.assign(document.createElement('b'), { textContent: name }));
  button.addEventListener('click', () => {
    view.emote(id, state, ME);
    waveBack(state);
    coop?.send({ t: 'emote', id, who: ME });
  });
  $('emotes').append(button);
}
$('emote-pill').addEventListener('click', () => showEmotes($('emotes').hidden === true));

/** 標題畫面上一起揮手的熟客：最熟的兩位 */
const titleFriends = (): GuestId[] =>
  GUEST_IDS.filter((id) => heartsOf(save.friends[id] ?? 0) > 0)
    .sort((a, b) => save.friends[b]! - save.friends[a]!)
    .slice(0, 2);

function showTitle(): void {
  const started = save.day > 1;
  $('title-name').textContent = brandNow().name;
  $('title-kind').textContent = `${MENU.latte.icon} 咖啡店 ${MENU.cake.icon}`;
  $('title-info').textContent = started
    ? `${PLACES[save.shop.place].name} ${LEVELS[save.shop.level]!.name}｜第 ${save.day} 天｜🪙 ${save.coins}`
    : '單人模式：接單、製作、送餐、收桌，開店一天 4 分鐘';
  $('play').textContent = started ? '繼續經營' : '開店';
  $('reset').hidden = !started;
  $('title-wardrobe').hidden = !ready;
  if (ready) view.welcome(state, titleFriends());
  $('coop-buttons').hidden = COOP !== null;
  $('leave-coop').hidden = COOP === null;
  if (!COOP) return;
  // 雙人：店長的店另外存；店員不存檔，也不換自己單人的造型
  $('title-info').textContent =
    COOP === 'host'
      ? friendId === null
        ? '雙人（你是店長）｜每位朋友各有一間店，連上後打開和那位朋友的店'
        : `和這位朋友的店（你是店長）｜第 ${save.day} 天｜🪙 ${save.coins}`
      : '加入朋友的店（你是店員）｜進度存在店長的手機';
  $('play').textContent = ready ? '連線' : $('play').textContent;
  const noShop = COOP === 'guest' || friendId === null;
  $('reset').hidden = noShop || !started;
  $('title-wardrobe').hidden = noShop || !ready;
  $('open-backup').hidden = noShop;
}

// ---------- 雙人模式 ----------

/** 店長每隔幾毫秒送一次店裡的狀況 */
const SNAP_MS = 100;
/** 存檔就算沒變，也隔幾毫秒重送一次 */
const SAVE_EVERY_MS = 3000;
let friendReady = false;
let meReady = false;
let outbox: GameEvent[] = [];
let snapAt = 0;
let sentShop: Shop | null = null;
let sentSave: Save | null = null;
let sentSaveAt = 0;
let looksJson = '';
/** 店員：店長一開始送來的店面還沒到 */
let waitingSnap = true;
/** 店員送出的第幾筆花費；店長收到後在 ack 回報，店員才接受新的存檔 */
let paySeq = 0;
let ackSeq = 0;

const coop: Coop | null = COOP
  ? new Coop(COOP, {
      helloLook: () => (COOP === 'guest' ? myLook : undefined),
      helloId: () => (COOP === 'guest' ? playerId() : undefined),
      onHello: (hello) => {
        if (COOP !== 'host') return null;
        const refused = openFriendShop(hello.id ?? 'friend');
        if (!refused && hello.look !== undefined) view.setPlayerLook(FRIEND, hello.look as Look);
        return refused;
      },
      onConnected,
      onLost,
      onMessage: (message) => (COOP === 'host' ? hostReceive(message) : guestReceive(message)),
      onLeave: () => {
        sessionStorage.removeItem('coop');
        location.reload();
      },
    })
  : null;
if (COOP) {
  document.body.classList.add('guest-' + COOP);
  if (COOP === 'guest') document.body.classList.add('guest');
  view.setPartner(COOP === 'host' ? FRIEND : HOST_ID, COOP === 'host' ? '朋友' : '店長');
  if (COOP === 'guest') view.setPlayerLook(FRIEND, myLook);
}

/** 這支手機的代號，存在手機上；店長用它分開每位朋友的店 */
function playerId(): string {
  const KEY = 'coffee-player-id';
  try {
    let id = localStorage.getItem(KEY);
    if (!id) localStorage.setItem(KEY, (id = crypto.randomUUID().slice(0, 8)));
    return id;
  } catch {
    return 'friend';
  }
}

/** 店長：現在打開的是和哪位朋友的店 */
let friendId: string | null = null;

/** 店長：打開和這位朋友的店；營業中換了另一位朋友就不讓連 */
function openFriendShop(id: string): string | null {
  if (id === friendId) return null;
  if (friendId !== null && screen !== 'title' && screen !== 'evening') return '這是另一位朋友的手機。你現在和別的朋友的店還在營業中，請先回首頁，再和這位朋友連線。';
  keepPantry();
  friendId = id;
  useCoopSlot(id);
  save = loadSave() ?? newSave();
  photos = loadPhotos();
  diaryPhotos = loadDiaryPhotos();
  view.wear(save.looks);
  sentSave = sentShop = null;
  if (screen === 'evening') showEvening();
  else state = newDay();
  return null;
}

function onConnected(): void {
  paySeq = ackSeq = 0;
  if (COOP === 'host') {
    sentShop = sentSave = null;
    friendReady = false;
    if (screen === 'title') showEvening();
    else if (screen === 'evening') nextDayLabel();
    if (screen === 'paused') coopScreen('paused');
    if (screen === 'scene') stageplay.repeat();
  } else waitingSnap = true;
  if (help.isNew) help.open();
}

function onLost(): void {
  if (COOP === 'host') {
    friendReady = false;
    if (screen === 'playing') go('paused');
    else if (screen === 'paused') coopScreen('paused');
    else if (screen === 'evening') nextDayLabel();
    tell('朋友斷線了');
    return;
  }
  // 店員：重新掃店長的新碼就能接回
  meReady = false;
  void coop!.open('和店長的連線中斷了（手機切走或關螢幕太久會這樣）。\n請店長在暫停畫面按「重新連線朋友」，再掃新的碼。\n\n');
}

function hostReceive(message: Message): void {
  switch (message.t) {
    case 'act':
      act(state, FRIEND, message.action as Action);
      break;
    case 'flair':
      if (screen === 'playing') showEvents(flair(state, FRIEND, message.item as ItemId, message.grade as Grade));
      break;
    case 'emote':
      view.emote(message.id as EmoteId, state, FRIEND);
      waveBack(state);
      break;
    case 'pay':
      friendPaid(message.price, message.change as Partial<Save>, message.pantry);
      ackSeq = message.seq;
      break;
    case 'look':
      view.setPlayerLook(FRIEND, message.look as Look);
      break;
    case 'treat':
      showTreat(message.index, message.treat as PetTreat, FRIEND);
      break;
    case 'ready':
      friendReady = message.on;
      if (screen === 'evening') nextDayLabel();
      if (message.on) tell('朋友準備好了！');
      break;
    case 'next':
      if (screen === 'scene' && !replaying) stageplay.asked(message.skip);
      break;
  }
}

function guestReceive(message: Message): void {
  switch (message.t) {
    case 'snap': {
      // 店面沒變就沿用同一個物件，畫面才不會重蓋整間店。
      const shop = (message.shop as Shop | undefined) ?? state.shop;
      // 自己剛花的錢店長還沒收到時，先不換存檔，免得畫面跳回去
      if (message.save && (message.ack ?? 0) >= paySeq) {
        save = message.save as Save;
        const json = JSON.stringify(save.looks);
        if (json !== looksJson) {
          looksJson = json;
          view.wear(save.looks);
        }
      }
      state = { ...(message.state as Omit<GameState, 'shop'>), shop };
      if (state.phase === 'closed' && !state.dream) save = { ...save, pantry: { ...state.pantry } };
      pending = 0;
      waitingSnap = false;
      showEvents(message.events as GameEvent[]);
      follow(message.screen);
      break;
    }
    case 'result':
      writeReceipt(readReceipt(message.receipt));
      go('result');
      break;
    case 'scene':
      replaying = false;
      if (message.beat >= 0 && screen !== 'scene') go('scene');
      // 營業中演完就接著營業；打烊後演完，店長馬上會送來結算
      stageplay.follow(message.programme as Programme, message.beat, () => {
        if (state.phase === 'open') go('playing');
      });
      break;
    case 'emote':
      view.emote(message.id as EmoteId, state, message.who);
      break;
    case 'treat':
      showTreat(message.index, message.treat as PetTreat, message.who);
      break;
  }
}

/** 店長收到朋友打烊後的花費：金幣照扣，食材照增減，其他照朋友改的換掉 */
function friendPaid(price: number, change: Partial<Save>, add?: Record<string, number>): void {
  if (price > save.coins) return tell('金幣不夠，朋友這次沒買成');
  const players = state.players;
  keepPantry();
  if (add) {
    const pantry: Pantry = { ...save.pantry };
    for (const [id, n] of Object.entries(add) as [keyof Pantry, number][]) pantry[id] = Math.max(0, have(pantry, id) + n);
    change = { ...change, pantry };
  }
  if (!pay(price, change)) return;
  if (change.looks) view.wear(save.looks);
  if (change.capsules) view.setMinis(save.capsules.got);
  if (state.phase !== 'closed') return;
  // 先把新的食材放進打烊後的店，重蓋店面時才不會被舊的蓋回去
  state.pantry = { ...save.pantry };
  // 店面沒變就讓兩人留在原地，不要跳回門口
  const moved = change.shop !== undefined;
  state = closedShop();
  if (!moved) state.players = players;
}

/** 餵寵物的動畫，誰餵的就從誰那裡丟 */
function showTreat(index: number, treat: PetTreat, who: string): void {
  const player = state.players.find((p) => p.id === who);
  if (player) view.treatPet(index, treat, player);
}

/** 店長的畫面：營業、暫停、結算或打烊後 */
function hostScreen(): string {
  if (screen === 'playing') return help.isOpen || pacing ? 'paused' : 'playing';
  if (screen === 'paused' || screen === 'result' || (screen === 'scene' && !replaying)) return screen;
  return 'evening';
}

function sendSnap(now: number): void {
  snapAt = now;
  const { shop, ...rest } = state;
  const message: Extract<Message, { t: 'snap' }> = { t: 'snap', state: rest, screen: hostScreen(), events: outbox, ack: ackSeq };
  outbox = [];
  if (shop !== sentShop) {
    message.shop = shop;
    sentShop = shop;
  }
  if (save !== sentSave || now - sentSaveAt > SAVE_EVERY_MS) {
    // 朋友的手機只要最近幾頁日記
    message.save = { ...save, diary: save.diary.slice(0, FRIEND_PAGES) };
    sentSave = save;
    sentSaveAt = now;
  }
  coop!.send(message);
}

/** 店員跟著店長換畫面 */
function follow(host: string): void {
  if (host === 'playing') {
    if (screen !== 'playing') {
      meReady = false;
      go('playing');
    }
  } else if (host === 'paused') {
    if (screen === 'playing') go('paused');
  } else if (host === 'evening') {
    if (screen === 'playing' || screen === 'paused' || screen === 'title') guestEvening();
  }
}

/** 店員的打烊後：和店長一樣能逛逛、備料、採買和布置，準備好就按「準備好了」 */
function guestEvening(): void {
  if (waitingSnap) return;
  showEvening();
}

function toggleReady(): void {
  meReady = !meReady;
  coop?.send({ t: 'ready', on: meReady });
  nextDayLabel();
}

function nextDayLabel(): void {
  const text =
    COOP === 'guest'
      ? meReady
        ? '已準備好，等店長開店…'
        : '準備好了 ✋'
      : COOP === 'host' && coop?.connected && !friendReady
        ? `開始第 ${save.day} 天（等朋友準備）`
        : `開始第 ${save.day} 天`;
  $('next-day').textContent = text;
}

/** 雙人模式下各個畫面要多顯示或藏起來的東西 */
function coopScreen(next: Screen): void {
  if (!COOP) return;
  if (next === 'paused') {
    const guest = COOP === 'guest';
    const lost = COOP === 'host' && !coop?.connected;
    $('resume').hidden = guest;
    $('quit').hidden = guest;
    $('relink').hidden = !lost;
    $('pause-note').hidden = !guest && !lost;
    $('pause-note').textContent = guest ? '店長按了暫停，等店長回來' : '朋友斷線了。按「重新連線朋友」再互掃一次 QR 碼，就能接著玩。';
  }
  if (COOP === 'host' && next === 'result' && coop?.connected) {
    // 先送存檔，朋友一按「今天的日記」就看得到
    sendSnap(performance.now());
    coop.send({ t: 'result', receipt: lastReceipt() });
  }
}

function startDay(): void {
  friendReady = false;
  finaleShown = finaleWaiting = null;
  dayShot = false;
  keepPantry();
  state = newDay();
  // 櫥窗：每格用掉一份材料做展示品，材料不夠的那格今天空著。
  state.showcase = plannedShowcase().filter((id) => makeWhole(state.pantry, NEEDS[id]));
  go('playing');
}

function finishDay(): void {
  const { sales, tips, served, lost, goods: goodsSales, sold, made, prepped, arts } = state.stats;
  const r = save.record;
  const record = { wishes: r.wishes + state.stats.wishes, cozy: r.cozy + state.stats.cozy, fixed: r.fixed + state.stats.fixed, made: r.made + made, prepped: r.prepped + prepped, arts: r.arts + arts, perfect: r.perfect + (lost === 0 && served >= 8 ? 1 : 0), tips: r.tips + tips, best: Math.max(r.best, sales + tips + goodsSales) };
  const goods = { ...save.goods };
  for (const { id, count } of state.goods) goods[id] = { ...goods[id]!, count };
  const { orders, shipped, bonus, regulars, party: partyIncome, requests, story: storyIncome, followers: newFollowers, coffee, fans, wishes, incident: incidentIncome, cake: cakeIncome } = state.stats;
  const income = sales + tips + goodsSales + orders + bonus + partyIncome + storyIncome + incidentIncome + cakeIncome;
  const incident = state.incident?.started && INCIDENTS[state.incident.id].kind !== 'auto' ? state.incident : null;

  // 熟客的好感：開心離開加分，吃到最愛再加；多一顆心就送禮物。
  const friends = { ...save.friends };
  const met = new Set(save.met);
  const hearts: [string, string][] = [];
  let gifts = 0;
  for (const visit of state.visits) {
    if (visit.special) met.add(visit.special);
    // 場景專屬客人第一次開心離開，送一份見面禮
    if (visit.local && visit.happy && !met.has(visit.local)) {
      met.add(visit.local);
      gifts += LOCAL_FIRST;
      hearts.push([`${LOCALS[visit.local].icon} 認識了${LOCALS[visit.local].name}`, `🎁 🪙 ${LOCAL_FIRST}`]);
    }
    if (!visit.guest) continue;
    met.add(visit.guest);
    if (!visit.happy) continue;
    const before = friends[visit.guest] ?? 0;
    const after = before + VISIT_POINTS + (visit.favourite ? FAVOURITE_POINTS : 0);
    friends[visit.guest] = after;
    for (let heart = heartsOf(before) + 1; heart <= heartsOf(after); heart++) {
      gifts += heartGift(heart);
      hearts.push([`${REGULARS[visit.guest].icon} ${REGULARS[visit.guest].name} 變成 ${heart} 顆心`, `🎁 🪙 ${heartGift(heart)}`]);
    }
  }
  const dishes = { ...save.dishes };
  for (const [id, n] of Object.entries(state.dishes) as [keyof typeof dishes, number][]) dishes[id] = (dishes[id] ?? 0) + n;

  // 賣得夠多的餐點升級，明天起換新的杯子和擺盤。
  const upgraded = ITEM_IDS.filter((id) => tierOf(dishes[id] ?? 0) > tierOf(save.dishes[id] ?? 0));
  const upgrades = upgraded.map((id): [string, string] => [`🌟 ${MENU[id].icon} ${MENU[id].name}升級成「${TIER_NAMES[tierOf(dishes[id]!)]}」`, `新擺盤，售價 +${tierPercent(tierOf(dishes[id]!))}%`]);

  // 週任務：換週就從頭算。
  const index = weekOf(state.day);
  const week = save.week.index === index ? save.week : newWeek(index);
  const add: WeekTally = { served, arts, sold, regulars, prepped, orders: shipped, calm: lost === 0 && served > 0 ? 1 : 0, income };
  const tally = Object.fromEntries(WEEK_KEYS.map((key) => [key, week.tally[key] + add[key]])) as unknown as WeekTally;

  // 寵物過一天心情會掉一點，要常常陪牠們玩。
  const petCare = { ...save.petCare };
  for (const id of save.shop.pets ?? []) {
    const care = careOf(save.petCare, id);
    petCare[id] = { ...care, mood: Math.max(0, care.mood - MOOD_DROP) };
  }
  for (const id of save.petHome) {
    const care = careOf(save.petCare, id);
    petCare[id] = { ...care, mood: Math.max(care.mood, Math.min(HOME_MOOD, care.mood + HOME_REST)) };
  }

  // 評論：全部算進口碑，但每天只留好評、負評各兩則給人看（沒有就不硬塞）。
  const said = state.reviews.map((note, i) => reviewOf(note, state.day, i));
  const picked = pickReviews(said);
  const reviews = [...picked, ...save.reviews].slice(0, KEEP_REVIEWS);
  const ratings = said.length > 0 ? [{ day: state.day, sum: said.reduce((sum, r) => sum + r.stars, 0), count: said.length }, ...save.ratings].slice(0, RATING_DAYS) : save.ratings;
  // 咖啡豆：今天的豆子煮了幾杯，滿幾杯送獎勵。
  const beanCups = { ...save.beanCups };
  const cupsBefore = beanCups[save.bean] ?? 0;
  beanCups[save.bean] = cupsBefore + coffee;
  const cupGoals = goalsPassed(cupsBefore, cupsBefore + coffee);
  const cupGift = cupGoals.reduce((sum, g) => sum + g.reward, 0);
  // 熟客的故事：兩人都夠熟、今天都開心來過，就往下一章；第三章之後排定大日子。
  const happyToday = new Set(state.visits.filter((v) => v.guest && v.happy).map((v) => v.guest!));
  const stories = { ...save.stories };
  let finale = save.finale;
  const storyRows: [string, string][] = [];
  const storyNotes: string[] = [];
  const programmes: Programme[] = [];
  const told: DayFacts['stories'] = [];
  let tomorrow: string | null = null;
  // 大日子之後的生活，一天只說一段，慢慢看
  let later = false;
  for (const id of STORY_IDS) {
    const { pair, title, chapters, finale: big, after } = STORIES[id];
    const done = stories[id] ?? 0;
    if (finale === id) {
      if (state.finale?.story === id && state.finale.finished) {
        stories[id] = CHAPTERS;
        finale = null;
        storyRows.push([`${big.icon} ${big.name}成功了！`, `🪙 ${storyIncome}`]);
        storyNotes.push(`${big.icon} ${chapters[CHAPTERS - 1]}`);
        told.push({ icon: big.icon, title: big.name, text: chapters[CHAPTERS - 1]!, big: true });
        // 打烊那一刻才完成的，還沒演過
        if (finaleShown !== id) programmes.push(storyProgramme(id, CHAPTERS - 1));
      }
      continue;
    }
    const need = heartsFor(done);
    if (need === null || !pair.every((guest) => heartsOf(friends[guest] ?? 0) >= need)) continue;
    if (done < CHAPTERS - 1 && pair.every((guest) => happyToday.has(guest))) {
      stories[id] = done + 1;
      storyRows.push([`💞 ${title}`, `第 ${done + 1} 章`]);
      storyNotes.push(`💞 ${chapters[done]}`);
      told.push({ icon: '💞', title, text: chapters[done]!, big: false });
      if (programmes.length < 2) programmes.push(storyProgramme(id, done));
    } else if (done >= CHAPTERS) {
      if (later || !pair.every((guest) => happyToday.has(guest))) continue;
      later = true;
      const { title: name, text } = after[done - CHAPTERS]!;
      stories[id] = done + 1;
      storyRows.push([`🌷 ${title}・後來`, name]);
      storyNotes.push(`🌷 ${text}`);
      told.push({ icon: '🌷', title: name, text, big: done + 1 === ALL_CHAPTERS });
      if (programmes.length < 2) programmes.push(storyProgramme(id, done));
    } else if (done === CHAPTERS - 1 && !finale) {
      finale = id;
      storyRows.push([`📅 ${big.notice}`, '明天！']);
      tomorrow = big.notice;
    }
  }
  // 夠熟的熟客開心來過，留下來教一道拿手點心；今天已經有故事要演就改天再教
  const teacher = programmes.length > 0 ? null : lessonToday(happyToday, friends, save.learned, state.day + 1);
  const learned = teacher ? [...save.learned, LESSONS[teacher].item] : save.learned;
  if (teacher) {
    const { item, lines } = LESSONS[teacher];
    storyRows.push([`📜 ${lessonTitle(teacher)}`, `學會${MENU[item].name}！`]);
    storyNotes.push(`📜 ${REGULARS[teacher].name}教了「${MENU[item].name}」，明天起菜單上就有`);
    told.push({ icon: '📜', title: `學會${MENU[item].name}`, text: `${REGULARS[teacher].name}留下來教我做${MENU[item].name}。${lines[1]}`, big: false });
    programmes.push({ kind: 'lesson', guest: teacher, crowd: [] });
  }
  // 有上班的店員累積經驗，升級時告訴玩家。
  const xp = { ...save.staff.xp };
  const grown: [string, string][] = [];
  for (const role of CREW_ROLES) {
    if (!isWorking(role, save.shop.level)) continue;
    const id = save.staff.roles[role];
    const before = xp[id] ?? 0;
    xp[id] = before + workXp(served);
    if (staffLevel(xp[id]!) > staffLevel(before)) grown.push([`🧑‍🍳 ${STAFF[id].name} 升到 Lv${staffLevel(xp[id]!)}`, '更厲害了！']);
  }
  const ripeBefore = save.garden.filter((p) => p && isRipe(p)).length;
  const garden = growDay(save.garden);
  const ripe = garden.filter((p) => p && isRipe(p)).length > ripeBefore;
  // 日記：挑今天最值得記的事寫兩三句
  const party = state.party ? { name: save.party ? `${save.party.offer.host}的${save.party.offer.event}` : state.party.name, ok: state.party.finished } : null;
  const page = writePage(
    {
      day: state.day,
      served,
      lost,
      total: save.served + served,
      income: sales + tips + goodsSales,
      best: r.best,
      stories: told,
      tomorrow,
      party,
      theme: state.theme,
      show: state.show && { id: state.show, first: !save.tracks.includes(state.show) },
      cake: state.cake && { name: cakeTitle(state.cake.order), perfect: wishesMet(state.cake.order, state.cake.design) === state.cake.order.wishes.length },
      newcomers: [...met].filter((id) => !save.met.includes(id)),
      closer: hearts.map(([text]) => text).length > 0 ? GUEST_IDS.filter((id) => heartsOf(friends[id] ?? 0) > heartsOf(save.friends[id] ?? 0)).map((id) => ({ name: REGULARS[id].name, hearts: heartsOf(friends[id] ?? 0) })) : [],
      incident: state.incident?.started ? { id: state.incident.id, solved: state.incident.solved || INCIDENTS[state.incident.id].kind === 'auto' } : null,
      debut: state.day > 1 ? newItems(state.day).map((id) => MENU[id].name) : [],
      grown: grown.map(([text]) => text.replace(/^\S+ /, '').replace(/ 升到.*/, '')),
      wishes,
      arts,
      requests,
      shipped: shipped > 0,
      critic: bonus > 0,
      influencer: state.visits.some((v) => v.special === 'influencer' && v.happy),
      praise: picked.find((review) => isGood(review) && review.text.length <= 26)?.text ?? null,
      pets: (save.shop.pets ?? []).map((id) => PETS[id].name),
      ripe,
    },
    { ...shopNow(save), served: save.served + served, friends: GUEST_IDS.filter((id) => met.has(id)).length },
    save.diary,
  );
  // 紀念日和辦成功的派對：打烊後大家一起拍張照
  const mark = milestoneOf(state.day, save.served, save.served + served);
  if (mark) programmes.push({ kind: 'photo', ...mark, crowd: photoCrowd() });
  else if (party?.ok) programmes.push({ kind: 'photo', icon: '🎉', title: party.name, text: `${party.name}圓滿結束！大家一起來拍張照！`, crowd: photoCrowd() });

  // 第一次辦這個主題，送一件紀念的配件（已經有了就換成金幣）
  const debut = state.theme && !save.themes.includes(state.theme) ? theme(state.theme) : null;
  const spare = debut && save.owned.includes(debut.gift) ? THEME_COINS : 0;
  const themeRows: [string, string][] = debut ? [[`${debut.icon} 第一次辦${debut.name}`, spare ? `🎁 🪙 ${spare}` : `🎁 ${accessory(debut.gift).name}`]] : [];

  // 現場演奏：第一次來送唱片，之後把打賞箱分一半給店裡
  const { show } = state;
  const disc = show && !save.tracks.includes(show) ? show : null;
  const thanks = show && !disc ? SHOW_THANKS : 0;
  const showRows: [string, string][] = show ? [[`${PERFORMERS[show].icon} ${fullName(show)}的演奏`, disc ? `🎁 〈${PERFORMERS[show].song.name}〉唱片` : `打賞箱分你 🪙 ${thanks}`]] : [];

  save = {
    ...save,
    ...(disc && { tracks: [...save.tracks, disc] }),
    ...(debut && { themes: [...save.themes, state.theme!], ...(!spare && { owned: [...save.owned, debut.gift] }) }),
    diary: addPage(save.diary, page),
    day: save.day + 1,
    coins: save.coins + income + gifts + cupGift + spare + thanks,
    served: save.served + served,
    goods,
    sold: save.sold + sold,
    pantry: { ...state.pantry },
    record,
    friends,
    met: [...met],
    dishes,
    learned,
    week: { ...week, tally },
    petCare,
    reviews,
    garden,
    staff: { ...save.staff, xp },
    party: save.party && save.party.offer.day > state.day ? save.party : null,
    ...(state.cake && { cake: null, cakePages: [{ day: state.day, title: cakeTitle(state.cake.order), cake: state.cake.design }, ...save.cakePages].slice(0, KEEP_CAKES) }),
    ratings,
    beanCups,
    stories,
    finale,
    followers: save.followers + newFollowers,
  };
  const saved = writeSave(save);
  const average = said.length > 0 ? Math.round((said.reduce((sum, r) => sum + r.stars, 0) / said.length) * 10) / 10 : 0;
  const bean = BEANS[state.bean];

  const news = (rows: [string, string][]): Line[] => rows.map(([label, value]) => ['news', label, value]);
  const money = (label: string, amount: number): Line[] => (amount > 0 ? [['money', label, `🪙 ${amount}`]] : []);
  const lines: Line[] = [
    // 收據：每一筆加起來正好是今天營收
    ['money', '餐點收入', `🪙 ${sales}`],
    ...money(requests > 0 ? `小費（含點歌 ${requests} 首）` : '小費', tips),
    ...money(`貨架商品 ${sold} 件`, goodsSales),
    ...money(`🛵 外送單（${shipped} 張）`, orders),
    ...money('📝 評論家的好評獎金', bonus),
    ...money(state.party?.name ?? '', partyIncome),
    ...money(state.cake ? `${state.cake.order.icon} ${cakeTitle(state.cake.order)}（願望 ${wishesMet(state.cake.order, state.cake.design)}/${state.cake.order.wishes.length}）` : '', cakeIncome),
    ...money('💞 大日子的謝禮', storyIncome),
    ...money(incident ? `${INCIDENTS[incident.id].icon} ${INCIDENTS[incident.id].name}處理好了` : '', incidentIncome),
    ['total', '今天營收', `🪙 ${income}`],
    ['stat', regulars > 0 ? `客人（熟客 ${regulars} 位）` : '服務客人', `${served} 位`],
    ['stat', '等太久離開', `${lost} 位`],
    ...(said.length > 0 ? ([['stat', `${said.length} 則評論`, `⭐ ${average}`]] as Line[]) : []),
    ...duoLines(),
    ...news([
      ...themeRows,
      ...showRows,
      ...storyRows,
      ...hearts,
      ...upgrades,
      ...grown,
      ...cupGoals.map((g): [string, string] => [`${bean.icon} ${bean.name}煮滿 ${g.cups} 杯`, `🎁 🪙 ${g.reward}`]),
      ...(state.party && !state.party.finished ? ([[state.party.name, '餐點沒送齊 😢']] as [string, string][]) : []),
      ...(incident && incidentIncome === 0 ? ([[`${INCIDENTS[incident.id].icon} ${INCIDENTS[incident.id].name}`, incident.solved ? '處理好了' : '沒處理到']] as [string, string][]) : []),
      ...(newFollowers > 0 ? ([['🤳 新的追蹤', `+${newFollowers} 人`]] as [string, string][]) : []),
      ...(wishes > 0 ? ([['💭 實現客人的小願望', `${wishes} 次`]] as [string, string][]) : []),
      ...(state.stats.cozy > 0 ? ([['💺 坐到喜歡的位子', `${state.stats.cozy} 位`]] as [string, string][]) : []),
      ...(coffee > 0 ? ([[`${bean.icon} ${bean.name}的咖啡`, `${coffee} 杯${fans > 0 ? `（${fans} 位咖啡控滿意）` : ''}`]] as [string, string][]) : []),
    ]),
    ...picked.map((r): Line => [isGood(r) ? 'good' : 'bad', `${isGood(r) ? '👍' : '👎'} ${r.who}`, r.text]),
  ];
  const fresh = newItems(save.day).map((id) => `${MENU[id].icon} ${MENU[id].name}`);
  const wait = daysToNewItem(save.day);
  const menuNote = fresh.length > 0 ? `🎉 明天的新菜單：${fresh.join('、')}` : wait === null ? '' : `再營業 ${wait} 天就有新菜單`;
  const heartNote = hearts.length > 0 ? '💕 熟客說了新的小故事，到「📒 手帳」看看' : '';
  const gardenNote = ripe ? '🌱 菜園有東西成熟了' : '';
  const upgradeNote = upgraded.length > 0 ? '🌟 有餐點升級了，到「📒 手帳」的圖鑑看新的樣子' : '';
  const contestNote = contestOpen() ? `🏅 今晚有${CONTESTS[contestKind(state.day)].name}！收店後點左上角的 🔔 報名` : '';
  const rankNote = canRise(save) ? `🌟 店可以升上 ${rankOf(save.shop) + 1} 星了！到「📒 手帳」的星等看看` : '';
  const stamp = income > r.best && state.day > 1 ? '新紀錄' : lost === 0 && served >= 8 ? '完美的一天' : '謝謝光臨';
  writeReceipt({
    shop: brandNow().name,
    title: `第 ${state.day} 天打烊`,
    lines,
    notes: saved ? [rankNote, contestNote, ...storyNotes, upgradeNote, menuNote, heartNote, gardenNote].filter(Boolean) : ['⚠️ 這支手機不能存檔（可能是無痕模式），關掉後進度會消失'],
    stamp,
  });
  if (programmes.length === 0) return go('result');
  go('scene');
  stageplay.play(programmes, () => go('result'));
}

// ---------- 演故事和大合照 ----------

/** 大日子剛辦成，等手上的小遊戲結束就開演；今天已經演過哪一個 */
let finaleWaiting: StoryId | null = null;
let finaleShown: StoryId | null = null;
/** 從手帳重看，不拍照也不傳給朋友 */
let replaying = false;

const stageplay = new Stageplay(
  {
    view,
    state: () => state,
    send: (programme, beat) => {
      if (COOP === 'host' && !replaying) coop?.send({ t: 'scene', programme, beat });
    },
    ask: (skip) => coop?.send({ t: 'next', skip }),
    photo: (programme, src) => {
      if (!replaying && COOP !== 'guest') keepDiaryPhoto(src, programme.kind === 'photo' ? (programme.icon === '🎉' ? 3 : 4) : 5);
    },
    sound: (sound: Sound) => (sound === 'song' ? playSong('jukebox') : playEffect(sound)),
  },
);

/** 這一章的演出；大日子請今天沒來的熟客也來圍觀 */
function storyProgramme(story: StoryId, chapter: number): Programme {
  const pair: GuestId[] = [...STORIES[story].pair];
  const here = state.customers.map((c) => c.guest);
  const crowd = chapter === CHAPTERS - 1 || chapter === ALL_CHAPTERS - 1 ? closeFriends().filter((id) => !pair.includes(id) && !here.includes(id)).slice(0, 5) : [];
  return { kind: 'story', story, chapter, crowd };
}

/** 見過的熟客，越熟的排越前面 */
const closeFriends = (): GuestId[] => GUEST_IDS.filter((id) => save.met.includes(id)).sort((a, b) => (save.friends[b] ?? 0) - (save.friends[a] ?? 0));
const photoCrowd = () => closeFriends().slice(0, 6);

/** 營業中大日子辦成了：先暫停規則，演完再接著營業 */
function playFinale(story: StoryId): void {
  finaleWaiting = null;
  finaleShown = story;
  replaying = false;
  const programme = storyProgramme(story, CHAPTERS - 1);
  go('scene');
  stageplay.play([programme], () => go(COOP === 'host' && !coop?.connected ? 'paused' : 'playing'));
}

/** 從手帳重看演過的故事 */
function replay(story: StoryId, chapter: number): void {
  replaying = true;
  const programme = storyProgramme(story, chapter);
  go('scene');
  stageplay.play([programme], () => {
    replaying = false;
    showBook();
  });
}

// ---------- 日記 ----------

/** 日記的照片，新的在前面 */
let diaryPhotos: DiaryPhoto[] = COOP === null ? loadDiaryPhotos() : [];
/** 今天營業中拍過了沒 */
let dayShot = false;

const diaryBook = new DiaryBook({
  pages: () => save.diary,
  photos: () => diaryPhotos,
  photoNote: () => (COOP === 'guest' ? '📷 照片貼在店長手機的日記裡' : null),
});

const shopNow = (s: Save): DiaryPage['shop'] => ({ level: s.shop.level, place: s.shop.place, pets: (s.shop.pets ?? []).length + s.petHome.length, served: s.served, friends: GUEST_IDS.filter((id) => s.met.includes(id)).length });

/** 貼進日記；第一張永遠留著，才能今昔對照。打烊後拍的算剛打烊的那天 */
function keepDiaryPhoto(src: string, worth: number): void {
  diaryPhotos = writeDiaryPhotos(addDiaryPhoto(diaryPhotos, { day: state.day, src, worth: diaryPhotos.length === 0 ? 9 : worth }));
}

/** 第一頁和節日：營業中趁客人坐著的時候，自動拍一張店裡的樣子 */
function shootDay(): void {
  if (state.dream || dayShot || (diaryPhotos.length > 0 && !dayInfo(state.day).festival)) return;
  const seated = state.customers.filter((c) => c.seat !== null && c.path.length === 0).length;
  const progress = 1 - state.timeLeft / DAY_SECONDS;
  if (progress < 0.2 || seated < (progress < 0.6 ? 3 : 1) || needsFix(state)) return;
  dayShot = true;
  keepDiaryPhoto(view.shopPhoto(480, 1.5), 2);
}

/** 打烊後發生的大事，補寫在今天那一頁 */
function noteEvening(before: Save): void {
  if (save.diary[0]?.day !== save.day - 1) return;
  const notes: [line: string, title: string][] = [];
  if (save.shop.level > before.shop.level) notes.push([`晚上把店擴建成「${LEVELS[save.shop.level]!.name}」，聞得到新木頭的味道。`, '店變大了']);
  if (save.shop.place !== before.shop.place) notes.push([`決定搬到${PLACES[save.shop.place].name}。明天推開門，就是不一樣的風景了。`, '搬家']);
  const had = new Set([...(before.shop.pets ?? []), ...before.petHome]);
  for (const id of [...(save.shop.pets ?? []), ...save.petHome]) if (!had.has(id)) notes.push([`晚上接了新家人回來：${PETS[id].icon}${PETS[id].name}。牠好像已經知道，這裡就是家。`, '新家人']);
  if (save.awards.length > before.awards.length && save.awards[0]!.place !== 'ribbon') notes.push([`${CONTESTS[save.awards[0]!.kind].name}拿到了${AWARD_PLACES[save.awards[0]!.place].name}！回家的路上，笑到臉都痠了。`, '得獎了']);
  if (notes.length === 0) return;
  let { diary } = save;
  for (const [line, title] of notes) diary = addLine(diary, line, shopNow(save), title);
  save = { ...save, diary };
  writeSave(save);
}

/** 手帳的日記分頁：今昔對照、最近的每一頁 */
function diaryCards(): HTMLElement[] {
  if (save.diary.length === 0) return [bookCard('📔', '還沒有日記', ['每天打烊，店長會自動寫一頁', '開店營業一天，就會有第一頁'], { className: 'info' })];
  const cards: HTMLElement[] = [];
  if (save.diary.length > 1) {
    const days = save.diary[0]!.day - save.diary.at(-1)!.day;
    cards.push(bookCard('🕰️', '那時候，和現在', [`從第 ${save.diary.at(-1)!.day} 天到第 ${save.diary[0]!.day} 天，過了 ${days} 天`, '翻開來看看，店裡變了多少'], { className: 'ready', buttons: [bookButton('今昔對照', () => diaryBook.compare())] }));
  }
  for (const page of save.diary.slice(0, 40)) {
    const photo = diaryPhotos.find((p) => p.day === page.day);
    const card = bookCard(page.icon, `第 ${page.day} 天${page.title ? `・${page.title}` : ''}`, [dayText(page.day, page.title).replaceAll('　', ' '), page.lines[photo ? 0 : Math.min(1, page.lines.length - 1)]!], { className: 'page' });
    if (photo) card.querySelector('i')!.replaceWith(Object.assign(document.createElement('img'), { src: photo.src, alt: '', className: 'shot' }));
    card.addEventListener('click', () => diaryBook.open(page.day));
    cards.push(card);
  }
  return cards;
}

function showEvening(): void {
  // 店員的店以店長送來的為準
  if (COOP !== 'guest') {
    ensureParty();
    ensureCake();
    ensureStall();
    state = closedShop();
  }
  nextDayLabel();
  $('open-store').textContent = SALE_KINDS.some(canClaim) ? '家具商店 🎁' : '家具商店';
  // 上架的商品賣完了，提醒去補貨。
  $('open-goods').textContent = state.goods.some((s) => s.count === 0) ? '貨架商品 ❗' : '貨架商品';
  showTrophyButton();
  showBookButton();
  $('open-pantry').textContent = rawsOn(save.day).some((id) => have(save.pantry, id) === 0) ? '食材進貨 ❗' : '食材進貨';
  $('open-garden').textContent = save.garden.some((p) => p && isRipe(p)) ? '菜園櫥窗 ❗' : '菜園櫥窗';
  go('evening');
  view.warm();
  if (save.newPlan) setTimeout(offerNewPlan, 700);
}

/** 打烊後的例行事：收菜園、澆水、進貨、補貨架 */
function routinePlan(): Routine | null {
  const raws = rawsOn(save.day);
  const shelf = shelfStock().slice(0, shelfRoom(layoutOf(save.shop)));
  return planRoutine({ coins: save.coins, garden: save.garden, pantry: save.pantry, raws, shelf, refill: REFILL });
}

async function doRoutine(): Promise<void> {
  keepPantry();
  const plan = routinePlan();
  if (!plan) return showEvening();
  const before = JSON.stringify([save.garden, save.goods]);
  const note = [...plan.lines, plan.short ? `金幣不夠全部補滿，先補這些｜做完剩 🪙 ${save.coins - plan.cost}` : `做完還剩 🪙 ${save.coins - plan.cost}`].join('\n');
  if (!(await ask('打烊後的事，一次做完？', { icon: '🧹', yes: plan.cost > 0 ? `🪙 ${plan.cost} 一次做完` : '一次做完', note }))) return;
  // 問的時候朋友可能剛好收了菜園或補了貨，食材也可能變了：重算一次，內容不同就再問
  keepPantry();
  const now = routinePlan();
  if (!now) return showEvening();
  if (JSON.stringify([save.garden, save.goods]) !== before || now.cost > plan.cost) return doRoutine();
  if (!applyRoutine(now)) return;
  playEffect('sparkle');
  showEvening();
  tell('🧹 都打理好了，明天可以安心開店！');
}

function applyRoutine(now: Routine): boolean {
  const goods = { ...save.goods };
  for (const [id, count] of Object.entries(now.goods) as [GoodsId, number][]) goods[id] = { ...ownedGoods(id), count };
  if (!pay(now.cost, { garden: now.garden, pantry: now.pantry, goods })) return false;
  state.pantry = { ...now.pantry };
  return true;
}

/** 食材夠做這麼多份才撐得過大半天：少於 ENOUGH 打烊後提醒，少於 LOW 開店前問，補了還不到 LEAST 就送一籃 */
const ENOUGH = 35;
const LOW = 20;
const LEAST = 8;
const servings = (pantry: Pantry): number => servingsLeft(pantry, menuOf(save.day, save.learned), ENOUGH);

/** 食材快沒了就先問要不要補；連錢都不夠的時候，隔壁店家先借一籃，不會卡住 */
async function checkStock(): Promise<void> {
  keepPantry();
  const left = servings(save.pantry);
  if (left >= LOW) return;
  const plan = routinePlan();
  const after = plan ? servings(plan.pantry) : left;
  if (after >= LEAST) {
    if (!plan || after <= left) return;
    const text = left === 0 ? '食材用完了，沒有餐點可以賣，就不會有客人上門' : `食材只夠做 ${left} 份餐點，賣完就不會再有客人`;
    if (!(await ask(text, { icon: '🧺', yes: plan.cost > 0 ? `🪙 ${plan.cost} 補好再開店` : '補好再開店', no: '直接開店', note: plan.lines.join('\n') }))) return;
    const now = routinePlan();
    if (now && applyRoutine(now)) playEffect('sparkle');
  } else {
    const pantry = { ...save.pantry };
    for (const [id, count] of Object.entries(STARTER) as [StuffId, number][]) pantry[id] = Math.max(have(pantry, id), count);
    save = { ...save, pantry };
    state.pantry = { ...pantry };
    writeSave(save);
    await notice('食材快用完了，金幣也不夠進貨。隔壁店家先送來一籃食材，今天可以照常開店！', '🧺');
  }
}

/** 看明天有沒有人想包場；同一天只問一次 */
function ensureParty(): void {
  if (save.party && save.party.offer.day >= save.day) return;
  const items = layoutOf(save.shop).items;
  const offer = partyOn(save.day, STYLE_IDS.filter((style) => style !== 'keepsake' && style !== 'trader' && ownedKinds(items, style) > 0));
  if (!offer && !save.party) return;
  save = { ...save, party: offer && { offer, booked: false } };
  writeSave(save);
}

/** 沒有訂單時，隔幾天就有人來訂蛋糕；沒做好的訂單會一直留著 */
function ensureCake(): void {
  const from = save.cakePages[0] ? save.cakePages[0].day + CAKE_REST : CAKE_FROM;
  if (save.cake || save.day < from) return;
  save = { ...save, cake: { order: cakeOrderOn(save.day), design: null } };
  writeSave(save);
}

/** 旅行商人今天來過，打烊後可以去逛 */
const stallOpen = (): boolean => isTraderDay(save.day - 1) && save.trader?.day === save.day - 1;

/** 商人這一趟帶了什麼：打烊時決定好，買了也不會變 */
function ensureStall(): void {
  const day = save.day - 1;
  if (!isTraderDay(day) || save.trader?.day === day) return;
  save = { ...save, trader: stallOn(day, (kind) => ownedOf(kind).length > 0, (id) => save.owned.includes(id)) };
  writeSave(save);
}

const bench = new CakeBench({
  view,
  job: () => save.cake,
  save: (design) => !!save.cake && pay(0, { cake: { ...save.cake, design } }),
});

function openBench(): void {
  if (!save.cake) return;
  go('cake');
  bench.open();
}
$('leave-cake').addEventListener('click', () => showEvening());
$('close-cake').addEventListener('click', () => {
  if (!bench.done()) return;
  playEffect('sparkle');
  tell('🎂 蛋糕擺在甜點櫃上，明天客人會來拿');
  showEvening();
});

/** 手帳裡的訂製蛋糕：現在的訂單，和以前做過的蛋糕 */
function cakeOrderCards(): HTMLElement[] {
  const { cake } = save;
  const cards: HTMLElement[] = [];
  if (cake) {
    const { order, design } = cake;
    cards.push(
      bookCard(order.icon, cakeTitle(order), [`想要：${order.wishes.map(wishText).join('、')}`, design ? `做好了，明天來拿 🪙 ${cakePay(order, design)}` : '不急，想做的時候再做'], {
        className: design ? 'got' : 'ready',
        buttons: [bookButton(design ? '再改一下' : '去做蛋糕', openBench)],
      }),
    );
  }
  for (const { day, title, cake: design } of save.cakePages) {
    const card = bookCard('🎂', title, [`第 ${day} 天交出去`]);
    card.querySelector('i')!.replaceWith(Object.assign(document.createElement('img'), { src: view.cakePhoto(design), alt: '', className: 'cake-shot' }));
    cards.push(card);
  }
  return cards;
}

// ---------- 人物造型 ----------

const wardrobe = new Wardrobe({
  view,
  coins: () => save.coins,
  // 店員：「我」是自己的人物，不是店長
  looks: () => (COOP === 'guest' ? { ...save.looks, me: myLook } : save.looks),
  shown: () => save.looks,
  owned: () => save.owned,
  hasHelper: () => LEVELS[save.shop.level]!.helper.length > 0,
  save: (price, change) => {
    if (COOP !== 'guest') return pay(price, change);
    if (JSON.stringify(change.looks.me) !== JSON.stringify(myLook)) {
      myLook = change.looks.me;
      localStorage.setItem(COOP_LOOK_KEY, JSON.stringify(myLook));
      view.setPlayerLook(FRIEND, myLook);
      coop?.send({ t: 'look', look: myLook });
    }
    return pay(price, { looks: { ...change.looks, me: save.looks.me }, owned: change.owned });
  },
});

/** 在試衣間拖曳，讓人物轉身 */
let turning: number | null = null;

// ---------- 擴建和搬家 ----------

/** 付錢並存檔；存不進去就還原，免得扣了錢卻沒留下。 */
function pay(price: number, change: Partial<Save>): boolean {
  if (price > save.coins) {
    void notice('金幣不夠了', '🪙');
    return false;
  }
  if (COOP === 'guest') return guestPay(price, change);
  const before = save;
  save = freshen({ ...save, ...change, coins: save.coins - price }, before.shop);
  if (!writeSave(save)) {
    save = before;
    void notice('這支手機不能存檔（可能是無痕模式），所以沒有扣款', '⚠️');
    return false;
  }
  if (state.phase === 'closed') {
    noteEvening(before);
    // 變裝日選好就先掛上吊飾，大家也先換好衣服
    if (save.theme !== before.theme) state.theme = themeOn(save.theme, save.day);
  }
  return true;
}

/** 記下今晚新買的家具和換的場景：明天的客人會注意到 */
function freshen(next: Save, { place, decor, items }: Shop): Save {
  const { shop } = next;
  if (shop.items === items && shop.decor === decor && shop.place === place) return next;
  const owned = new Set((items ?? []).map((i) => i.kind));
  // 搬家會換成另一間店的擺法，不算新買的
  const added = shop.place === place ? (shop.items ?? []).filter((i) => !owned.has(i.kind)).map((i) => i.kind) : [];
  const decorated = shop.decor !== decor || shop.place !== place;
  if (added.length === 0 && !decorated) return next;
  const before = next.fresh?.day === next.day ? next.fresh : null;
  return { ...next, fresh: { day: next.day, kinds: [...new Set([...(before?.kinds ?? []), ...added])], decor: decorated || before?.decor === true } };
}

/** 要花錢的事先問一聲。問的時候朋友剛好動了店面，就請玩家看過再買，才不會蓋掉朋友的 */
async function askPay(price: number, text: string, icon: string, note = ''): Promise<boolean> {
  const before = JSON.stringify(save.shop);
  const left = `買完還剩 🪙 ${save.coins - price}`;
  if (!(await ask(text, { icon, yes: `🪙 ${price} 買下`, note: note ? `${note}｜${left}` : left }))) return false;
  if (JSON.stringify(save.shop) === before) return true;
  void notice('朋友剛剛動了店面，看一下再決定吧', '🤝');
  return false;
}

/** 店員花錢：自己先改，再交給店長存；食材只送增減，才不會蓋掉店長剛備的料 */
function guestPay(price: number, change: Partial<Save>): boolean {
  if (!coop?.connected) {
    tell('和店長斷線了，連回來才能買');
    return false;
  }
  let pantry: Record<string, number> | undefined;
  if (change.pantry) {
    pantry = {};
    const next = change.pantry;
    for (const id of new Set([...Object.keys(next), ...Object.keys(save.pantry)]) as Set<keyof Pantry>) {
      const n = have(next, id) - have(save.pantry, id);
      if (n !== 0) pantry[id] = n;
    }
  }
  const { pantry: _skip, ...rest } = change;
  save = { ...save, ...change, coins: save.coins - price };
  coop.send({ t: 'pay', seq: ++paySeq, price, change: rest, ...(pantry && { pantry }) });
  return true;
}

function buy(price: number, change: Partial<Save>): void {
  pay(price, change);
  state = closedShop();
  showManage();
}

const MANAGE_TABS = { decor: '🎨 換裝潢', brand: '🏷️ 招牌杯子', ware: '🍽️ 餐具組', gear: '🍳 廚房機器', room: '🔨 擴建搬家' };
let managing: keyof typeof MANAGE_TABS = 'decor';

function showManage(): void {
  const { shop, places } = save;
  const next = LEVELS[shop.level + 1];
  const expand = next
    ? card(`🔨 擴建：${next.name}`, next.perks, {
        label: '擴建',
        price: next.price,
        run: async () => {
          if (!(await askPay(next.price, `擴建成「${next.name}」嗎？`, '🔨'))) return;
          const bigger = expanded(shop);
          buy(next.price, { shop: bigger });
          const stored = (items?: Item[]) => items?.filter((i) => i.away).length ?? 0;
          if (save.shop === bigger && stored(bigger.items) > stored(shop.items)) void notice('有些家具在新店面擺不下，先收進倉庫了，可以到「布置店面」再擺出來', '📦');
        },
      }, { label: '先看看', run: () => tryRoom({ shop: expanded(shop) }, next.price, next.name) })
    : card(`🏆 ${LEVELS[shop.level]!.name}`, ['已經是最大的店面了']);
  const style = decorOf(shop);
  const { name: terraceName, about: terraceAbout } = TERRACE_INFO[style];
  const seats = shop.level < 2 ? 2 : 3;
  const terrace = shop.terrace
    ? card(`⛱️ 露台：${terraceName}`, [terraceAbout, '換場景時，露台會跟著換樣子', '已經蓋好了'])
    : card(`⛱️ ${terraceName}`, [terraceAbout, `店右邊多一塊露台和 ${seats} 組座位`, '客人自己點餐和收桌，餐點會飛過去'], {
        label: '蓋露台',
        price: TERRACE_PRICE,
        run: async () => {
          if (!(await askPay(TERRACE_PRICE, '在店外蓋露台嗎？', '⛱️'))) return;
          buy(TERRACE_PRICE, { shop: withTerrace(shop) });
        },
      }, { label: '先看看', run: () => tryRoom({ shop: withTerrace(shop) }, TERRACE_PRICE, terraceName) });
  if (managing === 'room') terrace.prepend(Object.assign(document.createElement('img'), { src: view.terracePhoto(style), alt: '' }));

  const moves = PLACE_IDS.map((id) => {
    const { name, icon, about, price } = PLACES[id];
    const title = `${icon} ${name}`;
    if (shop.place === id) return card(title, [about, '目前開在這裡']);
    if (places.includes(id)) {
      return card(title, [about, '已經買下，隨時可以搬'], { label: '搬過去', price: 0, run: () => buy(0, movedTo(shop, save.plans, { ...shop, place: id })) });
    }
    const trying = { label: '先看看', run: () => tryRoom(movedTo(shop, save.plans, { ...shop, place: id }), price, name, { places: [...places, id] }) };
    return card(title, [about, '買下後來回搬都免費，擴建等級會保留'], {
      label: '買',
      price,
      run: async () => {
        if (await askPay(price, `買下「${name}」並搬過去嗎？`, icon, '以後來回搬都免費')) buy(price, { ...movedTo(shop, save.plans, { ...shop, place: id }), places: [...places, id] });
      },
    }, trying);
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
  $('manage-cards').replaceChildren(...(managing === 'decor' ? DECOR_IDS.map(decorCard) : managing === 'brand' ? brandCards() : managing === 'ware' ? wareCards() : managing === 'gear' ? gearCards() : [expand, terrace, ...moves]));
  go('manage');
}

// ---------- 店名、招牌、杯子 ----------

const brandNow = (): Brand => save.shop.brand ?? DEFAULT_BRAND;

function setBrand(change: Partial<Brand>, price = 0, owned: Partial<Pick<Save, 'signs' | 'cups' | 'wares'>> = {}): void {
  buy(price, { shop: { ...save.shop, brand: { ...brandNow(), ...change } }, ...owned });
  if (price > 0) playEffect('sparkle');
}

function brandCards(): HTMLElement[] {
  const brand = brandNow();
  const name = card(`📝 店名：${brand.name}`, [`最多 ${NAME_LENGTH} 個字`, '會寫在招牌上，也是社群帳號的名字'], {
    label: '改店名',
    price: 0,
    run: async () => {
      const text = await askText('幫店取個名字', brand.name, NAME_LENGTH, '📝');
      if (text !== null) setBrand({ name: cleanName(text) });
    },
  });
  const colors = card('🎨 品牌色', [`現在：${BRAND_COLOR_NAMES[brand.color]}`, '招牌底色和杯子上的圖案']);
  const chips = Object.assign(document.createElement('div'), { className: 'swatches' });
  chips.append(
    ...BRAND_COLORS.map((color, i) => {
      const chip = Object.assign(document.createElement('button'), { className: i === brand.color ? 'on' : '', title: BRAND_COLOR_NAMES[i]! });
      chip.style.background = color;
      chip.setAttribute('aria-label', BRAND_COLOR_NAMES[i]!);
      chip.addEventListener('click', () => setBrand({ color: i }));
      return chip;
    }),
  );
  colors.append(chips);
  const signs = SIGN_IDS.map((id) => {
    const { name: title, icon, about, price } = SIGNS[id];
    const on = brand.sign === id;
    const owned = save.signs.includes(id);
    const box = on ? card(`${icon} ${title}`, [about, '現在的招牌']) : card(`${icon} ${title}`, [about], owned ? { label: '換上', price: 0, run: () => setBrand({ sign: id }) } : { label: '買下', price, run: () => setBrand({ sign: id }, price, { signs: [...save.signs, id] }) });
    box.prepend(Object.assign(document.createElement('img'), { src: view.signPhoto({ ...brand, sign: id }), alt: '' }));
    if (on) box.className = 'on';
    return box;
  });
  const cups = CUP_IDS.map((id) => {
    const { name: title, icon, price } = CUPS[id];
    const on = brand.cup === id;
    const owned = save.cups.includes(id);
    const lines = [id === 'plain' ? '不印圖案' : '印在咖啡和飲料的杯子上'];
    const box = on ? card(`${icon} 杯子：${title}`, [...lines, '現在的杯子']) : card(`${icon} 杯子：${title}`, lines, owned ? { label: '換上', price: 0, run: () => setBrand({ cup: id }) } : { label: '買下', price, run: () => setBrand({ cup: id }, price, { cups: [...save.cups, id] }) });
    box.prepend(Object.assign(document.createElement('img'), { src: view.cupPhoto(id, brand.color), alt: '', className: 'cup' }));
    if (on) box.className = 'on';
    return box;
  });
  return [name, colors, ...signs, ...cups];
}

/** 餐具組：盤子、杯子、杯墊和托盤一次換齊 */
function wareCards(): HTMLElement[] {
  const now = brandNow().ware ?? 'classic';
  return WARE_IDS.map((id) => {
    const { name, icon, about, price } = WARES[id];
    const on = now === id;
    const box = on
      ? card(`${icon} ${name}`, [about, '現在的餐具'])
      : card(`${icon} ${name}`, [about], save.wares.includes(id) ? { label: '換上', price: 0, run: () => setBrand({ ware: id }) } : { label: '買下', price, run: () => setBrand({ ware: id }, price, { wares: [...save.wares, id] }) });
    box.prepend(Object.assign(document.createElement('img'), { src: view.warePhoto(id), alt: '', className: 'gear' }));
    if (on) box.className = 'on';
    return box;
  });
}

// ---------- 廚房機器換造型 ----------

function setGear(machine: MachineId, id: GearId | null, price = 0): void {
  const { [machine]: _, ...others } = save.shop.gear ?? {};
  buy(price, { shop: { ...save.shop, gear: { ...others, ...(id && { [machine]: id }) } }, ...(price > 0 && id && { gear: [...save.gear, id] }) });
  if (price > 0) playEffect('sparkle');
}

/** 每種機器一排：原本的樣子和 3 款造型；還沒出現的機器先不列 */
function gearCards(): HTMLElement[] {
  const ready = machinesOn(save.day);
  const cards = ready.flatMap((machine) => {
    const now = save.shop.gear?.[machine];
    const { name, icon } = MACHINES[machine];
    const make = (id: GearId | null): HTMLElement => {
      const on = (now ?? null) === id;
      const title = id ? `${GEAR[id].icon} ${GEAR[id].name}` : `${icon} 原本的${name}`;
      const lines = [id ? GEAR[id].about : '開店時就有的樣子'];
      const owned = id === null || save.gear.includes(id);
      const box = on ? card(title, [...lines, `現在的${name}`]) : card(title, lines, owned ? { label: '換上', price: 0, run: () => setGear(machine, id) } : { label: '買下', price: GEAR[id].price, run: () => setGear(machine, id, GEAR[id].price) });
      box.prepend(Object.assign(document.createElement('img'), { src: view.machinePhoto(machine, id ?? undefined), alt: '', className: 'gear' }));
      if (on) box.className = 'on';
      return box;
    };
    return [make(null), ...gearsOf(machine).map(make)];
  });
  const later = MACHINE_IDS.length - ready.length;
  if (later > 0) cards.push(card('🔒 還有別的機器', [`再 ${later} 種機器會跟著菜單出現`, '出現之後就能在這裡換造型']));
  return cards;
}

/** 換裝潢，布局也跟著換；地點原本的樣子不記下來，搬家時才會跟著換。 */
function withDecor(id: DecorId): Pick<Save, 'shop' | 'plans'> {
  const { place } = save.shop;
  return movedTo(save.shop, save.plans, id === place ? { place } : { place, decor: id });
}

function decorCard(id: DecorId): HTMLElement {
  const { name, icon, about, price } = DECOR_INFO[id];
  const title = `${icon} ${name}`;
  const now = decorOf(save.shop) === id;
  const use = () => buy(0, withDecor(id));
  const plan = `🗺️ ${PLANS[id].name}：${PLANS[id].about}`;
  const box = now
    ? card(title, [about, plan, '目前的裝潢'])
    : ownsDecor(save, id)
      ? card(title, [about, plan], { label: '換上', price: 0, run: use })
      : price === 0
        ? card(title, [about, plan, `買下「${PLACES[id as keyof typeof PLACES].name}」這個地點就送`])
        : card(
            title,
            [about, plan],
            {
              label: '買',
              price,
              run: async () => {
                if (await askPay(price, `把店面換成「${name}」嗎？`, '🎨', '買下後隨時可以換回來')) buy(price, { ...withDecor(id), decors: [...save.decors, id as StyleDecorId] });
              },
            },
            { label: '先看看', run: () => tryRoom(withDecor(id), price, name, { decors: [...save.decors, id as StyleDecorId] }) },
          );
  box.prepend(Object.assign(document.createElement('img'), { src: view.decorPhoto(id), alt: '' }));
  if (now) box.className = 'on';
  return box;
}

/** 卡片最下面固定不動的一塊 */
function footed(...items: HTMLElement[]): HTMLElement {
  const foot = Object.assign(document.createElement('div'), { className: 'foot' });
  foot.append(...items);
  return foot;
}

function card(title: string, lines: string[], action?: { label: string; price: number; blocked?: boolean; run: () => void }, trying?: { label: string; run: () => void }): HTMLElement {
  const box = document.createElement('section');
  const list = document.createElement('ul');
  // 有「試擺」的卡片按鈕比較窄，還差多少寫在上面
  const lack = trying && action && action.price > save.coins ? [`還差 🪙 ${action.price - save.coins}`] : [];
  list.append(...[...lines, ...lack].map((text) => Object.assign(document.createElement('li'), { textContent: text })));
  box.append(Object.assign(document.createElement('h3'), { textContent: title }), list);
  if (action) {
    const { label, price, blocked = false, run } = action;
    const short = price - save.coins;
    // 錢不夠：價錢和還差多少分兩行寫
    const lacking = short > 0 && !trying;
    const button = Object.assign(document.createElement('button'), {
      className: lacking ? 'buy lacking' : 'buy',
      disabled: blocked || short > 0,
      textContent: lacking ? `🪙 ${price}\n還差 ${short}` : price > 0 ? `${label} 🪙 ${price}` : label,
    });
    button.addEventListener('click', run);
    if (trying) {
      const look = Object.assign(document.createElement('button'), { className: 'buy try', textContent: trying.label });
      look.addEventListener('click', trying.run);
      const row = Object.assign(document.createElement('div'), { className: 'pair' });
      row.append(look, button);
      box.append(row);
    } else box.append(footed(button));
  }
  return box;
}

// ---------- 家具商店 ----------

/** 正在看哪一套風格；也可以看全部風格、收藏的、可以免費領的 */
let style: StyleId | 'all' | 'liked' | 'gifts' = 'sweets';
/** 只看沒買過的、只看買得起的 */
const sieve = { fresh: false, cheap: false };
/** 卡片多的時候先放一部分，往右滑再補上 */
const STORE_STEP = 12;
let storeRoom = STORE_STEP;
let category: Category | 'pet' | 'wear' = 'seat';
/** 正在幫哪隻寵物換裝 */
let wearing: PetId | null = null;
/** 剛買到的家具，按「去擺放」就直接擺出來 */
let bought: SaleKind | null = null;
/** 剛剛是整套一起買的 */
let wholeSet = false;

const ownedOf = (kind: SaleKind) => layoutOf(save.shop).items.filter((i) => i.kind === kind);

function progressOf({ kind, story, dream: which }: Goal): number {
  switch (kind) {
    case 'trader':
      return 0;
    case 'minis':
      return save.capsules.got.length;
    case 'dream':
      return save.dream.seen.includes(which!) ? 1 : 0;
    case 'story':
      return save.stories[story!] ?? 0;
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

const GOAL_TEXT: Record<Goal['kind'], (count: number, story?: StoryId, dream?: DreamId) => string> = {
  trader: () => '只有每週來一次的旅行商人才帶得來',
  minis: (n) => `扭蛋收集到 ${n} 個`,
  dream: (_n, _story, which) => `打烊後坐下來打個盹，夢到「${dream(which!).name}」`,
  story: (n, story) => (n <= CHAPTERS ? `辦完「${STORIES[story!].finale.name}」` : `看完「${STORIES[story!].title}」的後來`),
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
  const inWear = category === 'wear';
  const family = [...(save.shop.pets ?? []), ...save.petHome];
  if (!wearing || !family.includes(wearing)) wearing = family[0] ?? null;
  const stars = starsOf(comfort);
  const percent = (per: number) => Math.round(stars * per * 100);
  const bonus = stars > 0 ? `客人耐心 +${percent(STAR_PATIENCE)}%、消費 +${percent(STAR_SPENDING)}%` : `滿 ${STARS[0]} 有第一顆星，客人會更有耐心`;
  const petText = `店裡 ${pets}/${petLimit(save.shop.level)} 隻${save.petHome.length > 0 ? `，在家休息 ${save.petHome.length} 隻` : ''}｜${save.shop.level < LEVELS.length - 1 ? '每擴建一次店裡可以多 1 隻' : '多養的可以輪流來店裡'}｜店裡每隻舒適度 +${PET_COMFORT}`;
  const wearText = `買一次，每隻寵物都能穿｜店裡的寵物每穿一件舒適度 +${WEAR_COMFORT}`;
  $('store-info').textContent = message ?? (inPets ? petText : inWear ? wearText : `${comfortText(comfort)}｜${bonus}`);
  $('store-style').hidden = inPets || inWear;
  $('store-pet').hidden = !inWear || family.length === 0;
  $('store-pet').replaceChildren(...family.map((id) => Object.assign(document.createElement('option'), { value: id, textContent: `${PETS[id].icon} ${PETS[id].name}${save.petHome.includes(id) ? '（在家）' : ''}`, selected: id === wearing })));
  $('store-place').hidden = bought === null;
  const gifts = SALE_KINDS.filter(canClaim);
  const liked = save.liked ?? [];
  if (style === 'gifts' && gifts.length === 0) style = 'all';
  const { items } = layoutOf(save.shop);
  const option = (id: typeof style, text: string) => Object.assign(document.createElement('option'), { value: id, textContent: text, selected: id === style });
  $('store-style').replaceChildren(
    option('all', '全部風格'),
    option('liked', `💗 收藏（${liked.length}）`),
    ...(gifts.length > 0 ? [option('gifts', `🎁 可以領（${gifts.length}）`)] : []),
    ...STYLE_IDS.map((id) => {
      const { name, kinds } = STYLES[id];
      const got = ownedKinds(items, id);
      return option(id, `${name} ${got === kinds.length ? '✓' : `${got}/${kinds.length}`}${kinds.some(canClaim) ? ' 🎁' : ''}`);
    }),
  );
  // 收藏和可以領的不分類，一次看完
  const mixed = !inPets && !inWear && (style === 'liked' || style === 'gifts');
  const kinds: readonly SaleKind[] = style === 'all' ? SALE_KINDS : style === 'liked' ? liked : style === 'gifts' ? gifts : STYLES[style].kinds;
  // 這一套沒有這一類（紀念品只有幾件），就換到有東西的那一類
  if (!inPets && !inWear && !mixed && !kinds.some((kind) => KINDS[kind].sale!.category === category)) category = KINDS[kinds[0]!].sale!.category;
  $('store-tabs').hidden = mixed;
  $('store-mixed').hidden = !mixed;
  $('store-mixed').textContent = style === 'liked' ? '💗 收藏的家具' : '🎁 可以免費領的家具';
  for (const [id, on] of [['store-fresh', sieve.fresh], ['store-cheap', sieve.cheap]] as const) {
    $(id).hidden = inPets || inWear;
    $(id).classList.toggle('on', on);
  }
  $('store-tabs').replaceChildren(
    ...([...Object.keys(CATEGORIES), 'pet', 'wear'] as (typeof category)[]).map((id) => {
      const gift = kinds.some((kind) => KINDS[kind].sale!.category === id && canClaim(kind));
      const button = Object.assign(document.createElement('button'), { textContent: (id === 'pet' ? '🐾 寵物' : id === 'wear' ? '🎀 寵物服裝' : CATEGORIES[id]) + (gift ? ' 🎁' : ''), className: id === category ? 'on' : '' });
      button.addEventListener('click', () => {
        category = id;
        storeTop();
      });
      return button;
    }),
  );
  if (inPets || inWear) $('store-cards').replaceChildren(...(inPets ? PET_IDS.map(petCard) : wearCards()));
  else {
    const picked = kinds.filter((kind) => (mixed || KINDS[kind].sale!.category === category) && (!sieve.fresh || ownedOf(kind).length === 0) && (!sieve.cheap || canClaim(kind) || (!KINDS[kind].sale!.goal && KINDS[kind].sale!.price <= save.coins)));
    const set = style in STYLES ? setCard(style as StyleId) : null;
    fillStore(set ? [set] : [], picked, style === 'liked' ? '還沒有收藏：點圖片右上角的愛心，之後在這裡就找得到' : '沒有符合的家具，把上面的「沒買過」或「買得起」關掉看看');
  }
  go('store');
}

/** 換了風格、分類或篩選：從最左邊開始看 */
function storeTop(): void {
  storeRoom = STORE_STEP;
  showStore();
  $('store-cards').scrollLeft = 0;
}

/** 先放一部分卡片，快滑到底再補；全部風格一類就有上百件，一次全做手機會頓 */
let storeRest: SaleKind[] = [];
function fillStore(before: HTMLElement[], kinds: SaleKind[], none: string): void {
  storeRest = kinds.slice(storeRoom);
  $('store-cards').replaceChildren(...before, ...(kinds.length > 0 ? kinds.slice(0, storeRoom).map(furnitureCard) : [card('🔍 找不到', [none])]));
}
$('store-cards').addEventListener('scroll', () => {
  const cards = $('store-cards');
  if (screen !== 'store' || storeRest.length === 0 || cards.scrollLeft + cards.clientWidth < cards.scrollWidth - 500) return;
  const more = storeRest.splice(0, STORE_STEP);
  storeRoom += more.length;
  cards.append(...more.map(furnitureCard));
});
$('store-fresh').addEventListener('click', () => {
  sieve.fresh = !sieve.fresh;
  storeTop();
});
$('store-cheap').addEventListener('click', () => {
  sieve.cheap = !sieve.cheap;
  storeTop();
});

/** 整套一起買的折扣 */
const SET_PRICE = 0.95;
/** 這一套還沒買過的一次買齊；要達成條件才能領的不算 */
function setCard(id: StyleId): HTMLElement | null {
  const { name, kinds } = STYLES[id];
  const missing = kinds.filter((kind) => !KINDS[kind].sale!.goal && ownedOf(kind).length === 0);
  if (missing.length < 2) return null;
  const price = Math.round((missing.reduce((sum, kind) => sum + KINDS[kind].sale!.price, 0) * SET_PRICE) / 10) * 10;
  const run = async () => {
    if (!(await askPay(price, `把「${name}」還沒有的 ${missing.length} 件一次買齊嗎？`, '🛍️', '每種一件，先放進倉庫'))) return;
    const { scrollLeft } = $('store-cards');
    const { width, depth } = baseOf(save.shop);
    const items: Item[] = [...layoutOf(save.shop).items, ...missing.map((kind) => ({ kind, x: Math.round(width / 2), y: depth - 1.5, flip: false, away: true }))];
    if (!pay(price, { shop: { ...save.shop, items } })) return showStore();
    bought = missing[0]!;
    wholeSet = true;
    playEffect('sparkle');
    showStore(`「${name}」${missing.length} 件都放進倉庫了；去擺放時，按「自動擺」會幫你找位置`);
    $('store-cards').scrollLeft = scrollLeft;
  };
  const box = card('整套一起買', [`還沒有的 ${missing.length} 件`, '每種一件，打 95 折'], { label: '買', price, blocked: price > save.coins, run });
  box.classList.add('set');
  const pics = Object.assign(document.createElement('div'), { className: 'pics' });
  pics.append(...missing.slice(0, 4).map((kind) => Object.assign(document.createElement('img'), { src: view.photo(kind), alt: '' })));
  box.prepend(pics);
  return box;
}

/** 收藏或取消收藏 */
function toggleLike(kind: SaleKind): void {
  const liked = save.liked ?? [];
  if (!pay(0, { liked: liked.includes(kind) ? liked.filter((k) => k !== kind) : [...liked, kind] })) return;
  const { scrollLeft } = $('store-cards');
  showStore();
  $('store-cards').scrollLeft = scrollLeft;
}

/** 寵物服裝：每張圖都是這隻寵物試穿的樣子 */
function wearCards(): HTMLElement[] {
  const pet = wearing;
  if (!pet) return [card('🎀 還沒有寵物', ['先到「🐾 寵物」帶一隻回家，就能幫牠打扮'])];
  const outfit = save.shop.petWear?.[pet] ?? {};
  const change = (id: PetWearId, price: number, message: string) => {
    const { scrollLeft } = $('store-cards');
    const petWear = dressed(save.shop.petWear, pet, id);
    if (!pay(price, { shop: { ...save.shop, petWear }, ...(price > 0 && { petClothes: [...save.petClothes, id] }) })) return showStore();
    state = closedShop();
    bought = null;
    playEffect(price > 0 ? 'sparkle' : PETS[pet].voice);
    showStore(message);
    $('store-cards').scrollLeft = scrollLeft;
  };
  return PET_WEAR_IDS.map((id) => {
    const { slot, name, icon, price } = PET_WEAR[id];
    const on = outfit[slot] === id;
    const owned = save.petClothes.includes(id);
    const lines = [`穿在${WEAR_SLOTS[slot]}`, on ? `${PETS[pet].name}穿著` : owned ? '已經有了' : '還沒買'];
    const box = card(`${icon} ${name}`, lines, {
      label: on ? '脫下來' : owned ? '穿上' : '買下穿上',
      price: owned ? 0 : price,
      run: () => change(id, owned ? 0 : price, on ? `幫${PETS[pet].name}脫下${name}了` : `${PETS[pet].name}穿上${name}了！`),
    });
    box.prepend(Object.assign(document.createElement('img'), { src: view.petPhoto(pet, { ...outfit, [slot]: id }, slot === 'back'), alt: '' }));
    if (on) box.className = 'on';
    return box;
  });
}

function petCard(id: PetId): HTMLElement {
  const { name, about, price } = PETS[id];
  const { shop, petHome } = save;
  const pets = shop.pets ?? [];
  const full = pets.length >= petLimit(shop.level);
  /** 換店裡的寵物，存好再重畫 */
  const move = (cost: number, inShop: PetId[], home: PetId[], message: string) => {
    const { scrollLeft } = $('store-cards');
    if (!pay(cost, { shop: { ...shop, pets: inShop }, petHome: home })) return showStore();
    state = closedShop();
    bought = null;
    playEffect(PETS[id].voice);
    showStore(message);
    $('store-cards').scrollLeft = scrollLeft;
  };
  let box: HTMLElement;
  if (pets.includes(id)) {
    box = card(name, [about, '🏠 現在住在店裡'], {
      label: '回家休息',
      price: 0,
      run: () => move(0, pets.filter((p) => p !== id), [...petHome, id], `${name}回家休息了，隨時可以再帶來店裡`),
    });
  } else if (petHome.includes(id)) {
    // 店裡滿了就和最早來的那隻換班
    const [first, ...others] = pets;
    box = card(name, [about, '😴 在家休息，心情會慢慢恢復'], {
      label: full && first ? `和${PETS[first].name}換班` : '帶來店裡',
      price: 0,
      run: () =>
        full && first
          ? move(0, [...others, id], [...petHome.filter((p) => p !== id), first], `${name}來店裡了，換${PETS[first].name}回家休息`)
          : move(0, [...pets, id], petHome.filter((p) => p !== id), `${name}來店裡了！`),
    });
  } else {
    box = card(name, full ? [about, '店裡住滿了，會先在家休息，可以換班'] : [about], {
      label: '帶回家',
      price,
      run: async () => {
        if (!(await askPay(price, `帶「${name}」回家嗎？`, '🐾'))) return;
        if (full) move(price, pets, [...petHome, id], `${name}到家了！店裡住滿了，按「換班」就能帶來店裡`);
        else move(price, [...pets, id], petHome, `${name}來店裡了！點牠，牠就會跑過來撒嬌`);
      },
    });
  }
  box.prepend(Object.assign(document.createElement('img'), { src: view.petPhoto(id, shop.petWear?.[id]), alt: '' }));
  return box;
}

function furnitureCard(kind: SaleKind): HTMLElement {
  const { name, comfort, sale, racks, play } = KINDS[kind];
  const { price, goal } = sale!;
  const owned = ownedOf(kind).length;
  const notes = [`舒適度 +${comfort}${owned > 0 ? `｜已有 ${owned} 件` : ''}`];
  // 混著看的時候，寫一下是哪一套的
  if (!(style in STYLES)) notes.push(STYLES[styleOf(kind)!].name);
  if (play) notes.push('✨ 點了會動的互動家具');
  if (racks) notes.push(`可以賣 ${racks.length} 種商品`);
  let box: HTMLElement;
  if (owned >= mostOf(kind)) {
    box = card(name, [...notes, goal?.kind === 'trader' ? '跟旅行商人買到了' : goal ? '已經領到了' : `同一款最多 ${mostOf(kind)} 件`]);
  } else if (goal?.kind === 'trader') {
    box = card(name, [...notes, GOAL_TEXT.trader(1)], { label: '🐫 等商人來', price: 0, blocked: true, run: () => {} });
  } else if (goal) {
    notes.push(`${GOAL_TEXT[goal.kind](goal.count, goal.story, goal.dream)}（${Math.min(progressOf(goal), goal.count)}/${goal.count}）`);
    box = card(name, notes, { label: canClaim(kind) ? '🎁 領取' : '🔒 還沒達成', price: 0, blocked: !canClaim(kind), run: () => takeHome(kind, 0) }, canClaim(kind) ? { label: '試擺', run: () => tryItemOut(kind, 0, showStore) } : undefined);
  } else {
    if (owned >= COMFORT_REPEAT) notes.push('再買不會加更多舒適度');
    const run = async () => {
      if (await askPay(price, `買「${name}」嗎？`, '🛋️')) takeHome(kind, price);
    };
    box = card(name, notes, { label: '買', price, run }, { label: '試擺', run: () => tryItemOut(kind, price, showStore) });
  }
  const liked = (save.liked ?? []).includes(kind);
  const heart = Object.assign(document.createElement('button'), { className: 'heart', textContent: liked ? '💗' : '🤍' });
  heart.setAttribute('aria-label', liked ? `取消收藏${name}` : `收藏${name}`);
  heart.addEventListener('click', () => toggleLike(kind));
  box.prepend(heart, Object.assign(document.createElement('img'), { src: view.photo(kind), alt: '' }));
  return box;
}

/** 倉庫多了一件家具之後的樣子 */
function stored(kind: SaleKind): Item[] {
  const { width, depth } = baseOf(save.shop);
  return [...layoutOf(save.shop).items, { kind, x: Math.round(width / 2), y: depth - 1.5, flip: false, away: true }];
}

/** 買到或領到的家具先進倉庫，再到布置畫面擺出來。 */
function takeHome(kind: SaleKind, price: number): void {
  const { scrollLeft } = $('store-cards');
  if (!pay(price, { shop: { ...save.shop, items: stored(kind) } })) return showStore();
  bought = kind;
  wholeSet = false;
  showStore(`「${KINDS[kind].name}」放進倉庫了，擺出來才會加舒適度`);
  $('store-cards').scrollLeft = scrollLeft;
}

// ---------- 旅行商人 ----------

function showTrader(message = ''): void {
  const { trader } = save;
  if (!trader || !stallOpen()) return showEvening();
  const { kinds, wear } = trader;
  $('trader-info').textContent = message || (kinds.length + wear.length > 0 ? '平常買不到的寶貝；這次沒帶走的，以後還會再來' : '商人的寶貝你全都收齊了！下次來再聊聊天');
  $('trader-place').hidden = bought === null;
  const cards = $('trader-cards');
  const { scrollLeft } = cards;
  const sold = (name: string, lines: string[]) => card(name, [...lines, '✅ 帶回家了']);
  cards.replaceChildren(
    ...kinds.map((kind) => {
      const { name, comfort, sale } = KINDS[kind];
      const lines = [`舒適度 +${comfort}`, `${CATEGORIES[sale!.category]}`];
      const box = ownedOf(kind).length > 0 ? sold(name, lines) : card(name, lines, { label: '買', price: sale!.price, run: () => buyKind(kind) }, { label: '試擺', run: () => tryItemOut(kind, sale!.price, showTrader) });
      box.prepend(Object.assign(document.createElement('img'), { src: view.photo(kind), alt: '' }));
      return box;
    }),
    ...wear.map((id) => {
      const { name, price, slot } = accessory(id);
      const lines = [`造型配件：${SLOT_NAMES[slot]}`, '買了大家都能戴'];
      const box = save.owned.includes(id) ? sold(name, lines) : card(name, lines, { label: '購買', price, run: () => buyWear(id) });
      box.prepend(Object.assign(document.createElement('img'), { src: view.accessoryPhoto(id), alt: '' }));
      return box;
    }),
  );
  go('trader');
  cards.scrollLeft = scrollLeft;
}

async function buyKind(kind: TraderKind): Promise<void> {
  const { name, sale } = KINDS[kind];
  if (!(await askPay(sale!.price, `買「${name}」嗎？`, '🐫'))) return;
  if (!pay(sale!.price, { shop: { ...save.shop, items: stored(kind) } })) return showTrader();
  bought = kind;
  wholeSet = false;
  playEffect('sparkle');
  showTrader(`「${name}」放進倉庫了，擺出來才會加舒適度`);
}

async function buyWear(id: AccessoryId): Promise<void> {
  const { name, price } = accessory(id);
  if (!(await askPay(price, `買「${name}」嗎？`, '🐫', '買過一次，店裡每個人都能戴'))) return;
  if (!pay(price, { owned: [...save.owned, id] })) return showTrader();
  playEffect('sparkle');
  showTrader(`買到「${name}」了，到「人物造型」就能戴上`);
}

/** 剛買到的家具直接拿到布置畫面擺出來 */
function placeBought(): void {
  const kind = bought;
  startArrange();
  if (wholeSet) return showArrange('按「✨ 自動擺」幫新家具找位置，或點下面一件一件擺');
  const index = draft.findIndex((i) => i.kind === kind && i.away);
  if (index >= 0) bringOut(index);
}

function visitTrader(): void {
  bought = null;
  playEffect('hello');
  showTrader();
}
$('close-trader').addEventListener('click', showEvening);
$('trader-place').addEventListener('click', placeBought);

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

// ---------- 菜園和櫥窗 ----------

const GARDEN_TABS = { garden: '🌱 菜園', showcase: '🍰 櫥窗' };
type GardenTab = keyof typeof GARDEN_TABS;
let gardening: GardenTab = 'garden';
/** 正在挑要種什麼的那一格、正在挑要擺什麼的櫥窗格 */
let planting: number | null = null;
let choosing: number | null = null;

function changeGarden(garden: (Plot | null)[], cost = 0, pantry?: Pantry): boolean {
  if (!pay(cost, { garden, ...(pantry && { pantry }) })) return false;
  if (pantry) state.pantry = { ...pantry };
  return true;
}

function plant(index: number, crop: CropId): void {
  const garden = [...save.garden];
  garden[index] = { crop, age: 0, water: 0, watered: false };
  planting = null;
  if (changeGarden(garden, CROPS[crop].seed)) playEffect('sparkle');
  showGarden();
}

function water(indexes: number[]): void {
  const garden = save.garden.map((plot, i) => (plot && indexes.includes(i) ? { ...plot, watered: true } : plot));
  if (changeGarden(garden)) playEffect('hover');
  showGarden();
}

function harvest(indexes: number[]): void {
  keepPantry();
  const pantry: Pantry = { ...save.pantry };
  const garden = [...save.garden];
  for (const i of indexes) {
    const plot = garden[i];
    if (!plot || !isRipe(plot)) continue;
    const gives = CROPS[plot.crop].gives;
    pantry[gives] = Math.min(MOST_PANTRY, have(pantry, gives) + harvestOf(plot));
    garden[i] = null;
  }
  if (changeGarden(garden, 0, pantry)) playEffect('sparkle');
  showGarden();
}

function gardenCards(): HTMLElement[] {
  if (planting !== null) {
    const index = planting;
    const back = bookCard('↩️', '先不種', ['回到菜園'], { className: 'info', buttons: [bookButton('返回', () => ((planting = null), showGarden()))] });
    return [
      back,
      ...CROP_IDS.map((id) => {
        const { name, icon, gives, days, yield: count, seed } = CROPS[id];
        return bookCard(icon, name, [`收成 ${RAWS[gives].icon}${RAWS[gives].name} ×${count}+`, `長 ${days} 天`, `進貨要 🪙${RAWS[gives].cost * count}`], { buttons: [bookButton(`種下 🪙${seed}`, () => plant(index, id), save.coins < seed)] });
      }),
    ];
  }
  const plots = save.garden.map((plot, i) => {
    if (!plot) return bookCard('🟫', `第 ${i + 1} 格`, ['空地', '種點東西吧'], { buttons: [bookButton('種東西', () => ((planting = i), showGarden()))] });
    const { name, gives } = CROPS[plot.crop];
    const bonus = Math.min(MOST_WATER_BONUS, plot.water);
    if (isRipe(plot)) return bookCard(stageIcon(plot), `${name}成熟了！`, [`可以收 ${RAWS[gives].icon}${RAWS[gives].name} ×${harvestOf(plot)}`, bonus > 0 ? `澆水多收 ${bonus} 份` : '下次記得澆水'], { className: 'ready', buttons: [bookButton('收成', () => harvest([i]))] });
    return bookCard(stageIcon(plot), name, [`還要 ${daysLeft(plot)} 天`, `澆過 ${plot.water} 次水（收成 +${bonus}）`, plot.watered ? '今晚澆過了 💧' : '今晚還沒澆水'], {
      className: plot.watered ? 'got' : '',
      meter: plot.age / CROPS[plot.crop].days,
      buttons: [bookButton(plot.watered ? '澆過了 💧' : '澆水 💧', () => water([i]), plot.watered)],
    });
  });
  const more = save.garden.length < MOST_PLOTS ? [bookCard('🚧', '開墾新的一格', [`最多 ${MOST_PLOTS} 格`], { buttons: [bookButton(`開墾 🪙${plotPrice(save.garden.length)}`, () => (changeGarden([...save.garden, null], plotPrice(save.garden.length)), showGarden()), save.coins < plotPrice(save.garden.length))] })] : [];
  return [...plots, ...more];
}

function showcaseCards(): HTMLElement[] {
  const likes = dayInfo(save.day).likes;
  const desserts = itemsFor('dessert', save.day, save.learned);
  if (choosing !== null) {
    const index = choosing;
    const back = bookCard('↩️', '先不換', ['回到櫥窗'], { className: 'info', buttons: [bookButton('返回', () => ((choosing = null), showGarden()))] });
    return [
      back,
      ...desserts.map((id) => {
        const short = lacking(save.pantry, NEEDS[id]);
        return bookCard(MENU[id].icon, MENU[id].name, [`展示品要 ${amountText(NEEDS[id])}`, likes.includes(id) ? '✨ 明天很應景' : '', short.length > 0 ? `現在缺${namesOf(short)}` : '材料夠'].filter(Boolean), {
          className: likes.includes(id) ? 'ready' : '',
          buttons: [bookButton('擺這個', () => setShowcase(index, id))],
        });
      }),
    ];
  }
  const shown = plannedShowcase();
  const head = bookCard('🪟', '門口的櫥窗', [showcaseText(shown, likes), '種類不同、擺應景的更吸引人', '開店時每格用掉一份材料'], { className: 'info' });
  const slots = save.showcase.map((id, i) =>
    id
      ? bookCard(MENU[id].icon, MENU[id].name, [likes.includes(id) ? '✨ 明天很應景' : '展示中', `用掉 ${amountText(NEEDS[id])}`], {
          className: 'got',
          buttons: [bookButton('換一樣', () => ((choosing = i), showGarden())), bookButton('拿掉', () => setShowcase(i, null))],
        })
      : bookCard('🍽️', `第 ${i + 1} 格`, ['空著'], { buttons: [bookButton('擺甜點', () => ((choosing = i), showGarden()))] }),
  );
  return [head, ...slots];
}

function setShowcase(index: number, id: ItemId | null): void {
  const showcase = [...save.showcase];
  showcase[index] = id;
  choosing = null;
  if (pay(0, { showcase })) state = closedShop();
  showGarden();
}

function showGarden(): void {
  $('garden-info').textContent = gardening === 'garden' ? '晚上種下、澆水，每營業一天長大一天；澆過水收成更多' : `擺出 ${SHOWCASE_SLOTS} 樣甜點，路過的人會被吸引進來`;
  $('garden-tabs').replaceChildren(
    ...(Object.keys(GARDEN_TABS) as GardenTab[]).map((tab) => {
      const button = Object.assign(document.createElement('button'), { textContent: GARDEN_TABS[tab], className: tab === gardening ? 'on' : '' });
      button.addEventListener('click', () => {
        gardening = tab;
        planting = choosing = null;
        showGarden();
        $('garden-cards').scrollLeft = 0;
      });
      return button;
    }),
  );
  // 一次收成或一次澆水
  const ripe = save.garden.flatMap((p, i) => (p && isRipe(p) ? [i] : []));
  const dry = save.garden.flatMap((p, i) => (p && !isRipe(p) && !p.watered ? [i] : []));
  const all = $<HTMLButtonElement>('garden-all');
  all.hidden = gardening !== 'garden' || planting !== null || (ripe.length < 2 && dry.length < 2);
  all.textContent = ripe.length >= 2 ? '全部收成' : '全部澆水 💧';
  all.onclick = () => (ripe.length >= 2 ? harvest(ripe) : water(dry));
  const cards = $('garden-cards');
  const { scrollLeft } = cards;
  cards.replaceChildren(...(gardening === 'garden' ? gardenCards() : showcaseCards()));
  go('garden');
  cards.scrollLeft = scrollLeft;
}

// ---------- 成就 ----------

setGiftCount(GIFTS.length);

const canTake = (id: TrophyId) => !save.trophies.includes(id) && isDone(save, id);

function showTrophyButton(): void {
  const ready = TROPHY_IDS.filter(canTake).length;
  $('trophy').textContent = ready > 0 ? `🏆 ${ready}` : '🏆';
  $('trophy').classList.toggle('ready', ready > 0);
  showMenuPill();
}

function takeTrophies(ids: TrophyId[]): void {
  const reward = ids.reduce((sum, id) => sum + TROPHIES[id].reward, 0);
  if (ids.length > 0 && pay(-reward, { trophies: [...save.trophies, ...ids] })) playEffect('sparkle');
  showTrophies();
}

function showTrophies(): void {
  const ready = TROPHY_IDS.filter(canTake);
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

// ---------- 手帳：任務、熟客、圖鑑、店員、寵物 ----------

const BOOK_TABS = { tonight: '🌙 今晚', tasks: '📋 任務', rank: '🌟 星等', capsule: '🥚 扭蛋', diary: '📔 日記', party: '🎉 預約', theme: '🎭 變裝日', reviews: '⭐ 評論', friends: '💕 熟客', social: '📱 社群', beans: '🫘 咖啡豆', dex: '📖 圖鑑', staff: '🧑‍🍳 店員', music: '🎵 音樂', pets: '🐾 寵物' };
type BookTab = keyof typeof BOOK_TABS;
/** 手帳分成幾大類，一類裡面再分頁；第一類是今晚可以做的事 */
const BOOK_GROUPS: { name: string; tabs: BookTab[] }[] = [
  { name: '🌙 今晚', tabs: ['tonight'] },
  { name: '🎯 目標', tabs: ['tasks', 'rank'] },
  { name: '🎉 活動', tabs: ['party', 'theme'] },
  { name: '💕 客人', tabs: ['friends', 'reviews', 'social'] },
  { name: '🏠 店裡', tabs: ['staff', 'beans', 'music', 'pets'] },
  { name: '📚 收藏', tabs: ['diary', 'dex', 'capsule'] },
];
/** 每一類上次看到哪一頁 */
const lastTab = new Map<string, BookTab>();
let booking: BookTab = 'tonight';

const weekTasks = () => tasksOf(save.week.index);
const taskDone = (count: number, measure: keyof WeekTally) => save.week.tally[measure] >= count;
const canTakeTask = (i: number) => {
  const task = weekTasks()[i]!;
  return !save.week.claimed.includes(task.id) && taskDone(task.count, TASKS[task.id].measure);
};
const canTakeBonus = () => !save.week.bonus && weekTasks().every((t) => save.week.claimed.includes(t.id));
/** 有人想包場、還沒回覆 */
const partyWaiting = () => !!save.party && !save.party.booked && !save.party.declined && save.party.offer.day === save.day;
const bookReady = () => weekTasks().filter((_, i) => canTakeTask(i)).length + (canTakeBonus() ? 1 : 0) + (partyWaiting() ? 1 : 0) + (canRise(save) ? 1 : 0);

const spinToday = () => canSpin(save.capsules, save.day);

function showBookButton(): void {
  const ready = bookReady();
  $('book-pill').textContent = ready > 0 ? `📒 ${ready}` : spinToday() ? '📒 🥚' : '📒';
  $('book-pill').classList.toggle('ready', ready > 0);
  showMenuPill();
}

/** 一張卡：大圖示、標題、幾行字，還可以加進度條和按鈕 */
function bookCard(icon: string, title: string, lines: string[], extra: { className?: string; meter?: number; buttons?: HTMLElement[] } = {}): HTMLElement {
  const box = document.createElement('section');
  box.className = extra.className ?? '';
  box.append(Object.assign(document.createElement('i'), { textContent: icon }), Object.assign(document.createElement('h3'), { textContent: title }));
  for (const line of lines) box.append(Object.assign(document.createElement('p'), { textContent: line }));
  if (extra.meter !== undefined) {
    const meter = Object.assign(document.createElement('div'), { className: 'meter' });
    const bar = document.createElement('b');
    bar.style.width = `${Math.min(1, extra.meter) * 100}%`;
    meter.append(bar);
    box.append(meter);
  }
  if (extra.buttons) {
    const row = Object.assign(document.createElement('div'), { className: 'row' });
    row.append(...extra.buttons);
    box.append(row);
  }
  return box;
}

function bookButton(text: string, run: () => void, disabled = false): HTMLButtonElement {
  const button = Object.assign(document.createElement('button'), { className: 'buy', textContent: text, disabled });
  button.addEventListener('click', run);
  return button;
}

const heartText = (hearts: number) => '💗'.repeat(hearts) + '🤍'.repeat(5 - hearts);

/** 接下來七天：天氣和特別的日子 */
function weekCard(): HTMLElement {
  const box = Object.assign(document.createElement('section'), { className: 'week' });
  const days = Object.assign(document.createElement('div'), { className: 'days' });
  for (let day = save.day; day < save.day + 7; day++) {
    const { weather, festival } = dayInfo(day);
    const what = happeningOn(day);
    const [icon, name] = !what ? ['', ''] : festival ? [FESTIVALS[festival].icon, FESTIVALS[festival].name] : what === 'contest' ? [CONTESTS[contestKind(day)].icon, contestKind(day) === 'drink' ? '飲品大賽' : '甜點評比'] : [HAPPENINGS[what].icon, HAPPENINGS[what].name];
    const cell = Object.assign(document.createElement('div'), { className: day === save.day ? 'on' : '' });
    cell.append(
      Object.assign(document.createElement('small'), { textContent: day === save.day ? '明天' : `第 ${day} 天` }),
      Object.assign(document.createElement('span'), { textContent: WEATHERS[weather].icon }),
      Object.assign(document.createElement('i'), { textContent: icon || '・' }),
      Object.assign(document.createElement('b'), { textContent: name }),
    );
    days.append(cell);
  }
  box.append(Object.assign(document.createElement('h3'), { textContent: '接下來七天' }), days, Object.assign(document.createElement('p'), { textContent: dayInfo(save.day).news }));
  return box;
}

/** 今晚可以做的事：要緊的在前面，後面是有空再做的；按了直接過去 */
function tonightCards(): HTMLElement[] {
  const flip = (tab: BookTab) => () => {
    booking = tab;
    showBook();
    $('book-cards').scrollLeft = 0;
  };
  const press = (id: string) => () => $(id).click();
  const guest = COOP === 'guest';
  const layout = layoutOf(save.shop);
  const out = rawsOn(save.day).filter((id) => have(save.pantry, id) === 0);
  const empty = shelfRoom(layout) > 0 && state.goods.some((s) => s.count === 0);
  const ripe = save.garden.filter((p) => p && isRipe(p)).length;
  const tired = (save.shop.pets ?? []).filter((id) => careOf(save.petCare, id).mood < HAPPY_MOOD);
  const claims = weekTasks().filter((_, i) => canTakeTask(i)).length + (canTakeBonus() ? 1 : 0);
  const gifts = SALE_KINDS.filter(canClaim).length;
  const contest = contestOpen() ? CONTESTS[contestKind(save.day - 1)] : null;
  type Todo = [show: boolean, icon: string, title: string, line: string, label: string, run: () => void];
  const now: Todo[] = [
    [canRise(save), '🌟', '可以升星了', '條件都達成了，去把星星亮起來', '去升星', flip('rank')],
    [claims > 0, '📋', '任務獎勵', `有 ${claims} 個獎勵可以領`, '去領取', flip('tasks')],
    [partyWaiting(), '🎉', '有人想包場', save.party ? partyName(save.party.offer) : '', '去看看', flip('party')],
    [contest !== null, contest?.icon ?? '', contest?.name ?? '', '今晚就能參加，挑一道拿手的', '去參加', showContest],
    [!!save.cake && !save.cake.design, '🎂', '訂製蛋糕', save.cake ? `${save.cake.order.host}在等蛋糕` : '', '做蛋糕', openBench],
    [routinePlan() !== null, '🧹', '一鍵打理', [out.length > 0 ? `${out.length} 種食材用完了` : '', ripe > 0 ? '菜園可以收成' : '', empty ? '貨架要補貨' : ''].filter(Boolean).join('、') || '菜園、食材和貨架一次整理好', '一次做完', () => void doRoutine()],
    [stallOpen(), '🐫', '旅行商人', '還在店外擺攤，今晚過後就走了', '去逛逛', visitTrader],
    [gifts > 0, '🎁', '免費的家具', `有 ${gifts} 件紀念品可以領`, '去領取', () => {
      [style, category, bought] = ['gifts', 'seat', null];
      storeTop();
    }],
    [spinToday(), '🥚', '今天的扭蛋', '每天免費轉一次', '去轉', flip('capsule')],
  ];
  const later: Todo[] = [
    [tired.length > 0, '🐾', '陪陪寵物', `${tired.map((id) => PETS[id].name).slice(0, 2).join('、')}${tired.length > 2 ? '…' : ''}想有人陪`, '看牠們', flip('pets')],
    [!posted(), '📸', '拍照發文', '今天還沒發文，追蹤的人會變多', '去拍', press('photo-pill')],
    [save.day > 4 && themeFree(save.theme, save.day) && !themeOn(save.theme, save.day), '🎭', '辦變裝日', '選個主題，明天大家一起打扮', '挑主題', flip('theme')],
    [!guest && canDream(save.dream, save.day), '💤', '打個盹', '回店裡找張椅子坐下，就能做夢', '回店裡', showEvening],
    [isWorking('helper', save.shop.level) && !save.duties, '🧑‍🍳', '指派店員', '可以決定店員先做什麼', '去看看', flip('staff')],
  ];
  const make = (todo: Todo[], className: string) => todo.filter(([show]) => show).map(([, icon, title, line, label, run]) => bookCard(icon, title, [line], { className: `todo ${className}`, buttons: [bookButton(label, run)] }));
  const first = make(now, 'ready');
  return [weekCard(), ...(first.length > 0 ? first : [bookCard('☕', '都做好了', ['要緊的事都做完了，隨時可以開店'], { className: 'todo got' })]), ...make(later, 'info')];
}

function taskCards(): HTMLElement[] {
  const cards: HTMLElement[] = [];
  const tomorrow = dayInfo(save.day);
  const festival = nextFestival(save.day);
  cards.push(
    bookCard(tomorrow.festival ? FESTIVALS[tomorrow.festival].icon : WEATHERS[tomorrow.weather].icon, `第 ${save.day} 天的天氣`, [
      `${SEASONS[tomorrow.season].icon} ${SEASONS[tomorrow.season].name}｜${WEATHERS[tomorrow.weather].name}`,
      tomorrow.news,
      festival.days === 0 ? '今天就是節日！' : `再 ${festival.days} 天是${FESTIVALS[festival.id].icon}${FESTIVALS[festival.id].name}`,
    ], { className: 'info' }),
  );
  const orders = ordersOf(save.day);
  cards.push(
    orders.length > 0
      ? bookCard('🛵', `明天的外送單（${orders.length} 張）`, [...orders.map((o) => `${o.icon} ${o.from}：${MENU[o.item].icon}${MENU[o.item].name} × ${o.count}，🪙 ${o.reward}`), '外送員會停在店外右邊等，等多久都沒關係'], { className: 'info' })
      : bookCard('🛵', '外送單', ['開店第 3 天起，每天會有人訂外送', '外送員停在店外右邊，做好拿過去'], { className: 'info' }),
  );
  const fresh = weekOf(save.day) !== save.week.index;
  weekTasks().forEach((task, i) => {
    const { icon, text, measure } = TASKS[task.id];
    const have = Math.min(task.count, save.week.tally[measure]);
    const got = save.week.claimed.includes(task.id);
    const ready = canTakeTask(i);
    cards.push(
      bookCard(icon, text(task.count), [`${fresh ? '上週' : '本週'}進度 ${have} / ${task.count}`], {
        className: got ? 'got' : ready ? 'ready' : '',
        meter: have / task.count,
        buttons: [bookButton(got ? '已領取 ✓' : `領取 🪙${task.reward}`, () => takeTask(task.id, task.reward), !ready)],
      }),
    );
  });
  const all = weekTasks().filter((t) => save.week.claimed.includes(t.id)).length;
  cards.push(
    bookCard('🎁', '三個都完成', [`大獎 🪙 ${WEEK_BONUS}`, `已完成 ${all} / 3`], {
      className: save.week.bonus ? 'got' : canTakeBonus() ? 'ready' : '',
      meter: all / 3,
      buttons: [bookButton(save.week.bonus ? '已領取 ✓' : `領取 🪙${WEEK_BONUS}`, takeBonus, !canTakeBonus())],
    }),
  );
  return cards;
}

function takeTask(id: (typeof save.week.claimed)[number], reward: number): void {
  if (pay(-reward, { week: { ...save.week, claimed: [...save.week.claimed, id] } })) playEffect('sparkle');
  showBook();
}

function takeBonus(): void {
  if (pay(-WEEK_BONUS, { week: { ...save.week, bonus: true } })) playEffect('sparkle');
  showBook();
}

/** 星等之路：現在幾星、下一星還差什麼、升上去會多什麼 */
function rankCards(): HTMLElement[] {
  const now = rankOf(save.shop);
  return RANKS.map((rank, i) => {
    const stars = '⭐'.repeat(i + 1);
    if (i < now) return bookCard('🌟', rank.name, [stars, rank.change], { className: 'got' });
    // 下一星列出每個條件；更後面的先賣個關子
    const steps = stepsTo(i + 1, save);
    if (i > now) return bookCard('🔒', rank.name, [stars, ...steps.map((s) => `${s.done ? '✅' : '⬜'} ${s.text}`)], { className: 'info' });
    const ready = canRise(save);
    return bookCard(ready ? '🎉' : '✨', rank.name, [stars, ...steps.map((s) => (s.done ? `✅ ${s.text}` : `⬜ ${s.text}（${Math.min(s.have, s.need)}）`))], {
      className: ready ? 'ready' : '',
      meter: steps.reduce((sum, s) => sum + Math.min(1, s.have / s.need), 0) / steps.length,
      buttons: [bookButton(`升星 🎁 🪙${rank.gift}`, rise, !ready)],
    });
  });
}

function rise(): void {
  const rank = rankOf(save.shop) + 1;
  const { name, gift, change } = RANKS[rank - 1]!;
  if (!canRise(save) || !pay(-gift, { shop: { ...save.shop, rank } })) return showBook();
  showEvening();
  state = closedShop();
  shownRank = rank;
  view.celebrateRank(state);
  playEffect('clap');
  setTimeout(() => void notice(`升上 ${rank} 星「${name}」！`, '🌟', `${change}。\n客人的小費也多了 ${Math.round(rank * RANK_TIP * 100)}%`), 3200);
}

/** 好感到 1、3、5 顆心時說出的小故事 */
const STORY_HEARTS = [1, 3, 5];

/** 這位客人喜歡哪一種位子 */
const seatLike = (id: keyof typeof TASTES) => `${NOOKS[TASTES[id]].icon}${NOOKS[TASTES[id]].name}`;

function friendCards(): HTMLElement[] {
  const menu = menuOf(save.day, save.learned);
  const regulars = GUEST_IDS.map((id) => {
    const { icon, name, about, story, from } = REGULARS[id];
    if (!save.met.includes(id)) return bookCard('❔', '？？？', [from > save.day ? `第 ${from} 天以後會出現` : '還沒來過，說不定今天會來'], { className: 'unknown' });
    const points = save.friends[id] ?? 0;
    const hearts = heartsOf(points);
    const favourite = favouriteOf(id, menu);
    return bookCard(icon, name, [heartText(hearts), about, favourite ? `最愛：${MENU[favourite].icon}${MENU[favourite].name}` : '最愛的還沒上菜單', `愛坐：${seatLike(id)}`, ...(save.learned.includes(LESSONS[id].item) ? [`📜 教過你：${MENU[LESSONS[id].item].icon}${MENU[LESSONS[id].item].name}`] : hearts >= LESSON_HEARTS ? ['📜 下次開心來店裡，也許會教你一道點心'] : []), ...story.filter((_, i) => hearts >= STORY_HEARTS[i]!), ...(hearts < 5 ? [`下一段小故事：💗×${STORY_HEARTS.find((n) => n > hearts)}`] : [])], { className: 'friend' });
  });
  const specials = SPECIAL_IDS.map((id) => {
    const { icon, name, about, from } = SPECIALS[id];
    const later = id === 'influencer' ? `社群追蹤到 ${INFLUENCER_FOLLOWERS} 人以後會來` : from > save.day ? `第 ${from} 天以後偶爾會來` : '偶爾才會來的特別客人';
    return save.met.includes(id) ? bookCard(icon, name, ['特別客人', about, `愛坐：${seatLike(id)}`], { className: 'special' }) : bookCard('❔', '？？？', [later], { className: 'unknown' });
  });
  // 場景專屬客人：現在這個場景的排前面
  const here = decorOf(save.shop);
  const scenes = [here, ...DECOR_IDS.filter((id) => id !== here)];
  const locals = scenes.flatMap(localsOf).map((id) => {
    const { icon, name, about, scene, likes } = LOCALS[id];
    const place = `${DECOR_INFO[scene].icon} ${DECOR_INFO[scene].name}`;
    const favourite = likes.find((item) => menu.includes(item));
    if (!save.met.includes(id)) return bookCard('❔', '？？？', [place, scene === here ? '說不定今天就會來' : '店面換成這個場景才會來'], { className: 'unknown' });
    const box = bookCard('', `${icon} ${name}`, [`${place}才會來`, about, favourite ? `愛點：${MENU[favourite].icon}${MENU[favourite].name}` : '愛點的還沒上菜單', `愛坐：${seatLike(id)}`], { className: 'special' });
    const img = Object.assign(document.createElement('img'), { className: 'dish', alt: '' });
    void view.localPhoto(id).then((src) => (img.src = src));
    box.prepend(img);
    return box;
  });
  return [...storyCards(), ...regulars, ...specials, ...locals];
}

/** 熟客之間的故事：兩人都見過才會出現 */
function storyCards(): HTMLElement[] {
  return STORY_IDS.map((id) => {
    const { icon, title, pair, finale } = STORIES[id];
    const [a, b] = pair.map((guest) => REGULARS[guest]);
    if (!pair.every((guest) => save.met.includes(guest))) return bookCard('📖', '？？？的故事', ['兩位熟客之間好像會發生什麼事', '兩人都來過店裡以後就知道了'], { className: 'unknown' });
    const done = save.stories[id] ?? 0;
    const need = heartsFor(done);
    const next =
      done >= ALL_CHAPTERS ? '故事完結 🎉'
      : done >= CHAPTERS ? '🌷 後來：兩人以後都一起來，每次開心就會有新的消息'
      : save.finale === id ? `📅 大日子到了！營業時兩人會一起來（報酬 🪙${finale.reward}）`
      : done === CHAPTERS - 1 ? `下一步：兩人都到 💗×${need}，就會辦${finale.name}`
      : `下一章：兩人都到 💗×${need}，又在同一天開心來店裡`;
    return bookCard(icon, title, [`${a!.icon}${a!.name} × ${b!.icon}${b!.name}`, '📖'.repeat(Math.min(done, CHAPTERS)) + '▫️'.repeat(Math.max(0, CHAPTERS - done)) + (done >= CHAPTERS ? '🌷'.repeat(done - CHAPTERS) + '▫️'.repeat(ALL_CHAPTERS - done) : ''), ...(done > 0 ? [chapterText(id, done - 1)] : []), next], {
      className: done >= CHAPTERS ? 'got' : save.finale === id ? 'ready' : 'friend',
      // 演過的章節可以重看
      ...(done > 0 && { buttons: Array.from({ length: done }, (_, i) => bookButton(i === CHAPTERS - 1 ? `▶ ${finale.icon}` : i >= CHAPTERS ? `🌷 ${i - CHAPTERS + 1}` : `▶ ${i + 1}`, () => replay(id, i))) }),
    });
  });
}

const tierPercent = (tier: Tier) => Math.round((TIER_PRICE[tier] - 1) * 100);

/** 圖鑑的一道餐點：現在這一級的樣子、賣了幾份、再賣幾份會升級 */
function dishCard(id: ItemId, origin?: string): HTMLElement {
  const n = save.dishes[id] ?? 0;
  const tier = tierOf(n);
  const goal = nextTierGoal(n);
  const from = tier > 1 ? TIER_GOALS[tier - 2]! : 0;
  const lines = [`${'⭐'.repeat(tier)} ${TIER_NAMES[tier]}${tier > 1 ? `｜售價 +${tierPercent(tier)}%` : ''}`, goal === null ? `賣出 ${n} 份，已經是最高級` : `賣出 ${n} 份，再 ${goal - n} 份升級`, ...(origin ? [origin] : [])];
  const card = bookCard(MENU[id].icon, MENU[id].name, lines, { className: tier > 1 ? 'got' : '', ...(goal !== null && { meter: (n - from) / (goal - from) }) });
  card.querySelector('i')!.replaceWith(Object.assign(document.createElement('img'), { src: view.foodPhoto(id, tier), alt: '', className: 'dish' }));
  return card;
}

function dexCards(): HTMLElement[] {
  const menu = menuOf(save.day);
  const dishes = BASE_IDS.map((id) => (menu.includes(id) ? dishCard(id) : bookCard('❔', '？？？', ['還沒解鎖的餐點'], { className: 'unknown' })));
  // 熟客教的拿手點心接在後面
  const taught = TAUGHT_IDS.map((id) => {
    if (save.learned.includes(id)) return dishCard(id, `📜 ${LESSONS[teacherOf(id)].origin}`);
    const guest = teacherOf(id);
    const known = save.met.includes(guest);
    return bookCard('📜', '？？？', [known ? `${REGULARS[guest].icon}${REGULARS[guest].name}的拿手點心` : '某位熟客的拿手點心', `到 💗×${LESSON_HEARTS} 以後，開心來過的那天會留下來教你`], { className: 'unknown' });
  });
  const items = layoutOf(save.shop).items;
  const placed = placedKinds(items);
  const sets = STYLE_IDS.map((style) => {
    const total = STYLES[style].kinds.length;
    const have = ownedKinds(items, style);
    const out = placed.get(style) ?? 0;
    const [icon, ...rest] = [...STYLES[style].name];
    return bookCard(icon!, rest.join('').trim(), [`收集 ${have} / ${total}${have === total ? '｜整套收齊：消費 +3%' : ''}`, `擺出 ${out} 種${out >= SET_SIZE ? `｜成套擺設：舒適 +${SET_COMFORT}` : `（擺滿 ${SET_SIZE} 種舒適 +${SET_COMFORT}）`}`], {
      className: have === total ? 'got' : '',
      meter: have / total,
    });
  });
  return [...dishes, ...taught, ...sets];
}

/** 三個位置各一張：現在誰站、先做什麼 */
function dutyCards(): HTMLElement[] {
  const duties = save.duties ?? PLAIN_DUTIES;
  return CREW_ROLES.filter((role) => isWorking(role, save.shop.level)).map((role) => {
    const list = dutiesOf(role);
    const now = list.find(([id]) => id === duties[role])![1];
    const buttons = list.map(([id, { name }]) => {
      const button = bookButton(name, () => {
        if (pay(0, { duties: { ...duties, [role]: id } })) tell(`${STAFF[save.staff.roles[role]].name}明天開始${name}`);
        showBook();
      }, id === duties[role]);
      button.classList.add('small');
      return button;
    });
    return bookCard(now.icon, `${CREW_ROLE_NAMES[role]}${STAFF[save.staff.roles[role]].name}`, ['先做什麼：', now.about], { className: 'duty', buttons });
  });
}

function staffCards(): HTMLElement[] {
  const level = save.shop.level;
  return [...dutyCards(), ...STAFF_IDS.map((id) => {
    const { name, about, price } = STAFF[id];
    const hired = save.staff.hired.includes(id);
    const role = CREW_ROLES.find((r) => save.staff.roles[r] === id);
    const rated = ratings(staffTraits(id)).map(({ label, stars }) => `${label}${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`);
    const stars = [rated.slice(0, 2).join(' '), rated.slice(2).join(' ')];
    const now = role ? `現在是${CREW_ROLE_NAMES[role]}${isWorking(role, level) ? '' : '（擴建後才上班）'}` : hired ? '休息中' : '還沒雇用';
    const xp = save.staff.xp[id] ?? 0;
    const lv = staffLevel(xp);
    const next = STAFF_XP[lv];
    const growth = next === undefined ? `Lv${lv}（滿級）` : `Lv${lv}｜經驗 ${xp} / ${next}`;
    const studied = save.staff.lesson[id] === save.day;
    const lesson = bookButton(lv >= MOST_STAFF_LEVEL ? '已經滿級' : studied ? '今晚上過課了' : `上課 +${LESSON_XP} 經驗 🪙${lessonPrice(lv)}`, () => giveLesson(id), lv >= MOST_STAFF_LEVEL || studied || save.coins < lessonPrice(lv));
    const buttons = hired
      ? CREW_ROLES.map((r) => {
          const button = bookButton(CREW_ROLE_NAMES[r], () => assign(id, r), role === r);
          button.classList.add('small');
          return button;
        })
      : [bookButton(`雇用 🪙${price}`, () => hire(id), save.coins < price)];
    const card = bookCard(role ? '🧑‍🍳' : hired ? '☕' : '📄', name, [about, ...stars, ...(hired ? [growth] : []), now], { className: role ? 'staff got' : 'staff', buttons, ...(hired && { meter: next === undefined ? 1 : (xp - STAFF_XP[lv - 1]!) / (next - STAFF_XP[lv - 1]!) }) });
    if (hired) card.append(footed(card.querySelector<HTMLElement>('.row')!, lesson));
    return card;
  })];
}

/** 上課：花錢換經驗，一晚一次 */
function giveLesson(id: StaffId): void {
  const lv = staffLevel(save.staff.xp[id] ?? 0);
  const xp = { ...save.staff.xp, [id]: (save.staff.xp[id] ?? 0) + LESSON_XP };
  if (!pay(lessonPrice(lv), { staff: { ...save.staff, xp, lesson: { ...save.staff.lesson, [id]: save.day } } })) return showBook();
  playEffect('sparkle');
  if (staffLevel(xp[id]!) > lv) void notice(`${STAFF[id].name} 升到 Lv${staffLevel(xp[id]!)} 了！`, '🎉');
  showBook();
}

// ---------- 評論 ----------

function reviewCards(): HTMLElement[] {
  const fame = fameOfRatings(save.ratings);
  const count = save.ratings.reduce((n, r) => n + r.count, 0);
  const head = bookCard('⭐', `口碑 ${fame.toFixed(1)} 顆星`, [starText(fame) || '還沒有評論', fameText(fame), count > 0 ? `最近 ${save.ratings.length} 天、${count} 則評論的平均` : '還沒有評論時算 3.5 顆星', '每天只留好評和負評各兩則'], { className: 'info', meter: fame / 5 });
  const tips = bookCard('💡', '怎麼拿五顆星', ['上菜快、客人不用等', '店裡舒服、有好聽的音樂', '櫥窗漂亮、吃到最愛的餐點'], { className: 'info' });
  if (save.reviews.length === 0) return [head, tips];
  return [head, ...save.reviews.map((r) => bookCard('💬', '⭐'.repeat(r.stars), [r.who, `「${r.text}」`, `第 ${r.day} 天`], { className: r.stars >= 4 ? 'got' : r.stars <= 2 ? 'bad' : '' })), tips];
}

// ---------- 咖啡豆 ----------

function beanCards(): HTMLElement[] {
  const beans = BEAN_IDS.map((id) => {
    const { name, place, icon, flavor, price, about } = BEANS[id];
    const owned = save.beans.includes(id);
    const on = save.bean === id;
    const cups = save.beanCups[id] ?? 0;
    const goal = CUP_GOALS.find((g) => cups < g.cups);
    const buttons = owned ? [bookButton(on ? '今天用這款 ✓' : '換成這款', () => chooseBean(id), on)] : [bookButton(`買下 🪙${price}`, () => buyBean(id), save.coins < price)];
    return bookCard(icon, name, [place, `風味：${flavor}`, about, owned ? (goal ? `煮了 ${cups} 杯，滿 ${goal.cups} 杯送 🪙${goal.reward}` : `煮了 ${cups} 杯，全部獎勵都拿到了`) : '還沒買'], {
      className: on ? 'got' : '',
      ...(owned && goal && { meter: cups / goal.cups }),
      buttons,
    });
  });
  const fans = bookCard('☕', '咖啡控客人', ['有些點咖啡的客人會指定豆子', `剛好是今天的豆子：小費多 ${FAN_TIP * 100}%，還會給五顆星`, '沒有的話，可能留下「可惜」的評論'], { className: 'info' });
  return [...beans, fans];
}

function chooseBean(id: BeanId): void {
  if (pay(0, { bean: id })) playEffect('hello');
  showBook();
}

function buyBean(id: BeanId): void {
  if (pay(BEANS[id].price, { beans: [...save.beans, id], bean: id })) playEffect('sparkle');
  showBook();
}

// ---------- 社群帳號 ----------

let photos: Photo[] = COOP === 'host' ? [] : loadPhotos();
/** 今天（這一輪營業和打烊）已經發過文了 */
const posted = () => save.posts[0]?.day === save.day;

function socialCards(): HTMLElement[] {
  const head = bookCard('📱', `@${save.shop.brand?.name ?? DEFAULT_BRAND.name}`, [`追蹤 ${save.followers} 人`, followerText(save.followers), save.followers >= INFLUENCER_FOLLOWERS ? '🤳 網紅有時會來店裡' : `追蹤到 ${INFLUENCER_FOLLOWERS} 人，網紅就會來`], {
    className: 'info',
    meter: Math.min(1, save.followers / INFLUENCER_FOLLOWERS),
    buttons: [bookButton(posted() ? '今天發過文了' : '📸 拍照發文', () => takePhoto(), posted())],
  });
  const tips = bookCard('💡', '怎麼拍出好照片', ['舒適度高、家具成套、有寵物', '營業中拍，店裡熱鬧、櫥窗也有甜點', '節日布置、自己的店名和招牌也加分', '每天可以發一篇，擺法一樣會被嫌膩'], { className: 'info' });
  const posts = save.posts.map((post, i) => {
    const photo = photos.find((p) => p.day === post.day);
    const box = bookCard('🖼️', `第 ${post.day} 天`, [post.caption, `❤️ ${post.likes}　新追蹤 +${post.gained}`], { className: i === 0 ? 'got' : '' });
    if (photo) box.querySelector('i')!.replaceWith(Object.assign(document.createElement('img'), { src: photo.src, alt: '', className: 'shot' }));
    return box;
  });
  return [head, ...posts, tips];
}

/** 拍照時店裡的樣子 */
function photoParts(): PhotoParts {
  const items = layoutOf(state.shop).items;
  const open = state.phase === 'open';
  const last = save.posts[0];
  return {
    comfort: comfortStars(state.shop),
    sets: STYLE_IDS.filter((id) => (placedKinds(items).get(id) ?? 0) >= 3).length,
    pets: (state.shop.pets ?? []).length,
    guests: open ? state.customers.filter((c) => c.state !== 'leaving' && c.state !== 'queue').length : 0,
    showcase: open ? state.showcase.length : 0,
    festival: dayInfo(state.day).festival !== null || state.theme !== null,
    brand: !!save.shop.brand && isCustom(save.shop.brand),
    same: !!last && lastLayout === layoutKey(),
  };
}

/** 上一篇發文時的擺法，用來判斷有沒有換新 */
let lastLayout = localStorage.getItem('coffee-last-post') ?? '';
const layoutKey = () => JSON.stringify(layoutOf(state.shop).items.filter((i) => !i.away).map((i) => [i.kind, i.x, i.y]));

let shot: { src: string; parts: PhotoParts; back: Screen } | null = null;

function takePhoto(): void {
  if (posted()) return;
  const back: Screen = screen === 'playing' ? 'playing' : 'evening';
  if (screen === 'book') go('evening');
  playEffect('hello');
  shot = { src: view.snapshot(), parts: photoParts(), back };
  const { score, lines } = photoScore(shot.parts);
  $<HTMLImageElement>('photo-img').src = shot.src;
  $('photo-caption').textContent = captionOf(save.shop.brand?.name ?? DEFAULT_BRAND.name, save.day, back === 'playing');
  $('photo-score').textContent = `照片分數 ${score}`;
  $('photo-lines').replaceChildren(...lines.map((text) => Object.assign(document.createElement('li'), { textContent: text })));
  $('photo-post').hidden = false;
  $('photo-retake').textContent = '不要了';
  go('photo');
}

function postPhoto(): void {
  if (!shot || posted()) return;
  const { score } = photoScore(shot.parts);
  const likes = likesOf(score, save.followers, Math.random());
  const gained = gainedOf(score, likes);
  const caption = $('photo-caption').textContent ?? '';
  if (!pay(0, { followers: save.followers + gained, posts: [{ day: save.day, likes, gained, caption, score }, ...save.posts].slice(0, KEEP_POSTS) })) return;
  photos = [{ day: save.day, src: shot.src }, ...photos.filter((p) => p.day !== save.day)].slice(0, KEEP_PHOTOS);
  writePhotos(photos);
  lastLayout = layoutKey();
  localStorage.setItem('coffee-last-post', lastLayout);
  playEffect('sparkle');
  $('photo-score').textContent = `❤️ ${likes} 個讚！新追蹤 +${gained}（現在 ${save.followers} 人）`;
  $('photo-post').hidden = true;
  $('photo-retake').textContent = '好耶';
}

function closePhoto(): void {
  const back = shot?.back ?? 'evening';
  shot = null;
  go(back === 'playing' && state.phase === 'open' ? 'playing' : 'evening');
}

// ---------- 包場預約 ----------

function partyCards(): HTMLElement[] {
  const party = save.party;
  if (!party || party.offer.day !== save.day || party.declined) {
    const later = nextOf('party', save.day + 1);
    return [
      bookCard('🎉', '目前沒有預約', [party?.declined ? '這次的預約婉拒了' : '還沒有人來預約', `第 ${later} 天會有新的預約`], { className: 'info' }),
      ...cakeOrderCards(),
      bookCard('💡', '包場是什麼', ['有人想借店裡辦派對', '接下來，隔天把派對餐點放進店外右邊的箱子', '照要求擺出家具，報酬更多'], { className: 'info' }),
    ];
  }
  const { offer, booked } = party;
  const placed = decorPlaced(offer);
  const ready = placed >= offer.need;
  return [
    bookCard(offer.icon, partyName(offer).slice(offer.icon.length + 1), [`第 ${offer.day} 天包場`, `要準備：${linesText(offer.lines)}`, `報酬 🪙 ${offer.reward}`], {
      className: booked ? 'got' : 'ready',
      buttons: booked ? [bookButton('已經接下 ✓', () => {}, true)] : [bookButton('接下預約', () => answerParty(true)), bookButton('婉拒', () => answerParty(false))],
    }),
    bookCard('🛋️', '布置要求', [`擺出 ${offer.need} 種「${STYLES[offer.style].name}」家具`, `現在擺了 ${placed} 種`, ready ? `達標！報酬 ×${DECOR_BONUS}` : `沒達標只拿 ${DECOR_SHORT * 10} 成，去「布置店面」擺出來`], { className: ready ? 'got' : '', meter: placed / offer.need }),
    ...cakeOrderCards(),
    bookCard('🎈', '派對當天', ['餐點放進店外右邊的箱子', `客人比較有耐心，消費 +${Math.round((PARTY_SPENDING - 1) * 100)}%`, '沒送齊會拿到壞評論'], { className: 'info' }),
  ];
}

// ---------- 變裝日 ----------

/** 第一次辦、可是配件已經有了，改送金幣 */
const THEME_COINS = 300;

function themeCards(): HTMLElement[] {
  const now = themeOn(save.theme, save.day);
  const free = themeFree(save.theme, save.day);
  const festival = dayInfo(save.day).festival;
  return THEME_IDS.map((id) => {
    const { name, icon, text, hats, glasses, backs, gift } = theme(id);
    const held = save.themes.includes(id);
    const on = now === id;
    const box = bookCard(icon, name, [text, held ? '辦過了 ✓' : `第一次辦送「${accessory(gift).name}」`, ...(on && festival ? ['節日的吊飾會留著，大家照樣變裝'] : [])], {
      className: on ? 'got' : free ? 'ready' : 'info',
      buttons: [on ? bookButton('不辦了', () => chooseTheme(null)) : bookButton(!free ? `第 ${save.theme!.day + THEME_REST + 1} 天再辦` : now ? '改辦這個' : `第 ${save.day} 天辦`, () => chooseTheme(id), !free)],
    });
    // 戴的東西先給大家看看
    const pics = Object.assign(document.createElement('div'), { className: 'pics' });
    for (const part of [...hats.slice(0, 2), glasses[0]!, backs[0]!]) pics.append(Object.assign(document.createElement('img'), { src: view.accessoryPhoto(part), alt: accessory(part).name }));
    box.querySelector('h3')!.after(pics);
    return box;
  });
}

function chooseTheme(id: ThemeId | null): void {
  if (pay(0, { theme: id && { id, day: save.day } }) && id) {
    playEffect('sparkle');
  }
  showBook();
}

function answerParty(yes: boolean): void {
  if (!save.party) return;
  if (pay(0, { party: yes ? { ...save.party, booked: true } : { ...save.party, declined: true } }) && yes) playEffect('sparkle');
  showBook();
}

// ---------- 背景音樂 ----------

function musicCards(): HTMLElement[] {
  const tracks = TRACK_IDS.map((id) => {
    const { name, icon, about, price, live }: Track = TRACKS[id];
    const owned = save.tracks.includes(id);
    if (live && !owned) return bookCard('❔', '還沒聽過的曲子', ['每隔幾天會有樂手來門口現場演奏，聽完就送唱片'], { className: 'unknown' });
    const on = save.track === id;
    const buttons = owned ? [bookButton(on ? '播放中 ♪' : '播放這首', () => chooseTrack(id), on)] : [bookButton('試聽', () => setMusic(id)), bookButton(`買下 🪙${price}`, () => buyTrack(id), save.coins < price)];
    return bookCard(icon, name, [about, owned ? (on ? '店裡正在放' : '已經有了') : '還沒買'], { className: on ? 'got' : '', buttons });
  });
  const off = bookCard('🔇', '不放音樂', ['安安靜靜，沒有加成'], { className: save.track === null ? 'got' : '', buttons: [bookButton(save.track === null ? '已經關掉' : '關掉音樂', () => chooseTrack(null), save.track === null)] });
  const jukebox = layoutOf(save.shop).items.some((item) => !item.away && KINDS[item.kind].play === 'jukebox');
  const request = bookCard('📻', '客人點歌', [jukebox ? '店裡有點唱機，客人會點歌、多給小費' : '店裡擺一台點唱機，客人會點歌、多給小費', '點唱機在家具商店的玩具類'], { className: jukebox ? 'got' : 'info' });
  return [...tracks, off, request];
}

function chooseTrack(id: TrackId | null): void {
  if (pay(0, { track: id })) setMusic(id);
  showBook();
}

function buyTrack(id: TrackId): void {
  if (pay(TRACKS[id].price, { tracks: [...save.tracks, id], track: id })) {
    setMusic(id);
    playEffect('sparkle');
  }
  showBook();
}

/** 雇用：付錢，連他身上的衣服和配件也一起收進衣櫃 */
function hire(id: StaffId): void {
  const { price } = STAFF[id];
  const look: Look = STAFF[id].look;
  const wear = [look.body, look.hat, look.glasses, look.back].filter((part): part is OwnedId => !!part && ((OUTFIT_IDS as string[]).includes(part) || (ACCESSORY_IDS as string[]).includes(part)));
  const owned = [...new Set([...save.owned, ...wear])];
  if (pay(price, { owned, staff: { ...save.staff, hired: [...save.staff.hired, id] } })) playEffect('sparkle');
  showBook();
}

/** 排班：原本在這個位置的人換到他原本的位置（或去休息），各自穿回自己的衣服 */
function assign(id: StaffId, role: CrewRole): void {
  const roles = { ...save.staff.roles };
  const looks = { ...save.staff.looks };
  for (const r of CREW_ROLES) looks[roles[r]] = save.looks[r];
  const from = CREW_ROLES.find((r) => roles[r] === id);
  if (from) roles[from] = roles[role];
  roles[role] = id;
  const worn = { ...save.looks };
  for (const r of CREW_ROLES) worn[r] = looks[roles[r]] ?? STAFF[roles[r]].look;
  if (pay(0, { staff: { ...save.staff, roles, looks }, looks: worn })) {
    view.wear(worn);
    view.greet(role);
    playEffect('hello');
  }
  showBook();
}

/** 扭蛋：轉蛋機，再來是四個系列和已經轉到的小模型 */
function capsuleCards(): HTMLElement[] {
  const { got } = save.capsules;
  const today = spinToday();
  const full = got.length === MINI_IDS.length;
  const photo = (card: HTMLElement, src: string): HTMLElement => {
    card.querySelector('i')!.replaceWith(Object.assign(document.createElement('img'), { src, alt: '', className: 'mini' }));
    return card;
  };
  const machine = photo(
    bookCard('🥚', '轉蛋機', [full ? `全部收齊了！之後每次轉出 🪙${FULL_COINS}` : `收集了 ${got.length} / ${MINI_IDS.length} 個`, '展示架在家具商店免費領，轉到的會自己擺上去'], {
      className: today ? 'ready' : 'got',
      buttons: [bookButton(today ? '免費轉一次' : save.day > 1 ? '明天再來轉' : '打烊後再來', spinCapsule, !today)],
    }),
    view.capsulePhoto(),
  );
  const cards = [machine];
  for (const id of SERIES_IDS) {
    const { name, icon, about, reward } = SERIES[id];
    const all = minisOf(id);
    const have = got.filter((mini) => MINIS[mini].series === id);
    cards.push(bookCard(icon, name, [about, have.length === all.length ? '✅ 收齊了' : `還有 ${all.length - have.length} 個沒轉到，收齊送 🪙${reward}`], { className: have.length === all.length ? 'got' : 'info', meter: have.length / all.length }));
    for (const mini of have) cards.push(photo(bookCard('', MINIS[mini].name, [`${icon} ${name}`], { className: 'mini' }), view.miniPhoto(mini)));
  }
  return cards;
}

/** 轉一次：先存好，再播搖一搖、掉下來、打開的動畫 */
function spinCapsule(): void {
  if (!spinToday()) return;
  const { got } = save.capsules;
  const id = spin(save.capsules);
  const next = id ? [...got, id] : got;
  const series = id && MINIS[id].series;
  const done = series && seriesDone(series, next);
  const prize = id ? (done ? SERIES[series].reward : 0) : FULL_COINS;
  if (!pay(-prize, { capsules: { day: save.day, got: next } })) return;
  $<HTMLImageElement>('capsule-machine').src = view.capsulePhoto();
  $<HTMLImageElement>('capsule-img').src = id ? view.miniPhoto(id) : view.capsulePhoto();
  $('capsule-name').textContent = id ? `${SERIES[MINIS[id].series].icon} ${MINIS[id].name}` : `🪙 ${FULL_COINS}`;
  $('capsule-text').textContent = id ? (done ? `「${SERIES[series].name}」收齊了！送你 🪙${prize}` : `${SERIES[MINIS[id].series].name}${got.length === 0 ? '，去家具商店領展示架吧' : ''}`) : '小模型全都收齊了，這次是一袋金幣';
  const box = $('capsule');
  box.hidden = false;
  box.className = '';
  void box.offsetWidth; // 讓動畫從頭開始
  box.className = `play s-${id ? MINIS[id].series : 'coins'}`;
  playEffect('crank');
  const token = ++capsuleRun;
  setTimeout(() => token === capsuleRun && openCapsule(), 2300);
}
let capsuleRun = 0;
/** 打開扭蛋；點一下畫面可以直接跳到這裡 */
function openCapsule(): void {
  capsuleRun++;
  if ($('capsule').classList.contains('open')) return;
  $('capsule').classList.add('open');
  playEffect('sparkle');
}
$('capsule').addEventListener('click', openCapsule);
$('capsule-close').addEventListener('click', (event) => {
  event.stopPropagation();
  if (!$('capsule').classList.contains('open')) return openCapsule();
  $('capsule').hidden = true;
  view.setMinis(save.capsules.got);
  showBook();
});

function petCards(): HTMLElement[] {
  const pets = save.shop.pets ?? [];
  if (pets.length + save.petHome.length === 0) return [bookCard('🐾', '還沒有寵物', ['到「家具商店」的寵物分頁帶一隻回家', '開心的寵物會招來更多客人'], { className: 'info' })];
  const resting = save.petHome.map((id) => {
    const { mood, love } = careOf(save.petCare, id);
    return bookCard(PETS[id].icon, PETS[id].name, ['😴 在家休息', `心情：${moodText(mood)}`, heartText(petHeartsOf(love)), '到「家具商店」的寵物分頁可以換班'], { meter: mood / 100 });
  });
  return [...pets.map((id) => {
    const { mood, love } = careOf(save.petCare, id);
    const hearts = petHeartsOf(love);
    const next = PET_HEARTS[hearts];
    return bookCard(PETS[id].icon, PETS[id].name, [`心情：${moodText(mood)}`, heartText(hearts), next ? `親密度 ${love} / ${next}` : '親密度滿了！', mood >= HAPPY_MOOD ? '開心的時候會招來客人' : '點店裡的牠，摸摸、餵零食或丟球'], {
      className: mood >= HAPPY_MOOD ? 'got' : '',
      meter: mood / 100,
    });
  }), ...resting];
}

function showBook(): void {
  const ready = bookReady();
  const info = {
    tonight: '今晚可以做的事都在這裡，黃色的先做，藍色的有空再做',
    tasks: bookReady() - (partyWaiting() ? 1 : 0) - (canRise(save) ? 1 : 0) > 0 ? '有獎勵可以領！' : '每週三個任務，完成就能領金幣',
    rank: rankOf(save.shop) < RANKS.length ? `升上 ${rankOf(save.shop) + 1} 星：${RANKS[rankOf(save.shop)]!.change}（不限時間）` : '六顆星都到手了，這是整條街最亮的店！',
    capsule: spinToday() ? '今天可以免費轉一次！' : '每天打烊後免費轉一次，不會轉到重複的',
    diary: '每天打烊自動寫一頁，重要的日子會貼照片；點一頁就能翻開',
    party: partyWaiting() ? '有人想包場，接不接？' : '偶爾有人想借店裡辦派對',
    reviews: '客人離開時會留評論，口碑好客人就多',
    friends: '熟客開心離開會變熟；熟客之間也有自己的故事',
    theme: '選好主題，下一天客人和店員都會照著打扮，店裡也會掛上吊飾',
    social: '拍店裡的照片發文，追蹤的人越多客人越多',
    beans: '挑今天用哪款咖啡豆，每款風味和加成都不同',
    dex: `餐點賣滿 ${TIER_GOALS.join('、')} 份會升級，換更豪華的擺盤；整套家具收齊也有加成`,
    staff: save.shop.level > 0 ? '指派每位店員先做什麼；上班會累積經驗，也可以花錢上課' : '擴建之後店員才會來上班',
    music: '不同的音樂吸引不同的客人',
    pets: '每天心情會掉一點，記得陪牠們玩',
  };
  $('book-info').textContent = info[booking];
  const group = BOOK_GROUPS.find(({ tabs }) => tabs.includes(booking))!;
  lastTab.set(group.name, booking);
  const flagged = (tab: BookTab): boolean => (tab === 'tasks' && ready - (partyWaiting() ? 1 : 0) - (canRise(save) ? 1 : 0) > 0) || (tab === 'rank' && canRise(save)) || (tab === 'party' && partyWaiting()) || (tab === 'capsule' && spinToday());
  const pageButton = (name: string, flag: boolean, on: boolean, to: () => BookTab) => {
    const button = Object.assign(document.createElement('button'), { textContent: name + (flag ? ' ❗' : ''), className: on ? 'on' : '' });
    button.addEventListener('click', () => {
      if (on) return;
      booking = to();
      showBook();
      $('book-cards').scrollLeft = 0;
    });
    return button;
  };
  $('book-tabs').replaceChildren(
    ...BOOK_GROUPS.map(({ name, tabs }) => pageButton(name, tabs.some(flagged), tabs === group.tabs, () => lastTab.get(name) ?? tabs[0]!)),
  );
  $('book-pages').hidden = group.tabs.length < 2;
  $('book-pages').replaceChildren(...group.tabs.map((tab) => pageButton(BOOK_TABS[tab], flagged(tab), tab === booking, () => tab)));
  const cards = $('book-cards');
  const { scrollLeft } = cards;
  cards.replaceChildren(...{ tonight: tonightCards, tasks: taskCards, rank: rankCards, capsule: capsuleCards, diary: diaryCards, party: partyCards, theme: themeCards, reviews: reviewCards, friends: friendCards, social: socialCards, beans: beanCards, dex: dexCards, staff: staffCards, music: musicCards, pets: petCards }[booking]());
  go('book');
  cards.scrollLeft = scrollLeft;
  showBookButton();
}

// ---------- 寵物互動 ----------

/** 今天已經做過的互動：每隻寵物每種一天一次 */
const treated = new Set<string>();

function openPetMenu(index: number, id: PetId): void {
  picking = 'pet';
  const picker = $('picker');
  picker.classList.remove('many', 'kitchen');
  // 打烊後還能幫牠換裝
  const dress = document.createElement('button');
  dress.append(Object.assign(document.createElement('span'), { className: 'icon', textContent: '🎀' }), '換裝', Object.assign(document.createElement('small'), { textContent: `${wearCount(save.shop.petWear?.[id])}/3 件` }));
  dress.addEventListener('click', () => {
    closePicker();
    category = 'wear';
    wearing = id;
    showStore();
    $('store-cards').scrollLeft = 0;
  });
  const closed = state.phase === 'closed';
  picker.style.gridTemplateColumns = `repeat(${TREAT_IDS.length + (closed ? 1 : 0)}, auto)`;
  picker.replaceChildren(
    ...TREAT_IDS.map((treat) => {
      const { icon, name, price } = TREATS[treat];
      const key = `${save.day}-${id}-${treat}`;
      const used = treated.has(key);
      const button = document.createElement('button');
      button.append(Object.assign(document.createElement('span'), { className: 'icon', textContent: icon }), name, Object.assign(document.createElement('small'), { textContent: used ? '明天再來' : price > 0 ? `🪙 ${price}` : '免費' }));
      if (used || save.coins < price) button.className = 'short';
      button.addEventListener('click', () => {
        closePicker();
        if (used) return tell(`今天已經${name}過了`);
        treatPet(index, id, treat, key);
      });
      return button;
    }),
    ...(closed ? [dress] : []),
  );
  picker.hidden = false;
  placePicker();
}

function treatPet(index: number, id: PetId, treat: PetTreat, key: string): void {
  const { price, mood, love } = TREATS[treat];
  if (save.coins < price) return tell('金幣不夠');
  const care = careOf(save.petCare, id);
  const before = petHeartsOf(care.love);
  const after = { mood: Math.min(100, care.mood + mood), love: care.love + love };
  if (!pay(price, { petCare: { ...save.petCare, [id]: after } })) return;
  treated.add(key);
  view.treatPet(index, treat, me());
  coop?.send({ t: 'treat', index, treat, who: ME });
  playEffect(treat === 'ball' ? 'boing' : PETS[id].voice);
  if (petHeartsOf(after.love) > before) {
    playEffect('sparkle');
    tell(`${PETS[id].name}跟你更親了！${heartText(petHeartsOf(after.love))}`);
  }
}

// ---------- 拉花和擺盤 ----------

const art = new ArtGame($('art'), (item, grade) => {
  if (screen !== 'playing') return;
  if (COOP === 'guest') coop?.send({ t: 'flair', item, grade });
  else showEvents(flair(state, ME, item, grade));
});

// ---------- 布置店面 ----------

/** 還沒存的擺法 */
let draft: Item[] = [];
let selected: number | null = null;
/** 拖曳中：手指和家具中心的距離、拖曳前的位置 */
let drag: { pointer: number; dx: number; dy: number; from: Item } | null = null;

function startArrange(): void {
  leaveNewPlan();
  state = closedShop();
  draft = layoutOf(save.shop).items.map((item) => ({ ...item }));
  selected = null;
  drag = null;
  go('arrange');
  view.startArranging(true, save.shop);
  showArrange('按住家具拖曳，會對齊格子；紅色是走道，要留空');
}

// ---------- 買之前先試擺 ----------

/** 還沒付錢、先擺出來看看的店 */
interface Trial {
  shop: Shop;
  /** 一開始的擺法；沒動過就照店面原本的 */
  start: string;
  price: number;
  /** 開始試的時候真的店長什麼樣子；朋友中途動了店面就要重看一次 */
  before: string;
  /** 決定要買時，付錢並存檔 */
  take: (shop: Shop) => boolean;
  /** 回到原本的商店畫面 */
  back: (message?: string) => void;
  /** 買好之後的話 */
  done: () => string | undefined;
}
let trial: Trial | null = null;
/** 正在布置的是哪一間：真的店，或試擺中的 */
const plot = (): Shop => trial?.shop ?? save.shop;

function startTrial(next: Omit<Trial, 'before' | 'start'>, message: string, grid: boolean): void {
  leaveNewPlan();
  state = closedShop();
  draft = layoutOf(next.shop).items.map((item) => ({ ...item }));
  trial = { ...next, before: JSON.stringify(save.shop), start: JSON.stringify(draft) };
  selected = null;
  drag = null;
  go('arrange');
  view.startArranging(true, next.shop, grid);
  showArrange(message);
}

/** 家具：先擺進店裡看看，喜歡才付錢 */
function tryItemOut(kind: SaleKind, price: number, back: (message?: string) => void): void {
  const { scrollLeft } = $(screen === 'trader' ? 'trader-cards' : 'store-cards');
  const cards = $(screen === 'trader' ? 'trader-cards' : 'store-cards');
  const { name } = KINDS[kind];
  startTrial(
    {
      shop: { ...save.shop, items: stored(kind) },
      price,
      take: (shop) => pay(price, { shop }),
      back: (message) => {
        bought = null;
        back(message);
        cards.scrollLeft = scrollLeft;
      },
      done: () => (draft.at(-1)!.away ? `「${name}」放進倉庫了，擺出來才會加舒適度` : `「${name}」買好也擺好了！`),
    },
    '',
    true,
  );
  // 座位擺滿了：舒適度最低的那組先讓位
  const seats = draft.slice(0, -1).filter((i) => KINDS[i.kind].seat && !i.away);
  const swap = KINDS[kind].seat && seats.length >= seatLimit(baseOf(plot())) ? seats.reduce((a, b) => (KINDS[b.kind].comfort < KINDS[a.kind].comfort ? b : a)) : null;
  if (swap) swap.away = true;
  bringOut(draft.length - 1);
  if (selected === null) return;
  showArrange(swap ? `試擺「${name}」，還沒有花錢；座位滿了，先收起一組「${KINDS[swap.kind].name}」` : `試擺「${name}」：拖到喜歡的地方看看，還沒有花錢`);
}

/** 換裝潢、搬家、擴建、露台：先走進去看看 */
function tryRoom(next: Pick<Save, 'shop'> & Partial<Save>, price: number, name: string, extra: Partial<Save> = {}): void {
  const { scrollLeft } = $('manage-cards');
  startTrial(
    {
      shop: next.shop,
      price,
      take: (shop) => pay(price, { ...next, ...extra, shop }),
      back: () => {
        showManage();
        $('manage-cards').scrollLeft = scrollLeft;
      },
      done: () => undefined,
    },
    `先看看「${name}」，還沒有花錢；家具也能搬搬看`,
    false,
  );
}

function endTrial(buying: boolean): void {
  const { shop, start, before, take, back, done } = trial!;
  if (buying && JSON.stringify(save.shop) !== before) {
    void notice('朋友剛剛動了店面，看一下再決定吧', '🤝');
    buying = false;
  } else if (buying && !take(JSON.stringify(draft) === start ? shop : { ...shop, items: draft })) return;
  const message = buying ? done() : undefined;
  trial = null;
  state = closedShop();
  view.startArranging(false, save.shop);
  view.showItems(layoutOf(save.shop).items, null, true);
  if (buying) playEffect('sparkle');
  back(message);
}

/** 試擺時下面的按鈕換成「買下來」和「先不買」 */
function arrangeButtons(): void {
  const lack = trial ? trial.price - save.coins : 0;
  $('arrange-auto').hidden = $('arrange-reset').hidden = trial !== null;
  $('arrange-cancel').textContent = trial ? '先不買' : '取消';
  const done = $<HTMLButtonElement>('arrange-done');
  done.disabled = lack > 0;
  done.textContent = !trial ? '完成' : lack > 0 ? `還差 🪙 ${lack}` : trial.price > 0 ? `買下來 🪙 ${trial.price}` : '🎁 免費領取';
}

function showArrange(message?: string): void {
  arrangeButtons();
  const item = selected === null ? null : draft[selected]!;
  const trouble = item && !item.away ? problem(baseOf(plot()), draft) : null;
  view.showItems(draft, selected, trouble === null);
  if (message !== undefined) $('arrange-info').textContent = message;
  $('arrange-info').classList.toggle('bad', drag !== null && trouble !== null);
  if (drag) $('arrange-info').textContent = trouble ?? '放開就會擺在這裡';
  $('arrange-flip').hidden = !item;
  $('arrange-flip').textContent = item && KINDS[item.kind].mount ? '翻轉' : '轉向';
  $('arrange-store').hidden = !item;
  const plan: FloorPlan = { ...baseOf(plot()), items: draft, tables: draft.filter((i) => KINDS[i.kind].seat && !i.away) };
  const kinds = nookKinds(plan);
  $('arrange-comfort').textContent = `${comfortText(comfortOf(draft) + petComfort(save.shop))}｜座位特色 ${kinds.length} / ${NOOK_IDS.length}`;
  if (drag) return;
  // 點了一張桌子：說說它有什麼特色，還沒有的話教一招
  if (message === undefined && item && !item.away && KINDS[item.kind].seat && trouble === null) {
    const mine = nooksOf(plan)[plan.tables.indexOf(item)] ?? [];
    const tip = NOOKS[NOOK_IDS.find((id) => !kinds.includes(id)) ?? 'green'];
    $('arrange-info').textContent = mine.length > 0 ? `這個位子：${mine.map((id) => NOOKS[id].icon + NOOKS[id].name).join('、')}` : `想要${tip.icon}${tip.name}？${tip.how}`;
  }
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
  selected !== null && isShelfBlocked(baseOf(plot()), draft, selected) ? '⚠️ 客人走不到這座貨架，商品會賣不掉；旁邊留一點空位' : text;

/** 改一件家具；不能這樣放就還原。 */
function tryItem(index: number, change: Partial<Item>, done: string): void {
  const before = draft[index]!;
  draft[index] = { ...before, ...change };
  const trouble = problem(baseOf(plot()), draft);
  if (trouble) draft[index] = before;
  showArrange(trouble ?? placedText(done));
}

/** 轉 90 度；轉過去會卡到旁邊的話，先在附近找得下的位置 */
function turnItem(index: number): void {
  const base = baseOf(plot());
  const before = draft[index]!;
  const next = turned(base, before);
  const near = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5].flatMap((r) => (r === 0 ? [[0, 0]] : [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, r], [r, -r], [-r, -r]])) as [number, number][];
  const spot = near.map(([dx, dy]) => (dx || dy ? snapped(base, { ...next, x: next.x + dx, y: next.y + dy }) : next)).find((to) => problem(base, draft.map((i, n) => (n === index ? to : i))) === null);
  if (!spot) return showArrange('這裡太擠，轉不過去；先拖到寬一點的地方再轉');
  draft[index] = spot;
  showArrange(placedText(KINDS[before.kind].mount ? '翻轉好了' : '轉好了，再按一次會繼續轉'));
}

function bringOut(index: number): void {
  const base = baseOf(plot());
  const isSeat = KINDS[draft[index]!.kind].seat;
  if (isSeat && draft.filter((i) => KINDS[i.kind].seat && !i.away).length >= seatLimit(base)) {
    return showArrange(`這個店面最多擺 ${seatLimit(base)} 組座位，先點一組舊的「收起來」`);
  }
  const spot = bestSpot(base, draft, index);
  if (!spot) return showArrange('店裡沒有空位了，先挪開一些家具');
  draft[index] = spot;
  selected = index;
  showArrange(placedText('擺出來了，可以拖到喜歡的地方'));
}

/** 自動擺：座位照場景的布局，擺飾各自找最好的位置；倉庫裡的也會拿出來用 */
function autoPlace(): void {
  const base = baseOf(save.shop);
  selected = null;
  draft = autoArrange(base, draft);
  const { seats, things, stored } = tally(draft);
  showArrange(`照「${PLANS[base.style].name}」擺好了：${seats} 組座位、${things} 件擺飾${stored ? `，${stored} 件放不下的在倉庫` : ''}`);
}

/** 舊存檔第一次打開：問要不要看看新的布局。只問一次，看了不喜歡可以取消。 */
async function offerNewPlan(): Promise<void> {
  if (!save.newPlan || COOP === 'guest' || screen !== 'evening') return;
  const { name } = PLANS[decorOf(save.shop)];
  const look = await ask(`現在每個場景都有自己的布局了！要看看家具照「${name}」擺好的樣子嗎？`, { icon: '🪑', yes: '看看', note: '喜歡就按「完成」；按「取消」會維持原本的擺法' });
  leaveNewPlan();
  if (!look || screen !== 'evening') return;
  startArrange();
  autoPlace();
}

function leaveNewPlan(): void {
  if (!save.newPlan || COOP === 'guest') return;
  const { newPlan: _, ...rest } = save;
  save = rest;
  writeSave(save);
}

function endArrange(keep: boolean): void {
  if (trial) return endTrial(keep);
  if (keep) {
    if (COOP === 'guest') pay(0, { shop: { ...save.shop, items: draft } });
    else {
      const before = save;
      save = { ...save, shop: { ...save.shop, items: draft } };
      if (!writeSave(save)) {
        save = before;
        void notice('這支手機不能存檔（可能是無痕模式），這次的擺法沒有存下來', '⚠️');
      }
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
  if (selected === null) return showArrange('按住家具拖曳，會對齊格子；紅色是走道，要留空');
  const at = view.floorAt(event.clientX, event.clientY);
  const from = draft[selected]!;
  drag = { pointer: event.pointerId, dx: from.x - at.x, dy: from.y - at.y, from };
  $('shop').setPointerCapture(event.pointerId);
  showArrange();
}

function dragMove(event: PointerEvent): void {
  if (drag?.pointer !== event.pointerId || selected === null) return;
  const at = view.floorAt(event.clientX, event.clientY);
  const { outer, depth } = baseOf(plot());
  const snap = (value: number, max: number) => Math.round(Math.max(0, Math.min(max, value)) * 10) / 10;
  const mount = KINDS[drag.from.kind].mount;
  // 牆面裝飾只能沿著左牆移動，吧台小物只能沿著吧台移動；其他的對齊地板的格子。
  const moved = { ...drag.from, x: mount === 'wall' ? 0 : snap(at.x + drag.dx, outer), y: mount === 'counter' ? COUNTER_BACK : snap(at.y + drag.dy, depth) };
  draft[selected] = mount ? moved : snapped({ outer, depth }, moved);
  showArrange();
}

function dragEnd(event: PointerEvent): void {
  if (drag?.pointer !== event.pointerId || selected === null) return;
  const { from } = drag;
  // 系統中斷觸控（例如來電）就當作沒拖。
  const trouble = event.type === 'pointercancel' ? '已取消這次移動' : problem(baseOf(plot()), draft);
  if (trouble) draft[selected] = from;
  drag = null;
  showArrange(trouble ? `${trouble}，已放回原位` : KINDS[from.kind].seat ? undefined : placedText('擺好了；可以轉向，或繼續搬別的'));
}

// ---------- 操作 ----------

function doAction(action: Action): void {
  act(state, ME, action);
  if (COOP === 'guest') coop?.send({ t: 'act', action });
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
  $('picker').style.bottom = `${innerHeight - $('fold').getBoundingClientRect().top + 8}px`;
}

function openPicker(station: StationId): void {
  if (picking === station) return closePicker();
  picking = station;
  const missing = missingItems(state);
  const picker = $('picker');
  picker.classList.remove('kitchen');
  const list = itemsFor(station, state.day, state.learned);
  const count = list.length;
  // 種類多的時候排成兩、三排，每排一樣多。
  picker.style.gridTemplateColumns = `repeat(${count > 12 ? Math.ceil(count / 3) : count > 5 ? Math.ceil(count / 2) : count}, auto)`;
  picker.classList.toggle('many', count > 5);
  picker.replaceChildren(
    ...list.map((id) => {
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

let lastRequest = -Infinity;

/** 店裡發生的事：畫面上的反應，加上互動家具的聲音。 */
/** 收到錢：金幣從那裡飛進錢包。amount 是真的馬上加進錢包的錢，其他的打烊才算 */
function collect(e: GameEvent): void {
  if (e.kind === 'paid') flyCoins(view.toScreen(e, 1.3), e.amount + e.tip);
  else if (e.kind === 'sold') flyCoins(view.toScreen(e, 1), e.amount);
}

function showEvents(events: GameEvent[]): void {
  view.addEvents(events);
  if (COOP === 'host' && coop?.connected) outbox.push(...events);
  // 打烊後備好的料馬上存起來。
  const batches = events.filter((e) => e.kind === 'prepped').length;
  if (state.phase === 'closed' && batches > 0 && COOP !== 'guest') {
    const index = weekOf(save.day - 1);
    const week = save.week.index === index ? save.week : newWeek(index);
    save = { ...save, record: { ...save.record, prepped: save.record.prepped + batches }, week: { ...week, tally: { ...week.tally, prepped: week.tally.prepped + batches } } };
    keepPantry();
    writeSave(save);
  }
  for (const e of events) {
    if (screen === 'playing') collect(e);
    if (e.kind === 'rush' || (e.kind === 'incident' && e.phase === 'start')) alertFor(e.text);
    if (e.kind === 'incident' && e.phase === 'start') playEffect('boing');
    // 有人叫外送：左上角的鈴鐺亮紅點，店外聽到機車來
    if (e.kind === 'courier') playEffect('hello');
    if ((e.kind === 'incident' && e.phase === 'fixed') || (e.kind === 'wish' && e.done)) playEffect('sparkle');
    if (e.kind === 'wish' && !e.done) playEffect('hello');
    if (e.kind === 'prepped') playEffect('sparkle');
    if (e.kind === 'made' && e.player === ME && screen === 'playing' && picking === null) art.start(e.item);
    if (e.kind === 'flair' && e.perfect) playEffect('sparkle');
    if (e.kind === 'paid') playCue('coin');
    if (e.kind === 'relay') playEffect('hello');
    if (e.kind === 'burnt' || e.kind === 'oops') playCue('oops');
    if (e.kind === 'party' || e.kind === 'cake') playEffect('sparkle');
    if (e.kind === 'story' && COOP !== 'guest' && state.finale) finaleWaiting = state.finale.story;
    // 點歌：點唱機放一首，太常點就只響一聲。
    if (e.kind === 'request') {
      if (performance.now() - lastRequest > 25000) {
        lastRequest = performance.now();
        playSong('jukebox');
      } else playEffect('hello');
    }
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

// ---------- 拖曳和縮放畫面 ----------

/** 手指移動超過幾個像素就算拖曳，不算點擊 */
const TAP_SLOP = 10;
/** 畫面上的每根手指 */
const fingers = new Map<number, { x: number; y: number }>();
/** 這次按下去還算不算點擊 */
let tap: { id: number; x: number; y: number; moved: boolean } | null = null;
let pinch = 0;

const looking = () => screen === 'playing' || screen === 'evening';
const spread = () => {
  const [a, b] = [...fingers.values()];
  return a && b ? { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : null;
};

function showRecenter(): void {
  $('recenter').hidden = !looking() || view.locked || !view.cameraMoved;
}

// ---------- 鎖定視角 ----------

/** 每支手機、單人和雙人的店各記各的 */
const VIEW_KEY = `coffee-view-${COOP ? 'coop' : 'solo'}`;

function showLock(): void {
  const { locked } = view;
  const button = $('lock-view');
  button.querySelector('i')!.textContent = locked ? '🔒' : '🔓';
  button.querySelector('b')!.textContent = locked ? '已鎖定' : '鎖定視角';
  button.ariaLabel = locked ? '解除鎖定，讓畫面可以移動' : '鎖定現在的視角';
  button.classList.toggle('on', locked);
  showRecenter();
}

/** 上次鎖住的視角，重新打開網頁也一樣 */
function recallView(): void {
  try {
    const spot = JSON.parse(localStorage.getItem(VIEW_KEY) ?? 'null') as (ViewSpot & { near?: boolean }) | null;
    // 廚房縮小以前鎖的視角，跟著店面往後移
    if (spot && [spot.x, spot.y, spot.z, spot.distance].every(Number.isFinite)) view.lock({ x: spot.x, y: spot.y, z: spot.z - (spot.near ? 0 : CLOSER), distance: spot.distance });
  } catch {
    // 記錄壞掉就當作沒鎖
  }
  showLock();
}

/** 鎖著的時候想拖畫面：晃一下按鈕，提醒可以解鎖 */
function nudgeLock(): void {
  const button = $('lock-view');
  if (button.getAnimations().length > 0) return;
  button.animate([0, -5, 5, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 380);
}

$('lock-view').addEventListener('click', () => {
  if (view.locked) {
    view.unlock();
    localStorage.removeItem(VIEW_KEY);
  } else localStorage.setItem(VIEW_KEY, JSON.stringify({ ...view.lock(), near: true }));
  showLock();
});

$('shop').addEventListener('pointerdown', (event) => {
  openMenu(false);
  if (screen === 'arrange') return dragStart(event);
  if (!looking()) return;
  fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  $('shop').setPointerCapture(event.pointerId);
  if (fingers.size === 1) tap = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  else {
    // 第二根手指放下：改成縮放，不算點擊
    if (tap) tap.moved = true;
    pinch = spread()?.d ?? 0;
  }
});
$('shop').addEventListener('pointermove', (event) => {
  const last = fingers.get(event.pointerId);
  if (!last || !looking()) return;
  const before = spread();
  fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (view.locked) {
    // 鎖著不會拖到畫面，手指滑一點點還是算點擊
    if (fingers.size < 2 && (tap?.id !== event.pointerId || Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < TAP_SLOP * 2)) return;
    if (tap) tap.moved = true;
    return nudgeLock();
  }
  if (fingers.size >= 2) {
    const now = spread()!;
    if (before) view.panBy(before.x, before.y, now.x, now.y);
    if (pinch > 0) view.zoomBy(now.d / pinch, now.x, now.y);
    pinch = now.d;
  } else if (tap?.id === event.pointerId) {
    if (!tap.moved && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < TAP_SLOP) return;
    if (!tap.moved) {
      tap.moved = true;
      closePicker();
      view.panBy(tap.x, tap.y, event.clientX, event.clientY);
    } else view.panBy(last.x, last.y, event.clientX, event.clientY);
  }
  showRecenter();
});
for (const type of ['pointerup', 'pointercancel'] as const) {
  $('shop').addEventListener(type, (event) => {
    if (!fingers.delete(event.pointerId)) return;
    if (fingers.size < 2) pinch = 0;
    const done = tap?.id === event.pointerId ? tap : null;
    if (done) tap = null;
    if (done && !done.moved && type === 'pointerup' && looking()) tapShop(event);
  });
}
$('shop').addEventListener(
  'wheel',
  (event) => {
    if (!looking()) return;
    event.preventDefault();
    view.zoomBy(Math.exp(-event.deltaY * 0.0015), event.clientX, event.clientY);
    showRecenter();
  },
  { passive: false },
);
$('recenter').addEventListener('click', () => {
  view.resetCamera();
  showRecenter();
});

// ---------- 打烊後坐下來看店 ----------

const THOUGHT_SECONDS = 6.5;
/** 這支手機坐下來過了沒 */
let sat = localStorage.getItem('coffee-sat') === '1';
let thoughts: string[] = [];
let thoughtAt = 0;
let thinking = 0;
/** 坐著的時候正在轉頭的那根手指 */
let glance: { id: number; x: number; y: number; moved: boolean } | null = null;

/** 坐到椅子上，端一份賣得最好的飲料，慢慢看自己的店 */
function sitDown(seat: number): void {
  const layout = layoutOf(state.shop);
  const drinks = itemsFor('drink', state.day);
  const treat = [...drinks].sort((a, b) => (save.dishes[b] ?? 0) - (save.dishes[a] ?? 0))[0] ?? 'americano';
  glance = null;
  sat = true;
  localStorage.setItem('coffee-sat', '1');
  go('sit');
  view.sitDown(seat, ME, treat);
  thoughts = seatThoughts({
    layout,
    table: layout.tables[seat]!,
    weather: dayInfo(state.day).weather,
    pets: (state.shop.pets ?? []).map((id) => PETS[id].name),
    treat,
    review: save.reviews.find((r) => r.stars >= 5)?.text ?? null,
  });
  thoughtAt = 0;
  thinking = 0;
  $('sit-text').textContent = thoughts[0]!;
  $('sit-text').classList.remove('off');
  playEffect('hello');
}

// ---------- 做夢 ----------

/** 正在睡著或醒來，畫面蓋著 */
let dozing = false;

/** 畫面慢慢變暗，換好場景再亮起來 */
function doze(text: string, change: () => void): void {
  const cover = $('doze');
  dozing = true;
  cover.querySelector('p')!.textContent = text;
  cover.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => cover.classList.add('on')));
  setTimeout(() => {
    change();
    dozing = false;
  }, 1700);
  setTimeout(() => cover.classList.remove('on'), 2300);
  setTimeout(() => (cover.hidden = true), 3200);
}

/** 坐著打個盹，到夢裡開一小段店 */
function startDream(): void {
  if (COOP === 'guest' || dozing || !canDream(save.dream, save.day)) return;
  if (COOP === 'host' && coop?.connected && !friendReady) {
    thinking = 0;
    $('sit-text').textContent = '等朋友按「準備好了」，再一起去夢裡';
    $('sit-text').classList.remove('off');
    return;
  }
  doze('💤 眼皮好重……瞇一下下就好', () => {
    friendReady = false;
    keepPantry();
    const id = nextDream(save.dream, save.day);
    save = { ...save, dream: { ...save.dream, day: save.day } };
    writeSave(save);
    // 夢裡什麼食材都有，用掉也不會少
    const pantry = Object.fromEntries([...RAW_IDS, ...PREP_IDS].map((stuff) => [stuff, DREAM_STOCK])) as Pantry;
    const { crew, music, tiers } = dayExtras();
    state = createDay(Math.max(1, save.day - 1), crypto.getRandomValues(new Uint32Array(1))[0]!, save.shop, playerIds(), [], pantry, { crew: crew!, music: music!, tiers: tiers!, learned: save.learned, dream: id });
    go('playing');
  });
}

/** 夢醒了：賺到的帶回來，第一次做的夢還會留下一件紀念品 */
function wakeUp(id: DreamId): void {
  const { name, icon, wake, gift } = dream(id);
  const { sales, tips, served } = state.stats;
  const first = !save.dream.seen.includes(id);
  const page = save.diary[0];
  save = {
    ...save,
    coins: save.coins + sales + tips,
    dream: { ...save.dream, seen: first ? [...save.dream.seen, id] : save.dream.seen },
    ...(first && page?.day === save.day - 1 && { diary: addLine(save.diary, `晚上在店裡睡著了，夢到${name}。${wake}`, shopNow(save)) }),
  };
  writeSave(save);
  doze('🌅 ……嗯？原來是夢啊', () => {
    writeReceipt({
      shop: brandNow().name,
      title: '💤 夢醒了',
      lines: [
        ['money', '夢裡的餐點', `🪙 ${sales}`],
        ['money', '夢裡的小費', `🪙 ${tips}`],
        ['total', '從夢裡帶回來', `🪙 ${sales + tips}`],
        ['stat', '夢裡招待了', `${served} 位`],
        ['stat', '昨晚夢到', `${icon} ${name}`],
        ...(first ? ([['news', '枕頭邊多了一樣東西', `🎁 ${gift}`]] as Line[]) : []),
      ],
      notes: [wake, first ? '🎁 到「家具商店」的「故事和夢的紀念品」免費領回家' : ''].filter(Boolean),
      stamp: '好夢',
    });
    go('result');
  });
}

/** 字幕一句一句慢慢換 */
function seatTalk(dt: number): void {
  thinking += dt;
  if (thinking > THOUGHT_SECONDS - 0.5) $('sit-text').classList.add('off');
  if (thinking < THOUGHT_SECONDS) return;
  thinking = 0;
  thoughtAt = (thoughtAt + 1) % thoughts.length;
  $('sit-text').textContent = thoughts[thoughtAt]!;
  $('sit-text').classList.remove('off');
}

$('shop').addEventListener('pointerdown', (event) => {
  if (screen !== 'sit' || glance) return;
  glance = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  $('shop').setPointerCapture(event.pointerId);
});
$('shop').addEventListener('pointermove', (event) => {
  if (screen !== 'sit' || glance?.id !== event.pointerId) return;
  if (!glance.moved && Math.hypot(event.clientX - glance.x, event.clientY - glance.y) < TAP_SLOP) return;
  view.lookAround(event.clientX - glance.x, event.clientY - glance.y);
  Object.assign(glance, { x: event.clientX, y: event.clientY, moved: true });
});
for (const type of ['pointerup', 'pointercancel'] as const) {
  $('shop').addEventListener(type, (event) => {
    if (glance?.id !== event.pointerId) return;
    const still = !glance.moved && type === 'pointerup' && screen === 'sit';
    glance = null;
    if (!still) return;
    const pet = view.strokeAt(event.clientX, event.clientY);
    if (pet) playEffect(PETS[pet].voice);
  });
}
$('sit-up').addEventListener('click', showEvening);
$('sit-nap').addEventListener('click', startDream);
$('sit-photo').addEventListener('click', () => {
  if (posted()) void notice('今天已經發過文了，明天再拍吧！', '📷');
  else takePhoto();
});

/** 點了店裡的某個地方 */
function tapShop(event: PointerEvent): void {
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
    const pet = view.callPet(hit.pet, me());
    if (pet) {
      playEffect(PETS[pet].voice);
      openPetMenu(hit.pet, pet);
    }
  } else if (hit?.kind === 'sit') {
    sitDown(hit.seat);
  } else if (hit?.kind === 'trader') {
    const words = view.greetTrader();
    playEffect('hello');
    if (screen === 'evening' && stallOpen()) {
      bought = null;
      showTrader();
    } else tell(`🐫 旅行商人：「${words}。打烊後再來逛逛吧！」`);
  } else if (hit?.kind === 'staff') {
    view.greet(hit.staff);
    playEffect('hello');
  } else if (hit) doAction(hit);
}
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
  if (!ready) return location.reload();
  if (COOP) return void coop!.open();
  // 第一次開店先看教學
  const enter = () => (save.day > 1 ? showEvening() : startDay());
  if (help.isNew) help.open(enter);
  else enter();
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
  if (screen === 'wardrobe' || screen === 'cake') turning = event.clientX;
});
addEventListener('pointermove', (event) => {
  if ((screen !== 'wardrobe' && screen !== 'cake') || turning === null) return;
  if (screen === 'cake') view.turnCake(event.clientX - turning);
  else view.turnModel(event.clientX - turning);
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
  if (selected !== null) turnItem(selected);
});
$('arrange-store').addEventListener('click', () => {
  if (selected === null) return;
  const index = selected;
  selected = null;
  tryItem(index, { away: true }, '收起來了，想用時再擺出來');
});
$('arrange-reset').addEventListener('click', () => {
  selected = null;
  draft = resetItems(baseOf(save.shop), draft);
  showArrange('已改回預設擺法，買來的家具先收進倉庫；按「完成」才會存');
});
$('arrange-auto').addEventListener('click', autoPlace);
$('open-manage').addEventListener('click', showManage);
$('open-store').addEventListener('click', () => {
  bought = null;
  showStore();
});
$('close-store').addEventListener('click', showEvening);
$('store-style').addEventListener('change', () => {
  style = $<HTMLSelectElement>('store-style').value as typeof style;
  storeTop();
});
$('open-goods').addEventListener('click', showGoods);
$('open-garden').addEventListener('click', () => {
  planting = choosing = null;
  showGarden();
});
$('close-garden').addEventListener('click', showEvening);
$('open-pantry').addEventListener('click', showPantry);
$('trophy').addEventListener('click', showTrophies);
$('close-trophies').addEventListener('click', showEvening);
$('close-pantry').addEventListener('click', showEvening);
$('close-goods').addEventListener('click', showEvening);
$('store-pet').addEventListener('change', () => {
  wearing = $<HTMLSelectElement>('store-pet').value as PetId;
  showStore();
  $('store-cards').scrollLeft = 0;
});
$('store-place').addEventListener('click', placeBought);
$('close-manage').addEventListener('click', showEvening);
$('next-day').addEventListener('click', () => {
  if (COOP === 'guest') return toggleReady();
  const waiting = () => COOP === 'host' && coop?.connected && !friendReady;
  if (waiting()) return tell('等朋友按「準備好了」');
  void checkStock().then(() => {
    if (screen !== 'evening') return;
    // 店長還在看要不要補貨的時候，朋友可能又想再等一下
    if (waiting()) return tell('等朋友按「準備好了」');
    startDay();
  });
});
$('to-evening').addEventListener('click', () => (COOP === 'guest' ? guestEvening() : showEvening()));
$('to-diary').addEventListener('click', () => diaryBook.open(state.day));
$('book-pill').addEventListener('click', () => {
  booking = 'tonight';
  showBook();
  $('book-cards').scrollLeft = 0;
});
$('close-book').addEventListener('click', showEvening);
$('pause').addEventListener('click', () => go('paused'));
$('resume').addEventListener('click', () => go('playing'));
$('relink').addEventListener('click', () => void coop?.open());
$('coop-host').addEventListener('click', () => {
  sessionStorage.setItem('coop', 'host');
  location.reload();
});
$('coop-join').addEventListener('click', () => {
  sessionStorage.setItem('coop', 'guest');
  location.reload();
});
$('leave-coop').addEventListener('click', () => {
  sessionStorage.removeItem('coop');
  location.reload();
});
$('title-help').addEventListener('click', () => help.open());
$('pace-pill').addEventListener('click', () => void pickPace());
$('help-pill').addEventListener('click', () => {
  showEmotes(false);
  help.open();
});
$('photo-pill').addEventListener('click', () => {
  if (posted()) {
    void notice('今天已經發過文了，明天再拍吧！', '📷');
    return;
  }
  takePhoto();
});
$('contest-later').addEventListener('click', showEvening);
$('contest-claim').addEventListener('click', showEvening);
$('open-backup').addEventListener('click', () => void showBackup());
$('backup-close').addEventListener('click', () => go('title'));
$('backup-copy').addEventListener('click', copyBackup);
$('backup-save').addEventListener('click', downloadBackup);
$('backup-load').addEventListener('click', () => void loadBackup($<HTMLTextAreaElement>('backup-input').value));
$('backup-file').addEventListener('change', () => {
  const file = $<HTMLInputElement>('backup-file').files?.[0];
  if (file) void file.text().then(loadBackup);
  $<HTMLInputElement>('backup-file').value = '';
});
$('photo-post').addEventListener('click', postPhoto);
$('photo-retake').addEventListener('click', closePhoto);
$('quit').addEventListener('click', () => {
  state = newDay();
  go('title');
});
$('reset').addEventListener('click', async () => {
  if (!(await ask('要從第 1 天重新開店嗎？', { icon: '⚠️', yes: '重新開店', note: '目前的金幣和進度會清掉，回不來' }))) return;
  save = newSave();
  writeSave(save);
  photos = [];
  writePhotos(photos);
  diaryPhotos = writeDiaryPhotos([]);
  state = newDay();
  showTitle();
});

// ---------- 每週比賽 ----------

/** 剛打烊的這一天有比賽、還沒參加 */
function contestOpen(): boolean {
  const day = save.day - 1;
  return isContestDay(day) && save.contest !== day;
}

const contestArt = new ArtGame($('contest-art'), (item, grade) => setTimeout(() => judgeContest(item, grade), 900));

function showContest(): void {
  if (!contestOpen()) return;
  const day = save.day - 1;
  const entries = entriesOf(day, save.learned);
  const theme = themeOf(day, entries);
  const { name, icon } = CONTESTS[contestKind(day)];
  $('contest-title').textContent = `${icon} 第 ${day / CONTEST_EVERY} 週・${name}`;
  $('contest-info').textContent = `本週主題：${FLAVOURS[theme].icon} ${FLAVOURS[theme].name}（對得上的餐點，主廚評審多給分）。挑一道參賽，再做拉花或擺盤給評審看`;
  $('contest-entries').replaceChildren(
    ...entries.map((item) => {
      const button = document.createElement('button');
      const sold = save.dishes[item] ?? 0;
      button.append(
        Object.assign(document.createElement('b'), { textContent: MENU[item].icon }),
        Object.assign(document.createElement('span'), { textContent: MENU[item].name }),
        ...(hasFlavour(theme, item) ? [Object.assign(document.createElement('i'), { textContent: `${FLAVOURS[theme].icon} 符合主題` })] : []),
        Object.assign(document.createElement('small'), { textContent: `賣過 ${sold} 份` }),
      );
      button.addEventListener('click', () => playContest(item));
      return button;
    }),
  );
  $('contest-entries').hidden = false;
  $('contest-play').hidden = true;
  $('contest-result').hidden = true;
  $('contest-later').hidden = false;
  go('contest');
}

function playContest(item: ItemId): void {
  $('contest-info').textContent = `參賽作品：${MENU[item].icon} ${MENU[item].name}`;
  $('contest-entries').hidden = true;
  $('contest-play').hidden = false;
  $('contest-later').hidden = true;
  contestArt.start(item, true);
}

/** 評審打分，獎金和獎盃馬上存起來（中途關掉也不會不見） */
function judgeContest(item: ItemId, grade: Grade): void {
  if (screen !== 'contest' || !contestOpen()) return;
  const day = save.day - 1;
  const count = save.ratings.reduce((n, r) => n + r.count, 0);
  const { judges, total, place } = judge({
    item,
    day,
    theme: themeOf(day, entriesOf(day)),
    bean: save.bean,
    grade,
    cup: (save.shop.brand?.cup ?? 'plain') !== 'plain',
    practice: save.dishes[item] ?? 0,
    stars: count > 0 ? fameOfRatings(save.ratings) : 0,
    luck: Math.random(),
  });
  const award: Award = { day, kind: contestKind(day), place, item };
  const prize = AWARD_PLACES[place].prize;
  pay(-prize, { awards: [award, ...save.awards], contest: day });
  $('contest-judges').replaceChildren(
    ...judges.map((j) => {
      const li = document.createElement('li');
      li.append(
        Object.assign(document.createElement('strong'), { textContent: `${j.icon} ${j.name}` }),
        Object.assign(document.createElement('em'), { textContent: `${j.score}` }),
        j.lines.join('、'),
        Object.assign(document.createElement('q'), { textContent: j.comment }),
      );
      return li;
    }),
  );
  const { icon, name } = AWARD_PLACES[place];
  $('contest-place').textContent = `${icon} ${name}！總分 ${total} / 30　獎金 🪙${prize}`;
  $('contest-info').textContent = place === 'ribbon' ? '這次沒拿到名次，練習多賣幾份、把拉花擺盤做到完美，下次再來！' : `獎盃會擺在店裡後面牆上的架子，路過的人更願意進來`;
  $('contest-play').hidden = true;
  $('contest-result').hidden = false;
  playEffect('sparkle');
}

// ---------- 存檔備份 ----------

async function showBackup(): Promise<void> {
  $<HTMLTextAreaElement>('backup-code').value = '準備中…';
  $<HTMLTextAreaElement>('backup-input').value = '';
  $('backup-note').textContent = '';
  go('backup');
  $<HTMLTextAreaElement>('backup-code').value = await encodeSave(save);
}

function copyBackup(): void {
  const box = $<HTMLTextAreaElement>('backup-code');
  box.select();
  const done = () => ($('backup-note').textContent = '已經複製了，貼到記事本或傳給自己收好');
  if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(done, () => document.execCommand('copy') && done());
  else if (document.execCommand('copy')) done();
}

function downloadBackup(): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([$<HTMLTextAreaElement>('backup-code').value], { type: 'text/plain' }));
  link.download = `咖啡店存檔-第${save.day}天.txt`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  $('backup-note').textContent = '檔案下載好了';
}

async function loadBackup(code: string): Promise<void> {
  if (!code.trim()) return;
  const loaded = await decodeSave(code);
  if (!loaded) {
    $('backup-note').textContent = '看不懂這個存檔碼，請確認有完整複製';
    return;
  }
  if (!(await ask(`要讀取這份存檔嗎？\n第 ${loaded.day} 天、🪙 ${loaded.coins}`, { icon: '💾', yes: '讀取', note: `這支手機現在的進度（第 ${save.day} 天）會被蓋掉` }))) return;
  if (!writeSave(loaded)) {
    $('backup-note').textContent = '這支手機不能存檔（可能是無痕模式）';
    return;
  }
  save = loaded;
  // 照片是原本那間店的，備份裡沒有照片
  diaryPhotos = writeDiaryPhotos([]);
  state = newDay();
  $('backup-note').textContent = '';
  go('title');
  void notice(`讀取好了！從第 ${save.day} 天繼續`, '💾');
}

// 切到背景或鎖螢幕就暫停，回來再自己按繼續。
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'playing' && COOP !== 'guest') go('paused');
});

// ---------- 上方資訊和提示 ----------

function setText(id: string, text: string): void {
  const element = $(id);
  if (element.textContent !== text) element.textContent = text;
}

function updateHud(dt: number): void {
  if ($('hud').hidden) emptyPurse();
  const open = state.phase === 'open';
  const today = dayInfo(state.day);
  setText('day', state.dream ? `${dream(state.dream).icon} ${dream(state.dream).name}` : `第 ${state.day} 天 ${today.festival ? FESTIVALS[today.festival].icon : ''}${WEATHERS[today.weather].icon}${SEASONS[today.season].icon}${state.theme && state.phase === 'open' ? theme(state.theme).icon : ''}`);
  setText('coins', `🪙 ${rolling(open ? save.coins + state.stats.sales + state.stats.tips + state.stats.goods : save.coins, dt)}`);
  const left = Math.ceil(state.timeLeft);
  const last = open && left <= LAST_ENTRY_SECONDS;
  const progress = 1 - state.timeLeft / DAY_SECONDS;
  setText('clock-text', state.dream ? (last ? '快醒了……' : '💤 還在夢裡') : !open ? '已打烊' : `${last ? '快打烊 ' : clockIcon(progress)} ${clockText(progress)}`);
  $('clock').classList.toggle('last', last);
  $('dark').hidden = !(open && screen === 'playing' && isBlackout(state));
  $('clock-fill').style.transform = `scaleX(${state.timeLeft / (state.dream ? DREAM_SECONDS : DAY_SECONDS)})`;

  if (performance.now() > notesAt && !$('hud').hidden && looking()) {
    notesAt = performance.now() + 500;
    showNotes(screen === 'evening' ? eveningNotes() : dayNotes());
    soldOut = screen === 'evening' ? servings(state.pantry) < ENOUGH : open && !last && !state.dream && dishesLeft(state) === 0;
  }
  const alerting = open && screen === 'playing' && performance.now() < alertUntil;
  const fixing = open && needsFix(state) ? `${INCIDENTS[state.incident!.id].icon} 點「${INCIDENTS[state.incident!.id].marker}」去處理` : '';
  const hint = screen === 'evening' ? eveningText() : screen !== 'playing' ? '' : alerting && !soldOut ? alertText : fixing || (soldOut ? '食材用完了，今天不會再有客人上門' : '') || (state.dream ? dreamText() : state.day === 1 ? hintText() : state.day <= SHIP_LESSONS ? shipText() : '');
  $('hint').hidden = !hint;
  setText('hint', hint);
}

/** 食材用完了（打烊後是快用完了）；半秒看一次 */
let soldOut = false;
/** 午餐、放學、突發事件開始時，上面的提示先顯示幾秒 */
let alertText = '';
let alertUntil = 0;
function alertFor(text: string): void {
  if (!text) return;
  alertText = text;
  alertUntil = performance.now() + 4000;
}

/** 第一天打烊後的提示：教怎麼備料。其他的事都收在左上角的鈴鐺裡 */
function eveningText(): string {
  if (me().tasks.length > 0) return '';
  if (save.day > 2) return soldOut ? '食材快用完了，點左上角 🔔 的「打理」就能補貨' : '';
  if (rawsOn(save.day).some((id) => have(state.pantry, id) === 0)) return '有原料用完了，到「食材進貨」補貨';
  return '打烊後可以點後面廚房的機器慢慢備料，明天就不用急';
}

/** 下次什麼時候重新整理左上角的通知 */
let notesAt = 0;
/** 「🐫 旅行商人…」→ 圖示和字分開 */
const split = (text: string): Pick<Note, 'icon' | 'title'> => {
  const [, icon, title] = /^([^\p{L}\p{N}「]+)\s*(.*)$/u.exec(text) ?? [];
  return icon && title ? { icon: icon.trim(), title } : { icon: '🔔', title: text };
};

/** 打烊後的通知：可以馬上做的在前面，小提醒在後面 */
function eveningNotes(): Note[] {
  const { day, cake } = save;
  const plan = routinePlan();
  const contest = contestOpen() ? CONTESTS[contestKind(day - 1)] : null;
  const notes: Note[] = [];
  if (plan) notes.push({ id: `routine@${day}`, icon: '🧹', title: '一鍵打理', line: '進貨、收成、補貨架，一次做完', go: { label: '打理', run: () => void doRoutine() } });
  if (cake) notes.push({ id: `cake@${day}${cake.design ? '-done' : ''}`, icon: '🎂', title: cake.design ? '蛋糕做好了' : '有人訂做蛋糕', line: cake.design ? `明天${cake.order.host}會來拿` : `${cake.order.host}在等蛋糕`, quiet: !!cake.design, go: { label: cake.design ? '再改改' : '做蛋糕', run: openBench } });
  if (stallOpen()) notes.push({ id: `trader@${day}`, icon: '🐫', title: '旅行商人還在店外', line: '今晚過後就走了', go: { label: '去逛逛', run: visitTrader } });
  if (contest) notes.push({ id: `contest@${day}`, icon: contest.icon, title: contest.name, line: '今晚就能參加，挑一道拿手的', go: { label: '去參加', run: showContest } });
  return [...notes, ...eveningHints().map((text, i): Note => ({ id: `hint@${day}-${i}`, ...split(text), quiet: day > 4 }))];
}

function eveningHints(): string[] {
  const show = showTomorrow();
  const hints = [
    ...(isTraderDay(save.day) ? ['🐫 聽說明天旅行商人會來'] : []),
    ...(show ? [`${PERFORMERS[show].icon} 明天有現場演奏：${fullName(show)}的${PERFORMERS[show].instrument}`] : []),
    // 第一次坐下來之前，提醒一下可以坐
    ...(save.day > 4 && !sat ? ['🪑 點一張椅子，可以坐下來看看自己的店'] : []),
    ...(save.day > 2 && spinToday() ? ['🥚 今天還可以免費轉一次扭蛋，在手帳裡'] : []),
    ...(COOP !== 'guest' && canDream(save.dream, save.day) && (save.theme || save.day % 2) ? ['💤 今晚好睏……找張椅子坐下來，可以打個盹'] : []),
    ...(COOP !== 'guest' && save.day > 5 && !save.pace && save.day % 4 === 2 ? ['⏱️ 想慢慢來或想熱鬧一點？右上角 ☰ 可以換步調'] : []),
    ...(save.day > 4 && !save.theme ? ['🎭 手帳的「變裝日」可以選主題，讓大家一起打扮'] : []),
  ];
  // 第一個晚上的提示直接寫在畫面上，不用再放一次
  if (save.day > 2 && save.day <= 4) hints.push('🫙 打烊後可以點後面廚房的機器慢慢備料，明天就不用急');
  return hints;
}

/** 夢裡的旁白每則隔幾秒 */
const DREAM_LINE_SECONDS = 6;
const dreamText = (): string => (state.dream && state.phase === 'open' ? (dream(state.dream).news[Math.floor((DREAM_SECONDS - state.timeLeft) / DREAM_LINE_SECONDS)] ?? '') : '');
/** 前幾天手上拿著外送的餐點時，提醒拿去哪裡；之後看機車上面的單子就知道 */
const SHIP_LESSONS = 8;

/** 營業中的通知：外送單在最前面，再來是今天的天氣、節日、活動和新菜單 */
function dayNotes(): Note[] {
  if (state.dream || state.phase !== 'open') return [];
  const { order, day } = state;
  const now: Note[] = order ? [{ id: `order@${day}-${order.at}`, icon: '🛵', title: `${order.from}叫了外送：${MENU[order.item].icon}${MENU[order.item].name}×${order.count}`, line: order.eta > 0 ? '外送員在路上' : `外送員在店外右邊等，已經給了 ${order.done} 份` }] : [];
  return [...now, ...dayNews().map((text, i): Note => ({ id: `news@${day}-${i}`, ...split(text) }))];
}

function dayNews(): string[] {
  const fresh = newItems(state.day).map((id) => `${MENU[id].icon} ${MENU[id].name}`);
  const { party, showcase } = state;
  const orders = ordersOf(state.day);
  return [
    dayInfo(state.day).news,
    ...(isTraderDay(state.day) ? ['🐫 旅行商人牽著羊駝來了！打烊後可以去逛攤子'] : []),
    ...(state.theme ? [`${theme(state.theme).icon} 今天是${theme(state.theme).name}！${theme(state.theme).text}`] : []),
    ...(state.show ? [`${PERFORMERS[state.show].icon} 今天有現場演奏！${fullName(state.show)}帶著${PERFORMERS[state.show].instrument}來了，${PERFORMERS[state.show].about}`] : []),
    ...(party ? [`🎉 ${party.name}包場！把 ${linesText(party.lines)} 放進店外右邊的箱子`] : []),
    ...(orders.length > 0 ? [`🛵 今天有 ${orders.length} 張外送單：${orders.map((o) => `${MENU[o.item].icon}${MENU[o.item].name}×${o.count}`).join('、')}。外送員會停在店外右邊等`] : []),
    ...(state.cake ? [`${state.cake.order.icon} ${state.cake.order.host}今天會來拿蛋糕，就擺在甜點櫃上`] : []),
    ...(showcase.length > 0 ? [`🍰 門口櫥窗擺了 ${showcase.map((id) => MENU[id].icon).join('')}，路過的人會被吸引進來`] : []),
    ...(state.finale ? [`${STORIES[state.finale.story].finale.icon} 今天是大日子：${STORIES[state.finale.story].finale.notice}，兩人來了要好好招待`] : []),
    ...(state.shop.terrace && niceOutside(state.day) ? ['⛱️ 今天適合坐外面，有些客人會想坐露台'] : []),
    `${BEANS[state.bean].icon} 今天的咖啡豆：${BEANS[state.bean].name}（${BEANS[state.bean].flavor}）`,
    ...(isContestDay(state.day) ? [`🏅 今晚打烊後有${CONTESTS[contestKind(state.day)].name}，主題是「${FLAVOURS[themeOf(state.day, entriesOf(state.day))].name}」`] : []),
    ...(fresh.length > 0 ? [`🎉 今天開始賣 ${fresh.join('、')}`] : []),
  ];
}

/** 手上的餐點沒有客人要、但外送單要，就提醒拿去給外送員 */
function shipText(): string {
  const { order } = state;
  const shipping = order?.eta === 0 ? [order.item] : [];
  const boxed = [...shipping, ...partyNeeds(state.party)];
  if (boxed.length === 0 || state.phase !== 'open') return '';
  const wanted = state.customers.filter((c) => c.state === 'waiting').flatMap((c) => c.order.filter((line) => !line.served).map((line) => line.item));
  const item = me().hands.find((id) => boxed.includes(id) && !wanted.includes(id));
  if (!item) return '';
  return shipping.includes(item) ? `🛵 點店外的外送機車，把 ${MENU[item].name} 交給外送員` : `🎉 點店外右邊的箱子，把 ${MENU[item].name} 放進去`;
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
  const { hands, tasks } = me();
  if (tasks.length > 0) return '';
  const smoking = (Object.keys(state.machines) as MachineId[]).find((id) => state.machines[id] && isSmoking(id, state.machines[id]!));
  if (smoking) return `${MACHINES[smoking].name}冒煙了！快點它把東西拿出來`;
  const waiting = state.customers.filter((c) => c.state === 'waiting');
  const wanted = waiting.flatMap((c) => c.order.filter((line) => !line.served).map((line) => line.item));
  if (hands.some((item) => wanted.includes(item))) return '點要這份餐點的客人，送過去';
  const ship = shipText();
  if (ship) return ship;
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

/** 正在播的那一首；換首、休息或離開畫面就停 */
let liveSong = '';
function updateLive(): void {
  const id = screen === 'playing' && state.phase === 'open' && !help.isOpen && !portrait.matches ? state.show : null;
  const now = id && showNow(id, DAY_SECONDS - state.timeLeft);
  const song = now?.playing ? `${state.day}-${id}-${now.round}` : '';
  if (song === liveSong) return;
  if (song) {
    if (!playLive(id!, now!.at)) return;
  } else {
    stopLive();
    // 演奏完，大家鼓掌
    if (now) playEffect('clap');
  }
  liveSong = song;
}

/** 上一格的樣子；和這一格比，就知道剛剛發生了什麼聲音 */
const heard = { chore: '', step: -1, hands: 0, busy: new Set<string>(), cooking: 0, guests: 0, door: 0 };

/** 手上在做的事、機器做好、拿起放下餐點、客人推門的聲音。聲音關著就完全不算 */
function kitchenSounds(): void {
  if (!isSoundOn() || (screen !== 'playing' && screen !== 'evening') || pacing || help.isOpen) return;
  const now = view.choreOfPlayer(ME);
  const step = now ? Math.floor(now.t / workEvery(now.id)) : -1;
  if (now && (now.id !== heard.chore || step !== heard.step)) playWork(now.id, step);
  Object.assign(heard, { chore: now?.id ?? '', step });

  // 機器：這一格剛好做完的
  const busy = new Set(MACHINE_IDS.filter((id) => (state.machines[id]?.left ?? 0) > 0) as string[]);
  if (MACHINE_IDS.some((id) => heard.busy.has(id) && !busy.has(id) && state.machines[id])) playCue('ding');
  heard.busy = busy;
  const cooking = Object.values(state.stations).flat().filter((slot) => slot && slot.left > 0).length;
  const ready = Object.values(state.stations).flat().filter((slot) => slot && slot.left <= 0).length;
  if (cooking < heard.cooking && ready > 0) playCue('ready');
  heard.cooking = cooking;

  const hands = me().hands.length;
  if (hands !== heard.hands) playCue(hands > heard.hands ? 'pick' : 'serve');
  heard.hands = hands;

  const guests = state.nextId;
  if (screen === 'playing' && guests > heard.guests && performance.now() - heard.door > 2500) {
    heard.door = performance.now();
    playCue('door');
  }
  heard.guests = guests;
}

/** 朋友在手帳裡升了星，這邊也一起慶祝 */
let shownRank: number | null = null;
/** 上次在店裡看到的店面：擴建、換裝潢、搬家、蓋露台回到店裡時，辦一場亮相 */
let shownShop: Shop | null = null;
function watchShop(): void {
  if (screen === 'title') shownShop = null;
  if (screen !== 'evening' || trial || (COOP === 'guest' && !coop?.connected)) return;
  const [before, { shop }] = [shownShop, state];
  shownShop = shop;
  if (!before || before === shop) return;
  const decorated = decorOf(before) !== decorOf(shop) || before.place !== shop.place;
  const kind = decorated ? 'curtain' : shop.level > before.level ? 'ribbon' : shop.terrace && !before.terrace ? 'cloth' : null;
  if (!kind) return;
  playEffect('clap');
  view.unveil(kind, state, kind === 'curtain' ? `✨ ${before.place !== shop.place ? PLACES[shop.place].name : DECOR_INFO[decorOf(shop)].name}，亮相！` : kind === 'ribbon' ? `🎀 ${LEVELS[shop.level]!.name}，剪綵開張！` : '⛱️ 露台蓋好了！');
}

function watchRank(): void {
  const here = screen === 'evening' && !trial;
  const now = rankOf(state.shop);
  if (here && COOP && shownRank !== null && now > shownRank) {
    view.celebrateRank(state);
    playEffect('clap');
    tell(`店升上 ${now} 星「${RANKS[now - 1]!.name}」了！`);
  }
  if (here) shownRank = now;
  else if (screen !== 'book') shownRank = null;
}

function frame(now: number): void {
  // 剛開始的那一格，瀏覽器給的時間可能比 last 還早。
  const dt = Math.min(Math.max(0, now - last) / 1000, 0.1);
  last = now;
  if (COOP === 'guest') {
    // 店員：規則由店長算，這裡只先往前算一點，畫面才不會等網路；收到店長的狀況就換掉。
    if ((screen === 'playing' || screen === 'evening' || screen === 'sit') && !portrait.matches && coop?.connected) for (pending += dt; pending >= STEP; pending -= STEP) step(state, STEP);
  } else if (screen === 'playing' && !portrait.matches && !help.isOpen && !pacing) {
    pending += dt;
    if (state.order && view.courierHere) state.order.eta = 0;
    while (pending >= STEP && state.phase === 'open') {
      pending -= STEP;
      showEvents(step(state, STEP));
    }
    if (state.phase === 'open') {
      if (finaleWaiting && !art.active) playFinale(finaleWaiting);
      else shootDay();
    }
    if (state.phase === 'closed' && !dozing) {
      pending = 0;
      if (state.dream) wakeUp(state.dream);
      else finishDay();
    }
  } else if ((screen === 'evening' || screen === 'sit') && !portrait.matches) {
    // 打烊後玩家可以在店裡走走、玩家具。
    for (pending += dt; pending >= STEP; pending -= STEP) showEvents(step(state, STEP));
  }
  if (COOP === 'host' && coop?.connected && now - snapAt >= SNAP_MS) sendSnap(now);
  art.update(screen === 'playing' && !portrait.matches ? dt : 0);
  contestArt.update(screen === 'contest' ? dt : 0);
  updateHud(dt);
  watchRank();
  watchShop();
  kitchenSounds();
  // 前兩天，玩家閒著時指出該點的機器。
  view.guide(screen === 'playing' && state.day <= 2 && me().tasks.length === 0 ? guideMachine() : null);
  if (screen === 'sit') seatTalk(dt);
  stageplay.update(portrait.matches ? 0 : dt);
  // 試擺中的店只有自己看得到，不寫進 state，才不會送到朋友那邊
  view.draw(trial ? { ...state, shop: trial.shop } : state, dt, screen !== 'paused' && screen !== 'photo' && !(screen === 'scene' && portrait.matches));
  // 按鈕要不要讓位，和螢幕大小、桌子位置有關；有變才重算。
  const bar = screen === 'playing' ? 'dock' : screen === 'evening' ? 'evening' : '';
  const size = bar && `${bar} ${folded()} ${innerWidth}x${innerHeight}`;
  if (bar && (dockFor !== size || dockShop !== state.shop)) {
    dockShop = state.shop;
    view.clearOf($(folded() ? 'fold' : bar).getBoundingClientRect());
  }
  dockFor = size;
  updateLive();
  requestAnimationFrame(frame);
}

/** 人物下載完才能開店；失敗時按鈕變成重試。 */
async function prepare(): Promise<void> {
  const play = $<HTMLButtonElement>('play');
  play.disabled = true;
  play.textContent = '準備中…';
  let failed = false;
  try {
    await loadAvatars(avatarsOf([...Object.values(save.looks), myLook]), (ratio) => {
      if (!failed) play.textContent = `準備中 ${Math.round(ratio * 100)}%`;
    });
    ready = true;
    showTitle();
    // 雙人模式：一進來就打開連線畫面
    if (COOP) void coop!.open();
  } catch {
    failed = true;
    $('title-info').textContent = '人物下載失敗，請確認網路後再試一次';
    play.textContent = '重試';
  }
  play.disabled = false;
}

recallView();
go('title');
void prepare();
requestAnimationFrame(frame);

// 只有 `vite build --mode test` 會留下，正式版會整段移除。
if (import.meta.env.MODE === 'test') Object.assign(window, { game: { showEvents, replay, stageplay, diaryBook, finishDay, step: (n: number) => { for (let i = 0; i < n && state.phase === 'open'; i++) showEvents(step(state, STEP)); }, coop, screen: () => screen, me: () => ME, doAction, view, state: () => state, act: (a: Action) => act(state, ME, a), kitchen: { NEEDS, lacking, recipesOn, recipeOf, machines: MACHINES }, missing: missingItems, layout: () => layoutOf(state.shop), draft: () => draft, save: () => save, art, contestArt } });
