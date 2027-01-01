import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { it } from 'node:test';
import { isDeepStrictEqual } from 'node:util';
import js from '@eslint/js';
import { ESLint, Linter } from 'eslint';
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

it('switches off the core rules typescript-eslint switches off, and schemafile for tests', () => {
  const off = Map.groupBy(
    entriesOf(recommended).filter(({ entry }) => entry === 'off'),
    ({ block }) => block,
  );
  const ids = Array.from(off, ([block, entries]) => [block, new Set(entries.map(({ id }) => id))]);
  assert.deepEqual(ids, [
    ['@honeyglass/speclint/all', idsOf(tseslint.configs.strictTypeChecked, true)],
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

it('switches on every rule the presets leave on together, but the two left out', () => {
  const off = idsOf(PRESETS, true);
  const on = idsOf(recommended, false);
  const missing = [...idsOf(PRESETS, false)].filter(
    id => off.has(id) === false && on.has(id) === false,
  );
  assert.deepEqual(missing, LEFT_OUT);
});

it('switches on every rule the plugin has', async () => {
  const rules = await rulesFor(consumerOf(), 'sample.ts');
  const missing = Object.keys(speclint.rules).filter(
    name => rules[`@honeyglass/speclint/${name}`]?.[0] !== 2,
  );
  assert.deepEqual(missing, []);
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

const UNCHECKED = ['js', 'mjs', 'cjs', 'jsx', 'cts', 'd.cts'].flatMap(ending =>
  ['a', 'a.spec', 'a.test', 'core/api/a', 'tests/a', 'tests/api/a', 'mocks/a', 'mocks/api/a'].map(
    name => `${name}.${ending}`,
  ),
);

const FAULTS = `/** @type {any} */
var size = 1;
if (!size == 2) {
  try {
    open(JSON.parse(process.argv[2]));
  } catch (error) {}
} else {
  eval('size');
}
`;

it('reports no error in a JavaScript or .cts file', async () => {
  const eslint = consumerOf();
  const counts = [];
  for (const file of UNCHECKED) {
    const [result] = await eslint.lintText(FAULTS, { filePath: `${CONSUMER}/${file}` });
    counts.push({ file, errors: result?.errorCount, fatal: result?.fatalErrorCount });
  }
  assert.deepEqual(
    counts,
    UNCHECKED.map(file => ({ file, errors: 0, fatal: 0 })),
  );
});

it('has no block for a JavaScript or .cts file: its config is the one of ESLint alone', async () => {
  const eslint = consumerOf();
  const alone = new ESLint({ cwd: CONSUMER, overrideConfigFile: true });
  const changed = [];
  for (const file of UNCHECKED) {
    const [config, expected]: unknown[] = await Promise.all([
      eslint.calculateConfigForFile(file),
      alone.calculateConfigForFile(file),
    ]);
    if (isDeepStrictEqual(config, expected) === false) changed.push(file);
  }
  assert.deepEqual(changed, []);
});

it('lints the TypeScript of a folder, and no other file with the name of a test', async () => {
  const results = await consumerOf().lintFiles(['.']);
  assert.deepEqual(
    results.map(({ filePath, messages }) => [basename(filePath), messages]),
    [
      ['sample.ts', []],
      // ESLint itself lints a .mjs file, and no block gives it a rule.
      ['script.mjs', []],
    ],
  );
});

async function rulesFor(eslint: ESLint, file: string) {
  const config = await eslint.calculateConfigForFile(file);
  return config?.rules ?? {};
}

it('lets a test build a schema of its own', async () => {
  const eslint = consumerOf();
  const severityIn = async (file: string) =>
    (await rulesFor(eslint, file))['@honeyglass/speclint/schemafile'];
  assert.deepEqual(await severityIn('sample.ts'), [2]);
  const files = [
    'a.spec.ts',
    'a.test.mts',
    'tests/a.ts',
    'tests/api/a.ts',
    'mocks/a.tsx',
    'mocks/api/a.ts',
    'packages/one/tests/a.ts',
    'packages/one/mocks/a.tsx',
  ];
  for (const file of files) assert.deepEqual(await severityIn(file), [0], file);
});

it('lets no comment in a TypeScript file change a rule', async () => {
  const config = await consumerOf().calculateConfigForFile('sample.ts');
  assert.equal(config?.linterOptions?.noInlineConfig, true);
});

it('refuses a native try under every ending speclint checks, and in a test', async () => {
  const eslint = consumerOf();
  const files = ['a.ts', 'a.tsx', 'a.mts', 'a.spec.ts', 'tests/a.ts'];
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
    reported: ['export const size = JSON.parse("1") as number;'],
    passed: ['export const kinds = ["a"] as const;', 'export const size = 1 satisfies number;'],
  },
  {
    id: '@typescript-eslint/restrict-template-expressions',
    reported: ['export const label = (isLate: boolean) => `${isLate}`;'],
    passed: ['export const label = (size: number) => `${size}`;'],
  },
  {
    id: '@typescript-eslint/no-floating-promises',
    reported: ['const read = async () => 1;\nread();'],
    passed: [
      'import { describe, it, test } from "node:test";\ndescribe("a", () => {});\nit("b", () => {});\ntest("c", () => {});',
    ],
  },
  {
    id: '@typescript-eslint/prefer-nullish-coalescing',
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
    reported: ['/** @deprecated */\nexport const size = 1;', '/** @jsx h */'],
    passed: ['/** Its size in bytes. */\nexport const size = 1;', '/* @jsx h */'],
  },
  {
    id: 'unicorn/prefer-switch',
    reported: [chainOf(4)],
    passed: [chainOf(3)],
  },
  {
    id: 'eqeqeq',
    reported: ['export const isOne = (size: number) => size == 1;'],
    passed: ['export const isMissing = (size: number | null) => size == null;'],
  },
  {
    id: 'no-else-return',
    reported: [
      'export const read = (a: number) => {\n  if (a === 1) {\n    return 1;\n  } else if (a === 2) {\n    return 2;\n  }\n  return 3;\n};',
    ],
    passed: ['export const read = (a: number) => {\n  if (a === 1) return 1;\n  return 3;\n};'],
  },
];

function chainOf(length: number) {
  const tests = Array.from({ length }, (_, i) => `if (kind === ${i}) open(${i});`);
  return tests.join(' else ');
}

for (const { id, reported, passed } of OPTIONS) {
  it(`holds the options of ${id}`, async () => {
    const eslint = consumerOf();
    const isReported = async (code: string) => {
      const [result] = await eslint.lintText(code, { filePath: `${CONSUMER}/sample.ts` });
      assert.deepEqual(result?.fatalErrorCount, 0);
      return result.messages.some(({ ruleId }) => ruleId === id);
    };
    for (const code of reported) assert.equal(await isReported(code), true, code);
    for (const code of passed) assert.equal(await isReported(code), false, code);
  });
}

const choosing = (body: string) => `import { RefusalError } from '@honeyglass/utils/ts';
export const run = (isLate: boolean, cached: RefusalError, plain: Error) => {
  console.log(isLate, cached, plain);
${body}
};`;

const FORMS = [
  {
    form: 'a const annotated with the type TypeScript infers',
    code: choosing(
      'const failure: Error = isLate ? cached : plain;\nif (failure instanceof RefusalError) throw failure;',
    ),
    rules: ['@typescript-eslint/no-unnecessary-type-annotations'],
  },
  {
    form: 'an if for each value of that const',
    code: choosing('if (isLate) throw cached;\nif (plain instanceof RefusalError) throw plain;'),
    rules: [],
  },
  {
    form: 'a const annotated with a wider type',
    code: choosing(
      'const found: Error | null = isLate ? cached : null;\nif (found instanceof RefusalError) throw found;',
    ),
    rules: [],
  },
  {
    form: 'a caught error in a variable annotated unknown that has a value',
    code: 'export const run = async (work: () => Promise<string>) => {\ntry {\nawait work();\n} catch (error) {\nconst last: unknown = error;\nthrow last;\n}\n};',
    rules: ['@honeyglass/speclint/nativetry', '@typescript-eslint/no-unnecessary-type-annotations'],
  },
  {
    form: 'a caught error in a variable annotated unknown and declared without a value',
    code: "import { $try } from '@honeyglass/utils/ts';\nexport const run = async (works: (() => Promise<string>)[]) => {\nlet last: unknown;\nfor (const work of works) {\nconst { data, error } = await $try(work());\nif (error === null) return data;\nlast = error;\n}\nthrow last;\n};",
    rules: [],
  },
];

for (const { form, code, rules } of FORMS) {
  it(`judges ${form}, for a throw`, async () => {
    const [result] = await consumerOf().lintText(code, { filePath: `${CONSUMER}/sample.ts` });
    assert.deepEqual(
      result?.messages.map(({ ruleId }) => ruleId),
      rules,
    );
  });
}

const WRITTEN = {
  '@typescript-eslint/ban-ts-comment': [2, { minimumDescriptionLength: 10 }],
  '@typescript-eslint/naming-convention': [
    2,
    { custom: { regex: '^I[A-Z][a-z]' } },
    { custom: { regex: '^([A-Za-z]|T[A-Z][a-z]\\w*)$' } },
  ],
  '@typescript-eslint/no-floating-promises': [
    2,
    { allowForKnownSafeCalls: [{ name: ['describe', 'it', 'test'] }] },
  ],
  '@typescript-eslint/restrict-plus-operands': [
    2,
    {
      allowAny: false,
      allowBoolean: false,
      allowNullish: false,
      allowNumberAndString: false,
      allowRegExp: false,
    },
  ],
  '@typescript-eslint/restrict-template-expressions': [
    2,
    {
      allowAny: false,
      allowNever: false,
      allowNullish: false,
      allowNumber: true,
      allowRegExp: false,
    },
  ],
  '@typescript-eslint/return-await': [2, 'error-handling-correctness-only'],
  'jsdoc/no-restricted-syntax': [
    2,
    {
      contexts: [
        {
          context: 'any',
          comment: 'JsdocBlock:has(JsdocTag)',
          message:
            'A JSDoc tag in a TypeScript file: the signature says the parameters and the result. Write a condition a caller must keep as a sentence, and a pragma with one star, as in /* @jsx h */.',
        },
      ],
    },
  ],
};

for (const [id, entry] of Object.entries(WRITTEN)) {
  it(`gives a consumer options of ${id} as written`, async () => {
    const rules = await rulesFor(consumerOf(), 'sample.ts');
    assert.partialDeepStrictEqual(rules[id], entry);
  });
}
