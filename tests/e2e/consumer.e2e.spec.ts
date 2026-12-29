import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import type { TestContext } from 'node:test';
import { it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import manifest from '../../package.json' with { type: 'json' };

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

// pnpm's layout: the package and what it may import lie side by side, apart from the consumer's.
const BESIDE = 'node_modules/.pnpm/speclint/node_modules';
const PACKAGE = `${BESIDE}/@honeyglass/speclint`;

const DECLARED = Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies });
const INSTALLED = ['eslint', 'typescript', 'jiti', '@types/node', '@honeyglass/utils'];

const FILES = {
  'package.json': '{ "name": "consumer", "private": true, "type": "module" }\n',
  'eslint.config.ts': `import { defineConfig } from 'eslint/config';
import speclint from '@honeyglass/speclint';

export default defineConfig([
  speclint.configs.recommended,
  { files: ['**/*.ts'], rules: { '@typescript-eslint/no-inferrable-types': 'error' } },
]);
`,
  'faults.ts': `import { readFile } from 'node:fs/promises';

const empty: string = '';

export const read = async (path: string, isLate: boolean) => {
  if (!isLate) return empty;
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    throw new Error('the file is late', { cause: error });
  }
};
`,
};

it('resolves the three entries to the installed package and loads them', async t => {
  const folder = await consumerFor(t);
  const { resolve } = createRequire(join(folder, 'package.json'));
  const plugin = resolve('@honeyglass/speclint');
  const resolver = resolve('@honeyglass/speclint/resolver');
  const tester = resolve('@honeyglass/speclint/rule-tester');
  assert.deepEqual(
    [plugin, resolver, tester],
    [
      join(folder, PACKAGE, 'dist/index.js'),
      join(folder, PACKAGE, 'dist/resolver/index.js'),
      join(folder, PACKAGE, 'dist/tester/index.js'),
    ],
  );
  for (const entry of [plugin, resolver, tester]) {
    await assert.doesNotReject(import(pathToFileURL(entry).href));
  }
});

it('lints the files of a consumer with recommended and a rule the consumer adds by its id', async t => {
  const folder = await consumerFor(t);
  const args = ['node_modules/eslint/bin/eslint.js', '--no-color', '.'];
  const { status, stdout, stderr } = spawnSync(process.execPath, args, {
    cwd: folder,
    encoding: 'utf8',
  });
  assert.equal(status, 1, `ESLint exits with 1 when it reports a fault:\n${stderr}`);
  assert.deepEqual(findingsIn(stdout), [
    'faults.ts @typescript-eslint/no-inferrable-types',
    'faults.ts @honeyglass/speclint/leadingnot',
    'faults.ts @honeyglass/speclint/nativetry',
    'faults.ts @honeyglass/speclint/refusalthrow',
    'script.mjs no-undef',
  ]);
});

async function consumerFor(t: TestContext) {
  const folder = await realpath(await mkdtemp(join(tmpdir(), 'speclint-consumer-')));
  t.after(() => rm(folder, { recursive: true, force: true }));
  await copyPackage(join(folder, PACKAGE));
  await linkPackages(DECLARED, join(folder, BESIDE));
  await linkPackages(INSTALLED, join(folder, 'node_modules'));
  await symlink(join(folder, PACKAGE), join(folder, 'node_modules/@honeyglass/speclint'));
  await cp(join(ROOT, 'tests/fixtures/consumer'), folder, { recursive: true });
  for (const [name, text] of Object.entries(FILES)) await writeFile(join(folder, name), text);
  return folder;
}

async function copyPackage(target: string) {
  const args = ['ls-files', '--cached', '--others', '--exclude-standard'];
  const { status, stdout } = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  assert.equal(status, 0, 'git ls-files failed');
  // Git still lists a file that was deleted and not staged yet.
  const files = stdout.split('\n').filter(file => file !== '' && existsSync(join(ROOT, file)));
  await Promise.all(files.map(file => cp(join(ROOT, file), join(target, file))));
}

async function linkPackages(names: string[], modules: string) {
  for (const name of names) {
    const link = join(modules, name);
    await mkdir(dirname(link), { recursive: true });
    await symlink(await realpath(join(ROOT, 'node_modules', name)), link);
  }
}

/** Each finding of ESLint's default output, which prints the path of a file above its findings. */
function findingsIn(stdout: string) {
  const files = stdout.trim().split('\n\n').slice(0, -1);
  return files.flatMap(file => {
    const [path = '', ...findings] = file.split('\n');
    return findings.map(finding => basename(path) + finding.slice(finding.lastIndexOf(' ')));
  });
}
