// 場景專屬客人：只有店面用那個場景的裝潢時才會來，每個場景兩位。造型在 scene/locals-*.ts。
import type { ItemId } from './menu.ts';
import type { DecorId } from './decors.ts';

export interface Local {
  scene: DecorId;
  name: string;
  icon: string;
  about: string;
  /** 愛點的餐點，照順序找今天菜單上有的 */
  likes: ItemId[];
  /** 吃得開心時說的話 */
  say: string;
}

export const LOCALS = {
  jazz: { scene: 'city', name: '爵士樂手', icon: '🎷', about: '抱著薩克斯風，喝完就去街角吹一段', likes: ['americano', 'mocha'], say: '下一首曲子，就寫這杯的味道！' },
  postman: { scene: 'city', name: '送信的郵差', icon: '📮', about: '郵差包塞得滿滿的，順路來歇歇腳', likes: ['latte', 'croissant'], say: '這條街上，就你這裡最香。' },
  diver: { scene: 'seaside', name: '深海潛水員', icon: '🤿', about: '戴著圓圓的銅頭盔，剛從海底走上來', likes: ['lemonade', 'waffle'], say: '海底什麼都有，就是沒有甜點！' },
  surfer: { scene: 'seaside', name: '衝浪高手', icon: '🏄', about: '背著比人還高的衝浪板，戴鯊魚帽', likes: ['fruitTea', 'iceCream'], say: '這一口，比追到大浪還爽快！' },
  gingerbread: { scene: 'sweets', name: '薑餅人', icon: '🍪', about: '全身都是糖霜花紋，走路有肉桂香', likes: ['cookie', 'latte'], say: '嗯！和我奶奶烤的一樣香。' },
  cottonCandy: { scene: 'sweets', name: '棉花糖仙子', icon: '🍭', about: '裙子是三層蓬蓬的棉花糖', likes: ['berryShake', 'cupcake'], say: '甜到要飄起來了～' },
  alien: { scene: 'stars', name: '外星旅人', icon: '👽', about: '頭上三隻眼睛，腳是一圈觸手', likes: ['bubbleTea', 'donut'], say: '地球的圓圈食物，好吃！' },
  moonRabbit: { scene: 'stars', name: '搗麻糬的月兔', icon: '🐰', about: '背後掛著彎彎的月亮，帶著木槌', likes: ['matcha', 'pancake'], say: '下次換我帶月亮麻糬來！' },
  treeSpirit: { scene: 'forest', name: '樹精爺爺', icon: '🌳', about: '頭上長滿葉子，還住了一窩小鳥', likes: ['matcha', 'pie'], say: '活了三百年，這杯排得進前三。' },
  gnome: { scene: 'forest', name: '森林小矮人', icon: '🍄', about: '尖尖的紅帽子和一大把白鬍子', likes: ['pie', 'cappuccino'], say: '鬍子沾到奶泡了，呵呵！' },
  samurai: { scene: 'tea', name: '櫻花武士', icon: '🏯', about: '頭盔上有大大的弦月，其實很愛甜食', likes: ['matcha', 'pudding'], say: '此味，在下服了！' },
  fox: { scene: 'tea', name: '狐仙', icon: '🦊', about: '五條蓬蓬的尾巴，側邊掛著狐狸面具', likes: ['fruitTea', 'pancake'], say: '嘻嘻，下次給你一個好運。' },
  roseKnight: { scene: 'magic', name: '玫瑰騎士', icon: '🛡️', about: '背著長槍和盾牌，盔甲上別著一朵玫瑰', likes: ['berryShake', 'cake'], say: '我以騎士之名，保證這很好吃！' },
  dragonling: { scene: 'magic', name: '小飛龍', icon: '🐉', about: '有翅膀和長尾巴，喝熱的會噴一點火', likes: ['mocha', 'waffle'], say: '呼——這個溫度剛剛好！' },
  snowman: { scene: 'winter', name: '雪人', icon: '⛄', about: '圓滾滾的兩顆雪球，頭上倒扣一個水桶', likes: ['iceCream', 'berryShake'], say: '我坐離火爐遠一點，嘿嘿。' },
  reindeer: { scene: 'winter', name: '迷路的麋鹿', icon: '🦌', about: '鹿角上掛滿燈泡，脖子一串大鈴鐺', likes: ['macchiato', 'cookie'], say: '謝謝你，我想起回家的路了！' },
  sunflower: { scene: 'garden', name: '向日葵小姐', icon: '🌻', about: '臉旁邊一圈大花瓣，總是朝著太陽坐', likes: ['lemonade', 'cupcake'], say: '像曬到太陽一樣暖呼呼的。' },
  snail: { scene: 'garden', name: '蝸牛爺爺', icon: '🐌', about: '背著好大的螺旋殼，慢慢走、慢慢吃', likes: ['pudding', 'latte'], say: '不急不急，好東西要慢慢吃。' },
  balloonist: { scene: 'sky', name: '熱氣球旅人', icon: '🎈', about: '坐在藤籃裡，頭上飄著一顆熱氣球', likes: ['cappuccino', 'croissant'], say: '從天上就聞到這個味道了！' },
  thunder: { scene: 'sky', name: '小雷神', icon: '⚡', about: '背著一圈小鼓，踩著雲朵來', likes: ['lemonade', 'donut'], say: '轟隆隆！我要再來一份！' },
} satisfies Record<string, Local>;

export type LocalId = keyof typeof LOCALS;
/** 頭髮不包在頭套裡、可以留長髮的 */
export const LONG_HAIR: readonly LocalId[] = ['jazz', 'postman', 'cottonCandy', 'moonRabbit', 'fox', 'thunder'];
/** 戴頭套的配短髮，才不會從旁邊冒出來 */
export const SHORT_HAIRS = ['shibu', 'darkness'] as const;
export const LOCAL_IDS = Object.keys(LOCALS) as LocalId[];
export const localsOf = (scene: DecorId): LocalId[] => LOCAL_IDS.filter((id) => LOCALS[id].scene === scene);

/** 從第幾天開始會來 */
export const LOCAL_DAY = 3;
/** 每位客人是場景專屬客人的機會；每位一天只來一次 */
export const LOCAL_CHANCE = 0.09;
/** 比較有耐心、小費多兩成，開心離開時再留一點謝禮 */
export const LOCAL_PATIENCE = 1.2;
export const LOCAL_TIP = 1.2;
export const LOCAL_GIFT = 50;
/** 第一次開心離開的見面禮 */
export const LOCAL_FIRST = 200;

export const localLike = (id: LocalId, menu: readonly ItemId[]): ItemId | undefined => LOCALS[id].likes.find((item) => menu.includes(item));
