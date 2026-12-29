// Writes the bug table in README.md from docs/data/bugs.js. With --check, only compares.
import { readFileSync, writeFileSync } from 'node:fs';
import { bugs, groups, number } from '../docs/data/bugs.js';

const SITE = 'https://jayzz55.github.io/redactor5-bugs/';
const START = '<!-- bugs:start -->';
const END = '<!-- bugs:end -->';
const esc = (s) => s.replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function table() {
  return ['| # | Bug | Group |', '|---|---|---|', ...bugs.map((b) => `| ${number(b)} | [${esc(b.title)}](${SITE}#bug-${number(b)}) | ${groups[b.group]} |`)].join('\n');
}
export function updated(readme) {
  return `${readme.split(START)[0]}${START}\n${table()}\n${END}${readme.split(END)[1]}`;
}

if (process.argv[1]?.endsWith('readme.mjs')) {
  const current = readFileSync('README.md', 'utf8');
  if (process.argv.includes('--check')) process.exitCode = current === updated(current) ? 0 : 1;
  else writeFileSync('README.md', updated(current));
}
