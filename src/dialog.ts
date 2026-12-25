// 遊戲自己的小視窗，取代手機內建的跳窗：問要不要、告訴玩家一件事、請玩家打字。
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

interface Options {
  yes?: string;
  no?: string | undefined;
  /** 最上面的大圖示 */
  icon?: string;
  /** 下面的小字 */
  note?: string;
  /** 要玩家打字：一開始填什麼、最多幾個字 */
  input?: { value: string; most: number };
  /** 幾個選一個：點了就決定 */
  choices?: Choice[];
}

export interface Choice {
  id: string;
  icon: string;
  name: string;
  about: string;
  /** 現在用的 */
  on: boolean;
}
let picked: string | null = null;

const field = $<HTMLInputElement>('dialog-input');
let answer: ((yes: boolean) => void) | null = null;

function open(text: string, { yes = '好', no, icon = '☕', note = '', input, choices }: Options): Promise<boolean> {
  close(false);
  $('dialog-icon').textContent = icon;
  $('dialog-text').textContent = text;
  $('dialog-note').textContent = note;
  $('dialog-note').hidden = !note;
  $('dialog-yes').textContent = yes;
  $('dialog-no').textContent = no ?? '';
  $('dialog-no').hidden = !no;
  field.hidden = !input;
  picked = null;
  $('dialog-choices').hidden = !choices;
  $('dialog-yes').hidden = !!choices;
  $('dialog-choices').replaceChildren(
    ...(choices ?? []).map(({ id, icon: face, name, about, on }) => {
      const button = document.createElement('button');
      button.classList.toggle('on', on);
      button.append(...([['i', face], ['b', name], ['small', about]] as const).map(([tag, words]) => Object.assign(document.createElement(tag), { textContent: words })));
      button.addEventListener('click', () => {
        picked = id;
        close(true);
      });
      return button;
    }),
  );
  if (input) Object.assign(field, { value: input.value, maxLength: input.most });
  $('dialog').classList.toggle('typing', !!input);
  $('dialog').hidden = false;
  return new Promise((done) => (answer = done));
}

function close(yes: boolean): void {
  const done = answer;
  answer = null;
  field.blur();
  $('dialog').hidden = true;
  done?.(yes);
}

/** 換畫面時，還開著的問題當作「不要」 */
export const dismiss = (): void => close(false);

/** 問一個問題；按「好」回傳 true */
export const ask = (text: string, options: Options = {}): Promise<boolean> => open(text, { no: '先不要', ...options });

/** 幾個選一個；不想改就回傳 null */
export const choose = async (text: string, choices: Choice[], icon: string, note = ''): Promise<string | null> => ((await open(text, { choices, icon, note, no: '不改了' })) ? picked : null);

/** 只是告訴玩家一件事 */
export const notice = async (text: string, icon = '💡', note = ''): Promise<void> => void (await open(text, { yes: '知道了', icon, ...(note && { note }) }));

/** 請玩家打字；不想改就回傳 null */
export const askText = async (text: string, value: string, most: number, icon = '✏️'): Promise<string | null> =>
  (await open(text, { yes: '就用這個', no: '不改了', icon, note: `最多 ${most} 個字`, input: { value, most } })) ? field.value : null;

$('dialog-yes').addEventListener('click', () => close(true));
$('dialog-no').addEventListener('click', () => close(false));
field.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing) close(true);
});
// 點視窗外面也算「不要」；正在打字時點外面只是收鍵盤
$('dialog').addEventListener('click', (event) => {
  if (event.target === $('dialog') && field.hidden) close(false);
});
