import QrScanner from 'qr-scanner';

/** 自己開相機，才拿得到瀏覽器原始的錯誤名稱（qr-scanner 只會說 Camera not found）。 */
export async function openCamera(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('這個瀏覽器不能開相機（需要 HTTPS）');
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
    });
  } catch (error) {
    const { name, message } = error as DOMException;
    const hint = name === 'NotAllowedError' ? '沒有相機權限，請到設定允許相機' : '相機打不開';
    throw new Error(`${hint}（${name}: ${message}）`);
  }
}

export function closeCamera(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop();
}

/**
 * 開相機連續掃描。每掃到一個新內容就呼叫 onText，回傳 true 代表收下並停止。
 * 回傳的函式用來取消。
 */
export async function startScan(
  video: HTMLVideoElement,
  onText: (text: string) => Promise<boolean>,
): Promise<() => void> {
  const stream = await openCamera();
  let last = '';
  let busy = false;
  let stopped = false;

  const scanner = new QrScanner(
    video,
    async ({ data }) => {
      if (stopped || busy || !data || data === last) return;
      busy = true;
      last = data;
      try {
        if (await onText(data)) stop();
      } finally {
        busy = false;
      }
    },
    {
      returnDetailedScanResult: true,
      onDecodeError: () => {},
      maxScansPerSecond: 12,
      // 預設只看中間 2/3 並縮到 400px，方法 B 的大碼會糊掉，所以放大範圍和解析度。
      calculateScanRegion: ({ videoWidth, videoHeight }) => {
        const size = Math.min(videoWidth, videoHeight);
        const scaled = Math.min(size, 720);
        return {
          x: (videoWidth - size) / 2,
          y: (videoHeight - size) / 2,
          width: size,
          height: size,
          downScaledWidth: scaled,
          downScaledHeight: scaled,
        };
      },
    },
  );

  function stop(): void {
    if (stopped) return;
    stopped = true;
    scanner.destroy();
    closeCamera(stream);
    video.srcObject = null;
  }

  video.srcObject = stream;
  try {
    await scanner.start();
  } catch (error) {
    stop();
    throw error;
  }
  return stop;
}
