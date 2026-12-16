declare const __BUILD_ID__: string;

// `qrcode` 沒有附型別，這裡只宣告用到的部分。
declare module 'qrcode' {
  export function create(
    text: string,
    options?: { errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H' },
  ): { version: number; modules: { size: number; data: ArrayLike<number> } };
}
