// 從「jf open 粉圓」（SIL OFL 1.1）取出遊戲用到的字，做成小字型檔。程式裡有新的字就重跑一次；沒收到的字會用手機內建的字型。
// 用法：
//   1. 下載 https://github.com/justfont/open-huninn-font/releases 的 jf-openhuninn-2.1.ttf
//   2. node tools/font/subset.mjs <ttf 檔>
// 輸出：src/assets/cafe-round.woff2（授權規定改過的字型要換名字，所以叫 Cafe Round）
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

const root = resolve(import.meta.dirname, '../..');
const NAME = 'Cafe Round';
const font = readFileSync(process.argv[2]);

// ---------- 用到的字 ----------
const wanted = new Set();
for (let c = 0x20; c < 0x7f; c++) wanted.add(c);
for (const c of '　、。，．・：；？！…—～「」『』（）《》〈〉【】％＋－×÷＝／＆＃＠｜↑↓←→○●◎★☆♪♥✓✔①②③④⑤⑥⑦⑧⑨⑩') wanted.add(c.codePointAt(0));
const scan = (file) => {
  for (const c of readFileSync(file, 'utf8')) if (c.codePointAt(0) > 0x7f) wanted.add(c.codePointAt(0));
};
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(join(dir, e.name));
    else if (/\.(ts|css)$/.test(e.name)) scan(join(dir, e.name));
  }
};
walk(join(root, 'src'));
scan(join(root, 'index.html'));

// ---------- 讀原本的字型 ----------
const tables = new Map();
for (let i = 0; i < font.readUInt16BE(4); i++) {
  const at = 12 + i * 16;
  const offset = font.readUInt32BE(at + 8);
  tables.set(font.toString('latin1', at, at + 4), font.subarray(offset, offset + font.readUInt32BE(at + 12)));
}
const [head, hhea, maxp, hmtx, loca, glyf, cmap] = ['head', 'hhea', 'maxp', 'hmtx', 'loca', 'glyf', 'cmap'].map((t) => tables.get(t));
const long = head.readInt16BE(50) === 1;
const metrics = hhea.readUInt16BE(34);
const start = (g) => (long ? loca.readUInt32BE(g * 4) : loca.readUInt16BE(g * 2) * 2);
const outline = (g) => glyf.subarray(start(g), start(g + 1));

const glyphOf = new Map();
for (let i = 0; i < cmap.readUInt16BE(2); i++) {
  const t = cmap.subarray(cmap.readUInt32BE(4 + i * 8 + 4));
  const format = t.readUInt16BE(0);
  if (format === 12) {
    for (let g = 0; g < t.readUInt32BE(12); g++) {
      const [from, to, first] = [0, 4, 8].map((d) => t.readUInt32BE(16 + g * 12 + d));
      for (let c = from; c <= to; c++) if (wanted.has(c)) glyphOf.set(c, first + c - from);
    }
  } else if (format === 4) {
    const n = t.readUInt16BE(6);
    for (let s = 0; s < n; s += 2) {
      const [to, from, delta, range] = [14 + s, 16 + n + s, 16 + n * 2 + s, 16 + n * 3 + s].map((p) => t.readUInt16BE(p));
      for (let c = from; c <= to && c < 0xffff; c++) {
        if (!wanted.has(c) || glyphOf.has(c)) continue;
        const g = range === 0 ? (c + delta) & 0xffff : t.readUInt16BE(16 + n * 3 + s + range + (c - from) * 2);
        if (g) glyphOf.set(c, range === 0 ? g : (g + delta) & 0xffff);
      }
    }
  }
}

// ---------- 挑出需要的字形；由零件組成的字連零件一起帶 ----------
const kept = [0];
const place = new Map([[0, 0]]);
const keep = (g) => {
  if (place.has(g)) return;
  place.set(g, kept.length);
  kept.push(g);
};
const chars = [...glyphOf].sort(([a], [b]) => a - b);
chars.forEach(([, g]) => keep(g));
const componentsOf = (data, visit) => {
  if (data.length === 0 || data.readInt16BE(0) >= 0) return;
  for (let p = 10, flags = 0x20; flags & 0x20; ) {
    flags = data.readUInt16BE(p);
    visit(p + 2, data.readUInt16BE(p + 2));
    p += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0);
  }
};
for (let i = 0; i < kept.length; i++) componentsOf(outline(kept[i]), (_, g) => keep(g));

// ---------- 組成新的字型 ----------
const shapes = [];
const newLoca = Buffer.alloc((kept.length + 1) * 4);
const newHmtx = Buffer.alloc(kept.length * 4);
let size = 0;
kept.forEach((g, i) => {
  const data = Buffer.from(outline(g));
  componentsOf(data, (p, part) => data.writeUInt16BE(place.get(part), p));
  const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)]);
  shapes.push(padded);
  newLoca.writeUInt32BE(size, i * 4);
  size += padded.length;
  newHmtx.writeUInt16BE(hmtx.readUInt16BE(Math.min(g, metrics - 1) * 4), i * 4);
  newHmtx.writeInt16BE(g < metrics ? hmtx.readInt16BE(g * 4 + 2) : hmtx.readInt16BE(metrics * 4 + (g - metrics) * 2), i * 4 + 2);
});
newLoca.writeUInt32BE(size, kept.length * 4);

const edit = (table, change) => {
  const copy = Buffer.from(table);
  change(copy);
  return copy;
};
const groups = [];
for (const [c, g] of chars) {
  const last = groups.at(-1);
  if (last && c === last[1] + 1 && place.get(g) === last[2] + c - last[0]) last[1] = c;
  else groups.push([c, c, place.get(g)]);
}
const newCmap = Buffer.alloc(12 + 16 + groups.length * 12);
newCmap.writeUInt16BE(1, 2);
newCmap.writeUInt16BE(3, 4);
newCmap.writeUInt16BE(10, 6);
newCmap.writeUInt32BE(12, 8);
newCmap.writeUInt16BE(12, 12);
newCmap.writeUInt32BE(16 + groups.length * 12, 16);
newCmap.writeUInt32BE(groups.length, 24);
groups.forEach((group, i) => group.forEach((v, k) => newCmap.writeUInt32BE(v, 28 + i * 12 + k * 4)));

const names = [[0, 'Subset of jf open huninn. Copyright (c) 2020-2024 justfont Co., LTD.; Kosugi Maru (c) 2010 MOTOYA CO.,LTD.; Varela Round (c) 2011-2016 The Varela Round Project Authors.'], [1, NAME], [2, 'Regular'], [3, `${NAME} subset`], [4, NAME], [5, 'Version 2.1'], [6, NAME.replace(' ', '')], [13, 'SIL Open Font License 1.1'], [14, 'https://openfontlicense.org']].map(([id, text]) => [id, Buffer.from(text, 'utf16le').swap16()]);
const nameHead = Buffer.alloc(6 + names.length * 12);
nameHead.writeUInt16BE(names.length, 2);
nameHead.writeUInt16BE(nameHead.length, 4);
names.reduce((at, [id, text], i) => {
  [3, 1, 0x409, id, text.length, at].forEach((v, k) => nameHead.writeUInt16BE(v, 6 + i * 12 + k * 2));
  return at + text.length;
}, 0);
const post = Buffer.alloc(32);
post.writeUInt32BE(0x00030000, 0);
tables.get('post').copy(post, 4, 4, 32);

const made = {
  'OS/2': tables.get('OS/2'),
  cmap: newCmap,
  glyf: Buffer.concat(shapes),
  head: edit(head, (b) => b.writeInt16BE(1, 50)),
  hhea: edit(hhea, (b) => b.writeUInt16BE(kept.length, 34)),
  hmtx: newHmtx,
  loca: newLoca,
  maxp: edit(maxp, (b) => b.writeUInt16BE(kept.length, 4)),
  name: Buffer.concat([nameHead, ...names.map(([, text]) => text)]),
  post,
};

// ---------- 包成 WOFF2 ----------
const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca'];
const base128 = (n) => {
  const bytes = [n & 0x7f];
  for (n >>>= 7; n; n >>>= 7) bytes.unshift((n & 0x7f) | 0x80);
  return Buffer.from(bytes);
};
// glyf 和 loca 要排在一起，而且標成「沒有另外轉換」（第 3 種）
const order = Object.keys(made);
const directory = Buffer.concat(order.flatMap((tag) => [Buffer.from([KNOWN.indexOf(tag) | (tag === 'glyf' || tag === 'loca' ? 0xc0 : 0)]), base128(made[tag].length)]));
const body = Buffer.concat(order.map((tag) => made[tag]));
const packed = brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT, [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: body.length } });
const top = Buffer.alloc(48);
top.write('wOF2', 0, 'latin1');
top.writeUInt32BE(0x00010000, 4);
top.writeUInt16BE(order.length, 12);
top.writeUInt32BE(12 + order.length * 16 + order.reduce((n, tag) => n + Math.ceil(made[tag].length / 4) * 4, 0), 16);
top.writeUInt32BE(packed.length, 20);
top.writeUInt16BE(1, 24);
const file = Buffer.concat([top, directory, packed]);
const whole = Buffer.concat([file, Buffer.alloc((4 - (file.length % 4)) % 4)]);
whole.writeUInt32BE(whole.length, 8);
writeFileSync(join(root, 'src/assets/cafe-round.woff2'), whole);
const missing = [...wanted].filter((c) => !glyphOf.has(c) && c < 0x1f000 && /\p{Script=Han}/u.test(String.fromCodePoint(c)));
console.log(`${chars.length} 個字、${kept.length} 個字形、${Math.round(whole.length / 1024)} KB；字型裡沒有的漢字：${missing.map((c) => String.fromCodePoint(c)).join('') || '無'}`);
