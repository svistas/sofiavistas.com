import { commands, findCommand, type Result } from './commands.ts';
import { formatPath, lookup, resolvePath, type Path } from './filesystem.ts';
import { command, error, type Line } from './text.ts';

export interface Completion {
  value: string;
  /** Candidates to show when the input is still ambiguous. */
  options: readonly string[];
}

/** Terminal state and behaviour. Knows nothing about the DOM, so it can be tested directly. */
export class Shell {
  #cwd: Path = [];
  #history: string[] = [];

  get history(): readonly string[] {
    return this.#history;
  }

  get prompt(): Line {
    return [
      { text: 'sofia@laptop', tone: 'user', strong: true },
      ':',
      { text: formatPath(this.#cwd), tone: 'dir', strong: true },
      '$ ',
    ];
  }

  run(input: string): Result {
    const line = input.trim();
    const [name, ...args] = line.split(/\s+/);
    if (!name) return { lines: [] };

    this.#history.push(line);
    const found = findCommand(name);
    if (!found) {
      return { lines: [[...error(`command not found: ${name}`), '. Try ', command('help')]] };
    }

    const result = found.run(args, { cwd: this.#cwd, history: this.#history });
    if (result.cwd) this.#cwd = result.cwd;
    return result;
  }

  complete(input: string): Completion {
    const start = input.search(/\S*$/);
    const before = input.slice(0, start);
    const word = input.slice(start);
    const { prefix, options } = this.#candidates(before.trim(), word);

    const stem = word.slice(prefix.length);
    const matches = options.filter((option) => option.startsWith(stem));
    const [only] = matches;
    if (only === undefined) return { value: input, options: [] };
    if (matches.length === 1) {
      return { value: before + prefix + only + (only.endsWith('/') ? '' : ' '), options: [] };
    }
    return { value: before + prefix + commonPrefix(matches), options: matches };
  }

  #candidates(before: string, word: string): { prefix: string; options: readonly string[] } {
    if (before === '') {
      return { prefix: '', options: commands.filter(({ hidden }) => !hidden).map(({ name }) => name) };
    }
    const completes = findCommand(before.split(/\s+/)[0] ?? '')?.completes;
    if (completes === undefined) return { prefix: '', options: [] };
    if (typeof completes !== 'string') return { prefix: '', options: completes };

    const prefix = word.slice(0, word.lastIndexOf('/') + 1);
    const parent = lookup(resolvePath(this.#cwd, prefix));
    if (parent?.kind !== 'dir') return { prefix, options: [] };
    return {
      prefix,
      options: parent.children
        .filter((child) => completes === 'path' || child.kind === 'dir')
        .map((child) => (child.kind === 'dir' ? `${child.name}/` : child.name)),
    };
  }
}

function commonPrefix(words: readonly string[]): string {
  return words.reduce((prefix, word) => {
    let length = 0;
    while (length < prefix.length && prefix[length] === word[length]) length++;
    return prefix.slice(0, length);
  });
}
