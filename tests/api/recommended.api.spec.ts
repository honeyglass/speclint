import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { it } from 'node:test';
import js from '@eslint/js';
import { ESLint, Linter } from 'eslint';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import speclint from '../../index.ts';

const { recommended } = speclint.configs;
const CONSUMER = `${import.meta.dirname}/../fixtures/consumer`;
const SOURCE = `${import.meta.dirname}/../../plugin/recommended.ts`;

const LEFT_OUT = [
  '@typescript-eslint/no-unnecessary-boolean-literal-compare',
  '@typescript-eslint/no-unnecessary-condition',
];

const PRESETS: Linter.Config[] = [js.configs.recommended, ...tseslint.configs.strictTypeChecked];

function entriesOf(blocks: Linter.Config[]) {
  return blocks.flatMap(({ name, rules = {} }) =>
    Object.entries(rules).map(([id, entry]) => ({ block: name, id, entry })),
  );
}

function idsOf(blocks: Linter.Config[], isOff: boolean) {
  const ids = entriesOf(blocks)
    .filter(({ entry }) => [entry].flat().includes('off') === isOff)
    .map(({ id }) => id);
  return new Set(ids);
}

it('names only rules that a registered plugin or the core of ESLint has', async () => {
  // ESLint looks up no rule that is off, so each one is on here.
  const rules = Object.fromEntries(
    entriesOf(recommended).map(({ id, entry }) => [id, entry === 'off' ? 'error' : entry]),
  );
  await assert.doesNotReject(consumerOf({ rules }).calculateConfigForFile('sample.ts'));
});

it('switches every rule on as an error', () => {
  const others = entriesOf(recommended).filter(
    ({ entry }) => entry !== 'off' && [entry].flat()[0] !== 'error',
  );
  assert.deepEqual(others, []);
});

it('switches off the core rules typescript-eslint switches off for TypeScript, and schemafile for tests', () => {
  const off = Map.groupBy(
    entriesOf(recommended).filter(({ entry }) => entry === 'off'),
    ({ block }) => block,
  );
  const ids = Array.from(off, ([block, entries]) => [block, new Set(entries.map(({ id }) => id))]);
  assert.deepEqual(ids, [
    ['@honeyglass/speclint/typescript', idsOf(tseslint.configs.strictTypeChecked, true)],
    ['@honeyglass/speclint/tests', new Set(['@honeyglass/speclint/schemafile'])],
  ]);
});

it('writes no rule id twice in one block', async () => {
  const messages = new Linter().verify(await readFile(SOURCE, 'utf8'), {
    files: ['**'],
    languageOptions: { parser: tseslint.parser },
    rules: { 'no-dupe-keys': 'error' },
  });
  assert.deepEqual(messages, []);
});

it('switches on every rule the presets switch on, but the two left out', () => {
  const on = idsOf(recommended, false);
  const missing = [...idsOf(PRESETS, false)].filter(id => on.has(id) === false);
  assert.deepEqual(missing, LEFT_OUT);
});

it('holds the rules of typescript-eslint in the block for TypeScript only', () => {
  const blocks = entriesOf(recommended)
    .filter(({ id }) => id.startsWith('@typescript-eslint/'))
    .map(({ block }) => block);
  assert.deepEqual(new Set(blocks), new Set(['@honeyglass/speclint/typescript']));
});

it('leaves the rules whose options a consumer would replace to the consumer', () => {
  const restricted = entriesOf(recommended).filter(({ id }) =>
    ['no-restricted-syntax', 'no-restricted-imports'].includes(id),
  );
  assert.deepEqual(restricted, []);
});

function consumerOf(...blocks: Linter.Config[]) {
  return new ESLint({
    cwd: CONSUMER,
    overrideConfigFile: true,
    overrideConfig: [...recommended, ...blocks],
  });
}

async function findingsIn(file: string, ...blocks: Linter.Config[]) {
  const [result] = await consumerOf(...blocks).lintFiles([file]);
  return result?.messages.map(({ ruleId, message }) => ({ ruleId, message }));
}

it('reports process in a .mjs file until the consumer adds the globals of its runtime', async () => {
  assert.deepEqual(await findingsIn('script.mjs'), [
    { ruleId: 'no-undef', message: "'process' is not defined." },
  ]);
  const runtime = { languageOptions: { globals: globals.node } };
  assert.deepEqual(await findingsIn('script.mjs', runtime), []);
});

it('parses a .jsx file', async () => {
  assert.deepEqual(await findingsIn('view.jsx'), []);
});

it('lints the code of a folder, and no other file with the name of a test', async () => {
  const results = await consumerOf().lintFiles(['.']);
  assert.deepEqual(
    results.map(({ filePath, fatalErrorCount }) => [basename(filePath), fatalErrorCount]),
    [
      ['sample.ts', 0],
      ['script.mjs', 0],
      ['view.jsx', 0],
    ],
  );
});

async function rulesFor(eslint: ESLint, file: string) {
  const config = await eslint.calculateConfigForFile(file);
  return config?.rules ?? {};
}

it('runs no rule of typescript-eslint on a .mjs file', async () => {
  const ids = Object.keys(await rulesFor(consumerOf(), 'script.mjs'));
  assert.ok(ids.includes('eqeqeq'));
  assert.deepEqual(
    ids.filter(id => id.startsWith('@typescript-eslint/')),
    [],
  );
});

it('lets a test build a schema of its own', async () => {
  const eslint = consumerOf();
  const severityIn = async (file: string) =>
    (await rulesFor(eslint, file))['@honeyglass/speclint/schemafile'];
  for (const file of ['sample.ts', 'script.mjs'])
    assert.deepEqual(await severityIn(file), [2], file);
  for (const file of ['a.spec.ts', 'a.test.mjs', 'tests/a.ts', 'mocks/a.ts'])
    assert.deepEqual(await severityIn(file), [0], file);
});

it('refuses a native try in JavaScript, in JSX and in a test as in TypeScript', async () => {
  const eslint = consumerOf();
  const files = ['a.ts', 'a.tsx', 'a.mjs', 'a.jsx', 'a.spec.ts', 'a.test.jsx', 'tests/a.ts'];
  for (const file of files) {
    const rules = await rulesFor(eslint, file);
    assert.deepEqual(rules['@honeyglass/speclint/nativetry'], [2], file);
  }
});

it('takes the options a consumer sets for a rule, and changes no other rule', async () => {
  const own: Linter.Config = {
    rules: {
      '@typescript-eslint/array-type': ['error', { default: 'generic' }],
      'unicorn/prefer-switch': ['error', { minimumCases: 9, emptyDefaultCase: 'no-default-case' }],
    },
  };
  const base = await rulesFor(consumerOf(), 'sample.ts');
  assert.deepEqual(await rulesFor(consumerOf(own), 'sample.ts'), {
    ...base,
    '@typescript-eslint/array-type': [2, { default: 'generic' }],
    'unicorn/prefer-switch': [2, { minimumCases: 9, emptyDefaultCase: 'no-default-case' }],
  });
});

const OPTIONS = [
  {
    id: '@typescript-eslint/naming-convention',
    file: 'sample.ts',
    reported: [
      'interface IUser { name: string }',
      'type IUser = { name: string };',
      'type List<T> = T[];',
      'type List<TItem> = TItem[];',
    ],
    passed: [
      'interface IPAddress { text: string }',
      'type Item = { name: string };',
      'type List<Item> = Item[];',
      'type List<TCPSocket> = TCPSocket[];',
    ],
  },
  {
    id: '@typescript-eslint/consistent-type-assertions',
    file: 'sample.ts',
    reported: ['export const size = JSON.parse("1") as number;'],
    passed: ['export const kinds = ["a"] as const;', 'export const size = 1 satisfies number;'],
  },
  {
    id: '@typescript-eslint/restrict-template-expressions',
    file: 'sample.ts',
    reported: ['export const label = (isLate: boolean) => `${isLate}`;'],
    passed: ['export const label = (size: number) => `${size}`;'],
  },
  {
    id: '@typescript-eslint/no-floating-promises',
    file: 'sample.ts',
    reported: ['const read = async () => 1;\nread();'],
    passed: [
      'import { describe, it, test } from "node:test";\ndescribe("a", () => {});\nit("b", () => {});\ntest("c", () => {});',
    ],
  },
  {
    id: '@typescript-eslint/prefer-nullish-coalescing',
    file: 'sample.ts',
    reported: ['export const first = (item: Date | null) => item || new Date();'],
    passed: [
      'export const name = (text: string | null) => text || "none";',
      'export const size = (count: number | null) => count || 1;',
      'export const flag = (isOn: boolean | null) => isOn || "none";',
      'export const total = (count: bigint | null) => count || 1n;',
      'export const first = (item: Date | null) => (item !== null ? item : new Date());',
    ],
  },
  {
    id: 'jsdoc/no-restricted-syntax',
    file: 'sample.ts',
    reported: ['/** @deprecated */\nexport const size = 1;', '/** @jsx h */'],
    passed: ['/** Its size in bytes. */\nexport const size = 1;', '/* @jsx h */'],
  },
  {
    id: 'jsdoc/no-restricted-syntax',
    file: 'script.mjs',
    reported: [
      '/** @throws {Error} */\nexport const read = () => 1;',
      '/** @param {string} path - its path */\nexport const read = path => path;',
      '/** @returns {number} its size */\nexport const read = () => 1;',
    ],
    passed: [
      '/** Its size in bytes. */\nexport const size = 1;',
      '/**\n * @param {string} path\n * @returns {string}\n */\nexport const read = path => path;',
      '/** @typedef {{ name: string }} Item */',
      '/** @type {string | null} */\nexport let current = null;',
    ],
  },
  {
    id: 'jsdoc/check-types',
    file: 'script.mjs',
    reported: ['/** @type {Object} */\nexport let current = null;'],
    passed: ['/** @type {unknown} */\nexport let current = null;'],
  },
  {
    id: 'unicorn/prefer-switch',
    file: 'script.mjs',
    reported: [chainOf(4)],
    passed: [chainOf(3)],
  },
  {
    id: 'eqeqeq',
    file: 'script.mjs',
    reported: ['export const isOne = size => size == 1;'],
    passed: ['export const isMissing = size => size == null;'],
  },
  {
    id: 'no-else-return',
    file: 'script.mjs',
    reported: [
      'export const read = a => {\n  if (a === 1) {\n    return 1;\n  } else if (a === 2) {\n    return 2;\n  }\n  return 3;\n};',
    ],
    passed: ['export const read = a => {\n  if (a === 1) return 1;\n  return 3;\n};'],
  },
];

function chainOf(length: number) {
  const tests = Array.from({ length }, (_, i) => `if (kind === ${i}) open(${i});`);
  return `/* global open, kind */\n${tests.join(' else ')}`;
}

for (const { id, file, reported, passed } of OPTIONS) {
  it(`holds the options of ${id} in ${file}`, async () => {
    const eslint = consumerOf();
    const isReported = async (code: string) => {
      const [result] = await eslint.lintText(code, { filePath: `${CONSUMER}/${file}` });
      assert.deepEqual(result?.fatalErrorCount, 0);
      return result.messages.some(({ ruleId }) => ruleId === id);
    };
    for (const code of reported) assert.equal(await isReported(code), true, code);
    for (const code of passed) assert.equal(await isReported(code), false, code);
  });
}
