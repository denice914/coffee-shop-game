// 雙人模式的默契：兩人今天各幫了什麼，結算時一起列出來。不比高下，只說謝謝。

/** 點單、做餐點、備料、端上桌、收桌子、送外送、照顧（小願望和突發事件） */
export interface Helped {
  asked: number;
  made: number;
  prepped: number;
  served: number;
  cleaned: number;
  shipped: number;
  cared: number;
}
export const NOTHING: Helped = { asked: 0, made: 0, prepped: 0, served: 0, cleaned: 0, shipped: 0, cared: 0 };

const WORDS: Record<keyof Helped, { say: (n: number) => string; title: string; /** 一次抵幾分，用來選稱號 */ worth: number }> = {
  asked: { say: (n) => `點單 ${n} 桌`, title: '笑臉招待', worth: 1.2 },
  made: { say: (n) => `做餐點 ${n} 份`, title: '廚房擔當', worth: 1 },
  prepped: { say: (n) => `備料 ${n} 次`, title: '備料高手', worth: 1.6 },
  served: { say: (n) => `端上桌 ${n} 份`, title: '飛毛腿', worth: 1 },
  cleaned: { say: (n) => `收桌 ${n} 次`, title: '閃亮亮清潔隊長', worth: 1.4 },
  shipped: { say: (n) => `外送 ${n} 份`, title: '外送達人', worth: 1.5 },
  cared: { say: (n) => `貼心 ${n} 次`, title: '貼心擔當', worth: 2.2 },
};
const KEYS = Object.keys(WORDS) as (keyof Helped)[];

/** 結算上的一行：稱號和做了哪些事；什麼都沒做也有一句好話 */
export function helpedLine(helped: Helped | undefined): { title: string; text: string } {
  const done = KEYS.filter((key) => (helped?.[key] ?? 0) > 0);
  if (!helped || done.length === 0) return { title: '氣氛擔當', text: '今天負責讓大家心情好' };
  const best = done.reduce((a, b) => (helped[b] * WORDS[b].worth > helped[a] * WORDS[a].worth ? b : a));
  return { title: WORDS[best].title, text: done.map((key) => WORDS[key].say(helped[key])).join('、') };
}

/** 接力：一個人點單、另一個人送餐 */
export const relayText = (relays: number): string => (relays >= 12 ? '心有靈犀，像一個人有四隻手！' : relays >= 5 ? '默契越來越好了！' : relays > 0 ? '開始有默契了！' : '明天試試一個點單、一個送餐');
