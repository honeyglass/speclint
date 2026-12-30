import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { tryimport } from '#try';

const NAMES = ['$try', 'trySync$', 'anyError'];

const typed = {
  tsconfigRootDir: `${import.meta.dirname}/../..`,
  filename: 'tests/api/tryimport.sample.ts',
};

const VALID = [
  ...NAMES.map(name => `import { ${name} } from '@honeyglass/utils/ts';`),
  `import { $try as attempt } from '@honeyglass/utils/ts';\nawait attempt(work);`,
  `import { $try, trySync$, anyError, RefusalError } from '@honeyglass/utils/ts';`,
  `import { '$try' as attempt } from '@honeyglass/utils/ts';`,
  `import type { $try } from '@honeyglass/utils/ts';`,
  `const { $try: attempt } = await import('@honeyglass/utils/ts');`,
  `const { $try = run } = await import('@honeyglass/utils/ts');`,
  `const { $try: attempt } = await import('@honeyglass/utils/ts');\nexport { attempt as $try };`,
  `const attempt = (await import('@honeyglass/utils/ts')).$try;`,
  `import * as utils from '@honeyglass/utils/ts';\nawait utils.$try(work);\nawait utils?.['$try'](work);`,
  `import * as utils from '@honeyglass/utils/ts';\nconst { $try: attempt } = utils;`,
  `const utils = await import('@honeyglass/utils/ts');\nawait utils.$try(work);`,
  `export { $try } from '@honeyglass/utils/ts';`,
  `export { $try as attempt } from '@honeyglass/utils/ts';`,
  `import { $try } from '@honeyglass/utils/ts';\nexport { $try };`,
  `import { $try as attempt } from '@honeyglass/utils/ts';\nexport { attempt };`,
];

// Nothing here holds a value under the name of a helper.
const UNNAMED = [
  `import { attempt } from './attempt.ts';\nexport { attempt };`,
  `import helpers from './try.ts';\nimport './try.ts';`,
  `import path = require('node:path');\nimport join = path.join;\nexport { path };`,
  `const { readFile } = require('node:fs');\nconst text = await import(path);\nlet size;`,
  `export * from '@honeyglass/utils/ts';`,
  `export * as helpers from '@honeyglass/utils/ts';`,
  `export { parseJson } from '@honeyglass/utils/ts';\nexport const size = 1;\nexport {};`,

  `type anyError = Error;`,
  `type Own = string;\nexport type { Own as anyError };`,
  `interface anyError { message: string }`,
  `const read = <anyError,>(error: anyError) => error;`,
  `enum Step { $try }`,
  `class Runner { $try() {} }\nconst runner = { $try: 1, trySync$() {} };`,
  `class Runner { #$try = 1; read() { return this.#$try; } }`,
  `const { [name]: attempt, ...others } = helpers;\nconst attempt2 = helpers[name];`,
  `const attempt = async (work: () => Promise<string>) => ({ data: await work(), error: null });`,
];

const WRONG = [
  ...NAMES.map(name => `import { ${name} } from 'other-utils';`),
  ...NAMES.map(name => `import { ${name} } from './try.ts';`),
  `import { $try } from '@honeyglass/utils';`,
  `import { $try } from '@honeyglass/utils/dist/ts/index.js';`,
  `import { $try } from '@honeyglass/utils/ts/try';`,
  `import { $try as attempt } from '../core/try.ts';\nawait attempt(work);`,
  `import { '$try' as attempt } from './try.ts';`,
  `import { read, $try } from './files.ts';`,
  `import type { $try } from './try.ts';`,
  `const { $try } = require('./try.cjs');`,
  `const { $try: attempt } = require('./try.cjs');`,
  `const { $try: attempt = run } = await import('./try.ts');`,
  `const attempt = require('./try.cjs').$try;`,
  `const attempt = (await import('./try.ts')).$try;`,
  `import $try from './try.ts';`,
  `import * as $try from './try.ts';`,
  `import { attempt as $try } from './attempt.ts';`,
  `const $try = require('./try.cjs');`,
  `const $try = require('./attempt.cjs').attempt;`,
  `const { attempt: $try = run } = require('./attempt.cjs');`,
  `const { $try } = require('@honeyglass/utils/ts');`,
  `declare const require: NodeJS.Require;\nconst { $try } = require('@honeyglass/utils/ts');`,

  `import * as helpers from './try.ts';\nawait helpers.$try(work);`,
  `await require('@honeyglass/utils/ts').$try(work);`,
  `const utils = require('@honeyglass/utils/ts');\nawait utils.$try(work);`,
  `await helpers['$try'](work);`,
  `const attempt = helpers.$try;`,
  `const { $try: attempt } = helpers;`,
  `const { tools: { $try: attempt = run } } = helpers;`,
  `const read = ({ $try: attempt }: Helpers) => attempt;`,
  `let attempt;\n({ $try: attempt } = helpers);`,

  ...NAMES.map(name => `function ${name}() {}`),
  ...NAMES.map(name => `const ${name} = () => true;`),
  `let $try = (work: unknown) => work;`,
  `var $try;`,
  `const $try = ((work: unknown) => work) as Attempt;`,
  `export const $try = 1;`,
  `const $try = () => 1;\nexport { $try };`,
  `declare function $try(work: unknown): unknown;`,
  `declare const $try: unknown;`,
  `class $try {}`,
  `enum $try { Open }`,
  `namespace $try { export const open = 1; }`,
  `const run = function $try() {};`,
  `const run = ($try: () => void) => $try();`,
  `const run = ({ $try }: Helpers) => $try();`,
  `function run(...$try: string[]) {}`,
  `const { $try } = helpers;`,
  `const { attempt: $try } = helpers;`,
  `const { $try = run } = helpers;`,
  `const [$try] = helpers;`,
  `const { ...$try } = helpers;`,
  `for (const $try of helpers) run($try);`,
  `try { run(); } catch ($try) { run(); }`,
  `const { $try } = await import(path);`,
  `const attempt = () => 1;\nexport { attempt as $try };`,
  `export { attempt as $try };`,
  `import $try = require('@honeyglass/utils/ts');`,
  `import utils = require('@honeyglass/utils/ts');\nawait utils.$try(work);`,
  `import utils = require('@honeyglass/utils/ts');\nimport $try = utils.$try;`,
  `import * as utils from '@honeyglass/utils/ts';\nimport $try = utils.$try;`,
  `import $try = helpers.$try;`,

  `import { parseJson as $try } from '@honeyglass/utils/ts';`,
  `import { trySync$ as $try } from '@honeyglass/utils/ts';`,
  `import { 'parseJson' as $try } from '@honeyglass/utils/ts';`,
  `import * as $try from '@honeyglass/utils/ts';`,
  `import $try from '@honeyglass/utils/ts';`,
  `const { parseJson: $try } = require('@honeyglass/utils/ts');`,
  `const { parseJson: $try = run } = await import('@honeyglass/utils/ts');`,
  `const { ...$try } = require('@honeyglass/utils/ts');`,
  `const { [name]: $try } = require('@honeyglass/utils/ts');`,
  `const $try = require('@honeyglass/utils/ts');`,
  `const $try = (await import('@honeyglass/utils/ts')).parseJson;`,
  `export { parseJson as $try } from '@honeyglass/utils/ts';`,

  `export * as $try from '@honeyglass/utils/ts';`,
  `export * as '$try' from './copy.ts';`,
  `export { $try } from './copy.ts';`,
  `export { copy as $try } from './copy.ts';`,
  `export { '$try' as attempt } from './copy.ts';`,

  // No file declares the name, or one declares it for all.
  `await $try(work);`,
  `type Attempt = typeof $try;`,
];

// Two places of one name, and each is reported.
const TWICE = [
  `const $try = 1;\nconst read = ($try: string) => $try;`,
  `async function $try(work: string): Promise<string>;\nasync function $try(work: unknown) {\n  return work;\n}`,
  `const $try = helpers.$try;`,
  `const $try = require('@honeyglass/utils/ts').$try;`,
];

const casesOf = (codes: string[]) => codes.map(code => ({ code }));
const wrongOf = (codes: string[], messageId: string, count = 1) =>
  codes.map(code => ({ code, errors: Array.from({ length: count }, () => ({ messageId })) }));

// Each of these names stands for itself here, so the renamed form keeps it.
const spec = { rule: tryimport, keep: [...NAMES, 'require'] } satisfies Partial<Spec>;

it('reports a name of a helper that stands for another value', () => {
  const failures = runSpec('tryimport', {
    ...spec,
    typed,
    valid: casesOf([
      ...VALID,
      `import { $try as attempt } from '@honeyglass/utils/ts';\nexport { attempt as $try };`,
      ...UNNAMED,
    ]),
    invalid: [...wrongOf(WRONG, 'origin'), ...wrongOf(TWICE, 'origin', 2)],
  });
  assert.deepEqual(failures, []);
});

it('reports each name of a helper in a file without types, the direct import too', () => {
  const forms = [
    ...NAMES.map(name => `import { ${name} } from '@honeyglass/utils/ts';`),
    `import { $try as attempt } from '@honeyglass/utils/ts';\nawait attempt(work);`,
    `export { $try as attempt } from '@honeyglass/utils/ts';`,
    `const { $try } = await import('@honeyglass/utils/ts');`,
  ];
  const failures = runSpec('tryimport', {
    ...spec,
    valid: casesOf(UNNAMED),
    invalid: [...wrongOf([...forms, ...WRONG], 'untyped'), ...wrongOf(TWICE, 'untyped', 2)],
  });
  assert.deepEqual(failures, []);
});

it('names the package to import from', () => {
  const code = `import { $try } from './copy.ts';`;
  const errors = [{ message: /Import '\$try' from '@honeyglass\/utils\/ts'/ }];
  const invalid = [{ code, errors }];
  assert.deepEqual(runSpec('tryimport', { ...spec, typed, valid: [], invalid }), []);
});
