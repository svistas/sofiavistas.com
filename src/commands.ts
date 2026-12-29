import { links, profile, roles } from './content.ts';
import { entry, formatPath, lookup, resolvePath, type DirNode, type Path } from './filesystem.ts';
import { command, error, heading, muted, type Line } from './text.ts';

export type Effect = { type: 'clear' } | { type: 'open'; href: string };

export interface Result {
  lines: readonly Line[];
  cwd?: Path;
  effect?: Effect;
}

export interface Context {
  cwd: Path;
  history: readonly string[];
}

export interface Command {
  name: string;
  summary: string;
  usage?: string;
  /** Left out of `help`, for visitors who explore. */
  hidden?: boolean;
  /** What Tab completes after the command name. */
  completes?: 'path' | 'dir' | readonly string[];
  run(args: readonly string[], context: Context): Result;
}

const print = (...lines: Line[]): Result => ({ lines });

const cat: Command['run'] = (args, { cwd }) => {
  if (args.length === 0) return print(error('cat: which file? Try: cat profile.txt'));
  return {
    lines: args.flatMap((arg): readonly Line[] => {
      const node = lookup(resolvePath(cwd, arg));
      if (!node) return [error(`cat: ${arg}: No such file or directory`)];
      if (node.kind === 'dir') return [error(`cat: ${arg}: Is a directory`)];
      return node.lines;
    }),
  };
};

/** `skills` and friends work from any directory. */
const shortcut = (name: string, fileName: string, summary: string): Command => ({
  name,
  summary,
  run: (_args, context) => cat([`~/mydir/${fileName}`], context),
});

function treeLines(node: DirNode, path: Path, indent = ''): Line[] {
  return node.children.flatMap((child, index) => {
    const last = index === node.children.length - 1;
    const line: Line = [`${indent}${last ? '└── ' : '├── '}`, entry(child, path)];
    if (child.kind === 'file') return [line];
    return [line, ...treeLines(child, [...path, child.name], `${indent}${last ? '    ' : '│   '}`)];
  });
}

const openTargets = Object.keys(links);

export const commands: readonly Command[] = [
  {
    name: 'help',
    summary: 'list the commands',
    run: () =>
      print(
        ...commands
          .filter(({ hidden }) => !hidden)
          .map(({ name, usage, summary }): Line => {
            const label = usage ?? name;
            const padding = ' '.repeat(Math.max(1, 14 - label.length));
            return [command(name, label), padding, muted(summary)];
          }),
        [],
        [muted('Tab completes, ↑ and ↓ browse history. Underlined text is clickable.')],
      ),
  },
  shortcut('profile', 'profile.txt', 'who I am'),
  {
    name: 'experience',
    summary: 'where I have worked',
    run: () =>
      print(
        ...roles.flatMap((role): Line[] => [
          [
            heading(role.company),
            muted(`  ${role.from} – ${role.to}  `),
            command(`cat ~/mydir/experience/${role.slug}.md`, 'details'),
          ],
          [role.title],
        ]),
      ),
  },
  shortcut('skills', 'skills.txt', 'what I work with'),
  shortcut('learning', 'learning.txt', 'courses and side quests'),
  shortcut('contact', 'contact.txt', 'how to reach me'),
  {
    name: 'ls',
    usage: 'ls [dir]',
    summary: 'list a directory',
    completes: 'path',
    run: (args, { cwd }) => {
      const target = args.find((arg) => !arg.startsWith('-')) ?? '.';
      const path = resolvePath(cwd, target);
      const node = lookup(path);
      if (!node) return print(error(`ls: ${target}: No such file or directory`));
      if (node.kind === 'file') return print([entry(node, path.slice(0, -1))]);
      return print(node.children.flatMap((child) => [entry(child, path), '  ']));
    },
  },
  {
    name: 'cd',
    usage: 'cd [dir]',
    summary: 'change directory',
    completes: 'dir',
    run: ([target = '~'], { cwd }) => {
      const path = resolvePath(cwd, target);
      const node = lookup(path);
      if (!node) return print(error(`cd: ${target}: No such file or directory`));
      if (node.kind === 'file') return print(error(`cd: ${target}: Not a directory`));
      return { lines: [], cwd: path };
    },
  },
  {
    name: 'cat',
    usage: 'cat <file>',
    summary: 'read a file',
    completes: 'path',
    run: cat,
  },
  {
    name: 'tree',
    usage: 'tree [dir]',
    summary: 'show everything',
    completes: 'dir',
    run: (args, { cwd }) => {
      const target = args[0] ?? '.';
      const path = resolvePath(cwd, target);
      const node = lookup(path);
      if (node?.kind !== 'dir') return print(error(`tree: ${target}: No such directory`));
      return print([{ text: target, tone: 'dir', strong: true }], ...treeLines(node, path));
    },
  },
  {
    name: 'open',
    usage: 'open <link>',
    summary: openTargets.join(' or '),
    completes: openTargets,
    run: ([target = '']) => {
      const link = Object.entries(links).find(([name]) => name === target)?.[1];
      if (!link) return print(error(`open: choose one of: ${openTargets.join(', ')}`));
      return {
        lines: [['Opening ', { text: link.label, href: link.href }]],
        effect: { type: 'open', href: link.href },
      };
    },
  },
  {
    name: 'clear',
    summary: 'clear the screen',
    run: () => ({ lines: [], effect: { type: 'clear' } }),
  },
  {
    name: 'whoami',
    summary: 'the short version',
    hidden: true,
    run: () => print([`${profile.name}, ${profile.headline}`]),
  },
  {
    name: 'pwd',
    summary: 'print the current directory',
    hidden: true,
    run: (_args, { cwd }) => print([formatPath(cwd)]),
  },
  {
    name: 'echo',
    summary: 'repeat after me',
    hidden: true,
    run: (args) => print([args.join(' ')]),
  },
  {
    name: 'history',
    summary: 'show previous commands',
    hidden: true,
    run: (_args, { history }) =>
      print(...history.map((line, index): Line => [`${String(index + 1).padStart(4)}  ${line}`])),
  },
  {
    name: 'kubectl',
    summary: 'my career as a cluster',
    hidden: true,
    completes: ['get'],
    run: (args) => {
      if (args[0] !== 'get' || !/^jobs?$/.test(args[1] ?? '')) {
        return print(['Try: ', command('kubectl get jobs')]);
      }
      const row = (name: string, status: string, years: string): string =>
        `${name.padEnd(14)}${status.padEnd(10)}${years}`;
      return print(
        [muted(row('NAME', 'STATUS', 'YEARS'))],
        ...roles.map(({ slug, from, to }): Line => [
          row(slug, 'Complete', `${from.slice(-4)}–${to.slice(-4)}`),
        ]),
      );
    },
  },
  {
    name: 'sudo',
    summary: 'nice try',
    hidden: true,
    run: (args) =>
      args.join(' ') === 'hire sofia'
        ? print(['Permission granted. 🎉 Next step: ', command('contact')])
        : print(error('sofia is not in the sudoers file. This incident will be reported.')),
  },
];

export const findCommand = (name: string): Command | undefined =>
  commands.find((candidate) => candidate.name === name);
