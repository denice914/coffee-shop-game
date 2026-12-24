// 熟客故事的演出劇本：每一章分成幾拍，每一拍一句字幕，加上兩位主角的位置、動作和道具。
// 位置以舞台中心為準（單位約等於公尺）：x 往右、y 往鏡頭。a 是故事裡的第一位熟客，b 是第二位。
import type { EmoteId } from './emotes.ts';
import type { GuestId } from './guests.ts';
import { MENU, type ItemId } from './menu.ts';
import { LESSONS, lessonTitle } from './recipes.ts';
import type { Act, Mood } from './scene/people.ts';
import type { PetMood } from './scene/pets.ts';
import { CHAPTERS, STORIES, type StoryId } from './stories.ts';

export type Spot = [number, number];

/** 舞台上的道具；模型在 scene/props.ts */
export type PropId =
  | 'spill' | 'finish' | 'ring' | 'flowers'
  | 'easel' | 'drawing' | 'papers' | 'manuscript' | 'cover' | 'signing'
  | 'crate' | 'telescope' | 'projector'
  | 'laptop' | 'pancakes' | 'podium' | 'micStand' | 'camera'
  | 'recipe' | 'mixing' | 'invitation' | 'stroller' | 'bookstack' | 'original' | 'kittens' | 'album' | 'lightStick';

export type Fx = 'confetti' | 'hearts' | 'sparkle' | 'stars' | 'meteors';
export type Sound = 'boing' | 'sparkle' | 'hello' | 'cat' | 'clap' | 'shutter' | 'song';

/** 一個人在這一拍做什麼；沒寫的就維持上一拍（動作和表情除外） */
export interface Cue {
  /** 一開始站在哪裡（從畫面外走進來時用） */
  from?: Spot;
  to?: Spot;
  /** 用跑的 */
  run?: true;
  act?: Act;
  mood?: Mood;
  talk?: true;
  /** 頭上冒的小圖示 */
  icon?: string;
  /** 面向哪裡；預設看著對方 */
  face?: 'front' | 'away';
  /** 端著的餐點 */
  hold?: ItemId;
}

export interface Beat {
  text: string;
  /** 走到定位後再停幾秒 */
  seconds?: number;
  a?: Cue;
  b?: Cue;
  /** 旁邊的人和坐著的客人一起做的動作 */
  crowd?: EmoteId;
  /** 道具擺在舞台上的位置，或拿在誰手上；null 就收起來 */
  props?: Partial<Record<PropId, Spot | 'a' | 'b' | null>>;
  /** 小貓天狼在哪裡、在做什麼 */
  kitten?: { at: Spot | 'a' | 'b' | 'crate'; mood: PetMood };
  fx?: Fx;
  sound?: Sound;
  /** 鏡頭拉近 */
  close?: true;
  /** 這一拍拍下照片 */
  photo?: true;
}

export interface Scene {
  icon: string;
  title: string;
  /** 白天、晚上，或把燈關掉 */
  light: 'day' | 'night' | 'dark';
  /** 有沒有旁邊圍觀的人（大日子才有） */
  audience: boolean;
  /** 大日子之後的事：小貓已經長大 */
  later?: true;
  beats: Beat[];
}

const L: Spot = [-0.55, 0];
const R: Spot = [0.55, 0];

type Script = Pick<Scene, 'light' | 'beats'>;

const SCRIPTS: Record<StoryId, [Script, Script, Script, Script]> = {
  // ---------- 晨跑和美式：a 林小姐、b 阿凱 ----------
  love: [
    {
      light: 'day',
      beats: [
        { text: '林小姐剛拿到早上的第一杯美式。', a: { from: [0.9, 0], to: [0.55, 0], act: 'carry', mood: 'smile', hold: 'americano', face: 'front' }, b: { from: [-5.2, 0.1], to: [-5.2, 0.1] } },
        { text: '阿凱晨跑完衝進店裡，煞車不及——', a: { act: 'gasp', mood: 'wow', icon: '❗' }, b: { to: [-0.35, 0.05], run: true, act: 'gasp', mood: 'wow' }, props: { spill: [0.15, 0.42] }, sound: 'boing' },
        { text: '「對不起、對不起！我請你再喝一杯，好不好？」', a: { act: 'shrug', mood: 'smile' }, b: { act: 'bow', mood: 'worried', icon: '💦' }, close: true },
        { text: '重新端上來的兩杯咖啡，冒著暖暖的熱氣。', a: { act: 'carry', mood: 'happy', hold: 'americano' }, b: { act: 'carry', mood: 'shy', hold: 'americano', icon: '☕' }, props: { spill: null }, close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '隔天早上，又遇到了。再隔天也是。', a: { from: [-4.6, 0], to: L, act: 'wave', mood: 'happy', icon: '👋' }, b: { from: [4.6, 0], to: R, act: 'wave', mood: 'happy', icon: '👋' } },
        { text: '「明天也是這個時間？」「那，第一杯就一起喝吧。」', a: { act: 'nod', mood: 'smile', talk: true }, b: { act: 'think', mood: 'shy', talk: true }, close: true },
        { text: '從此，早上的第一杯咖啡，都是兩個人的。', a: { act: 'carry', mood: 'happy', hold: 'latte' }, b: { act: 'carry', mood: 'happy', hold: 'americano', icon: '💗' }, fx: 'hearts', close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '馬拉松那天，林小姐帶著店裡的外帶杯，守在終點線。', a: { from: [1.6, 0.1], to: [1.6, 0.1], act: 'carry', mood: 'worried', hold: 'americano', face: 'away' }, b: { from: [-5.4, 0], to: [-5.4, 0] }, props: { finish: [0.55, -0.1] } },
        { text: '「最後一百公尺！加油——！」', a: { act: 'jump', mood: 'wow', talk: true, icon: '📣' }, b: { to: [-1.7, 0], run: true, mood: 'worried' } },
        { text: '完賽了！', a: { to: [1.45, 0.1], act: 'clap', mood: 'laugh' }, b: { to: [0.6, 0.05], run: true, act: 'cheer', mood: 'laugh', face: 'front' }, fx: 'confetti', sound: 'sparkle' },
        { text: '阿凱接過那杯咖啡，說這是喝過最好喝的一杯。', a: { act: 'heart', mood: 'love' }, b: { act: 'carry', mood: 'love', hold: 'americano', icon: '💗' }, close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '阿凱深吸一口氣，把林小姐帶到店中間。', a: { from: [-4.2, 0], to: L, mood: 'smile' }, b: { from: [-3.2, 0], to: R, mood: 'worried', icon: '💓' }, crowd: 'think' },
        { text: '「第一次見面，我把你的咖啡撞翻了……」', a: { act: 'think', mood: 'smile' }, b: { act: 'shy', mood: 'shy', talk: true }, close: true },
        { text: '「以後每天早上的第一杯，都讓我陪你喝，好嗎？」', seconds: 4, a: { act: 'gasp', mood: 'wow', icon: '❗' }, b: { act: 'kneel', mood: 'love', talk: true }, props: { ring: 'b' }, crowd: 'gasp', sound: 'sparkle', close: true },
        { text: '「我願意！」', a: { act: 'cry', mood: 'laugh', icon: '💗' }, b: { act: 'kneel', mood: 'happy' }, crowd: 'jump', fx: 'hearts', sound: 'clap' },
        { text: '整間店的掌聲，好久好久都沒有停。', seconds: 4.4, a: { to: [-0.36, 0], act: 'carry', mood: 'love', face: 'front' }, b: { to: [0.36, 0], act: 'heart', mood: 'love', face: 'front' }, props: { ring: null, flowers: 'a' }, crowd: 'clap', fx: 'confetti', sound: 'clap', photo: true },
      ],
    },
  ],
  // ---------- 一起做一本書：a 小光、b 雪莉 ----------
  book: [
    {
      light: 'day',
      beats: [
        { text: '小光坐在窗邊畫素描，畫得好專心。', a: { from: [-0.75, 0.05], to: [-0.75, 0.05], act: 'work', mood: 'calm' }, b: { from: [4.4, 0], to: [1.15, 0], mood: 'calm' }, props: { easel: [-0.1, 0.12] } },
        { text: '雪莉偷偷看了一眼：「你的線條，好溫柔。」', a: { act: 'gasp', mood: 'shy', icon: '❗' }, b: { to: [0.7, 0], act: 'think', mood: 'smile', talk: true }, close: true },
        { text: '小光紅著耳朵，把那張畫送給了雪莉。', a: { act: 'shy', mood: 'shy' }, b: { act: 'carry', mood: 'love', icon: '✨' }, props: { easel: null, drawing: 'b' }, fx: 'sparkle', close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '「我的新小說，想請你來畫封面。」', a: { from: L, to: L, act: 'gasp', mood: 'wow', icon: '❗' }, b: { from: [4.4, 0], to: [0.62, 0], act: 'bow', mood: 'smile', talk: true } },
        { text: '兩人把草稿鋪了滿地，越聊越起勁。', a: { act: 'work', mood: 'happy', icon: '💡' }, b: { act: 'nod', mood: 'happy', talk: true, icon: '✏️' }, props: { papers: [0, 0.3] } },
        { text: '一抬頭，才發現已經要打烊了。', a: { act: 'stretch', mood: 'sleepy' }, b: { act: 'stretch', mood: 'sleepy' } },
      ],
    },
    {
      light: 'night',
      beats: [
        { text: '書稿完成了！雪莉第一個拿來給小光看。', a: { from: L, to: L, act: 'wave', mood: 'happy' }, b: { from: [4.6, 0], to: [0.6, 0], run: true, act: 'carry', mood: 'laugh', icon: '📖' }, props: { manuscript: 'b' } },
        { text: '「封面，我也畫好了。」小光把畫板轉過來。', a: { act: 'proud', mood: 'smug', talk: true }, b: { act: 'carry', mood: 'wow' }, props: { cover: [-1.5, 0.05] } },
        { text: '畫的，正是這家店窗邊的那個座位。', seconds: 3.8, a: { act: 'shy', mood: 'smile' }, b: { act: 'cry', mood: 'love', icon: '💗' }, props: { manuscript: null }, fx: 'sparkle', sound: 'sparkle', close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '新書發表會開始了！讀者一大早就來排隊。', a: { from: [-3, -0.05], to: [-0.45, -0.2], mood: 'happy', act: 'wave', face: 'front' }, b: { from: [-2.2, -0.05], to: [0.45, -0.2], act: 'wave', mood: 'happy', face: 'front' }, props: { signing: [0, 0.3] }, crowd: 'wave' },
        { text: '「這個故事，是在這間店裡寫完的。謝謝大家。」', a: { act: 'nod', mood: 'smile', face: 'front' }, b: { act: 'bow', mood: 'shy', talk: true, face: 'front' }, crowd: 'clap', sound: 'clap', close: true },
        { text: '讀者一個接一個，請兩位作者簽名。', a: { act: 'work', mood: 'smile', face: 'front', icon: '🖋️' }, b: { act: 'work', mood: 'happy', face: 'front', icon: '🖋️' }, crowd: 'jump' },
        { text: '翻到最後一頁，寫著：「獻給這間咖啡店的店長。」', seconds: 4.6, a: { act: 'peace', mood: 'wink', face: 'front' }, b: { act: 'heart', mood: 'love', face: 'front' }, crowd: 'clap', fx: 'confetti', sound: 'clap', photo: true },
      ],
    },
  ],
  // ---------- 星星和小貓：a 小鈴、b 星博士 ----------
  stars: [
    {
      light: 'day',
      beats: [
        { text: '小鈴在店門口，聽見小小的喵喵聲。', a: { from: [-0.85, 0], to: [-0.85, 0], act: 'pat', mood: 'worried', icon: '❔' }, b: { from: [4.6, 0], to: [4.6, 0] }, kitten: { at: [0, 0.2], mood: 'sit' }, sound: 'cat' },
        { text: '星博士抱來一個紙箱，還鋪上了自己的圍巾。', a: { act: 'clap', mood: 'happy' }, b: { to: [0.95, 0], act: 'carry', mood: 'smile', icon: '📦' }, props: { crate: 'b' }, kitten: { at: [0, 0.2], mood: 'stand' } },
        { text: '小貓在紙箱裡轉了兩圈，呼嚕呼嚕睡著了。', a: { act: 'heart', mood: 'love' }, b: { act: 'nod', mood: 'love', icon: '💤' }, props: { crate: [0, 0.2] }, kitten: { at: 'crate', mood: 'sleep' }, close: true },
      ],
    },
    {
      light: 'night',
      beats: [
        { text: '兩人輪流照顧小貓，今天換星博士餵飯。', a: { from: [-0.9, 0], to: [-0.9, 0], act: 'clap', mood: 'happy' }, b: { from: [0.8, 0], to: [0.8, 0], act: 'pat', mood: 'smile', icon: '🐟' }, kitten: { at: [0, 0.2], mood: 'happy' }, sound: 'cat' },
        { text: '「夜空裡最亮的那顆星，叫做天狼星。」', a: { act: 'think', mood: 'smile' }, b: { act: 'proud', mood: 'smile', talk: true, icon: '🌟' }, kitten: { at: [0, 0.2], mood: 'sit' } },
        { text: '「那你就叫天狼！」小貓喵了一聲，好像很滿意。', a: { act: 'jump', mood: 'laugh', talk: true }, b: { act: 'clap', mood: 'laugh' }, kitten: { at: [0, 0.2], mood: 'happy' }, fx: 'sparkle', sound: 'cat', close: true },
      ],
    },
    {
      light: 'night',
      beats: [
        { text: '打烊後，星博士教小鈴用望遠鏡找星座。', a: { from: [-4.4, 0], to: [-0.8, 0], act: 'think', mood: 'calm' }, b: { from: [0.95, 0], to: [0.95, 0], act: 'proud', mood: 'smile', talk: true }, props: { telescope: [0, 0.05] }, kitten: { at: [-0.42, 0.36], mood: 'sit' } },
        { text: '「找到了！那顆就是天狼星！」', a: { act: 'jump', mood: 'laugh', talk: true, icon: '🌟' }, b: { act: 'clap', mood: 'happy' }, kitten: { at: [-0.42, 0.36], mood: 'happy' }, fx: 'stars', sound: 'sparkle' },
        { text: '「下次的流星雨，我們帶天狼一起去看吧。」', a: { act: 'carry', mood: 'love', talk: true }, b: { act: 'nod', mood: 'shy', icon: '💗' }, kitten: { at: 'a', mood: 'sleep' }, close: true },
      ],
    },
    {
      light: 'dark',
      beats: [
        { text: '店裡的燈一盞一盞關掉，觀星會開始了。', a: { from: [-0.8, 0], to: [-0.8, 0], act: 'carry', mood: 'smile', face: 'front' }, b: { from: [4.6, 0], to: [0.85, 0], act: 'wave', mood: 'happy', talk: true, face: 'front' }, props: { projector: [0, 0.3] }, kitten: { at: 'a', mood: 'stand' }, crowd: 'think' },
        { text: '星博士打開投影機，整面牆都變成了星空。', a: { act: 'carry', mood: 'wow' }, b: { act: 'proud', mood: 'smile' }, kitten: { at: 'a', mood: 'stand' }, crowd: 'gasp', fx: 'stars', sound: 'sparkle' },
        { text: '「快看！是流星！」', a: { act: 'carry', mood: 'laugh', talk: true, icon: '🌠' }, b: { act: 'jump', mood: 'laugh', talk: true }, kitten: { at: 'a', mood: 'happy' }, crowd: 'jump', fx: 'meteors', sound: 'sparkle' },
        { text: '大家閉上眼睛許願，天狼在小鈴懷裡睡著了。', seconds: 4.6, a: { act: 'carry', mood: 'love', face: 'front' }, b: { to: [0.5, 0], act: 'heart', mood: 'love', face: 'front' }, kitten: { at: 'a', mood: 'sleep' }, crowd: 'heart', fx: 'meteors', photo: true },
      ],
    },
  ],
  // ---------- 部落客和偶像：a 布丁、b 小葵 ----------
  idol: [
    {
      light: 'day',
      beats: [
        { text: '小葵練完舞，躲在角落偷偷吃甜點。', a: { from: [-4.6, 0], to: [-1.1, 0], act: 'think', mood: 'calm', icon: '❔' }, b: { from: [0.7, 0], to: [0.7, 0], act: 'carry', mood: 'happy', hold: 'pudding', face: 'away' } },
        { text: '「你該不會是……電視上的那個小葵？」', a: { to: L, act: 'gasp', mood: 'wow', talk: true }, b: { act: 'gasp', mood: 'wow', icon: '❗' }, sound: 'boing' },
        { text: '「噓——拜託幫我保密！」布丁用力點了點頭。', a: { act: 'nod', mood: 'smile' }, b: { act: 'shy', mood: 'shy', talk: true, icon: '🤫' }, close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '布丁寫了一篇文章：〈小葵最愛的十種甜點〉。', a: { from: [-0.6, 0], to: [-0.6, 0], act: 'work', mood: 'happy' }, b: { from: [4.6, 0], to: [4.6, 0] }, props: { laptop: [0.02, 0.25] } },
        { text: '「第一名是格子鬆餅？你怎麼知道！」', a: { act: 'proud', mood: 'smug' }, b: { to: [0.75, 0], run: true, act: 'jump', mood: 'laugh', talk: true, icon: '🧇' } },
        { text: '兩人約好，每個星期都來試一種新甜點。', a: { act: 'carry', mood: 'happy', hold: 'cake' }, b: { act: 'carry', mood: 'love', hold: 'waffle', icon: '💗' }, fx: 'hearts', close: true },
      ],
    },
    {
      light: 'night',
      beats: [
        { text: '出道前一晚，小葵緊張得什麼都吃不下。', a: { from: [-4.4, 0], to: [-0.8, 0], mood: 'worried', act: 'think' }, b: { from: [0.8, 0], to: [0.8, 0], act: 'cry', mood: 'worried', icon: '💧' } },
        { text: '布丁點了一大份鬆餅：「先吃飽，明天再發光。」', a: { act: 'proud', mood: 'smile', talk: true }, b: { act: 'gasp', mood: 'wow' }, props: { pancakes: [0, 0.3] } },
        { text: '兩人把鬆餅吃得一乾二淨，小葵終於笑了。', a: { act: 'peace', mood: 'laugh' }, b: { act: 'clap', mood: 'laugh', icon: '✨' }, fx: 'sparkle', close: true },
      ],
    },
    {
      light: 'night',
      beats: [
        { text: '粉絲見面會開始！小葵揮著手跑上台。', a: { from: [-1.35, 0.35], to: [-1.35, 0.35], act: 'clap', mood: 'laugh' }, b: { from: [4.6, -0.2], to: [0.25, -0.2], run: true, act: 'wave', mood: 'laugh', face: 'front' }, props: { podium: [0.25, -0.2], micStand: [0.25, 0.2] }, crowd: 'jump', sound: 'clap' },
        { text: '「這首歌，要送給陪我吃鬆餅的那個朋友。」', a: { act: 'gasp', mood: 'wow', icon: '❗' }, b: { act: 'heart', mood: 'love', talk: true, face: 'front' }, close: true, crowd: 'clap' },
        { text: '全場跟著一起搖，布丁在台下拍個不停。', seconds: 4.4, a: { act: 'carry', mood: 'laugh', icon: '📸' }, b: { act: 'dance', mood: 'laugh', talk: true, face: 'front', icon: '🎵' }, props: { camera: 'a' }, crowd: 'peace', fx: 'sparkle', sound: 'song' },
        { text: '最後，大家靠在一起——「一、二、三！」', seconds: 4.4, a: { to: [-0.55, 0.1], act: 'peace', mood: 'happy', face: 'front' }, b: { act: 'peace', mood: 'wink', face: 'front' }, props: { camera: null, micStand: null }, crowd: 'peace', fx: 'confetti', sound: 'clap', photo: true },
      ],
    },
  ],
};

/** 大日子之後的三段生活 */
const AFTER_SCRIPTS: Record<StoryId, [Script, Script, Script]> = {
  love: [
    {
      light: 'day',
      beats: [
        { text: '林小姐和阿凱手牽手走進店裡，兩個人都笑得有點神祕。', a: { from: [-4.6, 0], to: L, mood: 'happy', icon: '💗' }, b: { from: [-5.6, 0.05], to: R, mood: 'shy' } },
        { text: '「這個，第一張要送給你們。」', a: { act: 'carry', mood: 'love', talk: true, face: 'front' }, b: { act: 'clap', mood: 'laugh', face: 'front' }, props: { invitation: 'a' }, sound: 'sparkle', close: true },
        { text: '手寫的喜帖上，畫著當初撞翻的那杯美式。', seconds: 4, a: { act: 'carry', mood: 'love' }, b: { act: 'bow', mood: 'happy', icon: '💌' }, fx: 'hearts', close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '結婚後的第一個早上，門在老時間被推開了。', a: { from: [-4.6, 0], to: L, act: 'wave', mood: 'happy', icon: '👋' }, b: { from: [-5.5, 0.05], to: R, act: 'stretch', mood: 'sleepy' } },
        { text: '「老樣子？」「嗯，老樣子。」', a: { act: 'nod', mood: 'smile', talk: true }, b: { act: 'peace', mood: 'wink', talk: true }, close: true },
        { text: '一樣的兩杯咖啡，戴著一樣的戒指的兩隻手。', a: { act: 'carry', mood: 'love', hold: 'americano' }, b: { act: 'carry', mood: 'love', hold: 'lemonade', icon: '💍' }, fx: 'hearts', close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '今天進門的，還有一台圓滾滾的嬰兒車。', a: { from: [-4.6, 0.05], to: [-0.95, 0.05], act: 'heart', mood: 'love' }, b: { from: [4.6, 0], to: [0.95, 0], act: 'wave', mood: 'laugh', icon: '👶' }, props: { stroller: [0, 0.12] }, sound: 'hello' },
        { text: '「寶寶第一次出門，當然要來這裡。」', a: { act: 'nod', mood: 'happy', talk: true }, b: { act: 'proud', mood: 'smug', talk: true }, close: true },
        { text: '寶寶盯著杯子上的奶泡，咯咯笑了起來。', a: { act: 'carry', mood: 'laugh', hold: 'latte' }, b: { act: 'clap', mood: 'laugh', icon: '🍼' }, fx: 'sparkle', close: true },
        { text: '「來，三個人一起看這邊——」', seconds: 4.4, a: { act: 'peace', mood: 'happy', face: 'front' }, b: { act: 'peace', mood: 'happy', face: 'front' }, crowd: 'clap', fx: 'confetti', sound: 'clap', photo: true },
      ],
    },
  ],
  book: [
    {
      light: 'day',
      beats: [
        { text: '小光抱著高高的一疊書，差點看不到路。', a: { from: [-4.6, 0], to: L, act: 'carry', mood: 'worried', icon: '💦' }, b: { from: [4.4, 0], to: R, act: 'gasp', mood: 'wow' }, props: { bookstack: 'a' } },
        { text: '「再版了！再版了！」雪莉難得這麼大聲。', a: { act: 'carry', mood: 'laugh' }, b: { act: 'jump', mood: 'laugh', talk: true, icon: '🎉' }, sound: 'sparkle' },
        { text: '兩人說，店裡一定要留一套，給每個來喝咖啡的人看。', a: { act: 'proud', mood: 'happy' }, b: { act: 'bow', mood: 'smile' }, props: { bookstack: [0, 0.2] }, fx: 'confetti', close: true },
      ],
    },
    {
      light: 'night',
      beats: [
        { text: '雪莉翻開新的筆記本：「第二本，我想寫一位店長。」', a: { from: L, to: L, act: 'think', mood: 'smile' }, b: { from: R, to: R, act: 'carry', mood: 'smile', talk: true }, props: { manuscript: 'b' } },
        { text: '「很會做蛋糕，還養了一店的貓狗。」', a: { act: 'gasp', mood: 'wow', icon: '❗' }, b: { act: 'think', mood: 'wink', talk: true }, close: true },
        { text: '小光轉過頭來看著你，偷偷畫了起來。', a: { act: 'work', mood: 'laugh', face: 'front' }, b: { act: 'nod', mood: 'happy', icon: '✏️', face: 'front' }, props: { easel: [-0.05, 0.22] }, fx: 'sparkle' },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '「我們在轉角租了一間小工作室！」', a: { from: [-4.6, 0], to: [-0.95, 0], act: 'cheer', mood: 'laugh', talk: true }, b: { from: [4.6, 0], to: [0.95, 0], act: 'clap', mood: 'happy' }, sound: 'hello' },
        { text: '兩人合力搬來一幅好大的畫，是當年那張封面原稿。', a: { act: 'proud', mood: 'happy' }, b: { act: 'heart', mood: 'love', icon: '🖼️' }, props: { original: [0, 0.05] }, fx: 'sparkle', sound: 'sparkle' },
        { text: '「故事是在這裡開始的，就讓它留在這裡吧。」', seconds: 4.4, a: { act: 'bow', mood: 'smile', face: 'front' }, b: { act: 'peace', mood: 'love', face: 'front' }, crowd: 'clap', fx: 'confetti', sound: 'clap', photo: true },
      ],
    },
  ],
  stars: [
    {
      light: 'day',
      beats: [
        { text: '門口走進一隻威風凜凜的大貓，後面跟著小鈴。', a: { from: [-4.8, 0], to: [-0.8, 0], act: 'wave', mood: 'happy' }, b: { from: [0.85, 0], to: [0.85, 0], act: 'gasp', mood: 'wow', icon: '❗' }, kitten: { at: [0, 0.3], mood: 'walk' }, sound: 'cat' },
        { text: '「牠真的是……當年紙箱裡的那隻？」', a: { act: 'proud', mood: 'smug' }, b: { act: 'think', mood: 'wow', talk: true }, kitten: { at: [0, 0.3], mood: 'sit' }, close: true },
        { text: '天狼喵了一聲，在星博士腳邊躺了下來。', a: { act: 'clap', mood: 'laugh' }, b: { act: 'shy', mood: 'love', icon: '🐾' }, kitten: { at: [0.45, 0.42], mood: 'sleep' }, fx: 'hearts', close: true },
      ],
    },
    {
      light: 'dark',
      beats: [
        { text: '星博士架好望遠鏡，請大家輪流看。', a: { from: [-0.9, 0], to: [-0.9, 0], act: 'think', mood: 'smile' }, b: { from: [0.75, 0], to: [0.75, 0], act: 'nod', mood: 'happy', talk: true }, props: { telescope: [0, 0.05] }, fx: 'stars' },
        { text: '「看到那顆小小的了嗎？它的名字，叫做天狼。」', a: { act: 'gasp', mood: 'wow', icon: '⭐' }, b: { act: 'proud', mood: 'love', talk: true }, sound: 'sparkle', close: true },
        { text: '被命名的那位，只是打了一個大大的呵欠。', a: { act: 'clap', mood: 'laugh' }, b: { act: 'shrug', mood: 'laugh' }, kitten: { at: [-0.45, 0.42], mood: 'sleep' }, fx: 'meteors' },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '小鈴捧著籃子，小心翼翼地走進來。', a: { from: [-4.6, 0], to: [-0.85, 0], act: 'carry', mood: 'love' }, b: { from: [0.95, 0], to: [0.95, 0], act: 'think', mood: 'calm', icon: '❔' }, props: { kittens: 'a' } },
        { text: '「天狼當媽媽了！一次三隻！」', a: { act: 'cheer', mood: 'laugh', talk: true }, b: { act: 'jump', mood: 'laugh', icon: '🎉' }, props: { kittens: [0, 0.22] }, sound: 'cat', close: true },
        { text: '小貓的名字是織女、牛郎和小熊，全都是星星。', a: { act: 'heart', mood: 'love' }, b: { act: 'nod', mood: 'love', talk: true }, kitten: { at: [0.55, 0.45], mood: 'happy' }, fx: 'stars', close: true },
        { text: '「大家靠近一點，看鏡頭喔——」', seconds: 4.4, a: { act: 'peace', mood: 'happy', face: 'front' }, b: { act: 'peace', mood: 'happy', face: 'front' }, crowd: 'peace', fx: 'hearts', sound: 'clap', photo: true },
      ],
    },
  ],
  idol: [
    {
      light: 'day',
      beats: [
        { text: '小葵一路跑進店裡，手上高高舉著一張大唱片。', a: { from: [-0.7, 0], to: [-0.7, 0], act: 'gasp', mood: 'wow' }, b: { from: [4.8, 0], to: [0.7, 0], run: true, act: 'carry', mood: 'laugh', icon: '💿' }, props: { album: 'b' }, sound: 'hello' },
        { text: '「你看封底！你看封底！」', a: { act: 'think', mood: 'smile' }, b: { act: 'carry', mood: 'laugh', talk: true, face: 'front' }, close: true },
        { text: '封底最下面，小小地寫著：「謝謝那家有鬆餅的店。」', seconds: 4, a: { act: 'cry', mood: 'laugh', icon: '💧' }, b: { act: 'carry', mood: 'love', face: 'front' }, fx: 'hearts', close: true },
      ],
    },
    {
      light: 'day',
      beats: [
        { text: '布丁背著一台全新的大相機出現了。', a: { from: [-4.6, 0], to: L, act: 'proud', mood: 'smug', icon: '📸' }, b: { from: [0.75, 0], to: [0.75, 0], act: 'gasp', mood: 'wow' } },
        { text: '「從今天起，我是小葵的專屬攝影師！」', a: { act: 'peace', mood: 'laugh', talk: true }, b: { act: 'jump', mood: 'laugh' }, sound: 'sparkle' },
        { text: '第一張工作照，就在這家店裡，喀嚓！', a: { act: 'carry', mood: 'happy' }, b: { act: 'heart', mood: 'wink', face: 'front' }, props: { camera: 'a' }, fx: 'sparkle', sound: 'shutter', close: true },
      ],
    },
    {
      light: 'night',
      beats: [
        { text: '巡迴的最後一晚結束了，小葵推開門：「我回來了。」', a: { from: [-1.3, 0.3], to: [-1.3, 0.3], act: 'wave', mood: 'happy' }, b: { from: [4.6, 0], to: [0.6, 0], act: 'bow', mood: 'smile', talk: true } },
        { text: '沒有舞台，也沒有燈光，只有一支麥克風。', a: { act: 'clap', mood: 'love' }, b: { to: [0.25, -0.1], act: 'shy', mood: 'love', face: 'front' }, props: { micStand: [0.25, 0.28] }, crowd: 'clap' },
        { text: '最後一首歌，她想唱給這家店聽。', seconds: 4.6, a: { act: 'carry', mood: 'love' }, b: { act: 'dance', mood: 'laugh', talk: true, face: 'front', icon: '🎵' }, props: { lightStick: 'a' }, crowd: 'nod', fx: 'stars', sound: 'song' },
        { text: '唱完那一刻，每個人的眼睛都亮亮的。', seconds: 4.4, a: { to: [-0.6, 0.1], act: 'peace', mood: 'laugh', face: 'front' }, b: { act: 'heart', mood: 'love', face: 'front' }, props: { micStand: null, lightStick: null }, crowd: 'clap', fx: 'confetti', sound: 'clap', photo: true },
      ],
    },
  ],
};

/** 要演的一齣戲：故事的某一章，或打烊後的大合照。傳給朋友的手機也用這個格式 */
export type Programme =
  | { kind: 'story'; story: StoryId; chapter: number; crowd: GuestId[] }
  | { kind: 'photo'; icon: string; title: string; text: string; crowd: GuestId[] }
  /** 打烊後熟客教店長做拿手點心 */
  | { kind: 'lesson'; guest: GuestId; crowd: GuestId[] };

/** 教點心：拿出食譜、一起攪拌、端出成品。a 是熟客，b 是店長 */
function lessonScene(guest: GuestId): Scene {
  const { item, lines } = LESSONS[guest];
  const run = guest === 'runner';
  return {
    icon: '📜',
    title: `${lessonTitle(guest)}：${MENU[item].name}`,
    light: 'night',
    audience: false,
    beats: [
      { text: lines[0], seconds: 4, a: { from: [-4.6, 0], to: L, ...(run && { run: true as const }), act: 'carry', mood: 'happy', talk: true }, b: { from: R, to: R, act: 'gasp', mood: 'wow', icon: '❔' }, props: { recipe: 'a' }, sound: 'sparkle' },
      { text: lines[1], seconds: 4, a: { to: [-0.75, 0], act: 'work', mood: 'smile', talk: true, icon: '💡' }, b: { to: [0.75, 0], act: 'work', mood: guest === 'blogger' ? 'worried' : 'calm' }, props: { recipe: null, mixing: [0, 0.2] } },
      { text: lines[2], seconds: 4.4, a: { to: L, act: 'clap', mood: 'laugh', talk: true, icon: '💗' }, b: { to: R, act: 'carry', mood: 'love', hold: item, face: 'front' }, props: { mixing: null }, fx: 'confetti', sound: 'clap', close: true },
    ],
  };
}

const CHAPTER_NAMES = ['第一章', '第二章', '第三章'];

export function sceneOf(programme: Programme): Scene {
  if (programme.kind === 'photo') {
    const { icon, title, text } = programme;
    return {
      icon,
      title,
      light: 'night',
      audience: true,
      beats: [
        { text, seconds: 2.4, crowd: 'wave' },
        { text: '「大家看這邊——一、二、三！」', seconds: 3.4, crowd: 'peace', fx: 'confetti', photo: true },
      ],
    };
  }
  if (programme.kind === 'lesson') return lessonScene(programme.guest);
  const { icon, title, finale, after } = STORIES[programme.story];
  const later = programme.chapter - CHAPTERS;
  if (later >= 0) return { icon: '🌷', title: `${title}・後來：${after[later]!.title}`, audience: later === after.length - 1, later: true, ...AFTER_SCRIPTS[programme.story][later]! };
  const big = programme.chapter === 3;
  return {
    icon: big ? finale.icon : icon,
    title: big ? finale.name : `${title}・${CHAPTER_NAMES[programme.chapter]}`,
    audience: big,
    ...SCRIPTS[programme.story][programme.chapter]!,
  };
}

/** 這齣戲的主角；教點心時另一位是店長，大合照沒有主角 */
export const starsOf = (programme: Programme): readonly GuestId[] => (programme.kind === 'story' ? STORIES[programme.story].pair : programme.kind === 'lesson' ? [programme.guest] : []);
