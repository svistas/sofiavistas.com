import { home, type FsNode } from './filesystem.ts';
import type { Line } from './text.ts';

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const lineToHtml = (line: Line): string =>
  line
    .map((span) => {
      if (typeof span === 'string') return escape(span);
      return 'href' in span ? `<a href="${escape(span.href)}">${escape(span.text)}</a>` : escape(span.text);
    })
    .join('');

const nodeToHtml = (node: FsNode): string =>
  node.kind === 'dir'
    ? node.children.map(nodeToHtml).join('')
    : `<section>${node.lines.map((line) => `<div>${lineToHtml(line) || '<br>'}</div>`).join('')}</section>`;

/** Every file as plain HTML, for crawlers and visitors without JavaScript. */
export const staticProfile = (): string => nodeToHtml(home);
