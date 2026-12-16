// 兩支手機之間的訊息格式。改動訊息格式時把 PROTOCOL_VERSION 加 1，舊版就會看到「請更新」。

export const PROTOCOL_VERSION = 1;

export type Role = 'host' | 'guest';

export type Message =
  | { t: 'hello'; protocolVersion: number; role: Role; device: string }
  | { t: 'text'; text: string }
  | { t: 'ping'; id: number }
  | { t: 'pong'; id: number }
  | { t: 'beat' };

export function parseMessage(data: unknown): Message | null {
  if (typeof data !== 'string') return null;
  try {
    const value: unknown = JSON.parse(data);
    return value && typeof value === 'object' && 't' in value ? (value as Message) : null;
  } catch {
    return null;
  }
}
