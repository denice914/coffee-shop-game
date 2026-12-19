// 雙人模式的連線：店長出示 QR 碼、店員掃描後出示回覆的碼、店長再掃回來，兩支手機就連上了。
// 實測（docs/p0-report.md）：開熱點時一定要用 STUN，只用壓縮方法 A；切到背景約 10 秒就會斷，所以斷線後要能重新掃碼接回。
import { describeDevice } from './device.ts';
import { Peer } from './net/peer.ts';
import { PROTOCOL_VERSION, parseMessage, type Message, type Role } from './net/protocol.ts';
import { decodeSdp, encodeSdp } from './net/sdp-codec.ts';

/** 等 STUN 找位址最多幾毫秒 */
const GATHER_MS = 3000;
/** 掃到回覆碼後幾秒還沒連上就算失敗 */
const CONNECT_MS = 25_000;
/** 幾秒沒收到對方任何訊息就當作斷線 */
const SILENCE_MS = 9000;

export interface CoopHooks {
  /** 打完招呼、版本相同，可以開始玩了 */
  onConnected(): void;
  /** 連上之後斷掉了 */
  onLost(): void;
  onMessage(message: Message): void;
  /** 打招呼時附上的資料（店員的人物造型） */
  helloLook(): unknown;
  /** 這支手機的代號（店員送給店長，用來分開每位朋友的店） */
  helloId(): string | undefined;
  /** 收到對方的招呼；回傳文字就是拒絕連線的原因 */
  onHello(hello: Extract<Message, { t: 'hello' }>): string | null;
  /** 使用者按了「離開雙人模式」 */
  onLeave(): void;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export class Coop {
  readonly role: Role;
  connected = false;
  private peer: Peer | null = null;
  private stopScan: (() => void) | null = null;
  private timer = 0;
  private heard = 0;
  private device = '';
  private readonly hooks: CoopHooks;
  private wakeLock: { release(): Promise<void> } | null = null;
  private note = '';
  /** 最後出示的碼、正在等的掃描（測試用：不用相機也能把碼餵進去） */
  code = '';
  private pendingCode: ((text: string) => Promise<void>) | null = null;

  constructor(role: Role, hooks: CoopHooks) {
    this.role = role;
    this.hooks = hooks;
    void describeDevice().then((text) => (this.device = text));
    $('link-scan').addEventListener('click', () => void this.scanAnswer());
    $('link-retry').addEventListener('click', () => void this.open());
    $('link-leave').addEventListener('click', () => {
      this.close();
      this.hooks.onLeave();
    });
    // 每秒檢查一次：太久沒聽到對方就當作斷線；店員順便報平安。
    setInterval(() => {
      if (!this.connected) return;
      if (performance.now() - this.heard > SILENCE_MS) return this.lose();
      if (this.role === 'guest') this.send({ t: 'beat' });
    }, 1000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.connected) void this.keepAwake();
    });
  }

  /** 打開連線畫面，從頭開始配對；note 會加在說明前面 */
  async open(note = ''): Promise<void> {
    this.reset();
    this.note = note;
    $('link').hidden = false;
    $('link-title').textContent = this.role === 'host' ? '👫 雙人：我開店' : '👫 加入朋友的店';
    $('link-retry').hidden = true;
    if (this.role === 'guest') return this.scanOffer();
    this.say('正在產生連線碼…');
    try {
      const peer = this.makePeer();
      const offer = await peer.createOffer();
      if (peer !== this.peer) return;
      this.showCode((await encodeSdp(offer, 'A')).text);
      this.say('① 請朋友在首頁按「加入朋友的店」，掃這個碼。\n② 朋友的手機出現新的碼後，按下面的按鈕掃它。');
      $('link-scan').hidden = false;
    } catch (error) {
      this.fail(`產生連線碼失敗：${(error as Error).message}`);
    }
  }

  send(message: Message): void {
    if (this.connected) this.peer?.send(JSON.stringify(message));
  }

  close(): void {
    this.reset();
    $('link').hidden = true;
  }

  // ---------- 配對 ----------

  private makePeer(): Peer {
    const peer: Peer = new Peer(this.role, true, {
      onOpen: () => {
        if (peer !== this.peer) return;
        this.heard = performance.now();
        peer.send(JSON.stringify({ t: 'hello', protocolVersion: PROTOCOL_VERSION, role: this.role, device: this.device, build: __BUILD_ID__, look: this.hooks.helloLook(), id: this.hooks.helloId() } satisfies Message));
      },
      onClose: () => peer === this.peer && this.lose(),
      onMessage: (data) => peer === this.peer && this.receive(data),
      onState: (name, state) => {
        if (peer === this.peer && name === '連線' && state === 'failed') this.lose();
      },
    }, GATHER_MS);
    this.peer = peer;
    return peer;
  }

  /** 店員：掃店長的碼，再出示自己的回覆碼 */
  private async scanOffer(): Promise<void> {
    this.say(`${this.note}請掃店長手機上的 QR 碼`);
    await this.scan(async (text) => {
      const { desc } = await decodeSdp(text);
      if (desc.type !== 'offer') throw new Error('這是店員的碼，請掃店長手機上的碼');
      this.say('正在產生回覆的碼…');
      const peer = this.makePeer();
      const answer = await peer.createAnswer(desc);
      if (peer !== this.peer) return;
      this.showCode((await encodeSdp(answer, 'A')).text);
      this.say('請店長按「掃朋友的碼」，掃這個碼。');
      this.waitConnect();
    });
  }

  /** 店長：掃店員的回覆碼 */
  private async scanAnswer(): Promise<void> {
    $('link-scan').hidden = true;
    this.say('請掃朋友手機上的新 QR 碼');
    await this.scan(async (text) => {
      const { desc } = await decodeSdp(text);
      if (desc.type !== 'answer') throw new Error('這是店長的碼，請掃朋友手機上「回覆」的碼');
      this.say('連線中…');
      await this.peer!.acceptAnswer(desc);
      this.waitConnect();
    });
  }

  /** 測試用：當作相機掃到這段文字 */
  async feed(text: string): Promise<void> {
    const onCode = this.pendingCode;
    if (!onCode) return;
    this.stopCamera();
    await onCode(text);
  }

  private async scan(onCode: (text: string) => Promise<void>): Promise<void> {
    this.pendingCode = onCode;
    const video = $<HTMLVideoElement>('link-video');
    $<HTMLCanvasElement>('link-qr').hidden = true;
    video.hidden = false;
    try {
      // 掃描和畫 QR 碼的套件只有雙人模式用得到，用到時才下載。
      const { startScan } = await import('./qr/scan.ts');
      this.stopScan = await startScan(video, async (text) => {
        try {
          await onCode(text);
          this.stopCamera();
          return true;
        } catch (error) {
          this.say(`${(error as Error).message}，請再掃一次`);
          return false;
        }
      });
    } catch (error) {
      this.fail((error as Error).message);
    }
  }

  private waitConnect(): void {
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      if (!this.connected) this.fail('連不上。請確認兩支手機都有網路（開熱點的那支要開行動數據），再試一次。');
    }, CONNECT_MS);
  }

  private receive(data: unknown): void {
    const message = parseMessage(data);
    if (!message) return;
    this.heard = performance.now();
    if (message.t === 'hello') return this.greet(message);
    if (this.connected) this.hooks.onMessage(message);
  }

  private greet(hello: Extract<Message, { t: 'hello' }>): void {
    if (hello.protocolVersion !== PROTOCOL_VERSION || hello.build !== __BUILD_ID__) {
      this.fail('兩支手機的遊戲版本不一樣。請兩支都關掉網頁重新打開（或下拉重新整理）再連一次。');
      return;
    }
    const refused = this.hooks.onHello(hello);
    if (refused) {
      this.fail(refused);
      return;
    }
    clearTimeout(this.timer);
    this.connected = true;
    $('link').hidden = true;
    void this.keepAwake();
    this.hooks.onConnected();
  }

  private lose(): void {
    if (!this.connected) return;
    this.connected = false;
    this.peer?.close();
    this.peer = null;
    void this.wakeLock?.release().catch(() => {});
    this.wakeLock = null;
    this.hooks.onLost();
  }

  /** 營業中不讓螢幕自動關掉（關掉約 10 秒就會斷線） */
  private async keepAwake(): Promise<void> {
    try {
      const lock = (navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock;
      this.wakeLock = (await lock?.request('screen')) ?? null;
    } catch {
      // 不支援或被拒絕都沒關係
    }
  }

  // ---------- 畫面 ----------

  private showCode(text: string): void {
    const canvas = $<HTMLCanvasElement>('link-qr');
    void import('./qr/show.ts').then(({ showQr }) => showQr(canvas, text));
    this.code = text;
    canvas.hidden = false;
    $('link-video').hidden = true;
  }

  private say(text: string): void {
    $('link-text').textContent = text;
  }

  private fail(text: string): void {
    this.reset();
    this.say(text);
    $('link-retry').hidden = false;
  }

  private stopCamera(): void {
    this.pendingCode = null;
    this.stopScan?.();
    this.stopScan = null;
    $('link-video').hidden = true;
  }

  private reset(): void {
    clearTimeout(this.timer);
    this.stopCamera();
    this.connected = false;
    this.peer?.close();
    this.peer = null;
    $('link-scan').hidden = true;
    $<HTMLCanvasElement>('link-qr').hidden = true;
  }
}
