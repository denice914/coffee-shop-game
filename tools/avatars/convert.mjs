// 用法：node tools/avatars/convert.mjs <放 .vrm 的資料夾> [chrome 路徑]
// 輸出到 public/avatars/。只接受檔案內標示 CC0 的 VRM。
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';

const FILES = {
  vivi: 'Vivi', fumiriya: 'Sakurada_Fumiriya', victoria: 'Victoria_Rubin', darkness: 'Darkness_Shibu', neko: 'HairSample_Female',
  boy: 'HairSample_Male', shibu: 'Sendagaya_Shibu', shino: 'Sendagaya_Shino', vita: 'Vita',
};
const [source, chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '../..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  let file = join(import.meta.dirname, 'convert.html');
  if (path.startsWith('/three/')) file = join(root, 'node_modules', path);
  if (path.startsWith('/vrm/')) file = join(source, basename(path));
  res.setHeader('content-type', file.endsWith('.js') ? 'text/javascript' : file.endsWith('.html') ? 'text/html' : 'application/octet-stream');
  try { res.end(readFileSync(file)); } catch { res.statusCode = 404; res.end(); }
}).listen(0, '127.0.0.1');
await sleep(100);
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=9343', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'avatars-'))}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 50 && !page; i++) {
    await sleep(200);
    page = await fetch('http://127.0.0.1:9343/json').then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); };
  const call = (method, params) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const areas = {};
  for (const [name, file] of Object.entries(FILES)) {
    await call('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
    await sleep(1500);
    const { result } = await call('Runtime.evaluate', { expression: `convert('/vrm/${file}.vrm')`, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(`${file}: ${result.exceptionDetails.exception?.description}`);
    const { bin, webp, info, cells, names } = result.result.value;
    const [a, b] = [Buffer.from(bin, 'base64'), Buffer.from(webp, 'base64')];
    writeFileSync(join(root, 'public/avatars', `${name}.bin`), a);
    writeFileSync(join(root, 'public/avatars', `${name}.webp`), b);
    areas[name] = cells;
    if (process.env.NAMES) console.log(names.join('\n'));
    console.log(name, info, `${(a.length / 1024) | 0} KB + ${(b.length / 1024) | 0} KB`);
  }
  // 貼圖裡頭髮、衣服、眼珠的位置：[x, y, 邊長]
  writeFileSync(join(root, 'src/game/scene/avatar-cells.json'), `${JSON.stringify(areas)}\n`);
} finally {
  browser.kill();
  server.close();
  setTimeout(() => process.exit(), 300);
}
