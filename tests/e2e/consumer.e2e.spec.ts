import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import type { TestContext } from 'node:test';
import { it } from 'node:test';
import { pathToFileURL } from 'node:url';
import manifest from '../../package.json' with { type: 'json' };
import { copyPackage, ROOT } from '../utils/packagecopy.ts';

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

const OWN_RULE = `import speclint from '@honeyglass/speclint';
import { originalName } from '@honeyglass/speclint/resolver';
import { runSpec } from '@honeyglass/speclint/rule-tester';

const rule: Parameters<typeof runSpec>[1]['rule'] = {
  create: context => ({
    CallExpression: node => {
      if (originalName(context, node.callee) !== 'open') return;
      context.report({ node, message: 'This call opens a file.' });
    },
  }),
};

export const failures = runSpec('noopen', { rule, valid: [{ code: 'read();' }], invalid: [] });
export const namespace: string = speclint.meta.namespace;
`;

// This consumer has no package but speclint, so an import package.json does not declare fails, also
// one of a package most consumers have, such as jiti.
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

it('gives a consumer the types of the three entries', async t => {
  const folder = await consumerFor(t);
  await linkPackages(INSTALLED, join(folder, 'node_modules'));
  await writeFile(join(folder, 'noopen.ts'), OWN_RULE);
  const args = ['node_modules/typescript/bin/tsc', '-p', '.'];
  const { status, stdout } = spawnSync(process.execPath, args, { cwd: folder, encoding: 'utf8' });
  assert.deepEqual({ status, stdout }, { status: 0, stdout: '' });
});

it('lints the files of a consumer with recommended and a rule the consumer adds by its id', async t => {
  const folder = await consumerFor(t);
  await linkPackages(INSTALLED, join(folder, 'node_modules'));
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
  await mkdir(join(folder, 'node_modules/@honeyglass'));
  await symlink(join(folder, PACKAGE), join(folder, 'node_modules/@honeyglass/speclint'));
  await cp(join(ROOT, 'tests/fixtures/consumer'), folder, { recursive: true });
  for (const [name, text] of Object.entries(FILES)) await writeFile(join(folder, name), text);
  return folder;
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
