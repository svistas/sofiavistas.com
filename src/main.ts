import type { Effect } from './commands.ts';
import { renderLine } from './render.ts';
import { Shell } from './shell.ts';
import { command, muted, type Line } from './text.ts';

const INTRO = ['cd mydir', 'cat profile.txt', 'tree'];
const SHORTCUTS = ['profile', 'experience', 'skills', 'contact', 'help'];
const KEYSTROKE_MS = 50;

function find<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id);
  if (!(element instanceof type)) throw new Error(`Missing #${id}`);
  return element;
}

const screen = find('screen', HTMLElement);
const output = find('output', HTMLDivElement);
const form = find('prompt', HTMLFormElement);
const ps1 = find('ps1', HTMLSpanElement);
const input = find('input', HTMLInputElement);
const shortcuts = find('shortcuts', HTMLElement);

const shell = new Shell();
const hasMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
let historyIndex = 0;
// On touch screens the intro stays at the greeting instead of following the output.
let followOutput = hasMouse;

function print(line: Line): HTMLElement {
  const row = renderLine(line, runFromClick);
  output.append(row);
  return row;
}

const updatePrompt = (): void => ps1.replaceChildren(renderLine(shell.prompt, runFromClick));

/** Follow the output, but never scroll the command itself out of view. */
function scrollTo(echo: HTMLElement): void {
  if (!followOutput) return;
  screen.scrollTop = screen.scrollHeight;
  if (echo.getBoundingClientRect().top < screen.getBoundingClientRect().top) echo.scrollIntoView();
}

function apply(effect: Effect): void {
  switch (effect.type) {
    case 'clear':
      output.replaceChildren();
      break;
    case 'open':
      if (effect.href.startsWith('mailto:')) location.href = effect.href;
      else window.open(effect.href, '_blank', 'noopener');
      break;
  }
}

function submit(line: string): void {
  const echo = print([...shell.prompt, line]);
  const result = shell.run(line);
  result.lines.forEach(print);
  if (result.effect) apply(result.effect);

  input.value = '';
  historyIndex = shell.history.length;
  updatePrompt();
  scrollTo(echo);
}

function runFromClick(line: string): void {
  submit(line);
  // On touch screens focusing would open the keyboard over the output.
  if (hasMouse) input.focus({ preventScroll: true });
}

function browseHistory(step: -1 | 1): void {
  historyIndex = Math.min(Math.max(historyIndex + step, 0), shell.history.length);
  input.value = shell.history[historyIndex] ?? '';
  input.setSelectionRange(input.value.length, input.value.length);
}

function completeInput(): void {
  const { value, options } = shell.complete(input.value);
  if (options.length > 0 && value === input.value) {
    const echo = print([...shell.prompt, input.value]);
    print([options.join('  ')]);
    scrollTo(echo);
  }
  input.value = value;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  submit(input.value);
});

input.addEventListener('keydown', (event) => {
  if (event.isComposing) return;
  if (event.key === 'ArrowUp') browseHistory(-1);
  else if (event.key === 'ArrowDown') browseHistory(1);
  // An empty prompt leaves Tab alone, so keyboard users can still move around the page.
  else if (event.key === 'Tab' && !event.shiftKey && input.value !== '') completeInput();
  else if (event.key === 'l' && event.ctrlKey) output.replaceChildren();
  else return;
  event.preventDefault();
});

screen.addEventListener('click', (event) => {
  const interactive = event.target instanceof Element && event.target.closest('a, button');
  if (!interactive && getSelection()?.isCollapsed !== false) input.focus({ preventScroll: true });
});

shortcuts.append(renderLine(SHORTCUTS.map((name) => command(name)), runFromClick));

/** Types the intro into the prompt. Any key or click finishes it at once. */
function playIntro(): void {
  const queue = [...INTRO];
  let timer = 0;

  const done = (): void => {
    removeEventListener('keydown', finish, true);
    removeEventListener('pointerdown', finish, true);
    print([muted('Type '), command('help'), muted(' to look around, or pick anything underlined.')]);
    if (followOutput) screen.scrollTop = screen.scrollHeight;
    followOutput = true;
  };

  const finish = (): void => {
    clearTimeout(timer);
    queue.splice(0).forEach(submit);
    done();
  };

  const type = (): void => {
    const [current] = queue;
    if (current === undefined) return done();
    if (input.value.length < current.length) {
      input.value = current.slice(0, input.value.length + 1);
    } else {
      queue.shift();
      submit(current);
    }
    timer = window.setTimeout(type, KEYSTROKE_MS);
  };

  addEventListener('keydown', finish, true);
  addEventListener('pointerdown', finish, true);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  else type();
}

form.hidden = false;
updatePrompt();
if (hasMouse) input.focus();
playIntro();
