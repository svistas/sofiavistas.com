import { learning, links, profile, roles, skills, type Role } from './content.ts';
import { command, heading, muted, type Line } from './text.ts';

export interface FileNode {
  kind: 'file';
  name: string;
  lines: readonly Line[];
}

export interface DirNode {
  kind: 'dir';
  name: string;
  children: readonly FsNode[];
}

export type FsNode = FileNode | DirNode;

/** Path segments below the home directory: [] is ~, ['mydir'] is ~/mydir. */
export type Path = readonly string[];

const file = (name: string, lines: readonly Line[]): FileNode => ({ kind: 'file', name, lines });
const dir = (name: string, children: readonly FsNode[]): DirNode => ({ kind: 'dir', name, children });

const roleFile = (role: Role): FileNode =>
  file(`${role.slug}.md`, [
    [heading(role.company)],
    [role.title],
    [muted(`${role.from} – ${role.to} · ${role.location}`)],
    [],
    ...role.highlights.map((highlight): Line => [`- ${highlight}`]),
    ...(role.link ? [[], ['See ', { text: role.link.label, href: role.link.href }]] : []),
  ]);

export const home: DirNode = dir('~', [
  dir('mydir', [
    file('profile.txt', [
      [`Hi! I am ${profile.name}`],
      ['Nice to meet you 👋'],
      [],
      ...profile.about.map((line): Line => [line]),
      [`📍 ${profile.location}`],
      ['📨 Reach out at ', { text: links.email.label, href: links.email.href }],
    ]),
    dir('experience', roles.map(roleFile)),
    file(
      'skills.txt',
      Object.entries(skills).map(([group, items]): Line => [heading(`${group}: `), items.join(' · ')]),
    ),
    file('learning.txt', [
      [heading('Side quest')],
      [`☸️  ${learning.sideQuest}`],
      [],
      [heading('Courses')],
      ...learning.courses.map(({ name, school }): Line => [`- ${name}`, muted(` (${school})`)]),
      [],
      [heading('Education')],
      ...learning.education.map(({ name, school }): Line => [`- ${name}`, muted(` (${school})`)]),
    ]),
    file('contact.txt', [
      ['Email:    ', { text: links.email.label, href: links.email.href }],
      ['LinkedIn: ', { text: links.linkedin.label, href: links.linkedin.href }],
      ['GitHub:   ', { text: links.github.label, href: links.github.href }],
      ['GitLab:   ', { text: links.gitlab.label, href: links.gitlab.href }],
    ]),
  ]),
]);

export function resolvePath(cwd: Path, input: string): Path {
  const absolute = input === '~' || input.startsWith('~/') || input.startsWith('/');
  const segments = absolute ? [] : [...cwd];
  for (const part of input.replace(/^~/, '').split('/')) {
    if (part === '..') segments.pop();
    else if (part !== '' && part !== '.') segments.push(part);
  }
  return segments;
}

export function lookup(path: Path): FsNode | undefined {
  let node: FsNode = home;
  for (const segment of path) {
    if (node.kind !== 'dir') return undefined;
    const next: FsNode | undefined = node.children.find((child) => child.name === segment);
    if (!next) return undefined;
    node = next;
  }
  return node;
}

export const formatPath = (path: Path): string => ['~', ...path].join('/');

/** A clickable entry. The absolute path keeps it working after the visitor changes directory. */
export function entry(node: FsNode, parent: Path): Line[number] {
  const path = formatPath([...parent, node.name]);
  return node.kind === 'dir'
    ? { ...command(`ls ${path}`, `${node.name}/`), tone: 'dir' }
    : command(`cat ${path}`, node.name);
}
