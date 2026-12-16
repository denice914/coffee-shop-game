// 店面畫面（canvas）。只讀 state，不改遊戲內容。目前全部是程式畫的暫代美術。

import { MENU, type StationId } from './menu.ts';
import { DOOR, STATIONS, TABLES, TRASH, WORLD, chair, type Point } from './layout.ts';
import { customerAt, type Action, type Customer, type GameEvent, type GameState, type Player } from './sim.ts';

export type Hit = { kind: 'menu'; station: StationId } | Action;

interface Floater extends Point {
  text: string;
  color: string;
  age: number;
}

const FLOATER_SECONDS = 1.6;
const FONT = 'system-ui, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';
const INK = '#5b3a26';
const LOOKS = [
  { body: '#f4b6a6', ear: 'cat' },
  { body: '#c99b6d', ear: 'bear' },
  { body: '#f7f1ea', ear: 'bunny' },
  { body: '#f2c14e', ear: 'chick' },
  { body: '#a9c6a0', ear: 'frog' },
  { body: '#b7b3d8', ear: 'cat' },
] as const;

export class View {
  private readonly ctx: CanvasRenderingContext2D;
  private scale = 1;
  private offset: Point = { x: 0, y: 0 };
  private floaters: Floater[] = [];
  private time = 0;
  private readonly canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  /** 螢幕座標（CSS 像素）換成店內座標。 */
  toWorld(clientX: number, clientY: number): Point {
    const box = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - box.left - this.offset.x) / this.scale,
      y: (clientY - box.top - this.offset.y) / this.scale,
    };
  }

  toScreen(point: Point): Point {
    return { x: point.x * this.scale + this.offset.x, y: point.y * this.scale + this.offset.y };
  }

  addEvents(events: GameEvent[]): void {
    for (const e of events) {
      if (e.kind === 'paid') this.float(e, `+${e.amount}${e.tip > 0 ? ' 💛' : ''}`, '#b5651d');
      else if (e.kind === 'angry') this.float(e, '💢', '#c0392b');
      else if (e.kind === 'blocked') this.float(e, e.text, INK);
    }
  }

  private float(at: Point, text: string, color: string): void {
    this.floaters.push({ x: at.x, y: at.y - 75, text, color, age: 0 });
  }

  draw(state: GameState, dt: number): void {
    this.time += dt;
    this.resize();
    const { ctx } = this;
    ctx.save();
    ctx.translate(this.offset.x, this.offset.y);
    ctx.scale(this.scale, this.scale);

    this.room();
    this.station(state, 'drink');
    this.station(state, 'dessert');
    this.emoji('🗑️', TRASH.x, TRASH.y - 8, 44);

    const things: { y: number; draw: () => void }[] = [
      ...TABLES.map((t, seat) => ({ y: t.y + 10, draw: () => this.table(state, seat) })),
      ...state.customers.map((c) => ({ y: c.y, draw: () => this.customer(c) })),
      ...state.players.map((p) => ({ y: p.y, draw: () => this.player(p) })),
    ];
    things.sort((a, b) => a.y - b.y).forEach((thing) => thing.draw());

    state.players.forEach((p) => this.taskMarkers(p));
    state.customers.forEach((c) => this.bubble(c));
    this.drawFloaters(dt);
    ctx.restore();

    if (state.phase === 'closed') {
      ctx.fillStyle = 'rgba(48, 40, 84, .38)';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  private resize(): void {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (this.canvas.width !== Math.round(w * ratio) || this.canvas.height !== Math.round(h * ratio)) {
      this.canvas.width = Math.round(w * ratio);
      this.canvas.height = Math.round(h * ratio);
    }
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.scale = Math.min(w / WORLD.width, h / WORLD.height);
    this.offset = { x: (w - WORLD.width * this.scale) / 2, y: h - WORLD.height * this.scale };
  }

  // ---------- 場景 ----------

  private room(): void {
    const { ctx } = this;
    // 往外多畫一些，比例不同的螢幕才不會露出空白。
    const left = -800;
    const width = WORLD.width + 1600;
    ctx.fillStyle = '#fbe3c8';
    ctx.fillRect(left, -800, width, 905);
    ctx.fillStyle = '#f3cfa8';
    for (let x = left; x < left + width; x += 48) ctx.fillRect(x, -800, 20, 905);
    ctx.fillStyle = '#b98257';
    ctx.fillRect(left, 99, width, 8);
    ctx.fillStyle = '#e9c9a1';
    ctx.fillRect(left, 107, width, WORLD.height);
    ctx.strokeStyle = 'rgba(138, 90, 59, .16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let y = 155; y < WORLD.height; y += 48) {
      ctx.moveTo(left, y);
      ctx.lineTo(left + width, y);
    }
    ctx.stroke();
    // 門口地墊
    this.box(DOOR.x - 10, DOOR.y - 22, 70, 30, 8, '#c46f5a');
  }

  private station(state: GameState, id: StationId): void {
    const { left, right, slots, center } = STATIONS[id];
    const drink = id === 'drink';
    this.box(left, 138, right - left, 62, 10, drink ? '#9c6644' : '#d98c8c');
    this.box(left - 6, 116, right - left + 12, 34, 10, drink ? '#ddb892' : '#f7d6d0');
    this.emoji(drink ? '🫖' : '🧁', center, 112, 50);
    this.label(drink ? '飲品吧台' : '甜點櫃', center, 176, 19, '#fff');

    slots.forEach((x, i) => {
      const { ctx } = this;
      ctx.fillStyle = '#fffaf3';
      ctx.beginPath();
      ctx.ellipse(x, 132, 32, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      const slot = state.stations[id][i];
      if (!slot) return;
      const ready = slot.left <= 0;
      ctx.globalAlpha = ready ? 1 : 0.4;
      this.emoji(MENU[slot.item].icon, x, (ready ? 112 - Math.abs(Math.sin(this.time * 4)) * 6 : 112), 40);
      ctx.globalAlpha = 1;
      if (ready) this.label('可以拿', x, 176, 16, '#fff');
      else this.bar(x - 28, 168, 56, 1 - slot.left / MENU[slot.item].time, '#fff3b0');
    });
  }

  private table(state: GameState, seat: number): void {
    const { ctx } = this;
    const { x, y } = TABLES[seat]!;
    const c = chair(seat);
    this.shadow(x, y + 34, 44);
    this.box(c.x - 20, c.y - 8, 40, 14, 6, '#8a5a3b');
    this.box(c.x - 15, c.y + 4, 6, 24, 2, '#8a5a3b');
    this.box(c.x + 9, c.y + 4, 6, 24, 2, '#8a5a3b');
    this.box(x - 5, y, 10, 34, 3, '#8a5a3b');
    ctx.fillStyle = '#fff6e9';
    ctx.strokeStyle = '#c99b6d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y - 4, 42, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (state.dirty[seat]) {
      this.emoji('🍽️', x, y - 12, 30);
      this.emoji('✨', x + 24, y - 34 + Math.sin(this.time * 4) * 3, 20);
      return;
    }
    const served = customerAt(state, seat)?.order.filter((line) => line.served) ?? [];
    served.forEach((line, i) => this.emoji(MENU[line.item].icon, x + (i - (served.length - 1) / 2) * 32, y - 14, 30));
  }

  // ---------- 人物 ----------

  private customer(c: Customer): void {
    const look = LOOKS[c.look % LOOKS.length]!;
    const bob = c.path.length > 0 ? Math.abs(Math.sin(this.time * 9 + c.id)) * 5 : 0;
    this.character(c.x, c.y - bob, look.body, look.ear, c.angry ? 'angry' : c.state === 'eating' ? 'happy' : 'calm');
  }

  private player(p: Player): void {
    const walking = p.tasks.length > 0 && p.busy <= 0;
    const y = p.y - (walking ? Math.abs(Math.sin(this.time * 11)) * 5 : 0);
    this.character(p.x, y, '#ffdfc4', 'staff', 'happy');
    p.hands.forEach((item, i) => this.emoji(MENU[item].icon, p.x + (i - (p.hands.length - 1) / 2) * 34, y - 90, 32));
    if (p.busy > 0) this.emoji('💨', p.x + 34, y - 30, 20);
  }

  private character(x: number, y: number, color: string, ear: string, mood: 'calm' | 'happy' | 'angry'): void {
    const { ctx } = this;
    this.shadow(x, y, 22);
    this.box(x - 17, y - 34, 34, 34, 14, ear === 'staff' ? '#6f9ceb' : color);
    if (ear === 'staff') this.box(x - 11, y - 26, 22, 24, 6, '#fff');

    const circle = (cx: number, cy: number, r: number, fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    if (ear === 'bear') [-17, 17].forEach((dx) => circle(x + dx, y - 68, 8, color));
    if (ear === 'frog') [-12, 12].forEach((dx) => circle(x + dx, y - 72, 9, color));
    if (ear === 'bunny') [-10, 10].forEach((dx) => this.box(x + dx - 5, y - 94, 10, 34, 5, color));
    if (ear === 'cat') {
      ctx.fillStyle = color;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + side * 22, y - 56);
        ctx.lineTo(x + side * 20, y - 82);
        ctx.lineTo(x + side * 4, y - 70);
        ctx.fill();
      }
    }
    if (ear === 'staff') circle(x, y - 55, 26, '#7a4a2b');
    circle(x, y - 52, 23, color);
    if (ear === 'staff') this.box(x - 20, y - 78, 40, 13, 6, '#6f9ceb');
    if (ear === 'chick') this.box(x - 3, y - 82, 6, 12, 3, '#e07a3f');

    circle(x - 8, y - 53, 2.8, INK);
    circle(x + 8, y - 53, 2.8, INK);
    circle(x - 14, y - 46, 4, 'rgba(240, 120, 110, .45)');
    circle(x + 14, y - 46, 4, 'rgba(240, 120, 110, .45)');
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'angry') ctx.arc(x, y - 39, 4, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(x, y - 47, mood === 'happy' ? 5 : 3, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  private bubble(c: Customer): void {
    if (c.path.length > 0 && c.state !== 'queue') return;
    if (c.state !== 'queue' && c.state !== 'ready' && c.state !== 'waiting') return;
    const { ctx } = this;
    const color = c.patience > 0.5 ? '#7fb77e' : c.patience > 0.25 ? '#f0a93b' : '#d9534f';
    if (c.state === 'queue') {
      this.bar(c.x - 24, c.y - 98, 48, c.patience, color);
      return;
    }
    const icons = c.state === 'ready' ? ['🙋'] : c.order.filter((line) => !line.served).map((line) => MENU[line.item].icon);
    const width = icons.length * 36 + 14;
    const x = c.x + 4;
    const y = c.y - 92;
    this.box(x - width / 2, y - 44, width, 52, 14, '#fff', color);
    ctx.fillStyle = '#fff';
    icons.forEach((icon, i) => this.emoji(icon, x + (i - (icons.length - 1) / 2) * 36, y - 24, 29));
    this.bar(x - width / 2 + 8, y - 6, width - 16, c.patience, color);
  }

  private taskMarkers(p: Player): void {
    const { ctx } = this;
    p.tasks.forEach((task, i) => {
      const at = markerPoint(task);
      ctx.fillStyle = '#6f9ceb';
      ctx.beginPath();
      ctx.arc(at.x, at.y, 11, 0, Math.PI * 2);
      ctx.fill();
      this.label(String(i + 1), at.x, at.y, 14, '#fff');
    });
  }

  private drawFloaters(dt: number): void {
    for (const f of this.floaters) {
      f.age += dt;
      this.ctx.globalAlpha = Math.max(0, Math.min(1, (FLOATER_SECONDS - f.age) * 2));
      this.ctx.lineWidth = 5;
      this.ctx.strokeStyle = '#fff';
      this.ctx.font = `bold 20px ${FONT}`;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.strokeText(f.text, f.x, f.y - f.age * 22);
      this.label(f.text, f.x, f.y - f.age * 22, 20, f.color);
    }
    this.ctx.globalAlpha = 1;
    this.floaters = this.floaters.filter((f) => f.age < FLOATER_SECONDS);
  }

  // ---------- 基本圖形 ----------

  private box(x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string): void {
    const { ctx } = this;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
    if (!stroke) return;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  private bar(x: number, y: number, width: number, value: number, color: string): void {
    this.box(x, y, width, 8, 4, 'rgba(91, 58, 38, .25)');
    if (value > 0) this.box(x, y, Math.max(8, width * value), 8, 4, color);
  }

  private shadow(x: number, y: number, r: number): void {
    this.ctx.fillStyle = 'rgba(91, 58, 38, .18)';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private emoji(text: string, x: number, y: number, size: number): void {
    this.label(text, x, y, size, '#000', false);
  }

  private label(text: string, x: number, y: number, size: number, color: string, bold = true): void {
    const { ctx } = this;
    ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
}

function markerPoint(task: Action): Point {
  switch (task.kind) {
    case 'table':
      return { x: TABLES[task.seat]!.x - 40, y: TABLES[task.seat]!.y - 28 };
    case 'make':
      return { x: STATIONS[MENU[task.item].station].center - 46, y: 120 };
    case 'pickup':
      return { x: STATIONS[task.station].slots[task.slot]! - 30, y: 112 };
    case 'trash':
      return { x: TRASH.x - 28, y: TRASH.y - 26 };
  }
}

/** 點到什麼。範圍刻意比圖大，手指才好點。 */
export function hitTest(state: GameState, { x, y }: Point): Hit | null {
  if (y >= 70 && y < 212) {
    for (const id of Object.keys(STATIONS) as StationId[]) {
      const { left, right, slots } = STATIONS[id];
      if (x < left - 10 || x > right + 10) continue;
      const slot = slots.findIndex((sx, i) => Math.abs(x - sx) <= 40 && state.stations[id][i]);
      return slot >= 0 ? { kind: 'pickup', station: id, slot } : { kind: 'menu', station: id };
    }
    if (Math.abs(x - TRASH.x) <= 50) return { kind: 'trash' };
  }
  if (y >= 205) {
    // 每桌的範圍包含桌子、椅子和客人頭上的泡泡。
    const seat = TABLES.findIndex((t) => x >= t.x - 60 && x < t.x + 118);
    if (seat >= 0) return { kind: 'table', seat };
  }
  return null;
}
