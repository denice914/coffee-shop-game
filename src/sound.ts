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
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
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

/** 演奏下一首；前一首會停下來。 */
export function playSong(instrument: Instrument): void {
  if (!context || !master) return;
  const { wave, volume, tail, octave, beat } = VOICES[instrument];
  const tune = SONGS[instrument][next[instrument]++ % SONGS[instrument].length]!;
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
export function playEffect(effect: 'cat' | 'dog' | 'boing' | 'launch' | 'hover' | 'sparkle' | 'hello'): void {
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
    case 'hello':
      sound('triangle', 660, 880, 0, 0.14, 0.25);
      sound('triangle', 880, 990, 0.12, 0.16, 0.22);
      break;
  }
}
