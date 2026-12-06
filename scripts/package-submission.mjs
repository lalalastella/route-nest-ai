import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, '..', 'RouteNest_AI_A5_Group7.zip');
const staging = mkdtempSync(resolve(tmpdir(), 'routenest-submission-'));
const packageRoot = resolve(staging, 'route-nest-ai');

try {
  copyFileSync(resolve(root, 'README.md'), resolve(root, 'readme.txt'));
  execFileSync(process.execPath, [resolve(root, 'scripts/verify-submission.mjs')], { cwd: root, stdio: 'inherit' });

  mkdirSync(packageRoot, { recursive: true });
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root })
    .toString('utf8')
    .split('\0')
    .filter(Boolean);

  for (const relativePath of tracked) {
    const source = resolve(root, relativePath);
    if (!existsSync(source)) continue;
    const target = resolve(packageRoot, relativePath);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(source, target, { recursive: true });
  }

  for (const required of ['readme.txt', 'demo.mp4']) {
    const source = resolve(root, required);
    const target = resolve(packageRoot, required);
    if (existsSync(source)) copyFileSync(source, target);
  }

  rmSync(output, { force: true });
  execFileSync('zip', ['-q', '-r', output, 'route-nest-ai'], { cwd: staging, stdio: 'inherit' });
  console.log(`Created ${output}`);
} catch {
  console.error('Submission package was not created. Resolve the verification messages above, then run this command again.');
  process.exitCode = 1;
} finally {
  rmSync(staging, { recursive: true, force: true });
}
