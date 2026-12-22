// 故事演出的字幕和翻頁：畫面變暗 → 舞台搭好 → 一拍一句字幕 → 演完回到原本的畫面。
// 雙人模式由店長的手機決定演到哪一拍，朋友的手機照著演；兩邊點畫面都能翻到下一句。
import { sceneOf, type Beat, type Programme, type Sound } from './game/scenes.ts';
import type { GameState } from './game/sim.ts';
import type { View } from './game/view.ts';

export interface StageplayHost {
  view: View;
  state(): GameState;
  /** 雙人：把演到哪裡告訴朋友；beat 是 -1 代表演完了 */
  send(programme: Programme, beat: number): void;
  /** 朋友點了畫面：請店長翻下一句或跳過 */
  ask(skip: boolean): void;
  photo(programme: Programme, src: string): void;
  sound(sound: Sound): void;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
/** 變暗、變亮各幾秒（和 style.css 的 #fade 一樣） */
const FADE = 0.32;
/** 人物下載太久就先演 */
const LOAD_LIMIT = 5;
/** 走到定位後，過多久按下快門 */
const SHUTTER = 1.35;
/** 照片的寬和寬高比 */
const PHOTO_WIDTH = 480;
const PHOTO_ASPECT = 1.5;

type Phase = 'off' | 'dim' | 'load' | 'play' | 'snap' | 'out';

export class Stageplay {
  private readonly host: StageplayHost;
  /** 照店長的手機演（朋友的手機）；自己重看時不用 */
  private isGuest = false;
  private phase: Phase = 'off';
  private clock = 0;
  private queue: Programme[] = [];
  private beats: Beat[] = [];
  private beat = 0;
  /** 朋友的手機：店長已經演到哪一拍 */
  private want = 0;
  private left = 0;
  /** 站定之後過了幾秒 */
  private still = 0;
  private taken = false;
  private ready = false;
  private done: () => void = () => {};

  constructor(host: StageplayHost) {
    this.host = host;
    $('scene').addEventListener('click', () => this.tap());
    $('scene-skip').addEventListener('click', (event) => {
      event.stopPropagation();
      if (this.isGuest) this.host.ask(true);
      else this.skip();
    });
  }

  get isOn(): boolean {
    return this.phase !== 'off';
  }

  /** 演這幾齣，全部演完呼叫 done */
  play(list: Programme[], done: () => void): void {
    if (list.length === 0) return done();
    this.isGuest = false;
    this.queue = [...list];
    this.done = done;
    this.dim();
  }

  /** 朋友的手機：跟著店長演到這一拍；全部演完呼叫 done */
  follow(programme: Programme, beat: number, done: () => void): void {
    this.isGuest = true;
    this.done = done;
    this.want = beat;
    if (beat < 0) {
      if (this.isOn && this.phase !== 'out') this.leave();
      return;
    }
    const same = this.isOn && this.phase !== 'out' && JSON.stringify(this.queue[0]) === JSON.stringify(programme);
    if (!same) {
      this.queue = [programme];
      this.dim();
    } else if (this.phase === 'play' && beat !== this.beat) this.show(beat);
  }

  /** 朋友斷線又連回來時，再說一次演到哪裡 */
  repeat(): void {
    if (this.phase === 'play' && this.queue[0]) this.host.send(this.queue[0], this.beat);
  }

  /** 朋友點了畫面 */
  asked(skip: boolean): void {
    if (skip) this.skip();
    else this.tap();
  }

  /** 馬上收掉（換到別的畫面） */
  stop(): void {
    if (!this.isOn) return;
    this.phase = 'off';
    this.queue = [];
    this.host.view.closeScene();
    $('fade').classList.remove('on');
  }

  update(dt: number): void {
    if (!this.isOn) return;
    this.clock += dt;
    switch (this.phase) {
      case 'dim':
        if (this.clock >= FADE) this.open();
        break;
      case 'load':
        if ((this.ready && this.clock > 0.2) || this.clock > LOAD_LIMIT) {
          this.phase = 'play';
          this.show(this.isGuest ? Math.max(0, this.want) : 0);
          $('fade').classList.remove('on');
        }
        break;
      case 'play': {
        this.left -= dt;
        if (this.host.view.sceneSettled) this.still += dt;
        if (this.beats[this.beat]!.photo && !this.taken && this.still >= SHUTTER) this.snap(true);
        if (!this.isGuest && this.left <= 0 && this.still > 1.1) this.next();
        break;
      }
      case 'snap':
        // 跳過時畫面已經暗了，等大家擺好姿勢再拍
        if (this.clock < FADE + 0.4) break;
        this.snap(false);
        this.leave();
        break;
      case 'out':
        if (this.clock >= FADE) this.finish();
        break;
    }
  }

  private dim(): void {
    this.phase = 'dim';
    this.clock = 0;
    $('fade').classList.add('on');
  }

  private open(): void {
    const programme = this.queue[0]!;
    const scene = sceneOf(programme);
    this.beats = scene.beats;
    this.taken = this.ready = false;
    this.beat = -1;
    this.phase = 'load';
    this.clock = 0;
    $('scene-title').textContent = `${scene.icon} ${scene.title}`;
    $('scene-text').textContent = '';
    void this.host.view.openScene(programme, this.host.state()).then(() => (this.ready = true));
  }

  private show(beat: number): void {
    const at = this.beats[beat];
    if (!at) return;
    // 朋友晚一步進來時，前面幾拍的道具也要擺好
    for (let i = this.beat + 1; i < beat; i++) this.host.view.cueScene(this.beats[i]!);
    this.beat = beat;
    this.still = 0;
    this.left = Math.max(at.seconds ?? 0, 1.4 + at.text.length * 0.11);
    this.host.view.cueScene(at);
    $('scene-text').textContent = at.text;
    const caption = $('scene-caption');
    caption.classList.remove('in');
    void caption.offsetWidth;
    caption.classList.add('in');
    if (at.sound) this.host.sound(at.sound);
    if (!this.isGuest) this.host.send(this.queue[0]!, beat);
  }

  private tap(): void {
    if (this.phase !== 'play') return;
    if (this.isGuest) return this.host.ask(false);
    // 剛換句子時不算，免得連點兩下跳過一句
    if (this.still < 0.25 && this.left > 0 && !this.host.view.sceneSettled) return this.host.view.settleScene();
    if (this.still < 0.3) return;
    if (this.beats[this.beat]!.photo && !this.taken) {
      this.host.view.settleScene();
      this.still = SHUTTER;
      return;
    }
    this.next();
  }

  private next(): void {
    if (this.beat + 1 < this.beats.length) this.show(this.beat + 1);
    else this.leave();
  }

  private skip(): void {
    if (this.phase !== 'play') return;
    const at = this.beats.findIndex((b) => b.photo);
    if (at < 0 || this.taken) return this.leave();
    // 跳過也要留下大合照：把後面的道具和位置擺好再拍
    for (let i = this.beat + 1; i <= at; i++) this.host.view.cueScene(this.beats[i]!);
    this.beat = at;
    this.host.view.settleScene();
    this.phase = 'snap';
    this.clock = 0;
    $('fade').classList.add('on');
  }

  private snap(flash: boolean): void {
    this.taken = true;
    if (!this.isGuest) this.host.photo(this.queue[0]!, this.host.view.scenePhoto(PHOTO_WIDTH, PHOTO_ASPECT, this.queue[0]!.kind === 'photo'));
    if (!flash) return;
    this.host.sound('shutter');
    const light = $('scene-flash');
    light.classList.remove('on');
    void light.offsetWidth;
    light.classList.add('on');
  }

  private leave(): void {
    if (!this.isGuest && this.queue.length === 1) this.host.send(this.queue[0]!, -1);
    this.phase = 'out';
    this.clock = 0;
    $('fade').classList.add('on');
  }

  private finish(): void {
    this.host.view.closeScene();
    this.queue.shift();
    if (this.queue.length > 0) return this.open();
    this.phase = 'off';
    const { done } = this;
    done();
    $('fade').classList.remove('on');
  }
}
