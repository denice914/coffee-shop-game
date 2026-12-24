// 家具目錄：名稱、佔地、價格、舒適度和解鎖條件。模型在 scene/room.ts（原本就有的）和 scene/ 底下各套風格的檔案。
// 新增家具：在那一套（SWEETS、STARS_SET、FOREST）加一筆，再到同一套的模型檔加同名的模型。
// 新增風格：寫一套目錄加進 STYLES，再寫一個模型檔加進 room.ts 的 MODELS。
// 牆面裝飾（wall）掛在左牆、吧台小物（counter）擺在吧台後緣，能放的範圍看 layout.ts 的 wallRuns、counterRuns。
import type { Box } from './nav.ts';
import type { DreamId } from './dreams.ts';
import type { StoryId } from './stories.ts';

/** 店裡原本就有的家具，件數看擴建等級 */
export type BaseKind = 'table' | 'planter' | 'plant' | 'piano' | 'easel' | 'mascot' | 'patio';

export type Category = 'seat' | 'dining' | 'rug' | 'plant' | 'lamp' | 'shelf' | 'toy' | 'wall' | 'counter' | 'petcare' | 'big';

export const CATEGORIES: Record<Category, string> = {
  seat: '🛋️ 座位',
  dining: '🪑 桌椅',
  rug: '🧶 地毯',
  plant: '🌸 植物',
  lamp: '💡 燈飾',
  shelf: '🧁 櫃架',
  toy: '🎠 擺飾',
  wall: '🖼️ 牆面',
  counter: '☕ 吧台',
  petcare: '🧺 寵物用品',
  big: '🎡 大型擺設',
};

/** 吧台檯面的高度 */
export const COUNTER_TOP = 0.95;
/** 牆面裝飾掛在左牆上，底邊離地多高 */
export const WALL_LIFT = 1.15;

/** 達成目標才能免費領的家具 */
export interface Goal {
  /** trader：只有旅行商人會帶來賣，家具商店買不到 */
  kind: 'served' | 'days' | 'level' | 'stars' | 'sold' | 'story' | 'dream' | 'minis' | 'trader';
  count: number;
  /** kind 是 story 時：哪一個熟客故事要演完幾段 */
  story?: StoryId;
  /** kind 是 dream 時：哪一個夢要做過 */
  dream?: DreamId;
}

/** 貨架的一格：可以擺一種商品。y 是層板高度，商品排在左右 half 之間。 */
export interface Rack {
  y: number;
  half: number;
  /** 最多看得到幾個 */
  count: number;
}

/** 點了會怎麼動：三種樂器會奏樂，其他的會轉圈、彈跳、發射、飄起來、看流星、搖晃、許願 */
export type PlayKind = 'piano' | 'jukebox' | 'musicBox' | 'spin' | 'hop' | 'launch' | 'float' | 'stargaze' | 'rock' | 'wish';

export interface Furniture {
  name: string;
  icon: string;
  /** 佔地範圍和走路要繞開的部分，以家具中心為準。[左, 後, 右, 前] */
  box: Box;
  solids: Box[];
  height: number;
  /** 擺出來加多少舒適度 */
  comfort: number;
  /** 客人可以坐，算一張桌子 */
  seat?: true;
  /** 鋪在地上，可以踩過去，上面也能放別的家具 */
  flat?: true;
  /** 可以擺商品的貨架 */
  racks?: Rack[];
  /** 可以互動 */
  play?: PlayKind;
  /** 掛在左牆上，或放在吧台檯面上；不佔地板 */
  mount?: 'wall' | 'counter';
  /** 模型底部離地多高（牆面和吧台的東西） */
  lift?: number;
  /** 有 sale 的才會出現在家具商店 */
  sale?: { category: Category; price: number; goal?: Goal };
  /** 寵物用品：店裡哪種寵物會來用，和牠趴、坐的位置（以家具中心為準，[x, 高度, y]） */
  rest?: { for: 'cat' | 'dog' | 'any'; spots: [number, number, number][] };
  /** 大型擺設一直在動的部分：轉圈、上下飄、左右搖、像摩天輪一樣直立轉；at 是轉軸的位置 */
  motion?: { kind: 'spin' | 'bob' | 'rock' | 'roll'; at: [number, number, number]; speed: number };
}

const TABLE: Pick<Furniture, 'box' | 'solids' | 'height' | 'seat'> = {
  box: [-1.6, -0.95, 0.97, 0.95],
  solids: [[-1.55, -0.92, -0.6, 0.92], [-0.42, -0.65, 0.42, 0.65], [0.49, -0.08, 0.95, 0.38]],
  height: 0.9,
  seat: true,
};

const BASE: Record<BaseKind, Furniture> = {
  table: { name: '座位', icon: '🛋️', ...TABLE, comfort: 0 },
  planter: { name: '花架', icon: '🌷', box: [-0.55, -0.17, 0.55, 0.17], solids: [[-0.55, -0.17, 0.55, 0.17]], height: 0.9, comfort: 1 },
  plant: { name: '盆栽', icon: '🪴', box: [-0.28, -0.28, 0.28, 0.28], solids: [[-0.22, -0.22, 0.22, 0.22]], height: 1, comfort: 1 },
  piano: { name: '鋼琴', icon: '🎹', box: [-1, -0.8, 0.45, 0.8], solids: [[-1, -0.25, -0.5, 0.25], [-0.5, -0.8, 0.45, 0.8]], height: 1.3, comfort: 1, play: 'piano' },
  easel: { name: '立牌', icon: '🪧', box: [-0.4, -0.6, 0.4, 0.2], solids: [[-0.4, -0.5, 0.4, 0.15]], height: 1.3, comfort: 1 },
  mascot: { name: '大擺飾', icon: '🧸', box: [-0.65, -0.75, 0.65, 0.95], solids: [[-0.5, -0.6, 0.5, 0.8]], height: 1.4, comfort: 1 },
  // 蓋了露台才有的戶外座位，外形跟著場景（scene/terrace.ts）
  patio: { name: '露台座位', icon: '⛱️', ...TABLE, comfort: 1 },
};

const seat = (name: string, icon: string, price: number, comfort: number, goal?: Goal): Furniture => ({
  name, icon, ...TABLE, comfort, sale: { category: 'seat', price, ...(goal && { goal }) },
});

const rug = (name: string, icon: string, w: number, d: number, price: number, comfort: number): Furniture => ({
  name, icon, box: [-w / 2, -d / 2, w / 2, d / 2], solids: [], height: 0.04, comfort, flat: true, sale: { category: 'rug', price },
});

const thing = (category: Category, name: string, icon: string, [w, d, height]: [number, number, number], price: number, comfort: number, goal?: Goal): Furniture => {
  const box: Box = [-w / 2, -d / 2, w / 2, d / 2];
  return { name, icon, box, solids: [box], height, comfort, sale: { category, price, ...(goal && { goal }) } };
};

/** 桌椅組：和沙發座位一樣大，客人坐在左邊的椅子上 */
const dining = (name: string, icon: string, price: number, comfort: number, goal?: Goal): Furniture => ({
  name, icon, ...TABLE, comfort, sale: { category: 'dining', price, ...(goal && { goal }) },
});

/** 牆面裝飾：[寬, 高]；box 的 x 是離牆多遠，y 是沿著牆的範圍 */
const wall = (name: string, icon: string, [w, height]: [number, number], price: number, comfort: number, goal?: Goal): Furniture => ({
  name, icon, box: [0, -w / 2, 0.25, w / 2], solids: [], height, comfort, mount: 'wall', lift: WALL_LIFT, sale: { category: 'wall', price, ...(goal && { goal }) },
});

/** 吧台小物：[寬, 深, 高]，放在吧台後半邊 */
const counter = (name: string, icon: string, [w, d, height]: [number, number, number], price: number, comfort: number, goal?: Goal): Furniture => ({
  name, icon, box: [-w / 2, -d / 2, w / 2, d / 2], solids: [], height, comfort, mount: 'counter', lift: COUNTER_TOP, sale: { category: 'counter', price, ...(goal && { goal }) },
});

/** 寵物用品：[寬, 深, 高]，spots 是寵物趴的地方 */
const petcare = (name: string, icon: string, size: [number, number, number], price: number, comfort: number, kind: 'cat' | 'dog' | 'any', spots: [number, number, number][], goal?: Goal): Furniture => ({
  ...thing('petcare', name, icon, size, price, comfort, goal),
  rest: { for: kind, spots },
});

/** 大型擺設：佔很大一塊、一直在動，舒適度很高 */
const big = (name: string, icon: string, size: [number, number, number], price: number, comfort: number, motion: Furniture['motion'], goal?: Goal): Furniture => ({
  ...thing('big', name, icon, size, price, comfort, goal),
  motion,
});

/** 貨架：每層是 [高度, 左右各多寬, 看得到幾個]。 */
const shelf = (name: string, icon: string, size: [number, number, number], price: number, comfort: number, racks: [number, number, number][]): Furniture => ({
  ...thing('shelf', name, icon, size, price, comfort),
  racks: racks.map(([y, half, count]) => ({ y, half, count })),
});

/** 第一套風格：草莓甜點屋，共 30 件。 */
const SWEETS = {
  berrySeat: seat('草莓沙發座', '🍓', 900, 10),
  cakeSeat: seat('奶油蛋糕座', '🍰', 1200, 13),
  heartSeat: seat('愛心雙人座', '💗', 0, 16, { kind: 'served', count: 100 }),

  berryRug: rug('草莓地毯', '🍓', 1.9, 2, 180, 4),
  heartRug: rug('愛心地毯', '💗', 2, 1.8, 220, 4),
  cookieRug: rug('餅乾圓毯', '🍪', 1.7, 1.7, 150, 3),
  picnicRug: rug('野餐格紋毯', '🧺', 2.6, 1.8, 260, 5),

  berryPot: thing('plant', '草莓盆栽', '🍓', [0.6, 0.6, 0.8], 160, 4),
  roseStand: thing('plant', '玫瑰花柱', '🌹', [0.6, 0.6, 1.7], 320, 6),
  berryTower: thing('plant', '三層草莓塔', '🪴', [0.8, 0.8, 1.4], 380, 7),
  cherryTree: thing('plant', '室內櫻花樹', '🌸', [0.9, 0.9, 2.3], 0, 12, { kind: 'days', count: 10 }),

  berryLamp: thing('lamp', '草莓立燈', '🍓', [0.55, 0.55, 1.7], 300, 6),
  coneLamp: thing('lamp', '霜淇淋立燈', '🍦', [0.55, 0.55, 1.6], 350, 6),
  candyLamp: thing('lamp', '拐杖糖燈', '🍭', [0.7, 0.45, 1.8], 420, 7),

  jamShelf: shelf('果醬層架', '🍯', [1.3, 0.5, 1.6], 450, 8, [[1.08, 0.44, 5], [0.61, 0.44, 5], [0.14, 0.44, 5]]),
  cakeCase: shelf('蛋糕展示櫃', '🍰', [1.4, 0.7, 1.4], 900, 13, [[0.92, 0.48, 4], [0.54, 0.48, 4]]),
  teaCart: shelf('下午茶推車', '🫖', [1.1, 0.65, 1.1], 520, 9, [[0.73, 0.3, 3], [0.27, 0.3, 3]]),
  giftTable: shelf('禮物小桌', '🎁', [0.9, 0.9, 1.1], 340, 6, [[0.55, 0.25, 3]]),
  bookShelf: shelf('食譜書櫃', '📚', [1.1, 0.5, 1.5], 480, 8, [[0.99, 0.34, 4], [0.55, 0.34, 4]]),

  jukebox: { ...thing('toy', '點唱機', '🎵', [0.95, 0.65, 1.6], 1100, 15), play: 'jukebox' },
  gingerHouse: thing('toy', '薑餅屋', '🏠', [1.2, 1.1, 1.5], 800, 12),
  balloons: thing('toy', '氣球束', '🎈', [0.6, 0.6, 1.9], 140, 3),
  bunny: { ...thing('toy', '兔子玩偶', '🐰', [1, 1, 1.5], 560, 9), play: 'hop' },
  bigBerry: thing('toy', '巨大草莓', '🍓', [0.9, 0.9, 1.2], 380, 7),
  bigCupcake: thing('toy', '巨大杯子蛋糕', '🧁', [1, 1, 1.5], 700, 11),
  iceSign: thing('toy', '霜淇淋招牌', '🍦', [0.6, 0.5, 1.4], 260, 5),
  trophy: thing('toy', '金咖啡杯獎座', '🏆', [0.7, 0.7, 1.4], 0, 12, { kind: 'stars', count: 3 }),
  cakeTower: thing('toy', '五層大蛋糕', '🎂', [1.1, 1.1, 2], 0, 16, { kind: 'served', count: 300 }),
  fountain: thing('toy', '巧克力噴泉', '🍫', [1.1, 1.1, 1.5], 0, 16, { kind: 'level', count: 2 }),
  carousel: { ...thing('toy', '旋轉木馬', '🎠', [1.7, 1.7, 2.1], 0, 22, { kind: 'served', count: 600 }), play: 'spin' },
} satisfies Record<string, Furniture>;

/** 第二套風格：星空月夜，共 30 件，很多件晚上會亮。 */
const STARS_SET = {
  moonSeat: seat('彎月沙發座', '🌙', 950, 10),
  cloudSeat: seat('雲朵沙發座', '☁️', 1250, 13),
  galaxySeat: seat('銀河雙人座', '🌌', 0, 16, { kind: 'days', count: 20 }),

  starRug: rug('星星地毯', '⭐', 2, 2, 190, 4),
  moonRug: rug('月亮地毯', '🌙', 1.9, 1.9, 220, 4),
  cloudRug: rug('雲朵地毯', '☁️', 2.2, 1.5, 160, 3),
  skyRug: rug('星座長毯', '✨', 2.7, 1.8, 280, 5),

  bellPot: thing('plant', '夜光鈴蘭', '🪻', [0.6, 0.6, 1], 170, 4),
  lavender: thing('plant', '薰衣草花箱', '💜', [1.1, 0.45, 0.9], 250, 5),
  moonMush: thing('plant', '月光蘑菇', '🍄', [0.8, 0.8, 1], 330, 6),
  starTree: thing('plant', '星星燈樹', '🌟', [1, 1, 2.2], 0, 12, { kind: 'sold', count: 30 }),

  moonLamp: thing('lamp', '彎月立燈', '🌙', [0.6, 0.55, 1.8], 320, 6),
  starLamp: thing('lamp', '星星立燈', '⭐', [0.6, 0.55, 1.7], 360, 6),
  planetLamp: thing('lamp', '土星立燈', '🪐', [0.75, 0.6, 1.7], 430, 7),

  moonShelf: shelf('彎月層架', '🌙', [1.3, 0.5, 1.9], 470, 8, [[1.1, 0.44, 5], [0.62, 0.44, 5], [0.14, 0.44, 5]]),
  starCase: shelf('星空展示櫃', '🌌', [1.4, 0.7, 1.6], 950, 13, [[0.92, 0.48, 4], [0.54, 0.48, 4]]),
  cometCart: shelf('流星推車', '🌠', [1.2, 0.65, 1.2], 540, 9, [[0.73, 0.3, 3], [0.27, 0.3, 3]]),
  wishTable: shelf('許願瓶小桌', '🫙', [0.9, 0.9, 1], 350, 6, [[0.55, 0.25, 3]]),
  starBooks: shelf('天文書櫃', '📚', [1.1, 0.5, 1.7], 500, 8, [[0.99, 0.34, 4], [0.55, 0.34, 4]]),

  telescope: { ...thing('toy', '天文望遠鏡', '🔭', [1.1, 1.1, 1.6], 1000, 14), play: 'stargaze' },
  rocket: { ...thing('toy', '玩具火箭', '🚀', [0.9, 0.9, 1.8], 820, 12), play: 'launch' },
  globe: thing('toy', '星球儀', '🌏', [0.8, 0.7, 1.3], 420, 7),
  sheep: thing('toy', '綿羊玩偶', '🐑', [1.1, 1, 1.2], 580, 9),
  owl: thing('toy', '貓頭鷹玩偶', '🦉', [0.8, 0.75, 1.1], 400, 7),
  pillows: thing('toy', '星月抱枕堆', '💤', [1, 0.9, 0.8], 180, 4),
  musicBox: { ...thing('toy', '月夜音樂盒', '🎶', [0.9, 0.9, 1.4], 680, 10), play: 'musicBox' },
  saturn: thing('toy', '巨大土星', '🪐', [1.4, 1.2, 1.7], 0, 16, { kind: 'sold', count: 150 }),
  ufo: { ...thing('toy', '小飛碟', '🛸', [1.2, 1.2, 1.6], 0, 16, { kind: 'level', count: 3 }), play: 'float' },
  wishBall: thing('toy', '星願水晶球', '🔮', [0.9, 0.9, 1.5], 0, 18, { kind: 'stars', count: 5 }),
  castle: thing('toy', '星空城堡', '🏰', [1.7, 1.5, 2.2], 0, 22, { kind: 'served', count: 1000 }),
} satisfies Record<string, Furniture>;

/** 第三套風格：森林樹屋，共 30 件。 */
const FOREST = {
  stumpSeat: seat('圓木沙發座', '🪵', 950, 10),
  mushSeat: seat('蘑菇沙發座', '🍄', 1250, 13),
  nestSeat: seat('鳥巢雙人座', '🪺', 0, 16, { kind: 'sold', count: 80 }),

  leafRug: rug('大葉子地毯', '🍃', 2.5, 1.6, 200, 4),
  mossRug: rug('青苔花毯', '🌿', 2, 1.6, 170, 4),
  ringRug: rug('年輪圓毯', '🪵', 1.95, 1.9, 160, 3),
  daisyRug: rug('雛菊地毯', '🌼', 2.05, 2.05, 270, 5),

  fernPot: thing('plant', '樹樁蕨類', '🌿', [0.7, 0.7, 0.9], 170, 4),
  mushPot: thing('plant', '蘑菇小花園', '🍄', [0.7, 0.55, 1], 260, 5),
  vinePost: thing('plant', '紫藤花柱', '🪻', [0.6, 0.6, 1.6], 340, 6),
  bigTree: thing('plant', '鞦韆大樹', '🌳', [1.2, 1.1, 2.3], 0, 12, { kind: 'days', count: 30 }),

  mushLamp: thing('lamp', '蘑菇立燈', '🍄', [0.6, 0.6, 1.5], 310, 6),
  lanternLamp: thing('lamp', '樹枝提燈', '🏮', [0.75, 0.55, 1.75], 370, 6),
  acornLamp: thing('lamp', '橡實立燈', '🌰', [0.55, 0.55, 1.65], 420, 7),

  trunkShelf: shelf('樹幹層架', '🌳', [1.35, 0.5, 1.8], 460, 8, [[1.08, 0.44, 5], [0.61, 0.44, 5], [0.14, 0.44, 5]]),
  logCase: shelf('圓木展示櫃', '🪵', [1.4, 0.7, 1.45], 920, 13, [[0.92, 0.48, 4], [0.54, 0.48, 4]]),
  barrelCart: shelf('木桶推車', '🛒', [1.2, 0.65, 1.3], 530, 9, [[0.73, 0.3, 3], [0.27, 0.3, 3]]),
  stumpTable: shelf('樹樁小桌', '🪵', [0.9, 0.9, 0.9], 340, 6, [[0.55, 0.22, 3]]),
  birdBooks: shelf('鳥屋書櫃', '🐦', [1.1, 0.5, 1.8], 490, 8, [[0.99, 0.34, 4], [0.55, 0.34, 4]]),

  frog: { ...thing('toy', '青蛙王子', '🐸', [0.95, 0.9, 0.8], 520, 8), play: 'hop' },
  deer: { ...thing('toy', '小鹿搖搖馬', '🦌', [0.75, 1.5, 1.7], 860, 12), play: 'rock' },
  well: { ...thing('toy', '許願井', '🪙', [1.2, 1.1, 1.7], 0, 16, { kind: 'sold', count: 200 }), play: 'wish' },
  bear: thing('toy', '蜂蜜小熊', '🐻', [0.9, 0.95, 1.3], 600, 9),
  hedgehog: thing('toy', '刺蝟玩偶', '🦔', [0.8, 1.05, 0.9], 400, 7),
  squirrel: thing('toy', '松鼠樹樁', '🐿️', [0.85, 0.9, 1.3], 0, 10, { kind: 'level', count: 1 }),
  campfire: thing('toy', '營火', '🔥', [1.15, 0.95, 0.8], 380, 7),
  beehive: thing('toy', '蜂蜜蜂窩', '🐝', [0.9, 0.6, 1.2], 280, 5),
  signpost: thing('toy', '森林路標', '🪧', [0.9, 0.5, 1.55], 180, 4),
  giantMush: thing('toy', '巨大蘑菇', '🍄', [1.45, 1.45, 1.8], 0, 16, { kind: 'stars', count: 4 }),
  treehouse: thing('toy', '夢幻樹屋', '🏡', [1.7, 1.8, 2.5], 0, 22, { kind: 'served', count: 1500 }),
} satisfies Record<string, Furniture>;

/** 第四套風格：和風茶屋，共 20 件。 */
const TEA = {
  shojiSeat: seat('紙門沙發座', '🏯', 950, 10),
  fanSeat: seat('摺扇沙發座', '🪭', 1250, 13),
  gateSeat: seat('鳥居雙人座', '⛩️', 0, 16, { kind: 'served', count: 300 }),

  tatamiRug: rug('榻榻米', '🟩', 2.2, 1.6, 210, 4),
  waveRug: rug('青海波圓毯', '🌊', 1.9, 1.9, 190, 4),
  koiRug: rug('錦鯉池地毯', '🎏', 2.4, 1.6, 260, 5),

  bonsai: thing('plant', '松樹盆景', '🌲', [0.8, 0.6, 0.9], 280, 5),
  bamboo: thing('plant', '竹林盆栽', '🎋', [0.7, 0.7, 2], 230, 5),
  maple: thing('plant', '紅葉楓樹', '🍁', [1.1, 1.1, 2.2], 0, 12, { kind: 'days', count: 20 }),

  stoneLamp: thing('lamp', '石燈籠', '🏮', [0.6, 0.6, 1.4], 330, 6),
  paperLamp: thing('lamp', '和紙圓燈', '🏮', [0.6, 0.6, 1.7], 380, 6),

  stepShelf: shelf('違棚層架', '🗄️', [1.4, 0.5, 1.7], 480, 8, [[1.2, 0.3, 3], [0.75, 0.55, 4], [0.12, 0.55, 4]]),
  tansu: shelf('和風抽屜櫃', '🧰', [1.4, 0.55, 1.6], 620, 9, [[1.32, 0.45, 3], [0.88, 0.5, 4]]),
  snackCart: shelf('茶點推車', '🍡', [1.1, 0.6, 1.1], 420, 7, [[0.78, 0.35, 3], [0.3, 0.35, 3]]),

  luckyCat: { ...thing('toy', '招手貓', '🐱', [0.7, 0.6, 1.1], 450, 7), play: 'hop' },
  taiko: { ...thing('toy', '太鼓', '🥁', [1, 0.8, 1.2], 680, 9), play: 'jukebox' },
  daruma: { ...thing('toy', '不倒翁', '🔴', [0.75, 0.75, 1], 300, 6), play: 'rock' },
  bambooFountain: { ...thing('toy', '竹筒添水', '🎍', [1.2, 0.8, 1], 520, 8), play: 'wish' },
  zenGarden: thing('toy', '枯山水庭', '🪨', [1.6, 1.2, 0.7], 0, 14, { kind: 'stars', count: 3 }),
  pagoda: thing('toy', '五重塔', '🏯', [1.2, 1.2, 2.5], 0, 20, { kind: 'served', count: 800 }),
} satisfies Record<string, Furniture>;

/** 第五套風格：天空雲朵，共 20 件。 */
const SKY = {
  puffSeat: seat('雲朵沙發座', '☁️', 980, 10),
  balloonSeat: seat('氣球沙發座', '🎈', 1280, 13),
  wingSeat: seat('翅膀雙人座', '🪽', 0, 16, { kind: 'stars', count: 4 }),

  puffRug: rug('雲朵地毯', '☁️', 2.3, 1.6, 190, 4),
  rainbowRug: rug('彩虹地毯', '🌈', 2.2, 1.3, 240, 5),
  sunRug: rug('太陽圓毯', '☀️', 1.9, 1.9, 200, 4),

  cloudPot: thing('plant', '雲朵造型樹', '🌳', [0.7, 0.7, 1.6], 260, 5),
  dandelion: thing('plant', '蒲公英花盆', '🌼', [0.6, 0.6, 1.3], 210, 4),
  sunflower: thing('plant', '向日葵花叢', '🌻', [0.8, 0.8, 1.9], 0, 12, { kind: 'days', count: 15 }),

  sunLamp: thing('lamp', '太陽立燈', '☀️', [0.6, 0.6, 1.8], 360, 6),
  rainLamp: thing('lamp', '雨滴雲燈', '🌧️', [0.7, 0.6, 1.8], 400, 7),

  airship: shelf('飛船貨架', '🚀', [1.4, 0.6, 2], 700, 10, [[0.72, 0.5, 4], [0.24, 0.5, 4]]),
  cloudStack: shelf('雲朵層架', '☁️', [1.3, 0.5, 1.6], 480, 8, [[1.05, 0.42, 4], [0.55, 0.45, 4]]),
  kiteRack: shelf('風箏梯架', '🪁', [1.2, 0.55, 1.8], 420, 7, [[1.1, 0.3, 3], [0.62, 0.38, 3], [0.14, 0.45, 4]]),

  bluebird: { ...thing('toy', '青鳥抱枕', '🐦', [0.8, 0.7, 0.9], 420, 7), play: 'hop' },
  plane: { ...thing('toy', '紙飛機', '✈️', [1.2, 0.9, 1.1], 560, 8), play: 'launch' },
  windmill: { ...thing('toy', '彩色風車', '🌀', [0.8, 0.8, 1.9], 640, 9), play: 'spin' },
  balloon: { ...thing('toy', '熱氣球', '🎈', [1.2, 1.2, 2.4], 0, 16, { kind: 'level', count: 2 }), play: 'float' },
  rainbow: thing('toy', '彩虹拱門', '🌈', [1.8, 0.6, 1.9], 0, 15, { kind: 'sold', count: 100 }),
  skyIsland: thing('toy', '天空小島', '🏝️', [1.5, 1.4, 2.2], 0, 20, { kind: 'served', count: 1200 }),
} satisfies Record<string, Furniture>;

/** 第六套風格：花園溫室，共 20 件。 */
const GARDEN = {
  benchSeat: seat('公園長椅座', '🪑', 920, 10),
  archSeat: seat('玫瑰拱門座', '🌹', 1260, 13),
  hedgeSeat: seat('樹籬雙人座', '🌳', 0, 16, { kind: 'days', count: 40 }),

  lawnRug: rug('草皮花邊毯', '🌱', 2.2, 1.6, 180, 4),
  stoneRug: rug('踏腳石圓毯', '🪨', 1.9, 1.9, 200, 4),
  tulipRug: rug('鬱金香地毯', '🌷', 1.8, 2.1, 240, 5),

  tulipBox: thing('plant', '鬱金香花箱', '🌷', [1.0, 0.45, 0.8], 220, 5),
  rosebush: thing('plant', '玫瑰花叢', '🌹', [0.8, 0.8, 1.2], 300, 6),
  topiary: thing('plant', '兔子造型樹', '🐰', [0.9, 0.8, 1.7], 0, 12, { kind: 'days', count: 25 }),

  postLamp: thing('lamp', '花園路燈', '🏮', [0.55, 0.55, 2], 340, 6),
  bellLamp: thing('lamp', '鈴蘭立燈', '🔔', [0.7, 0.6, 1.7], 410, 7),

  pottingBench: shelf('園藝工作台', '🪴', [1.4, 0.6, 1.5], 520, 8, [[0.82, 0.5, 4], [0.24, 0.5, 4]]),
  glassCase: shelf('溫室玻璃櫃', '🏠', [1.2, 0.55, 1.9], 760, 11, [[1.2, 0.42, 3], [0.7, 0.42, 3], [0.2, 0.42, 3]]),
  barrow: shelf('手推車花架', '🛒', [1.3, 0.7, 1.0], 380, 7, [[0.52, 0.32, 3]]),

  gnome: { ...thing('toy', '花園小矮人', '🧙', [0.6, 0.6, 1.1], 380, 6), play: 'hop' },
  ladybug: { ...thing('toy', '瓢蟲搖搖馬', '🐞', [0.8, 1.2, 0.9], 720, 10), play: 'rock' },
  scarecrow: { ...thing('toy', '稻草人', '🧑‍🌾', [1.0, 0.6, 1.9], 480, 7), play: 'spin' },
  birdBath: { ...thing('toy', '小鳥浴盆', '🐦', [0.9, 0.9, 1.1], 540, 8), play: 'wish' },
  tierFountain: thing('toy', '三層噴泉', '⛲', [1.4, 1.4, 1.8], 0, 16, { kind: 'sold', count: 150 }),
  gazebo: thing('toy', '白色涼亭', '🏛️', [1.7, 1.7, 2.4], 0, 20, { kind: 'served', count: 1000 }),
} satisfies Record<string, Furniture>;

/** 第七套風格：冬日小屋，共 20 件。 */
const WINTER = {
  knitSeat: seat('毛線沙發座', '🧶', 960, 10),
  sledSeat: seat('雪橇沙發座', '🛷', 1300, 13),
  iglooSeat: seat('冰屋雙人座', '🧊', 0, 16, { kind: 'served', count: 600 }),

  flakeRug: rug('雪花地毯', '❄️', 2, 2, 210, 4),
  sheepRug: rug('綿羊毛毯', '🐑', 2.1, 1.6, 230, 5),
  plaidRug: rug('紅格子毯', '🟥', 2.2, 1.6, 180, 4),

  snowPine: thing('plant', '雪松盆栽', '🌲', [0.8, 0.8, 1.8], 270, 5),
  holly: thing('plant', '冬青花環架', '🎄', [0.8, 0.5, 1.4], 240, 5),
  xmasTree: thing('plant', '聖誕樹', '🎄', [1.2, 1.2, 2.4], 0, 13, { kind: 'days', count: 35 }),

  candleLamp: thing('lamp', '蠟燭燭台', '🕯️', [0.6, 0.6, 1.6], 320, 6),
  iceLamp: thing('lamp', '冰晶立燈', '💎', [0.6, 0.6, 1.7], 430, 7),

  woodRack: shelf('柴火架', '🪵', [1.3, 0.55, 1.5], 450, 8, [[1.0, 0.45, 4], [0.5, 0.45, 4]]),
  giftStack: shelf('禮物盒層架', '🎁', [1.2, 0.6, 1.6], 560, 9, [[1.12, 0.3, 3], [0.62, 0.42, 3]]),
  cocoaCart: shelf('熱可可推車', '☕', [1.2, 0.6, 1.4], 620, 9, [[0.86, 0.4, 3], [0.32, 0.4, 3]]),

  snowman: { ...thing('toy', '雪人', '⛄', [0.8, 0.8, 1.5], 380, 7), play: 'hop' },
  penguin: { ...thing('toy', '企鵝搖搖', '🐧', [0.7, 1.1, 1.0], 620, 9), play: 'rock' },
  snowGlobe: { ...thing('toy', '雪花水晶球', '🔮', [0.7, 0.7, 0.9], 700, 10), play: 'musicBox' },
  fox: thing('toy', '北極狐玩偶', '🦊', [0.9, 0.7, 0.8], 450, 7),
  iceCastle: thing('toy', '冰雪城堡', '🏰', [1.5, 1.3, 2.2], 0, 16, { kind: 'stars', count: 4 }),
  sleigh: thing('toy', '麋鹿雪橇', '🛷', [1.8, 1.0, 1.6], 0, 20, { kind: 'served', count: 1500 }),
} satisfies Record<string, Furniture>;

/** 第八套風格：魔法城堡，共 20 件。 */
const MAGIC = {
  throneSeat: seat('國王寶座', '👑', 1000, 10),
  bookSeat: seat('魔法書沙發座', '📖', 1320, 13),
  dragonSeat: seat('小龍雙人座', '🐉', 0, 16, { kind: 'served', count: 900 }),

  runeRug: rug('魔法陣地毯', '🔯', 2, 2, 230, 5),
  flyingRug: rug('飛天魔毯', '🧞', 2.3, 1.5, 260, 5),
  shieldRug: rug('盾牌紋章毯', '🛡️', 1.7, 2.0, 200, 4),

  crystalFern: thing('plant', '水晶蕨', '💎', [0.7, 0.7, 1.2], 290, 5),
  roseDome: thing('plant', '魔法玫瑰', '🌹', [0.6, 0.6, 1.2], 340, 6),
  orbTree: thing('plant', '光球魔法樹', '🌳', [1.1, 1.1, 2.3], 0, 13, { kind: 'days', count: 50 }),

  candelabra: thing('lamp', '金色燭台', '🕯️', [0.7, 0.5, 1.8], 380, 6),
  wandLamp: thing('lamp', '魔杖立燈', '🪄', [0.5, 0.5, 1.9], 440, 7),

  potionShelf: shelf('藥水櫃', '🧪', [1.3, 0.5, 1.9], 620, 9, [[1.15, 0.45, 4], [0.65, 0.45, 4], [0.15, 0.45, 4]]),
  bookTower: shelf('書塔', '📚', [1.0, 0.8, 2.2], 700, 10, [[1.2, 0.3, 3], [0.65, 0.3, 3]]),
  treasure: shelf('寶箱', '💰', [1.1, 0.7, 0.9], 450, 7, [[0.5, 0.36, 3]]),

  cauldron: { ...thing('toy', '魔法大鍋', '🫕', [1.0, 1.0, 1.0], 560, 8), play: 'wish' },
  broom: { ...thing('toy', '飛天掃帚', '🧹', [1.2, 0.6, 1.3], 600, 9), play: 'float' },
  magicOwl: { ...thing('toy', '貓頭鷹', '🦉', [0.6, 0.6, 1.4], 420, 7), play: 'hop' },
  armor: thing('toy', '騎士盔甲', '🛡️', [0.8, 0.6, 1.9], 520, 8),
  dragonEgg: thing('toy', '龍蛋巢', '🥚', [1.1, 1.1, 1.1], 0, 16, { kind: 'stars', count: 5 }),
  wizardTower: thing('toy', '巫師塔', '🗼', [1.4, 1.4, 2.6], 0, 22, { kind: 'served', count: 2000 }),
} satisfies Record<string, Furniture>;

/** 第九套風格：海洋世界，共 20 件。 */
const OCEAN = {
  shellSeat: seat('扇貝沙發座', '🐚', 1000, 10),
  boatSeat: seat('小帆船座', '⛵', 1280, 13),
  whaleSeat: seat('鯨魚雙人座', '🐳', 0, 16, { kind: 'served', count: 1000 }),

  starfishRug: rug('海星地毯', '⭐', 2, 2, 220, 5),
  fishRug: rug('小魚地毯', '🐟', 2.4, 1.4, 240, 5),
  bubbleRug: rug('泡泡地毯', '🫧', 2, 1.8, 190, 4),

  kelp: thing('plant', '海帶盆栽', '🌿', [0.7, 0.7, 1.6], 260, 5),
  coralPot: thing('plant', '珊瑚礁', '🪸', [0.8, 0.8, 1.0], 330, 6),
  coralTree: thing('plant', '大扇珊瑚', '🪸', [1.2, 0.8, 2.2], 0, 13, { kind: 'days', count: 40 }),

  jellyLamp: thing('lamp', '水母立燈', '🪼', [0.7, 0.7, 1.8], 400, 7),
  lighthouse: thing('lamp', '燈塔燈', '🗼', [0.7, 0.7, 2.0], 460, 7),

  crateStack: shelf('漁貨木箱', '📦', [1.1, 0.6, 1.5], 560, 8, [[1.06, 0.4, 3], [0.56, 0.4, 3], [0.06, 0.4, 3]]),
  sailShelf: shelf('帆船貨架', '⛵', [1.5, 0.6, 2.0], 680, 10, [[1.15, 0.32, 3], [0.45, 0.5, 4]]),
  barrel: shelf('木桶小攤', '🛢️', [0.9, 0.9, 1.0], 420, 6, [[0.95, 0.28, 3]]),

  octopus: { ...thing('toy', '章魚寶寶', '🐙', [0.9, 0.9, 1.0], 450, 7), play: 'hop' },
  turtle: { ...thing('toy', '海龜', '🐢', [1.1, 0.9, 0.7], 480, 7), play: 'rock' },
  submarine: { ...thing('toy', '黃色潛水艇', '🚢', [1.4, 0.7, 1.3], 620, 9), play: 'float' },
  shipWheel: { ...thing('toy', '船舵', '☸️', [0.9, 0.5, 1.5], 520, 8), play: 'spin' },
  aquarium: thing('toy', '大水族箱', '🐠', [1.5, 0.7, 1.5], 0, 16, { kind: 'stars', count: 4 }),
  pirateShip: thing('toy', '海盜船', '🏴‍☠️', [1.8, 1.0, 2.2], 0, 20, { kind: 'served', count: 1800 }),
} satisfies Record<string, Furniture>;

/** 第十套風格：復古懷舊，共 20 件。 */
const RETRO = {
  boothSeat: seat('餐車卡座', '🍔', 1050, 11),
  vinylSeat: seat('黑膠唱片座', '💿', 1300, 13),
  carSeat: seat('老爺車雙人座', '🚗', 0, 16, { kind: 'served', count: 1100 }),

  checkRug: rug('黑白格地毯', '🏁', 2, 2, 210, 4),
  recordRug: rug('唱片圓毯', '💿', 1.9, 1.9, 230, 5),
  zigzagRug: rug('鋸齒紋地毯', '〰️', 2.4, 1.6, 250, 5),

  snakePlant: thing('plant', '虎尾蘭', '🌱', [0.6, 0.6, 1.4], 280, 5),
  macrame: thing('plant', '吊掛盆栽', '🪴', [0.8, 0.8, 1.8], 340, 6),
  atomTree: thing('plant', '原子造型樹', '⚛️', [1.2, 1.2, 2.2], 0, 13, { kind: 'days', count: 60 }),

  lavaLamp: thing('lamp', '熔岩燈', '🧪', [0.5, 0.5, 1.4], 380, 6),
  arcLamp: thing('lamp', '大弧形立燈', '💡', [1.2, 0.6, 2.1], 450, 7),

  sodaFridge: shelf('汽水冰箱', '🥤', [1.2, 0.7, 1.8], 640, 9, [[1.12, 0.3, 3], [0.62, 0.3, 3]]),
  recordRack: shelf('唱片櫃', '📻', [1.5, 0.5, 0.9], 520, 8, [[0.8, 0.3, 3]]),
  tvCabinet: shelf('老電視櫃', '📺', [1.2, 0.6, 1.5], 600, 9, [[0.48, 0.45, 4], [0.08, 0.45, 4]]),

  gumball: { ...thing('toy', '扭蛋糖果機', '🍬', [0.6, 0.6, 1.3], 420, 7), play: 'spin' },
  arcade: { ...thing('toy', '大型電玩', '🕹️', [0.9, 0.8, 1.8], 700, 10), play: 'jukebox' },
  robotToy: { ...thing('toy', '鐵皮機器人', '🤖', [0.7, 0.6, 1.3], 480, 7), play: 'hop' },
  rockingHorse: { ...thing('toy', '搖搖木馬', '🐴', [1.2, 0.6, 1.1], 500, 8), play: 'rock' },
  phoneBooth: thing('toy', '紅色電話亭', '☎️', [1.0, 1.0, 2.3], 0, 16, { kind: 'stars', count: 4 }),
  retroCar: thing('toy', '迷你老爺車', '🚙', [2.0, 1.1, 1.3], 0, 20, { kind: 'served', count: 1800 }),
} satisfies Record<string, Furniture>;

/** 第十一套風格：馬戲團，共 20 件。 */
const CIRCUS = {
  tentSeat: seat('條紋帳篷座', '🎪', 950, 10),
  drumSeat: seat('大鼓雙人座', '🥁', 1250, 13),
  popcornDining: dining('爆米花桌椅', '🍿', 1100, 12),
  hoopDining: dining('跳火圈桌椅', '🦁', 0, 16, { kind: 'served', count: 300 }),
  arenaRug: rug('表演圓台毯', '⭕', 2, 2, 200, 4),
  tentRug: rug('三角旗地毯', '🚩', 2.4, 1.6, 230, 5),
  balloonPlant: thing('plant', '氣球花盆', '🎈', [0.7, 0.7, 1.9], 280, 5),
  elephantTopiary: thing('plant', '小象造型樹', '🐘', [0.9, 0.7, 1.4], 360, 7),
  spotLamp: thing('lamp', '舞台聚光燈', '🔦', [0.8, 0.8, 1.8], 380, 6),
  marqueeLamp: thing('lamp', '燈泡星星燈', '⭐', [0.7, 0.5, 1.9], 420, 7),
  ticketBooth: shelf('售票亭架', '🎟️', [1.3, 0.7, 2], 780, 11, [[0.95, 0.45, 3], [0.45, 0.45, 3]]),
  peanutCart: shelf('花生推車', '🥜', [1.3, 0.7, 1.5], 520, 8, [[0.7, 0.4, 3]]),
  cannon: { ...thing('toy', '人體砲彈', '💥', [1.4, 0.8, 1.2], 680, 9), play: 'launch' },
  miniCarousel: { ...thing('toy', '小小旋轉木馬', '🎠', [1.5, 1.5, 2.1], 0, 18, { kind: 'days', count: 45 }), play: 'spin' },
  clownPoster: wall('小丑海報', '🤡', [0.8, 1.1], 260, 4),
  juggleRack: wall('雜耍棒掛架', '🤹', [0.9, 0.6], 240, 4),
  pennantWall: wall('彩色三角旗', '🚩', [1.6, 0.6], 200, 3),
  popcornMachine: counter('爆米花機', '🍿', [0.45, 0.3, 0.65], 320, 4),
  cottonCandy: counter('棉花糖機', '🍭', [0.5, 0.3, 0.55], 300, 4),
  ticketRoll: counter('紅色票捲', '🎟️', [0.35, 0.25, 0.3], 160, 2),
} satisfies Record<string, Furniture>;

/** 第十二套風格：太空站，共 20 件。 */
const SPACE = {
  podSeat: seat('太空艙座', '🥚', 980, 10),
  saturnSeat: seat('土星環座', '🪐', 1300, 13),
  astroDining: dining('太空人桌椅', '👩‍🚀', 1150, 12),
  ufoDining: dining('飛碟桌椅', '🛸', 0, 16, { kind: 'level', count: 2 }),
  craterRug: rug('月球坑地毯', '🌕', 2.1, 2.1, 210, 4),
  galaxyRug: rug('漩渦星系毯', '🌌', 2.3, 1.7, 250, 5),
  alienPlant: thing('plant', '外星發光草', '👽', [0.7, 0.7, 1.4], 340, 6),
  domePlant: thing('plant', '玻璃罩植栽', '🫙', [0.7, 0.7, 1.2], 300, 5),
  rocketLamp: thing('lamp', '火箭立燈', '🚀', [0.6, 0.6, 2], 400, 7),
  orbitLamp: thing('lamp', '行星軌道燈', '🪐', [0.8, 0.8, 1.8], 440, 7),
  supplyShelf: shelf('補給艙櫃', '📦', [1.3, 0.6, 1.8], 720, 11, [[1.15, 0.45, 3], [0.65, 0.45, 3], [0.15, 0.45, 3]]),
  consoleShelf: shelf('控制台展示架', '🖥️', [1.4, 0.7, 1.3], 560, 9, [[0.75, 0.45, 4]]),
  robotDog: { ...thing('toy', '機器狗', '🐕', [0.8, 0.5, 0.8], 560, 8), play: 'hop' },
  lander: { ...thing('toy', '登月小艇', '🛰️', [1.5, 1.5, 2.1], 0, 18, { kind: 'stars', count: 4 }), play: 'launch' },
  porthole: wall('太空舷窗', '🪟', [0.9, 0.9], 300, 4),
  starChart: wall('星座圖', '✨', [1.2, 0.8], 260, 4),
  satellite: wall('衛星掛飾', '🛰️', [1.1, 0.7], 280, 4),
  foodTubes: counter('太空食物管', '🧴', [0.4, 0.25, 0.35], 180, 2),
  deskGlobe: counter('小地球儀', '🌍', [0.35, 0.3, 0.5], 260, 3),
  alienBuddy: counter('外星小夥伴', '👾', [0.3, 0.25, 0.35], 220, 3),
} satisfies Record<string, Furniture>;

/** 第十三套風格：中華茶樓，共 20 件。 */
const CHINESE = {
  roundBackSeat: seat('圈椅雅座', '🪑', 1000, 10),
  screenSeat: seat('屏風雅座', '🏮', 1350, 13),
  drumDining: dining('鼓凳八仙桌', '🥁', 1150, 12),
  susanDining: dining('轉盤圓桌', '🥢', 0, 16, { kind: 'sold', count: 120 }),
  auspiciousRug: rug('祥雲地毯', '☁️', 2.2, 1.8, 220, 4),
  coinRug: rug('古錢紋地毯', '🪙', 1.9, 1.9, 200, 4),
  luckyBamboo: thing('plant', '富貴竹', '🎋', [0.6, 0.6, 1.6], 260, 5),
  pineBonsai: thing('plant', '黑松盆景', '🌲', [0.9, 0.6, 1.1], 380, 7),
  palaceLamp: thing('lamp', '六角宮燈', '🏮', [0.7, 0.7, 2], 420, 7),
  lotusLamp: thing('lamp', '蓮花立燈', '🪷', [0.6, 0.6, 1.5], 330, 6),
  curioShelf: shelf('多寶格', '🏺', [1.4, 0.5, 1.9], 820, 12, [[1.3, 0.48, 3], [0.75, 0.48, 3], [0.2, 0.48, 3]]),
  dimsumCart: shelf('點心推車', '🥟', [1.2, 0.7, 1.2], 540, 9, [[0.7, 0.38, 3], [0.3, 0.38, 3]]),
  lionDance: { ...thing('toy', '醒獅', '🦁', [1.0, 1.3, 1.3], 760, 10), play: 'hop' },
  dragonBoat: { ...thing('toy', '小龍舟', '🐉', [0.9, 2.0, 1.2], 0, 18, { kind: 'days', count: 70 }), play: 'rock' },
  fanPainting: wall('扇面畫', '🪭', [1.2, 0.7], 280, 4),
  knotCharm: wall('中國結', '🧧', [0.5, 1.1], 200, 3),
  scroll: wall('山水掛軸', '🏔️', [0.7, 1.4], 320, 5),
  teaSet: counter('功夫茶具', '🍵', [0.55, 0.3, 0.25], 260, 3),
  steamers: counter('小蒸籠', '🥟', [0.35, 0.3, 0.35], 180, 2),
  abacus: counter('算盤', '🧮', [0.5, 0.2, 0.3], 200, 3),
} satisfies Record<string, Furniture>;

/** 第十四套風格：叢林探險，共 20 件。 */
const JUNGLE = {
  leafSeat: seat('芭蕉葉座', '🍃', 920, 10),
  hutSeat: seat('茅草屋雙人座', '🛖', 1280, 13),
  bambooDining: dining('竹編桌椅', '🎍', 1080, 12),
  explorerDining: dining('探險營地桌椅', '🧭', 0, 16, { kind: 'served', count: 500 }),
  tigerRug: rug('虎斑地毯', '🐯', 2.3, 1.6, 230, 5),
  riverRug: rug('小溪石頭毯', '🏞️', 2.4, 1.5, 210, 4),
  monstera: thing('plant', '龜背芋', '🌿', [0.9, 0.9, 1.5], 320, 6),
  pitcherPlant: thing('plant', '豬籠草吊籃', '🪴', [0.7, 0.7, 1.8], 360, 6),
  torchLamp: thing('lamp', '竹火把燈', '🔥', [0.5, 0.5, 1.9], 340, 6),
  fireflyLamp: thing('lamp', '螢火蟲燈罐', '✨', [0.6, 0.6, 1.5], 400, 7),
  crateShelf: shelf('探險木箱架', '📦', [1.4, 0.6, 1.4], 560, 9, [[0.8, 0.5, 4], [0.3, 0.5, 4]]),
  vineShelf: shelf('藤蔓吊橋架', '🌉', [1.5, 0.6, 1.8], 760, 11, [[1.15, 0.5, 4], [0.55, 0.5, 4]]),
  parrotPerch: { ...thing('toy', '鸚鵡棲架', '🦜', [0.7, 0.6, 1.7], 520, 8), play: 'hop' },
  elephant: { ...thing('toy', '大象溜滑梯', '🐘', [1.2, 1.9, 1.6], 0, 18, { kind: 'sold', count: 250 }), play: 'rock' },
  tribalMask: wall('木雕面具', '🎭', [0.6, 0.9], 240, 4),
  treasureMap: wall('藏寶地圖', '🗺️', [1.1, 0.8], 280, 4),
  vineGarland: wall('藤蔓花環', '🌺', [1.5, 0.7], 220, 3),
  coconutCups: counter('椰子杯', '🥥', [0.45, 0.3, 0.3], 200, 3),
  bananaHook: counter('香蕉掛架', '🍌', [0.35, 0.3, 0.5], 180, 2),
  compass: counter('黃銅指南針', '🧭', [0.3, 0.3, 0.15], 240, 3),
} satisfies Record<string, Furniture>;

/** 第十五套風格：玩具積木，共 20 件。 */
const TOYBOX = {
  blockSeat: seat('積木沙發座', '🧱', 940, 10),
  trainSeat: seat('小火車雙人座', '🚂', 1280, 13),
  crayonDining: dining('蠟筆桌椅', '🖍️', 1120, 12),
  abcDining: dining('字母積木桌椅', '🔤', 0, 16, { kind: 'served', count: 400 }),
  puzzleRug: rug('拼圖地墊', '🧩', 2.2, 2.2, 220, 4),
  roadRug: rug('小鎮道路毯', '🛣️', 2.4, 1.6, 240, 5),
  pinwheelPlant: thing('plant', '風車盆栽', '🌀', [0.6, 0.6, 1.5], 300, 5),
  blockTree: thing('plant', '積木小樹', '🌳', [0.7, 0.7, 1.6], 340, 6),
  crayonLamp: thing('lamp', '蠟筆立燈', '🖍️', [0.5, 0.5, 1.9], 380, 6),
  spinTopLamp: thing('lamp', '陀螺燈', '🪀', [0.7, 0.7, 1.6], 420, 7),
  toyChest: shelf('玩具箱架', '🧸', [1.3, 0.7, 1.4], 540, 8, [[0.74, 0.45, 3]]),
  blockShelf: shelf('積木層架', '🟦', [1.3, 0.6, 1.8], 740, 11, [[1.2, 0.45, 3], [0.7, 0.45, 3], [0.2, 0.45, 3]]),
  jackBox: { ...thing('toy', '驚喜彈跳盒', '🎁', [0.6, 0.6, 1.0], 600, 9), play: 'hop' },
  toyTrain: { ...thing('toy', '繞圈小火車', '🚃', [1.5, 1.5, 0.9], 0, 18, { kind: 'days', count: 60 }), play: 'spin' },
  kiteWall: wall('彩色風箏', '🪁', [0.9, 1.1], 240, 4),
  chalkBoard: wall('塗鴉小黑板', '🖼️', [1.2, 0.8], 260, 4),
  carShelf: wall('玩具車小牆架', '🚗', [1.0, 0.5], 220, 3),
  dominoSet: counter('排排骨牌', '🁫', [0.45, 0.2, 0.2], 160, 2),
  colorCube: counter('六色方塊', '🟥', [0.2, 0.2, 0.2], 180, 3),
  windupDuck: counter('發條小鴨', '🦆', [0.3, 0.2, 0.3], 200, 3),
} satisfies Record<string, Furniture>;

/** 第十六套風格：圖書館書房，共 20 件。 */
const LIBRARY = {
  readingSeat: seat('高背閱讀椅座', '📖', 980, 10),
  bookPileSeat: seat('書堆雙人座', '📚', 1300, 13),
  deskDining: dining('書桌桌椅', '✏️', 1120, 12),
  globeDining: dining('地球儀圓桌', '🌍', 0, 16, { kind: 'sold', count: 150 }),
  persianRug: rug('書房花紋毯', '🟫', 2.4, 1.7, 240, 5),
  bookRug: rug('翻開書本地毯', '📖', 2.2, 1.6, 220, 4),
  ivyPlant: thing('plant', '書堆常春藤', '🌿', [0.6, 0.6, 1.3], 300, 5),
  fernStand: thing('plant', '蕨類高腳盆', '🪴', [0.6, 0.6, 1.4], 320, 6),
  bankerLamp: thing('lamp', '綠罩閱讀燈', '💡', [0.6, 0.6, 1.7], 400, 7),
  candleStand: thing('lamp', '三叉燭台', '🕯️', [0.5, 0.5, 1.8], 380, 6),
  bookcase: shelf('大書櫃', '📚', [1.4, 0.55, 2], 820, 12, [[1.25, 0.45, 3], [0.7, 0.45, 3], [0.15, 0.45, 3]]),
  cardCatalog: shelf('卡片索引櫃', '🗃️', [1.2, 0.6, 1.2], 560, 9, [[1.2, 0.45, 3]]),
  bookWorm: { ...thing('toy', '書蟲玩偶', '🐛', [0.9, 0.5, 0.7], 520, 8), play: 'hop' },
  grandClock: { ...thing('toy', '老爺鐘', '🕰️', [0.7, 0.5, 2.1], 0, 18, { kind: 'days', count: 80 }), play: 'rock' },
  mapFrame: wall('世界地圖框', '🗺️', [1.2, 0.8], 280, 4),
  wallClock: wall('圓形掛鐘', '🕐', [0.7, 0.7], 240, 3),
  bookLedge: wall('小書架掛板', '📕', [1.0, 0.6], 260, 4),
  bookStack: counter('一疊小書', '📚', [0.35, 0.25, 0.3], 160, 2),
  inkQuill: counter('墨水和羽毛筆', '🪶', [0.2, 0.2, 0.32], 180, 3),
  hourglass: counter('沙漏', '⏳', [0.18, 0.18, 0.32], 200, 3),
} satisfies Record<string, Furniture>;

/** 第十七套風格：沙漠綠洲，共 20 件。 */
const DESERT = {
  camelSeat: seat('駱駝鞍座', '🐫', 960, 10),
  canopySeat: seat('帳幕雙人座', '⛺', 1290, 13),
  mosaicDining: dining('馬賽克桌椅', '🔷', 1100, 12),
  oasisDining: dining('綠洲棕櫚桌椅', '🌴', 0, 16, { kind: 'served', count: 700 }),
  dunesRug: rug('沙丘紋毯', '🏜️', 2.3, 1.7, 220, 4),
  kilimRug: rug('幾何織毯', '🔶', 2.2, 1.6, 240, 5),
  saguaro: thing('plant', '大仙人掌', '🌵', [0.6, 0.6, 1.6], 300, 5),
  datePalm: thing('plant', '椰棗樹', '🌴', [1, 1, 2.1], 380, 7),
  brassLantern: thing('lamp', '鏤空銅燈', '🪔', [0.6, 0.6, 1.8], 420, 7),
  starLantern: thing('lamp', '星形吊燈', '✴️', [0.7, 0.5, 1.9], 400, 6),
  spiceStall: shelf('香料攤架', '🌶️', [1.3, 0.7, 1.5], 540, 8, [[0.75, 0.45, 3]]),
  archNiche: shelf('拱門壁櫃', '🕌', [1.2, 0.5, 2], 760, 11, [[1.0, 0.4, 3], [0.3, 0.4, 3]]),
  meerkat: { ...thing('toy', '狐獴', '🦦', [0.5, 0.5, 0.8], 480, 8), play: 'hop' },
  flyingCarpet: { ...thing('toy', '飛毯', '🧞', [1.6, 1.0, 0.8], 0, 18, { kind: 'sold', count: 300 }), play: 'float' },
  archMirror: wall('拱形鏡', '🪞', [0.7, 1.1], 280, 4),
  tileWall: wall('彩磚掛片', '🔷', [1.0, 1.0], 260, 4),
  camelTapestry: wall('駱駝掛毯', '🐪', [1.2, 0.9], 240, 4),
  mintTeapot: counter('薄荷茶壺', '🫖', [0.3, 0.25, 0.35], 200, 3),
  datesBowl: counter('椰棗盤', '🥣', [0.35, 0.35, 0.15], 160, 2),
  sandBottle: counter('彩沙瓶', '🏺', [0.15, 0.15, 0.3], 180, 3),
} satisfies Record<string, Furniture>;

/** 第十八套風格：蒸氣龐克，共 20 件。 */
const STEAM = {
  gearSeat: seat('齒輪沙發座', '⚙️', 970, 10),
  boilerSeat: seat('鍋爐雙人座', '♨️', 1320, 13),
  pipeDining: dining('銅管桌椅', '🔩', 1150, 12),
  propDining: dining('螺旋槳桌椅', '🛩️', 0, 16, { kind: 'sold', count: 200 }),
  cogRug: rug('齒輪地毯', '⚙️', 2.1, 2.1, 220, 4),
  rivetRug: rug('鉚釘鐵板毯', '🔩', 2.3, 1.6, 230, 5),
  terrarium: thing('plant', '黃銅溫室罐', '🫙', [0.6, 0.6, 1.3], 340, 6),
  pipePlanter: thing('plant', '銅管花架', '🪴', [0.8, 0.5, 1.5], 320, 5),
  edisonLamp: thing('lamp', '燈泡管線燈', '💡', [0.6, 0.6, 1.9], 420, 7),
  teslaLamp: thing('lamp', '電光球燈', '🔮', [0.6, 0.6, 1.6], 440, 7),
  gaugeCabinet: shelf('儀表櫃', '🧭', [1.3, 0.6, 1.8], 760, 11, [[1.15, 0.45, 3], [0.65, 0.45, 3], [0.15, 0.45, 3]]),
  trunkStack: shelf('旅行箱架', '🧳', [1.3, 0.7, 1.2], 540, 8, [[1.2, 0.45, 3]]),
  clockBird: { ...thing('toy', '發條鳥', '🐦', [0.6, 0.5, 1], 560, 8), play: 'hop' },
  miniAirship: { ...thing('toy', '小飛船', '🎈', [1.5, 1, 2.1], 0, 18, { kind: 'served', count: 800 }), play: 'float' },
  gearClock: wall('齒輪掛鐘', '⏲️', [0.9, 0.9], 300, 4),
  pipeWall: wall('銅管壁飾', '🔧', [1.4, 0.8], 260, 4),
  blueprint: wall('設計藍圖', '📐', [1.1, 0.8], 240, 3),
  brassScope: counter('黃銅望遠鏡', '🔭', [0.4, 0.2, 0.32], 220, 3),
  goggles: counter('飛行護目鏡', '🥽', [0.3, 0.2, 0.12], 160, 2),
  copperKettle: counter('銅水壺', '🫖', [0.3, 0.25, 0.35], 200, 3),
} satisfies Record<string, Furniture>;

/** 第十九套風格：快樂農場，共 20 件。 */
const FARM = {
  haySeat: seat('乾草堆沙發座', '🌾', 930, 10),
  barnSeat: seat('紅穀倉雙人座', '🏚️', 1270, 13),
  tractorDining: dining('拖拉機桌椅', '🚜', 1100, 12),
  milkDining: dining('牛奶桶桌椅', '🥛', 0, 16, { kind: 'served', count: 450 }),
  veggieRug: rug('菜園田埂毯', '🥕', 2.4, 1.6, 220, 4),
  cowRug: rug('乳牛斑點毯', '🐄', 2.2, 1.7, 240, 5),
  cornPlant: thing('plant', '玉米盆', '🌽', [0.6, 0.6, 1.7], 300, 5),
  veggieCrate: thing('plant', '蔬菜木箱', '🥬', [0.8, 0.5, 0.9], 280, 5),
  postLantern: thing('lamp', '煤油提燈柱', '🏮', [0.5, 0.5, 1.8], 360, 6),
  windmillLamp: thing('lamp', '小風車燈', '🏠', [0.7, 0.7, 2], 420, 7),
  eggShelf: shelf('雞蛋木架', '🥚', [1.2, 0.6, 1.7], 700, 10, [[1.1, 0.4, 3], [0.6, 0.4, 3], [0.1, 0.4, 3]]),
  produceCart: shelf('蔬果推車', '🛒', [1.3, 0.7, 1.4], 520, 8, [[0.75, 0.45, 3]]),
  piglet: { ...thing('toy', '小豬', '🐷', [0.7, 0.5, 0.7], 500, 8), play: 'hop' },
  tractor: { ...thing('toy', '紅色小拖拉機', '🚜', [0.9, 1.4, 1.2], 0, 18, { kind: 'days', count: 55 }), play: 'rock' },
  horseshoe: wall('幸運馬蹄鐵', '🧲', [0.6, 0.6], 200, 3),
  farmSign: wall('農場木招牌', '🪧', [1.2, 0.7], 260, 4),
  wheatWreath: wall('麥穗花圈', '🌾', [0.8, 0.8], 240, 4),
  eggBasket: counter('一籃雞蛋', '🧺', [0.35, 0.3, 0.25], 180, 3),
  milkBottles: counter('玻璃牛奶瓶', '🍼', [0.35, 0.2, 0.3], 160, 2),
  jamJars: counter('自製果醬罐', '🫙', [0.35, 0.2, 0.22], 180, 3),
} satisfies Record<string, Furniture>;

/** 第二十套風格：音樂廳，共 20 件。 */
const MUSIC = {
  celloSeat: seat('大提琴沙發座', '🎻', 990, 10),
  noteSeat: seat('音符雙人座', '🎵', 1310, 13),
  standDining: dining('譜架桌椅', '🎼', 1140, 12),
  organDining: dining('管風琴桌椅', '🎹', 0, 16, { kind: 'sold', count: 180 }),
  keysRug: rug('琴鍵長毯', '🎹', 2.4, 1.3, 240, 5),
  staffRug: rug('五線譜地毯', '🎼', 2.2, 1.6, 220, 4),
  tubaPlant: thing('plant', '低音號花盆', '📯', [0.7, 0.6, 1.4], 320, 6),
  clefTree: thing('plant', '高音譜號樹', '🎼', [0.6, 0.5, 1.8], 360, 6),
  micLamp: thing('lamp', '復古麥克風燈', '🎙️', [0.5, 0.5, 1.8], 380, 6),
  metronomeLamp: thing('lamp', '節拍器燈', '⏱️', [0.6, 0.5, 1.6], 400, 7),
  instrumentCase: shelf('樂器展示櫃', '🎺', [1.3, 0.6, 1.9], 760, 11, [[1.2, 0.45, 3], [0.65, 0.45, 3]]),
  drumShelf: shelf('定音鼓小攤', '🥁', [1.2, 0.7, 1.2], 540, 8, [[1.0, 0.45, 3]]),
  harp: { ...thing('toy', '金色豎琴', '🎶', [0.7, 0.6, 1.6], 720, 10), play: 'piano' },
  gramophone: { ...thing('toy', '大喇叭留聲機', '📯', [0.9, 0.9, 1.6], 0, 18, { kind: 'days', count: 75 }), play: 'jukebox' },
  violinWall: wall('牆上小提琴', '🎻', [0.5, 1.0], 260, 4),
  noteGarland: wall('音符掛串', '🎶', [1.4, 0.6], 200, 3),
  sheetFrame: wall('樂譜畫框', '📜', [1.0, 0.8], 240, 4),
  maracas: counter('一對沙鈴', '🪇', [0.3, 0.2, 0.28], 160, 2),
  triangleBell: counter('三角鐵', '🔺', [0.25, 0.15, 0.3], 160, 2),
  crankBox: counter('手搖音樂盒', '🎵', [0.25, 0.2, 0.2], 220, 3),
} satisfies Record<string, Furniture>;

/** 第二十一套風格：恐龍樂園，共 20 件。 */
const DINO = {
  stegoSeat: seat('劍龍沙發座', '🦕', 960, 10),
  fossilSeat: seat('化石骨架雙人座', '🦴', 1300, 13),
  stoneDining: dining('石器桌椅', '🪨', 1100, 12),
  rexDining: dining('暴龍桌椅', '🦖', 0, 16, { kind: 'served', count: 550 }),
  footprintRug: rug('恐龍腳印毯', '🐾', 2.3, 1.6, 220, 4),
  lavaRug: rug('熔岩石板毯', '🌋', 2.2, 2.2, 240, 5),
  giantFern: thing('plant', '巨型蕨類', '🌿', [0.9, 0.9, 1.7], 340, 6),
  cycad: thing('plant', '蘇鐵盆', '🌴', [0.7, 0.7, 1.4], 300, 5),
  volcanoLamp: thing('lamp', '火山燈', '🌋', [0.8, 0.8, 1.3], 420, 7),
  amberLamp: thing('lamp', '琥珀立燈', '🟠', [0.5, 0.5, 1.8], 400, 6),
  boneShelf: shelf('骨頭層架', '🦴', [1.3, 0.6, 1.8], 720, 11, [[1.2, 0.45, 3], [0.65, 0.45, 3], [0.15, 0.45, 3]]),
  rockStall: shelf('岩石小攤', '🪨', [1.3, 0.7, 1.1], 520, 8, [[1.05, 0.45, 3]]),
  babyDino: { ...thing('toy', '恐龍寶寶', '🐣', [0.7, 0.5, 0.8], 520, 8), play: 'hop' },
  longNeck: { ...thing('toy', '長頸龍', '🦕', [0.8, 1.6, 2.1], 0, 18, { kind: 'days', count: 90 }), play: 'rock' },
  fossilFrame: wall('化石標本框', '🦴', [1.1, 0.7], 280, 4),
  dinoHead: wall('恐龍頭牆飾', '🦖', [0.8, 0.8], 300, 4),
  leafBanner: wall('蕨葉掛飾', '🍃', [1.2, 0.7], 200, 3),
  dinoEgg: counter('恐龍蛋', '🥚', [0.25, 0.25, 0.3], 200, 3),
  amberStone: counter('琥珀原石', '💎', [0.25, 0.2, 0.2], 220, 3),
  dinoCookies: counter('恐龍餅乾罐', '🍪', [0.25, 0.25, 0.3], 180, 2),
} satisfies Record<string, Furniture>;

/** 第二十二套風格：熱帶海灘，共 20 件。 */
const TIKI = {
  tikiSeat: seat('提基木雕座', '🗿', 950, 10),
  hammockSeat: seat('吊床雙人座', '🏝️', 1290, 13),
  surfDining: dining('衝浪板桌椅', '🏄', 1120, 12),
  pineappleDining: dining('鳳梨桌椅', '🍍', 0, 16, { kind: 'sold', count: 350 }),
  towelRug: rug('沙灘浴巾毯', '🏖️', 2.3, 1.4, 200, 4),
  hibiscusRug: rug('扶桑花圓毯', '🌺', 2.2, 2.2, 240, 5),
  hibiscusPot: thing('plant', '扶桑花盆', '🌺', [0.6, 0.6, 1.2], 300, 5),
  birdParadise: thing('plant', '天堂鳥', '🐦', [0.7, 0.6, 1.6], 340, 6),
  floatLamp: thing('lamp', '漁網浮球燈', '🔮', [0.6, 0.6, 1.8], 380, 6),
  pineLamp: thing('lamp', '鳳梨燈', '🍍', [0.5, 0.5, 1.6], 400, 7),
  tikiBar: shelf('提基小吧台', '🍹', [1.3, 0.7, 1.7], 560, 9, [[1.0, 0.45, 3]]),
  surfRack: shelf('衝浪板架', '🏄', [1.2, 0.6, 1.9], 720, 10, [[0.9, 0.4, 3], [0.4, 0.4, 3]]),
  seaTurtle: { ...thing('toy', '小海龜', '🐢', [0.8, 0.6, 0.5], 500, 8), play: 'hop' },
  canoe: { ...thing('toy', '獨木舟', '🛶', [0.7, 1.8, 0.9], 0, 18, { kind: 'days', count: 100 }), play: 'rock' },
  leiWall: wall('花圈掛飾', '🌸', [1.0, 0.7], 220, 3),
  surfSign: wall('衝浪木招牌', '🏄', [1.2, 0.5], 240, 4),
  ukulele: wall('牆上烏克麗麗', '🪕', [0.4, 0.9], 260, 4),
  pineappleCup: counter('鳳梨杯', '🍍', [0.2, 0.2, 0.32], 180, 3),
  shellDish: counter('貝殼小碟', '🐚', [0.3, 0.25, 0.1], 160, 2),
  tikiMug: counter('提基馬克杯', '🗿', [0.15, 0.15, 0.22], 180, 3),
} satisfies Record<string, Furniture>;

/** 第二十三套風格：法式宮廷，共 20 件。 */
const PALACE = {
  rococoSeat: seat('洛可可沙發座', '👑', 1000, 10),
  daybedSeat: seat('貴妃躺椅雙人座', '🛋️', 1350, 13),
  louisDining: dining('宮廷下午茶桌椅', '🫖', 1180, 12),
  crownDining: dining('皇冠高背桌椅', '👑', 0, 16, { kind: 'sold', count: 220 }),
  parquetRug: rug('拼花地板毯', '🟫', 2.2, 2.2, 240, 5),
  garlandRug: rug('玫瑰花環毯', '🌹', 2.2, 2.2, 230, 4),
  coneTopiary: thing('plant', '圓錐造型樹', '🌲', [0.6, 0.6, 1.7], 340, 6),
  orangeTree: thing('plant', '宮廷橘子樹', '🍊', [0.7, 0.7, 1.7], 380, 7),
  girandole: thing('lamp', '水晶燭台燈', '🕯️', [0.6, 0.6, 1.9], 460, 7),
  pearlLamp: thing('lamp', '珍珠流蘇燈', '🦪', [0.6, 0.6, 1.7], 420, 6),
  vitrine: shelf('鍍金玻璃櫃', '🏛️', [1.2, 0.55, 1.9], 820, 12, [[1.2, 0.4, 3], [0.65, 0.4, 3]]),
  commode: shelf('雕花五斗櫃', '🗄️', [1.3, 0.6, 1.1], 600, 9, [[1.05, 0.45, 3]]),
  swan: { ...thing('toy', '白天鵝', '🦢', [0.6, 1.0, 1.0], 620, 9), play: 'rock' },
  harpsichord: { ...thing('toy', '大鍵琴', '🎹', [1.5, 0.8, 1.2], 0, 18, { kind: 'days', count: 85 }), play: 'piano' },
  goldMirror: wall('金框鏡', '🪞', [0.8, 1.1], 300, 4),
  catPortrait: wall('貓咪貴族畫像', '🐈', [0.8, 1.0], 320, 5),
  lilyBanner: wall('鳶尾花旗', '⚜️', [0.7, 1.0], 240, 3),
  teacupTower: counter('疊疊茶杯', '☕', [0.25, 0.25, 0.35], 200, 3),
  perfume: counter('香水瓶', '🧴', [0.18, 0.18, 0.25], 180, 2),
  cakeStand: counter('三層點心架', '🧁', [0.3, 0.3, 0.42], 240, 3),
} satisfies Record<string, Furniture>;

/** 第二十四套風格：北歐簡約，共 20 件。 */
const NORDIC = {
  slatSeat: seat('木條沙發座', '🪵', 900, 10),
  moduleSeat: seat('模組沙發雙人座', '🛋️', 1240, 13),
  wishboneDining: dining('Y 字椅桌椅', '🪑', 1080, 12),
  eggDining: dining('蛋形椅桌椅', '🥚', 0, 16, { kind: 'served', count: 650 }),
  gridRug: rug('格線地毯', '⬜', 2.3, 1.7, 220, 4),
  pebbleRug: rug('鵝卵石毯', '🪨', 2.2, 1.7, 230, 5),
  fiddleFig: thing('plant', '琴葉榕', '🌿', [0.7, 0.7, 1.8], 360, 6),
  pampas: thing('plant', '蒲葦花瓶', '🌾', [0.5, 0.5, 1.5], 300, 5),
  tripodLamp: thing('lamp', '三腳木立燈', '💡', [0.7, 0.7, 1.8], 400, 7),
  globeLamp: thing('lamp', '紙球落地燈', '⚪', [0.6, 0.6, 1.6], 360, 6),
  ladderShelf: shelf('木梯層架', '🪜', [1.1, 0.6, 1.9], 680, 10, [[1.2, 0.35, 3], [0.7, 0.4, 3], [0.2, 0.45, 3]]),
  cubeShelf: shelf('方格收納櫃', '⬜', [1.3, 0.5, 1.3], 600, 9, [[1.3, 0.45, 3], [0.65, 0.45, 3]]),
  dalaHorse: { ...thing('toy', '木雕小馬', '🐎', [0.8, 0.4, 0.9], 520, 8), play: 'hop' },
  rockingChair: { ...thing('toy', '木頭搖椅', '🪑', [0.7, 1.1, 1.2], 0, 18, { kind: 'days', count: 65 }), play: 'rock' },
  plateWall: wall('掛盤組', '🍽️', [1.0, 0.6], 240, 3),
  lineArt: wall('線條畫框', '🖼️', [0.7, 0.9], 220, 3),
  mountainPrint: wall('山景版畫', '🏔️', [1.0, 0.7], 260, 4),
  candleTray: counter('蠟燭托盤', '🕯️', [0.35, 0.2, 0.18], 160, 2),
  pourOver: counter('手沖壺組', '☕', [0.35, 0.2, 0.3], 220, 3),
  mugTree: counter('馬克杯架', '🍵', [0.25, 0.25, 0.35], 180, 3),
} satisfies Record<string, Furniture>;

/** 第二十五套風格：萬聖南瓜，共 20 件。 */
const SPOOKY = {
  pumpkinSeat: seat('南瓜燈沙發座', '🎃', 950, 10),
  ghostSeat: seat('小幽靈雙人座', '👻', 1280, 13),
  batDining: dining('蝙蝠桌椅', '🦇', 1100, 12),
  hauntDining: dining('鬼屋桌椅', '🏚️', 0, 16, { kind: 'sold', count: 260 }),
  webRug: rug('蜘蛛網地毯', '🕸️', 2.1, 2.1, 220, 4),
  candyRug: rug('糖果條紋毯', '🍬', 2.3, 1.6, 230, 5),
  crookedTree: thing('plant', '彎彎枯樹', '🌳', [0.8, 0.8, 1.9], 340, 6),
  pumpkinPatch: thing('plant', '南瓜藤盆', '🎃', [0.8, 0.6, 0.9], 300, 5),
  jackLamp: thing('lamp', '南瓜燈籠柱', '🏮', [0.5, 0.5, 1.8], 400, 7),
  ghostLamp: thing('lamp', '幽靈立燈', '👻', [0.6, 0.6, 1.6], 380, 6),
  candyJars: shelf('糖果罐櫃', '🍭', [1.3, 0.55, 1.8], 740, 11, [[1.15, 0.45, 3], [0.6, 0.45, 3]]),
  trickCart: shelf('搗蛋推車', '🛒', [1.3, 0.7, 1.4], 540, 8, [[0.8, 0.45, 3]]),
  hangBat: { ...thing('toy', '倒掛蝙蝠', '🦇', [0.6, 0.4, 1.4], 500, 8), play: 'hop' },
  pumpkinCoach: { ...thing('toy', '南瓜馬車', '🎃', [0.9, 1.5, 1.6], 0, 18, { kind: 'served', count: 900 }), play: 'rock' },
  batGarland: wall('蝙蝠掛串', '🦇', [1.4, 0.6], 200, 3),
  webCorner: wall('蜘蛛網掛飾', '🕷️', [0.8, 0.8], 220, 3),
  candyWreath: wall('糖果花圈', '🍬', [0.8, 0.8], 260, 4),
  candyBowl: counter('糖果碗', '🍬', [0.3, 0.3, 0.18], 180, 3),
  gummyJar: counter('眼珠軟糖罐', '👀', [0.2, 0.2, 0.25], 180, 2),
  miniPumpkins: counter('小南瓜', '🎃', [0.35, 0.2, 0.18], 160, 2),
} satisfies Record<string, Furniture>;

/** 第二十六套風格：運動場，共 20 件。 */
const SPORTS = {
  bleacherSeat: seat('球場看台座', '🏟️', 940, 10),
  soccerSeat: seat('大足球雙人座', '⚽', 1260, 13),
  hoopDiningCourt: dining('籃框桌椅', '🏀', 1120, 12),
  trophyDining: dining('冠軍獎盃桌椅', '🏆', 0, 16, { kind: 'served', count: 750 }),
  fieldRug: rug('足球場草皮毯', '🥅', 2.4, 1.6, 240, 5),
  trackRug: rug('紅色跑道毯', '🏃', 2.3, 1.7, 220, 4),
  golfGreen: thing('plant', '迷你果嶺', '⛳', [0.8, 0.8, 1.3], 320, 5),
  laurel: thing('plant', '月桂冠盆栽', '🌿', [0.6, 0.6, 1.5], 340, 6),
  floodLamp: thing('lamp', '球場探照燈', '💡', [0.6, 0.6, 2], 440, 7),
  torchLampCup: thing('lamp', '聖火台燈', '🔥', [0.6, 0.6, 1.6], 420, 7),
  lockers: shelf('運動置物櫃', '🗄️', [1.3, 0.55, 1.9], 720, 11, [[1.0, 0.45, 3], [0.4, 0.45, 3]]),
  ballRack: shelf('球類收納架', '🏐', [1.3, 0.6, 1.1], 540, 8, [[1.05, 0.45, 3]]),
  punchBag: { ...thing('toy', '拳擊沙包', '🥊', [0.6, 0.6, 1.9], 560, 8), play: 'rock' },
  trampoline: { ...thing('toy', '彈跳床', '🤸', [1.3, 1.3, 0.8], 0, 18, { kind: 'days', count: 120 }), play: 'hop' },
  jerseyFrame: wall('球衣畫框', '👕', [0.8, 0.9], 280, 4),
  dartboard: wall('飛鏢靶', '🎯', [0.7, 0.7], 240, 3),
  scoreboard: wall('記分板', '🔢', [1.2, 0.7], 280, 4),
  whistle: counter('哨子', '📣', [0.2, 0.12, 0.08], 140, 2),
  medalStand: counter('獎牌架', '🥇', [0.3, 0.15, 0.3], 200, 3),
  stopwatch: counter('碼錶', '⏱️', [0.15, 0.1, 0.18], 160, 2),
} satisfies Record<string, Furniture>;

const ART = {
  paletteSeat: seat('調色盤沙發座', '🎨', 980, 11),
  tubeSeat: seat('顏料管雙人座', '🧴', 1220, 13),
  easelDining: dining('畫架桌椅', '🖼️', 1080, 12),
  paintDining: dining('油漆罐桌椅', '🪣', 0, 16, { kind: 'sold', count: 300 }),
  splatterRug: rug('潑灑顏料畫布毯', '💦', 2.3, 1.6, 230, 5),
  paletteRug: rug('調色盤地毯', '🎨', 2.2, 1.7, 240, 5),
  brushVase: thing('plant', '畫筆花瓶', '🖌️', [0.6, 0.6, 1.3], 300, 5),
  paperFlowers: thing('plant', '摺紙花盆', '🌸', [0.5, 0.5, 1.3], 320, 6),
  drafterLamp: thing('lamp', '製圖夾燈', '💡', [0.7, 0.5, 1.6], 420, 7),
  pencilLamp: thing('lamp', '大鉛筆立燈', '✏️', [0.5, 0.5, 1.8], 440, 7),
  paintShelf: shelf('色鉛筆顏料架', '🖍️', [1.3, 0.5, 1.7], 680, 10, [[0.95, 0.45, 3], [0.35, 0.45, 3]]),
  canvasRack: shelf('畫布收納架', '🗂️', [1.3, 0.6, 1.1], 540, 8, [[1.06, 0.45, 3]]),
  mannequin: { ...thing('toy', '木頭素描人偶', '🕺', [0.5, 0.5, 1.1], 460, 7), play: 'spin' },
  potteryWheel: { ...thing('toy', '陶藝轉盤', '🏺', [0.8, 0.8, 0.9], 0, 18, { kind: 'days', count: 140 }), play: 'spin' },
  abstractArt: wall('抽象畫', '🔴', [1.0, 0.8], 280, 4),
  swatchWall: wall('色票軟木板', '🟦', [0.9, 0.7], 240, 3),
  colorWheel: wall('色環掛飾', '🌈', [0.8, 0.8], 260, 4),
  brushJar: counter('陶土筆筒', '🖌️', [0.12, 0.12, 0.25], 140, 2),
  paintTubes: counter('一排顏料管', '🧴', [0.3, 0.15, 0.06], 160, 2),
  clayBuddy: counter('黏土小人', '🧸', [0.15, 0.15, 0.2], 180, 3),
} satisfies Record<string, Furniture>;

const BAKERY = {
  baguetteSeat: seat('法國麵包沙發座', '🥖', 960, 11),
  croissantSeat: seat('可頌雙人座', '🥐', 1240, 13),
  flourDining: dining('麵粉袋桌椅', '🌾', 1060, 12),
  basketDining: dining('麵包籃桌椅', '🧺', 0, 16, { kind: 'sold', count: 340 }),
  ginghamRug: rug('紅白格子桌巾毯', '🟥', 2.3, 1.6, 230, 5),
  wheatRug: rug('麥穗地毯', '🌾', 2.2, 1.6, 240, 5),
  wheatVase: thing('plant', '麥穗陶罐', '🌾', [0.5, 0.5, 1.4], 300, 5),
  herbCrate: thing('plant', '香草木箱', '🌿', [0.8, 0.5, 0.9], 320, 6),
  pretzelLamp: thing('lamp', '蝴蝶餅招牌燈', '🥨', [0.6, 0.4, 1.8], 440, 7),
  loafLamp: thing('lamp', '圓麵包立燈', '🍞', [0.6, 0.6, 1.5], 420, 7),
  breadRack: shelf('木頭麵包架', '🥖', [1.3, 0.55, 1.8], 700, 11, [[1.0, 0.45, 3], [0.4, 0.45, 3]]),
  trayRack: shelf('烤盤推車', '🛒', [1.0, 0.6, 1.55], 560, 9, [[1.35, 0.3, 2], [0.75, 0.3, 2]]),
  doughMixer: { ...thing('toy', '揉麵機', '🥣', [0.7, 0.5, 1.1], 0, 18, { kind: 'days', count: 150 }), play: 'spin' },
  breadBike: { ...thing('toy', '送麵包腳踏車', '🚲', [0.5, 1.3, 1.1], 580, 9), play: 'rock' },
  bakerySign: wall('麵包店招牌', '🥐', [1.1, 0.6], 280, 4),
  rollingPins: wall('擀麵棍掛架', '🪵', [0.9, 0.5], 220, 3),
  cuttingBoards: wall('砧板組', '🐷', [0.8, 0.9], 240, 3),
  bunBasket: counter('小餐包籃', '🍞', [0.3, 0.2, 0.13], 150, 2),
  butterDish: counter('奶油碟', '🧈', [0.2, 0.15, 0.1], 140, 2),
  baguetteBag: counter('紙袋法國麵包', '🥖', [0.15, 0.1, 0.4], 170, 3),
} satisfies Record<string, Furniture>;

const ROBOT = {
  circuitSeat: seat('電路板沙發座', '🟩', 1000, 11),
  botSeat: seat('大機器人抱抱座', '🤖', 1300, 14),
  monitorDining: dining('舊螢幕桌椅', '🖥️', 1100, 12),
  magnetDining: dining('馬蹄磁鐵桌椅', '🧲', 0, 16, { kind: 'served', count: 1300 }),
  circuitRug: rug('電路板地毯', '🔌', 2.3, 1.6, 240, 5),
  hexRug: rug('六角地磚毯', '⬡', 2.2, 1.5, 230, 5),
  podPlant: thing('plant', '植物培養艙', '🌱', [0.6, 0.6, 1.3], 360, 6),
  solarFlower: thing('plant', '太陽能花', '🌻', [0.6, 0.5, 1.6], 340, 6),
  beaconLamp: thing('lamp', '旋轉警示燈', '🚨', [0.45, 0.45, 1.8], 420, 7),
  antennaLamp: thing('lamp', '天線鐵塔燈', '📡', [0.6, 0.6, 2.0], 460, 7),
  partsDrawer: shelf('零件抽屜櫃', '🗃️', [1.2, 0.5, 1.4], 660, 10, [[1.4, 0.45, 3], [0.8, 0.45, 3]]),
  serverRack: shelf('伺服器機櫃', '🖲️', [0.9, 0.7, 1.75], 620, 10, [[1.75, 0.3, 2], [0.95, 0.3, 2]]),
  robotArm: { ...thing('toy', '機械手臂', '🦾', [0.7, 0.7, 1.0], 600, 9), play: 'spin' },
  drone: { ...thing('toy', '送貨無人機', '🛸', [0.8, 0.8, 0.7], 0, 18, { kind: 'days', count: 170 }), play: 'float' },
  ledFace: wall('點陣笑臉燈板', '😊', [0.8, 0.6], 280, 4),
  pegboard: wall('工具洞洞板', '🔧', [1.0, 0.7], 240, 3),
  waveScope: wall('示波器', '📈', [0.8, 0.6], 260, 4),
  battery: counter('大電池', '🔋', [0.1, 0.1, 0.17], 140, 2),
  boltJar: counter('螺絲罐', '🔩', [0.2, 0.15, 0.13], 150, 2),
  miniBot: counter('圓圓小機器人', '🤖', [0.13, 0.13, 0.2], 180, 3),
} satisfies Record<string, Furniture>;

const WEST = {
  saddleSeat: seat('馬鞍沙發座', '🐎', 1020, 12),
  fenceSeat: seat('牧場柵欄雙人座', '🪵', 1180, 13),
  wagonDining: dining('篷車輪桌椅', '🛞', 1080, 12),
  barrelDining: dining('木桶牛仔帽桌椅', '🛢️', 0, 16, { kind: 'served', count: 1400 }),
  sheriffRug: rug('警長星星毯', '⭐', 2.2, 1.7, 240, 5),
  canyonRug: rug('峽谷夕陽毯', '🏜️', 2.3, 1.6, 230, 5),
  pricklyPear: thing('plant', '仙人掌果盆栽', '🌵', [0.6, 0.6, 1.4], 320, 6),
  tumbleweed: thing('plant', '風滾草木桶', '🌾', [0.6, 0.6, 0.9], 280, 5),
  wheelLamp: thing('lamp', '車輪燭台燈', '🕯️', [0.7, 0.7, 1.8], 440, 7),
  cactusNeon: thing('lamp', '霓虹仙人掌燈', '🌵', [0.5, 0.35, 1.45], 460, 7),
  saloonCabinet: shelf('酒館木櫃', '🚪', [1.3, 0.55, 1.6], 700, 11, [[1.61, 0.45, 3], [0.89, 0.45, 3]]),
  tackRack: shelf('馬具架', '🪢', [1.3, 0.6, 1.1], 540, 8, [[1.06, 0.45, 3]]),
  mechBull: { ...thing('toy', '機械牛', '🐂', [0.8, 1.3, 1.1], 620, 9), play: 'rock' },
  lassoPost: { ...thing('toy', '套索木樁', '🤠', [0.7, 0.7, 1.2], 0, 18, { kind: 'days', count: 160 }), play: 'hop' },
  wantedPoster: wall('懸賞貓咪海報', '📜', [0.7, 0.9], 260, 4),
  sheriffBadge: wall('警長徽章木牌', '⭐', [0.6, 0.6], 240, 3),
  hatRack: wall('牛仔帽掛板', '🤠', [1.0, 0.5], 260, 4),
  cowboyHat: counter('牛仔帽', '🤠', [0.25, 0.2, 0.12], 170, 3),
  boot: counter('牛仔靴', '👢', [0.2, 0.08, 0.2], 160, 2),
  miniCactus: counter('小仙人掌', '🌵', [0.12, 0.1, 0.22], 140, 2),
} satisfies Record<string, Furniture>;

// ---------- 第二輪加的：前十套補上桌椅、牆面、吧台、寵物用品和大型擺設 ----------

const SWEETS_PLUS = {
  macaronDining: dining('馬卡龍桌椅', '🟣', 1100, 12),
  donutDining: dining('甜甜圈桌椅', '🍩', 1300, 14),
  cakeClock: wall('蛋糕切片時鐘', '🕰️', [0.8, 0.8], 280, 4),
  berryWreath: wall('草莓花圈', '🍓', [0.8, 0.8], 240, 4),
  macaronTower: counter('馬卡龍塔', '🗼', [0.3, 0.3, 0.55], 260, 3),
  cookieJar: counter('小熊餅乾罐', '🍪', [0.3, 0.3, 0.4], 200, 3),
  cupcakeBed: petcare('杯子蛋糕貓窩', '🧁', [0.9, 0.9, 0.7], 420, 6, 'cat', [[0, 0.18, 0.05]]),
  donutCushion: petcare('甜甜圈狗墊', '🍩', [1.1, 1.1, 0.3], 360, 5, 'dog', [[0, 0.16, 0]]),
  cakeWheel: big('甜點摩天輪', '🎡', [2, 1.1, 2.6], 3200, 24, { kind: 'roll', at: [0, 1.4, 0.15], speed: 0.5 }),
} satisfies Record<string, Furniture>;

const STARS_PLUS = {
  crescentDining: dining('彎月靠背桌椅', '🌙', 1150, 12),
  cometDining: dining('彗星桌椅', '☄️', 1350, 14),
  moonPhases: wall('月相掛飾', '🌗', [1.4, 0.5], 260, 4),
  starClock: wall('星星時鐘', '⭐', [0.8, 0.8], 300, 4),
  starGlobe: counter('星座儀', '🌐', [0.3, 0.3, 0.5], 280, 3),
  wishJar: counter('許願星星瓶', '🫙', [0.25, 0.25, 0.4], 220, 3),
  moonCradle: petcare('月亮搖籃', '🌙', [1, 0.7, 0.8], 450, 6, 'cat', [[0, 0.2, 0]]),
  cloudPad: petcare('雲朵狗墊', '☁️', [1.2, 0.9, 0.3], 380, 5, 'dog', [[0, 0.16, 0]]),
  orrery: big('太陽系儀', '🪐', [2, 2, 2.4], 3400, 25, { kind: 'spin', at: [0, 0, 0], speed: 0.35 }),
} satisfies Record<string, Furniture>;

const FOREST_PLUS = {
  stumpDining: dining('樹樁桌椅', '🪵', 1050, 12),
  leafDining: dining('大葉子桌椅', '🍃', 1300, 14),
  birdhouseWall: wall('小鳥屋', '🐦', [0.6, 0.9], 260, 4),
  coneWreath: wall('松果花圈', '🌰', [0.8, 0.8], 230, 4),
  acornJar: counter('橡果罐', '🌰', [0.3, 0.3, 0.4], 200, 3),
  mossJar: counter('苔蘚生態瓶', '🌿', [0.3, 0.3, 0.45], 260, 3),
  logTower: petcare('樹幹貓跳台', '🪵', [1, 0.9, 1.6], 620, 8, 'cat', [[-0.22, 0.55, 0.1], [0.2, 1.05, 0], [-0.1, 1.5, -0.05]]),
  mossBed: petcare('苔蘚狗窩', '🌿', [1.1, 1, 0.35], 380, 5, 'dog', [[0, 0.14, 0.05]]),
  waterWheel: big('森林水車', '🎡', [2, 1.4, 2.5], 3100, 24, { kind: 'roll', at: [0.15, 1.25, 0.1], speed: 0.45 }),
} satisfies Record<string, Furniture>;

const TEA_PLUS = {
  tatamiDining: dining('榻榻米桌椅', '🍵', 1100, 12),
  lacquerDining: dining('朱漆桌椅', '⛩️', 1350, 14),
  fanWall: wall('扇子掛飾', '🪭', [1.1, 0.6], 260, 4),
  norenWall: wall('暖簾布幔', '🎐', [1.2, 0.9], 280, 4),
  ironKettle: counter('鐵壺茶具', '🫖', [0.4, 0.3, 0.35], 240, 3),
  matchaSet: counter('抹茶刷具組', '🍵', [0.4, 0.25, 0.25], 220, 3),
  kotatsu: petcare('暖桌貓窩', '🧡', [1, 1, 0.5], 480, 6, 'cat', [[0, 0.52, 0], [0.42, 0.08, 0.42]]),
  shrineHouse: petcare('神社狗屋', '⛩️', [1.1, 1, 1.2], 520, 7, 'dog', [[0, 0.06, 0.42]]),
  carpPole: big('鯉魚旗竿', '🎏', [1.4, 1.4, 3], 2900, 23, { kind: 'rock', at: [0, 2.9, 0], speed: 1.2 }),
} satisfies Record<string, Furniture>;

const SKY_PLUS = {
  cloudDining: dining('棉花雲桌椅', '☁️', 1100, 12),
  balloonDining: dining('熱氣球吊籃桌椅', '🎈', 1350, 14),
  planeWall: wall('紙飛機掛飾', '✈️', [1.2, 0.8], 250, 4),
  rainbowWall: wall('彩虹拱門掛飾', '🌈', [1.4, 0.7], 280, 4),
  weatherVane: counter('風向雞', '🐓', [0.3, 0.3, 0.55], 220, 3),
  cloudJar: counter('雲朵瓶', '🫙', [0.3, 0.3, 0.35], 200, 3),
  balloonBasket: petcare('熱氣球吊籃窩', '🧺', [1, 1, 1.7], 560, 7, 'any', [[0, 0.22, 0]]),
  wingPad: petcare('小翅膀狗墊', '🪽', [1.3, 0.8, 0.3], 380, 5, 'dog', [[0, 0.14, 0.05]]),
  skyBlimp: big('飄浮飛船', '🛸', [2.2, 1.2, 2.6], 3300, 24, { kind: 'bob', at: [0, 1.9, 0], speed: 1.4 }),
} satisfies Record<string, Furniture>;

const GARDEN_PLUS = {
  ironDining: dining('鐵藝花園桌椅', '🪴', 1100, 12),
  wickerDining: dining('藤編桌椅', '🧺', 1300, 14),
  pressedFrame: wall('押花畫框', '🌼', [0.9, 0.7], 260, 4),
  birdcageWall: wall('掛式鳥籠', '🐤', [0.6, 1], 300, 4),
  wateringCan: counter('澆水壺', '🚿', [0.4, 0.25, 0.35], 200, 3),
  seedBox: counter('種子木盒', '🌱', [0.4, 0.3, 0.25], 220, 3),
  potBed: petcare('大花盆貓窩', '🪴', [0.9, 0.9, 0.6], 420, 6, 'cat', [[0, 0.3, 0]]),
  gardenKennel: petcare('花園狗屋', '🏡', [1.1, 1, 1.2], 520, 7, 'dog', [[0, 0.06, 0.42]]),
  swingArbor: big('花藤鞦韆', '🌺', [2, 1.4, 2.6], 3100, 24, { kind: 'rock', at: [0, 2.3, 0], speed: 1.3 }),
} satisfies Record<string, Furniture>;

const WINTER_PLUS = {
  skiDining: dining('滑雪板桌椅', '🎿', 1100, 12),
  knitDining: dining('毛線針織桌椅', '🧶', 1300, 14),
  flakeWall: wall('大雪花掛飾', '❄️', [0.9, 0.9], 250, 4),
  mittenWall: wall('手套掛串', '🧤', [1.3, 0.6], 230, 4),
  snowLantern: counter('雪地提燈', '🏮', [0.3, 0.3, 0.5], 240, 3),
  cocoaMugs: counter('棉花糖可可杯', '☕', [0.4, 0.3, 0.3], 220, 3),
  iglooBed: petcare('冰屋貓窩', '🧊', [1, 1, 0.8], 460, 6, 'cat', [[0, 0.06, 0.05]]),
  knitBed: petcare('毛線狗窩', '🧶', [1.1, 1, 0.4], 400, 5, 'dog', [[0, 0.14, 0]]),
  skateRink: big('雪人溜冰台', '⛸️', [2, 2, 2], 3200, 24, { kind: 'spin', at: [0, 0.12, 0], speed: 0.6 }),
} satisfies Record<string, Furniture>;

const MAGIC_PLUS = {
  throneDining: dining('小王座桌椅', '👑', 1200, 12),
  spellDining: dining('魔法書桌椅', '📖', 1400, 14),
  shieldWall: wall('城堡盾牌', '🛡️', [0.7, 0.9], 280, 4),
  wandRack: wall('魔杖掛架', '🪄', [1, 0.6], 300, 4),
  spellCandles: counter('浮空蠟燭', '🕯️', [0.35, 0.25, 0.5], 260, 3),
  potionRack: counter('藥水小架', '🧪', [0.45, 0.2, 0.4], 240, 3),
  castleTower: petcare('城堡塔貓跳台', '🏰', [1, 1, 1.7], 650, 8, 'cat', [[0.25, 0.6, 0.25], [0, 1.25, 0]]),
  royalPillow: petcare('皇家狗枕', '👑', [1, 1, 0.35], 420, 6, 'dog', [[0, 0.2, 0]]),
  floatCrystal: big('漂浮魔法水晶', '💎', [1.6, 1.6, 2.8], 3400, 25, { kind: 'bob', at: [0, 1.7, 0], speed: 1.1 }),
} satisfies Record<string, Furniture>;

const OCEAN_PLUS = {
  shellDining: dining('貝殼桌椅', '🐚', 1100, 12),
  anchorDining: dining('船錨桌椅', '⚓', 1300, 14),
  lifeRing: wall('救生圈掛飾', '🛟', [0.8, 0.8], 260, 4),
  fishWall: wall('熱帶魚掛飾', '🐠', [1.3, 0.6], 240, 4),
  fishBowl: counter('小魚缸', '🐟', [0.35, 0.35, 0.4], 260, 3),
  shipBottle: counter('瓶中船', '⛵', [0.45, 0.2, 0.25], 240, 3),
  shellBed: petcare('大貝殼貓窩', '🐚', [1, 0.9, 0.8], 440, 6, 'cat', [[0, 0.14, 0.1]]),
  boatBed: petcare('小木船狗窩', '🛶', [1.3, 0.8, 0.5], 420, 6, 'dog', [[0, 0.14, 0]]),
  bigWhale: big('浪花大鯨魚', '🐋', [2.2, 1.3, 2.2], 3300, 24, { kind: 'bob', at: [0, 0.95, 0], speed: 1.3 }),
} satisfies Record<string, Furniture>;

const RETRO_PLUS = {
  dinerDining: dining('美式餐車桌椅', '🍔', 1100, 12),
  schoolDining: dining('老派課桌椅', '✏️', 1250, 14),
  neonWall: wall('咖啡霓虹燈', '💡', [1.2, 0.6], 320, 4),
  tinSigns: wall('鐵皮招牌牆', '🪧', [1.3, 0.8], 280, 4),
  oldRadio: counter('真空管收音機', '📻', [0.45, 0.25, 0.35], 260, 3),
  dialPhone: counter('轉盤電話', '☎️', [0.35, 0.3, 0.25], 220, 3),
  hornBed: petcare('留聲機喇叭貓窩', '📯', [1, 0.9, 0.9], 440, 6, 'cat', [[0.1, 0.14, 0.05]]),
  suitcaseBed: petcare('皮箱狗窩', '🧳', [1.2, 0.9, 0.5], 420, 6, 'dog', [[0, 0.14, 0.05]]),
  discoBall: big('旋轉迪斯可球', '🪩', [1.6, 1.6, 2.8], 3200, 24, { kind: 'spin', at: [0, 2.1, 0], speed: 0.8 }),
} satisfies Record<string, Furniture>;

// ---------- 第二輪加的：後二十套補上寵物用品、大型擺設和一件吧台小物 ----------

const CIRCUS_PLUS = {
  lionPlush: counter('小獅子玩偶', '🦁', [0.3, 0.25, 0.35], 220, 3),
  drumBed: petcare('大鼓貓窩', '🥁', [0.9, 0.9, 0.55], 440, 6, 'cat', [[0, 0.58, 0]]),
  podiumDog: petcare('表演台階狗台', '🏅', [1.2, 0.8, 0.6], 460, 6, 'dog', [[0, 0.62, 0], [-0.4, 0.32, 0.05]]),
  swingRide: big('旋轉飛椅', '🎪', [2.2, 2.2, 2.6], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.8 }),
} satisfies Record<string, Furniture>;

const SPACE_PLUS = {
  spaceLava: counter('太空熔岩燈', '🧪', [0.25, 0.25, 0.5], 260, 3),
  capsuleBed: petcare('太空艙貓窩', '🥚', [0.9, 0.9, 1], 480, 6, 'cat', [[0, 0.22, 0.05]]),
  craterBed: petcare('月球坑狗窩', '🌕', [1.2, 1.1, 0.3], 400, 5, 'dog', [[0, 0.1, 0]]),
  radarDish: big('旋轉雷達天線', '📡', [1.8, 1.8, 2.8], 3300, 24, { kind: 'spin', at: [0, 1.1, 0], speed: 0.5 }),
} satisfies Record<string, Furniture>;

const CHINESE_PLUS = {
  tangerineTray: counter('年柑果盤', '🍊', [0.35, 0.35, 0.25], 220, 3),
  lanternBed: petcare('燈籠貓窩', '🏮', [1, 0.8, 0.8], 460, 6, 'cat', [[0, 0.14, 0.05]]),
  pavilionDog: petcare('小涼亭狗屋', '⛩️', [1.1, 1.1, 1.3], 540, 7, 'dog', [[0, 0.16, 0]]),
  spinLantern: big('走馬燈', '🏮', [1.6, 1.6, 2.6], 3200, 24, { kind: 'spin', at: [0, 0.9, 0], speed: 0.6 }),
} satisfies Record<string, Furniture>;

const JUNGLE_PLUS = {
  frogFountain: counter('青蛙小噴泉', '🐸', [0.35, 0.35, 0.3], 240, 3),
  nestBed: petcare('大鳥巢貓窩', '🪺', [0.9, 0.9, 0.9], 460, 6, 'cat', [[0, 0.72, 0]]),
  hammockDog: petcare('吊床狗窩', '🌴', [1.6, 0.8, 1.2], 480, 6, 'dog', [[0, 0.42, 0]]),
  monkeyVine: big('盪藤蔓的猴子', '🐒', [2, 1.3, 2.7], 3100, 24, { kind: 'rock', at: [0, 2.45, 0], speed: 1.5 }),
} satisfies Record<string, Furniture>;

const TOYBOX_PLUS = {
  ringStacker: counter('套圈疊疊樂', '🎯', [0.25, 0.25, 0.4], 200, 3),
  blockHouse: petcare('積木貓屋', '🧱', [1, 0.9, 1.2], 520, 7, 'cat', [[0, 1.0, 0], [0, 0.08, 0.2]]),
  toyCarBed: petcare('玩具車狗床', '🚗', [1.4, 0.8, 0.7], 460, 6, 'dog', [[-0.1, 0.24, 0]]),
  rockHorse: big('大木馬搖搖', '🐴', [2, 1, 2], 3000, 23, { kind: 'rock', at: [0, 0.05, 0], speed: 1.6 }),
} satisfies Record<string, Furniture>;

const LIBRARY_PLUS = {
  owlBookends: counter('貓頭鷹書擋', '🦉', [0.45, 0.2, 0.3], 220, 3),
  bookNook: petcare('書堆貓窩', '📚', [1, 0.9, 1.1], 480, 6, 'cat', [[0, 1.12, 0], [0.05, 0.1, 0.15]]),
  armchairDog: petcare('小沙發狗床', '🛋️', [1.1, 0.9, 0.8], 460, 6, 'dog', [[0, 0.3, 0.05]]),
  bookCarousel: big('旋轉書塔', '📖', [1.5, 1.5, 2.6], 3200, 24, { kind: 'spin', at: [0, 0.15, 0], speed: 0.4 }),
} satisfies Record<string, Furniture>;

const DESERT_PLUS = {
  tagine: counter('塔吉鍋', '🫕', [0.35, 0.35, 0.35], 230, 3),
  tentBed: petcare('小帳篷貓窩', '⛺', [1, 1, 1], 460, 6, 'cat', [[0, 0.1, 0.1]]),
  cushionStack: petcare('疊疊坐墊狗窩', '🟫', [1.1, 1.1, 0.5], 420, 6, 'dog', [[0, 0.5, 0]]),
  rockCamel: big('搖搖駱駝', '🐪', [2.1, 1.1, 2.2], 3200, 24, { kind: 'rock', at: [0, 0.05, 0], speed: 1.2 }),
} satisfies Record<string, Furniture>;

const STEAM_PLUS = {
  pocketWatch: counter('大懷錶座', '⏱️', [0.35, 0.25, 0.4], 260, 3),
  boilerBed: petcare('鍋爐貓窩', '🔥', [0.9, 0.9, 1.1], 500, 7, 'cat', [[0, 1.12, 0], [0, 0.12, 0.2]]),
  minecartDog: petcare('礦車狗窩', '🛒', [1.3, 0.9, 0.7], 460, 6, 'dog', [[0, 0.22, 0]]),
  gearTower: big('大齒輪塔', '⚙️', [2, 1.2, 2.7], 3300, 24, { kind: 'roll', at: [0, 1.45, 0.25], speed: 0.4 }),
} satisfies Record<string, Furniture>;

const FARM_PLUS = {
  butterChurn: counter('攪奶油桶', '🧈', [0.3, 0.3, 0.55], 220, 3),
  crateBed: petcare('蔬果箱貓窩', '🥕', [0.9, 0.8, 0.6], 400, 5, 'cat', [[0, 0.16, 0]]),
  barnDog: petcare('紅穀倉狗屋', '🏚️', [1.1, 1, 1.3], 520, 7, 'dog', [[0, 0.06, 0.4]]),
  farmCarousel: big('農場動物旋轉台', '🐮', [2, 2, 2.4], 3200, 24, { kind: 'spin', at: [0, 0.2, 0], speed: 0.5 }),
} satisfies Record<string, Furniture>;

const MUSIC_PLUS = {
  harmonica: counter('口琴和音叉', '🎼', [0.4, 0.25, 0.25], 220, 3),
  grandBed: petcare('平台鋼琴貓窩', '🎹', [1.1, 1, 0.9], 520, 7, 'cat', [[0.05, 0.62, 0]]),
  guitarCase: petcare('吉他盒狗窩', '🎸', [1.4, 0.7, 0.6], 440, 6, 'dog', [[0.1, 0.16, 0]]),
  bigTurntable: big('巨大唱盤', '💿', [2.1, 1.8, 1.4], 3200, 24, { kind: 'spin', at: [-0.2, 0.62, 0], speed: 1.2 }),
} satisfies Record<string, Furniture>;

const DINO_PLUS = {
  digKit: counter('化石挖掘組', '🦴', [0.45, 0.3, 0.2], 220, 3),
  eggBed: petcare('蛋殼貓窩', '🥚', [0.9, 0.9, 0.8], 440, 6, 'cat', [[0, 0.2, 0]]),
  dinoNest: petcare('恐龍巢狗窩', '🪹', [1.2, 1.1, 0.4], 420, 6, 'dog', [[0, 0.14, 0]]),
  pteroPole: big('翼龍旋轉柱', '🦅', [2.2, 2.2, 2.7], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.7 }),
} satisfies Record<string, Furniture>;

const TIKI_PLUS = {
  sandCastle: counter('小沙堡', '🏰', [0.4, 0.35, 0.35], 220, 3),
  coconutBed: petcare('椰子殼貓窩', '🥥', [0.9, 0.9, 0.7], 420, 6, 'cat', [[0, 0.2, 0]]),
  beachLounger: petcare('沙灘躺椅狗床', '🏖️', [1.4, 0.8, 0.7], 460, 6, 'dog', [[0.05, 0.34, 0]]),
  surfWave: big('衝浪大浪', '🌊', [2.2, 1.3, 2.3], 3300, 24, { kind: 'rock', at: [0, 0.6, 0], speed: 1.3 }),
} satisfies Record<string, Furniture>;

const PALACE_PLUS = {
  jewelBox: counter('珠寶盒', '💍', [0.35, 0.25, 0.3], 280, 3),
  canopyBed: petcare('帷幔小床', '👑', [1, 0.9, 1.5], 560, 7, 'cat', [[0, 0.34, 0]]),
  velvetSofa: petcare('絲絨狗沙發', '🛋️', [1.3, 0.8, 0.8], 500, 7, 'dog', [[0, 0.36, 0.05]]),
  royalFountain: big('宮廷三層噴泉', '⛲', [2, 2, 2.6], 3400, 25, { kind: 'bob', at: [0, 2.35, 0], speed: 1.6 }),
} satisfies Record<string, Furniture>;

const NORDIC_PLUS = {
  woodBirds: counter('木頭小鳥擺件', '🐦', [0.4, 0.2, 0.3], 200, 3),
  feltCave: petcare('毛氈貓洞', '🧶', [0.9, 0.9, 0.7], 440, 6, 'cat', [[0, 0.08, 0.05], [0, 0.66, 0]]),
  woodDogBed: petcare('原木狗床', '🪵', [1.2, 0.9, 0.45], 420, 6, 'dog', [[0, 0.18, 0]]),
  hangingMobile: big('大型吊飾', '🪁', [2, 2, 2.8], 3100, 24, { kind: 'spin', at: [0, 2.4, 0], speed: 0.35 }),
} satisfies Record<string, Furniture>;

const SPOOKY_PLUS = {
  witchHat: counter('女巫帽糖盒', '🧙', [0.35, 0.35, 0.45], 240, 3),
  pumpkinBed: petcare('南瓜貓窩', '🎃', [0.9, 0.9, 0.8], 440, 6, 'cat', [[0, 0.16, 0.05]]),
  cauldronDog: petcare('大鍋狗窩', '🫕', [1.1, 1.1, 0.6], 440, 6, 'dog', [[0, 0.4, 0]]),
  ghostTree: big('幽靈繞圈樹', '👻', [2.1, 2.1, 2.6], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.6 }),
} satisfies Record<string, Furniture>;

const SPORTS_PLUS = {
  miniHoop: counter('桌上小籃框', '🏀', [0.3, 0.25, 0.5], 220, 3),
  bleacherCat: petcare('看台貓跳台', '🏟️', [1.1, 0.9, 0.9], 480, 6, 'cat', [[0.3, 0.32, 0.2], [-0.3, 0.92, -0.2]]),
  goalBed: petcare('球門狗窩', '🥅', [1.3, 0.8, 0.9], 460, 6, 'dog', [[0, 0.12, 0]]),
  tetherball: big('繞柱球', '🏐', [2, 2, 2.6], 3000, 23, { kind: 'spin', at: [0, 0, 0], speed: 1.4 }),
} satisfies Record<string, Furniture>;

const ART_PLUS = {
  brushRinse: counter('洗筆罐組', '🖌️', [0.4, 0.25, 0.35], 200, 3),
  bucketBed: petcare('油漆桶貓窩', '🪣', [0.9, 0.9, 0.7], 420, 6, 'cat', [[0, 0.4, 0]]),
  canvasTent: petcare('畫布帳篷狗窩', '🖼️', [1.1, 1.1, 1.1], 480, 6, 'dog', [[0, 0.08, 0.1]]),
  spinArt: big('旋轉彩繪台', '🎨', [2, 2, 1.7], 3100, 24, { kind: 'spin', at: [0, 0.75, 0], speed: 1.6 }),
} satisfies Record<string, Furniture>;

const BAKERY_PLUS = {
  standMixer: counter('攪拌機', '🥣', [0.35, 0.3, 0.45], 260, 3),
  ovenBed: petcare('烤爐貓窩', '🍞', [1, 0.9, 1.1], 500, 7, 'cat', [[0, 1.12, -0.05], [0, 0.2, 0.15]]),
  pretzelBed: petcare('蝴蝶餅狗墊', '🥨', [1.3, 1, 0.3], 400, 5, 'dog', [[0, 0.16, 0]]),
  flourMill: big('麵粉磨坊', '🌾', [2, 1.7, 3], 3300, 24, { kind: 'roll', at: [0, 2.0, 0.72], speed: 0.6 }),
} satisfies Record<string, Furniture>;

const ROBOT_PLUS = {
  coffeeBot: counter('咖啡小機器人', '🤖', [0.3, 0.3, 0.5], 280, 3),
  chargePod: petcare('充電艙貓窩', '🔋', [0.9, 0.9, 1], 500, 7, 'cat', [[0, 0.2, 0.05]]),
  metalKennel: petcare('金屬狗屋', '🏠', [1.1, 1, 1.2], 520, 7, 'dog', [[0, 0.06, 0.4]]),
  gyroRings: big('陀螺儀環', '🌀', [1.8, 1.8, 2.7], 3400, 25, { kind: 'spin', at: [0, 1.5, 0], speed: 0.9 }),
} satisfies Record<string, Furniture>;

const WEST_PLUS = {
  campKettle: counter('營火咖啡壺', '☕', [0.35, 0.3, 0.4], 230, 3),
  barrelBed: petcare('木桶貓窩', '🛢️', [1, 0.8, 0.8], 440, 6, 'cat', [[0, 0.14, 0.05], [0, 0.82, 0]]),
  wagonBed: petcare('篷車狗窩', '🐎', [1.4, 0.9, 1.2], 500, 7, 'dog', [[0, 0.34, 0.05]]),
  windPump: big('西部風車水泵', '🌬️', [1.8, 1.6, 3], 3200, 24, { kind: 'roll', at: [0, 2.55, 0.25], speed: 0.8 }),
} satisfies Record<string, Furniture>;

/** 第三十一套風格：蜂蜜蜂巢，共 23 件。 */
const HONEY = {
  combSeat: seat('蜂巢格沙發座', '🍯', 980, 10),
  skepSeat: seat('草編蜂籃座', '🧺', 1280, 13),
  jarDining: dining('蜂蜜罐桌椅', '🍯', 1120, 12),
  flowerDining: dining('大花朵桌椅', '🌸', 0, 16, { kind: 'served', count: 350 }),
  combRug: rug('六角蜂巢毯', '⬢', 2.2, 1.8, 220, 4),
  meadowRug: rug('小花草地毯', '🌼', 2, 2, 240, 5),
  cloverPot: thing('plant', '幸運草盆栽', '🍀', [0.7, 0.7, 1.4], 300, 5),
  hexPlanter: thing('plant', '六角花盆組', '🌺', [0.8, 0.6, 1.3], 340, 6),
  beeLamp: thing('lamp', '小蜜蜂吊燈', '🐝', [1.6, 0.6, 1.8], 400, 7),
  dripLamp: thing('lamp', '滴蜜立燈', '💧', [0.7, 0.6, 1.9], 420, 7),
  combShelf: shelf('蜂巢格貨架', '🍯', [1.3, 0.6, 1.9], 740, 11, [[1.25, 0.45, 3], [0.75, 0.45, 3], [0.25, 0.45, 3]]),
  honeyCart: shelf('蜂蜜小攤車', '🛒', [1.4, 0.8, 1.6], 540, 8, [[0.65, 0.4, 3]]),
  beeRider: { ...thing('toy', '搖搖大蜜蜂', '🐝', [1.6, 0.8, 1.3], 640, 9), play: 'rock' },
  potSlide: { ...thing('toy', '蜂蜜罐溜滑梯', '🛝', [2.1, 1.1, 1.8], 0, 18, { kind: 'days', count: 50 }), play: 'hop' },
  combClock: wall('六角時鐘', '🕰️', [0.8, 1.0], 280, 4),
  dipperRack: wall('蜂蜜棒掛架', '🥄', [1.0, 0.7], 240, 4),
  beeGarland: wall('小蜜蜂串飾', '🐝', [1.6, 0.6], 210, 3),
  honeyJar: counter('玻璃蜂蜜罐', '🍯', [0.3, 0.3, 0.32], 200, 3),
  dipperCup: counter('蜂蜜棒杯', '🥄', [0.25, 0.25, 0.45], 170, 2),
  combPlate: counter('蜂巢切片盤', '🍽️', [0.45, 0.4, 0.15], 190, 3),
  skepBed: petcare('蜂籃貓窩', '🧺', [0.9, 0.9, 0.8], 450, 6, 'cat', [[0, 0.74, 0]]),
  flowerCushion: petcare('大花狗墊', '🌸', [1.3, 1.3, 0.25], 420, 6, 'dog', [[0, 0.2, 0]]),
  hiveTree: big('蜜蜂大樹', '🌳', [2.2, 2.2, 2.7], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.7 }),
} satisfies Record<string, Furniture>;

/** 第三十二套風格：極地企鵝，共 23 件。 */
const POLAR = {
  penguinSeat: seat('大企鵝沙發座', '🐧', 990, 10),
  bergSeat: seat('尖冰山座', '🏔️', 1260, 13),
  floeDining: dining('冰塊桌椅', '🧊', 1100, 12),
  bearDining: dining('北極熊桌椅', '🐻‍❄️', 0, 16, { kind: 'served', count: 400 }),
  auroraRug: rug('極光夜空毯', '🌌', 2.3, 1.6, 250, 5),
  floeRug: rug('浮冰海面毯', '🌊', 2.1, 1.7, 230, 4),
  crystalPlant: thing('plant', '冰晶盆栽', '💎', [0.7, 0.7, 1.5], 340, 6),
  kelpBucket: thing('plant', '海帶鐵桶', '🌿', [0.7, 0.7, 1.4], 300, 5),
  auroraLamp: thing('lamp', '極光緞帶燈', '🌈', [0.8, 0.6, 1.9], 430, 7),
  sealLamp: thing('lamp', '海豹頂球燈', '🦭', [0.7, 0.6, 1.5], 400, 7),
  bergShelf: shelf('冰柱層架', '🧊', [1.3, 0.6, 1.9], 720, 11, [[1.23, 0.45, 3], [0.73, 0.45, 3], [0.23, 0.45, 3]]),
  shipShelf: shelf('破冰船貨架', '🚢', [1.6, 0.8, 1.6], 560, 9, [[0.6, 0.4, 3]]),
  sealBounce: { ...thing('toy', '彈簧小海豹', '🦭', [1.1, 0.7, 1.2], 620, 9), play: 'hop' },
  bergSlide: { ...thing('toy', '冰山溜滑梯', '🛝', [2.2, 1.8, 2.1], 0, 18, { kind: 'days', count: 55 }), play: 'launch' },
  auroraWindow: wall('極光圓窗', '🪟', [1.0, 1.4], 300, 4),
  penguinLedge: wall('企鵝小壁架', '🐧', [1.0, 0.8], 260, 4),
  expeditionMap: wall('極地探險地圖', '🗺️', [1.0, 0.7], 230, 3),
  penguinCup: counter('企鵝馬克杯', '☕', [0.3, 0.25, 0.25], 180, 2),
  fishTins: counter('魚罐頭塔', '🐟', [0.25, 0.2, 0.2], 160, 2),
  shavedIce: counter('冰山刨冰', '🍧', [0.3, 0.3, 0.3], 190, 3),
  floeBed: petcare('浮冰貓床', '🧊', [1, 1, 0.4], 430, 6, 'cat', [[0, 0.32, 0]]),
  boatKennel: petcare('小划船狗窩', '🚣', [1.4, 0.9, 0.6], 480, 7, 'dog', [[0, 0.54, 0]]),
  penguinParade: big('企鵝遊行冰台', '🐧', [2.1, 2.1, 1.9], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.6 }),
} satisfies Record<string, Furniture>;

/** 第三十三套風格：夏日水果攤，共 23 件。 */
const FRUIT = {
  melonSeat: seat('西瓜片沙發座', '🍉', 970, 10),
  orangeSeat: seat('柳橙切片座', '🍊', 1240, 13),
  crateDining: dining('水果箱桌椅', '📦', 1080, 12),
  cherryDining: dining('雙櫻桃桌椅', '🍒', 0, 16, { kind: 'served', count: 380 }),
  citrusRug: rug('柳橙切片毯', '🍊', 2, 2, 230, 4),
  labelRug: rug('水果標籤地毯', '🏷️', 2.3, 1.6, 240, 5),
  lemonTree: thing('plant', '檸檬小樹', '🍋', [0.7, 0.7, 1.7], 360, 7),
  grapeArch: thing('plant', '葡萄藤拱門', '🍇', [1.1, 0.5, 2.0], 380, 7),
  pearLamp: thing('lamp', '梨子燈泡燈', '🍐', [0.6, 0.6, 2.0], 400, 7),
  juiceLamp: thing('lamp', '果汁杯立燈', '🥤', [0.8, 0.7, 1.8], 420, 7),
  fruitStall: shelf('水果攤木箱架', '🍎', [1.4, 0.8, 2.0], 760, 11, [[1.27, 0.45, 3], [0.82, 0.45, 3], [0.37, 0.45, 3]]),
  juiceStand: shelf('果汁小吧台', '🧃', [1.5, 0.8, 2.1], 580, 9, [[0.81, 0.45, 3]]),
  citrusTop: { ...thing('toy', '柳橙大陀螺', '🍊', [1.1, 1.1, 1.0], 600, 9), play: 'spin' },
  melonCar: { ...thing('toy', '西瓜小跑車', '🚗', [1.6, 1.0, 1.0], 0, 18, { kind: 'days', count: 50 }), play: 'hop' },
  priceBoard: wall('水果價目板', '🪧', [0.9, 0.9], 250, 4),
  lemonGarland: wall('檸檬片串飾', '🍋', [1.6, 0.6], 210, 3),
  wallBasket: wall('壁掛水果籃', '🧺', [0.9, 0.8], 280, 4),
  handJuicer: counter('手壓榨汁器', '🍊', [0.35, 0.3, 0.25], 190, 3),
  melonBowl: counter('西瓜盅', '🍉', [0.35, 0.35, 0.22], 200, 3),
  fruitSkewers: counter('水果串杯', '🍡', [0.25, 0.25, 0.42], 170, 2),
  melonBed: petcare('半顆西瓜貓窩', '🍉', [1, 1, 0.45], 440, 6, 'cat', [[0, 0.38, 0]]),
  crateKennel: petcare('水果木箱狗窩', '📦', [1.3, 0.9, 0.8], 460, 6, 'dog', [[0.05, 0.14, 0]]),
  fruitWheel: big('水果摩天輪', '🎡', [2.0, 1.2, 2.9], 3300, 24, { kind: 'roll', at: [0, 1.75, 0], speed: 0.5 }),
} satisfies Record<string, Furniture>;

/** 第三十四套風格：復古火車站，共 23 件。 */
const TRAIN = {
  platformSeat: seat('月台長椅座', '🪑', 960, 10),
  cabinSeat: seat('車廂包廂座', '🚃', 1290, 13),
  dinerCarDining: dining('餐車高背桌椅', '🍽️', 1130, 12),
  trunkDining: dining('皮箱堆桌椅', '🧳', 0, 16, { kind: 'served', count: 420 }),
  railRug: rug('鐵軌碎石毯', '🛤️', 2.4, 1.5, 240, 4),
  ticketRug: rug('大車票地毯', '🎫', 2.2, 1.4, 230, 5),
  barrowPlant: thing('plant', '行李推車花台', '🌼', [1.8, 0.8, 1.4], 360, 6),
  hangingBasket: thing('plant', '鑄鐵吊花籃', '💐', [1.0, 0.6, 1.9], 340, 6),
  signalLamp: thing('lamp', '鐵道號誌燈', '🚦', [0.5, 0.5, 2.0], 420, 7),
  gasLamp: thing('lamp', '月台煤氣燈', '🏮', [0.5, 0.5, 2.35], 400, 7),
  steamerTrunk: shelf('大皮箱展示架', '🧳', [1.9, 0.8, 1.75], 760, 11, [[1.14, 0.4, 3], [0.59, 0.4, 3], [0.1, 0.4, 3]]),
  newsKiosk: shelf('月台書報攤', '📰', [1.5, 0.9, 2.0], 600, 9, [[0.85, 0.45, 3]]),
  handcar: { ...thing('toy', '手搖軌道車', '🛤️', [1.6, 1.0, 1.1], 640, 9), play: 'rock' },
  steamLoco: { ...thing('toy', '蒸汽火車頭', '🚂', [2.4, 1.0, 2.1], 0, 18, { kind: 'days', count: 60 }), play: 'launch' },
  stationClock: wall('月台雙面鐘', '🕰️', [0.7, 1.0], 290, 4),
  timetable: wall('翻牌時刻表', '🗓️', [1.1, 0.8], 260, 4),
  nameBoard: wall('站名牌', '🪧', [1.3, 0.8], 220, 3),
  conductorCap: counter('列車長帽', '🧢', [0.3, 0.3, 0.3], 180, 2),
  railBento: counter('鐵路便當', '🍱', [0.4, 0.45, 0.1], 190, 3),
  handLantern: counter('列車長提燈', '🏮', [0.25, 0.25, 0.34], 200, 3),
  trunkBed: petcare('老皮箱貓床', '🧳', [1, 0.9, 0.85], 440, 6, 'cat', [[0, 0.26, 0.05]]),
  cabooseKennel: petcare('守車狗屋', '🚃', [1.3, 0.9, 1.3], 500, 7, 'dog', [[0.38, 0.32, 0]]),
  turntable: big('火車轉車台', '🚂', [2.1, 2.1, 1.2], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.5 }),
} satisfies Record<string, Furniture>;

/** 第三十五套風格：電玩街機，共 23 件。 */
const ARCADE = {
  pixelSeat: seat('像素愛心座', '💖', 980, 10),
  stickSeat: seat('搖桿面板座', '🕹️', 1270, 13),
  cartDining: dining('遊戲卡帶桌椅', '💾', 1120, 12),
  padDining: dining('大手把桌椅', '🎮', 0, 16, { kind: 'served', count: 440 }),
  pixelRug: rug('像素貓咪毯', '🐱', 2.2, 1.6, 240, 5),
  danceRug: rug('跳舞機踩墊', '⬆️', 1.9, 1.9, 260, 5),
  pixelTree: thing('plant', '像素方塊樹', '🌳', [0.8, 0.8, 1.6], 330, 6),
  neonCactus: thing('plant', '霓虹仙人掌', '🌵', [0.6, 0.5, 1.4], 360, 6),
  boltLamp: thing('lamp', '霓虹閃電燈', '⚡', [0.6, 0.6, 1.5], 400, 7),
  coinLamp: thing('lamp', '大金幣立燈', '🪙', [1.1, 0.4, 1.7], 420, 7),
  prizeCase: shelf('兌獎玻璃櫃', '🎁', [1.4, 0.7, 2.0], 760, 11, [[1.43, 0.45, 3], [0.98, 0.45, 3], [0.55, 0.45, 3]]),
  consoleRack: shelf('電視遊戲櫃', '📺', [1.5, 0.7, 1.4], 560, 9, [[0.55, 0.55, 4]]),
  clawMachine: { ...thing('toy', '夾娃娃機', '🧸', [1.0, 0.9, 1.75], 680, 9), play: 'hop' },
  pinball: { ...thing('toy', '彈珠台', '🎯', [1.4, 0.8, 1.7], 0, 18, { kind: 'days', count: 65 }), play: 'launch' },
  pixelStars: wall('像素星星牆貼', '⭐', [1.0, 0.8], 220, 3),
  neonSign: wall('霓虹愛心招牌', '💗', [1.2, 0.95], 300, 4),
  scoreBoard: wall('高分排行板', '🏆', [0.9, 0.8], 260, 4),
  tokenJar: counter('代幣玻璃罐', '🪙', [0.3, 0.3, 0.28], 180, 2),
  handheld: counter('掌上遊戲機', '🎮', [0.2, 0.18, 0.3], 200, 3),
  pixelMug: counter('像素馬克杯', '☕', [0.25, 0.2, 0.32], 170, 2),
  consoleBed: petcare('遊戲主機貓床', '🎮', [1.2, 1.0, 0.5], 450, 6, 'cat', [[0, 0.46, 0]]),
  tvKennel: petcare('老電視狗窩', '📺', [1.1, 0.8, 1.35], 480, 7, 'dog', [[-0.1, 0.13, 0.05]]),
  prizeWheel: big('幸運大轉盤', '🎡', [2.1, 0.7, 2.8], 3300, 24, { kind: 'roll', at: [0, 1.55, 0], speed: 0.6 }),
} satisfies Record<string, Furniture>;

/** 第三十六套風格：露營野趣，共 23 件。 */
const CAMPING = {
  canoeSeat: seat('獨木舟沙發座', '🛶', 960, 10),
  foldSeat: seat('折疊露營椅座', '🪑', 1230, 13),
  coolerDining: dining('保冷箱桌椅', '🧊', 1090, 12),
  directorDining: dining('帆布導演椅桌椅', '🎬', 0, 16, { kind: 'served', count: 460 }),
  trailRug: rug('步道地圖毯', '🗺️', 2.2, 1.6, 240, 5),
  sleepingRug: rug('攤開的睡袋', '🛌', 1.2, 2.2, 230, 4),
  pineconePot: thing('plant', '大松果盆', '🌰', [0.7, 0.7, 1.3], 330, 6),
  mossLog: thing('plant', '青苔倒木', '🍄', [1.1, 0.5, 0.95], 350, 6),
  stringPole: thing('lamp', '燈串木桿', '💡', [0.9, 0.5, 1.95], 390, 7),
  fireflyJar: thing('lamp', '螢火蟲罐燈', '✨', [0.7, 0.7, 1.35], 420, 7),
  backpackShelf: shelf('登山背包架', '🎒', [1.5, 0.7, 2.0], 740, 11, [[0.84, 0.4, 3], [0.34, 0.4, 3]]),
  woodpileRack: shelf('柴火置物架', '🪵', [1.7, 0.6, 1.85], 580, 9, [[1.1, 0.5, 4], [0.65, 0.5, 4]]),
  compassToy: { ...thing('toy', '大羅盤轉轉', '🧭', [1.3, 1.2, 0.4], 600, 9), play: 'spin' },
  camperVan: { ...thing('toy', '復古露營車', '🚐', [2.0, 1.0, 1.6], 0, 18, { kind: 'days', count: 70 }), play: 'hop' },
  trailSigns: wall('步道指標牌', '🪧', [0.9, 0.9], 240, 4),
  paddleWall: wall('交叉船槳', '🛶', [0.9, 1.2], 260, 4),
  badgeBanner: wall('露營徽章旗', '🚩', [1.2, 0.8], 220, 3),
  enamelMugs: counter('琺瑯杯架', '☕', [0.4, 0.2, 0.26], 180, 2),
  smoreKit: counter('烤棉花糖組', '🍡', [0.45, 0.3, 0.3], 190, 3),
  campStove: counter('露營小瓦斯爐', '🍳', [0.4, 0.25, 0.22], 200, 3),
  bagBed: petcare('睡袋甜甜圈貓窩', '🛌', [1, 1, 0.35], 420, 6, 'cat', [[0, 0.12, 0]]),
  cabinKennel: petcare('原木小屋狗窩', '🛖', [1.8, 1.0, 1.1], 500, 7, 'dog', [[0.66, 0.07, 0]]),
  pondRaft: big('小湖漂流木筏', '🛶', [2.1, 1.7, 1.2], 3300, 24, { kind: 'bob', at: [0, 0, 0], speed: 0.9 }),
} satisfies Record<string, Furniture>;

/** 第三十七套風格：竹林熊貓，共 23 件。 */
const PANDA = {
  pandaSeat: seat('熊貓抱抱座', '🐼', 990, 10),
  bambooSeat: seat('竹排沙發座', '🎋', 1250, 13),
  bunDining: dining('包子蒸籠桌椅', '🥟', 1100, 12),
  pandaFaceDining: dining('熊貓臉桌椅', '🐼', 0, 16, { kind: 'served', count: 480 }),
  pawRug: rug('熊貓腳印毯', '🐾', 2.2, 1.5, 230, 4),
  bambooMat: rug('圓竹蓆地毯', '🟤', 2, 2, 220, 4),
  shootPot: thing('plant', '竹筍方盆', '🌱', [0.7, 0.7, 1.25], 320, 6),
  mossPanda: thing('plant', '熊貓苔球', '🟢', [0.8, 0.8, 1.15], 360, 7),
  bambooLamp: thing('lamp', '竹筒洞洞燈', '🎍', [0.5, 0.5, 1.9], 400, 7),
  moonPanda: thing('lamp', '熊貓抱月燈', '🌕', [0.8, 0.6, 1.8], 430, 7),
  steamerShelf: shelf('大蒸籠層架', '🥟', [1.4, 0.8, 1.9], 740, 11, [[1.15, 0.45, 3], [0.6, 0.45, 3], [0.05, 0.45, 3]]),
  bambooLadder: shelf('竹梯置物架', '🪜', [1.4, 0.6, 1.85], 560, 9, [[1.4, 0.45, 3], [0.9, 0.45, 3], [0.4, 0.45, 3]]),
  pandaBall: { ...thing('toy', '滾滾熊貓球', '⚽', [1.0, 1.0, 1.4], 620, 9), play: 'hop' },
  bambooSwing: { ...thing('toy', '竹子盪鞦韆', '🎋', [1.5, 0.9, 1.95], 0, 18, { kind: 'days', count: 75 }), play: 'rock' },
  pandaScroll: wall('熊貓掛軸', '📜', [0.8, 1.2], 280, 4),
  windChime: wall('竹管風鈴', '🎐', [0.8, 0.9], 240, 4),
  roundWindow: wall('竹框圓窗', '⭕', [1.0, 1.0], 300, 4),
  bambooCup: counter('竹筒杯', '🥤', [0.25, 0.2, 0.32], 170, 2),
  baoBasket: counter('小籠包蒸籠', '🥟', [0.4, 0.35, 0.2], 200, 3),
  brushStand: counter('毛筆筆架', '🖌️', [0.4, 0.3, 0.35], 190, 3),
  basketBed: petcare('竹籃熊貓貓窩', '🧺', [1, 1, 0.4], 430, 6, 'cat', [[0, 0.3, 0]]),
  pandaPillow: petcare('趴趴熊貓抱枕', '🐼', [1.9, 1.1, 0.6], 470, 7, 'dog', [[-0.15, 0.13, 0.33]]),
  pandaSwing: big('熊貓大鞦韆', '🐼', [1.8, 2.0, 2.7], 3300, 24, { kind: 'rock', at: [0, 2.45, 0], speed: 0.9 }),
} satisfies Record<string, Furniture>;

/** 第三十八套風格：巧克力工廠，共 23 件。 */
const CHOCOLATE = {
  barSeat: seat('咬一口巧克力座', '🍫', 980, 10),
  truffleSeat: seat('松露排排座', '🟤', 1260, 13),
  bonbonDining: dining('夾心糖桌椅', '🍬', 1110, 12),
  mugDining: dining('大可可杯桌椅', '☕', 0, 16, { kind: 'served', count: 500 }),
  drizzleRug: rug('巧克力淋醬毯', '🍫', 2.2, 1.6, 240, 5),
  foilRug: rug('金箔包裝紙毯', '✨', 2.2, 1.45, 260, 5),
  cocoaTree: thing('plant', '可可果小樹', '🌳', [0.9, 0.9, 1.8], 380, 7),
  mintPot: thing('plant', '薄荷巧克力盆', '🌿', [0.7, 0.7, 1.1], 320, 6),
  dropLamp: thing('lamp', '水滴巧克力燈', '💧', [0.7, 0.7, 1.9], 420, 7),
  pipeLamp: thing('lamp', '工廠銅管燈', '🔧', [0.6, 0.5, 1.4], 400, 7),
  conveyorShelf: shelf('巧克力輸送帶', '🏭', [2.0, 0.6, 1.3], 760, 11, [[1.18, 0.5, 4], [0.58, 0.5, 4]]),
  moldCabinet: shelf('巧克力模具櫃', '🗄️', [1.4, 0.65, 1.8], 580, 9, [[1.18, 0.45, 3], [0.7, 0.45, 3]]),
  mixerTub: { ...thing('toy', '攪拌巧克力桶', '🥣', [1.1, 1.1, 1.3], 620, 9), play: 'spin' },
  meltSlide: { ...thing('toy', '巧克力溜滑梯', '🛝', [2.2, 1.1, 1.8], 0, 18, { kind: 'days', count: 80 }), play: 'hop' },
  moldWall: wall('巧克力模具板', '🍫', [0.9, 0.75], 260, 4),
  gaugeWall: wall('工廠壓力錶', '⏲️', [1.2, 0.8], 240, 4),
  chocoPoster: wall('復古巧克力海報', '🖼️', [0.8, 1.1], 280, 4),
  truffleBox: counter('心形松露禮盒', '💝', [0.45, 0.45, 0.15], 210, 3),
  bittenBar: counter('咬過的巧克力棒', '🍫', [0.3, 0.25, 0.4], 170, 2),
  dippedBerries: counter('巧克力草莓杯', '🍓', [0.25, 0.25, 0.36], 190, 3),
  giftBed: petcare('心形禮盒貓床', '💝', [1.1, 1.1, 0.4], 450, 6, 'cat', [[0, 0.44, -0.1]]),
  barMat: petcare('巧克力磚狗墊', '🍫', [1.3, 1.0, 0.25], 430, 6, 'dog', [[0, 0.22, 0]]),
  bigMixer: big('巧克力攪拌大鍋', '🏭', [2.1, 2.0, 2.0], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.6 }),
} satisfies Record<string, Furniture>;

/** 第三十九套風格：獨角獸夢幻，共 23 件。 */
const UNICORN = {
  headSeat: seat('獨角獸頭沙發座', '🦄', 1000, 10),
  gemSeat: seat('寶石靠背座', '💎', 1280, 13),
  horseDining: dining('木馬椅桌椅', '🎠', 1130, 12),
  wingDining: dining('天使翅膀桌椅', '🪽', 0, 16, { kind: 'served', count: 520 }),
  starburstRug: rug('粉彩星光圓毯', '🌟', 2, 2, 250, 5),
  facetRug: rug('寶石切面毯', '💠', 1.9, 1.9, 260, 5),
  dreamFlowers: thing('plant', '粉彩鬱金香盆', '🌷', [0.7, 0.7, 1.2], 330, 6),
  wisteriaTree: thing('plant', '粉彩紫藤樹', '🌸', [1.0, 0.9, 1.8], 380, 7),
  hornLamp: thing('lamp', '獨角獸角燈', '🦄', [0.7, 0.7, 1.8], 430, 7),
  bubbleLamp: thing('lamp', '彩色泡泡燈', '🫧', [0.7, 0.6, 2.0], 410, 7),
  gemShelf: shelf('寶石塔展示架', '💎', [1.4, 0.9, 2.0], 760, 11, [[1.1, 0.3, 3], [0.55, 0.4, 3]]),
  rainbowSteps: shelf('彩虹珠珠層架', '🌈', [1.5, 0.6, 2.0], 580, 9, [[1.36, 0.45, 3], [0.86, 0.45, 3], [0.36, 0.45, 3]]),
  unicornRocker: { ...thing('toy', '搖搖獨角獸', '🦄', [1.6, 0.7, 1.4], 650, 9), play: 'rock' },
  pegasusBalloon: { ...thing('toy', '飛馬氣球', '🎈', [1.2, 0.8, 2.0], 0, 18, { kind: 'days', count: 85 }), play: 'float' },
  unicornBust: wall('獨角獸頭牆飾', '🦄', [0.8, 1.0], 300, 4),
  starMirror: wall('星星鏡子', '🪞', [1.0, 1.0], 270, 4),
  dreamBunting: wall('粉彩愛心旗', '🎏', [1.5, 0.6], 210, 3),
  gemBox: counter('寶石珠寶盒', '💍', [0.35, 0.3, 0.3], 210, 3),
  hornCupcake: counter('獨角獸杯子蛋糕', '🧁', [0.2, 0.2, 0.34], 180, 2),
  potionBottle: counter('彩虹藥水瓶', '🧪', [0.22, 0.22, 0.36], 190, 3),
  crownBed: petcare('皇冠貓床', '👑', [1, 1, 0.65], 460, 6, 'cat', [[0, 0.34, 0]]),
  cloudCastle: petcare('雲上城堡狗屋', '🏰', [1.7, 1.2, 1.65], 520, 7, 'dog', [[0.68, 0.2, 0]]),
  starSpinner: big('星月旋轉塔', '🌙', [2.0, 2.0, 2.7], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.5 }),
} satisfies Record<string, Furniture>;

/** 第四十套風格：釣魚碼頭，共 23 件。 */
const FISHING = {
  dockSeat: seat('碼頭木樁座', '⚓', 970, 10),
  floatSeat: seat('漁網浮球座', '🔴', 1240, 13),
  netDining: dining('魚桶漁網桌椅', '🐟', 1100, 12),
  trapDining: dining('龍蝦籠桌椅', '🦞', 0, 16, { kind: 'served', count: 540 }),
  boardwalkRug: rug('碼頭棧板毯', '🪵', 2.2, 1.6, 230, 4),
  rippleRug: rug('浮標漣漪毯', '🌊', 2, 2, 240, 5),
  reedPot: thing('plant', '蘆葦木箱', '🌾', [0.8, 0.5, 1.5], 320, 6),
  lilyBarrel: thing('plant', '睡蓮木桶', '🪷', [0.9, 0.9, 0.55], 340, 6),
  rodLamp: thing('lamp', '釣竿浮標燈', '🎣', [1.3, 0.5, 1.95], 420, 7),
  buoyLamp: thing('lamp', '航標浮筒燈', '🚨', [0.7, 0.7, 1.7], 410, 7),
  tackleShelf: shelf('釣具櫃', '🧰', [1.5, 0.6, 1.85], 740, 11, [[1.1, 0.45, 3], [0.55, 0.45, 3]]),
  iceCounter: shelf('魚市冰台', '🧊', [1.5, 0.8, 2.0], 600, 9, [[0.84, 0.5, 3]]),
  bobberRock: { ...thing('toy', '搖搖大浮標', '🔴', [1.6, 0.7, 1.3], 620, 9), play: 'rock' },
  bigCatch: { ...thing('toy', '跳躍大魚', '🐟', [1.5, 1.0, 2.1], 0, 18, { kind: 'days', count: 90 }), play: 'launch' },
  rodRack: wall('釣竿壁架', '🎣', [1.4, 0.8], 260, 4),
  netWall: wall('漁網海星牆', '⭐', [1.3, 1.0], 250, 4),
  trophyFish: wall('大魚標本', '🐟', [1.2, 0.9], 290, 4),
  baitTin: counter('魚餌鐵盒', '🪱', [0.3, 0.35, 0.2], 170, 2),
  reelStand: counter('捲線器擺飾', '🎣', [0.3, 0.2, 0.4], 190, 3),
  taiyakiPlate: counter('鯛魚燒盤', '🐟', [0.45, 0.25, 0.1], 180, 2),
  creelBed: petcare('魚簍貓窩', '🧺', [1.1, 1, 0.6], 440, 6, 'cat', [[0, 0.36, 0]]),
  dockHut: petcare('碼頭小屋狗窩', '🏠', [1.8, 1.0, 0.95], 490, 7, 'dog', [[0.48, 0.05, 0]]),
  gullPost: big('海鷗木樁', '🕊️', [1.8, 1.8, 2.8], 3300, 24, { kind: 'spin', at: [0, 0, 0], speed: 0.5 }),
} satisfies Record<string, Furniture>;

export type SweetKind = keyof typeof SWEETS;
export type StarKind = keyof typeof STARS_SET;
export type ForestKind = keyof typeof FOREST;
export type TeaKind = keyof typeof TEA;
export type SkyKind = keyof typeof SKY;
export type GardenKind = keyof typeof GARDEN;
export type WinterKind = keyof typeof WINTER;
export type MagicKind = keyof typeof MAGIC;
export type OceanKind = keyof typeof OCEAN;
export type RetroKind = keyof typeof RETRO;
export type CircusKind = keyof typeof CIRCUS;
export type SpaceKind = keyof typeof SPACE;
export type ChineseKind = keyof typeof CHINESE;
export type JungleKind = keyof typeof JUNGLE;
export type ToyboxKind = keyof typeof TOYBOX;
export type LibraryKind = keyof typeof LIBRARY;
export type DesertKind = keyof typeof DESERT;
export type SteamKind = keyof typeof STEAM;
export type FarmKind = keyof typeof FARM;
export type MusicKind = keyof typeof MUSIC;
export type DinoKind = keyof typeof DINO;
export type TikiKind = keyof typeof TIKI;
export type PalaceKind = keyof typeof PALACE;
export type NordicKind = keyof typeof NORDIC;
export type SpookyKind = keyof typeof SPOOKY;
export type SportsKind = keyof typeof SPORTS;
export type ArtKind = keyof typeof ART;
export type BakeryKind = keyof typeof BAKERY;
export type RobotKind = keyof typeof ROBOT;
const told = (story: StoryId, count: number): Goal => ({ kind: 'story', story, count });
const dreamt = (dream: DreamId): Goal => ({ kind: 'dream', dream, count: 1 });

/** 紀念品：熟客故事的大日子和結局、做過的夢、收集到的扭蛋，各免費領一件 */
const KEEPSAKES = {
  proposalPhoto: wall('求婚紀念照', '💍', [1.1, 1.2], 0, 12, told('love', 4)),
  moonCradle: thing('toy', '月亮搖籃', '🌙', [1.1, 0.7, 1.4], 0, 14, told('love', 7)),
  signedBook: counter('簽名新書', '📖', [0.6, 0.3, 0.35], 0, 10, told('book', 4)),
  coverPainting: wall('封面原稿', '🖼️', [1.3, 1.15], 0, 14, told('book', 7)),
  starScope: thing('toy', '小小天文台', '🔭', [0.95, 1.05, 1.4], 0, 12, told('stars', 4)),
  kittenBasket: petcare('天狼一家的貓籃', '🐱', [1.4, 0.75, 0.5], 0, 14, 'cat', [[0.36, 0.13, 0.02]], told('stars', 7)),
  idolPoster: wall('小葵簽名海報', '🎤', [0.9, 1.2], 0, 12, told('idol', 4)),
  littleStage: big('最後一首歌的小舞台', '🎶', [1.5, 1.5, 1.7], 0, 20, { kind: 'spin', at: [0, 1.4, -0.03], speed: 0.6 }, told('idol', 7)),
  dreamYarn: thing('toy', '夢裡的大毛線球', '🧶', [1.05, 1, 1.15], 0, 12, dreamt('cats')),
  dreamWhale: thing('toy', '吹泡泡的小鯨魚', '🐋', [1.2, 0.85, 1.35], 0, 12, dreamt('sea')),
  dreamPencil: thing('toy', '巨人的鉛筆燈', '✏️', [0.75, 0.75, 1.9], 0, 12, dreamt('desk')),
  // 擺扭蛋小模型的三座架子，轉到的會自己站上去
  miniRack: thing('toy', '大扭蛋展示架', '🥚', [1.36, 0.6, 1.7], 0, 12, { kind: 'minis', count: 1 }),
  miniHouse: thing('toy', '扭蛋娃娃屋', '🏠', [1.86, 0.66, 1.85], 0, 15, { kind: 'minis', count: 12 }),
  miniTower: big('扭蛋旋轉塔', '🎂', [1.5, 1.5, 1.8], 0, 20, { kind: 'spin', at: [0, 0.17, 0], speed: 0.35 }, { kind: 'minis', count: 28 }),
} satisfies Record<string, Furniture>;

export type KeepsakeKind = keyof typeof KEEPSAKES;

const TRADED: Goal = { kind: 'trader', count: 1 };
/** 旅行商人每週帶來的獨家家具，外形在 scene/trader-goods.ts */
const TRADER = {
  elephantSeat: seat('大象轎座', '🐘', 1500, 18, TRADED),
  parasolDining: dining('紙傘桌椅', '☂️', 1450, 18, TRADED),
  peacockRug: { ...rug('孔雀開屏毯', '🦚', 2.6, 2.1, 520, 8), sale: { category: 'rug', price: 520, goal: TRADED } },
  baobab: thing('plant', '猴麵包樹', '🌳', [0.95, 0.95, 1.7], 650, 10, TRADED),
  clogPlanter: thing('plant', '大木鞋花盆', '👞', [0.8, 1, 0.95], 560, 9, TRADED),
  mosaicLamps: thing('lamp', '馬賽克彩燈', '🏮', [1.05, 0.6, 1.95], 780, 11, TRADED),
  genieLamp: thing('lamp', '神燈精靈燈', '🧞', [1.05, 0.6, 1.8], 860, 12, TRADED),
  matryoshka: thing('toy', '俄羅斯娃娃一家', '🪆', [1.3, 0.7, 1], 900, 13, TRADED),
  moai: thing('toy', '摩艾石像', '🗿', [1.2, 0.8, 1.6], 1100, 15, TRADED),
  sphinxCat: thing('toy', '貓咪人面獅身像', '🐈', [1.3, 0.95, 1.05], 1050, 15, TRADED),
  carnivalMasks: wall('嘉年華面具', '🎭', [1.25, 1.2], 580, 8, TRADED),
  cuckooClock: { ...wall('布穀鳥咕咕鐘', '🕰️', [0.8, 1.2], 620, 9, TRADED), motion: { kind: 'bob', at: [0, 0.82, 0.2], speed: 2.4 } },
  luckyCat: { ...counter('招財貓', '🐱', [0.36, 0.3, 0.55], 450, 6, TRADED), motion: { kind: 'rock', at: [0.13, 0.24, 0.05], speed: 3 } },
  snowGlobe: counter('環遊世界雪花球', '🔮', [0.4, 0.4, 0.45], 420, 6, TRADED),
  pyramidBed: petcare('金字塔貓窩', '🔺', [1, 1, 0.9], 700, 10, 'cat', [[0, 0.17, 0.24]], TRADED),
  yurtBed: petcare('蒙古包狗窩', '⛺', [1.3, 1.25, 0.85], 740, 10, 'dog', [[0, 0.18, 0.2]], TRADED),
  travelBalloon: big('環遊世界熱氣球', '🎈', [1.3, 1.3, 2.4], 3900, 28, { kind: 'bob', at: [0, 0.32, 0], speed: 1.1 }, TRADED),
  puppetTheatre: big('旋轉木偶劇場', '🤴', [1.65, 0.75, 2.3], 3800, 28, { kind: 'spin', at: [0, 0.69, 0], speed: 0.9 }, TRADED),
} satisfies Record<string, Furniture>;
export type TraderKind = keyof typeof TRADER;
export const TRADER_KINDS = Object.keys(TRADER) as TraderKind[];
export const isTraded = (kind: ItemKind): kind is TraderKind => Object.hasOwn(TRADER, kind);
export type WestKind = keyof typeof WEST;
export type SweetPlusKind = keyof typeof SWEETS_PLUS;
export type StarPlusKind = keyof typeof STARS_PLUS;
export type ForestPlusKind = keyof typeof FOREST_PLUS;
export type TeaPlusKind = keyof typeof TEA_PLUS;
export type SkyPlusKind = keyof typeof SKY_PLUS;
export type GardenPlusKind = keyof typeof GARDEN_PLUS;
export type WinterPlusKind = keyof typeof WINTER_PLUS;
export type MagicPlusKind = keyof typeof MAGIC_PLUS;
export type OceanPlusKind = keyof typeof OCEAN_PLUS;
export type RetroPlusKind = keyof typeof RETRO_PLUS;
export type CircusPlusKind = keyof typeof CIRCUS_PLUS;
export type SpacePlusKind = keyof typeof SPACE_PLUS;
export type ChinesePlusKind = keyof typeof CHINESE_PLUS;
export type JunglePlusKind = keyof typeof JUNGLE_PLUS;
export type ToyboxPlusKind = keyof typeof TOYBOX_PLUS;
export type LibraryPlusKind = keyof typeof LIBRARY_PLUS;
export type DesertPlusKind = keyof typeof DESERT_PLUS;
export type SteamPlusKind = keyof typeof STEAM_PLUS;
export type FarmPlusKind = keyof typeof FARM_PLUS;
export type MusicPlusKind = keyof typeof MUSIC_PLUS;
export type DinoPlusKind = keyof typeof DINO_PLUS;
export type TikiPlusKind = keyof typeof TIKI_PLUS;
export type PalacePlusKind = keyof typeof PALACE_PLUS;
export type NordicPlusKind = keyof typeof NORDIC_PLUS;
export type SpookyPlusKind = keyof typeof SPOOKY_PLUS;
export type SportsPlusKind = keyof typeof SPORTS_PLUS;
export type ArtPlusKind = keyof typeof ART_PLUS;
export type BakeryPlusKind = keyof typeof BAKERY_PLUS;
export type RobotPlusKind = keyof typeof ROBOT_PLUS;
export type WestPlusKind = keyof typeof WEST_PLUS;
/** 商店裡的家具 */
export type HoneyKind = keyof typeof HONEY;
export type PolarKind = keyof typeof POLAR;
export type FruitKind = keyof typeof FRUIT;
export type TrainKind = keyof typeof TRAIN;
export type ArcadeKind = keyof typeof ARCADE;
export type CampingKind = keyof typeof CAMPING;
export type PandaKind = keyof typeof PANDA;
export type ChocolateKind = keyof typeof CHOCOLATE;
export type UnicornKind = keyof typeof UNICORN;
export type FishingKind = keyof typeof FISHING;
export type SaleKind = SweetKind | StarKind | ForestKind | TeaKind | SkyKind | GardenKind | WinterKind | MagicKind | OceanKind | RetroKind | CircusKind | SpaceKind | ChineseKind | JungleKind | ToyboxKind | LibraryKind | DesertKind | SteamKind | FarmKind | MusicKind | DinoKind | TikiKind | PalaceKind | NordicKind | SpookyKind | SportsKind | ArtKind | BakeryKind | RobotKind | WestKind | SweetPlusKind | StarPlusKind | ForestPlusKind | TeaPlusKind | SkyPlusKind | GardenPlusKind | WinterPlusKind | MagicPlusKind | OceanPlusKind | RetroPlusKind | CircusPlusKind | SpacePlusKind | ChinesePlusKind | JunglePlusKind | ToyboxPlusKind | LibraryPlusKind | DesertPlusKind | SteamPlusKind | FarmPlusKind | MusicPlusKind | DinoPlusKind | TikiPlusKind | PalacePlusKind | NordicPlusKind | SpookyPlusKind | SportsPlusKind | ArtPlusKind | BakeryPlusKind | RobotPlusKind | WestPlusKind | HoneyKind | PolarKind | FruitKind | TrainKind | ArcadeKind | CampingKind | PandaKind | ChocolateKind | UnicornKind | FishingKind | KeepsakeKind | TraderKind;
export type ItemKind = BaseKind | SaleKind;

const FULL_SIZE: Record<ItemKind, Furniture> = { ...BASE, ...SWEETS, ...STARS_SET, ...FOREST , ...TEA , ...SKY , ...GARDEN , ...WINTER , ...MAGIC , ...OCEAN , ...RETRO, ...CIRCUS, ...SPACE, ...CHINESE, ...JUNGLE, ...TOYBOX, ...LIBRARY, ...DESERT, ...STEAM, ...FARM, ...MUSIC, ...DINO, ...TIKI, ...PALACE, ...NORDIC, ...SPOOKY, ...SPORTS, ...ART, ...BAKERY, ...ROBOT, ...WEST, ...SWEETS_PLUS, ...STARS_PLUS, ...FOREST_PLUS, ...TEA_PLUS, ...SKY_PLUS, ...GARDEN_PLUS, ...WINTER_PLUS, ...MAGIC_PLUS, ...OCEAN_PLUS, ...RETRO_PLUS, ...CIRCUS_PLUS, ...SPACE_PLUS, ...CHINESE_PLUS, ...JUNGLE_PLUS, ...TOYBOX_PLUS, ...LIBRARY_PLUS, ...DESERT_PLUS, ...STEAM_PLUS, ...FARM_PLUS, ...MUSIC_PLUS, ...DINO_PLUS, ...TIKI_PLUS, ...PALACE_PLUS, ...NORDIC_PLUS, ...SPOOKY_PLUS, ...SPORTS_PLUS, ...ART_PLUS, ...BAKERY_PLUS, ...ROBOT_PLUS, ...WEST_PLUS, ...HONEY, ...POLAR, ...FRUIT, ...TRAIN, ...ARCADE, ...CAMPING, ...PANDA, ...CHOCOLATE, ...UNICORN, ...FISHING, ...KEEPSAKES, ...TRADER };

/** 店裡的人、寵物和落地家具一起縮小一點，座位之間才有空隙。吧台、機器、牆面和吧台上的東西維持原來的大小 */
export const SHOP_SCALE = 0.91;
/** 站著的人眼睛的高度 */
export const EYE_HEIGHT = 1.02 * SHOP_SCALE;

const shrunk = (box: Box): Box => box.map((v) => v * SHOP_SCALE) as Box;

/** 每一款家具在店裡實際佔的大小；模型照原尺寸做，擺進店裡時才縮（見 view.ts 的 putItem） */
export const KINDS = Object.fromEntries(
  Object.entries(FULL_SIZE).map(([kind, f]) => [kind, f.mount ? f : {
    ...f,
    box: shrunk(f.box),
    solids: f.solids.map(shrunk),
    height: f.height * SHOP_SCALE,
    ...(f.rest && { rest: { ...f.rest, spots: f.rest.spots.map((spot) => spot.map((v) => v * SHOP_SCALE) as typeof spot) } }),
  }]),
) as Record<ItemKind, Furniture>;

export const STYLES = {
  sweets: { name: '🍓 草莓甜點屋', kinds: [...Object.keys(SWEETS), ...Object.keys(SWEETS_PLUS)] as SaleKind[] },
  stars: { name: '🌙 星空月夜', kinds: [...Object.keys(STARS_SET), ...Object.keys(STARS_PLUS)] as SaleKind[] },
  forest: { name: '🍄 森林樹屋', kinds: [...Object.keys(FOREST), ...Object.keys(FOREST_PLUS)] as SaleKind[] },
  tea: { name: '🏯 和風茶屋', kinds: [...Object.keys(TEA), ...Object.keys(TEA_PLUS)] as SaleKind[] },
  sky: { name: '☁️ 天空雲朵', kinds: [...Object.keys(SKY), ...Object.keys(SKY_PLUS)] as SaleKind[] },
  garden: { name: '🌷 花園溫室', kinds: [...Object.keys(GARDEN), ...Object.keys(GARDEN_PLUS)] as SaleKind[] },
  winter: { name: '❄️ 冬日小屋', kinds: [...Object.keys(WINTER), ...Object.keys(WINTER_PLUS)] as SaleKind[] },
  magic: { name: '🏰 魔法城堡', kinds: [...Object.keys(MAGIC), ...Object.keys(MAGIC_PLUS)] as SaleKind[] },
  ocean: { name: '🌊 海洋世界', kinds: [...Object.keys(OCEAN), ...Object.keys(OCEAN_PLUS)] as SaleKind[] },
  retro: { name: '📻 復古懷舊', kinds: [...Object.keys(RETRO), ...Object.keys(RETRO_PLUS)] as SaleKind[] },
  circus: { name: '🎪 馬戲團', kinds: [...Object.keys(CIRCUS), ...Object.keys(CIRCUS_PLUS)] as SaleKind[] },
  space: { name: '🚀 太空站', kinds: [...Object.keys(SPACE), ...Object.keys(SPACE_PLUS)] as SaleKind[] },
  chinese: { name: '🏮 中華茶樓', kinds: [...Object.keys(CHINESE), ...Object.keys(CHINESE_PLUS)] as SaleKind[] },
  jungle: { name: '🌴 叢林探險', kinds: [...Object.keys(JUNGLE), ...Object.keys(JUNGLE_PLUS)] as SaleKind[] },
  toybox: { name: '🧸 玩具積木', kinds: [...Object.keys(TOYBOX), ...Object.keys(TOYBOX_PLUS)] as SaleKind[] },
  library: { name: '📚 圖書館書房', kinds: [...Object.keys(LIBRARY), ...Object.keys(LIBRARY_PLUS)] as SaleKind[] },
  desert: { name: '🏜️ 沙漠綠洲', kinds: [...Object.keys(DESERT), ...Object.keys(DESERT_PLUS)] as SaleKind[] },
  steam: { name: '⚙️ 蒸氣龐克', kinds: [...Object.keys(STEAM), ...Object.keys(STEAM_PLUS)] as SaleKind[] },
  farm: { name: '🐄 快樂農場', kinds: [...Object.keys(FARM), ...Object.keys(FARM_PLUS)] as SaleKind[] },
  music: { name: '🎻 音樂廳', kinds: [...Object.keys(MUSIC), ...Object.keys(MUSIC_PLUS)] as SaleKind[] },
  dino: { name: '🦕 恐龍樂園', kinds: [...Object.keys(DINO), ...Object.keys(DINO_PLUS)] as SaleKind[] },
  tiki: { name: '🏝️ 熱帶海灘', kinds: [...Object.keys(TIKI), ...Object.keys(TIKI_PLUS)] as SaleKind[] },
  palace: { name: '⚜️ 法式宮廷', kinds: [...Object.keys(PALACE), ...Object.keys(PALACE_PLUS)] as SaleKind[] },
  nordic: { name: '🌲 北歐簡約', kinds: [...Object.keys(NORDIC), ...Object.keys(NORDIC_PLUS)] as SaleKind[] },
  spooky: { name: '🎃 萬聖南瓜', kinds: [...Object.keys(SPOOKY), ...Object.keys(SPOOKY_PLUS)] as SaleKind[] },
  sports: { name: '⚽ 運動場', kinds: [...Object.keys(SPORTS), ...Object.keys(SPORTS_PLUS)] as SaleKind[] },
  art: { name: '🎨 美術工作室', kinds: [...Object.keys(ART), ...Object.keys(ART_PLUS)] as SaleKind[] },
  bakery: { name: '🥐 歐風麵包坊', kinds: [...Object.keys(BAKERY), ...Object.keys(BAKERY_PLUS)] as SaleKind[] },
  robot: { name: '🤖 機器人實驗室', kinds: [...Object.keys(ROBOT), ...Object.keys(ROBOT_PLUS)] as SaleKind[] },
  west: { name: '🤠 西部牛仔', kinds: [...Object.keys(WEST), ...Object.keys(WEST_PLUS)] as SaleKind[] },
  honey: { name: '🐝 蜂蜜蜂巢', kinds: Object.keys(HONEY) as SaleKind[] },
  polar: { name: '🐧 極地企鵝', kinds: Object.keys(POLAR) as SaleKind[] },
  fruit: { name: '🍉 夏日水果攤', kinds: Object.keys(FRUIT) as SaleKind[] },
  train: { name: '🚂 復古火車站', kinds: Object.keys(TRAIN) as SaleKind[] },
  arcade: { name: '🕹️ 電玩街機', kinds: Object.keys(ARCADE) as SaleKind[] },
  camping: { name: '🏕️ 露營野趣', kinds: Object.keys(CAMPING) as SaleKind[] },
  panda: { name: '🐼 竹林熊貓', kinds: Object.keys(PANDA) as SaleKind[] },
  chocolate: { name: '🍫 巧克力工廠', kinds: Object.keys(CHOCOLATE) as SaleKind[] },
  unicorn: { name: '🦄 獨角獸夢幻', kinds: Object.keys(UNICORN) as SaleKind[] },
  fishing: { name: '🎣 釣魚碼頭', kinds: Object.keys(FISHING) as SaleKind[] },
  keepsake: { name: '💞 故事、夢和扭蛋', kinds: Object.keys(KEEPSAKES) as SaleKind[] },
  trader: { name: '🐫 旅行商人', kinds: TRADER_KINDS as SaleKind[] },
};
export type StyleId = keyof typeof STYLES;
export const SALE_KINDS = Object.values(STYLES).flatMap((style) => style.kinds);

export const isBase = (kind: ItemKind): kind is BaseKind => Object.hasOwn(BASE, kind);
/** 同一款最多買幾件；目標獎品只有一件 */
export const mostOf = (kind: ItemKind): number => (KINDS[kind].sale?.goal ? 1 : 4);

// ---------- 舒適度 ----------

/** 同一款擺超過這個數量，多的不再加舒適度 */
export const COMFORT_REPEAT = 2;
/** 舒適度到多少有幾顆星 */
export const STARS = [20, 45, 75, 110, 150];
/** 每顆星讓客人多有耐心、多消費多少 */
export const STAR_PATIENCE = 0.04;
export const STAR_SPENDING = 0.02;

export function comfortOf(items: { kind: ItemKind; away?: boolean }[]): number {
  const counts = new Map<ItemKind, number>();
  let total = 0;
  for (const { kind, away } of items) {
    if (away) continue;
    const count = (counts.get(kind) ?? 0) + 1;
    counts.set(kind, count);
    if (count <= COMFORT_REPEAT) total += KINDS[kind].comfort;
  }
  return total + setComfort(items);
}

// ---------- 成套收藏 ----------

export const STYLE_IDS = Object.keys(STYLES) as StyleId[];
/** 這件家具是哪一套的；原本就有的家具不算 */
export const styleOf = (kind: ItemKind): StyleId | undefined => STYLE_IDS.find((id) => STYLES[id].kinds.includes(kind as SaleKind));

/** 同一套擺出幾種不同的家具，就有「成套擺設」加成 */
export const SET_SIZE = 6;
export const SET_COMFORT = 10;
/** 一整套都收齊（倉庫裡的也算），客人消費多一點 */
export const SET_SPENDING = 0.03;

/** 每一套擺出來了幾種不同的家具 */
export function placedKinds(items: { kind: ItemKind; away?: boolean }[]): Map<StyleId, number> {
  const kinds = new Map<StyleId, Set<ItemKind>>();
  for (const { kind, away } of items) {
    const style = away ? undefined : styleOf(kind);
    if (style) kinds.set(style, (kinds.get(style) ?? new Set()).add(kind));
  }
  return new Map([...kinds].map(([style, set]) => [style, set.size]));
}

export function setComfort(items: { kind: ItemKind; away?: boolean }[]): number {
  return [...placedKinds(items).values()].filter((n) => n >= SET_SIZE).length * SET_COMFORT;
}

/** 每一套收了幾種（倉庫裡的也算） */
export function ownedKinds(items: { kind: ItemKind }[], style: StyleId): number {
  return STYLES[style].kinds.filter((kind) => items.some((i) => i.kind === kind)).length;
}

export const completeSets = (items: { kind: ItemKind }[]): StyleId[] => STYLE_IDS.filter((id) => ownedKinds(items, id) === STYLES[id].kinds.length);


export const starsOf = (comfort: number): number => STARS.filter((need) => comfort >= need).length;
