// 圖示：把文字裡的表情符號換成遊戲自己的立體圖示，每支手機看到的都一樣。
// 表情符號的圖是 Microsoft Fluent Emoji（MIT 授權），由 tools/icons/emoji.mjs 做成圖集；餐點和材料是自己的模型，由 tools/icons/food.mjs 拍的。
import { EMOJI, EMOJI_COLS } from '../icon-cells.ts';
import { FIRST_PICTURE, PICTURES } from './pictures.ts';

interface Sheet {
  image: HTMLImageElement;
  url: string;
  cols: number;
  /** 一格幾像素 */
  cell: number;
  /** 一列一列解好的圖。直接從整張大圖剪，瀏覽器會臨時把整張解開，畫面會頓一下 */
  rows: ImageBitmap[];
}
/** 圖集裡的一格 */
interface Cell {
  sheet: 'emoji' | 'food';
  x: number;
  y: number;
}

const sheet = (url: string, cols: number, cell: number): Sheet => ({ image: new Image(), url, cols, cell, rows: [] });
const SHEETS: Record<Cell['sheet'], Sheet> = {
  emoji: sheet(new URL('../assets/emoji.webp', import.meta.url).href, EMOJI_COLS, 96),
  food: sheet(new URL('../assets/food.webp', import.meta.url).href, 8, 96),
};
const FONT_URL = new URL('../assets/cafe-round.woff2', import.meta.url).href;

/** 圖示的寬高是字的幾倍 */
const BIG = 1.28;
const TAG = 'x-ico';

const cells = new Map<string, Cell>(EMOJI.map((icon, i) => [icon, { sheet: 'emoji', x: i % EMOJI_COLS, y: Math.floor(i / EMOJI_COLS) }]));
PICTURES.forEach((_, i) => cells.set(String.fromCodePoint(FIRST_PICTURE + i), { sheet: 'food', x: i % SHEETS.food.cols, y: Math.floor(i / SHEETS.food.cols) }));

/** 一個表情符號（含膚色、合成的），或自己的圖示字元 */
const ICON = /(?:\p{RI}\p{RI}|\p{Extended_Pictographic}[\uFE0F\u{1F3FB}-\u{1F3FF}]*(?:\u200D\p{Extended_Pictographic}[\uFE0F\u{1F3FB}-\u{1F3FF}]*)*|[\uE000-\uE0FF])/gu;
/** 先用便宜的檢查，大部分的字都沒有圖示 */
const MAYBE = /[\u2190-\u2BFF\u3030-\u303D\uD83C-\uD83E\uE000-\uE0FF]/;

type Piece = string | { icon: string; cell: Cell };

/** 一句話拆成文字和圖示 */
function split(text: string): Piece[] {
  if (!MAYBE.test(text)) return [text];
  const pieces: Piece[] = [];
  let from = 0;
  for (const match of text.matchAll(ICON)) {
    const cell = cells.get(match[0].replaceAll('\uFE0F', ''));
    if (!cell) continue;
    if (match.index > from) pieces.push(text.slice(from, match.index));
    pieces.push({ icon: match[0], cell });
    from = match.index + match[0].length;
  }
  if (from < text.length) pieces.push(text.slice(from));
  return pieces;
}

// ---------- 畫面上的文字 ----------

/** 圖示的元素裡還是留著原本的字，讀出來的文字才會一樣 */
function element(icon: string, { sheet: name, x, y }: Cell): HTMLElement {
  const box = document.createElement(TAG);
  if (name === 'food') box.className = 'food';
  box.style.setProperty('--x', String(x));
  box.style.setProperty('--y', String(y));
  box.textContent = icon;
  return box;
}

const PLAIN = new Set(['OPTION', 'TEXTAREA', 'SCRIPT', 'STYLE', TAG.toUpperCase()]);

function dress(node: Node): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const parent = node.parentElement;
    if (!parent || PLAIN.has(parent.tagName)) return;
    const pieces = split(node.nodeValue ?? '');
    if (pieces.every((p) => typeof p === 'string')) return;
    (node as Text).replaceWith(...pieces.map((p) => (typeof p === 'string' ? p : element(p.icon, p.cell))));
    return;
  }
  if (PLAIN.has(node.nodeName)) return;
  for (const child of [...node.childNodes]) dress(child);
}

/** 之後放上畫面的字，也會自動換成圖示 */
export function dressPage(): void {
  const css = document.documentElement.style;
  for (const [name, { url }] of Object.entries(SHEETS)) css.setProperty(`--${name}`, `url("${url}")`);
  dress(document.body);
  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === 'characterData') dress(change.target);
      else change.addedNodes.forEach(dress);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}

/** 圖集和字型都下載好；太久沒好就先開始，之後再補上 */
export async function lookReady(longest: number): Promise<void> {
  const images = Object.values(SHEETS).map(async ({ image, url, cell, rows }) => {
    image.src = url;
    await image.decode();
    if (!('createImageBitmap' in window)) return;
    // 先整張解開一次再剪；直接從圖片剪的話，每剪一列都會重解一次
    const whole = await createImageBitmap(image);
    rows.push(...(await Promise.all(Array.from({ length: Math.floor(whole.height / cell) }, (_, y) => createImageBitmap(whole, 0, y * cell, whole.width, cell)))));
    whole.close();
  });
  // 畫布上的粗體字由瀏覽器加粗；網頁上的粗體在 style.css 用描邊，兩種手機才會一樣粗
  const fonts = [
    new FontFace('Cafe Round', `url("${FONT_URL}")`, { weight: '100 900' }),
    new FontFace('Cafe Sign', `url("${FONT_URL}")`, { weight: '400' }),
  ].map(async (face) => {
    await face.load();
    document.fonts.add(face);
  });
  await Promise.race([Promise.allSettled([...images, ...fonts]), new Promise((done) => setTimeout(done, longest))]);
}

/** 圖集下載好了沒；還沒好時畫的字不要留著 */
export const iconsLoaded = (): boolean => Object.values(SHEETS).every(({ image }) => image.complete && image.naturalWidth > 0);

// ---------- 畫布上的文字 ----------

/** 一行字連圖示有多寬；ctx 的字型要先設好 */
export const richWidth = (ctx: CanvasRenderingContext2D, text: string, size: number): number => split(text).reduce((sum, p) => sum + (typeof p === 'string' ? ctx.measureText(p).width : size * BIG), 0);

/** 以 (x, y) 為中心寫一行字，表情符號畫成圖示；stroke 是先描的邊 */
export function drawRich(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, stroke = false): void {
  const pieces = split(text);
  let at = x - richWidth(ctx, text, size) / 2;
  ctx.textAlign = 'left';
  for (const p of pieces) {
    if (typeof p === 'string') {
      if (stroke) ctx.strokeText(p, at, y);
      ctx.fillText(p, at, y);
      at += ctx.measureText(p).width;
      continue;
    }
    const { image, cell, rows } = SHEETS[p.cell.sheet];
    const row = rows[p.cell.y];
    const w = size * BIG;
    if (image.complete && image.naturalWidth > 0) {
      ctx.save();
      ctx.imageSmoothingQuality = 'high';
      // 字的垂直中心比 middle 基準線高一點點
      ctx.drawImage(row ?? image, p.cell.x * cell, row ? 0 : p.cell.y * cell, cell, cell, at, y - w / 2 - size * 0.04, w, w);
      ctx.restore();
    }
    at += w;
  }
}
