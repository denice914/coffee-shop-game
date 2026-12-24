// 互動用的聲音，全部用程式合成，不用下載音檔。旋律都是公版的古典樂和童謠。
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
  hiss ??= (() => {
    const buffer = context!.createBuffer(1, context!.sampleRate / 2, context!.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  })();
  const source = context!.createBufferSource();
  const band = context!.createBiquadFilter();
  const gain = context!.createGain();
  source.buffer = hiss;
  band.type = 'bandpass';
  band.frequency.value = pitch;
  band.Q.value = 1.2;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(band).connect(gain).connect(master!);
  source.start(at, Math.random() * 0.3, length + 0.02);
}
let hiss: AudioBuffer | null = null;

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

function tick(): void {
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
  if (next === groove) return;
  groove = next;
  stepIndex = 0;
  seed = 7;
  if (!groove) {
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
function duck(seconds: number): void {
  if (!context || !bgm) return;
  const now = context.currentTime;
  bgm.gain.cancelScheduledValues(now);
  bgm.gain.setValueAtTime(0.12, now);
  bgm.gain.setValueAtTime(0.12, now + seconds);
  bgm.gain.linearRampToValueAtTime(0.55, now + seconds + 1.5);
}
