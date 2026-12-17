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

const FLOATER_SECONDS = 1.6;
const FONT = 'system-ui, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

export class Overlay {
  private readonly ctx: CanvasRenderingContext2D;
  /** 雙人模式：另一位玩家的編號和頭上的名字 */
  partner: { id: string; name: string } | null = null;
  private floaters: Floater[] = [];
  private time = 0;
  private width = 0;
  private height = 0;
  private readonly canvas: HTMLCanvasElement;
  private readonly project: Project;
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
    this.floaters.push({ x: at.x, y: at.y, text, color, age: 0, height: 2.1, size: 17 });
  }

  /** 頭上冒出一個小圖示 */
  /** 試衣間打開時，清掉店裡的泡泡和文字。 */
  clear(): void {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  emote(at: Point, height: number, icon: string): void {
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
      state.customers.forEach((c) => this.customer(c));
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
        if (p.id === HELPER) this.tag('店員', this.project(p, 2.05), 'rgba(34, 140, 110, .85)');
        else this.tasks(p, layout, state);
      }
    } else for (const p of state.players) this.tasks(p, layout, state);
    // 雙人模式：另一位玩家頭上標名字
    const partner = this.partner && state.players.find((p) => p.id === this.partner!.id);
    if (partner) this.tag(this.partner!.name, this.project(partner, 2.15), 'rgba(232, 90, 140, .9)');
    this.drawFloaters(dt);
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

  private customer(c: Customer): void {
    const color = c.patience > 0.5 ? '#35c25c' : c.patience > 0.25 ? '#ffab1f' : '#ff3b4e';
    // 熟客和特別客人頭上有名牌。
    const who = c.guest ? REGULARS[c.guest] : c.special ? SPECIALS[c.special] : null;
    const bubbled = (c.state === 'ready' || c.state === 'waiting' || (c.state === 'shopping' && c.looking !== null && c.path.length === 0)) && c.path.length === 0;
    if (who && c.state !== 'leaving') {
      const at = bubbled ? bubblePoint(this.project, c) : this.project(c, 2.05);
      this.tag(`${who.icon} ${who.name}`, { x: at.x, y: at.y - (bubbled ? 58 : c.state === 'queue' ? 14 : 0) }, c.guest ? 'rgba(214, 51, 108, .88)' : 'rgba(90, 60, 160, .88)', 11);
    }
    if (c.state === 'queue') {
      const p = this.project(c, 1.95);
      this.bar(p.x - 18, p.y, 36, c.patience, color);
      return;
    }
    if (c.state === 'shopping' && c.looking && c.path.length === 0) {
      const p = bubblePoint(this.project, c);
      this.bubble(p, 34, '#35c9b5');
      this.text(GOODS[c.looking.id].icon, p.x, p.y - 20, 19);
      return;
    }
    if (c.state !== 'ready' && c.state !== 'waiting') return;
    const p = bubblePoint(this.project, c);
    const icons = c.state === 'ready' ? ['🙋'] : c.order.filter((line) => !line.served).map((line) => MENU[line.item].icon);
    const width = bubbleWidth(icons.length);
    this.bubble(p, width, color);
    icons.forEach((icon, i) => this.text(icon, p.x + (i - (icons.length - 1) / 2) * 25, p.y - 24, 20));
    this.bar(p.x - width / 2 + 7, p.y - 10, width - 14, c.patience, color);
    if (c.state === 'waiting' && c.wish?.shown && !c.wish.done) this.thought({ x: p.x + width / 2 + 20, y: p.y - 30 + Math.sin(this.time * 3) * 2 }, WISHES[c.wish.id].icon);
  }

  /** 雲朵形狀的想法泡泡，左下角兩顆小圓點連到客人 */
  private thought({ x, y }: Point, icon: string): void {
    const { ctx } = this;
    ctx.save();
    ctx.shadowColor = 'rgba(60, 20, 50, .3)';
    ctx.shadowBlur = 5;
    ctx.fillStyle = '#fffdf2';
    ctx.strokeStyle = '#a77bd9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const [dx, dy, r] of [[-9, 2, 10], [0, -6, 12], [10, 0, 10], [1, 6, 10]] as const) {
      ctx.moveTo(x + dx + r, y + dy);
      ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fffdf2';
    for (const [dx, dy, r] of [[-17, 14, 3.5], [-23, 20, 2.2]] as const) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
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
      const size = f.size * (f.age < 0.25 ? 0.5 + Math.sin((f.age / 0.25) * 2.2) * 0.65 : 1);
      ctx.globalAlpha = Math.max(0, Math.min(1, (FLOATER_SECONDS - f.age) * 2));
      ctx.font = `bold ${size}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#fff';
      if (f.size < 20) ctx.strokeText(f.text, p.x, p.y);
      this.text(f.text, p.x, p.y, size, f.color, true);
    }
    ctx.globalAlpha = 1;
    this.floaters = this.floaters.filter((f) => f.age < FLOATER_SECONDS);
  }

  // ---------- 基本圖形 ----------

  /** 白色對話泡泡，point 是下方尖角的位置。 */
  private bubble({ x, y }: Point, width: number, stroke: string): void {
    const { ctx } = this;
    ctx.save();
    ctx.shadowColor = 'rgba(60, 20, 50, .35)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - 38, width, 35, 12);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 4);
    ctx.lineTo(x, y + 4);
    ctx.lineTo(x + 6, y - 4);
    ctx.fill();
  }

  private tag(text: string, { x, y }: Point, fill = 'rgba(58, 30, 48, .78)', size = 12): void {
    const { ctx } = this;
    ctx.font = `bold ${size}px ${FONT}`;
    const w = ctx.measureText(text).width + size + 4;
    const h = size + 8;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    ctx.fill();
    this.text(text, x, y + 0.5, size, '#fff', true);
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

  private text(text: string, x: number, y: number, size: number, color = '#000', bold = false): void {
    const { ctx } = this;
    ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
}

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
  return project(inc, inc.id === 'blackout' ? 2.2 : inc.id === 'stray' ? 1 : 0.6);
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
