// 左上角的通知：做蛋糕、旅行商人、今天的消息……都收在鈴鐺裡，有沒看過的就亮紅點，點開才看得到。
const $ = (id: string) => document.getElementById(id)!;

export interface Note {
  /** 同一件事同一個代號；看過就不再亮紅點 */
  id: string;
  icon: string;
  title: string;
  line?: string;
  /** 能馬上去做的事：按鈕上的字和要做什麼 */
  go?: { label: string; run: () => void };
  /** 平常的小提醒，不亮紅點 */
  quiet?: boolean;
}

let list: readonly Note[] = [];
let drawn = '';
const seen = new Set<string>();

const keyOf = ({ id, icon, title, line, go }: Note) => [id, icon, title, line, go?.label].join('|');
const make = (tag: string, className: string, ...children: (string | Node)[]): HTMLElement => {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children);
  return element;
};

export function openNotes(open: boolean): void {
  $('notes').hidden = !open;
  $('bell').classList.toggle('on', open);
  $('bell').setAttribute('aria-expanded', String(open));
  if (open) for (const note of list) seen.add(note.id);
  $('bell').classList.toggle('ready', !open && list.some((note) => !note.quiet && !seen.has(note.id)));
}

/** 現在有哪些通知；內容有變才重畫 */
export function showNotes(notes: readonly Note[]): void {
  list = notes;
  const key = notes.map(keyOf).join('\n');
  if (key !== drawn) {
    drawn = key;
    const rows = notes.map((note) => {
      const text = make('div', '', make('b', '', note.title), ...(note.line ? [make('small', '', note.line)] : []));
      const row = make('li', note.go ? 'todo' : '', make('i', '', note.icon), text);
      if (note.go) {
        const button = make('button', '', note.go.label);
        button.id = `note-${note.id.split('@')[0]}`;
        const { run } = note.go;
        button.addEventListener('click', () => {
          openNotes(false);
          run();
        });
        row.append(button);
      }
      return row;
    });
    $('notes-list').replaceChildren(...(rows.length > 0 ? rows : [make('li', 'none', '現在沒有新的通知')]));
  }
  openNotes(!$('notes').hidden);
}

$('bell').addEventListener('click', () => openNotes($('notes').hidden === true));
// 點別的地方就收起來
document.addEventListener('pointerdown', (e) => {
  if (!$('notes').hidden && !(e.target as Element).closest('#notes, #bell')) openNotes(false);
});
