// 在背景算人物的簡化模型，主畫面不會因此卡住。
import { simplify } from './simplify.ts';

export interface SimplifyJob {
  id: number;
  positions: Float32Array;
  index: Uint32Array;
  bones: Uint8Array;
  fixed: Uint8Array;
  target: number;
}

const scope = self as unknown as { onmessage: ((e: MessageEvent<SimplifyJob>) => void) | null; postMessage(message: unknown, transfer: Transferable[]): void };

scope.onmessage = ({ data }) => {
  const index = simplify(data.positions, data.index, data.bones, data.fixed, data.target);
  scope.postMessage({ id: data.id, index }, [index.buffer]);
};
