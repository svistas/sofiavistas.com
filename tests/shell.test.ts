import { beforeEach, describe, expect, it } from 'vitest';
import { commands } from '../src/commands.ts';
import { links, roles } from '../src/content.ts';
import { Shell } from '../src/shell.ts';
import { staticProfile } from '../src/static-html.ts';
import { plainText } from '../src/text.ts';

let shell: Shell;
const run = (line: string): string => plainText(shell.run(line).lines);
const prompt = (): string => plainText([shell.prompt]);

beforeEach(() => {
  shell = new Shell();
  shell.run('cd mydir');
});

describe('navigation', () => {
  it('shows the working directory in the prompt', () => {
    expect(prompt()).toBe('sofia@laptop:~/mydir$ ');
    run('cd experience');
    expect(prompt()).toBe('sofia@laptop:~/mydir/experience$ ');
    run('cd ../..');
    expect(prompt()).toBe('sofia@laptop:~$ ');
  });

  it('cannot leave the home directory', () => {
    run('cd ../../../..');
    expect(run('pwd')).toBe('~');
  });

  it('stays put when the target is wrong', () => {
    expect(run('cd nowhere')).toBe('cd: nowhere: No such file or directory');
    expect(run('cd profile.txt')).toBe('cd: profile.txt: Not a directory');
    expect(run('pwd')).toBe('~/mydir');
  });

  it('reads relative and absolute paths', () => {
    run('cd experience');
    expect(run('cat gitlab.md')).toContain('GitLab');
    expect(run('cat ../profile.txt')).toBe(run('cat ~/mydir/profile.txt'));
    expect(run('cat profile.txt/x')).toContain('No such file');
  });
});

describe('commands', () => {
  it('lists every visible command in help and none of the hidden ones', () => {
    const help = run('help');
    for (const { summary, hidden } of commands) expect(help.includes(summary)).toBe(!hidden);
  });

  it('only offers clickable commands that work', () => {
    for (const source of ['help', 'tree', 'ls', 'experience', 'nope', 'kubectl', 'sudo hire sofia']) {
      for (const span of shell.run(source).lines.flat()) {
        if (typeof span === 'string' || !('run' in span)) continue;
        expect(run(span.run)).not.toMatch(/not found|No such/);
      }
    }
  });

  it('shows every role as a Kubernetes job', () => {
    const table = run('kubectl get jobs');
    for (const { slug } of roles) expect(table).toContain(slug);
  });

  it('opens known links only', () => {
    for (const name of Object.keys(links)) {
      expect(shell.run(`open ${name}`).effect).toMatchObject({ type: 'open' });
    }
    expect(shell.run('open constructor').effect).toBeUndefined();
  });

  it('handles unknown and empty input', () => {
    expect(run('vim')).toContain('command not found: vim');
    expect(run('   ')).toBe('');
    expect(shell.history).toEqual(['cd mydir', 'vim']);
  });
});

describe('completion', () => {
  it.each([
    ['exp', 'experience '],
    ['cat pro', 'cat profile.txt '],
    ['cat exp', 'cat experience/'],
    ['cat experience/g', 'cat experience/gitlab.md '],
    ['cat ~/mydir/sk', 'cat ~/mydir/skills.txt '],
    ['open l', 'open linkedin '],
    ['cat zzz', 'cat zzz'],
    ['cd pro', 'cd pro'],
  ])('completes %j to %j', (input, expected) => {
    expect(shell.complete(input).value).toBe(expected);
  });

  it('offers the options when input is ambiguous', () => {
    expect(shell.complete('c')).toEqual({ value: 'c', options: ['contact', 'cd', 'cat', 'clear'] });
  });
});

it('renders all roles as static HTML for crawlers', () => {
  for (const { company } of roles) expect(staticProfile()).toContain(company);
});
