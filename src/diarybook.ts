// 翻開店長日記：左頁貼照片（沒拍照的日子畫一個小圖章），右頁寫那天的事；也能看今昔對照。
import { FESTIVALS, SEASONS, WEATHERS, dayInfo } from './game/calendar.ts';
import type { DiaryPage } from './game/diary.ts';
import type { DiaryPhoto } from './game/save.ts';
import { LEVELS, PLACES, type PlaceId } from './game/shop.ts';

export interface DiaryHost {
  /** 新的在前面 */
  pages(): readonly DiaryPage[];
  photos(): readonly DiaryPhoto[];
  /** 照片在別人的手機上時，要說明一下 */
  photoNote(): string | null;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] => {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
};

/** 那天的季節、天氣和節日；標題已經寫了節日就不用再寫一次 */
export function dayText(day: number, title = ''): string {
  const { season, weather, festival } = dayInfo(day);
  return [`${SEASONS[season].icon} ${SEASONS[season].name}`, `${WEATHERS[weather].icon} ${WEATHERS[weather].name}`, ...(festival && !title.includes(FESTIVALS[festival].name) ? [`${FESTIVALS[festival].icon} ${FESTIVALS[festival].name}`] : [])].join('　');
}

export class DiaryBook {
  private readonly host: DiaryHost;
  /** 看第幾頁（0 是最新的）；null 是今昔對照 */
  private at: number | null = 0;

  constructor(host: DiaryHost) {
    this.host = host;
    $('diary-close').addEventListener('click', () => this.close());
    $('diary-prev').addEventListener('click', () => this.turn(1));
    $('diary-next').addEventListener('click', () => this.turn(-1));
    $('diary-zoom').addEventListener('click', () => ($('diary-zoom').hidden = true));
    // 左右滑也能翻頁
    let from: number | null = null;
    $('diary-book').addEventListener('pointerdown', (e) => (from = e.clientX));
    addEventListener('pointerup', (e) => {
      if (from === null || this.isClosed) return;
      const dx = e.clientX - from;
      from = null;
      if (Math.abs(dx) > 50) this.turn(dx > 0 ? 1 : -1);
    });
  }

  get isClosed(): boolean {
    return $('diary').hidden === true;
  }

  /** 打開到這一天；沒寫的日子就翻到最新一頁 */
  open(day?: number): void {
    const at = this.host.pages().findIndex((p) => p.day === day);
    this.at = Math.max(0, at);
    this.show();
  }

  /** 那時候和現在 */
  compare(): void {
    this.at = null;
    this.show();
  }

  close(): void {
    $('diary').hidden = $('diary-zoom').hidden = true;
  }

  private turn(by: number): void {
    if (this.at === null) return;
    const at = this.at + by;
    if (at < 0 || at >= this.host.pages().length) return;
    this.at = at;
    this.show(by);
  }

  private show(turned = 0): void {
    const pages = this.host.pages();
    if (pages.length === 0) return;
    $('diary').hidden = false;
    $('diary-prev').hidden = this.at === null || this.at >= pages.length - 1;
    $('diary-next').hidden = this.at === null || this.at <= 0;
    const [left, right] = this.at === null ? this.sides(pages) : this.page(pages[this.at]!);
    $('diary-left').replaceChildren(...left);
    $('diary-right').replaceChildren(...right);
    this.fit();
    const book = $('diary-book');
    book.classList.remove('older', 'newer');
    void book.offsetWidth;
    if (turned) book.classList.add(turned > 0 ? 'older' : 'newer');
  }

  /** 字多的那天，行距和字縮小一點，整頁都看得到 */
  private fit(): void {
    const leaf = $('diary-right');
    leaf.classList.remove('tight', 'tiny');
    for (const size of ['tight', 'tiny']) if (leaf.scrollHeight > leaf.clientHeight) leaf.classList.add(size);
  }

  private photo(day: number): DiaryPhoto | undefined {
    return this.host.photos().find((p) => p.day === day);
  }

  /** 貼著紙膠帶的拍立得，點了放大 */
  private polaroid(photo: DiaryPhoto, caption: string): HTMLElement {
    const box = make('button', { className: 'polaroid', ariaLabel: '放大照片' }, make('img', { src: photo.src, alt: caption }), make('span', { textContent: caption }));
    box.style.rotate = `${((photo.day * 37) % 7) - 3}deg`;
    box.addEventListener('click', () => {
      $<HTMLImageElement>('diary-zoom-img').src = photo.src;
      $('diary-zoom-text').textContent = caption;
      $('diary-zoom').hidden = false;
    });
    return box;
  }

  private page(page: DiaryPage): [Node[], Node[]] {
    const photo = this.photo(page.day);
    const { weather, season, festival } = dayInfo(page.day);
    const caption = `第 ${page.day} 天${page.title ? `・${page.title}` : ''}`;
    const note = !photo && page.title ? this.host.photoNote() : null;
    const stamp = make('div', { className: 'stamp' }, make('b', { textContent: page.icon }), make('i', { textContent: SEASONS[season].icon }), make('i', { textContent: festival ? FESTIVALS[festival].icon : WEATHERS[weather].icon }), make('small', { textContent: `第 ${page.day} 天` }));
    return [
      photo ? [this.polaroid(photo, caption)] : [stamp, ...(note ? [make('small', { className: 'note', textContent: note })] : [])],
      [
        make('header', {}, make('h2', { textContent: `第 ${page.day} 天` }), make('small', { textContent: dayText(page.day, page.title) })),
        ...(page.title ? [make('h3', { textContent: `${page.icon} ${page.title}` })] : []),
        ...page.lines.map((line) => make('p', { textContent: line })),
      ],
    ];
  }

  /** 今昔對照：最早有照片的那天和最近有照片的那天 */
  private sides(pages: readonly DiaryPage[]): [Node[], Node[]] {
    const first = pages.at(-1)!;
    const now = pages[0]!;
    const photos = [...this.host.photos()].sort((a, b) => a.day - b.day);
    const old = photos[0];
    const latest = photos.length > 1 ? photos.at(-1) : undefined;
    const side = (label: string, page: DiaryPage, photo: DiaryPhoto | undefined) => [
      make('h3', { className: 'when', textContent: label }),
      photo ? this.polaroid(photo, `第 ${photo.day} 天`) : make('div', { className: 'stamp small' }, make('b', { textContent: page.icon }), make('small', { textContent: `第 ${page.day} 天` })),
      make(
        'ul',
        {},
        make('li', { textContent: `🏠 ${LEVELS[page.shop.level]?.name ?? ''}・${PLACES[page.shop.place as PlaceId]?.name ?? ''}` }),
        make('li', { textContent: `🙋 招待過 ${page.shop.served} 位客人` }),
        make('li', { textContent: `💕 認識 ${page.shop.friends} 位熟客　🐾 寵物 ${page.shop.pets} 隻` }),
      ),
    ];
    return [side(`那時候・第 ${first.day} 天`, first, old), side(`現在・第 ${now.day} 天`, now, latest)];
  }
}
