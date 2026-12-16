import './style.css';
import { MENU, itemsFor, type StationId } from './game/menu.ts';
import { loadSave, newSave, writeSave, type Save } from './game/save.ts';
import {
  DAY_SECONDS,
  LAST_ENTRY_SECONDS,
  MAX_HANDS,
  act,
  createDay,
  missingItems,
  step,
  type Action,
  type GameState,
} from './game/sim.ts';
import { loadAvatars } from './game/scene/people.ts';
import { View } from './game/view.ts';

const STEP = 1 / 30;
const ME = 'solo';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const view = createView();
const portrait = matchMedia('(orientation: portrait) and (pointer: coarse)');

type Screen = 'title' | 'playing' | 'paused' | 'result' | 'evening';

let save: Save = loadSave() ?? newSave();
let state: GameState = newDay();
let screen: Screen = 'title';
let picking: StationId | null = null;
let ready = false;

function newDay(): GameState {
  return createDay(save.day, crypto.getRandomValues(new Uint32Array(1))[0]!, [ME]);
}

function createView(): View {
  try {
    return new View($<HTMLCanvasElement>('shop'), $<HTMLCanvasElement>('overlay'));
  } catch (error) {
    $('title-info').textContent = '這個瀏覽器不能顯示 3D 畫面，請更新瀏覽器或換一支手機';
    $('play').hidden = true;
    throw error;
  }
}

// ---------- 畫面切換 ----------

function go(next: Screen): void {
  screen = next;
  for (const name of ['title', 'paused', 'result', 'evening'] as const) $(name).hidden = name !== next;
  $('hud').hidden = next === 'title';
  $('pause').hidden = next !== 'playing';
  $('dock').hidden = next !== 'playing';
  closePicker();
  if (next === 'title') showTitle();
}

function showTitle(): void {
  const started = save.day > 1;
  $('title-info').textContent = started
    ? `單人的店｜第 ${save.day} 天｜🪙 ${save.coins}`
    : '單人模式：接單、製作、送餐、收桌，開店一天 3 分鐘';
  $('play').textContent = started ? '繼續經營' : '開店';
  $('reset').hidden = !started;
}

function startDay(): void {
  state = newDay();
  go('playing');
}

function finishDay(): void {
  const { sales, tips, served, lost } = state.stats;
  save = { ...save, day: save.day + 1, coins: save.coins + sales + tips, served: save.served + served };
  const saved = writeSave(save);

  $('result-title').textContent = `第 ${state.day} 天打烊`;
  const rows: [string, string][] = [
    ['餐點收入', `🪙 ${sales}`],
    ['小費', `🪙 ${tips}`],
    ['今天營收', `🪙 ${sales + tips}`],
    ['服務客人', `${served} 位`],
    ['等太久離開', `${lost} 位`],
  ];
  $('result-table').replaceChildren(
    ...rows.map((cells) => {
      const row = document.createElement('tr');
      row.append(...cells.map((text) => Object.assign(document.createElement('td'), { textContent: text })));
      return row;
    }),
  );
  $('result-note').textContent = saved ? '' : '⚠️ 這支手機不能存檔（可能是無痕模式），關掉後進度會消失';
  go('result');
}

function showEvening(): void {
  $('evening-text').textContent = `打烊了，慢慢休息｜累計服務 ${save.served} 位客人`;
  $('next-day').textContent = `開始第 ${save.day} 天`;
  go('evening');
}

// ---------- 操作 ----------

function doAction(action: Action): void {
  act(state, ME, action);
}

function openPicker(station: StationId): void {
  if (picking === station) return closePicker();
  picking = station;
  const missing = missingItems(state);
  const picker = $('picker');
  picker.replaceChildren(
    ...itemsFor(station).map((id) => {
      const button = document.createElement('button');
      const icon = Object.assign(document.createElement('span'), { className: 'icon', textContent: MENU[id].icon });
      button.append(icon, MENU[id].name);
      const count = missing.get(id) ?? 0;
      if (count > 0) {
        button.className = 'wanted';
        button.append(Object.assign(document.createElement('span'), { className: 'count', textContent: `×${count}` }));
      }
      button.addEventListener('click', () => {
        doAction({ kind: 'make', item: id });
        closePicker();
      });
      return button;
    }),
  );
  picker.hidden = false;
  // 放在右下角按鈕上方，不管從按鈕或吧台打開，位置都固定。
  picker.style.bottom = `${innerHeight - $('dock').getBoundingClientRect().top + 8}px`;
}

function closePicker(): void {
  picking = null;
  $('picker').hidden = true;
}

$('shop').addEventListener('pointerdown', (event) => {
  if (screen !== 'playing') return;
  const hit = view.hitTest(state, event.clientX, event.clientY);
  if (hit?.kind === 'menu') {
    openPicker(hit.station);
    return;
  }
  closePicker();
  if (hit) doAction(hit);
});

for (const button of document.querySelectorAll<HTMLButtonElement>('#dock button')) {
  button.addEventListener('click', () => openPicker(button.dataset.station as StationId));
}
$('play').addEventListener('click', () => (ready ? startDay() : location.reload()));
$('next-day').addEventListener('click', startDay);
$('to-evening').addEventListener('click', showEvening);
$('pause').addEventListener('click', () => go('paused'));
$('resume').addEventListener('click', () => go('playing'));
$('quit').addEventListener('click', () => {
  state = newDay();
  go('title');
});
$('reset').addEventListener('click', () => {
  if (!confirm('要從第 1 天重新開店嗎？目前的金幣和進度會清掉。')) return;
  save = newSave();
  writeSave(save);
  state = newDay();
  showTitle();
});

// 切到背景或鎖螢幕就暫停，回來再自己按繼續。
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'playing') go('paused');
});

// ---------- 上方資訊和提示 ----------

function setText(id: string, text: string): void {
  const element = $(id);
  if (element.textContent !== text) element.textContent = text;
}

function updateHud(): void {
  const open = state.phase === 'open';
  setText('day', `第 ${state.day} 天`);
  setText('coins', `🪙 ${open ? save.coins + state.stats.sales + state.stats.tips : save.coins}`);
  const left = Math.ceil(state.timeLeft);
  const last = open && left <= LAST_ENTRY_SECONDS;
  setText('clock-text', !open ? '已打烊' : `${last ? '快打烊 ' : ''}${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
  $('clock').classList.toggle('last', last);
  $('clock-fill').style.transform = `scaleX(${state.timeLeft / DAY_SECONDS})`;

  const hint = screen === 'playing' && state.day === 1 ? hintText() : '';
  $('hint').hidden = !hint;
  setText('hint', hint);
}

/** 第一天的操作提示：看目前最該做什麼。 */
function hintText(): string {
  const { hands, tasks } = state.players[0]!;
  if (tasks.length > 0) return '';
  const waiting = state.customers.filter((c) => c.state === 'waiting');
  const wanted = waiting.flatMap((c) => c.order.filter((line) => !line.served).map((line) => line.item));
  if (hands.some((item) => wanted.includes(item))) return '點要這份餐點的客人，送過去';
  if (hands.length === MAX_HANDS) return '沒有客人要手上的餐點，可以點垃圾桶丟掉';
  const slots = Object.values(state.stations).flat();
  if (slots.some((slot) => slot && slot.left <= 0)) return '點做好的餐點，拿到手上（最多兩份）';
  if (state.customers.some((c) => c.state === 'ready')) return '點舉手的客人，幫他點單';
  const missing = [...missingItems(state)].find(([, count]) => count > 0);
  if (missing) return `點「${MENU[missing[0]].station === 'drink' ? '飲品製作' : '甜點製作'}」，做 ${MENU[missing[0]].icon} ${MENU[missing[0]].name}`;
  if (state.dirty.includes(true)) return '點有髒盤子的桌子，收乾淨才能坐下一位';
  return '';
}

// ---------- 主迴圈 ----------

let last = performance.now();
let pending = 0;

function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (screen === 'playing' && !portrait.matches) {
    pending += dt;
    while (pending >= STEP && state.phase === 'open') {
      pending -= STEP;
      view.addEvents(step(state, STEP));
    }
    if (state.phase === 'closed') {
      pending = 0;
      finishDay();
    }
  }
  updateHud();
  view.draw(state, dt);
  requestAnimationFrame(frame);
}

/** 人物下載完才能開店；失敗時按鈕變成重試。 */
async function prepare(): Promise<void> {
  const play = $<HTMLButtonElement>('play');
  play.disabled = true;
  play.textContent = '準備中…';
  let failed = false;
  try {
    await loadAvatars((ratio) => {
      if (!failed) play.textContent = `準備中 ${Math.round(ratio * 100)}%`;
    });
    ready = true;
    showTitle();
  } catch {
    failed = true;
    $('title-info').textContent = '人物下載失敗，請確認網路後再試一次';
    play.textContent = '重試';
  }
  play.disabled = false;
}

go('title');
void prepare();
requestAnimationFrame(frame);

// 只有 `vite build --mode test` 會留下，正式版會整段移除。
if (import.meta.env.MODE === 'test') Object.assign(window, { game: { view, state: () => state, missing: missingItems } });
