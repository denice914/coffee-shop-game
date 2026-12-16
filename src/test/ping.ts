export const PING_COUNT = 200;
const INTERVAL_MS = 50;
const WAIT_AFTER_MS = 3000;

export interface PingResult {
  sent: number;
  lost: number;
  avg: number;
  median: number;
  p95: number;
  max: number;
}

export class PingTest {
  private readonly sentAt = new Map<number, number>();
  private readonly times: number[] = [];
  private readonly send: (id: number) => boolean;

  constructor(send: (id: number) => boolean) {
    this.send = send;
  }

  onPong(id: number): void {
    const start = this.sentAt.get(id);
    if (start === undefined) return;
    this.sentAt.delete(id);
    this.times.push(performance.now() - start);
  }

  async run(onProgress: (sent: number) => void): Promise<PingResult> {
    for (let id = 1; id <= PING_COUNT; id++) {
      this.sentAt.set(id, performance.now());
      this.send(id);
      onProgress(id);
      await sleep(INTERVAL_MS);
    }
    const deadline = performance.now() + WAIT_AFTER_MS;
    while (this.sentAt.size > 0 && performance.now() < deadline) await sleep(INTERVAL_MS);
    return summarize(this.times, PING_COUNT);
  }
}

export function summarize(times: number[], sent: number): PingResult {
  const sorted = [...times].sort((a, b) => a - b);
  const n = sorted.length;
  const mid = n >> 1;
  return {
    sent,
    lost: sent - n,
    avg: sorted.reduce((sum, t) => sum + t, 0) / n,
    median: n % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2,
    p95: sorted[Math.ceil(n * 0.95) - 1] ?? NaN,
    max: sorted[n - 1] ?? NaN,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
