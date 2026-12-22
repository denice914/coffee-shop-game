// 2D 資訊層：訂單泡泡、耐心條、待辦順序、金額。畫在 3D 畫面上面，文字永遠清楚。
import { KINDS } from '../furniture.ts';
import { GOODS } from '../goods.ts';
import { COUNTER_Y, MACHINE_DEPTH, boxOf, type Layout, type Point } from '../layout.ts';
import { MACHINE_HEIGHT, MACHINE_SCALE } from './machines.ts';
import { MACHINES, MACHINE_IDS, have, machineAt, machinesOn, recipeOf, recipesOn, stuffInfo, type MachineId } from '../kitchen.ts';
import { MENU, type StationId } from '../menu.ts';
import { layoutOf } from '../shop.ts';
import { REGULARS, SPECIALS } from '../guests.ts';
import { HELPER, cookSeconds, isBurnt, isSmoking, needsFix, type Action, type Customer, type GameEvent, type GameState, type Player } from '../sim.ts';
import { WISHES } from '../wishes.ts';
import { INCIDENTS } from '../incidents.ts';

interface Floater extends Point {
  text: string;
  color: string;
  age: number;
  height: number;
  size: number;
}

type Project = (point: Point, height: number) => Point;

interface Sprite {
  image: HTMLCanvasElement;
  w: number;
  h: number;
}

const FLOATER_SECONDS = 1.6;
const FONT = 'system-ui, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

export class Overlay {
  private readonly ctx: CanvasRenderingContext2D;
  /** 雙人模式：另一位玩家的編號和頭上的名字 */
  partner: { id: string; name: string } | null = null;
  private floaters: Floater[] = [];
  private staging = false;
  private time = 0;
  private width = 0;
  private height = 0;
  private readonly canvas: HTMLCanvasElement;
  private readonly project: Project;
  private ratio = 1;
  private readonly sprites = new Map<string, Sprite>();
  private readonly widths = new Map<string, number>();
  /** 新手教學：指著要點的那台機器 */
  guide: MachineId | null = null;

  constructor(canvas: HTMLCanvasElement, project: Project) {
    this.canvas = canvas;
    this.project = project;
    this.ctx = canvas.getContext('2d')!;
  }

  resize(width: number, height: number): void {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.width = width;
    this.height = height;
    if (ratio !== this.ratio) this.sprites.clear();
    this.ratio = ratio;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  addEvents(events: GameEvent[]): void {
    const add = (at: Point, text: string, color: string) => this.say(at, text, color);
    for (const e of events) {
      if (e.kind === 'paid') add(e, `+${e.amount}${e.tip > 0 ? ' 💛' : ''}`, '#e0620d');
      else if (e.kind === 'sold') add(e, `${GOODS[e.id].icon} +${e.amount}`, '#1d8f80');
      else if (e.kind === 'tooDear') add(e, '太貴了…', '#6b5a8a');
      else if (e.kind === 'angry') add(e, '💢', '#e02d3c');
      else if (e.kind === 'play' && e.cheered) add(e, '客人心情變好了 💗', '#d6336c');
      else if (e.kind === 'blocked') add(e, e.text, '#4a2a3a');
      else if (e.kind === 'prepped' && e.x > 0) add(e, `${stuffInfo(e.stuff).icon} +${e.count}`, '#1d8f5a');
      else if (e.kind === 'burnt') add(e, '焦掉了… 🔥', '#7a2a1a');
      else if (e.kind === 'flair') add(e, `${e.perfect ? '完美！✨' : '不錯 👍'} +${e.amount}`, e.perfect ? '#d6336c' : '#e0620d');
      else if (e.kind === 'guest') add(e, e.text, '#b0306a');
      else if (e.kind === 'shipped') add(e, `🛵 外送完成 +${e.amount}`, '#1d8f5a');
      else if (e.kind === 'party') add(e, `🎉 派對餐點湊齊 +${e.amount}`, '#d6336c');
      else if (e.kind === 'review') add(e, '⭐'.repeat(e.stars), '#c98a00');
      else if (e.kind === 'request') add(e, `🎵 點歌〈${e.song}〉+${e.amount}`, '#6a3ab0');
      else if (e.kind === 'oops') add(e, '手滑了，重做 😵', '#7a4a2a');
      else if (e.kind === 'wish' && e.done) add(e, `${WISHES[e.wish].icon} 願望成真！😊`, '#1d8f80');
      else if (e.kind === 'incident' && e.phase !== 'start') add(e, e.amount > 0 ? `${e.text} +${e.amount}` : e.text, '#1d8f5a');
    }
  }

  say(at: Point, text: string, color = '#8a3d62'): void {
    if (this.staging) return;
    this.floaters.push({ x: at.x, y: at.y, text, color, age: 0, height: 2.1, size: 17 });
  }

  /** 試衣間打開時，清掉店裡的泡泡和文字。 */
  clear(): void {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  /** 演故事時：客人的泡泡和工作提示都不畫，只留頭上冒出來的小圖示 */
  drawScene(dt: number): void {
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
    this.floaters.push({ x: at.x, y: at.y, text: icon, color: '#d6336c', age: 0, height, size: 30 });
  }

  /** 頭上冒出一個小圖示 */
  emote(at: Point, height: number, icon: string): void {
    if (this.staging) return;
    this.floaters.push({ x: at.x, y: at.y, text: icon, color: '#d6336c', age: 0, height, size: 22 });
  }

  draw(state: GameState, dt: number): void {
    this.time += dt;
    this.ctx.clearRect(0, 0, this.width, this.height);
    const layout = layoutOf(state.shop);
    for (const id of machinesOn(state.menuDay)) this.machine(state, id, layout);
    // 機器上已經有泡泡時，手指放高一點。
    if (this.guide) this.pointAt(machineAt(layout, this.guide), MACHINE_HEIGHT[this.guide] * MACHINE_SCALE + (state.machines[this.guide] ? 1.25 : 0.75));
    if (state.phase === 'open') {
      for (const id of Object.keys(layout.stations) as StationId[]) this.station(state, id, layout);
      state.dirty.forEach((dirty, seat) => {
        if (!dirty) return;
        const p = this.project(layout.tables[seat]!, 1.2 + Math.sin(this.time * 4) * 0.05);
        this.bubble(p, 34, '#4fb6ff');
        this.text('🧹', p.x, p.y - 20, 19);
      });
      const queue = state.customers.filter((c) => c.state === 'queue');
      state.customers.forEach((c) => this.customer(c, c === queue[0], queue.length));
      const { order, party } = state;
      if (order) {
        const done = order.done >= order.count;
        // 貼在外送箱前面、靠地上，不會跟頭上的名牌和泡泡疊在一起。
        this.tag(done ? '🛵 ✓' : `🛵${MENU[order.item].icon}${order.done}/${order.count}`, this.project({ x: layout.ship.x, y: layout.ship.y + 0.4 }, 0.05), done ? 'rgba(29, 143, 90, .9)' : 'rgba(224, 98, 13, .9)');
      }
      if (party) {
        const text = party.finished ? '🎉 ✓' : `🎉${party.lines.map((l) => `${MENU[l.item].icon}${l.done}/${l.count}`).join(' ')}`;
        this.tag(text, this.project({ x: layout.ship.x, y: layout.ship.y + 0.4 }, order ? 1.05 : 0.05), party.finished ? 'rgba(29, 143, 90, .9)' : 'rgba(214, 51, 108, .9)');
      }
      if (needsFix(state)) {
        const p = incidentPoint(this.project, state);
        const y = p.y - Math.abs(Math.sin(this.time * 5)) * 6;
        this.tag(INCIDENTS[state.incident!.id].marker, { x: p.x, y }, 'rgba(255, 120, 40, .95)', 13);
      }
      for (const p of state.players) {
        // 店員的名牌貼在腳邊，才不會蓋到客人頭上的泡泡。
        if (p.id === HELPER) this.tag('店員', this.project(p, 0.02), 'rgba(34, 140, 110, .8)', 10);
        else this.tasks(p, layout, state);
      }
    } else for (const p of state.players) this.tasks(p, layout, state);
    // 雙人模式：另一位玩家頭上標名字
    const partner = this.partner && state.players.find((p) => p.id === this.partner!.id);
    if (partner) this.tag(this.partner!.name, this.project(partner, 2.15), 'rgba(232, 90, 140, .9)');
    this.drawFloaters(dt);
    if (state.phase === 'open') this.warn(state);
  }

  /** 快等不下去的客人：畫面四周泛紅；拖到畫面外的，在邊緣畫箭頭指過去 */
  private warn(state: GameState): void {
    const urgent = state.customers.filter((c) => (c.state === 'ready' || c.state === 'waiting') && c.patience < URGENT);
    const points = urgent.map((c) => bubblePoint(this.project, c));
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
      const p = this.project({ x: layout.stations[id].slots[i]!, y: COUNTER_Y + 0.5 }, 0.62);
      if (slot.left > 0) this.bar(p.x - 22, p.y - 4, 44, 1 - slot.left / cookSeconds(state.shop, slot.item), '#ffd23f');
      else this.tag('完成', p, '#ff4d6d');
    });
  }

  /** 機器上方：做好的東西還剩幾份，和正在做的進度 */
  private machine(state: GameState, id: MachineId, layout: Layout): void {
    const x = machineAt(layout, id);
    const job = state.machines[id];
    // 相鄰的機器標籤一高一低，才不會疊在一起。
    const top = this.project({ x, y: MACHINE_DEPTH * 0.5 }, MACHINE_HEIGHT[id] * MACHINE_SCALE + 0.12 + (MACHINE_IDS.indexOf(id) % 2) * 0.3);
    const stock = recipesOn(id, state.menuDay).map((i) => {
      const { makes } = recipeOf(id, i)!;
      return `${stuffInfo(makes).icon}${have(state.pantry, makes)}`;
    });
    if (!job) {
      this.tag(stock.join(' '), top, 'rgba(58, 30, 48, .55)', 11);
      return;
    }
    const { makes } = recipeOf(id, job.recipe)!;
    const icon = stuffInfo(makes).icon;
    if (job.left > 0) {
      const p = { x: top.x, y: top.y - 4 };
      this.text(icon, p.x, p.y - 12, 18);
      this.bar(p.x - 22, p.y + 2, 44, 1 - job.left / job.total, MACHINES[id].heat ? '#ff8a3d' : '#5ccfc0');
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

  private customer(c: Customer, first: boolean, queued: number): void {
    const urgent = c.patience < URGENT;
    const color = c.patience > 0.5 ? '#35c25c' : !urgent ? '#ffab1f' : '#ff3b4e';
    // 熟客和特別客人：走路時頭上有名牌；坐下冒泡泡後，改成泡泡左上角的小圓徽章，才不會蓋到別的東西。
    const who = c.guest ? REGULARS[c.guest] : c.special ? SPECIALS[c.special] : null;
    const fill = c.guest ? 'rgba(214, 51, 108, .9)' : 'rgba(90, 60, 160, .9)';
    const bubbled = (c.state === 'ready' || c.state === 'waiting' || (c.state === 'shopping' && c.looking !== null)) && c.path.length === 0;
    if (who && !bubbled && c.state !== 'leaving' && c.state !== 'queue') this.tag(`${who.icon} ${who.name}`, this.project(c, 2.05), fill, 11);
    if (c.state === 'queue') {
      // 排隊的人在門口疊成一排：只畫最前面那位（等最久）和人數；後面的人快等不下去才另外畫。
      if (!first && c.patience >= 0.3) return;
      const p = this.project(c, 1.95);
      const dx = urgent ? Math.sin(this.time * 40) * 1.5 : 0;
      this.bar(p.x - 18 + dx, p.y, 36, c.patience, color);
      if (first && queued > 1) this.tag(`👥${queued}`, { x: p.x + 36, y: p.y + 2 }, 'rgba(58, 30, 48, .72)', 10);
      return;
    }
    if (c.state === 'shopping' && c.looking && c.path.length === 0) {
      const p = bubblePoint(this.project, c);
      this.bubble(p, 34, '#35c9b5');
      this.text(GOODS[c.looking.id].icon, p.x, p.y - 20, 19);
      if (who) this.badge(who.icon, { x: p.x - 19, y: p.y - 36 }, fill);
      return;
    }
    if (c.state !== 'ready' && c.state !== 'waiting') return;
    // 快等不下去：泡泡左右晃、框一閃一閃
    const at = bubblePoint(this.project, c);
    const p = urgent ? { x: at.x + Math.sin(this.time * 38) * 2.2, y: at.y } : at;
    const icons = c.state === 'ready' ? ['🙋'] : c.order.filter((line) => !line.served).map((line) => MENU[line.item].icon);
    const width = bubbleWidth(icons.length);
    this.bubble(p, width, urgent && Math.sin(this.time * 10) > 0 ? '#c8002a' : color);
    icons.forEach((icon, i) => this.text(icon, p.x + (i - (icons.length - 1) / 2) * 25, p.y - 24, 20));
    this.bar(p.x - width / 2 + 7, p.y - 10, width - 14, c.patience, color);
    if (who) this.badge(who.icon, { x: p.x - width / 2 - 1, y: p.y - 37 }, fill);
    if (c.state === 'waiting' && c.wish?.shown && !c.wish.done) this.thought({ x: p.x + width / 2 + 20, y: p.y - 30 + Math.sin(this.time * 3) * 2 }, WISHES[c.wish.id].icon);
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
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, 11, 12);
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
    p.tasks.forEach((task, i) => {
      if (task.kind === 'fix' && !state.incident) return;
      const at = task.kind === 'fix' ? this.project(state.incident!, 0.3) : this.project(...markerPoint(layout, task));
      const idle = task.kind === 'walk' || task.kind === 'play';
      ctx.fillStyle = idle ? 'rgba(53, 201, 181, .9)' : '#4d7cff';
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
    for (const f of this.floaters) {
      f.age += dt;
      const p = this.project(f, f.height + f.age * 0.5);
      // 剛冒出來時彈一下
      const pop = f.age < 0.25 ? 0.5 + Math.sin((f.age / 0.25) * 2.2) * 0.65 : 1;
      ctx.globalAlpha = Math.max(0, Math.min(1, (FLOATER_SECONDS - f.age) * 2));
      this.text(f.text, p.x, p.y, f.size, f.color, true, f.size < 20 ? 5 : 0, pop);
    }
    ctx.globalAlpha = 1;
    this.floaters = this.floaters.filter((f) => f.age < FLOATER_SECONDS);
  }

  // ---------- 基本圖形 ----------
  // 文字、泡泡先畫在小畫布上記住，之後每格只要貼上去：每格重畫 emoji、描邊和陰影很花時間。

  private sprite(key: string, w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void): Sprite {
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

  private widthOf(text: string, font: string): number {
    const key = font + '|' + text;
    let width = this.widths.get(key);
    if (width === undefined) {
      if (this.widths.size > 1000) this.widths.clear();
      this.ctx.font = font;
      width = this.ctx.measureText(text).width;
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
  }

  private tag(text: string, { x, y }: Point, fill = 'rgba(58, 30, 48, .78)', size = 12): void {
    const font = `bold ${size}px ${FONT}`;
    const w = Math.ceil(this.widthOf(text, font) + size + 4);
    const h = size + 8;
    const s = this.sprite(`g|${size}|${fill}|${text}`, w, h, (ctx) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, h / 2);
      ctx.fill();
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(text, w / 2, h / 2 + 0.5);
    });
    this.blit(s, x - w / 2, y - h / 2);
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
    const w = Math.ceil(this.widthOf(text, font) + pad * 2);
    const h = Math.ceil(px * 1.5 + pad * 2);
    const s = this.sprite(`t|${font}|${color}|${outline}|${text}`, w, h, (ctx) => {
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (outline) {
        ctx.lineWidth = outline;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#fff';
        ctx.strokeText(text, w / 2, h / 2);
      }
      ctx.fillStyle = color;
      ctx.fillText(text, w / 2, h / 2);
    });
    this.blit(s, x - (w / 2) * scale, y - (h / 2) * scale, scale);
  }
}

/** 客人剩下的耐心低於這個比例，就開始提醒 */
const URGENT = 0.25;

const bubbleWidth = (icons: number) => icons * 25 + 13;

function bubblePoint(project: Project, c: Customer): Point {
  return project(c, 1.88);
}

/** 點到哪位客人頭上的泡泡；泡泡大小是螢幕像素，所以在這裡判定。 */
export function bubbleAt(project: Project, state: GameState, at: Point): { seat: number; center: Point } | null {
  for (const c of state.customers) {
    if (c.seat === null || (c.state !== 'ready' && c.state !== 'waiting')) continue;
    const p = bubblePoint(project, c);
    const icons = c.state === 'ready' ? 1 : c.order.filter((line) => !line.served).length;
    if (Math.abs(at.x - p.x) <= bubbleWidth(icons) / 2 + 4 && at.y >= p.y - 42 && at.y <= p.y + 4) {
      return { seat: c.seat, center: { x: p.x, y: p.y - 22 } };
    }
  }
  return null;
}

/** 突發事件的標籤在哪裡：電箱在牆上高一點，水攤貼地，野貓在牠頭上 */
function incidentPoint(project: Project, state: GameState): Point {
  const inc = state.incident!;
  // 水攤的標籤貼近地面，才不會跟客人頭上的泡泡疊在一起。
  return project(inc, inc.id === 'blackout' ? 2.2 : inc.id === 'stray' ? 1 : 0.2);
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
