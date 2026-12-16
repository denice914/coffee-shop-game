import './style.css';
import { describeDevice } from './device.ts';
import { Peer } from './net/peer.ts';
import { PROTOCOL_VERSION, parseMessage, type Message, type Role } from './net/protocol.ts';
import {
  CodecVersionError,
  decodeSdp,
  describeAddress,
  encodeSdp,
  listCandidates,
  type Method,
} from './net/sdp-codec.ts';
import { closeCamera, openCamera, startScan } from './qr/scan.ts';
import { showQr } from './qr/show.ts';
import { clearLog, clock, copyLog, log, mountLog } from './test/log.ts';
import { PING_COUNT, PingTest } from './test/ping.ts';

const CONNECT_TIMEOUT_MS = 30_000;
const SILENCE_MS = 3_000;
const RESUME_CHECK_MS = 10_000;
/** 延遲測試用正數編號，回前景檢查用負數，避免混在一起。 */
let nextCheckId = -1;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const SCREENS = ['home', 'busy', 'qr', 'scan', 'connected', 'error'] as const;

interface Session {
  role: Role;
  testCase: string;
  stun: boolean;
  method: Method;
  peer: Peer;
  stopScan: (() => void) | null;
  codeInfo: string;
  /** 雙方連線資訊都到齊的時間：店長是掃到回覆碼，店員是產生回覆碼。 */
  readyAt: number;
  openedAt: number;
  greeted: boolean;
  lastSeen: number;
  silent: boolean;
  ping: PingTest | null;
  checks: Map<number, () => void>;
  timers: number[];
}

let session: Session | null = null;
let device = '未知裝置';

function show(screen: (typeof SCREENS)[number]): void {
  for (const name of SCREENS) $(`screen-${name}`).hidden = name !== screen;
  $('restart').hidden = screen === 'home';
}

function busy(text: string): void {
  $('busy-text').textContent = text;
  show('busy');
}

function fail(s: Session, text: string): void {
  if (session !== s) return;
  log(`✗ ${text}`);
  log(`★ ${tag(s)} 失敗：${text}`);
  endSession();
  $('error-text').textContent = text;
  show('error');
}

function tag(s: Session): string {
  return `${s.testCase} ${s.role === 'host' ? '店長' : '店員'} STUN${s.stun ? '開' : '關'} 方法${s.method}`;
}

function endSession(): void {
  const s = session;
  session = null;
  if (!s) return;
  s.stopScan?.();
  s.timers.forEach(clearInterval);
  s.peer.close();
}

function send(s: Session, message: Message): boolean {
  return s.peer.send(JSON.stringify(message));
}

const seconds = (ms: number) => (ms / 1000).toFixed(2);

// ---------- 建立連線 ----------

function begin(role: Role): Session {
  endSession();
  const stun = $<HTMLInputElement>('stun').checked;
  const s: Session = {
    role,
    testCase: $<HTMLSelectElement>('case').value,
    stun,
    method: $<HTMLSelectElement>('method').value as Method,
    peer: new Peer(role, stun, {
      onOpen: () => onOpen(s),
      onClose: () => onDisconnected(s, 'DataChannel 關閉'),
      onMessage: (data) => onMessage(s, data),
      onState: (name, state) => onState(s, name, state),
    }),
    stopScan: null,
    codeInfo: '',
    readyAt: 0,
    openedAt: 0,
    greeted: false,
    lastSeen: 0,
    silent: false,
    ping: null,
    checks: new Map(),
    timers: [],
  };
  session = s;
  log(`──── ${tag(s)} 開始 ────`);
  log(`本機：${device}，版本 ${__BUILD_ID__}`);
  void keepAwake();
  return s;
}

async function startHost(): Promise<void> {
  const s = begin('host');
  try {
    busy('正在產生連線碼…');
    if ($<HTMLInputElement>('camera-first').checked) {
      closeCamera(await openCamera());
      log('已先開過一次相機');
    }
    if (session !== s) return;
    const started = performance.now();
    const offer = await s.peer.createOffer();
    if (session !== s) return;
    log(`offer 完成，ICE gathering ${seconds(performance.now() - started)} 秒`);
    await showCode(s, offer);
  } catch (error) {
    fail(s, (error as Error).message);
  }
}

async function startGuest(): Promise<void> {
  const s = begin('guest');
  await scanFor(s, 'offer', async (offer) => {
    busy('正在產生回覆碼…');
    const started = performance.now();
    const answer = await s.peer.createAnswer(offer);
    if (session !== s) return;
    log(`answer 完成，ICE gathering ${seconds(performance.now() - started)} 秒`);
    s.readyAt = performance.now();
    // 很快就連上的話，不要把已連線畫面蓋掉。
    if (!s.openedAt) await showCode(s, answer);
  });
}

async function showCode(s: Session, desc: RTCSessionDescription): Promise<void> {
  const found = listCandidates(desc.sdp).map((c) => `${c.type}/${c.protocol} ${describeAddress(c.address)}`);
  log(`本機 candidate ${found.length} 個：${found.join('、') || '無'}`);

  // 兩種方法都算一次，T7 才有得比較；畫面上只顯示選到的那一種。
  for (const method of ['A', 'B'] as const) {
    try {
      const { text, rawBytes } = await encodeSdp(desc, method);
      if (session !== s) return;
      const info = `方法${method}：QR 內容 ${text.length} 位元組（壓縮後原始 ${rawBytes}）`;
      const { version, modules } = showQr(
        method === s.method ? $<HTMLCanvasElement>('qr') : document.createElement('canvas'),
        text,
      );
      log(`${info}，QR 版本 ${version}（${modules}×${modules}）`);
      if (method === s.method) {
        s.codeInfo = `${text.length} 位元組，QR 版本 ${version}`;
        $('qr-info').textContent = `方法 ${method}，${s.codeInfo}`;
      }
    } catch (error) {
      if (method === s.method) throw error;
      log(`方法${method} 無法計算：${(error as Error).message}`);
    }
  }
  if (session !== s || s.openedAt) return;
  $('qr-title').textContent = s.role === 'host' ? '① 請店員掃這個碼' : '② 請店長按「掃店員的碼」掃這個碼';
  $('scan-answer').hidden = s.role !== 'host';
  show('qr');
}

async function scanFor(
  s: Session,
  wanted: 'offer' | 'answer',
  onFound: (desc: RTCSessionDescriptionInit) => Promise<void>,
): Promise<void> {
  $('scan-title').textContent = wanted === 'offer' ? '對準店長手機上的碼' : '對準店員手機上的碼';
  $('scan-hint').textContent = '';
  show('scan');
  const started = performance.now();
  let rejected = 0;
  const reject = (text: string) => {
    rejected++;
    $('scan-hint').textContent = text;
    log(`掃到但不能用：${text}`);
    return false;
  };
  try {
    const stop = await startScan($<HTMLVideoElement>('video'), async (text) => {
      let found: Awaited<ReturnType<typeof decodeSdp>>;
      try {
        found = await decodeSdp(text);
      } catch (error) {
        if (error instanceof CodecVersionError) {
          fail(s, error.message);
          return true;
        }
        return reject((error as Error).message);
      }
      if (found.desc.type !== wanted) return reject(wanted === 'offer' ? '這是店員的碼' : '這是店長的碼');
      if (session !== s) return true;
      log(
        `掃碼成功：方法${found.method}，${text.length} 位元組，開相機後 ${seconds(performance.now() - started)} 秒，之前掃錯 ${rejected} 次`,
      );
      const remote = listCandidates(found.desc.sdp).map((c) => `${c.type}/${c.protocol} ${describeAddress(c.address)}`);
      log(`對方 candidate ${remote.length} 個：${remote.join('、')}`);
      onFound(found.desc).catch((error: Error) => fail(s, error.message));
      return true;
    });
    if (session === s) s.stopScan = stop;
    else stop();
    log('相機已開啟');
  } catch (error) {
    fail(s, (error as Error).message);
  }
}

async function scanAnswer(): Promise<void> {
  const s = session;
  if (!s) return;
  await scanFor(s, 'answer', async (answer) => {
    busy('連線中…');
    s.readyAt = performance.now();
    s.timers.push(
      window.setTimeout(() => {
        if (session !== s || s.openedAt) return;
        const { iceConnectionState, connectionState } = s.peer.pc;
        fail(s, `${CONNECT_TIMEOUT_MS / 1000} 秒內沒有連上（ICE ${iceConnectionState}，連線 ${connectionState}）`);
      }, CONNECT_TIMEOUT_MS),
    );
    await s.peer.acceptAnswer(answer);
  });
}

// ---------- 連線後 ----------

function onOpen(s: Session): void {
  s.openedAt = s.lastSeen = performance.now();
  log(`DataChannel 已開啟，${s.role === 'host' ? '掃到回覆碼後' : '產生回覆碼後（含店長掃碼時間）'} ${seconds(s.openedAt - s.readyAt)} 秒`);
  send(s, { t: 'hello', protocolVersion: PROTOCOL_VERSION, role: s.role, device });
}

async function onHello(s: Session, hello: Extract<Message, { t: 'hello' }>): Promise<void> {
  if (hello.protocolVersion !== PROTOCOL_VERSION) {
    // 留一點時間讓自己的 hello 送到，對方才會也顯示「請更新」。
    const text = `版本不同，請更新（本機 ${PROTOCOL_VERSION}，對方 ${hello.protocolVersion}）`;
    s.timers.push(window.setTimeout(() => fail(s, text), 500));
    return;
  }
  s.greeted = true;
  $('incoming').textContent = '';
  $('ping-result').textContent = '';
  $('ping').hidden = s.role !== 'guest';
  $<HTMLButtonElement>('ping').disabled = false;
  $('peer-info').textContent = `對方：${hello.device}`;
  setStatus(s, true);
  show('connected');

  s.timers.push(window.setInterval(() => heartbeat(s), 1000));
  let pair = await s.peer.selectedPair();
  if (!pair) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    pair = await s.peer.selectedPair();
  }
  if (session !== s) return;
  const route = pair
    ? `本機 ${pair.local.type}（${describeAddress(pair.local.address)}）↔ 對方 ${pair.remote.type}（${describeAddress(pair.remote.address)}）/${pair.protocol}`
    : 'candidate 讀不到';
  $('peer-info').textContent = `對方：${hello.device}｜${route}`;
  log(`★ ${tag(s)} 成功：${route}，${seconds(s.openedAt - s.readyAt)} 秒，本機的碼 ${s.codeInfo}，對方 ${hello.device}`);
}

function onMessage(s: Session, data: unknown): void {
  s.lastSeen = performance.now();
  const message = parseMessage(data);
  if (!message) return;
  if (message.t === 'hello') {
    void onHello(s, message);
    return;
  }
  // 版本確認前不處理其他訊息。
  if (!s.greeted) return;
  switch (message.t) {
    case 'ping':
      send(s, { t: 'pong', id: message.id });
      break;
    case 'pong':
      if (message.id < 0) s.checks.get(message.id)?.();
      else s.ping?.onPong(message.id);
      break;
    case 'text':
      $('incoming').textContent = `對方：${message.text}`;
      log(`收到文字：${message.text}`);
      break;
  }
}

function heartbeat(s: Session): void {
  send(s, { t: 'beat' });
  const quiet = performance.now() - s.lastSeen;
  if (!s.silent && quiet > SILENCE_MS) {
    s.silent = true;
    log(`超過 ${SILENCE_MS / 1000} 秒沒收到對方訊息`);
    setStatus(s, false, '對方沒有回應');
    const since = s.lastSeen;
    const timer = window.setInterval(() => {
      if (s.lastSeen === since) return;
      clearInterval(timer);
      s.silent = false;
      log(`又收到對方訊息，中間停了約 ${seconds(s.lastSeen - since)} 秒`);
      if (s.peer.isOpen) setStatus(s, true);
    }, 100);
    s.timers.push(timer);
  }
}

function setStatus(s: Session, ok: boolean, reason = ''): void {
  const role = s.role === 'host' ? '店長' : '店員';
  $('status').textContent = ok ? `✅ 已連線（我是${role}）` : `⚠️ ${reason}（${clock().slice(0, 8)}）`;
}

function onState(s: Session, name: string, state: string): void {
  log(`${name}：${state}`);
  if (!s.greeted || name !== 'ICE') return;
  if (state === 'disconnected' || state === 'failed') setStatus(s, false, `ICE ${state}`);
  else if (state === 'connected' && s.peer.isOpen) setStatus(s, true);
}

function onDisconnected(s: Session, reason: string): void {
  log(`✗ 斷線：${reason}`);
  if (s.greeted) setStatus(s, false, `已斷線：${reason}`);
}

async function runPing(): Promise<void> {
  const s = session;
  if (!s || s.ping) return;
  const button = $<HTMLButtonElement>('ping');
  button.disabled = true;
  log(`延遲測試開始：${PING_COUNT} 次`);
  s.ping = new PingTest((id) => send(s, { t: 'ping', id }));
  const r = await s.ping.run((n) => {
    if (session === s) $('ping-result').textContent = `${n}/${PING_COUNT}`;
  });
  s.ping = null;
  if (session !== s) return;
  button.disabled = false;
  const ms = (n: number) => (Number.isFinite(n) ? n.toFixed(1) : '—');
  const text = `平均 ${ms(r.avg)}、中位數 ${ms(r.median)}、p95 ${ms(r.p95)}、最大 ${ms(r.max)} 毫秒，遺失 ${r.lost}/${r.sent}`;
  $('ping-result').textContent = text;
  log(`★ ${tag(s)} 延遲：${text}`);
}

// ---------- 切到背景／鎖螢幕 ----------

let hiddenAt = 0;

document.addEventListener('visibilitychange', async () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    log('切到背景或鎖螢幕');
    return;
  }
  const away = hiddenAt ? (Date.now() - hiddenAt) / 1000 : 0;
  log(`回到前景，離開 ${away.toFixed(1)} 秒`);
  const s = session;
  if (!s) return;
  void keepAwake();
  if (!s.greeted) return;
  const id = nextCheckId--;
  const started = performance.now();
  const alive = await new Promise<boolean>((resolve) => {
    s.checks.set(id, () => resolve(true));
    setTimeout(() => resolve(false), RESUME_CHECK_MS);
    if (!send(s, { t: 'ping', id })) resolve(false);
  });
  s.checks.delete(id);
  if (session !== s) return;
  log(
    `★ ${tag(s)} 離開 ${away.toFixed(1)} 秒後回來：` +
      (alive ? `連線還在，${seconds(performance.now() - started)} 秒收到回應` : `連線沒有回應（ICE ${s.peer.pc.iceConnectionState}）`),
  );
});

/** 測試時不要讓螢幕自動變暗；手動鎖螢幕不受影響。 */
async function keepAwake(): Promise<void> {
  try {
    await navigator.wakeLock?.request('screen');
  } catch {
    // 不支援或省電模式，不影響測試。
  }
}

// ---------- 啟動 ----------

mountLog($('log'));
$('be-host').addEventListener('click', () => void startHost());
$('be-guest').addEventListener('click', () => void startGuest());
$('scan-answer').addEventListener('click', () => void scanAnswer());
$('ping').addEventListener('click', () => void runPing());
$('restart').addEventListener('click', () => {
  if (session) log('使用者按了重新開始');
  endSession();
  show('home');
});
$('text-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $<HTMLInputElement>('text');
  if (!session || !input.value) return;
  const ok = send(session, { t: 'text', text: input.value });
  log(`${ok ? '送出' : '送不出去'}文字：${input.value}`);
  if (ok) input.value = '';
});
$('copy').addEventListener('click', async () => {
  const button = $('copy');
  button.textContent = (await copyLog()) ? '已複製' : '複製失敗，請長按選取';
  setTimeout(() => (button.textContent = '複製全部紀錄'), 2000);
});
$('clear').addEventListener('click', () => {
  if (confirm('清除全部紀錄？')) clearLog();
});

// 各項測試的固定設定，選了就自動套用，也可以再手動改。
$('case').addEventListener('change', () => {
  const value = $<HTMLSelectElement>('case').value;
  if (/^T[1-4]$/.test(value)) $<HTMLInputElement>('stun').checked = value === 'T3' || value === 'T4';
});

show('home');
void describeDevice().then((text) => {
  device = text;
  $('about').textContent = `${device}｜版本 ${__BUILD_ID__}`;
});
