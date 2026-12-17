// 互動表情：玩家按按鈕做動作，旁邊的人會回應；客人和店員也會用這些動作表達心情。
import type { Act, Mood } from './scene/people.ts';

export type EmoteId =
  | 'wave' | 'bow' | 'clap' | 'heart' | 'peace' | 'jump' | 'spin' | 'proud'
  | 'shy' | 'shrug' | 'cry' | 'stomp' | 'stretch' | 'gasp' | 'think' | 'nod';

export interface Emote {
  name: string;
  icon: string;
  act: Act;
  mood: Mood;
  seconds: number;
}

export const EMOTES: Record<EmoteId, Emote> = {
  wave: { name: '打招呼', icon: '👋', act: 'wave', mood: 'happy', seconds: 2.2 },
  bow: { name: '鞠躬', icon: '🙇', act: 'bow', mood: 'smile', seconds: 2.3 },
  clap: { name: '拍手', icon: '👏', act: 'clap', mood: 'laugh', seconds: 2.2 },
  heart: { name: '比心', icon: '💗', act: 'heart', mood: 'love', seconds: 2.6 },
  peace: { name: '比 YA', icon: '✌️', act: 'peace', mood: 'wink', seconds: 2.2 },
  jump: { name: '開心跳', icon: '🎉', act: 'jump', mood: 'happy', seconds: 2.4 },
  spin: { name: '轉圈圈', icon: '💫', act: 'spin', mood: 'laugh', seconds: 1.9 },
  proud: { name: '得意', icon: '😎', act: 'proud', mood: 'smug', seconds: 2.2 },
  shy: { name: '害羞', icon: '😳', act: 'shy', mood: 'shy', seconds: 2.6 },
  shrug: { name: '攤手', icon: '🤷', act: 'shrug', mood: 'pout', seconds: 2.2 },
  cry: { name: '哭哭', icon: '😭', act: 'cry', mood: 'cry', seconds: 2.6 },
  stomp: { name: '生氣', icon: '💢', act: 'stomp', mood: 'angry', seconds: 2.2 },
  stretch: { name: '伸懶腰', icon: '🥱', act: 'stretch', mood: 'sleepy', seconds: 2.2 },
  gasp: { name: '嚇一跳', icon: '❗', act: 'gasp', mood: 'wow', seconds: 1.8 },
  think: { name: '想一想', icon: '💭', act: 'think', mood: 'calm', seconds: 2.4 },
  nod: { name: '點點頭', icon: '🎵', act: 'nod', mood: 'smile', seconds: 2 },
};

/** 玩家按鈕上的順序；點點頭留給別人回應用 */
export const PLAYER_EMOTES: EmoteId[] = ['wave', 'bow', 'clap', 'heart', 'peace', 'jump', 'spin', 'proud', 'shy', 'shrug', 'cry', 'stomp', 'stretch', 'gasp', 'think'];

/** 旁邊的人看到這個動作會怎麼回應（每個人隨機挑一個） */
export const REPLIES: Record<EmoteId, EmoteId[]> = {
  wave: ['wave', 'wave', 'bow'],
  bow: ['bow', 'bow', 'nod'],
  clap: ['clap', 'jump', 'peace'],
  heart: ['shy', 'heart', 'shy'],
  peace: ['peace', 'clap', 'proud'],
  jump: ['jump', 'clap', 'clap'],
  spin: ['clap', 'gasp', 'spin'],
  proud: ['clap', 'shrug', 'nod'],
  shy: ['heart', 'nod', 'peace'],
  shrug: ['shrug', 'think', 'nod'],
  cry: ['gasp', 'heart', 'shrug'],
  stomp: ['gasp', 'cry', 'shrug'],
  stretch: ['stretch', 'stretch', 'nod'],
  gasp: ['gasp', 'think', 'gasp'],
  think: ['think', 'shrug', 'nod'],
  nod: ['nod', 'wave', 'peace'],
};

/** 多近的人會回應 */
export const REPLY_RANGE = 3.6;

export const pickReply = (id: EmoteId): EmoteId => {
  const list = REPLIES[id];
  return list[Math.floor(Math.random() * list.length)]!;
};
