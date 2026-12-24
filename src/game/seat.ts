// 打烊後坐下來看店時，心裡冒出來的話：看坐在哪、旁邊有什麼、今天發生了什麼。
import type { Weather } from './calendar.ts';
import { KINDS } from './furniture.ts';
import { chair, type Item, type Layout } from './layout.ts';
import { MENU, type ItemId } from './menu.ts';

export interface SeatFacts {
  layout: Layout;
  table: Item;
  weather: Weather;
  /** 店裡寵物的名字 */
  pets: string[];
  /** 桌上這一份 */
  treat: ItemId;
  /** 最近的一則好評 */
  review: string | null;
}

const SKY: Record<Weather, string> = {
  sunny: '外面靜靜的，抬頭就看得到星星。',
  hot: '白天熱了一整天，晚上的風總算涼了。',
  cloudy: '雲慢慢飄過去，路燈把街道照得暖暖的。',
  rain: '雨還在下，坐在店裡聽雨聲特別安心。',
  snow: '外面飄著雪，手裡的杯子熱熱的。',
};

/** 離椅子最近的家具，最多三件 */
function nearby({ layout, table }: SeatFacts): Item[] {
  const at = chair(table);
  const far = (i: Item) => Math.hypot(i.x - at.x, i.y - at.y);
  return layout.items.filter((i) => !i.away && i !== table && !KINDS[i.kind].seat && !KINDS[i.kind].flat && far(i) < 4).sort((a, b) => far(a) - far(b)).slice(0, 3);
}

export function seatThoughts(facts: SeatFacts): string[] {
  const { pets, treat, review, weather } = facts;
  const [first, second] = nearby(facts);
  const { icon, name } = MENU[treat];
  return [
    '原來客人坐在這裡，看到的是這個樣子。',
    `${icon} 給自己端了一份「${name}」，今天辛苦了。`,
    ...(first ? [`旁邊就是「${KINDS[first.kind].name}」，難怪大家喜歡坐這裡。`] : ['旁邊空空的，擺點東西一定更好看。']),
    ...(pets.length > 0 ? [`${pets[0]}看到你坐下來，跑過來撒嬌了。${pets.length > 1 ? '大家都想靠過來。' : ''}`] : []),
    '白天的客人，就是坐在這裡聊天、吃點心、發呆的吧。',
    SKY[weather],
    ...(review ? [`有客人這樣寫：「${review}」`] : []),
    ...(second ? [`從這裡看過去，「${KINDS[second.kind].name}」剛剛好在視線裡。`] : []),
    '吧台的燈還亮著，明天也要好好開門。',
  ];
}
