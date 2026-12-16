// 畫面上的紀錄區。存在 localStorage，網頁被系統關掉重開後紀錄還在。

const KEY = 'coffee-p0-log';
const MAX_LINES = 3000;

let lines: string[] = load();
let view: HTMLElement | null = null;

function load(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
}

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // 無痕模式或空間不足時只留在畫面上。
  }
}

function render(): void {
  if (!view) return;
  view.textContent = lines.join('\n');
  view.scrollTop = view.scrollHeight;
}

export function clock(date = new Date()): string {
  const pad = (n: number, width = 2) => String(n).padStart(width, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

export function log(text: string): void {
  lines.push(`${clock()} ${text}`);
  if (lines.length > MAX_LINES) lines = lines.slice(-MAX_LINES);
  save();
  render();
}

export function clearLog(): void {
  lines = [];
  save();
  render();
}

export function mountLog(element: HTMLElement): void {
  view = element;
  render();
}

export async function copyLog(): Promise<boolean> {
  const text = lines.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}
