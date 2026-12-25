// 人物造型目錄：臉、髮型、服裝、配件和顏色。模型在 scene/clothes.ts。
// 臉、髮型和角色原本的衣服都能自由換；新的服裝和配件用金幣買，買過一次四個人都能穿。
import type { DreamerId } from './dreams.ts';
import type { PerformerId } from './shows.ts';
import type { FolkId } from './folks.ts';
import type { LocalId } from './locals.ts';

export const AVATARS = ['vivi', 'victoria', 'darkness', 'neko', 'shibu', 'shino', 'vita', 'fumiriya', 'boy'] as const;
export type AvatarName = (typeof AVATARS)[number];

/** 每個角色的臉、髮型、原本衣服的名稱 */
export const AVATAR_NAMES: Record<AvatarName, { face: string; hair: string; body: string }> = {
  vivi: { face: '薇薇', hair: '栗子丸子頭', body: '森林圍裙' },
  victoria: { face: '維多', hair: '蜂蜜側馬尾', body: '蜜桃洋裝' },
  darkness: { face: '小夜', hair: '緋紅中長髮', body: '藍夜禮服' },
  neko: { face: '小鈴', hair: '貓耳黑髮', body: '俐落黑裝' },
  shibu: { face: '小澀', hair: '深藍短髮', body: '制服背心' },
  shino: { face: '小篠', hair: '黑長直', body: '學院制服' },
  vita: { face: '維塔', hair: '銀色短髮', body: '未來戰衣' },
  fumiriya: { face: '文也', hair: '蜜糖刺蝟頭', body: '男生制服' },
  boy: { face: '小翔', hair: '黑色碎髮', body: '休閒帽T' },
};

/** 自製的髮型；模型在 scene/wigs.ts，color 是原本的髮色。boy 是男生留的，any 是男生女生都留；都只影響客人怎麼搭 */
export const WIGS = {
  twintails: { name: '高雙馬尾', color: '#f79ab8' },
  braids: { name: '兩條麻花辮', color: '#c9793f' },
  waves: { name: '蜜茶大波浪', color: '#a67a62' },
  ponytail: { name: '高馬尾', color: '#dcb56a' },
  drills: { name: '公主捲', color: '#ecd394' },
  mushroom: { name: '蘑菇頭', color: '#735648', any: true },
  afro: { name: '爆炸頭', color: '#5a4038', any: true },
  curly: { name: '小捲毛', color: '#9a6a4e', any: true },
  pompadour: { name: '飛機頭', color: '#3a3140', boy: true },
  topknot: { name: '武士髻', color: '#34303f', boy: true },
  mohawk: { name: '雞冠頭', color: '#e2573f', boy: true },
} satisfies Record<string, { name: string; color: string; boy?: boolean; any?: boolean }>;
export type WigId = keyof typeof WIGS;
/** 緋紅中長髮原本和深藍短髮剪得一樣，改用自製的；其他自製髮型用自己的名字 */
export type WigStyle = WigId | 'scarlet';
export const SCARLET = '#c2404c';
export const WIG_IDS = Object.keys(WIGS) as WigId[];
export type HairId = AvatarName | WigId;
export const isWig = (id: string): id is WigId => Object.hasOwn(WIGS, id);

/** 自製的臉；做法在 scene/faces.ts */
export const NEW_FACES = {
  bean: { name: '豆豆眼小圓' },
  cat: { name: '貓眼米亞' },
  round: { name: '圓圓眼桃桃' },
  mole: { name: '淚痣雨瞳' },
  freckle: { name: '雀斑小夏' },
  star: { name: '星星眼露露' },
  smiley: { name: '瞇瞇眼阿笑', boy: true },
  bold: { name: '濃眉大川', boy: true },
  sleepy: { name: '半睡眼阿睏', boy: true },
} satisfies Record<string, { name: string; boy?: boolean }>;
export type FaceNewId = keyof typeof NEW_FACES;
export const NEW_FACE_IDS = Object.keys(NEW_FACES) as FaceNewId[];
export type FaceId = AvatarName | FaceNewId;
export const isNewFace = (id: string): id is FaceNewId => Object.hasOwn(NEW_FACES, id);

/** 膚色：原本的顏色乘上 tone；沒選就是原本的。dot 是選單上的顏色 */
export const SKINS = {
  snow: { name: '雪白', dot: '#fff1ea', tone: [1.06, 1.16, 1.24] },
  peach: { name: '蜜桃', dot: '#fbcdb4', tone: [1, 0.86, 0.82] },
  wheat: { name: '小麥', dot: '#e9bb93', tone: [0.82, 0.7, 0.6] },
  caramel: { name: '焦糖', dot: '#c68f6c', tone: [0.54, 0.415, 0.345] },
  cocoa: { name: '可可', dot: '#93614a', tone: [0.3, 0.21, 0.175] },
} as const satisfies Record<string, { name: string; dot: string; tone: readonly [number, number, number] }>;
export type SkinId = keyof typeof SKINS;
export const SKIN_IDS = Object.keys(SKINS) as SkinId[];

/** 身材；做法在 scene/builds.ts，沒選就是標準 */
export const BUILDS = {
  tall: { name: '高挑', about: '腿長長的' },
  petite: { name: '嬌小', about: '小小一隻' },
  round: { name: '圓滾滾', about: '肚子圓圓的' },
  strong: { name: '壯壯的', about: '肩膀寬寬的' },
} as const;
export type BuildId = keyof typeof BUILDS;
export const BUILD_IDS = Object.keys(BUILDS) as BuildId[];

export type Slot = 'hat' | 'glasses' | 'back';
export const SLOT_NAMES: Record<Slot, string> = { hat: '頭飾', glasses: '眼鏡', back: '背飾' };

export interface Accessory {
  slot: Slot;
  name: string;
  price: number;
  /** 跟著哪一套服裝附贈，不單獨賣；trader 是只有旅行商人會帶來賣 */
  set?: string;
}

export const ACCESSORIES = {
  catEars: { slot: 'hat', name: '貓耳髮箍', price: 300 },
  bunnyEars: { slot: 'hat', name: '兔耳髮箍', price: 300 },
  ribbon: { slot: 'hat', name: '大蝴蝶結', price: 250 },
  flowers: { slot: 'hat', name: '花圈', price: 400 },
  headphones: { slot: 'hat', name: '耳機', price: 500 },
  halo: { slot: 'hat', name: '天使光環', price: 800 },
  lopHat: { slot: 'hat', name: '垂耳兔帽', price: 0, set: 'lop' },
  batHat: { slot: 'hat', name: '小蝙蝠帽', price: 0, set: 'bat' },
  maidBand: { slot: 'hat', name: '女僕頭飾', price: 0, set: 'maid' },
  sakura: { slot: 'hat', name: '櫻花髮飾', price: 0, set: 'kimono' },
  berryHat: { slot: 'hat', name: '草莓帽', price: 0, set: 'berry' },
  witchHat: { slot: 'hat', name: '魔法師帽', price: 0, set: 'wizard' },
  santaHat: { slot: 'hat', name: '聖誕帽', price: 0, set: 'santa' },
  chefHat: { slot: 'hat', name: '主廚高帽', price: 0, set: 'chef' },
  beret: { slot: 'hat', name: '偵探貝雷帽', price: 0, set: 'detective' },
  dinoHat: { slot: 'hat', name: '恐龍頭套', price: 0, set: 'dino' },
  sailorHat: { slot: 'hat', name: '水手帽', price: 0, set: 'sailor' },
  crown: { slot: 'hat', name: '公主皇冠', price: 0, set: 'princess' },
  antenna: { slot: 'hat', name: '太空天線', price: 0, set: 'astronaut' },
  duckHat: { slot: 'hat', name: '小鴨雨帽', price: 0, set: 'duck' },
  beeHat: { slot: 'hat', name: '蜜蜂觸角帽', price: 0, set: 'bee' },
  penguinHat: { slot: 'hat', name: '企鵝頭套', price: 0, set: 'penguin' },
  pirateHat: { slot: 'hat', name: '海盜船長帽', price: 0, set: 'pirate' },
  strawHat: { slot: 'hat', name: '草帽', price: 0, set: 'farmer' },
  bunCovers: { slot: 'hat', name: '雙丸子流蘇', price: 0, set: 'qipao' },
  swanTiara: { slot: 'hat', name: '天鵝羽冠', price: 0, set: 'ballet' },
  helmet: { slot: 'hat', name: '騎士頭盔', price: 0, set: 'knight' },
  ballCap: { slot: 'hat', name: '棒球帽', price: 0, set: 'baseball' },
  jokduri: { slot: 'hat', name: '花冠小帽', price: 0, set: 'hanbok' },
  shellCrown: { slot: 'hat', name: '貝殼髮冠', price: 0, set: 'mermaid' },
  pumpkinHat: { slot: 'hat', name: '南瓜蒂帽', price: 0, set: 'pumpkin' },
  ninjaBand: { slot: 'hat', name: '忍者頭帶', price: 0, set: 'ninja' },
  bellflower: { slot: 'hat', name: '鈴蘭花帽', price: 0, set: 'fairy' },
  beanie: { slot: 'hat', name: '毛球毛帽', price: 0, set: 'puffer' },
  catHood: { slot: 'hat', name: '貓咪帽兜', price: 0, set: 'kitty' },
  nightcap: { slot: 'hat', name: '垂垂睡帽', price: 0, set: 'pajama' },
  bandana: { slot: 'hat', name: '骷髏頭巾', price: 0, set: 'deckhand' },
  alienHat: { slot: 'hat', name: '三眼外星帽', price: 0, set: 'alien' },
  pineappleHat: { slot: 'hat', name: '鳳梨葉帽', price: 0, set: 'pineapple' },
  sprout: { slot: 'hat', name: '頭頂小芽', price: 200 },
  partyHat: { slot: 'hat', name: '派對尖帽', price: 250 },
  antlers: { slot: 'hat', name: '鹿角髮箍', price: 350 },
  topHat: { slot: 'hat', name: '玫瑰小禮帽', price: 450 },
  mushroomHat: { slot: 'hat', name: '蘑菇帽', price: 500 },
  cloudHat: { slot: 'hat', name: '彩虹小雲朵', price: 800 },
  curlers: { slot: 'hat', name: '一頭髮捲', price: 350 },
  moonBand: { slot: 'hat', name: '彎月髮箍', price: 400 },
  melonHat: { slot: 'hat', name: '西瓜皮帽', price: 450 },
  lionMane: { slot: 'hat', name: '獅子鬃毛', price: 600 },
  parrot: { slot: 'hat', name: '頭頂鸚鵡', price: 900 },
  ufo: { slot: 'hat', name: '頭頂小飛碟', price: 800 },
  roundGlasses: { slot: 'glasses', name: '圓框眼鏡', price: 300 },
  sunglasses: { slot: 'glasses', name: '墨鏡', price: 400 },
  heartGlasses: { slot: 'glasses', name: '愛心眼鏡', price: 450 },
  starGlasses: { slot: 'glasses', name: '星星眼鏡', price: 450 },
  monocle: { slot: 'glasses', name: '單片眼鏡', price: 350 },
  goggles: { slot: 'glasses', name: '飛行護目鏡', price: 500 },
  catNose: { slot: 'glasses', name: '貓咪鬍鬚', price: 250 },
  sleepMask: { slot: 'glasses', name: '睡眠眼罩', price: 300 },
  eyePatch: { slot: 'glasses', name: '海盜眼罩', price: 300 },
  orangeGlasses: { slot: 'glasses', name: '橘子片眼鏡', price: 450 },
  angelWings: { slot: 'back', name: '天使翅膀', price: 1200 },
  devilWings: { slot: 'back', name: '小惡魔翅膀', price: 1200 },
  butterfly: { slot: 'back', name: '蝴蝶翅膀', price: 1500 },
  backpack: { slot: 'back', name: '小熊背包', price: 600 },
  balloons: { slot: 'back', name: '氣球束', price: 700 },
  turtleShell: { slot: 'back', name: '小龜殼', price: 800 },
  foxTail: { slot: 'back', name: '蓬蓬狐狸尾巴', price: 900 },
  rocketPack: { slot: 'back', name: '火箭背包', price: 1500 },
  pillow: { slot: 'back', name: '星星抱枕', price: 500 },
  catTail: { slot: 'back', name: '長長貓尾巴', price: 600 },
  anchor: { slot: 'back', name: '大船錨', price: 700 },
  grapes: { slot: 'back', name: '葡萄背包', price: 700 },
  broom: { slot: 'back', name: '飛天掃帚', price: 900 },
  lanternHat: { slot: 'hat', name: '元宵燈籠帽', price: 900, set: 'trader' },
  zongziHat: { slot: 'hat', name: '粽子帽', price: 800, set: 'trader' },
  pomeloHat: { slot: 'hat', name: '柚子帽', price: 800, set: 'trader' },
  countdownHat: { slot: 'hat', name: '跨年星星高帽', price: 1000, set: 'trader' },
  fez: { slot: 'hat', name: '流蘇圓筒帽', price: 800, set: 'trader' },
  featherHat: { slot: 'hat', name: '冒險家羽毛帽', price: 1000, set: 'trader' },
  featherMask: { slot: 'glasses', name: '嘉年華羽毛面具', price: 900, set: 'trader' },
  snorkel: { slot: 'glasses', name: '浮潛面鏡', price: 800, set: 'trader' },
  bedroll: { slot: 'back', name: '旅行捲毯背包', price: 1200, set: 'trader' },
  paperUmbrella: { slot: 'back', name: '油紙傘', price: 1300, set: 'trader' },
} satisfies Record<string, Accessory>;

export type AccessoryId = keyof typeof ACCESSORIES;
export const ACCESSORY_IDS = Object.keys(ACCESSORIES) as AccessoryId[];
export const accessory = (id: AccessoryId): Accessory => ACCESSORIES[id];
/** 只有旅行商人賣的配件 */
export const TRADER_WEAR_IDS = ACCESSORY_IDS.filter((id) => accessory(id).set === 'trader');

export interface Outfit {
  name: string;
  price: number;
  hat: AccessoryId;
  /** 主色；換色時改的就是它 */
  color: string;
}

export const OUTFITS = {
  // 前兩套開店就送
  lop: { name: '蜂蜜垂耳兔', price: 0, hat: 'lopHat', color: '#f6c873' },
  bat: { name: '月夜小蝙蝠', price: 0, hat: 'batHat', color: '#2c3f73' },
  chef: { name: '主廚服', price: 800, hat: 'chefHat', color: '#ffffff' },
  sailor: { name: '水手服', price: 1000, hat: 'sailorHat', color: '#3a63c8' },
  duck: { name: '小鴨雨衣', price: 1200, hat: 'duckHat', color: '#ffd23a' },
  maid: { name: '經典女僕裝', price: 1500, hat: 'maidBand', color: '#3b3350' },
  berry: { name: '草莓洋裝', price: 1500, hat: 'berryHat', color: '#ff4767' },
  detective: { name: '偵探風衣', price: 1800, hat: 'beret', color: '#c99a63' },
  santa: { name: '聖誕裝', price: 1800, hat: 'santaHat', color: '#e0303c' },
  kimono: { name: '櫻花和服', price: 2000, hat: 'sakura', color: '#ff9dbd' },
  dino: { name: '恐龍睡衣', price: 2200, hat: 'dinoHat', color: '#5ec46a' },
  wizard: { name: '星空魔法袍', price: 2500, hat: 'witchHat', color: '#5a43b0' },
  astronaut: { name: '太空裝', price: 2800, hat: 'antenna', color: '#f4f6fb' },
  princess: { name: '公主禮服', price: 3500, hat: 'crown', color: '#7cc7f5' },
  farmer: { name: '牧場吊帶褲', price: 800, hat: 'strawHat', color: '#4a78b8' },
  baseball: { name: '棒球隊服', price: 1000, hat: 'ballCap', color: '#2f6fd8' },
  bee: { name: '小蜜蜂裝', price: 1200, hat: 'beeHat', color: '#ffc928' },
  puffer: { name: '雪地羽絨衣', price: 1300, hat: 'beanie', color: '#ff8f6b' },
  penguin: { name: '企鵝裝', price: 1500, hat: 'penguinHat', color: '#3d5488' },
  pumpkin: { name: '南瓜燈裝', price: 1600, hat: 'pumpkinHat', color: '#ff9632' },
  ninja: { name: '小忍者服', price: 1800, hat: 'ninjaBand', color: '#39405e' },
  qipao: { name: '梅花旗袍', price: 2000, hat: 'bunCovers', color: '#d8304a' },
  ballet: { name: '天鵝芭蕾裝', price: 2200, hat: 'swanTiara', color: '#ffb3d1' },
  pirate: { name: '海盜船長服', price: 2400, hat: 'pirateHat', color: '#a32638' },
  fairy: { name: '花仙子裝', price: 2600, hat: 'bellflower', color: '#b98cff' },
  hanbok: { name: '彩袖韓服', price: 2800, hat: 'jokduri', color: '#ff8fae' },
  knight: { name: '小騎士鎧甲', price: 3000, hat: 'helmet', color: '#b4c0d6' },
  mermaid: { name: '美人魚禮服', price: 3500, hat: 'shellCrown', color: '#35c4b8' },
  pajama: { name: '圓點睡衣', price: 1000, hat: 'nightcap', color: '#8fb4f5' },
  deckhand: { name: '條紋水手工作服', price: 1200, hat: 'bandana', color: '#d8324a' },
  kitty: { name: '貓咪連身裝', price: 1500, hat: 'catHood', color: '#f6a552' },
  pineapple: { name: '鳳梨裝', price: 1600, hat: 'pineappleHat', color: '#ffc22e' },
  alien: { name: '外星章魚裝', price: 1800, hat: 'alienHat', color: '#6fd66b' },
} satisfies Record<string, Outfit>;

export type OutfitId = keyof typeof OUTFITS;
export const OUTFIT_IDS = Object.keys(OUTFITS) as OutfitId[];

export const COLORS = {
  black: '#33303c',
  brown: '#8a5436',
  gold: '#f2c14e',
  orange: '#f58a3c',
  red: '#e2384d',
  pink: '#ff8fb8',
  purple: '#9468d8',
  blue: '#4a86e8',
  mint: '#3fc4b0',
  green: '#62b850',
  silver: '#b9c0d0',
  white: '#fbf6ee',
} as const;
export type ColorId = keyof typeof COLORS;
export const COLOR_IDS = Object.keys(COLORS) as ColorId[];

/** 一個人完整的造型 */
export interface Look {
  face: FaceId;
  hair: HairId;
  body: AvatarName | OutfitId;
  skin?: SkinId | undefined;
  build?: BuildId | undefined;
  eyeColor?: ColorId | undefined;
  hairColor?: ColorId | undefined;
  bodyColor?: ColorId | undefined;
  hat?: AccessoryId | undefined;
  glasses?: AccessoryId | undefined;
  back?: AccessoryId | undefined;
  /** 場景專屬客人和各種體型客人的整套造型（scene/locals-*.ts、folks.ts）；有寫就蓋過 body 和 hat */
  costume?: LocalId | FolkId | DreamerId | PerformerId | 'trader' | 'courier' | 'trucker' | undefined;
  /** 隨身推著的東西（熟客故事的後來才有） */
  prop?: 'stroller' | undefined;
  /** 手上戴著戒指 */
  ring?: true | undefined;
}

export const plainLook = (name: AvatarName): Look => ({ face: name, hair: name, body: name });

/** 店裡可以換造型的四個人 */
export const ROLES = { me: '我', drink: '咖啡師', dessert: '甜點師', helper: '店員' } as const;
export type Role = keyof typeof ROLES;
export const ROLE_IDS = Object.keys(ROLES) as Role[];
export type Looks = Record<Role, Look>;

export const DEFAULT_LOOKS: Looks = {
  me: plainLook('vivi'),
  drink: plainLook('fumiriya'),
  dessert: plainLook('victoria'),
  helper: plainLook('boy'),
};

export type OwnedId = OutfitId | AccessoryId;

const has = <T extends string>(list: readonly T[], id: unknown): id is T => list.includes(id as T);
export const isOutfit = (id: string): id is OutfitId => Object.hasOwn(OUTFITS, id);

/** 開店就送的服裝和帽子；舊存檔讀進來也會補上 */
export const GIFTS: readonly OwnedId[] = OUTFIT_IDS.filter((id) => OUTFITS[id].price === 0).flatMap((id) => [id, OUTFITS[id].hat]);

export function checkOwned(saved: unknown): OwnedId[] {
  const bought = Array.isArray(saved) ? saved.filter((id): id is OwnedId => has(OUTFIT_IDS, id) || has(ACCESSORY_IDS, id)) : [];
  return [...new Set([...GIFTS, ...bought])];
}

/** 檢查存檔裡的造型：看不懂或沒買的部分，用原本的樣子代替。 */
export function checkLook(saved: unknown, role: Role, owned: readonly OwnedId[]): Look {
  const plain = DEFAULT_LOOKS[role];
  if (typeof saved !== 'object' || saved === null) return plain;
  const look = saved as Partial<Record<keyof Look, unknown>>;
  const color = (id: unknown) => (has(COLOR_IDS, id) ? id : undefined);
  const worn = (slot: Slot) => {
    const id = look[slot];
    return has(ACCESSORY_IDS, id) && accessory(id).slot === slot && owned.includes(id) ? id : undefined;
  };
  const extra: Partial<Look> = {
    eyeColor: color(look.eyeColor),
    hairColor: color(look.hairColor),
    bodyColor: color(look.bodyColor),
    hat: worn('hat'),
    glasses: worn('glasses'),
    back: worn('back'),
    skin: has(SKIN_IDS, look.skin) ? look.skin : undefined,
    build: has(BUILD_IDS, look.build) ? look.build : undefined,
  };
  return {
    face: has(AVATARS, look.face) || has(NEW_FACE_IDS, look.face) ? look.face : plain.face,
    hair: has(AVATARS, look.hair) || has(WIG_IDS, look.hair) ? look.hair : plain.hair,
    body: has(AVATARS, look.body) || (has(OUTFIT_IDS, look.body) && owned.includes(look.body)) ? look.body : plain.body,
    ...(Object.fromEntries(Object.entries(extra).filter(([, v]) => v !== undefined)) as Partial<Look>),
  };
}

export function checkLooks(saved: unknown, owned: readonly OwnedId[]): Looks {
  const looks = (typeof saved === 'object' && saved !== null ? saved : {}) as Record<string, unknown>;
  return Object.fromEntries(ROLE_IDS.map((role) => [role, checkLook(looks[role], role, owned)])) as Looks;
}
