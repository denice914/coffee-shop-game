// 營業的步調：喜歡慢慢來或喜歡熱鬧，隨時可以換。悠閒時客人少、耐心多、小費給得大方，收入不會差太多。

export type Pace = 'calm' | 'normal' | 'busy';

export const PACES: Record<Pace, { icon: string; name: string; about: string; /** 隔多久來一位客人、等餐的耐心，都是乘上去的 */ arrival: number; patience: number; /** 多給幾成小費 */ tip: number }> = {
  calm: { icon: '🍵', name: '悠閒', about: '客人慢慢來，等得更久，小費給得更多', arrival: 1.4, patience: 1.5, tip: 0.2 },
  normal: { icon: '☕', name: '一般', about: '原本的步調', arrival: 1, patience: 1, tip: 0 },
  busy: { icon: '🎉', name: '熱鬧', about: '客人多三成，賺得多一點，手也忙一點', arrival: 0.76, patience: 1.1, tip: 0 },
};
export const PACE_IDS = Object.keys(PACES) as Pace[];
export const isPace = (id: unknown): id is Pace => typeof id === 'string' && Object.hasOwn(PACES, id);
