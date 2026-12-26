// 打烊後的結算：左邊一張慢慢印出來的收據，右邊是今天店裡的事和客人留言。
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** money 印在收據上；total 是最下面的合計；stat 是大數字；duo 是兩位玩家各幫了什麼；news 是一行小事；good、bad 是客人留言 */
export type LineKind = 'money' | 'total' | 'stat' | 'duo' | 'news' | 'good' | 'bad';
/** [種類, 左邊的字, 右邊的字]：全部是文字，雙人模式可以直接傳給朋友 */
export type Line = [LineKind, string, string];
export interface Receipt {
  shop: string;
  title: string;
  lines: Line[];
  /** 最下面的提醒，一則一行 */
  notes: string[];
  /** 蓋在收據上的印章 */
  stamp?: string;
}

/** 一行一行出現，每行隔幾毫秒 */
const EACH_MS = 130;
let current: Receipt | null = null;
let timer = 0;

const KINDS: readonly LineKind[] = ['money', 'total', 'stat', 'duo', 'news', 'good', 'bad'];

/** 朋友傳來的收據：不對的內容就丟掉 */
export function readReceipt(data: unknown): Receipt {
  const { shop, title, lines, notes, stamp } = (data ?? {}) as Partial<Record<keyof Receipt, unknown>>;
  const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
  return {
    shop: String(shop ?? ''),
    title: String(title ?? ''),
    lines: list(lines).flatMap((line): Line[] => {
      const [kind, label, value] = list(line);
      return KINDS.includes(kind as LineKind) ? [[kind as LineKind, String(label ?? ''), String(value ?? '')]] : [];
    }),
    notes: list(notes).map(String),
    stamp: String(stamp ?? ''),
  };
}

/** 最近一張收據；雙人模式要送給朋友 */
export const lastReceipt = (): Receipt | null => current;

const make = (tag: string, className: string, ...children: (string | Node)[]): HTMLElement => {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children);
  return element;
};

/** 只換內容，等畫面打開（playReceipt）才開始印 */
export function writeReceipt(receipt: Receipt): void {
  current = receipt;
  const { shop, title, lines, notes, stamp } = receipt;
  const of = (...kinds: LineKind[]) => lines.filter(([kind]) => kinds.includes(kind));
  $('result-shop').textContent = shop;
  $('result-title').textContent = title;
  const rows = (kind: LineKind) =>
    of(kind).map(([, label, value]) => {
      const row = make('tr', kind);
      row.append(make('td', '', label), make('td', '', value));
      return row;
    });
  // 合計固定在收據下面；上面的明細太多時，只有明細會捲動
  $('result-table').replaceChildren(...rows('money'));
  $('result-total').replaceChildren(...rows('total'));
  for (const id of ['result-lines', 'result-more']) $(id).scrollTop = 0;
  $('result-stamp').textContent = stamp ?? '';
  $('result-stamp').hidden = !stamp;
  $('result-stats').replaceChildren(...of('stat').map(([, label, value]) => make('div', 'stat', make('b', '', value), make('small', '', label))));
  $('result-news').replaceChildren(
    ...of('duo').map(([, who, text]) => make('li', 'duo', make('b', '', who), make('span', '', text))),
    ...of('news').map(([, label, value]) => make('li', '', make('span', '', label), make('b', '', value))),
    ...of('good', 'bad').map(([kind, who, text]) => make('li', `said ${kind}`, make('span', '', who), make('q', '', text))),
  );
  $('result-note').replaceChildren(...notes.map((note) => make('span', '', note)));
}

/** 開始印：每一行輪流出現，合計從 0 往上跳 */
export function playReceipt(): void {
  cancelAnimationFrame(timer);
  const box = $('result-box');
  box.classList.remove('done');
  const rows = [...$('result-box').querySelectorAll<HTMLElement>('tr')];
  const rest = [...$('result-stats').children, ...$('result-news').children, ...$('result-note').children] as HTMLElement[];
  rows.forEach((row, i) => row.style.setProperty('--wait', `${250 + i * EACH_MS}ms`));
  const printed = 250 + rows.length * EACH_MS;
  $('result-stamp').style.setProperty('--wait', `${printed + 650}ms`);
  rest.forEach((item, i) => item.style.setProperty('--wait', `${500 + i * 90}ms`));
  // 重新播放動畫
  box.classList.remove('play');
  void box.offsetWidth;
  box.classList.add('play');

  const total = $('result-total').querySelector<HTMLElement>('td:last-child');
  const text = current?.lines.find(([kind]) => kind === 'total')?.[2] ?? '';
  const amount = Number(/\d+/.exec(text)?.[0] ?? 0);
  if (!total || amount === 0) return;
  const start = performance.now() + printed - EACH_MS;
  const count = (now: number) => {
    const p = box.classList.contains('done') ? 1 : Math.max(0, Math.min(1, (now - start) / 700));
    total.textContent = text.replace(/\d+/, String(Math.round(amount * (1 - (1 - p) ** 3))));
    if (p < 1) timer = requestAnimationFrame(count);
  };
  count(performance.now());
}

// 不想等就點一下，全部馬上出現
$('result').addEventListener('click', () => $('result-box').classList.add('done'));
