// 把人物模型的三角形減少：只改「哪三個點連成一個三角形」，點本身（位置、貼圖、骨頭、表情）都不動，
// 所以會動的骨架和表情照樣能用。做法是一次把一個點併到旁邊的點上，挑形狀變化最小的先併。
// 不能動的點：貼圖接縫、模型邊緣、表情會動到的臉；骨頭不同的兩個點也不併，動起來才不會扯壞。

/** 回傳新的三角形索引；做不到 target 個也會在能併的都併完後停下 */
export function simplify(
  positions: ArrayLike<number>,
  index: ArrayLike<number>,
  /** 每個點主要跟著哪根骨頭 */
  bones: ArrayLike<number>,
  /** 1 表示這個點不能動 */
  fixed: Uint8Array,
  target: number,
): Uint32Array {
  const n = positions.length / 3;
  const m = index.length / 3;
  const tris = Uint32Array.from(index);
  const alive = new Uint8Array(m).fill(1);
  const locked = Uint8Array.from(fixed);

  // 同一個位置有好幾個點 = 貼圖接縫，鎖住
  const seen = new Map<string, number>();
  const key = (i: number) => `${Math.round(positions[i * 3]! * 1e4)},${Math.round(positions[i * 3 + 1]! * 1e4)},${Math.round(positions[i * 3 + 2]! * 1e4)}`;
  for (let i = 0; i < n; i++) {
    const k = key(i);
    const other = seen.get(k);
    if (other === undefined) seen.set(k, i);
    else locked[i] = locked[other] = 1;
  }

  // 每個點連到哪些三角形
  const around: number[][] = Array.from({ length: n }, () => []);
  for (let t = 0; t < m; t++) for (let c = 0; c < 3; c++) around[tris[t * 3 + c]!]!.push(t);

  // 只被一個三角形用到的邊 = 模型邊緣，鎖住
  const edges = new Map<number, number>();
  const edgeKey = (a: number, b: number) => (a < b ? a * n + b : b * n + a);
  for (let t = 0; t < m; t++) {
    for (let c = 0; c < 3; c++) {
      const k = edgeKey(tris[t * 3 + c]!, tris[t * 3 + ((c + 1) % 3)]!);
      edges.set(k, (edges.get(k) ?? 0) + 1);
    }
  }
  for (const [k, count] of edges) {
    if (count !== 2) {
      locked[Math.floor(k / n)] = 1;
      locked[k % n] = 1;
    }
  }

  // 每個點的「形狀誤差」：周圍三角形所在平面的距離平方和（10 個係數的對稱矩陣）
  const quadric = new Float64Array(n * 10);
  const normal = (t: number, out: number[]): number => {
    const [a, b, c] = [tris[t * 3]!, tris[t * 3 + 1]!, tris[t * 3 + 2]!];
    const ux = positions[b * 3]! - positions[a * 3]!, uy = positions[b * 3 + 1]! - positions[a * 3 + 1]!, uz = positions[b * 3 + 2]! - positions[a * 3 + 2]!;
    const vx = positions[c * 3]! - positions[a * 3]!, vy = positions[c * 3 + 1]! - positions[a * 3 + 1]!, vz = positions[c * 3 + 2]! - positions[a * 3 + 2]!;
    out[0] = uy * vz - uz * vy;
    out[1] = uz * vx - ux * vz;
    out[2] = ux * vy - uy * vx;
    return Math.hypot(out[0], out[1], out[2]);
  };
  const nv = [0, 0, 0];
  for (let t = 0; t < m; t++) {
    const area = normal(t, nv);
    if (area < 1e-12) continue;
    const [a, b, c] = [nv[0]! / area, nv[1]! / area, nv[2]! / area];
    const p = tris[t * 3]!;
    const d = -(a * positions[p * 3]! + b * positions[p * 3 + 1]! + c * positions[p * 3 + 2]!);
    const q = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d];
    for (let k = 0; k < 3; k++) {
      const v = tris[t * 3 + k]!;
      for (let j = 0; j < 10; j++) quadric[v * 10 + j] += q[j]! * area;
    }
  }
  const cost = (from: number, to: number): number => {
    const q = from * 10;
    const x = positions[to * 3]!, y = positions[to * 3 + 1]!, z = positions[to * 3 + 2]!;
    return (
      quadric[q]! * x * x + 2 * quadric[q + 1]! * x * y + 2 * quadric[q + 2]! * x * z + 2 * quadric[q + 3]! * x +
      quadric[q + 4]! * y * y + 2 * quadric[q + 5]! * y * z + 2 * quadric[q + 6]! * y +
      quadric[q + 7]! * z * z + 2 * quadric[q + 8]! * z + quadric[q + 9]!
    );
  };

  // 候選：把 from 併到 to。用最小堆，每個點記版本，舊的候選拿出來時直接丟掉。
  const version = new Uint32Array(n);
  const heap: [number, number, number, number][] = [];
  const push = (item: [number, number, number, number]) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (heap[up]![0] <= item[0]) break;
      heap[i] = heap[up]!;
      i = up;
    }
    heap[i] = item;
  };
  const pop = (): [number, number, number, number] => {
    const top = heap[0]!;
    const last = heap.pop()!;
    if (heap.length > 0) {
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        if (l >= heap.length) break;
        const r = l + 1;
        const c = r < heap.length && heap[r]![0] < heap[l]![0] ? r : l;
        if (heap[c]![0] >= last[0]) break;
        heap[i] = heap[c]!;
        i = c;
      }
      heap[i] = last;
    }
    return top;
  };
  const neighbours = (v: number): Set<number> => {
    const out = new Set<number>();
    for (const t of around[v]!) if (alive[t]) for (let c = 0; c < 3; c++) out.add(tris[t * 3 + c]!);
    out.delete(v);
    return out;
  };
  const offer = (from: number) => {
    if (locked[from]) return;
    for (const to of neighbours(from)) {
      if (bones[from] !== bones[to]) continue;
      push([cost(from, to), from, to, version[from]!]);
    }
  };
  for (let v = 0; v < n; v++) offer(v);

  let count = m;
  const before = [0, 0, 0];
  const after = [0, 0, 0];
  while (count > target && heap.length > 0) {
    const [, from, to, stamp] = pop();
    if (stamp !== version[from] || locked[from]) continue;
    // 併過去以後，三角形不能翻面或壓扁
    let ok = true;
    for (const t of around[from]!) {
      if (!alive[t]) continue;
      const has = tris[t * 3] === to || tris[t * 3 + 1] === to || tris[t * 3 + 2] === to;
      if (has) continue;
      const area0 = normal(t, before);
      for (let c = 0; c < 3; c++) if (tris[t * 3 + c] === from) tris[t * 3 + c] = to;
      const area1 = normal(t, after);
      for (let c = 0; c < 3; c++) if (tris[t * 3 + c] === to) tris[t * 3 + c] = from;
      if (area1 < area0 * 0.05 || (before[0]! * after[0]! + before[1]! * after[1]! + before[2]! * after[2]!) < 0.4 * area0 * area1) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    for (const t of around[from]!) {
      if (!alive[t]) continue;
      const has = tris[t * 3] === to || tris[t * 3 + 1] === to || tris[t * 3 + 2] === to;
      if (has) {
        alive[t] = 0;
        count--;
        continue;
      }
      for (let c = 0; c < 3; c++) if (tris[t * 3 + c] === from) tris[t * 3 + c] = to;
      around[to]!.push(t);
    }
    for (let j = 0; j < 10; j++) quadric[to * 10 + j] += quadric[from * 10 + j]!;
    locked[from] = 1;
    version[to]++;
    offer(to);
    for (const v of neighbours(to)) {
      version[v]++;
      offer(v);
    }
  }

  const out = new Uint32Array(count * 3);
  let k = 0;
  for (let t = 0; t < m; t++) {
    if (!alive[t]) continue;
    out[k++] = tris[t * 3]!;
    out[k++] = tris[t * 3 + 1]!;
    out[k++] = tris[t * 3 + 2]!;
  }
  return out;
}
