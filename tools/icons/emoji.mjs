// 把遊戲裡用到的表情符號換成 Microsoft Fluent Emoji（MIT 授權）的立體圖示，做成一張圖集。
// 用法：
//   1. git clone --depth 1 https://github.com/microsoft/fluentui-emoji.git <資料夾>
//   2. node tools/icons/emoji.mjs <資料夾> [chrome 路徑]
// 輸出：src/assets/emoji.webp 和 src/icon-cells.ts。程式裡用了新的表情符號，就重跑一次。
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [source, chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '../..');
const [COLS, CELL, DRAWN] = [24, 96, 88];

// ---------- 找出用到的表情符號 ----------
const used = new Set();
const seg = new Intl.Segmenter('zh', { granularity: 'grapheme' });
const scan = (file) => {
  for (const { segment } of seg.segment(readFileSync(file, 'utf8'))) {
    if (/\p{Extended_Pictographic}|\p{RI}|\u20e3/u.test(segment)) used.add(segment.replaceAll('\ufe0f', ''));
  }
};
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(join(dir, e.name));
    else if (e.name.endsWith('.ts') && e.name !== 'icon-cells.ts' && e.name !== 'p0.ts') scan(join(dir, e.name));
  }
};
walk(join(root, 'src'));
scan(join(root, 'index.html'));

// ---------- 對到圖檔 ----------
const hex = (text) => [...text].map((c) => c.codePointAt(0).toString(16)).filter((h) => h !== 'fe0f').join(' ');
const folders = new Map();
for (const name of readdirSync(join(source, 'assets'))) {
  const { unicode } = JSON.parse(readFileSync(join(source, 'assets', name, 'metadata.json'), 'utf8'));
  folders.set(unicode.split(' ').filter((h) => h !== 'fe0f').join(' '), join(source, 'assets', name));
}
const picture = (folder) => {
  for (const dir of [join(folder, '3D'), join(folder, 'Default', '3D')]) if (existsSync(dir)) return join(dir, readdirSync(dir).find((f) => f.endsWith('.png')));
  return null;
};
const cells = [];
for (const icon of [...used].sort()) {
  const folder = folders.get(hex(icon));
  const file = folder && picture(folder);
  if (file) cells.push([icon, file]);
  else console.log('沒有圖，會用手機內建的：', icon, hex(icon));
}

// ---------- 用 Chrome 拼成一張 ----------
const port = 9000 + Math.floor(Math.random() * 900);
const browser = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'icons-'))}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 50 && !page; i++) {
    await new Promise((r) => setTimeout(r, 200));
    page = (await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).catch(() => [])).find((t) => t.type === 'page');
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (socket.onopen = r));
  let id = 0;
  const run = (expression) =>
    new Promise((done, fail) => {
      const mine = ++id;
      const hear = ({ data }) => {
        const m = JSON.parse(data);
        if (m.id !== mine) return;
        socket.removeEventListener('message', hear);
        if (m.result.exceptionDetails) fail(new Error(JSON.stringify(m.result.exceptionDetails)));
        else done(m.result.result.value);
      };
      socket.addEventListener('message', hear);
      socket.send(JSON.stringify({ id: mine, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    });
  const rows = Math.ceil(cells.length / COLS);
  await run(`c=document.createElement('canvas');c.width=${COLS * CELL};c.height=${rows * CELL};x=c.getContext('2d');x.imageSmoothingQuality='high';0`);
  for (const [i, [, file]] of cells.entries()) {
    const at = [(i % COLS) * CELL + (CELL - DRAWN) / 2, Math.floor(i / COLS) * CELL + (CELL - DRAWN) / 2];
    await run(`(async()=>{const m=new Image();m.src='data:image/png;base64,${readFileSync(file).toString('base64')}';await m.decode();x.drawImage(m,${at},${DRAWN},${DRAWN})})()`);
  }
  const url = await run(`c.toDataURL('image/webp',0.82)`);
  writeFileSync(join(root, 'src/assets/emoji.webp'), Buffer.from(url.split(',')[1], 'base64'));
  writeFileSync(join(root, 'src/icon-cells.ts'), `// 由 tools/icons/emoji.mjs 產生，不要手改。圖集裡每一格是哪個表情符號，由左到右、由上到下。\nexport const EMOJI_COLS = ${COLS};\nexport const EMOJI = '${cells.map(([icon]) => icon).join(' ')}'.split(' ');\n`);
  console.log(cells.length, '個圖示', rows, '列');
  socket.close();
} finally {
  browser.kill();
}
