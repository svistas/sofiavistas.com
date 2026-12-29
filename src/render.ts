import type { Line, Span } from './text.ts';

export type RunCommand = (command: string) => void;

function renderSpan(span: Span, run: RunCommand): Node {
  if (typeof span === 'string') return document.createTextNode(span);

  if ('href' in span) {
    const link = document.createElement('a');
    link.textContent = span.text;
    link.href = span.href;
    if (span.href.startsWith('http')) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
    return link;
  }

  if ('run' in span) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = span.text;
    button.title = span.run;
    if (span.tone) button.classList.add(span.tone);
    button.addEventListener('click', () => run(span.run));
    return button;
  }

  const element = document.createElement(span.strong ? 'strong' : 'span');
  element.textContent = span.text;
  if (span.tone) element.classList.add(span.tone);
  return element;
}

export function renderLine(line: Line, run: RunCommand): HTMLElement {
  const row = document.createElement('div');
  row.className = 'line';
  row.append(...line.map((span) => renderSpan(span, run)));
  return row;
}
