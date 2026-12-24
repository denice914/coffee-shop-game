// 遊戲教學：第一次開店前看一次，之後隨時可以從右上角的 ❓ 再看。
const SEEN_KEY = 'coffee-help-seen';

interface Page {
  icon: string;
  title: string;
  text: string;
}

const PAGES: Page[] = [
  {
    icon: '☕',
    title: '歡迎來到咖啡店！',
    text: '一天分成「營業」和「打烊後」。\n營業約 4 分鐘，讓客人吃到想吃的、開心離開，就能賺金幣。\n金幣可以買家具、擴建店面、換造型。',
  },
  {
    icon: '🙋',
    title: '幫客人點單',
    text: '客人坐下後會舉手，點他就能幫他點單。\n客人頭上冒 💧 代表等有點久，冒 💢 就快生氣離開了，要快一點！',
  },
  {
    icon: '🫘',
    title: '在廚房備料',
    text: '餐點要用原料做：咖啡豆要烘、要磨，麵團要烤……\n點後面廚房的機器開始做，做好了再點一次收起來。\n機器冒煙就是快燒焦了，要趕快拿出來！',
  },
  {
    icon: '🍰',
    title: '做飲品和甜點',
    text: '按畫面下方的「飲品製作」或「甜點製作」，選要做的餐點。\n有時會跳出拉花、擺盤的小遊戲，做得好客人會多給小費；不玩也沒關係。',
  },
  {
    icon: '🛎️',
    title: '送餐和收桌',
    text: '點做好的餐點拿到手上，再點要這份餐點的客人送過去。\n客人吃完離開後，點有髒盤子的桌子收乾淨，下一位才能坐。\n拿錯了就點垃圾桶丟掉。',
  },
  {
    icon: '🌙',
    title: '打烊後',
    text: '打烊後不限時間：可以慢慢備料、買家具、布置店面、換造型、種菜。\n懶得一樣一樣弄，就按上面的「🧹 打理」，進貨、補貨架、收菜園一次做完。\n家具可以先「試擺」，裝潢可以「先看看」，喜歡再花錢。\n「人物造型」裡的 20 種髮型、18 張臉、6 種膚色和 5 種身材都免費，隨時可以換。\n點一張椅子可以坐下來，用客人的眼睛看自己的店：拖曳可以轉頭，寵物會跑過來，點牠可以摸摸。\n準備好了，就按「開始第幾天」。',
  },
  {
    icon: '🎁',
    title: '打烊後的小樂趣',
    text: '「手帳」的「變裝日」可以選一個主題，下一天大家都會照著打扮，不用花錢。\n第 5 天以後，坐下來時有時會想打瞌睡：按「💤 打個盹」就會做夢，到貓咪國、海底或巨人的書桌上開一小段店。夢裡食材隨便用，賺到的帶得回來，沒招呼到也不會扣錢；第一次做的夢還會留下一件紀念品。\n「手帳」的「扭蛋」每天可以免費轉一次，收集 40 種迷你模型，再到家具裡把展示櫃擺出來。',
  },
  {
    icon: '🛋️',
    title: '布置店面',
    text: '按住家具拖曳，會對齊地上的格子；紅色的走道要留空。\n不想自己排，就按「✨ 自動擺」，會幫你把家具排到最好的位置，按「完成」才會存。\n每個場景（裝潢）都有自己的布局，換場景時會記住你在每個場景的擺法。',
  },
  {
    icon: '😊',
    title: '小技巧',
    text: '一根手指拖曳可以移動畫面，兩根手指可以放大縮小；按右下角的「🎯 回到中間」就會回到原本的位置。\n調到喜歡的位置後，按最右下角的「🔓 鎖定視角」，畫面就不會被手指拖動，下次打開也一樣；再按一次就解鎖。\n客人快等不下去時，泡泡會閃紅、畫面四周會泛紅；人在畫面外的話，邊緣會出現紅色箭頭指過去。\n右上角的 😊 可以做表情動作，旁邊的客人和店員會回應你。\n第 5 天起，每隔 4 天店外會有樂手現場演奏，什麼都不用按；樂手第一次來會送那首曲子的唱片，之後在手帳的「音樂」裡就能播放。\n「店面改造」的「餐具組」可以把杯子、盤子、托盤整組換掉。\n點寵物可以摸摸牠、餵零食；📒 手帳裡有熟客的故事、每週任務和評論。',
  },
  {
    icon: '🎂',
    title: '訂製蛋糕、露台和餐點升級',
    text: '第 4 天起會有人來訂蛋糕：打烊後按右上角的「🎂 做蛋糕」，選蛋糕體、奶油、水果和插牌。沒有期限也不會失敗，做到客人想要的就多給錢，隔天客人自己來拿。\n「店面改造」的「🍳 廚房機器」可以幫每台機器換造型，煮東西的方式不變。\n「店面改造」還可以在店外蓋露台，天氣好時客人愛坐外面。露台的客人自己點餐、自己收桌子，餐點做好放在吧台，氣球會幫你送過去。\n同一道餐點賣得夠多就會升級，杯子和擺盤更豪華，也賣得貴一點。',
  },
  {
    icon: '🐫',
    title: '拿手點心、節日和旅行商人',
    text: '熟客和你夠熟（3 顆心）以後，會留下來教你一道拿手點心，隔天就能賣；用的都是店裡本來就有的材料。\n一年 28 天，每一季有一個節日，隔年會換成另外四個，店裡店外的布置都不同。\n每週會有一天，旅行商人牽著羊駝來店外擺攤：打烊後點上面的「🐫 商人」，有平常買不到的家具和配件。沒買到的，以後還會再帶來。',
  },
  {
    icon: '📔',
    title: '故事、日記和寵物',
    text: '熟客之間有自己的故事，有新進展時會在店裡演給你看：點一下看下一句，不想看就按「跳過」。演過的在 📒 手帳的「熟客」可以重看。辦完大日子以後，兩人會一起來店裡，還會有「後來」的消息；紀念品到家具商店的「💞 熟客的紀念品」免費領。\n每天打烊，店長會自動寫一頁日記，重要的日子還會貼照片，在 📒 手帳的「日記」翻開來看。\n寵物養多了可以輪流：到家具商店的「寵物」分頁，讓牠回家休息，再帶另一隻來店裡；同一頁可以買寵物的衣服。',
  },
  {
    icon: '🤝',
    title: '和朋友一起開店',
    text: '首頁按「雙人：我開店」，朋友按「加入朋友的店」，互相掃一次 QR 碼就連上了（兩支手機都要有網路）。\n兩人共用金幣，打烊後兩人都能採買、布置、換造型和照顧寵物。店存在店長的手機上，每位朋友各有一間。\n下一天要兩人都準備好才開始。\n手機切走或關螢幕太久會斷線，重新互掃一次就能接回。',
  },
  {
    icon: '❓',
    title: '隨時可以回來看',
    text: '右上角的 ❓ 可以再看一次這份教學。\n祝你的咖啡店生意興隆！',
  },
];

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export class Help {
  private page = 0;
  private done: (() => void) | null = null;

  constructor() {
    $('help-back').addEventListener('click', () => this.show(this.page - 1));
    $('help-next').addEventListener('click', () => (this.page >= PAGES.length - 1 ? this.close() : this.show(this.page + 1)));
    $('help-skip').addEventListener('click', () => this.close());
  }

  /** 還沒看過教學 */
  get isNew(): boolean {
    try {
      return localStorage.getItem(SEEN_KEY) === null;
    } catch {
      return false;
    }
  }

  get isOpen(): boolean {
    return !$('help').hidden;
  }

  /** 打開教學；看完或跳過時呼叫 done */
  open(done: () => void = () => {}): void {
    this.done = done;
    $('help').hidden = false;
    this.show(0);
  }

  private show(page: number): void {
    this.page = Math.max(0, Math.min(PAGES.length - 1, page));
    const { icon, title, text } = PAGES[this.page]!;
    $('help-icon').textContent = icon;
    $('help-title').textContent = title;
    $('help-text').textContent = text;
    $('help-step').textContent = `${this.page + 1} / ${PAGES.length}`;
    $('help-back').hidden = this.page === 0;
    const last = this.page === PAGES.length - 1;
    $('help-next').textContent = last ? '開始！' : '下一頁';
    $('help-skip').hidden = last;
  }

  private close(): void {
    $('help').hidden = true;
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      // 不能存也沒關係，下次再看一次
    }
    const done = this.done;
    this.done = null;
    done?.();
  }
}
