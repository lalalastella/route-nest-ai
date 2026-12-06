import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const preflight = process.argv.includes('--preflight');
const failures = [];
const warnings = [];

function read(path) {
  return readFileSync(resolve(root, path), 'utf8');
}

function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}

function requireFile(path, finalOnly = false) {
  if (!existsSync(resolve(root, path))) {
    const message = `Missing required file: ${path}`;
    (preflight && finalOnly ? warnings : failures).push(message);
  }
}

for (const path of ['README.md', 'ai-log.md', 'package.json', 'client/package.json', 'server/package.json']) requireFile(path);
requireFile('readme.txt', true);
requireFile('demo.mp4', true);

const readme = read('README.md');
const todoLines = readme.split('\n').filter((line) => /TODO|\*\/\d/.test(line));
if (todoLines.length) warnings.push(`README still contains ${todoLines.length} final placeholders.`);

if (existsSync(resolve(root, 'readme.txt')) && read('readme.txt') !== readme) {
  failures.push('readme.txt is not identical to README.md.');
}

if (existsSync(resolve(root, 'demo.mp4'))) {
  const sizeMb = statSync(resolve(root, 'demo.mp4')).size / 1024 / 1024;
  if (sizeMb > 200) warnings.push(`demo.mp4 is ${sizeMb.toFixed(1)} MB; confirm Canvas upload limits.`);
}

const tracked = git('ls-files').split('\n');
const forbidden = tracked.filter((path) =>
  /(^|\/)node_modules\//.test(path) ||
  /(^|\/)\.angular\//.test(path) ||
  /(^|\/)dist\//.test(path) ||
  /(^|\/)\.env$/.test(path)
);
if (forbidden.length) failures.push(`Forbidden tracked paths:\n  ${forbidden.join('\n  ')}`);

const branch = git('branch', '--show-current');
if (branch !== 'main' && !branch.startsWith('stella/')) failures.push(`Work branch must be main or Stella-owned; current branch is ${branch}.`);
if (tracked.some((path) => path.includes('codex/frontend-fallback'))) failures.push('Obsolete codex branch text found in tracked path names.');

const projectRange = git('cat-file', '-e', '569d408^{commit}') === '' ? '569d408..HEAD' : 'origin/main..HEAD';
const authors = new Set(git('log', projectRange, '--format=%an <%ae>').split('\n').filter(Boolean));
const allowedAuthors = new Set([
  'Stella Jiang <lalalastella@users.noreply.github.com>',
  'Stella Jiang <yuxuj10@uci.edu>'
]);
if ([...authors].some((author) => !allowedAuthors.has(author))) {
  failures.push(`Unexpected commit author(s): ${[...authors].join(', ')}`);
}

console.log(`Submission verification (${preflight ? 'preflight' : 'strict'})`);
for (const warning of warnings) console.log(`WARN: ${warning}`);
for (const failure of failures) console.error(`FAIL: ${failure}`);

if (failures.length) process.exit(1);
if (!preflight && warnings.length) process.exit(1);
console.log('PASS: repository checks completed.');
