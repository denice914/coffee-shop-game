// 2D 資訊層：訂單泡泡、耐心條、待辦順序、金額。畫在 3D 畫面上面，文字永遠清楚。
import { KINDS } from '../furniture.ts';
import { GOODS } from '../goods.ts';
import { PARTY_BOX, COUNTER_HEIGHT, COUNTER_Y, MACHINE_DEPTH, boxOf, chair, type Layout, type Point } from '../layout.ts';
import { MACHINE_HEIGHT, MACHINE_SCALE } from './machines.ts';
import { MACHINES, have, machineAt, machinesOn, recipeOf, recipesOn, stuffInfo, type MachineId } from '../kitchen.ts';
import { MENU, type StationId } from '../menu.ts';
import { layoutOf } from '../shop.ts';
import { REGULARS, SPECIALS } from '../guests.ts';
import { LOCALS } from '../locals.ts';
import { HELPER, cookSeconds, isBurnt, isSmoking, needsFix, type Action, type Customer, type GameEvent, type GameState, type Player } from '../sim.ts';
import { finest } from '../sharp.ts';
import { WISHES } from '../wishes.ts';
import { INCIDENTS } from '../incidents.ts';
import { NOOKS, nooksOf } from '../nooks.ts';
import { drawRich, iconsLoaded, richWidth } from '../icons.ts';

interface Floater extends Point {
  text: string;
  color: string;
  height: number;
  size: number;
  /** line：一句話或金額；icon：頭上的小圖示，沒位置就不冒；cue：演故事時的圖示，一律照畫 */
  kind: 'line' | 'icon' | 'cue';
  /** 玩家自己按出來的，馬上要看到 */
  must: boolean;
  /** 還在等位置時是 null */
  age: number | null;
  /** 等了幾秒 */
  wait: number;
  /** 顯示幾秒；後面還有人在排就縮短 */
  life: number;
  /** 為了不蓋到別的東西，往旁邊或往上移多少（螢幕像素） */
  dx: number;
  dy: number;
}

/** 螢幕上的一塊：[左, 上, 右, 下] */
type Area = [number, number, number, number];
const overlaps = (a: Area, b: Area) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
/** 兩塊疊到多少平方像素 */
const shared = (a: Area, b: Area) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

type Project = (point: Point, height: number) => Point;

interface Sprite {
  image: HTMLCanvasElement;
  w: number;
  h: number;
}

const FLOATER_SECONDS = 1.6;
/** 飄字每秒往上多少公尺 */
const RISE = 0.28;
/** 人在畫面外這麼多像素以內，他的名牌和話還是整句留在畫面裡 */
const EDGE = 40;
/** 後面還有同一位要說的話時，前一句至少顯示多久 */
const SHORT_SECONDS = 1.1;
/** 等這麼久還沒位置就算了 */
const LONGEST_WAIT = 4;
/** 站得比這個近，就當作是同一位在說話 */
const SAME_SPEAKER = 0.7;
/** 可以挪到哪些位置（螢幕像素）：越前面越靠近說話的人 */
const LINE_SPOTS = [0, -22, -44, -66, -88, 22, 44].flatMap((dy) => [0, -40, 40, -80, 80].map((dx) => [dx, dy] as const));
const ICON_SPOTS = [[0, 0], [-24, 0], [24, 0], [0, -26], [-24, -26], [24, -26], [0, -60]] as const;
/** 每挪開一個像素，相當於蓋到泡泡幾平方像素；字會離說話的人近一點 */
const FAR_COST = 4;
const FONT = '"Cafe Sign", system-ui, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

export class Overlay {
  private readonly ctx: CanvasRenderingContext2D;
  /** 雙人模式：另一位玩家的編號和頭上的名字 */
  partner: { id: string; name: string } | null = null;
  private floaters: Floater[] = [];
  /** 這一格畫了泡泡和名牌的地方；飄字盡量避開 */
  private marks: Area[] = [];
  private staging = false;
  private time = 0;
  private width = 0;
  private height = 0;
  /** 上面的操作欄多高 */
  private top = 0;
  private readonly canvas: HTMLCanvasElement;
  private readonly project: Project;
  private ratio = 1;
  private readonly sprites = new Map<string, Sprite>();
  private pictured = false;
  private readonly widths = new Map<string, number>();
  /** 新手教學：指著要點的那台機器 */
  guide: MachineId | null = null;
  /** 布置時：現在的擺法，桌子上面標出座位的特色 */
  plot: Layout | null = null;
  /** 每台機器多高；換造型後會變 */
  heights: Record<MachineId, number> = MACHINE_HEIGHT;

  constructor(canvas: HTMLCanvasElement, project: Project) {
    this.canvas = canvas;
    this.project = project;
    this.ctx = canvas.getContext('2d')!;
  }

  resize(width: number, height: number): void {
    const ratio = finest();
    this.width = width;
    this.height = height;
    this.top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar')) || 0;
    if (ratio !== this.ratio) this.sprites.clear();
    this.ratio = ratio;
    this.fresh = false;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  addEvents(events: GameEvent[]): void {
    const add = (at: Point, text: string, color: string) => this.say(at, text, color);
    for (const e of events) {
      // 同一位客人付錢又給評價：合成一句
      const review = e.kind === 'paid' ? events.find((r) => r.kind === 'review' && r.x === e.x && r.y === e.y) : undefined;
      if (e.kind === 'paid') add(e, `+${e.amount}${e.tip > 0 ? ' 💛' : ''}${review?.kind === 'review' ? ` ⭐${review.stars}` : ''}`, '#e0620d');
      else if (e.kind === 'sold') add(e, `${GOODS[e.id].icon} +${e.amount}`, '#1d8f80');
      else if (e.kind === 'tooDear') add(e, '太貴了…', '#6b5a8a');
      else if (e.kind === 'angry') add(e, '💢', '#e02d3c');
      else if (e.kind === 'play' && e.cheered) add(e, '客人心情變好了 💗', '#d6336c');
      else if (e.kind === 'blocked') this.say(e, e.text, '#4a2a3a', true);
      else if (e.kind === 'prepped' && e.x > 0) add(e, `${stuffInfo(e.stuff).icon} +${e.count}`, '#1d8f5a');
      else if (e.kind === 'burnt') add(e, '焦掉了… 🔥', '#7a2a1a');
      else if (e.kind === 'flair') add(e, `${e.perfect ? '完美！✨' : '不錯 👍'} +${e.amount}`, e.perfect ? '#d6336c' : '#e0620d');
      else if (e.kind === 'cozy') add(e, `${NOOKS[e.nook].icon} 最喜歡${NOOKS[e.nook].name}的位子！`, '#d6336c');
      else if (e.kind === 'relay') add(e, '🤝 好默契！', '#d6336c');
      else if (e.kind === 'guest') add(e, e.text, '#b0306a');
      else if (e.kind === 'shipped') add(e, `🛵 外送完成 +${e.amount}`, '#1d8f5a');
      else if (e.kind === 'cake') add(e, `🎂 訂製蛋糕 +${e.amount}`, '#d6336c');
      else if (e.kind === 'party') add(e, `🎉 派對餐點湊齊 +${e.amount}`, '#d6336c');
      else if (e.kind === 'review' && !events.some((p) => p.kind === 'paid' && p.x === e.x && p.y === e.y)) add(e, '⭐'.repeat(e.stars), '#c98a00');
      else if (e.kind === 'request') add(e, `🎵 點歌〈${e.song}〉+${e.amount}`, '#6a3ab0');
      else if (e.kind === 'oops') add(e, '手滑了，重做 😵', '#7a4a2a');
      else if (e.kind === 'wish' && e.done) add(e, `${WISHES[e.wish].icon} 願望成真！😊`, '#1d8f80');
      else if (e.kind === 'incident' && e.phase !== 'start') add(e, e.amount > 0 ? `${e.text} +${e.amount}` : e.text, '#1d8f5a');
    }
  }

  /** must：玩家自己按出來的提示，不排隊 */
  say(at: Point, text: string, color = '#8a3d62', must = false): void {
    if (this.staging) return;
    this.float('line', at, text, color, 1.95, 17, must);
  }

  private float(kind: Floater['kind'], at: Point, text: string, color: string, height: number, size: number, must: boolean): void {
    // 同一位說一樣的話，正在顯示或排隊中的就不再加
    if (kind === 'line' && this.floaters.some((f) => f.text === text && f.kind === 'line' && (f.age ?? 0) < 0.6 && Math.hypot(f.x - at.x, f.y - at.y) < 0.05)) return;
    this.floaters.push({ x: at.x, y: at.y, text, color, height, size, kind, must, age: kind === 'cue' ? 0 : null, wait: 0, life: FLOATER_SECONDS, dx: 0, dy: 0 });
  }

  /** 試衣間打開時，清掉店裡的泡泡和文字。 */
  clear(): void {
    this.fresh = false;
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  /** 演故事時：客人的泡泡和工作提示都不畫，只留頭上冒出來的小圖示 */
  drawScene(dt: number): void {
    this.fresh = false;
    this.time += dt;
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.drawFloaters(dt);
  }

  /** 開演和演完時：把還飄著的字和圖示收掉；演的時候店裡其他人不冒圖示 */
  stage(on: boolean): void {
    this.floaters = [];
    this.staging = on;
  }

  /** 演員頭上的圖示 */
  cue(at: Point, height: number, icon: string): void {
    this.float('cue', at, icon, '#d6336c', height, 30, true);
  }

  /** 頭上冒出一個小圖示 */
  emote(at: Point, height: number, icon: string, must = false): void {
    if (this.staging) return;
    this.float('icon', at, icon, '#d6336c', height, 22, must);
  }

  /** 整張重畫很花時間（手機還要整張傳給顯示卡）：鏡頭沒動、跑得順的時候，影子重畫的那一格（busy）就先不畫，兩件事錯開做。
      這一格要不要跳過 */
  private skips(dt: number, busy: boolean): boolean {
    const [a, b] = [this.project({ x: 0, y: 0 }, 0), this.project({ x: 8, y: 5 }, 0)];
    const { view } = this;
    const moved = Math.abs(a.x - view[0]) + Math.abs(a.y - view[1]) + Math.abs(b.x - view[2]) + Math.abs(b.y - view[3]) > 0.05;
    this.view = [a.x, a.y, b.x, b.y];
    return busy && this.fresh && !moved && !this.plot && dt < 1 / 42;
  }
  private view: [number, number, number, number] = [0, 0, 0, 0];
  /** 畫面上留著的是上一格畫好的泡泡（不是剛清掉、剛換大小） */
  private fresh = false;
  private owed = 0;

  draw(state: GameState, passed: number, busy: boolean): void {
    this.owed += passed;
    if (this.skips(passed, busy)) return;
    const dt = this.owed;
    this.owed = 0;
    this.fresh = true;
    this.time += dt;
    this.marks = [];
    let fixing: (() => void) | null = null;
    this.ctx.clearRect(0, 0, this.width, this.height);
    if (this.plot) {
      const { plot } = this;
      nooksOf(plot).forEach((nooks, i) => {
        const table = plot.tables[i]!;
        const p = this.project({ x: table.x, y: table.y }, 1.15);
        this.tag(nooks.length > 0 ? nooks.map((id) => NOOKS[id].icon).join('') : '💺', p, nooks.length > 0 ? 'rgba(214, 51, 108, .92)' : 'rgba(58, 30, 48, .55)', 14);
      });
      return;
    }
    const layout = layoutOf(state.shop);
    for (const id of machinesOn(state.menuDay)) this.machine(state, id, layout);
    // 機器上已經有泡泡時，手指放高一點。
    if (this.guide) this.pointAt(machineAt(layout, this.guide), this.heights[this.guide] * MACHINE_SCALE + (state.machines[this.guide] ? 1.25 : 0.75));
    if (state.phase === 'open') {
      for (const id of Object.keys(layout.stations) as StationId[]) this.station(state, id, layout);
      state.dirty.forEach((dirty, seat) => {
        if (!dirty) return;
        const p = this.project(layout.tables[seat]!, (isLow(layout, seat) ? 0.85 : 1.2) + Math.sin(this.time * 4) * 0.05);
        this.bubble(p, 34, '#4fb6ff');
        this.text('🧹', p.x, p.y - 20, 19);
      });
      const queue = state.customers.filter((c) => c.state === 'queue');
      state.customers.forEach((c) => this.customer(c, layout, c === queue[0], queue.length));
      const { order, party } = state;
      // 標在店外的外送機車上面
      const at = this.project({ x: layout.ship.x - 0.25, y: layout.ship.y }, 1.55);
      // 右後角的電箱要修的時候，標籤就在旁邊：外送單往下讓
      const fix = needsFix(state) ? incidentPoint(this.project, state) : null;
      const crowded = fix !== null && Math.abs(fix.x - at.x) < 90 && Math.abs(fix.y - at.y) < 27;
      if (crowded) at.y = fix.y + 27;
      if (order) this.tag(`🛵${MENU[order.item].icon}${order.done}/${order.count}`, at, order.eta === 0 ? 'rgba(224, 98, 13, .95)' : 'rgba(120, 104, 128, .85)');
      if (party) {
        const text = party.finished ? '🎉 ✓' : `🎉${party.lines.map((l) => `${MENU[l.item].icon}${l.done}/${l.count}`).join(' ')}`;
        const box = this.project({ x: layout.width + PARTY_BOX.x, y: layout.ship.y + PARTY_BOX.y }, 0.75);
        // 兩張單子同時在：派對的往上排，不要疊在一起
        if (order) box.y = Math.min(box.y, (crowded ? fix.y - 9 : at.y) - 21);
        this.tag(text, box, party.finished ? 'rgba(29, 143, 90, .9)' : 'rgba(214, 51, 108, .9)');
      }
      if (needsFix(state)) {
        const p = incidentPoint(this.project, state);
        const y = p.y - Math.abs(Math.sin(this.time * 5)) * 6;
        fixing = () => this.tag(INCIDENTS[state.incident!.id].marker, { x: p.x, y }, 'rgba(255, 120, 40, .95)', 13);
        fixing();
      }
      for (const p of state.players) {
        // 店員的名牌貼在腳邊，才不會蓋到客人頭上的泡泡。
        if (p.id === HELPER) this.tag('店員', this.project(p, 0.02), 'rgba(34, 140, 110, .8)', 10);
        else this.tasks(p, layout, state);
      }
    } else for (const p of state.players) this.tasks(p, layout, state);
    // 雙人模式：另一位玩家頭上標名字
    const partner = this.partner && state.players.find((p) => p.id === this.partner!.id);
    if (partner) this.tag(this.partner!.name, this.project(partner, 1.98), 'rgba(232, 90, 140, .9)');
    this.drawFloaters(dt);
    // 要去修的標籤要點得到，飄字再擠也不能蓋住它
    if (fixing) fixing();
    if (state.phase === 'open') this.warn(state);
  }

  /** 快等不下去的客人：畫面四周泛紅；拖到畫面外的，在邊緣畫箭頭指過去 */
  private warn(state: GameState): void {
    const urgent = state.customers.filter((c) => (c.state === 'ready' || c.state === 'waiting') && c.patience < URGENT);
    const points = urgent.map((c) => bubblePoint(this.project, layoutOf(state.shop), c));
    if (needsFix(state)) points.push(incidentPoint(this.project, state));
    for (const p of points) this.offscreen(p);
    if (!urgent.some((c) => c.patience < URGENT * 0.8)) return;
    const { ctx, width: w, height: h } = this;
    const alpha = 0.34 + Math.sin(this.time * 7) * 0.14;
    const edge = 36;
    const strip = (x0: number, y0: number, x1: number, y1: number, x: number, y: number, sw: number, sh: number) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, `rgba(255, 40, 70, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 40, 70, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, sw, sh);
    };
    strip(0, 0, edge, 0, 0, 0, edge, h);
    strip(w, 0, w - edge, 0, w - edge, 0, edge, h);
    strip(0, 0, 0, edge, 0, 0, w, edge);
    strip(0, h, 0, h - edge, 0, h - edge, w, edge);
  }

  /** 東西在畫面外時，在最近的邊緣畫一個會閃的紅點和箭頭 */
  private offscreen(p: Point): void {
    // 上方留給資訊列、下方留給製作按鈕
    const left = 24, right = this.width - 24, top = 76, bottom = this.height - 60;
    if (p.x >= 0 && p.x <= this.width && p.y >= 0 && p.y <= this.height) return;
    const x = Math.min(right, Math.max(left, p.x));
    const y = Math.min(bottom, Math.max(top, p.y));
    const angle = Math.atan2(p.y - y, p.x - x);
    const { ctx } = this;
    const r = 13 + Math.abs(Math.sin(this.time * 6)) * 2;
    ctx.fillStyle = '#ff3b4e';
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * (r + 9), y + Math.sin(angle) * (r + 9));
    ctx.lineTo(x + Math.cos(angle + 0.7) * r, y + Math.sin(angle + 0.7) * r);
    ctx.lineTo(x + Math.cos(angle - 0.7) * r, y + Math.sin(angle - 0.7) * r);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    this.text('❗', x, y + 1, 14);
  }

  private station(state: GameState, id: StationId, layout: Layout): void {
    state.stations[id].forEach((slot, i) => {
      if (!slot) return;
      // 貼在餐點上方；吧台正面留給後排客人的泡泡
      const at = { x: layout.stations[id].slots[i]!, y: COUNTER_Y + 0.1 };
      if (slot.left > 0) return this.ring(MENU[slot.item].icon, this.project(at, COUNTER_HEIGHT + 0.42), 1 - slot.left / cookSeconds(state.shop, slot.item), '#ffb81f');
      // 做好了：餐點自己看得到，旁邊跳一個小勾勾就好
      const p = this.project(at, COUNTER_HEIGHT + 0.6);
      this.check({ x: p.x + 5, y: p.y - Math.abs(Math.sin(this.time * 4 + i * 0.7)) * 4 });
    });
  }

  /** 機器上方：做好的東西還剩幾份，和正在做的進度 */
  private machine(state: GameState, id: MachineId, layout: Layout): void {
    const x = machineAt(layout, id);
    const job = state.machines[id];
    const top = this.project({ x, y: MACHINE_DEPTH * 0.5 }, this.heights[id] * MACHINE_SCALE + 0.04);
    if (!job) {
      this.stock(recipesOn(id, state.menuDay).map((i) => {
        const { makes } = recipeOf(id, i)!;
        return { icon: stuffInfo(makes).icon, count: have(state.pantry, makes) };
      }), top);
      return;
    }
    const { makes } = recipeOf(id, job.recipe)!;
    const icon = stuffInfo(makes).icon;
    if (job.left > 0) {
      this.ring(icon, { x: top.x, y: top.y - 12 }, 1 - job.left / job.total, MACHINES[id].heat ? '#ff8a3d' : '#35c9b5');
      return;
    }
    const burnt = isBurnt(id, job);
    const smoke = isSmoking(id, job);
    const bob = burnt ? 0 : Math.abs(Math.sin(this.time * (smoke ? 9 : 4))) * 5;
    const p = { x: top.x, y: top.y + 6 - bob };
    this.bubble(p, smoke || burnt ? 58 : 40, burnt ? '#5a3a30' : smoke ? '#ff3b4e' : '#35c25c');
    if (burnt) this.text('🔥焦了', p.x, p.y - 20, 15, '#5a3a30', true);
    else if (smoke) this.text(`💨${icon}`, p.x, p.y - 20, 19);
    else this.text(icon, p.x, p.y - 20, 20);
  }

  /** 上下跳的手指和「點這裡」 */
  private pointAt(x: number, height: number): void {
    const p = this.project({ x, y: MACHINE_DEPTH * 0.5 }, height);
    const y = p.y - Math.abs(Math.sin(this.time * 5)) * 8;
    this.tag('點這裡', { x: p.x, y: y - 26 }, 'rgba(255, 77, 109, .92)');
    this.text('👇', p.x, y, 24);
  }

  private customer(c: Customer, layout: Layout, first: boolean, queued: number): void {
    const urgent = c.patience < URGENT;
    const color = c.patience > 0.5 ? '#35c25c' : !urgent ? '#ffab1f' : '#ff3b4e';
    // 熟客和特別客人：走路時頭上有名牌；坐下冒泡泡後，改成泡泡左上角的小圓徽章，才不會蓋到別的東西。
    const who = c.guest ? REGULARS[c.guest] : c.special ? SPECIALS[c.special] : c.local ? LOCALS[c.local] : null;
    const fill = c.guest ? 'rgba(214, 51, 108, .9)' : c.local ? 'rgba(20, 128, 116, .92)' : 'rgba(90, 60, 160, .9)';
    const bubbled = (c.state === 'ready' || c.state === 'waiting' || (c.state === 'shopping' && c.looking !== null)) && c.path.length === 0;
    if (who && !bubbled && c.state !== 'leaving' && c.state !== 'queue') this.tag(`${who.icon} ${who.name}`, this.project(c, 1.88), fill, 11);
    if (c.state === 'queue') {
      // 排隊的人在門口疊成一排：只畫最前面那位（等最久）和人數；後面的人快等不下去才另外畫。
      if (!first && c.patience >= 0.3) return;
      const p = this.project(c, 1.78);
      const dx = urgent ? Math.sin(this.time * 40) * 1.5 : 0;
      this.bar(p.x - 18 + dx, p.y, 36, c.patience, color);
      if (first && queued > 1) this.tag(`👥${queued}`, { x: p.x + 36, y: p.y + 2 }, 'rgba(58, 30, 48, .72)', 10);
      return;
    }
    if (c.state === 'shopping' && c.looking && c.path.length === 0) {
      const p = bubblePoint(this.project, layout, c);
      this.bubble(p, 34, '#35c9b5');
      this.text(GOODS[c.looking.id].icon, p.x, p.y - 20, 19);
      if (who) this.badge(who.icon, { x: p.x - 19, y: p.y - 36 }, fill);
      return;
    }
    if (c.state !== 'ready' && c.state !== 'waiting') return;
    // 快等不下去：泡泡左右晃、框一閃一閃
    const at = bubblePoint(this.project, layout, c);
    const p = urgent ? { x: at.x + Math.sin(this.time * 38) * 2.2, y: at.y } : at;
    const icons = c.state === 'ready' ? ['🙋'] : c.order.filter((line) => !line.served).map((line) => MENU[line.item].icon);
    const width = bubbleWidth(icons.length);
    this.bubble(p, width, urgent && Math.sin(this.time * 10) > 0 ? '#c8002a' : color);
    icons.forEach((icon, i) => this.text(icon, p.x + (i - (icons.length - 1) / 2) * 25, p.y - 24, 20));
    this.bar(p.x - width / 2 + 7, p.y - 10, width - 14, c.patience, color);
    if (who) this.badge(who.icon, { x: p.x - width / 2 - 1, y: p.y - 37 }, fill);
    if (c.state === 'waiting' && c.wish?.shown && !c.wish.done) this.thought({ x: p.x + width / 2 + 20, y: p.y - 30 + Math.sin(this.time * 3) * 2 }, WISHES[c.wish.id].icon);
  }

  /** 機器上的存量：圖示右下角掛數字，一排最多兩個，不會擠到隔壁；用完的變淡 */
  private stock(list: { icon: string; count: number }[], { x, y }: Point): void {
    if (list.length === 0) return;
    const [cell, line, pad] = [25, 19, 2];
    const cols = Math.min(2, list.length);
    const w = cols * cell + pad * 2;
    const h = Math.ceil(list.length / 2) * line + pad * 2;
    const s = this.sprite(`s|${list.map(({ icon, count }) => icon + count).join()}`, w, h, (ctx) => {
      ctx.fillStyle = 'rgba(58, 30, 48, .64)';
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, 9);
      ctx.fill();
      ctx.textBaseline = 'middle';
      list.forEach(({ icon, count }, i) => {
        // 最後一排只有一個時放中間
        const alone = i === list.length - 1 && i % 2 === 0;
        const cx = alone ? w / 2 : pad + (i % 2) * cell + cell / 2;
        const cy = pad + Math.floor(i / 2) * line + line / 2;
        ctx.globalAlpha = count > 0 ? 1 : 0.5;
        ctx.font = `15px ${FONT}`;
        drawRich(ctx, icon, cx - 3, cy, 14);
        ctx.globalAlpha = 1;
        ctx.font = `bold 12px ${FONT}`;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(58, 30, 48, .9)';
        ctx.textAlign = 'center';
        ctx.strokeText(String(count), cx + 7, cy + 4);
        ctx.fillStyle = count > 0 ? '#fff' : '#ffb0a0';
        ctx.fillText(String(count), cx + 7, cy + 4);
      });
    });
    this.blit(s, x - w / 2, y - h);
    this.marks.push([x - w / 2, y - h, x + w / 2, y]);
  }

  /** 正在做：圖示外面一圈慢慢填滿 */
  private ring(icon: string, { x, y }: Point, value: number, color: string): void {
    const { ctx } = this;
    const s = this.sprite(`r|${icon}`, 34, 34, (c) => {
      c.save();
      c.shadowColor = 'rgba(60, 20, 50, .35)';
      c.shadowBlur = 4;
      c.fillStyle = '#fffaf3';
      c.beginPath();
      c.arc(17, 17, 13, 0, Math.PI * 2);
      c.fill();
      c.restore();
      c.strokeStyle = '#ecdccb';
      c.lineWidth = 3.5;
      c.stroke();
      c.font = `14px ${FONT}`;
      c.textBaseline = 'middle';
      drawRich(c, icon, 17, 17.5, 14);
    });
    this.blit(s, x - 17, y - 17);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.03, Math.min(1, value)));
    ctx.stroke();
    this.marks.push([x - 15, y - 15, x + 15, y + 15]);
  }

  /** 做好了的小勾勾 */
  private check({ x, y }: Point): void {
    const s = this.sprite('check', 24, 24, (ctx) => {
      ctx.fillStyle = '#ff4d6d';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(12, 12, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(7.8, 12.4);
      ctx.lineTo(10.8, 15.3);
      ctx.lineTo(16.2, 9);
      ctx.stroke();
    });
    this.blit(s, x - 12, y - 12);
    this.marks.push([x - 11, y - 11, x + 11, y + 11]);
  }

  /** 小圓徽章：熟客、特別客人的圖示 */
  private badge(icon: string, { x, y }: Point, fill: string): void {
    const s = this.sprite(`c|${fill}|${icon}`, 22, 22, (ctx) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(11, 11, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = `12px ${FONT}`;
      ctx.textBaseline = 'middle';
      drawRich(ctx, icon, 11, 11.5, 12);
    });
    this.blit(s, x - 11, y - 11);
  }

  /** 雲朵形狀的想法泡泡，左下角兩顆小圓點連到客人 */
  private thought({ x, y }: Point, icon: string): void {
    // 圖案以 (36, 30) 為中心
    const s = this.sprite('thought', 72, 64, (ctx) => {
      ctx.save();
      ctx.shadowColor = 'rgba(60, 20, 50, .3)';
      ctx.shadowBlur = 5;
      ctx.fillStyle = '#fffdf2';
      ctx.beginPath();
      for (const [dx, dy, r] of [[-9, 2, 10], [0, -6, 12], [10, 0, 10], [1, 6, 10]] as const) {
        ctx.moveTo(36 + dx + r, 30 + dy);
        ctx.arc(36 + dx, 30 + dy, r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fffdf2';
      ctx.strokeStyle = '#a77bd9';
      ctx.lineWidth = 2;
      for (const [dx, dy, r] of [[-17, 14, 3.5], [-23, 20, 2.2]] as const) {
        ctx.beginPath();
        ctx.arc(36 + dx, 30 + dy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });
    this.blit(s, x - 36, y - 30);
    this.text(icon, x, y, 17);
  }

  private tasks(p: Player, layout: Layout, state: GameState): void {
    const { ctx } = this;
    // 朋友要做的事用粉紅色，和自己的藍色分開；第一件還畫一條虛線，看得出要去哪裡
    const friend = this.partner?.id === p.id;
    const first = p.tasks[0];
    if (friend && first && first.kind !== 'walk' && !(first.kind === 'fix' && !state.incident)) {
      const from = this.project(p, 1);
      const to = first.kind === 'fix' ? this.project(state.incident!, 0.3) : this.project(...markerPoint(layout, first));
      if (Math.hypot(to.x - from.x, to.y - from.y) > 34) {
        ctx.save();
        ctx.setLineDash([7, 7]);
        ctx.lineDashOffset = -this.time * 26;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - 24, to.x, to.y);
        for (const [color, width] of [['rgba(255, 255, 255, .75)', 5], ['#e85a8c', 2.5]] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.stroke();
        }
        ctx.restore();
      }
      if (first.kind === 'table' || first.kind === 'fix') this.tag(`${this.partner!.name}來`, { x: to.x + 28, y: to.y }, 'rgba(232, 90, 140, .95)', 10);
    }
    p.tasks.forEach((task, i) => {
      if (task.kind === 'fix' && !state.incident) return;
      const at = task.kind === 'fix' ? this.project(state.incident!, 0.3) : this.project(...markerPoint(layout, task));
      const idle = task.kind === 'walk' || task.kind === 'play';
      ctx.fillStyle = friend ? '#e85a8c' : idle ? 'rgba(53, 201, 181, .9)' : '#4d7cff';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(at.x, at.y, idle ? 6 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!idle) this.text(String(i + 1), at.x, at.y + 0.5, 12, '#fff', true);
    });
  }

  private drawFloaters(dt: number): void {
    const { ctx } = this;
    for (const f of this.floaters) if (f.age !== null) f.age += dt;
    this.floaters = this.floaters.filter((f) => f.age === null || f.age < f.life);
    // 先讓玩家自己的提示找位置，再輪到排隊的
    const queued = this.floaters.filter((f) => f.age === null).sort((a, b) => Number(b.must) - Number(a.must));
    // 一次最多冒一句新的：好幾位同時付錢，字全擠在同一格第一次畫會頓一下
    let placed = false;
    for (const f of queued) {
      f.wait += dt;
      if (!placed) placed = this.settle(f);
    }
    for (const f of this.floaters) {
      if (f.age === null) continue;
      const p = this.placeOf(f, f.age);
      // 剛冒出來時彈一下
      const pop = f.age < 0.25 ? 0.5 + Math.sin((f.age / 0.25) * 2.2) * 0.65 : 1;
      ctx.globalAlpha = Math.max(0, Math.min(1, (f.life - f.age) / 0.35));
      this.text(f.text, p.x, p.y, f.size, f.color, true, f.kind === 'line' ? 5 : 0, pop);
    }
    ctx.globalAlpha = 1;
  }

  /** 飄字的中心在螢幕上的哪裡；人在畫面裡時，整句話也留在畫面裡 */
  private placeOf(f: Floater, age: number): Point {
    const { x, y } = this.baseOf(f, age);
    const half = this.floaterWidth(f) / 2 + 4;
    const inside = x > -EDGE && x < this.width + EDGE && half * 2 < this.width;
    // 上面的操作欄會蓋住，字最高只到操作欄下面
    return { x: inside ? Math.max(half, Math.min(this.width - half, x + f.dx)) : x + f.dx, y: f.kind === 'line' && y > 0 ? Math.max(this.top + f.size * 0.62 + 4, y + f.dy) : y + f.dy };
  }

  /** 還沒挪開之前的位置 */
  private baseOf(f: Floater, age: number): Point {
    const p = this.project(f, f.height + age * RISE);
    const half = this.floaterWidth(f) / 2 + 4;
    const inside = p.x > -EDGE && p.x < this.width + EDGE && half * 2 < this.width;
    return { x: inside ? Math.max(half, Math.min(this.width - half, p.x)) : p.x, y: p.y };
  }

  private floaterWidth(f: Floater): number {
    return this.widthOf(f.text, `bold ${f.size}px ${FONT}`, f.size);
  }

  private areaOf(f: Floater, age: number): Area {
    const { x, y } = this.placeOf(f, age);
    const w = this.floaterWidth(f) / 2 + 3;
    const h = f.size * 0.62 + 2;
    return [x - w, y - h, x + w, y + h];
  }

  /** 幫排隊中的字找位置：同一位一次只說一句，字和字不重疊，也盡量不蓋到客人的泡泡。有冒出來就回傳 true */
  private settle(f: Floater): boolean {
    // 晚一點點再找：剛進門的客人，名牌要過一下才畫出來
    if (f.wait < 0.08 && !f.must) return false;
    const drop = (list: Floater[]) => void (this.floaters = this.floaters.filter((o) => !list.includes(o)));
    const shown = this.floaters.filter((o) => o.age !== null);
    if (f.kind === 'line') {
      const same = shown.filter((o) => o.kind === 'line' && Math.hypot(o.x - f.x, o.y - f.y) < SAME_SPEAKER);
      if (same.length > 0 && !f.must) {
        for (const o of same) o.life = Math.min(o.life, Math.max(SHORT_SECONDS, o.age! + 0.35));
        if (f.wait > LONGEST_WAIT) drop([f]);
        return false;
      }
      drop(same);
    }
    const others = this.floaters.filter((o) => o !== f && o.age !== null).map((o) => ({ o, area: this.areaOf(o, o.age!) }));
    const spots = (f.kind === 'line' ? LINE_SPOTS : ICON_SPOTS).map(([dx, dy]) => {
      // 會被畫面邊緣和上面的操作欄擋回來，所以每個位置都照真的畫出來的地方算
      Object.assign(f, { dx, dy });
      const from = this.areaOf(f, 0);
      const path: Area = [from[0], this.areaOf(f, f.life)[1], from[2], from[3]];
      const covered = this.marks.reduce((sum, m) => sum + shared(m, path), 0);
      return { dx, dy, covered, cost: covered + Math.hypot(dx, dy) * FAR_COST, clash: others.filter(({ area }) => overlaps(area, from)).map(({ o }) => o) };
    });
    // 小圖示只是點綴，會蓋到泡泡就不冒了
    const free = spots.filter((s) => s.clash.length === 0 && (s.covered === 0 || f.kind === 'line' || f.must));
    const best = free.sort((a, b) => a.cost - b.cost)[0];
    if (best) Object.assign(f, { dx: best.dx, dy: best.dy, age: 0 });
    else if (f.must) {
      drop(spots[0]!.clash);
      Object.assign(f, { dx: 0, dy: 0, age: 0 });
    } else if (f.kind === 'icon' || f.wait > LONGEST_WAIT) drop([f]);
    return f.age !== null;
  }

  // ---------- 基本圖形 ----------
  // 文字、泡泡先畫在小畫布上記住，之後每格只要貼上去：每格重畫 emoji、描邊和陰影很花時間。

  private sprite(key: string, w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void): Sprite {
    // 圖集下載好之前畫的，之後要重畫
    if (!this.pictured && iconsLoaded()) {
      this.pictured = true;
      this.sprites.clear();
    }
    const known = this.sprites.get(key);
    if (known) return known;
    if (this.sprites.size > 600) this.sprites.clear();
    const image = document.createElement('canvas');
    image.width = Math.ceil(w * this.ratio);
    image.height = Math.ceil(h * this.ratio);
    const ctx = image.getContext('2d')!;
    ctx.scale(this.ratio, this.ratio);
    paint(ctx);
    const sprite = { image, w, h };
    this.sprites.set(key, sprite);
    return sprite;
  }

  /** 貼到螢幕的整數像素上，才不會糊 */
  private blit({ image, w, h }: Sprite, x: number, y: number, scale = 1): void {
    const r = this.ratio;
    if (scale !== 1) this.ctx.drawImage(image, x, y, w * scale, h * scale);
    else this.ctx.drawImage(image, Math.round(x * r) / r, Math.round(y * r) / r, w, h);
  }

  private widthOf(text: string, font: string, size: number): number {
    const key = font + '|' + text;
    let width = this.widths.get(key);
    if (width === undefined) {
      if (this.widths.size > 1000) this.widths.clear();
      this.ctx.font = font;
      width = richWidth(this.ctx, text, size);
      this.widths.set(key, width);
    }
    return width;
  }

  /** 白色對話泡泡，point 是下方尖角的位置。 */
  private bubble({ x, y }: Point, width: number, stroke: string): void {
    // 圖案的尖角在 (width / 2 + 8, 48)
    const w = width + 16;
    const s = this.sprite(`b|${width}|${stroke}`, w, 60, (ctx) => {
      const cx = w / 2;
      ctx.save();
      ctx.shadowColor = 'rgba(60, 20, 50, .35)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.roundRect(cx - width / 2, 48 - 38, width, 35, 12);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(cx - 6, 48 - 4);
      ctx.lineTo(cx, 48 + 4);
      ctx.lineTo(cx + 6, 48 - 4);
      ctx.fill();
    });
    this.blit(s, x - w / 2, y - 48);
    this.marks.push([x - width / 2, y - 40, x + width / 2, y + 2]);
  }

  private tag(text: string, { x, y }: Point, fill = 'rgba(58, 30, 48, .78)', size = 12): void {
    const font = `bold ${size}px ${FONT}`;
    const w = Math.ceil(this.widthOf(text, font, size) + size + 4);
    const h = size + 8;
    // 門口在畫面最左邊：剛進門的人，名牌整個留在畫面裡
    if (x > -EDGE && x < this.width + EDGE) x = Math.max(w / 2 + 3, Math.min(this.width - w / 2 - 3, x));
    const s = this.sprite(`g|${size}|${fill}|${text}`, w, h, (ctx) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, h / 2);
      ctx.fill();
      ctx.font = font;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      drawRich(ctx, text, w / 2, h / 2 + 0.5, size);
    });
    this.blit(s, x - w / 2, y - h / 2);
    this.marks.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2]);
  }

  private bar(x: number, y: number, width: number, value: number, color: string): void {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(58, 30, 48, .55)';
    ctx.beginPath();
    ctx.roundRect(x - 1, y - 1, width + 2, 7, 3.5);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(5, width * value), 5, 2.5);
    ctx.fill();
  }

  /** outline：白色描邊的粗細 */
  /** scale：剛冒出來彈一下時放大縮小，用同一張圖縮放就好 */
  private text(text: string, x: number, y: number, size: number, color = '#000', bold = false, outline = 0, scale = 1): void {
    const px = Math.round(size);
    const font = `${bold ? 'bold ' : ''}${px}px ${FONT}`;
    const pad = outline / 2 + 2;
    const w = Math.ceil(this.widthOf(text, font, px) + pad * 2);
    const h = Math.ceil(px * 1.5 + pad * 2);
    const s = this.sprite(`t|${font}|${color}|${outline}|${text}`, w, h, (ctx) => {
      ctx.font = font;
      ctx.textBaseline = 'middle';
      if (outline) {
        ctx.lineWidth = outline;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#fff';
      }
      ctx.fillStyle = color;
      drawRich(ctx, text, w / 2, h / 2, px, outline > 0);
    });
    this.blit(s, x - (w / 2) * scale, y - (h / 2) * scale, scale);
  }
}

/** 客人剩下的耐心低於這個比例，就開始提醒 */
const URGENT = 0.25;

const bubbleWidth = (icons: number) => icons * 25 + 13;

/** 這麼靠近吧台的座位，頭上的泡泡會蓋到吧台的餐點 */
const NEAR_COUNTER = COUNTER_Y + 4.1;
const lowSeats = new WeakMap<Layout, boolean[]>();

/** 每一組座位的泡泡要不要改放在桌子上方：靠近吧台的，和沙發背對背、泡泡會疊在一起的 */
function isLow(layout: Layout, seat: number): boolean {
  let low = lowSeats.get(layout);
  if (!low) {
    const chairs = layout.tables.map(chair);
    low = chairs.map((a, i) => a.y < NEAR_COUNTER || chairs.some((b, j) => i !== j && Math.abs(a.x - b.x) < 1.5 && Math.abs(a.y - b.y) < 1.2));
    lowSeats.set(layout, low);
  }
  return low[seat] ?? false;
}

/** 泡泡尖端的位置：平常在客人頭上，不夠空的座位放在桌子上方 */
function bubblePoint(project: Project, layout: Layout, c: Customer, at: Point = c): Point {
  const table = c.seat === null || c.state === 'shopping' ? undefined : layout.tables[c.seat];
  return table && isLow(layout, c.seat!) ? project(table, 0.82) : project(at, 1.72);
}

/** 點到哪位客人頭上的泡泡；泡泡大小是螢幕像素，所以在這裡判定。 */
export function bubbleAt(project: Project, state: GameState, at: Point): { seat: number; center: Point } | null {
  for (const c of state.customers) {
    if (c.seat === null || (c.state !== 'ready' && c.state !== 'waiting')) continue;
    const p = bubblePoint(project, layoutOf(state.shop), c);
    const icons = c.state === 'ready' ? 1 : c.order.filter((line) => !line.served).length;
    if (Math.abs(at.x - p.x) <= bubbleWidth(icons) / 2 + 4 && at.y >= p.y - 42 && at.y <= p.y + 4) {
      return { seat: c.seat, center: { x: p.x, y: p.y - 22 } };
    }
  }
  return null;
}

/** 突發事件的標籤在哪裡：電箱在牆上高一點，水攤貼地，會走動的在頭上 */
function incidentPoint(project: Project, state: GameState): Point {
  const inc = state.incident!;
  // 水攤的標籤貼近地面，才不會跟客人頭上的泡泡疊在一起。
  return project(inc, INCIDENTS[inc.id].height);
}

/** 點到突發事件的標籤 */
export function incidentAt(project: Project, state: GameState, at: Point): boolean {
  if (!needsFix(state)) return false;
  const p = incidentPoint(project, state);
  return Math.abs(at.x - p.x) <= 48 && Math.abs(at.y - p.y) <= 22;
}

function markerPoint(layout: Layout, task: Action): [Point, number] {
  const { tables, stations, trash, ship, items } = layout;
  switch (task.kind) {
    case 'table':
      return [{ x: tables[task.seat]!.x + 0.4, y: tables[task.seat]!.y + 0.6 }, 0.75];
    case 'make':
      return [{ x: stations[MENU[task.item].station].center - 0.7, y: COUNTER_Y + 0.5 }, 0.75];
    case 'pickup':
      return [{ x: stations[task.station].slots[task.slot]! - 0.35, y: COUNTER_Y + 0.4 }, 1.1];
    case 'trash':
      return [trash, 1];
    case 'ship':
      return [ship, 1];
    case 'walk':
      return [task, 0.05];
    case 'play': {
      const item = items[task.item]!;
      const [x0, y0, x1, y1] = boxOf(item);
      return [{ x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, KINDS[item.kind].height + 0.15];
    }
    case 'start':
    case 'collect':
      return [{ x: machineAt(layout, task.machine) - 0.4, y: MACHINE_DEPTH }, 0.9];
    case 'fix':
      return [{ x: 0, y: 0 }, 0];
  }
}
