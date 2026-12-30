import assert from 'node:assert/strict';
import { it } from 'node:test';
import { Linter } from 'eslint';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { tryimport } from '#try';

const NAMES = ['$try', 'trySync$', 'anyError'];
const REEXPORT_FILE = '/repo/core/try.ts';
const options = [{ reexport: 'core/try.ts' }];
const folder = [{ reexport: 'core/index.ts' }];
const source = [{ messageId: 'source' }];
const declared = [{ messageId: 'declared' }];
const alias = [{ messageId: 'alias' }];
const reexport = [{ messageId: 'reexport' }];

const imports = {
  rule: tryimport,
  valid: [
    ...NAMES.map(name => `import { ${name} } from '@honeyglass/utils/ts';`),
    `import { $try as attempt } from '@honeyglass/utils/ts';\nawait attempt(work);`,
    `import { $try, trySync$, anyError, RefusalError } from '@honeyglass/utils/ts';`,
    `import { '$try' as attempt } from '@honeyglass/utils/ts';`,
    `import type { $try } from '@honeyglass/utils/ts';`,
    `import { attempt } from './attempt.ts';\nexport { attempt };`,
    `import * as helpers from './try.ts';\nawait helpers.$try(work);`,
    `import helpers from './try.ts';\nimport './try.ts';`,
    `import path = require('node:path');\nimport join = path.join;\nexport { path };`,
    `const { $try } = require('@honeyglass/utils/ts');`,
    `const { $try: attempt } = await import('@honeyglass/utils/ts');`,
    `const attempt = (await import('@honeyglass/utils/ts')).$try;`,
    `const { readFile } = require('node:fs');\nconst text = await import(path);\nlet size;`,
    `export * from '@honeyglass/utils/ts';`,
    `export * as helpers from '@honeyglass/utils/ts';`,
    `export { parseJson } from '@honeyglass/utils/ts';\nexport const size = 1;\nexport {};`,
  ].map(code => ({ code })),
  invalid: [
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
  ].map(code => ({ code, errors: source })),
} satisfies Spec;

// Each name stands for itself here, so the renamed form keeps it.
const declarations = {
  rule: tryimport,
  keep: NAMES,
  valid: [
    `type anyError = Error;`,
    `interface anyError { message: string }`,
    `const read = <anyError,>(error: anyError) => error;`,
    `enum Step { $try }`,
    `class Runner { $try() {} }\nconst runner = { $try: 1, trySync$() {} };`,
    `const { $try: attempt } = helpers;\nconst attempt2 = helpers.$try;`,
    `const attempt = async (work: () => Promise<string>) => ({ data: await work(), error: null });`,
    `await $try(work);`,
    `const $try = require('@honeyglass/utils/ts').$try;`,
  ].map(code => ({ code })),
  invalid: [
    ...[
      ...NAMES.map(name => `function ${name}() {}`),
      ...NAMES.map(name => `const ${name} = () => true;`),
      `let $try = (work: unknown) => work;`,
      `var $try;`,
      `const $try = ((work: unknown) => work) as Attempt;`,
      `const $try = helpers.$try;`,
      `export const $try = 1;`,
      `const $try = () => 1;\nexport { $try };`,
      `async function $try(work: string): Promise<string>;\nasync function $try(work: unknown) {\n  return work;\n}`,
      `declare function $try(work: unknown): unknown;`,
      `declare const $try: unknown;`,
      `class $try {}`,
      `enum $try { Open }`,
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
      `import $try = require('@honeyglass/utils/ts');`,
      `import $try = helpers.$try;`,
    ].map(code => ({ code, errors: declared })),
    ...[
      `import $try from './try.ts';`,
      `import * as $try from './try.ts';`,
      `import { attempt as $try } from './attempt.ts';`,
      `const $try = require('./try.cjs');`,
      `const $try = require('./attempt.cjs').attempt;`,
      `const { attempt: $try = run } = require('./attempt.cjs');`,
    ].map(code => ({ code, errors: source })),
    ...[
      `import { parseJson as $try } from '@honeyglass/utils/ts';`,
      `import { trySync$ as $try } from '@honeyglass/utils/ts';`,
      `import { 'parseJson' as $try } from '@honeyglass/utils/ts';`,
      `import * as $try from '@honeyglass/utils/ts';`,
      `import $try from '@honeyglass/utils/ts';`,
      `const { parseJson: $try } = require('@honeyglass/utils/ts');`,
      `const { parseJson: $try = run } = await import('@honeyglass/utils/ts');`,
      `const { ...$try } = require('@honeyglass/utils/ts');`,
      `const $try = require('@honeyglass/utils/ts');`,
      `const $try = (await import('@honeyglass/utils/ts')).parseJson;`,
      `import { parseJson as $try } from '@honeyglass/utils/ts';\nexport { $try };`,
      `import * as $try from '@honeyglass/utils/ts';\nexport { $try as attempt };`,
    ].map(code => ({ code, errors: alias })),
    {
      code: `import { trySync$ as $try } from '@honeyglass/utils/ts';\nexport { $try };`,
      errors: [...alias, ...reexport],
    },
    {
      code: `const $try = 1;\nconst read = ($try: string) => $try;`,
      errors: [...declared, ...declared],
    },
  ],
} satisfies Spec;

const reexports = {
  rule: tryimport,
  valid: [
    { code: `import { $try } from '../core/try.ts';` },
    { code: `import { $try } from '../core/try.js';` },
    { code: `import { $try } from '../core/try';` },
    { code: `import { $try } from './try.ts';`, filename: '/repo/core/files.ts' },
    { code: `import { $try } from './try.ts';`, filename: 'C:\\repo\\core\\files.ts' },
    { code: `import { $try } from './core/../core//try.ts';`, filename: '/repo/main.ts' },
    { code: `import { attempt as $try } from '../core/try.ts';` },
    { code: `import { $try } from '../index.ts';`, options: [{ reexport: '/repo/index.ts' }] },
    { code: `import { $try } from '../core';`, options: folder },
    { code: `import { $try } from '../core/index.ts';`, options: folder },
    { code: `import { $try } from '.';`, filename: '/repo/core/files.ts', options: folder },
    {
      code: `const { $try } = require('../core/try.cjs');`,
      options: [{ reexport: 'core/try.cjs' }],
    },
    { code: `import { $try } from '@honeyglass/utils/ts';` },
    { code: `export { $try } from '@honeyglass/utils/ts';`, filename: REEXPORT_FILE },
    { code: `export { $try as attempt } from '@honeyglass/utils/ts';`, filename: REEXPORT_FILE },
    {
      code: `export { $try, trySync$ } from '@honeyglass/utils/ts';`,
      filename: 'C:\\repo\\core\\try.ts',
    },
    {
      code: `import { $try } from '@honeyglass/utils/ts';\nexport { $try };`,
      filename: REEXPORT_FILE,
    },
  ].map(test => ({ filename: '/repo/files/read.ts', options, ...test })),
  invalid: [
    { code: `import { $try } from './try.ts';`, errors: source },
    { code: `import { $try } from '../xcore/try.ts';`, errors: source },
    ...[
      `../core.ts`,
      `../core.js`,
      `../core.mts`,
      `../core/index.cjs`,
      `../core/copy.ts`,
      `@foo/core`,
      `foo/core`,
      `core`,
      `@core`,
      `@core/index`,
      `~/core`,
    ].map(path => ({ code: `import { $try } from '${path}';`, options: folder, errors: source })),
    ...[
      `../core/try.mts`,
      `../core/try.cjs`,
      `foo/core/try`,
      `foo/core/try.js`,
      `foo/bar/core/try.ts`,
      `@foo/core/try`,
      `@app/core/try`,
      `@core/try`,
      `~/core/try`,
      `_app/core/try`,
      `.app/core/try`,
      `npm:foo/core/try`,
      `node:core/try`,
      `https://example.com/core/try.ts`,
      ` https://example.com/core/try.ts`,
      `file:///repo/core/try.ts`,
      `data:text/javascript,/core/try.ts`,
      `/repo/core/try.ts`,
      `C:/repo/core/try.ts`,
      `\\\\\\\\host\\\\core\\\\try.ts`,
      `./copy.ts?/core/try.ts`,
      `./copy.ts#/core/try.ts`,
      `#copy?/core/try.ts`,
      `./loader!foo/core/try`,
      `@/core/try`,
      `$lib/core/try`,
      `$lib/core/try.ts`,
      `%/core/try.ts`,
      `+core/try.ts`,
      `#core/try.ts`,
    ].map(path => ({ code: `import { $try } from '${path}';`, errors: source })),
    ...[`./index`, `./index.ts`, `./copy.ts`, `./copy`, `lodash`].map(path => ({
      code: `import { $try } from '${path}';`,
      options: [{ reexport: '/repo/index.ts' }],
      errors: source,
    })),
    { code: `import { $try } from '../core/try.utils.ts';`, errors: source },
    { code: `import { $try } from '../core/index.ts';`, errors: source },
    { code: `import { $try } from '#core';`, errors: source },
    { code: `import { $try } from '#xcore/try.ts';`, errors: source },
    // The package.json of this repository leads `#core` to `core/index.ts`.
    ...[
      `import { $try } from '#core';`,
      `const { $try } = await import('#core');`,
      `import { $try as attempt } from '#core';`,
    ].map(code => ({
      code,
      filename: `${import.meta.dirname}/read.ts`,
      options: folder,
      errors: source,
    })),
    { code: `import { $try } from '€shared/core/try.ts';`, errors: source },
    { code: `import { $try } from '../core/try.ts';`, options: [], errors: source },
    { code: `import { $try } from '@honeyglass/utils';`, errors: source },
    { code: `import { $try } from './copy.ts';`, filename: REEXPORT_FILE, errors: source },
    { code: `export { $try } from './copy.ts';`, filename: REEXPORT_FILE, errors: source },
    { code: `export { copy as $try } from './copy.ts';`, filename: REEXPORT_FILE, errors: source },
    {
      code: `export { parseJson as $try } from '@honeyglass/utils/ts';`,
      filename: REEXPORT_FILE,
      errors: alias,
    },
    {
      code: `import { $try } from './copy.ts';\nexport { $try };`,
      filename: REEXPORT_FILE,
      errors: source,
    },
    ...[
      { path: '@honeyglass/utils/ts', errors: alias },
      { path: './try.ts', errors: alias },
      { path: './copy.ts', errors: source },
      { path: 'other-utils', errors: source },
    ].map(({ path, errors }) => ({
      code: `export * as $try from '${path}';`,
      filename: REEXPORT_FILE,
      errors,
    })),
    ...[`@honeyglass/utils/ts`, `../core/try.ts`, `./copy.ts`, `other-utils`].flatMap(path => [
      { code: `export * as $try from '${path}';`, errors: reexport },
      { code: `export * as '$try' from '${path}';`, errors: reexport },
    ]),
    { code: `export * as $try from './copy.ts';`, options: [], errors: reexport },
    {
      code: `import { $try } from './copy.ts';\nexport { $try };`,
      errors: [...source, ...reexport],
    },
    { code: `export { $try } from '@honeyglass/utils/ts';`, errors: reexport },
    { code: `export { $try } from '../core/try.ts';`, errors: reexport },
    { code: `export { $try as attempt } from '@honeyglass/utils/ts';`, errors: reexport },
    { code: `export { copy as $try } from './copy.ts';`, errors: reexport },
    { code: `export { '$try' as attempt } from './copy.ts';`, errors: reexport },
    {
      code: `import { $try } from '@honeyglass/utils/ts';\nexport { $try };`,
      errors: reexport,
    },
    {
      code: `import { $try as attempt } from '@honeyglass/utils/ts';\nexport { attempt };`,
      errors: reexport,
    },
    { code: `export { $try } from '@honeyglass/utils/ts';`, options: [], errors: reexport },
  ].map(test => ({ filename: '/repo/files/read.ts', options, ...test })),
} satisfies Spec;

it('reports an import of a helper from any source but the package', () => {
  assert.deepEqual(runSpec('tryimport', imports), []);
});

it('reports a function or variable declared under the name of a helper', () => {
  assert.deepEqual(runSpec('tryimport', declarations), []);
});

it('lets one file re-export the helpers and the others import them from it', () => {
  assert.deepEqual(runSpec('tryimport', reexports), []);
});

it('reports a copy in the re-export file itself', () => {
  const copy = {
    code: 'export const $try = 1;',
    filename: REEXPORT_FILE,
    options,
    errors: declared,
  };
  const failures = runSpec('tryimport', {
    rule: tryimport,
    keep: NAMES,
    valid: [],
    invalid: [copy],
  });
  assert.deepEqual(failures, []);
});

it('names the place to import from: the file of the option, else the package', () => {
  const code = `import { $try } from './copy.ts';`;
  const fromPackage = [{ message: /Import '\$try' from '@honeyglass\/utils\/ts'/ }];
  const failures = runSpec('tryimport', {
    rule: tryimport,
    valid: [],
    invalid: [
      { code, errors: fromPackage },
      { code, options, filename: REEXPORT_FILE, errors: fromPackage },
    ],
  });
  assert.deepEqual(failures, []);
});

it('says how to import from the file of the option, since its bare path reads like a package', () => {
  const advice = /'\$try' from the file 'core\/try\.ts' \(by a relative path\)/;
  const codes = [
    `import { $try } from 'core/try.ts';`,
    `import { $try } from '#core/try.ts';`,
    `import { $try } from '@app/core/try';`,
    `const $try = () => 1;`,
    `export { $try } from '@honeyglass/utils/ts';`,
  ];
  const failures = runSpec('tryimport', {
    rule: tryimport,
    keep: NAMES,
    valid: [],
    invalid: codes.map(code => ({ code, options, errors: [{ message: advice }] })),
  });
  assert.deepEqual(failures, []);
});

for (const path of ['index.ts', 'try.ts', '/index.ts', 'core/', '.ts', '']) {
  it(`refuses the option reexport '${path}', which names no file in a folder`, () => {
    const config = {
      plugins: { try: { rules: { tryimport } } },
      rules: { 'try/tryimport': ['error', { reexport: path }] },
    } satisfies Linter.Config;
    assert.throws(() => new Linter().verify('', config), /should match pattern/);
  });
}
