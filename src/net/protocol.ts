// 兩支手機之間的訊息格式。改動訊息格式時把 PROTOCOL_VERSION 加 1，舊版就會看到「請更新」。

export const PROTOCOL_VERSION = 12;

export type Role = 'host' | 'guest';

export type Message =
  | { t: 'hello'; protocolVersion: number; role: Role; device: string; build?: string; look?: unknown; id?: string }
  | { t: 'text'; text: string }
  | { t: 'ping'; id: number }
  | { t: 'pong'; id: number }
  | { t: 'beat' }
  // ---------- 遊戲（雙人模式） ----------
  /** 店長每 0.1 秒送一次店裡的狀況；店面和存檔有變才附上 */
  | { t: 'snap'; state: unknown; shop?: unknown; save?: unknown; ack?: number; screen: string; events: unknown[] }
  /** 店員的操作，店長照做 */
  | { t: 'act'; action: unknown }
  /** 店員拉花小遊戲的成績 */
  | { t: 'flair'; item: string; grade: string }
  /** 做了表情動作，對方畫面也要演 */
  | { t: 'emote'; id: string; who: string }
  /** 店員打烊後花錢或改店裡的東西（採買、布置、換造型、照顧寵物）；pantry 是食材增減 */
  | { t: 'pay'; seq: number; price: number; change: unknown; pantry?: Record<string, number> }
  /** 店員換了自己的造型 */
  | { t: 'look'; look: unknown }
  /** 誰餵了寵物，對方畫面也要演 */
  | { t: 'treat'; index: number; treat: string; who: string }
  /** 店員按了「準備好了」 */
  | { t: 'ready'; on: boolean }
  /** 店長的手機演到故事的哪一拍；-1 是演完了 */
  | { t: 'scene'; programme: unknown; beat: number }
  /** 店員點了演出畫面：翻下一句或跳過 */
  | { t: 'next'; skip: boolean }
  /** 當天的結算畫面 */
  | { t: 'result'; title: string; rows: string[][]; note: string };

export function parseMessage(data: unknown): Message | null {
  if (typeof data !== 'string') return null;
  try {
    const value: unknown = JSON.parse(data);
    return value && typeof value === 'object' && 't' in value ? (value as Message) : null;
  } catch {
    return null;
  }
}
