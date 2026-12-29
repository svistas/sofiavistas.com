/** Terminal output is data, not HTML. Only render.ts and static-html.ts turn it into markup. */
export type Tone = 'user' | 'dir' | 'muted' | 'error';

export interface StyledSpan {
  text: string;
  tone?: Tone;
  strong?: boolean;
}

export interface LinkSpan {
  text: string;
  href: string;
}

/** Clickable text that runs a command, so the site also works without typing. */
export interface CommandSpan {
  text: string;
  run: string;
  tone?: Tone;
}

export type Span = string | StyledSpan | LinkSpan | CommandSpan;
export type Line = readonly Span[];

export const muted = (text: string): StyledSpan => ({ text, tone: 'muted' });
export const heading = (text: string): StyledSpan => ({ text, tone: 'user', strong: true });
export const command = (run: string, text = run): CommandSpan => ({ text, run });
export const error = (text: string): Line => [{ text, tone: 'error' }];

export const plainText = (lines: readonly Line[]): string =>
  lines
    .map((line) => line.map((span) => (typeof span === 'string' ? span : span.text)).join(''))
    .join('\n');
