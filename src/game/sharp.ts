// 畫面要畫多細：先用螢幕本來的細緻度；真的跑不動才畫粗一點，順了再試著變回來。
// 省電模式會把畫面固定在一秒 30 格，這時畫粗也不會變快，所以要先試過、有變快才留著。

/** 最多畫到螢幕的幾倍 */
const FINEST = 3;
/** 跑不動時依序退到這幾級 */
const COARSER = [2, 1.5, 1];
/** 平均一格超過這麼久算慢、低於這麼久算很順（秒） */
const SLOW = 1 / 36;
const SMOOTH = 1 / 50;
/** 比這慢就算有點吃力，街上的人先少一點；比 RELAXED 快一陣子才加回來，每加回來一次就等久一點 */
const TIGHT = 1 / 50;
const RELAXED = 1 / 56;
const REST_SECONDS = 20;
/** 每量一次要多久；正在試的時候量快一點，才不會糊太久 */
const LOOK_SECONDS = 1.5;
const TRY_SECONDS = 0.7;
/** 換完細緻度先等一下再量 */
const SETTLE_SECONDS = 0.3;
/** 順了多久才試著變細 */
const CLIMB_SECONDS = 15;

/** 螢幕本來的細緻度，字和泡泡一律用這個 */
export const finest = (): number => Math.min(window.devicePixelRatio || 1, FINEST);

export class Sharpness {
  private readonly levels: number[];
  private at = 0;
  private settle = SETTLE_SECONDS;
  private time = 0;
  private frames = 0;
  private slowLooks = 0;
  private smooth = 0;
  /** 正在試著畫粗：從哪一級開始、那時一格多久 */
  private trial: { at: number; avg: number } | null = null;
  /** 試過了，畫粗也不會變快時的一格多久 */
  private capped = 0;
  /** 有點吃力：連續量到幾次、現在是不是、輕鬆了多久、要輕鬆多久才算好 */
  private tightLooks = 0;
  private tight = false;
  private relaxed = 0;
  private rest = REST_SECONDS;
  /** 每一級跑不動過幾次；兩次就不再試 */
  private readonly failed: number[];

  constructor(top: number) {
    this.levels = [top, ...COARSER.filter((level) => level < top - 0.2)];
    this.failed = this.levels.map(() => 0);
  }

  get ratio(): number {
    return this.levels[this.at]!;
  }

  /** 手機現在多吃力：0 很順、1 有點慢、2 已經畫粗了。街上的行人照這個變少 */
  get strain(): 0 | 1 | 2 {
    return this.at > 0 || this.trial ? 2 : this.tight || this.capped > 0 ? 1 : 0;
  }

  /** 每一格叫一次；要換細緻度時回傳 true */
  tick(dt: number): boolean {
    // 載入或切換畫面時頓一下不算
    if (dt <= 0 || dt >= 0.1) return false;
    if (this.settle > 0) {
      this.settle -= dt;
      return false;
    }
    this.time += dt;
    this.frames++;
    if (this.time < (this.trial ? TRY_SECONDS : LOOK_SECONDS)) return false;
    const avg = this.time / this.frames;
    const before = this.at;
    this.judge(avg, this.time);
    this.time = this.frames = 0;
    if (this.at === before) return false;
    this.settle = SETTLE_SECONDS;
    return true;
  }

  private feel(avg: number, seconds: number): void {
    this.tightLooks = avg > TIGHT ? this.tightLooks + 1 : 0;
    this.relaxed = avg < RELAXED ? this.relaxed + seconds : 0;
    if (this.tightLooks >= 2) this.tight = true;
    else if ((this.tight || this.capped > 0) && this.relaxed > this.rest) {
      this.tight = false;
      this.capped = 0;
      this.rest *= 3;
    }
  }

  private judge(avg: number, seconds: number): void {
    const last = this.levels.length - 1;
    const { trial } = this;
    if (trial) {
      if (avg < trial.avg * 0.85) {
        // 真的有變快，就留在這一級
        this.failed[trial.at]!++;
        this.trial = null;
      } else if (this.at < last) this.at++;
      else {
        this.at = trial.at;
        this.capped = trial.avg;
        this.trial = null;
      }
      return;
    }
    this.feel(avg, seconds);
    const slow = avg > SLOW && avg > this.capped * 1.25;
    this.slowLooks = slow ? this.slowLooks + 1 : 0;
    if (this.slowLooks >= 2 && this.at < last) {
      this.slowLooks = 0;
      this.trial = { at: this.at, avg };
      this.at++;
      return;
    }
    this.smooth = avg < SMOOTH ? this.smooth + seconds : 0;
    if (this.smooth < CLIMB_SECONDS || this.at === 0 || this.failed[this.at - 1]! >= 2) return;
    this.smooth = 0;
    this.at--;
  }
}
