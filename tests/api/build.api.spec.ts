import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const TSC = fileURLToPath(import.meta.resolve('typescript/bin/tsc'));

const PACKAGE = '{ "type": "module", "imports": { "#*": "./*/index.js" } }\n';

const filesOf = async (directory: string) => {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const files = entries
    .filter(entry => entry.isDirectory() === false)
    .map(entry => join(entry.parentPath, entry.name));
  const texts = await Promise.all(files.map(file => readFile(file, 'utf8')));
  return Object.fromEntries(files.map((file, i) => [relative(directory, file), texts[i]]));
};

const listedByGit = (...args: string[]) => {
  const { status, stdout } = spawnSync('git', ['ls-files', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.equal(status, 0, 'git ls-files failed');
  return stdout;
};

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

it('holds the build of the code in dist/, which a consumer installs from GitHub', async t => {
  const out = await mkdtemp(join(tmpdir(), 'speclint-dist-'));
  t.after(() => rm(out, { recursive: true, force: true }));
  const args = [TSC, '-p', join(ROOT, 'tsconfig.build.json'), '--outDir', out];
  const build = spawnSync(process.execPath, args, { encoding: 'utf8' });
  assert.equal(build.status, 0, `tsc -p tsconfig.build.json failed:\n${build.stdout}`);
  const message = 'dist/ is not the build of the code: run pnpm run build';
  const built = { ...(await filesOf(out)), 'package.json': PACKAGE };
  assert.deepEqual(await filesOf(join(ROOT, 'dist')), built, message);
});

it('ignores no file of dist/, tracked or not, since pnpm leaves an ignored file out', () => {
  const ignored = ['--cached', '--others', '--ignored', '--exclude-standard'];
  assert.equal(listedByGit(...ignored, '--', 'dist/'), '');
});

it('tracks no .gitattributes and no .npmignore, which change the files a consumer gets', () => {
  assert.equal(listedByGit(':(glob)**/.gitattributes', ':(glob)**/.npmignore'), '');
});
