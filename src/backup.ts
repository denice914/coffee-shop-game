// 存檔備份：把存檔壓縮成一串文字（存檔碼），可以複製或下載成檔案；貼回來就能接著玩。

import { parseSave, type Save } from './game/save.ts';

const PREFIX = 'CAFE1.';

const toBase64 = (bytes: Uint8Array): string => {
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
};
const fromBase64 = (text: string): Uint8Array => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function squeeze(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** 存檔 → 存檔碼；瀏覽器不能壓縮時直接用原本的文字 */
export async function encodeSave(save: Save): Promise<string> {
  const json = JSON.stringify(save);
  if (typeof CompressionStream === 'undefined') return json;
  return PREFIX + toBase64(await squeeze(new TextEncoder().encode(json), new CompressionStream('gzip')));
}

/** 存檔碼（或沒壓縮的存檔文字）→ 存檔；看不懂回傳 null */
export async function decodeSave(code: string): Promise<Save | null> {
  const text = code.replace(/\s+/g, '');
  try {
    if (text.startsWith('{')) return parseSave(code.trim());
    if (!text.startsWith(PREFIX) || typeof DecompressionStream === 'undefined') return null;
    const bytes = await squeeze(fromBase64(text.slice(PREFIX.length)), new DecompressionStream('gzip'));
    return parseSave(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}
