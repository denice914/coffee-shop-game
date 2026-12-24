// 熟客之間的故事。兩位熟客在店裡認識、變熟，最後在店裡辦一件大事（求婚、發表會……）。
// 兩人都夠熟、又在同一天開心來過店裡，故事就往下走一章；最後一章是店裡的大日子。
import type { GuestId } from './guests.ts';
import type { Look } from './outfits.ts';

export interface Story {
  icon: string;
  title: string;
  pair: [GuestId, GuestId];
  /** 前三章是平常的進展，第四章是大日子當天發生的事 */
  chapters: [string, string, string, string];
  /** 大日子：名字、當天的提示、報酬 */
  finale: { name: string; icon: string; notice: string; reward: number };
  /** 大日子之後的生活：以後兩人都一起來，每次開心就往下一段 */
  after: [After, After, After];
}

export interface After {
  title: string;
  text: string;
}

export const STORIES = {
  love: {
    icon: '💍',
    title: '晨跑和美式',
    pair: ['office', 'runner'],
    chapters: [
      '阿凱跑完步衝進店裡，撞翻了林小姐的美式。他連忙道歉，又請她喝了一杯。',
      '兩人發現每天都在同一個時間出現，開始約好一起喝早上的第一杯。',
      '林小姐去看了阿凱的馬拉松，在終點線拿著店裡的外帶杯幫他加油。',
      '阿凱在店裡單膝跪下求婚，林小姐又哭又笑地說「我願意」！',
    ],
    finale: { name: '求婚', icon: '💍', notice: '阿凱偷偷問能不能在店裡求婚', reward: 1200 },
    after: [
      { title: '喜帖', text: '兩人送來一張手寫的喜帖，封面畫的是當初撞翻的那杯美式。' },
      { title: '新婚早晨', text: '結婚後的第一個早上，兩人還是在老時間走進店裡，點了一樣的兩杯。' },
      { title: '三個人的第一杯', text: '嬰兒車裡多了一位小客人。阿凱說，寶寶第一次出門，當然要來這裡。' },
    ],
  },
  book: {
    icon: '📚',
    title: '一起做一本書',
    pair: ['artist', 'writer'],
    chapters: [
      '小光坐在雪莉隔壁畫素描，雪莉偷看了一眼，說他的線條好溫柔。',
      '雪莉請小光幫新小說畫封面，兩人在店裡討論到打烊。',
      '書稿完成了！封面畫的正是這家店的窗邊座位。',
      '新書發表會在店裡舉行，讀者排隊請兩位作者簽名。',
    ],
    finale: { name: '新書發表會', icon: '📚', notice: '雪莉想借店裡辦新書發表會', reward: 1200 },
    after: [
      { title: '再版了', text: '新書賣到再版！小光抱來一疊書，說店裡一定要留一套。' },
      { title: '第二本', text: '雪莉想寫第二本，主角是一位很會做蛋糕的店長。小光忍不住一直看著你。' },
      { title: '兩個人的工作室', text: '兩人在附近租了一間小工作室，把當年那張封面原稿送給了店裡。' },
    ],
  },
  stars: {
    icon: '🐈',
    title: '星星和小貓',
    pair: ['catLover', 'astronomer'],
    chapters: [
      '小鈴在店門口撿到一隻小貓，星博士幫忙找來一個紙箱。',
      '兩人輪流照顧小貓，星博士用一顆星星的名字幫牠取名叫「天狼」。',
      '小鈴跟著星博士學認星座，說想帶天狼一起去看流星雨。',
      '店裡辦了一場觀星會，大家一起看到流星，天狼也在小鈴懷裡。',
    ],
    finale: { name: '觀星會', icon: '🌠', notice: '星博士想在店裡辦一場觀星會', reward: 1200 },
    after: [
      { title: '天狼長大了', text: '當年紙箱裡的小貓，已經長成一隻威風的大貓，跟著小鈴大搖大擺走進店裡。' },
      { title: '一顆叫天狼的星', text: '星博士發現的小行星正式命名了，名字就叫「天狼」。貓咪打了一個大呵欠。' },
      { title: '三隻小貓', text: '天狼當媽媽了！三隻小貓在籃子裡擠成一團，名字全是星星。' },
    ],
  },
  idol: {
    icon: '🎤',
    title: '部落客和偶像',
    pair: ['blogger', 'idol'],
    chapters: [
      '布丁認出了練完舞來吃甜點的小葵，答應幫她保密。',
      '布丁寫了一篇小葵最愛的甜點介紹，兩人變成甜點好夥伴。',
      '出道前最緊張的那晚，布丁陪小葵在店裡吃完了一整份鬆餅。',
      '小葵的粉絲見面會辦在店裡，布丁在台下拍下每一張照片。',
    ],
    finale: { name: '粉絲見面會', icon: '🎤', notice: '小葵想在店裡辦粉絲見面會', reward: 1500 },
    after: [
      { title: '第一張專輯', text: '小葵的第一張專輯上市了，封底寫著：「謝謝那家有鬆餅的店。」' },
      { title: '專屬攝影師', text: '布丁辭掉工作，成了小葵的專屬攝影師，第一張照片就在店裡拍。' },
      { title: '回到這裡', text: '巡迴演唱會結束的那一晚，小葵沒有回家，而是來店裡唱了最後一首歌。' },
    ],
  },
} satisfies Record<string, Story>;

export type StoryId = keyof typeof STORIES;
export const STORY_IDS = Object.keys(STORIES) as StoryId[];
export const CHAPTERS = 4;
/** 加上大日子之後的三段生活 */
export const ALL_CHAPTERS = 7;

/** 第幾段演完會看到的文字（從 0 算起） */
export const chapterText = (id: StoryId, chapter: number): string => (chapter < CHAPTERS ? STORIES[id].chapters[chapter] : STORIES[id].after[chapter - CHAPTERS]!.text) ?? '';

/** 往下一章，兩個人都要有幾顆心（第 4 章是大日子） */
export const CHAPTER_HEARTS = [1, 2, 3, 4];

/** 故事已經在等兩人同一天來的話，一位來了，另一位接著來的機會 */
export const PARTNER_CHANCE = 0.5;

/** 下一章需要的心數；故事已經結束就是 null */
export const heartsFor = (done: number): number | null => CHAPTER_HEARTS[done] ?? (done < ALL_CHAPTERS ? CHAPTER_HEARTS[CHAPTERS - 1]! : null);

/** 這位熟客在哪個故事裡、搭檔是誰 */
export function partnerOf(guest: GuestId): { story: StoryId; partner: GuestId } | null {
  for (const story of STORY_IDS) {
    const [a, b] = STORIES[story].pair;
    if (a === guest) return { story, partner: b };
    if (b === guest) return { story, partner: a };
  }
  return null;
}

/** 大日子當天：兩人要開心吃完，故事才算完成 */
export interface Finale {
  story: StoryId;
  reward: number;
}

/** 故事走到後來，兩人身上的改變：戴上戒指花環、推著嬰兒車、換上舞台裝…… */
export function lookAfter(guest: GuestId, done: number): Partial<Look> {
  if (done < CHAPTERS) return {};
  switch (guest) {
    case 'office':
      return { ring: true, ...(done > CHAPTERS && { hat: 'flowers' as const }), ...(done >= ALL_CHAPTERS && { prop: 'stroller' as const }) };
    case 'runner':
      // 新婚的那陣子戴著小禮帽，當爸爸以後換回平常的樣子
      return { ring: true, ...(done > CHAPTERS && done < ALL_CHAPTERS && { hat: 'topHat' as const }) };
    case 'artist':
      return { hat: 'beret' };
    case 'writer':
      return { glasses: 'roundGlasses' };
    case 'astronomer':
      return { hat: 'catEars' };
    case 'catLover':
      return { glasses: 'starGlasses' };
    case 'idol':
      return { hat: 'crown' };
    case 'blogger':
      return { hat: 'headphones' };
  }
}
