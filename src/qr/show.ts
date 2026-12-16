import { create } from 'qrcode';

const QUIET_ZONE = 4;

/** 把文字畫成 QR 碼，回傳 QR 版本（1 最小、40 最大；越小越好掃）。 */
export function showQr(canvas: HTMLCanvasElement, text: string): { version: number; modules: number } {
  const { version, modules } = create(text, { errorCorrectionLevel: 'L' });
  const total = modules.size + QUIET_ZONE * 2;
  const scale = Math.max(4, Math.floor(1000 / total));
  canvas.width = canvas.height = total * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (modules.data[y * modules.size + x]) {
        ctx.fillRect((x + QUIET_ZONE) * scale, (y + QUIET_ZONE) * scale, scale, scale);
      }
    }
  }
  return { version, modules: modules.size };
}
