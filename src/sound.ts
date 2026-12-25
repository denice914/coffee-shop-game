// 互動用的聲音，全部用程式合成，不用下載音檔。旋律都是公版的古典樂和童謠。
import { PERFORMERS, songSeconds, type PerformerId } from './game/shows.ts';
import type { ChoreId } from './game/scene/chores.ts';

const KEY = 'coffee-sound';

/** 「音名八度:拍數」，沒寫拍數就是一拍；- 是休止。 */
const TUNES = {
  star: 'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2 G5 G5 F5 F5 E5 E5 D5:2 C5 C5 G5 G5 A5 A5 G5:2',
  joy: 'E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:.5 D5:2 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:2',
  elise: 'E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 G#4:.5 B4:.5 C5:1.5 E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:2',
  canon: 'F#5 E5 D5 C#5 B4 A4 B4 C#5 D5:.5 F#5:.5 A5:.5 G5:.5 F#5:.5 D5:.5 F#5:.5 E5:.5 D5:.5 B4:.5 D5:.5 A4:.5 G4:.5 B4:.5 A4:.5 G4:.5 D5:2',
  lullaby: 'E5:.5 E5:.5 G5:2 E5:.5 E5:.5 G5:2 E5:.5 G5:.5 C6 B5:1.5 A5:.5 A5 G5 D5:.5 E5:.5 F5 D5 D5:.5 E5:.5 F5:2',
};
type Tune = keyof typeof TUNES;

/** 每種樂器的音色：波形、音量、餘音秒數、升幾個八度、一拍幾秒 */
const VOICES = {
  piano: { wave: 'triangle', volume: 0.5, tail: 0.9, octave: 0, beat: 0.42 },
  jukebox: { wave: 'square', volume: 0.13, tail: 0.35, octave: 0, beat: 0.34 },
  musicBox: { wave: 'sine', volume: 0.42, tail: 1.4, octave: 1, beat: 0.46 },
} as const;
export type Instrument = keyof typeof VOICES;

const SONGS: Record<Instrument, Tune[]> = {
  piano: ['elise', 'canon', 'joy'],
  jukebox: ['joy', 'star', 'canon'],
  musicBox: ['lullaby', 'star'],
};
const next: Record<Instrument, number> = { piano: 0, jukebox: 0, musicBox: 0 };

let context: AudioContext | null = null;
let master: GainNode | null = null;
let song: GainNode | null = null;
let on = read();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

export const isSoundOn = (): boolean => on;

export function setSound(value: boolean): void {
  on = value;
  try {
    localStorage.setItem(KEY, value ? 'on' : 'off');
  } catch {
    // 不能存就只在這次有效
  }
  if (master) master.gain.value = on ? 0.5 : 0;
}

/** 手機要在手指點下去的當下才准開聲音，所以每次點擊都呼叫。 */
export function unlockSound(): void {
  try {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = on ? 0.5 : 0;
      master.connect(context.destination);
    }
    if (context.state !== 'running' && !document.hidden) void context.resume().catch(() => {});
  } catch {
    context = null; // 沒有聲音也能玩
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) void context?.suspend().catch(() => {});
});

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function frequency(note: string): number {
  const octave = Number(note.at(-1));
  return 440 * 2 ** ((NAMES.indexOf(note.slice(0, -1)) - 9) / 12 + octave - 4);
}

/** 一個音：很快變大聲再慢慢消失；slide 是結束時的頻率。 */
function tone(out: AudioNode, wave: OscillatorType, from: number, at: number, length: number, volume: number, slide = from): void {
  const voice = context!.createOscillator();
  const gain = context!.createGain();
  voice.type = wave;
  voice.frequency.setValueAtTime(from, at);
  if (slide !== from) voice.frequency.exponentialRampToValueAtTime(slide, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  voice.connect(gain).connect(out);
  voice.start(at);
  voice.stop(at + length + 0.02);
}

/** 一小段雜音，只留 pitch 附近的頻率：拍手、快門 */
function noise(at: number, length: number, pitch: number, volume: number): void {
  const source = context!.createBufferSource();
  const band = context!.createBiquadFilter();
  const gain = context!.createGain();
  source.buffer = rustle();
  band.type = 'bandpass';
  band.frequency.value = pitch;
  band.Q.value = 1.2;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(band).connect(gain).connect(master!);
  source.start(at, Math.random() * 0.3, length + 0.02);
}
let hiss: AudioBuffer | null = null;
/** 半秒的雜音，做一次就好 */
function rustle(): AudioBuffer {
  if (hiss) return hiss;
  hiss = context!.createBuffer(1, context!.sampleRate / 2, context!.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return hiss;
}

/** 演奏下一首；前一首會停下來。 */
export function playSong(instrument: Instrument): void {
  if (!context || !master) return;
  const { wave, volume, tail, octave, beat } = VOICES[instrument];
  const tune = SONGS[instrument][next[instrument]++ % SONGS[instrument].length]!;
  duck(TUNES[tune].split(' ').reduce((sum, part) => sum + Number(part.split(':')[1] ?? '1'), 0) * beat + tail);
  song?.disconnect();
  song = context.createGain();
  song.connect(master);
  let at = context.currentTime + 0.08;
  TUNES[tune].split(' ').forEach((part, i) => {
    const [note, beats = '1'] = part.split(':') as [string, string?];
    const length = Number(beats) * beat;
    const pitch = frequency(note) * 2 ** octave;
    tone(song!, wave, pitch, at, length + tail, volume);
    // 低音伴奏
    if (i % 2 === 0) tone(song!, 'triangle', pitch / (instrument === 'musicBox' ? 2 : 4), at, length + tail * 0.6, volume * 0.5);
    at += length;
  });
}

/** 拉的、吹的樂器：聲音持續到音符結束才收掉 */
function held(out: AudioNode, wave: OscillatorType, pitch: number, at: number, length: number, volume: number): void {
  const voice = context!.createOscillator();
  const gain = context!.createGain();
  voice.type = wave;
  voice.frequency.value = pitch;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(volume, at + Math.min(0.06, length * 0.4));
  gain.gain.setValueAtTime(volume * 0.85, Math.max(at + 0.07, at + length - 0.07));
  gain.gain.linearRampToValueAtTime(0.0001, at + length + 0.05);
  voice.connect(gain).connect(out);
  voice.start(at);
  voice.stop(at + length + 0.08);
}

/** 每位樂手的音色：旋律怎麼發聲、伴奏多大聲 */
const LIVE: Record<PerformerId, { low: number; sing(out: AudioNode, pitch: number, at: number, length: number): void }> = {
  guitar: {
    low: 0.2,
    sing(out, pitch, at, length) {
      tone(out, 'triangle', pitch, at, length + 0.7, 0.42);
      tone(out, 'sine', pitch * 2, at, 0.25, 0.1);
    },
  },
  violin: {
    low: 0.12,
    sing(out, pitch, at, length) {
      held(out, 'sawtooth', pitch, at, length, 0.095);
      held(out, 'triangle', pitch * 1.004, at, length, 0.21);
    },
  },
  accordion: {
    low: 0.18,
    sing(out, pitch, at, length) {
      held(out, 'square', pitch, at, length, 0.085);
      held(out, 'sawtooth', pitch * 1.006, at, length, 0.075);
      held(out, 'triangle', pitch * 2, at, length, 0.09);
    },
  },
  trumpet: {
    low: 0.2,
    sing(out, pitch, at, length) {
      held(out, 'sawtooth', pitch, at, Math.max(0.1, length - 0.05), 0.12);
      held(out, 'triangle', pitch, at, Math.max(0.1, length - 0.05), 0.16);
    },
  },
  harp: {
    low: 0.22,
    sing(out, pitch, at, length) {
      tone(out, 'sine', pitch, at, length + 1.7, 0.4);
      // 跟著一串往上的琶音
      if (length > 0.4) [0.5, 1, 1.5, 2].forEach((ratio, i) => tone(out, 'sine', pitch * ratio, at + 0.08 + i * 0.09, 1.1, 0.07));
    },
  },
  handpan: {
    low: 0.16,
    sing(out, pitch, at, length) {
      tone(out, 'sine', pitch / 2, at, length + 1.2, 0.42);
      tone(out, 'sine', pitch, at, length + 0.6, 0.16);
      tone(out, 'triangle', pitch * 1.5, at, 0.12, 0.08);
    },
  },
  flute: {
    low: 0.12,
    sing(out, pitch, at, length) {
      held(out, 'sine', pitch, at, length, 0.26);
      held(out, 'triangle', pitch * 2, at, length, 0.025);
    },
  },
  xylophone: {
    low: 0.16,
    sing(out, pitch, at) {
      tone(out, 'triangle', pitch * 2, at, 0.32, 0.36);
      tone(out, 'sine', pitch * 6, at, 0.08, 0.1);
    },
  },
};

/** 把樂手的整首曲子排進去；skip 是從第幾秒開始 */
function perform(out: AudioNode, id: PerformerId, start: number, skip = 0): void {
  const { notes, beat } = PERFORMERS[id].song;
  const { low, sing } = LIVE[id];
  let when = 0;
  for (const [i, part] of notes.split(' ').entries()) {
    const [name, beats = '1'] = part.split(':') as [string, string?];
    const length = Number(beats) * beat;
    if (name !== '-' && when >= skip) {
      const at = start + when - skip;
      sing(out, frequency(name), at, length);
      // 長音或隔幾個音，墊一個低音
      if (length >= beat * 2 || i % 4 === 0) tone(out, 'triangle', frequency(name) / 4, at, Math.max(length, 0.5) + 0.3, low);
    }
    when += length;
  }
}

/** 現場演奏：從第 skip 秒開始；還沒打開聲音就回傳 false */
export function playLive(id: PerformerId, skip = 0): boolean {
  if (!context || !master) return false;
  stopLive();
  live = context.createGain();
  live.connect(master);
  perform(live, id, context.currentTime + 0.05, skip);
  duck(Math.max(0, songSeconds(PERFORMERS[id].song) - skip), 0.03);
  return true;
}
let live: GainNode | null = null;
export function stopLive(): void {
  live?.disconnect();
  live = null;
  duck(0);
}

/** 短音效 */
export function playEffect(effect: 'cat' | 'dog' | 'quack' | 'squeak' | 'boing' | 'launch' | 'hover' | 'sparkle' | 'hello' | 'clap' | 'shutter' | 'crank'): void {
  if (!context || !master) return;
  const t = context.currentTime + 0.01;
  const sound = (wave: OscillatorType, from: number, to: number, delay: number, length: number, volume: number) => tone(master!, wave, from, t + delay, length, volume, to);
  switch (effect) {
    case 'cat':
      sound('triangle', 620, 980, 0, 0.16, 0.35);
      sound('triangle', 980, 520, 0.13, 0.32, 0.35);
      break;
    case 'dog':
      for (const delay of [0, 0.2]) {
        sound('sawtooth', 420, 170, delay, 0.13, 0.16);
        sound('triangle', 300, 130, delay, 0.15, 0.4);
      }
      break;
    case 'quack':
      for (const delay of [0, 0.19, 0.34]) {
        sound('sawtooth', 520, 330, delay, 0.12, 0.13);
        sound('square', 260, 190, delay, 0.12, 0.06);
      }
      break;
    case 'squeak':
      sound('sine', 1250, 1750, 0, 0.09, 0.22);
      sound('sine', 1500, 2050, 0.12, 0.08, 0.2);
      sound('sine', 1700, 1250, 0.24, 0.13, 0.2);
      break;
    case 'boing':
      for (let i = 0; i < 3; i++) sound('sine', 240, 520, i * 0.45, 0.28, 0.35);
      break;
    case 'launch':
      sound('sawtooth', 70, 420, 0.3, 1.5, 0.12);
      sound('triangle', 900, 260, 1.8, 0.9, 0.2);
      break;
    case 'hover':
      for (let i = 0; i < 6; i++) sound('sine', i % 2 ? 620 : 440, i % 2 ? 440 : 620, i * 0.4, 0.42, 0.22);
      break;
    case 'sparkle':
      ['C6', 'E6', 'G6', 'B6', 'C7'].forEach((note, i) => sound('sine', frequency(note), frequency(note), i * 0.11, 0.7, 0.2));
      break;
    case 'clap':
      // 掌聲：很多下短短的雜音，由密到疏
      for (let i = 0; i < 70; i++) noise(t + (i / 70) ** 1.35 * 2.6 + Math.random() * 0.05, 0.035 + Math.random() * 0.03, 900 + Math.random() * 1500, 0.32 * (1 - (i / 70) * 0.75));
      break;
    case 'crank':
      // 喀啦喀啦轉三下，扭蛋咚咚滾出來
      for (let i = 0; i < 12; i++) noise(t + i * 0.075, 0.03, 1500 + (i % 2) * 700, 0.3);
      for (const [i, delay] of [1.25, 1.5, 1.66].entries()) sound('sine', 260 - i * 30, 150, delay, 0.14, 0.4 - i * 0.1);
      break;
    case 'shutter':
      noise(t, 0.03, 3200, 0.5);
      noise(t + 0.11, 0.05, 2300, 0.4);
      break;
    case 'hello':
      sound('triangle', 660, 880, 0, 0.14, 0.25);
      sound('triangle', 880, 990, 0.12, 0.16, 0.22);
      break;
  }
}

// ---------- 背景音樂 ----------
// 每種曲風有自己的和弦進行、速度和伴奏方式，旋律每小節從和弦音裡即興挑，聽起來不會一直重複。

type ChordKind = 'maj' | 'min' | 'maj7' | 'min7' | 'dom7';
const CHORD_STEPS: Record<ChordKind, number[]> = { maj: [0, 4, 7], min: [0, 3, 7], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10], dom7: [0, 4, 7, 10] };

interface Groove {
  /** 每分鐘幾拍；一拍分兩格（八分音符） */
  bpm: number;
  /** 搖擺感：反拍往後延多少（0 是平均） */
  swing: number;
  /** 一小節一個和弦："根音 種類" */
  chords: string[];
  volume: number;
  /** 一小節 8 格，每格要彈什麼 */
  play(at: number, step: number, chord: number[], root: number, beat: number, roll: () => number): void;
}

let bgm: GainNode | null = null;
let groove: Groove | null = null;
let musicTimer: number | null = null;
let nextAt = 0;
let stepIndex = 0;
let seed = 1;
const roll = (): number => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
};
const NOTE_INDEX = (name: string): number => NAMES.indexOf(name);
const midiHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** 背景音樂用的一個音 */
function note(wave: OscillatorType, midi: number, at: number, length: number, volume: number): void {
  if (!context || !bgm) return;
  tone(bgm, wave, midiHz(midi), at, length, volume);
}

const GROOVES: Record<string, Groove> = {
  pop: {
    bpm: 112, swing: 0, volume: 1, chords: ['C maj', 'G maj', 'A min', 'F maj'],
    play(at, step, chord, root, beat, r) {
      if (step % 4 === 0) note('triangle', root + 36 + (step === 4 ? 7 : 0), at, beat * 1.6, 0.32);
      if (step === 2 || step === 6) for (const n of chord) note('square', root + 60 + n, at, beat * 0.5, 0.025);
      if (step % 2 === 0 && r() < 0.7) note('triangle', root + 72 + chord[Math.floor(r() * chord.length)]!, at, beat * 0.9, 0.12);
    },
  },
  piano: {
    bpm: 70, swing: 0, volume: 1, chords: ['F maj7', 'E min7', 'D min7', 'C maj7'],
    play(at, step, chord, root, beat, r) {
      if (step === 0) note('sine', root + 36, at, beat * 8, 0.3);
      const up = [...chord, ...chord.map((n) => n + 12)];
      note('triangle', root + 60 + up[step % up.length]!, at, beat * 2.5, 0.09);
      if (step === 5 && r() < 0.6) note('sine', root + 79 + chord[Math.floor(r() * chord.length)]!, at, beat * 3, 0.07);
    },
  },
  jazz: {
    bpm: 124, swing: 0.33, volume: 1, chords: ['D min7', 'G dom7', 'C maj7', 'A dom7'],
    play(at, step, chord, root, beat, r) {
      // 走路貝斯：每拍一個音，最後一拍往下一個和弦靠
      if (step % 2 === 0) note('triangle', root + 36 + (step === 6 ? 11 : chord[(step / 2) % chord.length]!), at, beat * 1.7, 0.3);
      if (step === 3 || (step === 6 && r() < 0.5)) for (const n of chord) note('triangle', root + 60 + n, at, beat * 0.8, 0.035);
      if (r() < 0.3) note('sine', root + 72 + chord[Math.floor(r() * chord.length)]! + (r() < 0.2 ? 2 : 0), at, beat * 1.2, 0.1);
    },
  },
  bossa: {
    bpm: 100, swing: 0, volume: 1, chords: ['C maj7', 'D min7', 'E min7', 'D dom7'],
    play(at, step, chord, root, beat, r) {
      if (step === 0 || step === 3) note('sine', root + 36, at, beat * 2.4, 0.32);
      if (step === 4 || step === 7) note('sine', root + 43, at, beat * 1.4, 0.26);
      if ([0, 3, 5].includes(step)) for (const n of chord.slice(1)) note('triangle', root + 60 + n, at, beat * 1.1, 0.04);
      if (step % 2 === 1 && r() < 0.35) note('sine', root + 76 + chord[Math.floor(r() * chord.length)]!, at, beat * 1.6, 0.08);
    },
  },
  chiptune: {
    bpm: 138, swing: 0, volume: 1, chords: ['A min', 'F maj', 'C maj', 'G maj'],
    play(at, step, chord, root, beat, r) {
      note('square', root + 36 + (step % 2 ? 12 : 0), at, beat * 0.45, 0.06);
      note('square', root + 72 + chord[step % chord.length]!, at, beat * 0.4, 0.025);
      if (step % 4 === 0 && r() < 0.8) note('triangle', root + 84 + chord[Math.floor(r() * chord.length)]!, at, beat * 1.5, 0.06);
    },
  },
};

/** 正在當背景音樂放的唱片 */
let disc: PerformerId | null = null;

function tick(): void {
  if (context && bgm && disc && context.state === 'running') {
    // 快播完才排下一輪，中間停一下
    if (nextAt < context.currentTime) nextAt = context.currentTime + 0.05;
    if (nextAt < context.currentTime + 0.4) {
      perform(bgm, disc, nextAt);
      nextAt += songSeconds(PERFORMERS[disc].song) + 2.5;
    }
    return;
  }
  if (!context || !bgm || !groove || context.state !== 'running') return;
  const beat = 60 / groove.bpm / 2;
  if (nextAt < context.currentTime) nextAt = context.currentTime + 0.05;
  while (nextAt < context.currentTime + 0.4) {
    const step = stepIndex % 8;
    const [name, kind] = groove.chords[Math.floor(stepIndex / 8) % groove.chords.length]!.split(' ') as [string, ChordKind];
    const at = nextAt + (step % 2 ? groove.swing * beat : 0);
    groove.play(at, step, CHORD_STEPS[kind], NOTE_INDEX(name), beat, roll);
    nextAt += beat;
    stepIndex++;
  }
}

/** 放哪一種背景音樂；null 是關掉 */
export function setMusic(style: string | null): void {
  const next = style ? (GROOVES[style] ?? null) : null;
  const record = style && Object.hasOwn(PERFORMERS, style) ? (style as PerformerId) : null;
  if (next === groove && record === disc) return;
  // 唱片是整首先排好的，換歌要把舊的停掉
  if (disc) {
    bgm?.disconnect();
    bgm = null;
  }
  nextAt = 0;
  disc = record;
  groove = next;
  stepIndex = 0;
  seed = 7;
  if (!groove && !disc) {
    if (musicTimer !== null) clearInterval(musicTimer);
    musicTimer = null;
    bgm?.disconnect();
    bgm = null;
    return;
  }
  musicTimer ??= window.setInterval(() => {
    if (context && master && !bgm) {
      bgm = context.createGain();
      bgm.gain.value = 0.55;
      bgm.connect(master);
    }
    tick();
  }, 120);
}

/** 互動家具彈奏時，背景音樂先小聲一點 */
function duck(seconds: number, low = 0.12): void {
  if (!context || !bgm) return;
  const now = context.currentTime;
  bgm.gain.cancelScheduledValues(now);
  bgm.gain.setValueAtTime(low, now);
  bgm.gain.setValueAtTime(low, now + seconds);
  bgm.gain.linearRampToValueAtTime(0.55, now + seconds + 1.5);
}

// ---------- 操作的聲音 ----------
// 手上在做什麼，就每隔一小段時間響一下；和畫面上的手部動作同一個節拍。

/** 嘶嘶聲：蒸氣、油鍋、倒水。頻率從 from 滑到 to */
function hissing(at: number, length: number, from: number, to: number, volume: number): void {
  const source = context!.createBufferSource();
  const band = context!.createBiquadFilter();
  const gain = context!.createGain();
  source.buffer = rustle();
  source.loop = true;
  band.type = 'bandpass';
  band.Q.value = 0.8;
  band.frequency.setValueAtTime(from, at);
  band.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(volume * GRIT, at + length * 0.25);
  gain.gain.linearRampToValueAtTime(0.0001, at + length);
  source.connect(band).connect(gain).connect(master!);
  source.start(at, Math.random() * 0.4);
  source.stop(at + length + 0.02);
}
/** 雜音過濾以後只剩一點點大聲，要放大才和其他聲音差不多 */
const GRIT = 2.8;
const grit = (at: number, length: number, pitch: number, volume: number) => noise(at, length, pitch, volume * GRIT);
const some = (from: number, to: number) => from + Math.random() * (to - from);
/** 小小的一聲：木頭、陶瓷、金屬 */
const tap = (at: number, pitch: number, length: number, volume: number, wave: OscillatorType = 'sine', slide = pitch) => tone(master!, wave, pitch, at, length, volume, slide);
/** 端出烤盤：先一聲金屬，再輕輕放下 */
const tray = { every: 0.7, beat: (t: number, i: number) => (i === 0 ? (grit(t, 0.09, 420, 0.3), tap(t, 1500, 0.12, 0.06, 'triangle')) : grit(t, 0.06, 900, 0.1)) };

const WORK: Record<ChoreId, { every: number; beat(t: number, i: number): void }> = {
  // 豆子倒進去，一粒一粒的
  beans: { every: 0.3, beat: (t) => { for (let k = 0; k < 7; k++) grit(t + some(0, 0.28), 0.018, some(1900, 3400), some(0.08, 0.2)); } },
  // 手搖磨豆機
  crank: { every: 0.36, beat: (t) => { hissing(t, 0.3, 620, 980, 0.2); for (let k = 0; k < 4; k++) grit(t + k * 0.075, 0.02, some(1300, 1900), 0.13); } },
  // 熱水沖下去，咕嘟咕嘟
  tea: { every: 0.45, beat: (t) => { hissing(t, 0.45, 1500, 2300, 0.06); tap(t + some(0, 0.2), some(420, 620), 0.09, 0.09, 'sine', some(700, 950)); } },
  stir: { every: 0.55, beat: (t) => { hissing(t, 0.4, 480, 720, 0.12); tap(t + 0.1, some(1500, 1750), 0.05, 0.025); } },
  whisk: { every: 0.17, beat: (t, i) => { grit(t, 0.07, i % 2 ? 2100 : 1700, 0.13); tap(t, i % 2 ? 2500 : 2300, 0.03, 0.018); } },
  ovenIn: tray, cookies: tray, sponge: tray, croissants: tray, pies: tray, puddings: tray,
  steamer: { every: 0.8, beat: (t) => hissing(t, 0.75, 4200, 2600, 0.1) },
  // 油鍋滋滋響，偶爾啪一聲
  fry: { every: 0.32, beat: (t) => { hissing(t, 0.36, 4300, 5200, 0.07); if (Math.random() < 0.6) grit(t + some(0, 0.3), 0.02, some(2200, 3600), 0.16); } },
  peek: { every: 9, beat: () => {} },
  // 蒸氣打奶泡，再倒進杯子
  milk: { every: 0.6, beat: (t, i) => (i < 1 ? hissing(t, 0.6, 5200, 3600, 0.12) : (hissing(t, 0.5, 900, 1500, 0.08), tap(t + 0.1, 380, 0.1, 0.07, 'sine', 640))) },
  drip: { every: 0.38, beat: (t) => { tap(t, some(820, 1050), 0.07, 0.1, 'sine', some(430, 560)); tap(t + 0.17, some(900, 1200), 0.06, 0.06, 'sine', 560); } },
  // 雪克杯：冰塊撞杯壁
  shake: { every: 0.19, beat: (t, i) => { grit(t, 0.05, i % 2 ? 2900 : 2300, 0.24); tap(t, i % 2 ? 1750 : 1500, 0.04, 0.05, 'triangle'); } },
  matcha: { every: 0.14, beat: (t, i) => grit(t, 0.08, i % 2 ? 2500 : 2000, 0.1) },
  pipe: { every: 0.45, beat: (t) => tap(t, some(230, 270), 0.24, 0.09, 'triangle', some(330, 390)) },
  dust: { every: 0.24, beat: (t) => grit(t, 0.1, some(4800, 6000), 0.07) },
  flip: { every: 0.75, beat: (t, i) => { hissing(t, 0.6, 3600, 4300, 0.06); if (i % 2 === 1) tap(t + 0.2, 260, 0.16, 0.12, 'sine', 520); } },
  scoop: { every: 0.5, beat: (t) => { hissing(t, 0.22, 700, 1300, 0.2); tap(t + 0.3, 190, 0.09, 0.14, 'sine', 120); } },
  // 盤子放到桌上：輕輕一聲瓷器
  place: { every: 9, beat: (t) => { tap(t + 0.24, 2100, 0.09, 0.03, 'triangle'); grit(t + 0.24, 0.05, 700, 0.12); } },
  // 收桌子：盤子疊三下，再擦桌子
  clear: { every: 0.22, beat: (t, i) => { if (i < 3) { tap(t + 0.05, 1900 + i * 260, 0.1, 0.035, 'triangle'); tap(t + 0.07, 3100 + i * 300, 0.06, 0.015); } else grit(t, 0.16, i % 2 ? 1500 : 1900, 0.1); } },
  wipe: { every: 0.26, beat: (t, i) => { grit(t, 0.16, i % 2 ? 1500 : 1900, 0.1); tap(t + 0.03, i % 2 ? 1150 : 1350, 0.08, 0.018, 'sine', i % 2 ? 1500 : 1050); } },
  mop: { every: 0.4, beat: (t, i) => hissing(t, 0.36, i % 2 ? 620 : 900, i % 2 ? 900 : 620, 0.16) },
  fix: { every: 0.28, beat: (t) => { grit(t, 0.03, 2600, 0.18); tap(t, some(1300, 1500), 0.05, 0.05, 'triangle'); } },
  tidy: { every: 0.32, beat: (t) => grit(t, 0.07, some(2700, 3500), 0.12) },
  note: { every: 0.21, beat: (t) => grit(t, 0.09, some(3800, 4700), 0.06) },
  dustOff: { every: 0.29, beat: (t) => grit(t, 0.05, some(700, 1000), 0.08) },
  polish: { every: 0.3, beat: (t, i) => { grit(t, 0.12, i % 2 ? 2300 : 2700, 0.06); if (i % 5 === 4) tap(t + 0.1, 2600, 0.12, 0.012); } },
  arrange: { every: 0.9, beat: (t) => tap(t + 0.3, 1900, 0.08, 0.02, 'triangle') },
  lounge: { every: 9, beat: () => {} },
};
/** 這個動作隔幾秒響一下 */
export const workEvery = (id: ChoreId): number => WORK[id].every;
export function playWork(id: ChoreId, step: number): void {
  if (context && master && on) WORK[id].beat(context.currentTime + 0.01, step);
}

/** 廚房和店裡的小聲音：機器做好、餐點完成、拿起、放下、收錢、推門、搞砸 */
const CUES = {
  ding: (t: number) => [1047, 1568].forEach((pitch, i) => tap(t + i * 0.03, pitch, 0.9, 0.13)),
  ready: (t: number) => [784, 1047].forEach((pitch, i) => tap(t + i * 0.1, pitch, 0.35, 0.12, 'triangle')),
  pick: (t: number) => (tap(t, 2050, 0.09, 0.09), tap(t + 0.02, 3100, 0.06, 0.04)),
  serve: (t: number) => (grit(t, 0.03, 1100, 0.12), tap(t, 1650, 0.16, 0.09), tap(t + 0.05, 2480, 0.12, 0.05)),
  coin: (t: number) => [1976, 2637].forEach((pitch, i) => tap(t + i * 0.07, pitch, i ? 0.35 : 0.09, 0.06, 'triangle')),
  door: (t: number) => [2093, 1661, 2349].forEach((pitch, i) => tap(t + i * 0.09, pitch, 0.55, 0.05)),
  oops: (t: number) => tap(t, 330, 0.4, 0.12, 'triangle', 150),
};
export function playCue(cue: keyof typeof CUES): void {
  if (context && master && on) CUES[cue](context.currentTime + 0.01);
}
