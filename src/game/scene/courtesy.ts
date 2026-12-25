// 走路時互相讓路：先看接下來一秒會不會碰到，會的話提早往旁邊走一點，禮讓的那位也慢一步。
// 只改畫面上站的位置，不影響規則裡走到哪、花多久。
import { isFree, type Nav } from '../nav.ts';
import type { Point } from '../layout.ts';

export interface Body extends Point {
  /** 畫面上讓開了多少 */
  push: Point;
  /** 走路的方向和速度（一秒幾格） */
  speed: Point;
  /** 坐著的人不動，也不用讓 */
  free: boolean;
  /** 身體多寬 */
  size: number;
  /** 數字大的先走，小的慢一步 */
  rank: number;
  /** 正在讓路給誰；頭會看過去 */
  glance: { at: Point; until: number } | null;
}
/** 不會自己讓開、但要繞過的東西：寵物、吧台走出來的店員 */
export interface Hurdle extends Point {
  size: number;
}

/** 提早幾秒開始讓 */
const AHEAD = 1.1;
/** 兩個人中間最少留這麼寬 */
const GAP = 0.62;
/** 最多讓開多少、最多慢多少 */
const MOST = 0.46;
const LAG = 0.2;

const length = (p: Point): number => Math.hypot(p.x, p.y);

/** 記下走路的速度；規則一秒算 30 次、畫面更快，所以取平均 */
export function track(body: Body, dx: number, dy: number, dt: number): void {
  if (dt <= 0) return;
  // 剛出現或搬家時跳了一大段，不算走路
  const jumped = Math.hypot(dx, dy) > 1.5;
  const k = Math.min(1, dt * 16);
  body.speed.x += ((jumped ? 0 : dx / dt) - body.speed.x) * k;
  body.speed.y += ((jumped ? 0 : dy / dt) - body.speed.y) * k;
}

export function giveWay(bodies: readonly Body[], hurdles: readonly Hurdle[], nav: Nav, time: number, dt: number): void {
  const k = 1 - Math.exp(-dt * 7);
  for (const me of bodies) {
    const want = { x: 0, y: 0 };
    if (me.free) {
      const pace = length(me.speed);
      const moving = pace > 0.5;
      const way = moving ? { x: me.speed.x / pace, y: me.speed.y / pace } : { x: 0, y: 0 };
      let slow = 0;
      const meet = (other: Point & { size: number }, them: Body | null): void => {
        const speed = them?.speed ?? { x: 0, y: 0 };
        const between = { x: other.x - me.x, y: other.y - me.y };
        const now = length(between);
        const need = GAP * ((me.size + other.size) / 2);
        if (now > need + (pace + length(speed)) * AHEAD) return;
        const closing = { x: me.speed.x - speed.x, y: me.speed.y - speed.y };
        const fast = length(closing);
        const first = me.rank > (them?.rank ?? 0) ? 1 : -1;
        // 照現在的走法，什麼時候最靠近、那時差多少
        const when = fast < 0.45 ? 0 : Math.max(0, Math.min(AHEAD, (between.x * closing.x + between.y * closing.y) / fast ** 2));
        const miss = { x: between.x - closing.x * when, y: between.y - closing.y * when };
        const near = length(miss);
        if (near >= need) return;
        const much = (need - near) * (them?.free ? 0.55 : 1) * (1 - (when / AHEAD) * 0.45);
        // 往哪邊讓：對方看我的方向剛好相反，所以兩個人一定是往兩邊分開；正面碰到時就是各自靠右
        let aside: Point;
        if (fast >= 0.45) {
          const right = { x: -closing.y / fast, y: closing.x / fast };
          const across = miss.x * right.x + miss.y * right.y;
          const to = Math.abs(across) < 0.05 ? 1 : -Math.sign(across);
          aside = { x: right.x * to, y: right.y * to };
        } else if (moving) aside = { x: -way.y * first, y: way.x * first };
        else aside = near > 0.05 ? { x: -miss.x / near, y: -miss.y / near } : { x: first, y: 0 };
        want.x += aside.x * much;
        want.y += aside.y * much;
        if (!moving || !them || when > 0.8) return;
        if (when > 0 && first < 0 && length(them.speed) > 0.5) slow = Math.max(slow, LAG * (1 - near / need));
        if (now < 1.7) me.glance = { at: { x: other.x, y: other.y }, until: time + 0.35 };
      };
      for (const other of bodies) if (other !== me && other.free) meet(other, other);
      for (const h of hurdles) if (h !== (me as Point)) meet(h, null);
      want.x -= way.x * slow;
      want.y -= way.y * slow;
      const most = length(want);
      if (most > MOST) [want.x, want.y] = [(want.x / most) * MOST, (want.y / most) * MOST];
      // 讓開的地方有家具就少讓一點；本來就貼著家具的時候不管
      if (most > 0.02 && isFree(nav, me)) {
        let share = 1;
        while (share > 0.1 && !isFree(nav, { x: me.x + want.x * share, y: me.y + want.y * share })) share -= 0.25;
        want.x *= Math.max(0, share);
        want.y *= Math.max(0, share);
      }
    }
    me.push.x += (want.x - me.push.x) * k;
    me.push.y += (want.y - me.push.y) * k;
  }
}
