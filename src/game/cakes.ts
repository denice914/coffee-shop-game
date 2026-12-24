// 訂製大蛋糕：有人預訂，打烊後慢慢選蛋糕體、奶油、水果和插牌，隔天客人來拿走。
// 沒有期限也不會失敗：還沒做好訂單就一直留著，做到客人的願望就多給一點。外形在 scene/cake.ts。

export const CAKE_BASES = {
  round: { name: '圓圓海綿', icon: '🟡' },
  square: { name: '方塊巧克力', icon: '🟫' },
  heart: { name: '愛心草莓', icon: '💗' },
  flower: { name: '花朵芋頭', icon: '🌸' },
  hex: { name: '六角蜂蜜', icon: '🐝' },
  star: { name: '星星抹茶', icon: '⭐' },
} as const;
export type CakeBase = keyof typeof CAKE_BASES;

export const CREAMS = {
  pearl: { name: '珍珠花邊', icon: '⚪' },
  drip: { name: '巧克力淋面', icon: '🍫' },
  rose: { name: '玫瑰擠花', icon: '🌹' },
  ruffle: { name: '荷葉裙邊', icon: '👗' },
  naked: { name: '露出夾層', icon: '🍰' },
  basket: { name: '編織花籃', icon: '🧺' },
} as const;
export type CreamId = keyof typeof CREAMS;

export const TOPPINGS = {
  strawberry: { name: '草莓', icon: '🍓' },
  blueberry: { name: '藍莓', icon: '🫐' },
  cherry: { name: '櫻桃', icon: '🍒' },
  orange: { name: '柳橙片', icon: '🍊' },
  grape: { name: '葡萄', icon: '🍇' },
  kiwi: { name: '奇異果', icon: '🥝' },
  macaron: { name: '馬卡龍', icon: '🍪' },
  bloom: { name: '小花', icon: '🌼' },
} as const;
export type ToppingId = keyof typeof TOPPINGS;

export const TOPPERS = {
  candles: { name: '生日蠟燭', icon: '🕯️' },
  hearts: { name: '愛心插牌', icon: '💕' },
  crown: { name: '小皇冠', icon: '👑' },
  bear: { name: '小熊', icon: '🧸' },
  rainbow: { name: '彩虹', icon: '🌈' },
  gradcap: { name: '學士帽', icon: '🎓' },
  balloons: { name: '氣球束', icon: '🎈' },
  arch: { name: '花拱門', icon: '💒' },
} as const;
export type TopperId = keyof typeof TOPPERS;

export const CAKE_BASE_IDS = Object.keys(CAKE_BASES) as CakeBase[];
export const CREAM_IDS = Object.keys(CREAMS) as CreamId[];
export const TOPPING_IDS = Object.keys(TOPPINGS) as ToppingId[];
export const TOPPER_IDS = Object.keys(TOPPERS) as TopperId[];

export const MOST_TIERS = 3;
export const MOST_TOPPINGS = 3;

export interface Cake {
  /** 由下往上，每一層的蛋糕體 */
  tiers: CakeBase[];
  cream: CreamId;
  toppings: ToppingId[];
  topper: TopperId | null;
}

/** 客人的願望；做到幾個就多給幾份錢 */
export type CakeWish = { kind: 'tiers'; count: number } | { kind: 'base'; id: CakeBase } | { kind: 'cream'; id: CreamId } | { kind: 'topping'; id: ToppingId } | { kind: 'topper'; id: TopperId };

export interface CakeOrder {
  /** 哪一天來訂的；也決定客人的長相 */
  day: number;
  host: string;
  icon: string;
  event: string;
  wishes: CakeWish[];
  reward: number;
}

/** 存檔裡的訂單；design 是已經做好、等客人來拿的蛋糕 */
export interface CakeJob {
  order: CakeOrder;
  design: Cake | null;
}

/** 做過的蛋糕，留在手帳裡 */
export interface CakePage {
  day: number;
  title: string;
  cake: Cake;
}

export const newCake = (): Cake => ({ tiers: ['round'], cream: 'pearl', toppings: [], topper: null });

const EVENTS: { icon: string; event: string; topper: TopperId; hosts: string[] }[] = [
  { icon: '🎂', event: '生日蛋糕', topper: 'candles', hosts: ['小米', '阿德', '圓圓', '子晴'] },
  { icon: '💍', event: '結婚週年蛋糕', topper: 'arch', hosts: ['林先生', '佳佳', '老周'] },
  { icon: '🎓', event: '畢業蛋糕', topper: 'gradcap', hosts: ['小宇', '阿凱', '思妤'] },
  { icon: '🍼', event: '寶寶滿月蛋糕', topper: 'bear', hosts: ['黃媽媽', '新手爸爸', '小梅'] },
  { icon: '🏠', event: '新家開幕蛋糕', topper: 'balloons', hosts: ['隔壁的房客', '阿芳', '吳先生'] },
  { icon: '🏆', event: '冠軍慶功蛋糕', topper: 'crown', hosts: ['羽球隊長', '阿勇', '合唱團'] },
  { icon: '💌', event: '告白蛋糕', topper: 'hearts', hosts: ['害羞的阿倫', '小晴', '神祕客人'] },
  { icon: '🌈', event: '和好蛋糕', topper: 'rainbow', hosts: ['小傑', '米米', '兩個好朋友'] },
];

/** 第幾天起有人來訂、交出一個之後隔幾天才有下一個 */
export const CAKE_FROM = 4;
export const CAKE_REST = 2;
/** 每做到一個願望、三個都做到，多給多少；每多疊一層的材料費 */
const WISH_PAY = 130;
const ALL_PAY = 180;
const TIER_PAY = 85;

/** 同一個數字永遠得到同樣的亂數 */
function hash(n: number): number {
  let t = (n * 0x9e3779b1) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** 這一天來訂的蛋糕；同一天永遠是同一張訂單 */
export function cakeOrderOn(day: number): CakeOrder {
  const r = (k: number) => hash(day * 53 + k);
  const pick = <T>(list: readonly T[], k: number): T => list[Math.floor(r(k) * list.length)]!;
  const { icon, event, topper, hosts } = pick(EVENTS, 1);
  // 插牌一定跟場合有關；水果幾乎都有要求；第三個是幾層、蛋糕體或奶油
  const extra: CakeWish = r(4) < 0.4 ? { kind: 'tiers', count: r(5) < 0.55 ? 2 : 3 } : r(4) < 0.7 ? { kind: 'base', id: pick(CAKE_BASE_IDS, 6) } : { kind: 'cream', id: pick(CREAM_IDS, 7) };
  return { day, host: pick(hosts, 2), icon, event, wishes: [{ kind: 'topping', id: pick(TOPPING_IDS, 3) }, extra, { kind: 'topper', id: topper }], reward: 260 + Math.min(30, day) * 12 };
}

export const cakeTitle = ({ host, event }: CakeOrder): string => `${host}的${event}`;

export function wishText(wish: CakeWish): string {
  switch (wish.kind) {
    case 'tiers':
      return `${wish.count === 2 ? '兩' : '三'}層${wish.count < MOST_TIERS ? '以上' : ''}`;
    case 'base':
      return `${CAKE_BASES[wish.id].icon} ${CAKE_BASES[wish.id].name}`;
    case 'cream':
      return `${CREAMS[wish.id].icon} ${CREAMS[wish.id].name}`;
    case 'topping':
      return `${TOPPINGS[wish.id].icon} ${TOPPINGS[wish.id].name}`;
    case 'topper':
      return `${TOPPERS[wish.id].icon} ${TOPPERS[wish.id].name}`;
  }
}

export function wishMet(wish: CakeWish, cake: Cake): boolean {
  switch (wish.kind) {
    case 'tiers':
      return cake.tiers.length >= wish.count;
    case 'base':
      return cake.tiers.includes(wish.id);
    case 'cream':
      return cake.cream === wish.id;
    case 'topping':
      return cake.toppings.includes(wish.id);
    case 'topper':
      return cake.topper === wish.id;
  }
}

export const wishesMet = ({ wishes }: CakeOrder, cake: Cake): number => wishes.filter((w) => wishMet(w, cake)).length;

/** 客人來拿時付多少 */
export function cakePay(order: CakeOrder, cake: Cake): number {
  const met = wishesMet(order, cake);
  return order.reward + (cake.tiers.length - 1) * TIER_PAY + met * WISH_PAY + (met === order.wishes.length ? ALL_PAY : 0);
}

/** 客人看到蛋糕時說的話 */
export const cakeThanks = (order: CakeOrder, cake: Cake): string => ['好特別的蛋糕，謝謝你！', '哇，好用心的蛋糕！', '好漂亮，大家一定會喜歡！', '跟我想的一模一樣！太感動了'][wishesMet(order, cake)]!;

// ---------- 存檔 ----------

export function checkCake(value: unknown): Cake | null {
  if (!value || typeof value !== 'object') return null;
  const { tiers, cream, toppings, topper } = value as Partial<Cake>;
  const layers = Array.isArray(tiers) ? tiers.filter((id) => CAKE_BASE_IDS.includes(id)).slice(0, MOST_TIERS) : [];
  if (layers.length === 0) return null;
  return {
    tiers: layers,
    cream: CREAM_IDS.includes(cream as CreamId) ? cream! : 'pearl',
    toppings: Array.isArray(toppings) ? [...new Set(toppings.filter((id) => TOPPING_IDS.includes(id)))].slice(0, MOST_TOPPINGS) : [],
    topper: TOPPER_IDS.includes(topper as TopperId) ? topper! : null,
  };
}

/** 訂單的內容從哪一天來訂的重新算，存檔只要記得是哪一天 */
export function checkCakeJob(value: unknown): CakeJob | null {
  const job = value as Partial<CakeJob> | null | undefined;
  const day = job?.order?.day;
  return Number.isSafeInteger(day) && day! >= 1 ? { order: cakeOrderOn(day!), design: checkCake(job!.design) } : null;
}

export const KEEP_CAKES = 24;

export function checkCakePages(value: unknown): CakePage[] {
  if (!Array.isArray(value)) return [];
  return (value as (Partial<CakePage> | null)[])
    .flatMap((page) => {
      const cake = checkCake(page?.cake);
      return cake && Number.isSafeInteger(page!.day) && typeof page!.title === 'string' ? [{ day: page!.day!, title: page!.title.slice(0, 40), cake }] : [];
    })
    .slice(0, KEEP_CAKES);
}
