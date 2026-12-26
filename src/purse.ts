// 收錢的樣子：金幣從客人那裡飛進左上角的錢包，數字跟著滾上去。只影響畫面，錢早就算好了。
const $ = (id: string) => document.getElementById(id)!;

const FLY_MS = 620;
/** 同時最多飛幾枚，客人一起結帳時手機才不會卡 */
const MOST_COINS = 24;

let flying = 0;
/** 還在飛、還沒算進數字的金額 */
let pending = 0;
let shown: number | null = null;

/** 從畫面上的某一點飛幾枚金幣到錢包 */
export function flyCoins(from: { x: number; y: number }, amount: number): void {
  const box = $('coins').getBoundingClientRect();
  if (box.width === 0 || flying >= MOST_COINS) return;
  const count = Math.min(MOST_COINS - flying, amount >= 300 ? 8 : amount >= 120 ? 5 : 3);
  const to = { x: box.left + 22, y: box.top + box.height / 2 };
  pending += amount;
  for (let i = 0; i < count; i++) {
    const coin = Object.assign(document.createElement('span'), { className: 'coin', textContent: '🪙' });
    document.body.append(coin);
    flying++;
    const start = { x: from.x + (Math.random() - 0.5) * 34, y: from.y + (Math.random() - 0.5) * 20 };
    // 先往上拋一下，再彎進錢包
    const top = { x: start.x + (to.x - start.x) * 0.25 + (Math.random() - 0.5) * 60, y: Math.min(start.y, to.y) + (start.y - to.y) * 0.45 - 40 };
    const at = ({ x, y }: { x: number; y: number }, scale: number) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
    const flight = coin.animate(
      [
        { transform: at(start, 0.2), offset: 0, easing: 'ease-out' },
        { transform: at({ x: start.x, y: start.y - 26 }, 1.15), offset: 0.22, easing: 'ease-in-out' },
        { transform: at(top, 1), offset: 0.55, easing: 'ease-in' },
        { transform: at(to, 0.7), offset: 1 },
      ],
      { duration: FLY_MS + i * 70, delay: i * 45, fill: 'both' },
    );
    const land = () => {
      coin.remove();
      flying--;
      if (i > 0) return;
      pending = Math.max(0, pending - amount);
      const pill = $('coins');
      pill.classList.remove('bump');
      void pill.offsetWidth;
      pill.classList.add('bump');
    };
    flight.finished.then(land, land);
  }
}

/** 錢包現在要顯示的數字：一點一點滾到真正的金額 */
export function rolling(total: number, dt: number): number {
  if (shown === null) return (shown = total);
  // 還在飛的錢先不算；花錢時馬上往下滾
  const target = total > shown ? Math.max(shown, total - pending) : total;
  const step = (target - shown) * Math.min(1, dt * 9);
  shown = Math.abs(target - shown) < 1.5 ? target : shown + Math.sign(step) * Math.max(1, Math.abs(step));
  return Math.round(shown);
}

/** 錢包收起來了（回首頁、換一間店）：下次直接顯示那時候的金額 */
export function emptyPurse(): void {
  // 還在飛的金幣也收掉，不要留在別的畫面上
  if (flying > 0) for (const coin of document.querySelectorAll('.coin')) for (const flight of coin.getAnimations()) flight.finish();
  shown = null;
  pending = 0;
}
