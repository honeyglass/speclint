import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** Copies what a commit of the working tree would hold: the files git tracks or would add. */
export async function copyPackage(target: string) {
  const args = ['ls-files', '--cached', '--others', '--exclude-standard'];
  const { status, stdout } = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  assert.equal(status, 0, 'git ls-files failed');
  // Git still lists a file that was deleted and not staged yet.
  const files = stdout.split('\n').filter(file => file !== '' && existsSync(join(ROOT, file)));
  await Promise.all(files.map(file => cp(join(ROOT, file), join(target, file))));
}
