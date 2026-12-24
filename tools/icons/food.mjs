// 用遊戲自己的模型拍餐點和材料的圖示。新增或改了餐點模型，就重跑一次。
// 用法：node tools/icons/food.mjs [chrome 路徑]；輸出 src/assets/food.webp
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'vite';

const [chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '../..');
const server = await createServer({ root, configFile: false, logLevel: 'error', server: { port: 0, host: '127.0.0.1' }, optimizeDeps: { entries: ['tools/icons/food.html'] } });
await server.listen();
const site = server.resolvedUrls.local[0];
const port = 9000 + Math.floor(Math.random() * 900);
const browser = spawn(chrome, ['--headless=new', '--enable-gpu', '--ignore-gpu-blocklist', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'food-'))}`, '--no-first-run', `${site}tools/icons/food.html`], { stdio: 'ignore' });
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
    new Promise((done) => {
      const mine = ++id;
      const hear = ({ data }) => {
        const m = JSON.parse(data);
        if (m.id !== mine) return;
        socket.removeEventListener('message', hear);
        done(m.result ?? {});
      };
      socket.addEventListener('message', hear);
      socket.send(JSON.stringify({ id: mine, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    });
  // Vite 第一次整理套件時會重新整理頁面，等它穩定下來再拍
  for (let i = 0, ready = 0; i < 100 && ready < 4; i++) {
    await new Promise((r) => setTimeout(r, 300));
    ready = (await run('!!window.bake')).result?.value ? ready + 1 : 0;
  }
  const result = await run('bake()');
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  const { cols, rows, count, url } = result.result.value;
  writeFileSync(join(root, 'src/assets/food.webp'), Buffer.from(url.split(',')[1], 'base64'));
  console.log(`${count} 個圖示，${cols} 欄 ${rows} 列（要和 src/game/icons.ts 的 FOOD 一樣）`);
  socket.close();
} finally {
  browser.kill();
  await server.close();
}
