import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import type { TestContext } from 'node:test';
import { it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { inspect } from 'node:util';
import manifest from '../../package.json' with { type: 'json' };
import { copyPackage, ROOT } from '../utils/packagecopy.ts';

const TSC = fileURLToPath(import.meta.resolve('typescript/bin/tsc'));

const PACKAGE = '{ "type": "module", "imports": { "#*": "./*/index.js" } }\n';

// Each case imports the build itself: with an import at the top, a dist/ that does not load would
// end the run before the comparison says to run the build.
it('loads the built plugin under the package name', async () => {
  const { default: speclint } = await import('@honeyglass/speclint');
  assert.equal(speclint.meta.namespace, '@honeyglass/speclint');
});

it('runs the built rule tester on a rule that uses the built resolver', async () => {
  const { typesOf } = await import('@honeyglass/speclint/resolver');
  const { runSpec } = await import('@honeyglass/speclint/rule-tester');
  const rule = {
    create: context => {
      typesOf(context, 'sample');
      return {};
    },
  } satisfies Parameters<typeof runSpec>[1]['rule'];
  const failures = runSpec('sample', { rule, valid: [{ code: 'open()' }], invalid: [] });
  assert.deepEqual(
    failures.map(({ form }) => form),
    ['written', 'spread'],
  );
});

it('gives a consumer exactly the build of the code in dist/', async t => {
  const message = `The dist/ pnpm packs is not the build of the code: run pnpm run build. If that does not help, .gitignore, .npmignore or "files" in package.json keeps a file out.`;
  assert.deepEqual(await packedBuild(t), await freshBuild(t), message);
});

it('tracks no .gitattributes, which changes the archive codeload.github.com serves', () => {
  const args = ['ls-files', ':(glob)**/.gitattributes'];
  const { status, stdout } = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  assert.deepEqual({ status, stdout }, { status: 0, stdout: '' });
});

/** The files of dist/ that pnpm packs, which are those it installs from a git source. */
async function packedBuild(t: TestContext) {
  const folder = await temporaryFolder(t);
  await copyPackage(folder);
  // pnpm packs no package without a version.
  await writeFile(join(folder, 'package.json'), JSON.stringify({ ...manifest, version: '0.0.0' }));
  const args = ['pack', '--dry-run', '--json', '--ignore-scripts'];
  const options = { cwd: folder, encoding: 'utf8' } as const;
  const { status, stdout, stderr, error } = spawnSync('pnpm', args, options);
  assert.equal(status, 0, `pnpm pack --dry-run failed: ${inspect({ stdout, stderr, error })}`);
  const files = Array.from(stdout.matchAll(/"path": "dist\/(.+)"/g), ([, file = '']) => file);
  return textsOf(join(folder, 'dist'), files);
}

async function freshBuild(t: TestContext) {
  const folder = await temporaryFolder(t);
  const args = [TSC, '-p', join(ROOT, 'tsconfig.build.json'), '--outDir', folder];
  const { status, stdout, stderr, error } = spawnSync(process.execPath, args, { encoding: 'utf8' });
  assert.equal(
    status,
    0,
    `tsc -p tsconfig.build.json failed: ${inspect({ stdout, stderr, error })}`,
  );
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const files = entries
    .filter(entry => entry.isFile())
    .map(entry => relative(folder, join(entry.parentPath, entry.name)));
  return { ...(await textsOf(folder, files)), 'package.json': PACKAGE };
}

async function temporaryFolder(t: TestContext) {
  const folder = await mkdtemp(join(tmpdir(), 'speclint-build-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  return folder;
}

async function textsOf(folder: string, files: string[]) {
  const texts = await Promise.all(files.map(file => readFile(join(folder, file), 'utf8')));
  return Object.fromEntries(files.map((file, i) => [file, texts[i]]));
}
