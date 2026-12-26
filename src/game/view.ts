// 3D 店面：鏡頭、燈光、人物和餐點。只讀 state，不改遊戲內容。
import * as THREE from 'three';
import { fillLight } from './scene/finish.ts';
import { Grounding } from './scene/grounding.ts';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { COUNTER_HEIGHT, COUNTER_Y, DOOR, PARTY_BOX, QUEUE, WALL, MACHINE_DEPTH, atMachine, boxOf, chair, facingOf, keepClear, spotOn, type Item, type Layout, type Point } from './layout.ts';
import { MACHINE_IDS, RAW_IDS, machineAt, machinesOn, recipeOf, type MachineId, type PrepId } from './kitchen.ts';
import type { PairId } from './pairs.ts';
import { MACHINE_SCALE, STEAMY, type Motion } from './scene/machines.ts';
import { machineModel } from './scene/gear.ts';
import type { GearId } from './gear.ts';
import type { WareId } from './ware.ts';
import { performer, showNow, type PerformerId } from './shows.ts';
import { STAGE_TOP, bandStage } from './scene/performers.ts';
import { GREETINGS, isTraderDay } from './merchant.ts';
import { traderCart } from './scene/merchant.ts';
import { Pet, preparePet } from './scene/pets.ts';
import { CASES, type MiniId } from './capsules.ts';
import { setMinis } from './scene/minis.ts';
import { EYE_HEIGHT, KINDS, SHOP_SCALE, isBase, type ItemKind, type PlayKind } from './furniture.ts';
import { shelved, type GoodsId } from './goods.ts';
import { MENU, menuOf as todaysMenu, type ItemId, type StationId } from './menu.ts';
import { drawRich } from './icons.ts';
import { isReachable } from './nav.ts';
import type { PetId, PetTreat } from './pets.ts';
import type { PetOutfit } from './petwear.ts';
import { dayInfo, dayRandom, type Weather } from './calendar.ts';
import { GUEST_IDS, REGULARS, SPECIALS } from './guests.ts';
import { WeatherView } from './scene/weather.ts';
import { Crew, type StaffId } from './scene/crew.ts';
import { cueOf, duetPart, isFacing, JANKEN, type Duet } from './scene/duets.ts';
import { browseFrame } from './scene/chores.ts';
import { Handoffs } from './scene/handoffs.ts';
import { Shades } from './scene/shades.ts';
import { Wisps } from './scene/wisps.ts';
import { heldMesh, type Grip } from './scene/toolbelt.ts';
import { Belongings, kitOf, type Kit } from './scene/belongings.ts';
import { Arrivals } from './scene/arrivals.ts';
import { Courier } from './scene/courier.ts';
import { Deliveries } from './scene/deliveries.ts';
import { Beach } from './scene/beach.ts';
import { Street, type Cast } from './scene/street.ts';
import { Wildlife } from './scene/wildlife.ts';
import { Door, type Walker } from './scene/doors.ts';
import { litter, warmLitter } from './scene/leftovers.ts';
import { Workings } from './scene/workings.ts';
import { DARK, ease } from './scene/dusk.ts';
import { gaitsOf, type GaitId } from './gaits.ts';
import { chewing, howTo, isLifted, mealOf } from './scene/meal.ts';
import { ORDER_SECONDS, READ_SECONDS, menuFrame, type MenuAct } from './scene/menus.ts';
import { mishap, pickMishap, type MishapId, type Moment } from './scene/mishaps.ts';
import { postureArms, postureOf, postureSlide, strokeFrame } from './scene/postures.ts';
import { giveWay, track, type Body, type Hurdle } from './scene/courtesy.ts';
import { savourChews, savourMood, savourWords } from './scene/savour.ts';
import { FoodSpot, dirtyDishes, eatenSample, setCupStyle, setFoodTiers, useWare } from './scene/food.ts';
import { ShelfGoods } from './scene/goods.ts';
import { INCIDENTS, type IncidentId } from './incidents.ts';
import { Overlay, bubbleAt, incidentAt } from './scene/overlay.ts';
import { AVATARS, ROLE_IDS, accessory, isNewFace, type AccessoryId, type FaceId, type Look, type Looks, type Role } from './outfits.ts';
import { DressingRoom } from './scene/dressing.ts';
import { CakeStudio } from './scene/cake-studio.ts';
import { CakeModel, CakeStand, Flights } from './scene/cake-stand.ts';
import type { Cake } from './cakes.ts';
import { buildOf, facesOf, pairLooks, passerby, schoolStyle, shaped, stylesOf, wigsOf } from './passersby.ts';
import { elderOf, folkOf, folksOf, FOLKS, type Folk, type FolkId } from './folks.ts';
import { LOCALS, LONG_HAIR, SHORT_HAIRS, localsOf, type LocalId } from './locals.ts';
import { Mates, STOOL_HEIGHT, stoolOf } from './scene/mates.ts';
import { buildReveal, type Reveal, type RevealShow } from './scene/unveil.ts';
import { WAY_SECONDS, decorLine, freshLine, pickCharm, pickWay, turnTo, type Admire } from './scene/admire.ts';
import { SIDE_ANGLE, SIDE_STEP, collectChore, counterChore, startChore, watchChore, type ChoreId } from './scene/chores.ts';
import { Person, isLoaded, prepareBody, prepareCostume, prepareFace, prepareOutfit, prepareWig, type Act, type Mood, type Pose, type Sight } from './scene/people.ts';
import { Batch } from './scene/batch.ts';
import { ModelStore } from './scene/models.ts';
import { PLACE_BUILDERS, type Place } from './scene/place.ts';
import { buildTerrace } from './scene/terrace.ts';
import { TAP_HEIGHT, buildRoom, caseSpots, floorGrid, itemObject, wallEnd, type ItemObject, type Room } from './scene/room.ts';
import { keepStill } from './scene/still.ts';
import { stirTime } from './scene/stirring.ts';
import { HAND, SHARED, Shape, fur, glass, picture, solid } from './scene/shape.ts';
import { machined } from './scene/stuff.ts';
import { SIGN_SIZE, SIGN_TURN, brandSign } from './scene/brand.ts';
import { Burst } from './scene/fx.ts';
import { Happenings } from './scene/happenings.ts';
import { buildHonours, type Honours } from './scene/honours.ts';
import { hasProp, onLap, wishProp } from './scene/wish-props.ts';
import { BRAND_COLORS, DEFAULT_BRAND } from './brand.ts';
import type { Tier } from './tiers.ts';
import { photoOf, photoOfGoods, photoOfPet, photoOfAccessory, photoOfDecor, photoOfLocal, photoOfLook, photoOfMachine, photoOfSign, photoOfCup, photoOfWare, photoOfMini, photoOfCapsules, forgetCases, photoOfFood, photoOfTerrace, photoOfCake, photoOfCakePart, type CakePart, type LookPart } from './scene/thumbs.ts';
import type { Brand, CupId } from './brand.ts';
import { VISITING_PET_IDS, type GuestPetId } from './pets.ts';
import type { DecorId } from './decors.ts';
import { Horizon } from './scene/horizon.ts';
import { Indoors } from './scene/indoors.ts';
import { crewLook, themeLook, themeStyles, wearing, type ThemeId } from './themes.ts';
import { dream, type DreamId } from './dreams.ts';
import { buildDreamland, type Dreamland } from './scene/dreamland.ts';
import { decorOf, layoutOf, type Shop } from './shop.ts';
import { DAY_SECONDS, HELPER, LAST_ENTRY_SECONDS, LOOK_SECONDS, cookSeconds, customerAt, isBlackout, isBurnt, isSmoking, isUseful, needsFix, type Action, type Customer, type GameEvent, type GameState, type Player } from './sim.ts';
import { darkAt, duskAt, sunAt } from './clock.ts';
import type { GuestId } from './guests.ts';
import { lookAfter, partnerOf } from './stories.ts';
import { starsOf, sceneOf, type Beat, type Programme } from './scenes.ts';
import { SCENE_PITCH, Theatre, blocks } from './scene/theatre.ts';
import { EMOTES, REPLY_RANGE, pickReply, type EmoteId } from './emotes.ts';

const DUSK = new THREE.Color('#ffb07a');
const SUNSET = new THREE.Color('#ff9d86');
import { awardShelf, breakerBox, puddle, shelfWidth } from './scene/awards.ts';
import type { Place as AwardPlace } from './contest.ts';
import { Sharpness, finest } from './sharp.ts';
import { GRADES, gradeColor, gradeShader, savedGrade } from './grades.ts';

export type Hit = { kind: 'menu'; station: StationId } | { kind: 'machine'; machine: MachineId } | { kind: 'pet'; pet: number } | { kind: 'staff'; staff: StaffId } | { kind: 'sit'; seat: number } | { kind: 'trader' } | Action;

/** 店裡的桌面多高 */
const TABLE_TOP = 0.69 * SHOP_SCALE;

interface Actor extends Body {
  person: Person;
  seen: boolean;
  /** 上一格的狀態和耐心，用來發現變化 */
  state: string;
  patience: number;
  /** 剛才在貨架前看的東西 */
  browsed?: NonNullable<Customer['looking']>;
  /** 下次隨便冒個小圖示的時間 */
  chat: number;
  /** 暫時蓋過平常的表情 */
  flash: Flash | null;
  /** 正在做的事：從什麼時候開始、手停下來前還會繼續到什麼時候；side 是要側著身子做的 */
  chore: Chore | null;
  /** 側著身子時往旁邊站一點 */
  aside: number;
  /** 這一格手上在做什麼、做了幾秒 */
  doing: { id: ChoreId; t: number } | null;
  /** 正在欣賞的布置，和下次抬頭看的時間 */
  admire: Admire | null;
  gaze: number;
  /** 已經對哪一道有過反應 */
  tasted: string;
  /** 和同伴正在做的事、下一次什麼時候、第幾次 */
  duet: Duet | null;
  duetAt: number;
  duets: number;
  /** 身體往前靠近桌子多少 */
  slide: number;
  /** 抱著幾桌的髒盤子、從什麼時候開始 */
  stack: { count: number; since: number };
  /** 規則裡的位置（一秒換 30 次）；x、y 是畫面上順順跟過去的位置 */
  raw: Point;
  /** 這一格往旁邊多走了多少 */
  sidle: Point;
  /** 第一次出現過了沒 */
  met: boolean;
  /** 還要沿著這些點跟上去（剛從街上走過來、剛站起來）；null 是已經跟上規則裡的位置 */
  late: Point[] | null;
  /** 腳踩的地方多高 */
  h: number;
  /** 坐下多少（0 站著、1 坐好了）、坐好多久了、站起來幾秒了（0 是沒有要站起來） */
  sit: number;
  sunk: number;
  rising: number;
  /** 站在座位前面還沒坐下時，往桌子那邊挪多少 */
  edge: Point;
  /** 帶來的東西，和是不是已經放在座位旁邊 */
  kit: Kit | null;
  unpacked: boolean;
  /** 走路的樣子（看得出年紀，坐姿也照這個挑） */
  gait: GaitId;
  /** 什麼時候開始點餐；點完是 null */
  ordering: number | null;
  /** 正在出的小糗、來店裡以後出過了沒 */
  slip: { id: MishapId; from: number; cue: number } | null;
  slipped: boolean;
  /** 下次想摸寵物的時間、寵物叫多久了 */
  petAt: number;
  called: number;
  /** 摸寵物的時候轉過去多少 */
  lean: number;
}

interface Chore {
  id: ChoreId;
  key: string;
  from: number;
  until: number;
  side: 'machine' | 'counter' | null;
  /** 面向哪裡（桌子） */
  aim?: number;
}

/** 暫時的表情和動作；from 是開始的時間，mine 代表玩家自己按的表情 */
interface Flash {
  mood: Mood;
  act: Act | undefined;
  until: number;
  from?: number;
  mine?: boolean;
}

/** 互動家具怎麼動：幾秒、冒出哪些圖示、多久冒一個 */
const SHOWS: Record<PlayKind, { seconds: number; icons: string[]; every: number }> = {
  piano: { seconds: 12, icons: ['🎵', '🎶'], every: 0.8 },
  jukebox: { seconds: 12, icons: ['🎵', '🎶', '✨'], every: 0.7 },
  musicBox: { seconds: 12, icons: ['🎵', '🌙', '🎶'], every: 0.9 },
  spin: { seconds: 8, icons: ['✨', '🎠', '🎵'], every: 0.9 },
  hop: { seconds: 1.8, icons: ['💗', '✨'], every: 0.6 },
  launch: { seconds: 3.4, icons: ['💨', '💨', '⭐'], every: 0.4 },
  float: { seconds: 5, icons: ['✨', '👽', '⭐'], every: 0.8 },
  stargaze: { seconds: 4, icons: ['🌟', '⭐', '✨'], every: 0.5 },
  rock: { seconds: 5, icons: ['💗', '🍃', '✨'], every: 0.8 },
  wish: { seconds: 3.5, icons: ['🪙', '✨', '🍀'], every: 0.45 },
};

interface Show {
  index: number;
  kind: PlayKind;
  age: number;
  icon: number;
}

/** 玻璃櫃擺哪些備料，用哪道餐點的樣子 */
const DISPLAY: [PrepId, ItemId][] = [['cookies', 'cookie'], ['puddings', 'pudding'], ['sponge', 'cake'], ['donuts', 'donut'], ['croissants', 'croissant'], ['pies', 'pie']];

/** 鏡頭：正面看店（吧台和後牆跟螢幕平行），往下看的角度；視野（度） */
const VIEW = { yaw: 0, pitch: 0.62 };
/** 布置時斜著看，左牆的裝飾才看得到 */
const ARRANGE_VIEW = { yaw: 0.42, pitch: 0.52 };
const FOV = 24;
/** 一天裡太陽分幾步走完 */
const SUN_STEPS = 240;
/** 坐下來看店：視野多大、眼睛多高、坐下要幾秒 */
const SEAT_FOV = 58;
const SEAT_EYE = 1.18;
const SEAT_SECONDS = 1.1;
/** 鎖住的視角：看著店裡的哪一點、離多遠 */
export interface ViewSpot {
  x: number;
  y: number;
  z: number;
  distance: number;
}

/** 玩家可以縮小和放大到幾倍 */
const ZOOM_MIN = 0.8;
const ZOOM_MAX = 2.6;
/** 坐下時面向桌子，身體略轉向鏡頭才看得到臉 */
/** 店員走路的樣子 */
const STAFF_GAITS = { drink: 'brisk', dessert: 'grace' } as const;
const SIT_ANGLES = [1.25, 0.1, -0.75, 2.75];
/** 寶寶坐在對面時面向哪裡 */
const BABY_ANGLES = [-0.75, 2.75, 0.75, 0.1];
const STATION_IDS: StationId[] = ['drink', 'dessert'];
/** 走路輕快的人才會絆到；拿拐杖、推嬰兒車的不會 */
const NIMBLE: ReadonlySet<GaitId> = new Set(['bounce', 'jog', 'slouch', 'skip', 'plane', 'brisk']);

/** 鏡頭大概往哪裡看：從店門口斜斜往下看進去 */
const LOOKING = new THREE.Vector3(0, -0.6, -0.8);

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;

/** 街景、房間和露台：只看地點、裝潢和大小，買家具、換餐具時不用重做 */
interface Shell {
  key: string;
  place: Place;
  room: Room;
  terrace: THREE.Object3D;
  /** 街上的小鳥和螃蟹、外送員和送貨車 */
  wild: Wildlife;
  deliveries: Deliveries;
  courier: Courier;
  arrivals: Arrivals;
  /** 店門 */
  door: Door;
}

const shellKey = (shop: Shop): string => [shop.place, decorOf(shop), shop.level, shop.terrace === true].join('|');

function buildShell(shop: Shop, layout: Layout): Shell {
  const place = PLACE_BUILDERS[shop.place](layout);
  const room = buildRoom(layout, decorOf(shop), place.window);
  const door = new Door(decorOf(shop));
  room.root.add(door.root);
  return { key: shellKey(shop), place, room, door, terrace: buildTerrace(layout, decorOf(shop), room.glow), wild: new Wildlife(place.root, place.walks.perches), arrivals: new Arrivals(place), deliveries: new Deliveries(place), courier: new Courier(place, layout) };
}

/** 跟著店型和地點走的東西；擴建或搬家時整組重做。 */
interface Stage {
  shop: Shop;
  layout: Layout;
  root: THREE.Group;
  shell: Shell;
  /** 不太動的東西併成一塊畫 */
  batch: Batch;
  place: Place;
  room: Room;
  slots: Record<StationId, FoodSpot[]>;
  served: FoodSpot[][];
  dishes: THREE.Object3D[];
  /** 機器運轉時裡面的東西 */
  workings: Workings;
  /** 吃完留在桌上的碎屑、痕跡和紙巾 */
  litters: THREE.Mesh[];
  /** 客人留在桌上的零錢 */
  coins: THREE.Object3D[];
  /** 可以搬的家具，順序和 layout.items 一樣 */
  furniture: ItemObject[];
  /** 客人放在座位旁邊的包包和外套 */
  belongings: Belongings;
  /** 有葉子的家具：有人擦過去會晃 */
  leafy: { root: THREE.Object3D; at: Point; reach: number; shake: number }[];
  /** 家具和櫃台底下的柔和陰影 */
  grounding: Grounding;
  /** 每座貨架上的商品，順序和 layout.shelves 一樣 */
  goods: ShelfGoods[];
  /** 布置時才顯示：不能放東西的區域 */
  zones: THREE.Group;
  /** 布置時地板上的格子 */
  grid?: THREE.Mesh;
  /** 廚房的機器；跟著菜單出現 */
  machines: Record<MachineId, THREE.Group>;
  /** 每台機器多高（放大前） */
  heights: Record<MachineId, number>;
  /** 烤箱裡的火光，烤東西時才亮 */
  ovenLight: THREE.Mesh;
  /** 玻璃櫃裡的甜點，照備好的份數擺 */
  display: FoodSpot[];
  /** 機器上會動的零件 */
  parts: Record<MachineId, { object: THREE.Object3D; motion: Motion; base: THREE.Vector3 }>;
  /** 派對的箱子，有人包場那天才出現 */
  ship: THREE.Group;
  /** 門口的甜點櫥窗車，擺了甜點才出現 */
  showcase: { group: THREE.Group; spots: FoodSpot[] };
  /** 門口上方的招牌；霓虹燈晚上會變亮 */
  sign: { group: THREE.Group; glow: THREE.MeshStandardMaterial | null };
  /** 升星以後多出來的東西，和上面會發光的材質 */
  honours: Honours;
  shine: THREE.MeshStandardMaterial;
}

/** 處理突發事件時手上做什麼；沒寫的用 FIX_ACTS 的動作 */
const FIX_CHORES: Partial<Record<IncidentId, ChoreId>> = { blackout: 'fix', bulb: 'fix', spill: 'mop', leak: 'mop', menus: 'tidy', parcel: 'tidy' };
const FIX_ACTS: Partial<Record<IncidentId, Act>> = { balloon: 'cheer', bird: 'wave', camera: 'wave' };

/** 門口的甜點展示車：兩層木架、條紋小遮棚和「今日甜點」小牌 */
function showcaseCart(): { group: THREE.Group; spots: FoodSpot[] } {
  const WOOD = '#c98a52';
  const s = new Shape();
  for (const [x, z] of [[-0.55, -0.22], [0.55, -0.22], [-0.55, 0.22], [0.55, 0.22]] as const) s.box(0.06, 0.85, 0.06, WOOD, { at: [x, 0, z] }, 0.01);
  for (const side of [-1, 1]) s.tube(0.13, 0.13, 0.04, '#6e4630', { at: [side * 0.45, 0.13, 0.27], rot: [Math.PI / 2, 0, 0] }, 14);
  s.box(1.25, 0.05, 0.55, WOOD, { at: [0, 0.4, 0] }, 0.02).box(1.25, 0.05, 0.55, '#fff4e6', { at: [0, 0.82, 0] }, 0.02);
  for (const x of [-0.6, 0.6]) s.box(0.04, 0.55, 0.04, WOOD, { at: [x, 0.85, -0.22] }, 0.01);
  for (let i = 0; i < 6; i++) s.box(0.22, 0.04, 0.5, i % 2 ? '#ffffff' : '#ff8fa8', { at: [-0.55 + i * 0.22, 1.42, -0.05], rot: [0.35, 0, 0] }, 0.01);
  for (let i = 0; i < 6; i++) s.ball(0.11, 0.06, 0.03, i % 2 ? '#ffffff' : '#ff8fa8', { at: [-0.55 + i * 0.22, 1.33, 0.2] }, 8);
  const group = new THREE.Group().add(s.mesh());
  group.add(
    picture(0.7, 0.2, [0, 0.62, 0.29], 210, 60, (ctx, w, h) => {
      ctx.fillStyle = '#7a4a2a';
      ctx.beginPath();
      ctx.roundRect(2, 2, w - 4, h - 4, 14);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `bold 34px ${HAND}`;
      ctx.textBaseline = 'middle';
      drawRich(ctx, `${MENU.cake.icon}今日甜點`, w / 2, h / 2 + 2, 34);
    }),
  );
  const spots = [-0.38, 0, 0.38].map((x) => {
    const spot = new FoodSpot();
    spot.position.set(x, 0.85, 0.02);
    spot.scale.setScalar(1.4);
    group.add(spot);
    return spot;
  });
  return { group, spots };
}

/** 紙箱和插著的小招牌 */
function shipBox(): THREE.Group {
  const s = new Shape().box(0.56, 0.42, 0.46, '#d9849f', {}, 0.03).box(0.57, 0.06, 0.47, '#e8c06a', { at: [0, 0.2, 0] }, 0.01);
  for (const side of [-1, 1]) s.box(0.3, 0.02, 0.46, '#d9a86e', { at: [side * 0.17, 0.42, 0], rot: [0, 0, side * 0.5] }, 0.01);
  s.tube(0.015, 0.015, 0.75, '#6e4630', { at: [0.2, 0.4, -0.15] }, 5);
  const group = new THREE.Group().add(s.mesh());
  group.add(
    picture(0.5, 0.32, [0.2, 0.95, -0.13], 160, 100, (ctx, w, h) => {
      ctx.fillStyle = '#d6336c';
      ctx.beginPath();
      ctx.roundRect(4, 4, w - 8, h - 8, 18);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `bold 34px ${HAND}`;
      ctx.textBaseline = 'middle';
      drawRich(ctx, '🎉派對', w / 2, h / 2 + 2, 34);
    }),
  );
  return group;
}

/** 一團煙或蒸氣：慢慢往上飄、變大、變淡 */
interface Puff {
  mesh: THREE.Mesh;
  age: number;
  life: number;
  size: number;
  drift: THREE.Vector3;
}


/** 整體色調（見 grades.ts）；換色調要重新載入，著色器才會重做 */
const GRADE_ID = savedGrade();
const GRADE = GRADES[GRADE_ID];
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', gradeShader(GRADE));

export class View {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 2, 1, 120);
  private readonly background = new THREE.Color();
  private readonly sun = new THREE.DirectionalLight('#ffe9c4', 2.35);
  private readonly sky = new THREE.HemisphereLight('#f4ecff', '#ff9f7a', 0.8);
  private readonly lamps: THREE.PointLight[];
  private readonly models = new ModelStore();
  private stage: Stage;
  private readonly overlay: Overlay;
  private readonly people = new Map<string, Actor>();
  private looks: Looks;
  /** 今天的客人用的臉；店裡的人在用的不會出現 */
  private faces: { day: number; list: FaceId[] } = { day: -1, list: [] };
  private dressing: DressingRoom | null = null;
  private bakery: CakeStudio | null = null;
  private isBaking = false;
  /** 甜點櫃上的訂製蛋糕、來拿蛋糕的客人手上的蛋糕、飛往露台的托盤 */
  private readonly cakeStand = new CakeStand();
  private readonly heldCake = new CakeModel();
  private readonly flights = new Flights();
  /** 東西從手上放到桌上的那一小段路 */
  private readonly handoffs = new Handoffs();
  /** 熱飲冒的煙 */
  private readonly wisps = new Wisps();
  private readonly shades: Shades;
  /** 上一格每張桌子的樣子，用來發現剛端上來、剛離開、剛收乾淨 */
  private tables: { plates: string; dirty: boolean }[] = [];
  private isDressing = false;
  private sample: THREE.Group | null = null;
  private readonly ray = new THREE.Raycaster();
  private readonly canvas: HTMLCanvasElement;
  private time = 0;
  /** 晚一點才冒出來的小圖示（回應別人的表情） */
  private later: { at: number; run: () => void }[] = [];
  private width = 0;
  private height = 0;
  private readonly sharp = new Sharpness(finest());
  private shadowTurn = false;
  private arranging = false;
  private readonly crew: Crew;
  private readonly mates: Mates;
  private shows: Show[] = [];
  /** 畫面下方多留的空間（佔畫面一半的比例），讓按鈕不會蓋到桌子 */
  private raise = 0;
  /** 鏡頭自動對好的中心和距離；玩家拖曳和縮放是在這之上加的 */
  private baseTarget = new THREE.Vector3();
  private baseDistance = 26;
  /** 玩家拖曳的距離（店內座標）和放大倍數 */
  private pan = { x: 0, z: 0 };
  private zoom = 1;
  /** 鎖住的視角；擴建、換場景、按鈕換高度時畫面都不動 */
  private fixed: ViewSpot | null = null;
  private readonly weather = new WeatherView();
  /** 突發事件的道具：打翻的水、後牆的電箱；牆上的獎盃架 */
  private readonly puddle = puddle();
  private readonly breaker = breakerBox();
  private readonly happenings = new Happenings(() => shopPerson({ face: 'boy', hair: 'boy', body: 'detective', hat: 'headphones' }));
  private awards = new THREE.Group();
  private awardPlaces: AwardPlace[] = [];
  /** 太陽繞著店轉的中心 */
  private sunBase = { x: 0, z: 0 };
  private readonly outline = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#35c25c', transparent: true, opacity: 0.55, depthWrite: false }));

  constructor(canvas: HTMLCanvasElement, overlay: HTMLCanvasElement, shop: Shop, looks: Looks) {
    this.canvas = canvas;
    this.watcher.observe(canvas);
    this.looks = looks;
    this.overlay = new Overlay(overlay, (point, height) => this.toScreen(point, height));
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    // 逐一檢查著色器要等顯示卡回報，第一次用到時會頓一下；測試版才檢查
    this.renderer.debug.checkShaderErrors = import.meta.env.MODE !== 'production';
    this.renderer.setOpaqueSort(byProgram(this.renderer));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // 影子隔一格才重畫一次，看不出差別，省下一半畫影子的時間
    this.renderer.shadowMap.autoUpdate = false;
    // 色彩調得鮮豔一點：每個材質在輸出前把彩度拉高（不用另外的後製步驟，手機也不會變慢）。
    this.renderer.toneMapping = THREE.CustomToneMapping;
    this.renderer.toneMappingExposure = GRADE.exposure;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.background = this.background;

    this.sun.castShadow = true;
    const { shadow } = this.sun;
    shadow.mapSize.set(2048, 2048);
    shadow.bias = -0.0004;
    shadow.normalBias = 0.03;
    shadow.radius = 4;
    this.lamps = Array.from({ length: 4 }, () => new THREE.PointLight('#ffb55a', 0, 9, 1.6));
    const helpers = { drink: shopPerson(looks.drink).walkLike(STAFF_GAITS.drink), dessert: shopPerson(looks.dessert).walkLike(STAFF_GAITS.dessert) };
    this.scene.add(this.sun, this.sun.target, this.sky, ...this.lamps, helpers.drink, helpers.dessert);
    this.outline.rotation.x = -Math.PI / 2;
    this.outline.visible = false;
    this.scene.matrixAutoUpdate = false;
    this.shades = new Shades(this.scene);
    this.scene.matrixWorldAutoUpdate = false;
    this.scene.add(this.shades.mesh, this.outline, this.weather.root, this.puddle, this.breaker, this.cakeStand, this.flights, this.handoffs, this.wisps.mesh, this.happenings.root);
    this.puddle.visible = this.breaker.visible = false;
    this.mates = new Mates(this.scene, (at, height, icon) => this.overlay.emote(at, height, icon));
    this.crew = new Crew(this.scene, helpers, {
      emote: (at, height, icon) => this.overlay.emote(at, height, icon),
      say: (at, text) => this.overlay.say(at, text),
      play: (item) => this.play(item),
      isMusicOn: () => this.isMusicOn(),
      whereIs: (c) => {
        const actor = this.people.get(`c${this.today}-${c.id}`);
        return actor ? { x: actor.x, y: actor.y, late: actor.late !== null || actor.rising > 0, heading: actor.person.heading } : { x: c.x, y: c.y, late: false, heading: 0.5 };
      },
      floor: (x, z) => this.stage.place.walks.floor(x, z),
    });
    const cast: Cast = {
      look: (seed, pair) => this.passerbyLook(seed, pair),
      ready: () => this.styles.day !== '' && this.styles.todo.length === 0,
      band: () => (this.band ? { x: this.band.root.position.x, z: this.band.root.position.z } : null),
      emote: (at, height, icon) => this.overlay.emote(at, height, icon),
    };
    this.street = new Street(cast);
    this.beach = new Beach(cast);
    this.scene.add(this.street.root, this.beach.root);
    this.stage = this.buildStage(shop);
    this.crew.reset(this.stage.layout, shop.pets ?? [], shop.petWear);
  }

  // ---------- 雙人模式 ----------

  /** 某位玩家用自己的造型（雙人模式的朋友）；沒設定的用「我」的造型 */
  private playerLooks: Record<string, Look> = {};

  setPlayerLook(id: string, look: Look): void {
    this.playerLooks[id] = look;
    this.removeActor(`p-${id}`);
  }

  /** 雙人模式：另一位玩家頭上標名字 */
  setPartner(id: string, name: string): void {
    this.overlay.partner = { id, name };
  }

  // ---------- 造型 ----------

  /** 今天的變裝主題 */
  private theme: ThemeId | null = null;

  /** 店裡的人現在穿什麼：平常的造型，或變裝日的打扮 */
  private dressed(role: Role, look = this.looks[role], who = ROLE_IDS.indexOf(role)): Look {
    if (this.dreaming) return wearing(look, dream(this.dreaming).crew[who % 5]!);
    return this.theme ? crewLook(this.theme, look, who) : look;
  }

  /** 玩家的打扮；雙人的朋友穿另外一套 */
  private playerLook(id: string): Look {
    if (id === HELPER) return this.dressed('helper');
    const own = this.playerLooks[id];
    return this.dressed('me', own ?? this.looks.me, own ? 4 : 0);
  }

  /** 現在在哪個夢裡 */
  private dreaming: DreamId | null = null;
  private dreamland: Dreamland | null = null;

  /** 進夢裡或醒來：街景換成夢裡的樣子，大家換衣服 */
  private fallAsleep(next: DreamId | null): void {
    this.dreaming = next;
    if (this.dreamland) {
      const { root } = this.dreamland;
      this.scene.remove(root);
      root.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) object.geometry.dispose();
      });
    }
    this.dreamland = next && buildDreamland(next, this.stage.layout);
    if (this.dreamland) this.scene.add(this.dreamland.root);
    this.changeAll();
  }

  private dreamLight({ sky, sun, light, power }: Dreamland): void {
    this.background.set(sky);
    this.sun.color.set(sun);
    this.sky.color.set(light);
    [this.sun.intensity, this.sky.intensity] = power;
    this.scene.environmentIntensity = 0.18;
  }

  /** 店裡的人全部重新換衣服 */
  private changeAll(): void {
    for (const role of ['drink', 'dessert'] as const) this.redress(role);
    for (const key of [...this.people.keys()]) this.removeActor(key);
  }

  private redress(role: 'drink' | 'dessert'): void {
    const staff = this.crew.staff.find((s) => s.id === role)!;
    const person = shopPerson(this.dressed(role)).walkLike(STAFF_GAITS[role]);
    person.position.copy(staff.person!.position);
    this.scene.remove(staff.person!);
    staff.person!.dispose();
    staff.person = person;
    this.scene.add(person);
  }

  /** 換上新的造型；沒變的人不動。 */
  wear(looks: Looks): void {
    const before = this.looks;
    this.looks = looks;
    for (const role of ROLE_IDS) {
      if (looks[role] === before[role]) continue;
      if (role === 'drink' || role === 'dessert') this.redress(role);
      else {
        for (const key of [...this.people.keys()]) if (key.startsWith('p-') && (key === `p-${HELPER}`) === (role === 'helper')) this.removeActor(key);
      }
    }
    this.faces.day = -1;
  }

  /** 打開試衣間並穿上這套；null 就關掉，回到店裡。 */
  dress(look: Look | null): void {
    this.isDressing = look !== null;
    if (look) (this.dressing ??= new DressingRoom(this.scene.environment)).wear(look, this.time);
    else this.dressing?.close();
  }

  turnModel(dx: number): void {
    this.dressing?.turn(dx);
  }

  /** 打開做蛋糕的桌子並放上這個蛋糕；null 就關掉，回到店裡 */
  bake(cake: Cake | null): void {
    this.isBaking = cake !== null;
    if (cake) (this.bakery ??= new CakeStudio(this.scene.environment)).show(cake, this.time);
    else this.bakery?.close();
  }

  turnCake(dx: number): void {
    this.bakery?.turn(dx);
  }

  cakePhoto(cake: Cake): string {
    return photoOfCake(cake);
  }

  cakePartPhoto(part: CakePart): string {
    return photoOfCakePart(part);
  }

  terracePhoto(id: DecorId): string {
    return photoOfTerrace(id);
  }

  localPhoto(id: LocalId | FolkId): Promise<string> {
    return photoOfLocal(id);
  }

  lookPhoto(look: Look, part: LookPart): Promise<string> {
    return photoOfLook(look, part);
  }

  accessoryPhoto(id: AccessoryId): string {
    return photoOfAccessory(id, accessory(id).slot);
  }

  private removeActor(key: string): void {
    const actor = this.people.get(key);
    if (!actor) return;
    this.scene.remove(actor.person);
    actor.person.dispose();
    this.people.delete(key);
  }

  // ---------- 店型和地點 ----------

  /** 擴建或搬家：拆掉舊的店面，照新的店型和地點重做。 */
  private setShop(shop: Shop): void {
    const { root, shell, batch } = this.stage;
    this.scene.remove(root);
    shell.deliveries.clear();
    shell.courier.clear();
    shell.arrivals.clear();
    root.remove(batch.root);
    batch.dispose();
    // 地點、裝潢、大小都沒變：街景、房間和露台原封不動搬過去
    const same = shell.key === shellKey(shop);
    if (same) for (const part of [shell.place.root, shell.room.root, shell.terrace]) part.removeFromParent();
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || this.models.holds(object.geometry)) return;
      object.geometry.dispose();
      const { material } = object;
      if (SHARED.has(material)) return;
      material.map?.dispose();
      material.dispose();
    });
    this.shows = [];
    this.handoffs.drop();
    this.wisps.clear();
    this.tables = [];
    this.finished = [];
    this.stage = this.buildStage(shop, same ? shell : null);
    this.models.tidy();
    this.crew.reset(this.stage.layout, shop.pets ?? [], shop.petWear);
    this.frameRoom();
  }

  private buildStage(shop: Shop, old: Shell | null = null): Stage {
    const layout = layoutOf(shop);
    const { width, depth, outer, stations, tables } = layout;
    const root = new THREE.Group();
    const shell = old ?? buildShell(shop, layout);
    const { place, room, terrace } = shell;
    root.add(place.root, room.root, terrace);
    this.scene.add(shell.deliveries.people, shell.courier.people, shell.arrivals.people);
    this.street.setWalks(place.walks, shell.key);
    this.beach.setWalks(place.walks, shell.key);
    const belongings = new Belongings(root);

    const spot = (x: number, height: number, y: number, size: number): FoodSpot => {
      const s = new FoodSpot();
      s.position.set(x, height, y);
      s.scale.setScalar(size);
      root.add(s);
      return s;
    };
    const counterSpots = (id: StationId) => stations[id].slots.map((x) => spot(x, COUNTER_HEIGHT + 0.04, COUNTER_Y + 0.1, 1));
    useWare(shop.brand?.ware ?? 'classic');
    const dirty = `dirty|${shop.brand?.ware ?? 'classic'}`;
    const dishes = tables.map((t) => {
      const mesh = this.models.take(dirty, room.glow, () => ({ root: dirtyDishes().mesh(), deco: null })).root;
      mesh.position.set(t.x, TABLE_TOP, t.y + 0.1);
      mesh.scale.setScalar(SHOP_SCALE);
      root.add(mesh);
      return mesh;
    });
    const workings = new Workings();
    root.add(workings.root);
    const litters = tables.map((t) => {
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), solid);
      const { x, y } = spotOn(t, 0.12, 0.09);
      mesh.position.set(x, TABLE_TOP, y);
      mesh.visible = false;
      mesh.receiveShadow = true;
      mesh.renderOrder = 1;
      root.add(mesh);
      return mesh;
    });
    const coins = tables.map((t) => {
      const mesh = heldMesh('coins');
      const { x, y } = spotOn(t, 0.2, -0.3);
      mesh.position.set(x, TABLE_TOP, y);
      mesh.visible = false;
      root.add(mesh);
      return mesh;
    });
    const counts = new Map<string, number>();
    const furniture = layout.items.map((item) => {
      const index = counts.get(item.kind) ?? 0;
      counts.set(item.kind, index + 1);
      // 店裡原本的家具照地點、裝潢和第幾件換款式
      const look = isBase(item.kind) ? `${item.kind}|${index}|${shop.place}|${decorOf(shop)}` : item.kind;
      const object = this.models.take(look, room.glow, () => itemObject(item, index, place.theme, room.glow, decorOf(shop)));
      putItem(object, item, decorOf(shop));
      root.add(object.root);
      return object;
    });
    const goods = layout.shelves.map(({ index }) => {
      const group = new ShelfGoods();
      furniture[index]!.root.add(group);
      return group;
    });
    const zones = new THREE.Group();
    const red = new THREE.MeshBasicMaterial({ color: '#ff3b4e', transparent: true, opacity: 0.32, depthWrite: false });
    for (const [x0, y0, x1, y1] of keepClear(layout)) {
      const zone = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), red);
      zone.rotation.x = -Math.PI / 2;
      zone.position.set((x0 + x1) / 2, 0.035, (y0 + y1) / 2);
      zones.add(zone);
    }
    zones.visible = this.arranging;
    root.add(zones);
    const models = Object.fromEntries(MACHINE_IDS.map((id) => [id, machineModel(id, shop.gear)])) as Record<MachineId, ReturnType<typeof machineModel>>;
    const heights = Object.fromEntries(MACHINE_IDS.map((id) => [id, models[id].height])) as Record<MachineId, number>;
    this.overlay.heights = heights;
    const machines = Object.fromEntries(
      MACHINE_IDS.map((id) => {
        const gear = `machine|${id}|${shop.gear?.[id] ?? ''}`;
        const group = new THREE.Group().add(this.models.take(gear, room.glow, () => ({ root: machined(models[id].shape()), deco: null })).root);
        group.position.set(machineAt(layout, id), 0, MACHINE_DEPTH / 2 - 0.02);
        group.scale.setScalar(MACHINE_SCALE);
        root.add(group);
        return [id, group];
      }),
    ) as Record<MachineId, THREE.Group>;
    const ovenLight = new THREE.Mesh(models.oven.glow!().geometry(), new THREE.MeshStandardMaterial({ color: '#ff7a1a', emissive: '#ff5a0a', emissiveIntensity: 1.3 }));
    machines.oven.add(ovenLight);
    const parts = Object.fromEntries(
      MACHINE_IDS.map((id) => {
        const { shape, pivot, motion } = models[id].part();
        const object = this.models.take(`part|${id}|${shop.gear?.[id] ?? ''}`, room.glow, () => ({ root: machined(shape), deco: null })).root;
        object.position.set(...pivot);
        machines[id].add(object);
        return [id, { object, motion, base: object.position.clone() }];
      }),
    ) as Stage['parts'];
    const ship = shipBox();
    ship.position.set(layout.width + PARTY_BOX.x, shell.place.walks.floor(layout.width + PARTY_BOX.x, layout.ship.y), layout.ship.y + PARTY_BOX.y);
    ship.scale.setScalar(1.15);
    ship.visible = false;
    root.add(ship);
    const showcase = showcaseCart();
    showcase.group.position.set(2.0, 0, depth + 0.75);
    showcase.group.scale.setScalar(0.9);
    showcase.group.visible = false;
    root.add(showcase.group);
    // 招牌立在左牆的門口上方，杯子換上店裡的圖案。
    const brand = shop.brand ?? DEFAULT_BRAND;
    setCupStyle(brand.cup, BRAND_COLORS[brand.color]!);
    const sign = brandSign(brand);
    sign.group.position.set(-0.05, WALL, DOOR.y);
    sign.group.rotation.y = SIGN_TURN;
    sign.group.scale.setScalar(SIGN_SIZE);
    root.add(sign.group);
    const shine = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#ffb53a', emissiveIntensity: 0.3 });
    const honours = buildHonours(layout, shop.rank ?? 0, BRAND_COLORS[brand.color]!, sign.group, shine);
    root.add(honours.root);
    const [tx0, ty0, tx1, ty1] = layout.terrace ?? [0, 0, width, depth];
    const floor = [Math.min(0, tx0) - 0.4, Math.min(0, ty0) - 0.2, Math.max(outer, tx1) + 0.4, Math.max(depth, ty1) + 0.4] as const;
    const grounding = new Grounding(floor, [room.root, terrace], [...Object.values(machines), ...furniture.map((f) => f.root)]);
    root.add(grounding.mesh);
    const leafy = furniture.flatMap(({ root: item }, i) => {
      if (layout.tables.includes(layout.items[i]!) || !hasLeaves(item)) return [];
      const [x0, y0, x1, y1] = boxOf(layout.items[i]!);
      return [{ root: item, at: { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, reach: Math.max(x1 - x0, y1 - y0) / 2 + 0.32, shake: 0 }];
    });
    this.scene.add(root);
    const batch = new Batch(root, [solid, room.glow], LOOKING);
    root.add(batch.root);
    this.scene.onBeforeRender = () => batch.sync();
    // 不會自己動的，位置不用每一格重算；家具搬動時只算最外面那一層
    root.matrixAutoUpdate = false;
    for (const part of [place.root, room.root, terrace, grounding.mesh, batch.root]) keepStill(part);
    for (const { root: item, moving } of furniture) for (const child of item.children) if (child !== moving) keepStill(child);

    // 太陽、吊燈和吧台人員跟著店面大小移動。
    this.sun.position.set(outer / 2 + 6, 13, depth / 2 + 7.25);
    this.sun.target.position.set(outer / 2, 0, depth / 2 - 0.75);
    this.sunBase = { x: outer / 2, z: depth / 2 + 7.25 };
    this.breaker.position.set(width - 0.7, 1.75, 0.08);
    this.placeAwards(layout);
    const { camera } = this.sun.shadow;
    Object.assign(camera, { left: -outer / 2 - 4, right: outer / 2 + 4, top: depth / 2 + 4.25, bottom: -depth / 2 - 4.25, near: 2, far: 38 });
    camera.updateProjectionMatrix();
    const spots = [[0.25 * width, COUNTER_Y + 1.1], [0.64 * width, COUNTER_Y + 1.1], [0.45 * width, 0.67 * depth], [0.82 * width, 0.67 * depth]];
    spots.forEach(([x, z], i) => this.lamps[i]!.position.set(x!, 2.6, z!));
    return {
      shop,
      layout,
      root,
      shell,
      batch,
      place,
      room,
      slots: { drink: counterSpots('drink'), dessert: counterSpots('dessert') },
      served: tables.map((t) => [0.28, -0.11].map((dz) => {
        const at = spotOn(t, -0.11, dz);
        return spot(at.x, TABLE_TOP, at.y, 1.08);
      })),
      dishes,
      litters,
      workings,
      coins,
      furniture,
      belongings,
      leafy,
      grounding,
      goods,
      zones,
      machines,
      heights,
      ovenLight,
      parts,
      display: caseSpots(stations.dessert.center).map(({ at, size }) => spot(at[0], at[1], at[2], size)),
      ship,
      showcase,
      sign,
      honours,
      shine,
    };
  }

  addEvents(events: GameEvent[]): void {
    this.overlay.addEvents(events);
    for (const e of events) {
      const guest = 'x' in e ? this.guestNear(e) : undefined;
      switch (e.kind) {
        case 'paid':
          this.flashStaff(pick(['cheer', 'clap', 'peace', 'jump', 'cheer'] as const));
          break;
        case 'angry':
          this.flashStaff('cry');
          break;
        case 'blocked':
          this.flashStaff('shrug');
          break;
        case 'sold':
          this.bought = this.keyNear(e);
          if (guest) this.act(guest, pick(['jump', 'clap', 'heart'] as const));
          break;
        case 'tooDear':
          if (guest) this.act(guest, pick(['shrug', 'cry'] as const));
          break;
        case 'play':
          this.play(e.item);
          break;
      }
    }
  }

  /** 逛完貨架：買了就放下零錢、裝進紙袋抱走；沒買就放回去 */
  private checkOut(c: Customer, { person }: Actor, { shelf, id }: NonNullable<Customer['looking']>): void {
    const { shelves, items } = this.stage.layout;
    const at = items[shelves[shelf]?.index ?? -1];
    if (!at) return;
    const [hand, rack] = [person.palm(), [at.x, 0.75, at.y] as const];
    if (this.bought.endsWith(`-${c.id}`)) {
      this.handoffs.toss('coins', hand, rack, { seconds: 0.45, arc: 0.35, spin: 4, size: SHOP_SCALE });
      person.bring('bag', [{ id: 'paperBag', at: [0, 0.56, 0.31] }, { id: `goods:${id}`, at: [0.02, 0.66, 0.31], rot: [0, 0.3, 0.1], scale: 0.8 }]);
    } else this.handoffs.toss(`goods:${id}`, hand, rack, { seconds: 0.4, arc: 0.18, size: SHOP_SCALE });
    this.bought = '';
  }
  /** 剛買了貨架商品的是哪位客人 */
  private bought = '';
  private keyNear({ x, y }: Point): string {
    for (const [key, actor] of this.people) if (key.startsWith('c') && Math.hypot(actor.x - x, actor.y - y) < 0.4) return key;
    return '';
  }

  private guestNear({ x, y }: Point): Actor | undefined {
    for (const [key, actor] of this.people) if (key.startsWith('c') && Math.hypot(actor.x - x, actor.y - y) < 0.4) return actor;
    return undefined;
  }

  /** 店裡的人一起做個表情；玩家自己正在做的表情不打斷 */
  private flashStaff(id: EmoteId | 'cheer'): void {
    for (const [key, actor] of this.people) {
      if (!key.startsWith('p-') || (actor.flash?.mine && actor.flash.until > this.time)) continue;
      if (id === 'cheer') actor.flash = { mood: 'happy', act: 'cheer', until: this.time + 1.6 };
      else this.act(actor, id);
    }
  }

  /** 讓一個人做表情動作 */
  private act(actor: Actor, id: EmoteId, mine = false, delay = 0): void {
    const { act, mood, seconds } = EMOTES[id];
    const from = this.time + delay;
    actor.flash = { mood, act, from, until: from + seconds, mine };
  }

  /** 玩家按了表情按鈕：自己做動作，旁邊的客人、店員和寵物會回應。who 是做動作的玩家 */
  emote(id: EmoteId, state: GameState, who: string): void {
    const me = state.players.find((p) => p.id === who);
    const actor = me && this.people.get(`p-${me.id}`);
    if (!me || !actor) return;
    this.act(actor, id, true);
    this.overlay.emote(me, 1.92, EMOTES[id].icon, true);
    const near = [...this.people].filter(([key, other]) => other !== actor && (key.startsWith('c') || key.startsWith('p-')) && Math.hypot(other.x - me.x, other.y - me.y) < REPLY_RANGE);
    near.sort(([, a], [, b]) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
    near.slice(0, 5).forEach(([, other], i) => {
      const reply = pickReply(id);
      const delay = 0.45 + i * 0.3;
      this.act(other, reply, false, delay);
      this.later.push({ at: this.time + delay, run: () => this.overlay.emote(other, 1.92, EMOTES[reply].icon) });
    });
    this.crew.react(me, id, (at, reply, delay) => this.later.push({ at: this.time + delay, run: () => this.overlay.emote(at, 1.88, EMOTES[reply].icon) }));
  }

  // ---------- 演故事 ----------

  /** 正在演的故事 */
  private theatre: Theatre | null = null;
  /** 上台的熟客；店裡的本人先藏起來 */
  private onStage = new Set<GuestId>();
  /** 大合照：店員和寵物都到前面來，原地的先藏起來 */
  private everyone = false;

  /** 標題畫面：大家站在自己店裡揮手。舞台往右讓，左邊留給招牌和按鈕 */
  private welcoming: { next: number; turn: number } | null = null;

  /** 開始或收掉標題畫面的歡迎隊伍；friends 是一起站出來的熟客 */
  welcome(state: GameState | null, friends: GuestId[] = []): void {
    this.closeScene();
    this.welcoming = null;
    if (!state) return;
    if (this.stage.shop !== state.shop) this.setShop(state.shop);
    void this.openScene({ kind: 'photo', icon: '☕', title: '', text: '', crowd: friends }, state, 'day');
    this.welcoming = { next: 0, turn: 0 };
  }

  /** 每隔幾秒換一個動作：揮手、站著、比心…… */
  private greetTitle(theatre: Theatre): void {
    const w = this.welcoming!;
    if (this.time < w.next) return;
    const turns = ['wave', null, 'heart', null, 'wave', null, 'peace', null, 'jump', null] as const;
    const crowd = turns[w.turn++ % turns.length]!;
    theatre.cue({ text: '', seconds: 3, ...(crowd && { crowd, photo: true }) }, this.time);
    w.next = this.time + (crowd ? EMOTES[crowd].seconds + 0.4 : 3.2);
  }

  /** 搭好舞台，等人物都準備好；cast 是要一起上台的玩家和店員 */
  openScene(programme: Programme, state: GameState, light?: 'day'): Promise<unknown> {
    this.closeScene();
    const scene = { ...sceneOf(programme), ...(light && { light }) };
    const stars = starsOf(programme);
    const looks = (ids: GuestId[]) => ids.map((id) => REGULARS[id].look);
    const players = scene.audience ? state.players.map((p) => this.playerLook(p.id)) : [];
    this.everyone = programme.kind === 'photo';
    // 後來的幾段，照那時候的樣子打扮；嬰兒車是台上的道具
    const then = programme.kind === 'story' ? programme.chapter : 0;
    const dressed = (id: GuestId): Look => ({ ...REGULARS[id].look, ...lookAfter(id, then), prop: undefined });
    const [first, second] = stars;
    const pair: [Look, Look] | null = first ? [dressed(first), second ? dressed(second) : this.playerLook(state.players[0]!.id)] : null;
    const staff = this.everyone ? [this.dressed('drink'), this.dressed('dessert')] : [];
    this.onStage = new Set([...stars, ...programme.crowd]);
    this.overlay.stage(true);
    this.later = [];
    this.theatre = new Theatre(scene, { pair, crowd: [...players, ...staff, ...looks(programme.crowd)], pets: this.everyone ? (state.shop.pets ?? []) : [], petWear: state.shop.petWear }, this.stage.layout, (at, height, icon) => this.overlay.cue(at, height, icon));
    this.scene.add(this.theatre.root);
    return this.theatre.ready;
  }

  /** 演下一拍；坐著的客人也一起反應 */
  cueScene(beat: Beat): void {
    this.theatre?.cue(beat, this.time);
    if (!beat.crowd) return;
    for (const [key, actor] of this.people) if (key.startsWith('c')) this.act(actor, beat.crowd, false, Math.random() * 0.6);
  }

  /** 主角走到定位了沒有 */
  get sceneSettled(): boolean {
    return this.theatre?.settled ?? true;
  }

  /** 馬上站到定位 */
  settleScene(): void {
    this.theatre?.settle();
  }

  closeScene(): void {
    const { theatre } = this;
    if (!theatre) return;
    this.theatre = null;
    this.scene.remove(theatre.root);
    theatre.dispose();
    this.overlay.stage(false);
    this.stage.layout.items.forEach((item, i) => (this.stage.furniture[i]!.root.visible = !item.away));
    for (const spots of this.stage.served) for (const spot of spots) spot.visible = true;
    for (const actor of this.people.values()) actor.person.visible = true;
    this.crew.mask(() => false);
    this.placeCamera();
  }

  /** 每一格：舞台上和擋在鏡頭前的東西先藏起來，鏡頭對著舞台 */
  private runScene(theatre: Theatre, state: GameState, dt: number): void {
    theatre.update(dt, this.time);
    const { items, tables } = this.stage.layout;
    items.forEach((item, i) => {
      // 標題畫面看得到比較前面，盆栽這種擋在大家前面的也先收起來
      const front = this.welcoming !== null && !KINDS[item.kind].flat && !KINDS[item.kind].mount && Math.abs(item.x - theatre.center.x) < 3.4 && item.y > theatre.center.y && item.y < theatre.center.y + 4.5;
      if (front || blocks(item, theatre.center.x)) this.stage.furniture[i]!.root.visible = false;
    });
    // 收起來的座位，桌上的餐點和坐著的客人也一起收
    const cleared = tables.map((t) => blocks(t, theatre.center.x));
    cleared.forEach((hidden, seat) => {
      if (!hidden) return;
      this.stage.dishes[seat]!.visible = false;
      for (const spot of this.stage.served[seat]!) spot.visible = false;
    });
    for (const [key, actor] of this.people) if (key.startsWith('p-')) actor.person.visible = false;
    for (const c of state.customers) {
      const actor = this.people.get(`c${state.day}-${c.id}`);
      const mate = this.mates.get(`c${state.day}-${c.id}`);
      if (mate) mate.visible = c.seat !== null && c.path.length === 0 ? !cleared[c.seat] : !theatre.covers(c);
      if (actor) actor.person.visible = !(c.guest && this.onStage.has(c.guest)) && (actor.free ? !theatre.covers(c) : !cleared[c.seat!]);
    }
    this.crew.mask(this.everyone ? () => true : (at) => theatre.covers(at));
    if (this.welcoming) {
      this.greetTitle(theatre);
      this.aimScene(0.12, 1.28, this.camera.aspect < 2.05 ? 0.42 : 0.37);
    } else this.aimScene(0, 1);
  }

  /** 演出的鏡頭：對著舞台；up 往上抬多少，back 退後幾倍，aside 是舞台往右讓半個畫面的幾成 */
  private aimScene(up: number, back: number, aside = 0): void {
    const { x, y, z, distance } = this.theatre!.shot(this.camera.aspect, Math.tan((FOV * Math.PI) / 360));
    const far = distance * back;
    const left = x - aside * far * Math.tan((FOV * Math.PI) / 360) * this.camera.aspect;
    this.camera.position.set(left, y + up + Math.sin(SCENE_PITCH) * far, z + Math.cos(SCENE_PITCH) * far);
    this.camera.lookAt(new THREE.Vector3(left, y + up, z));
    this.camera.near = 1;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  // ---------- 互動 ----------

  /** 讓一件互動家具動起來；正在動的就從頭開始。 */
  private play(index: number): void {
    const item = this.stage.layout.items[index];
    const kind = item && KINDS[item.kind].play;
    if (!kind) return;
    this.shows = this.shows.filter((s) => s.index !== index);
    this.shows.push({ index, kind, age: 0, icon: 0 });
  }

  private isMusicOn(): boolean {
    return this.band?.playing === true || this.shows.some(({ kind }) => kind === 'piano' || kind === 'jukebox' || kind === 'musicBox');
  }

  /** 叫寵物過來；回傳是哪一隻。 */
  callPet(index: number, player: Point): PetId | null {
    return this.crew.callPet(index, player);
  }

  greet(staff: StaffId): void {
    this.crew.greet(staff);
  }

  /** 摸摸、餵零食或丟球給寵物 */
  treatPet(index: number, treat: PetTreat, player: Point): void {
    this.crew.treatPet(index, treat, player);
  }

  private updateShows(dt: number): void {
    const { layout, furniture } = this.stage;
    for (const show of this.shows) {
      const item = layout.items[show.index]!;
      const object = furniture[show.index]!;
      const { seconds, icons, every } = SHOWS[show.kind];
      show.age += dt;
      putItem(object, item, decorOf(this.stage.shop));
      if (show.age >= seconds) continue;
      moveShow(object.root, item, show.kind, show.age / seconds, show.age);
      show.icon -= dt;
      if (show.icon > 0) continue;
      show.icon = every;
      const [x0, y0, x1, y1] = boxOf(item);
      const at = { x: x0 + Math.random() * (x1 - x0), y: (y0 + y1) / 2 };
      this.overlay.emote(at, KINDS[item.kind].height + object.root.position.y, icons[Math.floor(Math.random() * icons.length)]!);
    }
    this.shows = this.shows.filter((s) => s.age < SHOWS[s.kind].seconds);
  }

  /** 店外的小舞台和正在演奏的樂手 */
  private band: { id: PerformerId; root: THREE.Group; person: Person; playing: boolean; since: number; icon: number } | null = null;

  /** 現場演奏：台上有人彈，客人跟著搖；一首結束就鞠躬、大家鼓掌 */
  private updateBand(state: GameState, dt: number): void {
    const id = state.phase === 'open' && !this.arranging && !this.dreaming ? state.show : null;
    if (this.band && this.band.id !== id) {
      this.scene.remove(this.band.root);
      this.band.root.traverse((o) => o instanceof THREE.Mesh && o.parent === this.band!.root && o.geometry.dispose());
      this.band.person.dispose();
      this.band = null;
    }
    if (!id) return;
    const { face, hair, hairColor, play } = performer(id);
    if (!this.band) {
      const { solid: wood, lit } = bandStage(id);
      const person = shopPerson({ face, hair, body: 'vivi', costume: id, ...(hairColor && { hairColor }) });
      const root = new THREE.Group();
      root.add(wood.mesh(), new THREE.Mesh(lit.geometry(), BULBS), person);
      person.position.set(0, STAGE_TOP, -0.12);
      this.scene.add(root);
      this.band = { id, root, person, playing: false, since: this.time, icon: 0 };
    }
    const { band } = this;
    band.root.position.set(...bandAt(this.stage.layout));
    band.root.rotation.y = -0.35;
    band.root.scale.setScalar(0.92);
    const now = showNow(id, DAY_SECONDS - state.timeLeft);
    if (now.playing !== band.playing) {
      band.playing = now.playing;
      band.since = this.time;
      // 一首結束：坐著的客人和旁邊的店員鼓掌
      if (!now.playing && now.round >= 0) {
        for (const c of state.customers) {
          const actor = this.people.get(`c${state.day}-${c.id}`);
          if (actor && c.seat !== null && !c.angry && c.patience > 0.4) this.act(actor, 'clap', false, Math.random() * 0.7);
        }
        for (const icon of ['👏', '💗', '👏']) this.overlay.emote({ x: band.root.position.x + (Math.random() - 0.5), y: band.root.position.z }, 1.9 + Math.random() * 0.5, icon);
      }
    }
    if (now.playing && (band.icon -= dt) <= 0) {
      band.icon = 0.75;
      this.overlay.emote({ x: band.root.position.x + (Math.random() - 0.5) * 1.1, y: band.root.position.z }, 1.7 + Math.random() * 0.4, Math.random() < 0.6 ? '🎵' : '🎶');
    }
    const bowing = !now.playing && now.round >= 0 && this.time - band.since < 2;
    const greeting = !now.playing && !bowing && Math.sin(this.time * 0.8) > 0.3;
    band.person.animate(this.time, now.playing ? { act: play, mood: Math.sin(this.time * 0.7) > 0 ? 'happy' : 'smile', sway: true } : { act: bowing ? 'bow' : greeting ? 'wave' : undefined, mood: 'smile', talk: greeting, since: this.time - band.since });
  }

  /** 右邊人行道哪些位置（z）今天有小舞台或旅行商人；商人排在最後 */
  private outside(state: GameState): number[] {
    const show = state.phase === 'open' && state.show !== null && !this.stage.layout.terrace;
    return [...(show ? [PAVEMENT] : []), ...(isTraderDay(state.day) ? [show ? PAVEMENT - 2.3 : PAVEMENT] : [])];
  }

  /** 旅行商人的攤車：每週來一天，打烊後還在 */
  private trader: { root: THREE.Group; person: Person; pet: Pet; waved: number } | null = null;

  private updateTrader(state: GameState): void {
    if (!isTraderDay(state.day) || this.arranging || this.dreaming) {
      if (!this.trader) return;
      const { root, person } = this.trader;
      this.scene.remove(root);
      root.traverse((o) => o instanceof THREE.Mesh && !within(person, o) && o.geometry.dispose());
      person.dispose();
      this.trader = null;
      return;
    }
    if (!this.trader) {
      const { solid: wood, lit } = traderCart();
      const person = shopPerson({ face: 'boy', hair: 'boy', body: 'vivi', costume: 'trader', skin: 'wheat' });
      const pet = new Pet('alpaca');
      const root = new THREE.Group();
      root.add(wood.mesh(), new THREE.Mesh(lit.geometry(), BULBS), person, pet);
      person.position.set(-0.28, 0.02, 0.72);
      pet.position.set(0.5, 0.02, 0.78);
      pet.rotation.y = -0.45;
      pet.scale.setScalar(SHOP_SCALE);
      this.scene.add(root);
      this.trader = { root, person, pet, waved: -9 };
    }
    const { root, person, pet, waved } = this.trader;
    root.position.set(this.stage.layout.outer + 0.95, -0.3, this.outside(state).at(-1)!);
    root.rotation.y = -0.3;
    const greeting = this.time - waved < 2 || Math.sin(this.time * 0.55) > 0.72;
    person.animate(this.time, { act: greeting ? 'wave' : undefined, mood: greeting ? 'happy' : 'smile', sway: true });
    pet.animate(this.time, this.time - waved < 2 ? 'happy' : 'stand');
  }

  /** 店外有演奏、商人或節日擺設時，鏡頭拉遠一點點，小店面才不會被切到畫面外 */
  private visitors: [number, number, number][] = [];
  private showVisitors(festival: boolean): void {
    const { layout } = this.stage;
    const spots = [this.band && !layout.terrace ? this.band.root : null, this.trader?.root ?? null].flatMap((root): [number, number, number][] => (root ? [[root.position.x, 0, root.position.z]] : []));
    if (spots.length === 0 && festival) spots.push([layout.outer + 0.9, 0, PAVEMENT]);
    if (spots.join() === this.visitors.join() || this.theatre || this.seat) return;
    this.visitors = spots;
    this.frameRoom();
  }

  /** 點了商人：揮揮手、說一句話 */
  greetTrader(): string {
    if (this.trader) {
      this.trader.waved = this.time;
      const { x, z } = this.trader.root.position;
      for (const icon of ['👋', '🐪']) this.overlay.emote({ x: x + (Math.random() - 0.5) * 0.6, y: z + 0.4 }, 1.9 + Math.random() * 0.3, icon);
    }
    return GREETINGS[Math.floor(Math.random() * GREETINGS.length)]!;
  }

  /** 打烊時先把開店會用到的畫面程式（客人、水攤）準備好，開店那一下才不會卡 */
  warm(): void {
    this.renderer.compileAsync(this.scene, this.camera).catch(() => {});
    if (this.sample) return;
    // 膚色和自製髮型各有自己的畫法：留一個看不見的人用著，程式才不會被丟掉
    const sample = new THREE.Group();
    this.sample = sample;
    // 寵物的毛、玻璃和咬過的餐點也先準備好，第一次出現時才不會頓一下
    const ball = new Shape().ball(0.1, 0.1, 0.1, '#ffffff').geometry();
    for (const material of [fur, glass, eatenSample()]) {
      const mesh = new THREE.Mesh(ball, material);
      mesh.receiveShadow = material !== glass;
      sample.add(mesh);
    }
    void this.renderer.compileAsync(sample, this.camera, this.scene).catch(() => {});
    for (const look of [{ face: 'vivi', hair: 'braids', body: 'farmer', skin: 'wheat' }, { face: 'vivi', hair: 'vivi', body: 'vivi', skin: 'wheat' }] satisfies Look[]) {
      const person = new Person(look, 'shop');
      sample.add(person);
      void person.ready.then(() => this.renderer.compileAsync(sample, this.camera, this.scene)).catch(() => {});
    }
  }

  /** 店內座標加高度，換成螢幕座標（CSS 像素）。 */
  toScreen({ x, y }: Point, height = 0): Point {
    const v = new THREE.Vector3(x, height, y).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.width, y: ((1 - v.y) / 2) * this.height };
  }

  /** live 是 false 時（暫停），店裡的角色和家具都停住。 */
  draw(state: GameState, dt: number, live = true): void {
    if (this.stage.shop !== state.shop) this.setShop(state.shop);
    setFoodTiers(state.tiers);
    this.time += dt;
    stirTime(this.time);
    // 手機真的跑不動時，3D 才畫粗一點（文字和泡泡不受影響）
    if (this.sharp.tick(dt)) {
      this.renderer.setPixelRatio(this.sharp.ratio);
      this.renderer.setSize(this.width, this.height, false);
    }
    this.resize();
    if (this.isDressing || this.isBaking) {
      this.renderer.shadowMap.needsUpdate = true;
      (this.isBaking ? this.bakery! : this.dressing!).render(this.renderer, this.width, this.height, this.time);
      this.overlay.clear();
      return;
    }
    // 布置時用白天的光，才看得清楚；天氣和節日也先收起來。
    const today = dayInfo(state.day);
    if (state.dream !== this.dreaming) this.fallAsleep(state.dream);
    const calm = this.arranging || this.dreaming !== null;
    this.stage.place.root.visible = !this.dreamland;
    this.dreamland?.update(this.time);
    this.weather.set(calm ? 'sunny' : today.weather, calm ? null : today.festival, this.stage.layout, this.arranging ? null : state.theme, this.outside(state));
    const open = state.phase === 'open' && !this.arranging;
    const { theatre } = this;
    const closed = state.phase === 'closed' && !this.arranging;
    const progress = open ? 1 - state.timeLeft / DAY_SECONDS : null;
    this.nightfall(theatre ? Number(theatre.light !== 'day') : closed && !this.dreamland ? 1 : this.dreamland || progress === null ? 0 : darkAt(progress), dt, theatre !== null || this.dreaming !== null);
    if (theatre) this.lighting('sunny', theatre.light === 'day' ? 0.2 : null, theatre.light === 'dark');
    else this.lighting(calm ? 'sunny' : today.weather, this.dreamland ? 0.35 : closed ? 1 : progress, open && isBlackout(state));
    if (this.dreamland) this.dreamLight(this.dreamland);
    this.stage.ship.visible = state.phase === 'open' && state.party !== null && !this.arranging;
    if (live && !this.arranging) {
      this.crew.update(state, dt, this.time);
      this.updateShows(dt);
      this.updateBand(state, dt);
      this.updateTrader(state);
      this.showVisitors(!calm && today.festival !== null);
      this.weather.update(dt, this.time);
    }
    if (state.theme !== this.theme) {
      this.theme = state.theme;
      this.changeAll();
    }
    this.today = state.day;
    this.prepareGuests(state.day, dt);
    this.updatePeople(state, dt);
    this.updateDoor(dt);
    this.updateStreet(state, live ? dt : 0, today.weather === 'rain');
    if (this.later.length > 0) {
      const due = this.later.filter((l) => l.at <= this.time);
      this.later = this.later.filter((l) => l.at > this.time);
      for (const l of due) l.run();
    }
    this.updateThings(state, live ? dt : 0);
    if (theatre) this.runScene(theatre, state, live ? dt : 0);
    if (this.seat) this.aimSeat(live ? dt : 0);
    else if (closed && live && !theatre && (this.indoorsIn -= dt) <= 0) this.indoorsIn = this.inside().prepare() ? 5 : 0.35;
    // 正在轉、正在跳的家具不重算
    if (this.shows.length === 0) this.stage.grounding.update();
    this.shadowTurn = !this.shadowTurn;
    this.renderer.shadowMap.needsUpdate = this.shadowTurn;
    this.shoot();
    if (theatre || this.seat) this.overlay.drawScene(live ? dt : 0);
    else if (this.reveal?.show.covers) this.overlay.clear();
    else this.overlay.draw(state, dt, this.shadowTurn);
  }

  /** 畫店裡的樣子；人物要補光，試衣間那些不用 */
  private shoot(): void {
    // 位置先算好，影子才知道每個人站在哪裡
    this.scene.updateMatrixWorld();
    this.shades.update();
    fillLight(true);
    this.renderer.render(this.scene, this.camera);
    fillLight(false);
  }

  // ---------- 鏡頭與效能 ----------

  /** 畫面大小變了才要重量；每格都讀 clientWidth 會逼瀏覽器重排版面 */
  private sized = false;
  private readonly watcher = new ResizeObserver(() => (this.sized = false));

  private resize(): void {
    if (this.sized) return;
    const { clientWidth: w, clientHeight: h } = this.canvas;
    this.sized = !!w && !!h;
    if ((w === this.width && h === this.height) || !w || !h) return;
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(this.sharp.ratio);
    this.renderer.setSize(w, h, false);
    this.overlay.resize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.frameRoom();
  }

  /** 調整鏡頭距離和位置，讓能互動的東西都留在畫面內。 */
  private frameRoom(): void {
    const { yaw, pitch } = this.angles;
    const away = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const up = new THREE.Vector3().crossVectors(away, right);
    const { width, depth, outer, tables, items } = this.stage.layout;
    // 前面只要看到最前排的桌子、門口排隊的人和能玩的家具；再前面的空地板不用留，店看起來比較大。
    const front = Math.min(depth - 0.7, QUEUE[0]!.y + 0.9);
    const toys = items.filter((item) => KINDS[item.kind].play).map((item) => {
      const [x0, , x1, y1] = boxOf(item);
      return [(x0 + x1) / 2, 0, Math.min(depth - 0.3, y1)] as const;
    });
    const mustSee = [
      [0.2, 1.9, 1.4], [0.2, 0, front], [2.4, 3.6, 0], [width - 1.4, 3.4, 0], [width - 0.9, 0.7, 1.3],
      ...tables.flatMap((t) => [[t.x + 0.8, 0, t.y + 0.85], [t.x - 0.8, 0, t.y + 0.85]] as const),
      ...toys,
      ...(this.arranging ? [] : this.visitors.map(([x, , z]) => [x + 0.75, 0, z] as const)),
      ...(this.arranging ? ([[outer - 0.1, 0, depth - 0.1], [0.1, 0, depth - 0.1]] as const) : []),
    ] as const;
    // 布置時上方有工具列，多留一點空間。
    const top = this.arranging ? 0.72 : 0.91;
    // 下方留一條按鈕的高度，最前排的桌子才不會被蓋到
    const bottom = (this.arranging ? -0.95 : -0.86) + this.raise;
    const target = new THREE.Vector3(outer / 2, 0.5, depth / 2);
    let distance = 26;
    for (let i = 0; i < 24; i++) {
      this.camera.position.copy(target).addScaledVector(away, distance);
      this.camera.lookAt(target);
      this.camera.updateMatrixWorld(true);
      const points = mustSee.map((p) => new THREE.Vector3(...p).project(this.camera));
      const xs = points.map((p) => p.x);
      const ys = points.map((p) => p.y);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const halfHeight = Math.tan((FOV * Math.PI) / 360) * distance;
      target.addScaledVector(right, ((x0 + x1) / 2) * halfHeight * this.camera.aspect);
      target.addScaledVector(up, ((y0 + y1) / 2 - (top + bottom) / 2) * halfHeight);
      distance *= Math.max((x1 - x0) / 1.94, (y1 - y0) / (top - bottom)) * 0.5 + 0.5;
    }
    this.baseTarget.copy(target);
    this.baseDistance = distance;
    this.placeCamera();
  }

  /** 照自動對好的位置，加上玩家拖曳和縮放擺鏡頭；布置時不拖不縮 */
  private placeCamera(): void {
    const { yaw, pitch } = this.angles;
    const away = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const { outer: width, depth } = this.stage.layout;
    const free = !this.arranging;
    if (free && this.fixed) this.follow(this.fixed, away);
    // 中心不能拖出店外太遠
    this.pan.x = Math.max(-1 - this.baseTarget.x, Math.min(width + 1 - this.baseTarget.x, this.pan.x));
    this.pan.z = Math.max(-1 - this.baseTarget.z, Math.min(depth + 1 - this.baseTarget.z, this.pan.z));
    const target = new THREE.Vector3(this.baseTarget.x + (free ? this.pan.x : 0), this.baseTarget.y, this.baseTarget.z + (free ? this.pan.z : 0));
    const reach = this.baseDistance / (free ? this.zoom : 1);
    this.camera.position.copy(target).addScaledVector(away, reach);
    this.camera.lookAt(target);
    // 視野很小時鏡頭會拉得很遠，看得到的最遠距離也要跟著拉長；最近距離也跟著，貼得很近的兩個面才分得出前後
    this.camera.far = reach + 90;
    this.camera.near = this.seat ? 0.08 : Math.max(1, reach * 0.2);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  /** 把拖曳距離和縮放換算成鎖住的那個視角 */
  private follow({ x, y, z, distance }: ViewSpot, away: THREE.Vector3): void {
    // 沿著視線移動中心，畫面不會變；高度就能和自動對好的中心一樣
    const slide = (this.baseTarget.y - y) / away.y;
    this.pan = { x: x + away.x * slide - this.baseTarget.x, z: z + away.z * slide - this.baseTarget.z };
    this.zoom = this.baseDistance / Math.max(1, distance - slide);
  }

  get locked(): boolean {
    return this.fixed !== null;
  }

  /** 鎖住現在的視角（或上次記下的），回傳要記住的位置 */
  lock(spot?: ViewSpot): ViewSpot {
    this.fixed = spot ?? {
      x: this.baseTarget.x + this.pan.x,
      y: this.baseTarget.y,
      z: this.baseTarget.z + this.pan.z,
      distance: this.baseDistance / this.zoom,
    };
    this.placeCamera();
    return this.fixed;
  }

  unlock(): void {
    this.fixed = null;
  }

  /** 手指從 from 拖到 to：地板跟著手指走 */
  panBy(fromX: number, fromY: number, toX: number, toY: number): void {
    if (this.arranging || this.fixed) return;
    const a = this.floorAt(fromX, fromY);
    const b = this.floorAt(toX, toY);
    this.pan.x += a.x - b.x;
    this.pan.z += a.y - b.y;
    this.placeCamera();
  }

  /** 以螢幕上的某一點為中心放大（factor 大於 1）或縮小 */
  zoomBy(factor: number, clientX: number, clientY: number): void {
    if (this.arranging || this.fixed) return;
    const a = this.floorAt(clientX, clientY);
    this.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, this.zoom * factor));
    this.placeCamera();
    const b = this.floorAt(clientX, clientY);
    this.pan.x += a.x - b.x;
    this.pan.z += a.y - b.y;
    this.placeCamera();
  }

  /** 現在的鏡頭角度 */
  private get angles(): { yaw: number; pitch: number } {
    return this.arranging ? ARRANGE_VIEW : VIEW;
  }

  /** 坐下來看店：坐哪一桌、往哪裡看，k 從 0 到 1 是坐下的過程 */
  private seat: { index: number; who: string; treat: ItemId; yaw: number; pitch: number; k: number; bob: number } | null = null;

  private horizon: { sea: boolean; view: Horizon } | null = null;
  /** 坐下來才有的牆和天花板；換裝潢、擴建後重做 */
  private indoors: Indoors | null = null;
  private indoorsKey = '';
  /** 打烊後再過幾秒，趁空檔做下一塊 */
  private indoorsIn = 3;

  /** 坐到這一桌的椅子上，用客人的眼睛看店 */
  sitDown(index: number, who: string, treat: ItemId): void {
    const table = this.stage.layout.tables[index];
    if (!table) return;
    // 一開始看著桌子和吧台中間
    this.seat = { index, who, treat, yaw: [2.15, 0.45, -2.15, 2.8][facingOf(table)]!, pitch: -0.14, k: 0, bob: 0 };
    const { width, depth } = this.stage.layout;
    const sea = this.stage.shop.place === 'seaside';
    if (this.horizon?.sea !== sea) this.horizon = { sea, view: new Horizon(sea) };
    this.horizon.view.root.position.set(width / 2, 0, depth / 2);
    this.scene.add(this.horizon.view.root);
    this.inside();
    this.crew.sitWith(table);
    this.overlay.stage(false);
  }

  /** 這間店的前牆、右牆和天花板 */
  private inside(): Indoors {
    const { shell, layout, shop } = this.stage;
    if (!this.indoors || this.indoorsKey !== shell.key) {
      this.indoors?.dispose();
      this.indoors = new Indoors(layout, decorOf(shop), shell.room);
      this.indoorsKey = shell.key;
      this.scene.add(this.indoors.root);
    }
    return this.indoors;
  }

  /** 站起來，鏡頭回到原來的地方 */
  standUp(): void {
    if (!this.seat) return;
    const me = this.people.get(`p-${this.seat.who}`);
    if (me) me.person.visible = true;
    this.seat = null;
    if (this.horizon) this.scene.remove(this.horizon.view.root);
    this.indoors?.hide();
    this.stage.place.root.visible = true;
    this.crew.sitWith(null);
    this.camera.fov = FOV;
    this.placeCamera();
  }

  /** 坐著轉頭 */
  lookAround(dx: number, dy: number): void {
    if (!this.seat) return;
    const turn = ((SEAT_FOV * Math.PI) / 180 / Math.max(1, this.height)) * 1.15;
    this.seat.yaw += dx * turn;
    this.seat.pitch = Math.max(-0.75, Math.min(0.5, this.seat.pitch + dy * turn));
  }

  /** 坐著的時候點到哪隻寵物，就摸摸牠 */
  strokeAt(clientX: number, clientY: number): PetId | null {
    const { ray } = this.aim(clientX, clientY);
    let best = -1;
    let nearest = Infinity;
    this.crew.pets.forEach((p, i) => {
      const at = ray.intersectBox(new THREE.Box3(new THREE.Vector3(p.x - 0.35, 0, p.y - 0.35), new THREE.Vector3(p.x + 0.35, 0.85, p.y + 0.35)), new THREE.Vector3());
      const d = at ? at.distanceTo(ray.origin) : Infinity;
      if (d < nearest) [best, nearest] = [i, d];
    });
    return best < 0 ? null : this.crew.stroke(best);
  }

  /** 每一格：先從上面飛下來，坐好以後呼吸般輕輕晃 */
  private aimSeat(dt: number): void {
    const seat = this.seat!;
    const table = this.stage.layout.tables[seat.index];
    if (!table) return this.standUp();
    seat.k = Math.min(1, seat.k + dt / SEAT_SECONDS);
    seat.bob += dt;
    this.horizon?.view.update(this.time);
    const ease = 1 - (1 - seat.k) ** 3;
    const at = spotOn({ ...table, ...chair(table) }, 0.12, 0);
    const eye = new THREE.Vector3(at.x, SEAT_EYE + Math.sin(seat.bob * 1.3) * 0.006, at.y);
    const flat = Math.cos(seat.pitch);
    const look = new THREE.Vector3(eye.x + Math.sin(seat.yaw) * flat, eye.y + Math.sin(seat.pitch), eye.z + Math.cos(seat.yaw) * flat);
    this.camera.fov = FOV + (SEAT_FOV - FOV) * ease;
    this.placeCamera();
    if (seat.k < 1) {
      const from = this.camera.position.clone();
      const start = new THREE.Vector3(this.baseTarget.x + this.pan.x, this.baseTarget.y, this.baseTarget.z + this.pan.z);
      eye.lerpVectors(from, eye, ease);
      look.lerpVectors(start, look, ease);
    }
    this.camera.position.copy(eye);
    this.camera.lookAt(look);
    this.camera.updateMatrixWorld(true);
    this.indoors?.update(dt, eye.y < WALL - 0.15 && eye.x > 0 && eye.z < this.stage.layout.depth);
    // 牆都立好了，外面的街道就不用畫
    this.stage.place.root.visible = !this.indoors?.closed;
    const me = this.people.get(`p-${seat.who}`);
    if (me) me.person.visible = false;
  }

  /** 鏡頭回到自動對好的位置 */
  resetCamera(): void {
    this.pan = { x: 0, z: 0 };
    this.zoom = 1;
    this.placeCamera();
  }

  /** 玩家有沒有拖過或縮放過鏡頭 */
  /** 外送員已經停好車在店外等了 */
  get courierHere(): boolean {
    return this.stage.shell.courier.waiting;
  }

  get cameraMoved(): boolean {
    return Math.abs(this.zoom - 1) > 0.02 || Math.hypot(this.pan.x, this.pan.z) > 0.3;
  }

  /** 讓桌子和可以玩的家具都不會被這塊螢幕區域蓋到；必要時把店面往上縮一點。 */
  clearOf(rect: DOMRect): void {
    const { tables, items } = this.stage.layout;
    const spots = [
      ...tables.flatMap((t) => [-1, 0, 0.6].map((dx) => ({ x: spotOn(t, dx, 0).x, y: spotOn(t, dx, 0).y + 0.5 }))),
      ...items.filter((i) => !i.away && KINDS[i.kind].play).map((i) => ({ x: i.x, y: i.y })),
    ];
    const free = () =>
      spots.every((spot) => {
        const p = this.toScreen(spot, 0.2);
        return p.x < rect.left - 10 || p.x > rect.right + 10 || p.y < rect.top - 4;
      });
    // 用自動對好的畫面來量，量完再回到玩家拖曳、縮放或鎖住的視角
    const { pan, zoom, fixed } = this;
    Object.assign(this, { pan: { x: 0, z: 0 }, zoom: 1, fixed: null, raise: 0 });
    this.frameRoom();
    while (!free() && this.raise < 0.6) {
      this.raise += 0.03;
      this.frameRoom();
    }
    Object.assign(this, { pan, zoom, fixed });
    this.placeCamera();
  }

  /** 家具商店的商品圖 */
  photo(kind: ItemKind): string {
    return photoOf(kind, this.stage.place.theme);
  }

  /** 這款裝潢的樣子；拍的是最小的店 */
  decorPhoto(id: DecorId): string {
    return photoOfDecor(id);
  }

  petPhoto(id: PetId | GuestPetId, outfit?: PetOutfit, behind?: boolean): string {
    return photoOfPet(id, outfit, behind);
  }

  machinePhoto(machine: MachineId, gear?: GearId): string {
    return photoOfMachine(machine, gear);
  }

  signPhoto(brand: Brand): string {
    return photoOfSign(brand);
  }

  foodPhoto(item: ItemId, tier: Tier): string {
    return photoOfFood(item, tier);
  }

  warePhoto(ware: WareId): string {
    return photoOfWare(ware);
  }

  cupPhoto(cup: CupId, color: number): string {
    return photoOfCup(cup, color);
  }

  /** 拍一張現在店裡的樣子（不含泡泡和文字），縮小成 JPEG；給 aspect 就只留中間那一塊 */
  snapshot(width = 480, aspect = this.width / Math.max(1, this.height)): string {
    this.renderer.shadowMap.needsUpdate = true;
    this.shoot();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = Math.round(width / aspect);
    const full = this.canvas.width / Math.max(1, this.canvas.height);
    const w = this.canvas.width * Math.min(1, aspect / full);
    const h = this.canvas.height * Math.min(1, full / aspect);
    canvas.getContext('2d')!.drawImage(this.canvas, (this.canvas.width - w) / 2, (this.canvas.height - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  }

  /** 演出的照片：少拍一點地板，人才會在照片中間；全店大合照要退後一點，兩邊的人才不會被切掉 */
  scenePhoto(width: number, aspect: number, everyone: boolean): string {
    this.aimScene(everyone ? 0.4 : 0.46, everyone ? 1.2 : 1);
    const src = this.snapshot(width, aspect);
    this.aimScene(0, 1);
    return src;
  }

  /** 拍整間店：不管玩家怎麼拖曳縮放，都用自動對好的位置拍 */
  shopPhoto(width: number, aspect: number): string {
    const { pan, zoom } = this;
    this.pan = { x: 0, z: 0 };
    this.zoom = 1.12;
    this.placeCamera();
    const src = this.snapshot(width, aspect);
    this.pan = pan;
    this.zoom = zoom;
    this.placeCamera();
    return src;
  }

  goodsPhoto(id: GoodsId): string {
    return photoOfGoods(id);
  }

  /** 新手教學：指著要點的機器；null 就不指 */
  guide(machine: MachineId | null): void {
    this.overlay.guide = machine;
  }

  // ---------- 布置 ----------

  startArranging(on: boolean, shop: Shop, grid = true): void {
    this.settle();
    // 剛買的家具要先做出來，才能擺。
    if (this.stage.shop !== shop) this.setShop(shop);
    this.arranging = on;
    if (!on) this.overlay.plot = null;
    this.raise = 0;
    // 布置時寵物先躲起來、人員回吧台，才不會擋到家具。
    this.shows = [];
    this.crew.reset(this.stage.layout, shop.pets ?? [], shop.petWear);
    this.crew.show(!on);
    // 地上的格子等到要布置才畫
    if (on && !this.stage.grid) this.stage.zones.add((this.stage.grid = floorGrid(this.stage.layout)));
    this.stage.zones.visible = on && grid;
    this.outline.visible = false;
    this.frameRoom();
  }

  /** 照草稿移動家具；selected 那件腳下畫出範圍，綠色可以放、紅色不行。 */
  showItems(items: Item[], selected: number | null, ok: boolean): void {
    this.overlay.plot = this.arranging ? { ...this.stage.layout, items, tables: items.filter((i) => KINDS[i.kind].seat && !i.away) } : null;
    items.forEach((item, i) => putItem(this.stage.furniture[i]!, item, decorOf(this.stage.shop)));
    const item = selected === null ? null : items[selected]!;
    this.outline.visible = item !== null && !item.away;
    if (!item) return;
    const [x0, y0, x1, y1] = boxOf(item);
    const { mount, lift = 0, height } = KINDS[item.kind];
    if (mount === 'wall') {
      // 牆上的裝飾：範圍畫在牆面上
      this.outline.rotation.set(0, Math.PI / 2, 0);
      this.outline.position.set(0.04, lift + height / 2, (y0 + y1) / 2);
      this.outline.scale.set(y1 - y0, height, 1);
    } else {
      this.outline.rotation.set(-Math.PI / 2, 0, 0);
      this.outline.position.set((x0 + x1) / 2, lift + 0.045, (y0 + y1) / 2);
      this.outline.scale.set(x1 - x0, y1 - y0, 1);
    }
    this.outline.material.color!.set(ok ? '#35c25c' : '#ff2f4f');
  }

  /** 點到哪件家具；沒點到回傳 null。 */
  itemAt(items: Item[], clientX: number, clientY: number): number | null {
    const { ray } = this.aim(clientX, clientY);
    let best: number | null = null;
    let bestDistance = Infinity;
    items.forEach((item, i) => {
      if (item.away) return;
      const [x0, y0, x1, y1] = boxOf(item);
      const { lift = 0, height } = KINDS[item.kind];
      const at = ray.intersectBox(new THREE.Box3(new THREE.Vector3(x0, lift, y0), new THREE.Vector3(x1, lift + height, y1)), new THREE.Vector3());
      if (!at) return;
      const distance = Math.hypot(at.x - ray.origin.x, at.y - ray.origin.y, at.z - ray.origin.z);
      if (distance < bestDistance) [best, bestDistance] = [i, distance];
    });
    return best;
  }

  /** 螢幕上的點落在地板的哪裡 */
  floorAt(clientX: number, clientY: number): Point {
    const { origin, direction } = this.aim(clientX, clientY).ray;
    const t = -origin.y / direction.y;
    return { x: origin.x + direction.x * t, y: origin.z + direction.z * t };
  }

  private aim(clientX: number, clientY: number): THREE.Raycaster {
    const box = this.canvas.getBoundingClientRect();
    const point = new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2);
    this.ray.setFromCamera(point, this.camera);
    return this.ray;
  }

  /** 展示架上的扭蛋：轉到新的，有擺架子就重做店面 */
  setMinis(got: readonly MiniId[]): void {
    if (!setMinis(got)) return;
    forgetCases();
    this.models.forget((key) => key in CASES);
    if (this.stage.layout.items.some(({ kind, away }) => !away && kind in CASES)) this.setShop(this.stage.shop);
  }

  miniPhoto(id: MiniId): string {
    return photoOfMini(id);
  }

  capsulePhoto(): string {
    return photoOfCapsules();
  }

  /** 牆上的獎盃架：拿到新的獎才重做 */
  setAwards(places: AwardPlace[]): void {
    if (places.join() === this.awardPlaces.join()) return;
    this.awardPlaces = [...places];
    this.placeAwards(this.stage.layout);
  }

  private placeAwards(layout: Layout): void {
    this.scene.remove(this.awards);
    this.awards.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    this.awards = awardShelf(this.awardPlaces);
    // 掛在右邊空著的牆上，空間小就縮小一點
    const room = layout.width - 0.1 - wallEnd(layout);
    this.awards.position.set(layout.width - Math.min(2.3, 0.1 + room / 2), 1.95, 0.22);
    this.awards.scale.setScalar(Math.min(2.1, room / shelfWidth(this.awardPlaces.length)));
    this.scene.add(this.awards);
  }

  /** 現在天有多黑；第一次畫之前是 -1 */
  private dark = -1;
  private cut = false;
  /** 天色慢慢跟上該有的樣子：打烊後幾秒全黑、早上幾秒天亮；看劇情和作夢直接切換 */
  private nightfall(goal: number, dt: number, instant: boolean): void {
    if (this.dark < 0 || instant || this.cut) this.dark = goal;
    else {
      // 剛布置完回到晚上的店：馬上變回來
      const pace = goal > this.dark ? (goal === 1 && this.dark < 0.45 ? 2.5 : 0.11) : this.arranging ? 2.5 : 0.42;
      this.dark += Math.max(-pace * dt, Math.min(pace * dt, goal - this.dark));
    }
    this.cut = instant;
    DARK.value = this.dark;
  }

  private lighting(weather: Weather, progress: number | null, blackout: boolean): void {
    const { place, room } = this.stage;
    const { dark } = this;
    const night = dark > 0.8;
    // 天空先染上一點晚霞，再慢慢變深
    this.background.set(place.day).lerp(SUNSET, Math.sin(Math.min(1, dark / 0.8) * Math.PI) * 0.55).lerp(this.nightSky.set(place.night), ease(0.3, 1, dark));
    if (GRADE_ID !== 'now') {
      const [r, g, b] = gradeColor(GRADE, [this.background.r, this.background.g, this.background.b]);
      Object.assign(this.background, { r, g, b });
    }
    // 陰天、下雨和下雪的白天灰一點、暗一點。
    const grey = !night && (weather === 'rain' || weather === 'cloudy' || weather === 'snow');
    if (grey) {
      const mix = (weather === 'cloudy' ? 0.3 : 0.5) * (1 - ease(0.2, 0.8, dark));
      const { r, g, b } = this.background;
      Object.assign(this.background, { r: r * (1 - mix) + 0.55 * mix, g: g * (1 - mix) + 0.58 * mix, b: b * (1 - mix) + 0.64 * mix });
    }
    place.update(this.time, dark);
    const view = ease(0.25, 0.9, dark);
    room.views.day.visible = view < 1;
    room.views.night.visible = view > 0;
    if (view > 0) for (const pane of room.views.night.children) ((pane as THREE.Mesh).material as THREE.Material).opacity = view;
    this.sun.color.set(night ? '#8a90ff' : weather === 'hot' ? '#ffd08a' : grey ? '#dfe6f5' : '#ffe9c4');
    this.sun.intensity = night ? 0.85 : weather === 'hot' ? 2.7 : grey ? (weather === 'cloudy' ? 1.9 : 1.55) : 2.35;
    // 營業中太陽從右邊（早上）走到左邊（傍晚），早晚偏橘、中午最亮。
    if (!night && progress !== null) {
      const sun = sunAt(progress);
      const [r, g, b] = sun.color;
      this.sun.color.r *= r;
      this.sun.color.g *= g;
      this.sun.color.b *= b;
      this.sun.intensity *= sun.intensity / 2.35;
      // 位置大約一秒才動一小步：每格都動的話，影子的邊會細細地閃
      const spot = sunAt(Math.round(progress * SUN_STEPS) / SUN_STEPS);
      this.sun.position.set(this.sunBase.x - 6 * spot.side - 0.6, spot.height, this.sunBase.z);
    } else this.sun.position.set(this.sunBase.x + 6, 13, this.sunBase.z);
    // 太陽下山、月亮出來：兩邊都暗到看不出影子的時候才換位置
    if (dark > 0) this.sun.intensity *= night ? ease(0.8, 1, dark) : 1 - ease(0, 0.8, dark);
    this.sky.intensity = 0.8 - 0.35 * dark;
    this.sky.color.set('#f4ecff').lerp(DUSK, progress !== null ? duskAt(progress) * 0.8 * (1 - ease(0.4, 1, dark)) : 0);
    this.scene.environmentIntensity = 0.28 - 0.16 * dark;
    // 店裡的燈一盞一盞開
    this.lamps.forEach((lamp, i) => (lamp.intensity = 8 * ease(0.1 + i * 0.11, 0.2 + i * 0.11, dark)));
    // 停電：屋裡暗下來，只剩一點點暖光。
    if (blackout) {
      this.sun.intensity *= 0.3;
      this.sky.intensity *= 0.4;
      this.scene.environmentIntensity *= 0.35;
      for (const lamp of this.lamps) lamp.intensity = 2.5 + Math.sin(this.time * 9 + lamp.position.x) * 0.6;
    }
    // 招牌：閃兩下才亮起來
    const sign = ease(0.26, 0.34, dark) * (dark > 0.26 && dark < 0.34 && Math.sin(this.time * 23) > 0.2 ? 0.35 : 1);
    if (this.stage.sign.glow) this.stage.sign.glow.emissiveIntensity = 0.6 + 1.8 * sign;
    this.stage.shine.emissiveIntensity = 0.3 + 0.8 * sign;
    room.ember.emissiveIntensity = 1.3 + Math.sin(this.time * 7) * 0.25;
  }

  // ---------- 街上 ----------

  private readonly nightSky = new THREE.Color();
  private today = 0;
  private readonly street: Street;
  private readonly beach: Beach;
  /** 昨晚進了多少貨；外送單送出幾張、現在這張交了幾份 */
  private readonly errands = { day: -1, raws: 0, bought: 0, open: false, shipped: 0, order: '', done: 0 };

  /** 地上這一點現在在鏡頭裡嗎 */
  private readonly onScreen = ({ x, z }: { x: number; z: number }): boolean => {
    const at = this.probe.set(x, 0.6, z).project(this.camera);
    return Math.abs(at.x) < 1.1 && at.y > -1.3 && at.y < 1.12;
  };
  private readonly probe = new THREE.Vector3();

  private passerbyLook(seed: number, pair: PairId | null): ReturnType<Cast['look']> {
    const who = { id: seed, look: seed * 7, ...(pair && { mate: pair }) } as Customer;
    const { lead, mate, size } = this.guestLooks(who, this.today);
    const gait = gaitsOf(who, this.today, lead.costume);
    return { lead, mate, size, gait: gait.lead, mateGait: gait.mate };
  }

  /** 外送：把餐點交到外送員手上，拿齊了就騎走 */
  private passOrder(state: GameState, open: boolean): void {
    const { errands } = this;
    const { courier } = this.stage.shell;
    const { order, stats } = state;
    const key = open && !state.dream && order ? `${state.day}|${order.at}` : '';
    const done = key === errands.order && order ? order.done : key === '' && stats.shipped > errands.shipped ? errands.done + 1 : 0;
    if (errands.order !== '' && done > errands.done) {
      const to = courier.take(this.time);
      const { hand } = this.stage.layout;
      const host = [...this.people].filter(([id]) => id.startsWith('p-')).map(([, a]) => a).sort((a, b) => Math.hypot(a.x - hand.x, a.y - hand.y) - Math.hypot(b.x - hand.x, b.y - hand.y))[0];
      if (to && host && this.handed) this.handoffs.toss(`food:${this.handed}`, host.person.palm(), to, { seconds: 0.45, arc: 0.25, size: SHOP_SCALE });
    }
    courier.want(key || null, stats.shipped > errands.shipped);
    this.handed = order?.item ?? null;
    Object.assign(errands, { shipped: stats.shipped, order: key, done: key === '' ? 0 : done });
  }
  private handed: ItemId | null = null;

  /** 行人、外送員、送貨車、小鳥：只有畫面，布置、作夢、看劇情的時候都收起來 */
  private updateStreet(state: GameState, dt: number, rain: boolean): void {
    const { street, errands } = this;
    const { wild, deliveries, courier, arrivals } = this.stage.shell;
    const hidden = this.arranging || this.dreaming !== null || this.theatre !== null;
    street.root.visible = this.beach.root.visible = deliveries.people.visible = courier.people.visible = arrivals.people.visible = !hidden;
    const open = state.phase === 'open';
    // 打烊後買的原料，隔天早上送貨車載來
    const raws = RAW_IDS.reduce((sum, id) => sum + (state.pantry[id] ?? 0), 0);
    if (errands.day === -1) Object.assign(errands, { day: state.day, raws, open });
    if (raws > errands.raws && !(errands.open && open)) errands.bought += raws - errands.raws;
    if (open && !errands.open && errands.bought > 0) {
      deliveries.bring(1 + Number(errands.bought > 12) + Number(errands.bought > 30));
      errands.bought = 0;
    }
    Object.assign(errands, { raws, day: state.day, open });
    this.passOrder(state, open);
    if (hidden || dt <= 0) return;
    const night = !open;
    const how = { rain, night, strain: this.sharp.strain };
    street.update(state.day, how, this.beach.count + arrivals.count, this.time, dt, this.onScreen);
    this.beach.update(this.stage.place.walks, how, this.time, dt, this.onScreen);
    deliveries.update(this.time, dt, arrivals.busy || courier.busy);
    courier.update(this.time, dt, arrivals.busy || deliveries.busy);
    const clock = DAY_SECONDS - state.timeLeft;
    // 快打烊就不再有人來；衣服還沒準備好也先等一下
    const ready = open && !state.dream && state.timeLeft > LAST_ENTRY_SECONDS + 28 && this.styles.day !== '' && this.styles.todo.length === 0;
    const someone = (seed: number) => {
      const { lead, gait } = this.passerbyLook(seed, null);
      return { person: shopPerson(lead).walkLike(gait), gait, kit: kitOf(state.day, seed, lead.back !== undefined || lead.prop !== undefined || lead.costume !== undefined) };
    };
    arrivals.update(this.time, dt, street, { open: ready, rain, strain: how.strain, day: state.day, clock, fare: someone, passer: (seed) => someone(seed).person }, deliveries.busy || courier.busy);
    wild.update(dt, [...street.spots(), ...deliveries.spots(), ...courier.spots(), ...arrivals.spots()], this.dark > 0.45 || rain);
  }

  // ---------- 人物與餐點 ----------

  private actor(key: string, create: () => Person, at: Point): Actor {
    let actor = this.people.get(key);
    if (!actor) {
      actor = { person: create(), x: at.x, y: at.y, seen: true, state: '', patience: 1, chat: this.time + 2 + Math.random() * 6, flash: null, push: { x: 0, y: 0 }, speed: { x: 0, y: 0 }, size: 1, rank: key.startsWith('p-') ? 1000 : Math.random(), glance: null, tasted: '', raw: { x: at.x, y: at.y }, sidle: { x: 0, y: 0 }, free: true, chore: null, aside: 0, doing: null, admire: null, gaze: this.time + 3 + Math.random() * 9, duet: null, duetAt: this.time + 3 + Math.random() * 3, duets: 0, slide: 0, stack: { count: 0, since: 0 }, met: false, late: null, h: 0.03, sit: 0, sunk: 0, rising: 0, edge: { x: 0, y: 0 }, kit: null, unpacked: false, gait: 'steady', ordering: null, slip: null, slipped: false, petAt: this.time + 6 + Math.random() * 10, called: 0, lean: 0 };
      this.scene.add(actor.person);
      this.people.set(key, actor);
    }
    actor.seen = true;
    return actor;
  }

  private updatePeople(state: GameState, dt: number): void {
    for (const actor of this.people.values()) actor.seen = false;
    this.mates.begin();

    for (const c of state.customers) {
      // 每天的客人編號會重來，所以連同日期一起當名字。
      const key = `c${state.day}-${c.id}`;
      let kit: Kit | null = null;
      let gait: GaitId | null = null;
      const came = this.people.has(key) ? null : this.cameBy(c);
      const actor = this.actor(key, () => {
        if (came) {
          ({ kit, gait } = came);
          return came.person;
        }
        const look = c.guest ? this.regularLook(c.guest, state) : this.guestLook(c, state.day);
        // 背著東西、推著嬰兒車、拿拐杖的就不再提包包
        if (!this.dreaming) kit = kitOf(state.day, c.id, look.back !== undefined || look.prop !== undefined || look.costume !== undefined);
        gait = gaitsOf(c, state.day, look.costume).lead;
        return shopPerson(look).walkLike(gait);
      }, c);
      if (kit) actor.kit = kit;
      if (gait) actor.gait = gait;
      if (came) {
        // 搭車來的人就是這位客人：從現在站的地方接著走進來
        const { x, y, z } = came.person.position;
        actor.met = true;
        actor.late = came.steps.map((s) => ({ x: s.x, y: s.z }));
        [actor.x, actor.y, actor.h] = [x, z, y];
        actor.raw = { x, y: z };
        this.stage.shell.arrivals.hand(came.person, key);
      }
      const place = c.seat === null ? undefined : this.stage.layout.tables[c.seat];
      const seated = c.seat !== null && c.path.length === 0 && c.state !== 'leaving';
      const at = this.trail(actor, c, seated, place, dt);
      const sitting = actor.sit > 0;
      const down = actor.sit * actor.sit * (3 - 2 * actor.sit);
      actor.free = !sitting && actor.rising === 0;
      const duet = this.duetOf(c, actor, sitting && actor.sit >= 1, state);
      const across = place && stoolOf(place);
      // 和同伴互動的時候轉過去面對面
      const angle = duet && across && isFacing(duet) ? Math.atan2(across.x - c.x, across.y - c.y) : SIT_ANGLES[place ? facingOf(place) : 0]! + actor.lean;
      const walking = this.moveActor(actor, at, sitting || actor.rising > 0 || (seated && !actor.late) ? angle : c.state === 'shopping' ? this.shelfAngle(c) : 0.5 + actor.lean, dt);
      this.unpack(key, actor, place);
      const menu = this.menuOf(c, actor);
      const cuddle = this.cuddleOf(key, c, actor, walking, place, duet !== null || menu !== null || actor.slip !== null, angle, dt);
      const admire = duet || menu || cuddle || actor.slip || actor.sit < 1 && sitting ? null : this.admiring(c, actor, state, walking);
      const sight = admire ? { x: admire.at.x, y: admire.at.height, z: admire.at.y } : this.guestSight(c, state);
      const mine = duet && duetPart(duet, 'a', this.time);
      const pose: Pose = { ...this.guestPose(c, actor, walking), look: sight, ...(admire && this.admirePose(admire, actor)), ...(mine && { act: undefined, meal: null, savour: null, sway: false, mood: mine.mood, talk: mine.talk === true, mime: { id: duet.id, frame: mine } }) };
      // 坐下、站起來的時候手扶著桌子，不做別的事；站好了拍拍衣服
      if (sitting && actor.sit < 1) Object.assign(pose, { act: undefined, meal: null, savour: null, chore: null, gesture: null, sway: false, talk: false } satisfies Pose);
      else if (actor.rising > 0 && !c.angry && c.id % 2) Object.assign(pose, { act: undefined, mood: 'smile', chore: { id: 'dustOff', t: actor.rising - RISE } } satisfies Pose);
      if (menu && !(pose.act && menu.act === 'call' && actor.flash && actor.flash.until > this.time)) Object.assign(pose, this.menuPose(menu, pose));
      if (cuddle) Object.assign(pose, cuddle);
      const handle = walking && !pose.act && !actor.person.across ? this.doorGrip(actor, c.mate !== undefined) : null;
      if (handle) pose.grip = handle.grip;
      const slip = duet || menu || admire || cuddle ? null : this.slipOf(c, actor, walking, state);
      if (slip) Object.assign(pose, slip);
      const restless = !c.angry && (c.state === 'ready' || c.state === 'waiting') ? Math.max(0, 0.5 - c.patience) * 2 : 0;
      if (sitting) {
        pose.posture ??= postureOf(actor.gait, c.id, this.time, restless);
        pose.flip = place !== undefined && facingOf(place) === 2;
      }
      const settled = actor.sit >= 1 && actor.rising === 0 && !pose.act && !pose.meal && !pose.savour && !pose.gesture;
      actor.slide += ((mine?.slide ?? (!settled ? 0 : menu ? 0.14 : cuddle ? (pose.posture === 'lap' ? 0 : 0.2) : pose.mime ? 0.05 : postureSlide(pose.posture!))) - actor.slide) * Math.min(1, dt * (mine ? 14 : 5));
      if (sitting) pose.sit = down;
      actor.person.animate(this.time, {
        walking,
        sitting,
        headTurn: duet || actor.sit < 1 ? 0 : sitting ? Math.max(-0.6, Math.min(0.6, this.angles.yaw - angle)) : 0,
        ...pose,
        look: walking ? (handle?.look ?? this.passing(actor)) : cuddle?.look ? cuddle.look : slip || menu?.act === 'read' ? null : pose.posture === 'crane' && !pose.act ? { x: this.stage.layout.stations.drink.center, y: 1.1, z: COUNTER_Y } : (sight ?? (c.mate && sitting ? this.mateSight(c) : null)),
      });
      // 推嬰兒車的媽媽坐下來，寶寶就坐在對面
      const { across: seat } = actor.person;
      const table = sitting && seat ? this.stage.layout.tables[c.seat!] : undefined;
      if (seat && table) {
        const at = stoolOf(table);
        actor.person.updateMatrixWorld();
        seat.position.copy(actor.person.worldToLocal(new THREE.Vector3(at.x, STOOL_HEIGHT, at.y)));
        seat.rotation.y = BABY_ANGLES[facingOf(table)]! - actor.person.rotation.y;
      }
      if (c.mate) {
        const create = () => {
          const gait = gaitsOf(c, state.day, undefined).mate;
          if (c.mate === 'story') return { look: this.regularLook(partnerOf(c.guest!)!.partner, state), size: 1, gait };
          const { mate: look, size } = this.guestLooks(c, state.day);
          return { look, size, gait };
        };
        this.mates.step(key, c, { x: actor.x + actor.push.x, y: actor.y + actor.push.y }, create, pose, this.stage.layout, this.time, dt, duet, this.stage.place.walks.floor, actor.late !== null || actor.rising > 0, menu?.act === 'read' ? { id: decorOf(state.shop), t: menu.t } : null);
      }
    }
    this.crew.partGone(this.people);
    this.press(state, dt);
    this.mates.end(this.time, dt, DOOR);

    this.updateCake(state, dt);
    for (const p of state.players) {
      const actor = this.actor(`p-${p.id}`, () => shopPerson(this.playerLook(p.id)).walkLike(p.id === HELPER ? 'bounce' : 'steady'), p);
      // 打烊後的店員自己在店裡逛，位置由 crew 決定。
      const stroll = p.id === HELPER && state.phase === 'closed' ? this.crew.staff.find((s) => s.id === 'helper' && s.out) : undefined;
      const chore = this.choreOf(p, actor, state);
      const walking = this.moveActor(actor, stroll ?? p, stroll ? stroll.angle : chore?.side ? SIDE_ANGLE : (chore?.aim ?? this.playerAngle(p)), dt);
      const piled = this.pileOf(p, actor, chore, walking);
      const carrying = p.hands.length > 0 || piled;
      const task = p.busy > 0 ? p.tasks[0] : undefined;
      const flash = actor.flash && actor.flash.until > this.time && (actor.flash.from ?? 0) <= this.time ? actor.flash : null;
      const hello = stroll !== undefined && stroll.hello > 0;
      const dance = !walking && !task && !chore && this.isMusicOn();
      actor.aside += ((chore?.side === 'machine' && !walking ? SIDE_STEP : 0) - actor.aside) * Math.min(1, dt * 7);
      actor.person.carry(p.hands);
      const act = carrying ? 'carry' : hello ? 'wave' : flash?.mine && !walking ? flash.act : task?.kind === 'play' ? this.playAct(task.item) : task?.kind === 'fix' && state.incident && FIX_ACTS[state.incident.id] ? FIX_ACTS[state.incident.id] : task && task.kind !== 'walk' ? 'work' : walking ? undefined : (flash?.act ?? stroll?.act ?? (dance ? 'dance' : undefined));
      const mood = flash?.mood ?? (task?.kind === 'play' ? 'happy' : hello || carrying || dance || (p.id !== HELPER && this.crew.isPetNear(p)) ? 'smile' : (stroll?.mood ?? 'calm'));
      const doing = chore && !walking && !(flash?.mine && flash.act) ? { id: chore.id, t: this.time - chore.from } : null;
      actor.doing = doing;
      const look = flash?.mine ? null : ((walking ? this.passing(actor) : null) ?? this.playerSight(p, state, walking));
      actor.person.animate(this.time, { walking, act: doing ? undefined : act, chore: doing, look: doing && doing.id !== 'note' ? null : look, mood: doing && mood === 'calm' ? 'smile' : mood, talk: hello, since: flash?.from !== undefined ? this.time - flash.from : flash ? undefined : stroll?.since });
    }

    for (const [key, actor] of [...this.people]) {
      if (!actor.seen && !this.toStreet(key, actor)) this.removeActor(key);
    }
    this.stage.belongings.keep(new Set(this.people.keys()));
    this.makeWay(dt);
  }

  /** 畫面上的客人走在規則後面一小段：從街上走過來、慢慢坐下、站起來再走，沿著一樣的路跟上去。
      回傳這一格該在的位置 */
  private trail(actor: Actor, c: Customer, seated: boolean, place: Item | undefined, dt: number): Point {
    const { walks } = this.stage.place;
    if (!actor.met) {
      actor.met = true;
      if (seated) actor.sit = 1;
      else if (c.state !== 'leaving' && far(c, DOOR) < 1 && !this.dreaming && !this.arranging) {
        // 剛到：從街上走過來，最後一點是門口
        const route = walks.into[c.id % walks.into.length]!.map(({ x, z }) => ({ x, y: z }));
        let long = 0;
        const steps: Point[] = [];
        for (let i = route.length - 1; i > 0 && long < WALK_UP; i--) {
          const [b, a] = [route[i]!, route[i - 1]!];
          const d = far(a, b);
          const k = Math.min(1, (WALK_UP - long) / d);
          steps.unshift(b);
          long += d;
          if (long >= WALK_UP || i === 1) steps.unshift({ x: b.x + (a.x - b.x) * k, y: b.y + (a.y - b.y) * k });
        }
        const start = steps.shift()!;
        actor.late = steps;
        actor.x = actor.raw.x = start.x;
        actor.y = actor.raw.y = start.y;
        actor.h = walks.floor(start.x, start.y);
      }
    }
    if (c.state === 'leaving' && actor.sit > 0 && actor.rising === 0) {
      actor.rising = 0.0001;
      actor.late = [];
    }
    if (actor.late) {
      const last = actor.late.at(-1) ?? actor.raw;
      if (far(last, c) > 0.12) actor.late.push({ x: c.x, y: c.y });
    }
    let at: Point = c;
    if (actor.rising > 0) {
      actor.rising += dt;
      actor.sit = Math.max(0, 1 - actor.rising / RISE);
      at = { x: actor.x, y: actor.y };
      if (actor.rising > (c.angry ? RISE + 0.05 : RISE + 0.75)) actor.rising = 0;
    } else if (actor.late) {
      let left = CATCH_UP * dt;
      // 從上一格「該在的位置」往前走；畫面上的位置是慢慢跟過去的，拿它來算會越走越慢
      at = { ...actor.raw };
      while (left > 0 && actor.late.length > 0) {
        const next = actor.late[0]!;
        const d = far(at, next);
        if (d <= left) {
          at = next;
          actor.late.shift();
        } else at = { x: at.x + ((next.x - at.x) / d) * left, y: at.y + ((next.y - at.y) / d) * left };
        left -= d;
      }
      if (actor.late.length === 0 && far(at, c) < 0.2) actor.late = null;
    }
    if (seated && !actor.late && actor.rising === 0) {
      actor.sit = Math.min(1, actor.sit + dt / SIT);
      if (actor.sit >= 1) actor.sunk += dt;
    } else if (actor.rising === 0) actor.sit = 0;
    if (actor.sit < 1) actor.sunk = 0;
    // 還沒坐下時站在座位前面，不會穿過沙發
    actor.edge = { x: 0, y: 0 };
    if (place) {
      const seat = chair(place);
      const near = 1 - far(actor, seat) / 1.25;
      if (near > 0) {
        const front = spotOn(place, CHAIR_FRONT, 0);
        const back = spotOn(place, CHAIR_FRONT - 0.13, 0);
        const down = actor.sit * actor.sit * (3 - 2 * actor.sit);
        // 餐椅拉開的時候，人跟著椅子往後
        const pulled = isDining(place) ? pullOf(actor.sit) * down : 0;
        actor.edge = { x: (front.x - seat.x) * near * (1 - down) + (back.x - front.x) * pulled, y: (front.y - seat.y) * near * (1 - down) + (back.y - front.y) * pulled };
      }
    }
    return at;
  }

  /** 坐好了把包包、外套、手機放下；站起來的時候再收回手上 */
  private unpack(key: string, actor: Actor, place: Item | undefined): void {
    const { kit, person } = actor;
    if (!kit) return;
    const { belongings, layout, furniture } = this.stage;
    if (place && actor.sit >= 1 && actor.rising === 0 && !actor.unpacked) {
      actor.unpacked = true;
      belongings.settle(key, kit, place, furniture[layout.items.indexOf(place)]!.root, TABLE_TOP, person.palm(), this.handoffs);
    } else if (actor.unpacked && actor.rising > RISE * 0.7) {
      actor.unpacked = false;
      belongings.gather(key, person.palm(), this.handoffs, false);
    }
    person.sling(actor.unpacked || actor.rising > 0 ? null : kit.bag);
  }

  /** 椅墊凹下去、椅子拉開、有人擦過去的盆栽晃一晃 */
  private press(state: GameState, dt: number): void {
    const { layout, furniture, batch, leafy } = this.stage;
    const feels = layout.tables.map((): [number, number, number, number] => [0, 0, 0, 0]);
    for (const c of state.customers) {
      const key = `c${state.day}-${c.id}`;
      const feel = c.seat === null ? undefined : feels[c.seat];
      const actor = this.people.get(key);
      if (!feel || !actor || (actor.sit === 0 && c.state === 'leaving')) continue;
      const dining = isDining(layout.tables[c.seat!]!);
      const dent = (s: number, sunk: number) => DENT * s * s * (3 - 2 * s) + (sunk > 0 && sunk < 1 ? Math.exp(-sunk * 5) * Math.sin(sunk * 15) * 0.02 : 0);
      if (actor.sit > 0) feel[0] = Math.max(0, dent(actor.sit, actor.sunk)) + (dining ? Math.round(pullOf(actor.sit) * 130) : 0);
      const mate = c.mate ? this.mates.sitOf(key) : 0;
      if (mate > 0) {
        feel[1] = dent(mate, 0);
        feel[2] = pullOf(mate) * (dining ? -0.16 : 0.16);
      }
    }
    layout.tables.forEach((table, i) => batch.touch(furniture[layout.items.indexOf(table)]!.root, feels[i]!));
    for (const plant of leafy) {
      let brushed = false;
      for (const { x, y, speed } of this.people.values()) brushed ||= Math.abs(x - plant.at.x) < plant.reach && Math.abs(y - plant.at.y) < plant.reach && Math.abs(speed.x) + Math.abs(speed.y) > 0.8;
      plant.shake = brushed ? Math.min(1, plant.shake + dt * 6) : Math.max(0, plant.shake - dt * 0.8);
      batch.touch(plant.root, [0, 0, 0, plant.shake * plant.shake * 1.6]);
    }
  }

  /** 剛到門口的一般客人，如果有人搭車來了正要進門，就是那個人 */
  private cameBy(c: Customer): ReturnType<Street['claim']> {
    if (c.guest || c.special || c.local || c.mate || c.pet || c.state === 'leaving' || c.seat !== null || far(c, DOOR) > 1 || this.dreaming || this.arranging || this.theatre) return null;
    return this.street.claim();
  }

  /** 走出店門的客人交給街上接手，沿著人行道走遠；回傳有沒有人接 */
  private toStreet(key: string, actor: Actor): boolean {
    const cake = key.startsWith('cake');
    const { arrivals } = this.stage.shell;
    // 騎腳踏車來的，走回去牽車
    const rides = arrivals.owns(key);
    if (this.arranging || this.dreaming || this.theatre || key.startsWith('p-') || (!cake && actor.state !== 'leaving') || far(actor.late?.at(-1) ?? actor.raw, DOOR) > 0.6 || (!this.street.hasRoom && !rides)) return false;
    const id = key.slice(1);
    const { person, kit, late } = actor;
    const angry = actor.flash?.mood === 'angry';
    this.street.adopt(person, (late ?? []).map(({ x, y }) => ({ x, z: y })), {
      mate: this.mates.release(key),
      pet: this.crew.releasePet(id),
      bag: actor.unpacked ? null : (kit?.bag ?? null),
      mood: angry ? 'pout' : 'happy',
      speed: rides ? 1.95 : 1.5,
      ...(cake && { grip: CAKE_GRIP }),
      ...(rides && { back: arrivals.back(), done: (rider: Person) => arrivals.collect(key, rider) }),
    });
    this.people.delete(key);
    return true;
  }

  /** 有人走近就開門，走過去以後自己盪回來 */
  private updateDoor(dt: number): void {
    const near = ({ x, y }: Point): boolean => Math.abs(x) < 2.6 && Math.abs(y - DOOR.y) < 1.1;
    const walkers: Walker[] = [];
    for (const actor of this.people.values()) if (actor.person.visible && near(actor)) walkers.push({ x: actor.x, z: actor.y - DOOR.y, way: Math.abs(actor.speed.x) > 0.35 ? Math.sign(actor.speed.x) : 0 });
    for (const m of this.mates.afoot) if (near(m)) walkers.push({ x: m.x, z: m.y - DOOR.y, way: Math.abs(Math.sin(m.heading)) > 0.4 ? Math.sign(Math.sin(m.heading)) : 0 });
    if (this.stage.shell.door.update(dt, walkers, this.time) !== 'opened') return;
    // 魔法門：打開的時候冒幾顆星星
    [0, 0.12, 0.26].forEach((delay, i) => this.later.push({ at: this.time + delay, run: () => this.overlay.emote({ x: 0.1, y: DOOR.y - 0.5 + i * 0.5 }, 1.2 + (i % 2) * 0.6, '✨') }));
  }

  /** 過門的時候手要做什麼：推門、撥開珠簾；後面還有人就回頭扶著門 */
  private doorGrip(actor: Actor, together: boolean): { grip: Grip; look?: Sight } | null {
    const { x, y, speed } = actor;
    const { touch } = this.stage.shell.door;
    if (!touch || Math.abs(y - DOOR.y) > 0.5 || Math.abs(speed.x) < 0.5) return null;
    const enters = speed.x > 0;
    const gone = enters ? x : -x;
    if (touch === 'part') return gone > -0.75 && gone < 0.35 ? { grip: { id: 'part', left: [0.2, 0.98, 0.26], right: [-0.2, 0.98, 0.26] } } : null;
    // 靠牆那一邊的手推門；拉門是往旁邊撥
    if (gone > -0.95 && gone < 0.05) {
      if (touch === 'slide') return { grip: { id: 'slide', left: [0.3, 0.74, 0.16] } };
      return { grip: { id: 'push', left: [0.1, 0.76, 0.3], right: [-0.1, 0.76, 0.3] } };
    }
    if (gone < 0.05 || gone > 1.15) return null;
    let follower: Point | null = together ? { x: x - Math.sign(speed.x) * 0.9, y } : null;
    for (const other of this.people.values()) if (other !== actor && Math.abs(other.y - DOOR.y) < 0.9 && (other.x - x) * speed.x < 0 && Math.abs(other.x - x) < 1.9 && other.speed.x * speed.x > 0) follower = other;
    return follower && { grip: { id: 'hold', [enters ? 'left' : 'right']: [enters ? 0.35 : -0.35, 0.8, -0.06] }, look: { x: follower.x, y: EYE_HEIGHT, z: follower.y } };
  }

  /** 走路時互相讓路，站在一起的人也往兩邊讓開，才不會疊成一個人 */
  private makeWay(dt: number): void {
    const list = [...this.people.values()];
    const hurdles: Hurdle[] = [];
    for (const { x, y, bed } of this.crew.pets) if (!bed?.on) hurdles.push({ x, y, size: 0.7 });
    for (const s of this.crew.staff) if (s.person?.visible && s.y > COUNTER_Y + 0.4) hurdles.push({ x: s.x, y: s.y, size: 1 });
    const before = list.map(({ push }) => ({ ...push }));
    giveWay(list, hurdles, this.stage.layout.nav, this.time, dt);
    list.forEach((actor, i) => {
      actor.sidle = { x: actor.push.x - before[i]!.x, y: actor.push.y - before[i]!.y };
      const { slide } = actor;
      actor.person.position.x = actor.x + actor.push.x + actor.aside + actor.edge.x + (slide && Math.sin(actor.person.rotation.y) * slide);
      actor.person.position.z = actor.y + actor.push.y + actor.edge.y + (slide && Math.cos(actor.person.rotation.y) * slide);
    });
  }

  /** 擦身而過的時候看對方一眼 */
  private passing({ glance }: Actor): Sight | null {
    return glance && glance.until > this.time ? { x: glance.at.x, y: EYE_HEIGHT, z: glance.at.y } : null;
  }

  /** 先做好今天客人會穿的衣服，一次一套，不要擠在同一格 */
  private styles: { day: string; todo: (() => Promise<void>)[]; wait: number } = { day: '', todo: [], wait: 0 };

  private prepareGuests(day: number, dt: number): void {
    const { styles, theme: id, dreaming } = this;
    const today = `${day}|${id}|${dreaming}`;
    if (styles.day !== today && dreaming) this.styles = { day: today, todo: dream(dreaming).guests.map((who) => () => prepareCostume(who)), wait: 0 };
    else if (styles.day !== today) {
      const todo = [...this.facesOn(day).flatMap((face) => (isNewFace(face) ? [() => prepareFace(face)] : [])), ...[...wigsOf(day, false), ...wigsOf(day, true)].map((wig) => () => prepareWig(wig)), ...[...(id ? themeStyles(id) : stylesOf(day)), schoolStyle(day)].map(({ body, color }) => () => prepareOutfit(body, color, buildOf(day, body))), ...AVATARS.map((name) => () => prepareBody(name, buildOf(day, name))), ...[...localsOf(decorOf(this.stage.shop)), ...folksOf(day)].map((id) => () => prepareCostume(id)), ...VISITING_PET_IDS.map((id) => () => preparePet(id))];
      this.styles = { day: today, todo, wait: 1 };
    } else if (styles.todo.length > 0 && (styles.wait -= dt) <= 0) {
      styles.wait = 0.4;
      void styles.todo.shift()!().catch(() => {});
    }
  }

  /** 熟客固定的樣子；故事走到後來會有一點改變 */
  private regularLook(guest: GuestId, state: GameState): Look {
    const link = partnerOf(guest);
    const look: Look = { ...REGULARS[guest].look, ...(link && lookAfter(guest, state.stories[link.story] ?? 0)) };
    const seed = GUEST_IDS.indexOf(guest);
    return this.theme ? themeLook(this.theme, look, (salt) => dayRandom(state.day * 100 + seed, 920 + salt), 'hat') : look;
  }

  /** 客人的長相避開店裡的人；髮型、衣服和配件每位都不一樣。 */
  private guestLook(customer: Customer, day: number): Look {
    return this.guestLooks(customer, day).lead;
  }

  /** 結伴來的還有同伴的打扮 */
  private guestLooks(customer: Customer, day: number): { lead: Look; mate: Look; size: number } {
    if (this.dreaming) {
      const { guests } = dream(this.dreaming);
      const look: Look = { face: 'vivi', hair: 'vivi', body: 'vivi', costume: guests[customer.id % guests.length]! };
      return { lead: look, mate: look, size: 1 };
    }
    const looks = this.plainLooks(customer, day);
    const { theme } = this;
    if (!theme) return looks;
    const { id, mate, special, local } = customer;
    const how = (look: Look) => (look.costume || special || local ? 'back' : mate === 'school' ? 'hat' : 'all');
    const roll = (who: number) => (salt: number) => dayRandom(day * 1000 + id + who, 900 + salt);
    // 情侶和雙胞胎戴一樣的
    const other = mate === 'couple' || mate === 'twins' ? 0 : 5000;
    const changed = (look: Look, who: number) => shaped(themeLook(theme, look, roll(who), how(look)), day);
    return { lead: changed(looks.lead, 0), mate: changed(looks.mate, other), size: looks.size };
  }

  private facesOn(day: number): FaceId[] {
    if (this.faces.day !== day) this.faces = { day, list: facesOf(day, Object.values(this.looks).map((look) => look.face)) };
    return this.faces.list;
  }

  private plainLooks({ id, look, special, local, mate }: Customer, day: number): { lead: Look; mate: Look; size: number } {
    // 人物檔在背景下載；還沒下載好的長相先不用，客人才不會晚一步才出現。
    const all = this.facesOn(day);
    const ready = all.filter(isLoaded);
    const guests = ready.length > 0 ? ready : all;
    const face = guests[look % guests.length]!;
    const models = AVATARS.filter(isLoaded);
    const dressed = passerby(day, id, face, models);
    const head: Omit<Look, 'body'> = { face, hair: dressed.hair, hairColor: dressed.hairColor, skin: dressed.skin };
    // 各種年紀和體型的客人；帶小孩來的有時是爺爺奶奶
    const folk = special || local ? null : mate === 'family' ? elderOf(day, id) : mate ? null : folkOf(day, id);
    const folkLook = (who: FolkId): Look => {
      const { hair, hairColor }: Folk = FOLKS[who];
      return { face, hair: isLoaded(hair) ? hair : dressed.hair, ...(hairColor && { hairColor }), skin: dressed.skin, body: 'vivi', costume: who };
    };
    if (folk && !mate) return { lead: folkLook(folk), mate: dressed, size: 1 };
    if (mate) return pairLooks(mate, day, id, folk ? folkLook(folk) : dressed, guests[(look + 1 + (id % Math.max(1, guests.length - 1))) % guests.length]!, models);
    // 特別客人和場景專屬客人穿戴固定的衣服和配件，一眼就認得出來。
    const lead: Look = special ? { ...head, ...SPECIALS[special].look } : local ? { ...head, ...(!LONG_HAIR.includes(local) && { hair: SHORT_HAIRS.filter(isLoaded)[id % 2] ?? 'vivi' }), body: 'vivi', costume: local } : dressed;
    return { lead, mate: lead, size: 1 };
  }

  private playAct(item: number): Act {
    const kind = KINDS[this.stage.layout.items[item]!.kind].play;
    return kind === 'piano' || kind === 'jukebox' || kind === 'musicBox' ? 'work' : 'cheer';
  }

  /** 玩家和店員手上在忙什麼。規則裡只要零點幾秒，畫面上多做一下才看得清楚；一走開就停 */
  private choreOf(p: Player, actor: Actor, state: GameState): Chore | null {
    const { time } = this;
    // 走路時下一格的位置會變；手上端著東西就不做
    const moving = Math.hypot(p.x - actor.raw.x, p.y - actor.raw.y) > 0.001;
    if (moving || p.hands.length > 0) return (actor.chore = null);
    const task = p.busy > 0 ? p.tasks[0] : undefined;
    const start = (key: string, id: ChoreId, side: Chore['side'], seconds: number, seat?: number) => {
      if (actor.chore?.key === key && time < actor.chore.until) return;
      const table = seat === undefined ? undefined : this.stage.layout.tables[seat];
      actor.chore = { id, key, from: time, until: time + seconds, side, ...(table && { aim: Math.atan2(table.x - p.x, table.y - p.y) }) };
    };
    if (task?.kind === 'start') start(`start|${task.machine}`, startChore(task.machine), 'machine', 1.6);
    else if (task?.kind === 'collect') start(`collect|${task.machine}`, collectChore(task.machine, state.machines[task.machine]?.recipe ?? 0), 'machine', 1.4);
    else if (task?.kind === 'make') start(`make|${task.item}`, counterChore(task.item), 'counter', 1.6);
    else if (task?.kind === 'table' && state.dirty[task.seat]) start(`wipe|${task.seat}`, 'clear', null, 1.05, task.seat);
    else if (task?.kind === 'table' && state.customers.some((c) => c.seat === task.seat && c.state === 'ready')) start(`note|${task.seat}`, 'note', null, 1.1);
    else if (task?.kind === 'fix' && state.incident && FIX_CHORES[state.incident.id]) start('fix', FIX_CHORES[state.incident.id]!, null, 1);
    if (actor.chore && time < actor.chore.until) return actor.chore;
    actor.chore = null;
    if (p.tasks.length > 0) return null;
    // 沒別的事、還站在機器前面：手動的繼續做，自動的湊近看好了沒
    const machine = MACHINE_IDS.find((id) => (state.machines[id]?.left ?? 0) > 0 && Math.hypot(atMachine(machineAt(this.stage.layout, id)).x - p.x, atMachine(0).y - p.y) < 0.3);
    if (!machine) return null;
    return { id: watchChore(machine), key: machine, from: 0, until: time, side: 'machine' };
  }

  /** 這位玩家手上正在做什麼；操作的聲音跟著它走 */
  choreOfPlayer(id: string): { id: ChoreId; t: number } | null {
    return this.people.get(`p-${id}`)?.doing ?? null;
  }

  /** 收來的髒盤子：抱著走，走到吧台旁邊、要做別的事，或站了一下，就送進廚房。回傳手上是不是抱著 */
  private pileOf(p: Player, { person, stack }: Actor, chore: Chore | null, walking: boolean): boolean {
    if (stack.count === 0) return false;
    // 還在擦桌子，盤子先由動作拿著
    if (chore?.id === 'clear') {
      person.bring(null);
      stack.since = this.time;
      return false;
    }
    const size = Math.min(3, stack.count) as 1 | 2 | 3;
    const waited = this.time - stack.since;
    if (p.hands.length > 0 || chore || p.y < COUNTER_Y + 1.25 || waited > 7 || (!walking && waited > 0.7)) {
      const from = person.palm();
      const to = [Math.max(1, Math.min(this.stage.layout.width - 1, from[0])), COUNTER_HEIGHT + 0.03, COUNTER_Y - 0.1] as const;
      const far = Math.hypot(to[0] - from[0], to[2] - from[2]);
      this.handoffs.toss(`pile${size}`, from, to, { seconds: 0.3 + far * 0.09, arc: 0.25 + far * 0.13, spin: far > 1.5 ? Math.PI * 2 : 0, size: SHOP_SCALE, then: () => this.overlay.emote({ x: to[0], y: to[2] }, to[1] + 0.35, '✨') });
      person.bring(null);
      stack.count = 0;
      return false;
    }
    person.bring(`pile${size}`, [{ id: `pile${size}`, at: [0, 0.6, 0.33] }]);
    return true;
  }

  /** 離桌子最近的店長或店員 */
  private hostNear(seat: number, within = 2.4): Actor | null {
    const table = this.stage.layout.tables[seat]!;
    let [found, best]: [Actor | null, number] = [null, within];
    for (const [key, actor] of this.people) {
      if (!key.startsWith('p-')) continue;
      const d = Math.hypot(actor.x - table.x, actor.y - table.y);
      if (d < best) [found, best] = [actor, d];
    }
    return found;
  }

  /** 每桌最後一位客人吃了什麼 */
  private finished: (ItemId[] | undefined)[] = [];
  private foodAt = 1;

  /** 桌上的東西變了：端上來的從手上滑到桌上，客人走了留下零錢，收乾淨的疊起來抱走 */
  private passThings(state: GameState): void {
    const { tables, items: _ } = this.stage.layout;
    tables.forEach((table, seat) => {
      const guest = customerAt(state, seat);
      const plates = guest?.order.map((line) => (line.served ? line.item : '')).join() ?? '';
      const before = this.tables[seat];
      const now = { plates, dirty: state.dirty[seat]! };
      this.tables[seat] = now;
      if (!before) return;
      if (guest && plates !== before.plates && plates.replaceAll(',', '') !== '') {
        const host = this.hostNear(seat);
        const old = before.plates.split(',');
        let n = 0;
        guest.order.forEach((line, i) => {
          const spot = this.stage.served[seat]![i];
          if (!line.served || old[i] || !spot) return;
          // 放到桌上那一下，點心會抖、飲料會晃
          if (host) this.handoffs.land(spot, host.person.palm(), 0.42, 0.13, n++ * 0.12, () => spot.bump(1.6, 3.4));
        });
        if (host) host.chore = { id: 'place', key: `place|${seat}`, from: this.time, until: this.time + 0.7, side: null, aim: Math.atan2(table.x - host.x, table.y - host.y) };
      }
      const coins = this.stage.coins[seat]!;
      if (now.dirty && !before.dirty) {
        coins.visible = true;
        const payer = [...this.people].find(([key, a]) => key.startsWith('c') && Math.hypot(a.x - table.x, a.y - table.y) < 1.9)?.[1];
        if (payer) this.handoffs.land(coins, payer.person.palm(), 0.4, 0.22);
      } else if (!now.dirty && before.dirty) {
        const host = this.hostNear(seat);
        if (host) {
          host.stack = { count: host.stack.count + 1, since: this.time };
          this.handoffs.toss('coins', [coins.position.x, coins.position.y, coins.position.z], host.person.palm(), { seconds: 0.4, arc: 0.3, spin: 3, size: SHOP_SCALE });
        }
      }
      if (!now.dirty) coins.visible = false;
    });
    this.tables.length = tables.length;
  }

  private playerAngle(p: Player): number {
    const task = p.tasks[0];
    const { tables, items } = this.stage.layout;
    if (p.busy <= 0 || !task || task.kind === 'walk') return 0.3;
    if (task.kind === 'play') {
      const [x0, y0, x1, y1] = boxOf(items[task.item]!);
      return Math.atan2((x0 + x1) / 2 - p.x, (y0 + y1) / 2 - p.y);
    }
    if (task.kind !== 'table') return Math.PI;
    const table = tables[task.seat]!;
    // 桌子轉過去以後，人是站在左右兩邊
    if ((table.turn ?? 0) % 2) return p.x < table.x ? Math.PI / 2 : -Math.PI / 2;
    return p.y < table.y ? 0 : Math.PI;
  }

  /** 客人的表情、手勢和頭上的小圖示：看現在的階段、剩下的耐心，還有店裡發生什麼事。 */
  private guestPose(c: Customer, actor: Actor, walking: boolean): Pose {
    const { time } = this;
    const emote = (icon: string) => this.overlay.emote(c, c.state === 'queue' ? 2 : 1.82, icon);
    if (actor.state !== c.state) {
      if (c.state === 'eating') {
        // 東西送來：先驚喜，熟客會比心，其他人有時拍手
        actor.flash = { mood: 'wow', act: undefined, until: time + 0.8 };
        emote('😍');
        if (c.guest) this.act(actor, 'heart', false, 0.8);
        else if (Math.random() < 0.45) this.act(actor, pick(['clap', 'peace', 'clap'] as const), false, 0.8);
        if (c.local) this.overlay.say(c, LOCALS[c.local].say);
      } else if (c.state === 'leaving' && actor.state === 'eating') {
        this.act(actor, pick(['wave', 'bow', 'wave'] as const));
      } else if (c.state === 'leaving' && actor.state === 'shopping' && actor.browsed) this.checkOut(c, actor, actor.browsed);
      else if (c.state === 'waiting') {
        if (actor.sit >= 1 && !this.dreaming) this.takeOrder(c, actor);
        else this.act(actor, pick(['nod', 'nod', 'peace'] as const));
      }
      actor.state = c.state;
      actor.patience = c.patience;
    }
    // 一離開貨架，規則那邊就忘記剛才看的是什麼了，這裡先記著
    if (c.looking) actor.browsed = { ...c.looking };
    const impatient = c.state === 'queue' || c.state === 'ready' || c.state === 'waiting';
    if (impatient && actor.patience >= 0.5 && c.patience < 0.5) {
      emote('💧');
      this.act(actor, 'shrug');
    }
    if (impatient && actor.patience >= 0.25 && c.patience < 0.25) {
      emote('💢');
      this.act(actor, 'stomp');
    }
    actor.patience = c.patience;

    const music = this.isMusicOn();
    const pet = !walking && this.crew.isPetNear(c);
    if (time > actor.chat && !walking) {
      actor.chat = time + 6 + Math.random() * 7;
      const busy = actor.flash && actor.flash.until > time;
      if (pet) {
        emote('💗');
        if (!busy && Math.random() < 0.5) this.act(actor, 'heart');
      } else if (music) {
        emote('🎵');
        if (!busy && Math.random() < 0.3) this.act(actor, 'nod');
      } else if (c.state === 'eating') {
        emote(pick(['😋', '💕', '🎵']));
        // 嘴裡有東西就不做大動作，只換表情
      } else if (c.state === 'queue' && c.patience < 0.8 && !busy && Math.random() < 0.4) this.act(actor, pick(['stretch', 'think'] as const));
    }
    const flash = actor.flash && actor.flash.until > time && (actor.flash.from ?? 0) <= time ? actor.flash : null;
    const eating = (): Pose => {
      const { me: meal, mine: savour } = mealOf(c);
      if (savour) {
        // 第一口的反應：冒一個小圖示，有時候說一句
        const key = `${savour.item}`;
        if (!savour.blow && actor.tasted !== key) {
          actor.tasted = key;
          actor.chat = Math.max(actor.chat, time + 3);
          const { icon, say } = savourWords(savour.item);
          emote(icon);
          if (c.id % 3 !== 1) this.overlay.say(c, say);
        }
        return { mood: savourMood(savour), talk: savourChews(savour), savour };
      }
      return { mood: Math.sin(time * 0.9 + c.id) > 0 ? 'happy' : 'smile', talk: meal !== null && chewing(meal), sway: music, meal };
    };
    if (c.angry) return { mood: 'angry', act: walking ? undefined : 'stomp' };
    // 剛吃到第一口的反應最優先
    if (c.state === 'eating' && !walking && mealOf(c).mine) return eating();
    if (flash) return { mood: flash.mood, act: walking ? undefined : flash.act, since: flash.from !== undefined ? time - flash.from : undefined };
    if (impatient && c.patience < 0.25) return { mood: 'angry', act: c.state === 'ready' ? 'wave' : undefined };
    if (impatient && c.patience < 0.5) return { mood: 'worried', act: c.state === 'ready' ? 'wave' : undefined };
    switch (c.state) {
      case 'ready':
        return { mood: 'smile', act: 'wave', talk: Math.sin(time * 1.5) > 0 };
      case 'eating':
        return eating();
      case 'shopping':
        // 站到貨架前面：拿下來看一看
        if (!walking && c.looking && c.path.length === 0) {
          const t = LOOK_SECONDS - c.looking.left;
          return { mood: t > 1.7 ? 'happy' : t > 0.7 ? 'smile' : 'calm', mime: { id: 'browse', frame: browseFrame(t, c.looking.id) } };
        }
        return { mood: 'smile' };
      case 'leaving':
        return { mood: 'smile', act: actor.person.bringing ? 'carry' : undefined };
      default:
        // 有伴的話輪流說話
        if (c.mate && !walking && c.seat !== null) return { mood: 'smile', talk: Math.sin(time * 1.1 + c.id) > 0, sway: music };
        return { mood: pet || music || c.mate ? 'smile' : 'calm', sway: music && !walking };
    }
  }

  /** 坐下來先看菜單，決定好了才招手；店員來了指著菜單點。規則那邊一坐下就能點餐，這裡只是照時間換動作 */
  private menuOf(c: Customer, actor: Actor): { act: MenuAct; t: number } | null {
    if (c.seat === null || actor.sit < 1 || actor.rising > 0 || c.angry || this.dreaming) return null;
    if (c.state === 'ready') return actor.sunk < READ_SECONDS ? { act: 'read', t: actor.sunk } : { act: 'call', t: actor.sunk - READ_SECONDS };
    if (actor.ordering === null || c.state !== 'waiting') return null;
    const t = this.time - actor.ordering;
    if (t < ORDER_SECONDS) return { act: 'order', t };
    actor.ordering = null;
    return null;
  }

  private menuPose({ act, t }: { act: MenuAct; t: number }, { mood }: Pose): Partial<Pose> {
    const id = decorOf(this.stage.shop);
    return {
      act: undefined,
      sway: false,
      mood: act === 'read' ? (t > 2.2 ? 'happy' : t > 1.5 ? 'calm' : 'smile') : act === 'order' ? 'happy' : (mood ?? 'smile'),
      talk: act === 'order' ? t < 1.2 : act === 'call' && Math.sin(this.time * 1.5) > 0,
      mime: { id: `menu-${act}`, frame: menuFrame(id, act, t) },
    };
  }

  /** 開始點餐；點完把菜單遞給旁邊的店員，沒有人就放桌上 */
  private takeOrder(c: Customer, actor: Actor): void {
    actor.ordering = this.time;
    actor.duetAt = Math.max(actor.duetAt, this.time + ORDER_SECONDS + 1.5);
    const { seat } = c;
    this.later.push({ at: this.time + 1.5, run: () => {
      const table = this.stage.layout.tables[seat!];
      if (!table || actor.ordering === null) return;
      const host = this.hostNear(seat!, 2);
      this.handoffs.toss(`menu:${decorOf(this.stage.shop)}`, actor.person.palm(), host ? host.person.palm() : [table.x, TABLE_TOP, table.y], { seconds: 0.32, arc: 0.1, size: SHOP_SCALE });
    } });
  }

  /** 摸寵物：閒著等的時候請旁邊的寵物過來，摸頭、搔下巴、抱在腿上、揉肚子；東西送來了寵物就跳下去 */
  private cuddleOf(key: string, c: Customer, actor: Actor, walking: boolean, place: Item | undefined, busy: boolean, angle: number, dt: number): Partial<Pose> | null {
    const { time, crew } = this;
    const seated = actor.sit >= 1 && actor.rising === 0;
    const calm = !walking && !c.angry && !actor.late && !this.dreaming && ((seated && c.state === 'waiting' && c.patience > 0.4) || (c.state === 'queue' && c.path.length === 0 && c.patience > 0.55));
    const date = crew.cuddling(key);
    let turn = 0;
    let pose: Partial<Pose> | null = null;
    if (date && (!calm || busy)) crew.part(key);
    else if (date) {
      const { pet, way, since } = date;
      const { x, y, z } = pet.position;
      // 抱在腿上的時候臉稍微轉過來一點，鏡頭才看得到
      const look = { x, y: y + 0.3, z: z + (way === 'lap' ? 0.7 : 0) };
      const t = since ? time - since : 0;
      if (since ? t > (way === 'lap' ? 15 : way === 'belly' ? 7.6 : 5.5) : time - actor.called > 7) crew.part(key);
      if (way !== 'lap') {
        const to = Math.atan2(x - actor.x, z - actor.y) - (angle - actor.lean);
        turn = Math.max(-0.75, Math.min(0.75, Math.atan2(Math.sin(to), Math.cos(to))));
      }
      if (!since) pose = { mood: 'happy', act: undefined, look };
      else if (way === 'lap') pose = { mood: Math.sin(time * 0.8) > -0.3 ? 'happy' : 'smile', act: undefined, look, posture: 'lap', mime: { id: 'cuddle-lap', frame: { ...postureArms('lap', time), things: [] } } };
      else {
        const at = actor.person.toBody(pet.spot(way, new THREE.Vector3()));
        pose = { mood: 'happy', act: undefined, talk: t < 1.4, look, posture: 'neat', mime: { id: `cuddle-${way}`, frame: strokeFrame([at.x, at.y, at.z], t, seated, way === 'chin' ? 0.02 : way === 'belly' ? 0.06 : 0.04) } };
      }
    } else if (calm && !busy && time > actor.petAt && !(actor.flash && actor.flash.until > time)) {
      actor.petAt = time + 6 + Math.random() * 12;
      if (crew.cuddles < 2 && crew.invite(key, { x: c.x, y: c.y }, seated ? place! : null)) actor.called = time;
    }
    actor.lean += (turn - actor.lean) * Math.min(1, dt * 5);
    return pose;
  }

  /** 下一次有人出小糗的時間 */
  private slipAt = 12;

  /** 偶爾出點小糗：一次只有一個人，心情好、手上沒事的才會，自己會處理好 */
  private slipOf(c: Customer, actor: Actor, walking: boolean, state: GameState): Partial<Pose> | null {
    const { time } = this;
    const seated = actor.sit >= 1 && actor.rising === 0;
    const sipping = c.order.some((line) => line.served && howTo(line.item) === 'sip');
    const { mine: tasting } = c.state === 'eating' ? mealOf(c) : { mine: null };
    const when: Moment | null = c.angry || tasting || this.dreaming ? null
      : walking ? (c.state === 'leaving' && !actor.late && !actor.person.bringing && NIMBLE.has(actor.gait) ? 'walk' : null)
      : c.state === 'queue' && c.patience > 0.6 ? 'queue'
      : seated && c.state === 'waiting' && c.patience > 0.55 ? 'wait'
      : seated && c.state === 'eating' ? 'eat'
      : null;
    if (!actor.slip) {
      if (!when || actor.slipped || time < this.slipAt || (actor.flash && actor.flash.until > time) || Math.random() > 0.03) return null;
      if (state.players.some(({ tasks: [task] }) => task?.kind === 'table' && task.seat === c.seat)) return null;
      actor.slip = { id: pickMishap(when, sipping, Math.random() * 100), from: time, cue: 0 };
      actor.slipped = true;
      this.slipAt = time + 18 + Math.random() * 20;
      actor.chat = Math.max(actor.chat, time + 7);
    }
    const { id, from } = actor.slip;
    const it = mishap(id);
    const t = time - from;
    if (t >= it.seconds || !when || !it.when.includes(when)) {
      actor.slip = null;
      return null;
    }
    for (let next = it.cues[actor.slip.cue]; next && t >= next[0]; next = it.cues[++actor.slip.cue]) {
      const at = { x: actor.x, y: actor.y };
      if (next[2]) this.overlay.say(at, next[1]);
      else this.overlay.emote(at, when === 'queue' || when === 'walk' ? 2 : 1.82, next[1]);
    }
    const frame = it.frame(t);
    const face = { act: undefined, mood: it.mood(t), talk: it.talk?.(t) ?? false, meal: null, savour: null, gesture: null, sway: false } satisfies Pose;
    return walking ? { ...face, trip: frame } : { ...face, mime: { id: `slip-${id}`, frame } };
  }

  /** 兩個人一起來的：坐下來等餐、吃到一半的時候，隔一陣子就互動一下 */
  private duetOf(c: Customer, actor: Actor, sitting: boolean, state: GameState): Duet | null {
    const { time } = this;
    if (!c.mate) return null;
    const eating = c.state === 'eating';
    const fine = sitting && !c.angry && (eating || (c.state === 'waiting' && c.patience > 0.4));
    if (actor.duet && (!fine || time >= actor.duet.until || (actor.duet.id !== 'toast' && eating !== (actor.duetAt === Infinity)))) {
      actor.duet = null;
      actor.duetAt = time + 4 + Math.random() * 4;
    }
    if (!fine || actor.duet || !this.mates.isSeated(`c${state.day}-${c.id}`)) return actor.duet;
    const called = state.players.some(({ tasks: [task] }) => task?.kind === 'table' && task.seat === c.seat);
    // 等餐時要等店長走開、上一次結束一陣子；吃的時候照吃的進度
    if (!eating && (called || time < actor.duetAt)) return null;
    const next = cueOf(c, time, actor.duets);
    if (!next) return null;
    actor.duets++;
    actor.duetAt = eating ? Infinity : 0;
    actor.flash = null;
    actor.chat = Math.max(actor.chat, next.until + 1);
    if (next.id === 'janken') {
      // 兩個人頭上同時冒出剪刀石頭布
      const [win, lose] = JANKEN[(c.id + actor.duets) % JANKEN.length]!;
      const table = this.stage.layout.tables[c.seat!]!;
      const other = stoolOf(table);
      this.later.push({ at: time + 1.25, run: () => {
        this.overlay.emote(c, 1.82, next.coin === 0 ? win : lose);
        this.overlay.emote(other, 1.82, next.coin === 0 ? lose : win);
      } });
    } else if (next.id === 'hands' || next.id === 'feed') this.later.push({ at: time + 1.6, run: () => this.overlay.emote(c, 1.82, '💕') });
    return (actor.duet = next);
  }

  /** 客人抬頭欣賞布置；剛買的東西看得比較勤，換了裝潢的那天一進門就驚呼。生氣、趕時間的時候不看 */
  private admiring(c: Customer, actor: Actor, state: GameState, walking: boolean): Admire | null {
    const { time } = this;
    const { fresh } = state;
    if (fresh.decor && walking && c.state !== 'leaving' && actor.state === '' && c.id % 3 === 0) {
      actor.flash = { mood: 'wow', act: undefined, until: time + 1.8 };
      this.overlay.say(c, decorLine(c.id));
    }
    const calm = !walking && !c.angry && c.patience > 0.45 && (c.state === 'eating' || c.state === 'waiting' || c.state === 'queue' || c.state === 'ready');
    if (actor.admire && (!calm || time > actor.admire.until)) actor.admire = null;
    if (!calm || actor.admire || time < actor.gaze) return actor.admire;
    actor.gaze = time + (fresh.kinds.length > 0 ? 7 + Math.random() * 9 : 13 + Math.random() * 16);
    const others = [...this.people.values()].filter((a) => a.admire).length;
    const called = state.players.some(({ tasks: [task] }) => task?.kind === 'table' && task.seat === c.seat);
    if (others >= 2 || called || (actor.flash && actor.flash.until > time)) return null;
    const at = pickCharm(this.stage.layout, fresh, c, actor.person.rotation.y);
    if (!at) return null;
    const way = pickWay(at);
    actor.admire = { at, way, from: time, until: time + WAY_SECONDS[way] };
    actor.chat = Math.max(actor.chat, time + 4);
    this.overlay.emote(c, c.state === 'queue' ? 2 : 1.82, at.icon);
    if (at.fresh) this.overlay.say(c, freshLine(at));
    this.later.push({ at: time + (way === 'snap' ? 1.1 : 1), run: () => this.overlay.emote(c, c.state === 'queue' ? 2 : 1.82, way === 'snap' ? '📸' : at.fresh ? '😍' : pick(['💕', '✨', '😍'] as const)) });
    return actor.admire;
  }

  private admirePose({ at, way, from, until }: Admire, actor: Actor): Partial<Pose> {
    const t = this.time - from;
    const mood: Mood = t < 0.7 && at.fresh ? 'wow' : way === 'point' ? 'laugh' : way === 'snap' && t > 2.4 ? 'happy' : 'smile';
    const base = { mood, act: undefined, meal: null, savour: null, since: undefined };
    return way === 'look' ? base : { ...base, talk: way === 'point', gesture: { kind: way, t, seconds: until - from, aim: turnTo({ x: actor.person.position.x, y: actor.person.position.z }, actor.person.rotation.y, at) } };
  }

  /** 客人看誰：正要走過來招呼自己的店長一定看；旁邊有人就看一下，再看看別的地方 */
  private guestSight(c: Customer, state: GameState): Sight | null {
    if (c.state === 'leaving' || c.state === 'shopping' || c.state === 'entering') return null;
    const eyes = ({ x, y }: Point): Sight => ({ x, y: EYE_HEIGHT, z: y });
    const coming = c.seat === null ? undefined : state.players.find(({ tasks: [task] }) => task?.kind === 'table' && task.seat === c.seat);
    if (coming) return eyes(coming);
    // 店裡來了小鳥、鴨子或記者，大家都忍不住看
    const inc = state.incident;
    if (inc && needsFix(state) && (INCIDENTS[inc.id].kind === 'walk' || inc.id === 'balloon') && (this.time * 0.21 + c.id * 0.29) % 1 < 0.7) return { x: inc.x, y: Math.max(0.3, INCIDENTS[inc.id].height - 0.4), z: inc.y };
    if ((this.time * 0.15 + c.id * 0.37) % 1 > 0.62) return null;
    let [found, best]: [Player | null, number] = [null, c.state === 'eating' ? 1.9 : 3.2];
    for (const p of state.players) {
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < best) [found, best] = [p, d];
    }
    return found && eyes(found);
  }

  /** 坐在對面的同伴的臉 */
  private mateSight(c: Customer): Sight | null {
    const table = this.stage.layout.tables[c.seat!];
    if (!table || (this.time * 0.11 + c.id * 0.53) % 1 > 0.7) return null;
    const { x, y } = stoolOf(table);
    return { x, y: EYE_HEIGHT * 0.92, z: y };
  }

  /** 店長看哪裡：走過去的那桌、正在等的客人、身邊的朋友和寵物 */
  private playerSight(p: Player, state: GameState, walking: boolean): Sight | null {
    const task = p.tasks[0];
    const at = ({ x, y }: Point, height = EYE_HEIGHT): Sight => ({ x, y: height, z: y });
    if (task?.kind === 'table') {
      const guest = state.customers.find((c) => c.seat === task.seat && c.path.length === 0);
      const table = this.stage.layout.tables[task.seat];
      return guest ? at(guest, EYE_HEIGHT * 0.9) : table ? at(table, TABLE_TOP) : null;
    }
    if (walking || p.busy > 0 || (this.time * 0.17) % 1 > 0.68) return null;
    let [found, best]: [Sight | null, number] = [null, 3];
    const see = (one: Point, height: number, bonus = 0) => {
      const d = Math.hypot(one.x - p.x, one.y - p.y) - bonus;
      if (d > 0.1 - bonus && d < best) [found, best] = [at(one, height), d];
    };
    for (const other of state.players) if (other !== p) see(other, EYE_HEIGHT);
    for (const c of state.customers) see(c, c.seat === null ? EYE_HEIGHT : EYE_HEIGHT * 0.9, c.state === 'ready' ? 1 : 0);
    for (const pet of this.crew.pets) see(pet, 0.4, 0.6);
    return found;
  }

  /** 逛貨架的客人面向貨架 */
  private shelfAngle({ x, y, looking }: Customer): number {
    const { shelves, items } = this.stage.layout;
    const shelf = items[shelves[looking?.shelf ?? -1]?.index ?? -1];
    // 拿下來以後轉過來看，手上的東西才看得到
    const t = LOOK_SECONDS - (looking?.left ?? LOOK_SECONDS);
    if (shelf && t > 0.55) return this.angles.yaw + (shelf.x > x ? 0.55 : -0.55);
    return shelf ? Math.atan2(shelf.x - x, shelf.y - y) : 0.5;
  }

  /** 移到新位置並慢慢轉向；回傳是否正在走路。 */
  private moveActor(actor: Actor, at: Point, restAngle: number, dt: number): boolean {
    const dx = at.x - actor.raw.x;
    const dy = at.y - actor.raw.y;
    // 遊戲每秒算 30 次、畫面可能更快，沒有新位置的那幾格沿用上次的走路狀態。
    const moved = Math.hypot(dx, dy) > 0.001;
    const { person } = actor;
    if (moved) person.movedAt = this.time;
    const walking = this.time - person.movedAt < 0.07;
    track(actor, dx, dy, dt);
    // 側身讓路的時候，身體朝真的走的方向
    if (moved) person.heading = Math.atan2(dx + actor.sidle.x, dy + actor.sidle.y);
    person.turn(walking ? person.heading : restAngle, dt);
    actor.raw = { x: at.x, y: at.y };
    // 規則的位置一秒才換 30 次，畫面上順順地跟過去，腳步才不會一格一格跳；一下子換很遠（剛進門、坐下）就直接過去
    const [gx, gy] = [at.x - actor.x, at.y - actor.y];
    const k = Math.hypot(gx, gy) > 0.9 ? 1 : 1 - Math.exp(-dt * 24);
    actor.x += gx * k;
    actor.y += gy * k;
    actor.h += (this.stage.place.walks.floor(actor.x, actor.y) - actor.h) * Math.min(1, dt * 10);
    person.position.set(actor.x + actor.push.x, actor.h, actor.y + actor.push.y);
    return walking;
  }

  /** 機器跟著菜單出現；做東西時零件會動、會冒蒸氣，放太久冒灰煙，焦了冒黑煙。 */
  private updateMachines(state: GameState, dt: number): void {
    const { machines, heights, ovenLight, parts } = this.stage;
    const shown = machinesOn(state.menuDay);
    for (const id of MACHINE_IDS) {
      const group = machines[id];
      group.visible = shown.includes(id);
      const job = state.machines[id];
      const running = job !== null && job.left > 0;
      const smoke = job !== null && isSmoking(id, job);
      const burnt = job !== null && isBurnt(id, job);
      const t = this.time * (id === 'mixer' || id === 'grinder' ? 18 : 5);
      group.scale.set(MACHINE_SCALE, MACHINE_SCALE * (running ? 1 + Math.abs(Math.sin(t)) * 0.02 : 1), MACHINE_SCALE);
      group.rotation.z = smoke ? Math.sin(this.time * 30) * 0.012 : running && (id === 'mixer' || id === 'grinder') ? Math.sin(t) * 0.006 : 0;
      const part = parts[id];
      part.object.position.copy(part.base);
      if (running) {
        if (part.motion === 'spinX') part.object.rotation.x += dt * 4;
        else if (part.motion === 'spinY') part.object.rotation.y += dt * (id === 'mixer' ? 22 : 2.5);
        else if (part.motion === 'spinZ') part.object.rotation.z -= dt * 2.2;
        else if (part.motion === 'shake') part.object.position.x += Math.sin(this.time * 40) * 0.012;
        else if (part.motion === 'bob') part.object.position.y += Math.abs(Math.sin(this.time * 9)) * 0.03;
      }
      if (!group.visible) continue;
      if (job) {
        group.updateMatrixWorld(true);
        this.stage.workings.machine(id, state.shop.gear?.[id], group.matrixWorld, { done: 1 - Math.max(0, job.left) / job.total, running: running && !isBlackout(state), burnt, makes: recipeOf(id, job.recipe)?.makes ?? '' }, this.time);
      }
      const top = new THREE.Vector3(group.position.x, heights[id] * MACHINE_SCALE - 0.1, group.position.z + 0.1);
      const chance = burnt ? 0.5 : smoke ? 0.35 : running && STEAMY[id] ? 0.12 : 0;
      if (Math.random() < chance * dt * 30) this.puff(top, burnt ? '#3a3036' : smoke ? '#9a9294' : '#ffffff', burnt || smoke ? 0.2 : 0.09);
    }
    ovenLight.visible = state.machines.oven !== null;
    (ovenLight.material as THREE.MeshStandardMaterial).emissiveIntensity = state.machines.oven && state.machines.oven.left > 0 ? 1.3 + Math.sin(this.time * 7) * 0.3 : 0.7;
    this.updatePuffs(dt);
  }

  /** 玻璃櫃：每種烤好的甜點輪流放，一份一格，最多 8 格 */
  private updateDisplay(state: GameState): void {
    const kinds = DISPLAY.filter(([prep]) => (state.pantry[prep] ?? 0) > 0).map(([prep, item]) => ({ item, left: state.pantry[prep]! }));
    const shown: (ItemId | null)[] = [];
    while (shown.length < 8 && kinds.some((k) => k.left > 0)) {
      for (const k of kinds) if (k.left > 0 && shown.length < 8) (shown.push(k.item), k.left--);
    }
    this.stage.display.forEach((spot, i) => spot.show(shown[i] ?? null));
  }

  private puffs: Puff[] = [];
  private readonly puffShape = new THREE.SphereGeometry(1, 10, 7);

  private puff(at: THREE.Vector3, color: string, size: number): void {
    if (this.puffs.length > 60) return;
    const mesh = new THREE.Mesh(this.puffShape, new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, roughness: 1 }));
    mesh.position.copy(at).add(new THREE.Vector3((Math.random() - 0.5) * 0.3, 0, (Math.random() - 0.5) * 0.2));
    this.scene.add(mesh);
    this.puffs.push({ mesh, age: 0, life: 1.4 + Math.random() * 0.6, size, drift: new THREE.Vector3((Math.random() - 0.5) * 0.15, 0.55, 0.05) });
  }

  private updatePuffs(dt: number): void {
    for (const p of this.puffs) {
      p.age += dt;
      const k = p.age / p.life;
      p.mesh.position.addScaledVector(p.drift, dt);
      p.mesh.scale.setScalar(p.size * (1 + k * 2.2));
      (p.mesh.material as THREE.MeshStandardMaterial).opacity = 0.75 * (1 - k);
      if (k >= 1) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
      }
    }
    this.puffs = this.puffs.filter((p) => p.age < p.life);
  }

  /** 訂製蛋糕：擺在甜點櫃上面，客人自己走過來捧走 */
  private updateCake(state: GameState, dt: number): void {
    const { cake } = state;
    const { center } = this.stage.layout.stations.dessert;
    const held = cake?.stage === 'going';
    this.cakeStand.visible = cake !== null && cake.stage !== 'gone' && !held && !this.arranging;
    this.cakeStand.position.set(center, COUNTER_HEIGHT + 0.78, COUNTER_Y);
    this.cakeStand.cake.show(cake && !held ? cake.design : null);
    if (!cake || cake.stage === 'soon' || cake.stage === 'gone') {
      this.heldCake.removeFromParent();
      return;
    }
    const look = { id: 900, look: cake.order.day } as Customer;
    const actor = this.actor(`cake${state.day}`, () => shopPerson(this.guestLook(look, cake.order.day)), cake);
    const walking = this.moveActor(actor, cake, Math.PI, dt);
    if (held && this.heldCake.parent !== actor.person) actor.person.add(this.heldCake);
    if (!held) this.heldCake.removeFromParent();
    this.heldCake.show(held ? cake.design : null);
    this.heldCake.position.set(0, 0.62, 0.52);
    this.heldCake.scale.setScalar(0.88);
    const looking = cake.stage === 'looking';
    actor.person.animate(this.time, { walking, act: held ? 'carry' : looking ? (cake.left > 1.6 ? 'cheer' : 'clap') : undefined, mood: looking ? (cake.left > 2.2 ? 'wow' : 'love') : 'happy' });
  }

  private updateShowcase(state: GameState): void {
    const { group, spots } = this.stage.showcase;
    group.visible = state.showcase.length > 0 && !this.arranging;
    spots.forEach((spot, i) => spot.show(state.showcase[i] ?? null));
  }

  /** 大型擺設一直在動 */
  private moveShowpieces(): void {
    const { furniture, layout } = this.stage;
    furniture.forEach(({ moving }, i) => {
      const motion = moving && KINDS[layout.items[i]!.kind].motion;
      if (!motion) return;
      const t = this.time * motion.speed;
      if (motion.kind === 'spin') moving!.rotation.y = t;
      else if (motion.kind === 'roll') moving!.rotation.z = -t;
      else if (motion.kind === 'rock') moving!.rotation.z = Math.sin(t) * 0.22;
      else moving!.position.y = motion.at[1] + Math.sin(t) * 0.08;
    });
  }

  // ---------- 做到的小願望、慶祝 ----------

  private readonly favours = new Map<string, THREE.Mesh>();

  /** 小願望做到以後，東西留在桌上（毯子蓋在腿上），客人走了才收 */
  private updateFavours(state: GameState): void {
    const { tables } = this.stage.layout;
    const wanted = new Set<string>();
    if (state.phase === 'open' && !this.arranging) {
      for (const c of state.customers) {
        const { wish } = c;
        if (!wish?.done || !hasProp(wish.id) || c.seat === null || c.state === 'leaving') continue;
        const key = `${state.day}-${c.id}-${wish.id}`;
        wanted.add(key);
        let mesh = this.favours.get(key);
        if (!mesh) {
          mesh = wishProp(wish.id).mesh();
          mesh.scale.setScalar(SHOP_SCALE * (onLap(wish.id) ? 1.15 : 1.55));
          this.scene.add(mesh);
          this.favours.set(key, mesh);
        }
        const table = tables[c.seat]!;
        const actor = this.people.get(`c${state.day}-${c.id}`);
        if (onLap(wish.id) && actor) {
          const { x, z } = actor.person.position;
          const { y: turn } = actor.person.rotation;
          mesh.position.set(x + Math.sin(turn) * 0.24, 0.62, z + Math.cos(turn) * 0.24);
          mesh.rotation.y = turn;
        } else {
          const at = spotOn(table, -0.2, -0.36);
          mesh.position.set(at.x, TABLE_TOP, at.y);
          mesh.rotation.y = 0.3;
        }
      }
    }
    for (const [key, mesh] of this.favours) {
      if (wanted.has(key)) continue;
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      this.favours.delete(key);
    }
  }

  private festive: { burst: Burst; until: number }[] = [];
  private rising: { objects: { object: THREE.Object3D; size: THREE.Vector3; at: number }[]; from: number; least: number } | null = null;

  /** 店面亮相：布幕、剪綵或掀開大布；揭開的那一刻噴彩紙 */
  private reveal: { show: RevealShow; from: number; opened: boolean; furniture: boolean; text: string } | null = null;

  unveil(kind: Reveal, state: GameState, text: string): void {
    if (this.stage.shop !== state.shop) this.setShop(state.shop);
    this.endReveal();
    const show = buildReveal(kind, this.stage.layout);
    if (!show) return;
    this.scene.add(show.root);
    this.reveal = { show, from: this.time, opened: false, furniture: kind !== 'cloth', text };
  }

  private endReveal(): void {
    if (!this.reveal) return;
    this.scene.remove(this.reveal.show.root);
    this.reveal.show.dispose();
    this.reveal = null;
  }

  private updateReveal(): void {
    const { reveal } = this;
    if (!reveal) return;
    const t = this.time - reveal.from;
    if (t > reveal.show.seconds || this.arranging) return this.endReveal();
    reveal.show.update(t, this.camera);
    if (reveal.opened || t < reveal.show.open) return;
    reveal.opened = true;
    this.confetti(['confetti', 'sparkle'], this.stage.layout.depth * 0.6);
    this.flashStaff('cheer');
    const { width, depth, terrace } = this.stage.layout;
    this.overlay.say(terrace && !reveal.furniture ? { x: (terrace[0] + terrace[2]) / 2, y: (terrace[1] + terrace[3]) / 2 } : { x: width / 2, y: depth * 0.55 }, reveal.text, '#c9385f', true);
    if (!reveal.furniture) return;
    // 家具從左到右一件一件彈出來
    const { layout, furniture } = this.stage;
    const objects = furniture.map(({ root }, i) => ({ object: root, x: layout.items[i]!.x })).filter(({ object }) => object.visible).sort((a, b) => a.x - b.x);
    this.rise(objects.map(({ object }) => object), 0, 0.9, 0.6);
  }

  /** 從小變大彈出來：從 wait 秒後開始，前後一共錯開 spread 秒；least 是一開始多小 */
  private rise(objects: THREE.Object3D[], wait: number, spread: number, least = 0.001): void {
    // 上一次還沒彈完的先放好，才不會記成縮小的樣子
    this.settle();
    this.rising = { objects: objects.map((object, i) => ({ object, size: object.scale.clone(), at: wait + (i / Math.max(1, objects.length)) * spread })), from: this.time, least };
    for (const { object } of this.rising.objects) object.scale.multiplyScalar(least);
  }

  private settle(): void {
    for (const { object, size } of this.rising?.objects ?? []) object.scale.copy(size);
    this.rising = null;
  }

  /** 彩紙從店中間噴出來 */
  private confetti(kinds: ('confetti' | 'hearts' | 'sparkle')[], y = COUNTER_Y + 1.6): void {
    for (const kind of kinds) {
      const burst = new Burst(kind);
      burst.mesh.position.set(this.stage.layout.width / 2, 0, y);
      burst.mesh.scale.setScalar(1.7);
      this.scene.add(burst.mesh);
      this.festive.push({ burst, until: this.time + 6.5 });
    }
  }

  /** 升星了：新的東西一樣一樣彈出來，彩紙、星星和歡呼 */
  celebrateRank(state: GameState): void {
    if (this.stage.shop !== state.shop) this.setShop(state.shop);
    const { newest } = this.stage.honours;
    this.rise(newest, 0.4, newest.length * 0.22);
    this.confetti(['confetti', 'sparkle']);
    this.flashStaff('cheer');
    const { width } = this.stage.layout;
    for (let i = 0; i < 9; i++) this.overlay.emote({ x: 1 + (i / 8) * (width - 2), y: COUNTER_Y + 1 + (i % 3) * 1.6 }, 1.2 + (i % 2) * 0.5, ['⭐', '🎉', '🌟'][i % 3]!);
  }

  private updateParty(dt: number): void {
    this.festive = this.festive.filter(({ burst, until }) => {
      burst.update(dt, this.time);
      if (this.time < until) return true;
      this.scene.remove(burst.mesh);
      burst.dispose();
      return false;
    });
    if (!this.rising) return;
    let busy = false;
    const { least } = this.rising;
    this.rising.objects.forEach(({ object, size, at }) => {
      const t = Math.min(1, Math.max(0, (this.time - this.rising!.from - at) / 0.75));
      // 彈一下再站好
      object.scale.copy(size).multiplyScalar(least + (1 - least) * (t < 1 ? Math.max(0, 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2) : 1));
      busy ||= t < 1;
    });
    if (!busy) this.rising = null;
  }

  private updateThings(state: GameState, dt: number): void {
    if (dt > 0) this.moveShowpieces();
    const inc = state.phase === 'open' && needsFix(state) ? state.incident! : null;
    this.puddle.visible = inc?.id === 'spill' && !this.arranging;
    if (inc?.id === 'spill') this.puddle.position.set(inc.x, 0.02, inc.y);
    this.breaker.visible = inc?.id === 'blackout' && !this.arranging;
    this.happenings.update(state.phase === 'open' && !this.arranging ? state.incident : null, state.day, this.stage.layout, dt, this.time);
    this.updateFavours(state);
    this.stage.honours.update(this.time);
    this.updateParty(dt);
    this.updateReveal();
    this.updateShowcase(state);
    this.handoffs.update(this.time);
    this.flights.update(this.arranging ? [] : state.flights, this.stage.layout, this.time);
    this.stage.workings.begin();
    this.updateMachines(state, dt);
    this.updateDisplay(state);
    const { slots, served: plates, dishes, litters, layout, furniture, goods } = this.stage;
    for (const id of STATION_IDS) {
      slots[id].forEach((spot, i) => {
        const slot = state.stations[id][i];
        spot.show(slot?.item ?? null);
        if (!slot) {
          spot.eat(0);
          return;
        }
        const done = Math.max(0, 1 - slot.left / cookSeconds(state.shop, slot.item));
        const ready = slot.left <= 0;
        // 飲料是杯子先放好、慢慢裝滿；甜點是一點一點組合起來
        const pours = id === 'drink';
        spot.scale.setScalar(ready ? 1.45 : pours ? 0.75 + Math.min(1, done * 8) * 0.3 : 0.45 + done * 0.6);
        spot.eat(pours && !ready ? 1 - done * 0.94 : 0);
        if (!ready && !isBlackout(state)) {
          const { x, z } = spot.position;
          if (pours) this.stage.workings.brew(slot.item, x, COUNTER_HEIGHT + 0.04, z, COUNTER_HEIGHT + TAP_HEIGHT, done, this.time);
          else this.stage.workings.dress(slot.item, x, COUNTER_HEIGHT, z, done, this.time);
        }
        spot.position.y = COUNTER_HEIGHT + 0.04 + (ready ? Math.abs(Math.sin(this.time * 4)) * 0.1 : 0);
        spot.rotation.y = ready ? this.time * 1.5 : 0;
        // 跳一下、落下來就抖一下
        if (ready && dt > 0 && Math.floor((this.time * 4) / Math.PI) !== Math.floor(((this.time - dt) * 4) / Math.PI)) spot.bump(i % 2 ? 1.3 : -1.3, 1);
        spot.live(dt);
        if (ready) this.wisps.add(spot);
      });
    }
    this.stage.workings.end();
    shelved(layout, state.goods).forEach(({ shelf, stocks }, i) => {
      const { deco } = furniture[shelf.index]!;
      if (deco) deco.visible = stocks.length === 0;
      goods[i]!.show(KINDS[layout.items[shelf.index]!.kind].racks!, stocks);
    });
    // 餐點的模型也是一次一道先做好，不要等端上桌才做
    let warmed = (this.foodAt -= dt) <= 0 && FoodSpot.warm(todaysMenu(state.day, state.learned));
    if (this.foodAt <= 0) this.foodAt = warmed ? 0.3 : 4;
    layout.tables.forEach((_, seat) => {
      const guest = customerAt(state, seat);
      const served = guest?.order.filter((line) => line.served) ?? [];
      // 客人走了，桌上留著他吃完的盤子；剛打開存檔、不知道吃了什麼的就用一般的髒盤子
      if (served.length > 0) {
        this.finished[seat] = served.map((line) => line.item);
        warmed ||= warmLitter(this.finished[seat]!);
      } else if (!state.dirty[seat]) this.finished[seat] = undefined;
      const left = state.dirty[seat] && served.length === 0 ? this.finished[seat] : undefined;
      const meal = guest?.state === 'eating' ? mealOf(guest) : null;
      // 乾杯的時候杯子在兩個人手上
      const duet = guest?.mate ? this.people.get(`c${state.day}-${guest.id}`)?.duet : null;
      const toasting = duet?.id === 'toast' && this.time - duet.from > 0.08 && duet.until - this.time > 0.12;
      // 正在疊盤子：桌上的慢慢不見
      const clearing = state.dirty[seat] === true && [...this.people.values()].some(({ chore }) => chore?.id === 'clear' && chore.key === `wipe|${seat}` && this.time - chore.from > 0.34);
      // 坐下來的人面前也有一份
      const own = this.seat?.index === seat ? this.seat.treat : null;
      plates[seat]!.forEach((spot, i) => {
        spot.show(served[i]?.item ?? (i === 0 ? own : null) ?? (clearing ? null : (left?.[i] ?? null)));
        spot.eat(left ? 1 : (meal?.eaten[i] ?? 0), [-1, -0.25, 1, 0.25][facingOf(this.stage.layout.tables[seat]!)]!);
        spot.lift((meal?.me?.line === i && isLifted(meal.me)) || (toasting && MENU[guest!.order[i]!.item].station === 'drink'));
        spot.live(dt);
        this.wisps.add(spot);
      });
      dishes[seat]!.visible = state.dirty[seat]! && !clearing && !left;
      const mess = litters[seat]!;
      const used = left !== undefined && !clearing;
      if (used && !mess.visible) {
        // 紙巾每次換一種揉法、轉一個角度
        const seed = Math.floor(this.time) + seat * 3;
        const at = left.flatMap((item, i) => {
          const spot = plates[seat]![i];
          if (!spot) return [];
          const { x, y, z } = spot.position;
          const size = spot.scale.x;
          return [{ item, at: new THREE.Matrix4().makeTranslation(x - mess.position.x, y - mess.position.y, z - mess.position.z).scale(new THREE.Vector3(size, size, size)) }];
        });
        mess.geometry.dispose();
        mess.geometry = litter(at, seed);
      }
      mess.visible = used;
    });
    this.passThings(state);
    for (const [key, { person }] of this.people) if (key.startsWith('p-')) person.steaming(this.wisps);
    this.wisps.update(this.time, dt);
  }

  // ---------- 點擊 ----------

  /** 點到什麼。用看不見的方塊判定，範圍比模型大，手指才好點。 */
  /** 點到哪台機器 */
  private machineTest(state: GameState, clientX: number, clientY: number): { hit: Hit; distance: number } | null {
    const { ray } = this.aim(clientX, clientY);
    let best: { hit: Hit; distance: number } | null = null;
    for (const id of machinesOn(state.menuDay)) {
      const x = machineAt(this.stage.layout, id);
      const at = ray.intersectBox(new THREE.Box3(new THREE.Vector3(x - 0.62, 0, 0), new THREE.Vector3(x + 0.62, this.stage.heights[id] * MACHINE_SCALE, MACHINE_DEPTH + 0.15)), new THREE.Vector3());
      if (!at) continue;
      const distance = Math.hypot(at.x - ray.origin.x, at.y - ray.origin.y, at.z - ray.origin.z);
      if (!best || distance < best.distance) best = { hit: { kind: 'machine', machine: id }, distance };
    }
    return best;
  }

  hitTest(state: GameState, playerId: string, clientX: number, clientY: number): Hit | null {
    const { tables, stations, trash } = this.stage.layout;
    if (state.phase === 'closed') return this.machineTest(state, clientX, clientY)?.hit ?? this.funTest(state, clientX, clientY, playerId);
    const box = this.canvas.getBoundingClientRect();
    const at = { x: clientX - box.left, y: clientY - box.top };
    if (incidentAt((p, h) => this.toScreen(p, h), state, at)) return { kind: 'fix' };
    const bubble = bubbleAt((p, h) => this.toScreen(p, h), state, at);
    if (bubble) {
      // 小螢幕上泡泡會碰到吧台的餐點，這時算給比較近的那個。
      const gap = (p: Point) => Math.hypot(p.x - at.x, p.y - at.y);
      for (const id of STATION_IDS) {
        for (const [slot, x] of stations[id].slots.entries()) {
          const dish = gap(this.toScreen({ x, y: COUNTER_Y }, COUNTER_HEIGHT + 0.1));
          if (state.stations[id][slot] && dish < 18 && dish < gap(bubble.center)) return { kind: 'pickup', station: id, slot };
        }
      }
    }
    const { ray } = this.aim(clientX, clientY);
    const found: { hit: Hit; distance: number }[] = [];
    /** 方塊從地板開始，以 (x, y) 為中心附近。 */
    const test = (hit: Hit, x0: number, x1: number, y0: number, y1: number, top: number) => {
      const bounds = new THREE.Box3(new THREE.Vector3(x0, 0, y0), new THREE.Vector3(x1, top, y1));
      const at = ray.intersectBox(bounds, new THREE.Vector3());
      if (at) found.push({ hit, distance: Math.hypot(at.x - ray.origin.x, at.y - ray.origin.y, at.z - ray.origin.z) });
    };
    const testTable = (t: Item, seat: number) => {
      const [x0, y0, x1, y1] = boxOf(t);
      test({ kind: 'table', seat }, x0, x1, y0, y1, 0.9);
      const sofa = chair(t);
      if (customerAt(state, seat)) test({ kind: 'table', seat }, sofa.x - 0.53, sofa.x + 0.53, sofa.y - 0.4, sofa.y + 0.45, 1.75);
    };
    tables.forEach(testTable);
    if (bubble) {
      // 前排客人的泡泡會蓋到後排的桌子：泡泡那桌現在沒事做、後面那桌有，就算點後面的。
      const behind = found.find(({ hit }) => hit.kind === 'table' && isUseful(state, playerId, hit.seat));
      return behind && !isUseful(state, playerId, bubble.seat) ? behind.hit : { kind: 'table', seat: bubble.seat };
    }
    for (const id of STATION_IDS) {
      const { left, right, slots } = stations[id];
      test({ kind: 'menu', station: id }, left, right, COUNTER_Y - 0.5, COUNTER_Y + 0.5, 1.9);
      slots.forEach((x, slot) => {
        if (state.stations[id][slot]) test({ kind: 'pickup', station: id, slot }, x - 0.5, x + 0.5, COUNTER_Y - 0.5, COUNTER_Y + 0.55, 1.95);
      });
    }
    test({ kind: 'trash' }, trash.x - 0.45, trash.x + 0.5, trash.y - 0.45, trash.y + 0.5, 1.1);
    const { ship, hand } = this.stage.layout;
    if (state.order || state.party) test({ kind: 'ship' }, ship.x - 1.15, ship.x + 0.8, ship.y - (state.party ? 1.05 : 0.5), Math.max(ship.y, hand.y) + 0.6, 2);
    const machine = this.machineTest(state, clientX, clientY);
    if (machine) found.push(machine);
    found.sort((a, b) => a.distance - b.distance);
    const first = found[0]?.hit;
    // 正事優先；點到沒事做的桌子或空地時，才看是不是想找寵物、家具或走過去。
    if (first && (first.kind !== 'table' || isUseful(state, playerId, first.seat))) return first;
    const fun = this.funTest(state, clientX, clientY, playerId);
    return fun && fun.kind !== 'walk' ? fun : (first ?? fun);
  }

  /** 和營業無關的：寵物、走出吧台的人員、互動家具，都沒有就是走過去。 */
  private funTest(state: GameState, clientX: number, clientY: number, playerId: string): Hit | null {
    const { items, nav, outer, depth } = this.stage.layout;
    const { ray } = this.aim(clientX, clientY);
    let best: Hit | null = null;
    let nearest = Infinity;
    const test = (hit: Hit, x0: number, x1: number, y0: number, y1: number, top: number, favour = 0) => {
      const at = ray.intersectBox(new THREE.Box3(new THREE.Vector3(x0, 0, y0), new THREE.Vector3(x1, top, y1)), new THREE.Vector3());
      const distance = at ? Math.hypot(at.x - ray.origin.x, at.y - ray.origin.y, at.z - ray.origin.z) - favour : Infinity;
      if (distance < nearest) [best, nearest] = [hit, distance];
    };
    // 寵物很小，判定範圍放大一點，也優先一點。
    this.crew.pets.forEach((p, pet) => test({ kind: 'pet', pet }, p.x - 0.4, p.x + 0.4, p.y - 0.4, p.y + 0.4, 0.85, 1.5));
    for (const s of this.crew.staff) {
      if (s.id === 'helper' ? state.phase === 'closed' && s.out : true) test({ kind: 'staff', staff: s.id }, s.x - 0.35, s.x + 0.35, s.y - 0.35, s.y + 0.35, 1.8);
    }
    items.forEach((item, index) => {
      const { play, height } = KINDS[item.kind];
      if (item.away || !play) return;
      const [x0, y0, x1, y1] = boxOf(item);
      test({ kind: 'play', item: index }, x0, x1, y0, y1, height);
    });
    // 打烊後點椅子：坐下來看店
    if (state.phase === 'closed') this.stage.layout.tables.forEach((t, seat) => {
      const sofa = chair(t);
      test({ kind: 'sit', seat }, sofa.x - 0.45, sofa.x + 0.45, sofa.y - 0.42, sofa.y + 0.42, 0.95);
    });
    if (this.trader) {
      const { x, z } = this.trader.root.position;
      test({ kind: 'trader' }, x - 0.95, x + 0.95, z - 0.6, z + 1.1, 1.9);
    }
    if (best) return best;
    const { x, y } = this.floorAt(clientX, clientY);
    if (x < 0 || y < 0 || x > outer || y > depth) return null;
    return isReachable(nav, state.players.find((p) => p.id === playerId) ?? state.players[0]!)({ x, y }) || state.phase === 'closed' ? { kind: 'walk', x, y } : null;
  }
}

/** 互動家具的動作；k 是進度 0 到 1，age 是秒數。每一格都從原本的樣子開始算。 */
function moveShow(root: THREE.Group, { x, y, flip, turn }: Item, kind: PlayKind, k: number, age: number): void {
  // 先轉向再搖晃，轉過的家具才會往自己的前後搖
  root.rotation.order = 'YXZ';
  const base = (-Math.PI / 2) * (turn ?? 0);
  const ease = k * k * (3 - 2 * k);
  const side = flip ? -1 : 1;
  const stretch = (tall: number) => root.scale.set(side * (2 - tall), tall, 2 - tall).multiplyScalar(SHOP_SCALE);
  switch (kind) {
    case 'spin':
      root.rotation.y = base + ease * Math.PI * 6;
      break;
    case 'musicBox':
      root.rotation.y = base + k * Math.PI * 4;
      break;
    case 'piano':
      stretch(1 + Math.sin(age * 9) * 0.012);
      break;
    case 'jukebox':
      stretch(1 + Math.abs(Math.sin(age * 6)) * 0.06);
      root.rotation.z = Math.sin(age * 6) * 0.03;
      break;
    case 'hop':
      root.position.y = Math.abs(Math.sin(k * Math.PI * 4)) * 0.45;
      stretch(1 + Math.sin(k * Math.PI * 8) * 0.09);
      break;
    case 'launch': {
      // 先抖動，再衝上去，最後慢慢降落
      if (k < 0.2) root.position.x = x + Math.sin(age * 60) * 0.02;
      else root.position.y = k < 0.55 ? ((k - 0.2) / 0.35) ** 2 * 1.7 : 1.7 * (1 - ((k - 0.55) / 0.45) ** 1.5);
      break;
    }
    case 'float':
      root.position.y = Math.sin(k * Math.PI) * 0.75;
      root.rotation.set(Math.sin(age * 3) * 0.06, base + ease * Math.PI * 2, Math.cos(age * 3) * 0.06);
      break;
    case 'stargaze':
      root.rotation.y = base + Math.sin(k * Math.PI * 2) * 0.35;
      break;
    case 'rock': {
      // 前後搖，越來越慢；底部是弧形，搖的時候稍微往前後滾
      const tilt = Math.sin(age * 5) * 0.22 * (1 - k);
      root.rotation.x = tilt;
      root.position.x = x + Math.sin(base) * tilt * 1.2 * SHOP_SCALE;
      root.position.z = y + Math.cos(base) * tilt * 1.2 * SHOP_SCALE;
      root.position.y = 1.2 * SHOP_SCALE * (1 - Math.cos(tilt));
      break;
    }
    case 'wish':
      stretch(1 + Math.sin(k * Math.PI * 6) * 0.05 * (1 - k));
      break;
  }
}

/** 右邊人行道最空的地方：小舞台和旅行商人的攤車停在這裡；兩個都來的那天，商人停後面一點 */
const PAVEMENT = 7.1;

/** 店裡的人和家具一樣縮小一點；試衣間和演故事時維持原來的大小 */
/** 演奏的小舞台放哪裡，每種手機都看得到：平常在右邊人行道；有露台的店放在露台後面那塊空地 */
const bandAt = ({ width, outer, terrace }: Layout): [number, number, number] => (terrace ? [width + 2.9, -0.3, 0.3] : [outer + 0.86, -0.3, PAVEMENT]);
const BULBS = new THREE.MeshBasicMaterial({ vertexColors: true });
const within = (parent: THREE.Object3D, o: THREE.Object3D): boolean => o === parent || (o.parent !== null && within(parent, o.parent));

/** 從街上走過來多遠；跟上規則時一秒走多快；坐下、站起來要幾秒 */
const WALK_UP = 4.2;
const CATCH_UP = 4.7;
const SIT = 0.95;
const RISE = 0.55;
/** 椅墊凹下去多少 */
const DENT = 0.045;
/** 站在座位前面、還沒坐下的地方 */
const CHAIR_FRONT = -0.52 * SHOP_SCALE;
/** 坐下到一半時椅子拉開多少：先拉開，坐下以後再靠回去 */
const pullOf = (sit: number): number => (sit <= 0 || sit >= 1 ? 0 : sit < 0.35 ? sit / 0.35 : 1 - (sit - 0.35) / 0.65);
const isDining = ({ kind }: Item): boolean => KINDS[kind].sale?.category === 'dining';
const far = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
const CAKE_GRIP: Grip = { id: 'cakebox', left: [0.17, 0.62, 0.24], right: [-0.17, 0.62, 0.24], things: [{ id: 'own:cakebox', at: [0, 0.6, 0.38] }] };
/** 會隨風晃的那種零件（葉子、花） */
function hasLeaves(root: THREE.Object3D): boolean {
  let found = false;
  root.traverse((o) => {
    const at = o instanceof THREE.Mesh ? o.geometry.attributes.stirAt : undefined;
    for (let i = 3; at && !found && i < at.array.length; i += 4) found = at.array[i]! > 3.5 && at.array[i]! < 4.5;
  });
  return found;
}

/** 用同一種畫法的排在一起畫（所有人的臉、所有人的頭髮……）；一直換畫法很花時間，畫出來的樣子一樣 */
function byProgram({ properties }: THREE.WebGLRenderer): (a: THREE.RenderItem, b: THREE.RenderItem) => number {
  const program = (m: THREE.Material) => properties.get(m).currentProgram?.id ?? 0;
  return (a, b) =>
    a.groupOrder - b.groupOrder ||
    a.renderOrder - b.renderOrder ||
    (a.material === b.material ? 0 : program(a.material) - program(b.material) || a.material.id - b.material.id) ||
    a.materialVariant - b.materialVariant ||
    a.z - b.z ||
    a.id - b.id;
}

function shopPerson(look: Look): Person {
  const person = new Person(look, 'shop');
  person.scale.setScalar(SHOP_SCALE);
  return person;
}

/** 左牆的牆面凸出來多少（圓木、磚塊、石頭），牆上的裝飾要往外掛一點才不會被蓋住 */
const WALL_FACE: Partial<Record<DecorId, number>> = { seaside: 0.07, forest: 0.125, tea: 0.08, magic: 0.06 };

function putItem({ root }: ItemObject, { x, y, flip, turn, away, kind }: Item, decor: DecorId): void {
  const { mount, lift = 0 } = KINDS[kind];
  root.position.set(x + (mount === 'wall' ? (WALL_FACE[decor] ?? 0) : 0), lift, y);
  // 牆面裝飾的模型正面朝 +z，轉過來貼在左牆上。
  root.rotation.set(0, mount === 'wall' ? Math.PI / 2 : (-Math.PI / 2) * (turn ?? 0), 0);
  const size = mount ? 1 : SHOP_SCALE;
  root.scale.set(flip ? -size : size, size, size);
  root.visible = !away;
}
