// 把 WebRTC 的連線資訊（SDP）壓成短字串放進 QR 碼，再還原回來。
//
// 方法 A：只抽必要欄位，編成二進位再轉 base45（全是 QR「英數模式」的字元，最省空間）。
// 方法 B：整份 SDP 用 deflate-raw 壓縮再轉 base64url。
//
// 字串開頭是 "CA1" 或 "CB1"：C = 咖啡店、A/B = 方法、1 = 編碼版本。

export type Method = 'A' | 'B';

export interface EncodedSdp {
  text: string;
  /** 壓縮後、轉成文字前的位元組數 */
  rawBytes: number;
}

export class CodecVersionError extends Error {}

const CODEC_VERSION = 1;

export async function encodeSdp(desc: RTCSessionDescriptionInit, method: Method): Promise<EncodedSdp> {
  const sdp = desc.sdp ?? '';
  if (desc.type !== 'offer' && desc.type !== 'answer') throw new Error(`不支援的類型 ${desc.type}`);
  const raw = method === 'A' ? packSdp(desc.type, sdp) : await deflate((desc.type === 'offer' ? 'o' : 'a') + sdp);
  const body = method === 'A' ? base45Encode(raw) : base64urlEncode(raw);
  return { text: `C${method}${CODEC_VERSION}${body}`, rawBytes: raw.length };
}

export async function decodeSdp(
  text: string,
): Promise<{ method: Method; desc: { type: 'offer' | 'answer'; sdp: string } }> {
  const match = /^C([AB])(\d)([\s\S]+)$/.exec(text);
  if (!match) throw new Error('這不是咖啡店的連線碼');
  const method = match[1] as Method;
  if (Number(match[2]) !== CODEC_VERSION) throw new CodecVersionError('連線碼版本不同，請更新');
  if (method === 'A') return { method, desc: unpackSdp(base45Decode(match[3]!)) };
  if (typeof DecompressionStream === 'undefined') throw new Error('這個瀏覽器不支援方法 B，請改用方法 A');
  const plain = await inflate(base64urlDecode(match[3]!)).catch(() => '');
  const kind = plain[0];
  if (kind !== 'o' && kind !== 'a') throw new Error('連線碼內容不完整');
  return { method, desc: { type: kind === 'o' ? 'offer' : 'answer', sdp: plain.slice(1) } };
}

// ---------- 方法 A ----------
// 位元組排列：
//   [flags] bit0 = answer, bit1-2 = setup
//   [ufrag 長度][ufrag，每字 6 bit][pwd 長度][pwd，每字 6 bit]
//   [fingerprint 32 bytes]
//   每個 candidate：[flags] bit0-1 類型, bit2-3 位址格式；[位址][port 2 bytes]

const SETUPS = ['actpass', 'active', 'passive'] as const;
const TYPES = ['host', 'srflx', 'prflx', 'relay'] as const;
const TYPE_PREFERENCE = [126, 100, 110, 0] as const;
const ICE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const ADDR_IPV4 = 0;
const ADDR_IPV6 = 1;
const ADDR_MDNS = 2;
const ADDR_OTHER = 3;

function packSdp(type: 'offer' | 'answer', sdp: string): Uint8Array {
  const attr = (name: string): string => {
    const found = new RegExp(`^a=${name}:(.+)$`, 'm').exec(sdp);
    if (!found) throw new Error(`SDP 缺少 ${name}`);
    return found[1]!.trim();
  };

  const setup = SETUPS.indexOf(attr('setup') as (typeof SETUPS)[number]);
  if (setup < 0) throw new Error('不認得的 setup 角色');
  if (attr('mid') !== '0') throw new Error('mid 不是 0，方法 A 不支援');
  const [algorithm, digest] = attr('fingerprint').split(/\s+/);
  const fingerprint = (digest ?? '').split(':').map((hex) => parseInt(hex, 16));
  if (algorithm?.toLowerCase() !== 'sha-256' || fingerprint.length !== 32) throw new Error('fingerprint 不是 sha-256');

  const out: number[] = [(type === 'answer' ? 1 : 0) | (setup << 1)];
  packIceString(out, attr('ice-ufrag'));
  packIceString(out, attr('ice-pwd'));
  out.push(...fingerprint);

  let count = 0;
  for (const c of listCandidates(sdp)) {
    // TCP candidate 在兩支手機的瀏覽器之間用不到，略過可以省空間。
    if (c.protocol !== 'udp') continue;
    const typeIndex = TYPES.indexOf(c.type as (typeof TYPES)[number]);
    if (typeIndex < 0) continue;
    const [format, bytes] = packAddress(c.address);
    out.push(typeIndex | (format << 2), ...bytes, c.port >> 8, c.port & 255);
    count++;
  }
  if (count === 0) throw new Error('沒有找到可用的網路位址，請確認 Wi-Fi 有開');
  return Uint8Array.from(out);
}

function unpackSdp(data: Uint8Array): { type: 'offer' | 'answer'; sdp: string } {
  const reader = new Reader(data);
  const flags = reader.byte();
  const type = flags & 1 ? 'answer' : 'offer';
  const setup = SETUPS[(flags >> 1) & 3];
  if (!setup) throw new Error('連線碼內容不完整');
  const ufrag = unpackIceString(reader);
  const pwd = unpackIceString(reader);
  const fingerprint = [...reader.take(32)].map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(':');

  const candidates: string[] = [];
  while (!reader.done) {
    const head = reader.byte();
    const typeIndex = head & 3;
    const address = unpackAddress(reader, (head >> 2) & 3);
    const port = (reader.byte() << 8) | reader.byte();
    const index = candidates.length;
    const priority = TYPE_PREFERENCE[typeIndex]! * 2 ** 24 + (65535 - index) * 256 + 255;
    const related = typeIndex === 0 ? '' : ' raddr 0.0.0.0 rport 0';
    candidates.push(
      `a=candidate:${index + 1} 1 udp ${priority} ${address} ${port} typ ${TYPES[typeIndex]}${related}`,
    );
  }
  if (candidates.length === 0) throw new Error('連線碼內容不完整');

  const sdp = [
    'v=0',
    'o=- 1 2 IN IP4 127.0.0.1',
    's=-',
    't=0 0',
    'a=group:BUNDLE 0',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'c=IN IP4 0.0.0.0',
    ...candidates,
    `a=ice-ufrag:${ufrag}`,
    `a=ice-pwd:${pwd}`,
    'a=ice-options:trickle',
    `a=fingerprint:sha-256 ${fingerprint}`,
    `a=setup:${setup}`,
    'a=mid:0',
    'a=sctp-port:5000',
    'a=max-message-size:262144',
    '',
  ].join('\r\n');
  return { type, sdp };
}

class Reader {
  private pos = 0;
  private readonly data: Uint8Array;
  constructor(data: Uint8Array) {
    this.data = data;
  }
  get done(): boolean {
    return this.pos >= this.data.length;
  }
  byte(): number {
    return this.take(1)[0]!;
  }
  take(n: number): Uint8Array {
    if (this.pos + n > this.data.length) throw new Error('連線碼內容不完整');
    this.pos += n;
    return this.data.subarray(this.pos - n, this.pos);
  }
}

function packIceString(out: number[], text: string): void {
  out.push(text.length);
  let buffer = 0;
  let bits = 0;
  for (const ch of text) {
    const value = ICE_CHARS.indexOf(ch);
    if (value < 0) throw new Error('ICE 帳密有不支援的字元');
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buffer >> bits) & 255);
      buffer &= (1 << bits) - 1;
    }
  }
  if (bits > 0) out.push((buffer << (8 - bits)) & 255);
}

function unpackIceString(reader: Reader): string {
  const length = reader.byte();
  const bytes = reader.take(Math.ceil((length * 6) / 8));
  let text = '';
  for (let i = 0; i < length; i++) {
    const bit = i * 6;
    const pair = (bytes[bit >> 3]! << 8) | (bytes[(bit >> 3) + 1] ?? 0);
    text += ICE_CHARS[(pair >> (10 - (bit & 7))) & 63];
  }
  return text;
}

function packAddress(address: string): [number, number[]] {
  if (/^\d+\.\d+\.\d+\.\d+$/.test(address)) return [ADDR_IPV4, address.split('.').map(Number)];
  const mdns = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.local$/.exec(address);
  if (mdns) return [ADDR_MDNS, hexToBytes(mdns[1]!.replaceAll('-', ''))];
  if (/^[0-9a-f:]+$/i.test(address) && address.includes(':')) {
    const [head = '', tail] = address.split('::');
    const left = head ? head.split(':') : [];
    const right = tail ? tail.split(':') : [];
    const zeros = tail === undefined ? 0 : 8 - left.length - right.length;
    const groups = [...left, ...Array<string>(zeros).fill('0'), ...right];
    if (groups.length === 8) return [ADDR_IPV6, hexToBytes(groups.map((g) => g.padStart(4, '0')).join(''))];
  }
  const ascii = [...new TextEncoder().encode(address)];
  return [ADDR_OTHER, [ascii.length, ...ascii]];
}

function unpackAddress(reader: Reader, format: number): string {
  if (format === ADDR_IPV4) return [...reader.take(4)].join('.');
  if (format === ADDR_OTHER) return new TextDecoder().decode(reader.take(reader.byte()));
  const hex = [...reader.take(16)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (format === ADDR_IPV6) return hex.match(/.{4}/g)!.join(':');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}.local`;
}

function hexToBytes(hex: string): number[] {
  return hex.match(/../g)!.map((pair) => parseInt(pair, 16));
}

// ---------- candidate 解析（紀錄也會用到） ----------

export interface CandidateInfo {
  protocol: string;
  address: string;
  port: number;
  type: string;
}

export function listCandidates(sdp: string): CandidateInfo[] {
  return [...sdp.matchAll(/^a=candidate:\S+ \d+ (\S+) \d+ (\S+) (\d+) typ (\S+)/gm)].map((m) => ({
    protocol: m[1]!.toLowerCase(),
    address: m[2]!,
    port: Number(m[3]),
    type: m[4]!,
  }));
}

/** 只說明位址種類，不寫出完整 IP；紀錄會被貼出去，報告也會放在公開 repo。 */
export function describeAddress(address: string | null | undefined): string {
  if (!address) return '瀏覽器未提供位址';
  if (address.endsWith('.local')) return 'mDNS 名稱';
  if (address.includes(':')) {
    if (/^fe[89ab]/i.test(address)) return 'IPv6 連結本地';
    return /^f[cd]/i.test(address) ? 'IPv6 區網' : 'IPv6 公網';
  }
  const [a = 0, b = 0] = address.split('.').map(Number);
  if (a === 10) return '真實區網 IP 10.x';
  if (a === 192 && b === 168) return '真實區網 IP 192.168.x';
  if (a === 172 && b >= 16 && b <= 31) return '真實區網 IP 172.16-31.x';
  if (a === 100 && b >= 64 && b <= 127) return '電信商內網 IP 100.64.x';
  return '公網 IPv4';
}

// ---------- 方法 B ----------

async function pipe(data: Uint8Array<ArrayBuffer>, stream: GenericTransformStream): Promise<ArrayBuffer> {
  return new Response(new Blob([data]).stream().pipeThrough(stream as ReadableWritablePair)).arrayBuffer();
}

async function deflate(text: string): Promise<Uint8Array> {
  if (typeof CompressionStream === 'undefined') throw new Error('這個瀏覽器不支援方法 B，請改用方法 A');
  return new Uint8Array(await pipe(new TextEncoder().encode(text), new CompressionStream('deflate-raw')));
}

async function inflate(data: Uint8Array<ArrayBuffer>): Promise<string> {
  return new TextDecoder().decode(await pipe(data, new DecompressionStream('deflate-raw')));
}

// ---------- 文字編碼 ----------

const BASE45 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

function base45Encode(data: Uint8Array): string {
  let text = '';
  for (let i = 0; i < data.length; i += 2) {
    const pair = i + 1 < data.length;
    let value = pair ? data[i]! * 256 + data[i + 1]! : data[i]!;
    for (let n = pair ? 3 : 2; n > 0; n--) {
      text += BASE45[value % 45];
      value = Math.floor(value / 45);
    }
  }
  return text;
}

function base45Decode(text: string): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < text.length; i += 3) {
    const digits = [...text.slice(i, i + 3)].map((ch) => BASE45.indexOf(ch));
    if (digits.length === 1 || digits.includes(-1)) throw new Error('連線碼內容不完整');
    const value = digits.reduce((sum, digit, n) => sum + digit * 45 ** n, 0);
    if (value > (digits.length === 3 ? 65535 : 255)) throw new Error('連線碼內容不完整');
    if (digits.length === 3) out.push(value >> 8);
    out.push(value & 255);
  }
  return Uint8Array.from(out);
}

function base64urlEncode(data: Uint8Array): string {
  return btoa(String.fromCharCode(...data))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

function base64urlDecode(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (ch) => ch.charCodeAt(0));
}
