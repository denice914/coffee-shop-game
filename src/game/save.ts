// 單人模式的存檔。多人的店之後會用另一個 key，兩邊分開計算。

const KEY = 'coffee-save-solo';

export interface Save {
  version: 1;
  /** 下一個要營業的日子 */
  day: number;
  coins: number;
  served: number;
}

export const newSave = (): Save => ({ version: 1, day: 1, coins: 0, served: 0 });

export function loadSave(): Save | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null;
    const ok = data?.version === 1 && [data.day, data.coins, data.served].every((n) => Number.isSafeInteger(n) && n! >= 0);
    return ok && data.day! >= 1 ? (data as Save) : null;
  } catch {
    return null;
  }
}

export function writeSave(save: Save): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}
